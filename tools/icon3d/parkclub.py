"""
パークゴルフのクラブのヘッド。アイコン (scenes/parkgolf.py) とゲームの絵 (tools/gfx/parkgolf.py) の両方で使う。
形は、使う人が貼った実物の写真から (2026-12-24「こんな形状にしてほしい」):
打つ面は平らで黒い板、後ろは丸くふくらんだドーム形の厚い積層の木、底から横にかけて銀色の金属の板とビス、
上に黒い細いシャフト。写真やロゴは使っていない。
模型の向き: +x が打つ面、z が上、原点はヘッドのまんなか (底は z = -BOTTOM)。
"""
import math

import bpy

from kit import lin, mat, noise_mat, obj, rod, sphere

FACE, BACK, BEND = 1.45, -1.55, 0.2   # 打つ面の先、ドームのてっぺん、丸くなり始める所
WIDTH, TOP, BOTTOM = 1.36, 1.27, 1.08   # 横の半分、上の高さ、底の深さ
WOOD_FRONT = 1.13
LENGTH = FACE - BACK
SHAFT_AT = (0.3, 0.0, TOP - 0.04)   # シャフトが差さる所


def radius(x):
    """長さの方向の太さ (1 = いちばん太い所)"""
    if x >= BEND:
        return 1.0 - 0.05 * ((x - BEND) / (FACE - BEND)) ** 2
    t = min(1.0, (BEND - x) / (BEND - BACK))
    return max(0.0, 1.0 - t ** 2.3) ** (1 / 2.1)


def point(x, a, s):
    """切り口の 1 点。a は角度、s は太さ。底は少し平らにする"""
    c, q = math.cos(a), math.sin(a)
    z = TOP * q if q >= 0 else -BOTTOM * (-q) ** 0.72
    return (x, WIDTH * c * s, z * s)


def lathe(name, rings, m, parent, a0=0.0, a1=math.tau, n=96, cap=False):
    """rings: [(x, 太さ)] を順に帯でつないだ面"""
    closed = abs(a1 - a0 - math.tau) < 1e-6
    cols = n if closed else n + 1
    vs = [point(x, a0 + (a1 - a0) * j / n, s) for x, s in rings for j in range(cols)]
    fs = []
    for i in range(len(rings) - 1):
        for j in range(n):
            k = (j + 1) % cols
            a, b = i * cols, (i + 1) * cols
            fs.append((a + j, a + k, b + k, b + j))
    smooth = len(fs)
    if cap:   # 最後の輪を平らにふさぐ
        fs.append(tuple((len(rings) - 1) * cols + j for j in range(cols)))
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    for i, p in enumerate(me.polygons):
        p.use_smooth = i < smooth
    o = obj(name, me, m)
    o.parent = parent
    return o


def laminated(name):
    """横に何枚も重ねた板の木目。ドームの丸みに沿って、しまが弧になる"""
    m = mat(name, '#b96a2b', rough=0.26, coat=0.85)
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']

    def node(kind, **kw):
        nd = nt.nodes.new(kind)
        for k, v in kw.items():
            setattr(nd, k, v)
        return nd

    tc = node('ShaderNodeTexCoord')
    sep = node('ShaderNodeSeparateXYZ')
    wob = node('ShaderNodeTexNoise')
    wob.inputs['Scale'].default_value = 1.1
    wob.inputs['Detail'].default_value = 4
    nt.links.new(tc.outputs['Object'], wob.inputs['Vector'])
    nt.links.new(tc.outputs['Object'], sep.inputs[0])
    z = node('ShaderNodeMath', operation='MULTIPLY_ADD')
    z.inputs[1].default_value = 0.16
    nt.links.new(wob.outputs['Fac'], z.inputs[0])
    nt.links.new(sep.outputs['Z'], z.inputs[2])
    mul = node('ShaderNodeMath', operation='MULTIPLY')
    mul.inputs[1].default_value = 4.6
    nt.links.new(z.outputs[0], mul.inputs[0])
    fr = node('ShaderNodeMath', operation='FRACT')
    nt.links.new(mul.outputs[0], fr.inputs[0])
    ramp = node('ShaderNodeValToRGB')
    stops = [(0.0, '#5e2b0e'), (0.12, '#b4621f'), (0.45, '#d98f45'), (0.6, '#9c4f1c'), (0.8, '#c9772f'), (1.0, '#5e2b0e')]
    els = ramp.color_ramp.elements
    while len(els) < len(stops):
        els.new(0.5)
    for i, (p, c) in enumerate(stops):
        els[i].position = p
        els[i].color = lin(c)
    nt.links.new(fr.outputs[0], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
    return m


def head():
    """ヘッドを作って、まとめ役の空のオブジェクトを返す (これを動かし、回す)"""
    root = bpy.data.objects.new('clubhead', None)
    bpy.context.scene.collection.objects.link(root)
    wood = laminated('lamwood')
    black = noise_mat('faceblack', ['#0d0e10', '#1c1e22', '#121316'], scale=9, rough=0.68)
    silver = mat('plate', '#eef1f3', rough=0.42, metal=0.8)
    brass = mat('screw', '#b99a55', rough=0.3, metal=1.0)

    xs = [BACK + (BEND - BACK) * (1 - math.cos(math.pi / 2 * i / 24)) for i in range(25)]
    xs += [BEND + (WOOD_FRONT - BEND) * i / 6 for i in range(1, 7)]
    lathe('wood', [(x, radius(x)) for x in xs], wood, root)

    # 打つ面の黒い板 (木よりわずかに大きく、角を丸める)
    s = radius(WOOD_FRONT)
    lathe('face', [(WOOD_FRONT - 0.02, s * 0.99), (WOOD_FRONT, s * 1.025), (FACE - 0.07, s * 1.02),
                   (FACE - 0.02, s * 0.995), (FACE, s * 0.95)], black, root, cap=True)

    # 底から横へ回る銀の板
    plate_back = -0.55
    px = [plate_back + (WOOD_FRONT - 0.04 - plate_back) * i / 10 for i in range(11)]
    lo, hi = math.radians(169), math.radians(371)
    lathe('plate', [(x, radius(x) * 1.016) for x in px], silver, root, a0=lo, a1=hi)
    for x in (-0.2, 0.72):
        for a in (math.radians(184), math.radians(356)):
            sc = sphere(0.095, point(x, a, radius(x) * 1.016), brass, sub=3)
            sc.parent = root
    return root


def collar():
    """シャフトの付け根の黒いはめ輪と、細い銀の線"""
    black = mat('collar', '#101216', rough=0.25, coat=0.8)
    chrome = mat('collarring', '#d8dde3', rough=0.2, metal=1.0)
    return black, chrome


def neck(base, up, length=0.8, parent=None):
    """base から up の向きに付け根を立てて、上の端の位置を返す"""
    black, chrome = collar()
    top = base + up * length
    parts = [rod(base - up * 0.12, top, 0.31, black, r2=0.24, bevel=0.05),
             rod(base + up * (length * 0.62), base + up * (length * 0.74), 0.285, chrome, bevel=0.02)]
    if parent:
        for o in parts:
            o.parent = parent
    return top
