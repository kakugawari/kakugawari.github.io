// npm test で流れる — 空のエンジンとアプリの、ブラウザなしでできる確認
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const Sora = require('./sora.js');
const Oto = require('./oto.js');
const test = require('node:test');
function t(name, f) { test(name, () => { f(); }); }

t('空の色は 0〜1 におさまる (朝・昼・夕・夜・曇り)', () => {
  for (let e = -0.14; e <= 1; e += 0.02) for (const m of [0, 1]) for (const nt of [0, 0.5, 1]) for (const o of [0, 0.78]) {
    const p = Sora.palette(e, m, nt, o);
    Object.values(p).forEach(c => c.forEach(x => assert(x >= 0 && x <= 1 && !isNaN(x), 'e=' + e + ' ' + x)));
  }
});
t('昼の空は真上が地平線より濃い青', () => {
  const p = Sora.palette(0.8, 0, 0, 0);
  assert(p.zen[2] > p.zen[0] && p.zen[0] + p.zen[1] < p.hor[0] + p.hor[1]);
});
t('夕焼けの地平線は赤みが強い', () => { const p = Sora.palette(0.02, 0, 0, 0); assert(p.hor[0] > p.hor[2] + 0.25); });
t('月夜は暗い', () => { const p = Sora.palette(0.5, 0, 1, 0); assert(p.zen[0] + p.zen[1] + p.zen[2] < 0.1); });
t('時刻 → 太陽: 正午がいちばん高く、夕焼けは地平線の近く', () => {
  const noon = Sora.timeToSky(0.46), set = Sora.timeToSky(0.875), dawn = Sora.timeToSky(0.04);
  assert(noon.sunE > 0.85, 'noon ' + noon.sunE);
  assert(set.sunE > 0 && set.sunE < 0.08, 'set ' + set.sunE);
  assert(dawn.sunE > 0 && dawn.sunE < 0.08 && dawn.morning === 1 && set.morning === 0);
  assert(Sora.timeToSky(1).night === 1 && Sora.timeToSky(0.8).night === 0);
});
t('太陽を動かしたあと、時刻のつまみが合う', () => {
  for (const tm of [0.05, 0.2, 0.4, 0.6, 0.8, 0.9]) {
    const s = Sora.timeToSky(tm), back = Sora.skyToTime(s.sunE, s.morning, s.night);
    assert(Math.abs(back - tm) < 0.02, tm + ' -> ' + back);
  }
});
t('なぞった線に、同じ間隔で点を打つ (持ち越しも)', () => {
  const a = Sora.along(0, 0, 1, 0, 0.1, 0);
  assert.strictEqual(a.pts.length, 10);
  const b = Sora.along(1, 0, 1.05, 0, 0.1, a.carry);
  const c = Sora.along(1.05, 0, 1.12, 0, 0.1, b.carry);
  assert.strictEqual(b.pts.length + c.pts.length, 1);
  assert(Math.abs(c.pts[0][0] - 1.1) < 1e-9);
});
t('揺らぎの模様: 大きさと幅', () => {
  const d = Sora.makeNoise(64, 3);
  assert.strictEqual(d.length, 64 * 64 * 4);
  for (let ch = 0; ch < 4; ch++) { let lo = 255, hi = 0; for (let i = ch; i < d.length; i += 4) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); } assert(hi - lo > 120, 'ch' + ch); }
});
t('揺らぎの模様: 端がつながる (左右・上下)', () => {
  const S = 64, d = Sora.makeNoise(S, 5);
  let diff = 0, cnt = 0;
  for (let y = 0; y < S; y++) { diff += Math.abs(d[(y * S + S - 1) * 4] - d[(y * S) * 4]); cnt++; }
  for (let x = 0; x < S; x++) { diff += Math.abs(d[((S - 1) * S + x) * 4] - d[x * 4]); cnt++; }
  assert(diff / cnt < 20, 'seam ' + diff / cnt);
});
t('筆の種類がそろっている', () => {
  ['cumulus', 'nyudo', 'une', 'haze', 'scale', 'cirrus', 'hikou', 'erase'].forEach(k => assert(Sora.BRUSH[k], k));
});

