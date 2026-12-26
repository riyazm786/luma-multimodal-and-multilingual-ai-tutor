"""Local chapter library. Run as a script to import authorized PDFs."""
import json
import os
from http.client import HTTPSConnection, HTTPException as NetworkError
from threading import BoundedSemaphore
import re
from pathlib import Path
from tempfile import NamedTemporaryFile

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse

ROOT = Path(__file__).resolve().parents[3] / "data" / "ncert_pdfs"
CODE = re.compile(r"[a-z0-9][a-z0-9_-]{1,79}", re.ASCII)
LIMIT = 12 * 1024 * 1024
router = APIRouter()


DATA = ROOT.parent
PERSONAL = DATA.parents[1] / "Luma-personal-reading"
PDF_LIMIT = 48 * 1024 * 1024
_slots = BoundedSemaphore(3)


def catalog():
    try:
        books = json.loads((DATA / "ncert_manifest.json").read_text("utf-8-sig"))
        return {b["code"]: b for b in books
                if re.fullmatch(r"[a-l][a-z0-9]{2,20}", b["code"])
                and 1 <= b["grade"] <= 12 and 1 <= b["chapters"] <= 99}
    except (OSError, TypeError, KeyError, ValueError):
        return {}


BOOKS = catalog()


@router.get("/ncert/catalog")
def textbooks():
    return list(BOOKS.values())


def personal_copy(code, local_only=False):
    target = PERSONAL / (code + ".pdf")
    if target.is_symlink():
        raise HTTPException(404, "Invalid reading copy.")
    if not target.is_file():
        if local_only:
            raise HTTPException(404, "No matching local chapter.")
        if not _slots.acquire(timeout=3):
            raise HTTPException(429, "Please retry when other chapters finish loading.")
        connection = HTTPSConnection("ncert.nic.in", timeout=25)
        try:
            connection.request("GET", "/textbook/pdf/" + code + ".pdf")
            response = connection.getresponse()
            if response.status != 200:
                raise HTTPException(404 if response.status == 404 else 502, "NCERT chapter unavailable.")
            data = response.read(PDF_LIMIT+1)
            if len(data)>PDF_LIMIT or not data.startswith(b"%PDF-") or b"%%EOF" not in data[-4096:]:
                raise HTTPException(502, "NCERT did not return a complete chapter PDF.")
            PERSONAL.mkdir(parents=True, exist_ok=True)
            with NamedTemporaryFile(dir=PERSONAL, delete=False) as tmp:
                tmp.write(data)
            try:
                if not target.exists():
                    os.replace(tmp.name, target)
            finally:
                Path(tmp.name).unlink(missing_ok=True)
        except (OSError, NetworkError):
            raise HTTPException(502, "Could not retrieve the chapter. Check your connection.") from None
        finally:
            connection.close()
            _slots.release()
    if target.stat().st_size > PDF_LIMIT:
        raise HTTPException(413, "Reading copy exceeds 48 MB.")
    return FileResponse(target, media_type="application/pdf", headers={"Cache-Control":"private, no-store",
                        "Content-Disposition":"inline", "X-Content-Type-Options":"nosniff"})


