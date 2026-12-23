"""An adult-only, loopback demonstration. Secrets last only for this process."""
import getpass
import os
import re
import sys
import warnings

def configure(environment_key=""):
    if not sys.stdin.isatty():
        raise SystemExit("Use an interactive private terminal.")
    print("Adult lab only. Use fictional questions. Google Cloud usage may incur charges.")
    default = os.getenv("LUMA_VERTEX_MODEL") or "gemini-2.5-flash"
    model = input("Express mode text model ID [Enter for configured default]: ").strip() or default
    if not re.fullmatch(r"gemini-[a-z0-9.-]{2,62}",model):
        raise SystemExit("Invalid model ID.")
    with warnings.catch_warnings():
        warnings.simplefilter("error",getpass.GetPassWarning)
        key = environment_key.strip() or getpass.getpass("Google Cloud express mode key (hidden, Enter to cancel): ").strip()
    if not key:
        raise SystemExit("Cancelled.")
    if not key.isascii() or not key.isprintable() or ' ' in key:
        raise SystemExit("Check the key format.")
    os.environ.update(LUMA_ADULT_LAB="1",LUMA_VERTEX_MODEL=model,LUMA_VERTEX_KEY=key)
    print("Tick Adult lab for Cloud Express. With a Developer API key, unchecked questions may go to Gemini. Close the server when finished.")
