import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Target,
  Camera,
  Grid,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Download,
  RotateCcw,
  Clock,
  Award,
  Sparkles
} from "lucide-react";
import { PREDEFINED_SIGNS } from "../data/predefinedSignsDataset";
import SignIllustrationSVG from "./SignIllustrationSVG";
import SignGesturePractice from "./SignGesturePractice";
import {
  recordSignPractice,
  recordQuizAttempt,
  loadQuizBenchmarks,
  computeBenchmarkSummary,
  buildBenchmarkExportPayload,
  MASTERY_EVENT_NAME
} from "../utils/signMasteryStore";

const CBSE_CURATED_PROMPTS = [
  {
    signId: "sign_water",
    concept: "Water Cycle (CBSE Science)",
    prompt: "Show the sign for Water",
    hint: "W-handshape tapping gently against the chin."
  },
  {
    signId: "sign_sun",
    concept: "Photosynthesis (CBSE Science)",
    prompt: "Show the sign for Sun (primary energy source for plants)",
    hint: "Circle high in the air, then open into radiating 5-hand sunbeams."
  },
  {
    signId: "sign_tree",
    concept: "Photosynthesis (CBSE Science)",
    prompt: "Show the sign for Tree",
    hint: "Dominant forearm rises upright with open fluttering fingers."
  },
  {
    signId: "sign_rain",
    concept: "Water Cycle (CBSE Science)",
    prompt: "Show the sign for Rain",
    hint: "Curved 5-hands drop downward like falling droplets."
  },
  {
    signId: "sign_hot",
    concept: "States of Matter (CBSE Science)",
    prompt: "Show the sign for Hot (thermal energy)",
    hint: "Clawed C-handshape turns outward away from the mouth."
  },
  {
    signId: "sign_cold",
    concept: "States of Matter (CBSE Science)",
    prompt: "Show the sign for Cold / Freeze",
    hint: "Both closed fists shiver at chest level."
  },
  {
    signId: "sign_light",
    concept: "Light & Optics (CBSE Science)",
    prompt: "Show the sign for Light",
    hint: "Middle finger flicks off chin into an open upward ray."
  },
  {
    signId: "sign_earth",
    concept: "Our Solar System (CBSE Science)",
    prompt: "Show the sign for Earth / Planet",
    hint: "Thumb and middle finger rock the fist like a tilted axis."
  },
  {
    signId: "sign_letter_b",
    concept: "Alphabet A–Z Foundation",
    prompt: "Which sign represents Letter B?",
    hint: "Four fingers straight upright together, thumb folded across palm."
  },
  {
    signId: "sign_letter_l",
    concept: "Alphabet A–Z Foundation",
    prompt: "Which sign represents Letter L?",
    hint: "Index upright and thumb extended horizontally at 90 degrees."
  },
  {
    signId: "sign_letter_v",
    concept: "Alphabet A–Z Foundation",
    prompt: "Which sign represents Letter V?",
    hint: "Index and middle fingers spread upright in a V-shape."
  },
  {
    signId: "sign_num_5",
    concept: "Numbers & Counting",
    prompt: "Show the sign for Number 5",
    hint: "All five digits spread wide on an open palm."
  },
  {
    signId: "sign_num_2",
    concept: "Numbers & Counting",
    prompt: "Show the sign for Number 2",
    hint: "Index and middle fingers extended in a clean V-shape."
  },
  {
    signId: "sign_flower",
    concept: "Plant Biology (CBSE Science)",
    prompt: "Show the sign for Flower",
    hint: "Pinched O-hand touches one side of nose then the other."
  },
  {
    signId: "sign_understand",
    concept: "Classroom Communication",
    prompt: "Show the sign for Understand",
    hint: "Index finger flicks straight up beside forehead like a lightbulb."
  },
  {
    signId: "sign_good",
    concept: "Social & Emotions",
    prompt: "Show the sign for Good",
    hint: "Closed fist with thumb extended straight upward."
  }
];

