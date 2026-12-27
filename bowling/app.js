{
const $ = i => document.getElementById(i), P = Phys, T = THREE, { L, W, GW, GD, R, IN, COG, END } = P;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- 保存 ----
// 記録は共通の殻で kakugawari:bowling に
const S = { thrown: 0, ball: 0, lv: 1, bump: false, guide: true, snd: true, best: 0, ball2: 1, ball3: 2, wear: '', got: {}, sum: {}, pt: 0, pat: 0, pat2: 0, pat3: 0 };
const store = Shell.createStore({ app: APP.id, defaults: { app: {} } });
{ const o = store.data.app; for (const k in S) if (typeof o[k] === typeof S[k] && o[k] !== null) S[k] = o[k];
  if (o.pt === undefined && o.sum) S.pt = +o.sum.k || 0; }   // 模様が無かった版の記録: 倒した本数ぶんを、はじめの点数にする
S.pt = Math.max(0, Math.floor(S.pt) || 0); for (const k of ['pat', 'pat2', 'pat3']) if (!Moyo.isOpen(S[k], S.pt)) S[k] = 0;
S.ball = clamp(S.ball | 0, 0, 5); S.ball2 = clamp(S.ball2 | 0, 0, 5); if (S.ball2 === S.ball) S.ball2 = (S.ball + 1) % 6; S.ball3 = clamp(S.ball3 | 0, 0, 5); while (S.ball3 === S.ball || S.ball3 === S.ball2) S.ball3 = (S.ball3 + 1) % 6; S.lv = clamp(S.lv | 0, 0, 2);
const save = () => { Object.assign(store.data.app, S); store.save(); };

// ---- 音 ----
let ac, noise, roll, rollF;
const audio = () => {
  if (!S.snd) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0); let b = 0;
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
      rollF = ac.createBiquadFilter(); rollF.type = 'lowpass'; rollF.frequency.value = 180;
      roll = ac.createGain(); roll.gain.value = 0; s.connect(rollF).connect(roll).connect(ac.destination); s.start();
    }
    if (ac.state !== 'running') ac.resume();
  } catch (e) { ac = null; }
};
const burst = (f, q, g, dur, type = 'bandpass', at = 0) => {
  if (!ac || !S.snd) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain();
  s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(b).connect(a).connect(ac.destination); s.start(t, Math.random()); s.stop(t + dur);
};
const tone = (f, g, dur, type = 'sine', at = 0, f2) => {
  if (!ac || !S.snd) return; const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(a).connect(ac.destination); o.start(t); o.stop(t + dur);
};
let lastClack = 0;
const clack = v => {
  const n = performance.now(); if (n - lastClack < 14) return; lastClack = n;
  const g = clamp(v / 7, .04, .55), k = rnd(.85, 1.2);
  tone(1050 * k, g * .5, .09, 'triangle', 0, 700 * k); tone(2300 * k, g * .22, .05); burst(1900 * k, 1.6, g * .9, .07);
};
const jingle = a => a.forEach((f, i) => { tone(f, .13, .32, 'triangle', i * .1); tone(f * 2, .04, .25, 'sine', i * .1); });

// ---- 描画の準備 ----
const gl = new T.WebGLRenderer({ canvas: $('gl'), antialias: true });
gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12;
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.background = new T.Color('#2a130b');
const cam = new T.PerspectiveCamera(28, 1, .1, 60);
const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
{ // 映りこみ用の小さな部屋
  const e = new T.Scene(); e.background = new T.Color('#5a3220');
  const q = (w, h, c, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(6), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  q(7, 1, '#fff1d8', 0, 5, 2); q(7, 1, '#fff1d8', 0, 5, -3); q(3, 2, '#ff9a55', -6, 1.5, 0); q(3, 2, '#4ab8b5', 6, 1.5, 0);
  const g = new T.PMREMGenerator(gl); scene.environment = g.fromScene(e, .03).texture; g.dispose();
}
scene.add(new T.HemisphereLight('#fff0d8', '#8a4a28', 1.1));
const sun = new T.DirectionalLight('#fff2dc', 2.3); sun.position.set(-1.6, 5, -L + 3.6); sun.target.position.set(0, 0, -L - .5);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -1.4, right: 1.4, top: 1.6, bottom: -1.6, near: 1, far: 10 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .01;
scene.add(sun, sun.target);

const mirror = new T.Group(); mirror.scale.y = -1; scene.add(mirror);
const add = (g, m, x, y, z, p = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const len = -END;
// レーンの板
const boards = (g, w, h, n, cols) => {
  for (let i = 0; i < n; i++) { let y = rnd(-h * .3, 0); while (y < h) { const q = rnd(h * .12, h * .35); g.fillStyle = cols[Math.random() * cols.length | 0]; g.fillRect(i * w / n, y, w / n + 1, q);
    g.globalAlpha = .1; g.fillStyle = '#6b3410'; for (let k = 0; k < 5; k++) g.fillRect((i + Math.random()) * w / n, y, 1, q); g.globalAlpha = 1; y += q; } }
  g.fillStyle = '#5a2c1026'; for (let i = 1; i < n; i++) g.fillRect(i * w / n, 0, 1, h);
};
const laneT = tex(512, 2048, (g, w, h) => {
  boards(g, w, h, 39, ['#e9b872', '#e2ad64', '#eec283', '#dca45b', '#e6b36c']);
  const y = m => h - m / len * h; g.fillStyle = '#7b2b14';
  for (let i = -3; i <= 3; i++) { const x = w / 2 + i * w / 8, yy = y(4.6 - Math.abs(i) * .35); g.beginPath(); g.moveTo(x, yy - 26); g.lineTo(x + 11, yy + 14); g.lineTo(x - 11, yy + 14); g.fill(); }
  for (const i of [-3.4, -2.8, -2.2, -1.6, 1.6, 2.2, 2.8, 3.4]) { g.beginPath(); g.ellipse(w / 2 + i * w / 8, y(2.2), 5, 9, 0, 0, 7); g.fill(); }
});
const laneM = new T.MeshStandardMaterial({ map: laneT, roughness: .32, transparent: true, opacity: .8, envMapIntensity: .35 });
const flat = (w, l, m, x, y, z) => { const o = add(new T.PlaneGeometry(w, l), m, x, y, z); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; return o; };
const gutM = new T.MeshStandardMaterial({ color: '#40281d', roughness: .5 }), capM = new T.MeshStandardMaterial({ color: '#8f3d20', roughness: .5 });
const PITCH = W + GW * 2 + .2;
for (let k = -2; k <= 2; k++) {
  const x = k * PITCH; flat(W, len, laneM, x, 0, END / 2);
  for (const s of [-1, 1]) {
    flat(GW, len, gutM, x + s * (W / 2 + GW / 2), -GD, END / 2);
    const side = add(new T.PlaneGeometry(len, GD), gutM, x + s * (W / 2 + GW), -GD / 2, END / 2); side.rotation.y = -s * Math.PI / 2;
  }
  const c = add(new T.BoxGeometry(.2, .16, len), capM, x + PITCH / 2, -.04, END / 2); c.receiveShadow = true;
  const kb = add(new T.BoxGeometry(.2, 1, 1.5), new T.MeshStandardMaterial({ color: '#12777a', roughness: .6 }), x + PITCH / 2, .4, -L - .55); kb.receiveShadow = true;
}
add(new T.BoxGeometry(.2, 1, 1.5), new T.MeshStandardMaterial({ color: '#12777a' }), -2.5 * PITCH, .4, -L - .55);
const appT = tex(1024, 1024, (g, w, h) => { boards(g, w, h, 60, ['#c98a4b', '#d09355', '#c28244', '#d59b5f']); g.fillStyle = '#7b2b14'; });
const app = flat(9, 9, new T.MeshStandardMaterial({ map: appT, roughness: .3, envMapIntensity: .4 }), 0, .001, 4.5);
flat(9, .035, new T.MeshBasicMaterial({ color: '#1c0d08' }), 0, .003, .15);
{ const d = new T.MeshBasicMaterial({ color: '#7b2b14' }); for (let i = -3; i <= 3; i++) for (const z of [.5, 3.2]) { const o = add(new T.CircleGeometry(.014, 16), d, i * W / 8, .004, z); o.rotation.x = -Math.PI / 2; } }
// ピンの奥・上の絵
add(new T.PlaneGeometry(9, 1.6), new T.MeshBasicMaterial({ color: '#160a07' }), 0, .3, END - .75);
flat(9, 1.2, new T.MeshBasicMaterial({ color: '#0e0604' }), 0, -.3, END - .5);
const maskT = tex(2048, 440, (g, w, h) => {
  g.fillStyle = '#fbe6bd'; g.fillRect(0, 0, w, h);
  const C = ['#e4572e', '#f5b52e', '#fbe6bd', '#12777a', '#7b2b14'];
  const arch = (x, r) => { for (let i = 0; i < 5; i++) { g.fillStyle = C[i]; g.beginPath(); g.arc(x, h, r - i * r * .17, Math.PI, 0); g.fill(); } };
  g.save(); g.translate(w / 2, h); for (let i = 0; i < 36; i++) { g.rotate(Math.PI / 18); g.fillStyle = i % 2 ? '#f9d58a' : '#fbe6bd'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-110, -1300); g.lineTo(110, -1300); g.fill(); } g.restore();
  for (const x of [130, 560, 1488, 1918]) arch(x, 230);
  arch(w / 2, 390);
  g.fillStyle = '#e4572e'; g.beginPath(); g.arc(w / 2, h, 128, Math.PI, 0); g.fill();
  const pin = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = '#fffaf0'; g.strokeStyle = '#7b2b14'; g.lineWidth = 5; g.beginPath(); g.moveTo(-13, 60); g.bezierCurveTo(-42, 8, -14, -12, -13, -36); g.bezierCurveTo(-26, -78, 26, -78, 13, -36); g.bezierCurveTo(14, -12, 42, 8, 13, 60); g.closePath(); g.stroke(); g.fill(); g.fillStyle = '#e4572e'; g.fillRect(-13, -36, 26, 6); g.fillRect(-14, -25, 28, 6); g.restore(); };
  pin(w / 2 - 62, h - 62, .85, -.4); pin(w / 2 + 62, h - 62, .85, .4); pin(w / 2, h - 80, 1.05, 0);
  for (const x of [345, 1703]) { g.fillStyle = '#12777a'; g.beginPath(); g.arc(x, 150, 62, 0, 7); g.fill(); g.fillStyle = '#fbe6bd'; for (const [a, b] of [[-14, -22], [14, -24], [2, 4]]) { g.beginPath(); g.arc(x + a, 150 + b, 9, 0, 7); g.fill(); } }
  g.fillStyle = '#7b2b14'; g.fillRect(0, h - 14, w, 14); g.fillRect(0, 0, w, 10);
});
const maskM = new T.MeshBasicMaterial({ map: maskT, toneMapped: false, side: T.DoubleSide });
for (const p of [scene, mirror]) add(new T.PlaneGeometry(PITCH * 5, 1.55), maskM, 0, .74 + .775, -L + .28, p);
// 天井と明かり
const ceil = add(new T.PlaneGeometry(12, 32), new T.MeshStandardMaterial({ color: '#7a3d22', roughness: .9, side: T.DoubleSide }), 0, 3, -5); ceil.rotation.x = Math.PI / 2;
add(new T.PlaneGeometry(12, 1), new T.MeshBasicMaterial({ color: '#4a2214' }), 0, 2.75, -L + .25);
{ const m = add(new T.PlaneGeometry(12, 32), new T.MeshBasicMaterial({ color: '#c07a45', side: T.DoubleSide }), 0, 3.05, -5, mirror); m.rotation.x = Math.PI / 2; }
const lampM = new T.MeshBasicMaterial({ color: '#fff0cf', toneMapped: false });
for (let z = -14; z < 4; z += 2.6) for (const p of [scene, mirror]) for (const x of [-1.9, 1.9]) add(new T.BoxGeometry(.9, .05, .22), lampM, x, 2.95, z, p);
for (const s of [-1, 1]) { const w = add(new T.PlaneGeometry(32, 3.4), new T.MeshStandardMaterial({ color: '#b5502c', roughness: .9 }), s * 4.6, 1.4, -5); w.rotation.y = -s * Math.PI / 2; }

