/*
 * ブラウザで実際に動かして確かめるテスト。
 *
 *   npm i --no-save playwright && npx playwright install chromium
 *   node tools/browser-check.js                 → 全部のアプリ
 *   node tools/browser-check.js gomoku kakizome → 名前を挙げたアプリだけ
 *   node tools/browser-check.js engines         → 共通エンジンの確かめ (engines/check.html) だけ
 *
 * どのアプリにも同じ確認 (開く・帯の色・殻・記録・アイコン・更新・オフライン・エラー) をかけ、
 * そのあと、アプリのフォルダに ui-check.js があれば、それも流す。
 *
 * ★ アプリごとの確認は <フォルダ名>/ui-check.js に書く。中身はこの形:
 *     module.exports = async function (page, t) {
 *       await page.locator('#start').tap();
 *       t.ok(await page.evaluate(() => …), 'スタートを押すと始まる');
 *     };
 *   t には ok(条件, 言葉) / skip(言葉) / measureJump(page, セレクタ, コード) が入っている。
 *   直した不具合には、かならず見張り役をそこに置く。
 */
const { spawn } = require('node:child_process');
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');
const A = require('./apps.js');

const PORT = Number(process.env.PORT || 8123);
const ORIGIN = `http://localhost:${PORT}`;
const CHROMIUM = process.env.CHROMIUM_PATH;   // 手元の Chromium を使いたいとき

let passed = 0;
let failed = 0;
const failures = [];
let current = '';

function ok(condition, message) {
  if (condition) {
    passed++;
    console.log('  \x1b[32m✓\x1b[0m ' + message);
  } else {
    failed++;
    failures.push(current + ': ' + message);
    console.log('  \x1b[31m✗ FAIL\x1b[0m ' + message);
  }
}
function skip(message) { console.log('  \x1b[90m- とばした: ' + message + '\x1b[0m'); }
function section(name) { console.log('\n' + name); }

function waitForServer() {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      http.get(ORIGIN + '/', (res) => { res.resume(); resolve(); })
        .on('error', () => {
          if (Date.now() - started > 10000) reject(new Error('サーバーが起動しない'));
          else setTimeout(tick, 100);
        });
    };
    tick();
  });
}

/** 何かした直後に、その要素が本来の場所からどれだけずれるかを 1 フレームずつ測る */
function measureJump(page, selector, act) {
  return page.evaluate(async ({ sel, code }) => {
    const before = document.querySelector(sel).getBoundingClientRect();
    new Function(code)();
    let worst = 0;
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      const el = document.querySelector(sel);
      if (!el) { worst = Infinity; break; }
      const now = el.getBoundingClientRect();
      worst = Math.max(worst, Math.abs(now.left - before.left), Math.abs(now.top - before.top));
    }
    return Math.round(worst);
  }, { sel: selector, code: act });
}

/** iPhone 16 Plus と同じ大きさ。入っている playwright が名前を知らなくても動くよう、自前で持つ */
function phoneDevice(devices) {
  return devices['iPhone 16 Plus'] || {
    ...(devices['iPhone 13'] || {}),
    viewport: { width: 430, height: 932 }, screen: { width: 430, height: 932 },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true
  };
}

