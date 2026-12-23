import React, { useState } from "react";
import { Award, X, Printer, Download, Lock, CheckCircle2, Sparkles } from "lucide-react";

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function SignCertificateModal({
  isOpen,
  onClose,
  masteryStats,
  benchmarkSummary,
  defaultLearnerName = "Inclusive Learner"
}) {
  const [recipientName, setRecipientName] = useState(defaultLearnerName);

  if (!isOpen) return null;

  const unlocked = masteryStats?.highestMilestone;
  const dateLabel = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const buildCertificateSvg = () => {
    const title = unlocked ? unlocked.title : "Sign Learning Progress Report";
    const safeName = escapeXml(recipientName.trim() || "Inclusive Learner");
    const safeTitle = escapeXml(title);
    const safeDate = escapeXml(dateLabel);
    const accuracyText =
      benchmarkSummary?.totalAttempts > 0
        ? `${benchmarkSummary.accuracyPct}% Quiz Accuracy (${benchmarkSummary.totalAttempts} attempts)`
        : "Practice Milestone Achieved";

    return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="620" viewBox="0 0 900 620">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#eef2ff"/>
    </linearGradient>
  </defs>
  <rect width="900" height="620" fill="url(#bg)"/>
  <rect x="24" y="24" width="852" height="572" rx="18" fill="#ffffff" stroke="#4f46e5" stroke-width="5"/>
  <rect x="38" y="38" width="824" height="544" rx="12" fill="none" stroke="#c7d2fe" stroke-width="2" stroke-dasharray="6,4"/>
  <text x="450" y="95" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#4f46e5" letter-spacing="3">ADAPTIVE INCLUSIVE AI TUTOR</text>
  <text x="450" y="142" text-anchor="middle" font-family="Georgia, serif" font-size="36" font-weight="bold" fill="#0f172a">Certificate of Sign Mastery</text>
  <text x="450" y="185" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#475569">This certifies that</text>
  <text x="450" y="242" text-anchor="middle" font-family="Georgia, serif" font-size="38" font-weight="bold" fill="#312e81">${safeName}</text>
  <line x1="220" y1="258" x2="680" y2="258" stroke="#cbd5e1" stroke-width="2"/>
  <text x="450" y="302" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#334155">has achieved the milestone</text>
  <text x="450" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#059669">${safeTitle}</text>
  <rect x="190" y="372" width="520" height="74" rx="12" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="320" y="403" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#64748b">SIGNS MASTERED</text>
  <text x="320" y="430" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#0f172a">${masteryStats.masteredCount} / ${masteryStats.totalSigns}</text>
  <text x="575" y="403" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#64748b">ASSESSMENT METRIC</text>
  <text x="575" y="428" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#0f172a">${escapeXml(accuracyText)}</text>
  <text x="450" y="495" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#475569">Issued on ${safeDate}</text>
  <text x="450" y="548" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#b45309">Educational prototype notice: placeholder glosses, not verified ISL/ASL.</text>
</svg>`;
  };

  const handleDownloadCertificate = () => {
    const svgContent = buildCertificateSvg();
    const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sign_mastery_certificate_${masteryStats.masteredCount}_of_${masteryStats.totalSigns}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintCertificate = () => {
    const svgContent = buildCertificateSvg();
    const printWin = window.open("", "_blank", "width=960,height=700");
    if (!printWin) {
      window.print();
      return;
    }
    printWin.document.write(
      `<!DOCTYPE html><html><head><title>Sign Mastery Certificate</title><style>body{margin:0;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#fff;}@media print{body{margin:0;}}</style></head><body>${svgContent}</body></html>`
    );
    printWin.document.close();
    printWin.focus();
    printWin.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <Award size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Sign Language Mastery Milestones & Certificate
              </h3>
              <p className="text-xs text-slate-500">
                Signs Mastered: <strong>{masteryStats.masteredCount} / {masteryStats.totalSigns}</strong>{" "}
                • <span className="text-amber-700 font-medium">placeholder glosses, not verified ISL/ASL</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Milestone Tracker */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {masteryStats.milestones.map((m) => (
              <div
                key={m.id}
                className={`p-3.5 rounded-xl border-2 transition ${
                  m.unlocked
                    ? "bg-emerald-50 border-emerald-400 text-emerald-950"
                    : "bg-slate-50 border-slate-200 text-slate-600"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  {m.unlocked ? (
                    <CheckCircle2 size={18} className="text-emerald-600" />
                  ) : (
                    <Lock size={16} className="text-slate-400" />
                  )}
                  <span className="text-[11px] font-mono font-bold">
                    {m.current}/{m.target}
                  </span>
                </div>
                <p className="font-bold text-xs">{m.title}</p>
                <p className="text-[11px] opacity-80 mt-0.5">{m.requirement}</p>
              </div>
            ))}
          </div>

          {/* Recipient Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Learner Name on Certificate
            </label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Enter learner name..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Certificate Preview */}
          <div className="rounded-2xl border-4 border-indigo-600/80 bg-gradient-to-br from-slate-50 via-white to-indigo-50 p-6 text-center space-y-3 shadow-inner">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-indigo-700 bg-indigo-100 px-3 py-1 rounded-full">
              <Sparkles size={13} /> Adaptive Inclusive AI Tutor
            </div>
            <h4 className="text-2xl font-black text-slate-900 tracking-tight">
              Certificate of Sign Mastery
            </h4>
            <p className="text-xs text-slate-500">Awarded to</p>
            <p className="text-2xl font-extrabold text-indigo-900 border-b border-slate-300 pb-2 max-w-sm mx-auto">
              {recipientName.trim() || "Inclusive Learner"}
            </p>
            <p className="text-sm font-bold text-emerald-700">
              {unlocked
                ? `Unlocked: ${unlocked.title}`
                : `In Progress: ${10 - Math.min(masteryStats.masteredCount, 10)} more sign(s) to unlock first certificate`}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 pt-1">
              <span>
                Signs Mastered: <strong>{masteryStats.masteredCount}/{masteryStats.totalSigns}</strong>
              </span>
              <span>•</span>
              <span>
                A–Z Alphabet: <strong>{masteryStats.alphabetMasteredCount}/{masteryStats.alphabetTotal}</strong>
              </span>
              <span>•</span>
              <span>Date: <strong>{dateLabel}</strong></span>
            </div>
            <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-0.5 inline-block">
              placeholder glosses, not verified ISL/ASL
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {!unlocked && (
              <span className="text-xs text-amber-700 font-medium">
                Master at least 10 signs to unlock official milestone seal (download/print enabled anytime).
              </span>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={handlePrintCertificate}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition"
              >
                <Printer size={15} /> Print Certificate
              </button>
              <button
                type="button"
                onClick={handleDownloadCertificate}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition shadow-sm"
              >
                <Download size={15} /> Download SVG Certificate
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
