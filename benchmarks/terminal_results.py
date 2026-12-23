"""
Terminal Results Analysis Page for IEEE Conference Paper
Project 26PB73: Multimodal Adaptive Generative AI for Inclusive Learning

Generates a screenshot-ready ASCII report covering:
  1. System Performance & Endpoint Latency (FastAPI TestClient, 10 runs/endpoint)
  2. Model, Accuracy & Mastery Telemetry (from benchmarks/quiz_benchmark.json)
  3. Literature Survey Comparison Table (exact 26PB73 references vs. Proposed)

Notice: Sign representations use placeholder glosses, not verified ISL/ASL.
Run from repo root:
    .\\venv\\Scripts\\python.exe benchmarks/terminal_results.py
"""

from __future__ import annotations

import json
import logging
import os
import platform
import sys
import textwrap
import time
import warnings
from datetime import datetime
from pathlib import Path
from typing import Any

# Ensure repository root is on sys.path regardless of invocation directory
REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

# Suppress noisy INFO logs and TestClient deprecation warnings for clean screenshots
logging.disable(logging.WARNING)
warnings.filterwarnings("ignore", message=".*httpx.*starlette\\.testclient.*")

import psutil  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from backend.app.main import app  # noqa: E402

QUIZ_BENCHMARK_PATH = Path(__file__).resolve().parent / "quiz_benchmark.json"
ENDPOINTS = [
    "/",
    "/manifest.json",
    "/sw.js",
    "/api/health",
    "/api/curriculum/topics",
    "/api/learners",
]
NUM_RUNS = 10
LINE_WIDTH = 126
DISCLAIMER = "placeholder glosses, not verified ISL/ASL"


def _ensure_utf8_stdout() -> None:
    """Best-effort UTF-8 output configuration on Windows terminals."""
    try:
        if hasattr(sys.stdout, "reconfigure"):
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass


def _banner(title: str, subtitle: str = "") -> None:
    print("=" * LINE_WIDTH)
    print(title.center(LINE_WIDTH))
    if subtitle:
        print(subtitle.center(LINE_WIDTH))
    print("=" * LINE_WIDTH)


def _section_header(index: int, title: str) -> None:
    print()
    print("-" * LINE_WIDTH)
    print(f"  [{index}] {title}")
    print("-" * LINE_WIDTH)


def _format_bytes(num_bytes: int) -> str:
    if num_bytes >= 1024 * 1024:
        return f"{num_bytes / (1024 * 1024):.2f} MB"
    if num_bytes >= 1024:
        return f"{num_bytes / 1024:.2f} KB"
    return f"{num_bytes} B"


def _render_ascii_table(
    headers: list[str],
    rows: list[list[str]],
    col_widths: list[int],
    highlight_last: bool = False,
) -> None:
    """Render a wrapped, fixed-width ASCII grid table."""
    sep = "+" + "+".join("-" * (w + 2) for w in col_widths) + "+"
    double_sep = "+" + "+".join("=" * (w + 2) for w in col_widths) + "+"

    def _print_row(cells: list[str]) -> None:
        wrapped_cols: list[list[str]] = []
        for text, width in zip(cells, col_widths):
            lines: list[str] = []
            for raw_line in str(text).splitlines() or [""]:
                wrapped = textwrap.wrap(
                    raw_line,
                    width=width,
                    break_long_words=True,
                    break_on_hyphens=True,
                )
                lines.extend(wrapped if wrapped else [""])
            wrapped_cols.append(lines)

        height = max(len(col) for col in wrapped_cols)
        for line_idx in range(height):
            parts = []
            for col_lines, width in zip(wrapped_cols, col_widths):
                val = col_lines[line_idx] if line_idx < len(col_lines) else ""
                parts.append(f" {val:<{width}} ")
            print("|" + "|".join(parts) + "|")

    print(sep)
    _print_row(headers)
    print(double_sep)
    for idx, row in enumerate(rows):
        is_last = idx == len(rows) - 1
        next_is_last = idx == len(rows) - 2
        _print_row(row)
        if highlight_last and (is_last or next_is_last):
            print(double_sep)
        else:
            print(sep)


