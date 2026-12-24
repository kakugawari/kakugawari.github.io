{
/*CORE*/
const G=9.8,K=G*5/7,CUP_R=0.1075,BALL_R=0.03,VMAX=11.5,PW=2.4,LMAX=1,TSW=2.4;
const spd=L=>VMAX*Math.pow(Math.max(0,L),PW),Lspd=v=>Math.pow(Math.max(0,v)/VMAX,1/PW);
const FR={green:.65,fringe:.95,fair:1.15,mat:1.15,rough:2.8,sand:7};
const SURF_JA={green:'グリーン',fringe:'カラー',fair:'フェアウェイ',mat:'スタート',rough:'ラフ',sand:'バンカー'};
const HOLES=[
 {n:'はじめのいっぽ',par:2,len:14,tee:[0,0],cup:[0,14],fw:6,fair:[[[0,-1.5],[0,15]]],gr:4.2,W:12,y0:-3,y1:18,tilt:[0,.008],bumps:[],bunk:[],pond:[],trees:[[-5,4],[5.2,9],[-5.3,14]],
  tip:'まずは距離感をつかもう。距離は力ではなく「振り幅」で決まる。少しだけ上りなので、カップを少し過ぎるくらいの強さで。'},
 {n:'ななめのグリーン',par:2,len:18,tee:[0,0],cup:[1,18],fw:6,fair:[[[0,-1.5],[0,19]]],gr:4.5,W:13,y0:-3,y1:22,tilt:[-.018,.004],bumps:[],bunk:[[-3.6,20.5,1.3,.9]],pond:[],trees:[[5.5,5],[-5.5,9],[5.6,15]],
  tip:'コース全体が右に向かって下っている。ボールは右へ曲がるので、カップの少し左をねらおう。'},
 {n:'おかのむこう',par:3,len:28,tee:[0,0],cup:[0,28],fw:7,fair:[[[0,-1.5],[0,29]]],gr:4.5,W:15,y0:-3,y1:32,tilt:[0,0],bumps:[[.5,13,4,.45]],bunk:[[4.2,25,1.6,1.1]],pond:[],trees:[[-6,8],[6.2,16],[-6.2,22],[6,3]],
  tip:'まんなかに小さな丘。丘の上りで遅くなり、こえると転がる。まっすぐこえるか、横を回るか考えよう。'},
 {n:'おかのよこみち',par:3,len:30,tee:[0,0],cup:[-1,30],fw:5,fair:[[[0,-1.5],[0,10]],[[0,9],[4.9,12.5],[4.9,15],[-.3,18.5]],[[-.5,17],[-1,31]]],gr:4,W:14,y0:-3,y1:34,tilt:[0,0],bumps:[[-1,33.5,3,.3],[-1.6,13.5,3.6,.5]],bunk:[[2.6,28.5,1.3,1]],pond:[],trees:[[-6,5],[-6.2,21],[6.3,26.5]],
  tip:'まんなかに丘。右側の細いフェアウェイを回るか、丘をこえるか。'},
 {n:'まがりかど',par:3,len:30,tee:[-4,0],cup:[6,26],fw:6,fair:[[[-4,-1.5],[-4,15],[0,22],[7,26.5]]],gr:4,W:22,y0:-3,y1:30,tilt:[.006,0],bumps:[[5,22,3,.2]],bunk:[[9,23,1.2,1.6]],pond:[],trees:[[2,12],[4,15],[1,8.5],[5.5,9],[-9,20],[-8.5,8]],
  tip:'右に曲がるドッグレッグ。木のあいだの近道はラフで転がらないうえ、木に当たると止まる。曲がりかどまで運んでから、グリーンをねらおう。'},
 {n:'くだりざか',par:2,len:20,tee:[0,0],cup:[0,20],fw:6,fair:[[[0,-1.5],[0,21]]],gr:4.5,W:13,y0:-3,y1:27,tilt:[.006,-.022],bumps:[],bunk:[[0,25.3,2.5,1]],pond:[],trees:[[-5.4,6],[5.4,12],[-5.5,18]],
  tip:'ずっと下り坂。下りは思ったより止まらない。振り幅を小さめにして、カップの手前で止めるくらいのつもりで。'},
 {n:'ふたこぶ',par:3,len:36,tee:[0,0],cup:[0,36],fw:7,fair:[[[0,-1.5],[0,37]]],gr:4.5,W:15,y0:-3,y1:40,tilt:[0,0],bumps:[[-2,12,3.5,.4],[2.5,21,3.5,.4],[0,36,3.2,-.18]],bunk:[[4.6,33,1.3,1.2]],pond:[],trees:[[6,6],[-6.2,18],[6.3,27],[-6,32]],
  tip:'こぶがふたつ。こぶとこぶのあいだを通すと転がりやすい。カップのまわりはすこしくぼんでいて、寄せればボールが集まってくる。'},
 {n:'すなのしま',par:3,len:32,tee:[0,0],cup:[1.5,32],fw:6,fair:[[[0,-1.5],[0,27],[1.5,29]]],gr:4,W:15,y0:-3,y1:36,tilt:[.012,0],bumps:[[4.5,33.5,2.5,.25]],bunk:[[-3.5,31,1.6,2.4],[5.6,31,1.4,2.2],[-1.6,27.3,2,.9]],pond:[],trees:[[-6,6],[6.2,12],[-6.1,19]],
  tip:'グリーンをバンカーがかこむ。手前は右側があいている。グリーンは右が高く、左へ曲がる。'},
 {n:'40メートル',par:3,len:40,tee:[0,0],cup:[-1,40],fw:7,fair:[[[0,-1.5],[1.5,14],[-1.5,28],[-1,41]]],gr:4.5,W:16,y0:-3,y1:44,tilt:[0,.006],bumps:[[2,8,4,.3],[-3.5,33,3,.25]],bunk:[[3,37.5,1.4,1]],pond:[],trees:[[6.5,22],[6.3,30],[-6.8,6],[-6.5,36]],
  tip:'最終ホール、40メートル。S字のフェアウェイ。1打目は入れようとせず、グリーンに寄せて2打で入れるパーをねらおう。'}
];
function build(d){
 const H=Object.assign({},d);
 H.tee={x:d.tee[0],y:d.tee[1]};H.cup={x:d.cup[0],y:d.cup[1]};
 H.bx0=-d.W/2;H.bx1=d.W/2;H.by0=d.y0;H.by1=d.y1;
 H.bumps=d.bumps.map(([x,y,r,h])=>({x,y,r,h}));
 H.bunk=d.bunk.map(([x,y,rx,ry])=>({x,y,rx,ry}));
 H.pond=d.pond.map(([x,y,rx,ry])=>({x,y,rx,ry}));
 H.trees=d.trees.map(([x,y])=>({x,y}));
 H.mat=d.mat!==false;
 return H;
}
function segD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=t<0?0:t>1?1:t;return Math.hypot(px-ax-dx*t,py-ay-dy*t)}
function inE(e,x,y){const a=(x-e.x)/e.rx,b=(y-e.y)/e.ry;return a*a+b*b<1}
function surf(H,x,y){
 if(x<H.bx0||x>H.bx1||y<H.by0||y>H.by1)return'ob';
 for(const p of H.pond)if(inE(p,x,y))return'water';
 for(const b of H.bunk)if(inE(b,x,y))return'sand';
 const dc=Math.hypot(x-H.cup.x,y-H.cup.y);
 if(dc<H.gr)return'green';
 if(dc<H.gr+.7)return'fringe';
 if(H.mat&&Math.abs(x-H.tee.x)<1.2&&Math.abs(y-H.tee.y)<.9)return'mat';
 for(const pl of H.fair)for(let i=0;i<pl.length-1;i++)if(segD(x,y,pl[i][0],pl[i][1],pl[i+1][0],pl[i+1][1])<H.fw/2)return'fair';
 return'rough';
}
function hgt(H,x,y){let h=H.tilt[0]*x+H.tilt[1]*y;for(const b of H.bumps){const dx=x-b.x,dy=y-b.y;h+=b.h*Math.exp(-(dx*dx+dy*dy)/(b.r*b.r))}return h}
function grad(H,x,y){let gx=H.tilt[0],gy=H.tilt[1];for(const b of H.bumps){const dx=x-b.x,dy=y-b.y,e=b.h*Math.exp(-(dx*dx+dy*dy)/(b.r*b.r))*(-2/(b.r*b.r));gx+=e*dx;gy+=e*dy}return[gx,gy]}
// one physics step. returns 'roll' | 'stop' | 'cup' | 'ob' | 'water'
function step(H,b,dt){
 const s=surf(H,b.x,b.y);
 if(s==='ob'||s==='water')return s;
 const g=grad(H,b.x,b.y),ax=-K*g[0],ay=-K*g[1],fr=FR[s];
 const sp=Math.hypot(b.vx,b.vy),px=b.x,py=b.y;
 if(sp<0.02){
  const sa=Math.hypot(ax,ay);
  if(sa<=fr){b.vx=0;b.vy=0;return'stop'}
  const k=(sa-fr)/sa;b.vx+=ax*k*dt;b.vy+=ay*k*dt;
 }else{
  b.vx+=ax*dt;b.vy+=ay*dt;
  const s2=Math.hypot(b.vx,b.vy),dec=fr*dt;
  if(s2<=dec){b.vx=0;b.vy=0}else{const f=(s2-dec)/s2;b.vx*=f;b.vy*=f}
 }
 b.x+=b.vx*dt;b.y+=b.vy*dt;
 for(const t of H.trees){const dx=b.x-t.x,dy=b.y-t.y,d=Math.hypot(dx,dy),R=0.35+BALL_R;
  if(d<R&&d>0){const nx=dx/d,ny=dy/d;b.x=t.x+nx*R;b.y=t.y+ny*R;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.55*vn*nx;b.vy-=1.55*vn*ny;b.vx*=.8;b.vy*=.8;b.tree=true}}}
 const c=H.cup,d=b.nc?9:segD(c.x,c.y,px,py,b.x,b.y);
 if(d<CUP_R){
  if(!b.lip){
   const spn=Math.hypot(b.vx,b.vy)||1e-6,ux=(b.x-px)/(Math.hypot(b.x-px,b.y-py)||1),uy=(b.y-py)/(Math.hypot(b.x-px,b.y-py)||1),off=Math.min(d,Math.abs((c.x-px)*uy-(c.y-py)*ux)),vcap=1.9*Math.sqrt(Math.max(0,1-(off/CUP_R)**2))+0.26;
   if(spn<vcap){b.x=c.x;b.y=c.y;b.entry=spn;b.entryD=off/CUP_R;return'cup'}
   b.lip=true;b.lipped=true;
   let nx=b.x-c.x,ny=b.y-c.y;const nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
   let vx=b.vx/spn*.7+nx*.35,vy=b.vy/spn*.7+ny*.35;const vl=Math.hypot(vx,vy);
   b.vx=vx/vl*spn*.75;b.vy=vy/vl*spn*.75;
  }
 }else if(d>CUP_R*1.6)b.lip=false;
 return'roll';
}
function sim(H,x,y,ang,L,dt){
 dt=dt||1/120;const b={x,y,vx:spd(L)*Math.cos(ang),vy:spd(L)*Math.sin(ang)};
 for(let t=0;t<40;t+=dt){const r=step(H,b,dt);
  if(r==='cup')return{cup:true,x:b.x,y:b.y,v:b.entry,off:b.entryD};
  if(r==='ob'||r==='water')return{pen:r,x:b.x,y:b.y};
  if(r==='stop')return{x:b.x,y:b.y,tree:b.tree};}
 return{x:b.x,y:b.y};
}
function zoneOf(H0,x,y){
 const H=Object.assign(Object.create(H0),{pond:[],trees:[]}),c=H.cup,D=Math.hypot(c.x-x,c.y-y)||.01,ux=(c.x-x)/D,uy=(c.y-y)/D;
 const along=L=>{const b={x,y,vx:spd(L)*ux,vy:spd(L)*uy,nc:true};for(let t=0;t<40;t+=1/120){const r=step(H,b,1/120);if(r==='ob'||r==='water')return 99;if(r==='stop')break}return(b.x-x)*ux+(b.y-y)*uy-D};
 let lo=0,hi=LMAX;if(along(hi)<.3)lo=hi;else for(let i=0;i<13;i++){const m=(lo+hi)/2;if(along(m)>=.3)hi=m;else lo=m}
 const Lc=(lo+hi)/2,hw=Math.max(.025,Lc*Math.max(.3,D*.08)/(D*4.8));
 return[Math.max(0,Lc-hw),Math.min(LMAX,Lc+hw)];
}
function Lof(t){return LMAX*Math.min(1,Math.pow(Math.max(0,t)/TSW,1.35))}
function analyze(H,sx,sy,fx,fy){
 const c=H.cup,D0=Math.hypot(c.x-sx,c.y-sy)||0.01,ux=(c.x-sx)/D0,uy=(c.y-sy)/D0,nx=-uy,ny=ux;
 const along=(fx-sx)*ux+(fy-sy)*uy-D0,lat=(fx-sx)*nx+(fy-sy)*ny;
 let ss=0,w=0;for(let i=1;i<=10;i++){const t=i/10,g=grad(H,sx+(c.x-sx)*t,sy+(c.y-sy)*t);ss+=(g[0]*nx+g[1]*ny)*t;w+=t}ss/=w;
 return{D0,along,lat,ss,dh:hgt(H,c.x,c.y)-hgt(H,sx,sy),r:Math.hypot(c.x-fx,c.y-fy)};
}
async function planShot(H,x,y,pause){
 const base=Math.atan2(H.cup.y-y,H.cup.x-x),Ls=[];for(let i=1;i<=46;i++)Ls.push(LMAX*i/46);
 const score=r=>r.cup?-100+Math.abs(r.v-1)+2*r.off:r.pen?1000:Math.hypot(r.x-H.cup.x,r.y-H.cup.y)+(r.tree?1:0);
 const all=[];let n=0;
 for(let da=-26;da<=26;da+=1){const a=base+da*Math.PI/180;for(const L of Ls){const r=sim(H,x,y,a,L);all.push({sc:score(r),a,L,r});if(pause&&++n%150===0)await pause()}}
 if(!all.some(c=>c.r.cup)){for(let da=30;da<=330;da+=10){const a=base+da*Math.PI/180;for(let i=2;i<Ls.length;i+=3){const r=sim(H,x,y,a,Ls[i]);all.push({sc:score(r),a,L:Ls[i],r});if(pause&&++n%150===0)await pause()}}}
 all.sort((p,q)=>p.sc-q.sc);
 const top=all.slice(0,24);
 for(const c of top){let risk=0;for(const[da,f]of[[1.2,1],[-1.2,1],[0,1.03],[0,.97]]){const r=sim(H,x,y,c.a+da*Math.PI/180,Math.min(LMAX,c.L*f));if(r.pen)risk+=3;else if(!c.r.cup)risk+=Math.max(0,score(r)-c.sc)*.15}c.adj=c.sc+risk}
 top.sort((p,q)=>p.adj-q.adj);let best=top[0];const b0=best;
 if(pause)await pause();
 for(let da=-1;da<=1.001;da+=.2)for(let dl=-.03;dl<=.0301;dl+=.006){const a=b0.a+da*Math.PI/180,L=Math.min(LMAX,Math.max(.005,b0.L+dl)),r=sim(H,x,y,a,L),sc=score(r);if(sc<best.sc&&(r.cup||!b0.r.cup)){const r2=sim(H,x,y,a+1.2*Math.PI/180,L),r3=sim(H,x,y,a-1.2*Math.PI/180,L);if(!r2.pen&&!r3.pen)best={sc,a,L,r}}}
 return best;
}
// CPUの腕: 読んだ向き・振り幅をすこしずらす。ただし OB になる打ち方はしない
// (振り幅のずれは距離に大きくひびくので、そのままだと長いホールで OB が続く)
function cpuMiss(H,x,y,a,L,lv,rand){
 rand=rand||Math.random;
 const gauss=()=>Math.sqrt(-2*Math.log(1-rand()))*Math.cos(2*Math.PI*rand());
 const safe=(a,L)=>!sim(H,x,y,a,L,1/240).pen;
 for(let i=0;i<20;i++){const s={a:a+gauss()*lv.a*Math.PI/180,L:Math.max(.005,Math.min(LMAX,L*(1+gauss()*lv.d)))};if(safe(s.a,s.L))return s}
 for(let f=1;f>.2;f-=.05)if(safe(a,L*f))return{a,L:L*f};
 return{a,L};
}
/*ENDCORE*/

