/*!
 * dot.js — ドット絵の道具箱 (文字で描くドット絵・絵の切り分け・アニメ・色替え・背景ぬき。window.Dot)
 *
 *   // 1. 文字で描く (1 文字 = 1 マス。'.' と ' ' は透明)
 *   const slime = Dot.parse([
 *     '..aaaa..',
 *     '.abbbba.',
 *     'abwbbwba',
 *     'abbbbbba',
 *     '.aaaaaa.' ], { a: '#1b5e20', b: '#66bb6a', w: '#ffffff' });
 *   Dot.draw(ctx, slime, x, y, { scale: 6, flip: true, outline: '#000' });   // にじまない (smoothing を切る)
 *
 *   // 2. 絵 (png) を読み込んで切り分ける
 *   const imgs = await Dot.load({ hero: './hero.png' }, (done, all) => bar(done / all));
 *   const walk = Dot.anim(Dot.sheet(imgs.hero, 16, 16).slice(0, 4), 8);   // 1 秒に 8 コマ
 *   walk.update(dt);  Dot.draw(ctx, walk.frame, x, y, { scale: 4 });
 *
 *   // 3. 色替え・背景ぬき・レトロ化
 *   const red = Dot.recolor(slime, { '#66bb6a': '#ef5350' });
 *   Dot.checkBackground(imageData)  → { ok, reason }   // 「透明のつもりの白・市松もよう」を見つける
 *   Dot.removeBackground(imageData)                     // 四すみの色とつながった所を透明に
 *   Dot.quantize(imageData, Dot.PALETTES.famicom)       // 近い色にそろえる (画質切りかえ)
 *
 * 画像データ (imageData) は { width, height, data: RGBA の並び } なら何でもよい。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Dot = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';

  /* ------------------------------------------------------------ 色 */
  function rgba(c) {
    if (c == null) return [0, 0, 0, 0];
    if (Array.isArray(c)) return [c[0], c[1], c[2], c[3] == null ? 255 : c[3]];
    const s = String(c).trim().toLowerCase();
    if (s === 'transparent') return [0, 0, 0, 0];
    let m = /^#([0-9a-f]{3,8})$/.exec(s);
    if (m) {
      let h = m[1];
      if (h.length === 3 || h.length === 4) h = h.split('').map((x) => x + x).join('');
      if (h.length !== 6 && h.length !== 8) throw new Error('Dot: 色が読めない: ' + c);
      return [0, 2, 4, 6].map((i) => (i < h.length ? parseInt(h.substr(i, 2), 16) : 255));
    }
    m = /^rgba?\(([^)]+)\)$/.exec(s);
    if (m) { const p = m[1].split(',').map((x) => parseFloat(x)); return [p[0], p[1], p[2], p[3] == null ? 255 : Math.round(p[3] * 255)]; }
    throw new Error('Dot: 色が読めない: ' + c);
  }
  const hex = (r, g, b) => '#' + [r, g, b].map((v) => ('0' + Math.round(v).toString(16)).slice(-2)).join('');

  /* ------------------------------------------------------------ 文字で描く */
  /** rows: 文字列の並び、palette: { 文字: 色 }。返す: { w, h, data: Uint8ClampedArray RGBA, key } */
  function parse(rows, palette) {
    const pal = palette || {};
    const h = rows.length, w = Math.max(0, ...rows.map((r) => [...r].length));
    const data = new Uint8ClampedArray(w * h * 4);
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.' || ch === ' ') return;
        if (!(ch in pal)) throw new Error(`Dot: 「${ch}」の色が無い (${y + 1} 行目)`);
        const c = rgba(pal[ch]);
        data.set(c, (y * w + x) * 4);
      });
    });
    return { w, h, data, key: 'p' + (++uid) };
  }
  let uid = 0;

  /** 画像データ (imageData) をドット絵として使う */
  function fromImageData(img) {
    return { w: img.width, h: img.height, data: new Uint8ClampedArray(img.data), key: 'i' + (++uid) };
  }

  /** 色を入れかえた新しいドット絵。map: { '#元': '#新' } */
  function recolor(sp, map) {
    const pairs = Object.keys(map).map((k) => [rgba(k), rgba(map[k])]);
    const data = new Uint8ClampedArray(sp.data);
    for (let i = 0; i < data.length; i += 4) {
      for (const [a, b] of pairs) {
        if (data[i] === a[0] && data[i + 1] === a[1] && data[i + 2] === a[2] && data[i + 3] === a[3]) { data.set(b, i); break; }
      }
    }
    return { w: sp.w, h: sp.h, data, key: 'r' + (++uid) };
  }

  /** 左右反転 (データとして) */
  function flipX(sp) {
    const data = new Uint8ClampedArray(sp.data.length);
    for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) {
      const s = (y * sp.w + x) * 4, d = (y * sp.w + (sp.w - 1 - x)) * 4;
      data[d] = sp.data[s]; data[d + 1] = sp.data[s + 1]; data[d + 2] = sp.data[s + 2]; data[d + 3] = sp.data[s + 3];
    }
    return { w: sp.w, h: sp.h, data, key: 'f' + (++uid) };
  }

  /** 1 マス外側にふちを付けた新しいドット絵 (w, h は 2 ずつ大きくなる) */
  function outline(sp, color) {
    const c = rgba(color || '#000');
    const w = sp.w + 2, h = sp.h + 2;
    const data = new Uint8ClampedArray(w * h * 4);
    const solid = (x, y) => x >= 0 && y >= 0 && x < sp.w && y < sp.h && sp.data[(y * sp.w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const sx = x - 1, sy = y - 1, d = (y * w + x) * 4;
      if (solid(sx, sy)) { data.set(sp.data.subarray((sy * sp.w + sx) * 4, (sy * sp.w + sx) * 4 + 4), d); continue; }
      if (solid(sx - 1, sy) || solid(sx + 1, sy) || solid(sx, sy - 1) || solid(sx, sy + 1)) data.set(c, d);
    }
    return { w, h, data, key: 'o' + (++uid) };
  }

  /* ------------------------------------------------------------ 描く (ブラウザ) */
  let makeCanvas = (w, h) => {
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  };
  const cache = new Map();
  const CACHE_MAX = 256;

  /** ドット絵 → 等倍のキャンバス (作ったものは覚えておく) */
  function toCanvas(sp) {
    if (!sp.data) return sp; // もう画像・キャンバス・切り分けた絵
    let c = cache.get(sp.key);
    if (c) return c;
    c = makeCanvas(sp.w, sp.h);
    const x = c.getContext('2d');
    const id = x.createImageData(sp.w, sp.h);
    id.data.set(sp.data);
    x.putImageData(id, 0, 0);
    cache.set(sp.key, c);
    if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
    return c;
  }

  /**
   * ctx に描く。sp はドット絵・画像・キャンバス・sheet の 1 コマ。
   * opts: scale (何倍), flip (左右反転), flipY, alpha, anchor: 'tl' 左上 | 'c' まんなか | 'b' 足もと (下のまんなか), rotate (ラジアン)
   * 位置は整数に丸める (にじみ防止)。
   */
  function draw(ctx, sp, x, y, opts) {
    const o = opts || {};
    const s = o.scale || 1;
    let src = sp, sx = 0, sy = 0, sw, sh;
    if (sp && sp.image) { src = sp.image; sx = sp.x; sy = sp.y; sw = sp.w; sh = sp.h; }
    else { src = toCanvas(sp); sw = sp.w != null ? sp.w : src.width; sh = sp.h != null ? sp.h : src.height; }
    const dw = sw * s, dh = sh * s;
    const an = o.anchor || 'tl';
    let ox = 0, oy = 0;
    if (an === 'c') { ox = -dw / 2; oy = -dh / 2; } else if (an === 'b') { ox = -dw / 2; oy = -dh; }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    ctx.translate(Math.round(x), Math.round(y));
    if (o.rotate) ctx.rotate(o.rotate);
    if (o.flip || o.flipY) ctx.scale(o.flip ? -1 : 1, o.flipY ? -1 : 1);
    const fx = o.flip ? -ox - dw : ox, fy = o.flipY ? -oy - dh : oy;
    ctx.drawImage(src, sx, sy, sw, sh, Math.round(fx), Math.round(fy), dw, dh);
    ctx.restore();
  }

  /** 絵を fw × fh ごとに切り分ける。返す: [{ image, x, y, w, h }] (左上から右へ、行ごと) */
  function sheet(image, fw, fh, opts) {
    const o = opts || {};
    const W = image.width, H = image.height;
    const gap = o.gap || 0, margin = o.margin || 0;
    const out = [];
    for (let y = margin; y + fh <= H - margin + 0.001; y += fh + gap)
      for (let x = margin; x + fw <= W - margin + 0.001; x += fw + gap) out.push({ image, x, y, w: fw, h: fh });
    return out;
  }

  /** コマ送り。frames は何でも (sheet のコマ・ドット絵)。fps 1 秒のコマ数、loop false で最後で止まる */
  function anim(frames, fps, loop) {
    if (!frames || !frames.length) throw new Error('Dot: コマが無い');
    const a = { frames, fps: fps || 8, loop: loop !== false, t: 0, done: false, index: 0 };
    a.update = (dt) => {
      if (!(dt > 0) || !isFinite(dt)) return a;
      a.t += dt;
      let i = Math.floor(a.t * a.fps);
      if (a.loop) i %= frames.length; else if (i >= frames.length) { i = frames.length - 1; a.done = true; }
      a.index = i;
      return a;
    };
    a.reset = () => { a.t = 0; a.index = 0; a.done = false; return a; };
    Object.defineProperty(a, 'frame', { get: () => frames[a.index] });
    return a;
  }

  /** 絵をまとめて読み込む。srcs は { 名前: アドレス } か [アドレス]。onProgress(済んだ数, 全部) */
  function load(srcs, onProgress) {
    const names = Array.isArray(srcs) ? srcs.map((_, i) => i) : Object.keys(srcs);
    const out = Array.isArray(srcs) ? [] : {};
    let done = 0;
    const tell = () => { if (onProgress) onProgress(done, names.length); };
    tell();
    return Promise.all(names.map((k) => new Promise((res, rej) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { out[k] = img; done++; tell(); res(); };
      img.onerror = () => rej(new Error('Dot: 絵が読めない: ' + srcs[k]));
      img.src = srcs[k];
    }))).then(() => out);
  }

  /* ------------------------------------------------------------ 背景 (偽の透明) */
  const px = (img, x, y) => { const i = (y * img.width + x) * 4; return [img.data[i], img.data[i + 1], img.data[i + 2], img.data[i + 3]]; };
  const close = (a, b, tol) => Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol;

  /**
   * 「透明のつもりが白い/市松もようの背景つき」の絵を見つける (AI が作った絵によくある落とし穴)。
   * 返す: { ok: true } か { ok: false, reason: 'checker' | 'solid', color }
   */
  function checkBackground(img, tol) {
    const t = tol == null ? 12 : tol;
    const W = img.width, H = img.height;
    const corners = [px(img, 0, 0), px(img, W - 1, 0), px(img, 0, H - 1), px(img, W - 1, H - 1)];
    if (corners.some((c) => c[3] < 16)) return { ok: true };
    // 市松: 上のふちに、明るい灰と白が数マスごとに入れかわる
    const row = [];
    for (let x = 0; x < W; x++) row.push(px(img, x, 0));
    const lum = row.map((c) => (c[0] + c[1] + c[2]) / 3);
    const flat = row.every((c) => Math.abs(c[0] - c[1]) < 10 && Math.abs(c[1] - c[2]) < 10);
    let flips = 0;
    for (let x = 1; x < W; x++) if (Math.abs(lum[x] - lum[x - 1]) > 15) flips++;
    if (flat && flips >= 4 && Math.min(...lum) > 150) return { ok: false, reason: 'checker' };
    if (corners.every((c) => close(c, corners[0], t))) return { ok: false, reason: 'solid', color: hex(corners[0][0], corners[0][1], corners[0][2]) };
    return { ok: true };
  }

  /**
   * 四すみからつながっている背景を透明にする (その場で書きかえる)。
   * 市松もようは明るい灰と白の両方を背景とみなす。返す: 透明にしたマスの数
   */
  function removeBackground(img, tol) {
    const t = tol == null ? 24 : tol;
    const W = img.width, H = img.height, d = img.data;
    const chk = checkBackground(img, 12);
    const seeds = [px(img, 0, 0), px(img, W - 1, 0), px(img, 0, H - 1), px(img, W - 1, H - 1)];
    const isBg = (c) => c[3] > 0 && (chk.reason === 'checker'
      ? Math.abs(c[0] - c[1]) < 12 && Math.abs(c[1] - c[2]) < 12 && c[0] > 150
      : seeds.some((s) => close(c, s, t)));
    const seen = new Uint8Array(W * H);
    const stack = [];
    for (const [x, y] of [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]]) stack.push(y * W + x);
    let n = 0;
    while (stack.length) {
      const p = stack.pop();
      if (seen[p]) continue;
      seen[p] = 1;
      const x = p % W, y = (p - x) / W;
      if (!isBg(px(img, x, y))) continue;
      d[p * 4 + 3] = 0; n++;
      if (x > 0) stack.push(p - 1);
      if (x < W - 1) stack.push(p + 1);
      if (y > 0) stack.push(p - W);
      if (y < H - 1) stack.push(p + W);
    }
    return n;
  }

  /* ------------------------------------------------------------ 色をそろえる */
  const PALETTES = {
    /* ファミコンふう 25 色 (よく使う色だけ選んだもの) */
    famicom: ['#000000', '#fcfcfc', '#bcbcbc', '#7c7c7c', '#a4e4fc', '#3cbcfc', '#0078f8', '#0000fc', '#b8b8f8', '#6888fc', '#0058f8',
      '#d8b8f8', '#9878f8', '#6844fc', '#f8b8f8', '#f878f8', '#d800cc', '#f8a4c0', '#f85898', '#e40058', '#f0d0b0', '#f87858', '#f83800', '#a81000', '#fce0a8'],
    /* ゲームボーイふう 4 色 */
    gameboy: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
    /* 白黒 */
    mono: ['#000000', '#ffffff'],
    /* やわらかい 16 色 */
    pastel: ['#2b2b3b', '#fdfdf8', '#ffb3ba', '#ffdfba', '#ffffba', '#baffc9', '#bae1ff', '#d5baff', '#ff8fa3', '#ffc078', '#c9e265', '#69d2e7', '#a29bfe', '#8d6e63', '#cfd8dc', '#78909c']
  };

  /** 近い色にそろえる (その場で書きかえる)。dither true で ふるい印刷のような点々 */
  function quantize(img, palette, opts) {
    const o = opts || {};
    const pal = (palette || PALETTES.famicom).map(rgba);
    const d = img.data, W = img.width;
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      let r = d[i], g = d[i + 1], b = d[i + 2];
      if (o.dither) {
        const p = i / 4, x = p % W, y = (p - x) / W;
        const k = (bayer[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * (o.dither === true ? 32 : o.dither);
        r += k; g += k; b += k;
      }
      let best = 0, bd = Infinity;
      for (let j = 0; j < pal.length; j++) {
        const c = pal[j];
        // 人の目に合わせた重み (緑に敏感)
        const dd = 2 * (r - c[0]) * (r - c[0]) + 4 * (g - c[1]) * (g - c[1]) + 3 * (b - c[2]) * (b - c[2]);
        if (dd < bd) { bd = dd; best = j; }
      }
      d[i] = pal[best][0]; d[i + 1] = pal[best][1]; d[i + 2] = pal[best][2];
      if (o.alpha !== false) d[i + 3] = d[i + 3] < 128 ? 0 : 255;
    }
    return img;
  }

  /** 粗いドットにする (size マスずつ同じ色に。その場で書きかえる) */
  function pixelate(img, size) {
    const s = Math.max(1, size | 0), W = img.width, H = img.height, d = img.data;
    for (let by = 0; by < H; by += s) for (let bx = 0; bx < W; bx += s) {
      const i0 = (by * W + bx) * 4;
      for (let y = by; y < Math.min(H, by + s); y++) for (let x = bx; x < Math.min(W, bx + s); x++) {
        const i = (y * W + x) * 4;
        d[i] = d[i0]; d[i + 1] = d[i0 + 1]; d[i + 2] = d[i0 + 2]; d[i + 3] = d[i0 + 3];
      }
    }
    return img;
  }

  return {
    parse, fromImageData, recolor, flipX, outline, toCanvas, draw, sheet, anim, load,
    checkBackground, removeBackground, quantize, pixelate, PALETTES, rgba, hex,
    /** テストや特別な環境で、キャンバスの作り方を差しかえる */
    setCanvasMaker: (f) => { makeCanvas = f; cache.clear(); },
    VERSION
  };
});