// ピン
const PR = [[0, 1.015], [.75, 1.414], [2.25, 1.955], [3.375, 2.255], [4.5, 2.383], [5.875, 2.282], [7.25, 1.85], [8.625, 1.232], [9.375, .982], [10, .898], [10.875, .935], [11.75, 1.047], [12.625, 1.203], [13.5, 1.273]];
const curveP = new T.SplineCurve(PR.map(p => new T.Vector2(p[1], p[0]))).getPoints(60), pts = [new T.Vector2(.0001, 0), ...curveP];
for (let a = .12; a < 1.571; a += .16) pts.push(new T.Vector2(1.273 * Math.cos(a), 13.5 + 1.5 * Math.sin(a))); pts.push(new T.Vector2(.0001, 15));
const pinG = new T.LatheGeometry(pts.map(p => new T.Vector2(p.x * IN, p.y * IN - COG)), 28);
{ const p = pinG.attributes.position, uv = pinG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + COG) / (15 * IN)); }
const pinM = new T.MeshStandardMaterial({ roughness: .22, envMapIntensity: .8, map: tex(8, 512, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#d6331c'; for (const y of [9.35, 10.35]) g.fillRect(0, h - (y + .5) / 15 * h, w, .5 / 15 * h); g.fillStyle = '#d9d0bd'; g.fillRect(0, h - 5, w, 5); }) });
const pinO = P.pins.map(() => { const a = add(pinG, pinM, 0, 0, 0), b = add(pinG, pinM, 0, 0, 0, mirror); a.castShadow = a.receiveShadow = true; return [a, b]; });
{ // となりのレーンのピン（動かない）
  const m4 = new T.Matrix4();
  for (const p of [scene, mirror]) { const im = new T.InstancedMesh(pinG, pinM, 40); let n = 0; for (const k of [-2, -1, 1, 2]) for (const s of P.spots) im.setMatrixAt(n++, m4.makeTranslation(k * PITCH + s[0], COG, s[1])); im.frustumCulled = false; p.add(im); }
}
// ボール
const BC = [['#d8321c', '#ff8a4a'], ['#0d6f8c', '#5fd0d2'], ['#6a2a8c', '#d77be0'], ['#187a3c', '#9bd34a'], ['#e39a10', '#fff0a0'], ['#1c1c26', '#8f97b8']];
const ballT = BC.map(([a, b]) => tex(512, 256, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.strokeStyle = b; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { let x = rnd(0, w), y = rnd(0, h), d = rnd(0, 7); g.globalAlpha = rnd(.12, .5); g.lineWidth = rnd(2, 13); for (const o of [-w, 0, w]) { let X = x + o, Y = y, D = d; g.beginPath(); g.moveTo(X, Y); for (let k = 0; k < 9; k++) { D += Math.sin(k * 1.7 + i) * .6; X += Math.cos(D) * 16; Y += Math.sin(D) * 9; g.lineTo(X, Y); } g.stroke(); } }
  g.globalAlpha = 1; g.fillStyle = '#120806'; for (const [x, y] of [[122, 100], [139, 100], [130, 128]]) { g.beginPath(); g.ellipse(x, y, 5.5, 5.5, 0, 0, 7); g.fill(); }
}));
// 色 c・模様 p のボールの絵。使うときに描き、新しい 8 枚だけ持っておく (iPhone のメモリをためこまない)
const patT = new Map(), ballTex = (c, p) => {
  if (!p) return ballT[c]; const k = c + '-' + p; let t = patT.get(k); if (t) patT.delete(k); else t = tex(1024, 512, (g, w, h) => Moyo.draw(g, w, h, p, ...BC[c])); patT.set(k, t);
  if (patT.size > 8) { const [q, o] = patT.entries().next().value; patT.delete(q); o.dispose(); } return t;
};
const patPic = {}, pic = (c, p) => patPic[c + '-' + p] || (patPic[c + '-' + p] = Moyo.ball(p ? Moyo.sheet(p, ...BC[c]) : ballT[c].image, 132).toDataURL());
const ballM = new T.MeshStandardMaterial({ map: ballTex(S.ball, S.pat), roughness: .12, envMapIntensity: 1.2 });
const ballG = new T.SphereGeometry(R, 48, 32), ballO = [add(ballG, ballM, 0, R, 0), add(ballG, ballM, 0, R, 0, mirror)]; ballO[0].castShadow = true;
const blob = flat(R * 3.2, R * 3.2, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, '#200a04cc'); r.addColorStop(.5, '#200a0466'); r.addColorStop(1, '#200a0400'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }) }), 0, .004, 0); blob.renderOrder = 3;
// 通り道・バンパー・そうじの棒
const DOTS = 26, dots = new T.InstancedMesh(new T.CircleGeometry(.022, 14), new T.MeshBasicMaterial({ color: '#fffbe8', transparent: true, opacity: .9, depthWrite: false, toneMapped: false }), DOTS); dots.frustumCulled = false; dots.renderOrder = 4; scene.add(dots);
const bumpO = [-1, 1].map(s => add(new T.CylinderGeometry(.035, .035, L - .1, 12), new T.MeshStandardMaterial({ color: '#f5b52e', roughness: .4 }), s * (W / 2 + .035), .1, -L / 2)); bumpO.forEach(b => b.rotation.x = Math.PI / 2);
const bar = add(new T.BoxGeometry(W + GW * 2 - .02, .3, .05), new T.MeshStandardMaterial({ color: '#f5b52e', roughness: .5 }), 0, 1.2, -L + .2); bar.castShadow = true;

