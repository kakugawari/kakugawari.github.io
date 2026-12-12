/*
 * おためしアプリの操作の確認。node tools/browser-check.js otameshi で流れる。
 * 5 秒れんだ → 記録・称号・お金 → ガチャ → 図鑑・お知らせ
 */
module.exports = async function (page, t) {
  await page.locator('#btnTap').tap();
  for (let i = 0; i < 12; i++) await page.locator('#btnTap').tap();
  await page.evaluate(() => { window.__app.state().endAt = 0; });
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => ({
    last: window.__app.state().last,
    best: window.Shell.records(window.__app.store).best('renda'),
    coins: window.Shell.wallet(window.__app.store).get(),
    title: document.getElementById('title').textContent
  }));
  t.ok(after.last === 12 && after.best === 12, `たたいた回数が記録になる (${after.last} / ベスト ${after.best})`);
  t.ok(after.coins >= 12, `たたいたぶん お金がたまる (${after.coins})`);
  t.ok(/たたきはじめ/.test(after.title), `称号が出る (${after.title})`);

  await page.evaluate(() => { window.Shell.wallet(window.__app.store).add(10); window.__app.render(); });
  const before = await page.evaluate(() => window.Shell.wallet(window.__app.store).get());
  await page.locator('#btnGacha').tap();
  await page.waitForTimeout(150);
  const g = await page.evaluate(() => ({
    coins: window.Shell.wallet(window.__app.store).get(),
    unlocked: document.querySelectorAll('#dex .dex-item:not(.locked)').length,
    toast: document.getElementById('toast').classList.contains('show')
  }));
  t.ok(g.coins === before - 10 && g.unlocked === 1, `ガチャを 1 回ひくと 10 まい減って、図鑑に 1 つ入る (${before}→${g.coins}, ${g.unlocked})`);
  t.ok(g.toast, 'ガチャの結果が出る');
  // 見張り役: お知らせが幅いっぱいにつぶれたり、画面からはみ出したりしない
  const box = await page.locator('#toast').boundingBox();
  const vw = await page.evaluate(() => innerWidth);
  t.ok(box && box.x >= 0 && box.x + box.width <= vw && box.width > 60, `お知らせが画面の中に収まる (${box && Math.round(box.width)}px)`);
  await page.evaluate(() => { window.__app.store.resetAll(); window.__app.render(); });
};
