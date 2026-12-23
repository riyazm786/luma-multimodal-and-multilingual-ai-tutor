import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.api.routes import STUDIO_ROWS

@pytest.mark.parametrize('row', STUDIO_ROWS, ids=[r['key'] for r in STUDIO_ROWS])
def test_tamil_lesson_and_question(row):
    for query in (row["key"], row["ta"][0]):
        reply=TestClient(app).post('/api/chat',json={'message':query,'language':'ta'}).json()
        assert (reply['matched_concept'] or '').startswith(row['key']), (query,reply)
        assert row['ta'][1] in reply['reply']
        assert len(reply['visual_steps'])==3
        assert reply['assessment']['correct_answer']==row['ta'][5+row['answer']]

