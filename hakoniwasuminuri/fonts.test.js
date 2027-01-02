// 入れてある字 (fonts/chars.txt) に、画面で使う字が全部あるか。足りないと、そこだけ別の字体で出る。
// 足りないときは python3 hakoniwasuminuri/.tools/fonts.py hakoniwasuminuri で作り直す
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
test('はこにわ すみぬり合戦: 画面で使う字が、入れてある字体に全部ある', () => {
  const have = new Set(read('fonts/chars.txt'));
  const used = (read('index.html') + read('app.js')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/ .*$/gm, '');
  const miss = [...new Set(used)].filter((ch) => ch.trim() && !have.has(ch));
  assert.deepEqual(miss, []);
});
