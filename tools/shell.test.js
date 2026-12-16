/* 殻 (shell/shell.js・shell/sw.js) と道具 (build-site・new-app・apps・changed-apps) のテスト。node --test で動く */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const S = require('../shell/shell.js');

const mkStore = (storage, extra) => S.createStore(Object.assign({ app: 'demo', storage: storage || S.memoryStorage(), delay: 0 }, extra));

/* ------------------------------------------------------------ 記録の保存 */

test('記録は アプリの名前つきの置き場に書かれ、開き直すと戻る', () => {
  const mem = S.memoryStorage();
  const a = mkStore(mem);
  a.data.settings.level = 3;
  a.save();
  assert.equal(JSON.parse(mem.getItem('kakugawari:demo')).settings.level, 3);
  const b = mkStore(mem);
  assert.equal(b.data.settings.level, 3);
});

test('ほかのアプリの記録を上書きしない (同じ住所に全部のアプリがいるため)', () => {
  const mem = S.memoryStorage();
  const a = S.createStore({ app: 'gomoku', storage: mem, delay: 0 });
  const b = S.createStore({ app: 'nigeroo', storage: mem, delay: 0 });
  S.wallet(a).add(5);
  S.wallet(b).add(9);
  assert.equal(S.createStore({ app: 'gomoku', storage: mem }).data.wallet.coins, 5);
  assert.equal(S.createStore({ app: 'nigeroo', storage: mem }).data.wallet.coins, 9);
});

test('save() はまとめて書く (操作のたびには書かない)、flush() で書き切る', async () => {
  let writes = 0;
  const mem = S.memoryStorage();
  const counting = { getItem: mem.getItem, setItem: (k, v) => { writes++; mem.setItem(k, v); } };
  const s = S.createStore({ app: 'demo', storage: counting, delay: 30 });
  for (let i = 0; i < 50; i++) { s.data.app.n = i; s.save(); }
  assert.equal(writes, 0);
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(writes, 1);
  s.data.app.n = 99; s.save(); s.flush();
  assert.equal(writes, 2);
  assert.equal(JSON.parse(mem.getItem('kakugawari:demo')).app.n, 99);
});

test('壊れた記録でも止まらず、新しく始める', () => {
  const mem = S.memoryStorage();
  mem.setItem('kakugawari:demo', '{こわれた');
  const s = mkStore(mem);
  assert.equal(s.broken, true);
  assert.equal(s.data.wallet.coins, 0);
});

test('defaults は足りない所だけ埋め、保存した値は消さない', () => {
  const mem = S.memoryStorage();
  mkStore(mem, { defaults: { settings: { sound: true } } }).data.settings.sound = false;
  mkStore(mem).flush();
  const s = mkStore(mem, { defaults: { settings: { sound: true, speed: 2 } } });
  assert.equal(s.data.settings.speed, 2);
});

test('形を変えたら migrate で古い記録を直せる', () => {
  const mem = S.memoryStorage();
  mem.setItem('kakugawari:demo', JSON.stringify({ v: 1, app: { score: 7 } }));
  const s = mkStore(mem, { version: 2, migrate: (d) => { d.records = { main: { best: d.app.score, plays: 1, last: null } }; return d; } });
  assert.equal(s.data.v, 2);
  assert.equal(S.records(s).best('main'), 7);
});

test('記録を消しても、ずっと開く印・お金・図鑑・設定は残る', () => {
  const s = mkStore();
  S.records(s).submit('main', 30);
  S.unlocks(s).open('hat');
  s.data.settings.sound = false;
  S.wallet(s).add(7);
  S.gacha({ id: 'g', rates: { N: 1 }, items: [{ id: 'a', rarity: 'N' }] }).pull(s, S.mulberry32(1), 1);
  s.resetRecords();
  assert.equal(S.records(s).best('main'), null);
  assert.equal(S.wallet(s).get(), 7, 'お金は残る');
  assert.equal(s.data.collection.g.a, 1, '図鑑は残る');
  assert.equal(S.unlocks(s).has('hat'), true);
  assert.equal(s.data.settings.sound, false);
  s.resetAll();
  assert.equal(S.unlocks(s).has('hat'), false);
});

