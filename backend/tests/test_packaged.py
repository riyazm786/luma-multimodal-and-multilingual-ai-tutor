from fastapi.testclient import TestClient
from backend.app.main import app,frontend_build_path
import pytest
from pathlib import Path
client=TestClient(app)
def test_studio_resources():
    if not frontend_build_path.exists():pytest.skip("Rebuild frontend first")
    for name in ['','bundle.css','bundle.js','utilities.css','camera_utils.js','studio/','studio/app.js','studio/hand.js','studio/pose.mjs','studio/lessons.js','studio/art.js','studio/style.css','studio/hands/hands.js','studio/hands/hand_landmark_lite.tflite','studio/hands/hands_solution_simd_wasm_bin.wasm']:
        res=client.get('/'+name)
        assert res.status_code==200 and len(res.content)>100,name
        if name.endswith(('.js','.mjs')):assert 'javascript' in res.headers['content-type']
        if name.endswith('.wasm'):assert 'application/wasm' in res.headers['content-type']
def test_localized_cards():
    for q,s in [('प्रकाश संश्लेषण','पौधे'),('ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ','ಸಸ್ಯ')]:
        d=client.post('/api/chat',json={'message':q}).json()
        assert s in d['reply'] and d['grounded'] and len(d['visual_steps'])==3
        assert d['assessment']['correct_answer'] in d['assessment']['options']
