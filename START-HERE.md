# Luma • Multilingual and Multimodal Adaptive AI Tutor

For the presentation build, use [the five-minute guide](DEMO-GUIDE.md), [release status](FINAL-STATUS.md) and [deployment notes](DEPLOYMENT.md). The Ask anything animation control is now called Play animation in English. Use the adult lab only with fictional questions.

## Version 11 • Learning Garden

Open https://luma-tutor-26pb73.flutteringsnail32.chatgpt.site/?v=11#photosynthesis or run START-DEMO.cmd and visit http://127.0.0.1:8010/studio/?v=11#photosynthesis. Read PROJECT-DETAILS.md for the slide 24 walkthrough, scope and credits. This replaces the external signed lesson collection. The earlier release notes below describe previous milestones.


## Version 10 handover

Open https://luma-tutor-26pb73.flutteringsnail32.chatgpt.site/?v=10#earth or run START-DEMO.cmd and visit http://127.0.0.1:8010/studio/?v=10#earth. Start with Watch six signs, then try Play & follow. The practice reel is frontend/public/studio/sign-reel10.mp4. Switch to ISL clips only to skip words outside the dictionary.

The reader presents word-level dictionary clips, fingerspelling and text with synthetic voice. It does not translate grammar, facial expression or sentence context. The Earth guide matched 51 out of 186 word occurrences. A match is not a measure of accuracy. Have Deaf ISL educators review senses and context before classroom use. Original clips by Bridge Connectivity Solutions, ISLV Dictionary, CC BY-SA 4.0. Attribution and source links are in frontend/public/studio/licenses/SOURCES.txt and the player. Keep licensing and attribution with redistributed clips and the reel.

Deaf Learning → Class 7 → Science → Solar system opens Chapter 12 of Curiosity. The Earth formation paragraph is additional study material. Class 10 Science also includes a guide for each listed chapter. Load NCERT pages depends on the publisher and cross-origin access. The website does not bundle textbook copies. Add full chapter PDF renders the original pages below the guide and loads selectable text into the reader. A scanned page needs text pasted separately. PDF text order, formulas and punctuation can differ from the visual page. The audio recording from CIET has no aligned transcript. Sign & read controls its own voice and videos.

Implementation files are in frontend/public/studio. follow10.js handles the word player, lex10.js maps glosses to source IDs, isl10 contains resized clips, school.js handles PDF reading and notes.js contains authored study guides. Run node frontend/test-sign-reader.mjs after rebuilding. The next priority is sentence-level signed videos with timestamped captions and teacher review. For the Simplified AI Tutor, choose Visual lessons and Watch video.

## Run the demo

Use START-DEMO.cmd on Windows with Python 3.12. Close other copies using port 8010. Use the live link below for a quick demonstration.

* Class 8 → Science → Curiosity has 13 illustrated guides and short narrated videos. Full CIET audio is separate. Use Add your chapter PDF for original pages with figures. Change pages manually. The guide is not a transcription.
* Watch video plays a narrated animation. Select Save video with audio, keep the tab active until the download appears and click Download narrated video. Use current desktop Chrome. The first play fetches about 12 MB of speech data. Device voices can play captions if the local speech engine cannot load. Export requires the local engine and browser recording support.
* START-GOOGLE-LAB.cmd opens an isolated adult demonstration on this computer. Get a Google Cloud express mode credential at https://docs.cloud.google.com/gemini/platform/models/start/express-mode and check available models, terms, and costs. Enter the model ID and the hidden key at the terminal. Open Ask anything and tick Adult lab only. Try a fictional question such as “Why do soap bubbles show rainbow colours?” Check the provider label and choose Watch video. The key is held in the server process. Close with Ctrl+C. No Google API key belongs in chat, Git, a frontend, or a shared ZIP. This path has only been tested with mock responses.
* The public learner build is static. Never expose the local lab publicly. Do not connect a Google AI Studio Developer API key to this school service. For student use, keep the local models or obtain an appropriate institution-approved service with access controls, consent, quotas and privacy review.
* To rebuild, install the dependencies with npm ci in frontend, then run python bundle-studio.py and npm run build there. Run python -m pytest backend/tests from the project root. The prebuilt frontend is included for Windows.
* Voice runtime in frontend/public/studio/speech9 is a separate eSpeak NG worker using @echogarden/espeak-ng-emscripten 0.3.5. The package includes its license and build notes. The voice data file is gzip compressed. Source and build instructions are linked in speech9/README.md. Demo audio was made with FFmpeg Flite. All voices are synthetic.

