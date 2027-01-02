/* KIFULOGエンジン — 将棋のルール＋盤の検出＋指し手の推定（外部ライブラリなし） */
(function (root) {
'use strict';

/* ───────── 1. 将棋のルール ─────────
   盤: 81マス。index = 段*9 + 列（列0=9筋、段0=一段目）。先手は正、後手は負。
   駒: 1歩 2香 3桂 4銀 5金 6角 7飛 8玉、成駒は +8 */
const KANJI = ['', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '成香', '成桂', '成銀', '', '馬', '龍'];
const ZEN = '１２３４５６７８９', DAN = '一二三四五六七八九';
const GOLD = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0]];
const STEP = {
  1: [[-1, 0]], 3: [[-2, -1], [-2, 1]], 4: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 1]], 5: GOLD,
  8: [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]],
  9: GOLD, 10: GOLD, 11: GOLD, 12: GOLD,
  14: [[-1, 0], [1, 0], [0, -1], [0, 1]], 15: [[-1, -1], [-1, 1], [1, -1], [1, 1]]
};
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const SLIDE = { 2: [[-1, 0]], 6: DIAG, 7: ORTH, 14: DIAG, 15: ORTH };

function startPos() {
  const b = new Int8Array(81), back = [2, 3, 4, 5, 8, 5, 4, 3, 2];
  for (let c = 0; c < 9; c++) { b[c] = -back[c]; b[18 + c] = -1; b[54 + c] = 1; b[72 + c] = back[c]; }
  b[10] = -7; b[16] = -6; b[64] = 6; b[70] = 7;
  return { b, h: [new Int8Array(9), new Int8Array(9)], turn: 1 };
}
const hi = s => s > 0 ? 0 : 1;
const clone = p => ({ b: p.b.slice(), h: [p.h[0].slice(), p.h[1].slice()], turn: p.turn });
const zone = (row, s) => s > 0 ? row <= 2 : row >= 6;
const dead = (t, row, s) => { const r = s > 0 ? row : 8 - row; return ((t === 1 || t === 2) && r === 0) || (t === 3 && r <= 1); };

/* 反則（二歩・王手放置）も実戦では起きるので、行ける手はまず全部出して印だけ付ける */
function pseudo(p) {
  const out = [], s = p.turn, b = p.b;
  const add = (from, to, t) => {
    const row = to / 9 | 0, fr = from / 9 | 0;
    if (!dead(t, row, s)) out.push({ from, to, t, pro: false });
    if (t < 8 && t !== 5 && (zone(row, s) || zone(fr, s))) out.push({ from, to, t, pro: true });
  };
  for (let i = 0; i < 81; i++) {
    if (b[i] * s <= 0) continue;
    const t = b[i] * s, r = i / 9 | 0, c = i % 9;
    for (const [dr, dc] of STEP[t] || []) {
      const y = r + dr * s, x = c + dc;
      if (y >= 0 && y < 9 && x >= 0 && x < 9 && b[y * 9 + x] * s <= 0) add(i, y * 9 + x, t);
    }
    for (const [dr, dc] of SLIDE[t] || []) {
      let y = r + dr * s, x = c + dc;
      while (y >= 0 && y < 9 && x >= 0 && x < 9) {
        const q = b[y * 9 + x] * s;
        if (q > 0) break;
        add(i, y * 9 + x, t);
        if (q < 0) break;
        y += dr * s; x += dc;
      }
    }
  }
  const hand = p.h[hi(s)];
  for (let t = 1; t <= 7; t++) if (hand[t]) for (let i = 0; i < 81; i++) if (!b[i] && !dead(t, i / 9 | 0, s)) out.push({ from: -1, to: i, t, pro: false });
  return out;
}
function apply(p, m) {
  const q = clone(p), s = p.turn, cap = q.b[m.to] * -s;
  if (cap > 0 && cap !== 8) q.h[hi(s)][cap > 8 ? cap - 8 : cap]++;
  if (m.from < 0) q.h[hi(s)][m.t]--; else q.b[m.from] = 0;
  q.b[m.to] = s * (m.pro ? m.t + 8 : m.t);
  q.turn = -s;
  return q;
}
function attacked(p, sq, by) {
  const b = p.b, r = sq / 9 | 0, c = sq % 9;
  for (let i = 0; i < 81; i++) {
    const t = b[i] * by; if (t <= 0) continue;
    const y = i / 9 | 0, x = i % 9, dy = (r - y) * by, dx = c - x;
    for (const [a, d] of STEP[t] || []) if (a === dy && d === dx) return true;
    for (const [a, d] of SLIDE[t] || []) {
      let yy = y + a * by, xx = x + d;
      while (yy >= 0 && yy < 9 && xx >= 0 && xx < 9) { const k = yy * 9 + xx; if (k === sq) return true; if (b[k]) break; yy += a * by; xx += d; }
    }
  }
  return false;
}
function foul(p, m) { // '' = 反則なし
  const s = p.turn;
  if (m.from < 0 && m.t === 1) for (let r = 0; r < 9; r++) if (p.b[r * 9 + m.to % 9] === s) return '二歩';
  const q = apply(p, m), k = q.b.indexOf(8 * s);
  return k >= 0 && attacked(q, k, -s) ? '王手放置' : '';
}
const legal = p => pseudo(p).filter(m => !foul(p, m));
const same = (a, b) => a && b && a.from === b.from && a.to === b.to && a.t === b.t && a.pro === b.pro;
const sq = i => ZEN[8 - i % 9] + DAN[i / 9 | 0];
function moveName(m, prev) {
  return (prev && prev.to === m.to ? '同　' : sq(m.to)) + KANJI[m.t] + (m.pro ? '成' : '') + (m.from < 0 ? '打' : '');
}
/* 成れるのに成らなかった手は「不成」と書く（画面用） */
function moveLabel(p, m, prev) {
  const can = m.from >= 0 && !m.pro && m.t < 8 && m.t !== 5 && (zone(m.to / 9 | 0, p.turn) || zone(m.from / 9 | 0, p.turn));
  return (p.turn > 0 ? '▲' : '△') + moveName(m, prev) + (can ? '不成' : '');
}
function toKIF(moves, o = {}) {
  const d = o.date || new Date(), z = n => String(n).padStart(2, '0');
  const L = ['# KIFULOGで作成', `開始日時：${d.getFullYear()}/${z(d.getMonth() + 1)}/${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`,
    '手合割：平手', `先手：${o.sente || '先手'}`, `後手：${o.gote || '後手'}`, '手数----指手---------消費時間--'];
  const tot = [0, 0]; let last = o.t0 || 0;
  moves.forEach((m, i) => {
    const u = Math.max(0, Math.round((m.time || last) - last)); last = m.time || last; tot[i & 1] += u;
    const T = tot[i & 1], name = moveName(m, moves[i - 1]) + (m.from < 0 ? '' : `(${9 - m.from % 9}${(m.from / 9 | 0) + 1})`);
    L.push(`${String(i + 1).padStart(4)} ${name}   (${String(u / 60 | 0).padStart(2)}:${z(u % 60)}/${z(T / 3600 | 0)}:${z((T / 60 | 0) % 60)}:${z(T % 60)})`);
  });
  if (o.resign) L.push(`${String(moves.length + 1).padStart(4)} 投了`);
  return L.join('\r\n') + '\r\n';
}