@router.get("/ncert/chapter")
def chapter(code: str, request: Request, local_only: bool = False):
    if not CODE.fullmatch(code):
        raise HTTPException(404, "Invalid chapter code.")
    try:
        return chapter_pdf(code)
    except HTTPException as exc:
        if exc.status_code != 404:
            raise
    folder = DATA / "ncert_text"
    source = folder / (code + ".json")
    if source.is_file() and not source.is_symlink():
        try:
            with source.open("rb") as stream:
                raw = stream.read(LIMIT+1)
            if len(raw) > LIMIT:
                raise ValueError()
            obj = json.loads(raw)
            pages = obj["pages"]
            if (obj.get("code", code) != code or not isinstance(pages, list) or not 1 <= len(pages) <= 500
                    or not all(isinstance(p, str) for p in pages) or not any(p.strip() for p in pages)):
                raise ValueError()
            return {"code":code, "grade":ord(code[0])-96, "title":str(obj.get("title") or code),
                    "source":str(obj.get("source") or "Local chapter"), "pages":pages}
        except (OSError, ValueError, KeyError, TypeError):
            raise HTTPException(422, "Invalid local chapter data.") from None
    if os.getenv("LUMA_CHAPTER_DIR") and re.fullmatch(r"[hij][a-z]{3}\d{3}", code):
        from .school import school_chapter
        try:
            return school_chapter(code)
        except HTTPException as exc:
            if exc.status_code != 404:
                raise
    book = BOOKS.get(code[:-2])
    if (book and code[-2:].isdigit() and 1 <= int(code[-2:]) <= book["chapters"]
            and os.getenv("LUMA_PERSONAL_READER") == "1" and request.client
            and request.client.host in ("127.0.0.1", "::1") and request.url.hostname in ("127.0.0.1","localhost")
            and request.headers.get("sec-fetch-site", "none") in ("none","same-origin")):
        return personal_copy(code, local_only)
    raise HTTPException(404, "No matching local chapter.")


def resolve(code):
    if not CODE.fullmatch(code):
        raise HTTPException(404, "Invalid chapter code.")
    root = ROOT.resolve()
    path = root / (code + ".pdf")
    if not path.is_file():
        try:
            name = json.loads((root / "manifest.json").read_text("utf-8-sig")).get(code)
        except FileNotFoundError:
            name = None
        except (ValueError, AttributeError, OSError):
            raise HTTPException(503, "Invalid local PDF manifest.") from None
        if not isinstance(name, str) or not name.lower().endswith(".pdf"):
            raise HTTPException(404, "Chapter PDF has not been imported.")
        path = root / name
    path = path.resolve()
    if not path.is_relative_to(root) or not path.is_file() or path.suffix.lower() != ".pdf":
        raise HTTPException(404, "Chapter PDF unavailable.")
    if path.stat().st_size > LIMIT:
        raise HTTPException(413, "Chapter exceeds 12 MB.")
    with path.open("rb") as stream:
        if stream.read(5) != b"%PDF-":
            raise HTTPException(422, "Invalid chapter PDF.")
    return path


@router.get("/ncert/pdf/{book_code}")
def chapter_pdf(book_code: str):
    path = resolve(book_code)
    return FileResponse(path, media_type="application/pdf", filename=book_code+".pdf",
                        content_disposition_type="inline",
                        headers={"Cache-Control":"private, no-cache", "X-Content-Type-Options":"nosniff"})


def import_pdf(source):
    code = source.stem.lower()
    if not CODE.fullmatch(code) or source.suffix.lower() != ".pdf":
        raise ValueError("Use the chapter code as the filename")
    with source.open("rb") as stream:
        data = stream.read(LIMIT+1)
    if not data.startswith(b"%PDF-") or len(data) > LIMIT:
        raise ValueError("Invalid PDF or over 12 MB")
    ROOT.mkdir(parents=True, exist_ok=True)
    target = ROOT / (code + ".pdf")
    with NamedTemporaryFile(dir=ROOT, delete=False) as tmp:
        tmp.write(data)
    try:
        target.hardlink_to(tmp.name)
    finally:
        Path(tmp.name).unlink()


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paths", type=Path, nargs="+")
    failures = 0
    for path in parser.parse_args().paths:
        files = (p for p in path.rglob("*") if p.is_file() and p.suffix.lower()==".pdf") if path.is_dir() else [path]
        for source in files:
            try:
                import_pdf(source)
                print("Imported", source.name)
            except FileExistsError:
                print("Already present", source.name)
            except (ValueError, OSError) as error:
                failures += 1
                print("Skipped", source.name, error)
    raise SystemExit(bool(failures))

