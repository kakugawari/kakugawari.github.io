"""
parkgolf.py — パークゴルフのゲーム内の絵 (parkgolf/img/) を、3D のアイコンと同じ雰囲気で描く。

  python3 -m pip install bpy pillow
  python3 tools/gfx/parkgolf.py            ぜんぶ描く
  python3 tools/gfx/parkgolf.py sky balls  選んで描く (sky / trees / grass / balls / club / title)

描く物: 空 (ぐるっと一周つながる)・広葉樹・松・芝 3 種 (継ぎ目なし)・球 5 色・クラブ・タイトルの絵。
"""
import importlib.util
import math
import os
import random
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'icon3d'))
sys.dont_write_bytecode = True

import bpy  # bmesh と mathutils は bpy を読んでから
import bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector, noise
from PIL import Image, ImageEnhance

from kit import lin, mat, noise_mat, obj, reset, rod, sphere, sun

OUT = os.path.join(ROOT, 'parkgolf', 'img')


def shoot(w, h, samples=48, transparent=False, exposure=0.0):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.film_transparent = transparent
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    with tempfile.TemporaryDirectory() as tmp:
        sc.render.filepath = os.path.join(tmp, 'x.png')
        bpy.ops.render.render(write_still=True)
        im = Image.open(sc.render.filepath)
        im.load()
    return im


def flat_world(color, strength):
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = lin(color)
    bg.inputs['Strength'].default_value = strength


def ortho(loc, target, scale):
    cam = bpy.data.cameras.new('c')
    cam.type = 'ORTHO'
    cam.ortho_scale = scale
    o = bpy.data.objects.new('c', cam)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    return o


def mesh(name, vs, fs, m):
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    return obj(name, me, m)