// 虹のしっぽと、レーンのふちを走る光
const TRN = 16, trail = new T.InstancedMesh(new T.CircleGeometry(R * .8, 20), new T.MeshBasicMaterial({ transparent: true, opacity: .3, depthWrite: false, toneMapped: false }), TRN); trail.frustumCulled = false; trail.renderOrder = 2; scene.add(trail);
const LED = 34, led = new T.InstancedMesh(new T.BoxGeometry(.05, .035, .17), new T.MeshBasicMaterial({ toneMapped: false }), LED * 2); led.frustumCulled = false; scene.add(led);
const hist = [], col = new T.Color(); { const m = new T.Matrix4(); for (let i = 0; i < LED; i++) for (const s of [0, 1]) led.setMatrixAt(i * 2 + s, m.makeTranslation((s ? 1 : -1) * (W / 2 + GW + .035), .06, -.3 - i * (L - .6) / LED)); }

// ---- 画面の大きさ ----
const fx = $('fx'), f2 = fx.getContext('2d'); let vw = 1, vh = 1;
const size = () => { const w = document.body.clientWidth, h = document.body.clientHeight; if (w < 1 || h < 1) return; vw = w; vh = h; gl.setSize(vw, vh, false); fx.width = vw; fx.height = vh; cam.aspect = vw / vh; const t = Math.min(.3, .118 / Math.min(cam.aspect, 1)); cam.fov = 2 * Math.atan(Math.max(t, .17)) * 180 / Math.PI; cam.updateProjectionMatrix(); };
addEventListener('resize', size); size();

// ---- 点数 ----
const done = (f, i) => i < 9 ? f[0] === 10 || f.length === 2 : f.length === 3 || (f.length === 2 && f[0] + f[1] < 10);
const totals = fr => {
  const all = [], at = []; fr.forEach(f => { at.push(all.length); all.push(...f); });
  let s = 0, ok = true;
  return fr.map((f, i) => {
    if (!ok || !f.length) { ok = false; return null; }
    const a = at[i], need = i === 9 ? f.length : f[0] === 10 || f[0] + f[1] === 10 ? 3 : 2;
    if ((i === 9 && !done(f, 9)) || all.length < a + need) { ok = false; return null; }
    for (let k = 0; k < need; k++) s += all[a + k]; return s;
  });
};
const cur = p => { const t = totals(p.f); let s = 0; p.f.forEach((f, i) => { s = t[i] !== null ? t[i] : s + f.reduce((a, b) => a + b, 0); }); return s; };   // まだ決まらないフレームは倒した本数だけ足す
const STR = '<svg viewBox="0 0 12 12" role="img" aria-label="ストライク"><path d="M0 0L6 6L0 12ZM12 0L6 6L12 12Z" fill="#e4572e"/></svg>', SPA = '<svg viewBox="0 0 12 12" role="img" aria-label="スペア"><path d="M12 0V12H0Z" fill="#12777a"/></svg>';
const marks = (f, i) => {
  const o = []; let left = 10, n = 0;
  f.forEach(v => { if (n === 0 && v === 10) { o.push(STR); return; } if (n === 1 && v === left) { o.push(SPA); left = 10; n = 0; return; } o.push(v || (n ? '−' : 'G')); if (n === 0) { left = 10 - v; n = 1; } else { left = 10; n = 0; } });
  if (i < 9 && f[0] === 10) o.unshift(''); const c = i < 9 ? 2 : 3; while (o.length < c) o.push(''); return o;
};