test('文字にして書き出し、戻せる。別のアプリの文字は受けつけない', () => {
  const a = mkStore();
  S.wallet(a).add(12);
  const text = a.exportText();
  const b = mkStore();
  assert.equal(b.importText(text), true);
  assert.equal(S.wallet(b).get(), 12);
  const other = S.createStore({ app: 'other', storage: S.memoryStorage() });
  assert.equal(other.importText(text), false);
  assert.equal(other.importText('ぐちゃぐちゃ'), false);
});

test('app の名前が無い・英小文字でないときは、はっきり止める', () => {
  assert.throws(() => S.createStore({}), /app/);
  assert.throws(() => S.createStore({ app: '五目' }), /app/);
});

/* ------------------------------------------------------------ 自己ベスト */

test('自己ベスト: 高いほど良い / 低いほど良い', () => {
  const s = mkStore();
  const R = S.records(s);
  assert.deepEqual(R.submit('a', 10), { best: 10, prev: null, isNew: true, plays: 1, first: true });
  assert.equal(R.submit('a', 8).isNew, false);
  assert.equal(R.submit('a', 12).isNew, true);
  assert.equal(R.best('a'), 12);
  assert.equal(R.submit('t', 30.5, { better: 'low' }).isNew, true);
  assert.equal(R.submit('t', 31, { better: 'low' }).isNew, false);
  assert.equal(R.submit('t', 29, { better: 'low' }).best, 29);
  assert.equal(R.plays('a'), 3);
  assert.equal(R.totalPlays(), 6);
  assert.throws(() => R.submit('a', NaN));
});

/* ------------------------------------------------------------ 称号 */

const LIST = [{ at: 0, name: 'A' }, { at: 10, name: 'B' }, { at: 30, name: 'C' }];

test('称号: 今の称号・次の称号・あといくつ', () => {
  const T = S.titles(LIST);
  assert.equal(T.of(0).name, 'A');
  assert.equal(T.of(9).name, 'A');
  assert.equal(T.of(10).name, 'B');
  const r = T.of(20);
  assert.equal(r.next.name, 'C');
  assert.equal(r.need, 10);
  assert.equal(r.progress, 0.5);
  assert.equal(T.of(99).top, true);
  assert.equal(T.of(null).index, -1);
});

test('称号: 低いほど良い (タイム) の表', () => {
  const T = S.titles([{ at: 60, name: 'ふつう' }, { at: 30, name: 'はやい' }, { at: 15, name: 'いなずま' }], { better: 'low' });
  assert.equal(T.of(70).name, null);
  assert.equal(T.of(45).name, 'ふつう');
  assert.equal(T.of(20).name, 'はやい');
  assert.equal(T.of(20).need, 5);
  assert.equal(T.of(10).top, true);
});

test('称号の表の並びが逆なら、はっきり止める', () => {
  assert.throws(() => S.titles([{ at: 10, name: 'X' }, { at: 5, name: 'Y' }]), /並び/);
});

test('称号は一度取ったら、記録を消しても残る。段飛ばしなら全部 earned に入る', () => {
  const s = mkStore();
  const T = S.titles(LIST);
  assert.deepEqual(T.track(s, 'main', 5).earned.map((t) => t.name), ['A']);
  assert.deepEqual(T.track(s, 'main', 50).earned.map((t) => t.name), ['B', 'C']);
  assert.deepEqual(T.track(s, 'main', 50).earned, []);
  s.resetRecords();
  assert.equal(T.highest(s, 'main').name, 'C');
  assert.deepEqual(T.track(s, 'main', 12).earned, []);   // 下がっても取り直しにならない
});

/* ------------------------------------------------------------ お金 */

