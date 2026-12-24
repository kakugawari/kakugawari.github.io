"""
make.py — scenes/<フォルダ名>.py の 3D の場面を描いて、アプリのアイコンにする。

  python3 -m pip install bpy pillow        (はじめの 1 回。Python の版は bpy が合うもの)
  python3 tools/icon3d/make.py <フォルダ名> --preview 見本.png   案を見る (アプリは変えない)
  python3 tools/icon3d/make.py <フォルダ名>                     アプリに入れる

アプリに入れると:
  <フォルダ名>/apple-touch-icon.png (180) ・ icon-192.png ・ icon-512.png を書く
  index.html の <link rel="icon"> を icon-192.png に向けて、使わなくなった icon.svg を消す
"""
import argparse
import importlib
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SIZES = {'apple-touch-icon.png': 180, 'icon-192.png': 192, 'icon-512.png': 512}


def preview_sheet(master, out):
    """大きい絵と、ホーム画面の大きさ (角丸) を並べる"""
    from PIL import Image, ImageDraw

    def rounded(size):
        im = master.resize((size, size), Image.LANCZOS)
        m = Image.new('L', (size * 4, size * 4), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), radius=int(size * 4 * .2237), fill=255)
        return im, m.resize((size, size), Image.LANCZOS)

    sheet = Image.new('RGB', (800, 540), '#2a3356')
    for size, pos in ((480, (30, 30)), (180, (565, 180))):
        im, m = rounded(size)
        sheet.paste(im, pos, m)
    sheet.save(out)


def install(master, app_dir):
    from PIL import Image

    for name, size in SIZES.items():
        master.resize((size, size), Image.LANCZOS).save(os.path.join(app_dir, name), optimize=True)
        print(f'書いた: {os.path.basename(app_dir)}/{name}')
    html_path = os.path.join(app_dir, 'index.html')
    with open(html_path, encoding='utf-8') as f:
        html = f.read()
    html = re.sub(r'<link rel="icon" href="\./icon\.svg" type="image/svg\+xml">',
                  '<link rel="icon" href="./icon-192.png" type="image/png">', html)
    with open(html_path, 'w', encoding='utf-8') as f:
        f.write(html)
    svg = os.path.join(app_dir, 'icon.svg')
    if os.path.exists(svg):
        os.remove(svg)


def main():
    ap = argparse.ArgumentParser(description='3D の場面からアプリのアイコンを作る')
    ap.add_argument('app')
    ap.add_argument('--preview', metavar='PNG', help='アプリは変えず、見本の画像だけ書く')
    ap.add_argument('--samples', type=int, default=128, help='少ないほど速くて粗い (下描きは 24)')
    args = ap.parse_args()

    if not os.path.exists(os.path.join(HERE, 'scenes', args.app + '.py')):
        sys.exit(f'tools/icon3d/scenes/{args.app}.py が無い。README.md を読んで場面を書く')
    app_dir = os.path.join(ROOT, args.app)
    if not args.preview and not os.path.exists(os.path.join(app_dir, 'index.html')):
        sys.exit(f'{args.app}/index.html が無い')

    sys.path[:0] = [HERE, os.path.join(HERE, 'scenes')]
    import kit
    from PIL import Image

    sys.dont_write_bytecode = True
    kit.reset()
    importlib.import_module(args.app).build()
    with tempfile.TemporaryDirectory() as tmp:
        path = os.path.join(tmp, 'master.png')
        kit.render(path, size=1024, samples=args.samples)
        master = Image.open(path).convert('RGB')
    if args.preview:
        preview_sheet(master, args.preview)
        print('見本を書いた: ' + args.preview)
    else:
        install(master, app_dir)


if __name__ == '__main__':
    sys.dont_write_bytecode = True
    main()
