const { chromium, webkit, devices } = require('playwright'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs');
fs.mkdirSync('out', { recursive: true });
const srv = spawn('node', ['tools/serve.js', '8123'], { stdio: 'ignore' }), U = 'http://localhost:8123/kifulog/', PART = process.env.PART;
const J = JSON.parse(fs.readFileSync('shots/clip.mp4.json'));
const dev = { ...(devices['iPhone 16 Plus'] || devices['iPhone 13']), viewport: { width: 430, height: 932 }, screen: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }; delete dev.defaultBrowserType;
const errs = [], wait = ms => new Promise(r => setTimeout(r, ms));
const fits = p => p.evaluate(ms => ({ n: __app.moves.length, ok: ms.filter((m, i) => __app.moves[i] && Kifu.same(m, __app.moves[i])).length, games: __app.games().map(g => [g.m.length, ms.filter((m, i) => g.m[i] && Kifu.same(m, g.m[i])).length]), msg: document.getElementById('msg').textContent, phase: __app.T && __app.T.phase }), J.ms);
(async () => {
  await wait(1500);
  const args = [];
  if (PART === 'camera') { execFileSync('ffmpeg', ['-v', 'error', '-i', 'shots/shake.mp4', '-r', '30', '-c:v', 'mjpeg', '-q:v', '3', '-pix_fmt', 'yuvj420p', '/tmp/cam.mjpeg']); args.push('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-video-capture=/tmp/cam.mjpeg'); }
  const wk = PART === 'webkit', b = await (wk ? webkit : chromium).launch({ args });
  const open = async (o = dev, safe = [59, 34, 0, 0]) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    if (!wk && safe) { const d = await c.newCDPSession(p); try { await d.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: safe[0], bottom: safe[1], left: safe[2], right: safe[3] } }); } catch (e) { console.log('safe area:', e.message); } }
    await p.goto(U, { waitUntil: 'networkidle' }); return p; };
  const shot = (p, n) => p.screenshot({ path: `out/${n}.png` });
  // 別に作った天井カメラ風の動画を、ページの中で i 秒目まで読む代わりに、見本で画面だけ出す
  const play = (p, to, flat) => p.evaluate(([to, flat]) => { const A = __app, S = KifuSim, sim = new S.Sim({ w: 1280, h: 720, cell: 58, seed: 5, moves: S.DEMO(), think: [.7, 1.3], angle: -4, shade: .2 }), c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); A.begin('test'); A.setup(c, 1280, 720); const T = []; for (let s = 0; s < Math.min(to, sim.dur); s += 1 / 6) { sim.draw(g, s); const a = performance.now(); A.step(s); T.push(performance.now() - a); } window.__paint = () => { const v = document.getElementById('view'); v.getContext('2d').drawImage(c, 0, 0, v.width, v.height); }; __paint(); T.sort((a, b) => a - b); return { n: A.moves.length, 中央: T[T.length >> 1], 最大: T[T.length - 1] }; }, [to, flat]);
  try {
    if (PART === 'phone' || wk) {
      const p = await open(); await shot(p, '01-start'); console.log('読む', await play(p, 34)); await shot(p, '02-rec'); await p.evaluate(() => { document.getElementById('awake').hidden = false; document.getElementById('zoomBox').hidden = false; }); await shot(p, '03-rec-note');
      await p.evaluate(() => { document.getElementById('awake').hidden = true; }); console.log('読む', await play(p, 999)); await p.tap('#bStop'); await wait(300); await shot(p, '04-done'); await p.screenshot({ path: 'out/05-done-full.png', fullPage: true });
      await p.evaluate(() => scrollTo(0, 420)); await wait(200); await shot(p, '06-done-scroll'); await p.evaluate(() => scrollTo(0, 0)); await p.tap('#bFix'); await wait(300); await shot(p, '07-fix'); await p.tap('#fC'); await p.tap('#bBook'); await wait(300); await shot(p, '08-book');
      if (!wk) { const r = await open(); const n = await r.evaluate(async () => { const S = KifuSim, ms = S.DEMO().slice(0, 12), sim = new S.Sim({ w: 1280, h: 720, cell: 50, seed: 7, moves: ms, think: [.7, 1.3], angle: 3, shade: .2 }); const a = document.createElement('canvas'), c = document.createElement('canvas'); a.width = c.width = 1280; a.height = c.height = 720; const ag = a.getContext('2d'), g = c.getContext('2d'), si = (s, f, p) => Math.sin(2 * Math.PI * f * s + p); window.__f = []; for (let s = 0; s < sim.dur; s += 1 / 6) { sim.draw(ag, s); g.save(); g.fillStyle = '#555'; g.fillRect(0, 0, 1280, 720); g.translate(640 + 11 * si(s, .27, .4) + 5 * si(s, .8, 1.8), 360 + 11 * si(s, .23, 2.1) + 5 * si(s, .9, .3)); g.rotate(.012 * si(s, .19, 1)); g.drawImage(a, -640, -360); g.restore(); __f.push(c.toDataURL('image/jpeg', .95)); } window.__s = JSON.stringify(Object.fromEntries(Object.entries(sim).filter(([k, v]) => typeof v !== 'function'))); return __f.length; });
        fs.mkdirSync('/tmp/fr'); for (let i = 0; i < n; i += 40) (await r.evaluate(i => __f.slice(i, i + 40), i)).forEach((d, k) => fs.writeFileSync(`/tmp/fr/${String(i + k).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'))); execFileSync('ffmpeg', ['-v', 'error', '-r', '6', '-i', '/tmp/fr/%04d.jpg', '-crf', '12', '-pix_fmt', 'yuv420p', 'out/sim-sway.mp4']); fs.writeFileSync('out/sim-sway.json', await r.evaluate(() => __s)); }
      if (!wk) { const cx = await b.newContext({ ...dev, serviceWorkers: 'block' }), old = await cx.newPage(); await old.route('**/kifulog/engine.js*', q => q.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('shots/old-engine.js', 'utf8').replace('function finish(b) {', 'function finish(b) { b.start.miss = []; b.start.extra = []; b.start.clear = 1;').replace('root.Kifu = {', 'Tracker.prototype.odds = () => []; root.Kifu = {') })); await old.goto(U, { waitUntil: 'networkidle' });
  const sway = await old.evaluate(async () => {
    const A = window.__app, S = window.KifuSim, ms = S.DEMO().slice(0, 12), sim = new S.Sim({ w: 1280, h: 720, cell: 50, seed: 7, moves: ms, think: [.7, 1.3], angle: 3, shade: .2 });
    const a = document.createElement('canvas'), c = document.createElement('canvas'); a.width = c.width = 1280; a.height = c.height = 720; const ag = a.getContext('2d'), g = c.getContext('2d'), si = (s, f, p) => Math.sin(2 * Math.PI * f * s + p);
    A.begin('test'); A.setup(c, 1280, 720); let side = '';
    for (let s = 0; s < sim.dur; s += 1 / 6) {
      sim.draw(ag, s); g.save(); g.fillStyle = '#555'; g.fillRect(0, 0, 1280, 720); g.translate(640 + 11 * si(s, .27, .4) + 5 * si(s, .8, 1.8), 360 + 11 * si(s, .23, 2.1) + 5 * si(s, .9, .3)); g.rotate(.012 * si(s, .19, 1)); g.drawImage(a, -640, -360); g.restore(); A.step(s);
      if (A.moves.length === 1 && !side) side = document.getElementById('hint').textContent;
    }
    A.paint(); return { ok: ms.filter((m, i) => A.moves[i] && Kifu.same(m, A.moves[i])).length, n: A.moves.length, all: ms.length, side };
  });
        console.log('前の版で、同じ揺れの確認', JSON.stringify(sway)); }
      { const r = await open(); const scene = (kind, W = 1280, H = 720, cell = 58) => r.evaluate(([kind, W, H, cell]) => { const A = __app, S = KifuSim, sim = new S.Sim({ w: W, h: H, cell, seed: 5, moves: S.DEMO(), think: [.7, 1.3], angle: -4, shade: .2 }), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); let s = 0; const run = (n, f) => { for (const e = s + n; s < e; s += 1 / 6) { f(); A.step(s); } A.paint(); }; const gray = v => () => { g.fillStyle = v; g.fillRect(0, 0, W, H); }, bd = () => sim.draw(g, 0); A.begin('test'); A.setup(c, W, H);
          if (kind === 'none') run(10, gray('#6b6257')); if (kind === 'dark') run(3, gray('#060606'));
          if (kind === 'miss') { bd(); A.T.found = Kifu.detect(Kifu.toGray(g.getImageData(0, 0, W, H).data, W, H)); run(3, () => { bd(); const Q = A.T.found.quad, h = Kifu.homography([[0, 0], [9, 0], [9, 9], [0, 9]], Q); for (const [x, y] of [[4, 6], [1, 8]]) { const a = Kifu.proj(h, x, y), b = Kifu.proj(h, x, 4), u = Kifu.proj(h, x + 1, y)[0] - a[0]; g.drawImage(c, b[0], b[1], u, u, a[0], a[1], u, u); } }); }
          if (kind === 'ready') run(2, bd); if (kind === 'lost') { let k = 0; while (A.moves.length < 3) { sim.draw(g, k); A.step(k); k += 1 / 6; } s = k; run(3, gray('#6b6257')); }
          if (kind === 'rec') { let k = 0; while (A.moves.length < 9) { sim.draw(g, k); A.step(k); k += 1 / 6; } A.paint(); }
          return [document.getElementById('msg').textContent, document.getElementById('hint').textContent]; }, [kind, W, H, cell]);
        for (const [n, ...a] of [['r1-none', 'none'], ['r2-dark', 'dark'], ['r3-miss', 'miss', 720, 1280, 64], ['r4-ready', 'ready', 720, 1280, 64], ['r5-rec-tate', 'rec', 720, 1280, 64], ['r6-rec-yoko', 'rec'], ['r7-lost', 'lost', 720, 1280, 64]]) { console.log(n, JSON.stringify(await scene(...a))); await wait(700); await shot(r, n); } }
      if (!wk) {
        const d = await open({ ...dev, colorScheme: 'dark' }); await shot(d, '09-dark-start'); await play(d, 34); await d.tap('#bStop'); await wait(300); await shot(d, '10-dark-done');
        const l = await open({ ...dev, viewport: { width: 932, height: 430 }, screen: { width: 932, height: 430 } }, [0, 21, 59, 59]); await shot(l, '11-land-start'); await play(l, 34); await l.evaluate(() => __app.paint()); await shot(l, '12-land-rec'); await l.tap('#bStop'); await wait(300); await shot(l, '13-land-done');
      }
    }
    if (PART === 'file' || wk) {
      const p = await open(); const t0 = Date.now(); await p.setInputFiles('#file', 'shots/clip.mp4'); let s; for (let i = 0; i < 300; i++) { await wait(1000); s = await fits(p); if (i === 25) await shot(p, 'file-mid'); if (!/記録中|さが|待って|確認|準備|開いて|終局|見え|手が|ゆれ|読み取れ|マス/.test(s.msg)) break; } console.log('動画ファイル', JSON.stringify(s), (Date.now() - t0) / 1000 + '秒'); await shot(p, 'file-end');
    }
    if (PART === 'camera') {
      const p = await open({ ...dev, permissions: ['camera'] }); const reqs = []; p.on('request', r => reqs.push(r.url())); await p.tap('#bCam'); let last = -1;
      for (let i = 0; i < 128; i++) { await wait(1000); const s = await fits(p); if (s.n !== last) { console.log(i + 1, JSON.stringify(s)); last = s.n; } if (i === 40) { await shot(p, 'cam-40'); console.log('画面を消さない', await p.evaluate(() => [!!__app.wake, document.getElementById('awake').hidden]), 'カメラ', await p.evaluate(() => JSON.stringify(__app.stream.getVideoTracks()[0].getSettings()))); } if (s.games[0] && i > 60 && /終局/.test(s.msg)) break; }
      await shot(p, 'cam-end'); console.log('記録中の通信', JSON.stringify(reqs));
      // カメラが止まる → 待つ → つながり直す
      const q = await open({ ...dev, permissions: ['camera'] }); await q.tap('#bCam'); for (let i = 0; i < 60; i++) { await wait(1000); if ((await fits(q)).n >= 3) break; }
      const before = await fits(q); await q.evaluate(() => { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); window.__hold = true; navigator.mediaDevices.getUserMedia = o => window.__hold ? Promise.reject(Object.assign(new Error(), { name: 'NotReadableError' })) : g(o); __app.stream.getTracks()[0].stop(); });
      await wait(15000); const mid = await fits(q); await shot(q, 'cam-cut'); await q.evaluate(() => { window.__hold = false; }); let re = 0; for (; re < 40; re++) { await wait(100); if (await q.evaluate(() => __app.stream.getTracks()[0].readyState === 'live')) break; } console.log('途切れる', JSON.stringify({ before, mid, after: await fits(q), つながるまで: re / 10 }));
      const ph = await q.evaluate(async () => { const t = __app.stream.getTracks()[0]; let m = true; Object.defineProperty(t, 'muted', { get: () => m }); await new Promise(r => setTimeout(r, 14000)); const a = [__app.T.phase, __app.moves.length, document.getElementById('msg').textContent]; m = false; await new Promise(r => setTimeout(r, 1500)); return [a, [__app.T.phase, __app.moves.length, document.getElementById('msg').textContent]]; }); console.log('一時停止', JSON.stringify(ph));
      const w = await open({ ...dev, permissions: ['camera'] }); await w.evaluate(() => { window.__w = []; const mk = () => { const o = new EventTarget(); o.release = async () => { __w.push('はなす'); o.dispatchEvent(new Event('release')); }; window.__o = o; __w.push('頼む'); return o; }; Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => mk() } }); }); await w.tap('#bCam'); await wait(4000); const w1 = await w.evaluate(() => [[...__w], document.getElementById('awake').hidden]); await w.evaluate(() => __o.release()); await wait(1600); const w2 = await w.evaluate(() => [...__w]); await w.tap('#bStop'); await wait(1600); console.log('消さない仕組み', JSON.stringify([w1, w2, await w.evaluate(() => [...__w, !!__app.wake])]));
      const n = await open(dev); await n.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error(), { name: 'NotAllowedError' })); }); await n.tap('#bCam'); await wait(500); console.log('許可なし', (await fits(n)).msg); await shot(n, 'cam-deny');
    }
  } catch (e) { console.log('FAIL', e.stack); process.exitCode = 1; }
  console.log('errors', JSON.stringify(errs)); await b.close(); srv.kill();
})();
