"""An adult-only, loopback demonstration. Secrets last only for this process."""
import getpass
import os
import re
import sys
import warnings

def configure(environment_key="", *, prompt_key=False):
    print("Private adult lab. Use fictional questions only. Google usage may incur charges.")
    key = "" if prompt_key else os.getenv("GEMINI_API_KEY", "").strip()
    if key:
        print("Using configured GEMINI_API_KEY. To replace it for one session, run START-GOOGLE-LAB.cmd --prompt-key")
    if not prompt_key and not key and environment_key.strip():
        model = os.getenv("LUMA_VERTEX_MODEL") or "gemini-2.5-flash"
        if not re.fullmatch(r"gemini-[a-z0-9.-]{2,62}", model):
            raise SystemExit("Invalid Vertex model ID.")
        os.environ.update(LUMA_ADULT_LAB="1", LUMA_VERTEX_MODEL=model, LUMA_VERTEX_KEY=environment_key.strip())
        print("Cloud Express enabled. Tick Adult lab to send a typed question.")
        return
    if not key:
        if not sys.stdin.isatty():
            raise SystemExit("Set GEMINI_API_KEY or use an interactive private terminal.")
        with warnings.catch_warnings():
            warnings.simplefilter("error", getpass.GetPassWarning)
            key = getpass.getpass("Google AI Studio GEMINI_API_KEY (hidden, Enter to cancel): ").strip()
    if not key or not key.isascii() or not key.isprintable() or " " in key:
        raise SystemExit("Missing or invalid Google AI Studio key.")
    os.environ.update(GEMINI_API_KEY=key, LUMA_ADULT_LAB="1", LUMA_VERTEX_KEY="")
    print("Google AI Studio enabled. Unmatched typed questions go directly to Gemini.")
