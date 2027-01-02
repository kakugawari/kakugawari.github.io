'use strict';
const $=i=>document.getElementById(i),cv=$('c'),c=cv.getContext('2d');
const W='#f2f0ea',R='#ff4a2b',GR=8.1,TH=23,UNIT=5,SAFE=10,SIDE=7,LEAN=.24,SOFT=4;
// 1m = 5単位。重力は月と同じ1.62m/s²
// 地形は左から右へたどる1本の線。線の右手側が岩。折り返せば、ほら穴になる
const ST=[
{n:'静かの海',r:'しずかのうみ',h:'落ちる速さを、短い噴射で消していく。',s:[0,210,0,0],fuel:9,eco:.45,pad:[-22,22,0],
 f:[[-420,520],[-330,500],[-240,90],[-150,40],[-80,12],[-22,0],[22,0],[90,16],[170,34],[250,110],[330,500],[420,520]]},
{n:'晴れの海',r:'はれのうみ',h:'横の勢いは、反対に傾けて消す。',s:[-150,210,16,0],fuel:10,eco:.45,pad:[52,86,0],
 f:[[-520,520],[-400,500],[-300,70],[-200,20],[-120,34],[-60,10],[0,22],[52,0],[86,0],[140,30],[210,26],[290,120],[380,500],[480,520]]},
{n:'虹の入江',r:'にじのいりえ',h:'山をこえて、入江の底へ。',s:[-170,190,14,4],fuel:12,eco:.4,pad:[105,135,-10],
 f:[[-540,520],[-420,500],[-320,80],[-200,30],[-110,50],[-50,110],[0,142],[45,120],[78,30],[105,-10],[135,-10],[165,40],[190,130],[260,170],[360,500],[480,520]]},
{n:'雲の海',r:'くものうみ',h:'せまい谷。まっすぐ、しずかに。',s:[-90,290,12,0],fuel:13,eco:.24,pad:[57,83,-40],
 f:[[-500,620],[-380,600],[-280,190],[-160,170],[-60,182],[20,170],[44,150],[42,60],[50,-20],[57,-40],[83,-40],[92,-18],[104,50],[100,140],[122,172],[220,160],[320,220],[420,600],[540,620]]},
{n:'蒸気の海',r:'じょうきのうみ',h:'ふき上がる蒸気に、持ち上げられる。',s:[-180,170,16,0],fuel:14,eco:.36,pad:[118,144,0],
 vent:[[-70,26,15,150,0],[20,22,15,150,1.5],[88,16,11,110,.7]],
 f:[[-560,520],[-440,500],[-330,80],[-220,20],[-85,26],[-55,26],[-20,60],[5,22],[35,22],[60,52],[78,16],[98,16],[118,0],[144,0],[170,50],[200,140],[290,200],[380,500],[500,520]]},
{n:'夢の湖',r:'ゆめのみずうみ',h:'縦穴を降りて、天井の下へ。',s:[-90,270,10,0],fuel:17,eco:.25,pad:[152,178,-70],
 f:[[-500,620],[-380,600],[-260,180],[-140,160],[-40,172],[0,150],[-6,60],[4,-40],[20,-68],[70,-60],[120,-66],[152,-70],[178,-70],[205,-60],[222,-20],[205,12],[150,20],[100,8],[62,14],[66,80],[60,146],[100,172],[220,160],[340,230],[440,600],[560,620]]},
{n:'雨の海',r:'あめのうみ',h:'降ってくる石のすき間を読む。',s:[-170,240,14,0],fuel:14,eco:.34,pad:[92,118,0],rain:1,
 f:[[-540,520],[-420,500],[-310,90],[-200,24],[-130,44],[-70,14],[-10,36],[50,8],[92,0],[118,0],[150,20],[210,40],[300,120],[390,500],[500,520]]},
{n:'嵐の大洋',r:'あらしのたいよう',h:'太陽風にあおられながら、塔のてっぺんへ。',s:[-150,260,10,0],fuel:15,eco:.34,pad:[63,87,110],wind:6.5,
 f:[[-520,520],[-400,500],[-290,60],[-180,-10],[-90,16],[-10,-20],[36,0],[52,60],[63,110],[87,110],[96,62],[116,4],[180,-16],[260,30],[370,500],[480,520]]},
{n:'危機の海',r:'ききのうみ',h:'燃料は、ほとんどない。遠い。',s:[-260,170,22,8],fuel:10.5,eco:.08,pad:[226,252,0],
 f:[[-620,520],[-500,500],[-400,90],[-280,24],[-190,60],[-120,96],[-60,40],[10,80],[60,104],[110,44],[170,60],[200,20],[226,0],[252,0],[290,40],[350,120],[440,500],[560,520]],
 rock:[[[-150,230],[-100,196],[-40,214],[-20,262],[-70,300],[-140,282]],[[90,210],[130,176],[176,190],[190,240],[140,262]]]},
{n:'月の裏側',r:'つきのうらがわ',h:'光も声も、とどかない。',s:[-80,260,8,0],fuel:24,eco:.25,pad:[-14,10,-190],dark:1,
 f:[[-500,620],[-380,600],[-260,190],[-150,170],[-50,176],[0,150],[-8,70],[6,0],[40,-20],[90,-14],[130,-30],[136,-80],[120,-112],[60,-108],[0,-100],[-40,-112],[-62,-150],[-44,-186],[-14,-190],[10,-190],[60,-182],[130,-176],[190,-150],[208,-90],[200,0],[170,44],[120,56],[70,50],[62,100],[70,150],[120,176],[240,170],[350,230],[450,600],[570,620]]}
];
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function jag(p,pad,r,close){const o=[];const n=p.length-(close?0:1);
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%p.length];o.push(a);
  if(pad&&a[0]===pad[0]&&b[0]===pad[1]&&a[1]===pad[2]&&b[1]===pad[2])continue;
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(L/15));
  for(let j=1;j<k;j++){const t=(j+(r()-.5)*.5)/k,m=(r()-.5)*Math.min(7,L*.14);o.push([lerp(a[0],b[0],t)-(b[1]-a[1])/L*m,lerp(a[1],b[1],t)+(b[0]-a[0])/L*m])}}
 if(!close)o.push(p[p.length-1]);return o}
