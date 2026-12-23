/*
 * パークゴルフの操作の確認。node tools/browser-check.js parkgolf で流れる。
 * タイトル → 9ホール → ねらい (黄色い枠) → スワイプで打つ → カップイン！ → 結果 → 記録の置き場
 */
module.exports = async function (page, t) {
  const S = () => page.evaluate(() => { const s = window.__app.S; return { mode: s.mode, phase: s.phase, x: s.ball.x, y: s.ball.y, hi: s.hi }; });
  await page.locator('#card button[data-a="round"]').tap();
  await page.waitForTimeout(300);
  await page.locator('#card button[data-a="go"]').tap();
  await page.waitForTimeout(2500);
  let s = await S();
  t.ok(s.mode === 'play' && s.phase === 'aim', `1番ホールで ねらいに入る (${s.mode}/${s.phase})`);

  const z = await page.locator('#zone').boundingBox();
  const r = await page.locator('#ruler').boundingBox();
  t.ok(z && r && z.width > 4 && z.x >= r.x && z.x + z.width <= r.x + r.width + 1, `ゲージに黄色い枠が出る (${z && Math.round(z.width)}px)`);

  // スワイプで打つ: 下へ引いて振りかぶり、上へはらう
  const pad = await page.locator('#pad').boundingBox();
  const cx = pad.x + pad.width / 2, top = pad.y + 12;
  await page.mouse.move(cx, top); await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(cx, top + i * 14); await page.waitForTimeout(16); }
  const L = await page.evaluate(() => window.__app.S.L);
  for (let i = 1; i <= 6; i++) { await page.mouse.move(cx, top + 112 - i * 30); await page.waitForTimeout(16); }
  await page.mouse.up();
  await page.waitForTimeout(200);
  s = await S();
  t.ok(L > 0.3 && (s.phase === 'roll' || s.phase === 'aim' || s.phase === 'sink'), `スワイプで打てる (振り幅 ${Math.round(L * 100)}cm、${s.phase})`);
  for (let i = 0; i < 60 && (await S()).phase === 'roll'; i++) await page.waitForTimeout(250);
  s = await S();
  t.ok(Math.hypot(s.x, s.y) > 1, `ボールが転がる (${Math.hypot(s.x, s.y).toFixed(1)}m)`);

  // カップイン: カップの 1m 手前から入る強さで打つ
  await page.evaluate(() => { const a = window.__app, st = a.S, c = st.H.cup; if (st.phase !== 'aim') return; st.ball.x = c.x; st.ball.y = c.y - 1; st.aim = Math.PI / 2; st.L = Math.pow(1.6 / 11.5, 1 / 2.4); a.strike(); });
  let shown = false;
  for (let i = 0; i < 40 && !shown; i++) { await page.waitForTimeout(100); shown = await page.evaluate(() => !document.getElementById('cupin').hidden); }
  const cb = await page.locator('#cupin').boundingBox();
  const vw = await page.evaluate(() => innerWidth);
  t.ok(shown && cb && cb.x >= 0 && cb.x + cb.width <= vw, `入ると画面の中に「カップイン！」が出る (${cb && Math.round(cb.x)}〜${cb && Math.round(cb.x + cb.width)}px)`);
  // 試験用のブラウザは描くのが遅く、1こまの時間に上限があるので、ゆっくり待つ
  let card = { open: false };
  for (let i = 0; i < 150 && !card.open; i++) {
    await page.waitForTimeout(100);
    card = await page.evaluate(() => ({ open: !document.getElementById('ov').hidden, txt: document.getElementById('card').textContent, phase: window.__app.S.phase }));
  }
  t.ok(card.open && /ホール 1/.test(card.txt), `カップインのあとに結果のウインドウが出る (${card.phase})`);

  // 記録は殻の置き場 (kakugawari:parkgolf) にしまう
  const kept = await page.evaluate(() => { window.__app.store.set('slope', true); return !!window.__app.shell && Object.keys(localStorage).some(k => /parkgolf/.test(k)); });
  t.ok(kept, '記録は殻の置き場にしまう');

  // ---------- 対戦 ----------
  const V = () => page.evaluate(() => { const a = window.__app, s = a.S, v = s.vs; return v && { cur: v.cur, phase: s.phase, names: v.p.map(p => p.name), strokes: v.p.map((p, i) => i === v.cur ? s.strokes : p.strokes), done: v.p.map(p => p.done), scores: v.p.map(p => p.scores.slice()), ov: !document.getElementById('ov').hidden, txt: document.getElementById('card').textContent }; });
  const until = async (fn, n = 300) => { let v; for (let i = 0; i < n; i++) { v = await V(); if (v && fn(v)) return v; await page.waitForTimeout(100); } return v; };
  const press = a => page.locator(`#card button[data-a="${a}"]`).tap();
  // カップの dist m 手前に球を置いて、speed の速さでまっすぐ打つ
  const hit = (dist, speed) => page.evaluate(([dist, speed]) => { const a = window.__app, st = a.S, c = st.H.cup; st.ball.x = c.x; st.ball.y = c.y - dist; st.aim = Math.PI / 2; st.face = 0; st.L = Math.pow(speed / 11.5, 1 / 2.4); a.strike(); }, [dist, speed]);

  // 1人用の結果ウインドウから、次のホールへ進んでメニューでタイトルにもどる
  await press('next'); await press('go'); await page.locator('#bMenu').tap(); await press('title');
  await press('vs'); await press('vs2'); await press('go');
  let v = await until(v => v.phase === 'aim');
  t.ok(v && v.names.join() === '1P,2P' && v.cur === 0, `ふたり対戦は 1P から打つ (${v && v.names[v.cur]})`);
  await hit(8, 1.5);
  v = await until(v => v.phase === 'aim' && v.cur === 1);
  t.ok(v && v.cur === 1 && v.strokes[0] === 1 && v.strokes[1] === 0, `打ったら 2P の番 (打数 ${v && v.strokes})`);
  await hit(3, 1);
  v = await until(v => v.phase === 'aim' && v.cur === 0);
  t.ok(v && v.cur === 0, 'ふたりとも打ったら、カップから遠い 1P の番');
  await hit(1, 1.6);
  v = await until(v => v.phase === 'aim' && v.cur === 1);
  t.ok(v && v.done[0] && v.cur === 1, 'カップインした人は抜けて、もう一人が打つ');
  await hit(1, 1.6);
  v = await until(v => v.ov);
  t.ok(v && v.ov && /1P/.test(v.txt) && /2P/.test(v.txt) && /ひきわけ/.test(v.txt), 'ふたりとも入ると、ホールの結果が出る');
  const vb = await page.locator('#vsbar').boundingBox();
  t.ok(vb && vb.x >= 0 && vb.x + vb.width <= vw, '打数の帯が画面の中に収まる');

  await press('next'); await press('go');
  await page.locator('#bMenu').tap(); await press('title');
  await press('vs');
  const lvs = await page.locator('#card button[data-a^="lv"]').allTextContents();
  t.ok(lvs.join() === 'ふつう,つよい', `CPUの強さは ふつう と つよい だけ (${lvs.join()})`);
  await press('lvmid'); await press('vscpu'); await press('go');
  v = await until(v => v.phase === 'aim');
  await hit(8, 1.5);
  v = await until(v => v.cur === 1 && v.phase === 'cpu');
  t.ok(v && v.names[1] === 'CPU' && v.phase === 'cpu', 'CPU対戦は、打ったあと CPU の番になる');
  const locked = await page.evaluate(() => document.getElementById('pad').classList.contains('cpu') && document.getElementById('left').disabled && document.getElementById('bHint').disabled);
  t.ok(locked, 'CPU の番のあいだは操作できない');
  v = await until(v => v.strokes[1] === 1, 600);
  t.ok(v && v.strokes[1] === 1, 'CPU が自分で打つ');
  await page.locator('#bMenu').tap(); await press('title');
  t.ok(await page.evaluate(() => window.__app.S.vs === null && document.getElementById('vsbar').hidden), 'タイトルにもどると対戦は終わる');
  await press('round'); await press('go');

  // 見張り: 下のパネルが画面の中に収まる
  const pb = await page.locator('#panel').boundingBox();
  const vh = await page.evaluate(() => innerHeight);
  t.ok(pb && pb.y + pb.height <= vh + 1, `下のパネルが画面の中に収まる (下端 ${pb && Math.round(pb.y + pb.height)} / ${vh})`);
};
