{
'use strict';
const $ = i => document.getElementById(i), K = Kifu;
/* 棋譜帳は殻の置き場 (kakugawari:kifulog) に。対局の途中で落ちても残るよう、1手ごとにその場で書き切る */
const box = Shell.createStore({ app: APP.id, defaults: { app: { games: [] } } }), games = () => box.data.app.games;
let full = false; // 記録を書けなかった (端末の置き場がいっぱい)
const putGames = a => { box.data.app.games = a; full = !box.flush(); };
const sec = t => t == null ? t : Math.round(t * 10) / 10;
const lean = ms => ms.map(({ from, to, t, pro, time, foul }) => ({ from, to, t, pro, time: sec(time), foul }));
let big = false, done = 0, mode = '', T = null, src = null, W = 0, H = 0, token = 0, moves = [], sel = -1, ver = -1, startedAt = new Date(), stream = null, corners = null, drag = -1, wake = null, gameId = 0, t0 = 0, curFrame = null, peak = []; // peak: 感想戦で手が戻っても、本譜を棋譜帳に残すため
const work = document.createElement('canvas'), wg = work.getContext('2d', { willReadFrequently: true });
const put = (i, m) => { if ($(i).textContent !== m) $(i).textContent = m; };
const say = (m, d = '', h = '') => { put('msg', m); put('hint', h); $('dot').className = d; $('stat').className = d; };
/* ── 音の合図: 準備できた・1手読んだ・困っている (画面を見ていなくても分かるように) ── */
let au = null, rang = '';
const soundOn = () => box.data.app.sound !== false;
function wakeSound() { try { au = au || new (window.AudioContext || window.webkitAudioContext)(); if (au.state !== 'running') au.resume().catch(() => {}); } catch { au = null; } }
function ring(k) {
  if (!au || !soundOn() || mode === 'file') return; const t = au.currentTime + .02;
  for (const [f, at, len, v] of { ready: [[784, 0, .35, .22], [1175, .16, .5, .22]], move: [[988, 0, .09, .12]], warn: [[392, 0, .22, .2], [330, .24, .34, .2]] }[k]) {
    const o = au.createOscillator(), g = au.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(v, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(au.destination); o.start(t + at); o.stop(t + at + len + .03);
  }
}
const soundLabel = () => { $('bSound').textContent = soundOn() ? '音 あり' : '音 なし'; $('bSound').setAttribute('aria-pressed', soundOn()); };
const screen_ = m => { document.body.classList.toggle('rec', m === 'rec'); document.body.classList.toggle('done', m === 'done'); if (m) scrollTo(0, 0); };

/* ── 映像 → 認識 ── */
function grab() { // 必要な所だけ切り出して輝度にする
  let [x, y, w, h] = T.region(W, H); const sx = src.vw / W;
  if (work.width !== w || work.height !== h) { work.width = w; work.height = h; }
  wg.drawImage(src.el, x * sx, y * sx, w * sx, h * sx, 0, 0, w, h);
  return K.toGray(wg.getImageData(0, 0, w, h).data, w, h, x, y);
}
function setup(el, vw, vh) { const k = Math.min(1, 2560 / vw); src = { el, vw, vh }; W = Math.round(vw * k); H = Math.round(vh * k); $('stage').style.aspectRatio = vw + '/' + vh; $('view').width = Math.min(1280, vw); $('view').height = Math.round($('view').width * vh / vw); }
function newGame() { since = {}; marks = []; rang = ''; seen = 0; warned = -99; done = 0; peak = []; T.reset(); T.manual = corners; ver = -1; moves = []; sel = -1; gameId = Date.now(); startedAt = new Date(); show(); }
function step(t) {
  curFrame = t; T.feed(grab(), t);
  if (T.phase === 'play' && T.tStart != null && ver < 0) { t0 = T.tStart; startedAt = new Date(); gameId = Date.now(); sel = -1; peak = []; }
  // 手で隠れているあいだの「何手も飛んだ読み」は仮のもの。落ちつくまで画面にも棋譜帳にも出さない (早指しで 4 秒たっても落ちつかなければ出す)
  const wild = lasting('wild', T.phase === 'play' && !!T.mask && Math.abs(T.hyps[0].n - T.fitMoves.length) > 1, 0), hold = wild && !lasting('wild', true, 4);
  if (T.version !== ver && T.phase !== 'search' && !hold) { ver = T.version; moves = T.moves(); if (moves.length > peak.length) { if (!T.mask) peak = moves.slice(); } else if (!T.mask && moves.length <= peak.length - 4) { const now = moves; moves = peak; keep(); moves = now; peak = now.slice(); gameId = Date.now(); } if (moves.some(m => !m.thumb)) { const p = photo(); for (const m of moves) if (!m.thumb) m.thumb = p; } if (sel >= moves.length) sel = -1; show(); keep(); }
  if (T.phase === 'end' || T.collapsed(t)) { moves = T.fitMoves; show(); keep(); done = moves.length; const old = moves; T.reset(); T.manual = corners; ver = -1; moves = old; }
  tell();
}
function photo() { const c = document.createElement('canvas'), [x, y, w, h] = T.region(W, H), s = src.vw / W; c.width = 320; c.height = Math.round(320 * h / w); c.getContext('2d').drawImage(src.el, x * s, y * s, w * s, h * s, 0, 0, c.width, c.height); try { return c.toDataURL('image/jpeg', .6); } catch { return ''; } }
/* いま何を待っているか・なぜ読めないかを、言葉 1 つと直しかた 1 つで出す */
let since = {}, marks = [], seen = 0, warned = -99; // since: その困りごとが、いつから続いているか (映像の時刻)
const lasting = (k, on, s) => { if (!on) { delete since[k]; return false; } if (since[k] == null) since[k] = curFrame; return curFrame - since[k] >= s; };
const KIGOU = ['▲', '△'], SIDE = ['先手', '後手'];
function why() { // [言葉, 色, 直しかた]
  const n = moves.length, f = T.found, live = mode !== 'file' && mode !== 'demo'; marks = [];
  if (full && n && mode !== 'demo') return ['棋譜帳がいっぱいで保存できません', 'warn', '古い棋譜を消してください'];
  if (T.phase === 'play' && T.version) done = 0;
  if (done) return [`終局しました（${done}手）`, 'wait', '駒を最初の形に並べると、次の対局を記録します'];
  if (T.phase === 'play') {
    const shake = T.loose > .1 && T.moving, odd = T.moving ? [] : T.odds();
    const lost = lasting('lost', T.lost, .6), off = lasting('off', T.off >= 12, 1.5), sway = lasting('sway', shake, 4), hand = lasting('hand', T.moving && !shake && !T.lost, 6), bad = lasting('odd', T.again && odd.length > 0, 2.5);
    if (lost) return ['盤を見失いました', 'warn', '盤の四隅まで入れると、続きから読みます'];
    if (off) return ['盤がよく見えません', 'warn', '手や物が、盤にかかっていませんか'];
    if (bad) { marks = odd.slice(0, 12).map(c => [c, 1]); return ['指した手が読み取れません', 'warn', '赤い印の駒を、マスのまん中に置き直してください']; }
    if (sway) return ['カメラがゆれています', 'warn', 'スマホを置くか、両手で持つと読めます'];
    if (hand) return ['盤の上に手があります', 'warn', '手をはなすと、指した手を読みます'];
    const next = T.moving && !shake && T.handT != null && curFrame - T.handT > .3 ? '動きを見ています…' : '';
    if (!n) return ['準備できました', 'ready', next || 'どうぞ指してください\n先に指した人が先手（▲）です'];
    return [`記録中　${n}手目まで`, 'rec', next || `次は ${KIGOU[n & 1]}${SIDE[n & 1]} の番です`];
  }
  if (!live) return [f ? '駒が最初の形に並ぶのを待っています' : '盤をさがしています', 'wait', ''];
  const dark = lasting('dark', !f && T.lum != null && T.lum < 20, 1), none = lasting('none', !f, 5);
  if (dark) return ['暗くて盤が見えません', 'warn', '明かりをつけてください'];
  if (!f) return none ? ['盤が見つかりません', 'warn', '四隅まで入っていますか。近すぎるときは、少しはなしてください'] : ['盤をさがしています', 'wait', '盤の四隅まで、画面に入れてください'];
  const g = f.start, k = g.miss.length + g.extra.length;
  if (g.ok || T.okAt != null) return ['そのまま、少し待ってください', 'wait', '盤と駒をたしかめています'];
  if (Math.hypot(f.quad[0][0] - f.quad[1][0], f.quad[0][1] - f.quad[1][1]) / 9 < 14) return ['盤が小さく写っています', 'warn', 'もう少し近づけてください'];
  if (k > 12 || !k || g.clear < .5) return ['盤が見えました。次は駒です', 'wait', '駒を最初の形に並べてください'];
  marks = [...g.miss.map(c => [c, 0]), ...g.extra.map(c => [c, 1])];
  return [`あと${k}マス、合っていません`, 'wait', g.miss.length ? '黄色の印のマスに駒を置いてください' : '赤い印のマスの駒をどけてください'];
}
function tell() {
  const [m, d, h] = why(); say(m, d, h);
  // 手で合わせる道具は、自動でうまくいかないときだけ出す
  const stuck = lasting('stuck', d === 'warn' || (T.phase === 'search' && !done && !(T.found && T.found.start.ok)), T.phase === 'search' ? (T.found ? 25 : 8) : 8);
  if (stuck) { $('bCorner').hidden = false; if ($('zoomBox').dataset.can) $('zoomBox').hidden = false; } else if (d === 'ready' || d === 'rec') { $('bCorner').hidden = true; $('zoomBox').hidden = true; }
  if (d !== rang) { if (d === 'ready') ring(d); else if (d === 'warn' && !(curFrame - warned < 15)) { warned = curFrame; ring(d); } rang = d; }
  const n = moves.length; if (n > seen && T.phase === 'play') { if (seen || n === 1) ring('move'); const e = $('now'); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } seen = n;
}
function paint() {
  const v = $('view'), g = v.getContext('2d'); if (!src) return; g.drawImage(src.el, 0, 0, v.width, v.height);
  const o = $('over'); if (o.width !== v.width || o.height !== v.height) { o.width = v.width; o.height = v.height; } const c = o.getContext('2d'), k = v.width / W; c.clearRect(0, 0, o.width, o.height);
  const q = editing ? corners : T.lost ? null : T.quad || (T.found && T.found.quad); if (!q) return;
  const M = K.homography([[0, 0], [9, 0], [9, 9], [0, 9]], q), P = (x, y) => { const p = K.proj(M, x, y); return [p[0] * k, p[1] * k]; }, u = Math.max(1, v.width / 640);
  const poly = a => { c.beginPath(); a.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...P(...p))); c.closePath(); };
  const m = T.phase === 'play' && moves[moves.length - 1]; if (m) { const r = T.hyps[0].rot, i = r ? 80 - m.to : m.to, x = i % 9, y = i / 9 | 0; poly([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]); c.fillStyle = 'rgba(255,90,67,.38)'; c.fill(); }
  if (!editing) for (const [i, red] of marks) { const x = i % 9, y = i / 9 | 0; poly([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]); c.fillStyle = red ? 'rgba(255,60,40,.5)' : 'rgba(255,205,70,.5)'; c.fill(); c.strokeStyle = red ? '#ff3c28' : '#ffcd46'; c.lineWidth = 2 * u; c.stroke(); }
  c.strokeStyle = T.phase === 'play' ? (moves.length ? '#ffd27a' : '#58d68d') : '#fff'; c.lineWidth = (T.phase === 'play' && !moves.length ? 5 : 2.5) * u; poly([[0, 0], [9, 0], [9, 9], [0, 9]]); c.stroke();
  // どちらが先手かは、最初の 1 手で決まる。決まったら盤の両わきに出す
  if (!editing && m) { const s = 1 / (Math.min(o.clientWidth / o.width, o.clientHeight / o.height) || 1), r = T.hyps[0].rot; c.font = `700 ${16 * s}px "Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const k of [0, 1]) { const low = (k === 0) !== !!r, a = P(4.5, low ? 9 : 0), z = P(4.5, 4.5), d = Math.hypot(a[0] - z[0], a[1] - z[1]) || 1, t = KIGOU[k] + SIDE[k], w = c.measureText(t).width + 18 * s, h = 27 * s; const x = Math.max(w / 2, Math.min(o.width - w / 2, a[0] + (a[0] - z[0]) / d * 24 * s)), y = Math.max(h / 2, Math.min(o.height - h / 2, a[1] + (a[1] - z[1]) / d * 24 * s)); c.fillStyle = k ? 'rgba(23,33,29,.88)' : 'rgba(181,44,25,.94)'; c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); else c.rect(x - w / 2, y - h / 2, w, h); c.fill(); c.fillStyle = '#fff'; c.fillText(t, x, y + s); } }
  if (editing) q.forEach(p => { c.beginPath(); c.arc(p[0] * k, p[1] * k, 13 * u, 0, 7); c.fillStyle = 'rgba(192,48,28,.55)'; c.fill(); c.stroke(); });
}

/* ── 3つの写しかた ── */
function begin(m) { end(false); mode = m; T = new K.Tracker(); corners = null; editing = false; newGame(); $('start').hidden = true; $('pick').hidden = true; $('run').hidden = false; screen_('rec'); $('zoomBox').hidden = true; delete $('zoomBox').dataset.can; $('prog').style.width = 0; $('bCorner').textContent = '四隅を手で合わせる'; $('bCorner').hidden = true; return ++token; }
function end(back = true) { token++; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; { const w = wake; wake = null; if (w) w.release().catch(() => {}); } $('awake').hidden = true; if (src && src.url) { src.el.pause(); URL.revokeObjectURL(src.url); src = { ...src, url: null }; } if (back) { if (moves.length) keep(); $('pick').hidden = false; $('run').hidden = true; editing = false; $('prog').style.width = 0; if (T && T.phase === 'play') T.setMoves(moves); screen_(moves.length ? 'done' : ''); if (!moves.length) $('start').hidden = false; const f = moves.findIndex(unsure); sel = f; show(); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* 映像の要素は画面に置いておく (iPhone では、置いていない映像が止まったり、絵を取り出せなかったりすることがある) */
function film() { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.className = 'film'; v.setAttribute('aria-hidden', 'true'); document.querySelectorAll('.film').forEach(x => x.remove()); $('stage').prepend(v); return v; }
const openCam = () => navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 }, frameRate: { ideal: 30 } } });
const camErr = e => e.name === 'NotFoundError' ? 'カメラが見つかりません。「動画から起こす」が使えます' : e.name === 'NotAllowedError' ? 'カメラが許可されていません。もう一度押して「許可」を選んでください' : e.name === 'NotReadableError' ? 'ほかのアプリがカメラを使っています。閉じてから、もう一度押してください' : 'この画面ではカメラを使えません。「動画から起こす」が使えます';
function zoomBar(tr) { const cap = tr.getCapabilities ? tr.getCapabilities() : {}, z = $('zoom'); $('zoomBox').hidden = true; delete $('zoomBox').dataset.can; if (!(cap.zoom && cap.zoom.max > cap.zoom.min)) return; $('zoomBox').dataset.can = 1; const old = z.dataset.v; z.min = cap.zoom.min; z.max = Math.min(cap.zoom.max, 8); z.step = .1; z.value = old || tr.getSettings().zoom || 1; const set = () => tr.applyConstraints({ advanced: [{ zoom: +z.value }] }).catch(() => {}); if (old) set(); z.oninput = () => { z.dataset.v = z.value; set(); }; }
async function camera() {
  wakeSound(); const tk = begin('cam'); say('カメラを準備しています', 'wait'); delete $('zoom').dataset.v;
  try { stream = await openCam(); }
  catch (e) { if (tk !== token) return; end(); $('start').hidden = false; say(camErr(e)); return; }
  if (tk !== token) { stream.getTracks().forEach(t => t.stop()); return; }
  const v = film(); v.srcObject = stream; await v.play().catch(() => {}); while (!v.videoWidth && tk === token) await sleep(50); if (tk !== token) return;
  setup(v, v.videoWidth, v.videoHeight);
  let tr = stream.getVideoTracks()[0], cut = false, tryAt = 0; zoomBar(tr); lockScreen();
  while (tk === token) {
    const a = performance.now(); if (v.videoWidth !== src.vw && v.videoWidth) { setup(v, v.videoWidth, v.videoHeight); if (T.phase === 'search') T.reset(); }
    // 電話・ほかのアプリ・画面ロックでカメラが止まったら、記録はそのままにして待ち、つながり直してから続きを読む
    // (止まっているあいだの黒い絵を読むと、駒がくずれた = 終局 とまちがえる)
    if (tr.readyState === 'ended' || tr.muted || v.paused || document.hidden) {
      if (!cut) { cut = true; say('カメラが止まっています', 'warn', 'この画面にもどると、続きから記録します'); }
      if (!document.hidden && a - tryAt > 2000) {
        tryAt = a;
        if (tr.readyState === 'ended') { try { const s = await openCam(); if (tk !== token) { s.getTracks().forEach(t => t.stop()); return; } stream = s; tr = s.getVideoTracks()[0]; v.srcObject = s; zoomBar(tr); } catch (e) { if (tk !== token) return; say('カメラが止まっています', 'warn', e.name === 'NotAllowedError' ? 'カメラを「許可」すると、続きから記録します' : 'ほかのアプリを閉じると、続きから記録します'); } }
        await Promise.race([v.play().catch(() => {}), sleep(1500)]);
      }
      await sleep(200); continue;
    }
    if (cut) { cut = false; wakeSound(); T.pause(); lockScreen(); await sleep(400); continue; }
    if (!editing) step(a / 1000); paint(); const c = performance.now() - a;
    await sleep(T.phase === 'search' ? Math.max(350, c) : Math.max(20, 150 - c));
  }
}
/* 画面を消さない。使えない・取り上げられたときは、設定のしかたを出す */
async function lockScreen() {
  const tk = token; let w = null; try { w = await navigator.wakeLock.request('screen'); } catch {}
  if (tk !== token || !(stream || (src && src.url))) { if (w) w.release().catch(() => {}); return; }
  if (w) { if (wake && wake !== w) wake.release().catch(() => {}); wake = w; w.addEventListener('release', () => { if (wake !== w) return; wake = null; if (!document.hidden && tk === token) setTimeout(() => { if (tk === token && !wake) lockScreen(); }, 1000); }); }
  $('awake').hidden = !!w || document.hidden;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('run').hidden && !wake) lockScreen(); });
async function video(f) {
  const tk = begin('file'), v = film(); v.preload = 'auto'; v.src = URL.createObjectURL(f); say('動画を開いています', 'wait');
  const ok = await new Promise(r => { v.onloadeddata = () => r(1); v.onerror = () => r(0); v.load(); setTimeout(() => r(v.readyState >= 2), 15000); });
  if (tk !== token) return; if (!ok || !v.videoWidth) { end(); $('start').hidden = false; say('この動画は開けませんでした。mp4かmovでためしてください'); return; }
  setup(v, v.videoWidth, v.videoHeight); src.url = v.src; lockScreen();
  await Promise.race([v.play().catch(() => {}), sleep(1500)]); v.pause(); if (tk !== token) return; // iPhone は一度動かさないと、送った先の絵が出ないことがある
  const go = t => new Promise(r => { let d = 0; const f = () => { if (!d) { d = 1; r(); } }; v.onseeked = f; v.currentTime = t; setTimeout(f, 1500); });
  let t = 0, last = 0;
  while (tk === token && t < v.duration) {
    if (editing) { paint(); await sleep(80); continue; }
    await go(t); if (tk !== token) return; step(t); const n = performance.now(); if (n - last > 120) { paint(); $('prog').style.width = t / v.duration * 100 + '%'; last = n; await sleep(0); }
    t += T.phase === 'search' ? .5 : T.done && !T.moving ? .4 : 1 / 6; // 動きがない間は大またに進む
  }
  if (tk === token) { const n = moves.length; end(); say(n ? `動画の最後まで読みました（${n}手）` : '初期配置から始まる対局を見つけられませんでした'); }
}
async function demo() {
  wakeSound(); const tk = begin('demo'), sim = new KifuSim.Sim({ w: 1280, h: 720, cell: 58, seed: 5, moves: KifuSim.DEMO(), think: [.7, 1.3], angle: -4, shade: .2 }), c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); setup(c, 1280, 720);
  for (let t = 0; tk === token && t < sim.dur; t += 1 / 6) { if (editing) { paint(); t -= 1 / 6; await sleep(80); continue; } const a = performance.now(); sim.draw(g, t); step(t); paint(); await sleep(Math.max(0, 85 - performance.now() + a)); }
  if (tk === token) { const n = moves.length; end(); say(`見本はここまでです（合成映像・${n}手）`); }
}

/* ── 四隅を手で合わせる ── */
let editing = false;
$('bCorner').onclick = () => {
  if (!src) return;
  if (!editing) { editing = true; const q = T.quad || (T.found && T.found.quad), s = Math.min(W, H) * .35; corners = (q || [[W / 2 - s, H / 2 - s], [W / 2 + s, H / 2 - s], [W / 2 + s, H / 2 + s], [W / 2 - s, H / 2 + s]]).map(p => p.slice()); $('bCorner').textContent = 'この位置で決める'; say('赤い丸を、盤の線の四隅へ', 'wait', '指で動かして、下の「この位置で決める」を押してください'); paint(); }
  else { editing = false; $('bCorner').textContent = '四隅を手で合わせる'; if (T.phase === 'play' && moves.length) { T.quad = corners; T.prev = null; T.done = false; T.good = 0; } else { T.reset(); T.manual = corners; ver = -1; } }
};
const toWork = e => { const r = $('over').getBoundingClientRect(), k = Math.min(r.width / W, r.height / H); return [(e.clientX - r.left - (r.width - W * k) / 2) / k, (e.clientY - r.top - (r.height - H * k) / 2) / k, k]; };
$('stage').addEventListener('pointerdown', e => { if (!editing) return; const [x, y] = toWork(e); let b = 1e9; corners.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < b) { b = d; drag = i; } }); $('stage').setPointerCapture(e.pointerId); e.preventDefault(); });
$('stage').addEventListener('pointermove', e => { if (!editing || drag < 0) return; const [x, y] = toWork(e); corners[drag] = [Math.max(0, Math.min(W, x)), Math.max(0, Math.min(H, y))]; paint(); });
for (const n of ['pointerup', 'pointercancel']) $('stage').addEventListener(n, () => drag = -1);
$('stage').addEventListener('touchmove', e => { if (editing) e.preventDefault(); }, { passive: false });

/* ── 表示 ── */
const posAt = n => { let p = K.startPos(); for (let i = 0; i < n; i++) p = K.apply(p, moves[i]); return p; };
const unsure = m => m.conf !== 100 && (m.foul || m.weak || (m.conf != null && m.conf < 2.5));
function show() {
  const n = sel >= 0 ? sel + 1 : moves.length, pos = posAt(n), m = moves[n - 1];
  const label = m ? K.moveLabel(posAt(n - 1), m, moves[n - 2]) : ''; $('last').textContent = label; $('now').textContent = label.replace('　', ''); $('game').hidden = !m;
  const rec = document.body.classList.contains('rec'); if (rec || !m) return;
  $('shot').hidden = !m.thumb; if (m.thumb) $('shot').src = m.thumb; $('two').classList.toggle('big', big || !m.thumb); $('bPrev').disabled = n <= 1; $('bFwd').disabled = n >= moves.length; const uq = moves.filter(unsure).length; $('bNext').hidden = !uq; $('bNext').textContent = `？の手へ（${uq}）`;
  draw(pos, m); let p = K.startPos(); const f = document.createDocumentFragment();
  moves.forEach((m, i) => { const li = document.createElement('li'), b = document.createElement('button'), a = document.createElement('i'), t = document.createElement('b'); a.textContent = i + 1; t.textContent = K.moveLabel(p, m, moves[i - 1]) + (unsure(m) ? '？' : ''); if (unsure(m)) b.classList.add('q'); if (i === n - 1) b.classList.add('on'); b.append(a, t); b.onclick = () => { sel = i; show(); $('two').scrollIntoView({ block: 'nearest' }); }; li.append(b); f.append(li); p = K.apply(p, m); });
  $('list').replaceChildren(f); const q = moves.filter(unsure).length; $('cnt').textContent = moves.length ? `${moves.length}手${q ? `・確認したい手 ${q}` : ''}` : 'まだありません'; $('out').hidden = !moves.length;
}
function draw(pos, last) {
  const c = $('board'), d = Math.min(3, devicePixelRatio || 1), w = Math.min(520, c.parentElement.clientWidth || 360), s = w / 10.2, h = s * 12.6; c.width = w * d; c.height = h * d; c.style.height = h + 'px';
  const g = c.getContext('2d'), css = getComputedStyle(document.documentElement), ink = getComputedStyle(document.body).color, F = '"Hiragino Mincho ProN","Noto Serif JP","Noto Serif CJK JP",serif'; g.scale(d, d); const x0 = s * .3, y0 = s * 1.55;
  const probe = document.createElement('i'); probe.style.color = 'var(--kaya)'; document.body.append(probe); const kaya = getComputedStyle(probe).color; probe.remove();
  g.fillStyle = kaya; g.fillRect(x0 - s * .15, y0 - s * .15, s * 9.3, s * 9.3); if (last) { g.fillStyle = 'rgba(192,48,28,.32)'; g.fillRect(x0 + last.to % 9 * s, y0 + (last.to / 9 | 0) * s, s, s); }
  g.strokeStyle = '#17211d'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 10; i++) { g.moveTo(x0 + i * s, y0); g.lineTo(x0 + i * s, y0 + 9 * s); g.moveTo(x0, y0 + i * s); g.lineTo(x0 + 9 * s, y0 + i * s); } g.stroke(); g.fillStyle = '#17211d'; for (const a of [3, 6]) for (const b of [3, 6]) { g.beginPath(); g.arc(x0 + a * s, y0 + b * s, s * .06, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 81; i++) { const v = pos.b[i]; if (!v) continue; const n = K.KANJI[Math.abs(v)]; g.save(); g.translate(x0 + (i % 9 + .5) * s, y0 + ((i / 9 | 0) + .5) * s); if (v < 0) g.rotate(Math.PI); g.fillStyle = Math.abs(v) > 8 ? '#a5200f' : '#17211d'; if (n.length > 1) { g.font = `700 ${s * .44}px ${F}`; g.fillText(n[0], 0, -s * .2); g.fillText(n[1], 0, s * .24); } else { g.font = `700 ${s * .76}px ${F}`; g.fillText(n, 0, s * .04); } g.restore(); }
  g.fillStyle = ink; g.font = `${Math.max(11, s * .34)}px ${F}`; for (let i = 0; i < 9; i++) { g.fillText('９８７６５４３２１'[i], x0 + (i + .5) * s, y0 - s * .42); g.fillText('一二三四五六七八九'[i], x0 + 9.5 * s, y0 + (i + .5) * s); }
  const hand = k => { const a = []; for (let t = 7; t; t--) if (pos.h[k][t]) a.push(K.KANJI[t] + (pos.h[k][t] > 1 ? pos.h[k][t] : '')); return (k ? '△ ' : '▲ ') + (a.join('　') || 'なし'); }; g.textAlign = 'left'; g.font = `600 ${Math.max(14, s * .46)}px ${F}`; g.fillText(hand(1), x0, s * .5); g.fillText(hand(0), x0, y0 + s * 10);
}

/* ── 手を直す ── */
let fi = -1;
function fix(i) {
  fi = i; const m = moves[i], p = posAt(i), L = x => K.moveLabel(p, x, moves[i - 1]); $('fT').textContent = `${i + 1}手目　${L(m)}`; $('fI').hidden = !m.thumb; if (m.thumb) $('fI').src = m.thumb;
  $('fN').textContent = m.foul ? `反則（${m.foul}）に見えます。写真と合っていますか？` : unsure(m) ? 'よく見えなかった手です。写真と合っていますか？' : 'ちがっていたら、正しい手を選んでください。';
  const alt = (m.alt || []).filter(x => K.legal(p).some(y => K.same(x, y))).slice(0, 3), sib = K.legal(p).filter(x => x.from === m.from && x.to === m.to && x.pro !== m.pro); for (const x of sib) if (!alt.some(y => K.same(x, y))) alt.unshift(x);
  const btn = (t, f, c) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; if (c) b.className = c; return b; };
  $('fA').replaceChildren(...(unsure(m) ? [btn('合っている', () => { m.conf = 100; $('dFix').close(); show(); keep(); }, 'main')] : []), ...alt.map(x => btn(L(x) + ' に直す', () => change(x))));
  const o = [new Option('ほかの手を選ぶ', '')]; const all = K.legal(p).sort((a, b) => a.to - b.to); all.forEach((x, k) => o.push(new Option(L(x) + (x.from >= 0 ? `（${K.sq(x.from)}から）` : ''), k))); $('fS').replaceChildren(...o); $('fS').onchange = e => { if (e.target.value !== '') change(all[+e.target.value]); }; $('fD').textContent = 'この手から消す'; $('dFix').showModal();
}
function change(x) {
  const i = fi, rest = moves.slice(i + 1), out = moves.slice(0, i); out.push({ ...x, time: moves[i].time, thumb: moves[i].thumb, conf: 100, foul: '' }); let p = posAt(i); p = K.apply(p, x); let cut = 0;
  for (const m of rest) { if (cut || !K.pseudo(p).some(y => K.same(y, m))) { cut++; continue; } out.push(m); p = K.apply(p, m); }
  if (cut && $('fN').dataset.k !== i + JSON.stringify(x)) { $('fN').dataset.k = i + JSON.stringify(x); $('fN').textContent = `この手に直すと、後ろの${cut}手が合わなくなり消えます。よければもう一度選んでください。`; $('fS').value = ''; return; }
  commit(out);
}
function commit(out) { moves = out; if (T && T.phase === 'play') { T.setMoves(out); moves = T.moves(); ver = T.version; } sel = Math.min(fi, moves.length - 1); $('dFix').close(); show(); keep(); }
$('fD').onclick = () => { if ($('fD').textContent !== '本当に消す') { $('fD').textContent = '本当に消す'; return; } commit(moves.slice(0, fi)); };
$('fC').onclick = () => $('dFix').close(); $('dFix').addEventListener('close', show);
const at = () => sel >= 0 ? sel : moves.length - 1, go = i => { sel = Math.max(0, Math.min(moves.length - 1, i)); show(); };
$('bPrev').onclick = () => go(at() - 1); $('bFwd').onclick = () => go(at() + 1); $('bBig').onclick = () => { big = !big; show(); }; $('bFix').onclick = () => fix(at());
$('bNext').onclick = () => { const a = at(); let i = moves.findIndex((m, k) => k > a && unsure(m)); if (i < 0) i = moves.findIndex(unsure); go(i); };

/* ── 保存 ── */
function keep() { if (!moves.length || mode === 'demo') return; const a = games().filter(g => g.id !== gameId); a.unshift({ id: gameId, at: +startedAt, t0: sec(t0), s: $('nS').value, g: $('nG').value, m: lean(moves) }); putGames(a.slice(0, 60)); }
const kif = () => K.toKIF(moves, { date: startedAt, t0, sente: $('nS').value.trim(), gote: $('nG').value.trim() });
$('nS').oninput = $('nG').oninput = () => keep();
const flash = (b, t) => { const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = t; setTimeout(() => b.textContent = o, 1600); };
$('bCopy').onclick = async e => { const s = kif(); try { await navigator.clipboard.writeText(s); flash(e.target, 'コピーしました'); } catch { const a = document.createElement('textarea'); a.value = s; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); flash(e.target, ok ? 'コピーしました' : 'コピーできません'); } };
$('bSave').onclick = async e => {
  const b = e.target, z = n => String(n).padStart(2, '0'), d = startedAt, name = `kifu_${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}.kif`, blob = new Blob([kif()], { type: 'text/plain;charset=utf-8' });
  try { const f = new File([blob], name, { type: 'text/plain' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { await navigator.share({ files: [f] }); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); } catch (x) { if (x.name !== 'AbortError') flash(b, '保存できませんでした'); }
};
$('bBook').onclick = () => { const a = games(), bk = $('bk'); bk.replaceChildren(); if (!a.length) bk.append(Object.assign(document.createElement('p'), { textContent: '記録した対局がここに残ります。' }));
  for (const g of a) { const r = document.createElement('div'); r.className = 'gm'; const o = document.createElement('button'), s = document.createElement('small'), x = document.createElement('button'); o.textContent = `${g.s || '先手'} 対 ${g.g || '後手'}`; s.textContent = `${new Date(g.at).toLocaleString('ja-JP', { dateStyle: 'medium', timeStyle: 'short' })}・${g.m.length}手`; o.append(s); x.textContent = '消す'; o.onclick = () => { if (!$('run').hidden) end(); T = null; mode = 'book'; gameId = g.id; startedAt = new Date(g.at); t0 = g.t0; $('nS').value = g.s; $('nG').value = g.g; moves = g.m.map(m => ({ ...m })); sel = -1; $('dBook').close(); screen_('done'); show(); say('棋譜帳から開きました'); }; x.onclick = () => { if (x.textContent !== '本当に消す') { x.textContent = '本当に消す'; return; } putGames(games().filter(y => y.id !== g.id)); r.remove(); }; r.append(o, x); bk.append(r); }
  $('dBook').showModal(); };
$('bkC').onclick = () => $('dBook').close();
$('bSound').onclick = () => { box.data.app.sound = !soundOn(); box.flush(); soundLabel(); wakeSound(); if (soundOn()) ring('move'); }; soundLabel();
$('bCam').onclick = camera; $('bFile').onclick = () => $('file').click(); $('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) video(f); }; $('bDemo').onclick = demo; $('bStop').onclick = () => { const n = moves.length; end(); say(n ? `記録を止めました（${n}手）` : '止めました'); };
$('ver').textContent = '版 ' + PWA.build;
new ResizeObserver(() => { if (!$('dFix').open) show(); }).observe($('board').parentElement);
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', show); show();
window.__app = { get T() { return T; }, get moves() { return moves; }, get stream() { return stream; }, get wake() { return wake; }, kif, video, end, step, setup, begin, games, paint, get marks() { return marks; } };
}
