"""Dựng các phần thưởng. Chạy: OUT=thu_muc python phan_thuong.py [ten ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
import random
pi = math.pi
FR = (pi / 2, 0, 0)   # trục hình trụ quay ra trước mặt (-y)

def phong_chup(scale=1., goc=20, cao=.34, tam=.5, xa=7.5):
    """Đèn studio: mảng sáng lớn bên trái, viền vàng bên phải, phía sau rực đỏ cam cho hợp sân khấu"""
    world()
    k = scale; T = (0, 0, tam * k)
    area((-3.2 * k, -3.6 * k, 3.6 * k), T, 2.6 * k, 330 * k * k, (1, .95, .88))
    area((2.6 * k, -4.4 * k, 1.6 * k), T, 1.6 * k, 90 * k * k, (1, .9, .8), 3 * k)
    area((3.0 * k, 1.6 * k, 2.2 * k), T, .7 * k, 330 * k * k, (1, .68, .30), 3 * k)
    area((-3.0 * k, 1.6 * k, 1.8 * k), T, .7 * k, 260 * k * k, (1, .60, .28), 3 * k)
    area((0, -.4 * k, 4.6 * k), T, 2.2 * k, 170 * k * k, (1, .96, .9))
    g = math.radians(goc); camera((xa * k * math.sin(g), -xa * k * math.cos(g), (tam + cao * 3) * k), T, 72); vua_khung()

def man_hinh(name, stops, blobs=()):
    """Vật liệu màn hình phát sáng với dải màu tự vẽ"""
    import numpy as np
    n = 256; y, x = np.mgrid[0:n, 0:n] / (n - 1)
    img = np.zeros((n, n, 4), np.float32); img[..., 3] = 1
    t = np.clip(y + .10 * np.sin(x * 5), 0, 1)
    c = np.array([s[1] for s in stops]); p = [s[0] for s in stops]
    for k in range(3): img[..., k] = np.interp(t, p, c[:, k])
    for bx, by, br, bc, ba in blobs:
        a = np.exp(-(((x - bx) / br) ** 2 + ((y - by) / br) ** 2)) * ba
        for k in range(3): img[..., k] = img[..., k] * (1 - a) + bc[k] * a
    im = bpy.data.images.new(name, n, n); im.pixels = img.ravel(); im.pack()
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = im; tx.extension = 'EXTEND'
    co = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(co.outputs['Generated'], tx.inputs[0])
    mp = nt.nodes.new('ShaderNodeSeparateXYZ'); cb = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(co.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], cb.inputs[0]); nt.links.new(mp.outputs[2], cb.inputs[1]); nt.links.new(cb.outputs[0], tx.inputs[0])
    nt.links.new(tx.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.15
    b.inputs['Base Color'].default_value = (.01, .01, .01, 1); b.inputs['Roughness'].default_value = .08
    return m
HOANG_HON = [(0, (.03, .02, .20)), (.35, (.25, .05, .55)), (.6, (.95, .16, .35)), (.8, (1, .48, .12)), (1, (1, .80, .35))]

def chrome(): return mat('chrome', '#e8e8ea', .10, 1.)
def vang_(r=.2): return mat('vang', '#f2b33a', r, 1.)

def lcd(chu, x, y, z, w, h, mau, xoay=0.):
    box((w, .004, h), (x, y, z), mat('nen', '#020203', .06, coat=1), .001, (xoay, 0, 0)); text(chu, (x, y - .0035, z), h * .82, mat('so', '#000', emit=mau, strength=4), (pi / 2 + xoay, 0, 0), .0006)

def tu_lanh():
    th = mat('thep', '#8b8d94', .30, .95, aniso=.6); toi = mat('toi', '#0c0c0e', .5); kinh = mat('kinh', '#050507', .06, coat=1)
    box((.94, .66, 1.80), (0, .04, .93), mat('vo', '#2a2b2e', .45, .6), .02)
    for sx in (-1, 1):
        box((.462, .07, 1.06), (sx * .2355, -.33, 1.298), th, .016); box((.462, .07, .68), (sx * .2355, -.33, .404), th, .016)
        box((.03, .012, .86), (sx * .028, -.366, 1.298), toi, .004); box((.03, .012, .50), (sx * .028, -.366, .404), toi, .004)
    box((.94, .05, .02), (0, -.315, .756), toi, .0)
    box((.13, .012, .30), (-.2355, -.366, 1.50), kinh, .004)
    e = mat('led', '#000', emit='#5fb4ff', strength=3)
    for i in range(4): box((.05, .004, .008), (-.2355, -.374, 1.60 - i * .065), e, 0)
    for sx in (-.38, .38): cyl(.03, .05, (sx, -.22, .02), toi)
    phong_chup(1.02, 22, .20, .92, 7.6)

def may_giat():
    vo = mat('vo', '#b9bcc2', .28, .85, aniso=.3); den = mat('den', '#08080a', .08, coat=1); cr = chrome()
    box((.66, .60, .90), (0, 0, .47), vo, .03)
    box((.62, .02, .125), (0, -.302, .835), den, .008)
    cyl(.045, .05, (.0, -.325, .835), cr, .008, FR); cyl(.034, .054, (.0, -.327, .835), mat('num', '#d8dade', .25, 1), .006, FR)
    lcd('0:45', .20, -.314, .835, .16, .06, '#4fb4ff')
    box((.17, .008, .085), (-.20, -.312, .835), vo, .004)
    cyl(.262, .05, (0, -.30, .42), den, .02, FR); tor(.245, .020, (0, -.335, .42), cr, FR); tor(.205, .012, (0, -.338, .42), mat('v', '#1a1a1d', .3), FR)
    # lồng giặt sau kính
    cyl(.20, .30, (0, -.17, .42), mat('long', '#0b0b0d', .4), 0, FR)
    lm = mat('l', '#c9ccd2', .22, 1)
    for k in range(3):
        for i in range(18):
            a = i / 18 * 2 * pi + k * .17; r = .06 + k * .05
            sph(.0085, (math.cos(a) * r, -.322, .42 + math.sin(a) * r), lm)
    for i in range(3):
        a = i / 3 * 2 * pi + .4; box((.028, .012, .15), (math.cos(a) * .12, -.325, .42 + math.sin(a) * .12), lm, .008, (0, -(a - pi / 2), 0))
    sph(.198, (0, -.318, .42), mat('kinh', '#dfe8f2', .02, trans=1, coat=1), (1, .18, 1))
    box((.030, .035, .10), (.262, -.345, .42), cr, .010)
    for sx in (-.26, .26):
        for sy in (-.2, .2): cyl(.03, .04, (sx, sy, .01), den)
    phong_chup(.80, 22, .26, .58, 7.4)

def loc_nuoc():
    k = mat('kinh', '#030304', .05, coat=1); v = vang_(.18); cr = chrome(); vo = mat('vo', '#101012', .35)
    box((.44, .42, 1.12), (0, .02, .58), vo, .02); box((.44, .025, 1.12), (0, -.20, .58), k, .012)
    tube([(-.06, -.214, 1.10), (.03, -.214, .82), (-.10, -.214, .52), (.06, -.214, .10)], .0035, v); tube([(.02, -.214, 1.10), (.10, -.214, .84), (-.02, -.214, .54), (.13, -.214, .10)], .0022, v)
    e = mat('led', '#000', emit='#1f8fff', strength=3)
    for i in (-1, 0, 1): tor(.014, .0022, (i * .075, -.214, 1.045), e, FR, 48, 8)
    box((.40, .36, .016), (0, .01, 1.148), k, .006)
    cyl(.026, .06, (0, .03, 1.18), cr); tube([(0, .03, 1.18), (0, .03, 1.40), (0, -.03, 1.485), (0, -.10, 1.44), (0, -.11, 1.37)], .0115, cr)
    box((.012, .05, .012), (.035, .03, 1.20), cr, .004)
    phong_chup(.92, 22, .22, .78, 7.4)

def dien_thoai():
    khung = mat('khung', '#6f8fd8', .22, 1); lung = mat('lung', '#2a54c8', .22, .15, coat=1); den = mat('d', '#050507', .06, coat=1)
    def may(x, y, ry, truoc):
        ps = [rbox(.72, 1.48, .075, .115, (0, 0, 0), khung, .012)]
        if truoc:
            ps.append(rbox(.70, 1.46, .012, .105, (0, -.036, 0), den, .004)); ps.append(rbox(.665, 1.425, .004, .09, (0, -.0425, 0), man_hinh('mh', HOANG_HON, [(.68, .62, .22, (1, .92, .60), .95), (.2, .25, .35, (.1, .25, .95), .7)]), .0005))
            ps.append(cyl(.019, .003, (0, -.0455, .635), den, .0005, FR))
        else:
            ps.append(rbox(.70, 1.46, .012, .105, (0, -.036, 0), lung, .004))
            ps.append(cyl(.175, .03, (0, -.05, .42), mat('cum', '#1b3b97', .18, .3, coat=1), .008, FR)); ps.append(tor(.175, .006, (0, -.064, .42), khung, FR))
            for a in (90, 210, 330):
                X, Z = math.cos(math.radians(a)) * .085, .42 + math.sin(math.radians(a)) * .085
                ps.append(cyl(.058, .03, (X, -.066, Z), khung, .004, FR)); ps.append(cyl(.047, .034, (X, -.067, Z), den, .004, FR)); ps.append(sph(.024, (X, -.083, Z), mat('ong', '#1a2a66', .03, coat=1), (1, .3, 1)))
        e = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(e)
        for o in ps: o.parent = e
        e.location = (x, y, .77); e.rotation_euler = (math.radians(-7), 0, ry)
    may(-.42, .10, math.radians(16), False); may(.40, -.12, math.radians(-10), True)
    phong_chup(.98, 4, .16, .76, 7.4)

def loc_khi():
    tr = mat('trang', '#f1f1ef', .32, coat=.3); xam = mat('xam', '#1d1e21', .5); W = .46
    o = box((W, W, .84), (0, 0, .45), tr, .0); o.modifiers.clear() if hasattr(o.modifiers, 'clear') else None
    b = o.modifiers.new('b', 'BEVEL'); b.width = .10; b.segments = 12; b.limit_method = 'ANGLE'
    # lưới lỗ gió nửa dưới
    import bmesh
    v = []; f = []; r = .0062
    def lo(x, y, z, nx, ny):
        tx, ty = -ny, nx; i0 = len(v)
        for a in range(8):
            c, s = math.cos(a * pi / 4) * r, math.sin(a * pi / 4) * r
            v.append((x + tx * c + nx * .0008, y + ty * c + ny * .0008, z + s))
        f.append(tuple(range(i0, i0 + 8)))
    for j in range(17):
        z = .13 + j * .0205
        for i in range(-6, 7):
            u = i * .0205 + (j % 2) * .01025
            if abs(u) < .126: lo(u, -W / 2, z, 0, -1); lo(W / 2, u, z, 1, 0); lo(-W / 2, u, z, -1, 0)
    me = bpy.data.meshes.new('lo'); me.from_pydata(v, [], f); ob = bpy.data.objects.new('lo', me); bpy.context.collection.objects.link(ob); me.materials.append(xam)
    cyl(.165, .012, (0, 0, .868), xam, .003); tor(.165, .007, (0, 0, .873), mat('led', '#000', emit='#1f86ff', strength=3), M=128)
    for i in range(7): tor(.03 + i * .02, .0028, (0, 0, .876), tr, M=96, N=8)
    cyl(.028, .006, (0, -W / 2 - .002, .66), mat('n', '#dfe9f5', .2), .002, FR); tor(.028, .0028, (0, -W / 2 - .005, .66), mat('led2', '#000', emit='#1f86ff', strength=3), FR, 64, 8)
    box((.30, .30, .05), (0, 0, .015), xam, .02)
    phong_chup(.74, 24, .28, .56, 7.4)

def noi_com():
    tr = mat('trang', '#f3eee6', .25, coat=.8); v = mat('champ', '#c9a27a', .25, .9); den = mat('den', '#0a0a0c', .08, coat=1); cr = chrome()
    def vong(r, z, n=48, p=2.6, d=.92): return [(math.copysign(abs(math.cos(a)) ** (2 / p), math.cos(a)) * r, math.copysign(abs(math.sin(a)) ** (2 / p), math.sin(a)) * r * d, z) for a in [i / n * 2 * pi for i in range(n)]]
    loft([vong(.24, 0), vong(.285, .015), vong(.31, .06), vong(.325, .15), vong(.327, .27), vong(.326, .312), vong(.324, .319)], tr, sub=2)
    loft([vong(.324, .316), vong(.3335, .3165), vong(.3335, .3175), vong(.3335, .3515), vong(.3335, .3525), vong(.324, .353)], v, sub=1)
    loft([vong(.325, .352), vong(.326, .355), vong(.324, .385), vong(.300, .438), vong(.23, .478), vong(.12, .492), vong(.02, .494)], tr, sub=2)
    loft([vong(.292, -.012), vong(.297, .02), vong(.292, .035)], v, sub=1)
    cyl(.05, .02, (.02, .10, .497), den, .006); box((.10, .055, .03), (0, -.255, .39), v, .012, (math.radians(-28), 0, 0))
    # bảng điều khiển
    o = box((.27, .03, .155), (0, -.296, .195), den, .014); lcd('18:00', 0, -.3125, .228, .12, .05, '#ffb45e')
    for i in range(3): cyl(.0135, .008, (-.062 + i * .062, -.312, .155), v, .002, FR)
    tube([(-.335, .02, .30), (-.36, -.02, .46), (-.24, -.06, .60), (0, -.075, .635), (.24, -.06, .60), (.36, -.02, .46), (.335, .02, .30)], .017, tr)
    for s in (-1, 1): cyl(.034, .03, (s * .335, .02, .30), v, .006, (0, pi / 2, 0))
    phong_chup(.58, 20, .42, .52, 7.4)

def loa_keo():
    den = mat('den', '#0d0d10', .42, bump=.12, bump_scale=90); bong = mat('bong', '#060608', .10, coat=1); cr = chrome(); luoi = mat('luoi', '#17171b', .5, .4, bump=.5, bump_scale=140)
    box((.58, .42, .98), (0, 0, .60), den, .055, seg=3); box((.50, .02, .90), (0, -.208, .60), luoi, .03)
    for s in (-1, 1): box((.05, .46, .90), (s * .285, -.005, .60), bong, .018)
    for i in range(48):
        a = i / 48 * 2 * pi; t = (math.sin(a - .6) + 1) / 2
        c = (.02 + .95 * t, .03 + .22 * (1 - t), 1.0)
        box((.0265, .014, .016), (math.cos(a) * .202, -.224, .47 + math.sin(a) * .202), mat(f'rgb{i}', '#000', emit=c, strength=3.2), .0, (0, -a - pi / 2, 0))
    tor(.182, .013, (0, -.222, .47), bong, FR); cyl(.175, .02, (0, -.214, .47), mat('mang', '#0b0b0d', .55), .004, FR); tor(.135, .018, (0, -.222, .47), mat('gan', '#101013', .35), FR); sph(.075, (0, -.222, .47), bong, (1, .45, 1))
    tor(.075, .008, (0, -.222, .86), mat('led', '#000', emit='#5a22ff', strength=3), FR, 64, 10); cyl(.07, .02, (0, -.216, .86), bong, .004, FR); sph(.032, (0, -.225, .86), cr, (1, .5, 1))
    for s in (-1, 1): cyl(.012, .30, (s * .13, .12, 1.22), cr, .002); cyl(.085, .055, (s * .27, .17, .085), bong, .02, (0, pi / 2, 0))
    tube([(-.13, .12, 1.36), (-.11, .12, 1.39), (0, .12, 1.395), (.11, .12, 1.39), (.13, .12, 1.36)], .021, den); box((.30, .10, .04), (0, .12, 1.10), bong, .012)
    for s in (-.2, .2): cyl(.03, .10, (s, -.14, .06), bong, .008)
    for x, y in ((-.47, -.20), (-.36, -.30)):
        cyl(.026, .30, (x, y, .16), mat('mic', '#151518', .3, .3, coat=.6), .008, r2=.032); cyl(.034, .02, (x, y, .318), cr, .004); sph(.047, (x, y, .362), mat('dau', '#9b9da3', .35, 1, bump=.8, bump_scale=160), (1, 1, 1.1))
    phong_chup(.96, 18, .26, .68, 7.4)

def nuoc_nong():
    tr = mat('trang', '#f5f5f4', .22, coat=.8); cr = chrome(); den = mat('den', '#0a0a0c', .1, coat=1)
    box((.40, .13, .60), (-.12, 0, .62), tr, .05, seg=8); box((.30, .01, .17), (-.12, -.067, .765), den, .01)
    lcd('38', -.12, -.073, .775, .11, .062, '#ff7a2c')
    cyl(.072, .035, (-.12, -.080, .505), cr, .008, FR); cyl(.060, .045, (-.12, -.082, .505), tr, .008, FR); box((.008, .006, .035), (-.12, -.106, .540), mat('v', '#e2571c', .4), .001)
    for s in (-.10, .10): cyl(.018, .07, (-.12 + s, 0, .30), cr, .004)
    cyl(.012, .98, (.24, .02, .62), cr, .004)
    for z in (.16, 1.08): box((.05, .06, .035), (.24, .03, z), cr, .012)
    box((.05, .07, .06), (.24, -.01, .98), tr, .014)
    tube([(.24, -.03, .80), (.24, -.05, .92), (.24, -.06, 1.02), (.235, -.11, 1.12)], .017, tr); cyl(.088, .034, (.232, -.135, 1.155), tr, .012, (math.radians(52), 0, 0)); cyl(.074, .006, (.232, -.150, 1.142), cr, .001, (math.radians(52), 0, 0))
    tube([(-.02, 0, .27), (-.02, -.02, .12), (.06, -.05, .03), (.20, -.07, .05), (.31, -.06, .22), (.30, -.045, .50), (.245, -.03, .80)], .0115, cr)
    phong_chup(.90, 16, .20, .62, 7.4)

def tivi():
    den = mat('den', '#08080a', .2, .5, coat=.6); cr = mat('chan', '#8d9096', .25, 1)
    box((1.72, .05, .98), (0, 0, .66), den, .010); box((1.695, .004, .955), (0, -.027, .663), man_hinh('tv', HOANG_HON, [(.72, .55, .16, (1, .95, .7), 1), (.25, .2, .4, (.05, .25, .8), .7), (.5, .05, .5, (.02, .02, .12), .8)]), 0)
    for s in (-1, 1): box((.05, .34, .022), (s * .56, 0, .012), cr, .006); box((.035, .03, .16), (s * .56, .0, .09), cr, .006)
    phong_chup(1.02, 16, .20, .60, 7.8)

def hop_qua():
    do = mat('do', '#b3101a', .28, coat=.8); v = mat('ruybang', '#ffc552', .30, .82, coat=.3)
    box((.86, .86, .62), (0, 0, .31), do, .015); box((.94, .94, .17), (0, 0, .69), do, .018)
    for r in (0, pi / 2): box((.145, .872, .622), (0, 0, .311), v, .003, (0, 0, r)); box((.150, .953, .175), (0, 0, .691), v, .003, (0, 0, r))
    def canh_no(goc, L=.40, cao=.30, w=.115):
        n = 28; vv = []; ff = []
        for i in range(n + 1):
            t = i / n * 2 * pi; x = L * .5 * (1 - math.cos(t)); z = cao * math.sin(t) * (1 - math.cos(t)) * .52 + .05 * math.sin(t / 2)
            ww = w * (.45 + .75 * math.sin(t / 2))
            for y in (-ww, ww): vv.append((x, y, z + .02))
        for i in range(n): ff.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
        me = bpy.data.meshes.new('no'); me.from_pydata(vv, [], ff); o = bpy.data.objects.new('no', me); bpy.context.collection.objects.link(o); me.materials.append(v)
        for p in me.polygons: p.use_smooth = True
        s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .007; o.location = (0, 0, .79); o.rotation_euler = (0, 0, goc)
    for g in (-16, -100, 80, 164): canh_no(math.radians(g), .46, .40, .125)
    for g in (-58, 122): canh_no(math.radians(g), .28, .50, .085)
    for g, k in ((-36, 1), (-80, .94)):
        a = math.radians(g); d = (math.cos(a), math.sin(a)); n = (-d[1], d[0])
        def f(u, vv, d=d, n=n, k=k): x = .05 + u * .40 * k; w = (vv - .5) * .15 * (.6 + .5 * u); z = .845 - .055 * u + .035 * math.sin(u * 6); return (d[0] * x + n[0] * w, d[1] * x + n[1] * w, z)
        manh(f, v, 24, 4, .006)
    sph(.085, (0, 0, .87), v, (1, 1, .75))
    phong_chup(.95, 32, .42, .52, 7.6)

def li_xi():
    do = mat('do', '#a90d17', .34, coat=.4); v = mat('nhu', '#ffc552', .28, .85); rnd = random.Random(4)
    for i, (x, r) in enumerate([(-.30, 16), (-.10, 6), (.12, -5), (.33, -16)]):
        g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g)
        ps = [box((.50, .018, .92), (0, 0, .50), do, .006), prism([(-.0, 0)] * 0 or [(-.25, 0), (.25, 0), (.25, .10), (0, .23), (-.25, .10)], .008, do, .002)]
        nap = ps[1]; nap.rotation_euler = (pi, 0, 0); nap.location = (0, -.014, .96)
        ps += [tor(.115, .0065, (0, -.012, .47), v, FR, 96, 10), tor(.095, .003, (0, -.012, .47), v, FR, 96, 8)]
        for k in range(5):
            a = k / 5 * 2 * pi + pi / 2; ps.append(sph(.035, (math.cos(a) * .042, -.012, .47 + math.sin(a) * .042), v, (1, .12, 1)))
        for z in (.055, .945 - .0): ps.append(box((.46, .004, .006), (0, -.0105, z if z < .5 else .075), v, 0))
        for o in ps: o.parent = g
        g.location = (x, i * -.075, 0); g.rotation_euler = (math.radians(-8), math.radians(-r), 0)
    for i in range(15):
        x, y = rnd.uniform(-.55, .55), rnd.uniform(-.62, -.40); z = .018 + .03 * (i % 3)
        cyl(.085, .022, (x, y, z), v, .005, (rnd.uniform(-.15, .15), rnd.uniform(-.15, .15), 0)); tor(.066, .004, (x, y, z + .011), v, M=64, N=8)
    phong_chup(.92, 12, .38, .52, 7.6)

def vang():
    v = vang_(.13); rnd = random.Random(2)
    def thoi(x, y, z, r):
        o = prism([(-.33, 0), (.33, 0), (.27, .15), (-.27, .15)], .30, v, .018); o.location = (x, y, z); o.rotation_euler = (0, 0, r)
        import bmesh
        bm = bmesh.new(); bm.from_mesh(o.data)
        for vv in bm.verts:
            if vv.co.z > .1: vv.co.y *= .72
        bm.to_mesh(o.data); bm.free()
        t = box((.36, .11, .006), (x, y, z + .150), v, .002, (0, 0, r))
    for x, y in ((-.37, 0), (.37, 0), (-.37, .36), (.37, .36)): thoi(x, y, 0, 0)
    for x, y in ((-.2, .16), (.48, .20)): thoi(x, y, .152, .0)
    thoi(.12, .18, .304, 0)
    for i in range(26):
        x, y = rnd.uniform(-.80, .80), rnd.uniform(-.55, -.22); cyl(.095, .022, (x, y, .015 + (i % 4) * .018), v, .005, (rnd.uniform(-.2, .2), rnd.uniform(-.2, .2), 0))
    phong_chup(.80, 24, .46, .26, 7.6)

def laptop():
    nh = mat('nhom', '#b9bcc4', .26, 1); den = mat('den', '#0a0a0c', .3); 
    box((1.30, .88, .035), (0, 0, .03), nh, .014); box((1.12, .36, .004), (0, .13, .0485), den, .002)
    pm = mat('phim', '#141417', .5)
    for r in range(5):
        for c in range(14): box((.070, .060, .006), (-.52 + c * .08, .27 - r * .072, .0525), pm, .004, seg=2)
    box((.40, .24, .003), (0, -.25, .0485), mat('pad', '#c6c9d0', .2, 1), .002)
    g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g)
    ps = [box((1.30, .022, .86), (0, 0, .43), nh, .010), box((1.27, .004, .83), (0, -.012, .43), den, .002), box((1.235, .003, .79), (0, -.0145, .435), man_hinh('lp', HOANG_HON, [(.7, .6, .2, (1, .93, .65), 1), (.2, .2, .4, (.05, .2, .85), .8)]), 0)]
    for o in ps: o.parent = g
    g.location = (0, .43, .045); g.rotation_euler = (math.radians(-17), 0, 0)
    phong_chup(.90, 22, .36, .42, 7.6)

def xe_dap():
    son = mat('son', '#c1121f', .16, .2, coat=1); den = mat('den', '#0c0c0e', .5); cr = chrome(); R = .335
    A, B = (-.53, 0, R), (.55, 0, R); O = (-.09, 0, .28); S = (-.21, 0, .74); H1 = (.36, 0, .80); H2 = (.40, 0, .66)
    for c in (A, B):
        tor(R - .02, .021, c, den, FR, 128, 16); tor(R - .045, .012, c, cr, FR, 128, 12); cyl(.024, .09, c, cr, .003, FR)
        for i in range(28):
            a = i / 28 * 2 * pi; tube([(c[0] + math.cos(a) * .02, ((-1) ** i) * .02, c[2] + math.sin(a) * .02), (c[0] + math.cos(a + .25) * (R - .05), 0, c[2] + math.sin(a + .25) * (R - .05))], .0012, cr, bezier=False)
        tube([(c[0] + math.cos(math.radians(g)) * (R + .025), 0, c[2] + math.sin(math.radians(g)) * (R + .025)) for g in ((60, 85, 110, 140, 165, 190) if c is A else (15, 40, 65, 90, 115, 140))], .017, son)
    for p, q, r in ((O, S, .0155), (S, H1, .0165), (O, H2, .0205), (H1, H2, .021)): tube([p, q], r, son, bezier=False)
    for s in (-1, 1):
        tube([O, (A[0], s * .045, A[2])], .0095, son, bezier=False); tube([S, (A[0], s * .045, A[2])], .0085, son, bezier=False); tube([(H2[0], s * .02, H2[2] - .02), (.47, s * .045, .52), (B[0], s * .045, B[2])], .0115, son)
    tube([S, (-.235, 0, .85)], .013, cr, bezier=False); sph(.13, (-.25, 0, .875), mat('yen', '#4a2412', .45), (1.05, .62, .27)); tube([H1, (.345, 0, .90)], .013, cr, bezier=False)
    tube([(.19, -.27, .93), (.30, -.24, .945), (.36, -.12, .92), (.36, 0, .905), (.36, .12, .92), (.30, .24, .945), (.19, .27, .93)], .0115, cr)
    for s in (-1, 1): tube([(.19, s * .27, .93), (.29, s * .247, .943)], .017, mat('tay', '#4a2412', .5))
    cyl(.085, .008, (O[0], -.05, O[2]), cr, .002, FR); tor(.085, .006, (O[0], -.05, O[2]), den, FR); tube([(O[0], -.065, O[2]), (O[0] + .13, -.065, O[2] - .10)], .010, cr, bezier=False); tube([(O[0], .065, O[2]), (O[0] - .13, .065, O[2] + .10)], .010, cr, bezier=False)
    box((.09, .07, .02), (O[0] + .13, -.105, O[2] - .10), den, .005); box((.09, .07, .02), (O[0] - .13, .105, O[2] + .10), den, .005)
    # giỏ mây
    m = mat('gio', '#c98d4b', .6)
    for z in range(7): w = .13 + z * .006; tube([(.50 + x, y, .72 + z * .032) for x, y in ((-w * .7, -w), (w * .7, -w), (w * .7, w), (-w * .7, w))], .0065, m, True, bezier=False)
    for i in range(9):
        t = -1 + i / 4
        for s in (-1, 1): tube([(.50 + s * .091, t * .13, .72), (.50 + s * .116, t * .166, .915)], .005, m, bezier=False); tube([(.50 + t * .091, s * .13, .72), (.50 + t * .116, s * .166, .915)], .005, m, bezier=False)
    phong_chup(.92, 20, .20, .52, 7.8)

def quat():
    tr = mat('trang', '#f2f2f0', .25, coat=.7); cr = chrome(); xanh = mat('canh', '#3f7fd0', .12, coat=.6, alpha=.82)
    cyl(.24, .05, (0, 0, .025), tr, .018); cyl(.021, .74, (0, .02, .42), cr, .004); cyl(.034, .30, (0, .02, .20), tr, .008); box((.13, .10, .16), (0, .01, .80), tr, .03)
    for i in range(3): cyl(.014, .012, (-.035 + i * .035, -.045, .80), cr, .003, FR)
    c = (0, -.04, 1.13); cyl(.085, .20, (0, .09, 1.13), tr, .04, FR); cyl(.045, .05, (0, -.075, 1.13), tr, .014, FR)
    for y, k in ((-.13, 1), (.02, 1)):
        for i in range(44):
            a = i / 44 * 2 * pi; ca, sa = math.cos(a), math.sin(a)
            tube([(ca * .06, y, c[2] + sa * .06), (ca * .20, y - (.03 if y < 0 else -.03), c[2] + sa * .20), (ca * .335, -.055, c[2] + sa * .335)], .0021, cr, res=6)
    tor(.337, .009, (0, -.055, c[2]), tr, FR); cyl(.062, .012, (0, -.137, c[2]), tr, .004, FR)
    for k in range(5):
        a0 = k / 5 * 2 * pi; vv = []; ff = []; n = 10
        for i in range(n + 1):
            r = .05 + .245 * i / n; w = .55 * math.sin(pi * (.18 + .72 * i / n)) ** .8
            for j in range(7): t = j / 6 - .5; a = a0 + t * w * 1.5 + .35 * i / n; vv.append((math.cos(a) * r, -.055 + t * .075, c[2] + math.sin(a) * r))
        for i in range(n):
            for j in range(6): p = i * 7 + j; ff.append((p, p + 1, p + 8, p + 7))
        me = bpy.data.meshes.new('c'); me.from_pydata(vv, [], ff); o = bpy.data.objects.new('c', me); bpy.context.collection.objects.link(o); me.materials.append(xanh)
        for p in me.polygons: p.use_smooth = True
        o.modifiers.new('s', 'SOLIDIFY').thickness = .003
    phong_chup(.98, 22, .20, .76, 7.6)

def noi_chien():
    den = mat('den', '#101013', .30, coat=.8); v = mat('dong', '#c98a5a', .22, 1); bong = mat('b', '#040405', .06, coat=1)
    def vong(r, z, n=48, p=2.7): return [(math.copysign(abs(math.cos(a)) ** (2 / p), math.cos(a)) * r, math.copysign(abs(math.sin(a)) ** (2 / p), math.sin(a)) * r, z) for a in [i / n * 2 * pi for i in range(n)]]
    loft([vong(.27, 0), vong(.295, .008), vong(.312, .05), vong(.325, .16), vong(.327, .34), vong(.327, .376), vong(.326, .380)], den, sub=2); loft([vong(.324, .378), vong(.3335, .3785), vong(.3335, .380), vong(.3335, .402), vong(.3335, .4035), vong(.324, .404)], v, sub=1)
    loft([vong(.326, .403), vong(.327, .407), vong(.325, .45), vong(.317, .58), vong(.285, .70), vong(.20, .755), vong(.02, .765)], den, sub=2)
    box((.115, .15, .30), (0, -.40, .22), den, .035); box((.06, .16, .26), (0, -.408, .22), v, .02)
    o = box((.32, .02, .19), (0, -.303, .56), bong, .012, (math.radians(-6), 0, 0)); lcd('180', 0, -.318, .585, .13, .058, '#ffa040', math.radians(-6))
    e = mat('led', '#000', emit='#ffffff', strength=3)
    for i in range(5): tor(.0095, .0016, (-.092 + i * .046, -.324, .515), e, FR, 32, 6)
    phong_chup(.66, 24, .34, .56, 7.4)

def dieu_hoa():
    tr = mat('trang', '#f6f6f5', .22, coat=.7); xam = mat('xam', '#2a2c30', .4); v = mat('vien', '#c9ccd2', .2, 1)
    prism([(-.13, .0), (.10, .0), (.125, .06), (.125, .30), (.09, .335), (-.13, .335)], 1.30, tr, .022, seg=6)
    o = bpy.context.view_layer.objects.active
    for ob in list(bpy.context.collection.objects): ob.rotation_euler = (0, 0, -pi / 2); ob.location = (0, 0, .32)
    box((1.16, .05, .022), (0, -.105, .345), xam, .006, (math.radians(28), 0, 0)); box((1.16, .085, .010), (0, -.150, .322), tr, .004, (math.radians(38), 0, 0)); box((1.30, .003, .006), (0, -.1265, .44), v, .001)
    text('25', (.52, -.1285, .53), .055, mat('lcd', '#000', emit='#58b8ff', strength=4), extrude=.0006)
    lg = mat('gio', '#bfe6ff', .4, emit='#bfe6ff', strength=1.1, alpha=.30)
    for i in range(5): x = -.44 + i * .22; tube([(x, -.17, .29), (x + .03, -.24, .20), (x - .03, -.27, .10), (x + .02, -.30, .02)], .007, lg, radii=[1.4, 1.1, .7, .1])
    phong_chup(.86, 20, .20, .38, 7.6)

def xe_may():
    bac = mat('bac', '#c4c9d1', .24, .70, coat=1); nhua = mat('nhua', '#121214', .42, coat=.15); bong = mat('bong', '#070709', .10, coat=1); cao = mat('cao', '#0d0d0f', .62)
    cr = chrome(); xam = mat('xam', '#2b2d31', .35, .7); do = mat('do', '#c3141c', .2, coat=1); led = mat('led', '#fff', emit='#e8f2ff', strength=7); hong = mat('hau', '#b00812', .15, emit='#ff1010', strength=1.6, coat=1); cam = mat('cam', '#ff8a1e', .2, emit='#ff8a1e', strength=.8, coat=1)
    mam = mat('mam', '#1b1c1f', .28, .8, coat=.6); da = mat('da', '#0c0c0d', .55, bump=.08, bump_scale=260)
    def vongx(x, z, hw, hh, p=2.6, n=24, ng=0.):   # vòng trong mặt phẳng y-z
        o = []
        for i in range(n):
            a = i / n * 2 * pi; c, s_ = math.cos(a), math.sin(a)
            y = math.copysign(abs(c) ** (2 / p), c) * hw; zz = math.copysign(abs(s_) ** (2 / p), s_) * hh; o.append((x + ng * zz, y, z + zz))
        return o
    TR, SA = (.665, 0, .285), (-.62, 0, .285)
    def banh(c, rong):
        tor(.228, .058, c, cao, FR, 128, 20)
        for y in (-1, 1): tor(.196, .010, (c[0], y * rong * .55, c[2]), mam, FR, 96, 10)
        cyl(.200, rong * 1.05, c, mam, .004, FR); cyl(.182, rong * 1.10, c, mat('trong', '#050506', .7), .0, FR)
        for i in range(5):
            a = i / 5 * 2 * pi + .3
            for d in (-.16, .16):
                p0 = (c[0] + math.cos(a) * .035, c[1], c[2] + math.sin(a) * .035); p1 = (c[0] + math.cos(a + d) * .190, c[1], c[2] + math.sin(a + d) * .190)
                for y in (-1, 1): tube([(p0[0], y * rong * .58, p0[2]), (p1[0], y * rong * .58, p1[2])], .0125, mam, bezier=False)
        cyl(.042, rong * 1.5, c, xam, .006, FR)
    banh(TR, .080); banh(SA, .090)
    tor(.108, .013, (TR[0], -.070, TR[2]), cr, FR, 96, 6).scale = (1, 1, .22); box((.055, .035, .075), (TR[0] - .105, -.082, TR[2] + .03), do, .010)
    # phuộc, chắn bùn trước
    for y in (-.082, .082): tube([(TR[0], y, TR[2]), (.505, y, .64)], .021, xam, bezier=False); tube([(.585, y, .463), (.49, y, .67)], .017, cr, bezier=False)
    def chan(c, R, a0, a1, hw, vat):
        def f(u, v):
            a = math.radians(a0 + (a1 - a0) * u); t = v * 2 - 1; w = hw * (.55 + .45 * math.sin(pi * min(1, .25 + .75 * u)))
            r = R - .055 * abs(t) ** 2.4
            return (c[0] + math.cos(a) * r, t * w, c[2] + math.sin(a) * r)
        return manh(f, vat, 40, 16, .006)
    chan(TR, .312, 38, 158, .070, bac); chan(SA, .33, 60, 178, .085, nhua)
    # yếm trước: các vòng ngang theo chiều cao, mũi nhọn ở giữa
    YEM = [(.33, .33, .05, .085, .03), (.42, .365, .07, .135, .055), (.56, .395, .085, .180, .085), (.70, .390, .09, .200, .10), (.80, .365, .085, .190, .10), (.88, .335, .075, .155, .075), (.945, .305, .055, .105, .04)]
    def yem(z, a, no=0.):
        zs = [k[0] for k in YEM]; import numpy as np
        cx, d, w, mu = (float(np.interp(z, zs, [k[i] for k in YEM])) for i in range(1, 5))
        y = (w + no) * math.sin(a); x = cx + (d + no) * math.cos(a)
        if math.cos(a) > 0: x += mu * (1 - abs(math.sin(a))) * math.cos(a) ** .5
        return (x, y, z)
    loft([[yem(k[0], i / 32 * 2 * pi) for i in range(32)] for k in YEM], bac, sub=2)
    # cụm đèn hai bên mũi
    for s_ in (-1, 1):
        def kinh(u, v, s_=s_): a = s_ * (.18 + u * .95); z = .665 + .055 * u + v * (.115 - .045 * u); return yem(z, a, .006)
        manh(kinh, bong, 20, 10, .008)
        def dai(u, v, s_=s_): a = s_ * (.22 + u * .86); z = .676 + .060 * u + v * .013; return yem(z, a, .013)
        manh(dai, led, 20, 2, .004)
        def dai2(u, v, s_=s_): a = s_ * (.26 + u * .55); z = .742 + .034 * u + v * .010; return yem(z, a, .013)
        manh(dai2, led, 16, 2, .004)
        def xn(u, v, s_=s_): a = s_ * (.50 + u * .70); z = .585 + .045 * u + v * .020; return yem(z, a, .008)
        manh(xn, cam, 14, 2, .006)
        def hut(u, v, s_=s_): a = s_ * (.12 + u * .80); z = .44 + .05 * u + v * .055; return yem(z, a, .003)
        manh(hut, nhua, 16, 6, .006)
    def mui(u, v): z = .60 + v * .30; a = (u - .5) * .24; return yem(z, a, .007)
    manh(mui, bong, 6, 16, .006)
    # đầu xe, đồng hồ, kính chắn gió
    loft([vongx(.185, 1.005, .060, .030), vongx(.20, 1.005, .115, .042), vongx(.27, 1.0, .150, .052), vongx(.335, .985, .130, .050), vongx(.385, .970, .075, .034), vongx(.405, .962, .03, .014)], bac, sub=2)
    loft([vongx(.165, 1.030, .055, .014), vongx(.19, 1.040, .085, .020), vongx(.245, 1.052, .085, .016), vongx(.27, 1.050, .06, .008)], bong, sub=2)
    def kc(u, v): t = (u - .5) * 2; return (.385 - .10 * v - .05 * t * t, t * (.115 - .03 * v), 1.0 + .125 * v - .02 * t * t)
    manh(kc, mat('khoi', '#1a1b1f', .05, coat=1, alpha=.72), 20, 10, .004)
    for s_ in (-1, 1):
        tube([(.25, s_ * .12, 1.0), (.225, s_ * .20, 1.008), (.175, s_ * .335, 1.0)], .0165, cao); cyl(.020, .012, (.172, s_ * .342, 1.0), cr, .003, FR)
        tube([(.27, s_ * .16, 1.0), (.275, s_ * .22, .998), (.225, s_ * .325, .992)], .0055, cr); box((.05, .05, .045), (.235, s_ * .165, 1.005), nhua, .012)
        tube([(.245, s_ * .165, 1.02), (.255, s_ * .20, 1.10), (.235, s_ * .285, 1.175)], .0075, nhua)
        sph(.075, (.232, s_ * .315, 1.215), bong, (.30, 1.0, .66), (0, 0, s_ * -.18)); sph(.070, (.224, s_ * .315, 1.215), cr, (.20, .95, .62), (0, 0, s_ * -.18))
    # sống giữa, sàn để chân
    loft([vongx(.40, .60, .09, .13), vongx(.30, .50, .088, .15), vongx(.18, .455, .085, .15), vongx(.06, .475, .10, .17), vongx(-.03, .51, .12, .18)], nhua, sub=2)
    loft([vongx(.40, .30, .10, .03), vongx(.33, .275, .165, .040), vongx(.10, .265, .180, .040), vongx(-.08, .29, .165, .045), vongx(-.16, .33, .12, .04)], nhua, sub=2)
    loft([vongx(.385, .335, .11, .018), vongx(.30, .315, .180, .016), vongx(.08, .308, .190, .016), vongx(-.08, .345, .175, .018)], bac, sub=2)
    # thân sau
    loft([vongx(.055, .545, .070, .13), vongx(.03, .550, .115, .150), vongx(-.10, .575, .160, .155), vongx(-.27, .612, .178, .140), vongx(-.45, .665, .170, .115), vongx(-.63, .728, .140, .080), vongx(-.79, .785, .095, .048), vongx(-.88, .815, .055, .022)], bac, sub=2)
    loft([vongx(.05, .425, .09, .07), vongx(-.08, .435, .150, .080), vongx(-.28, .478, .160, .070), vongx(-.46, .545, .145, .052), vongx(-.62, .625, .105, .036), vongx(-.72, .685, .06, .015)], nhua, sub=2)
    for s_ in (-1, 1):
        def soc(u, v, s_=s_):
            x = -.02 - u * .62; z = .545 + u * .185 + (v - .5) * .030 * (1 - .6 * u); hw = .150 + .035 * math.sin(pi * min(1, u * .9 + .25)) - .045 * max(0, u - .45); return (x, s_ * hw, z)
        manh(soc, do, 24, 2, .006)
    loft([vongx(.085, .712, .045, .018), vongx(.05, .722, .095, .034), vongx(-.10, .752, .142, .046), vongx(-.27, .772, .158, .048), vongx(-.37, .790, .155, .052), vongx(-.43, .826, .145, .052), vongx(-.60, .862, .120, .044), vongx(-.74, .885, .085, .030), vongx(-.785, .890, .045, .012)], da, sub=2)
    tube([(-.56, -.128, .845), (-.76, -.115, .892), (-.90, -.075, .915), (-.925, 0, .920), (-.90, .075, .915), (-.76, .115, .892), (-.56, .128, .845)], .0145, xam)
    loft([vongx(-.80, .752, .085, .026), vongx(-.875, .775, .078, .024), vongx(-.905, .785, .055, .014)], hong, sub=2)
    box((.012, .15, .10), (-.985, 0, .50), mat('bien', '#f4f4f2', .35), .004, (0, .32, 0)); tube([(-.80, 0, .72), (-.92, 0, .62), (-.975, 0, .54)], .020, nhua)
    # máy, két nước, giảm xóc, ống xả
    box((.36, .20, .15), (-.30, 0, .33), xam, .035); box((.42, .10, .12), (-.44, .13, .31), xam, .04); cyl(.092, .05, (-.27, -.135, .345), nhua, .014, FR)
    for i in range(6): box((.140, .006, .008), (-.27, -.162, .300 + i * .018), xam, .001)
    P0, P1 = Vector((-.575, -.118, .345)), Vector((-.470, -.118, .610)); tube([P0, P1], .013, cr, bezier=False)
    d = (P1 - P0); e1 = Vector((0, 1, 0)); e2 = d.normalized().cross(e1)
    tube([P0 + d * (.18 + .70 * i / 90) + (e1 * math.cos(i / 90 * 7 * 2 * pi) + e2 * math.sin(i / 90 * 7 * 2 * pi)) * .027 for i in range(91)], .0062, do, bezier=False)
    def on(t, r): c = Vector((-.33, -.165, .235)).lerp(Vector((-.93, -.185, .400)), t); ax = Vector((-.60, -.02, .165)).normalized(); u = Vector((0, 1, 0)); w = ax.cross(u).normalized(); return [tuple(c + u * math.cos(k / 24 * 2 * pi) * r * .86 + w * math.sin(k / 24 * 2 * pi) * r * 1.12) for k in range(24)]
    loft([on(.0, .028), on(.06, .050), on(.25, .062), on(.80, .066), on(.95, .058), on(1.0, .046)], nhua, sub=2); loft([on(.985, .040), on(1.02, .036), on(1.03, .030)], cr, sub=1)
    def che(u, v): t = .22 + u * .56; a = pi * (1.02 + v * .62); c = Vector((-.33, -.165, .235)).lerp(Vector((-.93, -.185, .400)), t); ax = Vector((-.60, -.02, .165)).normalized(); w = ax.cross(Vector((0, 1, 0))).normalized(); return tuple(c + Vector((0, 1, 0)) * math.cos(a) * .066 - w * math.sin(a + .9) * -.080)
    manh(che, bac, 24, 10, .005)
    tube([(-.10, -.10, .26), (-.20, -.15, .20), (-.34, -.165, .236)], .018, cr); tube([(-.24, -.10, .24), (-.30, -.13, .10), (-.33, -.17, .015)], .012, xam); tube([(-.24, .10, .24), (-.30, .13, .10), (-.33, .17, .015)], .012, xam)
    phong_chup(1.05, 36, .20, .60, 7.6)

def gau_bong():
    long_ = mat('long', '#b5713a', .95, sheen=1., sheen_color='#ffd9a8', bump=.55, bump_scale=85, spec=.1); sang = mat('sang', '#f0d2a4', .95, sheen=1., sheen_color='#fff3dc', bump=.5, bump_scale=85, spec=.1)
    den = mat('den', '#0a0706', .12, coat=1); do = mat('no', '#c3141c', .45, sheen=.4)
    sph(.36, (0, 0, .40), long_, (1, .88, 1.06)); sph(.25, (0, -.17, .39), sang, (1, .60, 1.08)); sph(.315, (0, -.03, .93), long_, (1.08, .95, .95))
    for s_ in (-1, 1):
        sph(.115, (s_ * .245, .0, 1.18), long_, (1, .62, 1)); sph(.075, (s_ * .245, -.055, 1.18), sang, (1, .42, 1))
        sph(.145, (s_ * .37, -.13, .50), long_, (.80, .85, 1.55), (math.radians(-28), math.radians(s_ * 34), 0)); sph(.165, (s_ * .24, -.34, .155), long_, (.95, 1.35, .92)); sph(.105, (s_ * .24, -.545, .165), sang, (1, .22, 1))
        for k in range(3): a = math.radians(50 + 40 * k); sph(.024, (s_ * .24 + math.cos(a) * .062, -.572, .175 + math.sin(a) * .062), long_, (1, .4, 1))
        sph(.036, (s_ * .115, -.30, .985), den); sph(.0105, (s_ * .115 - .012, -.334, 1.0), mat('b', '#fff', .2, emit='#fff', strength=1.5))
        sph(.115, (s_ * .10, -.335, .665), do, (1.05, .42, .62), (0, math.radians(s_ * 20), 0))
    sph(.135, (0, -.275, .865), sang, (1.12, .80, .82)); sph(.042, (0, -.385, .905), den, (1.25, .7, .85)); sph(.042, (0, -.375, .665), do, (1, .8, 1.1))
    tube([(0, -.385, .87), (0, -.383, .835)], .006, den); tube([(-.055, -.367, .815), (-.028, -.382, .800), (0, -.383, .830), (.028, -.382, .800), (.055, -.367, .815)], .006, den)
    phong_chup(.78, 16, .22, .62, 7.4)

def cap_sach():
    than = mat('than', '#1668c7', .62, sheen=.3, bump=.18, bump_scale=230); dam = mat('dam', '#0d3f86', .62, bump=.18, bump_scale=230); cam = mat('cam', '#ff9d1e', .45); vg = vang_(.22); kh = mat('khoa', '#e9ebef', .2, 1)
    o = box((.78, .36, 1.02), (0, 0, .53), than, 0); b = o.modifiers.new('b', 'BEVEL'); b.width = .135; b.segments = 12; b.limit_method = 'ANGLE'
    o = box((.62, .20, .46), (0, -.215, .33), dam, 0); b = o.modifiers.new('b', 'BEVEL'); b.width = .075; b.segments = 10; b.limit_method = 'ANGLE'
    o = box((.655, .17, .17), (0, -.225, .545), than, 0); b = o.modifiers.new('b', 'BEVEL'); b.width = .06; b.segments = 8; b.limit_method = 'ANGLE'
    tube([(-.355, -.183, .30), (-.36, -.183, .82), (-.27, -.183, .985), (0, -.183, 1.005), (.27, -.183, .985), (.36, -.183, .82), (.355, -.183, .30)], .012, cam)
    for x in (-.17, .17): box((.075, .03, .15), (x, -.318, .505), cam, .010); box((.095, .02, .055), (x, -.336, .47), kh, .010)
    box((.05, .03, .085), (.30, -.196, .955), kh, .010)
    v = [(math.cos(math.radians(90 + 36 * i)) * (.075 if i % 2 == 0 else .032), math.sin(math.radians(90 + 36 * i)) * (.075 if i % 2 == 0 else .032)) for i in range(10)]
    st = prism(v, .022, vg, .006); st.location = (0, -.190, .80)
    tube([(-.10, .05, 1.02), (-.09, .05, 1.12), (.09, .05, 1.12), (.10, .05, 1.02)], .022, dam)
    for s_ in (-1, 1): tube([(s_ * .20, .20, .98), (s_ * .30, .36, .72), (s_ * .32, .34, .36), (s_ * .30, .18, .10)], .040, dam); o = box((.13, .20, .36), (s_ * .40, .0, .27), dam, 0); b = o.modifiers.new('b', 'BEVEL'); b.width = .05; b.segments = 8; b.limit_method = 'ANGLE'
    phong_chup(.76, 24, .24, .56, 7.4)

def sach():
    giay = mat('giay', '#f5ecd8', .8, bump=.5, bump_scale=60); vg = mat('nhu', '#ffc552', .28, .85)
    def quyen(w, d, h, z, mau, xoay, x=0., y=0.):
        b = mat('bia' + mau, mau, .42, coat=.35); g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g)
        ps = [box((w - .035, d - .05, h - .034), (.004, 0, 0), giay, .002), box((w, d, .016), (0, 0, h / 2 - .008), b, .005), box((w, d, .016), (0, 0, -h / 2 + .008), b, .005), cyl(h / 2, d, (-w / 2 + .012, 0, 0), b, .004, FR)]
        ps[-1].scale = (.42, 1, 1)
        for k in (-.36, .36): ps.append(box((.004, .012, h * .8), (-w / 2 - .029, d * k, 0), vg, 0))
        for o in ps: o.parent = g
        g.location = (x, y, z + h / 2); g.rotation_euler = (0, 0, math.radians(xoay)); return z + h
    z = quyen(1.02, .76, .13, 0, '#0f5e9c', 4); z = quyen(.96, .72, .155, z, '#c4231f', -9, .02); z = quyen(.98, .70, .115, z, '#1f8a55', 7, -.02); z = quyen(.86, .64, .14, z, '#f0a51c', -5, .02)
    # quyển mở trên cùng
    def trang(s_):
        def f(u, v): x = u * .46; return (s_ * x, (v - .5) * .60, .085 * math.sin(min(1, u * 1.15) * pi * .92) * (1 - .35 * u) + .016)
        o = manh(f, giay, 28, 8, .004); o.location = (.02, -.02, z + .012); o.rotation_euler = (0, 0, math.radians(8))
        for k in range(7):
            vv = .84 - k * .115
            def d(u, v, vv=vv, k=k): uu = .14 + u * (.70 if k % 3 else .5); p = f(uu, vv + v * .016); return (p[0], p[1], p[2] + .0045)
            q = manh(d, mat('chu', '#6a5a4a', .8), 18, 1, 0); q.location = o.location; q.rotation_euler = o.rotation_euler
    b = box((.96, .63, .014), (.02, -.02, z + .008), mat('bm', '#6a2fa0', .4, coat=.3), .004, (0, 0, math.radians(8))); trang(-1); trang(1)
    tube([(.02, .28, z + .05), (.05, -.10, z + .045), (.06, -.33, z + .03), (.10, -.40, z - .12)], .012, mat('ruy', '#c3141c', .5))
    phong_chup(.74, 26, .46, .36, 7.4)

def but_mau():
    coc = mat('coc', '#f4f4f2', .25, coat=.8); vg = vang_(.2); go = mat('go', '#e2b27a', .7); rnd = random.Random(5)
    def f(u, v): a = u * 2 * pi; r = .265 + .03 * v; return (math.cos(a) * r, math.sin(a) * r, .56 * v)
    manh(f, coc, 96, 10, .022); cyl(.265, .02, (0, 0, .012), coc, .004); tor(.297, .012, (0, 0, .56), vg); tor(.281, .008, (0, 0, .30), vg); cyl(.27, .01, (0, 0, .30), mat('toi', '#1a1210', .9), 0)
    for k in range(5): a = math.radians(-90 + (k - 2) * 27); o = sph(.036, (math.cos(a) * .278, math.sin(a) * .278, .15), mat(f'cham{k}', ['#e23b2e', '#ffb31a', '#24a05a', '#1f78d6', '#8a3fc0'][k], .3, coat=1), (1, .22, 1), (0, 0, a + pi / 2))
    M = ['#e23b2e', '#ff7a1a', '#ffc21a', '#7cc23a', '#1f9a58', '#19a7b8', '#1f6fd6', '#4a3fc0', '#a03fc0', '#e8468a', '#8a4a22', '#22262e']
    for i in range(12):
        a = i / 12 * 2 * pi + .2; r = .20 if i % 2 else .11; ng = .34 if i % 2 else .17; L = .86 + rnd.uniform(-.06, .10); p = Vector((math.cos(a) * r * .5, math.sin(a) * r * .5, .16)); d = Vector((math.cos(a) * ng, math.sin(a) * ng, 1)).normalized()
        q = d.to_track_quat('Z', 'Y').to_euler(); m = mat(f'm{i}', M[i], .28, coat=.8)
        o = cyl(.040, L, p + d * L / 2, m, .003, q, 6); 
        for pol in o.data.polygons: pol.use_smooth = False
        cyl(.040, .11, p + d * (L + .055), go, 0, q, 24, r2=.013); cyl(.0135, .035, p + d * (L + .125), m, 0, q, 16, r2=.002)
    phong_chup(.80, 14, .24, .62, 7.4)

def bong_da():
    ph = (1 + 5 ** .5) / 2; V5 = []; V6 = []
    for a in (-1, 1):
        for b in (-ph, ph): V5 += [Vector((0, a, b)).normalized(), Vector((a, b, 0)).normalized(), Vector((b, 0, a)).normalized()]
    for a in (-1, 1):
        for b in (-1, 1):
            for c in (-1, 1): V6.append(Vector((a, b, c)).normalized())
            V6 += [Vector((a / ph, 0, b * ph)).normalized(), Vector((0, a * ph, b / ph)).normalized(), Vector((a * ph, b / ph, 0)).normalized()]
    N = [(v, 2.32744, 1) for v in V5] + [(v, 2.26728, 0) for v in V6]; nu, nv = 900, 450; R = .5; vs = []; k5 = []; from mathutils import Euler
    E = Euler((.35, .25, .5)).to_matrix(); N = [(E @ v, r, k) for v, r, k in N]
    for i in range(nv + 1):
        t = pi * i / nv
        for j in range(nu):
            p = 2 * pi * j / nu; d = Vector((math.sin(t) * math.cos(p), math.sin(t) * math.sin(p), math.cos(t)))
            a = sorted(((d.dot(v) / r, k) for v, r, k in N), reverse=True)[:2]; h = (a[0][0] - a[1][0]) * 2.3; ranh = math.exp(-(h / .022) ** 2)
            vs.append(d * R * (1 - .020 * ranh + .012 * min(1, h * 6))); k5.append((a[0][1], ranh))
    fs, ms = [], []
    for i in range(nv):
        for j in range(nu): q = (i * nu + j, i * nu + (j + 1) % nu, (i + 1) * nu + (j + 1) % nu, (i + 1) * nu + j); fs.append(q); ms.append(k5[q[0]][0])
    me = bpy.data.meshes.new('bong'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('bong', me); bpy.context.collection.objects.link(o)
    me.materials.append(mat('tr', '#f4f4f1', .34, coat=.5, bump=.06, bump_scale=300)); me.materials.append(mat('de', '#121318', .32, coat=.6, bump=.06, bump_scale=300)); me.polygons.foreach_set('material_index', ms)
    for p in me.polygons: p.use_smooth = True
    o.location = (0, 0, .5); phong_chup(.62, 18, .22, .50, 7.4)

def dong_ho():
    khung = mat('khung', '#c9ccd3', .16, 1); den = mat('den', '#040405', .05, coat=1); day = mat('day', '#16181d', .55); rnd = 0
    rbox(.62, .74, .17, .17, (0, 0, .80), khung, .035); rbox(.56, .68, .02, .145, (0, -.088, .80), den, .008); rbox(.50, .62, .004, .12, (0, -.100, .80), man_hinh('mh', [(0, (.02, .02, .10)), (.5, (.10, .04, .30)), (1, (.40, .05, .30))]), .0005)
    e = mat('so', '#fff', emit='#ffffff', strength=3); text('10:08', (0, -.104, .90), .185, e, extrude=.0005); text('27', (.155, -.104, 1.035), .07, mat('so2', '#fff', emit='#ffb45e', strength=3), extrude=.0005)
    for r, c, t in ((.105, '#ff2d55', .78), (.080, '#7cff3a', .62), (.055, '#29d3ff', .85)): tube([(-.10 + math.cos(pi / 2 - a * 2 * pi * t / 40) * r, -.104, .665 + math.sin(pi / 2 - a * 2 * pi * t / 40) * r) for a in range(41)], .0095, mat('v' + c, c, emit=c, strength=2.2), bezier=False)
    for i, (h, c) in enumerate(((.055, '#ffb45e'), (.09, '#ffb45e'), (.07, '#ffb45e'), (.12, '#ff7a3c'))): box((.022, .003, h), (.075 + i * .04, -.104, .615 + h / 2), mat(f'c{i}', c, emit=c, strength=2), 0)
    cyl(.048, .05, (.332, 0, .90), khung, .008, (0, pi / 2, 0)); box((.03, .06, .17), (.314, 0, .70), khung, .012)
    def dai(s_):
        def f(u, v): t = u; w = .25 - .035 * t; a = t * 1.9; R = .40; y = R * (1 - math.cos(a)) * 1.0; z = .80 + s_ * (.35 + R * math.sin(a) * .98); return ((v - .5) * 2 * w, y, z)
        return manh(f, day, 40, 10, .055)
    dai(1); dai(-1); 
    for k in range(4): cyl(.017, .02, (0, .045 + k * .055, .80 - .35 - .19 - k * .075), den, 0, (math.radians(60), 0, 0), 24)
    phong_chup(.80, 24, .18, .78, 7.4)

DS = dict(gaubong=gau_bong, capsach=cap_sach, sach=sach, butmau=but_mau, bongda=bong_da, dongho=dong_ho, xemay=xe_may, tulanh=tu_lanh, maygiat=may_giat, locnuoc=loc_nuoc, dienthoai=dien_thoai, lockhi=loc_khi, noicom=noi_com, loakeo=loa_keo, nuocnong=nuoc_nong, tivi=tivi, hopqua=hop_qua, lixi=li_xi, vang=vang, laptop=laptop, xedap=xe_dap, quat=quat, noichien=noi_chien, dieuhoa=dieu_hoa)
if __name__ == '__main__':
    for t in (sys.argv[1:] or DS):
        reset(); DS[t](); render(t, 800, 800, int(os.environ.get('SPP', 40)))
