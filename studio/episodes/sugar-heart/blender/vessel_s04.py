# Sugar-heart S04 ("sandpaper inside your vessels") as a real 3D shot: inside a blood vessel, red cells stream away from camera,
# glucose rings cling to one wall patch and roughen it. Vertical 2160x3840, 30 fps, 150 frames. Our own build (studied method, own words).
# Run: <python with bpy 4.2> vessel_s04.py -- scale=50 samples=32 frame=75 out=still.png blend=vessel.blend render=1
# Test frame first (scale 25–50), approve it, then render frames 1–150. Needs the OpenImageDenoise build (bpy wheel, not the apt package).
import bpy, bmesh, math, sys, random
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opt = dict(a.split("=", 1) for a in argv)
SCALE = int(opt.get("scale", "25")); SAMPLES = int(opt.get("samples", "32")); FRAME = int(opt.get("frame", "75")); OUT = opt.get("out", "/tmp/still.png")
rng = random.Random(7)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene

L, R = 16.0, 1.0
def center(s): return Vector((0.55 * math.sin(s * 0.22), s, 0.35 * math.sin(s * 0.17 + 1.0)))
def frame_at(s):
    t = (center(s + 0.01) - center(s - 0.01)).normalized(); up = Vector((0, 0, 1)); n = (up - t * up.dot(t)).normalized(); b = t.cross(n)
    return t, n, b
def noise3(p):   # smooth seeded value noise from sines (deterministic)
    return (math.sin(p.x * 3.1 + 1.7) * math.sin(p.y * 2.3 + 0.4) * math.sin(p.z * 2.9 + 2.2)
            + 0.5 * math.sin(p.x * 7.3 + p.y * 5.1) * math.sin(p.z * 6.7 + p.y * 1.3))
PATCH = (2.6, -0.35)   # damaged patch: around s=2.6, angle (radians) on the right wall
def damage(s, a):
    da = math.atan2(math.sin(a - PATCH[1]), math.cos(a - PATCH[1]))
    return math.exp(-((s - PATCH[0]) / 1.1) ** 2 - (da / 0.75) ** 2)

# --- vessel wall: a tube swept along the centreline, organic folds, a "damage" attribute for the material
NS, NA = 220, 72
bm = bmesh.new(); rows = []
dmg = bm.verts.layers.float.new("dmg")
for i in range(NS + 1):
    s = -1.0 + (L + 1.0) * i / NS; c = center(s); t, n, b = frame_at(s); row = []
    for j in range(NA):
        a = 2 * math.pi * j / NA; d = Vector((math.cos(a), 0, math.sin(a)))
        dirv = n * math.sin(a) + b * math.cos(a)
        p0 = c + dirv * R; dm = damage(s, a)
        r = R * (1 + 0.05 * noise3(p0 * 1.3) + 0.018 * noise3(p0 * 6.0) - 0.04 * dm * (0.5 + 0.5 * noise3(p0 * 14)))
        v = bm.verts.new(c + dirv * r); v[dmg] = dm; row.append(v)
    rows.append(row)
for i in range(NS):
    for j in range(NA):
        bm.faces.new((rows[i][j], rows[i][(j + 1) % NA], rows[i + 1][(j + 1) % NA], rows[i + 1][j]))
me = bpy.data.meshes.new("wall"); bm.to_mesh(me); bm.free()
# copy the bmesh layer into a named attribute
me2 = me
wall = bpy.data.objects.new("wall", me); sc.collection.objects.link(wall)
for p in me.polygons: p.use_smooth = True
# rebuild attribute (bmesh float layers become attributes named the same)

