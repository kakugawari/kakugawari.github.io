/*
 * KIFULOG の操作の確認。node tools/browser-check.js kifulog で流れる。
 * 盤の映像は、中に入っている見本 (合成映像) を、待たずに続けて読ませる。
 */
module.exports = async function (page, t) {
  const KEY = 'kakugawari:kifulog';
  await page.waitForFunction(() => window.__app);

  // 画面の上と下のはしの色
  const edge = await page.evaluate(() => ({
    band: getComputedStyle(document.body, '::before').backgroundColor,
    top: getComputedStyle(document.getElementById('top')).backgroundColor,
    theme: document.querySelector('meta[name=theme-color]').content
  }));
  t.ok(edge.band === edge.top && edge.theme === '#17211d', `上の帯の色が、画面のいちばん上と同じ (${edge.band} / ${edge.theme})`);

  // ロゴはどの画面でも同じ物 (O が赤い二重丸)。記録中かどうかは、下の帯の色と言葉で分かる
  const logo = await page.evaluate(() => {
    const bar = (c) => { const m = document.getElementById('stat'), o = m.className; document.body.classList.add('rec'); m.className = c; const v = getComputedStyle(m).backgroundColor; m.className = o; document.body.classList.remove('rec'); return v; };
    return { use: [...document.querySelectorAll('.logo')].map((l) => l.innerHTML), red: document.querySelectorAll('#logo circle').length, wait: bar('wait'), rec: bar('rec') };
  });
  t.ok(logo.use.length === 2 && logo.use.every((h) => /href="#logo"/.test(h)) && logo.red === 2, 'どの画面のロゴも同じ (O が赤い二重丸)');
  t.ok(logo.wait !== logo.rec, `待っているときと記録中で、帯の色がちがう (${logo.wait} / ${logo.rec})`);

  // 始める前に、置き方・並べ方・先手後手が絵と言葉で出ている
  const guide = await page.evaluate(() => [...document.querySelectorAll('#start li')].map((l) => [!!l.querySelector('svg'), l.textContent.trim(), l.getBoundingClientRect().bottom]));
  const camB = await page.evaluate(() => document.getElementById('bCam').getBoundingClientRect().bottom);
  t.ok(guide.length === 4 && guide.slice(0, 3).every((g) => g[0]) && /縦でも横でも/.test(guide[0][1]) && /最初の形/.test(guide[1][1]) && /先に指した人が先手/.test(guide[2][1]), '始める前に、置き方・並べ方・先手後手の決まり方が絵 3 つで出る');
  t.ok(camB <= page.viewportSize().height, `「カメラで記録する」が、送らなくても見える (${Math.round(camB)} / ${page.viewportSize().height})`);

  // 読めないあいだは、理由と直し方を出す。四隅合わせは、自動で見つからないときだけ
  const why = await page.evaluate(() => {
    const A = window.__app, $ = (i) => document.getElementById(i), S = window.KifuSim, c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); let s = 0;
    const sim = new S.Sim({ w: 1280, h: 720, cell: 58, seed: 5, moves: S.DEMO(), think: [.7, 1.3], angle: 0, shade: .2 });
    const run = (sec, f) => { for (const e = s + sec; s < e; s += 1 / 3) { f(); A.step(s); A.paint(); } const b = $('bCorner').hidden; return { msg: $('msg').textContent, hint: $('hint').textContent, cls: $('stat').className, corner: !b, marks: A.marks.length, phase: A.T.phase }; };
    const fill = (v) => () => { g.fillStyle = v; g.fillRect(0, 0, 1280, 720); }, board = () => sim.draw(g, 0);
    A.begin('test'); A.setup(c, 1280, 720); const o = {};
    o.first = run(1, fill('#777')); o.none = run(9, fill('#777')); o.dark = run(3, fill('#050505'));
    const miss = () => { board(); const Q = A.T.found && A.T.found.quad; if (!Q) return; const H = Kifu.homography([[0, 0], [9, 0], [9, 9], [0, 9]], Q), a = Kifu.proj(H, 4, 6), b = Kifu.proj(H, 4, 4), u = Kifu.proj(H, 5, 6)[0] - a[0]; g.drawImage(c, b[0], b[1], u, u, a[0], a[1], u, u); };
    board(); A.T.found = Kifu.detect(Kifu.toGray(g.getImageData(0, 0, 1280, 720).data, 1280, 720)); o.miss = run(2, miss);
    o.ready = run(2, board);
    o.lost = run(4, fill('#777')); o.back = run(3, board);
    A.end(); return o;
  });
  t.ok(why.first.msg === '盤をさがしています' && !why.first.corner && why.none.msg === '盤が見つかりません' && why.none.hint && why.none.corner, `盤が見つからないと、直し方と「四隅を手で合わせる」が出る (${why.none.msg}／${why.none.hint})`);
  t.ok(/暗くて/.test(why.dark.msg), `暗いと、そう言う (${why.dark.msg}／${why.dark.hint})`);
  t.ok(/^あと1マス/.test(why.miss.msg) && why.miss.marks === 1, `駒が足りないと、数とマスの印が出る (${why.miss.msg}／${why.miss.hint})`);
  t.ok(why.ready.cls === 'ready' && /準備できました/.test(why.ready.msg) && /先手/.test(why.ready.hint) && !why.ready.corner, `そろうと、緑の合図になり、四隅のボタンは消える (${why.ready.msg}／${why.ready.hint})`);
  t.ok(why.lost.cls === 'warn' && /見失いました/.test(why.lost.msg) && why.back.cls === 'ready', `盤が画面から出ると知らせ、もどすと続きになる (${why.lost.msg} → ${why.back.msg})`);

  // 手で持ったくらいの揺れでも読む (2027-01-02 までの版は、1 手も読まなかった)
  const sway = await page.evaluate(async () => {
    const A = window.__app, S = window.KifuSim, ms = S.DEMO().slice(0, 12), sim = new S.Sim({ w: 1280, h: 720, cell: 50, seed: 7, moves: ms, think: [.7, 1.3], angle: 3, shade: .2 });
    const a = document.createElement('canvas'), c = document.createElement('canvas'); a.width = c.width = 1280; a.height = c.height = 720; const ag = a.getContext('2d'), g = c.getContext('2d'), si = (s, f, p) => Math.sin(2 * Math.PI * f * s + p);
    A.begin('test'); A.setup(c, 1280, 720); let side = '';
    for (let s = 0; s < sim.dur; s += 1 / 6) {
      sim.draw(ag, s); g.save(); g.fillStyle = '#555'; g.fillRect(0, 0, 1280, 720); g.translate(640 + 11 * si(s, .27, .4) + 5 * si(s, .8, 1.8), 360 + 11 * si(s, .23, 2.1) + 5 * si(s, .9, .3)); g.rotate(.012 * si(s, .19, 1)); g.drawImage(a, -640, -360); g.restore(); A.step(s);
      if (A.moves.length === 1 && !side) side = document.getElementById('hint').textContent;
    }
    A.paint(); return { ok: ms.filter((m, i) => A.moves[i] && Kifu.same(m, A.moves[i])).length, n: A.moves.length, all: ms.length, side };
  });
  t.ok(sway.ok === sway.all && sway.n === sway.all, `手で持ったくらい揺れていても読む (${sway.ok}/${sway.all}手)`);
  t.ok(/次は △後手/.test(sway.side), `1 手指すと、次がどちらの番か出る (${sway.side})`);
  await page.evaluate(() => { window.__app.end(); window.__app.games().length = 0; });
  await page.reload({ waitUntil: 'load' });

  // 音の合図は止められて、次に開いても覚えている
  await page.evaluate(() => { window.__app.begin('test'); }); await page.locator('#bSound').tap();
  const snd = await page.evaluate(() => [document.getElementById('bSound').textContent, JSON.parse(localStorage.getItem('kakugawari:kifulog')).app.sound]);
  t.ok(snd[0] === '音 なし' && snd[1] === false, `音の合図を止められて、覚えている (${snd[0]})`);
  await page.evaluate((k) => localStorage.removeItem(k), KEY); await page.reload({ waitUntil: 'load' });

  // 見本の対局を最後まで読む
  const read = await page.evaluate(async () => {
    const A = window.__app, S = window.KifuSim, ms = S.DEMO();
    const sim = new S.Sim({ w: 1280, h: 720, cell: 58, seed: 5, moves: ms, think: [.7, 1.3], angle: -4, shade: .2 });
    const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d');
    A.begin('test'); A.setup(c, 1280, 720);
    const live = [];
    for (let s = 0; s < sim.dur; s += 1 / 6) { sim.draw(g, s); A.step(s); if (A.moves.length === 5 && !live.length) live.push(JSON.parse(localStorage.getItem('kakugawari:kifulog')).app.games[0].m.length); }
    const T = document.getElementById('top').getBoundingClientRect(), R = document.getElementById('run').getBoundingClientRect();
    return { ok: ms.filter((m, i) => A.moves[i] && Kifu.same(m, A.moves[i])).length, n: A.moves.length, all: ms.length, live, now: document.getElementById('now').textContent, msg: document.getElementById('msg').textContent, top: T.top, bottom: T.bottom, run: R.bottom, h: innerHeight, bg: getComputedStyle(document.documentElement).backgroundColor };
  });
  t.ok(read.ok === read.all && read.n === read.all, `見本の対局を、1手も違えずに棋譜にする (${read.ok}/${read.all}手)`);
  t.ok(read.live[0] === 5, `対局の途中でも、1手ごとに棋譜帳へ書かれている (5手目で ${read.live[0]}手)`);
  t.ok(/記録中/.test(read.msg) && read.now.length > 2, `記録中の画面に、いまの手が大きく出る (${read.now})`);
  t.ok(read.top === 0 && Math.abs(read.bottom - read.h) <= 1 && read.run <= read.h + 1, `記録中の画面が、上から下までちょうど入る (${read.top}〜${read.bottom} / ${read.h})`);
  t.ok(read.bg === 'rgb(23, 33, 29)', `記録中は、いちばん下の地の色も盤のまわりと同じ (${read.bg})`);

  // 終局 → 棋譜が主役の画面
  await page.locator('#bStop').tap();
  const done = await page.evaluate(() => ({ done: document.body.classList.contains('done'), n: document.querySelectorAll('#list li').length, stage: getComputedStyle(document.getElementById('stage')).display }));
  t.ok(done.done && done.n === read.all && done.stage === 'none', `止めると、棋譜が主役の画面になる (${done.n}手)`);

  // 手を直す → 棋譜帳に残る
  await page.locator('#nS').fill('せんて');
  await page.locator('#list li:last-child button').tap();
  await page.locator('#bFix').tap();
  const opt = await page.evaluate(() => document.getElementById('fS').options.length);
  t.ok(opt > 10, `「この手を直す」で、行ける手が選べる (${opt - 1}手)`);
  await page.locator('#fD').tap(); await page.locator('#fD').tap();
  await page.reload({ waitUntil: 'load' });
  await page.locator('#bBook').tap();
  const book = await page.evaluate(() => ({ row: document.querySelector('.gm button').textContent, ver: document.getElementById('ver').textContent }));
  t.ok(/せんて 対 後手/.test(book.row) && book.row.includes(`${read.all - 1}手`), `開き直しても、直した棋譜が棋譜帳に残る (${book.row})`);
  t.ok(/^版 \S+/.test(book.ver), `棋譜帳の下に版の番号が出る (${book.ver})`);
  await page.locator('.gm button').first().tap();
  const kif = await page.evaluate(() => window.__app.kif());
  t.ok(/先手：せんて/.test(kif) && /\n {3}1 ７六歩\(77\)/.test(kif), '棋譜帳から開いて、KIF にできる');

  // 記録が書けないときは、だまって失わず、画面に出す
  const over = await page.evaluate(() => {
    const p = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('いっぱい'); };
    const A = window.__app, c = document.createElement('canvas'), S = window.KifuSim, sim = new S.Sim({ w: 640, h: 360, cell: 29, seed: 5, moves: S.DEMO().slice(0, 1), think: [.7, 1.3] });
    c.width = 1280; c.height = 720; const g = c.getContext('2d'), big = document.createElement('canvas'); big.width = 640; big.height = 360; const bg = big.getContext('2d');
    A.begin('test'); A.setup(c, 1280, 720);
    for (let s = 0; s < sim.dur; s += 1 / 6) { sim.draw(bg, s); g.drawImage(big, 0, 0, 1280, 720); A.step(s); }
    const msg = document.getElementById('msg').textContent; Storage.prototype.setItem = p; A.end(); return { msg, n: A.moves.length };
  });
  t.ok(over.n === 1 && /保存できません/.test(over.msg), `保存できないときは、画面で知らせる (${over.msg})`);

  await page.evaluate((k) => localStorage.removeItem(k), KEY);
};
