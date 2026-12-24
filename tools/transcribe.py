"""Word-level transcript of a narration file with faster-whisper.
Writes [{"text","start","end"}, ...] JSON (the format HyperFrames captions use).

  python transcribe.py <audio.mp3> <out transcript.json> [model]
"""
import json
import sys

from faster_whisper import WhisperModel

audio, out = sys.argv[1], sys.argv[2]
model_name = sys.argv[3] if len(sys.argv) > 3 else "small.en"
model = WhisperModel(model_name, device="cpu", compute_type="int8")
segments, _ = model.transcribe(audio, word_timestamps=True, vad_filter=True, language="en")
words = []
for seg in segments:
    for w in seg.words:
        t = w.word.strip()
        if t:
            words.append({"text": t, "start": round(w.start, 2), "end": round(w.end, 2)})
with open(out, "w", encoding="utf-8") as f:
    json.dump(words, f, indent=1)
print(f"ok {len(words)} words -> {out}")
