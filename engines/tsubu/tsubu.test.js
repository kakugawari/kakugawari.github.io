// tsubu.js のテスト (node --test)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Tsubu = require('./tsubu.js');

const seeded = (s = 1) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const fakeCtx = () => {
  const calls = [];
  const c = { calls };
  for (const k of ['save', 'restore', 'beginPath', 'arc', 'fill', 'stroke', 'moveTo', 'lineTo', 'fillRect', 'translate', 'rotate', 'scale']) c[k] = (...a) => calls.push(k);
  return c;
};

test('どのつぶも出せて、寿命が来ると消える', () => {
  for (const name of Object.keys(Tsubu.presets)) {
    const T = Tsubu.create({ rng: seeded(3) });
    const n = T.burst(100, 100, name);
    assert.ok(n > 0 && T.count === n, name);
    for (let i = 0; i < 400; i++) T.update(1 / 60);
    assert.strictEqual(T.count, 0, name + ' が残った');
  }
});

test('上限を超えると古いものから消える', () => {
  const T = Tsubu.create({ max: 50, rng: seeded() });
  T.burst(0, 0, 'hanabi', { count: 200 });
  assert.strictEqual(T.count, 50);
});

test('負の dt・NaN・大きすぎる dt でも飛ばない', () => {
  const T = Tsubu.create({ rng: seeded() });
  T.burst(0, 0, 'hit');
  const before = T.list.map((p) => [p.x, p.y]);
  T.update(-4); T.update(NaN);
  assert.deepStrictEqual(T.list.map((p) => [p.x, p.y]), before);
  T.update(30); // 0.1 秒で止める
  for (const p of T.list) assert.ok(Math.hypot(p.x, p.y) < 60);
});

test('紙ふぶきは上に飛んでから落ちる', () => {
  const T = Tsubu.create({ rng: seeded(7) });
  T.burst(0, 0, 'kamifubuki', { count: 20 });
  T.update(0.1);
  const up = T.list.filter((p) => p.y < 0).length;
  assert.ok(up >= 15, '上に ' + up);
  for (let i = 0; i < 60; i++) T.update(1 / 60);
  assert.ok(T.list.some((p) => p.vy > 0), '落ち始める');
});

test('花火は丸く均等に広がる', () => {
  const T = Tsubu.create({ rng: seeded(5) });
  T.burst(0, 0, 'hanabi', { count: 8, color: '#ff0000' });
  const angs = T.list.map((p) => Math.atan2(p.vy, p.vx));
  const q = new Set(angs.map((a) => Math.round(((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8));
  assert.strictEqual(q.size, 8);
  assert.ok(T.list.every((p) => p.color === '#ff0000'));
});

test('rain は時間に合わせて降らせ、0 で止まる', () => {
  const T = Tsubu.create({ rng: seeded() });
  T.rain('sakura', 400, 800, 4);
  for (let i = 0; i < 60; i++) T.update(1 / 60);
  assert.ok(T.count >= 3 && T.count <= 5, '1 秒で ' + T.count);
  T.rain('sakura', 0, 0, 0);
  const n = T.count;
  T.update(1 / 60);
  assert.ok(T.count <= n);
});

test('draw は Path2D が無くても描けて、合成を戻す', () => {
  const T = Tsubu.create({ rng: seeded() });
  for (const name of Object.keys(Tsubu.presets)) T.burst(50, 50, name);
  T.update(1 / 60);
  const ctx = fakeCtx();
  T.draw(ctx, 3, -2);
  assert.ok(ctx.calls.includes('fill') && ctx.calls.includes('stroke'));
  assert.strictEqual(ctx.calls[0], 'save');
  assert.strictEqual(ctx.calls[ctx.calls.length - 1], 'restore');
});

test('知らない名前はエラー', () => {
  assert.throws(() => Tsubu.create().burst(0, 0, 'nai'), /そんなつぶは無い/);
});
