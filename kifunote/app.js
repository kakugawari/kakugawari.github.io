/* app.js — 棋譜ノートの画面と操作。計算は core.js (Note)、手の候補は suisho.js (Brain) */
(function () {
  'use strict';
  var K = window.ShogiKit, N = window.Note, B = window.Brain, S = K.core, Sk = window.Senkei;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var store = window.Shell.createStore({ app: APP.id, defaults: { settings: { me: 0 }, app: { games: [] } } }), D = store.data.app;
  var g = null, cur = { p: 0, i: 0 }, sel = null, undo = [], fix = -1, ED = null, cand = null, candId = 0, more = 0, nameMemo = {};
  var GL = ['', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '杏', '圭', '全', '', '馬', '龍'];

  /* ---------- 写真 (大きいので localStorage ではなく IndexedDB) ---------- */
  var mem = {}, dbp = new Promise(function (res) { try { var r = indexedDB.open('kakugawari-kifunote', 1); r.onupgradeneeded = function () { r.result.createObjectStore('photo'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; } catch (e) { res(null); } });
  function photo(op, id, v) {
    if (op === 'put') mem[id] = v; if (op === 'delete') delete mem[id];
    return dbp.then(function (db) { return new Promise(function (res) {
      if (!db) return res(mem[id]);
      try { var o = db.transaction('photo', op === 'get' ? 'readonly' : 'readwrite').objectStore('photo'), r = op === 'put' ? o.put(v, id) : o[op](id); r.onsuccess = function () { res(op === 'get' ? r.result || mem[id] : 1); }; r.onerror = function () { res(mem[id]); }; } catch (e) { res(mem[id]); }
    }); });
  }

  /* ---------- 札とお知らせ ---------- */
  function sheet(html, on) { $('sheet').innerHTML = html; $('sheet').scrollTop = 0; $('veil').hidden = false; $('sheet').onclick = function (e) { var b = e.target.closest('[data-a]'); if (b) on(b.dataset.a, b); }; }
  function close() { $('veil').hidden = true; $('sheet').innerHTML = ''; }
  $('veil').addEventListener('click', function (e) { if (e.target === $('veil') && !$('sheet').querySelector('[data-keep]')) close(); });
  var tt; function toast(s) { $('toast').textContent = s; $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { $('toast').classList.remove('show'); }, 2600); }
  function opt(a, t, s, c) { return '<button type="button" class="opt ' + (c || '') + '" data-a="' + a + '">' + t + (s ? '<small>' + s + '</small>' : '') + '</button>'; }

  /* ---------- 記録 ---------- */
  function save() {
    if (!g) return; g.at = Date.now();
    var i = D.games.findIndex(function (x) { return x.id === g.id; }), empty = g.parts.length === 1 && !g.parts[0].moves.length && !g.photo;
    if (i >= 0) D.games[i] = g; else if (!empty) D.games.unshift(g);
    store.save();
  }
  function mark() { undo.push(JSON.stringify([g.parts, g.fin, cur])); if (undo.length > 60) undo.shift(); }
  function back() { var u = undo.pop(); if (!u) return; u = JSON.parse(u); g.parts = u[0]; g.fin = u[1]; cur = u[2]; fix = -1; done(); }
  function done() { sel = null; more = 0; save(); draw(); }
  function today() { var d = new Date(); return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate(); }
  function sum(x) { var c = N.count(x), a = []; if (c.moves + c.kari) a.push((c.moves + c.kari) + '手'); if (c.scenes) a.push('場面' + c.scenes + 'つ'); return a.join('と') || 'まだ白紙'; }

  /* ---------- 一覧 ---------- */
  function home() {
    g = null; ED = null; $('note').hidden = true; $('home').hidden = false; candId++;
    D.games = D.games.filter(function (x) { return x.photo || x.parts.length > 1 || x.parts[0].moves.length; });
    $('shelfT').hidden = !D.games.length;
    $('list').innerHTML = D.games.map(function (x) {
      var lp = x.parts[x.parts.length - 1], E = N.snapOf(N.sfenAt(lp, lp.moves.length)), m = '';
      for (var i = 0; i < 81; i++) { var p = E.b[x.me ? 80 - i : i]; m += '<i class="' + (!p ? '' : (p & 15) === 8 ? 'k' : (p > 16 ? 1 : 0) === x.me ? 'a' : 'z') + '"></i>'; }
      var st = N.count(x).star;
      return '<li><button type="button" class="open" data-id="' + x.id + '"><span class="mini">' + m + '</span><span><b>' + esc(x.date) + (x.opp ? '　' + esc(x.opp) + '戦' : '') + '</b><small>' + (x.me ? '後手' : '先手') + '・' + sum(x) + (x.result ? '・' + esc(x.result) : '') + (st ? '・★' + st : '') + '</small></span></button><button type="button" class="del" data-del="' + x.id + '" aria-label="' + esc(x.date) + 'の棋譜を消す">✕</button></li>';
    }).join('') || '<li class="none">最初の一局を残すと、ここに並びます。全部思い出せなくても大丈夫です。</li>';
  }
  $('list').addEventListener('click', function (e) {
    var o = e.target.closest('[data-id]'), d = e.target.closest('[data-del]');
    if (o) open(D.games.find(function (x) { return x.id === o.dataset.id; }));
    if (d) sheet('<h3>この棋譜を消しますか？</h3><p>写真もいっしょに消えます。元には戻せません。</p>' + opt('y', '消す', '', 'pri') + opt('n', 'やめる'), function (a) {
      close(); if (a === 'y') { D.games = D.games.filter(function (x) { return x.id !== d.dataset.del; }); store.save(); photo('delete', d.dataset.del); home(); } });
  });
  $('bNew').onclick = function () {
    var me = store.data.settings.me;
    function show() {
      sheet('<h3>どこから思い出しますか？</h3><p>途中は抜けたままでも残せます。</p><div class="two">' + opt('m0', '先手だった', '', me ? '' : 'on') + opt('m1', '後手だった', '', me ? 'on' : '') + '</div>' +
        opt('last', '最後の盤から', '駒を片づける前なら、盤を見て並べるだけ', 'pri') + opt('open', '戦型から', '戦型を選ぶと、はじめの手が仮で入る') + opt('one', '1手目から', '候補を見ながら順番に'), function (a) {
        if (a === 'm0' || a === 'm1') { me = +a[1]; show(); return; }
        close(); store.data.settings.me = me; open(N.newGame(me, today()));
        if (a === 'last') lastBoard(); if (a === 'open') senkei();
      });
    }
    show();
  };
  function open(x) {
    g = x; undo = []; sel = null; fix = -1; ED = null; more = 0; var p = g.parts.length - 1; cur = { p: p, i: g.parts[p].moves.length };
    if (p) cur = { p: 0, i: g.parts[0].moves.length };
    $('home').hidden = true; $('note').hidden = false; thumb(); draw(); wake();
  }
  // 水匠: 手もとに本体の控えがあれば、だまって用意する。無ければ、62MB を取ってよいか聞いてから
  var asked = false;
  // 水匠に要るしるし (COOP/COEP) は sw.js が付けるので、はじめて開いた回だけは付いていない (次に開けば付いている)。
  // その回は「水匠を使う」を押したときに読み直して、同じ一局へもどる。ひとりでに読み直すと、開いた札が急に閉じてしまう
  function later() { try { return 'serviceWorker' in navigator && window.isSecureContext && !!navigator.serviceWorker.controller && !sessionStorage.getItem('kifunote-coi'); } catch (e) { return false; } }
  function wake() { if (B.state !== 'off') return; if (!B.can()) { asked = later(); if (asked) draw(); return; } B.stored().then(function (y) { if (y || store.data.settings.suisho) B.load(); else { asked = true; draw(); } }); }
  B.onstate = function (s) { if (g && !ED) { if (s === 'on') cand = null; draw(); } };

  /* ---------- 写真 ---------- */
  $('fPhoto').onchange = function () {
    var f = this.files[0]; this.value = ''; if (!f || !g) return; var id = g.id, im = new Image(), u = URL.createObjectURL(f);
    im.onload = function () { var k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); photo('put', id, c.toDataURL('image/jpeg', .72)).then(function () { if (g && g.id === id) { g.photo = true; save(); thumb(); toast('写真をはりました。見ながら並べられます'); } }); };
    im.onerror = function () { toast('この写真は開けませんでした'); }; im.src = u;
  };
  function thumb() { var id = g.id; $('thumb').hidden = true; if (g.photo) photo('get', id).then(function (v) { if (v && g && g.id === id) { $('thumb').firstChild.src = v; $('thumb').hidden = false; } }); }
  $('thumb').onclick = function () { sheet('<img alt="盤の写真">' + '<div class="two">' + opt('del', '写真をはずす') + opt('ok', 'とじる', '', 'pri') + '</div>', function (a) { close(); if (a === 'del') { photo('delete', g.id); g.photo = false; save(); thumb(); } }); $('sheet').querySelector('img').src = $('thumb').firstChild.src; };

  /* ---------- 盤 ---------- */
  function koma(p) { var t = p & 15; return '<div class="koma' + ((p > 16 ? 1 : 0) === g.me ? '' : ' up') + (t > 8 ? ' pro' : '') + '"><span>' + (t === 8 && p > 16 ? '王' : GL[t]) + '</span></div>'; }
  function board(E, cls) {
    var h = '';
    for (var k = 0; k < 81; k++) { var i = g.me ? 80 - k : k, p = E.b[i], r = Math.floor(i / 9), nm = K.ZEN[9 - i % 9] + K.KAN[r + 1]; h += '<button type="button" class="cell ' + (cls[i] || '') + '" data-i="' + i + '" aria-label="' + nm + (p ? (p > 16 ? '後手' : '先手') + K.NAME[p & 15] : '') + '">' + (p ? koma(p) : '') + '</button>'; }
    $('board').innerHTML = h;
    var f = '', q = ''; for (var z = 0; z < 9; z++) { f += '<span>' + (g.me ? z + 1 : 9 - z) + '</span>'; q += '<span>' + K.KAN[g.me ? 9 - z : z + 1] + '</span>'; }
    $('files').innerHTML = f; $('ranks').innerHTML = q;
  }
  function hands(E, turn, drop) {
    [[$('hTop'), g.me ^ 1], [$('hBot'), g.me]].forEach(function (a) {
      var c = a[1], h = '<em>' + (c ? '後手' : '先手') + (c === g.me ? '（自分）' : '') + '</em>';
      for (var t = 7; t >= 1; t--) if (E.h[c][t]) h += '<button type="button" class="hk' + (sel && sel.c === c && sel.t === t ? ' sel' : '') + '" data-c="' + c + '" data-t="' + t + '" aria-label="持ち駒の' + K.NAME[t] + E.h[c][t] + '枚">' + koma(t + (c ? 16 : 0)) + (E.h[c][t] > 1 ? '<b>' + E.h[c][t] + '</b>' : '') + '</button>';
      a[0].innerHTML = h; a[0].dataset.c = c; a[0].className = 'hand' + (turn === c || turn === 2 ? ' turn' : '') + (drop ? ' drop' : '');
    });
  }
  var idx = {}; for (var z0 = 0; z0 < 81; z0++) idx[N.at(z0)] = z0;
  function part() { return g.parts[cur.p]; }
  // 手番も分からない場面 (その場面から先の手が、まだ 1 つも無い)
  function free() { return part().any && !part().moves.length; }

  /* ---------- 描く ---------- */
  function draw() {
    if (!g) return; if (ED) return drawEd();
    $('note').classList.remove('arr');
    var pt = part(); cur.i = Math.min(cur.i, pt.moves.length);
    var prev = N.go(pt, cur.i), sfen = K.toSfen(1), E = K.snap(), cls = {}, last = cur.i ? pt.moves[cur.i - 1] : null;
    if (last) { var lm = K.usiToMove(last.u); cls[idx[K.mTo(lm)]] = 'last'; if (!K.mDrop(lm)) cls[idx[K.mFrom(lm)]] = 'from'; }
    $('wrap').className = last && last.k ? 'kari' : '';
    var L = K.legal(), pick = null;
    if (sel) {
      pick = L.filter(match); pick.forEach(function (m) { if (sel.to === undefined) { var t = idx[K.mTo(m)]; cls[t] = 'dest' + (E.b[t] ? ' cap' : ''); } else if (!K.mDrop(m)) cls[idx[K.mFrom(m)]] = 'src'; });
      if (sel.sq !== undefined) cls[sel.sq] = 'sel'; if (sel.to !== undefined) cls[sel.to] = 'sel';
    }
    board(E, cls); hands(E, free() ? 2 : E.side);
    $('nTitle').textContent = g.date + (g.opp ? '　' + g.opp + '戦' : '') + '　' + sum(g);
    strip(); talk(sfen, E, prev, last, pick); bar(last);
  }
  // 戦型の手順に出てくる局面 → 次の手。候補では、水匠の手より先に出す (水匠だけだと、1手目に ５八玉 のような珍しい手が混ざる)
  var bookAt = {};
  Object.keys(Sk.LINES).forEach(function (k) { S.reset(); Sk.LINES[k].m.split(' ').forEach(function (u) { var h = S.hash(); (bookAt[h] = bookAt[h] || {})[u] = 1; S.play(K.usiToMove(u)); }); });
  function match(m) { if (sel.to !== undefined) return idx[K.mTo(m)] === sel.to; return sel.t ? K.mDrop(m) === sel.t : !K.mDrop(m) && idx[K.mFrom(m)] === sel.sq; }

  function strip() {
    var h = '', no = 0, gap = false;
    g.parts.forEach(function (pt, p) {
      if (p) { gap = true; h += '<button type="button" class="te gap" data-p="' + (p - 1) + '" data-g="1" aria-label="思い出せない所">…</button>';
        h += '<button type="button" class="te sc' + (cur.p === p && !cur.i ? ' on' : '') + '" data-p="' + p + '" data-i="0">' + (g.fin && p === g.parts.length - 1 && !pt.moves.length ? '最後の盤' : '場面' + (p)) + '</button>'; no = 0; }
      else h += '<button type="button" class="te' + (cur.p === 0 && !cur.i ? ' on' : '') + '" data-p="0" data-i="0">はじめ</button>';
      N.names(pt).forEach(function (n, i) { no++; var m = pt.moves[i]; h += '<button type="button" class="te' + (m.k ? ' k' : '') + (m.s ? ' s' : '') + (cur.p === p && cur.i === i + 1 ? ' on' : '') + '" data-p="' + p + '" data-i="' + (i + 1) + '"><small>' + (gap ? '＋' : '') + no + (m.k ? ' 仮' : '') + '</small>' + n + '</button>'; });
    });
    var st = $('strip'); st.innerHTML = h; var on = st.querySelector('.on'); if (on) st.scrollLeft = on.offsetLeft - st.clientWidth / 2 + on.offsetWidth / 2;
  }
  $('strip').onclick = function (e) {
    var b = e.target.closest('.te'); if (!b || ED) return; fix = -1; sel = null; more = 0;
    cur = { p: +b.dataset.p, i: b.dataset.g ? g.parts[+b.dataset.p].moves.length : +b.dataset.i }; draw(); if (b.dataset.g) gapSheet(cur.p);
  };

  function chips(a) { $('cap').hidden = !a.some(function (x) { return x[0][0] === 'u'; }) || a.length < 2; $('chips').innerHTML = a.map(function (x) { return '<button type="button" class="chip ' + (x[2] || '') + '" data-a="' + x[0] + '">' + x[1] + '</button>'; }).join(''); }
  // 盤の下のひとこと と 札
  function talk(sfen, E, prev, last, pick) {
    var pt = part(), end = cur.i === pt.moves.length, a = $('ask'); candId++;
    if (last && last.k && !sel && fix < 0) {
      var nm = N.names(pt)[cur.i - 1]; a.innerHTML = cur.i + '手目 ' + nm + '　<small>仮の手です。合っていますか？</small>';
      return chips([['ok', '合ってる', 'fill'], ['ng', 'ちがう手'], ['cut', 'ここから<br>消す', 'soft wide']]);
    }
    if (!end && !sel && fix < 0) {
      a.innerHTML = cur.i ? '記録した手を見ています' : 'ここから見直せます';
      return chips([['next', '次の手', 'fill']].concat(cur.i ? [['star', last.s ? '★をはずす' : '★お気に入り'], ['ng', '直す', 'soft'], ['del', '消す', 'soft narrow']] : []));
    }
    if (fix >= 0 && !sel) a.textContent = (fix + 1) + '手目は、本当はどの手でしたか？';
    else if (sel && sel.to !== undefined) a.textContent = pick.length ? 'ここに動いたのは、どの駒ですか？' : 'ここへ動ける駒がありません';
    else if (sel) a.textContent = pick.length ? 'どこへ動きましたか？' : 'この駒は、いま動けません';
    else if (free()) { a.textContent = 'この場面のあとの手を思い出したら、駒を動かしてください'; return chips(g.fin && cur.p === g.parts.length - 1 ? [['re', '並べ直す', 'soft'], ['join', '前とつなぐ', 'soft']] : [['re', '並べ直す', 'soft'], ['join', '前とつなぐ', 'soft']]); }
    else if (g.parts[cur.p + 1]) a.innerHTML = 'この先は「…」です<small>　次の場面に近づく手を出しています</small>';
    else a.innerHTML = (E.side === g.me ? '自分' : '相手') + 'の' + (cur.p ? '次の手' : (cur.i + 1) + '手目') + 'は？<small>　駒でも、行き先のマスでも選べます</small>';
    if (sel && !pick.length) return chips([]);
    // 候補
    var only = sel ? pick.map(K.toUsi) : null, key = sfen + '|' + (only || ''), id = candId, nx = g.parts[cur.p + 1], T = nx ? N.snapOf(nx.start) : null;
    function show(list) {
      N.go(pt, cur.i); var bk = bookAt[S.hash()] || {}, ls = list.slice();
      Object.keys(bk).forEach(function (u) { if ((!only || only.indexOf(u) >= 0) && !ls.some(function (x) { return x.u === u; })) ls.push({ u: u, v: ls.length ? ls[ls.length - 1].v : 0 }); });
      var r = N.rank(sfen, ls, T, prev); r.forEach(function (x) { if (bk[x.u]) x.sc += T ? 2 : 8; }); r.sort(function (a, b) { return b.sc - a.sc; }); N.go(pt, cur.i);
      var w = r.length, v = []; for (var i = 0; i < Math.min(3, w); i++) { var x = r[(more * 3 + i) % w], m = K.usiToMove(x.u); v.push(['u' + x.u, K.toJp(m, prev)]); }
      if (w > 3) v.push(['more', 'ほか', 'soft narrow']);
      if (asked && B.state === 'off') v.length > 3 ? v[3] = ['su', '水匠を<br>使う', 'soft narrow'] : v.push(['su', '水匠を<br>使う', 'soft narrow']);
      chips(v); if (sel && sel.to === undefined && r[0]) { var c = $('board').querySelector('[data-i="' + idx[K.mTo(K.usiToMove(r[0].u))] + '"]'); if (c) c.classList.add('guess'); }
    }
    if (cand && cand.key === key) return show(cand.list);
    $('cap').hidden = true; $('chips').innerHTML = '<span class="wait">' + (B.state === 'loading' ? '水匠を準備しています。先に駒を動かしても大丈夫です' : (B.state === 'on' ? '水匠が' : '') + '指していそうな手をさがしています') + '</span>';
    B.list(sfen, only, 450).then(function (l) { if (!l || id !== candId || !g || ED) return; cand = { key: key, list: l }; show(l); });
  }
  $('chips').onclick = function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, pt = part(), last = pt.moves[cur.i - 1];
    if (ED) return edAct(a);
    if (a[0] === 'u') return put(a.slice(1));
    if (a === 'ok') { mark(); delete last.k; var j = cur.i; while (j < pt.moves.length && !pt.moves[j].k) j++; cur.i = j < pt.moves.length ? j + 1 : pt.moves.length; return done(); }
    if (a === 'ng') { fix = cur.i - 1; cur.i--; sel = null; more = 0; return draw(); }
    if (a === 'cut') { mark(); pt.moves = pt.moves.slice(0, cur.i - 1); cur.i--; N.merge(g, cur.p); return done(); }
    if (a === 'del') { mark(); var s = N.remove(g, cur.p, cur.i - 1); cur.i--; done(); return toast(s ? '消しました。続きの手は「…」のあとに残っています' : '消しました'); }
    if (a === 'next') { cur.i++; return draw(); }
    if (a === 'star') { mark(); if (last.s) delete last.s; else last.s = 1; return done(); }
    if (a === 'more') { more++; return draw(); }
    if (a === 're') return arrange(cur.p, true);
    if (a === 'join') return join(cur.p - 1);
    if (a === 'su') return askSuisho();
  };
  function askSuisho() { sheet('<h3>候補を水匠に出してもらいますか？</h3><p>はじめての端末では、約60MBを読み込みます。Wi-Fiにつないでいるときがおすすめです。一度読み込めば、次からはそのまま使えます。</p>' + opt('y', '水匠を使う', '', 'pri') + opt('n', 'いまはやめる'), function (a) { close(); if (a !== 'y') return; store.data.settings.suisho = true;
      if (B.can()) { store.save(); B.load(); return; }
      if (D.games.indexOf(g) < 0) D.games.unshift(g); store.save(); store.flush();
      try { sessionStorage.setItem('kifunote-coi', JSON.stringify({ id: g.id, cur: cur })); } catch (e) { return; } location.reload(); }); }

  function bar(last) {
    var end = cur.i === part().moves.length;
    $('bar').innerHTML = '<button type="button" data-a="undo"' + (undo.length || fix >= 0 ? '' : ' disabled') + '>元にもどす</button><button type="button" class="ama" data-a="arr">' + (end && (cur.p || cur.i) ? '忘れた<br>場面を並べる' : '場面を<br>並べる') + '</button><button type="button" class="pri" data-a="fin">ここまでで<br>残す</button>';
  }
  $('bar').onclick = function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a; if (ED) return edAct(a);
    if (a === 'undo') { if (fix >= 0) { cur.i = fix + 1; fix = -1; sel = null; return draw(); } return back(); }
    if (a === 'arr') return arrange(cur.p, false);
    if (a === 'fin') finish();
  };

  /* ---------- 1手ずつ入れる ---------- */
  $('board').onclick = function (e) {
    var c = e.target.closest('.cell'); if (!c) return; var i = +c.dataset.i; if (ED) return edTap(i);
    N.go(part(), cur.i); var p = S.board[N.at(i)], col = p > 16 ? 1 : 0;
    if (sel) {
      var ms = K.legal().filter(function (m) { return match(m) && (sel.to !== undefined ? !K.mDrop(m) && idx[K.mFrom(m)] === i : idx[K.mTo(m)] === i); });
      if (ms.length === 2) return ask(ms); if (ms.length) return put(K.toUsi(ms[0]));
      if (sel.sq === i || sel.to === i) { sel = null; more = 0; return draw(); }
    }
    if (p && free() && col !== S.side) flipSide(col);
    more = 0; sel = p && col === S.side ? { sq: i } : { to: i }; draw();
  };
  function flipSide(c) { var a = part().start.split(' '); a[1] = c ? 'w' : 'b'; part().start = a.join(' '); N.go(part(), 0); }
  [$('hTop'), $('hBot')].forEach(function (el) { el.onclick = function (e) {
    var b = e.target.closest('.hk'), c = +el.dataset.c; if (ED) return edHand(c, b ? +b.dataset.t : 0);
    if (!b) return; if (free()) flipSide(c); else { N.go(part(), cur.i); if (S.side !== c) return toast('いまは' + (c ? '先手' : '後手') + 'の番です'); }
    more = 0; sel = { c: c, t: +b.dataset.t }; draw();
  }; });
  function ask(ms) { sheet('<h3>成りましたか？</h3><div class="two">' + opt('1', '成った', '', 'pri') + opt('0', '成らなかった') + '</div>', function (a) { close(); put(K.toUsi(ms.filter(function (m) { return K.mPro(m) === +a; })[0])); }); }
  function put(u) {
    var pt = part(), n = g.parts.length, k = cur.i;
    if (fix >= 0) { mark(); var sp = N.replace(g, cur.p, fix, u); fix = -1; cur.i = k + 1; done(); return toast(sp ? '直しました。合わなくなった続きは「…」のあとに残しました' : '直しました'); }
    if (k < pt.moves.length) {
      if (pt.moves[k].u === u) { cur.i++; sel = null; return draw(); }
      return sheet('<h3>どこに入れますか？</h3><p>ここには、もう次の手があります。</p>' + opt('r', '次の手と入れかえる', '', 'pri') + opt('i', '間に1手足す', '合わなくなった続きは「…」のあとに残ります') + opt('n', 'やめる'), function (a) { close(); if (a === 'n') { sel = null; return draw(); } mark(); (a === 'r' ? N.replace : N.insert)(g, cur.p, k, u); cur.i = k + 1; done(); });
    }
    mark(); var j = N.add(g, cur.p, u); cur.i = k + 1; done(); if (j) toast('次の場面とつながりました');
  }

  /* ---------- 戦型から ---------- */
  function senkei() {
    sheet('<h3>自分はどんな形で指しましたか？</h3><p>はじめの16手が「仮の手」として入ります。ちがう手だけ直せば大丈夫です。</p><div class="two">' + Sk.LIST.map(function (x) { return opt(x.id, x.name, ''); }).join('') + '</div>' + opt('no', '分からない・ほかの形'), function (a) {
      if (a === 'no') return close(); var d = Sk.get(a), ks = d.sides[g.me];
      function use(key) { close(); mark(); g.parts[0].moves = Sk.LINES[key].m.split(' ').slice(0, 16).map(function (u) { return { u: u, k: 1 }; }); cur = { p: 0, i: 1 }; done(); }
      if (ks.length === 1) return use(ks[0]);
      sheet('<h3>' + d.name + '</h3><p>どれに近いですか？</p>' + ks.map(function (k) { return opt(k, Sk.say(Sk.LINES[k].t[g.me] || 'ふつうの形', g.me)); }).join(''), use);
    });
  }

  /* ---------- 場面を並べる ---------- */
  function lastBoard() { arrange(0, false, true); sheet('<h3>最後の盤を並べましょう</h3><p>駒は<b>どの順番で動かしても大丈夫</b>です。先手も後手も自由に動かせます。</p><p>盤の写真をはっておくと、駒を片づけたあとでも見ながら並べられます。</p><div class="two"><label class="opt" for="fPhoto" data-a="ph">写真をはる</label>' + opt('ok', '並べる', '', 'pri') + '</div>', function () { setTimeout(close, 0); }); }
  function arrange(p, re, fin) {
    var pt = g.parts[p], sf = re ? pt.start : N.sfenAt(pt, cur.i), E = N.snapOf(sf);
    if (!re && cur.i < pt.moves.length) { cur.i = pt.moves.length; sf = N.sfenAt(pt, cur.i); E = N.snapOf(sf); }
    ED = { E: E, base: E, p: p, re: re, fin: !!fin || (re && g.fin && p === g.parts.length - 1), hist: [], log: [] }; sel = null; candId++; drawEd();
  }
  function drawEd() {
    var E = ED.E, cls = {}; $('note').classList.add('arr'); $('wrap').className = '';
    for (var i = 0; i < 81; i++) if (E.b[i] && E.b[i] !== ED.base.b[i]) cls[i] = 'new';
    if (sel && sel.sq !== undefined) cls[sel.sq] = 'sel';
    board(E, cls); hands(E, 3, sel && sel.sq !== undefined);
    $('nTitle').textContent = ED.fin ? '最後の盤を並べる' : '覚えている場面を並べる'; $('strip').innerHTML = '';
    var t = sel && sel.sq !== undefined ? E.b[sel.sq] & 15 : 0;
    $('ask').innerHTML = !sel ? '順番は気にせず動かしてください<small>　先手も後手も</small>' : sel.t ? 'どこに打ちますか？' : '動かす先は？<small>　取られた駒は、持ち主の駒台へ</small>';
    chips(t && t !== 5 && t !== 8 ? [['pro', t > 8 ? '成る前にもどす' : '成り駒にする']] : []);
    $('bar').innerHTML = '<button type="button" data-a="eback">' + (ED.hist.length ? '1つもどす' : 'やめる') + '</button>' + (ED.fin ? '' : '<button type="button" data-a="efin">これは<br>最後の盤</button>') + '<button type="button" class="pri" data-a="eok"' + (ED.hist.length || ED.fin ? '' : ' disabled') + '>並べた</button>';
  }
  function edSet(F, to) { ED.hist.push([ED.E, ED.log.slice()]); ED.E = F; if (to !== undefined) ED.log.push(to); sel = null; drawEd(); }
  function edTap(i) {
    var E = ED.E, p = E.b[i];
    if (sel) {
      if (sel.sq === i) { sel = null; return drawEd(); }
      var F = N.arrange(E, sel.sq !== undefined ? sel.sq : { c: sel.c, t: sel.t }, i);
      if (F) { var why = shape(F); if (why) return toast(why); return edSet(F, i); }
      if (p && (p & 15) === 8 && sel.sq !== undefined && (p > 16) !== (E.b[sel.sq] > 16)) return toast('玉は取れません');
    }
    if (p) { sel = { sq: i }; drawEd(); }
  }
  function shape(F) { var n = K.shapeProblems(F).ng[0]; return n ? n.replace('攻め方', '先手').replace('玉方', '後手') : ''; }
  function edHand(c, t) { if (sel && sel.sq !== undefined) { var F = N.arrange(ED.E, sel.sq, { hand: c }); return F ? edSet(F) : toast('玉は駒台に置けません'); } if (t) { sel = sel && sel.c === c && sel.t === t ? null : { c: c, t: t }; drawEd(); } }
  function edAct(a) {
    if (a === 'pro') { var i = sel.sq, F = N.turnOver(ED.E, i), w = F && shape(F); if (w) return toast(w); edSet(F, i); return; }
    if (a === 'efin') { ED.fin = true; return drawEd(); }
    if (a === 'eback') { if (!ED.hist.length) { ED = null; sel = null; return draw(); } var h = ED.hist.pop(); ED.E = h[0]; ED.log = h[1]; sel = null; return drawEd(); }
    if (a === 'eok') {
      var X = ED, sf = K.fromSnap(X.E); if (!X.re && N.same(X.E, X.base) && !X.fin) return; mark();
      if (X.re) { g.parts[X.p] = N.part(sf, true); cur = { p: X.p, i: 0 }; } else { g.parts.splice(X.p + 1, 0, N.part(sf, true)); cur = { p: X.p, i: g.parts[X.p].moves.length }; }
      if (X.fin) g.fin = true; ED = null; done(); join(X.re ? X.p - 1 : X.p, X.log);
    }
  }

  /* ---------- 「…」をつなぐ ---------- */
  function gapSheet(p) { sheet('<h3>ここは思い出せない所です</h3><p>空いたままでも残せます。</p>' + opt('j', '手順をさがしてもらう', '前と後の場面のあいだを、つながる手で埋めます', 'pri') + opt('a', '間の場面を1つ足す', '覚えている場面を並べる') + opt('n', '1手ずつ入れる'), function (a) { close(); if (a === 'j') join(p); if (a === 'a') arrange(p, false); }); }
  function join(p, hint) {
    var a = g.parts[p], b = g.parts[p + 1], id = g.id; if (!a || !b) return; var A = N.sfenAt(a, a.moves.length), any = a.any && !a.moves.length;
    sheet('<div data-keep></div><h3>つながる手順をさがしています</h3><p>数秒かかることがあります。</p>' + opt('n', '待たずに「…」のまま残す'), function () { id = ''; close(); });
    B.connect(A, b.start, { any: any, hint: hint, ms: 6000 }).then(function (r) {
      if (!g || g.id !== id || $('veil').hidden) return;
      if (r && r.ok && !r.lines[0].length) { close(); mark(); N.merge(g, p); return done(); }
      if (r && r.ok) return B.choose(A.replace(/ [bw] /, r.side ? ' w ' : ' b '), r.lines).then(function (us) { if (g && g.id === id && !$('veil').hidden) found(p, r.side, us, any); });
      var w = !r || r.why === 'none' ? 'あいだに駒の取り合いがあると、並べただけでは手順を決めきれません。' : r.why === 'far' ? '2つの場面が離れていて、手順を決めきれません。間の場面を1つ足すと、つながりやすくなります。' :
        (r.lack[0] ? '先手' : '後手') + 'の手が、あと' + (r.lack[0] || r.lack[1]) + '手ほど足りないようです。動かした駒がほかにもあったかもしれません。';
      sheet('<h3>ここは「…」で残しました</h3><p>' + w + '</p><p>このままでも、ちゃんと一局の記録です。</p>' + opt('ok', 'わかった', '', 'pri') + opt('a', '間の場面を足す'), function (x) { close(); if (x === 'a') { cur = { p: p, i: a.moves.length }; arrange(p, false); } });
    });
  }
  function found(p, side, us, any) {
    var t = N.part(g.parts[p].start); if (any) { var q = t.start.split(' '); q[1] = side ? 'w' : 'b'; t.start = q.join(' '); }
    t.moves = g.parts[p].moves.concat(us.map(function (u) { return { u: u, k: 1 }; })); var nm = N.names(t).slice(-us.length);
    sheet('<div data-keep></div><h3>' + us.length + '手でつながりました</h3><p><b>' + nm.join(' ') + '</b></p><p>これは「こう指せばこの場面になる」という一例です。本当の順番とはちがうかもしれないので、仮の手として入れます。</p>' + opt('y', '仮の手として入れる', '', 'pri') + opt('n', '「…」のまま残す', '実際はもっと長かったとき'), function (a) {
      close(); if (a !== 'y') return; mark(); var i = g.parts[p].moves.length, wasFin = g.fin; g.parts[p] = t; t.any = false; N.merge(g, p); g.fin = wasFin; cur = { p: p, i: i + 1 }; done();
    });
  }

  /* ---------- 残す ---------- */
  function finish() {
    var c = N.count(g), n = c.moves + c.kari;
    if (!n && !c.scenes && !g.photo) return toast('1手か1場面を入れると残せます');
    sheet('<div data-keep></div><h3>' + sum(g) + 'を残せました</h3><p>' + (c.star ? '★を付けた手が' + c.star + 'つあります。' : '気に入った手があれば、手順の札を選んで★を付けられます。') + (c.kari ? '仮の手は' + c.kari + '手です。' : '') + '</p><label class="lab" for="iOpp">相手の名前（書かなくても大丈夫）</label><input type="text" id="iOpp" maxlength="20" value="' + esc(g.opp) + '"><span class="lab">結果（書かなくても大丈夫）</span><div class="four">' + ['勝ち', '負け', '引き分け', 'なし'].map(function (x) { return opt('r' + (x === 'なし' ? '' : x), x, '', g.result === (x === 'なし' ? '' : x) ? 'on' : ''); }).join('') + '</div>' + opt('ok', '一覧へもどる', '', 'pri') + '<div class="two">' + opt('kif', 'KIFで取り出す') + opt('go', '続きを入れる') + '</div>', function (a) {
      g.opp = $('iOpp') ? $('iOpp').value.trim() : g.opp; if (a[0] === 'r') { g.result = a.slice(1); save(); return finish(); }
      save(); close(); if (a === 'ok') home(); else if (a === 'kif') kif(); else draw();
    });
  }
  function kifText() {
    var P = g.parts, i0 = P[0].moves.length || P.length === 1 ? 0 : 1, pt = P[i0], q = g.me ? ['', '自分'] : ['自分', '']; q[g.me ^ 1] = g.opp;
    var G = ShogiKifu.fromMoves(pt.start, pt.moves.map(function (m) { return K.usiToMove(m.u); }), { '開始日時': g.date, '先手': q[0], '後手': q[1] });
    G.moves.forEach(function (m, i) { var x = pt.moves[i], c = []; if (x.k) c.push('仮の手 (本当の手とちがうかもしれない)'); if (x.s) c.push('★お気に入り'); m.comment = c.join('\n'); });
    var rest = P.slice(i0 + 1), last = G.moves[G.moves.length - 1], add = [];
    rest.forEach(function (x, k) { add.push('この先は思い出せない所。つぎに覚えている場面' + (k + 1) + ':'); S.setSfen(x.start); add.push(ShogiKifu.toBod({ turn: false })); if (x.moves.length) add.push('そのあとの手: ' + N.names(x).join(' ')); });
    if (g.result) add.push('結果: ' + g.result);
    if (add.length) { if (last) last.comment = [last.comment].concat(add).filter(Boolean).join('\n'); else G.comment = add.join('\n'); }
    if (!G.result) G.result = { word: '中断' }; return ShogiKifu.writeKif(G);
  }
  function kif() {
    sheet('<h3>KIF形式の棋譜</h3><p>「…」より先の場面は、コメントに図で入っています。</p><textarea readonly id="tKif"></textarea>' + opt('c', 'コピーする', '', 'pri') + opt('x', 'とじる'), function (a) {
      if (a === 'x') { close(); return draw(); } var t = $('tKif'); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(function () { toast('コピーしました'); }, function () { t.focus(); t.select(); toast('選んだ文字を長押しでコピーしてください'); });
    }); $('tKif').value = kifText();
  }
  $('bHome').onclick = function () { if (ED) { ED = null; sel = null; return draw(); } save(); home(); };
  $('bLic').onclick = function () { sheet('<h3>水匠とライセンス</h3><p>手の候補は、将棋AI「水匠5」（評価関数）と「やねうら王」（思考エンジン）が出しています。水匠が使えない画面では、内蔵の簡単なAIに代わります。</p><p>やねうら王はGPLv3です。<a href="https://github.com/mizar/YaneuraOu.wasm">やねうら王 wasm版のソース</a>・<a href="https://github.com/kakugawari/kakugawari.github.io">棋譜ノートのソース</a>・<a href="./YANEURAOU-LICENSE.md">ライセンス文</a></p><p>題字と駒の字は Zen Antique（SIL Open Font License）です。</p>' + opt('x', 'とじる', '', 'pri'), close); };

  /* ---------- はじまり ---------- */
  var keep = D.games.slice(), backTo = function (id) { return keep.find(function (x) { return x.id === id; }); };
  $('build').textContent = document.documentElement.dataset.build || '';
  home();
  // 「水匠を使う」で読み直した直後なら、同じ一局の同じ所へもどる
  try { var rs = JSON.parse(sessionStorage.getItem('kifunote-coi') || 'null'); if (rs && rs.id) { sessionStorage.setItem('kifunote-coi', '1'); var og = backTo(rs.id); if (og) { open(og); cur = rs.cur; draw(); } } } catch (e) { /* もどれなければ一覧のまま */ }
  window.__app = { store: store, game: function () { return g; }, cur: function () { return cur; }, ed: function () { return ED; }, brain: B, kif: kifText };
})();
