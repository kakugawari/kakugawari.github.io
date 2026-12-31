/* note-worker.js — 時間のかかる計算を、画面とは別の糸で (画面が止まらないように)
 *   connect: 2 つの局面のあいだの手順をさがす (core.js)
 *   list:    水匠が使えないとき、指せる手を全部ならべて内蔵AI で点を付ける */
importScripts('./engines/shogi/core.js', './engines/shogi/kit.js', './core.js');
onmessage = function (e) {
  var d = e.data, r;
  if (d.op === 'connect') r = Note.connect(d.a, d.b, d.opt);
  else {
    ShogiKit.setPos(d.sfen); r = [];
    var L = ShogiKit.legal().filter(function (m) { return !d.only || d.only.indexOf(ShogiKit.toUsi(m)) >= 0; }), each = Math.max(3, d.ms / Math.max(1, L.length));
    L.forEach(function (m) { var u = ShogiKit.toUsi(m); Shogi.play(m); var t = Shogi.think(each); Shogi.undo(); r.push({ u: u, v: -t.score }); });
    r.sort(function (a, b) { return b.v - a.v; });
  }
  postMessage({ id: d.id, r: r });
};
