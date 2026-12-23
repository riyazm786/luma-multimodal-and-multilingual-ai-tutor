import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, X } from "lucide-react";
import Navbar from "./components/Navbar";
import LearnerGate from "./components/LearnerGate";
import StudyChatWorkspace from "./components/StudyChatWorkspace";
import SettingsDrawer from "./components/SettingsDrawer";
import SignLanguageStudio from "./components/SignLanguageStudio";
import SignQuizMode from "./components/SignQuizMode";
import SignCertificateModal from "./components/SignCertificateModal";
import ProgressTracker from "./components/ProgressTracker";
import StudentAnalyticsDashboard from "./components/StudentAnalyticsDashboard";
import TeacherUploadModal from "./components/TeacherUploadModal";
import CustomLearnerModal from "./components/CustomLearnerModal";
import VivaTourModal from "./components/VivaTourModal";

import {
  fetchHealth,
  fetchHardware,
  fetchLearners,
  fetchCurriculumTopics,
  createOrUpdateLearner,
  generateLesson,
  evaluateAssessment,
  getAdaptedLesson,
  sendChatMessage
} from "./services/api";
import {
  loadSignMastery,
  getMasteryStats,
  loadQuizBenchmarks,
  computeBenchmarkSummary,
  MASTERY_EVENT_NAME
} from "./utils/signMasteryStore";

const STANDARD_LEARNER_PROFILE = {
  learner_id: "standard_learner",
  name: "Standard Learner",
  learner_type: "general",
  language: "en",
  accessibility_requirements: ["visual_explanation", "interactive_text"],
  preferred_input: "text",
  preferred_output: "visual"
};

function makeFallbackProfile(learnerId, learnerType, label) {
  if (learnerType === "deaf") {
    return {
      learner_id: learnerId || "deaf_demo_learner",
      name: label || "Aarav (Deaf Learner)",
      learner_type: "deaf",
      language: "en",
      accessibility_requirements: ["visual_explanation", "sign_support", "captions_enabled", "audio_optional"],
      preferred_input: "text",
      preferred_output: "visual"
    };
  }
  if (learnerType === "down_syndrome") {
    return {
      learner_id: learnerId || "down_syndrome_demo_learner",
      name: label || "Maya (Learner with Down syndrome)",
      learner_type: "down_syndrome",
      language: "en",
      accessibility_requirements: ["simple_language", "small_steps", "visual_storytelling", "micro_learning"],
      preferred_input: "text",
      preferred_output: "visual_animation"
    };
  }
  return STANDARD_LEARNER_PROFILE;
}

