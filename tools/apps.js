/*
 * apps.js — この置き場にあるアプリの一覧と、フォルダ名の決まり。
 *
 * アプリ = いちばん上の階にあって、app.config.js を持つフォルダ。
 * フォルダ名 = app.config.js の id = 公開先 (https://kakugawari.github.io/<フォルダ名>/) = 記録の置き場の名前。
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const TAKEN = JSON.parse(fs.readFileSync(path.join(__dirname, 'taken-names.json'), 'utf8'));
const ID_RE = /^[a-z0-9][a-z0-9_-]*$/;

/** app.config.js (self.APP = {...} を書くだけのファイル) を読む */
function readConfig(text) {
  const self = {};
  new Function('self', text)(self);
  return self.APP;
}

/** そのフォルダ名を新しいアプリに使えるか。使えなければ理由を返す */
function nameProblem(id) {
  if (!ID_RE.test(id || '')) return '名前は英小文字・数字・- と _ だけにする (' + id + ')';
  if (TAKEN.reserved.includes(id)) return id + ' は置き場の道具が使う名前なので使えない';
  if (TAKEN.repos.includes(id)) return id + ' は kakugawari に同じ名前のリポジトリがあり、公開先がぶつかる';
  return null;
}

/** この置き場のアプリを全部 { id, dir, config } で返す (名前の順) */
function listApps(root) {
  const base = root || ROOT;
  const out = [];
  for (const name of fs.readdirSync(base).sort()) {
    if (name.startsWith('.') || name.startsWith('_') || TAKEN.reserved.includes(name)) continue;
    const dir = path.join(base, name);
    if (!fs.statSync(dir).isDirectory()) continue;
    const cfg = path.join(dir, 'app.config.js');
    if (!fs.existsSync(cfg)) continue;
    let config = null;
    try { config = readConfig(fs.readFileSync(cfg, 'utf8')); } catch (e) { config = null; }
    out.push({ id: name, dir: dir, config: config });
  }
  return out;
}

/** 一覧ページ用の中身 */
function appsJson(root) {
  return listApps(root).filter((a) => a.config && !a.config.hidden).map((a) => {
    let short = a.config.name;
    let color = null;
    try {
      const man = JSON.parse(fs.readFileSync(path.join(a.dir, 'manifest.json'), 'utf8'));
      short = man.short_name || short;
      color = man.theme_color || null;
    } catch (e) { /* manifest が無くても一覧には出す */ }
    return { id: a.id, name: a.config.name, short: short, color: color, path: './' + a.id + '/' };
  });
}

module.exports = { ROOT, TAKEN, ID_RE, readConfig, nameProblem, listApps, appsJson };
