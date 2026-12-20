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
  const bg = await page.evaluate(() => ({ battle: getComputedStyle(document.getElementById('battle')).backgroundColor, body: getComputedStyle(document.body).backgroundColor }));
  t.ok(bg.battle === 'rgb(255, 210, 63)' && bg.battle === bg.body,
    `たたかいの画面の 上の帯とボタン欄の下は 黄色 (下と同じ色) (${bg.battle} / ${bg.body})`);

  const raw = await page.evaluate(() => { window.__app.mk.save(); window.__app.store.flush(); return localStorage.getItem('kakugawari:marukko'); });
  t.ok(raw && JSON.parse(raw).app.yuke && JSON.parse(raw).app.yuke.xp >= 600, '記録が kakugawari:marukko に入る');
  // にほんへん だい2ぶ: 札幌までクリアした記録で マップを見て、函館と 富士山で たたかう
  await page.evaluate(() => { const mk = window.__app.mk; for (let i = 0; i < 12; i++) mk.S.clr[i] = 1; });
  await page.evaluate(() => document.getElementById('bQuit').click());
  await page.waitForTimeout(200);
  const part2 = await page.evaluate(() => {
    const h = document.querySelector('#view .sec.part2');
    const stg = document.querySelector('#view .stg[data-s="12"]');
    return { head: h && h.textContent, stg: stg && stg.textContent, cards: document.querySelectorAll('#view .stg').length };
  });
  t.ok(part2.head && part2.head.includes('だい2ぶ') && part2.stg && part2.stg.includes('函館') && part2.cards === 24,
    `札幌のあとに だい2ぶの見出しと 函館が出る (${part2.cards}まい, ${part2.stg})`);
  await page.locator('#view .stg[data-s="12"]').scrollIntoViewIfNeeded();
  await page.locator('#view .stg[data-s="12"]').tap();
  await page.waitForTimeout(1200);
  const hako = await page.evaluate(() => ({ si: window.__app.mk.G && window.__app.mk.G.si, t: window.__app.mk.G && window.__app.mk.G.t }));
  t.ok(hako.si === 12 && hako.t > 0.3, `函館の たたかいが 始まって すすむ (${hako.t && hako.t.toFixed(1)}びょう)`);
  await page.evaluate(() => { const mk = window.__app.mk; mk.startBattle(23); mk.G.be.hp = mk.G.be.max * 0.2; });
  await page.waitForTimeout(1500);
  const fuji = await page.evaluate(() => { const G = window.__app.mk.G; return { si: G.si, t: G.t, tora: G.ents.some((e) => e.id === 'tora') }; });
  t.ok(fuji.si === 23 && fuji.t > 0.5 && fuji.tora, `富士山で とらだいおうが出て、描いても止まらない (${fuji.t.toFixed(1)}びょう)`);
  await page.evaluate(() => document.getElementById('bQuit').click());

  await page.evaluate(() => window.__app.store.resetAll());
};
