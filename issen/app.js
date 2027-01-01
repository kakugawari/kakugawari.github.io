{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),W=390;
const R=Math.random,PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,hy=Math.hypot;
const ad=(a,b)=>Math.abs(((a-b)%TAU+TAU*1.5)%TAU-PI); // 角度の差
let H=800,S=1,TOP=150,BOT=730,UP=0,DN=0,bg=document.createElement('canvas'),bx=bg.getContext('2d');
// 記録は殻の置き場 (kakugawari:issen) の data.app に入れる。無いものは null
const rec0=Shell.createStore({app:APP.id}),store={get:k=>rec0.data.app[k]??null,set(k,v){rec0.data.app[k]=v;rec0.save()}};
const okRun=r=>!!(r&&r.stage>0&&r.stage%1===0&&r.sk&&typeof r.sk==='object'); // こわれた つづきは出さない

/* ───── 東海道の宿場 ─────
 k子鬼 t盾鬼 y槍鬼 u弓鬼 b爆弾鬼 o大鬼 B大盾鬼 D墨大将 */
const ST=[
 ['日本橋',0,'指で線を引いて、はなす！',['kkk','kkkk']],
 ['品川',2,'盾鬼は正面がかたい。まわりこんで後ろから！',['kt','kktk','ttkk']],
 ['箱根',3,'弓鬼の矢は、線で斬り落とせる',['kku','uukk','tukkk']],
 ['三島',0,'爆弾鬼を斬ると、まわりの鬼もふきとぶ',['bkkkk','kkbkkb','tbkkuk']],
 ['府中',1,'大盾鬼があらわれた！ 何度も通りぬけて斬れ',['kkkk','B']],
 ['浜松',2,'槍鬼に正面から行くとケガをする。横から！',['ykk','yykk','tykkk']],
 ['宮',0,'大鬼は3回斬る。線でぐるぐる往復しよう',['okk','oykk','okkbku']],
 ['鈴鹿峠',3,'峠は鬼だらけ。斬る順番を考えよう',['ttyykk','uubokk','tyobkkk']],
 ['草津',1,'京まであと少し！',['kkkkkkkk','ttyyuu','oobbkkk']],
 ['京',4,'最後の敵、墨大将！ 盾は2まい',['kkyyt','D']]];
const PAL=[
 {sky:['#c92a1e','#f58a2c'],sun:'#ffe08a',m1:'#a3221f',m2:'#6d1a24',gr:'#f6ae45',rd:'#fbc873',tf:'#d9822a'},
 {sky:['#121a44','#31509c'],sun:'#fff4c4',m1:'#24397c',m2:'#172454',gr:'#5d8fd0',rd:'#82acdf',tf:'#3c69ad'},
 {sky:['#3fa7c9','#d5efd2'],sun:'#ffffff',m1:'#4f9f74',m2:'#2c6f52',gr:'#a6cf62',rd:'#cfe394',tf:'#6fa23a'},
 {sky:['#6f93b8','#d4e2ec'],sun:'#ffffff',m1:'#a9c0d4',m2:'#587893',gr:'#e6eef3',rd:'#f8fbfc',tf:'#b3c6d4'},
 {sky:['#8c1f4f','#f07a90'],sun:'#fff0c9',m1:'#a82c5c',m2:'#681740',gr:'#f6aebb',rd:'#fbcdd2',tf:'#dd7690'}];
const TY={k:{r:17,hp:1,sp:38,c:'#ffd84d'},t:{r:19,hp:1,sp:27,c:'#ffb13d',g:1.75},y:{r:18,hp:1,sp:32,c:'#ff6a55'},
 u:{r:17,hp:1,sp:30,c:'#7fe0ff'},b:{r:19,hp:1,sp:46,c:'#ff8a1f'},n:{r:17,hp:1,sp:40,c:'#c58bff'},o:{r:31,hp:3,sp:23,c:'#ff5c8a'},
 B:{r:42,hp:10,sp:15,c:'#ffb13d',g:1.1,boss:1,n:'大盾鬼'},D:{r:48,hp:20,sp:17,c:'#ff3b3b',g:.75,boss:1,n:'墨大将'}};
/* ───── 難しさ ─────
 sp速さ wu構えの長さ cd攻撃の間 ink線の長さ rg墨の回復 g引ける余裕(秒) fl時間の遅さ up余裕のあと速くなる度合 mx上限 heal宿場ごとの回復 rein援軍(秒) bh親玉の体力 arm兜の割合 */
const DF=[
 {n:'やさしい',sp:1,wu:1,cd:1,ad:()=>0,hp:5,ink:600,rg:190,g:2.5,fl:.05,up:.16,mx:.45,heal:1,rein:0,bh:1,arm:0},
 {n:'むずかしい',sp:1.28,wu:.8,cd:.85,ad:n=>1+Math.ceil(n*.6),hp:5,ink:570,rg:170,g:1.1,fl:.09,up:.4,mx:.8,heal:0,rein:14,bh:1.6,arm:.22},
 {n:'鬼',sp:1.55,wu:.62,cd:.62,ad:n=>2+Math.ceil(n*.8),hp:4,ink:530,rg:155,g:.6,fl:.14,up:.6,mx:1,heal:0,rein:10,bh:2.2,arm:.4}];
let df=store.get('df')??1,wT=0;if(!DF[df])df=1;const Q=()=>DF[df],bk=()=>df?'best'+df:'best';
const SK=[
 ['fire','炎','炎の跡','斬った線がもえて、ふれた鬼をやく','#e5491d',3],
 ['jump','跳','はね返り','線の先へまっすぐ進み、かべではね返る','#2271c9',3],
 ['bun','分','分身','左右ぎゃくの分身もいっしょに斬る','#7b3fb5',2],
 ['wide','広','大太刀','刃のはばが広がる','#3b3344',3],
 ['long','長','墨つぼ','長い線を引けるようになる','#1f7a68',4],
 ['fast','速','早すみ','墨がはやく回復する','#2b8f3c',3],
 ['bolt','雷','かみなり','斬った鬼から近くの鬼へ雷がとぶ','#c79200',3],
 ['bang','爆','爆ぜ斬り','斬った鬼がはれつして、まわりもたおす','#d9281e',3],
 ['ret','返','返し墨','鬼をたおすと墨がもどる','#36598f',2],
 ['kabu','兜','兜わり','盾鬼を正面からでも斬れる','#8a5a22',1],
 ['life','命','おにぎり','体力のさいだい+1、ぜんぶ回復','#e0577f',3]];

/* ───── 音 ───── */
let ac,mas,lp,nb,mute=!!store.get('mute'),nx=0,stp=0;
function snd(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();mas=ac.createGain();lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.connect(mas);mas.connect(ac.destination);mas.gain.value=mute?0:.5;
  nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
 if(ac.state!=='running')ac.resume().catch(()=>{})}