test('お金: 足りなければ使えず、何も減らない', () => {
  const s = mkStore();
  const W = S.wallet(s);
  W.add(15);
  assert.equal(W.spend(20), false);
  assert.equal(W.get(), 15);
  assert.equal(W.spend(10), true);
  assert.equal(W.get(), 5);
  const gems = S.wallet(s, 'gems');
  gems.add(3);
  assert.equal(gems.get(), 3);
  assert.equal(W.get(), 5);
});

/* ------------------------------------------------------------ ガチャ */

const ITEMS = [
  { id: 'n1', rarity: 'N' }, { id: 'n2', rarity: 'N' }, { id: 'n3', rarity: 'N' },
  { id: 'r1', rarity: 'R' }, { id: 'r2', rarity: 'R' },
  { id: 's1', rarity: 'SR' }
];

test('ガチャ: 出る割合が rates のとおり (10 万回)', () => {
  const s = mkStore();
  const G = S.gacha({ id: 'g', rates: { N: 70, R: 25, SR: 5 }, items: ITEMS });
  const rng = S.mulberry32(1);
  const n = { N: 0, R: 0, SR: 0 };
  for (const r of G.pull(s, rng, 100000)) n[r.rarity]++;
  assert.ok(Math.abs(n.N / 1000 - 70) < 1, JSON.stringify(n));
  assert.ok(Math.abs(n.R / 1000 - 25) < 1, JSON.stringify(n));
  assert.ok(Math.abs(n.SR / 1000 - 5) < 0.5, JSON.stringify(n));
  assert.deepEqual(G.chance(), { N: 70, R: 25, SR: 5 });
});

test('ガチャ: 同じ seed なら同じ結果 (テストで固定できる)', () => {
  const G = S.gacha({ id: 'g', rates: { N: 70, R: 25, SR: 5 }, items: ITEMS });
  const a = G.pull(mkStore(), S.mulberry32(42), 20).map((r) => r.item.id);
  const b = G.pull(mkStore(), S.mulberry32(42), 20).map((r) => r.item.id);
  assert.deepEqual(a, b);
});

test('ガチャ: 天井。SR が出ないまま every 回目になったら必ず SR。閉じても続きから数える', () => {
  const mem = S.memoryStorage();
  const cfg = { id: 'g', rates: { N: 1, R: 0, SR: 0.0000001 }, items: ITEMS, pity: { rarity: 'SR', every: 10 } };
  let s = mkStore(mem);
  let G = S.gacha(cfg);
  const first = G.pull(s, S.mulberry32(3), 6);
  assert.ok(first.every((r) => r.rarity === 'N'));
  assert.equal(G.untilPity(s), 4);
  s = mkStore(mem);            // 開き直す
  G = S.gacha(cfg);
  const rest = G.pull(s, S.mulberry32(4), 4);
  assert.equal(rest[3].rarity, 'SR');
  assert.equal(rest[3].pity, true);
  assert.equal(G.untilPity(s), 10);   // SR が出たら数え直し
});

test('ガチャ: 図鑑・かぶりの数・合成に使う', () => {
  const s = mkStore();
  const G = S.gacha({ id: 'g', rates: { N: 1 }, items: [{ id: 'a', rarity: 'N' }] });
  const r = G.pull(s, S.mulberry32(1), 3);
  assert.deepEqual(r.map((x) => x.isNew), [true, false, false]);
  assert.equal(G.owned(s, 'a'), 3);
  assert.deepEqual(G.progress(s), { have: 1, all: 1 });
  assert.equal(G.use(s, 'a', 2), true);
  assert.equal(G.use(s, 'a', 2), false);
  assert.equal(G.owned(s, 'a'), 1);
});

test('ガチャ: お金が足りなければ引けず、何も変わらない', () => {
  const s = mkStore();
  const G = S.gacha({ id: 'g', cost: 10, rates: { N: 1 }, items: [{ id: 'a', rarity: 'N' }] });
  S.wallet(s).add(25);
  assert.equal(G.pull(s, null, 3), null);
  assert.equal(S.wallet(s).get(), 25);
  assert.equal(G.owned(s, 'a'), 0);
  assert.equal(G.pull(s, null, 2).length, 2);
  assert.equal(S.wallet(s).get(), 5);
});

