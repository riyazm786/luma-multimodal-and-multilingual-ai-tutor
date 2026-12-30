"""Provider and licensed chapter routes with synthetic data. No external calls."""
import json
from collections import OrderedDict

import pytest
from fastapi.testclient import TestClient

from backend.app.api import school
from backend.app.main import app


@pytest.fixture
def site(monkeypatch, tmp_path):
    monkeypatch.setattr(school.lesson_cache, "ROOT", tmp_path/"lessons")
    monkeypatch.setattr(school, "_last_error", None)
    for k in ("OLLAMA_BASE_URL", "LUMA_LOCAL_HELP", "LUMA_ADULT_LAB", "LUMA_ADULT_PASSWORD",
              "GEMINI_API_KEY", "GEMINI_MODEL", "LUMA_CHAPTER_DIR"):
        monkeypatch.delenv(k, raising=False)
    for name in ("_requests", "_cache"):
        monkeypatch.setattr(school, name, OrderedDict())
    return TestClient(app, base_url="https://school.example", client=("192.0.2.28", 1234),
                      headers={"Origin":"https://school.example"})


def ask(site, **fields):
    return site.post("/api/school-help", json={"question":"Explain gravity", "language":0, **fields})


def educator(site, monkeypatch):
    monkeypatch.setenv("LUMA_ADULT_PASSWORD","unit-test-password-only")
    assert site.get("/api/school-status").status_code == 401
    site.auth=("educator","unit-test-password-only")
    assert ask(site).status_code == 503
    monkeypatch.setenv("GEMINI_API_KEY","test-only-key")
    assert site.get("/api/school-status").json()["primary"]=="gemini"


def test_primary_and_cache(site, monkeypatch):
    monkeypatch.setenv("OLLAMA_BASE_URL", "  ")
    assert site.get("/api/school-status").json()["local"] is False
    assert ask(site).status_code == 503
    monkeypatch.setenv("OLLAMA_BASE_URL", "http://ollama.example:11434")
    educator(site, monkeypatch)
    calls=[]
    class Stub:
        status=200
        def __init__(self, host, timeout):
            assert host=="generativelanguage.googleapis.com"
        def request(self, method, path, body, headers):
            assert path=="/v1beta/models/gemini-3.5-flash-lite:generateContent?key=test-only-key"
            assert "test-only-key" not in body
            calls.append(path)
        def getresponse(self):return self
        def read(self, size):
            return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps({"steps":["Gravity attracts masses."]})}]}}]}).encode()
        def close(self):pass
    monkeypatch.setattr(school.http.client,"HTTPSConnection",Stub)
    assert ask(site, excerpt="Private document").status_code==403
    assert ask(site).json()["provider"]=="gemini"
    assert ask(site).json()["cached"] is True
    assert ask(site,profile=1).status_code==200
    assert len(calls)==2
    site.cookies.clear()
    site.get("/api/school-status")
    assert "cached" not in ask(site).json()
    assert len(calls)==3


@pytest.mark.parametrize("upstream,expected", [(400,400),(401,401),(429,429),(404,404),(403,403)])
def test_explicit_errors(site,monkeypatch,upstream,expected):
    educator(site,monkeypatch)
    class Stub:
        status=upstream
        def __init__(self,*args,**kwargs):pass
        def request(self,*args):pass
        def getresponse(self):return self
        def read(self,size):return json.dumps({"error":{"message":"Exact upstream text","code":upstream,"details":[{"reason":"TEST"}]}}).encode()
        def close(self):pass
    monkeypatch.setattr(school.http.client,"HTTPSConnection",Stub)
    response=ask(site)
    assert response.status_code==expected and "test-only-key" not in response.text
    assert response.json()=={"error":{"message":"Exact upstream text","code":upstream,"details":[{"reason":"TEST"}]}}
    health = site.get("/api/health/ai").json()
    assert health["provider"]=="gemini" and health["model"]=="gemini-3.5-flash-lite"
    assert health["gemini_configured"] and health["last_error"]["status"] == expected