// ---------- advice ----------
const m1=v=>v.toFixed(1)+'m';
function breakAdv(sh){
 const side=sh.lat>0?'左':'右';
 if(Math.abs(sh.face)>=.8&&(sh.face>0)===(sh.lat<0))return'はらう指が'+(sh.face>0?'右':'左')+'にずれて、ボールも'+side+'に出た。クラブはまっすぐ引いて、まっすぐ前へ出そう。';
 if(Math.abs(sh.ss)<0.004)return'ほぼまっすぐのラインで'+side+'に外れた。ボールの後ろからカップまでの線をイメージして、クラブの面(フェース)をその線に直角に合わせよう。';
 if(sh.lat*sh.ss<0)return'低い側(アマライン)に外れた。曲がりを多めに読んで、高い側から入っていくイメージで。曲がりはボールが遅くなるカップの近くで大きくなる。';
 return'高い側(プロライン)に外れた。外すならこっちが正解。強さが合っていれば、曲がりを少しだけ少なく読もう。';
}
function adviceFor(sh){
 if(sh.pen==='water')return'池に入って1打罰。池は転がってこえられないので、まわり道のルートを使うのも立派な作戦。';
 if(sh.pen==='ob')return'OBで1打罰。強く打つほど、少しの向きのずれが大きくなる。長い距離ほど、打つ前に向きをていねいに合わせよう。';
 if(sh.holed){
  if(sh.D0>=10)return'ロングショットが入った!ねらいと距離感がぴったりそろった一打。';
  if(sh.D0>=3)return'ナイスイン!ラインの読みと強さがばっちり。';
  return'しっかり入れた!短い距離は、カップの奥の壁に当てるつもりで打つと方向がぶれにくい。';
 }
 const up=sh.dh/sh.D0>0.006,down=sh.dh/sh.D0<-0.006;
 const pre='カップまで あと<b>'+m1(sh.r)+'</b>。';
 if(sh.endS==='sand')return pre+'バンカーの砂はほとんど転がらない。次は振り幅を大きめにして、まず砂から出すことを考えよう。';
 if(sh.tree)return pre+'木に当たった。近道をねらうより、広いフェアウェイを使うほうがミスしても安全。';
 if(sh.lip&&sh.r<1.5)return pre+'カップのふちに当たってこぼれた。強すぎるとカップに入らない。強さは「カップを50cm過ぎる」くらいが目安。';
 if((sh.startS==='rough'||sh.startS==='sand')&&sh.along<-1)return pre+'ラフや砂は転がらない。芝の長いところから打つときは、グリーンより振り幅を大きく。';
 if(sh.D0>10){
  if(sh.r<=1.2)return pre+'ナイス寄せ!長い距離は入れようとするより、カップのまわり半径1mの円に止めるつもりで打つと、次の1打で入れやすい。';
  if(sh.along<-1)return pre+(up?'上りは思ったより手前で止まる。':'')+'ショート。距離は力ではなく「振り幅」で作ろう。テンポは同じまま、振り幅を少し大きく。';
  if(sh.along>1)return pre+(down?'下りは止まりにくい。':'')+'オーバー。テンポは同じまま、振り幅を少し小さく。';
  return pre+breakAdv(sh);
 }
 if(sh.along<-0.05)return pre+(up?'上りは届きにくい。':'')+'ショート。カップに届かないボールは入らない。カップを少し(50cmくらい)過ぎる強さで打とう。';
 if(sh.along>0.9)return pre+(down?'下りで強すぎた。下りは振り幅を小さく、カップの手前で止めるくらいのつもりで。':'強すぎ。外れても返しが1m以内に残る強さ(50cmオーバーくらい)が目安。');
 return pre+breakAdv(sh);
}
function scoreName(st,par){if(st===1)return'ホールインワン!';const d=st-par;return d<=-3?'アルバトロス!':d===-2?'イーグル!':d===-1?'バーディー!':d===0?'パー':d===1?'ボギー':d===2?'ダブルボギー':d===3?'トリプルボギー':'+'+d}
const plus=n=>n===0?'±0':(n>0?'+':'')+n;

