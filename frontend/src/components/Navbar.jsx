import React, { useState, useEffect } from "react";
import { Settings, Wifi, WifiOff } from "lucide-react";
import { getOfflineCacheStats } from "../services/api";

export default function Navbar({
  activeLearner,
  showLearnerBadge = false,
  highContrast = false,
  onOpenSettings,
  onReturnHome
}) {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [swStatus, setSwStatus] = useState(
    typeof window !== "undefined" && window.__AI_TUTOR_SW_STATUS__
      ? window.__AI_TUTOR_SW_STATUS__
      : "checking"
  );
  const [cacheStats, setCacheStats] = useState(() => getOfflineCacheStats());

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleSw = (e) => setSwStatus(e?.detail || "ready");
    const handleCacheSync = () => setCacheStats(getOfflineCacheStats());

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("ai-tutor-sw-status", handleSw);
    window.addEventListener("ai-tutor-offline-cache-updated", handleCacheSync);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("ai-tutor-sw-status", handleSw);
      window.removeEventListener("ai-tutor-offline-cache-updated", handleCacheSync);
    };
  }, []);

  const shortLearnerLabel =
    activeLearner?.learner_type === "deaf"
      ? "Deaf / Sign-Supported"
      : activeLearner?.learner_type === "down_syndrome"
      ? "Down Syndrome / Micro-Lessons"
      : activeLearner?.name || "Standard";

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-sm transition-colors ${
        highContrast
          ? "bg-black/95 border-yellow-400/50 text-yellow-300"
          : "bg-white/95 border-slate-200 text-slate-900"
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Minimal Brand */}
        <button
          type="button"
          onClick={onReturnHome}
          className="flex items-center gap-2.5 text-left rounded-xl p-1 -ml-1 hover:opacity-85 transition"
          title="Return to Learner Selection"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-sm text-base shrink-0">
            🌱
          </div>
          <div className="leading-tight">
            <span className="font-extrabold text-sm sm:text-base block">
              Adaptive Inclusive AI Tutor
            </span>
            {showLearnerBadge && activeLearner && (
              <span
                className={`text-[11px] font-semibold block truncate max-w-[190px] sm:max-w-xs ${
                  highContrast ? "text-yellow-200/80" : "text-slate-500"
                }`}
              >
                {shortLearnerLabel}
              </span>
            )}
          </div>
        </button>

        <a href="/studio/" className="text-sm font-bold underline">Studio</a>
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
              !isOnline
                ? highContrast
                  ? "bg-yellow-400 text-black border-yellow-300"
                  : "bg-amber-50 text-amber-800 border-amber-300"
                : swStatus === "ready"
                ? highContrast
                  ? "bg-black text-yellow-300 border-yellow-400"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
                : highContrast
                ? "bg-black text-yellow-200 border-yellow-600"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
            title={`PWA Service Worker: ${swStatus}. ${cacheStats.cachedLessonsCount} lessons & 96 sign SVGs cached offline.`}
          >
            {!isOnline ? (
              <>
                <WifiOff size={13} />
                <span>Offline Active</span>
              </>
            ) : (
              <>
                <Wifi size={13} />
                <span>{swStatus === "ready" ? "Offline Ready" : "Caching PWA"}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            title="Settings & Tools"
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition ${
              highContrast
                ? "bg-black text-yellow-300 border-yellow-400 hover:bg-yellow-400 hover:text-black"
                : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 hover:text-slate-900"
            }`}
          >
            <Settings size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}
