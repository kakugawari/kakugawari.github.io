/* diagram.js — 局面図をキャンバスにかく (画像にして保存・印刷する用)。DOM は ctx だけ使う
 * draw(ctx, E, opt) → {w,h}。E は kit.js の snap() ({b[81], h[2][8], side})。b の番号 i = (段-1)*9 + (9-筋)
 * opt: style "print" (本の図面: 白地に黒線と字) | "wood" (盤の絵と駒の絵)
 *      width (px), flip (後手から見る), last (最後に指したマス i, -1 で無し), title, caption, names [先手,後手],
 *      handText [先手の持駒の字, 後手の…] (詰将棋の「残り全部」など、入れると持駒の並びの代わりに出す), font (駒の字の書体名), board (盤の絵 Image), piece (駒の絵 Image), measure (true なら大きさだけ返す)
 * 盤の絵 board.jpg (780x799) の線の内側は 左 4.487% 右 4.808% 上 5.319% 下 3.504% (鬼しょうぎと同じ値) */
var ShogiDiagram=(function(){
"use strict";
var ONE=["","歩","香","桂","銀","金","角","飛","玉","と","杏","圭","全","","馬","龍"];
var FULL="０１２３４５６７８９",KAN=["","一","二","三","四","五","六","七","八","九"];
function numKan(n){var d="〇一二三四五六七八九";if(n<=1)return "";if(n<10)return d[n];return (n>=20?d[Math.floor(n/10)]:"")+"十"+(n%10?d[n%10]:"");}
function handList(h){var a=[];for(var t=7;t>=1;t--)if(h[t])a.push(ONE[t]+numKan(h[t]));return a;}
// 盤のマス (画面の行 vr, 列 vc) → b の番号。flip なら 180 度まわす
function cellIndex(vr,vc,flip){return flip?(8-vr)*9+(8-vc):vr*9+vc;}

function vtext(ctx,str,x,y,size,font,color){ // たて書き (1 字ずつ)。y は上の端。かいた高さを返す
  ctx.fillStyle=color;ctx.font=size+"px "+font;ctx.textAlign="center";ctx.textBaseline="middle";
  var yy=y;for(var i=0;i<str.length;i++){var c=str[i];if(c===" "){yy+=size*0.45;continue;}ctx.fillText(c,x,yy+size/2);yy+=size*1.02;}
  return yy-y;
}
function pieceGlyph(ctx,p,cx,cy,size,font,color,flipView){
  var t=p&15,gote=p>16,up=gote!==!!flipView; // 画面で逆さにするか
  var nm=t===8?(gote?"玉":"王"):ONE[t];
  ctx.save();ctx.translate(cx,cy);if(up)ctx.rotate(Math.PI);
  ctx.fillStyle=color;ctx.font=size+"px "+font;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(nm,0,size*0.04);
  ctx.restore();
}

function drawPrint(ctx,E,o){
  var W=o.width,font=o.font,ink="#111",s=Math.floor(W/13.2),bw=s*9;
  var titleH=o.title?Math.round(s*0.9):0,capH=o.caption?Math.round(s*0.85):0;
  var numH=Math.round(s*0.5),pad=Math.round(s*0.35);
  var handW=Math.round(s*1.05),x0=pad+handW+Math.round(s*0.25),y0=pad+titleH+numH;
  var hands=[handList(E.h[0]),handList(E.h[1])],names=o.names||["先手","後手"];
  var flip=!!o.flip,right=flip?1:0,left=1-right; // 右に置く持駒 (手前の人)
  var ht=o.handText||[];function handStr(c){return (c?"△":"▲")+names[c]+" 持駒 "+(ht[c]||(hands[c].length?hands[c].join(" "):"なし"));}
  var hs=Math.round(s*0.46),maxLen=Math.max(handStr(0).length,handStr(1).length);
  var handH=maxLen*hs*1.02;
  var H=y0+Math.max(bw,handH)+Math.round(s*0.2)+capH+pad;
  if(o.measure)return {w:W,h:Math.ceil(H)};
  ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);
  if(o.title){ctx.fillStyle=ink;ctx.font="700 "+Math.round(s*0.52)+"px "+font;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(o.title,x0+bw/2,pad+titleH/2);}
  // 筋の数字
  ctx.font=Math.round(s*0.36)+"px "+font;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=ink;
  for(var vc=0;vc<9;vc++){var f=flip?vc+1:9-vc;ctx.fillText(FULL[f],x0+vc*s+s/2,y0-numH/2);}
  for(var vr=0;vr<9;vr++){var r=flip?9-vr:vr+1;ctx.fillText(KAN[r],x0+bw+Math.round(s*0.3),y0+vr*s+s/2);}
  // 最後の手
  if(o.last>=0){for(var vr2=0;vr2<9;vr2++)for(var vc2=0;vc2<9;vc2++)if(cellIndex(vr2,vc2,flip)===o.last){ctx.fillStyle="#e4e4e4";ctx.fillRect(x0+vc2*s,y0+vr2*s,s,s);}}
  // 線
  ctx.strokeStyle=ink;ctx.lineWidth=Math.max(1,s/40);ctx.beginPath();
  for(var k=1;k<9;k++){ctx.moveTo(x0+k*s,y0);ctx.lineTo(x0+k*s,y0+bw);ctx.moveTo(x0,y0+k*s);ctx.lineTo(x0+bw,y0+k*s);}ctx.stroke();
  ctx.lineWidth=Math.max(2,s/14);ctx.strokeRect(x0,y0,bw,bw);
  ctx.fillStyle=ink;[[3,3],[3,6],[6,3],[6,6]].forEach(function(q){ctx.beginPath();ctx.arc(x0+q[1]*s,y0+q[0]*s,Math.max(2,s/18),0,Math.PI*2);ctx.fill();});
  // 駒
  for(var vr3=0;vr3<9;vr3++)for(var vc3=0;vc3<9;vc3++){var p=E.b[cellIndex(vr3,vc3,flip)];if(p)pieceGlyph(ctx,p,x0+vc3*s+s/2,y0+vr3*s+s/2,Math.round(s*0.78),font,ink,flip);}
  // 持駒 (たて書き)。手前の人は右、向こうの人は左
  vtext(ctx,handStr(right),x0+bw+Math.round(s*0.3)+Math.round(s*0.75),y0,hs,font,ink);
  vtext(ctx,handStr(left),pad+handW/2,y0,hs,font,ink);
  if(o.caption){ctx.fillStyle=ink;ctx.font=Math.round(s*0.42)+"px "+font;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(o.caption,x0+bw/2,H-pad-capH/2);}
  return {w:W,h:Math.ceil(H)};
}

function drawWood(ctx,E,o){
  var W=o.width,font=o.font,pad=Math.round(W*0.03),bwImg=W-pad*2-Math.round(W*0.05),bhImg=Math.round(bwImg*799/780);
  var L=0.04487,R=0.04808,T=0.05319,B=0.03504,gw=bwImg*(1-L-R),gh=bhImg*(1-T-B),cw=gw/9,ch=gh/9;
  var titleH=o.title?Math.round(cw*0.9):0,capH=o.caption?Math.round(cw*0.8):0,handH=Math.round(ch*1.05);
  var flip=!!o.flip,names=o.names||["先手","後手"];
  var bx=pad,by=pad+titleH+handH+Math.round(pad*0.5);
  var H=by+bhImg+Math.round(pad*0.5)+handH+capH+pad;
  if(o.measure)return {w:W,h:Math.ceil(H)};
  ctx.fillStyle="#2a2522";ctx.fillRect(0,0,W,H);
  if(o.title){ctx.fillStyle="#f4ead8";ctx.font=Math.round(cw*0.5)+"px "+font;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(o.title,W/2,pad+titleH/2);}
  if(o.board)ctx.drawImage(o.board,bx,by,bwImg,bhImg);else{ctx.fillStyle="#d9a85b";ctx.fillRect(bx,by,bwImg,bhImg);}
  var gx=bx+bwImg*L,gy=by+bhImg*T;
  if(!o.board){ctx.strokeStyle="#222";ctx.lineWidth=1;ctx.beginPath();for(var k=0;k<=9;k++){ctx.moveTo(gx+k*cw,gy);ctx.lineTo(gx+k*cw,gy+gh);ctx.moveTo(gx,gy+k*ch);ctx.lineTo(gx+gw,gy+k*ch);}ctx.stroke();}
  // 筋・段の数字 (盤の右の外)
  ctx.fillStyle="#f4ead8";ctx.font=Math.round(cw*0.3)+"px "+font;ctx.textAlign="center";ctx.textBaseline="middle";
  for(var vr=0;vr<9;vr++){var r=flip?9-vr:vr+1;ctx.fillText(KAN[r],bx+bwImg+Math.round(W*0.025),gy+vr*ch+ch/2);}
  for(var vc=0;vc<9;vc++){var f=flip?vc+1:9-vc;ctx.fillStyle="rgba(40,25,5,.85)";ctx.fillText(String(f),gx+vc*cw+cw/2,by+bhImg*T*0.5);}
  if(o.last>=0)for(var a=0;a<9;a++)for(var b=0;b<9;b++)if(cellIndex(a,b,flip)===o.last){ctx.fillStyle="rgba(255,214,90,.5)";ctx.fillRect(gx+b*cw,gy+a*ch,cw,ch);}
  function piece(p,cx,cy,pw,ph,size){var t=p&15,gote=p>16,up=gote!==flip,nm=t===8?(gote?"玉":"王"):ONE[t];
    ctx.save();ctx.translate(cx,cy);if(up)ctx.rotate(Math.PI);
    if(o.piece){ctx.shadowColor="rgba(45,20,0,.45)";ctx.shadowBlur=pw*0.06;ctx.shadowOffsetY=pw*0.03;ctx.drawImage(o.piece,-pw/2,-ph/2,pw,ph);ctx.shadowColor="transparent";}
    ctx.fillStyle=t>8?"#b3221a":"#111";ctx.font=size+"px "+font;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(nm,0,ph*0.06);ctx.restore();}
  var pw=cw*0.88,ph=Math.min(ch*0.94,pw*149/126);
  for(var vr2=0;vr2<9;vr2++)for(var vc2=0;vc2<9;vc2++){var p=E.b[cellIndex(vr2,vc2,flip)];if(p)piece(p,gx+vc2*cw+cw/2,gy+vr2*ch+ch/2+ch*0.02,pw,ph,Math.round(cw*0.6));}
  // 持駒: 向こうの人は盤の上、手前の人は盤の下に、駒の絵と数で
  function hand(c,y){var top=c===(flip?0:1),hpw=pw*0.82,hph=ph*0.82,x=pad+Math.round(cw*0.2);
    ctx.fillStyle="rgba(255,255,255,.07)";ctx.fillRect(pad,y,bwImg,handH);
    ctx.fillStyle="#f4ead8";ctx.font=Math.round(cw*0.36)+"px "+font;ctx.textAlign="left";ctx.textBaseline="middle";
    var lab=(c?"△":"▲")+names[c];ctx.fillText(lab,x,y+handH/2);x+=ctx.measureText(lab).width+cw*0.35;
    if(o.handText&&o.handText[c]){ctx.fillStyle="#f4ead8";ctx.font=Math.round(cw*0.34)+"px "+font;ctx.fillText("持駒 "+o.handText[c],x,y+handH/2);return top;}
    var any=false;for(var t=7;t>=1;t--){var n=E.h[c][t];if(!n)continue;any=true;
      piece(t+(c?16:0),x+hpw/2,y+handH/2,hpw,hph,Math.round(cw*0.5));
      if(n>1){ctx.fillStyle="#f4ead8";ctx.font="700 "+Math.round(cw*0.32)+"px sans-serif";ctx.textAlign="left";ctx.fillText(String(n),x+hpw*0.92,y+handH*0.78);}
      x+=hpw+(n>1?cw*0.42:cw*0.12);}
    if(!any){ctx.fillStyle="rgba(244,234,216,.6)";ctx.font=Math.round(cw*0.32)+"px "+font;ctx.fillText("持駒なし",x,y+handH/2);}
    return top;}
  hand(flip?0:1,pad+titleH);
  hand(flip?1:0,by+bhImg+Math.round(pad*0.5));
  if(o.caption){ctx.fillStyle="#f4ead8";ctx.font=Math.round(cw*0.4)+"px "+font;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(o.caption,W/2,H-pad-capH/2);}
  return {w:W,h:Math.ceil(H)};
}
function draw(ctx,E,o){o=o||{};o.width=o.width||900;o.font=o.font||'"Zen Antique",serif';if(o.last==null)o.last=-1;
  return o.style==="wood"?drawWood(ctx,E,o):drawPrint(ctx,E,o);}
function measure(E,o){var c={};for(var k in o)c[k]=o[k];c.measure=true;return draw(null,E,c);}
return {draw:draw,measure:measure,handList:handList};
})();
if(typeof module!=="undefined")module.exports=ShogiDiagram;
