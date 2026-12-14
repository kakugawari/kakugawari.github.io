/*!
 * gamen.js — 画面とキャンバスの道具箱 (window.Gamen)
 *
 *   const g = Gamen.fit(canvas, { maxRatio: 2 });     // キャンバスを、置いた箱の大きさにぴったり合わせる
 *   g.ctx  … 2D の筆 (CSS の px で描ける。画素の倍率は中でかけてある)
 *   g.w, g.h  … CSS の px の幅と高さ      g.ratio … 画素の倍率
 *   g.onResize = (w, h) => { ... };      // 大きさが変わったとき (0 の時は呼ばない)
 *   const p = g.toLocal(e.clientX, e.clientY);   // 指の位置 → キャンバスの中の位置
 *
 *   const v = Gamen.virtual(g, 360, 640);  // 360x640 の「決めた大きさ」で描き、画面には収まるよう拡大
 *   v.begin(); ...描く... v.end();         // v.toVirtual(x, y) で指の位置 → 決めた大きさの座標
 *
 *   const layer = Gamen.layer(200, 200, g.ratio);   // 裏の絵 (オフスクリーン)。一度描いて何度も貼る
 *   Gamen.text(ctx, 'クリア！', x, y, { size: 40, fill: '#fff', stroke: '#222', width: 8 });  // 縁取り文字
 *   Gamen.safeArea()  → { top, right, bottom, left }  (iPhone の切り欠き・ホームバーのぶん)
 *
 * 落とし穴 (CLAUDE.md) をここで引き受ける:
 *  - 画面の大きさが一瞬 0 で来る → 0 のときは前の大きさのまま (組み直さない)
 *  - 画素の倍率を上げすぎると遅い端末で重い (塗る面積が効く) → maxRatio で上限 (既定 2)
 *  - 縁取り文字の縁が字の上にかかって白く抜ける → 縁を先に太く塗り、字をあとから重ねる (paint-order: stroke fill と同じ)
 *  - 半透明の物を重ねて描くと、ふちが透けて輪が見える → layer() に不透明で描いてから、絵ごと薄めて貼る
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Gamen = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  const g = typeof globalThis !== 'undefined' ? globalThis : {};

  /** 画素の倍率。端末の倍率を max で止める (iPhone は 3 だが、2 で十分きれいで、塗る面積は 4/9) */
  function pixelRatio(dpr, max) {
    const d = dpr > 0 && isFinite(dpr) ? dpr : 1;
    return Math.max(1, Math.min(d, max || 2));
  }

  /** 中に収める (余白が出る) / 覆う (はみ出す) ときの倍率と位置 */
  function contain(sw, sh, dw, dh) {
    const s = Math.min(dw / sw, dh / sh);
    return { scale: s, x: (dw - sw * s) / 2, y: (dh - sh * s) / 2, w: sw * s, h: sh * s };
  }
  function cover(sw, sh, dw, dh) {
    const s = Math.max(dw / sw, dh / sh);
    return { scale: s, x: (dw - sw * s) / 2, y: (dh - sh * s) / 2, w: sw * s, h: sh * s };
  }

  /** 大きさを決める (0 なら null = 前のまま) */
  function sizeFor(cssW, cssH, ratio) {
    if (!(cssW >= 1 && cssH >= 1)) return null;
    return { w: cssW, h: cssH, pw: Math.round(cssW * ratio), ph: Math.round(cssH * ratio) };
  }

  /**
   * キャンバスを、置いた箱 (CSS で決めた大きさ) にぴったり合わせる。
   * opts: maxRatio (既定 2)、ratio (決め打ち)、alpha (false なら不透明の筆。少し速い)、
   *       smooth (false ならドット絵向きにぼかさない)、onResize(w, h, ratio)
   */
  function fit(canvas, opts) {
    const o = opts || {};
    const ctx = canvas.getContext('2d', o.alpha === false ? { alpha: false } : undefined);
    const api = {
      canvas, ctx, w: 0, h: 0, ratio: 1, onResize: o.onResize || null,
      /** 今の箱の大きさを読み直して合わせる。変わったら true */
      resize() {
        const r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { width: canvas.clientWidth, height: canvas.clientHeight };
        const ratio = o.ratio || pixelRatio(g.devicePixelRatio, o.maxRatio);
        const s = sizeFor(r.width, r.height, ratio);
        if (!s) return false; // 0 のときは前のまま (回転中などに一瞬 0 で来る)
        if (s.w === api.w && s.h === api.h && ratio === api.ratio && canvas.width === s.pw && canvas.height === s.ph) return false;
        api.w = s.w; api.h = s.h; api.ratio = ratio;
        canvas.width = s.pw; canvas.height = s.ph;
        api.reset();
        if (api.onResize) api.onResize(api.w, api.h, api.ratio);
        return true;
      },
      /** 筆の向きと倍率を戻す (CSS の px で描ける状態) */
      reset() {
        ctx.setTransform(canvas.width / (api.w || 1), 0, 0, canvas.height / (api.h || 1), 0, 0);
        if (o.smooth === false) ctx.imageSmoothingEnabled = false;
      },
      clear(color) {
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (color) { ctx.fillStyle = color; ctx.fillRect(0, 0, canvas.width, canvas.height); } else ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      },
      /** 指の位置 (clientX, clientY) → キャンバスの中の位置 (CSS の px) */
      toLocal(cx, cy) {
        const r = canvas.getBoundingClientRect();
        return { x: (cx - r.left) * (api.w / (r.width || 1)), y: (cy - r.top) * (api.h / (r.height || 1)) };
      },
      destroy() { if (ro) ro.disconnect(); if (g.removeEventListener) g.removeEventListener('resize', onWin); }
    };
    let ro = null;
    const onWin = () => api.resize();
    if (g.ResizeObserver) { ro = new g.ResizeObserver(() => api.resize()); ro.observe(canvas); }
    if (g.addEventListener) g.addEventListener('resize', onWin);
    api.resize();
    return api;
  }

  /**
   * 決めた大きさ (vw x vh) で描き、画面にはそのまま収める。mode 'contain' (既定。余白が出る) / 'cover' (はみ出す)。
   * 描く前に begin()、描いたら end()。指の位置は toVirtual(clientX, clientY)。
   */
  function virtual(fitted, vw, vh, mode) {
    const api = {
      vw, vh, mode: mode || 'contain', box: null,
      calc() { api.box = (api.mode === 'cover' ? cover : contain)(vw, vh, fitted.w || vw, fitted.h || vh); return api.box; },
      begin() { const b = api.calc(); const c = fitted.ctx; c.save(); c.translate(b.x, b.y); c.scale(b.scale, b.scale); return c; },
      end() { fitted.ctx.restore(); },
      toVirtual(cx, cy) { const p = fitted.toLocal(cx, cy); const b = api.calc(); return { x: (p.x - b.x) / b.scale, y: (p.y - b.y) / b.scale }; },
      fromLocal(x, y) { const b = api.calc(); return { x: (x - b.x) / b.scale, y: (y - b.y) / b.scale }; }
    };
    return api;
  }

  /** 裏の絵 (オフスクリーン canvas)。w, h は CSS の px。ratio をかけた画素で作り、筆は CSS の px で描ける */
  function layer(w, h, ratio, make) {
    const r = ratio || 1;
    let c;
    if (make) c = make(Math.ceil(w * r), Math.ceil(h * r));
    else if (typeof document !== 'undefined') { c = document.createElement('canvas'); c.width = Math.ceil(w * r); c.height = Math.ceil(h * r); }
    else if (g.OffscreenCanvas) c = new g.OffscreenCanvas(Math.ceil(w * r), Math.ceil(h * r));
    else throw new Error('layer: canvas を作れない');
    const ctx = c.getContext('2d');
    ctx.setTransform(r, 0, 0, r, 0, 0);
    return { canvas: c, ctx, w, h, ratio: r,
      /** 筆 ctx へ、(x, y) に w x h で貼る。alpha で絵ごと薄める */
      drawTo(dst, x, y, alpha) { dst.save(); if (alpha != null) dst.globalAlpha *= alpha; dst.drawImage(c, x || 0, y || 0, w, h); dst.restore(); },
      clear() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.restore(); } };
  }

  /**
   * 縁取り文字。縁を先に (幅 width の倍で) 塗り、字をあとから重ねる。縁が字の中にかからない。
   * o: size, font (既定 太い丸ゴシック系), fill, stroke, width (縁の太さ。見える太さ), align, baseline, shadow
   */
  function text(ctx, str, x, y, opts) {
    const o = opts || {};
    const size = o.size || 24;
    ctx.save();
    ctx.font = (o.weight || '800') + ' ' + size + 'px ' + (o.font || '"Hiragino Maru Gothic ProN", "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif');
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.baseline || 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = size * 0.25; ctx.shadowOffsetY = size * 0.06; }
    const lines = String(str).split('\n');
    const lh = size * (o.lineHeight || 1.25);
    const y0 = y - (lines.length - 1) * lh / 2;
    lines.forEach((ln, i) => {
      if (o.stroke && (o.width == null || o.width > 0)) { ctx.strokeStyle = o.stroke; ctx.lineWidth = (o.width == null ? size * 0.18 : o.width) * 2; ctx.strokeText(ln, x, y0 + i * lh); }
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = o.fill || '#fff'; ctx.fillText(ln, x, y0 + i * lh);
    });
    ctx.restore();
  }

  /** iPhone の安全域 (切り欠き・ホームバー) の px。CSS の env() を小さな箱で読む */
  function safeArea() {
    if (typeof document === 'undefined' || !document.body) return { top: 0, right: 0, bottom: 0, left: 0 };
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    document.body.appendChild(d);
    const s = getComputedStyle(d);
    const out = { top: parseFloat(s.paddingTop) || 0, right: parseFloat(s.paddingRight) || 0, bottom: parseFloat(s.paddingBottom) || 0, left: parseFloat(s.paddingLeft) || 0 };
    d.remove();
    return out;
  }

  /** 画面の向き。'tate' (縦) / 'yoko' (横) */
  function orientation(w, h) { return (w == null ? (g.innerWidth || 0) : w) > (h == null ? (g.innerHeight || 0) : h) ? 'yoko' : 'tate'; }

  return { fit, virtual, layer, text, safeArea, orientation, pixelRatio, contain, cover, sizeFor, VERSION };
});
