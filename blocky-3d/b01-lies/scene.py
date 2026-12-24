"""Blocky-town short: "every lie turns off a streetlight".
Run: blender --background --factory-startup --python scene.py -- [--stills] [--norender] [--from N --to M]
Frames -> frames/f_####.png (720x1280, 24 fps).
"""
import bpy, json, math, os, sys, random
from mathutils import Vector

D = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
T = json.load(open(os.path.join(D, "timing.json")))["shots"]
FPS = 24
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
scn.render.fps = FPS
END = int(math.ceil(T[-1]["end"] * FPS))
scn.frame_start, scn.frame_end = 1, END
Z = Vector((0, 0, 1))

def shot_frames(i):
    f0 = 1 if i == 0 else int(T[i]["start"] * FPS) + 1
    f1 = END if i == len(T) - 1 else int(T[i + 1]["start"] * FPS)
    return f0, f1

def click_frame(i):            # the spoken "Click" at the end of the line
    return int((T[i]["end"] - 0.28 - 0.3) * FPS)

DIM = float(os.environ.get('DIM', '0.6'))
def paint(o, rgb, raw=False):
    o.color = (*(rgb if raw else tuple(c * DIM for c in rgb)), 1); return o

import bmesh
_MESH = {}
def _unit(kind, verts=16):
    key = (kind, verts)
    if key not in _MESH:
        me_ = bpy.data.meshes.new(f"{kind}{verts}"); bm = bmesh.new()
        if kind == "cube":
            bmesh.ops.create_cube(bm, size=1.0)
        else:
            bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=1.0, radius2=1.0, depth=1.0)
        bm.to_mesh(me_); bm.free(); _MESH[key] = me_
    return _MESH[key]

def _obj(mesh, loc, scale, name, parent):
    o = bpy.data.objects.new(name, mesh); scn.collection.objects.link(o)
    o.location = loc; o.scale = scale
    if parent:
        o.parent = parent
    return o

def box(loc, size, rgb, raw=False, parent=None, name="Box"):
    return paint(_obj(_unit("cube"), loc, size, name, parent), rgb, raw)

def cyl(loc, r, d, rgb, verts=16, raw=False):
    return paint(_obj(_unit("cyl", verts), loc, (r, r, d), "Cyl", None), rgb, raw)

def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None); scn.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e

def key_const(o, path, f, before, after):
    """switch a property from `before` to `after` at frame f (constant)."""
    setattr(o, path, before); o.keyframe_insert(path, frame=max(1, f - 1))
    setattr(o, path, after); o.keyframe_insert(path, frame=f)

# ---------------- town ----------------
box((0, 0, -0.05), (400, 400, 0.1), (0.28, 0.5, 0.25))                  # grass
box((0, 0, 0.0), (8, 110, 0.06), (0.32, 0.32, 0.36))                     # road
for sx in (-1, 1):
    box((sx * 5.0, 0, 0.06), (2, 110, 0.16), (0.7, 0.7, 0.68))           # pavement
for y in range(-50, 50, 6):
    box((0, y, 0.04), (0.25, 2.5, 0.04), (0.95, 0.9, 0.5))                # road dashes
WIN_ON = (1.0, 0.82, 0.4)
WIN_OFF = (0.06, 0.07, 0.1)
windows = []
def window(x, y, z, face, w=1.3, h=1.1):
    o = box((x + 0.06 * face, y, z), (0.12, w, h), WIN_ON, raw=True, name="Win"); windows.append(o)

HCOL = [(0.95, 0.45, 0.4), (0.4, 0.65, 0.95), (0.98, 0.85, 0.35), (0.55, 0.85, 0.5), (0.85, 0.55, 0.9), (0.95, 0.65, 0.35)]
ROOF = [(0.75, 0.2, 0.2), (0.2, 0.3, 0.6), (0.3, 0.3, 0.32)]
def house(cx, cy, face, w=8, d=7, h=6, ci=None, sign=None):
    c = HCOL[ci if ci is not None else random.randrange(len(HCOL))]
    box((cx, cy, h / 2), (d, w, h), c)
    box((cx, cy, h + 0.5), (d + 0.6, w + 0.6, 1.0), random.choice(ROOF))
    fx = cx + face * d / 2
    for wy in (-2.2, 2.2):
        window(fx, cy + wy, 1.7, face); window(fx, cy + wy, 4.2, face)
    box((fx + 0.07 * face, cy, 1.1), (0.14, 1.3, 2.2), (0.45, 0.25, 0.12))
    if sign:
        box((fx + 0.2 * face, cy, h - 0.6), (0.15, w * 0.7, 1.1), sign)

