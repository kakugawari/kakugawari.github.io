// ほこらを出た直後に物語が始まる場面 (4 つめの勾玉で「天空の門」・鬼の里・外海) から戻ったときの見え方。倒れたあと・温泉ワープも
const { pw, B, S_, ok, ctx, open, end, sleep } = require('./lib');
(async () => { const b = await pw[B].launch();
  for (const v of ['old', 'new']) { S_.cur = v; const c = await ctx(b);
    for (const [n, r] of [['mon', { st: '1', got: '111111110000', camp: '11111', hok: '111000000000000111111111111111', vil: JSON.stringify({ met: 1 }) }], ['umi', { st: '1', got: '111111111111', camp: '11111', hok: '111111111111111111111111111111', gate: '1', win: '1', vil: JSON.stringify({ met: 1 }) }]]) {
      let p = await open(c); await p.evaluate((r) => { __app.rec.data.app = r; PWA.flush(); }, r); await p.close(); p = await open(c);
      const q = await p.evaluate((n) => { const A = __app; document.getElementById('go').click(); step(.3); A.foes.length = 0; const k = n === 'mon' ? 3 : 0; if (n === 'umi') A.home(); A.enterRoom(k); step(1); if (n === 'mon') A.hero.p = [...A.room.alt]; else A.leaveRoom(); let i = 0, s = 0; while (i++ < 60 * 40) { A.hero.inv = 99; A.sim(1 / 60); if (A.stry) s = 1; else if (s) break; if (!A.room && !s && i > 1500) break; } step(.1); const [x, z] = A.HOKO[k], c = A.cam.p; return { story: s, k: k + 1, cam: [c[0] - x, c[1] - A.H(x, z), c[2] - z].map((q) => +q.toFixed(1)), inside: Math.abs(c[0] - x) < 3.3 && Math.abs(c[2] - z) < 2.9 }; }, n);
      console.log('CAM', v, n, JSON.stringify(q)); if (v === 'new') ok(!q.inside && (n === 'umi' || q.story), `${n}: 物語から戻っても、カメラは ほこらの中に入らない`);
      await p.evaluate(async () => { for (const k of ['tip', 'big', 'say', 'dark', 'nar']) { const e = document.getElementById(k); e.style.transition = 'none'; if (k !== 'nar') e.style.opacity = 0; } __app.hud(.01); __app.render(0); await new Promise(requestAnimationFrame); __app.render(0); }); await sleep(300); await p.screenshot({ path: `out/${v}-${n}.jpg`, type: 'jpeg', quality: 82 }); await p.close(); }
    await c.close(); }
  await end(b); })().catch((e) => { console.log('STOP', e.stack); process.exit(1); });
