"""Normalize server credentials without logging them."""
import os
from pathlib import Path
from dotenv import dotenv_values, load_dotenv, set_key

ENV_FILE = Path(__file__).resolve().parents[3] / ".env"


def clean_key(value):
    key = (value or "").strip().strip("'\"").strip()
    if not key or not key.isascii() or not key.isprintable() or " " in key:
        return ""
    return key


def gemini_key():
    return clean_key(os.getenv("GEMINI_API_KEY"))


def user_key():
    # A terminal opened before setx may still have an empty process variable.
    if os.name == "nt":
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as env:
                return clean_key(winreg.QueryValueEx(env, "GEMINI_API_KEY")[0])
        except OSError:
            pass
    return ""


def load_environment():
    # The local-only launcher explicitly disables cloud inference.
    local_only = os.getenv("LUMA_LOCAL_HELP") == "1" and os.getenv("GEMINI_API_KEY") == ""
    key = gemini_key()
    if not key and not local_only:
        key = user_key() or clean_key(dotenv_values(ENV_FILE).get("GEMINI_API_KEY"))
    load_dotenv(ENV_FILE, override=False)
    if key or "GEMINI_API_KEY" in os.environ:
        os.environ["GEMINI_API_KEY"] = key
    return key


def save_key(key):
    if not clean_key(key):
        return
    try:
        ENV_FILE.touch(mode=0o600, exist_ok=True)
        set_key(str(ENV_FILE), "GEMINI_API_KEY", clean_key(key))
    except (OSError, UnicodeError):
        print("Could not save .env. Using this key for the current session only.")
