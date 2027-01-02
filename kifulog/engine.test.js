/* 将棋の決まり・KIF・見本の対局が、画面なしで正しく動くか */
const test = require('node:test');
const assert = require('node:assert');
const K = require('./engine.js');
globalThis.Kifu = K;
require('./sim.js');
const S = globalThis.KifuSim;

test('初期局面の行ける手は 30 手', () => { assert.equal(K.legal(K.startPos()).length, 30); });

test('初期局面から 3 手先までの局面の数が合う (30 / 900 / 25470)', () => {
  const perft = (p, d) => d ? K.legal(p).reduce((s, m) => s + perft(K.apply(p, m), d - 1), 0) : 1;
  assert.equal(perft(K.startPos(), 1), 30);
  assert.equal(perft(K.startPos(), 2), 900);
  assert.equal(perft(K.startPos(), 3), 25470);
});

test('二歩は反則の印が付く', () => {
  const p = K.startPos(); p.h[0][1] = 1;
  assert.equal(K.foul(p, { from: -1, to: 4 * 9 + 4, t: 1, pro: false }), '二歩');
});

test('KIF に、指し手・時間・成り・打ちが書かれる', () => {
  const ms = S.DEMO().map((m, i) => ({ ...m, time: 10 + i * 65 }));
  const L = K.toKIF(ms, { date: new Date(2026, 11, 27, 9, 5), t0: 10, sente: 'あ', gote: 'い' }).split('\r\n');
  assert.ok(L.includes('開始日時：2026/12/27 09:05') && L.includes('先手：あ') && L.includes('後手：い'));
  assert.match(L[6], /^ {3}1 ７六歩\(77\) {3}\( 0:00\/00:00:00\)$/);
  assert.match(L[7], /^ {3}2 ３四歩\(33\) {3}\( 1:05\/00:01:05\)$/);
  assert.ok(L.some((x) => /角成\(22\)/.test(x)) && L.some((x) => /歩打/.test(x)));
  assert.equal(L.filter((x) => /^ *\d+ /.test(x)).length, 29);
});

test('カメラが途切れても (pause)、読んだ手と局面は消えない', () => {
  const T = new K.Tracker(); T.phase = 'play'; T.hyps = [{ pos: K.startPos(), last: null, n: 0, rot: 0, hist: 0, total: 0, cost: 0 }];
  T.setMoves(S.DEMO().slice(0, 5)); T.badSince = 3; T.lastT = 9;
  T.pause();
  assert.equal(T.moves().length, 5);
  assert.equal(T.badSince, null, '止まっていた時間を「駒がくずれた」と数えない');
  assert.equal(T.collapsed(9999), false);
});

test('指しはじめてから写しても、4 手以内なら始められる (どちら側から見ても)', () => {
  const diff = (n, rot) => { let p = K.startPos(); const a = p.b.map(v => +!!v); for (const m of S.DEMO().slice(0, n)) p = K.apply(p, m); const miss = [], extra = []; p.b.forEach((v, i) => { const c = rot ? 80 - i : i; if (!!v !== !!a[i]) (v ? extra : miss).push(c); }); return [miss, extra]; };
  for (const n of [1, 2, 3, 4]) for (const rot of [0, 1]) assert.equal(K.reachable(...diff(n, rot)), true, `${n}手`);
  assert.equal(K.reachable([], []), false);
  assert.equal(K.reachable([76], [40]), false, '玉が盤のまん中にあるのは、まだ並べている途中');
  assert.equal(K.reachable([54], []), false, '駒が 1 枚足りないだけなら、始めない');
});
