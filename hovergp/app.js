// 記録は殻の Shell.createStore (kakugawari:hovergp) の data.app に、もとの鍵の名前 (hovergp_*) のまま文字で持つ。
// 全アプリで localStorage は 1 つなので、もとの鍵には直接書かない。アーティファクトの記録は住所が違うので引き継げない
const store=Shell.createStore({app:APP.id,defaults:{app:{}}});
// 1 回ずつその場で書く。書く前に今の中身を読み直してから自分の鍵だけ変える (古い控えで上書きしない)
const LS={
 fresh(){try{const d=JSON.parse(localStorage.getItem(store.key)||'null');if(d&&typeof d==='object'){if(!d.app||typeof d.app!=='object')d.app={};store.data=d}}catch(e){}},
 getItem(k){const v=store.data.app[k];return typeof v==='string'?v:null},
 setItem(k,v){LS.fresh();store.data.app[k]=String(v);store.flush()},
 removeItem(k){LS.fresh();delete store.data.app[k];store.flush()}
};
'use strict';
const $=id=>document.getElementById(id);
const cv=$('game'),ctx=cv.getContext('2d',{alpha:false});
const TEX=2048,SC=6,INV=1/SC,STEP=10,TW=210,HALF=TW/2,RAIL=24,LAPS=3,MW=26;
const TAU=Math.PI*2;
const wrapA=a=>{a%=TAU;if(a>Math.PI)a-=TAU;if(a<-Math.PI)a+=TAU;return a};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ============ コース ============ */
const COURSES=[
 {id:'neon',deco:'city',name:'ネオンシティ',sub:'夜のビルのあいだをかけぬける',
  pts:[[4500,1500],[7500,1500],[10000,1800],[11000,3500],[10500,5300],[9000,6300],[8700,7700],[10200,8700],[10700,10300],[9400,11100],[6500,11100],[3500,11100],[1700,10400],[1100,8600],[2400,7000],[1500,5200],[1200,3200],[2300,1700]],
  pit:[9.7,10.9],pitSide:-1,
  dash:[[3.9,0],[6.9,-40],[6.9,40],[12.4,0],[14.6,0]],
  jumps:[1.6],mines:[],zones:[],
  pal:{ground:'#120e2c',street:'#1d1844',road:'#5c5a74',railBase:'#16121f',rail:'#ffb020',light:'#fff27a',edge:'#dcdcf0',fog:[38,22,84],skyTop:'#04021a',skyBot:'#4a1f82',night:true}},
 {id:'bay',deco:'sea',name:'サンセットベイ',sub:'夕やけの海ぞいコース',
  pts:[[3000,1600],[6500,1300],[9500,1700],[11000,3300],[10800,5600],[9200,6800],[9600,8600],[11000,10000],[10000,11200],[7200,11000],[5200,9800],[3400,11000],[1500,10400],[1000,8000],[1600,5600],[1000,3600],[1600,2100]],
  pit:[8.15,8.95],pitSide:1,
  dash:[[0.6,0],[3.6,-40],[3.6,40],[7.5,0],[11.6,0],[13.5,0]],
  jumps:[2.5],mines:[],zones:[[4.2,5.0,-HALF,-25,'dirt'],[10.2,10.8,25,HALF,'dirt']],
  pal:{ground:'#1f5e9c',shallow:'#3f95c8',sand:'#ecc77e',road:'#80727c',railBase:'#3a1c2c',rail:'#ff4a6a',light:'#ffe6f2',edge:'#ffffff',fog:[255,150,112],skyTop:'#2a1c5a',skyBot:'#ff9a5a',night:false}},
 {id:'forest',name:'グリーンフォレスト',sub:'森の中のくねくね道',deco:'forest',
  pts:[[3500,1400],[6800,1400],[9300,1300],[10900,2400],[10600,4200],[8800,5000],[7800,6500],[8800,8000],[10600,8600],[11000,10400],[9500,11200],[6800,10900],[4500,11200],[2300,10700],[1300,9000],[2500,7400],[1500,5600],[2300,3900],[1500,2300]],
  pit:[11.1,12.3],pitSide:-1,
  dash:[[0.5,0],[4.5,-40],[4.5,40],[7.5,0],[9.6,0],[13.5,0]],
  jumps:[1.5],mines:[],zones:[[5.3,5.8,-HALF,-10,'dirt'],[15.3,15.8,10,HALF,'dirt']],
  pal:{ground:'#3f8a3a',road:'#7a7268',railBase:'#2a2418',rail:'#ffd23a',light:'#fff8c0',edge:'#f4f0e0',fog:[190,230,200],skyTop:'#4aa8ff',skyBot:'#d8f4ff',night:false}},
 {id:'snow',name:'スノーバレー',sub:'すべる！雪のヘアピン',deco:'snow',grip:0.8,
  pts:[[4000,1500],[7500,1500],[10200,2000],[11000,4200],[10600,6800],[10700,9200],[9600,11000],[7800,10800],[7200,7000],[6100,6200],[5000,7000],[4400,10800],[2600,11100],[1300,9600],[1200,6000],[1400,3200],[2300,1800]],
  pit:[11.3,12.6],pitSide:1,
  dash:[[0.6,-40],[0.6,40],[7.2,0],[10.8,0],[15.6,0]],
  jumps:[4.6],mines:[],zones:[[3.2,4.2,-HALF,HALF,'ice'],[13.3,14.6,-HALF,HALF,'ice']],
  pal:{ground:'#eef3f8',road:'#8a98ac',railBase:'#5a2a34',rail:'#ff3a4a',light:'#ffffff',edge:'#ffffff',fog:[225,238,250],skyTop:'#6aa0d8',skyBot:'#eaf4ff',night:false}},
 {id:'space',name:'スペースリング',sub:'うちゅうの高速コース',deco:'space',
  pts:[[5000,1200],[8500,1200],[10800,2200],[11100,4800],[9400,6000],[9700,8000],[11000,9800],[9600,11200],[6200,11200],[3000,11200],[1300,9800],[1600,7600],[3200,6200],[2000,4700],[1100,2800],[2400,1300]],
  pit:[8.2,9.2],pitSide:-1,
  dash:[[2.5,0],[5.5,-40],[5.5,40],[10.6,0],[13.6,0],[14.6,0]],
  jumps:[0.5,9.6],mines:[],zones:[[7.2,7.9,-HALF,HALF,'wind',1],[1.2,1.9,-HALF,HALF,'wind',-1]],
  pal:{ground:'#05030f',road:'#3a3060',railBase:'#0a0820',rail:'#3cf2ff',light:'#ffffff',edge:'#ff5fd0',fog:[20,10,48],skyTop:'#000006',skyBot:'#1a0a40',night:true}}
];

