# ゆけ！まるっこ大合戦 (marukko)

公開先: https://kakugawari.github.io/marukko/

置き場ぜんたいの作り方と落とし穴は、いちばん上の CLAUDE.md。ここにはこのアプリのことだけ書く。

## 何のアプリか

こどもむけの 横向きの 城攻めバトル。お金をためて まるっこたちを出撃させ、てきの城をこわす。
チャットで作ったアーティファクト「まるっこ大合戦」(タイトル画面は「ゆけ！まるっこ大合戦」、
https://claude.ai/artifact/YH3hxJhRzf3rTRMCPdv6pJ) を取り込んだもの。

- にほんへん (那覇・鹿児島・福岡…) のステージを順にクリアする
- 下のボタン: たたかう / へんせい / パワーUP / ガチャ。XP で強くし、こんぺいとう (ピンクの玉) でガチャ
- たたかいは おさいふ (お金のたまり方を上げる)、ほうだい、出撃ボタン 10わく

## 決めごと

- 2026-12-13: 最初は 同じ題名の別のアーティファクト (https://claude.ai/artifact/9UEnfZ1Rvjy1N1dAuSoVjF、
  へんせい・まるだまガチャ・せかい2の版) を入れたが、使う人が「アーティファクトにある この版にしてほしい」と言ったので、
  このアーティファクトに差し替えた。前の版はチャット側の /mnt/project-files/marukko-gassen/index.html に残っている
- 名前・キャラ・絵・音は全部オリジナル。実在のゲームの物を まねしない
- 記録は殻の Shell.createStore (kakugawari:marukko) の data.app.yuke。
  前の版が data.app.save に書いた記録は読まない (形が違う)。アーティファクトで遊ぶときは localStorage (marukko-v1)
- 絵は全部 Canvas で描いている (画像ファイルなし)。音は Web Audio
- テストから中身をのぞく入口は window.__app (store と mk)。mk はアーティファクトの window.MK と同じもの
