// 公開したページそのものを確かめる (記録はこのブラウザーの中だけ)
const pw = require('playwright'), fs = require('fs'), B = process.env.PART.split('-')[0]; fs.mkdirSync('out', { recursive: true });
const H = 'https://kakugawari.github.io/', U = H + 'hakoniwasuminuri/', S = H + 'suminuri/', Q = '?test&dye=256', res = [], errs = [], ok = (v, m) => { res.push(!!v); console.log(v ? 'OK  ' : 'NG  ', m); };
(async () => {
  const b = await pw[B].launch(), c = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = async () => { const p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => errs.push(e.message)); return p; };
  const same = async (p, dir) => { let n = 0; for (const f of fs.readdirSync(dir)) { if (!/\.(js|html|css|png)$/.test(f) || /^(app\.config|sw|ui-check|.*\.test)\.js$/.test(f)) continue; const r = await p.request.get(H + dir + '/' + f); if (r.status() !== 200 || Buffer.compare(await r.body(), fs.readFileSync(dir + '/' + f))) { console.log('違う', dir, f, r.status()); return 0; } n++; } return n; };
  const end = (p) => p.evaluate(() => { __app.run(90, 4); __app.auto = true; __app.run(4000, 8); __app.draw(.01); return [__app.mode, document.getElementById('win').textContent, document.getElementById('ri').textContent, document.getElementById('rr').textContent]; });
  // まず元の「すみぬり合戦」を開き、音と向きを変えて記録をつくる
  const s = await page(); await s.goto(S); await s.tap('#go'); await s.tap('#pause'); await s.tap('#sSnd'); await s.tap('#sLook'); await s.evaluate(() => { PWA.flush(); return navigator.serviceWorker.ready.then(() => 1); }); await s.waitForTimeout(1500); await s.close();
  const p = await page(); await p.goto(U); await p.waitForFunction(() => window.__app); const rec = () => p.evaluate(() => localStorage.getItem('kakugawari:suminuri')), r0 = await rec(); ok(r0 && /"snd":0/.test(r0), '元のすみぬり合戦に記録をつくった ' + r0);
  const i = await p.evaluate(() => ({ b: PWA.build, t: document.title, none: document.getElementById('none').hidden })); ok(i.b === process.env.BUILD && i.t === 'はこにわ すみぬり合戦' && i.none, '新しい版とタイトル ' + JSON.stringify(i));
  ok(await same(p, 'hakoniwasuminuri') > 7, 'ファイルとアイコンがマージした物と同じ'); ok(await same(p, 'suminuri') > 7, '元のすみぬり合戦のファイルは、そのまま');
  const m = await (await p.request.get(U + 'manifest.json')).json(); ok(m.short_name === 'はこすみぬり' && m.display === 'standalone', `ホーム画面の名前「${m.short_name}」`);
  const ic = await p.evaluate(async () => { const a = document.querySelector('link[rel="apple-touch-icon"]').href, r = await fetch(a), g = await createImageBitmap(await r.blob()); return [a, g.width, (document.querySelector('meta[name="apple-mobile-web-app-title"]') || {}).content]; }); ok(ic[1] === 180, 'ホーム画面のアイコン ' + ic);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500); await p.screenshot({ path: 'out/live-title.jpg', type: 'jpeg', quality: 88 });
  // ふつうの時計のまま、本物の指の合図で始める
  await p.tap('#go'); ok(await p.waitForFunction(() => __app.mode === 'play' && __app.left < 59.5, null, { timeout: 90000 }).then(() => 1, () => 0), 'ボタンから試合が始まり、時計が進む');
  const g = await page(); await g.goto(U + '?test'); await g.tap('#go'); await g.evaluate(() => { __app.run(90, 4); __app.auto = true; __app.run(1500, 4); __app.cam.yaw = __app.P1.yaw + Math.PI; __app.run(1); for (let k = 0; k < 20; k++) __app.draw(.03); }); await g.screenshot({ path: 'out/live-play.jpg', type: 'jpeg', quality: 88 }); await g.close();
  await p.goto(U + Q); await p.tap('#go'); const e = await end(p); ok(e[0] === 'over' && e[1], 'さいごまで遊べて、勝ち負けが出る ' + e.join(' / '));
  ok(await p.evaluate(() => { PWA.flush(); return !!localStorage.getItem('kakugawari:hakoniwasuminuri'); }), '記録が自分の場所に残る'); ok(await rec() === r0, '元のすみぬり合戦の記録は、そのまま');
  const h = await page(); await h.goto(H); const a = h.locator('a[href*="hakoniwasuminuri"]').first(); await a.waitFor().catch(() => {}); ok(await a.count() === 1, `アプリ一覧に出る (${(await a.textContent()).trim()})`); await a.scrollIntoViewIfNeeded(); await h.waitForTimeout(1200); ok(await a.locator('img').evaluate((e) => e.complete && e.naturalWidth > 0).catch(() => false), '一覧のアイコンの絵が出る'); await h.screenshot({ path: 'out/live-list.jpg', type: 'jpeg', quality: 88 }); ok(await h.locator('a[href*="/suminuri"],a[href^="suminuri"],a[href^="./suminuri"]').count() === 1, '元のすみぬり合戦も一覧にある'); await h.close();
  if (B === 'chromium') {
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); await p.waitForTimeout(2500); console.log('控え', await p.evaluate(() => caches.keys())); await p.close(); await c.setOffline(true);
    const z = await page(); await z.goto(U + Q); await z.tap('#go'); const f = await end(z); ok(f[0] === 'over', '電波なしで閉じて開き直しても、さいごまで遊べる ' + f.join(' / ')); await z.close();
    const y = await page(); await y.goto(S); ok(await y.evaluate(() => document.title === 'すみぬり合戦' || document.title) && await y.evaluate(() => localStorage.getItem('kakugawari:suminuri')) === r0, '元のすみぬり合戦も電波なしで開けて、記録もそのまま'); await c.setOffline(false);
  }
  ok(!errs.length, 'エラー 0 ' + errs.join(' / ')); console.log('RESULT', res.filter((x) => !x).length, 'ng'); await b.close(); process.exit(res.every((x) => x) ? 0 : 1);
})().catch((e) => { console.log('STOP', e.stack); process.exit(1); });
