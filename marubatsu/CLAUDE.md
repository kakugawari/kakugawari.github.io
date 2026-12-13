# まるばつIQ (marubatsu)

公開先: https://kakugawari.github.io/marubatsu/

置き場ぜんたいの作り方と落とし穴は、いちばん上の CLAUDE.md。ここにはこのアプリのことだけ書く。

## 何のアプリか

豆知識の問題に ○ か × でこたえるクイズ。1回 20 問 (★1 6問・★2 7問・★3 7問)、1問 12 秒。
正解の点 (★の数) の割合とはやさから「あそびのIQ」(55〜150) を出し、世界の上位何% かと釣り鐘型のグラフで見せる。
和紙のような生成りの地に、朱の ○ と藍の ×。明るい画面と暗い画面の両方がある。

## もとの作り

アーティファクト「まるばつIQ」(https://claude.ai/artifact/BhGCTxCnnd2AcGeKAh4X6j、1 枚の HTML) を
tools/import-artifact.js で分けたもの。2026-12-14 につばささんの「まるばつIQをアプリにして」で入れた。

- 問題 145 問 (★1 46・★2 54・★3 45)、出題の選び方、IQ の計算、称号は `core.js` (window.Core)。テストは `core.test.js`
- 画面と音 (Web Audio の短い音) は `app.js`。アーティファクトの中身をほぼそのまま使っている
- 問題を足すときは core.js の Q に [レベル, こたえ(1=○ 0=×), 問題文, 解説] で足す。テストが形と重なりを見る

## 決めごと

- 記録は殻の置き場 `kakugawari:marubatsu` の data.app (best・plays・seen・sound)。
  アーティファクトでは localStorage (marubatsuIQ-v1) だった。住所が違うので中身は引き継がない
- 出たことのある問題 (seen) を覚えて、まだ出ていない問題から出す。そのレベルで足りなくなったら、そのレベルぶんだけ忘れる
- ホーム画面から開いたとき下に帯が出ないよう、根っこは `html, body { height: 100vh; position: relative }`、
  html にも地の色。画面の高さは dvh ではなく vh で決める (そらスケッチで踏んだ落とし穴)
- タイトルのいちばん下に版の番号 (PWA.build) を小さく出している
- アイコンの PNG は icon.svg と同じ絵。この時の作業場所には playwright のブラウザが無く、PNG は Pillow で描いた
  (「IQ」の字は DejaVu Sans Bold)。icon.svg を描き替えたら node tools/make-icon.js marubatsu で作り直す
