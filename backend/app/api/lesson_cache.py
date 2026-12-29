"""Persist validated title-only lessons separately from private Q&A."""
import json
import os
from hashlib import sha256
from pathlib import Path
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parents[3] / "data" / "lesson_cache"


def lesson_path(q, provider, model):
    if not q.lesson or q.context or q.excerpt:
        return None
    key = json.dumps([1, provider, model, q.model_dump()], sort_keys=True).encode()
    return ROOT / (sha256(key).hexdigest() + ".json")


def read(path, animated=False):
    if path and path.is_file():
        try:
            lesson = json.loads(path.read_text("utf-8"))
            if animated:
                from .storyboard import validate
                return {**validate(lesson), "cached": True}
            if isinstance(lesson, dict) and lesson.get("scenes") and lesson.get("quiz_mcq"):
                return {**lesson, "cached": True}
        except (ValueError, OSError, KeyError, TypeError, RecursionError):
            pass


def save(path, lesson):
    if not path:
        return
    try:
        ROOT.mkdir(parents=True, exist_ok=True)
        if not path.exists() and sum(1 for _ in ROOT.glob("*.json")) >= 256:
            return
        with NamedTemporaryFile(dir=ROOT, delete=False, mode="w", encoding="utf-8") as tmp:
            json.dump(lesson, tmp, ensure_ascii=False)
        os.replace(tmp.name, path)
    except OSError:
        # Read-only deployments can still play the in-memory lesson.
        return

