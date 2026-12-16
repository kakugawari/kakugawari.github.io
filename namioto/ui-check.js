/*
 * なみおと の操作の確認。node tools/browser-check.js namioto で流れる。
 * 根っこの高さ → 音のエンジン → パッドとグリッドが画面に収まる → ▶ → パッド → おまかせ → 記録が残る
 */
module.exports = async function (page, t) {
  const vh = await page.evaluate(() => innerHeight);

  // 見張り: ホーム画面から開いたとき下に帯が出ない (根っこが画面の高さまであり、html にも地の色)
  const root = await page.evaluate(() => {
    const cs = (el) => getComputedStyle(el);
    return {
      html: document.documentElement.getBoundingClientRect().height,
      pos: cs(document.documentElement).position,
      htmlBg: cs(document.documentElement).backgroundColor,
      fx: document.getElementById('fx').getBoundingClientRect().height
    };
  });
  t.ok(root.html >= vh && root.pos === 'relative', `根っこが画面の高さまである (html ${Math.round(root.html)} / 画面 ${vh}, ${root.pos})`);
  t.ok(root.htmlBg !== 'rgba(0, 0, 0, 0)', `html にも地の色が敷いてある (${root.htmlBg})`);
  t.ok(root.fx >= vh, `水面の絵が画面の下まである (${Math.round(root.fx)} / ${vh})`);

  t.ok(await page.evaluate(() => window.__app.oto()), '音の道具箱 (engines/oto) が読みこめている');

  // パッド 8 つ・グリッドが画面の中に収まる
  const pads = await page.locator('#pads .pad').count();
  t.ok(pads === 8, `パッドが 8 つある (${pads})`);
  const last = await page.locator('#pads .pad').last().boundingBox();
  t.ok(last && last.y + last.height <= vh + 1, `いちばん下のパッドが画面の中に収まる (下端 ${last && Math.round(last.y + last.height)} / ${vh})`);
  const eq = await page.locator('#eq').boundingBox();
  t.ok(eq && eq.height > 60, `まん中のグリッドが見えている (${eq && Math.round(eq.height)}px)`);

  // ▶ で鳴りはじめ、もう一度で止まる
  await page.locator('#play').tap();
  await page.waitForTimeout(300);
  t.ok(await page.evaluate(() => window.__app.isPlaying()), '▶を押すと鳴りはじめる');

  // パッドをたたいても止まらない
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  for (let k = 0; k < 8; k++) await page.locator('#pads .pad').nth(k).tap();
  await page.waitForTimeout(200);
  t.ok(errs.length === 0, `パッドを 8 つたたいてもエラーが出ない (${errs.join(' / ') || 'なし'})`);

  // おまかせで中身が変わり、記録 (kakugawari:namioto) に残る
  const before = await page.evaluate(() => JSON.stringify(window.__app.state().tr));
  let changed = false;
  for (let i = 0; i < 4 && !changed; i++) {
    await page.locator('#omakase').tap();
    await page.waitForTimeout(150);
    changed = (await page.evaluate(() => JSON.stringify(window.__app.state().tr))) !== before;
  }
  t.ok(changed, 'おまかせを押すと音の組み合わせが変わる');
  await page.waitForTimeout(500);
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('kakugawari:namioto');
    return !!raw && JSON.stringify(JSON.parse(raw).app.s.tr) === JSON.stringify(window.__app.state().tr);
  });
  t.ok(saved, 'いまの音の組み合わせが kakugawari:namioto に保存される');

  await page.locator('#play').tap();
  await page.waitForTimeout(150);
  t.ok(!(await page.evaluate(() => window.__app.isPlaying())), 'もう一度押すと止まる');

  await page.evaluate(() => { window.__app.store.resetAll(); });
};
