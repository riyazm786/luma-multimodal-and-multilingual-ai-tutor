from backend.app.measure import measure
import json
import re

def _unwrap_gemini_reply(raw: str) -> dict:
    s = raw.strip()
    s = re.sub(r"^`{2,3}(?:json)?\s*", "", s, flags=re.IGNORECASE)
    s = re.sub(r"\s*`{2,3}$", "", s.strip())
    if not s.startswith("{") and '"response_text"' in s:
        s = "{" + s
    try:
        data = json.loads(s)
        if isinstance(data, dict) and "response_text" in data:
            return {
                "reply": data["response_text"],
                "visual_steps": data.get("visual_steps", []),
                "assessment": data.get("assessment"),
                "grounded": False,
            }
    except (ValueError, TypeError):
        if s.startswith("{"):
            raise ValueError("Invalid structured reply")
    return {"reply": raw, "visual_steps": [], "assessment": None, "grounded": False}
import logging
from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException, Depends

from backend.app.schemas.api_schemas import (
    CreateLearnerProfileRequest,
    LessonGenerateRequest,
    AssessmentGenerateRequest,
    AssessmentEvaluateRequest,
    AdaptationNextRequest,
    LessonResponse,
    AssessmentEvaluateResponse,
    CurriculumTopicSummary
)
from backend.app.models.domain import (
    LearnerProfile,
    LearnerType,
    AdaptationAction,
    VisualScene,
    SignGlossItem,
    AssessmentQuestion
)
from backend.app.services.learner.profile_service import learner_service
from backend.app.services.rag.retriever import curriculum_retriever
from backend.app.services.llm.factory import get_llm_provider
from backend.app.services.adaptation.engine import adaptation_engine
from backend.app.services.assessment.evaluator import assessment_evaluator
from backend.app.services.animation.scene_generator import animation_scene_engine
from backend.app.prompts.templates import build_lesson_generation_prompt, SYSTEM_ROLE_PROMPT
from backend.app.core.hardware import detect_hardware_profile
from backend.app.core.config import settings

logger = logging.getLogger(__name__)

router = APIRouter()
from backend.app.api.school import router as school_router
from backend.app.api.ncert import router as ncert_router
router.include_router(ncert_router)
router.include_router(school_router)
STUDIO_ROWS = json.loads((settings.CURRICULUM_DIR.parent / "studio.json").read_text(encoding="utf-8"))

# --------------------------------------------------------------------------
# Health & Hardware
# --------------------------------------------------------------------------

@router.get("/health")
def get_health():
    return {
        "status": "healthy",
        "service": settings.PROJECT_TITLE,
        "version": settings.VERSION,
        "llm_provider": settings.LLM_PROVIDER,
        "embedding_provider": settings.EMBEDDING_PROVIDER
    }

@router.get("/hardware")
def get_hardware():
    return detect_hardware_profile()

# --------------------------------------------------------------------------
# Curriculum Endpoints
# --------------------------------------------------------------------------

@router.get("/curriculum/topics", response_model=List[CurriculumTopicSummary])
def get_curriculum_topics():
    topics = curriculum_retriever.get_all_topics()
    return [
        CurriculumTopicSummary(
            subject=t["subject"],
            topic=t["topic"],
            concept=t["concept"],
            grade_level=t["grade_level"],
            summary=t["summary"]
        )
        for t in topics
    ]

# --------------------------------------------------------------------------
# Learner Profile Endpoints
# --------------------------------------------------------------------------

@router.get("/learners", response_model=List[LearnerProfile])
def list_learners():
    return learner_service.get_all_profiles()