// ---------- state ----------
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),gv=$('gv');let GL=null,glKey='';
let W=1,Hh=1,dpr=1;
function resize(){const r=$('stage').getBoundingClientRect();W=Math.max(1,r.width);Hh=Math.max(1,r.height);dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);gv.width=cv.width;gv.height=cv.height;glKey=''}
const ro=new ResizeObserver(resize);ro.observe($('stage'));resize();
// アプリ置き場(kakugawari.github.io)では 殻の Shell.createStore に しまう。アーティファクトでは localStorage
const SHS=(typeof Shell!=='undefined'&&Shell.createStore)?Shell.createStore({app:'parkgolf',defaults:{kv:{}}}):null;
const store=SHS?{get(k,d){const v=SHS.data.kv[k];return v===undefined?d:v},set(k,v){SHS.data.kv[k]=v;SHS.save()}}:{get(k,d){try{const v=localStorage.getItem('pg1-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('pg1-'+k,JSON.stringify(v))}catch(e){}}};
const S={mode:'title',phase:'idle',hi:0,H:null,ball:{x:0,y:0,vx:0,vy:0},start:{x:0,y:0},aim:Math.PI/2,L:0,swT:0,strokes:0,scores:[],shots:[],hints:3,
 showSlope:store.get('slope',true),whole:false,trail:[],hint:null,onBrush:false,startBrush:false,acc:0,t:0,pracSlope:0,pracD:5,pracLog:[],busy:false,vs:null,cpu:null,gen:0,holeOver:false,turnT:0,turnNext:null,lv:store.get('cpulv','mid')==='strong'?'strong':'mid'};
const cam={x:0,y:-2,z:1.5,yaw:Math.PI/2,pitch:.3,F:500};
const rnd=(()=>{let s=12345;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();

// ---------- sound ----------
let AC=null;
function ac(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC}
function tone(f,t0,type,vol,dur){const a=AC;if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
function noise(dur,vol,fq){const a=AC;if(!a)return;const n=Math.floor(a.sampleRate*dur),buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=fq;g.gain.value=vol;src.connect(f).connect(g).connect(a.destination);src.start()}
const sfx={putt(){noise(.04,.6,3000);tone(1200,0,'triangle',.12,.05)},cup(){tone(1500,0,'sine',.22,.25);tone(2200,.07,'sine',.16,.3);tone(1000,.16,'triangle',.14,.5)},splash(){noise(.6,.5,900)},tick(){tone(700,0,'sine',.05,.04)},tree(){tone(180,0,'square',.08,.08)}};

// ---------- hud ----------
const ruler=$('ruler');
ruler.insertAdjacentHTML('beforeend',[...Array(11)].map((_,i)=>`<div class="tk" style="left:${i*10}%;height:${i%2?8:14}px"></div>`+(i%2||i===0||i===10?'':`<div class="lb" style="left:${i*10}%">${i*10}</div>`)).join(''));
function setMeter(L){const p=Math.min(100,L/LMAX*100);const z=S.zone;$('zone').classList.toggle('in',!!z&&L>=z[0]&&L<=z[1]);$('fill').style.width=p+'%';$('head').style.left=p+'%';$('lval').innerHTML=Math.round(L*100)+'<small>cm</small>'}
function updHud(){
 const H=S.H;
 const V=S.mode==='play'&&S.vs;$('strokes').hidden=!!V;$('vsbar').hidden=!V;$('pad').classList.toggle('cpu',cpuTurn());
 if(V){const h=V.p.map((p,i)=>{const n=i===V.cur?S.strokes:p.strokes;return`<div class="${i===V.cur?'now':''}">${dot(p)}<b>${p.name}</b><span>${n}だ</span><small>合計${total(p)+(S.holeOver?0:n)}</small></div>`}).join('');if($('vsbar').innerHTML!==h)$('vsbar').innerHTML=h}
 if(S.mode==='play'&&H){$('hinfo').textContent=`ホール${S.hi+1}/9・パー${H.par}・${H.len}m`;$('strokes').textContent=S.strokes+'だ'}
 else if(S.mode==='prac'){$('hinfo').textContent=`きょりかん練習・${['たいら','のぼり','くだり','よこ'][S.pracSlope]}`;$('strokes').textContent='目標 '+S.pracD+'m'}
 else{$('hinfo').textContent='パークゴルフ';$('strokes').textContent=''}
 $('bHint').textContent='ヒント'+(S.mode==='play'?S.hints:'');
 $('bHint').disabled=S.mode!=='play'||S.hints<=0||cpuTurn();$('bCard').disabled=S.mode!=='play';
 $('bSlope').classList.toggle('on',S.showSlope);$('bWhole').classList.toggle('on',S.whole);
 const can=S.phase==='aim'&&!S.busy;$('pad').classList.toggle('off',!(can||S.phase==='swing'));$('left').disabled=!can;$('right').disabled=!can;
}
let coachTimer=0;
function say(html,ms){$('ctext').innerHTML=html;$('coach').hidden=false;clearTimeout(coachTimer);coachTimer=setTimeout(()=>$('coach').hidden=true,ms||11000)}
$('coach').addEventListener('click',()=>$('coach').hidden=true);
let msgTimer=0;function flash(t,col){const m=$('msg');m.textContent=t;m.style.color=col||'';m.classList.add('on');clearTimeout(msgTimer);msgTimer=setTimeout(()=>m.classList.remove('on'),1400)}
function cupIn(t,sub){const e=$('cupin'),cs=['#ffe14a','#ff7a1f','#8dff3a','#ff3d9e','#2ad8ff','#fff'];let h=`<span class="w">${t}</span>`+(sub?`<span class="s">${sub}</span>`:'');
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2+Math.random()*.3,r=90+Math.random()*70;h+=`<i style="background:${cs[i%cs.length]};--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r*.75).toFixed(0)}px;animation-delay:${(Math.random()*.12).toFixed(2)}s"></i>`}
 e.innerHTML=h;e.hidden=false;S.cupInOn=true;placeCupIn()}
function hideCupIn(){$('cupin').hidden=true;S.cupInOn=false}
function placeCupIn(){if(!S.cupInOn||!S.H)return;const c=S.H.cup,p=P(c.x,c.y,hv(c.x,c.y)+.15),e=$('cupin');let x=W/2,y=Hh*.4;if(p){x=Math.max(W*.3,Math.min(W*.7,p[0]));y=Math.max(Hh*.3,Math.min(Hh*.5,p[1]-24))}e.style.left=x+'px';e.style.top=y+'px'}

// ---------- overlay ----------
const ART_TITLE=`<img class="art" src="img/title.jpg" width="800" height="400" alt="">`;
const ART_BRUSH=`<svg class="art" viewBox="0 0 400 120" aria-hidden="true" style="background:#e8f3dc"><rect y="92" width="400" height="28" fill="#6db04a"/><g stroke="#2a3550" stroke-width="3" stroke-linecap="round"><line x1="200" y1="92" x2="182" y2="76"/><line x1="200" y1="92" x2="188" y2="72"/><line x1="200" y1="92" x2="195" y2="70"/><line x1="200" y1="92" x2="200" y2="69"/><line x1="200" y1="92" x2="205" y2="70"/><line x1="200" y1="92" x2="212" y2="72"/><line x1="200" y1="92" x2="218" y2="76"/></g><circle cx="200" cy="44" r="28" fill="#ff6a13" stroke="#d14e00" stroke-width="2"/><circle cx="191" cy="36" r="8" fill="#fff" opacity=".6"/><text x="242" y="60" font-size="18" fill="#1d2a1f" font-weight="800">ボール(6cm)</text><text x="230" y="88" font-size="16" fill="#1d2a1f">丸いブラシ(約1cm)</text></svg>`;
function show(html,sheet){hideCupIn();$('card').innerHTML=html;$('ov').className=sheet?'sheet':'';$('ov').hidden=false;$('card').scrollTop=0}
function hide(){$('ov').hidden=true}
function scoreTable(){
 const pars=HOLES.map(h=>h.par);
 if(S.vs){const cells=p=>HOLES.map((h,i)=>{const v=p.scores[i];return`<td class="${v==null?'':v<h.par?'d':v>h.par?'u':''}">${v==null?'':v}</td>`}).join('');
  return`<table class="sc"><tr><th>ホール</th>${HOLES.map((h,i)=>`<th>${i+1}</th>`).join('')}<th>計</th></tr><tr><td>パー</td>${pars.map(p=>`<td>${p}</td>`).join('')}<td>24</td></tr>${S.vs.p.map(p=>`<tr><td>${dot(p)}${p.name}</td>${cells(p)}<td><b>${total(p)||''}</b></td></tr>`).join('')}</table><p class="sub">緑はパーより少なく、赤は多かったホール。</p>`}
 const sc=S.scores;
 let tot=0,pt=0;const cells=HOLES.map((h,i)=>{const v=sc[i];if(v!=null){tot+=v;pt+=h.par}const c=v==null?'':v<h.par?'d':v>h.par?'u':'';return`<td class="${c}">${v==null?'':v}</td>`}).join('');
 return`<table class="sc"><tr><th>ホール</th>${HOLES.map((h,i)=>`<th>${i+1}</th>`).join('')}<th>計</th></tr><tr><td>パー</td>${pars.map(p=>`<td>${p}</td>`).join('')}<td>24</td></tr><tr><td>だすう</td>${cells}<td><b>${tot||''}</b></td></tr></table><p class="sub">ここまで ${tot}だ(${plus(tot-pt)})。緑はパーより少なく、赤は多かったホール。</p>`;
}
function titleScreen(){
 S.mode='title';S.phase='idle';S.vs=null;S.cpu=null;S.gen++;if(!S.H){S.H=build(HOLES[0]);decorate(S.H);S.ball={x:0,y:0,vx:0,vy:0}}S.whole=false;snapCam();updHud();
 const best=store.get('best',null);
 show(`${ART_TITLE}<h1>パークゴルフ</h1><p>クラブは木のクラブ1本。ボールは直径6cm、カップは直径約21cm。9ホール・パー24。振り幅で距離をつくろう。ゲージの黄色い枠が目安。</p>${best?`<p class="sub">ベスト: ${best}だ(${plus(best-24)})</p>`:''}<div class="btns"><button class="pri" data-a="round">9ホールであそぶ</button><button class="vsgo" data-a="vs">対戦する（ふたり・CPU）</button><button data-a="prac">きょりかん練習</button><button data-a="tips">上達のコツ</button></div><h3>あそびかた</h3><ul class="sub"><li>コースを左右になぞると、ねらいの向きが変わる。行きたい場所をタップしてもいい。ものさしの横の ◀ ▶ で細かく合わせる。</li><li>「かたむき」をオンにすると、グリーンにます目が出て、白い点が低いほうへ流れる。</li><li>下の赤いスイングエリアに指をおいて下へ引くと振りかぶる。引いた長さが振り幅になる。</li><li>ゲージの黄色い枠は、カップを少し過ぎる振り幅の目安。</li><li>そのまま上へはらうと打ち抜く。まっすぐ上へはらうと、まっすぐ転がる。</li><li>はらう前に指をはなすと、打つのをやめられる。</li></ul>`);
}
function tipsScreen(){
 show(`<h2>上達のコツ</h2><p class="sub">パークゴルフやゴルフのパットでよく言われる考え方です。</p>
<div class="tip"><b>クラブ1本で打ち分ける</b><br>パークゴルフは木のクラブ1本で回る。遠くも近くも、同じテンポのまま振り幅で打ち分ける。</div>
<div class="tip"><b>距離は振り幅で作る</b><br>力かげんで調整すると毎回ばらつく。テンポ(リズム)はいつも同じにして、振り上げる大きさで距離を変える。</div>
<div class="tip"><b>まっすぐ引いて、まっすぐ出す</b><br>クラブの面(フェース)はねらった線に直角のまま。引くときも打つときも線の上を動かす。このアプリでは、指をまっすぐ下へ引いて、まっすぐ上へはらう。</div>
<div class="tip"><b>振り幅は左右同じくらい</b><br>振り上げた分だけ前にも振る。ボールに当てて止めたり、ゆるめたりしない。</div>
<div class="tip"><b>カップを少し過ぎる強さ</b><br>届かないボールは入らない。50cmくらい過ぎる強さだと、カップのふちで曲がりにくく、外れても返しが短い。</div>
<div class="tip"><b>長い距離は「寄せる」</b><br>10mをこえたら、カップを中心に半径1mの円に止めるつもりで。次の1打で入れやすくなる。</div>
<div class="tip"><b>ラインは低い側から見る</b><br>ボールの後ろ、カップの後ろ、そして低い側から見ると傾きがわかりやすい。上りか下りかを先に決める。</div>
<div class="tip"><b>曲がりはカップの近くで大きい</b><br>ボールは遅くなるほど傾きに負けて曲がる。読むときは最後の1〜2mを特によく見る。</div>
<div class="tip"><b>外すなら高い側(プロライン)</b><br>低い側(アマライン)に外れたボールは、最初から入る見こみがない。曲がりは多めに読む。</div>
<div class="tip"><b>上りはしっかり、下りはやさしく</b><br>下りは止まりにくく、曲がりも大きくなる。</div>
<div class="tip"><b>芝の長さで転がりが変わる</b><br>グリーンはよく転がり、フェアウェイ、ラフ、砂の順に止まりやすい。</div>
<div class="tip"><b>体は止めて、肩でふりこ</b><br>頭と下半身を動かさず、肩と腕の三角形をゆらすようにストローク。打ったあともすぐに顔を上げない。</div>
<h3>おすすめ練習</h3><ul><li><b>はしごドリル</b>: 3m・6m・9mを順に打ち、それぞれ前のボールより遠く、目標の手前で止める。距離感が育つ。</li><li><b>時計ドリル</b>: カップのまわり1mに4〜8球を時計のように置き、ぐるっと全部入れる。いろいろな曲がりに強くなる。</li><li><b>振り幅メモ</b>: 平らなところで、振り幅40cm・50cm・60cmが何m転がるかを測って覚える。この中の「きょりかん練習」でもできる。</li></ul><div class="btns"><button class="pri" data-a="title">もどる</button></div>`);
}
function holeIntro(){
 const H=S.H;
 show(`<p class="sub">ホール ${S.hi+1} / 9</p><h2>${H.n}</h2><p class="big">パー${H.par} ・ ${H.len}m</p>${S.vs?`<p>${dot(me())}${me().name}から打つ</p>`:''}<div class="btns"><button class="pri" data-a="go">スタート</button></div>`,true);
}
function pracIntro(){
 S.mode='prac';S.phase='idle';S.vs=null;S.cpu=null;S.gen++;updHud();
 const names=['たいら','のぼり','くだり','よこ'];
 show(`<h2>きょりかん練習</h2><p>グリーンの上で、カップまでの距離を打ち分ける練習。何cm振ると何m転がるか、自分の基準を作ろう。</p><p class="sub">かたむき</p><div class="btns two">${names.map((n,i)=>`<button data-a="ps${i}" class="${S.pracSlope===i?'sel':''}">${n}</button>`).join('')}</div><div class="btns"><button class="pri" data-a="pgo">はじめる</button><button data-a="title">もどる</button></div>`);
}

// ---------- 対戦 (ふたりで交代 / CPU) ----------
// 打つ順はパークゴルフと同じ: 1打目は前のホールで打数が少なかった人から。そのあとはカップから遠い人から
const CPU_LV={mid:{n:'ふつう',a:2,d:.045},strong:{n:'つよい',a:1.3,d:.027}};
const me=()=>S.vs?S.vs.p[S.vs.cur]:null;
const cpuTurn=()=>!!(S.vs&&S.mode==='play'&&me().cpu);
const aiming=()=>S.phase==='aim'||S.phase==='swing'||S.phase==='cpu';
const total=p=>p.scores.reduce((a,b)=>a+b,0);
function startVs(cpu){
 const mk=(name,col,isCpu)=>({name,col,cpu:isCpu,ball:{x:0,y:0},strokes:0,scores:[],hints:3,done:false,brush:true});
 S.vs={cpu,p:cpu?[mk('あなた',BCOL[0],false),mk('CPU',BCOL[4],true)]:[mk('1P',BCOL[0],false),mk('2P',BCOL[4],false)],cur:0,honor:[0,1]};
 S.mode='play';S.shots=[];loadHole(0);
}
function vsSave(){const p=me();p.ball={x:S.ball.x,y:S.ball.y};p.strokes=S.strokes;p.hints=S.hints;p.brush=S.onBrush}
function vsLoad(i){const V=S.vs;V.cur=i;const p=V.p[i];S.ball={x:p.ball.x,y:p.ball.y,vx:0,vy:0};S.strokes=p.strokes;S.hints=p.hints;S.ballCol=p.col;S.onBrush=p.brush;S.hint=null;S.trail=[];aimAtCup()}
function vsNext(){
 const V=S.vs,c=S.H.cup,rest=V.honor.filter(i=>!V.p[i].done);if(!rest.length)return null;
 const tee=rest.find(i=>V.p[i].strokes===0);if(tee!=null)return tee;
 const far=i=>Math.hypot(c.x-V.p[i].ball.x,c.y-V.p[i].ball.y);
 return rest.reduce((a,i)=>far(i)>far(a)+1e-9?i:a,rest[0]);
}
function startTurn(i,quiet){
 vsLoad(i);const p=me();S.phase=p.cpu?'cpu':'aim';
 if(!quiet)flash(p.name+'のばん',p.col[0]);
 if(p.cpu)cpuThink();
 updHud();
}
// 打った球が止まった(カップ・OBのあとも) → 次の人へ
function vsAfterShot(holed){
 const p=me();vsSave();
 if(holed)p.done=true;
 else if(p.strokes>=S.H.par+5){p.done=true;flash(`${p.name}は ${p.strokes}だで おわり`,p.col[0])}
 const nx=vsNext();
 if(nx===S.vs.cur){startTurn(nx,true);return}
 if(nx==null&&holed){vsHoleEnd();return}
 S.phase='turn';S.turnT=0;S.turnNext=nx;updHud();
}
function cpuThink(){
 const H=S.H,b=S.ball,gen=S.gen,job={t:0,stage:'think',plan:null},lv=CPU_LV[S.vs.cpu]||CPU_LV.mid;S.cpu=job;
 const miss=(a,L)=>cpuMiss(H,b.x,b.y,a,L,lv);
 // ゲームをやめたら(タイトルに戻るなど)、考えるのも打ち切る
 const pause=()=>new Promise((ok,ng)=>setTimeout(()=>gen===S.gen?ok():ng(new Error('cancel')),0));
 pause().then(()=>planShot(H,b.x,b.y,pause)).then(best=>{job.plan=miss(best.a,best.L)}).catch(e=>{
  if(gen!==S.gen)return;console.error(e);const z=zoneOf(H,b.x,b.y);job.plan=miss(Math.atan2(H.cup.y-b.y,H.cup.x-b.x),(z[0]+z[1])/2)});
}
// CPUの手番: 考える → 向きを合わせる → 振りかぶる → 打つ (見ていてわかる速さで)
function cpuStep(dt){
 const c=S.cpu;if(!c)return;c.t+=dt;const ease=k=>k*k*(3-2*k);
 if(c.stage==='think'){if(c.plan&&c.t>=.9){c.stage='aim';c.t=0;c.a0=S.aim;c.da=Math.atan2(Math.sin(c.plan.a-S.aim),Math.cos(c.plan.a-S.aim))}}
 else if(c.stage==='aim'){S.aim=c.a0+c.da*ease(Math.min(1,c.t/.6));if(c.t>=.8){c.stage='back';c.t=0}}
 else{S.L=c.plan.L*ease(Math.min(1,c.t/.8));setMeter(S.L);if(c.t>=1){S.L=c.plan.L;setMeter(S.L);S.face=0;S.cpu=null;strike()}}
}
const dot=p=>`<i class="bd" style="background:${p.col[0]}"></i>`;
function vsHoleEnd(){
 const V=S.vs,H=S.H,par=HOLES.slice(0,S.hi+1).reduce((a,h)=>a+h.par,0);
 S.phase='done';S.holeOver=true;V.p.forEach(p=>p.scores[S.hi]=p.strokes);updHud();
 const[a,b]=V.p,win=a.strokes===b.strokes?null:a.strokes<b.strokes?a:b;
 if(win)V.honor=win===a?[0,1]:[1,0];
 const row=p=>`<p class="big">${dot(p)}${p.name}　${p.strokes}だ <span class="sub">${p.ball.x===H.cup.x&&p.ball.y===H.cup.y?scoreName(p.strokes,H.par):'ギブアップ'} ・ 合計${total(p)}だ(${plus(total(p)-par)})</span></p>`;
 const lastHole=S.hi===HOLES.length-1;
 show(`<p class="sub">ホール ${S.hi+1} ・ パー${H.par}</p><h2>${win?win.name+'のホール！':'ひきわけ'}</h2>${row(a)}${row(b)}<div class="btns"><button class="pri" data-a="${lastHole?'end':'next'}">${lastHole?'けっかを見る':'つぎのホールへ'}</button><button data-a="card">スコアカード</button></div>`);
}
function vsRoundEnd(){
 const[a,b]=S.vs.p,ta=total(a),tb=total(b),win=ta===tb?null:ta<tb?a:b;
 show(`<h2>${win?win.name+'のかち！':'ひきわけ！'}</h2><p class="big">${dot(a)}${a.name} ${ta}だ　${dot(b)}${b.name} ${tb}だ</p>${scoreTable()}<div class="btns two"><button class="pri" data-a="vsagain">もういちど</button><button data-a="title">タイトル</button></div>`);
}
function vsScreen(){
 const lv=S.lv;
 show(`<h2>対戦</h2><p>9ホールの打数の合計が少ないほうが勝ち。1打目は前のホールで打数が少なかった人から、そのあとはカップから遠い人から打つ。球どうしはぶつからない。</p><div class="vsbox duo"><h3>ふたりで（1台を交代で）</h3><p class="sub">${dot({col:BCOL[0]})}1P はオレンジ、${dot({col:BCOL[4]})}2P は水色の球。</p><div class="btns"><button class="pri" data-a="vs2">ふたりで対戦</button></div></div><div class="vsbox cpu"><h3>CPUと</h3><div class="btns two">${Object.entries(CPU_LV).map(([k,v])=>`<button data-a="lv${k}" class="${lv===k?'sel':''}">${v.n}</button>`).join('')}</div><div class="btns"><button class="pri" data-a="vscpu">CPUと対戦</button></div></div><div class="btns"><button data-a="title">もどる</button></div>`);
}
function drawOtherBall(p,q){
 const z=hv(p.ball.x,p.ball.y),cen=P(p.ball.x,p.ball.y,z+1.3*BALL_R),gp=pj(q);if(!cen)return;
 const r=Math.max(4.5,Math.min(48,BALL_K*BALL_R*cam.F/q[2])),y=Math.min(cen[1],gp[1]-r*.7);ctx.globalAlpha=q[2]<1?.45:1;
 softShadow(gp[0]+r*.35,gp[1],r*1.35,Math.max(1.4,r*.5),.55);paintBall(cen[0],y,r,p.col);
 ctx.font='800 12px "M PLUS Rounded 1c",sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,30,0,.75)';ctx.strokeText(p.name,cen[0],y-r-3);ctx.fillStyle='#fff';ctx.fillText(p.name,cen[0],y-r-3);
 ctx.globalAlpha=1;
}

// ---------- flow ----------
function startRound(){S.vs=null;S.mode='play';S.hi=0;S.scores=[];S.shots=[];S.hints=3;loadHole(0)}
function loadHole(i){
 hideCupIn();S.gen++;S.cpu=null;S.busy=false;S.holeOver=false;S.hi=i;S.H=build(HOLES[i]);decorate(S.H);
 const H=S.H;S.ball={x:H.tee.x,y:H.tee.y,vx:0,vy:0};S.ballCol=S.vs?S.ballCol:pickCol();S.onBrush=true;S.strokes=0;S.hint=null;S.trail=[];
 if(S.vs){const V=S.vs;V.p.forEach(p=>{p.ball={x:H.tee.x,y:H.tee.y};p.strokes=0;p.done=false;p.brush=true});V.cur=V.honor[0];S.ballCol=me().col;S.hints=me().hints}
 S.aim=Math.atan2(H.cup.y-H.tee.y,H.cup.x-H.tee.x);S.phase='intro';S.L=0;setMeter(0);$('coach').hidden=true;
 snapCam();updHud();holeIntro();
}
function pracHole(){
 const tilt=[[0,0],[0,.02],[0,-.02],[-.02,0]][S.pracSlope];
 const ds=[2,3,4,5,6,7,8,10,12];let d;do{d=ds[Math.floor(rnd()*ds.length)]}while(d===S.pracD&&rnd()<.8);
 S.pracD=d;
 S.H=build({n:'れんしゅう',par:0,len:d,tee:[0,0],cup:[0,d],fw:0,fair:[],gr:99,W:12,y0:-2,y1:17,tilt,bumps:[],bunk:[],pond:[],trees:[],mat:false});decorate(S.H);
 S.ball={x:0,y:0,vx:0,vy:0};if(!S.ballCol)S.ballCol=pickCol();S.onBrush=false;S.hint=null;S.trail=[];S.aim=Math.PI/2;S.phase='aim';S.L=0;setMeter(0);
 snapCam();updHud();
}
function strike(){
 const H=S.H,b=S.ball;
 if(S.mode==='play')S.strokes++;
 S.start={x:b.x,y:b.y};S.startS=surf(H,b.x,b.y);S.startBrush=S.onBrush;S.onBrush=false;S.shotL=S.L;
 const v=spd(S.L),ang=S.aim-(S.face||0)*Math.PI/180;S.shotFace=S.face||0;b.vx=v*Math.cos(ang);b.vy=v*Math.sin(ang);b.tree=false;b.lip=false;b.lipped=false;
 S.trail=[[b.x,b.y]];S.phase='roll';S.acc=0;S.rollT=0;S.hint=null;$('coach').hidden=true;
 sfx.putt();updHud();
}
function endShot(res){
 const H=S.H,b=S.ball,st=S.start,a=analyze(H,st.x,st.y,b.x,b.y);
 const sh={hole:S.hi,D0:a.D0,along:a.along,lat:a.lat,ss:a.ss,dh:a.dh,r:res==='cup'?0:a.r,startS:S.startS,endS:surf(H,b.x,b.y),holed:res==='cup',pen:(res==='ob'||res==='water')?res:null,tree:!!b.tree,lip:!!b.lipped,L:S.shotL,face:S.shotFace||0};
 b.vx=b.vy=0;
 if(S.mode==='prac'){const roll=Math.hypot(b.x-st.x,b.y-st.y);if(res==='cup'){S.phase='sink';S.sinkT=0;sfx.cup();cupIn('カップイン！',`${Math.round(sh.L*100)}cm → ${roll.toFixed(1)}m`);S.afterSink=()=>pracResult(sh,res,roll);return}return pracResult(sh,res,roll)}
 S.shots.push(sh);
 if(res==='cup'){S.phase='sink';S.sinkT=0;sfx.cup();const d=S.strokes-H.par;const nm=d<=-2?'イーグル！':d===-1?'バーディー！':d===0?'パー':d===1?'ボギー':S.strokes+'だ';cupIn(S.strokes===1?'ホールインワン！':'カップイン！',S.vs?me().name+'・'+nm:nm);S.afterSink=S.vs?()=>vsAfterShot(true):()=>finishHole(false);}
 else if(sh.pen){S.strokes++;S.phase='pen';S.penT=0;if(res==='water')sfx.splash();flash(res==='water'?'池ポチャ +1':'OB +1')}
 else if(S.vs){aimAtCup();vsAfterShot(false);return}
 else{S.phase='aim';aimAtCup();checkLimit()}
 updHud();
}
function aimAtCup(){const H=S.H,b=S.ball;S.aim=Math.atan2(H.cup.y-b.y,H.cup.x-b.x);S.L=0;setMeter(0)}
function checkLimit(){const H=S.H;if(S.strokes>=H.par+5){S.phase='done';setTimeout(()=>finishHole(true),900);say('ここまで。このホールは'+S.strokes+'だで終わり。つぎで取りかえそう!',5000)}}
function finishHole(gave){
 const H=S.H;S.scores[S.hi]=S.strokes;S.phase='done';updHud();
 const tot=S.scores.reduce((a,b)=>a+b,0),pt=HOLES.slice(0,S.hi+1).reduce((a,h)=>a+h.par,0);
 const miss=S.shots.filter(x=>x.hole===S.hi&&!x.holed);
 const last=S.shots.filter(x=>x.hole===S.hi).slice(-1)[0];
 let tip;
 if(!miss.length)tip='1打で入れた!';
 else if(S.strokes<=H.par)tip=last&&last.holed?adviceFor(last):'その調子!';
 else tip=adviceFor(miss[miss.length-1]).replace(/^カップまで あと<b>[\d.]+m<\/b>。/,'');
 const lastHole=S.hi===HOLES.length-1;
 show(`<p class="sub">ホール ${S.hi+1} ・ パー${H.par}</p><h2>${gave?'ギブアップ':scoreName(S.strokes,H.par)}</h2><p class="big">${S.strokes}だ ・ 合計 ${tot}だ(${plus(tot-pt)})</p><div class="btns"><button class="pri" data-a="${lastHole?'end':'next'}">${lastHole?'けっかを見る':'つぎのホールへ'}</button><button data-a="card">スコアカード</button></div>`);
}
function roundEnd(){
 const tot=S.scores.reduce((a,b)=>a+b,0),best=store.get('best',null),nb=!best||tot<best;if(nb)store.set('best',tot);
 const sh=S.shots,shortP=sh.filter(x=>!x.holed&&!x.pen&&x.D0<=10);
 const shorts=shortP.filter(x=>x.along<-.05).length,longs=shortP.filter(x=>x.along>.9).length;
 const brk=shortP.filter(x=>x.along>=-.05&&x.along<=.9&&Math.abs(x.ss)>=.004&&x.r>.15),low=brk.filter(x=>x.lat*x.ss<0).length,high=brk.length-low;
 const lags=sh.filter(x=>x.D0>10&&!x.pen),leave=lags.length?lags.reduce((a,x)=>a+x.r,0)/lags.length:0;
 let three=0;for(let i=0;i<9;i++){if(sh.filter(x=>x.hole===i&&x.startS==='green').length>=3)three++}
 const pens=sh.filter(x=>x.pen).length;
 const tips=[];let drill='時計ドリル: カップのまわり1mにボールを並べて、ぐるっと全部入れる。';
 if(shorts>longs&&shorts>=2){tips.push(`10m以内でショートが${shorts}回。「カップを50cm過ぎる強さ」を合言葉に。`);drill='50cmドリル: カップの50cm奥に目印を置いて、1m・2m・3mをその目印で止める練習。'}
 if(longs>shorts&&longs>=2){tips.push(`10m以内で強すぎが${longs}回。テンポは同じまま振り幅を小さく。下りは特に注意。`);drill='はしごドリル: 3m・6m・9mを順に打ち、目標の手前でぴたりと止める。'}
 if(low>high&&low>=2)tips.push(`低い側(アマライン)に外れたのが${low}回。曲がりは多めに読もう。`);
 if(high>low&&high>=2)tips.push(`高い側(プロライン)に外れたのが${high}回。外し方はいい。あとは強さを合わせよう。`);
 if(lags.length){if(leave>2){tips.push(`長い距離の寄せの残りが平均${leave.toFixed(1)}m。まずは半径1mの円に寄せる気持ちで。`);if(tips.length<2)drill='はしごドリル: 3m・6m・9mを順に打ち、目標の手前でぴたりと止める。'}else tips.push(`長い距離の寄せは平均${leave.toFixed(1)}m。いい距離感!`)}
 if(three)tips.push(`グリーンの上から3打以上が${three}ホール。1打目を寄せれば2打で入れられる。`);
 if(pens)tips.push(`池やOBのペナルティが${pens}回。あぶない近道より安全なルートも考えよう。`);
 if(!tips.length)tips.push('大きなミスがなく安定していた。このリズムを覚えておこう。');
 show(`<h2>ラウンド終了</h2><p class="big">${tot}だ(${plus(tot-24)})${nb?' ベスト更新!':''}</p>${scoreTable()}<div class="btns two"><button class="pri" data-a="round">もういちど</button><button data-a="title">タイトル</button></div>`);
}
function pracResult(sh,res,roll){
 S.phase='done';
 const a=FR.green+K*(S.H.tilt[1]),ideal=Lspd(Math.sqrt(2*a*(S.pracD+.5)));
 const name=['たいら','のぼり','くだり','よこ'][S.pracSlope];
 S.pracLog.unshift(`${S.pracD}m(${name}): ${Math.round(sh.L*100)}cm → ${roll.toFixed(1)}m${res==='cup'?' 入った!':''}`);S.pracLog.length=Math.min(S.pracLog.length,5);
 const verdict=res==='cup'?'入った!':sh.along<-.05?`ショート ${(-sh.along).toFixed(1)}m`:sh.along>.9?`オーバー ${sh.along.toFixed(1)}m`:'いい強さ!';
 let note=res==='cup'?'その振り幅とテンポを覚えておこう。':sh.along<-.05?'振り幅を少し大きく。テンポは変えない。':sh.along>.9?'振り幅を少し小さく。テンポは変えない。':'強さはばっちり。あとは向き。';
 if(S.pracSlope===3&&res!=='cup')note+='よこの傾きは、高い側(左)をねらって、カップの手前で曲がって入るように。';
 show(`<p class="sub">目標 ${S.pracD}m ・ ${name}</p><h2>${verdict}</h2><p>ふりはば <b>${Math.round(sh.L*100)}cm</b> → <b>${roll.toFixed(1)}m</b> ころがった</p><p class="log">${S.pracLog.join('<br>')}</p><div class="btns two"><button class="pri" data-a="pnext">つぎ</button><button data-a="prac">かたむきを変える</button></div>`,true);
}
async function runHint(){
 if(S.mode!=='play'||S.phase!=='aim'||S.hints<=0||S.busy)return;
 S.hints--;S.busy=true;updHud();say('キャディがラインを読んでいます…',20000);
 await new Promise(r=>setTimeout(r,40));
 const gen=S.gen,H=S.H,b=S.ball,base=Math.atan2(H.cup.y-b.y,H.cup.x-b.x),D=Math.hypot(H.cup.y-b.y,H.cup.x-b.x);
 const best=await planShot(H,b.x,b.y,()=>new Promise(q=>setTimeout(q,0)));
 S.busy=false;
 if(S.phase!=='aim'||gen!==S.gen){updHud();return}
 S.aim=best.a;
 if(best.r.cup){S.hint={x:b.x+Math.cos(best.a)*D,y:b.y+Math.sin(best.a)*D};say('<b>キャディ</b>: 黄色の印のほうをねらおう。向きは合わせておいた。',8000)}
 else{S.hint={x:best.r.x,y:best.r.y};say('<b>キャディ</b>: 黄色の印のあたりに止めよう。向きは合わせておいた。',8000)}
 updHud();
}

// ---------- update ----------
function update(dt){
 S.t+=dt;
 if(S.phase==='roll'){
  S.acc+=dt;S.rollT+=dt;const h=1/240;let guard=0;
  while(S.acc>=h&&guard++<40){S.acc-=h;const tr=S.ball.tree,r=step(S.H,S.ball,h);if(!tr&&S.ball.tree)sfx.tree();
   if(r!=='roll'||S.rollT>40){endShot(r==='roll'?'stop':r);break}}
  const l=S.trail[S.trail.length-1];if(S.phase==='roll'&&Math.hypot(S.ball.x-l[0],S.ball.y-l[1])>.15)S.trail.push([S.ball.x,S.ball.y]);
 }else if(S.phase==='sink'){S.sinkT+=dt;if(S.sinkT>2.1){S.phase='done';hideCupIn();const f=S.afterSink;S.afterSink=null;(f||(()=>finishHole(false)))()}}
 else if(S.phase==='pen'){S.penT+=dt;if(S.penT>1.4){S.ball.x=S.start.x;S.ball.y=S.start.y;S.onBrush=S.startBrush;S.trail=[];if(S.vs){aimAtCup();vsAfterShot(false)}else{S.phase='aim';aimAtCup();checkLimit();updHud()}}}
 // CPUと手番の交代は、メニューなどを開いている間は待つ
 else if(S.phase==='cpu'){if($('ov').hidden)cpuStep(dt)}
 else if(S.phase==='turn'){if($('ov').hidden&&(S.turnT+=dt)>1.1){if(S.turnNext==null)vsHoleEnd();else startTurn(S.turnNext)}}
 if(S.H&&S.mode!=='title'){
  const b=S.ball,H=S.H,d=Math.hypot(H.cup.x-b.x,H.cup.y-b.y);
  if(aiming()){const sl=(hgt(H,H.cup.x,H.cup.y)-hgt(H,b.x,b.y))/Math.max(d,1);const w=sl>.006?'のぼり':sl<-.006?'くだり':'たいら';setDist(`カップまで${d.toFixed(1)}m・${w}・${SURF_JA[surf(H,b.x,b.y)]||''}`)}
  else if(S.phase==='roll')setDist(`カップまで ${d.toFixed(1)}m`);
 }else setDist('');
}
let distTxt='';function setDist(t){if(t!==distTxt){distTxt=t;$('dist').textContent=t}}
// ---------- 3D view (behind the ball, green level) ----------
const EX=1.8,NEAR=.08;
const camT={x:0,y:-2,z:1.5,yaw:Math.PI/2,pitch:.3,F:500};
function hv(x,y){return hgt(S.H,x,y)*EX}
function toCam(o,x,y,z){const dx=x-o.x,dy=y-o.y,dz=z-o.z,c=Math.cos(o.yaw),s=Math.sin(o.yaw),al=dx*c+dy*s,sd=dx*s-dy*c,cp=Math.cos(o.pitch),sp=Math.sin(o.pitch);return[sd,al*sp+dz*cp,al*cp-dz*sp]}
function pj(q){return[W/2+cam.F*q[0]/q[2],Hh/2-cam.F*q[1]/q[2],q[2]]}
function P(x,y,z){const q=toCam(cam,x,y,z);return q[2]<NEAR?null:pj(q)}
function solveView(o,cx,cy,cz,yaw,dn,zn,df,zf,yn,yf){
 const an=Math.atan2(cz-zn,dn),af=Math.atan2(cz-zf,df),A=yn-.5,B=.5-yf;let lo=af,hi=an;
 for(let i=0;i<40;i++){const m=(lo+hi)/2;if(B*Math.tan(an-m)+A*Math.tan(af-m)>0)lo=m;else hi=m}
 const th=(lo+hi)/2,F=A*Hh/Math.max(1e-4,Math.tan(an-th));
 o.x=cx;o.y=cy;o.z=cz;o.yaw=yaw;o.pitch=th;o.F=Math.max(Hh*.55,Math.min(Hh*3,F));
}
function aimCam(o,bx,by,yaw,D){
 const t=Math.min(1,Math.max(0,(D-1)/30)),back=1.5+2.1*t,ch=.95+2.05*t,fx=Math.cos(yaw),fy=Math.sin(yaw);
 const cx=bx-fx*back,cy=by-fy*back,bz=hv(bx,by),cz=Math.max(bz+ch,hv(cx,cy)+.45);
 const Dt=Math.max(D,4),tx=bx+fx*Dt,ty=by+fy*Dt;
 solveView(o,cx,cy,cz,yaw,back,bz,back+Dt,hv(tx,ty),.8,.34);
}
function overCam(o){
 const H=S.H,a=H.tee,c=H.cup,yaw=Math.atan2(c.y-a.y,c.x-a.x),L=Math.hypot(c.x-a.x,c.y-a.y)+Math.min(H.gr,4),back=5,fx=Math.cos(yaw),fy=Math.sin(yaw);
 const cx=a.x-fx*back,cy=a.y-fy*back,cz=hv(a.x,a.y)+4+L*.3,intro=S.phase==='intro';
 solveView(o,cx,cy,cz,yaw,back,hv(a.x,a.y),back+L,hv(a.x+fx*L,a.y+fy*L),intro?.5:.86,intro?.1:.2);
}
function camTarget(){
 const H=S.H;if(!H)return;const b=S.ball;
 if(S.whole||S.phase==='intro'||S.mode==='title'){overCam(camT);return}
 if(aiming()){aimCam(camT,b.x,b.y,S.aim,Math.hypot(H.cup.x-b.x,H.cup.y-b.y));return}
 if(S.phase==='roll'){
  const q=toCam(camT,b.x,b.y,hv(b.x,b.y));
  if(q[2]<.7){const sp=Math.hypot(b.vx,b.vy);aimCam(camT,b.x,b.y,sp>.1?Math.atan2(b.vy,b.vx):camT.yaw,3)}
  else if(Math.abs(q[0]/q[2])*camT.F>W*.42)camT.yaw=Math.atan2(b.y-camT.y,b.x-camT.x);
 }
}
let camFly=false;
function updateCam(dt){
 camTarget();const T=camT,dp=Math.hypot(T.x-cam.x,T.y-cam.y,T.z-cam.z);
 if(dp>.25)camFly=true;else if(dp<.01)camFly=false;
 const k=1-Math.exp(-dt*(camFly?4:12)),kp=1-Math.exp(-dt*4);
 let dy=T.yaw-cam.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
 cam.x+=(T.x-cam.x)*kp;cam.y+=(T.y-cam.y)*kp;cam.z+=(T.z-cam.z)*kp;cam.yaw+=dy*k;cam.pitch+=(T.pitch-cam.pitch)*kp;cam.F*=Math.pow(T.F/cam.F,kp);
 if(dp<.006&&Math.abs(dy)*cam.F<.4&&Math.abs(T.pitch-cam.pitch)*cam.F<.4&&Math.abs(T.F/cam.F-1)<.0012)Object.assign(cam,T);
}
function snapCam(){camTarget();Object.assign(cam,camT)}

// ---------- drawing ----------
function decorate(H){
 const R=(()=>{let s=H.len*97+H.par;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
 H.stakes=[];for(let x=H.bx0;x<=H.bx1+.01;x+=3){H.stakes.push([x,H.by0],[x,H.by1])}for(let y=H.by0+3;y<H.by1;y+=3){H.stakes.push([H.bx0,y],[H.bx1,y])}
 H.dots=[];for(let y=H.by0+.6;y<H.by1;y+=1.25)for(let x=H.bx0+.6;x<H.bx1;x+=1.25){const px=x+(R()-.5)*.6,py=y+(R()-.5)*.6,sf=surf(H,px,py);if(sf==='water'||sf==='ob'||sf==='sand')continue;const g=grad(H,px,py),m=Math.hypot(g[0],g[1]);if(m<.004)continue;H.dots.push([px,py,-g[0]/m,-g[1]/m,m,R()])}
 H.noise=R()*1000;H.trees.forEach((t,i)=>t.k=(i+H.len)%3===0?1:0);
 const nx=Math.ceil((H.bx1-H.bx0)*16)+1,ny=Math.ceil((H.by1-H.by0)*16)+1,sg=new Uint8Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)sg[j*nx+i]=TI[surf(H,H.bx0+(i+.5)/16,H.by0+(j+.5)/16)];
 H.sg=sg;H.sgN=nx;H.sgM=ny;
}
const TN=['ob','water','sand','green','fringe','mat','fair','rough'],TI={};TN.forEach((t,i)=>TI[t]=i);
function sR(H,x,y){const i=Math.floor((x-H.bx0)*16),j=Math.floor((y-H.by0)*16);return i<0||j<0||i>=H.sgN||j>=H.sgM?0:H.sg[j*H.sgN+i]}
const COL={ob:[42,76,26],rough:[58,104,34],fair:[98,158,54],fringe:[80,160,32],green:[92,184,34],mat:[66,134,28],sand:[232,214,158],water:[56,128,182]};
const HAZE=[178,214,196],LV=(()=>{const v=[-.45,-.35,1],l=Math.hypot(...v);return v.map(a=>a/l)})();
const colCache=new Map();
function colOf(t,band,sh,hz){
 const key=((TI[t]*256+Math.round(band*200))*64+Math.round(sh*48))*64+Math.round(hz*40);let c=colCache.get(key);if(c)return c;
 const b=COL[t]||COL.rough;let m=t==='water'?1:sh;m*=band;
 const r=[0,1,2].map(i=>Math.round(Math.max(0,Math.min(255,(b[i]*m)*(1-hz)+HAZE[i]*hz))));
 c=`rgb(${r[0]},${r[1]},${r[2]})`;colCache.set(key,c);return c;
}
function shadeAt(H,x,y){const g=grad(H,x,y),nx=-g[0]*EX,ny=-g[1]*EX,l=Math.hypot(nx,ny,1);return Math.max(.72,Math.min(1.28,1+3.2*((nx*LV[0]+ny*LV[1]+LV[2])/l-LV[2])))}
function bandOf(H,t,x,y){if(t==='fair')return ((Math.floor(y/2)%2)+2)%2?1.05:.97;if(t==='green')return ((Math.floor(x/2)%2)+2)%2?1.035:.975;if(t==='rough'||t==='ob'){const ix=Math.floor(x/2),iy=Math.floor(y/2),h=Math.sin(ix*12.9898+iy*78.233+H.noise)*43758.5453;return .965+(h-Math.floor(h))*.07}return 1}
const bgL=document.createElement('canvas'),bgLx=bgL.getContext('2d'),bgH=document.createElement('canvas'),bgHx=bgH.getContext('2d');let bg=bgL,bgx=bgLx,bgKey='';
const IMG={},PAT={};
['green','fair','rough','sky','tree1','tree2','balls'].forEach(n=>{try{const im=new Image();im.onload=()=>{IMG[n]=im;delete PAT[n+'L'];delete PAT[n+'H'];bgKey='';glKey=''};im.src='img/'+n+(/^(tree|balls)/.test(n)?'.png':'.jpg')}catch(e){}});
const TEX={green:['green',1.2,.93],fringe:['green',1.2,.8],mat:['green',1.2,.72],fair:['fair',2,1],rough:['rough',2.4,1],ob:['rough',2.4,.72]};
function patOf(n){if(!IMG[n])return null;const k=n+(bgx===bgHx?'H':'L');if(PAT[k]===undefined){try{const p=bgx.createPattern(IMG[n],'repeat');PAT[k]=p&&p.setTransform?p:null}catch(e){PAT[k]=null}}return PAT[k]}
// ---------- GPU (WebGL) ground and sky ----------
const GLV=`attribute vec3 aP;attribute float aS;
uniform vec3 uC;uniform vec4 uR;uniform vec2 uK;
varying vec2 vW;varying float vS;varying float vD;
void main(){vec3 d=aP-uC;float al=d.x*uR.x+d.y*uR.y;float sd=d.x*uR.y-d.y*uR.x;float q1=al*uR.w+d.z*uR.z;float q2=al*uR.z-d.z*uR.w;
vW=aP.xy;vS=aS;vD=q2;
gl_Position=vec4(uK.x*sd,uK.y*q1,q2*1.0004001-0.16003201,q2);}`;
const GLF=(der)=>(der?'#extension GL_OES_standard_derivatives : enable\n':'')+`precision highp float;
uniform sampler2D tA;uniform sampler2D tB;uniform sampler2D tG;uniform sampler2D tF;uniform sampler2D tR;
uniform vec4 uM;uniform vec4 uB;uniform vec4 uGrid;uniform vec3 uHas;uniform vec3 uHaze;uniform float uNoise;uniform float uDpr;
uniform vec3 cOb;uniform vec3 cWater;uniform vec3 cSand;uniform vec3 cGreen;uniform vec3 cFringe;uniform vec3 cMat;uniform vec3 cFair;uniform vec3 cRough;
varying vec2 vW;varying float vS;varying float vD;
vec3 tone(vec3 c,float k){return k>1.0?mix(c,vec3(1.0,1.0,0.94),min(0.3,(k-1.0)*0.7)):c*k;}
void main(){
 vec2 uv=(vW-uM.xy)/uM.zw;
 vec4 a=smoothstep(0.25,0.75,texture2D(tA,uv));vec4 b=smoothstep(0.25,0.75,texture2D(tB,uv));
 float sm=dot(a,vec4(1.0))+dot(b,vec4(1.0));
 if(sm<0.001){a=vec4(1.0,0.0,0.0,0.0);sm=1.0;}
 a/=sm;b/=sm;
 float px=floor(vW.x/2.0),py=floor(vW.y/2.0);
 float bF=mod(py,2.0)>0.5?1.05:0.97;float bG=mod(px,2.0)>0.5?1.035:0.975;
 float bR=0.965+fract(sin(px*12.9898+py*78.233+uNoise)*43758.5453)*0.07;
 vec3 g=texture2D(tG,vW/1.2).rgb,f=texture2D(tF,vW/2.0).rgb,r=texture2D(tR,vW/2.4).rgb;
 float s=vS;
 vec3 cg=uHas.x>0.5?tone(g,0.93*bG*s):cGreen*bG*s;
 vec3 cfr=uHas.x>0.5?tone(g,0.8*s):cFringe*s;
 vec3 cm=uHas.x>0.5?tone(g,0.72*s):cMat*s;
 vec3 cf=uHas.y>0.5?tone(f,bF*s):cFair*bF*s;
 vec3 cr=uHas.z>0.5?tone(r,bR*s):cRough*bR*s;
 vec3 co=uHas.z>0.5?tone(r,0.72*bR*s):cOb*bR*s;
 vec3 col=a.x*co+a.y*cWater+a.z*cSand*s+a.w*cg+b.x*cfr+b.y*cm+b.z*cf+b.w*cr;
 float hz=clamp((vD-6.0)/70.0,0.0,0.42);
 col=mix(col,uHaze,hz);`+(der?`
 if(uGrid.w>0.5&&distance(vW,uGrid.xy)<uGrid.z&&vW.x>uB.x&&vW.x<uB.z&&vW.y>uB.y&&vW.y<uB.w){
  vec2 c=vW/0.5;vec2 fw=max(fwidth(c),vec2(0.00001));vec2 gd=abs(fract(c-0.5)-0.5)/fw;float l=min(gd.x,gd.y);
  float fade=1.0-smoothstep(0.12,0.3,max(fw.x,fw.y));
  col=mix(col,vec3(1.0),0.2*(1.0-smoothstep(uDpr*0.5,uDpr*1.1,l))*fade);
 }`:'')+`
 gl_FragColor=vec4(col,1.0);
}`;
const SKV=`attribute vec2 aQ;void main(){gl_Position=vec4(aQ,0.0,1.0);}`;
const SKF=`precision highp float;uniform sampler2D tS;uniform float uHasSky;uniform vec4 uV;uniform vec4 uY;uniform vec2 uX;
void main(){float X=gl_FragCoord.x/uV.z,Y=(uV.w-gl_FragCoord.y)/uV.z;vec3 col;
 if(Y>=uY.y)col=vec3(0.231,0.424,0.208);
 else if(uHasSky>0.5&&Y>=uY.z){col=texture2D(tS,vec2(fract((X-uX.x)/uX.y),clamp((Y-uY.z)/uY.w,0.0,1.0))).rgb;}
 else{float y0=min(uY.x,0.0)-40.0;float k=clamp((Y-y0)/max(1.0,uY.x-y0),0.0,1.0);col=mix(vec3(0.373,0.714,0.918),vec3(0.847,0.941,0.984),k);}
 gl_FragColor=vec4(col,1.0);}`;
function glInit(){
 try{
  const gl=gv.getContext('webgl',{antialias:true,alpha:false,depth:true,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})||gv.getContext('experimental-webgl');
  if(!gl)return null;
  const der=!!gl.getExtension('OES_standard_derivatives');
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('shader: '+gl.getShaderInfoLog(s));return s};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link: '+gl.getProgramInfoLog(p));
   const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
  const G={gl,der,g:prog(GLV,GLF(der)),k:prog(SKV,SKF),tex:{},hole:null,n:0,loaded:''};
  G.aP=gl.getAttribLocation(G.g.p,'aP');G.aS=gl.getAttribLocation(G.g.p,'aS');G.aQ=gl.getAttribLocation(G.k.p,'aQ');
  G.vb=gl.createBuffer();G.ib=gl.createBuffer();G.qb=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,G.qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const one=c=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(c));return t};
  for(const n of ['green','fair','rough','sky'])G.tex[n]=one([128,128,128,255]);
  G.tA=one([255,0,0,0]);G.tB=one([0,0,0,0]);
  gv.addEventListener('webglcontextlost',e=>{e.preventDefault();GL=null;bgKey='';glKey=''},false);
  return G;
 }catch(e){console.warn("WebGL off:",e&&e.message);return null}
}
function glTexImage(G,n){
 const gl=G.gl,im=IMG[n];if(!im)return false;
 let src=im;const pot=v=>(v&(v-1))===0;
 if(n!=='sky'&&!(pot(im.width)&&pot(im.height))){const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(im,0,0,512,512);src=c}
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
 if(n==='sky'){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)}
 else{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const af=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 G.tex[n]=t;return true;
}
function glHole(G,H){
 const gl=G.gl,M=8,X0=2*Math.floor((H.bx0-M)/2),X1=2*Math.ceil((H.bx1+M)/2),Y0=2*Math.floor((H.by0-M)/2),Y1=2*Math.ceil((H.by1+M)/2);
 let st=.25,nx,ny;for(;;){nx=Math.round((X1-X0)/st);ny=Math.round((Y1-Y0)/st);if((nx+1)*(ny+1)<=65000)break;st*=1.25}
 const v=new Float32Array((nx+1)*(ny+1)*4);let o=0;
 for(let j=0;j<=ny;j++){const y=Y0+(Y1-Y0)*j/ny;for(let i=0;i<=nx;i++){const x=X0+(X1-X0)*i/nx;v[o++]=x;v[o++]=y;v[o++]=hv(x,y);v[o++]=shadeAt(H,x,y)}}
 const idx=new Uint16Array(nx*ny*6);o=0;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;idx[o++]=a;idx[o++]=b;idx[o++]=d;idx[o++]=a;idx[o++]=d;idx[o++]=c}
 gl.bindBuffer(gl.ARRAY_BUFFER,G.vb);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);G.n=idx.length;
 // surface classes, 16 texels per meter, one-hot in two RGBA maps
 const R=Math.max(4,Math.min(16,Math.floor(4096/Math.max(X1-X0,Y1-Y0)))),tw=Math.round((X1-X0)*R),th=Math.round((Y1-Y0)*R),A=new Uint8Array(tw*th*4),B=new Uint8Array(tw*th*4);
 for(let j=0;j<th;j++){const y=Y0+(j+.5)/R;for(let i=0;i<tw;i++){const x=X0+(i+.5)/R,id=(x<H.bx0||x>H.bx1||y<H.by0||y>H.by1)?0:sR(H,x,y),k=(j*tw+i)*4;if(id<4)A[k+id]=255;else B[k+id-4]=255}}
 const up=(t,d)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,tw,th,0,gl.RGBA,gl.UNSIGNED_BYTE,d);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)};
 if(G.mapA){gl.deleteTexture(G.mapA);gl.deleteTexture(G.mapB)}
 G.mapA=gl.createTexture();up(G.mapA,A);G.mapB=gl.createTexture();up(G.mapB,B);
 G.M=[X0,Y0,tw/R,th/R];G.hole=H;G.lat=[X0,X1,Y0,Y1];
}
function farYOf(){
 const hy=Hh/2-cam.F*Math.tan(cam.pitch),[X0,X1,Y0,Y1]=GL.lat;let fy=Hh;
 for(let y=Y0;y<=Y1+.01;y+=2)for(let x=X0;x<=X1+.01;x+=2){const v=vtx(x,y);if(v[2]>=NEAR&&v[1]<fy&&v[0]>-W&&v[0]<2*W)fy=v[1]}
 return[hy,Math.max(hy,fy)];
}
function glDraw(){
 const G=GL,gl=G.gl,H=S.H;
 if(gl.isContextLost()){GL=null;return}
 if(G.hole!==H)glHole(G,H);
 const ld=['green','fair','rough','sky'].filter(n=>IMG[n]).join();if(ld!==G.loaded){for(const n of ['green','fair','rough','sky'])if(IMG[n]&&!G.done?.[n]){glTexImage(G,n);(G.done||(G.done={}))[n]=1}G.loaded=ld}
 gl.viewport(0,0,gv.width,gv.height);gl.clearColor(.23,.42,.21,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const [hy,fy0]=farYOf(),sky=!!IMG.sky,fy=sky?fy0:hy;
 // sky
 gl.disable(gl.DEPTH_TEST);gl.useProgram(G.k.p);const ku=G.k.u;
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,G.tex.sky);gl.uniform1i(ku.tS,0);gl.uniform1f(ku.uHasSky,sky?1:0);
 const TW=cam.F*2*Math.PI,TH=sky?IMG.sky.height*TW/IMG.sky.width:1,by=Math.min(Hh,fy+3);
 gl.uniform4f(ku.uV,W,Hh,gv.width/W,gv.height);gl.uniform4f(ku.uY,hy,fy,by-TH,TH);gl.uniform2f(ku.uX,W/2+cam.F*cam.yaw,TW);
 gl.bindBuffer(gl.ARRAY_BUFFER,G.qb);gl.enableVertexAttribArray(G.aQ);gl.vertexAttribPointer(G.aQ,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(G.aQ);
 // ground
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(G.g.p);const u=G.g.u;
 gl.uniform3f(u.uC,cam.x,cam.y,cam.z);gl.uniform4f(u.uR,Math.cos(cam.yaw),Math.sin(cam.yaw),Math.cos(cam.pitch),Math.sin(cam.pitch));gl.uniform2f(u.uK,2*cam.F/W,2*cam.F/Hh);
 const bind=(unit,t,name)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);if(u[name])gl.uniform1i(u[name],unit)};
 bind(0,G.mapA,'tA');bind(1,G.mapB,'tB');bind(2,G.tex.green,'tG');bind(3,G.tex.fair,'tF');bind(4,G.tex.rough,'tR');
 gl.uniform4f(u.uM,...G.M);gl.uniform4f(u.uB,H.bx0,H.by0,H.bx1,H.by1);
 const on=S.showSlope&&S.mode!=='title';gl.uniform4f(u.uGrid,H.cup.x,H.cup.y,Math.min(H.gr,40),on?1:0);
 gl.uniform3f(u.uHas,IMG.green?1:0,IMG.fair?1:0,IMG.rough?1:0);gl.uniform3f(u.uHaze,HAZE[0]/255,HAZE[1]/255,HAZE[2]/255);gl.uniform1f(u.uNoise,H.noise%1000);gl.uniform1f(u.uDpr,gv.width/W);
 for(const n of ['ob','water','sand','green','fringe','mat','fair','rough']){const c=COL[n],loc=u['c'+n[0].toUpperCase()+n.slice(1)];if(loc)gl.uniform3f(loc,c[0]/255,c[1]/255,c[2]/255)}
 gl.bindBuffer(gl.ARRAY_BUFFER,G.vb);gl.enableVertexAttribArray(G.aP);gl.vertexAttribPointer(G.aP,3,gl.FLOAT,false,16,0);
 if(G.aS>=0){gl.enableVertexAttribArray(G.aS);gl.vertexAttribPointer(G.aS,1,gl.FLOAT,false,16,12)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.ib);gl.drawElements(gl.TRIANGLES,G.n,gl.UNSIGNED_SHORT,0);
 gl.disableVertexAttribArray(G.aP);if(G.aS>=0)gl.disableVertexAttribArray(G.aS);
 const err=gl.getError();if(err&&err!==gl.CONTEXT_LOST_WEBGL&&!G.warned){G.warned=1;console.error('webgl error '+err)}
}
GL=glInit();
const ovCache=new Map();
function ovCol(m,hz){const key=Math.round(m*60)*64+Math.round(hz*40);let c=ovCache.get(key);if(c)return c;const k=m*(1-hz);
 if(k<=1){const a=1-k,r=a>1e-3?HAZE.map(v=>Math.round(v*hz/a)):[0,0,0];c=`rgba(${r[0]},${r[1]},${r[2]},${a.toFixed(3)})`}else c=`rgba(255,255,240,${Math.min(.3,(k-1)*.7).toFixed(3)})`;ovCache.set(key,c);return c}
