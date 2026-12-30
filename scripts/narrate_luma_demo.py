"""Add English narration and WebVTT captions to the 49.5-second Luma tour.
Requires edge-tts and FFmpeg. Only the lines below go to the speech service.
"""
import asyncio
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
STUDIO = ROOT / 'frontend/public/studio'
FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')
RATE = 24000
# Seconds from record_luma_demo.mjs. Keep each line inside its UI shot.
CUES = [
    (0, 'Welcome to Luma. Choose your learning path.'),
    (3.4, 'In Simplified Tutor, pick Class 10.'),
    (6.2, 'Choose Science and open Chapter 1.'),
    (9, 'Use Add chapter PDF to upload your textbook.'),
    (12.3, 'Open More sources to scan or paste text.'),
    (15.4, 'Try Simplified text.'),
    (17, 'Open Deaf Learning and choose Sign and ask.'),
    (20, 'Try hand gestures or the on-screen alphabet.'),
    (24, 'Tap Undo to correct a letter.'),
    (26, 'Type or scan your question. Select Ask Luma.'),
    (29.3, 'Follow the ISL signs.'),
    (31.3, 'In Down Syndrome Learning, pick your class,'),
    (34.6, 'then your subject and chapter.'),
    (37, 'Click Play visual lesson.'),
    (39, 'Both shows the photo and animation together.'),
    (42, 'Switch between Photo and Animation.'),
    (44.4, 'Tap a hotspot to explore each part.'),
    (46.8, 'Use these controls across classes and modes.'),
]
END = 49.5


def ffmpeg(*args):
    return subprocess.run([FFMPEG, '-loglevel', 'error', '-y', *args],
                          check=True, stdout=subprocess.PIPE).stdout


def timestamp(t):
    return f'00:00:{t:06.3f}'


async def narrate(folder):
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else STUDIO / 'guide9.mp4'
    audio = bytearray(int(END * RATE) * 2)
    captions = ['WEBVTT', '']
    for i, (start, line) in enumerate(CUES):
        end = CUES[i + 1][0] if i + 1 < len(CUES) else END
        speech = folder / f'{i}.mp3'
        for attempt in range(3):
            try:
                await edge_tts.Communicate(line, 'en-US-JennyNeural', rate='-5%').save(str(speech))
                break
            except Exception:
                if attempt == 2:
                    raise
                await asyncio.sleep(2)
        def decode(speed):
            filters = ('silenceremove=start_periods=1:start_threshold=-52dB:start_silence=0.04,'
                       'areverse,silenceremove=start_periods=1:start_threshold=-52dB:start_silence=0.06,'
                       f'areverse,atempo={speed}')
            return ffmpeg('-i', speech, '-af', filters, '-ar', str(RATE), '-ac', '1', '-f', 's16le', '-')

        pcm = decode(1)
        speed = max(1, len(pcm) / (2 * RATE * (end - start - 0.17)))
        if speed > 1:
            pcm = decode(speed)
        duration = len(pcm) / (2 * RATE)
        print(i, line, round(duration, 2), round(speed, 2), flush=True)
        if not pcm or duration > end - start:
            raise ValueError(f'Check timing of {line}')
        offset = round(start * RATE) * 2
        audio[offset:offset + len(pcm)] = pcm
        captions.extend([f'{timestamp(start)} --> {timestamp(end)} line:5%', line, ''])

    raw = folder / 'speech.pcm'
    raw.write_bytes(audio)
    target = folder / 'guide9.mp4'
    ffmpeg('-i', source, '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', raw,
           '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
           '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac',
           '-b:a', '96k', '-metadata:s:a:0', 'language=eng', '-movflags', '+faststart', target)
    vtt = folder / 'guide9.vtt'
    vtt.write_text('\n'.join(captions), encoding='utf-8')
    for dest in (STUDIO, ROOT / 'frontend/build/studio'):
        if dest.is_dir():
            for asset in (target, vtt):
                shutil.copyfile(asset, dest / asset.name)


if __name__ == '__main__':
    with TemporaryDirectory() as tmp:
        asyncio.run(narrate(Path(tmp)))
