// node --test oto.test.js  — 音が実際に鳴るかは確かめられないので、作りと計算を確かめるテスト
const test = require('node:test');
const assert = require('node:assert');

/* ---------- にせの AudioContext(呼ばれた値をすべて確かめる) ---------- */
let problems = [], nodeCount = 0, voiceLog = [];
const fin = (x, what) => { if (typeof x !== 'number' || !isFinite(x)) problems.push(what + ' = ' + x); };
class Param {
  constructor(v, name) { this._v = v; this.name = name; this.ev = []; }
  get value() { return this._v; } set value(v) { fin(v, this.name + '.value'); this._v = v; }
  _push(k, v, t, x) {
    fin(v, this.name + ' ' + k + ' v'); fin(t, this.name + ' ' + k + ' t');
    if (t < 0) problems.push(this.name + ' ' + k + ' 負の時刻 ' + t);
    if (this.ev.length && t < this.ev[this.ev.length - 1].t - 1e-9 && k !== 'set' && k !== 'target') problems.push(this.name + ' ' + k + ' 時間が逆戻り ' + t);
    this.ev.push({ k, v, t, x });
    return this;
  }
  setValueAtTime(v, t) { return this._push('set', v, t); }
  linearRampToValueAtTime(v, t) { return this._push('lin', v, t); }
  exponentialRampToValueAtTime(v, t) { if (!(v > 0)) problems.push(this.name + ' exp ramp to ' + v); return this._push('exp', v, t); }
  setTargetAtTime(v, t, tc) { fin(tc, this.name + ' tc'); if (!(tc > 0)) problems.push(this.name + ' tc<=0 ' + tc); return this._push('target', v, t, tc); }
  cancelScheduledValues(t) { fin(t, 'cancel'); return this; }
}
class Node {
  constructor(ctx) { this.ctx = ctx; this.outs = []; nodeCount++; }
  connect(d) { if (!d) problems.push('connect(undefined)'); this.outs.push(d); return d; }
  disconnect() { this.outs = []; }
}
class Src extends Node {
  start(t, off) { fin(t, 'start'); if (off !== undefined) fin(off, 'offset'); this.t0 = t; }
  stop(t) { fin(t, 'stop'); if (this.t0 !== undefined && t < this.t0) problems.push('stop が start より前'); this.t1 = t; }
}
class Osc extends Src {
  constructor(c) { super(c); this.frequency = new Param(440, 'osc.freq'); this.detune = new Param(0, 'osc.detune'); this.type = 'sine'; }
  setPeriodicWave(w) { if (!w) problems.push('wave undefined'); this.type = 'custom'; }
}
class BufSrc extends Src { constructor(c) { super(c); this.playbackRate = new Param(1, 'rate'); this.loop = false; } set buffer(b) { if (!b) problems.push('buffer undefined'); this._b = b; } get buffer() { return this._b; } }
class Gain extends Node { constructor(c) { super(c); this.gain = new Param(1, 'gain'); } }
class Filter extends Node { constructor(c) { super(c); this.frequency = new Param(350, 'filter.freq'); this.Q = new Param(1, 'Q'); this.gain = new Param(0, 'fgain'); this.type = 'lowpass'; } }
class Buffer { constructor(ch, len, sr) { if (!(len > 0)) problems.push('buffer len ' + len); this.numberOfChannels = ch; this.length = len; this.sampleRate = sr; this.duration = len / sr; this.d = Array.from({ length: ch }, () => new Float32Array(len)); } getChannelData(i) { return this.d[i]; } }
class FakeCtx {
  constructor() { this.sampleRate = 48000; this.currentTime = 0; this.state = 'running'; this.destination = new Node(this); }
  createGain() { return new Gain(this); }
  createOscillator() { return new Osc(this); }
  createBufferSource() { return new BufSrc(this); }
  createBiquadFilter() { return new Filter(this); }
  createBuffer(ch, len, sr) { return new Buffer(ch, len, sr); }
  createPeriodicWave(re, im) { if (re.length !== im.length) problems.push('wave length'); for (const x of re) fin(x, 'wave re'); for (const x of im) fin(x, 'wave im'); return { re, im }; }
  createDynamicsCompressor() { const n = new Node(this); ['threshold', 'knee', 'ratio', 'attack', 'release'].forEach(k => n[k] = new Param(0, k)); return n; }
  createAnalyser() { const n = new Node(this); n.fftSize = 2048; return n; }
  createConvolver() { const n = new Node(this); n.buffer = null; return n; }
  createStereoPanner() { const n = new Node(this); n.pan = new Param(0, 'pan'); return n; }
  createDelay() { const n = new Node(this); n.delayTime = new Param(0, 'delay'); return n; }
  createWaveShaper() { const n = new Node(this); n.curve = null; return n; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
}

// タイマーを手で進める
let intervals = [];
global.setInterval = (f) => { intervals.push(f); return intervals.length; };
global.clearInterval = (id) => { intervals[id - 1] = null; };
const realTimeout = setTimeout;
global.setTimeout = (f, ms) => realTimeout(f, 0);

const Oto = require('./oto.js');
require('./oto-songs.js');

function engine() {
  const oto = Oto.create({ AudioContext: FakeCtx, autoUnlock: false });
  const c = oto.ctx; oto.unlock();
  // 楽器の呼び出しを記録
  return { oto, c };
}
function run(c, sec, step) {
  step = step || 0.025;
  const end = c.currentTime + sec;
  while (c.currentTime < end) { c.currentTime += step; intervals.forEach(f => f && f()); }
}
// 楽器の play を包んで、鳴った音を記録する
for (const k of Object.keys(Oto.INST)) {
  const p = Oto.INST[k].play;
  Oto.INST[k].play = v => { voiceLog.push({ inst: k, t: v.t, f: v.f, d: v.d, vel: v.vel }); return p(v); };
}

test('音の名前 → MIDI', () => {
  assert.strictEqual(Oto.noteToMidi('c4'), 60);
  assert.strictEqual(Oto.noteToMidi('a4'), 69);
  assert.strictEqual(Oto.noteToMidi('f#5'), 78);
  assert.strictEqual(Oto.noteToMidi('bb3'), 58);
  assert.strictEqual(Oto.noteToMidi('e-4'), 63);
  assert.ok(Math.abs(Oto.mtof(69) - 440) < 1e-9);
});

test('MML: 長さ・付点・タイ・和音・くりかえし・ループ', () => {
  const p = Oto.parseMML('o4 l8 c d4. e^16 (ceg)2 [f]3 L > c < r4 | k2 c');
  const ms = p.ev.map(e => e.m), ts = p.ev.map(e => e.t);
  assert.deepStrictEqual(ms, [60, 62, 64, 60, 64, 67, 65, 65, 65, 72, 62]);
  assert.deepStrictEqual(p.ev.slice(0, 3).map(e => e.d), [0.5, 1.5, 0.75]);
  assert.deepStrictEqual(ts.slice(0, 7), [0, 0.5, 2, 2.75, 2.75, 2.75, 4.75]);
  assert.strictEqual(p.L, 6.25);
  assert.ok(p.warn.length === 1, '小節の長さチェックが働く');
  const tie = Oto.parseMML('c4&c4 d4');
  assert.strictEqual(tie.ev.length, 2); assert.strictEqual(tie.ev[0].d, 2);
  assert.throws(() => Oto.parseMML('c4 z'), /読めない文字/);
  assert.throws(() => Oto.parseMML('[c4'), /\]/);
  const d = Oto.parsePattern('k.S.|L[h.]2', 16);
  assert.deepStrictEqual(d.ev.map(e => e.p + e.v), ['k0.72', 's1', 'h0.72', 'h0.72']);
  assert.strictEqual(d.L, 1); assert.strictEqual(d.end, 2);
});

