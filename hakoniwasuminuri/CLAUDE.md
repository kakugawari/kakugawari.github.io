# はこにわ すみぬり合戦 (hakoniwasuminuri)

公開先: https://kakugawari.github.io/hakoniwasuminuri/

置き場ぜんたいの作り方と落とし穴は、いちばん上の CLAUDE.md。ここにはこのアプリのことだけ書く。

## 何のアプリか

机の上のおぼんにのった小さなジオラマで、おもちゃのおすべり侍が墨をぬり広げる 60 秒の陣取り (3D・WebGL2)。相手は朱のにんじゃ。
「すみぬり合戦」(`suminuri/`) の見た目だけをミニチュアにした物で、遊び・点・カメラは同じ。**`suminuri/` はそのまま残す。**

- もとはアーティファクト「はこにわ すみぬり合戦」 https://claude.ai/artifact/2iSv3FbhWt2msrpmp99W7F
  (版 1798883839-0bb6、sha256 36098940…。遊び方・強さ・絵は変えていない)
- 広場は 3 つ (丘の庭・円窓・雨の庭)。はじめは雨の庭。試合ごとに次へ進む
- 絵も音もコードで作る。字体だけ fonts/ に入れてある (Yuji Boku と Zen Maru Gothic の、使う字だけ。OFL.txt は消さない)。
  **画面の字を変えたら `npm test`。** 足りないと fonts.test.js が落ちるので `.tools/fonts.py` で作り直す
- 記録は `Shell.createStore` の `kakugawari:hakoniwasuminuri` の `data.app`
  (`fluid` 墨のにじみ・`look` 向きの速さ・`snd` 音・`st` 次の広場・`v` 広場が増えた合図)。
  アーティファクトの記録 (`kakugawari:suminuri-mini`) は住所が違うので引き継げない
- 版の番号は「とめる」のいちばん下

## フォルダ名のわけ (変えるときに気をつけること)

`suminuri-…` や `hakoniwa-…` で始まる名前にしない。`suminuri/`・`hakoniwa/` の sw.js は、新しい版になると
`kakugawari-suminuri-`・`kakugawari-hakoniwa-` で始まるキャッシュを消すので、このアプリのオフライン用の控えまで消えてしまう。

## アーティファクトを取り込み直すとき

取り込むと `index.html`・`styles.css`・`app.js` が置きかわり、下の「変えた所」も消える。かならず次の順で。

1. `node tools/import-artifact.js <アーティファクトの HTML> hakoniwasuminuri`
2. `python3 hakoniwasuminuri/.tools/port.py hakoniwasuminuri` (アプリだけの直しを全部当てる。目印が合わなければ何も書かずに止まる)
3. `npm test` → `node tools/browser-check.js hakoniwasuminuri`

アプリだけの直しは app.js などに直接書かず、port.py に足す。

## 確かめ方

`?test` を付けると勝手に時間が進まない。`window.__app.run(コマ数, 間引き)` で進め、`draw(秒)` で描く。`?dye=256` で墨の絵を粗くする。

## アイコン

ゲームの人形の部品 (app.js の `BODY`) をそのまま使い、おぼんの上で円をひと筆でかいているところを `.tools/icon/` で描く
(`node scene.js > s.txt` → `gcc -O3 -march=native -ffast-math -fopenmp rt.c -o rt -lm` → `./rt 1536 110 s.bin < s.txt` → `python3 tone.py s.bin icon.png 1536`)。icon.svg は無い。
見本は 3 つ (1 ミニチュア写真ふう・2 ドット絵・3 アニメ風)。いまは仮に 1。

## 決めごと

- 2027-01-02: 「すみぬり合戦も見た目をミニチュアに変えたバージョンを作ってほしい」
- 2027-01-02: 「はこにわすみぬりアプリにして」でここへ。フォルダ名とホーム画面の短い名前「はこすみぬり」はこちらで決めた
- 2027-01-02: アーティファクトから変えた所
  - 字体を中に入れた (電波が無くても同じ字)。時計と下の棒のよはくを `--sa`・`--sb` に。Safari のタブだけ 100dvh (下のボタンが帯の下にかくれる)
  - 操作説明が、時計にかからない高さになるようにした
  - 指を離した合図が届かないと、左の丸がきかないまま・ボタンが押しっぱなしになるのを直した (次にふれたとき直る)
  - 「とめる」の間、雨の音だけ鳴りつづけるのを直した
  - こわれた記録でも開ける。「とめる」の下に版の番号
- 描く重さは、もとの「すみぬり合戦」の 1.5〜1.7 倍 (同じ大きさ・同じ広場を CPU で描いて 3 回ずつ交互に測った中央値)。
  遊んでいる最中に 48fps を下回ると、自動で絵を少し粗くする (もとと同じ仕組み)。iPhone ではまだ見ていない