def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links
# wall material: deep crimson tissue, cell texture, glazed amber-brown where sugar has stuck and roughened it
m, N, Lk = mat("wall"); bsdf = N["Principled BSDF"]
attr = N.new("ShaderNodeAttribute"); attr.attribute_name = "dmg"
tc = N.new("ShaderNodeTexCoord")
vor = N.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 6.0; Lk.new(tc.outputs["Object"], vor.inputs["Vector"])
noi = N.new("ShaderNodeTexNoise"); noi.inputs["Scale"].default_value = 40.0; noi.inputs["Detail"].default_value = 8.0; Lk.new(tc.outputs["Object"], noi.inputs["Vector"]); noi.inputs["Scale"].default_value = 22.0
ramp = N.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = (0.09, 0.006, 0.01, 1); ramp.color_ramp.elements[1].color = (0.30, 0.025, 0.03, 1)
Lk.new(vor.outputs["Distance"], ramp.inputs["Fac"])
mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.inputs[7].default_value = (0.30, 0.13, 0.035, 1)
Lk.new(attr.outputs["Fac"], mix.inputs["Factor"]); Lk.new(ramp.outputs["Color"], mix.inputs[6]); Lk.new(mix.outputs[2], bsdf.inputs["Base Color"])
rmix = N.new("ShaderNodeMapRange"); rmix.inputs["To Min"].default_value = 0.32; rmix.inputs["To Max"].default_value = 0.75
Lk.new(attr.outputs["Fac"], rmix.inputs["Value"]); Lk.new(rmix.outputs["Result"], bsdf.inputs["Roughness"])
bmp = N.new("ShaderNodeBump"); bstr = N.new("ShaderNodeMapRange"); bstr.inputs["To Min"].default_value = 0.15; bstr.inputs["To Max"].default_value = 0.9
Lk.new(attr.outputs["Fac"], bstr.inputs["Value"]); Lk.new(bstr.outputs["Result"], bmp.inputs["Strength"])
nb = N.new("ShaderNodeMath"); nb.operation = "ADD"; Lk.new(noi.outputs["Fac"], nb.inputs[0]); Lk.new(vor.outputs["Distance"], nb.inputs[1])
Lk.new(nb.outputs[0], bmp.inputs["Height"]); Lk.new(bmp.outputs["Normal"], bsdf.inputs["Normal"])
bsdf.inputs["Subsurface Weight"].default_value = 0.25; bsdf.inputs["Subsurface Radius"].default_value = (0.6, 0.12, 0.08)
bsdf.inputs["Coat Weight"].default_value = 0.35; bsdf.inputs["Coat Roughness"].default_value = 0.2
bsdf.inputs["Emission Color"].default_value = (0.5, 0.03, 0.02, 1); bsdf.inputs["Emission Strength"].default_value = 0.0
wall.data.materials.append(m)

# --- red blood cell: biconcave disc (Evans-Fung profile), revolved; one mesh shared by every cell
def rbc_mesh(Dm=0.40, seg=40, prof=14):
    Rr = Dm / 2; bm = bmesh.new(); top, bot = [], []
    def z(rr):
        x = min(1.0, rr / Rr); return 0.5 * Rr * math.sqrt(max(0, 1 - x * x)) * (0.207 + 2.003 * x * x - 1.123 * x ** 4)
    for k in range(prof + 1):
        rr = Rr * (k / prof) ** 0.8; ztop, zbot = [], []
        for j in range(seg):
            a = 2 * math.pi * j / seg
            ztop.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z(rr) + 0.004)))
            zbot.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), -z(rr) - 0.004)))
        top.append(ztop); bot.append(zbot)
    for ring in (top, bot):
        for k in range(prof):
            for j in range(seg):
                f = (ring[k][j], ring[k][(j + 1) % seg], ring[k + 1][(j + 1) % seg], ring[k + 1][j])
                bm.faces.new(f if ring is top else f[::-1])
    for j in range(seg):
        bm.faces.new((top[prof][j], bot[prof][j], bot[prof][(j + 1) % seg], top[prof][(j + 1) % seg]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("rbc"); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    return me
m, N, Lk = mat("rbc"); b = N["Principled BSDF"]
b.inputs["Base Color"].default_value = (0.55, 0.02, 0.025, 1); b.inputs["Roughness"].default_value = 0.28
b.inputs["Subsurface Weight"].default_value = 0.6; b.inputs["Subsurface Radius"].default_value = (0.5, 0.06, 0.05); b.inputs["Coat Weight"].default_value = 0.5
rme = rbc_mesh(); rme.materials.append(m)
cells = []
for k in range(90):
    s0 = 0.7 + 9.0 * rng.random() ** 1.6; rr = 0.7 * math.sqrt(rng.random()); a = rng.random() * 6.283
    o = bpy.data.objects.new(f"rbc{k}", rme); sc.collection.objects.link(o)
    o.rotation_euler = (rng.random() * 6.283, rng.random() * 6.283, rng.random() * 6.283)
    sc_ = 0.9 + 0.2 * rng.random(); o.scale = (sc_, sc_, sc_)
    cells.append((o, s0, rr, a, 0.45 + 0.25 * rng.random(), rng.random() * 6.283))

# --- glucose: a six-membered ring (five carbons + one oxygen), ball-and-stick, enlarged for the eye
def ring_mesh(rad=0.034, atom=0.010, bond=0.0035):
    bm = bmesh.new(); pts = [Vector((rad * math.cos(k * math.pi / 3), rad * math.sin(k * math.pi / 3), 0.012 * (1 if k % 2 else -1))) for k in range(6)]
    for p in pts: bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=atom, matrix=Matrix.Translation(p))
    for k in range(6):
        p, q = pts[k], pts[(k + 1) % 6]; d = q - p; mid = (p + q) / 2
        rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=8, radius1=bond, radius2=bond, depth=d.length, matrix=Matrix.Translation(mid) @ rot)
    me = bpy.data.meshes.new("glc"); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    return me