SPECIAL = {(-1, -16): "bakery", (1, 0): "school", (-1, 10): "myhouse"}
for sx in (-1, 1):
    for y in range(-48, 25, 9):
        if any(k[0] == sx and abs(k[1] - y) < 6 for k in SPECIAL):
            continue
        house(sx * 11, y, -sx)
house(-11, -16, 1, ci=5, sign=(0.95, 0.95, 0.9))                         # bakery (white sign)
box((-7.2, -16, 2.3), (0.4, 7.4, 0.25), (0.9, 0.3, 0.3))                  # bakery awning stripe
house(12, 0, -1, w=14, d=9, h=7, ci=2, sign=(0.2, 0.4, 0.8))             # school
house(-11, 10, 1, ci=1)                                                   # my house
# town square + stage
box((0, 32, 0.05), (24, 16, 0.12), (0.75, 0.72, 0.65))
box((0, 36, 0.5), (7, 4, 1.0), (0.55, 0.3, 0.2))                          # stage
box((0, 38.2, 3.5), (7, 0.3, 5), (0.8, 0.15, 0.2))                        # backdrop
box((0, 46, 7), (4, 4, 14), (0.8, 0.75, 0.65)); box((0, 46, 14.8), (5, 5, 1.6), (0.75, 0.2, 0.2))  # clock tower
cyl((0, 43.9, 11), 1.2, 0.15, (1, 1, 0.95), 24, raw=True).rotation_euler = (math.radians(90), 0, 0)
# trees + hills
for _ in range(60):
    a = random.uniform(0, 2 * math.pi); r = random.uniform(24, 70)
    x, y = math.cos(a) * r, math.sin(a) * r
    if abs(x) < 17 and -55 < y < 50:
        continue
    box((x, y, 1.2), (0.7, 0.7, 2.4), (0.45, 0.28, 0.15))
    box((x, y, 3.4), (3, 3, 2.6), (0.2, 0.55, 0.25))
for _ in range(30):
    a = random.uniform(0, 2 * math.pi); r = random.uniform(90, 140)
    box((math.cos(a) * r, math.sin(a) * r, 0), (40, 40, random.uniform(12, 30)), (0.18, 0.4, 0.22)).rotation_euler = (0, 0, a)

# streetlights
LAMP_ON, LAMP_OFF = (1.0, 0.9, 0.55), (0.18, 0.18, 0.2)
lamps = {}
for sx in (-1, 1):
    for y in range(-44, 37, 8):
        box((sx * 5.2, y, 2.6), (0.22, 0.22, 5.2), (0.25, 0.25, 0.28))
        box((sx * 4.6, y, 5.15), (1.4, 0.2, 0.2), (0.25, 0.25, 0.28))
        head = box((sx * 4.0, y, 5.0), (0.7, 0.7, 0.35), LAMP_ON, raw=True, name="LampHead")
        pool = cyl((sx * 4.0, y, 0.2), 2.4, 0.02, (0.75, 0.62, 0.32), 32, raw=True)
        lamps[(sx, y)] = (head, pool)

def lamp_off(key, f):
    head, pool = lamps[key]
    key_const(head, "color", f, (*LAMP_ON, 1), (*LAMP_OFF, 1))
    key_const(pool, "hide_render", f, False, True)

def lamp_on(key, f):
    head, pool = lamps[key]
    key_const(head, "color", f, (*LAMP_OFF, 1), (*LAMP_ON, 1))
    key_const(pool, "hide_render", f, True, False)

# ---------------- blocky people ----------------
SKINS = [(0.45, 0.28, 0.17), (0.35, 0.21, 0.13), (0.55, 0.36, 0.22), (0.62, 0.44, 0.3)]
SHIRTS = [(0.2, 0.45, 0.9), (0.95, 0.8, 0.2), (0.3, 0.75, 0.4), (0.9, 0.5, 0.15), (0.6, 0.35, 0.85), (0.2, 0.75, 0.8), (0.95, 0.55, 0.7)]
PANTS = [(0.15, 0.2, 0.45), (0.2, 0.2, 0.22), (0.35, 0.25, 0.15)]
people = []

