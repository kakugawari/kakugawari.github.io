const test = require('node:test');
const assert = require('node:assert');
const Core = require('./core.js');
const APP_ID = require('node:fs').readFileSync(__dirname + '/app.config.js', 'utf8').match(/id:\s*'([^']+)'/)[1];

test('名札の id がフォルダ名と同じ', () => {
  assert.strictEqual(APP_ID, 'marubatsu');
});

test('問題はどれも [レベル1〜3, こたえ0か1, 問題文, 解説] の形', () => {
  Core.Q.forEach((q, i) => {
    assert.strictEqual(q.length, 4, `${i}: 4つ`);
    assert.ok([1, 2, 3].includes(q[0]), `${i}: レベル ${q[0]}`);
    assert.ok(q[1] === 0 || q[1] === 1, `${i}: こたえ ${q[1]}`);
    assert.ok(typeof q[2] === 'string' && q[2].length > 4, `${i}: 問題文`);
    assert.ok(typeof q[3] === 'string' && q[3].length > 4, `${i}: 解説`);
  });
});

test('同じ問題文が2つない', () => {
  const texts = Core.Q.map((q) => q[2]);
  assert.strictEqual(new Set(texts).size, texts.length);
});

test('どのレベルも、1回に出す数より多く問題がある', () => {
  for (const lv of [1, 2, 3]) {
    const n = Core.Q.filter((q) => q[0] === lv).length;
    assert.ok(n > Core.PLAN[lv], `★${lv}: ${n} もん`);
  }
  assert.strictEqual(Core.PLAN[1] + Core.PLAN[2] + Core.PLAN[3], Core.N);
});

test('1回で20問、重ならず、レベルの数どおりに選ぶ', () => {
  const r = Core.pick([], Core.Q.length && (() => { let s = 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })());
  assert.strictEqual(r.set.length, Core.N);
  assert.strictEqual(new Set(r.set).size, Core.N);
  for (const lv of [1, 2, 3]) assert.strictEqual(r.set.filter((i) => Core.Q[i][0] === lv).length, Core.PLAN[lv]);
});

test('続けて遊ぶと、ぜんぶ出るまで同じ問題は出ない。出つくしたら出し直す', () => {
  let seen = [];
  const counts = new Map();
  for (let k = 0; k < 6; k++) {
    const r = Core.pick(seen);
    r.set.forEach((i) => counts.set(i, (counts.get(i) || 0) + 1));
    seen = r.seen;
    assert.strictEqual(r.set.length, Core.N, `${k + 1}回目も20問`);
    assert.strictEqual(new Set(r.set).size, Core.N, `${k + 1}回目も重ならない`);
  }
  // ★1 は46問・1回6問なので、7回目までは同じ問題が出ない
  const lv1 = [...counts].filter(([i]) => Core.Q[i][0] === 1);
  assert.ok(lv1.every(([, c]) => c === 1), '★1 は6回までに同じ問題が出ない');
  for (let k = 0; k < 20; k++) { const r = Core.pick(seen); seen = r.seen; assert.strictEqual(new Set(r.set).size, Core.N); }
  assert.ok(seen.length <= Core.Q.length + Core.N, `覚えておく数がふくらまない (${seen.length})`);
});

test('こわれた記録 (知らない番号) があっても選べる', () => {
  const r = Core.pick([9999, -1, 'x', 3]);
  assert.strictEqual(r.set.length, Core.N);
  assert.ok(r.seen.every((i) => Number.isInteger(i) && i >= 0 && i < Core.Q.length));
});

function play(okFn, left) {
  const set = Core.pick([]).set;
  return set.map((i, k) => ({ i, ok: okFn(i, k), left: okFn(i, k) ? left : 0 }));
}

test('ぜんぶ正解で速いと 150、ぜんぶまちがいだと 55', () => {
  assert.strictEqual(Core.score(play(() => true, 1)).iq, 150);
  assert.strictEqual(Core.score(play(() => false, 0)).iq, 55);
});

test('ぜんぶ正解でも、時間ぎりぎりなら 145', () => {
  assert.strictEqual(Core.score(play(() => true, 0)).iq, 145);
});

test('むずかしい問題を正解するほど IQ が高い', () => {
  const easy = Core.score(play((i) => Core.Q[i][0] === 1, 0.5)).iq;
  const hard = Core.score(play((i) => Core.Q[i][0] === 3, 0.5)).iq;
  assert.ok(hard > easy, `★3だけ正解 ${hard} > ★1だけ正解 ${easy}`);
});

test('上位何% は平均100でまん中、高いほど小さい', () => {
  assert.ok(Math.abs(Core.topPct(100) - 50) < 0.01);
  assert.ok(Math.abs(Core.topPct(115) - 15.87) < 0.05);
  assert.ok(Core.topPct(145) < Core.topPct(130));
});

test('称号は IQ の高さで決まる', () => {
  assert.strictEqual(Core.titleOf(150), 'でんせつの天才');
  assert.strictEqual(Core.titleOf(100), 'なかなかのものしり');
  assert.strictEqual(Core.titleOf(55), 'のびしろ名人');
});
