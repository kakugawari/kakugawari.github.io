/* 天井から見た対局の模擬映像（見本と精度テスト用） */
(function (root) {
'use strict';
const K = root.Kifu;
const NM = ['', '歩兵', '香車', '桂馬', '銀将', '金将', '角行', '飛車', '玉将', 'と', '杏', '圭', '全', '', '龍馬', '龍王'];
const SZ = [0, .74, .77, .8, .85, .85, .9, .9, .94];
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
class Sim {
  constructor(o) {
    this.o = Object.assign({ w: 1280, h: 720, cell: 48, seed: 1, jitter: .06, rot: 5, angle: 3, red: false, think: [1.2, 2.2], lead: 1.6, flip: false, shade: 0, font: '"Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP",serif' }, o);
    this.r = rng(this.o.seed); this.sp = {};
    this.pose = Array.from({ length: 81 }, () => this.newPose());
    this.P = [K.startPos()]; const seq = [];
    for (const [i, m] of this.o.moves.entries()) {
      const p = seq.length ? this.P[this.P.length - 1] : this.P[0];
      if ((this.o.adj || []).includes(i) && m.from >= 0) { // いったん別のマスに置いてから置き直す
        const alt = K.legal(p).filter(x => x.from === m.from && x.to !== m.to && !p.b[x.to] && !x.pro)[0];
        if (alt) { seq.push({ ...alt, quick: 1 }); this.P.push(K.apply(p, alt)); seq.push({ from: alt.to, to: m.to, t: m.t, pro: m.pro, s: p.turn, quick: 1, k: i }); this.P.push(K.apply(p, m)); continue; }
      }
      seq.push({ ...m, k: i }); this.P.push(K.apply(p, m));
    }
    this.ev = []; let t = this.o.lead;
    const poses = [this.pose.slice()];
    seq.forEach((m, i) => {
      const [a, b] = m.quick ? [.9, 1] : this.o.think; t += a + this.r() * (b - a);
      const cap = this.P[i].b[m.to] !== 0, d = .45 + this.r() * .2, e = { t, m, i, s: m.s || this.P[i].turn, cap, a: t + d, b: 0, c: 0, sx: this.r() * 2 - 1 };
      e.b = e.a + (cap ? .9 : .5) + this.r() * .3; e.c = e.b + .4 + (this.r() < (this.o.linger || 0) ? 2.5 : 0); this.ev.push(e); t = e.c;
      const p = poses[i].slice(); p[m.to] = this.newPose(); poses.push(p);
    });
    this.poses = poses; this.dur = t + 2; this.bg = null;
  }
  newPose() { const r = this.r, j = this.o.jitter; return [(r() + r() - 1) * j * 2, (r() + r() - 1) * j * 2, (r() + r() - 1) * this.o.rot, 1 + (r() - .5) * 2 * (this.o.vary || 0), (r() - .5) * 2 * (this.o.vary || 0)]; }
  mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  sprite(t) {
    if (this.sp[t]) return this.sp[t];
    const s = this.o.cell, H = s * 1.1, c = this.mk(Math.ceil(s * 1.3), Math.ceil(H * 1.3)), g = c.getContext('2d'), b = t > 8 ? t - 8 : t, ph = H * SZ[b], pw = s * SZ[b] * .98;
    g.translate(c.width / 2, c.height / 2);
    const path = () => { g.beginPath(); g.moveTo(0, -ph / 2); g.lineTo(pw * .36, -ph * .36); g.lineTo(pw / 2, ph / 2); g.lineTo(-pw / 2, ph / 2); g.lineTo(-pw * .36, -ph * .36); g.closePath(); };
    g.shadowColor = 'rgba(40,20,0,.55)'; g.shadowBlur = s * .07; g.shadowOffsetX = s * .025; g.shadowOffsetY = s * .035; path(); g.fillStyle = '#e9c98b'; g.fill(); g.shadowColor = 'transparent';
    const l = g.createLinearGradient(-pw / 2, 0, pw / 2, 0); l.addColorStop(0, '#f0d49a'); l.addColorStop(1, '#ddb870'); g.fillStyle = l; path(); g.fill(); g.strokeStyle = 'rgba(110,70,20,.6)'; g.lineWidth = s * .018; g.stroke();
    g.fillStyle = t > 8 && this.o.red ? '#b3261a' : '#1b120a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = NM[t]; if (n.length === 2) { const f = ph * .4; g.font = `900 ${f}px ${this.o.font}`; g.fillText(n[0], 0, -ph * .15); g.fillText(n[1], 0, ph * .25); } else { g.font = `900 ${ph * .6}px ${this.o.font}`; g.fillText(n, 0, ph * .08); }
    return this.sp[t] = c;
  }
  ground() {
    const { w, h, cell: s } = this.o, H = s * 1.1, c = this.mk(w, h), g = c.getContext('2d'), r = rng(9);
    g.fillStyle = '#7d7466'; g.fillRect(0, 0, w, h); // 畳・机
    g.globalAlpha = .12; for (let i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? '#000' : '#fff'; g.fillRect(0, r() * h, w, 1 + r() * 1.5); } g.globalAlpha = 1;
    g.translate(w / 2, h / 2); g.rotate(this.o.angle * Math.PI / 180);
    const W = s * 9, HH = H * 9, m = s * .32;
    g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = '#cf9f55'; g.fillRect(-W / 2 - m, -HH / 2 - m, W + 2 * m, HH + 2 * m); g.shadowColor = 'transparent';
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() < .5 ? '120,75,25' : '240,200,130'},${.05 + r() * .1})`; g.fillRect(-W / 2 - m + r() * (W + 2 * m) * .99, -HH / 2 - m, 1 + r() * 3, HH + 2 * m); }
    for (const sd of [1, -1]) { g.fillStyle = '#b98545'; g.fillRect(sd * (W / 2 + s * 1.95) - s * 1.2, sd * HH / 2 - (sd > 0 ? s * 2.6 : 0), s * 2.4, s * 2.6); } // 駒台
    g.strokeStyle = '#2a1a0a'; g.lineWidth = Math.max(1, s * .03);
    for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(-W / 2 + i * s, -HH / 2); g.lineTo(-W / 2 + i * s, HH / 2); g.moveTo(-W / 2, -HH / 2 + i * H); g.lineTo(W / 2, -HH / 2 + i * H); g.stroke(); }
    g.fillStyle = '#2a1a0a'; for (const x of [-1.5, 1.5]) for (const y of [-1.5, 1.5]) { g.beginPath(); g.arc(x * s, y * H, s * .05, 0, 7); g.fill(); }
    return c;
  }
  at(i) { const s = this.o.cell; return [(i % 9 - 4) * s, ((i / 9 | 0) - 4) * s * 1.1]; }
  stand(s, t) { const c = this.o.cell; return [s * (c * 9 / 2 + c * 1.35 + ((t - 1) % 3) * c * .6), s * (c * 1.1 * 4.5 - c * (2.1 - ((t - 1) / 3 | 0) * .8))]; }
  put(g, p, x, y, rot, sc = 1, tone = 0) { const a = this.sprite(Math.abs(p)); g.save(); g.translate(x, y); g.rotate((p < 0 ? Math.PI : 0) + rot * Math.PI / 180); g.scale(sc, 2 - sc); g.drawImage(a, -a.width / 2, -a.height / 2); if (tone) { g.fillStyle = tone > 0 ? '#fff' : '#402000'; g.globalAlpha = Math.abs(tone) * 1.8; const s = this.o.cell * .38; g.fillRect(-s, -s * .9, s * 2, s * 2.1); } g.restore(); }
  draw(g, t) {
    const { w, h, cell: s } = this.o; if (!this.bg) this.bg = this.ground();
    g.setTransform(1, 0, 0, 1, 0, 0); if (this.o.flip) g.setTransform(-1, 0, 0, -1, w, h);
    const nd = this.o.nudge; if (nd && t > nd[0]) { const k = Math.min(1, (t - nd[0]) / .3); g.translate(w / 2 + nd[1] * k, h / 2 + nd[2] * k); g.rotate(nd[3] * k * Math.PI / 180); g.translate(-w / 2, -h / 2); }
    g.drawImage(this.bg, 0, 0); g.translate(w / 2, h / 2); g.rotate(this.o.angle * Math.PI / 180);
    let n = 0; while (n < this.ev.length && t >= this.ev[n].b) n++;
    const pos = this.P[n], po = this.poses[n], e = this.ev[n], act = e && t >= e.t ? e : null, back = !act && n && t < this.ev[n - 1].c ? this.ev[n - 1] : null;
    const lifted = act && t >= act.a, capGone = lifted && act.cap && t > act.a + (act.b - act.a) * .35;
    for (const sd of [1, -1]) for (let k = 1; k <= 7; k++) for (let j = 0; j < pos.h[sd > 0 ? 0 : 1][k]; j++) { const [x, y] = this.stand(sd, k); this.put(g, sd * k, x + j * 4, y, 0); }
    for (let i = 0; i < 81; i++) { const p = pos.b[i]; if (!p || (lifted && !act.cap && act.m.from === i) || (capGone && (act.m.from === i || act.m.to === i))) continue; const [x, y] = this.at(i), q = po[i]; this.put(g, p, x + q[0] * s, y + q[1] * s, q[2], q[3], q[4]); }
    const E = act || back; if (E) {
      const src = E.m.from < 0 ? this.stand(E.s, E.m.t) : this.at(E.m.from), dst = this.at(E.m.to), home = [E.sx * s * 3, E.s * (s * 1.1 * 4.5 + s * 5)], mix = (a, b, k) => { k = Math.max(0, Math.min(1, k)); k = k * k * (3 - 2 * k); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
      let p; if (back) p = mix(dst, home, (t - E.c + .4) / .4); else if (t < E.a) p = mix(home, E.cap ? dst : src, (t - E.t) / (E.a - E.t));
      else { const k = (t - E.a) / (E.b - E.a); p = E.cap ? (k < .35 ? mix(dst, this.stand(E.s, 1), k / .35) : k < .6 ? mix(this.stand(E.s, 1), src, (k - .35) / .25) : mix(src, dst, (k - .6) / .4)) : mix(src, dst, k); }
      if (act && lifted && (!E.cap || (t - E.a) / (E.b - E.a) > .6)) this.put(g, E.s * E.m.t, p[0], p[1], 8);
      this.hand(g, p, home, E.s);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (this.o.shade) { const x = w * (.5 + .3 * Math.sin(t * .21)), l = g.createRadialGradient(x, h * .9, 10, x, h * .9, w * .45); l.addColorStop(0, `rgba(0,0,0,${this.o.shade})`); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); }
  }
  hand(g, p, home, sd) {
    const s = this.o.cell, dx = home[0] - p[0], dy = home[1] + sd * s * 3 - p[1], a = Math.atan2(dy, dx); g.save(); g.translate(p[0], p[1]); g.rotate(a); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = s * .3; g.shadowOffsetY = s * .1;
    g.fillStyle = '#d9a27c'; g.lineCap = 'round'; g.strokeStyle = '#d9a27c'; g.lineWidth = s * .3; for (const y of [-.32, 0, .3]) { g.beginPath(); g.moveTo(s * .1, y * s * .5); g.lineTo(s * 1.2, y * s * 1.3); g.stroke(); }
    g.beginPath(); g.ellipse(s * 1.7, 0, s * .85, s * .62, 0, 0, 7); g.fill(); g.lineWidth = s * .8; g.beginPath(); g.moveTo(s * 2.2, 0); g.lineTo(s * 4, 0); g.stroke(); g.strokeStyle = sd > 0 ? '#2e4468' : '#7a3a36'; g.lineWidth = s * 1.15; g.beginPath(); g.moveTo(s * 3.7, 0); g.lineTo(s * 14, 0); g.stroke(); g.restore();
  }
}
/* 横歩取り△4五角の定跡。成り・打つ手・取る手がひととおり出る */
const DEMO = ['7776', '3334', '2726', '8384', '2625', '8485', '6978', '4132', '2524', '2324', '2824', '8586', '8786', '8286', '2434', '2288+', '7988', 'P28', '3928', 'B45', '3424', 'P23', 'B77', '8688+', '7788', '2324', '8811+', '2133', 'L36'];
function parse(list) { let p = K.startPos(); return list.map(x => { const T = { P: 1, L: 2, N: 3, S: 4, G: 5, B: 6, R: 7 }, at = s => (s[1] - 1) * 9 + 9 - s[0], pro = x.endsWith('+'); const m = T[x[0]] ? { from: -1, to: at(x.slice(1, 3)), t: T[x[0]], pro: false } : { from: at(x.slice(0, 2)), to: at(x.slice(2, 4)), pro }; if (m.from >= 0) m.t = Math.abs(p.b[m.from]); if (!K.legal(p).some(q => K.same(q, m))) throw new Error('見本の手が不正: ' + x); p = K.apply(p, m); return m; }); }
function randomGame(n, seed) { // 取る・成る・打つを多めにした人工の対局
  const r = rng(seed); let p = K.startPos(); const out = [];
  while (out.length < n) { const L = K.legal(p); if (!L.length) break; const w = L.map(m => (p.b[m.to] ? 8 : 1) * (m.pro ? 6 : 1) * (m.from < 0 ? .35 : 1)); let x = r() * w.reduce((a, b) => a + b); let i = 0; while (i < w.length - 1 && (x -= w[i]) > 0) i++; out.push(L[i]); p = K.apply(p, L[i]); }
  return out;
}
root.KifuSim = { Sim, DEMO: () => parse(DEMO), randomGame, rng };
})(typeof window !== 'undefined' ? window : globalThis);

