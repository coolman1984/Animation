"""Sugar and your heart — Blender scene kit (bpy 4.5, Cycles CPU).
Anatomy: BodyParts3D (c) 2008 Life Science Integrated Database Center, CC BY-SA 2.1 JP (heart wall, aorta, vena cava, coronary arteries)."""
import bpy, math, os, mathutils
STL = os.environ.get('BP3D', '/home/user/kevin-mattheus-moerman/bodyparts3d/assets/BodyParts3D_data/stl')
PARTS = {'wall': ['7274'], 'aorta': ['3736', '3768', '4058', '4694'], 'vein': ['4720', '4706', '76751'],
         'coronary': ['3802', '3818', '3840nsn', '3862nsn', '3895', '4685']}

def reset(w=720, h=1280, samples=32):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; r = sc.render
    r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = w, h; r.resolution_percentage = 100
    sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 4
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
    sc.render.film_transparent = True
    w_ = bpy.data.worlds.new('w'); sc.world = w_; w_.use_nodes = True; w_.node_tree.nodes['Background'].inputs[0].default_value = (0.006, 0.004, 0.01, 1)
    return sc

def mat(name, base, rough=0.35, coat=0.6, sss=0.0, emit=None, bump=0.25, scale=60.0, alpha=1.0, fat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.08
    b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1.0, 0.25, 0.15)
    if emit: b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if bump:
        tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6
        bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = bump; bm.inputs['Distance'].default_value = 0.02
        nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs['Fac'], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
        # streaks of muscle: stretched wave texture mixed into colour
        wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = scale / 12; wv.inputs['Distortion'].default_value = 6
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['Factor'].default_value = 0.1
        mx.inputs['A'].default_value = (*base, 1); mx.inputs['B'].default_value = (base[0] * 0.45, base[1] * 0.3, base[2] * 0.35, 1)
        nt.links.new(tc.outputs['Object'], wv.inputs['Vector']); rp = nt.nodes.new('ShaderNodeMapRange'); rp.inputs['To Max'].default_value = 0.22
        nt.links.new(wv.outputs['Fac'], rp.inputs['Value']); nt.links.new(rp.outputs['Result'], mx.inputs['Factor'])
        ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.12; ao.only_local = True; ao.samples = 8
        cr = nt.nodes.new('ShaderNodeMapRange'); cr.inputs['From Min'].default_value = 0.55; cr.inputs['From Max'].default_value = 0.95; cr.inputs['To Min'].default_value = fat; cr.inputs['To Max'].default_value = 0.0
        nt.links.new(ao.outputs['AO'], cr.inputs['Value'])
        fm = nt.nodes.new('ShaderNodeMix'); fm.data_type = 'RGBA'; fm.inputs['B'].default_value = (0.62, 0.36, 0.1, 1)
        nt.links.new(cr.outputs['Result'], fm.inputs['Factor']); nt.links.new(mx.outputs['Result'], fm.inputs['A']); nt.links.new(fm.outputs['Result'], b.inputs['Base Color'])
        b.inputs['Sheen Weight'].default_value = 0.12; b.inputs['Sheen Tint'].default_value = (1, 0.3, 0.3, 1)
    return m

def load_heart():
    """Imports the parts, centres them on the heart wall and scales the heart to ~2.2 units tall. Returns dict of objects + root empty."""
    objs = {}
    for k, ids in PARTS.items():
        got = []
        for i in ids:
            p = f'{STL}/FMA{i}.stl'
            if not os.path.exists(p): continue
            bpy.ops.wm.stl_import(filepath=p); got.append(bpy.context.selected_objects[0])
        if not got: continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in got: o.select_set(True)
        bpy.context.view_layer.objects.active = got[0]
        if len(got) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.name = k; objs[k] = o
    wall = objs['wall']; bb = [wall.matrix_world @ mathutils.Vector(c) for c in wall.bound_box]
    ctr = sum(bb, mathutils.Vector()) / 8; size = max((max(v[i] for v in bb) - min(v[i] for v in bb)) for i in range(3))
    import bmesh
    top = max(v[2] for v in bb); ztop = top + 0.4 * size
    for k2 in ('aorta', 'vein', 'pvein'):
        if k2 not in objs: continue
        bm = bmesh.new(); bm.from_mesh(objs[k2].data)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, ztop), plane_no=(0, 0, 1), clear_outer=True)
        bm.to_mesh(objs[k2].data); bm.free()
    root = bpy.data.objects.new('heart', None); bpy.context.scene.collection.objects.link(root)
    s = 2.4 / size
    for o in objs.values():
        o.data.transform(mathutils.Matrix.Translation(-ctr)); o.data.transform(mathutils.Matrix.Scale(s, 4))
        o.parent = root
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_auto_smooth(angle=0.9) if hasattr(bpy.ops.object, 'shade_auto_smooth') else bpy.ops.object.shade_smooth()
        o.select_set(False)
    dec = objs['wall'].modifiers.new('dec', 'DECIMATE'); dec.ratio = 0.45
    objs['wall'].data.materials.append(mat('muscle', (0.16, 0.01, 0.018), rough=0.34, coat=0.4, sss=0.0, bump=0.18, scale=30, fat=0.75))
    if 'aorta' in objs: objs['aorta'].data.materials.append(mat('aorta', (0.3, 0.035, 0.04), rough=0.32, coat=0.5, bump=0.12, scale=25))
    if 'vein' in objs: objs['vein'].data.materials.append(mat('vein', (0.16, 0.04, 0.1), rough=0.32, coat=0.5, bump=0.12, scale=25))
    if 'pvein' in objs: objs['pvein'].data.materials.append(mat('pvein', (0.22, 0.05, 0.1), rough=0.32, coat=0.5, bump=0.1, scale=25))
    if 'coronary' in objs: objs['coronary'].data.materials.append(mat('coronary', (0.5, 0.03, 0.025), rough=0.25, coat=0.7, bump=0.05, emit=((1, 0.08, 0.05), 0.15)))
    # BodyParts3D: +Z up, -Y front (anterior). Turn so the anterior face looks at the camera on -Y.
    return objs, root

def lights():
    def area(name, loc, energy, color, size, aim=(0, 0, 0)):
        d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.color = color; d.size = size
        o = bpy.data.objects.new(name, d); o.location = loc; bpy.context.scene.collection.objects.link(o)
        dirv = mathutils.Vector(aim) - mathutils.Vector(loc); o.rotation_euler = dirv.to_track_quat('-Z', 'Y').to_euler(); return o
    return [area('key', (3, -4, 3.5), 800, (1, 0.8, 0.65), 2.5), area('rim', (-3.5, 3, 2.5), 2400, (0.75, 0.45, 1.0), 2.0), area('rim2', (3.5, 2.5, -1), 900, (1, 0.35, 0.45), 2.0),
            area('fill', (-3, -3, -1.5), 90, (1, 0.5, 0.55), 4), area('top', (0, 1, 5), 500, (1, 0.8, 0.8), 2)]

def camera(loc, aim, lens=50):
    d = bpy.data.cameras.new('cam'); d.lens = lens; d.sensor_width = 24
    o = bpy.data.objects.new('cam', d); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o
    aimcam(o, loc, aim); return o

def aimcam(o, loc, aim):
    o.location = loc; o.rotation_euler = (mathutils.Vector(aim) - mathutils.Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
