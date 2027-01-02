// アイコンの見本。ゲームの中のキャラと景色を、そのままゲームの絵の仕組みで大きく描く
const pw = require('playwright'), { spawn } = require('child_process'), fs = require('fs'); fs.mkdirSync('out', { recursive: true });
const f = 'abaretabi/app.js', raw = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, raw.replace('window.__app={', 'window.__ev=s=>eval(s);window.__app={'));
const srv = spawn('node', ['tools/serve.js', '8123'], { stdio: 'ignore' });
(async () => { let code = 0; await new Promise((r) => setTimeout(r, 1000)); const b = await pw.chromium.launch(), p = await (await b.newContext({ viewport: { width: 430, height: 932 }, serviceWorkers: 'block' })).newPage(); p.setDefaultTimeout(90000); p.on('pageerror', (e) => console.log('ERR', e.message));
  try { await p.goto('http://localhost:8123/abaretabi/'); await p.waitForFunction(() => window.__app && __app.ready); await p.evaluate(() => { __app.still = true; });
    await p.evaluate((s) => window.__ev(s), fs.readFileSync('shots/icon-in.js', 'utf8'));
    for (const n of await p.evaluate(() => Object.keys(window.__icons))) { const u = await p.evaluate((n) => window.__icons[n](), n); fs.writeFileSync('out/' + n + '.png', Buffer.from(u.split(',')[1], 'base64')); console.log(n); }
  } catch (e) { console.log('STOP', e.stack); code = 1; } await b.close(); srv.kill(); fs.writeFileSync(f, raw); process.exit(code); })();