ST.forEach((s,i)=>{const r=rng(77+i*13);s.line=jag(s.f,s.pad,r);s.rocks=(s.rock||[]).map(p=>jag(p,null,r,1));
 s.seg=[];const add=(a,b)=>{const pd=a[0]===s.pad[0]&&b[0]===s.pad[1]&&a[1]===s.pad[2]&&b[1]===s.pad[2];s.seg.push([a[0],a[1],b[0],b[1],pd])};
 for(let k=1;k<s.line.length;k++)add(s.line[k-1],s.line[k]);
 s.rocks.forEach(p=>p.forEach((a,k)=>add(a,p[(k+1)%p.length])));
 // 岩の内側へのかすかな線
 s.hatch=[];for(let k=1;k<s.line.length-1;k++){if(r()<.45)continue;const a=s.line[k-1],b=s.line[k+1],q=s.line[k],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d=5+r()*16,t=r()*8-4;
  s.hatch.push([q[0],q[1],q[0]+(b[1]-a[1])/L*d+t,q[1]-(b[0]-a[0])/L*d])}
 if(s.rain){s.stones=[];const q=rng(5);while(s.stones.length<13){const x0=-190+q()*420,vx=-16,vy=-62,y0=380;let t=0,y=y0,x=x0;while(t<9){t+=.05;x=x0+vx*t;y=y0+vy*t;if(y<=ground(s,x,y+6).y)break}
  if(x>s.pad[0]-22&&x<s.pad[1]+22)continue;s.stones.push({x0,y0,vx,vy,life:t,at:s.stones.length*.62})}s.cyc=13*.62}
});
function ground(s,x,y){let g=-1e4,p=false;for(const e of s.seg){if((e[0]<=x)!==(e[2]<=x)){const v=e[1]+(e[3]-e[1])*(x-e[0])/(e[2]-e[0]);if(v<=y+1&&v>g){g=v;p=e[4]}}}return{y:g,p}}
const HULL=[[-7,-5],[7,-5],[4.6,2.5],[2.4,6.5],[-2.4,6.5],[-4.6,2.5]];
function hit(s,x,y,a){const C=Math.cos(a),S=Math.sin(a),P=HULL.map(p=>[x+p[0]*C+p[1]*S,y-p[0]*S+p[1]*C]);let h=0;
 for(const e of s.seg){if(Math.max(e[0],e[2])<x-10||Math.min(e[0],e[2])>x+10||Math.max(e[1],e[3])<y-10||Math.min(e[1],e[3])>y+10)continue;
  for(let i=0;i<6;i++){const p=P[i],q=P[(i+1)%6],d=(q[0]-p[0])*(e[3]-e[1])-(q[1]-p[1])*(e[2]-e[0]);if(!d)continue;
   const t=((e[0]-p[0])*(e[3]-e[1])-(e[1]-p[1])*(e[2]-e[0]))/d,u=((e[0]-p[0])*(q[1]-p[1])-(e[1]-p[1])*(q[0]-p[0]))/d;
   if(t>=0&&t<=1&&u>=0&&u<=1){if(e[4])return 2;h=1}}}return h}
function fresh(i){const s=ST[i];return{i,s,x:s.s[0],y:s.s[1],vx:s.s[2],vy:s.s[3],a:0,fuel:s.fuel,th:0,t:0,end:null,path:[[s.s[0],s.s[1],0]],pt:0}}
const ventOn=(v,t)=>{const p=(t+v[4])%3.2;return p<1.7?Math.min(1,p*4,(1.7-p)*4):0};
const windAt=(s,t)=>s.wind?s.wind*Math.sin(t*.9)*(.7+.3*Math.sin(t*.37)):0;
const stoneAt=(s,o,t)=>{const u=((t+6-o.at)%s.cyc+s.cyc)%s.cyc;return u<o.life?[o.x0+o.vx*u,o.y0+o.vy*u,u]:null};
function step(g,dt,on,tilt){if(g.end)return;const s=g.s;g.t+=dt;
 const fire=on&&g.fuel>0;g.th+=((fire?1:0)-g.th)*Math.min(1,dt*16);if(fire)g.fuel=Math.max(0,g.fuel-dt);
 const tg=on?cl(tilt,-1,1)*1.05:0;g.a+=cl((tg-g.a)*Math.min(1,dt*(on?11:4)),-4*dt,4*dt);
 let ax=Math.sin(g.a)*TH*g.th+windAt(s,g.t),ay=Math.cos(g.a)*TH*g.th-GR;
 if(s.vent)for(const v of s.vent){const k=ventOn(v,g.t),h=g.y-v[1];if(k&&Math.abs(g.x-v[0])<v[2]&&h>0&&h<v[3])ay+=24*k*(1-h/v[3])}
 g.vx+=ax*dt;g.vy+=ay*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
 if((g.pt+=dt)>.06){g.pt=0;g.path.push([g.x,g.y,fire?1:0])}
 if(s.stones)for(const o of s.stones){const p=stoneAt(s,o,g.t);if(p&&Math.hypot(p[0]-g.x,p[1]-g.y)<7.5)return g.end={ok:0,why:'石に当たった'}}
 const h=hit(s,g.x,g.y,g.a);if(!h)return;g.path.push([g.x,g.y,0]);const v=Math.hypot(g.vx,g.vy);
 if(h===1)g.end={ok:0,why:'岩にふれた'};
 else if(g.x-6<s.pad[0]-1||g.x+6>s.pad[1]+1)g.end={ok:0,why:'足がはみ出した'};
 else if(Math.abs(g.a)>LEAN)g.end={ok:0,why:'傾きすぎ'};
 else if(-g.vy>SAFE)g.end={ok:0,why:'速すぎた'};
 else if(Math.abs(g.vx)>SIDE)g.end={ok:0,why:'横にすべった'};
 else g.end={ok:1,v,q:v<=SOFT,e:g.fuel/s.fuel>=s.eco};}