def benchmark_endpoints(runs: int = NUM_RUNS) -> dict[str, Any]:
    """Measure average response latency and HTTP status via FastAPI TestClient."""
    results: list[dict[str, Any]] = []
    meta: dict[str, Any] = {
        "topic_count": None,
        "learner_count": None,
        "llm_provider": None,
        "embedding_provider": None,
        "app_version": None,
    }

    with TestClient(app) as client:
        for path in ENDPOINTS:
            # 1 warmup call to eliminate one-time lazy-init skew
            warmup = client.get(path)

            statuses: set[int] = set()
            latencies_ms: list[float] = []
            last_size = len(warmup.content)

            for _ in range(runs):
                t0 = time.perf_counter()
                resp = client.get(path)
                dt_ms = (time.perf_counter() - t0) * 1000.0
                latencies_ms.append(dt_ms)
                statuses.add(resp.status_code)
                last_size = len(resp.content)

            avg_ms = sum(latencies_ms) / len(latencies_ms)
            min_ms = min(latencies_ms)
            max_ms = max(latencies_ms)
            status_str = "/".join(str(s) for s in sorted(statuses))

            results.append(
                {
                    "endpoint": path,
                    "status": status_str,
                    "avg_ms": avg_ms,
                    "min_ms": min_ms,
                    "max_ms": max_ms,
                    "size_bytes": last_size,
                    "ok": statuses == {200},
                }
            )

            if warmup.status_code == 200:
                if path == "/api/health":
                    try:
                        h = warmup.json()
                        meta["llm_provider"] = h.get("llm_provider")
                        meta["embedding_provider"] = h.get("embedding_provider")
                        meta["app_version"] = h.get("version")
                    except Exception:
                        pass
                elif path == "/api/curriculum/topics":
                    try:
                        data = warmup.json()
                        if isinstance(data, list):
                            meta["topic_count"] = len(data)
                    except Exception:
                        pass
                elif path == "/api/learners":
                    try:
                        data = warmup.json()
                        if isinstance(data, list):
                            meta["learner_count"] = len(data)
                    except Exception:
                        pass

    proc = psutil.Process(os.getpid())
    mem_info = proc.memory_info()
    vm = psutil.virtual_memory()
    overall_avg_ms = sum(r["avg_ms"] for r in results) / len(results) if results else 0.0

    return {
        "endpoints": results,
        "overall_avg_ms": overall_avg_ms,
        "meta": meta,
        "rss_mb": mem_info.rss / (1024 * 1024),
        "vms_mb": mem_info.vms / (1024 * 1024),
        "cpu_logical": psutil.cpu_count(logical=True) or 0,
        "ram_total_gb": vm.total / (1024 ** 3),
        "ram_avail_gb": vm.available / (1024 ** 3),
        "ram_pct": vm.percent,
    }


