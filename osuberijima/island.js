/*
 * island.js — 計算ずみの島 (island-<印>.bin) を読む・作る。DOM を触らない。
 *
 * もとは、開くたびに 1537 x 1537 点の高さを全部計算し直していて、「島をつくっています ◯%」で待たされた。
 * 島はいつも同じ形なので、計算した結果をファイルにして持っておき、読むだけにする。
 *   入っている物: 高さ hgt (float32 の中身そのまま。1 ビットも変わらない)・すべり道 TRK の中心線・道のしるし tmask
 *   形: 高さは、左・上・左上から見こんだ値との差にして、桁ごとに並べ、ぜんぶを gzip にする (9.4MB → 約 3MB)
 * 読めなかったとき (古い iOS・ファイルが無い) は load が null になり、app.js が今までどおり計算する。
 *
 * 島の形を変えたら (app.js の MESA・SPOT・TRK・raw・carve など):  node osuberijima/island.test.js --write
 * 作り直しを忘れると、island.test.js が npm test で落ちる。
 */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Island = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // 名前に中身の印が入っている。中身が変われば名前も変わるので、控えが古いままになることはない
  const FILE = 'island-fe2cd569.bin';
  const HEAD = 20;

  /** ファイルを読んでほどく。だめなら null */
  async function load() {
    try {
      let r = null;
      // まず端末の控えを見る (sw.js を通すと、開くたびに「変わっていないか」を通信で確かめて待つ)
      try { r = await caches.match('./' + FILE); } catch (e) { /* 控えが使えない */ }
      if (!r) r = await fetch('./' + FILE);
      if (!r.ok) return null;
      return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    } catch (e) { return null; }
  }

  /** ほどいた中身を hgt・tmask に入れ、すべり道の中心線 [[x,z,高さ]…] を 3 本返す。中身がおかしければ null (何も書かない) */
  function unpack(b, W, hgt, tmask) {
    const n = W * W;
    if (!b || b.length < HEAD) return null;
    const v = new DataView(b.buffer, b.byteOffset, b.length), q = [1, 2, 3].map((i) => v.getUint32(i * 4, true)), m = v.getUint32(16, true);
    if (v.getUint32(0, true) !== n || b.length !== HEAD + n * 4 + (q[0] + q[1] + q[2]) * 24 + m * 8) return null;
    const I = new Int32Array(n), F = new Int32Array(hgt.buffer, hgt.byteOffset, n), a = HEAD, c = a + n, d = c + n, e = d + n;
    for (let k = 0, j = 0; j < W; j++) for (let i = 0; i < W; i++, k++) {
      const u = b[a + k] | b[c + k] << 8 | b[d + k] << 16 | b[e + k] << 24;
      const x = ((u >>> 1 ^ -(u & 1)) + (i && j ? I[k - 1] + I[k - W] - I[k - W - 1] : 0)) | 0;
      I[k] = x; F[k] = x < 0 ? -x | 0x80000000 : x;
    }
    let o = HEAD + n * 4;
    const L = q.map((c) => Array.from({ length: c }, () => { const p = [v.getFloat64(o, true), v.getFloat64(o + 8, true), v.getFloat64(o + 16, true)]; o += 24; return p; }));
    const M = new Int32Array(tmask.buffer, tmask.byteOffset, n);
    for (let k = 0; o < b.length; o += 8) { k += v.getUint32(o, true); M[k] = v.getInt32(o + 4, true); }
    return L;
  }

  /** unpack の逆 (作るときだけ使う) */
  function pack(W, hgt, tmask, lines) {
    const n = W * W, F = new Int32Array(hgt.buffer, hgt.byteOffset, n), M = new Int32Array(tmask.buffer, tmask.byteOffset, n), on = [];
    for (let k = 0; k < n; k++) if (M[k]) on.push(k);
    const b = new Uint8Array(HEAD + n * 4 + lines.reduce((a, l) => a + l.length, 0) * 24 + on.length * 8), v = new DataView(b.buffer);
    [n, ...lines.map((l) => l.length), on.length].forEach((x, i) => v.setUint32(i * 4, x, true));
    const I = new Int32Array(n);
    for (let k = 0, j = 0; j < W; j++) for (let i = 0; i < W; i++, k++) {
      const f = F[k], x = f < 0 ? -(f & 0x7fffffff) | 0 : f; I[k] = x;
      const r = (x - (i && j ? I[k - 1] + I[k - W] - I[k - W - 1] : 0)) | 0, u = r << 1 ^ r >> 31;
      for (let p = 0; p < 4; p++) b[HEAD + p * n + k] = u >>> (p * 8);
    }
    let o = HEAD + n * 4;
    for (const l of lines) for (const p of l) for (const x of p) { v.setFloat64(o, x, true); o += 8; }
    let z = 0; for (const k of on) { v.setUint32(o, k - z, true); v.setInt32(o + 4, M[k], true); z = k; o += 8; }
    return b;
  }
  return { FILE, load, unpack, pack };
});