// ---- ロケットと炎(見た目だけ。当たり判定と性能はどれも同じ) ----
// p:点の列 f:塗り 0なし 1黒 2白 3朱。mは左右対称の片側から全体を作る。tは左右に1つずつ
const m=(f,...q)=>[{f,p:[...q,...q.slice().reverse().map(a=>[-a[0],a[1]]),q[0]]}],tw=(f,...q)=>[{f,p:q},{f,p:q.map(a=>[-a[0],a[1]])}];
const leg=(x,y)=>[...tw(0,[x,y],[6.6,-5]),...tw(0,[5.4,-5],[7.8,-5])],noz=(w,y)=>m(1,[w*.5,y],[w,-3.9]);
const SH=[
{n:'初号機',d:'すべては、ここから。',c:0,s:[...m(1,[1.2,6.5],[3.2,5.4],[4.2,3],[3,1]),...m(1,[4.6,1],[4.6,-2]),...leg(4.6,-.4),...tw(0,[2.6,-2],[6.1,-3.8]),...noz(1.9,-2),{f:0,p:[[-1.6,3],[0,4.9],[1.6,3],[-1.6,3]]},{f:0,p:[[2,6.1],[2.9,8.4]]}]},
{n:'つばめ',d:'小さな羽が生えた。',c:200,s:[...tw(1,[3,2.6],[7.4,-.6],[6.6,-2.6],[3.4,-1.2],[3,2.6]),...leg(3.6,-1.6),...noz(1.9,-2),...m(1,[0,8.4],[1.6,7],[3.2,3.6],[3.6,-2]),...m(3,[1.1,5.6],[1.7,4],[0,3.2]),...m(0,[3.5,.4])]},
{n:'流星',d:'銀の胴に、朱の鼻先。',c:450,s:[...tw(3,[2.6,1.2],[6.2,-2],[6.9,-5],[3,-2.4],[2.6,1.2]),...leg(5.4,-2.8),...noz(2,-2.4),...m(2,[0,10.6],[1.6,8.4],[2.9,4.6],[3.1,1],[2.3,-2.6]),...m(3,[0,10.6],[1.6,8.4],[2.1,7]),...m(1,[.6,5.4],[1.3,4.6],[1.3,3.6],[.6,2.8])]},
{n:'双子',d:'二本のブースターを抱く。',c:800,s:[...leg(5.6,-2.6),...m(0,[4.6,2.4]),...m(0,[4.6,-1]),...tw(1,[5.4,5.4],[6.7,3.4],[6.7,-2.2],[4.1,-2.2],[4.1,3.4],[5.4,5.4]),...tw(3,[5.4,5.4],[6.7,3.4],[4.1,3.4],[5.4,5.4]),...tw(0,[4.6,-2.2],[4.1,-3.6],[6.7,-3.6],[6.2,-2.2]),...noz(1.7,-2.4),...m(1,[0,10.8],[1.3,9],[2.5,5.6],[2.5,-2.4]),...m(2,[2.5,5],[2.5,3.4]),...m(2,[2.5,-.6],[2.5,-1.4]),...tw(0,[0,10.8],[0,12])]},
{n:'兜',d:'三日月の前立て。',c:1200,s:[...tw(2,[1,6.2],[4.2,7.2],[6.4,10],[6.8,13],[7.6,9.6],[6.2,6.2],[3.4,4.6],[1,6.2]),...leg(5.8,-2),...noz(2.2,-2.4),...tw(1,[3.2,3],[7.6,1.4],[7,-1],[3.6,-.2],[3.2,3]),...tw(1,[3.4,.2],[7,-1],[6.3,-3],[3.4,-2],[3.4,.2]),...m(1,[0,8.2],[2.2,7],[3.6,4],[3.6,-2.4]),...m(2,[3.6,2.6],[3.6,1.6]),...m(3,[0,6.4],[1.2,4.9],[0,3.6]),...m(0,[3.5,-.4])]},
{n:'折鶴',d:'一枚の銀紙から折った翼。',c:1800,s:[...tw(1,[1.6,3],[9.6,8.2],[7.6,1.2],[2.6,-1.6],[1.6,3]),...tw(2,[1.6,3],[9.6,8.2],[5.2,1.9],[1.6,3]),...tw(0,[7.6,1.2],[5.2,1.9],[2.6,-1.6]),...leg(4,-.8),...noz(1.8,-2.4),...m(1,[0,12],[1.1,7.4],[2.6,2.6],[1.8,-2.6]),{f:2,p:[[0,12],[1.1,7.4],[2.6,2.6],[0,4.4],[0,12]]},...m(3,[0,12],[.55,9.7]),...tw(0,[0,4.4],[1.8,-2.6])]},
{n:'夜叉',d:'黒い刃。牙は朱。',c:2600,s:[...tw(1,[2.4,6],[6.2,1.6],[10,2.8],[8.6,-1.4],[6.4,-3.4],[3,-1.4],[2.4,6]),...tw(3,[6.2,1.6],[10,2.8],[8.6,-1.4],[6.2,1.6]),...tw(0,[2.4,6],[4.4,.2],[6.4,-3.4]),...leg(6.2,-3.2),...tw(0,[3.2,-1.6],[2.6,-3.6],[4.8,-3.6],[4.6,-2.6]),...m(1,[.5,12.6],[2.6,6.6],[3,-.6],[1.4,-3]),...m(2,[0,10],[1.5,6.6],[0,7.6]),...tw(3,[.7,4.6],[2,5.6],[1.8,4],[.7,4.6]),...tw(0,[0,2.4],[3,-.6])]},
{n:'月光',d:'月が、つばさになった。',c:4000,s:[...tw(2,[3,-1.6],[7.4,.4],[9.6,4.2],[9.4,8.6],[6.8,12.4],[8,8.2],[7.2,4.6],[4.8,2.2],[2.6,1.4],[3,-1.6]),...tw(3,[5.2,5.6],[6.4,8.2],[5,11],[4.4,8],[5.2,5.6]),...tw(2,[2.4,0],[5.8,-2.4],[6.6,-5],[2.6,-2.6],[2.4,0]),...leg(5.8,-2.4),...noz(2.3,-2.6),...m(1,[0,14],[1.1,10.4],[2.7,5.4],[2.9,0],[1.9,-2.8]),...m(2,[0,14],[1.1,10.4],[1.5,9.2],[0,8]),...m(3,[0,6.4],[1.2,4.4],[0,2.4]),...tw(0,[2.8,2.4],[1,.4],[1,-2.8]),...tw(0,[2.2,6.8],[1,7.4],[0,8])]}
];
const FL=[{n:'朱',d:'はじまりの炎。',c:0,k:'#ff4a2b'},{n:'白刃',d:'細く、するどく。',c:150,k:'#ffffff'},{n:'蒼炎',d:'二またの青。',c:400,k:'#62b8ff'},{n:'衝撃波',d:'つらなるひし形。',c:900,k:'#ffc23d'},{n:'極光',d:'オーロラがゆれる。',c:1500,k:'#6df2b0'}];
const COL=[null,'#000','#f2f0ea','#ff4a2b'];
const fix=()=>{for(const[k,o,L]of[['ship','own',SH],['fl','ownf',FL]]){sv[o]=Array.isArray(sv[o])?sv[o].filter(i=>L[i]):[];if(!sv[o].includes(0))sv[o].push(0);if(!sv[o].includes(sv[k]))sv[k]=0}};
const svg=(i,k)=>k?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H17" stroke="#f2f0ea" stroke-width="1.5"/><path d="${['M9 4L12 20L15 4M12 4V12','M8 4V14M12 4V22M16 4V14','M8 4L9 19L11 4M13 4L15 19L16 4','M12 4L15 8L12 12L9 8ZM12 12L14 15.500L12 19L10 15.500Z','M8 4Q5 10 9 19M12 4Q15 12 11 22M16 4Q20 10 15 18'][i]}" fill="none" stroke="${FL[i].k}" stroke-width="1.4"/></svg>`:`<svg viewBox="-11 -15 22 22" aria-hidden="true">${SH[i].s.map(l=>`<path d="M${l.p.map(q=>q[0].toFixed(1)+' '+(-q[1]).toFixed(1)).join('L')}" fill="${COL[l.f]||'none'}" stroke="#f2f0ea" stroke-width=".45" stroke-linejoin="round"/>`).join('')}</svg>`;

