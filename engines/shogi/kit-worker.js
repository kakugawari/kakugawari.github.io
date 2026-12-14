/* kit-worker.js — 詰検査を画面とは別の糸で動かす (読んでいるあいだも画面が止まらないように) */
importScripts("core.js","kit.js");
onmessage=function(e){var d=e.data;
  if(d.op==="tsume"){var r=ShogiKit.tsumeCheck(d.sfen,d.opt,function(t,f){postMessage({id:d.id,progress:t,frac:f});});postMessage({id:d.id,result:r});}
  // 感想戦の予備: やねうら王が動かないときに VS水匠の土台の読みで調べる。score は手番から見た値
  if(d.op==="review"){var K=ShogiKit,S=K.core;
    for(var k=0;k<d.list.length;k++){var it=d.list[k];S.setSfen(it.sfen);for(var j=0;j<it.moves.length;j++)S.play(K.usiToMove(it.moves[j]));
      var r=S.think(d.ms,64);postMessage({id:d.id,ply:it.ply,score:r.score,best:r.move?K.toUsi(r.move):"resign",depth:r.depth,nodes:r.nodes});}
    postMessage({id:d.id,done:true});}
};
