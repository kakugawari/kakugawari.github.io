"""
おすべりジャンプ２: ぬいぐるみの おすべり侍を大きく。大きい丸い顔・青いかぶとに金の U の前立て・
紫と青のしころ・青海波の着物・ちょびひげ (ゲームの drawSam と、使う人の参考写真に合わせる)。
奥に ? ブロックと小判 (ぼかし)、右下に「2」(第一弾と見分ける札)。
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector

from kit import box, camera, lin, mat, noise_mat, obj, rod, sky, smooth, sphere, sun

HS = Vector((1.04, 0.95, 0.93))   # 顔のつぶし具合
R = 2.0                           # 顔の半径
YAW = math.radians(9)            # すこし右を向く


def felt(name, color, rough=0.92, bump=0.25, scale=26.0):
    """ぬいぐるみの布: ざらつきと、ふちが白っぽくなる起毛"""
    m = mat(name, color, rough=rough, spec=0.2)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Sheen Weight'].default_value = 0.35
    b.inputs['Sheen Roughness'].default_value = 0.45
    tc = nt.nodes.new('ShaderNodeTexCoord')
    no = nt.nodes.new('ShaderNodeTexNoise')
    no.inputs['Scale'].default_value = scale
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = bump
    bp.inputs['Distance'].default_value = 0.04
    nt.links.new(tc.outputs['Object'], no.inputs['Vector'])
    nt.links.new(no.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def on_head(az, el, off=0.0):
    """顔の表面の点。az=左右 (正が右)、el=上下"""
    d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    return Vector((d.x * HS.x, d.y * HS.y, d.z * HS.z)) * (R + off)


def tube(points, radius, m, taper=None, name='t'):
    """点を通るひも。端は丸くする"""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = radius
    cu.bevel_resolution = 8
    cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(points) - 1)
    for i, p in enumerate(points):
        bp = sp.bezier_points[i]
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
        bp.radius = taper[i] if taper else 1.0
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    cu.materials.append(m)
    for i in (0, len(points) - 1):
        sphere(radius * (taper[i] if taper else 1.0), points[i], m, sub=3)
    return o


def grid(name, nu, nv, fn, m, thick=0.0, bevel=0.0):
    vs = [fn(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]
    fs = []
    for i in range(nu):
        for j in range(nv):
            a = i * (nv + 1) + j
            fs.append((a, a + nv + 1, a + nv + 2, a + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    o = obj(name, me, m)
    smooth(o)
    if thick:
        so = o.modifiers.new('s', 'SOLIDIFY')
        so.thickness = thick
        so.offset = 0
    if bevel:
        bv = o.modifiers.new('b', 'BEVEL')
        bv.width = bevel
        bv.segments = 3
        bv.limit_method = 'ANGLE'
    return o


def stitch(points, m, r=0.035, step=0.3, length=0.16):
    """ぬい目 (点線)"""
    for a, b in zip(points, points[1:]):
        a, b = Vector(a), Vector(b)
        n = max(1, int((b - a).length / step))
        for k in range(n):
            p = a.lerp(b, (k + 0.25) / n)
            q = p + (b - a).normalized() * length
            rod(p, q, r, m, seg=8)


def seigaiha_image(w=1024, h=512):
    """青海波の布の絵を点ごとに作る"""
    base = lin_srgb('#35559e')
    pale = lin_srgb('#9db4e6')
    img = bpy.data.images.new('seigaiha', w, h, alpha=True)
    px = [0.0] * (w * h * 4)
    rw, rh = 128, 64
    for y in range(h):
        for x in range(w):
            col = base
            # 手前の段から順に、この点を覆う円を探す
            row0 = y // rh
            for row in (row0 - 1, row0, row0 + 1):
                off = (row % 2) * rw / 2
                cx = round((x - off) / rw) * rw + off
                cy = row * rh
                d = math.hypot(x - cx, y - cy)
                if d < rw / 2 + 4 and y >= cy - 1:
                    ring = d / (rw / 2)
                    col = pale if (0.86 < ring < 0.97 or 0.55 < ring < 0.66 or 0.25 < ring < 0.35) else base
                    break
            i = (y * w + x) * 4
            px[i:i + 4] = (col[0], col[1], col[2], 1.0)
    img.pixels = px
    img.pack()
    return img


def lin_srgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def kimono_mat():
    m = felt('kimono', '#35559e', bump=0.2)
    nt = m.node_tree
    tx = nt.nodes.new('ShaderNodeTexImage')
    tx.image = seigaiha_image()
    nt.links.new(tx.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return m


def body_r(z):
    """着物の太さ (高さ z のところ)"""
    t = min(1.0, max(0.0, (-1.35 - z) / 2.4))
    return 1.05 + 1.25 * math.sin(t * math.pi / 2) ** 0.8


def on_body(az, z, off=0.0):
    r = body_r(z) + off
    return Vector((math.sin(az) * r * 1.05, -math.cos(az) * r * 0.82, z))


def build():
    random.seed(11)
    before = set(bpy.context.scene.collection.objects)

    skin = felt('skin', '#ffd0a0', bump=0.3)
    blue = felt('blue', '#2c5cc9', rough=0.6, bump=0.15)
    navy = felt('navy', '#1d3d8f', rough=0.65, bump=0.15)
    purple = felt('purple', '#7a3fbe', rough=0.7, bump=0.2)
    gold = mat('gold', '#ffbe1a', rough=0.34, metal=0.75)
    black = felt('black', '#1d1512', rough=0.7, bump=0.1)
    eye = mat('eye', '#140e0c', rough=0.08, coat=1.0)
    white = felt('white', '#f6f4ec', bump=0.2)
    glint = mat('glint', '#ffffff', rough=0.2)
    pink = felt('pink', '#f59a8c', bump=0.3)
    cord = felt('cord', '#dce9fb', rough=0.8)
    thread = mat('thread', '#e9eefc', rough=0.7)
    threadg = mat('threadg', '#ffd45a', rough=0.5)

    # かお
    head = sphere(R, (0, 0, 0), skin, sub=6)
    head.scale = HS

    for s in (-1, 1):
        # め
        e = sphere(0.23, on_head(s * 0.32, -0.13, -0.05), eye, sub=4)
        e.scale = (1.0, 0.8, 1.12)
        sphere(0.062, on_head(s * 0.32 + 0.035, -0.09, 0.15), glint, sub=3)
        # まゆ (つり上がった太いまゆ)
        tube([on_head(s * 0.56, 0.15, 0.05), on_head(s * 0.36, 0.09, 0.07), on_head(s * 0.14, -0.005, 0.06)],
             0.105, black, taper=[0.85, 1.05, 0.9])
        # ほっぺ
        c = sphere(0.33, on_head(s * 0.66, -0.34, -0.09), pink, sub=4)
        c.scale = (1.0, 0.42, 0.72)
        c.rotation_euler = (0, 0, s * 0.66)
        # ちょびひげ
        tube([on_head(s * 0.035, -0.35, 0.07), on_head(s * 0.16, -0.355, 0.09), on_head(s * 0.31, -0.42, 0.04)],
             0.095, black, taper=[1.0, 1.0, 0.45])
    # はな
    n = sphere(0.14, on_head(0, -0.24, -0.04), skin, sub=4)
    n.scale = (1.15, 0.9, 0.85)

    # かぶと (はち)
    K = Vector((0, 0.08, 0.62))
    KR = Vector((2.16, 2.04, 1.72))
    LOW = 0.075

    def dome(az, el, off=0.0):
        d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
        return K + Vector((d.x * (KR.x + off), d.y * (KR.y + off), d.z * (KR.z + off)))

    grid('dome', 96, 24, lambda u, v: dome(u * math.tau, LOW + v * (math.pi / 2 - LOW)), blue)
    for i in range(10):
        az = (i + 0.5) * math.tau / 10
        tube([dome(az, LOW + k * (1.45 - LOW) / 6, 0.015) for k in range(7)], 0.045, navy)
        for k in range(3):
            sphere(0.055, dome(az + 0.1, LOW + 0.14 + k * 0.22, 0.02), gold, sub=2)
    sphere(0.26, dome(0, math.pi / 2), gold, sub=4)
    # まびさし と はちまき
    grid('visor', 48, 4, lambda u, v: dome((u - 0.5) * 2.0, LOW + 0.02, v * 0.42 * math.sin(u * math.pi))
         + Vector((0, 0, -v * 0.16)), navy, thick=0.1, bevel=0.03)
    tube([dome(i * math.tau / 40, LOW, 0.02) for i in range(41)], 0.17, navy)
    stitch([dome((i / 20 - 0.5) * 2.6, LOW, 0.19) for i in range(21)], thread)

    # しころ (横に はりだす 3 段)。az は前が 0
    layers = [(blue, 2.10, 2.86, 1.02, 0.22), (purple, 2.36, 3.18, 0.40, -0.44), (blue, 2.56, 3.46, -0.22, -1.10)]
    for s in (-1, 1):
        for idx, (m, r0, r1, z0, z1) in enumerate(layers):
            a0, a1 = 0.98 + idx * 0.03, 2.55

            def plate(u, v, r0=r0, r1=r1, z0=z0, z1=z1, a0=a0, a1=a1, s=s):
                a = s * (a0 + (a1 - a0) * u)
                r = r0 + (r1 - r0) * v
                return Vector((math.sin(a) * r, -math.cos(a) * r * 0.9, z0 + (z1 - z0) * v + 0.12 * (1 - u)))

            grid('shikoro%d%d' % (idx, s), 32, 4, plate, m, thick=0.14, bevel=0.05)
            edge = [plate(i / 14, 0.8) + Vector((0, -0.02, 0.1)) for i in range(15)]
            stitch(edge, threadg if idx == 1 else thread)
            front = [plate(0.05, v) + Vector((0, -0.11, 0)) for v in (0.1, 0.9)]
            stitch(front, thread, step=0.22, length=0.12)

    # まえだて (金の U)。平たく切りぬいた形
    def bez(p0, p1, p2, t):
        return p0 * (1 - t) ** 2 + p1 * 2 * t * (1 - t) + p2 * t ** 2

    P0, P1, P2 = Vector((-1.36, 4.05)), Vector((-1.72, 1.74)), Vector((0.0, 1.62))
    line = [bez(P0, P1, P2, i / 20) for i in range(21)]
    line += [Vector((-p.x, p.y)) for p in reversed(line[:-1])]
    left, right = [], []
    for i, p in enumerate(line):
        d = (line[min(i + 1, len(line) - 1)] - line[max(i - 1, 0)]).normalized()
        nrm = Vector((-d.y, d.x))
        w = 0.24 + 0.09 * (abs(i - 20) / 20) ** 2
        left.append(p + nrm * w)
        right.append(p - nrm * w)

    def crest_y(z):
        return -2.3 + (z - 1.6) * 0.1

    vs, fs = [], []
    n_pts = len(line)
    for side in (left, right):
        vs += [(p.x, crest_y(p.y), p.y) for p in side]
    for i in range(n_pts - 1):
        fs.append((i, i + 1, n_pts + i + 1, n_pts + i))
    me = bpy.data.meshes.new('crest')
    me.from_pydata(vs, [], fs)
    cr = obj('crest', me, gold)
    so = cr.modifiers.new('s', 'SOLIDIFY')
    so.thickness = 0.2
    so.offset = 0
    bv = cr.modifiers.new('b', 'BEVEL')
    bv.width = 0.07
    bv.segments = 4
    bv.limit_method = 'ANGLE'
    rod((0, -2.28, 1.72), (0, -2.52, 1.72), 0.36, gold, bevel=0.1)

    # あごひも と むすび目
    for s in (-1, 1):
        tube([on_head(s * 1.12, 0.22, 0.07), on_head(s * 0.9, -0.3, 0.08), on_head(s * 0.5, -0.75, 0.08),
              on_head(0, -1.0, 0.12)], 0.075, cord)
    knot = on_head(0, -1.0, 0.24)
    sphere(0.17, knot, cord, sub=3)
    for s in (-1, 1):
        tube([knot, knot + Vector((s * 0.52, -0.08, 0.16)), knot + Vector((s * 0.56, -0.08, -0.12)), knot], 0.062, cord)
        tube([knot, knot + Vector((s * 0.2, -0.22, -0.34)), knot + Vector((s * 0.36, -0.28, -0.66))], 0.062, cord)

    # からだ (青海波の着物)
    nu, nv = 96, 32
    zs = lambda v: -1.3 - v * 2.6
    body = grid('body', nu, nv, lambda u, v: on_body(u * math.tau - math.pi, zs(v)), kimono_mat())
    uvl = body.data.uv_layers.new()
    for poly in body.data.polygons:
        for li in poly.loop_indices:
            vi = body.data.loops[li].vertex_index
            i, j = divmod(vi, nv + 1)
            uvl.data[li].uv = (i / nu * 3.0, (1 - j / nv) * 2.2)
    # えり
    collar = felt('collar', '#fbf7ea', bump=0.2)
    for s, off in ((-1, 0.13), (1, 0.07)):
        tube([on_body(s * 0.95, -1.55, off), on_body(s * 0.55, -2.2, off + 0.04),
              on_body(0, -2.95, off + 0.03), on_body(-s * 0.22, -3.25, off)], 0.14, collar)
    # おび
    tube([on_body(i * math.tau / 40, -3.55, 0.04) for i in range(41)], 0.27, felt('obi', '#e8862c', bump=0.2))
    # うで と まるい手 (右手は ぐっと前に)
    sleeve = felt('sleeve', '#35559e', bump=0.3)
    for s, hand in ((-1, Vector((-2.55, -0.75, -3.0))), (1, Vector((2.4, -1.35, -2.45)))):
        sh = Vector((s * 1.25, -0.1, -2.0))
        rod(sh, sh.lerp(hand, 0.82), 0.62, sleeve, r2=0.56, bevel=0.2)
        rod(sh.lerp(hand, 0.74), sh.lerp(hand, 0.86), 0.6, collar, bevel=0.05)
        sphere(0.56, hand, skin, sub=4)

    # 侍ぜんたいを すこし回す
    root = bpy.data.objects.new('sam', None)
    bpy.context.scene.collection.objects.link(root)
    for o in set(bpy.context.scene.collection.objects) - before - {root}:
        o.parent = root
    root.rotation_euler = (0, 0, YAW)

    # 「2」の札 (第一弾と見分ける)
    bx, by, bz = 2.42, -3.1, -2.05
    rod((bx, by + 0.3, bz), (bx, by, bz), 0.92, mat('rim', '#ffffff', rough=0.35), bevel=0.1)
    rod((bx, by, bz), (bx, by - 0.1, bz), 0.74, mat('badge', '#ff5468', rough=0.35, coat=0.6), bevel=0.04)
    tx = bpy.data.curves.new('two', 'FONT')
    tx.body = '2'
    tx.size = 1.15
    tx.align_x = 'CENTER'
    tx.align_y = 'CENTER'
    tx.extrude = 0.06
    tx.offset = 0.028
    tx.bevel_depth = 0.015
    to = bpy.data.objects.new('two', tx)
    bpy.context.scene.collection.objects.link(to)
    to.location = (bx, by - 0.18, bz)
    to.rotation_euler = (math.pi / 2, 0, 0)
    tx.materials.append(mat('twow', '#ffffff', rough=0.4))

    # 奥: ? ブロックと れんが、小判、丘
    q = mat('qblock', '#ffb52e', rough=0.4, coat=0.4)
    brick = mat('brick', '#e8824a', rough=0.6)
    for x, m in ((-6.4, brick), (-4.4, q)):
        box((1.9, 1.9, 1.9), (x, 9.0, 3.0), m, bevel=0.22)
    qt = bpy.data.curves.new('q', 'FONT')
    qt.body = '?'
    qt.size = 1.7
    qt.align_x = 'CENTER'
    qt.align_y = 'CENTER'
    qt.offset = 0.05
    qt.extrude = 0.05
    qo = bpy.data.objects.new('q', qt)
    bpy.context.scene.collection.objects.link(qo)
    qo.location = (-4.4, 8.0, 3.0)
    qo.rotation_euler = (math.pi / 2, 0, 0)
    qt.materials.append(mat('qw', '#fff8e0', rough=0.4))
    kg = mat('koban', '#ffc62b', rough=0.25, metal=0.85)
    for x, z, s in ((4.5, 3.3, 1.0), (5.3, 1.2, 0.7)):
        o = rod((x, 8.0, z), (x, 8.25, z), 0.95 * s, kg, bevel=0.1)
        o.scale = (0.72, 1.0, 1.0)
    hill = [felt('hill%d' % i, c, bump=0.1) for i, c in enumerate(['#6cc94a', '#52b43e'])]
    for x, y, z, r, i in ((-9, 20, -10.5, 8.0, 0), (8.5, 19, -10.0, 7.6, 1), (0, 28, -13, 9.5, 1), (-17, 30, -12, 10, 1), (17, 30, -11, 9, 0)):
        sphere(r, (x, y, z), hill[i], sub=5)

    sky([(0.0, '#d8f1ff'), (0.5, '#a8dcff'), (1.0, '#5fb0f0')], light=0.55)
    sun((-0.5, -0.7, 0.55), 2.7, color=(1.0, 0.95, 0.88), angle=20)
    sun((0.85, 0.15, 0.5), 2.2, color=(1.0, 0.86, 0.62), angle=8)
    sun((0.1, -0.9, 0.0), 0.5, color=(0.85, 0.9, 1.0), angle=30)
    camera((0, -24.0, 2.0), (0, 0, 0.28), 101, fstop=0.2, focus=(0.3, -2.4, 0.0))