function setPat(p,a,b,d,x,y,s,ppm){const k=1/(s*ppm),A=(b[0]-a[0])*k,B=(b[1]-a[1])*k,C=(d[0]-a[0])*k,D=(d[1]-a[1])*k,u=x*ppm,v=y*ppm,m={a:A,b:B,c:C,d:D,e:a[0]-A*u-C*v,f:a[1]-B*u-D*v};
 try{p.setTransform(m)}catch(e){p.setTransform(new DOMMatrix([m.a,m.b,m.c,m.d,m.e,m.f]))}}
function vtx(x,y){const q=toCam(cam,x,y,hv(x,y));return q[2]<NEAR?[0,0,q[2]]:pj(q)}
function quad(g,a,b,c,d,col){
 const mx=(a[0]+b[0]+c[0]+d[0])/4,my=(a[1]+b[1]+c[1]+d[1])/4,e=p=>{const dx=p[0]-mx,dy=p[1]-my,l=Math.hypot(dx,dy)||1;return[p[0]+dx/l*.6,p[1]+dy/l*.6]};
 const A=e(a),B=e(b),C=e(c),D=e(d);g.fillStyle=col;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.lineTo(D[0],D[1]);g.closePath();g.fill();
}
let cellN=0,DET=9,bgFine=false,bgStill=0;
function cell(g,H,x0,y0,s,p00,p10,p11,p01,ix,iy){
 const ps=[p00,p10,p11,p01];let nb=0;for(const p of ps)if(p[2]<NEAR)nb++;
 if(nb===4)return;
 let x_0=Infinity,x_1=-Infinity,y_0=Infinity,y_1=-Infinity;
 if(!nb){for(const p of ps){if(p[0]<x_0)x_0=p[0];if(p[0]>x_1)x_1=p[0];if(p[1]<y_0)y_0=p[1];if(p[1]>y_1)y_1=p[1]}
  if(x_1<-2||x_0>W+2||y_1<-2||y_0>Hh+2)return}
 const sz=nb?1e9:Math.max(x_1-x_0,y_1-y_0),cx=x0+s/2,cy=y0+s/2,ti=sR(H,cx,cy),tc=TN[ti];
 let mixed=false;if(sz>DET){const e=.001;mixed=sR(H,x0+e,y0+e)!==ti||sR(H,x0+s-e,y0+e)!==ti||sR(H,x0+s-e,y0+s-e)!==ti||sR(H,x0+e,y0+s-e)!==ti}
 if(((nb&&s>.5)||(sz>(DET<7?64:DET>12?230:120)&&s>.3)||(mixed&&sz>DET))&&s>.06){
  const h=s/2,pm0=vtx(x0+h,y0),p1m=vtx(x0+s,y0+h),pm1=vtx(x0+h,y0+s),p0m=vtx(x0,y0+h),pc=vtx(x0+h,y0+h);
  const ch=[[x0,y0,p00,pm0,pc,p0m],[x0+h,y0,pm0,p10,p1m,pc],[x0+h,y0+h,pc,p1m,p11,pm1],[x0,y0+h,p0m,pc,pm1,p01]];
  ch.sort((a,b)=>(b[2][2]+b[3][2]+b[4][2]+b[5][2])-(a[2][2]+a[3][2]+a[4][2]+a[5][2]));
  for(const c of ch)cell(g,H,c[0],c[1],h,c[2],c[3],c[4],c[5],ix,iy);return}
 if(nb){const qs=[[x0,y0],[x0+s,y0],[x0+s,y0+s],[x0,y0+s]].map(([x,y])=>toCam(cam,x,y,hv(x,y))),pp=clipPoly(qs);if(pp.length<3)return;
  g.fillStyle=colOf(tc,bandOf(H,tc,cx,cy),tc==='water'?1:shadeAt(H,cx,cy),0);g.beginPath();pp.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=1;g.stroke();cellN++;return}
 const dep=(p00[2]+p11[2])/2,hz=Math.min(.42,Math.max(0,(dep-6)/70));
 const T=TEX[tc],pt=T&&patOf(T[0]);
 if(pt){setPat(pt,p00,p10,p01,x0,y0,s,512/T[1]);quad(g,p00,p10,p11,p01,pt);quad(g,p00,p10,p11,p01,ovCol(T[2]*bandOf(H,tc,cx,cy)*shadeAt(H,cx,cy),hz));cellN+=2;return}
 quad(g,p00,p10,p11,p01,colOf(tc,bandOf(H,tc,cx,cy),tc==='water'?1:shadeAt(H,cx,cy),hz));cellN++;
}
function skyAngle(a,k){return Math.sin(a*3+k)*.5+Math.sin(a*7+k*2)*.3+Math.sin(a*13+k*3)*.2}
function clipPoly(qs){const out=[];for(let i=0;i<qs.length;i++){const a=qs[i],b=qs[(i+1)%qs.length],ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)out.push(a);if(ia!==ib){const t=(NEAR-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR])}}return out.map(pj)}
function renderBG(sc,hi){
 bg=hi?bgH:bgL;bgx=hi?bgHx:bgLx;const H=S.H,g=bgx;cellN=0;const bw=Math.max(1,Math.round(W*sc)),bh=Math.max(1,Math.round(Hh*sc));
 if(bg.width!==bw||bg.height!==bh){bg.width=bw;bg.height=bh}
 g.setTransform(sc,0,0,sc,0,0);
 const hy=Hh/2-cam.F*Math.tan(cam.pitch);
 let lat=null,X0,Y0,nx,ny,farY=hy;
 if(H){const M=8;X0=2*Math.floor((H.bx0-M)/2);const X1=2*Math.ceil((H.bx1+M)/2);Y0=2*Math.floor((H.by0-M)/2);const Y1=2*Math.ceil((H.by1+M)/2);nx=(X1-X0)/2;ny=(Y1-Y0)/2;
  lat=[];farY=Hh;for(let j=0;j<=ny;j++){const row=[];for(let i=0;i<=nx;i++){const v=vtx(X0+2*i,Y0+2*j);row.push(v);if(v[2]>=NEAR&&v[1]<farY&&v[0]>-W&&v[0]<2*W)farY=v[1]}lat.push(row)}farY=Math.max(hy,farY)}
 const sk=g.createLinearGradient(0,Math.min(hy,0)-40,0,hy);sk.addColorStop(0,'#5fb6ea');sk.addColorStop(1,'#d8f0fb');g.fillStyle=sk;g.fillRect(0,0,W,Math.max(0,hy)+2);
 const yawAt=X=>cam.yaw-Math.atan((X-W/2)/cam.F);
 if(IMG.sky){const im=IMG.sky,TW=cam.F*2*Math.PI,TH=im.height*TW/im.width;let x=((W/2+cam.F*cam.yaw)%TW+TW)%TW-TW;const by=Math.min(Hh,farY+3);for(;x<W;x+=TW)g.drawImage(im,x,by-TH,TW+1,TH)}
 else{g.fillStyle='#9cc7d6';g.beginPath();g.moveTo(0,hy+2);for(let X=0;X<=W+6;X+=6)g.lineTo(X,hy-18-skyAngle(yawAt(X),0)*16);g.lineTo(W,hy+2);g.fill();
 g.fillStyle='#4f7f58';g.beginPath();g.moveTo(0,hy+2);for(let X=0;X<=W+5;X+=5){const a=yawAt(X);g.lineTo(X,hy-6-Math.abs(skyAngle(a*3,1.7))*11)}g.lineTo(W,hy+2);g.fill();}
 g.fillStyle='#3b6c35';g.fillRect(0,IMG.sky?farY:hy,W,Hh-(IMG.sky?farY:hy)+2);
 if(!H)return;
 const cells=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=lat[j][i],b=lat[j][i+1],c=lat[j+1][i+1],d=lat[j+1][i];cells.push([a[2]+b[2]+c[2]+d[2],i,j])}
 cells.sort((p,q)=>q[0]-p[0]);
 for(const[,i,j]of cells)cell(g,H,X0+2*i,Y0+2*j,2,lat[j][i],lat[j][i+1],lat[j+1][i+1],lat[j+1][i],0,0);
 // slope grid on the green
 if(S.showSlope&&S.mode!=='title'){
  const c=H.cup,gr=Math.min(H.gr,40),pts=[];for(let i=0;i<64;i++){const a=i/64*6.2832,x=Math.max(H.bx0,Math.min(H.bx1,c.x+Math.cos(a)*gr)),y=Math.max(H.by0,Math.min(H.by1,c.y+Math.sin(a)*gr));pts.push(toCam(cam,x,y,hv(x,y)))}
  const poly=clipPoly(pts);
  if(poly.length>2){g.save();g.beginPath();poly.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();
   g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.2)';const st=.5,x0=Math.max(H.bx0,c.x-gr),x1=Math.min(H.bx1,c.x+gr),y0=Math.max(H.by0,c.y-gr),y1=Math.min(H.by1,c.y+gr);
   const ls=DET>12?.5:.25,line=(f,a0,a1)=>{g.beginPath();let pen=false;for(let t=a0;t<=a1+1e-6;t+=ls){const[x,y]=f(t),q=toCam(cam,x,y,hv(x,y)+.003);if(q[2]<NEAR){pen=false;continue}const p=pj(q);if(pen)g.lineTo(p[0],p[1]);else{g.moveTo(p[0],p[1]);pen=true}}g.stroke()};
   for(let x=Math.ceil(x0/st)*st;x<=x1;x+=st)line(t=>[x,t],y0,y1);
   for(let y=Math.ceil(y0/st)*st;y<=y1;y+=st)line(t=>[t,y],x0,x1);
   g.restore()}
 }
}
function ground(x,y,r,col,line){const qs=[];for(let i=0;i<20;i++){const a=i/20*6.2832,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;qs.push(toCam(cam,px,py,hv(px,py)+.004))}const p=clipPoly(qs);if(p.length<3)return;ctx.beginPath();p.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();if(col){ctx.fillStyle=col;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.stroke()}}
function updZone(){const H=S.H,b=S.ball,on=!!H&&(S.phase==='aim'||S.phase==='swing')&&S.mode!=='title';
 if(!on){if(S.zoneOn){$('zone').hidden=true;S.zoneOn=false}return}
 const k=b.x.toFixed(3)+','+b.y.toFixed(3)+S.mode;if(k!==S.zoneKey||H!==S.zoneH){S.zoneKey=k;S.zoneH=H;S.zone=zoneOf(H,b.x,b.y);const z=$('zone');z.style.left=(S.zone[0]/LMAX*100)+'%';z.style.width=((S.zone[1]-S.zone[0])/LMAX*100)+'%'}
 if(!S.zoneOn){$('zone').hidden=false;S.zoneOn=true}}
