/*
 * まるっこ大合戦の操作の確認。node tools/browser-check.js marukko で流れる。
 * タイトル → しゅつじん → 出撃ボタンで なかまが出る → 角のボタンと出撃ボタンが 画面に収まる
 */
module.exports = async function (page, t) {
  const vw = await page.evaluate(() => innerWidth);
  const vh = await page.evaluate(() => innerHeight);
  t.ok(await page.evaluate(() => document.getElementById('title').classList.contains('on')), 'はじめに タイトルが出る');

  await page.evaluate(() => window.__app.mk.start(0));
  await page.waitForTimeout(300);
  t.ok(await page.evaluate(() => document.getElementById('app').classList.contains('battle')), 'ステージ1が 始まる');

  // お金をためてから 1ばんの出撃ボタンを押す
  await page.evaluate(() => { window.__app.mk.B.money = 500; });
  const before = await page.evaluate(() => window.__app.mk.B.ally.length);
  await page.locator('#units .ub').first().tap();
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({ n: window.__app.mk.B.ally.length, money: Math.round(window.__app.mk.B.money) }));
  t.ok(after.n === before + 1 && after.money < 500, `出撃ボタンで なかまが出て お金が減る (${before}→${after.n}たい, お金 ${after.money})`);

  // 見張り役: 角のボタン・出撃ボタン・お金が 画面からはみ出さない
  for (const sel of ['#walletBtn', '#cannonBtn', '#units', '.money', '#pauseBtn']) {
    const b = await page.locator(sel).first().boundingBox();
    t.ok(b && b.x >= 0 && b.y >= 0 && b.x + b.width <= vw + 0.5 && b.y + b.height <= vh + 0.5,
      `${sel} が画面の中に収まる (${b && [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)].join(',')})`);
  }
  // 見張り役: 出撃ボタンは 10こ、指で押せる大きさ
  const ub = await page.evaluate(() => [...document.querySelectorAll('#units .ub')].map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height]; }));
  t.ok(ub.length === 10 && ub.every(([w, h]) => w >= 60 && h >= 44), `出撃ボタンが 10こ、押せる大きさ (${ub.length}こ, いちばん小さい ${Math.round(Math.min(...ub.map((x) => x[0])))}x${Math.round(Math.min(...ub.map((x) => x[1])))})`);

  // 記録は 殻の置き場に入る
  await page.evaluate(() => { window.__app.mk.save.stars = 77; window.__app.mk.goShop(); window.__app.store.data.app.save = JSON.parse(JSON.stringify(window.__app.mk.save)); window.__app.store.flush(); });
  const raw = await page.evaluate(() => localStorage.getItem('kakugawari:marukko'));
  t.ok(raw && JSON.parse(raw).app.save.stars === 77, '記録が kakugawari:marukko に入る');
  await page.evaluate(() => window.__app.store.resetAll());
};
