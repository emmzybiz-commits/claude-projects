"""Build and render the blocky scenes from story.json. Usage: engine.py <folder> board|render"""
import bpy, bmesh, json, math, os, random, shutil, sys, textwrap
from mathutils import Vector

D, MODE = sys.argv[1], sys.argv[2]
ST = json.load(open(os.path.join(D, "story.json"), encoding="utf-8"))
T = json.load(open(os.path.join(D, "timing.json")))["shots"]
FPS = 24
random.seed(ST.get("seed", 7))
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
scn.render.fps = FPS
END = int(math.ceil(T[-1]["end"] * FPS))
scn.frame_start, scn.frame_end = 1, END
Z = Vector((0, 0, 1))

COL = dict(red=(.9, .12, .12), blue=(.2, .45, .9), green=(.3, .7, .35), yellow=(.96, .82, .25), orange=(.95, .5, .12),
           purple=(.55, .3, .8), pink=(.95, .5, .68), teal=(.15, .7, .75), white=(.95, .95, .93), black=(.06, .06, .07),
           grey=(.35, .35, .38), brown=(.35, .22, .12), navy=(.12, .15, .35), gold=(1, .76, .15))
SKIN = [(.32, .18, .1), (.45, .28, .17), (.58, .38, .23), (.72, .52, .36)]
TIMES = {"day": (1.0, (.45, .68, .95)), "dusk": (.9, (.55, .26, .28)), "night": (.6, (.02, .03, .09))}

def paint(o, rgb):
    o.color = (*rgb, 1); return o

_MESH = {}
def _unit():
    if "c" not in _MESH:
        me = bpy.data.meshes.new("cube"); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
        bm.to_mesh(me); bm.free(); _MESH["c"] = me
    return _MESH["c"]