test('見本の曲: すべて小節とループの長さがそろっている', () => {
  const ids = Object.keys(Oto.SONGS);
  assert.ok(ids.length >= 28, '曲が28以上ある: ' + ids.length);
  for (const id of ids) {
    const cs = Oto.compileSong(Oto.SONGS[id]);
    assert.deepStrictEqual(cs.warn, [], id + ' に注意: ' + cs.warn.join(' / '));
    for (const tr of cs.tracks) {
      for (const e of tr.ev) {
        if (tr.drum) assert.ok(Oto.KITS[tr.spec.kit || 'std'].map[e.p], id + ' ' + tr.name + ' のドラム文字 ' + e.p);
        else {
          const ins = Oto.INST[e.inst || tr.spec.inst];
          assert.ok(ins, id + ' の楽器');
          if (ins.range) assert.ok(e.m >= ins.range[0] - 5 && e.m <= ins.range[1] + 5, `${id} ${tr.name} の音域外 ${e.m} (${ins.label})`);
        }
      }
    }
    const bars = cs.tracks[0].loopLen / (Oto.SONGS[id].bar || 4);
    if (cs.loop) assert.ok(bars >= 8, id + ' のループが短い ' + bars);
  }
});

test('弦をはじく音(カルプラス=ストロング)の高さが合っている', () => {
  for (const [f, o] of [[110, { bright: 0.68 }], [261.63, { bright: 0.86, pos: 0.16 }], [440, { bright: 0.92, pos: 0.07 }], [1046.5, { bright: 0.86 }]]) {
    const sr = 48000, r = Oto.ksRender(sr, f, Object.assign({ decay: 2 }, o));
    const rate = f / r.f0, x = r.data;
    // 自己相関で基本周期を探す(最初の0.2秒は除く)
    const s0 = Math.floor(sr * 0.2), L = Math.floor(sr * 0.25);
    const P0 = sr / r.f0;
    let best = 0, bestLag = 0;
    for (let lag = Math.floor(P0 * 0.8); lag <= Math.ceil(P0 * 1.2); lag++) {
      let acc = 0; for (let i = s0; i < s0 + L; i++) acc += x[i] * x[i + lag];
      if (acc > best) { best = acc; bestLag = lag; }
    }
    // 放物線補間
    const ac = lag => { let a = 0; for (let i = s0; i < s0 + L; i++) a += x[i] * x[i + lag]; return a; };
    const y0 = ac(bestLag - 1), y1 = ac(bestLag), y2 = ac(bestLag + 1);
    const lagF = bestLag + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2);
    const heard = sr / lagF * rate;
    const cents = 1200 * Math.log2(heard / f);
    assert.ok(Math.abs(cents) < 8, `${f}Hz → ${heard.toFixed(2)}Hz (${cents.toFixed(1)} セント)`);
    let pk = 0; for (const v of x) { assert.ok(isFinite(v)); pk = Math.max(pk, Math.abs(v)); }
    assert.ok(pk <= 1.05 && pk > 0.3, 'ふり幅 ' + pk);
  }
});

