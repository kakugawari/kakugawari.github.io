// node --test physics2d.test.js
const test = require('node:test');
const assert = require('node:assert');
const P = require('./physics2d.js');

function ground(w, x = 0, y = 0, width = 40) { return w.add(P.box(x, y + 0.5, width, 1, { type: 'static', friction: 0.6 })); }
function run(w, sec) { const n = Math.round(sec * w.hz); for (let i = 0; i < n; i++) w.step(1 / w.hz); }

test('箱が床に乗って止まり、ねむる', () => {
  const w = new P.World(); ground(w);
  const b = w.add(P.box(0, -3, 1, 1));
  run(w, 4);
  assert.ok(Math.abs(b.y - -0.5) < 0.04, 'y=' + b.y);
  assert.ok(Math.abs(b.angle) < 1e-3);
  assert.equal(b.awake, false, 'ねむっていない');
});

test('箱を12段積んでもくずれない', () => {
  const w = new P.World(); ground(w);
  const bs = [];
  for (let i = 0; i < 12; i++) bs.push(w.add(P.box(0, -0.5 - i * 1.0, 1, 1)));
  run(w, 10);
  const top = bs[bs.length - 1];
  assert.ok(Math.abs(top.x) < 0.05, 'ずれ ' + top.x);
  assert.ok(Math.abs(top.y - (-0.5 - 11)) < 0.25, 'top y ' + top.y);
  assert.ok(bs.every(b => !b.awake), 'ねむらない');
});

test('ピラミッド (10段 55個) が立ったまま', () => {
  const w = new P.World(); ground(w);
  const bs = [];
  for (let r = 0; r < 10; r++) for (let i = 0; i < 10 - r; i++) bs.push(w.add(P.box((i - (9 - r) / 2) * 1.05, -0.5 - r, 1, 1)));
  run(w, 12);
  const moved = Math.max(...bs.map(b => Math.abs(b.angle)));
  assert.ok(moved < 0.05, '傾き ' + moved);
  assert.ok(bs.every(b => !b.awake), 'ねむらない');
});

test('同じ重さの玉の正面衝突は速さが入れかわる (反発1)', () => {
  const w = new P.World({ gravity: [0, 0] });
  const a = w.add(P.circle(0, 0, 0.5, { restitution: 1, friction: 0 }));
  const b = w.add(P.circle(3, 0, 0.5, { restitution: 1, friction: 0 }));
  a.setVelocity(5, 0);
  run(w, 1);
  assert.ok(Math.abs(a.vx) < 0.05 && Math.abs(b.vx - 5) < 0.05, a.vx + ' ' + b.vx);
  const p = a.mass * a.vx + b.mass * b.vx;
  assert.ok(Math.abs(p - a.mass * 5) < 1e-6, '運動量');
});

test('反発0.8の玉は約0.64倍の高さまで跳ねる', () => {
  const w = new P.World(); ground(w);
  const b = w.add(P.circle(0, -4.25, 0.25, { restitution: 0.8 }));
  let hit = false, minY = 0, peak = Infinity;
  for (let i = 0; i < 400; i++) { w.step(1 / 120); if (b.vy < 0) hit = true; if (hit) peak = Math.min(peak, b.y); }
  const h0 = 4, h1 = -(peak + 0.25);
  assert.ok(Math.abs(h1 / h0 - 0.64) < 0.08, '高さの比 ' + (h1 / h0));
});

test('坂の玉は転がる (速さ = 回転×半径、加速 2/3 g sinθ)', () => {
  const th = 20 * Math.PI / 180;
  const w = new P.World({ gravity: [9.8 * Math.sin(th), 9.8 * Math.cos(th)] }); // 坂を水平にして重力を傾ける
  ground(w, 0, 0, 200);
  const b = w.add(P.circle(-50, -0.5, 0.5, { friction: 0.8 }));
  run(w, 0.3); const v0 = b.vx, t0 = w.time;
  run(w, 2); const v1 = b.vx, t1 = w.time;
  const acc = (v1 - v0) / (t1 - t0);
  assert.ok(Math.abs(acc - 2 / 3 * 9.8 * Math.sin(th)) < 0.1, '加速 ' + acc);
  assert.ok(Math.abs(b.vx - b.w * 0.5) < 0.05, 'すべっている ' + b.vx + ' ' + b.w * 0.5);
});

test('ころがり抵抗があると平らな床でいつか止まる', () => {
  const w = new P.World(); ground(w, 0, 0, 200);
  const b = w.add(P.circle(-50, -0.5, 0.5, { friction: 0.8, rollingResistance: 0.05 }));
  b.setVelocity(4, 0, 8);
  run(w, 20);
  assert.equal(b.awake, false);
  assert.ok(b.x > -50 && b.x < 0, 'x ' + b.x);
});

test('摩擦が足りないと箱は坂をすべり、足りれば止まる', () => {
  const th = 25 * Math.PI / 180, mk = f => {
    const w = new P.World({ gravity: [9.8 * Math.sin(th), 9.8 * Math.cos(th)] }); ground(w, 0, 0, 200);
    const b = w.add(P.box(0, -0.5, 1, 1, { friction: f })); run(w, 2); return b;
  };
  assert.ok(mk(0.2).x > 2, 'すべらない');
  assert.ok(Math.abs(mk(0.8).x) < 0.05, 'すべった');
});

