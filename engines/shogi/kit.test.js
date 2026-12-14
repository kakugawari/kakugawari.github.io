/* kit.test.js — node --test kit.test.js */
const test=require('node:test'),assert=require('node:assert');
const K=require('./kit.js'),S=K.core;
const lv=(r,key)=>(r.items.find(x=>x.key===key)||{}).level;
test('平手の指し手の数 (perft 30 / 900 / 25470) と SFEN の行き来',()=>{
  K.setPos(K.START);assert.strictEqual(S.perft(1),30);assert.strictEqual(S.perft(2),900);assert.strictEqual(S.perft(3),25470);
  assert.strictEqual(K.toSfen(),K.START);
  const p=K.parsePosition('position startpos moves 7g7f 3c3d');assert.deepStrictEqual(p.moves,['7g7f','3c3d']);
});
test('符号: 日本語・KIF・CSA・USI',()=>{
  K.setPos(K.START);const m=K.usiToMove('7g7f');
  assert.strictEqual(K.toJp(m,-1),'▲７六歩');assert.strictEqual(K.toKif(m,-1),'７六歩(77)');assert.strictEqual(K.toCsa(m),'+7776FU');assert.strictEqual(K.toUsi(m),'7g7f');
  K.setPos('4k4/9/3G1G3/9/9/9/9/9/4K4 b - 1');
  assert.strictEqual(K.toJp(K.usiToMove('6c5b'),-1),'▲５二金左');assert.strictEqual(K.toJp(K.usiToMove('4c5b'),-1),'▲５二金右');
  K.setPos('4k4/9/9/9/9/3SSS3/9/9/4K4 b - 1');
  assert.deepStrictEqual(['6f5e','5f5e','4f5e'].map(u=>K.toJp(K.usiToMove(u),-1)),['▲５五銀左','▲５五銀直','▲５五銀右']);
  K.setPos('4k4/9/4G4/9/3G5/9/9/9/4K4 b - 1');
  assert.strictEqual(K.toJp(K.usiToMove('5c5d'),-1),'▲５四金引');assert.strictEqual(K.toJp(K.usiToMove('6e5d'),-1),'▲５四金上');
  K.setPos('4k4/9/9/9/9/9/2P6/1B7/4K4 b B 1');
  assert.strictEqual(K.toJp(K.usiToMove('B*7g'),-1),'▲７七角');
  K.setPos('4k4/9/9/9/9/9/9/1B7/4K4 b B 1');
  assert.strictEqual(K.toJp(K.usiToMove('B*7g'),-1),'▲７七角打');
  K.setPos('4k4/9/9/9/9/9/2p6/1B7/4K4 b - 1');
  const pr=K.usiToMove('8h3c+');K.setPos('4k4/9/9/9/9/9/9/1B7/4K4 b - 1');
  assert.strictEqual(K.toJp(K.usiToMove('8h3c+'),-1),'▲３三角成');assert.strictEqual(K.toJp(K.usiToMove('8h3c'),-1),'▲３三角不成');
  assert.strictEqual(K.toKif(K.usiToMove('8h3c+'),-1),'３三角成(88)');
});
test('指せない手の理由',()=>{
  K.setPos('4k4/9/9/9/9/9/4P4/9/4K4 b P 1');
  assert.match(K.whyIllegal(K.usiToMove('P*5e')),/二歩/);assert.match(K.whyIllegal(K.usiToMove('P*4a')),/行き所/);
  K.setPos('7lk/9/7G1/9/9/9/9/9/4K4 b P 1');assert.match(K.whyIllegal(K.usiToMove('P*1b')),/打ち歩詰め/);
  K.setPos('4k4/9/9/9/9/9/9/4r4/3GK4 b - 1');assert.match(K.whyIllegal(K.usiToMove('6i6h')),/王手放置/);
  K.setPos('4k4/9/9/9/9/9/9/3r5/4K4 b - 1');assert.match(K.whyIllegal(K.usiToMove('5i5h')),/自分の玉/);
  K.setPos('4k4/9/9/9/9/9/9/9/3GK4 b - 1');assert.match(K.whyIllegal(K.usiToMove('6i6h+')),/成れません/);
  K.setPos('4k4/9/9/9/9/9/9/9/3GK4 b - 1');assert.match(K.whyIllegal(K.usiToMove('6i6g')),/動けません/);
  K.setPos('4k4/4P4/9/9/9/9/9/9/4K4 b - 1');assert.match(K.whyIllegal(K.usiToMove('5b5a')),/成らないと/);
});
test('局面のようす: 詰み・千日手・入玉宣言',()=>{
  K.setPos('4k4/4G4/4P4/9/9/9/9/9/4K4 w - 1');const st=K.status();assert.ok(st.mate);
  K.setPos('4k4/9/9/9/9/9/9/9/4K4 b - 1');for(let i=0;i<3;i++)for(const u of ['5i4i','5a4a','4i5i','4a5a'])S.play(K.usiToMove(u));
  assert.ok(K.status().repetition&&K.status().repetition.draw);
  K.setPos('+R+B+P+P+P+P+P+PK/+P+P1+P5/9/9/9/9/9/9/k8 b RB 1');const ny=K.nyugyoku();assert.ok(ny.ok,JSON.stringify(ny));
});
test('詰検査: よい問題・はじめから王手・不詰・駒余り・余詰・不要駒',()=>{
  let r=K.tsumeCheck('4k4/9/4P4/9/9/9/9/9/9 b G 1');assert.strictEqual(r.verdict,'ok');assert.strictEqual(r.plies,1);assert.deepStrictEqual(r.pvUsi,['G*5b']);
  r=K.tsumeCheck('4k4/4G4/9/9/9/9/9/9/9 b G 1');assert.strictEqual(r.verdict,'ng');assert.strictEqual(lv(r,'incheck'),'ng');
  r=K.tsumeCheck('4k4/9/9/9/9/9/9/9/9 b P 1');assert.strictEqual(lv(r,'mate'),'ng');
  r=K.tsumeCheck('4k4/9/4P4/9/9/9/9/9/9 b GP 1');assert.strictEqual(lv(r,'amari'),'ng');
  r=K.tsumeCheck('4k4/9/4P4/9/9/9/9/9/9 b 2G 1');assert.strictEqual(lv(r,'amari'),'ng');
  r=K.tsumeCheck('4k4/9/4P4/9/9/9/9/9/8B b G 1');assert.strictEqual(lv(r,'fuyo'),'warn');
  r=K.tsumeCheck('5k3/5B3/8R/9/9/9/9/9/9 b RGS 1');assert.strictEqual(lv(r,'yozume'),'ng');assert.ok(r.yozume.some(t=>/１一飛打/.test(t)));
  // 後手が攻め方: まわして調べる
  r=K.tsumeCheck('9/9/9/9/9/9/4p4/9/4K4 w g 1');assert.strictEqual(r.verdict,'ok');assert.strictEqual(lv(r,'flip'),'info');
});
test('詰検査: 問題集 (3〜9手詰) の数題',()=>{
  const T=require('./_problems_ref.js');
  for(const n of [3,5,7,9]){const r=K.tsumeCheck(T[n][0],{ms:6000,altMs:500});assert.strictEqual(r.plies,n);assert.notStrictEqual(r.verdict,'ng');}
});