let course,tex32,N,L,PX,PY,TX,TY,ANG,CURV,fog32,skyline,miniBase,miniT;
function seeded(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

function buildTrack(c){
  const cp=c.pts,n=cp.length,dense=[];
  for(let i=0;i<n;i++){
    const p0=cp[(i-1+n)%n],p1=cp[i],p2=cp[(i+1)%n],p3=cp[(i+2)%n];
    for(let k=0;k<80;k++){const t=k/80,t2=t*t,t3=t2*t;const f=j=>0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3);dense.push([f(0),f(1)])}
  }
  const cum=[0];for(let i=1;i<=dense.length;i++){const a=dense[i-1],b=dense[i%dense.length];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const tot=cum[dense.length],cpF=v=>cum[Math.floor(v*80)%dense.length]/tot;
  if(!c.conv){c.conv=true;c.pit=c.pit.map(cpF);c.dash=c.dash.map(d=>[cpF(d[0]),d[1]]);c.jumps=c.jumps.map(cpF);c.zones=c.zones.map(z=>[cpF(z[0]),cpF(z[1]),...z.slice(2)])}
  const pts=[dense[0]];let prev=dense[0],acc=0;
  for(let i=1;i<=dense.length;i++){
    const cur=dense[i%dense.length];
    let seg=Math.hypot(cur[0]-prev[0],cur[1]-prev[1]);
    while(acc+seg>=STEP){const r=(STEP-acc)/seg;const q=[prev[0]+(cur[0]-prev[0])*r,prev[1]+(cur[1]-prev[1])*r];pts.push(q);prev=q;seg=Math.hypot(cur[0]-prev[0],cur[1]-prev[1]);acc=0}
    acc+=seg;prev=cur;
  }
  const last=pts[pts.length-1];if(Math.hypot(last[0]-pts[0][0],last[1]-pts[0][1])<STEP*0.6)pts.pop();
  N=pts.length;L=N*STEP;
  PX=new Float32Array(N);PY=new Float32Array(N);TX=new Float32Array(N);TY=new Float32Array(N);ANG=new Float32Array(N);CURV=new Float32Array(N);
  for(let i=0;i<N;i++){PX[i]=pts[i][0];PY[i]=pts[i][1]}
  for(let i=0;i<N;i++){const a=(i+1)%N,b=(i-1+N)%N;let tx=PX[a]-PX[b],ty=PY[a]-PY[b];const l=Math.hypot(tx,ty);TX[i]=tx/l;TY[i]=ty/l;ANG[i]=Math.atan2(TY[i],TX[i])}
  for(let i=0;i<N;i++){let m=0;for(let k=5;k<=45;k+=5)m=Math.max(m,Math.abs(wrapA(ANG[(i+k)%N]-ANG[i])));CURV[i]=1-Math.min(0.36,m*0.30)}
}
const nxAt=i=>-TY[i],nyAt=i=>TX[i];
const idxOfS=s=>((Math.floor(s/STEP)%N)+N)%N;

function strokeOffset(g,off,i0,cnt,closed){
  g.beginPath();
  for(let k=0;k<=cnt;k++){const i=(i0+k)%N;const x=PX[i]+nxAt(i)*off,y=PY[i]+nyAt(i)*off;k?g.lineTo(x,y):g.moveTo(x,y)}
  if(closed)g.closePath();g.stroke();
}

function buildTexture(c){
  const P=c.pal,rnd=seeded(c.id==='neon'?7:21);
  const cvs=document.createElement('canvas');cvs.width=cvs.height=TEX;const g=cvs.getContext('2d');
  g.fillStyle=P.ground;g.fillRect(0,0,TEX,TEX);
  const D=c.deco;
  if(D==='forest'||D==='snow'){
    const blot=D==='forest'?['rgba(90,170,70,.35)','rgba(30,90,30,.3)']:['rgba(190,210,235,.5)','rgba(255,255,255,.8)'];
    for(let k=0;k<700;k++){g.fillStyle=blot[k%2];g.beginPath();g.arc(rnd()*TEX,rnd()*TEX,10+rnd()*40,0,TAU);g.fill()}
    const tc=D==='forest'?['#1f5a26','#2e7a34','#3f9a3a']:['#2a5a4a','#3a6e5a','#ffffff'];
    for(let k=0;k<(D==='forest'?5000:1800);k++){const x=rnd()*TEX,y=rnd()*TEX,r=3+rnd()*6;
      g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(x+2,y+2,r,0,TAU);g.fill();
      g.fillStyle=tc[0];g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle=tc[1];g.beginPath();g.arc(x-r*.3,y-r*.3,r*.55,0,TAU);g.fill();
      if(D==='snow'){g.fillStyle=tc[2];g.beginPath();g.arc(x-r*.35,y-r*.35,r*.3,0,TAU);g.fill()}}
  }else if(D==='space'){
    for(let k=0;k<14;k++){const x=rnd()*TEX,y=rnd()*TEX,r=150+rnd()*350;const gr=g.createRadialGradient(x,y,0,x,y,r);const col=rnd()<.5?'120,60,255':'255,60,200';gr.addColorStop(0,`rgba(${col},.22)`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
    for(let k=0;k<6000;k++){g.fillStyle=`rgba(255,255,255,${.3+rnd()*.7})`;const z=rnd()<.9?1:2;g.fillRect(rnd()*TEX,rnd()*TEX,z,z)}
  }else if(D==='city'){
    // まちの道と屋上
    g.fillStyle=P.street;
    for(let v=0;v<TEX;v+=128){g.fillRect(v,0,12,TEX);g.fillRect(0,v,TEX,12)}
    const roofs=['#2a2358','#33296e','#241f4c','#3d3180','#2b3a6e','#4a2a6a'];
    for(let bx=0;bx<TEX;bx+=128)for(let by=0;by<TEX;by+=128){
      const cnt=1+Math.floor(rnd()*3);
      for(let k=0;k<cnt;k++){
        const w=24+rnd()*80,h=24+rnd()*80,x=bx+16+rnd()*(100-w),y=by+16+rnd()*(100-h);
        g.fillStyle=roofs[Math.floor(rnd()*roofs.length)];g.fillRect(x,y,w,h);
        g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,y,w,3);g.fillRect(x,y,3,h);
        for(let q=0;q<6;q++){g.fillStyle=rnd()<.5?'#ffe27a':'#7af3ff';g.fillRect(x+4+rnd()*(w-8),y+4+rnd()*(h-8),3,3)}
      }
    }
  }else{
    for(let k=0;k<2500;k++){g.fillStyle=rnd()<.5?'rgba(255,255,255,.18)':'rgba(255,200,160,.18)';g.fillRect(rnd()*TEX,rnd()*TEX,6+rnd()*18,2)}
  }
  g.save();g.scale(INV,INV);g.lineJoin='round';g.lineCap='round';
  const full=(w,col)=>{g.lineWidth=w;g.strokeStyle=col;strokeOffset(g,0,0,N,true)};
  if(D==='forest')full(TW+RAIL*2+90,'#8a6a40');
  else if(D==='snow')full(TW+RAIL*2+80,'#c4d2e2');
  else if(D==='space'){full(TW+RAIL*2+110,'rgba(60,240,255,.18)');full(TW+RAIL*2+50,'rgba(60,240,255,.3)')}
  else if(D==='sea'){
    full(TW+RAIL*2+520,P.shallow);
    full(TW+RAIL*2+240,P.sand);
    // ヤシの木(上から)
    for(let i=0;i<N;i+=22){for(const sd of[-1,1]){if(rnd()<.45)continue;const o=sd*(HALF+RAIL+60+rnd()*40);const x=PX[i]+nxAt(i)*o,y=PY[i]+nyAt(i)*o;
      g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(x+8,y+8,26,0,TAU);g.fill();
      g.fillStyle='#2f9a4a';for(let a=0;a<6;a++){g.beginPath();g.ellipse(x+Math.cos(a)*14,y+Math.sin(a)*14,16,7,a,0,TAU);g.fill()}
      g.fillStyle='#6a4a2a';g.beginPath();g.arc(x,y,6,0,TAU);g.fill()}}
  }else{
    full(TW+RAIL*2+60,'#0a0818');
  }
  full(TW+RAIL*2,P.railBase);
  g.lineWidth=RAIL*0.45;g.strokeStyle=P.rail;
  strokeOffset(g,HALF+RAIL*0.5,0,N,true);strokeOffset(g,-(HALF+RAIL*0.5),0,N,true);
  g.setLineDash([26,26]);g.strokeStyle=P.light;g.lineWidth=RAIL*0.3;
  strokeOffset(g,HALF+RAIL*0.5,0,N,true);strokeOffset(g,-(HALF+RAIL*0.5),0,N,true);
  g.setLineDash([]);
  full(TW,P.road);
  g.lineWidth=4;g.strokeStyle=P.edge;
  strokeOffset(g,HALF-7,0,N,true);strokeOffset(g,-(HALF-7),0,N,true);
  // ピットレーン
  const i0=Math.floor(c.pit[0]*N),cnt=Math.floor((c.pit[1]-c.pit[0])*N);
  g.lineCap='butt';g.lineWidth=58;g.strokeStyle='#ff4fb0';strokeOffset(g,c.pitSide*(HALF-34),i0,cnt,false);
  g.lineWidth=5;g.strokeStyle='#ffe0f4';g.setLineDash([18,18]);strokeOffset(g,c.pitSide*(HALF-34),i0,cnt,false);
  g.setLineDash([]);g.lineWidth=3;strokeOffset(g,c.pitSide*(HALF-64),i0,cnt,false);
  // スタートライン
  g.save();g.translate(PX[0],PY[0]);g.rotate(ANG[0]);
  for(let a=-HALF,j=0;a<HALF;a+=15,j++)for(let b=0;b<3;b++){g.fillStyle=(j+b)%2?'#111':'#fff';g.fillRect(-22+b*15,a,15,Math.min(15,HALF-a))}
  g.restore();
  // しかけのゾーン
  const zr=seeded(11);
  const zonePath=(i0,cnt,l0,l1)=>{g.beginPath();for(let k=0;k<=cnt;k++){const i=(i0+k)%N;g.lineTo(PX[i]+nxAt(i)*l0,PY[i]+nyAt(i)*l0)}for(let k=cnt;k>=0;k--){const i=(i0+k)%N;g.lineTo(PX[i]+nxAt(i)*l1,PY[i]+nyAt(i)*l1)}g.closePath()};
  for(const z of c.zones){const i0=Math.floor(z[0]*N),cnt=Math.floor((z[1]-z[0])*N),l0=Math.max(z[2],-HALF),l1=Math.min(z[3],HALF);
    if(z[4]==='ice'){zonePath(i0,cnt,l0,l1);g.fillStyle='#b8ecff';g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;
      for(let k=0;k<cnt*3;k++){const i=(i0+Math.floor(zr()*cnt))%N,o=l0+zr()*(l1-l0),x=PX[i]+nxAt(i)*o,y=PY[i]+nyAt(i)*o;g.beginPath();g.moveTo(x,y);g.lineTo(x+TX[i]*30,y+TY[i]*30);g.stroke()}}
    else if(z[4]==='dirt'){zonePath(i0,cnt,l0,l1);g.fillStyle='#8a6638';g.fill();
      for(let k=0;k<cnt*6;k++){const i=(i0+Math.floor(zr()*cnt))%N,o=l0+zr()*(l1-l0);g.fillStyle=zr()<.5?'#6a4a24':'#a8844e';g.beginPath();g.arc(PX[i]+nxAt(i)*o,PY[i]+nyAt(i)*o,4+zr()*8,0,TAU);g.fill()}}
    else if(z[4]==='wind'){zonePath(i0,cnt,l0,l1);g.fillStyle='rgba(120,200,255,.22)';g.fill();g.strokeStyle='rgba(200,240,255,.8)';g.lineWidth=7;g.lineJoin='miter';
      for(let k=4;k<cnt;k+=14)for(const o of[-60,0,60]){const i=(i0+k)%N,x=PX[i]+nxAt(i)*o,y=PY[i]+nyAt(i)*o;g.save();g.translate(x,y);g.rotate(ANG[i]+(z[5]>0?Math.PI/2:-Math.PI/2));g.beginPath();g.moveTo(-10,-14);g.lineTo(6,0);g.lineTo(-10,14);g.stroke();g.restore()}}}
  // ジャンプ台
  for(const jf of c.jumps){const i=Math.floor(jf*N);g.save();g.translate(PX[i],PY[i]);g.rotate(ANG[i]);
    g.fillStyle='#ff7a1a';g.fillRect(-34,-HALF,68,TW);g.fillStyle='#1a1a1a';
    for(let a=-HALF;a<HALF;a+=28){g.beginPath();g.moveTo(-34,a);g.lineTo(-34,a+12);g.lineTo(34,a+26);g.lineTo(34,a+14);g.fill()}
    g.fillStyle='#fff';g.fillRect(30,-HALF,6,TW);g.restore()}
  // ダッシュプレート
  for(const d of c.dash){const i=Math.floor(d[0]*N);const x=PX[i]+nxAt(i)*d[1],y=PY[i]+nyAt(i)*d[1];
    g.save();g.translate(x,y);g.rotate(ANG[i]);g.fillStyle='#6a2c00';g.fillRect(-40,-30,80,60);
    g.strokeStyle='#ffd21a';g.lineWidth=8;g.lineJoin='miter';
    for(let k=0;k<3;k++){const px=-22+k*20;g.beginPath();g.moveTo(px-8,-20);g.lineTo(px+8,0);g.lineTo(px-8,20);g.stroke()}
    g.restore()}
  g.restore();
  const id=g.getImageData(0,0,TEX,TEX),d=id.data;
  for(let i=0;i<d.length;i+=4){const n=(rnd()-.5)*12;d[i]=clamp(d[i]+n,0,255);d[i+1]=clamp(d[i+1]+n,0,255);d[i+2]=clamp(d[i+2]+n,0,255)}
  tex32=new Uint32Array(d.buffer);
  const f=P.fog;fog32=(255<<24|f[2]<<16|f[1]<<8|f[0])>>>0;
}

function buildSkyline(c){
  const P=c.pal,rnd=seeded(5),BW=600,BH=90;
  const s=document.createElement('canvas');s.width=BW;s.height=BH;const g=s.getContext('2d');
  const D=c.deco;
  if(D==='forest'){
    g.fillStyle='#5aa06a';g.beginPath();g.moveTo(0,BH);for(let x=0;x<=BW;x+=10)g.lineTo(x,BH-28-Math.sin(x*0.013)*14-Math.sin(x*0.041)*6);g.lineTo(BW,BH);g.fill();
    g.fillStyle='#2a6a3a';for(let x=0;x<BW;x+=7){const h=10+rnd()*16;g.beginPath();g.moveTo(x-6,BH);g.lineTo(x,BH-h);g.lineTo(x+6,BH);g.fill()}
  }else if(D==='snow'){
    let x=0;while(x<BW){const w=60+rnd()*70,h=40+rnd()*45,tx=x+w/2,ty=BH-h;
      g.fillStyle='#8aa6c8';g.beginPath();g.moveTo(x,BH);g.lineTo(tx,ty);g.lineTo(x+w,BH);g.fill();
      g.fillStyle='#ffffff';g.beginPath();g.moveTo(tx,ty);g.lineTo(tx-w*0.16,ty+h*0.32);g.lineTo(tx,ty+h*0.25);g.lineTo(tx+w*0.16,ty+h*0.32);g.fill();x+=w*0.7}
    g.fillStyle='#dfe8f4';g.fillRect(0,BH-12,BW,12);
  }else if(D==='space'){
    const px=380,py=40;const pg=g.createRadialGradient(px-10,py-10,4,px,py,34);pg.addColorStop(0,'#ffc8f0');pg.addColorStop(1,'#7a2aa8');g.fillStyle=pg;g.beginPath();g.arc(px,py,30,0,TAU);g.fill();
    g.strokeStyle='rgba(255,220,160,.8)';g.lineWidth=3;g.beginPath();g.ellipse(px,py,52,10,-0.25,0,TAU);g.stroke();
    for(let k=0;k<80;k++){g.fillStyle=`rgba(255,255,255,${.4+rnd()*.6})`;g.fillRect(rnd()*BW,rnd()*BH,1,1)}
    g.fillStyle='#6a8aff';g.beginPath();g.arc(120,60,8,0,TAU);g.fill();
  }else if(D==='city'){
    for(let x=0;x<BW;){const w=10+rnd()*26,h=20+rnd()*60;g.fillStyle='#1a1240';g.fillRect(x,BH-h,w,h);
      for(let y=BH-h+4;y<BH-3;y+=5)for(let xx=x+3;xx<x+w-3;xx+=4)if(rnd()<.35){g.fillStyle=rnd()<.7?'#ffd86a':'#7af3ff';g.fillRect(xx,y,1,2)}
      if(h>60){g.fillStyle='#ff3050';g.fillRect(x+w/2,BH-h-3,2,2)}
      x+=w+rnd()*4}
    const g2=g.createLinearGradient(0,BH-14,0,BH);g2.addColorStop(0,'rgba(255,60,172,0)');g2.addColorStop(1,'rgba(255,60,172,.35)');g.fillStyle=g2;g.fillRect(0,BH-14,BW,14);
  }else{
    const sx=420,sy=BH-26;const sg=g.createRadialGradient(sx,sy,4,sx,sy,40);sg.addColorStop(0,'#fffbe0');sg.addColorStop(.35,'#ffd06a');sg.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=sg;g.fillRect(sx-40,sy-40,80,80);
    g.fillStyle='#7a3a7a';g.beginPath();g.moveTo(0,BH);for(let x=0;x<=BW;x+=20)g.lineTo(x,BH-16-Math.sin(x*0.02)*10-Math.sin(x*0.071)*8-(x>80&&x<260?24*Math.sin((x-80)/180*Math.PI):0));g.lineTo(BW,BH);g.fill();
    g.fillStyle='#4a2050';g.fillRect(0,BH-6,BW,6);
  }
  skyline=s;
}

let camZ=1,BASED=1,skyCv,fogGrad,W,H,HOR,FOCAL,CAMH=80,CAMD,floorImg,floor32;
function buildSky(){
  if(!course)return;const P=course.pal;
  skyCv=document.createElement('canvas');skyCv.width=W;skyCv.height=HOR;const g=skyCv.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,HOR);gr.addColorStop(0,P.skyTop);gr.addColorStop(1,P.skyBot);g.fillStyle=gr;g.fillRect(0,0,W,HOR);
  if(P.night){const r=seeded(3);for(let i=0;i<70;i++){g.fillStyle=`rgba(255,255,255,${.3+r()*.7})`;g.fillRect(r()*W,r()*HOR*0.8,1,1)}}
  const f=P.fog,fh=Math.round(H*0.09);
  fogGrad=ctx.createLinearGradient(0,HOR,0,HOR+fh);fogGrad.addColorStop(0,`rgba(${f},1)`);fogGrad.addColorStop(1,`rgba(${f},0)`);
}
function buildMini(){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,PX[i]);y0=Math.min(y0,PY[i]);x1=Math.max(x1,PX[i]);y1=Math.max(y1,PY[i])}
  const s=40/Math.max(x1-x0,y1-y0);miniT={x0,y0,s,ox:(48-(x1-x0)*s)/2,oy:(48-(y1-y0)*s)/2};
  miniBase=document.createElement('canvas');miniBase.width=miniBase.height=48;const g=miniBase.getContext('2d');
  g.fillStyle='rgba(0,0,20,.55)';g.fillRect(0,0,48,48);g.lineWidth=3;g.strokeStyle='#000';g.lineJoin='miter';const path=()=>{g.beginPath();for(let i=0;i<N;i+=4){const p=miniP(PX[i],PY[i]);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.closePath();g.stroke()};
  path();g.lineWidth=1;g.strokeStyle='#fff';path();
}
const miniP=(x,y)=>[Math.round(miniT.ox+(x-miniT.x0)*miniT.s)+.5,Math.round(miniT.oy+(y-miniT.y0)*miniT.s)+.5];