test('ガチャ: 表に無いレア度の物があれば、はっきり止める', () => {
  assert.throws(() => S.gacha({ id: 'g', rates: { N: 1 }, items: [{ id: 'x', rarity: 'UR' }] }), /UR/);
});

/* ------------------------------------------------------------ 置き場 (tools/) の道具 */

const A = require('./apps.js');
const B = require('./build-site.js');
const N = require('./new-app.js');
const { changedApps } = require('./changed-apps.js');

/** 試しの置き場を作る: shell/ と一覧の index.html だけがある */
function tempHome() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'home-'));
  fs.cpSync(path.join(A.ROOT, 'shell'), path.join(root, 'shell'), { recursive: true });
  fs.copyFileSync(path.join(A.ROOT, 'index.html'), path.join(root, 'index.html'));
  return root;
}

test('フォルダ名: 英小文字だけ。既存のリポジトリ名と道具の名前は使えない', () => {
  assert.equal(A.nameProblem('kakizome'), null);
  assert.match(A.nameProblem('Kakizome'), /英小文字/);
  assert.match(A.nameProblem('yusha2.0'), /英小文字/);
  assert.match(A.nameProblem('gomokunarabe'), /リポジトリ/);
  assert.match(A.nameProblem('nigeroo'), /リポジトリ/);
  assert.match(A.nameProblem('app_template'), /リポジトリ/);
  assert.match(A.nameProblem('shell'), /道具/);
  assert.match(A.nameProblem('tools'), /道具/);
});

test('既存リポジトリの名前は全部小文字で入っている (公開先の住所は大文字小文字を区別しないため)', () => {
  assert.ok(A.TAKEN.repos.length >= 60);
  assert.ok(A.TAKEN.repos.every((n) => n === n.toLowerCase()));
});

test('新しいアプリ: shell/ を写し、名札・manifest・title・色・CLAUDE.md が新しい名前になる', () => {
  const root = tempHome();
  N.create(root, { id: 'kakizome', name: '書き初め', short: 'かきぞめ', color: '#2b1d12' });
  const dir = path.join(root, 'kakizome');
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'app.config.js'), 'utf8'), ctx);
  assert.equal(ctx.self.APP.id, 'kakizome');
  assert.equal(ctx.self.APP.name, '書き初め');
  const man = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  assert.equal(man.short_name, 'かきぞめ');
  assert.equal(man.theme_color, '#2b1d12');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.match(html, /<title>書き初め<\/title>/);
  assert.match(html, /name="theme-color" content="#2b1d12"/);
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /kakugawari\.github\.io\/kakizome\//);
  assert.throws(() => N.create(root, { id: 'kakizome', name: 'x' }), /もうある/);
  assert.throws(() => N.create(root, { id: 'nigeroo', name: 'x' }), /リポジトリ/);
  assert.throws(() => N.create(root, { id: 'Gomoku!', name: 'x' }));
  assert.ok(!fs.existsSync(path.join(root, 'nigeroo')), '断ったときはフォルダを作らない');
});

test('名前に $ や引用符があっても、名札が壊れない', () => {
  const root = tempHome();
  N.create(root, { id: 'dollar', name: "$'と\"と\\と</title>", short: '$&' });
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'dollar', 'app.config.js'), 'utf8'), ctx);
  assert.equal(ctx.self.APP.name, "$'と\"と\\と</title>");
  assert.match(fs.readFileSync(path.join(root, 'dollar', 'index.html'), 'utf8'), /<title>\$'と&quot;と\\と&lt;\/title><\/title>/);
});

