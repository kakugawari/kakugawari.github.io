/*!
 * loop.js — 毎コマの道具箱 (ゲームの心臓。window.Loop)
 *
 *   const loop = Loop.create({
 *     update(dt) { ... },          // ゲームの中身を進める。dt はいつも同じ (既定 1/60 秒)。速い端末でも遅い端末でも同じ動き
 *     draw(alpha, frameDt) { ... } // 描く。毎コマ 1 回。alpha は次の update までの割合 (0〜1、なめらかに見せたいとき)
 *   });
 *   loop.start();
 *   loop.after(1.5, () => ...);    // ゲームの中の時間で 1.5 秒後 (止めている間は進まない)
 *   loop.every(0.5, () => ...);    // 0.5 秒ごと。const id = …; loop.cancel(id) で止める
 *   loop.speed = 0.3;              // スロー (ヒットストップ・決め技の演出)
 *   loop.pause(); loop.resume();
 *
 * 落とし穴 (CLAUDE.md) をここで引き受ける:
 *  - 1 コマ目の dt が負になる (実測 -4.04 秒) → 0〜maxFrame に収める。上だけでなく下も止める
 *  - 裏に回ると requestAnimationFrame が止まり、戻った瞬間に大きな dt が来る → 戻ったら時計を取り直す
 *  - 遅い端末で 1 コマに何十回も update して、さらに遅くなる → 1 コマの回数に上限 (maxSteps)
 *  - 「体感の問題は計測する」→ loop.stats に fps と、重かったコマ (slow) の数を持つ
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Loop = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';

  /** 前と今の時刻 (ミリ秒) から、使ってよい経過秒を出す。負・NaN は 0、大きすぎは max */
  function clampDt(prevMs, nowMs, max) {
    if (prevMs == null || !isFinite(prevMs) || !isFinite(nowMs)) return 0;
    const dt = (nowMs - prevMs) / 1000;
    if (!(dt > 0)) return 0;
    return Math.min(dt, max == null ? 0.1 : max);
  }

  function create(opts) {
    const o = opts || {};
    const g = typeof globalThis !== 'undefined' ? globalThis : {};
    const raf = o.raf || (g.requestAnimationFrame ? g.requestAnimationFrame.bind(g) : (f) => setTimeout(() => f(nowFn()), 16));
    const caf = o.caf || (g.cancelAnimationFrame ? g.cancelAnimationFrame.bind(g) : clearTimeout);
    const nowFn = o.now || (() => (g.performance && g.performance.now ? g.performance.now() : Date.now()));
    const doc = o.document !== undefined ? o.document : (typeof document !== 'undefined' ? document : null);

    let last = null;        // 前のコマの時刻 (ミリ秒)。null なら次のコマで取り直す
    let acc = 0;            // まだ update していない時間
    let handle = null;
    let nextId = 1;
    const timers = [];      // { id, at, every, fn }
    let hiddenPaused = false;

    const loop = {
      step: o.step || 1 / 60,
      maxSteps: o.maxSteps || 5,
      maxFrame: o.maxFrame || 0.1,
      speed: o.speed == null ? 1 : o.speed,
      update: o.update || null,
      draw: o.draw || null,
      running: false,
      paused: false,
      time: 0,              // ゲームの中で進んだ秒 (止めている間・スローでは遅れる)
      frames: 0,
      stats: { fps: 60, slow: 0, worstMs: 0, dropped: 0 },

      start() {
        if (loop.running) return loop;
        loop.running = true;
        last = null;
        handle = raf(frame);
        return loop;
      },
      stop() {
        loop.running = false;
        if (handle != null) caf(handle);
        handle = null;
        return loop;
      },
      pause() { loop.paused = true; return loop; },
      resume() { loop.paused = false; last = null; acc = 0; return loop; },

      after(sec, fn) { const id = nextId++; timers.push({ id, at: loop.time + Math.max(0, sec), every: 0, fn }); return id; },
      every(sec, fn) { if (!(sec > 0)) throw new Error('every: 秒は 0 より大きく'); const id = nextId++; timers.push({ id, at: loop.time + sec, every: sec, fn }); return id; },
      cancel(id) { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); },
      /** ゲームの中の時間で sec 秒待つ (async の中で await loop.wait(1)) */
      wait(sec) { return new Promise((res) => loop.after(sec, res)); },

      /** 1 コマ進める (テストや、自分で時刻を渡したいとき)。nowMs はミリ秒 */
      tick(nowMs) {
        const realDt = clampDt(last, nowMs, loop.maxFrame);
        last = nowMs;
        if (last !== null && realDt > 0) {
          const ms = realDt * 1000;
          loop.stats.fps += ((1 / realDt) - loop.stats.fps) * 0.1;
          if (ms > 25) loop.stats.slow++;
          if (ms > loop.stats.worstMs) loop.stats.worstMs = ms;
        }
        if (!loop.paused) {
          acc += realDt * Math.max(0, loop.speed);
          let n = 0;
          while (acc >= loop.step - 1e-9) {
            if (n >= loop.maxSteps) { loop.stats.dropped += Math.floor(acc / loop.step); acc = 0; break; }
            acc -= loop.step;
            n++;
            loop.time += loop.step;
            runTimers();
            if (loop.update) loop.update(loop.step, loop);
          }
        }
        loop.frames++;
        if (loop.draw) loop.draw(loop.paused ? 0 : Math.min(1, acc / loop.step), realDt, loop);
        return realDt;
      },

      destroy() {
        loop.stop();
        timers.length = 0;
        if (doc && doc.removeEventListener) doc.removeEventListener('visibilitychange', onVis);
      }
    };

    function runTimers() {
      // 呼んでいる途中で足された・消された物があっても崩れないよう、写しで回す
      for (const t of timers.slice()) {
        if (timers.indexOf(t) < 0 || t.at > loop.time + 1e-9) continue;
        if (t.every) { t.at += t.every; } else { timers.splice(timers.indexOf(t), 1); }
        t.fn(loop);
      }
    }

    function frame(t) {
      if (!loop.running) return;
      handle = raf(frame);
      loop.tick(typeof t === 'number' ? t : nowFn());
    }

    // 裏に回ったら止め、戻ったら時計を取り直す (戻った瞬間の大きな dt で、物が飛ばないように)
    function onVis() {
      if (!doc) return;
      if (doc.visibilityState === 'hidden') {
        if (o.pauseWhenHidden !== false && !loop.paused) { hiddenPaused = true; loop.pause(); }
        last = null;
      } else {
        last = null;
        if (hiddenPaused) { hiddenPaused = false; loop.resume(); }
      }
    }
    if (doc && doc.addEventListener) doc.addEventListener('visibilitychange', onVis);
    loop._onVisibility = onVis; // テスト用

    return loop;
  }

  return { create, clampDt, VERSION };
});