function resize(){
  // 根っこ (100vh) の大きさで決める。iOS のホーム画面では innerHeight が上の安全域ぶん短く渡ることがある
  const rb=document.documentElement.getBoundingClientRect(),vw=rb.width||innerWidth,vhh=rb.height||innerHeight;
  if(!(vw>=1&&vhh>=1))return;
  const a=vhh/vw,port=a>=1;
  if(port){W=270;H=Math.round(270*a)}else{H=300;W=Math.round(300/a)}
  cv.width=W;cv.height=H;
  FOCAL=port?124:150;HOR=Math.round(H*(port?0.30:0.34));
  const py=H*(port?0.56:0.72);BASED=80*FOCAL/(py-HOR);CAMH=80*camZ;CAMD=BASED*camZ;
  floorImg=ctx.createImageData(W,H-HOR);floor32=new Uint32Array(floorImg.data.buffer);
  ctx.imageSmoothingEnabled=false;buildSky();
}
addEventListener('resize',resize);

/* ============ マシンの絵 ============ */
function poly(g,col,pts){g.fillStyle=col;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()}
function makeMachine(body,accent,shape){
  const c=document.createElement('canvas');c.width=64;c.height=30;const g=c.getContext('2d');shape=shape||0;
  if(shape===1){poly(g,accent,[[3,23],[14,15],[50,15],[61,23],[50,26],[14,26]]);poly(g,body,[[13,21],[24,6],[40,6],[51,21],[42,25],[22,25]]);g.fillStyle=accent;g.fillRect(31,0,2,8)}
  else if(shape===2){g.fillStyle=accent;g.beginPath();g.ellipse(7,19,7,6,0,0,TAU);g.ellipse(57,19,7,6,0,0,TAU);g.fill();g.fillRect(7,15,50,8);poly(g,body,[[8,20],[18,7],[46,7],[56,20],[46,25],[18,25]])}
  else if(shape===3){g.fillStyle=accent;g.fillRect(1,12,62,13);g.fillStyle=body;g.fillRect(8,5,48,18);g.fillStyle='#3a3a44';g.fillRect(1,22,62,4)}
  else{poly(g,accent,[[0,21],[9,12],[55,12],[64,21],[53,26],[11,26]]);poly(g,body,[[8,20],[18,7],[46,7],[56,20],[46,25],[18,25]])}
  g.fillStyle='rgba(255,255,255,.4)';g.fillRect(18,8,28,3);
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(10,21,44,4);
  g.fillStyle='#5ff0ff';g.beginPath();g.ellipse(32,9,8,6,0,Math.PI,0);g.fill();
  g.fillStyle='rgba(255,255,255,.8)';g.fillRect(28,5,4,2);
  g.fillStyle='#1a1a22';g.fillRect(13,19,14,6);g.fillRect(37,19,14,6);
  g.fillStyle='#ff8a1a';g.fillRect(15,21,10,3);g.fillRect(39,21,10,3);
  g.fillStyle='#fff3a0';g.fillRect(18,22,4,1);g.fillRect(42,22,4,1);
  return c;
}
const mineImg=(()=>{const c=document.createElement('canvas');c.width=20;c.height=12;const g=c.getContext('2d');
  g.fillStyle='#2a2a30';g.beginPath();g.ellipse(10,8,10,4,0,0,TAU);g.fill();g.fillStyle='#c8203a';g.beginPath();g.ellipse(10,6,7,5,0,Math.PI,0);g.fill();
  g.fillStyle='#ffef6a';g.fillRect(9,1,2,2);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(6,3,3,1);return c})();