## Version 9 demonstration

Open https://luma-tutor-26pb73.flutteringsnail32.chatgpt.site/?v=10 or extract this folder and double-click START-DEMO.cmd with Python 3.12 installed. Use http://127.0.0.1:8010/studio/ for Luma. The classic interface is at the server root. No API key is needed for these examples.

Try Class 9 → Hindi → दो बैलों की कथा → लेखक कौन हैं? or वीडियो देखें. All 12 गंगा chapters and 11 Class 2 Joyful Mathematics lessons include original guides. The textbook links are external. Try “explain pie number formation in example” in Animated lessons. Open-ended responses outside the local library depend on an available model. The public site has no live Gemini connection.

1. Use Ask anything and type “what is binary number of 65”. Check 1000001 and then try 66. Watch the columns change. Whole-number conversion runs locally.
2. Try “Mughal family tree”. Watch the six early emperors appear. This is a simplified line of descent, separate from the Gupta chapter.
3. Choose Deaf Learning and Sign & ask. Hold a supported pose for about a second. Check the label below the camera. Lower your hand for half a second between entries. For Space, bring two open palms close together at the same height, hold briefly, then spread both hands horizontally. Lower both hands before starting again. Space needs an existing word. Turn off My word motions before testing normal shortcuts. Some two-handed letters can resemble gestures. Use Undo if a detection is wrong. Classroom accuracy has not been measured.
4. Open Class 4 or 5 → Science → Our Wondrous World · All 10 chapters. These are environmental studies chapters, including community topics. For Class 7 Social Science use Part 1 for the Gupta era or Part 2 for infrastructure. The study guides and quick checks are original. Official PDF links follow NCERT book and chapter identifiers where available. Some editions have different numbering. Links open separately because the official viewer blocked embedding. No NCERT textbook corpus is bundled. In the preview the official Class 7 PDF returned a connection failure.
5. Select text in a study note or paste into Select or paste text and explain. Ctrl+C copies and Ctrl+V pastes. For local documents, add the matching selectable PDF or TXT in the chapter panel. Read pages, choose Explain this page or play captions. The PDF canvas preserves page layout and images. Text extraction is separate. Without AI, passage mode splits the text and makes a few English vocabulary substitutions.
6. Watch the 144-second illustrated comparison at /compare9.mp4 on the public site or frontend/public/studio/compare9.mp4 here. This is a narrated original animation, with no NCERT footage and no claims of measured superiority. The video contrasts linear instruction with changing a worked example. Show the official library separately at https://ciet.ncert.gov.in/sign?lang=en.

## Experimental answer engines

The public release does not forward questions to Google. Try the optional local Qwen model in Ask anything on a supervised device. It loads an external runtime and model weights, requires several hundred MB and may be slow or unavailable. Use direct AI to skip prepared lessons. English is generally a better starting point for a small model. Verify generated answers. Other local options are described below. Animated keyword cards are a fallback for topics without custom graphics.

For an isolated adult development lab only, the local Python backend includes an opt-in Google Cloud Vertex express adapter. Do not use a free Gemini Developer API key for a school service. Review Google Cloud terms and billing for the intended deployment. An administrator would need to configure LUMA_VERTEX_KEY and LUMA_VERTEX_MODEL as server environment variables and LUMA_ADULT_LAB=1 before launching. The local lab path is /studio/?adult-lab and requires explicit opt-in in Ask anything. Only use fictional questions. Do not distribute lab credentials, include them in the ZIP or put them in browser code. Credentials are absent. The adapter was tested with mocks only. It is not a hosted service or age verification system.