function tone(f,d,v=.3,ty='sine',f2=f,w=0,o=mas){if(!ac)return;const t=ac.currentTime+w,a=ac.createOscillator(),b=ac.createGain();a.type=ty;a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);b.gain.setValueAtTime(v,t);b.gain.exponentialRampToValueAtTime(.001,t+d);a.connect(b);b.connect(o);a.start(t);a.stop(t+d)}
function noise(d,v,f,f2=f,q=1,w=0,o=mas){if(!ac)return;const t=ac.currentTime+w,a=ac.createBufferSource(),b=ac.createGain(),c=ac.createBiquadFilter();a.buffer=nb;c.type='bandpass';c.Q.value=q;c.frequency.setValueAtTime(f,t);c.frequency.exponentialRampToValueAtTime(f2,t+d);b.gain.setValueAtTime(v,t);b.gain.exponentialRampToValueAtTime(.001,t+d);a.connect(c);c.connect(b);b.connect(o);a.start(t,R()*.3);a.stop(t+d)}
const fx={dash(){noise(.25,.8,900,5200,1.2)},cut(i=0){noise(.16,.9,6000,1500,.8,i*.035);tone(190,.16,.5,'triangle',50,i*.035)},
 chin(){tone(2637,.5,.16);tone(3951,.35,.1)},kan(){tone(1250,.3,.3,'square',1180);tone(1870,.35,.2,'triangle')},
 don(){tone(110,.5,1,'sine',38);noise(.35,.7,500,90,.6)},hurt(){tone(240,.3,.5,'sawtooth',70);noise(.2,.5,800,200)},
 issen(){tone(70,1.2,1,'sine',32);noise(1,.5,9000,300,.5);tone(2093,1.4,.12)},boom(){tone(90,.7,1,'sine',28);noise(.6,1,700,80,.5)},
 pick(){[587,784,880,1175].forEach((f,i)=>tone(f,.5,.2,'triangle',f,i*.07))},zap(){noise(.14,.5,3000,7000,3);tone(900,.12,.15,'square',200)}};
const SC=[293.7,311.1,392,440,466.2,587.3,622.3,784],ML=[0,-1,2,3,-1,2,0,-1,4,-1,3,2,-1,3,5,-1, 5,-1,6,5,-1,3,2,-1,4,3,-1,2,0,-1,1,0];
function music(){if(!ac||ac.state!=='running')return;const q=60/138/2;if(nx<ac.currentTime-.3)nx=ac.currentTime+.05;
 while(nx<ac.currentTime+.12){const w=nx-ac.currentTime,s=stp%32,play=mode==='play';
  if(play){if(s%8===0||s%8===3)tone(95,.28,.5,'sine',45,w,lp);if(s%8===6)tone(150,.15,.25,'sine',80,w,lp);if(s%2)noise(.04,.1,7000,7000,1,w,lp)}
  const m=ML[s];if(m>=0&&(play||s%4===0)){const f=SC[m]/(play&&boss()?2:1);tone(f,.3,play?.1:.07,'sawtooth',f*.995,w,lp);tone(f*2,.16,.05,'triangle',f*2,w,lp)}
  nx+=play?q:q*1.5;stp++}}

/* ───── 状態 ───── */
let mode='title',sk={},stage=0,wave=0,score=0,best=0,hp=5,mhp=5,ink=1,T=0;
let P={x:195,y:560,f:-PI/2,inv:0},es=[],ar=[],zo=[],pt=[],fl=[],tr=[],halves=[],txt=[],rings=[];
let path=null,plan=null,ph='',pT=0,dash=null,drawT=0,shake=0,stop=0,flash=0,ban=null,nextW=0,scarf=[],issen=null,tut=0;
const L=k=>sk[k]||0,inkMax=()=>Q().ink*(1+.25*L('long')),blade=()=>7+6*L('wide');
const boss=()=>es.find(e=>e.boss);
function paint(){const p=PAL[pal],c=bx;document.documentElement.style.background=p.rd;document.querySelector('meta[name="theme-color"]').content=p.sky[0];bg.width=W*2;bg.height=H*2;c.setTransform(2,0,0,2,0,0);let s=pal*99+7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const G=c.createLinearGradient(0,0,0,TOP);G.addColorStop(0,p.sky[0]);G.addColorStop(1,p.sky[1]);c.fillStyle=G;c.fillRect(0,0,W,TOP+20);
 c.fillStyle=p.sun;c.beginPath();c.arc(120,TOP-38,40,0,TAU);c.fill();
 c.fillStyle=p.m1;c.beginPath();c.moveTo(110,TOP+20);c.quadraticCurveTo(225,TOP-20,258,TOP-92);c.lineTo(290,TOP-92);c.quadraticCurveTo(325,TOP-20,440,TOP+20);c.fill();
 c.fillStyle='#fff';c.beginPath();c.moveTo(258,TOP-92);c.lineTo(290,TOP-92);c.lineTo(306,TOP-60);c.lineTo(292,TOP-68);c.lineTo(281,TOP-54);c.lineTo(268,TOP-68);c.lineTo(254,TOP-58);c.lineTo(243,TOP-62);c.fill();
 c.fillStyle=p.m2;c.beginPath();c.moveTo(0,TOP+12);for(let x=0;x<=W;x+=13)c.lineTo(x,TOP-10-16*Math.abs(Math.sin(x*.021+pal))-r()*3);c.lineTo(W,TOP+12);c.fill();
 c.fillStyle=p.gr;c.fillRect(0,TOP,W,H-TOP);
 c.fillStyle=p.rd;c.beginPath();c.moveTo(165,TOP);c.bezierCurveTo(60,TOP+190,130,TOP+300,70,H);c.lineTo(330,H);c.bezierCurveTo(330,TOP+290,260,TOP+160,215,TOP);c.fill();
 for(let i=0;i<46;i++){const x=r()*W,y=TOP+14+r()*(H-TOP-20);c.strokeStyle=p.tf;c.lineWidth=2;c.lineCap='round';c.beginPath();for(let k=-1;k<2;k++){c.moveTo(x+k*3,y);c.lineTo(x+k*6,y-7-r()*4)}c.stroke()}
 // 松
 for(const[x,y,z]of[[16,TOP+34,1.1],[376,TOP+26,.95],[44,TOP+12,.7]]){c.save();c.translate(x,y);c.scale(z,z);c.strokeStyle=p.m2;c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(8,-30,-3,-62);c.stroke();c.fillStyle=p.m2;for(const[a,b,w]of[[-12,-38,22],[13,-52,20],[-4,-70,24]]){c.beginPath();c.ellipse(a,b,w,9,0,0,TAU);c.fill()}c.restore()}
 // 鳥居
 if(pal!==2){c.save();c.translate(190,TOP+8);c.fillStyle=pal===0?'#4a1020':'#d9281e';c.fillRect(-20,-34,5,36);c.fillRect(15,-34,5,36);c.fillRect(-24,-26,48,4);c.beginPath();c.moveTo(-32,-42);c.quadraticCurveTo(0,-35,32,-42);c.lineTo(30,-34);c.quadraticCurveTo(0,-29,-30,-34);c.fill();c.restore()}}
let pal=0;
function size(){const w=document.body.clientWidth,h=document.body.clientHeight;if(w<1||h<1)return;H=cl(h/w*W,620,860);S=Math.min(w/W,h/H);const st=$('st');st.style.width=W*S+'px';st.style.height=H*S+'px';const d=Math.min(devicePixelRatio||1,2.5);cv.width=W*S*d;cv.height=H*S*d;g.setTransform(S*d,0,0,S*d,0,0);
 // 時計と下の棒のよはくのぶん、字・墨の棒・遊ぶ所を内がわへ寄せる (絵は はしまで描く)
 const cs=getComputedStyle(st),gap=(h-H*S)/2;UP=Math.max(0,((parseFloat(cs.scrollPaddingTop)||0)-gap)/S-10);DN=Math.max(0,((parseFloat(cs.scrollPaddingBottom)||0)-gap)/S-4);
 TOP=150+UP;BOT=H-58-DN;P.y=cl(P.y,TOP+20,BOT);paint()}
addEventListener('resize',size);addEventListener('load',size);

function startStage(n){stage=n;wave=0;const s=ST[n%10];pal=s[1];paint();es=[];ar=[];zo=[];fl=[];tr=[];halves=[];path=dash=plan=issen=null;ph='';stop=0;P={x:195,y:BOT-110,f:-PI/2,inv:0};scarf=[];ink=inkMax();mode='play';show();
 ban={t:0,a:s[0],b:n===2&&df?'むらさき目の影鬼は、線を引く間も止まらない！':n<10?s[2]:'裏道中：鬼がふえている！',n:n+1};nextW=2.1;store.set('run',{stage,sk,score,hp,mhp,df})}
