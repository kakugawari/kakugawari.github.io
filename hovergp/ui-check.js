/*
 * ホバーGP の操作の確認。node tools/browser-check.js hovergp で流れる。
 * 根っこの高さ → タイトル (版の番号) → マシンをえらぶと記録に残る → コースを押すとカウント → レースが始まり前へ進む
 * → 下のパッドとボタンが画面に収まる → 開き直してもマシンのえらびが残る
 */
module.exports = async function (page, t) {
  const vh = await page.evaluate(() => innerHeight);
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript(() => {
    if (sessionStorage.getItem('__wipe')) { localStorage.removeItem('kakugawari:hovergp'); sessionStorage.removeItem('__wipe'); }
  });
  await page.evaluate(() => sessionStorage.setItem('__wipe', '1'));
  await page.reload({ waitUntil: 'load' });

  // 見張り: ホーム画面から開いたとき下に帯が出ない (根っこが 100vh + relative、全画面の物は absolute)
  const root = await page.evaluate(() => {
    const cs = (el) => getComputedStyle(el);
    const $ = (s) => document.querySelector(s);
    return {
      html: document.documentElement.getBoundingClientRect().height,
      pos: cs(document.documentElement).position,
      htmlBg: cs(document.documentElement).backgroundColor,
      game: [cs($('#game')).position, $('#game').getBoundingClientRect().height],
      title: [cs($('#title')).position, $('#title').getBoundingClientRect().height],
      fixed: ['#hud', '#count', '#goal', '#bPause', '#ctl', '#result'].filter((s) => cs($(s)).position === 'fixed')
    };
  });
  t.ok(root.html >= vh && root.pos === 'relative', `根っこが画面の高さまである (html ${Math.round(root.html)} / 画面 ${vh}, ${root.pos})`);
  t.ok(root.htmlBg !== 'rgba(0, 0, 0, 0)', `html にも地の色が敷いてある (${root.htmlBg})`);
  t.ok(root.game[0] === 'absolute' && root.game[1] >= vh - 1, `走る画面が根っこの中で下まである (${root.game[0]}, ${Math.round(root.game[1])} / ${vh})`);
  t.ok(root.title[0] === 'absolute' && root.title[1] >= vh - 1, `タイトル画面が根っこの中で下まである (${root.title[0]}, ${Math.round(root.title[1])} / ${vh})`);
  t.ok(root.fixed.length === 0, `position: fixed の物が残っていない (${root.fixed.join(',') || 'なし'})`);

  // タイトル
  t.ok(await page.locator('#title').isVisible(), 'はじめはタイトル画面');
  t.ok(/版 /.test(await page.locator('#tBuild').textContent()), 'タイトルに版の番号が出る');
  const cards = await page.locator('.mcard').count();
  const courses = await page.locator('.sfc').count();
  t.ok(cards === 4 && courses === 5, `マシン 4 台・コース 5 つが並ぶ (${cards} / ${courses})`);

  // マシンをえらぶと記録 (kakugawari:hovergp) に残る。もとの hovergp_* には書かない
  await page.locator('.mcard >> nth=2').tap();
  await page.waitForTimeout(150);
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('kakugawari:hovergp');
    return { m: raw && JSON.parse(raw).app.hovergp_machine, old: localStorage.getItem('hovergp_machine'), sel: window.__app.mSel };
  });
  t.ok(saved.sel === 2 && saved.m === '2', `マシンをえらぶと殻の記録に残る (${saved.sel} / ${saved.m})`);
  t.ok(saved.old === null, 'もとの鍵 (hovergp_machine) には書かない');

  // コースを押すとカウント → レース
  await page.locator('.sfc >> nth=0').scrollIntoViewIfNeeded();
  await page.locator('.sfc >> nth=0').tap();
  await page.waitForTimeout(300);
  const st0 = await page.evaluate(() => window.__app.state);
  t.ok(st0 === 'count', `コースを押すとカウントが始まる (${st0})`);
  await page.waitForFunction(() => window.__app.state === 'race', null, { timeout: 8000 }).catch(() => {});
  const st1 = await page.evaluate(() => ({ s: window.__app.state, P: window.__app.player.P }));
  t.ok(st1.s === 'race', `GO! のあとレースになる (${st1.s})`);

  // 下のパッドとボタンが画面の中に収まる
  for (const sel of ['#pad', '#bBoost', '#bBrake', '#bPause']) {
    const b = await page.locator(sel).boundingBox();
    t.ok(b && b.y >= 0 && b.y + b.height <= vh + 1 && b.width > 20, `${sel} が画面の中にある (下端 ${b && Math.round(b.y + b.height)} / ${vh})`);
  }

  // アクセルは自動なので、待つだけで前へ進む。パッドを押して右へ切っても止まらない
  const pb = await page.locator('#pad').boundingBox();
  await page.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2);
  await page.mouse.down();
  await page.mouse.move(pb.x + pb.width * 0.8, pb.y + pb.height / 2, { steps: 4 });
  await page.waitForTimeout(1500);
  await page.mouse.up();
  const st2 = await page.evaluate(() => ({ P: window.__app.player.P, v: Math.hypot(window.__app.player.vx, window.__app.player.vy) }));
  t.ok(st2.P > st1.P + 50 && st2.v > 0, `レースが始まると前へ進む (${Math.round(st1.P)} → ${Math.round(st2.P)}, 速さ ${Math.round(st2.v)})`);

  // 走る画面に絵が出ている (真っ黒ではない)
  const lit = await page.evaluate(() => {
    const c = document.getElementById('game'); const g = c.getContext('2d');
    const d = g.getImageData(0, Math.floor(c.height * 0.6), c.width, 4).data;
    let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 60) n++;
    return n / (d.length / 4);
  });
  t.ok(lit > 0.3, `走る画面に床が描けている (明るい画素 ${Math.round(lit * 100)}%)`);

  // 開き直してもマシンのえらびが残る
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(200);
  const kept = await page.evaluate(() => ({ sel: window.__app.mSel, on: document.querySelector('.mcard.sel') && document.querySelector('.mcard.sel').dataset.m }));
  t.ok(kept.sel === 2 && kept.on === '2', `開き直してもマシンのえらびが残る (${kept.sel} / ${kept.on})`);

  t.ok(errs.length === 0, `ページのエラーが出ない (${errs.slice(0, 3).join(' / ') || 'なし'})`);
};