// ---- ゲーム ----
const G = { st: 'title', pl: [], c: 0, fr: 0, mode: '1', t: 0, x: 0, curve: 0, before: 10, hit: false };
let gen = 0; const later = (f, ms) => { const g = gen; setTimeout(() => g === gen && f(), ms); };
const LV = ['よわい', 'ふつう', 'つよい'];
const me = () => G.pl[G.c], frame = () => me().f[G.fr];
const left = () => P.pins.filter(b => b.live).map(b => b.idx);
const multi = () => G.mode === '2' || G.mode === '3';
const hud = () => {
  $('sheets').className = G.pl.length > 2 && G.st !== 'end' ? 'tri' : '';
  $('sheets').innerHTML = G.pl.map((p, k) => { const t = totals(p.f); return `<div class="sheet ${k === G.c ? 'on' : ''}"><div class="who"><span><i class="dot" style="background:${BC[p.b ?? 0][0]}"></i>${p.n}${k === 0 && S.wear && !multi() ? `<em>${wearName()}</em>` : ''}</span><span>${G.st === 'end' ? '合計' : 'いま'} <b class="num">${cur(p)}</b>点</span></div><div class="fr">${p.f.map((f, i) => `<div class="${k === G.c && i === G.fr ? 'now' : ''}"><div class="mk">${marks(f, i).map(m => `<span>${m}</span>`).join('')}</div><div class="cum">${t[i] ?? ''}</div></div>`).join('')}</div></div>`; }).join('');
  const l = G.st === 'judge' ? P.pins.filter(P.standing).map(b => b.idx) : left(); $('left').innerHTML = `<svg viewBox="0 0 52 42">${P.spots.map((s, i) => { const r = i < 1 ? 0 : i < 3 ? 1 : i < 6 ? 2 : 3; return `<circle cx="${26 + s[0] / P.SP * 13}" cy="${37 - r * 10.5}" r="4" fill="${l.includes(i) ? '#fff' : '#ffffff2e'}"/>`; }).join('')}</svg><span>${G.fr + 1} / 10回目<b>${G.st === 'judge' || G.st === 'end' ? `のこり${l.length}本` : `${frame().length + 1}投目`}</b>${G.st === 'judge' ? `時速 ${KM()}km` : G.st === 'end' ? '' : `のこり${l.length}本`}</span>`;
};
const call = (t, s = '') => { const c = $('call'); c.classList.remove('show'); c.innerHTML = t + (s ? `<small>${s}</small>` : ''); void c.offsetWidth; c.classList.add('show'); };
const hint = t => $('hint').textContent = t;
const start = m => {
  gen++; audio(); G.mode = m; G.c = G.fr = 0; const F = () => Array.from({ length: 10 }, () => []);
  const A = { f: F(), b: S.ball, q: S.pat, g: 0, nine: 0 };
  G.pl = m === '1' ? [{ n: 'あなた', ...A }] : m === '2' || m === '3' ? [S.ball, S.ball2, S.ball3].slice(0, +m).map((b, i) => ({ n: `プレイヤー${i + 1}`, f: F(), b, q: S[PK[i]], g: 0, nine: 0 })) : [{ n: 'あなた', ...A }, { n: `コンピュータ（${LV[S.lv]}）`, f: F(), b: (S.ball + 1) % 6, cpu: S.lv + 1 }];
  G.bump = S.bump; G.news = []; stopShow();
  $('title').hidden = $('end').hidden = $('menu').hidden = $('duo').hidden = true; $('hud').hidden = false; P.rack(); setCurve(0); aim();
};
const aim = () => {
  G.st = 'aim'; ballM.map = ballTex(me().b ?? 0, me().q || 0); G.x = clamp(G.x, -.4, .4); if (me().cpu) G.x = 0; P.hold(G.x); G.pull = 0; bar.position.y = 1.2; hud();
  $('foot').classList.toggle('off', !!me().cpu); hint(S.thrown < 6 ? 'よこに動かして、上にシュッ！' : '上にシュッ！'); $('hand').hidden = !!me().cpu || S.thrown >= 3; $('cnt').hidden = true; hist.length = 0;
  if (me().cpu) { hint(''); later(cpu, 900); } else if (G.mode !== '1' && !frame().length) call(me().n.replace('あなた', 'あなたの番'), multi() ? 'の番' : '');
};
const cpu = () => {
  const l = left(), sp = rnd(7, 8.4), side = Math.random() < .5 ? 1 : -1; let x;
  if (l.length > 6) x = side * .06; else { const f = Math.min(...l), row = l.filter(i => Math.abs(P.spots[i][1] - P.spots[f][1]) < .4); x = P.spots[f][0] + (row.length > 1 ? .05 * Math.sign(P.spots[row[1]][0] - P.spots[f][0]) : 0); }
  const err = [.8, .38, .12][me().cpu - 1], tx = clamp(x, -.46, .46), from = clamp(tx * .5, -.35, .35), a = Math.atan((tx - from + (Math.random() + Math.random() - 1) * err) / L);
  const t0 = performance.now(), x0 = G.x, g = gen; const go = () => { if (g !== gen) return; const k = clamp((performance.now() - t0) / 700, 0, 1); G.x = x0 + (from - x0) * k * k * (3 - 2 * k); if (k < 1) requestAnimationFrame(go); else later(() => shoot(sp, a, 0), 250); }; go();
};
const shoot = (sp, a, c) => {
  if (G.st !== 'aim') return; G.st = 'roll'; G.t = 0; G.calm = 0; G.hit = false; G.gut = false; $('hand').hidden = true; if (!me().cpu) { S.thrown++; save(); } G.dn = 0; hist.length = 0; G.set = left(); G.before = G.set.length; G.sp = sp; G.cv = c; G.final = null; G.look = false; if (S.bump) G.bump = true;
  P.launch(G.x, sp, a, c); $('foot').classList.add('off'); burst(130, .8, .5, .22, 'lowpass'); tone(85, .35, .2, 'sine', 0, 50);
};
const KM = () => Math.round(G.sp * 3.6), CHAIN = ['', '', 'ダブル！', 'ターキー！', '4回連続！', '5回連続！'];
const split = l => { if (l.includes(0) || l.length < 2) return false; const x = l.map(i => P.spots[i][0]).sort((a, b) => a - b); return x.some((v, i) => i && v - x[i - 1] > P.SP * 1.05); };
const judge = () => {
  G.st = 'judge'; const stand = G.final, down = G.before - stand.length, p = me(), f = frame();
  const first = G.before === 10 && (!f.length || (G.fr === 9 && (f[f.length - 1] === 10 || (f.length === 2 && f[0] + f[1] === 10))));   // 0本のあとの10本はスペア
  f.push(down); const km = `時速 ${KM()}km`, all = !stand.length; let n = 0, wait = 450;
  if (all && first) {
    const st = p.f.flatMap((q, i) => i < 9 ? [q[0]] : q); for (let i = G.fr + (G.fr === 9 ? f.length - 1 : 0); i >= 0 && st[i] === 10; i--) n++;
    if (p.cpu) { call('ストライク！', CHAIN[n] || km); confetti(40); jingle([523, 659, 784]); wait = 1200; } else { show(n, km); wait = calm ? 1500 : 1900 + Math.min(n - 1, 3) * 250; }
  } else if (all) { if (p.cpu) { call('スペア！', '2投で10本'); confetti(30); wait = 900; } else { call('スペア！', '2投で10本たおした！'); confetti(45); jingle([587, 740, 880, 1175]); wait = 1000; } }
  else { const more = !done(f, G.fr) && !p.cpu, k = stand.length, tail = more ? `のこり${k}本。もう1回！` : f.length === 2 && G.fr < 9 ? `2投で${f[0] + f[1]}本` : '';
    if (!down) call(G.gut ? 'ガーター…' : '0本…', G.gut ? 'みぞに落ちた！' + (more ? 'もう1回！' : '') : tail);
    else { call(k === 1 && first ? 'おしい！' : `${down}本！`, first && split(stand) ? 'スプリット！はなれて残った' : k === 1 && first ? `9本！${tail}` : tail); jingle([523, 659, 784].slice(0, down > 6 ? 3 : 2)); } }
  $('cnt').hidden = true;
  hud(); const over = done(f, G.fr); G.keep = over || all ? null : stand;
  if (!p.cpu) award(p, { strike: all && first, spare: all && !first, n, split: all && !first && split(G.set), set: G.set, km: KM(), curve: G.cv, down, first });
  let go = false; const g = gen; G.skip = () => { if (go || g !== gen) return; go = true; G.skip = null; stopShow(); sweep(over || all, over); }; later(() => G.skip && !go && G.skip(), wait);
};
const sweep = (full, over) => {
  G.st = 'sweep'; G.t = 0; P.pins.forEach(b => { if (G.keep && G.keep.includes(b.idx)) { b.quaternion.set(0, 0, 0, 1); b.position.y = COG; } }); G.full = full; G.over = over;
  G.from = P.pins.map(b => { const s = G.keep && G.keep.includes(b.idx); return { s, x: b.position.x, y: b.position.y, z: b.position.z, live: b.live }; });
  burst(300, .7, .12, .7, 'lowpass');
};
const endSweep = () => {
  if (G.full) P.rack(); else { const k = G.from; P.rack(G.keep); P.pins.forEach((b, i) => { if (b.live) P.place(b, k[i].x, COG, k[i].z); }); }
  if (G.over) { if (++G.c >= G.pl.length) { G.c = 0; G.fr++; } G.x = 0; }
  if (G.fr > 9) finish(); else aim();
};
const finish = () => {
  G.st = 'end'; G.fr = 9; $('foot').classList.add('off'); hud(); const s = G.pl.map(cur), hu = G.pl[0].cpu ? 0 : s[0];
  let t = 'おつかれさま！'; const top = Math.max(...s), win = G.pl.filter((p, i) => s[i] === top); if (s.length > 1) t = win.length > 1 ? 'ひきわけ！' : `${win[0].n.replace(/（.*/, '')}の勝ち！`;
  const nb = !multi() && !S.bump && hu > S.best; if (nb) { S.best = hu; save(); }
  award(G.pl[0], { end: s[0], win: G.pl[1] && G.pl[1].cpu && s[0] > s[1] ? S.lv + 1 : 0, duo: G.mode === '2', trio: G.mode === '3', tie: win.length > 1 }); if (multi()) G.pl.slice(1).forEach((p, i) => award(p, { end: s[i + 1] }));
  { // 点数をためる (人が投げたぶんだけ。へることはない)
    const was = S.pt, add = G.pl.reduce((a, p, i) => a + (p.cpu ? 0 : s[i]), 0), now = S.pt = was + add, got = Moyo.gained(was, now), m = got[got.length - 1]; save();
    $('gain').innerHTML = `${m ? `<img src="${pic(G.pl[0].b, Moyo.LIST.indexOf(m))}" alt="">` : ''}<span>${m ? `<b>新しい模様${got.map(q => `<i>「${q.n}」</i>`).join('')}</b>` : ''}<span class="gl">ためた点数 <b class="num">${now.toLocaleString()}</b>（+${add}）</span>${meter(now)}</span><em>›</em>`; $('gain').classList.toggle('new', !!m); }
  $('news').innerHTML = G.news.map(t => `<span class="r${t.r}">${STAR}${t.n}</span>`).join(''); $('news').hidden = !G.news.length;
  $('endT').textContent = t; $('tot').textContent = s.join(' − '); $('tot').hidden = s.length > 2; $('rank').hidden = s.length < 3; $('rank').innerHTML = G.pl.map((p, i) => ({ p, v: s[i], r: 1 + s.filter(q => q > s[i]).length })).sort((a, b) => a.r - b.r).map(o => `<div class="${o.r === 1 ? 'top' : ''}"><small>${o.r}位</small><i class="dot" style="background:${BC[o.p.b][0]}"></i>${o.p.n}<b class="num">${o.v}</b></div>`).join(''); const k = G.pl[0].f.flat().filter(v => v === 10).length;
  $('endS').textContent = multi() ? '' : nb ? '自己ベスト！' : S.best ? `自己ベスト ${S.best}点` : ''; $('end').hidden = false; confetti(120); jingle([523, 659, 784, 659, 784, 1047]);
};
const title = () => { gen++; stopShow(); $('duo').hidden = $('moyo').hidden = $('book').hidden = true; G.st = 'title'; $('title').hidden = false; $('hud').hidden = $('end').hidden = $('menu').hidden = true; $('foot').classList.add('off'); $('call').classList.remove('show'); P.rack(); P.hold(.28, -L + 1.2); demo = 3; hist.length = 0; $('how').hidden = $('hand').hidden = $('cnt').hidden = true; bar.position.y = 1.2; ui(); };