// ---- 保存 ----
/* 記録は殻の置き場 (kakugawari:shizuka) の data.app。こわれた中身でも開けるように、形を見てから使う */
const store=Shell.createStore({app:APP.id});
let sv=(o=>{const O=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},N=v=>Number.isFinite(v)&&v>=0,I=v=>Array.isArray(v)?v.filter(Number.isInteger):[];o=O(o);const r={m:{},b:{},fail:{},open:N(o.open)?o.open:0,mute:o.mute===true,ship:o.ship,fl:o.fl,own:I(o.own),ownf:I(o.ownf)};
 if(N(o.yen))r.yen=Math.floor(o.yen);ST.forEach((_,i)=>{const m=O(o.m)[i],b=O(o.b)[i],f=O(o.fail)[i];if(Array.isArray(m))r.m[i]=[0,1,2].map(k=>m[k]?1:0);if(N(b))r.b[i]=b;if(N(f))r.fail[i]=f|0});return r})(store.data.app);
sv.open=cl(sv.open|0,0,9);
// 前の版で取った丸のぶんも、お金に変える
if(!Number.isFinite(sv.yen))sv.yen=Object.values(sv.m).reduce((a,m)=>a+(Array.isArray(m)?m.filter(Boolean).length:0)*100,0);
fix();
const save=()=>{store.data.app=sv;store.save()};
// ---- 音 ----
let ac,eng,mas;
function audio(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();mas=ac.createGain();mas.gain.value=sv.mute?0:1;mas.connect(ac.destination);
 const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.04*(Math.random()*2-1))/1.02;d[i]=l*5}
 const n=ac.createBufferSource();n.buffer=b;n.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;eng=ac.createGain();eng.gain.value=0;n.connect(f).connect(eng).connect(mas);n.start()}
 if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}}
function beep(f,d=.18,v=.07,w=0,ty='sine'){if(!ac)return;const t=ac.currentTime+w,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(mas);o.start(t);o.stop(t+d+.02)}
function thud(){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(26,t+.7);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(g).connect(mas);o.start(t);o.stop(t+1)}
function chord(n){[220,330,440,660].slice(0,n+1).forEach((f,i)=>{beep(f,2.6,.045,.5+i*.16)})}

// ---- 画面の状態 ----
let gain=0,VW,VH,D,mode='title',g=fresh(0),ghost=null,ep=0,parts=[],dust=[],shake=0,lastFuel=0,now=0;
let cam={x:0,y:0,z:1};const inp={id:null,on:false,x0:0,x:0,y:0,k:0};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let UP=0,DN=0; // 時計と下の棒のよはく
function size(){const q=getComputedStyle($('safe'));UP=parseFloat(q.paddingTop)||0;DN=parseFloat(q.paddingBottom)||0;D=Math.min(2,devicePixelRatio||1);VW=cv.clientWidth;VH=cv.clientHeight;cv.width=VW*D;cv.height=VH*D}addEventListener('resize',size);if(window.ResizeObserver)new ResizeObserver(()=>{if(cv.clientWidth!==VW||cv.clientHeight!==VH)size()}).observe(cv);size();
const base=()=>Math.min(VW/165,VH/250);
function show(...a){document.querySelectorAll('.s').forEach(e=>e.classList.toggle('on',a.includes(e.id)))}
function ready(i){ghost=g&&g.i===i&&g.path.length>4&&mode!=='title'?g.path:null;g=fresh(i);mode='ready';ep=0;parts=[];dust=[];release();$('in').textContent=g.s.n;$('ir').textContent=g.s.r;$('ih').textContent=g.s.h;show('hud','intro');const z=base();cam={x:g.x,y:g.y-VH*.08/z,z}}
function title(){g=fresh(0);g.x=0;g.y=5;mode='title';show('title');cam={x:0,y:26,z:base()*1.25}}
function list(){mode='list';release();show('list');marks();$('rows').innerHTML=ST.map((s,i)=>{const p=s.line.filter(q=>q[0]>Math.min(s.s[0],s.pad[0])-70&&q[0]<Math.max(s.s[0],s.pad[1])+90),x0=Math.min(...p.map(q=>q[0])),x1=Math.max(...p.map(q=>q[0])),y0=Math.min(s.pad[2]-20,...p.map(q=>q[1])),k=Math.min(72/(x1-x0),44/300),X=x=>((x-x0)*72/(x1-x0)).toFixed(1),Y=y=>(43-(y-y0)*k).toFixed(1),m=sv.m[i]||[];
 return`<button data-i="${i}" ${i>sv.open?'disabled':''}><svg viewBox="0 0 72 44" aria-hidden="true"><path d="M${p.map(q=>X(q[0])+' '+Y(q[1])).join('L')}" fill="none" stroke="#f2f0ea" stroke-width="1"/><path d="M${X(s.pad[0])} ${Y(s.pad[2])}H${X(s.pad[1])}" stroke="#ff4a2b" stroke-width="3"/></svg><span><b>${s.n}</b><small>${i>sv.open?'まだ行けない':sv.b[i]!=null?'いちばん静か '+sv.b[i].toFixed(1)+' m/s':s.r}</small></span><span class="m" aria-label="${m.filter(Boolean).length}個">${[0,1,2].map(k=>`<i class="${m[k]?'y':''}"></i>`).join('')}</span></button>`}).join('')}
