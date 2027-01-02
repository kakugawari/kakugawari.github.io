// 前 (old) と 新 (new) で、同じ歩き方をしたときのカメラの遠さ
const { pw, B, S_, ok, ctx, open, end } = require('./lib');
(async () => { const b = await pw[B].launch(), R = {};
  for (const v of ['old', 'new']) { S_.cur = v; const c = await ctx(b); let p = await open(c); await p.evaluate(() => { Object.assign(__app.rec.data.app, { st: '1', got: '111111110000', camp: '11111', gate: '1', vil: JSON.stringify({ met: 1 }) }); PWA.flush(); }); await p.close(); p = await open(c);
    R[v] = await p.evaluate(() => { const A = __app, out = []; document.getElementById('go').click(); step(1); A.foes.length = 0; const dist = () => Math.hypot(...A.cam.p.map((q, i) => q - A.hero.p[i] - (i === 1 ? 1.75 : 0)));
      const walk = (n, x, z, yaw) => { for (const k in A.keys) A.keys[k] = 0; A.home(); A.hero.p = [x, A.H(x, z), z]; A.hero.yaw = A.cam.yaw = yaw; A.hero.inv = 99; A.foes.length = 0; A.D.h = 10; step(1.5); A.keys.KeyW = 1; const y0 = A.hero.p[1]; let s = 0, m = 99, k = 0; for (let i = 0; i < 240; i++) { A.hero.inv = 99; A.sim(1 / 60); const d = dist(); s += d; m = Math.min(m, d); k++; } out.push([n, +(s / k).toFixed(1), +m.toFixed(1), +dist().toFixed(1), +(A.hero.p[1] - y0).toFixed(1)]); };
      for (let i = 0; i < 8; i++) walk('丘' + i, 0, 212, i * Math.PI / 4); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; let n = 0; while (n < 40) { const x = rnd() * 400 - 200, z = rnd() * 400 - 200; if (A.H(x, z) < 3 || Math.hypot(...A.grad(x, z)) > .5) continue; walk('野' + n++, x, z, rnd() * 6.28); } return out; });
    await c.close(); }
  R.old.forEach((o, i) => console.log('D', o[0], '高さ', o[4], R.new[i][4], '平均', o[1], R.new[i][1], '最小', o[2], R.new[i][2], '終わり', o[3], R.new[i][3]));
  const av = (a) => (a.reduce((s, x) => s + x, 0) / a.length).toFixed(2); console.log('D AVG', av(R.old.map((x) => x[1])), av(R.new.map((x) => x[1]))); ok(R.new.every((x, i) => x[1] > R.old[i][1] - .6), 'どの歩き方でも、前より近くはならない'); await end(b);
})().catch((e) => { console.log('STOP', e.stack); process.exit(1); });
