/*
 * はこにわクラフト の操作の確認。node tools/browser-check.js hakoniwa で流れる。
 * タイトル → はじめる → 効果音 → 保存 → 開き直し (つづきから) → 世界の書き出し・読みこみ
 */
module.exports = async function (page, t) {
  const vh = await page.evaluate(() => innerHeight);
  const K = 'kakugawari:hakoniwa:';

  // 根っこの高さと地の色 (ホーム画面から開いたとき下に帯が出ない)
  const root = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    return { h: document.documentElement.getBoundingClientRect().height, pos: cs.position, bg: cs.backgroundColor };
  });
  t.ok(root.h >= vh && root.pos === 'relative', `根っこが画面の高さまである (${Math.round(root.h)} / ${vh}, ${root.pos})`);
  t.ok(root.bg === 'rgb(32, 42, 82)', `html にも下のパネルと同じ地の色 (${root.bg})`);

  // タイトル画面 → はじめる。効果音は本物の AudioContext を数えて確かめる
  await page.evaluate(() => {
    window.__snd = { ctx: null, notes: 0 };
    const A = window.AudioContext;
    window.AudioContext = class extends A {
      constructor() { super(); window.__snd.ctx = this; }
      createOscillator() { window.__snd.notes++; return super.createOscillator(); }
    };
  });
  const logo = await page.locator('#title img').boundingBox();
  t.ok(logo && logo.width > 200 && await page.locator('#start').isVisible(), 'タイトル画面にロゴと はじめる が出る');
  await page.locator('#start').tap();
  await page.waitForTimeout(3500);
  t.ok(await page.evaluate(() => !document.body.classList.contains('title')), 'はじめると島に入る');
  const snd = await page.evaluate(() => ({ state: window.__snd.ctx && window.__snd.ctx.state, notes: window.__snd.notes }));
  t.ok(snd.state === 'running' && snd.notes >= 5, `効果音が鳴る (${snd.state}、音 ${snd.notes} 個)`);

  const panel = await page.locator('#panel').boundingBox();
  t.ok(panel && panel.y + panel.height <= vh + 1, `下のパネルが画面の中に収まる (下端 ${panel && Math.round(panel.y + panel.height)} / ${vh})`);

  // 保存: 画面を閉じるときと同じ知らせを送って、記録がこのアプリの名前で残るのを見る
  await page.evaluate(() => dispatchEvent(new Event('pagehide')));
  const saved = await page.evaluate((K) => {
    const keys = Object.keys(localStorage);
    return {
      world: (localStorage.getItem(K + 'world') || '').length,
      stray: keys.filter((k) => !k.startsWith('kakugawari:')),
      total: keys.reduce((n, k) => n + k.length + (localStorage.getItem(k) || '').length, 0)
    };
  }, K);
  t.ok(saved.world > 1000, `世界が保存される (${Math.round(saved.world / 1024)}KB、全部で ${Math.round(saved.total / 1024)}KB)`);
  t.ok(saved.stray.length === 0, `ほかのアプリとぶつからない名前で保存する (${saved.stray.join() || 'すべて kakugawari:…'})`);

  // 開き直すと「つづきから」
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1500);
  t.ok((await page.locator('#start').textContent()) === 'つづきから', '開き直すと「つづきから」になる');
  await page.locator('#start').tap();
  await page.waitForTimeout(3000);

  // 書き出し: コードができて、コピーとファイル保存ができる
  const openIo = async () => {
    await page.locator('#isle').tap();
    await page.locator('#toio').tap();
    await page.waitForFunction(() => !document.getElementById('iocopy').disabled, null, { timeout: 20000 });
  };
  await openIo();
  const dl = page.waitForEvent('download', { timeout: 10000 }).catch(() => null);
  await page.locator('#iosave').tap();
  const file = await dl;
  let code = '';
  if (file) code = require('node:fs').readFileSync(await file.path(), 'utf8');
  t.ok(file && /^hakoniwa-\d{4}-\d\d-\d\d\.txt$/.test(file.suggestedFilename()) && /^HAKO1[zp]/.test(code),
    `ファイルに保存できる (${file && file.suggestedFilename()}、${Math.ceil(code.length / 1000)}KB)`);

  // 共有シートがある端末 (iPhone) では、そちらにファイルを渡す
  await page.evaluate(() => {
    window.__shared = null;
    navigator.canShare = () => true;
    navigator.share = async (d) => { window.__shared = { name: d.files[0].name, size: d.files[0].size }; };
  });
  await page.locator('#iosave').tap();
  await page.waitForTimeout(300);
  const shared = await page.evaluate(() => window.__shared);
  t.ok(shared && shared.size === code.length && /\.txt$/.test(shared.name), `共有シートがあればそちらに出す (${shared && shared.name})`);
  await page.locator('#iox').tap();

  // 読みこみ: まっさらな置き場 (アプリを入れた直後) に、書き出したコードを貼ると世界が入れかわる
  const world = await page.evaluate((K) => localStorage.getItem(K + 'world'), K);
  await page.locator('#isle').tap();
  await page.locator('#wipe').tap();
  await page.locator('#wipe').tap();
  await page.waitForTimeout(2000);
  await openIo();
  await page.locator('#iobox').fill(code);
  await page.locator('#iogo').waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('#iogo').tap();
  await page.waitForTimeout(2000);
  await page.evaluate(() => dispatchEvent(new Event('pagehide')));
  const back = await page.evaluate((K) => ({ w: localStorage.getItem(K + 'world'), before: (localStorage.getItem(K + 'before') || '').length }), K);
  t.ok(back.w === world, '貼ったコードの世界がそのまま戻る');
  t.ok(back.before > 0, '入れかえる前の世界も残る');
  const all = await page.evaluate(() => Object.keys(localStorage).reduce((n, k) => n + k.length + (localStorage.getItem(k) || '').length, 0));
  t.ok(all < 2.5 * 1024 * 1024, `控えを持ったあとの保存の量 (${Math.round(all / 1024)}KB。全アプリで 1 つの置き場なので、大きくなりすぎないかを見る)`);
};
