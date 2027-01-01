const pw = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
const B = process.env.PART; fs.mkdirSync('out', { recursive: true });
// iPhone の安全域 (上 59・下 34) をまねる。確認用の写しだけ
const css = 'issen/styles.css', raw = fs.readFileSync(css, 'utf8'); const safe = (on) => fs.writeFileSync(css, on ? raw.replace('env(safe-area-inset-bottom,0px)', '34px').replace('env(safe-area-inset-top,0px)', '59px') : raw);
const srv = spawn('node', ['tools/serve.js', '8123'], { stdio: 'ignore' }); const U = 'http://localhost:8123/issen/';
(async () => { let code = 0;
  await new Promise(r => setTimeout(r, 1200)); const b = await pw[B].launch(); const errs = [];
  const dev = { viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' };
  const open = async (o = dev) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); await p.goto(U, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); return p; };
  try {
    safe(true); const p = await open(); let i = 0; const shot = (n, q = p) => q.screenshot({ path: `out/${String(++i).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 85 });
    const A = (f, a) => p.evaluate(f, a);
    await shot('title');
    await A(() => { const A = __app; A.store.set('run', { stage: 6, sk: { fire: 1 }, score: 10, hp: 3, mhp: 5, df: 1 }); A.title(); }); await p.waitForTimeout(200); await shot('title2');
    await p.tap('#go'); await p.waitForTimeout(900); await shot('banner');
    await A(() => { window.__ev = (n, x, y) => { const c = document.getElementById('c'), r = c.getBoundingClientRect(); c.dispatchEvent(new PointerEvent(n, { pointerId: 7, isPrimary: true, bubbles: true, clientX: r.left + x * __app.geo.S, clientY: r.top + y * __app.geo.S })); };
      window.__go = (n, sk, df) => { const A = __app; A.store.set('run', { stage: n, sk, score: n * 1240 + 310, hp: 4, mhp: 5, df }); A.title(); document.getElementById('ct').click(); }; window.__put = (l, p) => { const A = __app; A.ban = null; Object.assign(A.P, p); A.P.inv = 0; A.es = l.map(([k, x, y, f = 1.5, w = 0]) => ({ ...A.TY[k], k, x, y, hp: A.TY[k].hp, mh: A.TY[k].hp, f, sp0: 0, cd: 99, w, wb: x, ga: f, burn: 0, sm: 5 })); A.wave = 1; };
      const A = __app; A.frozen = true; __go(3, { wide: 1, long: 4 }, 0); const T = A.geo.TOP; 
      __put([['k', 90, T + 130], ['k', 200, T + 90], ['k', 300, T + 160], ['k', 230, T + 260], ['t', 110, T + 290, 3], ['k', 300, T + 400]], { x: 190, y: A.geo.BOT - 70 });
      __ev('pointerdown', 190, A.geo.BOT - 70); for (const [x, y] of [[250, 470], [300, 400], [230, 260], [300, 160], [200, 90], [90, 130], [60, 200]]) __ev('pointermove', x, T + y); }); await p.waitForTimeout(250); await shot('line');
    await A(() => { const A = __app, T = A.geo.TOP; __ev('pointermove', 110, T + 290); __ev('pointermove', 130, T + 360); __ev('pointerup', 0, 0); for (let i = 0; i < 400 && A.ph !== 'hold'; i++) A.step(1 / 60); for (let i = 0; i < 24; i++) A.step(1 / 60); }); await p.waitForTimeout(150); await shot('issen');
    await A(() => { const A = __app; __go(9, { fire: 2, wide: 1 }, 1); const T = A.geo.TOP;  __put([['D', 205, T + 190, 1.2], ['y', 80, T + 330, .4, .5], ['k', 320, T + 360, 2.4, .5], ['u', 340, T + 90, 2, .5]], { x: 180, y: A.geo.BOT - 60 }); A.es[0].hp = 21; A.es[0].mh = 32; A.zo.push({ x: 180, y: A.geo.BOT - 60, r: 58, t: .5, T: 1 }); }); await p.waitForTimeout(200); await shot('boss');
    await A(() => { const A = __app; __go(1, {}, 2); const T = A.geo.TOP; __put([['t', 120, T + 140], ['n', 260, T + 200], ['b', 180, T + 300], ['o', 300, T + 380]], { x: 120, y: A.geo.BOT - 40 }); A.ban = { t: 2.4, a: '', b: '援軍がきた！ いそいで斬れ！' }; }); await p.waitForTimeout(200); await shot('night');
    for (const s of [2, 3]) { await A((s) => { const A = __app; __go(s, {}, 1); const T = A.geo.TOP;  __put([['u', 120, T + 140], ['k', 260, T + 200], ['y', 180, T + 320]], { x: 120, y: A.geo.BOT - 60 }); }, s); await p.waitForTimeout(150); await shot('st' + s); }
    await A(() => { const A = __app; __go(3, { fire: 1 }, 1);  A.es = []; A.clear(); }); await p.waitForTimeout(200); await shot('pick');
    await A(() => { const A = __app; __go(3, { fire: 1, jump: 2, long: 1 }, 1); }); await p.tap('#pz'); await p.waitForTimeout(150); await shot('pause');
    await A(() => { const A = __app; __go(4, {}, 1); A.hp = 0; A.over(); }); await p.waitForTimeout(1200); await shot('over');
    await A(() => { const A = __app; __go(9, {}, 1); A.es = []; A.clear(); }); await p.waitForTimeout(200); await shot('goal');
    const live = await A(async () => { const A = __app; __go(8, { fire: 1, bun: 1 }, 2); A.frozen = false; let n = 0, mx = 0, l = performance.now(); const t = l; while (performance.now() - t < 15000) { await new Promise(requestAnimationFrame); const q = performance.now(); mx = Math.max(mx, q - l); l = q; n++; A.hp = 99; if (n % 50 === 0 && !A.ph && A.es.length) { __ev('pointerdown', 0, 0); for (const e of A.es.slice(0, 6)) __ev('pointermove', e.x, e.y); } if (n % 50 === 20) __ev('pointerup', 0, 0); } return { fps: n / 15, max: mx, wave: A.wave, score: A.score, mode: A.mode }; }); console.log('live', JSON.stringify(live));
    const s = await open({ ...dev, viewport: { width: 375, height: 667 } }); await shot('small-title', s); await s.tap('#go'); await s.waitForTimeout(3200); await shot('small-play', s);
    safe(false); const q = await open({ ...dev, viewport: { width: 430, height: 739 } }); await shot('safari-title', q); await q.tap('#go'); await q.waitForTimeout(3200); await shot('safari-play', q);
    const d = await open({ ...dev, colorScheme: 'dark' }); await shot('dark', d);
  } catch (e) { console.log('STOP', e.stack); code = 1; }
  console.log('errors', errs.length, errs.join(' / ')); fs.writeFileSync('out/log.txt', JSON.stringify(errs)); await b.close(); srv.kill(); process.exit(code || (errs.length ? 1 : 0));
})();