// ---- 称号 ----
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.500l6.6-.9z" fill="currentColor"/></svg>';
const RK = ['どう', 'ぎん', 'きん'];
const over = v => (p, e) => e.end >= v && !G.bump;
const TT = [   // [id, 名前, 取り方, ランク, 条件]
  ['g1', 'レーンデビュー', '1ゲームをさいごまで投げる', 0, (p, e) => e.end !== undefined],
  ['s1', 'はじめの一発', 'ストライクを出す', 0, (p, e) => e.strike],
  ['sp1', 'あとしまつ上手', 'スペアを取る', 0, (p, e) => e.spare],
  ['p80', 'ころがし見習い', '80点以上', 0, over(80)],
  ['p100', '三けたボウラー', '100点以上', 0, over(100)],
  ['p130', 'レーンの常連', '130点以上', 1, over(130)],
  ['p160', '町内のエース', '160点以上', 1, over(160)],
  ['p180', 'ボウリング名人', '180点以上', 2, over(180)],
  ['p200', 'レーンの王さま', '200点以上', 2, over(200)],
  ['p250', '生きる伝説', '250点以上', 2, over(250)],
  ['p300', 'パーフェクト神', '300点を出す', 2, over(300)],
  ['s2', 'ふたつ星', '2回つづけてストライク', 0, (p, e) => e.n >= 2],
  ['s3', 'ターキーハンター', '3回つづけてストライク', 1, (p, e) => e.n >= 3],
  ['s5', 'ストライクの嵐', '5回つづけてストライク', 2, (p, e) => e.n >= 5],
  ['sp4', 'ひろいもの名人', '1ゲームでスペアを4回', 1, (p, e) => p.f.filter((f, i) => f[0] < 10 && f[0] + f[1] === 10).length >= 4],
  ['spl', 'スプリットくずし', 'スプリットからスペア', 1, (p, e) => e.split],
  ['710', '両はしの奇跡', 'いちばん奥の両はし2本を1投でたおす', 2, (p, e) => e.spare && e.set.length === 2 && e.set.includes(6) && e.set.includes(9)],
  ['cv', 'まがり球の使い手', 'いちばん大きいカーブでストライク', 1, (p, e) => e.strike && Math.abs(e.curve) === 2],
  ['fast', '弾丸ボール', '時速34km以上でストライク', 1, (p, e) => e.strike && e.km >= 34],
  ['slow', 'のんびりストライク', '時速22km以下でストライク', 1, (p, e) => e.strike && e.km <= 22],
  ['zero', 'どんでん返し', '1投目0本からスペア', 2, (p, e) => e.spare && e.set.length === 10],
  ['nine', 'あと1本の人', '1ゲームで1投目9本を4回', 0, (p, e) => p.nine >= 4],
  ['gut', 'みぞのぬし', '1ゲームでガーター3回', 0, (p, e) => p.g >= 3],
  ['cln', 'まっすぐ一すじ', 'ガーター0回で1ゲーム', 0, (p, e) => e.end !== undefined && !p.g && !G.bump],
  ['cls', 'すきなし', '全フレームでストライクかスペア', 2, (p, e) => e.end !== undefined && p.f.every(f => f[0] === 10 || f[0] + f[1] === 10)],
  ['end3', '有終の美', '10フレームでストライク3回', 2, (p, e) => p.f[9].length === 3 && p.f[9].every(v => v === 10)],
  ['w1', 'はじめての勝ち星', 'コンピュータに勝つ', 0, (p, e) => e.win > 0],
  ['w3', 'マシンごろし', '「つよい」コンピュータに勝つ', 2, (p, e) => e.win === 3],
  ['duo', 'なかよしボウラー', '2人で1ゲーム遊ぶ', 0, (p, e) => e.duo],
  ['trio', '三つどもえ', '3人で1ゲーム遊ぶ', 0, (p, e) => e.trio],
  ['tie', 'いい勝負', '同じ点数でひきわけ', 2, (p, e) => e.tie],
  ['g10', 'かよいづめ', '10ゲーム遊ぶ', 1, () => S.sum.g >= 10],
  ['s50', 'ストライク職人', 'ストライクを合計50回', 1, () => S.sum.s >= 50],
  ['k1000', '千本だおし', 'ピンを合計1000本たおす', 1, () => S.sum.k >= 1000],
].map(([id, n, how, r, ok]) => ({ id, n, how, r, ok }));
const wearName = () => (TT.find(t => t.id === S.wear && S.got[t.id]) || { n: '' }).n;
const award = (p, e) => {
  const u = S.sum; for (const k of ['g', 's', 'k']) u[k] = +u[k] || 0;
  if (e.end !== undefined) { if (p === G.pl[0]) u.g++; } else { u.k += e.down; if (e.strike) u.s++; if (G.gut) p.g = (p.g || 0) + 1; if (e.first && e.down === 9) p.nine = (p.nine || 0) + 1; }
  for (const t of TT) if (!S.got[t.id] && t.ok(p, e)) { S.got[t.id] = 1; G.news.push(t); if (!S.wear) S.wear = t.id; if (e.end === undefined) toast.push(t); }
  save(); nextToast();
};
const toast = []; let toasting = false;
const nextToast = () => {
  if (toasting || !toast.length) return; toasting = true; const t = toast.shift(), o = $('toast'); o.className = 'r' + t.r; o.innerHTML = `${STAR}<span>称号ゲット！<b>${t.n}</b></span>`; void o.offsetWidth; o.classList.add('in');
  tone(1319, .12, .3, 'triangle', .1); tone(1760, .12, .5, 'triangle', .2); setTimeout(() => { o.classList.remove('in'); setTimeout(() => { toasting = false; nextToast(); }, 300); }, 2400);
};
const book = () => {
  const n = TT.filter(t => S.got[t.id]).length; $('bookN').textContent = `${n} / ${TT.length}`;
  $('list').innerHTML = TT.map(t => S.got[t.id] ? `<button class="tt r${t.r}" data-w="${t.id}" aria-pressed="${S.wear === t.id}">${STAR}<span><b>${t.n}</b>${t.how}</span></button>` : `<div class="tt no">${STAR}<span><b>？？？</b>${t.how}</span></div>`).join('');
};

