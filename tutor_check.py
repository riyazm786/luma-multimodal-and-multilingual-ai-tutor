"""Local checks for syedowais24/ai-tutor at 5f3ade6. Run from the repository root.
No installation, edits to source, API keys, or remote Git operations. The rag command
imports the local project's retrieval code. The app command calls a running server
and may add a lesson to the demo profile. Live requests require --live.
"""
import argparse
import csv
import importlib.metadata as metadata
import json
import os
from pathlib import Path
import platform
import re
import subprocess
import sys
import time
from datetime import datetime
from statistics import median

ROOT = Path.cwd()
BASE = "http://127.0.0.1:8000/api"
LIMIT = 0.15   # interactive_chat at 5f3ade6
CASES = [
 ("Photosynthesis", "How do green leaves make food using sunlight?",
  "हरी पत्तियाँ सूर्य के प्रकाश से भोजन कैसे बनाती हैं?",
  "ಹಸಿರು ಎಲೆಗಳು ಸೂರ್ಯನ ಬೆಳಕಿನಿಂದ ಆಹಾರವನ್ನು ಹೇಗೆ ತಯಾರಿಸುತ್ತವೆ?"),
 ("Water Cycle", "How does water from a lake return as rain?",
  "झील का पानी बारिश बनकर कैसे लौटता है?", "ಸರೋವರದ ನೀರು ಮಳೆಯಾಗಿ ಹೇಗೆ ಮರಳುತ್ತದೆ?"),
 ("Fractions", "I ate one of four equal pieces of a roti. What fraction did I eat?",
  "रोटी के चार बराबर टुकड़ों में से एक खाया। मैंने कितना भाग खाया?",
  "ರೊಟ್ಟಿಯ ನಾಲ್ಕು ಸಮಾನ ಭಾಗಗಳಲ್ಲಿ ಒಂದು ಭಾಗ ತಿಂದೆ. ನಾನು ಎಷ್ಟು ಭಾಗ ತಿಂದೆ?"),
 ("Solar System", "Which planet is closest to the Sun?",
  "सूर्य के सबसे नज़दीक कौन सा ग्रह है?", "ಸೂರ್ಯನಿಗೆ ಅತ್ಯಂತ ಹತ್ತಿರದ ಗ್ರಹ ಯಾವುದು?"),
 ("Magnets", "Why do two north poles push each other apart?",
  "दो उत्तरी ध्रुव एक दूसरे को दूर क्यों धकेलते हैं?", "ಎರಡು ಉತ್ತರ ಧ್ರುವಗಳು ಪರಸ್ಪರ ಏಕೆ ದೂರ ತಳ್ಳುತ್ತವೆ?"),
 ("Human Circulatory System", "Which organ pumps blood around our body?",
  "हमारे शरीर में कौन सा अंग रक्त पंप करता है?", "ನಮ್ಮ ದೇಹದಲ್ಲಿ ರಕ್ತವನ್ನು ಪಂಪ್ ಮಾಡುವ ಅಂಗ ಯಾವುದು?"),
 ("", "How do I tune a violin?", "वायलिन के तार कैसे मिलाते हैं?", "ವಯಲಿನ್ ಶ್ರುತಿ ಸರಿಪಡಿಸುವುದು ಹೇಗೆ?"),
 ("", "Who wrote the play Hamlet?", "हैमलेट नाटक किसने लिखा?", "ಹ್ಯಾಮ್ಲೆಟ್ ನಾಟಕವನ್ನು ಬರೆದವರು ಯಾರು?"),
]
LANGS = ("en", "hi", "kn")

def git(*args):
    try:
        p = subprocess.run(["git", *args], capture_output=True, timeout=12, encoding="utf8", errors="replace")
        return p.stdout.strip() if p.returncode == 0 else None
    except (OSError, subprocess.TimeoutExpired):
        return None

