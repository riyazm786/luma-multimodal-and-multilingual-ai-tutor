import pytest, httpx, json
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.api import routes
from backend.app.services.llm.gemini_provider import GeminiProvider
client=TestClient(app)

@pytest.mark.parametrize('query,expected',[('Photosynthesis','Photosynthesis'),('जल चक्र','Water Cycle'),('ಸೌರಮಂಡಲ','Solar System'),('zqxvplmn987xyz',None)])
def test_retrieval_metadata(query,expected):
    r=client.post('/api/chat',json={'message':query}).json()
    assert r['matched_concept']==expected
    assert r['grounded']==bool(expected)
    assert r['provider_used']=='fallback'
    assert isinstance(r['visual_steps'],list)
    assert bool(r['reply'])

def test_chat_validation():
    for value in [None,12,'',' '*10,'x'*1501]:
        assert client.post('/api/chat',json={'message':value}).status_code==422

def test_corrected_lesson(monkeypatch):
    provider=GeminiProvider('dummy')
    monkeypatch.setattr(routes,'get_llm_provider',lambda:provider)
    monkeypatch.setattr(provider,'generate_structured',lambda *a:{'response_text':'Plants make food.','visual_steps':[{'caption':'Sunlight'}],'assessment':{'question':'Gas?','options':['Oxygen','CO2'],'correct_answer':'CO2'}})
    lesson=client.post('/api/lesson/generate',json={'learner_id':'deaf_demo_learner','concept_or_query':'Photosynthesis'}).json()
    assert lesson['content']=='Plants make food.' and lesson['steps']==['Sunlight']
    assert lesson['assessment']['expected_answer']=='CO2' and lesson['provider_used']=='GeminiProvider'

def test_provider_recovery(monkeypatch):
    provider=GeminiProvider('dummy')
    monkeypatch.setattr(routes,'get_llm_provider',lambda:provider)
    monkeypatch.setattr(provider,'generate',lambda *a:'{"response_text":')
    data=client.post('/api/chat',json={'message':'Photosynthesis'}).json()
    assert data['fallback_reason']=='provider_error' and data['provider_used']=='fallback' and data['grounded']

def test_mocked_header_and_schema(monkeypatch):
    real_client = httpx.Client
    monkeypatch.setattr(httpx,"Client",lambda **kwargs: real_client(trust_env=False,**kwargs))
    log=[]
    def fake(self,url,**kwargs):
        assert 'key=' not in url and kwargs['headers']['x-goog-api-key']=='dummy'
        log.append(kwargs['json']['generationConfig'])
        return httpx.Response(200,request=httpx.Request('POST',url),json={'candidates':[{'content':{'parts':[{'text':'{}'}]}}]})
    monkeypatch.setattr(real_client,'post',fake)
    p=GeminiProvider('dummy')
    p.generate('question')
    p.generate_structured('lesson')
    assert 'responseSchema' in log[0] and 'responseSchema' not in log[1]

def test_no_manual_success():
    for src,detected,score,ok in [('manual',True,100,False),('webcam',False,97,False),('webcam',True,28,False),('webcam',True,78,True)]:
        res=client.post('/api/multimodal/gesture',json=dict(source=src,motion_score=1,has_detected_hand=detected,match_score=score)).json()
        assert res['is_matched']==ok

def test_measurement_is_live(monkeypatch):
    monkeypatch.setattr(routes.curriculum_retriever,'retrieve',lambda *a,**k:[])
    data=client.get('/api/evaluation/report').json()['empirical_benchmarks']
    assert data['rag_precision_at_1']==0 and data['retrieval_cases']==14

def test_public_upload_switch(monkeypatch):
    monkeypatch.setenv("DISABLE_UPLOAD","1")
    assert client.post("/api/curriculum/upload",json={"concept":"Demo"}).status_code==403

def test_all_sample_lessons():
    topics=client.get('/api/curriculum/topics').json()
    assert len(topics)>=31
    for profile in ['deaf_demo_learner','down_syndrome_demo_learner']:
        for topic in topics:
            r=client.post('/api/lesson/generate',json={'learner_id':profile,'concept_or_query':topic['concept']})
            assert r.status_code==200, topic['concept']
            d=r.json()
            assert d['concept']==topic['concept'] and d['content'] and d['steps'] and d['visual_scenes'],topic['concept']
            assert d['assessment'] and d['assessment']['question'],topic['concept']