/* ───────── 2. 画像の道具 ───────── */
const CELL = 32, MG = 16, RS = CELL * 9 + MG * 2; // 真上から見た盤に直した画像(320×320)

function solve(A, b) { // ガウスの消去法
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
    [A[i], A[p]] = [A[p], A[i]];[b[i], b[p]] = [b[p], b[i]];
    if (Math.abs(A[i][i]) < 1e-12) return null;
    for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; if (f) { for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } }
  }
  for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; }
  return b;
}
function homography(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  return solve(A, b);
}
const proj = (H, x, y) => { const w = H[6] * x + H[7] * y + 1; return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w]; };
const E0 = MG, E1 = MG + CELL * 9, RECT = [[E0, E0], [E1, E0], [E1, E1], [E0, E1]];

/* img = {g:輝度, w, h, ox, oy}（ox,oyは切り抜き位置） */
function toGray(d, w, h, ox = 0, oy = 0) {
  const g = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
  return { g, w, h, ox, oy };
}
function warp(img, quad) {
  const H = homography(RECT, quad); if (!H) return null;
  const { g, w, h, ox, oy } = img, out = new Float32Array(RS * RS);
  for (let y = 0; y < RS; y++) for (let x = 0; x < RS; x++) {
    let s = 0;
    for (let k = 0; k < 4; k++) {
      const X = x + (k & 1 ? .25 : -.25), Y = y + (k & 2 ? .25 : -.25), W = H[6] * X + H[7] * Y + 1;
      let u = (H[0] * X + H[1] * Y + H[2]) / W - ox, v = (H[3] * X + H[4] * Y + H[5]) / W - oy;
      u = u < 0 ? 0 : u > w - 1.01 ? w - 1.01 : u; v = v < 0 ? 0 : v > h - 1.01 ? h - 1.01 : v;
      const a = u | 0, b = v | 0, fu = u - a, fv = v - b, i = b * w + a;
      s += (g[i] * (1 - fu) + g[i + 1] * fu) * (1 - fv) + (g[i + w] * (1 - fu) + g[i + w + 1] * fu) * fv;
    }
    out[y * RS + x] = s / 4;
  }
  return out;
}