function draw(){
 const H=S.H;updZone();ctx.setTransform(1,0,0,1,0,0);
 if(!H){ctx.fillStyle='#2b5426';ctx.fillRect(0,0,cv.width,cv.height);return}
 const key=[cam.x,cam.y,cam.z,cam.yaw,cam.pitch,cam.F].map(v=>v.toFixed(4)).join()+W+'x'+Hh+dpr+S.hi+S.mode+S.showSlope+H.len+H.n;
 if(GL){if(key!==glKey){glKey=key;try{glDraw()}catch(e){console.warn('WebGL off:',e&&e.message);GL=null;bgKey=''}}if(GL)ctx.clearRect(0,0,cv.width,cv.height)}
 if(!GL){if(key!==bgKey){bgKey=key;DET=26;bgFine=false;bgStill=0;renderBG(Math.min(dpr,1),false)}else if(!bgFine&&++bgStill>=3){bgFine=true;DET=6;renderBG(dpr,true)}
 ctx.imageSmoothingQuality='low';ctx.drawImage(bg,0,0,cv.width,cv.height)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap='round';ctx.lineJoin='round';
 const c=H.cup,b=S.ball,t=S.t;
 // flowing slope dots
 if(S.showSlope&&S.mode!=='title'){
  ctx.fillStyle='#fff';const NB=6,bk=[];for(let i=0;i<NB;i++)bk.push([]);
  for(const d of H.dots){const u=(t*(.12+d[4]*6)+d[5])%1,x=d[0]+d[2]*u*.9,y=d[1]+d[3]*u*.9;
   if(Math.abs(x-b.x)<.5&&Math.abs(y-b.y)<.5)continue;const q=toCam(cam,x,y,hv(x,y)+.01);if(q[2]<.6||q[2]>30)continue;const p=pj(q);if(p[0]<-5||p[0]>W+5||p[1]<-5||p[1]>Hh+5)continue;
   const a=Math.sin(u*Math.PI)*Math.min(.42,.16+d[4]*6),i=Math.round(a/.42*NB)-1;if(i<0)continue;bk[Math.min(NB-1,i)].push(p[0],p[1],Math.max(1.1,Math.min(3,.035*cam.F/q[2])))}
  for(let i=0;i<NB;i++){const L=bk[i];if(!L.length)continue;ctx.globalAlpha=.42*(i+1)/NB;ctx.beginPath();for(let k=0;k<L.length;k+=3){ctx.moveTo(L[k]+L[k+2],L[k+1]);ctx.ellipse(L[k],L[k+1],L[k+2],L[k+2]*.55,0,0,7)}ctx.fill()}
  ctx.globalAlpha=1}
 // trail
 if(S.trail.length>1&&S.phase!=='aim'&&S.phase!=='swing'){ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=2;ctx.beginPath();let pen=false;for(const[x,y]of[...S.trail,[b.x,b.y]]){const p=P(x,y,hv(x,y)+.01);if(!p){pen=false;continue}if(pen)ctx.lineTo(p[0],p[1]);else{ctx.moveTo(p[0],p[1]);pen=true}}ctx.stroke()}
 // hint marker
 if(S.hint&&S.phase==='aim'){ctx.lineWidth=3;ground(S.hint.x,S.hint.y,.3+Math.sin(t*5)*.05,null,'#f2c230');const p=P(S.hint.x,S.hint.y,hv(S.hint.x,S.hint.y)),q=P(S.hint.x,S.hint.y,hv(S.hint.x,S.hint.y)+.6);if(p&&q){ctx.strokeStyle='#f2c230';ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()}}
 // aim dots
 const D=Math.hypot(c.x-b.x,c.y-b.y);
 if(aiming()){const ca=Math.cos(S.aim),sa=Math.sin(S.aim),len=Math.max(1,Math.min(D*.85,9));ctx.fillStyle='#fff';
  for(let s=.15;s<=len;s+=s<2?.18:.3){const x=b.x+ca*s,y=b.y+sa*s,q=toCam(cam,x,y,hv(x,y)+.01);if(q[2]<NEAR)continue;const p=pj(q),r=Math.max(1.3,Math.min(4,.022*cam.F/q[2]));ctx.globalAlpha=.9-.6*s/len;ctx.beginPath();ctx.ellipse(p[0],p[1],r,r*.6,0,0,7);ctx.fill()}ctx.globalAlpha=1}
 // cup
 {const cz=hv(c.x,c.y),q=toCam(cam,c.x,c.y,cz);if(q[2]>NEAR){const p=pj(q),dh=Math.hypot(c.x-cam.x,c.y-cam.y),el=Math.atan2(cam.z-cz,dh),rx=Math.max(5,.95*CUP_R*cam.F/q[2]),ry=Math.max(1.6,rx*Math.sin(el));
  const cg=ctx.createLinearGradient(0,p[1]-ry,0,p[1]+ry);cg.addColorStop(0,'#4a3a22');cg.addColorStop(.45,'#132012');cg.addColorStop(1,'#050a05');
  ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(p[0],p[1],rx,ry,0,0,7);ctx.fill();ctx.strokeStyle='#f6f8f2';ctx.lineWidth=Math.max(1.2,Math.min(3.5,rx*.12));ctx.stroke()}}
 // objects sorted far to near
 const objs=[];
 for(const tr of H.trees){const z=hv(tr.x,tr.y),q=toCam(cam,tr.x,tr.y,z);if(q[2]<.6)continue;objs.push([q[2],()=>drawTree(tr,z,q)])}
 for(const[x,y]of H.stakes){const q=toCam(cam,x,y,hv(x,y));if(q[2]<.4||q[2]>40)continue;objs.push([q[2],()=>{const p=pj(q),u=P(x,y,hv(x,y)+.45);if(!u)return;const lw=Math.max(1.2,.05*cam.F/q[2]);ctx.fillStyle='rgba(0,30,0,.3)';ctx.beginPath();ctx.ellipse(p[0]+lw,p[1],lw*1.8,Math.max(1,lw*.6),0,0,7);ctx.fill();ctx.strokeStyle='#c3cdd4';ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(u[0],u[1]);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=lw*.55;ctx.beginPath();ctx.moveTo(p[0]-lw*.18,p[1]);ctx.lineTo(u[0]-lw*.18,u[1]);ctx.stroke()}])}
 {const q=toCam(cam,c.x,c.y,hv(c.x,c.y));if(q[2]>NEAR)objs.push([q[2]-.01,()=>drawPin(q)])}
 if(H.mat){const q=toCam(cam,H.tee.x,H.tee.y,hv(H.tee.x,H.tee.y));if(q[2]>NEAR)objs.push([q[2]+.02,()=>drawBrush()])}
 {const q=toCam(cam,b.x,b.y,hv(b.x,b.y));if(q[2]>NEAR)objs.push([q[2],()=>drawBall(q)])}
 if(S.vs&&S.mode==='play')S.vs.p.forEach((p,i)=>{if(i===S.vs.cur||!p.strokes||p.done)return;const q=toCam(cam,p.ball.x,p.ball.y,hv(p.ball.x,p.ball.y));if(q[2]>.3)objs.push([q[2],()=>drawOtherBall(p,q)])});
 if(aiming()){const back=BALL_K*BALL_R+.085+S.L*.85,x=b.x-Math.cos(S.aim)*back,y=b.y-Math.sin(S.aim)*back,q=toCam(cam,x,y,hv(x,y));if(q[2]>NEAR)objs.push([q[2],()=>drawPutter(x,y)])}
 objs.sort((p,q)=>q[0]-p[0]).forEach(o=>o[1]());
 placeCupIn();
}
function drawTree(tr,z,q){
 const p=pj(q),k=cam.F/q[2],top=P(tr.x,tr.y,z+1.25),cen=P(tr.x,tr.y,z+2.5);if(!top||!cen)return;
 const r=1.25*k;ctx.globalAlpha=q[2]<2.5?.45:1;
 const im=IMG[tr.k?'tree2':'tree1'];
 if(im){const h=(tr.k?5.6:4.4)*k,w=h*im.width/im.height;ctx.fillStyle='rgba(0,30,0,.25)';ctx.beginPath();ctx.ellipse(p[0]+w*.08,p[1],w*.42,Math.max(2,w*.1),0,0,7);ctx.fill();ctx.drawImage(im,p[0]-w/2,p[1]-h*.985,w,h);ctx.globalAlpha=1;return}
 ctx.fillStyle='rgba(0,30,0,.25)';ctx.beginPath();ctx.ellipse(p[0]+r*.25,p[1],r*.9,Math.max(2,r*.22),0,0,7);ctx.fill();
 ctx.strokeStyle='#6b4a2e';ctx.lineWidth=Math.max(1.5,.3*k);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(top[0],top[1]);ctx.stroke();
 ctx.fillStyle='#2d6a33';ctx.beginPath();ctx.arc(cen[0],cen[1],r,0,7);ctx.fill();ctx.fillStyle='#3c8a42';ctx.beginPath();ctx.arc(cen[0]-r*.2,cen[1]-r*.2,r*.7,0,7);ctx.fill();ctx.fillStyle='#55a556';ctx.beginPath();ctx.arc(cen[0]-r*.35,cen[1]-r*.38,r*.32,0,7);ctx.fill();
 ctx.globalAlpha=1;
}
function drawPin(q){
 const H=S.H,c=H.cup,b=S.ball,z=hv(c.x,c.y),p=pj(q),top=P(c.x,c.y,z+2.1);if(!top)return;const k=cam.F/q[2];
 ctx.globalAlpha=Math.hypot(c.x-b.x,c.y-b.y)<2.5&&S.mode==='play'?.35:1;
 // 白い旗ざお (右がわに影) と 金の玉
 const lw=Math.max(2.2,.035*k),line=(dx,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(p[0]+dx,p[1]);ctx.lineTo(top[0]+dx,top[1]);ctx.stroke()};
 line(0,lw,'#b9c4cc');line(-lw*.18,lw*.55,'#ffffff');
 const fw=Math.max(22,.62*k),fh=Math.max(15,.42*k),wv=i=>Math.sin(S.t*4-i*1.5)*fh*.1*(i/3);
 // 波うつ赤い旗: 4 つの帯を明るさを変えて重ねる
 const up=[],dn=[];for(let i=0;i<=4;i++){const u=i/4,x=top[0]+fw*u;up.push([x,top[1]+fh*.36*u+wv(i)]);dn.push([x,top[1]+fh*(1-.56*u)+wv(i)])}
 const shade=['#f4402f','#d92a1e','#ee382a','#c9231a'];
 for(let i=0;i<4;i++){ctx.fillStyle=shade[i];ctx.beginPath();ctx.moveTo(up[i][0]-(i?.6:0),up[i][1]);ctx.lineTo(up[i+1][0],up[i+1][1]);ctx.lineTo(dn[i+1][0],dn[i+1][1]);ctx.lineTo(dn[i][0]-(i?.6:0),dn[i][1]);ctx.closePath();ctx.fill()}
 ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1;ctx.beginPath();up.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]+1):ctx.moveTo(v[0],v[1]+1));ctx.stroke();
 if(fh>=15){ctx.fillStyle='#fff';ctx.font=`800 ${Math.min(24,fh*.6)}px "M PLUS Rounded 1c",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(S.mode==='prac'?S.pracD+'m':String(S.hi+1),top[0]+fw*.32,top[1]+fh*.54)}
 const kr=Math.max(2.2,.045*k),kg=ctx.createRadialGradient(top[0]-kr*.35,top[1]-kr*.4,kr*.1,top[0],top[1],kr);kg.addColorStop(0,'#fff6c8');kg.addColorStop(.45,'#f7b928');kg.addColorStop(1,'#a86d08');
 ctx.fillStyle=kg;ctx.beginPath();ctx.arc(top[0],top[1],kr,0,7);ctx.fill();
 ctx.globalAlpha=1;
}
function drawBrush(){
 const H=S.H,x=H.tee.x,y=H.tee.y,z=hv(x,y),rr=S.onBrush?.055:.045;
 const ring=(r,h)=>{const a=[];for(let i=0;i<18;i++){const t=i/18*6.2832;a.push(P(x+Math.cos(t)*r,y+Math.sin(t)*r,z+h))}return a.some(v=>!v)?null:a};
 const base=ring(rr*1.12,.002),mid=ring(rr,.008);if(!base||!mid)return;
 const fill=(a,col)=>{ctx.fillStyle=col;ctx.beginPath();a.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();ctx.fill()};
 fill(base,'#141b30');fill(mid,'#34436e');
 // 毛を 1 本ずつ
 const tip=['#6f83b8','#93a6d6','#56699c'];
 for(let i=0;i<54;i++){const t=i*2.4,r=rr*Math.sqrt((i+.5)/54)*.96,bx=x+Math.cos(t)*r,by=y+Math.sin(t)*r,a=P(bx,by,z+.008),b=P(bx+Math.cos(t)*r*.12,by+Math.sin(t)*r*.12,z+.022);if(!a||!b)continue;
  ctx.strokeStyle=tip[i%3];ctx.lineWidth=Math.max(.8,.004*cam.F/Math.max(.5,toCam(cam,bx,by,z)[2]));ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
}
const BCOL=[['#ff7a1f','#e04a00'],['#8dff3a','#3fbf00'],['#ff3d9e','#cf0f6c'],['#f4ff2a','#bcc800'],['#2ad8ff','#0098c9']];
function pickCol(){let c;do{c=BCOL[Math.floor(Math.random()*BCOL.length)]}while(BCOL.length>1&&c===S.ballCol);return c}
// 球の絵 (img/balls.png は BCOL の順に 5 こ並ぶ)。読めていないときは、ぬりの丸
const BALL_K=1.9;
function softShadow(x,y,rx,ry,a){ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);const g=ctx.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(0,34,0,${a})`);g.addColorStop(.6,`rgba(0,34,0,${a*.7})`);g.addColorStop(1,'rgba(0,34,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,rx,0,7);ctx.fill();ctx.restore()}
function paintBall(x,y,r,col){
 const i=BCOL.indexOf(col),im=IMG.balls;
 if(im&&i>=0){const n=im.width/BCOL.length,d=r*1.02;ctx.drawImage(im,i*n,0,n,im.height,x-d,y-d,d*2,d*2);return}
 const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.28,col[0]);g.addColorStop(1,col[1]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
}
function drawBall(q){
 const H=S.H,b=S.ball,c=H.cup;let k=1,al=1,sink=0;
 const inCup=S.phase==='sink'||((S.phase==='done'||S.phase==='turn')&&Math.hypot(b.x-c.x,b.y-c.y)<.01);
 if(inCup){const t=S.phase==='sink'?Math.min(1,S.sinkT/.35):1;sink=t;k=1-.35*t;al=1-.7*t}
 const z=hv(b.x,b.y)+(S.onBrush?.012:0),cen=P(b.x,b.y,z+BALL_K*BALL_R*(1-2*sink)),gp=pj(q);if(!cen)return;
 const r=Math.max(4.5,BALL_K*BALL_R*cam.F/q[2])*k;ctx.globalAlpha=al;
 softShadow(gp[0]+r*.35,gp[1],r*1.35,Math.max(1.4,r*.5),.55);
 paintBall(cen[0],Math.min(cen[1],gp[1]-r*.7),r,S.ballCol||BCOL[0]);
 ctx.globalAlpha=1;
}
// クラブ: アイコンと同じ、丸い木のヘッドに金の輪。ヘッドは打つ向きに寝ている (u = 向き、v = 右、h = 上)
const WOOD=[196,124,58],BRASS=[232,184,76],FACE=[104,52,26];
function drawPutter(x,y){
 const ca=Math.cos(S.aim),sa=Math.sin(S.aim),rx=sa,ry=-ca,z=hv(x,y),R=.038,N=18;
 const at=(u,v,h)=>[x+ca*u+rx*v,y+sa*u+ry*v,z+h],C=p=>toCam(cam,p[0],p[1],p[2]);
 const path=a=>{const p=clipPoly(a.map(C));if(p.length<3)return false;ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();return true};
 const L=[-.45,-.35,.82],tone=(c,k,sp)=>`rgb(${c.map(v=>Math.round(Math.min(255,v*k+255*sp))).join()})`;
 const lit=(n)=>Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]);
 const nrm=t=>[rx*Math.cos(t),ry*Math.cos(t),Math.sin(t)];
 const facing=(p,n)=>(cam.x-p[0])*n[0]+(cam.y-p[1])*n[1]+(cam.z-p[2])*n[2]>0;
 const s0=C(at(.01,0,0));if(s0[2]>NEAR){const g=pj(s0);softShadow(g[0],g[1],.085*cam.F/s0[2],.04*cam.F/s0[2],.5)}
 // 側面: 手前ではない端から順に (カメラは後ろにいるので、前の端から)
 const side=(u0,u1,r,col,gloss,grain)=>{
  for(let i=0;i<N;i++){const t0=i/N*6.2832,t1=(i+1)/N*6.2832,tm=(t0+t1)/2,n=nrm(tm),mid=at((u0+u1)/2,r*Math.cos(tm),R+r*Math.sin(tm));
   if(!facing(mid,n))continue;
   const l=lit(n),k=.5+.62*l+(grain?[0,-.07,.05,-.02,-.11,.03][i%6]:0),sp=Math.pow(l,14)*gloss;
   if(!path([at(u0,r*Math.cos(t0),R+r*Math.sin(t0)),at(u1,r*Math.cos(t0),R+r*Math.sin(t0)),at(u1,r*Math.cos(t1),R+r*Math.sin(t1)),at(u0,r*Math.cos(t1),R+r*Math.sin(t1))]))continue;
   ctx.fillStyle=ctx.strokeStyle=tone(col,k,sp);ctx.lineWidth=.6;ctx.fill();ctx.stroke()}
 };
 const cap=(u,r,col,k)=>{const n=[-ca,-sa,0];if(!facing(at(u,0,R),n))return;const a=[];for(let i=0;i<N;i++){const t=i/N*6.2832;a.push(at(u,r*Math.cos(t),R+r*Math.sin(t)))}if(path(a)){ctx.fillStyle=tone(col,k,0);ctx.fill()}};
 side(.045,.064,R*1.04,FACE,.35);cap(.045,R*1.04,FACE,.8);
 side(.033,.045,R*1.07,BRASS,.55);
 side(-.046,.033,R,WOOD,.45,true);
 side(-.058,-.046,R*.92,BRASS,.55);cap(-.058,R*.92,BRASS,.82);cap(-.0585,R*.6,WOOD,.95);
 // 柄: 金の根元 → 黒いシャフト → 手もと
 const a=C(at(-.012,-R*.25,R*1.85));let g=toCam(cam,x-rx*.4-ca*.05,y-ry*.4-sa*.05,z+.8);
 if(a[2]>NEAR){if(g[2]<NEAR){const t=(NEAR-a[2])/(g[2]-a[2]);g=[a[0]+(g[0]-a[0])*t,a[1]+(g[1]-a[1])*t,NEAR+.001]}
  const A=pj(a),G=pj(g),w=Math.max(3,Math.min(9,.019*cam.F/a[2])),seg=(f0,f1,lw,col)=>{ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(A[0]+(G[0]-A[0])*f0,A[1]+(G[1]-A[1])*f0);ctx.lineTo(A[0]+(G[0]-A[0])*f1,A[1]+(G[1]-A[1])*f1);ctx.stroke()};
  ctx.lineCap='butt';seg(0,1,w,'#23272f');seg(0,1,w*.28,'rgba(190,205,225,.55)');
  seg(.11,.15,w*1.25,'#e9eef3');seg(0,.11,w*1.75,'#c8921f');seg(0,.11,w*.5,'#ffe49a');ctx.lineCap='round'}
}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;try{update(dt);updateCam(dt);draw()}catch(e){console.error(e)}requestAnimationFrame(frame)}
requestAnimationFrame(frame);

