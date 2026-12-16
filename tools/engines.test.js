/* 共通エンジン (engines/) と道具 (tools/engines.js) のテスト。node --test で動く */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const A = require('./apps.js');
const E = require('./engines.js');
const N = require('./new-app.js');
const B = require('./build-site.js');

const ENGINES = E.listEngines(A.ROOT);

/** 試しの置き場: shell/、engines/、一覧の index.html がある */
function tempHome() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-'));
  for (const d of ['shell', 'engines']) fs.cpSync(path.join(A.ROOT, d), path.join(root, d), { recursive: true });
  fs.copyFileSync(path.join(A.ROOT, 'index.html'), path.join(root, 'index.html'));
  return root;
}
const html = (root, app) => fs.readFileSync(path.join(root, app, 'index.html'), 'utf8');
const scripts = (h) => [...h.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);

test('エンジンは 11 こ。どの engine.json も正しく、書いたファイルが全部ある', () => {
  const ids = ENGINES.map((e) => e.id);
  for (const id of ['oto', 'physics2d', 'shogi', 'sora', 'loop', 'gamen', 'yubi', 'ugoki', 'tsubu', 'dot', 'bamen']) assert.ok(ids.includes(id), id);
  for (const e of ENGINES) {
    assert.equal(e.meta.id, e.id);
    assert.match(e.meta.version, /^\d+\.\d+\.\d+$/);
    for (const f of e.meta.files) assert.ok(fs.existsSync(path.join(e.dir, f)), e.id + '/' + f);
    for (const f of e.meta.load) assert.ok(e.meta.files.includes(f), e.id + ': load の ' + f + ' が files に無い');
    assert.ok(e.meta.name && e.meta.about && e.meta.use, e.id + ' の説明');
    // 原本にはテストが付いている
    assert.ok(fs.readdirSync(e.dir).some((f) => f.endsWith('.test.js')), e.id + ' にテストが無い');
  }
});

test('load のファイルを順に読むと、書いた window の名前ができる (ブラウザの代わりに vm で)', () => {
  for (const e of ENGINES) {
    const ctx = { console, setTimeout, clearTimeout, performance, navigator: {}, Math, Date };
    ctx.window = ctx.self = ctx.globalThis = ctx;
    vm.createContext(ctx);
    for (const f of e.meta.load) vm.runInContext(fs.readFileSync(path.join(e.dir, f), 'utf8'), ctx, { filename: e.id + '/' + f });
    for (const g of e.meta.globals) assert.ok(ctx[g], e.id + ': window.' + g + ' ができない');
  }
});

test('ゲームの部品のエンジンは、ブラウザで window の名前だけを足す (ほかを汚さない)', () => {
  for (const id of ['loop', 'gamen', 'yubi', 'ugoki', 'tsubu', 'dot', 'bamen']) {
    const e = ENGINES.find((x) => x.id === id);
    const ctx = {};
    vm.createContext(ctx);
    const before = new Set(Object.keys(ctx));
    vm.runInContext(fs.readFileSync(path.join(e.dir, e.meta.load[0]), 'utf8'), ctx);
    const added = Object.keys(ctx).filter((k) => !before.has(k));
    assert.deepEqual(added, e.meta.globals, id);
    assert.equal(ctx[e.meta.globals[0]].VERSION, e.meta.version, id + ' の VERSION と engine.json の version をそろえる');
  }
});

test('engines は道具の名前 (アプリのフォルダにできない)', () => {
  assert.match(A.nameProblem('engines'), /道具/);
  assert.ok(!A.listApps(A.ROOT).some((a) => a.id === 'engines'));
});

test('知らないエンジン・ぐるぐるの頼り合いは止める', () => {
  assert.throws(() => E.order(ENGINES, ['nai']), /そんなエンジンは無い/);
  const fake = [{ id: 'a', meta: { needs: ['b'] } }, { id: 'b', meta: { needs: ['a'] } }];
  assert.throws(() => E.order(fake, ['a']), /ぐるぐる/);
  const dep = [{ id: 'z', meta: { needs: ['y'] } }, { id: 'y', meta: { needs: [] } }];
  assert.deepEqual(E.order(dep, ['z']).map((x) => x.id), ['y', 'z'], '頼り先が先');
});

test('新しいアプリにエンジンを選んで入れると、写しと <script> と CLAUDE.md ができる', () => {
  const root = tempHome();
  N.create(root, { id: 'zzgame', name: 'ためしゲーム', engines: ['ugoki', 'loop', 'tsubu'] });
  const dir = path.join(root, 'zzgame');
  for (const id of ['loop', 'tsubu', 'ugoki']) assert.ok(fs.existsSync(path.join(dir, 'engines', id, 'engine.json')), id);
  const s = scripts(html(root, 'zzgame'));
  const at = (f) => s.indexOf(f);
  assert.ok(at('./engines/loop/loop.js') >= 0 && at('./engines/ugoki/ugoki.js') >= 0);
  assert.ok(at('./shell.js') < at('./engines/loop/loop.js'), '殻の後');
  const app = s.findIndex((f) => /^\.\/(core|app|game)\.js$/.test(f));
  if (app >= 0) assert.ok(at('./engines/ugoki/ugoki.js') < app, 'アプリの JS より前');
  assert.match(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), /## 入れた共通エンジン[\s\S]*`tsubu` つぶの道具箱/);
  // 知らない名前ならフォルダを作らない
  assert.throws(() => N.create(root, { id: 'zzbad', name: 'x', engines: ['nai'] }), /そんなエンジンは無い/);
  assert.ok(!fs.existsSync(path.join(root, 'zzbad')));
});