function spawn(){const n=stage,s=ST[n%10];let w=s[3][wave++];if(n>=10)w+='kykubt'.slice(0,Math.min(6,1+(n-10>>1)));wT=0;const q=Q();
 if(!/[BD]/.test(w)){const pool=n<1?'k':n<2?'kkt':n<5?'kknu':'kkntyub';for(let i=q.ad(Math.min(n,12));i-->0;)w+=(n>1&&!w.includes('n'))?'n':pool[R()*pool.length|0]}
 [...w].forEach((c,i)=>{const t=TY[c];let x,y,k=0;do{x=40+R()*(W-80);y=TOP+36+R()*(BOT-TOP-60)}while(k++<60&&(hy(x-P.x,y-P.y)<(t.boss?190:125)||es.some(e=>hy(e.x-x,e.y-y)<e.r+t.r+14)));
  const am=n>2&&c==='k'&&R()<q.arm,m=t.boss?Math.round((t.hp+(n>=10?n:0))*q.bh):t.hp+(am?1:0);es.push({...t,sp:t.sp*q.sp,am,k:c,x,y,hp:m,mh:m,f:Math.atan2(P.y-y,P.x-x),sp0:.7+i*(df?.05:.09),cd:(.8+R()*1.6)*q.cd,w:0,wb:R()*9,ga:R()*TAU,burn:0,sm:5})});fx.don()}

/* ───── 線の計算:先に全部しらべるので、見えた通りに斬れる ───── */
function mkPath(pts){const p=pts.map(a=>({x:a.x,y:a.y}));const n=L('jump');if(n&&p.length>1){let b=p[p.length-1],i=p.length-2;while(i>0&&hy(p[i].x-b.x,p[i].y-b.y)<14)i--;let a=Math.atan2(b.y-p[i].y,b.x-p[i].x),dx=Math.cos(a),dy=Math.sin(a),l=130*n,x=b.x,y=b.y;
  while(l>0){let tx=dx>0?(W-12-x)/dx:dx<0?(12-x)/dx:1e9,ty=dy>0?(BOT-y)/dy:dy<0?(TOP+8-y)/dy:1e9,t=Math.max(0,Math.min(tx,ty,l));x+=dx*t;y+=dy*t;p.push({x,y});l-=t;if(l>0){if(tx<=ty)dx=-dx;else dy=-dy;if(t===0)l-=1}}}
 return p}
function front(e,d){ // true: 正面でふせがれる
 if(!e.g)return false;if(e.k==='t')return !L('kabu')&&ad(d+PI,e.f)<e.g;
 return ad(d+PI,e.ga)<e.g||(e.k==='D'&&ad(d+PI,e.ga+PI)<e.g)}
function trace(p,cnt,clone){const ev=[],ins=new Set(),q=[];let D=0;const b=blade();for(const e of es)if(hy(e.x-p[0].x,e.y-p[0].y)<e.r+b)ins.add(e);
 for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],l=hy(c.x-a.x,c.y-a.y);if(l<.01)continue;const d=Math.atan2(c.y-a.y,c.x-a.x);
  for(let s=0;s<l;s+=4){const x=a.x+(c.x-a.x)*s/l,y=a.y+(c.y-a.y)*s/l;q.push({x,y,d,D:D+s});
   for(const e of es){if(e.sp0>0)continue;const near=hy(e.x-x,e.y-y)<e.r+b;if(!near){ins.delete(e);continue}if(ins.has(e))continue;ins.add(e);const c0=cnt.get(e)||0;if(c0>=e.hp)continue;
    // ほぼ通りぬける向き(敵の中心へ向かう向き)ではなく、進む向きで正面を判定
    if(front(e,d)){ev.push({D:D+s,e,d,t:'block',x,y});return{q,ev,len:D+s}}
    if(e.k==='y'&&!clone&&ad(d+PI,e.f)<.7){ev.push({D:D+s,e,d,t:'spear',x,y});return{q,ev,len:D+s}}
    cnt.set(e,c0+1);ev.push({D:D+s,e,d,t:'cut',x,y})}}
  D+=l}
 const z=p[p.length-1];q.push({x:z.x,y:z.y,d:q.length?q[q.length-1].d:0,D});return{q,ev,len:D}}
function mkPlan(){const p=mkPath(path),cnt=new Map(),o=[trace(p,cnt)];const n=L('bun');if(n)o.push(trace(p.map(a=>({x:W-a.x,y:a.y})),cnt,1));if(n>1)o.push(trace(p.map(a=>({x:W-a.x,y:TOP+BOT-a.y})),cnt,1));
 const al=es.filter(e=>!e.boss);return{r:o,cnt,all:al.length>2&&es.length===al.length&&al.every(e=>(cnt.get(e)||0)>=e.hp)}}
function pos(e){const b=cv.getBoundingClientRect();return{x:cl((e.clientX-b.left)/S,12,W-12),y:cl((e.clientY-b.top)/S,TOP+8,BOT)}}
function ext(q){let a=path[path.length-1],l=hy(q.x-a.x,q.y-a.y);if(l<5||path.len>=ink)return;const m=Math.min(l,ink-path.len),z=m/l;path.push({x:a.x+(q.x-a.x)*z,y:a.y+(q.y-a.y)*z});path.len+=m;plan=null}
let pid=null;
cv.addEventListener('pointerdown',e=>{snd();if(pid!==null&&e.isPrimary){pid=null;path=plan=null} // 離した合図が届かなかったとき、次の指で直る
 if(mode!=='play'||ph||path||pid!==null)return;if(ink<50){say(P.x,P.y-40,'墨が足りない','#fff');return}pid=e.pointerId;try{cv.setPointerCapture(pid)}catch(_){}path=[{x:P.x,y:P.y}];path.len=0;drawT=0;ext(pos(e))});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!path)return;const a=e.getCoalescedEvents?e.getCoalescedEvents():[];(a.length?a:[e]).forEach(v=>ext(pos(v)))});
function up(e){if(e.pointerId!==pid)return;pid=null;if(!path)return;if(path.length<2||path.len<12||mode!=='play'){path=plan=null;return}
 plan=mkPlan();ink-=path.len;dash={r:plan.r.map(o=>({...o,i:0,k:0})),all:plan.all,D:0,hits:[]};path=null;plan=null;ph='dash';tut=1;fx.dash()}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{if(e.pointerId===pid){pid=null;path=plan=null}});
for(const k of['contextmenu','selectstart','gesturestart'])document.addEventListener(k,e=>e.preventDefault());
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});

/* ───── 効果 ───── */
const say=(x,y,s,c='#fff',z=18)=>txt.push({x,y,s,c,z,t:0});
function burst(x,y,n,c,v=200,z=5){for(let i=0;i<n&&pt.length<320;i++){const a=R()*TAU,s=v*(.25+R());pt.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,c:Array.isArray(c)?c[R()*c.length|0]:c,z:z*(.5+R()),t:0,l:.45+R()*.6,a:R()*TAU})}}
function splat(x,y,r){bx.fillStyle='rgba(27,20,32,.3)';bx.beginPath();bx.ellipse(x,y+6,r,r*.6,0,0,TAU);bx.fill();for(let i=0;i<7;i++){const a=R()*TAU,d=r*(1+R()*.9);bx.beginPath();bx.arc(x+Math.cos(a)*d,y+6+Math.sin(a)*d*.6,1+R()*4,0,TAU);bx.fill()}}
let kills=0;
function dmg(e,n,a){if(e.dead)return;e.hp-=n;e.hit=.18;if(e.boss)say(e.x+R()*40-20,e.y-e.r-8,n,'#fff',26);if(e.hp>0)return;e.dead=1;kills++;score+=10*kills;
 halves.push({e:{...e},a,t:0});splat(e.x,e.y,e.r);burst(e.x,e.y,e.boss?70:14,['#1b1420','#1b1420',e.c,'#ffb7c9'],e.boss?420:220,e.boss?9:5);
 ink=Math.min(inkMax(),ink+45*L('ret'));
 if(e.boss){shake=18;stop=.35;flash=.6;fx.boom();score+=1000;for(const o of es)if(o!==e)dmg(o,9,R()*TAU);zo=[];ar=[]}
 if(e.k==='b')blast(e.x,e.y,96);
 const b=L('bang');if(b)blast(e.x,e.y,38+14*b,1);
 const l=L('bolt');if(l){es.filter(o=>!o.dead&&o!==e&&o.sp0<=0&&hy(o.x-e.x,o.y-e.y)<135).sort((p,q)=>hy(p.x-e.x,p.y-e.y)-hy(q.x-e.x,q.y-e.y)).slice(0,l).forEach(o=>{rings.push({bolt:1,x:e.x,y:e.y,x2:o.x,y2:o.y,t:0,l:.25});fx.zap();dmg(o,1,a)})}}