Run node frontend/test-v7.mjs to reproduce conversion, timeline and synthetic hand landmark checks. See results/release-checks.txt for the release test log.

## Earlier features

## Version 6 • Presentation routes

Use https://luma-tutor-26pb73.flutteringsnail32.chatgpt.site/?v=10 or extract the ZIP and double-click START-DEMO.cmd on Windows with Python 3.12. The first setup may download dependencies. Keep the terminal open. Use http://127.0.0.1:8010/studio/ for the new interface.

1. Select Deaf Learning. Under Beyond the textbook choose What is trading? Try another language and submit again. The example uses fictional prices for educational purposes. See https://investor.sebi.gov.in/securities-howtoinvest.html for background.
2. Choose Class 7 maths · Integers or Class 7 English · Adjectives. Press Watch video. Try pause, next and speed. In a compatible browser, Save video with audio records the canvas and narration at the selected speed. Keep the tab active and choose Download narrated video when it finishes.
3. Try What is deep learning? Then ask a different question. The ten new topic families are authored examples. Other answers can be converted to captioned keyword animations. These animations are not generated footage or full sign translations. Picture steps and the original subject animations are also available.
4. Go to Ask anything. Select Ask on-device AI directly to bypass prepared answers for a new question. This uses an optional local model or an available browser model. The Chrome Prompt API path is English only and depends on device, browser and model availability. Download only on a suitable connection. No model or cloud access is included. Without a model, try Search Wikipedia. Review the editable topic first. This search sends it to Wikipedia and may return unreviewed material. A link is provided if the extract service cannot be reached.
5. To test all four target languages with a local model, install Ollama, run ollama pull qwen2.5:3b once and launch START-LOCAL-AI.cmd. Use with supervision and fictional inputs. The site does not automatically connect to a model on your laptop. Live model quality and Windows execution have not been verified here.
6. Return to Study hub for the CBSE library. A source-based response is different from a generated explanation. Check important claims independently.

## Model evaluation

Run python train_topics.py and node frontend/test-open.mjs from the project root. The character trigram TF-IDF matcher suggests one of ten related lessons when additional help is unavailable. It used 49 authored training prompts and calibration on 23 more. On 20 synthetic English test prompts it matched 9 of 10 target questions and rejected all 10 unrelated ones. It missed “what are numbers below zero”. See results/topics.json. This is a small development check, not a student trial or a generative accuracy score. No language model weights were fine-tuned. Browser and local AI tests use simulated providers. Student-facing Gemini API access is disabled. Do not put API keys in the static files.



Based on syedowais24/ai-tutor 5f3ade6. Keep the original folder intact. Extract this copy into a new folder. It includes a ready-built frontend, backend source, tests and results. No secrets or Git history are required.

## Presentation routes for 23 December

1. Choose a learning path. Open Class 5 → Mathematics → Maths Mela → Fractions. Work through the explanation, try 6/8 on the quick check and open the progress report.
2. Open Class 5 → Kannada → ನಾಮಪದಗಳು. Compare this language activity with Science and Social Science, which group environmental studies chapters by theme.
3. Open Class 10 and find Electricity and Ohm’s Law in visual lessons. Open the full lesson, vary voltage and resistance, and compare current. Change contrast and pace on the three scenes.
4. Explore the subject and syllabus links for Class 11. Page shortcuts mark keyword matches within CBSE documents and may point to an overview. Senior links can cover both XI and XII.

There are 232 original study guides with quick checks, including 59 for Class 5. The additional visual player covers 31 lessons in 102 scenes. Coverage varies by class. Kannada study activities are supplementary. Check school editions with the teacher. Browser profiles stay on this device. Use fictional data in the demonstration.

## Luma v6 • CBSE school library

