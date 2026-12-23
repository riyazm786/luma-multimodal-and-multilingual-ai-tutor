# Luma | Multilingual and Multimodal Adaptive AI Tutor
Group 26PB73 • Presentation companion for the draft v5

[Open the live experiment](https://luma-tutor-26pb73.flutteringsnail32.chatgpt.site/?v=11#photosynthesis)

## Problem and objective • slides 3–6

A learner who misses a spoken term needs a visual route to the idea. A learner who understands each step but loses the sequence may need more control over pacing. Replaying a whole lecture makes both learners find the missing piece themselves. Our objective is to keep the science goal the same while changing the support and responding to a specific misunderstanding. A student chooses a mode and can switch without declaring a diagnosis.

## Demonstration • slide 24

1. Ask the audience how a tree gets food without going to a shop. Open Photosynthesis. Select Short steps and Play step. The film pauses after one idea. Advance to the leaf and play again.
2. Switch to Deaf Learning. Show the captions, animated process and recorded keyword. Try Replay keyword. The student can watch without audio. Turn sound on for the English narration. For translated prompts choose Hindi, Kannada or Tamil on the home page and reopen the lesson.
3. Select Quick check. The question asks which gas enters during photosynthesis. Deliberately choose Oxygen. Show how the diagram separates the gas going in from the gas coming out. Use Replay oxygen leaving to revisit just that scene.
4. The follow-up reverses the direction. Oxygen is now correct. Show the two attempts and one new explanation. Choose Practise again and answer Carbon dioxide to demonstrate the direct path.
5. Close with the distinction between a video and a tutor. A video presents the process. Luma also checks the student's interpretation, changes the explanation and asks a related question. The downloaded film works as a backup. The quiz runs in the app.

## Implementation • slides 14–20

The public lesson runs in browser JavaScript. The player uses playback time to select one of eight scenes and its matching text and keyword. Path controls change narration, speed, segmentation and reading level. The quiz compares a selected gas with the answer for the current direction. An incorrect selection triggers a diagram and a new prompt. This is a programmed teaching strategy. No language model grades this demonstration.

The standalone source includes a separate Python FastAPI service. Keep proposed architecture separate from what runs on the public site. Do not claim live Gemini generation, automatic sentence-level ISL translation or a trained adaptation model from this demonstration. The English video is pre-rendered. Translated step text and questions are separate from the recorded narration.

## Evidence and next experiment • slides 25–27

Report software tests separately from learning outcomes. Two attempts demonstrate recovery in this interaction. They cannot establish retention. With appropriate consent and accessibility review, compare the same content as film alone and with the adaptive check. Counterbalance the order using two matched topics. Measure first-try accuracy, recovery after a mistake, time to completion and performance on a fresh question later. Ask Deaf ISL educators to check the meaning and timing of every sign. Record disagreements before expanding to another topic.

## Production and attribution

The plant artwork, script, sequencing and interactive quiz were created for Luma. The film uses cropped or resized, timed and repeated isolated signs from [Bridge Connectivity Solutions, ISLV Dictionary](https://huggingface.co/datasets/bridgeconn/sign-dictionary-isl). The adapted film is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Preserve attribution. The signs support vocabulary. A full interpretation needs ISL grammar, facial expression, context and review by fluent signers.

The film is included. To regenerate from the project root on Linux use Python with Pillow, DejaVu Sans and FFmpeg with flite and libx264, then run python render_photosynthesis.py. Edit frontend/public/studio/garden11.js and garden11.css for the interaction. Run python frontend/bundle-studio.py after installing frontend dependencies, then rebuild the frontend. Keep the eight scene boundaries aligned to the video.
