const pw = require('playwright'), { spawn } = require('child_process'), fs = require('fs');
const [B] = process.env.PART.split('-'); fs.mkdirSync('out', { recursive: true });
// iPhone の安全域 (上 59・下 34) をまねる。確認用の写しだけ
const css = 'abaretabi/styles.css', raw = fs.readFileSync(css, 'utf8'); const safe = (on) => fs.writeFileSync(css, on ? raw.replace('env(safe-area-inset-bottom,0px)', '34px').replace('env(safe-area-inset-top,0px)', '59px') : raw);
const srv = spawn('node', ['tools/serve.js', '8123'], { stdio: 'ignore' }), U = 'http://localhost:8123/abaretabi/';
// 時計と下の棒の所に うすい印を重ねる (写真だけ)
const mark = () => { const d = document.createElement('div'); d.innerHTML = '<i style="position:absolute;left:0;right:0;top:0;height:59px;background:#0ff3;z-index:99;pointer-events:none"></i><i style="position:absolute;left:0;right:0;bottom:0;height:34px;background:#0ff3;z-index:99;pointer-events:none"></i>'; document.body.append(...d.children); };
(async () => { let code = 0;
  await new Promise((r) => setTimeout(r, 1000)); const b = await pw[B].launch(), errs = [];
  const dev = { viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' };
  const open = async (o = dev) => { const c = await b.newContext(o), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); await p.goto(U, { waitUntil: 'load' }); await p.waitForFunction(() => window.__app && __app.ready); await p.evaluate(() => { __app.still = true; }); return p; };
  try {
    safe(true); const p = await open(); let i = 0; const A = (f, a) => p.evaluate(f, a);
    const shot = (n, q = p) => q.screenshot({ path: `out/${String(++i).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 82 });
    const top = () => A(() => { __app.render(); const c = document.getElementById('cv'), k = document.createElement('canvas'); k.width = c.width; k.height = 4; const x = k.getContext('2d'); x.drawImage(c, 0, 0); return [.1, .5, .9].map((u) => '#' + [...x.getImageData(c.width * u | 0, 1, 1, 1).data].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('')).join(' '); });
    await A(() => { __app.still = false; }); await p.waitForTimeout(1500); await shot('title-live'); await A(() => { __app.still = true; }); console.log('TOP title', await top()); await shot('title'); await A(mark); await shot('title-mark');
    await p.tap('#how'); await shot('help'); await p.tap('#help .main');
    const go = (w, st, n = 200) => A(([w, st, n]) => { const A = __app; A.start(w, {}, st); A.G.p.inv = 1e6; A.stick.x = .3; A.step(n); A.stick.x = 0; A.G.p.inv = 0; A.render(); }, [w, st, n]);
    for (const st of [0, 1, 2]) { await go(0, st, 120); console.log('TOP', st, await top()); await shot('st' + st); await go(3, st, 260); await shot('st' + st + 'b'); }
    await A(() => { const A = __app; A.start(6, {}, 2); A.stick.x = 1; for (let i = 0; i < 1500 && !(A.cut && A.cut.t > 40); i++) A.step(1); A.stick.x = 0; A.render(); }); await shot('boss-in');
    await A(() => { const A = __app; A.step(200); const e = A.G.en.find((e) => e.boss), p = A.G.p; p.inv = 0; p.x = e.x - 44 * Math.sign(e.x - p.x || 1); p.z = e.z; A.G.combo = 18; A.G.comboT = 100; e.hp = e.max * .56; A.tap.A = 12; A.step(12); for (let i = 0; i < 3; i++) { A.tap.A = 12; A.step(14); } A.render(); }); await shot('boss');
    await A(() => { __app.tap.S = 12; __app.step(30); __app.render(); }); await shot('osuberi');
    await p.tap('#pause'); await shot('pause');
    await A(() => { const A = __app; A.start(0, {}, 0); A.nextStage(); }); await p.waitForTimeout(450); await shot('card'); await p.waitForTimeout(4000);
    await A(() => { const A = __app; A.start(1, {}, 0); A.G.lives = 1; A.G.p.hp = 0; A.G.p.st = 'lie'; A.G.p.t = 0; A.step(100); }); await shot('over');
    await A(() => { const A = __app; A.start(6, { score: 51230, kills: 61, maxCombo: 42, time: 24000 }, 2); A.G.p.inv = 1e6; A.stick.x = 1; for (let i = 0; i < 2000 && !A.G.en.some((e) => e.boss && e.st === 'walk' && !e.enter); i++) A.step(1); A.stick.x = 0; A.G.p.inv = 0; const e = A.G.en.find((e) => e.boss); e.hp = 1; for (let i = 0; i < 900 && !A.G.end; i++) { const p = A.G.p; if (!A.cut) { p.x = e.x - 44; p.z = e.z; p.face = 1; p.y = 0; A.tap.A = 12; } A.step(1); } A.step(230); A.render(); }); await shot('win');
    await A(() => { __app.step(200); }); await shot('clear');
    safe(false); const q = await open({ ...dev, viewport: { width: 430, height: 739 } }); await q.evaluate(() => { __app.render(); }); await shot('safari-title', q); await q.evaluate(() => { const A = __app; A.start(0, {}, 0); A.step(200); A.render(); }); await shot('safari-play', q);
  } catch (e) { console.log('STOP', e.stack); code = 1; }
  console.log('errors', errs.length, errs.join(' / ')); await b.close(); safe(false); srv.kill(); process.exit(code || (errs.length ? 1 : 0));
})();
