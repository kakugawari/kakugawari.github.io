/*
 * suisho.js — 水匠5 (やねうら王 wasm) に「この局面で指しそうな手」を聞く。window.Brain
 *
 * - エンジンの JS はこのフォルダに、62MB の本体 (wasm) は VS水匠 (/onishogi/) の物を借りる。
 *   VS水匠 で水匠と指したことのある端末なら、取ってある控えをそのまま使うので、もう一度は取りにいかない
 * - 水匠は SharedArrayBuffer が要る。sw.js がしるし (COOP/COEP) を付ける。使えない所では内蔵AI (note-worker.js) に代わる
 * - 点 (評価値) は並べかえにだけ使い、画面には出さない (負けた日でも開きやすくするため)
 */
(function () {
  'use strict';
  var WASM = '/onishogi/yaneuraou.halfkp.wasm', K = window.ShogiKit;
  var B = { state: 'off', onstate: function () {} }, mod = null, waits = [], multi = [], q = Promise.resolve(), token = 0, busy = false;
  function set(s) { B.state = s; B.onstate(s); }

  /* ---------- ワーカー (内蔵AI・つなぐ計算) ---------- */
  var wk = {}, wid = 0;
  function work(name, msg) {
    var o = wk[name];
    if (o && o.res) { o.w.terminate(); o.res(null); o = null; } // 前の頼みごとは打ち切る
    if (!o) { o = wk[name] = { w: new Worker('./note-worker.js') }; }
    msg.id = ++wid;
    return new Promise(function (res) {
      o.res = res;
      o.w.onmessage = function (e) { if (e.data.id === msg.id) { o.res = null; res(e.data.r); } };
      o.w.onerror = function () { o.res = null; wk[name] = null; res(null); };
      o.w.postMessage(msg);
    });
  }
  B.connect = function (a, b, opt) { return work('connect', { op: 'connect', a: a, b: b, opt: opt }); };

  /* ---------- 水匠 ---------- */
  B.can = function () { return !!window.crossOriginIsolated && typeof SharedArrayBuffer !== 'undefined' && typeof WebAssembly === 'object'; };
  B.stored = function () { return window.caches ? caches.match(WASM).then(function (r) { return !!r; }, function () { return false; }) : Promise.resolve(false); };
  function send(c) { mod.postMessage(c); }
  function wait(tok) { return new Promise(function (res) { waits.push({ tok: tok, res: res }); }); }
  function line(l) {
    if (l.indexOf('id name ') === 0) B.id = l.slice(8);
    if (l.indexOf('info ') === 0) {
      var m = / multipv (\d+)/.exec(l), s = / score (cp|mate) ([-+]?\d+)/.exec(l), p = / pv (\S+)/.exec(l);
      if (s && p && !/bound/.test(l)) multi[(m ? +m[1] : 1) - 1] = { u: p[1], v: s[1] === 'cp' ? +s[2] : (s[2][0] === '-' ? -30000 : 30000) };
    }
    for (var i = 0; i < waits.length; i++) if (l.indexOf(waits[i].tok) === 0) { waits.splice(i, 1)[0].res(l); break; }
  }
  var loading = null;
  B.load = function () {
    if (loading) return loading;
    if (!B.can()) { set('none'); return Promise.resolve(false); }
    set('loading');
    loading = new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error('timeout')); }, 240000), sc = document.createElement('script');
      sc.src = './yaneuraou.halfkp.js'; sc.onerror = function () { rej(new Error('no file')); };
      sc.onload = function () {
        window.YaneuraOu_HalfKP({ locateFile: function (p) { return /\.wasm$/.test(p) ? WASM : p; }, onAbort: rej }).then(function (m) {
          mod = m; m.addMessageListener(line); var w = wait('usiok'); send('usi'); return w;
        }).then(function () {
          ['Threads value ' + Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1)), 'USI_Hash value 32', 'NetworkDelay value 0', 'NetworkDelay2 value 0'].forEach(function (o) { send('setoption name ' + o); });
          var w = wait('readyok'); send('isready'); return w;
        }).then(function () { clearTimeout(t); res(true); }, rej);
      };
      document.head.appendChild(sc);
    }).then(function () { set('on'); return true; }, function (e) { console.warn('水匠を読み込めない', e); mod = null; set('fail'); return false; });
    return loading;
  };
  // 指しそうな手を点つきで返す。あとから別の頼みが来たら null。only: この手の中だけで
  B.list = function (sfen, only, ms) {
    var my = ++token;
    if (B.state !== 'on') return work('list', { op: 'list', sfen: sfen, only: only, ms: ms || 400 }).then(function (r) { return my === token ? r : null; });
    if (busy) send('stop');
    var p = q.then(function () {
      if (my !== token) return null;
      multi = []; busy = true;
      send('setoption name MultiPV value ' + (only ? Math.min(only.length, 12) : 12));
      send('position sfen ' + sfen);
      var w = wait('bestmove'); send('go movetime ' + (ms || 500) + (only ? ' searchmoves ' + only.join(' ') : ''));
      return w.then(function () { busy = false; return my === token ? multi.filter(Boolean) : null; });
    });
    q = p.catch(function () { busy = false; }); return p;
  };
  // つなぎ方が何通りもあるとき、いちばん自然な (大きな損が無い) 順番を水匠に選んでもらう
  B.choose = function (sfen, lines) {
    if (B.state !== 'on' || lines.length < 2 || lines[0].length > 12) return Promise.resolve(lines[0]);
    var my = ++token, best = lines[0], bl = 1e9, c;
    if (busy) send('stop');
    function one(us) {
      var loss = 0, prev = null, x = Promise.resolve();
      for (var i = 0; i <= us.length; i++) (function (i) {
        x = x.then(function () {
          if (my !== token) return; multi = []; send('setoption name MultiPV value 1');
          send('position sfen ' + sfen + (i ? ' moves ' + us.slice(0, i).join(' ') : '')); var w = wait('bestmove'); send('go movetime 50'); busy = true;
          return w.then(function () { busy = false; var v = multi[0] ? multi[0].v : 0; if (prev !== null) loss += Math.min(3000, Math.max(0, prev + v)); prev = v; });
        });
      })(i);
      return x.then(function () { if (loss < bl) { bl = loss; best = us; } });
    }
    var p = q.then(function () { c = Promise.resolve(); lines.slice(0, 4).forEach(function (us) { c = c.then(function () { return one(us); }); }); return c.then(function () { return best; }); }); q = p.catch(function () { busy = false; }); return p;
  };
  window.Brain = B;
})();
