"""
棋譜ノート: 開いた白いノート (けい線入り・藍の表紙) の上に、将棋の駒「歩」がひとつ立っている。
字は kifunote/koma.woff2 (Zen Antique) から起こす。
"""
import math
import os
import tempfile

import bmesh
import bpy

from kit import box, camera, lin, mat, noise_mat, obj, sky, smooth, sun

HERE = os.path.dirname(os.path.abspath(__file__))


def koma(w, h, t, m):
    """五角形の駒。下が厚い"""
    pts = [(-w * .5, 0), (w * .5, 0), (w * .4, h * .8), (0, h), (-w * .4, h * .8)]
    bm = bmesh.new()
    thick = lambda z: t * (1 - .45 * z / h)
    f = [bm.verts.new((x, -thick(z) / 2, z)) for x, z in pts]
    b = [bm.verts.new((x, thick(z) / 2, z)) for x, z in pts]
    bm.faces.new(f)
    bm.faces.new(b[::-1])
    for i in range(5):
        j = (i + 1) % 5
        bm.faces.new((f[j], f[i], b[i], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('koma')
    bm.to_mesh(me)
    o = obj('koma', me, m)
    v = o.modifiers.new('b', 'BEVEL')
    v.width = .07
    v.segments = 5
    return o


def page(side, m, w=5.0, d=6.6):
    """とじ目から、なだらかに反る紙"""
    n = 40
    vs, fs = [], []
    for i in range(n + 1):
        u = i / n
        z = .16 + .62 * math.sin(min(1, u * 1.7) * math.pi * .5) * (1 - u * .62)
        for y in (-d / 2, d / 2):
            vs.append((side * u * w, y, z))
    for i in range(n):
        a = i * 2
        fs.append((a, a + 2, a + 3, a + 1) if side > 0 else (a + 1, a + 3, a + 2, a))
    me = bpy.data.meshes.new('page')
    me.from_pydata(vs, [], fs)
    o = obj('page', me, m)
    smooth(o)
    s = o.modifiers.new('s', 'SOLIDIFY')
    s.thickness = .3
    s.offset = -1
    return o


def ruled():
    """けい線つきの紙"""
    m = mat('paper', '#fbf9f2', rough=.8, spec=.2)
    nt = m.node_tree
    tc, sp = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ')
    md, lt = nt.nodes.new('ShaderNodeMath'), nt.nodes.new('ShaderNodeMath')
    md.operation, lt.operation = 'PINGPONG', 'LESS_THAN'
    md.inputs[1].default_value = .42
    lt.inputs[1].default_value = .028
    mx = nt.nodes.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.inputs[6].default_value = lin('#fbf9f2')
    mx.inputs[7].default_value = lin('#6d94c4')
    nt.links.new(tc.outputs['Object'], sp.inputs[0])
    nt.links.new(sp.outputs['Y'], md.inputs[0])
    nt.links.new(md.outputs[0], lt.inputs[0])
    nt.links.new(lt.outputs[0], mx.inputs['Factor'])
    nt.links.new(mx.outputs[2], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return m


def build():
    from fontTools.ttLib import TTFont
    ttf = os.path.join(tempfile.gettempdir(), 'koma-icon.ttf')
    f = TTFont(os.path.join(HERE, '..', '..', '..', 'kifunote', 'koma.woff2'))
    f.flavor = None
    f.save(ttf)

    box((60, 60, .4), (0, 0, -.35), noise_mat('desk', ['#7a4420', '#a5642f', '#5d3216'], scale=1.1, rough=.45, stretch=(.25, 3, 1), coat=.25), bevel=.02)
    cover = mat('cover', '#1f3a5c', rough=.55, coat=.2)
    box((10.5, 7.1, .16), (0, 0, -.02), cover, bevel=.07)
    p = ruled()
    page(1, p)
    page(-1, p)

    wood = noise_mat('wood', ['#f0c880', '#e2ae5c', '#f6d798'], scale=1.6, rough=.35, stretch=(5, 1, .35), coat=.35)
    k = koma(3.7, 4.5, 1.25, wood)
    rot = math.radians(-14)
    k.location = (0.1, -.5, .72)
    k.rotation_euler = (0, 0, rot)

    cu = bpy.data.curves.new('ji', 'FONT')
    cu.body = '歩'
    cu.font = bpy.data.fonts.load(ttf)
    cu.size = 2.75
    cu.align_x, cu.align_y = 'CENTER', 'CENTER'
    cu.extrude = .02
    cu.materials.append(mat('sumi', '#120c08', rough=.18, coat=1.0))
    o = bpy.data.objects.new('ji', cu)
    bpy.context.scene.collection.objects.link(o)
    lean = math.atan(.45 * 1.25 / 2 / 4.5)
    o.parent = k
    o.location = (0, -.625 + 2.0 * math.tan(lean) - .015, 2.0)
    o.rotation_euler = (math.radians(90) - lean, 0, 0)

    sky([(0, '#7a4420'), (1.0, '#d9b98a')], light=.7)
    sun((-.55, -.6, .75), 3.6, color=(1, .95, .86), angle=7)
    sun((.8, .3, .45), 1.6, color=(1, .84, .6), angle=6)
    camera((.6, -13.5, 7.4), (0, -.1, 2.35), 62, fstop=.35, focus=(0, -1.1, 3))
