"""Synthetic responses only. No cloud requests or real credentials."""
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from backend.app.api import school


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(school.lesson_cache, "lesson_path", lambda *args: None)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("OLLAMA_BASE_URL", raising=False)
    monkeypatch.setenv("LUMA_ADULT_LAB", "1")
    monkeypatch.setenv("LUMA_VERTEX_MODEL", "gemini-test")
    monkeypatch.setenv("LUMA_VERTEX_KEY", "fake-credential")
    monkeypatch.setenv("LUMA_LOCAL_HELP", "1")
    monkeypatch.setattr(school, "_recent", school.deque())
    monkeypatch.setattr(school, "infer", lambda p: pytest.fail("unexpected local fallback"))
    app = FastAPI()
    app.include_router(school.router, prefix="/api")
    with TestClient(app, client=("127.0.0.1", 8010)) as session:
        session.headers.update({"Origin": "http://127.0.0.1:8010", "X-Luma-Provider": "vertex"})
        yield session


def ask(client, **kwargs):
    return client.post("/api/school-help", json={"question": "Explain pi", "language": 0, **kwargs})


@pytest.mark.parametrize("code,expected", [(code, code) for code in (400,401,403,404,429,500)])
def test_cloud_error(client, monkeypatch, code, expected):
    class Stub:
        status = code
        def __init__(self, *args, **kwargs): pass
        def request(self, *args): pass
        def getresponse(self): return self
        def close(self): pass
    monkeypatch.setattr(school.http.client, "HTTPSConnection", Stub)
    result = ask(client)
    assert result.status_code == expected
    assert "fake-credential" not in result.text


def test_disabled_cloud_cannot_fall_through(client, monkeypatch):
    monkeypatch.setenv("LUMA_ADULT_LAB", "0")
    assert ask(client).status_code == 503


def test_block_passages(client):
    assert ask(client, excerpt="private page").status_code == 403
    assert ask(client, question=" ").status_code == 422


@pytest.mark.parametrize("bad", [None, [], {"steps":[]}, {"steps":[" "]}, {"steps":["English only"]}])
def test_invalid_language_or_shape(client, monkeypatch, bad):
    monkeypatch.setattr(school, "vertex_infer", lambda payload: bad)
    assert ask(client, language=2).status_code == 503


def test_timeout(client, monkeypatch):
    def timeout(payload):
        raise TimeoutError()
    monkeypatch.setattr(school, "vertex_infer", timeout)
    assert ask(client).status_code == 504


def test_rate_limit(client, monkeypatch):
    monkeypatch.setattr(school, "vertex_infer", lambda p: {"steps":["Example."]})
    for _ in range(10):
        assert ask(client).json()["provider"] == "vertex"
    assert ask(client).status_code == 429


def test_lesson_schema(client, monkeypatch):
    story = {"steps": ["A root grows.", "Try a carrot."],
             "labels": ["Root", "Plant", "Food"],
             "quiz": {"question": "Which is a root?", "options": ["Pea", "Carrot"],
                      "correct_index": 1, "hint": "Look underground."}}
    monkeypatch.setattr(school, "vertex_infer", lambda p: story)
    assert ask(client, lesson=True).json()["quiz"] == story["quiz"]
    assert ask(client, lesson=True, language=3).status_code == 503
    for bad_index in (True, 2, -1, "1"):
        story["quiz"]["correct_index"] = bad_index
        assert ask(client, lesson=True).status_code == 503
    assert "quiz" not in ask(client).json()


def test_lesson_requires_localized_labels_and_choices(client, monkeypatch):
    story = {"steps": ["ಮಳೆ ಬರುತ್ತದೆ.", "ಮೋಡ ನೋಡಿ."],
             "labels": ["ನೀರು", "ಮೋಡ", "ಮಳೆ"],
             "quiz": {"question": "ಮಳೆ ಎಲ್ಲಿಂದ ಬರುತ್ತದೆ?", "options": ["ಮೋಡ", "ಮಣ್ಣು"],
                      "correct_index": 0, "hint": "ಆಕಾಶ ನೋಡಿ."}}
    monkeypatch.setattr(school, "vertex_infer", lambda p: story)
    assert ask(client, lesson=True, language=2).status_code == 200
    story["quiz"]["hint"] = "Look up"
    assert ask(client, lesson=True, language=2).status_code == 503



