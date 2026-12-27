/*
 * ボウリングの操作の確認。node tools/browser-check.js bowling で流れる。
 * CI の描画は CPU で遅いので、絵を描くくり返しは止め (__noloop)、時間は tick で自分で進める。
 */
module.exports = async function (page, t) {
  const saved = () => page.evaluate(() => { PWA.flush(); return (JSON.parse(localStorage.getItem('kakugawari:bowling') || '{}') || {}).app || {}; });
  const st = () => page.evaluate(() => window.__g.G.st);
  await page.addInitScript(() => {
    window.__test = window.__noloop = true;
    // いまの 1 投を最後まで進める (ころがる → 判定 → そうじ)
    window.__settle = () => {
      const { G, tick } = window.__g; let n = 0;
      while (G.st === 'roll' && n++ < 1500) tick(1 / 60);
      const down = G.dn; if (G.skip) G.skip();
      while (G.st === 'sweep' && n++ < 2500) tick(1 / 60);
      return { n, down, st: G.st };
    };
    // ねらいを少しずつ変えて、終わるまで投げる
    window.__game = () => {
      const { G, shoot } = window.__g; const turns = []; let k = 0;
      while (G.st === 'aim' && k < 80) { turns.push(G.c); G.x = [.06, -.05, .11, -.2, .02][k % 5]; shoot([7.5, 8.2, 6.6][k % 3], 0, 0); window.__settle(); k++; }
      return turns;
    };
  });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(t.URL, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__g);

  const root = await page.evaluate(() => {
    const c = document.getElementById('gl').getBoundingClientRect();
    return { h: innerHeight, body: document.body.clientHeight, top: c.top, bottom: c.bottom, bg: getComputedStyle(document.documentElement).backgroundColor, theme: document.querySelector('meta[name=theme-color]').content };
  });
  t.ok(root.top === 0 && root.bottom === root.h && root.body === root.h, `レーンの絵が画面のいちばん上から下まである (${root.top}〜${root.bottom} / ${root.h})`);
  t.ok(root.bg === 'rgb(58, 29, 18)' && root.theme === '#3a1d12', '下地と帯の色が同じこげ茶');

  // ひとりで: 本物の指の動き (よこに動かして、上にはらう)
  await page.locator('[data-m="1"]').tap();
  t.ok(await page.evaluate(() => document.getElementById('p2').hidden && document.getElementById('pc').hidden), 'ひとりでは、ボールを 1 つだけ選ぶ');
  await page.locator('#duoGo').tap();
  t.ok(await st() === 'aim', 'はじめる で投げる番になる');
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const y0 = root.h * .66;
  await touch('touchStart', 215, y0);
  for (let i = 1; i <= 8; i++) { await touch('touchMove', 215 + i * 6, y0); await page.waitForTimeout(16); }
  const aimed = await page.evaluate(() => window.__g.G.x);
  await page.waitForTimeout(150);
  for (let i = 1; i <= 6; i++) { await touch('touchMove', 263, y0 - i * 45); await page.waitForTimeout(12); }
  await touch('touchEnd');
  t.ok(aimed > .03, `指をよこに動かすとボールが動く (${aimed.toFixed(3)}m)`);
  const rolled = await page.evaluate(() => ({ st: window.__g.G.st, x: window.__g.G.x, sp: window.__g.G.sp }));
  t.ok(rolled.st === 'roll' && rolled.sp > 5, `上にはらうと投げる (${(rolled.sp || 0).toFixed(1)}m/s)`);
  t.ok(Math.abs(rolled.x - aimed) < .02, 'はらっている間にボールが横へずれない');
  const one = await page.evaluate(() => window.__settle());
  await page.waitForTimeout(800);   // はらった直後の 1 回目のタップを、Chromium が「流れを止めるタップ」と見なして捨てることがある
  t.ok(one.st === 'aim', `倒れたあと、次の投球になる (${one.n} コマ)`);
  await page.evaluate(() => window.__game());
  const end = await page.evaluate(() => { const { G, totals } = window.__g; return { st: G.st, shown: +document.getElementById('tot').textContent, sum: totals(G.pl[0].f)[9], open: !document.getElementById('end').hidden, f: JSON.stringify(G.pl[0].f) }; });
  t.ok(end.st === 'end' && end.open && end.shown === end.sum && end.sum > 0, `ひとりで 10 フレームを最後まで (${end.sum}点 ${end.f})`);
  let s = await saved();
  t.ok(s.best === end.sum && s.got.g1 === 1, `自己ベストと称号が、この置き場の名前で残る (${s.best}点、称号 ${Object.keys(s.got).length}こ)`);

  // 2人: 同じ色を選ぶと入れかわる
  await page.locator('#home2').tap();
  await page.locator('[data-m="2"]').tap();
  await page.locator('#b2 [data-b="4"]').tap();
  await page.locator('#b1 [data-b="4"]').tap();
  s = await saved();
  t.ok(s.ball === 4 && s.ball2 === 0, `2人のボールの色を別々に選べて、同じ色にはならない (${s.ball} と ${s.ball2})`);
  await page.locator('#duoGo').tap();
  const two = await page.evaluate(() => ({ turns: window.__game(), st: window.__g.G.st, b: window.__g.G.pl.map((p) => p.b), n: window.__g.G.pl.length }));
  t.ok(two.st === 'end' && two.n === 2 && two.b.join() === '4,0' && new Set(two.turns).size === 2, '2人で最後まで遊べる');

  // 3人
  await page.locator('#home2').tap();
  await page.locator('[data-m="3"]').tap();
  t.ok(await page.locator('#b3').isVisible(), '3人では、ボールを 3 つ選ぶ');
  await page.locator('#duoGo').tap();
  const order = await page.evaluate(() => window.__game().filter((c, i, a) => c !== a[i - 1]).slice(0, 6).join(''));
  const three = await page.evaluate(() => ({ st: window.__g.G.st, b: new Set(window.__g.G.pl.map((p) => p.b)).size, rows: document.querySelectorAll('#rank > div').length, fr: window.__g.G.pl.every((p) => p.f.every((f) => f.length)) }));
  t.ok(three.st === 'end' && order === '012012' && three.b === 3 && three.fr, `3人が順番に投げて最後まで遊べる (${order})`);
  const box = await page.evaluate(() => { const r = document.querySelector('#end .panel').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight }; });
  t.ok(three.rows === 3 && box.top >= 0 && box.bottom <= box.h, `3人の順位が画面におさまる (${Math.round(box.top)}〜${Math.round(box.bottom)} / ${box.h})`);

  // コンピュータ: 自分のあとに、ひとりでに投げる
  await page.locator('#home2').tap();
  await page.locator('[data-m="c"]').tap();
  await page.locator('#duoGo').tap();
  await page.evaluate(() => { const { G, shoot } = window.__g; while (G.c === 0 && G.st === 'aim') { shoot(7.5, 0, 0); window.__settle(); } });
  t.ok(await page.waitForFunction(() => window.__g.G.c === 1 && window.__g.G.st === 'roll', null, { timeout: 15000 }).then(() => true, () => false), 'コンピュータが自分で投げる');
  await page.evaluate(() => window.__settle());

  // メニューと記録
  await page.locator('#menuB').tap();
  const ver = await page.locator('#ver').textContent();
  t.ok(/^版 \S+/.test(ver), `メニューに版の番号が出る (${ver})`);
  await page.locator('#menu [data-t="snd"]').tap();
  await page.locator('#home').tap();
  await page.evaluate(() => PWA.flush());
  await page.goto(t.URL, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__g);
  const back = await page.evaluate(() => ({ snd: window.__g.S.snd, ball: window.__g.S.ball, best: window.__g.S.best, txt: document.getElementById('best').textContent, c: document.getElementById('bookC').textContent }));
  t.ok(back.snd === false && back.ball === 4 && back.best === end.sum && back.txt.includes(String(end.sum)), `開き直しても、設定・色・自己ベストが残る (${back.txt}、称号 ${back.c})`);

  for (const [open, id, close] of [['#howB', 'how', '#howX'], ['#bookB', 'book', '#bookX']]) {
    await page.locator(open).tap();
    const r = await page.evaluate((i) => { const q = document.querySelector('#' + i + ' .panel').getBoundingClientRect(); return { top: q.top, bottom: q.bottom, h: innerHeight }; }, id);
    t.ok(r.top >= 0 && r.bottom <= r.h, `${id === 'how' ? 'あそびかた' : '称号の一覧'}が画面におさまる (${Math.round(r.top)}〜${Math.round(r.bottom)} / ${r.h})`);
    await page.locator(close).tap();
  }
  t.ok(errs.length === 0, errs.length ? '遊んでいる間のエラー: ' + errs.join(' / ') : '遊んでいる間にエラーが出ない');
  await page.evaluate(() => localStorage.removeItem('kakugawari:bowling'));
};
