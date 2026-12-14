/*!
 * bamen.js — 場面と会話の道具箱 (場面の切りかえ・文字送り・会話窓・選択肢。window.Bamen)
 *
 *   // 1. 場面 (タイトル → ゲーム → 結果)
 *   const B = Bamen.create({ fade: 0.35, color: '#000' });
 *   B.add('title', { enter(data) {}, leave() {}, update(dt) {}, draw(ctx, w, h) {}, tap(x, y) {} });
 *   B.add('game', { ... });
 *   B.go('title');
 *   B.go('game', { stage: 3 });            // 暗くなる → 入れかわる → 明るくなる。切りかえ中の go は順番待ち
 *   毎コマ: B.update(dt);  B.draw(ctx, w, h);   // 暗幕も描く
 *   指: B.tap(x, y) は いまの場面の tap へ (切りかえ中は捨てる = 二度押し防止)
 *
 *   // 2. 会話窓 (DOM。ふつうの画面の上に重ねる)
 *   const talk = Bamen.talk(document.body, { speed: 30 });
 *   await talk.say('むらびと', 'ようこそ、ほしのむらへ！');   // タップで全部出す → もう一度タップで次へ
 *   const i = await talk.choose('どうする？', ['はなす', 'しらべる', 'やめる']);  // 0, 1, 2
 *   talk.close();
 *   十字キーやボタンから: talk.ok() / talk.move(1) / talk.move(-1)
 *
 *   // 3. 文字送りだけ (キャンバスに自分で描くとき)
 *   const tw = new Bamen.Typewriter('こんにちは。', { speed: 30 });  tw.update(dt);  tw.text / tw.done / tw.skip()
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Bamen = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';

  /* ------------------------------------------------------------ 文字送り */
  class Typewriter {
    /** speed: 1 秒に出す文字数。、。！？ のあとは少し待つ (pause 秒) */
    constructor(text, opts) {
      const o = opts || {};
      this.chars = Array.from(String(text == null ? '' : text));
      this.speed = o.speed || 30;
      this.pause = o.pause == null ? 0.18 : o.pause;
      this.onChar = o.onChar || null;
      this.shown = 0; this.wait = 0; this.acc = 0;
    }
    get done() { return this.shown >= this.chars.length; }
    get text() { return this.chars.slice(0, this.shown).join(''); }
    get full() { return this.chars.join(''); }
    update(dt) {
      if (!(dt > 0) || !isFinite(dt) || this.done) return this;
      let d = Math.min(dt, 1);
      while (d > 0 && !this.done) {
        if (this.wait > 0) { const w = Math.min(this.wait, d); this.wait -= w; d -= w; continue; }
        this.acc += d * this.speed; d = 0;
        while (this.acc >= 1 - 1e-9 && !this.done) {
          this.acc = Math.max(0, this.acc - 1);
          const ch = this.chars[this.shown++];
          if (this.onChar && ch.trim()) this.onChar(ch);
          if ('、。！？!?…\n'.includes(ch) && !this.done) { this.wait = this.pause * (ch === '、' ? 0.5 : 1); d = this.acc / this.speed; this.acc = 0; break; }
        }
      }
      return this;
    }
    skip() { this.shown = this.chars.length; this.wait = 0; return this; }
  }

  /* ------------------------------------------------------------ 場面 */
  function create(opts) {
    const o = opts || {};
    const scenes = {};
    const queue = [];
    let cur = null, curName = null;
    let fade = 0;            // 0 = 明るい, 1 = まっくら
    let phase = 'idle';      // idle | out | in
    let next = null;
    const dur = o.fade == null ? 0.35 : o.fade;
    const color = o.color || '#000';

    function swap(n) {
      if (cur && cur.leave) cur.leave();
      curName = n.name; cur = scenes[n.name];
      if (cur.enter) cur.enter(n.data, n.from);
      if (o.onChange) o.onChange(curName, n.from);
    }

    function go(name, data, opt) {
      if (!scenes[name]) throw new Error('Bamen: そんな場面は無い: ' + name);
      const n = { name, data, from: curName, fade: opt && opt.fade != null ? opt.fade : dur };
      if (phase !== 'idle') { queue.push(n); return; }
      if (!cur || n.fade === 0) { swap(n); return; }
      next = n; phase = 'out';
    }

    function update(dt) {
      const d = dt > 0 && isFinite(dt) ? Math.min(dt, 0.1) : 0;
      if (phase === 'out') {
        fade = Math.min(1, fade + d / (next.fade || 1e-6));
        if (fade >= 1) { swap(next); next = null; phase = 'in'; }
      } else if (phase === 'in') {
        fade = Math.max(0, fade - d / (dur || 1e-6));
        if (fade <= 0) {
          phase = 'idle';
          if (queue.length) { const q = queue.shift(); go(q.name, q.data, { fade: q.fade }); }
        }
      }
      if (cur && cur.update && phase !== 'out') cur.update(d);
    }

    function draw(ctx, w, h) {
      if (cur && cur.draw) cur.draw(ctx, w, h);
      if (fade > 0) {
        ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = color; ctx.fillRect(0, 0, w, h); ctx.restore();
      }
    }

    /** いまの場面の関数を呼ぶ (tap, key など)。切りかえ中は呼ばない */
    function send(kind, ...args) {
      if (phase !== 'idle' || !cur || typeof cur[kind] !== 'function') return undefined;
      return cur[kind](...args);
    }

    return {
      add(name, scene) { scenes[name] = scene || {}; return this; },
      go, update, draw, send,
      tap: (x, y) => send('tap', x, y),
      get name() { return curName; },
      get scene() { return cur; },
      get busy() { return phase !== 'idle'; },
      get fade() { return fade; }
    };
  }

  /* ------------------------------------------------------------ 会話窓 (DOM) */
  const CSS = `
.bamen-talk{position:absolute;left:0;right:0;bottom:0;padding:0 12px calc(12px + env(safe-area-inset-bottom));z-index:50;pointer-events:none;font-family:inherit}
.bamen-talk[hidden]{display:none}
.bamen-box{pointer-events:auto;position:relative;min-height:6.2em;padding:14px 16px 18px;border-radius:14px;background:rgba(20,22,40,.92);color:#fff;border:2px solid rgba(255,255,255,.85);box-shadow:0 4px 18px rgba(0,0,0,.35);font-size:18px;line-height:1.6;-webkit-user-select:none;user-select:none;touch-action:manipulation}
.bamen-name{position:absolute;top:-.9em;left:14px;padding:2px 12px;border-radius:999px;background:#ffd166;color:#2b2b3b;font-weight:bold;font-size:15px}
.bamen-name:empty{display:none}
.bamen-text{white-space:pre-wrap;word-break:break-all}
.bamen-next{position:absolute;right:12px;bottom:6px;font-size:13px;opacity:0;animation:bamen-bob .8s ease-in-out infinite}
.bamen-box.done .bamen-next{opacity:.9}
@keyframes bamen-bob{50%{transform:translateY(3px)}}
.bamen-choices{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.bamen-choices button{font:inherit;text-align:left;padding:10px 14px;border-radius:10px;border:2px solid rgba(255,255,255,.5);background:rgba(255,255,255,.08);color:inherit;min-height:44px;touch-action:manipulation}
.bamen-choices button.on{border-color:#ffd166;background:rgba(255,209,102,.18)}
`;

  /**
   * 会話窓を parent の中に作る (parent は position: relative か body)。
   * opts: speed (1 秒の文字数), pause, onChar(ch) (ぽぽぽ音など), className, css: false (見た目を自分で書く)
   */
  function talk(parent, opts) {
    const o = opts || {};
    const doc = parent.ownerDocument || document;
    if (o.css !== false && !doc.getElementById('bamen-css')) {
      const st = doc.createElement('style'); st.id = 'bamen-css'; st.textContent = CSS; doc.head.appendChild(st);
    }
    const root = doc.createElement('div');
    root.className = 'bamen-talk' + (o.className ? ' ' + o.className : '');
    root.hidden = true;
    root.innerHTML = '<div class="bamen-box" role="dialog" aria-live="polite"><div class="bamen-name"></div><div class="bamen-text"></div><div class="bamen-choices"></div><div class="bamen-next">▼</div></div>';
    parent.appendChild(root);
    const box = root.querySelector('.bamen-box');
    const nameEl = root.querySelector('.bamen-name');
    const textEl = root.querySelector('.bamen-text');
    const choEl = root.querySelector('.bamen-choices');

    let tw = null, waiting = null, raf = 0, last = 0, choices = null, sel = 0;
    const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

    function frame() {
      const t = now();
      const dt = last ? (t - last) / 1000 : 0;
      last = t;
      if (tw) {
        tw.update(dt);
        textEl.textContent = tw.text;
        if (tw.done) { box.classList.add('done'); showChoices(); raf = 0; return; }
      }
      raf = requestAnimationFrame(frame);
    }
    function start(name, text) {
      root.hidden = false;
      nameEl.textContent = name || '';
      choEl.innerHTML = '';
      box.classList.remove('done');
      tw = new Typewriter(text, { speed: o.speed, pause: o.pause, onChar: o.onChar });
      last = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function showChoices() {
      if (!choices || choEl.childElementCount) return;
      box.classList.remove('done');
      choices.list.forEach((label, i) => {
        const b = doc.createElement('button');
        b.type = 'button'; b.textContent = label;
        b.addEventListener('click', (e) => { e.stopPropagation(); pickChoice(i); });
        choEl.appendChild(b);
      });
      mark();
    }
    function mark() { Array.from(choEl.children).forEach((b, i) => b.classList.toggle('on', i === sel)); }
    function pickChoice(i) {
      if (!choices) return;
      const res = choices.res; choices = null;
      choEl.innerHTML = '';
      res(i);
    }

    /** 進める (タップ・決定ボタン)。出している途中なら全部出す */
    function ok() {
      if (!tw) return;
      if (!tw.done) { tw.skip(); textEl.textContent = tw.text; box.classList.add('done'); showChoices(); return; }
      if (choices) { if (choEl.childElementCount) pickChoice(sel); return; }
      if (waiting) { const r = waiting; waiting = null; r(); }
    }
    box.addEventListener('click', ok);

    const api = {
      el: root,
      /** 1 つ話す。全部出てからタップされると終わる */
      say(name, text) {
        if (text === undefined) { text = name; name = ''; }
        return new Promise((res) => { waiting = res; start(name, text); });
      },
      /** いくつか続けて話す。lines: ['…', ['なまえ', '…'], …] */
      async run(lines) { for (const l of lines) await (Array.isArray(l) ? api.say(l[0], l[1]) : api.say(l)); },
      /** 選ばせる。選んだ番号 (0 から) を返す */
      choose(text, list, name) {
        return new Promise((res) => { sel = 0; choices = { list, res }; start(name || '', text); });
      },
      ok,
      /** 選択肢を上下に動かす */
      move(d) { if (!choices || !choEl.childElementCount) return; sel = (sel + d + choices.list.length) % choices.list.length; mark(); },
      close() { root.hidden = true; tw = null; if (raf) cancelAnimationFrame(raf); raf = 0; },
      destroy() { api.close(); box.removeEventListener('click', ok); root.remove(); },
      get open() { return !root.hidden; },
      get typing() { return !!tw && !tw.done; }
    };
    return api;
  }

  return { create, talk, Typewriter, VERSION };
});
