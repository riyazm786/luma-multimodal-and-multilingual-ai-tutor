import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Send,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Camera,
  Hand,
  Sparkles,
  Film,
  GitBranch,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Mic,
  MicOff,
  Volume2,
  RefreshCw,
  X
} from "lucide-react";
import MicroAnimationPlayer from "./MicroAnimationPlayer";
import SignSupportViewer from "./SignSupportViewer";
import SignGesturePractice from "./SignGesturePractice";
import ConceptMindMap from "./ConceptMindMap";
import SignIllustrationSVG from "./SignIllustrationSVG";
import { PREDEFINED_SIGNS } from "../data/predefinedSignsDataset";

const CLASS_OPTIONS = [
  { grade: 0, label: "KG / Montessori" },
  { grade: 1, label: "Grade 1" },
  { grade: 2, label: "Grade 2" },
  { grade: 3, label: "Grade 3" },
  { grade: 4, label: "Grade 4" },
  { grade: 5, label: "Grade 5" },
  { grade: 6, label: "Grade 6" },
  { grade: 7, label: "Grade 7" },
  { grade: 8, label: "Grade 8" },
  { grade: 9, label: "Grade 9" },
  { grade: 10, label: "Grade 10" }
];

function matchSignForTerm(term) {
  const q = (term || "").toLowerCase().trim();
  if (!q) return PREDEFINED_SIGNS[0];
  return (
    PREDEFINED_SIGNS.find(
      (s) =>
        s.term.toLowerCase() === q ||
        s.term.toLowerCase().includes(q) ||
        q.includes(s.term.toLowerCase())
    ) || PREDEFINED_SIGNS[0]
  );
}

