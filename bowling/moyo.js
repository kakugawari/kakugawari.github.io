/*
 * moyo.js — ボールの模様。ためた点数で選べるようになる物の表と、絵の描き方。
 * 絵はボールに巻く地図 (横 = 経度、縦 = 緯度)。上下の端ほど横に縮むので、stamp で横に広げて描く。
 */
(function (root) {
  const CR = '#fff6e0', DK = '#241018', PI = Math.PI;
  // 1 つの形を、緯度・経度の場所に、まるく見える大きさで置く (端をまたぐぶんも描く)
  const stamp = (g, w, h, lon, lat, r, f) => {
    const x = (lon / (2 * PI)) * w, y = h / 2 - (lat / PI) * h, k = 1 / Math.max(.18, Math.cos(lat)), s = r / PI * h;
    for (const o of [-w, 0, w]) { if (x + o + s * k < 0 || x + o - s * k > w) continue; g.save(); g.translate(x + o, y); g.scale(k * s, s); f(g); g.restore(); }
  };
  // ボールのまわりに、だいたい同じ間隔で置く
  const around = (rows, gap, f) => { for (let i = 0; i < rows; i++) { const lat = ((i + .5) / rows - .5) * PI, n = Math.max(1, Math.round(2 * PI * Math.cos(lat) / gap)); for (let j = 0; j < n; j++) f((j + (i % 2) * .5) / n * 2 * PI, lat, i, j); } };
  const star = (g, n, inn) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n - PI / 2, r = i % 2 ? inn : 1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
  const flower = (g, c, m) => {
    g.fillStyle = c; for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 2 * PI / 5); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-.62, -.35, -.42, -.95, -.13, -1); g.lineTo(0, -.8); g.lineTo(.13, -1); g.bezierCurveTo(.42, -.95, .62, -.35, 0, 0); g.fill(); g.restore(); }
    g.fillStyle = m; g.beginPath(); g.arc(0, 0, .2, 0, 7); g.fill();
  };
  let seed = 7; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };

  const LIST = [
    { id: 'marble', n: 'マーブル', at: 0 },   // はじめからある模様。絵は app.js の物をそのまま使う
    { id: 'shima', n: 'しましま', at: 100, f: (g, w, h, a, b) => {
      g.fillStyle = CR; for (const [y, t] of [[.17, .07], [.37, .09], [.55, .09], [.75, .07]]) g.fillRect(0, h * y, w, h * t);
      g.fillStyle = b; for (const y of [.3, .49, .68]) g.fillRect(0, h * y, w, h * .022); } },
    { id: 'mizu', n: 'みずたま', at: 300, f: (g, w, h) => around(6, .62, (lon, lat) => stamp(g, w, h, lon, lat, .15, q => { q.fillStyle = CR; q.beginPath(); q.arc(0, 0, 1, 0, 7); q.fill(); })) },
    { id: 'hoshi', n: 'ほし', at: 600, f: (g, w, h, a, b) => around(5, .74, (lon, lat, i, j) => stamp(g, w, h, lon + .3, lat, (i + j) % 2 ? .13 : .22, q => { q.fillStyle = (i + j) % 2 ? b : '#fff2a8'; star(q, 5, .46); })) },
    { id: 'ichi', n: 'いちまつ', at: 1000, f: (g, w, h) => { g.fillStyle = CR; const n = 14, m = 7; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i + j) % 2) g.fillRect(i * w / n, j * h / m, w / n + 1, h / m + 1); } },
    { id: 'sakura', n: 'さくら', at: 1500, f: (g, w, h) => {
      around(4, .95, (lon, lat, i, j) => stamp(g, w, h, lon + .25, lat, .27, q => { q.rotate(i * 1.3 + j * .8); flower(q, (i + j) % 3 ? '#ffd3df' : '#fffafa', '#e0507a'); }));
      for (let i = 0; i < 26; i++) stamp(g, w, h, rnd(0, 6.28), rnd(-1.1, 1.1), .06, q => { q.rotate(rnd(0, 6)); q.fillStyle = '#ffe6ec'; q.beginPath(); q.ellipse(0, 0, .55, 1, 0, 0, 7); q.fill(); }); } },
    { id: 'nami', n: 'なみ', at: 2200, f: (g, w, h, a) => {
      const n = 12, r = w / n / 2; for (let j = 0; j * r * .5 < h + r; j++) for (let i = -1; i <= n; i++) { const x = (i * 2 + (j % 2)) * r + r, y = j * r * .5; [CR, a, CR, a, CR].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r * (1 - k * .2), PI, 0); g.lineTo(x + r * (1 - k * .2), y); g.fill(); }); } } },
    { id: 'ginga', n: 'ぎんが', at: 3000, f: (g, w, h, a, b) => {
      g.fillStyle = DK; g.globalAlpha = .72; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
      for (let i = 0; i < 90; i++) { const lon = i / 90 * 2 * PI, lat = Math.sin(lon * 2 + .6) * .5; stamp(g, w, h, lon, lat + rnd(-.16, .16), rnd(.2, .42), q => { const r = q.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, i % 3 ? a + '88' : b + '77'); r.addColorStop(1, a + '00'); q.fillStyle = r; q.fillRect(-1, -1, 2, 2); }); }
      for (let i = 0; i < 170; i++) stamp(g, w, h, rnd(0, 6.28), rnd(-1.35, 1.35), rnd(.008, .022), q => { q.fillStyle = i % 4 ? '#ffffff' : '#ffe9a0'; q.beginPath(); q.arc(0, 0, 1, 0, 7); q.fill(); });
      for (let i = 0; i < 14; i++) stamp(g, w, h, rnd(0, 6.28), rnd(-1, 1), rnd(.07, .12), q => { q.fillStyle = '#fffbe0'; star(q, 4, .16); }); } },
    { id: 'kin', n: 'きんぱく', at: 5000, f: (g, w, h) => {
      const gold = ['#ffe28a', '#f3bd3c', '#d99518', '#fff0b8'];
      for (let i = 0; i < 230; i++) stamp(g, w, h, rnd(0, 6.28), rnd(-1.4, 1.4), rnd(.03, .15), q => { q.fillStyle = gold[i % 4]; q.beginPath(); const n = 5 + (i % 3); for (let k = 0; k < n; k++) { const t = k / n * 2 * PI + rnd(-.3, .3), r = rnd(.5, 1); q.lineTo(Math.cos(t) * r, Math.sin(t) * r); } q.closePath(); q.fill(); }); } }
  ];
  const isOpen = (i, pt) => !!LIST[i] && pt >= LIST[i].at;
  const next = pt => LIST.find(m => m.at > pt) || null;           // つぎに選べるようになる模様
  const gained = (was, now) => LIST.filter(m => m.at > was && m.at <= now);
  const draw = (g, w, h, i, a, b) => {
    seed = 7; g.fillStyle = a; g.fillRect(0, 0, w, h); LIST[i].f(g, w, h, a, b); g.globalAlpha = 1;
    for (const [x, y] of [[122, 100], [139, 100], [130, 128]]) { const X = x / 512 * w, Y = y / 256 * h, r = 5.5 / 512 * w; g.fillStyle = a; g.beginPath(); g.arc(X, Y, r * 1.35, 0, 7); g.fill(); g.fillStyle = '#120806'; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); }   // 指の穴
  };
  const sheet = (i, a, b) => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; draw(c.getContext('2d'), 512, 256, i, a, b); return c; };
  // 地図の絵をボールに巻いて、1 つの丸い絵にする (選ぶ画面の見本)
  const ball = (src, size) => {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), out = g.createImageData(size, size), sw = src.width, sh = src.height, px = src.getContext('2d').getImageData(0, 0, sw, sh).data, R = size / 2 - .5, ca = Math.cos(.35), sa = Math.sin(.35);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const x = (i - R) / R, y = (R - j) / R, d = x * x + y * y; if (d > 1.02) continue; const z = Math.sqrt(Math.max(0, 1 - d)), Y = y * ca - z * sa, Z = y * sa + z * ca;   // ゲームで構えたときと同じ向き
      const u = (Math.atan2(x, Z) / (2 * PI) + .25 + 1) % 1, v = Math.acos(Math.max(-1, Math.min(1, Y))) / PI, q = (Math.min(sh - 1, v * sh | 0) * sw + Math.min(sw - 1, u * sw | 0)) * 4;
      const l = Math.max(0, -.45 * x + .62 * y + .64 * z), s = Math.pow(l, 26) * 190, m = .42 + .72 * l, o = (j * size + i) * 4;
      for (let k = 0; k < 3; k++) out.data[o + k] = Math.min(255, px[q + k] * m + s); out.data[o + 3] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(d)) * R + .5));
    }
    g.putImageData(out, 0, 0); return c;
  };
  root.Moyo = { LIST, isOpen, next, gained, draw, sheet, ball };
})(typeof window === 'undefined' ? globalThis : window);