def test_unchecked_private_lab_uses_developer_api(client, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "unit-test-secret")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-custom")
    del client.headers["X-Luma-Provider"]
    client.headers["Host"] = "127.0.0.1:8010"
    assert client.get("/api/school-status").json()["primary"] == "gemini"
    monkeypatch.delenv('LUMA_VERTEX_KEY')
    assert client.get('/api/school-status').json()['primary'] == 'gemini'

    class Stub:
        status = 429
        def __init__(self, host, timeout):
            assert host == "generativelanguage.googleapis.com"
        def request(self, method, path, body, headers):
            assert path == "/v1beta/models/gemini-custom:generateContent?key=unit-test-secret"
        def getresponse(self): return self
        def read(self, size):
            return b'{"error":{"message":"Quota exceeded for unit-test-secret. Retry in 23s."}}'
        def close(self): pass

    monkeypatch.setattr(school.http.client, "HTTPSConnection", Stub)
    result = ask(client)
    assert result.status_code == 429
    assert result.json()["error"]["message"] == "Quota exceeded for [redacted]. Retry in 23s."
    assert "unit-test-secret" not in client.get("/api/health/ai").text


def test_studio_launcher_prefers_env(monkeypatch):
    import google_lab
    for var in ("GEMINI_API_KEY","LUMA_VERTEX_KEY","LUMA_ADULT_LAB"):
        monkeypatch.setenv(var, "fake-existing")
    google_lab.configure("vertex-key")
    assert school.os.environ["GEMINI_API_KEY"] == "fake-existing"
    assert not school.cloud_ready()


def test_studio_launcher_prompt(monkeypatch):
    import google_lab
    for var in ("GEMINI_API_KEY","LUMA_VERTEX_KEY","LUMA_ADULT_LAB"):
        monkeypatch.setenv(var, "")
    monkeypatch.setattr(google_lab, "user_key", lambda: "")
    monkeypatch.setattr(google_lab.sys.stdin, "isatty", lambda: True)
    monkeypatch.setattr(google_lab.getpass, "getpass", lambda prompt: "fake-studio-key")
    google_lab.configure()
    assert school.os.environ["GEMINI_API_KEY"] == "fake-studio-key"
    assert not school.cloud_ready()


def test_prompt_replaces_configured_keys(monkeypatch):
    import google_lab
    for var in ("GEMINI_API_KEY", "LUMA_VERTEX_KEY", "LUMA_ADULT_LAB"):
        monkeypatch.setenv(var, "old-test-value")
    monkeypatch.setattr(google_lab.sys.stdin, "isatty", lambda: True)
    monkeypatch.setattr(google_lab.getpass, "getpass", lambda prompt: "new-test-key")
    google_lab.configure("old-vertex-key", prompt_key=True)
    assert school.os.environ["GEMINI_API_KEY"] == "new-test-key"
    assert not school.cloud_ready()


def test_empty_prompt_preserves_key(monkeypatch):
    import google_lab
    monkeypatch.setattr(google_lab.sys.stdin, "isatty", lambda: True)
    monkeypatch.setattr(google_lab.getpass, "getpass", lambda prompt: "  ")
    monkeypatch.setattr(google_lab, "user_key", lambda: "user-test")
    for var in ("LUMA_ADULT_LAB", "LUMA_VERTEX_KEY"):
        monkeypatch.setenv(var, "")
    for raw, expected in [('  " trimmed-test "  ', 'trimmed-test'), ('', 'user-test')]:
        monkeypatch.setenv("GEMINI_API_KEY", raw)
        google_lab.configure(prompt_key=True)
        assert school.gemini_key() == expected
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setattr(google_lab, "user_key", lambda: "")
    google_lab.configure(prompt_key=True)
    assert not school.gemini_key()


def test_durable_key_and_health(client, monkeypatch, tmp_path):
    import google_lab
    from backend.app.core import google_key
    monkeypatch.setattr(google_key, "ENV_FILE", tmp_path / ".env")
    monkeypatch.setattr(google_key, "user_key", lambda: "")
    monkeypatch.setattr(google_lab, "user_key", lambda: "")
    monkeypatch.setenv("LUMA_LOCAL_HELP", "0")
    monkeypatch.setattr(google_lab.sys.stdin, "isatty", lambda: True)
    monkeypatch.setattr(google_lab.getpass, "getpass", lambda _: '  " test-only-token " ')
    google_lab.configure(persist=True)
    monkeypatch.setenv("GEMINI_API_KEY", "  ")
    monkeypatch.setattr(google_lab.getpass, "getpass", lambda _: pytest.fail("unexpected prompt"))
    google_key.load_environment()
    google_lab.configure(persist=True)
    health = client.get("/api/health/ai", headers={"Host":"127.0.0.1:8010"})
    assert health.status_code == 200 and "test-only-token" not in health.text
    assert health.json()["gemini_configured"] and health.json()["provider"] == "gemini"
    monkeypatch.setattr(google_key, "user_key", lambda: "user-token")
    monkeypatch.delenv("GEMINI_API_KEY")
    assert google_key.load_environment() == "user-token"
    monkeypatch.setenv("GEMINI_API_KEY", " 'process-token' ")
    assert google_key.load_environment() == "process-token"