// ---- シェーダ: ブラウザがないので、よくある書き間違いを目で見る代わりに調べる ----
const shaders = Sora.SHADERS;
t('シェーダが全部とれた', () => ['VS', 'VS_STAMP', 'FS_STAMP', 'FS_COPY', 'FS_OCC', 'FS_RAYS', 'FS_MAIN'].forEach(k => assert(shaders[k] && shaders[k].length > 40, k)));
for (const k of ['VS', 'VS_STAMP', 'FS_STAMP', 'FS_COPY', 'FS_OCC', 'FS_RAYS', 'FS_MAIN']) {
  const s = (shaders[k] || '').replace(/\$\{[^}]*\}/g, '');
  t('シェーダ ' + k + ': かっこの数', () => {
    for (const [o, c] of [['(', ')'], ['{', '}']]) assert.strictEqual(s.split(o).length, s.split(c).length, o + c);
  });
  t('シェーダ ' + k + ': 小数点なしの数を小数と混ぜていない', () => {
    const bad = [];
    // for の中と配列の添字以外で、整数の数字が演算に使われていないか
    const body = s.replace(/for\s*\([^)]*\)/g, '').replace(/\[\d+\]/g, '').replace(/vec\d\(|mat\d\(/g, 'V(');
    for (const m of body.matchAll(/(?<![\w.])(\d+)(?![\w.]|e-?\d)/g)) {
      const before = body.slice(Math.max(0, m.index - 2), m.index), after = body.slice(m.index + m[0].length, m.index + m[0].length + 2);
      if (/[*\/+\-<>=,(]\s*$/.test(before) || /^\s*[*\/+\-<>]/.test(after)) bad.push(body.slice(m.index - 12, m.index + 8));
    }
    assert(!bad.length, bad.join(' | '));
  });
  t('シェーダ ' + k + ': smoothstep の向き', () => {
    for (const m of s.matchAll(/smoothstep\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,/g)) assert(+m[1] < +m[2], m[0]);
  });
  t('シェーダ ' + k + ': 使えない名前を使っていない', () => {
    const words = ['mod', 'input', 'output', 'filter', 'sample', 'half', 'fixed', 'long', 'short', 'double', 'active', 'common', 'partition', 'switch', 'default', 'union', 'class', 'cast'];
    words.forEach(w => assert(!new RegExp('\\b(float|vec[234]|int|bool)\\s+' + w + '\\b').test(s), w));
  });
  t('シェーダ ' + k + ': 宣言した uniform の名前がそろう', () => {
    const decl = new Set([...s.matchAll(/uniform\s+\w+\s+(\w+)/g)].map(m => m[1]));
    const used = new Set([...s.matchAll(/\b(u[A-Z]\w*)\b/g)].map(m => m[1]));
    used.forEach(u => assert(decl.has(u), 'not declared: ' + u));
  });
}

// ---- エンジンの JS を、作り物の WebGL で通して動かす (見た目はわからないが、手順の間違いはわかる) ----
function fakeGL() {
  const calls = [];
  const consts = new Proxy({}, { get: (o, k) => (typeof k === 'string' && /^[A-Z_0-9]+$/.test(k)) ? k : undefined });
  const gl = new Proxy({}, {
    get(o, k) {
      if (typeof k === 'string' && /^[A-Z_0-9]+$/.test(k)) return consts[k];
      if (k === 'getShaderParameter' || k === 'getProgramParameter') return (x, p) => p === 'ACTIVE_UNIFORMS' ? (x._u || []).length : true;
      if (k === 'getActiveUniform') return (p, i) => ({ name: p._u[i] });
      if (k === 'getUniformLocation') return (p, nm) => ({ nm });
      if (k === 'createProgram') return () => ({ _u: [] });
      if (k === 'createShader') return () => ({});
      if (k === 'shaderSource') return (sh, s) => { sh.src = s; };
      if (k === 'attachShader') return (p, sh) => { [...sh.src.matchAll(/uniform\s+\w+\s+(\w+)/g)].forEach(m => p._u.push(m[1])); };
      if (k === 'readPixels') return (x, y, w, h, f, t, px) => { px[0] = 9; };
      return (...a) => { calls.push(k); return {}; };
    }
  });
  return { gl, calls };
}
t('エンジン: 作る・筆・元に戻す・描く・おまかせ が JS として通る', () => {
  global.window = { devicePixelRatio: 3 };
  global.performance = global.performance || { now: () => Date.now() };
  const F = fakeGL(), gl = F.gl;
  const canvas = { width: 0, height: 0, clientWidth: 390, clientHeight: 844, getContext: () => gl,
    getBoundingClientRect: () => ({ width: 390, height: 844 }), addEventListener() { }, toDataURL: () => 'data:' };
  const s = Sora.create(canvas);
  assert(canvas.width > 390 && canvas.height > 844, 'canvas ' + canvas.width);
  assert(!s.canUndo());
  s.setTime(0.875);
  const w = s.toWorld(100, 600);
  assert(w.x >= 0 && w.x < 1 && Math.abs(w.y - (1 - 600 / 844)) < 1e-9);
  s.beginStroke(); Object.keys(Sora.BRUSH).forEach(k => s.stamp(k, w.x, w.y, s.radius(44)));
  s.stamp('cumulus', 0.999, 0.5, 0.05); // 端をまたぐ
  assert(s.canUndo()); assert(s.undo()); assert(!s.canUndo());
  for (let i = 0; i < 14; i++) s.beginStroke();
  let k = 0; while (s.undo()) k++;
  assert.strictEqual(k, 10, 'undo slots ' + k);
  s.randomize(42);
  s.moveSun(0.3, 0.5); assert(Math.abs(s.sunScreen().x - 0.3) < 1e-9);
  const tm = s.time(); assert(tm > 0 && tm < 0.92);
  s.setTime(1); s.moveSun(0.4, 0.8); assert(Math.abs(s.sunScreen().y - 0.8) < 1e-9, 'moon');
  for (let i = 0; i < 5; i++) s.frame(1000 + i * 16);
  assert(s.snapshot() === 'data:');
  assert(F.calls.includes('drawArrays'));
});

// ---- 音 ----
t('音: 空の曲が読める (どのトラックも同じ長さ)', () => {
  const html = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  const m = /const SONG=(\{[\s\S]*?\]\});/.exec(html);
  const song = Function('return ' + m[1])();
  const c = Oto.compileSong(song);
  assert(c && c.tracks && c.tracks.length === 3);
  const lens = c.tracks.map(tr => tr.loopLen);
  assert(lens.every(x => x > 0 && Math.abs(x - lens[0]) < 1e-6), JSON.stringify(lens));
});
t('音: 雲ごとの楽器があり、音の高さが楽器の範囲内', () => {
  const html = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  const map = Function('return ' + /const INST=(\{[^;]*\});/.exec(html)[1])();
  Object.entries(map).forEach(([k, [inst, root]]) => {
    const I = Oto.INST[inst]; assert(I, inst);
    Oto.scaleNotes('penta', root, 12).forEach(nn => assert(nn >= I.range[0] && nn <= I.range[1], inst + ' ' + nn));
  });
  assert(Oto.SFX.chirin);
});

