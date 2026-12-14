// npm test で流れる — 画面とキャンバスの道具箱
const test = require('node:test');
const assert = require('node:assert');
const Gamen = require('./gamen.js');

function fakeCtx() {
  const calls = [];
  const c = { calls, imageSmoothingEnabled: true };
  for (const k of ['setTransform', 'save', 'restore', 'translate', 'scale', 'clearRect', 'fillRect', 'drawImage']) c[k] = (...a) => calls.push([k, ...a]);
  c.strokeText = (...a) => calls.push(['strokeText', c.strokeStyle, c.lineWidth, ...a]);
  c.fillText = (...a) => calls.push(['fillText', c.fillStyle, ...a]);
  return c;
}
function fakeCanvas(w, h) {
  const ctx = fakeCtx();
  return { box: { width: w, height: h, left: 10, top: 20 }, width: 300, height: 150, ctx,
    getContext: () => ctx, getBoundingClientRect() { return this.box; } };
}

test('画素の倍率は上限で止める (iPhone の 3 → 2)', () => {
  assert.strictEqual(Gamen.pixelRatio(3, 2), 2);
  assert.strictEqual(Gamen.pixelRatio(1.5, 2), 1.5);
  assert.strictEqual(Gamen.pixelRatio(undefined), 1);
  assert.strictEqual(Gamen.pixelRatio(3, 1.5), 1.5);
});

test('キャンバスを箱に合わせ、CSS の px で描けるよう筆に倍率をかける', () => {
  const cv = fakeCanvas(430, 800);
  let got = null;
  const g = Gamen.fit(cv, { ratio: 2, onResize: (w, h) => { got = [w, h]; } });
  assert.strictEqual(cv.width, 860); assert.strictEqual(cv.height, 1600);
  assert.strictEqual(g.w, 430); assert.strictEqual(g.h, 800);
  assert.deepStrictEqual(cv.ctx.calls.find((c) => c[0] === 'setTransform'), ['setTransform', 2, 0, 0, 2, 0, 0]);
  assert.deepStrictEqual(got, [430, 800], '作ったときにも 1 回呼ぶ');
  cv.box.width = 932; cv.box.height = 430;
  assert.strictEqual(g.resize(), true);
  assert.deepStrictEqual(got, [932, 430]);
});

test('大きさが一瞬 0 で来ても、前の大きさのまま (組み直さない)', () => {
  const cv = fakeCanvas(430, 800);
  let n = 0;
  const g = Gamen.fit(cv, { ratio: 2, onResize: () => { n++; } });
  cv.box.width = 0; cv.box.height = 0;
  assert.strictEqual(g.resize(), false);
  assert.strictEqual(cv.width, 860);
  assert.strictEqual(g.w, 430);
  cv.box.width = 430; cv.box.height = 800;
  assert.strictEqual(g.resize(), false, '同じ大きさに戻っただけなら組み直さない');
  assert.strictEqual(n, 1);
});

test('指の位置 → キャンバスの中の位置', () => {
  const cv = fakeCanvas(400, 600);
  const g = Gamen.fit(cv, { ratio: 2 });
  assert.deepStrictEqual(g.toLocal(110, 320), { x: 100, y: 300 });
});

test('決めた大きさで描く: 収める (余白) / 覆う (はみ出す)、指の位置も戻せる', () => {
  const c = Gamen.contain(360, 640, 430, 932);
  assert.ok(Math.abs(c.w - 430) < 1e-9 && c.y > 0 && Math.abs(c.x) < 1e-9);
  const v = Gamen.cover(360, 640, 430, 932);
  assert.ok(Math.abs(v.h - 932) < 1e-9 && v.x < 0);
  const cv = fakeCanvas(430, 932);
  const g = Gamen.fit(cv, { ratio: 1 });
  const vv = Gamen.virtual(g, 360, 640);
  const p = vv.toVirtual(10 + 215, 20 + 466);
  assert.ok(Math.abs(p.x - 180) < 1e-6 && Math.abs(p.y - 320) < 1e-6, JSON.stringify(p));
});

test('縁取り文字: 縁を先に (倍の太さで) 塗り、字はあとから重ねる', () => {
  const ctx = fakeCtx();
  Gamen.text(ctx, 'クリア', 50, 50, { size: 40, fill: '#fff', stroke: '#222', width: 6 });
  const i = ctx.calls.findIndex((c) => c[0] === 'strokeText');
  const j = ctx.calls.findIndex((c) => c[0] === 'fillText');
  assert.ok(i >= 0 && j > i, '縁 → 字 の順');
  assert.strictEqual(ctx.calls[i][2], 12);
  Gamen.text(ctx, '1ぎょう\n2ぎょう', 0, 100, { size: 20 });
  const ys = ctx.calls.filter((c) => c[0] === 'fillText').slice(1).map((c) => c[4]);
  assert.ok(ys[0] < 100 && ys[1] > 100, '2 行は真ん中をはさんで上下に');
});

test('裏の絵: 倍率をかけて作り、薄めて貼れる', () => {
  const made = [];
  const L = Gamen.layer(100, 50, 2, (w, h) => { const c = fakeCanvas(w, h); c.width = w; c.height = h; made.push(c); return c; });
  assert.strictEqual(made[0].width, 200);
  const dst = fakeCtx(); dst.globalAlpha = 1;
  L.drawTo(dst, 5, 6, 0.4);
  assert.ok(dst.calls.some((c) => c[0] === 'drawImage' && c[2] === 5 && c[4] === 100 && c[5] === 50));
});

test('向き', () => {
  assert.strictEqual(Gamen.orientation(430, 932), 'tate');
  assert.strictEqual(Gamen.orientation(932, 430), 'yoko');
});
