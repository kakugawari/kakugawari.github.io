/*
 * engines.js — 共通エンジン (engines/) を、アプリのフォルダへ入れる・直す・外す道具。
 *
 *   node tools/engines.js                          エンジンの一覧
 *   node tools/engines.js add <フォルダ名> <エンジン…>    入れる (例: add kakizome oto yubi)
 *   node tools/engines.js update <フォルダ名> [エンジン…]  原本の新しい版に入れ替える (省くと入っている物ぜんぶ)
 *   node tools/engines.js remove <フォルダ名> <エンジン…>  外す
 *   node tools/engines.js check [フォルダ名…]        原本より古い写しを持つアプリを出す (止めはしない)
 *
 * 決めごと (殻と同じ):
 * - **アプリどうしはエンジンを共有しない。写しを持つ。** 写す先は <アプリ>/engines/<エンジン>/。
 *   原本を直しても、古いアプリは古い写しのまま動き続ける。入れ替えるかはアプリごとに決める (update)
 *   → 1 つのエンジンを直したせいで、遊べていたアプリが急に壊れる、が起きない
 * - 写しはアプリのフォルダの中なので、殻の sw.js がそのままオフライン用に取っておく
 *   (sw.js は自分のフォルダの外を扱わない。キャッシュの名前もアプリごと。ほかのアプリの控えは消さない)
 * - index.html の <script> は、この道具が「エンジン」の印の間に書く。手で直さない
 */
const fs = require('node:fs');
const path = require('node:path');
const A = require('./apps.js');