test('ドミノ20枚がぜんぶ倒れる', () => {
  const w = new P.World(); ground(w, 0, 0, 60);
  const ds = [];
  for (let i = 0; i < 20; i++) ds.push(w.add(P.box(i * 0.35, -0.3, 0.08, 0.6, { friction: 0.5, density: 2 })));
  ds[0].applyImpulse(0.05, 0, ds[0].x, ds[0].y - 0.25);
  run(w, 8);
  const fallen = ds.filter(d => Math.abs(d.angle) > 0.5).length;
  assert.equal(fallen, 20, '倒れた数 ' + fallen);
});

test('ふりこの周期 ≈ 2π√(L/g)', () => {
  const w = new P.World();
  const L = 2, bob = w.add(P.circle(L * Math.sin(0.1), L * Math.cos(0.1), 0.02, { density: 100 }));
  w.add(new P.DistanceJoint(bob, null, bob.x, bob.y, 0, 0));
  let last = bob.x, cross = [];
  for (let i = 0; i < 120 * 10; i++) { w.step(1 / 120); if (last > 0 && bob.x <= 0) cross.push(w.time); last = bob.x; }
  const T = cross[cross.length - 1] - cross[cross.length - 2];
  assert.ok(Math.abs(T - 2 * Math.PI * Math.sqrt(L / 9.8)) < 0.03, 'T ' + T);
});

test('ピンで留めた板は回り、モーターで一定の速さになる', () => {
  const w = new P.World({ gravity: [0, 0] });
  const b = w.add(P.box(0, 0, 3, 0.2));
  w.add(new P.PinJoint(b, null, 0, 0, { enableMotor: true, motorSpeed: 3, maxMotorTorque: 100 }));
  run(w, 2);
  assert.ok(Math.abs(b.w - 3) < 0.01 && Math.hypot(b.x, b.y) < 0.01, b.w);
});

test('raycast は一番近い物に当たる', () => {
  const w = new P.World({ gravity: [0, 0] });
  const a = w.add(P.circle(5, 0, 1)), b = w.add(P.box(10, 0, 2, 2));
  run(w, 0.02);
  const r = w.raycast(0, 0, 20, 0);
  assert.equal(r.body, a); assert.ok(Math.abs(r.x - 4) < 1e-6 && r.nx < -0.99);
  const r2 = w.raycast(0, 0, 20, 0, x => x !== a);
  assert.equal(r2.body, b); assert.ok(Math.abs(r2.x - 9) < 1e-6);
});

test('ねむっている塔をつつくと起きる', () => {
  const w = new P.World(); ground(w);
  const bs = []; for (let i = 0; i < 5; i++) bs.push(w.add(P.box(0, -0.5 - i, 1, 1)));
  run(w, 4); assert.ok(bs.every(b => !b.awake));
  bs[0].applyImpulse(0, -0.01);
  w.step(1 / 120);
  assert.ok(bs.every(b => b.awake), '全部起きない');
});

test('ぶつかった時に begin が速さつきで呼ばれる', () => {
  const w = new P.World(); ground(w);
  w.add(P.circle(0, -5.3, 0.3));
  const got = []; w.on('begin', c => got.push(c.impactSpeed));
  run(w, 2);
  assert.ok(got.length >= 1 && Math.abs(got[0] - Math.sqrt(2 * 9.8 * 5)) < 0.4, got.join(','));
});

test('速い玉 (15m/s) が厚さ0.2の壁をすり抜けない', () => {
  const w = new P.World({ gravity: [0, 0] });
  w.add(P.box(5, 0, 0.2, 10, { type: 'static' }));
  const b = w.add(P.circle(0, 0, 0.1, { restitution: 0 }));
  b.setVelocity(15, 0); run(w, 1);
  assert.ok(b.x < 5, 'すり抜けた x=' + b.x);
});

test('上から見る台: rollFriction で玉が止まる', () => {
  const w = new P.World({ gravity: [0, 0] });
  const b = w.add(P.circle(0, 0, 0.3, { rollFriction: 2 }));
  b.setVelocity(6, 0); run(w, 4);
  assert.ok(Math.abs(b.x - 9) < 0.05 && b.vx === 0, b.x);
});

test('センサーは押し返さず、begin だけ来る', () => {
  const w = new P.World(); ground(w);
  const s = w.add(P.box(0, -2, 2, 0.5, { type: 'static', isSensor: true }));
  const b = w.add(P.circle(0, -4, 0.2)); let hit = 0;
  w.on('begin', c => { if (c.isSensor) hit++; });
  run(w, 2);
  assert.equal(hit, 1); assert.ok(b.y > -0.3, '止まった y=' + b.y);
});

test('混ぜた形 (円・三角・六角) 120個を落としても止まる / 速さ', () => {
  const w = new P.World(); ground(w);
  w.add(P.box(-6, -5, 1, 10, { type: 'static' }), P.box(6, -5, 1, 10, { type: 'static' }));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) {
    const x = -4.5 + rnd() * 9, y = -3 - i * 0.6, k = i % 3;
    w.add(k === 0 ? P.circle(x, y, 0.2 + rnd() * 0.2) : k === 1 ? P.regular(x, y, 3, 0.35) : P.regular(x, y, 6, 0.3));
  }
  let worst = 0, total = 0, n = 0;
  for (let i = 0; i < 120 * 20; i++) { w.step(1 / 120); worst = Math.max(worst, w.stats.stepMs); total += w.stats.stepMs; n++; }
  const asleep = w.bodies.filter(b => b.type === 'dynamic' && !b.awake).length;
  console.log(`  120個: 平均 ${(total / n).toFixed(3)}ms/ステップ, 最大 ${worst.toFixed(2)}ms, ねむり ${asleep}/120`);
  assert.ok(asleep > 100, 'ねむり ' + asleep);
  assert.ok(w.bodies.every(b => b.y < 1), '床をぬけた');
});