test('アプリの一覧: app.config.js のあるフォルダだけ。shell/ と hidden は出さない', () => {
  const root = tempHome();
  N.create(root, { id: 'aaa', name: 'エー', color: '#112233' });
  N.create(root, { id: 'bbb', name: 'ビー' });
  fs.mkdirSync(path.join(root, 'notes'));
  const cfg = path.join(root, 'bbb', 'app.config.js');
  fs.writeFileSync(cfg, fs.readFileSync(cfg, 'utf8').replace('skip: []', 'skip: [], hidden: true'));
  assert.deepEqual(A.listApps(root).map((a) => a.id), ['aaa', 'bbb']);
  assert.deepEqual(A.appsJson(root), [{ id: 'aaa', name: 'エー', short: 'エー', color: '#112233', path: './aaa/' }]);
});

test('公開用のフォルダ: アプリごとに分け、版の番号とオフライン用の一覧を入れ、一覧ページを置く', () => {
  const root = tempHome();
  N.create(root, { id: 'aaa', name: 'エー' });
  N.create(root, { id: 'bbb', name: 'ビー' });
  fs.mkdirSync(path.join(root, 'aaa', 'img'));
  fs.writeFileSync(path.join(root, 'aaa', 'img', 'big.webp'), 'x');
  fs.writeFileSync(path.join(root, 'aaa', 'ui-check.js'), 'module.exports = async () => {};');
  const r = B.buildAll('_site', 'abc1234', root);
  assert.equal(r.ok, true, JSON.stringify(r.problems));
  assert.deepEqual(r.apps, ['aaa', 'bbb']);
  const top = fs.readdirSync(r.out).sort();
  assert.deepEqual(top, ['.nojekyll', 'aaa', 'apps.json', 'bbb', 'index.html']);
  const out = fs.readdirSync(path.join(r.out, 'aaa'));
  for (const no of ['CLAUDE.md', 'core.test.js', 'ui-check.js']) assert.ok(!out.includes(no), no + ' が出ている');
  for (const yes of ['index.html', 'sw.js', 'precache.js', 'shell.js', 'pwa.js', 'manifest.json']) assert.ok(out.includes(yes), yes + ' が無い');
  assert.match(fs.readFileSync(path.join(r.out, 'aaa', 'app.config.js'), 'utf8'), /build: 'abc1234'/);
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(r.out, 'aaa', 'precache.js'), 'utf8'), ctx);
  assert.ok(ctx.self.PRECACHE.includes('./index.html'));
  assert.ok(ctx.self.PRECACHE.includes('./img/big.webp'), 'フォルダの中のファイルも入る');
  assert.ok(!ctx.self.PRECACHE.includes('./sw.js'));
  assert.ok(!fs.existsSync(path.join(r.out, 'shell')), '殻そのものは公開しない');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(r.out, 'apps.json'), 'utf8')).map((a) => a.id), ['aaa', 'bbb']);
});

test('公開用のフォルダ: どれか 1 つでも、読み込んでいるのに無いファイルがあれば、何も公開しない', () => {
  const root = tempHome();
  N.create(root, { id: 'aaa', name: 'エー' });
  N.create(root, { id: 'bbb', name: 'ビー' });
  fs.unlinkSync(path.join(root, 'bbb', 'icon-512.png'));
  const r = B.buildAll('_site', 'x', root);
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.startsWith('bbb/') && p.includes('icon-512.png')), r.problems.join(' / '));
  assert.ok(!fs.existsSync(path.join(root, '_site')));
});

test('公開用のフォルダ: 名札の id とフォルダ名が違えば止める (記録の置き場がずれるため)', () => {
  const root = tempHome();
  N.create(root, { id: 'aaa', name: 'エー' });
  fs.renameSync(path.join(root, 'aaa'), path.join(root, 'ccc'));
  const r = B.buildAll('_site', 'x', root);
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.includes('aaa')), r.problems.join(' / '));
});

test('公開用のフォルダ: 既存リポジトリと同じ名前のフォルダがあれば止める', () => {
  const root = tempHome();
  N.create(root, { id: 'aaa', name: 'エー' });
  fs.renameSync(path.join(root, 'aaa'), path.join(root, 'enogu'));
  const cfg = path.join(root, 'enogu', 'app.config.js');
  fs.writeFileSync(cfg, fs.readFileSync(cfg, 'utf8').replace("id: 'aaa'", "id: 'enogu'"));
  const r = B.buildAll('_site', 'x', root);
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.includes('リポジトリ')), r.problems.join(' / '));
});

