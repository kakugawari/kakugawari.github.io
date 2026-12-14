/*
 * changed-apps.js — 変わったアプリのフォルダ名を出す。ブラウザのテストを、変わったアプリだけで流すため。
 *
 *   node tools/changed-apps.js <比べる相手のコミット>     例: origin/main  HEAD^1
 *
 * 殻 (shell/)・道具 (tools/)・Actions・package.json が変わったときは、全部のアプリを出す
 * (みんなが使う所なので)。比べられないときも全部を出す (取りこぼすより、余分に試す方がよい)。
 *
 * 共通エンジンの原本 (engines/) が変わったときは、先頭に engines を足す。
 * browser-check.js は engines という名前で engines/check.html (エンジンの確かめ) を流す。
 * アプリはエンジンの写しを持つので、原本が変わってもアプリは変わらない (アプリは試し直さない)。
 */
const { execFileSync } = require('node:child_process');
const A = require('./apps.js');

function changedApps(files, apps) {
  const ids = apps.map((a) => a.id);
  if (files === null || files.some((f) => /^(shell|tools|\.github)\//.test(f) || f === 'package.json')) return ids;
  const hit = new Set();
  for (const f of files) {
    const top = f.split('/')[0];
    if (ids.includes(top)) hit.add(top);
  }
  return ids.filter((id) => hit.has(id));
}

function enginesChanged(files) {
  return files === null || files.some((f) => /^(engines|tools|\.github)\//.test(f) || f === 'package.json');
}

if (require.main === module) {
  const base = process.argv[2];
  let files = null;
  if (base) {
    try {
      files = execFileSync('git', ['diff', '--name-only', base, 'HEAD'], { cwd: A.ROOT, encoding: 'utf8' })
        .split('\n').filter(Boolean);
    } catch (e) { files = null; }
  }
  const out = changedApps(files, A.listApps());
  if (enginesChanged(files)) out.unshift('engines');
  process.stdout.write(out.join(' ') + '\n');
}

module.exports = { changedApps, enginesChanged };
