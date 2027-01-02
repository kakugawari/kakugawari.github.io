const pw = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'), http = require('http'), B = process.env.PART; fs.mkdirSync('out', { recursive: true });
const ID = 'hakoniwasuminuri', css = ID + '/styles.css', raw = fs.readFileSync(css, 'utf8');
// iPhone の安全域 (上 59・下 34) をまねる。確認用の写しだけ
fs.writeFileSync(css, raw.replace('env(safe-area-inset-bottom,0px)', '34px').replace('env(safe-area-inset-top,0px)', '59px'));
const srv = spawn('node', ['tools/serve.js', '8123'], { stdio: 'ignore' }), U = `http://localhost:8123/${ID}/`;
const mark = () => { const d = document.createElement('div'); d.innerHTML = '<i class="mk" style="position:absolute;left:0;right:0;top:0;height:59px;background:#0ff5;z-index:99;pointer-events:none"></i><i class="mk" style="position:absolute;left:0;right:0;bottom:0;height:34px;background:#0ff5;z-index:99;pointer-events:none"></i><i class="mk" style="position:absolute;left:152px;top:11px;width:126px;height:37px;border-radius:20px;background:#000;z-index:99;pointer-events:none"></i>'; document.body.append(...d.children); };
(async () => { let code = 0; await new Promise((r) => setTimeout(r, 1000)); const b = await pw[B].launch(), errs = []; 
  const dev = { viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' };
  try {
    const c = await b.newContext(dev), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    const A = (f, a) => p.evaluate(f, a); let i = 0; const shot = async (n) => { await A(() => { __app.draw(.0001); }); await p.waitForTimeout(350); await p.screenshot({ path: `out/${String(++i).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 88 }); console.log('shot', n); };
    for (let st = 0; st < 3; st++) {
      await p.goto(U + '?test'); await p.waitForFunction(() => window.__app); if (await A(() => document.getElementById('none').hidden === false)) throw Error('WebGL2 が無い');
      await A((st) => { __app.mem.st = st; __app.mem.v = 3; __app.loadStage(st); }, st); await p.evaluate(() => document.fonts.ready);
      await A(() => { document.getElementById('quit').click(); __app.run(300, 4); for (let k = 0; k < 3; k++) __app.draw(.03); }); await shot('title' + st);
      if (!st) { await A(mark); await shot('title-mark'); await A(() => document.querySelectorAll('.mk').forEach((e) => e.remove())); }
      await A(() => { __app.start(); __app.run(60, 4); for (let k = 0; k < 30; k++) __app.draw(.03); }); if (!st) await shot('ready'); await A(() => { __app.auto = true; __app.run(1500, 4); for (let k = 0; k < 8; k++) __app.draw(.03); }); await A(() => { __app.cam.yaw = __app.P1.yaw + Math.PI; __app.run(1); for (let k = 0; k < 20; k++) __app.draw(.03); }); await shot('play' + st);
      if (!st) { await A(mark); await shot('play-mark'); await A(() => document.querySelectorAll('.mk').forEach((e) => e.remove())); await p.tap('#pause'); await shot('pause'); await p.tap('#toMan'); await shot('man'); await p.tap('#manBack'); await p.tap('#resume'); }
      await A(() => { __app.left = 20; __app.run(1900, 4); for (let k = 0; k < 140; k++) __app.draw(.03); }); await shot('over' + st);
    }
    const q = await p.context().newPage();
    if (B === 'chromium') { // 電波なし: 一度開いたあと、つながらなくても始められて遊べる
      fs.writeFileSync(css, raw); execFileSync('node', ['tools/build-site.js', '_site', 'shots00']);
      const S2 = http.createServer((q, r) => { let f = '_site' + decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } const ty = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', woff2: 'font/woff2' }[f.split('.').pop()] || 'application/octet-stream'; r.writeHead(200, { 'content-type': ty }); fs.createReadStream(f).pipe(r); }).listen(8200);
      const V = `http://localhost:8200/${ID}/`, c2 = await b.newContext({ ...dev, serviceWorkers: 'allow' }), o = await c2.newPage(); await o.goto(V + '?dye=256'); await o.evaluate(() => navigator.serviceWorker.ready); await o.waitForTimeout(2000); await o.close(); S2.closeAllConnections(); S2.close(); await c2.setOffline(true);
      const z = await c2.newPage(); z.on('pageerror', (e) => errs.push(e.message)); await z.goto(V + '?dye=256'); await z.tap('#go'); await z.waitForFunction(() => __app.mode === 'play' && __app.left < 59.5, null, { timeout: 90000 }); const fo = await z.evaluate(() => [...document.fonts].map((f) => f.family + f.weight + f.status).join()); await z.screenshot({ path: 'out/99-offline.jpg', type: 'jpeg', quality: 85 }); console.log('OK 電波なしで開いて遊べる', fo, await z.evaluate(async () => (await caches.keys()).join()));
    }
  } catch (e) { console.log('STOP', e.stack); code = 1; }
  console.log('errors', errs.length, errs.join(' / ')); await b.close(); srv.kill(); process.exit(code || (errs.length ? 1 : 0)); })();
