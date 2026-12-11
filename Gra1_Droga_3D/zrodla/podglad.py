# Render podglądu modeli (Cycles CPU). python3.11 podglad.py <folder_z_modele.blend>
import sys, os, math, bpy
from mathutils import Vector
D = sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(D, 'modele.blend'))
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 32
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 640, 480
sc.view_settings.view_transform = 'AgX'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (.45, .65, .95, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = .9
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 4.5; sun.data.color = (1, .93, .8); sun.data.angle = 0.06; sun.rotation_euler = (math.radians(50), 0, math.radians(-35))
gm = bpy.data.materials.new('g'); gm.use_nodes = True
gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.12, .3, .05, 1)
bpy.ops.mesh.primitive_plane_add(size=80); gp = bpy.context.active_object; gp.data.materials.append(gm)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
def look(pos, tgt, lens=35):
    cam.location = pos; cam.data.lens = lens
    d = Vector(tgt) - Vector(pos); cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
objs = {o.name: o for o in sc.objects if o.type in ('MESH', 'EMPTY') and o.name not in ('Plane',)}
def only(names):
    for n, o in objs.items(): o.hide_render = n == 'bohater_mixamo' or not any(n.startswith(k) for k in names)
    gp.hide_render = False
shots = [
    (['chata'], (6.5, -8.5, 4.2), (0, 0, 1.6), 35, 'podglad_chata.png'),
    (['dwor'], (17, 24, 13), (0, 0, 1.5), 28, 'podglad_dwor.png'),
    (['bohater', 'h_'], (1.4, -3.6, 1.6), (0, 0, 1.05), 50, 'podglad_bohater.png'),
    (['bohater', 'h_'], (-1.6, 3.4, 1.7), (0, 0, 1.1), 50, 'podglad_bohater_tyl.png'),
    (['bohater_mixamo'], (0, -4.2, .9), (0, 0, .8), 40, 'podglad_mixamo_tpoza.png'),
]
for names, pos, tgt, lens, fn in shots:
    only(names)
    if names == ['bohater_mixamo']:
        for n, o in objs.items(): o.hide_render = n != 'bohater_mixamo'
    look(pos, tgt, lens)
    sc.render.filepath = os.path.join(D, fn); bpy.ops.render.render(write_still=True)
    print('render', fn)
