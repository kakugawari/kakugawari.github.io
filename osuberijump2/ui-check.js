/*
 * おすべりジャンプ２ の操作の確認。node tools/browser-check.js osuberijump2 で流れる。
 * 根っこの高さ → 下のボタンが画面に収まる → はじめる → ステージに入る → 右へ進む → ジャンプ → 記録が残る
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
      appPos: cs(document.getElementById('app')).position,
      app: document.getElementById('app').getBoundingClientRect().height
    };
  });
  t.ok(root.html >= vh && root.pos === 'relative', `根っこが画面の高さまである (html ${Math.round(root.html)} / 画面 ${vh}, ${root.pos})`);
  t.ok(root.htmlBg !== 'rgba(0, 0, 0, 0)', `html にも地の色が敷いてある (${root.htmlBg})`);
  t.ok(root.appPos === 'absolute' && root.app >= vh - 1, `画面ぜんたいの入れ物が根っこの中で下まである (${root.appPos}, ${Math.round(root.app)} / ${vh})`);

  // 下のボタン (◀ ▶ ▼ おすべり ジャンプ) が画面の中に収まる
  for (const [id, name] of [['kl', '◀'], ['kr', '▶'], ['kd', '▼'], ['bb', 'おすべり'], ['ba', 'ジャンプ']]) {
    const b = await page.locator('#' + id).boundingBox();
    t.ok(b && b.y >= 0 && b.y + b.height <= vh + 1 && b.width > 40, `${name} ボタンが画面の中にある (下端 ${b && Math.round(b.y + b.height)} / ${vh})`);
  }
  const cv = await page.locator('#cv').boundingBox();
  t.ok(cv && cv.height > 300, `ゲームの画面が見えている (${cv && Math.round(cv.height)}px)`);

  // タイトルの「はじめる」をタップ → ワールドマップ
  t.ok(await page.evaluate(() => window.__app.G.st === 'title'), 'はじめはタイトル画面');
  const tapGame = async (gx, gy) => {
    const sc = await page.evaluate(() => window.__app.sc());
    await page.touchscreen.tap(cv.x + gx * sc, cv.y + gy * sc);
  };
  const b0 = await page.evaluate(() => window.__app.titleBtns()[0]);
  await tapGame(b0.x + b0.w / 2, b0.y + b0.h / 2);
  await page.waitForTimeout(200);
  t.ok(await page.evaluate(() => window.__app.G.st === 'map'), 'はじめる をタップするとワールドマップになる');

  // マップの下のほうをタップ → ステージに入る (はじめの絵が出て、少しすると遊べる)
  const vhGame = await page.evaluate(() => innerHeight);
  const sc = await page.evaluate(() => window.__app.sc());
  await tapGame((cv.width / sc) / 2, cv.height / sc - 20);
  await page.waitForTimeout(200);
  const st1 = await page.evaluate(() => window.__app.G.st);
  t.ok(st1 === 'intro' || st1 === 'play', `マップの下をタップすると 1-1 に入る (${st1})`);
  await page.waitForFunction(() => window.__app.G.st === 'play', null, { timeout: 5000 }).catch(() => {});
  t.ok(await page.evaluate(() => window.__app.G.st === 'play'), 'しばらくすると遊べるようになる');
  await page.waitForTimeout(400);

  // 指で ▶ を押しっぱなし (タッチを送る) → 右へ進む
  const touch = async (type, id, el) => {
    await page.evaluate(({ type, id, el }) => {
      const pad = document.getElementById('pad');
      const r = document.getElementById(el).getBoundingClientRect();
      const tch = new Touch({ identifier: id, target: pad, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
      const list = type === 'touchstart' ? [tch] : [];
      const ev = new TouchEvent(type, { touches: list, targetTouches: list, changedTouches: [tch], bubbles: true, cancelable: true });
      (type === 'touchstart' ? pad : document).dispatchEvent(ev);
    }, { type, id, el });
  };
  const x0 = await page.evaluate(() => window.__app.G.P.x);
  await touch('touchstart', 1, 'kr');
  await page.waitForTimeout(900);
  await touch('touchend', 1, 'kr');
  const x1 = await page.evaluate(() => window.__app.G.P.x);
  t.ok(x1 > x0 + 20, `▶ を押しっぱなしにすると右へ進む (${Math.round(x0)} → ${Math.round(x1)})`);
  t.ok(await page.evaluate(() => window.__app.inp.r === 0), '指を離すと ▶ が離れる');

  // ジャンプ → 上へ動く
  await page.waitForTimeout(400);
  const y0 = await page.evaluate(() => window.__app.G.P.y);
  await touch('touchstart', 2, 'ba');
  let minY = y0;
  for (let i = 0; i < 10; i++) { await page.waitForTimeout(40); minY = Math.min(minY, await page.evaluate(() => window.__app.G.P.y)); }
  await touch('touchend', 2, 'ba');
  t.ok(minY < y0 - 8, `ジャンプ を押すと跳ぶ (高さ ${Math.round(y0)} → いちばん上 ${Math.round(minY)})`);

  // 記録 (kakugawari:osuberijump2) に残る
  await page.evaluate(() => window.__app.store.flush());
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('kakugawari:osuberijump2');
    const s = raw && JSON.parse(raw).app.save;
    return !!s && !!s.cleared && s.chara === window.__app.save().chara;
  });
  t.ok(saved, '遊んだ記録 (キャラ・クリア) が kakugawari:osuberijump2 に保存される');
  t.ok(!(await page.evaluate(() => !!localStorage.getItem('osuberi-jump2-v1'))), '古い名前 (osuberi-jump2-v1) では書いていない');
  t.ok(errs.length === 0, `エラーが出ない (${errs.join(' / ') || 'なし'})`);
  void vhGame;

  await page.evaluate(() => { window.__app.store.resetAll(); });
};