def person(loc, yaw_deg, shirt, pants=None, skin=None, s=1.0, hat=None, hair=(0.08, 0.06, 0.05), extra=None):
    """Roblox-like block figure, ~2.1 units tall at s=1. Faces -Y locally; yaw rotates."""
    skin = skin or random.choice(SKINS); pants = pants or random.choice(PANTS)
    root = empty("Person", loc); root.rotation_euler = (0, 0, math.radians(yaw_deg)); root.scale = (s, s, s)
    parts = [root]
    torso = box((0, 0, 1.25), (0.9, 0.45, 0.85), shirt, parent=root); parts.append(torso)
    head = empty("Head", (0, 0, 1.68), root)
    parts += [head, box((0, 0, 0.28), (0.55, 0.55, 0.55), skin, parent=head),
              box((-0.12, -0.28, 0.33), (0.08, 0.02, 0.1), (0, 0, 0), raw=True, parent=head),
              box((0.12, -0.28, 0.33), (0.08, 0.02, 0.1), (0, 0, 0), raw=True, parent=head),
              box((0, -0.28, 0.16), (0.22, 0.02, 0.05), (0.05, 0.02, 0.02), raw=True, parent=head),
              box((0, 0.03, 0.58), (0.58, 0.58, 0.1), hair, parent=head)]
    if hat == "top":
        parts += [box((0, 0, 0.62), (0.8, 0.8, 0.06), (0.05, 0.05, 0.05), parent=head), box((0, 0, 0.9), (0.5, 0.5, 0.55), (0.05, 0.05, 0.05), parent=head)]
    elif hat == "chef":
        parts += [box((0, 0, 0.78), (0.5, 0.5, 0.45), (1, 1, 1), raw=True, parent=head)]
    elif hat == "spiky":
        for dx in (-0.18, 0, 0.18):
            b = box((dx, 0, 0.72), (0.16, 0.16, 0.3), (0.95, 0.85, 0.2), raw=True, parent=head); b.rotation_euler = (0, math.radians(dx * 120), 0); parts.append(b)
    elif hat == "scarf":
        parts += [box((0, 0.05, 0.5), (0.64, 0.64, 0.25), (0.85, 0.2, 0.5), parent=head)]
    limbs = {}
    for nm, x, z, size, c in (("armL", -0.6, 1.66, (0.28, 0.32, 0.8), shirt), ("armR", 0.6, 1.66, (0.28, 0.32, 0.8), shirt),
                               ("legL", -0.22, 0.82, (0.42, 0.42, 0.82), pants), ("legR", 0.22, 0.82, (0.42, 0.42, 0.82), pants)):
        piv = empty(nm, (x, 0, z), root)
        hand = box((0, 0, -size[2] / 2 - 0.02), size, c, parent=piv); parts += [piv, hand]
        if nm.startswith("arm"):
            parts.append(box((0, 0, -size[2] - 0.08), (0.26, 0.3, 0.16), skin, parent=piv))
        limbs[nm] = piv
    if extra:
        o = extra(limbs); parts.append(o)
    p = {"root": root, "head": head, "limbs": limbs, "parts": parts, "base": Vector(loc), "yaw": yaw_deg}
    people.append(p)
    return p

def show_only(p, f0, f1):
    for o in p["parts"]:
        if o.type != "MESH":
            continue
        for f, vis in ((1, False), (f0, True), (f1 + 1, False)):
            if f < 1:
                continue
            o.hide_render = not vis; o.keyframe_insert("hide_render", frame=f)

def anim_idle(p, f0, f1, talk=False, k=0.0):
    for f in range(f0, f1 + 1, 3):
        t = f / FPS + k
        p["head"].rotation_euler = (math.sin(t * 1.7) * 0.06, 0, math.sin(t * 0.9) * 0.12)
        p["head"].keyframe_insert("rotation_euler", frame=f)
        a = math.sin(t * 6) * 0.35 if talk else math.sin(t * 1.3) * 0.04
        p["limbs"]["armR"].rotation_euler = (a, 0, 0); p["limbs"]["armR"].keyframe_insert("rotation_euler", frame=f)
        p["limbs"]["armL"].rotation_euler = (-a * 0.4, 0, 0); p["limbs"]["armL"].keyframe_insert("rotation_euler", frame=f)