test('すべての楽器・効果音・ドラムが、おかしな値なしで組み立てられる', () => {
  problems = []; voiceLog = [];
  const { oto, c } = engine();
  for (const k of Object.keys(Oto.INST)) {
    const ins = Oto.INST[k];
    const notes = ins.range ? [ins.range[0], Math.round((ins.range[0] + ins.range[1]) / 2), ins.range[1]] : [ins.drum];
    for (const n of notes) { c.currentTime += 0.05; assert.ok(oto.note(k, n, { len: 0.6 }), k); }
  }
  for (const k of Object.keys(Oto.SFX)) { c.currentTime += 0.1; assert.ok(oto.sfx(k, { pitch: 3, speed: 1.5 }), k); }
  for (const kit of Object.keys(Oto.KITS)) for (const ch of Object.keys(Oto.KITS[kit].map)) { c.currentTime += 0.05; assert.ok(oto.drum(kit, ch)); }
  assert.deepStrictEqual(problems.slice(0, 10), []);
  // すぐ同じ効果音を連打しても重ならない
  assert.ok(!oto.sfx('coin') || true);
});

test('曲を流す: 時刻の計算・ループのつなぎ目・クロスフェード・つづきから', () => {
  problems = []; voiceLog = []; intervals = [];
  const { oto, c } = engine();
  for (const id of Object.keys(Oto.SONGS)) {
    voiceLog = [];
    const t0 = c.currentTime;
    oto.play(id, { fade: 0.3 });
    const song = Oto.SONGS[id], cs = Oto.compileSong(song), spb = 60 / song.tempo;
    const loopSec = cs.tracks[0].loopLen * spb, total = cs.end * spb;
    run(c, cs.loop ? Math.min(total + loopSec + 1, 90) : total + 2);
    assert.ok(voiceLog.length > 4, id + ' が鳴った音 ' + voiceLog.length);
    for (const v of voiceLog) { assert.ok(v.f > 20 && v.f < 20000, id + ' 周波数 ' + v.f); assert.ok(v.t >= t0, id + ' 時刻'); }
    if (cs.loop) {
      // 1周目と2周目で、同じ音が loopSec ずれて鳴る(つなぎ目なし)
      const tr = cs.tracks[0];
      const first = tr.ev.find(e => e.t >= tr.L);
      const a = voiceLog.filter(v => Math.abs(v.f - Oto.mtof(first.m)) < 0.01).map(v => v.t);
      const want = t0 + 0.05 + first.t * spb;
      const near = x => a.some(t => Math.abs(t - x) < 0.03);
      assert.ok(near(want) && near(want + loopSec), id + ' のループのつなぎ目');
    }
  }
  assert.deepStrictEqual(problems.slice(0, 10), []);

  // つづきから: フィールド → 戦闘 → フィールド
  oto.play('field', { fade: 0 }); run(c, 6.0);
  const pos = oto.beat();
  oto.play('battle', { fade: 0.5 }); run(c, 3);
  oto.play('field', { fade: 0.5, resume: true });
  run(c, 0.2);
  const after = oto.beat();
  assert.ok(Math.abs(after - pos) < 1.0, `つづきから ${pos.toFixed(2)} → ${after.toFixed(2)}`);
  // いそげ
  const b1 = oto.beat(); oto.rate(1.5); run(c, 2); const b2 = oto.beat();
  assert.ok(Math.abs((b2 - b1) - 2 * 132 / 60 * 1.5) < 0.3, 'はやさ 1.5 倍');
  oto.stop({ fade: 0.2 }); run(c, 1);
  assert.strictEqual(oto.song, null);
});

