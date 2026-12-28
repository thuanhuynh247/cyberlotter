"""Hình chính cho poster Bingo: năm quả bóng B I N G O, lồng quay, mặt trời, thẻ giấy. TEX=thư mục ảnh thẻ, OUT=nơi ghi. Chạy: python poster_bingo.py [poster|chu]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import bingo as BG, numpy as np, random
from mathutils import Matrix, Quaternion, Euler
pi = math.pi; TEX = os.environ.get('TEX', '/tmp/tex'); FONT = os.environ.get('FONT', '')
MAU = {'B': '#1766d6', 'I': '#d81f33', 'N': '#7a35b8', 'G': '#11914a', 'O': '#f08a00'}
_f = {}
def mau(k): 
    if k not in _f: _f[k] = mat('m' + k, MAU[k], .10, coat=1)
    return _f[k]
def bong(k, chu, loc, r, nghieng=(0, 0), xoay=0, co=None): # bóng có mặt trắng in chữ, quay về phía máy ảnh rồi nghiêng chút
    if 'w' not in _f: _f['w'] = mat('w', '#fffdf6', .32, coat=.7); _f['m'] = mat('muc', '#0c1b33', .35, coat=.6)
    g = bpy.data.objects.new('bong', None); bpy.context.collection.objects.link(g)
    o = sph(1, (0, 0, 0), mau(k)); a = manh(lambda u, t: tuple(1.004 * x for x in (math.sin(t * .74) * math.cos(u * 2 * pi), -math.cos(t * .74), math.sin(t * .74) * math.sin(u * 2 * pi))), _f['w'], 96, 14, 0)
    c = bpy.data.curves.new('tx', 'FONT'); c.body = chu; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.resolution_u = 24; c.fill_mode = 'FRONT'
    if FONT: c.font = bpy.data.fonts.load(FONT, check_existing=True)
    t = bpy.data.objects.new('tx', c); bpy.context.collection.objects.link(t); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); X = [v.co.x for v in bm.verts]; Y = [v.co.y for v in bm.verts]; k2 = (co or (.92 if len(chu) == 1 else .74)) / (max(Y) - min(Y)); cx, cy = (max(X) + min(X)) / 2, (max(Y) + min(Y)) / 2
    for v in bm.verts: v.co.x = (v.co.x - cx) * k2; v.co.y = (v.co.y - cy) * k2
    for ax in (0, 1): # chia nhỏ rồi ép lên mặt cầu
        for q in np.arange(-.8, .81, .08):
            n = Vector((1, 0, 0) if ax == 0 else (0, 1, 0)); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=n * q, plane_no=n)
    for v in bm.verts: x, y = v.co.x, v.co.y; v.co = Vector((x, -math.sqrt(max(0, 1.008 ** 2 - x * x - y * y)), y))
    bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(_f['m'])
    for q in me.polygons: q.use_smooth = True
    me.normals_split_custom_set_from_vertices([v.co.normalized() for v in me.vertices]); # chữ bóng đều như mặt cầu
    T = bpy.data.objects.new("chu", me); bpy.context.collection.objects.link(T)
    for p in (o, a, T): p.parent = g
    g.scale = (r, r, r); g.location = loc; g.rotation_euler = Euler((math.radians(nghieng[1]), math.radians(xoay), math.radians(nghieng[0])), 'YXZ'); return g
def the(tep, w, loc, rot, cong=.10): # tờ thẻ giấy hơi cong
    im = bpy.data.images.load(os.path.join(TEX, tep)); h = w * im.size[1] / im.size[0]; nu, nv = 30, 30; V = []; F = []
    for i in range(nu + 1):
        for j in range(nv + 1): u, v = i / nu, j / nv; V.append(((u - .5) * w, -cong * w * (1 - (2 * u - 1) ** 2) * .9 + .05 * w * math.sin(v * 3), (v - .5) * h))
    for i in range(nu):
        for j in range(nv): a = i * (nv + 1) + j; F.append((a, a + nv + 1, a + nv + 2, a + 1))
    me = bpy.data.meshes.new('the'); me.from_pydata(V, [], F); uv = me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth = True
        for li, vi in zip(p.loop_indices, p.vertices): uv.data[li].uv = ((vi // (nv + 1)) / nu, (vi % (nv + 1)) / nv)
    m = mat('g' + tep, '#ffffff', .55, spec=.3); n = m.node_tree.nodes; t = n.new('ShaderNodeTexImage'); t.image = im; m.node_tree.links.new(t.outputs[0], n.get('Principled BSDF').inputs['Base Color']); me.materials.append(m)
    o = bpy.data.objects.new('the', me); bpy.context.collection.objects.link(o); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .012; o.location = loc; o.rotation_euler = tuple(math.radians(a) for a in rot); return o
def long(loc, k): # lồng quay lấy từ khung thứ 24 của chuyển động
    ghi, goc = BG.mo_phong(); v = mat('vang', '#ffc654', .20, 1); do = mat('son', '#b8101a', .16, coat=1); go = mat('go', '#2a0a06', .3, coat=.6); G = bpy.data.objects.new('L', None); bpy.context.collection.objects.link(G); g = bpy.data.objects.new('q', None); bpy.context.collection.objects.link(g); a = []; ds = []; f = 27; RL = 1.
    for i in range(18): q = i / 18 * 2 * pi; ds.append(tube([(math.cos(t) * RL, math.sin(t) * RL * math.cos(q), math.sin(t) * RL * math.sin(q)) for t in np.linspace(.13, pi - .13, 60)], .0125, v, bezier=False))
    for x in (-.78, -.42, 0, .42, .78): ds.append(tor(math.sqrt(1 - x * x), .0125 if x else .024, (x, 0, 0), v, (0, pi / 2, 0), M=160, N=12))
    for s in (-1, 1): ds.append(cyl(.16, .05, (s * .99, 0, 0), v, .015, (0, pi / 2, 0)))
    ds += [cyl(.045, .74, (1.40, 0, 0), v, .01, (0, pi / 2, 0)), box((.06, .10, .62), (1.74, 0, .27), v, .02), cyl(.042, .34, (1.93, 0, .54), v, .01, (0, pi / 2, 0)), sph(.115, (2.06, 0, .54), do)]
    for o in ds: o.parent = g
    g.rotation_euler = (-.55, 0, 0); a.append(g); a.append(cyl(.05, .36, (-1.16, 0, 0), v, .01, (0, pi / 2, 0)))
    for s in (-1, 1): x = s * 1.24; a += [tube([(x, 0, 0), (x + s * .02, 0, -.5), (x + s * .10, 0, -1.18)], .062, v), sph(.10, (x, 0, 0), v), cyl(.17, .06, (x + s * .10, 0, -1.19), v, .02)]
    a += [rbox(3.30, .30, 1.35, .10, (0, 0, -1.37), do, .03), rbox(3.36, .05, 1.41, .02, (0, 0, -1.235), v, .015), rbox(3.42, .07, 1.47, .02, (0, 0, -1.53), v, .015)]
    rnd = random.Random(2); tr = mat('trang', '#fffaf0', .35, coat=.6); me = {}
    for i in range(BG.N):
        c = 'BINGO'[i % 5]
        if c not in me:
            o = sph(BG.RB, (0, 0, 0), mau(c)); bpy.context.view_layer.update(); me[c] = o.data; o.data.materials.append(tr)
            for p in o.data.polygons:
                if abs(p.center.normalized().z) > .80: p.material_index = 1
            bpy.data.objects.remove(o)
        o = bpy.data.objects.new('b', me[c]); bpy.context.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Quaternion((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1)), rnd.uniform(0, 6)); o.location = ghi[f][i]; a.append(o)
    for o in a: o.parent = G
    G.location = loc; G.scale = (k, k, k); G.rotation_euler = (0, 0, math.radians(-7)); return G
def nen(x0, x1, z0, z1, y): # nền xanh nước sâu với hoa văn chữ Λ của AT Solution
    m = mat('nen', '#0b2238', .75, spec=.2); bpy.ops.mesh.primitive_plane_add(size=1, location=((x0 + x1) / 2, y, (z0 + z1) / 2), rotation=(pi / 2, 0, 0)); o = bpy.context.object; o.scale = (x1 - x0, z1 - z0, 1); o.data.materials.append(m)
    V = []; F = []; b = .62; r = .17; d = .030
    for i, x in enumerate(np.arange(x0, x1, b)):
        for j, z in enumerate(np.arange(z0, z1, b)):
            for s in (-1, 1):
                p = [(x, z + r * .5), (x + s * r, z - r * .5)]; n = (d, 0); q = len(V)
                for (px, pz) in ((p[0][0], p[0][1] + d), (p[1][0], p[1][1] + d), (p[1][0], p[1][1] - d), (p[0][0], p[0][1] - d)): V.append((px, y - .05, pz)); V.append((px, y, pz))
                F += [(q, q + 2, q + 4, q + 6), (q, q + 1, q + 3, q + 2), (q + 4, q + 5, q + 7, q + 6)]
    me = bpy.data.meshes.new('lam'); me.from_pydata(V, [], F); me.materials.append(mat('lam', '#133454', .7, spec=.25)); o = bpy.data.objects.new('lam', me); bpy.context.collection.objects.link(o)
def poster(ngang=False):
    reset(); _f.clear(); world(.42, (.006, .014, .03), (.05, .07, .12), (.62, .70, .82))
    nen(-9, 9, -4, 7, 4.2)
    sx, sz, R = (0, .15, 2.32) if not ngang else (2.1, .55, 2.45)
    cyl(R, .24, (sx, 3.0, sz), mat('troi', '#b5070f', .9, spec=.08, emit=(.8, .008, .006), strength=.10), .04, (pi / 2, 0, 0), v=320); v = mat('v2', '#ffbe45', .22, 1); tor(R + .10, .035, (sx, 2.95, sz), v, (pi / 2, 0, 0), M=320, N=14)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -1.78)); bpy.context.object.data.materials.append(mat('san', '#071a2d', .16, coat=1, coat_rough=.06))
    if not ngang:
        long((.66, 0, -.10), 1.04)
        the('songcham.png', 1.72, (-2.02, -.55, -.26), (-7, -19, -10)); the('vuixuan.png', 1.72, (-1.74, -.95, -.30), (-7, -4, -6)); the('mattroi.png', 1.80, (-1.30, -1.42, -.36), (-8, 11, 4))
        for i, (c, dz, ng, x) in enumerate((('B', -.02, (-10, 4), -7), ('I', .16, (6, 5), 5), ('N', .03, (-3, 6), -4), ('G', .18, (8, 4), 6), ('O', .0, (12, 5), -6))): bong(c, c, (-2.26 + i * 1.13, -1.2, 2.62 + dz), .545, ng, x)
        for a in (('G', '58', (2.42, -1.75, -1.42), .36, (14, 10), 10), ('B', '7', (.62, -1.95, -1.50), .28, (-10, 12), -14), ('N', '42', (1.50, -2.2, -1.53), .25, (6, 14), 8), ('O', '64', (2.62, -.6, 1.05), .23, (22, -10), 18), ('I', '23', (-2.72, -.2, 1.28), .20, (-24, -8), -20)): bong(*a)
        area((-4.5, -7, 6.5), (0, 0, .4), 3.2, 760, (1, .96, .90)); area((5, -4, 3), (.6, 0, 0), 1.4, 260, (1, .78, .55), 3); area((0, 2.2, 5.5), (0, 0, 1), 3, 260, (.75, .85, 1)); area((-2.6, -8, 2.6), (-1.6, -1, -.4), 2.2, 210, (1, .98, .95)); area((0, .8, -1.2), (0, 3, .4), 3.4, 70, (1, .45, .30), .6); area((-1, -8, -.4), (0, 0, -.6), 3, 90, (.9, .95, 1))
        camera((0, -17, .75), (0, 0, .30), 74); bpy.context.scene.camera.data.sensor_width = 36
        render('poster', 2160, 2700, int(os.environ.get('SPP', 40)), False, 'AgX - Medium High Contrast', .22, 6)
def chu(): # từng quả bóng chữ rời, nền trong, dùng cho trang web
    for c, ng, x in (('B', (-10, 4), -7), ('I', (6, 5), 5), ('N', (-3, 6), -4), ('G', (8, 4), 6), ('O', (12, 5), -6)):
        reset(); _f.clear(); world(.8, (.08, .08, .14), (.42, .40, .42), (1, .97, .92)); bong(c, c, (0, 0, 0), 1, ng, x)
        area((-3, -5, 4.5), (0, 0, 0), 2.2, 420, (1, .98, .94)); area((4, -2, -1), (0, 0, 0), 1.6, 150, (1, .85, .7)); area((0, 3, 4), (0, 0, 0), 2, 260); camera((0, -12, 0), (0, 0, 0), 85); vua_khung(1, .97); render(f'chu-{c.lower()}', 480, 480, 40, look='None', view='Khronos PBR Neutral', exposure=-.1)
if __name__ == '__main__':
    for t in sys.argv[1:] or ('poster', 'chu'): {'poster': poster, 'chu': chu}[t]()