def anim_walk(p, f0, f1, vec, k=0.0):
    n = max(1, f1 - f0)
    for f in range(f0, f1 + 1, 2):
        u = (f - f0) / n; t = f / FPS * 7 + k
        p["root"].location = p["base"] + vec * u + Z * abs(math.sin(t)) * 0.06
        p["root"].keyframe_insert("location", frame=f)
        for nm, sgn in (("legL", 1), ("legR", -1), ("armL", -1), ("armR", 1)):
            p["limbs"][nm].rotation_euler = (math.sin(t) * 0.6 * sgn, 0, 0); p["limbs"][nm].keyframe_insert("rotation_euler", frame=f)

def arm_up(p, f0, f1, side="armR", ang=-2.6):
    for f, a in ((f0, 0), (f0 + 6, ang), (f1, ang)):
        p["limbs"][side].rotation_euler = (a, 0, 0); p["limbs"][side].keyframe_insert("rotation_euler", frame=f)

def turn(p, f0, f1, to_deg):
    p["root"].rotation_euler = (0, 0, math.radians(p["yaw"])); p["root"].keyframe_insert("rotation_euler", frame=f0)
    p["root"].rotation_euler = (0, 0, math.radians(to_deg)); p["root"].keyframe_insert("rotation_euler", frame=f1)

ME = dict(shirt=(0.9, 0.12, 0.12), pants=(0.12, 0.15, 0.35), skin=SKINS[1], s=0.8)
def me(loc, yaw, **kw):
    return person(loc, yaw, **{**ME, **kw})

def crowd(cx, cy, n, spread, yaw, depth=2.0, seed=0, avoid=None):
    random.seed(seed); out = []
    for _ in range(n):
        loc = (cx + random.uniform(-spread, spread), cy + random.uniform(-depth, depth), 0.12)
        if avoid and (Vector(loc) - Vector(avoid)).length < 1.2:
            continue
        out.append(person(loc, yaw + random.uniform(-15, 15), random.choice(SHIRTS), s=random.choice((1, 1, 0.95, 0.8))))
    return out

# ---------------- camera ----------------
cd = bpy.data.cameras.new("Cam"); cd.lens = 30; cd.clip_end = 2000
cam = bpy.data.objects.new("Camera", cd); scn.collection.objects.link(cam); scn.camera = cam
cam.rotation_mode = "QUATERNION"

def ease(x):
    x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def cam_move(i, l0, l1, t0, t1, lens=30):
    f0, f1 = shot_frames(i); n = max(1, f1 - f0)
    for f in range(f0, f1 + 1):
        u = ease((f - f0) / n)
        loc = Vector(l0).lerp(Vector(l1), u) + Vector((math.sin(f * 0.09) * 0.02, 0, math.cos(f * 0.07) * 0.02))
        tgt = Vector(t0).lerp(Vector(t1), u)
        cam.location = loc; cam.rotation_quaternion = (tgt - loc).to_track_quat("-Z", "Y")
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_quaternion", frame=f)
    cd.lens = lens; cd.keyframe_insert("lens", frame=f0)

ON = lambda i: shot_frames(i)
MYSTREET = [(sx, y) for sx in (-1, 1) for y in (-4, 4, 12, 20)]

# 1 establishing: one lamp blinks out
i = 0; f0, f1 = ON(i)
cam_move(i, (30, -46, 26), (22, -36, 17), (0, 6, 2), (0, 8, 2), 30)
for k, p in enumerate(crowd(0, -4, 10, 3.5, 0, depth=14, seed=1)):
    show_only(p, f0, f1); anim_walk(p, f0, f1, Vector((0, random.choice((-1, 1)) * 3, 0)), k)
lamp_off((1, 4), f0 + int((f1 - f0) * 0.72)); lamp_on((1, 4), f1 + 1)

