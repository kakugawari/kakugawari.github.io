/*!
 * oto-songs.js — 音の道具箱の見本の曲(すべてオリジナルの旋律)
 * oto.js のあとに読み込むと Oto.SONGS に入ります。いらなければ読み込まなくて大丈夫です。
 * 書き方: o5 = 5オクターブめ、c d e f g a b = ドレミ、+ = シャープ、- = フラット、数字 = 長さ、| = 小節線
 */
(function (root) {
  const Oto = root.Oto || (typeof require === 'function' ? require('./oto.js') : null);
  const S = {};

  /* ---------- タイトル(ニ長調・堂々と) ---------- */
  S.title = { title: 'はじまりのうた', scene: 'タイトル', tempo: 88, swing: 0, tracks: [
    { name: 'メロディ', inst: 'brass', vol: 0.75, rev: 0.25, mml: `o5 r1|r1| L
      d4a4>d4.<a8|g4f+8e8f+2|b4>d4<b4.a8|a4f+4e2|d4g4b4.a8|a4f+8g8a2|g4b4a4.g8|e1|
      b4>d8c+8d4<b4|a4.b8a4e4|f+4a4>c+4<a4|b2f+2|g4b4>e4.d8|c+4<a4b4>c+4|d2<a4f+4|d1|` },
    { name: 'ストリングス', inst: 'strings', vol: 0.55, rev: 0.4, pan: -0.15, mml: `o4 (df+a)1|(df+a)1| L
      (df+a)1|(c+ea)1|(<b>df+)1|(c+f+a)1|(<b>dg)1|(df+a)1|(egb>d)1|(c+ea)1|
      (dgb)1|(c+ea)1|(c+f+a)1|(df+b)1|(egb)1|(c+ea)1|(df+a)1|(df+a)1|` },
    { name: 'ハープ', inst: 'harp', vol: 0.45, rev: 0.35, pan: 0.25, mml: `o4 l8 r1|r1| L
      df+a>d<af+af+|c+ea>c+<aeae|<b>df+bf+df+d|c+f+a>c+<af+af+|<b>dgbgdgd|df+a>d<af+af+|egb>d<bgbg|c+ea>c+<aeae|
      dgb>d<bgbg|c+ea>c+<aeae|c+f+a>c+<af+af+|df+b>d<bf+bf+|egb>e<bgbg|c+ea>c+<aeae|df+a>d<af+af+|df+a>d<a2|` },
    { name: 'ベース', inst: 'bass', vol: 0.7, mml: `o2 d1|d1| L
      d4.d8d4a4|c+4.c+8c+4e4|<b4.b8b4>f+4|a4.a8a4e4|g4.g8g4d4|f+4.f+8f+4a4|e4.e8e4b4|a4.a8a4e4|
      g4.g8g4d4|a4.a8a4e4|f+4.f+8f+4c+4|<b4.b8b4>f+4|e4.e8e4b4|a4.a8a4e4|d4.d8d4a4|d4.d8a4c+4|` },
    { name: 'ドラム', kit: 'std', vol: 0.6, rev: 0.15, pat: `f...f...f.f.ffff|X...........k.k.| L
      X.......s.......|[k.......s.......|]6k.......s...s.ss|X.......s.......|[k.......s.......|]6k...k...s.s.ssss|` }
  ] };

  /* ---------- まち(ヘ長調・明るく) ---------- */
  S.town = { title: 'はれのまち', scene: '町・村', tempo: 116, swing: 0.5, tracks: [
    { name: 'メロディ', inst: 'flute', vol: 0.8, rev: 0.25, echo: 0.12, mml: `o5 L
      c4f8g8a4f4|g4e8f8g4c4|d4f8e8d4a4|b-4a8g8a4g4|c4f8g8a4>c4|<a4g8f8e4c4|d4f8a8b-4a8g8|g2.r4|
      f4b-8a8g4f4|e4g8>c8<b-4g4|a4>c8<a8e4a4|f4a8f8d4f4|g4b-8a8g4d4|e4g8f8e4c4|f4a4g8f8e8g8|f2.r4|` },
    { name: 'ピチカート', inst: 'pizz', vol: 0.55, pan: 0.2, mml: `o4 l8 L
      [r(fa>c)]4|[r(eg>c)]4|[r(dfa)]4|[r(dfb-)]2[r(eg>c)]2|[r(fa>c)]4|[r(ea>c)]4|[r(dfb-)]4|[r(egb-)]4|
      [r(dfb-)]4|[r(egb-)]4|[r(ea>c)]4|[r(dfa)]4|[r(dgb-)]4|[r(egb-)]4|[r(fa>c)]2[r(egb-)]2|[r(fa>c)]4|` },
    { name: 'ベース', inst: 'bass', vol: 0.65, mml: `o2 L
      f4c4f4c4|e4c4e4g4|d4a4d4a4|b-4f4c4g4|f4c4f4c4|a4e4a4e4|b-4f4b-4f4|c4g4c4g4|
      b-4f4b-4f4|c4g4e4g4|a4e4a4e4|d4a4d4a4|g4d4g4d4|c4g4c4e4|f4c4c4e4|f4c4f2|` },
    { name: 'ドラム', kit: 'std', vol: 0.45, pat: `L [k.z.r.z.k.zkr.z.|]16` }
  ] };

  /* ---------- フィールド(ト長調・冒険へ) ---------- */
  S.field = { title: 'とおくへ', scene: 'フィールド', tempo: 132, tracks: [
    { name: 'メロディ', inst: 'strings', vol: 0.85, rev: 0.3, mml: `o5 L
      d4.g8g4a8b8|a4.f+8d2|e4.g8b4a8g8|e4g4f+4a4|b4.g8>d4<b4|a4.f+8b4a8f+8|g4.e8c4e4|d2.r4|
      e4g8a8b4>e4<|>c4.<b8a4g4|b4a8g8d4g4|a2.f+4|g4e8g8>c4<b8a8|a4f+8a8>d4.c8<|b4g4e4g4|f+2a2|` },
    { name: 'ホルン', inst: 'brass', vol: 0.4, rev: 0.3, pan: -0.2, mml: `o4 L
      r1|r1|r1|r1|r1|r1|r1|r1|
      g2b2|>c2<g2|g2d2|f+1|e2g2|f+2a2|g2e2|f+1|` },
    { name: 'パッド', inst: 'pad', vol: 0.45, rev: 0.3, pan: 0.15, mml: `o4 L
      (gb>d)1|(f+a>d)1|(egb)1|(eg>c)2(f+a>d)2|(gb>d)1|(f+b>d)1|(eg>c)1|(f+a>d)1|
      (egb)1|(eg>c)1|(gb>d)1|(f+a>d)1|(eg>c)1|(f+a>d)1|(egb)2(eg>c)2|(f+a>d)1|` },
    { name: 'ベース', inst: 'bass', vol: 0.65, mml: `o2 L
      g4.g8d4g4|f+4.f+8d4f+4|e4.e8b4e4|c4.c8d4.d8|g4.g8d4g4|<b4.b8>f+4<b4>|c4.c8g4c4|d4.d8a4d4|
      e4.e8b4e4|c4.c8g4c4|g4.g8d4g4|d4.d8a4d4|c4.c8g4c4|d4.d8a4d4|e4.e8c4.c8|d4.d8a4f+4|` },
    { name: 'ドラム', kit: 'std', vol: 0.5, rev: 0.1, pat: `L
      x...s..sk.k.s...|[k...s..sk.k.s...|]6k...s...s.s.ssss|x...s..sk.k.s...|[k...s..sk.k.s...|]6k...s...s.s.ssss|` },
    { name: 'ハイハット', kit: 'std', vol: 0.3, pan: 0.3, pat: `L [.h.h.h.h.h.h.h.h|]16` }
  ] };

  /* ---------- どうくつ(ニ短調・しずかに暗く) ---------- */
  S.cave = { title: 'やみのどうくつ', scene: '洞窟・ダンジョン', tempo: 72, tracks: [
    { name: 'パッド', inst: 'pad', vol: 0.55, rev: 0.5, mml: `o3 L
      (dfa)1|(dfa)1|(e-gb-)1|(dfa)1|(dfb-)1|(c+ea)1|(e-gb-)1|(dfa)1|` },
    { name: 'ベル', inst: 'bell', vol: 0.4, rev: 0.6, echo: 0.3, echoBeat: 1.5, pan: 0.2, mml: `o5 L
      r2a4r4|r4f4e4d4|r2g4r4|r4a4f4r4|r2>d4<r4|r4c+4e4a4|r4b-4g4e-4|d2r2|` },
    { name: 'ベース', inst: 'bass', vol: 0.6, mml: `o2 L
      d8d8r4r2|d8d8r4r2|e-8e-8r4r2|d8d8r4r2|<b-8b-8>r4r2|<a8a8>r4r2|e-8e-8r4r2|d8d8r4r2|` },
    { name: 'しずく', inst: 'shizuku', vol: 0.4, rev: 0.6, pan: -0.3, mml: `o6 L
      r1|r2e8r8r4|r1|r4r8b8r2|r1|r2.g8r8|r1|r8d8r4r2|` },
    { name: '太鼓', kit: 'wa', vol: 0.35, rev: 0.4, pat: `L [k...............|................|]4` }
  ] };

  /* ---------- おしろ(変ロ長調・3拍子・気品) ---------- */
  S.castle = { title: 'おうさまのしろ', scene: '城', tempo: 104, bar: 3, tracks: [
    { name: 'メロディ', inst: 'oboe', vol: 0.8, rev: 0.35, mml: `o5 L
      d4f4b-4|a4.g8f4|g4b-4>d4<|b-2.|f4b-4>d4<|>c4.<b-8a4|b-4f4d4|c2.|
      d4g4b-4|a4.g8f4|g4b-4>e-4<|>d2.<|>c4<b-4g4|a4f4e-4|d4.e-8c4|<b-2.>|` },
    { name: 'ハープ', inst: 'harp', vol: 0.5, rev: 0.35, pan: 0.2, mml: `o3 L
      b-4>(dfb-)4(dfb-)4<|a4>(cfa)4(cfa)4<|g4>(dgb-)4(dgb-)4<|e-4>(e-gb-)4(e-gb-)4<|f4>(dfb-)4(dfb-)4<|f4>(cfa)4(cfa)4<|b-4>(dfb-)4(dfb-)4<|f4>(cfa)4(e-fa)4<|
      g4>(dgb-)4(dgb-)4<|d4>(dfa)4(dfa)4<|e-4>(e-gb-)4(e-gb-)4<|b-4>(dfb-)4(dfb-)4<|c4>(ce-g)4(ce-g)4<|f4>(cfa)4(e-fa)4<|b-4>(dfb-)4(dfb-)4<|b-4>(dfb-)4r4<|` },
    { name: 'ストリングス', inst: 'strings', vol: 0.45, rev: 0.4, pan: -0.2, mml: `o2 L
      b-2.|a2.|g2.|e-2.|f2.|f2.|b-2.|f2.|g2.|d2.|e-2.|b-2.|c2.|f2.|b-2.|b-2.|` }
  ] };

  /* ---------- せんとう(イ短調・速く) ---------- */
  S.battle = { title: 'たたかいだ！', scene: '戦闘', tempo: 168, tracks: [
    { name: 'メロディ', inst: 'sq25', vol: 0.75, mml: `o4 a8a8r8a8r8a8>c8d8|e8e8r8e8d8c8<b8g+8| L o5
      e4.a8r8g8a8b8|>c4<b4a8g8e8g8|a4.f8a4>c4<|b4.g8d4g4|e4.a8r8g8a8b8|>c8d8e4<b4a4|f4a8>d8<a4f4|g+2.e4|
      a4.>c8<a4f4|g4.b8>d4<b4|e4.g8b4>e4<|>c2<a2|a8g8a8>c8<a4f4|b8a8b8>d8<b4g4|g+4b4>e4d4<|>c4<b4a4g+4|` },
    { name: 'ハモリ', inst: 'sq12', vol: 0.4, pan: 0.25, mml: `o4 r1|r1| L
      [(ace)8r8r8(ace)8r8(ace)8r4|]2(cfa)8r8r8(cfa)8r8(cfa)8r4|(dgb)8r8r8(dgb)8r8(dgb)8r4|[(ace)8r8r8(ace)8r8(ace)8r4|]2(dfa)8r8r8(dfa)8r8(dfa)8r4|(eg+b)8r8r8(eg+b)8r8(eg+b)8r4|
      (cfa)8r8r8(cfa)8r8(cfa)8r4|(dgb)8r8r8(dgb)8r8(dgb)8r4|(egb)8r8r8(egb)8r8(egb)8r4|(ace)8r8r8(ace)8r8(ace)8r4|(cfa)8r8r8(cfa)8r8(cfa)8r4|(dgb)8r8r8(dgb)8r8(dgb)8r4|[(eg+b)8r8r8(eg+b)8r8(eg+b)8r4|]2` },
    { name: 'ベース', inst: 'bass', vol: 0.7, mml: `o2 a8a8r8a8r8a8>c8d8<|e8e8r8e8d8c8<b8g+8>| L
      [a8a8>a8<a8]2|[a8a8>a8<a8]2|[f8f8>f8<f8]2|[g8g8>g8<g8]2|[a8a8>a8<a8]2|[a8a8>a8<a8]2|[d8d8>d8<d8]2|[e8e8>e8<e8]2|
      [f8f8>f8<f8]2|[g8g8>g8<g8]2|[e8e8>e8<e8]2|[a8a8>a8<a8]2|[f8f8>f8<f8]2|[g8g8>g8<g8]2|[e8e8>e8<e8]2|[e8e8>e8<e8]2|` },
    { name: 'ドラム', kit: 'std', vol: 0.55, pat: `x.x..x.x..x.ssss|x.x..x.x.sssSSSS| L
      x.h.s.h.k.k.s.h.|[k.h.s.h.k.k.s.h.|]6k.h.s.h.s.sSs.SS|x.h.s.h.k.k.s.h.|[k.h.s.h.k.k.s.h.|]6k.h.s.h.s.sSs.SS|` },
    // ↓ ピンチのときだけ鳴る(oto.intensity(1))
    { name: 'ピンチの弦', layer: 1, inst: 'strings', vol: 0.4, rev: 0.2, pan: -0.2, mml: `o5 q6 r1|r1| L
      [(ace)8]8|[(ace)8]8|[(cfa)8]8|[(dgb)8]8|[(ace)8]8|[(ace)8]8|[(dfa)8]8|[(eg+b)8]8|
      [(cfa)8]8|[(dgb)8]8|[(egb)8]8|[(ace)8]8|[(cfa)8]8|[(dgb)8]8|[(eg+b)8]8|[(eg+b)8]8|` },
    { name: 'ピンチのドラム', layer: 1, kit: 'std', vol: 0.45, pat: `................|................| L [k.o.k.o.k.o.k.o.|]16` }
  ] };

  /* ---------- ボス(ニ短調・和太鼓と弦) ---------- */
  S.boss = { title: 'まおうのまえで', scene: 'ボス戦', tempo: 150, tracks: [
    { name: 'ブラス', inst: 'brass', vol: 0.8, rev: 0.25, mml: `o4 r1|r1| L
      d2a2|>d4.c8<b-4a4|b-2.f4|a1|d4f4a4>d4<|>f4.e8d4<a4|>d4<b-4g4b-4|a2.e4|
      f4b-4>d4.c8<|>e4c4<g4>c4<|a4>c4e4a4<|>f2d2<|>d4.c8<b-4g4|f4b-4>d4f4<|>e2c+2<|a1|` },
    { name: '弦のきざみ', inst: 'strings', vol: 0.5, rev: 0.25, pan: 0.2, mml: `o4 l16 [da>d<a]4|[da>d<a]4| L
      [da>d<a]4|[da>d<a]4|[db->d<b-]4|[c+eae]4|[da>d<a]4|[da>d<a]4|[dgb-g]4|[c+eae]4|
      [db->d<b-]4|[cege]4|[ceae]4|[da>d<a]4|[dgb-g]4|[db->d<b-]4|[c+eae]4|[c+eae]4|` },
    { name: 'ベース', inst: 'bass', vol: 0.75, mml: `o2 [d8d8d8d8]2|[d8d8d8d8]2| L
      [d8]8|[d8]8|[b-8]8|[a8]8|[d8]8|[d8]8|[g8]8|[a8]8|[b-8]8|[c8]8|[a8]8|[d8]8|[g8]8|[b-8]8|[a8]8|[a8]8|` },
    { name: '和太鼓', kit: 'wa', vol: 0.7, rev: 0.2, pat: `K.......K.......|K...K...K.K.KKKK| L
      [K...k.d.K...k.ss|]15K.K.K.KKK.ssssss|` },
    { name: 'スネア', kit: 'std', vol: 0.4, pat: `................|................| L
      x...s.......s...|[....s.......s...|]6....s...s.s.ssss|x...s.......s...|[....s.......s...|]6....s...s.s.ssss|` },
    // ↓ ピンチのときだけ鳴る(oto.intensity(1))
    { name: 'ピンチのコーラス', layer: 1, inst: 'choir', vol: 0.55, rev: 0.45, mml: `o4 r1|r1| L
      (dfa)1|(dfa)1|(dfb-)1|(c+ea)1|(dfa)1|(dfa)1|(dgb-)1|(c+ea)1|(dfb-)1|(ceg)1|(cea)1|(dfa)1|(dgb-)1|(dfb-)1|(c+ea)1|(c+ea)1|` },
    { name: 'ピンチのティンパニ', layer: 1, inst: 'timpani', vol: 0.7, rev: 0.3, mml: `o2 r1|r1| L
      [d4r4d4r4|]2b-4r4b-4r4|a4r4a4r4|[d4r4d4r4|]2g4r4g4r4|a4r4a4r4|b-4r4b-4r4|>c4r4c4r4<|a4r4a4r4|d4r4d4r4|g4r4g4r4|b-4r4b-4r4|a4r4a4r4|a8a8a8a8a4a4|` },
    { name: 'ピンチの締太鼓', layer: 1, kit: 'wa', vol: 0.45, pat: `................|................| L [s.ss.ss.s.ss.ss.|]16` }
  ] };

  /* ---------- ジングル ---------- */
  S.victory = { title: 'しょうりのファンファーレ', scene: '勝利', tempo: 132, loop: false, tracks: [
    { name: 'ブラス', inst: 'brass', vol: 0.85, rev: 0.3, mml: `o4 c8e8g8>c4<g8>c4<|>e2.d8e8<|>f4d4<b4g4|>c1<|` },
    { name: 'ストリングス', inst: 'strings', vol: 0.5, rev: 0.4, mml: `o4 (ceg)2(ceg)2|(ceg)1|(cfa)2(dgb)2|(ceg>c)1|` },
    { name: 'ベース', inst: 'bass', vol: 0.7, mml: `o2 c2c2|c2g2|f2g2|c1|` },
    { name: 'ドラム', kit: 'std', vol: 0.55, pat: `X.......k.k.....|s...s...s...ssss|f...f...ffffffff|X...............|` }
  ] };
  S.levelup = { title: 'レベルアップ', scene: 'ジングル', tempo: 150, loop: false, tail: 0.8, tracks: [
    { name: 'メロディ', inst: 'sq25', vol: 0.8, mml: `o5 l16 c e g >c< e g >c e g4 r4| e8 g8 >c4< r2|` },
    { name: 'ベース', inst: 'tri', vol: 0.8, mml: `o3 c4e4g4c4|c2r2|` }
  ] };
  S.inn = { title: 'やどやでおやすみ', scene: 'ジングル', tempo: 84, loop: false, tail: 2, tracks: [
    { name: 'オルゴール', inst: 'orgel', vol: 0.85, rev: 0.4, mml: `o5 c8f8a8>c8<a8f8g8e8|f8a8>c8f8e4.c8<|f2.r4|` },
    { name: 'ハープ', inst: 'harp', vol: 0.45, rev: 0.4, mml: `o4 (fa>c)2(eg>c)2|(fa>c)2(eg>c)2|(fa>c)1|` }
  ] };
  S.gameover = { title: 'ぜんめつ…', scene: 'ジングル', tempo: 60, loop: false, tail: 2.5, tracks: [
    { name: 'ピアノ', inst: 'piano', vol: 0.9, rev: 0.4, mml: `o5 e4d4<b4g+4|a2.r4|` },
    { name: 'ストリングス', inst: 'strings', vol: 0.45, rev: 0.5, mml: `o4 (<a>ce)2(<b>eg+)2|(<a>ce)1|` },
    { name: 'ベース', inst: 'piano', vol: 0.5, mml: `o2 a2e2|a1|` }
  ] };

  /* ---------- 和: おまつり(民謡の音階) ---------- */
  S.matsuri = { title: 'おまつりだ！', scene: '和・お祭り', tempo: 120, tracks: [
    { name: '篠笛', inst: 'fue', vol: 0.85, rev: 0.3, mml: `o5 r1| L
      a4>c8<a8g4a4|>d4c8<a8>c4<a4|g4a8g8f4d4|f4.g8a2|>d4d8c8d4f4<|>c4<a8g8a4>c4<|a4g8f8g4a8g8|d2.r4|
      >d8d8c8<a8>c4d4<|>f4d8c8d2<|>c4<a8g8a4>c4<|a4.g8f4g4|a4>c4<a4g4|f4g8a8>c4<a4|g4f8d8f4g4|d2.r4|` },
    { name: '三味線', inst: 'shamisen', vol: 0.55, pan: -0.25, mml: `o4 r1| L
      [d8a8>d8<a8]2|[d8a8>d8<a8]2|[c8g8>c8<g8]2|[<f8>c8f8c8]2|[d8a8>d8<a8]2|[c8g8>c8<g8]2|[<g8>d8g8d8]2|[d8a8>d8<a8]2|
      [d8a8>d8<a8]2|[d8a8>d8<a8]2|[c8g8>c8<g8]2|[<f8>c8f8c8]2|[c8g8>c8<g8]2|[<f8>c8f8c8]2|[<g8>d8g8d8]2|[d8a8>d8<a8]2|` },
    { name: '太鼓', kit: 'wa', vol: 0.7, rev: 0.2, pat: `c.......c.......| L
      [k...k.f.k.k.f.f.|]7k.k.k.kkK.K.K...|[k...k.f.k.k.f.f.|]7k.k.k.kkK.K.K...|` },
    { name: '鉦', kit: 'wa', vol: 0.4, pan: 0.3, pat: `................| L [o.h.o.h.o.h.ohh.|]16` }
  ] };

  /* ---------- 和: よるのたけばやし(都節の音階) ---------- */
  S.takebayashi = { title: 'よるのたけばやし', scene: '和・夜', tempo: 66, tracks: [
    { name: '尺八', inst: 'shakuhachi', vol: 0.85, rev: 0.5, mml: `o4 L
      r2b4.a8|b2.r4|>c4.e8f4e4<|>e2.<r4|>f4e4c4<b4|a2b4>c4<|b4.a8f4a4|e1|` },
    { name: '琴', inst: 'koto', vol: 0.55, rev: 0.35, pan: 0.2, mml: `o4 l8 L
      ea b>efe<ba|eab>efe<ba|ab>cefec<b|eab>efe<ba|fab>cfc<ba|ab>cefec<b|fab>cfc<ba|eab>efe<ba|` },
    { name: '低い響き', inst: 'pad', vol: 0.3, rev: 0.5, mml: `o2 L [(eb)1|]8` },
    { name: 'おりん', kit: 'wa', vol: 0.4, rev: 0.6, pat: `L [x...............|................|................|................|]2` }
  ] };

  /* ---------- チップ: ぴこぴこステージ ---------- */
  S.pikopiko = { title: 'ぴこぴこステージ', scene: 'アクション面', tempo: 150, tracks: [
    { name: 'メロディ', inst: 'sq25', vol: 0.75, mml: `o5 L
      e8g8>c4<g8e8c4|a8>c8<a8e8c4e4|f8a8>c8f8c4<a4|d4b8g8d2|e8g8>c4e4d8c8<|a4>c4<a4g4|f8a8f8d8g8b8g8d8|c4e8g8>c4<r4|
      a4.g8f4a4|b4.a8g4b4|>e4<b4g4b4|a2>c4e4<|>f4c8d8c4<a4|b4>d4g4d4<|>e4c4<g4e4|d4g8a8b4>d4<|` },
    { name: 'アルペジオ', inst: 'sq12', vol: 0.35, pan: 0.3, mml: `o4 l16 L
      [ceg>c<]4|[cea>c<]4|[cfa>c<]4|[dgb>d<]4|[ceg>c<]4|[cea>c<]4|[dfa>d<]2[dgb>d<]2|[ceg>c<]4|
      [cfa>c<]4|[dgb>d<]4|[egb>e<]4|[cea>c<]4|[cfa>c<]4|[dgb>d<]4|[ceg>c<]4|[dgb>d<]4|` },
    { name: 'ベース', inst: 'tri', vol: 0.9, mml: `o2 L
      [c8>c8<]4|[a8>a8<]4|[f8>f8<]4|[g8>g8<]4|[c8>c8<]4|[a8>a8<]4|[d8>d8<]2[g8>g8<]2|[c8>c8<]4|
      [f8>f8<]4|[g8>g8<]4|[e8>e8<]4|[a8>a8<]4|[f8>f8<]4|[g8>g8<]4|[c8>c8<]4|[g8>g8<]4|` },
    { name: 'ドラム', kit: 'chip', vol: 0.65, pat: `L
      x.h.s.h.k.khs.h.|[k.h.s.h.k.khs.h.|]6k.h.s.h.s.s.ssss|x.h.s.h.k.khs.h.|[k.h.s.h.k.khs.h.|]6k.h.s.h.s.s.ssss|` }
  ] };

  /* ================= ここから v2 で増えた曲 ================= */

  /* ---------- おみせ(ト長調・のんびり) ---------- */
  S.shop = { title: 'いらっしゃいませ', scene: 'お店', tempo: 108, swing: 0.4, tracks: [
    { name: 'マリンバ', inst: 'marimba', vol: 0.8, room: 0.3, mml: `o5 L
      g8b8>d8<b8a4g4|e8g8b8g8f+4e4|e8g8>c8<g8a4g4|f+8a8>d8c8<b4a4|g8b8>d8<b8>d4<b4|e8g8b8>e8d4<b4|a4>c4<f+4a4|g2.r4|` },
    { name: 'エレピ', inst: 'epiano', vol: 0.45, room: 0.3, pan: 0.2, mml: `o4 L
      r4(gb>d)4r4(gb>d)4|r4(gb>e)4r4(gb>e)4|r4(g>ce)4r4(g>ce)4|r4(f+a>d)4r4(f+a>d)4|r4(gb>d)4r4(gb>d)4|r4(gb>e)4r4(gb>e)4|r4(a>ce)4r4(f+a>d)4|r4(gb>d)4(gb>d)2|` },
    { name: 'ベース', inst: 'bass', vol: 0.6, mml: `o2 L
      g4b4>d4<b4|e4g4b4g4|c4e4g4e4|d4f+4a4f+4|g4b4>d4<b4|e4g4b4>d4<|a4>c4<d4f+4|g4d4g2|` },
    { name: 'ドラム', kit: 'std', vol: 0.4, room: 0.3, pat: `L [khrhkhrh|]7kzrzkhrr|`, step: 8 }
  ] };

  /* ---------- エンディング(ハ長調・ゆったり) ---------- */
  S.ending = { title: 'たびのおわりに', scene: 'エンディング', tempo: 76, tracks: [
    { name: 'フルート', inst: 'flute', vol: 0.8, rev: 0.45, mml: `o5 L
      e4.d8c4e4|d2.g4|c4.<b8a4>c4|<b2.g4|>a4.g8f4a4|g2.e4|f4.e8d4f4|d2.<g4|
      >e4.d8c4g4|g4.f8e4d4|c4.d8e4a4|g2.e4|f4.g8a4>c4|<b2d2|c1|r1|` },
    { name: 'ハープ', inst: 'harp', vol: 0.45, rev: 0.4, pan: 0.25, mml: `L
      o3 c8g8>c8e8g8e8c8<g8|o2 b8>g8>d8g8b8g8d8<g8|o3 a8>e8a8>c8e8c8<a8e8|o3 g8b8>e8g8b8g8e8<b8|
      o3 f8>c8f8a8>c8<a8f8c8|o3 e8g8>c8e8g8e8c8<g8|o3 d8a8>d8f8a8f8d8<a8|o3 g8>d8g8b8>d8<b8g8d8|
      o3 c8g8>c8e8g8e8c8<g8|o2 b8>g8>d8g8b8g8d8<g8|o3 a8>e8a8>c8e8c8<a8e8|o3 g8b8>e8g8b8g8e8<b8|
      o3 f8>c8f8a8>c8<a8f8c8|o3 g8>d8g8b8>d8<b8g8d8|o3 c8g8>c8e8g8e8c8<g8|o3 c8g8>c8e8g2|` },
    { name: 'ストリングス', inst: 'strings', vol: 0.35, rev: 0.5, pan: -0.2, mml: `L
      o4(ceg)1|o3(b>dg)1|o4(cea)1|o3(b>eg)1|o4(cfa)1|o4(ceg)1|o4(dfa)1|o3(b>dg)1|
      o4(ceg)1|o3(b>dg)1|o4(cea)1|o3(b>eg)1|o4(cfa)1|o3(b>dg)1|o4(ceg)1|o4(ceg)1|` },
    { name: 'ベース', inst: 'bass', vol: 0.55, mml: `o2 L
      c1|<b1|>a1|g1|f1|e1|d1|g1|c1|<b1|>a1|g1|f1|g1|c1|c1|` }
  ] };

  /* ---------- うみ(ニ長調・6/8) ---------- */
  S.umi = { title: 'かぜとうみ', scene: '海・船', tempo: 150, bar: 3, tracks: [
    { name: '口笛', inst: 'whistle', vol: 0.75, rev: 0.35, echo: 0.15, mml: `o5 L
      f+4a8>d4<a8|b4.g4.|a4f+8d4f+8|e4.c+4.|d4f+8b4a8|g4.b4.|a4g8e4c+8|d2.|` },
    { name: 'ギター', inst: 'guitar', vol: 0.55, room: 0.35, pan: -0.25, mml: `L
      o3 d8a8>d8f+8d8<a8|o2 g8>d8g8b8g8d8|o3 d8a8>d8f+8d8<a8|o2 a8>e8a8>c+8<a8e8|
      o2 b8>f+8b8>d8<b8f+8|o2 g8>d8g8b8g8d8|o2 a8>e8a8>c+8<a8e8|o3 d8a8>d8f+4.|` },
    { name: 'ベース', inst: 'bass', vol: 0.55, mml: `o2 L d4.a4.|g4.d4.|d4.a4.|a4.e4.|b4.f+4.|g4.d4.|a4.e4.|d2.|` },
    { name: 'シェイカー', kit: 'std', vol: 0.4, step: 8, pat: `L [kzzrzz|]8` }
  ] };

  /* ---------- 和: はるのさくらみち(陽音階) ---------- */
  S.haru = { title: 'はるのさくらみち', scene: '和・春', tempo: 92, tracks: [
    { name: '琴', inst: 'koto', vol: 0.7, rev: 0.35, mml: `o4 L
      d8e8g8a8b4a4|g8a8g8e8d4.r8|e8g8a8b8>d4<b4|a8b8a8g8e2|>d8<b8>d8e8d4<b4|a8b8a8g8e4d4|e8d8e8g8a4b4|g8e8d8e8d2|` },
    { name: '篠笛', inst: 'fue', vol: 0.6, rev: 0.4, pan: 0.2, mml: `o5 L r1|r1|r1|r1|a2.b4|>d2<b2|a2g4e4|d1|` },
    { name: '低い琴', inst: 'koto', vol: 0.4, rev: 0.3, pan: -0.25, mml: `L [o3 (a>d)4r4(a>d)4r4|o3 (g>d)4r4(g>d)4r4|]4` },
    { name: '太鼓と鈴', kit: 'wa', vol: 0.5, rev: 0.25, step: 8, pat: `L [k..ss.r.|k.s.s.z.|]4` }
  ] };

  /* ---------- 和: つきのよる(都節・お月見) ---------- */
  S.tsukimi = { title: 'つきのよる', scene: '和・秋の夜', tempo: 70, tracks: [
    { name: '尺八', inst: 'shakuhachi', vol: 0.85, rev: 0.55, mml: `o4 L
      e2f4e4|d2.r4|a4.b-8a4f4|e1|>d2<b-4a4|f4.e8d4f4|e2b-4a4|a1|` },
    { name: '琵琶', inst: 'biwa', vol: 0.6, rev: 0.4, pan: -0.25, mml: `L
      o3 a4r4(a>e)4r4|o3 d4r4(da)4r4|o3 a4r4(a>e)4r4|o3 e4r4e4r4|o3 d4r4(da)4r4|o3 d4r4(df)4r4|o3 a4r4(a>e)4r4|o3 a2r2|` },
    { name: '笙', inst: 'sho', vol: 0.45, rev: 0.6, pan: 0.2, mml: `o5 L
      (ea>d)1|(dfa)1|(ea>d)1|(ea>e)1|(dfa)1|(dfa)1|(ea>d)1|(ea>d)1|` },
    { name: 'おりん', kit: 'wa', vol: 0.35, rev: 0.7, step: 4, pat: `L [x...|....|]4` }
  ] };

  /* ---------- ゆきのよる(ヘ長調・3拍子) ---------- */
  S.yuki = { title: 'ゆきのよる', scene: '冬・雪', tempo: 96, bar: 3, tracks: [
    { name: 'オルゴール', inst: 'orgel', vol: 0.8, rev: 0.45, mml: `o5 L
      a4.g8f4|g2e4|f4.e8d4|d2.|c4f4a4|b-4a8g8e4|f2.|r2.|` },
    { name: 'グロッケン', inst: 'bell', vol: 0.35, rev: 0.5, pan: 0.3, mml: `L
      o6 r2c4|o5 r2g4|o6 r2d4|o6 r2d4|o6 r2c4|o5 r2g4|o6 r2c4|o6 a2.|` },
    { name: 'ハープ', inst: 'harp', vol: 0.45, rev: 0.4, pan: -0.2, mml: `L
      o3 f4>c4f4|o3 c4g4>e4|o3 d4a4>f4|o2 b-4>f4>d4|o3 f4>c4a4|o3 g4>d4<c4|o3 f4>c4a4|o3 f2.|` },
    { name: 'パッド', inst: 'pad', vol: 0.25, rev: 0.5, mml: `o4 L
      (fa>c)2.|(eg>c)2.|(dfa)2.|(fb->d)2.|(fa>c)2.|(gb->d)2(eg>c)4|(fa>c)2.|(fa>c)2.|` },
    { name: '鈴', kit: 'wa', vol: 0.3, rev: 0.5, step: 4, pat: `L [z..|...|]4` }
  ] };

  /* ---------- かんがえちゅう(パズル・イ ドリア) ---------- */
  S.puzzle = { title: 'かんがえちゅう', scene: 'パズル', tempo: 96, tracks: [
    { name: 'カリンバ', inst: 'kalimba', vol: 0.8, room: 0.4, echo: 0.12, mml: `o5 L
      e8a8>c8<a8b4a4|f+8a8>d8<a8g4f+4|e8a8>c8e8d4c4<|b8a8f+8d8e4f+4|a8>c8<a8f8g4a4|b8>d8<b8g8a4b4|>c4<a4e4a4|a2r2|` },
    { name: 'ピチカート', inst: 'pizz', vol: 0.5, room: 0.3, pan: -0.2, mml: `L
      o3 a4>c4e4c4|o3 d4f+4a4f+4|o3 a4>c4e4c4|o3 d4f+4a4f+4|o3 f4a4>c4<a4|o3 g4b4>d4<b4|o3 a4>c4e4c4|o3 a4e4a2|` },
    { name: 'ベース', inst: 'bass', vol: 0.55, mml: `o2 L a2e2|d2a2|a2e2|d2a2|f2>c2<|g2d2|a2e2|a1|` },
    { name: 'ドラム', kit: 'std', vol: 0.35, room: 0.3, step: 8, pat: `L [k...r.z.|]8` }
  ] };

  /* ---------- ミニゲームだ！(ヘ長調・速く) ---------- */
  S.minigame = { title: 'ミニゲームだ！', scene: 'ミニゲーム', tempo: 160, tracks: [
    { name: 'リード', inst: 'lead', vol: 0.65, room: 0.25, mml: `o5 L
      c8f8a8>c8<a4f4|e8g8>c8<g8e4c4|d8f8a8>d8<a4f4|b-8a8g8f8e8g8>c4<|c8f8a8>c8d8c8<a8f8|g8e8c8e8g4>c4<|d8f8b-8>d8<b-4f4|e8g8>c8<b-8g4e4|` },
    { name: 'エレピ', inst: 'epiano', vol: 0.4, room: 0.25, pan: 0.25, mml: `o4 L
      [r8(fa>c)8]4|[r8(eg>c)8]4|[r8(fa>d)8]4|[r8(fb->d)8]2[r8(eg>c)8]2|[r8(fa>c)8]4|[r8(eg>c)8]4|[r8(fb->d)8]4|[r8(eg>c)8]4|` },
    { name: 'ベース', inst: 'bass', vol: 0.65, mml: `o2 L
      [f8>f8<]4|[c8>c8<]4|[d8>d8<]4|[<b-8>b-8]2[c8>c8<]2|[f8>f8<]4|[c8>c8<]4|[<b-8>b-8]4|[c8>c8<]4|` },
    { name: 'ドラム', kit: 'std', vol: 0.5, pat: `L [k.h.s.hkk.h.s.h.|]7k.h.s.s.ssttmmff|` },
    // ↓ 残りわずかのときだけ(oto.intensity(1))
    { name: 'いそげのハイハット', layer: 1, kit: 'std', vol: 0.35, pat: `L [hhhhhhhhhhhhhhhh|]8` }
  ] };

  /* ---------- 短いジングル(ミニゲーム向け) ---------- */
  S.clear = { title: 'クリア！', scene: 'ジングル', tempo: 150, loop: false, tail: 1.2, tracks: [
    { name: 'リード', inst: 'lead', vol: 0.75, rev: 0.25, mml: `o5 c8e8g8>c8<g8>c8e4|g2.r4|` },
    { name: 'エレピ', inst: 'epiano', vol: 0.45, mml: `o4 r1|(ceg>c)2.r4|` },
    { name: 'ベース', inst: 'bass', vol: 0.6, mml: `o2 c4g4c4e4|c2.r4|` },
    { name: 'ドラム', kit: 'std', vol: 0.5, step: 8, pat: `k.k.s.k.|x.......|` }
  ] };
  S.miss = { title: 'ざんねん…', scene: 'ジングル', tempo: 110, loop: false, tail: 1, tracks: [
    { name: 'メロディ', inst: 'sq25', vol: 0.75, mml: `o4 g4f+4f4e4&|e1|` },
    { name: 'ベース', inst: 'tri', vol: 0.8, mml: `o2 c4<b4b-4a4&|a1|` }
  ] };
  S.treasure = { title: 'たからものをみつけた', scene: 'ジングル', tempo: 130, loop: false, tail: 2, tracks: [
    { name: 'ハープ', inst: 'harp', vol: 0.6, rev: 0.4, mml: `o4 c16e16g16>c16e16g16>c16e16g2|` },
    { name: 'グロッケン', inst: 'bell', vol: 0.4, rev: 0.5, mml: `o6 r2(ceg)2|` },
    { name: 'ストリングス', inst: 'strings', vol: 0.4, rev: 0.5, mml: `o4 r2(ceg>c)2|` }
  ] };
  S.newrecord = { title: 'しんきろく！', scene: 'ジングル', tempo: 150, loop: false, tail: 1.2, tracks: [
    { name: 'リード', inst: 'lead', vol: 0.75, rev: 0.25, mml: `o5 g8g8g8>c4.<b8>c8|e4d4c2|` },
    { name: 'エレピ', inst: 'epiano', vol: 0.45, mml: `o4 (eg>c)1|(gb>d)4(gb>d)4(eg>c)2|` },
    { name: 'ベース', inst: 'bass', vol: 0.6, mml: `o2 c4g4c4g4|g4g4c2|` },
    { name: 'ドラム', kit: 'std', vol: 0.5, step: 8, pat: `k.s.k.s.|k.k.x...|` }
  ] };
  S.gacha = { title: 'ガチャのけっか', scene: 'ジングル', tempo: 140, loop: false, tail: 1, tracks: [
    { name: 'グロッケン', inst: 'bell', vol: 0.45, rev: 0.4, mml: `o5 c8e8g8>c8e2|` },
    { name: 'メロディ', inst: 'sq25', vol: 0.4, mml: `o5 c8e8g8>c8e2|` },
    { name: 'ベース', inst: 'tri', vol: 0.7, mml: `o3 c1|` }
  ] };
  S.gacharare = { title: 'レアがでた！', scene: 'ジングル', tempo: 120, loop: false, tail: 2.5, tracks: [
    { name: 'ハープ', inst: 'harp', vol: 0.55, rev: 0.45, mml: `o4 c16d16e16g16a16>c16d16e16g16a16>c16d16e16g16a16>c16|o5 (ceg)1|` },
    { name: 'コーラス', inst: 'choir', vol: 0.55, rev: 0.5, mml: `r1|o4 (ceg)1|` },
    { name: 'グロッケン', inst: 'bell', vol: 0.4, rev: 0.5, mml: `r1|o6 (ceg>c)1|` },
    { name: 'シンバル', kit: 'std', vol: 0.4, rev: 0.4, step: 4, pat: `....|x...|` }
  ] };

  if (Oto) Oto.addSongs(S);
  root.OtoSongs = S;
  if (typeof module === 'object' && module.exports) module.exports = S;
})(typeof self !== 'undefined' ? self : this);
