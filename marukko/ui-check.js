/*
 * ゆけ！まるっこ大合戦の操作の確認。node tools/browser-check.js marukko で流れる。
 * タイトル → はじめる → にほんへん → 那覇 → 出撃ボタンで なかまが出る → 画面に収まる
 */
module.exports = async function (page, t) {
  const vw = await page.evaluate(() => innerWidth);
  const vh = await page.evaluate(() => innerHeight);
  const inView = async (sel) => {
    const b = await page.locator(sel).first().boundingBox();
    t.ok(b && b.x >= -0.5 && b.y >= -0.5 && b.x + b.width <= vw + 0.5 && b.y + b.height <= vh + 0.5,
      `${sel} が画面の中に収まる (${b && [b.x, b.y, b.width, b.height].map(Math.round).join(',')})`);
  };
  t.ok(await page.evaluate(() => document.getElementById('title').classList.contains('on')), 'はじめに タイトルが出る');

  await page.locator('#bStart').tap();
  await page.waitForTimeout(200);
  const menu = await page.evaluate(() => ({ on: document.getElementById('menu').classList.contains('on'), t: document.getElementById('mtitle').textContent }));
  t.ok(menu.on && menu.t === 'にほんへん', `はじめるで ステージの一覧が出る (${menu.t})`);
  await inView('#nav');

  await page.locator('#view .stg').first().tap();
  await page.waitForTimeout(300);
  t.ok(await page.evaluate(() => !!window.__app.mk.G), '那覇の たたかいが 始まる');

  await page.evaluate(() => { window.__app.mk.G.money = 500; });
  const before = await page.evaluate(() => window.__app.mk.G.ents.filter((e) => e.side === 'p').length);
  await page.locator('#slots .sl:not(.empty)').first().tap();
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({ n: window.__app.mk.G.ents.filter((e) => e.side === 'p').length, money: Math.round(window.__app.mk.G.money) }));
  t.ok(after.n === before + 1 && after.money < 500, `出撃ボタンで なかまが出て お金が減る (${before}→${after.n}たい, お金 ${after.money})`);
  for (const sel of ['#hud', '#bWork', '#bCan', '#slots']) await inView(sel);

  const raw = await page.evaluate(() => { window.__app.mk.save(); window.__app.store.flush(); return localStorage.getItem('kakugawari:marukko'); });
  t.ok(raw && JSON.parse(raw).app.yuke && JSON.parse(raw).app.yuke.xp >= 600, '記録が kakugawari:marukko に入る');
  await page.evaluate(() => window.__app.store.resetAll());
};
