/*
 * はこにわ すみぬり合戦 の操作の確認。node tools/browser-check.js hakoniwasuminuri で流れる。
 * 根っこの高さと帯の色 → 本物の指で動く・ぬる・向きをかえる → とめる・操作説明 → 3 つの広場を さいごまで → もう一回で次の広場
 * → 開き直しても記録が残る → 離した合図が届かないとき → こわれた記録 → 時計と下の棒のよはく → ふつうの時計で動く
 * 墨の絵を粗くし (?dye=256)、時間は自分で進める (?test)。CI の描画は CPU なので、そのままだと遅い
 */
module.exports = async function (page, t) {
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const T = (f, a) => page.evaluate(f, a);
  const KEY = 'kakugawari:hakoniwasuminuri';
  const open = async (q) => { await page.goto(t.URL + q, { waitUntil: 'load' }); await page.waitForFunction(() => window.__app, null, { timeout: 60000 }); };
  const run = (n, g) => T(([n, g]) => window.__app.run(n, g), [n, g || 4]);
  const saved = () => T((k) => { PWA.flush(); return (JSON.parse(localStorage.getItem(k)) || {}).app; }, KEY);
  await page.setViewportSize({ width: 430, height: 932 });                 // ホーム画面から開いた大きさ (iPhone 16 Plus)
  await T(() => localStorage.setItem('kakugawari:suminuri', '{"v":1,"app":{"st":1,"snd":0}}'));
  await T((k) => localStorage.removeItem(k), KEY); await open('?test&dye=256');
  t.ok(await T(() => document.getElementById('none').hidden), '3D (WebGL2) が動く');

  // 見張り: ホーム画面から開いたとき下に帯が出ない。上下の帯の色がページと同じ
  const root = await T(() => { const cs = (s) => getComputedStyle(document.querySelector(s)), r = document.getElementById('gl').getBoundingClientRect(); return { h: document.documentElement.getBoundingClientRect().height, pos: cs('html').position + cs('body').position, cv: [r.left, r.top, r.width, r.height].join(), fixed: [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed').length, bg: cs('html').backgroundColor + cs('body').backgroundColor, theme: document.querySelector('meta[name="theme-color"]').content }; });
  t.ok(root.h === 932 && root.pos === 'relativerelative' && root.fixed === 0 && root.cv === '0,0,430,932', `根っこと絵が画面の高さまである (${JSON.stringify(root)})`);
  t.ok(root.bg === 'rgb(168, 112, 63)rgb(168, 112, 63)' && root.theme === '#a8703f', '上下の帯の色が、ページの机の色とそろう');
  t.ok(await T(() => document.fonts.ready.then(() => document.fonts.load('30px "Yuji Boku"', '墨')).then((f) => f.length === 1)) && await T(() => !performance.getEntriesByType('resource').some((r) => !r.name.startsWith(location.origin))), '字体は中に入れた物を使い、よその住所を読みに行かない');

  // 本物の指で
  await page.locator('#go').tap();
  t.ok(await T(() => window.__app.mode === 'ready' && window.__app.stage === 2), 'いざ、ぬり合い で「雨の庭」から始まる');
  await run(90); t.ok(await T(() => window.__app.mode === 'play'), '「よーい」「はじめ！」で試合になる');
  const cdp = await page.context().newCDPSession(page);
  const touch = async (type, pts) => { await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }); await page.waitForTimeout(120); };   // 動かした合図は少しまとめて届く
  const mid = (id) => T((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  const fire = await mid('fire'), slip = await mid('slip'), L = { x: 100, y: 780, id: 0 }, F = { ...fire, id: 1 };
  const at = () => T(() => { const p = window.__app.P1; return { x: p.x, z: p.z, ink: p.ink, sl: p.sl, yaw: window.__app.cam.yaw, a: window.__app.area }; });
  const p0 = await at(); await touch('touchStart', [L]); await touch('touchMove', [{ ...L, y: 730 }]); await run(50); const p1 = await at();
  t.ok(Math.hypot(p1.x - p0.x, p1.z - p0.z) > 1.5, `左の指で歩く (${Math.hypot(p1.x - p0.x, p1.z - p0.z).toFixed(1)}m)`);
  await touch('touchStart', [{ ...L, y: 730 }, F]); t.ok(await T(() => window.__app.press.fire === 1), '右の指で「ぬる」が押せる'); await run(50); const p2 = await at();
  t.ok(p2.ink < p1.ink - .05, `歩きながらぬると、墨がへる (${p1.ink.toFixed(2)} → ${p2.ink.toFixed(2)})`);
  await touch('touchMove', [{ ...L, y: 730 }, { ...F, x: slip.x, y: slip.y }]); t.ok(await T(() => window.__app.press.slide === 1 && window.__app.press.fire === 0), '指をすべらせて「すべる」に持ちかえられる');
  // すべりは勢いが切れると ひと息つくので、さいごの 1 コマではなく、いちばん寝た所を見る
  const low = await T(() => { let m = 0; for (let i = 0; i < 40; i++) { window.__app.run(1, 4); m = Math.max(m, window.__app.P1.sl); } return m; }); const p3 = await at();
  t.ok(low > .5 && p3.ink > p2.ink, `すべると墨がたまる (${p2.ink.toFixed(2)} → ${p3.ink.toFixed(2)})`);
  await touch('touchEnd', []); t.ok(await T(() => !window.__app.press.fire && !window.__app.press.slide && !window.__app.pad.y), '指を離すと止まる');
  await touch('touchStart', [{ x: 300, y: 330, id: 2 }]); await touch('touchMove', [{ x: 360, y: 330, id: 2 }]); await touch('touchEnd', []); const p4 = await at();
  t.ok(Math.abs(p4.yaw - p3.yaw) > .2, '右をなぞると向きがかわる');

  // 見張り: 離した合図が届かなくても、次の指で動かせる
  await T(() => { for (const [id, x, y] of [['move', 90, 780], ['look', 342, 840]]) { const e = document.getElementById(id); e.setPointerCapture = () => {}; e.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 70 + x, pointerType: 'touch', isPrimary: false, bubbles: true, cancelable: true, clientX: x, clientY: y })); delete e.setPointerCapture; } });
  const held = await T(() => window.__app.press.fire);
  await touch('touchStart', [L]); await touch('touchMove', [{ ...L, y: 830 }]); const again = await T(() => [window.__app.pad.y > .5, window.__app.press.fire]); await touch('touchEnd', []);
  t.ok(held === 1 && again[0] && !again[1] && await T(() => window.__app.pad.y === 0), `離した合図が届かなくても、左の丸がきいて「ぬる」が残らない (${again})`);

  // とめる・操作説明・版の番号・音
  await page.locator('#pause').tap(); t.ok(await T(() => window.__app.paused), '「とめる」で止まる');
  const ver = await page.locator('#ver').textContent(); t.ok(/^版 \S+/.test(ver), `とめると版の番号が出る (${ver})`);
  await page.locator('#toMan').tap(); await page.locator('#manBack').tap();
  await page.locator('#sSnd').tap(); await page.locator('#sLook').tap(); await page.locator('#resume').tap();
  const s1 = await saved(); t.ok(s1.snd === 0 && s1.look === 2, `音と向きの速さの切りかえが記録に残る (${JSON.stringify(s1)})`);

  // 3 つの広場を、さいごの勝ち負けまで (両方をコンピューターが動かす)
  const names = [];
  for (let i = 0; i < 3; i++) {
    if (i) { await page.locator('#again').tap(); await run(90); }
    await T(() => { window.__app.auto = true; }); await run(4000, 8);
    const e = await T(() => ({ st: window.__app.stage, mode: window.__app.mode, win: document.getElementById('win').textContent, l: document.getElementById('ri').textContent, r: document.getElementById('rr').textContent, next: window.__app.mem.st }));
    const a = +e.l.replace(/\D/g, ''), b = +e.r.replace(/\D/g, ''); names.push(e.st);
    t.ok(e.mode === 'over' && /勝ち|ひきわけ/.test(e.win) && a + b === 100 && a > 5 && b > 5 && e.next === (e.st + 1) % 3, `${e.st + 1} つ目の広場: 60 秒で終わり、勝ち負けが出る (${e.win} ${e.l}・${e.r})`);
  }
  t.ok(names.join() === '2,0,1', `もう一回 で、次の広場へ進む (${names})`);

  // 閉じて開き直す
  await T(() => { window.__app.auto = false; }); await saved(); await open('?test&dye=256');
  const s2 = await T(() => ({ ...window.__app.mem, stage: window.__app.stage })); t.ok(s2.snd === 0 && s2.look === 2 && s2.st === 2 && s2.stage === 2, `開き直しても、設定と次の広場が残る (${JSON.stringify(s2)})`);
  t.ok(await T(() => localStorage.getItem('kakugawari:suminuri') === '{"v":1,"app":{"st":1,"snd":0}}' && localStorage.getItem('kakugawari:suminuri-mini') === null), '元の「すみぬり合戦」の記録にはさわらない');

  // こわれた記録でも開ける (閉じるときに今の記録が書かれるので、次のページのはじめに こわれた物を置く)
  await page.addInitScript((k) => { const v = sessionStorage.getItem('bad'); if (v) { localStorage.setItem(k, v); sessionStorage.removeItem('bad'); } }, KEY);
  for (const bad of ['{"v":1,"app":{"st":-3,"look":"x","snd":null,"fluid":9,"v":3}}', '{"v":1,"app":[1,2]}', 'こわれた']) {
    await T((v) => sessionStorage.setItem('bad', v), bad); await open('?test&dye=256');
    const m = await T(() => ({ ...window.__app.mem })); t.ok(m.look === 1 && m.snd === 1 && m.fluid === 1 && m.st >= 0 && m.st < 3, `こわれた記録でも、はじめから開ける (${bad.slice(0, 24)}… → ${JSON.stringify(m)})`);
  }

  // 時計 (59) と下の棒 (34) のよはく
  await T(() => { const s = document.documentElement.style; s.setProperty('--sa', '59px'); s.setProperty('--sb', '34px'); });
  const inside = async (n, q) => { const o = await T((q) => q.flatMap((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return [s, Math.round(r.top), Math.round(r.bottom), r.width > 0]; })).filter((v) => !v[3] || v[1] < 59 || v[2] > innerHeight - 34), q); t.ok(!o.length, `${n}: 字とボタンが、時計と下の棒に重ならない ${o.map((v) => v.join(' ')).join(' / ')}`); };
  await inside('はじめの画面', ['#pre', '#title h1 span', '#title h1 em', '#go']);
  await page.locator('#go').tap(); await run(90); await T(() => window.__app.draw(.01)); await inside('遊んでいるとき', ['#bar', '#clock', '#pause', '#base', '#fire', '#slip', '#big', '#ink']);
  await page.locator('#pause').tap(); await inside('ひとやすみ', ['#mMain h2', '#mMain button', '#ver']); await page.locator('#toMan').tap(); await inside('操作説明', ['#man h2', '#manBack']);
  await page.locator('#manBack').tap(); await page.locator('#resume').tap(); await T(() => { window.__app.left = .01; }); await run(480, 8); await inside('けっか', ['#win', '#pct', '#again']);
  await page.setViewportSize({ width: 430, height: 739 }); await T(() => { const s = document.documentElement.style; s.setProperty('--sa', '0px'); s.setProperty('--sb', '0px'); window.__app.pause(true); }); await page.locator('#toMan').tap();
  const man = await T(() => { const b = document.getElementById('manBack').getBoundingClientRect(), d = document.querySelector('#man dl'); d.scrollTop = 9999; return { top: document.querySelector('#man h2').getBoundingClientRect().top, bottom: b.bottom, h: innerHeight, last: d.lastElementChild.getBoundingClientRect().bottom <= d.getBoundingClientRect().bottom + 1 }; });
  t.ok(man.top >= 0 && man.bottom <= man.h && man.last, `低い画面 (Safari) でも、操作説明を送ってさいごまで読め、「もどる」が押せる (${JSON.stringify(man)})`);

  // ふつうの時計 (自分で進めない) でも動く
  await page.setViewportSize({ width: 430, height: 932 }); await open('?dye=256'); await page.locator('#go').tap();
  t.ok(await page.waitForFunction(() => window.__app.mode === 'play' && window.__app.left < 59, null, { timeout: 60000 }).then(() => true, () => false), 'ふつうに開いて、時計が進む');
  await T(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  t.ok(await T(() => window.__app.paused), '裏に回ると、ひとやすみになる'); await T(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  await T((k) => { localStorage.removeItem('kakugawari:suminuri'); localStorage.removeItem(k); }, KEY);
  t.ok(!errs.length, 'エラーが出ない ' + errs.join(' / '));
};
