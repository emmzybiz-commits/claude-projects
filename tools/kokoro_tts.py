"""Free, local text-to-speech with Kokoro (Apache-2.0, OK for monetised use).

Usage:
  python -I kokoro_tts.py <script.txt> <out.mp3|out.wav> [voice] [speed]

voice: af_heart (default), af_bella, af_nicole, af_sarah, bf_emma, bf_isabella ...
speed: 1.0 normal, 0.9 slower, 1.1 faster
Lines in [square brackets] (ElevenLabs audio tags) are stripped.
"""
import re, subprocess, sys, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

MODELS = os.environ.get("KOKORO_MODELS", os.path.expanduser("~/kokoro/models"))

def main():
    src, out = sys.argv[1], sys.argv[2]
    voice = sys.argv[3] if len(sys.argv) > 3 else "af_heart"
    speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
    text = open(src, encoding="utf-8").read()
    text = re.sub(r"\[[^\]]*\]", "", text)
    lang = "en-gb" if voice.startswith("b") else "en-us"
    k = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
    parts, sr = [], 24000
    for para in [p.strip() for p in text.split("\n") if p.strip()]:
        audio, sr = k.create(para, voice=voice, speed=speed, lang=lang)
        parts += [audio, np.zeros(int(sr * 0.35), dtype=audio.dtype)]
    audio = np.concatenate(parts)
    wav = out if out.lower().endswith(".wav") else out[:-4] + ".tmp.wav"
    sf.write(wav, audio, sr)
    if wav != out:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-b:a", "192k", out], check=True)
        os.remove(wav)
    print(f"{out}  {len(audio)/sr:.1f}s  voice={voice}")

if __name__ == "__main__":
    main()
