import React from "react";
import { Hand, Sparkles, BookOpen, ArrowRight } from "lucide-react";

const LEARNER_CARDS = [
  {
    id: "deaf_demo_learner",
    learnerType: "deaf",
    title: "Deaf / Sign-Supported",
    subtitle: "Visual-first lessons, captions, sign cards & live webcam gesture practice.",
    note: "placeholder glosses, not verified ISL/ASL",
    icon: Hand,
    accent: "indigo",
    badge: "Audio-Independent",
    borderClass: "hover:border-indigo-500 hover:bg-indigo-50/40",
    iconBg: "bg-indigo-100 text-indigo-700",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    ctaClass: "text-indigo-700"
  },
  {
    id: "down_syndrome_demo_learner",
    learnerType: "down_syndrome",
    title: "Down Syndrome / Simplified Micro-Lessons",
    subtitle: "Short step-by-step micro-lessons, gentle pacing & large visual buttons.",
    note: "0.5x / 0.75x gentle pacing & encouraging feedback",
    icon: Sparkles,
    accent: "emerald",
    badge: "Low Cognitive Load",
    borderClass: "hover:border-emerald-500 hover:bg-emerald-50/40",
    iconBg: "bg-emerald-100 text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    ctaClass: "text-emerald-700"
  },
  {
    id: "standard_learner",
    learnerType: "general",
    title: "Standard",
    subtitle: "Clean text chat, grounded CBSE explanations, diagrams & quick checks.",
    note: "Grades 1–10 CBSE + Montessori & open-domain questions",
    icon: BookOpen,
    accent: "slate",
    badge: "General Curriculum",
    borderClass: "hover:border-slate-600 hover:bg-slate-50",
    iconBg: "bg-slate-200 text-slate-800",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    ctaClass: "text-slate-800"
  }
];

export default function LearnerGate({ onSelectLearnerType, highContrast = false }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl space-y-8">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white text-2xl shadow-sm">
            🌱
          </div>
          <h1
            className={`text-3xl sm:text-4xl font-black tracking-tight ${
              highContrast ? "text-yellow-300" : "text-slate-900"
            }`}
          >
            Choose Type of Learner
          </h1>
          <p
            className={`text-sm sm:text-base max-w-xl mx-auto ${
              highContrast ? "text-yellow-100/90" : "text-slate-600"
            }`}
          >
            Same Knowledge, adapted to how you learn best. Pick a profile to enter your focused Study Chat.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {LEARNER_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectLearnerType(card)}
                className={`group text-left rounded-3xl border-2 p-6 transition-all flex flex-col justify-between min-h-[240px] shadow-xs hover:shadow-md focus:outline-none ${
                  highContrast
                    ? "bg-black border-yellow-400 text-yellow-200 hover:bg-yellow-950/40"
                    : `bg-white border-slate-200 ${card.borderClass}`
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        highContrast ? "bg-yellow-400 text-black" : card.iconBg
                      }`}
                    >
                      <Icon size={24} />
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        highContrast
                          ? "border-yellow-400 text-yellow-300 bg-transparent"
                          : card.badgeClass
                      }`}
                    >
                      {card.badge}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2
                      className={`text-lg font-extrabold leading-snug ${
                        highContrast ? "text-yellow-300" : "text-slate-900"
                      }`}
                    >
                      {card.title}
                    </h2>
                    <p
                      className={`text-xs leading-relaxed ${
                        highContrast ? "text-yellow-100/80" : "text-slate-600"
                      }`}
                    >
                      {card.subtitle}
                    </p>
                  </div>
                </div>

                <div className="pt-5 space-y-2">
                  <p
                    className={`text-[11px] font-medium ${
                      highContrast
                        ? "text-yellow-300/80"
                        : card.learnerType === "deaf"
                        ? "text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 inline-block"
                        : "text-slate-400"
                    }`}
                  >
                    {card.note}
                  </p>
                  <div
                    className={`flex items-center gap-1.5 text-sm font-bold ${
                      highContrast ? "text-yellow-300" : card.ctaClass
                    }`}
                  >
                    <span>Start Learning</span>
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p
          className={`text-center text-xs ${
            highContrast ? "text-yellow-200/70" : "text-slate-400"
          }`}
        >
          Switch learner types, practice all 96 sign shapes, take quizzes, or check offline cache anytime in Settings (⚙).
        </p>
      </div>
    </div>
  );
}
