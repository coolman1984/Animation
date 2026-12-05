"""Render the Blender plates for the sugar-heart Short.  python shots.py -- <shot> <outdir> [start end] [scale%]
Shots: A heart hero (beats + slow orbit) · C nerves dimming (illustration) · B artery wall over time (cutaway, illustration).
Frames are numbered in film frames of their scene (scene-local, from 0). Beats and lengths come from ../timing.json."""
import sys, os, math, json, bpy, mathutils
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import heart_lib as H
args = sys.argv[sys.argv.index('--') + 1:]; shot, out = args[0], args[1]
T = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'timing.json'))); FPS = T['fps']; S = T['scenes'] + [T['total']]
scene_of = {'A': 0, 'B': 1, 'C': 2}; si = scene_of[shot]; f0, f1 = S[si], S[si + 1]
first, last = (int(args[2]), int(args[3])) if len(args) > 3 else (0, f1 - f0 - 1)
pct = int(args[4]) if len(args) > 4 else 100
def ss(x): x = max(0, min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10)
def pulse(t):                       # contraction 0..1 right after each beat
    p = 0
    for b in T['beats']:
        d = t - b
        if 0 <= d < 0.45: p = max(p, math.sin(math.pi * d / 0.45) ** 2)
    return p

sc = H.reset(540, 960, 16); sc.render.resolution_percentage = pct; os.makedirs(out, exist_ok=True)
if shot in 'AC':
    objs, root = H.load_heart(); H.lights(); cam = H.camera((0, -10, 0.4), (0, 0, 0), 55)
    if shot == 'C':   # nerves: gold threads offset from the coronary arteries (illustration)
        cor = objs['coronary']; nv = cor.copy(); nv.data = cor.data.copy(); bpy.context.scene.collection.objects.link(nv); nv.parent = root
        sol = nv.modifiers.new('s', 'SOLIDIFY'); sol.thickness = -0.002; sol.offset = 1
        nv.data.materials.clear(); m = H.mat('nerve', (1.0, 0.75, 0.3), rough=0.3, coat=0, bump=0, emit=((1, 0.72, 0.3), 3.0)); nv.data.materials.append(m)
        nv.scale = (1.006, 1.006, 1.006); nb = m.node_tree.nodes['Principled BSDF']
    for f in range(first, last + 1):
        t = (f0 + f) / FPS; u = f / max(1, f1 - f0 - 1); p = pulse(t)
        root.scale = (1 - 0.035 * p, 1 - 0.035 * p, 1 - 0.02 * p)
        if shot == 'A':
            ang = math.radians(-28 + 34 * ss(u)); d = 13.4 - 1.4 * ss(u)
            H.aimcam(cam, (d * math.sin(ang), -d * math.cos(ang), 1.0 - 0.5 * ss(u)), (0, 0, 0.45))
        else:
            ang = math.radians(14 - 10 * ss(u)); d = 7.0 - 0.8 * ss(u)
            H.aimcam(cam, (d * math.sin(ang), -d * math.cos(ang), 0.5), (0.15, 0, -0.1))
            fade = 1 - 0.85 * ss((u - 0.15) / 0.7); flick = 1 if u < 0.25 else (0.35 + 0.65 * (math.sin(f * 2.3) * math.sin(f * 0.71) > -0.2))
            nb.inputs['Emission Strength'].default_value = 3.5 * fade * flick
            nb.inputs['Base Color'].default_value = (0.12 + 0.6 * fade, 0.08 + 0.45 * fade, 0.06 + 0.1 * fade, 1)
        sc.render.filepath = f'{out}/{f:04d}.png'; bpy.ops.render.render(write_still=True); print('frame', shot, f, flush=True)