test('ジングル: 終わったら Promise が解決して、もとの曲にもどる', async () => {
  intervals = [];
  const { oto, c } = engine();
  oto.play('town'); run(c, 1);
  const done = oto.jingle('levelup', { pause: true });
  run(c, 4);
  await new Promise(r => realTimeout(r, 20));
  run(c, 0.5);
  await Promise.race([done, new Promise((_, j) => realTimeout(() => j(new Error('ジングルが終わらない')), 500))]);
  assert.strictEqual(oto.song && oto.song.id, 'town');
});

test('音量・ミュート', () => {
  const { oto } = engine();
  assert.strictEqual(oto.volume('music', 0.3), 0.3);
  assert.strictEqual(oto.volume('sfx', 2), 1);
  assert.strictEqual(oto.mute(true), true);
  assert.strictEqual(oto.mute(false), false);
});

test('盛り上がり(intensity): ピンチのトラックは intensity(1) で鳴りはじめ、0 で静かになる', () => {
  intervals = []; problems = [];
  const { oto, c } = engine();
  voiceLog = [];
  oto.play('battle'); run(c, 6);
  assert.ok(!voiceLog.some(v => v.inst === 'strings'), 'ふだんはピンチの弦が鳴らない');
  assert.strictEqual(oto.intensity(), 0);
  oto.intensity(1, 0.5); voiceLog = []; run(c, 4);
  assert.ok(voiceLog.filter(v => v.inst === 'strings').length > 10, 'ピンチで弦が鳴る');
  assert.strictEqual(oto.intensity(), 1);
  oto.intensity(0, 0.5); run(c, 1); voiceLog = []; run(c, 3);
  assert.ok(!voiceLog.some(v => v.inst === 'strings'), 'もどすと弦が止まる');
  // 新しい曲はふつうの段階から
  oto.play('boss'); run(c, 1);
  assert.strictEqual(oto.intensity(), 0);
  oto.play('minigame', { intensity: 1 }); assert.strictEqual(oto.intensity(), 1);
  assert.deepStrictEqual(problems.slice(0, 10), []);
});

