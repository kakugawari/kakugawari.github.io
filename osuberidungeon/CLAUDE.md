# おすべりダンジョン (osuberidungeon)

公開先: https://kakugawari.github.io/osuberidungeon/

置き場ぜんたいの作り方と落とし穴は、いちばん上の CLAUDE.md。ここにはこのアプリのことだけ書く。

## 何のアプリか

おすべり侍が主人公の、ふしぎなダンジョン型ローグライク RPG。和風のドット絵。
小さな村 (みせ・かじやの合成・そうこ) で準備して、毎回形の変わるダンジョンにもぐる。倒れると持ち物をなくす。
画面の下に十字 9 こ (ななめ・まつ つき)・こうげき・もちもの。

- もとはアーティファクト「おすべりダンジョン」 https://claude.ai/artifact/VBsqtEhSPTuy6HEbcUHahD
  (2026-12-19 13:29 JST の版 1797654551-96ab をそのまま取り込んだ)
- 絵も音もコードで描いて鳴らす。文字は Google Fonts の DotGothic16 (つながらないときはふつうの等幅の字になる)
- 記録は `Shell.createStore` の `kakugawari:osuberidungeon` の `data.app` に、もとの鍵の名前
  (`onidan_s1` 村の記録・`onidan_g1` もぐっている途中・`onidan_snd` 音) のまま文字で持つ。
  app.js の `LS` が localStorage の代わり。もとと同じく 1 回ずつその場で書き (殻の pwa.js の書き切りが
  閉じぎわの save() より先に走るため)、書く前に今の中身を読み直す (古い控えで上書きしない)。
  アーティファクトの記録は住所が違うので引き継げない
- 版の番号はタイトル画面のいちばん下
- `window.__app` (ui-check 用。store・G・P・S・act など)

## 決めごと

- 2026-12-19: 「おすべりジャンプが終わったら、おすべりダンジョンもアプリにして」でここへ
- 2026-12-19: 根っこ (html, body) を 100vh + relative、#app・#title・#ov は absolute (もとは 100dvh と position:fixed。落とし穴の表)
- 2026-12-19: 1 コマ目の時間が負のとき 0 にする
