"""An adult-only, loopback demonstration. New credentials can be saved in the local project .env."""
import getpass
import os
import re
import sys
import warnings
from backend.app.core.google_key import clean_key, gemini_key, user_key, save_key

def configure(environment_key="", *, prompt_key=False, persist=False):
    print("Private adult lab. Use fictional questions only. Google usage may incur charges.")
    key = gemini_key() or user_key()
    if key and not prompt_key:
        print("Using configured GEMINI_API_KEY.")
    if not prompt_key and not key and environment_key.strip():
        model = os.getenv("LUMA_VERTEX_MODEL") or "gemini-2.5-flash"
        if not re.fullmatch(r"gemini-[a-z0-9.-]{2,62}", model):
            raise SystemExit("Invalid Vertex model ID.")
        os.environ.update(LUMA_ADULT_LAB="1", LUMA_VERTEX_MODEL=model, LUMA_VERTEX_KEY=environment_key.strip())
        print("Cloud Express enabled. Tick Adult lab to send a typed question.")
        return
    if (prompt_key or not key) and sys.stdin.isatty():
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("error", getpass.GetPassWarning)
                entered = getpass.getpass("Google AI Studio key (hidden, saved to project .env on first setup, Enter skips): ")
                if persist and not key and clean_key(entered):
                    save_key(entered)
                key = clean_key(entered) or key
        except (EOFError, getpass.GetPassWarning):
            pass
    if not key:
        print("Gemini key missing or invalid. Prepared lessons remain available.")
        os.environ.update(GEMINI_API_KEY="", LUMA_ADULT_LAB="0", LUMA_VERTEX_KEY="")
        return
    os.environ.update(GEMINI_API_KEY=key, LUMA_ADULT_LAB="1", LUMA_VERTEX_KEY="")
    print("Google AI Studio enabled. Unmatched typed questions go directly to Gemini.")