m, N, Lk = mat("glucose"); b = N["Principled BSDF"]
b.inputs["Base Color"].default_value = (0.9, 0.42, 0.08, 1); b.inputs["Roughness"].default_value = 0.3
b.inputs["Emission Color"].default_value = (1.0, 0.45, 0.08, 1); b.inputs["Emission Strength"].default_value = 0.35; b.inputs["Coat Weight"].default_value = 0.6
gme = ring_mesh(); gme.materials.append(m)
stuck = []
placed = 0
while placed < 170:
    s = PATCH[0] + rng.gauss(0, 0.9); a = PATCH[1] + rng.gauss(0, 0.55)
    if rng.random() > damage(s, a) + 0.05: continue
    c = center(s); t, n, b_ = frame_at(s); dirv = n * math.sin(a) + b_ * math.cos(a)
    o = bpy.data.objects.new(f"glc{placed}", gme); sc.collection.objects.link(o)
    o.location = c + dirv * (R * 0.975)
    o.rotation_euler = dirv.to_track_quat("Z", "Y").to_euler(); o.rotation_euler.z += rng.random() * 6.283
    sz = 0.8 + 0.6 * rng.random(); o.scale = (sz, sz, sz); placed += 1
floaters = []
for k in range(8):
    s0 = 1.8 + rng.random() * 9; rr = 0.85 * math.sqrt(rng.random()); a = rng.random() * 6.283
    o = bpy.data.objects.new(f"glcF{k}", gme); sc.collection.objects.link(o)
    o.rotation_euler = (rng.random() * 6.283, rng.random() * 6.283, rng.random() * 6.283)
    floaters.append((o, s0, rr, a, 0.3 + 0.3 * rng.random(), rng.random() * 6.283))

# --- motion: everything flows down the vessel (away from camera); keys every 5 frames, linear
F = 150; sc.frame_start, sc.frame_end = 1, F; sc.render.fps = 30
def place(o, s, rr, a):
    c = center(s); t, n, b_ = frame_at(s); o.location = c + (n * math.sin(a) + b_ * math.cos(a)) * rr
for group, tumble in ((cells, 0.5), (floaters, 1.2)):
    for (o, s0, rr, a, v, ph) in group:
        base = o.rotation_euler.copy()
        for f in range(1, F + 2, 5):
            tt = (f - 1) / 30; place(o, s0 + v * tt, rr + 0.03 * math.sin(tt * 1.3 + ph), a + 0.08 * math.sin(tt * 0.9 + ph))
            o.rotation_euler = (base.x + tumble * tt * 0.4, base.y + tumble * tt * 0.25, base.z)
            o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f)
        if o.animation_data and o.animation_data.action:
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points: kp.interpolation = "LINEAR"

