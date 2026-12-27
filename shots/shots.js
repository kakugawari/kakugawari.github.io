const { chromium, devices } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
fs.mkdirSync('out', { recursive: true });
// 確認用の写しにだけ、中身をのぞく口を足す
const src = fs.readFileSync('bowling/app.js', 'utf8');
fs.writeFileSync('bowling/app.js', src.replace('window.__g = { ballM, ballTex, G,', 'window.__g = { scene, cam, T, tex, laneT, ballT, pinG, pinM, pinO, ballO, ballG, gl, maskM, maskT, fx, ballM, ballTex, G,'));
const srv = spawn('node', ['tools/serve.js', '8123'], { stdio: 'inherit' });
const U = 'http://localhost:8123/bowling/';
(async () => {
  await new Promise(r => setTimeout(r, 1500));
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const dev = { ...(devices['iPhone 16 Plus'] || devices['iPhone 13']), viewport: { width: 430, height: 932 }, screen: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
  delete dev.defaultBrowserType;
  const errs = [];
  const open = async (init, safe = true, o = dev) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    if (init) await p.addInitScript(init);
    if (safe) { const d = await c.newCDPSession(p); try { await d.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34 } }); } catch (e) { console.log('safe area:', e.message); } }
    await p.goto(U, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); return p; };
  const PART = process.env.PART;
  try {
    if (PART === 'phone') {
    const p = await open(() => { window.__test = window.__noloop = true; });
    let i = 0; const shot = async n => { await p.evaluate(() => __g.draw()); await p.screenshot({ path: `out/${String(++i).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 88 }); };
    const run = (n, k = 60) => p.evaluate(([n, k]) => { for (let i = 0; i < n; i++) __g.tick(1 / k); }, [n, k]);
    await run(200); await shot('title');
    await p.tap('#howB'); await shot('how'); await p.tap('#howX');
    await p.tap('#bookB'); await shot('book'); await p.tap('#bookX');
    await p.tap('[data-m="3"]'); await shot('duo3');
    await p.tap('#duoGo'); await run(90); await p.waitForTimeout(500); await shot('aim3');
    const settle = () => p.evaluate(() => { const { G, tick } = __g; let n = 0; while (G.st === 'roll' && n++ < 1500) tick(1 / 60); if (G.skip) G.skip(); while (G.st === 'sweep' && n++ < 2500) tick(1 / 60); });
    const thr = (x, sp) => p.evaluate(([x, sp]) => { __g.G.x = x; __g.shoot(sp, 0, 0); }, [x, sp]);
    await thr(.06, 7.5); await run(100); await shot('roll'); await run(45); await shot('hit'); await run(25); await shot('hit2'); await p.evaluate(() => { let n = 0; while (__g.G.st === 'roll' && n++ < 900) __g.tick(1 / 60); }); await p.waitForTimeout(700); await run(20); await shot('judge');
    await settle(); await thr(-.05, 8); await settle(); await run(30); await p.waitForTimeout(300); await shot('second');
    await p.evaluate(() => { let k = 0; while (__g.G.st === 'aim' && k++ < 70) { __g.G.x = [.06, -.05, .11, -.2][k % 4]; __g.shoot(7.5, 0, 0); let n = 0; while (__g.G.st === 'roll' && n++ < 1500) __g.tick(1 / 60); if (__g.G.skip) __g.G.skip(); while (__g.G.st === 'sweep' && n++ < 2500) __g.tick(1 / 60); } });
    await run(60); await p.waitForTimeout(500); await shot('end3');
    await p.tap('#home2'); await p.tap('[data-m="2"]'); await p.tap('#duoGo'); await run(60); await p.waitForTimeout(2200); await shot('aim2');
    await p.evaluate(() => { __g.show(1, '時速 28km'); }); await p.waitForTimeout(900); await run(35); await shot('strike1');
    await p.evaluate(() => { __g.show(3, '時速 28km'); }); await p.waitForTimeout(1100); await run(45); await shot('strike3');
    await p.tap('#menuB'); await shot('menu'); await p.tap('#home');
    }
    if (PART === 'live') {
    // ふつうに動かす (止めない版): 本物の指で 3 投
    const q = await open(() => { window.__test = true; window.__ev = []; for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(k, e => __ev.push([k.slice(7), Math.round(e.timeStamp), Math.round(e.clientY)]), true); });
    await q.evaluate(() => { const r = __g.gl.render; let l = -1e9; __g.gl.render = (...a) => { if (performance.now() - l > 6000) { l = performance.now(); r.apply(__g.gl, a); } }; });   // 絵は 6 秒に 1 回だけ
    await q.tap('[data-m="1"]'); await q.tap('#duoGo'); await q.waitForTimeout(1500);
    const d = await q.context().newCDPSession(q);
    // 描画が遅い (CPU) ので、指の動きの時刻をこちらで付けて、待たずに続けて送る
    for (let k = 0; k < 2; k++) {
      await q.waitForFunction(() => __g.G.st === 'aim', null, { timeout: 120000 });
      const t0 = Date.now() / 1000, ev = [['touchStart', 215, 620, 0]]; for (let i = 1; i <= 5; i++) ev.push(['touchMove', 215 + i * 3, 620, i * .02]); for (let i = 1; i <= 7; i++) ev.push(['touchMove', 230, 620 - i * 30, .3 + i * .014]); ev.push(['touchEnd', 0, 0, .41]);
      await Promise.all(ev.map(([type, x, y, t]) => d.send('Input.dispatchTouchEvent', { type, timestamp: t0 + t, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })));
      console.log('ev', JSON.stringify(await q.evaluate(() => window.__ev.splice(0))));
      console.log('指で投げた', k, await q.evaluate(() => [__g.G.st, __g.G.sp, __g.G.x, document.getElementById('hint').textContent])); if (k === 0) { await q.waitForTimeout(2500); await q.screenshot({ path: 'out/live.png' }); }
    }
    await q.waitForFunction(() => __g.G.st === 'aim', null, { timeout: 120000 }); console.log('live', await q.evaluate(() => JSON.stringify(__g.G.pl[0].f)));
    // Safari のタブ (低い画面)
    const s = await open(() => { window.__test = window.__noloop = true; }, false, { ...dev, viewport: { width: 430, height: 739 } });
    await s.evaluate(() => { __g.tick(.01); __g.draw(); }); await s.screenshot({ path: 'out/safari-title.png' });
    await s.tap('[data-m="3"]'); await s.screenshot({ path: 'out/safari-duo.png' }); await s.tap('#duoX'); await s.tap('#howB'); await s.screenshot({ path: 'out/safari-how.png' });
    }
    if (PART === 'moyo') await require('./moyo.js')(b, U, open, dev);
    if (PART === 'diag') await require('./diag.js')(b, U, open, dev);
    if (PART === 'icon') await require('./icon.js')(b, U, open);
  } catch (e) { console.log('FAIL', e.stack); process.exitCode = 1; }
  console.log('errors', JSON.stringify(errs)); await b.close(); srv.kill();
})();