// ---------- input ----------
// aim: drag left/right on the course to turn, or tap a spot to aim there
let drag=null;
function tapAim(e){const r=cv.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top,b=S.ball,bz=hv(b.x,b.y);
 const sd=(X-W/2)/cam.F,vt=(Hh/2-Y)/cam.F,cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch),al=cp+vt*sp,up=-sp+vt*cp;
 if(up>=-1e-4)return;const t=(bz-cam.z)/up;if(t<=0)return;const c=Math.cos(cam.yaw),s=Math.sin(cam.yaw);
 const x=cam.x+t*(al*c+sd*s),y=cam.y+t*(al*s-sd*c);if(Math.hypot(x-b.x,y-b.y)<.3)return;S.aim=Math.atan2(y-b.y,x-b.x);sfx.tick()}
cv.addEventListener('pointerdown',e=>{if(S.phase!=='aim'||S.busy)return;ac();drag={x0:e.clientX,y0:e.clientY,last:e.clientX,moved:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||S.phase!=='aim')return;if(Math.abs(e.clientX-drag.x0)>7||Math.abs(e.clientY-drag.y0)>7)drag.moved=true;if(drag.moved)S.aim-=(e.clientX-drag.last)*.1*Math.PI/180;drag.last=e.clientX});
cv.addEventListener('pointerup',e=>{if(drag&&!drag.moved&&S.phase==='aim')tapAim(e);drag=null});
cv.addEventListener('pointercancel',()=>drag=null);
const pad=$('pad');let sw=null;
const Lpx=d=>LMAX*Math.min(1,Math.max(0,d)/165);
function padShow(e){const r=pad.getBoundingClientRect();$('padline').style.top=(sw.y0-r.top)+'px';const k=$('padknob');k.style.left=Math.max(18,Math.min(r.width-18,e.clientX-r.left))+'px';k.style.top=Math.max(18,Math.min(r.height-18,e.clientY-r.top))+'px'}
function swCancel(msg){sw=null;pad.classList.remove('on');if(S.phase==='swing'){S.phase='aim';S.L=0;setMeter(0);if(msg)flash(msg);updHud()}}
pad.addEventListener('pointerdown',e=>{if(S.phase!=='aim'||S.busy)return;ac();e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch(_){}
 sw={y0:e.clientY,maxD:0,lowX:e.clientX,lowY:e.clientY};S.phase='swing';S.L=0;S.face=0;setMeter(0);pad.classList.add('on');$('coach').hidden=true;padShow(e);updHud()});