// ---- 棋譜 (kifu.js) ----
const F=require('./kifu.js');
function randomGame(seed,n){let x=seed;const rnd=()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff;};
  K.core.setSfen(K.START);const ms=[];for(let i=0;i<n;i++){const L=K.legal();if(!L.length)break;const m=L[Math.floor(rnd()*L.length)];ms.push(m);K.core.play(m);}return ms;}
test('kifu: random games roundtrip KIF/KI2/CSA/USI',()=>{
  for(let s=1;s<=40;s++){const ms=randomGame(s,120),G=F.fromMoves(K.START,ms,{"先手":"A","後手":"B"});const want=G.moves.map(e=>e.usi).join(' ');
    for(const [nm,w] of [['kif',F.writeKif],['ki2',F.writeKi2],['csa',F.writeCsa],['usi',F.writeUsi]]){
      const H=F.parse(w(G));assert.equal(H.moves.map(e=>e.usi).join(' '),want,nm+' seed '+s);assert.equal(H.start,G.start);assert.deepEqual(H.notes,[]);}}
});
test('kifu: KIF with 同・打・コメント・投了・時間',()=>{
  const G=F.parse("手合割：平手\n先手：たろう\n手数----指手---------消費時間--\n   1 ７六歩(77)   ( 0:03/00:00:03)\n*感想\n   2 ３四歩(33)\n   3 ２二角成(88)\n   4 同　銀(31)\n   5 ４五角打\n   6 投了\n");
  assert.deepEqual(G.moves.map(e=>e.usi),['7g7f','3c3d','8h2b+','3a2b','B*4e']);assert.equal(G.moves[0].comment,'感想');assert.equal(G.moves[0].sec,3);
  assert.equal(G.result.word,'投了');assert.equal(G.result.winner,0);assert.equal(G.header['先手'],'たろう');
});
test('kifu: 局面図から・駒落ち・指せない手・変化',()=>{
  const H=F.fromMoves('4k4/9/4P4/9/9/9/9/9/8B b G 1',[K.usiToMove('G*5b')]);
  for(const w of [F.writeKif,F.writeKi2,F.writeCsa,F.writeUsi]){const R=F.parse(w(H));assert.equal(R.start,H.start);assert.equal(R.result&&R.result.word,'詰み');}
  const k=F.parse("手合割：香落ち\n   1 ３四歩(33)\n   2 ７六歩(77)\n");assert.equal(k.start,F.HANDI['香落ち']);assert.equal(k.moves.length,2);
  assert.equal(F.parse(F.writeCsa(k)).start,k.start);
  const b=F.parse("   1 ７六歩(77)\n   2 ７五歩(77)\n");assert.equal(b.moves.length,1);assert.match(b.notes[0],/2手目/);
  const v=F.parse("   1 ７六歩(77)\n   2 ３四歩(33)\n\n変化：2手\n   2 ８四歩(83)\n");assert.equal(v.moves.length,2);
  const c=F.parse("V2.2\nPI\n+\n+7776FU,T12\n-3334FU,T3\n%TORYO");assert.equal(c.moves[0].sec,12);assert.equal(c.result.winner,1);
});