function blast(x,y,r,s){rings.push({x,y,r,t:0,l:.35});shake=Math.max(shake,s?4:10);if(!s)fx.boom();burst(x,y,s?6:18,['#ff8a1f','#ffd84d','#fff'],280,6);for(const o of es)if(!o.dead&&o.sp0<=0&&hy(o.x-x,o.y-y)<r+o.r*.6)dmg(o,1,Math.atan2(o.y-y,o.x-x)+PI/2)}
function hurt(){if(P.inv>0||ph)return;ow()}
function ow(){hp--;P.inv=1.5;shake=12;stop=.12;flash=.25;fx.hurt();burst(P.x,P.y,12,['#d9281e','#fff'],200);path=plan=null;pid=null;if(hp<=0){over()}}
function over(){mode='over';store.set('run',null);rec();setTimeout(()=>{if(mode!=='over')return;msg('無念…',ST[stage%10][0]+' '+(wave)+'陣目でたおれた（'+Q().n+'）<br>得点 '+score+'　さいこう '+best,'もう一度',()=>begin())},900)}
function rec(){if(score>best){best=score;store.set(bk(),best)}}

/* ───── 進行 ───── */
function endDash(){ // 鞘におさめた瞬間、いっせいに斬れる
 kills=0;const h=dash.hits,was=dash.all;for(let i=0;i<h.length;i++){fx.cut(Math.min(i,6));dmg(h[i].e,1,h[i].d)}
 if(h.length)shake=Math.max(shake,4+h.length*2);if(kills>1)say(cl(P.x,70,W-70),Math.max(TOP+40,P.y-58),kills+'体斬り！','#fff',20+Math.min(20,kills*3));
 if(was){score+=500;if(df&&hp<mhp){hp++;say(W/2,BOT-60,'一閃！ 体力+1','#ffc93c',26)}ink=inkMax();flash=.8;shake=20;fx.boom();burst(W/2,(TOP+BOT)/2,60,['#ffb7c9','#fff','#ffc93c'],480,8);zo=[];ar=[]}
 es=es.filter(e=>!e.dead);dash=null;ph='';issen=null;P.inv=Math.max(P.inv,.35)}
function step(dt){T+=dt;
 for(const a of[pt,txt,rings,halves])for(let i=a.length;i--;){const p=a[i];p.t+=dt;if(a===pt){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy=p.vy*.96+260*dt;p.a+=dt*5}if(p.t>(p.l||(a===halves?.75:.9)))a.splice(i,1)}
 shake*=Math.pow(.002,dt);flash=Math.max(0,flash-dt*2.2);if(ban){ban.t+=dt;if(ban.t>3.6)ban=null}
 if(mode!=='play')return;if(stop>0){stop-=dt;return}
 scarf.unshift({x:P.x,y:P.y});if(scarf.length>9)scarf.pop();
 if(ph==='dash'){dash.D+=2100*dt;let done=true;dash.r.forEach((o,j)=>{while(o.i<o.q.length-1&&o.q[o.i+1].D<=dash.D&&o.q[o.i+1].D<=o.len)o.i++;const q=o.q[o.i];if(o.i<o.q.length-1&&o.q[o.i+1].D<=o.len)done=false;
   if(!j){P.x=q.x;P.y=q.y;P.f=q.d;ar=ar.filter(a=>{if(hy(a.x-P.x,a.y-P.y)<26+blade()){burst(a.x,a.y,4,'#fff',120,3);return false}return true})}o.p=q;
   while(o.k<o.ev.length&&o.ev[o.k].D<=dash.D){const v=o.ev[o.k++];if(v.t==='cut'){dash.hits.push(v);burst(v.x,v.y,3,'#fff',150,3)}else if(v.t==='block'){fx.kan();shake=7;burst(v.x,v.y,12,['#ffd84d','#fff'],260,4);say(v.x,v.y-26,'カキン！','#ffd84d',20)}else if(!j)dash.ow=1}});
  if(done){tr.push({r:dash.r.map(o=>o.q.filter(q=>q.D<=o.len)),t:0});if(L('fire'))for(const o of dash.r)for(let i=0;i<o.q.length&&o.q[i].D<=o.len;i+=5)fl.push({x:o.q[i].x,y:o.q[i].y,t:0,l:1.4+L('fire')*.8,a:R()*9});
   const o=dash.r[0],v=o.ev[o.ev.length-1];if(v&&v.t!=='cut'){P.x=cl(P.x-Math.cos(v.d)*14,12,W-12);P.y=cl(P.y-Math.sin(v.d)*14,TOP+8,BOT)}
   ph='hold';pT=dash.all?1.05:dash.hits.length?.26:.04;if(dash.all){issen={t:0};fx.issen()}else if(dash.hits.length)fx.chin()}
  return}
 for(const a of tr)a.t+=dt;tr=tr.filter(a=>a.t<.5);
 if(ph==='hold'){pT-=dt;if(issen)issen.t+=dt;if(pT<=0){const w=dash.ow;endDash();if(w){P.inv=0;ow()}}return}
 let k=1;if(path){drawT+=dt;const q=Q();k=drawT<q.g?q.fl:Math.min(q.mx,q.fl+(drawT-q.g)*q.up)}const d=dt*k;if(lp)lp.frequency.value+=((path?700:18000)-lp.frequency.value)*.15;
 P.inv=Math.max(0,P.inv-d);if(!path)ink=Math.min(inkMax(),ink+dt*Q().rg*(1+.35*L('fast')));
 for(const f of fl)f.t+=d;fl=fl.filter(f=>f.t<f.l);
 const add=[];
 for(const e of es){e.hit=Math.max(0,(e.hit||0)-dt);if(e.sp0>0){e.sp0-=d;continue}e.wb+=d*6;const dx=P.x-e.x,dy=P.y-e.y,l=hy(dx,dy)||1,a=Math.atan2(dy,dx);let df=((a-e.f)%TAU+TAU*1.5)%TAU-PI;
  if(e.w<=0)e.f+=cl(df,-2*d*Q().sp,2*d*Q().sp);e.ga+=d*(e.k==='D'?.85:.65)*(df?1.35:1);
  if(fl.length&&fl.some(f=>hy(f.x-e.x,f.y-e.y)<e.r+9)){e.burn+=d;if(e.burn>.4){e.burn=0;kills=0;dmg(e,1,R()*TAU);if(!e.dead||1)fx.cut()}if(e.dead)continue}
  e.cd-=d;const far=e.k==='u'?210:e.k==='y'?105:e.boss?90:36+e.r*.6;
  if(e.w>0){e.w-=d;if(e.w<=0)atk(e,add)}
  else{let m=l>far?1:e.k==='u'&&l<150?-.8:0;const v=e.k==='n'?dt*(path?.75:1):d;if(e.k==='n'){e.wb+=path?dt*4:0;const z=Math.cos(e.wb*.45)*75*v;e.x-=dy/l*z;e.y+=dx/l*z}if(m){e.x+=dx/l*e.sp*m*v;e.y+=dy/l*e.sp*m*v}
   for(const o of es)if(o!==e&&o.sp0<=0){const q=hy(o.x-e.x,o.y-e.y)||1,w=e.r+o.r+3-q;if(w>0){e.x+=(e.x-o.x)/q*w*.2;e.y+=(e.y-o.y)/q*w*.2}}
   e.x=cl(e.x,e.r,W-e.r);e.y=cl(e.y,TOP+e.r,BOT);
   if(e.cd<=0&&(l<far+14||e.boss||e.k==='u')){if(e.boss){e.w=.5;bossAtk(e,add)}else{e.w={k:.75,t:.9,y:.95,u:.9,b:1,o:1.1,n:.8}[e.k]*Q().wu;e.f=a}}}}
 es=es.filter(e=>!e.dead);es.push(...add);
 for(const z of zo){z.t+=d;if(z.t>=z.T){z.d=1;fx.don();shake=Math.max(shake,6);burst(z.x,z.y,12,['#1b1420','#d9281e'],200);if(hy(P.x-z.x,P.y-z.y)<z.r+6)hurt()}}zo=zo.filter(z=>!z.d);
 for(const q of ar){q.x+=q.vx*d;q.y+=q.vy*d;if(hy(q.x-P.x,q.y-P.y)<14){q.d=1;hurt()}}ar=ar.filter(q=>!q.d&&q.x>-20&&q.x<W+20&&q.y>TOP-20&&q.y<H+20);
 if(mode!=='play')return;wT+=d;
 if(Q().rein&&es.length&&wT>Q().rein&&wave<ST[stage%10][3].length){ban={t:2,a:'',b:'援軍がきた！ いそいで斬れ！'};spawn()}
 if(!es.length){if(nextW<=0)nextW=wave<ST[stage%10][3].length?.55:1.1;nextW-=dt;if(nextW<=0){if(wave<ST[stage%10][3].length){spawn()}else clear()}}else nextW=0}
