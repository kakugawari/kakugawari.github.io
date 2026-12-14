// dot.js のテスト (node --test)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Dot = require('./dot.js');

const at = (sp, x, y) => Array.from(sp.data.subarray((y * (sp.w || sp.width) + x) * 4, (y * (sp.w || sp.width) + x) * 4 + 4));
const img = (w, h, f) => { const data = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(f(x, y), (y * w + x) * 4); return { width: w, height: h, data }; };

test('文字で描いたドット絵が読める', () => {
  const sp = Dot.parse(['.ab', 'b.a'], { a: '#ff0000', b: '#0f08' });
  assert.strictEqual(sp.w, 3); assert.strictEqual(sp.h, 2);
  assert.deepStrictEqual(at(sp, 0, 0), [0, 0, 0, 0]);
  assert.deepStrictEqual(at(sp, 1, 0), [255, 0, 0, 255]);
  assert.deepStrictEqual(at(sp, 2, 0), [0, 255, 0, 136]);
  assert.throws(() => Dot.parse(['x'], {}), /「x」の色が無い/);
});

test('色の書き方', () => {
  assert.deepStrictEqual(Dot.rgba('#abc'), [170, 187, 204, 255]);
  assert.deepStrictEqual(Dot.rgba('rgba(1, 2, 3, 0.5)'), [1, 2, 3, 128]);
  assert.strictEqual(Dot.hex(255, 128, 0), '#ff8000');
});

test('色替え・反転・ふち', () => {
  const sp = Dot.parse(['a.', 'aa'], { a: '#00ff00' });
  const r = Dot.recolor(sp, { '#00ff00': '#ff0000' });
  assert.deepStrictEqual(at(r, 0, 0), [255, 0, 0, 255]);
  assert.deepStrictEqual(at(sp, 0, 0), [0, 255, 0, 255], '元はそのまま');
  const f = Dot.flipX(sp);
  assert.deepStrictEqual(at(f, 1, 0), [0, 255, 0, 255]);
  assert.deepStrictEqual(at(f, 0, 0), [0, 0, 0, 0]);
  const o = Dot.outline(sp, '#000');
  assert.strictEqual(o.w, 4); assert.strictEqual(o.h, 4);
  assert.deepStrictEqual(at(o, 0, 1), [0, 0, 0, 255]);   // 左のふち
  assert.deepStrictEqual(at(o, 0, 0), [0, 0, 0, 0]);     // ななめは付けない
  assert.deepStrictEqual(at(o, 1, 1), [0, 255, 0, 255]);
});

test('切り分けとコマ送り', () => {
  const fr = Dot.sheet({ width: 64, height: 32 }, 16, 16);
  assert.strictEqual(fr.length, 8);
  assert.deepStrictEqual([fr[5].x, fr[5].y], [16, 16]);
  const a = Dot.anim(fr.slice(0, 4), 10);
  a.update(0.25); assert.strictEqual(a.index, 2);
  a.update(-3); assert.strictEqual(a.index, 2);
  a.update(0.2); assert.strictEqual(a.index, 0, 'くり返す');
  const once = Dot.anim([1, 2, 3], 10, false);
  once.update(1); assert.strictEqual(once.frame, 3); assert.ok(once.done);
});

test('描くときは にじみを切り、位置を整数にそろえ、反転しても同じ場所に出る', () => {
  const log = [];
  const ctx = { globalAlpha: 1, save() {}, restore() {}, translate: (x, y) => log.push(['t', x, y]), scale: (a, b) => log.push(['s', a, b]), rotate() {}, drawImage: (...a) => log.push(['d'].concat(a.slice(1))) };
  const frame = { image: { width: 32, height: 16 }, x: 16, y: 0, w: 16, h: 16 };
  Dot.draw(ctx, frame, 10.6, 20.2, { scale: 2, anchor: 'b' });
  assert.strictEqual(ctx.imageSmoothingEnabled, false);
  assert.deepStrictEqual(log[0], ['t', 11, 20]);
  assert.deepStrictEqual(log[1], ['d', 16, 0, 16, 16, -16, -32, 32, 32]);
  log.length = 0;
  Dot.draw(ctx, frame, 0, 0, { scale: 2, flip: true });
  assert.deepStrictEqual(log[1], ['s', -1, 1]);
  assert.deepStrictEqual(log[2], ['d', 16, 0, 16, 16, -32, 0, 32, 32]); // 反転後 0〜32 に出る
});

test('ドット絵はキャンバスにして覚えておく', () => {
  let made = 0;
  Dot.setCanvasMaker((w, h) => { made++; return { width: w, height: h, getContext: () => ({ createImageData: (W, H) => ({ data: new Uint8ClampedArray(W * H * 4) }), putImageData() {} }) }; });
  const sp = Dot.parse(['a'], { a: '#fff' });
  const c1 = Dot.toCanvas(sp), c2 = Dot.toCanvas(sp);
  assert.strictEqual(c1, c2); assert.strictEqual(made, 1);
});

test('偽の透明 (白・市松もよう) を見つけて、背景をぬく', () => {
  const ok = img(8, 8, () => [0, 0, 0, 0]);
  assert.deepStrictEqual(Dot.checkBackground(ok), { ok: true });
  // 白い背景のまんなかに赤い四角
  const white = img(8, 8, (x, y) => (x >= 3 && x <= 4 && y >= 3 && y <= 4 ? [255, 0, 0, 255] : [255, 255, 255, 255]));
  const r = Dot.checkBackground(white);
  assert.strictEqual(r.ok, false); assert.strictEqual(r.reason, 'solid'); assert.strictEqual(r.color, '#ffffff');
  assert.strictEqual(Dot.removeBackground(white), 60);
  assert.deepStrictEqual(at(white, 3, 3), [255, 0, 0, 255]);
  assert.strictEqual(white.data[3], 0);
  // 市松 (2 マスごとに白と灰)
  const chk = img(16, 16, (x, y) => (x >= 6 && x <= 9 && y >= 6 && y <= 9 ? [20, 40, 200, 255] : (((x >> 1) + (y >> 1)) % 2 ? [204, 204, 204, 255] : [255, 255, 255, 255])));
  assert.strictEqual(Dot.checkBackground(chk).reason, 'checker');
  Dot.removeBackground(chk);
  assert.strictEqual(chk.data[3], 0);
  assert.strictEqual(at(chk, 2, 0)[3], 0, '灰のマスもぬける');
  assert.deepStrictEqual(at(chk, 7, 7), [20, 40, 200, 255]);
});

test('近い色にそろえる・粗くする', () => {
  const im = img(4, 1, (x) => [[10, 10, 10, 255], [250, 250, 245, 255], [120, 190, 20, 255], [0, 0, 0, 0]][x]);
  Dot.quantize(im, Dot.PALETTES.gameboy);
  for (let x = 0; x < 3; x++) assert.ok(Dot.PALETTES.gameboy.includes(Dot.hex(...at(im, x, 0).slice(0, 3))));
  assert.strictEqual(at(im, 3, 0)[3], 0, '透明はそのまま');
  const big = img(4, 4, (x, y) => [x * 60, y * 60, 0, 255]);
  Dot.pixelate(big, 2);
  assert.deepStrictEqual(at(big, 1, 1), at(big, 0, 0));
  assert.notDeepStrictEqual(at(big, 2, 0), at(big, 0, 0));
});
