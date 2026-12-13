// ゆけ！まるっこ大合戦 のテスト。app.js を node の中で、ブラウザのまねをして動かす (画面は描かない)。
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function ctx2d() {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return () => ({ width: 10 });
      if (String(k).startsWith('create')) return () => grad;
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}
function el(sel) {
  const e = {
    sel, id: String(sel).replace('#', ''), style: { setProperty() {} }, dataset: {}, children: [], textContent: '', className: '',
    width: 0, height: 0, offsetWidth: 1, disabled: false,
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, toggle(c, v) { (v === undefined ? !this._s.has(c) : v) ? this._s.add(c) : this._s.delete(c); }, contains(c) { return this._s.has(c); } },
    set innerHTML(v) { this._h = v; this.children = []; }, get innerHTML() { return this._h || ''; },
    addEventListener() {}, setAttribute() {}, appendChild(c) { this.children.push(c); return c; }, append(...a) { this.children.push(...a); },
    after() {}, remove() {}, querySelectorAll() { return []; }, dispatchEvent() {}, setPointerCapture() {},
    querySelector(s) { this._q = this._q || {}; return this._q[s] || (this._q[s] = el(s)); },
    getBoundingClientRect() { return { width: 430, height: 480, left: 0, top: 0 }; }, getContext() { return ctx2d(); }, toDataURL() { return 'data:,'; }, focus() {}, click() {}
  };
  return e;
}
/** shell.js と app.js を読み込む。storage は記録の入れ物 */
function boot(storage) {
  const els = {};
    const document = {
    querySelector: (s) => els[s] || (els[s] = el(s)), getElementById: (id) => els['#' + id] || (els['#' + id] = el('#' + id)),
    querySelectorAll: () => [],
    createElement: (t) => el(t), addEventListener() {}, hidden: false
  };
  let seed = 7;
  const M = Object.create(Math);
  M.random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const g = {
    document, localStorage: storage, performance: { now: () => Date.now() }, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, console, Math: M, Event: function () {},
    devicePixelRatio: 2, navigator: {}, addEventListener() {}
  };
  g.window = g; g.self = g;
  vm.createContext(g);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app.config.js'), 'utf8'), g, { filename: 'app.config.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'shell.js'), 'utf8'), g, { filename: 'shell.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'), g, { filename: 'app.js' });
  return g;
}
function memStorage() {
  return { _d: {}, getItem(k) { return k in this._d ? this._d[k] : null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
}
/** 自動で戦う (おさいふを上げ、出せる なかまを出し、砲を撃つ)。決着か制限時間まで */
function autoPlay(mk, si) {
  mk.startBattle(si);
  let G = mk.G;
  while (!G.over && G.t < 300) {
    if (G.wl < 8 && G.money >= mk.wCost() + 150) mk.work();
    for (const k of mk.S.deck) mk.deploy(k);
    if (G.can >= 1) mk.fire();
    for (let i = 0; i < 6; i++) mk.step(1 / 30);
  }
  return G;
}

test('はじめは XP 600・こんぺいとう 30、なかまは まるっこ と たてっこ', () => {
  const g = boot(memStorage());
  const S = g.__app.mk.S;
  assert.strictEqual(S.xp, 600);
  assert.strictEqual(S.kp, 30);
  assert.deepStrictEqual(Array.from(S.deck), ['maru', 'tate']);
});

test('記録は 殻の置き場 (kakugawari:marukko) に入り、開き直すと戻る', () => {
  const st = memStorage();
  const g = boot(st);
  g.__app.mk.S.xp = 4321;
  g.__app.mk.save();
  g.__app.store.flush();
  const raw = st.getItem('kakugawari:marukko');
  assert.ok(raw, 'kakugawari:marukko に書いた');
  assert.strictEqual(JSON.parse(raw).app.yuke.xp, 4321);
  assert.strictEqual(st.getItem('marukko-v1'), null, 'アーティファクトの名前には書かない');
  const g2 = boot(st);
  assert.strictEqual(g2.__app.mk.S.xp, 4321);
});

test('前の版の記録 (data.app.save) が残っていても、はじめから遊べる', () => {
  const st = memStorage();
  st.setItem('kakugawari:marukko', JSON.stringify({ v: 1, app: { save: { cleared: 5, stars: 999 } } }));
  const g = boot(st);
  assert.strictEqual(g.__app.mk.S.xp, 600);
});

test('那覇 (ステージ1) は、はじめの なかまで 自動でも勝てて、XP が ふえる', () => {
  const g = boot(memStorage());
  const mk = g.__app.mk;
  const before = mk.S.xp;
  const G = autoPlay(mk, 0);
  assert.strictEqual(G.over, 1, 'けっか ' + G.over + ' (' + Math.round(G.t) + 'びょう)');
  for (let i = 0; i < 90; i++) mk.step(1 / 30);
  assert.ok(mk.S.xp > before, 'XP ' + before + ' → ' + mk.S.xp);
  assert.ok(mk.S.clr[0], 'クリアの印がつく');
});