def doctor():
    print("Python", platform.python_version(), "| virtual environment:", sys.prefix != sys.base_prefix)
    remote = (git("remote", "get-url", "origin") or "").lower().removesuffix(".git")
    match = bool(re.search(r'github\.com[:/]syedowais24/ai-tutor$', remote))
    print("Origin matches Syed:", match, "| HEAD:", git("rev-parse", "--short", "HEAD") or "unknown")
    print("Includes handover commit:", git("merge-base","--is-ancestor","5f3ade6","HEAD") == "")
    tracked = git("ls-files", "--", ".env")
    ignored = git("check-ignore", "--", ".env")
    print(".env exists:", Path(".env").is_file(), "| Git protection:",
          "ignored, untracked" if tracked == "" and ignored == ".env" else "CHECK before using secrets")
    for f in ("backend/requirements.txt", "frontend/package-lock.json", "frontend/build/index.html",
              "frontend/build/bundle.js", "frontend/src/components/StudyChatWorkspace.jsx",
              "benchmarks/terminal_results.py"):
        print("FOUND" if Path(f).is_file() else "MISSING", f)
    for line in Path("backend/requirements.txt").read_text(encoding="utf-8-sig").splitlines():
        name = re.split("[<>=!~;# ]",line.strip())[0]
        if name and re.fullmatch(r"[a-zA-Z0-9_.-]+",name):
            try:
                print(name, metadata.version(name))
            except metadata.PackageNotFoundError:
                print(name, "MISSING")
    path = Path("backend/app/services/llm/gemini_provider.py")
    if path.exists() and "?key=" in path.read_text(encoding="utf-8-sig"):
        print("WARNING: Gemini URL may expose key in logs. Use fallback until patched.")
    print("Versions are an inventory. Run pip install -r backend/requirements.txt and pip check.")

def score(expected, matches):
    ranked = [(str(c.metadata.get("concept","")),float(s)) for c,s in matches]
    accepted = [name for name,s in ranked if s >= LIMIT]
    rank = next((i for i,n in enumerate(accepted,1) if expected and expected.casefold() in n.casefold()),0)
    return {"top_concept":ranked[0][0] if ranked else "", "score":round(ranked[0][1],6) if ranked else 0,
            "accepted":int(bool(accepted)), "hit1":int(rank==1) if expected else "",
            "hit3":int(rank>0) if expected else "", "false_accept":int(bool(accepted)) if not expected else ""}

def rag():
    os.environ.update(LLM_PROVIDER="fallback", EMBEDDING_PROVIDER="scikit",
                      GEMINI_API_KEY="", OPENAI_API_KEY="", PYTHONDONTWRITEBYTECODE="1")
    sys.dont_write_bytecode = True
    sys.path.insert(0,str(ROOT))
    from backend.app.services.rag.retriever import curriculum_retriever as retriever
    rows = []
    concepts = [x["concept"].casefold() for x in retriever.get_all_topics()]
    if not concepts:
        raise SystemExit("Empty index. Check backend/app/data/curriculum first.")
    print("Concepts:",len(concepts),"| engine:",type(retriever.vector_store).__name__,"| threshold:",LIMIT)
    for label,*_ in CASES:
        if label and not any(label.casefold() in c for c in concepts):
            print("WARNING: confirm expected concept label:",label)
    rev = git("rev-parse","--short","HEAD") or "unknown"
    for idx,lang in enumerate(LANGS,1):
        subset = []
        for case in CASES:
            expected,query = case[0],case[idx]
            start = time.perf_counter()
            found = retriever.retrieve(query,top_k=3)
            ms = (time.perf_counter()-start)*1000
            subset.append(dict(commit=rev,language=lang,query=query,expected=expected or "OUT_OF_SCOPE",
                         threshold=LIMIT,ms=round(ms,3),**score(expected,found)))
        rows.extend(subset)
        good = [r for r in subset if r["hit1"] != ""]
        bad = [r for r in subset if r["false_accept"] != ""]
        print(lang,"| Top 1 %d/%d | Top 3 %d/%d | false accepts %d/%d | median %.2f ms" %
              (sum(r["hit1"] for r in good),len(good),sum(r["hit3"] for r in good),len(good),
               sum(r["false_accept"] for r in bad),len(bad),median(r["ms"] for r in subset)))
    out = Path.home()/datetime.now().strftime("tutor_rag_%Y%m%d_%H%M%S_%f.csv")
    with out.open("x",encoding="utf-8-sig",newline="") as f:
        writer = csv.DictWriter(f,fieldnames=list(rows[0]))
        writer.writeheader()
        for row in rows:
            writer.writerow({k:("'"+v if isinstance(v,str) and v.lstrip().startswith(("=","+","-","@")) else v)
                             for k,v in row.items()})
    print("Saved in your home folder:",out.name)
    print("Pilot only. Inspect labels and out-of-scope questions before reporting results.")