The public build is at https://luma-tutor-26pb73.flutteringsnail32.chatgpt.site/ and the prebuilt local interface opens at /studio/. Use the school library in any of the three paths.

1. Select Down Syndrome Learning → Class 6 → Science → Curiosity → Chapter 8. Ask “What is the water cycle?” Select Picture steps. Try the next button, narration and replay. The audio control above connects to the official CIET recording. Audio may consume substantial data.
2. Select Simplified AI Tutor → Class 10 → Science → Acids, bases and salts. Ask “What are acids?” in English after selecting a reply language. Alternatively add a chapter PDF or TXT and ask about a term printed in it. Matches quote the original text with PDF page numbers. No PDF is supplied with this release. For images use Scan a question. Avoid personal information.
3. Select Sign library → Whole words → goodbye → Use word → Ask Luma. Watch ISL opens an external resource. To personalise camera matching, open My word motions, start the camera and record two examples of each of two words. Select Recognise, perform one movement, then confirm. The matcher compares hand trajectories, cannot interpret expressions, and does not validate ISL. Refresh to erase session examples. Keep word buttons ready as backup.

### Sources and coverage

The snapshot has 113 book records and 1,354 rows, including separate editions, supplementary material and 1,118 audio references. These counts do not describe unique chapters or fully translated lessons. CIET audio may use a different edition from printed materials. Check the syllabus with your teacher. The metadata index has gaps, particularly in language electives, new editions and second volumes. No full-text corpus is bundled. Local search ranks passages from a chosen PDF or TXT. Its page numbers follow the PDF file. Students can also use the separate Luma practice library. Search does not establish that a question is outside CBSE.

- CBSE subject links and scope — https://cbseacademic.nic.in/curriculum_2027.html
- NCERT textbooks — https://ncert.nic.in/textbook.php
- CIET titles, tracks and audio — https://ciet.ncert.gov.in/audio-books
- Signed resources — https://ciet.ncert.gov.in/sign?lang=en and https://indiansignlanguage.org/
- Project source files are in frontend/public/studio. The original React interface at / is retained separately.
- Run python refresh_school.py to generate a candidate metadata update. Review changes and the current academic year before copying the candidate into frontend/public/studio/school-data.js and rebuilding. No audio, video or textbook copies are needed.
- The 40-second tour covers the shared platform controls from v3. Use the live steps above for new features.

## Presentation guide

Open the website and choose Watch demo. The 40-second narrated walkthrough is also available at frontend/public/studio/guide9.mp4. All three paths share 31 lessons in six subjects, 54 English practice questions, four-language summaries and progress saved in the current browser. Full notes are in English. The five illustrated stories are a subset.

1. Select Deaf Learning and A–Z & guide. Open any letter to enlarge the real photo and read the instructions. Use the linked manual alphabet tutorial for motion. In Sign & ask, choose Quick words. Show your index finger, open palm, two fingers, open palm and closed fist. Lower the hand between poses. Confirm “I am happy” before sending. Try the on-screen buttons if camera permission is unavailable. These nine shortcuts are Luma controls. The separate A–Z camera is experimental.
2. Choose Kannada and study Water Cycle. Compare the written summary and English fingerspelling. Open the linked ISL lesson with an internet connection. Fingerspelling displays letters in sequence, without ISL sentence grammar or facial expressions. Other topics may only have fingerspelling.
3. Choose Down Syndrome Learning. Try Fractions, take one step at a time, replay the illustrated story and attempt a question. Check the browser voice before the presentation. Voice availability depends on the device.
4. Choose Simplified AI Tutor. Scan the sample textbook page, check the extracted question and switch the reply language to Tamil. Try 2x + 5 = 17 in English. Expect x = 6. Show progress at the end.
5. Keep the local copy running as a backup. Use only sample pages for the demonstration. Review any text before sending it to a configured provider.

### Letter model and evidence

