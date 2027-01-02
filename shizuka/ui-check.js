/*
 * 静かの海 の操作の確認。node tools/browser-check.js shizuka で流れる。
 * 根っこの高さと帯の色 → 本物の指で 1 面 (噴射・傾き・失敗・もう一度・着陸) → 次の海へ → 10 の面を全部おりる → お金と格納庫
 * → 開き直しても記録が残る → 離した合図が届かないとき・裏に回る・噴射の音 → 時計と下の棒のよはく → こわれた記録
 * 時計を止め (still)、tick で自分で進める。本物の時計で動くことは、さいごに見る
 */
// 各面の降り方 (0.1 秒ごとの指。0 離す、ほかは傾き)。遊び方の数字 (重力・噴射・燃料・地形) が変わると届かなくなる見張りでもある
const ACT = [null, -1, -.5, 0, .5, 1, -.2, .2];
const WAY = [
  '00000000000000000000000000000000000000000000000000003534341122346033033106066420450304016064000270070364',
  '0000000000005550550000000000000000000000000000000000000055501501077201124476211111302222001024001302700110100073066401',
  '55500555055550000450000000000000000000000000000000000000000000500000000000001110110112113011113432111104755541100623600211044070364',
  '00000000000000555550510000000000000000000000000000000000005510000000000000011131132110121011211313010003007434372046603730457450060033007204003300365',
  '55550551005500000000555000000000000000000000000000000000000000000005550000202411113121110461110111100213460000620023300702004671',
  '5555040000000000000000000000000000000000000000000000000000000000000000000011102121100474130555045401774154133374155151655511211001101111111111101000000000030300771',
  '555505500000000000000000000000000007000000000000000000005550510000000000062405454112132321124061111020211011001042010400330072100676',
  '005550555000000000000000000000055505000000000000000050040000062012447161111100661111130010110201613000303371',
  '55550505450000000000000000000000055550005505154500000000000000000000000000000000000003001012420211001111102110111111110101113113045100370036030033003371',
  '0000000000000005550505450000000000000000000000000000000000000000000000000000355515055515551011700722111110100110011110111134421113101121212111101011110122421100000000005501464550550550100455555555555100000071'
];
module.exports = async function (page, t) {
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const T = (f, a) => page.evaluate(f, a);
  const wait = (f, ms) => page.waitForFunction(f, null, { timeout: ms || 8000 }).then(() => true, () => false);
  const still = (v) => T((v) => { window.__app.still = v; }, v !== false);
  const run = (n, draw) => T(([n, d]) => { for (let i = 0; i < n; i++) window.__app.tick(1 / 120, d); }, [n, draw ? 1 : 0]);
  const mode = () => T(() => window.__app.mode);
  const saved = () => T(() => { PWA.flush(); return JSON.parse(localStorage.getItem('kakugawari:shizuka')).app; });
  const on = (id) => T((id) => document.getElementById(id).classList.contains('on'), id);
  await page.setViewportSize({ width: 430, height: 932 }); await page.reload({ waitUntil: 'load' });   // ホーム画面から開いた大きさ (iPhone 16 Plus)
  const cdp = await page.context().newCDPSession(page), X = 215, Y = 700;
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 0 }] });
  await still();

  // 見張り: ホーム画面から開いたとき下に帯が出ない。上も下も黒でつながる
  const root = await T(() => { const cs = (s) => getComputedStyle(document.querySelector(s)), r = document.getElementById('c').getBoundingClientRect(); return { h: document.documentElement.getBoundingClientRect().height, pos: cs('html').position + cs('body').position, cv: [r.left, r.top, r.width, r.height].join(), fixed: [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed').length, bg: cs('html').backgroundColor + cs('body').backgroundColor, theme: document.querySelector('meta[name="theme-color"]').content, view: window.__app.view.join() }; });
  t.ok(root.h === 932 && root.pos === 'relativerelative' && root.fixed === 0 && root.cv === '0,0,430,932' && root.view === '430,932', `根っこと絵が画面の高さまである (${JSON.stringify(root)})`);
  t.ok(root.bg === 'rgb(0, 0, 0)rgb(0, 0, 0)' && root.theme === '#000000', '上下の帯の色が、ページの黒とそろう');

  // 1 面を本物の指で
  await page.locator('#bg').tap();
  t.ok(await mode() === 'ready' && await on('intro') && await page.locator('#in').textContent() === '静かの海', '「はじめる」で 1 面の名前が出る');
  t.ok(await wait(() => window.__app.ac && window.__app.ac.state === 'running'), '音の出口が動いている');
  await run(40); await touch('touchStart', X, Y); t.ok(await mode() === 'play' && !(await on('intro')), '押すと始まる');
  await run(12); const v0 = await T(() => window.__app.g.vy); await run(36); const v1 = await T(() => window.__app.g.vy); await touch('touchEnd'); await run(60); const v2 = await T(() => window.__app.g.vy);
  t.ok(v1 > v0 && v2 < v1, `押している間は噴射、離すと落ちる (${[v0, v1, v2].map((v) => v.toFixed(1)).join(' → ')})`);
  await touch('touchStart', X, Y); await touch('touchMove', X + 50, Y); await run(40); const r1 = await T(() => window.__app.g.a), vx1 = await T(() => window.__app.g.vx); await touch('touchMove', X - 50, Y); await run(60); const r2 = await T(() => window.__app.g.a); await touch('touchEnd');
  t.ok(r1 > .4 && vx1 > 1 && r2 < -.4, `指を右へずらすと右、左へずらすと左に傾く (${r1.toFixed(2)} / ${r2.toFixed(2)})`);
  for (let i = 0; i < 40 && await mode() === 'play'; i++) await run(60);
  await run(80, true); t.ok(await mode() === 'fail' && await on('fail') && /速すぎた|岩にふれた|傾きすぎ|はみ出した|すべった/.test(await page.locator('#fr').textContent()), `ぶつかると失敗して、わけが出る (${await page.locator('#fr').textContent()})`);
  t.ok((await saved()).fail[0] === 1 && !(await saved()).m[0], '失敗が記録に残り、着陸の丸は付かない');
  await page.touchscreen.tap(X, Y); t.ok(await mode() === 'ready' && await T(() => window.__app.g.i === 0 && window.__app.g.fuel === window.__app.ST[0].fuel), 'タップでもう一度、燃料も元どおり');
  // 落ちる速さを見ながら、指を押したり離したりして降りる
  await run(40); await touch('touchStart', X, Y); let down = true;
  for (let i = 0; i < 900 && await mode() === 'play'; i++) { const want = await T(() => { const g = window.__app.g; return g.vy < -Math.min(34, 2.5 + Math.max(0, g.y - 6) * .28); }); if (want !== down) { await touch(want ? 'touchStart' : 'touchEnd', X, Y); down = want; } await run(4); }
  if (down) await touch('touchEnd');
  await run(330, true); t.ok(await mode() === 'win' && await on('win'), `本物の指で、静かの海に着陸できる (${await page.locator('#wg').textContent()}・${await page.locator('#wn').textContent()}・${await page.locator('#wy').textContent()})`);
  const s1 = await saved(); t.ok(s1.m[0][0] === 1 && s1.open === 1 && s1.yen >= 160 && await page.locator('#wy').textContent() === '＋' + s1.yen + '万円', `お金がもらえて、次の面が開く (${s1.yen}万円)`);
  await page.locator('#wx').tap(); t.ok(await mode() === 'ready' && await page.locator('#in').textContent() === '晴れの海', '「次の海へ」で 2 面へ');

  // 10 の面を、はじめの燃料のまま全部おりる
  const names = [];
  for (let i = 1; i < 10; i++) {
    const r = await T(([i, w, A]) => { const a = window.__app; if (a.g.i !== i || a.mode !== 'ready') return { bad: a.g.i + a.mode }; return { n: a.g.s.n }; }, [i, WAY[i], ACT]);
    await run(40); await page.touchscreen.tap(X, Y);
    const e = await T(([w, A]) => { const a = window.__app, I = a.inp; for (const q of w) { const v = A[+q]; I.on = v !== null; I.x0 = 0; I.x = (v || 0) * 66; for (let k = 0; k < 12 && a.mode === 'play'; k++) a.tick(1 / 120, 0); } I.on = false; I.x = 0; return { mode: a.mode, end: a.g.end, fuel: a.g.fuel / a.g.s.fuel, t: a.g.t }; }, [WAY[i], ACT]);
    await run(330, true); names.push(r.n); t.ok(!r.bad && e.mode === 'win' && e.end.q && e.end.e, `${i + 1} 面「${r.n}」に、燃料を残して静かに降りられる (${e.t.toFixed(1)} 秒・のこり ${Math.round(e.fuel * 100)}%・${e.end && e.end.why || 'OK'})`);
    if (e.mode !== 'win') return; if (i < 9) await page.locator('#wx').tap();
  }
  t.ok(await page.locator('#wx').textContent() === '一覧へ', 'さいごの面のあとは「一覧へ」');
  await page.locator('#wx').tap(); const s2 = await saved();
  t.ok(await mode() === 'list' && await page.locator('#rows button:not([disabled])').count() === 10 && await page.locator('#rows i.y').count() >= 28 && s2.open === 9, `一覧に 10 面ならび、全部えらべて、丸も付く (${await page.locator('#rows i.y').count()} 個)`);
  t.ok(/版 \S+/.test(await page.locator('#ver').textContent()), `一覧のいちばん下に版の番号 (${await page.locator('#ver').textContent()})`);

  // 格納庫: 買う・乗りかえる・炎
  await page.locator('#list .kb').tap(); await run(3, true); t.ok(await mode() === 'hangar' && await page.locator('#hy').textContent() === s2.yen.toLocaleString() + '万円', `格納庫に、ためたお金が出る (${s2.yen}万円)`);
  t.ok(await T(() => window.__app.SH.map((s) => s.c).join() + '/' + window.__app.FL.map((s) => s.c).join()) === '0,200,450,800,1200,1800,2600,4000/0,150,400,900,1500', '値段がもとのまま');
  await page.locator('#sh button').nth(1).tap(); await page.locator('#hg').tap(); let s3 = await saved();
  t.ok(s3.yen === s2.yen - 200 && s3.ship === 1 && s3.own.includes(1) && await page.locator('#hg').textContent() === '使用中', '「つばめ」を買うと、200万円へって、すぐ使える');
  await page.locator('#h1').tap(); await page.locator('#sh button').nth(1).tap(); await page.locator('#hg').tap(); s3 = await saved(); t.ok(s3.yen === s2.yen - 350 && s3.fl === 1, '炎の「白刃」も買える');
  await page.locator('#h0').tap(); await page.locator('#sh button').nth(6).tap(); await page.locator('#hg').tap(); s3 = await saved(); const left = s2.yen - 2950; t.ok(s3.yen === left && s3.ship === 6, `「夜叉」も買える (のこり ${left}万円)`);
  await page.locator('#sh button').nth(7).tap(); t.ok(left < 4000 && await page.locator('#hg').isDisabled() && await page.locator('#hg').textContent() === `あと ${4000 - left}万円`, `足りないと買えない (${await page.locator('#hg').textContent()})`);
  await page.locator('#sh button').nth(0).tap(); await page.locator('#hg').tap(); s3 = await saved(); t.ok(s3.ship === 0 && s3.yen === left, '持っているロケットに乗りかえるのは、ただ');
  await page.locator('#sh button').nth(1).tap(); await page.locator('#hg').tap(); await page.locator('#hb').tap(); t.ok(await mode() === 'list', '「もどる」で一覧に戻る');

  // 閉じて開き直す
  s3 = await saved(); await page.reload({ waitUntil: 'load' }); await still(); await page.locator('#bt').tap(); const s4 = await T(() => window.__app.sv);
  t.ok(s4.yen === s3.yen && s4.ship === 1 && s4.fl === 1 && s4.open === 9 && await page.locator('#rows i.y').count() >= 28, `開き直しても、お金・ロケット・炎・面の進みが残る (${s4.yen}万円)`);
  t.ok(await T(() => localStorage.getItem('shizuka-v1') === null), '記録は、このアプリだけの名前に入る');
  await page.locator('#rows button').nth(3).tap(); t.ok(await mode() === 'ready' && await page.locator('#in').textContent() === '雲の海', '一覧からえらんだ面が始まる');

  // 見張り: 離した合図が届かなくても、次の指で動かせる
  await run(40); await T(([x, y]) => document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown', { pointerId: 77, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, clientX: x, clientY: y })), [X, Y]);
  const stuck = await T(() => window.__app.inp.id + String(window.__app.inp.on)); await touch('touchStart', X, Y); const held = await T(() => window.__app.inp.id !== 77 && window.__app.inp.on); await touch('touchEnd');
  t.ok(stuck === '77true' && held && await T(() => window.__app.inp.id === null && !window.__app.inp.on), `離した合図が届かなくても、次の指で噴射と停止ができる (${stuck})`);
  // 見張り: 噴射のすぐあとに「一覧」を押しても、噴射の音が残らない
  await touch('touchStart', X, Y); await run(30); await still(false); await wait(() => window.__app.eng.gain.value > .2); const loud = await T(() => window.__app.eng.gain.value); await T(() => document.getElementById('bl').click());
  t.ok(loud > .2 && await wait(() => window.__app.eng.gain.value < .005, 3000), `一覧へ行くと噴射の音が止まる (${loud.toFixed(2)} → ${(await T(() => window.__app.eng.gain.value)).toFixed(3)})`); await touch('touchEnd');
  await T(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); t.ok(await wait(() => window.__app.ac.state === 'suspended'), '裏に回ると音が止まる');
  await T(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }); t.ok(await wait(() => window.__app.ac.state === 'running'), '戻ると音も戻る');
  await page.locator('#rows button').nth(0).tap(); await page.locator('#bs').tap(); t.ok((await saved()).mute === true && await page.locator('#bs').textContent() === '音 なし', '「音」を切れて、記録に残る'); await page.locator('#bs').tap();

  // 時計 (59) と下の棒 (34) のよはく
  await T(() => { const s = document.documentElement.style; s.setProperty('--sa', '59px'); s.setProperty('--sb', '34px'); dispatchEvent(new Event('resize')); }); await still();
  t.ok(await T(() => window.__app.safe.join()) === '59,34', '絵のほうにも、よはくが伝わる');
  const inside = async (n, q) => { const o = await T((q) => q.flatMap((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return [s, Math.round(r.top), Math.round(r.bottom), r.width > 0]; })).filter((v) => !v[3] || v[1] < 59 || v[2] > innerHeight - 34), q); t.ok(!o.length, `${n}: 字とボタンが、時計と下の棒に重ならない ${o.map((v) => v.join(' ')).join(' / ')}`); };
  await inside('遊んでいるとき', ['#bl', '#bs', '#in', '#ir', '#ih']);
  const px = () => T(() => { const k = document.getElementById('c'), d = k.width / 430, c = k.getContext('2d'), rows = []; for (let y = 50; y < 90; y++) if (c.getImageData(100 * d, y * d, 1, 1).data[0] > 200) rows.push(y); return rows; });
  await run(1, true); const bar = await px(); t.ok(bar.includes(74) && bar.every((y) => y > 62), `燃料の線が、時計の下にある (上から ${bar.join()})`);
  await page.locator('#bl').tap(); await inside('一覧', ['#list h2', '#list .kb']); await T(() => { document.getElementById('list').scrollTop = 9999; }); await inside('一覧の下', ['#ver']); t.ok(await T(() => document.getElementById('list').getBoundingClientRect().top === 59), '一覧は時計の下で切れる');
  await T(() => { document.getElementById('list').scrollTop = 0; }); await page.locator('#list .kb').tap(); await inside('格納庫', ['#hb', '#hy', '#hn', '#hp', '#h0', '#h1', '#sh button', '#hg']);
  await T(() => window.__app.title()); await inside('タイトル', ['#title h1', '#title p', '#bg', '#bt', '#title .kb']);

  // こわれた記録でも開ける
  for (const bad of ['{"v":1,"app":{"m":{"0":"x","1":[1]},"b":{"0":"abc"},"open":99,"yen":"たくさん","ship":42,"own":"x","ownf":[9,"a"],"fail":3}}', '{"v":1,"app":[]}', '{こわれた']) {
    await page.goto('about:blank').catch(() => {}); await page.goto(t.URL, { waitUntil: 'commit' }); await T((b) => localStorage.setItem('kakugawari:shizuka', b), bad); await T(() => { const g = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'kakugawari:shizuka') return; g.call(this, k, v); }; }); await page.reload({ waitUntil: 'load' });
    const q = await T(() => window.__app && { yen: window.__app.sv.yen, ship: window.__app.sv.ship, open: window.__app.sv.open }); await page.locator('#bt').tap(); await page.locator('#list .kb').tap();
    t.ok(q && Number.isFinite(q.yen) && q.ship === 0 && q.open <= 9 && await page.locator('#sh button').count() === 8, `こわれた記録でも開ける (${bad.slice(0, 24)}… → ${JSON.stringify(q)})`);
  }

  // 本物の時計で動く
  await page.locator('#hb').tap(); await page.locator('#rows button').nth(0).tap(); await page.waitForTimeout(400); await touch('touchStart', X, Y); await page.waitForTimeout(300); await touch('touchEnd');
  t.ok(await wait(() => window.__app.g.t > .5, 20000) && await wait(() => window.__app.mode === 'fail', 30000), '本物の時計で進み、噴射しなければ落ちて失敗する');
  t.ok(errs.length === 0, `エラー 0 (${errs.join(' / ')})`);
  await T(() => { window.__app.still = true; window.__app.store.data.app = {}; PWA.flush(); });
};
