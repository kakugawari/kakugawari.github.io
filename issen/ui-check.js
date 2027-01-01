/*
 * いっせん道中 の操作の確認。node tools/browser-check.js issen で流れる。
 * 根っこの高さと上下の色・字体 → 本物の指で線を引いて斬る・盾・矢 → 離した合図が届かないとき → 止める・裏に回る
 * → 技をえらぶ → たおれる → 京に着く → つづきから → 全部の宿場を 3 つの難しさで最後まで → 時計と下の棒のよはく → こわれた記録
 * CI は描くのが遅いので、時計を止め (frozen)、step で自分で進める
 */
module.exports = async function (page, t) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const T = (f, a) => page.evaluate(f, a);
  const wait = (f, ms) => page.waitForFunction(f, null, { timeout: ms || 8000 }).then(() => true, () => false);
  const box = (s) => T((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, s);
  const H = await T(() => innerHeight), W = await T(() => innerWidth);

  // 見張り: ホーム画面から開いたとき下に帯が出ない。上下のはしの色がページとつながる
  const root = () => T(() => {
    const cs = (e) => getComputedStyle(e), c = document.getElementById('c').getBoundingClientRect();
    const hex = (s) => '#' + s.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join('');
    return { html: document.documentElement.getBoundingClientRect().height, pos: cs(document.documentElement).position + cs(document.body).position + cs(document.getElementById('st')).position, c: [c.left, c.top, c.right, c.bottom].map(Math.round).join(), bg: hex(cs(document.documentElement).backgroundColor), theme: document.querySelector('meta[name="theme-color"]').content };
  });
  const r0 = await root();
  t.ok(r0.html >= H && r0.pos === 'relativerelativeabsolute', `根っこが画面の高さまである (${r0.html} / ${H})`);
  t.ok(r0.c === `0,0,${W},${H}`, `絵が画面の上から下まである (${r0.c})`);
  const edge = (dy) => T((dy) => { const c = document.getElementById('c'), A = window.__app; A.draw(); const d = c.getContext('2d').getImageData(c.width * .5 | 0, dy < 0 ? c.height - 2 : 1, 1, 1).data; return '#' + [...d].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join(''); }, dy);
  const near = (a, b) => [1, 3, 5].every((i) => Math.abs(parseInt(a.substr(i, 2), 16) - parseInt(b.substr(i, 2), 16)) <= 4);
  await T(() => { window.__app.frozen = true; });
  for (let i = 0; i < 5; i++) {
    await T((i) => window.__app.go([0, 4, 1, 2, 9][i], {}, 0), i); await T(() => { const A = window.__app; A.ban = null; });
    const r = await root(), a = await edge(1), b = await edge(-1);
    t.ok(near(a, r.theme) && near(b, r.bg), `上下のはしの色がページの色と同じ (上 ${a} / ${r.theme}、下 ${b} / ${r.bg})`);
  }
  await T(() => window.__app.title());
  t.ok(await wait(() => ['40px "Yuji Boku"', '500 16px "Zen Maru Gothic"', '900 16px "Zen Maru Gothic"'].every((f) => document.fonts.check(f, '斬')) && [...document.fonts].every((f) => f.status === 'loaded')), '入れてある字体が 3 つとも読める');
  t.ok(await T(() => !performance.getEntriesByType('resource').some((e) => new URL(e.name).origin !== location.origin)), 'よそのサイトから何も読み込まない (ネットが無くても同じ字)');

  // タイトル
  await T(() => { window.__app.store.set('run', null); window.__app.title(); });
  t.ok(await page.locator('#ct').isHidden(), 'はじめは「つづきから」が出ない');
  const h1 = await box('#title h1'), go = await box('#go'), df = await box('#df');
  t.ok(h1.t >= 0 && h1.b <= H && df.r <= h1.l + 1 && go.r <= h1.l + 1, `題字とボタンが重ならない (${Math.round(df.r)} / ${Math.round(h1.l)})`);
  await page.locator('#df button').nth(0).tap();
  t.ok(await T(() => window.__app.df === 0 && window.__app.store.get('df') === 0), '「やさしい」をえらべる');
  await page.locator('#go').tap();
  t.ok(await T(() => window.__app.mode === 'play' && window.__app.stage === 0 && window.__app.hp === 5), '「はじめる」で日本橋から始まる');
  t.ok(await T(() => window.__app.ac && window.__app.ac.state === 'running'), '音の出口が動いている');

  // 本物の指で線を引く
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y], id) => ({ x, y, id })) });
  const geo = await T(() => { const r = document.getElementById('c').getBoundingClientRect(); return { l: r.left, t: r.top, S: window.__app.geo.S }; });
  const px = ([x, y]) => [geo.l + x * geo.S, geo.t + y * geo.S];
  const swipe = async (pts, end = true) => { await touch('touchStart', px(pts[0])); for (const p of pts.slice(1)) await touch('touchMove', px(p)); if (end) await touch('touchEnd'); };
  const put = (list, p) => T(({ list, p }) => { const A = window.__app; A.ban = null; A.ink = 600; Object.assign(A.P, p); A.P.inv = 0; A.es = list.map((e) => ({ ...A.TY[e.k], k: e.k, x: e.x, y: e.y, hp: A.TY[e.k].hp, mh: A.TY[e.k].hp, f: e.f || 0, sp0: 0, cd: e.cd ?? 99, w: 0, wb: 0, ga: 0, burn: 0, sm: 5 })); A.wave = 1; }, { list, p });
  const fin = () => T(() => { const A = window.__app; let n = 0; A.step(1 / 60); while (A.ph && n++ < 600) { A.step(1 / 60); if (n % 6 === 0) A.draw(); } return { ph: A.ph, es: A.es.length, score: A.score, x: A.P.x, y: A.P.y, hp: A.hp }; });
  const Y = await T(() => window.__app.geo.TOP + 200);
  await put([{ k: 'k', x: 120, y: Y }, { k: 'k', x: 200, y: Y }, { k: 'k', x: 280, y: Y }, { k: 'k', x: 200, y: Y + 160 }], { x: 60, y: Y });
  await swipe([[100, Y], [200, Y], [330, Y]], false);
  const held = await T(() => ({ n: window.__app.path.length, ink: window.__app.path.len })); await touch('touchEnd');
  const c1 = await fin();
  t.ok(held.n >= 3 && c1.es === 1 && Math.abs(c1.x - 330) < 3, `引いた線の通りに駆け抜け、線の上の 3 体だけ斬る (残り ${c1.es}、${Math.round(c1.x)})`);
  await put([{ k: 'k', x: 120, y: Y }, { k: 'k', x: 200, y: Y }, { k: 'k', x: 280, y: Y }], { x: 60, y: Y });
  await swipe([[100, Y], [330, Y]]); const c2 = await fin();
  t.ok(c2.es === 0 && c2.score >= c1.score + 500, `全部を 1 回で斬ると「一閃」で点が大きい (${c1.score} → ${c2.score})`);
  // 盾鬼: 正面 (左を向いている) からは防がれ、後ろからは斬れる
  await put([{ k: 't', x: 200, y: Y, f: Math.PI }], { x: 60, y: Y }); await swipe([[100, Y], [330, Y]]); const s1 = await fin();
  await put([{ k: 't', x: 200, y: Y, f: Math.PI }], { x: 340, y: Y }); await swipe([[300, Y], [60, Y]]); const s2 = await fin();
  t.ok(s1.es === 1 && s2.es === 0, '盾鬼は正面だと防がれ、後ろからだと斬れる');
  // 槍鬼の正面はケガ、鬼の攻撃もケガ
  const hp0 = await T(() => window.__app.hp);
  await put([{ k: 'y', x: 200, y: Y, f: Math.PI }], { x: 60, y: Y }); await swipe([[100, Y], [330, Y]]); const y1 = await fin();
  await put([{ k: 'k', x: 90, y: Y, f: Math.PI, cd: 0 }], { x: 60, y: Y });
  const hp2 = await T(() => { const A = window.__app; for (let i = 0; i < 120; i++) A.step(1 / 60); return A.hp; });
  t.ok(y1.hp === hp0 - 1 && hp2 < y1.hp, `槍に正面から行く・鬼になぐられると体力がへる (${hp0} → ${y1.hp} → ${hp2})`);

  // 見張り: 離した合図が届かなくても、次にふれたとき線が引ける
  await put([{ k: 'k', x: 200, y: Y }, { k: 'k', x: 200, y: Y + 150 }], { x: 60, y: Y });
  await T(() => { window.__eat = (e) => e.stopImmediatePropagation(); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(n, window.__eat, true); });
  await swipe([[100, Y], [150, Y]]);
  const stuck = await T(() => { for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) removeEventListener(n, window.__eat, true); return !!window.__app.path; });
  await swipe([[100, Y], [330, Y]]); const l1 = await fin();
  t.ok(stuck && l1.es === 1, `離した合図が届かなくても、次にふれると線が引ける (残り ${l1.es})`);

  // 止める・裏に回る
  await page.locator('#pz').tap();
  t.ok(await T(() => window.__app.mode === 'pause') && /^版 \S+/.test(await page.locator('#ver').textContent()), '一時停止できて、版の番号が出る');
  await page.locator('#m1').tap();
  t.ok(await T(() => window.__app.mode === 'play'), '「つづける」で戻る');
  const hide = (v) => T((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await swipe([[100, Y], [150, Y]], false); await hide(true);
  t.ok(await wait(() => window.__app.mode === 'pause' && !window.__app.path && window.__app.ac.state === 'suspended', 3000), '線を引いている最中に裏に回ると、止まって音も止まる');
  await touch('touchEnd'); await hide(false); await page.locator('#m1').tap();

  // 技をえらぶ
  await T(() => { const A = window.__app; A.es = []; A.clear(); });
  const pk = await T(() => { const c = [...document.querySelectorAll('#cards button')]; return { n: c.length, k: c[0].dataset.k, fit: c.every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && e.scrollWidth <= e.clientWidth + 1; }) }; });
  t.ok(pk.n === 3 && pk.fit, '宿場を抜けると技が 3 つ出て、画面に収まる');
  await page.waitForTimeout(450); await page.locator('#cards button').first().tap();
  t.ok(await T((k) => window.__app.mode === 'play' && window.__app.stage === 1 && window.__app.sk[k] === 1, pk.k), `えらんだ技をおぼえて次の宿場へ進む (${pk.k})`);

  // 閉じても「つづきから」
  const mid = await T(() => { PWA.flush(); const A = window.__app; return [A.stage, JSON.stringify(A.sk), A.score, A.hp, A.mhp, A.df].join(); });
  t.ok(await T(() => !!JSON.parse(localStorage.getItem('kakugawari:issen')).app.run && !Object.keys(localStorage).some((k) => k.startsWith('issen-'))), '記録が kakugawari:issen に残る');
  await page.reload({ waitUntil: 'load' });
  t.ok(/^つづきから（やさしい・品川）$/.test(await page.locator('#ct').textContent()), '開き直すと「つづきから（やさしい・品川）」が出る');
  await T(() => { window.__app.frozen = true; });
  await page.locator('#ct').tap();
  const back = await T(() => { const A = window.__app; return [A.stage, JSON.stringify(A.sk), A.score, A.hp, A.mhp, A.df].join(); });
  t.ok(back === mid, `つづきが同じ所から始まる (${back})`);

  // たおれる → もう一度
  await T(() => { const A = window.__app; A.hp = 0; A.over(); });
  t.ok(await wait(() => document.getElementById('msg').classList.contains('on')) && /品川/.test(await page.locator('#mp').textContent()), 'たおれると結果が出る');
  t.ok(await T(() => window.__app.store.get('run') === null && window.__app.store.get('best') > 0), '最高点が残り、つづきは消える');
  await page.locator('#m1').tap();
  t.ok(await T(() => window.__app.mode === 'play' && window.__app.stage === 0 && window.__app.score === 0), '「もう一度」で最初から');
  // 京に着く → 裏道中
  await T(() => { const A = window.__app; A.go(9, { wide: 1 }, 0); A.es = []; A.clear(); });
  t.ok(/京にとうちゃく/.test(await page.locator('#mh').textContent()), '京に着くと終わりの画面が出る');
  await page.locator('#m1').tap(); await page.waitForTimeout(450); await page.locator('#cards button').first().tap();
  t.ok(await T(() => window.__app.mode === 'play' && window.__app.stage === 10), '裏道中へ進める');

  // 音の切りかえ
  await page.locator('#pz').tap(); await page.locator('#m2').tap(); await page.locator('#sd').tap();
  t.ok(await T(() => window.__app.store.get('mute') === true && document.getElementById('sd').textContent === '音 なし'), '音を切れる');

  // 全部の宿場 (裏道中のはじめも) を 3 つの難しさで最後まで。指のかわりに自動で線を引く (盾や槍は、横から後ろへ回りこんで斬る)
  await page.addInitScript(() => { if (sessionStorage.quiet) { window.AudioContext = undefined; window.webkitAudioContext = undefined; } });
  await T(() => { sessionStorage.quiet = '1'; }); await page.reload({ waitUntil: 'load' });
  const all = await T(() => {
    const A = window.__app, c = document.getElementById('c'), R = Math.random, out = []; A.frozen = true;
    const ev = (n, x, y) => { const r = c.getBoundingClientRect(); c.dispatchEvent(new PointerEvent(n, { pointerId: 7, isPrimary: true, bubbles: true, clientX: r.left + x * A.geo.S, clientY: r.top + y * A.geo.S })); };
    for (let df = 0; df < 3; df++) for (let s = 0; s < 12; s++) {
      A.go(s, { wide: 2, long: 3, fast: 3, jump: s % 2, bun: s % 3, fire: s % 2, bolt: s % 3 ? 1 : 0, bang: s % 4 ? 1 : 0, ret: 1, kabu: s % 2 }, df); let n = 0, bad = 0, waves = 0;
      while (A.mode === 'play' && n++ < 30000) {
        A.hp = 99; A.step(1 / 60); waves = Math.max(waves, A.wave); if (n % 97 === 0) A.draw();
        if (!isFinite(A.P.x + A.P.y) || A.es.some((e) => !isFinite(e.x + e.y))) bad++;
        const L = A.es.filter((e) => e.sp0 <= 0);
        if (!A.ph && L.length && A.ink > 320) { ev('pointerdown', A.P.x, A.P.y); for (let k = 0; k < 7; k++) { const e = L[R() * L.length | 0], F = (e.boss ? e.ga : e.f) + (e.k === 'D' ? Math.PI / 2 : 0), d = e.r + 34, sd = R() < .5 ? 1 : -1; for (const [u, v] of [[0, sd], [-1, sd * .3], [1, 0]]) ev('pointermove', e.x + (Math.cos(F) * u - Math.sin(F) * v) * d, e.y + (Math.sin(F) * u + Math.cos(F) * v) * d); } A.draw(); ev('pointerup', 0, 0); }
      }
      out.push({ df, s, mode: A.mode, bad, sec: Math.round(n / 60), w: waves });
    }
    return out;
  });
  const ng = all.filter((a) => a.mode === 'play' || a.bad);
  t.ok(all.length === 36 && !ng.length, `12 の宿場 × 3 つの難しさが最後まで進む (長くて ${Math.max(...all.map((a) => a.sec))} 秒) ${JSON.stringify(ng)}`);

  // 見張り: 時計と下の棒のよはくの中に、字やボタンが入らない
  await T(() => { delete sessionStorage.quiet; });
  await page.setViewportSize({ width: 430, height: 932 });
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34 } });
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(200);
  const sf = await T(() => window.__app.geo), top = await box('#title h1'), low = await box('#title p');
  t.ok(top.t >= 59 && low.b <= 932 - 34, `タイトルの字とボタンが、よはくに入らない (${Math.round(top.t)} 〜 ${Math.round(low.b)})`);
  t.ok(top.t >= (sf.TOP - 58) * sf.S, `題字が富士の白い雪に重ならない (${Math.round(top.t)} / ${Math.round((sf.TOP - 58) * sf.S)})`);
  t.ok((29 - 11 + sf.UP) * sf.S >= 59 && (sf.H - 4 - sf.DN) * sf.S <= 932 - 33.9, `体力の玉と墨の棒が、よはくに入らない (${Math.round((18 + sf.UP) * sf.S)} 〜 ${Math.round((sf.H - 4 - sf.DN) * sf.S)})`);
  await page.locator('#go').tap();
  t.ok((await box('#pz')).t >= 59, '一時停止のボタンが、よはくに入らない');
  t.ok(await T(() => { const c = document.getElementById('c').getBoundingClientRect(); return c.top === 0 && Math.round(c.bottom) === 932; }), 'よはくがあっても、絵は画面のはしまである');
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: {} });

  // こわれた記録でも開ける
  await T(() => { const A = window.__app; A.store.set('df', 9); A.store.set('run', { stage: 'x', sk: 3 }); PWA.flush(); });
  await page.reload({ waitUntil: 'load' });
  t.ok(await T(() => window.__app.df === 1 && document.getElementById('ct').hidden), '記録が壊れていても開ける');
  await page.locator('#go').tap();
  t.ok(await T(() => window.__app.mode === 'play'), '壊れた記録のあとも始められる');
  await page.waitForTimeout(2600);
  t.ok(await T(() => window.__app.es.length > 0), '時計を止めなければ、鬼が出てくる');
  t.ok(errs.length === 0, `遊んでいるあいだにエラーが出ない (${errs.join(' / ') || 'なし'})`);
  await T(() => window.__app.rec0.resetAll());
};