@router.get("/learners/{learner_id}", response_model=LearnerProfile)
def get_learner(learner_id: str):
    profile = learner_service.get_profile(learner_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Learner profile not found")
    return profile

@router.post("/learners", response_model=LearnerProfile)
def create_or_update_learner(req: CreateLearnerProfileRequest):
    return learner_service.create_or_update_profile(
        learner_type=req.learner_type,
        name=req.name,
        learner_id=req.learner_id,
        accessibility_requirements=req.accessibility_requirements,
        preferred_input=req.preferred_input or "text",
        preferred_output=req.preferred_output
    )

# --------------------------------------------------------------------------
# Lesson Generation (RAG + Generative AI + Accessibility Adaptation)
# --------------------------------------------------------------------------

@router.post("/lesson/generate", response_model=LessonResponse)
def generate_lesson(req: LessonGenerateRequest):
    # 1. Resolve Learner Profile
    profile = None
    if req.learner_id:
        profile = learner_service.get_profile(req.learner_id)
    if not profile and req.learner_type:
        profile = learner_service.create_or_update_profile(
            learner_type=req.learner_type,
            name=f"Learner ({req.learner_type.value})"
        )
    if not profile:
        profile = learner_service.get_profile("down_syndrome_demo_learner")

    # 2. Retrieve Curriculum Knowledge via RAG
    grounded_context = curriculum_retriever.build_grounded_context(req.concept_or_query, min_score=0.15)
    concept_data = curriculum_retriever.get_concept_data(
        concept_name=req.concept_or_query,
        learner_type=profile.learner_type.value,
        accessibility_requirements=profile.accessibility_requirements
    )
    target_concept = concept_data.get("concept", req.concept_or_query) if concept_data else req.concept_or_query

    # 3. Determine requested output modality
    output_rep = req.preferred_output or profile.preferred_output

    # 4. Check if an adaptation action was commanded
    adaptation_action_str = req.override_action.value if req.override_action else None

    # 5. Build Grounded Prompt
    llm_prompt = build_lesson_generation_prompt(
        concept=target_concept,
        learner_type=profile.learner_type.value,
        accessibility_requirements=profile.accessibility_requirements,
        retrieved_curriculum=grounded_context,
        requested_representation=output_rep,
        adaptation_action=adaptation_action_str
    )

    # 6. Generate via Configured Provider
    llm_provider = get_llm_provider()
    try:
        raw_result = llm_provider.generate_structured(llm_prompt, SYSTEM_ROLE_PROMPT)
        if not isinstance(raw_result, dict):
            raise ValueError("Expected lesson object")
        if not raw_result.get("content"):
            raw_result["content"] = raw_result.get("response_text") or raw_result.get("explanation")
        if not raw_result.get("steps"):
            raw_result["steps"] = [v.get("caption") or v.get("step") for v in raw_result.get("visual_steps", []) if isinstance(v,dict)]
        if not isinstance(raw_result["content"],str) or not raw_result["content"].strip() or not isinstance(raw_result["steps"],list) or not raw_result["steps"] or not all(isinstance(x,str) and x.strip() for x in raw_result["steps"]):
            raise ValueError("Incomplete lesson")
    except Exception:
        logger.warning("Using the local lesson after a provider error.")
        from backend.app.services.llm.mock_provider import MockPedagogicalProvider
        llm_provider = MockPedagogicalProvider()
        raw_result = llm_provider.generate_structured(llm_prompt, SYSTEM_ROLE_PROMPT)

    # 7. Normalize Visual Scenes and Sign Support
    scenes_data = raw_result.get("visual_scenes") or []
    if not scenes_data and concept_data:
        scenes_data = concept_data.get("visual_scenes", [])
    if not scenes_data:
        scenes_data = [s.model_dump() for s in animation_scene_engine.get_default_scenes_for_concept(target_concept)]

    visual_scenes = [VisualScene(**s) if isinstance(s, dict) else s for s in scenes_data]

    sign_data = raw_result.get("sign_support") or []
    if not sign_data and concept_data:
        sign_data = concept_data.get("sign_glossary", [])
    sign_support = [SignGlossItem(**item) if isinstance(item, dict) else item for item in sign_data]

    # Assessment Question
    assessment_data = raw_result.get("assessment")
    if not assessment_data and concept_data and concept_data.get("assessment_questions"):
        assessment_data = concept_data["assessment_questions"][0]
    assessment_obj = None
    if isinstance(assessment_data, dict):
        assessment_obj = AssessmentQuestion(
            question_id=assessment_data.get("question_id") or "q_1",
            concept=assessment_data.get("concept") or target_concept,
            question=assessment_data.get("question", ""),
            options=assessment_data.get("options", []),
            expected_answer=assessment_data.get("expected_answer") or assessment_data.get("correct_answer", ""),
        )

    # Record in history
    profile.current_topic = target_concept
    profile.learning_history.append({
        "concept": target_concept,
        "representation": output_rep,
        "adaptation_action": adaptation_action_str or "initial_generation"
    })

    # Key Points for Concept Mind Map
    key_points = raw_result.get("key_points") or []
    if not key_points and concept_data:
        key_points = concept_data.get("key_points", [])
    if not key_points and raw_result.get("steps"):
        key_points = raw_result.get("steps", [])

    # Provenance and AI generation tracking
    is_ai_gen = bool(concept_data.get("is_ai_generated", False)) if concept_data else False
    curr_source = concept_data.get("curriculum_source", "verified" if not is_ai_gen else "ai_generated") if concept_data else "verified"
    gen_method = concept_data.get("generation_method", "curriculum_rag" if not is_ai_gen else "open_domain") if concept_data else "curriculum_rag"

    return LessonResponse(
        concept=target_concept,
        learner_type=profile.learner_type,
        representation=output_rep,
        title=raw_result.get("title", f"Learning {target_concept}"),
        content=raw_result.get("content", ""),
        steps=raw_result.get("steps", []),
        key_points=key_points,
        visual_scenes=visual_scenes,
        sign_support=sign_support,
        assessment=assessment_obj,
        adaptation_metadata=raw_result.get("adaptation_metadata", {}),
        grounded_context=grounded_context,
        is_ai_generated=is_ai_gen,
        curriculum_source=curr_source,
        provider_used=type(llm_provider).__name__,
        model_used=getattr(llm_provider,"used_model",None),
        generation_method=gen_method
    )

# --------------------------------------------------------------------------
# Assessment Evaluation & Adaptive Next Step
# --------------------------------------------------------------------------

@router.post("/assessment/evaluate", response_model=AssessmentEvaluateResponse)
def evaluate_assessment(req: AssessmentEvaluateRequest):
    profile = learner_service.get_profile(req.learner_id)
    learner_type = profile.learner_type if profile else LearnerType.GENERAL

    # 1. Multi-tiered Evaluation
    is_correct, score, feedback = assessment_evaluator.evaluate(
        learner_answer=req.learner_answer,
        expected_answer=req.expected_answer,
        concept=req.concept,
        learner_type=learner_type,
        attempt_number=req.attempt_number
    )

    # 2. Record in Learner History
    learner_service.record_assessment(
        learner_id=req.learner_id,
        concept=req.concept,
        question_id=req.question_id,
        is_correct=is_correct,
        learner_answer=req.learner_answer,
        expected_answer=req.expected_answer,
        attempt_number=req.attempt_number
    )

    # 3. Adaptation Engine Decision
    mock_profile = profile or LearnerProfile(learner_id=req.learner_id, learner_type=learner_type)
    decision = adaptation_engine.decide(
        learner_profile=mock_profile,
        concept=req.concept,
        is_correct=is_correct,
        attempt_number=req.attempt_number
    )

    # Record adaptation decision
    learner_service.record_adaptation(
        learner_id=req.learner_id,
        concept=req.concept,
        action=decision.action.value,
        details=decision.to_dict()
    )

    return AssessmentEvaluateResponse(
        question_id=req.question_id,
        is_correct=is_correct,
        similarity_score=round(score, 3),
        feedback=feedback,
        expected_answer=req.expected_answer,
        learner_answer=req.learner_answer,
        attempt_number=req.attempt_number,
        recommended_action=decision.action,
        suggested_representation=decision.target_representation
    )

@router.post("/adaptation/next", response_model=LessonResponse)
def get_adapted_lesson(req: AdaptationNextRequest):
    profile = learner_service.get_profile(req.learner_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Learner not found")

    is_correct = req.evaluation_result.get("is_correct", False)
    attempt_num = req.evaluation_result.get("attempt_number", 1)

    decision = adaptation_engine.decide(
        learner_profile=profile,
        concept=req.concept,
        is_correct=is_correct,
        attempt_number=attempt_num,
        current_representation=req.current_representation
    )

    # Re-generate lesson using the adaptation action
    gen_req = LessonGenerateRequest(
        learner_id=req.learner_id,
        concept_or_query=req.concept,
        preferred_output=decision.target_representation,
        override_action=decision.action
    )
    lesson = generate_lesson(gen_req)
    lesson.adaptation_metadata["decision"] = decision.to_dict()
    return lesson

# --------------------------------------------------------------------------
# General Interactive Chat
# --------------------------------------------------------------------------

@router.post("/chat")
def interactive_chat(data: Dict[str, Any]):
    from backend.app.services.llm.mock_provider import MockPedagogicalProvider

    message = data.get("message")
    if not isinstance(message,str) or not 0 < len(message.strip()) <= 1500:
        raise HTTPException(422, "Enter a message of 1 to 1500 characters.")
    message = message.strip()
    lang = str(data.get("language") or "").lower() or ("ta" if re.search(r"[஀-௿]",message) else "kn" if re.search(r"[ಀ-೿]", message) else "hi" if re.search(r"[ऀ-ॿ]",message) else "en")
    language = {"en":"English","hi":"Hindi","kn":"Kannada","ta":"Tamil"}.get(str(lang), "English")
    learner_id = data.get("learner_id")
    profile = learner_service.get_profile(learner_id) if learner_id else None
    l_type = profile.learner_type.value if profile else "general"

    msg_lower = message.lower()
    is_greeting = any(
        msg_lower == g or msg_lower.startswith(g + " ")
        for g in ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"]
    ) or any(phrase in msg_lower for phrase in ["who are you", "what can you do"])

    CHAT_MIN_SIMILARITY = 0.15
    matches = curriculum_retriever.retrieve(message, top_k=3) if message else []
    relevant_matches = [(chunk, score) for chunk, score in matches if score >= CHAT_MIN_SIMILARITY]

    llm = get_llm_provider()
    is_mock = isinstance(llm, MockPedagogicalProvider)

    concept = relevant_matches[0][0].metadata.get("concept") if relevant_matches else None
    context = "\n".join(chunk.content for chunk,_ in relevant_matches)
    prompt = (f"**Target Concept:** {concept or 'None'}\nLearner Message: {message}\nLearner Type: {l_type}\n"
              f"Curriculum Context: {context or 'No matching CBSE curriculum documents.'}\n"
              f"Respond in {language}. Teach one concept in three short visual steps. Clearly disclose when no source matched.")
    def local_answer():
        if is_greeting and not concept:
            return "Hello! Choose a lesson or ask about a topic in the curriculum."
        if not concept:
            return {"ta":"இந்தப் பாடம் கிடைக்கவில்லை.","hi":"इस पाठ्यक्रम में यह विषय नहीं मिला।","kn":"ಈ ವಿಷಯ ಪಠ್ಯಕ್ರಮದಲ್ಲಿ ಸಿಗಲಿಲ್ಲ."}.get(lang, "No close match in the lesson library. Try a curriculum topic.")
        if lang in ("hi","kn","ta"):
            for row in STUDIO_ROWS:
                if concept.startswith(row["key"]):
                    return " ".join(row[lang][1:4])
        item = relevant_matches[0][0].metadata.get("raw_data", {})
        simple = l_type == "down_syndrome"
        text = item.get("simplified_explanation" if simple else "standard_explanation") or item.get("simplified_explanation") or relevant_matches[0][0].content
        return str(text)
    failed = False
    if is_mock:
        result = {"reply":local_answer(), "visual_steps":[], "assessment":None}
    else:
        try:
            result = _unwrap_gemini_reply(llm.generate(prompt, SYSTEM_ROLE_PROMPT))
            if not isinstance(result["reply"],str) or not result["reply"].strip():
                raise ValueError("Empty response")
        except Exception:
            failed = True
            result = {"reply":local_answer(), "visual_steps":[], "assessment":None}
    if (is_mock or failed) and concept:
        item = relevant_matches[0][0].metadata.get("raw_data", {})
        translated = next((row for row in STUDIO_ROWS if concept.startswith(row["key"])),None)
        if translated and lang in ("hi","kn","ta"):
            row = translated[lang]
            result["visual_steps"] = [{"step":str(i),"visual":row[0],"caption":t} for i,t in enumerate(row[1:4],1)]
            result["assessment"] = dict(question=row[4],options=row[5:],correct_answer=row[5+translated["answer"]])
        else:
            scenes = item.get("visual_scenes") or []
            result["visual_steps"] = [{"step":str(i),"visual":x.get("title") or concept,"caption":x.get("caption") or x.get("description") or concept} for i,x in enumerate(scenes[:3],1)]
            result["assessment"] = next(iter(item.get("assessment_questions") or []), None)
    result.update(grounded=bool(concept), matched_concept=concept,
                  relevance=round(float(relevant_matches[0][1]),4) if concept else 0.0,
                  provider_used="fallback" if failed or is_mock else type(llm).__name__,
                  model_used=None if failed else getattr(llm, "used_model", None),
                  fallback_reason="provider_error" if failed else ("provider_unavailable" if is_mock and settings.LLM_PROVIDER!="fallback" else None))
    return result

# --------------------------------------------------------------------------
# Multimodal Gesture & Sign Practice (Phase 11)
# --------------------------------------------------------------------------

@router.post("/multimodal/gesture")
def process_gesture_practice(data: Dict[str, Any]):
    learner_id = data.get("learner_id", "deaf_demo_learner")
    target_sign = data.get("target_sign", "Plant")
    score = data.get("match_score",0)
    if type(score) not in (int,float) or not 0 <= score <= 100:
        raise HTTPException(422, "Expected a geometry score between 0 and 100")
    webcam = data.get("source") == "webcam" and data.get("has_detected_hand") is True
    matched = webcam and score >= 72
    return {"target_sign":target_sign,"is_matched":matched,
            "confidence":score/100 if webcam else 0.0, "source":"webcam" if webcam else "unverified",
            "feedback":f"Sign practice: {score:.0f}% shape similarity." if webcam else "Practice only. No camera result.",
            "architecture_note":"Client-reported geometry similarity, not a probability or verified ISL."}

# --------------------------------------------------------------------------
# Analytics & Learning Progress (Phase 12)
# --------------------------------------------------------------------------

@router.get("/analytics/history/{learner_id}")
def get_learner_analytics(learner_id: str):
    profile = learner_service.get_profile(learner_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Learner not found")

    total_assessments = len(profile.assessment_history)
    correct_count = sum(1 for a in profile.assessment_history if a.get("is_correct"))
    accuracy = round(correct_count / total_assessments, 2) if total_assessments > 0 else 1.0

    return {
        "learner_id": profile.learner_id,
        "name": profile.name,
        "learner_type": profile.learner_type,
        "total_assessments": total_assessments,
        "correct_count": correct_count,
        "accuracy_rate": accuracy,
        "total_adaptations": len(profile.adaptation_history),
        "learning_history": profile.learning_history,
        "assessment_history": profile.assessment_history,
        "adaptation_history": profile.adaptation_history
    }

# --------------------------------------------------------------------------
# Dynamic Curriculum Upload & Ingestion (Phase 2 & 12 Expansion)
# --------------------------------------------------------------------------

@router.post("/curriculum/upload")
def upload_curriculum_document(payload: Dict[str, Any]):
    concept = payload.get("concept")
    import os
    if os.getenv("DISABLE_UPLOAD")=="1":
        raise HTTPException(403,"Uploads disabled")
    if not isinstance(concept,str) or not re.fullmatch(r"[\w ()-]{1,90}",concept):
        raise HTTPException(status_code=400, detail="Field 'concept' is required.")

    safe_name = concept.lower().replace(" ", "_").replace("/", "_")
    target_file = settings.CURRICULUM_DIR / f"{safe_name}.json"

    # Save to disk
    import json
    with open(target_file, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    # Trigger live reload of vector index
    curriculum_retriever.reload()

    return {
        "status": "success",
        "message": f"Successfully ingested and indexed concept '{concept}'.",
        "concept": concept,
        "indexed_chunks": len(curriculum_retriever.indexed_chunks)
    }

# --------------------------------------------------------------------------
# Academic Project Defense Report Generation
# --------------------------------------------------------------------------

@router.get("/evaluation/report")
def generate_evaluation_report():
    topics = curriculum_retriever.get_all_topics()
    hw = detect_hardware_profile()

    return {
        "title": "Multimodal Adaptive Generative AI for Inclusive Learning",
        "academic_degree": "B.Tech CSE (AI/ML) Capstone Project",
        "literature_alignment": {
            "Coy_et_al_2025": "AI-enabled Deaf education frameworks (implemented via visual sign-gloss cards; placeholder glosses, not verified ISL/ASL)",
            "Shahid_et_al_2022": "Technology-enhanced Down syndrome support (implemented via micro-learning & storytelling)",
            "Fajardo_et_al_2022": "Linguistic simplification (implemented via one-idea-at-a-time adaptation)",
            "Barman_Jena_2023": "Interactive video instruction (implemented via deterministic 60 FPS SVG scene engine)",
            "Porter_2022": "Down syndrome maths games (implemented via Pizza Fractions 1/2 and 1/4 curriculum)",
            "Li_et_al_2024": "Generative AI for adaptive tutoring (implemented via grounded RAG + prompt versioning)",
            "Saldanha_et_al_2026": "Accessibility-aware dynamic learning style platform"
        },
        "empirical_benchmarks": measure(curriculum_retriever, assessment_evaluator),
        "system_profile": hw
    }


# --------------------------------------------------------------------------
# Phase 2: AI-Generated SVG Animation Lesson Endpoint
# --------------------------------------------------------------------------

@router.post("/lesson/ai-animated")
def generate_ai_animated_lesson(req: LessonGenerateRequest):
    """
    Phase 2 endpoint: Returns a fully AI-specified SVG animation lesson.
    The LLM generates element-level SVG specs (shapes, paths, keyframes).
    The frontend renders them dynamically via DynamicSVGPlayer.
    """
    from backend.app.services.animation.ai_animation_generator import AIAnimationGenerator

    profile = None
    if req.learner_id:
        profile = learner_service.get_profile(req.learner_id)
    if not profile:
        profile = learner_service.get_profile("down_syndrome_demo_learner")

    learner_type = profile.learner_type.value if profile else "general"
    accessibility_reqs = profile.accessibility_requirements if profile else []

    result = AIAnimationGenerator.generate(
        query=req.concept_or_query,
        learner_type=learner_type,
        accessibility_requirements=accessibility_reqs
    )
    return result

