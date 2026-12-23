"""Local chapter library. Run as a script to import authorized PDFs."""
import json
import re
from pathlib import Path
from tempfile import NamedTemporaryFile

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

ROOT = Path(__file__).resolve().parents[3] / "data" / "ncert_pdfs"
CODE = re.compile(r"[a-z0-9][a-z0-9_-]{1,79}", re.ASCII)
LIMIT = 12 * 1024 * 1024
router = APIRouter()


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

