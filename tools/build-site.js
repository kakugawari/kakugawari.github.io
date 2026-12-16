/*
 * build-site.js — 公開用のフォルダ (_site) を作る。Actions が公開の前に流す。
 * 手もとでも `npm run build` で同じ物が作れる。
 *
 *   node tools/build-site.js [_site] [版の番号]
 *
 * アプリごとにやること:
 *   1. テストや手順書 (CLAUDE.md・*.test.js・ui-check.js) を除いて _site/<アプリ>/ へ写す
 *   2. app.config.js の build: '__BUILD__' を版の番号 (Actions ではコミットの番号) に書き換える
 *      → キャッシュの名前が毎回変わるので、版を手で上げなくてよい
 *   3. オフライン用に先に取っておくファイルの一覧を precache.js に書く (手で並べなくてよい)
 *   4. 読み込んでいるのに無いファイル・名前の決まり違反・共通エンジンの写しの欠けがあれば、止める (何も公開しない)
 * いちばん上には、アプリの一覧ページ (index.html と apps.json) を置く。
 */
const fs = require('node:fs');
const path = require('node:path');
const A = require('./apps.js');
const E = require('./engines.js');

// アプリのフォルダの中で、公開しない物
const isExcluded = (name) =>
  name === 'CLAUDE.md' || name === 'README.md' || name === 'ui-check.js' || name === 'node_modules' ||
  /\.test\.js$/.test(name) || name.startsWith('.');

function walk(dir, rel, out) {
  for (const name of fs.readdirSync(dir).sort()) {
    if (isExcluded(name)) continue;
    const full = path.join(dir, name);
    const r = rel ? rel + '/' + name : name;
    if (fs.statSync(full).isDirectory()) walk(full, r, out);
    else out.push(r);
  }
  return out;
}

