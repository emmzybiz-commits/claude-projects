"""Write <id>.storyboarder (+ images/) from story.json, timing.json and boards/s###.png."""
import json, os, shutil, sys

D = sys.argv[1]
st = json.load(open(os.path.join(D, "story.json"), encoding="utf-8"))
T = json.load(open(os.path.join(D, "timing.json")))["shots"]
os.makedirs(os.path.join(D, "images"), exist_ok=True)
boards, start, scene = [], 0, None
for i, (line, t) in enumerate(zip(st["lines"], T)):
    uid = f"S{i + 1:04d}"
    name = f"board-{i + 1}-{uid}.png"
    src = os.path.join(D, "boards", f"s{i + 1:03d}.png")
    if not os.path.exists(src):
        sys.exit(f"missing {src}")
    shutil.copy(src, os.path.join(D, "images", name))
    end = int(t["end"] * 1000)
    boards.append({"uid": uid, "url": name, "newShot": line["scene"] != scene, "number": i + 1,
                   "time": start, "duration": end - start, "dialogue": line["say"],
                   "action": line.get("action", ""), "notes": line.get("cam", ""), "layers": {}})
    start, scene = end, line["scene"]
out = os.path.join(D, st["id"] + ".storyboarder")
json.dump({"version": "1.6.0", "aspectRatio": 0.5625, "fps": 24, "defaultBoardTiming": 2000, "boards": boards},
          open(out, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
print("OK", out, len(boards), "boards")
