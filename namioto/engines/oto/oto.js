/*!
 * oto.js — 音の道具箱 (Web Audio だけで鳴らす音楽エンジン)
 * 音声ファイルも外部ライブラリも使わず、その場で音を合成します。
 *   - 楽器: 和楽器(太鼓・笛・琴・三味線・木や石…)、ピアノ風、ストリングス、ベース、チップチューン、ドラム
 *   - 効果音: 決定・キャンセル・コイン・ジャンプ・ヒット・レベルアップ・爆発 など(パラメータで変えられる)
 *   - 曲: MML(ドレミの文字列)で書いて、つなぎ目なしでループ、場面切り替えはクロスフェード
 *   - iPhone の「最初のタップまで音が出ない」制限に自動で対応
 * 使い方:  const oto = Oto.create();  oto.sfx('coin');  oto.play('field');
 * window.Oto (ブラウザ) / module.exports (node) で使えます。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Oto = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================= 音の高さ ================= */
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  // 'c4' = 60 (真ん中のド)。'f#5' 'bb3' 'e-4' 'g+4' も可。数字ならそのまま MIDI 番号。
  function noteToMidi(n) {
    if (typeof n === 'number') return n;
    const m = /^([a-gA-G])(#|\+|-|b)?(-?\d+)$/.exec(String(n).trim());
    if (!m) throw new Error('音の名前が読めません: ' + n);
    let v = STEP[m[1].toLowerCase()] + 12 * (+m[3] + 1);
    if (m[2] === '#' || m[2] === '+') v++;
    if (m[2] === '-' || m[2] === 'b') v--;
    return v;
  }

  /* ================= 音階(タップで鳴らすときに便利) ================= */
  const SCALES = {
    yo: { label: '陽音階(民謡)', steps: [0, 2, 5, 7, 9] },
    miyako: { label: '都節(みやこぶし)', steps: [0, 1, 5, 7, 8] },
    ryukyu: { label: '琉球音階', steps: [0, 4, 5, 7, 11] },
    major: { label: 'メジャー(明るい)', steps: [0, 2, 4, 5, 7, 9, 11] },
    minor: { label: 'マイナー(切ない)', steps: [0, 2, 3, 5, 7, 8, 10] },
    penta: { label: 'ペンタトニック', steps: [0, 2, 4, 7, 9] }
  };
  function scaleNotes(scale, root, count) {
    const s = (SCALES[scale] || SCALES.major).steps, out = [];
    for (let i = 0; out.length < count; i++) out.push(root + 12 * Math.floor(i / s.length) + s[i % s.length]);
    return out;
  }

  /* ================= MML の読み取り ================= */
  // [ ... ]3 の繰り返しを先に展開する
  function expandRepeats(src) {
    let guard = 0;
    while (src.indexOf('[') >= 0) {
      if (++guard > 500) throw new Error('繰り返し [ ] が多すぎます');
      const close = src.indexOf(']');
      if (close < 0) throw new Error('「[」に対応する「]」がありません');
      const open = src.lastIndexOf('[', close);
      if (open < 0) throw new Error('「]」に対応する「[」がありません');
      const m = /^\d+/.exec(src.slice(close + 1));
      const n = m ? +m[0] : 2;
      src = src.slice(0, open) + src.slice(open + 1, close).repeat(n) + src.slice(close + 1 + (m ? m[0].length : 0));
    }
    if (src.indexOf(']') >= 0) throw new Error('「]」に対応する「[」がありません');
    return src;
  }

  /**
   * MML → 音の列
   *  c d e f g a b : ドレミ。後ろに + か # でシャープ、- でフラット。数字で長さ(4=四分音符)。. で付点。^8 でつなぐ
   *  r : 休み   o4 : オクターブ   > < : オクターブ上げ下げ   l8 : 長さのきまり
   *  v0-15 : 強さ   q1-8 : 音の切れ方(8でつながる)   @koto : 楽器の切り替え   k-2 : 移調
   *  (ceg)2 : 和音   [ ... ]3 : 3回くりかえし   L : ループはここから   | : 小節線(長さのチェックに使う)
   *  & : 次の同じ音とつなぐ
   */
  function parseMML(text, bar) {
    bar = bar || 4;
    const s = expandRepeats(String(text || ''));
    const ev = [], warn = [];
    let i = 0, oct = 4, len = 1, vel = 12 / 15, gate = 7 / 8, inst = null, trans = 0, t = 0, L = null, tie = false, bars = 0, barWarned = false;
    const err = msg => { throw new Error(msg + '(' + (i + 1) + '文字目)'); };
    const num = () => { const m = /^\d+/.exec(s.slice(i)); if (!m) return null; i += m[0].length; return +m[0]; };
    const length = def => {
      const n = num();
      if (n === 0) err('長さに 0 は使えません');
      let b = n ? 4 / n : def, add = n ? b : def;
      if (n) while (s[i] === '.') { add /= 2; b += add; i++; }
      while (s[i] === '^') { i++; b += length(len); }
      return b;
    };
    const acc = () => { let a = 0; while (s[i] === '+' || s[i] === '#' || s[i] === '-') { a += s[i] === '-' ? -1 : 1; i++; } return a; };
    while (i < s.length) {
      const ch = s[i];
      if (/\s|,/.test(ch)) { i++; continue; }
      const lc = ch.toLowerCase();
      if (ch === '|') {
        bars++;
        const r = t % bar;
        if (r > 1e-6 && bar - r > 1e-6) warn.push({ at: i, beat: t, msg: bars + '小節目の長さが合いません(' + +(r).toFixed(3) + '拍ずれ)' });
        else if (Math.abs(t - bars * bar) > 1e-6 && !barWarned) { barWarned = true; warn.push({ at: i, beat: t, msg: bars + '小節目までの長さが、小節線の数と合いません(' + +((t - bars * bar) / bar).toFixed(2) + '小節ぶん)' }); }
        i++; continue;
      }
      if (STEP[ch] !== undefined) {
        i++;
        const m = 12 * (oct + 1) + STEP[ch] + acc() + trans;
        const d = length(len);
        const last = ev[ev.length - 1];
        if (tie && last && last.m === m && Math.abs(last.t + last.d - t) < 1e-6) { last.d += d; last.g = gate; }
        else ev.push({ t, d, m, v: vel, g: gate, inst });
        tie = false; t += d; continue;
      }
      if (ch === 'r') { i++; t += length(len); tie = false; continue; }
      if (ch === '(') {
        i++; const ms = []; let o2 = oct;
        while (i < s.length && s[i] !== ')') {
          const c2 = s[i];
          if (/\s/.test(c2)) { i++; continue; }
          if (c2 === '>') { o2++; i++; continue; }
          if (c2 === '<') { o2--; i++; continue; }
          if (STEP[c2] === undefined) err('和音 ( ) の中に読めない文字「' + c2 + '」');
          i++; ms.push(12 * (o2 + 1) + STEP[c2] + acc() + trans);
        }
        if (s[i] !== ')') err('「(」に対応する「)」がありません');
        i++;
        const d = length(len);
        for (const m of ms) ev.push({ t, d, m, v: vel, g: gate, inst });
        t += d; tie = false; continue;
      }
      if (lc === 'o') { i++; const n = num(); if (n === null) err('o の後に数字がありません'); oct = n; continue; }
      if (ch === '>') { oct++; i++; continue; }
      if (ch === '<') { oct--; i++; continue; }
      if (ch === 'l') { i++; len = length(len); continue; }
      if (lc === 'v') { i++; const n = num(); if (n === null) err('v の後に数字がありません'); vel = Math.max(0, Math.min(15, n)) / 15; continue; }
      if (lc === 'q') { i++; const n = num(); if (n === null) err('q の後に数字がありません'); gate = Math.max(1, Math.min(8, n)) / 8; continue; }
      if (ch === 'k') { i++; let sg = 1; if (s[i] === '-') { sg = -1; i++; } else if (s[i] === '+') i++; const n = num(); if (n === null) err('k の後に数字がありません'); trans = sg * n; continue; }
      if (ch === '@') { i++; const m = /^[a-z0-9_]+/i.exec(s.slice(i)); if (!m) err('@ の後に楽器の名前がありません'); inst = m[0]; i += m[0].length; continue; }
      if (ch === 'L') { L = t; i++; continue; }
      if (ch === '&') { tie = true; i++; continue; }
      if (ch === 't') { i++; num(); continue; } // テンポは曲の tempo で決める
      err('読めない文字「' + ch + '」');
    }
    return { ev, L, end: t, warn };
  }

  // ドラムの並び: 'k.h.s.h.' 1文字が1マス。大文字は強く。[ ]3 L | も使える
  function parsePattern(text, step, bar) {
    bar = bar || 4;
    const s = expandRepeats(String(text || '')), sb = 4 / (step || 16), ev = [], warn = [];
    let t = 0, L = null, bars = 0, barWarned = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (/\s|,/.test(ch)) continue;
      if (ch === '|') {
        bars++;
        if (Math.abs(t - bars * bar) > 1e-6 && !barWarned) { barWarned = true; warn.push({ at: i, beat: t, msg: bars + '小節目のマスの数が合いません' }); }
        continue;
      }
      if (ch === 'L') { L = t; continue; }
      if (ch === '.' || ch === '-' || ch === '_') { t += sb; continue; }
      if (/[a-zA-Z]/.test(ch)) { ev.push({ t, d: sb, p: ch.toLowerCase(), v: ch === ch.toUpperCase() ? 1 : 0.72 }); t += sb; continue; }
      throw new Error('ドラムの並びに読めない文字「' + ch + '」(' + (i + 1) + '文字目)');
    }
    return { ev, L, end: t, warn };
  }

  function compileSong(song) {
    if (song._c) return song._c;
    const bar = song.bar || 4, tracks = [], warn = [];
    (song.tracks || []).forEach((tr, n) => {
      const name = tr.name || ('track' + (n + 1));
      const p = tr.pat !== undefined ? parsePattern(tr.pat, tr.step, bar) : parseMML(tr.mml, bar);
      p.warn.forEach(w => warn.push(name + ': ' + w.msg));
      p.ev.sort((a, b) => a.t - b.t);
      const L = p.L === null ? 0 : p.L;
      const loopIdx = p.ev.findIndex(e => e.t >= L - 1e-9);
      tracks.push({ name, spec: tr, ev: p.ev, L, end: p.end, loopLen: p.end - L, loopIdx: loopIdx < 0 ? p.ev.length : loopIdx, drum: tr.pat !== undefined });
    });
    const loop = song.loop !== false;
    if (loop && tracks.length) {
      const l0 = tracks[0].loopLen;
      tracks.forEach(t => { if (Math.abs(t.loopLen - l0) > 1e-6) warn.push(t.name + ': ループの長さ(' + +t.loopLen.toFixed(3) + '拍)がほかのトラック(' + +l0.toFixed(3) + '拍)と違います'); });
    }
    const end = tracks.reduce((m, t) => Math.max(m, t.end), 0);
    song._c = { tracks, warn, end, loop, bar };
    return song._c;
  }

  /* ================= カルプラス=ストロング(弦をはじく音) ================= */
  // 純粋な計算なので node でもテストできる
  function ksRender(sr, f, o) {
    o = o || {};
    const a = o.bright === undefined ? 0.6 : o.bright;          // 0.5(暗い)〜0.98(明るい)
    let N = Math.max(2, Math.floor(sr / f - (1 - a)));
    const f0 = sr / (N + (1 - a));                              // 実際に鳴る高さ(再生速度で合わせる)
    const T = o.decay || 2;                                     // -60dB まで減る秒数
    const g = Math.pow(0.001, 1 / (f0 * T));
    const len = Math.max(N + 2, Math.floor(sr * Math.min(T * 1.1, o.len || 4)));
    const y = new Float32Array(len);
    // 励振: ローパスしたノイズ + はじく位置のくし形
    let lp = 0, pk = 0;
    const tone = o.tone === undefined ? 0.6 : o.tone, pos = Math.max(1, Math.round((o.pos || 0.2) * N));
    const ex = new Float32Array(N);
    let seed = o.seed || 12345;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
    for (let n = 0; n < N; n++) { lp += tone * (rnd() - lp); ex[n] = lp; }
    for (let n = 0; n < N; n++) { const v = ex[n] - (n >= pos ? ex[n - pos] : 0) * 0.9; y[n] = v; pk = Math.max(pk, Math.abs(v)); }
    let mean = 0; for (let n = 0; n < N; n++) mean += y[n]; mean /= N;
    for (let n = 0; n < N; n++) y[n] = (y[n] - mean) / (pk || 1);
    for (let n = N; n < len; n++) y[n] = g * (a * y[n - N] + (1 - a) * y[n - N - 1 < 0 ? 0 : n - N - 1]);
    const fade = Math.min(len >> 2, Math.floor(sr * 0.03));
    for (let n = 0; n < fade; n++) y[len - 1 - n] *= n / fade;
    return { data: y, f0 };
  }

  /* ================= ノイズ ================= */
  function whiteNoise(sr, sec) {
    const n = Math.floor(sr * sec), d = new Float32Array(n);
    let s = 22222;
    for (let i = 0; i < n; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 4294967296 * 2 - 1; }
    return d;
  }
  // ファミコン風ノイズ(LFSR)。short=true で金属っぽい周期ノイズ
  function chipNoise(sr, sec, short) {
    const n = Math.floor(sr * sec), d = new Float32Array(n);
    let r = 1, hold = 4, v = 1;
    for (let i = 0; i < n; i++) {
      if (i % hold === 0) {
        const fb = (r & 1) ^ ((r >> (short ? 6 : 1)) & 1);
        r = (r >> 1) | (fb << 14);
        v = (r & 1) ? 1 : -1;
      }
      d[i] = v * 0.8;
    }
    return d;
  }
  // リバーブのインパルス応答。o: {pre: 前の間(秒), dark: 0〜1 だんだん暗く, shape: 減り方, early: 初期反射}
  function impulse(sr, sec, o) {
    o = o || {};
    const n = Math.floor(sr * sec), ch = [new Float32Array(n), new Float32Array(n)];
    const pre = Math.floor(sr * (o.pre === undefined ? 0.012 : o.pre)), dark = o.dark === undefined ? 0.75 : o.dark, shape = o.shape || 3;
    let s = 777;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 * 2 - 1; };
    for (let c = 0; c < 2; c++) {
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const x = rnd(), k = i / n;
        lp += (0.9 - dark * k) * (x - lp);              // だんだん暗くなる
        ch[c][i] = i < pre ? 0 : lp * Math.pow(1 - k, shape) * 0.9 * Math.min(1, (i - pre) / (sr * 0.02) + 0.2);
      }
      if (o.early !== false) {
        // 壁からの最初の反射(左右で少しずつ違う時刻)
        for (let j = 0; j < 9; j++) {
          const at = pre + Math.floor(sr * (0.003 + j * j * 0.0019 + (rnd() + 1) * 0.0015 + c * 0.0007));
          if (at < n) ch[c][at] += (rnd() > 0 ? 1 : -1) * 0.55 * (1 - j / 10);
        }
      }
    }
    return ch;
  }
  // 三味線・琵琶の「さわり」用のゆがみ
  const curves = {};
  function sawari(k) {
    if (curves[k]) return curves[k];
    const cv = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * k); }
    return (curves[k] = cv);
  }

  /* ================= 楽器 ================= */
  const caches = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function cache(c) {
    let k = caches.get(c);
    if (!k) { k = { ks: new Map(), waves: {} }; caches.set(c, k); }
    return k;
  }
  function buf(c, data, sr) {
    const chs = Array.isArray(data) ? data : [data];
    const b = c.createBuffer(chs.length, chs[0].length, sr || c.sampleRate);
    chs.forEach((d, i) => b.getChannelData(i).set(d));
    return b;
  }
  function noiseBuf(c, kind) {
    const k = cache(c);
    if (!k[kind]) {
      const sr = c.sampleRate;
      k[kind] = buf(c, kind === 'white' ? whiteNoise(sr, 2) : chipNoise(sr, 1, kind === 'short'));
    }
    return k[kind];
  }
  function wave(c, name) {
    const k = cache(c).waves;
    if (k[name]) return k[name];
    const H = 48, re = new Float32Array(H), im = new Float32Array(H);
    const spec = {
      piano: n => [0, 1, 0.55, 0.32, 0.22, 0.12, 0.09, 0.05, 0.04, 0.02][n] || 0,
      organ: n => [0, 1, 0.8, 0.55, 0.6, 0, 0.32, 0, 0.25][n] || 0,
      oboe: n => [0, 0.5, 1, 0.9, 0.55, 0.35, 0.3, 0.2, 0.12, 0.08][n] || 0,
      orgel: n => [0, 1, 0, 0.18, 0, 0.06][n] || 0
    };
    if (name.indexOf('pulse') === 0) {
      const D = +name.slice(5) / 100;
      for (let n = 1; n < H; n++) re[n] = 2 / (n * Math.PI) * Math.sin(n * Math.PI * D);
    } else if (name === 'gbwave') {
      // 32段・16階調の波形メモリ(ゲームボーイ風)。段々のまま倍音を計算する
      const M = 1024, x = new Float32Array(M);
      for (let i = 0; i < M; i++) {
        const st = Math.floor(i / 32), ph = st / 32;
        x[i] = Math.round(7.5 + 7.5 * (0.65 * Math.sin(2 * Math.PI * ph) + 0.35 * (1 - 2 * ph))) / 7.5 - 1;
      }
      for (let n = 1; n < H; n++) {
        let a = 0, b = 0;
        for (let i = 0; i < M; i++) { a += x[i] * Math.cos(2 * Math.PI * n * i / M); b += x[i] * Math.sin(2 * Math.PI * n * i / M); }
        re[n] = 2 * a / M; im[n] = 2 * b / M;
      }
    } else for (let n = 1; n < H; n++) im[n] = spec[name](n);
    return (k[name] = c.createPeriodicWave(re, im));
  }
  // 小さな部品
  const G = (c, v, to) => { const n = c.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
  function O(c, type, f, t0, t1, to) {
    const o = c.createOscillator();
    if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type);
    o.frequency.setValueAtTime(f, t0);
    o.connect(to); o.start(t0); o.stop(t1);
    return o;
  }
  function F(c, type, f, q, to) {
    const b = c.createBiquadFilter();
    b.type = type; b.frequency.value = Math.max(20, Math.min(f, c.sampleRate * 0.45)); b.Q.value = q === undefined ? 0.7 : q;
    b.connect(to); return b;
  }
  function N(c, kind, t0, t1, to, rate) {
    const s = c.createBufferSource();
    s.buffer = noiseBuf(c, kind); s.loop = true;
    if (rate) s.playbackRate.setValueAtTime(rate, t0);
    s.connect(to); s.start(t0, Math.random() * 0.5); s.stop(t1);
    return s;
  }
  // 打楽器の形: 一瞬で立ち上がって tc で減る
  function hit(c, t, peak, tc, to, a) {
    const g = G(c, 0, to); a = a || 0.001;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(0, t + a, tc);
    return g;
  }
  // 持続する楽器の形: a で立ち上がり、sus まで落ち着き、off で rtc に従って消える
  function hold(c, t, peak, a, sus, dtc, off, rtc, to) {
    const g = G(c, 0, to);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    if (sus < 1) g.gain.setTargetAtTime(peak * sus, t + a, dtc);
    g.gain.setTargetAtTime(0, Math.max(off, t + a), rtc);
    return g;
  }
  function vibrato(c, t, start, rate, cents, end, params) {
    const l = c.createOscillator(), lg = G(c, 0);
    l.frequency.value = rate; l.connect(lg);
    lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + start); lg.gain.linearRampToValueAtTime(cents, t + start + 0.35);
    params.forEach(p => lg.connect(p));
    l.start(t); l.stop(end);
  }
  function ks(v, name, o) {
    const { c, t, f } = v, k = cache(c).ks, key = name + ':' + Math.round(f * 8);
    let e = k.get(key);
    if (!e) {
      const r = ksRender(c.sampleRate, f, Object.assign({ seed: Math.round(f * 31) }, o));
      e = { b: buf(c, r.data), f0: r.f0 };
      k.set(key, e);
      if (k.size > 240) k.delete(k.keys().next().value);
    }
    const s = c.createBufferSource();
    s.buffer = e.b; s.playbackRate.value = f / e.f0;
    return s;
  }
  function pluck(v, name, o, gain, rel) {
    const { c, t, d, vel } = v;
    const s = ks(v, name, o), off = t + d + (rel || 0.08);
    const g = G(c, 0, v.out);
    g.gain.setValueAtTime(gain * vel, t); g.gain.setTargetAtTime(0, off, (o.damp || 0.12));
    s.connect(g); s.start(t); s.stop(Math.min(t + s.buffer.duration / s.playbackRate.value, off + (o.damp || 0.12) * 6));
    return g;
  }
  const clampF = (c, f) => Math.min(f, c.sampleRate * 0.45);
  // 左右に置く(ステレオの広がり)
  function spread(c, p, to) {
    if (!c.createStereoPanner) return to;
    const n = c.createStereoPanner(); n.pan.value = p; n.connect(to); return n;
  }

  const INST = {
    /* ---------- 和楽器 ---------- */
    fue: { label: '篠笛', group: 'wa', range: [72, 96], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.4;
      const amp = hold(c, t, 0.2 * vel, 0.05, 0.85, 0.15, off, 0.06, v.out);
      const o1 = O(c, 'sine', f, t, end, amp), o2 = O(c, 'triangle', f * 2, t, end, G(c, 0.07, amp));
      [o1, o2].forEach(o => { o.detune.setValueAtTime(-70, t); o.detune.linearRampToValueAtTime(0, t + 0.07); });
      vibrato(c, t, 0.25, 5.6, 16, end, [o1.detune, o2.detune]);
      const br = hold(c, t, 0.05 * vel, 0.02, 0.35, 0.08, off, 0.05, v.out);
      N(c, 'white', t, end, F(c, 'bandpass', f, 2.5, br));
      N(c, 'white', t, end, F(c, 'highpass', 4000, 0.7, G(c, 0.15, br)));
    } },
    shakuhachi: { label: '尺八', group: 'wa', range: [60, 84], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.5;
      const amp = hold(c, t, 0.22 * vel, 0.09, 0.8, 0.2, off, 0.09, v.out);
      const lp = F(c, 'lowpass', clampF(c, f * 3.2), 0.6, amp);
      const o1 = O(c, 'sine', f, t, end, lp), o2 = O(c, 'triangle', f, t, end, G(c, 0.35, lp));
      [o1, o2].forEach(o => { o.detune.setValueAtTime(-110, t); o.detune.linearRampToValueAtTime(0, t + 0.13); });
      vibrato(c, t, 0.4, 4.3, 28, end, [o1.detune, o2.detune]);
      const br = hold(c, t, 0.16 * vel, 0.03, 0.3, 0.12, off, 0.08, v.out);
      N(c, 'white', t, end, F(c, 'bandpass', f * 1.5, 1, br));
    } },
    koto: { label: '琴', group: 'wa', range: [55, 86], play(v) {
      const { c, t, f, vel } = v;
      pluck(v, 'koto', { decay: 2.6 * Math.pow(262 / f, 0.3), bright: 0.86, pos: 0.16, tone: 0.75, damp: 0.25 }, 0.55, 0.2);
      N(c, 'white', t, t + 0.03, F(c, 'highpass', 2500, 0.7, hit(c, t, 0.12 * vel, 0.006, v.out)));
    } },
    shamisen: { label: '三味線', group: 'wa', range: [50, 84], play(v) {
      const { c, t, f, vel } = v;
      const g = pluck(v, 'shamisen', { decay: 0.9 * Math.pow(262 / f, 0.25), bright: 0.92, pos: 0.07, tone: 0.9, damp: 0.08 }, 0.5, 0.05);
      // さわり(びりびりした響き)
      const ws = c.createWaveShaper();
      ws.curve = sawari(4); g.connect(ws); ws.connect(F(c, 'highpass', 1600, 0.8, G(c, 0.18, v.out)));
      // ばち の音
      N(c, 'white', t, t + 0.03, F(c, 'highpass', 3000, 0.7, hit(c, t, 0.3 * vel, 0.006, v.out)));
      O(c, 'sine', 150, t, t + 0.1, hit(c, t, 0.2 * vel, 0.015, v.out));
    } },
    taiko: { label: '大太鼓', group: 'wa', drum: 36, play(v) {
      const { c, t, f, vel } = v, end = t + 1.6;
      const o = O(c, 'sine', f * 1.6, t, end, hit(c, t, 0.95 * vel, 0.28, v.out, 0.003));
      o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
      O(c, 'sine', f * 1.58, t, t + 0.4, hit(c, t, 0.25 * vel, 0.06, v.out));
      N(c, 'white', t, t + 0.3, F(c, 'lowpass', 700, 0.8, hit(c, t, 0.6 * vel, 0.045, v.out)));
      N(c, 'white', t, t + 0.05, F(c, 'bandpass', 2000, 1.5, hit(c, t, 0.15 * vel, 0.006, v.out)));
    } },
    taikoka: { label: '太鼓のふち', group: 'wa', drum: 80, play(v) {
      const { c, t, f, vel } = v;
      O(c, 'triangle', f, t, t + 0.08, hit(c, t, 0.35 * vel, 0.012, v.out));
      N(c, 'white', t, t + 0.06, F(c, 'bandpass', 2600, 3, hit(c, t, 0.55 * vel, 0.01, v.out)));
    } },
    shime: { label: '締太鼓', group: 'wa', drum: 67, play(v) {
      const { c, t, f, vel } = v;
      const o = O(c, 'sine', f * 1.15, t, t + 0.4, hit(c, t, 0.55 * vel, 0.045, v.out));
      o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
      N(c, 'white', t, t + 0.15, F(c, 'bandpass', 2400, 1.4, hit(c, t, 0.6 * vel, 0.028, v.out)));
    } },
    tsuzumi: { label: '鼓', group: 'wa', drum: 69, play(v) {
      const { c, t, f, vel } = v;
      const o = O(c, 'sine', f * 1.12, t, t + 0.8, hit(c, t, 0.5 * vel, 0.13, v.out, 0.004));
      o.frequency.exponentialRampToValueAtTime(f, t + 0.15);
      O(c, 'sine', f * 2.3, t, t + 0.2, hit(c, t, 0.1 * vel, 0.03, v.out));
      N(c, 'white', t, t + 0.06, F(c, 'bandpass', 1300, 1.2, hit(c, t, 0.3 * vel, 0.012, v.out)));
    } },
    kane: { label: '鉦(かね)', group: 'wa', drum: 88, play(v) {
      const { c, t, f, vel } = v, tc = v.short ? 0.035 : 0.14;
      [[1, 0.3], [1.48, 0.25], [2.16, 0.2], [2.97, 0.14], [4.1, 0.08]].forEach(([r, a], i) =>
        O(c, i % 2 ? 'square' : 'sine', f * r, t, t + tc * 8, hit(c, t, a * vel * (i % 2 ? 0.35 : 1), tc / (1 + i * 0.3), v.out)));
    } },
    suzu: { label: '鈴', group: 'wa', drum: 96, play(v) {
      const { c, t, f, vel } = v;
      [0, 0.018, 0.041, 0.07, 0.1].forEach((dt, k) => [1, 1.53, 2.37].forEach((r, j) =>
        O(c, 'sine', f * r * (1 + (Math.sin(k * 7 + j * 3) * 0.03)), t + dt, t + dt + 0.5, hit(c, t + dt, 0.09 * vel / (1 + k * 0.4) / (1 + j * 0.5), 0.07, v.out))));
    } },
    rin: { label: 'おりん', group: 'wa', drum: 81, play(v) {
      const { c, t, f, vel } = v;
      [[1, 0.25, 1.4], [1.003, 0.2, 1.3], [2.72, 0.12, 0.6], [5.18, 0.07, 0.25], [8.4, 0.04, 0.12]].forEach(([r, a, tc]) =>
        O(c, 'sine', f * r, t, t + tc * 6, hit(c, t, a * vel, tc, v.out, 0.002)));
    } },
    hyoshigi: { label: '拍子木', group: 'wa', drum: 92, play(v) {
      const { c, t, f, vel } = v;
      O(c, 'sine', f, t, t + 0.12, hit(c, t, 0.4 * vel, 0.018, v.out));
      O(c, 'sine', f * 2.43, t, t + 0.08, hit(c, t, 0.15 * vel, 0.01, v.out));
      N(c, 'white', t, t + 0.05, F(c, 'bandpass', f * 1.4, 6, hit(c, t, 0.9 * vel, 0.008, v.out)));
    } },
    mokugyo: { label: '木魚', group: 'wa', drum: 72, play(v) {
      const { c, t, f, vel } = v;
      const o = O(c, 'sine', f * 1.08, t, t + 0.35, hit(c, t, 0.5 * vel, 0.05, v.out));
      o.frequency.exponentialRampToValueAtTime(f, t + 0.02);
      N(c, 'white', t, t + 0.08, F(c, 'bandpass', f, 5, hit(c, t, 0.8 * vel, 0.02, v.out)));
    } },
    ishi: { label: '石', group: 'wa', drum: 98, play(v) {
      const { c, t, f, vel } = v;
      N(c, 'white', t, t + 0.04, F(c, 'bandpass', f * 1.2, 2, hit(c, t, 0.9 * vel, 0.006, v.out)));
      O(c, 'sine', f, t, t + 0.05, hit(c, t, 0.25 * vel, 0.008, v.out));
      O(c, 'sine', 220, t, t + 0.1, hit(c, t, 0.15 * vel, 0.02, v.out));
    } },
    shizuku: { label: 'しずく', group: 'wa', range: [72, 96], play(v) {
      const { c, t, f, vel } = v;
      const o = O(c, 'sine', f, t, t + 0.25, hit(c, t, 0.4 * vel, 0.035, v.out, 0.002));
      o.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.06);
      const o2 = O(c, 'sine', f * 2.8, t + 0.015, t + 0.15, hit(c, t + 0.015, 0.1 * vel, 0.02, v.out));
      o2.frequency.exponentialRampToValueAtTime(f * 3.4, t + 0.06);
    } },

    sho: { label: '笙(しょう)', group: 'wa', range: [64, 93], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, sw = Math.max(t + 0.3, off), end = sw + 0.8;
      const amp = G(c, 0, v.out);
      amp.gain.setValueAtTime(0, t); amp.gain.linearRampToValueAtTime(0.05 * vel, t + 0.25);
      amp.gain.linearRampToValueAtTime(0.085 * vel, sw); amp.gain.setTargetAtTime(0, sw, 0.15);
      const lp = F(c, 'lowpass', clampF(c, f * 5), 0.6, amp);
      [-4, 3].forEach((det, i) => { O(c, wave(c, 'pulse40'), f, t, end, spread(c, i ? 0.3 : -0.3, lp)).detune.value = det; });
      O(c, 'sine', f * 2, t, end, G(c, 0.3, lp));
      N(c, 'white', t, end, F(c, 'bandpass', clampF(c, f * 2), 2, G(c, 0.25, amp)));
    } },
    biwa: { label: '琵琶', group: 'wa', range: [40, 76], play(v) {
      const { c, t, f, d, vel } = v, off = t + d + 0.1;
      const s = ks(v, 'biwa', { decay: 1.6 * Math.pow(196 / f, 0.25), bright: 0.9, pos: 0.06, tone: 0.92 }), r = s.playbackRate.value;
      // はじいたあと、弦を押して少し上げる
      s.playbackRate.setValueAtTime(r, t); s.playbackRate.setValueAtTime(r, t + 0.12);
      s.playbackRate.linearRampToValueAtTime(r * Math.pow(2, 30 / 1200), t + 0.35);
      const g = G(c, 0, v.out);
      g.gain.setValueAtTime(0.5 * vel, t); g.gain.setTargetAtTime(0, off, 0.15);
      s.connect(g); s.start(t); s.stop(Math.min(t + s.buffer.duration / r, off + 0.9));
      const ws = c.createWaveShaper(); ws.curve = sawari(6); g.connect(ws);
      ws.connect(F(c, 'highpass', 1200, 0.8, G(c, 0.22, v.out)));
      N(c, 'white', t, t + 0.04, F(c, 'bandpass', 2200, 1, hit(c, t, 0.4 * vel, 0.008, v.out)));
      O(c, 'sine', 120, t, t + 0.12, hit(c, t, 0.22 * vel, 0.02, v.out));
    } },

    /* ---------- 洋楽器 ---------- */
    piano: { label: 'ピアノ風', group: 'yo', range: [36, 96], play(v) {
      const { c, t, f, d, vel } = v, dec = Math.min(3.5, 1.5 * Math.pow(262 / f, 0.55) + 0.25);
      const off = t + Math.max(d, 0.05), end = Math.min(t + dec * 5, off + 0.5);
      const amp = G(c, 0, v.out);
      amp.gain.setValueAtTime(0, t); amp.gain.linearRampToValueAtTime(0.3 * vel, t + 0.004);
      amp.gain.setTargetAtTime(0.12 * vel, t + 0.004, 0.12); amp.gain.setTargetAtTime(0, t + 0.3, dec);
      amp.gain.setTargetAtTime(0, Math.max(off, t + 0.3), 0.08);
      const lp = F(c, 'lowpass', clampF(c, f * (5 + 7 * vel)), 0.5, amp);
      lp.frequency.setValueAtTime(clampF(c, f * (5 + 7 * vel)), t);
      lp.frequency.setTargetAtTime(clampF(c, f * 2.5), t + 0.01, dec * 0.35);
      [-4, 4].forEach(det => { O(c, wave(c, 'piano'), f, t, end, lp).detune.value = det; });
      N(c, 'white', t, t + 0.03, F(c, 'bandpass', clampF(c, f * 4), 1, hit(c, t, 0.06 * vel, 0.006, v.out)));
    } },
    orgel: { label: 'オルゴール', group: 'yo', range: [60, 100], play(v) {
      const { c, t, f, vel } = v, tc = 0.55 * Math.pow(523 / f, 0.4);
      O(c, wave(c, 'orgel'), f, t, t + tc * 6, hit(c, t, 0.3 * vel, tc, v.out, 0.002));
      O(c, 'sine', f * 4.02, t, t + 0.3, hit(c, t, 0.06 * vel, 0.04, v.out));
    } },
    bell: { label: 'グロッケン', group: 'yo', range: [72, 108], play(v) {
      const { c, t, f, vel } = v;
      [[1, 0.28, 0.7], [2.76, 0.12, 0.25], [5.4, 0.06, 0.1], [8.93, 0.03, 0.05]].forEach(([r, a, tc]) =>
        O(c, 'sine', clampF(c, f * r), t, t + tc * 7, hit(c, t, a * vel, tc, v.out)));
    } },
    marimba: { label: 'マリンバ', group: 'yo', range: [48, 96], play(v) {
      const { c, t, f, vel } = v, tc = 0.22 * Math.pow(262 / f, 0.35);
      O(c, 'sine', f, t, t + tc * 7, hit(c, t, 0.45 * vel, tc, v.out, 0.002));
      O(c, 'sine', clampF(c, f * 3.93), t, t + 0.2, hit(c, t, 0.12 * vel, 0.035, v.out));
      N(c, 'white', t, t + 0.03, F(c, 'lowpass', 2500, 0.7, hit(c, t, 0.08 * vel, 0.005, v.out)));
    } },
    harp: { label: 'ハープ', group: 'yo', range: [43, 96], play(v) {
      pluck(v, 'harp', { decay: 3 * Math.pow(262 / v.f, 0.35), bright: 0.68, pos: 0.3, tone: 0.5, damp: 0.4 }, 0.5, 0.4);
    } },
    pizz: { label: 'ピチカート', group: 'yo', range: [43, 88], play(v) {
      const g = G(v.c, 1, v.out);
      pluck(Object.assign({}, v, { out: F(v.c, 'lowpass', clampF(v.c, v.f * 5), 0.7, g) }), 'pizz', { decay: 0.55, bright: 0.55, pos: 0.25, tone: 0.45, damp: 0.06 }, 0.7, 0.02);
    } },
    strings: { label: 'ストリングス', group: 'yo', range: [40, 96], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.7;
      const amp = hold(c, t, 0.11 * vel, 0.1, 0.9, 0.3, off, 0.13, v.out);
      const lp = F(c, 'lowpass', clampF(c, Math.min(f * 5, 6000)), 0.6, amp);
      const os = [-9, 0, 8].map((det, i) => { const o = O(c, 'sawtooth', f, t, end, spread(c, [-0.35, 0, 0.35][i], lp)); o.detune.value = det; return o; });
      vibrato(c, t, 0.3, 5.2, 9, end, os.map(o => o.detune));
    } },
    pad: { label: 'パッド', group: 'yo', range: [36, 90], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 1.2;
      const amp = hold(c, t, 0.1 * vel, 0.35, 1, 0.3, off, 0.25, v.out);
      const lp = F(c, 'lowpass', clampF(c, Math.min(f * 4, 1800)), 0.5, amp);
      [-7, 7].forEach((det, i) => { O(c, 'sawtooth', f, t, end, spread(c, i ? 0.5 : -0.5, lp)).detune.value = det; });
      O(c, 'triangle', f / 2, t, end, G(c, 0.6, lp));
    } },
    brass: { label: 'ブラス', group: 'yo', range: [48, 84], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.4;
      const amp = hold(c, t, 0.15 * vel, 0.035, 0.8, 0.2, off, 0.06, v.out);
      const lp = F(c, 'lowpass', clampF(c, f * 1.2), 1.2, amp);
      lp.frequency.setValueAtTime(clampF(c, f * 1.2), t);
      lp.frequency.linearRampToValueAtTime(clampF(c, f * (4 + 3 * vel)), t + 0.06);
      lp.frequency.setTargetAtTime(clampF(c, f * 3), t + 0.06, 0.2);
      [-6, 5].forEach(det => {
        const o = O(c, 'sawtooth', f, t, end, lp);
        o.detune.setValueAtTime(det - 35, t); o.detune.linearRampToValueAtTime(det, t + 0.06);
      });
    } },
    flute: { label: 'フルート', group: 'yo', range: [60, 96], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.4;
      const amp = hold(c, t, 0.2 * vel, 0.06, 0.85, 0.15, off, 0.07, v.out);
      const o1 = O(c, 'sine', f, t, end, amp), o2 = O(c, 'triangle', f, t, end, G(c, 0.15, amp));
      vibrato(c, t, 0.3, 5, 10, end, [o1.detune, o2.detune]);
      N(c, 'white', t, end, F(c, 'bandpass', f, 3, hold(c, t, 0.035 * vel, 0.03, 0.4, 0.1, off, 0.05, v.out)));
    } },
    oboe: { label: 'オーボエ', group: 'yo', range: [58, 91], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.4;
      const amp = hold(c, t, 0.13 * vel, 0.04, 0.85, 0.15, off, 0.06, v.out);
      const bp = F(c, 'peaking', 1400, 1.5, amp); bp.gain.value = 6;
      const o = O(c, wave(c, 'oboe'), f, t, end, F(c, 'lowpass', clampF(c, 4500), 0.6, bp));
      vibrato(c, t, 0.35, 5.4, 12, end, [o.detune]);
    } },
    organ: { label: 'オルガン', group: 'yo', range: [36, 96], play(v) {
      const { c, t, f, d, vel } = v, off = t + d;
      O(c, wave(c, 'organ'), f, t, off + 0.3, hold(c, t, 0.1 * vel, 0.012, 1, 0.1, off, 0.04, v.out));
    } },
    bass: { label: 'ベース', group: 'yo', range: [28, 60], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.3;
      const amp = hold(c, t, 0.32 * vel, 0.006, 0.65, 0.18, off, 0.04, v.out);
      const lp = F(c, 'lowpass', clampF(c, f * 8), 3, amp);
      lp.frequency.setValueAtTime(clampF(c, f * 8), t);
      lp.frequency.setTargetAtTime(clampF(c, f * 2.4), t + 0.005, 0.07);
      O(c, 'sawtooth', f, t, end, lp);
      O(c, 'sine', f, t, end, G(c, 0.7, amp));
    } },
    lead: { label: 'シンセリード', group: 'yo', range: [55, 96], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.3;
      const amp = hold(c, t, 0.09 * vel, 0.01, 0.8, 0.15, off, 0.05, v.out);
      const lp = F(c, 'lowpass', clampF(c, Math.min(f * 6, 5000)), 1.5, amp);
      const os = [O(c, 'sawtooth', f, t, end, lp), O(c, 'square', f, t, end, G(c, 0.5, lp))];
      os[1].detune.value = 7;
      vibrato(c, t, 0.25, 5.8, 14, end, os.map(o => o.detune));
    } },

    epiano: { label: 'エレピ', group: 'yo', range: [40, 96], play(v) {
      const { c, t, f, d, vel } = v, dec = 1.4 * Math.pow(262 / f, 0.4), off = t + Math.max(d, 0.05), end = Math.min(t + dec * 5, off + 0.6);
      const amp = G(c, 0, v.out);
      amp.gain.setValueAtTime(0, t); amp.gain.linearRampToValueAtTime(0.24 * vel, t + 0.003);
      amp.gain.setTargetAtTime(0, t + 0.003, dec); amp.gain.setTargetAtTime(0, Math.max(off, t + 0.05), 0.1);
      const car = O(c, 'sine', f, t, end, amp);
      const mg = G(c, 0); mg.gain.setValueAtTime(f * (0.8 + 1.6 * vel), t); mg.gain.setTargetAtTime(f * 0.25, t, 0.25);
      mg.connect(car.frequency); O(c, 'sine', f, t, end, mg);
      const tg = G(c, 0); tg.gain.setValueAtTime(f * 1.5 * vel, t); tg.gain.setTargetAtTime(0, t, 0.03);
      tg.connect(car.frequency); O(c, 'sine', clampF(c, f * 14), t, t + 0.3, tg);
    } },
    guitar: { label: 'ギター', group: 'yo', range: [40, 88], play(v) {
      const g = G(v.c, 1, v.out), body = F(v.c, 'peaking', 180, 1.2, g); body.gain.value = 4;
      pluck(Object.assign({}, v, { out: body }), 'guitar', { decay: 2.4 * Math.pow(196 / v.f, 0.3), bright: 0.74, pos: 0.13, tone: 0.7, damp: 0.12 }, 0.55, 0.15);
    } },
    kalimba: { label: 'カリンバ', group: 'yo', range: [60, 91], play(v) {
      const { c, t, f, vel } = v, tc = 0.45 * Math.pow(523 / f, 0.35);
      const o = O(c, 'sine', f, t, t + tc * 7, hit(c, t, 0.4 * vel, tc, v.out, 0.002));
      o.frequency.setValueAtTime(f * 1.012, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
      O(c, 'sine', clampF(c, f * 5.95), t, t + 0.25, hit(c, t, 0.07 * vel, 0.04, v.out));
      O(c, 'triangle', f * 2, t, t + 0.3, hit(c, t, 0.05 * vel, 0.05, v.out));
      N(c, 'white', t, t + 0.02, F(c, 'bandpass', clampF(c, f * 3), 2, hit(c, t, 0.1 * vel, 0.004, v.out)));
    } },
    timpani: { label: 'ティンパニ', group: 'yo', range: [38, 60], play(v) {
      const { c, t, f, vel } = v, tc = 0.55;
      [[1, 0.6], [1.5, 0.25], [1.99, 0.15], [2.44, 0.08]].forEach(([r, a], i) => {
        const o = O(c, 'sine', f * r, t, t + tc * 6, hit(c, t, a * vel, tc / (1 + i * 0.5), v.out, 0.004));
        if (!i) { o.frequency.setValueAtTime(f * 1.03, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08); }
      });
      N(c, 'white', t, t + 0.2, F(c, 'lowpass', 900, 0.7, hit(c, t, 0.35 * vel, 0.03, v.out)));
    } },
    choir: { label: 'コーラス', group: 'yo', range: [48, 84], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.9;
      const amp = hold(c, t, 0.16 * vel, 0.22, 0.95, 0.3, off, 0.22, v.out);
      const sum = G(c, 1);
      // 「あー」の声の響き(フォルマント)
      [[800, 3, 1], [1150, 4, 0.55], [2900, 5, 0.3]].forEach(([fr, q, g]) => sum.connect(F(c, 'bandpass', fr, q, G(c, g, amp))));
      sum.connect(F(c, 'lowpass', 500, 0.7, G(c, 0.35, amp)));
      const os = [-11, 0, 10].map((det, i) => { const o = O(c, 'sawtooth', f, t, end, spread(c, [-0.45, 0, 0.45][i], sum)); o.detune.value = det; return o; });
      vibrato(c, t, 0.35, 5, 12, end, os.map(o => o.detune));
    } },
    whistle: { label: '口笛', group: 'yo', range: [72, 98], play(v) {
      const { c, t, f, d, vel } = v, off = t + d, end = off + 0.3;
      const amp = hold(c, t, 0.18 * vel, 0.04, 0.9, 0.1, off, 0.05, v.out);
      const o = O(c, 'sine', f, t, end, amp);
      o.detune.setValueAtTime(-60, t); o.detune.linearRampToValueAtTime(0, t + 0.06);
      vibrato(c, t, 0.2, 5.5, 18, end, [o.detune]);
      N(c, 'white', t, end, F(c, 'bandpass', clampF(c, f), 8, hold(c, t, 0.05 * vel, 0.02, 0.5, 0.1, off, 0.05, v.out)));
    } },

    /* ---------- チップチューン ---------- */
    sq: { label: '矩形波 50%', group: 'chip', range: [48, 96], play: v => chip(v, 'pulse50', 0.12) },
    sq25: { label: '矩形波 25%', group: 'chip', range: [48, 96], play: v => chip(v, 'pulse25', 0.13) },
    sq12: { label: '矩形波 12.5%', group: 'chip', range: [48, 96], play: v => chip(v, 'pulse12', 0.14) },
    tri: { label: '三角波', group: 'chip', range: [28, 84], play: v => chip(v, 'triangle', 0.32) },
    gb: { label: '波形メモリ', group: 'chip', range: [36, 96], play: v => chip(v, 'gbwave', 0.16) },

    /* ---------- ドラム ---------- */
    kick: { label: 'キック', group: 'drum', drum: 36, play(v) {
      const { c, t, vel } = v;
      const o = O(c, 'sine', 160, t, t + 0.6, hit(c, t, 0.95 * vel, 0.12, v.out, 0.002));
      o.frequency.exponentialRampToValueAtTime(48, t + 0.1);
      N(c, 'white', t, t + 0.02, F(c, 'highpass', 3000, 0.7, hit(c, t, 0.25 * vel, 0.004, v.out)));
    } },
    snare: { label: 'スネア', group: 'drum', drum: 38, play(v) {
      const { c, t, vel } = v;
      const o = O(c, 'triangle', 200, t, t + 0.2, hit(c, t, 0.45 * vel, 0.04, v.out));
      o.frequency.exponentialRampToValueAtTime(160, t + 0.05);
      N(c, 'white', t, t + 0.35, F(c, 'highpass', 1200, 0.7, hit(c, t, 0.5 * vel, 0.06, v.out)));
    } },
    hat: { label: 'ハイハット', group: 'drum', drum: 42, play(v) {
      const { c, t, vel } = v, tc = v.open ? 0.09 : 0.013;
      N(c, 'white', t, t + tc * 7, F(c, 'highpass', 7500, 0.7, F(c, 'bandpass', 10000, 0.8, hit(c, t, 0.45 * vel, tc, v.out))));
    } },
    clap: { label: 'クラップ', group: 'drum', drum: 39, play(v) {
      const { c, t, vel } = v, g = G(c, 0, v.out);
      [0, 0.011, 0.022].forEach(dt => { g.gain.setValueAtTime(0.6 * vel, t + dt); g.gain.setTargetAtTime(0, t + dt + 0.001, 0.004); });
      g.gain.setValueAtTime(0.45 * vel, t + 0.033); g.gain.setTargetAtTime(0, t + 0.034, 0.05);
      N(c, 'white', t, t + 0.4, F(c, 'bandpass', 1300, 1.2, g));
    } },
    tom: { label: 'タム', group: 'drum', drum: 45, play(v) {
      const { c, t, f, vel } = v;
      const o = O(c, 'sine', f * 1.35, t, t + 0.8, hit(c, t, 0.7 * vel, 0.13, v.out, 0.002));
      o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      N(c, 'white', t, t + 0.05, F(c, 'lowpass', 1500, 0.7, hit(c, t, 0.2 * vel, 0.02, v.out)));
    } },
    crash: { label: 'シンバル', group: 'drum', drum: 49, play(v) {
      const { c, t, vel } = v;
      N(c, 'white', t, t + 2.5, F(c, 'highpass', 4500, 0.7, hit(c, t, 0.3 * vel, 0.4, v.out)));
      N(c, 'white', t, t + 1, F(c, 'bandpass', 6500, 0.8, hit(c, t, 0.2 * vel, 0.12, v.out)));
    } },
    rim: { label: 'リム', group: 'drum', drum: 37, play(v) {
      const { c, t, vel } = v;
      O(c, 'triangle', 1700, t, t + 0.05, hit(c, t, 0.3 * vel, 0.008, v.out));
      O(c, 'square', 520, t, t + 0.05, hit(c, t, 0.08 * vel, 0.01, v.out));
    } },
    shaker: { label: 'シェイカー', group: 'drum', drum: 70, play(v) {
      const { c, t, vel } = v, g = G(c, 0, v.out);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18 * vel, t + 0.015); g.gain.setTargetAtTime(0, t + 0.015, 0.025);
      N(c, 'white', t, t + 0.2, F(c, 'highpass', 6000, 0.7, g));
    } },
    ckick: { label: 'チップキック', group: 'drum', drum: 36, play(v) {
      const { c, t, vel } = v;
      const o = O(c, 'triangle', 220, t, t + 0.25, hit(c, t, 0.7 * vel, 0.05, v.out));
      o.frequency.exponentialRampToValueAtTime(42, t + 0.07);
    } },
    csnare: { label: 'チップスネア', group: 'drum', drum: 38, play(v) {
      const { c, t, vel } = v;
      N(c, 'long', t, t + 0.3, hit(c, t, 0.3 * vel, 0.05, v.out), 1.6);
      O(c, wave(c, 'pulse50'), 220, t, t + 0.06, hit(c, t, 0.12 * vel, 0.015, v.out));
    } },
    chat: { label: 'チップハット', group: 'drum', drum: 42, play(v) {
      const { c, t, vel } = v, tc = v.open ? 0.08 : 0.012;
      N(c, 'short', t, t + tc * 7, hit(c, t, 0.13 * vel, tc, v.out), 3);
    } },
    cnoise: { label: 'チップノイズ', group: 'drum', drum: 49, play(v) {
      const { c, t, vel } = v;
      N(c, 'long', t, t + 2, hit(c, t, 0.25 * vel, 0.3, v.out), 0.7);
    } }
  };
  function chip(v, w, peak) {
    const { c, t, f, d, vel } = v, off = t + d, end = off + 0.15;
    const o = O(c, w === 'triangle' ? 'triangle' : wave(c, w), f, t, end, hold(c, t, peak * vel, 0.002, 0.75, 0.25, off, 0.012, v.out));
    if (d > 0.35) vibrato(c, t, 0.22, 6, 14, end, [o.detune]);
  }

  // ドラムセット: 並びの文字 → [楽器, 高さ(MIDI), 強さ, その他]
  const KITS = {
    std: { label: 'ふつうのドラム', map: { k: ['kick', 36, 1], s: ['snare', 38, 1], h: ['hat', 42, 0.8], o: ['hat', 46, 0.8, { open: true }], c: ['clap', 39, 1], t: ['tom', 50, 1], m: ['tom', 45, 1], f: ['tom', 40, 1], x: ['crash', 49, 1], r: ['rim', 37, 1], z: ['shaker', 70, 1] } },
    chip: { label: 'ファミコン風', map: { k: ['ckick', 36, 1], s: ['csnare', 38, 1], h: ['chat', 42, 1], o: ['chat', 46, 1, { open: true }], x: ['cnoise', 49, 1], t: ['tri', 45, 0.6] } },
    wa: { label: '和太鼓', map: { k: ['taiko', 37, 1], d: ['taiko', 43, 0.9], f: ['taikoka', 80, 1], s: ['shime', 67, 1], t: ['tsuzumi', 69, 1], h: ['kane', 88, 0.8, { short: true }], o: ['kane', 88, 0.9], c: ['hyoshigi', 92, 1], r: ['mokugyo', 72, 1], x: ['rin', 81, 1], z: ['suzu', 96, 1] } }
  };

  /* ================= 効果音 ================= */
  // レイヤーの書き方: { w:'sq'|'sq25'|'sq12'|'tri'|'sine'|'saw'|'noise'|'chip'|'chipshort', f:始めの高さHz, to:終わりの高さHz,
  //   t:始まる秒, d:長さ秒, a:立ち上がり秒, vol, hold:平らに保つ割合, arp:[半音], ar:アルペジオ1音の秒, vib:[速さHz, セント],
  //   lp:[始め, 終わり] ローパスHz, hp:ハイパスHz, inst:'koto' note:'c5' (楽器で鳴らす) }
  const SFX = {
    decide: { label: '決定', layers: [{ w: 'sq25', f: 988, arp: [0, 5], ar: 0.05, d: 0.14, vol: 0.32, hold: 0.6 }] },
    cursor: { label: 'カーソル', vary: 0.3, layers: [{ w: 'sq', f: 1480, d: 0.035, vol: 0.2, hold: 0.5 }] },
    cancel: { label: 'キャンセル', layers: [{ w: 'sq25', f: 784, arp: [0, -5], ar: 0.05, d: 0.13, vol: 0.28, hold: 0.5 }] },
    coin: { label: 'コイン', layers: [{ w: 'sq', f: 1319, arp: [0, 5], ar: 0.065, d: 0.42, vol: 0.26, hold: 0.2 }, { w: 'sine', f: 2637, t: 0.065, d: 0.3, vol: 0.06 }] },
    jump: { label: 'ジャンプ', vary: 0.5, layers: [{ w: 'sq25', f: 250, to: 640, d: 0.22, vol: 0.25, hold: 0.3 }] },
    hit: { label: 'ヒット', vary: 1.5, layers: [{ w: 'noise', d: 0.1, vol: 0.55, lp: [5000, 800] }, { w: 'sq', f: 190, to: 60, d: 0.09, vol: 0.3 }] },
    damage: { label: 'ダメージ', layers: [{ w: 'sq', f: 420, to: 110, d: 0.32, vol: 0.28, vib: [28, 120], hold: 0.3 }, { w: 'noise', d: 0.18, vol: 0.3, lp: [3000, 400] }] },
    levelup: { label: 'レベルアップ', layers: [{ w: 'sq25', f: 523, arp: [0, 4, 7, 12, 16, 19, 24], ar: 0.055, d: 0.6, vol: 0.24, hold: 0.7 }, { w: 'tri', f: 262, arp: [0, 4, 7, 12, 16, 19, 24], ar: 0.055, d: 0.6, vol: 0.3, hold: 0.7 }] },
    explosion: { label: '爆発', layers: [{ w: 'noise', d: 1.1, vol: 0.8, lp: [2600, 90], a: 0.005 }, { w: 'sine', f: 90, to: 28, d: 0.8, vol: 0.6 }, { w: 'chip', d: 0.5, vol: 0.25 }] },
    powerup: { label: 'パワーアップ', layers: [{ w: 'sq', f: 392, to: 1568, arp: [0, 4, 7, 12], ar: 0.035, loop: true, d: 0.6, vol: 0.2, hold: 0.7 }] },
    laser: { label: 'レーザー', vary: 1, layers: [{ w: 'sq', f: 1600, to: 220, d: 0.17, vol: 0.22 }, { w: 'saw', f: 1610, to: 230, d: 0.17, vol: 0.08 }] },
    heal: { label: '回復', layers: [{ w: 'sine', f: 784, arp: [0, 4, 7, 12, 16, 19], ar: 0.07, d: 0.7, vol: 0.25, hold: 0.6, vib: [7, 15] }, { w: 'tri', f: 1568, arp: [0, 4, 7, 12, 16, 19], ar: 0.07, t: 0.035, d: 0.7, vol: 0.12, hold: 0.6 }] },
    magic: { label: 'まほう', layers: [{ w: 'sine', f: 600, to: 1800, d: 0.5, vol: 0.2, vib: [18, 60] }, { w: 'noise', d: 0.55, vol: 0.12, hp: 6000, a: 0.15 }, { w: 'tri', f: 1200, arp: [0, 7, 12, 19, 24], ar: 0.06, t: 0.1, d: 0.45, vol: 0.1 }] },
    door: { label: 'とびら', layers: [{ w: 'noise', d: 0.35, vol: 0.4, lp: [600, 200], a: 0.02 }, { w: 'saw', f: 70, to: 55, d: 0.3, vol: 0.12, vib: [22, 40] }] },
    step: { label: 'あしおと', vary: 2, gap: 0.05, layers: [{ w: 'noise', d: 0.05, vol: 0.35, lp: [1100, 500] }] },
    pickup: { label: 'アイテム', layers: [{ w: 'tri', f: 784, arp: [0, 7, 12], ar: 0.05, d: 0.22, vol: 0.35, hold: 0.6 }, { w: 'sq12', f: 1568, arp: [0, 7, 12], ar: 0.05, d: 0.22, vol: 0.08 }] },
    error: { label: 'ブブー', layers: [{ w: 'sq', f: 140, d: 0.16, vol: 0.25, hold: 0.85 }, { w: 'sq', f: 147, d: 0.16, vol: 0.18, hold: 0.85 }, { w: 'sq', f: 140, t: 0.2, d: 0.22, vol: 0.25, hold: 0.85 }, { w: 'sq', f: 147, t: 0.2, d: 0.22, vol: 0.18, hold: 0.85 }] },
    pop: { label: 'ぽん', vary: 2, layers: [{ w: 'sine', f: 380, to: 1100, d: 0.08, vol: 0.4 }] },
    drop: { label: 'しずく', vary: 3, layers: [{ inst: 'shizuku', note: 'g5', d: 0.2, vol: 1 }] },
    swish: { label: 'すぶり', vary: 1, layers: [{ w: 'noise', d: 0.18, vol: 0.4, lp: [800, 4500], a: 0.06 }] },
    bounce: { label: 'はねる', vary: 1, layers: [{ w: 'tri', f: 200, to: 560, d: 0.13, vol: 0.4 }] },
    count: { label: 'ピッ', layers: [{ w: 'sine', f: 880, d: 0.12, vol: 0.3, hold: 0.7 }] },
    go: { label: 'スタート', layers: [{ w: 'sine', f: 1760, d: 0.45, vol: 0.3, hold: 0.5 }, { w: 'sq12', f: 1760, d: 0.3, vol: 0.06 }] },
    don: { label: 'ドン', layers: [{ inst: 'taiko', note: 37, d: 1 }] },
    kan: { label: 'カン', layers: [{ inst: 'hyoshigi', note: 92, d: 0.2 }, { inst: 'hyoshigi', note: 93, t: 0.16, d: 0.2, vol: 0.8 }] },
    pon: { label: 'ポン', layers: [{ inst: 'tsuzumi', note: 69, d: 0.5 }] },
    chirin: { label: 'チリン', layers: [{ inst: 'suzu', note: 96, d: 0.6 }] },
    gong: { label: 'ゴーン', layers: [{ inst: 'rin', note: 69, d: 3 }, { inst: 'rin', note: 57, d: 3, vol: 0.6 }] },

    /* ---------- ボードゲーム・ミニゲーム ---------- */
    koma: { label: '駒(パチッ)', group: 'board', vary: 0.6, layers: [{ w: 'noise', d: 0.04, vol: 0.7, lp: [6000, 1500] }, { w: 'sine', f: 1100, to: 700, d: 0.05, vol: 0.25 }, { w: 'sine', f: 190, to: 120, d: 0.08, vol: 0.3 }] },
    goishi: { label: '碁石(コトッ)', group: 'board', vary: 0.8, layers: [{ inst: 'ishi', note: 91, d: 0.1 }, { w: 'sine', f: 240, to: 160, d: 0.09, vol: 0.25 }] },
    correct: { label: 'ピンポン(正解)', group: 'game', layers: [{ w: 'sine', f: 1319, d: 0.25, vol: 0.3, hold: 0.4 }, { w: 'sine', f: 1047, t: 0.18, d: 0.5, vol: 0.3, hold: 0.3 }] },
    match: { label: 'そろった', group: 'game', vary: 1, layers: [{ w: 'sine', f: 1047, arp: [0, 4, 7], ar: 0.045, d: 0.2, vol: 0.25, hold: 0.6 }, { w: 'tri', f: 2093, arp: [0, 4, 7], ar: 0.045, d: 0.2, vol: 0.08 }] },
    tick: { label: 'カチ(時計)', group: 'game', gap: 0.05, layers: [{ w: 'sine', f: 2200, d: 0.02, vol: 0.25 }, { w: 'noise', d: 0.012, vol: 0.2, hp: 5000 }] },
    gacha: { label: 'ガチャを回す', group: 'game', layers: [0, 0.07, 0.14, 0.21, 0.28].map(t => ({ w: 'noise', t, d: 0.03, vol: 0.35, lp: [3000, 1500] })).concat([{ w: 'sine', f: 300, to: 900, t: 0.42, d: 0.1, vol: 0.35 }]) },
    rare: { label: 'レアだ！', group: 'game', layers: [{ w: 'sine', f: 523, arp: [0, 4, 7, 12, 16, 19, 24, 28], ar: 0.045, d: 0.5, vol: 0.18, hold: 0.8 }, { inst: 'bell', note: 'c7', t: 0.38, d: 1 }, { inst: 'bell', note: 'e7', t: 0.38, d: 1, vol: 0.7 }, { inst: 'bell', note: 'g7', t: 0.38, d: 1, vol: 0.6 }, { w: 'noise', t: 0.3, d: 1, vol: 0.08, hp: 7000, a: 0.1 }] },
    jackpot: { label: '大当たり', group: 'game', layers: [{ w: 'sq', f: 1319, arp: [0, 5, 12, 17], ar: 0.04, loop: true, d: 1.2, vol: 0.16, hold: 0.8 }, { w: 'tri', f: 659, arp: [0, 4, 7, 12], ar: 0.08, loop: true, d: 1.2, vol: 0.25, hold: 0.8 }, { inst: 'bell', note: 'c7', t: 1.1, d: 1.2 }] },
    chest: { label: 'たからばこ', group: 'game', layers: [{ w: 'saw', f: 90, to: 140, d: 0.25, vol: 0.08, vib: [30, 40], lp: [800, 700] }, { w: 'tri', f: 1047, arp: [0, 4, 7, 12, 16], ar: 0.06, t: 0.2, d: 0.5, vol: 0.25, hold: 0.5 }, { w: 'sine', f: 2093, arp: [0, 4, 7, 12], ar: 0.06, t: 0.26, d: 0.5, vol: 0.08 }] },

    /* ---------- たたかい ---------- */
    slash: { label: '斬る', group: 'battle', vary: 1, layers: [{ w: 'noise', d: 0.16, vol: 0.5, lp: [1500, 9000], a: 0.03 }, { w: 'sq12', f: 2400, to: 1200, t: 0.05, d: 0.12, vol: 0.06 }] },
    guard: { label: 'ガード', group: 'battle', vary: 0.5, layers: [{ w: 'sq', f: 620, d: 0.08, vol: 0.18 }, { w: 'sine', f: 1560, d: 0.35, vol: 0.12 }, { w: 'sine', f: 2380, d: 0.25, vol: 0.08 }, { w: 'noise', d: 0.05, vol: 0.35, hp: 3000 }] },
    shot: { label: '発射', group: 'battle', vary: 1, layers: [{ w: 'noise', d: 0.12, vol: 0.5, lp: [6000, 600] }, { w: 'sq', f: 900, to: 200, d: 0.1, vol: 0.15 }] },
    charge: { label: 'ためる', group: 'battle', layers: [{ w: 'saw', f: 110, to: 880, d: 1, vol: 0.1, lp: [400, 4000], vib: [12, 30] }, { w: 'sine', f: 220, to: 1760, d: 1, vol: 0.12 }] },
    warp: { label: 'ワープ', group: 'battle', layers: [{ w: 'sine', f: 200, to: 1600, d: 0.55, vol: 0.22, vib: [30, 90] }, { w: 'sq12', f: 400, to: 3200, d: 0.55, vol: 0.05, vib: [30, 90] }] },

    /* ---------- 画面の操作 ---------- */
    menu: { label: 'ひらく', group: 'ui', layers: [{ w: 'sine', f: 500, to: 900, d: 0.09, vol: 0.22 }, { w: 'noise', d: 0.08, vol: 0.06, lp: [1000, 5000] }] },
    menuclose: { label: 'とじる', group: 'ui', layers: [{ w: 'sine', f: 900, to: 500, d: 0.09, vol: 0.22 }, { w: 'noise', d: 0.08, vol: 0.06, lp: [5000, 1000] }] },
    talk: { label: '会話(ポポポ)', group: 'ui', vary: 0.5, gap: 0.045, layers: [{ w: 'sq25', f: 620, d: 0.04, vol: 0.12, hold: 0.6 }] },
    type: { label: 'タイプ', group: 'ui', vary: 1, layers: [{ w: 'noise', d: 0.025, vol: 0.3, lp: [4000, 2000] }, { w: 'sq12', f: 1800, d: 0.015, vol: 0.05 }] },

    /* ---------- 自然・道具 ---------- */
    firework: { label: '花火', group: 'nature', layers: [{ w: 'sine', f: 800, to: 2200, d: 0.9, vol: 0.08, vib: [9, 30] }, { w: 'noise', t: 0.95, d: 1.6, vol: 0.7, lp: [3000, 80], a: 0.005 }, { w: 'sine', f: 70, to: 30, t: 0.95, d: 1.2, vol: 0.55 }, { w: 'chipshort', t: 1.15, d: 1, vol: 0.12, hp: 4000 }] },
    splash: { label: '水しぶき', group: 'nature', vary: 1, layers: [{ w: 'noise', d: 0.45, vol: 0.5, lp: [1500, 6000], a: 0.01 }, { w: 'noise', t: 0.05, d: 0.5, vol: 0.25, hp: 5000 }, { inst: 'shizuku', note: 'c6', t: 0.12, d: 0.1, vol: 0.5 }, { inst: 'shizuku', note: 'f6', t: 0.22, d: 0.1, vol: 0.35 }] },
    paper: { label: '紙をめくる', group: 'nature', vary: 0.5, layers: [{ w: 'noise', d: 0.22, vol: 0.25, hp: 2500, a: 0.05 }, { w: 'noise', t: 0.08, d: 0.12, vol: 0.2, lp: [6000, 3000] }] },
    brush: { label: '筆', group: 'nature', vary: 0.5, layers: [{ w: 'noise', d: 0.35, vol: 0.22, lp: [600, 2500], a: 0.12 }, { w: 'noise', d: 0.3, vol: 0.05, hp: 6000, a: 0.1 }] }
  };
  // 効果音のなかま分け(見本ページの並び)
  const SFX_GROUPS = { rpg: 'RPG', game: 'ミニゲーム', board: 'ボードゲーム', battle: 'たたかい', ui: '画面の操作', nature: '自然・道具', wa: '和の音' };
  ['decide', 'cursor', 'cancel', 'coin', 'levelup', 'heal', 'magic', 'door', 'step', 'pickup', 'error', 'powerup'].forEach(k => SFX[k].group = 'rpg');
  ['jump', 'pop', 'bounce', 'count', 'go', 'drop'].forEach(k => SFX[k].group = 'game');
  ['hit', 'damage', 'explosion', 'laser', 'swish'].forEach(k => SFX[k].group = 'battle');
  ['don', 'kan', 'pon', 'chirin', 'gong'].forEach(k => SFX[k].group = 'wa');
  const SFX_WAVE = { sq: 'pulse50', sq25: 'pulse25', sq12: 'pulse12', tri: 'triangle', sine: 'sine', saw: 'sawtooth' };

  /* ================= エンジン本体 ================= */
  const SONGS = {};
  const LOOK = 0.15, TICK = 25;

  function create(opts) {
    opts = opts || {};
    const hasWin = typeof window !== 'undefined', hasDoc = typeof document !== 'undefined';
    let c = null, master, comp, music, bgm, sfxBus, revIn, roomIn, analyser, unlocked = false, timer = null;
    const maxVoices = opts.maxVoices || 90, live = [];
    const vol = { master: 0.8, music: 0.7, sfx: 0.9 };
    let muted = false;
    const players = new Set(), resumeAt = new Map(), lastSfx = new Map();
    let current = null, jingleCount = 0;
    const listeners = {};
    const emit = (n, x) => (listeners[n] || []).forEach(f => { try { f(x); } catch (e) { } });

    if (opts.persist) try {
      const s = JSON.parse(localStorage.getItem(opts.persist) || 'null');
      if (s) { Object.assign(vol, s.vol || {}); muted = !!s.muted; }
    } catch (e) { }
    const save = () => { if (opts.persist) try { localStorage.setItem(opts.persist, JSON.stringify({ vol, muted })); } catch (e) { } };

    function ensure() {
      if (c) return c;
      const AC = opts.AudioContext || (hasWin && (window.AudioContext || window.webkitAudioContext));
      if (!AC) return null;
      try { c = new AC({ latencyHint: 'interactive' }); } catch (e) { c = new AC(); }
      master = G(c, muted ? 0 : vol.master);
      // 音の仕上げ: 低音と高音を少し持ち上げ → コンプレッサー → 割れないようにリミッター
      const lo = c.createBiquadFilter(); lo.type = 'lowshelf'; lo.frequency.value = 120; lo.gain.value = 2;
      const hi = c.createBiquadFilter(); hi.type = 'highshelf'; hi.frequency.value = 8000; hi.gain.value = 1.5;
      comp = c.createDynamicsCompressor();
      comp.threshold.value = -10; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.2;
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -1.5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
      analyser = c.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = 0.75;
      master.connect(lo); lo.connect(hi); hi.connect(comp); comp.connect(lim); lim.connect(analyser); analyser.connect(c.destination);
      music = G(c, vol.music, master); bgm = G(c, 1, music); sfxBus = G(c, vol.sfx, master);
      // 響き2種類: ホール(rev)と部屋(room)
      const conv = c.createConvolver();
      conv.buffer = buf(c, impulse(c.sampleRate, 2.6, { pre: 0.018, dark: 0.8, shape: 3 }));
      revIn = G(c, 1); revIn.connect(conv); conv.connect(G(c, 0.3, master));
      const conv2 = c.createConvolver();
      conv2.buffer = buf(c, impulse(c.sampleRate, 0.9, { pre: 0.004, dark: 0.6, shape: 2.2 }));
      roomIn = G(c, 1); roomIn.connect(conv2); conv2.connect(G(c, 0.35, master));
      if (c.addEventListener) c.addEventListener('statechange', () => emit('state', c.state));
      return c;
    }

    function setSession() {
      try {
        if (typeof navigator !== 'undefined' && navigator.audioSession)
          navigator.audioSession.type = opts.ignoreSilentSwitch ? 'playback' : 'ambient';
      } catch (e) { }
    }
    // iPhone などで、最初のタップの中で音を出せるようにする
    function unlock() {
      const k = ensure();
      if (!k) return;
      if (unlocked && k.state === 'running') return;
      setSession();
      if (k.state !== 'running' && k.resume) { const p = k.resume(); if (p && p.catch) p.catch(() => { }); }
      try { const s = k.createBufferSource(); s.buffer = k.createBuffer(1, 1, 22050); s.connect(k.destination); s.start(0); } catch (e) { }
      if (!unlocked) { unlocked = true; emit('unlock'); }
    }
    if (hasDoc && opts.autoUnlock !== false) {
      ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'].forEach(n =>
        document.addEventListener(n, unlock, { capture: true, passive: true }));
      if (opts.pauseHidden !== false) document.addEventListener('visibilitychange', () => {
        if (!c) return;
        if (document.hidden) { if (c.state === 'running') c.suspend(); }
        else if (unlocked && c.resume) { const p = c.resume(); if (p && p.catch) p.catch(() => { }); }
      });
    }
    const running = () => c && c.state === 'running';
    // タップで再開をたのんだ直後(まだ suspended)でも鳴らせるようにする
    const ready = () => running() || (unlocked && c.state !== 'closed' && !(hasDoc && document.hidden));

    function tick() {
      if (!c) return;
      const now = c.currentTime;
      for (const p of Array.from(players)) p.schedule(now + LOOK, now);
      if (!players.size && timer) { clearInterval(timer); timer = null; }
    }
    const kick = () => { if (!timer) timer = setInterval(tick, TICK); tick(); };

    function voice(name, out, t, m, d, vel, extra, drop) {
      const ins = INST[name];
      if (!ins) throw new Error('そんな楽器はありません: ' + name);
      // スマホが重くならないように、同時に鳴る音の数をおさえる(曲の音だけ。効果音は必ず鳴らす)
      const now = c.currentTime;
      while (live.length && live[0] < now) live.shift();
      if (drop && live.length >= maxVoices) return false;
      const e = t + Math.max(0.02, d) + 1, i = live.findIndex(x => x > e);
      if (i < 0) live.push(e); else live.splice(i, 0, e);
      const v = Object.assign({ c, out, t, m, f: mtof(m), d: Math.max(0.02, d), vel: Math.max(0, Math.min(1.5, vel)) }, extra || {});
      ins.play(v);
      return true;
    }

    /* ---------- 曲を鳴らす人 ---------- */
    function Player(song, o) {
      const cs = compileSong(song), now = c.currentTime;
      const P = this;
      P.song = song; P.o = o; P.done = false; P.dead = false;
      P.tempo = song.tempo || 120; P.rate = o.rate || 1; P.spb = 60 / (P.tempo * P.rate);
      P.trans = (song.transpose || 0) + (o.transpose || 0);
      P.out = G(c, 0, o.direct ? music : bgm);
      const fadeIn = o.fadeIn || 0.015, top = o.volume === undefined ? (song.volume || 1) : o.volume;
      const st = Math.max(now, o.startAt || 0);
      P.top = top;
      P.out.gain.setValueAtTime(0, now); if (st > now) P.out.gain.setValueAtTime(0, st);
      P.out.gain.linearRampToValueAtTime(top, st + fadeIn);
      const startBeat = Math.max(0, o.at || 0);
      P.t0 = st > now ? st : now + 0.05; P.b0 = startBeat;
      P.level = o.intensity || 0;
      P.tracks = cs.tracks.map(tr => {
        const sp = tr.spec, lv = sp.layer || 0, base = sp.vol === undefined ? 0.8 : sp.vol;
        const g = G(c, lv > P.level ? 0 : base);
        let tail = g;
        if (sp.pan && c.createStereoPanner) { const pn = c.createStereoPanner(); pn.pan.value = sp.pan; g.connect(pn); tail = pn; }
        tail.connect(P.out);
        if (sp.rev) { const r = G(c, sp.rev, revIn); g.connect(r); }
        if (sp.room) { const r = G(c, sp.room, roomIn); g.connect(r); }
        if (sp.echo) {
          const dl = c.createDelay(2), fb = G(c, 0.35), wet = G(c, sp.echo, P.out);
          dl.delayTime.value = Math.min(1.9, (sp.echoBeat || 0.75) * P.spb);
          g.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet);
        }
        const s = { tr, g, idx: 0, off: 0, done: false, layer: lv, base, quietAt: lv > P.level ? 0 : Infinity };
        seek(s, startBeat, cs.loop);
        return s;
      });
      P.cs = cs;
      P.endBeat = cs.loop ? Infinity : cs.end;
    }
    function seek(s, b, loop) {
      const tr = s.tr;
      let local = b, off = 0;
      if (loop && b >= tr.end && tr.loopLen > 0) {
        const k = Math.floor((b - tr.L) / tr.loopLen);
        local = b - k * tr.loopLen; off = k * tr.loopLen;
        if (local >= tr.end) { local -= tr.loopLen; off += tr.loopLen; }
      }
      let i = tr.ev.findIndex(e => e.t >= local - 1e-9);
      if (i < 0) i = tr.ev.length;
      s.idx = i; s.off = off;
    }
    Player.prototype.b2t = function (b) { return this.t0 + (b - this.b0) * this.spb; };
    Player.prototype.t2b = function (t) { return this.b0 + (t - this.t0) / this.spb; };
    Player.prototype.schedule = function (until, now) {
      const P = this;
      if (P.dead) return;
      if (P.stopAt !== undefined) {
        if (now >= P.stopAt) { P.kill(); return; }
        until = Math.min(until, P.stopAt);
      }
      const bu = P.t2b(until), loop = P.cs.loop, sw = (P.song.swing || 0) / 6, human = P.song.human !== false;
      let alive = 0;
      for (const s of P.tracks) {
        const tr = s.tr;
        let guard = 0;
        while (!s.done) {
          if (s.idx >= tr.ev.length) {
            if (loop && tr.loopLen > 0 && tr.loopIdx < tr.ev.length) { s.idx = tr.loopIdx; s.off += tr.loopLen; }
            else { s.done = true; break; }
          }
          const e = tr.ev[s.idx];
          let b = e.t + s.off;
          if (b > bu) break;
          if (sw && Math.abs((e.t % 1) - 0.5) < 1e-6) b += sw;
          let t = P.b2t(b);
          if (human) t += (Math.random() - 0.5) * 0.006;
          if (t >= now - 0.02 && t < s.quietAt) P.fire(s, e, Math.max(t, now));
          s.idx++;
          if (++guard > 2000) break;
        }
        if (!s.done) alive++;
      }
      if (!alive && !P.done) {
        P.done = true;
        const endT = P.b2t(P.cs.end) + (P.song.tail === undefined ? 1.2 : P.song.tail);
        P.stopAt = endT;
        if (P.o.onEnd) setTimeout(P.o.onEnd, Math.max(0, (P.b2t(P.cs.end) - now) * 1000));
      }
    };
    Player.prototype.fire = function (s, e, t) {
      const P = this, sp = s.tr.spec, human = P.song.human !== false;
      const vel = e.v * (sp.velocity || 1) * (human ? 0.94 + Math.random() * 0.12 : 1);
      if (s.tr.drum) {
        const kit = KITS[sp.kit || 'std'] || KITS.std, h = kit.map[e.p];
        if (!h) return;
        voice(h[0], s.g, t, h[1], 0.2, vel * h[2], h[3], true);
      } else {
        const name = e.inst || sp.inst || 'piano';
        voice(name, s.g, t, e.m + P.trans + (sp.transpose || 0), e.d * e.g * P.spb, vel, null, true);
      }
    };
    Player.prototype.stop = function (fade, at) {
      const P = this;
      if (P.dead) return;
      const now = c.currentTime, f = Math.max(0.01, fade || 0.01), t = Math.max(now, at || 0);
      if (P.song.id && P.song.loop !== false) resumeAt.set(P.song.id, Math.max(0, P.t2b(t)));
      P.out.gain.cancelScheduledValues(now);
      P.out.gain.setValueAtTime(t > now ? P.top : P.out.gain.value, now);
      if (t > now) P.out.gain.setValueAtTime(P.top, t);
      P.out.gain.linearRampToValueAtTime(0, t + f);
      P.stopAt = t + f;
    };
    // 盛り上がりの段階を変える(layer がこの数以下のトラックが鳴る)
    Player.prototype.setLevel = function (n, fade) {
      const P = this, now = c.currentTime, f = Math.max(0.02, fade === undefined ? 1 : fade);
      P.level = n;
      for (const s of P.tracks) {
        const on = s.layer <= n;
        s.g.gain.cancelScheduledValues(now); s.g.gain.setValueAtTime(s.g.gain.value, now);
        s.g.gain.linearRampToValueAtTime(on ? s.base : 0, now + f);
        s.quietAt = on ? Infinity : (s.quietAt === Infinity ? now + f : s.quietAt);
      }
    };
    Player.prototype.kill = function () {
      const P = this;
      if (P.dead) return;
      P.dead = true; players.delete(P);
      const out = P.out;
      setTimeout(() => { try { out.disconnect(); } catch (e) { } }, 3000);
      if (current === P) { current = null; emit('song', null); }
    };
    Player.prototype.setRate = function (r) {
      const P = this, now = c.currentTime;
      P.b0 = P.t2b(Math.max(now, P.t0)); P.t0 = Math.max(now, P.t0);
      P.rate = r; P.spb = 60 / (P.tempo * r);
    };

    function songOf(s) {
      if (typeof s === 'string') {
        if (!SONGS[s]) throw new Error('そんな曲はありません: ' + s);
        return SONGS[s];
      }
      return s;
    }

    const E = {
      version: '2.0.0',
      unlock,
      get ctx() { return ensure(); },
      get unlocked() { return unlocked; },
      get running() { return !!running(); },
      analyser() { ensure(); return analyser; },
      on(n, f) { (listeners[n] = listeners[n] || []).push(f); return E; },

      /** 曲を流す。同じ曲が流れているときは何もしない。 o: {fade, fadeIn, resume, at, rate, transpose, volume, restart, onEnd} */
      play(s, o) {
        o = Object.assign({}, o || {});
        const song = songOf(s);
        if (!ensure()) return null;
        if (current && !current.dead && current.song === song && current.stopAt === undefined && !o.restart) return current;
        const had = current && !current.dead;
        let at = 0;
        // 小節(または拍)の頭で切りかえる
        if (had && o.sync && current.stopAt === undefined) {
          const unit = o.sync === 'beat' ? 1 : (current.cs.bar || 4), now = c.currentTime;
          const nb = Math.ceil((current.t2b(now + 0.08) - 1e-6) / unit) * unit, st = current.b2t(nb);
          if (st - now < 6) { at = st; o.startAt = st; }
        }
        const fade = o.fade === undefined ? (had ? (at ? 0.12 : 0.8) : 0) : o.fade;
        if (had) current.stop(fade, at ? at - 0.01 : 0);
        if (o.fadeIn === undefined) o.fadeIn = had ? (at ? 0.02 : Math.max(0.05, fade * 0.8)) : 0.015;
        if ((o.resume || o.from === 'resume') && song.id && resumeAt.has(song.id)) o.at = resumeAt.get(song.id);
        const p = new Player(song, o);
        players.add(p); current = p; kick();
        emit('song', song);
        return p;
      },
      /** 曲を止める(fade 秒でフェードアウト)。止めた位置は覚えておき、play(id,{resume:true}) で続きから */
      stop(o) { o = o || {}; if (current) current.stop(o.fade === undefined ? 0.5 : o.fade); current = null; emit('song', null); },
      /** ジングル(ファンファーレなど)。流れている曲を小さくするか、一時停止して、終わったら戻す */
      jingle(s, o) {
        o = o || {};
        const song = songOf(s);
        if (!ensure()) return Promise.resolve();
        return new Promise(res => {
          const back = current && !current.dead ? current.song : null;
          const pause = !!o.pause && back;
          if (pause) E.stop({ fade: 0.08 });
          const now = c.currentTime, duck = o.duck === undefined ? 0.15 : o.duck;
          jingleCount++;
          bgm.gain.cancelScheduledValues(now); bgm.gain.setValueAtTime(bgm.gain.value, now); bgm.gain.linearRampToValueAtTime(duck, now + 0.08);
          const p = new Player(song, { direct: true, onEnd: () => {
            if (--jingleCount <= 0) {
              jingleCount = 0;
              const t = c.currentTime; bgm.gain.cancelScheduledValues(t); bgm.gain.setValueAtTime(bgm.gain.value, t); bgm.gain.linearRampToValueAtTime(1, t + (o.back || 0.6));
            }
            if (pause) E.play(back, { resume: true, fade: 0, fadeIn: o.back || 0.6 });
            res();
          } });
          players.add(p); kick();
        });
      },
      /** 盛り上がりの段階。0=ふつう、1=ピンチ など。曲のトラックの layer がこの数以下なら鳴る。数なしで今の段階 */
      intensity(n, fade) {
        if (n === undefined) return current && !current.dead ? current.level : 0;
        if (current && !current.dead) current.setLevel(Math.max(0, n | 0), fade);
        emit('intensity', n);
        return n;
      },
      /** data-oto="coin" のボタンを押すと効果音、data-oto-play="town" で曲、data-oto-jingle、data-oto-stop */
      bind(rootEl) {
        if (!hasDoc) return E;
        const r = rootEl || document, sel = '[data-oto],[data-oto-play],[data-oto-jingle],[data-oto-stop]';
        const find = ev => ev.target && ev.target.closest ? ev.target.closest(sel) : null;
        const safe = f => { try { f(); } catch (e) { if (typeof console !== 'undefined') console.warn('oto:', e.message); } };
        r.addEventListener('pointerdown', ev => {
          const el = find(ev);
          if (el && el.hasAttribute('data-oto')) { unlock(); safe(() => E.sfx(el.getAttribute('data-oto'))); }
        }, { passive: true });
        r.addEventListener('click', ev => {
          const el = find(ev);
          if (!el) return;
          unlock();
          if (el.hasAttribute('data-oto-play')) safe(() => E.play(el.getAttribute('data-oto-play'), { sync: el.hasAttribute('data-oto-sync') ? 'bar' : undefined }));
          if (el.hasAttribute('data-oto-jingle')) safe(() => E.jingle(el.getAttribute('data-oto-jingle')));
          if (el.hasAttribute('data-oto-stop')) E.stop();
        });
        return E;
      },
      /** 今の曲の速さ(1=ふつう、1.25 でいそげ) */
      rate(r) { if (current && !current.dead) current.setRate(r); },
      /** 今の曲のトラックの音量(名前で) */
      mix(name, v, fade) {
        if (!current || current.dead) return;
        const s = current.tracks.find(x => x.tr.name === name);
        if (!s) return;
        const now = c.currentTime;
        s.g.gain.cancelScheduledValues(now); s.g.gain.setValueAtTime(s.g.gain.value, now);
        s.g.gain.linearRampToValueAtTime(v, now + (fade || 0.3));
      },
      /** 今の位置(拍)。リズムゲームなどで使える */
      beat() { return current && !current.dead && c ? Math.max(0, current.t2b(c.currentTime)) : 0; },
      get song() { return current && !current.dead ? current.song : null; },
      get player() { return current && !current.dead ? current : null; },
      forget(id) { if (id) resumeAt.delete(id); else resumeAt.clear(); },

      /** 効果音。o: {pitch:半音, speed, vol, pan, vary} */
      sfx(name, o) {
        o = o || {};
        const spec = typeof name === 'string' ? SFX[name] : name;
        if (!spec) throw new Error('そんな効果音はありません: ' + name);
        if (!ensure() || !ready()) return false;
        const now = c.currentTime, key = typeof name === 'string' ? name : spec;
        if (now - (lastSfx.get(key) || -1) < (spec.gap || 0.03)) return false;
        lastSfx.set(key, now);
        const vary = o.vary === undefined ? (spec.vary || 0) : o.vary;
        const semi = (o.pitch || 0) + (vary ? (Math.random() * 2 - 1) * vary : 0);
        const k = Math.pow(2, semi / 12), sp = 1 / (o.speed || 1);
        let out = G(c, (o.vol === undefined ? 1 : o.vol) * (spec.vol || 1));
        if (o.pan && c.createStereoPanner) { const pn = c.createStereoPanner(); pn.pan.value = o.pan; out.connect(pn); pn.connect(sfxBus); } else out.connect(sfxBus);
        const rv = o.rev === undefined ? (spec.rev || 0) : o.rev;
        if (rv) out.connect(G(c, rv * vol.sfx, revIn));
        let end = 0;
        spec.layers.forEach(L => { end = Math.max(end, layer(L, now + 0.004, k, sp, out)); });
        setTimeout(() => { try { out.disconnect(); } catch (e) { } }, (end - now + 2) * 1000);
        return true;
      },
      /** 楽器を1音鳴らす。note は 'c5' か MIDI 番号。o: {len:秒, vel, bus:'sfx'|'music'} */
      note(inst, note, o) {
        o = o || {};
        if (!ensure() || !ready()) return false;
        const ins = INST[inst];
        if (!ins) throw new Error('そんな楽器はありません: ' + inst);
        const m = note === undefined || note === null ? (ins.drum || 60) : noteToMidi(note);
        let bus = o.bus === 'music' ? music : sfxBus;
        if (o.rev) { const g = G(c, 1, bus); g.connect(G(c, o.rev * vol.sfx, revIn)); bus = g; setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 8000); }
        voice(inst, bus, c.currentTime + 0.004, m, o.len || 0.5, o.vel === undefined ? 0.9 : o.vel, o.extra);
        return true;
      },
      /** ドラムセットの1打 */
      drum(kit, ch, vel) {
        const h = (KITS[kit] || KITS.std).map[ch];
        if (!h || !ensure() || !ready()) return false;
        voice(h[0], sfxBus, c.currentTime + 0.004, h[1], 0.2, (vel || 0.9) * h[2], h[3]);
        return true;
      },

      /** 音量 0〜1: 'master' | 'music' | 'sfx' */
      volume(kind, v) {
        if (v === undefined) return vol[kind];
        vol[kind] = Math.max(0, Math.min(1, v)); save();
        if (c) {
          const n = { master, music, sfx: sfxBus }[kind], tv = kind === 'master' && muted ? 0 : vol[kind];
          n.gain.setTargetAtTime(tv, c.currentTime, 0.03);
        }
        return vol[kind];
      },
      mute(b) {
        if (b === undefined) return muted;
        muted = !!b; save();
        if (c) master.gain.setTargetAtTime(muted ? 0 : vol.master, c.currentTime, 0.03);
        return muted;
      },
      /** iPhone のマナーモード(消音スイッチ)でも鳴らすか */
      silentSwitch(ignore) { opts.ignoreSilentSwitch = !!ignore; setSession(); }
    };

    function layer(L, t0, k, sp, out) {
      const t = t0 + (L.t || 0) * sp, d = (L.d || 0.1) * sp;
      if (L.inst) {
        const m = noteToMidi(L.note === undefined ? (INST[L.inst].drum || 60) : L.note) + 12 * Math.log2(k);
        voice(L.inst, out, t, m, d, L.vol === undefined ? 1 : L.vol);
        return t + d + 1;
      }
      const a = (L.a || 0.002) * sp, peak = L.vol === undefined ? 0.3 : L.vol, hd = (L.hold || 0) * d;
      const g = G(c, 0);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
      if (hd > a) g.gain.setValueAtTime(peak, t + hd);
      g.gain.setTargetAtTime(0, Math.max(t + a, t + hd), Math.max(0.005, (d - Math.max(a, hd)) / 4));
      let head = g;
      if (L.lp) { const lp = F(c, 'lowpass', L.lp[0], 0.8, head); lp.frequency.setValueAtTime(L.lp[0], t); lp.frequency.exponentialRampToValueAtTime(Math.max(30, L.lp[1]), t + d); head = lp; }
      if (L.hp) head = F(c, 'highpass', L.hp, 0.7, head);
      g.connect(out);
      const end = t + d + 0.05;
      if (L.w === 'noise' || L.w === 'chip' || L.w === 'chipshort') {
        N(c, L.w === 'noise' ? 'white' : (L.w === 'chip' ? 'long' : 'short'), t, end, head, (L.rate || 1) * k);
        return end;
      }
      const f0 = (L.f || 440) * k, o = O(c, SFX_WAVE[L.w] && SFX_WAVE[L.w].indexOf('pulse') === 0 ? wave(c, SFX_WAVE[L.w]) : (SFX_WAVE[L.w] || 'square'), f0, t, end, head);
      if (L.to) o.frequency.exponentialRampToValueAtTime(L.to * k, t + d);
      if (L.arp) {
        const ar = (L.ar || 0.05) * sp, steps = L.arp;
        for (let i = 1; t + i * ar < t + d; i++) {
          if (i >= steps.length && !L.loop) break;
          o.detune.setValueAtTime(100 * steps[i % steps.length], t + i * ar);
        }
      }
      if (L.vib) {
        const lf = c.createOscillator(), lg = G(c, L.vib[1]);
        lf.frequency.value = L.vib[0]; lf.connect(lg); lg.connect(o.detune); lf.start(t); lf.stop(end);
      }
      return end;
    }
    if (opts.bind) E.bind(opts.bind === true ? null : opts.bind);
    return E;
  }

  function addSongs(obj) {
    Object.keys(obj).forEach(id => { const s = obj[id]; s.id = s.id || id; delete s._c; SONGS[id] = s; });
  }

  return {
    create, addSongs, parseMML, parsePattern, compileSong, noteToMidi, mtof, scaleNotes, ksRender,
    INST, SFX, SFX_GROUPS, KITS, SONGS, SCALES, version: '2.0.0',
    get instruments() { return Object.keys(INST).map(k => ({ id: k, label: INST[k].label, group: INST[k].group })); }
  };
});