test('足す・外す・入れ替え・比べる', () => {
  const root = tempHome();
  N.create(root, { id: 'zzapp', name: 'ためし' });
  assert.ok(!/engines\//.test(html(root, 'zzapp')), '何も入れなければ <script> も無い');
  E.add(root, 'zzapp', ['dot']);
  E.add(root, 'zzapp', ['bamen']);
  let s = scripts(html(root, 'zzapp'));
  assert.equal(s.filter((f) => f.startsWith('./engines/')).length, 2, '印の間を書き直す (二重にしない)');
  assert.deepEqual(E.check(root, ['zzapp']).map((c) => [c.id, c.same]), [['bamen', true], ['dot', true]]);
  // 原本が変わると、写しは古いまま (ほかのアプリをこわさない)。update で入れ替わる
  fs.appendFileSync(path.join(root, 'engines', 'dot', 'dot.js'), '\n// 新しい版\n');
  assert.equal(E.check(root, ['zzapp']).find((c) => c.id === 'dot').same, false);
  E.update(root, 'zzapp', ['dot']);
  assert.equal(E.check(root, ['zzapp']).find((c) => c.id === 'dot').same, true);
  E.remove(root, 'zzapp', ['dot']);
  s = scripts(html(root, 'zzapp'));
  assert.deepEqual(s.filter((f) => f.startsWith('./engines/')), ['./engines/bamen/bamen.js']);
  assert.throws(() => E.remove(root, 'zzapp', ['dot']), /入っていない/);
  E.remove(root, 'zzapp', ['bamen']);
  assert.ok(!fs.existsSync(path.join(root, 'zzapp', 'engines')), '空になったら engines/ も消す');
  assert.ok(!/エンジン \(tools/.test(html(root, 'zzapp')), '印も消える');
});

test('頼られているエンジンは外せない', () => {
  const root = tempHome();
  N.create(root, { id: 'zzdep', name: 'ためし' });
  const ej = path.join(root, 'engines', 'ugoki', 'engine.json');
  const m = JSON.parse(fs.readFileSync(ej, 'utf8')); m.needs = ['loop']; fs.writeFileSync(ej, JSON.stringify(m));
  assert.deepEqual(E.add(root, 'zzdep', ['ugoki']).loaded, ['loop', 'ugoki']);
  assert.throws(() => E.remove(root, 'zzdep', ['loop']), /ugoki が loop に頼っている/);
});

test('公開: エンジンの写しもオフライン用の一覧に入り、欠けていれば公開を止める', () => {
  const root = tempHome();
  N.create(root, { id: 'zzpub', name: 'ためし', engines: ['yubi', 'gamen'] });
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
  const r = B.buildApp(path.join(root, 'zzpub'), out, 't1', 'zzpub');
  assert.ok(r.ok, (r.problems || []).join('\n'));
  assert.ok(r.precache.includes('./engines/yubi/yubi.js'));
  assert.ok(r.precache.includes('./engines/gamen/engine.json'));
  fs.rmSync(path.join(root, 'zzpub', 'engines', 'yubi', 'yubi.js'));
  const bad = B.buildApp(path.join(root, 'zzpub'), out, 't2', 'zzpub');
  assert.equal(bad.ok, false);
  assert.ok(bad.problems.some((p) => /yubi/.test(p)), bad.problems.join('\n'));
});

test('engine.json の skip は、オフライン用の一覧から外す (大きいファイル向け)', () => {
  const root = tempHome();
  N.create(root, { id: 'zzskip', name: 'ためし', engines: ['shogi'] });
  const ej = path.join(root, 'zzskip', 'engines', 'shogi', 'engine.json');
  const m = JSON.parse(fs.readFileSync(ej, 'utf8')); m.skip = ['board\\.jpg$']; fs.writeFileSync(ej, JSON.stringify(m));
  const r = B.buildApp(path.join(root, 'zzskip'), fs.mkdtempSync(path.join(os.tmpdir(), 'site-')), 't', 'zzskip');
  assert.ok(r.ok);
  assert.ok(!r.precache.includes('./engines/shogi/board.jpg'));
  assert.ok(r.precache.includes('./engines/shogi/core.js'));
});

test('置き場のアプリが持つエンジンの写しは、原本にあるエンジンで、ファイルも欠けていない', () => {
  // はじめはどのアプリもエンジンを持っていなかった。なみおと (oto) が最初の 1 つ
  for (const r of E.check(A.ROOT)) assert.ok(r.now, r.app + ' の ' + r.id + ' は原本 (engines/) に無い');
  for (const a of A.listApps(A.ROOT)) {
    const files = E.installed(a.dir).flatMap((h) => h.meta.files.concat('engine.json').filter((f) => fs.existsSync(path.join(a.dir, 'engines', h.id, f))).map((f) => 'engines/' + h.id + '/' + f));
    assert.deepEqual(E.problemsIn(a.dir, files), [], a.id);
  }
});

test('原本 (engines/) が変わったら、ブラウザのエンジンの確かめを流す。アプリは試し直さない', () => {
  const { changedApps, enginesChanged } = require('./changed-apps.js');
  const apps = [{ id: 'aaa' }, { id: 'bbb' }];
  assert.equal(enginesChanged(['engines/dot/dot.js']), true);
  assert.deepEqual(changedApps(['engines/dot/dot.js'], apps), []);
  assert.equal(enginesChanged(['aaa/engines/dot/dot.js']), false, 'アプリの中の写しは、そのアプリの確かめで見る');
  assert.deepEqual(changedApps(['aaa/engines/dot/dot.js'], apps), ['aaa']);
  assert.equal(enginesChanged(['tools/engines.js']), true);
  assert.equal(enginesChanged(['README.md']), false);
  assert.equal(enginesChanged(null), true);
});
