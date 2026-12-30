# Deployment and local modes

## GitHub Pages and a hosted backend

The single public build setting is `API_BASE_URL`. Set it to the HTTPS origin of the hosted educator server, without a path, credentials or query string. For example, from the repository root in PowerShell run

```powershell
$env:API_BASE_URL = "https://tutor-api.example.org"
npm --prefix frontend run build
```

Replace the example origin with your server and publish the contents of `frontend/build/studio/` to Pages. Rebuild after changing the setting. In CI, pass a GitHub Actions repository variable named `API_BASE_URL` into the build environment. Leave it unset for offline Pages or same-origin FastAPI at `/studio/`.

The studio uses this origin for AI status, Q&A and generated lessons. The hosted server allows credentialed requests from `https://riyazm786.github.io` and still requires educator authentication. Sign in at the hosted server first. If the browser blocks cross-site credentials, use the hosted server's own `/studio/` URL. Keep `GEMINI_API_KEY` and `LUMA_ADULT_PASSWORD` exclusively on the backend. Never publish the project root or `.env`.

## Hosted Studio

Run separate deployments for students and adult educators. Serve through HTTPS and preserve the Host header. Keep credentials in the host secret store. The Ollama launcher clears hosted credentials. Run `START-GOOGLE-LAB.cmd` with just GEMINI_API_KEY for a private Gemini session without an Express prompt. The AI Studio key always takes priority over Vertex Express.

