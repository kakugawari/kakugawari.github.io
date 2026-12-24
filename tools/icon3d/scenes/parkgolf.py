"""
パークゴルフ: 芝の上のパークゴルフのクラブ (形は parkclub.py) と、打つ直前のオレンジの球。奥に旗と木立 (ぼかし)。
2026-12-24、使う人が 3 つの見本から選んだ「本物ふうの 3D」。
"""
import math
import random

import bpy
from mathutils import Vector

import parkclub
from kit import box, camera, mat, noise_mat, obj, rod, sky, sphere, sun


def build():
    random.seed(7)

    # ground + grass blades (ball radius = 1)
    ground = mat('soil', '#3f7a1e', rough=0.9)
    box((200, 200, 1), (0, 0, -0.5), ground, bevel=0)
    blade_mats = [mat('g%d' % i, c, rough=0.55, spec=0.3) for i, c in
                  enumerate(['#4f9a22', '#66b32a', '#7cc636', '#3f821c', '#93d243'])]


    def blades(n, xr, yr, hr, wr, m, name):
        vs, fs = [], []
        for _ in range(n):
            x, y = random.uniform(*xr), random.uniform(*yr)
            h = random.uniform(*hr); w = random.uniform(*wr)
            a = random.uniform(0, math.tau)
            dx, dy = math.cos(a) * w, math.sin(a) * w
            lx, ly = random.gauss(0, h * 0.28), random.gauss(0, h * 0.28)
            i = len(vs)
            vs += [(x - dx, y - dy, 0), (x + dx, y + dy, 0),
                   (x + lx * .4 + dx * .6, y + ly * .4 + dy * .6, h * .65),
                   (x + lx * .4 - dx * .6, y + ly * .4 - dy * .6, h * .65),
                   (x + lx, y + ly, h)]
            fs += [(i, i + 1, i + 2, i + 3), (i + 3, i + 2, i + 4)]
        me = bpy.data.meshes.new(name)
        me.from_pydata(vs, [], fs)
        obj(name, me, m)


    for i, m in enumerate(blade_mats):
        blades(9000, (-9, 9), (-6, 7), (0.18, 0.46), (0.025, 0.05), m, 'near%d' % i)
        blades(5000, (-26, 26), (7, 34), (0.3, 0.6), (0.07, 0.12), m, 'far%d' % i)

    # ball
    ball = noise_mat('ball', ['#ff6a00', '#ff7a0a'], scale=2, rough=0.22, coat=1.0)
    sphere(1.0, (0.75, -0.2, 1.22), ball, sub=6)

    # club head (parkclub.py: black flat face, dome-shaped laminated wood, silver sole plate), face toward the ball
    black = mat('black', '#15171c', rough=0.3, coat=0.6)
    head = parkclub.head()
    head.location = (-0.28 - parkclub.FACE, -0.05, parkclub.BOTTOM + 0.24)
    head.rotation_euler = (0, math.radians(-4), math.radians(-12))
    bpy.context.view_layer.update()
    s0 = head.matrix_world @ Vector(parkclub.SHAFT_AT)
    d = Vector((-0.27, 0.09, 0.96)).normalized()
    top = parkclub.neck(s0, d, length=0.95)
    rod(top - d * 0.05, s0 + d * 7.5, 0.19, black)

    # pin far behind
    white = mat('white', '#f4f4f0', rough=0.4)
    red = mat('red', '#e3231c', rough=0.45)
    px, py = 0.7, 17.0
    rod((px, py, 0), (px, py, 5.6), 0.13, white)
    fl = bpy.data.meshes.new('flag')
    fl.from_pydata([(px, py, 5.6), (px, py, 3.5), (px + 3.0, py, 4.55)], [], [(0, 1, 2)])
    obj('flag', fl, red)

    # tree line
    tm = [noise_mat('t%d' % i, c, scale=1.5, rough=0.9, bump=0.6) for i, c in
          enumerate([['#1f4d1c', '#356e28'], ['#2c5f22', '#4a8a30'], ['#17401a', '#2a5a24']])]
    for i in range(60):
        x = -34 + i * 1.18 + random.uniform(-.6, .6)
        r = random.uniform(1.6, 2.9)
        sphere(r, (x, random.uniform(40, 48), r * random.uniform(.5, 1.0)), random.choice(tm), sub=3)

    sky([(0.45, '#d9f0ff'), (0.72, '#8fccf5'), (1.0, '#3f93de')], light=0.75)
    sun((-0.35, -0.65, 0.62), 4.2, color=(1.0, 0.93, 0.8), angle=8)
    sun((0.8, 0.45, 0.45), 2.0, color=(1.0, 0.85, 0.6), angle=5)
    camera((1.4, -13.2, 4.4), (-0.45, 0, 2.02), 70, fstop=0.18, focus=(0.5, -1.0, 1.3))