/* ───────── 3. 盤の罫線に合わせる ───────── */
function refine(img, quad, radii = [8, 5, 3]) {
  let score = 0;
  for (const rad of radii) {
    const R = warp(img, quad); if (!R) return null;
    const pts = []; let good = 0;
    for (let dir = 0; dir < 2; dir++) for (let ln = 0; ln < 10; ln++) for (let sg = 0; sg < 9; sg++) for (const t of [.2, .5, .8]) {
      const a = MG + (sg + t) * CELL, c = MG + ln * CELL;
      const at = o => { // 線に沿って3点の平均
        const q = Math.max(0, Math.min(RS - 1, Math.round(c + o))); let s = 0;
        for (let k = -1; k <= 1; k++) { const z = Math.round(a) + k; s += dir ? R[q * RS + z] : R[z * RS + q]; }
        return s / 3;
      };
      let bv = 0, bo = 0;
      for (let o = -rad; o <= rad; o++) { const e = Math.min(at(o - 3), at(o + 3)); const v = (e - at(o)) / (e + 10); if (v > bv) { bv = v; bo = o; } }
      if (bv < .035) continue;
      const m = at(bo), l = at(bo - 1), r = at(bo + 1), den = l - 2 * m + r;
      const so = den > 1e-3 ? Math.max(-.6, Math.min(.6, (l - r) / (2 * den))) : 0;
      if (Math.abs(bo) <= 1) good++;
      pts.push([dir, ln, dir ? a : c + bo + so, dir ? c + bo + so : a]);
    }
    score = good / 540;
    if (pts.length < 60) return { quad, score: 0 };
    // 観測した線上の点 → 理想の線 への射影変換を、外れ点を弱めながら解く
    let G = [1, 0, 0, 0, 1, 0, 0, 0];
    for (let it = 0; it < 6; it++) {
      const M = Array.from({ length: 8 }, () => new Float64Array(8)), v = new Float64Array(8);
      for (const [dir, ln, px, py] of pts) {
        const x = (px - MG) / CELL, y = (py - MG) / CELL, W = G[6] * x + G[7] * y + 1;
        const e = (dir ? G[3] * x + G[4] * y + G[5] : G[0] * x + G[1] * y + G[2]) / W - ln;
        const wt = 1 / (1 + (e / .04) ** 2);
        const row = dir ? [0, 0, 0, x, y, 1, -ln * x, -ln * y] : [x, y, 1, 0, 0, 0, -ln * x, -ln * y];
        for (let i = 0; i < 8; i++) { if (!row[i]) continue; v[i] += wt * row[i] * ln; for (let j = 0; j < 8; j++) M[i][j] += wt * row[i] * row[j]; }
      }
      const I = [1, 0, 0, 0, 1, 0, 0, 0];
      for (let i = 0; i < 8; i++) { M[i][i] += .05; v[i] += .05 * I[i]; }
      const g = solve(M.map(r => Array.from(r)), Array.from(v)); if (!g) break; G = g;
    }
    // 理想の四隅 → 観測座標へ戻す
    const F = homography([[0, 0], [9, 0], [9, 9], [0, 9]].map(p => proj(G, p[0], p[1])), [[0, 0], [9, 0], [9, 9], [0, 9]]);
    if (!F) return { quad, score: 0 };
    const H = homography(RECT, quad);
    const nq = [[0, 0], [9, 0], [9, 9], [0, 9]].map(p => { const q = proj(F, p[0], p[1]); return proj(H, MG + q[0] * CELL, MG + q[1] * CELL); });
    if (nq.some((p, i) => !isFinite(p[0]) || Math.hypot(p[0] - quad[i][0], p[1] - quad[i][1]) > Math.hypot(quad[0][0] - quad[2][0], quad[0][1] - quad[2][1]) * .12)) return { quad, score: 0 };
    quad = nq;
  }
  return { quad, score };
}

/* 初期配置らしさ: 並び(9/2/9枚・中央3段空き)がはっきり分かれるか。rot=1なら盤が横向き */
const START_OCC = (() => { const b = startPos().b; return [Array.from(b, v => +!!v), Array.from({ length: 81 }, (_, i) => +!!b[(i % 9) * 9 + (i / 9 | 0)])]; })();
function energy(R, cell) {
  const x0 = MG + (cell % 9) * CELL, y0 = MG + (cell / 9 | 0) * CELL; let s = 0, m = 0;
  for (let y = 7; y < 25; y++) for (let x = 7; x < 25; x++) {
    const i = (y0 + y) * RS + x0 + x; m += R[i];
    s += Math.abs(R[i + 1] - R[i - 1]) + Math.abs(R[i + RS] - R[i - RS]);
  }
  return Math.log(s / (m + 1) + .004);
}
function startCheck(R) {
  const e = Array.from({ length: 81 }, (_, i) => energy(R, i)); let best = { ok: false, sep: -9, rot: 0 };
  for (let rot = 0; rot < 2; rot++) {
    const a = [], b = []; e.forEach((v, i) => (START_OCC[rot][i] ? a : b).push(v));
    a.sort((x, y) => x - y); b.sort((x, y) => x - y);
    const sep = a[1] - b[b.length - 2]; // 1マスまでの例外は許す
    if (sep > best.sep) best = { ok: sep > .15, sep, rot };
  }
  return best;
}

/* 盤を自動でさがす: 暗い細線のかたまりのうち、罫線10×10に合うもの */
function hullQuad(px, py) {
  const D = 32, ex = [];
  for (let k = 0; k < D; k++) {
    const a = k * 2 * Math.PI / D, c = Math.cos(a), s = Math.sin(a); let m = -1e9, bi = 0;
    for (let i = 0; i < px.length; i++) { const v = px[i] * c + py[i] * s; if (v > m) { m = v; bi = i; } }
    if (!ex.some(e => Math.hypot(e[0] - px[bi], e[1] - py[bi]) < 3)) ex.push([px[bi], py[bi]]);
  }
  const n = ex.length; if (n < 4) return null; let ba = 0, bq = null;
  const ar = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  for (let i = 0; i < n; i++) for (let k = i + 2; k < n; k++) { // 対角線ごとに両側の最大三角形
    let u = 0, v = 0, uj = -1, vj = -1;
    for (let j = i + 1; j < k; j++) { const s = ar(ex[i], ex[j], ex[k]); if (s > u) { u = s; uj = j; } }
    for (let j = k + 1; j < n + i; j++) { const s = ar(ex[i], ex[j % n], ex[k]); if (s > v) { v = s; vj = j % n; } }
    if (uj >= 0 && vj >= 0 && u + v > ba) { ba = u + v; bq = [ex[i], ex[uj], ex[k], ex[vj]]; }
  }
  return bq;
}
function orderQuad(q) { // 左上から時計回り
  const cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4;
  q = q.slice().sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
  let k = 0, m = 1e9; q.forEach((p, i) => { if (p[0] + p[1] < m) { m = p[0] + p[1]; k = i; } });
  return [0, 1, 2, 3].map(i => q[(i + k) % 4]);
}
function detect(img) {
  let { g, w, h } = img, sc = 1;
  while (w > 2200) { // 4Kは半分に
    const W = w >> 1, H = h >> 1, o = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * 2 * w + x * 2; o[y * W + x] = (g[i] + g[i + 1] + g[i + w] + g[i + w + 1]) >> 2; }
    g = o; w = W; h = H; sc *= 2;
  }
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
  const minS = Math.min(w, h) * .13; let best = null;
  for (const rad of [7, 14]) for (const k of [.06, .12, .2]) {
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - rad), y1 = Math.min(h, y + rad + 1);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - rad), x1 = Math.min(w, x + rad + 1);
        const mean = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((y1 - y0) * (x1 - x0));
        if (g[y * w + x] < mean * (1 - k) - 1) m[y * w + x] = 1;
      }
    }
    const st = new Int32Array(w * h), comps = [];
    for (let i = 0; i < m.length; i++) {
      if (m[i] !== 1) continue;
      let sp = 0, n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; st[sp++] = i; m[i] = 2; const xs = [], ys = [];
      while (sp) {
        const p = st[--sp], x = p % w, y = p / w | 0; n++; xs.push(x); ys.push(y);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { // 途切れは1画素まで飛び越す
          const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
          const q = Y * w + X; if (m[q] === 1) { m[q] = 2; st[sp++] = q; }
        }
      }
      if (x1 - x0 > minS && y1 - y0 > minS && n > 200) comps.push({ xs, ys, a: (x1 - x0) * (y1 - y0) });
    }
    comps.sort((a, b) => b.a - a.a);
    for (const c of comps.slice(0, 5)) {
      const q0 = hullQuad(c.xs, c.ys); if (!q0) continue;
      const quad = orderQuad(q0.map(p => [p[0] * sc + img.ox, p[1] * sc + img.oy]));
      const r = refine(img, quad); if (!r || r.score < .4) continue;
      const s = startCheck(warp(img, r.quad)), val = r.score + (s.ok ? 1 : 0);
      if (!best || val > best.val) best = { quad: r.quad, score: r.score, start: s, val };
      if (s.ok && r.score > .6) return finish(best);
    }
  }
  return best && finish(best);
}
function finish(b) { if (b.start.rot) b.quad = [1, 2, 3, 0].map(i => b.quad[i]); return b; }