The optional train_letters.py script uses the RealSign dataset linked in frontend/public/studio/licenses/SOURCES.txt. Use a separate environment with mediapipe 0.10.21, numpy 1.26.4 and scikit-learn 1.8.0 for training. The shipped model needs no training. The classifier used landmarks from 16,243 unique training images with mirroring. From 5,200 test candidates we excluded 636 exact duplicates and 683 pilot images. On the remaining 3,881 stills, 3,059 were correct, 398 missed detection or decoding, 271 were below threshold and 153 were wrong. Python and browser inference agreed on all 3,881 stored landmark inputs including empty results. Inspect results/per-letter.csv and results/alphabet-check.csv. Subject overlap and near duplicates remain possible. Test with new consenting signers, multiple devices and lighting conditions before claiming live performance.

For maths use parentheses to make fractions explicit, for example (3/4) ÷ (1/2). The local solver handles arithmetic, small nonnegative integer powers, percentages, fractions and linear equations in x. It cannot solve every word problem, diagram, calculus problem or nonlinear equation. OCR can confuse symbols and handwriting. Check printed answers independently.

### What runs where

- The public site uses local topic matching, a calculation engine and authored lessons. The local launcher serves the same interface plus the 31-topic Python application. The student build has no Gemini connection. Local extra help can receive your question, chapter title and, when explicitly selected, matching excerpts. Browser speech services can use network voices.
- Each of five illustrated lessons has simple and detailed captions in English, Hindi, Kannada and Tamil. Some controls, the typing vocabulary, the Hand lab and the original React tutor remain English-first. Have native speakers and educators review translations. Assess accessibility with intended users before claiming a benefit.
- Studio sources are in frontend/public/studio. index.html and studio.css define the new screens. sign.mjs, sign-engine.mjs and hand.js cover camera interaction. tutor.js, app.js, art.js and voice.js implement reading and stories. reader.js and math.mjs handle files and questions. The backend changes are in backend/app/api/routes.py, backend/app/data/studio.json and backend/app/services/rag/glossary.py.
- Run node frontend/test-studio.mjs for the new client checks. See results/release-checks.txt for the packaged checks. Synthetic poses do not measure accuracy on real hands. Test real microphone playback, camera angles, touchscreens, your Windows laptop and the optional local model separately. Keep the local build ready as the classroom backup.


## Windows launch

Double-click START-DEMO.cmd inside the extracted folder. It reuses a compatible venv here or in %USERPROFILE%\ai-tutor. Otherwise it creates one using the installed Python 3.12 launcher and downloads packages. Open http://127.0.0.1:8010/studio/ for Luma. Open http://127.0.0.1:8010/ for the original React interface. Keep the terminal open. Stop with Ctrl+C. For a fresh setup run in VS Code PowerShell from the extracted folder.

~~~powershell
py -3.12 -m venv venv
.\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
.\venv\Scripts\python.exe launch_demo.py
~~~

The launcher forces fallback mode, disables uploads and uses bundled CSS and MediaPipe assets. Studio provides five illustrated lessons in English, Hindi, Kannada and Tamil, hand controls, captions, optional browser narration and speech input. The latter may send audio to a browser speech service. The local studio calls FastAPI. The public website runs the client-side features and 31-topic library without the Python service.

The React tutor contains two learner paths, 31 curriculum topics, visual scenes, assessment, adaptive reteaching and sign practice. Its shell remains English-first. Studio and React have separate progress. Generated chat requires a configured provider. The Hindi, Kannada and Tamil glossary expands topic terms into English for retrieval. It is not general translation. Only five lessons have complete authored translations. The 96 original sign practice entries are unverified glosses. Manual completion cannot earn a webcam match in this build.

## Camera pilot

