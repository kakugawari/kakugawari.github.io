/*!
 * yubi.js — 指の操作の道具箱 (window.Yubi)
 *
 *   const y = Yubi.attach(canvas, {
 *     tap(p)        { ... },   // ちょんと触って離した
 *     longPress(p)  { ... },   // 押したまま (既定 0.5 秒)
 *     dragStart(p)  { ... },   // 動かし始めた
 *     drag(p)       { ... },   // 動かしている (p.dx, p.dy は押した所から、p.mx, p.my は前の回から)
 *     dragEnd(p)    { ... },   // 離した
 *     swipe(s)      { ... },   // はじいた。s.dir は 'up' 'down' 'left' 'right'、s.speed (px/秒)、s.power (0〜1)
 *     down(p) / up(p)         // 触った・離した (毎回)
 *   });
 *   p.x, p.y は要素の中の位置 (CSS の px)。y.destroy() で外す。
 *
 *   const s = Yubi.stick(el, { change(dir, v) { ... } });   // 画面の十字キー (ジョイスティック)。dir は 'up' 'down' 'left' 'right' か null
 *   s.dir, s.x, s.y (-1〜1)                                    // eight: true で ななめ (dir に 'up-left' など) も
 *   Yubi.button(el, { press() { ... }, repeat: true });         // 押しっぱなしで くり返す ボタン (A・B・矢印)
 *
 * 落とし穴 (CLAUDE.md) をここで引き受ける:
 *  - 指が要素の外へ出ると pointermove が来なくなり、押しっぱなしの判定だけ残る → 触った時に setPointerCapture
 *  - iPhone で、なぞると画面ごと動く・2 回たたくと拡大する → touch-action: none と、iOS のジェスチャーを止める
 *  - 上に重ねた層が触るのをふさぐ → 触らせたい要素にだけ付ける。付けた要素が pointer-events: none なら警告
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Yubi = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  const DEFAULTS = {
    tapMove: 10,        // これより動いたら「なぞった」(px)
    tapTime: 350,       // これより長く押していたら tap にしない (ミリ秒)
    longPress: 500,     // 押したまま (ミリ秒)
    swipeMin: 30,       // はじいた とみなす距離 (px)
    swipeSpeed: 300,    // はじいた とみなす、離す直前の速さ (px/秒)
    swipeFull: 2500     // power が 1 になる速さ (px/秒)
  };

  /** 方向。dead より短ければ null。eight なら ななめも ('up-left' など) */
  function direction(dx, dy, dead, eight) {
    const len = Math.hypot(dx, dy);
    if (len < (dead || 0) || len === 0) return null;
    if (eight) {
      const a = Math.atan2(dy, dx); // 右 0、下 +
      const k = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
      return ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'][k];
    }
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }

  /**
   * 指の動きから「タップ・長押し・なぞり・はじき」を見分ける本体。DOM を触らない (node でテストできる)。
   * down(id, x, y, t) / move(id, x, y, t) / up(id, x, y, t) / cancel(id) / tick(t) を呼ぶと、handlers が呼ばれる。
   */
  function Recognizer(handlers, opts) {
    const o = Object.assign({}, DEFAULTS, opts || {});
    const h = handlers || {};
    const fingers = new Map();
    const call = (name, p) => { if (typeof h[name] === 'function') h[name](p); };
    const pub = (f, t) => ({ id: f.id, x: f.x, y: f.y, startX: f.sx, startY: f.sy, dx: f.x - f.sx, dy: f.y - f.sy,
      mx: f.x - f.px, my: f.y - f.py, time: t - f.st, dragging: f.drag, count: fingers.size });

    this.options = o;
    this.fingers = fingers;
    this.down = (id, x, y, t) => {
      const f = { id, x, y, sx: x, sy: y, px: x, py: y, st: t, drag: false, long: false, trail: [[x, y, t]] };
      fingers.set(id, f);
      call('down', pub(f, t));
    };
    this.move = (id, x, y, t) => {
      const f = fingers.get(id);
      if (!f) return;
      f.px = f.x; f.py = f.y; f.x = x; f.y = y;
      f.trail.push([x, y, t]);
      while (f.trail.length > 2 && t - f.trail[0][2] > 100) f.trail.shift(); // 離す直前 0.1 秒ぶんだけ
      if (!f.drag && !f.long && Math.hypot(x - f.sx, y - f.sy) > o.tapMove) { f.drag = true; call('dragStart', pub(f, t)); }
      if (f.drag) call('drag', pub(f, t));
    };
    this.up = (id, x, y, t) => {
      const f = fingers.get(id);
      if (!f) return;
      if (x != null) { f.px = f.x; f.py = f.y; f.x = x; f.y = y; f.trail.push([x, y, t]); }
      fingers.delete(id);
      const p = pub(f, t);
      // 離す直前の速さ (ゆっくり動かして止めてから離したら、はじきではない)
      const tr = f.trail.filter((q) => t - q[2] <= 100);
      const a = tr[0] || [f.x, f.y, t];
      const dtS = Math.max(0.016, (t - a[2]) / 1000);
      const vx = (f.x - a[0]) / dtS, vy = (f.y - a[1]) / dtS;
      p.vx = vx; p.vy = vy;
      const dist = Math.hypot(p.dx, p.dy);
      const speed = Math.hypot(vx, vy);
      if (f.drag) call('dragEnd', p);
      if (dist >= o.swipeMin && speed >= o.swipeSpeed) {
        call('swipe', Object.assign({}, p, { dir: direction(vx, vy), speed, power: Math.min(1, speed / o.swipeFull), angle: Math.atan2(vy, vx) }));
      } else if (!f.drag && !f.long && p.time <= o.tapTime) {
        call('tap', p);
      }
      call('up', p);
    };
    /** 指が取られた (電話・通知・画面の外へ) とき。tap も swipe も出さず、dragEnd と up だけ出す */
    this.cancel = (id) => {
      const f = fingers.get(id); if (!f) return; fingers.delete(id);
      const p = Object.assign(pub(f, f.st), { cancelled: true });
      if (f.drag) call('dragEnd', p);
      call('up', p);
    };
    /** 長押しを見るため、時刻を進める */
    this.tick = (t) => {
      for (const f of fingers.values()) {
        if (!f.drag && !f.long && t - f.st >= o.longPress) { f.long = true; call('longPress', pub(f, t)); }
      }
    };
  }

  /** iOS の「なぞると画面が動く・2 回たたくと拡大」を止める (1 回だけ) */
  let iosStopped = false;
  function stopIosGestures() {
    if (iosStopped || typeof document === 'undefined') return;
    iosStopped = true;
    const stop = (e) => e.preventDefault();
    document.addEventListener('gesturestart', stop, { passive: false });
    document.addEventListener('dblclick', stop, { passive: false });
  }

  function now() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); }

  /** 要素に指の操作をつなぐ */
  function attach(el, handlers, opts) {
    const o = Object.assign({ capture: true, preventScroll: true }, opts || {});
    const rec = new Recognizer(handlers, o);
    if (o.preventScroll) { el.style.touchAction = 'none'; el.style.userSelect = 'none'; el.style.webkitUserSelect = 'none'; el.style.webkitTouchCallout = 'none'; stopIosGestures(); }
    if (typeof getComputedStyle !== 'undefined' && getComputedStyle(el).pointerEvents === 'none' && typeof console !== 'undefined') {
      console.warn('Yubi: この要素は pointer-events: none なので、触っても何も来ない', el);
    }
    const local = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const onDown = (e) => {
      if (e.button != null && e.button > 0) return;
      if (o.capture && el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (err) { /* もう離れている */ } }
      const [x, y] = local(e);
      rec.down(e.pointerId, x, y, e.timeStamp || now());
      if (!timer) timer = setInterval(() => { rec.tick(now()); if (!rec.fingers.size) { clearInterval(timer); timer = null; } }, 50);
      if (o.preventScroll) e.preventDefault();
    };
    const onMove = (e) => { if (!rec.fingers.has(e.pointerId)) return; const [x, y] = local(e); rec.move(e.pointerId, x, y, e.timeStamp || now()); };
    const onUp = (e) => { if (!rec.fingers.has(e.pointerId)) return; const [x, y] = local(e); rec.up(e.pointerId, x, y, e.timeStamp || now()); };
    const onCancel = (e) => rec.cancel(e.pointerId);
    const noMenu = (e) => e.preventDefault();
    let timer = null;
    el.addEventListener('pointerdown', onDown, { passive: false });
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);
    el.addEventListener('lostpointercapture', onCancel);
    el.addEventListener('contextmenu', noMenu);
    return {
      recognizer: rec,
      get touching() { return rec.fingers.size; },
      destroy() {
        el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onCancel);
        el.removeEventListener('lostpointercapture', onCancel); el.removeEventListener('contextmenu', noMenu);
        if (timer) clearInterval(timer);
      }
    };
  }

  /**
   * 十字キー (ジョイスティック) の本体。DOM を触らない。
   * set(dx, dy, radius) で指の位置 (中心から) を渡すと、x, y (-1〜1) と dir が決まる。release() で戻る。
   */
  function Stick(opts) {
    const o = Object.assign({ dead: 0.25, eight: false }, opts || {});
    const s = { x: 0, y: 0, dir: null, active: false };
    s.set = (dx, dy, radius) => {
      const r = radius || 1;
      let x = dx / r, y = dy / r;
      const len = Math.hypot(x, y);
      if (len > 1) { x /= len; y /= len; }
      s.x = x; s.y = y; s.active = true;
      const d = direction(x, y, o.dead, o.eight);
      if (d !== s.dir) { s.dir = d; if (o.change) o.change(d, s); }
      return s;
    };
    s.release = () => { s.x = 0; s.y = 0; s.active = false; if (s.dir !== null) { s.dir = null; if (o.change) o.change(null, s); } return s; };
    return s;
  }

  /** 画面の十字キー。el は丸い台の要素。中に .yubi-knob (つまみ) があれば指について動かす */
  function stick(el, opts) {
    const s = Stick(opts);
    const knob = el.querySelector ? el.querySelector('.yubi-knob') : null;
    const show = () => { if (knob) knob.style.transform = 'translate(' + (s.x * 35) + '%, ' + (s.y * 35) + '%)'; el.dataset.dir = s.dir || ''; };
    const at = (p) => { const r = el.getBoundingClientRect(); s.set(p.x - r.width / 2, p.y - r.height / 2, r.width / 2); show(); };
    const y = attach(el, { down: at, drag: at, up: () => { s.release(); show(); } }, { tapMove: 0 });
    s.destroy = y.destroy;
    return s;
  }

  /**
   * 押しっぱなしで くり返すボタンの本体 (DOM なし)。press() は押した時と、delay 後から every ごと。
   */
  function Repeater(opts) {
    const o = Object.assign({ delay: 350, every: 110, repeat: false }, opts || {});
    let held = false, next = 0;
    return {
      get held() { return held; },
      down(t) { held = true; next = t + o.delay; if (o.press) o.press(); },
      up() { if (held && o.release) o.release(); held = false; },
      tick(t) { if (!held || !o.repeat) return; while (t >= next) { next += o.every; if (o.press) o.press(); } }
    };
  }

  /** 画面のボタン (A・B・矢印)。押した瞬間に反応する (click より速い)。repeat: true で押しっぱなしでくり返す */
  function button(el, opts) {
    const r = Repeater(opts);
    let timer = null;
    const off = () => { r.up(); el.classList.remove('yubi-on'); clearInterval(timer); timer = null; };
    const y = attach(el, {
      down: () => { r.down(now()); el.classList.add('yubi-on'); if (!timer) timer = setInterval(() => r.tick(now()), 30); },
      up: off
    }, { tapMove: 1e9 });
    return { get held() { return r.held; }, destroy() { y.destroy(); off(); } };
  }

  return { attach, stick, button, Recognizer, Stick, Repeater, direction, DEFAULTS, VERSION };
});
