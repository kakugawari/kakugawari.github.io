/*
 * かさねループ の操作の確認。node tools/browser-check.js kasaneloop で流れる。
 * 根っこの高さ → 音のエンジン → パッドが画面に収まる → ろくおんで音が重なる → おためしビート → キー → 記録が残る
 */
module.exports = async function (page, t) {
  const vh = await page.evaluate(() => innerHeight);
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));

  // 見張り: ホーム画面から開いたとき下に帯が出ない (根っこが画面の高さまであり、html にも地の色)
  const root = await page.evaluate(() => {
    const cs = (el) => getComputedStyle(el);
    return {
      html: document.documentElement.getBoundingClientRect().height,
      pos: cs(document.documentElement).position,
      htmlBg: cs(document.documentElement).backgroundColor,
      app: document.getElementById('app').getBoundingClientRect().height
    };
  });
  t.ok(root.html >= vh && root.pos === 'relative', `根っこが画面の高さまである (html ${Math.round(root.html)} / 画面 ${vh}, ${root.pos})`);
  t.ok(root.htmlBg !== 'rgba(0, 0, 0, 0)', `html にも地の色が敷いてある (${root.htmlBg})`);
  t.ok(root.app >= vh - 1, `画面ぜんたいの入れ物が下まである (${Math.round(root.app)} / ${vh})`);

  t.ok(await page.evaluate(() => window.__app.oto()), '音の道具箱 (engines/oto) が読みこめている');

  // パッド 16 と、いちばん下の ● ▶ が画面の中に収まる
  const pads = await page.locator('#pads .pad').count();
  t.ok(pads === 16, `パッドが 16 ある (${pads})`);
  const play = await page.locator('#play').boundingBox();
  t.ok(play && play.y + play.height <= vh + 1, `▶ が画面の中に収まる (下端 ${play && Math.round(play.y + play.height)} / ${vh})`);
  const cv = await page.locator('#cv').boundingBox();
  t.ok(cv && cv.height > 100, `まん中のループの円が見えている (${cv && Math.round(cv.height)}px)`);

  // ● で鳴りはじめ、パッドをたたくとドラムに音が重なる
  await page.locator('#rec').tap();
  await page.waitForTimeout(300);
  t.ok(await page.evaluate(() => window.__app.isPlaying() && window.__app.isRec()), '● を押すと鳴りはじめて ろくおん中になる');
  for (const k of [0, 5, 10]) { await page.locator('#pads .pad').nth(k).tap(); await page.waitForTimeout(160); }
  const n = await page.evaluate(() => window.__app.state().lanes[0].ev.length);
  t.ok(n >= 3, `ろくおん中にパッドをたたくと ドラムに音が入る (${n})`);
  await page.locator('#rec').tap();
  await page.waitForTimeout(100);
  t.ok(!(await page.evaluate(() => window.__app.isRec())), 'もう一度 ● で ろくおんが止まる (鳴りつづける)');

  // おためしビート: シートが開いて、えらぶとドラムが入れかわる
  await page.locator('#more').tap();
  await page.waitForTimeout(150);
  t.ok(await page.locator('#sheet').isVisible(), 'おためしビートを押すとシートが開く');
  const beats = await page.locator('#seeds [data-b]').count();
  t.ok(beats === 8, `おためしビートが 8 つある (${beats})`);
  await page.locator('#seeds [data-b]').nth(1).tap();
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({ hid: document.getElementById('sheet').hidden, n: window.__app.state().lanes[0].ev.length }));
  t.ok(after.n > 3, `ビートをえらぶとドラムに入る (${after.n})`);
  if (!after.hid) { await page.locator('#shut').tap(); await page.waitForTimeout(100); }

  // キー ▲ で上がる
  const k0 = await page.evaluate(() => window.__app.state().key);
  await page.locator('#kUp').tap();
  await page.waitForTimeout(100);
  const k1 = await page.evaluate(() => window.__app.state().key);
  t.ok(k1 === k0 + 1, `キーの ▲ で キーが上がる (${k0} → ${k1})`);

  // 記録 (kakugawari:kasaneloop) に残る
  await page.waitForTimeout(800);
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('kakugawari:kasaneloop');
    if (!raw) return false;
    const s = JSON.parse(raw).app.s;
    return !!s && s.key === window.__app.state().key && s.lanes[0].ev.length === window.__app.state().lanes[0].ev.length
      && !JSON.stringify(s).includes('"skip"');
  });
  t.ok(saved, '録った音とキーが kakugawari:kasaneloop に保存される');

  await page.locator('#play').tap();
  await page.waitForTimeout(150);
  t.ok(!(await page.evaluate(() => window.__app.isPlaying())), '▶ (とめる) で止まる');
  t.ok(errs.length === 0, `エラーが出ない (${errs.join(' / ') || 'なし'})`);

  await page.evaluate(() => { window.__app.store.resetAll(); });
};
