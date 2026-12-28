"""Lồng quay bingo, bóng số, sân khấu Đêm hội Nhật, cành anh đào. Chạy: OUT=thu_muc python bingo.py [long|bi|san|dao ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
import san_khau as S
import numpy as np, random
from mathutils import Matrix, Quaternion
pi = math.pi
MAU5 = {'B': '#1766d6', 'I': '#d81f33', 'N': '#7a35b8', 'G': '#11914a', 'O': '#f08a00'}

# ---- lồng quay: mô phỏng bóng rơi trong quả cầu đang xoay, ghi lại thành chuỗi khung hình ----
KHUNG, N, RB, RL = 66, 40, .128, 1.0
def mo_phong():
    r = np.random.RandomState(4); p = r.normal(size=(N, 3)); p = p / np.linalg.norm(p, axis=1)[:, None] * r.uniform(0, .7, (N, 1)); v = np.zeros((N, 3)); dt = 1 / 30 / 10
    def buoc(w):
        nonlocal p, v
        v[:, 2] -= 9.8 * .62 * dt; q = p + v * dt
        for _ in range(4):
            d = q[:, None] - q[None]; L = np.sqrt((d ** 2).sum(-1)) + np.eye(N); x = np.clip(2 * RB - L, 0, None) * (1 - np.eye(N)); q += (d / L[..., None] * x[..., None] * .5).sum(1)
            L = np.linalg.norm(q, axis=1); m = L > RL - .02 - RB; q[m] *= ((RL - .02 - RB) / L[m])[:, None]
        v = (q - p) / dt; L = np.linalg.norm(q, axis=1); m = L > RL - .02 - RB - .015
        tuong = np.stack([np.zeros(N), -w * q[:, 2], w * q[:, 1]], -1) # vận tốc thành lồng, xoay quanh trục x
        v[m] += (tuong[m] - v[m]) * min(1, dt * 26) * [.2, 1, 1]; v *= 1 - .35 * dt; p = q
    for i in range(2400): buoc(0)
    ghi, goc, a = [], [], 0.; tong = 2 * pi * 2.5
    def toc(t): return np.interp(t, [0, .25, 1.35, 1.95, 2.2], [0, 1, 1, 0, 0])
    he = tong / sum(toc(k / 30) / 30 for k in range(KHUNG))
    for k in range(KHUNG):
        for s in range(10):
            w = he * toc(k / 30); buoc(w); a += w * dt
            if w > 2: v += r.normal(size=(N, 3)) * .035
        ghi.append(p.copy()); goc.append(a)
    for i in range(1500): buoc(0)
    ghi.append(p.copy()); goc.append(tong); return ghi, goc
def long(tu=0, den=KHUNG + 1):
    reset(); world(.7, (.05, .05, .12), (.40, .36, .42), (1., .95, .88)); ghi, goc = mo_phong()
    v = mat('vang', '#ffc654', .20, 1); do = mat('son', '#b8101a', .16, coat=1); go = mat('go', '#2a0a06', .3, coat=.6); g = bpy.data.objects.new('long', None); bpy.context.collection.objects.link(g); ds = []
    for i in range(18): # kinh tuyến quanh trục x
        a = i / 18 * 2 * pi; ds.append(tube([(math.cos(t) * RL, math.sin(t) * RL * math.cos(a), math.sin(t) * RL * math.sin(a)) for t in np.linspace(.13, pi - .13, 40)], .0125, v, bezier=False))
    for x in (-.78, -.42, 0, .42, .78): ds.append(tor(math.sqrt(RL * RL - x * x), .0125 if x else .024, (x, 0, 0), v, (0, pi / 2, 0), M=96, N=10))
    for s in (-1, 1): ds.append(cyl(.16, .05, (s * .99, 0, 0), v, .015, (0, pi / 2, 0)))
    ds += [cyl(.045, .74, (1.40, 0, 0), v, .01, (0, pi / 2, 0)), box((.06, .10, .62), (1.74, 0, .27), v, .02), cyl(.042, .34, (1.93, 0, .54), v, .01, (0, pi / 2, 0)), sph(.115, (2.06, 0, .54), do)]
    for o in ds: o.parent = g
    cyl(.05, .36, (-1.16, 0, 0), v, .01, (0, pi / 2, 0))
    for s in (-1, 1):
        x = s * 1.24; tube([(x, 0, 0), (x + s * .02, 0, -.5), (x + s * .10, 0, -1.18)], .062, v); sph(.10, (x, 0, 0), v); cyl(.17, .06, (x + s * .10, 0, -1.19), v, .02)
    rbox(3.30, .30, 1.35, .10, (0, 0, -1.37), do, .03); rbox(3.36, .05, 1.41, .02, (0, 0, -1.235), v, .015); rbox(3.42, .07, 1.47, .02, (0, 0, -1.53), v, .015)
    # máng hứng bóng phía trước
    tor(.24, .030, (0, -.46, -1.19), v, M=80); cyl(.23, .02, (0, -.46, -1.20), go, .004)
    bo = []; rnd = random.Random(2); M5 = [mat(k, c, .16, coat=1) for k, c in MAU5.items()]; tr = mat('trang', '#fffaf0', .35, coat=.6)
    me = [None] * 5
    for i in range(N):
        k = i % 5
        if me[k] is None:
            o = sph(RB, (0, 0, 0), M5[k]); bpy.context.view_layer.update(); me[k] = o.data; o.data.materials.append(tr)
            for p in o.data.polygons:
                if p.center.normalized().z > .80 or p.center.normalized().z < -.80: p.material_index = 1
            bpy.data.objects.remove(o)
        o = bpy.data.objects.new('b', me[k]); bpy.context.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Quaternion((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1)), rnd.uniform(0, 6)); bo.append(o)
    area((-3.4, -5, 4.2), (0, 0, 0), 2.6, 430, (1, .95, .86)); area((4, -4, .4), (0, 0, -.2), 1.4, 150, (1, .62, .42), 2.4); area((0, 4, 2.5), (0, 0, 0), 2.6, 330, (1, .75, .5)); area((0, -6, -.6), (0, 0, -.8), 2.4, 60, (1, .9, .8))
    camera((.9, -10.5, 1.5), (.18, 0, -.24), 80); g.rotation_euler = (goc[0], 0, 0); vua_khung(1.0, .97)
    truoc = ghi[0]
    for f in range(tu, den):
        g.rotation_euler = (goc[f], 0, 0)
        for i, o in enumerate(bo):
            d = ghi[f][i] - (ghi[f - 1][i] if f else ghi[0][i]); L = np.linalg.norm(d)
            if L > 1e-4: ax = np.cross([0, 0, 1], d / L); o.rotation_quaternion = Quaternion(ax if np.linalg.norm(ax) > 1e-3 else (1, 0, 0), min(1.4, L / RB)) @ o.rotation_quaternion
            o.location = ghi[f][i]
        render(f'long-{f:02d}', 640, 640, int(os.environ.get('SPP', 20)), look='AgX - Medium High Contrast', exposure=.1, bounces=5)

def bi():
    for k, c in MAU5.items():
        reset(); world(.8, (.08, .08, .14), (.42, .40, .42), (1, .97, .92)); m = mat('m', c, .10, coat=1); w = mat('w', '#fffdf6', .30, coat=.8)
        sph(1, (0, 0, 0), m); vong = [(math.sin(a) * math.cos(b) * 1.004, -math.cos(a) * 1.004, math.sin(a) * math.sin(b) * 1.004) for a in (0,) for b in (0,)]
        manh(lambda u, t: tuple(1.006 * x for x in (math.sin(t * .72) * math.cos(u * 2 * pi), -math.cos(t * .72), math.sin(t * .72) * math.sin(u * 2 * pi))), w, 96, 14, 0)
        area((-3, -5, 4.5), (0, 0, 0), 2.2, 420, (1, .98, .94)); area((4, -2, -1), (0, 0, 0), 1.6, 150, (1, .85, .7)); area((0, 3, 4), (0, 0, 0), 2, 260)
        camera((0, -12, 0), (0, 0, 0), 85); vua_khung(1, .97); render(f'bi-{k.lower()}', 560, 560, 48, look='None', view='Khronos PBR Neutral', exposure=-.1)

# ---- sân khấu Đêm hội Nhật: đêm chàm, mặt trời son, vách giấy sáng, dây lồng đèn ----
def san_nhat():
    reset(); world(.30, (.004, .008, .03), (.010, .018, .06), (.03, .05, .14)); rnd = random.Random(5)
    v = mat('vang', '#ffbe45', .22, 1); cham = mat('cham', '#0b1c4e', .62, spec=.25); cham2 = mat('cham2', '#17337f', .55, spec=.3); go = mat('go', '#2b1108', .45, coat=.3)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 6.2, 5.2), rotation=(pi / 2, 0, 0)); o = bpy.context.object; o.scale = (34, 14, 1); o.data.materials.append(cham)
    # sóng seigaiha: ba cung lồng nhau, xếp vảy
    R0 = .78
    for h in range(9):
        for i in range(-13, 14):
            x = i * R0 * 2 * .98 + (h % 2) * R0 * .98; z = -.15 + h * R0 * .52
            if abs(x) > 13: continue
            cyl(R0, .03, (x, 6.10 - (9 - h) * .02, z), cham if h % 2 else cham2, .004, (pi / 2, 0, 0), v=72)
            for k in (.97, .70, .43, .18): tor(R0 * k, .016, (x, 6.075 - (9 - h) * .02, z), v if k == .97 else cham2 if h % 2 else cham, (pi / 2, 0, 0), M=72, N=6)
    # mặt trời
    cyl(3.55, .22, (0, 5.55, 4.05), mat('sun', '#b3060c', .85, spec=.1, emit=(.8, .012, .008), strength=.16), .03, (pi / 2, 0, 0), v=256); tor(3.66, .055, (0, 5.50, 4.05), v, (pi / 2, 0, 0), M=256, N=12); tor(3.92, .020, (0, 5.52, 4.05), v, (pi / 2, 0, 0), M=256, N=8)
    # vách giấy hai bên
    giay = mat('giay', '#fff0d2', .8, emit=(1, .66, .30), strength=.42)
    for s in (-1, 1):
        for q, (x, y, a) in enumerate(((s * 9.0, 3.2, s * -24), (s * 6.55, 4.55, s * -30))):
            M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(a), 4, 'Z'); W, H = 2.45, 6.6; P = []
            P.append(box((W - .1, .03, H - .1), (0, .05, H / 2), giay, 0)); 
            for t in (-1, 1): P.append(box((.13, .16, H), (t * W / 2, 0, H / 2), go, .02))
            for z in (.07, H - .07, 1.5): P.append(box((W, .15, .14), (0, 0, z), go, .02))
            P.append(box((W - .1, .06, 1.36), (0, .02, .78), go, .01))
            for t in range(1, 4): P.append(box((.045, .07, H - 1.6), (-W / 2 + W * t / 4, 0, (H + 1.5) / 2), go, .008))
            for t in range(1, 6): P.append(box((W, .07, .045), (0, 0, 1.5 + (H - 1.5) * t / 6), go, .008))
            for o in P: o.matrix_world = M @ o.matrix_world
    # lồng đèn giấy trên hai dây võng
    def den(x, y, z, r, mau, sang, lam):
        m = mat(f'd{x:.1f}{z:.1f}', mau, .7, emit=sang, strength=lam); n = 15; h = r * 2.5
        prof = [(r * (.62 + .38 * math.sin(pi * (k + .5) / n) ** .6) * (1 + (.035 if k % 2 else -.02)), z + h / 2 - h * k / (n - 1)) for k in range(n)]
        manh(lambda u, t: (x + math.cos(u * 2 * pi) * np.interp(t, np.linspace(0, 1, n), [p[0] for p in prof]), y + math.sin(u * 2 * pi) * np.interp(t, np.linspace(0, 1, n), [p[0] for p in prof]), z + h / 2 - h * t), m, 40, 56, 0)
        for s in (-1, 1): cyl(r * .60, r * .20, (x, y, z + s * (h / 2 + r * .06)), go, .01, v=48)
        tube([(x, y, z - h / 2 - r * .1), (x, y, z - h / 2 - r * .75)], .012, v, bezier=False); tube([(x, y, z + h / 2 + r * .15), (x, y, z + h / 2 + r * .5)], .010, go, bezier=False)
    DO, TR = ('#d0100c', (1, .035, .012), .62), ('#ffe9c4', (1, .66, .30), .95)
    for y, z0, vo, n, r in ((2.6, 8.15, 1.05, 11, .40), (4.2, 8.85, .8, 13, .30)):
        L = 9.6; f = lambda x: z0 - vo * (1 - (x / L) ** 2); tube([(x, y, f(x) + r * 1.75) for x in np.linspace(-L, L, 60)], .016, go, bezier=False)
        for i in range(n): x = -L * .93 + 2 * L * .93 * i / (n - 1); den(x, y, f(x), r, *(DO if i % 2 == 0 else TR))
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); bpy.context.object.data.materials.append(mat('san', '#060d2a', .12, coat=1, coat_rough=.04, bump=.012, bump_scale=2.2))
    sm = mat('be', '#0a1540', .16, coat=1)
    for r, h0, h1 in ((6.6, 0, .16), (5.7, .16, .32)): cyl(r, h1 - h0, (0, 2.4, (h0 + h1) / 2), sm, .02, v=256); tor(r, .030, (0, 2.4, h1 - .012), v, M=256, N=12); tor(r + .004, .012, (0, 2.4, h0 + .035), mat('led', '#fff', emit=(1, .22, .10), strength=4.5), M=256, N=8)
    area((0, -5, 10.5), (0, 5, 3.5), 5, 420, (1, .88, .76), 2.5)
    for s in (-1, 1): area((s * 9, -4, 8.5), (s * 4, 5, 3), 2.2, 360, (.72, .80, 1)); area((s * 5, 3.4, 1), (s * 3, 6, 3), 1.6, 130, (1, .55, .30))
    area((0, 3.6, .5), (0, 5.6, 4.5), 3, 60, (1, .55, .35), .6); area((0, -7, 5), (0, 1.6, 8), 7, 120, (1, .88, .74), 1.5)
    camera((0, -13.2, 2.55), (0, 5, 3.62), 33); render('san-nhat', 1920, 1080, int(os.environ.get('SPP', 32)), False, 'AgX - Medium High Contrast', .15, 5)

def dao(): # cành anh đào: dùng lại dáng cành mai, đổi màu cánh
    goc = S.mat; doi = {'canh': '#ff9fc0', 'nhuy': '#c2185b', 'dai': '#8a2f4a', 'go': '#3a1d1a'}
    S.mat = lambda ten, mau, *a, **k: goc(ten, doi.get(ten, mau), *a, **k); r = S.render; S.render = lambda ten, *a, **k: r('dao', *a, **k)
    try: S.mai()
    finally: S.mat = goc; S.render = r
if __name__ == '__main__':
    VIEC = {'long': long, 'bi': bi, 'san': san_nhat, 'dao': dao}
    for t in sys.argv[1:] or VIEC: VIEC[t]() if ':' not in t else long(*map(int, t.split(':')))
