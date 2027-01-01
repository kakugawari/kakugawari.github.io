const pw = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
const B = process.env.PART; fs.mkdirSync('out', { recursive: true });
// iPhone の安全域 (上 59・下 34) をまねる。確認用の写しだけ
const css = 'yasaistadium/styles.css', raw = fs.readFileSync(css, 'utf8'); const safe = (on) => fs.writeFileSync(css, on ? raw.replace('env(safe-area-inset-bottom,0px)', '34px').replace('env(safe-area-inset-top,0px)', '59px') : raw);
const srv = spawn('node', ['tools/serve.js', '8123'], { stdio: 'ignore' }); const U = 'http://localhost:8123/yasaistadium/';
(async () => { let code = 0;
  await new Promise(r => setTimeout(r, 1200)); const b = await pw[B].launch(); const errs = [];
  const dev = { viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' };
  const open = async (o = dev) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); await p.goto(U, { waitUntil: 'load' }); await p.waitForTimeout(400); return p; };
  try {
    safe(true); const p = await open(); let i = 0; const shot = (n, q = p) => q.screenshot({ path: `out/${String(++i).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 85 });
    const A = (f, a) => p.evaluate(f, a); const paint = () => A(() => { for (let i = 0; i < 40; i++) __app.camera(1 / 30); __app.draw(); });
    await shot('home');
    await p.tap('#play'); await p.waitForTimeout(700); await shot('playball');
    await A(() => { const A = __app; A.frozen = true; A.startMatch(0, { ix: [2, 0], on: [0, null, null] }); A.frozen = true; A.pitch(0, 0, 0); while (A.M.t < A.M.p.W + A.M.p.T * .72) A.step(1 / 120); }); await p.waitForTimeout(1600); await paint(); await shot('bat');
    await A(() => { const A = __app; A.M.sw = { t: 0 }; A.M.bx = 0; let n = 0; while (!A.contact(0, 0) && n++ < 50); Object.assign(A.M.bl, { vx: 7, vy: 24, vz: 7 }); for (let i = 0; i < 80; i++) { A.step(1 / 60); A.camera(1 / 60); } }); await p.waitForTimeout(1600); await A(() => __app.draw()); await shot('run');
    await A(() => { const A = __app; A.startMatch(3, { half: 1, outs: 1 }); A.frozen = true; for (let i = 0; i < 30; i++) A.step(1 / 60); }); await p.waitForTimeout(1600); await paint(); await shot('pitching');
    await A(() => { const A = __app; A.M.p = { ty: 0, aim: 0, bend: 0, off: 0, W: .62, T: 1, pw: 1 }; A.M.sw = { t: 0 }; A.M.bx = 0; let n = 0; while (!A.contact(0, 0) && n++ < 50); Object.assign(A.M.bl, { vx: -9, vy: 21, vz: 11 }); for (let i = 0; i < 60; i++) { A.step(1 / 60); A.camera(1 / 60); } }); await p.waitForTimeout(1600); await A(() => __app.draw()); await shot('field');
    await A(() => { const A = __app; A.startMatch(6, { on: [0, 1, 2], ix: [3, 0] }); A.frozen = true; A.M.p = { ty: 0, aim: 0, bend: 0, off: 0, W: .62, T: 1, pw: 1 }; A.M.sw = { t: 0 }; let n = 0; while (!A.contact(0, 0) && n++ < 50); Object.assign(A.M.bl, { vx: 3, vy: 33, vz: 17 }); for (let i = 0; i < 400 && !A.M.bl.over; i++) { A.step(1 / 60); A.camera(1 / 60); } for (let i = 0; i < 15; i++) { A.step(1 / 60); A.camera(1 / 60); } A.draw(); }); await p.waitForTimeout(450); await shot('homerun');
    await A(() => { const A = __app; A.AUTO = 1; A.S.win = 0; do { A.startMatch(0); A.frozen = true; while (A.M) A.step(1 / 60); } while (!A.S.win); A.AUTO = 0; }); await p.waitForTimeout(300); await shot('end'); await p.tap('#eo');
    await A(() => { const A = __app; A.S.coin = 3000; for (const q of A.PL.slice(9, 20)) A.S.own[q[0]] = 2; A.S.win = 4; A.show('home'); }); await p.waitForTimeout(200); await shot('home4');
    await p.tap('#nav [data-t="team"]'); await p.tap('#auto'); await p.waitForTimeout(150); await shot('team'); await A(() => { document.getElementById('page').scrollTop = 1e5; }); await p.waitForTimeout(150); await shot('zukan');
    await p.tap('#nav [data-t="gacha"]'); await p.waitForTimeout(200); await shot('gacha');
    await p.tap('#g10'); for (let k = 0; k < 3; k++) { await p.tap('#gc'); await p.waitForTimeout(60); } await p.waitForSelector('#ov .cta', { timeout: 60000 }); await shot('pull'); await p.tap('#ov .cta'); await p.waitForTimeout(200); await shot('pull10'); await p.tap('#gk');
    await p.tap('#nav [data-t="set"]'); await p.waitForTimeout(150); await shot('set'); await A(() => { document.getElementById('page').scrollTop = 1e5; }); await shot('set2');
    // ふつうに動かす: 30 秒、コンピュータどうしで (描きながら)
    const live = await A(async () => { const A = __app; A.AUTO = 1; A.startMatch(1); let n = 0; const t = performance.now(); let d = 0; while (performance.now() - t < 30000) { await new Promise(requestAnimationFrame); n++; } for (let i = 0; i < 30; i++) { const s = performance.now(); A.draw(); d += performance.now() - s; } const m = A.M; A.AUTO = 0; return { fps: n / 30, draw: d / 30, inn: m && m.inn, outs: m && m.outs, ix: m && m.ix.join() }; }); console.log('live', JSON.stringify(live));
    const s = await open({ ...dev, viewport: { width: 375, height: 667 } }); await shot('small-home', s); await s.tap('#play'); await s.waitForTimeout(2600); await shot('small-bat', s);
    safe(false); const q = await open({ ...dev, viewport: { width: 430, height: 739 } }); await shot('safari-home', q); await q.tap('#play'); await q.waitForTimeout(2600); await shot('safari-bat', q);
  } catch (e) { console.log('STOP', e.stack); code = 1; }
  console.log('errors', errs.length, errs.join(' / ')); fs.writeFileSync('out/log.txt', JSON.stringify(errs)); await b.close(); srv.kill(); process.exit(code || (errs.length ? 1 : 0));
})();
