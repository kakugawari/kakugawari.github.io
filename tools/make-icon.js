/*
 * make-icon.js — アプリの icon.svg から、ホーム画面用の PNG を作る。
 * ★ これはドット絵など SVG で描くアイコン用。ふつうのアプリは tools/icon3d/ の 3D で作る (icon3d/README.md)。
 *
 *   node tools/make-icon.js <フォルダ名>
 *     → <フォルダ名>/apple-touch-icon.png (180) ・ icon-192.png ・ icon-512.png
 *   node tools/make-icon.js <フォルダ名> 名前.png:大きさ …   → 名前と大きさを指定して作る
 *
 * iOS は apple-touch-icon に SVG を使えない (CLAUDE.md の落とし穴)。
 * 角は iOS が丸めるので、PNG は角を丸めず四角いまま塗りつぶす (透けた角は黒く出る)。
 * icon.svg を描き替えたら、これをもう一度流す。要 playwright。
 */
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const [folder, ...specs] = process.argv.slice(2);
  if (!folder) { console.error('使い方: node tools/make-icon.js <フォルダ名> [名前.png:大きさ …]'); process.exit(2); }
  const dir = path.resolve(__dirname, '..', folder);
  if (fs.existsSync(path.join(__dirname, 'icon3d', 'scenes', folder + '.py'))) {
    console.error(`${folder} のアイコンは 3D で作っている。python3 tools/icon3d/make.py ${folder} を使う`);
    process.exit(2);
  }
  const { chromium } = require('playwright');
  const svg = fs.readFileSync(path.join(dir, 'icon.svg'), 'utf8')
    .replace(/(<rect\b[^>]*?)\s+rx="[^"]*"/, '$1');   // いちばん外の地だけ角を四角に
  const jobs = specs.map((a) => { const [name, size] = a.split(':'); return { name, size: Number(size) || 180 }; });
  if (!jobs.length) jobs.push({ name: 'apple-touch-icon.png', size: 180 }, { name: 'icon-192.png', size: 192 }, { name: 'icon-512.png', size: 512 });
  const browser = await chromium.launch();
  for (const { name, size } of jobs) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await page.setContent(`<html><body style="margin:0">${svg.replace('<svg ', `<svg style="width:${size}px;height:${size}px;display:block" `)}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(dir, name);
    await page.screenshot({ path: out, omitBackground: false });
    await page.close();
    console.log(`書いた: ${folder}/${name} (${size}x${size}, ${fs.statSync(out).size} バイト)`);
  }
  await browser.close();
})();
