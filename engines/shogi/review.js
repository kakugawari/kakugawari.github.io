/* review.js — 感想戦 (棋譜を1手ずつエンジンで調べて、評価値と形勢が動いた手を出す) */
var ShogiReview = (function (K) {
  "use strict";
  var S = K.core;
  var MATE_CP = 30000; // 詰みは ±30000 から手数を引いた値で表す

  // "info depth 12 ... score cp 61 ... pv 2g2f 8c8d" を読む
  function parseInfo(line) {
    if (line.indexOf("info ") !== 0 || line.indexOf(" score ") < 0) return null;
    var t = line.split(/\s+/), o = { depth: 0, pv: [] };
    for (var i = 1; i < t.length; i++) {
      var k = t[i];
      if (k === "depth") o.depth = +t[++i];
      else if (k === "seldepth") o.seldepth = +t[++i];
      else if (k === "nodes") o.nodes = +t[++i];
      else if (k === "nps") o.nps = +t[++i];
      else if (k === "time") o.time = +t[++i];
      else if (k === "multipv") o.multipv = +t[++i];
      else if (k === "score") {
        var kind = t[++i], v = t[++i];
        if (kind === "cp") o.cp = +v;
        else if (kind === "mate") { // "+" / "-" だけのこともある
          var n = v === "+" || v === "+0" ? 1 : v === "-" || v === "-0" ? -1 : +v;
          o.mate = n; o.cp = n > 0 ? MATE_CP - n : -MATE_CP - n;
        }
        if (t[i + 1] === "lowerbound" || t[i + 1] === "upperbound") o.bound = t[++i];
      } else if (k === "pv") { o.pv = t.slice(i + 1); break; }
      else if (k === "string") break;
    }
    return o.cp === undefined ? null : o;
  }

  // 手番から見た値を先手から見た値に
  var toSente = function (cp, side) { return side === 0 ? cp : -cp; };
  // 評価値 → 勝ちやすさ (0..1)。600 で割るのは、評価値 600 でおよそ 73% という目安
  var winrate = function (cp) { return 1 / (1 + Math.exp(-cp / 600)); };

  // 1 局面の調べた結果をまとめる。lines はその局面で出た info 行、best は bestmove の手
  function summarize(infos, best, side) {
    var last = null, exact = null;
    for (var i = 0; i < infos.length; i++) { var x = infos[i]; if (!x.multipv || x.multipv === 1) { last = x; if (!x.bound) exact = x; } }
    var use = exact && last && exact.depth >= last.depth - 1 ? exact : last;
    if (!use) return { side: side, best: best, cp: null };
    var pv = use.pv.length ? use.pv : best ? [best] : [];
    if (best && best !== "resign" && best !== "win" && pv[0] !== best) pv = [best];
    return { side: side, best: best, cp: toSente(use.cp, side), mate: use.mate ? (side === 0 ? use.mate : -use.mate) : 0,
      depth: use.depth, nodes: use.nodes || 0, pv: pv };
  }

  // 局面が終わっている (指せる手がない) ときの値
  function terminal(side) { return { side: side, best: "resign", cp: toSente(-MATE_CP, side), mate: side === 0 ? -1 : 1, depth: 0, pv: [], done: true }; }

  // 手 i (1 始まり、局面 i-1 → i) で、指した側から見て勝ちやすさがどれだけ下がったか
  // R: 局面ごとの結果の並び (R[0] がはじめの局面)。mover: 手を指した側
  function swings(R, movers, opt) {
    opt = opt || {};
    var bad = opt.bad || 0.2, dub = opt.dubious || 0.1, out = [];
    for (var i = 1; i < R.length; i++) {
      var a = R[i - 1], b = R[i];
      if (!a || !b || a.cp == null || b.cp == null) continue;
      var sg = movers[i - 1] === 0 ? 1 : -1;
      var before = winrate(sg * a.cp), after = winrate(sg * b.cp), loss = before - after;
      if (loss >= dub) out.push({ ply: i, loss: loss, before: before, after: after, level: loss >= bad ? "bad" : "dubious" });
    }
    return out;
  }

  // USI の手の並びを日本語に (局面は呼ぶ前にセットしておく。戻すのは呼んだ側)
  function pvJp(pv, prevTo, max) {
    var out = [], prev = prevTo;
    for (var i = 0; i < pv.length && i < (max || 12); i++) {
      var m = K.usiToMove(pv[i]);
      if (!m || !K.isLegal(m)) break;
      out.push(K.toJp(m, prev)); prev = K.mTo(m); S.play(m);
    }
    return out;
  }

  // 評価値を見せる字
  function cpText(r) {
    if (!r || r.cp == null) return "";
    if (r.mate) return (r.mate > 0 ? "▲" : "△") + (Math.abs(r.mate) <= 1 && r.done ? "の勝ち" : "の詰みあり (" + Math.abs(r.mate) + "手)");
    return (r.cp > 0 ? "+" : "") + r.cp;
  }
  function judge(cp) {
    if (cp == null) return "";
    var a = Math.abs(cp), who = cp > 0 ? "先手" : "後手";
    if (a < 150) return "互角";
    if (a < 500) return who + "やや有利";
    if (a < 1200) return who + "有利";
    if (a < 3000) return who + "優勢";
    return who + "勝勢";
  }

  // エンジンに送るコマンド。positions: ["position startpos moves ..."] など
  function commands(positions, opt) {
    var c = ["usi", "setoption name Threads value 1", "setoption name USI_Hash value " + (opt.hash || 64),
      "setoption name USI_OwnBook value false", "setoption name BookFile value no_book",
      "setoption name NetworkDelay value 0", "setoption name NetworkDelay2 value 0",
      "setoption name MinimumThinkingTime value 100", "setoption name ConsiderationMode value true",
      "setoption name MaxMovesToDraw value 0", "isready", "usinewgame"];
    for (var i = 0; i < positions.length; i++) { c.push(positions[i]); c.push("go movetime " + opt.ms); }
    return c;
  }

  // エンジンの出す行を局面ごとに区切って受けとる
  function collector(onPos) {
    var infos = [], idx = 0;
    return function (line) {
      if (line.indexOf("info ") === 0) { var x = parseInfo(line); if (x) infos.push(x); }
      else if (line.indexOf("bestmove ") === 0) { var b = line.split(/\s+/)[1]; onPos(idx++, infos, b); infos = []; }
    };
  }

  return { parseInfo: parseInfo, summarize: summarize, terminal: terminal, swings: swings, winrate: winrate, toSente: toSente,
    pvJp: pvJp, cpText: cpText, judge: judge, commands: commands, collector: collector, MATE_CP: MATE_CP };
})(typeof ShogiKit !== "undefined" ? ShogiKit : require("./kit.js"));
if (typeof module !== "undefined") module.exports = ShogiReview;