const SHEET=new Image();SHEET.src='data:image/png;base64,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';
const SPW=48,SPH=40;
const RIVALS=[['ブルー','#3a7cff','#ffffff'],['レッド','#ff3a4a','#2a2a3a'],['グリーン','#2ad46a','#fff27a'],['ピンク','#ff6ad0','#ffffff'],['パープル','#9a4aff','#3cf2ff']];
const MACHINES=[
 {id:'balance',name:'バランス',body:'#ffd21a',acc:'#ff4a1a',shape:0,vmax:1000,drag:0.9,turn:2.1,grip:5.5,tough:1,boost:750,st:[3,3,3]},
 {id:'speed',name:'スピード',body:'#eef6ff',acc:'#1aa8ff',shape:1,vmax:1090,drag:0.78,turn:1.9,grip:4.6,tough:1.15,boost:780,st:[5,2,2]},
 {id:'grip',name:'グリップ',body:'#c4ff3a',acc:'#2a6a3a',shape:2,vmax:955,drag:1.0,turn:2.5,grip:7.5,tough:1,boost:720,st:[2,5,3]},
 {id:'tough',name:'タフ',body:'#ff8a1a',acc:'#4a2a2a',shape:3,vmax:985,drag:0.88,turn:2.0,grip:6,tough:0.45,boost:900,st:[3,2,5]}
];
MACHINES.forEach(m=>m.img=makeMachine(m.body,m.acc,m.shape));
let mSel=0;try{mSel=clamp(+LS.getItem('hovergp_machine')||0,0,MACHINES.length-1)}catch(e){}
let M=MACHINES[mSel],playerImg=M.img;
const rivalImgs=RIVALS.map(r=>makeMachine(r[1],r[2]));

/* ============ おと ============ */
let AC=null,master,engG,engF,eo1,eo2,bgmBus,noiseBuf,soundOn=true;
try{soundOn=LS.getItem('hovergp_sound')!=='0'}catch(e){}
function initAudio(){
  if(AC){if(AC.state!=='running')AC.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();
  master=AC.createGain();master.gain.value=soundOn?0.8:0;master.connect(AC.destination);
  bgmBus=AC.createGain();bgmBus.gain.value=0.55;bgmBus.connect(master);
  engF=AC.createBiquadFilter();engF.type='lowpass';engF.frequency.value=400;engG=AC.createGain();engG.gain.value=0;
  eo1=AC.createOscillator();eo1.type='sawtooth';eo2=AC.createOscillator();eo2.type='square';eo2.detune.value=-1195;
  eo1.connect(engF);eo2.connect(engF);engF.connect(engG);engG.connect(master);eo1.start();eo2.start();
  noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
}
const mf=m=>440*Math.pow(2,(m-69)/12);
function tone(f,t,dur,type,vol,f2,dest){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+dur+0.02)}
function noise(t,dur,vol,type,f0,f1,dest){if(!AC)return;const s=AC.createBufferSource();s.buffer=noiseBuf;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f0,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
  const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(dest||master);s.start(t);s.stop(t+dur+0.02)}
const now=()=>AC?AC.currentTime:0;
const sfx={
  beep:(hi)=>tone(hi?880:440,now(),hi?0.5:0.22,'square',0.15),
  hit:()=>{noise(now(),0.18,0.5,'bandpass',2400,600);tone(160,now(),0.15,'square',0.12,60)},
  bump:()=>{noise(now(),0.12,0.35,'lowpass',900,200);tone(110,now(),0.12,'triangle',0.2,50)},
  boost:()=>{noise(now(),0.7,0.35,'bandpass',400,4000);tone(220,now(),0.6,'sawtooth',0.07,880)},
  dash:()=>{tone(660,now(),0.25,'square',0.08,1320);noise(now(),0.4,0.25,'highpass',1500,5000)},
  lap:()=>{[72,76,79,84].forEach((m,i)=>tone(mf(m),now()+i*0.08,0.25,'square',0.09))},
  charge:()=>tone(1200+Math.random()*200,now(),0.06,'sine',0.05),
  warn:()=>tone(980,now(),0.12,'square',0.07),
  boom:()=>{noise(now(),1.4,0.8,'lowpass',1200,60);tone(90,now(),1,'sawtooth',0.25,25)},
  jump:()=>{tone(260,now(),0.35,'square',0.08,780);noise(now(),0.3,0.2,'bandpass',800,3000)},
  land:()=>{noise(now(),0.15,0.4,'lowpass',600,120);tone(90,now(),0.12,'triangle',0.2,45)},
  mine:()=>{noise(now(),0.6,0.7,'lowpass',2000,80);tone(140,now(),0.4,'sawtooth',0.2,30)},
  rumble:()=>noise(now(),0.08,0.12,'lowpass',300,120),
  slide:()=>noise(now(),0.18,0.12,'highpass',2500,1200),
  rocket:()=>{tone(300,now(),0.7,'sawtooth',0.1,1400);noise(now(),0.8,0.4,'bandpass',300,5000)},
  goal:()=>{const t=now();[[67,0],[72,.12],[76,.24],[79,.36],[84,.52],[79,.72],[84,.84]].forEach(([m,d],i)=>{tone(mf(m),t+d,i>5?0.9:0.2,'square',0.1);tone(mf(m-12),t+d,i>5?0.9:0.2,'triangle',0.08)})},
  ok:()=>{tone(mf(79),now(),0.12,'square',0.08);tone(mf(84),now()+0.1,0.2,'square',0.08)}
};
// BGM(オリジナルの短いループ)
let bgmTimer=null,bgmNext=0,bgmStep=0;const S16=60/152/4;
const PROG=[[57,60,64],[53,57,60],[55,59,62],[52,55,59]],ARP=[0,1,2,1,2,3,2,1,0,1,2,1,2,3,2,3];
function bgmStart(){if(!AC||bgmTimer)return;bgmNext=AC.currentTime+0.06;bgmStep=0;bgmTimer=setInterval(bgmTick,40)}
function bgmStop(){clearInterval(bgmTimer);bgmTimer=null}
function bgmTick(){while(bgmNext<AC.currentTime+0.15){const bar=Math.floor(bgmStep/16)%4,st=bgmStep%16,ch=PROG[bar],t=bgmNext;
  if(st%2===0)tone(mf(ch[0]-24+(st%4===2?12:0)),t,S16*1.7,'square',0.07,0,bgmBus);
  const m=ARP[st]===3?ch[0]+12:ch[ARP[st]];tone(mf(m+12),t,S16*0.9,'sawtooth',0.03,0,bgmBus);
  if(Math.floor(bgmStep/64)%2===1&&st%4===0)tone(mf(ch[(st/4)%3]+24),t,S16*3.5,'triangle',0.05,0,bgmBus);
  if(st%4===2)noise(t,0.04,0.12,'highpass',7000,0,bgmBus);
  if(st%8===0)tone(120,t,0.14,'sine',0.35,40,bgmBus);
  if(st%8===4)noise(t,0.1,0.18,'bandpass',1800,0,bgmBus);
  bgmNext+=S16;bgmStep++}}