/* ───────── 4. 駒を見分ける（学習データ不要。初期配置からその場で駒の姿を覚える）───────── */
const TW = 20, TH = 24, TN = TW * TH, ROTS = [-20, -10, 0, 10, 20];
class Eyes {
  constructor(R) {
    this.ex = {}; // 種類 → 向きをそろえた見本
    const p = startPos().b;
    for (let i = 0; i < 81; i++) if (p[i]) { const t = Math.abs(p[i]); if (t !== 1 || i % 4 === 2) this.learn(R, i, t, p[i] > 0 ? 0 : 1, i); }
    const e = Array.from({ length: 81 }, (_, i) => energy(R, i)), a = e.filter((_, i) => p[i]).sort((x, y) => x - y), b = e.filter((_, i) => !p[i]).sort((x, y) => x - y);
    this.mo = a[a.length >> 1]; this.me = b[b.length >> 1]; this.lo = a[2]; this.hiE = b[b.length - 3];
    const I = this.integral(R), sds = [];
    for (let i = 0; i < 81; i++) if (p[i]) sds.push(this.sd(I, i));
    sds.sort((x, y) => x - y); this.sdRef = sds[4];
    // 同じ種類どうし・違う種類どうしの似かたを測って物差しにする
    const S = [], D = [], Z = [];
    for (let i = 0; i < 81; i++) if (p[i]) {
      const t = Math.abs(p[i]), o = p[i] > 0 ? 0 : 1; let d = -1;
      for (let u = 1; u <= 8; u++) { const n = this.match(R, I, i, u, o, i); if (u === t) S.push(n); else if (n > d) d = n; }
      D.push(d);
    }
    S.sort((x, y) => x - y); D.sort((x, y) => x - y);
    this.ms = S[S.length * .4 | 0]; this.md = Math.min(this.ms - .06, D[D.length >> 1]);
    this.sil = this.makeSil(R, p);
    for (let i = 0; i < 81; i++) if (p[i]) Z.push(this.silMatch(R, I, i, p[i] > 0 ? 0 : 1));
    Z.sort((x, y) => x - y); this.zs = Z[4];
  }
  integral(R) {
    const n = RS + 1, a = new Float64Array(n * n), b = new Float64Array(n * n);
    for (let y = 0; y < RS; y++) { let s = 0, q = 0; for (let x = 0; x < RS; x++) { const v = R[y * RS + x]; s += v; q += v * v; a[(y + 1) * n + x + 1] = a[y * n + x + 1] + s; b[(y + 1) * n + x + 1] = b[y * n + x + 1] + q; } }
    return [a, b];
  }
  box(A, x, y) { const n = RS + 1; return A[(y + TH) * n + x + TW] - A[y * n + x + TW] - A[(y + TH) * n + x] + A[y * n + x]; }
  sd(I, cell) { const x = MG + (cell % 9) * CELL + (CELL - TW) / 2, y = MG + (cell / 9 | 0) * CELL + (CELL - TH) / 2, s = this.box(I[0], x, y), q = this.box(I[1], x, y); return Math.sqrt(Math.max(0, q - s * s / TN) / TN) / (s / TN + 5); }
  tmpl(R, cx, cy, deg, flip) { // 回して切り出し、平均0・大きさ1に
    const t = new Float32Array(TN), a = deg * Math.PI / 180 + (flip ? Math.PI : 0), c = Math.cos(a), s = Math.sin(a); let m = 0;
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const dx = x - (TW - 1) / 2, dy = y - (TH - 1) / 2; let u = cx + dx * c - dy * s, v = cy + dx * s + dy * c;
      u = Math.max(0, Math.min(RS - 1.01, u)); v = Math.max(0, Math.min(RS - 1.01, v));
      const i = (v | 0) * RS + (u | 0), fu = u - (u | 0), fv = v - (v | 0);
      m += t[y * TW + x] = (R[i] * (1 - fu) + R[i + 1] * fu) * (1 - fv) + (R[i + RS] * (1 - fu) + R[i + RS + 1] * fu) * fv;
    }
    m /= TN; let q = 0; for (let i = 0; i < TN; i++) { t[i] -= m; q += t[i] * t[i]; } q = 1 / Math.sqrt(q + 1e-6); for (let i = 0; i < TN; i++) t[i] *= q;
    return t;
  }
  learn(R, cell, t, o, src, dx = 0, dy = 0) {
    const cx = MG + (cell % 9) * CELL + CELL / 2 - .5 + dx, cy = MG + (cell / 9 | 0) * CELL + CELL / 2 - .5 + dy;
    const e = { src, v: [0, 1].map(k => ROTS.map(d => this.tmpl(R, cx, cy, d, (o === 1) !== (k === 1)))) };
    const a = this.ex[t] || (this.ex[t] = []); if (a.length < 6) a.push(e);
  }
  corr(R, I, T, x, y) {
    let s = 0; for (let j = 0, k = 0; j < TH; j++) { let i = (y + j) * RS + x; for (let n = 0; n < TW; n++) s += T[k++] * R[i++]; }
    const m = this.box(I[0], x, y), v = this.box(I[1], x, y) - m * m / TN; if (v < 1) return 0;
    const rel = Math.sqrt(v / TN) / (m / TN + 5), f = this.sdRef ? Math.min(1, rel / (this.sdRef * .45)) : 1;
    return f * s / Math.sqrt(v);
  }
  search(R, I, v, cell) {
    const x0 = MG + (cell % 9) * CELL + (CELL - TW) / 2, y0 = MG + (cell / 9 | 0) * CELL + (CELL - TH) / 2; let b = -1, bx = 0, by = 0, br = 2;
    for (const r of [0, 2, 4]) for (let dy = -8; dy <= 8; dy += 2) for (let dx = -8; dx <= 8; dx += 2) { const n = this.corr(R, I, v[r], x0 + dx, y0 + dy); if (n > b) { b = n; bx = dx; by = dy; br = r; } }
    const cx = bx, cy = by, cr = br;
    for (let r = Math.max(0, cr - 1); r <= Math.min(4, cr + 1); r++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (y0 + cy + dy < 0 || x0 + cx + dx < 0 || y0 + cy + dy + TH > RS || x0 + cx + dx + TW > RS) continue; const n = this.corr(R, I, v[r], x0 + cx + dx, y0 + cy + dy); if (n > b) { b = n; bx = cx + dx; by = cy + dy; } }
    return [b, bx, by];
  }
  match(R, I, cell, t, o, skip) { let b = -1; for (const e of this.ex[t] || []) if (e.src !== skip) { const n = this.search(R, I, e.v[o], cell)[0]; if (n > b) b = n; } return b; }
  makeSil(R, p) { // 全部の駒の平均 = 五角形の形
    const v = [0, 1].map(() => ROTS.map(() => new Float32Array(TN)));
    for (let t = 1; t <= 8; t++) for (const e of this.ex[t]) for (let k = 0; k < 2; k++) for (let r = 0; r < 5; r++) for (let i = 0; i < TN; i++) v[k][r][i] += e.v[k][r][i];
    for (const a of v) for (const t of a) { let q = 0; for (const x of t) q += x * x; q = 1 / Math.sqrt(q); for (let i = 0; i < TN; i++) t[i] *= q; }
    return v;
  }
  silMatch(R, I, cell, o) { return this.search(R, I, this.sil[o], cell)[0]; }
  /* 1マスについて、空き・各駒・向きのもっともらしさ(対数)を出す。最低-8 = 「分からない/違う」 */
  read(R, I, cell, E) {
    const o = cell * 32; E.fill(-8, o, o + 32);
    const en = energy(R, cell), z = (en - this.me) / Math.max(.2, this.mo - this.me);
    E[o] = -Math.min(8, 9 * Math.max(0, z - .1) ** 2);
    if (z < .2) return;
    const s0 = this.silMatch(R, I, cell, 0), s1 = this.silMatch(R, I, cell, 1);
    for (let k = 0; k < 2; k++) {
      const s = k ? s1 : s0, other = k ? s0 : s1, u = -1.7 - Math.min(6, 20 * Math.max(0, this.zs - .16 - s)) - Math.min(3, 15 * Math.max(0, other - s));
      for (let t = 1; t < 16; t++) {
        if (t === 13) continue;
        if (this.ex[t]) { const d = Math.max(0, (this.ms - this.match(R, I, cell, t, k)) / (this.ms - this.md)); E[o + k * 16 + t] = -Math.min(8, 4 * d * d); }
        if (t > 8) E[o + k * 16 + t] = Math.max(E[o + k * 16 + t], this.ex[t] ? u - 1 : u); // まだ見たことのない成駒
      }
    }
  }
}

