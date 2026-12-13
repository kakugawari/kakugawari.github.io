// まるっこ大合戦 のテスト。app.js を node の中で、ブラウザのまねをして動かす (画面は描かない)。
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
    getBoundingClientRect() { return { width: 430, height: 480, left: 0, top: 0 }; }, getContext() { return ctx2d(); }
  };
  return e;
}
/** shell.js と app.js を読み込む。storage は記録の入れ物 */
function boot(storage) {
  const els = {};
  const OV = ['title', 'stages', 'team', 'shop', 'gacha', 'cap', 'how', 'pause', 'result'];
  const document = {
    querySelector: (s) => els[s] || (els[s] = el(s)), getElementById: (id) => els['#' + id] || (els['#' + id] = el('#' + id)),
    querySelectorAll: (s) => (s === '.ov' ? OV.map((i) => document.querySelector('#' + i)) : []),
    createElement: (t) => el(t), addEventListener() {}, hidden: false
  };
  let seed = 7;
  const M = Object.create(Math);
  M.random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const g = {
    document, localStorage: storage, performance: { now: () => Date.now() }, requestAnimationFrame: () => 0,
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
/** 自動で戦う (お金をためて兵を出し、砲を撃つ)。決着か制限時間まで */
function autoPlay(mk, si) {
  mk.start(si);
  const B = mk.B, U = mk.UNITS, W = [120, 220, 320, 420, 520, 620, 720];
  const ids = mk.save.team.filter((i) => i >= 0);
  while (!B.over && B.t < 300) {
    if (B.wl < 8 && B.money >= W[B.wl - 1]) { B.money -= W[B.wl - 1]; B.wl++; } else {
      for (const i of ids.filter((i) => U[i].cost >= 150)) if (B.cool[i] <= 0 && B.money >= U[i].cost + 100) mk.spawn(i);
      const walls = B.ally.filter((u) => (u.d.id === 'kabe' || u.d.id === 'chibi') && u.st !== 'dead').length;
      if (walls < 4) { if (ids.includes(1)) mk.spawn(1); if (ids.includes(7)) mk.spawn(7); }
      if (B.money > 600 || B.ally.length < 3) mk.spawn(0);
    }
    if (B.cannon >= 1 && B.foe.some((f) => f.x > B.pc.x - 500)) mk.cannon();
    mk.step(6, 1 / 30);
  }
  return B;
}

test('記録は 殻の置き場 (kakugawari:marukko) に入り、アーティファクトの名前では書かない', () => {
  const st = memStorage();
  const g = boot(st);
  assert.ok(g.__app.store, '殻の store がある');
  g.__mk.save.stars = 1234;
  g.__mk.spinGacha();
  g.__app.store.flush();
  const raw = st.getItem('kakugawari:marukko');
  assert.ok(raw, 'kakugawari:marukko に書いた');
  assert.strictEqual(JSON.parse(raw).app.save.stars, 1234);
  assert.strictEqual(st.getItem('marukko-gassen-v1'), null, '古い名前には書かない');
  // 開き直すと 同じ記録が戻る
  const g2 = boot(st);
  assert.strictEqual(g2.__mk.save.stars, 1234);
});

test('ガチャは まるだま 5こで 1かい。出た なかまは 持ちものに入る', () => {
  const g = boot(memStorage());
  const S = g.__mk.save, before = S.balls;
  assert.ok(before >= 5, 'はじめに まるだまを もらえる (' + before + ')');
  g.__mk.spinGacha();
  assert.strictEqual(S.balls, before - 5);
  assert.ok(S.own.some((v) => v), 'なかまが 1たい 入った');
});

test('せかい1 の 1ステージめは、はじめの なかま Lv1 で 自動でも勝てる', () => {
  const g = boot(memStorage());
  const B = autoPlay(g.__mk, 0);
  assert.strictEqual(B.over, 'win', 'けっか ' + B.over + ' (' + Math.round(B.t) + 'びょう)');
});

test('せかい2 の ステージも エラーなく 始まって 進む', () => {
  const g = boot(memStorage());
  const S = g.__mk.save;
  S.cleared = 8; S.lv = S.lv.map(() => 5);
  g.__mk.start(8);
  g.__mk.spawn(0);
  g.__mk.step(300, 1 / 30);
  assert.ok(g.__mk.B.t > 9, 'じかんが 進んだ');
});
