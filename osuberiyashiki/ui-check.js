/*
 * おすべり屋敷 の操作の確認。node tools/browser-check.js osuberiyashiki で流れる。
 * 根っこの高さと上下の色 → ボタンが画面に収まる → ステージ1へ → 指で歩く・とぶ・きる
 * → ボスのへやの「おすべりいたす！」→ ひっさつで倒す → 記録が残り、開き直してもステージ2が選べる
 */
module.exports = async function (page, t) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const vh = await page.evaluate(() => innerHeight);
  const T = (f) => page.evaluate(f);
  const wait = (f, ms) => page.waitForFunction(f, null, { timeout: ms || 8000 }).then(() => true, () => false);

  // 見張り: ホーム画面から開いたとき下に帯が出ない。上下の安全域の色が、下のボタンの台と同じ
  const root = await T(() => {
    const cs = (s) => getComputedStyle(document.querySelector(s)), h = (s) => document.querySelector(s).getBoundingClientRect().height;
    return { html: h('html'), pos: cs('html').position, bg: cs('html').backgroundColor, top: cs('#top').backgroundColor, pad: cs('#pad').backgroundColor,
      app: [cs('#app').position, h('#app')], ov: [cs('#ov').position, h('#ov')], theme: document.querySelector('meta[name="theme-color"]').content };
  });
  t.ok(root.html >= vh && root.pos === 'relative', `根っこが画面の高さまである (html ${Math.round(root.html)} / 画面 ${vh}, ${root.pos})`);
  t.ok(root.bg === root.pad && root.top === root.pad && root.theme === '#3a2a52', `画面のいちばん上・下・地の色が同じ (${root.top} / ${root.pad} / ${root.bg} / ${root.theme})`);
  t.ok(root.app[0] === 'absolute' && root.app[1] >= vh - 1, `ゲームの入れ物が根っこの中で下まである (${root.app})`);
  t.ok(root.ov[0] === 'absolute' && root.ov[1] >= vh - 1, `タイトルの幕も根っこの中で下まである (${root.ov})`);

  // タイトル: はじめはステージ1だけ選べる。全部が画面の中 (iPhone の上 59・下 34 を空けても収まる)
  t.ok(await T(() => window.__app.T.mode === 'title'), 'はじめはタイトル画面');
  t.ok(/版 /.test(await page.locator('#ov .ver').textContent()), 'タイトルに版の番号が出る');
  const on0 = await T(() => [...document.querySelectorAll('#ov [data-s]')].map((b) => !b.disabled));
  t.ok(on0.length === 5 && on0[0] && !on0[1], `はじめはステージ1だけ選べる (${on0})`);
  const span = await T(() => document.querySelector('#ov .ver').getBoundingClientRect().bottom - document.querySelector('#ov h1').getBoundingClientRect().top);
  t.ok(span <= 932 - 59 - 34 - 32, `タイトルの中身が、時計と下の棒を空けても収まる (${Math.round(span)}px)`);

  await page.locator('#ov [data-s="0"]').tap();
  t.ok(await wait(() => window.__app.T.mode === 'play'), 'ステージ1をタップすると始まる');
  t.ok(await T(() => window.__app.AC && window.__app.AC.state === 'running'), '音の出口が動いている');
  for (const k of ['L', 'R', 'A', 'B']) {
    const b = await page.locator(`#pad [data-k="${k}"]`).boundingBox();
    t.ok(b && b.y >= vh / 2 && b.y + b.height <= vh - 34 && b.width > 60, `${k} ボタンが下半分に収まる (下端 ${b && Math.round(b.y + b.height)} / ${vh})`);
  }
  const cv = await page.locator('#cv').boundingBox();
  t.ok(cv && cv.width > 380 && cv.y + cv.height <= vh / 2, `ゲームの画面が上半分に収まる (${cv && [cv.width, cv.height].map(Math.round)})`);

  // 本物の指 (タッチ) で押しっぱなし・離す
  const cdp = await page.context().newCDPSession(page);
  const down = async (k) => { const b = await page.locator(`#pad [data-k="${k}"]`).boundingBox(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] }); };
  const up = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const x0 = await T(() => window.__app.T.P.x);
  await down('R'); await page.waitForTimeout(700); await up();
  const x1 = await T(() => window.__app.T.P.x);
  t.ok(x1 > x0 + 15, `▶ を押しっぱなしにすると右へ進む (${Math.round(x0)} → ${Math.round(x1)})`);
  t.ok(await T(() => window.__app.T.K.R === 0), '指を離すと止まる');

  // 見張り (2026-12-30「左に入りっぱなしになる不具合」): 指を離さずに ◀ から ▶ へすべらせると、向きもついてくる。
  // もとは、はじめに押したボタンに指がくっついたままで、▶ の上にいても左へ歩き続けた
  const at = async (k) => { const b = await page.locator(`#pad [data-k="${k}"]`).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const move = (...pts) => cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts });
  const keys = () => T(() => { const K = window.__app.T.K; return [K.L, K.R, K.A, K.B].join(''); });
  const [pL, pR, pA, pB] = [await at('L'), await at('R'), await at('A'), await at('B')];
  await down('L'); await page.waitForTimeout(120);
  const k1 = await keys(); await move(pR); await page.waitForTimeout(80); const k2 = await keys();
  const xa = await T(() => window.__app.T.P.x); await page.waitForTimeout(500); const xb = await T(() => window.__app.T.P.x);
  t.ok(k1 === '1000' && k2 === '0100' && xb > xa + 5, `◀ から ▶ へ指をすべらせると右へ歩く (${k1} → ${k2}、${Math.round(xa)} → ${Math.round(xb)})`);
  await move(pL); await page.waitForTimeout(80); const k3 = await keys();
  await move({ x: pL.x - 20, y: pL.y - 90 }); await page.waitForTimeout(80); const k4 = await keys(); await up(); await page.waitForTimeout(50);
  t.ok(k3 === '1000' && k4 === '1000' && await keys() === '0000', `▶ から ◀ へも変わり、少しはみ出しても続き、離すと止まる (${k3}, ${k4}, ${await keys()})`);
  // 歩きながら とぶ・きる。片方の指を離しても、もう片方は残る
  await down('R'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...pR, id: 0 }, { ...pB, id: 1 }] }); await page.waitForTimeout(60); const k5 = await keys();
  await move({ ...pR, id: 0 }, { ...pA, id: 1 }); await page.waitForTimeout(60); const k6 = await keys(); await up(); await page.waitForTimeout(50);
  t.ok(k5 === '0101' && k6 === '0110' && await keys() === '0000', `歩きながら きる → とぶ へもすべらせられる (${k5}, ${k6}, ${await keys()})`);
  // 離した合図が届かなかったとき (通知や画面の切りかえ): 次にどこかにふれた時点で直る
  await T(() => { window.__eat = (e) => e.stopImmediatePropagation(); for (const n of ['touchend', 'touchcancel', 'pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(n, window.__eat, true); });
  await down('L'); await page.waitForTimeout(60); await up(); await page.waitForTimeout(60); const k7 = await keys();
  await T(() => { for (const n of ['touchend', 'touchcancel', 'pointerup', 'pointercancel', 'lostpointercapture']) removeEventListener(n, window.__eat, true); });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 215, y: 40 }] }); await up(); await page.waitForTimeout(60);
  t.ok(k7 === '1000' && await keys() === '0000', `離した合図が届かなくても、次にふれたとき止まる (${k7} → ${await keys()})`);
  await down('L'); await page.waitForTimeout(60); await T(() => dispatchEvent(new Event('blur'))); const k8 = await keys(); await up();
  t.ok(k8 === '0000', `ほかの画面に切りかわると、押しっぱなしが離れる (${k8})`);
  await wait(() => window.__app.T.P.on);
  await down('A'); const jumped = await wait(() => window.__app.T.P.vy < 0 && !window.__app.T.P.on, 1500); await up();
  t.ok(jumped, 'とぶ でジャンプする');
  await wait(() => window.__app.T.P.on);
  await down('B'); const cut = await wait(() => window.__app.T.P.atk > 0, 1500); await up();
  t.ok(cut, 'きる で刀をふる');

  // 裏に回ると曲が止まり、押しっぱなしも離れる。戻ると続く
  const hide = (v) => page.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await hide(true);
  t.ok(await wait(() => window.__app.AC.state === 'suspended', 3000), '裏に回ると音が止まる');
  await hide(false);
  t.ok(await wait(() => window.__app.AC.state === 'running', 3000), '戻ると音が続く');

  // ボスのへや: 決め台詞 → ハートときあいが満タン → ひっさつで倒す → 記録
  await T(() => { const { T } = window.__app; T.P.hp = 3; T.P.x = (112 - 12) * 16 + 30; T.P.y = 60; T.P.vy = 0; T.P.inv = 60; });
  t.ok(await wait(() => window.__app.T.P.say === 'おすべりいたす！'), 'ボスのへやで「おすべりいたす！」と言う');
  t.ok(await wait(() => window.__app.T.mode === 'play' && window.__app.T.boss), 'ボスが出て、たたかいが始まる');
  t.ok(await T(() => window.__app.T.P.hp >= 4 && window.__app.T.kiai === 20), 'ハートと きあいが 満タンになる');
  await T(() => { window.__app.T.boss.hp = 1; window.__app.T.P.inv = 9999; });
  await down('B'); await page.waitForTimeout(120); await up();
  t.ok(await wait(() => window.__app.T.mode === 'clear', 15000), 'ひっさつで倒すと ステージ クリアになる');
  const score = await T(() => window.__app.save.best[0]);
  await T(() => window.__app.rec.flush());
  const raw = await T(() => JSON.parse(localStorage.getItem('kakugawari:osuberiyashiki')));
  t.ok(raw && raw.app.save && raw.app.save.clear[0] === 1 && raw.app.save.best[0] === score && score > 2000, `記録が kakugawari:osuberiyashiki に残る (スコア ${score})`);
  t.ok(await T(() => localStorage.getItem('osuberi-house-v1') === null), '前の鍵の名前では書かない');
  await page.reload({ waitUntil: 'load' });
  const back = await T(() => ({ s2: !document.querySelector('#ov [data-s="1"]').disabled, txt: document.querySelector('#ov [data-s="0"] .st').textContent }));
  t.ok(back.s2 && back.txt.includes(String(score)), `開き直しても記録が残り、ステージ2が選べる (${back.txt})`);
  t.ok(errs.length === 0, `遊んでいるあいだにエラーが出ない (${errs.join(' / ') || 'なし'})`);
  await T(() => window.__app.rec.resetAll());
};
