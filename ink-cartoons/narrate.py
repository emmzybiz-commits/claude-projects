"""Kokoro narration. Run: ~/kokoro/Scripts/python.exe -I narrate.py <dir> [voice] [speed] [k/n]
Each line is cached in <dir>/lines, so only changed lines are spoken again. k/n = only fill the cache for every n-th line (run several at once), then run without it."""
import hashlib, json, os, sys
import numpy as np, soundfile as sf
D = sys.argv[1]; VOICE = sys.argv[2] if len(sys.argv) > 2 else "am_michael"; SPEED = float(sys.argv[3]) if len(sys.argv) > 3 else .95
part = [int(v) for v in sys.argv[4].split("/")] if len(sys.argv) > 4 else None
LEAD, TAIL = 0.05, 1.5
M = os.environ.get("KOKORO_MODELS", os.path.expanduser("~/kokoro/models")); os.makedirs(os.path.join(D, "lines"), exist_ok=True); K = None
def speak(t):
    global K
    f = os.path.join(D, "lines", hashlib.md5(f"{VOICE}{SPEED}{t}".encode()).hexdigest()[:12] + ".npy")
    if not os.path.exists(f):
        if K is None:
            from kokoro_onnx import Kokoro
            K = Kokoro(os.path.join(M, "kokoro-v1.0.onnx"), os.path.join(M, "voices-v1.0.bin"))
        np.save(f, K.create(t, voice=VOICE, speed=SPEED, lang="en-us")[0].astype(np.float32))
    return np.load(f)
lines = [(l["t"], l["gap"]) if isinstance(l, dict) else (l, .16) for l in json.load(open(os.path.join(D, "story.json"), encoding="utf-8"))["lines"]]
if part:
    for t, _ in lines[part[0]::part[1]]: speak(t)
    sys.exit()
t, parts, timing = LEAD, [np.zeros(int(24000 * LEAD), np.float32)], []
for line, gap in lines:
    a = speak(line); d = len(a) / 24000
    timing.append({"start": round(t, 3), "end": round(t + d + gap, 3), "text": line})
    parts += [a, np.zeros(int(24000 * gap), np.float32)]; t += d + gap
timing[-1]["end"] = round(t + TAIL, 3)
audio = np.concatenate(parts + [np.zeros(int(24000 * TAIL), np.float32)])
sf.write(os.path.join(D, "narration.wav"), audio, 24000)
json.dump({"voice": VOICE, "speed": SPEED, "duration": round(len(audio) / 24000, 2), "shots": timing}, open(os.path.join(D, "timing.json"), "w"), indent=1)
print("duration", round(len(audio) / 24000, 2))
