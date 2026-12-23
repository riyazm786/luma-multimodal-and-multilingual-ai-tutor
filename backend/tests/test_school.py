import pytest
from fastapi import HTTPException
from starlette.requests import Request
from backend.app.api import school

@pytest.fixture(autouse=True)
def isolated_config(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.setenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")

def call(host='127.0.0.1'):
    return school.school_help(school.SchoolQuestion(question="How does rain form?", language=2),
        Request({"type":"http","headers":[],"client":(host,8000)}))

def test_disabled(monkeypatch):
    monkeypatch.delenv("OLLAMA_BASE_URL", raising=False)
    monkeypatch.delenv("LUMA_LOCAL_HELP", raising=False)
    with pytest.raises(HTTPException) as err: call()
    assert err.value.status_code==503

def test_local(monkeypatch):
    monkeypatch.setenv("LUMA_LOCAL_HELP","1")
    with pytest.raises(HTTPException) as err: call("192.0.2.2")
    assert err.value.status_code==403

def test_steps(monkeypatch):
    monkeypatch.setenv("LUMA_LOCAL_HELP","1")
    def fake(d):
        assert "Kannada" in d["system"]
        return {"steps":["ಮಳೆ ಬೀಳುತ್ತದೆ."],"cue":"water"}
    monkeypatch.setattr(school,"infer",fake)
    assert call()["cue"]=="water"

def test_invalid(monkeypatch):
    monkeypatch.setenv("LUMA_LOCAL_HELP","1")
    monkeypatch.setattr(school,"infer",lambda _:{"steps":"no"})
    with pytest.raises(HTTPException) as err: call()
    assert err.value.status_code==503


@pytest.mark.parametrize("profile,fragment",[(0,"visual comparisons"),(1,"simple concrete"),(2,"worked example")])
def test_open_topic_profiles(monkeypatch,profile,fragment):
    monkeypatch.setenv('LUMA_LOCAL_HELP','1')
    def fake(payload):
        assert fragment in payload['system']
        assert 'beyond school' in payload['system']
        assert 'Tamil' in payload['system']
        return {'steps':['ஒரு எடுத்துக்காட்டு.'],'cue':'book'}
    monkeypatch.setattr(school,'infer',fake)
    item=school.SchoolQuestion(question='How do computers learn?',language=3,profile=profile)
    assert school.school_help(item, Request({"type":"http","headers":[],"client":("127.0.0.1",8010)}))['cue']=='book'


def test_vertex_lab_isolation(monkeypatch):
    monkeypatch.delenv("OLLAMA_BASE_URL", raising=False)
    for name,value in [('LUMA_ADULT_LAB','1'),('LUMA_VERTEX_KEY','test-only'),('LUMA_VERTEX_MODEL','gemini-test')]:
        monkeypatch.setenv(name,value)
    monkeypatch.delenv('LUMA_LOCAL_HELP',raising=False)
    with pytest.raises(HTTPException) as err:
        call()
    assert err.value.status_code==503
    def request(origin):
        headers=[(b'origin',origin),(b'x-luma-provider',b'vertex')]
        return Request({"type":"http","headers":headers,"client":("127.0.0.1",1234)})
    q=school.SchoolQuestion(question='Why does rain fall?',language=0)
    with pytest.raises(HTTPException) as err:
        school.school_help(q,request(b'https://example.org'))
    assert err.value.status_code==403
    monkeypatch.setattr(school,'vertex_infer',lambda payload:dict(steps=['Example'],labels=['cloud','rain','river']))
    result=school.school_help(q,request(b'http://127.0.0.1:8010'))
    assert result['provider']=='vertex' and result['labels']==['cloud','rain','river']
    assert 'test-only' not in repr(result)