def print_system_performance(perf: dict[str, Any]) -> None:
    _section_header(
        1,
        f"SYSTEM PERFORMANCE & ENDPOINT LATENCY (FastAPI TestClient, avg over {NUM_RUNS} runs + 1 warmup)",
    )

    rows = []
    for r in perf["endpoints"]:
        rows.append(
            [
                r["endpoint"],
                r["status"],
                f"{r['avg_ms']:.2f} ms",
                f"{r['min_ms']:.2f} ms",
                f"{r['max_ms']:.2f} ms",
                _format_bytes(r["size_bytes"]),
                "PASS" if r["ok"] else "FAIL",
            ]
        )

    _render_ascii_table(
        headers=["Endpoint", "HTTP", "Avg Latency", "Min Latency", "Max Latency", "Payload Size", "Check"],
        rows=rows,
        col_widths=[28, 8, 14, 14, 14, 15, 11],
    )

    meta = perf["meta"]
    all_ok = sum(1 for r in perf["endpoints"] if r["ok"])
    rss_pct_of_host = (
        (perf["rss_mb"] / (perf["ram_total_gb"] * 1024.0)) * 100.0
        if perf["ram_total_gb"] > 0
        else 0.0
    )

    print()
    print(f"  Endpoints Passed (HTTP 200) : {all_ok}/{len(perf['endpoints'])}")
    print(f"  Mean Latency Across Routes  : {perf['overall_avg_ms']:.2f} ms")
    print(
        f"  Backend Test Suite Status   : 42/42 pytest passing "
        f"(verified baseline in backend/tests/; EVALUATION.md)"
    )
    print(
        f"  Process Memory Footprint    : {perf['rss_mb']:.2f} MB RSS "
        f"({rss_pct_of_host:.2f}% of host RAM) | {perf['vms_mb']:.2f} MB VMS [psutil]"
    )
    print(
        f"  Host Compute Environment    : {platform.system()} {platform.release()} ({platform.machine()}) | "
        f"{perf['cpu_logical']} logical CPUs | "
        f"{perf['ram_avail_gb']:.2f} GB free / {perf['ram_total_gb']:.2f} GB RAM"
    )
    print(
        f"  Active Runtime Config       : v{meta.get('app_version') or 'N/A'} | "
        f"LLM={(meta.get('llm_provider') or 'N/A').upper()} | "
        f"RAG={(meta.get('embedding_provider') or 'N/A').upper()} | "
        f"Topics={meta.get('topic_count') if meta.get('topic_count') is not None else 'N/A'} | "
        f"Learners={meta.get('learner_count') if meta.get('learner_count') is not None else 'N/A'}"
    )
    print(
        "  Baseline RAG & Eval Metrics : Precision@1 = 100.0% | MRR = 1.000 | "
        "RAG avg = 2.22 ms | Eval Acc = 100.0% (1.31 ms) [EVALUATION.md]"
    )