def app(live):
    import httpx
    problems = []
    def check(label,ok):
        print("PASS" if ok else "REVIEW",label)
        if not ok:
            problems.append(label)
    with httpx.Client(timeout=150,trust_env=False,follow_redirects=False) as client:
        def call(path, payload=None):
            start=time.perf_counter()
            try:
                res=client.get(BASE+path) if payload is None else client.post(BASE+path,json=payload)
                print(path,res.status_code,round(time.perf_counter()-start,2),"s")
                if res.status_code==200:
                    return res.json()
            except (httpx.HTTPError,ValueError) as ex:
                print(path,type(ex).__name__)
            problems.append(path)
            return None
        h=call("/health")
        if not isinstance(h,dict) or h.get("status")!="healthy":
            raise SystemExit("Start Uvicorn at 127.0.0.1:8000 and check /api/health.")
        provider=h.get("llm_provider")
        if provider != ("gemini" if live else "fallback"):
            raise SystemExit("Provider mismatch. Expected "+("gemini" if live else "fallback")+
                             ". No lesson or chat requests sent.")
        print("Configured provider:",provider,"(actual model requires server-side verification)")
        topics=call("/curriculum/topics")
        check("Photosynthesis in curriculum",isinstance(topics,list) and
              any(isinstance(t,dict) and t.get("concept")=="Photosynthesis" for t in topics))
        lesson=call("/lesson/generate",{"learner_id":"down_syndrome_demo_learner",
                                       "concept_or_query":"Photosynthesis"})
        lesson=lesson if isinstance(lesson,dict) else {}
        check("lesson concept",lesson.get("concept")=="Photosynthesis")
        for key in ("steps","visual_scenes"):
            check("nonempty lesson "+key,isinstance(lesson.get(key),list) and bool(lesson[key]))
        for query,expected in [("Photosynthesis",True),("zqxvplmn987xyz",False)]:
            d=call("/chat",{"message":query})
            d=d if isinstance(d,dict) else {}
            reply=d.get("reply")
            check("plain reply",isinstance(reply,str) and bool(reply.strip()) and
                  not reply.lstrip().startswith(("{","\x60\x60\x60")))
            check("grounded flag for "+query,d.get("grounded") is expected)
            if live and expected:
                steps=d.get("visual_steps")
                check("visual steps",isinstance(steps,list) and bool(steps) and all(
                      isinstance(x,dict) and all(x.get(k) for k in ("step","visual","caption")) for x in steps))
                a=d.get("assessment")
                a=a if isinstance(a,dict) else {}
                opts=a.get("options")
                check("quiz has a selectable answer",bool(a.get("question")) and isinstance(opts,list)
                      and len(opts)>=2 and bool(a.get("correct_answer") or a.get("expected_answer"))
                      and (a.get("correct_answer") or a.get("expected_answer")) in opts)
    if problems:
        raise SystemExit("Review %d check(s). A response failure can affect several checks."%len(problems))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("mode",choices=["doctor","app","rag"])
    p.add_argument("--live",action="store_true",help="app only. Allow Gemini requests through the local server, which may use quota.")
    a=p.parse_args()
    if not Path("backend/requirements.txt").is_file():
        p.error("Open the project root containing backend/requirements.txt.")
    if a.live and a.mode!="app":
        p.error("--live applies to app only")
    if a.mode=="doctor": doctor()
    elif a.mode=="app": app(a.live)
    else: rag()
