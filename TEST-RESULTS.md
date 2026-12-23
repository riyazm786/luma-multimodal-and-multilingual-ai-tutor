# Release verification • Windows local build

## Automated evidence

- Backend pytest completed with **85 passed in 13.85 s** on the final run. One warning concerns Starlette TestClient and httpx deprecation. The added tests include mocked credential errors, quota and model failures, timeout, invalid data, language rejection, rate limiting, excerpt refusal and isolation from the local adapter.
- The existing six frontend scripts passed. They cover stored topic agreement, device-model mocks, synthetic pose and motion examples, release and duplicate prevention, two-palm spacing, arithmetic, conversion, curriculum mapping, retrieval and 565 MP4 containers. The clip test also checks source/bundle parity and absence of YouTube links in the classroom bundle.
- npm ci installed the locked dependencies. The Python bundler and npm build completed. Browserslist gave a stale-data warning. A Windows line-ending parity failure was resolved by joining original bytes. Final live HTTP responses matched local index.html, classroom11.js, sign.mjs, gesture.mjs, math.mjs, garden11.css and style.css.
- GET /api/health returned 200. Median response time over ten warm local HTTP requests was 2.096 ms. This measures health checks only. The running offline service reported both providers disabled and returned the expected 503 on POST /api/school-help.
- Two Playwright Core scripts passed against installed headless Chrome. No uncaught page errors occurred on those paths. The first version of the dictionary click test caught a mirrored MP4 covering controls. Scoping camera styles fixed it and a real browser click opened the dictionary result.

## Browser exercises

All 15 presentation prompts and six additional questions rendered substantive local responses. The smoke script checks response presence and availability. These checks do not grade every statement.

| Exercise | Observed result |
| --- | --- |
| Photosynthesis, binary 65, pi, blue sky, deep learning, Mughal lineage, Earth formation | Prepared material or calculation. Binary 1000001 and pi approximately 3.14159 |
| Water cycle, gravity, fractions | Kannada, Tamil and Hindi script respectively |
| 25 × 14 and 2x + 5 = 15 | 350 and x = 5 |
| Trading, soap bubbles, electricity and Ohm's law | Authored educational answers |
| Computers, AI, Internet, flight, black holes, solar panels | Prepared answers |
| Short steps and sign playback | Simplified response, sentence highlighting, dictionary search and actual keyword video time advancement |
| Learning Garden | 64.02 s film, 1280 px width, progressing frames and decoded audio bytes. At 34 s the readout showed step 5. Short steps selected 0.75×. Incorrect oxygen choice prompted a diagram and a new question. Correct answer completed the lesson in two attempts. |
| Canvas | Progress, mute, pause and next exercised on photosynthesis, pi, Mughal lineage, Earth formation, water cycle, fractions, binary, solar system and magnets |
| Reader | Local OCR of the generated English sample question, Kannada answer, text extraction from a browser-generated PDF, TXT isolation from cloud, simulated camera refusal |
| Class 9 Hindi | गंगा and दो बैलों की कथा, author lookup, cleared chapter panel on switch to Class 2 |
| Providers | Three cloud-priority questions with mocked responses, cancellation, stale answer rejection, offline recovery |
| Speech and mobile | Local English voice generated approximately 1.05 s of non-silent samples. Home width fit a 390 px viewport. |

## Outstanding manual evidence

No real webcam session, microphone transcription, listening test, full-film caption audit, human ISL or translation assessment, live Ollama/Cloud answer, remote NCERT availability, Docker run, or public deployment was verified. Check these separately. Browser-generated files and simulated device failures are test fixtures. Use TEAM-HANDOVER.md to repeat checks and MODEL-EVALUATION.md for stored prediction metrics.
