"""Keep test uploads out of the real curriculum and do not use any live credentials."""
import os
import shutil
import pytest
os.environ.update(LLM_PROVIDER="fallback", GEMINI_API_KEY="", OPENAI_API_KEY="", EMBEDDING_PROVIDER="scikit", DISABLE_UPLOAD="0")

@pytest.fixture(scope="session",autouse=True)
def temporary_curriculum(tmp_path_factory):
    from backend.app.core.config import settings
    from backend.app.services.rag.retriever import curriculum_retriever as db,DocumentProcessor
    saved=settings.CURRICULUM_DIR
    temp=tmp_path_factory.mktemp("test_data")/"curriculum"
    shutil.copytree(saved,temp)
    settings.CURRICULUM_DIR=db.data_dir=temp
    db.doc_processor=DocumentProcessor(temp)
    db.reload()
    yield
    settings.CURRICULUM_DIR=db.data_dir=saved
    db.doc_processor=DocumentProcessor(saved)
    db.reload()