function atk(e,add){const l=hy(P.x-e.x,P.y-e.y);e.cd=(1.5+R())*Q().cd;e.sw=.2;
 if('kton'.includes(e.k)){noise(.12,.3,1500,700);if(l<e.r+(e.k==='o'?48:36))hurt()}
 else if(e.k==='y'){noise(.14,.4,2500,900);const u=(P.x-e.x)*Math.cos(e.f)+(P.y-e.y)*Math.sin(e.f),v=Math.abs(-(P.x-e.x)*Math.sin(e.f)+(P.y-e.y)*Math.cos(e.f));if(u>0&&u<150&&v<17)hurt()}
 else if(e.k==='u'){ar.push({x:e.x,y:e.y,vx:Math.cos(e.f)*200*Math.min(1.35,Q().sp),vy:Math.sin(e.f)*200*Math.min(1.35,Q().sp)});noise(.1,.3,4000,2000);e.cd=(2.2+R())*Q().cd}
 else if(e.k==='b'){e.dead=1;halves.push({e:{...e},a:0,t:.4});rings.push({x:e.x,y:e.y,r:84,t:0,l:.35});fx.boom();shake=9;burst(e.x,e.y,18,['#ff8a1f','#ffd84d'],260,6);if(l<84)hurt()}}
function bossAtk(e,add){const D=e.k==='D';e.n2=(e.n2||0)+1;e.cd=(D?2.7:3.1)*(df?Q().cd+.1:1);
 if(e.n2%3===0&&es.length<5+df*2){for(let i=0;i<(D?3:2)+df;i++){const a=R()*TAU;add.push({...TY[D&&i===0?'y':'k'],k:D&&i===0?'y':'k',hp:1,mh:1,x:cl(e.x+Math.cos(a)*90,25,W-25),y:cl(e.y+Math.sin(a)*90,TOP+30,BOT-10),f:a,sp0:.9,cd:1.5,w:0,wb:0,ga:0,burn:0})}}
 else if(D&&e.n2%3===1)for(let i=0;i<10;i++){const a=i/10*TAU+e.wb;ar.push({x:e.x,y:e.y,vx:Math.cos(a)*130,vy:Math.sin(a)*130})}
 else{zo.push({x:P.x,y:P.y,r:58,t:0,T:1.15*(df?.5+Q().wu/2:1)});if(D)for(let i=0;i<2;i++)zo.push({x:cl(P.x+R()*200-100,30,W-30),y:cl(P.y+R()*200-100,TOP+30,BOT),r:52,t:0,T:1.35})}}
function clear(){rec();if(stage===9){store.set('run',{stage:10,sk,score,hp,mhp,df});mode='over';fx.pick();msg('京にとうちゃく！',Q().n+'で、東海道をぜんぶ歩ききった！<br>得点 '+score+'　さいこう '+best,'この強さで裏道中へ',()=>{mode='play';pick(10)});return}pick(stage+1)}
function pick(n){mode='pick';hp=Math.min(mhp,hp+Q().heal);store.set('run',{stage:n,sk,score,hp,mhp,df,pick:1});const a=SK.filter(s=>L(s[0])<s[5]&&(s[0]!=='kabu'||n>1));for(let i=a.length;i--;){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
 $('pi').textContent='つぎは '+ST[n%10][0]+'（'+(n+1)+'つ目）　体力 '+hp+'/'+mhp;
 $('cards').innerHTML=a.slice(0,3).map(s=>`<button data-k="${s[0]}"><i class="b" style="background:${s[4]}">${s[1]}</i><span><strong class="b">${s[2]}</strong><small>${s[3]}</small><em>${L(s[0])?'強さ '+L(s[0])+' → '+(L(s[0])+1):'新しい技'}</em></span></button>`).join('');
 if(!a.length){startStage(n);return}
 let ok=0;setTimeout(()=>ok=1,350);$('cards').onclick=e=>{const b=e.target.closest('button');if(!b||!ok)return;ok=0;const k=b.dataset.k;sk[k]=L(k)+1;if(k==='life'){mhp++;hp=mhp}fx.pick();startStage(n)};show('pick')}
function show(id){for(const i of['title','pick','msg'])$(i).classList.toggle('on',i===id);$('pz').style.display=mode==='play'?'block':'none'}
function msg(h,p,b,f){$('mh').textContent=h;$('mp').innerHTML=p;$('m1').textContent=b;$('m1').onclick=()=>{snd();f()};show('msg')}
function begin(){sk={};score=0;best=store.get(bk())||0;hp=mhp=Q().hp;startStage(0)}
function title(){mode='title';pal=0;paint();es=[];ar=[];zo=[];fl=[];tr=[];halves=[];path=dash=plan=issen=ban=null;ph='';pid=null;const r=store.get('run'),b=$('ct');b.hidden=!okRun(r);if(!b.hidden)b.textContent='つづきから（'+(DF[r.df]||DF[0]).n+'・'+(r.stage>9?'裏':'')+ST[r.stage%10][0]+'）';show('title')}
$('go').onclick=()=>{snd();begin()};
$('ct').onclick=()=>{snd();const r=store.get('run');if(!okRun(r))return;df=DF[r.df]?r.df:0;dl();best=store.get(bk())||0;sk={...r.sk};score=r.score||0;hp=r.hp||5;mhp=r.mhp||5;r.pick?(hp=Math.max(1,hp-Q().heal),pick(r.stage)):startStage(r.stage)};
const dl=()=>[...$('df').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===df));dl();[...$('df').children].forEach((b,i)=>b.onclick=()=>{df=i;store.set('df',i);snd();fx.chin();dl()});
const sl=()=>$('sd').textContent=mute?'音 なし':'音 あり';sl();
$('sd').onclick=()=>{mute=!mute;store.set('mute',mute);snd();if(mas)mas.gain.value=mute?0:.5;sl()};
$('m2').onclick=title;
function pause(){if(mode!=='play')return;mode='pause';path=plan=null;pid=null;const on=Object.keys(sk).filter(k=>sk[k]).map(k=>{const s=SK.find(a=>a[0]===k);return s[2]+(sk[k]>1?'×'+sk[k]:'')}).join('、');msg('ひとやすみ',on?'おぼえた技：'+on:'技はまだない','つづける',()=>{mode='play';show()})}
$('pz').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(ac)ac.suspend()}else if(ac)ac.resume().catch(()=>{})});

