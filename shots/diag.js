const pw = require('playwright'), { spawn } = require('child_process'), fs = require('fs'); fs.mkdirSync('out', { recursive: true });
const srv = spawn('node', ['tools/serve.js', '8123'], { stdio: 'ignore' });
(async () => { await new Promise((r) => setTimeout(r, 1000)); const b = await pw.webkit.launch();
  const st = (p) => p.evaluate(() => JSON.stringify({ m: __app.mode, ep: +__app.ep.toFixed(2), on: [...document.querySelectorAll('.s')].filter((e) => e.classList.contains('on') || getComputedStyle(e).visibility === 'visible').map((e) => { const c = getComputedStyle(e); return e.id + (e.classList.contains('on') ? '+' : '-') + c.opacity + c.visibility[0]; }).join(' ') }));
  for (const [n, via, still, scroll] of [['list', 0, 0, 0], ['list-scroll', 0, 0, 1], ['hangar', 1, 0, 0], ['hangar-still', 1, 1, 0], ['list-still', 0, 1, 0]]) {
    const p = await (await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); await p.goto('http://localhost:8123/shizuka/'); await p.waitForTimeout(600); let k = 0; const shot = async () => { console.log(n, k, await st(p)); await p.screenshot({ path: `out/${n}-${k++}.jpg`, type: 'jpeg' }); };
    const adv = async (ms) => { if (still) await p.evaluate((n) => { for (let i = 0; i < n; i++) __app.tick(1 / 120); }, ms * .12); await p.waitForTimeout(still ? 650 : ms); };
    if (still) await p.evaluate(() => { __app.still = true; }); await p.evaluate(() => { __app.sv.open = 3; });
    await p.tap('#bt'); await adv(700); if (scroll) await p.evaluate(() => { document.getElementById('list').scrollTop = 99; }); if (via) { await p.tap('#list .kb'); await adv(700); await p.tap('#hb'); await adv(700); }
    await p.locator('#rows button').nth(1).tap(); await adv(700); await shot(); await p.touchscreen.tap(215, 700); await adv(900); await shot();
    if (still) await p.evaluate(() => { for (let k = 0; k < 3000 && __app.mode === 'play'; k++) __app.tick(1 / 120, 0); }); else await p.waitForFunction(() => __app.mode === 'fail', null, { timeout: 40000 }); await adv(1600); await shot(); await p.close(); }
  await b.close(); srv.kill(); process.exit(0);
})().catch((e) => { console.log('STOP', e.stack); process.exit(1); });
