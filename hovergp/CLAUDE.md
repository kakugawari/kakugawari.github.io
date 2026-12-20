# ホバーGP (hovergp)

公開先: https://kakugawari.github.io/hovergp/

置き場ぜんたいの作り方と落とし穴は、いちばん上の CLAUDE.md。ここにはこのアプリのことだけ書く。

## 何のアプリか

近未来のホバーマシンで走る、レトロ風の擬似 3D レースゲーム (使う人の呼び名は「ホバーグランプリ」)。
スーファミ時代の床の見せ方で、5 台のライバルと 3 周を競う。左のパッドでハンドル (アクセルは自動)、
ブースト・ブレーキのボタン。エネルギー制で、壁に当たると減り、ピンクのレーンで回復する。
コース 5 つ (夜の街・夕やけの海・森・雪・うちゅう)、マシン 4 台 (バランス・スピード・グリップ・タフ)。

- もとはアーティファクト「ホバーGP」 https://claude.ai/artifact/V7NqNma5p5Fmc21bWy3oz6
  (2026-12-20 11:58 UTC の版 1797767885-4c38、sha256 6b0db3ff… をそのまま取り込んだ)
- 絵も音もコードで描いて鳴らす (タイトルのロゴだけ index.html に WebP で埋め込み)。
  文字は Google Fonts の DotGothic16 (つながらないときはふつうの字になる)
- 記録は `Shell.createStore` の `kakugawari:hovergp` の `data.app` に、もとの鍵の名前
  (`hovergp_machine` えらんだマシン・`hovergp_sound` 音・`hovergp_best2` コースごとのベスト) のまま文字で持つ。
  app.js の `LS` が localStorage の代わり (1 回ずつその場で書き、書く前に今の中身を読み直す)。
  アーティファクトの記録は住所が違うので引き継げない
- アイコンは、ゲームの中の絵 (タイトルのロゴの WebP と、マシン選びのスプライトのバランス号) を組み合わせた PNG。
  作った手順は /mnt/project-files/hovergp-icon/make-icon.py (Pillow)。icon.svg は icon-192.png を包んだだけなので、
  `tools/make-icon.js` で作り直すとぼやける。描き替えるときは PNG を直接作る
- 版の番号はタイトル画面のいちばん下
- `window.__app` (ui-check 用。store・LS・state・mSel・player・course・raceT)

## 決めごと

- 2026-12-20: 「ホバーグランプリをアプリにして」でここへ
- 2026-12-20: 根っこ (html, body) を 100vh + relative、全画面の物 (#game・#hud・#ctl・.screen など) は absolute
  (もとは height:100% と position:fixed。落とし穴の表)
- 2026-12-20: 画面の縦横の比は innerHeight ではなく根っこの大きさで決める。0 のときは組み直さない
- 2026-12-20: 1 コマ目の時間が負のとき 0 にする
- 2026-12-20: 「アイコンが低クオリティすぎるので、画面内の画像使って作り直して」で、ロゴとマシンの絵のアイコンに替えた