def _compute_quiz_metrics_from_raw(raw_attempts: list[dict[str, Any]]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """Fallback metric calculator when summary fields are absent."""
    total = len(raw_attempts)
    correct = sum(1 for a in raw_attempts if a.get("isCorrect"))
    overall_acc = round((correct / total) * 100.0, 1) if total else 0.0
    avg_ms = (
        round(sum(a.get("responseTimeMs", 0) for a in raw_attempts) / total)
        if total
        else 0
    )

    webcam = [a for a in raw_attempts if a.get("mode") == "webcam"]
    mcq = [a for a in raw_attempts if a.get("mode") != "webcam"]

    webcam_acc = (
        round((sum(1 for a in webcam if a.get("isCorrect")) / len(webcam)) * 100.0, 1)
        if webcam
        else None
    )
    mcq_acc = (
        round((sum(1 for a in mcq if a.get("isCorrect")) / len(mcq)) * 100.0, 1)
        if mcq
        else None
    )

    by_concept: dict[str, dict[str, float]] = {}
    for a in raw_attempts:
        concept = a.get("concept") or "General"
        bucket = by_concept.setdefault(
            concept, {"attempts": 0, "correct": 0, "total_ms": 0}
        )
        bucket["attempts"] += 1
        if a.get("isCorrect"):
            bucket["correct"] += 1
        bucket["total_ms"] += a.get("responseTimeMs", 0) or 0

    per_concept = [
        {
            "concept": concept,
            "attempts": int(agg["attempts"]),
            "correct": int(agg["correct"]),
            "accuracyPct": round((agg["correct"] / agg["attempts"]) * 100.0, 1),
            "avgResponseTimeMs": round(agg["total_ms"] / agg["attempts"]),
        }
        for concept, agg in by_concept.items()
    ]

    summary = {
        "total_attempts": total,
        "correct_count": correct,
        "session_accuracy_pct": overall_acc,
        "average_response_time_ms": avg_ms,
        "webcam_attempts": len(webcam),
        "webcam_accuracy_pct": webcam_acc,
        "visual_mcq_attempts": len(mcq),
        "visual_mcq_accuracy_pct": mcq_acc,
    }
    return summary, per_concept


def _fmt_pct(val: Any) -> str:
    if val is None:
        return "N/A (0 attempts)"
    try:
        return f"{float(val):.1f}%"
    except (TypeError, ValueError):
        return str(val)


def _display_path(path: Path) -> str:
    try:
        return path.relative_to(REPO_ROOT).as_posix()
    except ValueError:
        return str(path)


def print_model_and_mastery_telemetry() -> None:
    _section_header(2, "MODEL, ACCURACY & MASTERY TELEMETRY (benchmarks/quiz_benchmark.json)")

    if not QUIZ_BENCHMARK_PATH.exists():
        print(f"  [!] File not found: {_display_path(QUIZ_BENCHMARK_PATH)}")
        print(f"  [!] Sign Disclaimer : {DISCLAIMER}")
        print()
        print("  How to export Sign-to-Answer Quiz telemetry from http://localhost:8000:")
        print("    1. Start the server (run.bat / start.ps1) and open http://localhost:8000")
        print("    2. Open Sign Language Studio -> Quiz tab (or Assessment -> Sign Quiz mode).")
        print("    3. Complete quiz prompts using Visual Choice (visual_mcq) and/or Live Webcam Sign (webcam).")
        print("    4. Click 'Export Benchmark JSON' (downloads ai_tutor_ieee_sign_benchmarks_<timestamp>.json).")
        print("    5. Move/rename that downloaded file to: benchmarks/quiz_benchmark.json")
        print("    6. Re-run: .\\venv\\Scripts\\python.exe benchmarks/terminal_results.py")
        return

    try:
        with QUIZ_BENCHMARK_PATH.open("r", encoding="utf-8") as fh:
            payload = json.load(fh)
    except Exception as exc:
        print(f"  [ERROR] Failed to parse {QUIZ_BENCHMARK_PATH}: {exc}")
        return

    mastery = payload.get("mastery_summary", {}) if isinstance(payload, dict) else {}
    quiz = payload.get("quiz_benchmarks_summary", {}) if isinstance(payload, dict) else {}
    per_concept = payload.get("per_concept_metrics") if isinstance(payload, dict) else None
    raw_attempts = payload.get("raw_attempts", []) if isinstance(payload, dict) else []

    if (not quiz or per_concept is None) and isinstance(raw_attempts, list) and raw_attempts:
        fallback_quiz, fallback_per_concept = _compute_quiz_metrics_from_raw(raw_attempts)
        if not quiz:
            quiz = fallback_quiz
        if per_concept is None:
            per_concept = fallback_per_concept

    per_concept = per_concept if isinstance(per_concept, list) else []

    signs_mastered = mastery.get("signs_mastered", 0)
    total_signs = mastery.get("total_signs", 96)
    pct_complete = mastery.get(
        "percent_complete",
        round((signs_mastered / total_signs) * 100.0, 1) if total_signs else 0.0,
    )
    alphabet_mastered = mastery.get("alphabet_mastered", "N/A")
    milestones = mastery.get("unlocked_milestones", [])

    total_attempts = quiz.get("total_attempts", 0)
    correct_count = quiz.get("correct_count", 0)
    overall_acc = quiz.get("session_accuracy_pct", 0.0)
    avg_resp_ms = quiz.get("average_response_time_ms", 0)

    mcq_attempts = quiz.get("visual_mcq_attempts", 0)
    mcq_acc = quiz.get("visual_mcq_accuracy_pct")
    webcam_attempts = quiz.get("webcam_attempts", 0)
    webcam_acc = quiz.get("webcam_accuracy_pct")

    disclaimer_text = payload.get("study_disclaimer") or DISCLAIMER

    print(f"  Loaded Export File          : {_display_path(QUIZ_BENCHMARK_PATH)}")
    print(f"  Exported At                 : {payload.get('exported_at', 'N/A')}")
    print(f"  Learner Profile             : {payload.get('learner_name', 'N/A')}")
    print(f"  Study Disclaimer            : {disclaimer_text}")
    print()

    summary_rows = [
        ["Signs Mastered", f"{signs_mastered} / {total_signs} ({pct_complete}%)", f"Alphabet A-Z: {alphabet_mastered}"],
        ["Overall Quiz Accuracy", _fmt_pct(overall_acc), f"{correct_count} correct / {total_attempts} total attempts"],
        ["Modality: visual_mcq", _fmt_pct(mcq_acc), f"{mcq_attempts} visual choice attempts"],
        ["Modality: webcam", _fmt_pct(webcam_acc), f"{webcam_attempts} live webcam sign attempts"],
        ["Average Response Time", f"{avg_resp_ms} ms", "Measured across logged quiz attempts"],
        [
            "Unlocked Milestones",
            str(len(milestones)),
            ", ".join(milestones) if milestones else "None yet",
        ],
    ]
    _render_ascii_table(
        headers=["Telemetry Metric", "Measured Value", "Notes / Breakdown"],
        rows=summary_rows,
        col_widths=[30, 32, 54],
    )

    print()
    print("  Per-Concept Attempts Breakdown:")
    if not per_concept:
        print("    (No per-concept attempts recorded in this export yet.)")
        return

    concept_rows = []
    for item in per_concept:
        concept = item.get("concept", "General")
        attempts = item.get("attempts", 0)
        correct = item.get("correct", 0)
        acc = item.get("accuracyPct", item.get("accuracy_pct", 0.0))
        lat = item.get("avgResponseTimeMs", item.get("avg_response_time_ms", 0))
        concept_rows.append(
            [str(concept), str(attempts), str(correct), _fmt_pct(acc), f"{lat} ms"]
        )

    _render_ascii_table(
        headers=["Concept", "Attempts", "Correct", "Accuracy", "Avg Resp. Time"],
        rows=concept_rows,
        col_widths=[48, 14, 14, 16, 18],
    )


def print_literature_comparison_table(perf: dict[str, Any]) -> None:
    _section_header(3, "LITERATURE SURVEY COMPARISON TABLE (EXACT 26PB73 REFERENCES)")

    proposed_avg_ms = perf["overall_avg_ms"]
    proposed_rss_mb = perf["rss_mb"]

    # Exact 10 presentation studies + Proposed Adaptive Inclusive AI Tutor
    # NOTE: External paper metrics report documented/qualitative outcomes without inventing numbers.
    rows = [
        [
            "Saldanha et al. 2026",
            "Accessibility-aware adaptive learning platforms for diverse learners",
            "ML profiling, adaptive content delivery, web UI",
            "Qualitative accessibility & personalization gains; no offline edge latency reported",
            f"Dynamic profile switching ('Same Knowledge -> Different Representation') on consumer CPU ({proposed_rss_mb:.1f} MB RSS)",
        ],
        [
            "Coy et al. 2025",
            "AI-enabled Deaf & hard-of-hearing education frameworks",
            "AI/NLP tools, visual & sign-language scaffolds",
            "Framework outcomes; highlights audio-independence need; no single latency benchmark",
            "Audio-independent captions + visual sign cards (placeholder glosses, not verified ISL/ASL)",
        ],
        [
            "GenAI w/ Disabilities 2025",
            "Generative AI tools supporting learners with disabilities",
            "LLMs, multimodal GenAI assistive interfaces",
            "Qualitative engagement benefits; notes hallucination & access/privacy concerns",
            "Grounded RAG + schema validation + deterministic offline fallback eliminates unconstrained drift",
        ],
        [
            "GenAI Higher Ed 2024/25",
            "Generative AI tutoring & personalization in higher education",
            "Prompted LLMs, adaptive tutoring workflows",
            "Review/survey outcomes; limited focus on Deaf & Down syndrome K-10 scaffolding",
            "Grounded RAG + PROMPT_VERSION 1.0.0 spanning Montessori to Grade 10 CBSE + open-domain synthesis",
        ],
        [
            "Shahid et al. 2022",
            "Tech-enhanced learning support for children with Down syndrome",
            "Interactive apps, visual prompts, repetition UI",
            "Qualitative learning & engagement gains in special-ed settings; no API/RAG backend",
            "Micro-learning steps, simple vocabulary, positive retry reinforcement & adaptation state machine",
        ],
        [
            "Fajardo et al. 2022",
            "Linguistic simplification & video instruction (intellectual disability)",
            "Simplified text rules, captioned instructional video",
            "Improved comprehension reported with simplified syntax; static non-adaptive media",
            "Dynamic SIMPLIFY action converts complex explanations into one-idea-at-a-time micro-steps",
        ],
        [
            "Barman & Jena 2021/23",
            "Interactive video/animation instruction for intellectual disability",
            "Structured multimedia & animated lessons",
            "Positive task-comprehension outcomes; fixed media lacks learner-paced controls",
            "60 FPS deterministic SVG animation engine with 0.5x/0.75x/1.0x pacing & timeline scrubber",
        ],
        [
            "Nakeva von Mentzer et al. 2021",
            "Phonics & literacy interventions for learners with Down syndrome",
            "Digital phonics tools, structured repetition",
            "Literacy skill gains reported via repeated cues; narrow domain scope",
            "Dual-modality text + Web Speech TTS synced to pacing, plus interactive Sign Studio alphabet A-Z",
        ],
        [
            "Porter 2022",
            "Bespoke mathematics games for learners with Down syndrome",
            "Interactive concrete math activities & games",
            "Improved numeracy engagement via concrete visuals; single-subject tool",
            "Concrete Pizza Fractions (1/2 & 1/4), Montessori counting 1-5 & interactive quiz checkpoints",
        ],
        [
            "Assistive Tech PRISMA 2022",
            "PRISMA systematic review of assistive EdTech solutions",
            "Meta-review of AAC, visual aids, AI/edtech apps",
            "Identifies fragmentation, high cost & lack of integrated multimodal adaptation",
            "Unified local-first PWA/SPA integrating RAG, SVG visuals, sign quiz, mind maps & teacher upload",
        ],
        [
            "PROPOSED: Adaptive Inclusive AI Tutor (26PB73)",
            "Deaf learners + Down syndrome (Montessori to CBSE 10 + open-domain)",
            "FastAPI, TF-IDF RAG, Gemini / Ollama / offline fallback, React 19 + esbuild, SVG, PWA",
            f"42/42 pytest baseline; P@1=100%, MRR=1.0; {proposed_avg_ms:.2f} ms avg API; {proposed_rss_mb:.1f} MB RSS",
            "Unifies visual, paced SVG, sign-gloss (placeholder glosses, not verified ISL/ASL) & closed-loop adapt",
        ],
    ]

    _render_ascii_table(
        headers=[
            "Study / Reference",
            "Focus Area / Target Group",
            "Technologies Used",
            "Metrics / Reported Outcomes",
            "How Our Project Handles It",
        ],
        rows=rows,
        col_widths=[20, 22, 20, 23, 25],
        highlight_last=True,
    )


def print_footer() -> None:
    print()
    print("-" * LINE_WIDTH)
    print(f"  [4] SCOPE NOTES & IEEE PAPER GUARDRAILS")
    print("-" * LINE_WIDTH)
    print(f"  * Sign Disclaimer  : {DISCLAIMER}")
    print("  * Literature Note  : External study outcomes reflect qualitative/review findings from 26PB73 docs")
    print("                       without fabricating unverified external benchmark numbers.")
    print("  * Read-Only Check  : SignIllustrationSVG.jsx, backend/, and backend/tests/ are not modified by this script.")
    print("=" * LINE_WIDTH)


def main() -> None:
    _ensure_utf8_stdout()
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    _banner(
        "PROJECT 26PB73: TERMINAL RESULTS ANALYSIS PAGE (IEEE CONFERENCE PAPER)",
        f"Multimodal Adaptive Generative AI for Inclusive Learning  |  Generated: {now_str}",
    )
    print(f"  NOTE: Sign representations use {DISCLAIMER}.")

    perf = benchmark_endpoints(runs=NUM_RUNS)
    print_system_performance(perf)
    print_model_and_mastery_telemetry()
    print_literature_comparison_table(perf)
    print_footer()


if __name__ == "__main__":
    main()
