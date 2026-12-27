const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./moyo.js');
const M = globalThis.Moyo;

test('模様の表: はじめの 1 つは 0 点、あとは点数の少ない順、名前と印が重ならない', () => {
  assert.equal(M.LIST[0].at, 0);
  for (let i = 1; i < M.LIST.length; i++) { assert.ok(M.LIST[i].at > M.LIST[i - 1].at); assert.equal(typeof M.LIST[i].f, 'function'); }
  assert.equal(new Set(M.LIST.map((m) => m.id)).size, M.LIST.length);
  assert.equal(new Set(M.LIST.map((m) => m.n)).size, M.LIST.length);
});

test('ちょうどの点数で選べるようになり、1 点足りないと選べない', () => {
  M.LIST.forEach((m, i) => { assert.ok(M.isOpen(i, m.at)); if (m.at) assert.ok(!M.isOpen(i, m.at - 1)); });
  assert.ok(!M.isOpen(99, 1e9));
});

test('つぎの模様と、いま選べるようになった模様', () => {
  assert.equal(M.next(0), M.LIST[1]);
  assert.equal(M.next(M.LIST[1].at), M.LIST[2]);
  assert.equal(M.next(1e9), null);
  assert.deepEqual(M.gained(0, 99), []);
  assert.deepEqual(M.gained(99, 100), [M.LIST[1]]);
  assert.deepEqual(M.gained(100, 100), []);
  assert.deepEqual(M.gained(50, 700).map((m) => m.id), ['shima', 'mizu', 'hoshi']);
});
