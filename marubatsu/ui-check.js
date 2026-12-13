/*
 * まるばつIQ の操作の確認。node tools/browser-check.js marubatsu で流れる。
 * はじめる → 20問ぜんぶ ○×ボタンで正解 → 結果と記録 → 時間ぎれ → 画面の下まで地の色
 */
module.exports = async function (page, t) {
  const vh = await page.evaluate(() => innerHeight);

  // 見張り: ホーム画面から開いたとき下に帯が出ない (根っこが画面の高さまであり、html にも地の色)
  const root = await page.evaluate(() => {
    const cs = (el) => getComputedStyle(el);
    return {
      html: document.documentElement.getBoundingClientRect().height,
      app: document.getElementById('app').getBoundingClientRect().height,
      pos: cs(document.documentElement).position,
      htmlBg: cs(document.documentElement).backgroundColor,
      bodyBg: cs(document.body).backgroundColor
    };
  });
  t.ok(root.html >= vh && root.app >= vh && root.pos === 'relative',
    `根っこと画面全体が画面の高さまである (html ${Math.round(root.html)} / app ${Math.round(root.app)} / 画面 ${vh}, ${root.pos})`);
  t.ok(root.htmlBg === root.bodyBg && root.htmlBg !== 'rgba(0, 0, 0, 0)', `html にも地の色が敷いてある (${root.htmlBg})`);
  t.ok(/版 /.test(await page.locator('#build').textContent()), '版の番号が出ている');

  await page.locator('#startBtn').tap();
  await page.waitForTimeout(100);
  t.ok(await page.locator('#quiz').isVisible(), 'はじめるを押すとクイズが始まる');

  // 見張り: ○×のボタンが画面の中に収まる
  const yes = await page.locator('#aYes').boundingBox();
  t.ok(yes && yes.y >= 0 && yes.y + yes.height <= vh + 1, `○×のボタンが画面の中に収まる (下端 ${yes && Math.round(yes.y + yes.height)} / ${vh})`);

  let shown = 0;
  for (let k = 0; k < 20; k++) {
    const ans = await page.evaluate(() => { const s = window.__app.state(); return window.Core.Q[s.set[s.idx]][1]; });
    await page.locator(ans ? '#aYes' : '#aNo').tap();
    await page.waitForTimeout(60);
    if (await page.locator('#fb').isVisible() && /せいかい/.test(await page.locator('#fbt').textContent())) shown++;
    await page.locator('#nextBtn').tap();
    await page.waitForTimeout(40);
  }
  t.ok(shown === 20, `ボタンで正解すると「せいかい！」が出る (${shown}/20)`);
  t.ok(await page.locator('#result').isVisible(), '20問こたえると結果が出る');
  await page.waitForTimeout(1600);
  const r = await page.evaluate(() => ({
    iq: +document.getElementById('iqNum').textContent,
    rank: document.getElementById('rRank').textContent,
    best: window.__app.store.data.app.best,
    plays: window.__app.store.data.app.plays
  }));
  t.ok(r.iq >= 145 && r.iq <= 150, `ぜんぶ正解なら IQ 145〜150 (${r.iq})`);
  t.ok(/上位/.test(r.rank), `上位何% が出る (${r.rank})`);
  t.ok(r.best === r.iq && r.plays === 1, `さいこう記録と回数が記録に入る (${r.best} / ${r.plays})`);
  t.ok(await page.locator('#curve path').count() >= 2, '釣り鐘のグラフが描かれる');

  // 時間ぎれ
  await page.locator('#againBtn').tap();
  await page.waitForTimeout(100);
  await page.evaluate(() => {
    // 持ち時間をすぎたことにする (t0 を前へずらす)
    const st = window.__app.state();
    window.__app.setT0(st.t0 - window.__app.LIMIT - 10);
  });
  await page.waitForTimeout(300);
  t.ok(/じかんぎれ/.test(await page.locator('#fbt').textContent()), '持ち時間がすぎると「じかんぎれ…」になる');

  // あとかたづけ
  await page.evaluate(() => { window.__app.store.resetAll(); });
};
