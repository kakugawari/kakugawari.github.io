/*
 * つようら王 おためしの確認。node tools/browser-check.js tsuyoura-test で流れる。
 * エンジンの読み込み → はやさを測る → 1 手 1 秒で終わりまで指す (こちらは決まった順のでたらめな手)
 */
module.exports = async function (page, t) {
  const msg = () => page.locator('#msg').textContent();
  const until = (re, ms) => page.waitForFunction(
    (s) => { const m = document.getElementById('msg'); return m.className === 'err' || new RegExp(s).test(m.textContent); },
    re.source, { timeout: ms });

  await until(/あなたの番です/, 60000);
  const load = await page.locator('#load').textContent();
  t.ok(/あなたの番/.test(await msg()), `エンジンが読み込める (${load})`);

  await page.locator('#bench').tap();
  await until(/測りおわりました/, 20000);
  const b = await page.evaluate(() => ['nps', 'nodes', 'depth', 'time'].map((i) => document.getElementById(i).textContent));
  t.ok(Number(b[0].replace(/,/g, '')) > 1000, `はやさが測れる (1秒に ${b[0]} 局面・合計 ${b[1]}・${b[2]}・${b[3]})`);

  await page.locator('#sec').selectOption(process.env.TSUYOURA_MS || '1000');
  let seed = 7;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  let plies = 0;
  while (plies < 300) {
    /* global ok, over, moves */
    const s = await page.evaluate(() => ({ ok: ok.slice(), over, n: moves.length }));
    plies = s.n;
    if (s.over) break;
    const u = s.n === 0 ? '7g7f' : s.ok[Math.floor(rnd() * s.ok.length)];
    if (u[1] === '*') {
      const HO = ['R', 'B', 'G', 'S', 'N', 'L', 'P'];
      const i = await page.evaluate(([k, l]) => l.filter((x) => cur().h[0][x]).indexOf(k), [u[0], HO]); // eslint-disable-line no-undef
      await page.locator('#h0 button').nth(i).tap();
    } else {
      await page.locator(`[data-sq="${u.slice(0, 2)}"]`).tap();
    }
    await page.locator(`[data-sq="${u.slice(2, 4)}"]`).tap();
    if (await page.locator('#dlg').evaluate((d) => d.open)) await page.locator(`#dlg button[value="${u[4] ? 1 : 0}"]`).tap();
    await page.waitForFunction((n) => over || document.getElementById('msg').className === 'err' || (!busy && moves.length >= n + 2), s.n, { timeout: 20000 }); // eslint-disable-line no-undef
    if (await page.locator('#msg.err').count()) break;
  }
  const end = await page.evaluate(() => ({ over, n: moves.length, err: document.getElementById('msg').className === 'err' })); // eslint-disable-line no-undef
  t.ok(end.over && !end.err, `終わりまで止まらずに指せる (${end.n} 手: ${await msg()})`);

  // 読みかけのエンジンが残っていても、次の対局が始められる
  await page.locator('#new').tap();
  t.ok(await page.evaluate(() => moves.length === 0 && !busy), 'はじめからにすると、新しい対局になる'); // eslint-disable-line no-undef

  const lic = await page.evaluate(() => Promise.all(['SOURCE.txt', 'engine/LICENSE-GPL-3.0.txt', 'engine/LICENSE-eval.txt', 'engine/yaneuraou-changes.patch']
    .map((f) => fetch(f).then((r) => r.ok))));
  t.ok(lic.every(Boolean), 'ライセンス 2 つと、エンジンの変更点・ソースの案内が開ける');
};