/* ───── 絵 ───── */
const INK='#1b1420';
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function shield(r,a,w,c){g.lineCap='round';g.strokeStyle=INK;g.lineWidth=12;g.beginPath();g.arc(0,0,r+9,a-w,a+w);g.stroke();g.strokeStyle=c;g.lineWidth=7;g.beginPath();g.arc(0,0,r+9,a-w,a+w);g.stroke();for(const k of[-.5,0,.5])circ(Math.cos(a+w*k)*(r+9),Math.sin(a+w*k)*(r+9),2,INK)}
function oni(e){const r=e.r,w=Math.sin(e.wb)*.06,c=Math.cos(e.f),s=Math.sin(e.f);g.save();g.translate(e.x,e.y);
 g.fillStyle='rgba(27,20,32,.25)';g.beginPath();g.ellipse(0,r*.85,r*.95,r*.35,0,0,TAU);g.fill();
 if(e.sp0>0){const z=cl(1-e.sp0/.7,0,1);g.fillStyle=INK;g.beginPath();g.ellipse(0,r*.5,r*1.3*Math.sqrt(z),r*.5*Math.sqrt(z),0,0,TAU);g.fill();g.restore();return}
 const wd=e.w>0,jx=wd?Math.sin(T*60)*1.5:0;g.translate(jx,0);
 if(s<0)arms(e);
 g.save();g.scale(1+w,1-w);g.fillStyle=e.hit>0?'#fff':INK;
 // つの
 g.beginPath();if(e.k==='k'||e.k==='b'||e.k==='n'){g.moveTo(-5,-r*.8);g.lineTo(0,-r*1.5);g.lineTo(5,-r*.8)}else for(const q of[-1,1]){g.moveTo(q*r*.25,-r*.8);g.lineTo(q*r*.75,-r*1.45);g.lineTo(q*r*.75,-r*.5)}g.fill();
 g.beginPath();g.moveTo(-r,r*.5);g.bezierCurveTo(-r*1.15,-r*1.25,r*1.15,-r*1.25,r,r*.5);for(let i=0;i<4;i++){const x=r-r*.5*i;g.quadraticCurveTo(x-r*.12,r*(1+.12*Math.sin(e.wb+i*2)),x-r*.5,r*.62)}g.fill();
 const ex=c*r*.26,ey=s*r*.18-r*.12,er=r*.25;for(const q of[-1,1]){circ(ex+q*r*.36,ey,er,wd?'#ff3b2f':e.c);circ(ex+q*r*.36+c*er*.35,ey+s*er*.35,er*.45,INK)}
 g.strokeStyle=e.c;g.lineWidth=Math.max(2,r*.1);g.lineCap='round';g.beginPath();g.arc(ex,ey+r*.28,r*.26,.25,PI-.25);g.stroke();
 if(e.k==='o'||e.boss){g.fillStyle='#fff';for(const q of[-1,1]){g.beginPath();g.moveTo(ex+q*r*.2-3,ey+r*.5);g.lineTo(ex+q*r*.2,ey+r*.24);g.lineTo(ex+q*r*.2+4,ey+r*.5);g.fill()}}
 if(e.am&&e.hp>1){g.fillStyle='#8f9bb3';g.beginPath();g.moveTo(-r*.95,-r*.32);g.quadraticCurveTo(0,-r*1.75,r*.95,-r*.32);g.quadraticCurveTo(0,-r*.62,-r*.95,-r*.32);g.fill();g.strokeStyle='#ffc93c';g.lineWidth=3;g.beginPath();g.moveTo(-r*.6,-r*1.35);g.quadraticCurveTo(0,-r*.5,r*.6,-r*1.35);g.stroke()}
 if(e.k==='D'){g.fillStyle='#ffc93c';g.beginPath();g.moveTo(-r*.7,-r*.62);g.quadraticCurveTo(0,-r*.95,r*.7,-r*.62);g.lineTo(r*.9,-r*1.15);g.quadraticCurveTo(0,-r*1.0,-r*.9,-r*1.15);g.fill();circ(0,-r*.86,r*.16,'#d9281e')}
 g.restore();
 if(e.k==='b'){g.strokeStyle='#ffd84d';g.lineWidth=3;g.beginPath();g.moveTo(0,-r*1.4);g.quadraticCurveTo(8,-r*1.9,13,-r*1.6);g.stroke();circ(13,-r*1.6,3+R()*3,'#ff5a1f');g.strokeStyle='#ff8a1f';g.lineWidth=3;g.beginPath();g.ellipse(0,r*.42,r*.98,r*.26,0,0,PI);g.stroke()}
 if(s>=0)arms(e);
 if(e.boss){if(e.hit<=0||1)shield(r,e.ga,e.g,'#ffb13d');if(e.k==='D')shield(r,e.ga+PI,e.g,'#ff6a55')}
 if(e.mh>1&&!e.boss){for(let i=0;i<e.mh;i++)circ((i-(e.mh-1)/2)*11,-r*1.7,4,i<e.hp?'#d9281e':'rgba(27,20,32,.35)')}
 if(wd&&!e.boss){g.fillStyle='#d9281e';g.font='900 24px sans-serif';g.textAlign='center';g.fillText('!',0,-r*1.75)}
 g.restore()}
function arms(e){g.save();g.rotate(e.f);const r=e.r,w=e.w>0;g.lineCap='round';
 if(e.k==='t')shield(r*.75,0,.95,'#ffb13d');
 else if(e.k==='y'){const x=w?-10:e.sw>0?70:6;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(x-20,12);g.lineTo(x+54,12);g.stroke();g.strokeStyle='#ff6a55';g.lineWidth=3.5;g.stroke();g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(x+54,5);g.lineTo(x+76,12);g.lineTo(x+54,19);g.closePath();g.fill();g.stroke()}
 else if(e.k==='u'){g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.arc(8,0,20,-1.15,1.15);g.stroke();g.strokeStyle='#7fe0ff';g.lineWidth=3;g.stroke();g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.moveTo(16,-18);g.lineTo(w?2:16,0);g.lineTo(16,18);g.stroke()}
 else if(e.k==='k'||e.k==='o'||e.k==='n'){const a=w?-1.3:e.sw>0?.8:-.35;g.translate(r*.7,r*.5);g.rotate(a);g.strokeStyle=INK;g.lineWidth=r*.48;g.beginPath();g.moveTo(0,0);g.lineTo(r*1.05,0);g.stroke();g.strokeStyle=e.k==='n'?'#c58bff':'#a66a35';g.lineWidth=r*.28;g.stroke()}
 g.restore();if(e.sw>0)e.sw-=.016}