test('公開用のフォルダ: 大きなファイルを skip でオフライン用の一覧から外せる', () => {
  const root = tempHome();
  N.create(root, { id: 'aaa', name: 'エー' });
  const dir = path.join(root, 'aaa');
  fs.writeFileSync(path.join(dir, 'nn.wasm'), 'x');
  fs.writeFileSync(path.join(dir, 'app.config.js'),
    fs.readFileSync(path.join(dir, 'app.config.js'), 'utf8').replace('skip: []', () => "skip: ['\\\\.wasm$']"));
  const r = B.buildApp(dir, path.join(root, '_one'), 'x', 'aaa');
  assert.equal(r.ok, true, JSON.stringify(r.problems));
  assert.ok(!r.precache.includes('./nn.wasm'));
  assert.ok(fs.existsSync(path.join(r.out, 'nn.wasm')), '公開はする');
});

test('一覧ページ「ひなアプリ」: 名前・ホーム画面用アイコン・ダークモードでも明るい地', () => {
  const html = fs.readFileSync(path.join(A.ROOT, 'index.html'), 'utf8');
  assert.match(html, /<title>ひなアプリ<\/title>/);
  assert.match(html, /<h1>ひなアプリ<\/h1>/);
  assert.match(html, /<meta name="apple-mobile-web-app-title" content="ひなアプリ">/);
  assert.match(html, /<link rel="apple-touch-icon" href="\.\/apple-touch-icon\.png">/);
  assert.ok(!/prefers-color-scheme:\s*dark/.test(html), 'ダークモードで地の色を変えない');
  assert.ok(!/color-scheme:\s*light dark/.test(html), 'ダークモードの色合いを選ばせない');
  const png = fs.readFileSync(path.join(A.ROOT, 'apple-touch-icon.png'));
  assert.equal(png.readUInt32BE(16), 180, 'アイコンの幅');
  assert.equal(png.readUInt32BE(20), 180, 'アイコンの高さ');
  const root = tempHome();
  fs.copyFileSync(path.join(A.ROOT, 'apple-touch-icon.png'), path.join(root, 'apple-touch-icon.png'));
  const r = B.buildAll('_site', 'abc1234', root);
  assert.equal(r.ok, true, JSON.stringify(r.problems));
  assert.ok(fs.existsSync(path.join(r.out, 'apple-touch-icon.png')), '公開用のフォルダにアイコンが入る');
});

test('変わったアプリだけ選ぶ。殻・道具・Actions が変わったら全部', () => {
  const apps = [{ id: 'aaa' }, { id: 'bbb' }, { id: 'ccc' }];
  assert.deepEqual(changedApps(['aaa/app.js', 'aaa/index.html', 'README.md'], apps), ['aaa']);
  assert.deepEqual(changedApps(['ccc/x.png', 'bbb/app.js'], apps), ['bbb', 'ccc']);
  assert.deepEqual(changedApps(['CLAUDE.md'], apps), []);
  assert.deepEqual(changedApps(['shell/sw.js'], apps), ['aaa', 'bbb', 'ccc']);
  assert.deepEqual(changedApps(['tools/build-site.js'], apps), ['aaa', 'bbb', 'ccc']);
  assert.deepEqual(changedApps(['.github/workflows/pages.yml'], apps), ['aaa', 'bbb', 'ccc']);
  assert.deepEqual(changedApps(null, apps), ['aaa', 'bbb', 'ccc'], '比べられないときは全部');
});

/* ------------------------------------------------------------ オフライン (sw.js を node の中で動かす) */