pad.addEventListener('pointermove',e=>{if(!sw||S.phase!=='swing')return;const d=e.clientY-sw.y0;
 if(d>=sw.maxD){sw.maxD=d;sw.lowX=e.clientX;sw.lowY=e.clientY;S.L=Lpx(d);setMeter(S.L)}
 else if(e.clientY<=sw.y0&&sw.maxD>4){
  const vy=Math.max(1,sw.lowY-e.clientY),hx=e.clientX-sw.lowX;S.face=Math.max(-3,Math.min(3,Math.atan2(hx,vy)*180/Math.PI*.12));
  sw=null;pad.classList.remove('on');strike();return}
 padShow(e)});
pad.addEventListener('pointerup',()=>{if(sw)swCancel(sw.maxD>4?'はらうと打てるよ':'')});
pad.addEventListener('pointercancel',()=>swCancel(''));
pad.addEventListener('contextmenu',e=>e.preventDefault());
function nudge(btn,dir){let tm=0,rep=0;const go=()=>{if(S.phase!=='aim'||S.busy)return;S.aim+=dir*.5*Math.PI/180;sfx.tick()};
 btn.addEventListener('pointerdown',e=>{e.preventDefault();ac();go();clearTimeout(tm);rep=0;const loop=()=>{go();rep++;tm=setTimeout(loop,rep>8?45:110)};tm=setTimeout(loop,380)});
 ['pointerup','pointercancel','pointerleave'].forEach(t=>btn.addEventListener(t,()=>clearTimeout(tm)));btn.addEventListener('contextmenu',e=>e.preventDefault())}
