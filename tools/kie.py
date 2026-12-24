"""kie.ai helper (pay-as-you-go API). Reads KIE_API_KEY from .env.kie, never prints it.

  python -I scripts/kie.py credits
  python -I scripts/kie.py gen --prompt-file p.txt --images URL1,URL2 [--model bytedance/seedance-2-mini]
                               [--duration 5] [--res 720p] [--ar 9:16] [--no-audio] [--videos URL] --out clip.mp4
  python -I scripts/kie.py wait <taskId> --out clip.mp4

Prices (Dec 2026): seedance-2-mini 720p 8.2 credits/s with image refs only (1 credit = $0.005).
With reference videos it bills a lower rate x (ref seconds + output seconds).
"""
import argparse, json, os, re, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = "https://api.kie.ai/api/v1"


def key():
    s = open(os.path.join(ROOT, ".env.kie"), encoding="utf-8-sig").read()
    m = re.search(r"KIE_API_KEY\s*=\s*(\S+)", s)
    if not m:
        sys.exit("No KIE_API_KEY line in .env.kie")
    return m.group(1).strip("\"'")


def call(path, body=None):
    req = urllib.request.Request(API + path, headers={"Authorization": "Bearer " + key(), "Content-Type": "application/json"},
                                 data=json.dumps(body).encode() if body is not None else None)
    return json.loads(urllib.request.urlopen(req, timeout=60).read().decode())


def credits():
    return call("/chat/credit")["data"]


def wait(task, out, every=15, limit=3 * 3600):
    t0 = time.time()
    while time.time() - t0 < limit:
        d = call("/jobs/recordInfo?taskId=" + task)["data"]
        st = d.get("state")
        if st == "success":
            urls = json.loads(d["resultJson"])["resultUrls"]
            urllib.request.urlretrieve(urls[0], out)
            print("done", out, "| credits left", credits())
            return out
        if st == "fail":
            sys.exit(f"failed: {d.get('failCode')} {d.get('failMsg')}")
        print(f"{int(time.time()-t0)}s {st}", flush=True)
        time.sleep(every)
    sys.exit("timed out; resume with: wait " + task)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd")
    ap.add_argument("task", nargs="?")
    ap.add_argument("--model", default="bytedance/seedance-2-mini")
    ap.add_argument("--prompt-file")
    ap.add_argument("--images", default="")
    ap.add_argument("--videos", default="")
    ap.add_argument("--duration", type=int, default=5)
    ap.add_argument("--res", default="720p")
    ap.add_argument("--ar", default="9:16")
    ap.add_argument("--no-audio", action="store_true")
    ap.add_argument("--out", default="kie_clip.mp4")
    a = ap.parse_args()
    if a.cmd == "credits":
        print(credits()); return
    if a.cmd == "wait":
        wait(a.task, a.out); return
    if a.cmd == "raw":  # raw --model X --prompt-file input.json --out y.mp4  (input.json = the model's full input object)
        r = call("/jobs/createTask", {"model": a.model, "input": json.load(open(a.prompt_file, encoding="utf-8"))})
        if r.get("code") != 200:
            sys.exit("rejected: " + json.dumps(r)[:400])
        print("task", r["data"]["taskId"], flush=True)
        wait(r["data"]["taskId"], a.out); return
    if a.cmd == "gen":
        inp = {"prompt": open(a.prompt_file, encoding="utf-8").read().strip(), "resolution": a.res,
               "aspect_ratio": a.ar, "duration": a.duration, "generate_audio": not a.no_audio}
        if a.images:
            inp["reference_image_urls"] = a.images.split(",")
        if a.videos:
            inp["reference_video_urls"] = a.videos.split(",")
        r = call("/jobs/createTask", {"model": a.model, "input": inp})
        if r.get("code") != 200:
            sys.exit("rejected: " + json.dumps(r)[:400])
        task = r["data"]["taskId"]
        print("task", task, flush=True)
        wait(task, a.out); return
    sys.exit("unknown command")


if __name__ == "__main__":
    main()
