// bamen.js のテスト (node --test)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Bamen = require('./bamen.js');

test('文字送り: 速さどおりに出て、。のあとは少し待つ', () => {
  const tw = new Bamen.Typewriter('あい。うえ', { speed: 10, pause: 0.5 });
  tw.update(0.1); assert.strictEqual(tw.text, 'あ');
  tw.update(0.2); assert.strictEqual(tw.text, 'あい。');
  tw.update(0.3); assert.strictEqual(tw.text, 'あい。', 'まだ待っている');
  tw.update(0.3); assert.strictEqual(tw.text, 'あい。う');
  tw.update(-1); tw.update(NaN); assert.strictEqual(tw.text, 'あい。う');
  tw.skip(); assert.ok(tw.done); assert.strictEqual(tw.text, 'あい。うえ');
});

test('文字送り: 絵文字や漢字も 1 文字ずつ、onChar は空白で鳴らない', () => {
  const got = [];
  const tw = new Bamen.Typewriter('🌟 星', { speed: 100, onChar: (c) => got.push(c) });
  tw.update(1);
  assert.strictEqual(tw.text, '🌟 星');
  assert.deepStrictEqual(got, ['🌟', '星']);
});

const fakeCtx = () => { const log = []; return { log, save() {}, restore() {}, fillRect: () => log.push(['rect', ctxAlpha.v]), set globalAlpha(v) { ctxAlpha.v = v; }, get globalAlpha() { return ctxAlpha.v; }, fillStyle: '' }; };
const ctxAlpha = { v: 1 };

test('場面: 暗くなる → 入れかわる → 明るくなる', () => {
  const log = [];
  const sc = (n) => ({ enter: (d) => log.push(n + ':enter:' + JSON.stringify(d)), leave: () => log.push(n + ':leave'), update: () => {}, tap: () => n });
  const B = Bamen.create({ fade: 0.2 });
  B.add('title', sc('title')).add('game', sc('game'));
  B.go('title');
  assert.strictEqual(B.name, 'title'); assert.strictEqual(B.busy, false);
  B.go('game', { stage: 3 });
  assert.ok(B.busy); assert.strictEqual(B.tap(0, 0), undefined, '切りかえ中のタップは捨てる');
  B.update(0.1); assert.strictEqual(B.name, 'title'); assert.ok(Math.abs(B.fade - 0.5) < 1e-9);
  B.update(0.1); assert.strictEqual(B.name, 'game');
  B.update(0.1); B.update(0.1);
  assert.strictEqual(B.busy, false); assert.strictEqual(B.fade, 0);
  assert.strictEqual(B.tap(0, 0), 'game');
  assert.deepStrictEqual(log, ['title:enter:undefined', 'title:leave', 'game:enter:{"stage":3}']);
});

test('場面: 切りかえ中の go は順番待ち、知らない名前はエラー', () => {
  const B = Bamen.create({ fade: 0.1 });
  B.add('a').add('b').add('c');
  B.go('a'); B.go('b'); B.go('c');
  for (let i = 0; i < 20; i++) B.update(0.05);
  assert.strictEqual(B.name, 'c'); assert.strictEqual(B.busy, false);
  assert.throws(() => B.go('nai'), /そんな場面は無い/);
});

test('場面: 暗幕を描く', () => {
  const B = Bamen.create({ fade: 0.2 });
  B.add('a', { draw: () => {} }).add('b');
  B.go('a'); B.go('b');
  B.update(0.1);
  const ctx = fakeCtx();
  B.draw(ctx, 100, 100);
  assert.strictEqual(ctx.log.length, 1);
});
