"""Đồ nghề chung để dựng hình 3D bằng Blender (pip install bpy). Mọi hình đều tự dựng, không dùng mẫu có sẵn."""
import bpy, math, os, sys
from mathutils import Vector

OUT = os.environ.get('OUT', '/tmp/r3d')
os.makedirs(OUT, exist_ok=True)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, color, rough=.4, metal=0., coat=0., sheen=0., emit=None, strength=0., trans=0., spec=.5, alpha=1., bump=0., bump_scale=200., aniso=0., sheen_color=None, coat_rough=.05):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; b = n.get('Principled BSDF')
    def hexc(c):
        if isinstance(c, str):
            c = c.lstrip('#'); c = ''.join(x * 2 for x in c) if len(c) == 3 else c; v = [int(c[i:i+2], 16) / 255 for i in (0, 2, 4)]
            return tuple(((x / 12.92) if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in v) + (1,)
        return tuple(c) + (1,) if len(c) == 3 else c
    s = b.inputs
    s['Base Color'].default_value = hexc(color); s['Roughness'].default_value = rough; s['Metallic'].default_value = metal
    s['Coat Weight'].default_value = coat; s['Coat Roughness'].default_value = coat_rough
    s['Sheen Weight'].default_value = sheen
    if sheen_color: s['Sheen Tint'].default_value = hexc(sheen_color)
    s['Specular IOR Level'].default_value = spec; s['Transmission Weight'].default_value = trans; s['Alpha'].default_value = alpha
    s['Anisotropic'].default_value = aniso
    if emit: s['Emission Color'].default_value = hexc(emit); s['Emission Strength'].default_value = strength
    if bump:
        t = m.node_tree; noise = t.nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = bump_scale
        bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
        t.links.new(noise.outputs[0], bp.inputs['Height']); t.links.new(bp.outputs[0], s['Normal'])
    return m

def _fin(o, m, bevel=0., seg=4, smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35); b.harden_normals = False
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    return o

def box(size, loc=(0, 0, 0), m=None, bevel=.02, rot=(0, 0, 0), seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _fin(o, m, bevel, seg)

def cyl(r, h, loc=(0, 0, 0), m=None, bevel=.01, rot=(0, 0, 0), v=96, r2=None, seg=4):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=rot, vertices=v)
    return _fin(bpy.context.object, m, bevel, seg)

def rbox(w, h, d, r, loc=(0, 0, 0), m=None, bevel=.004, n=12):
    """Tấm bo góc, mặt quay về -y: rộng w, cao h, dày d"""
    P = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); P.append((cx + math.cos(a) * r, cz + math.sin(a) * r))
    o = prism(P, d, m, bevel); o.location = loc
    return o

def manh(f, m, nu=24, nv=16, day=.006, sub=0):
    """Mảnh vỏ cong cho bởi hàm f(u,v) với u,v trong [0,1]"""
    v = [f(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]
    fs = [(i * (nv + 1) + j, i * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j) for i in range(nu) for j in range(nv)]
    me = bpy.data.meshes.new('m'); me.from_pydata(v, [], fs); o = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    if day: q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = day; q.offset = 0
    return o

def tor(R, r, loc=(0, 0, 0), m=None, rot=(0, 0, 0), M=128, N=24):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=M, minor_segments=N)
    return _fin(bpy.context.object, m)

def sph(r, loc=(0, 0, 0), m=None, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, rotation=rot, segments=64, ring_count=32)
    o = bpy.context.object; o.scale = scale
    return _fin(o, m)

def tube(pts, r, m, closed=False, res=12, radii=None, bezier=True):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = res; c.use_fill_caps = True
    if bezier:
        s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
        for i, (bp, p) in enumerate(zip(s.bezier_points, pts)):
            bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
            if radii: bp.radius = radii[i]
    else:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
        for i, (bp, p) in enumerate(zip(s.points, pts)):
            bp.co = (*p, 1)
            if radii: bp.radius = radii[i]
    s.use_cyclic_u = closed
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(m)
    return o

