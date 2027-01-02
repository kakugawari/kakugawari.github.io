// 公開したページそのものを確かめる (記録はこのブラウザーの中だけ)
const pw = require('playwright'), fs = require('fs'), B = process.env.PART.split('-')[0]; fs.mkdirSync('out', { recursive: true });
const U = 'https://kakugawari.github.io/shizuka/', res = [], errs = [], ok = (v, m) => { res.push(!!v); console.log(v ? 'OK  ' : 'NG  ', m); };
(async () => {
  const b = await pw[B].launch(), c = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await c.newPage(); p.setDefaultTimeout(30000); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(U); await p.waitForFunction(() => window.__app); const i = await p.evaluate(() => ({ b: PWA.build, t: document.title, ver: document.getElementById('ver').textContent })); ok(i.b === process.env.BUILD && i.t === '静かの海', `新しい版とタイトル ${JSON.stringify(i)}`);
  for (const f of ['app.js', 'index.html', 'styles.css', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) { const r = await p.request.get(U + f); ok(r.status() === 200 && Buffer.compare(await r.body(), fs.readFileSync('shizuka/' + f)) === 0, `${f} がマージした物と同じ`); }
  const m = await (await p.request.get(U + 'manifest.json')).json(); ok(m.short_name === '静かの海' && m.display === 'standalone', `ホーム画面の名前「${m.short_name}」`);
  await p.waitForTimeout(800); await p.screenshot({ path: 'out/live-title.jpg', type: 'jpeg', quality: 85 });
  const play = async (q, n) => { await q.tap('#bg'); await q.waitForFunction(() => __app.mode === 'ready' && __app.ep > .3); await q.touchscreen.tap(215, 700); ok(await q.waitForFunction(() => __app.mode === 'play' && __app.g.t > .5 && __app.g.y < 215, null, { timeout: 15000 }).then(() => true, () => false), n); };
  await play(p, '「はじめる」から遊び始められて、着陸船が動く'); await p.screenshot({ path: 'out/live-play.jpg', type: 'jpeg', quality: 85 });
  // 1 面を、落ちる速さを見ながら降りる (時計は止めて進める)
  const w = await p.evaluate(() => { const a = __app; a.still = true; a.ready(0); for (let k = 0; k < 40; k++) a.tick(1 / 120, 0); return a.mode; }); await p.touchscreen.tap(215, 700);
  const e = await p.evaluate(() => { const a = __app; for (let k = 0; k < 6000 && a.mode === 'play'; k++) { const g = a.g; a.inp.on = g.vy < -Math.min(34, 2.5 + Math.max(0, g.y - 6) * .28); a.inp.x = a.inp.x0 = 0; a.tick(1 / 120, 0); } a.inp.on = false; for (let k = 0; k < 330; k++) a.tick(1 / 120); PWA.flush(); a.still = false; return { m: a.mode, yen: a.sv.yen, s: JSON.parse(localStorage.getItem('kakugawari:shizuka')).app.yen }; }); ok(w === 'ready' && e.m === 'win' && e.yen > 0 && e.s === e.yen, `着陸するとお金がもらえて、記録に残る ${JSON.stringify(e)}`);
  await p.evaluate(() => navigator.serviceWorker.ready).catch(() => {}); await p.waitForTimeout(2500);
  if (B === 'chromium') { await p.close(); await c.setOffline(true); const z = await c.newPage(); z.on('pageerror', (e) => errs.push(e.message)); await z.goto(U); ok(await z.evaluate(() => __app.sv.yen) === e.yen, '電波なしで閉じて開き直しても開けて、お金も残っている'); await play(z, '電波なしでも遊べる'); await c.setOffline(false); }
  const h = await c.newPage(); await h.goto('https://kakugawari.github.io/'); const a = h.locator('a[href*="shizuka"]').first(); await a.waitFor().catch(() => {}); ok(await a.count() === 1, `アプリ一覧に出る (${(await a.textContent()).trim()})`); await a.scrollIntoViewIfNeeded(); await h.waitForTimeout(1200); ok(await a.locator('img').evaluate((e) => e.complete && e.naturalWidth > 0).catch(() => false), '一覧のアイコンの絵が出る'); await h.screenshot({ path: 'out/live-list.jpg', type: 'jpeg', quality: 85 });
  ok(!errs.length, 'エラー 0 ' + errs.join(' / ')); console.log('RESULT', res.filter((x) => !x).length, 'ng'); await b.close(); process.exit(res.every((x) => x) ? 0 : 1);
})().catch((e) => { console.log('STOP', e.stack); process.exit(1); });
