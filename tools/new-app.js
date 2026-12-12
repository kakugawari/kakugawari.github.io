/*
 * new-app.js — 新しいアプリのフォルダを作る。殻 (shell/) を写して、名前を付け替える。
 *
 *   node tools/new-app.js <フォルダ名> <名前> [短い名前] [色]
 *   例: node tools/new-app.js kakizome 書き初め かきぞめ #1b1b1b
 *
 *   フォルダ名  英小文字。公開先 https://kakugawari.github.io/<フォルダ名>/ と、記録の置き場の名前になる。
 *              kakugawari の既存リポジトリと同じ名前は使えない (tools/taken-names.json)
 *   名前        画面・ホーム画面に出す名前
 *   短い名前    ホーム画面のアイコンの下に出る名前 (長いと切れる。6 字くらいまで)
 *   色          画面のいちばん上の色 (#から始まる 6 けた)
 *
 * 作ったら: <フォルダ名>/icon.svg を描き替えて
 *   node tools/make-icon.js <フォルダ名>
 */
const fs = require('node:fs');
const path = require('node:path');
const A = require('./apps.js');

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    const s = path.join(src, name);
    const d = path.join(dst, name);
    if (fs.statSync(s).isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

/** フォルダの中の名札・manifest・title・色を付け替える */
function rename(dir, opts) {
  const { id, name } = opts;
  const short = opts.short || name;
  const color = opts.color;
  if (!A.ID_RE.test(id || '')) throw new Error('フォルダ名は英小文字・数字・- と _ だけにする (' + id + ')');
  if (!name) throw new Error('名前を渡す');
  if (color && !/^#[0-9a-f]{6}$/i.test(color)) throw new Error('色は #から始まる 6 けたにする (' + color + ')');
  const p = (f) => path.join(dir, f);
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  const cfg = fs.readFileSync(p('app.config.js'), 'utf8')
    .replace(/(\bid:\s*')[^']*(')/, (m, a, b) => a + esc(id) + b)
    .replace(/(\bname:\s*')[^']*(')/, (m, a, b) => a + esc(name) + b);
  fs.writeFileSync(p('app.config.js'), cfg);

  const man = JSON.parse(fs.readFileSync(p('manifest.json'), 'utf8'));
  man.name = name;
  man.short_name = short;
  if (color) { man.theme_color = color; man.background_color = color; }
  fs.writeFileSync(p('manifest.json'), JSON.stringify(man, null, 2) + '\n');

  let ix = fs.readFileSync(p('index.html'), 'utf8');
  ix = ix.replace(/<title>[^<]*<\/title>/, () => '<title>' + html(name) + '</title>');
  if (color) ix = ix.replace(/(<meta name="theme-color" content=")[^"]*(")/, (m, a, b) => a + color + b);
  ix = ix.replace(/(<h1 class="title">)[^<]*(<\/h1>)/, (m, a, b) => a + html(name) + b);
  fs.writeFileSync(p('index.html'), ix);
  return { id, name, short, color };
}

/** 新しいアプリのフォルダを作る */
function create(root, opts) {
  const problem = A.nameProblem(opts.id);
  if (problem) throw new Error(problem);
  const dir = path.join(root, opts.id);
  if (fs.existsSync(dir)) throw new Error(opts.id + '/ はもうある');
  copyDir(path.join(root, 'shell'), dir);
  const r = rename(dir, opts);
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'),
    '# ' + opts.name + ' (' + opts.id + ')\n\n' +
    '公開先: https://kakugawari.github.io/' + opts.id + '/\n\n' +
    '置き場ぜんたいの作り方と落とし穴は、いちばん上の CLAUDE.md。ここにはこのアプリのことだけ書く。\n\n' +
    '## 何のアプリか\n\n(書く)\n\n## 決めごと\n\n(使う人と決めたことを、決めた日といっしょに書く)\n');
  return Object.assign(r, { dir });
}

if (require.main === module) {
  const [id, name, short, color] = process.argv.slice(2);
  try {
    const r = create(A.ROOT, { id, name, short, color });
    console.log(`作った: ${id}/ (${r.name}${r.color ? '、色 ' + r.color : ''})`);
    console.log(`公開先: https://kakugawari.github.io/${id}/`);
    console.log(`つぎ: ${id}/icon.svg を描き替えて  node tools/make-icon.js ${id}`);
  } catch (e) {
    console.error('使い方: node tools/new-app.js <フォルダ名> <名前> [短い名前] [色]\n  ' + e.message);
    process.exit(2);
  }
}

module.exports = { create, rename };