# ---------------------------------------------------------------- 空
def sky_world():
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    L = nt.links.new
    out, bg = N('ShaderNodeOutputWorld'), N('ShaderNodeBackground')
    tc, sp = N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ')
    L(tc.outputs['Generated'], sp.inputs[0])
    rp = N('ShaderNodeValToRGB')
    els = rp.color_ramp.elements
    stops = [(0.0, '#e6f6ff'), (0.07, '#bfe6fd'), (0.16, '#8fccf7'), (0.32, '#57a6e9'), (0.65, '#3a86d8')]
    while len(els) < len(stops):
        els.new(0.5)
    for i, (p, c) in enumerate(stops):
        els[i].position, els[i].color = p, lin(c)
    L(sp.outputs['Z'], rp.inputs['Fac'])
    # ふわっとした雲
    mp = N('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.0, 1.0, 2.6)
    no = N('ShaderNodeTexNoise')
    no.inputs['Scale'].default_value = 2.3
    no.inputs['Detail'].default_value = 9
    no.inputs['Roughness'].default_value = 0.62
    L(tc.outputs['Generated'], mp.inputs['Vector'])
    L(mp.outputs['Vector'], no.inputs['Vector'])
    cr = N('ShaderNodeMapRange')
    cr.interpolation_type = 'SMOOTHSTEP'
    cr.inputs['From Min'].default_value = 0.55
    cr.inputs['From Max'].default_value = 0.68
    L(no.outputs['Fac'], cr.inputs['Value'])
    band = N('ShaderNodeMapRange')
    band.interpolation_type = 'SMOOTHSTEP'
    band.inputs['From Min'].default_value = 0.07
    band.inputs['From Max'].default_value = 0.14
    L(sp.outputs['Z'], band.inputs['Value'])
    mul = N('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    L(cr.outputs['Result'], mul.inputs[0])
    L(band.outputs['Result'], mul.inputs[1])
    mix = N('ShaderNodeMix')
    mix.data_type = 'RGBA'
    L(mul.outputs['Value'], mix.inputs['Factor'])
    L(rp.outputs['Color'], mix.inputs['A'])
    mix.inputs['B'].default_value = lin('#ffffff')
    L(mix.outputs['Result'], bg.inputs['Color'])
    # 画面に映る空はそのままの色、木に当たる空の光はすこし弱く
    lp, bg2, ms = N('ShaderNodeLightPath'), N('ShaderNodeBackground'), N('ShaderNodeMixShader')
    bg2.inputs['Color'].default_value = lin('#bcd9f2')
    bg2.inputs['Strength'].default_value = 0.75
    L(lp.outputs['Is Camera Ray'], ms.inputs['Fac'])
    L(bg2.outputs[0], ms.inputs[1])
    L(bg.outputs[0], ms.inputs[2])
    L(ms.outputs[0], out.inputs['Surface'])


def leafy_ball(name, m, sub=4):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    for v in bm.verts:
        v.co *= 1 + 0.22 * noise.noise(v.co * 3.1) + 0.12 * noise.noise(v.co * 7.3)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(m)
    return me


def draw_sky():
    reset()
    random.seed(21)
    sky_world()
    layers = [  # 距離, 高さの角度(度), 数, 色
        (240, (2.6, 6.4), 170, ['#86b9b4', '#93c4bd']),
        (170, (2.0, 4.8), 260, ['#5ea163', '#6fae6c', '#4f9458']),
        (120, (1.0, 4.4), 250, ['#2f7a30', '#418f37', '#24662a', '#56a040']),
    ]
    for li, (dist, (lo, hi), n, cols) in enumerate(layers):
        meshes = [leafy_ball('far%d%d' % (li, i), mat('far%d%d' % (li, i), c, rough=0.95, spec=0.1)) for i, c in enumerate(cols)]
        for k in range(n):
            a = (k + random.uniform(-0.5, 0.5)) / n * math.tau
            top = dist * math.tan(math.radians(random.uniform(lo, hi) * (0.85 + 0.75 * noise.noise(Vector((a * 7, li * 5.3, 0.5))))))
            r = max(0.6, top * random.uniform(0.55, 0.8))
            o = bpy.data.objects.new('t', random.choice(meshes))
            bpy.context.scene.collection.objects.link(o)
            d = dist + random.uniform(-6, 6)
            o.location = (math.cos(a) * d, math.sin(a) * d, max(0, top - r))
            o.scale = (r, r, r * random.uniform(0.85, 1.15))
            o.rotation_euler = (0, 0, random.uniform(0, 6.3))
    mesh('ground', [(-400, -400, -0.3), (400, -400, -0.3), (400, 400, -0.3), (-400, 400, -0.3)], [(0, 1, 2, 3)],
         mat('gr', '#5c9c3c', rough=1.0, spec=0.0))
    sun((-0.4, -0.5, 0.65), 3.4, color=(1.0, 0.95, 0.85), angle=5)
    w, h = 2592, 768
    cam = bpy.data.cameras.new('c')
    cam.type = 'PANO'
    cam.panorama_type = 'EQUIRECTANGULAR'
    cam.longitude_min, cam.longitude_max = -math.pi, math.pi
    cam.latitude_min = math.radians(-0.4)
    cam.latitude_max = cam.latitude_min + math.tau * h / w
    o = bpy.data.objects.new('c', cam)
    bpy.context.scene.collection.objects.link(o)
    o.location = (0, 0, 0.8)
    o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.scene.camera = o
    im = shoot(w, h, samples=24)
    im.convert('RGB').save(os.path.join(OUT, 'sky.jpg'), quality=82, optimize=True, progressive=True)


# ---------------------------------------------------------------- 木
def leaves(name, centers, per, rad, size, m, up=0.35):
    """centers のまわりに、葉を per 枚ずつ散らす"""
    vs, fs = [], []
    for c, r in centers:
        for _ in range(per):
            d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
            p = Vector(c) + d * r * rad * random.uniform(0.62, 1.04)
            n = (d + Vector((0, -0.3, up))).normalized()
            a = n.orthogonal().normalized()
            a = Matrix.Rotation(random.uniform(0, math.tau), 3, n) @ a
            b = n.cross(a)
            s = size * random.uniform(0.7, 1.25)
            i = len(vs)
            vs += [p + a * s, p + b * s * 0.55, p - a * s, p - b * s * 0.55]
            fs.append((i, i + 1, i + 2, i + 3))
    mesh(name, vs, fs, m)


def branch(p0, p1, r0, r1, m):
    rod(p0, p1, r0, m, r2=r1, seg=14)


def broadleaf():
    bark = noise_mat('bark', ['#5c3a1e', '#8a5a32', '#a8764a'], scale=3, rough=0.85, stretch=(4, 4, 0.5), bump=0.5)
    branch((0, 0, 0), (0.05, 0, 2.6), 0.36, 0.25, bark)
    branch((0, 0, 0), (0, 0, 0.55), 0.48, 0.34, bark)
    crowns = [(0, 0, 4.9, 1.75), (-1.75, 0.1, 4.0, 1.3), (1.8, 0, 4.15, 1.3), (-0.9, -0.3, 5.7, 1.2),
              (1.0, 0.1, 5.75, 1.2), (0, -0.5, 3.7, 1.25), (0.05, 0.2, 6.35, 0.95), (-2.35, 0, 4.85, 0.85),
              (2.35, 0.2, 5.0, 0.85), (-0.2, 0.8, 4.4, 1.5)]
    for x, y, z, r in crowns:
        branch((0.03, 0, 2.3), (x * 0.72, y * 0.72, z - r * 0.25), 0.16, 0.04, bark)
    centers = []
    for x, y, z, r in crowns:
        for _ in range(14):
            d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
            centers.append((Vector((x, y, z)) + d * r * 0.72, r * 0.36))
        centers.append((Vector((x, y, z)), r * 0.7))
    cols = ['#4f9a2c', '#66b332', '#81c63b', '#3d8227', '#a0d448']
    random.shuffle(centers)
    for i, c in enumerate(cols):
        leaves('lf%d' % i, centers[i::len(cols)], 190, 1.0, 0.11, mat('leaf%d' % i, c, rough=0.55, spec=0.3))


def pine():
    bark = noise_mat('bark', ['#5e3820', '#8c5634', '#ad7448'], scale=3, rough=0.85, stretch=(4, 4, 0.7), bump=0.5)
    branch((0, 0, 0), (0.04, 0, 4.0), 0.3, 0.17, bark)
    branch((0.04, 0, 4.0), (-0.02, 0, 7.2), 0.17, 0.03, bark)
    branch((0, 0, 0), (0, 0, 0.5), 0.4, 0.29, bark)
    pads = []
    levels = 9
    for i in range(levels):
        t = i / (levels - 1)
        z = 2.35 + t * 4.55
        reach = (2.35 - 1.85 * t) * (1.0 if i % 2 == 0 else 0.86)
        for k in range(5):
            a = k / 5 * math.tau + i * 0.9 + random.uniform(-0.25, 0.25)
            end = Vector((math.cos(a) * reach, math.sin(a) * reach * 0.7, z + random.uniform(-0.12, 0.3)))
            branch((0, 0, z - 0.25), end, 0.07, 0.02, bark)
            for f, rr in ((1.0, 0.5), (0.68, 0.42)):
                pads.append((end * f + Vector((0, 0, (z - 0.2) * (1 - f))), rr * (1.0 - 0.35 * t)))
    pads.append((Vector((0, 0, 7.3)), 0.38))
    cols = ['#24662c', '#2f7a33', '#3d8c38', '#1d5526', '#57a043']
    random.shuffle(pads)
    for j, c in enumerate(cols):
        vs, fs = [], []
        for p, r in pads[j::len(cols)]:
            for _ in range(620):
                q = p + Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-0.4, 0.4))) * r
                if (q.x - p.x) ** 2 + (q.y - p.y) ** 2 > r * r:
                    continue
                d = Vector((random.gauss(0, 0.8), random.gauss(0, 0.8), random.uniform(0.2, 1.0))).normalized()
                side = d.orthogonal().normalized() * 0.014
                i = len(vs)
                vs += [q - side, q + side, q + d * random.uniform(0.14, 0.24)]
                fs.append((i, i + 1, i + 2))
        mesh('needle%d' % j, vs, fs, mat('pine%d' % j, c, rough=0.6, spec=0.25))