/* ───────── 5. 手の推定（いくつもの可能性を並行して持ち、あとの映像で絞る）───────── */
const PLY = 1.2, SKIP = 2.5;
class Tracker {
  constructor(o = {}) { this.o = Object.assign({ needStable: .45 }, o); this.reset(); }
  reset() { this.phase = 'search'; this.busy = new Uint8Array(81); this.still = new Array(81).fill(0); this.mask = null; this.lastObs = null; this.lost = false; this.fitMoves = []; this.quad = null; this.hyps = []; this.prev = null; this.stable = 0; this.acc = null; this.R = null; this.E = null; this.version = 0; this.found = null; this.manual = null; this.lastT = null; this.badSince = null; }
  /* カメラが途切れたあと: 数え途中だけ捨て、局面はそのまま続ける */
  pause() { this.prev = null; this.stable = 0; this.acc = null; this.n = 0; this.done = false; this.lastT = null; this.lastObs = null; this.badSince = null; this.okAt = null; this.still.fill(0); }
  region(W, H) { // 盤のまわりだけ切り抜けばよい
    if (!this.quad || this.lost) return [0, 0, W, H];
    const xs = this.quad.map(p => p[0]), ys = this.quad.map(p => p[1]), m = (Math.max(...xs) - Math.min(...xs)) * .08 + 4;
    const x = Math.max(0, Math.floor(Math.min(...xs) - m)), y = Math.max(0, Math.floor(Math.min(...ys) - m));
    return [x, y, Math.min(W, Math.ceil(Math.max(...xs) + m)) - x, Math.min(H, Math.ceil(Math.max(...ys) + m)) - y];
  }
  /* 1コマ渡す。返り値: 何か変わったら true */
  feed(img, t) {
    if (this.phase === 'search') return this.search(img, t);
    if (this.phase === 'end') return false;
    const R = warp(img, this.quad), dt = this.lastT == null ? 0 : Math.min(1, t - this.lastT); this.lastT = t;
    const mv = this.motion(R); this.moving = mv;
    if (this.lastObs == null) this.lastObs = t;
    for (let c = 0; c < 81; c++) this.still[c] = this.busy[c] ? 0 : this.still[c] + dt;
    if (mv) {
      this.stable = 0; this.acc = null; this.n = 0;
      // 早指しで盤全体が静止しないときは、手がかかっていないマスだけ先に読む
      if (t - this.lastObs > 1 && !this.lost && this.still.filter(s => s > .4).length > 45) return this.observe(R, t, this.still.map(s => s <= .4));
      return false;
    }
    this.stable += dt;
    if (!this.acc) { this.acc = new Float32Array(RS * RS); this.n = 0; this.done = false; this.t0 = t; }
    if (this.n < 6) { for (let i = 0; i < R.length; i++) this.acc[i] += R[i]; this.n++; }
    if (this.done || this.stable < this.o.needStable || this.n < 3) return false;
    this.done = true;
    let r = refine(img, this.quad, [4, 2]);
    let A;
    if (r && r.score > .7) this.good = Math.max(this.good || 0, r.score);
    if (!r || r.score < (this.good || .9) * .55) { // 盤が大きく動いた: 画面全体からさがし直す
      if (!this.lost) { this.lost = true; this.done = false; this.acc = null; return false; }
      this.lost = false; const f = this.relocate(img); if (f) r = f;
    } else this.lost = false;
    if (r && r.score > .45 && r.quad.some((p, i) => Math.hypot(p[0] - this.quad[i][0], p[1] - this.quad[i][1]) > .12 * this.cellPx())) { this.quad = r.quad; A = warp(img, this.quad); this.prev = null; }
    else { A = this.acc; for (let i = 0; i < A.length; i++) A[i] /= this.n; }
    this.acc = null; this.n = 99; this.lastObs = t;
    return this.observe(A, this.t0);
  }
  relocate(img) {
    const f = detect(img); if (!f || f.score < .5) return null;
    let bk = 0, bd = 1e9; // 元の向きに一番近い並びを選ぶ
    const q = f.quad, c = a => [a.reduce((s, p) => s + p[0], 0) / 4, a.reduce((s, p) => s + p[1], 0) / 4], a = c(q), b = c(this.quad);
    if (Math.abs(Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) / 9 / this.cellPx() - 1) > .3) return null;
    for (let k = 0; k < 4; k++) { let d = 0; for (let i = 0; i < 4; i++) d += Math.hypot(q[(i + k) % 4][0] - a[0] - this.quad[i][0] + b[0], q[(i + k) % 4][1] - a[1] - this.quad[i][1] + b[1]); if (d < bd) { bd = d; bk = k; } }
    return { quad: [0, 1, 2, 3].map(i => q[(i + bk) % 4]), score: f.score };
  }
  cellPx() { return Math.hypot(this.quad[0][0] - this.quad[1][0], this.quad[0][1] - this.quad[1][1]) / 9; }
  motion(R) {
    const N = 40, b = new Float32Array(N * N), k = RS / N;
    for (let y = 0; y < RS; y++) for (let x = 0; x < RS; x++) b[(y / k | 0) * N + (x / k | 0)] += R[y * RS + x];
    for (let i = 0; i < b.length; i++) b[i] /= k * k;
    const p = this.prev; this.prev = b; if (!p) return true;
    const d = new Float32Array(N * N); for (let i = 0; i < d.length; i++) d[i] = b[i] - p[i];
    const med = Float32Array.from(d).sort()[d.length >> 1]; // 照明全体の変化は無視
    let c = 0; this.busy.fill(0);
    for (let i = 0; i < d.length; i++) if (Math.abs(d[i] - med) > 5 + b[i] * .02) { c++; const x = (i % N) - 2, y = (i / N | 0) - 2; if (x >= 0 && y >= 0 && x < 36 && y < 36) this.busy[(y >> 2) * 9 + (x >> 2)] = 1; }
    return c > 2;
  }
  search(img, t) {
    if (this.manual) { const r = refine(img, this.manual) || { quad: this.manual, score: 0 }; const q = r.score > .4 ? r.quad : this.manual, s = startCheck(warp(img, q)); this.found = finish({ quad: q, score: r.score, start: s }); }
    else this.found = detect(img);
    const f = this.found;
    if (!f || !f.start.ok) { this.okAt = null; return true; }
    if (this.okAt == null) { this.okAt = t; this.okQ = f.quad; return true; }
    const move = Math.max(...f.quad.map((p, i) => Math.hypot(p[0] - this.okQ[i][0], p[1] - this.okQ[i][1])));
    if (move > Math.hypot(f.quad[0][0] - f.quad[1][0], f.quad[0][1] - f.quad[1][1]) / 9 * .3) { this.okAt = t; this.okQ = f.quad; return true; }
    if (t - this.okAt < .4) return true;
    this.begin(img, f.quad, t); return true;
  }
  begin(img, quad, t) {
    this.quad = quad; this.phase = 'play'; this.prev = null; this.tStart = t;
    const R = warp(img, quad); this.eyes = new Eyes(R); this.R = R; this.E = new Float32Array(81 * 32);
    const I = this.eyes.integral(R); for (let i = 0; i < 81; i++) this.eyes.read(R, I, i, this.E);
    // 平手は盤を180度回しても同じ形。先に動いた側を先手とするため、両方の向きで始める
    this.hyps = [0, 1].map(rot => ({ pos: startPos(), last: null, n: 0, rot, hist: 0, total: 0 })); this.version++;
  }
  img(h, cell) { return h.rot ? 80 - cell : cell; }
  fit(h, cell, p) { const c = (h.rot ? 80 - cell : cell) * 32; if (this.mask && this.mask[c >> 5]) return 0; return this.E[c + (p === 0 ? 0 : (p > 0) === !h.rot ? Math.abs(p) : Math.abs(p) + 16)] - this.top[c >> 5]; }
  full(h, pos) { let s = 0; for (let i = 0; i < 81; i++) s += this.fit(h, i, pos.b[i]); return s; }
  observe(R, t, mask) {
    const I = this.eyes.integral(R), old = this.R, ch = [];
    for (let c = 0; c < 81; c++) if (!(mask && mask[c]) && this.differs(old, R, c)) ch.push(c);
    if (!ch.length && !this.mask) return false; // 直前が「見えるマスだけ」の読みなら、全体で判定し直す
    this.mask = mask || null;
    for (const c of ch) { this.eyes.read(R, I, c, this.E); this.copyCell(old, R, c); }
    this.top = new Float32Array(81); for (let c = 0; c < 81; c++) { let m = -8; for (let k = 0; k < 32; k++) if (this.E[c * 32 + k] > m) m = this.E[c * 32 + k]; this.top[c] = m; }
    this.infer(ch, t, R, I);
    return true;
  }
  copyCell(a, b, c) { const x0 = MG + (c % 9) * CELL, y0 = MG + (c / 9 | 0) * CELL; for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) { const i = (y0 + y) * RS + x0 + x; a[i] = b[i]; } }
  differs(a, b, c) { // 明るさの違いをならしてから比べる
    const x0 = MG + (c % 9) * CELL + 4, y0 = MG + (c / 9 | 0) * CELL + 4, n = 24; let ma = 0, mb = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y0 + y) * RS + x0 + x; ma += a[i]; mb += b[i]; }
    const f = ma / mb; let s = 0;
    for (let y = 0; y < n; y += 3) for (let x = 0; x < n; x += 3) { let d = 0; for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) { const i = (y0 + y + j) * RS + x0 + x + k; d += a[i] - b[i] * f; } s += Math.abs(d) / 9; }
    return s / 64 > .022 * (ma / (n * n)) + .6;
  }
  infer(ch, t, R, I) {
    const best = this.hyps[0], pool = [], seeds = [];
    const push = h => { h.now = this.full(h, h.pos); h.total = h.hist + h.now - h.cost; pool.push(h); return h; };
    for (const h of this.hyps) seeds.push(push({ ...h, cost: h.cost || 0 }));
    // 「待った」や置き直し: 数手前にもどってやり直した可能性
    let a = best, k = 0; while (!this.mask && a && a.up && k < 3) { a = a.up; k++; seeds.push(push({ ...a, cost: (best.cost || 0) + 2.5 + k, hist: best.hist })); }
    let front = seeds.filter(h => h.now < -2);
    for (let depth = 1; depth <= 4 && front.length; depth++) {
      const next = [];
      for (const h of front) {
        const bad = new Uint8Array(81); let nb = 0; for (let i = 0; i < 81; i++) if (this.fit(h, i, h.pos.b[i]) < -1) { bad[i] = 1; nb++; }
        if (!nb) continue;
        const s = h.pos.turn;
        for (const m of pseudo(h.pos)) {
          if (!bad[m.to] && !(m.from >= 0 && bad[m.from])) continue;
          if (this.mask && this.mask[this.img(h, m.to)]) continue; // 手で隠れた行き先は当てずっぽうにしない
          let d = this.fit(h, m.to, s * (m.pro ? m.t + 8 : m.t)) - this.fit(h, m.to, h.pos.b[m.to]);
          if (m.from >= 0) d += this.fit(h, m.from, 0) - this.fit(h, m.from, h.pos.b[m.from]);
          next.push({ h, m, s: h.total + d - PLY - (depth > 1 ? SKIP + this.odd(h, m) : 0) - this.shy(h.pos, m) });
        }
      }
      next.sort((x, y) => y.s - x.s); front = [];
      for (const { h, m } of next.slice(0, depth === 1 ? 90 : 60)) {
        const f = foul(h.pos, m), pos = apply(h.pos, m);
        front.push(push({ pos, last: { ...m, time: t, foul: f, thumb: null }, up: h, n: h.n + 1, rot: h.rot, hist: h.hist, cost: h.cost + PLY + (depth > 1 ? SKIP + this.odd(h, m) : 0) + (f ? 5 : 0) + this.shy(h.pos, m) }));
      }
      front = front.filter(h => h.now < -2);
    }
    pool.sort((x, y) => y.total - x.total);
    const seen = {}, keep = [];
    for (const h of pool) { // 同じ局面は、道すじ違いを2つまで残す
      if (h.total < pool[0].total - 22 || keep.length >= 48) break;
      const key = h.rot + '|' + h.pos.turn + '|' + h.pos.b.join() + '|' + h.pos.h[0].join(); if ((seen[key] = (seen[key] || 0) + 1) > 2) continue;
      keep.push(h);
    }
    // 盤全体と合わなかった分を候補ごとに記憶する（あとで手に隠れても、否定された候補が復活しない）
    for (const h of keep) h.hist += .5 * Math.max(-16, h.now);
    this.hyps = keep; this.mark();
    const b = keep[0]; if (b.n !== best.n || !same(b.last, best.last)) this.version++;
    // 手や影でよく見えないまま決めた手には印を付ける（見え直したら外す）
    if (b.last) { const c = this.img(b, b.last.to); if (this.mask && this.mask[c]) { if (b.n !== best.n) b.last.weak = true; } else if (b.n !== best.n || ch.includes(c)) b.last.weak = this.top[c] < -2.5; }
    // 盤とぴったり合っていた最後の棋譜。片づけ中の駒の動きを棋譜に入れないために使う
    if (!this.mask && b.now > -6) this.fitMoves = this.path(b);
    // 初期配置にもどったら、その対局は終わり
    if (b.n >= 10 && (!this.mask || b.now < -16) && [0, 1].some(rot => this.full({ rot }, startPos()) > -8)) { this.phase = 'end'; this.why = 'restart'; }
    // 確信のある手なら、置かれた駒の姿を見本に加える（成駒はここで初めて覚える）
    if (b.last && b !== best && this.margin > 1.5) {
      const c = this.img(b, b.last.to), pt = b.last.t + (b.last.pro ? 8 : 0), o = (b.pos.b[b.last.to] > 0) === !b.rot ? 0 : 1;
      if (ch.includes(c) && this.fit(b, b.last.to, b.pos.b[b.last.to]) > -.5) { const [, dx, dy] = this.eyes.search(R, I, this.eyes.sil[o], c); this.eyes.learn(R, c, pt, o, -1, dx, dy); }
    }
    // 駒が大きくくずれた状態が続いたら終局とみなす
    let off = 0; for (let i = 0; i < 81; i++) if (this.E[this.img(b, i) * 32 + (b.pos.b[i] === 0 ? 0 : (b.pos.b[i] > 0) === !b.rot ? Math.abs(b.pos.b[i]) : Math.abs(b.pos.b[i]) + 16)] < -5) off++;
    this.off = off;
    if (off >= 16) { if (this.badSince == null) this.badSince = t; } else this.badSince = null;
  }
  /* 見えないうちに「打って、すぐ取られた」は、たいてい置き直しの見まちがい */
  odd(h, m) { return h.last && h.last.from < 0 && h.last.to === m.to ? 3 : 0; }
  /* 歩・角・飛を成らないのは珍しいので、見えなかったときだけ「成」を優先する程度の重み */
  shy(p, m) { return m.from >= 0 && !m.pro && (m.t === 1 || m.t === 6 || m.t === 7) && (zone(m.to / 9 | 0, p.turn) || zone(m.from / 9 | 0, p.turn)) ? .8 : 0; }
  /* 映像が止まったままでも終局判定できるよう、時刻だけで呼ぶ */
  collapsed(t) { return this.phase === 'play' && this.badSince != null && t - this.badSince > 12 && this.hyps[0].n > 0; }
  path(h) { const a = []; while (h && h.last) { a.push(h.last); h = h.up; } return a.reverse(); }
  mark() { // 各手の自信 = その手だけ違う候補との点差
    const b = this.hyps[0], pb = this.path(b); this.margin = 99; const conf = pb.map(() => 99), alt = pb.map(() => []);
    for (const h of this.hyps.slice(1)) {
      if (h.rot !== b.rot && b.n > 0) { this.margin = Math.min(this.margin, b.total - h.total); if (conf.length) conf[0] = Math.min(conf[0], b.total - h.total); continue; }
      const p = this.path(h), n = Math.max(p.length, pb.length);
      for (let i = 0; i < n; i++) if (!same(p[i], pb[i])) { const g = b.total - h.total; if (i < pb.length) { if (g < conf[i]) conf[i] = g; if (p[i] && !alt[i].some(x => same(x, p[i]))) alt[i].push(p[i]); } this.margin = Math.min(this.margin, g); break; }
    }
    pb.forEach((m, i) => { m.conf = m.conf === 100 ? 100 : conf[i]; if (alt[i].length) m.alt = alt[i]; });
  }
  moves() { return this.hyps.length ? this.path(this.hyps[0]) : []; }
  pos() { return this.hyps.length ? this.hyps[0].pos : startPos(); }
  /* 人が直した棋譜をここからの正解として引き継ぐ */
  setMoves(ms) {
    const b = this.hyps[0]; let h = { pos: startPos(), last: null, n: 0, rot: b.rot, hist: 0, total: 0, cost: 0 };
    for (const m of ms) h = { pos: apply(h.pos, m), last: { ...m, conf: 100 }, up: h, n: h.n + 1, rot: b.rot, hist: 0, total: 0, cost: 0 };
    this.hyps = [h]; this.fitMoves = this.path(h); this.version++;
  }
}

root.Kifu = { KANJI, startPos, pseudo, legal, apply, foul, same, moveName, moveLabel, toKIF, sq, homography, proj, toGray, warp, refine, detect, startCheck, Eyes, Tracker, RS, MG, CELL };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.Kifu;
