# つようら王 おためし (tsuyoura-test)

公開先: https://kakugawari.github.io/tsuyoura-test/

置き場ぜんたいの作り方と落とし穴は、いちばん上の CLAUDE.md。ここにはこのページのことだけ書く。

## 何のページか

将棋エンジン「つようら王11micro」が iPhone でちゃんと動くかを試すページ。完成したアプリではない。
見るのは 3 つ: 「はやさを測る」の 1 秒に読んだ局面の数、1 手 3 秒で最後まで指して止まらないか、本体の熱さ。
結果を見て、VS水匠 (kakugawari/onishogi) に「相手をえらぶ」として入れるか、水匠と入れ替えるかを使う人が決める。

## 決めごと

- 2026-12-29: 使う人がチャットで作った tsuyoura-test.zip を、中身を変えずに置いた。
  足したのは殻の名札 (app.config.js・manifest.json・shell.js・pwa.js・sw.js・アイコン) と、
  index.html の `<head>` でそれを読む行だけ (コメントで囲んである)
- **`SOURCE.txt` と `engine/` の中のライセンス 2 つ・`yaneuraou-changes.patch` は消さない・公開から外さない。**
  エンジンは GPLv3、評価関数は MIT で、いっしょに配るのが条件
- `engine/` の中は手で直さない。作り直すときは SOURCE.txt の手順で作り、変更点のファイルも新しくする
- お試しなので、一覧ページには出さない (`hidden: true`)。アイコンは殻の見本のまま
- エンジンは 1 スレッドで動くので、COOP/COEP の設定は要らない
