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

  // 前の版 (2026-12-24 に公開した a15593d) で遊んだ世界が、そのまま今の版に引き継がれる。
  // 同じ置き場で、まず前の版のファイルを配って世界を作り、次に今の版を開く。
  const git = require('node:child_process').execFileSync;
  const root2 = require('node:path').join(__dirname, '..');
  const oldFile = (n) => git('git', ['show', 'a15593d:hakoniwa/' + n], { cwd: root2, maxBuffer: 8e6, stdio: ['ignore', 'pipe', 'ignore'] });
  let old = null;
  try { old = { 'index.html': oldFile('index.html'), 'app.js': oldFile('app.js'), 'styles.css': oldFile('styles.css') }; } catch (e) {}
  if (!old) { t.skip('前の版が git に無い (浅い clone) ので、引き継ぎは見ない'); return; }

  const url = page.url();
  const ctx = await page.context().browser().newContext({ viewport: page.viewportSize(), hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const errors = [];
  const p2 = await ctx.newPage();
  p2.on('pageerror', (e) => errors.push(e.message));
  const TYPES = { 'index.html': 'text/html; charset=utf-8', 'app.js': 'text/javascript; charset=utf-8', 'styles.css': 'text/css; charset=utf-8' };
  const serveOld = (route) => {
    const name = new URL(route.request().url()).pathname.split('/hakoniwa/')[1] || 'index.html';
    return old[name] ? route.fulfill({ body: old[name], contentType: TYPES[name] }) : route.continue();
  };
  await p2.route('**/hakoniwa/**', serveOld);
  await p2.goto(url, { waitUntil: 'load' });
  await p2.locator('#start').tap();
  await p2.waitForTimeout(3500);
  await p2.evaluate(() => dispatchEvent(new Event('pagehide')));

  // 目じるし: 空の高い所にブロックを 5 こ置く (世界は「個数, 種類」の組を base64 にした形。1 マス = x + z*256 + y*256*256)
  const unpack = (s) => {
    const b = Buffer.from(s, 'base64'), a = [];
    for (let i = 0; i < b.length; i += 2) for (let n = 0; n < b[i]; n++) a.push(b[i + 1]);
    return Uint8Array.from(a);
  };
  const pack = (a) => {
    const o = [];
    for (let i = 0; i < a.length;) { let n = 1; while (n < 255 && i + n < a.length && a[i + n] === a[i]) n++; o.push(n, a[i]); i += n; }
    return Buffer.from(o).toString('base64');
  };
  const before = unpack(await p2.evaluate((K) => localStorage.getItem(K + 'world'), K));
  const mark = [0, 1, 2, 3, 4].map((i) => (100 + i) + 100 * 256 + 38 * 256 * 256);
  for (const i of mark) before[i] = 10;
  const marked = pack(before);
  // 前の版が閉じるときに上書きしないよう、ほかのページに移ってから書きかえる
  await p2.unroute('**/hakoniwa/**', serveOld);
  await p2.goto(new URL('/', url).href, { waitUntil: 'load' });
  await p2.evaluate(([K, w]) => localStorage.setItem(K + 'world', w), [K, marked]);

  await p2.goto(url, { waitUntil: 'load' });
  await p2.waitForTimeout(1500);
  t.ok((await p2.locator('#start').textContent()) === 'つづきから', '前の版で遊んだあと、今の版は「つづきから」になる');
  await p2.locator('#start').tap();
  await p2.waitForTimeout(3500);
  await p2.evaluate(() => dispatchEvent(new Event('pagehide')));
  const got = await p2.evaluate((K) => ({ w: localStorage.getItem(K + 'world'), lost: localStorage.getItem(K + 'world-backup'), secret: localStorage.getItem(K + 'secret') }), K);
  const after = unpack(got.w);
  const same = after.reduce((n, v, i) => n + (v === before[i] ? 1 : 0), 0) / before.length;
  t.ok(got.secret !== null && got.lost === null, '前の世界を今の版が読めている (作り直しになっていない)');
  t.ok(mark.every((i) => after[i] === 10), '前の版で置いたブロックが残っている');
  t.ok(same > 0.99, `世界のほとんどがそのまま (${(same * 100).toFixed(3)}%。ちがいは新しい地下の部屋など)`);
  t.ok(errors.length === 0, `引き継ぎの途中でエラーが出ない (${errors[0] || 'なし'})`);
  await ctx.close();
};
