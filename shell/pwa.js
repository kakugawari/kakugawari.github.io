/*
 * pwa.js — 画面がわの殻。どのアプリでも index.html の最初の方で読む (app.config.js と shell.js のあと)。
 * ★ アプリごとに書き換えない。
 *
 * - サービスワーカー (sw.js) を登録して、オフラインで開けるようにする
 * - 版の番号を <html data-build="…"> に入れる。設定画面などに出しておくと、
 *   「直したのに変わらない」と言われたとき、どの版が届いているか すぐ分かる (CLAUDE.md の落とし穴)
 * - 画面を閉じる・裏に回すときに、記録を書き切る (Shell.createStore の save() は少し待ってから書くため)
 */
(function () {
  'use strict';
  var APP = window.APP || { id: 'app', build: 'dev' };
  var stores = [];

  document.documentElement.dataset.build = APP.build === '__BUILD__' ? 'dev' : APP.build;

  // Shell.createStore で作った置き場を覚えておき、閉じるときに書き切る
  if (window.Shell && window.Shell.createStore) {
    var make = window.Shell.createStore;
    window.Shell.createStore = function (opts) {
      var s = make(opts);
      stores.push(s);
      return s;
    };
  }
  function flushAll() { stores.forEach(function (s) { try { s.flush(); } catch (e) {} }); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flushAll(); });
  window.addEventListener('pagehide', flushAll);

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  window.PWA = {
    build: document.documentElement.dataset.build,
    flush: flushAll
  };
})();
