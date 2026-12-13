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

  // 見張り: 下のパネルが画面の中に収まる
  const pb = await page.locator('#panel').boundingBox();
  const vh = await page.evaluate(() => innerHeight);
  t.ok(pb && pb.y + pb.height <= vh + 1, `下のパネルが画面の中に収まる (下端 ${pb && Math.round(pb.y + pb.height)} / ${vh})`);
};
