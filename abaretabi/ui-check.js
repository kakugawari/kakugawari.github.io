/*
 * おすべり侍 あばれ旅 の操作の確認。node tools/browser-check.js abaretabi で流れる。
 * 根っこの高さと上の色・字体 → タイトル → 本物の指 (スティック・こうげき・ジャンプ・おすべり・つかむ) → 離した合図が届かないとき
 * → 止める・裏に回る → やられて つづきから → 3 つの面を はじめから最後まで → 記録 → 時計と下の棒のよはく → こわれた記録
 * CI は 3D を描くのが遅いので、時計を止め (still)、step で自分で進める。本物の時計で動くことは、さいごに見る
 */
module.exports = async function (page, t) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const T = (f, a) => page.evaluate(f, a);
  const wait = (f, ms) => page.waitForFunction(f, null, { timeout: ms || 15000 }).then(() => true, () => false);
  const ready = async () => { const r = await wait(() => window.__app && window.__app.ready, 90000); await T(() => { window.__app.still = true; }); return r; };
  const box = (s) => T((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, s);
  await page.setViewportSize({ width: 430, height: 932 }); await page.reload({ waitUntil: 'load' });   // ホーム画面から開いた大きさ (iPhone 16 Plus)
  const H = await T(() => innerHeight), W = await T(() => innerWidth);
  const saved = () => T(() => { PWA.flush(); return JSON.parse(localStorage.getItem('kakugawari:abaretabi')).app; });
  const mode = () => T(() => window.__app.mode);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y, id], i) => ({ x, y, id: id === undefined ? i : id })) });

  t.ok(await ready(), '町ができて、はじめられる');

  // 見張り: ホーム画面から開いたとき下に帯が出ない。上下のはしの色がページとつながる
  const root = await T(() => {
    const cs = (s) => getComputedStyle(document.querySelector(s)), r = (s) => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round).join(); };
    return { html: document.documentElement.getBoundingClientRect().height, pos: cs('html').position + cs('body').position, app: r('#app'), title: r('#title'), cv: r('#cv'), pad: r('#pad'), fixed: [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed').length, bg: cs('html').backgroundColor + cs('#pad').backgroundImage };
  });
  t.ok(root.html >= H && root.pos === 'relativerelative' && root.fixed === 0, `根っこが画面の高さまである (${root.html} / ${H})`);
  t.ok(root.app === `0,0,${W},${H}` && root.title === root.app && root.cv.startsWith(`0,0,${W},`) && root.pad.endsWith(`,${W},${H}`), `絵は画面の上のはしから、ボタンの台は下のはしまである (${root.cv} / ${root.pad})`);
  t.ok(root.bg.startsWith('rgb(28, 33, 64)') && root.bg.includes('rgb(28, 33, 64) 100%') | root.bg.endsWith('rgb(28, 33, 64))'), `いちばん下の色がページの地の色と同じ (${root.bg})`);
  const top = await T(() => {
    const c = document.getElementById('cv'), k = document.createElement('canvas'); k.width = 8; k.height = 1; const x = k.getContext('2d'); window.__app.render(); x.drawImage(c, 0, 0, c.width, 2, 0, 0, 8, 1);
    const d = x.getImageData(0, 0, 8, 1).data, m = [0, 1, 2].map((i) => { let s = 0; for (let j = 0; j < 8; j++) s += d[j * 4 + i]; return Math.round(s / 8); }), h = document.querySelector('meta[name="theme-color"]').content, q = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    return { m, q, d: Math.max(...m.map((v, i) => Math.abs(v - q[i]))) };
  });
  t.ok(top.d <= 24, `タイトルの空のいちばん上の色が、帯の色 (theme-color) とそろう (${top.m} / ${top.q})`);
  t.ok(await wait(() => ['60px "Yuji Boku"', '60px "Dela Gothic One"', '800 16px "M PLUS Rounded 1c"'].every((f) => document.fonts.check(f, '侍')) && [...document.fonts].every((f) => f.status === 'loaded')), '入れてある字体が 3 つとも読める');
  t.ok(await T(() => !performance.getEntriesByType('resource').some((e) => new URL(e.name).origin !== location.origin)), 'よそのサイトから何も読み込まない (ネットが無くても同じ字)');

  // タイトル
  await page.locator('#lv button').nth(0).tap();
  t.ok((await saved()).lv === 0 && await page.locator('#lv button').nth(0).getAttribute('aria-pressed') === 'true', '「やさしい」をえらべて、記録に残る');
  await page.locator('#title .snd').tap();
  t.ok((await saved()).sound === false && /なし/.test(await page.locator('#title .snd').textContent()), '音を「なし」にできて、記録に残る');
  await page.locator('#title .snd').tap();
  await page.locator('#how').tap();
  t.ok(await page.locator('#help').isVisible(), '「あそびかた」が開く');
  await page.locator('#help [data-close]').tap();
  t.ok(await page.locator('#title').isVisible() && await page.locator('#help').isHidden(), '「わかった」でタイトルに戻る');
  await page.locator('#start').tap();
  t.ok(await mode() === 'play' && await T(() => window.__app.G.st === 0 && window.__app.G.p.hp === 100), '「はじめる」で町から始まる');
  t.ok(await wait(() => window.__app.ac && window.__app.ac.state === 'running'), '音の出口が動いている');

  // 本物の指。CI の描くのが遅いので、時計は step で進める
  const step = (n) => T((n) => window.__app.step(n), n), P = () => T(() => { const p = window.__app.G.p; return { x: p.x, z: p.z, y: p.y, st: p.st, hp: p.hp, face: p.face }; });
  const clean = () => T(() => { const A = window.__app, g = A.G; A.start(0, {}, 0); A.step(1); A.G.spawn = []; A.G.pr = []; });
  const S0 = await box('#base'), a = await box('#bA'), j = await box('#bJ'), s = await box('#bS');
  for (const [n, b] of [['こうげき', a], ['ジャンプ', j], ['おすべり', s], ['ひとやすみ', await box('#pause')]]) t.ok(b.l >= 0 && b.r <= W && b.t >= 0 && b.b <= H && b.w >= 44 && b.h >= 44, `「${n}」が画面に収まり、押せる大きさ (${Math.round(b.w)}x${Math.round(b.h)})`);
  await clean(); let p0 = await P();
  await touch('touchStart', [S0.x, S0.y]); await touch('touchMove', [S0.x + 60, S0.y]); await step(40);
  let p1 = await P(); t.ok(p1.x - p0.x > 30 && p1.face === 1 && p1.st === 'walk', `左の指を右へ動かすと歩く (${Math.round(p1.x - p0.x)})`);
  await touch('touchStart', [S0.x + 60, S0.y, 0], [a.x, a.y, 1]); await step(2);
  p1 = await P(); t.ok(p1.st === 'jab', `歩きながら、もう片方の指で斬れる (${p1.st})`);
  await touch('touchMove', [S0.x + 60, S0.y, 0], [j.x, j.y, 1]); const on = await T(() => [document.getElementById('bA'), document.getElementById('bJ')].map((e) => e.classList.contains('on')).join());
  t.ok(on === 'false,true', `押したまま指をすべらせると、となりのボタンに変わる (${on})`);
  await touch('touchEnd'); t.ok(await T(() => window.__app.held.join() === ',0,false' && window.__app.stick.x === 0), '指を離すと、スティックもボタンも戻る');
  await step(60); await page.touchscreen.tap(j.x, j.y); await step(8); p1 = await P(); t.ok(p1.y > 10 && p1.st === 'jump', `「ジャンプ」でとぶ (${Math.round(p1.y)})`);
  await step(80); await page.touchscreen.tap(s.x, s.y); await step(20); p1 = await P(); t.ok(p1.st === 'special' && p1.hp === 93, `「おすべり」で大技が出て、体力を少し使う (${p1.st} / ${p1.hp})`);
  await step(80);
  // 4 発つづけて当てると倒れる。つかむと「なげる」に変わり、投げられる
  const foe = (dx) => T((dx) => { const A = window.__app, g = A.G; g.en = []; g.spawn = [{ d: 'masa', t: 1, i: 0 }]; A.step(1); const e = g.en[0]; e.enter = false; e.x = g.p.x + dx; e.z = g.p.z; g.p.face = 1; e.cool = 999; g.p.inv = 0; }, dx);
  await foe(48); const hp0 = await T(() => window.__app.G.en[0].hp); await touch('touchStart', [a.x, a.y]); await step(90); await touch('touchEnd');
  const hit = await T(() => ({ hp: window.__app.G.en[0] && window.__app.G.en[0].hp, c: window.__app.G.maxCombo })); t.ok((!hit.hp || hit.hp < hp0 - 15) && hit.c >= 4, `「こうげき」を押しつづけると 4 発つながる (${hp0} → ${hit.hp}、${hit.c} 回)`);
  await clean(); await foe(40); await touch('touchStart', [S0.x, S0.y]); await touch('touchMove', [S0.x + 60, S0.y]); for (let i = 0; i < 60 && await T(() => window.__app.G.p.st !== 'grab'); i++) await step(1); await touch('touchEnd');
  t.ok(await T(() => window.__app.G.p.st === 'grab') && await page.locator('#bJ').textContent() === 'なげる', '敵にくっつくと つかみ、ボタンが「なげる」に変わる');
  await page.touchscreen.tap(j.x, j.y); await step(25); t.ok(await T(() => window.__app.G.en[0].thrown === true), '「なげる」で投げる');
  await step(40); t.ok(await page.locator('#bJ').textContent() === 'ジャンプ', '投げたあと「ジャンプ」に戻る');

  // 見張り: 離した合図が届かなくても、次にふれたとき直る
  await clean(); await T(([x, y]) => { const ev = (n, x, y) => document.getElementById('pad').dispatchEvent(new PointerEvent(n, { pointerId: 77, bubbles: true, cancelable: true, clientX: x, clientY: y })); ev('pointerdown', x, y); ev('pointermove', x - 60, y); }, [S0.x, S0.y]);
  const stuck = await T(() => window.__app.stick.x); await page.touchscreen.tap(a.x, a.y); const back = await T(() => window.__app.stick.x);
  await touch('touchStart', [S0.x, S0.y]); await touch('touchMove', [S0.x + 60, S0.y]); const again = await T(() => window.__app.stick.x); await touch('touchEnd');
  t.ok(stuck < -.9 && back === 0 && again > .9, `離した合図が届かなくても、次にふれるとスティックが直る (${stuck.toFixed(1)} → ${back} → ${again.toFixed(1)})`);

  // 止める・裏に回る
  await page.locator('#pause').tap(); t.ok(await mode() === 'pause' && await page.locator('#pz').isVisible(), '右上の印で「ひとやすみ」');
  t.ok(/版 \S+/.test(await page.locator('#ver').textContent()), `「ひとやすみ」に版の番号 (${await page.locator('#ver').textContent()})`);
  await page.locator('#resume').tap(); t.ok(await mode() === 'play', '「つづける」で戻る');
  await T(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  t.ok(await mode() === 'pause' && await wait(() => window.__app.ac.state === 'suspended'), '裏に回ると止まり、音も止まる');
  await T(() => { delete document.hidden; }); await page.locator('#resume').tap();
  t.ok(await wait(() => window.__app.ac.state === 'running'), '戻って「つづける」と、音も戻る');

  // やられる → つづきから
  await T(() => { const A = window.__app; A.start(2, { score: 4000 }, 1); A.G.lives = 1; A.G.p.hp = 0; A.G.p.st = 'lie'; A.G.p.t = 0; A.step(100); });
  t.ok(await mode() === 'over' && await page.locator('#over').isVisible(), 'いのちが無くなると「やられた…」');
  await page.locator('#cont').tap();
  t.ok(await T(() => { const g = window.__app.G; return window.__app.mode === 'play' && g.st === 1 && g.wave === 2 && g.p.hp === 100 && g.score === 2000; }), '「つづきから」で、同じ面の同じ所から (点は半分)');

  // 3 つの面を、はじめから最後まで。自動の侍がスティックとボタンだけで遊ぶ
  await T(() => {
    window.__run = (max) => { const A = window.__app, m = window.__mem = window.__mem || {}; let n = 0;
      while (n++ < max && A.mode === 'play') { const G = A.G, p = G.p, st = A.stick, tap = A.tap; st.x = st.y = 0;
        if (!A.cut && !G.end) { const L = G.en.filter((e) => !e.ko && !e.enter).sort((a, b) => Math.hypot(a.x - p.x, (a.z - p.z) * 2) - Math.hypot(b.x - p.x, (b.z - p.z) * 2)), e = L[0], food = G.it.find((i) => !i.dead && !i.key && /onigiri|ramen/.test(i.k) && p.hp < 70);
          if (p.st === 'grab') tap.J = 18; if (G.sh.some((q) => q.k === 'quake' && Math.abs(q.x - p.x) < 30 && (p.x - q.x) * q.vx > 0)) tap.J = 18;
          if (L.filter((q) => Math.abs(q.x - p.x) < 60 && Math.abs(q.z - p.z) < 22).length > 2 && p.hp > 30 && !m.sp) { tap.S = 18; m.sp = 90; } if (m.sp) m.sp--;
          if (food && (!e || Math.abs(e.x - p.x) > 60)) { st.x = Math.sign(food.x - p.x); st.y = Math.abs(food.z - p.z) > 4 ? Math.sign(food.z - p.z) : 0; }
          else if (!e) { st.x = 1; if (G.pr.some((b) => Math.abs(b.x - p.x) < 24 && Math.abs(b.z - p.z) < 14)) tap.A = 12; }
          else { const dx = e.x - p.x, dz = e.z - p.z; if (e.boss && /^(rush|bsw|quake0|dive0|stomp)/.test(e.st) && Math.abs(dx) < 110) { st.y = p.z > 40 ? -1 : 1; st.x = -Math.sign(dx) || 1; } else { if (Math.abs(dz) > 6) st.y = Math.sign(dz); if (Math.abs(dx) > 50) st.x = Math.sign(dx); else if (Math.sign(dx) !== p.face) st.x = Math.sign(dx) * .3; if (Math.abs(dz) < 10 && Math.abs(dx) <= 58 && Math.sign(dx) === p.face) tap.A = 12; } } }
        A.step(1); } A.stick.x = A.stick.y = 0; return { mode: A.mode, st: A.G.st, wave: A.G.wave, kills: A.G.kills, sec: Math.round(A.G.time / 60) }; };
  });
  await page.evaluate(() => window.__app.store.data.app.best && (window.__app.store.data.app.best = {}));
  await T(() => { const A = window.__app; document.getElementById('quit').click(); }); await page.locator('#lv button').nth(1).tap(); await page.locator('#start').tap();
  const names = ['町', '山道', 'お城'], seen = []; let conts = 0, r;
  for (let st = 0; st < 3; st++) {
    for (;;) { r = await T(() => window.__run(4000)); if (r.mode === 'over' && conts < 9) { conts++; await page.locator('#cont').tap(); continue; } if (r.mode !== 'play' || r.sec > 1800) break; }
    t.ok(r.mode === (st < 2 ? 'card' : 'clear') && r.st === st, `${names[st]}を、はじめからボスまで遊べる (${r.sec} 秒・${r.kills} たい・つづき ${conts} 回)`);
    if (st < 2) { seen.push(await page.locator('#card b').textContent()); t.ok(await wait((n) => window.__app.mode === 'play', 20000) && await T(() => window.__app.G.st) === st + 1, `幕が上がって「${seen[st]}」へ進む`); await wait(() => document.getElementById('card').hidden); }
  }
  t.ok(seen.join() === '山道,お城' && await page.locator('#clear').isVisible() && /スコア/.test(await page.locator('#res').textContent()), `鬼しょうぐんを倒すと、クリアの画面 (${await page.locator('#rank').textContent()})`);
  const best = (await saved()).best; t.ok(best && best[1] > 0, `じこベストが記録に残る (${JSON.stringify(best)})`);
  await page.locator('#quit3').tap(); await page.reload({ waitUntil: 'load' }); await ready();
  t.ok((await page.locator('#best').textContent()).includes(best[1].toLocaleString()) && await page.locator('#lv button').nth(1).getAttribute('aria-pressed') === 'true', `開き直しても、じこベストとむずかしさが残る (${await page.locator('#best').textContent()})`);

  // 時計 (59) と下の棒 (34) のよはく
  await T(() => { const s = document.documentElement.style; s.setProperty('--sa', '59px'); s.setProperty('--sb', '34px'); });
  const inside = async (n, q) => { const o = await T((q) => q.map((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return [s, Math.round(r.top), Math.round(r.bottom), r.width > 0]; }).filter((v) => !v[3] || v[1] < 59 || v[2] > innerHeight - 34), q); t.ok(!o.length, `${n}: 字とボタンが、時計と下の棒に重ならない ${o.map((v) => v.join(' ')).join(' / ')}`); };
  await inside('タイトル', ['#title h1', '#lead', '#lv', '#start', '#how', '#title .snd', '#best']);
  await page.locator('#how').tap(); await inside('あそびかた', ['#help h2', '#help ul', '#help .main']); await page.locator('#help .main').tap();
  await page.locator('#start').tap(); await T(() => { const A = window.__app; A.start(0, {}, 0); A.stick.x = 1; A.step(150); A.stick.x = 0; A.G.last = A.G.en[0]; A.G.lastT = 99; A.G.combo = 12; A.G.comboT = 99; A.step(1); });
  await inside('たたかい', ['#pimg', '#lives', '#pbar', '#score', '#ename', '#ebar', '#eimg', '#combo', '#pause', '#msg', '#base', '#bA', '#bJ', '#bS']);
  await page.locator('#pause').tap(); await inside('ひとやすみ', ['#pz h2', '#resume', '#quit', '#ver']); await page.locator('#quit').tap();

  // こわれた記録でも開ける
  for (const bad of ['{"v":1,"app":{"lv":9,"sound":"x","best":{"1":"abc","2":-5}}}', '{"v":1,"app":[]}', '{こわれた']) {
    await page.goto('about:blank').catch(() => {}); await page.goto(t.URL, { waitUntil: 'commit' }); await T((b) => localStorage.setItem('kakugawari:abaretabi', b), bad); await T(() => { const g = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'kakugawari:abaretabi') return; g.call(this, k, v); }; }); await page.reload({ waitUntil: 'load' });
    t.ok(await ready() && await page.locator('#start').isEnabled() && await T(() => document.getElementById('best').textContent) === '', `こわれた記録でも開ける (${bad.slice(0, 32)})`);
  }

  // 本物の時計で動く
  await page.locator('#start').tap(); const t0 = await T(() => window.__app.G.time); await T(() => { window.__app.still = false; });
  t.ok(await wait((n) => window.__app.G.time > 20, 60000), `本物の時計で進む (${t0} → ${await T(() => window.__app.G.time)})`);
  t.ok(errs.length === 0, `エラー 0 (${errs.join(' / ')})`);
  await T(() => { window.__app.still = true; window.__app.store.data.app = {}; PWA.flush(); });
};