function samurai(x,y,f,al,clone,sc){g.save();g.globalAlpha=al;
 if(sc&&sc.length>1){g.lineCap='round';g.lineJoin='round';for(const[c,w]of[[INK,11],['#d9281e',7]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y-6);const b=f+PI;sc.forEach((q,i)=>{if(i)g.lineTo(q.x+Math.cos(b)*i*3.5,q.y-6+Math.sin(T*9-i*.9)*i*.7+i*.8)});g.stroke()}}
 g.translate(x,y);const s=Math.cos(f)<0?-1:1;g.fillStyle='rgba(27,20,32,.28)';g.beginPath();g.ellipse(0,18,17,6,0,0,TAU);g.fill();g.scale(s,1);
 g.strokeStyle=INK;g.lineWidth=3;g.lineJoin='round';const M=clone?'#b48be0':'#fff';
 g.fillStyle=clone?'#7b3fb5':'#2343a0';g.beginPath();g.moveTo(-11,4);g.lineTo(-15,19);g.lineTo(-2,19);g.lineTo(0,12);g.lineTo(3,19);g.lineTo(15,19);g.lineTo(11,4);g.closePath();g.fill();g.stroke();
 g.fillStyle=M;g.beginPath();g.moveTo(-10,-6);g.quadraticCurveTo(-17,2,-13,8);g.lineTo(13,8);g.quadraticCurveTo(17,2,10,-6);g.closePath();g.fill();g.stroke();
 g.fillStyle='#d9281e';g.fillRect(-13,4,26,4);
 g.fillStyle='#ffdcb8';g.beginPath();g.arc(0,-15,14,0,TAU);g.fill();g.stroke();
 g.fillStyle=INK;g.beginPath();g.arc(0,-16,14.5,PI*.98,TAU*1.0);g.quadraticCurveTo(6,-22,-2,-19);g.quadraticCurveTo(-8,-17,-14,-14);g.fill();g.beginPath();g.ellipse(-3,-33,4.5,7,-.5,0,TAU);g.fill();
 g.fillStyle='#fff';g.fillRect(-14,-21,28,4.5);circ(3,-12,2.1,INK);circ(10,-12,2.1,INK);g.lineWidth=2;g.beginPath();g.moveTo(5,-6);g.lineTo(9,-6);g.stroke();
 g.restore();
 // 刀
 g.save();g.globalAlpha=al;g.translate(x,y+3);g.rotate(ph==='dash'||path?f:f+(s>0?.9:-.9));g.lineCap='round';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(8,0);g.quadraticCurveTo(28,-3,43,-7);g.stroke();g.strokeStyle='#fff';g.lineWidth=3.5;g.stroke();g.strokeStyle='#ffc93c';g.lineWidth=5;g.beginPath();g.moveTo(11,-4);g.lineTo(11,4);g.stroke();g.restore()}
function line(q,w,c,d){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.setLineDash(d||[]);g.beginPath();q.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.setLineDash([])}
function label(s,x,y,z,c,o=INK,f='"Yuji Boku",serif',w=.22){g.font=z+'px '+f;g.textAlign='center';g.lineJoin='round';g.strokeStyle=o;g.lineWidth=z*w;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}
const MG='"Zen Maru Gothic",sans-serif';
function draw(){g.save();if(shake>.5)g.translate((R()-.5)*shake,(R()-.5)*shake);g.drawImage(bg,0,0,W,H);
 if(mode==='title'){demo();g.restore();return}
 for(const z of zo){const k=z.t/z.T;g.fillStyle='rgba(217,40,30,.28)';g.beginPath();g.arc(z.x,z.y,z.r,0,TAU);g.fill();g.fillStyle='rgba(217,40,30,.45)';g.beginPath();g.arc(z.x,z.y,z.r*k,0,TAU);g.fill();g.strokeStyle='#d9281e';g.lineWidth=3;g.beginPath();g.arc(z.x,z.y,z.r,0,TAU);g.stroke()}
 for(const e of es)if(e.w>0&&e.sp0<=0){g.save();g.translate(e.x,e.y);g.fillStyle='rgba(217,40,30,.3)';if(e.k==='y'||e.k==='u'){g.rotate(e.f);g.fillRect(0,e.k==='y'?-15:-3,e.k==='y'?150:420,e.k==='y'?30:6)}else if(!e.boss){g.beginPath();g.arc(0,0,e.k==='b'?84:e.r+(e.k==='o'?48:36),0,TAU);g.fill()}g.restore()}
 for(const f of fl){const k=1-f.t/f.l,z=(8+4*Math.sin(T*14+f.a))*Math.min(1,k*2);g.fillStyle='#e5491d';g.beginPath();g.moveTo(f.x-z,f.y+4);g.quadraticCurveTo(f.x-z,f.y-z,f.x,f.y-z*2.4);g.quadraticCurveTo(f.x+z,f.y-z,f.x+z,f.y+4);g.fill();circ(f.x,f.y,z*.5,'#ffd84d')}
 if(path){g.fillStyle='rgba(20,12,40,.38)';g.fillRect(-20,-20,W+40,H+40)}
 const al=[...es].sort((a,b)=>a.y-b.y);let me=0;const pl=()=>{me=1;if(P.inv>0&&!ph&&(T*14|0)%2)return;samurai(P.x,P.y,P.f,1,0,scarf);if(dash)dash.r.forEach((o,j)=>{if(j&&o.p)samurai(o.p.x,o.p.y,o.p.d,.85,1)})};
 for(const e of al){if(!me&&e.y>P.y)pl();oni(e)}if(!me)pl();
 for(const h of halves){const k=h.t/.75;for(const s of[-1,1]){g.save();g.globalAlpha=1-k*k;g.translate(h.e.x,h.e.y);g.rotate(h.a);g.translate(s*k*16,s*(3+k*h.e.r*1.1));g.rotate(s*k*.4);g.beginPath();g.rect(-120,s<0?-120:0,240,120);g.clip();g.rotate(-h.a);g.translate(-h.e.x,-h.e.y);oni({...h.e,hit:0,w:0,sp0:0});g.restore()}}
 for(const a of ar){const d=Math.atan2(a.vy,a.vx);g.save();g.translate(a.x,a.y);g.rotate(d);g.strokeStyle=INK;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-16,0);g.lineTo(10,0);g.stroke();g.strokeStyle='#7fe0ff';g.lineWidth=2.5;g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(8,-5);g.lineTo(18,0);g.lineTo(8,5);g.fill();g.restore()}
 if(path&&path.length>1){if(!plan)plan=mkPlan();plan.r.forEach((o,j)=>{const a=o.q.filter(q=>q.D<=o.len);line(a,(blade()+4)*2,j?'rgba(180,139,224,.3)':'rgba(255,255,255,.25)');line(a,7,j?'#7b3fb5':'#d9281e');line(a,3,'#fff');
   if(!j){const z=a[a.length-1];circ(z.x,z.y,8,'#d9281e');circ(z.x,z.y,4,'#fff')}
   for(const v of o.ev)if(v.t!=='cut'){g.strokeStyle=INK;g.lineCap='round';for(const[c,w]of[[INK,12],['#ff3b2f',7]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(v.x-11,v.y-11);g.lineTo(v.x+11,v.y+11);g.moveTo(v.x+11,v.y-11);g.lineTo(v.x-11,v.y+11);g.stroke()}}});
  for(const[e,n]of plan.cnt){g.strokeStyle=n>=e.hp?'#ffc93c':'#fff';g.lineWidth=4;g.beginPath();g.arc(e.x,e.y,e.r+8,0,TAU);g.stroke();if(e.hp>1)label(n+'/'+e.hp,e.x,e.y+e.r+24,17,'#fff',INK,'900 '+17+'px '+MG)}
  if(plan.all)label('一閃！',W/2,TOP+34,40,'#ffc93c')}
 if(dash){dash.r.forEach((o,j)=>{const a=o.q.slice(0,o.i+1);if(a.length>1){line(a,blade()*2+6,j?'rgba(180,139,224,.5)':'rgba(255,255,255,.55)');line(a,6,'#d9281e');line(a,3,'#fff')}});
  if(ph==='hold')for(const h of dash.hits){const e=h.e,c=Math.cos(h.d),s=Math.sin(h.d),l=e.r*1.9;line([{x:e.x-c*l,y:e.y-s*l},{x:e.x+c*l,y:e.y+s*l}],5,'#fff')}}
 for(const t of tr){g.globalAlpha=1-t.t*2;for(const a of t.r)if(a.length>1)line(a,12*(1-t.t*2)+1,'#fff');g.globalAlpha=1}
 for(const r of rings){const k=r.t/r.l;g.globalAlpha=1-k;if(r.bolt){const q=[];for(let i=0;i<7;i++)q.push({x:r.x+(r.x2-r.x)*i/6+(i%6?R()*18-9:0),y:r.y+(r.y2-r.y)*i/6+(i%6?R()*18-9:0)});line(q,8,'#c79200');line(q,3,'#fff')}else{g.strokeStyle='#ff8a1f';g.lineWidth=14*(1-k)+2;g.beginPath();g.arc(r.x,r.y,r.r*Math.sqrt(k),0,TAU);g.stroke();g.strokeStyle='#fff';g.lineWidth=4;g.stroke()}g.globalAlpha=1}
 for(const p of pt){g.globalAlpha=1-p.t/p.l;g.fillStyle=p.c;g.beginPath();g.ellipse(p.x,p.y,p.z,p.z*.6,p.a,0,TAU);g.fill()}g.globalAlpha=1;
 for(const t of txt){g.globalAlpha=Math.min(1,(.9-t.t)*3);label(t.s,t.x,t.y-t.t*34,t.z*(1+.5*Math.max(0,.15-t.t)/.15),t.c)}g.globalAlpha=1;
 if(issen){const k=issen.t;g.fillStyle='rgba(217,40,30,'+Math.min(.92,k*6)+')';g.fillRect(-20,-20,W+40,H+40);for(const e of es)oni({...e,hit:0,w:0});samurai(P.x,P.y,P.f,1,0);const q=dash.r[0].q.filter(q=>q.D<=dash.r[0].len);line(q,5,'#fff');const z=150*(1+Math.max(0,.18-k)*6);g.globalAlpha=cl(k*7,0,1);label('一',W/2,H*.4,z,'#fff',INK,undefined,.1);if(k>.22){label('閃',W/2,H*.4+150,150*(1+Math.max(0,.34-k)*6),'#fff',INK,undefined,.1)}g.globalAlpha=1}
 g.restore();
 // 上下の表示
 g.textAlign='left';for(let i=0;i<mhp;i++){const x=22+i*25,y=29+UP;circ(x,y,11,INK);if(i<hp){circ(x,y,8,'#d9281e');circ(x-3,y-3,2.5,'#ff9a8f')}}
 g.font='900 16px '+MG;g.lineWidth=4;g.strokeStyle=INK;g.fillStyle='#fff';const s1=ST[stage%10][0]+'　'+Math.min(wave||1,ST[stage%10][3].length)+'/'+ST[stage%10][3].length+'陣',s2=score+'点';g.strokeText(s1,12,62+UP);g.fillText(s1,12,62+UP);g.strokeText(s2,12,84+UP);g.fillText(s2,12,84+UP);
 const iw=W-90,m=inkMax(),u=(path?ink-path.len:ink)/m,y=H-32-DN;g.fillStyle=INK;g.beginPath();g.roundRect?g.roundRect(56,y,iw+10,20,10):g.rect(56,y,iw+10,20);g.fill();g.fillStyle=ink<50?'#d9281e':'#fff';if(u>.01){g.beginPath();g.roundRect?g.roundRect(60,y+4,Math.max(12,iw*u+2),12,6):g.rect(60,y+4,iw*u,12);g.fill()}circ(34,y+10,18,INK);label('墨',34,y+18,23,'#fff',INK);
 const b=boss();if(b){const x=70,w=W-140,q=104+UP;g.fillStyle=INK;g.fillRect(x-3,q-3,w+6,14);g.fillStyle='#ff3b2f';g.fillRect(x,q,w*Math.max(0,b.hp/b.mh),8);label(b.n,W/2,q-8,20,'#fff')}
 if(ban&&!issen){const k=Math.min(1,ban.t*5,(3.6-ban.t)*4);g.globalAlpha=cl(k,0,1);const h=ban.t<2?118:46,y=ban.t<2?H*.34:TOP-2;g.fillStyle=ban.t<2?'#d9281e':INK;g.fillRect(0,y,W,h);if(ban.t<2)label(ban.a,W/2,y+62,52,'#fff','#7d120c');g.fillStyle='#fff';g.textAlign='center';let z=16;g.font='900 16px '+MG;while(g.measureText(ban.b).width>W-20&&z>11)g.font='900 '+(--z)+'px '+MG;g.fillText(ban.b,W/2,ban.t<2?y+98:y+29);g.globalAlpha=1}
 if(stage===0&&!tut&&es.length&&!path&&es.every(e=>e.sp0<=0)){const k=(T*.55)%1,e=es,q=[P,...e],i=Math.min(q.length-2,k*(q.length-1)|0),f=k*(q.length-1)-i,x=q[i].x+(q[i+1].x-q[i].x)*f,y=q[i].y+(q[i+1].y-q[i].y)*f;line([...q.slice(0,i+1),{x,y}],5,'rgba(255,255,255,.9)',[2,11]);circ(x,y,17,'rgba(255,255,255,.45)');circ(x,y,10,'#fff')}
 if(flash>0){g.fillStyle='rgba(255,255,255,'+Math.min(.9,flash)+')';g.fillRect(0,0,W,H)}}
