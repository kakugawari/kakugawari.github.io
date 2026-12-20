// ちいさなゆうしゃ５ のテスト。app.js を node の中で、ブラウザのまねをして動かす (画面は描かない)。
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

const BOT = () => ({ log() {}, choose: () => 0 });

test('app.js が読み込める', () => {
  const g = boot();
  assert.strictEqual(typeof g.run('newP'), 'function');
});

test('記録は殻 (kakugawari:yusha5) にしまい、つづきから読める', () => {
  const g = boot();
  g.run(`newP();P.gold=1234;H().lv=9;P.clock=150;save();STORE.flush()`);
  const raw = g.storage.getItem('kakugawari:yusha5');
  assert.ok(raw, '殻の置き場に書かれる');
  assert.strictEqual(g.storage.getItem('chiisana-yuusha5-v1'), null, '殻があるときは古い置き場に書かない');
  const g2 = boot({ storage: g.storage });
  const back = g2.run('load()');
  assert.strictEqual(back.gold, 1234);
  assert.strictEqual(back.party[0].lv, 9);
  assert.strictEqual(back.clock, 150, 'ひる・よるの時計も残る');
});

test('せってい (音・はやさ) も殻にしまう', () => {
  const g = boot();
  g.run(`OPT.bgm=false;saveOpt();STORE.flush()`);
  const g2 = boot({ storage: g.storage });
  assert.strictEqual(g2.run('loadOpt().bgm'), false);
});

test('どのモンスターにも ずかんの せつめいが ある', () => {
  const g = boot();
  const missing = g.run('Object.keys(EN).filter(k=>!ZD[k]&&!EN[k].evo)');
  assert.deepStrictEqual(Array.from(missing), []);
});

test('5 では ひると よるの きりかえは おやすみ (時計が すすんでも ずっと ひる)', () => {
  const g = boot();
  g.run(`newP();state='field';P.map='world';setClock(0)`);
  assert.strictEqual(g.run('isNight()'), false);
  g.run('setClock(DAYLEN+5)');
  assert.strictEqual(g.run('isNight()'), false);
});

test('はいごう: とくべつな くみあわせで きまった モンスターが うまれる', () => {
  const g = boot();
  g.run('newP()');
  const r = g.run(`(()=>{const R=RECIPE.find(x=>EN[x[2]]&&EN[x[0]]&&EN[x[1]]);return R?[mixResult(makePal(R[0],12),makePal(R[1],12)),R[2]]:null})()`);
  assert.ok(r, 'とくべつな くみあわせが ある');
  assert.strictEqual(r[0], r[1]);
  const plain = g.run(`mixResult(makePal('poteri',12),makePal('chupi',12))`);
  assert.ok(g.run(`!!EN['${plain}']`), 'ふつうの くみあわせでも モンスターが きまる');
});

test('てんしょく: しょくぎょうが そろっていて、ゆうしゃ だけの しょくぎょうが ある', () => {
  const g = boot();
  const n = g.run('Object.keys(JOBS).length');
  assert.ok(n >= 5, `しょくぎょう ${n} こ`);
  assert.strictEqual(g.run('JOBS.yuusha.only'), 'hero');
});

test('たまごのピィは ひかりのかけらで そだつ', () => {
  const g = boot();
  g.run('newP()');
  assert.strictEqual(g.run('piyoSt()'), -1, 'たまごを もらう前');
  g.run('P.piyo=0');
  assert.strictEqual(g.run('piyoSt()'), 0);
  g.run(`P.keys.wind=1;P.keys.water=1;P.keys.earth=1`);
  assert.strictEqual(g.run('piyoSt()'), 2);
  g.run(`P.keys.fire=1;P.keys.white=1`);
  assert.strictEqual(g.run('piyoSt()'), 4, 'かけら 5つで ソラドリ');
});

test('なかまのしんか: そだつと すがたが かわって つよくなる', async () => {
  const g = boot({ bot: BOT() });
  g.run(`newP();globalThis.__p=makePal('poteri',30)`);
  const before = g.run('__p.atk');
  await g.run('tryEvolve(__p)');
  assert.strictEqual(g.run('__p.id'), 'poteri_e');
  assert.ok(g.run('__p.atk') > before);
});

test('ふくびき: 200ゴールドの かいもので 1まい、ガラガラの玉は 6しゅるい', async () => {
  const g = boot({ bot: BOT() });
  g.run(`newP();P.gold=5000;P.tix=0`);
  await g.run('spend(450)');
  assert.strictEqual(g.run('P.tix'), 2);
  assert.strictEqual(g.run('P.gold'), 4550);
  assert.strictEqual(g.run('GACHA.length'), 6);
  assert.strictEqual(g.run('GACHA.reduce((a,b)=>a+b.w,0)'), 100);
});

test('バトルを最後まで自動で戦える (みんなで こうげき)', async () => {
  const g = boot({ bot: BOT() });
  g.run(`newP();state='field';P.map='world';setClock(0)`);
  const r = await g.run(`battle('poteri',{zone:'A'})`);
  assert.strictEqual(r, 'win');
  assert.ok(g.run('P.gold') > 0, 'ゴールドがもらえる');
});

test('ちいさなゆうしゃ４ の記録があると、おくりものが もらえる (４の記録は書き換えない)', async () => {
  const g = boot({ bot: BOT() });
  const old = JSON.stringify({ boss: true, pals: [] });
  g.storage.setItem('chiisana-yuusha4-v1', old);
  g.run(`newP()`);
  const before = g.run('JSON.stringify(P)');
  await g.run('legacyGift()');
  assert.notStrictEqual(g.run('JSON.stringify(P)'), before, 'おくりものの ぶん、持ち物がふえる');
  assert.strictEqual(g.storage.getItem('chiisana-yuusha4-v1'), old);
});
