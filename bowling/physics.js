// ボウリングの物理（1単位=1m、奥が -z）。ボールとピンの衝突だけに絞った自作の剛体計算
// ピンの形・重さ・重心・まわりにくさは本物の10ピンの規格に合わせている
(function (root) {
  const L = 16, W = 1.05, GW = 0.235, GD = 0.09, R = 0.1085, IN = 0.0254, COG = 5.75 * IN, SP = 0.3048;
  const G = 9.81, OIL = -10.5, H = 1 / 480;
  const K = Object.assign({ ballM: 6.4, pinM: 1.55, eBP: .75, ePP: .72, ePL: .3, eW: .2, fBP: .05, fPP: .08, fPL: .35, fW: .25 }, root.__K);
  const IT = .00822 * K.pinM, IA = .00123 * K.pinM, IB = .4 * K.ballM * R * R;   // まわりにくさ
  const END = -L - SP * 2.6 - .13;
  const spots = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) spots.push([(i - r / 2) * SP, -L - r * SP * 0.866]);

  class V { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } set(x, y, z) { this.x = x; this.y = y; this.z = z; } setZero() { this.x = this.y = this.z = 0; } length() { return Math.hypot(this.x, this.y, this.z); } }
  class Q { constructor() { this.x = this.y = this.z = 0; this.w = 1; } set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; } }
  const body = (im, it, ia) => ({ position: new V, velocity: new V, angularVelocity: new V, quaternion: new Q, ax: 0, ay: 1, az: 0, im, it, ia, awake: true, live: true, still: 0, pts: [] });

  // 動かない箱 [x0,x1,y0,y1,z0,z1,種類]
  const boxes = [[-W / 2, W / 2, -.6, 0, END, 2, 0], [-2, 2, -1, -.3, END - 3, END, 0], [-2, 2, -1, 3, END - 3, END - .95, 2]];
  for (const s of [-1, 1]) {
    const b = (a, c, ...r) => boxes.push([Math.min(s * a, s * c), Math.max(s * a, s * c), ...r]);
    b(W / 2, W / 2 + GW, -.6, -GD, END, 2, 0);             // 溝の底
    b(W / 2 + GW, W / 2 + GW + .3, -1, .8, -L - 2.6, -L + .25, 1);   // ピン横の壁
    b(W / 2 + GW, W / 2 + GW + .3, -.6, .04, -L + .25, 2, 1);        // 溝の外がわ
  }
  const BUMP = [[-W / 2 - .04, -W / 2, -.1, .25, -L + .2, 1, 1], [W / 2, W / 2 + .04, -.1, .25, -L + .2, 1, 1]];
  let solid = boxes; const setBump = on => { solid = on ? boxes.concat(BUMP) : boxes; };

  const ball = body(1 / K.ballM, 1 / IB, 1 / IB); ball.isBall = true;
  // ピンの形：高さごとの太さを玉の列で表す（インチ）。底は小さい玉8つの輪
  const SPH = [[2.25, 1.9], [3.4, 2.24], [4.6, 2.383], [5.9, 2.27], [7.3, 1.82], [8.6, 1.23], [9.9, .92], [11.5, 1.01], [13.62, 1.32]];
  const FR = .002, FOOT = 1.015 * IN - FR;
  const pins = spots.map((p, i) => { const b = body(1 / K.pinM, 1 / IT, 1 / IA); b.idx = i; b.c = SPH.map(() => [0, 0, 0]); b.f = Array.from({ length: 8 }, () => [0, 0, 0]); return b; });

  const axis = b => { const q = b.quaternion; b.ax = 2 * (q.x * q.y - q.w * q.z); b.ay = 1 - 2 * (q.x * q.x + q.z * q.z); b.az = 2 * (q.y * q.z + q.w * q.x); };
  const shape = b => {                                       // 今の姿勢での玉の位置（重心から）
    for (let i = 0; i < SPH.length; i++) { const h = SPH[i][0] * IN - COG, c = b.c[i]; c[0] = b.ax * h; c[1] = b.ay * h; c[2] = b.az * h; }
    let ux, uy, uz; if (Math.abs(b.ax) < .7) { ux = 0; uy = b.az; uz = -b.ay; } else { ux = -b.az; uy = 0; uz = b.ax; }
    const n = Math.hypot(ux, uy, uz); ux /= n; uy /= n; uz /= n; const vx = b.ay * uz - b.az * uy, vy = b.az * ux - b.ax * uz, vz = b.ax * uy - b.ay * ux, h = FR - COG;
    for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, c = Math.cos(t) * FOOT, s = Math.sin(t) * FOOT, f = b.f[i]; f[0] = b.ax * h + ux * c + vx * s; f[1] = b.ay * h + uy * c + vy * s; f[2] = b.az * h + uz * c + vz * s; }
  };
  const iw = (b, x, y, z, o) => { const k = (b.ia - b.it) * (b.ax * x + b.ay * y + b.az * z); o[0] = b.it * x + k * b.ax; o[1] = b.it * y + k * b.ay; o[2] = b.it * z + k * b.az; };

  // ---- 接触 ----
  const pool = []; let nc = 0; const t3 = [0, 0, 0];
  const row = () => ({ d: [0, 0, 0], ra: [0, 0, 0], rb: [0, 0, 0], ia: [0, 0, 0], ib: [0, 0, 0], m: 0, j: 0 });
  const setRow = (r, c, dx, dy, dz) => {
    const a = c.a, b = c.b, p = c.pa, q = c.pb; r.d[0] = dx; r.d[1] = dy; r.d[2] = dz; r.j = 0;
    r.ra[0] = p[1] * dz - p[2] * dy; r.ra[1] = p[2] * dx - p[0] * dz; r.ra[2] = p[0] * dy - p[1] * dx; iw(a, r.ra[0], r.ra[1], r.ra[2], r.ia);
    let k = a.im + r.ra[0] * r.ia[0] + r.ra[1] * r.ia[1] + r.ra[2] * r.ia[2];
    if (b) { r.rb[0] = q[1] * dz - q[2] * dy; r.rb[1] = q[2] * dx - q[0] * dz; r.rb[2] = q[0] * dy - q[1] * dx; iw(b, r.rb[0], r.rb[1], r.rb[2], r.ib); k += b.im + r.rb[0] * r.ib[0] + r.rb[1] * r.ib[1] + r.rb[2] * r.ib[2]; }
    r.m = 1 / k;
  };
  const rel = (r, c) => { const v = c.a.velocity, w = c.a.angularVelocity, d = r.d; let s = v.x * d[0] + v.y * d[1] + v.z * d[2] + w.x * r.ra[0] + w.y * r.ra[1] + w.z * r.ra[2];
    if (c.b) { const V = c.b.velocity, O = c.b.angularVelocity; s -= V.x * d[0] + V.y * d[1] + V.z * d[2] + O.x * r.rb[0] + O.y * r.rb[1] + O.z * r.rb[2]; } return s; };
  const push = (r, c, j) => { const a = c.a, b = c.b, d = r.d, v = a.velocity, w = a.angularVelocity, i = j * a.im; v.x += d[0] * i; v.y += d[1] * i; v.z += d[2] * i; w.x += r.ia[0] * j; w.y += r.ia[1] * j; w.z += r.ia[2] * j;
    if (b) { const V = b.velocity, O = b.angularVelocity, k = j * b.im; V.x -= d[0] * k; V.y -= d[1] * k; V.z -= d[2] * k; O.x -= r.ib[0] * j; O.y -= r.ib[1] * j; O.z -= r.ib[2] * j; } };
  // n は b から a へ向く。depth>0 でめりこみ
  const contact = (a, b, px, py, pz, nx, ny, nz, depth, e, mu) => {
    const c = pool[nc] || (pool[nc] = { pa: [0, 0, 0], pb: [0, 0, 0], n: row(), t: row(), s: row() }); nc++;
    c.a = a; c.b = b; c.mu = mu; const A = a.position; c.pa[0] = px - A.x; c.pa[1] = py - A.y; c.pa[2] = pz - A.z; if (b) { const B = b.position; c.pb[0] = px - B.x; c.pb[1] = py - B.y; c.pb[2] = pz - B.z; }
    setRow(c.n, c, nx, ny, nz); const vn = rel(c.n, c);
    c.goal = (vn < -.25 ? -e * vn : 0) + Math.min(.6, Math.max(0, depth - .0006) * .15 / H);
    let tx, ty, tz; if (Math.abs(ny) < .8) { const l = Math.hypot(nx, nz); tx = nz / l; ty = 0; tz = -nx / l; } else { const l = Math.hypot(ny, nz); tx = 0; ty = -nz / l; tz = ny / l; }
    if (mu) { setRow(c.t, c, tx, ty, tz); setRow(c.s, c, ny * tz - nz * ty, nz * tx - nx * tz, nx * ty - ny * tx); }
    if (vn < -.5 && api.onHit && (b || a.isBall || vn < -1.2)) api.onHit(a, b, -vn);
  };
  const sphereBox = (o, cx, cy, cz, r, pinSide) => {
    for (const B of solid) {
      if (cx < B[0] - r || cx > B[1] + r || cy < B[2] - r || cy > B[3] + r || cz < B[4] - r || cz > B[5] + r) continue;
      const x = Math.max(B[0], Math.min(B[1], cx)), y = Math.max(B[2], Math.min(B[3], cy)), z = Math.max(B[4], Math.min(B[5], cz)), dx = cx - x, dy = cy - y, dz = cz - z, d = Math.hypot(dx, dy, dz);
      const k = B[6], e = k === 2 ? .08 : k === 1 ? K.eW : pinSide ? K.ePL : 0, mu = k ? (pinSide ? K.fW : .05) : pinSide ? K.fPL : 0;
      if (d > r) continue;
      if (d > 1e-6) contact(o, null, x, y, z, dx / d, dy / d, dz / d, r - d, e, mu);
      else {                                                 // 中心まで入ってしまったとき：いちばん近い面へ出す
        const s = [[cx - B[0], -1, 0, 0], [B[1] - cx, 1, 0, 0], [B[3] - cy, 0, 1, 0], [B[5] - cz, 0, 0, 1], [cz - B[4], 0, 0, -1]].sort((p, q) => p[0] - q[0])[0]; contact(o, null, cx, cy, cz, s[1], s[2], s[3], r + s[0], e, mu);
      }
    }
  };
  const wake = b => { if (!b.awake) { b.awake = true; b.still = 0; } };
  const collide = () => {
    nc = 0; const bp = ball.position;
    if (bp.y > -5) sphereBox(ball, bp.x, bp.y, bp.z, R, false);
    for (const p of pins) {
      if (!p.live) continue; const q = p.position, dx = bp.x - q.x, dy = bp.y - q.y, dz = bp.z - q.z;
      if (dx * dx + dy * dy + dz * dz < .14) {               // ボールとピン：いちばん深い所
        let best = -1e9, bi = 0; for (let i = 0; i < SPH.length; i++) { const c = p.c[i], g = SPH[i][1] * IN + R - Math.hypot(dx - c[0], dy - c[1], dz - c[2]); if (g > best) { best = g; bi = i; } }
        if (best > 0) { wake(p); const c = p.c[bi], X = q.x + c[0], Y = q.y + c[1], Z = q.z + c[2], ex = bp.x - X, ey = bp.y - Y, ez = bp.z - Z, d = Math.hypot(ex, ey, ez) || 1, r = SPH[bi][1] * IN; contact(ball, p, X + ex / d * r, Y + ey / d * r, Z + ez / d * r, ex / d, ey / d, ez / d, best, K.eBP, K.fBP); }
      }
    }
    for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) {   // ピンとピン
      const a = pins[i], b = pins[j]; if (!a.live || !b.live || (!a.awake && !b.awake)) continue;
      const p = a.position, q = b.position, dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z; if (dx * dx + dy * dy + dz * dz > .19) continue;
      let g1 = 0, a1 = -1, b1 = 0, g2 = 0, a2 = -1, b2 = 0;
      for (let m = 0; m < 9; m++) { const c = a.c[m], x = dx + c[0], y = dy + c[1], z = dz + c[2], r = SPH[m][1] * IN; for (let n = 0; n < 9; n++) { const o = b.c[n], u = x - o[0], v = y - o[1], w = z - o[2], s = r + SPH[n][1] * IN, dd = u * u + v * v + w * w; if (dd >= s * s) continue; const g = s - Math.sqrt(dd); if (g > g1) { if (Math.abs(m - a1) > 3) { g2 = g1; a2 = a1; b2 = b1; } g1 = g; a1 = m; b1 = n; } else if (g > g2 && Math.abs(m - a1) > 3) { g2 = g; a2 = m; b2 = n; } } }
      for (const [g, m, n] of [[g1, a1, b1], [g2, a2, b2]]) { if (m < 0 || !g) continue; wake(a); wake(b); const c = a.c[m], o = b.c[n], X = q.x + o[0], Y = q.y + o[1], Z = q.z + o[2], ex = p.x + c[0] - X, ey = p.y + c[1] - Y, ez = p.z + c[2] - Z, d = Math.hypot(ex, ey, ez) || 1, r = SPH[n][1] * IN; contact(a, b, X + ex / d * r, Y + ey / d * r, Z + ez / d * r, ex / d, ey / d, ez / d, g, K.ePP, K.fPP); }
    }
    for (const p of pins) { if (!p.live || !p.awake) continue; const q = p.position; for (let i = 0; i < SPH.length; i++) { const c = p.c[i]; sphereBox(p, q.x + c[0], q.y + c[1], q.z + c[2], SPH[i][1] * IN, true); } for (const f of p.f) sphereBox(p, q.x + f[0], q.y + f[1], q.z + f[2], FR, true); }
  };
  const solve = () => {
    for (let it = 0; it < 12; it++) for (let i = 0; i < nc; i++) {
      const c = pool[i], r = c.n; let j = Math.max(0, r.j + (c.goal - rel(r, c)) * r.m); push(r, c, j - r.j); r.j = j;
      if (c.mu) for (const t of [c.t, c.s]) { const lim = c.mu * r.j, k = Math.max(-lim, Math.min(lim, t.j - rel(t, c) * t.m)); push(t, c, k - t.j); t.j = k; }
    }
  };
  const move = b => {
    const p = b.position, v = b.velocity, w = b.angularVelocity, q = b.quaternion; p.x += v.x * H; p.y += v.y * H; p.z += v.z * H;
    const l = w.length(); let Lx, Ly, Lz; if (!b.isBall) { const k = (1 / b.ia - 1 / b.it) * (w.x * b.ax + w.y * b.ay + w.z * b.az); Lx = w.x / b.it + k * b.ax; Ly = w.y / b.it + k * b.ay; Lz = w.z / b.it + k * b.az; }
    if (l > 1e-6) { const s = Math.sin(l * H / 2) / l, c = Math.cos(l * H / 2), x = w.x * s, y = w.y * s, z = w.z * s, X = q.x, Y = q.y, Z = q.z, O = q.w; let a = c * X + x * O + y * Z - z * Y, d = c * Y + y * O + z * X - x * Z, e = c * Z + z * O + x * Y - y * X, f = c * O - x * X - y * Y - z * Z; const n = Math.hypot(a, d, e, f); q.set(a / n, d / n, e / n, f / n); }
    if (!b.isBall) { axis(b); iw(b, Lx, Ly, Lz, t3); w.set(t3[0], t3[1], t3[2]); shape(b); }
  };
  const fric = (v, w, z, h) => {                             // ボールのすべり摩擦（手前は油、奥はよく曲がる）
    const sx = v.x + w.z * R, sz = v.z - w.x * R, s = Math.hypot(sx, sz); if (s < 1e-4) return;
    const mu = z > OIL ? .035 : .2, dv = Math.min(mu * G * h, s * 2 / 7), ax = -sx / s * dv, az = -sz / s * dv; v.x += ax; v.z += az; w.z += 2.5 * ax / R; w.x -= 2.5 * az / R;
  };
  const step = () => {
    const bp = ball.position;
    if (Math.abs(bp.x) < W / 2 && bp.y < R + .004 && bp.y > R - .03 && bp.z > END) fric(ball.velocity, ball.angularVelocity, bp.z, H);
    ball.velocity.y -= G * H;
    for (const p of pins) if (p.live && p.awake) { p.velocity.y -= G * H; const w = p.angularVelocity; w.x *= 1 - .15 * H; w.y *= 1 - .4 * H; w.z *= 1 - .15 * H; }
    collide(); solve(); move(ball);
    for (const p of pins) if (p.live && p.awake) { move(p); const s = p.velocity.length() + p.angularVelocity.length() * .1; p.still = s < .035 ? p.still + H : 0; if (p.still > .3) { p.awake = false; p.velocity.setZero(); p.angularVelocity.setZero(); } }
  };
  const path = (x, speed, ang, curve) => {                   // 通り道の予想
    const v = { x: Math.sin(ang) * speed, z: -Math.cos(ang) * speed }, w = { x: -speed * .7 / R, z: -curve * .75 / R }, out = []; let z = 0, n = 0;
    while (z > -L && n++ < 900) { fric(v, w, z, 1 / 120); x += v.x / 120; z += v.z / 120; if (Math.abs(x) > W / 2) break; out.push([x, z]); } return out;
  };
  const reset = b => { b.velocity.setZero(); b.angularVelocity.setZero(); b.quaternion.set(0, 0, 0, 1); };
  const place = (b, x, y, z) => { reset(b); b.position.set(x, y, z); axis(b); shape(b); b.awake = false; b.still = 0; };
  const rack = list => pins.forEach((b, i) => { b.live = !list || list.includes(i); place(b, spots[i][0] + (Math.random() - .5) * .006, b.live ? COG : -9, spots[i][1] + (Math.random() - .5) * .006); });
  const standing = b => b.live && b.ay > .95 && b.position.y > COG - .02;
  const hold = (x, z) => { reset(ball); ball.position.set(x, R, z || 0); };
  // speed m/s, ang ラジアン（右が+）, curve -2..2（右が+）
  const launch = (x, speed, ang, curve) => { hold(x); ball.velocity.set(Math.sin(ang) * speed, 0, -Math.cos(ang) * speed); ball.angularVelocity.set(-speed * .7 / R, 0, -curve * .75 / R); };
  // この先どうなるかを画面の裏で計算し、最後に立っているピンの番号を返す。重くならないよう数コマに分け、途中は null
  const KS = ['position', 'velocity', 'angularVelocity', 'quaternion'], all = [ball, ...pins]; let ghost = null;
  const snap = () => all.map(b => ({ v: KS.map(k => Object.assign({}, b[k])), awake: b.awake, still: b.still }));
  const put = s => all.forEach((b, i) => { KS.forEach((k, j) => Object.assign(b[k], s[i].v[j])); b.awake = s[i].awake; b.still = s[i].still; if (!b.isBall) { axis(b); shape(b); } });
  const foresee = (fresh, budget = 200) => {
    if (fresh) ghost = { s: snap(), n: 0 };
    const real = snap(), h = api.onHit, busy = () => pins.some(p => p.live && p.awake && p.position.y > -.2); api.onHit = null; put(ghost.s);
    let k = 0; while (k++ < budget && ghost.n < 6 / H && busy()) { step(); ghost.n++; }
    const up = ghost.n >= 6 / H || !busy() ? pins.filter(standing).map(b => b.idx) : null; ghost.s = snap(); put(real); api.onHit = h; return up;
  };
  const api = root.Phys = { L, W, GW, GD, R, IN, COG, SP, END, spots, ball, pins, rack, standing, foresee, hold, launch, step, path, setBump, place, H, K, onHit: null };
  rack(); hold(0);
})(typeof window === 'undefined' ? globalThis : window);
