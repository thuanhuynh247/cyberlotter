"""Sân khấu, bục, cành mai, lụa nền vé. Chạy: OUT=thu_muc python san_khau.py [ten ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
import numpy as np, random
pi = math.pi

def luoi(X, Y, Z, m, smooth=True):
    """Mảng 2D toạ độ -> lưới"""
    nu, nv = X.shape
    me = bpy.data.meshes.new('g'); v = np.stack([X, Y, Z], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(nu - 1), np.arange(nv - 1), indexing='ij'); a = (i * nv + j).ravel()
    f = np.stack([a, a + 1, a + nv + 1, a + nv], -1)
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel().astype(np.float32))
    me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32))
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 4, dtype=np.int32))
    me.update(); me.validate(); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    o = bpy.data.objects.new('g', me); bpy.context.collection.objects.link(o); me.materials.append(m)
    return o

def nhieu(x, seed, k=6):
    r = np.random.RandomState(seed); o = 0
    for i in range(k): o = o + np.sin(x * r.uniform(.25, 2.2) + r.uniform(0, 6.28)) * r.uniform(.3, 1)
    return o / k

MAU = {
    'do':   dict(nhung='#7d0612', sang='#d8303a', san='#3c0308', den=(1, .74, .52), vien=(1, .45, .20), nen=(.05, .008, .008)),
    'hoi':  dict(nhung='#0c86ab', sang='#8fe9ff', san='#06384f', den=(1, .90, .74), vien=(1, .72, .35), nen=(.02, .07, .09)),
    'xanh': dict(nhung='#0b2a86', sang='#6fa4ff', san='#040d2e', den=(1, .80, .56), vien=(.35, .55, 1), nen=(.006, .012, .05)),
}

def san(kieu):
    c = MAU[kieu]; reset()
    world(.35, tuple(x * .6 for x in c['nen']), c['nen'], tuple(x * 3 for x in c['nen']))
    nh = mat('nhung', c['nhung'], .78, sheen=.55, sheen_color=c['sang'], bump=.10, bump_scale=70, spec=.25); nd = mat('diem', c['nhung'], .8, sheen=.28, sheen_color=c['sang'], bump=.10, bump_scale=70, spec=.2); v = mat('vang', '#ffbe45', .22, 1)
    # màn sau: nếp gấp sâu dần xuống dưới
    x = np.linspace(-15, 15, 1500); z = np.linspace(-.05, 11, 40); X, Z = np.meshgrid(x, z, indexing='ij')
    ph = X * 3.6 + 1.6 * nhieu(X * .9, 1) + .10 * np.sin(Z * .5 + X)
    A = .20 + .24 * (1 - Z / 11); fold = np.sign(np.sin(ph)) * np.abs(np.sin(ph)) ** .75
    luoi(X, 6 + A * fold + .10 * np.sin(ph * 2.3 + .7) - .25 * nhieu(X * .5, 3), Z, nh)
    # hai cánh gà vén
    for s in (-1, 1):
        t = np.linspace(0, 1, 420); h = np.linspace(0, 1, 110); T, H = np.meshgrid(t, h, indexing='ij'); zz = H * 10.4
        that = np.exp(-((zz - 3.1) / 1.25) ** 2)            # chỗ thắt
        rong = 5.4 - 3.9 * that - 1.9 * np.clip((3.1 - zz) / 3.1, 0, 1) ** .7
        trong = 6.2 + 1.0 * np.clip((zz - 3.1) / 7.3, 0, 1) ** 1.6 * -2.6
        xx = 9.1 - rong * (1 - T); n = 11
        d = (.30 - .20 * that) * np.sin(T * n * 2 * pi + 1.2 * np.sin(H * 3)) + .06 * np.sin(T * 47 + H * 6)
        luoi(s * (xx - .4), 2.2 + d + .5 * that, zz, nh)
        tor(.92, .085, (s * 7.95, 2.35, 3.1), v, (math.radians(72), math.radians(s * 12), 0)); 
        for k in range(3): tube([(s * (7.12 - .05 * k), 1.75 - .05 * k, 3.05), (s * (7.02 + .10 * k), 1.55, 2.3), (s * (7.06 + .14 * k), 1.55, 1.75)], .035, v)
        for k in range(26):
            a = k / 26 * 2 * pi; tube([(s * 7.14 + math.cos(a) * .06, 1.55 + math.sin(a) * .06, 1.82), (s * 7.14 + math.cos(a) * .13, 1.55 + math.sin(a) * .13, 1.12)], .016, v, bezier=False)
    # diềm võng phía trên, viền vàng
    for i in range(-3, 4):
        W = 2.35; u = np.linspace(-1, 1, 160); w = np.linspace(0, 1, 90); U, V = np.meshgrid(u, w, indexing='ij'); y0 = 1.6 - .22 * (i % 2)
        vong = (1 - U ** 2) * 1.0
        zz = 8.62 - V * (.35 + 1.45 * (1 - np.abs(U) ** 2.2)) - .10 * vong
        d = .12 * np.sin(V * 34 + 2.2 * U ** 2 + .5 * np.sin(U * 4 + i)) * (.35 + .65 * np.sqrt(np.clip(1 - U ** 2, 0, 1))) + .42 * np.sin(V * pi * .62) * (1 - U ** 2)
        luoi(i * 3.75 + U * W, y0 - d, zz, nd)
        pts = [(i * 3.75 + a * W, y0 - .42 * math.sin(pi * .62) * (1 - a * a) - .02, 8.62 - (.35 + 1.45 * (1 - abs(a) ** 2.2)) - .10 * (1 - a * a)) for a in np.linspace(-1, 1, 41)]
        tube(pts, .040, v, bezier=False)
        for a in np.linspace(-.985, .985, 120):
            px, pz = i * 3.75 + a * W, 8.62 - (.35 + 1.45 * (1 - abs(a) ** 2.2)) - .10 * (1 - a * a); py = y0 - .42 * math.sin(pi * .62) * (1 - a * a) - .02
            tube([(px, py, pz), (px, py - .01, pz - .20)], .012, v, bezier=False)
    # vòng đèn bóng tròn phía sau
    R = 4.35; C = (0, 4.9, 2.05); a0, a1 = math.radians(-24), math.radians(204)
    vong = lambda r, y=0.: [(C[0] + math.cos(a) * r, C[1] + y, C[2] + math.sin(a) * r) for a in np.linspace(a0, a1, 160)]
    tube(vong(R), .13, v, bezier=False); tube(vong(R - .36), .035, v, bezier=False); tube(vong(R + .36), .035, v, bezier=False)
    bd = mat('bong', '#fff', emit=(1, .72, .38), strength=9); tube(vong(R - .20, .10), .022, mat('neon', '#fff', emit=(1, .45, .12), strength=5), bezier=False)
    for a in np.linspace(a0 + .02, a1 - .02, 58): sph(.066, (C[0] + math.cos(a) * R, C[1] - .15, C[2] + math.sin(a) * R), bd)
    # sàn bóng, bệ tròn hai bậc
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); o = bpy.context.object; o.data.materials.append(mat('san', c['san'], .13, coat=1, coat_rough=.04, bump=.012, bump_scale=2.2))
    sm = mat('be', c['san'], .16, coat=1)
    for r, h0, h1 in ((6.6, 0, .16), (5.7, .16, .32)):
        cyl(r, h1 - h0, (0, 2.4, (h0 + h1) / 2), sm, .02, v=256); tor(r, .030, (0, 2.4, h1 - .012), v, M=256, N=12); tor(r + .004, .012, (0, 2.4, h0 + .035), mat('led', '#fff', emit=(1, .45, .12), strength=4.5), M=256, N=8)
    if kieu == 'hoi': # chùm bóng bay hai bên
        rnd = random.Random(3); BB = ['#ff5a3c', '#ffc21a', '#ffffff', '#ff7fa8', '#ff9a2e', '#7ed957']
        for s_ in (-1, 1):
            for k in range(15):
                x = s_ * (6.5 + rnd.uniform(-1.25, 1.35)); z = 5.0 + rnd.uniform(-1.5, 1.8); y = .3 + rnd.uniform(-.9, .8); R = rnd.uniform(.40, .60)
                b = mat(f'bb{s_}{k}', BB[k % 6], .12, coat=1, spec=.6); sph(R, (x, y, z), b, (1, 1, 1.18)); cyl(.06, .09, (x, y, z - R * 1.20), b, 0, r2=.02, v=24)
                tube([(x, y, z - R * 1.22), (x + rnd.uniform(-.2, .2), y, (z + 1.2) / 2), (s_ * 6.5 + rnd.uniform(-.1, .1), .4, .9)], .010, mat('day', '#fff3d8', .6))
    # ánh sáng
    area((0, -5, 10.5), (0, 5, 3.5), 5, 820, c['den'], 2.5)
    for s in (-1, 1): area((s * 9, -4, 8.5), (s * 5, 5, 3), 2.2, 560, c['den']); area((s * 9.4, -3.5, 6), (s * 7.4, 2.4, 3), 1.6, 300, c['vien'])
    area((0, 3.6, 3.2), (0, 6.6, 3.4), 3.2, 190, (1, .50, .20)); area((0, -7, 5), (0, 1.6, 8), 7, 170, c['den'], 1.5)
    camera((0, -13.2, 2.55), (0, 5, 3.62), 33)
    render(f'san-{kieu}', 1920, 1080, int(os.environ.get('SPP', 32)), False, 'AgX - Medium High Contrast', .0, 5)

def buc(kieu, ten, H, W):
    c = MAU[kieu]; reset(); world(.6, (.22, .07, .04), (.62, .40, .28), (.42, .26, .20))
    v = mat('vang', '#ffc654', .24, 1); th = mat('than', {'do': '#8a0810', 'xanh': '#0a2478', 'hoi': '#d2451c'}[kieu], .22, coat=1)
    cyl(1.0, H - .10, (0, 0, (H - .10) / 2), th, .004, v=256); cyl(1.045, .085, (0, 0, H - .0425), v, .018, v=256, seg=6); cyl(1.0, .012, (0, 0, H + .002), mat('mat', {'do': '#7a0810', 'xanh': '#0c2a86', 'hoi': '#b8380f'}[kieu], .55, spec=.15), .004, v=256)
    cyl(1.045, .055, (0, 0, .0275), v, .014, v=256); tor(1.008, .010, (0, 0, H - .115), mat('led', '#fff', emit=(1, .50, .15), strength=5), M=256, N=8)
    area((-2.6, -4, 3.4), (0, 0, H), 2.4, 260, (1, .92, .82)); area((2.8, -3.6, 1.6), (0, 0, H / 2), 1.0, 110, (1, .75, .5), 2.4); area((3.2, 1.2, 1.4), (0, 0, H / 2), .6, 260, (1, .55, .22), 2); area((-3.2, 1.2, 1.4), (0, 0, H / 2), .6, 260, (1, .55, .22), 2); area((0, -7, .6), (0, 0, H / 2), 2.5, 90, (1, .85, .65), .5)
    camera((0, -9, 1.25 + H / 2), (0, 0, H / 2), 80); vua_khung(W, .985); render(ten, 1200, int(1200 / W), 72, look='AgX - Medium High Contrast')

def mai():
    reset(); world(.8, (.35, .22, .12), (.7, .55, .40), (1, .95, .85)); rnd = random.Random(11)
    go = mat('go', '#4a2a17', .75, bump=.6, bump_scale=30); cv = mat('canh', '#ffc400', .5, spec=.3); nh = mat('nhuy', '#d9480f', .5); xanh = mat('dai', '#7f9a2e', .5)
    # hoa mẫu
    vs, fs, ms = [], [], []
    for k in range(5):
        a = k / 5 * 2 * pi; n = 9; b = len(vs)
        for i in range(n + 1):
            for j in range(n + 1):
                t = i / n; u = j / n * 2 - 1; r = .05 + .30 * t * (1 - .16 * u * u * t); w = .200 * math.sin(pi * (.09 + .80 * t)) ** .60
                px, py = r - .018 * t * t * (1 - abs(u)) * 1.2, u * w; pz = .10 * t ** 1.6 + .045 * u * u * t + .010 * math.sin(u * 3 + k) * t
                vs.append((px * math.cos(a) - py * math.sin(a), px * math.sin(a) + py * math.cos(a), pz + (k % 2) * .006))
        for i in range(n):
            for j in range(n): q = b + i * (n + 1) + j; fs.append((q, q + 1, q + n + 2, q + n + 1)); ms.append(0)
    me = bpy.data.meshes.new('hoa'); me.from_pydata(vs, [], fs)
    for p in me.polygons: p.use_smooth = True
    me.materials.append(cv)
    nhuy = []
    for i in range(18):
        a = i * 2.4; l = .07 + .05 * (i % 3) / 2; nhuy.append(((math.cos(a) * l, math.sin(a) * l, .115 + .02 * (i % 2))))
    def hoa3(p, huong, k):
        q = Vector(huong).to_track_quat('Z', 'Y').to_matrix().to_4x4(); from mathutils import Matrix
        M = Matrix.Translation(p) @ q @ Matrix.Rotation(rnd.uniform(0, 6), 4, 'Z') @ Matrix.Scale(k, 4)
        o = bpy.data.objects.new('h', me); o.matrix_world = M; bpy.context.collection.objects.link(o); m2 = o.modifiers.new('s', 'SUBSURF'); m2.render_levels = m2.levels = 1
        for n in nhuy: tube([M @ Vector((0, 0, .02)), M @ Vector(n)], .0042 * k, nh, bezier=False); sph(.0125 * k, M @ Vector(n), nh)
    def nu3(p, huong, k):
        q = Vector(huong).to_track_quat('Z', 'Y'); d = Vector(huong).normalized(); sph(.085 * k, Vector(p) + d * .09 * k, cv, (.8, .8, 1.15), q.to_euler()); sph(.06 * k, Vector(p) + d * .02 * k, xanh, (1, 1, .8), q.to_euler())
    nhanh = [([(-3.4, 0, 1.9), (-2.3, .05, 1.55), (-1.2, -.05, 1.62), (0, .05, 1.20), (1.2, 0, 1.18), (2.3, .1, .72)], .13, .030),
             ([(-2.0, 0, 1.55), (-1.5, -.1, .95), (-1.35, 0, .30), (-.95, -.1, -.35)], .075, .022), ([(-.5, 0, 1.42), (.0, .1, 1.95), (.75, 0, 2.15), (1.25, 0, 2.5)], .065, .020),
             ([(.5, 0, 1.2), (.75, -.1, .62), (1.25, 0, .15)], .055, .020), ([(-2.6, 0, 1.68), (-2.5, .1, 1.0), (-2.75, 0, .3), (-2.6, 0, -.3)], .06, .020), ([(-1.4, 0, 1.62), (-1.1, 0, 2.15), (-.75, .05, 2.45)], .05, .018)]
    from mathutils.geometry import interpolate_bezier
    for pts, r0, r1 in nhanh:
        tube(pts, 1, go, radii=[r0 + (r1 - r0) * i / (len(pts) - 1) for i in range(len(pts))]); P = [Vector(p) for p in pts]
        seg = len(P) - 1; n = int(seg * 2.0)
        for i in range(n):
            t = (i + .6 + rnd.uniform(-.2, .2)) / n * seg; k = min(seg - 1, int(t)); q = P[k].lerp(P[k + 1], t - k); d = Vector((rnd.uniform(-.8, .8), rnd.uniform(-1.2, -.6), rnd.uniform(-.5, .8)))
            if rnd.random() < .70: hoa3(q + d.normalized() * .14, d, rnd.uniform(.82, 1.22))
            else: nu3(q + d.normalized() * .05, d, rnd.uniform(.8, 1.2))
        nu3(P[-1], P[-1] - P[-2], 1.1)
    area((-3, -5, 5), (0, 0, 1), 3, 520, (1, .95, .85)); area((4, -3, 1), (0, 0, 1), 2, 200, (1, .8, .55)); area((2, 3, 4), (0, 0, 1), 1.5, 420, (1, .7, .35))
    camera((.6, -13, 1.2), (0, 0, 1), 70); vua_khung(1.45, .99); render('mai', 1450, 1000, 64, look='None', exposure=-.55, view='Standard')

def bieu_tuong(tep_chu):
    """Biểu tượng Xổ Số Vui: ba quả cầu số và tấm vé"""
    reset(); world(.7, (.20, .05, .04), (.55, .36, .26), (1, .94, .86)); f = bpy.data.fonts.load(tep_chu)
    vg = mat('vang', '#ffbe45', .16, 1); do = mat('do', '#c20f1b', .14, coat=1); tr = mat('trang', '#fdf8ee', .16, coat=1); muc = mat('muc', '#8a0a12', .3); kem = mat('kem', '#fff6e0', .4)
    def cau(R, p, m, so, ms, rot):
        sph(R, p, m); d = Vector((0, -12, 1.2)) - Vector(p); q = d.to_track_quat('Z', 'Y'); n = d.normalized()
        A = math.radians(36); M = q.to_matrix()
        def chom(u, v): t = A * u; a = v * 2 * pi * 1.004; return tuple(Vector(p) + M @ Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t))) * R * 1.006)
        manh(chom, kem, 24, 128, 0); tor(R * math.sin(A) * 1.01, R * .03, Vector(p) + n * (R * math.cos(A) * 1.01), vg, q.to_euler())
        t = text(so, Vector(p) + n * (R * .985), R * 1.24, ms, (0, 0, 0), .05); t.data.font = f; t.data.bevel_depth = .008; t.rotation_euler = (q @ __import__('mathutils').Quaternion((0, 0, 1), rot)).to_euler()
    # vé phía sau
    P = []
    W, H, k = 3.3, 1.95, .26
    P += [(-W / 2, -H / 2), (W / 2, -H / 2)] + [(W / 2 - math.cos(a) * k, math.sin(a) * k) for a in np.linspace(-pi / 2, pi / 2, 15)] + [(W / 2, H / 2), (-W / 2, H / 2)] + [(-W / 2 + math.cos(a) * k, math.sin(a) * k) for a in np.linspace(pi / 2, -pi / 2, 15)]
    ve = prism([(x, z) for x, z in P], .07, mat('giayvang', '#ffd064', .34, .80, coat=.4), .02); ve.location = (.12, .95, .78); ve.rotation_euler = (0, math.radians(-13), 0)
    for i in range(9): c = cyl(.035, .10, (0, 0, 0), mat(f'lo{i}', '#7a3d08', .6), 0, (pi / 2, 0, 0), 24); c.parent = ve; c.location = (-.95, -.02, -.76 + i * .19)
    sao = prism([(math.cos(math.radians(90 + 36 * i)) * (.42 if i % 2 == 0 else .175) + .18, math.sin(math.radians(90 + 36 * i)) * (.42 if i % 2 == 0 else .175) + .36) for i in range(10)], .06, do, .015); sao.parent = ve; sao.location = (0, -.045, 0)
    cau(.84, (-.88, -.10, -.30), do, '6', muc, .10); cau(.84, (.88, -.05, -.26), tr, '8', muc, -.12); cau(.66, (.02, -1.15, -.98), vg, '9', muc, .0)
    area((-4, -5, 5), (0, 0, 0), 2.6, 620, (1, .97, .92)); area((4, -5, 1), (0, 0, 0), 1.6, 170, (1, .86, .7), 3); area((3.5, 2.5, 3), (0, 0, 0), 1, 480, (1, .7, .35), 3); area((-3.5, 2.5, 2), (0, 0, 0), 1, 380, (1, .6, .3), 3)
    camera((0, -12, 1.2), (0, 0, 0), 72); vua_khung(1., .985); render('bieutuong', 1024, 1024, 64)

def lua(kieu):
    """Lụa cuộn làm nền vé"""
    c = MAU[kieu]; reset(); world(.5, tuple(x * 2 for x in c['nen']), (.25, .12, .09), (.9, .75, .62))
    x = np.linspace(-6.2, 6.2, 1300); y = np.linspace(-1.9, 1.9, 420); X, Y = np.meshgrid(x, y, indexing='ij')
    f1 = Y * 2.0 + .85 * np.sin(X * .62 + .6) + .35 * np.sin(X * 1.35 + 2); mep = np.clip(np.abs(X / 6.2) ** 1.6 + .35 * np.abs(Y / 1.9) ** 2, 0, 1)
    Z = .34 * mep * np.sin(f1 * 2.1 + .7 * np.sin(X * .9)) + .16 * mep * np.sin(f1 * 4.6 + X * .8) + .05 * np.sin(X * .7 + Y)
    luoi(X, Y, Z, mat('lua', c['nhung'], .38, sheen=.35, sheen_color=c['sang'], aniso=.4, coat=.08))
    area((-5, 3.5, 3.5), (0, 0, 0), 2, 560, (1, .85, .7)); area((5, 3, 2.5), (1, 0, 0), 1.6, 330, (1, .62, .35)); area((0, -4, 4), (0, 0, 0), 3, 150, (1, .8, .7))
    camera((0, 0, 12), (0, 0, 0), 44); bpy.context.scene.camera.rotation_euler = (0, 0, 0); render(f'lua-{kieu}', 2400, 760, 48, False, exposure=-.35)

VIEC = {'san-do': lambda: san('do'), 'san-xanh': lambda: san('xanh'), 'buc-do': lambda: buc('do', 'buc-do', .52, 2.75), 'buc-xanh': lambda: buc('xanh', 'buc-xanh', .52, 2.75), 'buc-cao-do': lambda: buc('do', 'buc-cao-do', .92, 1.85), 'buc-cao-xanh': lambda: buc('xanh', 'buc-cao-xanh', .92, 1.85), 'mai': mai, 'san-hoi': lambda: san('hoi'), 'buc-hoi': lambda: buc('hoi', 'buc-hoi', .52, 2.75), 'buc-cao-hoi': lambda: buc('hoi', 'buc-cao-hoi', .92, 1.85), 'bieutuong': lambda: bieu_tuong(os.environ['CHU']), 'lua-do': lambda: lua('do'), 'lua-xanh': lambda: lua('xanh')}
if __name__ == '__main__':
    for t in (sys.argv[1:] or VIEC): VIEC[t]()