function buildQuizDeck(focusConcept) {
  const byId = new Map(PREDEFINED_SIGNS.map((s) => [s.id, s]));
  const conceptLower = (focusConcept || "").toLowerCase();

  let prioritized = [...CBSE_CURATED_PROMPTS];
  if (conceptLower) {
    const scorePriority = (item) => {
      const sign = byId.get(item.signId);
      const hay = `${item.concept} ${item.prompt} ${sign?.term || ""}`.toLowerCase();
      if (conceptLower.includes("photo") && /(sun|tree|flower|water|light)/.test(hay)) return 0;
      if (conceptLower.includes("water") && /(water|rain|sun|hot|cold)/.test(hay)) return 0;
      if (conceptLower.includes("matter") && /(hot|cold|water|big|small)/.test(hay)) return 0;
      if (conceptLower.includes("light") || conceptLower.includes("electr")) {
        if (/(light|dark|fast|hot)/.test(hay)) return 0;
      }
      if (
        (conceptLower.includes("count") ||
          conceptLower.includes("fraction") ||
          conceptLower.includes("trig") ||
          conceptLower.includes("math")) &&
        /(number|letter|earth)/.test(hay)
      ) {
        return 0;
      }
      return 1;
    };
    prioritized.sort((a, b) => scorePriority(a) - scorePriority(b));
  }

  return prioritized
    .map((item) => {
      const targetSign = byId.get(item.signId);
      if (!targetSign) return null;

      // Pick 3 distractors from distinct svgTypes
      const pool = PREDEFINED_SIGNS.filter(
        (s) => s.id !== targetSign.id && s.svgType !== targetSign.svgType
      );
      const sameCategory = pool.filter((s) => s.category === targetSign.category);
      const others = pool.filter((s) => s.category !== targetSign.category);
      const orderedPool = [...sameCategory, ...others];

      // Deterministic pseudo-random spread based on sign id characters
      const seed = targetSign.id
        .split("")
        .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const distractors = [];
      for (let i = 0; i < 3 && orderedPool.length > 0; i += 1) {
        const idx = (seed + i * 7) % orderedPool.length;
        distractors.push(orderedPool.splice(idx, 1)[0]);
      }

      const options = [targetSign, ...distractors];
      // Deterministic option order rotation
      const shift = seed % options.length;
      const rotatedOptions = [...options.slice(shift), ...options.slice(0, shift)];

      return {
        ...item,
        targetSign,
        options: rotatedOptions
      };
    })
    .filter(Boolean);
}

