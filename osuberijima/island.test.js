/*
 * 計算ずみの島 (island-<印>.bin) が、app.js の計算と 1 ビットも違わないか。
 * 島の形を変えたら作り直す:  node osuberijima/island.test.js --write
 */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const Island = require('./island.js');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'), src = fs.readFileSync(path.join(__dirname, 'island.js'), 'utf8');

/** app.js から島の計算だけを取り出して動かす (画面も 3D も要らない所まで) */
async function build() {
  const cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`app.js に目印が無い: ${i < 0 ? a : b}`); return app.slice(i, j); };
  const code = cut('const {sin,cos', 'if(!gl)') + cut('/* ───────── 行列', '/* ───────── GL 部品') + cut('async function makeIsle', '/* タイトルのボタンは');
  return new Function('$', `'use strict';const room=null;${code};const before=seed;return makeIsle(()=>{}).then(()=>({W,hgt,tmask,TRK,before,after:seed}))`)(() => ({}));
}
const same = (a, b) => Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;
const sign = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);
const files = () => fs.readdirSync(__dirname).filter((f) => /^island-.*\.bin$/.test(f));

if (process.argv.includes('--write')) {
  build().then((s) => {
    const raw = Island.pack(s.W, s.hgt, s.tmask, s.TRK.map((t) => t.L)), name = `island-${sign(raw)}.bin`, z = zlib.gzipSync(raw, { level: 9 });
    for (const f of files()) fs.unlinkSync(path.join(__dirname, f));
    fs.writeFileSync(path.join(__dirname, name), z);
    fs.writeFileSync(path.join(__dirname, 'island.js'), src.replace(/const FILE = '[^']*'/, `const FILE = '${name}'`));
    console.log(`${name}  ${(z.length / 1e6).toFixed(2)} MB`);
  });
} else {
  const test = require('node:test'), assert = require('node:assert');
  const HINT = '島の形を変えたら node osuberijima/island.test.js --write で作り直す';
  test('計算ずみの島が、app.js の計算と 1 ビットも違わない', async () => {
    assert.deepStrictEqual(files(), [Island.FILE], HINT);
    const raw = zlib.gunzipSync(fs.readFileSync(path.join(__dirname, Island.FILE))), s = await build(), n = s.W * s.W;
    assert.strictEqual(Island.FILE, `island-${sign(raw)}.bin`, HINT);
    const hgt = new Float32Array(n), tmask = new Float32Array(n), L = Island.unpack(new Uint8Array(raw), s.W, hgt, tmask);
    assert.ok(L && same(hgt, s.hgt), '高さ: ' + HINT);
    assert.ok(same(tmask, s.tmask), '道のしるし: ' + HINT);
    assert.deepStrictEqual(L, s.TRK.map((t) => t.L), 'すべり道: ' + HINT);
    assert.strictEqual(s.before, s.after, '島の計算が乱数を使うと、計算を飛ばしたとき木や岩の場所が変わる');
  });
  test('中身がおかしいファイルは使わない (app.js が自分で計算する)', () => {
    const raw = new Uint8Array(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, Island.FILE)))), W = 1537, h = new Float32Array(W * W), m = new Float32Array(W * W);
    for (const b of [null, new Uint8Array(3), raw.slice(0, -8), new Uint8Array(raw.length)]) assert.strictEqual(Island.unpack(b, W, h, m), null);
    assert.ok(h.every((v) => v === 0) && m.every((v) => v === 0), '何も書きこまない');
  });
  test('「島をつくっています」で待たせる形に戻っていない', () => {
    const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    assert.ok(!/島をつくっています/.test(html + app), 'アーティファクトから取り込み直したら .tools/port.py を当てる (CLAUDE.md)');
    assert.ok(/island\.js/.test(html) && /Island\.load\(\)/.test(app));
  });
}
