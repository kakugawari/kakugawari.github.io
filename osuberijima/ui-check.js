/*
 * おすべり島 の操作の確認。node tools/browser-check.js osuberijima で流れる。
 * 根っこの高さと上の色 → はじめる・物語をとばす → スティック・とぶ・ひろげる・のぼる・おすべり・こうげき (本物の指)
 * → 風車の記録 → 地図・とめる・きせかえ・もちもの・ヒントの画面 → ほこら・コース・組手・つり・龍・結末
 * → 裏に回る → 開き直し → やりなおし → 壊れた記録
 * CI は 3D を描くのが遅いので、ふだんは時計と絵を止めて (still)、sim で自分で進める。本物の時計で動くことは、さいごに見る
 */
module.exports = async function (page, t) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const T = (f, a) => page.evaluate(f, a);
  const wait = (f, ms) => page.waitForFunction(f, null, { timeout: ms || 15000 }).then(() => true, () => false);
  const ready = async () => { const r = await wait(() => window.__app && window.__app.up, 90000); await T(() => { window.__app.still = true; window.__step = (s) => { for (let i = 0, n = Math.round(s * 60); i < n; i++) window.__app.sim(1 / 60); }; }); return r; };
  const box = (s) => T((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, s);
  const step = (s) => T((s) => window.__step(s), s);
  const st = () => T(() => window.__app.hero.st);
  const H = await T(() => innerHeight), W = await T(() => innerWidth);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y, id], i) => ({ x, y, id: id === undefined ? i : id })) });

  // 見張り: 「島をつくっています」で待たせない。ボタンは はじめから押せて、早く押しても、できしだい始まる
  await page.route('**/island-*.bin', async (r) => { await new Promise((f) => setTimeout(f, 600)); await r.continue().catch(() => {}); });
  await page.addInitScript(() => { const s = window.__say = []; const f = () => { const g = document.getElementById('go'); if (g && s[s.length - 1] !== g.textContent + g.disabled) s.push(g.textContent + g.disabled); if (s.length < 9) setTimeout(f, 5); }; f(); });
  await page.addInitScript(() => { if (!sessionStorage.early) return; delete sessionStorage.early; /* 読みこみ終わった瞬間 = 島の用意が始まる前に押す */ addEventListener('DOMContentLoaded', () => { const A = window.__app, up = A.up; document.getElementById('go').click(); window.__early = { up, play: A.play }; }); });
  await T(() => { sessionStorage.early = 1; }); await page.reload({ waitUntil: 'load' });
  const early = await T(() => window.__early);
  t.ok(!early.up && !early.play && await wait(() => window.__app.play && window.__app.stry, 30000), `島の用意より先に押しても、できしだい始まる (${JSON.stringify(early)})`);
  t.ok((await T(() => window.__say.join())) === '冒険にでるfalse', `タイトルのボタンの字は、開いたときから変わらない (${await T(() => window.__say.join())})`);
  await T(() => { window.__app.rec.data.app = {}; PWA.flush(); }); await page.unroute('**/island-*.bin'); await page.reload({ waitUntil: 'load' });

  // 見張り: タイトルは、島の用意を待たずに絵が出る。映像が読めなくても・自動で流せなくても 絵のまま
  const pic = await T(() => { const i = document.querySelector('#tb img'), r = i.getBoundingClientRect(), v = document.getElementById('tv'); return { in: i.src.startsWith('data:image/webp'), ok: i.complete && i.naturalWidth > 600, size: [r.top, r.width, r.height].join(), v: v.muted && v.loop && v.playsInline, mp4: !!v.canPlayType('video/mp4; codecs="avc1.640028"') }; });
  t.ok(pic.in && pic.ok && pic.size === `0,${W},${H}` && pic.v, `タイトルの絵は index.html に入っていて、画面いっぱいに出る (${JSON.stringify(pic)})`);
  t.ok(await T(async () => { const r = await fetch('./title.mp4'), b = new Uint8Array(await r.arrayBuffer()); return r.ok && b.length > 2e5 && b.length < 3e6 && String.fromCharCode(...b.slice(4, 8)) === 'ftyp'; }), 'タイトルの映像がある (3MB より小さい)');
  if (pic.mp4) t.ok(await wait(() => { const v = document.getElementById('tv'); return v.classList.contains('on') && v.currentTime > .3; }, 20000), 'タイトルの映像が ひとりでに流れる'); else t.skip('この Chromium は H.264 を流せない (映像は WebKit で見る)');

  // 島ができる
  t.ok(await ready(), `島ができて、はじめられる (${await page.locator('#go').textContent()})`);
  t.ok(await page.locator('#go').textContent() === '冒険にでる', 'はじめての時は「冒険にでる」');

  t.ok(await T(() => window.__app.G.baked), '計算ずみの島 (island-*.bin) を使っている');

  // 見張り: ホーム画面から開いたとき下に帯が出ない。上のはしの色が帯の色と同じ
  const root = await T(() => {
    const cs = (s) => getComputedStyle(document.querySelector(s)), q = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [cs(s).position, r.top, r.bottom].join(); };
    return { html: document.documentElement.getBoundingClientRect().height, pos: cs('html').position + cs('body').position, c: q('#c'), title: q('#title'), size: window.__app.sizeOf().join(), fixed: [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed').length };
  });
  t.ok(root.html >= H && root.pos === 'relativerelative', `根っこが画面の高さまである (${root.html} / ${H})`);
  t.ok(root.c === `absolute,0,${H}` && root.title === root.c && root.size === `${W},${H}` && root.fixed === 0, `島の絵もタイトルも、画面の上から下まである (${root.c} / ${root.size})`);
  const top = await T(() => {
    const A = window.__app, c = document.getElementById('c'), k = document.createElement('canvas'); k.width = k.height = 1; const x = k.getContext('2d');
    A.render(0); x.drawImage(c, c.width / 2, 2, 1, 1, 0, 0, 1, 1); const p = [...x.getImageData(0, 0, 1, 1).data];
    // タイトルの上にかけてある うす紫 (#2a2149 の 44%) を重ねた色
    const m = [42, 33, 73].map((v, i) => Math.round(p[i] * (1 - 112 / 255) + v * 112 / 255)), h = document.querySelector('meta[name="theme-color"]').content, q = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    return { m, q, d: Math.max(...m.map((v, i) => Math.abs(v - q[i]))) };
  });
  t.ok(top.d <= 12, `上のはしの色が、帯の色 (theme-color) とそろう (${top.m} / ${top.q})`);

  // はじめる → 物語 → とばす
  await page.locator('#go').tap();
  t.ok(await wait(() => window.__app.play && window.__app.stry), '「冒険にでる」で物語が始まる');
  t.ok(await T(() => window.__app.AC && window.__app.AC.state === 'running'), '音の出口が動いている');
  t.ok(await T(() => !document.getElementById('tb')), '始めたら、タイトルの絵と映像は片づく');
  await page.locator('#ns').tap();
  t.ok(await wait(() => !window.__app.stry && !document.getElementById('nar').classList.contains('on')), '「とばす」で島に立つ');
  // 見張り: とばした場面の嵐が残って、青空なのに「かみなりだ」と出ない (最初の道案内が消えていた)
  await step(1);
  t.ok(/風車がある/.test(await page.locator('#tip').textContent()), `とばしたあと、道案内が出る (${await page.locator('#tip').textContent()})`);
  for (const s of ['#ba', '#bj', '#bs', '#mapb', '#pause']) { const b = await box(s); t.ok(b.l >= 0 && b.r <= W && b.t >= 0 && b.b <= H && b.h >= 44, `${s} が画面に収まり、押せる大きさ (${Math.round(b.w)}x${Math.round(b.h)})`); }

  // 歩く (左の指)。歩きながら右の指でとぶ
  const at = () => T(() => window.__app.hero.p.map((v) => +v.toFixed(2)));
  await T(() => window.__app.home());
  const S = [95, H - 190], p0 = await at();
  await touch('touchStart', S); await touch('touchMove', [S[0], S[1] - 70]);
  await step(.8);
  const p1 = await at();
  t.ok(Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) > 2, `左の指を上へ動かすと歩く (${Math.hypot(p1[0] - p0[0], p1[2] - p0[2]).toFixed(1)})`);
  const bj = await box('#bj');
  await touch('touchStart', [S[0], S[1] - 70, 0], [bj.x, bj.y, 1]); await step(.1);
  const s1 = await st(), k1 = await T(() => window.__app.sp && window.__app.sp.vy);
  t.ok(s1 === 'air' && k1 > .9, `歩きながら、もう片方の指で とべる。スティックは にぎったまま (${s1} / ${k1})`);
  await touch('touchEnd');
  t.ok(await T(() => !window.__app.sp), '指を離すとスティックが戻る');
  // 見張り: 離した合図が届かなくても、次にふれたとき直る
  await T(() => { window.__eat = (e) => e.stopImmediatePropagation(); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(n, window.__eat, true); });
  await touch('touchStart', S); await touch('touchMove', [S[0] - 50, S[1]]); await touch('touchEnd');
  const stuck = await T(() => !!window.__app.sp);
  await T(() => { for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) removeEventListener(n, window.__eat, true); });
  await touch('touchStart', S); await touch('touchMove', [S[0] + 50, S[1]]); const vx = await T(() => window.__app.sp && window.__app.sp.vx); await touch('touchEnd');
  t.ok(stuck && vx > .5 && await T(() => !window.__app.sp), `離した合図が届かなくても、次にふれるとスティックが使える (${vx})`);
  // 見まわす
  const y0 = await T(() => window.__app.cam.yaw);
  await touch('touchStart', [W - 90, 400]); await touch('touchMove', [W - 190, 400]); await touch('touchEnd');
  t.ok(Math.abs(await T(() => window.__app.cam.yaw) - y0) > .3, '右がわを指でなぞると見まわせる');

  // とぶ → ひろげる (高い所から) → 地面
  await T(() => { const A = window.__app; A.home(); A.hero.p[1] += 60; A.setSt('air'); A.hero.v = [0, 0, 0]; A.sim(1 / 60); });
  await page.locator('#bj').tap(); await step(.3);
  t.ok(await st() === 'glide', `空中で「ひろげる」と、ふろしきで飛ぶ (${await st()})`);
  const fall = await T(() => { const A = window.__app, y = A.hero.p[1]; window.__step(1); return y - A.hero.p[1]; });
  t.ok(fall < 6, `ふろしきで、ゆっくりおりる (1 びょうで ${fall.toFixed(1)})`);
  await page.locator('#bj').tap();
  await T(() => { const A = window.__app; A.hero.p[1] = Math.min(A.hero.p[1], A.H(A.hero.p[0], A.hero.p[2]) + 3); window.__step(3); });
  t.ok(['ground', 'swim'].includes(await st()), `地面におりる (${await st()})`);

  // のぼる: 急な崖に向かって歩く
  const climb = await T(() => {
    const A = window.__app; let out = '';
    for (let x = -300; x < 300; x += 3) for (let z = -300; z < 300; z += 3) {
      const g = A.grad(x, z), l = Math.hypot(g[0], g[1]), h = A.H(x, z); if (l < 2.4 || h < 12) continue;
      A.home(); const a = Math.atan2(-g[0], -g[1]); A.hero.p = [x, h, z]; A.hero.yaw = A.cam.yaw = a; A.setSt('ground'); A.keys.KeyW = 1; const y = h; for (let i = 0; i < 30; i++) { A.sim(1 / 60); if (A.hero.st === 'climb') { for (let j = 0; j < 30; j++) A.sim(1 / 60); A.keys.KeyW = 0; out = A.hero.st + ',' + (A.hero.p[1] - y > .5); return out; } } A.keys.KeyW = 0;
    }
    return out;
  });
  t.ok(/,true$/.test(climb), `崖に向かって歩くと、よじのぼる (${climb})`);
  // おすべり
  await T(() => window.__app.home()); await page.locator('#bs').tap(); await step(.1);
  t.ok(await st() === 'slide', `「おすべり」で すべる (${await st()})`);
  await step(4);

  // こうげき: こおにの前に立って、赤いボタンで
  const foe = await T(() => { const A = window.__app, e = A.foes.find((e) => e.k === 'red' && !e.gone); A.home(); A.hero.p = [e.x + 1.6, A.H(e.x + 1.6, e.z), e.z]; A.hero.yaw = Math.PI / 2; A.hero.inv = 99; A.hero.v = [0, 0, 0]; A.setSt('ground'); window.__foe = e; window.__step(.1); return e.hp; });
  let hp = foe; for (let i = 0; i < 12 && hp > 0; i++) { await page.locator('#ba').tap(); await step(.35); hp = await T(() => window.__foe.hp); }
  t.ok(hp < foe, `赤いボタンで鬼に当たる (体力 ${foe} → ${hp})`);

  // 風車 → 記録
  await T(() => { const A = window.__app, k = A.KAZA[0]; A.home(); A.hero.p = [k.p[0] + 1, k.p[1] + .1, k.p[2]]; A.hero.inv = 9; A.setSt('ground'); window.__step(6); });
  t.ok(await page.locator('#num').textContent() === '1 / 12', `風車にふれると数が増える (${await page.locator('#num').textContent()})`);

  // 地図
  await T(() => { window.__app.home(); window.__step(.2); });
  await page.locator('#mapb').tap();
  t.ok(await page.locator('#map').isVisible(), '地図が開く');
  const mp = await box('#mp'); t.ok(mp.b <= H && mp.r <= W, '地図の下の札が画面に収まる');
  await page.touchscreen.tap(W / 2 + 60, H / 2);
  t.ok((await page.locator('#mt').textContent()).length > 0, '地図をタップすると説明が出る');
  await page.locator('#mx').tap();
  t.ok(!await page.locator('#map').isVisible() && await T(() => !window.__app.paused), '「とじる」で島に戻る');

  // とめる → 中の画面。時計と下の棒のよはく (上 59・下 34) でも収まる
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34 } });
  const inSafe = (b) => b.t >= 59 && b.b <= H && b.l >= 0 && b.r <= W;
  t.ok((await box('#pause')).t >= 59 && (await box('#cnt')).t >= 59, '上のボタンと風車の数が、時計の下にある');
  await page.locator('#pause').tap();
  let m = await box('#menu > div');
  t.ok(inSafe(m) && m.b <= H - 34, `「とめる」の板が収まる (${Math.round(m.t)}〜${Math.round(m.b)} / ${H})`);
  t.ok(/^版 \S+/.test(await page.locator('#ver').textContent()), `いちばん下に版の番号 (${await page.locator('#ver').textContent()})`);
  await page.locator('#menu summary').tap();
  m = await box('#menu > div');
  t.ok(inSafe(m) && m.b <= H - 34 && await T(() => { const e = document.querySelector('#menu > div'); e.scrollTop = 1e5; return e.scrollTop > 100 && e.scrollWidth <= e.clientWidth; }), '「あそびかた」を開いても収まり、最後まで送れる');
  await T(() => { document.querySelector('#menu > div').scrollTop = 0; });
  await page.locator('#menu summary').tap();
  await page.locator('#snd').tap();
  t.ok(await page.locator('#snd').textContent() === '音：なし', '音を消せる');
  await page.locator('#clo').tap();
  t.ok(await page.locator('#dr').isVisible() && inSafe(await box('#dp')) && (await box('#dx')).b <= H - 34, 'きせかえが開いて収まる');
  for (let i = 0; i < 4; i++) { await page.locator('#dt button').nth(i).tap(); await page.locator('#dl button').first().tap(); }
  t.ok(inSafe(await box('#dp')), 'きせかえのどの棚も収まる');
  await page.locator('#dx').tap();
  await page.locator('#pause').tap(); await page.locator('#bag').tap();
  t.ok(await page.locator('#ck').isVisible() && inSafe(await box('#cp')), 'もちもの・りょうり帳が開いて収まる');
  for (let i = 0; i < 3; i++) await page.locator('#ct button').nth(i).tap();
  await page.locator('#cx').tap();
  await page.locator('#pause').tap(); await page.locator('#hnt').tap();
  const ad = await box('#adv > div');
  t.ok(await page.locator('#adv').isVisible() && inSafe(ad) && ad.b <= H - 34, `「つよくなる ヒント」が開いて収まる (${Math.round(ad.t)}〜${Math.round(ad.b)})`);
  await page.locator('#ax').tap();
  t.ok(await T(() => !window.__app.paused), 'とじると遊べる');
  await page.locator('#pause').tap(); await page.locator('#tdo').tap();
  const td = await box('#adv > div'), rowN = await page.locator('#al button').count();
  t.ok(rowN >= 12 && inSafe(td) && td.b <= H - 34 && await T(() => { const e = [...document.querySelectorAll('#adv > div, #al')].find((e) => e.scrollHeight > e.clientHeight + 4); if (!e) return true; e.scrollTop = 1e5; return e.scrollTop > 0; }), `「やることちょう」が開いて収まり、最後まで送れる (${rowN} 行・${Math.round(td.t)}〜${Math.round(td.b)})`);
  await page.locator('#al button').first().tap();
  if (await page.locator('#adv').isVisible()) await page.locator('#ax').tap();
  t.ok(await T(() => !window.__app.paused), 'えらんで閉じると遊べる');
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: {} });

  // ほこら 15 と天空、コース、組手、つり、龍、結末: エラーなく動く
  const rooms = await T(() => {
    const A = window.__app, out = [];
    for (const k of [...A.HOKO.map((_, i) => i), 99]) { A.home(); A.enterRoom(k); window.__step(1.5); const ok = !!A.room && isFinite(A.hero.p[0] + A.hero.p[1] + A.hero.p[2]); A.render(0); A.leaveRoom(); window.__step(1.5); out.push(ok && !A.room); A.hero.inv = 9; A.hero.dead = 0; }
    return out;
  });
  t.ok(rooms.length === 16 && rooms.every(Boolean), `ほこら 15 と天空に入って出られる (${rooms.filter(Boolean).length} / 16)`);
  // 見張り: ほこらを出たら、はじめのコマから侍の真後ろ。間に ほこらも山も無い (もとは正面からで、向きを変えると屋根の中を通った)
  const outs = await T(() => {
    const A = window.__app, out = [];
    for (let k = 0; k < A.HOKO.length; k++) {
      A.home(); A.enterRoom(k); window.__step(1); A.leaveRoom(); for (let i = 0; i < 200 && A.room; i++) A.sim(1 / 60);
      const [x, z] = A.HOKO[k], y = A.H(x, z), c = A.cam.p, h = A.hero.p, L = Math.hypot(h[0] - c[0], h[2] - c[2]); let cut = 0;
      for (let i = 0; i <= 40; i++) { const q = [0, 1, 2].map((j) => c[j] + (h[j] + (j === 1 ? 1 : 0) - c[j]) * i / 40); if (Math.abs(q[0] - x) < 3.3 && Math.abs(q[2] - z) < 2.9 && q[1] < y + 5 || A.H(q[0], q[2]) > q[1]) cut++; }
      const back = -((h[0] - c[0]) * Math.sin(A.hero.yaw) + (h[2] - c[2]) * Math.cos(A.hero.yaw)) / L;
      if (A.room || cut || back < .95 || L < 8 || (c[1] - h[1]) / L > .6) out.push([k + 1, cut, back.toFixed(2), L.toFixed(1)].join(':'));
      A.hero.inv = 9;
    }
    return out;
  });
  t.ok(!outs.length, `ほこら 15 のどれを出ても、はじめから侍の後ろの ひらけた所から見える (${outs.join(' ') || 'ぜんぶ'})`);
  const cf = await T(() => { const A = window.__app; A.home(); A.hero.inv = 99; window.__step(4); const c = A.cam.p, h = A.hero.p; return Math.hypot(c[0] - h[0], c[1] - h[1] - 1.75, c[2] - h[2]); });
  t.ok(cf > 10.8 && cf < 11.6, `ふだんのカメラは 約 11.2m うしろ (${cf.toFixed(1)}。もとは 9.2)`);
  const more = await T(() => {
    const A = window.__app, o = {};
    for (const c of [0, 1, 2]) { A.home(); A.startRun(c); window.__step(6); o['run' + c] = !!A.run && A.run.t > 0; A.stopRun(); }
    A.home(); A.startKt(); A.hero.inv = 99; window.__step(8); o.kt = !!A.kt && A.foes.some((e) => e.kt); A.home();
    let w = null; for (let x = -400; x < 400 && !w; x += 4) for (let z = -400; z < 400 && !w; z += 4) { const h = A.H(x, z); if (h < .3 || h > 3) continue; w = A.waterAt([x, h, z]); if (w) { A.hero.p = [x, h, z]; A.hero.v = [0, 0, 0]; A.setSt('ground'); } }
    if (w) { A.startFish(w); window.__step(2); } o.fish = !!w && !!A.fi; A.home();
    A.bag.n[0] = 2; A.openCook(A.NABE[0]); A.ck.sel = [0]; A.doCook(); window.__step(3); o.cook = A.bag.n[0] === 1; window.__step(4); o.cooked = !A.ck;
    A.home(); A.win = true; A.callDragon(); window.__step(4); o.ride = A.hero.st === 'ride'; A.render(0); A.home(); A.win = false;
    A.story(A.ENDING, () => A.story(A.ENDING2, () => { o.end = true; A.home(); })); window.__step(120);
    return o;
  });
  t.ok(more.run0 && more.run1 && more.run2, 'おすべりコース 3 つが始まる');
  t.ok(more.kt, '百人組手が始まり、鬼が出る');
  t.ok(more.fish, '水べで つりができる');
  t.ok(more.cook && more.cooked, 'なべで料理ができる');
  t.ok(more.ride, '風の龍に乗れる');
  t.ok(more.end, '結末の物語が最後まで進む');

  // 裏に回る: 遊んでいれば止まる。地図を開いていても音が止まり、戻ると鳴る
  const hide = (v) => T((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await T(() => { window.__app.home(); window.__app.hero.inv = 99; window.__step(.2); });
  await hide(true);
  t.ok(await T(() => window.__app.paused) && await page.locator('#menu').isVisible() && await wait(() => window.__app.AC.state === 'suspended', 4000), '裏に回ると「とめる」になり、音も止まる');
  await hide(false); await page.locator('#res').tap();
  t.ok(await wait(() => window.__app.AC.state === 'running', 4000), '「つづける」で音も戻る');
  await page.locator('#mapb').tap(); await hide(true);
  const q1 = await wait(() => window.__app.AC.state === 'suspended', 4000); await hide(false);
  t.ok(q1 && await wait(() => window.__app.AC.state === 'running', 4000), '地図を見ている間に裏に回っても、音が止まって、戻ると鳴る');
  await page.locator('#mx').tap();

  // 開き直し
  await T(() => PWA.flush());
  const saved = await T(() => JSON.parse(localStorage.getItem('kakugawari:osuberijima')).app);
  t.ok(saved.got === '100000000000' && saved.mute === '1' && !(await T(() => Object.keys(localStorage).some((k) => k.startsWith('osuberi-fudoki')))), `記録が kakugawari:osuberijima に残る (${saved.got})`);
  await page.reload({ waitUntil: 'load' }); await ready();
  t.ok(await page.locator('#go').textContent() === 'つづきから', '開き直すと「つづきから」');
  await page.locator('#go').tap(); await step(.3);
  t.ok(await page.locator('#num').textContent() === '1 / 12' && await T(() => !window.__app.stry) && await page.locator('#snd').textContent() === '音：なし', '風車の数と音の設定がそのまま。物語はくり返さない');

  // 見張り: 開き直すと、いた場所から始まる (はじまりの丘に戻っていた)
  const where = () => T(() => { const A = window.__app; return [...A.hero.p, A.hero.yaw, A.D.h].map((v) => +v.toFixed(2)); });
  const close = (x, z, f) => T(async ([x, z, f]) => {
    const A = window.__app, still = () => window.__step(1.2); A.home(); A.hero.inv = 999; A.hero.p = [x, A.H(x, z), z]; A.hero.yaw = 2; A.hero.v = [0, 0, 0]; A.D.h = 19; still();
    const p = [...A.hero.p]; if (f) new Function('A', f)(A); window.dispatchEvent(new Event('pagehide')); return p;
  }, [x, z, f]);
  const again = async () => { await page.reload({ waitUntil: 'load' }); await ready(); const g = await page.locator('#go').textContent(); await page.locator('#go').tap(); await wait(() => window.__app.play); return [g, ...await where()]; };
  const near = (a, b) => Math.hypot(a[1] - b[0], a[2] - b[1], a[3] - b[2]) < 1;
  const VL = await T(() => window.__app.VIL), px = VL[0] + 3, pz = VL[1] + 26;
  for (const [n, f] of [['立っていた所', ''], ['飛んでいる途中', "A.hero.p[1]+=40;A.hero.p[0]+=30;A.setSt('glide');window.__step(.3)"], ['たたかいの最中', "const e=A.foes.find(e=>!e.gone&&e.k==='red');A.hero.p=[e.x+2,A.H(e.x+2,e.z),e.z];for(let i=0;i<14&&A.fight.fightT<=0;i++)A.sim(1/60);if(A.fight.fightT<=0)throw new Error('たたかいにならない')"], ['海の中', "A.hero.p=[0,-.6,700];A.setSt('swim');window.__step(1)"], ['崖の途中', "A.hero.p[0]+=9;A.setSt('climb')"], ['ほこらの中', 'A.enterRoom(0);window.__step(2)'], ['コースの途中', 'A.startRun(0);window.__step(2)'], ['組手の途中', 'A.startKt();window.__step(2)'], ['龍の背', 'A.win=true;A.callDragon();window.__step(3)']]) {
    const p = await close(px, pz, f), q = await again();
    t.ok(near(q, p) && q[0] === 'つづきから' && Math.abs(q[5] - 19) < .2 && await st() === 'ground' && await T(() => !window.__app.room && !window.__app.run && !window.__app.kt), `開き直し (${n}) → その前に立っていた所から (${p.map((v) => v.toFixed(1))} → ${q})`);
  }
  await step(1); t.ok(await page.locator('#num').textContent() === '1 / 12', '場所を戻しても、進みぐあいはそのまま');
  // 場所の記録が無い今までの記録・おかしい記録 → 丘から。ほかの記録は残る
  for (const v of ['', '{x', '[9999,0,0,0,9]']) {
    await T((v) => { const A = window.__app; A.home(); window.__step(.2); const a = A.rec.data.app; if (v) a.pos = v; else delete a.pos; PWA.flush(); Storage.prototype.setItem = () => {}; /* 閉じるときに書き直させない */ }, v);
    const q = await again(); t.ok(Math.hypot(q[1], q[3] - 212) < 1 && q[0] === 'つづきから' && await page.locator('#num').textContent() === '1 / 12', `場所の記録が「${v || '無い'}」なら丘から。風車はそのまま (${q})`);
  }

  // 本物の時計で動く (止めずに 4 秒)
  const live = await T(async () => { const A = window.__app; A.home(); A.hero.inv = 99; A.scale = .3; A.still = false; A.keys.KeyW = 1; const p = [...A.hero.p]; let n = 0; const s = performance.now(); while (performance.now() - s < 4000 || n < 4) { await new Promise(requestAnimationFrame); n++; } A.keys.KeyW = 0; A.still = true; return { n, d: Math.hypot(A.hero.p[0] - p[0], A.hero.p[2] - p[2]) }; });
  t.ok(live.d > .1, `止めずに動かしても歩く (${live.n} コマで ${live.d.toFixed(1)})`);

  // クリアのあと: 外海の 4 つの島の主と影 → 記録 → 島の上で閉じても、そこから
  const sea = await T(() => {
    const A = window.__app, o = { nu: [] }; A.home(); A.win = true; A.rec.data.app.win = '1'; window.__step(.5); o.story = !!A.stry; window.__step(40); o.told = !A.stry && !!A.nu[5];
    const beat = (i, x, z) => { let e; for (let k = 0; k < 60 && !A.nu[i]; k++) { e = A.foes.find((e) => e.nu === i && !e.gone && e.st !== 'dead'); if (e) { e.hp = Math.min(e.hp, 1); A.hero.p = [e.x + 2.4, A.H(e.x + 2.4, e.z), e.z]; A.hero.yaw = Math.PI / 2; A.hero.v = [0, 0, 0]; } else if (k < 1) A.hero.p = [x, A.H(x, z), z]; A.hero.inv = 99; A.hero.dead = 0; A.setSt('ground'); A.inp.atk = 1; window.__step(.3); } window.__step(1.5); return !!A.nu[i]; };
    const h0 = A.hpMax(); A.NU.forEach(([x, z], i) => { A.home(); A.hero.p = [x, A.H(x, z + 12), z + 12]; A.hero.inv = 99; A.setSt('ground'); window.__step(.5); const e = A.foes.find((e) => e.nu === i); const hp = e && e.hp; o.nu.push([hp, beat(i, x, z), A.H(x, z) > 2].join()); window.__step(6); });
    o.heart = A.hpMax() - h0; A.home(); A.hero.p = [A.ARENA[0], A.H(...A.ARENA), A.ARENA[1] + 6]; A.setSt('ground'); window.__step(1); o.kst = !!A.stry; window.__step(14); A.hero.inv = 99; o.kage = !A.stry && A.foes.some((e) => e.nu === 4); o.kwin = beat(4, ...A.ARENA);
    return o;
  });
  t.ok(sea.story && sea.told, 'クリアしたあと、風の龍の物語が出て、外海の島の主が現れる');
  t.ok(sea.nu.every((v) => /^\d+,true,true$/.test(v)) && sea.heart === 2, `4 つの島の主がいて、たおすと記録され、ハートが 2 つ増える (${sea.nu.join(' / ')} / +${sea.heart})`);
  t.ok(sea.kst && sea.kage && sea.kwin, '4 体のあと、土俵で影のおすべり侍と戦える');
  await wait(() => window.__app.stry, 5000); await step(45);
  for (const [i, n] of [[0, 'ほのお'], [1, '竹'], [2, '花'], [3, '月']]) {
    const c = await T((i) => window.__app.NU[i], i), p = await close(c[0] + 5, c[1] + 11, ''), q = await again();
    t.ok(near(q, p) && await st() === 'ground' && await T(() => window.__app.nu.slice(0, 5).every(Boolean)), `${n}の島の上で閉じても、そこから始まる (${p.map((v) => v.toFixed(1))} → ${q})`);
  }
  // 前の版の記録 (ほこら 9・やぐら 8・温泉 8・刀 3) が、増えた分だけ空きになって残る
  await T(() => { const A = window.__app; A.home(); const a = A.rec.data.app; Object.assign(a, { hok: '101000001' + '111000001', map: '11000001', hot: '10100000', bag: JSON.stringify({ n: [3], mx: [20], ck: [1], sw: [1, 0, 1] }) }); delete a.nu; PWA.flush(); Storage.prototype.setItem = () => {}; });
  await again();
  const old = await T(() => { const A = window.__app, b = (a) => a.map((x) => x ? 1 : 0).join(''); return [b(A.saved.hok), b(A.saved.mapO), b(A.saved.hot), A.bag.sw.join(''), A.bag.n[0], A.nu.join('')].join(); });
  t.ok(old === '101000001000000,110000010000,101000000000,1010,3,falsefalsefalsefalsefalsefalse' || old === '101000001000000,110000010000,101000000000,1010,3,000000', `前の版のほこら・地図・温泉・刀の記録が残る (${old})`);
  await step(45); await T(() => window.__app.home()); await step(.2);

  // ぜんぶはじめから: 1 回では消えない
  await page.locator('#pause').tap();
  const rs = page.locator('#reset'); await rs.scrollIntoViewIfNeeded(); await rs.tap();
  t.ok(await page.locator('#num').textContent() === '1 / 12', '「ぜんぶはじめから」は 1 回では消えない');
  await rs.tap();
  t.ok(await page.locator('#num').textContent() === '0 / 12' && await T(() => !window.__app.rec.data.app.got && !window.__app.rec.data.app.pos && !window.__app.rec.data.app.nu), 'もう 1 回で、はじめに戻る。場所の記録も消える');

  // 壊れた記録でも開ける
  await T(() => { const a = window.__app.rec.data.app; for (const k of ['got', 'camp', 'hok', 'map', 'hot', 'bag', 'pos', 'kumi', 'dress', 'vil', 'race', 'ring', 'gh0']) a[k] = '{x'; PWA.flush(); });
  await page.reload({ waitUntil: 'load' });
  t.ok(await ready() && await T(() => window.__app.KAZA.every((k) => !k.got)), '記録が壊れていても開ける');
  t.ok(errs.length === 0, `遊んでいるあいだにエラーが出ない (${errs.join(' / ') || 'なし'})`);
  await T(() => { window.__app.rec.data.app = {}; PWA.flush(); });
};
