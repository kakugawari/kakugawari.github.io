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

// ---- にほんへん だい2ぶ (函館 → 富士山) ----
const PART2 = ['函館', '青森', '秋田', '新潟', '金沢', '長野', '横浜', '神戸', '松山', '長崎', '熊本', '富士山'];

test('にほんへんは 24ステージ。13番めから だい2ぶ (函館 → 富士山) がつづく', () => {
  const g = boot(memStorage());
  const ST = g.__app.mk.ST;
  assert.strictEqual(ST.length, 24);
  assert.strictEqual(ST[11].n, '札幌', 'だい1ぶの さいごは 札幌のまま');
  assert.deepStrictEqual(Array.from(ST.slice(12), (s) => s.n), PART2);
});

test('だい2ぶの どのステージも、出てくる てきに 絵と強さがあり、けしきの色がある', () => {
  const g = boot(memStorage());
  const { ST, E, CH, THEME } = g.__app.mk.data;
  ST.forEach((s, i) => {
    assert.ok(THEME[i], `${s.n} のけしきの色`);
    for (const sp of s.sp) {
      assert.ok(E[sp[0]], `${s.n} の てき ${sp[0]} の強さ`);
      assert.ok(CH[sp[0]], `${s.n} の てき ${sp[0]} の絵`);
    }
  });
  const boss = ST.slice(12).filter((s) => s.sp.some((sp) => sp[6]));
  assert.ok(boss.length >= 4, 'ボスの出るステージが いくつかある');
  assert.ok(ST[23].sp.some((sp) => sp[0] === 'tora' && sp[6]), '富士山の さいごは とらだいおう');
});

test('前の記録 (札幌までクリア) を そのまま読めて、だい2ぶの 1番め (函館) から つづけられる', () => {
  const st = memStorage();
  const clr = {};
  for (let i = 0; i < 12; i++) clr[i] = 1;
  const old = { xp: 12345, kp: 40, clr, clr2: { 0: 1 }, u: { maru: { lv: 9 }, tate: { lv: 8 }, ken: { lv: 5 } }, deck: ['maru', 'tate', 'ken'], pw: { base: 4, wal: 3, catk: 2, cchg: 1 }, snd: 0 };
  st.setItem('kakugawari:marukko', JSON.stringify({ v: 1, app: { yuke: old } }));
  const g = boot(st);
  const S = g.__app.mk.S;
  assert.strictEqual(S.xp, 12345);
  assert.strictEqual(S.u.maru.lv, 9);
  assert.strictEqual(S.pw.base, 4);
  assert.ok(!S.u.yuki && !S.u.yari && !S.u.kame && !S.u.hanabi, 'だい2ぶの なかまは まだいない');
  g.__app.mk.render();
  const html = g.document.getElementById('view').innerHTML;
  assert.ok(html.includes('にほんへん だい2ぶ'), 'マップに だい2ぶの見出しが出る');
  assert.ok(html.includes('data-s="12"'), '函館が ひらいている');
  assert.ok(!html.includes('data-s="13"'), '青森は まだ とじている');
});

test('だい2ぶを はじめてクリアすると、秋田で ゆきっこ・長野で やりっこ・神戸で かめっこ・富士山で はなびっこ', () => {
  const g = boot(memStorage());
  const mk = g.__app.mk;
  const want = { 14: 'yuki', 17: 'yari', 19: 'kame', 23: 'hanabi' };
  for (const si of [14, 17, 19, 23]) {
    const kp = mk.S.kp;
    mk.startBattle(si);
    mk.G.be.hp = 0;
    for (let i = 0; i < 90; i++) mk.step(1 / 30);
    assert.strictEqual(mk.G.over, 1);
    assert.ok(mk.S.u[want[si]], `${mk.ST[si].n} で ${want[si]} がなかまに`);
    if (si === 23) {
      assert.strictEqual(mk.S.kp, kp + 10 + 30, '富士山の はじめてのクリアは こんぺいとう +30 のおまけ');
      assert.ok(g.document.getElementById('rP').innerHTML.includes('かんぜんクリア'), 'かんぜんクリアと出る');
    }
  }
});

test('だい2ぶの クリアの印がある記録を開くと、もらいそびれた なかまが入る', () => {
  const st = memStorage();
  const clr = {};
  for (let i = 0; i < 20; i++) clr[i] = 1;
  st.setItem('kakugawari:marukko', JSON.stringify({ v: 1, app: { yuke: { xp: 1, kp: 1, clr, clr2: {}, u: { maru: { lv: 1 } }, deck: ['maru'], pw: { base: 0, wal: 0, catk: 0, cchg: 0 }, snd: 1 } } }));
  const S = boot(st).__app.mk.S;
  for (const k of ['yuki', 'yari', 'kame']) assert.ok(S.u[k], k);
  assert.ok(!S.u.hanabi, 'はなびっこは 富士山を クリアするまで来ない');
});

test('だい2ぶの たたかいを 描いても 止まらない (雪・海・富士山・新しい てきと なかま)', () => {
  const g = boot(memStorage());
  let cb = null;
  g.requestAnimationFrame = (f) => { cb = f; return 1; };
  const mk = g.__app.mk;
  for (const k of ['yuki', 'yari', 'kame', 'hanabi']) { mk.S.u[k] = { lv: 10 }; }
  mk.S.deck = ['yuki', 'yari', 'kame', 'hanabi'];
  for (const si of [12, 15, 18, 23]) {
    mk.startBattle(si);
    mk.G.money = 99999;
    let now = g.performance.now();
    for (let i = 0; i < 400; i++) {
      if (i % 40 === 0) for (const k of mk.S.deck) { mk.G.cd[k] = 0; mk.deploy(k); }
      if (i === 200) mk.G.be.hp = mk.G.be.max * 0.25;
      now += 16; cb(now);
    }
    const ids = new Set(mk.G.ents.map((e) => e.id));
    assert.ok(mk.G.t > 5, `${mk.ST[si].n} が すすむ`);
    if (si === 23) assert.ok(ids.has('tora'), '富士山で 城がへると とらだいおうが出る');
  }
});

test('だい2ぶの 強さの調整: 函館は 札幌をクリアした なかま (Lv8 ぐらい) でも 自動で勝てる', () => {
  const g = boot(memStorage());
  const mk = g.__app.mk;
  mk.S.deck = ['maru', 'tate', 'ono', 'noppo', 'haya', 'tori', 'sakana', 'toka', 'kyojin', 'ken'];
  for (const k of mk.S.deck) mk.S.u[k] = { lv: 8 };
  for (const k in mk.S.pw) mk.S.pw[k] = 7;
  const G = autoPlay(mk, 12);
  assert.strictEqual(G.over, 1, 'けっか ' + G.over + ' (' + Math.round(G.t) + 'びょう)');
});
