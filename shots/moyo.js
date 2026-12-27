module.exports = async (b, U, open, dev) => {
  const seed = o => `window.__test = window.__noloop = true; if (!localStorage.getItem('kakugawari:bowling')) localStorage.setItem('kakugawari:bowling', JSON.stringify({ app: ${JSON.stringify(o)} }));`;
  const base = { thrown: 50, ball: 0, ball2: 1, ball3: 2, got: { g1: 1 }, sum: { g: 4, s: 3, k: 300 }, best: 120, wear: 'g1' };
  const p = await open(seed({ ...base, pt: 760, pat: 3, pat2: 1, pat3: 2 }));
  const shot = async (q, n) => { await q.evaluate(() => __g.draw()); await q.screenshot({ path: `out/${n}.jpg`, type: 'jpeg', quality: 90 }); }, run = (q, n) => q.evaluate(n => { for (let i = 0; i < n; i++) __g.tick(1 / 60); }, n);
  await run(p, 220); await shot(p, 'm1-title'); await p.tap('#moyoB'); await shot(p, 'm2-moyo'); await p.tap('#moyoX'); await p.tap('[data-m="3"]'); await shot(p, 'm3-duo'); await p.tap('#duoX');
  const a = await open(seed({ ...base, pt: 6000, ball: 1 })); await a.tap('#moyoB'); await shot(a, 'm4-all'); await a.tap('#moyoX'); await a.tap('[data-m="1"]'); await a.tap('#duoGo'); await run(a, 90); await a.waitForTimeout(2200);
  for (let i = 0; i < 9; i++) { await a.evaluate(i => { __g.ballM.map = __g.ballTex([0, 1, 0, 2, 3, 1, 1, 2, 0][i], i); __g.draw(); }, i); await a.screenshot({ path: `out/ball${i}.png`, clip: { x: 125, y: 610, width: 180, height: 125 } }); }
  const game = q => q.evaluate(() => { let k = 0; while (__g.G.st === 'aim' && k++ < 70) { __g.G.x = [.06, -.05, .11, -.2][k % 4]; __g.shoot(7.5, 0, 0); let n = 0; while (__g.G.st === 'roll' && n++ < 1500) __g.tick(1 / 60); if (__g.G.skip) __g.G.skip(); while (__g.G.st === 'sweep' && n++ < 2500) __g.tick(1 / 60); } });
  const e = await open(seed({ ...base, pt: 230, pat: 1 }), false, { ...dev, viewport: { width: 430, height: 739 } }); await e.tap('[data-m="1"]'); await e.tap('#duoGo'); await game(e); await run(e, 200); await e.waitForTimeout(8000); await shot(e, 'm5-end1');
  const f = await open(seed({ ...base, got: {}, pt: 20 }), false, { ...dev, viewport: { width: 430, height: 739 } }); await f.tap('[data-m="3"]'); await shot(f, 'm6-duo-low'); await f.tap('#duoGo'); await game(f); await run(f, 200); await shot(f, 'm7-end3-low');
  await f.tap('#gain'); await shot(f, 'm8-moyo-low');
};
