/*
 * そらスケッチの操作の確認。node tools/browser-check.js sora で流れる。
 * 空をひらく → 雲をなぞる → 元に戻す が使える → 雲の絵が殻の置き場 (kakugawari:sora_kumo) に残る
 */
module.exports = async function (page, t) {
  const gl = await page.evaluate(() => !!(window.__app && window.__app.sky));
  if (!gl) {
    const shown = await page.evaluate(() => getComputedStyle(document.getElementById('nogl')).display !== 'none');
    t.ok(shown, 'WebGL が使えないときは、開けない理由を出す');
    t.skip('この試験用ブラウザでは WebGL が使えないので、雲を描く確認はとばす');
    return;
  }
  await page.locator('#go').tap();
  await page.waitForTimeout(1400);
  const titled = await page.evaluate(() => document.body.classList.contains('titled') || getComputedStyle(document.getElementById('title')).display !== 'none');
  t.ok(!titled, '「空をひらく」でタイトルが閉じる');

  // 見張り: 下の道具が画面の中に収まる
  const vh = await page.evaluate(() => innerHeight);
  const dock = await page.locator('#dock').boundingBox();
  t.ok(dock && dock.y >= 0 && dock.y + dock.height <= vh + 1, `下の道具が画面の中に収まる (下端 ${dock && Math.round(dock.y + dock.height)} / ${vh})`);

  // 見張り: 空のキャンバスが根っこの下まで届く (iPhone のホーム画面で、下に紺の帯が出た)
  const fill = await page.evaluate(() => {
    const r = document.getElementById('sky').getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, root: document.documentElement.getBoundingClientRect().height, vh: innerHeight,
      fixed: [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed').map((e) => e.id || e.className) };
  });
  t.ok(fill.top <= 0 && Math.abs(fill.bottom - fill.root) < 1 && fill.root >= fill.vh, `空が画面の下まで描かれる (下端 ${Math.round(fill.bottom)} / 根っこ ${Math.round(fill.root)} / 画面 ${fill.vh})`);
  t.ok(fill.fixed.length === 0, `fixed で置いた物がない (${fill.fixed.join(',') || 'なし'})`);
  const bg = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  t.ok(bg !== 'rgb(27, 35, 80)', `根っこの背景が空の地平線の色になる (${bg})`);

  // まっさらにしてから、雲をなぞる
  await page.evaluate(() => { const a = window.__app; a.sky.clear && a.sky.clear(); a.setBrush('cumulus'); });
  const before = await page.evaluate(() => JSON.stringify(window.__app.sky.exportDensity()));
  const vw = await page.evaluate(() => innerWidth);
  const y0 = Math.round(vh * 0.35);
  await page.mouse.move(vw * 0.2, y0); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(vw * (0.2 + i * 0.04), y0 + Math.sin(i) * 6); await page.waitForTimeout(16); }
  await page.mouse.up();
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => JSON.stringify(window.__app.sky.exportDensity()));
  t.ok(after !== 'null' && after !== before, 'なぞると空に雲が描ける');
  const undo = await page.evaluate(() => !document.getElementById('tUndo').disabled);
  t.ok(undo, '描いたあとは「元に戻す」が押せる');

  // 雲の絵は少し待ってから、殻の置き場へ残す
  let kept = false;
  for (let i = 0; i < 30 && !kept; i++) { await page.waitForTimeout(200); kept = await page.evaluate(() => !!localStorage.getItem('kakugawari:sora_kumo')); }
  t.ok(kept, '描いた雲が kakugawari:sora_kumo に残る');
  const raw = await page.evaluate(() => Object.keys(localStorage).filter((k) => /^sora-sketch/.test(k)));
  t.ok(raw.length === 0, `殻を通さない置き場には書かない (${raw.join(',') || 'なし'})`);

  await page.locator('#tUndo').tap();
  await page.waitForTimeout(200);
  const back = await page.evaluate(() => JSON.stringify(window.__app.sky.exportDensity()));
  t.ok(back !== after, '「元に戻す」で描く前にもどる');
};
