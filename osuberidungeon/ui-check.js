/*
 * おすべりダンジョン の操作の確認。node tools/browser-check.js osuberidungeon で流れる。
 * 根っこの高さ → 下のボタンが画面に収まる → はじめから → はじめの話 → むらを歩く → 記録が残る → つづきから
 */
module.exports = async function (page, t) {
  const vh = await page.evaluate(() => innerHeight);
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  // 記録を空にして開き直す。閉じぎわに save() が書くので、消すのは次のページの読み込みの頭で
  await page.addInitScript(() => {
    if (sessionStorage.getItem('__wipe')) { localStorage.removeItem('kakugawari:osuberidungeon'); sessionStorage.removeItem('__wipe'); }
  });
  await page.evaluate(() => sessionStorage.setItem('__wipe', '1'));
  await page.reload({ waitUntil: 'load' });

  // 見張り: ホーム画面から開いたとき下に帯が出ない (根っこが画面の高さまであり、全画面の物は根っこの中に absolute)
  const root = await page.evaluate(() => {
    const cs = (el) => getComputedStyle(el);
    const $ = (s) => document.querySelector(s);
    return {
      html: document.documentElement.getBoundingClientRect().height,
      pos: cs(document.documentElement).position,
      htmlBg: cs(document.documentElement).backgroundColor,
      app: [cs($('#app')).position, $('#app').getBoundingClientRect().height],
      title: [cs($('#title')).position, $('#title').getBoundingClientRect().height],
      ov: cs($('#ov')).position
    };
  });
  t.ok(root.html >= vh && root.pos === 'relative', `根っこが画面の高さまである (html ${Math.round(root.html)} / 画面 ${vh}, ${root.pos})`);
  t.ok(root.htmlBg !== 'rgba(0, 0, 0, 0)', `html にも地の色が敷いてある (${root.htmlBg})`);
  t.ok(root.app[0] === 'absolute' && root.app[1] >= vh - 1, `ゲームの入れ物が根っこの中で下まである (${root.app[0]}, ${Math.round(root.app[1])} / ${vh})`);
  t.ok(root.title[0] === 'absolute' && root.title[1] >= vh - 1, `タイトル画面が根っこの中で下まである (${root.title[0]}, ${Math.round(root.title[1])} / ${vh})`);
  t.ok(root.ov === 'absolute', `窓の幕も根っこの中に置いてある (${root.ov})`);

  // タイトル: はじめから / 版の番号
  t.ok(await page.locator('#title').isVisible(), 'はじめはタイトル画面');
  t.ok(await page.locator('#tCont').isDisabled(), '記録が無いときは「つづきから」が押せない');
  t.ok(/版 /.test(await page.locator('#tBuild').textContent()), 'タイトルに版の番号が出る');
  await page.locator('#tNew').tap();
  await page.waitForTimeout(200);
  t.ok(await page.locator('#title').isHidden(), 'はじめから を押すとむらに出る');

  // 下のボタン (十字 9 こ・こうげき・もちもの) が画面の中に収まる
  const pads = await page.locator('#dpad button').count();
  t.ok(pads === 9, `十字のボタンが 9 こある (${pads})`);
  for (const sel of ['#dpad button >> nth=0', '#dpad button >> nth=8', '#bAtk', '#bInv']) {
    const b = await page.locator(sel).boundingBox();
    t.ok(b && b.y >= 0 && b.y + b.height <= vh + 1, `${sel} が画面の中にある (下端 ${b && Math.round(b.y + b.height)} / ${vh})`);
  }
  const view = await page.locator('#view').boundingBox();
  t.ok(view && view.height > 300, `ダンジョンの画面が見えている (${view && Math.round(view.height)}px)`);

  // はじめの話が出て、ボタンで閉じる
  await page.waitForFunction(() => !document.getElementById('ov').hidden, null, { timeout: 3000 }).catch(() => {});
  t.ok(await page.locator('#ov').isVisible(), 'はじめの話の窓が出る');
  for (let i = 0; i < 6 && await page.locator('#ov').isVisible(); i++) {
    await page.locator('#ov button').first().tap();
    await page.waitForTimeout(150);
  }
  t.ok(await page.locator('#ov').isHidden(), '窓のボタンで閉じる');

  // むらを歩く: どの向きかへ 1 歩でも動けば OK (壁や人がいる向きもあるので 4 方向ためす)
  const p0 = await page.evaluate(() => ({ x: window.__app.P.x, y: window.__app.P.y }));
  let moved = false;
  for (const d of ['1,0', '-1,0', '0,1', '0,-1']) {
    const btn = page.locator(`#dpad button[data-d="${d}"]`);
    await btn.tap();
    await page.waitForTimeout(250);
    if (!(await page.locator('#ov').isHidden())) { await page.locator('#ov button').last().tap(); await page.waitForTimeout(150); }
    const p = await page.evaluate(() => ({ x: window.__app.P.x, y: window.__app.P.y }));
    if (p.x !== p0.x || p.y !== p0.y) { moved = true; break; }
  }
  t.ok(moved, `十字のボタンでむらを歩ける (${p0.x},${p0.y} から)`);

  // 記録 (kakugawari:osuberidungeon) に残る。もとの onidan_* には書かない
  await page.evaluate(() => { dispatchEvent(new Event('pagehide')); window.__app.store.flush(); });
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('kakugawari:osuberidungeon');
    const s = raw && JSON.parse(raw).app.onidan_s1;
    return !!s && JSON.parse(s).P.x === window.__app.P.x;
  });
  t.ok(saved, 'むらでの記録 (場所・お金) が kakugawari:osuberidungeon に保存される');
  t.ok(!(await page.evaluate(() => !!localStorage.getItem('onidan_s1') || !!localStorage.getItem('onidan_snd'))), '古い名前 (onidan_*) では書いていない');

  // 開き直すと「つづきから」が押せる
  await page.reload({ waitUntil: 'load' });
  t.ok(await page.locator('#tCont').isEnabled(), '開き直すと「つづきから」が押せる');
  t.ok(errs.length === 0, `エラーが出ない (${errs.join(' / ') || 'なし'})`);

  await page.evaluate(() => { window.__app.store.resetAll(); });
};