$('rows').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){audio();ready(+b.dataset.i)}};
$('bg').onclick=()=>{audio();let i=0;while(i<sv.open&&sv.m[i])i++;ready(i)};
$('bt').onclick=()=>{audio();list()};$('bl').onclick=list;
const snd=()=>$('bs').textContent=sv.mute?'音 なし':'音 あり';snd();
$('bs').onclick=()=>{audio();sv.mute=!sv.mute;if(mas)mas.gain.value=sv.mute?0:1;snd();save()};
const can=()=>SH.some((s,i)=>!sv.own.includes(i)&&s.c<=sv.yen)||FL.some((s,i)=>!sv.ownf.includes(i)&&s.c<=sv.yen);
const marks=()=>document.querySelectorAll('.kb').forEach(b=>{b.classList.toggle('new',can());b.setAttribute('aria-label',can()?'格納庫。買えるものがあります':'格納庫')});
// ---- 格納庫 ----
let hk=0,hi=0,from='title';
const HL=()=>hk?FL:SH,own=()=>hk?sv.ownf:sv.own,use=()=>hk?sv.fl:sv.ship;
function hangar(){audio();from=mode;release();mode='hangar';hk=0;hi=sv.ship;hangUI(1);show('hang')}
function hangUI(re){const L=HL(),o=own(),s=L[hi],has=o.includes(hi);$('hy').textContent=sv.yen.toLocaleString()+'万円';$('hn').textContent=s.n;$('hp').textContent=s.d;
 $('h0').setAttribute('aria-pressed',!hk);$('h1').setAttribute('aria-pressed',!!hk);
 $('sh').innerHTML=L.map((q,i)=>`<button data-i="${i}" class="${o.includes(i)?'':'no'}" aria-pressed="${i===hi}">${svg(i,hk)}${q.n}<small>${i===use()?'使用中':o.includes(i)?'あり':q.c+'万円'}</small></button>`).join('');
 const b=$('hg');b.disabled=has?hi===use():sv.yen<s.c;b.textContent=has?(hi===use()?'使用中':'これに乗りかえる'):sv.yen<s.c?`あと ${s.c-sv.yen}万円`:`${s.c}万円で買う`;if(hk&&has&&hi!==use())b.textContent='この炎にする'}
$('sh').onclick=e=>{const b=e.target.closest('button');if(b){hi=+b.dataset.i;beep(880,.05,.03);hangUI()}};
$('h0').onclick=()=>{hk=0;hi=sv.ship;hangUI(1)};$('h1').onclick=()=>{hk=1;hi=sv.fl;hangUI(1)};
$('hg').onclick=()=>{const s=HL()[hi],o=own();if(!o.includes(hi)){if(sv.yen<s.c)return;sv.yen-=s.c;o.push(hi);ep=0;chord(3)}else beep(660,.1,.05);if(hk)sv.fl=hi;else sv.ship=hi;save();hangUI()};
$('hb').onclick=()=>{marks();if(from==='win'){mode='win';ep=9;show('win')}else if(from==='list')list();else title()};
document.querySelectorAll('.kb').forEach(b=>b.onclick=hangar);
function hangDraw(){c.fillStyle=W;for(const q of star){c.globalAlpha=.2+q[3]*.5;c.fillRect(q[0]*VW,(q[1]*VH+now*26*(q[2]+.3))%VH,1.3,2+q[2]*7)}c.globalAlpha=1;
 const top=75+UP,bot=$('hn').getBoundingClientRect().top-10,H=Math.max(60,bot-top),z=Math.min(H/38,VW/24),x=VW/2,y=top+(H-z*37)/2+z*14.5+Math.sin(now*1.3)*z*.25;
 if(ep<1.1&&!calm){c.strokeStyle=W;c.lineWidth=1;c.globalAlpha=Math.max(0,1-ep/1.1);c.beginPath();for(let i=0;i<40;i++){const a=i*.157,r0=z*(9+ep*16),r1=r0+z*(1+i%3*2);c.moveTo(x+Math.cos(a)*r0,y-z*3+Math.sin(a)*r0);c.lineTo(x+Math.cos(a)*r1,y-z*3+Math.sin(a)*r1)}c.stroke();c.globalAlpha=1}
 craft(hk?sv.ship:hi,hk?hi:sv.fl,x,y,z,Math.sin(now*.8)*.05,1)}
$('wr').onclick=()=>ready(g.i);$('wx').onclick=()=>g.i<9?ready(g.i+1):list();

function finish(){const e=g.end,i=g.i;ep=0;if(eng)eng.gain.setTargetAtTime(0,ac.currentTime,.03);
 if(e.ok){mode='win';g.a*=.5;const m=sv.m[i]||[0,0,0],base=60+i*20,pay=Math.round(base*(1+.5*e.q+.5*e.e)/10)*10+100*(!m[0]+(e.q&&!m[1])+(e.e&&!m[2]));sv.yen+=pay;gain=pay;sv.m[i]=[1,m[1]||+e.q,m[2]||+e.e];const ms=e.v/UNIT,best=sv.b[i]==null||ms<sv.b[i];if(best)sv.b[i]=ms;sv.open=Math.max(sv.open,Math.min(9,i+1));save();
  $('wg').textContent=ms<.35?'無音':e.q?'静寂':ms<1.4?'着陸':'どすん';
  $('wn').innerHTML=`ふれた速さ <b>${ms.toFixed(1)}</b> m/s${best?'　自己最高':''}`;
  const pc=v=>Math.round(v*100)+'%';
  $('wm').innerHTML=[['着陸','成功',1],['静けさ',(SOFT/UNIT).toFixed(1)+' m/s以下',e.q],['燃料',`${pc(g.fuel/g.s.fuel)}（${pc(g.s.eco)}以上）`,e.e]].map(r=>`<li class="${r[2]?'y':''}"><b>${r[0]}</b>${r[1]}</li>`).join('');
  $('wy').textContent='＋0万円';$('wx').textContent=i<9?'次の海へ':'一覧へ';beep(70,.12,.2);beep(1240,.16,.05,.35);chord(1+e.q+e.e);
  for(let k=0;k<26;k++)puff(g.x+(Math.random()-.5)*10,g.y-5,(Math.random()-.5)*50,Math.random()*5)
 }else{mode='fail';thud();shake=calm?0:9;const f=sv.fail[i]=(sv.fail[i]|0)+1;let op='';if(f>=8&&sv.open===i&&i<9){sv.open=i+1;op='次の海がひらいた。'}save();
  $('fr').textContent=e.why;$('fp').textContent=op+'タップでもう一度';
  const C=Math.cos(g.a),S=Math.sin(g.a);SH[sv.ship].s.forEach(({p:l})=>{for(let k=1;k<l.length;k++){const a=l[k-1],b=l[k],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;parts.push({x:g.x+mx*C+my*S,y:g.y-mx*S+my*C,l:Math.hypot(b[0]-a[0],b[1]-a[1])/2,a:Math.atan2(b[1]-a[1],b[0]-a[0])-g.a,w:(Math.random()-.5)*7,vx:g.vx*.25+mx*4+(Math.random()-.5)*20,vy:Math.abs(g.vy)*.3+my*2.5+Math.random()*22})}})}}