function setSound(on){soundOn=on;try{LS.setItem('hovergp_sound',on?'1':'0')}catch(e){}if(master)master.gain.value=on?0.8:0;$('bSound').textContent='おと：'+(on?'ON':'OFF')}

/* ============ 入力 ============ */
const input={steer:0,brake:false,boost:false,L:false,R:false};
const pad=$('pad'),knob=$('knob');let padId=null;
function padSet(e){const r=pad.getBoundingClientRect();const v=clamp((e.clientX-(r.left+r.width/2))/(r.width*0.28),-1,1);input.steer=Math.sign(v)*Math.pow(Math.abs(v),0.8);knob.style.transform=`translateX(${v*r.width*0.28}px)`}
pad.addEventListener('pointerdown',e=>{padId=e.pointerId;pad.setPointerCapture(e.pointerId);padSet(e);e.preventDefault()});
pad.addEventListener('pointermove',e=>{if(e.pointerId===padId)padSet(e)});
const padEnd=e=>{if(e.pointerId===padId){padId=null;input.steer=0;knob.style.transform=''}};
pad.addEventListener('pointerup',padEnd);pad.addEventListener('pointercancel',padEnd);
function holdBtn(el,key){
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);input[key]=true;el.classList.add('on');e.preventDefault()});
  const up=()=>{input[key]=false;el.classList.remove('on')};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
}
holdBtn($('bBoost'),'boost');holdBtn($('bBrake'),'brake');
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space')input.boost=true;if(e.code==='ArrowDown'||e.code==='KeyS')input.brake=true});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space')input.boost=false;if(e.code==='ArrowDown'||e.code==='KeyS')input.brake=false});
document.addEventListener('gesturestart',e=>e.preventDefault());

/* ============ レース ============ */
let mines=[],state='title',player,cpus,raceT,countT,camX,camY,camA,shake=0,parts=[],msgT=0,flashT=0,lastBoostOk=false,warnT=0,chargeT=0,finishT=0;
function nearest(idx,x,y,win){let best=1e18,bi=idx;for(let k=-win;k<=win;k++){const i=(idx+k+N)%N,dx=x-PX[i],dy=y-PY[i],d=dx*dx+dy*dy;if(d<best){best=d;bi=i}}return bi}

function setZoom(z){camZ=z;CAMH=80*z;CAMD=BASED*z}
function startRace(c){
  setZoom(1);$('goal').classList.add('hide');
  course=c;M=MACHINES[mSel];playerImg=M.img;buildTrack(c);buildTexture(c);buildSkyline(c);buildSky();buildMini();
  const grid=[[-60,-45],[-60,45],[-130,-45],[-130,45],[-200,-45]];
  cpus=RIVALS.map((r,k)=>({name:r[0],col:r[1],img:rivalImgs[k],row:4+k,turn:0,s:grid[k][0],lat:grid[k][1],latT:grid[k][1],v:0,vmax:885+k*20+Math.random()*25,latTimer:2+Math.random()*3,dashCd:0,bob:Math.random()*6,z:0,vz:0,jcd:0}));
  const si=idxOfS(L-200);
  player={x:PX[si]+nxAt(si)*45,y:PY[si]+nyAt(si)*45,a:ANG[si],vx:0,vy:0,steer:0,idx:si,lapBase:-L,P:-200,maxDone:-1,lapTimes:[],lastLapT:0,energy:100,boostT:0,hitCd:0,dashCd:0,lat:45,sl:0,bumpCd:0,boostHeld:false,z:0,vz:0,jumpCd:0,side:0,stall:0,startTried:false,rocket:false,zone:null,lastZone:null,sfxT:0};
  mines=(c.mines||[]).map(m=>{const i=Math.floor(m[0]*N);return{s:m[0]*L,lat:m[1],x:PX[i]+nxAt(i)*m[1],y:PY[i]+nyAt(i)*m[1],alive:true,t:0}});
  camA=player.a;raceT=0;countT=3.6;state='count';parts=[];shake=0;lastBoostOk=false;finishT=0;
  ['title','result'].forEach(id=>$(id).classList.add('hide'));
  ['hud','ctl','bPause','count'].forEach(id=>$(id).classList.remove('hide'));
  $('bBoost').classList.add('off');$('bBoost').textContent='ブースト';$('boostOk').textContent='';
  initAudio();if(engG)engG.gain.setTargetAtTime(0.05,now(),0.1);
  lastCount=4;
}
let lastCount=4;
function showMsg(t,d){$('msg').textContent=t;$('msg').classList.add('on');msgT=d||1.4}
const fmt=t=>{const m=Math.floor(t/60),s=Math.floor(t%60),c=Math.floor((t*100)%100);return `${m}'${String(s).padStart(2,'0')}"${String(c).padStart(2,'0')}`};

