"""Ray-trace the plates used by template-studio.html (only needed to change the look).
pip install bpy ; python plates.py jar|coin|set [samples] [percent]   -> plates/*.png"""
import bpy, math, sys, pathlib
from mathutils import Vector
what, spp = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 96
out = pathlib.Path(__file__).resolve().parent / "plates"
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = "CYCLES"; cy = sc.cycles
cy.device = "CPU"; cy.samples = spp; cy.use_denoising = True; cy.max_bounces = 14; cy.transmission_bounces = 12
sc.view_settings.view_transform = "Standard"
sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
def world(c, s): b = sc.world.node_tree.nodes["Background"]; b.inputs[0].default_value = (*c, 1); b.inputs[1].default_value = s
def mat(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    for a, v in k.items(): b.inputs[a.replace("_", " ")].default_value = v
    return m
def panel(loc, size, target, power, col=(1, 1, 1)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc); o = bpy.context.object; o.scale = (*size, 1)
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("Z", "Y").to_euler()
    m = bpy.data.materials.new("e"); m.use_nodes = True; n = m.node_tree.nodes; n.clear()
    e = n.new("ShaderNodeEmission"); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = power
    m.node_tree.links.new(e.outputs[0], n.new("ShaderNodeOutputMaterial").inputs[0]); o.data.materials.append(m); o.visible_camera = False; return o
def lathe(pts, m, seg=128):
    v, f = [], []; n = len(pts)
    for i in range(seg):
        a = 2 * math.pi * i / seg; v += [(r * math.cos(a), r * math.sin(a), z) for r, z in pts]
    for i in range(seg):
        for j in range(n - 1): a, b = i * n + j, ((i + 1) % seg) * n + j; f.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); me.validate(); o = bpy.data.objects.new("l", me); sc.collection.objects.link(o)
    me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return o
def cam(loc, target, ortho=None, lens=50):
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); sc.camera = o
    if ortho: c.type = "ORTHO"; c.ortho_scale = ortho
    else: c.lens = lens
    return o
def shoot(name, w, h, alpha=True):
    r = sc.render; r.resolution_x, r.resolution_y = w, h; r.resolution_percentage = int(sys.argv[3]) if len(sys.argv) > 3 else 100; r.film_transparent = alpha; r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGBA" if alpha else "RGB"; r.filepath = str(out / name); bpy.ops.render.render(write_still=True)

if what == "jar":
    world((.5, .6, .55), .10); cy.film_transparent_glass = True; cy.film_transparent_roughness = .2
    def arc(p, q, c, n=10): return [((1-t)**2*p[0]+2*t*(1-t)*c[0]+t*t*q[0], (1-t)**2*p[1]+2*t*(1-t)*c[1]+t*t*q[1]) for t in [k/n for k in range(n+1)]]
    o = [(0, .07), (.45, .05)] + arc((.62, .0), (.88, .28), (.87, .0)) + arc((.88, 2.62), (.71, 3.04), (.88, 2.92), 14)
    for z in (3.12, 3.21, 3.30): o += [(.71, z - .035), (.745, z - .012), (.745, z + .012), (.71, z + .035)]
    o += [(.71, 3.40), (.75, 3.43), (.76, 3.47), (.73, 3.50), (.67, 3.49)]
    i = [(.655, 3.40), (.655, 3.04)] + arc((.655, 3.04), (.82, 2.60), (.82, 2.88), 14) + arc((.82, .34), (.56, .13), (.80, .13)) + [(0, .15)]
    g = mat("glass", Base_Color=(.93, 1, .97, 1), Transmission_Weight=1.0, Roughness=0.0, IOR=1.47)
    lathe(o + i, g)
    panel((-4.2, -1.2, 2.4), (1.1, 6), (0, 0, 1.7), 9); panel((4.4, .6, 2.2), (.7, 6), (0, 0, 1.7), 8, (.75, 1, .85))
    panel((-1.5, -6, 5.5), (1.6, 1.6), (0, 0, 2), 7); panel((0, 5, 5), (6, .5), (0, 0, 2), 5, (.6, 1, .75)); panel((0, 0, 8), (3, 3), (0, 0, 0), 3)
    p = math.radians(8); cam((0, -20 * math.cos(p), 1.75 + 20 * math.sin(p)), (0, 0, 1.75), ortho=4.0); shoot("jar.png", 880, 1600)
elif what == "coin":
    world((1, .95, .85), .35); gold = mat("gold", Base_Color=(1, .62, .16, 1), Metallic=1.0, Roughness=.22)
    root = bpy.data.objects.new("r", None); sc.collection.objects.link(root)
    c = lathe([(0, .05), (.80, .05), (.82, .09), (.96, .09), (1, .06), (1, -.06), (.96, -.09), (.82, -.09), (.80, -.05), (0, -.05)], gold, 96); c.parent = root
    c.data.materials[0] = gold
    for s in (1, -1):
        t = bpy.data.curves.new("t", "FONT"); t.body = "$"; t.size = 1.35; t.extrude = .05; t.bevel_depth = .015; t.align_x = "CENTER"; t.align_y = "CENTER"
        q = bpy.data.objects.new("t", t); sc.collection.objects.link(q); q.parent = root; q.location = (0, 0, .05 * s); q.rotation_euler = (0 if s > 0 else math.pi, 0, 0); t.materials.append(gold)
    panel((-4, -4, 5), (3, 3), (0, 0, 0), 5); panel((5, -2, 1), (1.5, 5), (0, 0, 0), 4, (.8, 1, .85)); panel((0, -6, -3), (5, 1), (0, 0, 0), 2)
    cam((0, -12, 0), (0, 0, 0), ortho=2.3)
    for k in range(12): root.rotation_euler = (math.radians(90 + k * 15), math.radians(9), 0); shoot(f"coin_{k:02d}.png", 220, 220)
elif what == "set":
    world((.02, .03, .025), 1); wall = mat("slat", Base_Color=(.018, .020, .019, 1), Roughness=.55); back = mat("felt", Base_Color=(.006, .007, .007, 1), Roughness=.9)
    top = mat("top", Base_Color=(.012, .013, .013, 1), Roughness=.16)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 6.2, 4)); o = bpy.context.object; o.scale = (40, .1, 40); o.data.materials.append(back)
    for k in range(-34, 35):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(k * .42, 6, 4)); o = bpy.context.object; o.scale = (.24, .28, 40); o.data.materials.append(wall)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 1, -.15)); o = bpy.context.object; o.scale = (30, 5.6, .3); o.data.materials.append(top)
    m = o.modifiers.new("b", "BEVEL"); m.width = .04; m.segments = 4
    G = (.10, 1, .38)
    panel((0, 5.2, .02), (30, .6), (0, 6, 3), 16, G); panel((0, 3.6, 5.2), (5, 3.4), (0, 6, 5.2), 1.7, G)   # edge glow + soft halo behind the jars
    panel((-7, -3, 9), (4, 4), (0, 2, 1), 5, (1, .95, .88)); panel((6, 0, 11), (3, 3), (0, 6, 4), 6, (.8, 1, .9))
    c = cam((0, -24, 5.1), (0, 1, 3.3), lens=52); c.data.sensor_fit = "HORIZONTAL"; c.data.dof.use_dof = True; c.data.dof.focus_distance = 24; c.data.dof.aperture_fstop = .12
    shoot("set.png", 1080, 1920, False)
