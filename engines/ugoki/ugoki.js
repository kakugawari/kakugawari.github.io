/*!
 * ugoki.js — 動きの道具箱 (イージング・トゥイーン・ゆれ。window.Ugoki)
 *
 *   const U = Ugoki.create();                    // 毎コマ U.update(dt) を呼ぶ (Loop の update の中など)
 *   await U.to(card, { x: 200, scale: 1.2 }, 0.4, { ease: 'outBack' });   // 0.4 秒で動かす。await で終わりを待てる
 *   U.to(btn, { color: '#ffd166' }, 0.3);        // 色 (#rrggbb) も なめらかに
 *   U.to(coin, { y: -40 }, 0.5, { yoyo: true, repeat: 3, delay: 0.1 });
 *   await U.wait(0.5);                           // ゲームの中の時間で待つ
 *   U.cancel(card);                              // その物の動きを止める (いまの値のまま)
 *
 *   const shake = Ugoki.shake();  shake.hit(12, 0.3);   // 画面ゆれ。毎コマ shake.update(dt) → shake.x, shake.y
 *   Ugoki.count(0, 1500, t)                      // 数字を数え上げる (t は 0〜1)
 *   Ugoki.approach(cur, goal, speed, dt)         // 目標へ なめらかに近づく (カメラ・メーター)
 *   Ugoki.ease.outBounce(t) など                  // 0〜1 → 0〜1
 *
 * DOM を動かすときは、位置を left/top で決めて、transform は動き用に空けておく
 * (位置の translate と動きの scale が上書きし合って一瞬とぶ落とし穴。CLAUDE.md)。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Ugoki = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  const PI = Math.PI;

  /* ------------------------------------------------------------ イージング (0〜1 → 0〜1) */
  const outBounce = (t) => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  };
  const ease = {
    linear: (t) => t,
    inQuad: (t) => t * t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    inCubic: (t) => t * t * t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    inOutSine: (t) => -(Math.cos(PI * t) - 1) / 2,
    outSine: (t) => Math.sin((t * PI) / 2),
    inBack: (t) => 2.70158 * t * t * t - 1.70158 * t * t,
    outBack: (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
    outElastic: (t) => (t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * PI) / 3)) + 1),
    outBounce,
    inBounce: (t) => 1 - outBounce(1 - t),
    /** ぽよん (押したボタン・出てきたキャラ)。0 → 1 で 1 を少し越えて戻る */
    pop: (t) => (t >= 1 ? 1 : 1 - Math.cos(t * PI * 2.5) * Math.pow(1 - t, 2.2))
  };

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ------------------------------------------------------------ 色 */
  function parseColor(c) {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c).trim());
    if (!m) return null;
    let h = m[1];
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16));
  }
  const hex2 = (v) => ('0' + Math.round(clamp(v, 0, 255)).toString(16)).slice(-2);
  function mixColor(a, b, t) {
    const A = parseColor(a), B = parseColor(b);
    if (!A || !B) return t < 1 ? a : b;
    return '#' + [0, 1, 2].map((i) => hex2(lerp(A[i], B[i], t))).join('');
  }

  /** 数字を数え上げる (スコア・お金の表示)。整数で返す */
  const count = (from, to, t) => Math.round(lerp(from, to, ease.outCubic(clamp(t, 0, 1))));

  /** 目標へ なめらかに近づく。speed が大きいほど速い (1 秒で残りの何割… ではなく、コマの速さに左右されない形) */
  const approach = (cur, goal, speed, dt) => goal + (cur - goal) * Math.exp(-speed * Math.max(0, dt));

  /** ばね (ぷるん)。state = { v, x } を進める */
  function spring(state, goal, dt, stiff, damp) {
    const k = stiff == null ? 180 : stiff, c = damp == null ? 12 : damp;
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) { state.v += (-(state.x - goal) * k - state.v * c) * h; state.x += state.v * h; }
    return state;
  }

  /* ------------------------------------------------------------ トゥイーン */
  function create() {
    const list = [];
    const waits = [];
    let time = 0;

    function to(target, props, dur, opts) {
      const o = opts || {};
      const e = typeof o.ease === 'function' ? o.ease : ease[o.ease || 'outCubic'];
      if (!e) throw new Error('Ugoki: そんな動き方は無い: ' + o.ease);
      if (o.replace !== false) cancel(target, Object.keys(props));
      let resolve;
      const done = new Promise((r) => { resolve = r; });
      const tw = { target, props, dur: Math.max(0, dur || 0), ease: e, delay: Math.max(0, o.delay || 0), t: 0, from: null,
        yoyo: !!o.yoyo, repeat: o.repeat == null ? 0 : o.repeat, onUpdate: o.onUpdate, onDone: o.onDone, resolve, dead: false, done };
      list.push(tw);
      // 待ち時間が無く長さ 0 なら、その場で終わらせる
      if (tw.dur === 0 && tw.delay === 0) step(tw, 0);
      done.cancel = () => cancelTween(tw);
      return done;
    }

    function start(tw) {
      tw.from = {};
      for (const k of Object.keys(tw.props)) tw.from[k] = tw.target[k];
    }

    function apply(tw, k01) {
      const v = tw.ease(k01);
      for (const k of Object.keys(tw.props)) {
        const a = tw.from[k], b = tw.props[k];
        tw.target[k] = typeof b === 'number' ? lerp(+a || 0, b, v) : mixColor(a, b, clamp(v, 0, 1));
      }
      if (tw.onUpdate) tw.onUpdate(tw.target, k01);
    }

    function finish(tw) {
      tw.dead = true;
      if (tw.onDone) tw.onDone(tw.target);
      tw.resolve(true);
    }

    function step(tw, dt) {
      if (tw.dead) return;
      if (tw.delay > 0) { tw.delay -= dt; if (tw.delay > 0) return; dt = -tw.delay; tw.delay = 0; }
      if (!tw.from) start(tw);
      tw.t += dt;
      if (tw.dur === 0 || tw.t >= tw.dur) {
        if (tw.repeat !== 0) {
          // くり返し。yoyo なら行きと帰り
          const over = tw.dur === 0 ? 0 : tw.t - tw.dur;
          apply(tw, 1);
          if (tw.repeat > 0) tw.repeat--;
          if (tw.yoyo) { const f = tw.from; tw.from = {}; for (const k of Object.keys(tw.props)) tw.from[k] = tw.target[k]; tw.props = f; }
          else for (const k of Object.keys(tw.props)) tw.target[k] = tw.from[k];
          tw.t = 0;
          if (over > 0 && tw.dur > 0) step(tw, Math.min(over, tw.dur));
          return;
        }
        apply(tw, 1);
        finish(tw);
        return;
      }
      apply(tw, tw.t / tw.dur);
    }

    function update(dt) {
      const d = dt > 0 && isFinite(dt) ? dt : 0;
      time += d;
      for (const tw of list.slice()) step(tw, d);
      for (let i = list.length - 1; i >= 0; i--) if (list[i].dead) list.splice(i, 1);
      for (const w of waits.slice()) if (time >= w.at) { waits.splice(waits.indexOf(w), 1); w.res(); }
    }

    function cancelTween(tw) { if (tw.dead) return; tw.dead = true; tw.resolve(false); }
    /** その物の動きを止める (いまの値のまま)。keys を渡すと、その値の動きだけ */
    function cancel(target, keys) {
      for (const tw of list) {
        if (tw.dead || tw.target !== target) continue;
        if (!keys) { cancelTween(tw); continue; }
        const rest = Object.keys(tw.props).filter((k) => !keys.includes(k));
        if (!rest.length) cancelTween(tw);
        else { const p = {}; rest.forEach((k) => { p[k] = tw.props[k]; }); tw.props = p; }
      }
    }
    /** 止めずに、終わりの値まで一気に進める (スキップ) */
    function finishAll(target) {
      for (const tw of list.slice()) if (!tw.dead && (!target || tw.target === target)) { if (!tw.from) start(tw); tw.repeat = 0; apply(tw, 1); finish(tw); }
    }

    return {
      to, update, cancel, finishAll,
      wait: (sec) => new Promise((res) => { waits.push({ at: time + Math.max(0, sec), res }); }),
      get busy() { return list.some((t) => !t.dead); },
      get count() { return list.filter((t) => !t.dead).length; },
      isMoving: (target) => list.some((t) => !t.dead && t.target === target)
    };
  }

  /* ------------------------------------------------------------ ゆれ */
  /** 画面ゆれ。hit(強さ px, 秒) で揺らし、毎コマ update(dt)。x, y を描く前の translate に使う */
  function shake(rng) {
    const r = rng || Math.random;
    const s = { x: 0, y: 0, power: 0, time: 0, total: 0 };
    s.hit = (power, sec) => { s.power = Math.max(s.power * (s.total ? s.time / s.total : 0), power); s.total = s.time = Math.max(0.01, sec || 0.3); return s; };
    s.update = (dt) => {
      if (s.time <= 0) { s.x = s.y = 0; return s; }
      s.time = Math.max(0, s.time - Math.max(0, dt || 0));
      const k = s.power * (s.time / s.total) * (s.time / s.total);
      s.x = (r() * 2 - 1) * k; s.y = (r() * 2 - 1) * k;
      if (s.time === 0) { s.x = s.y = 0; s.power = 0; }
      return s;
    };
    return s;
  }

  return { create, ease, lerp, clamp, count, approach, spring, shake, mixColor, parseColor, VERSION };
});