def loft(sections, m, closed_ends=True, sub=2, bevel=0.):
    """sections: danh sách các vòng điểm (cùng số điểm); nối thành vỏ trơn"""
    n = len(sections[0]); v = [p for s in sections for p in s]; f = []
    for i in range(len(sections) - 1):
        for j in range(n):
            a, b = i * n + j, i * n + (j + 1) % n
            f.append((a, b, b + n, a + n))
    if closed_ends: f.append(tuple(reversed(range(n)))); f.append(tuple(range((len(sections) - 1) * n, len(sections) * n)))
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); me.update(); me.validate()
    o = bpy.data.objects.new('l', me); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return o

def prism(profile, width, m, bevel=.02, axis='y', center=0., sub=0, seg=4):
    """Đùn một biên dạng 2D (x,z) theo bề ngang y"""
    n = len(profile); v = [(x, center - width / 2, z) for x, z in profile] + [(x, center + width / 2, z) for x, z in profile]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new('p'); me.from_pydata(v, [], f); me.update()
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    return _fin(o, m, bevel, seg)

def text(s, loc, size, m, rot=(math.pi / 2, 0, 0), extrude=.004, align='CENTER'):
    c = bpy.data.curves.new('tx', 'FONT'); c.body = s; c.size = size; c.extrude = extrude; c.align_x = align; c.align_y = 'CENTER'
    o = bpy.data.objects.new('tx', c); o.location = loc; o.rotation_euler = rot; c.materials.append(m); bpy.context.collection.objects.link(o)
    return o

def area(loc, target, size, power, color=(1, 1, 1), size_y=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = color; l.size = size
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    o = bpy.data.objects.new('a', l); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    return o

def world(strength=.75, duoi=(.16, .035, .03), giua=(.42, .30, .26), tren=(1., .93, .86)):
    """Môi trường chuyển sắc để kim loại có cái mà phản chiếu"""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree
    bg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground')
    co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB')
    mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1
    nt.links.new(co.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
    e = cr.color_ramp.elements; e[0].position = .30; e[0].color = (*duoi, 1); e[1].position = .92; e[1].color = (*tren, 1)
    m = e.new(.52); m.color = (*giua, 1)
    bg.inputs[1].default_value = strength

def vua_khung(ti_le=1., day=.94):
    """Chỉnh ống kính cho vật vừa khít khung hình"""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene; cam = sc.camera; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    def bien():
        X, Y = [], []
        for o in sc.objects:
            if o.type not in ('MESH', 'CURVE') or o.hide_render: continue
            ev = o.evaluated_get(dg); me = ev.to_mesh()
            if not me: continue
            for v in me.vertices:
                p = world_to_camera_view(sc, cam, ev.matrix_world @ v.co); X.append(p.x); Y.append(p.y)
            ev.to_mesh_clear()
        return min(X), max(X), min(Y), max(Y)
    sc.render.resolution_x = 1000; sc.render.resolution_y = int(1000 / ti_le)
    a, b, c, d = bien(); k = max(b - a, d - c) / day
    cam.data.lens /= k
    # tâm mới sau khi phóng
    cx, cy = (a + b) / 2 - .5, (c + d) / 2 - .5
    cam.data.shift_x += cx / k; cam.data.shift_y += cy / k / ti_le

def camera(loc, target, lens=85, shift=(0, 0)):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.shift_x, c.shift_y = shift
    o = bpy.data.objects.new('c', c); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
    return o

def render(name, w, h, spp=64, transparent=True, look='AgX - Medium High Contrast', exposure=0., bounces=8, view='AgX'):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = bounces; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 6
    c.caustics_reflective = c.caustics_refractive = False
    s.render.film_transparent = transparent; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = int(os.environ.get('PCT', 100))
    s.view_settings.view_transform = view
    try: s.view_settings.look = look
    except Exception: pass
    s.view_settings.exposure = exposure
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    s.render.threads_mode = 'AUTO'; s.render.filepath = f'{OUT}/{name}.png'
    bpy.ops.render.render(write_still=True)
    print('XONG', name, flush=True)
