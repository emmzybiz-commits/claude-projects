"""Kokoro narration, one clip per line, with line and word timings."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D, KEY = sys.argv[1], sys.argv[2]
st = json.load(open(os.path.join(D, "story.json"), encoding="utf-8"))
M = os.environ.get("KOKORO_MODELS", os.path.expanduser("~/kokoro/models"))
k = Kokoro(os.path.join(M, "kokoro-v1.0.onnx"), os.path.join(M, "voices-v1.0.bin"))
SR, GAP, LEAD, TAIL = 24000, 0.18, 0.1, 0.9
t, parts, shots, words = LEAD, [np.zeros(int(SR * LEAD), np.float32)], [], []
for line in st["lines"]:
    a, sr = k.create(line["say"], voice=st.get("voice", "am_michael"), speed=st.get("speed", 1.15), lang="en-us")
    d = len(a) / SR
    shots.append({"start": round(t, 3), "end": round(t + d + GAP, 3)})
    # word times: share the voiced part of the clip by word length, pauses after punctuation
    loud = np.flatnonzero(np.abs(a) > 0.01)
    v0, v1 = (loud[0] / SR, loud[-1] / SR) if len(loud) else (0, d)
    W = line["say"].split()
    weight = [len(w) + 1 + (4 if w[-1] in ",;:.!?" and i < len(W) - 1 else 0) for i, w in enumerate(W)]
    c = 0
    for w, g in zip(W, weight):
        words.append({"text": w, "line": len(shots) - 1, "start": round(t + v0 + (v1 - v0) * c / sum(weight), 3),
                      "end": round(t + v0 + (v1 - v0) * (c + g) / sum(weight), 3)})
        c += g
    parts += [a.astype(np.float32), np.zeros(int(SR * GAP), np.float32)]; t += d + GAP
shots[-1]["end"] = round(t + TAIL, 3)
sf.write(os.path.join(D, "narration.wav"), np.concatenate(parts + [np.zeros(int(SR * TAIL), np.float32)]), SR)
json.dump({"key": KEY, "shots": shots}, open(os.path.join(D, "timing.json"), "w"), indent=1)
json.dump(words, open(os.path.join(D, "words.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("narration", round(shots[-1]["end"], 1), "s")
