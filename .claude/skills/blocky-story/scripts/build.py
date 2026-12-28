"""Run one story: python build.py <story folder> board|render [--music file]"""
import argparse, hashlib, json, os, subprocess, sys

H = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("folder"); ap.add_argument("step", choices=["board", "render"]); ap.add_argument("--music")
a = ap.parse_args()
D = os.path.abspath(a.folder)
st = json.load(open(os.path.join(D, "story.json"), encoding="utf-8"))

def run(script, *extra):
    subprocess.run([sys.executable, "-I", os.path.join(H, script), D, *extra], check=True)

# writing checks: warnings only
L = [s["say"] for s in st["lines"]]
if "you" not in L[0].lower(): print("WARN first line does not address the viewer")
if L[-1].rstrip().endswith("?"): print("WARN ends on a question")
for i, s in enumerate(L):
    if len(s.split()) > 14: print(f"WARN line {i + 1} is over 14 words")

key = hashlib.sha1(json.dumps([st.get("voice"), st.get("speed"), L]).encode()).hexdigest()
tf = os.path.join(D, "timing.json")
if not (os.path.exists(tf) and os.path.exists(os.path.join(D, "narration.wav")) and json.load(open(tf)).get("key") == key):
    run("narrate.py", key)
if a.step == "board":
    run("engine.py", "board")
else:
    run("engine.py", "render")
    run("make.py", *([os.path.abspath(a.music)] if a.music else []))