function loadSW(opts) {
  const caches = new Map();
  const listeners = {};
  const store = (name) => { if (!caches.has(name)) caches.set(name, new Map()); return caches.get(name); };
  const keyOf = (r) => (typeof r === 'string' ? new URL(r, 'https://kakugawari.github.io/demo/').href : r.url).split('?')[0];
  let online = true;
  const files = { 'https://kakugawari.github.io/demo/': 'top', 'https://kakugawari.github.io/demo/index.html': 'top' };
  const fakeFetch = async (r) => {
    if (!online) throw new TypeError('offline');
    const k = keyOf(r);
    const body = files[k];
    return { ok: body !== undefined, body: body, clone() { return this; } };
  };
  const cacheApi = {
    open: async (n) => ({
      add: async (u) => { const res = await fakeFetch(u); if (!res.ok) throw new Error('404'); store(n).set(keyOf(u), res); },
      put: async (r, res) => { store(n).set(keyOf(r), res); }
    }),
    keys: async () => [...caches.keys()],
    delete: async (n) => caches.delete(n),
    match: async (r, o) => {
      const names = o && o.cacheName ? [o.cacheName] : [...caches.keys()];
      for (const n of names) { const hit = caches.get(n) && caches.get(n).get(keyOf(r)); if (hit) return hit; }
      return undefined;
    }
  };
  const self = {
    APP: null,
    registration: { scope: 'https://kakugawari.github.io/demo/' },
    addEventListener: (t, f) => { listeners[t] = f; },
    skipWaiting: async () => {},
    clients: { claim: async () => {} }
  };
  const ctx = {
    self: self, caches: cacheApi, fetch: fakeFetch, URL: URL, console: console,
    location: new URL('https://kakugawari.github.io/demo/sw.js'),
    importScripts: (f) => {
      if (f === './app.config.js') self.APP = { id: 'demo', build: opts.build };
      else if (f === './precache.js') { if (!opts.precache) throw new Error('no precache'); self.PRECACHE = opts.precache; }
    }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'shell', 'sw.js'), 'utf8'), ctx);
  const run = async (type, ev) => {
    let p = null;
    ev.waitUntil = (x) => { p = x; };
    ev.respondWith = (x) => { p = x; };
    listeners[type](ev);
    return p;
  };
  return { caches, run, files, setOnline: (v) => { online = v; } };
}

test('オフライン: 入れたファイルが、ネットが切れても出る', async () => {
  const sw = loadSW({ build: 'v1', precache: ['./', './index.html'] });
  await sw.run('install', {});
  await sw.run('activate', {});
  sw.setOnline(false);
  const res = await sw.run('fetch', { request: { method: 'GET', url: 'https://kakugawari.github.io/demo/', mode: 'navigate' } });
  assert.equal(res.body, 'top');
});

test('オフライン: つながっていれば最新を取りにいく (古い画面が出ない)', async () => {
  const sw = loadSW({ build: 'v1', precache: ['./index.html'] });
  await sw.run('install', {});
  sw.files['https://kakugawari.github.io/demo/index.html'] = 'new';
  const res = await sw.run('fetch', { request: { method: 'GET', url: 'https://kakugawari.github.io/demo/index.html', mode: 'navigate' } });
  assert.equal(res.body, 'new');
});

test('オフライン: 古い版のキャッシュは消すが、ほかのアプリのキャッシュは消さない', async () => {
  const sw = loadSW({ build: 'v2', precache: ['./index.html'] });
  sw.caches.set('kakugawari-demo-v1', new Map());
  sw.caches.set('kakugawari-gomoku-v7', new Map());
  sw.caches.set('nigeroo-v3', new Map());
  await sw.run('install', {});
  await sw.run('activate', {});
  assert.deepEqual([...sw.caches.keys()].sort(), ['kakugawari-demo-v2', 'kakugawari-gomoku-v7', 'nigeroo-v3']);
});

test('オフライン: となりのアプリのフォルダや よそのサイトは扱わない', async () => {
  const sw = loadSW({ build: 'v1', precache: [] });
  assert.equal(await sw.run('fetch', { request: { method: 'GET', url: 'https://kakugawari.github.io/gomoku/index.html' } }), null);
  assert.equal(await sw.run('fetch', { request: { method: 'GET', url: 'https://fonts.googleapis.com/css' } }), null);
});
