/*
 * すみぬり合戦の操作の確認。node tools/browser-check.js suminuri で流れる。
 * 墨の絵を粗くし (?dye=256)、時間は自分で進める (?test)。CI の描画は CPU なので、そのままだと遅い。
 */
module.exports = async function (page, t) {
  await page.goto(t.URL + '?test&dye=256', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__app, null, { timeout: 60000 });
  t.ok(await page.evaluate(() => document.getElementById('none').hidden), '3D (WebGL2) が動く');

  const fit = await page.evaluate(() => {
    const r = document.getElementById('gl').getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, h: innerHeight, paper: getComputedStyle(document.documentElement).backgroundImage };
  });
  t.ok(fit.top === 0 && Math.abs(fit.bottom - fit.h) <= 1, `絵が画面のいちばん上から下まである (${fit.top}〜${fit.bottom} / ${fit.h})`);
  t.ok(/244, 240, 228/.test(fit.paper), '下地は紙の色 (帯の色と同じ)');

  const shot = async (name) => {
    await page.evaluate(() => window.__app.shot());
    const b = await page.screenshot({ type: 'jpeg', quality: 45, scale: 'css' });
    console.log(`SHOT ${name} ${b.toString('base64')}`);
  };
  await page.evaluate(() => window.__app.run(120, 4));
  await shot('title');

  await page.locator('#go').tap();
  t.ok(await page.evaluate(() => window.__app.mode === 'ready'), 'いざ、ぬり合い で始まる');
  await page.evaluate(() => { window.__app.auto = true; window.__app.run(600, 4); });
  const play = await page.evaluate(() => ({ mode: window.__app.mode, left: window.__app.left, pct: window.__app.pct, area: window.__app.area }));
  t.ok(play.mode === 'play' && play.left < 55 && play.area > 100 && play.pct[0] > 0 && play.pct[1] > 0,
    `墨と朱がぬれていく (のこり ${play.left.toFixed(1)} 秒、墨 ${play.pct[0].toFixed(0)}% 朱 ${play.pct[1].toFixed(0)}%)`);
  await shot('play');

  await page.locator('#pause').tap();
  const ver = await page.locator('#ver').textContent();
  t.ok(/^版 \S+/.test(ver), `とめると版の番号が出る (${ver})`);
  await page.locator('#toMan').tap();
  const man = await page.evaluate(() => document.querySelector('#man').getBoundingClientRect().height);
  t.ok(man <= 932 - 59 - 34, `操作説明が時計の帯と下の線のあいだに収まる (${Math.round(man)}pt)`);
  await shot('manual');
  await page.locator('#manBack').tap();
  await page.locator('#sSnd').tap();
  await page.locator('#resume').tap();

  await page.evaluate(() => { window.__app.left = 0.01; window.__app.run(480, 8); });
  const end = await page.evaluate(() => ({ mode: window.__app.mode, win: document.getElementById('win').textContent }));
  t.ok(end.mode === 'over' && end.win.length > 0, `時間切れで勝ち負けが出る (${end.win})`);
  await shot('over');

  await page.waitForTimeout(600);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('kakugawari:suminuri') || 'null'));
  t.ok(saved && saved.app && saved.app.snd === 0, '音の切りかえが記録に残る');
  await page.evaluate(() => { localStorage.removeItem('kakugawari:suminuri'); });
};
