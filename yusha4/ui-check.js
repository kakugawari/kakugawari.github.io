/*
 * ちいさなゆうしゃ４ の操作の確認。node tools/browser-check.js yusha4 で流れる。
 * タイトル → A で はじめから → おはなしを A で読みすすめる → 歩ける → 記録が殻に入る
 */
module.exports = async function (page, t) {
  await page.waitForFunction(() => window.__app && window.__app.menuOpen(), null, { timeout: 5000 });

  // 見張り役: A・B ボタンの下の文字が画面の右からはみ出ない (2026-12-12、iPhone で「しらべる・けってい」がはみ出た)
  const labels = await page.evaluate(() => [...document.querySelectorAll('#ab span')].map((s) => {
    const r = s.getBoundingClientRect();
    return { left: r.left, right: r.right, w: innerWidth };
  }));
  t.ok(labels.length === 2 && labels.every((b) => b.left >= 0 && b.right <= b.w),
    `A・B ボタンの下の文字が画面の中に収まる (${labels.map((b) => Math.round(b.right) + '/' + b.w).join(', ')})`);

  const menu = await page.evaluate(() => window.__app.menu());
  t.ok(menu.includes('はじめから'), `タイトルに「はじめから」がある (${menu.join(' / ')})`);

  await page.locator('#bA').tap();
  await page.waitForFunction(() => window.__app.state() === 'field', null, { timeout: 3000 });
  t.ok(true, 'A ボタンで「はじめから」が始まる');

  let busy = true;
  for (let i = 0; i < 120 && busy; i++) {
    await page.locator('#bA').tap();
    await page.waitForTimeout(80);
    busy = await page.evaluate(() => window.__app.busy());
  }
  t.ok(!busy, 'さいしょの おはなしを A で読みすすめると、歩けるようになる');

  const saved = await page.evaluate(() => {
    STORE.flush();
    const d = JSON.parse(localStorage.getItem('kakugawari:yusha4') || 'null');
    return !!(d && d.app && d.app.save && d.app.save.party);
  });
  t.ok(saved, '記録が殻 (kakugawari:yusha4) に入る');

  await page.evaluate(() => { localStorage.removeItem('kakugawari:yusha4'); });
};