function demo(){ // 表紙の絵
 const m=H*.53,a=[['o',88,m-62,.5],['k',52,m+62,.1],['t',150,m+48,.6],['b',74,m-150,.9]];for(const[k,x,y,f]of a)oni({...TY[k],mh:1,k,x,y,f,wb:T*5+x,w:0,sp0:0,hit:0,ga:0});
 const q=[];for(let i=0;i<=40;i++){const t=i/40;q.push({x:-20+t*225,y:m-95+Math.sin(t*4.2)*115+t*60})}line(q,20,'rgba(255,255,255,.5)');line(q,8,'#d9281e');line(q,4,'#fff');
 const z=q[40];g.save();g.translate(z.x,z.y);g.scale(2.1,2.1);samurai(0,0,-.35,1,0,[0,1,2,3,4,5,6,7,8].map(i=>({x:-i*3,y:i})));g.restore();
 for(let i=0;i<16;i++){const t=(T*.09+i*.137)%1;g.fillStyle=i%3?'#ffd0d8':'#fff';g.beginPath();g.ellipse((i*67+t*120)%W,t*H,5,3,T+i,0,TAU);g.fill()}}

$('ver').textContent='版 '+PWA.build;
let last=0,frozen=false;
function loop(t){const dt=cl((t-last)/1000||0,0,.033);last=t;if(mode!=='pause'&&!frozen)step(dt);music();draw();requestAnimationFrame(loop)}
size();title();if(document.fonts)document.fonts.load('40px "Yuji Boku"','一閃墨いっせん道中').catch(()=>{});
requestAnimationFrame(loop);
// ui-check.js が中をのぞくための入口。frozen = true で時計を止め、step で自分で進める
window.__app={get mode(){return mode},get es(){return es},set es(v){es=v},get P(){return P},get hp(){return hp},set hp(v){hp=v},get mhp(){return mhp},get ink(){return ink},set ink(v){ink=v},get stage(){return stage},get wave(){return wave},set wave(v){wave=v},get score(){return score},get ph(){return ph},get path(){return path},get sk(){return sk},get df(){return df},get ac(){return ac},get geo(){return{S,H,W,TOP,BOT,UP,DN}},set frozen(v){frozen=v},get ban(){return ban},set ban(v){ban=v},get zo(){return zo},get ar(){return ar},TY,DF,ST,SK,PAL,step,draw,size,clear,over,spawn,title,store,rec0,go(n,s,d){if(d!=null)df=d;sk=s||{};hp=mhp=99;startStage(n)}};
}