nudge($('left'),1);nudge($('right'),-1);
$('bHint').addEventListener('click',runHint);
$('bSlope').addEventListener('click',()=>{S.showSlope=!S.showSlope;store.set('slope',S.showSlope);updHud()});
$('bWhole').addEventListener('click',()=>{S.whole=!S.whole;updHud()});
$('bCard').addEventListener('click',()=>{if(S.mode!=='play')return;show(`<h2>スコアカード</h2>${scoreTable()}<div class="btns"><button class="pri" data-a="close">とじる</button></div>`)});
$('bMenu').addEventListener('click',()=>{show(`<h2>メニュー</h2><div class="btns"><button class="pri" data-a="close">つづける</button>${S.mode==='prac'?'<button data-a="prac">かたむきを変える</button>':''}<button data-a="tips">上達のコツ</button><button data-a="title">タイトルにもどる</button></div>`)});
let tipsBack='title';
$('ov').addEventListener('click',e=>{const t=e.target.closest('button[data-a]');if(!t)return;const a=t.dataset.a;ac();
 if(a==='round'){hide();startRound()}
 else if(a==='go'){hide();if(S.vs)startTurn(vsNext());else{S.phase='aim';updHud()}}
 else if(a==='next'){hide();loadHole(S.hi+1)}
 else if(a==='end'){if(S.vs)vsRoundEnd();else roundEnd()}
 else if(a==='card'){const over=S.vs?S.holeOver:S.scores[S.hi]!=null;show(`<h2>スコアカード</h2>${scoreTable()}<div class="btns"><button class="pri" data-a="${over?(S.hi===8?'end':'next'):'close'}">${over?(S.hi===8?'けっかを見る':'つぎのホールへ'):'とじる'}</button></div>`)}
 else if(a==='vs')vsScreen();
 else if(a.startsWith('lv')){S.lv=a.slice(2);store.set('cpulv',S.lv);vsScreen()}
 else if(a==='vs2'){hide();startVs(null)}
 else if(a==='vscpu'){hide();startVs(S.lv)}
 else if(a==='vsagain'){hide();startVs(S.vs.cpu)}
 else if(a==='close'){hide()}
 else if(a==='title'){hide();titleScreen()}
 else if(a==='tips')tipsScreen();
 else if(a==='prac')pracIntro();
 else if(a.startsWith('ps')){S.pracSlope=+a.slice(2);pracIntro()}
 else if(a==='pgo'||a==='pnext'){hide();S.mode='prac';pracHole()}
});
// テスト(ui-check.js)から中身をのぞく入口
window.__app={get S(){return S},store,shell:SHS,strike,loadHole,cam};
titleScreen();
}