// ---- アプリ ----
t('アプリ: スクリプトの書き間違いがない', () => {
  const js = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  new Function(js);
});
t('アプリ: スクリプトで使う id がページにある', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  const keys = ['wind', 'opa', 'rays', 'sunSize', 'expo'];
  [...js.matchAll(/\$\('([^']+)'\)/g)].map(m => m[1]).concat(keys).forEach(id => assert(ids.has(id), id));
});
t('アプリ: 記録は殻の置き場を通す (localStorage を直接さわらない)', () => {
  const js = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  assert(!/localStorage/.test(js));
  assert(/Shell\.createStore\(\{app:APP\.id\}\)/.test(js));
});
t('アプリ: 読み込む絵・音・空のファイルがフォルダにある', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8') + fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
  ['oto.js', 'sora.js', 'dock.webp'].forEach(f => { assert(html.includes(f), f); assert(fs.existsSync(path.join(__dirname, f)), f); });
});
t('アプリ: 根っこは 100vh で、全画面のものは fixed にしない (iPhone のホーム画面で下が欠けないように)', () => {
  const css = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
  assert(/html,body\{[^}]*height:100vh/.test(css), 'html,body の高さ');
  assert(!/position:fixed/.test(css), 'position:fixed が残っている');
  assert(!/100dvh/.test(css), '100dvh が残っている');
  assert(/#sky\{[^}]*height:100%/.test(css), '空のキャンバスは根っこいっぱい');
});
t('アプリ: アイコンの絵の並びに、使う名前がある', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8') + fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  const list = Function('return ' + /const ICONS=(\[[^\]]*\]);/.exec(html)[1])();
  [...html.matchAll(/data-ic="(\w+)"/g)].forEach(m => assert(list.includes(m[1]), m[1]));
  ['cirrus', 'scale', 'haze', 'hikou', 'cumulus', 'nyudo', 'une'].forEach(k => assert(list.includes(k), k));
  assert.strictEqual(list.length, 13);
});