function updPlayer(dt){
  const p=player;
  let steer;
  if(state==='race'){
    steer=input.steer;if(keys.ArrowLeft||keys.KeyA)steer=-1;if(keys.ArrowRight||keys.KeyD)steer=1;
    {const ti=(p.idx+12)%N,auto=clamp(wrapA(ANG[ti]-p.a)*2.4-p.lat/120,-1,1),edge=Math.abs(p.lat)>HALF-45;
     steer=Math.abs(steer)<0.15?auto:clamp(steer+auto*(edge?0.5:(Math.abs(steer)>0.7?0.15:0.3)),-1,1)}
  }else if(state==='count'){steer=0}else{const ti=(p.idx+10)%N;steer=clamp(wrapA(ANG[ti]-p.a)*2.2-p.lat/160,-1,1)}
  p.steer+=(steer-p.steer)*Math.min(1,dt*12);
  const side=0;p.side+=(side-p.side)*Math.min(1,dt*10);
  const air=p.z>0;
  const fx=Math.cos(p.a),fy=Math.sin(p.a),spd=Math.hypot(p.vx,p.vy);
  const deep=Math.max(0,(Math.abs(p.steer)-0.6)/0.4),fast=Math.min(1,spd/600);
  let turnK=1.12+0.5*deep*fast;if(air)turnK*=0.5;p.drift=deep*fast;
  p.a+=p.steer*M.turn*turnK*(0.35+0.65*Math.min(1,spd/300))*dt;
  const brake=state==='race'&&input.brake;
  let thrust=state==='count'?0:M.vmax*M.drag*(1-0.08*Math.abs(p.steer))*(p.pinch?0.65:1)*(state==='race'?0.25+0.75*CURV[(p.idx+25)%N]:1);
  if(state==='finish')thrust=520;
  if(brake)thrust=0;
  if(p.stall>0){thrust=0;if(state==='race')p.stall-=dt}
  if(side)thrust*=0.97;
  if(air)thrust*=0.15;
  if(p.boostT>0){thrust+=M.boost;p.boostT-=dt}
  const onIce=p.zone==='ice'&&!air,onDirt=p.zone==='dirt'&&!air;
  const drag=M.drag+(brake?2.4:0)+(onDirt?1.7:0);
  p.vx+=fx*thrust*dt;p.vy+=fy*thrust*dt;
  // L/R よこすべり
  if(side&&!air){p.vx+=-fy*side*560*dt;p.vy+=fx*side*560*dt}
  // よこかぜ
  if(p.zone==='wind'&&state!=='count'){const zi=p.idx,wd=p.windDir||1;p.vx+=nxAt(zi)*wd*430*dt;p.vy+=nyAt(zi)*wd*430*dt}
  let gripK=M.grip*(course.grip||1);if(onIce)gripK*=0.18;gripK*=1-0.35*p.drift;if(air)gripK=0.25;
  const fv=(p.vx*fx+p.vy*fy)*Math.exp(-drag*dt),sv=(-p.vx*fy+p.vy*fx)*Math.exp(-gripK*dt);
  p.vx=fx*fv-fy*sv;p.vy=fy*fv+fx*sv;
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  // ジャンプ中
  if(air){p.vz-=900*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=0;p.vz=0;sfx.land();shake=Math.max(shake,0.35)}}
  p.jumpCd-=dt;
  // ダート・すべりの音
  p.sfxT-=dt;if(p.sfxT<=0&&spd>200){if(onDirt){sfx.rumble();shake=Math.max(shake,0.18);p.sfxT=0.09}else if(p.drift>0.6&&!air&&state==='race'){sfx.slide();p.sfxT=0.22}}
  // コースとの関係
  const i=p.idx=nearest(p.idx,p.x,p.y,24);
  const nx=nxAt(i),ny=nyAt(i);
  let lat=(p.x-PX[i])*nx+(p.y-PY[i])*ny;const along=(p.x-PX[i])*TX[i]+(p.y-PY[i])*TY[i];
  const lim=HALF-11;
  if(Math.abs(lat)>lim){
    const sg=Math.sign(lat),ox=nx*sg,oy=ny*sg,pen=Math.abs(lat)-lim;
    p.x-=ox*pen;p.y-=oy*pen;lat=sg*lim;
    const vn=p.vx*ox+p.vy*oy;
    if(vn>0){p.vx-=ox*vn*1.15;p.vy-=oy*vn*1.15;p.vx*=0.99;p.vy*=0.99;
      p.a+=wrapA(ANG[i]-p.a)*0.25;
      if(p.hitCd<=0&&state==='race'&&vn>60){p.energy-=vn*0.012*M.tough;p.hitCd=0.35;if(vn>80){sfx.hit();shake=Math.min(0.6,0.2+vn/900);sparks(sg,6)}}}
  }
  p.lat=lat;p.hitCd-=dt;p.dashCd-=dt;p.bumpCd-=dt;
  // 周回
  const sl=i*STEP+along;let cand=p.lapBase+sl;
  if(cand-p.P<-L/2){p.lapBase+=L;cand+=L}else if(cand-p.P>L/2){p.lapBase-=L;cand-=L}
  p.P=cand;p.sl=((sl%L)+L)%L;
  const done=Math.floor(p.P/L);
  if(done>p.maxDone&&state==='race'){
    p.maxDone=done;
    if(done>=1){p.lapTimes.push(raceT-p.lastLapT);p.lastLapT=raceT;
      if(done>=LAPS){finishRace();return}
      sfx.lap();showMsg(done===LAPS-1?'ファイナルラップ！':'LAP '+(done+1),1.6)}
  }
  // ダッシュプレート
  for(const d of course.dash){const ds=d[0]*L;let dd=p.sl-ds;if(dd>L/2)dd-=L;if(dd<-L/2)dd+=L;
    if(Math.abs(dd)<32&&Math.abs(lat-d[1])<42&&p.dashCd<=0){p.dashCd=0.6;p.vx+=fx*220;p.vy+=fy*220;p.boostT=Math.max(p.boostT,0.5);sfx.dash();flashT=0.15}}
  // しかけ
  let zn=null;for(const z of course.zones){if(p.sl>z[0]*L&&p.sl<z[1]*L&&lat>z[2]&&lat<z[3]){zn=z;break}}
  p.zone=zn?zn[4]:null;p.windDir=zn?zn[5]:0;
  if(p.zone&&p.zone!==p.lastZone&&state==='race')showMsg({ice:'つるつる！',dirt:'ダート！',wind:'よこかぜ！'}[p.zone],1);p.lastZone=p.zone;
  for(const jf of course.jumps){let dd=p.sl-jf*L;if(dd>L/2)dd-=L;if(dd<-L/2)dd+=L;
    if(Math.abs(dd)<28&&p.z<=0&&p.jumpCd<=0&&fv>200&&state!=='count'){p.vz=110+fv*0.2;p.z=0.5;p.jumpCd=0.8;sfx.jump();if(state==='race')showMsg('ジャンプ！',0.7)}}
  for(const m of mines){if(!m.alive)continue;
    if(p.z<14&&Math.hypot(p.x-m.x,p.y-m.y)<22){m.alive=false;m.t=6;p.vx*=0.45;p.vy*=0.45;p.vz=170;p.z=Math.max(p.z,0.5);
      if(state==='race'){p.energy-=7*M.tough;sfx.mine();shake=1;flashT=0.25;boomAt(30)}}}
  // ピット
  const pr=course.pit;const inPit=p.sl>pr[0]*L&&p.sl<pr[1]*L&&lat*course.pitSide>HALF-66;
  if(inPit&&p.energy<100&&state==='race'){p.energy=Math.min(100,p.energy+45*dt);chargeT-=dt;if(chargeT<=0){chargeT=0.12;sfx.charge()}}
  p.charging=inPit&&p.energy<100;
  // スタートダッシュ
  if(input.boost&&!p.boostHeld&&!p.startTried&&(state==='count'||(state==='race'&&raceT<0.25))){
    p.startTried=true;const r=state==='count'?countT-0.6:-raceT;
    if(r<=0.3){if(state==='count')p.rocket=true;else rocketStart()}else{p.stall=1.0;showMsg('はやすぎ！',1.2);sfx.bump()}}
  // ブースト
  const boostOk=state==='race'&&p.maxDone>=1;
  if(boostOk!==lastBoostOk){lastBoostOk=boostOk;$('bBoost').classList.toggle('off',!boostOk);if(boostOk){showMsg('ブーストOK！',1.4);sfx.ok()}}
  if(input.boost&&!p.boostHeld&&boostOk&&p.boostT<=0.05&&p.energy>14){p.energy-=12;p.boostT=1.2;sfx.boost();flashT=0.12}
  p.boostHeld=input.boost;
  // ぎゃくそう
  if(state==='race'&&spd>150&&(fx*TX[i]+fy*TY[i])<-0.3&&msgT<=0)showMsg('ぎゃくそう！',0.8);
  // エネルギー
  if(p.energy<25&&state==='race'){warnT-=dt;if(warnT<=0){warnT=0.45;sfx.warn()}}
  if(p.energy<=0){p.energy=0;if(!p.pinch&&state==='race'){p.pinch=true;showMsg('ピンチ！ピンクで回復',1.6)}}
  if(p.pinch){p.energy=Math.min(100,p.energy+3*dt);if(p.energy>20)p.pinch=false}
}

function updCpus(dt){
  const p=player,go=state!=='count';
  for(const c of cpus){
    const i=idxOfS(c.s);
    let tgt=go?c.vmax*CURV[i]:0;
    const gap=c.s-p.P;if(gap>500)tgt*=0.9;else if(gap<-700)tgt*=1.07;
    c.v+=(tgt-c.v)*Math.min(1,dt*0.8);c.dashCd-=dt;
    for(const d of course.dash){let dd=(((c.s%L)+L)%L)-d[0]*L;if(Math.abs(dd)<30&&Math.abs(c.lat-d[1])<42&&c.dashCd<=0){c.v+=160;c.dashCd=0.6}}
    const cl=((c.s%L)+L)%L;c.jcd-=dt;
    for(const jf of course.jumps){if(Math.abs(cl-jf*L)<26&&c.z<=0&&c.jcd<=0&&c.v>200){c.vz=110+c.v*0.2;c.z=0.5;c.jcd=0.8}}
    if(c.z>0){c.vz-=900*dt;c.z+=c.vz*dt;if(c.z<0){c.z=0;c.vz=0}}
    c.s+=c.v*dt;
    c.latTimer-=dt;if(c.latTimer<=0&&go){c.latTimer=2+Math.random()*3;c.latT=(Math.random()*2-1)*60}
    // プレイヤーをよける
    const ahead=p.P-c.s;if(ahead>0&&ahead<120&&Math.abs(p.lat-c.lat)<34)c.latT=c.lat+(c.lat>p.lat?40:-40);
    for(const m of mines){if(!m.alive)continue;let a=m.s-cl;if(a<0)a+=L;if(a<260&&Math.abs(c.lat-m.lat)<48)c.latT=m.lat+(c.lat>=m.lat?72:-72)}
    c.latT=clamp(c.latT,-(HALF-22),HALF-22);
    c.lat+=(c.latT-c.lat)*Math.min(1,dt*1.5);c.lat=clamp(c.lat,-(HALF-14),HALF-14);
    const j=idxOfS(c.s),fr=(((c.s%STEP)+STEP)%STEP)/STEP,j2=(j+1)%N;
    c.turn=wrapA(ANG[(j+15)%N]-ANG[j]);c.x=PX[j]+(PX[j2]-PX[j])*fr+nxAt(j)*c.lat;c.y=PY[j]+(PY[j2]-PY[j])*fr+nyAt(j)*c.lat;c.a=ANG[j];c.j=j;
    // ぶつかる
    const dx=p.x-c.x,dy=p.y-c.y,d=Math.hypot(dx,dy);
    if(d<24&&d>0.01){const nx=dx/d,ny=dy/d,pen=24-d;p.x+=nx*pen*0.7;p.y+=ny*pen*0.7;
      c.lat-=(nx*nxAt(j)+ny*nyAt(j))*pen*0.6;
      const rvx=p.vx-TX[j]*c.v,rvy=p.vy-TY[j]*c.v,vn=rvx*nx+rvy*ny;
      if(vn<0){p.vx-=nx*vn*1.4;p.vy-=ny*vn*1.4;c.v+=vn*0.15}
      if(p.bumpCd<=0&&state==='race'){p.bumpCd=0.4;p.energy-=1*M.tough;sfx.bump();shake=0.5;sparks(nx*nxAt(j)+ny*nyAt(j)>0?-1:1,6)}}
  }
}