# 2 nobody lies: people walking on the street
i = 1; f0, f1 = ON(i)
cam_move(i, (0, -18, 2.6), (0, -13, 2.3), (0, 6, 1.6), (0, 6, 1.5), 32)
for k, p in enumerate(crowd(0, -2, 16, 4.6, 0, depth=8, seed=2)):
    show_only(p, f0, f1); anim_walk(p, f0, f1, Vector((0, random.choice((-1, 1)) * 2.5, 0)), k)
    if p["root"].rotation_euler.z == 0:
        pass

# 3 baker
i = 2; f0, f1 = ON(i)
loaf = lambda L: box((0, -0.25, -0.95), (0.5, 0.3, 0.25), (0.85, 0.55, 0.25), parent=L["armR"])
baker = person((-6.4, -16, 0.12), -90, (1, 1, 1), pants=(0.3, 0.3, 0.32), hat="chef", extra=loaf)
cust = person((-4.6, -15.6, 0.12), 90, SHIRTS[5], hat="scarf")
for p in (baker, cust):
    show_only(p, f0, f1)
anim_idle(baker, f0, f1, talk=True); arm_up(baker, f0 + 4, f1, "armR", -1.4); anim_idle(cust, f0, f1, k=1)
cam_move(i, (-0.8, -21.5, 2.4), (-2.2, -19.6, 2.1), (-5.6, -15, 1.7), (-5.6, -15.4, 1.6), 32)

# 4 teacher + my drawing
i = 3; f0, f1 = ON(i)
paper = lambda L: box((0, -0.3, -0.85), (0.6, 0.04, 0.45), (1, 1, 1), raw=True, parent=L["armR"])
teacher = person((6.6, 0.4, 0.12), -90 - 180 + 360, (0.55, 0.2, 0.3), pants=(0.2, 0.2, 0.22), hair=(0.15, 0.1, 0.05))
teacher["root"].rotation_euler = (0, 0, math.radians(90)); teacher["yaw"] = 90
kid = me((4.8, 0.6, 0.12), -90, extra=paper)
for p in (teacher, kid):
    show_only(p, f0, f1)
anim_idle(teacher, f0, f1, talk=True); arm_up(kid, f0, f1, "armR", -1.5)
cam_move(i, (1.0, -5.5, 2.0), (2.0, -3.8, 1.8), (5.8, 0.6, 1.5), (5.6, 0.6, 1.4), 32)

# 5 mayor on stage admits he can't sing
i = 4; f0, f1 = ON(i)
mayor = person((0, 35.6, 1.0), 0, (0.12, 0.12, 0.15), pants=(0.1, 0.1, 0.12), skin=SKINS[2], hat="top",
               extra=lambda L: box((0, -0.2, -0.95), (0.12, 0.12, 0.3), (0.2, 0.2, 0.2), parent=L["armR"]))
show_only(mayor, f0, f1); anim_idle(mayor, f0, f1); arm_up(mayor, f0, f1, "armR", -1.9)
for k, p in enumerate(crowd(0, 30, 16, 6, 180, depth=2.2, seed=5)):
    show_only(p, f0, f1); anim_idle(p, f0, f1, k=k)
cam_move(i, (5, 22, 5.0), (3.5, 25.5, 4.4), (0, 35.5, 2.6), (0, 35.6, 2.6), 32)

# 6 everybody tells the truth... except me
i = 5; f0, f1 = ON(i)
kid6 = me((0, 6, 0.12), 0)
show_only(kid6, f0, f1); anim_idle(kid6, f0, f1)
for k, p in enumerate(crowd(0, 13, 10, 4, 0, depth=3, seed=6)):
    show_only(p, f0, f1); anim_idle(p, f0, f1, talk=(k % 2 == 0), k=k)
cam_move(i, (0, -2.5, 1.8), (0, 2.6, 1.5), (0, 6, 1.4), (0, 6, 1.4), 35)

# 7 told mum I did my homework -> click
i = 6; f0, f1 = ON(i)
mum = person((-6.6, 10.2, 0.12), -90, (0.95, 0.5, 0.1), pants=(0.6, 0.2, 0.3), skin=SKINS[0], hat="scarf")
mum["root"].rotation_euler = (0, 0, math.radians(-90 + 180)); mum["yaw"] = 90
kid7 = me((-5.0, 10.0, 0.12), -90)
for p in (mum, kid7):
    show_only(p, f0, f1)
