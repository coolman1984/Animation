import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, heart_lib as H
sc = H.reset(540, 960, 24); objs, root = H.load_heart(); H.lights(); H.camera((1.2, -10.5, 0.6), (0, 0, 0.1), 55)
sc.render.filepath = sys.argv[-1]; t = time.time(); bpy.ops.render.render(write_still=True); print('TIME', round(time.time() - t, 1), {k: len(o.data.polygons) for k, o in objs.items()})
