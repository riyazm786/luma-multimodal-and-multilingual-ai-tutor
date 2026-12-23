import React, { useEffect, useState } from "react";
import {
  X,
  Users,
  Sparkles,
  Hand,
  Target,
  Award,
  Download,
  Cpu,
  Wifi,
  WifiOff,
  Eye,
  Sun,
  Upload,
  TrendingUp,
  BarChart3,
  UserPlus,
  GraduationCap,
  Trash2,
  ChevronRight
} from "lucide-react";
import { getOfflineCacheStats } from "../services/api";
import {
  loadSignMastery,
  getMasteryStats,
  loadQuizBenchmarks,
  computeBenchmarkSummary,
  buildBenchmarkExportPayload,
  MASTERY_EVENT_NAME
} from "../utils/signMasteryStore";

const DEMO_LESSONS = [
  { label: "Photosynthesis (Grade 5)", concept: "Photosynthesis" },
  { label: "Water Cycle (Grade 4)", concept: "Water Cycle" },
  { label: "Fractions 1/2 & 1/4 (Grade 3)", concept: "Fractions (Halves and Quarters)" },
  { label: "Ohm's Law (Grade 10)", concept: "Electricity and Ohm's Law (CBSE Grade 10)" }
];

export default function SettingsDrawer({
  isOpen,
  onClose,
  learners = [],
  activeLearner,
  onSwitchLearner,
  onReturnToGate,
  onOpenCustomLearner,
  onRunDemoLesson,
  onOpenVivaTour,
  onOpenSignStudio,
  onOpenSignQuiz,
  onOpenCertificate,
  onOpenUploadModal,
  onOpenProgress,
  onOpenAnalytics,
  onClearChat,
  highContrast = false,
  onToggleContrast,
  hardware,
  health
}) {
  const [masteryStats, setMasteryStats] = useState(() => getMasteryStats(loadSignMastery()));
  const [quizSummary, setQuizSummary] = useState(() => computeBenchmarkSummary(loadQuizBenchmarks()));
  const [cacheStats, setCacheStats] = useState(() => getOfflineCacheStats());
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [swStatus, setSwStatus] = useState(
    typeof window !== "undefined" && window.__AI_TUTOR_SW_STATUS__
      ? window.__AI_TUTOR_SW_STATUS__
      : "checking"
  );
  const [exportNotice, setExportNotice] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    const refresh = () => {
      setMasteryStats(getMasteryStats(loadSignMastery()));
      setQuizSummary(computeBenchmarkSummary(loadQuizBenchmarks()));
      setCacheStats(getOfflineCacheStats());
      setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
      if (typeof window !== "undefined" && window.__AI_TUTOR_SW_STATUS__) {
        setSwStatus(window.__AI_TUTOR_SW_STATUS__);
      }
    };
    refresh();

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(MASTERY_EVENT_NAME, refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    window.addEventListener("ai-tutor-sw-status", refresh);
    window.addEventListener("ai-tutor-offline-cache-updated", refresh);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(MASTERY_EVENT_NAME, refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
      window.removeEventListener("ai-tutor-sw-status", refresh);
      window.removeEventListener("ai-tutor-offline-cache-updated", refresh);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExportBenchmarks = () => {
    const payload = buildBenchmarkExportPayload(activeLearner?.name || "Inclusive Learner");
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai_tutor_ieee_sign_benchmarks_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExportNotice("Exported! Save as benchmarks/quiz_benchmark.json for terminal_results.py.");
    setTimeout(() => setExportNotice(null), 4000);
  };

  const quickLearnerOptions = [
    {
      id: "deaf_demo_learner",
      label: "Deaf / Sign-Supported",
      sub: "Sign cards + webcam gesture input",
      type: "deaf"
    },
    {
      id: "down_syndrome_demo_learner",
      label: "Down Syndrome / Micro-Lessons",
      sub: "Simplified steps + gentle pacing",
      type: "down_syndrome"
    },
    {
      id: "standard_learner",
      label: "Standard",
      sub: "Clean text chat + CBSE diagrams",
      type: "general"
    }
  ];

  const customLearners = learners.filter(
    (l) => !quickLearnerOptions.some((q) => q.id === l.learner_id)
  );

  const panelBg = highContrast
    ? "bg-black text-yellow-200 border-yellow-400"
    : "bg-white text-slate-800 border-slate-200";
  const cardBg = highContrast
    ? "bg-black border-yellow-500/60"
    : "bg-slate-50 border-slate-200";
  const sectionLabel = highContrast ? "text-yellow-300" : "text-slate-400";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-Over Panel */}
      <aside
        role="dialog"
        aria-label="Settings and Tools"
        className={`relative w-full max-w-md h-full border-l shadow-2xl flex flex-col overflow-hidden ${panelBg}`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between px-5 py-4 border-b shrink-0 ${
            highContrast ? "border-yellow-400/50" : "border-slate-200"
          }`}
        >
          <div>
            <h2 className="text-base font-black">Settings & Tools</h2>
            <p className={`text-xs ${highContrast ? "text-yellow-200/70" : "text-slate-500"}`}>
              Secondary studios, mastery tracking & system status
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition ${
              highContrast
                ? "border-yellow-400 text-yellow-300 hover:bg-yellow-400 hover:text-black"
                : "border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* 1. Switch Learner Type */}
          <section className="space-y-2.5">
            <h3 className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${sectionLabel}`}>
              <Users size={13} /> Switch Learner Type
            </h3>
            <div className="space-y-1.5">
              {quickLearnerOptions.map((opt) => {
                const isActive = activeLearner?.learner_id === opt.id || activeLearner?.learner_type === opt.type;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onSwitchLearner(opt);
                      onClose();
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
                      isActive
                        ? highContrast
                          ? "bg-yellow-400 text-black border-yellow-300 font-bold"
                          : "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold"
                        : highContrast
                        ? "border-yellow-600/60 hover:bg-yellow-950/50"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div>
                      <span className="text-xs font-extrabold block">{opt.label}</span>
                      <span
                        className={`text-[11px] block ${
                          isActive && !highContrast ? "text-emerald-800" : isActive ? "text-black/80" : "text-slate-500"
                        }`}
                      >
                        {opt.sub}
                      </span>
                    </div>
                    {isActive && (
                      <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white shrink-0">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}

              {customLearners.map((cl) => {
                const isActive = activeLearner?.learner_id === cl.learner_id;
                return (
                  <button
                    key={cl.learner_id}
                    type="button"
                    onClick={() => {
                      onSwitchLearner({ id: cl.learner_id, label: cl.name, type: cl.learner_type, profile: cl });
                      onClose();
                    }}
                    className={`w-full text-left px-3.5 py-2 rounded-xl border transition flex items-center justify-between ${
                      isActive
                        ? "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold"
                        : "bg-white border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs font-bold">{cl.name}</span>
                    <span className="text-[10px] uppercase font-bold text-slate-500">{cl.learner_type}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCustomLearner();
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${cardBg} hover:opacity-90`}
              >
                <UserPlus size={13} /> Custom Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReturnToGate();
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${cardBg} hover:opacity-90`}
              >
                Welcome Screen
              </button>
            </div>
          </section>

          {/* 2. Trial / Demo Mode */}
          <section className="space-y-2.5">
            <h3 className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${sectionLabel}`}>
              <Sparkles size={13} /> Trial / Demo Mode
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {DEMO_LESSONS.map((d) => (
                <button
                  key={d.concept}
                  type="button"
                  onClick={() => {
                    onRunDemoLesson(d.concept);
                    onClose();
                  }}
                  className={`text-left px-3 py-2 rounded-xl border text-[11px] font-bold transition ${
                    highContrast
                      ? "border-yellow-500/60 hover:bg-yellow-950/50 text-yellow-200"
                      : "bg-white border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 text-slate-700"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenVivaTour();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-xs font-bold transition"
            >
              <span className="flex items-center gap-2">
                <GraduationCap size={15} className="text-amber-700" />
                Guided Examiner Viva Demo Tour
              </span>
              <ChevronRight size={15} className="text-amber-700" />
            </button>
          </section>

          {/* 3. Sign Language Studio, Quiz & Mastery */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${sectionLabel}`}>
                <Hand size={13} /> Sign Language & Mastery
              </h3>
              <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                {masteryStats.masteredCount} / {masteryStats.totalSigns}
              </span>
            </div>

            <div className={`rounded-2xl border p-3.5 space-y-3 ${cardBg}`}>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Signs Mastered</span>
                  <span>
                    {masteryStats.masteredCount} / {masteryStats.totalSigns} ({masteryStats.percentComplete}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all"
                    style={{ width: `${masteryStats.percentComplete}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Quiz Accuracy: {quizSummary.totalAttempts > 0 ? `${quizSummary.accuracyPct}%` : "—"}</span>
                  <span>{quizSummary.totalAttempts} attempts</span>
                </div>
              </div>

              <p className="text-[10px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                placeholder glosses, not verified ISL/ASL
              </p>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSignStudio();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs"
                >
                  <span className="flex items-center gap-2">
                    <Hand size={15} />
                    Practice Sign Language (96 Shapes Studio)
                  </span>
                  <ChevronRight size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSignQuiz();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-bold transition"
                >
                  <span className="flex items-center gap-2">
                    <Target size={15} className="text-indigo-600" />
                    Sign to Answer Quiz & Mastery ({masteryStats.masteredCount} / {masteryStats.totalSigns})
                  </span>
                  <ChevronRight size={15} className="text-indigo-600" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCertificate();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold transition"
                >
                  <span className="flex items-center gap-2">
                    <Award size={15} className="text-amber-600" />
                    Completion Certificate
                  </span>
                  <ChevronRight size={15} className="text-amber-600" />
                </button>

                <button
                  type="button"
                  onClick={handleExportBenchmarks}
                  className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
                >
                  <Download size={14} />
                  Export Benchmark JSON
                </button>
                {exportNotice && (
                  <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                    {exportNotice}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* 4. Accessibility & Learning Tools */}
          <section className="space-y-2">
            <h3 className={`text-[11px] font-bold uppercase tracking-wider ${sectionLabel}`}>
              Accessibility & Tools
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onToggleContrast}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition ${
                  highContrast
                    ? "bg-yellow-400 text-black border-yellow-300"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {highContrast ? <Sun size={14} /> : <Eye size={14} />}
                {highContrast ? "Standard Contrast" : "High Contrast"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUploadModal();
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border bg-white border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
              >
                <Upload size={14} className="text-emerald-600" />
                Add Curriculum
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenProgress();
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border bg-white border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
              >
                <TrendingUp size={14} className="text-indigo-600" />
                Progress Log
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAnalytics();
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border bg-white border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
              >
                <BarChart3 size={14} className="text-purple-600" />
                Adaptation Logs
              </button>
            </div>
            {onClearChat && (
              <button
                type="button"
                onClick={() => {
                  onClearChat();
                  onClose();
                }}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 text-xs font-semibold transition"
              >
                <Trash2 size={13} /> Clear Current Study Chat
              </button>
            )}
          </section>

          {/* 5. System, Hardware & Offline PWA Cache Status */}
          <section className="space-y-2.5 pb-4">
            <h3 className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${sectionLabel}`}>
              <Cpu size={13} /> System, Hardware & Offline PWA Cache
            </h3>
            <div className={`rounded-2xl border p-3.5 text-xs space-y-2 ${cardBg}`}>
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                <span className="font-semibold flex items-center gap-1.5">
                  {isOnline ? (
                    <Wifi size={14} className="text-emerald-600" />
                  ) : (
                    <WifiOff size={14} className="text-amber-600" />
                  )}
                  Connection / PWA
                </span>
                <span
                  className={`font-bold px-2 py-0.5 rounded-full text-[11px] ${
                    !isOnline
                      ? "bg-amber-100 text-amber-800"
                      : swStatus === "ready"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {!isOnline ? "Offline Active" : swStatus === "ready" ? "Offline Ready" : swStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Offline Cache</span>
                <span className="font-bold">
                  {cacheStats.cachedLessonsCount} lessons + 96 sign SVGs
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">LLM / RAG</span>
                <span className="font-bold uppercase">
                  {health?.llm_provider || "FALLBACK"} / {health?.embedding_provider || "SCIKIT"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">OS / CPU</span>
                <span className="font-semibold text-right">
                  {hardware?.os || "Local Host"} ({hardware?.cpu_count_logical || "—"} cores)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Memory</span>
                <span className="font-semibold">
                  {hardware?.ram_total_gb ? `${hardware.ram_available_gb} / ${hardware.ram_total_gb} GB free` : "Checking..."}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">GPU</span>
                <span className="font-semibold text-right truncate max-w-[190px]">
                  {hardware?.gpu_name || "Integrated / CPU"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Version</span>
                <span className="font-semibold">{health?.version || "1.0.0"}</span>
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
