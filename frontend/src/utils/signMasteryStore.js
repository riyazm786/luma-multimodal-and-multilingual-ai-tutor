import { PREDEFINED_SIGNS } from "../data/predefinedSignsDataset";

export const SIGN_MASTERY_STORAGE_KEY = "ai-tutor-sign-mastery";
export const QUIZ_BENCHMARK_STORAGE_KEY = "ai-tutor-quiz-benchmarks";
export const MASTERY_EVENT_NAME = "ai-tutor-mastery-updated";

const DEFAULT_MASTERY_STATE = {
  mastered: {},
  practiced: {}
};

const DEFAULT_BENCHMARK_STATE = {
  attempts: []
};

function safeReadJson(key, fallback) {
  if (typeof window === "undefined" || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch (_) {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(MASTERY_EVENT_NAME));
  } catch (_) {
    // Ignore storage quota or restricted context errors
  }
}

/**
 * Resolves any sign descriptor (id, svgType, or term) to its canonical
 * entry in the 96-sign predefined dataset when possible.
 */
export function resolveCanonicalSign(signInput) {
  if (!signInput) return null;
  if (typeof signInput === "string") {
    const q = signInput.toLowerCase().trim();
    return (
      PREDEFINED_SIGNS.find(
        (s) =>
          s.id.toLowerCase() === q ||
          s.svgType.toLowerCase() === q ||
          s.term.toLowerCase() === q ||
          s.term.toLowerCase().includes(q)
      ) || null
    );
  }

  const byId = signInput.id && PREDEFINED_SIGNS.find((s) => s.id === signInput.id);
  if (byId) return byId;

  const svgType = (signInput.svgType || "").toLowerCase().trim();
  if (svgType) {
    const bySvg = PREDEFINED_SIGNS.find((s) => s.svgType.toLowerCase() === svgType);
    if (bySvg) return bySvg;
  }

  const term = (signInput.term || "").toLowerCase().trim();
  if (term) {
    return (
      PREDEFINED_SIGNS.find(
        (s) =>
          s.term.toLowerCase() === term ||
          s.term.toLowerCase().includes(term) ||
          term.includes(s.term.toLowerCase())
      ) || null
    );
  }
  return null;
}

export function loadSignMastery() {
  const data = safeReadJson(SIGN_MASTERY_STORAGE_KEY, DEFAULT_MASTERY_STATE);
  return {
    mastered: data.mastered && typeof data.mastered === "object" ? data.mastered : {},
    practiced: data.practiced && typeof data.practiced === "object" ? data.practiced : {}
  };
}

/**
 * Records a practice or quiz attempt for a sign, marking it mastered
 * when isMastered is true.
 */
export function recordSignPractice({ sign, isMastered = false, score = 0, source = "webcam" }) {
  const canonical = resolveCanonicalSign(sign);
  if (!canonical) {
    return loadSignMastery();
  }

  const state = loadSignMastery();
  const prevPracticed = state.practiced[canonical.id] || { attempts: 0 };
  state.practiced[canonical.id] = {
    attempts: prevPracticed.attempts + 1,
    lastScore: Math.round(score),
    lastPracticedAt: Date.now()
  };

  if (isMastered) {
    const existing = state.mastered[canonical.id];
    state.mastered[canonical.id] = {
      id: canonical.id,
      term: canonical.term,
      category: canonical.category,
      svgType: canonical.svgType,
      masteredAt: existing?.masteredAt || Date.now(),
      lastVerifiedAt: Date.now(),
      bestScore: Math.max(existing?.bestScore || 0, Math.round(score)),
      source
    };
  }

  safeWriteJson(SIGN_MASTERY_STORAGE_KEY, state);
  return state;
}

export function resetSignMastery() {
  safeWriteJson(SIGN_MASTERY_STORAGE_KEY, DEFAULT_MASTERY_STATE);
  return DEFAULT_MASTERY_STATE;
}

export function getMasteryStats(masteryState = loadSignMastery()) {
  const totalSigns = PREDEFINED_SIGNS.length;
  const masteredMap = masteryState.mastered || {};
  const practicedMap = masteryState.practiced || {};

  const validIds = new Set(PREDEFINED_SIGNS.map((s) => s.id));
  const masteredIds = Object.keys(masteredMap).filter((id) => validIds.has(id));
  const practicedIds = Object.keys(practicedMap).filter((id) => validIds.has(id));

  const alphabetSigns = PREDEFINED_SIGNS.filter(
    (s) => s.category === "Alphabet Foundation"
  );
  const alphabetMasteredCount = alphabetSigns.filter((s) => Boolean(masteredMap[s.id])).length;

  const masteredCount = masteredIds.length;
  const milestones = [
    {
      id: "milestone_10",
      title: "Foundational Sign Explorer",
      requirement: "10 Signs Mastered",
      target: 10,
      current: Math.min(masteredCount, 10),
      unlocked: masteredCount >= 10
    },
    {
      id: "milestone_alphabet",
      title: "Manual Alphabet A–Z Scholar",
      requirement: "26/26 Alphabet Letters Mastered",
      target: alphabetSigns.length,
      current: alphabetMasteredCount,
      unlocked: alphabetMasteredCount >= alphabetSigns.length
    },
    {
      id: "milestone_all",
      title: "Complete 96-Sign Mastery",
      requirement: `${totalSigns}/${totalSigns} Signs Mastered`,
      target: totalSigns,
      current: masteredCount,
      unlocked: masteredCount >= totalSigns
    }
  ];

  const unlockedMilestones = milestones.filter((m) => m.unlocked);

  return {
    totalSigns,
    masteredCount,
    practicedCount: practicedIds.length,
    masteredIds,
    alphabetMasteredCount,
    alphabetTotal: alphabetSigns.length,
    percentComplete: totalSigns > 0 ? Math.round((masteredCount / totalSigns) * 100) : 0,
    milestones,
    unlockedMilestones,
    highestMilestone:
      unlockedMilestones.length > 0
        ? unlockedMilestones[unlockedMilestones.length - 1]
        : null
  };
}