const ID_RE = /^[a-z0-9][a-z0-9_-]*$/;
const BEGIN = '<!-- エンジン (tools/engines.js が書く。手で直さない。足す・外すは node tools/engines.js add / remove) -->';
const END = '<!-- /エンジン -->';
const BLOCK_RE = /[ \t]*<!-- エンジン \(tools\/engines\.js[^>]*-->[\s\S]*?<!-- \/エンジン -->[ \t]*\n?/;

/* ------------------------------------------------------------ 原本 */

/** engine.json を読んで、形を確かめる。おかしければ理由を投げる */
function readMeta(dir, id) {
  const file = path.join(dir, 'engine.json');
  let meta;
  try { meta = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { throw new Error(id + '/engine.json が読めない: ' + e.message); }
  const need = (k, ok) => { if (!ok) throw new Error(id + '/engine.json の ' + k + ' がおかしい'); };
  need('id', meta.id === id);
  need('name', typeof meta.name === 'string' && meta.name.length > 0);
  need('version', typeof meta.version === 'string' && /^\d+\.\d+\.\d+$/.test(meta.version));
  need('files', Array.isArray(meta.files) && meta.files.length > 0 && meta.files.every((f) => typeof f === 'string' && !f.includes('..') && !path.isAbsolute(f)));
  need('load', Array.isArray(meta.load) && meta.load.every((f) => meta.files.includes(f)));
  need('globals', Array.isArray(meta.globals));
  meta.needs = meta.needs || [];
  meta.skip = meta.skip || [];
  need('needs', Array.isArray(meta.needs) && meta.needs.every((n) => ID_RE.test(n)));
  need('skip', Array.isArray(meta.skip));
  return meta;
}

/** 原本のエンジンを全部 { id, dir, meta } で返す (名前の順) */
function listEngines(root) {
  const base = path.join(root || A.ROOT, 'engines');
  if (!fs.existsSync(base)) return [];
  return fs.readdirSync(base).sort()
    .filter((n) => ID_RE.test(n) && fs.existsSync(path.join(base, n, 'engine.json')))
    .map((n) => ({ id: n, dir: path.join(base, n), meta: readMeta(path.join(base, n), n) }));
}

/** 頼っているエンジン (needs) を先にして並べる。知らない名前・堂々めぐりは止める */
function order(all, ids) {
  const byId = new Map(all.map((e) => [e.id, e]));
  const out = [];
  const seen = new Set();
  const walking = new Set();
  const visit = (id, from) => {
    if (seen.has(id)) return;
    const e = byId.get(id);
    if (!e) throw new Error('そんなエンジンは無い: ' + id + (from ? ' (' + from + ' が頼っている)' : '') + '。ある物: ' + all.map((x) => x.id).join(', '));
    if (walking.has(id)) throw new Error('エンジンの頼り合いがぐるぐる回っている: ' + id);
    walking.add(id);
    for (const n of e.meta.needs) visit(n, id);
    walking.delete(id);
    seen.add(id);
    out.push(e);
  };
  [...ids].sort().forEach((id) => visit(id));
  return out;
}

/* ------------------------------------------------------------ アプリの中の写し */

function appDir(root, appId) {
  const dir = path.join(root || A.ROOT, appId);
  if (!ID_RE.test(appId || '') || !fs.existsSync(path.join(dir, 'app.config.js'))) throw new Error('そんなアプリは無い: ' + appId);
  return dir;
}

/** アプリに入っているエンジン { id, meta } の一覧 */
function installed(dir) {
  const base = path.join(dir, 'engines');
  if (!fs.existsSync(base)) return [];
  return fs.readdirSync(base).sort()
    .filter((n) => fs.existsSync(path.join(base, n, 'engine.json')))
    .map((n) => ({ id: n, meta: JSON.parse(fs.readFileSync(path.join(base, n, 'engine.json'), 'utf8')) }));
}

function copyEngine(eng, dir) {
  const dst = path.join(dir, 'engines', eng.id);
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(dst, { recursive: true });
  for (const f of eng.meta.files.concat('engine.json')) {
    const to = path.join(dst, f);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(eng.dir, f), to);
  }
}

/** index.html の「エンジン」の印の間を、入っているエンジンの <script> で書き直す */
function writeScripts(html, tags) {
  const block = tags.length ? BEGIN + '\n' + tags.join('\n') + '\n' + END + '\n' : '';
  if (BLOCK_RE.test(html)) return html.replace(BLOCK_RE, () => block);
  if (!block) return html;
  // アプリの JS (core.js / app.js) より前。殻 (shell.js・pwa.js) より後
  const at = html.search(/<script[^>]*\bsrc=["']\.?\/?(?:core|app|game|app\.module)\.js["'][^>]*>/i);
  if (at >= 0) return html.slice(0, at) + block + html.slice(at);
  const end = html.search(/<\/body>/i);
  if (end >= 0) return html.slice(0, end) + block + html.slice(end);
  throw new Error('index.html に </body> が無い');
}

function relink(root, dir) {
  const have = installed(dir);
  // 並べるのは入っている物だけ。頼り先 (needs) はアプリが持っている版の engine.json で見る
  const known = have.map((h) => ({ id: h.id, dir: null, meta: Object.assign({ needs: [] }, h.meta) }));
  const list = order(known, have.map((h) => h.id));
  const tags = [];
  for (const e of list) {
    const meta = have.find((h) => h.id === e.id).meta; // 書くのはアプリが持っている版の load
    for (const f of meta.load) tags.push('<script src="./engines/' + e.id + '/' + f + '"></script>');
  }
  const ix = path.join(dir, 'index.html');
  fs.writeFileSync(ix, writeScripts(fs.readFileSync(ix, 'utf8'), tags));
  return list.map((e) => e.id);
}

/** エンジンを入れる (頼っているエンジンも一緒に)。入れた物の並びを返す */
function add(root, appId, ids) {
  const base = root || A.ROOT;
  const dir = appDir(base, appId);
  if (!ids || !ids.length) throw new Error('入れるエンジンの名前を渡す');
  const list = order(listEngines(base), ids);
  for (const e of list) copyEngine(e, dir);
  return { added: list.map((e) => e.id), loaded: relink(base, dir) };
}

/** 原本の今の版に入れ替える。ids を省くと入っている物ぜんぶ */
function update(root, appId, ids) {
  const base = root || A.ROOT;
  const dir = appDir(base, appId);
  const want = ids && ids.length ? ids : installed(dir).map((h) => h.id);
  return add(base, appId, want);
}

/** エンジンを外す。ほかの入っているエンジンが頼っていれば止める */
function remove(root, appId, ids) {
  const base = root || A.ROOT;
  const dir = appDir(base, appId);
  const have = installed(dir);
  for (const id of ids) {
    if (!have.some((h) => h.id === id)) throw new Error(appId + ' に ' + id + ' は入っていない');
    const user = have.find((h) => !ids.includes(h.id) && (h.meta.needs || []).includes(id));
    if (user) throw new Error(user.id + ' が ' + id + ' に頼っているので外せない');
  }
  for (const id of ids) fs.rmSync(path.join(dir, 'engines', id), { recursive: true, force: true });
  if (!installed(dir).length) fs.rmSync(path.join(dir, 'engines'), { recursive: true, force: true });
  return { removed: ids, loaded: relink(base, dir) };
}

function sameFile(a, b) {
  try { return fs.readFileSync(a).equals(fs.readFileSync(b)); } catch (e) { return false; }
}

/** アプリの写しと原本を比べる。[{ app, id, have, now, same }] */
function check(root, appIds) {
  const base = root || A.ROOT;
  const all = listEngines(base);
  const apps = appIds && appIds.length ? appIds.map((id) => ({ id, dir: appDir(base, id) })) : A.listApps(base);
  const out = [];
  for (const a of apps) {
    for (const h of installed(a.dir)) {
      const e = all.find((x) => x.id === h.id);
      const same = !!e && e.meta.files.concat('engine.json').every((f) => sameFile(path.join(e.dir, f), path.join(a.dir, 'engines', h.id, f)));
      out.push({ app: a.id, id: h.id, have: h.meta.version, now: e ? e.meta.version : null, same });
    }
  }
  return out;
}

/** build-site.js が使う: アプリの中のエンジンの写しに、足りないファイルが無いか */
function problemsIn(dir, files) {
  const problems = [];
  for (const f of files) {
    const m = /^engines\/([^/]+)\/engine\.json$/.exec(f);
    if (!m) continue;
    let meta;
    try { meta = readMeta(path.join(dir, 'engines', m[1]), m[1]); } catch (e) { problems.push(e.message); continue; }
    for (const g of meta.files) if (!files.includes('engines/' + m[1] + '/' + g)) problems.push('エンジン ' + m[1] + ' の ' + g + ' が無い (node tools/engines.js update で入れ直す)');
    for (const n of meta.needs) if (!files.includes('engines/' + n + '/engine.json')) problems.push('エンジン ' + m[1] + ' が頼っている ' + n + ' が入っていない');
  }
  return problems;
}

/** build-site.js が使う: エンジンが「オフライン用に先に取っておかない」とした物 (正規表現の文字) */
function skipsIn(dir, files) {
  const out = [];
  for (const f of files) {
    const m = /^engines\/([^/]+)\/engine\.json$/.exec(f);
    if (!m) continue;
    try {
      const meta = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      for (const s of meta.skip || []) out.push('^engines/' + m[1] + '/' + s);
    } catch (e) { /* problemsIn で落とす */ }
  }
  return out;
}

if (require.main === module) {
  const [cmd, appId, ...ids] = process.argv.slice(2);
  try {
    if (!cmd || cmd === 'list') {
      for (const e of listEngines()) {
        console.log(`${e.id.padEnd(10)} ${e.meta.name} (${e.meta.version})  window.${e.meta.globals.join(', window.')}`);
        console.log(`${''.padEnd(10)} ${e.meta.about}`);
      }
    } else if (cmd === 'add' || cmd === 'update') {
      const r = (cmd === 'add' ? add : update)(A.ROOT, appId, ids);
      console.log(`${appId}/ に入れた: ${r.added.join(', ')}  (読み込む順: ${r.loaded.join(' → ')})`);
    } else if (cmd === 'remove') {
      const r = remove(A.ROOT, appId, ids);
      console.log(`${appId}/ から外した: ${r.removed.join(', ')}`);
    } else if (cmd === 'check') {
      const rows = check(A.ROOT, [appId, ...ids].filter(Boolean));
      if (!rows.length) console.log('エンジンを入れているアプリは無い');
      for (const r of rows) {
        console.log(`${r.same ? '  ' : '\x1b[33m!\x1b[0m '}${r.app}/ ${r.id} ${r.have}` +
          (r.same ? ' (原本と同じ)' : r.now ? ` → 原本は ${r.now}。入れ替えるなら node tools/engines.js update ${r.app} ${r.id}` : ' (原本が無い)'));
      }
    } else {
      throw new Error('知らない言いつけ: ' + cmd);
    }
  } catch (e) {
    console.error(e.message);
    console.error('使い方: node tools/engines.js [list | add <アプリ> <エンジン…> | update <アプリ> [エンジン…] | remove <アプリ> <エンジン…> | check [アプリ…]]');
    process.exit(2);
  }
}

module.exports = { listEngines, readMeta, order, add, update, remove, check, installed, writeScripts, problemsIn, skipsIn, BEGIN, END };