/** index.html・manifest.json・CSS が読み込む、このフォルダの中のファイル */
function localRefs(files, read) {
  const found = new Set();
  const add = (u) => {
    if (!u || /^(?:[a-z]+:|\/\/|#|data:)/i.test(u) || /[{}$`+]/.test(u)) return;
    const clean = decodeURI(u.replace(/^\.\//, '').split(/[?#]/)[0]);
    if (clean && !clean.endsWith('/')) found.add(clean);
  };
  for (const f of files) {
    const text = read(f);
    if (f.endsWith('.html')) text.replace(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi, (m, u) => add(u));
    if (f.endsWith('.css') || f.endsWith('.html')) text.replace(/url\(\s*["']?([^"')]+)["']?\s*\)/gi, (m, u) => add(u));
    if (f.endsWith('manifest.json')) {
      try { (JSON.parse(text).icons || []).forEach((i) => add(i.src)); } catch (e) { /* 下で落とす */ }
    }
  }
  return [...found];
}

/** 1 つのアプリを確かめる。問題の一覧を返す (空なら公開してよい) */
function checkApp(appDir, folderName) {
  const problems = [];
  const files = walk(appDir, '', []);
  const read = (f) => fs.readFileSync(path.join(appDir, f), 'utf8');
  for (const need of ['index.html', 'app.config.js', 'manifest.json', 'sw.js', 'pwa.js', 'shell.js']) {
    if (!files.includes(need)) problems.push(need + ' が無い');
  }
  let app = null;
  if (files.includes('app.config.js')) {
    try { app = A.readConfig(read('app.config.js')); } catch (e) { problems.push('app.config.js が読めない: ' + e.message); }
  }
  if (app && folderName && app.id !== folderName) {
    problems.push('app.config.js の id (' + app.id + ') をフォルダ名 (' + folderName + ') とそろえる');
  }
  if (folderName) {
    const np = A.nameProblem(folderName);
    if (np) problems.push(np);
  }
  if (files.includes('manifest.json')) {
    try { JSON.parse(read('manifest.json')); } catch (e) { problems.push('manifest.json が JSON として読めない: ' + e.message); }
  }
  for (const ref of localRefs(files.filter((f) => /\.(html|css|json)$/.test(f)), read)) {
    if (!files.includes(ref)) problems.push(ref + ' を読み込んでいるのに、無い');
  }
  // 共通エンジンの写し (engines/<名前>/) に、足りないファイル・頼り先が無いか
  for (const p of E.problemsIn(appDir, files)) problems.push(p);
  return { problems, files, app, engineSkip: E.skipsIn(appDir, files) };
}

/** 1 つのアプリを out へ書き出す (checkApp が通っている前提) */
function writeApp(appDir, out, buildId, checked) {
  const { files, app } = checked;
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  for (const f of files) {
    const dst = path.join(out, f);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(path.join(appDir, f), dst);
  }
  const cfgPath = path.join(out, 'app.config.js');
  fs.writeFileSync(cfgPath, fs.readFileSync(cfgPath, 'utf8').replace('__BUILD__', buildId));
  const skip = ((app && app.skip) || []).concat(checked.engineSkip || []).map((s) => new RegExp(s));
  const precache = ['./'].concat(files.filter((f) => f !== 'sw.js' && !skip.some((re) => re.test(f))).map((f) => './' + f));
  fs.writeFileSync(path.join(out, 'precache.js'),
    '/* build-site.js が書いた。手で直さない */\nself.PRECACHE = ' + JSON.stringify(precache, null, 1) + ';\n');
  return precache;
}

function cleanId(buildId) {
  return String(buildId || ('local-' + Date.now().toString(36))).replace(/[^\w.-]/g, '').slice(0, 40);
}

/** 1 つのアプリだけ書き出す (テスト用・試し用) */
function buildApp(appDir, outDir, buildId, folderName) {
  const checked = checkApp(appDir, folderName);
  if (checked.problems.length) return { ok: false, problems: checked.problems };
  const id = cleanId(buildId);
  const out = path.resolve(outDir);
  const precache = writeApp(appDir, out, id, checked);
  return { ok: true, out, build: id, files: checked.files, precache };
}

/** 置き場ぜんぶを書き出す */
function buildAll(outDir, buildId, root) {
  const base = root || A.ROOT;
  const out = path.resolve(base, outDir);
  const apps = A.listApps(base);
  const problems = [];
  const checks = apps.map((a) => {
    const c = checkApp(a.dir, a.id);
    for (const p of c.problems) problems.push(a.id + '/: ' + p);
    return c;
  });
  if (!fs.existsSync(path.join(base, 'index.html'))) problems.push('いちばん上の index.html (アプリの一覧) が無い');
  if (problems.length) return { ok: false, problems };

  const id = cleanId(buildId);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  apps.forEach((a, i) => writeApp(a.dir, path.join(out, a.id), id, checks[i]));
  for (const f of ['index.html', 'favicon.svg', 'apple-touch-icon.png']) {
    if (fs.existsSync(path.join(base, f))) fs.copyFileSync(path.join(base, f), path.join(out, f));
  }
  fs.writeFileSync(path.join(out, 'apps.json'), JSON.stringify(A.appsJson(base), null, 1) + '\n');
  fs.writeFileSync(path.join(out, '.nojekyll'), '');
  return { ok: true, out, build: id, apps: apps.map((a) => a.id) };
}

if (require.main === module) {
  const [outDir = '_site', buildId] = process.argv.slice(2);
  const r = buildAll(outDir, buildId || (process.env.GITHUB_SHA && process.env.GITHUB_SHA.slice(0, 7)));
  if (!r.ok) {
    for (const p of r.problems) console.error('  \x1b[31m✗\x1b[0m ' + p);
    console.error('公開をやめた。上を直してから、もう一度。');
    process.exit(1);
  }
  console.log(`書いた: ${path.relative(process.cwd(), r.out) || '.'} (版 ${r.build}、アプリ ${r.apps.length} こ: ${r.apps.join(', ') || 'なし'})`);
}

module.exports = { buildAll, buildApp, checkApp, localRefs };
