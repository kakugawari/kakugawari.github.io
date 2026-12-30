const { webkit } = require('playwright'), { spawn } = require('child_process');
const srv = spawn('node', ['tools/serve.js', '8123']);
(async () => { await new Promise((r) => setTimeout(r, 1500));
  const b = await webkit.launch(), c = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }), p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://localhost:8123/osuberiyashiki/'); await p.tap('#ov [data-s="0"]'); await p.waitForFunction(() => __T.mode === 'play');
  await p.tap('#pad [data-k="A"]'); console.log('webkit 本物のタップのあと', await p.evaluate(() => JSON.stringify(__T.K)));
  console.log('webkit', await p.evaluate(async () => {
    const q = (k) => document.querySelector(`#pad [data-k="${k}"]`), cen = (k) => { const r = q(k).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const mk = (id, el, k) => new Touch({ identifier: id, target: el, clientX: cen(k)[0], clientY: cen(k)[1] });
    const send = (n, el, ts) => { const e = new TouchEvent(n, { touches: ts, targetTouches: ts, changedTouches: ts, bubbles: true, cancelable: true }); el.dispatchEvent(e); return Object.values(__T.K).join('') + (e.defaultPrevented ? 'p' : ''); };
    const L = q('L'); return [send('touchstart', L, [mk(1, L, 'L')]), send('touchmove', L, [mk(1, L, 'R')]), send('touchmove', L, [mk(1, L, 'L')]), send('touchend', L, [])].join(' ');
  }).catch((e) => e.message));
  await p.tap('#menu'); console.log('メニューのタップ', await p.evaluate(() => __T.mode)); await b.close(); srv.kill(); process.exit(0); })();