# --- camera: slow push down the vessel, focus held on the damaged patch
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 18; cam.data.sensor_fit = "HORIZONTAL"; cam.data.sensor_width = 36
focus = bpy.data.objects.new("focus", None); sc.collection.objects.link(focus)
c = center(PATCH[0]); t, n, b_ = frame_at(PATCH[0]); focus.location = c + (n * math.sin(PATCH[1]) + b_ * math.cos(PATCH[1])) * 0.9
cam.data.dof.use_dof = True; cam.data.dof.focus_object = focus; cam.data.dof.aperture_fstop = 2.0
aim = bpy.data.objects.new("aim", None); sc.collection.objects.link(aim)
tr = cam.constraints.new("TRACK_TO"); tr.target = aim; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
for f, s in ((1, 0.0), (F, 0.7)):
    cam.location = center(s) + Vector((-0.28, 0, 0.1)); cam.keyframe_insert("location", frame=f)
    aim.location = center(s + 3.2) + Vector((0.12, 0, -0.05)); aim.keyframe_insert("location", frame=f)
for o in (cam, aim):
    for fc in o.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = "BEZIER"; kp.easing = "EASE_IN_OUT"

# --- light: warm glow far down the vessel (depth, never a black void), cool-white key from camera-left, thin rim
def light(name, kind, loc, energy, color, size=0.5):
    d = bpy.data.lights.new(name, kind); d.energy = energy; d.color = color
    if kind == "AREA": d.size = size
    if kind == "POINT": d.shadow_soft_size = size
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc; return o
light("deep", "POINT", center(11.5), 260, (1.0, 0.45, 0.22), 0.8)
light("mid", "POINT", center(6.5) + Vector((0.2, 0, 0.3)), 40, (1.0, 0.55, 0.35), 0.4)
key = light("key", "AREA", center(0.2) + Vector((-0.5, 0, 0.35)), 45, (0.85, 0.92, 1.0), 0.6)
tk = key.constraints.new("TRACK_TO"); tk.target = focus; tk.track_axis = "TRACK_NEGATIVE_Z"; tk.up_axis = "UP_Y"
light("patch", "POINT", focus.location + Vector((-0.35, -0.6, 0.2)), 14, (1.0, 0.75, 0.5), 0.15)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.01, 0.002, 0.002, 1)

# --- haze: one low-density volume filling the vessel
bpy.ops.mesh.primitive_cube_add(location=(0, L / 2, 0)); hz = bpy.context.object; hz.scale = (2.0, L / 2 + 1, 2.0)
m, N, Lk = mat("haze"); N.remove(N["Principled BSDF"]); vol = N.new("ShaderNodeVolumePrincipled")
vol.inputs["Density"].default_value = 0.012; vol.inputs["Color"].default_value = (1.0, 0.55, 0.45, 1); vol.inputs["Anisotropy"].default_value = 0.4
Lk.new(vol.outputs["Volume"], N["Material Output"].inputs["Volume"]); hz.data.materials.append(m)

# --- render: Cycles, vertical 4K, AgX, denoise, soft bloom via compositor Glare, very light grain-free
r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = 2160, 3840; r.resolution_percentage = SCALE
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.device = "CPU"
sc.cycles.max_bounces = 6; sc.cycles.volume_bounces = 1; sc.cycles.transparent_max_bounces = 4; sc.cycles.volume_step_rate = 4
try: sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
except Exception: pass
sc.use_nodes = True; T = sc.node_tree; rl = T.nodes["Render Layers"]; comp = T.nodes["Composite"]
gl = T.nodes.new("CompositorNodeGlare"); gl.glare_type = "FOG_GLOW"; gl.quality = "HIGH"; gl.threshold = 1.0; gl.size = 7; gl.mix = -0.85
lens = T.nodes.new("CompositorNodeLensdist"); lens.inputs["Dispersion"].default_value = 0.008; lens.inputs["Distortion"].default_value = -0.01
T.links.new(rl.outputs["Image"], gl.inputs["Image"]); T.links.new(gl.outputs["Image"], comp.inputs["Image"])
r.image_settings.file_format = "PNG"; r.filepath = OUT
sc.frame_set(FRAME)
bpy.ops.wm.save_as_mainfile(filepath=opt.get("blend", "/tmp/vessel.blend"))
if opt.get("render", "1") == "1": bpy.ops.render.render(write_still=True)
print("DONE", OUT, "cells", len(cells), "stuck", placed)
