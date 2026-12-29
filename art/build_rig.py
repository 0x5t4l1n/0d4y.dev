"""Builds the 0d4y mirror rig in Blender, saves the .blend, renders a preview and exports the GLB.
Usage: blender -b --python build_rig.py -- glyphs.json out_dir"""
import json, math, os, sys
import bpy
from mathutils import Vector

src, out = sys.argv[sys.argv.index("--") + 1:][:2]
data = json.load(open(src))
W = data["width"]
SEAT = 0.17  # height of a seated module above the bridge centre

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def material(name, rgb, metallic, roughness, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*[(c / 255) ** 2.2 for c in rgb], 1)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    b.inputs["Alpha"].default_value = alpha
    if alpha < 1:
        m.surface_render_method = "BLENDED"
    return m

MAT = {
    "ceramic": material("ceramic", (244, 244, 244), 0, .42),
    "aluminium": material("aluminium", (192, 192, 192), 1, .34),
    "ink": material("ink", (17, 17, 17), 0, .5),
    "accent": material("accent", (40, 85, 160), 0, .25),
    "glass": material("glass", (40, 85, 160), 0, .06, .22),
}
export, mirrored = (bpy.data.collections.new(n) for n in ("rig", "mirror_preview"))
for c in (export, mirrored):
    scene.collection.children.link(c)

def activate(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o

def smooth(o, deg=35):
    activate(o)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(deg))
    n = o.modifiers.new("n", "WEIGHTED_NORMAL")  # keeps the large faces flat next to the rounded edges
    n.keep_sharp, n.weight = True, 100
    bpy.ops.object.modifier_apply(modifier="n")

def plate(name, outline, depth, bevel, mat, y, parent, segs=2):
    """Extrudes a 2D outline (x, z) towards the viewer (-y) with a rounded edge."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.fill_mode = "2D", "BOTH"
    cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.offset = depth / 2 - bevel, bevel, segs, -bevel
    for ring in outline:
        sp = cu.splines.new("POLY")
        sp.points.add(len(ring) - 1)
        for p, (x, z) in zip(sp.points, ring):
            p.co = (x, z, 0, 1)
        sp.use_cyclic_u = True
    o = bpy.data.objects.new(name, cu)
    export.objects.link(o)
    activate(o)
    bpy.ops.object.convert(target="MESH")
    o = bpy.context.object
    o.data.name = name
    o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=.0004)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    o.data.materials.clear()
    o.data.materials.append(MAT[mat])
    smooth(o)
    o.location.y = y
    o.parent = parent
    return o

def cylinder(name, r, h, loc, mat, parent, bevel=.012, verts=28):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=verts, location=loc)
    o = bpy.context.object
    for c in o.users_collection:
        c.objects.unlink(o)
    export.objects.link(o)
    o.name = o.data.name = name
    b = o.modifiers.new("b", "BEVEL"); b.width, b.segments, b.limit_method = bevel, 2, "ANGLE"
    activate(o); bpy.ops.object.modifier_apply(modifier="b")
    o.data.materials.append(MAT[mat]); smooth(o)
    o.parent = parent
    return o

def slab(name, size, loc, mat, bevel):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    for c in o.users_collection:
        c.objects.unlink(o)
    export.objects.link(o)
    o.name = o.data.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("b", "BEVEL"); b.width, b.segments = bevel, 3
    bpy.ops.object.modifier_apply(modifier="b")
    o.data.materials.append(MAT[mat]); smooth(o)
    return o

PINS = {"zero": (.7,), "d": (.7,), "four": (.98,), "y": (.72,)}
for g in data["glyphs"]:
    root = bpy.data.objects.new(f"module_{g['name']}", None)
    export.objects.link(root)
    root.location = (g["x"] - W / 2, 0, SEAT)
    L = g["layers"]
    plate(f"{g['name']}_back", L["back"], .14, .025, "ink", .30, root)
    plate(f"{g['name']}_mid", L["mid"], .16, .02, "aluminium", .13, root)
    plate(f"{g['name']}_front", L["front"], .34, .045, "ceramic", -.14, root, 3)
    plate(f"{g['name']}_inlay", L["inlay"], .08, .012, "aluminium", -.30, root, 1)
    if "slash" in L:
        plate("zero_slash", L["slash"], .30, .03, "accent", -.10, root)
    for i, px in enumerate(PINS[g["name"]]):
        cylinder(f"{g['name']}_pin", .085, .5, (px, 0, -.12), "aluminium", root)
        cylinder(f"collar_{g['name']}", .17, .20, (g["x"] - W / 2 + px, 0, 0), "aluminium", None)

slab("bridge", (W + .7, 1.35, .10), (0, 0, 0), "glass", .045)
for s in (-1, 1):
    slab(f"clamp_{'l' if s < 0 else 'r'}", (.16, 1.47, .26), (s * (W / 2 + .38), 0, 0), "aluminium", .04)

os.makedirs(out, exist_ok=True)
bpy.ops.object.select_all(action="DESELECT")
for o in export.all_objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(out, "rig.raw.glb"), use_selection=True, export_format="GLB",
                          export_texcoords=False, export_animations=False, export_yup=True)
tris = sum(len(p.vertices) - 2 for o in export.all_objects if o.type == "MESH" for p in o.data.polygons)

# The mirrored half is made in the browser from the same meshes. Here it exists only for the preview render.
swap = {"ceramic": "aluminium", "aluminium": "ink", "ink": "ceramic", "accent": "accent"}
flip = bpy.data.objects.new("mirror", None); mirrored.objects.link(flip); flip.scale.z = -1
for o in list(export.all_objects):
    if o.parent and o.type == "MESH":
        c = o.copy(); c.data = o.data.copy(); mirrored.objects.link(c)
        c.data.materials[0] = MAT[swap[o.data.materials[0].name]]
        c.parent = flip; c.location = o.parent.location + o.location

def light(name, loc, size, power):
    l = bpy.data.lights.new(name, "AREA"); l.size, l.energy = size, power
    o = bpy.data.objects.new(name, l); scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
light("key", (-5, -6, 7), 5, 900); light("fill", (7, -5, 2), 6, 350); light("under", (0, -4, -6), 6, 250)
w = bpy.data.worlds.new("w"); scene.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .55
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); scene.collection.objects.link(cam)
cam.data.lens = 60; cam.location = (-6.2, -13.5, 3.4)
cam.rotation_euler = (-cam.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam
scene.render.engine = "CYCLES"; scene.cycles.samples = 24; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 960, 720
scene.render.film_transparent = True
scene.view_settings.view_transform = "Standard"
scene.render.filepath = os.path.join(out, "preview.png")
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "0d4y-rig.blend"))
bpy.ops.render.render(write_still=True)
print("TRIS", tris)