function makeMsgId(prefix = "msg") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [health, setHealth] = useState(null);
  const [hardware, setHardware] = useState(null);
  const [learners, setLearners] = useState([]);
  const [topics, setTopics] = useState([]);

  // Landing Gate vs. Focused Study Chat Workspace
  const [hasSelectedLearner, setHasSelectedLearner] = useState(false);
  const [activeLearnerId, setActiveLearnerId] = useState(null);

  // Study Chat Stream State
  const [messages, setMessages] = useState([]);
  const [currentConcept, setCurrentConcept] = useState("Photosynthesis");
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // UI & Secondary Tool Overlays (all launched from Settings Drawer)
  const [highContrast, setHighContrast] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeToolModal, setActiveToolModal] = useState(null); // "signs" | "quiz" | "progress" | "analytics" | null
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCustomLearnerModal, setShowCustomLearnerModal] = useState(false);
  const [showVivaTour, setShowVivaTour] = useState(false);

  // Live Mastery / Benchmark Telemetry for Certificate Modal
  const [masteryStats, setMasteryStats] = useState(() => getMasteryStats(loadSignMastery()));
  const [benchmarkSummary, setBenchmarkSummary] = useState(() =>
    computeBenchmarkSummary(loadQuizBenchmarks())
  );

  // 1. Initial Load (keeps all backend routes & offline caches warm)
  useEffect(() => {
    async function init() {
      const [hData, hwData, lData, tData] = await Promise.all([
        fetchHealth().catch(() => null),
        fetchHardware().catch(() => null),
        fetchLearners().catch(() => []),
        fetchCurriculumTopics().catch(() => [])
      ]);

      if (hData) setHealth(hData);
      if (hwData) setHardware(hwData);
      if (Array.isArray(lData) && lData.length > 0) {
        setLearners((prev) => {
          const hasStd = lData.some((l) => l.learner_id === STANDARD_LEARNER_PROFILE.learner_id);
          return hasStd ? lData : [...lData, STANDARD_LEARNER_PROFILE];
        });
      } else {
        setLearners([
          makeFallbackProfile("deaf_demo_learner", "deaf"),
          makeFallbackProfile("down_syndrome_demo_learner", "down_syndrome"),
          STANDARD_LEARNER_PROFILE
        ]);
      }
      if (Array.isArray(tData)) setTopics(tData);
    }
    init();
  }, []);

  // Sync mastery/quiz stats when localStorage updates
  useEffect(() => {
    const syncStats = () => {
      setMasteryStats(getMasteryStats(loadSignMastery()));
      setBenchmarkSummary(computeBenchmarkSummary(loadQuizBenchmarks()));
    };
    window.addEventListener(MASTERY_EVENT_NAME, syncStats);
    return () => window.removeEventListener(MASTERY_EVENT_NAME, syncStats);
  }, []);

  const activeLearner =
    learners.find((l) => l.learner_id === activeLearnerId) ||
    (activeLearnerId === "standard_learner" ? STANDARD_LEARNER_PROFILE : learners[0]);

  const ensureStandardProfileRegistered = useCallback(async () => {
    try {
      const created = await createOrUpdateLearner(STANDARD_LEARNER_PROFILE);
      if (created && created.learner_id) {
        setLearners((prev) => {
          const exists = prev.some((l) => l.learner_id === created.learner_id);
          return exists
            ? prev.map((l) => (l.learner_id === created.learner_id ? created : l))
            : [...prev, created];
        });
        return created.learner_id;
      }
    } catch (_) {
      // Offline fallback: keep local STANDARD_LEARNER_PROFILE
    }
    return STANDARD_LEARNER_PROFILE.learner_id;
  }, []);

  const loadLessonIntoChat = useCallback(
    async (conceptQuery, learnerIdOverride, opts = {}) => {
      const targetLearnerId = learnerIdOverride || activeLearnerId || "down_syndrome_demo_learner";
      if (!opts.silentUserBubble) {
        setMessages((prev) => [
          ...prev,
          {
            id: makeMsgId("usr"),
            role: "user",
            content: conceptQuery
          }
        ]);
      }
      setIsLoadingLesson(true);
      try {
        const data = await generateLesson({
          learner_id: targetLearnerId,
          concept_or_query: conceptQuery,
          override_action: opts.overrideAction || null
        });
        if (data && (data.concept || data.title)) {
          setCurrentConcept(data.concept || conceptQuery);
          setMessages((prev) => [
            ...prev,
            {
              id: makeMsgId("lesson"),
              role: "assistant",
              type: "lesson",
              lesson: data,
              adaptationNote: opts.adaptationNote || null,
              evaluationResult: null,
              attemptNumber: opts.attemptNumber || 1
            }
          ]);
        }
      } catch (err) {
        console.error("Failed to load lesson:", err);
        setMessages((prev) => [
          ...prev,
          {
            id: makeMsgId("err"),
            role: "assistant",
            type: "text",
            content:
              "I could not load that lesson right now. Check your connection or pick a cached CBSE lesson from Class -> Topic -> Concept."
          }
        ]);
      } finally {
        setIsLoadingLesson(false);
      }
    },
    [activeLearnerId]
  );

  // Select Learner from Landing Gate
  const handleSelectLearnerFromGate = async (card) => {
    let targetId = card.id;
    if (card.learnerType === "general" && card.id === "standard_learner") {
      targetId = await ensureStandardProfileRegistered();
    } else {
      const found = learners.find((l) => l.learner_id === card.id || l.learner_type === card.learnerType);
      if (found) {
        targetId = found.learner_id;
      } else {
        const fb = makeFallbackProfile(card.id, card.learnerType, card.title);
        setLearners((prev) => [...prev, fb]);
      }
    }

    setActiveLearnerId(targetId);
    setHasSelectedLearner(true);
    setMessages([]);
  };

  // Switch Learner from Settings Drawer
  const handleSwitchLearner = async (opt) => {
    let targetId = opt.id;
    if (opt.profile) {
      targetId = opt.profile.learner_id;
    } else if (opt.type === "general" && opt.id === "standard_learner") {
      targetId = await ensureStandardProfileRegistered();
    } else {
      const found = learners.find((l) => l.learner_id === opt.id || l.learner_type === opt.type);
      if (found) targetId = found.learner_id;
    }

    setActiveLearnerId(targetId);
    setHasSelectedLearner(true);
    if (messages.length > 0 && currentConcept) {
      loadLessonIntoChat(currentConcept, targetId, {
        silentUserBubble: true,
        adaptationNote: `Switched view to ${opt.label} ("Same Knowledge -> Different Representation")`
      });
    }
  };

  // Custom Learner Created
  const handleCustomProfileCreated = (newProfile) => {
    if (!newProfile) return;
    setLearners((prev) => {
      const exists = prev.some((l) => l.learner_id === newProfile.learner_id);
      return exists
        ? prev.map((l) => (l.learner_id === newProfile.learner_id ? newProfile : l))
        : [...prev, newProfile];
    });
    setActiveLearnerId(newProfile.learner_id);
    setHasSelectedLearner(true);
  };

  // Free-text Q&A inside Study Chat
  const handleSendChat = async (userText) => {
    setMessages((prev) => [
      ...prev,
      { id: makeMsgId("usr"), role: "user", content: userText }
    ]);
    setIsSendingChat(true);
    try {
      const data = await sendChatMessage({
        learner_id: activeLearnerId,
        message: userText
      });
      setMessages((prev) => [
        ...prev,
        {
          id: makeMsgId("bot"),
          role: "assistant",
          type: "text",
          content: (() => {
            let text = data?.reply || "I am here to help you learn!";
            if (typeof text === "string" && text.trim().startsWith("{") && text.includes("response_text")) {
              try {
                const parsed = JSON.parse(text);
                text = parsed.response_text || text;
              } catch (_) {}
            }
            return text;
          })(),
          visualSteps: Array.isArray(data?.visual_steps) ? data.visual_steps : [],
          assessment: data?.assessment || null
        }
      ]);
    } catch (_) {
      setMessages((prev) => [
        ...prev,
        {
          id: makeMsgId("bot"),
          role: "assistant",
          type: "text",
          content:
            "I could not reach the live chat endpoint right now. You can still open any cached CBSE lesson or practice the 96 sign shapes offline via Settings."
        }
      ]);
    } finally {
      setIsSendingChat(false);
    }
  };

  // Inline Assessment Evaluation (persists ai-tutor-history)
  const handleEvaluateAnswer = async ({
    messageId,
    concept,
    question_id,
    learner_answer,
    expected_answer,
    attempt_number
  }) => {
    setIsEvaluating(true);
    try {
      const result = await evaluateAssessment({
        learner_id: activeLearnerId,
        concept,
        question_id,
        learner_answer,
        expected_answer,
        attempt_number
      });

      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, evaluationResult: result } : m))
      );

      // Save record to local progress tracking history
      try {
        const rawHistory = localStorage.getItem("ai-tutor-history");
        const historyList = rawHistory ? JSON.parse(rawHistory) : [];
        historyList.unshift({
          timestamp: Date.now(),
          concept,
          learner_id: activeLearnerId,
          learner_answer,
          expected_answer,
          is_correct: Boolean(result?.is_correct),
          attempt_number: attempt_number || 1,
          is_ai_generated: false
        });
        localStorage.setItem("ai-tutor-history", JSON.stringify(historyList.slice(0, 100)));
      } catch (_) {
        // Ignore storage quota errors
      }
    } catch (err) {
      console.error("Evaluation error:", err);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Inline Closed-Loop Adaptation inside Chat Stream
  const handleTriggerAdaptation = async ({ action, concept, attemptNumber = 1, representation }) => {
    if (action === "continue") {
      const idx = topics.findIndex((t) => t.concept === concept);
      const nextConcept =
        idx >= 0 && topics[idx + 1]?.concept
          ? topics[idx + 1].concept
          : concept.toLowerCase().includes("photo")
          ? "Water Cycle"
          : "Photosynthesis";
      loadLessonIntoChat(nextConcept, activeLearnerId);
      return;
    }

    setIsLoadingLesson(true);
    try {
      const adaptedData = await getAdaptedLesson({
        learner_id: activeLearnerId,
        concept,
        evaluation_result: {
          is_correct: false,
          attempt_number: attemptNumber
        },
        current_representation: representation || "visual"
      });
      setMessages((prev) => [
        ...prev,
        {
          id: makeMsgId("adapt"),
          role: "assistant",
          type: "lesson",
          lesson: adaptedData,
          adaptationNote:
            adaptedData?.adaptation_metadata?.reason ||
            `Adapted lesson (${action}) to make "${concept}" easier to follow.`,
          evaluationResult: null,
          attemptNumber: attemptNumber + 1
        }
      ]);
    } catch (err) {
      console.error("Adaptation error:", err);
    } finally {
      setIsLoadingLesson(false);
    }
  };

  // Viva Demo Scenario Launcher
  const handleRunVivaScenario = (sc) => {
    if (sc.view === "analytics") {
      setActiveToolModal("analytics");
      return;
    }
    if (sc.view === "progress") {
      setActiveToolModal("progress");
      return;
    }
    if (sc.view === "signs") {
      setActiveToolModal("signs");
      return;
    }
    const targetLearner = sc.learnerId || activeLearnerId || "deaf_demo_learner";
    setActiveLearnerId(targetLearner);
    setHasSelectedLearner(true);
    setActiveToolModal(null);
    if (sc.concept) {
      loadLessonIntoChat(sc.concept, targetLearner);
    }
  };

  const handleCloseToolModal = () => setActiveToolModal(null);

  const toolModalTitle =
    activeToolModal === "signs"
      ? "Practice Sign Language — 96 Shapes Studio"
      : activeToolModal === "quiz"
      ? "Sign to Answer Quiz & Mastery"
      : activeToolModal === "progress"
      ? "Student Progress Tracker"
      : activeToolModal === "analytics"
      ? "Adaptation History & Evaluation Report"
      : "";

  return (
    <div
      className={`min-h-screen transition-colors ${
        highContrast ? "bg-black text-yellow-300" : "bg-slate-50 text-slate-800"
      }`}
    >
      {/* Minimal Top Navbar: Brand + Offline Ready/Active + Settings (⚙) */}
      <Navbar
        activeLearner={activeLearner}
        showLearnerBadge={hasSelectedLearner}
        highContrast={highContrast}
        onOpenSettings={() => setSettingsOpen(true)}
        onReturnHome={() => setHasSelectedLearner(false)}
      />

      {/* Main Viewport: Either Landing Gate OR Focused Study Chat Workspace */}
      {!hasSelectedLearner ? (
        <LearnerGate
          onSelectLearnerType={handleSelectLearnerFromGate}
          highContrast={highContrast}
        />
      ) : (
        <StudyChatWorkspace
          activeLearner={activeLearner}
          topics={topics}
          messages={messages}
          isLoadingLesson={isLoadingLesson}
          isSendingChat={isSendingChat}
          isEvaluating={isEvaluating}
          highContrast={highContrast}
          onSelectConcept={(conceptName) => loadLessonIntoChat(conceptName, activeLearnerId)}
          onSendChat={handleSendChat}
          onEvaluateAnswer={handleEvaluateAnswer}
          onTriggerAdaptation={handleTriggerAdaptation}
        />
      )}

      {/* Top-Right Settings Slide-Over Drawer (ALL secondary tools live here) */}
      <SettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        learners={learners}
        activeLearner={activeLearner}
        onSwitchLearner={handleSwitchLearner}
        onReturnToGate={() => setHasSelectedLearner(false)}
        onOpenCustomLearner={() => setShowCustomLearnerModal(true)}
        onRunDemoLesson={(conceptName) => {
          const targetId = activeLearnerId || "down_syndrome_demo_learner";
          if (!activeLearnerId) setActiveLearnerId(targetId);
          setHasSelectedLearner(true);
          loadLessonIntoChat(conceptName, targetId);
        }}
        onOpenVivaTour={() => setShowVivaTour(true)}
        onOpenSignStudio={() => setActiveToolModal("signs")}
        onOpenSignQuiz={() => setActiveToolModal("quiz")}
        onOpenCertificate={() => {
          setMasteryStats(getMasteryStats(loadSignMastery()));
          setBenchmarkSummary(computeBenchmarkSummary(loadQuizBenchmarks()));
          setShowCertificateModal(true);
        }}
        onOpenUploadModal={() => setShowUploadModal(true)}
        onOpenProgress={() => setActiveToolModal("progress")}
        onOpenAnalytics={() => setActiveToolModal("analytics")}
        onClearChat={() => setMessages([])}
        highContrast={highContrast}
        onToggleContrast={() => setHighContrast((v) => !v)}
        hardware={hardware}
        health={health}
      />

      {/* Secondary Tool Full-Height Modal Shell */}
      {activeToolModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
          <div className="bg-slate-50 rounded-3xl w-full max-w-6xl max-h-[94vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-white border-b border-slate-200 shrink-0">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCloseToolModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                >
                  <ArrowLeft size={14} /> Back to Chat
                </button>
                <h2 className="text-sm sm:text-base font-black text-slate-900 truncate">
                  {toolModalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCloseToolModal}
                aria-label="Close panel"
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {activeToolModal === "signs" && (
                <SignLanguageStudio
                  isHighContrast={highContrast}
                  learnerName={activeLearner?.name || "Inclusive Learner"}
                />
              )}

              {activeToolModal === "quiz" && (
                <SignQuizMode
                  focusConcept={currentConcept}
                  learnerId={activeLearnerId || "deaf_demo_learner"}
                  learnerName={activeLearner?.name || "Inclusive Learner"}
                  source="settings_quiz"
                />
              )}

              {activeToolModal === "progress" && (
                <ProgressTracker
                  learnerId={activeLearnerId || "down_syndrome_demo_learner"}
                  learnerName={activeLearner?.name}
                />
              )}

              {activeToolModal === "analytics" && (
                <StudentAnalyticsDashboard
                  learnerId={activeLearnerId || "down_syndrome_demo_learner"}
                  learnerName={activeLearner?.name}
                  topics={topics}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Completion Certificate Modal */}
      <SignCertificateModal
        isOpen={showCertificateModal}
        onClose={() => setShowCertificateModal(false)}
        masteryStats={masteryStats}
        benchmarkSummary={benchmarkSummary}
        defaultLearnerName={activeLearner?.name || "Inclusive Learner"}
      />

      {/* Teacher Dynamic Curriculum Upload Modal */}
      <TeacherUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadSuccess={(newConcept) => {
          fetchCurriculumTopics().then((t) => setTopics(t));
          if (hasSelectedLearner && newConcept) {
            loadLessonIntoChat(newConcept, activeLearnerId);
          }
        }}
      />

      {/* Custom Learner Persona Modal */}
      <CustomLearnerModal
        isOpen={showCustomLearnerModal}
        onClose={() => setShowCustomLearnerModal(false)}
        onProfileCreated={handleCustomProfileCreated}
      />

      {/* Examiner Viva Defense Tour Modal */}
      <VivaTourModal
        isOpen={showVivaTour}
        onClose={() => setShowVivaTour(false)}
        onRunScenario={handleRunVivaScenario}
      />
    </div>
  );
}


function InlineQuizCard({ assessment }) {
  const [selected, setSelected] = React.useState(null);
  if (!assessment || !assessment.question) return null;
  const isCorrect = selected === assessment.correct_answer;
  return (
    <div style={{ marginTop: "10px", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", background: "#f8fafc" }}>
      <div style={{ fontWeight: 600, marginBottom: "8px" }}>Quick Check: {assessment.question}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {(assessment.options || []).map((opt, idx) => {
          const picked = selected === opt;
          const correct = opt === assessment.correct_answer;
          let bg = "#ffffff";
          let border = "#cbd5e1";
          if (selected) {
            if (correct) { bg = "#dcfce7"; border = "#16a34a"; }
            else if (picked) { bg = "#fee2e2"; border = "#dc2626"; }
          }
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelected(opt)}
              style={{ textAlign: "left", padding: "8px 10px", borderRadius: "8px", border: `1px solid ${border}`, background: bg, cursor: "pointer" }}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {selected && (
        <div style={{ marginTop: "8px", fontSize: "0.9em", fontWeight: 600, color: isCorrect ? "#15803d" : "#b91c1c" }}>
          {isCorrect ? "Correct!" : `Not quite — the correct answer is: ${assessment.correct_answer}`}
        </div>
      )}
    </div>
  );
}

function MiniVisualSteps({ steps }) {
  if (!Array.isArray(steps) || steps.length === 0) return null;
  return (
    <div style={{ marginTop: "10px", display: "grid", gap: "8px" }}>
      {steps.map((s, idx) => (
        <div key={idx} style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #dbeafe", background: "#eff6ff" }}>
          <div style={{ fontWeight: 600, fontSize: "0.9em", color: "#1e40af" }}>{s.step}</div>
          <pre style={{ margin: "4px 0", whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: "0.95em" }}>{s.visual}</pre>
          <div style={{ fontSize: "0.85em", color: "#334155" }}>{s.caption}</div>
        </div>
      ))}
    </div>
  );
}