// ---- ストライクのショー ----
let showT = 0, showN = 0;
const cheer = d => { if (!ac || !S.snd) return; for (const [f, g] of [[900, .16], [1700, .1], [2600, .05]]) { const t = ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f * .8, t); b.frequency.linearRampToValueAtTime(f * 1.15, t + .5); b.Q.value = 1.2; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + .25); a.gain.setValueAtTime(g, t + d * .5); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(a).connect(ac.destination); s.start(t); s.stop(t + d); } for (let i = 0; i < 34; i++) burst(rnd(1100, 2300), 2, rnd(.04, .12), .04, 'bandpass', .2 + Math.random() * d * .8); };
const show = (n, km) => {
  const o = $('show'), sp = !n; $('call').classList.remove('show'); o.className = sp ? 'sp' : 'n' + Math.min(n, 4);
  $('word').innerHTML = [...(sp ? 'スペア！' : 'ストライク！')].map((c, i) => `<i style="--i:${i}">${c}</i>`).join(''); $('sub').textContent = n > 1 ? (CHAIN[n] || `${n}回連続！`) : km; $('sub').classList.toggle('chain', n > 1);
  o.hidden = false; void o.offsetWidth; o.classList.add('on'); fx.style.zIndex = 3; showT = sp ? 1.3 : 2.4; showN = n; G.shake = n > 1 ? .9 : .5;
  if (n > 1) $('sub').animate && !calm && $('sub').animate([{ transform: 'scale(0)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 420, delay: 550, fill: 'backwards', easing: 'ease-out' });
  if (sp) { confetti(120); jingle([587, 740, 880, 1175, 1480]); cheer(1.3); return; }
  confetti(n > 1 ? 80 : 60); popper(n); tone(65, .5, .5, 'sine', 0, 38); burst(5200, .6, .3, .9, 'highpass');
  jingle([523, 659, 784, 1047, 1319, 1568]); [523, 659, 784, 1047].forEach(f => tone(f, .1, 1.1, 'sawtooth', .62)); if (n > 1) [587, 740, 880, 1175].forEach(f => tone(f, .1, 1.1, 'sawtooth', .95)); cheer(2.2);
  try { navigator.vibrate && navigator.vibrate([40, 40, 90]); } catch (e) {}
};
const stopShow = () => { showT = 0; fx.style.zIndex = ''; $('show').hidden = true; $('show').classList.remove('on'); maskM.color.set('#fff'); lampM.color.set('#fff0cf'); };

// ピンの音とゆれ
P.onHit = (a, b, v) => {
  if (G.st !== 'roll' && G.st !== 'judge') return;
  if (a === P.ball && b && !G.hit) { G.hit = true; if (G.before > 5 && !calm) G.shake = .8; burst(220, .7, .9, .25, 'lowpass'); try { navigator.vibrate && navigator.vibrate(25); } catch (x) {} }
  if (a === P.ball && b && v > 2 && !calm) spark(b, v);
  if (a !== P.ball || b) clack(v); else if (v > 1) burst(150, .8, .3, .15, 'lowpass');
};

// ---- 操作 ----
let tp = null; const cv = $('gl');
const perPx = () => 2 * Math.tan(cam.fov * Math.PI / 360) * 6.1 / vh;
cv.addEventListener('pointerdown', e => { audio(); if (G.st === 'judge' && G.skip && showT > 0 && (showT < 1.8 && showN || showT < .9)) { G.skip(); return; } if (tp || G.st !== 'aim' || me().cpu) return; tp = { id: e.pointerId, x: e.clientX, y: e.clientY, bx: G.x, h: [[e.timeStamp, e.clientX, e.clientY]] }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', e => {
  if (!tp || e.pointerId !== tp.id || G.st !== 'aim') return; const h = tp.h, p = h[h.length - 1]; h.push([e.timeStamp, e.clientX, e.clientY]); if (h.length > 40) h.shift();
  const dx = e.clientX - p[1], dy = p[2] - e.clientY, dt = Math.max(1, e.timeStamp - p[0]);
  if (!(dy > Math.abs(dx) * .6 && dy / dt > .25)) G.x = clamp(G.x + dx * perPx(), -.41, .41);   // はらっている間は横に動かさない
  G.pull = clamp((e.clientY - tp.y) * perPx(), 0, .45);
});
const up = e => {
  if (!tp || e.pointerId !== tp.id) return; const h = tp.h; tp = null; G.pull = 0; if (G.st !== 'aim' || e.type === 'pointercancel') return;
  const n = [e.timeStamp, e.clientX, e.clientY], a = h.find(q => n[0] - q[0] < 130) || h[h.length - 1], dt = Math.max(8, n[0] - a[0]), dx = n[1] - a[1], dy = a[2] - n[2], v = dy / dt;
  if (dy < 24 || v < .28) { if (h.length < 4 || dy > 8) hint('もうすこし速く、上にはらってね'); return; }
  let g = Math.atan2(dx, dy); g = Math.sign(g) * Math.max(0, Math.abs(g) - .035); shoot(clamp(5.2 + v * 1.75, 5.6, 10), clamp(g * .07, -.055, .055), G.curve);
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
addEventListener('keydown', e => { if (G.st !== 'aim' || me().cpu || !$('menu').hidden) return; if (e.key === 'ArrowLeft') G.x = clamp(G.x - .02, -.41, .41); if (e.key === 'ArrowRight') G.x = clamp(G.x + .02, -.41, .41); if (e.key === 'ArrowUp') shoot(7.5, 0, G.curve); });
document.addEventListener('gesturestart', e => e.preventDefault());

// ---- ボタン ----
const CN = ['左に大きくまがる', '左にすこしまがる', 'まっすぐ', '右にすこしまがる', '右に大きくまがる'];
$('curve').innerHTML = CN.map((n, i) => { const c = (i - 2) * 6; return `<button data-c="${i - 2}" aria-label="${n}"><svg viewBox="-15 -15 30 30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M${-c / 2} 12Q${-c / 2 - c * .2} 0 ${c / 2} -11"/><path d="M-5 -5L0 -11L5 -5" transform="translate(${c / 2} 0) rotate(${c * 3.3} 0 -11)"/></svg></button>`; }).join('');
const setCurve = c => { G.curve = c; $('curve').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === c)); $('cvn').innerHTML = `まがり方：<b>${CN[c + 2]}</b>`; };
$('curve').onclick = e => { const b = e.target.closest('button'); if (b) setCurve(+b.dataset.c); };
const BK = ['ball', 'ball2', 'ball3'], PK = ['pat', 'pat2', 'pat3'];
const pick = (el, key) => {
  el.innerHTML = BC.map(([a], i) => `<button data-b="${i}" aria-label="${['赤', '青緑', '紫', '緑', '黄', '黒'][i]}" style="background-color:${a}"></button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = +b.dataset.b; const o = BK.find(k => k !== key && S[k] === v); if (o) S[o] = S[key]; S[key] = v; save(); ui(); audio(); tone(500 + v * 70, .12, .12, 'triangle'); };   // 相手と同じ色を選んだら入れかえる
};
pick($('b1'), 'ball'); pick($('b2'), 'ball2'); pick($('b3'), 'ball3');
// ---- ボールの模様 ----
const meter = pt => { const n = Moyo.next(pt), a = Moyo.LIST.filter(m => m.at <= pt).pop().at; return `<span class="mt"><i style="width:${n ? Math.max(3, (pt - a) / (n.at - a) * 100) : 100}%"></i></span><small>${n ? `あと${(n.at - pt).toLocaleString()}点で「${n.n}」` : 'ぜんぶの模様がそろった！'}</small>`; };
let moyoK = 0; const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.5a5 5 0 0 1 10 0V10" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4.500" y="10" width="15" height="11" rx="2.5" fill="currentColor"/></svg>';
const moyo = k => {
  moyoK = k; $('moyoW').textContent = k || (!$('duo').hidden ? duoN === '2' || duoN === '3' : G.st === 'end' && multi()) ? `プレイヤー${k + 1}のボール` : 'あなたのボール'; $('moyoP').innerHTML = `<span class="gl">ためた点数 <b class="num">${S.pt.toLocaleString()}</b></span>${meter(S.pt)}`;
  $('moyoL').innerHTML = Moyo.LIST.map((m, i) => { const o = Moyo.isOpen(i, S.pt); return `<button data-p="${i}" ${o ? `aria-pressed="${S[PK[k]] === i}"` : 'disabled'}><img src="${pic(S[BK[k]], i)}" alt=""><b>${m.n}</b><span>${o ? (S[PK[k]] === i ? 'つかってる' : '') : `${LOCK}${m.at.toLocaleString()}点`}</span></button>`; }).join(''); $('moyo').hidden = false;
};
$('moyoL').onclick = e => { const b = e.target.closest('[data-p]'); if (!b || b.disabled) return; S[PK[moyoK]] = +b.dataset.p; save(); ui(); moyo(moyoK); audio(); tone(600 + b.dataset.p * 60, .12, .14, 'triangle'); };
$('moyoX').onclick = () => $('moyo').hidden = true; $('moyoB').onclick = $('gain').onclick = () => { audio(); moyo(0); }; document.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => moyo(+b.dataset.mo));
let duoN = '2'; const duo = m => { duoN = m; $('p2').hidden = m !== '2' && m !== '3'; $('p3').hidden = m !== '3'; $('pc').hidden = m !== 'c'; $('n1').textContent = m === '1' || m === 'c' ? 'ボールの色' : 'プレイヤー1のボール'; $('duo').hidden = false; };
$('howP').innerHTML = P.spots.map((q, i) => { const w = i < 1 ? 0 : i < 3 ? 1 : i < 6 ? 2 : 3; return `<circle cx="${q[0] / P.SP * 15}" cy="${36 - w * 12}" r="4.5" fill="${i ? '#fff' : '#e4572e'}" stroke="#3a1d12" stroke-width="1.5"/>`; }).join('') + '<path d="M8 52L5 43M3 46L5 42L9 44" stroke="#12777a" stroke-width="3" fill="none" stroke-linecap="round"/>';
$('howS').innerHTML = STR; $('howR').innerHTML = SPA; for (const k of ['howS', 'howR']) { const v = $(k).firstChild; v.setAttribute('width', 12); v.setAttribute('height', 12); v.style.width = v.style.height = '12px'; }
$('howB').onclick = $('howB2').onclick = () => { audio(); $('how').hidden = false; }; $('howX').onclick = () => $('how').hidden = true;
$('duoGo').onclick = () => start(duoN); $('duoX').onclick = () => $('duo').hidden = true;
$('bookB').onclick = () => { book(); $('book').hidden = false; }; $('bookX').onclick = () => { $('book').hidden = true; ui(); };
$('list').onclick = e => { const b = e.target.closest('[data-w]'); if (b) { S.wear = S.wear === b.dataset.w ? '' : b.dataset.w; save(); $('list').querySelectorAll('[data-w]').forEach(q => q.setAttribute('aria-pressed', q.dataset.w === S.wear)); } };
$('lv').innerHTML = LV.map((n, i) => `<button data-l="${i}">${n}</button>`).join('');
$('lv').onclick = e => { const b = e.target.closest('button'); if (b) { S.lv = +b.dataset.l; save(); ui(); } };
const ui = () => {
  for (const [k, v] of [['b1', S.ball], ['b2', S.ball2], ['b3', S.ball3]]) $(k).querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === v)); document.querySelectorAll('[data-mo] img').forEach((g, i) => g.src = pic(S[BK[i]], S[PK[i]])); $('moyoC').textContent = `${Moyo.LIST.filter((m, i) => Moyo.isOpen(i, S.pt)).length} / ${Moyo.LIST.length}`; $('bookC').textContent = `${TT.filter(t => S.got[t.id]).length} / ${TT.length}`; $('lv').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === S.lv));
  document.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', S[b.dataset.t])); P.setBump(S.bump); bumpO.forEach(b => b.visible = S.bump); $('best').textContent = S.best ? `自己ベスト ${S.best}点` : ''; $('best').hidden = !S.best;
  if (!S.snd && roll) roll.gain.value = 0;
};
document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S[b.dataset.t] = !S[b.dataset.t]; save(); ui(); audio(); });
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => G.st === 'title' && (audio(), duo(b.dataset.m)));
$('menuB').onclick = () => $('menu').hidden = false; $('cont').onclick = () => $('menu').hidden = true;
$('again').onclick = $('re').onclick = () => start(G.mode); $('home').onclick = $('home2').onclick = title;

// ---- 紙ふぶき ----
let conf = []; const confetti = n => { if (calm) return; const c = ['#e4572e', '#f5b52e', '#fff3da', '#12777a', '#ff9f7a']; for (let i = 0; i < n; i++) conf.push({ x: vw / 2 + rnd(-40, 40), y: vh * .42, vx: rnd(-1, 1) * vw * 1.1, vy: rnd(-1, -.15) * vh * 1.0, r: rnd(0, 6), w: rnd(-9, 9), s: rnd(5, 11), c: c[i % 5], t: 0 }); };
const popper = n => { if (calm) return; const c = ['#e4572e', '#f5b52e', '#fff3da', '#12777a', '#ff9f7a'];
  for (const [d, k] of [[180, 26], [800, n > 1 ? 32 : 0], [1400, n > 2 ? 45 : 0]]) if (k) later(() => { if (showT <= 0) return; for (const s of [0, 1]) for (let i = 0; i < k; i++) conf.push({ x: s ? vw + 5 : -5, y: vh * .8, vx: (s ? -1 : 1) * rnd(.3, 1.5) * Math.max(vw, 300), vy: rnd(-1.75, -.8) * vh, r: rnd(0, 6), w: rnd(-9, 9), s: rnd(6, 13), c: c[i % 5], t: 0 }); burst(900, .5, .3, .12); }, d);
  for (let i = 0; i < (n > 1 ? n * 5 : 0); i++) conf.push({ pin: 1, x: rnd(0, vw), y: rnd(-.9, -.05) * vh, vx: rnd(-20, 20), vy: vh * .5, r: rnd(0, 6), w: rnd(-5, 5), s: rnd(26, 46), c: n > 1 ? '#ffd45c' : '#fffaf0', t: -.8 }); };
const starPath = new Path2D('M0 -.5L.13 -.16L.5 -.14L.2 .08L.31 .45L0 .23L-.31 .45L-.2 .08L-.5 -.14L-.13 -.16Z'), pv = new T.Vector3();
const spark = (b, v) => { if (conf.length > 420) return; pv.set(b.position.x, b.position.y, b.position.z).project(cam); const x = (pv.x + 1) / 2 * vw, y = (1 - pv.y) / 2 * vh, n = Math.min(4, 1 + v * .6 | 0), u = Math.min(vw, 520); for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), q = rnd(.35, 1.3) * u; conf.push({ star: 1, x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - u * .5, r: a, w: rnd(-8, 8), s: rnd(8, 15), c: ['#ffe27a', '#fff'][i % 2], t: 2.5 }); } };
const pinPath = new Path2D('M-.13 .5C-.36 .08 -.12 -.08 -.11 -.24C-.24 -.58 .24 -.58 .11 -.24C.12 -.08 .36 .08 .13 .5Z');
const drawFx = dt => { if (!conf.length) return; f2.clearRect(0, 0, vw, vh); conf = conf.filter(p => (p.t += dt) < 3 && p.y < vh + 20); for (const p of conf) { p.vx *= 1 - 1.6 * dt; p.vy += (vh * 1.3 - p.vy * 1.3) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; f2.save(); f2.translate(p.x, p.y); f2.rotate(p.r); if (p.star) { const k = p.s * clamp((3 - p.t) / .5, 0, 1); f2.scale(k, k); f2.fillStyle = p.c; f2.fill(starPath); f2.restore(); continue; } if (p.pin) { f2.scale(p.s, p.s); f2.fillStyle = p.c; f2.fill(pinPath); f2.lineWidth = .05; f2.strokeStyle = '#7b2b14'; f2.stroke(pinPath); f2.fillStyle = '#e4572e'; f2.fillRect(-.11, -.25, .22, .06); f2.fillRect(-.12, -.15, .24, .06); f2.restore(); continue; } f2.scale(1, Math.cos(p.r * 1.7)); f2.fillStyle = p.c; f2.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); f2.restore(); } if (!conf.length) f2.clearRect(0, 0, vw, vh); };

// ---- 毎フレーム ----
const cp = new T.Vector3(0, 1.75, 6), cl = new T.Vector3(0, .5, -8), gp = new T.Vector3(), gL = new T.Vector3(), dm = new T.Object3D(); dm.rotation.x = -Math.PI / 2;
let last = 0, acc = 0, time = 0, ledT = 0, demo = 9;
const ease = k => k * k * (3 - 2 * k);
const tick = dt => {
  time += dt; const b = P.ball, bz = b.position.z;
  if (G.st === 'title') {
    cp.set(Math.sin(time * .25) * .5, 1.25, -L + 4.7); cl.set(0, -.12, -L - .3);
    if (!calm && $('duo').hidden && $('moyo').hidden && $('book').hidden && $('how').hidden) { demo += dt; if (demo > 6) { demo = 0; P.rack(); hist.length = 0; ballM.map = ballTex(Math.random() * 6 | 0, S.pat); P.hold(rnd(.03, .09) * (Math.random() < .5 ? -1 : 1), -L + 4.4); b.velocity.set(0, 0, -7.2); b.angularVelocity.set(-7.2 / R, 0, 0); } acc += dt; let n = 0; while (acc > P.H && n++ < 30) { P.step(); acc -= P.H; } }
  }
  if (G.st === 'aim') { P.hold(G.x, .02 + (G.pull || 0)); }
  if (G.st === 'judge') { acc += dt; let n = 0; while (acc > P.H && n++ < 30) { P.step(); acc -= P.H; } }   // 結果を出したあともピンは動きつづける
  if (G.st === 'roll') {
    G.t += dt; acc += dt; let n = 0; while (acc > P.H && n++ < 30) { P.step(); acc -= P.H; } if (n > 30) acc = 0;
    if (!G.gut && b.position.y < R - .03 && bz > -L + .3 && Math.abs(b.position.x) > W / 2 - .02) { G.gut = true; burst(240, .8, .5, .25, 'lowpass'); tone(110, .3, .2, 'sine', 0, 60); }
    if (roll && S.snd) { const on = bz > END && b.velocity.length() > .3; roll.gain.setTargetAtTime(on ? .55 * clamp(1 - (-bz) / 26, .2, 1) : 0, ac.currentTime, .06); rollF.frequency.value = 130 + b.velocity.length() * 14 + (G.gut ? 160 : 0); }
    const past = bz < END - .1 || b.position.y < -.15, stuck = b.velocity.z > -.35 && G.t > 1;   // ピンに止められたボールも待たない
    if (past || stuck || G.t > 12) {                         // 先を計算して結果がわかったら、倒れるピンがはっきり傾いた時点で決める
      G.calm += dt; if (!G.final && (G.calm > .12 || G.gut)) { G.final = P.foresee(!G.look); G.look = true; }
      if (G.final && (G.calm > 1.6 || P.pins.every(p => !p.live || G.final.includes(p.idx) || p.ay < .8 || p.position.y < COG - .04))) judge();
    }
  }
  if (G.st === 'sweep') {
    G.t += dt * 1.45; const t = G.t, li = ease(clamp(t / .45, 0, 1)), dn = ease(clamp((t - 1.5) / .55, 0, 1)), lift = .92 * (li - dn);
    bar.position.y = 1.2 - 1.03 * (ease(clamp((t - .25) / .3, 0, 1)) - ease(clamp((t - 1.5) / .3, 0, 1)));
    const swept = ease(clamp((t - .6) / .5, 0, 1)) - ease(clamp((t - 1.12) / .35, 0, 1)); bar.position.z = -L + .2 + (END - .15 + L - .2) * swept;
    G.from.forEach((f, i) => { const p = P.pins[i]; if (f.s) { p.position.set(f.x, f.y + lift, f.z); } else if (f.live) { if (t < 1.12) { if (bar.position.y < .3) p.position.z = Math.min(p.position.z, bar.position.z - .08); if (p.position.y > .07) p.position.y -= Math.min(p.position.y - .06, dt * 2); if (p.position.z < END) p.position.y = Math.max(-1, p.position.y - dt * 3); } else p.position.y = -5; } });
    if (b.position.y > -.15 && bar.position.y < .3 && t < 1.12) { b.position.z = Math.min(b.position.z, bar.position.z - .14); if (b.position.z < END) b.position.y = -.5; }
    if (G.full && t > 1.45) P.pins.forEach((p, i) => { p.quaternion.set(0, 0, 0, 1); p.position.set(P.spots[i][0], COG + .92 * (1 - dn), P.spots[i][1]); });
    if (t > 2.1) { burst(500, .8, .15, .1, 'lowpass'); endSweep(); }
  }
  if (G.st !== 'roll' && roll && ac) roll.gain.setTargetAtTime(0, ac.currentTime, .08);
  // うつす
  P.pins.forEach((p, i) => { for (const o of pinO[i]) { o.position.copy(p.position); o.quaternion.copy(p.quaternion); o.visible = p.position.y > -.16 && !(o.parent === mirror && p.position.y < .03); } });
  for (const o of ballO) { o.position.copy(b.position); o.quaternion.copy(b.quaternion); } if (G.st === 'aim') ballO.forEach(o => o.rotation.set(-.35, -Math.PI * .02, 0));
  ballO[0].visible = b.position.y > -.16; ballO[1].visible = b.position.y > R - .02 && bz > END; blob.position.set(b.position.x, b.position.y > R - .02 ? .005 : -GD + .004, bz); blob.visible = b.position.y > -.12;
  const show = S.guide && G.st === 'aim' && !me().cpu; dots.visible = show;
  if (show) { const pa = P.path(G.x, 7.5, 0, G.curve); for (let i = 0; i < DOTS; i++) { const z = -.55 - i * .58 - (time * .5 % .58), q = pa.find(k => k[1] <= z); dm.position.set(q ? q[0] : 0, q ? .006 : -9, z); const s = 1 + i * .05; dm.scale.set(s, s * 2.2, 1); dm.updateMatrix(); dots.setMatrixAt(i, dm.matrix); } dots.instanceMatrix.needsUpdate = true; }
  if (showT > 0 && !calm) { showT -= dt; const w = time * 6; if (showN > 1) { maskM.color.setHSL(.1, .7, .86 + .08 * Math.sin(w)); lampM.color.setHSL((time * .2) % 1, .7, .7); } }
  if (G.st === 'roll' || G.st === 'title') { if (b.position.y > R - .03 && bz > END && b.velocity.length() > 1) hist.unshift([b.position.x, bz]); else hist.pop(); if (hist.length > TRN) hist.length = TRN; } else hist.pop();
  for (let i = 0; i < TRN; i++) { const h = hist[i], k = h ? 1 - i / TRN : 0; dm.position.set(h ? h[0] : 0, h ? .008 : -9, h ? h[1] : 0); dm.scale.set(k || .001, (k || .001) * 1.4, 1); dm.updateMatrix(); trail.setMatrixAt(i, dm.matrix); trail.setColorAt(i, col.set(BC[G.st === 'title' ? 0 : me().b ?? 0][1])); } trail.instanceMatrix.needsUpdate = trail.instanceColor.needsUpdate = true;
  led.visible = showT > 0 && showN > 0; if (led.visible) { const fast = G.st === 'roll' ? 26 : showT > 0 ? 20 : 7, o = calm ? 0 : (ledT += dt * fast); for (let i = 0; i < LED; i++) { const w = (((i - o) % 6) + 6) % 6; showT > 0 ? col.setHSL((i / LED + time) % 1, .95, .6) : w < 2 ? col.set('#fff6c8') : col.set(i % 12 < 6 ? '#e4572e' : '#d98d12'); led.setColorAt(i * 2, col); led.setColorAt(i * 2 + 1, col); } led.instanceColor.needsUpdate = true; }
  if (G.st === 'roll' && G.hit) { const n = G.set.filter(i => P.pins[i].ay < .8 || P.pins[i].position.y < COG - .04).length; if (n > G.dn) { G.dn = n; const c = $('cnt'); c.hidden = false; c.textContent = n; if (!calm && c.animate) c.animate([{ transform: 'scale(1.2)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); tone(440 * Math.pow(2, n / 6), .12, .16, 'triangle'); } }
  // カメラ
  if (G.st !== 'title') {
    const far = G.st === 'roll' || G.st === 'judge' || G.st === 'sweep' || G.st === 'end', cz = far ? Math.max(Math.min(bz, 0) + 6, -L + 6.2) : 6, k = clamp(-(cz - 6) / 10, 0, 1);
    gp.set(0, 1.75 - .3 * k, cz); gL.set(0, 1.75 - 1.35 * (1 - k) - 1.02 * k, cz - (8.6 * (1 - k) + 6.6 * k));
    const s = 1 - Math.exp(-dt * (G.st === 'aim' ? 5 : 9)); cp.lerp(gp, s); cl.lerp(gL, s);
  }
  cam.position.copy(cp); if (showT > 0 && !calm) cam.position.z -= .55 * Math.sin(clamp(showT / 2.4, 0, 1) * Math.PI); if (G.shake > 0) { G.shake -= dt * 2.2; const a = Math.max(0, G.shake) * .02; cam.position.x += rnd(-a, a); cam.position.y += rnd(-a, a); } cam.lookAt(cl); drawFx(dt);
};
const loop = t => { requestAnimationFrame(loop); const dt = clamp((t - last) / 1000 || 0, 0, .05); last = t; if ($('menu').hidden) { tick(dt); gl.render(scene, cam); } };
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });

// ---- はじまり ----
title(); if (window.__noloop) { tick(0); gl.render(scene, cam); } else requestAnimationFrame(loop);
$('ver').textContent = `版 ${PWA.build}`;
if (window.__test) window.__g = { ballM, ballTex, G, P, tick, draw: () => gl.render(scene, cam), shoot, show, S, TT, award, book, totals, marks, done, later };
}