async function testApp(browser, devices, app) {
  current = app.id;
  const URL = `${ORIGIN}/${app.id}/`;
  const errors = [];
  console.log(`\n\x1b[1m■ ${app.id}/ (${(app.config && app.config.name) || '?'})\x1b[0m`);

  section('スマホで開く');
  const context = await browser.newContext({ ...phoneDevice(devices) });
  const phone = await context.newPage();
  phone.on('pageerror', (e) => errors.push(e.message));
  phone.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await phone.goto(URL, { waitUntil: 'load' });
  ok(true, 'ページが開く');
  const fit = await phone.evaluate(() => ({
    wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    title: document.title.trim(),
    painted: document.body.innerText.trim().length + document.querySelectorAll('canvas, svg, img').length
  }));
  ok(fit.wide <= 1, 'スマホ幅で横スクロールが出ない');
  ok(fit.title.length > 0, `ページの名前 (title) がある (${fit.title})`);
  ok(fit.painted > 0, '画面に何か出ている (真っ白ではない)');
  const bar = await phone.evaluate(() => {
    const meta = (n) => (document.querySelector(`meta[name="${n}"]`) || {}).content || '';
    return {
      capable: meta('apple-mobile-web-app-capable'),
      style: meta('apple-mobile-web-app-status-bar-style'),
      cover: /viewport-fit=cover/.test(meta('viewport')),
      theme: meta('theme-color')
    };
  });
  ok(bar.capable === 'yes' && bar.style === 'black-translucent' && bar.cover,
    `ホーム画面から開くと帯の下まで描く指定がある (${JSON.stringify(bar)})`);
  ok(/^#[0-9a-f]{6}$/i.test(bar.theme), `帯の色 (theme-color) が決めてある (${bar.theme})`);

  section('共通の殻');
  const shell = await phone.evaluate(() => ({
    app: window.APP && window.APP.id,
    shell: typeof window.Shell === 'object' && typeof window.Shell.createStore === 'function',
    build: document.documentElement.dataset.build || '',
    manifest: (document.querySelector('link[rel="manifest"]') || {}).href || ''
  }));
  ok(shell.app === app.id, `名札 (app.config.js) の id がフォルダ名と同じ (${shell.app})`);
  ok(shell.shell, '殻 (shell.js) が読めている');
  ok(shell.build.length > 0, `版の番号が出ている (${shell.build})`);
  ok(!!shell.manifest, 'ホーム画面用の名札 (manifest.json) の指定がある');
  if (shell.manifest) {
    const man = await phone.evaluate((u) => fetch(u).then((r) => r.json()).catch(() => null), shell.manifest);
    ok(!!man && !!man.name && (man.icons || []).some((i) => i.sizes === '512x512'), 'manifest.json に名前と 512 のアイコンがある');
  }
  if (shell.shell) {
    const key = 'kakugawari:' + app.id;
    await phone.evaluate(() => { localStorage.setItem('kakugawari:__ほかのアプリ', '{"v":1,"keep":true}'); });
    const wrote = await phone.evaluate((k) => {
      const s = window.Shell.createStore({ app: window.APP.id });
      s.data.app.__probe = 123;
      s.flush();
      return !!localStorage.getItem(k);
    }, key);
    ok(wrote, `記録が ${key} に書かれる`);
    await phone.reload({ waitUntil: 'load' });
    const back = await phone.evaluate(() => ({
      mine: window.Shell.createStore({ app: window.APP.id }).data.app.__probe,
      other: JSON.parse(localStorage.getItem('kakugawari:__ほかのアプリ') || 'null')
    }));
    ok(back.mine === 123, '開き直しても記録が残る');
    ok(back.other && back.other.keep === true, 'ほかのアプリの記録には触らない');
    await phone.evaluate(() => {
      const s = window.Shell.createStore({ app: window.APP.id });
      delete s.data.app.__probe;
      s.flush();
      localStorage.removeItem('kakugawari:__ほかのアプリ');
    });
  }

  section('アプリごとの確認 (ui-check.js)');
  const uiTest = path.join(app.dir, 'ui-check.js');
  if (!fs.existsSync(uiTest)) {
    skip(`${app.id}/ui-check.js が無い。アプリの操作の確認をそこに書く`);
  } else {
    try {
      await phone.reload({ waitUntil: 'load' });
      await require(uiTest)(phone, { ok, skip, measureJump, URL });
    } catch (e) {
      ok(false, 'ui-check.js が途中で止まった: ' + e.message);
    }
  }
  await context.close();

  section('明るい画面と暗い画面');
  for (const scheme of ['light', 'dark']) {
    const themed = await browser.newContext({ ...phoneDevice(devices), colorScheme: scheme });
    const page = await themed.newPage();
    page.on('pageerror', (e) => errors.push(scheme + ': ' + e.message));
    await page.goto(URL, { waitUntil: 'load' });
    const colors = await page.evaluate(() => ({
      bg: getComputedStyle(document.body).backgroundColor,
      fg: getComputedStyle(document.body).color
    }));
    ok(colors.bg !== colors.fg, `${scheme}: 文字と背景の色が違う (${colors.bg} / ${colors.fg})`);
    await themed.close();
  }

  section('アイコン');
  const desk = await browser.newPage();
  await desk.goto(URL);
  const apple = await desk.evaluate(() => document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'));
  ok(!!apple, 'ホーム画面用のアイコン (apple-touch-icon) の指定がある');
  if (apple) {
    ok(apple.endsWith('.png'), `ホーム画面用アイコンが PNG (${apple})`);
    const res = await desk.request.get(URL + apple.replace('./', ''));
    ok(res.ok(), `${apple} が配信される`);
  }
  await desk.close();

  section('更新とオフライン');
  const swCtx = await browser.newContext();
  const swPage = await swCtx.newPage();
  await swPage.goto(URL, { waitUntil: 'load' });
  ok(await swPage.evaluate(() => navigator.serviceWorker.ready.then((r) => !!r.active).catch(() => false)),
    'サービスワーカーが動く');
  await swPage.waitForTimeout(800);
  const indexPath = path.join(app.dir, 'index.html');
  const original = fs.readFileSync(indexPath, 'utf8');
  const marker = original.match(/<title[^>]*>([^<]*)<\/title>/);
  try {
    fs.writeFileSync(indexPath, original.replace(marker[0], '<title>こうしんかくにん</title>'));
    await swPage.reload();
    await swPage.waitForTimeout(400);
    const title = await swPage.title();
    ok(title.trim() === 'こうしんかくにん', `直したものが 1 回のリロードで出る (${title.trim()})`);
  } finally {
    fs.writeFileSync(indexPath, original);
  }
  await swPage.reload();
  await swPage.waitForTimeout(500);
  await swCtx.setOffline(true);
  await swPage.reload().catch(() => {});
  await swPage.waitForTimeout(400);
  ok(await swPage.evaluate(() => document.title.length > 0 && document.body.children.length > 0).catch(() => false),
    'ネットにつながらなくても開ける');
  await swCtx.setOffline(false);
  await swCtx.close();

  section('エラー');
  ok(errors.length === 0, errors.length ? '画面のエラー: ' + errors.join(' / ') : 'JS エラーなし');
}

/** 共通エンジンの原本を本物のブラウザで確かめる (engines/check.html が中で試し、ここでは指の操作をする) */
async function testEngines(browser, devices) {
  current = '共通エンジン';
  console.log('\n\x1b[1m■ 共通エンジン (engines/check.html)\x1b[0m');
  const ctx = await browser.newContext({ ...phoneDevice(devices) });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(ORIGIN + '/engines/check.html', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__engineResults, null, { timeout: 30000 }).catch(() => {});
  const results = (await page.evaluate(() => window.__engineResults)) || [];
  ok(results.length > 0, '確かめのページが最後まで動く');
  let last = '';
  for (const r of results) {
    if (r.id !== last) { section(r.id); last = r.id; }
    ok(r.ok, r.msg);
  }

  section('yubi (本物の指)');
  const box = await page.locator('#stage').boundingBox();
  await page.touchscreen.tap(box.x + 60, box.y + 60);
  await page.waitForTimeout(150);
  // はじく: マウスで速く動かす (Pointer Events は指でもマウスでも同じ)
  await page.mouse.move(box.x + 50, box.y + 130);
  await page.mouse.down();
  for (let i = 1; i <= 4; i++) await page.mouse.move(box.x + 50 + i * 60, box.y + 130);
  await page.mouse.up();
  await page.waitForTimeout(100);
  // 長押し
  await page.mouse.move(box.x + 200, box.y + 60);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.up();
  const got = await page.evaluate(() => window.__yubiGot.slice());
  ok(got.includes('tap'), `タップが分かる (${got.join(', ')})`);
  ok(got.includes('swipe:right'), '右にはじいたのが分かる');
  ok(got.includes('long'), '長押しが分かる');
  // 外へ出ても離したことが分かる (setPointerCapture)
  await page.mouse.move(box.x + 100, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + 100, box.y + box.height + 200);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__yubiGot.slice());
  ok(after.length > got.length, '指が外へ出てから離しても、離したことが届く');
  const st = await page.locator('#stick').boundingBox();
  await page.mouse.move(st.x + st.width / 2, st.y + st.height / 2);
  await page.mouse.down();
  await page.mouse.move(st.x + st.width / 2, st.y + 2, { steps: 4 });
  await page.waitForTimeout(50);
  await page.mouse.up();
  const dirs = await page.evaluate(() => window.__stickDir.slice());
  ok(dirs.includes('up') && dirs[dirs.length - 1] === null, `十字キー: 上に倒して離すと戻る (${dirs.join(', ')})`);
  const bt = await page.locator('#btn').boundingBox();
  await page.mouse.move(bt.x + bt.width / 2, bt.y + bt.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(800);
  await page.mouse.up();
  const presses = await page.evaluate(() => window.__btnCount);
  ok(presses >= 3, `押しっぱなしでくり返す (${presses} 回)`);

  section('bamen (本物のタップで選ぶ)');
  await page.waitForTimeout(200);
  await page.locator('.bamen-choices button').nth(1).tap();
  const picked = await page.evaluate(() => Promise.race([window.__choice, new Promise((r) => setTimeout(() => r('とどかない'), 500))]));
  ok(picked === 1, `選択肢をタップすると番号が返る (${picked})`);

  section('エラー');
  ok(errors.length === 0, errors.length ? '画面のエラー: ' + errors.join(' / ') : 'JS エラーなし');
  await ctx.close();
}

async function testHome(browser, devices) {
  current = '一覧ページ';
  console.log('\n\x1b[1m■ 一覧ページ (いちばん上)\x1b[0m');
  const ctx = await browser.newContext({ ...phoneDevice(devices) });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(ORIGIN + '/', { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const apps = A.appsJson();
  const shown = await page.evaluate(() => [...document.querySelectorAll('#apps a')].map((a) => a.getAttribute('href')));
  ok(apps.every((a) => shown.includes(a.path)), `置き場のアプリが全部並ぶ (${shown.length} こ)`);
  ok(errors.length === 0, errors.length ? '画面のエラー: ' + errors.join(' / ') : 'JS エラーなし');
  await ctx.close();
}

async function run() {
  let chromium;
  let devices;
  try {
    ({ chromium, devices } = require('playwright'));
  } catch (e) {
    console.error('playwright が必要です:  npm i --no-save playwright && npx playwright install chromium');
    process.exit(1);
  }
  const all = A.listApps();
  const args = process.argv.slice(2).filter(Boolean);
  const engines = !args.length || args.includes('engines');
  const wanted = args.filter((w) => w !== 'engines');
  const apps = wanted.length ? all.filter((a) => wanted.includes(a.id)) : (args.length ? [] : all);
  const unknown = wanted.filter((w) => !all.some((a) => a.id === w));
  if (unknown.length) { console.error('そんなアプリは無い: ' + unknown.join(', ')); process.exit(2); }

  const server = spawn(process.execPath, [path.join(__dirname, 'serve.js'), String(PORT)], { stdio: 'ignore' });
  await waitForServer();
  const browser = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {});
  try {
    await testHome(browser, devices);
    if (engines) await testEngines(browser, devices);
    for (const app of apps) await testApp(browser, devices, app);
    if (!apps.length) skip('試すアプリが無い');
  } finally {
    await browser.close();
    server.kill();
  }
  console.log(`\n${passed} 件合格 / ${failed} 件失敗`);
  if (failures.length) console.log('落ちたもの:\n  ' + failures.join('\n  '));
  process.exit(failed ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
