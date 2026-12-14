// ugoki.js のテスト (node --test)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Ugoki = require('./ugoki.js');

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≒ ${b}`);

test('イージングは 0 で 0、1 で 1', () => {
  for (const [name, f] of Object.entries(Ugoki.ease)) {
    near(f(0), 0, 1e-9); near(f(1), 1, 1e-9);
    assert.ok(isFinite(f(0.5)), name);
  }
});

test('to で値が進み、await で終わりを待てる', async () => {
  const U = Ugoki.create();
  const o = { x: 0, y: 10 };
  let done = false;
  const p = U.to(o, { x: 100 }, 1, { ease: 'linear' }).then((r) => { done = r; });
  U.update(0.5); near(o.x, 50); assert.strictEqual(o.y, 10);
  U.update(0.6); near(o.x, 100);
  await p; assert.strictEqual(done, true);
  assert.strictEqual(U.busy, false);
});

test('負の dt や NaN では動かない', () => {
  const U = Ugoki.create();
  const o = { x: 0 };
  U.to(o, { x: 10 }, 1, { ease: 'linear' });
  U.update(-5); U.update(NaN); near(o.x, 0);
});

test('delay と色', () => {
  const U = Ugoki.create();
  const o = { c: '#000000' };
  U.to(o, { c: '#ffffff' }, 1, { ease: 'linear', delay: 0.5 });
  U.update(0.5); assert.strictEqual(o.c, '#000000');
  U.update(0.5); assert.strictEqual(o.c, '#808080');
  U.update(1); assert.strictEqual(o.c, '#ffffff');
  assert.strictEqual(Ugoki.mixColor('#f00', '#00f', 0), '#ff0000');
});

test('yoyo と repeat は行って戻る', async () => {
  const U = Ugoki.create();
  const o = { y: 0 };
  const p = U.to(o, { y: 10 }, 1, { ease: 'linear', yoyo: true, repeat: 1 });
  U.update(1); near(o.y, 10);
  U.update(0.5); near(o.y, 5);
  U.update(0.5); near(o.y, 0);
  assert.strictEqual(await p, true);
});

test('同じ値を動かし直すと前の動きは止まる。cancel は false で終わる', async () => {
  const U = Ugoki.create();
  const o = { x: 0, s: 1 };
  const a = U.to(o, { x: 100, s: 2 }, 1, { ease: 'linear' });
  U.update(0.5);
  U.to(o, { x: 0 }, 1, { ease: 'linear' });
  U.update(0.5);
  near(o.s, 2); // s の動きは続いて終わる
  near(o.x, 25);
  assert.strictEqual(await a, true);
  const b = U.to(o, { x: 50 }, 1);
  U.cancel(o);
  assert.strictEqual(await b, false);
  assert.strictEqual(U.isMoving(o), false);
});

test('finishAll で終わりの値へ', () => {
  const U = Ugoki.create();
  const o = { x: 0 };
  U.to(o, { x: 7 }, 3, { delay: 1 });
  U.finishAll();
  near(o.x, 7);
  assert.strictEqual(U.busy, false);
});

test('wait はゲームの時間で進む', async () => {
  const U = Ugoki.create();
  let ok = false;
  U.wait(1).then(() => { ok = true; });
  U.update(0.5); await null; assert.strictEqual(ok, false);
  U.update(0.6); await null; await null; assert.strictEqual(ok, true);
});

test('shake は時間とともに 0 に戻る', () => {
  let i = 0; const rng = () => [0.9, 0.1][i++ % 2];
  const s = Ugoki.shake(rng).hit(10, 0.2);
  s.update(0.05); assert.ok(Math.abs(s.x) > 0);
  s.update(1); assert.strictEqual(s.x, 0); assert.strictEqual(s.y, 0);
});

test('count・approach・spring', () => {
  assert.strictEqual(Ugoki.count(0, 100, 0), 0);
  assert.strictEqual(Ugoki.count(0, 100, 1), 100);
  const a1 = Ugoki.approach(0, 10, 5, 0.1);
  const a2 = Ugoki.approach(Ugoki.approach(0, 10, 5, 0.05), 10, 5, 0.05);
  near(a1, a2, 1e-9); // コマの速さに左右されない
  const st = { x: 0, v: 0 };
  for (let k = 0; k < 120; k++) Ugoki.spring(st, 1, 1 / 60);
  near(st.x, 1, 0.02);
});
