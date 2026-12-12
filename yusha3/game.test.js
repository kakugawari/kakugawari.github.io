// ちいさなゆうしゃ３ のテスト。app.js を node の中で、ブラウザのまねをして動かす (画面は描かない)。
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function ctx2d() {
  const grad = { addColorStop() {} };
  const fn = () => grad;
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return () => ({ width: 10 });
      if (String(k).startsWith('create')) return () => grad;
      if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      return fn;
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}
function el(id) {
  return {
    id, style: {}, dataset: {}, children: [], textContent: '', innerHTML: '', className: '', width: 352, height: 352,
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, toggle(c, v) { v ? this._s.add(c) : this._s.delete(c); }, contains(c) { return this._s.has(c); } },
    appendChild(c) { this.children.push(c); return c; }, remove() {}, addEventListener() {}, setPointerCapture() {},
    getBoundingClientRect() { return { left: 0, top: 0, width: 352, height: 352 }; },
    getContext() { return ctx2d(); }, closest() { return null; }, scrollIntoView() {}
  };
}
/** app.js を読み込む。bot を渡すと、文字送りと選択を自動にする。storage は記録の入れ物 (共有できる) */
function boot({ bot, storage, seed = 7 } = {}) {
  const els = {};
  const document = {
    querySelector: (s) => els[s] || (els[s] = el(s)), createElement: (t) => el(t), addEventListener() {},
    getElementById: (id) => els['#' + id] || (els['#' + id] = el('#' + id))
  };
  let s = seed;
  const rng = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const store = storage || { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
  const c = {
    window: { __BOT: bot }, document, localStorage: store, performance: { now: () => Date.now() },
    requestAnimationFrame: () => 0, setTimeout, clearTimeout, setInterval: () => 0, clearInterval: () => {},
    console, addEventListener() {}, devicePixelRatio: 1, navigator: {}, Math: Object.create(Math)
  };
  c.Math.random = rng;
  vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'shell.js'), 'utf8'), c, { filename: 'shell.js' });
  const code = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8').replace(/\ntitleMenu\(\);\n/, '\n');
  vm.runInContext(code, c, { filename: 'app.js' });
  vm.runInContext('RNG=Math.random', c);
  return { c, run: (src) => vm.runInContext(src, c), storage: store };
}

test('app.js が読み込める', () => {
  const g = boot();
  assert.strictEqual(typeof g.run('newP'), 'function');
});

test('記録は殻 (kakugawari:yusha3) にしまい、つづきから読める', () => {
  const g = boot();
  g.run(`newP();P.gold=1234;H().lv=9;save();STORE.flush()`);
  const raw = g.storage.getItem('kakugawari:yusha3');
  assert.ok(raw, '殻の置き場に書かれる');
  assert.strictEqual(g.storage.getItem('chiisana-yuusha3-v1'), null, '殻があるときは古い置き場に書かない');
  const g2 = boot({ storage: g.storage });
  const back = g2.run('load()');
  assert.strictEqual(back.gold, 1234);
  assert.strictEqual(back.party[0].lv, 9);
});

test('せってい (音・はやさ) も殻にしまう', () => {
  const g = boot();
  g.run(`OPT.bgm=false;saveOpt();STORE.flush()`);
  const g2 = boot({ storage: g.storage });
  assert.strictEqual(g2.run('loadOpt().bgm'), false);
});

test('どのモンスターにも ずかんの せつめいが ある', () => {
  const g = boot();
  const missing = g.run('Object.keys(EN).filter(k=>!ZD[k])');
  assert.deepStrictEqual(Array.from(missing), []);
});

test('経験値たくさん・お金たくさんの敵が、序盤・中盤・終盤それぞれに出る', () => {
  const g = boot();
  const seen = g.run(`(()=>{const s={};for(const z of ['B','C','D','E','F','G','sky']){for(let i=0;i<4000;i++){const id=pickEnemy(z);if('rk'.includes(EN[id].r))(s[z]=s[z]||new Set()).add(id)}}const o={};for(const z in s)o[z]=[...s[z]].sort().join(',');return o})()`);
  assert.strictEqual(seen.B, 'kobanmogu', 'はじめの草原はお金の敵だけ (経験値の敵は Lv5 の場所から)');
  assert.strictEqual(seen.C, 'kirapo,kobanmogu');
  assert.strictEqual(seen.D, 'hoshipo,kinnya');
  assert.strictEqual(seen.sky, 'nijipo,ougondora');
  const g1 = g.run('EN.kinnya.g / EN.munya.g');
  assert.ok(g1 > 5, `お金の敵はふつうの敵よりずっと多くゴールドをくれる (${g1.toFixed(1)}倍)`);
});

test('バトルを最後まで自動で戦える (みんなで こうげき)', async () => {
  const bot = { log() {}, choose: () => 0 };
  const g = boot({ bot });
  g.run(`newP();state='field';P.map='world'`);
  const r = await g.run(`battle('poteri',{zone:'A'})`);
  assert.strictEqual(r, 'win');
  assert.ok(g.run('P.gold') > 0, 'ゴールドがもらえる');
});

test('ちいさなゆうしゃ２ の記録があると、おくりものが もらえる', async () => {
  const bot = { log() {}, choose: () => 0 };
  const g = boot({ bot });
  g.storage.setItem('chiisana-yuusha2-v1', JSON.stringify({ boss: true }));
  g.run(`newP()`);
  const before = g.run('JSON.stringify(P)');
  await g.run('legacyGift()');
  assert.notStrictEqual(g.run('JSON.stringify(P)'), before, 'おくりものの ぶん、持ち物がふえる');
});