const puff=(x,y,vx,vy)=>{if(dust.length<150)dust.push({x,y,vx,vy,t:0,l:.5+Math.random()*.7})};

// ---- 操作 ----
function release(){inp.on=false;inp.id=null;inp.k=0}
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(e.isPrimary)release();
 if(mode==='fail'){if(ep>.55)ready(g.i);return}
 if(mode!=='ready'&&mode!=='play'||inp.id!==null)return;
 if(mode==='ready'){if(ep<.15)return;mode='play';show('hud');beep(1240,.16,.04)}
 inp.id=e.pointerId;inp.on=true;inp.x0=inp.x=e.clientX;inp.y=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId===inp.id){inp.x=e.clientX;const m=66;if(inp.x-inp.x0>m)inp.x0=inp.x-m;if(inp.x-inp.x0<-m)inp.x0=inp.x+m}});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(e.pointerId===inp.id)release()});
for(const n of['touchend','touchcancel'])addEventListener(n,e=>{if(!e.touches.length)release()},{capture:true,passive:true});
addEventListener('blur',release);addEventListener('pagehide',release);document.addEventListener('touchmove',e=>{if(!e.target.closest('#list'))e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());
const keys={};addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('button')||!/^(Space|Arrow)/.test(e.code))return;e.preventDefault();keys[e.code]=1;if(e.repeat)return;if(mode==='fail'&&ep>.55)ready(g.i);else if(mode==='ready'&&ep>.15){audio();mode='play';show('hud')}});addEventListener('keyup',e=>keys[e.code]=0);
document.addEventListener('visibilitychange',()=>{release();if(document.hidden&&ac)ac.suspend().catch(()=>{});else if(ac)ac.resume().catch(()=>{})});

// ---- 絵 ----
const star=(()=>{const r=rng(3);return Array.from({length:150},()=>[r(),r(),r(),r()])})();
const far=[rng(9),rng(21)].map(r=>Array.from({length:64},(_,i)=>(i%2?.25:.55)+r()*.6));
let sc=(x,y)=>[(x-cam.x)*cam.z+VW/2,(cam.y-y)*cam.z+VH/2];
function poly(p,close){c.beginPath();p.forEach((q,i)=>{const a=sc(q[0],q[1]);i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1])});if(close)c.closePath()}
function earth(){const r=Math.min(VW,VH)*.1,x=VW*.84-cam.x*.04,y=VH*.36+cam.y*.06;c.save();c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#000';c.fill();c.clip();c.strokeStyle=W;c.lineWidth=1;c.globalAlpha=.75;
 // 明るい側だけを線の密度で見せる
 for(let i=0;i<26;i++){const v=-r+i*r/13,h=Math.sqrt(Math.max(0,r*r-v*v)),e=-h*.1+Math.sin(i*1.7)*r*.1;c.beginPath();c.moveTo(x-h,y+v);c.lineTo(x+e,y+v);if(i%3)c.stroke()}
 c.globalAlpha=1;c.beginPath();c.arc(x,y,r-.6,1.4,4.9);c.stroke();c.restore()}
function flame(k,th){const q=()=>Math.random()-.5,y=-4.3,L=(7+Math.random()*6)*th,ln=(w,...p)=>{c.lineWidth=w;c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke()};c.strokeStyle=FL[k].k;
 if(k===0){ln(.55,[-1.6,y],[q()*1.4,y-L],[1.6,y]);ln(.35,[0,-5],[0,y-L*.55])}
 else if(k===1){ln(.7,[0,y],[0,y-L*1.35]);ln(.4,[-1.2,y],[-1.2,y-L*.7]);ln(.4,[1.2,y],[1.2,y-L*.7])}
 else if(k===2)for(const s of[-1,1]){ln(.55,[s*.3,y],[s*1.9+q(),y-L*1.15],[s*1.9,y]);ln(.35,[s*1.1,y],[s*1.5,y-L*.6])}
 else if(k===3){let h=y;for(let i=0;i<4;i++){const e=L*.36*(1-i*.17),w=1.7*(1-i*.2);ln(.5,[0,h],[w,h-e/2],[0,h-e],[-w,h-e/2],[0,h]);h-=e}}
 else for(let i=0;i<7;i++){const x=(i-3)*.5,l=L*(1.35-Math.abs(i-3)*.2);c.strokeStyle=['#b184ff','#7fa8ff','#5fe0e0','#6df2b0','#5fe0e0','#7fa8ff','#b184ff'][i];c.lineWidth=.45;c.beginPath();c.moveTo(x,y);for(let j=1;j<7;j++)c.lineTo(x*(1+j*.16)+Math.sin(now*13+j*1.1+i*.5)*j*.17,y-l*j/6);c.stroke()}}