anim_idle(mum, f0, f1); anim_idle(kid7, f0, f1, talk=True)
lamp_off((-1, 12), click_frame(i))
cam_move(i, (-0.2, 3.5, 2.1), (-1.0, 4.6, 2.0), (-5.6, 10.6, 2.0), (-5.4, 10.8, 2.2), 30)

# 8 told my friend I liked his haircut -> click
i = 7; f0, f1 = ON(i)
friend = person((3.4, 12.6, 0.12), 90, SHIRTS[2], hat="spiky", s=0.82)
kid8 = me((1.9, 12.6, 0.12), -90)
for p in (friend, kid8):
    show_only(p, f0, f1)
anim_idle(friend, f0, f1); anim_idle(kid8, f0, f1, talk=True)
lamp_off((1, 12), click_frame(i))
cam_move(i, (0.6, 7.4, 2.0), (1.2, 8.4, 1.9), (3.0, 12.6, 1.8), (3.2, 12.6, 2.1), 30)

# 9 by Friday my whole street was dark
i = 8; f0, f1 = ON(i)
for j, kk in enumerate([k for k in MYSTREET if k not in ((-1, 12), (1, 12))]):
    lamp_off(kk, f0 + 2 + j * 3)
kid9 = me((0, 8, 0.12), 0); show_only(kid9, f0, f1); anim_idle(kid9, f0, f1)
cam_move(i, (0, -10, 34), (0, -4, 26), (0, 8, 0), (0, 8, 0), 28)

# 10-12 town meeting
i = 9; f0, f1 = ON(i)
mayor10 = person((0, 35.6, 1.0), 0, (0.12, 0.12, 0.15), pants=(0.1, 0.1, 0.12), skin=SKINS[2], hat="top")
show_only(mayor10, f0, shot_frames(11)[1]); anim_idle(mayor10, f0, shot_frames(11)[1], talk=True); arm_up(mayor10, f0 + 10, f1, "armR", -2.2)
KIDPOS = (-1.6, 27.0, 0.12)
meet = crowd(0, 30.2, 22, 6.5, 180, depth=2.4, seed=10, avoid=KIDPOS)
kid10 = me(KIDPOS, 180)
F10, F12 = f0, shot_frames(11)[1]
for k, p in enumerate(meet):
    show_only(p, F10, F12); anim_idle(p, F10, shot_frames(10)[0], k=k)
for o in kid10["parts"]:
    if o.type == "MESH":
        for f, vis in ((1, False), (F10, True), (shot_frames(10)[0], False), (shot_frames(11)[0], True), (F12 + 1, False)):
            o.hide_render = not vis; o.keyframe_insert("hide_render", frame=f)
cam_move(i, (7, 22, 4.2), (5, 24.5, 3.4), (0, 35, 2.4), (0, 35.4, 2.6), 30)

# 11 everybody turned and looked at me  (camera = my eyes)
i = 10; f0, f1 = ON(i)
for k, p in enumerate(meet):
    dx, dy = KIDPOS[0] - p["base"].x, KIDPOS[1] - p["base"].y
    face = math.degrees(math.atan2(-dx, dy)) + 180
    s0 = f0 + 4 + int((abs(p["base"].x - KIDPOS[0])) * 2.5)
    p["root"].rotation_euler = (0, 0, math.radians(p["yaw"])); p["root"].keyframe_insert("rotation_euler", frame=s0)
    p["root"].rotation_euler = (0, 0, math.radians(face)); p["root"].keyframe_insert("rotation_euler", frame=s0 + 8)
mayor10["root"].keyframe_insert("rotation_euler", frame=f0)
cam_move(i, (KIDPOS[0], 25.6, 2.7), (KIDPOS[0], 26.8, 2.5), (KIDPOS[0] + 0.3, 32, 1.6), (KIDPOS[0], 31.5, 1.7), 24)