function stripMarkdownForSpeech(text) {
  return String(text || "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^[-*]\s+/gm, "");
}

function renderInlineMarkdown(text, highContrast) {
  const source = String(text || "");
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  const parts = source.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={idx}
          className={highContrast ? "font-extrabold text-yellow-300" : "font-bold text-slate-900"}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className={`px-1.5 py-0.5 rounded text-[12px] font-mono ${
            highContrast
              ? "bg-yellow-900/60 text-yellow-200 border border-yellow-500/40"
              : "bg-slate-100 text-slate-800 border border-slate-200"
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function MarkdownMessage({ content, highContrast }) {
  const lines = String(content || "").split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Headings: #, ##, ###
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const cls =
        level === 1
          ? `text-base font-extrabold leading-snug ${highContrast ? "text-yellow-300" : "text-slate-900"}`
          : level === 2
          ? `text-sm font-extrabold leading-snug ${highContrast ? "text-yellow-300" : "text-slate-900"}`
          : `text-sm font-bold leading-snug ${highContrast ? "text-yellow-200" : "text-slate-800"}`;
      const Tag = level === 1 ? "h3" : level === 2 ? "h4" : "h5";
      blocks.push(
        <Tag key={`h_${i}`} className={cls}>
          {renderInlineMarkdown(headingText, highContrast)}
        </Tag>
      );
      i += 1;
      continue;
    }

    // Unordered bullet list: - or *
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={`ul_${i}`} className="list-disc pl-5 space-y-1">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item, highContrast)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list: 1. 2.
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={`ol_${i}`} className="list-decimal pl-5 space-y-1">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item, highContrast)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (combine consecutive plain lines)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={`p_${i}`} className="leading-relaxed">
        {renderInlineMarkdown(paraLines.join(" "), highContrast)}
      </p>
    );
  }

  return <div className="space-y-2">{blocks}</div>;
}

function InlineLessonCard({
  message,
  learnerType,
  learnerId,
  highContrast,
  onEvaluateAnswer,
  onTriggerAdaptation,
  onQuickAction,
  isEvaluating
}) {
  const { lesson, adaptationNote, evaluationResult, attemptNumber = 1 } = message;
  const isDeaf = learnerType === "deaf";
  const isDownSyndrome = learnerType === "down_syndrome";

  const [viewMode, setViewMode] = useState(
    isDeaf ? "sign" : isDownSyndrome ? "visual" : "steps"
  );
  const [selectedOption, setSelectedOption] = useState("");
  const [typedAnswer, setTypedAnswer] = useState("");
  const [showQuiz, setShowQuiz] = useState(Boolean(evaluationResult));

  if (!lesson) return null;

  const assessment = lesson.assessment;
  const currentAnswer = selectedOption || typedAnswer;

  const handleSpeak = (text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text || lesson.content || ""));
    utter.rate = isDownSyndrome ? 0.8 : 1.0;
    window.speechSynthesis.speak(utter);
  };

  const submitAnswer = (ansOverride) => {
    const finalAns = (ansOverride ?? currentAnswer).trim();
    if (!finalAns || isEvaluating || !assessment) return;
    onEvaluateAnswer({
      messageId: message.id,
      concept: lesson.concept,
      question_id: assessment.question_id,
      learner_answer: finalAns,
      expected_answer: assessment.expected_answer,
      attempt_number: attemptNumber,
      representation: lesson.representation || "visual"
    });
  };

  const cardClass = highContrast
    ? "bg-black border-yellow-400 text-yellow-200"
    : "bg-white border-slate-200 text-slate-800";

  return (
    <div className={`w-full max-w-3xl rounded-3xl border shadow-xs p-5 space-y-4 ${cardClass}`}>
      {/* Adaptation Banner (if adapted) */}
      {adaptationNote && (
        <div
          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            highContrast
              ? "bg-yellow-950/60 border-yellow-400 text-yellow-200"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          <Sparkles size={14} className="shrink-0" />
          <span>{adaptationNote}</span>
        </div>
      )}

      {/* Header & Provenance */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
              lesson.is_ai_generated
                ? "bg-amber-100 text-amber-900"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {lesson.is_ai_generated ? "AI Open-Domain" : "Verified CBSE Curriculum"}
          </span>
          {lesson.offline_cached && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              Offline Cache
            </span>
          )}
          <span className={`text-[11px] font-medium ${highContrast ? "text-yellow-300/80" : "text-slate-500"}`}>
            {lesson.representation || "adaptive"}
          </span>
        </div>

        <div className="flex items-start justify-between gap-3">
          <h3 className={`text-lg sm:text-xl font-black leading-snug ${highContrast ? "text-yellow-300" : "text-slate-900"}`}>
            {lesson.title || lesson.concept}
          </h3>
          {!isDeaf && (
            <button
              type="button"
              onClick={() => handleSpeak(lesson.content || (lesson.steps || []).join(". "))}
              className={`shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                highContrast
                  ? "border-yellow-400 text-yellow-300 hover:bg-yellow-400 hover:text-black"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
              title="Read lesson aloud"
            >
              <Volume2 size={14} />
              <span className="hidden sm:inline">Listen</span>
            </button>
          )}
        </div>
      </div>

      {/* Modality Switcher (compact, inside lesson card) */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setViewMode("steps")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
            viewMode === "steps"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <BookOpen size={13} /> {isDownSyndrome ? "Simple Steps" : "Lesson"}
        </button>
        <button
          type="button"
          onClick={() => setViewMode("visual")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
            viewMode === "visual"
              ? "bg-emerald-600 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Film size={13} /> Visual Story
        </button>
        <button
          type="button"
          onClick={() => setViewMode("sign")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
            viewMode === "sign"
              ? "bg-indigo-600 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Hand size={13} /> Sign Cards
        </button>
        <button
          type="button"
          onClick={() => setViewMode("mindmap")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
            viewMode === "mindmap"
              ? "bg-purple-600 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <GitBranch size={13} /> Mind Map
        </button>
      </div>

      {/* Inline Lesson Content */}
      {viewMode === "steps" && (
        <div className="space-y-3">
          {lesson.content && !isDownSyndrome && (
            <p className={`text-sm leading-relaxed ${highContrast ? "text-yellow-100" : "text-slate-700"}`}>
              {lesson.content}
            </p>
          )}
          {lesson.steps && lesson.steps.length > 0 && (
            <div className="grid grid-cols-1 gap-2">
              {lesson.steps.map((step, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3 rounded-2xl border p-3 ${
                    highContrast
                      ? "bg-black border-yellow-500/60"
                      : isDownSyndrome
                      ? "bg-emerald-50/70 border-emerald-200"
                      : "bg-slate-50 border-slate-200/80"
                  }`}
                >
                  <span
                    className={`rounded-xl font-black text-white flex items-center justify-center shrink-0 ${
                      isDownSyndrome
                        ? "w-8 h-8 text-sm bg-emerald-600"
                        : "w-6 h-6 text-xs bg-slate-800 mt-0.5"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <p
                    className={`font-semibold leading-snug ${
                      isDownSyndrome ? "text-sm sm:text-base" : "text-xs sm:text-sm"
                    } ${highContrast ? "text-yellow-100" : "text-slate-800"}`}
                  >
                    {step}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {viewMode === "visual" && (
        <div className="rounded-2xl overflow-hidden border border-slate-200">
          <MicroAnimationPlayer
            scenes={lesson.visual_scenes}
            concept={lesson.concept}
            autoPlay={false}
          />
        </div>
      )}

      {viewMode === "sign" && (
        <div className="space-y-2">
          <div className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
            Sign Support Notice: placeholder glosses, not verified ISL/ASL.
          </div>
          <SignSupportViewer signItems={lesson.sign_support} concept={lesson.concept} />
        </div>
      )}

      {viewMode === "mindmap" && (
        <ConceptMindMap
          concept={lesson.concept}
          keyPoints={lesson.key_points || []}
          steps={lesson.steps || []}
          isHighContrast={highContrast}
        />
      )}

      {/* Adaptive Quick Check Section */}
      {assessment && (
        <div
          className={`pt-3 border-t space-y-3 ${
            highContrast ? "border-yellow-500/40" : "border-slate-100"
          }`}
        >
          {!showQuiz ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowQuiz(true)}
                className={`flex items-center gap-2 rounded-xl font-bold transition shadow-xs ${
                  isDownSyndrome
                    ? "px-5 py-3 text-sm bg-emerald-600 hover:bg-emerald-700 text-white min-h-[48px]"
                    : "px-4 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                }`}
              >
                <CheckCircle2 size={15} />
                Try Quick Check
              </button>
              {isDownSyndrome && (
                <button
                  type="button"
                  onClick={() => onQuickAction("explain_simpler", lesson.concept)}
                  className="px-5 py-3 rounded-xl font-bold text-sm bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 min-h-[48px] transition"
                >
                  Explain Simpler
                </button>
              )}
            </div>
          ) : (
            <div
              className={`rounded-2xl border p-4 space-y-3 ${
                highContrast
                  ? "bg-black border-yellow-400"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`font-bold ${isDownSyndrome ? "text-base" : "text-sm"}`}>
                  {assessment.question}
                </p>
                {assessment.hint && (
                  <span className="text-[11px] text-slate-500 hidden sm:inline">
                    Hint: {assessment.hint}
                  </span>
                )}
              </div>

              {Array.isArray(assessment.options) && assessment.options.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {assessment.options.map((opt, idx) => {
                    const isPicked = selectedOption === opt;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isEvaluating || Boolean(evaluationResult)}
                        onClick={() => {
                          setSelectedOption(opt);
                          setTypedAnswer("");
                          if (isDownSyndrome) {
                            submitAnswer(opt);
                          }
                        }}
                        className={`text-left rounded-xl border-2 font-bold transition ${
                          isDownSyndrome ? "p-3.5 text-sm min-h-[52px]" : "p-2.5 text-xs"
                        } ${
                          isPicked
                            ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                            : highContrast
                            ? "border-yellow-500/60 text-yellow-200 hover:bg-yellow-950/50"
                            : "border-slate-200 bg-white text-slate-800 hover:border-emerald-400"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={typedAnswer}
                    onChange={(e) => {
                      setTypedAnswer(e.target.value);
                      setSelectedOption("");
                    }}
                    onKeyDown={(e) => e.key === "Enter" && submitAnswer()}
                    placeholder="Type your answer..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              {!evaluationResult && !isDownSyndrome && (
                <button
                  type="button"
                  disabled={!currentAnswer.trim() || isEvaluating}
                  onClick={() => submitAnswer()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold transition"
                >
                  {isEvaluating ? "Checking..." : "Check Answer"}
                </button>
              )}

              {evaluationResult && (
                <div
                  className={`rounded-xl border p-3 space-y-2.5 ${
                    evaluationResult.is_correct
                      ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                      : "bg-amber-50 border-amber-300 text-amber-950"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {evaluationResult.is_correct ? (
                      <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <p className="text-xs sm:text-sm font-semibold">
                      {evaluationResult.feedback}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onTriggerAdaptation({
                        action: evaluationResult.is_correct
                          ? "continue"
                          : evaluationResult.recommended_action || "simplify",
                        concept: lesson.concept,
                        attemptNumber,
                        representation: lesson.representation || "visual"
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
                  >
                    {evaluationResult.is_correct ? (
                      <>
                        <span>Next Concept</span>
                        <ArrowRight size={13} />
                      </>
                    ) : (
                      <>
                        <RefreshCw size={13} />
                        <span>Adapt & Show Simpler Explanation</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function StudyChatWorkspace({
  activeLearner,
  topics = [],
  messages = [],
  isLoadingLesson = false,
  isSendingChat = false,
  isEvaluating = false,
  highContrast = false,
  onSelectConcept,
  onSendChat,
  onEvaluateAnswer,
  onTriggerAdaptation
}) {
  const learnerType = activeLearner?.learner_type || "general";
  const isDeaf = learnerType === "deaf";
  const isDownSyndrome = learnerType === "down_syndrome";

  const [inputText, setInputText] = useState("");
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState(5);
  const [selectedTopicName, setSelectedTopicName] = useState("");
  const [showWebcamPanel, setShowWebcamPanel] = useState(false);
  const [showSignTray, setShowSignTray] = useState(false);
  const [activeSignTerm, setActiveSignTerm] = useState("Water");
  const [isListening, setIsListening] = useState(false);

  const endOfChatRef = useRef(null);
  const selectorRef = useRef(null);

  // Auto-scroll on new messages
  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoadingLesson, isSendingChat]);

  // Reset modality helpers when learner switches
  useEffect(() => {
    setShowWebcamPanel(false);
    setShowSignTray(false);
  }, [learnerType]);

  // Close cascading dropdown when clicking outside
  useEffect(() => {
    if (!selectorOpen) return;
    const handleClickOutside = (e) => {
      if (selectorRef.current && !selectorRef.current.contains(e.target)) {
        setSelectorOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectorOpen]);

  // Group counts per grade
  const gradeCounts = useMemo(() => {
    const counts = {};
    topics.forEach((t) => {
      const g = Number.isFinite(Number(t.grade_level)) ? Number(t.grade_level) : 0;
      counts[g] = (counts[g] || 0) + 1;
    });
    return counts;
  }, [topics]);

  // Ensure selectedGrade defaults to one that has topics
  useEffect(() => {
    if (topics.length > 0 && !gradeCounts[selectedGrade]) {
      const firstAvailable = CLASS_OPTIONS.find((c) => gradeCounts[c.grade] > 0);
      if (firstAvailable) setSelectedGrade(firstAvailable.grade);
    }
  }, [topics, gradeCounts, selectedGrade]);

  // Topics filtered by selected Class (grade_level)
  const filteredTopicsForGrade = useMemo(() => {
    const inGrade = topics.filter((t) => Number(t.grade_level) === Number(selectedGrade));
    const seen = new Set();
    const list = [];
    inGrade.forEach((t) => {
      const topicName = t.topic || t.subject || "General";
      if (!seen.has(topicName)) {
        seen.add(topicName);
        list.push(topicName);
      }
    });
    return list.sort();
  }, [topics, selectedGrade]);

  // Keep selectedTopicName synced when class changes
  useEffect(() => {
    if (filteredTopicsForGrade.length > 0 && !filteredTopicsForGrade.includes(selectedTopicName)) {
      setSelectedTopicName(filteredTopicsForGrade[0]);
    } else if (filteredTopicsForGrade.length === 0) {
      setSelectedTopicName("");
    }
  }, [filteredTopicsForGrade, selectedTopicName]);

  // Sub-topics / Concepts filtered by Class + Topic
  const filteredConcepts = useMemo(() => {
    return topics
      .filter((t) => {
        const matchGrade = Number(t.grade_level) === Number(selectedGrade);
        const topicName = t.topic || t.subject || "General";
        const matchTopic = !selectedTopicName || topicName === selectedTopicName;
        return matchGrade && matchTopic;
      })
      .sort((a, b) => (a.concept || "").localeCompare(b.concept || ""));
  }, [topics, selectedGrade, selectedTopicName]);

  const activeSignObject = useMemo(() => matchSignForTerm(activeSignTerm), [activeSignTerm]);

  const quickSigns = useMemo(
    () => ["Water", "Sun", "Tree", "Flower", "Good", "Help"].map((name) => matchSignForTerm(name)),
    []
  );

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isSendingChat || isLoadingLesson) return;
    setInputText("");
    onSendChat(trimmed);
  };

  const handlePickConcept = (conceptName) => {
    setSelectorOpen(false);
    onSelectConcept(conceptName);
  };

  const handleQuickAction = (actionType, conceptHint) => {
    if (actionType === "explain_simpler") {
      onSendChat(`Explain ${conceptHint || "this topic"} in very simple short steps.`);
    } else if (actionType === "show_pictures") {
      onSelectConcept(conceptHint || "Photosynthesis");
    } else if (actionType === "next_step") {
      onSendChat(`Give me one easy next step to understand ${conceptHint || "this topic"}.`);
    }
  };

  const handleVoiceToggle = () => {
    const SpeechRecognition =
      typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) return;
    if (isListening) {
      setIsListening(false);
      return;
    }
    try {
      const rec = new SpeechRecognition();
      rec.lang = "en-US";
      rec.interimResults = false;
      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript;
        if (transcript) setInputText(transcript);
      };
      rec.start();
    } catch (_) {
      setIsListening(false);
    }
  };

  const latestLessonConcept = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].lesson?.concept) return messages[i].lesson.concept;
    }
    return "Photosynthesis";
  }, [messages]);

  const shellBg = highContrast
    ? "bg-black border-yellow-400"
    : "bg-white border-slate-200";
  const streamBg = highContrast ? "bg-black" : "bg-slate-50/70";

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 h-[calc(100vh-4rem)] flex flex-col">
      {/* Single Clean Study Chat Box */}
      <div
        className={`flex-1 min-h-0 flex flex-col rounded-3xl border shadow-sm overflow-hidden ${shellBg}`}
      >
        {/* Subtle Chat Stream Area */}
        <div className={`flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 ${streamBg}`}>
          {/* Empty Welcome State inside the Chat Box */}
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl">
                {isDeaf ? "🤟" : isDownSyndrome ? "🌟" : "📖"}
              </div>
              <div className="space-y-1.5 max-w-md">
                <h2 className={`text-xl font-black ${highContrast ? "text-yellow-300" : "text-slate-900"}`}>
                  {isDeaf
                    ? "Visual & Sign-Supported Study Chat"
                    : isDownSyndrome
                    ? "Friendly Step-by-Step Study Chat"
                    : "Your Focused Study Chat"}
                </h2>
                <p className={`text-xs sm:text-sm ${highContrast ? "text-yellow-100/80" : "text-slate-600"}`}>
                  Click <strong>Select Class → Topic → Concept</strong> below to load a grounded CBSE lesson, or type any question.
                </p>
              </div>
              {isDeaf && (
                <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
                  Sign support uses placeholder glosses, not verified ISL/ASL.
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {["Photosynthesis", "Water Cycle", "Fractions (Halves and Quarters)"].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => onSelectConcept(sample)}
                    className={`rounded-xl border font-bold transition ${
                      isDownSyndrome ? "px-4 py-2.5 text-sm min-h-[48px]" : "px-3.5 py-2 text-xs"
                    } ${
                      highContrast
                        ? "bg-black border-yellow-400 text-yellow-300 hover:bg-yellow-950/60"
                        : "bg-white border-slate-200 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50"
                    }`}
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Messages */}
          {messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div
                    className={`max-w-[82%] rounded-2xl rounded-tr-md px-4 py-2.5 text-sm font-semibold shadow-2xs ${
                      highContrast
                        ? "bg-yellow-400 text-black"
                        : "bg-slate-900 text-white"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            }

            if (msg.type === "lesson") {
              return (
                <div key={msg.id} className="flex justify-start">
                  <InlineLessonCard
                    message={msg}
                    learnerType={learnerType}
                    learnerId={activeLearner?.learner_id}
                    highContrast={highContrast}
                    onEvaluateAnswer={onEvaluateAnswer}
                    onTriggerAdaptation={onTriggerAdaptation}
                    onQuickAction={handleQuickAction}
                    isEvaluating={isEvaluating}
                  />
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex justify-start">
                <div
                  className={`max-w-[85%] rounded-2xl rounded-tl-md border px-4 py-3 text-sm leading-relaxed shadow-2xs ${
                    highContrast
                      ? "bg-black border-yellow-400 text-yellow-200"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                >
                  <MarkdownMessage content={msg.content} highContrast={highContrast} />
                  <MiniVisualSteps steps={msg.visualSteps} />
                  <InlineQuizCard assessment={msg.assessment} />
                  {!isDeaf && (
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== "undefined" && "speechSynthesis" in window) {
                          window.speechSynthesis.cancel();
                          const u = new SpeechSynthesisUtterance(stripMarkdownForSpeech(msg.content));
                          u.rate = isDownSyndrome ? 0.8 : 1.0;
                          window.speechSynthesis.speak(u);
                        }
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                    >
                      <Volume2 size={12} /> Read aloud
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {(isLoadingLesson || isSendingChat) && (
            <div className="flex justify-start">
              <div
                className={`rounded-2xl border px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
                  highContrast
                    ? "bg-black border-yellow-400 text-yellow-300"
                    : "bg-white border-slate-200 text-slate-600"
                }`}
              >
                <span className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                <span>
                  {isLoadingLesson
                    ? "Loading grounded lesson inside chat..."
                    : "Thinking..."}
                </span>
              </div>
            </div>
          )}

          <div ref={endOfChatRef} />
        </div>

        {/* Inline Deaf Sign Cards Tray (optional toggle) */}
        {isDeaf && showSignTray && (
          <div className="border-t border-indigo-200 bg-indigo-50/70 px-4 py-3 space-y-2 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-extrabold text-indigo-900">Quick Visual Sign Cards</span>
                <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  placeholder glosses, not verified ISL/ASL
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowSignTray(false)}
                className="text-indigo-700 hover:text-indigo-950 p-1"
                aria-label="Close sign cards"
              >
                <X size={15} />
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {quickSigns.map((sign) => (
                <button
                  key={sign.id}
                  type="button"
                  onClick={() => {
                    setActiveSignTerm(sign.term);
                    setInputText(`Tell me about ${sign.term}`);
                  }}
                  className={`shrink-0 w-24 rounded-xl border p-2 text-center bg-white transition ${
                    activeSignObject?.id === sign.id
                      ? "border-indigo-500 ring-1 ring-indigo-300"
                      : "border-indigo-100 hover:border-indigo-300"
                  }`}
                >
                  <SignIllustrationSVG svgType={sign.svgType} term={sign.term} className="w-14 h-14 mx-auto" />
                  <span className="text-[11px] font-bold text-slate-800 block truncate mt-1">
                    {sign.term}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Inline Deaf Live MediaPipe Webcam Gesture Panel (optional toggle) */}
        {isDeaf && showWebcamPanel && (
          <div className="border-t border-indigo-200 bg-white px-4 py-3 max-h-[340px] overflow-y-auto space-y-2 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-extrabold text-indigo-900">
                  Live MediaPipe Webcam Sign Input
                </span>
                <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  placeholder glosses, not verified ISL/ASL
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowWebcamPanel(false)}
                className="text-slate-500 hover:text-slate-900 p-1"
                aria-label="Close webcam gesture input"
              >
                <X size={15} />
              </button>
            </div>
            <SignGesturePractice
              currentSign={{
                id: activeSignObject.id,
                term: activeSignObject.term,
                gloss: activeSignObject.gloss,
                svgType: activeSignObject.svgType,
                handshape: activeSignObject.handshape,
                movement: activeSignObject.movement,
                location: activeSignObject.location,
                steps: activeSignObject.steps,
                description: activeSignObject.description
              }}
              learnerId={activeLearner?.learner_id}
              onPracticeSuccess={(sign, result) => {
                const conf = Math.round((result?.confidence || 0.85) * 100);
                setShowWebcamPanel(false);
                onSendChat(`I signed "${sign?.term || activeSignObject.term}" (${conf}% match). Explain it visually!`);
              }}
            />
          </div>
        )}

        {/* Bottom Dock: Cascading Dropdown + Adaptive Input Bar */}
        <div
          ref={selectorRef}
          className={`relative border-t px-3 sm:px-4 py-3 space-y-2.5 shrink-0 ${
            highContrast ? "bg-black border-yellow-400/60" : "bg-white border-slate-200"
          }`}
        >
          {/* Cascading Dropdown Popover: Class -> Topic -> Detailed Sub-topic / Concept */}
          {selectorOpen && (
            <div
              className={`absolute bottom-full left-3 right-3 sm:left-4 sm:right-4 mb-2 rounded-2xl border shadow-xl overflow-hidden z-30 ${
                highContrast
                  ? "bg-black border-yellow-400 text-yellow-200"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            >
              <div
                className={`flex items-center justify-between px-4 py-2.5 border-b ${
                  highContrast ? "border-yellow-500/40" : "bg-slate-50 border-slate-200"
                }`}
              >
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  Select Class → Topic → Detailed Sub-topic
                </span>
                <button
                  type="button"
                  onClick={() => setSelectorOpen(false)}
                  className="text-slate-400 hover:text-slate-800 p-1"
                  aria-label="Close selector"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 max-h-[300px]">
                {/* Column 1: Class (CBSE Grade 1-10 + KG/Montessori) */}
                <div className="p-3 overflow-y-auto max-h-[260px] space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                    1. Class
                  </p>
                  {CLASS_OPTIONS.map((cls) => {
                    const count = gradeCounts[cls.grade] || 0;
                    const isSelected = Number(selectedGrade) === cls.grade;
                    return (
                      <button
                        key={cls.grade}
                        type="button"
                        onClick={() => setSelectedGrade(cls.grade)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold transition ${
                          isSelected
                            ? "bg-slate-900 text-white"
                            : count > 0
                            ? "text-slate-700 hover:bg-slate-100"
                            : "text-slate-400 hover:bg-slate-50"
                        }`}
                      >
                        <span>{cls.label}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Column 2: Topic (filtered by Class) */}
                <div className="p-3 overflow-y-auto max-h-[260px] space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                    2. Topic
                  </p>
                  {filteredTopicsForGrade.length === 0 ? (
                    <p className="text-xs text-slate-400 px-2 py-3">
                      No pre-indexed topics for this grade yet. Ask anything in the chat bar below!
                    </p>
                  ) : (
                    filteredTopicsForGrade.map((tName) => {
                      const isSelected = selectedTopicName === tName;
                      return (
                        <button
                          key={tName}
                          type="button"
                          onClick={() => setSelectedTopicName(tName)}
                          className={`w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold transition ${
                            isSelected
                              ? "bg-emerald-600 text-white"
                              : "text-slate-700 hover:bg-emerald-50"
                          }`}
                        >
                          {tName}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Column 3: Detailed Sub-topic / Concept */}
                <div className="p-3 overflow-y-auto max-h-[260px] space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                    3. Sub-topic / Concept
                  </p>
                  {filteredConcepts.length === 0 ? (
                    <p className="text-xs text-slate-400 px-2 py-3">
                      Select a Topic to view concepts.
                    </p>
                  ) : (
                    filteredConcepts.map((item) => (
                      <button
                        key={item.concept}
                        type="button"
                        onClick={() => handlePickConcept(item.concept)}
                        className="w-full text-left px-2.5 py-2.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 transition space-y-0.5"
                      >
                        <span className="text-xs font-extrabold text-slate-900 block leading-snug">
                          {item.concept}
                        </span>
                        <span className="text-[10px] text-slate-500 block truncate">
                          {item.subject}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Row 1: Cascading Selector Trigger + Profile-Specific Adaptive Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectorOpen((o) => !o)}
              className={`inline-flex items-center gap-1.5 rounded-xl border font-bold transition ${
                isDownSyndrome ? "px-4 py-2.5 text-sm min-h-[46px]" : "px-3 py-1.5 text-xs"
              } ${
                selectorOpen
                  ? "bg-slate-900 text-white border-slate-900"
                  : highContrast
                  ? "bg-black border-yellow-400 text-yellow-300 hover:bg-yellow-950/60"
                  : "bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200"
              }`}
            >
              <BookOpen size={14} />
              <span>Select Class → Topic → Concept</span>
              {selectorOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </button>

            {/* Deaf-Adaptive Controls */}
            {isDeaf && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowWebcamPanel((v) => !v);
                    setShowSignTray(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                    showWebcamPanel
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100"
                  }`}
                >
                  <Camera size={14} />
                  Webcam Sign
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSignTray((v) => !v);
                    setShowWebcamPanel(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                    showSignTray
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100"
                  }`}
                >
                  <Hand size={14} />
                  Sign Cards
                </button>
                <span className="text-[10px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                  placeholder glosses, not verified ISL/ASL
                </span>
              </>
            )}

            {/* Down Syndrome-Adaptive Controls: Larger Touch Targets */}
            {isDownSyndrome && (
              <>
                <button
                  type="button"
                  onClick={() => handleQuickAction("explain_simpler", latestLessonConcept)}
                  className="px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-sm font-bold min-h-[46px] transition"
                >
                  Explain Simpler
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAction("next_step", latestLessonConcept)}
                  className="px-4 py-2.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 text-sm font-bold min-h-[46px] transition"
                >
                  Next Small Step
                </button>
              </>
            )}
          </div>

          {/* Row 2: Clean Input Form */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isDeaf
                  ? "Type a question or use Webcam Sign / Sign Cards..."
                  : isDownSyndrome
                  ? "Ask a short question or tap a button above..."
                  : "Ask any CBSE topic or follow-up question..."
              }
              className={`flex-1 rounded-2xl border px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition ${
                isDownSyndrome ? "py-3.5 text-base min-h-[52px]" : "py-2.5 text-sm"
              } ${
                highContrast
                  ? "bg-black border-yellow-400 text-yellow-200 placeholder-yellow-200/50"
                  : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
              }`}
            />

            {!isDeaf && (
              <button
                type="button"
                onClick={handleVoiceToggle}
                aria-label="Voice input"
                title="Ask with voice"
                className={`rounded-2xl border flex items-center justify-center transition ${
                  isDownSyndrome ? "w-[52px] h-[52px]" : "w-10 h-10"
                } ${
                  isListening
                    ? "bg-red-500 text-white border-red-600 animate-pulse"
                    : highContrast
                    ? "bg-black border-yellow-400 text-yellow-300"
                    : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            )}

            <button
              type="submit"
              disabled={!inputText.trim() || isSendingChat || isLoadingLesson}
              className={`inline-flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold transition shadow-xs ${
                isDownSyndrome ? "px-6 h-[52px] text-base" : "px-4 h-10 text-sm"
              }`}
            >
              <Send size={16} />
              <span>{isDownSyndrome ? "Ask" : "Send"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}


function InlineQuizCard({ assessment }) {
  const [selected, setSelected] = React.useState(null);
  if (!assessment || !assessment.question) return null;
  const answer = assessment.correct_answer || assessment.expected_answer;
  const isCorrect = selected === answer;
  return (
    <div style={{ marginTop: "10px", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a" }}>
      <div style={{ fontWeight: 600, marginBottom: "8px" }}>Quick Check: {assessment.question}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {(assessment.options || []).map((opt, idx) => {
          const picked = selected === opt;
          const correct = opt === answer;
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
              style={{ textAlign: "left", padding: "8px 10px", borderRadius: "8px", border: `1px solid ${border}`, background: bg, cursor: "pointer", color: "#0f172a" }}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {selected && (
        <div style={{ marginTop: "8px", fontSize: "0.9em", fontWeight: 600, color: isCorrect ? "#15803d" : "#b91c1c" }}>
          {isCorrect ? "Correct!" : `Not quite — the correct answer is: ${answer}`}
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
        <div key={idx} style={{ padding: "10px 12px", borderRadius: "10px", border: "1px solid #dbeafe", background: "#eff6ff", color: "#0f172a" }}>
          <div style={{ fontWeight: 600, fontSize: "0.9em", color: "#1e40af" }}>{s.step}</div>
          <pre style={{ margin: "4px 0", whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: "0.95em" }}>{s.visual}</pre>
          <div style={{ fontSize: "0.85em", color: "#334155" }}>{s.caption}</div>
        </div>
      ))}
    </div>
  );
}