def draw_tree(name, build, w, h, seed):
    reset()
    random.seed(seed)
    build()
    flat_world('#bfd9f0', 0.95)
    sun((-0.55, -0.55, 0.6), 4.0, color=(1.0, 0.94, 0.8), angle=12)
    sun((0.8, 0.3, 0.45), 2.2, color=(1.0, 0.88, 0.55), angle=10)
    lo, hi = Vector((1e9, 1e9, 1e9)), Vector((-1e9, -1e9, -1e9))
    for o in bpy.context.scene.collection.objects:
        if o.type != 'MESH':
            continue
        bpy.context.view_layer.update()
        for v in o.data.vertices:
            p = o.matrix_world @ v.co
            lo = Vector(map(min, lo, p))
            hi = Vector(map(max, hi, p))
    W, H = w * 2, h * 2
    half = max(-lo.x, hi.x) * 1.02
    height = max((hi.z - lo.z) * 1.03, 2 * half * H / W)
    cz = height * (0.5 - 0.012)
    ortho((0, -40, cz), (0, 0, cz), max(height, height * W / H))
    im = shoot(W, H, samples=40, transparent=True).resize((w, h), Image.LANCZOS)
    alpha = im.getchannel('A').point(lambda a: 0 if a < 6 else a)
    im.putalpha(alpha)
    im.quantize(colors=220, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(
        os.path.join(OUT, name), optimize=True)


def draw_trees():
    draw_tree('tree1.png', broadleaf, 411, 420, 4)
    draw_tree('tree2.png', pine, 357, 460, 9)


# ---------------------------------------------------------------- 芝
def turf(name, seed, base, cols, count, height, width, lean, tufts=0, mean=None, contrast=1.0):
    """1 四方の継ぎ目のない芝。端をまたぐ葉は反対側にも写す"""
    reset()
    random.seed(seed)
    mats = [mat('b%d' % i, c, rough=0.6, spec=0.25) for i, c in enumerate(cols)]
    data = [([], []) for _ in cols]

    def blade(k, x, y, h, w, a, l):
        dx, dy = math.cos(a) * w, math.sin(a) * w
        la = random.uniform(0, math.tau)
        lx, ly = math.cos(la) * l, math.sin(la) * l
        reach = l + w
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                X, Y = x + ox, y + oy
                if X < -reach or X > 1 + reach or Y < -reach or Y > 1 + reach:
                    continue
                vs, fs = data[k]
                i = len(vs)
                vs += [(X - dx, Y - dy, 0), (X + dx, Y + dy, 0),
                       (X + lx * .5 + dx * .6, Y + ly * .5 + dy * .6, h * .7),
                       (X + lx * .5 - dx * .6, Y + ly * .5 - dy * .6, h * .7), (X + lx, Y + ly, h)]
                fs += [(i, i + 1, i + 2, i + 3), (i + 3, i + 2, i + 4)]

    for n in range(count):
        blade(random.randrange(len(cols)), random.random(), random.random(), height * random.uniform(0.6, 1.3),
              width * random.uniform(0.7, 1.3), random.uniform(0, math.tau), lean * random.uniform(0.4, 1.4))
    for _ in range(tufts):
        x, y, k = random.random(), random.random(), random.randrange(len(cols))
        for _ in range(26):
            blade(k, (x + random.gauss(0, 0.012)) % 1, (y + random.gauss(0, 0.012)) % 1, height * 1.6,
                  width, random.uniform(0, math.tau), lean * 2.2)
    for i, (vs, fs) in enumerate(data):
        mesh('t%d' % i, vs, fs, mats[i])
    mesh('soil', [(-1, -1, 0), (2, -1, 0), (2, 2, 0), (-1, 2, 0)], [(0, 1, 2, 3)], mat('soil', base, rough=1.0, spec=0.0))
    flat_world('#cfe4ff', 0.85)
    sun((-0.45, 0.35, 0.7), 3.6, color=(1.0, 0.95, 0.82), angle=20)
    ortho((0.5, 0.5, 5), (0.5, 0.5, 0), 1.0)
    im = shoot(512, 512, samples=32).convert('RGB')
    if mean:
        px = list(im.resize((64, 64), Image.BOX).getdata())
        cur = [sum(p[i] for p in px) / len(px) for i in range(3)]
        bands = [b.point(lambda v, s=mean[i], c=cur[i]: max(0, min(255, round(s + (v - c) * contrast * s / max(c, 1))))) for i, b in enumerate(im.split())]
        im = Image.merge('RGB', bands)
    im.save(os.path.join(OUT, name), quality=80, optimize=True, progressive=True)


def draw_grass():
    turf('green.jpg', 31, '#4f9a22', ['#66b82c', '#7fcb36', '#97d946', '#58a826'], 16000, 0.014, 0.0032, 0.013,
         mean=(92, 184, 34), contrast=0.85)
    turf('fair.jpg', 32, '#468a24', ['#5aa32c', '#6cb634', '#4f9427', '#82c240'], 9000, 0.025, 0.0042, 0.022,
         mean=(98, 158, 54), contrast=0.8)
    turf('rough.jpg', 33, '#24521a', ['#347422', '#458a29', '#2a601c', '#569832', '#77983c'], 3800, 0.07, 0.006, 0.06,
         tufts=55, mean=(58, 104, 34), contrast=0.9)


# ---------------------------------------------------------------- 球
BALLS = ['#ff6a00', '#62e000', '#f5167f', '#f2e200', '#00b8f0']   # app.js の BCOL の順
CELL = 160


def draw_balls():
    sheet = Image.new('RGBA', (CELL * len(BALLS), CELL), (0, 0, 0, 0))
    for i, c in enumerate(BALLS):
        reset()
        sphere(1.0, (0, 0, 0), mat('ball', c, rough=0.2, coat=1.0), sub=6)
        # 芝の照り返し (絵には写さない)
        floor = mesh('floor', [(-6, -6, -1.04), (6, -6, -1.04), (6, 6, -1.04), (-6, 6, -1.04)], [(0, 1, 2, 3)],
                     mat('floor', '#69bd2c', rough=1.0, spec=0.0))
        floor.visible_camera = False
        flat_world('#cfe6ff', 0.8)
        sun((-0.45, -0.6, 0.65), 3.4, color=(1.0, 0.94, 0.82), angle=14)
        sun((0.85, 0.2, 0.4), 1.6, color=(1.0, 0.88, 0.6), angle=8)
        a = math.radians(22)
        ortho((0, -10 * math.cos(a), 10 * math.sin(a)), (0, 0, 0), 2.04)
        sheet.paste(shoot(CELL, CELL, samples=64, transparent=True), (i * CELL, 0))
    sheet.save(os.path.join(OUT, 'balls.png'), optimize=True)


# ---------------------------------------------------------------- クラブ
CLUB_W, CLUB_H, CLUB_SCALE = 400, 330, 5.0   # 絵の大きさと、横に入る長さ (模型の単位)


def draw_club():
    """アイコンと同じ形のヘッド (樽形の木・打つ面・金の輪・上の金具) を、ゲームの目線から描く。
    打つ向き (画面の上) から右へ 45 度ひらいて、ヘッドの長さが見えるようにする。シャフトは app.js が描く。
    描いたあと、app.js の CLUB に書く座標 (px) を表示する"""
    reset()
    random.seed(7)
    wood = noise_mat('wood', ['#6b3413', '#a8602a', '#c8853f', '#8a4a1c', '#d79a52'], scale=1.3,
                     rough=0.28, stretch=(2.6, 2.6, 0.22), coat=0.8)
    dark = noise_mat('darkwood', ['#3a1a08', '#5c2c10', '#47200b'], scale=2, rough=0.25, stretch=(3, 3, .5), coat=0.8)
    brass = mat('brass', '#e0b25a', rough=0.22, metal=1.0)
    chrome = mat('chrome', '#d8dde3', rough=0.18, metal=1.0)
    head = bpy.data.objects.new('head', None)
    bpy.context.scene.collection.objects.link(head)
    cx = 1.71   # アイコンの部品をそのまま使い、長さのまんなかを原点にする

    def part(a, b, r, m, **kw):
        o = rod((a + cx, 0, 0), (b + cx, 0, 0), r, m, **kw)
        o.parent = head

    part(-3.4, -0.05, 0.98, wood, r2=1.08, bevel=0.32)
    part(-0.12, 0.16, 1.06, dark, bevel=0.07)
    part(0.12, 0.2, 0.62, brass, bevel=0.03)
    part(-3.62, -3.34, 0.86, brass, bevel=0.1)
    part(-3.67, -3.6, 0.5, dark, bevel=0.03)
    part(-0.55, -0.38, 1.085, brass, bevel=0.04)
    part(-2.95, -2.82, 1.02, brass, bevel=0.04)
    yaw = math.radians(45)   # 模型の x (打つ面の向き) を、右前 45 度へ
    head.rotation_euler = (0, 0, yaw)
    bpy.context.view_layer.update()
    # 上の金具: 手もと (左上) の向きに立てる。向きは世界の座標で決める
    base = head.matrix_world @ Vector((-0.1, 0, 0.82))
    up = Vector((-0.25, 0.0, 0.8)).normalized()
    top = base + up * 1.05
    rod(base, base + up * 0.95, 0.34, brass, r2=0.27, bevel=0.05)
    rod(base + up * 0.9, top, 0.25, chrome, bevel=0.03)
    flat_world('#e4e6ea', 0.55)
    floor = mesh('floor', [(-9, -9, -1.12), (9, -9, -1.12), (9, 9, -1.12), (-9, 9, -1.12)], [(0, 1, 2, 3)],
                 mat('floor', '#69bd2c', rough=1.0, spec=0.0))
    floor.visible_camera = False
    floor.visible_glossy = False   # 金具が芝の緑に染まらないように
    sun((-0.5, -0.45, 0.72), 2.6, color=(1.0, 0.93, 0.8), angle=14)
    sun((0.8, 0.45, 0.45), 1.2, color=(1.0, 0.85, 0.6), angle=6)
    el = math.radians(30)
    aim = Vector((0, 0, 0.45))
    cam = ortho(aim + Vector((0, -20 * math.cos(el), 20 * math.sin(el))), aim, CLUB_SCALE)
    im = shoot(CLUB_W, CLUB_H, samples=96, transparent=True)
    im.quantize(colors=250, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(
        os.path.join(OUT, 'club.png'), optimize=True)
    bpy.context.view_layer.update()

    def px(p):
        v = world_to_camera_view(bpy.context.scene, cam, p)
        return round(v.x * CLUB_W, 1), round((1 - v.y) * CLUB_H, 1)

    head_len = 3.82
    print('CLUB: 足もと %s 金具の下 %s 金具の上 %s  1 単位 = %.2f px  長さ %.2f 単位' % (
        px(Vector((0, 0, -1.06))), px(base), px(top), CLUB_W / CLUB_SCALE, head_len))


# ---------------------------------------------------------------- タイトルの絵
def draw_title():
    """アイコンと同じ場面を横長にして、タイトル画面の絵にする"""
    path = os.path.join(ROOT, 'tools', 'icon3d', 'scenes', 'parkgolf.py')
    spec = importlib.util.spec_from_file_location('icon_parkgolf', path)
    scene = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(scene)
    reset()
    scene.build()
    # 横長にすると芝の端が見えるので、手前の芝を左右に写して足す
    for o in [o for o in bpy.context.scene.collection.objects if o.name.startswith('near')]:
        for dx in (-18, 18):
            c = o.copy()
            c.location.x += dx
            bpy.context.scene.collection.objects.link(c)
    cam = bpy.context.scene.camera.data
    cam.sensor_fit = 'VERTICAL'
    cam.sensor_height = 36
    cam.lens = 76
    cam.shift_y = 0.02
    shoot(800, 400, samples=96).convert('RGB').save(os.path.join(OUT, 'title.jpg'), quality=84, optimize=True, progressive=True)


if __name__ == '__main__':
    todo = sys.argv[1:] or ['sky', 'trees', 'grass', 'balls', 'club', 'title']
    for t in todo:
        {'sky': draw_sky, 'trees': draw_trees, 'grass': draw_grass, 'balls': draw_balls, 'club': draw_club, 'title': draw_title}[t]()
        print('描いた: ' + t)
