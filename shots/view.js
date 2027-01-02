// ほこらを出た直後と、ふだんのカメラの、前 (old) と後 (new)
const { pw, fs, B, S, sleep, S_, ok, ctx, open, end } = require('./lib');
(async () => {
  const b = await pw[B].launch(); const REC = { st: '1', got: '111111110000', camp: '11111', hok: '111111111111110' + '111111111111111', gate: '1', win: '1', nu: '000001', map: '111111111111', vil: JSON.stringify({ met: 1 }), bag: JSON.stringify({ n: [3, 1], mx: [20], ck: [1], sw: [1, 1, 0, 0] }) };
  for (const v of (process.env.ONLY || 'old,new').split(',')) { S_.cur = v; const c = await ctx(b); let p = await open(c); await p.evaluate((r) => { Object.assign(__app.rec.data.app, r); PWA.flush(); }, REC); await p.close(); p = await open(c);
    await p.evaluate(() => { document.getElementById('go').click(); step(1); __app.home(); __app.hero.inv = 99; });
    await p.evaluate(() => { window.look = (k) => { // カメラの見え方: ほこらの中か・間に屋根や山があるか・侍までの遠さ
        const A = __app, [x, z] = k === 99 ? [-34, -212] : A.HOKO[k], y = A.H(x, z), c = A.cam.p, h = A.hero.p, inH = (a) => k !== 99 && Math.abs(a[0] - x) < 3.15 && a[2] - z > -2.65 && a[2] - z < 2.75 && a[1] < y + 4.78 - 1.35 * (Math.abs(a[0] - x) / 3.1) ** .7 + .25 && a[1] > y; let cut = 0, gr = 0; for (let i = 0; i <= 40; i++) { const t = i / 40, q = [0, 1, 2].map((j) => c[j] + (h[j] + (j === 1 ? 1 : 0) - c[j]) * t); if (inH(q)) cut++; if (A.H(q[0], q[2]) > q[1]) gr++; }
        const f = [-Math.sin(h.yaw ?? A.hero.yaw), -Math.cos(A.hero.yaw)], to = [h[0] - c[0], h[2] - c[2]], L = Math.hypot(...to) || 1; return { in: inH(c) ? 1 : 0, cut, gr, d: +Math.hypot(c[0] - h[0], c[1] - h[1], c[2] - h[2]).toFixed(1), up: +(Math.atan2(c[1] - h[1] - 1.75, L) * 57.3).toFixed(0), back: +((to[0] * f[0] + to[1] * f[1]) / L).toFixed(2) }; }; });
    const shot = async (n) => { await p.evaluate(async () => { for (const k of ['tip', 'big', 'say']) { const e = document.getElementById(k); e.style.transition = 'none'; e.style.opacity = 0; } document.getElementById('dark').style.transition = 'none'; __app.hero.hp = __app.hpMax(); __app.hud(.01); __app.render(0); await new Promise(requestAnimationFrame); __app.render(0); }); await sleep(350); await p.screenshot({ path: `out/${v}-${n}.jpg`, type: 'jpeg', quality: 80 }); };
    const ids = [...Array(15).keys(), 99];
    for (const k of ids) { const L = {};
      await p.evaluate((k) => { const A = __app; A.home(); A.foes.length = 0; A.D.h = 10; A.enterRoom(k); step(1.5); A.hero.hp = 99; A.leaveRoom(); let i = 0; while (A.room && i++ < 200) A.sim(1 / 60); A.D.h = 10; A.hero.inv = 99; A.fight.fightT = 0; }, k);
      const a = await p.evaluate((k) => look(k), k); if (S === 'pic' || [0, 7, 9].includes(k)) await shot(`h${String(k + 1).padStart(2, '0')}-a`);
      // 出てすぐ、まっすぐ外へ (侍の向きへ) 歩く: カメラから見た向きに直して棒を倒す
      const w = await p.evaluate((k) => { const A = __app, out = [], y0 = A.hero.yaw; let bad = 0, mx = 0; for (let i = 0; i < 150; i++) { const a = A.cam.yaw - Math.PI + Math.PI, d = y0 - a; A.keys.KeyW = Math.cos(d) > .38 ? 1 : 0; A.keys.KeyS = Math.cos(d) < -.38 ? 1 : 0; A.keys.KeyA = Math.sin(d) > .38 ? 1 : 0; A.keys.KeyD = Math.sin(d) < -.38 ? 1 : 0; A.hero.inv = 99; A.sim(1 / 60); const q = look(k); if (q.in || q.cut) bad++; mx = Math.max(mx, q.up); if (i === 60) out.push(q); } const r = { bad, mx, mid: out[0], room: !!A.room, p: A.hero.p.map((v) => +v.toFixed(1)) }; return r; }, k);
      if ([0, 7, 9].includes(k)) await shot(`h${String(k + 1).padStart(2, '0')}-b`);
      await p.evaluate(() => { for (const k in __app.keys) __app.keys[k] = 0; });
      console.log('HK', v, k + 1, 'すぐ', JSON.stringify(a), '歩く', JSON.stringify(w));
      if (v === 'new') ok(!a.in && !a.cut && !a.gr && a.back > .95 && a.up < 22 && a.d > 8 && !w.room, `ほこら ${k + 1}: 出た直後、侍の真後ろ ${a.d}m・見下ろし ${a.up} 度。間に何も無い。歩いて ほこらの中を通るコマ ${w.bad}/150`);
    }
    if (S === 'pic') { // ふだんのカメラ
      const at = async (n, f) => { await p.evaluate(() => { const A = __app; for (const k in A.keys) A.keys[k] = 0; A.home(); A.hero.inv = 99; A.D.h = 10; A.W.rain = 0; }); await p.evaluate(f); await shot('cam-' + n); console.log('CAM', v, n, await p.evaluate(() => JSON.stringify({ d: +Math.hypot(...__app.cam.p.map((q, i) => q - __app.hero.p[i])).toFixed(1), st: __app.hero.st }))); };
      await at('1walk', () => { __app.keys.KeyW = 1; step(3); });
      await at('2fight', () => { const A = __app, e = A.foes.find((e) => !e.gone && e.k === 'red') || null; if (e) { A.hero.p = [e.x + 2.5, A.H(e.x + 2.5, e.z), e.z]; } step(1.6); });
      await at('3climb', () => { const A = __app; let q = null; for (let x = -60; x < 60 && !q; x += 2) for (let z = 120; z > -60; z -= 2) { const g = A.grad(x, z); if (Math.hypot(...g) > 2.4) { q = [x, z + 2]; break; } } A.hero.p = [q[0], A.H(...q), q[1]]; A.hero.yaw = A.cam.yaw = 0; A.keys.KeyW = 1; step(2.2); });
      await at('4glide', () => { const A = __app; A.hero.p = [0, A.H(0, 60) + 40, 60]; A.setSt('glide'); A.keys.KeyW = 1; step(2); });
      await at('5tree', () => { const A = __app, t = A.cols.filter((c) => c.climb && c.tr < 3 && Math.hypot(c.x, c.z - 180) < 160)[3]; A.hero.p = [t.x, A.H(t.x, t.z - 2.5), t.z - 2.5]; A.hero.yaw = A.cam.yaw = 0; step(1); });
      await at('6room', () => { __app.foes.length = 0; __app.enterRoom(3); step(2.5); });
      await p.evaluate(() => { __app.leaveRoom(); step(1.5); });
    }
    await c.close(); }
  await end(b);
})().catch((e) => { console.log('STOP', e.stack); process.exit(1); });
