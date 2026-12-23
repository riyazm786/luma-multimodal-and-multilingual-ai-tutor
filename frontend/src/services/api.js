const API_BASE =
  "/api";

const OFFLINE_TOPICS_KEY = "ai-tutor-offline-topics";
const OFFLINE_LEARNERS_KEY = "ai-tutor-offline-learners";
const OFFLINE_LESSONS_KEY = "ai-tutor-offline-lessons";

function readCache(key, fallback) {
  if (typeof window === "undefined" || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeCache(key, value) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {
    // Ignore storage quota issues
  }
}

function lessonCacheKey(learnerId, concept) {
  return `${(learnerId || "default").toLowerCase()}::${(concept || "").toLowerCase().trim()}`;
}

export function getOfflineCacheStats() {
  const lessons = readCache(OFFLINE_LESSONS_KEY, {});
  const topics = readCache(OFFLINE_TOPICS_KEY, []);
  return {
    cachedLessonsCount: Object.keys(lessons).length,
    cachedTopicsCount: Array.isArray(topics) ? topics.length : 0
  };
}

export async function fetchHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    const data = await res.json();
    writeCache("ai-tutor-offline-health", data);
    return data;
  } catch (err) {
    const cached = readCache("ai-tutor-offline-health", null);
    if (cached) return { ...cached, offline_cached: true };
    throw err;
  }
}

export async function fetchHardware() {
  try {
    const res = await fetch(`${API_BASE}/hardware`);
    const data = await res.json();
    writeCache("ai-tutor-offline-hardware", data);
    return data;
  } catch (err) {
    const cached = readCache("ai-tutor-offline-hardware", null);
    if (cached) return { ...cached, offline_cached: true };
    throw err;
  }
}

export async function fetchCurriculumTopics() {
  try {
    const res = await fetch(`${API_BASE}/curriculum/topics`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      writeCache(OFFLINE_TOPICS_KEY, data);
    }
    return data;
  } catch (err) {
    const cached = readCache(OFFLINE_TOPICS_KEY, null);
    if (Array.isArray(cached) && cached.length > 0) return cached;
    throw err;
  }
}

export async function fetchLearners() {
  try {
    const res = await fetch(`${API_BASE}/learners`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      writeCache(OFFLINE_LEARNERS_KEY, data);
    }
    return data;
  } catch (err) {
    const cached = readCache(OFFLINE_LEARNERS_KEY, null);
    if (Array.isArray(cached) && cached.length > 0) return cached;
    throw err;
  }
}

export async function createOrUpdateLearner(profileData) {
  const res = await fetch(`${API_BASE}/learners`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profileData)
  });
  return res.json();
}

export async function generateLesson({
  learner_id,
  concept_or_query,
  preferred_output,
  override_action
}) {
  const key = lessonCacheKey(learner_id, concept_or_query);
  try {
    const res = await fetch(`${API_BASE}/lesson/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        learner_id,
        concept_or_query,
        preferred_output,
        override_action
      })
    });
    const data = await res.json();
    if (data && data.concept && !override_action) {
      const store = readCache(OFFLINE_LESSONS_KEY, {});
      store[key] = data;
      // Also index by resolved canonical concept name
      store[lessonCacheKey(learner_id, data.concept)] = data;
      writeCache(OFFLINE_LESSONS_KEY, store);
    }
    return data;
  } catch (err) {
    const store = readCache(OFFLINE_LESSONS_KEY, {});
    if (store[key]) {
      return { ...store[key], offline_cached: true };
    }
    // Fallback to any cached lesson matching concept regardless of learner
    const conceptSuffix = `::${(concept_or_query || "").toLowerCase().trim()}`;
    const anyMatchKey = Object.keys(store).find((k) => k.endsWith(conceptSuffix));
    if (anyMatchKey) {
      return { ...store[anyMatchKey], offline_cached: true };
    }
    throw err;
  }
}

/**
 * Pre-caches CBSE curriculum lessons locally in the background after initial
 * online load so learners can switch lessons seamlessly when offline.
 */
export async function precacheOfflineCurriculum(topics = []) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;
  const topicList = Array.isArray(topics) && topics.length > 0
    ? topics
    : readCache(OFFLINE_TOPICS_KEY, []);
  if (!Array.isArray(topicList) || topicList.length === 0) return;

  const store = readCache(OFFLINE_LESSONS_KEY, {});
  const defaultLearners = ["down_syndrome_demo_learner", "deaf_demo_learner"];

  for (const t of topicList.slice(0, 12)) {
    const concept = t?.concept;
    if (!concept) continue;
    for (const learnerId of defaultLearners) {
      const k = lessonCacheKey(learnerId, concept);
      if (store[k]) continue;
      try {
        await generateLesson({ learner_id: learnerId, concept_or_query: concept });
      } catch (_) {
        return; // Stop early if offline
      }
    }
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ai-tutor-offline-cache-updated"));
  }
}

export async function evaluateAssessment({
  learner_id,
  concept,
  question_id,
  learner_answer,
  expected_answer,
  attempt_number
}) {
  try {
    const res = await fetch(`${API_BASE}/assessment/evaluate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        learner_id,
        concept,
        question_id,
        learner_answer,
        expected_answer,
        attempt_number
      })
    });
    return res.json();
  } catch (_) {
    const normA = (learner_answer || "").trim().toLowerCase();
    const normE = (expected_answer || "").trim().toLowerCase();
    const isCorrect = Boolean(normA && normE && (normA === normE || normE.includes(normA) || normA.includes(normE)));
    return {
      is_correct: isCorrect,
      similarity_score: isCorrect ? 1.0 : 0.2,
      expected_answer,
      learner_answer,
      recommended_action: isCorrect ? "continue" : "simplify",
      feedback: isCorrect
        ? "Offline verification: Correct match! Great understanding."
        : "Offline verification: Not quite—review the visual steps and try again."
    };
  }
}

export async function getAdaptedLesson({
  learner_id,
  concept,
  evaluation_result,
  current_representation
}) {
  try {
    const res = await fetch(`${API_BASE}/adaptation/next`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        learner_id,
        concept,
        evaluation_result,
        current_representation
      })
    });
    return res.json();
  } catch (err) {
    const store = readCache(OFFLINE_LESSONS_KEY, {});
    const cached = store[lessonCacheKey(learner_id, concept)];
    if (cached) {
      return {
        ...cached,
        offline_cached: true,
        adaptation_metadata: {
          action: "simplify",
          reason: "Offline cached review mode"
        }
      };
    }
    throw err;
  }
}

export async function sendChatMessage({ learner_id, message }) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ learner_id, message })
  });
  if (!res.ok) throw new Error("Chat request failed");
  return res.json();
}

export async function generateAIAnimatedLesson({ learner_id, concept_or_query }) {
  const res = await fetch(`${API_BASE}/lesson/ai-animated`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      learner_id,
      concept_or_query
    })
  });
  return res.json();
}