def test_timeout_and_config(site,monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY","test-only-key")
    assert site.get("/api/school-status").json()["primary"]=="restricted"
    assert ask(site).status_code==503
    monkeypatch.delenv("GEMINI_API_KEY")
    educator(site,monkeypatch)
    def timeout(payload):raise TimeoutError()
    monkeypatch.setattr(school,"google_infer",timeout)
    assert ask(site).status_code==504


def test_explicit_server_ollama_and_quota(site,monkeypatch):
    assert ask(site).status_code==503
    monkeypatch.setenv("OLLAMA_BASE_URL","http://ollama.example:11434")
    assert site.get("/api/school-status").json()["local"]
    monkeypatch.setattr(school,"infer",lambda payload:{"steps":["Example."]})
    for _ in range(12):
        assert ask(site).status_code==200
    assert ask(site).status_code==429
    site.headers["Origin"]="https://other.example"
    assert ask(site).status_code==403


@pytest.mark.parametrize("code,grade",[("hecu101",8),("ihga101",9),("jesc104",10)])
def test_full_json_pages(site,monkeypatch,tmp_path,code,grade):
    monkeypatch.setenv("LUMA_CHAPTER_DIR",str(tmp_path))
    path="/api/school-chapter/"+code
    assert site.get(path).status_code==404
    item={"code":code,"grade":grade,"pages":["Synthetic test. "*6000,"Final test page."],
          "title":"Synthetic", "source":"Test fixture"}
    file=tmp_path/(code+".json")
    file.write_text(json.dumps(item))
    assert site.get(path).json()==item
    item["grade"]=1
    file.write_text(json.dumps(item))
    assert site.get(path).status_code==422



def test_inline_pdf_and_manifest(site, monkeypatch, tmp_path):
    from backend.app.api import ncert
    monkeypatch.setattr(ncert, "ROOT", tmp_path/"library")
    src = tmp_path/"hegp102.pdf"
    src.write_bytes(b"%PDF-1.7 synthetic")
    ncert.import_pdf(src)
    with pytest.raises(FileExistsError):
        ncert.import_pdf(src)
    base = "/api/ncert/pdf/"
    response = site.get(base+"hegp102")
    assert response.content == src.read_bytes()
    assert response.headers["content-disposition"].startswith("inline")
    (ncert.ROOT/"manifest.json").write_text(json.dumps({"alias":"hegp102.pdf", "bad":"../hegp102.pdf"}))
    assert site.get(base+"alias").content == response.content
    for code in ("bad","missing","hegp102.pdf"):
        assert site.get(base+code).status_code==404


def test_scene_disk_cache(site, monkeypatch):
    educator(site, monkeypatch)
    story = {"scene_types":["chemistry_indicator","math","unknown"], "steps":["One","Two","Three"], "labels":["A","B","C"],
             "quiz":{"options":["Yes","No"],"correct_index":0,"question":"Ready?","hint":"Look"}}
    monkeypatch.setattr(school, "google_infer", lambda p: story)
    result = ask(site,lesson=True).json()
    assert result["scenes"][0]["narration_female"]=="One"
    assert [s["scene_type"] for s in result["scenes"]] == ["chemistry_indicator", "math", None]
    assert result["scenes"][-1]["quiz_mcq"]==story["quiz"]
    assert result["language"]=="English"
    school._cache.clear()
    monkeypatch.setattr(school, "google_infer", lambda p: pytest.fail("unexpected provider request"))
    assert ask(site,lesson=True).json()["cached"]


def test_easy_card(site, monkeypatch):
    educator(site, monkeypatch)
    data = {"steps": ["Look at iron.", "Rust forms."], "labels": ["Iron", "Change", "Rust"],
            "big_idea": "A reaction makes something new.",
            "examples": ["Rusting nail", "Sour milk", "Cooking food"],
            "keywords": [{"term": "Rust", "definition": "A new substance on iron."},
                         {"term": "Iron", "definition": "A metal."}],
            "quiz": {"question": "Is rust new?", "options": ["Yes", "No"],
                     "correct_index": 0, "hint": "Look at the change."}}
    monkeypatch.setattr(school, "google_infer", lambda payload: data)
    fields = dict(lesson=True, profile=1, easy_card=True)
    card = ask(site, **fields).json()["card"]
    assert card["visual"] == data["labels"] and card["examples"] == data["examples"]
    prompts = []
    monkeypatch.setattr(school, "google_infer", lambda p: prompts.append(json.loads(p["prompt"])) or data)
    for page, block in [(1, 0), (1, 5), (1, 0)]:
        assert ask(site, pageIndex=page, activeBlockId=block, **fields).status_code == 200
    assert [(p["pageIndex"], p["activeBlockId"]) for p in prompts] == [(1, 0), (1, 5)]
    data["assessment"] = [{"prompt": "Choose the word.", "hint": "Look again."}] * 5
    easy = ask(site, difficultyLevel="easy", **fields).json()["card"]["assessment"]
    assert easy["level"] == "easy" and len(easy["items"]) == 5
    data["assessment"][0]["prompt"] = "too long " * 4
    assert "assessment" not in ask(site, difficultyLevel="gentle", **fields).json()["card"]
    data["big_idea"] = "long " * 13
    assert ask(site, question="A different topic", **fields).status_code == 503


def test_storyboard(site, monkeypatch):
    educator(site, monkeypatch)
    calls = []
    def generate(payload):
        calls.append(payload)
        return {"title": "Motion", "scene_type": "physics_motion", "beats": [
            dict(caption="The ball moves.", photo_key="rusted_nail" if i==0 else "unknown",
                 photo_url="https://bad.example/p.jpg", photo_caption="Rust on iron", highlight_label="ball", duration_ms=4200, sound_cue="none",
                 svg_markup=f'<svg viewBox="0 0 640 300"><script>bad()</script><circle r="{i+1}" onclick="bad()" fill="url(http://bad)" class="slide"/></svg>')
            for i in range(4)]}
    monkeypatch.setattr(school, "google_infer", generate)
    for page, block in [(0,0),(0,0),(1,0),(1,1)]:
        response = ask(site, lesson=True, storyboard=True, docHash="a"*64, pageIndex=page, activeBlockId=block)
        assert response.status_code == 200, response.text
        assert "bad" not in response.text and "slide" in response.text
        beats = response.json()["beats"]
        assert beats[0]["photo_url"] == "./media/rusted_nail.jpg"
        assert "photo_url" not in beats[1]
    assert len(calls) == 3
    monkeypatch.setattr(school, "google_infer", lambda payload: {})
    assert ask(site, lesson=True, storyboard=True, docHash="b"*64).status_code == 502


def test_shared_storyboard_cache_and_topic(site, monkeypatch):
    educator(site, monkeypatch)
    fields = dict(lesson=True, storyboard=True, docHash="c"*64, chapter_id="jesc101",
                  chapter_title="Chemical Reactions and Equations", page_text="A reaction")
    calls = []
    def generate(payload):
        calls.append(payload)
        return {"title": "Reaction", "scene_type": "biology_process" if len(calls)==1 else "chemistry_reaction",
                "beats": [dict(caption="The liquid changes.", highlight_label="liquid", duration_ms=3500,
                               sound_cue="none", svg_markup=f'<svg viewBox="0 0 640 300"><circle r="{i+1}"/></svg>')
                          for i in range(4)]}
    monkeypatch.setattr(school, "google_infer", generate)
    assert "topic mismatch" in ask(site, **fields).text
    for mode in range(3):
        assert ask(site, profile=mode, **fields).status_code == 200
    assert len(calls)==2
    for key, value in [("page_number",2), ("chapter_id","other"), ("active_block_id",3), ("page_text","A new reaction")]:
        assert ask(site, **{**fields,key:value}).status_code == 200
    assert len(calls)==6


def test_pages_origin_requires_educator(site, monkeypatch):
    site.headers["Origin"] = school.PAGES_ORIGIN
    assert ask(site).status_code == 403
    monkeypatch.setenv("LUMA_ADULT_PASSWORD", "unit-test-password-only")
    monkeypatch.setenv("GEMINI_API_KEY", "test-only-key")
    assert ask(site).status_code == 401
    site.auth = ("educator", "unit-test-password-only")
    monkeypatch.setattr(school, "google_infer", lambda payload: {"steps":["A test answer."], "cue":"none"})
    response = ask(site)
    assert response.status_code == 200, response.text
    assert response.headers["access-control-allow-origin"] == school.PAGES_ORIGIN
    site.headers["Origin"] = "https://untrusted.example"
    assert ask(site).status_code == 403


def test_optional_diagram_hotspots():
    point = dict(id="nucleus", label="Nucleus", x_pct=44.5, y_pct=48,
                 explanation="The nucleus stores DNA.", sign_term="nucleus")
    beats = [dict(caption="Explore a cell.", highlight_label="Cell", duration_ms=4000,
                  sound_cue="none", svg_markup=f'<svg viewBox="0 0 640 300"><circle r="{i+1}"/></svg>')
             for i in range(4)]
    beats[0]["hotspots"] = [point, point, dict(point, x_pct=101)]
    beats[1]["hotspots"] = [dict(point, label=None)]
    result = school.storyboard.validate(dict(title="Cell", scene_type="cell_structure", beats=beats))
    assert result["beats"][0]["hotspots"] == [point]
    assert all("hotspots" not in b for b in result["beats"][1:])
    assert "hotspots" not in school.storyboard.REQUIRED