# 12 "it wasn't me" - low hero
i = 11; f0, f1 = ON(i)
arm_up(kid10, f0 + 6, f1, "armR", -2.8)
kid10["root"].location = Vector(KIDPOS); kid10["root"].keyframe_insert("location", frame=f0)
kid10["root"].location = Vector(KIDPOS) + Z * 0.25; kid10["root"].keyframe_insert("location", frame=f0 + 6)
cam_move(i, (KIDPOS[0] - 1.6, 24.6, 0.45), (KIDPOS[0] - 1.1, 25.2, 0.55), (KIDPOS[0], 27, 1.6), (KIDPOS[0], 27, 1.8), 28)

# 13 every light in town went out (wave, windows too)
i = 12; f0, f1 = ON(i)
order = sorted([k for k in lamps if k not in MYSTREET], key=lambda k: -k[1])
span = int((f1 - f0) * 0.75)
for j, kk in enumerate(order):
    lamp_off(kk, f0 + 3 + int(span * j / len(order)))
for j, w in enumerate(sorted(windows, key=lambda o: -o.location.y)):
    key_const(w, "color", f0 + 3 + int(span * j / len(windows)), (*WIN_ON, 1), (*WIN_OFF, 1))
cam_move(i, (32, -44, 28), (26, -36, 21), (0, 6, 2), (0, 8, 2), 30)

# 14 the mayor whispers in the dark
i = 13; f0, f1 = ON(i)
mayor14 = person((0, 35.6, 1.0), 0, (0.12, 0.12, 0.15), pants=(0.1, 0.1, 0.12), skin=SKINS[2], hat="top")
show_only(mayor14, f0, f1); anim_idle(mayor14, f0, f1)
for k, p in enumerate(crowd(0, 30.5, 14, 6, 180, depth=2.2, seed=14)):
    show_only(p, f0, f1)
cam_move(i, (0.4, 31.5, 2.6), (0.2, 33.3, 2.55), (0, 35.6, 2.6), (0, 35.6, 2.65), 32)

# constant interpolation for all switches
for o in bpy.data.objects:
    ad = o.animation_data
    if ad and ad.action:
        fcs = []
        if hasattr(ad.action, "fcurves"):
            fcs = list(ad.action.fcurves)
        else:
            for layer in ad.action.layers:
                for strip in layer.strips:
                    for bag in strip.channelbags:
                        fcs += list(bag.fcurves)
        for fc in fcs:
            if fc.data_path in ("hide_render", "color"):
                for kp in fc.keyframe_points:
                    kp.interpolation = "CONSTANT"

# ---------------- render ----------------
r = scn.render
r.engine = "BLENDER_WORKBENCH"
scn.view_settings.view_transform = "Standard"; scn.view_settings.look = "None"
r.resolution_x, r.resolution_y, r.resolution_percentage = 720, 1280, 100
sh = scn.display.shading
sh.light = os.environ.get("LIGHT", "STUDIO"); sh.color_type = "OBJECT"; sh.show_shadows = True; sh.shadow_intensity = 0.45
sh.show_cavity = True; sh.cavity_type = "BOTH"; sh.show_object_outline = True; sh.object_outline_color = (0.02, 0.02, 0.03)
try:
    scn.display.render_aa = "8"
except Exception:
    pass
world = bpy.data.worlds.new("Sky"); scn.world = world; world.color = (0.03, 0.05, 0.14)
try:
    sh.background_type = "WORLD"
except Exception:
    pass
r.image_settings.file_format = "PNG"
os.makedirs(os.path.join(D, "frames"), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(D, "scene.blend"))
if "--stills" in argv:
    os.makedirs(os.path.join(D, "stills"), exist_ok=True)
    for i in range(len(T)):
        f0, f1 = shot_frames(i)
        if os.environ.get("ONLY") and str(i + 1) not in os.environ["ONLY"].split(","):
            continue
        for tag, f in (("a", f0 + 2), ("b", f1 - 2)):
            scn.frame_set(f); r.filepath = os.path.join(D, "stills", f"s{i+1:02d}{tag}.png")
            bpy.ops.render.render(write_still=True)
elif "--norender" not in argv:
    if "--from" in argv:
        scn.frame_start = int(argv[argv.index("--from") + 1]); scn.frame_end = int(argv[argv.index("--to") + 1])
    r.filepath = os.path.join(D, "frames", "f_")
    bpy.ops.render.render(animation=True)
print("DONE frames", END)
