// 公開したページそのものを確かめる (記録はこのブラウザーの中だけ)
const pw = require('playwright'), fs = require('fs'), B = process.env.PART.split('-')[0]; fs.mkdirSync('out', { recursive: true });
const U = 'https://kakugawari.github.io/abaretabi/', res = [], errs = [], ok = (v, m) => { res.push(!!v); console.log(v ? 'OK  ' : 'NG  ', m); };
(async () => {
  const b = await pw[B].launch(), c = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(U); await p.waitForFunction(() => window.__app && __app.ready);
  const i = await p.evaluate(() => ({ b: PWA.build, t: document.title, ver: document.getElementById('ver').textContent })); ok(i.b === process.env.BUILD && i.t === 'おすべり侍 あばれ旅', `新しい版とタイトル ${JSON.stringify(i)}`);
  for (const f of ['app.js', 'index.html', 'styles.css', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'fonts/yuji-boku.woff2']) { const r = await p.request.get(U + f); ok(r.status() === 200 && Buffer.compare(await r.body(), fs.readFileSync('abaretabi/' + f)) === 0, `${f} がマージした物と同じ`); }
  const m = await (await p.request.get(U + 'manifest.json')).json(); ok(m.short_name === 'あばれ旅' && m.name === 'おすべり侍 あばれ旅', `ホーム画面の名前「${m.short_name}」`);
  await p.waitForTimeout(1500); await p.screenshot({ path: 'out/live-title.jpg', type: 'jpeg', quality: 82 });
  await p.tap('#start'); ok(await p.evaluate(() => __app.mode === 'play'), 'タイトルの「はじめる」で始まる');
  await p.waitForFunction(() => __app.G.time > 30); await p.evaluate(() => { __app.still = true; });
  const q = await p.evaluate(() => { const A = __app, x = A.G.p.x; A.stick.x = 1; A.step(60); A.stick.x = 0; const e = A.G.en.length; A.step(1); A.render(); return { from: x, to: A.G.p.x, en: e }; }); ok(q.to > q.from + 20, `歩けて、敵も出る ${JSON.stringify(q)}`);
  await p.screenshot({ path: 'out/live-play.jpg', type: 'jpeg', quality: 82 });
  await p.evaluate(() => navigator.serviceWorker.ready).catch(() => {}); await p.waitForTimeout(2500);
  if (B === 'chromium') { await c.setOffline(true); await p.reload(); ok(await p.waitForFunction(() => window.__app && __app.ready && [...document.fonts].every((f) => f.status === 'loaded')).then(() => true, () => false), '電波なしで開き直しても、同じ字で用意ができる'); await c.setOffline(false); }
  const h = await c.newPage(); await h.goto('https://kakugawari.github.io/'); await h.waitForTimeout(2500); const a = h.locator('a[href*="abaretabi"]').first(); ok(await a.count() === 1, `アプリ一覧に出る (${(await a.textContent()).trim()})`); await a.scrollIntoViewIfNeeded(); await h.waitForTimeout(800); ok(await a.locator('img').evaluate((e) => e.complete && e.naturalWidth > 0).catch(() => false), '一覧のアイコンの絵が出る'); await h.screenshot({ path: 'out/live-list.jpg', type: 'jpeg', quality: 82 });
  ok(!errs.length, 'エラー 0 ' + errs.join(' / ')); console.log('RESULT', res.filter((x) => !x).length, 'ng'); await b.close(); process.exit(res.every((x) => x) ? 0 : 1);
})().catch((e) => { console.log('STOP', e.stack); process.exit(1); });
