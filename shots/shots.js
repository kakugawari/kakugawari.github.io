const pw = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), B = process.env.PART; fs.mkdirSync('out', { recursive: true });
// iPhone の安全域 (上 59・下 34) をまねる。確認用の写しだけ
const css = 'shizuka/styles.css', raw = fs.readFileSync(css, 'utf8'); const safe = (on) => fs.writeFileSync(css, on ? raw.replace('env(safe-area-inset-bottom,0px)', '34px').replace('env(safe-area-inset-top,0px)', '59px') : raw);
const srv = spawn('node', ['tools/serve.js', '8123'], { stdio: 'ignore' }), U = 'http://localhost:8123/shizuka/';
const src = fs.readFileSync('shizuka/ui-check.js', 'utf8'), WAY = eval(src.match(/const WAY = (\[[\s\S]*?\]);/)[1]), ACT = [null, -1, -.5, 0, .5, 1, -.2, .2];
const mark = () => { const d = document.createElement('div'); d.innerHTML = '<i class="mk" style="position:absolute;left:0;right:0;top:0;height:59px;background:#0ff3;z-index:99;pointer-events:none"></i><i class="mk" style="position:absolute;left:0;right:0;bottom:0;height:34px;background:#0ff3;z-index:99;pointer-events:none"></i>'; document.body.append(...d.children); };
(async () => { let code = 0;
  await new Promise((r) => setTimeout(r, 1000)); const b = await pw[B].launch(), errs = [], res = []; const ok = (v, m) => { res.push(!!v); console.log(v ? 'OK ' : 'NG ', m); };
  const dev = { viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' };
  const open = async (o = dev) => { const c = await b.newContext(o), p = await c.newPage(); p.setDefaultTimeout(30000); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(U, { waitUntil: 'load' }); return p; };
  try {
    safe(true); const p = await open(); let i = 0; const A = (f, a) => p.evaluate(f, a); await A(() => { __app.still = true; __app.tick(.01); });
    const shot = async (n, q = p) => { await q.waitForTimeout(650); await q.screenshot({ path: `out/${String(++i).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 85 }); };
    const play = (st, from, to, draw = 1) => A(([w, A, from, to, d]) => { const a = __app, I = a.inp; for (const q of [...w].slice(from, to)) { const v = A[+q]; I.on = v !== null; I.x0 = 0; I.x = (v || 0) * 66; for (let k = 0; k < 12 && a.mode === 'play'; k++) a.tick(1 / 120, d && k === 11); } }, [WAY[st], ACT, from, to, draw]);
    const go = async (st) => { await A((i) => { __app.ready(i); for (let k = 0; k < 40; k++) __app.tick(1 / 120, 0); __app.tick(.001); }, st); await p.waitForTimeout(200); };
    await shot('title'); await A(mark); await shot('title-mark'); await A(() => document.querySelectorAll('.mk').forEach((e) => e.remove()));
    await p.tap('#bg'); await A(() => { for (let k = 0; k < 40; k++) __app.tick(1 / 120); }); await shot('ready');
    for (let st = 0; st < 10; st++) {
      await go(st); if ([3, 9].includes(st)) await shot('ready' + (st + 1)); await p.touchscreen.tap(215, 700); const n = WAY[st].length;
      const k = Math.round(n * .62); await play(st, 0, k); await shot('st' + (st + 1)); await play(st, k, n); const r = await A(() => { __app.inp.on = false; for (let k = 0; k < 330; k++) __app.tick(1 / 120, k > 325); return [__app.mode, __app.g.end]; });
      ok(r[0] === 'win', `${st + 1} 面に着陸 ${JSON.stringify(r[1])}`); if ([0, 5, 9].includes(st)) await shot('win' + (st + 1));
    }
    await p.tap('#win .kb'); await A(() => { for (let k = 0; k < 200; k++) __app.tick(1 / 120); }); await shot('hangar'); await p.locator('#sh button').nth(7).tap(); await A(() => __app.tick(.01)); await shot('hangar-gekko'); await p.tap('#h1'); await p.locator('#sh button').nth(4).tap(); await A(() => __app.tick(.01)); await shot('hangar-fire'); await A(mark); await shot('hangar-mark'); await A(() => document.querySelectorAll('.mk').forEach((e) => e.remove()));
    await p.tap('#hb'); await p.tap('#wx'); await shot('list'); await A(mark); await A(() => { document.getElementById('list').scrollTop = 999; }); await shot('list-mark'); await A(() => document.querySelectorAll('.mk').forEach((e) => e.remove()));
    await p.locator('#rows button').nth(1).tap(); await A(() => { for (let k = 0; k < 40; k++) __app.tick(1 / 120); }); await p.touchscreen.tap(215, 700); await A(() => { for (let k = 0; k < 2000 && __app.mode === 'play'; k++) __app.tick(1 / 120, 0); for (let k = 0; k < 70; k++) __app.tick(1 / 120); }); await shot('fail');
    safe(false); const q = await open({ ...dev, viewport: { width: 430, height: 739 } }); await shot('safari-title', q); await q.tap('#title .kb'); await shot('safari-hangar', q);
    // 電波なし: 一度開いたあと、つながらなくても始められて遊べる
    if (B === 'chromium') { require('child_process').execFileSync('node', ['tools/build-site.js', '_site', 'shots00']); const S2 = require('http').createServer((q, r) => { let f = '_site' + decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png' }[f.split('.').pop()] || 'text/plain' }); r.end(d); }); }).listen(8124), U = 'http://localhost:8124/shizuka/'; // 公開と同じ形 (先に取っておく一覧あり)
      const c = await b.newContext({ ...dev, serviceWorkers: 'allow' }), o = await c.newPage(); o.on('pageerror', (e) => errs.push(e.message)); await o.goto(U); await o.evaluate(() => navigator.serviceWorker.ready); await o.waitForTimeout(1500); await o.close(); await c.setOffline(true); const z = await c.newPage(); z.on('pageerror', (e) => errs.push(e.message)); await z.goto(U); await z.tap('#bg'); await z.waitForTimeout(500); await z.touchscreen.tap(215, 700); ok(await z.waitForFunction(() => __app.mode === 'play' && __app.g.t > .3, null, { timeout: 8000 }).then(() => true, () => false), '電波なしで閉じて開き直しても、始めて遊べる'); await shot('offline', z); S2.close(); }
    const r = await p.request.get('https://kakugawari.github.io/shizuka/'), g = await p.request.get('https://api.github.com/repos/kakugawari/shizuka'); console.log('まだ使われていない住所', r.status(), g.status());
  } catch (e) { console.log('STOP', e.stack); code = 1; }
  console.log('errors', errs.length, errs.join(' / ')); await b.close(); safe(false); srv.kill(); process.exit(code || (errs.length || res.some((x) => !x) ? 1 : 0));
})();
