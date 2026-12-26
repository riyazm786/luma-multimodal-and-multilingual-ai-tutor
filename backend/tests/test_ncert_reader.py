"""Local textbook selection and cache tests without network access."""
import json

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.app.api import ncert


@pytest.fixture
def reader(tmp_path, monkeypatch):
    monkeypatch.setattr(ncert, "DATA", tmp_path)
    monkeypatch.setattr(ncert, "ROOT", tmp_path/"ncert_pdfs")
    monkeypatch.setattr(ncert, "PERSONAL", tmp_path/"reading")
    monkeypatch.setenv("LUMA_PERSONAL_READER", "1")
    monkeypatch.delenv("LUMA_CHAPTER_DIR", raising=False)
    app = FastAPI()
    app.include_router(ncert.router, prefix="/api")
    return TestClient(app, base_url="http://127.0.0.1:8010", client=("127.0.0.1", 5555))


def test_catalog(reader):
    books = reader.get("/api/ncert/catalog").json()
    assert {b["grade"] for b in books} == set(range(1, 13))
    assert ncert.BOOKS["gecu1"]["chapters"] == 12
    assert ncert.catalog() == {}  # Missing manifest in temporary directory


def test_pages(reader):
    folder = ncert.DATA/"ncert_text"
    folder.mkdir()
    pages = ["Opening page " * 6000, "Final page"]
    (folder/"aemr101.json").write_text(json.dumps({"pages":pages}))
    result = reader.get("/api/ncert/chapter?code=aemr101")
    assert result.json()["pages"] == pages


def test_personal_reader(reader, monkeypatch):
    calls = []

    class PDF:
        status = 200
        def __init__(self, host, timeout):
            assert host == "ncert.nic.in"
        def request(self, method, path):
            calls.append(path)
        def getresponse(self):
            return self
        def read(self, limit):
            return b"%PDF-test\n%%EOF"
        def close(self):
            pass

    monkeypatch.setattr(ncert, "HTTPSConnection", PDF)
    for grade in range(1, 13):
        book = next(b for b in ncert.BOOKS.values() if b["grade"] == grade)
        code = book["code"] + str(book["chapters"]).zfill(2)
        url = "/api/ncert/chapter?code=" + code
        assert reader.get(url + "&local_only=true").status_code == 404
        assert len(calls) == grade - 1
        for _ in range(2):
            result = reader.get(url)
            assert result.content.startswith(b"%PDF-")
            assert result.headers["content-disposition"] == "inline"
        assert reader.get(url + "&local_only=true").content == result.content
        assert calls[-1] == "/textbook/pdf/" + code + ".pdf"
    assert len(calls) == 12
    for code in ("gecu100", "gecu113", "../gecu103", "http://other.invalid"):
        assert reader.get("/api/ncert/chapter", params={"code":code}).status_code == 404
    assert reader.get(url, headers={"Sec-Fetch-Site":"cross-site"}).status_code == 404
    monkeypatch.delenv("LUMA_PERSONAL_READER")
    assert reader.get(url).status_code == 404
