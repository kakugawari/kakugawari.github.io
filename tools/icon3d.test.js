/* 3D でアイコンを作ったアプリ: PNG の大きさと、消した icon.svg を読みにいかないことを見る */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const scenes = fs.readdirSync(path.join(__dirname, 'icon3d', 'scenes')).filter((f) => f.endsWith('.py'));
const SIZES = { 'apple-touch-icon.png': 180, 'icon-192.png': 192, 'icon-512.png': 512 };

for (const scene of scenes) {
  const app = scene.replace(/\.py$/, '');
  const dir = path.join(ROOT, app);
  test(`${app}: 3D のアイコンが入っている`, () => {
    for (const [name, size] of Object.entries(SIZES)) {
      const png = fs.readFileSync(path.join(dir, name));
      assert.strictEqual(png.toString('ascii', 1, 4), 'PNG', name);
      assert.deepStrictEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size], name);
    }
    assert.ok(!fs.existsSync(path.join(dir, 'icon.svg')), '古い icon.svg が残っていない');
    assert.doesNotMatch(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), /icon\.svg/);
  });
}
