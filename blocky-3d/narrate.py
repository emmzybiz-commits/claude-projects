"""Kokoro narration for a blocky story. Run: ~/kokoro/Scripts/python.exe -I narrate.py <dir> [voice] [speed]"""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = sys.argv[1]; VOICE = sys.argv[2] if len(sys.argv) > 2 else "am_michael"; SPEED = float(sys.argv[3]) if len(sys.argv) > 3 else 1.2
GAP, LEAD, TAIL = 0.28, 0.3, 1.6
M = os.environ.get("KOKORO_MODELS", os.path.expanduser("~/kokoro/models"))
k = Kokoro(os.path.join(M, "kokoro-v1.0.onnx"), os.path.join(M, "voices-v1.0.bin"))
st = json.load(open(os.path.join(D, "story.json"), encoding="utf-8"))
t, parts, timing = LEAD, [np.zeros(int(24000 * LEAD), np.float32)], []
for line in st["lines"]:
    a, sr = k.create(line, voice=VOICE, speed=SPEED, lang="en-us")
    d = len(a) / 24000
    timing.append({"start": round(t, 3), "end": round(t + d + GAP, 3), "text": line})
    parts += [a.astype(np.float32), np.zeros(int(24000 * GAP), np.float32)]; t += d + GAP
timing[-1]["end"] = round(t + TAIL, 3)
audio = np.concatenate(parts + [np.zeros(int(24000 * TAIL), np.float32)])
sf.write(os.path.join(D, "narration.wav"), audio, 24000)
json.dump({"voice": VOICE, "speed": SPEED, "duration": round(len(audio) / 24000, 2), "shots": timing}, open(os.path.join(D, "timing.json"), "w"), indent=1)
print("duration", round(len(audio) / 24000, 2))
