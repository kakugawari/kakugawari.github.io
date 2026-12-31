/*
 * 棋譜ノートの操作の確認。node tools/browser-check.js kifunote で流れる。
 * (Actions には水匠の本体が無いので、内蔵AI で動く形を見る。水匠とつなぐ確認は CLAUDE.md の手順で手もとで)
 */
module.exports = async function (page, t) {
  const tap = async (s) => { await page.locator(s).first().tap(); await page.waitForTimeout(80); };
  const sq = (f, r) => tap(`.cell[data-i="${(r - 1) * 9 + 9 - f}"]`);
  const game = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__app.game())));
  await tap('#bNew'); await tap('[data-a=m0]'); await tap('[data-a=one]');
  await page.waitForFunction(() => document.querySelectorAll('#chips [data-a^=u]').length === 3, null, { timeout: 8000 });
  const first = await page.locator('#chips').innerText();
  t.ok(/７六歩/.test(first) && /２六歩/.test(first), `1手目の候補に ７六歩 と ２六歩 が出る (${first.replace(/\n/g, ' ')})`);
  await sq(7, 7); await sq(7, 6); await sq(3, 4); await sq(3, 3);
  let g = await game();
  t.ok(g.parts[0].moves.map((m) => m.u).join(' ') === '7g7f 3c3d', '駒からでも、行き先のマスからでも入れられる');
  // 順番をばらばらに動かして、つなぐ
  await tap('[data-a=arr]');
  for (const a of [[2, 7, 2, 6], [8, 3, 8, 4], [2, 6, 2, 5], [8, 4, 8, 5]]) { await sq(a[0], a[1]); await sq(a[2], a[3]); }
  await tap('[data-a=eok]'); await page.locator('#sheet [data-a=y]').waitFor({ timeout: 15000 }); await tap('#sheet [data-a=y]');
  g = await game();
  t.ok(g.parts.length === 1 && g.parts[0].moves.length === 6 && g.parts[0].moves[5].k === 1, `順番を気にせず並べた場面が、仮の手でつながる (${g.parts[0].moves.map((m) => m.u).join(' ')})`);
  await tap('[data-a=ok]'); g = await game();
  t.ok(!g.parts[0].moves[2].k && g.parts[0].moves[3].k === 1, '「合ってる」で仮の手が本当の手になり、次の仮の手へ進む');
  // まん中の手を消しても続きは残る → 元にもどす
  await tap('.te[data-p="0"][data-i="2"]'); await tap('#chips [data-a=del]'); g = await game();
  t.ok(g.parts.length === 2 && g.parts[1].moves.length === 4, '途中の手を消しても、続きの手は「…」のあとに残る');
  await tap('[data-a=undo]'); g = await game();
  t.ok(g.parts.length === 1 && g.parts[0].moves.length === 6, '元にもどせる');
  await tap('.te[data-p="0"][data-i="1"]'); await tap('[data-a=star]'); await tap('[data-a=fin]'); await tap('[data-a=kif]');
  const kif = await page.locator('#tKif').inputValue();
  t.ok(/７六歩\(77\)/.test(kif) && /★/.test(kif) && /仮の手/.test(kif), 'KIF に手と★と仮のしるしが入る');
  await tap('#sheet [data-a=x]'); await tap('#bHome');
  t.ok(await page.locator('#list li').count() === 1, '一覧に残る');
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  t.ok(over <= 0, '横にはみ出さない');
  await page.evaluate(() => { window.__app.store.data.app.games = []; window.__app.store.flush(); });
};
