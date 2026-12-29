/*
 * app.config.js — このアプリの名札。新しいアプリでは `node new-app.js` がここを書き換える。
 * sw.js (オフライン) と pwa.js (画面) の両方がこれを読む。
 *
 *   id     英小文字の名前。記録の置き場 (kakugawari:<id>) とキャッシュの名前に使う。
 *          kakugawari のアプリは全部 同じ住所なので、ほかのアプリと かぶらない名前にする
 *   name   画面に出す名前
 *   build  版の番号。公開のときに Actions が コミットの番号に書き換える (手で上げなくてよい)
 *   skip   オフライン用に先に取っておかない大きなファイル (正規表現)。開いたときに取っておく
 */
self.APP = {
  id: 'tsuyoura-test',
  name: 'つようら王 おためし',
  build: '__BUILD__',
  skip: ['^engine/.*\\.(bin|wasm)$'],   // エンジンの大きなファイル (約 5.8MB)
  hidden: true   // お試しなので、アプリの一覧には出さない
};