function craft(i,f,x,y,z,a,th){c.save();c.translate(x,y);c.rotate(a);c.scale(z,-z);c.lineJoin='round';c.lineCap='round';if(th>.05)flame(f,th);
 c.strokeStyle=W;c.lineWidth=Math.max(Math.min(.42,2/z),1.2/z);for(const l of SH[i].s){c.beginPath();l.p.forEach((q,k)=>k?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(l.f){c.fillStyle=COL[l.f];c.fill()}c.stroke()}c.restore()}
function ship(){const p=sc(g.x,g.y);craft(sv.ship,sv.fl,p[0],p[1],cam.z,g.a,mode==='play'?g.th:0)}
function trail(p,al,col,n=p.length,col2){c.strokeStyle=col;c.globalAlpha=al;for(let pass=0;pass<2;pass++){c.lineWidth=pass?2.4:1;c.beginPath();for(let i=1;i<n;i++){if(pass&&!p[i][2])continue;if(pass)c.strokeStyle=col2||col;const a=sc(p[i-1][0],p[i-1][1]),b=sc(p[i][0],p[i][1]);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}c.stroke()}c.globalAlpha=1}
function draw(){const s=g.s,z=cam.z;c.setTransform(D,0,0,D,0,0);c.fillStyle='#000';c.fillRect(0,0,VW,VH);if(mode==='list')return;if(mode==='hangar')return hangDraw();
 if(shake>.2)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 c.fillStyle=W;for(const q of star){const x=((q[0]*VW-cam.x*.12*q[2])%VW+VW)%VW,y=((q[1]*VH+cam.y*.12*q[2])%VH+VH)%VH;c.globalAlpha=.25+q[3]*.6;c.fillRect(x,y,q[2]>.85?2:1,q[2]>.85?2:1)}c.globalAlpha=1;
 if(!s.dark)earth();
 far.forEach((f,k)=>{const pr=k?.3:.16,w=k?58:84,hh=VH*(k?.12:.17),by=VH*(k?.74:.68)+cam.y*pr*.6,ox=cam.x*pr*z;c.beginPath();const i0=Math.floor((ox-w)/w);let fx;for(let i=i0;i<i0+VW/w+4;i++){const x=i*w-ox,y=by-f[(i%64+64)%64]*hh;if(i===i0){c.moveTo(x,y);fx=x}else c.lineTo(x,y)}c.strokeStyle=k?'#4b4945':'#302f2c';c.lineWidth=1;c.fillStyle='#000';c.stroke();c.lineTo(VW+200,VH+50);c.lineTo(fx,VH+50);c.fill()});
 if(s.wind){const w=windAt(s,g.t);c.strokeStyle=W;c.lineWidth=1;c.globalAlpha=.1+Math.abs(w)*.05;c.beginPath();for(const q of star.slice(0,46)){const x=((q[0]*VW+Math.cos(g.t*.9)*-420*(q[2]+.5)-cam.x*z)%VW+VW)%VW,y=((q[1]*VH+cam.y*z)%VH+VH)%VH;c.moveTo(x,y);c.lineTo(x-w*(5+q[3]*8),y)}c.stroke();c.globalAlpha=1}
 if(s.vent)for(const v of s.vent){const k=ventOn(v,g.t);c.strokeStyle=W;c.lineWidth=1;c.beginPath();for(let i=0;i<15;i++){const u=(g.t*.75+i*.618)%1,x=v[0]+((i*.382)%1*2-1)*v[2]*(.5+u*.5),y=v[1]+u*v[3],a=sc(x,y);c.moveTo(a[0],a[1]);c.lineTo(a[0],a[1]-(5+16*(1-u))*z*.5)}c.globalAlpha=.75*k;c.stroke();c.globalAlpha=1;const a=sc(v[0],v[1]);c.fillStyle=W;c.fillRect(a[0]-5*z,a[1]-2*z,10*z,1.5)}
 // 岩
 c.lineJoin='round';poly(s.line);const b0=sc(s.line[s.line.length-1][0],0),b1=sc(s.line[0][0],0);c.strokeStyle=W;c.lineWidth=1.7;c.stroke();c.lineTo(b0[0],VH+3000);c.lineTo(b1[0],VH+3000);c.fillStyle='#000';c.fill();poly(s.line);c.stroke();
 c.globalAlpha=.3;c.lineWidth=1;c.beginPath();for(const h of s.hatch){const a=sc(h[0],h[1]),b=sc(h[2],h[3]);if(a[0]<-50||a[0]>VW+50)continue;c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}c.stroke();c.globalAlpha=1;
 for(const r of s.rocks){poly(r,1);c.fillStyle='#000';c.fill();c.lineWidth=1.7;c.stroke()}
 if(ghost&&(mode==='ready'||mode==='play'))trail(ghost,.3,W);
 if(s.stones)for(const o of s.stones){const p=stoneAt(s,o,g.t);if(!p)continue;const a=sc(p[0],p[1]),b=sc(p[0]-o.vx*.55,p[1]-o.vy*.55);c.strokeStyle=W;c.lineWidth=1;c.globalAlpha=.5;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.globalAlpha=1;c.beginPath();for(let k=0;k<6;k++){const t=k*1.047+o.at+p[2]*2,r=(2.2+(k*37%5)*.25)*z;c.lineTo(a[0]+Math.cos(t)*r,a[1]+Math.sin(t)*r)}c.closePath();c.fillStyle='#000';c.fill();c.stroke()}
 if(s.dark&&mode!=='win'){const p=sc(g.x,g.y),pu=(g.t+ep*(mode==='ready'))%4,r=(46+(pu<1.6?Math.sin(pu/1.6*Math.PI)*130:0))*z,G=c.createRadialGradient(p[0],p[1],r*.45,p[0],p[1],r);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,'#000');c.fillStyle=G;c.fillRect(-20,-20,VW+40,VH+40)}
 // 発着場
 {const a=sc(s.pad[0],s.pad[2]),b=sc(s.pad[1],s.pad[2]);c.strokeStyle=W;c.lineWidth=4;c.beginPath();c.moveTo(a[0],a[1]+1);c.lineTo(b[0],b[1]+1);c.stroke();const on=now%1.4<.7;c.fillStyle=R;if(on||mode==='win')for(const q of[a,b])c.fillRect(q[0]-2,q[1]-9,4,7)}
 c.strokeStyle=W;for(const d of dust){const a=sc(d.x,d.y);c.globalAlpha=(1-d.t/d.l)*.8;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[0]-d.vx*.05*z,a[1]+d.vy*.05*z);c.lineWidth=1;c.stroke()}c.globalAlpha=1;
 if(mode==='win')trail(g.path,1,W,Math.ceil(g.path.length*cl((ep-.5)/1.3,0,1)),FL[sv.fl].k);
 if(mode==='fail'){trail(g.path,.35,W);c.lineWidth=1.5;c.strokeStyle=W;for(const p of parts){const a=sc(p.x,p.y),x=Math.cos(p.a)*p.l*z,y=Math.sin(p.a)*p.l*z;c.beginPath();c.moveTo(a[0]-x,a[1]+y);c.lineTo(a[0]+x,a[1]-y);c.stroke()}}else ship();
 if(mode==='play'||mode==='ready'){const p=sc(g.x,g.y),bad=-g.vy>SAFE||Math.abs(g.vx)>SIDE;c.font='600 15px "Helvetica Neue",Arial,sans-serif';c.textAlign='left';c.fillStyle=bad?R:W;
  if(mode==='play'){const ri=p[0]>VW-90?-1:1;c.textAlign=ri>0?'left':'right';c.fillText((g.vy>.25?'↑':'↓')+(Math.abs(g.vy)/UNIT).toFixed(1),p[0]+ri*13*z,p[1]-1);c.fillStyle=Math.abs(g.vx)>SIDE?R:W;c.globalAlpha=.8;c.fillText((g.vx>0?'→':'←')+(Math.abs(g.vx)/UNIT).toFixed(1),p[0]+ri*13*z,p[1]+17);c.globalAlpha=1}
  // 発着場の方角
  const t=sc((s.pad[0]+s.pad[1])/2,s.pad[2]);if(t[0]<0||t[0]>VW||t[1]>VH-DN||t[1]<UP){const m=30,x=cl(t[0],m,VW-m),y=cl(t[1],90+UP,VH-m-DN),an=Math.atan2(t[1]-y||.001,t[0]-x);c.save();c.translate(x,y);c.rotate(an);c.strokeStyle=R;c.lineWidth=2;c.beginPath();c.moveTo(-6,-8);c.lineTo(5,0);c.lineTo(-6,8);c.stroke();c.restore()}
  // 燃料
  const q=g.fuel/s.fuel,L=VW-40;c.fillStyle='#34332f';c.fillRect(20,UP+14,L,3);c.fillStyle=q<.2?R:W;c.fillRect(20,UP+14,L*q,3);c.fillStyle=W;c.fillRect(20+L*s.eco,UP+10,1.5,11);
  if(inp.on&&inp.id!==null){const d=inp.x-inp.x0;c.strokeStyle=W;c.globalAlpha=.55;c.lineWidth=1;c.beginPath();c.moveTo(inp.x0-66,inp.y-58);c.lineTo(inp.x0+66,inp.y-58);c.moveTo(inp.x0,inp.y-64);c.lineTo(inp.x0,inp.y-52);c.stroke();c.fillStyle=W;c.globalAlpha=1;c.beginPath();c.arc(inp.x0+d,inp.y-58,5,0,7);c.fill()}}
}
function camera(dt){const k=1-Math.exp(-dt*3.2);let x=g.x,y=g.y,z=base();
 if(mode==='title')return;
 if(mode==='win'&&ep>.5){const P=g.path,X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X)-22,x1=Math.max(...X)+22,y0=Math.min(...Y)-14,y1=Math.max(...Y)+16;z=Math.min(VW/(x1-x0),VH*.52/(y1-y0),base()*1.5);x=(x0+x1)/2;y=(y0+y1)/2-VH*.17/z}
 else if(mode==='fail')y+=VH*.08/z;
 else{const h=g.y-5-ground(g.s,g.x,g.y).y,d=Math.hypot(g.x-(g.s.pad[0]+g.s.pad[1])/2,g.y-g.s.pad[2]);z*=1+.75*cl(1-Math.min(d/100,1),0,1);if(mode!=='ready'&&h<60)z*=1.08;x+=g.vx*.55;y+=cl(g.vy*.5,-45,20)-VH*.08/z}
 cam.z+=(z-cam.z)*k*.6;cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k;
 if(mode==='play'){const mx=VW*.32/cam.z,my=VH*.34/cam.z;cam.x=cl(cam.x,g.x-mx,g.x+mx);cam.y=cl(cam.y,g.y-my,g.y+my)}}
