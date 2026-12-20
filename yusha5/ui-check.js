/*
 * ちいさなゆうしゃ５ の操作の確認。node tools/browser-check.js yusha5 で流れる。
 * タイトル → A で はじめから → おはなしを A で読みすすめる → なまえを いれる → 歩ける → 記録が殻に入る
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

  // 見張り役: iPhone の下の安全域に暗い帯が出ない (2026-12-20、まるっこ大合戦で上下の色の帯が出た)。
  // ボタンの台は画面の下まで届き、根っこの背景も台のいちばん下の色にしておく
  const band = await page.evaluate(() => {
    const pad = document.querySelector('#pad').getBoundingClientRect();
    const bg = getComputedStyle(document.documentElement).backgroundColor;
    const top = getComputedStyle(document.querySelector('#app')).backgroundColor;
    return { bottom: Math.round(pad.bottom), h: innerHeight, bg, top };
  });
  t.ok(band.bottom >= band.h, `ボタンの台が画面の下まで届く (${band.bottom}/${band.h})`);
  t.ok(band.bg === 'rgb(232, 196, 142)', `根っこの背景が台の下の色 (${band.bg})`);
  t.ok(band.top === 'rgb(0, 0, 0)', `上の安全域はゲーム画面と同じ黒 (${band.top})`);

  const menu = await page.evaluate(() => window.__app.menu());
  t.ok(menu.includes('はじめから'), `タイトルに「はじめから」がある (${menu.join(' / ')})`);

  await page.locator('#bA').tap();
  await page.waitForFunction(() => window.__app.state() === 'field', null, { timeout: 3000 });
  t.ok(true, 'A ボタンで「はじめから」が始まる');

  let named = false, busy = true;
  for (let i = 0; i < 160 && busy; i++) {
    if (!named && await page.locator('#namebox').isVisible()) {
      const box = await page.evaluate(() => { const r = document.querySelector('#namebox').getBoundingClientRect(); return { l: r.left, r: r.right, w: innerWidth }; });
      t.ok(box.l >= 0 && box.r <= box.w, `なまえの まどが 画面に収まる (${Math.round(box.l)}〜${Math.round(box.r)}/${box.w})`);
      await page.locator('#nmPre button').first().tap();
      await page.locator('#nmOk').tap();
      named = true;
      await page.waitForTimeout(150);
      continue;
    }
    await page.locator('#bA').tap();
    await page.waitForTimeout(80);
    busy = await page.evaluate(() => window.__app.busy());
  }
  t.ok(named, 'なまえを いれる まどが出て、えらんで きめられる');
  t.ok(!busy, 'さいしょの おはなしを A で読みすすめると、歩けるようになる');

  const saved = await page.evaluate(() => {
    STORE.flush();
    const d = JSON.parse(localStorage.getItem('kakugawari:yusha5') || 'null');
    return !!(d && d.app && d.app.save && d.app.save.party && d.app.save.name);
  });
  t.ok(saved, '記録が殻 (kakugawari:yusha5) に入る (なまえも)');

  await page.evaluate(() => { localStorage.removeItem('kakugawari:yusha5'); });
};