export default function SignQuizMode({
  focusConcept = "",
  learnerId = "deaf_demo_learner",
  learnerName = "Inclusive Learner",
  source = "sign_studio",
  onQuizMasteryChange
}) {
  const deck = useMemo(() => buildQuizDeck(focusConcept), [focusConcept]);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answerMode, setAnswerMode] = useState("visual_mcq"); // visual_mcq | webcam
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [feedbackState, setFeedbackState] = useState(null); // { isCorrect, message, responseTimeMs }
  const [attemptInQuestion, setAttemptInQuestion] = useState(1);
  const [sessionStats, setSessionStats] = useState({
    attempts: 0,
    correct: 0,
    totalMs: 0
  });
  const [benchmarks, setBenchmarks] = useState(() => loadQuizBenchmarks());

  const questionStartRef = useRef(performance.now());

  useEffect(() => {
    setQuestionIdx(0);
    setSelectedOptionId(null);
    setFeedbackState(null);
    setAttemptInQuestion(1);
    questionStartRef.current = performance.now();
  }, [focusConcept]);

  useEffect(() => {
    const sync = () => setBenchmarks(loadQuizBenchmarks());
    window.addEventListener(MASTERY_EVENT_NAME, sync);
    return () => window.removeEventListener(MASTERY_EVENT_NAME, sync);
  }, []);

  const currentQuestion = deck[questionIdx % deck.length];
  const summary = useMemo(() => computeBenchmarkSummary(benchmarks), [benchmarks]);

  const recordOutcome = ({ isCorrect, mode, matchScore, message }) => {
    const elapsedMs = Math.max(120, Math.round(performance.now() - questionStartRef.current));
    const targetSign = currentQuestion.targetSign;

    recordSignPractice({
      sign: targetSign,
      isMastered: isCorrect,
      score: matchScore,
      source: mode === "webcam" ? "quiz_webcam" : "quiz_mcq"
    });

    const { state: nextBenchmarks } = recordQuizAttempt({
      concept: currentQuestion.concept,
      signId: targetSign.id,
      prompt: currentQuestion.prompt,
      mode,
      source,
      isCorrect,
      responseTimeMs: elapsedMs,
      matchScore,
      attemptNumber: attemptInQuestion
    });

    setBenchmarks(nextBenchmarks);
    setSessionStats((prev) => ({
      attempts: prev.attempts + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      totalMs: prev.totalMs + elapsedMs
    }));

    setFeedbackState({
      isCorrect,
      message,
      responseTimeMs: elapsedMs
    });

    if (!isCorrect) {
      setAttemptInQuestion((a) => a + 1);
    }

    if (typeof onQuizMasteryChange === "function") {
      onQuizMasteryChange();
    }
  };

  const handleSelectVisualOption = (optionSign) => {
    if (feedbackState?.isCorrect) return;
    setSelectedOptionId(optionSign.id);
    const isCorrect = optionSign.id === currentQuestion.targetSign.id;
    recordOutcome({
      isCorrect,
      mode: "visual_mcq",
      matchScore: isCorrect ? 100 : 0,
      message: isCorrect
        ? `Correct! '${currentQuestion.targetSign.term}' (${currentQuestion.targetSign.gloss}) marked as mastered.`
        : `You selected '${optionSign.term}'. Hint: ${currentQuestion.hint}`
    });
  };

  const handleWebcamMatchSuccess = (_sign, result) => {
    if (feedbackState?.isCorrect) return;
    const scorePct = Math.round((result?.confidence || 0) * 100);
    recordOutcome({
      isCorrect: Boolean(result?.is_matched),
      mode: "webcam",
      matchScore: scorePct,
      message: result?.is_matched ? `Practice shape matched for '${currentQuestion.targetSign.term}' (${scorePct}% shape similarity).` : "Shape did not match. Try once more."
    });
  };

  const handleNextQuestion = () => {
    setQuestionIdx((idx) => (idx + 1) % deck.length);
    setSelectedOptionId(null);
    setFeedbackState(null);
    setAttemptInQuestion(1);
    questionStartRef.current = performance.now();
  };

  const handleRestartQuiz = () => {
    setQuestionIdx(0);
    setSelectedOptionId(null);
    setFeedbackState(null);
    setAttemptInQuestion(1);
    setSessionStats({ attempts: 0, correct: 0, totalMs: 0 });
    questionStartRef.current = performance.now();
  };

  const handleExportBenchmarks = () => {
    const payload = buildBenchmarkExportPayload(learnerName);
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
  };

  const sessionAccuracy =
    sessionStats.attempts > 0
      ? Math.round((sessionStats.correct / sessionStats.attempts) * 100)
      : 0;
  const sessionAvgMs =
    sessionStats.attempts > 0
      ? Math.round(sessionStats.totalMs / sessionStats.attempts)
      : 0;

  if (!currentQuestion) return null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-5">
      {/* Header & Benchmark Export */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
              <Target size={13} /> CBSE "Sign to Answer" Quiz
            </span>
            <span className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded font-medium">
              placeholder glosses, not verified ISL/ASL
            </span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900">
            Question {questionIdx + 1} of {deck.length}: {currentQuestion.concept}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRestartQuiz}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
          >
            <RotateCcw size={13} /> Reset Session
          </button>
          <button
            type="button"
            onClick={handleExportBenchmarks}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-sm"
          >
            <Download size={13} /> Export Benchmark JSON
          </button>
        </div>
      </div>

      {/* Live Session & Cumulative Telemetry Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Session Accuracy
          </span>
          <span className="text-xl font-black text-emerald-600">{sessionAccuracy}%</span>
          <span className="text-[11px] text-slate-500 block">
            {sessionStats.correct}/{sessionStats.attempts} this session
          </span>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Avg Response Time
          </span>
          <span className="text-xl font-black text-indigo-600 flex items-center gap-1">
            <Clock size={16} /> {sessionAvgMs} ms
          </span>
          <span className="text-[11px] text-slate-500 block">
            Overall avg: {summary.avgResponseTimeMs} ms
          </span>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Total Logged Attempts
          </span>
          <span className="text-xl font-black text-slate-900">{summary.totalAttempts}</span>
          <span className="text-[11px] text-slate-500 block">
            Overall accuracy: {summary.accuracyPct}%
          </span>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Modality Breakdown
          </span>
          <span className="text-xs font-bold text-slate-800 block mt-1">
            Visual MCQ: {summary.mcqAccuracyPct !== null ? `${summary.mcqAccuracyPct}%` : "—"}
          </span>
          <span className="text-xs font-bold text-indigo-700 block">
            Webcam: {summary.webcamAccuracyPct !== null ? `${summary.webcamAccuracyPct}%` : "—"}
          </span>
        </div>
      </div>

      {/* Question Prompt & Answer Modality Switcher */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-slate-50 border border-indigo-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Prompt
          </p>
          <p className="text-lg font-black text-slate-900 mt-0.5">
            {currentQuestion.prompt}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Hint: {currentQuestion.hint}
          </p>
        </div>

        <div className="flex rounded-xl bg-white p-1 border border-indigo-200 shrink-0 self-start">
          <button
            type="button"
            onClick={() => setAnswerMode("visual_mcq")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              answerMode === "visual_mcq"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Grid size={14} /> Visual Choice
          </button>
          <button
            type="button"
            onClick={() => setAnswerMode("webcam")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              answerMode === "webcam"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Camera size={14} /> Live Webcam Sign
          </button>
        </div>
      </div>

      {/* Mode 1: Multiple-Choice Visual Selection (No Webcam Required) */}
      {answerMode === "visual_mcq" ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {currentQuestion.options.map((opt, i) => {
            const isPicked = selectedOptionId === opt.id;
            const isTarget = opt.id === currentQuestion.targetSign.id;
            const showCorrect = feedbackState && isPicked && isTarget;
            const showWrong = feedbackState && isPicked && !isTarget;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectVisualOption(opt)}
                disabled={Boolean(feedbackState?.isCorrect)}
                className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-2 ${
                  showCorrect
                    ? "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-300"
                    : showWrong
                    ? "bg-rose-50 border-rose-400"
                    : "bg-white border-slate-200 hover:border-indigo-400 hover:shadow-sm"
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Option {String.fromCharCode(65 + i)}
                </span>
                <SignIllustrationSVG
                  svgType={opt.svgType}
                  term={opt.term}
                  className="w-28 h-28"
                />
                <span className="text-[11px] font-semibold text-slate-600 line-clamp-2">
                  {opt.handshape}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        /* Mode 2: Live MediaPipe Webcam Verification */
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50/60 border border-indigo-200 text-xs">
            <Sparkles size={16} className="text-indigo-600 shrink-0" />
            <span className="text-slate-700 font-medium">
              Perform the target handshape in front of your webcam, then click{" "}
              <strong>Recognize My Sign</strong> to submit. Manual practice is unscored.
            </span>
          </div>
          <SignGesturePractice
            currentSign={{
              id: currentQuestion.targetSign.id,
              term: currentQuestion.targetSign.term,
              gloss: currentQuestion.targetSign.gloss,
              svgType: currentQuestion.targetSign.svgType,
              handshape: currentQuestion.targetSign.handshape,
              movement: currentQuestion.targetSign.movement,
              location: currentQuestion.targetSign.location,
              steps: currentQuestion.targetSign.steps,
              description: currentQuestion.targetSign.description
            }}
            learnerId={learnerId}
            onPracticeAttempt={handleWebcamMatchSuccess}
          />
        </div>
      )}

      {/* Feedback Banner */}
      {feedbackState && (
        <div
          className={`p-4 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            feedbackState.isCorrect
              ? "bg-emerald-50 border-emerald-400 text-emerald-950"
              : "bg-amber-50 border-amber-400 text-amber-950"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedbackState.isCorrect ? (
              <CheckCircle2 size={22} className="text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle size={22} className="text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="text-sm font-extrabold">
                {feedbackState.isCorrect ? "Mastered!" : "Try Again"}{" "}
                <span className="font-mono text-xs font-semibold opacity-75">
                  ({feedbackState.responseTimeMs} ms)
                </span>
              </p>
              <p className="text-xs font-medium mt-0.5">{feedbackState.message}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextQuestion}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition shrink-0 self-end sm:self-center"
          >
            Next Prompt <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Per-Concept Quantitative Breakdown Table */}
      {summary.perConceptMetrics.length > 0 && (
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Award size={14} className="text-indigo-600" />
            Per-Concept Quiz Benchmarks (Logged in localStorage)
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">Concept</th>
                  <th className="py-2 px-3">Attempts</th>
                  <th className="py-2 px-3">Correct</th>
                  <th className="py-2 px-3">Accuracy</th>
                  <th className="py-2 px-3">Avg Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {summary.perConceptMetrics.map((row) => (
                  <tr key={row.concept}>
                    <td className="py-2 px-3 font-semibold text-slate-900">{row.concept}</td>
                    <td className="py-2 px-3 font-mono">{row.attempts}</td>
                    <td className="py-2 px-3 font-mono">{row.correct}</td>
                    <td className="py-2 px-3 font-bold text-emerald-700">{row.accuracyPct}%</td>
                    <td className="py-2 px-3 font-mono">{row.avgResponseTimeMs} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
