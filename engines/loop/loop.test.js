// npm test で流れる — 毎コマの道具箱
const test = require('node:test');
const assert = require('node:assert');
const Loop = require('./loop.js');

const fakeDoc = () => {
  const ls = {};
  return { visibilityState: 'visible', addEventListener: (k, f) => { ls[k] = f; }, removeEventListener: () => {}, fire(state) { this.visibilityState = state; ls.visibilitychange(); } };
};
const make = (o) => Loop.create(Object.assign({ raf: () => 0, caf: () => {}, document: null }, o));

test('経過時間: 負・NaN・初回は 0、大きすぎは上限で止める (1 コマ目の dt が -4 秒だった落とし穴)', () => {
  assert.strictEqual(Loop.clampDt(null, 100), 0);
  assert.strictEqual(Loop.clampDt(5000, 960), 0);
  assert.strictEqual(Loop.clampDt(0, NaN), 0);
  assert.strictEqual(Loop.clampDt(0, 16), 0.016);
  assert.strictEqual(Loop.clampDt(0, 5000, 0.1), 0.1);
});

test('update はいつも同じ dt で呼ばれ、速い端末でも遅い端末でも 1 秒で 60 回', () => {
  for (const fps of [30, 60, 120, 144]) {
    let n = 0;
    const L = make({ update: (dt) => { assert.ok(Math.abs(dt - 1 / 60) < 1e-12); n++; } });
    for (let i = 0; i <= fps; i++) L.tick(i * 1000 / fps);
    assert.ok(Math.abs(n - 60) <= 1, fps + 'fps で ' + n + ' 回');
    assert.ok(Math.abs(L.time - n / 60) < 1e-9);
  }
});

test('1 コマ目が負の時刻でも、物は飛ばない (update が何十回も走らない)', () => {
  let n = 0;
  const L = make({ update: () => { n++; } });
  L.tick(5000); L.tick(960); L.tick(976);
  assert.ok(n <= 1, n + ' 回');
});

test('遅い端末で 1 コマが長くても、update は上限 (maxSteps) までで、遅れを溜めない', () => {
  let n = 0;
  const L = make({ update: () => { n++; }, maxFrame: 1 });
  L.tick(0); L.tick(1000);
  assert.strictEqual(n, 5);
  assert.ok(L.stats.dropped > 0);
  n = 0; L.tick(1016.7);
  assert.ok(n <= 1, '次のコマで取り返そうとしない (' + n + ')');
  assert.ok(L.stats.slow >= 1, '重かったコマを数える');
});

test('止めると update もタイマーも進まず、draw は呼ばれる。戻しても飛ばない', () => {
  let n = 0, draws = 0, fired = 0;
  const L = make({ update: () => { n++; }, draw: () => { draws++; } });
  L.after(0.5, () => { fired++; });
  L.tick(0); L.pause();
  for (let i = 1; i <= 120; i++) L.tick(i * 16.7);
  assert.strictEqual(n, 0); assert.strictEqual(fired, 0); assert.strictEqual(draws, 121);
  L.resume(); L.tick(10000); // 長く止まっていても
  assert.strictEqual(n, 0, '戻した最初のコマは時計を取り直すだけ');
  for (let i = 1; i <= 40; i++) L.tick(10000 + i * 1000 / 60);
  assert.strictEqual(fired, 1);
});

test('裏に回ると止まり、戻ると続きから (戻った瞬間の大きな dt で飛ばない)', () => {
  const doc = fakeDoc();
  let n = 0;
  const L = make({ update: () => { n++; }, document: doc });
  L.tick(0); L.tick(16.7);
  doc.fire('hidden');
  assert.strictEqual(L.paused, true);
  doc.fire('visible');
  assert.strictEqual(L.paused, false);
  const before = n;
  L.tick(60000);
  assert.strictEqual(n, before, '戻った直後のコマで 60 秒ぶん進めない');
});

test('自分で止めていたら、表に戻っても勝手に動き出さない', () => {
  const doc = fakeDoc();
  const L = make({ document: doc });
  L.pause();
  doc.fire('hidden'); doc.fire('visible');
  assert.strictEqual(L.paused, true);
});

test('タイマー: after は 1 回、every はくり返し、cancel で止まる。スローでは遅れる', () => {
  const L = make({});
  let a = 0, b = 0;
  L.after(1, () => { a++; });
  const id = L.every(0.25, () => { b++; });
  L.tick(0);
  for (let i = 1; i <= 60; i++) L.tick(i * 1000 / 60);
  assert.strictEqual(a, 1);
  assert.strictEqual(b, 4);
  L.cancel(id);
  for (let i = 61; i <= 120; i++) L.tick(i * 1000 / 60);
  assert.strictEqual(b, 4);
  L.speed = 0.5; let c = 0; L.after(1, () => { c++; });
  for (let i = 121; i <= 180; i++) L.tick(i * 1000 / 60);
  assert.strictEqual(c, 0, '0.5 倍速なら 1 秒では 0.5 秒しか進まない');
  for (let i = 181; i <= 241; i++) L.tick(i * 1000 / 60);
  assert.strictEqual(c, 1);
});

test('wait は await できる', async () => {
  const L = make({});
  let done = false;
  L.wait(0.1).then(() => { done = true; });
  L.tick(0);
  for (let i = 1; i <= 10; i++) L.tick(i * 1000 / 60);
  await Promise.resolve();
  assert.strictEqual(done, true);
});

test('start で requestAnimationFrame を回し、stop で止める', () => {
  const q = [];
  const L = Loop.create({ raf: (f) => { q.push(f); return q.length; }, caf: () => { q.length = 0; }, document: null });
  let draws = 0; L.draw = () => { draws++; };
  L.start();
  for (let i = 0; i < 5; i++) q.shift()(i * 16.7);
  assert.strictEqual(draws, 5);
  L.stop();
  assert.strictEqual(q.length, 0);
});