export function loadQuizBenchmarks() {
  const data = safeReadJson(QUIZ_BENCHMARK_STORAGE_KEY, DEFAULT_BENCHMARK_STATE);
  return {
    attempts: Array.isArray(data.attempts) ? data.attempts : []
  };
}

export function recordQuizAttempt({
  concept,
  signId = null,
  prompt = "",
  mode = "visual_mcq",
  source = "sign_studio",
  isCorrect = false,
  responseTimeMs = 0,
  matchScore = 0,
  attemptNumber = 1
}) {
  const state = loadQuizBenchmarks();
  const entry = {
    id: `quiz_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    concept: concept || "Unknown",
    signId,
    prompt,
    mode,
    source,
    isCorrect: Boolean(isCorrect),
    responseTimeMs: Math.max(0, Math.round(responseTimeMs)),
    matchScore: Math.round(matchScore),
    attemptNumber
  };

  state.attempts = [entry, ...state.attempts].slice(0, 500);
  safeWriteJson(QUIZ_BENCHMARK_STORAGE_KEY, state);
  return { entry, state };
}

export function clearQuizBenchmarks() {
  safeWriteJson(QUIZ_BENCHMARK_STORAGE_KEY, DEFAULT_BENCHMARK_STATE);
  return DEFAULT_BENCHMARK_STATE;
}

export function computeBenchmarkSummary(benchmarks = loadQuizBenchmarks()) {
  const attempts = benchmarks.attempts || [];
  const totalAttempts = attempts.length;
  const correctCount = attempts.filter((a) => a.isCorrect).length;
  const accuracyPct =
    totalAttempts > 0 ? Number(((correctCount / totalAttempts) * 100).toFixed(1)) : 0;

  const avgResponseTimeMs =
    totalAttempts > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + (a.responseTimeMs || 0), 0) / totalAttempts
        )
      : 0;

  const webcamAttempts = attempts.filter((a) => a.mode === "webcam");
  const mcqAttempts = attempts.filter((a) => a.mode !== "webcam");

  const webcamAccuracyPct =
    webcamAttempts.length > 0
      ? Number(
          (
            (webcamAttempts.filter((a) => a.isCorrect).length / webcamAttempts.length) *
            100
          ).toFixed(1)
        )
      : null;

  const mcqAccuracyPct =
    mcqAttempts.length > 0
      ? Number(
          ((mcqAttempts.filter((a) => a.isCorrect).length / mcqAttempts.length) * 100).toFixed(
            1
          )
        )
      : null;

  const byConcept = {};
  attempts.forEach((a) => {
    const key = a.concept || "General";
    if (!byConcept[key]) {
      byConcept[key] = { attempts: 0, correct: 0, totalResponseMs: 0 };
    }
    byConcept[key].attempts += 1;
    if (a.isCorrect) byConcept[key].correct += 1;
    byConcept[key].totalResponseMs += a.responseTimeMs || 0;
  });

  const perConceptMetrics = Object.entries(byConcept).map(([concept, agg]) => ({
    concept,
    attempts: agg.attempts,
    correct: agg.correct,
    accuracyPct: Number(((agg.correct / agg.attempts) * 100).toFixed(1)),
    avgResponseTimeMs: Math.round(agg.totalResponseMs / agg.attempts)
  }));

  return {
    totalAttempts,
    correctCount,
    accuracyPct,
    avgResponseTimeMs,
    webcamAttempts: webcamAttempts.length,
    webcamAccuracyPct,
    mcqAttempts: mcqAttempts.length,
    mcqAccuracyPct,
    perConceptMetrics
  };
}

export function buildBenchmarkExportPayload(learnerName = "Learner") {
  const masteryState = loadSignMastery();
  const masteryStats = getMasteryStats(masteryState);
  const benchmarks = loadQuizBenchmarks();
  const summary = computeBenchmarkSummary(benchmarks);

  return {
    export_type: "ai_tutor_ieee_sign_benchmarks",
    exported_at: new Date().toISOString(),
    learner_name: learnerName,
    study_disclaimer: "placeholder glosses, not verified ISL/ASL",
    mastery_summary: {
      signs_mastered: masteryStats.masteredCount,
      total_signs: masteryStats.totalSigns,
      percent_complete: masteryStats.percentComplete,
      alphabet_mastered: `${masteryStats.alphabetMasteredCount}/${masteryStats.alphabetTotal}`,
      unlocked_milestones: masteryStats.unlockedMilestones.map((m) => m.title)
    },
    quiz_benchmarks_summary: {
      total_attempts: summary.totalAttempts,
      correct_count: summary.correctCount,
      session_accuracy_pct: summary.accuracyPct,
      average_response_time_ms: summary.avgResponseTimeMs,
      webcam_attempts: summary.webcamAttempts,
      webcam_accuracy_pct: summary.webcamAccuracyPct,
      visual_mcq_attempts: summary.mcqAttempts,
      visual_mcq_accuracy_pct: summary.mcqAccuracyPct
    },
    per_concept_metrics: summary.perConceptMetrics,
    raw_attempts: benchmarks.attempts
  };
}
