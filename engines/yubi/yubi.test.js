// npm test で流れる — 指の操作の道具箱 (見分ける本体を、にせの指で確かめる)
const test = require('node:test');
const assert = require('node:assert');
const Yubi = require('./yubi.js');

function rec(opts) {
  const log = [];
  const names = ['down', 'up', 'tap', 'longPress', 'dragStart', 'drag', 'dragEnd', 'swipe'];
  const h = {};
  for (const n of names) h[n] = (p) => log.push([n, p]);
  return { r: new Yubi.Recognizer(h, opts), log, names: () => log.map((x) => x[0]) };
}

test('ちょんと触って離すと tap (少しぶれても)', () => {
  const { r, names, log } = rec();
  r.down(1, 100, 100, 0); r.move(1, 104, 103, 40); r.up(1, 104, 103, 90);
  assert.deepStrictEqual(names(), ['down', 'tap', 'up']);
  assert.strictEqual(log[1][1].x, 104);
});

test('長く押して離すと tap にならず、longPress が 1 回だけ', () => {
  const { r, names } = rec();
  r.down(1, 50, 50, 0); r.tick(300); r.tick(520); r.tick(900); r.up(1, 50, 50, 1000);
  assert.deepStrictEqual(names(), ['down', 'longPress', 'up']);
});

test('なぞると dragStart → drag … → dragEnd。tap にならない。dx は押した所から、mx は前の回から', () => {
  const { r, names, log } = rec();
  r.down(1, 0, 0, 0);
  for (let i = 1; i <= 10; i++) r.move(1, i * 5, 0, i * 50);
  r.up(1, 50, 0, 1000);
  const n = names();
  assert.strictEqual(n[1], 'dragStart');
  assert.ok(n.includes('dragEnd') && !n.includes('tap') && !n.includes('swipe'), n.join(','));
  const last = log.filter((x) => x[0] === 'drag').pop()[1];
  assert.strictEqual(last.dx, 50); assert.strictEqual(last.mx, 5);
});

test('はじくと swipe。向きと強さ (power 0〜1)', () => {
  for (const [dx, dy, dir] of [[0, -200, 'up'], [0, 200, 'down'], [-200, 10, 'left'], [200, -10, 'right']]) {
    const { r, log } = rec();
    r.down(1, 200, 400, 0);
    for (let i = 1; i <= 5; i++) r.move(1, 200 + dx * i / 5, 400 + dy * i / 5, i * 16);
    r.up(1, 200 + dx, 400 + dy, 90);
    const s = log.find((x) => x[0] === 'swipe');
    assert.ok(s, dir + ' が出ない');
    assert.strictEqual(s[1].dir, dir);
    assert.ok(s[1].power > 0 && s[1].power <= 1);
  }
});

test('ゆっくり動かして止めてから離すと、はじきにしない (離す直前の速さで見る)', () => {
  const { r, names } = rec();
  r.down(1, 0, 0, 0);
  for (let i = 1; i <= 10; i++) r.move(1, i * 20, 0, i * 16);
  r.move(1, 200, 0, 400); r.move(1, 200, 0, 600);
  r.up(1, 200, 0, 700);
  assert.ok(!names().includes('swipe'), names().join(','));
});

test('強くはじくほど power が大きい (ゴルフ・投げる)', () => {
  const pw = (speed) => {
    const { r, log } = rec();
    r.down(1, 0, 500, 0); r.move(1, 0, 500 - speed * 0.05, 50); r.up(1, 0, 500 - speed * 0.05, 50);
    return log.find((x) => x[0] === 'swipe')[1].power;
  };
  assert.ok(pw(600) < pw(1500));
  assert.strictEqual(pw(9000), 1);
});

test('2 本の指は別々に数える', () => {
  const { r, names } = rec();
  r.down(1, 10, 10, 0); r.down(2, 300, 300, 10);
  r.up(2, 300, 300, 60); r.up(1, 10, 10, 80);
  assert.deepStrictEqual(names(), ['down', 'down', 'tap', 'up', 'tap', 'up']);
});

test('指を取られたら (電話など)、tap も swipe も出さず、dragEnd と up だけ', () => {
  const { r, names } = rec();
  r.down(1, 0, 0, 0); r.move(1, 50, 0, 20); r.cancel(1);
  assert.deepStrictEqual(names(), ['down', 'dragStart', 'drag', 'dragEnd', 'up']);
  r.up(1, 50, 0, 40);
  assert.strictEqual(names().length, 5, '取られた指の up は無視');
});

test('向き: 4 方向と 8 方向、短すぎれば null', () => {
  assert.strictEqual(Yubi.direction(10, 1), 'right');
  assert.strictEqual(Yubi.direction(-1, -10), 'up');
  assert.strictEqual(Yubi.direction(1, 1, 5), null);
  assert.strictEqual(Yubi.direction(10, 10, 0, true), 'down-right');
  assert.strictEqual(Yubi.direction(-10, -10, 0, true), 'up-left');
});

test('十字キー: 遊び (dead) の中は null、外へ出すと向き。台の外まで引いても長さ 1 まで。離すと戻る', () => {
  const seen = [];
  const s = Yubi.Stick({ dead: 0.25, change: (d) => seen.push(d) });
  s.set(5, 0, 50);
  assert.strictEqual(s.dir, null);
  s.set(40, 0, 50);
  assert.strictEqual(s.dir, 'right');
  s.set(0, -500, 50);
  assert.strictEqual(s.dir, 'up');
  assert.ok(Math.abs(Math.hypot(s.x, s.y) - 1) < 1e-9);
  s.release();
  assert.deepStrictEqual(seen, ['right', 'up', null]);
});

test('くり返しボタン: 押した時に 1 回、少し待ってから一定の間隔で', () => {
  let n = 0;
  const b = Yubi.Repeater({ repeat: true, delay: 300, every: 100, press: () => { n++; } });
  b.down(0); b.tick(250);
  assert.strictEqual(n, 1);
  b.tick(300); b.tick(500);
  assert.strictEqual(n, 4);
  b.up(); b.tick(2000);
  assert.strictEqual(n, 4);
});
