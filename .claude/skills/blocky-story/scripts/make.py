"""Frames + narration + sound + captions -> final mp4."""
import json, os, subprocess, sys, wave
import numpy as np

D = sys.argv[1]; MUSIC = sys.argv[2] if len(sys.argv) > 2 else None
FPS, SR = 24, 48000
ST = json.load(open(os.path.join(D, "story.json"), encoding="utf-8"))
T = json.load(open(os.path.join(D, "timing.json")))["shots"]
W = json.load(open(os.path.join(D, "words.json"), encoding="utf-8"))
DUR = int(np.ceil(T[-1]["end"] * FPS)) / FPS
n = int(DUR * SR) + SR
rng = np.random.default_rng(3)

def save(name, x):
    with wave.open(os.path.join(D, name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

def add(buf, t, s):
    a = int(t * SR); buf[a:a + len(s)] += s[: max(0, len(buf) - a)]

sfx = np.zeros(n, np.float32)
for i, shot in enumerate(ST["lines"]):
    t = T[i]["start"]
    x = np.arange(int(.22 * SR)) / SR                                   # soft whoosh on each cut
    if i: add(sfx, max(0, t - .1), np.convolve(rng.normal(0, 1, len(x)), np.ones(24) / 24, "same") * np.sin(np.pi * x / .22) * .12)
    if shot.get("fx") in ("shake", "flash"):
        x = np.arange(int(.6 * SR)) / SR; add(sfx, t, np.sin(2 * np.pi * 60 * x) * np.exp(-x * 7) * .55)
    if shot.get("fx") == "dark":
        x = np.arange(int(1.4 * SR)) / SR; f = 130 * np.exp(-x * 1.4) + 30
        add(sfx, (t + T[i]["end"]) / 2, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 2) * .4)
save("sfx.wav", sfx)

if not MUSIC:                                                            # plain synthesized chord bed
    bed = np.zeros(n, np.float32)
    for k, start in enumerate(np.arange(0, DUR, 4.0)):
        x = np.arange(int(4.4 * SR)) / SR
        chord = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 207.7, 246.9)][k % 4]
        add(bed, start, sum(np.sin(2 * np.pi * f * x) for f in chord) * np.minimum(1, x / .8) * np.minimum(1, (4.4 - x) / .8) * .2)
    save("bed.wav", bed); MUSIC = os.path.join(D, "bed.wav")

def ts(t):
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"

clean = lambda s: s.strip(".,?!;:\"'").lower()
groups, cur = [], []
for i, w in enumerate(W):
    cur.append(w)
    last = i == len(W) - 1 or W[i + 1]["line"] != w["line"] or w["text"][-1] in ".,?!;:"
    if last or len(cur) == 2 or len(clean(w["text"])) > 4:
        groups.append(cur); cur = []
ev = []
for gi, g in enumerate(groups):
    end = groups[gi + 1][0]["start"] if gi + 1 < len(groups) else g[-1]["end"] + .5
    hot = {h.lower() for h in ST["lines"][g[0]["line"]].get("hot", [])}
    text = " ".join((r"{\c&H00E0FF&}" if clean(w["text"]) in hot else r"{\c&HFFFFFF&}")
                    + w["text"].strip(".,;:\"").replace("{", "").replace("}", "").upper() for w in g)
    ev.append(f"Dialogue: 0,{ts(g[0]['start'])},{ts(min(end, g[-1]['end'] + .6))},Cap,,0,0,0,,{{\\fscx80\\fscy80\\t(0,90,\\fscx100\\fscy100)}}{text}")
open(os.path.join(D, "captions.ass"), "w", encoding="utf-8").write("""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Arial Black,100,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,9,4,2,60,60,520,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n")

out = ST["id"] + ".mp4"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(FPS), "-i", "frames/f_%05d.png",
    "-i", "narration.wav", "-i", "sfx.wav", "-stream_loop", "-1", "-i", MUSIC, "-filter_complex",
    f"[0:v]scale=1080:1920:flags=lanczos,eq=saturation=1.15:contrast=1.05,subtitles=captions.ass[v];"
    f"[1:a]aresample={SR}[n];[3:a]aresample={SR},volume=0.14,afade=t=out:st={max(0, DUR - 1.5):.2f}:d=1.5[b];"
    f"[n][2:a][b]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]",
    "-map", "[v]", "-map", "[a]", "-t", f"{DUR:.3f}", "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True, cwd=D)
print("OK", os.path.join(D, out), round(DUR, 1), "s")
