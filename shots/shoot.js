// タイトルの映像を撮る: 島の絵を 1 コマずつ描いて JPEG にし、終わりの 1 秒を はじめの 1 秒の前へ重ねて 輪にする
const { pw, fs, sleep, S_, ctx, open } = require('./lib');
(async () => { S_.cur = 'old'; const T = 10, FPS = 30, X = 1, N = (T + X) * FPS;
  S_.patch = (s) => { const a = 'sin(time*.16)*.035'; if (s.split(a).length !== 2) throw new Error('目印'); return s.replace(a, 'sin((time-(window.__t0||0))*6.283185/10)*.014'); };
  const b = await pw.chromium.launch(), [I, n] = [+process.env.PART.split('-')[2] || 0, 1]; fs.mkdirSync('fr', { recursive: true });
  const c = await ctx(b, { deviceScaleFactor: 2 }), p = await open(c);
  await p.evaluate(() => { __app.scale = 1; step(4); }); const t = Date.now();
  for (let i = 0; i < N; i++) { const u = await p.evaluate((i) => { const A = __app; if (!i) window.__t0 = 0; A.sim(1 / 30); A.render(1 / 30); return document.getElementById('c').toDataURL('image/jpeg', .97); }, i); fs.writeFileSync(`fr/${String(i).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); if (i % 30 === 0) console.log('FR', i, Date.now() - t, await p.evaluate(() => [document.getElementById('c').width, document.getElementById('c').height].join())); }
  await c.close(); S_.patch = null; const w = await ctx(b, { viewport: { width: 1366, height: 1024 } }), q = await open(w); await q.evaluate(() => { step(4); __app.render(0); }); fs.writeFileSync('out/wide.png', Buffer.from((await q.evaluate(() => { __app.render(0); return document.getElementById('c').toDataURL('image/png'); })).split(',')[1], 'base64')); await b.close(); process.exit(0); })().catch((e) => { console.log('STOP', e.stack); process.exit(1); });