let last=0,acc=0;
let still=false;
function frame(ts){requestAnimationFrame(frame);const dt=cl((ts-last)/1000||0,0,.05);last=ts;if(!still)tick(dt)}
function tick(dt,dr=1){now+=dt;if(eng)eng.gain.setTargetAtTime(mode==='play'?g.th*.5:0,ac.currentTime,.03);ep+=dt;shake*=Math.exp(-dt*6);
 if(mode==='play'){const kx=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);inp.k+=(kx*.6-inp.k)*Math.min(1,dt*9);const on=inp.on||!!(keys.Space||keys.ArrowUp),tl=inp.on?(inp.x-inp.x0)/66:inp.k;
  acc+=dt;while(acc>=1/120&&!g.end){step(g,1/120,on,tl);acc-=1/120}
  
  if(g.fuel<g.s.fuel*.2&&g.fuel>0&&now-lastFuel>.8){lastFuel=now;beep(880,.07,.03)}
  if(g.th>.4){const q=ground(g.s,g.x+Math.sin(-g.a)*20,g.y),h=g.y-q.y;if(h<46)for(let i=0;i<2;i++){const d=Math.random()<.5?-1:1;puff(g.x-Math.sin(g.a)*h+d*3,q.y+.6,d*(30+Math.random()*50)*(1-h/60),Math.random()*7)}}
  if(g.end){acc=0;finish()}}
 if(mode==='win'){g.a*=Math.exp(-dt*8);g.y+=(g.s.pad[2]+5-g.y)*Math.min(1,dt*10);if(ep>1.5&&!$('win').classList.contains('on')){marks();show('win')}$('wy').textContent='＋'+Math.round(gain*cl((ep-1.7)/.8,0,1))+'万円'}
 if(mode==='fail'){g.t+=dt;if(ep>.45&&!$('fail').classList.contains('on'))show('hud','fail');for(const p of parts){p.vy-=GR*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;const q=ground(g.s,p.x,p.y+2).y;if(p.y<q+.4){p.y=q+.4;p.vy*=-.35;p.vx*=.6;p.w*=.5}}}
 for(const d of dust){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy-=GR*dt}dust=dust.filter(d=>d.t<d.l);
 if(mode!=='hangar')camera(dt);if(dr)draw()}
$('ver').textContent='版 '+PWA.build;
marks();title();requestAnimationFrame(frame);
/* ui-check 用の入口。still=true で時計を止め、tick(秒, 描くか) で自分で進める */
window.__app={get still(){return still},set still(v){still=v},tick,ST,SH,FL,step,fresh,ready,title,sc,inp,store,get g(){return g},get mode(){return mode},get sv(){return sv},get ep(){return ep},get cam(){return cam},get ac(){return ac},get eng(){return eng},get safe(){return[UP,DN]},get view(){return[VW,VH]}};
