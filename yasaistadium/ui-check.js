/*
 * やさいスタジアム の操作の確認。node tools/browser-check.js yasaistadium で流れる。
 * 根っこの高さと上下の色 → 打つ・走る・投げる・守るを本物の指で → 全チームと最後まで → つづきから
 * → ガチャ → チームの入れかえ → 設定 → 記録が残る → 壊れた記録・視差効果を減らす
 * CI は描くのが遅いので、タイミングが要る所は時計を止め (frozen)、step で自分で進める
 */
module.exports = async function (page, t) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const T = (f, a) => page.evaluate(f, a);
  const wait = (f, ms) => page.waitForFunction(f, null, { timeout: ms || 8000 }).then(() => true, () => false);
  const box = (s) => T((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, s);
  const H = await T(() => innerHeight), W = await T(() => innerWidth);

  // 見張り: ホーム画面から開いたとき下に帯が出ない。上下のはしの色がページとつながる
  const root = await T(() => {
    const cs = (s) => getComputedStyle(document.querySelector(s)), q = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [cs(s).position, r.top, r.bottom].join(); };
    return { html: document.documentElement.getBoundingClientRect().height, pos: cs('html').position + cs('body').position, bg: cs('html').backgroundColor, nav: cs('#nav').backgroundColor, c: q('#c'), menu: q('#menu'), theme: document.querySelector('meta[name="theme-color"]').content, size: window.__app.size.join() };
  });
  t.ok(root.html >= H && root.pos === 'relativerelative', `根っこが画面の高さまである (${root.html} / ${H})`);
  t.ok(root.c === `absolute,0,${H}` && root.menu === root.c && root.size === `${W},${H}`, `球場の絵もメニューも、画面の上から下まである (${root.c} / ${root.size})`);
  t.ok(root.nav === root.bg, `下のはしの色が、メニューの台と同じ (${root.nav})`);
  await page.waitForTimeout(200);
  const sky = await T(() => [...document.getElementById('hero').getContext('2d').getImageData(4, 4, 1, 1).data].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join(''));
  t.ok('#' + sky === root.theme, `上のはしの色が、タイトルの空と同じ (#${sky} / ${root.theme})`);

  // タイトル → 試合
  t.ok(await T(() => document.querySelectorAll('[data-o]:not(:disabled)').length) === 1, 'はじめは 1 つめのチームだけ選べる');
  const play = await box('#play'), nav = await box('#nav');
  t.ok(play.b < nav.t, `「しあい かいし」がメニューに隠れない (${Math.round(play.b)} / ${Math.round(nav.t)})`);
  await page.locator('#play').tap();
  t.ok(await wait(() => window.__app.M && window.__app.M.ph === 'pitch'), '「しあい かいし」で始まり、コンピュータが投げてくる');
  t.ok(await T(() => window.__app.AC && window.__app.AC.state === 'running'), '音の出口が動いている');
  const sw = await box('#bSw'), bd = await box('#board');
  t.ok(sw.b <= H - 14 && sw.r <= W && sw.w > 100, `「うつ」が画面に収まる (下端 ${Math.round(sw.b)} / ${H})`);
  t.ok(bd.l >= 0 && bd.r <= W, 'スコアボードが画面に収まる');

  // 打つ: ボールがホームに来たところで、本物の指で「うつ」
  await T(() => { const A = window.__app; A.frozen = true; const go = () => { A.startMatch(0); A.frozen = true; A.pitch(0, 0, 0); while (A.M.t < A.M.p.W + A.M.p.T - .05) A.step(1 / 120); }; go(); window.__go = go; });
  await page.locator('#bSw').tap();
  const hit = await T(() => { const A = window.__app; const sw = !!A.M.sw; for (let i = 0; i < 60 && A.M.ph === 'pitch'; i++) A.step(1 / 120); return { sw, ph: A.M.ph, bl: !!A.M.bl }; });
  t.ok(hit.sw && hit.bl, `ボールがホームに来たとき「うつ」を押すと当たる (${hit.ph})`);
  // 走る: 長打にして「すすめ」
  await T(() => { const A = window.__app; A.S.set.lv = 1; A.M.ph = 'pitch'; A.M.bl = null; A.M.sw = { t: 0 }; A.M.p = { ty: 0, aim: 0, bend: 0, off: 0, W: .62, T: 1, pw: 1 }; A.M.bx = 0; let n = 0; while (!A.contact(0, 0) && n++ < 50); A.M.bl.vx = 9; A.M.bl.vy = 24; A.M.bl.vz = 3; for (let i = 0; i < 90; i++) A.step(1 / 60); });
  const to0 = await T(() => window.__app.M.R[0].to);
  t.ok(await page.locator('#pRun').isVisible(), '打ったあと「すすめ」「もどれ」が出る');
  await page.locator('#bGo').tap();
  const to1 = await T(() => window.__app.M.R[0].to);
  t.ok(to1 === to0 + 1, `「すすめ」で次の るいへ向かう (${to0} → ${to1})`);

  // 守る: スティック (左) とボタン (右) を、指 2 本で
  await T(() => { const A = window.__app; A.startMatch(0, { half: 1 }); A.frozen = true; for (let i = 0; i < 20; i++) A.step(1 / 60); });
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y], id) => ({ x, y, id })) });
  const st = () => T(() => { const s = window.__app.stick; return [s.on, +s.x.toFixed(2), +s.y.toFixed(2)].join(); });
  t.ok(await page.locator('#pPit').isVisible(), '守りでは、投げるボタンが 3 つ出る');
  const S0 = [100, H - 150], fast = await box('#pPit [data-p="1"]');
  await touch('touchStart', S0); await touch('touchMove', [S0[0] + 60, S0[1]]);
  const s1 = await st();
  const aim = await T(() => { for (let i = 0; i < 15; i++) window.__app.step(1 / 60); return window.__app.M.aim; });
  t.ok(s1 === 'true,1,0' && aim > .3, `スティックを右にたおすと、ねらいが右へ動く (${aim.toFixed(2)})`);
  await touch('touchStart', [S0[0] + 60, S0[1]], [fast.x, fast.y]);
  t.ok(await T(() => window.__app.M.ph === 'pitch' && window.__app.M.p.ty === 1), 'スティックをにぎったまま、もう片方の指で投げられる');
  await touch('touchEnd');
  t.ok(await st() === 'false,0,0', '指を離すとスティックがまん中に戻る');
  // 見張り: 離した合図が届かなくても、次にふれたとき直る
  await T(() => { window.__eat = (e) => e.stopImmediatePropagation(); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(n, window.__eat, true); });
  await touch('touchStart', S0); await touch('touchMove', [S0[0] - 50, S0[1]]); await touch('touchEnd');
  const s2 = await st();
  await T(() => { for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) removeEventListener(n, window.__eat, true); });
  await touch('touchStart', S0); await touch('touchMove', [S0[0] + 50, S0[1]]); const s3 = await st(); await touch('touchEnd');
  t.ok(s2 === 'true,-1,0' && s3 === 'true,1,0' && await st() === 'false,0,0', `離した合図が届かなくても、次にふれるとスティックが使える (${s2} → ${s3})`);
  // ゴロをとって 1 るいへ
  // (とった所が 1 るいに近いと走ってふむので、三塁がわの外野で、打者がまだ走っているときを選ぶ)
  await T(() => { const A = window.__app; A.S.set.lv = 2; for (let k = 0; k < 400; k++) { A.startMatch(0, { half: 1 }); A.frozen = true; A.M.p = { ty: 0, aim: 0, bend: 0, off: 0, W: .62, T: 1, pw: 1 }; A.M.sw = { t: 0 }; let n = 0; while (!A.contact(0, 0) && n++ < 50); for (let i = 0; i < 400 && A.M.ph === 'play' && A.M.bl.m === 'live' && !A.M.bl.over; i++) A.step(1 / 60); const m = A.M; if (m.ph === 'play' && m.bl.m === 'held' && m.hold.x < 0 && !m.caught) break; } });
  const held = await T(() => window.__app.M.bl.m);
  await page.locator('#pThr [data-b="1"]').tap();
  const thr = await T(() => ({ m: window.__app.M.bl.m, b: window.__app.M.bl.b }));
  t.ok(held === 'held' && thr.m === 'thr' && thr.b === 1, `ボールをとって「1るい」を押すと投げる (${held} → ${thr.m})`);
  const ended = await T(() => { const A = window.__app; for (let i = 0; i < 1800 && A.M.ph === 'play'; i++) A.step(1 / 60); return A.M.ph; });
  t.ok(ended === 'dead', 'そのあと、プレーが終わる');

  // 裏に回る → 戻る
  const hide = (v) => T((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await hide(true);
  t.ok(await wait(() => window.__app.AC.state === 'suspended', 3000), '裏に回ると音が止まる');
  await hide(false);

  // やめる: 2 回押すとメニューへ
  await page.locator('#quit').tap();
  t.ok(await T(() => !!window.__app.M && document.getElementById('quit').textContent === 'ほんとうに？'), '「やめる」は 1 回ではやめない');
  await page.locator('#quit').tap();
  t.ok(await T(() => !window.__app.M && !document.getElementById('menu').hidden), 'もう 1 回押すとメニューに戻る');

  // 全チームと、コンピュータどうしで最後まで
  const all = await T(() => {
    const A = window.__app, out = []; A.S.set.snd = 0; A.AUTO = 1;
    for (let op = 0; op <= 8; op++) for (const inn of [3, 5]) { A.S.set.inn = inn; A.S.win = op; const c = A.S.coin; A.startMatch(op); A.frozen = true; let n = 0, bad = 0; while (A.M && n++ < 2e5) { A.step(1 / 60); if (A.M && A.M.bl && !isFinite(A.M.bl.x + A.M.bl.z)) bad++; } out.push({ op, inn, end: !A.M, bad, up: A.S.coin > c, box: (({ top, bottom }) => [top, bottom])(document.querySelector('#ov > div').getBoundingClientRect()) }); document.getElementById('eo').onclick(); }
    A.AUTO = 0; A.S.set.snd = 1; A.S.set.inn = 3; A.S.set.lv = 0; return out;
  });
  t.ok(all.length === 18 && all.every((a) => a.end && !a.bad && a.up), `全チームと 3 回・5 回の試合が最後まで進み、コインがもらえる (${all.length} 試合)`);
  t.ok(all.every((a) => a.box[0] >= 0 && a.box[1] <= H), '試合のあとの画面が収まる');

  // とちゅうで閉じても「つづきから」
  await T(() => { const A = window.__app; A.S.win = 2; A.AUTO = 1; A.startMatch(1); A.frozen = true; let n = 0; while (A.M && A.M.inn < 2 && n++ < 1e5) A.step(1 / 60); A.AUTO = 0; PWA.flush(); });
  const mid = await T(() => { const m = window.__app.S.m; return [m.op, m.inn, m.half, m.sc.join('-'), m.outs].join(); });
  await page.reload({ waitUntil: 'load' });
  t.ok(/つづきから（2かい/.test(await page.locator('#res').textContent()), 'とちゅうで閉じても「つづきから」が出る');
  await page.locator('#res').tap();
  const back = await T(() => { const m = window.__app.M; return [m.op, m.inn, m.half, m.sc.join('-'), m.outs].join(); });
  t.ok(back === mid, `つづきが同じ所から始まる (${mid} / ${back})`);
  await page.locator('#quit').tap(); await page.locator('#quit').tap();

  // ガチャ: 1 かい → 10 かい
  await T(() => { const A = window.__app; A.S.coin = 1000; A.S.m = null; });
  await page.locator('#nav [data-t="gacha"]').tap();
  const own = () => T(() => Object.values(window.__app.S.own).reduce((a, b) => a + b, 0));
  const o0 = await own();
  await page.locator('#g1').tap();
  for (let i = 0; i < 3; i++) { await page.locator('#gc').tap(); await page.waitForTimeout(60); }
  await page.locator('#ov .cta').waitFor({ timeout: 20000 });
  const c1 = await T(() => window.__app.S.coin), o1 = await own();
  t.ok(c1 === 900 && o1 === o0 + 1, `1 かい引くと 100 コイン減り、選手が増えるかレベルが上がる (${c1}、${o0} → ${o1})`);
  await page.locator('#ov .cta').tap();
  await page.locator('#g10').tap();
  for (let i = 0; i < 3; i++) { await page.locator('#gc').tap(); await page.waitForTimeout(60); }
  await page.locator('#ov .cta').waitFor({ timeout: 20000 });
  await page.locator('#ov .cta').tap();
  const ten = await T(() => ({ n: document.querySelectorAll('#ov .cd').length, hi: [...document.querySelectorAll('#ov .star')].some((e) => e.textContent.length > 2), sc: document.getElementById('ov').scrollWidth <= innerWidth }));
  t.ok(ten.n === 10 && ten.hi && ten.sc, '10 かい引くと 10 人出て、★★★いじょうが入る');
  await page.locator('#gk').tap();
  t.ok(await page.locator('#g1').isDisabled() === (await T(() => window.__app.S.coin) < 100), 'コインが足りないと引けない');

  // チーム: 入れかえ・おまかせ
  await page.locator('#nav [data-t="team"]').tap();
  const od = () => T(() => window.__app.S.order.join());
  const before = (await od()).split(',');
  await page.locator('.row').nth(0).tap(); await page.locator('.row').nth(1).tap();
  const after = (await od()).split(',');
  t.ok(after[0] === before[1] && after[1] === before[0], `2 人タップすると打順が入れかわる (${before.slice(0, 2)} → ${after.slice(0, 2)})`);
  await page.locator('#auto').tap();
  const au = (await od()).split(',');
  t.ok(new Set(au).size === 9 && au.includes(await T(() => window.__app.S.pit)), 'おまかせで 9 人がそろい、ピッチャーも入っている');
  t.ok(await T(() => [...document.querySelectorAll('.row, .cd')].every((e) => e.scrollWidth <= e.clientWidth + 1) && document.getElementById('page').scrollWidth <= innerWidth), '選手の札が横にはみ出さない');
  await page.locator('#page .cd').last().scrollIntoViewIfNeeded();
  t.ok((await box('#page .cd:last-child')).b <= (await box('#nav')).t + 1, '図鑑の最後までスクロールできる');

  // せってい と 記録
  await page.locator('#nav [data-t="set"]').tap();
  t.ok(/^版 \S+/.test(await page.locator('.ver').textContent()), 'せっていに版の番号が出る');
  await page.locator('[data-s="snd"][data-v="0"]').tap();
  await page.locator('[data-s="inn"][data-v="5"]').tap();
  const snap = () => T(() => { const { coin, own, order, pit, set } = window.__app.S; return JSON.stringify([coin, own, order, pit, set]); });
  const a = await snap();
  await T(() => PWA.flush());
  t.ok(await T(() => !!JSON.parse(localStorage.getItem('kakugawari:yasaistadium')).app.save && localStorage.getItem('yasai-stadium-v1') === null), '記録が kakugawari:yasaistadium に残る');
  await page.reload({ waitUntil: 'load' });
  t.ok(await snap() === a, '開き直しても、コイン・選手・打順・設定が同じ');

  // 見張り: 時計と下の棒のよはくがあっても、ピッチャーが打者の名前の札に、タイトルがコインの札にかくれない
  await page.setViewportSize({ width: 430, height: 932 });
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34 } });
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(200);
  const sf = await T(() => window.__app.safe), coin = await box('#coin');
  t.ok(sf[0] === 59 && sf[1] === 34, `上 59・下 34 のよはくが読めている (${sf})`);
  t.ok(coin.b <= sf[2] - 40, `タイトルの字がコインの札の下にある (札の下端 ${Math.round(coin.b)} / 字の下端 ${Math.round(sf[2])})`);
  t.ok((await box('#play')).b < (await box('#nav')).t, 'よはくがあっても「しあい かいし」がメニューに隠れない');
  await page.locator('#play').tap();
  const pit = await T(() => { const A = window.__app; A.frozen = true; for (let i = 0; i < 200; i++) A.camera(1 / 30); const f = A.M.F[0]; return A.Y(f.y); }), who = await box('#who');
  t.ok(pit - 92 >= who.b, `ピッチャーの頭が札より下にある (足もと ${Math.round(pit)} / 札の下端 ${Math.round(who.b)})`);
  const cf = await T(() => { const A = window.__app; A.startMatch(0, { half: 1 }); A.frozen = true; A.M.p = { ty: 0, aim: 0, bend: 0, off: 0, W: .62, T: 1, pw: 1 }; A.M.sw = { t: 0 }; let n = 0; while (!A.contact(0, 0) && n++ < 50); for (let i = 0; i < 200; i++) A.camera(1 / 30); return A.Y(60); }), tip = await box('#tip');
  t.ok(cf - 44 >= who.b && cf > tip.b, `まもりで、センターの選手が札や説明の字にかくれない (足もと ${Math.round(cf)} / 札 ${Math.round(who.b)} / 字 ${Math.round(tip.b)})`);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: {} });

  // 壊れた記録でも開ける。「視差効果を減らす」でも大きな字が見える
  await T(() => { window.__app.rec.data.app.save = { own: 5, order: ['x'], coin: 'a' }; PWA.flush(); });
  await page.reload({ waitUntil: 'load' });
  t.ok(await T(() => window.__app.S.order.length === 9 && document.querySelectorAll('#play').length === 1), '記録が壊れていても開ける');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#play').tap();
  t.ok(await wait(() => +getComputedStyle(document.getElementById('big')).opacity > .9, 3000), '「視差効果を減らす」でも「プレイボール！」が見える');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  t.ok(errs.length === 0, `遊んでいるあいだにエラーが出ない (${errs.join(' / ') || 'なし'})`);
  await T(() => window.__app.rec.resetAll());
};
