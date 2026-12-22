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
  // 2026-12-21: おすべり侍を ぬいぐるみの侍に 描き直した。「四角すぎる」で 主役だけ 32 ドットの まるい 絵に (むき 3 つと あるく ときの 絵、タイトルも 同じ 絵)
  const spr = await page.evaluate(() => {
    const H = window.__dbg.HERO, B = window.__dbg.HERO_BIG;
    return { keys: Object.keys(H).sort().join(','), sz: Object.values(H).every((c) => c.width === 32 && c.height === 32),
      big: B && [B.width, B.height], step: ['f', 'b', 's'].every((k) => H[k].toDataURL() !== H[k + '2'].toDataURL()) };
  });
  t.ok(spr.keys === 'b,b2,f,f2,s,s2' && spr.sz, `おすべり侍の 絵が むき 3 つと あるく とき 3 つ (${spr.keys})`);
  t.ok(spr.step, 'あるく ときの 絵は 立っている 絵と ちがう (あしを かえる)');
  t.ok(spr.big && spr.big[0] === 32 && spr.big[1] === 32, `タイトルの 大きい おすべり侍が ある (${spr.big})`);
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

  // 2026-12-21: ぶき・たてを ひろう/みるときに、いまの そうびより つよいか よわいかを ＋・− で出す
  const cmp = await page.evaluate(() => {
    const A = window.__app, P = A.P, inv0 = P.inv.slice();
    const bou = A.mkItem('bou', { pl: 1 }); bou.eq = true;          // こうげき 2+1 = 3 を そうび
    const dou = A.mkItem('dou');                                    // 4 → +1
    const kitate = A.mkItem('kitate');                              // たてなし → ぼうぎょ +2
    P.inv.length = 0; P.inv.push(bou, dou, kitate);
    const r = { dou: A.gearDiff(dou), kitate: A.gearDiff(kitate), bou: A.gearDiff(bou) };
    const weak = A.mkItem('bou'); r.weak = A.gearDiff(weak).d;   // ぼくとう 2 → −1
    const muramasa = A.mkItem('muramasa', { pl: 2 });
    A.invMenu();
    const rows = [...document.querySelectorAll('#ov .list button')].map((b) => b.innerText.replace(/\s+/g, ' '));
    r.rows = rows; r.upChips = document.querySelectorAll('#ov .cmp.up').length;
    A.closeOv(); A.itemActs(1);
    r.detail = document.querySelector('#ov .card').innerText.replace(/\s+/g, ' ');
    A.closeOv();
    // ゆかに おちている むらまさ+2 を ひろう (こうげき 13+2=15、いまは 3 → +12)
    A.G.items = [{ ...muramasa, x: P.x, y: P.y }, { ...weak, x: P.x + 1, y: P.y }];
    A.pickupHere(true);
    r.log1 = document.getElementById('log').innerText;
    P.x++; A.pickupHere(true); P.x--;
    r.log2 = document.getElementById('log').innerText;
    delete A.G.items;
    A.shopMenu('buy');
    r.shop = document.querySelector('#ov .list').innerText;
    r.shopChips = document.querySelectorAll('#ov .list .cmp').length;
    A.closeOv();
    P.inv.length = 0; P.inv.push(...inv0);
    return r;
  });
  t.ok(cmp.dou && cmp.dou.d === 1 && cmp.dou.lab === 'こうげき', `わきざし は いまの ぼくとう+1 より こうげき +1 (${cmp.dou && cmp.dou.d})`);
  t.ok(cmp.kitate && cmp.kitate.d === 2 && cmp.kitate.lab === 'ぼうぎょ', `たてなしで たけのたて は ぼうぎょ +2 (${cmp.kitate && cmp.kitate.d})`);
  t.ok(cmp.bou === null, 'そうびちゅうの ものには くらべを 出さない');
  t.ok(cmp.weak === -1, `よわい ぶきは マイナスになる (${cmp.weak})`);
  t.ok(cmp.rows.some((s) => /わきざし.*こうげき \+1/.test(s)) && cmp.rows.some((s) => /たけのたて.*ぼうぎょ \+2/.test(s)), `もちものの いちらんに ＋が 出る (${cmp.rows.join(' | ')})`);
  t.ok(cmp.upChips === 2, `プラスの しるしが 2 こ (${cmp.upChips})`);
  t.ok(/いまの ぼくとう\+1.*より/.test(cmp.detail) && /こうげき \+1 つよくなる/.test(cmp.detail), `くわしく みると いまの そうびと くらべた ことばが 出る (${cmp.detail})`);
  t.ok(/むらまさ\+2.*を ひろった.*いまより こうげき \+12/.test(cmp.log1), `ひろったとき こうげき +12 と 出る (${cmp.log1})`);
  t.ok(/ぼくとう.*を ひろった.*いまより こうげき −1/.test(cmp.log2), `よわい ぶきを ひろうと −1 と 出る (${cmp.log2})`);
  t.ok(cmp.shopChips > 0, `みせの ぶき・たてにも くらべが 出る (${cmp.shopChips} こ)`);
  // 「やくそう」は「たいりょくそう」に なった
  t.ok(/たいりょくそう/.test(cmp.shop) && !/(^|[^う])やくそう/.test(cmp.shop.replace(/たいりょくそう/g, '')), 'みせに たいりょくそう が ならび、やくそう は もう ない');

  // 2026-12-21: 「持ち物を使うときに、のむ、とかが画面真ん中まで指を持ってこないといけなくてしんどい」
  // まどは ボタンの 台の すぐ上に出て、台は かくれない。十字で えらび、こうげき で けってい、もちもの で もどる
  await page.evaluate(() => { const P = window.__app.P; P.inv.length = 0; P.inv.push({ k: 'onigiri' }, { k: 'yakusou' }, { k: 'bou' }); window.__app.closeOv(); });
  await page.locator('#bInv').tap();
  await page.waitForTimeout(150);
  const lay = await page.evaluate(() => {
    const card = document.querySelector('#ov .card').getBoundingClientRect(), pad = document.getElementById('pad').getBoundingClientRect();
    const top = document.elementFromPoint(pad.left + 40, pad.top + 40);
    return { cardBottom: card.bottom, padTop: pad.top, padFree: !!(top && top.closest('#pad')), kf: (document.querySelector('#ov .kf') || {}).textContent || '',
      atk: document.getElementById('bAtk').textContent, inv: document.getElementById('bInv').textContent };
  });
  t.ok(lay.cardBottom <= lay.padTop + 1 && lay.padTop - lay.cardBottom < 30, `もちものの まどが ボタンの 台の すぐ上に出る (まど下 ${Math.round(lay.cardBottom)} / 台上 ${Math.round(lay.padTop)})`);
  t.ok(lay.padFree, 'まどが 出ても ボタンの 台は かくれない (押せる)');
  t.ok(/おにぎり/.test(lay.kf), `はじめは いちらんの 1 つめが えらばれている (${lay.kf})`);
  t.ok(lay.atk === 'けってい' && lay.inv === 'もどる', `まどの あいだは ボタンが けってい・もどる になる (${lay.atk} / ${lay.inv})`);
  await page.locator('#dpad button[data-d="0,1"]').tap();
  await page.waitForTimeout(80);
  t.ok(/たいりょくそう/.test(await page.locator('#ov .kf').textContent()), '▼で つぎの どうぐへ うつる');
  await page.locator('#bAtk').tap();
  await page.waitForTimeout(120);
  const act1 = await page.evaluate(() => ({ h: document.querySelector('#ov h2').textContent, kf: (document.querySelector('#ov .kf') || {}).textContent || '',
    rowBottom: document.querySelector('#ov .row').getBoundingClientRect().bottom, padTop: document.getElementById('pad').getBoundingClientRect().top }));
  t.ok(/たいりょくそう/.test(act1.h) && act1.kf === 'のむ', `けってい で どうぐの まどが ひらき「のむ」が えらばれている (${act1.h} / ${act1.kf})`);
  t.ok(act1.padTop - act1.rowBottom < 40, `「のむ」などの ボタンが 台の すぐ上にある (あいだ ${Math.round(act1.padTop - act1.rowBottom)}px)`);
  await page.locator('#dpad button[data-d="1,0"]').tap();
  await page.waitForTimeout(80);
  t.ok((await page.locator('#ov .kf').textContent()) === 'なげる', '▶で となりの ボタン (なげる) へ うつる');
  await page.locator('#bInv').tap();
  await page.waitForTimeout(120);
  t.ok(/もちもの/.test(await page.locator('#ov h2').textContent()), 'もどる で もちものの いちらんに もどる');
  await page.locator('#bInv').tap();
  await page.waitForTimeout(120);
  const after = await page.evaluate(() => ({ hidden: document.getElementById('ov').hidden, inv: document.getElementById('bInv').textContent, n: window.__app.P.inv.length }));
  t.ok(after.hidden && after.inv === 'もちもの' && after.n === 3, `もう いちど もどる で まどが とじる (どうぐは ${after.n} こ のまま)`);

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