def empty(loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new("e", None); scn.collection.objects.link(e); e.location = loc
    if parent: e.parent = parent
    return e

MADE = []
def box(loc, size, rgb, parent=None, rz=0):
    o = bpy.data.objects.new("b", _unit()); scn.collection.objects.link(o)
    o.location, o.scale, o.rotation_euler = loc, size, (0, 0, rz)
    if parent: o.parent = parent
    MADE.append(o)
    return paint(o, COL[rgb] if isinstance(rgb, str) else rgb)

def show_only(objs, f0, f1):
    for o in objs:
        for f, vis in ((1, False), (f0, True), (f1 + 1, False)):
            o.hide_render = not vis; o.keyframe_insert("hide_render", frame=f)

# ---------------- places (each far from the others) ----------------
ORIGIN = {p: Vector((i * 300, 0, 0)) for i, p in enumerate(["street", "square", "bakery", "school", "home", "room"])}
HCOL = [(.95, .45, .4), (.4, .65, .95), (.98, .85, .35), (.55, .85, .5), (.85, .55, .9), (.95, .65, .35)]

def house(o, x, y, face, h=6, c=None, sign=None):
    c = c or random.choice(HCOL)
    box(o + Vector((x, y, h / 2)), (6, 7, h), c)
    box(o + Vector((x, y, h + .4)), (6.6, 7.6, .8), random.choice([(.75, .2, .2), (.2, .3, .6), (.3, .3, .32)]))
    fx = x + face * 3.06
    for wy in (-2.1, 2.1):
        for wz in (1.7, 4.2):
            box(o + Vector((fx, y + wy, wz)), (.12, 1.3, 1.1), (1, .84, .45))
    box(o + Vector((fx, y, 1.1)), (.14, 1.4, 2.2), (.45, .25, .12))
    if sign: box(o + Vector((fx + .1 * face, y, h - .7)), (.15, 5, 1.0), sign)

def tree(o, x, y):
    box(o + Vector((x, y, 1.2)), (.6, .6, 2.4), (.45, .28, .15)); box(o + Vector((x, y, 3.3)), (2.6, 2.6, 2.4), (.2, .55, .25))

def build_place(p):
    o = ORIGIN[p]
    if p == "room":
        box(o + Vector((0, 0, -.05)), (12, 14, .1), (.6, .42, .26))
        box(o + Vector((0, 5, 3)), (12, .3, 6), (.55, .72, .82))
        for x in (-6, 6): box(o + Vector((x, 0, 3)), (.3, 14, 6), (.5, .66, .76))
        box(o + Vector((-3, 4.8, 3.2)), (2.4, .1, 2), (1, .84, .45))
        box(o + Vector((3.3, 3.8, .5)), (2.8, 2, 1), (.25, .4, .8)); box(o + Vector((3.3, 4.5, 1.15)), (2.4, .7, .3), "white")
        return
    box(o + Vector((0, 0, -.1)), (200, 200, .1), (.28, .5, .25))
    if p == "square":
        box(o, (26, 22, .06), (.75, .72, .65))
        box(o + Vector((0, 16, 7)), (4, 4, 14), (.8, .75, .65)); box(o + Vector((0, 16, 14.8)), (5, 5, 1.6), (.75, .2, .2))
        box(o + Vector((0, 13.9, 11)), (2.2, .1, 2.2), "white")
        for x in (-17, 17):
            for y in (-6, 3, 12): house(o, x, y, -1 if x > 0 else 1)
        return
    box(o, (9, 90, .06), (.32, .32, .36))
    for y in range(-42, 42, 6): box(o + Vector((0, y, .04)), (.25, 2.5, .02), (.95, .9, .5))
    feature = {"bakery": ((.95, .65, .35), (.9, .2, .2)), "school": ((.98, .85, .35), (.2, .4, .8)), "home": ((.4, .65, .95), (.45, .25, .12))}
    if p in feature:                                   # shop/school/home front facing the camera, behind the actors
        wall, trim = feature[p]
        box(o + Vector((0, 7, 2.5)), (10, 2, 5), wall); box(o + Vector((0, 7, 5.3)), (10.6, 2.6, .6), (.3, .3, .32))
        box(o + Vector((0, 5.8, 3.0)), (7, .7, .35), trim)
        box(o + Vector((2.6, 5.95, 1.7)), (2.2, .1, 1.7), (1, .84, .45)); box(o + Vector((-2.6, 5.95, 1.1)), (1.4, .1, 2.2), (.45, .25, .12))
        if p == "bakery":
            for x in (1.9, 2.6, 3.3): box(o + Vector((x, 5.85, 1.2)), (.55, .2, .3), (.75, .45, .18))
        box(o + Vector((0, 5.95, 4.2)), (5, .1, .8), "white")
    for sx in (-1, 1):
        for y in range(-36, 40, 9):
            house(o, sx * 10.5, y, -sx)
        for y in range(-30, 40, 18):
            box(o + Vector((sx * 5.2, y + 4.5, 2.5)), (.2, .2, 5), (.25, .25, .28))
            box(o + Vector((sx * 5.2, y + 4.5, 5.1)), (.6, .6, .35), (1, .9, .55))
    for x in range(-12, 13, 6): tree(o, x, 45)

# ---------------- people ----------------
def person(spec, mood, loc, yaw, hold=None, shadow=False):
    """Block figure about 2.2 tall at size 1, facing -Y."""
    start = len(MADE)
    c = lambda name: (.03, .03, .05) if shadow else (COL[name] if isinstance(name, str) else name)
    skin = c(SKIN[spec.get("skin", 1)]); shirt = c(spec.get("shirt", "blue")); pants = c(spec.get("pants", "navy"))
    s = spec.get("size", 1.0)
    root = empty(loc); root.rotation_euler = (0, 0, yaw); root.scale = (s, s, s)
    box((0, 0, 1.25), (.9, .45, .85), shirt, root)
    head = empty((0, 0, 1.68), root)
    box((0, 0, .34), (.68, .66, .66), skin, head)
    box((0, .04, .70), (.72, .72, .1), c((.08, .06, .05)), head)
    ink = (1, 1, 1) if shadow else (.02, .02, .02)
    big = 1.7 if mood == "shock" else 1
    for sx in (-1, 1):
        box((sx * .15, -.34, .40), (.09 * big, .03, .12 * big), ink, head)
        tilt = {"sad": -.35, "angry": .42}.get(mood, 0) * sx
        lift = .60 if mood == "shock" else .53
        brow = box((sx * .16, -.345, lift), (.2, .025, .045), ink, head); brow.rotation_euler = (0, -tilt, 0)
    if mood == "shock":
        box((0, -.34, .16), (.17, .03, .2), ink, head)
    else:
        box((0, -.34, .17), (.26, .03, .055), ink, head)
        bend = {"happy": 1, "sad": -1, "angry": -1}.get(mood, 0)
        if bend:
            for sx in (-1, 1): box((sx * .16, -.34, .17 + .055 * bend), (.075, .03, .075), ink, head)
    hat = spec.get("hat", "none")
    if hat == "top": box((0, 0, .77), (.9, .9, .07), c("black"), head); box((0, 0, 1.05), (.55, .55, .55), c("black"), head)
    elif hat == "chef": box((0, 0, .98), (.55, .55, .48), c("white"), head)
    elif hat == "cap": box((0, 0, .80), (.76, .76, .18), shirt, head); box((0, -.48, .74), (.5, .3, .06), shirt, head)
    elif hat == "scarf": box((0, .08, .68), (.78, .72, .26), c("pink"), head); box((0, .36, .35), (.76, .14, .6), c("pink"), head)
    elif hat == "crown":
        box((0, 0, .79), (.6, .6, .14), c("gold"), head)
        for dx in (-.22, 0, .22): box((dx, -.25, .94), (.12, .1, .18), c("gold"), head)
    elif hat == "spiky":
        for dx in (-.2, 0, .2): box((dx, 0, .88), (.16, .16, .3), c("yellow"), head)
    limbs = {}
    for nm, x, z, size, col in (("armL", -.6, 1.66, (.28, .32, .8), shirt), ("armR", .6, 1.66, (.28, .32, .8), shirt),
                                ("legL", -.22, .83, (.42, .42, .82), pants), ("legR", .22, .83, (.42, .42, .82), pants)):
        piv = empty((x, 0, z), root)
        box((0, 0, -size[2] / 2), size, col, piv)
        if nm.startswith("arm"): box((0, 0, -size[2] - .07), (.26, .3, .15), skin, piv)
        limbs[nm] = piv
    if hold:
        h = limbs["armR"]
        if hold == "key":
            for p, sz in (((0, -.3, -1.0), (.1, .5, .1)), ((0, -.6, -1.0), (.1, .22, .3)), ((0, -.12, -1.12), (.08, .1, .18))):
                box(p, sz, c("gold"), h)
        else:
            size, col = {"box": ((.5, .5, .5), c("brown")), "paper": ((.6, .05, .45), c("white")),
                         "loaf": ((.55, .3, .28), c((.85, .55, .25)))}[hold]
            box((0, -.3, -.9), size, col, h)
    return {"root": root, "head": head, "limbs": limbs, "parts": MADE[start:]}

def animate(p, do, f0, f1, start, end, k):
    L, root = p["limbs"], p["root"]
    n = max(1, f1 - f0)
    for f in range(f0, f1 + 1, 2):
        t = f / FPS + k; u = (f - f0) / n
        arms, legs, z = [0.0, 0.0], 0.0, 0.0
        sway = [math.sin(t * 2.0) * .06, math.sin(t * 1.4) * .14]
        if do in ("walk", "run"):
            sp = 13 if do == "run" else 8
            legs = math.sin(t * sp) * (.9 if do == "run" else .6); arms = [-legs, legs]; z = abs(math.sin(t * sp)) * .08
        elif do == "talk": arms = [math.sin(t * 5) * .15, -.5 + math.sin(t * 7) * .4]; sway[0] += math.sin(t * 9) * .05
        elif do == "point": arms[1] = -1.55 + math.sin(t * 4) * .05
        elif do == "wave": arms[1] = -2.7
        elif do == "cheer": arms = [-2.8, -2.8]; z = abs(math.sin(t * 8)) * .2
        elif do == "jump": z = abs(math.sin(t * 6)) * .5; arms = [-1.2, -1.2]
        else: arms = [math.sin(t * 2.2) * .12, -math.sin(t * 2.2) * .12]
        root.location = start.lerp(end, u) + Z * z; root.keyframe_insert("location", frame=f)
        p["head"].rotation_euler = (sway[0], 0, sway[1]); p["head"].keyframe_insert("rotation_euler", frame=f)
        for i, nm in enumerate(("armL", "armR")):
            roll = math.sin(t * 10) * .35 if do == "wave" and i == 1 else 0
            L[nm].rotation_euler = (arms[i], roll, 0); L[nm].keyframe_insert("rotation_euler", frame=f)
        for nm, sg in (("legL", 1), ("legR", -1)):
            L[nm].rotation_euler = (legs * sg, 0, 0); L[nm].keyframe_insert("rotation_euler", frame=f)

# ---------------- camera ----------------
cd = bpy.data.cameras.new("Cam"); cd.clip_end = 2000
cam = bpy.data.objects.new("Camera", cd); scn.collection.objects.link(cam); scn.camera = cam
cam.rotation_mode = "QUATERNION"
#        distance, camera height, target height, lens
CAMS = {"wide": (12.5, 6, 1.3, 32), "medium": (7.2, 2.3, 1.45, 35), "close": (3.6, 2.0, 1.9, 55),
        "low": (6.5, .55, 1.55, 30), "top": (7, 9, .8, 35)}

def camera(shot, f0, f1, tgt_xy, height, span):
    dist, ch, th, lens = CAMS[shot.get("cam", "medium")]
    if shot.get("cam", "medium") in ("medium", "low"): dist = max(dist, span * 2.6 + 3.5)
    move = shot.get("move", "push"); prevq = None
    for f in range(f0, f1 + 1):
        u = (f - f0) / max(1, f1 - f0); e = u * .5 + u * u * (3 - 2 * u) * .5
        d, ang, side, rise = dist, 0.0, 0.0, 0.0
        if move == "push": d = dist * (1.08 - .2 * e)
        elif move == "pull": d = dist * (.88 + .22 * e)
        elif move == "orbit": ang = -.3 + .6 * e
        elif move == "pan": side = -.9 + 1.8 * e
        elif move == "rise": rise = -ch * .45 + ch * .7 * e
        tgt = Vector((tgt_xy.x + side * .6, tgt_xy.y, th * height))
        loc = Vector((tgt_xy.x + math.sin(ang) * d + side, tgt_xy.y - math.cos(ang) * d, ch * height + rise))
        if shot.get("fx") == "shake" and u < .5:
            a = .12 * (1 - u * 2); loc += Vector((math.sin(f * 2.9) * a, 0, math.cos(f * 3.7) * a))
        q = (tgt - loc).to_track_quat("-Z", "Y")
        if prevq: q.make_compatible(prevq)
        prevq = q
        cam.location = loc; cam.rotation_quaternion = q; cd.lens = lens
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_quaternion", frame=f)
        cd.keyframe_insert("lens", frame=f)

# ---------------- shots ----------------
CAST = ST["cast"]
BOUNDS, built = [], set()
for i, shot in enumerate(ST["lines"]):
    f0 = 1 if i == 0 else int(T[i]["start"] * FPS) + 1
    f1 = END if i == len(T) - 1 else int(T[i + 1]["start"] * FPS)
    BOUNDS.append((f0, f1))
    place = shot.get("place", "street"); o = ORIGIN[place]
    if place not in built: build_place(place); built.add(place)
    who = shot.get("who", [])
    at = {a["id"]: o + Vector((*a.get("at", [0, 0]), .03)) for a in who}
    parts, framed, height = [], None, 1.0
    for j, a in enumerate(who):
        like = a.get("like"); spec = CAST[like or a["id"]]
        start = at[a["id"]]; end = o + Vector((*a["to"], .03)) if "to" in a else start
        face = a.get("face", "cam")
        if "to" in a: dv = end - start
        elif face in at and face != a["id"]: dv = at[face] - start
        else: dv = Vector((0, -1, 0))
        yaw = math.atan2(dv.x, -dv.y)
        if "to" not in a and face != "cam": yaw *= .65          # keep faces readable
        p = person(spec, a.get("mood", "neutral"), start, yaw, a.get("hold"), shadow=bool(like))
        animate(p, a.get("do", "idle"), f0, f1, start, end, j * 1.3)
        parts += p["parts"]
        if a["id"] == shot.get("look"): framed, height = (start + end) / 2, spec.get("size", 1.0)
    crowd = shot.get("crowd")
    if crowd:
        base_y = max([v.y for v in at.values()], default=o.y) + 2.2
        cols = 5
        for n in range(crowd.get("n", 8)):
            spec = {"shirt": random.choice(["blue", "yellow", "green", "purple", "teal", "pink", "grey"]),
                    "skin": random.randrange(4), "size": random.choice((1, .95, .82))}
            loc = Vector((o.x + (n % cols - 2) * 1.6 + random.uniform(-.3, .3), base_y + n // cols * 1.6, .03))
            p = person(spec, crowd.get("mood", "neutral"), loc, random.uniform(-.2, .2))
            animate(p, crowd.get("do", "idle"), f0, f1, loc, loc, n * .7); parts += p["parts"]
    show_only(parts, f0, f1)
    mids = [(at[a["id"]] + (o + Vector((*a["to"], .03)) if "to" in a else at[a["id"]])) / 2 for a in who]
    if framed is None:
        framed = sum(mids, Vector()) / len(mids) if mids else o.copy()
        if mids: height = sum(CAST[a.get("like") or a["id"]].get("size", 1.0) for a in who) / len(who)
    span = 0 if shot.get("look") else (max((m.x for m in mids), default=0) - min((m.x for m in mids), default=0))
    camera(shot, f0, f1, framed, height, span)

# ---------------- render ----------------
r = scn.render
r.engine = "BLENDER_WORKBENCH"
scn.view_settings.view_transform = "Standard"
r.resolution_x, r.resolution_y = 720, 1280
r.image_settings.file_format = "PNG"
sh = scn.display.shading
sh.light, sh.color_type = "STUDIO", "OBJECT"
sh.show_shadows, sh.shadow_intensity = True, .4
sh.show_cavity = True
scn.display.render_aa = "8"
world = bpy.data.worlds.new("Sky"); scn.world = world

def frame(f, i, path, lit=True):
    shot = ST["lines"][i]; f0, f1 = BOUNDS[i]
    level, sky = TIMES[shot.get("time", ST.get("time", "day"))]
    if shot.get("fx") == "dark" and lit and f > (f0 + f1) / 2: level *= .65
    if shot.get("fx") == "flash" and f < f0 + 3: level = 2.2
    world.color = sky
    scn.view_settings.exposure = math.log2(level)
    scn.frame_set(f); r.filepath = path
    bpy.ops.render.render(write_still=True)

if MODE == "render":
    out = os.path.join(D, "frames"); shutil.rmtree(out, ignore_errors=True)
    for i, (f0, f1) in enumerate(BOUNDS):
        for f in range(f0, f1 + 1):
            frame(f, i, os.path.join(out, f"f_{f:05d}.png"))
        print("shot", i + 1, "of", len(BOUNDS), "done", flush=True)
else:
    from PIL import Image, ImageDraw, ImageFont
    tmp = os.path.join(D, "frames_board"); shutil.rmtree(tmp, ignore_errors=True)
    for i, (f0, f1) in enumerate(BOUNDS):
        frame((f0 + f1) // 2, i, os.path.join(tmp, f"s{i:03d}.png"), lit=False)
    # cast sheet: every character, plain background, one row per mood
    last = END + 10; o = Vector((-600, 0, 0)); ids = list(CAST); parts = []
    for row, mood in enumerate(("neutral", "happy", "sad", "shock", "angry")):
        for j, cid in enumerate(ids):
            p = person(CAST[cid], mood, o + Vector(((j - (len(ids) - 1) / 2) * 1.6, 0, (4 - row) * 2.6)), 0)
            parts += p["parts"]
    for x in parts: x.animation_data_clear(); x.hide_render = False
    scn.animation_data_clear()
    cam.animation_data_clear(); cd.animation_data_clear()
    cam.location = o + Vector((0, -40, 6.3)); cam.rotation_quaternion = Vector((0, 1, 0)).to_track_quat("-Z", "Y")
    cd.type = "ORTHO"; cd.ortho_scale = max(14, len(ids) * 1.6 * 16 / 9)
    world.color = (.3, .32, .36); scn.view_settings.exposure = 0
    r.filepath = os.path.join(tmp, "cast.png"); scn.frame_set(last); bpy.ops.render.render(write_still=True)
    # face closeups: heads only, one row per character, one column per mood
    from PIL import Image as Im, ImageDraw as Dr
    MOODS = ("neutral", "happy", "sad", "shock", "angry")
    for x in parts: x.hide_render = True
    o2 = Vector((-900, 0, 0))
    for row, cid in enumerate(ids):
        for col, mood in enumerate(MOODS):
            p = person({**CAST[cid], "size": 1.0}, mood, o2 + Vector(((col - 2) * 1.3, 0, -row * 1.5)), 0)
            for x in p["parts"]:
                x.hide_render = x.parent != p["head"]
    cols_w, rows_h = len(MOODS) * 1.3, len(ids) * 1.5
    r.resolution_x, r.resolution_y = 1500, round(1500 * rows_h / cols_w)
    cam.location = o2 + Vector((0, -40, 2.15 - (len(ids) - 1) * .75))
    cd.ortho_scale = max(cols_w, rows_h)
    r.filepath = os.path.join(D, "faces.png"); bpy.ops.render.render(write_still=True)
    face = Im.open(r.filepath).convert("RGB"); dr2 = Dr.Draw(face)
    try: f2 = ImageFont.truetype("DejaVuSans.ttf", 24)
    except OSError: f2 = ImageFont.load_default(24)
    for row, cid in enumerate(ids):
        dr2.text((10, row * face.height // len(ids) + 6), cid, font=f2, fill="white")
    face.save(r.filepath); print("faces", r.filepath)
    W, Hh, TXT, COLS = 270, 480, 80, 4
    n = len(BOUNDS) + 1; sheet = Image.new("RGB", (W * COLS, (Hh + TXT) * math.ceil(n / COLS)), "#111")
    dr = ImageDraw.Draw(sheet)
    try: font = ImageFont.truetype("DejaVuSans.ttf", 15)
    except OSError: font = ImageFont.load_default(15)
    cells = [("cast.png", "Cast: " + ", ".join(ids))] + [(f"s{i:03d}.png", f"{i + 1}. {s['say']}") for i, s in enumerate(ST["lines"])]
    for k, (img, text) in enumerate(cells):
        x, y = k % COLS * W, k // COLS * (Hh + TXT)
        sheet.paste(Image.open(os.path.join(tmp, img)).resize((W, Hh)), (x, y))
        dr.multiline_text((x + 8, y + Hh + 6), "\n".join(textwrap.wrap(text, 32)[:4]), font=font, fill="white")
    sheet.save(os.path.join(D, "board.png")); shutil.rmtree(tmp)
    print("storyboard", os.path.join(D, "board.png"))