function sparks(side,n){for(let k=0;k<n;k++)parts.push({x:W/2+side*20,y:H*0.5,vx:side*(40+Math.random()*120),vy:-40-Math.random()*120,life:0.4+Math.random()*0.3,c:Math.random()<.5?'#fff27a':'#ff8a1a',s:2})}
function boom(){for(let k=0;k<60;k++){const a=Math.random()*TAU,v=40+Math.random()*220;parts.push({x:W/2,y:H*0.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:0.6+Math.random()*0.9,c:['#fff27a','#ff8a1a','#ff3a2a','#888'][k%4],s:2+Math.random()*3})}}

function rocketStart(){const p=player;p.rocket=false;p.boostT=1.1;p.vx+=Math.cos(p.a)*320;p.vy+=Math.sin(p.a)*320;showMsg('ロケットスタート！',1.4);sfx.rocket();flashT=0.2}
function boomAt(n){for(let k=0;k<n;k++){const a=Math.random()*TAU,v=40+Math.random()*180;parts.push({x:W/2,y:H*0.52,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:0.4+Math.random()*0.5,c:['#fff27a','#ff8a1a','#ff3a2a'][k%3],s:2+Math.random()*2})}}
function finishRace(){
  state='finish';finishT=0;player.rank=rankOf();sfx.goal();bgmStop();
  $('msg').classList.remove('on');msgT=0;$('count').classList.add('hide');
  $('g2').textContent=player.rank+'位';$('g3').textContent=player.rank===1?'ゆうしょう！':player.rank<=3?'ひょうしょうだい！':'よくがんばった！';
  const G=$('goal');G.classList.remove('hide');G.classList.remove('pop');void G.offsetWidth;G.classList.add('pop');
  $('ctl').classList.add('hide');
}
function retire(){state='retire';finishT=0;player.rank=0;sfx.boom();boom();showMsg('リタイア…',2.5);flashT=0.4;$('ctl').classList.add('hide');if(engG)engG.gain.setTargetAtTime(0,now(),0.1)}
function rankOf(){let r=1;for(const c of cpus)if(c.s>player.P)r++;return r}

function loadBest(){try{return JSON.parse(LS.getItem('hovergp_best2')||'{}')}catch(e){return{}}}
function showResult(){
  bgmStop();if(engG)engG.gain.setTargetAtTime(0,now(),0.1);
  ['hud','ctl','bPause','count','goal'].forEach(id=>$(id).classList.add('hide'));setZoom(1);
  const p=player,R=$('result');R.classList.remove('hide');
  {const mi=document.querySelector('.mcard .mimg');const m=$('rMach');if(mi){m.style.backgroundImage=getComputedStyle(mi).backgroundImage;m.style.backgroundPosition=`${mSel*100/3}% 0`}}
  let html='',nw='';
  if(state==='retire'){$('rTitle').textContent='リタイア';$('rRank').innerHTML='<small>エネルギーぎれ…</small>';html=`<div><span>ピンクのレーンで回復しよう</span></div>`}
  else{
    $('rTitle').textContent=course.name;$('rRank').innerHTML=p.rank+'<small>位</small>';
    const tot=p.lapTimes.reduce((a,b)=>a+b,0),bl=Math.min(...p.lapTimes);
    p.lapTimes.forEach((t,i)=>html+=`<div><span>LAP ${i+1}</span><i></i><span>${t===bl?'★ ':''}${fmt(t)}</span></div>`);
    html+=`<div class="tot"><span>TOTAL</span><i></i><span>${fmt(tot)}</span></div>`;
    const best=loadBest(),b=best[course.id]||{};
    if(!b.time||tot<b.time){b.time=tot;nw+='<div class="newrec">★ ベストタイム更新！</div>'}
    if(!b.lap||bl<b.lap){b.lap=bl;nw+='<div class="newrec">★ ベストラップ更新！</div>'}
    if(!b.rank||p.rank<b.rank)b.rank=p.rank;
    best[course.id]=b;try{LS.setItem('hovergp_best2',JSON.stringify(best))}catch(e){}
  }
  $('rTbl').innerHTML=html;$('rNew').innerHTML=nw;state='result';
}
function toTitle(){
  bgmStop();if(engG)engG.gain.setTargetAtTime(0,now(),0.05);
  state='title';setZoom(1);['hud','ctl','bPause','count','result','goal'].forEach(id=>$(id).classList.add('hide'));$('title').classList.remove('hide');renderTitle();
}
function drawCourseMap(cv,c,col){
  const g=cv.getContext('2d'),P=c.pal,cp=c.pts,n=cp.length,pts=[];
  for(let i=0;i<n;i++){const p0=cp[(i-1+n)%n],p1=cp[i],p2=cp[(i+1)%n],p3=cp[(i+2)%n];
    for(let k=0;k<12;k++){const t=k/12,t2=t*t,t3=t2*t;const f=j=>0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3);pts.push([f(0),f(1)])}}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
  const sc=32/Math.max(x1-x0,y1-y0),ox=(40-(x1-x0)*sc)/2,oy=(40-(y1-y0)*sc)/2,m=p=>[Math.round(ox+(p[0]-x0)*sc),Math.round(oy+(p[1]-y0)*sc)];
  g.fillStyle=c.deco==='snow'?'#4a6a96':P.ground;g.fillRect(0,0,40,40);
  g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<40;y+=2)g.fillRect(0,y,40,1);
  const line=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='miter';g.beginPath();pts.forEach((p,i)=>{const q=m(p);i?g.lineTo(q[0]+.5,q[1]+.5):g.moveTo(q[0]+.5,q[1]+.5)});g.closePath();g.stroke()};
  line(4,'#000');line(2,'#fff');
  const s0=m(pts[0]);g.fillStyle=col;g.fillRect(s0[0]-2,s0[1]-2,4,4);g.fillStyle='#000';g.fillRect(s0[0]-1,s0[1]-1,2,2);
}
function renderTitle(){
  const best=loadBest();
  const SN=['はやさ','まがる','タフ'];
  $('machineList').innerHTML=MACHINES.map((m,i)=>`<button class="mcard${i===mSel?' sel':''}" data-m="${i}"><div class="mimg" style="background-position:${i*100/3}% 0"></div><b>${m.name}</b>${m.st.map((v,k)=>`<div class="st"><span>${SN[k]}</span><i><u style="width:${v*20}%"></u></i></div>`).join('')}</button>`).join('');
  document.querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{initAudio();mSel=+b.dataset.m;try{LS.setItem('hovergp_machine',mSel)}catch(e){}sfx.ok();renderTitle()});
  const CC=['#b06aff','#ff8a4a','#5ad85a','#8ad0ff','#ff5fd0'];
  $('courseList').innerHTML=COURSES.map((c,i)=>{const b=best[c.id];return `<button class="sfc" data-i="${i}" style="--c:${CC[i]}"><canvas width="40" height="40" data-i="${i}"></canvas><div class="ci"><em>COURSE ${i+1}</em><b>${c.name}</b><span>${c.sub}</span></div><div class="cr">${b?'BEST<u>'+fmt(b.time)+'</u>'+(b.rank?b.rank+'位':''):'NO<br>RECORD'}</div></button>`}).join('');
  document.querySelectorAll('.sfc canvas').forEach(cv=>drawCourseMap(cv,COURSES[+cv.dataset.i],CC[+cv.dataset.i]));
  document.querySelectorAll('.sfc').forEach(b=>b.onclick=()=>{initAudio();startRace(COURSES[+b.dataset.i])});
}
$('bSound').onclick=()=>{initAudio();setSound(!soundOn)};
$('bRetry').onclick=()=>startRace(course);
$('bTitle').onclick=toTitle;
let pauseT=0;$('bPause').onclick=()=>{const t=performance.now();if(t-pauseT<1500){toTitle()}else{pauseT=t;showMsg('もう一回おすと やめる',1.5)}};

