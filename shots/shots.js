// chromium と webkit で、公開用に組んだ物 (_site) を開いて ui-check を流し、節目の絵をとる
const { execFileSync, spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const pw = require('playwright');
process.env.TSUYOURA_MS = '3000';
fs.mkdirSync(root + '/out', { recursive: true });
execFileSync('node', ['tools/build-site.js', '_site', 'shots'], { cwd: root });
const lines = [];
const log = (s) => { console.log(s); lines.push(s); fs.writeFileSync(root + '/out/log.txt', lines.join('\n') + '\n'); };
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8124', '-d', root + '/_site'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1500));
  let bad = 0;
  await Promise.all(['chromium', 'webkit'].map(async (name) => {
    const b = await pw[name].launch();
    log(name + ' ' + b.version());
    try {
      const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => { bad++; log(name + ' ERROR ' + e.message); });
      page.on('console', (m) => { if (m.type() === 'error') { bad++; log(name + ' CONSOLE ' + m.text()); } });
      page.on('requestfailed', (r) => log(name + ' FAILED ' + r.url() + ' ' + r.failure().errorText));
      const URL = 'http://localhost:8124/tsuyoura-test/';
      const shot = (n, o) => page.screenshot({ path: `${root}/out/${name}-${n}.png`, ...o });
      await page.goto(URL); await shot('0-yomikomi');
      await page.waitForFunction(() => /あなたの番/.test(document.getElementById('msg').textContent), null, { timeout: 60000 });
      await shot('1-hajime', { fullPage: true });
      log(name + ' fits ' + JSON.stringify(await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, h: innerHeight }))));
      await page.locator('[data-sq="7g"]').tap(); await shot('2-erabu');
      await page.reload();
      const orig = page.locator('#new');
      let n = 0;
      const t = { ok: (c, m) => { if (!c) bad++; log(name + (c ? ' OK ' : ' NG ') + m); }, skip: (m) => log(m) };
      const timer = setInterval(() => shot('3-taikyoku-' + String(++n).padStart(2, '0')).catch(() => {}), 25000);
      try { await require(root + '/tsuyoura-test/ui-check.js')(page, t); } finally { clearInterval(timer); }
      await shot('9-owari', { fullPage: true });
      // もう一度: まった・途中で再読み込み・2 回目の対局
      await page.locator('[data-sq="2g"]').tap(); await page.locator('[data-sq="2f"]').tap();
      await page.waitForFunction(() => moves.length === 2 && !busy, null, { timeout: 20000 });
      await page.locator('#undo').tap();
      t.ok(await page.evaluate(() => moves.length === 0), 'まったで 2 手もどる');
      await page.locator('[data-sq="7g"]').tap(); await page.locator('[data-sq="7f"]').tap();
      await page.waitForTimeout(500); await page.reload();
      await page.waitForFunction(() => /あなたの番/.test(document.getElementById('msg').textContent), null, { timeout: 60000 });
      t.ok(true, '考えている途中で再読み込みしても、また始められる');
    } catch (e) { bad++; log(name + ' STOP ' + e.message); }
    await b.close();
  }));
  srv.kill(); log('bad ' + bad); process.exit(bad ? 1 : 0);
})();