- For students leave GEMINI_API_KEY and LUMA_ADULT_PASSWORD unset. To enable server inference set OLLAMA_BASE_URL to the base URL reachable from the backend and optionally OLLAMA_MODEL. Otherwise Studio uses prepared resources and reference links.
- For an adult-only site set GEMINI_API_KEY and a random LUMA_ADULT_PASSWORD of at least 16 ASCII characters. Use the educator username. Restrict access to eligible adults at the gateway. The password protects everything except /api/health. GEMINI_MODEL can override the text model. Check [Gemini terms](https://aistudio.google.com/docs/terms) before enabling. Studio sends typed questions and selected lesson settings to Gemini. Keep personal data out of prompts.
- Check /api/school-status for the selected provider. Inspect 401 for invalid credentials, 429 for limits, 503 for configuration or availability, and 504 for timeouts. Each worker limits requests to 12 per IP and session and 30 per IP per minute. Successful answers are cached per session for ten minutes. Set gateway limits too. A proxy can share one backend IP across users.
- Set LUMA_CHAPTER_DIR to a directory of approved Class 8–10 JSON files. Compose mounts this directory read-only and defaults to ./licensed-chapters. Use the file code displayed by Studio. For jesc104.json use the following structure, replacing the placeholders with the full authorized text and source. Only place material cleared for the entire deployment in this directory.

```json
{"code":"jesc104","grade":10,"title":"Carbon and its compounds","source":"<edition and source>","pages":["<complete first page>","<complete second page>"]}
```

Use one string per page, up to 100 pages and 12 MB. A saved browser copy takes precedence. Remove it and reopen the chapter to use the hosted edition.

## Local PDF library and AI health

### Classes 1–12

The Windows launchers enable personal textbook reading on loopback. Choose a class, a subject and an edition under **NCERT textbook**, then select a chapter. For example, Class 7 → Science → Curiosity → Chapter 3 opens the original electricity chapter. Select a page, search its text, or jump to a detected numbered section. The PDF page preserves diagrams, exercises and layout. Selectable text and section detection depend on the PDF. Study guides are separate.

The metadata in `data/ncert_manifest.json` records grade, subject, title, code and numbered chapter count from the [NCERT textbook catalog](https://ncert.nic.in/textbook.php). The list includes language editions. Catalog entries do not guarantee that NCERT has a working file for every number. Check the edition for your school. Update the metadata and restart when NCERT changes editions.

`GET /api/ncert/catalog` lists books. `GET /api/ncert/chapter?code=gecu103` checks the local PDF library, then `data/ncert_text/gecu103.json` containing a pages array, then the configured JSON directory. A saved browser copy takes precedence. For missing chapters, the local launcher can retrieve a personal reference copy on first selection and reuse it in the sibling `Luma-personal-reading` folder. Set `LUMA_PERSONAL_READER=0` before launching to disable this. The automatic reader supports up to 48 MB and 500 PDF pages. Manual uploads keep their existing limits.

Keep personal reference copies outside shared deployments. Do not redistribute or publish NCERT books. GitHub Pages uses the catalog metadata copied by frontend/build.js and opens files supplied by the reader. Keep ncert_manifest.json alongside index.html on gh-pages. Automatic textbook retrieval and Gemini require the Python backend.

From the project root run the importer with a file, folder, or several paths. It scans subfolders, checks the PDF signature and size and leaves existing copies unchanged.

```powershell
$py="$HOME\ai-tutor\venv\Scripts\python.exe"
& $py backend/app/api/ncert.py ..\Luma-personal-reading
```

Name each file using the displayed chapter code. Use the displayed local identifier for catalog entries without an NCERT code. Studio checks browser storage, then GET /api/ncert/pdf/{book_code}, then configured chapter JSON. Use **Read local PDF** to retry. PDF.js shows the pages inline. Keep each chapter within 12 MB and 100 pages. An optional data/ncert_pdfs/manifest.json can point to other PDF filenames inside that same directory.

```json
{"hegp102":"mathematics/Power Play.pdf"}
```

The backend serves imported PDFs to everyone with access to the site. Keep personal copies off shared servers. Compose mounts the local library read-only. Only deploy files licensed for that audience.

With the regular launcher, project-root .env values load at startup. Gemini key lookup checks the process, the Windows User environment and the project-root .env in that order. Check GET /api/health/ai for Developer API key presence, model and the latest sanitized Gemini error. This check does not call Google. A configured key still requires educator authentication. GET /api/school-status shows which adapter is active. Restart the server after configuration changes.

POST /api/school-help with lesson set to true returns scenes and a final multiple-choice check. Generated title-only lessons are cached under data/lesson_cache by provider, model, language, profile and prompt. This local cache holds up to 256 entries. Only use nonpersonal lesson topics. Uploaded excerpts and standard Q&A are excluded from disk caching.

## Chapter lessons

Use the language selector before opening a chapter. English, Hindi, Kannada and Tamil are supported. Reading settings remembers the selected device voice for each language. Automatic narration prefers a matching female voice by name and uses the bundled eSpeak female variant for chapter playback if no matching voice is installed. Audio exports use the bundled synthesizer.

The food, pH and carbon lessons have four prepared versions. For other topics, use an available original guide or generate the lesson explicitly. The adult lab button sends only the catalog topic, class and teaching settings through /api/school-help. It excludes uploaded material. Quota failures leave existing material in place. Restart the lab after backend updates to enable generated quiz validation.

No environment variables are required for local lessons. The private launcher loads GEMINI_API_KEY and GEMINI_MODEL from the process or project .env file. The AI Studio default is gemini-3.5-flash-lite. Vertex Express requires an explicit LUMA_VERTEX_KEY in the process environment with GEMINI_API_KEY unset. Keep credentials out of source control. Use fictional questions and review generated material before demonstrating it.

To index authorized copies locally, open a mapped chapter, select **Index my chapter files** and choose the original files together. The example filenames are eeev103.pdf and jesc102.pdf. Indexing saves files and chapter metadata in this browser profile for the current learner slot. Use **Forget saved copy** on the corresponding chapter to remove it. For other filenames or books, check **Remember my next chapter file on this device** and add the matching PDF, TXT or JSON individually. Omit the check on shared computers. Files stay in the browser. Scans without selectable text show original images. Chapter files are limited to 12 MB and PDFs to 100 pages. The original text stays in its source language.

Keep reference books outside the build and distribution archives. Check the [NCERT textbook terms](https://ncert.nic.in/textbook.php) and obtain permission before sharing textbook materials.

## Startup

Use the project root in PowerShell. Only run one launcher on port 8010. Close an interactive launcher with Ctrl+C before changing modes.

If the demonstration is already running in the background, run `.\STOP-DEMO.ps1` from the project directory to stop that verified local process before switching. The script checks the listener, Windows user, command line and Luma status endpoint.

- **Standard Studio** run `.\START-DEMO.cmd`. Open http://127.0.0.1:8010/studio/. Keep the terminal open. Prepared lessons, local arithmetic and browser media do not require a cloud account.
- **Supervised local inference** run `.\START-LOCAL-AI.cmd` when Ollama and qwen2.5:3b are already installed. The launcher checks availability. No automatic model download is performed. Use Ask anything and direct AI to bypass prepared lessons.
- **Private adult testing** run `.\START-GOOGLE-LAB.cmd` in an interactive private terminal. A configured key skips the prompt. On first setup, the hidden prompt saves a nonempty key in the gitignored project-root .env as plain text. Keep this file private. Enter skips setup. To rotate an expired key, update the highest-priority source and restart. Use /studio/ for typed questions. Check /api/health/ai for provider gemini. Keep the server private and close it when finished.

GET /api/health checks the backend. GET /api/school-status reports enabled adapters, without checking upstream health. POST /api/school-help accepts question, language index 0–3, optional profile 0–2 and bounded local excerpt/context. The loopback Express path requires a matching loopback origin and X-Luma-Provider set to vertex. Unavailable providers return a failure. There is no automatic cross-provider retry for the lab. Check quota after 429, launcher or model after 503 and network after 504.

## Container staging

Run `docker compose up --build -d` on a Docker host. Check http://127.0.0.1:8000/api/health and /studio/. Use `docker compose down` to stop. The build regenerates the classroom bundle and React assets. The runtime uses a non-root account, disabled server uploads, fallback provider and loopback host publishing. Keep the loopback Express lab private.

Before public use, serve only reviewed learner content behind TLS. Restrict API paths at the proxy, deny development routes and disable school-help on sites without inference, limit request sizes and rates, restrict allowed origins, review content licences, protect student data and complete accessibility and provider eligibility review. Test the image, dependency versions and health checks in staging. No public deployment was performed.
