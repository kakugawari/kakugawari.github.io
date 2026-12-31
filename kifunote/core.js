/*
 * core.js — 棋譜ノートの計算 (DOM を触らない。画面・ワーカー・node のどれでも動く)
 *
 * 1 局は「つながった手順のかたまり (part)」の並び。となり合う part のあいだは「思い出せない所 (…)」。
 *   part = { start: はじめの局面 SFEN, any: 手番が分からない場面か, moves: [{u: USI, k: 仮の手か, s: 気に入った手か}] }
 * こうしておくと、途中が抜けていても・最後の盤だけでも、そのまま 1 局として残せる。
 *
 * connect(): 2 つの局面のあいだを、決まりどおりの手だけでつなぐ順番をさがす (順番を気にせず並べた場面 → 手順)
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./engines/shogi/kit.js'));
  else root.Note = factory(root.ShogiKit);
})(typeof self !== 'undefined' ? self : this, function (K) {
  'use strict';
  var S = K.core;
  function at(i) { return S.SQ(Math.floor(i / 9), i % 9); }
  function base(t) { return t > 8 ? t - 8 : t; }
  function part(sfen, any) { return { start: sfen, any: !!any, moves: [] }; }
  function newGame(me, date) { return { id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), date: date, me: me, opp: '', result: '', fin: false, photo: false, parts: [part(K.START)] }; }

  /** part の i 手目のあとの局面を S に出す。最後の手の行き先を返す (「同」のため) */
  function go(pt, i) {
    S.setSfen(pt.start); var last = -1;
    for (var k = 0; k < i; k++) { var m = K.usiToMove(pt.moves[k].u); last = K.mTo(m); S.play(m); }
    return last;
  }
  function sfenAt(pt, i) { go(pt, i); return K.toSfen(1); }
  function snapOf(sfen) { S.setSfen(sfen); return K.snap(); }
  function same(A, B) {
    for (var i = 0; i < 81; i++) if (A.b[i] !== B.b[i]) return false;
    for (var c = 0; c < 2; c++) for (var t = 1; t < 8; t++) if (A.h[c][t] !== B.h[c][t]) return false;
    return true;
  }
  function names(pt) {
    var out = [], prev = -1; S.setSfen(pt.start);
    pt.moves.forEach(function (x) { var m = K.usiToMove(x.u); out.push(K.toJp(m, prev)); prev = K.mTo(m); S.play(m); });
    return out;
  }

  /* ---------- 直す ---------- */
  // p 番目のうしろの part と局面が同じになっていたら、1 つにつなぐ
  function merge(g, p) {
    var a = g.parts[p], b = g.parts[p + 1]; if (!a || !b) return false;
    var A = snapOf(sfenAt(a, a.moves.length)), B = snapOf(b.start);
    if (!same(A, B)) return false;
    if (b.moves.length && A.side !== B.side) return false;
    a.moves = a.moves.concat(b.moves); g.parts.splice(p + 1, 1); return true;
  }
  function legalAll(sfen, mvs) {
    S.setSfen(sfen);
    for (var i = 0; i < mvs.length; i++) { var m = K.usiToMove(mvs[i].u); if (!K.isLegal(m)) return false; S.play(m); }
    return true;
  }
  // うしろの手 (tail) は捨てない。つながらなければ、もとの局面から始まる別の part として残す (あいだは「…」)
  function splice(g, p, head, tail, tailStart) {
    var a = g.parts[p]; a.moves = head;
    if (!tail.length) { merge(g, p); return false; }
    if (legalAll(sfenAt(a, head.length), tail)) { a.moves = head.concat(tail); merge(g, p); return false; }
    var b = part(tailStart); b.moves = tail; g.parts.splice(p + 1, 0, b); merge(g, p); return true;
  }
  function add(g, p, u) { g.parts[p].moves.push({ u: u }); return merge(g, p); }
  function replace(g, p, k, u) { var a = g.parts[p], ts = sfenAt(a, k + 1), mv = a.moves; return splice(g, p, mv.slice(0, k).concat([{ u: u }]), mv.slice(k + 1), ts); }
  function insert(g, p, k, u) { var a = g.parts[p], ts = sfenAt(a, k), mv = a.moves; return splice(g, p, mv.slice(0, k).concat([{ u: u }]), mv.slice(k), ts); }
  function remove(g, p, k) { var a = g.parts[p], ts = sfenAt(a, k + 1), mv = a.moves; return splice(g, p, mv.slice(0, k), mv.slice(k + 1), ts); }
  function count(g) {
    var n = 0, kari = 0, star = 0, scenes = 0;
    g.parts.forEach(function (x, i) { x.moves.forEach(function (m) { if (m.k) kari++; else n++; if (m.s) star++; }); if (i) scenes++; });
    return { moves: n, kari: kari, star: star, scenes: scenes };
  }

  /* ---------- 場面づくり (手番も順番も気にせず動かす) ---------- */
  // from: 盤の番号 0〜80 か {c, t} (持ち駒)。to: 盤の番号か {hand: c}
  function arrange(E, from, to) {
    var F = { b: E.b.slice(), h: [E.h[0].slice(), E.h[1].slice()], side: E.side }, p;
    if (typeof from === 'number') { p = F.b[from]; if (!p) return null; F.b[from] = 0; }
    else { if (!F.h[from.c][from.t]) return null; F.h[from.c][from.t]--; p = from.t + (from.c ? 16 : 0); }
    if (typeof to === 'object') { if ((p & 15) === 8) return null; F.h[to.hand][base(p & 15)]++; return F; }
    var q = F.b[to], c = p > 16 ? 1 : 0;
    if (q) { if ((q > 16 ? 1 : 0) === c || (q & 15) === 8) return null; F.h[c][base(q & 15)]++; }
    F.b[to] = p; return F;
  }
  function turnOver(E, i) {
    var p = E.b[i]; if (!p) return null; var t = p & 15; if (t === 5 || t === 8) return null;
    var F = { b: E.b.slice(), h: [E.h[0].slice(), E.h[1].slice()], side: E.side }; F.b[i] = t > 8 ? p - 8 : p + 8; return F;
  }

  /* ---------- つなぐ ---------- */
  // 盤に何も無いとして、駒 t (先手) が from → to へ行くのに何手か。成りも数える。[t][成ったか*81+from][成ったか*81+to]
  var DIST = [];
  function dist(t) {
    if (DIST[t]) return DIST[t];
    var W = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0]];
    var st = { 1: [[-1, 0]], 2: [], 3: [[-2, -1], [-2, 1]], 4: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 1]], 5: W, 6: [], 7: [], 8: W.concat([[1, -1], [1, 1]]) }[t];
    var sl = { 2: [[-1, 0]], 6: [[-1, -1], [-1, 1], [1, -1], [1, 1]], 7: [[-1, 0], [1, 0], [0, -1], [0, 1]] }[t] || [];
    var pst = t === 6 ? [[-1, 0], [1, 0], [0, -1], [0, 1]] : t === 7 ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : W, psl = t >= 6 && t < 8 ? sl : [];
    var can = t !== 5 && t !== 8, D = [];
    for (var s0 = 0; s0 < 162; s0++) {
      var d = new Uint8Array(162).fill(99), q = [s0]; d[s0] = 0;
      for (var h = 0; h < q.length; h++) {
        var s = q[h], pro = s >= 81, i = s % 81, r = Math.floor(i / 9), c = i % 9;
        var step = function (r2, c2) {
          var j = r2 * 9 + c2;
          if (pro) { if (d[81 + j] === 99) { d[81 + j] = d[s] + 1; q.push(81 + j); } return; }
          if (d[j] === 99) { d[j] = d[s] + 1; q.push(j); }
          if (can && (r2 < 3 || r < 3) && d[81 + j] === 99) { d[81 + j] = d[s] + 1; q.push(81 + j); }
        };
        (pro ? pst : st).forEach(function (a) { var r2 = r + a[0], c2 = c + a[1]; if (r2 >= 0 && r2 < 9 && c2 >= 0 && c2 < 9) step(r2, c2); });
        (pro ? psl : sl).forEach(function (a) { for (var r2 = r + a[0], c2 = c + a[1]; r2 >= 0 && r2 < 9 && c2 >= 0 && c2 < 9; r2 += a[0], c2 += a[1]) step(r2, c2); });
      }
      D.push(d);
    }
    return (DIST[t] = D);
  }
  // いまの局面 (b, h) から場面 T にするのに、[先手, 後手] があと何手いるかの見積もり
  function need(b, h, T) {
    var n = [0, 0, 0], extra = [[], []];
    for (var c = 0; c < 2; c++) {
      var src = [[], [], [], [], [], [], [], [], []], dst = [[], [], [], [], [], [], [], [], []];
      for (var i = 0; i < 81; i++) {
        var p = b[i], q = T.b[i]; if (p === q) continue;
        if (p && (p > 16 ? 1 : 0) === c) src[base(p & 15)].push((c ? 80 - i : i) + ((p & 15) > 8 ? 81 : 0));
        if (q && (q > 16 ? 1 : 0) === c) dst[base(q & 15)].push((c ? 80 - i : i) + ((q & 15) > 8 ? 81 : 0));
      }
      for (var t = 1; t <= 8; t++) {
        var s = src[t], e = dst[t], D = s.length && e.length ? dist(t) : null;
        while (s.length && e.length) { // 近い組から決める
          var bx = 0, by = 0, bd = 200;
          for (var x = 0; x < s.length; x++) for (var y = 0; y < e.length; y++) { var v = D[s[x]][e[y]]; if (v < bd) { bd = v; bx = x; by = y; } }
          if (bd >= 99) break;
          n[c] += bd; n[2] += bd * bd; s.splice(bx, 1); e.splice(by, 1);
        }
        e.forEach(function (z) { n[c] += z >= 81 ? 2 : 1; }); // 打つ (成駒なら、打ってから成る)
        s.forEach(function (z) { extra[c].push(c ? 80 - z % 81 : z % 81); });
      }
    }
    // 盤から消える駒は、相手がそこへ行って取る。行き先が重なっていれば手数は増えない
    for (var c2 = 0; c2 < 2; c2++) extra[c2].forEach(function (i) { var q = T.b[i]; if (!(q && (q > 16 ? 1 : 0) !== c2)) n[c2 ^ 1]++; });
    return n;
  }
  // 代わりばんこに指して、手番の側が a 手・相手が b 手 指し終わるまでの手数
  function plies(a, b) { return a || b ? Math.max(2 * a - 1, 2 * b) : 0; }

  /**
   * 局面 A (SFEN) から場面 B (SFEN。手番は見ない) までの手順をさがす。
   * opt: {any: A の手番も分からない, hint: 動かした順の行き先 [0〜80], ms, max: 何手まで, k: 何通りまで}
   * → {ok, lines: [[USI…]…], side: A の手番} か {ok: false, why: 'far' | 'turn' | 'none', lack: [先手, 後手], need}
   */
  function connect(aSfen, bSfen, opt) {
    opt = opt || {};
    var A = snapOf(aSfen), T = snapOf(bSfen), hint = {}, t0 = Date.now(), ms = opt.ms || 5000, max = opt.max || 34;
    (opt.hint || []).forEach(function (to, i) { if (hint[to] === undefined) hint[to] = i; });
    if (same(A, T)) return { ok: true, lines: [[]], side: A.side };
    var n = need(A.b, A.h, T), sides = opt.any ? [0, 1] : [A.side];
    sides.sort(function (x, y) { return plies(n[x], n[x ^ 1]) - plies(n[y], n[y ^ 1]); });
    if (plies(n[sides[0]], n[sides[0] ^ 1]) > max) return { ok: false, why: 'far', need: n, lack: [0, 0] };
    var best = null;
    // はじめは狭く速く、だめなら広げてさがす
    [140, 700, 2500].some(function (W) { return sides.some(function (s) { return Date.now() - t0 < ms && (best = beam(A, T, s, n, hint, t0 + ms, opt.k || 4, W)); }); });
    if (best) return best;
    var d = n[0] - n[1], lack = [0, 0]; if (d > 1) lack[1] = d - 1; else if (d < -1) lack[0] = -d - 1;
    return { ok: false, why: Math.abs(d) > 1 ? 'turn' : 'none', need: n, lack: lack };
  }
  function beam(A, T, side, n0, hint, until, k, W) {
    var start = K.fromSnap({ b: A.b, h: A.h, side: side });
    var est = plies(n0[side], n0[side ^ 1]), lim = est + 2, level = [{ m: [], c: 0 }], seen = {}, sols = [], SQI = [], Tk = 0;
    for (var i = 0; i < 81; i++) SQI.push(at(i));
    var idx = {}; SQI.forEach(function (s, i) { idx[s] = i; });
    for (var d = 0; d < lim && level.length; d++) {
      var next = [];
      for (var q = 0; q < level.length; q++) {
        if ((q & 7) === 0 && Date.now() > until) return sols.length ? { ok: true, lines: sols, side: side } : null;
        var N = level[q]; S.setSfen(start); for (var j = 0; j < N.m.length; j++) S.play(N.m[j]);
        var L = S.legalMoves(true), me = S.side;
        for (var a = 0; a < L.length; a++) {
          var m = L[a], to = idx[K.mTo(m)], fr = K.mDrop(m) ? -1 : idx[K.mFrom(m)], cap = S.board[K.mTo(m)];
          // もう場面どおりの所にいる駒は、取る手でなければ動かさない
          if (fr >= 0 && !cap && S.board[K.mFrom(m)] === T.b[fr]) continue;
          S.play(m); var h = S.hash();
          if (!seen[h]) {
            var b = []; for (var z = 0; z < 81; z++) b.push(S.board[SQI[z]]);
            var n = need(b, S.hand, T), f = d + 1 + plies(n[me ^ 1], n[me]);
            if (f <= lim) {
              seen[h] = 1;
              var o = hint[to] === undefined || S.board[K.mTo(m)] !== T.b[to] ? 20 : hint[to];
              var nd = { m: N.m.concat([m]), f: f, c: N.c + Math.abs(o - d) * 0.02, sum: n[0] + n[1], far: n[2] };
              if (!nd.sum && same({ b: b, h: S.hand }, T)) sols.push(nd.m.map(function (x) { return x; }));
              else next.push(nd);
            }
          }
          S.undo();
        }
      }
      if (sols.length) break;
      // 半分は「動かした順」に近い物、半分は「遠くへ行く駒 (玉など) を先に動かした」物を残す (先に囲うと玉の通り道がふさがる)
      next.sort(function (x, y) { return x.f - y.f || x.sum + x.c - y.sum - y.c; });
      level = next.slice(0, W / 2);
      var rest = next.slice(W / 2).sort(function (x, y) { return x.f - y.f || x.far - y.far || x.c - y.c; });
      level = level.concat(rest.slice(0, W / 2));
    }
    if (!sols.length) return null;
    return { ok: true, side: side, lines: sols.slice(0, k).map(function (ms) { return ms.map(K.toUsi); }) };
  }

  /* ---------- 「これだった？」の並べかえ ---------- */
  // list: 水匠 (または内蔵AI) の [{u, v: 手番の側から見た点}]。この先の場面 (T) が分かっていれば、そこへ近づく手を上にする
  function rank(sfen, list, T, prevTo) {
    if (!list.length) return [];
    var E = snapOf(sfen), me = E.side, top = Math.max.apply(null, list.map(function (x) { return x.v; })), n0 = T ? need(E.b, E.h, T) : null;
    return list.map(function (x) {
      var m = K.usiToMove(x.u), sc = Math.max(-6, (x.v - top) / 150);
      if (prevTo >= 0 && K.mTo(m) === prevTo) sc += 1.5; // 取り返す手は指していることが多い
      if (T) { S.play(m); var F = K.snap(), n = need(F.b, F.h, T); S.undo(); sc += (n0[me] - n[me]) * 3 + (n0[me ^ 1] - n[me ^ 1]); }
      return { u: x.u, sc: sc };
    }).sort(function (a, b) { return b.sc - a.sc; });
  }

  return { newGame: newGame, part: part, go: go, sfenAt: sfenAt, snapOf: snapOf, same: same, names: names, merge: merge, add: add, replace: replace,
    insert: insert, remove: remove, count: count, arrange: arrange, turnOver: turnOver, need: need, connect: connect, rank: rank, at: at, base: base };
});