/* ============ 描画 ============ */
function renderFloor(cx,cy,a){
  const fx=Math.cos(a),fy=Math.sin(a),rx=-fy,ry=fx,rows=H-HOR,half=W/2,bg=fog32,T=tex32;
  let o=0;
  for(let y=0;y<rows;y++){
    const z=CAMH*FOCAL/(y+0.5),k=z/FOCAL;
    let wx=(cx+fx*z-rx*half*k)*INV,wy=(cy+fy*z-ry*half*k)*INV;const sx=rx*k*INV,sy=ry*k*INV;
    for(let x=0;x<W;x++){
      const tx=wx|0,ty=wy|0;
      floor32[o++]=(wx>=0&&wy>=0&&tx<TEX&&ty<TEX)?T[ty*TEX+tx]:bg;
      wx+=sx;wy+=sy;
    }
  }
  ctx.putImageData(floorImg,0,HOR);
}
function render(t){
  const p=player;
  const sk=shake*5;const cx=p.x-Math.cos(camA)*CAMD+(Math.random()-.5)*sk,cy=p.y-Math.sin(camA)*CAMD+(Math.random()-.5)*sk;
  camX=cx;camY=cy;
  ctx.drawImage(skyCv,0,0);
  const BW=skyline.width,off=(((camA/TAU)*BW*2)%BW+BW)%BW;
  for(let x=-off;x<W;x+=BW)ctx.drawImage(skyline,Math.round(x),HOR-skyline.height);
  renderFloor(cx,cy,camA);
  ctx.fillStyle=fogGrad;ctx.fillRect(0,HOR,W,H*0.09);
  // スプライト
  const cfx=Math.cos(camA),cfy=Math.sin(camA),crx=-cfy,cry=cfx,list=[];
  const add=(x,y,img,boost,tilt,bob,isP,z,mine,row,fr)=>{const dx=x-cx,dy=y-cy,f=dx*cfx+dy*cfy;if(f<12)return;const s=dx*crx+dy*cry,sc=FOCAL/f;list.push({f,sx:W/2+s*sc,gy:HOR+CAMH*sc,sc,img,boost,tilt,bob,isP,z:z||0,mine,row,fr})};
  if(state!=='retire'&&state!=='result'||finishT<0.05)add(p.x,p.y,playerImg,p.boostT>0,p.steer*0.05+p.steer*p.drift*0.06,5+Math.sin(t*7)*1,true,p.z,false,mSel,p.steer<-0.35?2:p.steer>0.35?0:1);
  cpus.forEach((c,k)=>add(c.x,c.y,c.img,false,0,5+Math.sin(t*6+c.bob)*1.2,false,c.z,false,c.row,c.turn<-0.12?2:c.turn>0.12?0:1));
  for(const m of mines)if(m.alive)add(m.x,m.y,mineImg,false,0,0,false,0,true);
  list.sort((a,b)=>b.f-a.f);
  for(const s of list){
    if(s.mine){const w=18*s.sc,h=w*12/20;ctx.drawImage(s.img,s.sx-w/2,s.gy-h,w,h);if(Math.sin(t*10)>0){ctx.fillStyle='#ff3a3a';ctx.fillRect(s.sx-1,s.gy-h-2,2,2)}continue}
    const useSp=SHEET.complete&&SHEET.naturalWidth>0&&s.row!=null;
    const w=MW*s.sc*(useSp?1.5:1),h=useSp?w*SPH/SPW:w*30/64,shk=1/(1+s.z/70),sw=MW*s.sc;
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(s.sx,s.gy,sw*0.45*shk,sw*0.1*shk,0,0,TAU);ctx.fill();
    const top=s.gy-(s.bob+s.z)*s.sc-h+(useSp?h*0.12:0);
    ctx.save();ctx.translate(s.sx,top+h/2);ctx.rotate(s.tilt);
    if(s.boost){ctx.fillStyle=`rgba(120,240,255,${0.6+Math.random()*0.4})`;for(const ox of[-0.19,0.19]){ctx.beginPath();ctx.ellipse(ox*w*0.9,h*0.38,w*0.07,h*(0.35+Math.random()*0.35),0,0,TAU);ctx.fill()}}
    if(useSp){ctx.imageSmoothingEnabled=false;ctx.drawImage(SHEET,s.fr*SPW,s.row*SPH,SPW,SPH,-w/2,-h/2,w,h);ctx.imageSmoothingEnabled=false}else ctx.drawImage(s.img,-w/2,-h/2,w,h);ctx.restore();
  }
  // 粒
  for(const q of parts){ctx.fillStyle=q.c;ctx.fillRect(q.x,q.y,q.s,q.s)}
  if(p.zone==='wind'){ctx.strokeStyle='rgba(220,240,255,.55)';ctx.lineWidth=1;for(let k=0;k<10;k++){const y=HOR+Math.random()*(H*0.45),x=Math.random()*W;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(Math.random()<.5?18:-18),y);ctx.stroke()}}
  if(p.charging){ctx.fillStyle=`rgba(255,79,176,${0.12+Math.sin(t*20)*0.08})`;ctx.fillRect(0,0,W,H)}
  if(flashT>0){ctx.fillStyle=`rgba(255,255,255,${Math.min(0.6,flashT*3)})`;ctx.fillRect(0,0,W,H)}
  // スピード線
  const spd=Math.hypot(p.vx,p.vy);
  if(spd>M.vmax*1.05){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;for(let k=0;k<6;k++){const a=Math.random()*TAU,r0=60+Math.random()*40,r1=r0+40;ctx.beginPath();ctx.moveTo(W/2+Math.cos(a)*r0,H*0.45+Math.sin(a)*r0);ctx.lineTo(W/2+Math.cos(a)*r1,H*0.45+Math.sin(a)*r1);ctx.stroke()}}
}

let hudCache={};
function setT(id,v){if(hudCache[id]!==v){hudCache[id]=v;$(id).innerHTML=v}}
function updHud(){
  const p=player;
  setT('rank',`<b>${rankOf()}</b><small>/6</small>`);
  setT('lap',`LAP ${clamp(Math.max(1,p.maxDone+1),1,LAPS)}/${LAPS}`);
  setT('time',fmt(raceT));
  setT('spd',`${Math.round(Math.hypot(p.vx,p.vy)*0.48)}<small>km/h</small>`);
  const e=Math.max(0,p.energy);$('efill').style.width=e+'%';$('ebar').classList.toggle('low',e<25);
  setT('boostOk',p.charging?'⚡ じゅうでん中':'');
  // ミニマップ
  const m=$('mini').getContext('2d');m.clearRect(0,0,48,48);m.drawImage(miniBase,0,0);
  for(const c of cpus){const q=miniP(c.x,c.y);m.fillStyle=c.col;m.fillRect(q[0]-1.5,q[1]-1.5,2,2)}
  const q=miniP(p.x,p.y);m.fillStyle='#000';m.fillRect(q[0]-2.5,q[1]-2.5,4,4);m.fillStyle=(performance.now()/150|0)%2?'#fff27a':'#ff8a1a';m.fillRect(q[0]-1.5,q[1]-1.5,2,2);
}

let lastT=performance.now();
function loop(ts){
  requestAnimationFrame(loop);
  const dt=Math.max(0,Math.min(1/30,(ts-lastT)/1000));lastT=ts; // 1 コマ目は負になることがある (落とし穴の表)
  if(state==='title'||state==='result'||!player)return;
  const t=ts/1000;
  if(state==='count'){
    countT-=dt;const n=Math.ceil(countT-0.6);
    if(n!==lastCount&&n>=1&&n<=3){lastCount=n;$('count').textContent=n;sfx.beep(false)}
    if(countT<=0.6&&lastCount!==0){lastCount=0;$('count').textContent='GO!';sfx.beep(true);state='race';bgmStart();if(player.rocket)rocketStart()}
  }else if(state==='race'){raceT+=dt;if(countT>-1){countT-=dt;if(countT<=-0.4)$('count').classList.add('hide')}}
  if(state==='finish'||state==='retire'){finishT+=dt;if(state==='finish'){const k=Math.min(1,finishT/2.2),e=k*k*(3-2*k);setZoom(1+2.4*e)}if(finishT>(state==='finish'?5:3)){$('goal').classList.add('hide');showResult();return}}
  const sub=2;
  for(let k=0;k<sub;k++){if(state!=='retire')updPlayer(dt/sub);updCpus(dt/sub);if(state==='result')return}
  for(const m of mines)if(!m.alive){m.t-=dt;if(m.t<=0)m.alive=true}
  camA+=wrapA(player.a-camA)*Math.min(1,dt*7);
  shake=Math.max(0,shake-dt*2.5);flashT-=dt;
  if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').classList.remove('on')}
  for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=300*dt;q.life-=dt}parts=parts.filter(q=>q.life>0);
  if(engG&&state!=='retire'){const s=Math.hypot(player.vx,player.vy);eo1.frequency.setTargetAtTime(45+s*0.11,now(),0.05);eo2.frequency.setTargetAtTime(45+s*0.11,now(),0.05);engF.frequency.setTargetAtTime(300+s*1.8,now(),0.05)}
  render(t);updHud();
}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});

setSound(soundOn);resize();renderTitle();requestAnimationFrame(loop);
$('tBuild').textContent='版 '+((window.PWA&&PWA.build)||APP.build);
window.__app={store,LS,get state(){return state},get mSel(){return mSel},get player(){return player},get course(){return course},get raceT(){return raceT}};
