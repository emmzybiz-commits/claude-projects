"""Finish the blocky short: frames + narration + clicks + bed + 1-2 word captions -> final mp4.
Run: python -I make.py
"""
import json, os, subprocess, wave
import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
FPS, SR = 24, 48000
T = json.load(open(os.path.join(D, "timing.json")))["shots"]
W = json.load(open(os.path.join(D, "words.json"), encoding="utf-8"))
END = int(np.ceil(T[-1]["end"] * FPS)); DUR = END / FPS

def shot_frames(i):
    f0 = 1 if i == 0 else int(T[i]["start"] * FPS) + 1
    f1 = END if i == len(T) - 1 else int(T[i + 1]["start"] * FPS)
    return f0, f1
def click_frame(i):
    return int((T[i]["end"] - 0.28 - 0.3) * FPS)

# ---------- sound effects ----------
n = int(DUR * SR) + SR
sfx = np.zeros(n, np.float32)
rng = np.random.default_rng(3)
def click(t, g=0.5):
    L = int(0.06 * SR); x = np.arange(L) / SR
    s = (np.sin(2 * np.pi * 1800 * x) * np.exp(-x * 90) + rng.normal(0, 1, L) * np.exp(-x * 160) * 0.6) * g
    a = int(t * SR); sfx[a:a + L] += s[: len(sfx) - a]
def powerdown(t, length=2.2, g=0.35):
    L = int(length * SR); x = np.arange(L) / SR
    f = 120 * np.exp(-x * 1.2) + 30
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 1.6) * g
    a = int(t * SR); sfx[a:a + L] += s[: len(sfx) - a]

f0, f1 = shot_frames(0); click((f0 + int((f1 - f0) * 0.72)) / FPS, 0.35)
click(click_frame(6) / FPS); click(click_frame(7) / FPS)
f0, _ = shot_frames(8)
for j in range(6):
    click((f0 + 2 + j * 3) / FPS, 0.25)
f0, f1 = shot_frames(12)
powerdown(f0 / FPS + 0.1, length=(f1 - f0) / FPS * 0.9)
for j in range(10):
    click(f0 / FPS + 0.15 + j * (f1 - f0) / FPS * 0.075, 0.15)
with wave.open(os.path.join(D, "sfx.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(sfx, -1, 1) * 32767).astype(np.int16).tobytes())

# ---------- captions (1-2 words, centre) ----------
HOT = {"except", "me", "click", "liar", "dark", "out", "lie", "lies", "finally", "ever"}
FIX = {"mom": "mum"}
def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"
groups, cur = [], []
for k, w in enumerate(W):
    txt = w["text"].strip()
    cur.append(dict(w, text=txt))
    word = txt.strip(".,?!\"'").lower()
    end_sent = txt[-1:] in ".?!,"
    short = len(cur) == 1 and len(word) <= 4 and not end_sent
    if not short or len(cur) == 2:
        groups.append(cur); cur = []
if cur:
    groups.append(cur)
ev = []
for g_i, g in enumerate(groups):
    st = g[0]["start"]; en = groups[g_i + 1][0]["start"] if g_i + 1 < len(groups) else g[-1]["end"] + 0.5
    en = min(en, g[-1]["end"] + 0.6)
    parts = []
    for w in g:
        raw = w["text"].strip(".,?!\"'"); low = raw.lower()
        raw = FIX.get(low, raw)
        col = r"{\c&H00E0FF&}" if low in HOT else r"{\c&HFFFFFF&}"
        parts.append(col + raw.upper())
    ev.append(f"Dialogue: 0,{ts(st)},{ts(en)},Cap,,0,0,0,,{{\\fscx80\\fscy80\\t(0,90,\\fscx100\\fscy100)}}" + " ".join(parts))
ass = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Arial Black,108,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,9,4,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n"
open(os.path.join(D, "captions.ass"), "w", encoding="utf-8").write(ass)

# ---------- grade: darken as the town goes out ----------
a13, b13 = shot_frames(12); a14, _ = shot_frames(13)
t1, t2, t3 = a13 / FPS + 0.3, (a13 + (b13 - a13) * 0.8) / FPS, a14 / FPS
bright = f"if(lt(t,{t1:.2f}),0,if(lt(t,{t2:.2f}),-0.15*(t-{t1:.2f})/({t2:.2f}-{t1:.2f}),if(lt(t,{t3:.2f}),-0.15,-0.08)))"
vf = (f"scale=1080:1920:flags=lanczos,eq=saturation=1.2:contrast=1.08:eval=frame:brightness='{bright}',"
      f"subtitles=captions.ass")
bed = os.path.join(D, "..", "..", "music_bed.wav")
out = os.path.join(D, "In This Town - Every lie turns off a streetlight.mp4")
cmd = ["ffmpeg", "-y", "-v", "error", "-framerate", str(FPS), "-i", "frames/f_%04d.png",
       "-i", "narration.wav", "-i", "sfx.wav", "-stream_loop", "-1", "-i", bed,
       "-filter_complex",
       f"[0:v]{vf}[v];[1:a]aresample={SR},volume=1.0[n];[2:a]volume=0.9[s];"
       f"[3:a]aresample={SR},volume=0.16,afade=t=in:d=1.5,afade=t=out:st={DUR-2:.2f}:d=2[b];"
       f"[n][s][b]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]",
       "-map", "[v]", "-map", "[a]", "-t", f"{DUR:.3f}", "-c:v", "libx264", "-crf", "19", "-preset", "medium",
       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True, cwd=D)
print("OK", out, round(DUR, 2), "s,", len(groups), "caption groups")