if shot == 'B':     # artery wall over time: cutaway tube, plaque grows on the inner wall, the flow of red cells slows (illustration)
    import bmesh, random
    rnd = random.Random(4)
    L, RO, RI, NX, NA = 14.0, 1.0, 0.8, 90, 56; a0, a1 = math.radians(-20), math.radians(200)   # keep the back of the tube
    bm = bmesh.new(); grid = {}
    for i in range(NX + 1):
        x = -L / 2 + L * i / NX
        for j in range(NA + 1):
            a = a0 + (a1 - a0) * j / NA
            for k, r in enumerate((RO, RI)):
                wob = 1 + 0.015 * math.sin(3 * x + 5 * a)
                grid[i, j, k] = bm.verts.new((x, r * wob * math.sin(a), -r * wob * math.cos(a)))
    for i in range(NX):
        for j in range(NA):
            bm.faces.new((grid[i, j, 0], grid[i + 1, j, 0], grid[i + 1, j + 1, 0], grid[i, j + 1, 0]))
            bm.faces.new((grid[i, j + 1, 1], grid[i + 1, j + 1, 1], grid[i + 1, j, 1], grid[i, j, 1]))
        for j in (0, NA):
            bm.faces.new((grid[i, j, 0], grid[i, j, 1], grid[i + 1, j, 1], grid[i + 1, j, 0]) if j == 0 else (grid[i + 1, j, 0], grid[i + 1, j, 1], grid[i, j, 1], grid[i, j, 0]))
    me = bpy.data.meshes.new('wall'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    wall = bpy.data.objects.new('wall', me); bpy.context.scene.collection.objects.link(wall)
    wm = H.mat('artwall', (0.5, 0.1, 0.13), rough=0.32, coat=0.5, bump=0.35, scale=10, fat=0.0); wall.data.materials.append(wm)
    wb = wm.node_tree.nodes['Principled BSDF']
    # plaque: two lumpy deposits on the floor of the lumen
    plaques = []
    for (px, sx, sz) in ((0.4, 2.2, 0.42), (-2.6, 1.0, 0.22), (2.9, 0.9, 0.18)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=48, ring_count=24, location=(px, 0.35, -RI + 0.03)); o = bpy.context.object; bpy.ops.object.shade_smooth()
        tx = bpy.data.textures.new('cl', 'CLOUDS'); tx.noise_scale = 0.22; dm = o.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = 0.3
        o.data.materials.append(H.mat('plaque', (0.78, 0.6, 0.25), rough=0.5, coat=0.2, bump=0.8, scale=22)); plaques.append((o, sx, sz))
    # red blood cells
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, segments=24, ring_count=12); cell0 = bpy.context.object; cell0.scale = (1, 1, 0.38); bpy.ops.object.shade_smooth()
    cm = H.mat('rbc', (0.6, 0.02, 0.03), rough=0.3, coat=0.5, bump=0); cell0.data.materials.append(cm); cell0.hide_render = True
    cells = []
    for n in range(170):
        c = bpy.data.objects.new('c', cell0.data); bpy.context.scene.collection.objects.link(c); c.scale = (1, 1, 0.38)
        r, a = RI * 0.85 * math.sqrt(rnd.random()), rnd.uniform(0, 2 * math.pi)
        cells.append((c, rnd.uniform(-L / 2, L / 2), r * math.cos(a), r * math.sin(a), rnd.uniform(0.8, 1.2), (rnd.uniform(0, 6), rnd.uniform(0, 6), rnd.uniform(0, 6))))
    H.lights(); cam = H.camera((0, -6, 1.2), (0, 0, -0.2), 40)
    pos = 0.0
    for f in range(0, last + 1):
        u = f / max(1, f1 - f0 - 1); g = ss((f - 80) / 72); speed = 0.09 * (1 - 0.6 * g); pos += speed
        if f < first: continue
        for o, sx, sz in plaques: o.scale = (sx * (0.35 + 0.65 * g), 0.5 * (0.35 + 0.65 * g), max(0.02, sz * g))
        wb.inputs['Base Color'].default_value = (0.55 - 0.15 * g, 0.12 - 0.04 * g, 0.14 - 0.06 * g, 1)
        for c, x0, y, z, v, rot in cells:
            x = (x0 + pos * v + L / 2) % L - L / 2
            for o, sx, sz in plaques:   # keep cells above the deposits
                px = o.location.x; h = max(0, 1 - ((x - px) / (sx * (0.35 + 0.65 * g))) ** 2)
                z = max(z, -RI + 0.12 + sz * g * h * 1.0)
            c.location = (x, y, z); c.rotation_euler = (rot[0] + f * 0.03 * v, rot[1], rot[2] + f * 0.02)
        v2 = ss((f - 80) / 76); H.aimcam(cam, (-2.2 + 1.2 * v2, -6.8 + 0.8 * v2, 1.9), (0.4, 0.3, -0.35))
        sc.render.filepath = f'{out}/{f:04d}.png'; bpy.ops.render.render(write_still=True); print('frame', shot, f, flush=True)
