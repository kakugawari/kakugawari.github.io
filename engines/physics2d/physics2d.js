/*
 * physics2d.js — 自作の2D剛体物理エンジン (外部ライブラリなし・1ファイル)
 * 当たる・転がる・積む・倒れる。円 / 箱 / 凸多角形、摩擦・反発・回転、
 * 積み重ねの安定(接触点2つの同時解き+前回の力の持ち越し+位置の押し戻し)、
 * ねむり(止まった物の計算を省く)、固定ステップ、ピン・ひも・指でつかむジョイント。
 *
 * 使い方:  <script src="physics2d.js"></script>  → window.Physics2D
 *          node では  const P = require('./physics2d.js')
 * 座標は y が下向き (canvas と同じ)。長さの単位は「メートルくらい」を想定
 * (物の大きさ 0.05〜10 がちょうどよい)。重力の初期値は (0, 9.8)。
 */
(function (root, factory) {
  const lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.Physics2D = lib;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERSION = '1.0.0';
  const DEFAULTS = {
    linearSlop: 0.005,          // 許すめりこみ
    polygonRadius: 0.01,        // 多角形のうすい皮 (接触を安定させる)
    baumgarte: 0.2,             // 位置の押し戻しの強さ
    maxLinearCorrection: 0.2,
    velocityThreshold: 1.0,     // これより遅い衝突は跳ねない
    maxTranslation: 2.0,        // 1ステップで動ける最大距離
    maxRotation: 0.5 * Math.PI,
    linearSleepTolerance: 0.01,
    angularSleepTolerance: 2 / 180 * Math.PI,
    timeToSleep: 0.5,
    maxConditionNumber: 1000,
    aabbMargin: 0.02
  };

  const CIRCLES = 0, FACE_A = 1, FACE_B = 2;
  let nextId = 1;

  // ---------- 形 ----------
  function circleShape(r) {
    if (!(r > 0)) throw new Error('circle: 半径は 0 より大きく');
    return { type: 'circle', r, radius: r, area: Math.PI * r * r, inertia: 0.5 * Math.PI * r * r * r * r, cx: 0, cy: 0, bound: r };
  }

  function convexHull(pts) {
    const p = pts.map(q => Array.isArray(q) ? { x: q[0], y: q[1] } : { x: q.x, y: q.y })
      .sort((a, b) => a.x - b.x || a.y - b.y);
    const uniq = [];
    for (const q of p) { const l = uniq[uniq.length - 1]; if (!l || Math.abs(l.x - q.x) > 1e-9 || Math.abs(l.y - q.y) > 1e-9) uniq.push(q); }
    if (uniq.length < 3) throw new Error('polygon: 3点以上の、つぶれていない形を');
    const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lo = [], up = [];
    for (const q of uniq) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-12) lo.pop(); lo.push(q); }
    for (let i = uniq.length - 1; i >= 0; i--) { const q = uniq[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-12) up.pop(); up.push(q); }
    up.pop(); lo.pop();
    const h = lo.concat(up); // 符号つき面積が正 (反時計回り・数学の向き)
    if (h.length < 3) throw new Error('polygon: 面積のある形を');
    return h;
  }

  function polygonShape(points) {
    let v = convexHull(points);
    if (v.length > 16) throw new Error('polygon: 頂点は16個まで');
    // 重心・面積・慣性 (密度1あたり)
    const s = v[0];
    let area = 0, cx = 0, cy = 0, I = 0;
    for (let i = 0; i < v.length; i++) {
      const a = v[i], b = v[(i + 1) % v.length];
      const e1x = a.x - s.x, e1y = a.y - s.y, e2x = b.x - s.x, e2y = b.y - s.y;
      const D = e1x * e2y - e1y * e2x, tri = 0.5 * D;
      area += tri; cx += tri * (e1x + e2x) / 3; cy += tri * (e1y + e2y) / 3;
      const ix = e1x * e1x + e2x * e1x + e2x * e2x, iy = e1y * e1y + e2y * e1y + e2y * e2y;
      I += (0.25 / 3 * D) * (ix + iy);
    }
    cx /= area; cy /= area;
    const inertia = I - area * (cx * cx + cy * cy);
    const ox = cx + s.x, oy = cy + s.y;
    v = v.map(q => ({ x: q.x - ox, y: q.y - oy }));
    const n = v.map((a, i) => { const b = v[(i + 1) % v.length]; const ex = b.x - a.x, ey = b.y - a.y, l = Math.hypot(ex, ey); return { x: ey / l, y: -ex / l }; });
    let bound = 0; for (const q of v) bound = Math.max(bound, Math.hypot(q.x, q.y));
    return { type: 'poly', verts: v, norms: n, radius: 0, area, inertia, cx: ox, cy: oy, bound };
  }

  // ---------- 物体 ----------
  class Body {
    constructor(shape, o) {
      o = o || {};
      this.id = nextId++;
      this.shape = shape;
      this.type = o.type || (o.isStatic ? 'static' : 'dynamic');
      const a = o.angle || 0, c = Math.cos(a), s = Math.sin(a);
      const x0 = o.x || 0, y0 = o.y || 0;
      // 多角形は重心が中心になるよう位置をずらす
      this.x = x0 + c * shape.cx - s * shape.cy; this.y = y0 + s * shape.cx + c * shape.cy;
      this.angle = a;
      this.vx = o.vx || 0; this.vy = o.vy || 0; this.w = o.angularVelocity || 0;
      this.fx = 0; this.fy = 0; this.torque = 0;
      this.density = o.density != null ? o.density : 1;
      this.friction = o.friction != null ? o.friction : 0.5;
      this.restitution = o.restitution != null ? o.restitution : 0;
      this.rollingResistance = o.rollingResistance != null ? o.rollingResistance : 0;
      this.rollFriction = o.rollFriction != null ? o.rollFriction : 0;
      this.linearDamping = o.linearDamping || 0;
      this.angularDamping = o.angularDamping || 0;
      this.gravityScale = o.gravityScale != null ? o.gravityScale : 1;
      this.fixedRotation = !!o.fixedRotation;
      this.isSensor = !!o.isSensor;
      this.category = o.category != null ? o.category : 1;
      this.mask = o.mask != null ? o.mask : 0xFFFFFFFF;
      this.group = o.group || 0;
      this.canSleep = o.canSleep != null ? o.canSleep : true;
      this.awake = o.awake != null ? !!o.awake : true;
      this.sleepTime = 0;
      this.skin = o.skin;
      this.data = o.data != null ? o.data : null;
      this.world = null; this.joints = [];
      this._moved = false; this._isl = 0;
      this.c = c; this.s = s;
      this.px = this.x; this.py = this.y; this.pa = a;
      this.aabb = { x0: 0, y0: 0, x1: 0, y1: 0 };
      this._wv = null; this._wvStamp = -1;
      this.setDensity(this.density);
    }
    get isStatic() { return this.type === 'static'; }
    get isDynamic() { return this.type === 'dynamic'; }
    setDensity(d) {
      this.density = d;
      if (this.type !== 'dynamic') { this.mass = 0; this.invMass = 0; this.I = 0; this.invI = 0; return this; }
      this.mass = d * this.shape.area; this.invMass = this.mass > 0 ? 1 / this.mass : 0;
      this.I = d * this.shape.inertia; this.invI = (this.I > 0 && !this.fixedRotation) ? 1 / this.I : 0;
      return this;
    }
    setType(t) { this.type = t; this.setDensity(this.density); if (t !== 'dynamic' && t !== 'kinematic') { this.vx = this.vy = this.w = 0; } this.wake(); return this; }
    _xf() { this.c = Math.cos(this.angle); this.s = Math.sin(this.angle); this._wvStamp = -1; }
    toWorld(lx, ly) { return { x: this.c * lx - this.s * ly + this.x, y: this.s * lx + this.c * ly + this.y }; }
    toLocal(wx, wy) { const dx = wx - this.x, dy = wy - this.y; return { x: this.c * dx + this.s * dy, y: -this.s * dx + this.c * dy }; }
    velocityAt(wx, wy) { return { x: this.vx - this.w * (wy - this.y), y: this.vy + this.w * (wx - this.x) }; }
    wake() { if (this.type !== 'static') { this.awake = true; this.sleepTime = 0; } return this; }
    sleep() { if (this.type === 'dynamic') { this.awake = false; this.sleepTime = 0; this.vx = this.vy = this.w = 0; } return this; }
    applyImpulse(ix, iy, wx, wy) {
      if (this.type !== 'dynamic') return this;
      this.wake(); this.vx += ix * this.invMass; this.vy += iy * this.invMass;
      if (wx != null) this.w += this.invI * ((wx - this.x) * iy - (wy - this.y) * ix);
      return this;
    }
    applyForce(fx, fy, wx, wy) {
      if (this.type !== 'dynamic') return this;
      this.wake(); this.fx += fx; this.fy += fy;
      if (wx != null) this.torque += (wx - this.x) * fy - (wy - this.y) * fx;
      return this;
    }
    applyTorque(t) { if (this.type === 'dynamic') { this.wake(); this.torque += t; } return this; }
    applyAngularImpulse(j) { if (this.type === 'dynamic') { this.wake(); this.w += this.invI * j; } return this; }
    setVelocity(vx, vy, w) { this.vx = vx; this.vy = vy; if (w != null) this.w = w; this.wake(); return this; }
    setPosition(x, y, angle) {
      this.x = x; this.y = y; if (angle != null) this.angle = angle;
      this.px = this.x; this.py = this.y; this.pa = this.angle; this._xf(); this._moved = true; this.wake();
      if (this.world) this._aabb(this.world.settings.aabbMargin);
      return this;
    }
    /** 描くときの位置 (固定ステップのあいだを補間) */
    lerp(alpha) {
      if (alpha == null) alpha = this.world ? this.world.alpha : 1;
      return { x: this.px + (this.x - this.px) * alpha, y: this.py + (this.y - this.py) * alpha, angle: this.pa + (this.angle - this.pa) * alpha };
    }
    /** 多角形の頂点 (世界座標) */
    vertices(alpha) {
      if (this.shape.type !== 'poly') return [];
      const p = alpha != null ? this.lerp(alpha) : this, c = Math.cos(p.angle), s = Math.sin(p.angle);
      return this.shape.verts.map(v => ({ x: c * v.x - s * v.y + p.x, y: s * v.x + c * v.y + p.y }));
    }
    containsPoint(wx, wy) {
      const l = this.toLocal(wx, wy), sh = this.shape;
      if (sh.type === 'circle') return l.x * l.x + l.y * l.y <= sh.r * sh.r;
      for (let i = 0; i < sh.verts.length; i++) if (sh.norms[i].x * (l.x - sh.verts[i].x) + sh.norms[i].y * (l.y - sh.verts[i].y) > sh.radius) return false;
      return true;
    }
    _aabb(m) {
      const sh = this.shape, b = this.aabb;
      if (sh.type === 'circle') { b.x0 = this.x - sh.r - m; b.x1 = this.x + sh.r + m; b.y0 = this.y - sh.r - m; b.y1 = this.y + sh.r + m; return; }
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const c = this.c, s = this.s, v = sh.verts;
      for (let i = 0; i < v.length; i++) { const wx = c * v[i].x - s * v[i].y + this.x, wy = s * v[i].x + c * v[i].y + this.y; if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wy < y0) y0 = wy; if (wy > y1) y1 = wy; }
      const r = sh.radius + m; b.x0 = x0 - r; b.x1 = x1 + r; b.y0 = y0 - r; b.y1 = y1 + r;
    }
  }

  // ---------- 当たり判定 (ローカル接触情報をつくる) ----------
  // manifold: {type, lnx, lny, lpx, lpy, pts:[{x,y,id}]}  (box2d と同じ考え方)
  function collideCircles(A, B, man) {
    const dx = B.x - A.x, dy = B.y - A.y, rr = A.shape.r + B.shape.r;
    if (dx * dx + dy * dy > rr * rr) return 0;
    man.type = CIRCLES; man.lpx = 0; man.lpy = 0; man.lnx = 0; man.lny = 0;
    man.pts[0].x = 0; man.pts[0].y = 0; man.pts[0].id = 0; return 1;
  }

  function collidePolyCircle(A, B, man) {
    const sh = A.shape, v = sh.verts, n = sh.norms, cnt = v.length;
    const l = A.toLocal(B.x, B.y), cx = l.x, cy = l.y;
    const radius = sh.radius + B.shape.r;
    let idx = 0, sep = -Infinity;
    for (let i = 0; i < cnt; i++) {
      const s = n[i].x * (cx - v[i].x) + n[i].y * (cy - v[i].y);
      if (s > radius) return 0;
      if (s > sep) { sep = s; idx = i; }
    }
    const v1 = v[idx], v2 = v[(idx + 1) % cnt];
    man.pts[0].x = 0; man.pts[0].y = 0; man.pts[0].id = 0; man.type = FACE_A;
    if (sep < 1e-9) { man.lnx = n[idx].x; man.lny = n[idx].y; man.lpx = 0.5 * (v1.x + v2.x); man.lpy = 0.5 * (v1.y + v2.y); return 1; }
    const u1 = (cx - v1.x) * (v2.x - v1.x) + (cy - v1.y) * (v2.y - v1.y);
    const u2 = (cx - v2.x) * (v1.x - v2.x) + (cy - v2.y) * (v1.y - v2.y);
    if (u1 <= 0) {
      const dx = cx - v1.x, dy = cy - v1.y, d2 = dx * dx + dy * dy; if (d2 > radius * radius) return 0;
      const d = Math.sqrt(d2) || 1; man.lnx = dx / d; man.lny = dy / d; man.lpx = v1.x; man.lpy = v1.y;
    } else if (u2 <= 0) {
      const dx = cx - v2.x, dy = cy - v2.y, d2 = dx * dx + dy * dy; if (d2 > radius * radius) return 0;
      const d = Math.sqrt(d2) || 1; man.lnx = dx / d; man.lny = dy / d; man.lpx = v2.x; man.lpy = v2.y;
    } else {
      const fx = 0.5 * (v1.x + v2.x), fy = 0.5 * (v1.y + v2.y);
      const s = (cx - fx) * n[idx].x + (cy - fy) * n[idx].y; if (s > radius) return 0;
      man.lnx = n[idx].x; man.lny = n[idx].y; man.lpx = fx; man.lpy = fy;
    }
    return 1;
  }

  // poly1 の各辺について poly2 との最大の離れ
  function maxSeparation(B1, B2, out) {
    const s1 = B1.shape, s2 = B2.shape, v1 = s1.verts, n1 = s1.norms, v2 = s2.verts;
    // poly1 → poly2 のローカルへ
    const c = B2.c * B1.c + B2.s * B1.s, s = B2.c * B1.s - B2.s * B1.c; // 相対回転
    const dx = B1.x - B2.x, dy = B1.y - B2.y;
    const tx = B2.c * dx + B2.s * dy, ty = -B2.s * dx + B2.c * dy;
    let best = 0, maxSep = -Infinity;
    for (let i = 0; i < v1.length; i++) {
      const nx = c * n1[i].x - s * n1[i].y, ny = s * n1[i].x + c * n1[i].y;
      const px = c * v1[i].x - s * v1[i].y + tx, py = s * v1[i].x + c * v1[i].y + ty;
      let si = Infinity;
      for (let j = 0; j < v2.length; j++) { const d = nx * (v2[j].x - px) + ny * (v2[j].y - py); if (d < si) si = d; }
      if (si > maxSep) { maxSep = si; best = i; }
    }
    out.edge = best; return maxSep;
  }

  const _ma = { edge: 0 }, _mb = { edge: 0 };
  const _inc = [{ x: 0, y: 0, id: 0 }, { x: 0, y: 0, id: 0 }];
  const _c1 = [{ x: 0, y: 0, id: 0 }, { x: 0, y: 0, id: 0 }];
  const _c2 = [{ x: 0, y: 0, id: 0 }, { x: 0, y: 0, id: 0 }];
  // id: indexA | indexB<<8 | typeA<<16 | typeB<<24  (0=vertex,1=face)
  function clip(vin, vout, nx, ny, off, vertexIndexA) {
    let k = 0;
    const d0 = nx * vin[0].x + ny * vin[0].y - off, d1 = nx * vin[1].x + ny * vin[1].y - off;
    if (d0 <= 0) { vout[k].x = vin[0].x; vout[k].y = vin[0].y; vout[k].id = vin[0].id; k++; }
    if (d1 <= 0) { vout[k].x = vin[1].x; vout[k].y = vin[1].y; vout[k].id = vin[1].id; k++; }
    if (d0 * d1 < 0 && k < 2) {
      const t = d0 / (d0 - d1);
      vout[k].x = vin[0].x + t * (vin[1].x - vin[0].x); vout[k].y = vin[0].y + t * (vin[1].y - vin[0].y);
      const ib = (vin[0].id >> 8) & 255;
      vout[k].id = (vertexIndexA & 255) | (ib << 8) | (0 << 16) | (1 << 24); k++;
    }
    return k;
  }

  function collidePolygons(A, B, man, slop) {
    const total = A.shape.radius + B.shape.radius;
    const sepA = maxSeparation(A, B, _ma); if (sepA > total) return 0;
    const sepB = maxSeparation(B, A, _mb); if (sepB > total) return 0;
    let P1, P2, edge1, flip;
    if (sepB > sepA + 0.1 * slop) { P1 = B; P2 = A; edge1 = _mb.edge; flip = 1; man.type = FACE_B; }
    else { P1 = A; P2 = B; edge1 = _ma.edge; flip = 0; man.type = FACE_A; }
    const s1 = P1.shape, s2 = P2.shape, v1s = s1.verts, cnt1 = v1s.length;
    // 入ってくる側の辺
    const wnx = P1.c * s1.norms[edge1].x - P1.s * s1.norms[edge1].y, wny = P1.s * s1.norms[edge1].x + P1.c * s1.norms[edge1].y;
    const lnx = P2.c * wnx + P2.s * wny, lny = -P2.s * wnx + P2.c * wny;
    let i1 = 0, minD = Infinity;
    for (let i = 0; i < s2.norms.length; i++) { const d = lnx * s2.norms[i].x + lny * s2.norms[i].y; if (d < minD) { minD = d; i1 = i; } }
    const i2 = (i1 + 1) % s2.verts.length;
    const q1 = s2.verts[i1], q2 = s2.verts[i2];
    _inc[0].x = P2.c * q1.x - P2.s * q1.y + P2.x; _inc[0].y = P2.s * q1.x + P2.c * q1.y + P2.y; _inc[0].id = edge1 | (i1 << 8) | (1 << 16);
    _inc[1].x = P2.c * q2.x - P2.s * q2.y + P2.x; _inc[1].y = P2.s * q2.x + P2.c * q2.y + P2.y; _inc[1].id = edge1 | (i2 << 8) | (1 << 16);
    const iv1 = edge1, iv2 = (edge1 + 1) % cnt1;
    const a = v1s[iv1], b = v1s[iv2];
    let ltx = b.x - a.x, lty = b.y - a.y; const ll = Math.hypot(ltx, lty); ltx /= ll; lty /= ll;
    const tx = P1.c * ltx - P1.s * lty, ty = P1.s * ltx + P1.c * lty;
    const nx = ty, ny = -tx;
    const w11x = P1.c * a.x - P1.s * a.y + P1.x, w11y = P1.s * a.x + P1.c * a.y + P1.y;
    const w12x = P1.c * b.x - P1.s * b.y + P1.x, w12y = P1.s * b.x + P1.c * b.y + P1.y;
    const front = nx * w11x + ny * w11y;
    const side1 = -(tx * w11x + ty * w11y) + total, side2 = tx * w12x + ty * w12y + total;
    if (clip(_inc, _c1, -tx, -ty, side1, iv1) < 2) return 0;
    if (clip(_c1, _c2, tx, ty, side2, iv2) < 2) return 0;
    man.lnx = lty; man.lny = -ltx; man.lpx = 0.5 * (a.x + b.x); man.lpy = 0.5 * (a.y + b.y);
    let k = 0;
    for (let i = 0; i < 2; i++) {
      const sep = nx * _c2[i].x + ny * _c2[i].y - front;
      if (sep <= total) {
        const p = man.pts[k], dx = _c2[i].x - P2.x, dy = _c2[i].y - P2.y;
        p.x = P2.c * dx + P2.s * dy; p.y = -P2.s * dx + P2.c * dy;
        let id = _c2[i].id;
        if (flip) id = ((id >> 8) & 255) | ((id & 255) << 8) | (((id >> 24) & 255) << 16) | (((id >> 16) & 255) << 24);
        p.id = id; k++;
      }
    }
    return k;
  }

  // ローカル接触情報 → 世界の法線・接触点・離れ
  function worldManifold(ct, out) {
    const m = ct.m, A = ct.a, B = ct.b, rA = A.shape.radius, rB = B.shape.radius;
    if (m.type === CIRCLES) {
      const ax = A.x, ay = A.y, bx = B.x, by = B.y;
      let nx = 1, ny = 0; const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
      if (d > 1e-9) { nx = dx / d; ny = dy / d; }
      const cax = ax + rA * nx, cay = ay + rA * ny, cbx = bx - rB * nx, cby = by - rB * ny;
      out.nx = nx; out.ny = ny; out.p[0].x = 0.5 * (cax + cbx); out.p[0].y = 0.5 * (cay + cby);
      out.p[0].s = (cbx - cax) * nx + (cby - cay) * ny; return;
    }
    const R = m.type === FACE_A ? A : B, O = m.type === FACE_A ? B : A;
    const rR = m.type === FACE_A ? rA : rB, rO = m.type === FACE_A ? rB : rA;
    const nx = R.c * m.lnx - R.s * m.lny, ny = R.s * m.lnx + R.c * m.lny;
    const ppx = R.c * m.lpx - R.s * m.lpy + R.x, ppy = R.s * m.lpx + R.c * m.lpy + R.y;
    for (let i = 0; i < m.count; i++) {
      const q = m.pts[i];
      const clx = O.c * q.x - O.s * q.y + O.x, cly = O.s * q.x + O.c * q.y + O.y;
      const d = (clx - ppx) * nx + (cly - ppy) * ny;
      const crx = clx + (rR - d) * nx, cry = cly + (rR - d) * ny;
      const cox = clx - rO * nx, coy = cly - rO * ny;
      out.p[i].x = 0.5 * (crx + cox); out.p[i].y = 0.5 * (cry + coy);
      out.p[i].s = (cox - crx) * nx + (coy - cry) * ny;
    }
    if (m.type === FACE_A) { out.nx = nx; out.ny = ny; } else { out.nx = -nx; out.ny = -ny; }
  }

  function newManifold() { return { type: 0, lnx: 0, lny: 0, lpx: 0, lpy: 0, count: 0, pts: [{ x: 0, y: 0, id: 0 }, { x: 0, y: 0, id: 0 }] }; }

  // ---------- 接触 ----------
  class Contact {
    constructor(a, b, key) {
      this.a = a; this.b = b; this.key = key;
      this.m = newManifold(); this._tmp = newManifold();
      this.ni = [0, 0]; this.ti = [0, 0]; this.ri = 0;
      this.touching = false; this.seen = 0;
      this.isSensor = a.isSensor || b.isSensor;
      const w = a.world;
      this.friction = w && w.mixFriction ? w.mixFriction(a, b) : Math.sqrt(a.friction * b.friction);
      this.restitution = w && w.mixRestitution ? w.mixRestitution(a, b) : Math.max(a.restitution, b.restitution);
      this.rolling = Math.max(a.rollingResistance, b.rollingResistance) * Math.max(a.shape.type === 'circle' ? a.shape.r : 0, b.shape.type === 'circle' ? b.shape.r : 0);
      this.normal = { x: 0, y: 0 }; this.point = { x: 0, y: 0 }; this.impactSpeed = 0; this.impulse = 0;
      this.enabled = true;
      // 解く用
      this.wm = { nx: 0, ny: 0, p: [{ x: 0, y: 0, s: 0 }, { x: 0, y: 0, s: 0 }] };
      this.vp = [mkVp(), mkVp()]; this.n = 0; this.K = [0, 0, 0]; this.Ki = [0, 0, 0];
    }
    other(body) { return body === this.a ? this.b : this.a; }
    get pointCount() { return this.m.count; }
  }
  function mkVp() { return { rax: 0, ray: 0, rbx: 0, rby: 0, nm: 0, tm: 0, bias: 0 }; }

  function collide(ct, slop) {
    const A = ct.a, B = ct.b, t = ct._tmp;
    let k;
    if (A.shape.type === 'circle') k = collideCircles(A, B, t);
    else if (B.shape.type === 'circle') k = collidePolyCircle(A, B, t);
    else k = collidePolygons(A, B, t, slop);
    t.count = k;
    // 前回の力を同じ接触点 (id) に持ち越す
    const old = ct.m;
    const n0 = ct.ni[0], n1 = ct.ni[1], t0 = ct.ti[0], t1 = ct.ti[1];
    const nn = [0, 0], tt = [0, 0];
    for (let i = 0; i < k; i++) {
      for (let j = 0; j < old.count; j++) {
        if (old.pts[j].id === t.pts[i].id) { nn[i] = j === 0 ? n0 : n1; tt[i] = j === 0 ? t0 : t1; break; }
      }
    }
    ct.ni[0] = nn[0]; ct.ni[1] = nn[1]; ct.ti[0] = tt[0]; ct.ti[1] = tt[1];
    if (k === 0) ct.ri = 0;
    ct.m = t; ct._tmp = old;
    return k;
  }

  // ---------- ジョイント ----------
  function cross(ax, ay, bx, by) { return ax * by - ay * bx; }
  function solve22(k11, k12, k22, bx, by, out) {
    let det = k11 * k22 - k12 * k12; if (det !== 0) det = 1 / det;
    out.x = det * (k22 * bx - k12 * by); out.y = det * (k11 * by - k12 * bx); return out;
  }
  const _o = { x: 0, y: 0 };
  // B が null のときは世界に止める
  function jb(b) { return b || STATIC_NONE; }
  const STATIC_NONE = { x: 0, y: 0, vx: 0, vy: 0, w: 0, invMass: 0, invI: 0, c: 1, s: 0, angle: 0, type: 'static', wake() { }, awake: false, joints: [] };

  /** ピン (回転できる留め具)。b を null にすると世界の点に留める */
  class PinJoint {
    constructor(a, b, x, y, o) {
      o = o || {};
      this.kind = 'pin'; this.a = a; this.b = b || null; this.collideConnected = !!o.collideConnected;
      const la = a.toLocal(x, y); this.lax = la.x; this.lay = la.y;
      if (b) { const lb = b.toLocal(x, y); this.lbx = lb.x; this.lby = lb.y; } else { this.lbx = x; this.lby = y; }
      this.ix = 0; this.iy = 0; this.mi = 0;
      this.enableMotor = !!o.enableMotor; this.motorSpeed = o.motorSpeed || 0; this.maxMotorTorque = o.maxMotorTorque || 0;
      this.data = o.data || null;
    }
    anchorB() { const B = jb(this.b); return { x: B.c * this.lbx - B.s * this.lby + B.x, y: B.s * this.lbx + B.c * this.lby + B.y }; }
    anchorA() { return this.a.toWorld(this.lax, this.lay); }
    _init(h) {
      const A = this.a, B = jb(this.b);
      this.rax = A.c * this.lax - A.s * this.lay; this.ray = A.s * this.lax + A.c * this.lay;
      this.rbx = B.c * this.lbx - B.s * this.lby; this.rby = B.s * this.lbx + B.c * this.lby;
      const mA = A.invMass, mB = B.invMass, iA = A.invI, iB = B.invI;
      this.k11 = mA + mB + this.ray * this.ray * iA + this.rby * this.rby * iB;
      this.k12 = -this.ray * this.rax * iA - this.rby * this.rbx * iB;
      this.k22 = mA + mB + this.rax * this.rax * iA + this.rbx * this.rbx * iB;
      this.mm = iA + iB > 0 ? 1 / (iA + iB) : 0;
      if (!this.enableMotor) this.mi = 0;
      const px = this.ix, py = this.iy, L = this.mi;
      A.vx -= mA * px; A.vy -= mA * py; A.w -= iA * (cross(this.rax, this.ray, px, py) - L);
      B.vx += mB * px; B.vy += mB * py; B.w += iB * (cross(this.rbx, this.rby, px, py) - L);
    }
    _solveV(h) {
      const A = this.a, B = jb(this.b), mA = A.invMass, mB = B.invMass, iA = A.invI, iB = B.invI;
      if (this.enableMotor) {
        // motorSpeed は「a が b に対して回る速さ」(b が null なら世界に対して)
        const cd = A.w - B.w - this.motorSpeed; let imp = -this.mm * cd;
        const old = this.mi, mx = h * this.maxMotorTorque; this.mi = Math.max(-mx, Math.min(mx, old + imp)); imp = this.mi - old;
        A.w += iA * imp; B.w -= iB * imp;
      }
      const cx = B.vx - B.w * this.rby - A.vx + A.w * this.ray, cy = B.vy + B.w * this.rbx - A.vy - A.w * this.rax;
      solve22(this.k11, this.k12, this.k22, -cx, -cy, _o);
      this.ix += _o.x; this.iy += _o.y;
      A.vx -= mA * _o.x; A.vy -= mA * _o.y; A.w -= iA * cross(this.rax, this.ray, _o.x, _o.y);
      B.vx += mB * _o.x; B.vy += mB * _o.y; B.w += iB * cross(this.rbx, this.rby, _o.x, _o.y);
    }
    _solveP(set) {
      const A = this.a, B = jb(this.b);
      const rax = A.c * this.lax - A.s * this.lay, ray = A.s * this.lax + A.c * this.lay;
      const rbx = B.c * this.lbx - B.s * this.lby, rby = B.s * this.lbx + B.c * this.lby;
      const Cx = B.x + rbx - A.x - rax, Cy = B.y + rby - A.y - ray;
      const mA = A.invMass, mB = B.invMass, iA = A.invI, iB = B.invI;
      const k11 = mA + mB + ray * ray * iA + rby * rby * iB, k12 = -ray * rax * iA - rby * rbx * iB, k22 = mA + mB + rax * rax * iA + rbx * rbx * iB;
      solve22(k11, k12, k22, -Cx, -Cy, _o);
      A.x -= mA * _o.x; A.y -= mA * _o.y; A.angle -= iA * cross(rax, ray, _o.x, _o.y); A._xf();
      if (this.b) { B.x += mB * _o.x; B.y += mB * _o.y; B.angle += iB * cross(rbx, rby, _o.x, _o.y); B._xf(); }
      return Math.hypot(Cx, Cy) <= set.linearSlop;
    }
  }

  /** ひも・棒・ばね。length を保つ。rope:true なら縮むのは自由。frequency>0 でばね */
  class DistanceJoint {
    constructor(a, b, ax, ay, bx, by, o) {
      o = o || {};
      this.kind = 'distance'; this.a = a; this.b = b || null; this.collideConnected = !!o.collideConnected;
      const la = a.toLocal(ax, ay); this.lax = la.x; this.lay = la.y;
      if (b) { const lb = b.toLocal(bx, by); this.lbx = lb.x; this.lby = lb.y; } else { this.lbx = bx; this.lby = by; }
      this.length = o.length != null ? o.length : Math.hypot(bx - ax, by - ay);
      this.rope = !!o.rope; this.frequency = o.frequency || 0; this.dampingRatio = o.dampingRatio != null ? o.dampingRatio : 0.5;
      this.imp = 0; this.data = o.data || null;
    }
    anchorA() { return this.a.toWorld(this.lax, this.lay); }
    anchorB() { const B = jb(this.b); return { x: B.c * this.lbx - B.s * this.lby + B.x, y: B.s * this.lbx + B.c * this.lby + B.y }; }
    _init(h) {
      const A = this.a, B = jb(this.b);
      this.rax = A.c * this.lax - A.s * this.lay; this.ray = A.s * this.lax + A.c * this.lay;
      this.rbx = B.c * this.lbx - B.s * this.lby; this.rby = B.s * this.lbx + B.c * this.lby;
      let ux = B.x + this.rbx - A.x - this.rax, uy = B.y + this.rby - A.y - this.ray; const L = Math.hypot(ux, uy);
      if (L > this.length * 0.0001 + 1e-9) { ux /= L; uy /= L; } else { ux = 0; uy = 0; }
      this.ux = ux; this.uy = uy; this.curLen = L;
      const crA = cross(this.rax, this.ray, ux, uy), crB = cross(this.rbx, this.rby, ux, uy);
      let k = A.invMass + A.invI * crA * crA + B.invMass + B.invI * crB * crB;
      this.mass = k ? 1 / k : 0; this.gamma = 0; this.bias = 0;
      this.slack = this.rope && L < this.length;
      if (this.frequency > 0 && k) {
        const C = L - this.length, m = 1 / k, om = 2 * Math.PI * this.frequency, d = 2 * m * this.dampingRatio * om, kk = m * om * om;
        this.gamma = h * (d + h * kk); this.gamma = this.gamma ? 1 / this.gamma : 0; this.bias = C * h * kk * this.gamma;
        k += this.gamma; this.mass = k ? 1 / k : 0;
      }
      if (this.slack) this.imp = 0;
      const px = this.imp * ux, py = this.imp * uy;
      A.vx -= A.invMass * px; A.vy -= A.invMass * py; A.w -= A.invI * cross(this.rax, this.ray, px, py);
      B.vx += B.invMass * px; B.vy += B.invMass * py; B.w += B.invI * cross(this.rbx, this.rby, px, py);
    }
    _solveV(h) {
      if (this.slack) return;
      const A = this.a, B = jb(this.b);
      const vax = A.vx - A.w * this.ray, vay = A.vy + A.w * this.rax, vbx = B.vx - B.w * this.rby, vby = B.vy + B.w * this.rbx;
      const cd = this.ux * (vbx - vax) + this.uy * (vby - vay);
      let imp = -this.mass * (cd + this.bias + this.gamma * this.imp);
      if (this.rope) { const old = this.imp; this.imp = Math.min(0, old + imp); imp = this.imp - old; } else this.imp += imp;
      const px = imp * this.ux, py = imp * this.uy;
      A.vx -= A.invMass * px; A.vy -= A.invMass * py; A.w -= A.invI * cross(this.rax, this.ray, px, py);
      B.vx += B.invMass * px; B.vy += B.invMass * py; B.w += B.invI * cross(this.rbx, this.rby, px, py);
    }
    _solveP(set) {
      if (this.frequency > 0) return true;
      const A = this.a, B = jb(this.b);
      const rax = A.c * this.lax - A.s * this.lay, ray = A.s * this.lax + A.c * this.lay;
      const rbx = B.c * this.lbx - B.s * this.lby, rby = B.s * this.lbx + B.c * this.lby;
      let ux = B.x + rbx - A.x - rax, uy = B.y + rby - A.y - ray; const L = Math.hypot(ux, uy); if (L < 1e-9) return true;
      ux /= L; uy /= L;
      let C = L - this.length; if (this.rope) C = Math.max(0, C);
      C = Math.max(-set.maxLinearCorrection, Math.min(set.maxLinearCorrection, C));
      const crA = cross(rax, ray, ux, uy), crB = cross(rbx, rby, ux, uy);
      const k = A.invMass + A.invI * crA * crA + B.invMass + B.invI * crB * crB; if (!k) return true;
      const imp = -C / k, px = imp * ux, py = imp * uy;
      A.x -= A.invMass * px; A.y -= A.invMass * py; A.angle -= A.invI * cross(rax, ray, px, py); A._xf();
      if (this.b) { B.x += B.invMass * px; B.y += B.invMass * py; B.angle += B.invI * cross(rbx, rby, px, py); B._xf(); }
      return Math.abs(C) < set.linearSlop;
    }
  }

  /** 指でつかんで引っぱる (やわらかいばね)。setTarget(x,y) で動かす */
  class DragJoint {
    constructor(body, x, y, o) {
      o = o || {};
      this.kind = 'drag'; this.a = null; this.b = body; this.collideConnected = true;
      const l = body.toLocal(x, y); this.lbx = l.x; this.lby = l.y; this.tx = x; this.ty = y;
      this.frequency = o.frequency || 5; this.dampingRatio = o.dampingRatio != null ? o.dampingRatio : 0.7;
      this.maxForce = o.maxForce != null ? o.maxForce : 1000 * body.mass;
      this.ix = 0; this.iy = 0;
    }
    setTarget(x, y) { this.tx = x; this.ty = y; this.b.wake(); }
    anchor() { return this.b.toWorld(this.lbx, this.lby); }
    _init(h) {
      const B = this.b, m = B.mass, om = 2 * Math.PI * this.frequency, d = 2 * m * this.dampingRatio * om, k = m * om * om;
      let g = h * (d + h * k); this.gamma = g ? 1 / g : 0; const beta = h * k * this.gamma;
      this.rbx = B.c * this.lbx - B.s * this.lby; this.rby = B.s * this.lbx + B.c * this.lby;
      const mB = B.invMass, iB = B.invI;
      this.k11 = mB + iB * this.rby * this.rby + this.gamma; this.k12 = -iB * this.rbx * this.rby; this.k22 = mB + iB * this.rbx * this.rbx + this.gamma;
      this.Cx = (B.x + this.rbx - this.tx) * beta; this.Cy = (B.y + this.rby - this.ty) * beta;
      B.w *= 0.98;
      B.vx += mB * this.ix; B.vy += mB * this.iy; B.w += iB * cross(this.rbx, this.rby, this.ix, this.iy);
    }
    _solveV(h) {
      const B = this.b;
      const cx = B.vx - B.w * this.rby, cy = B.vy + B.w * this.rbx;
      solve22(this.k11, this.k12, this.k22, -(cx + this.Cx + this.gamma * this.ix), -(cy + this.Cy + this.gamma * this.iy), _o);
      const ox = this.ix, oy = this.iy; this.ix += _o.x; this.iy += _o.y;
      const mx = h * this.maxForce, L = Math.hypot(this.ix, this.iy); if (L > mx) { this.ix *= mx / L; this.iy *= mx / L; }
      const px = this.ix - ox, py = this.iy - oy;
      B.vx += B.invMass * px; B.vy += B.invMass * py; B.w += B.invI * cross(this.rbx, this.rby, px, py);
    }
    _solveP() { return true; }
  }

  // ---------- 世界 ----------
  class World {
    constructor(o) {
      o = o || {};
      const g = o.gravity;
      this.gx = g ? (Array.isArray(g) ? g[0] : g.x) : 0; this.gy = g ? (Array.isArray(g) ? g[1] : g.y) : 9.8;
      this.hz = o.hz || 120;
      this.velocityIterations = o.velocityIterations || 8;
      this.positionIterations = o.positionIterations || 3;
      this.maxSubSteps = o.maxSubSteps || 8;
      this.allowSleep = o.allowSleep != null ? o.allowSleep : true;
      // 2つの物の摩擦・反発の混ぜ方を変えたいときに関数を入れる (a, b) => 数
      this.mixFriction = o.mixFriction || null; this.mixRestitution = o.mixRestitution || null;
      this.settings = Object.assign({}, DEFAULTS, o.settings || {});
      this.bodies = []; this.joints = []; this.contacts = new Map();
      this.acc = 0; this.alpha = 1; this.time = 0; this.stepCount = 0;
      this._ls = { begin: [], end: [], step: [] };
      this._locked = false; this._pending = [];
      this._sorted = []; this._solve = []; this._events = [];
      this.stats = { bodies: 0, awake: 0, contacts: 0, touching: 0, stepMs: 0 };
    }
    get gravity() { return { x: this.gx, y: this.gy }; }
    set gravity(g) { this.gx = Array.isArray(g) ? g[0] : g.x; this.gy = Array.isArray(g) ? g[1] : g.y; for (const b of this.bodies) b.wake(); }
    on(ev, fn) { (this._ls[ev] || (this._ls[ev] = [])).push(fn); return () => this.off(ev, fn); }
    off(ev, fn) { const a = this._ls[ev]; if (a) { const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); } }
    add(...items) {
      for (const it of items) {
        if (Array.isArray(it)) { this.add(...it); continue; }
        if (this._locked) { this._pending.push(['add', it]); continue; }
        if (it instanceof Body) {
          if (it.world) continue;
          it.world = this;
          if (it.shape.type === 'poly') it.shape = Object.assign({}, it.shape, { radius: it.skin != null ? it.skin : this.settings.polygonRadius });
          it._aabb(this.settings.aabbMargin); this.bodies.push(it); this._sorted.push(it);
        } else {
          if (this.joints.includes(it)) continue;
          this.joints.push(it); if (it.a) { it.a.joints.push(it); it.a.wake(); } if (it.b) { it.b.joints.push(it); it.b.wake(); }
        }
      }
      return items.length === 1 ? items[0] : items;
    }
    remove(...items) {
      for (const it of items) {
        if (Array.isArray(it)) { this.remove(...it); continue; }
        if (this._locked) { this._pending.push(['remove', it]); continue; }
        if (it instanceof Body) {
          const i = this.bodies.indexOf(it); if (i < 0) continue;
          this.bodies.splice(i, 1); this._sorted.splice(this._sorted.indexOf(it), 1);
          for (const j of it.joints.slice()) this.remove(j);
          for (const [k, c] of this.contacts) if (c.a === it || c.b === it) {
            c.other(it).wake(); this.contacts.delete(k);
            if (c.touching) this._emit('end', c);
          }
          it.world = null;
        } else {
          const i = this.joints.indexOf(it); if (i < 0) continue;
          this.joints.splice(i, 1);
          for (const b of [it.a, it.b]) if (b) { const k = b.joints.indexOf(it); if (k >= 0) b.joints.splice(k, 1); b.wake(); }
        }
      }
    }
    clear() { for (const b of this.bodies.slice()) this.remove(b); this.joints.length = 0; this.contacts.clear(); this.acc = 0; }
    _emit(ev, x) { const a = this._ls[ev]; if (a) for (const f of a.slice()) f(x); }

    /** 実時間 dt (秒) を渡すと、固定ステップで必要な回数だけ進める。補間用の alpha を返す */
    update(dt) {
      const h = 1 / this.hz;
      this.acc += Math.min(Math.max(dt || 0, 0), 0.25);
      let n = 0;
      while (this.acc >= h && n < this.maxSubSteps) { this.step(h); this.acc -= h; n++; }
      if (n >= this.maxSubSteps) this.acc = Math.min(this.acc, h);
      this.alpha = this.acc / h;
      return this.alpha;
    }

    _should(a, b) {
      if (a.type !== 'dynamic' && b.type !== 'dynamic') return false;
      if (a.isSensor && b.isSensor) return false;
      if (a.group !== 0 && a.group === b.group) return a.group > 0;
      if ((a.category & b.mask) === 0 || (b.category & a.mask) === 0) return false;
      for (const j of a.joints) if (!j.collideConnected && ((j.a === a && j.b === b) || (j.a === b && j.b === a))) return false;
      return true;
    }

    _active(b) { return (b.type === 'dynamic' && b.awake) || (b.type === 'kinematic' && (b.vx || b.vy || b.w || b._moved)) || b._moved; }

    _updateContacts() {
      const set = this.settings, s = this._sorted, stamp = this.stepCount + 1;
      for (const b of s) b._aabb(set.aabbMargin);
      // 挿入ソート (ほとんど並んでいるので速い)
      for (let i = 1; i < s.length; i++) { const b = s[i], x = b.aabb.x0; let j = i - 1; while (j >= 0 && s[j].aabb.x0 > x) { s[j + 1] = s[j]; j--; } s[j + 1] = b; }
      for (let i = 0; i < s.length; i++) {
        const a = s[i], A = a.aabb;
        for (let j = i + 1; j < s.length; j++) {
          const b = s[j], B = b.aabb;
          if (B.x0 > A.x1) break;
          if (B.y0 > A.y1 || B.y1 < A.y0) continue;
          if (!this._should(a, b)) continue;
          const key = a.id < b.id ? a.id * 4194304 + b.id : b.id * 4194304 + a.id;
          let c = this.contacts.get(key);
          if (!c) {
            let A0 = a, B0 = b;
            if (a.shape.type === 'circle' && b.shape.type === 'poly') { A0 = b; B0 = a; }
            else if (a.shape.type === b.shape.type && a.id > b.id) { A0 = b; B0 = a; }
            c = new Contact(A0, B0, key); this.contacts.set(key, c);
          }
          c.seen = stamp;
          if (!this._active(a) && !this._active(b)) continue; // ねむり同士はそのまま
          const was = c.touching;
          const k = collide(c, set.linearSlop);
          c.touching = k > 0;
          if (c.touching) {
            worldManifold(c, c.wm);
            c.normal.x = c.wm.nx; c.normal.y = c.wm.ny; c.point.x = c.wm.p[0].x; c.point.y = c.wm.p[0].y;
            if (k === 2) { c.point.x = 0.5 * (c.wm.p[0].x + c.wm.p[1].x); c.point.y = 0.5 * (c.wm.p[0].y + c.wm.p[1].y); }
          }
          if (c.touching && !was) {
            const va = c.a.velocityAt(c.point.x, c.point.y), vb = c.b.velocityAt(c.point.x, c.point.y);
            c.impactSpeed = Math.max(0, -((vb.x - va.x) * c.normal.x + (vb.y - va.y) * c.normal.y));
            this._events.push(['begin', c]);
          } else if (!c.touching && was) this._events.push(['end', c]);
        }
      }
      for (const [k, c] of this.contacts) if (c.seen !== stamp) { this.contacts.delete(k); if (c.touching) this._events.push(['end', c]); }
    }

    _islands() {
      // union-find (動く物どうしの接触とジョイントでつながる組)
      const bs = this.bodies, par = this._par || (this._par = []);
      let n = 0; for (const b of bs) { if (b.type === 'dynamic') { b._isl = n; par[n] = n; n++; } else b._isl = -1; }
      const find = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
      const uni = (x, y) => { if (x.type !== 'dynamic' || y.type !== 'dynamic') return; const a = find(x._isl), b = find(y._isl); if (a !== b) par[a] = b; };
      for (const c of this.contacts.values()) {
        if (!c.touching || c.isSensor || !c.enabled) continue;
        uni(c.a, c.b);
        // 動いている静的/キネマティック物に触れたら起きる
        if (c.a.type !== 'dynamic' && this._active(c.a)) c.b.wake();
        if (c.b.type !== 'dynamic' && this._active(c.b)) c.a.wake();
      }
      for (const j of this.joints) if (j.a && j.b) uni(j.a, j.b);
      const awake = this._iaw || (this._iaw = []);
      for (let i = 0; i < n; i++) awake[i] = 0;
      for (const b of bs) if (b._isl >= 0) { b._root = find(b._isl); if (b.awake) awake[b._root] = 1; }
      for (const b of bs) if (b._isl >= 0 && awake[b._root] && !b.awake) { b.awake = true; b.sleepTime = 0; }
      return n;
    }

    /** 1ステップ (秒) 進める。ふだんは update(dt) を使う */
    step(h) {
      const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
      const set = this.settings, bodies = this.bodies;
      this._locked = true;
      for (const b of bodies) { b.px = b.x; b.py = b.y; b.pa = b.angle; }
      this._updateContacts();
      const nIsl = this._islands();

      // 速度を進める
      for (const b of bodies) {
        if (b.type !== 'dynamic' || !b.awake) continue;
        b.vx += h * (b.gravityScale * this.gx + b.invMass * b.fx);
        b.vy += h * (b.gravityScale * this.gy + b.invMass * b.fy);
        b.w += h * b.invI * b.torque;
        if (b.linearDamping) { const f = 1 / (1 + h * b.linearDamping); b.vx *= f; b.vy *= f; }
        if (b.angularDamping) b.w *= 1 / (1 + h * b.angularDamping);
        if (b.rollFriction) {
          const sp = Math.hypot(b.vx, b.vy), d = b.rollFriction * h;
          if (sp <= d) { b.vx = 0; b.vy = 0; } else { b.vx *= (sp - d) / sp; b.vy *= (sp - d) / sp; }
        }
      }

      // 接触の準備
      const sol = this._solve; sol.length = 0;
      for (const c of this.contacts.values()) {
        if (!c.touching || c.isSensor || !c.enabled) continue;
        const A = c.a, B = c.b;
        if (!((A.type === 'dynamic' && A.awake) || (B.type === 'dynamic' && B.awake))) continue;
        worldManifold(c, c.wm);
        this._initContact(c, h); sol.push(c);
      }
      const joints = this.joints.filter(j => (j.a ? (j.a.type === 'dynamic' && j.a.awake) : false) || (j.b ? (j.b.type === 'dynamic' && j.b.awake) : false));
      for (const j of joints) j._init(h);
      for (const c of sol) this._warm(c);
      for (let it = 0; it < this.velocityIterations; it++) {
        for (const j of joints) j._solveV(h);
        for (const c of sol) this._solveContact(c, h);
      }
      for (const c of sol) c.impulse = c.ni[0] + c.ni[1];

      // 位置を進める
      const mt = set.maxTranslation, mr = set.maxRotation;
      for (const b of bodies) {
        if (b.type === 'static') continue;
        if (b.type === 'dynamic' && !b.awake) continue;
        let tx = h * b.vx, ty = h * b.vy;
        if (tx * tx + ty * ty > mt * mt) { const r = mt / Math.hypot(tx, ty); b.vx *= r; b.vy *= r; tx *= r; ty *= r; }
        let rot = h * b.w; if (rot * rot > mr * mr) { const r = mr / Math.abs(rot); b.w *= r; rot *= r; }
        b.x += tx; b.y += ty; b.angle += rot; b._xf();
      }
      // 位置の押し戻し
      let posOK = false;
      for (let it = 0; it < this.positionIterations; it++) {
        let minSep = 0;
        for (const c of sol) minSep = Math.min(minSep, this._solvePos(c));
        let jOK = true; for (const j of joints) jOK = j._solveP(set) && jOK;
        if (minSep >= -3 * set.linearSlop && jOK) { posOK = true; break; }
      }

      for (const b of bodies) { b.fx = 0; b.fy = 0; b.torque = 0; b._moved = false; }

      // ねむり
      if (this.allowSleep) {
        const minT = this._minT || (this._minT = []);
        for (let i = 0; i < nIsl; i++) minT[i] = Infinity;
        const lt = set.linearSleepTolerance, at = set.angularSleepTolerance;
        for (const b of bodies) {
          if (b.type !== 'dynamic' || !b.awake) continue;
          if (!b.canSleep || b.w * b.w > at * at || b.vx * b.vx + b.vy * b.vy > lt * lt) b.sleepTime = 0;
          else b.sleepTime += h;
          if (b.sleepTime < minT[b._root]) minT[b._root] = b.sleepTime;
        }
        // ジョイントで世界に止められたキネマティック等はそのまま
        for (const b of bodies) {
          if (b.type !== 'dynamic' || !b.awake) continue;
          if (minT[b._root] >= set.timeToSleep && posOK) { b.awake = false; b.vx = b.vy = b.w = 0; b.sleepTime = 0; }
        }
      }

      this.time += h; this.stepCount++;
      this._locked = false;
      const ev = this._events; this._events = [];
      for (const [e, c] of ev) this._emit(e, c);
      if (this._pending.length) { const p = this._pending; this._pending = []; for (const [op, it] of p) op === 'add' ? this.add(it) : this.remove(it); }
      this._emit('step', h);
      const st = this.stats; st.bodies = bodies.length; st.awake = 0; for (const b of bodies) if (b.type === 'dynamic' && b.awake) st.awake++;
      st.contacts = this.contacts.size; st.touching = sol.length;
      st.stepMs = (typeof performance !== 'undefined' ? performance : Date).now() - t0;
    }

    _initContact(c, h) {
      const A = c.a, B = c.b, wm = c.wm, nx = wm.nx, ny = wm.ny, tx = ny, ty = -nx;
      const mA = A.invMass, mB = B.invMass, iA = A.invI, iB = B.invI;
      c.n = c.m.count;
      for (let i = 0; i < c.n; i++) {
        const vp = c.vp[i], p = wm.p[i];
        vp.rax = p.x - A.x; vp.ray = p.y - A.y; vp.rbx = p.x - B.x; vp.rby = p.y - B.y;
        const rnA = vp.rax * ny - vp.ray * nx, rnB = vp.rbx * ny - vp.rby * nx;
        const kn = mA + mB + iA * rnA * rnA + iB * rnB * rnB; vp.nm = kn > 0 ? 1 / kn : 0;
        const rtA = vp.rax * ty - vp.ray * tx, rtB = vp.rbx * ty - vp.rby * tx;
        const kt = mA + mB + iA * rtA * rtA + iB * rtB * rtB; vp.tm = kt > 0 ? 1 / kt : 0;
        const dvx = B.vx - B.w * vp.rby - A.vx + A.w * vp.ray, dvy = B.vy + B.w * vp.rbx - A.vy - A.w * vp.rax;
        const vrel = dvx * nx + dvy * ny;
        vp.bias = vrel < -this.settings.velocityThreshold ? -c.restitution * vrel : 0;
      }
      c.block = false;
      if (c.n === 2) {
        const a = c.vp[0], b = c.vp[1];
        const rn1A = a.rax * ny - a.ray * nx, rn1B = a.rbx * ny - a.rby * nx, rn2A = b.rax * ny - b.ray * nx, rn2B = b.rbx * ny - b.rby * nx;
        const k11 = mA + mB + iA * rn1A * rn1A + iB * rn1B * rn1B, k22 = mA + mB + iA * rn2A * rn2A + iB * rn2B * rn2B, k12 = mA + mB + iA * rn1A * rn2A + iB * rn1B * rn2B;
        if (k11 * k11 < this.settings.maxConditionNumber * (k11 * k22 - k12 * k12)) {
          c.block = true; c.K[0] = k11; c.K[1] = k12; c.K[2] = k22;
          const det = 1 / (k11 * k22 - k12 * k12); c.Ki[0] = det * k22; c.Ki[1] = -det * k12; c.Ki[2] = det * k11;
        } else { c.n = 1; }
      }
      c.rm = (iA + iB) > 0 ? 1 / (iA + iB) : 0;
    }

    _warm(c) {
      const A = c.a, B = c.b, nx = c.wm.nx, ny = c.wm.ny, tx = ny, ty = -nx;
      for (let i = 0; i < c.n; i++) {
        const vp = c.vp[i], px = c.ni[i] * nx + c.ti[i] * tx, py = c.ni[i] * ny + c.ti[i] * ty;
        A.vx -= A.invMass * px; A.vy -= A.invMass * py; A.w -= A.invI * (vp.rax * py - vp.ray * px);
        B.vx += B.invMass * px; B.vy += B.invMass * py; B.w += B.invI * (vp.rbx * py - vp.rby * px);
      }
      if (c.n < 2) { c.ni[1] = 0; c.ti[1] = 0; }
      A.w -= A.invI * c.ri; B.w += B.invI * c.ri;
    }

    _solveContact(c, h) {
      const A = c.a, B = c.b, nx = c.wm.nx, ny = c.wm.ny, tx = ny, ty = -nx;
      const mA = A.invMass, mB = B.invMass, iA = A.invI, iB = B.invI;
      // ころがり抵抗
      if (c.rolling > 0) {
        const tot = c.ni[0] + c.ni[1], mx = c.rolling * tot;
        let imp = -c.rm * (B.w - A.w); const old = c.ri; c.ri = Math.max(-mx, Math.min(mx, old + imp)); imp = c.ri - old;
        A.w -= iA * imp; B.w += iB * imp;
      }
      // 摩擦
      for (let i = 0; i < c.n; i++) {
        const vp = c.vp[i];
        const dvx = B.vx - B.w * vp.rby - A.vx + A.w * vp.ray, dvy = B.vy + B.w * vp.rbx - A.vy - A.w * vp.rax;
        let lam = -vp.tm * (dvx * tx + dvy * ty);
        const mf = c.friction * c.ni[i], old = c.ti[i];
        c.ti[i] = Math.max(-mf, Math.min(mf, old + lam)); lam = c.ti[i] - old;
        const px = lam * tx, py = lam * ty;
        A.vx -= mA * px; A.vy -= mA * py; A.w -= iA * (vp.rax * py - vp.ray * px);
        B.vx += mB * px; B.vy += mB * py; B.w += iB * (vp.rbx * py - vp.rby * px);
      }
      // 押し合い
      if (!c.block) {
        for (let i = 0; i < c.n; i++) {
          const vp = c.vp[i];
          const dvx = B.vx - B.w * vp.rby - A.vx + A.w * vp.ray, dvy = B.vy + B.w * vp.rbx - A.vy - A.w * vp.rax;
          let lam = -vp.nm * (dvx * nx + dvy * ny - vp.bias);
          const old = c.ni[i]; c.ni[i] = Math.max(old + lam, 0); lam = c.ni[i] - old;
          const px = lam * nx, py = lam * ny;
          A.vx -= mA * px; A.vy -= mA * py; A.w -= iA * (vp.rax * py - vp.ray * px);
          B.vx += mB * px; B.vy += mB * py; B.w += iB * (vp.rbx * py - vp.rby * px);
        }
        return;
      }
      // 接触点2つを同時に解く (積み重ねが安定する)
      const p1 = c.vp[0], p2 = c.vp[1];
      const ax = c.ni[0], ay = c.ni[1];
      const d1x = B.vx - B.w * p1.rby - A.vx + A.w * p1.ray, d1y = B.vy + B.w * p1.rbx - A.vy - A.w * p1.rax;
      const d2x = B.vx - B.w * p2.rby - A.vx + A.w * p2.ray, d2y = B.vy + B.w * p2.rbx - A.vy - A.w * p2.rax;
      let vn1 = d1x * nx + d1y * ny, vn2 = d2x * nx + d2y * ny;
      const K = c.K, Ki = c.Ki;
      let bx = vn1 - p1.bias - (K[0] * ax + K[1] * ay), by = vn2 - p2.bias - (K[1] * ax + K[2] * ay);
      let xx, xy;
      for (;;) {
        xx = -(Ki[0] * bx + Ki[1] * by); xy = -(Ki[1] * bx + Ki[2] * by);
        if (xx >= 0 && xy >= 0) break;
        xx = -p1.nm * bx; xy = 0; vn2 = K[1] * xx + by;
        if (xx >= 0 && vn2 >= 0) break;
        xx = 0; xy = -p2.nm * by; vn1 = K[1] * xy + bx;
        if (xy >= 0 && vn1 >= 0) break;
        xx = 0; xy = 0; vn1 = bx; vn2 = by;
        if (vn1 >= 0 && vn2 >= 0) break;
        return; // 解けない (まれ)
      }
      const dx = xx - ax, dy = xy - ay;
      const P1x = dx * nx, P1y = dx * ny, P2x = dy * nx, P2y = dy * ny;
      A.vx -= mA * (P1x + P2x); A.vy -= mA * (P1y + P2y);
      A.w -= iA * ((p1.rax * P1y - p1.ray * P1x) + (p2.rax * P2y - p2.ray * P2x));
      B.vx += mB * (P1x + P2x); B.vy += mB * (P1y + P2y);
      B.w += iB * ((p1.rbx * P1y - p1.rby * P1x) + (p2.rbx * P2y - p2.rby * P2x));
      c.ni[0] = xx; c.ni[1] = xy;
    }

    _solvePos(c) {
      const A = c.a, B = c.b, set = this.settings, m = c.m;
      const mA = A.type === 'dynamic' ? A.invMass : 0, mB = B.type === 'dynamic' ? B.invMass : 0;
      const iA = A.type === 'dynamic' ? A.invI : 0, iB = B.type === 'dynamic' ? B.invI : 0;
      const rA = A.shape.radius, rB = B.shape.radius;
      let minSep = 0;
      for (let i = 0; i < m.count; i++) {
        let nx, ny, px, py, sep;
        if (m.type === CIRCLES) {
          const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
          nx = d > 1e-9 ? dx / d : 1; ny = d > 1e-9 ? dy / d : 0;
          px = 0.5 * (A.x + B.x); py = 0.5 * (A.y + B.y); sep = d - rA - rB;
        } else {
          const R = m.type === FACE_A ? A : B, O = m.type === FACE_A ? B : A, q = m.pts[i];
          nx = R.c * m.lnx - R.s * m.lny; ny = R.s * m.lnx + R.c * m.lny;
          const ppx = R.c * m.lpx - R.s * m.lpy + R.x, ppy = R.s * m.lpx + R.c * m.lpy + R.y;
          px = O.c * q.x - O.s * q.y + O.x; py = O.s * q.x + O.c * q.y + O.y;
          sep = (px - ppx) * nx + (py - ppy) * ny - rA - rB;
          if (m.type === FACE_B) { nx = -nx; ny = -ny; }
        }
        const rax = px - A.x, ray = py - A.y, rbx = px - B.x, rby = py - B.y;
        if (sep < minSep) minSep = sep;
        const C = Math.max(-set.maxLinearCorrection, Math.min(0, set.baumgarte * (sep + set.linearSlop)));
        const rnA = rax * ny - ray * nx, rnB = rbx * ny - rby * nx;
        const K = mA + mB + iA * rnA * rnA + iB * rnB * rnB;
        const imp = K > 0 ? -C / K : 0, Px = imp * nx, Py = imp * ny;
        if (mA || iA) { A.x -= mA * Px; A.y -= mA * Py; A.angle -= iA * (rax * Py - ray * Px); A._xf(); }
        if (mB || iB) { B.x += mB * Px; B.y += mB * Py; B.angle += iB * (rbx * Py - rby * Px); B._xf(); }
      }
      return minSep;
    }

    // ---------- 調べる ----------
    /** その点にある物体 (上に描かれた順ではなく、追加の新しい順) */
    queryPoint(x, y, filter) {
      const out = [];
      for (let i = this.bodies.length - 1; i >= 0; i--) {
        const b = this.bodies[i], a = b.aabb;
        if (x < a.x0 || x > a.x1 || y < a.y0 || y > a.y1) continue;
        if (filter && !filter(b)) continue;
        if (b.containsPoint(x, y)) out.push(b);
      }
      return out;
    }
    queryAABB(x0, y0, x1, y1) {
      return this.bodies.filter(b => !(b.aabb.x1 < x0 || b.aabb.x0 > x1 || b.aabb.y1 < y0 || b.aabb.y0 > y1));
    }
    /** (x1,y1)→(x2,y2) の線で最初に当たる物 {body, x, y, nx, ny, fraction} か null */
    raycast(x1, y1, x2, y2, filter) {
      let best = null, maxF = 1;
      for (const b of this.bodies) {
        if (filter && !filter(b)) continue;
        const a = b.aabb;
        if (Math.max(x1, x2) < a.x0 || Math.min(x1, x2) > a.x1 || Math.max(y1, y2) < a.y0 || Math.min(y1, y2) > a.y1) continue;
        const r = rayBody(b, x1, y1, x2, y2, maxF);
        if (r) { maxF = r.fraction; best = r; }
      }
      return best;
    }
  }

  function rayBody(b, x1, y1, x2, y2, maxF) {
    const sh = b.shape, dx = x2 - x1, dy = y2 - y1;
    if (sh.type === 'circle') {
      const sx = x1 - b.x, sy = y1 - b.y, bb = sx * sx + sy * sy - sh.r * sh.r;
      const cc = sx * dx + sy * dy, rr = dx * dx + dy * dy, sig = cc * cc - rr * bb;
      if (sig < 0 || rr < 1e-12) return null;
      let a = -(cc + Math.sqrt(sig));
      if (a < 0 || a > maxF * rr) return null;
      a /= rr; const nx = sx + a * dx, ny = sy + a * dy, l = Math.hypot(nx, ny) || 1;
      return { body: b, x: x1 + a * dx, y: y1 + a * dy, nx: nx / l, ny: ny / l, fraction: a };
    }
    const p = b.toLocal(x1, y1), q = b.toLocal(x2, y2), ldx = q.x - p.x, ldy = q.y - p.y;
    let lo = 0, up = maxF, idx = -1;
    for (let i = 0; i < sh.verts.length; i++) {
      const n = sh.norms[i], num = n.x * (sh.verts[i].x - p.x) + n.y * (sh.verts[i].y - p.y), den = n.x * ldx + n.y * ldy;
      if (den === 0) { if (num < 0) return null; }
      else if (den < 0 && num < lo * den) { lo = num / den; idx = i; }
      else if (den > 0 && num < up * den) { up = num / den; }
      if (up < lo) return null;
    }
    if (idx < 0) return null;
    const n = sh.norms[idx];
    return { body: b, x: x1 + lo * dx, y: y1 + lo * dy, nx: b.c * n.x - b.s * n.y, ny: b.s * n.x + b.c * n.y, fraction: lo };
  }

  // ---------- 作る (かんたん関数) ----------
  function circle(x, y, r, o) { return new Body(circleShape(r), Object.assign({}, o, { x, y })); }
  function box(x, y, w, h, o) { return new Body(polygonShape([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]), Object.assign({}, o, { x, y })); }
  /** points は (x,y) からの相対座標。凸になるよう整え、重心を中心にする */
  function polygon(x, y, points, o) { return new Body(polygonShape(points), Object.assign({}, o, { x, y })); }
  function regular(x, y, n, r, o) { const p = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; p.push([r * Math.cos(a), r * Math.sin(a)]); } return polygon(x, y, p, o); }

  // ---------- 描く (下書き用) ----------
  /** ctx に world を描く。o: {scale, ox, oy, alpha, fill(body), stroke, lineWidth} */
  function draw(ctx, world, o) {
    o = o || {};
    const sc = o.scale || 50, ox = o.ox || 0, oy = o.oy || 0, al = o.alpha != null ? o.alpha : world.alpha;
    ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.lineWidth = (o.lineWidth || 1.5) / sc; ctx.lineJoin = 'round';
    for (const b of world.bodies) {
      const p = b.lerp(al), fill = o.fill ? o.fill(b) : (b.type === 'static' ? '#8a8f98' : b.awake ? '#4f8ef7' : '#9db8e8');
      ctx.beginPath();
      if (b.shape.type === 'circle') { ctx.arc(p.x, p.y, b.shape.r, 0, Math.PI * 2); }
      else { const v = b.vertices(al); ctx.moveTo(v[0].x, v[0].y); for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y); ctx.closePath(); }
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (o.stroke !== false) { ctx.strokeStyle = o.stroke || 'rgba(0,0,0,.55)'; ctx.stroke(); }
      if (b.shape.type === 'circle') { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(p.angle) * b.shape.r, p.y + Math.sin(p.angle) * b.shape.r); ctx.stroke(); }
    }
    for (const j of world.joints) {
      ctx.strokeStyle = o.jointColor || '#e2412f'; ctx.beginPath();
      if (j.kind === 'drag') { const a = j.anchor(); ctx.moveTo(a.x, a.y); ctx.lineTo(j.tx, j.ty); }
      else { const a = j.anchorA(), b = j.anchorB(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.moveTo(a.x + 0.05, a.y); ctx.arc(a.x, a.y, 0.05, 0, Math.PI * 2); }
      ctx.stroke();
    }
    ctx.restore();
  }

  return {
    VERSION, DEFAULTS, World, Body, PinJoint, DistanceJoint, DragJoint,
    circle, box, polygon, regular, circleShape, polygonShape, convexHull, draw
  };
});
