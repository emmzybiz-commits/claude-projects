"""Clips (or stills) -> 24 fps frames, then the blocky-story finisher adds voice, captions and sound."""
import argparse, json, math, os, shutil, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("folder"); ap.add_argument("--music")
a = ap.parse_args()
D = os.path.abspath(a.folder)
st = json.load(open(os.path.join(D, "story.json"), encoding="utf-8"))
T = json.load(open(os.path.join(D, "timing.json")))["shots"]
FPS = 24
F = os.path.join(D, "frames"); shutil.rmtree(F, ignore_errors=True); os.makedirs(F)
fill = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1"
END = math.ceil(T[-1]["end"] * FPS)
first = 1
for i in range(len(st["lines"])):
    last = END if i == len(T) - 1 else int(T[i + 1]["start"] * FPS)
    n = last - first + 1
    clip = os.path.join(D, "clips", f"s{i + 1:03d}.mp4")
    still = os.path.join(D, "boards", f"s{i + 1:03d}.png")
    if os.path.exists(clip):      # hold the last frame if the clip is shorter than the line
        src, vf = ["-i", clip], f"fps={FPS},{fill},tpad=stop_mode=clone:stop_duration=30"
    elif os.path.exists(still):   # slow push on the still
        src = ["-i", still]
        vf = (f"{fill},scale=2160:3840,zoompan=z='1+0.08*on/{n}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':"
              f"d={n}:s=1080x1920:fps={FPS}")
    else:
        sys.exit(f"shot {i + 1}: no clip and no still")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *src, "-vf", vf, "-frames:v", str(n),
                    "-start_number", str(first), os.path.join(F, "f_%05d.png")], check=True)
    first = last + 1
make = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "blocky-story", "scripts", "make.py")
subprocess.run([sys.executable, "-I", make, D, *([os.path.abspath(a.music)] if a.music else [])], check=True)