1. In Hand lab press Start camera. Allow camera for localhost. Use Chrome or Edge, good lighting and one hand inside the frame. Check the landmark overlay. Close other camera apps and check WebGL if tracking fails.
2. Return to lesson. Hold an open palm for next, fist for previous, index and middle fingers for narration, index alone for the quiz. Keep each pose for 0.8 seconds. Lower the hand between commands. The thumb is ignored.
3. Use voluntary adult self-demonstrations only. Each person uses their own hand and confirms consent, with a unique code such as P01. Do not enter names. Choose the intended pose before showing it and record lighting. Select optional point retention only if agreed. Click Record trial and hold through the countdown. Include misses. For Other try the little finger alone. Use No hand for empty frames.
4. A possible pilot has three people, six labels, two lighting conditions and five trials per combination, giving 180 trials. Randomize the order. This is a plan only. Export one final CSV per session before reloading. The log records target, prediction, code, lighting, trial, agreement and optional 21 x 3 normalized landmarks. Stop the camera. Keep participant files outside Git and share only aggregates.
5. Set the Python path as below. Replace the two example filenames with actual CSV paths. The script produces results/gesture_summary.json with true rows, predicted columns, agreement, per-class metrics and false activations. The experimental classifier trains only if the point data covers three people and at least two per command. Leave-one-person-out testing excludes missing landmarks. This experiment does not change the live rules.

~~~powershell
$py = "$HOME\ai-tutor\venv\Scripts\python.exe"
if (Test-Path .\venv\Scripts\python.exe) { $py = ".\venv\Scripts\python.exe" }
& $py analyse_trials.py "$HOME\Downloads\first.csv" "$HOME\Downloads\second.csv"
~~~

## Development

Use $py from the previous block. The two npm lines rebuild the app after source changes. The prebuilt demo needs no npm installation. Restart after editing the backend. Run from this folder.

~~~powershell
$env:LLM_PROVIDER = "fallback"
$env:PYTHONUTF8 = "1"
& $py -m pytest backend/tests -q
& $py evaluate.py
& $py -m backend.tests.benchmark_evaluation
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
node frontend/test-poses.mjs
node frontend/test-studio.mjs
~~~

Read results/lesson_checks.csv for 62 API checks. Original and glossary CSVs hold the first 24 questions. Original_follow_up and follow_up hold a second 24. Both sets have 18 in-scope and six negative questions. A positive counts if the correct topic is first and reaches the 0.15 threshold. The evaluation endpoint separately measures the original 14 English questions and 7 answer checks. Those are development examples. The older quiz_benchmark.json was only four attempts.

## Optional supervised local model experiment

The public site uses no cloud generative service. Google's Gemini API terms exclude products targeted to under-18s. See https://ai.google.dev/gemini-api/terms. Keep the older provider disabled in any student deployment. The original research code is retained for reproducibility.

For adult developers testing with synthetic questions, install Ollama separately, start its local service, then from the extracted root run the following in PowerShell using your prepared Python environment.

~~~powershell
ollama pull qwen2.5:3b
$env:LUMA_LOCAL_HELP = "1"
python launch_demo.py
~~~

The optional endpoint sends unmatched questions or selected passages to the local model on 127.0.0.1 port 11434. It returns short steps and a suggested visual category. Restart without LUMA_LOCAL_HELP to turn it off. No model weights are in the ZIP. Tests cover mocked responses, disabled mode, local access and malformed outputs. Live responses, accuracy and translations have not been assessed. The optional model needs educator review, moderation and privacy checks before any use by children.

## Deployment

Docker Desktop alternative from the root folder with provider set to fallback — docker compose up --build. Open http://127.0.0.1:8000/studio/. Stop with docker compose down. Docker has not been tested here. The Dockerfile builds the UI, serves FastAPI on PORT and disables uploads by default. Keep staging private behind authentication and HTTPS. The local profiles and memory-based history are shared demo data. A commercial pilot still needs user isolation, durable storage, authorized uploads, consent and deletion workflows, usage limits, monitoring, backup and recovery, independent content and accessibility reviews, verified sign material and evaluation with intended learners.

For development, edit individual studio source scripts in frontend/public/studio and run python frontend/bundle-studio.py from the project root before rebuilding the frontend. Version 9 ships the catalogue and its reader logic together to avoid stale assets.
