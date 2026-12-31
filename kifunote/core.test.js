const test = require('node:test');
const assert = require('node:assert');
const N = require('./core.js');
const K = require('./engines/shogi/kit.js');
const Senkei = require('./senkei.js');

function play(usis, start) { const p = N.part(start || K.START); p.moves = usis.map((u) => ({ u })); return p; }
function check(a, line, b) { // 手順が全部 決まりどおりで、場面に着くか
  const p = N.part(a); K.setPos(a);
  for (const u of line) { const m = K.usiToMove(u); assert.ok(K.isLegal(m), '指せない手 ' + u); K.core.play(m); p.moves.push({ u }); }
  assert.ok(N.same(K.snap(), N.snapOf(b)), '場面に着く');
}

test('戦型の手順 (12・20・28手) を、できあがりの場面だけからつなげる', () => {
  let ok = 0, all = 0; const bad = [];
  for (const key of Object.keys(Senkei.LINES)) for (const n of [12, 20, 28]) {
    const us = Senkei.LINES[key].m.split(' ').slice(0, n), p = play(us), b = N.sfenAt(p, us.length);
    const t = Date.now(), r = N.connect(K.START, b, { ms: 5000 }); all++;
    if (r.ok) { ok++; r.lines.forEach((l) => check(K.START, l, b)); } else bad.push(key + ':' + n + ' ' + r.why + ' ' + (r.need || '') + ' ' + (Date.now() - t) + 'ms');
  }
  console.log('つながった', ok, '/', all, bad.join(' | '));
  assert.ok(ok / all > 0.6);
});
test('手番の合わない場面は、どちらが何手たりないかを返す', () => {
  const E = N.snapOf(K.START); let F = N.arrange(E, 60, 51); F = N.arrange(F, 70, 67); F = N.arrange(F, 56, 47);
  const r = N.connect(K.START, K.fromSnap(F)); assert.equal(r.ok, false); assert.equal(r.why, 'turn'); assert.ok(r.lack[1] >= 2);
});
test('まん中の手を消しても、うしろの手は「…」のあとに残る', () => {
  const g = N.newGame(0, ''); g.parts[0] = play('7g7f 3c3d 2g2f 4c4d 3i4h'.split(' '));
  const b = N.sfenAt(g.parts[0], 5); N.remove(g, 0, 1);
  assert.equal(g.parts.length, 2); assert.equal(N.count(g).moves, 4); assert.equal(N.sfenAt(g.parts[1], 3), b);
  N.add(g, 0, '3c3d'); assert.equal(g.parts.length, 1, '同じ手を入れ直すと、またつながる'); assert.equal(g.parts[0].moves.length, 5);
});
test('手を直しても、続きが指せるならそのまま残る', () => {
  const g = N.newGame(0, ''); g.parts[0] = play('7g7f 3c3d 2g2f 4c4d'.split(' ')); N.replace(g, 0, 1, '8c8d');
  assert.equal(g.parts.length, 1); assert.equal(g.parts[0].moves[1].u, '8c8d');
});
test('場面づくり: 取った駒は持ち駒に、自分の駒には重ならない、玉は取れない', () => {
  const E = N.snapOf(K.START); const F = N.arrange(E, 64, 16); assert.equal(F.h[0][6], 1); assert.equal(F.b[16], 6);
  assert.equal(N.arrange(E, 64, 54), null); assert.equal(N.arrange(E, 64, 4), null);
  assert.equal(N.turnOver(F, 16).b[16], 14);
});
test('この先の場面が分かっていれば、そこへ近づく手が上に来る', () => {
  const T = N.snapOf(N.sfenAt(play('7g7f 3c3d 6g6f'.split(' ')), 3));
  const r = N.rank(K.START, [{ u: '2g2f', v: 80 }, { u: '7g7f', v: 60 }, { u: '6g6f', v: -60 }], T, -1); assert.notEqual(r[0].u, '2g2f');
});
