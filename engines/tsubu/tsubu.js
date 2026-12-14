/*!
 * tsubu.js — つぶの道具箱 (キラキラ・紙ふぶき・ヒット・コイン・けむり・花火・さくら。window.Tsubu)
 *
 *   const T = Tsubu.create({ max: 600 });   // 同時に出せる数の上限 (古いものから消える)
 *   T.burst(x, y, 'kira');                  // その場で出す。 'kira' 'kamifubuki' 'hit' 'coin' 'kemuri' 'hanabi' 'sakura'
 *   T.burst(x, y, 'hanabi', { color: '#ff6b9d', count: 80, scale: 1.5 });
 *   T.rain('sakura', w, h, 2);              // 画面の上から降らせる (1 秒に 2 つずつ。0 で止める)
 *   T.update(dt);  T.draw(ctx);             // 毎コマ (Loop の update と draw の中)
 *   T.clear();  T.count
 *
 * 足すタイプ (加算合成 'lighter') は kira と hanabi だけ。重なると明るくなるが、
 * 白い背景では消えるので、明るい画面では { add: false } を渡す。
 * 自分のつぶを作るには Tsubu.presets にならって { count, life, speed, ... } を渡す。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tsubu = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  const TAU = Math.PI * 2;

  /*
   * 形: dot 丸 / star 星 / rect 紙 (くるくる回る、裏で細くなる) / ring 広がる輪 / petal 花びら / coin コイン / smoke ふわっと大きくなる丸
   * speed [最小, 最大] px/秒、angle 向き (ラジアン、-π/2 が上)、spread 広がり (ラジアン)
   * gravity px/秒²、drag 空気 (1 秒で速さが何倍になるか)、life [最小, 最大] 秒
   */
  const presets = {
    kira: { count: 14, shape: 'star', colors: ['#fff6c2', '#ffd166', '#ffffff'], size: [3, 7], speed: [40, 160], spread: TAU, gravity: 0, drag: 0.15, life: [0.4, 0.8], fade: true, shrink: true, add: true, spin: [-6, 6] },
    kamifubuki: { count: 40, shape: 'rect', colors: ['#ff6b6b', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff', '#ffffff'], size: [5, 9], speed: [220, 520], angle: -Math.PI / 2, spread: 1.4, gravity: 520, drag: 0.08, life: [1.6, 2.6], fade: true, spin: [-12, 12], flutter: 60 },
    hit: { count: 10, shape: 'dot', colors: ['#ffffff', '#ffe08a'], size: [2, 4], speed: [180, 380], spread: TAU, gravity: 0, drag: 0.02, life: [0.15, 0.3], fade: true, shrink: true, ring: { color: '#ffffff', size: 26, life: 0.22 } },
    coin: { count: 8, shape: 'coin', colors: ['#ffcf33', '#ffe680'], size: [5, 7], speed: [160, 300], angle: -Math.PI / 2, spread: 1.1, gravity: 900, drag: 0.4, life: [0.7, 1.0], fade: true, spin: [8, 14] },
    kemuri: { count: 8, shape: 'smoke', colors: ['#cfcfcf', '#e9e9e9', '#a8a8a8'], size: [6, 12], grow: 2.2, speed: [10, 50], angle: -Math.PI / 2, spread: 1.6, gravity: -30, drag: 0.6, life: [0.7, 1.3], fade: true, alpha: 0.55 },
    hanabi: { count: 70, shape: 'dot', colors: ['#ff6b9d', '#ffd166', '#7ee8fa', '#b8ff8a'], size: [2, 3.5], speed: [120, 260], spread: TAU, gravity: 70, drag: 1.2, life: [1.1, 1.8], fade: true, add: true, trail: 0.06, even: true },
    sakura: { count: 12, shape: 'petal', colors: ['#ffc4d6', '#ffb0c8', '#ffe1ea'], size: [5, 8], speed: [20, 70], angle: Math.PI / 2, spread: 2.2, gravity: 25, drag: 0.5, life: [3, 5], fade: true, spin: [-3, 3], flutter: 40 }
  };

  const rnd = (rng, a) => (Array.isArray(a) ? a[0] + (a[1] - a[0]) * rng() : a);
  const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];

  function create(opts) {
    const o = opts || {};
    const max = Math.max(1, o.max || 600);
    const rng = o.rng || Math.random;
    const list = [];
    const rains = {};
    let shapes = null; // 星や花びらの Path2D (ブラウザで最初に描くとき作る)

    function spawn(x, y, P, c) {
      const ang = (P.angle == null ? 0 : P.angle) + (c.even ? 0 : (rng() - 0.5) * (P.spread == null ? TAU : P.spread));
      const sp = rnd(rng, P.speed) * (c.scale || 1);
      const life = Math.max(0.01, rnd(rng, P.life));
      const p = {
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        life, age: 0, size: rnd(rng, P.size) * (c.scale || 1),
        color: c.color && !c.mix ? c.color : pick(rng, c.color && c.mix ? [c.color].concat(P.colors) : P.colors),
        shape: P.shape || 'dot', rot: rng() * TAU, spin: rnd(rng, P.spin || 0),
        g: (P.gravity || 0) * (c.scale || 1), drag: P.drag == null ? 1 : P.drag,
        fade: P.fade !== false, shrink: !!P.shrink, grow: P.grow || 0, alpha: P.alpha == null ? 1 : P.alpha,
        add: c.add == null ? !!P.add : !!c.add, flutter: P.flutter || 0, ph: rng() * TAU,
        trail: P.trail || 0, px: x, py: y
      };
      list.push(p);
      if (list.length > max) list.splice(0, list.length - max);
      return p;
    }

    /** その場で出す。preset は名前か { ... }。opts: count, color, mix, scale, add, angle, spread */
    function burst(x, y, preset, opts) {
      const c = opts || {};
      const P = Object.assign({}, typeof preset === 'string' ? presets[preset] : preset);
      if (!P || (typeof preset === 'string' && !presets[preset])) throw new Error('Tsubu: そんなつぶは無い: ' + preset);
      if (c.angle != null) P.angle = c.angle;
      if (c.spread != null) P.spread = c.spread;
      const n = Math.max(0, Math.round(c.count == null ? P.count : c.count));
      const made = [];
      for (let i = 0; i < n; i++) {
        let even = false;
        if (P.even) { even = true; P.angle = (i / n) * TAU + rng() * 0.05; }
        made.push(spawn(x, y, P, Object.assign({}, c, { even })));
      }
      if (P.ring) {
        const r = spawn(x, y, { shape: 'ring', colors: [P.ring.color], size: P.ring.size, speed: 0, life: P.ring.life, fade: true }, c);
        r.ringFrom = 2; made.push(r);
      }
      return made.length;
    }

    /** 画面の上 (sakura などは上、kemuri は下) から降らせ続ける。perSec 0 で止める */
    function rain(preset, w, h, perSec, opts) {
      if (!perSec) { delete rains[preset]; return; }
      rains[preset] = { w, h, perSec, acc: 0, opts: opts || {} };
    }

    function update(dt) {
      const d = dt > 0 && isFinite(dt) ? Math.min(dt, 0.1) : 0;
      if (!d) return;
      for (const name of Object.keys(rains)) {
        const r = rains[name];
        r.acc += r.perSec * d;
        while (r.acc >= 1) {
          r.acc -= 1;
          const up = (presets[name] && presets[name].gravity < 0);
          burst(rng() * r.w, up ? r.h + 10 : -10, name, Object.assign({ count: 1 }, r.opts));
        }
      }
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += d;
        if (p.age >= p.life) { list.splice(i, 1); continue; }
        p.px = p.x; p.py = p.y;
        const k = Math.pow(p.drag, d);
        p.vx *= k; p.vy = p.vy * k + p.g * d;
        p.x += p.vx * d + (p.flutter ? Math.cos(p.age * 3 + p.ph) * p.flutter * d : 0);
        p.y += p.vy * d;
        p.rot += p.spin * d;
      }
    }

    function makeShapes() {
      if (shapes || typeof Path2D === 'undefined') return shapes;
      const star = new Path2D();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 0.38 : 1, a = (i / 8) * TAU - Math.PI / 2;
        if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r); else star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      star.closePath();
      const petal = new Path2D('M0,-1 C0.8,-0.6 0.7,0.5 0,1 C-0.7,0.5 -0.8,-0.6 0,-1 Z');
      shapes = { star, petal };
      return shapes;
    }

    /** ctx に描く。ox, oy で ずらす (画面ゆれ・カメラ) */
    function draw(ctx, ox, oy) {
      if (!list.length) return;
      const S = makeShapes();
      const dx = ox || 0, dy = oy || 0;
      ctx.save();
      let mode = '';
      for (const p of list) {
        const t = p.age / p.life;
        const a = p.alpha * (p.fade ? 1 - t * t : 1);
        if (a <= 0.01) continue;
        const want = p.add ? 'lighter' : 'source-over';
        if (want !== mode) { ctx.globalCompositeOperation = want; mode = want; }
        ctx.globalAlpha = a;
        ctx.fillStyle = ctx.strokeStyle = p.color;
        const s = p.size * (p.shrink ? 1 - t * 0.8 : 1) * (1 + p.grow * t);
        const x = p.x + dx, y = p.y + dy;
        if (p.trail) {
          ctx.lineWidth = s; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x - p.vx * p.trail, y - p.vy * p.trail); ctx.lineTo(x, y); ctx.stroke();
          continue;
        }
        switch (p.shape) {
          case 'ring': {
            const r = (p.ringFrom || 0) + p.size * t;
            ctx.lineWidth = 3 * (1 - t) + 0.5;
            ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); break;
          }
          case 'rect': {
            ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot);
            ctx.scale(1, Math.abs(Math.cos(p.rot * 1.7)) * 0.8 + 0.2);
            ctx.fillRect(-s / 2, -s * 0.3, s, s * 0.6); ctx.restore(); break;
          }
          case 'coin': {
            ctx.save(); ctx.translate(x, y); ctx.scale(Math.abs(Math.cos(p.rot)) * 0.85 + 0.15, 1);
            ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.fill();
            ctx.globalAlpha = a * 0.6; ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); break;
          }
          case 'star':
          case 'petal': {
            if (S) { ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.scale(s, s); ctx.fill(S[p.shape]); ctx.restore(); break; }
          } // fall through (Path2D が無いとき)
          default: {
            ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    return {
      burst, rain, update, draw, spawn: (x, y, P, c) => spawn(x, y, P, c || {}),
      clear: () => { list.length = 0; for (const k of Object.keys(rains)) delete rains[k]; },
      get count() { return list.length; },
      get list() { return list; }
    };
  }

  return { create, presets, VERSION };
});