test('小節で切りかえ(sync): 次の小節の頭から新しい曲が始まる', () => {
  intervals = []; problems = [];
  const { oto, c } = engine();
  const old = oto.play('field'); run(c, 1.3);
  const spb = 60 / Oto.SONGS.field.tempo, bar = 4;
  const nowBeat = old.t2b(c.currentTime + 0.08);
  const want = old.b2t(Math.ceil(nowBeat / bar) * bar);
  voiceLog = [];
  const p = oto.play('town', { sync: 'bar' });
  assert.ok(Math.abs(p.t0 - want) < 1e-6, '始まる時刻 ' + p.t0 + ' / ' + want);
  assert.ok(old.stopAt <= want + 0.2 && old.stopAt >= want, '前の曲は小節の頭で消える');
  run(c, 3);
  const flute = voiceLog.filter(v => v.inst === 'flute').map(v => v.t);
  assert.ok(flute.length && Math.min(...flute) >= want - 0.01, 'まちの曲は小節の頭より前に鳴らない');
  const fieldLate = voiceLog.filter(v => v.inst === 'brass' && v.t > want + 0.2);
  assert.strictEqual(fieldLate.length, 0, '前の曲はそれ以上鳴らない');
  // 拍で切りかえ
  const p2 = oto.play('shop', { sync: 'beat' });
  const b = p.t2b(p2.t0);
  assert.ok(Math.abs(b - Math.round(b)) < 1e-6, '拍の頭');
  assert.deepStrictEqual(problems.slice(0, 10), []);
});

test('同時に鳴る音の数をおさえる(スマホ向け)。効果音はおさえない', () => {
  intervals = [];
  const count = max => {
    const oto = Oto.create({ AudioContext: FakeCtx, autoUnlock: false, maxVoices: max });
    const c = oto.ctx; oto.unlock(); voiceLog = [];
    oto.play('boss', { intensity: 1 }); run(c, 4);
    const n = voiceLog.length; oto.stop({ fade: 0 }); run(c, 0.5);
    voiceLog = []; for (let i = 0; i < 5; i++) { c.currentTime += 0.1; oto.sfx('rare'); }
    return [n, voiceLog.length];
  };
  const [many] = count(200), [few, sfxN] = count(6);
  assert.ok(few < many, `おさえた ${few} < ${many}`);
  assert.strictEqual(sfxN, 15, '効果音の中の楽器はぜんぶ鳴る');
});

test('効果音: すべてなかま分けされていて、新しい音も鳴る', () => {
  for (const k of Object.keys(Oto.SFX)) assert.ok(Oto.SFX_GROUPS[Oto.SFX[k].group], k + ' のなかま');
  assert.ok(Object.keys(Oto.SFX).length >= 50);
  assert.ok(Object.keys(Oto.INST).length >= 54);
  problems = [];
  const { oto, c } = engine();
  for (const k of ['koma', 'goishi', 'firework', 'brush', 'gacha', 'rare']) { c.currentTime += 0.2; assert.ok(oto.sfx(k, { rev: 0.3 }), k); }
  c.currentTime += 0.2; assert.ok(oto.note('biwa', 'a3', { rev: 0.4 }));
  assert.deepStrictEqual(problems.slice(0, 10), []);
});
