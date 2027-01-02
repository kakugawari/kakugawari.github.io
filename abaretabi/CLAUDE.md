# おすべり侍 あばれ旅 (abaretabi)

公開先: https://kakugawari.github.io/abaretabi/

置き場ぜんたいの作り方と落とし穴は、いちばん上の CLAUDE.md。ここにはこのアプリのことだけ書く。

## 何のアプリか

おすべり侍が、町・山道・お城の 3 つの面で鬼や忍びとたたかい、悪代官・大てんぐ・鬼しょうぐんを倒して
「ひでんのタレ」をとりかえす、横に進むアクション (WebGL2。ライブラリなし)。むずかしさは やさしい・ふつう・むずかしい。

- もとはアーティファクト「おすべり侍 あばれ旅」 https://claude.ai/artifact/QifmQfiD9dqrEHn7Ke9hC3
  (版 1798864075-5311、sha256 35563327…。遊び方・強さ・絵・音は変えていない)
- 絵も音もコードで作る。字体だけ fonts/ に入れてある (Yuji Boku・Dela Gothic One・M PLUS Rounded 1c の、使う字だけを抜き出した物。OFL.txt は消さない)
- **画面の字を変えたら `npm test`。** 入れていない字があると fonts.test.js が落ちる
- 記録は `Shell.createStore` の `kakugawari:abaretabi` の `data.app` (`lv` むずかしさ・`sound` 音・`best` むずかしさごとの最高点)。
  アーティファクトの記録 (`neon-yokocho`) は住所が違うので引き継げない
- 遊んでいる途中は残らない (閉じると はじめから)。もとと同じ
- 版の番号は「ひとやすみ」のいちばん下
- `window.__app` (= `window.neon`) は ui-check 用。`still = true` で時計を止め、`step(コマ数)`・`render()` で自分で進める (CI は 3D を描くのが遅い)

## アーティファクトを取り込み直すとき

取り込むと `index.html`・`styles.css`・`app.js` が置きかわり、下の「変えた所」も消える。かならず次の順で。

1. `node tools/import-artifact.js <アーティファクトの HTML> abaretabi`
2. `python3 abaretabi/.tools/port.py abaretabi` (アプリだけの直しを全部当てる。目印が合わなければ何も書かずに止まる)
3. `npm test` → `node tools/browser-check.js abaretabi`

アプリだけの直しは app.js などに直接書かず、port.py に足す。

## アイコン

ゲームの中の侍を、ゲームと同じ絵の仕組みで大きく描いたもの (アニメ調 3D)。2027-01-02 に見本 3 つ (きめ顔・名場面・大将戦) から「1でマージして」と決まった (きめ顔)。icon.svg は無い。

## 決めごと

- 2027-01-02: 「おすべり侍あばれ旅をアプリにして」でここへ。フォルダ名 abaretabi、ホーム画面の名前「あばれ旅」はこちらで決めた
- 2027-01-02: アーティファクトから変えた所
  - 根っこを 100vh + relative (落とし穴の表)。Safari のタブだけ 100dvh。地の色は いちばん下の色、theme-color はタイトルの空の色
  - 体力・点・止める印・れんぞく・知らせの字・題字を、時計の下へ下げた。絵は画面の上のはしまで描く
  - 字体を中に入れた (もとは Google Fonts から読んでいて、電波がないと別の字になった)
  - 指を離した合図が届かなくても、次にふれたときスティックとボタンが直る
  - こわれた記録でも開ける。コマの間隔が負にならない
