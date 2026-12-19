{
'use strict';
const T=16,H=14,OL='#4a3b36';
const BUILD=(window.PWA&&PWA.build)||APP.build;
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
let cssW=1,cssH=1,dpr=1,SC=1,VW=208,VH=224,OY=0;
function resize(){const r=cv.parentElement.getBoundingClientRect();cssW=Math.max(1,r.width);cssH=Math.max(1,r.height);dpr=Math.min(window.devicePixelRatio||1,2.5);cv.width=Math.round(cssW*dpr);cv.height=Math.round(cssH*dpr);SC=Math.min(cssH/224,cssW/(13*T));VW=cssW/SC;VH=cssH/SC;OY=Math.max(0,VH-224);}
addEventListener('resize',resize);resize();

// ===== save =====
// 記録は殻の Shell.createStore (kakugawari:osuberijump) の data.app.save。
// アーティファクトの osuberi-jump-v1 は住所が違うので引き継げない
const store=Shell.createStore({app:APP.id,defaults:{app:{save:null}}});
let save={cleared:{},snd:1,chara:'samurai',koban:0,owned:{},acc:null,boost:null};
{const s=store.data.app.save;if(s&&s.cleared)save=Object.assign(save,s);}
if(!save.owned)save.owned={};if(typeof save.koban!=='number')save.koban=0;
function persist(){store.data.app.save=save;store.save();}
const CHARS=[
 {id:'samurai',name:'おすべり侍',line:'お滑りいたす！',end:'お滑りいたした！',spd:1,jmp:1,flo:0,big:0,desc:'なんでも できる おさむらい'},
 {id:'ninja',name:'くのいち',line:'しゅしゅっと さんじょう！',end:'にんむ かんりょう！',spd:1.18,jmp:1,flo:0,big:0,desc:'はしるのが とっても はやい'},
 {id:'usagi',name:'ぴょんすけ',line:'ぴょーん！',end:'ぴょんぴょん だいしょうり！',spd:1,jmp:1.12,flo:0,big:0,desc:'ジャンプが たかい'},
 {id:'neko',name:'ふわにゃん',line:'にゃっ！',end:'にゃんとも たのしかった！',spd:1,jmp:1,flo:1,big:0,desc:'ジャンプおしっぱなしで ふんわり おちる'},
 {id:'kuma',name:'どんぐま',line:'がおー！',end:'がおー！ やったぞ！',spd:0.92,jmp:0.97,flo:0,big:1,desc:'さいしょから 大きいすがた'},
 {id:'oni',name:'こおに',line:'おにover… じゃなくて がんばるおに！',end:'おとうさんより つよいおに！',spd:1.05,jmp:1.02,flo:0,big:2,desc:'いつも ほのおの すがたで はじまる',lock:700},
 {id:'gold',name:'きんの侍',line:'きんきら お滑りいたす！',end:'きんきら お滑りいたした！',spd:1.15,jmp:1.1,flo:0,big:0,desc:'はやくて たかい ひみつの おさむらい',lock:1000}
];
function hasChara(c){return !c.lock||!!save.owned['c_'+c.id];}
function CH(){const c=CHARS.find(c=>c.id===save.chara);return c&&hasChara(c)?c:CHARS[0];}
const SHOP=[
 {tab:'どうぐ',items:[{id:'onigiri',k:'boost',name:'おにぎり',price:30,desc:'つぎのステージを 大きいすがたで はじめる'},{id:'uchiwa',k:'boost',name:'ほのおのうちわ',price:80,desc:'つぎのステージを ほのおのすがたで はじめる'},{id:'star',k:'boost',name:'にじだま',price:120,desc:'つぎのステージの はじめ しばらく むてき'},{id:'1up',k:'life',name:'おまもり',price:50,desc:'のこりが 1 ふえる'}]},
 {tab:'かざり',items:[{id:'a_hana',k:'acc',name:'はなかんむり',price:150,desc:'おはなの かんむり。どのキャラにも つけられる'},{id:'a_glass',k:'acc',name:'サングラス',price:200,desc:'ちょっと かっこよくなる'},{id:'a_crown',k:'acc',name:'おうかん',price:400,desc:'きんぴかの おうさまの かんむり'},{id:'a_cape',k:'acc',name:'マント',price:600,desc:'はしると ひらひら なびく'}]},
 {tab:'キャラ',items:[{id:'c_oni',k:'chara',cid:'oni',name:'こおに',price:700},{id:'c_gold',k:'chara',cid:'gold',name:'きんの侍',price:1000}]}
];
function unlocked(w,s){if(w===1&&s===1)return true;if(s>1)return !!save.cleared[w+'-'+(s-1)];return !!save.cleared[(w-1)+'-4'];}

// ===== audio =====
let ac=null,master,sfxG,bgmG;
function audioInit(){
 try{
  if(ac){if(ac.state==='suspended')ac.resume();return;}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  ac=new A();master=ac.createGain();master.gain.value=save.snd?1:0;master.connect(ac.destination);
  sfxG=ac.createGain();sfxG.gain.value=0.55;sfxG.connect(master);
  bgmG=ac.createGain();bgmG.gain.value=0.2;bgmG.connect(master);
  if(wantBgm)playBgm(wantBgm);
 }catch(e){ac=null;}
}
function setSnd(v){save.snd=v;persist();if(master)master.gain.value=v?1:0;}
function tone(f,dur,type,vol,slide,when,dest){
 if(!ac)return;const t=ac.currentTime+(when||0);const o=ac.createOscillator(),g=ac.createGain();
 o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+dur);
 g.gain.setValueAtTime(vol||0.2,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(g);g.connect(dest||sfxG);o.start(t);o.stop(t+dur+0.03);
}
let nbuf=null;
function noise(dur,vol,when){
 if(!ac)return;if(!nbuf){nbuf=ac.createBuffer(1,ac.sampleRate*0.5,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
 const t=ac.currentTime+(when||0),s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1800;
 s.buffer=nbuf;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);s.connect(f);f.connect(g);g.connect(sfxG);s.start(t);s.stop(t+dur);
}
const SFX={
 jump(){tone(300,0.16,'square',0.13,2.4);},
 coin(){tone(988,0.07,'square',0.12);tone(1319,0.28,'square',0.12,0,0.07);},
 stomp(){tone(260,0.12,'triangle',0.45,0.35);noise(0.06,0.2);},
 bump(){tone(150,0.08,'triangle',0.45,0.7);},
 brk(){noise(0.22,0.45);tone(120,0.1,'triangle',0.3,0.5);},
 sprout(){[392,523,659].forEach((f,i)=>tone(f,0.09,'triangle',0.3,0,i*0.05));},
 power(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,0.09,'square',0.1,0,i*0.055));},
 up1(){[659,784,1319,1047,1175,1568].forEach((f,i)=>tone(f,0.1,'square',0.1,0,i*0.08));},
 fire(){tone(900,0.08,'square',0.1,0.3);},
 kick(){tone(520,0.07,'square',0.16,0.5);},
 hurt(){tone(600,0.35,'square',0.12,0.3);},
 die(){[523,494,466,440,392,349,330,262].forEach((f,i)=>tone(f,0.14,'square',0.12,0,0.4+i*0.12));},
 pipe(){[0,0.15,0.3].forEach(w=>tone(220,0.12,'square',0.12,0.5,w));},
 clear(){[523,659,784,1047,0,784,1047,1319].forEach((f,i)=>f&&tone(f,0.18,'square',0.11,0,i*0.13));[262,330,392,523].forEach((f,i)=>tone(f,0.3,'triangle',0.3,0,i*0.26));},
 boss(){tone(110,0.4,'sawtooth',0.15,0.5);noise(0.3,0.3);},
 pause(){tone(660,0.06,'square',0.1);tone(880,0.08,'square',0.1,0,0.07);},
 sel(){tone(880,0.05,'square',0.08);},
 star(){tone(1500+Math.random()*400,0.05,'sine',0.05);}
};
function sfx(n){try{SFX[n]&&SFX[n]();}catch(e){}}
// original tunes (16th-note grids, -99 = rest)
const R=-99;
const SONGS={
 ground:{bpm:150,base:523.25,wave:'square',mv:0.07,mel:[0,R,4,R,7,R,4,R,9,R,7,4,2,R,0,R, 2,R,4,R,7,R,9,R,12,R,9,7,4,R,R,R, 0,R,4,R,7,R,4,R,9,R,12,9,7,R,4,R, 2,R,4,2,0,R,-3,R,0,R,R,R,R,R,R,R],bass:[0,R,7,R,0,R,7,R,-3,R,4,R,-3,R,4,R,-7,R,0,R,-7,R,0,R,-5,R,2,R,-5,R,2,R]},
 cave:{bpm:116,base:440,wave:'triangle',mv:0.16,mel:[0,R,3,R,7,R,5,3,0,R,-2,R,0,R,R,R,3,R,5,R,7,R,10,7,5,R,3,R,0,R,R,R],bass:[0,R,R,R,0,R,R,R,-4,R,R,R,-5,R,R,R]},
 sky:{bpm:132,base:523.25,wave:'sine',mv:0.12,mel:[7,R,12,R,11,R,7,R,9,R,4,R,7,R,R,R,5,R,9,R,12,R,14,R,12,R,7,R,9,R,R,R],bass:[0,R,7,R,12,R,7,R,-3,R,4,R,9,R,4,R,-7,R,0,R,5,R,0,R,-5,R,2,R,7,R,2,R]},
 castle:{bpm:126,base:293.66,wave:'square',mv:0.06,mel:[0,1,0,R,0,1,0,R,3,2,3,R,6,5,3,R,0,1,0,R,0,1,0,R,-1,R,0,R,R,R,R,R],bass:[0,R,0,R,0,R,0,R,-2,R,-2,R,-1,R,-1,R]},
 map:{bpm:104,base:523.25,wave:'triangle',mv:0.16,mel:[0,R,2,R,4,R,7,R,4,R,2,R,0,R,R,R,2,R,4,R,7,R,9,R,7,R,4,R,2,R,R,R],bass:[0,R,R,R,7,R,R,R,5,R,R,R,7,R,R,R]},
 star:{bpm:190,base:659.25,wave:'square',mv:0.06,mel:[0,R,0,R,0,2,4,R,0,R,0,R,0,2,4,R,-1,R,-1,R,-1,2,3,R,-1,R,-1,R,-1,2,3,R],bass:[0,R,12,R,0,R,12,R,-1,R,11,R,-1,R,11,R]}
};
let bgm=null,wantBgm=null;
function playBgm(n){wantBgm=n;if(!ac)return;if(bgm&&bgm.n===n)return;bgm={n,s:SONGS[n],step:0,next:ac.currentTime+0.06};}
function stopBgm(){bgm=null;wantBgm=null;}
setInterval(()=>{
 if(!ac||!bgm)return;const s=bgm.s,dt=60/s.bpm/4;
 while(bgm.next<ac.currentTime+0.15){
  const i=bgm.step,m=s.mel[i%s.mel.length];
  if(m!==R)tone(s.base*Math.pow(2,m/12),dt*1.8,s.wave,s.mv,0,bgm.next-ac.currentTime,bgmG);
  if(i%2===0){const b=s.bass[(i/2)%s.bass.length];if(b!==R)tone(s.base/4*Math.pow(2,b/12),dt*3,'triangle',0.32,0,bgm.next-ac.currentTime,bgmG);}
  bgm.step++;bgm.next+=dt;
 }
},30);

// ===== input =====
const inp={l:0,r:0,d:0,a:0,b:0},prv={l:0,r:0,d:0,a:0,b:0},latch={},ep={};
function edges(){for(const k in inp){ep[k]=(inp[k]&&!prv[k])||!!latch[k];prv[k]=inp[k];latch[k]=0;}}
const dp=document.getElementById('dpad'),baEl=document.getElementById('ba'),bbEl0=document.getElementById('bb');
const kEl={l:document.getElementById('kl'),r:document.getElementById('kr'),d:document.getElementById('kd')};
const dState=new Map(),bState={a:new Set(),b:new Set()},keyHeld={};
function dpKey(x,y){const r=dp.getBoundingClientRect(),rx=x-r.left,ry=y-r.top;if(rx<-28||ry<-28||rx>r.width+28||ry>r.height+28)return null;if(ry>r.height*0.66&&Math.abs(rx-r.width/2)<r.width*0.3)return 'd';return rx<r.width/2?'l':'r';}
function inEl(el,x,y,pad){const r=el.getBoundingClientRect();return x>=r.left-pad&&x<=r.right+pad&&y>=r.top-pad&&y<=r.bottom+pad;}
function applyInp(){
 const v=new Set(dState.values());
 for(const k of['l','r','d']){const on=(v.has(k)||keyHeld[k])?1:0;if(on&&!inp[k])latch[k]=1;inp[k]=on;kEl[k].classList.toggle('on',v.has(k));}
 for(const [k,el] of [['a',baEl],['b',bbEl0]]){const on=(bState[k].size||keyHeld[k])?1:0;if(on&&!inp[k])latch[k]=1;inp[k]=on;el.classList.toggle('on',bState[k].size>0);}
}
function pressAt(id,x,y){
 if(inEl(dp,x,y,6)){dState.set(id,dpKey(x,y));return;}
 if(inEl(baEl,x,y,10)){bState.a.add(id);return;}
 if(inEl(bbEl0,x,y,10)){bState.b.add(id);}
}
function release(id){dState.delete(id);bState.a.delete(id);bState.b.delete(id);}
function clearAll(){dState.clear();bState.a.clear();bState.b.clear();for(const k in keyHeld)keyHeld[k]=0;applyInp();}
const padEl=document.getElementById('pad');
padEl.addEventListener('touchstart',e=>{e.preventDefault();audioInit();for(const t of e.changedTouches)pressAt('t'+t.identifier,t.clientX,t.clientY);applyInp();},{passive:false});
padEl.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){const id='t'+t.identifier;if(dState.has(id))dState.set(id,dpKey(t.clientX,t.clientY));}applyInp();},{passive:false});
function touchEnd(e){
 for(const t of e.changedTouches)release('t'+t.identifier);
 // reconcile: drop any id that is no longer touching the screen
 const alive=new Set();for(const t of e.touches)alive.add('t'+t.identifier);
 for(const id of [...dState.keys()])if(!alive.has(id))dState.delete(id);
 for(const k of['a','b'])for(const id of [...bState[k]])if(!alive.has(id))bState[k].delete(id);
 applyInp();
}
for(const ev of['touchend','touchcancel'])document.addEventListener(ev,touchEnd,{passive:true});
// mouse (desktop)
padEl.addEventListener('mousedown',e=>{audioInit();pressAt('m',e.clientX,e.clientY);applyInp();});
addEventListener('mousemove',e=>{if(dState.has('m')){dState.set('m',dpKey(e.clientX,e.clientY));applyInp();}});
addEventListener('mouseup',()=>{release('m');applyInp();});
for(const ev of['blur','pagehide'])addEventListener(ev,clearAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearAll();persist();}});
const KM={ArrowLeft:'l',ArrowRight:'r',ArrowDown:'d',KeyZ:'a',Space:'a',ArrowUp:'a',KeyX:'b',ShiftLeft:'b',ShiftRight:'b'};
addEventListener('keydown',e=>{audioInit();const k=KM[e.code];if(k){keyHeld[k]=1;applyInp();e.preventDefault();}if(e.code==='Escape'||e.code==='KeyP')togglePause();});
addEventListener('keyup',e=>{const k=KM[e.code];if(k){keyHeld[k]=0;applyInp();}});
const bbEl=document.getElementById('bb');
function updLabel(){bbEl.textContent=G.form===2?'うつ':'ダッシュ';}

// ===== helpers =====
function makeRng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
const SOLID=new Set(['#','B','?','U','=','[',']','{','}','c','S']);
const isSolid=c=>SOLID.has(c);
function tileAt(L,tx,ty){if(tx<0||tx>=L.w)return '#';if(ty<0||ty>=H)return '.';return L.t[ty][tx];}
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function moveX(b,L){
 b.x+=b.vx;const top=Math.floor(b.y/T),bot=Math.floor((b.y+b.h-0.01)/T);
 if(b.vx>0){const tx=Math.floor((b.x+b.w-0.01)/T);for(let ty=top;ty<=bot;ty++)if(isSolid(tileAt(L,tx,ty))){b.x=tx*T-b.w;return true;}}
 else if(b.vx<0){const tx=Math.floor(b.x/T);for(let ty=top;ty<=bot;ty++)if(isSolid(tileAt(L,tx,ty))){b.x=(tx+1)*T;return true;}}
 return false;
}
function moveY(b,L,isP,prevTop){
 b.y+=b.vy;b.onG=false;const l=Math.floor(b.x/T),r=Math.floor((b.x+b.w-0.01)/T);
 if(b.vy>0){const ty=Math.floor((b.y+b.h-0.01)/T);for(let tx=l;tx<=r;tx++)if(isSolid(tileAt(L,tx,ty))){b.y=ty*T-b.h;b.vy=0;b.onG=true;return null;}}
 else if(b.vy<0){
  const ty=Math.floor(b.y/T);let best=null,bd=1e9;const cx=b.x+b.w/2;
  for(let tx=l;tx<=r;tx++){const c=tileAt(L,tx,ty);if(isSolid(c)||(isP&&c==='H'&&prevTop>=(ty+1)*T-0.5)){const dd=Math.abs(tx*T+8-cx);if(dd<bd){bd=dd;best={tx,ty};}}}
  if(best){b.y=(best.ty+1)*T;b.vy=0;return best;}
 }
 return null;
}
function groundTop(L,tx){for(let y=3;y<H;y++)if(isSolid(tileAt(L,tx,y))&&!isSolid(tileAt(L,tx,y-1)))return y*T;return 12*T;}

// ===== level =====
const WORLDS=[
 {name:'はるのはら',sky:['#9fd8ff','#e6f6ff'],hill:'#a3df8b',hill2:'#7fcb6c',dirt:'#e9b97c',dirt2:'#d7a066',grass:'#6fd05c',brick:'#f29b62',far:'#c9e7ff'},
 {name:'なつのうみべ',sky:['#6fcbff','#d6f3ff'],hill:'#8fe0cf',hill2:'#64c7b3',dirt:'#f3d59a',dirt2:'#e2bd7c',grass:'#4fcf86',brick:'#f2a65e',far:'#b7ecff'},
 {name:'あきのやま',sky:['#ffb27f','#ffe6c9'],hill:'#eea56b',hill2:'#d9874f',dirt:'#dba06a',dirt2:'#c78853',grass:'#f3a73a',brick:'#e8875a',far:'#ffd3a8'},
 {name:'ふゆのさと',sky:['#b3c7ff','#eef2ff'],hill:'#ffffff',hill2:'#d9e4f6',dirt:'#c7b29c',dirt2:'#b29b84',grass:'#ffffff',brick:'#d9967a',far:'#dfe6ff'}
];
const STAGE_NAMES=['のはら','どうくつ','くものうえ','おにのしろ'];
function mkEnemy(k,x,by){const d={manju:[14,13],snail:[14,15],frog:[14,13],bat:[14,10],boss:[28,32]}[k];return {k,x,y:by-d[1],w:d[0],h:d[1],vx:0,vy:0,dir:-1,act:false,dead:false,gone:false,st:'walk',t:0,hp:3,inv:0,y0:by-d[1],grace:0};}
function blankLevel(W,type,w,s){const L={w:W,type,world:w,stage:s,t:[],cont:{},ents:[],items:[],plats:[],bars:[],balls:[],efb:[],fx:[],pops:[],bumps:{},warp:null,warpUsed:false,cp:null,cpOn:false,pole:null,torii:null,arena:null,arenaOn:false,bossDown:0,exit:null,bonus:false};for(let y=0;y<H;y++)L.t.push(new Array(W).fill('.'));return L;}
function buildLevel(w,s){
 const type=s===4?'castle':['ground','cave','sky'][s-1];
 const rng=makeRng(w*7919+s*104729+13),ri=n=>Math.floor(rng()*n);
 const d=(w-1)*0.3+(s-1)*0.06;
 const W=420,L=blankLevel(W,type,w,s);
 const set=(x,y,c)=>{if(x>=0&&x<W&&y>=0&&y<H)L.t[y][x]=c;};
 const GR=12,gch=type==='castle'?'S':type==='sky'?'c':'#';
 let x=0,lastTop=GR;
 const col=(cx,top,ch)=>{for(let y=top;y<H;y++)set(cx,y,ch||gch);};
 const ground=n=>{for(let i=0;i<n;i++){col(x,GR);x++;}lastTop=GR;};
 const gap=(n,lava)=>{for(let i=0;i<n;i++){if(lava)set(x,13,'L');x++;}};
 const en=(k,tx,row)=>L.ents.push(mkEnemy(k,tx*T+1,row*T));
 const blk=(tx,ty,c,ct)=>{set(tx,ty,c);if(ct)L.cont[tx+','+ty]=ct;};
 const pipe=(tx,h,warp)=>{const top=GR-h;set(tx,top,'[');set(tx+1,top,']');for(let y=top+1;y<GR;y++){set(tx,y,'{');set(tx+1,y,'}');}if(warp)L.warp={tx,ty:top};};
 const lava=type==='castle';
 const S={
  blocks(){const x0=x;ground(10);const pats=['B?B','?B?B?','BB?BB','?','B?B'];const p=pats[ri(pats.length)];const bx=x0+2+ri(2);for(let i=0;i<p.length;i++){const c=p[i];let ct=c==='?'?'coin':null;if(c==='B'&&rng()<0.14)ct='star';blk(bx+i,8,c,ct);}if(rng()<0.5)blk(bx+ri(p.length),4,'?',rng()<0.35?'power':'coin');en('manju',x0+8,GR);if(d>0.25&&rng()<0.5)en('snail',x0+5,GR);},
  pipes(){const x0=x;ground(13);const mh=d>0.3?3:2;pipe(x0+2,2+ri(mh),!L.warp&&!lava&&rng()<0.65);pipe(x0+8,2+ri(mh),false);en('manju',x0+6,GR);if(d>0.3&&rng()<0.5)en('frog',x0+11,GR);},
  gapS(){ground(3);gap(2+ri(d>0.4?2:1),lava);ground(3);},
  stairs(){ground(2);for(let i=1;i<=4;i++){col(x,GR);for(let y=GR-i;y<GR;y++)set(x,y,'=');x++;}if(d>0.2&&rng()<0.6)gap(2,lava);else{col(x,GR);x++;}for(let i=4;i>=1;i--){col(x,GR);for(let y=GR-i;y<GR;y++)set(x,y,'=');x++;}ground(2);},
  coinArc(){const x0=x;ground(9);[9,8,7,8,9].forEach((y,i)=>set(x0+2+i,y,'o'));},
  hidden(){const x0=x;ground(9);blk(x0+4,8,'H',rng()<0.6?'1up':'coin');set(x0+2,11,'o');set(x0+6,11,'o');en('manju',x0+7,GR);},
  group(){const x0=x;ground(11);en('manju',x0+4,GR);en('manju',x0+6,GR);if(d>0.15)en(rng()<0.5?'snail':'frog',x0+9,GR);},
  floatS(){ground(2);const gx=x;gap(5,lava);for(let i=1;i<=3;i++){blk(gx+i,9,'B');set(gx+i,7,'o');}ground(3);},
  moving(){ground(2);const gx=x;gap(7,lava);L.plats.push({x:gx*T+2,y:10*T,w:40,h:8,x0:gx*T+2,x1:(gx+7)*T-42,v:0.6+d*0.2,dx:0});ground(2);},
  bats(){const x0=x;ground(11);en('bat',x0+7,8);en('bat',x0+10,6);},
  islands(){const len=3+ri(4);const top=Math.max(8,lastTop-2,Math.min(11,lastTop+ri(5)-2));for(let i=0;i<len;i++){set(x,top,'c');if(rng()<0.45)set(x,top-2,'o');x++;}if(len>=5&&rng()<0.6)en('manju',x-2,top);lastTop=top;gap(2+ri(2));},
  skyBats(){S.islands();en('bat',x+3,7);},
  firebar(){const x0=x;ground(10);blk(x0+5,8,'=');L.bars.push({cx:(x0+5)*T+8,cy:8*T+8,a:rng()*6.28,sp:(rng()<0.5?1:-1)*(0.03+d*0.01),n:5});},
  cflat(){const x0=x;ground(8);en(rng()<0.5?'manju':'snail',x0+5,GR);blk(x0+3,8,'?','coin');}
 };
 const pools={ground:['blocks','pipes','gapS','stairs','coinArc','hidden','group','floatS','blocks','pipes'].concat(d>0.25?['moving']:[]),
  cave:['blocks','gapS','group','pipes','stairs','floatS','bats','hidden','blocks'],
  sky:['islands','islands','islands','moving','skyBats','islands','coinArc'],
  castle:['cflat','gapS','firebar','group','firebar','moving','cflat']};
 ground(14);blk(6,8,'B');blk(7,8,'?','power');blk(8,8,'B');
 const n=12+Math.round(d*5),pool=pools[type];
 for(let i=0;i<n;i++){
  if(i===Math.floor(n/2)){ground(5);L.cp={tx:x-3};blk(x-4,8,'?','power');}
  S[pool[ri(pool.length)]]();
 }
 if(type==='castle'){
  ground(3);const ax0=x;ground(22);for(let y=0;y<GR;y++)set(x-1,y,'S');
  for(let i=0;i<4;i++)set(ax0+8+i,8,'=');
  L.arena={x0:ax0,x1:x-1};const b=mkEnemy('boss',(ax0+15)*T,GR*T);b.hp=3+(w>2?1:0);b.maxhp=b.hp;L.ents.push(b);
 }else{
  ground(3);for(let i=1;i<=5;i++){col(x,GR);for(let y=GR-i;y<GR;y++)set(x,y,'=');x++;}
  ground(3);L.pole={tx:x,base:GR*T,top:GR*T-9*T,fy:GR*T-9*T+6};ground(10);L.torii={tx:x-4};ground(5);
 }
 if(type==='cave')for(let i=0;i<x;i++){set(i,0,'#');set(i,1,'#');}
 if(type==='castle')for(let i=0;i<x;i++){set(i,0,'S');set(i,1,'S');set(i,2,'S');}
 L.w=x;L.t=L.t.map(r=>r.slice(0,x));
 return L;
}
function buildBonus(w){
 const W=18,L=blankLevel(W,'cave',w,0);L.bonus=true;
 for(let x=0;x<W;x++){L.t[0][x]=L.t[1][x]=L.t[12][x]=L.t[13][x]='#';}
 for(let y=0;y<H;y++){L.t[y][0]='#';L.t[y][W-1]='#';}
 for(let x=3;x<=12;x++){L.t[5][x]='B';L.t[7][x]='o';L.t[9][x]='o';if(x%2)L.t[11][x]='o';}
 L.t[10][14]='[';L.t[10][15]=']';L.t[11][14]='{';L.t[11][15]='}';L.exit={tx:14,ty:10};
 return L;
}

// ===== game =====
const G={st:'title',t:0,dt:0,world:1,stage:1,lives:5,coins:0,score:0,form:0,L:null,mainL:null,P:null,cam:0,mapW:1,mapS:1,paused:false,goal:null};
function newPlayer(x,y){return {x,y,w:12,h:G.form?26:14,vx:0,vy:0,dir:1,onG:false,inv:0,star:0,coy:0,jb:0,anim:0,fcd:0,combo:0,pb:0,grow:0,on:null,hide:false};}
function startLevel(w,s,cp){
 const cc=CH();if(cc.big===2)G.form=2;else if(cc.big&&G.form===0)G.form=1;
 let bstar=0;if(save.boost){if(save.boost==='onigiri'&&G.form===0)G.form=1;if(save.boost==='uchiwa')G.form=2;if(save.boost==='star')bstar=600;save.boost=null;}
 persist();
 G.world=w;G.stage=s;const L=buildLevel(w,s);G.L=L;G.mainL=null;
 let sx=2;if(cp&&L.cp){sx=L.cp.tx;L.cpOn=true;}
 const P=newPlayer(sx*T+2,0);P.y=groundTop(L,sx)-P.h;P.star=bstar;G.P=P;
 G.cam=Math.max(0,P.x-VW*0.35);G.st='intro';G.dt=0;G.paused=false;updLabel();
}
function songFor(L){return L.type==='castle'?'castle':L.type==='sky'?'sky':L.type==='cave'?'cave':'ground';}
function addScore(n,x,y){G.score+=n;if(x!=null)G.L.pops.push({x,y,txt:String(n),t:45});}
function addCoin(){save.koban=Math.min(99999,(save.koban||0)+1);G.coins++;G.score+=100;sfx('coin');if(G.coins>=100){G.coins-=100;G.lives++;sfx('up1');G.L.pops.push({x:G.P.x,y:G.P.y-6,txt:'1UP',t:50});}}
function setForm(f){const P=G.P;G.form=f;const nh=f?26:14;P.y+=P.h-nh;P.h=nh;P.grow=40;updLabel();}
function hurt(){const P=G.P;if(P.inv>0||P.star>0||G.st!=='play')return;if(G.form>0){setForm(G.form===2?1:0);P.inv=120;sfx('hurt');}else die();}
function die(){if(G.st!=='play')return;G.st='dying';G.dt=0;G.P.vx=0;G.P.vy=0;stopBgm();sfx('die');}
function bump(tx,ty){G.L.bumps[tx+','+ty]=8;}
function killEnemy(e,dir){if(e.k==='boss')return;e.dead=true;e.vy=-3.5;e.vx=(dir||1)*1;sfx('stomp');addScore(200,e.x,e.y);}
function hitBlock(tx,ty){
 if(tx<0||tx>=G.L.w||ty<0||ty>=H){sfx('bump');return;}
 const L=G.L,c=L.t[ty][tx],k=tx+','+ty,ct=L.cont[k];
 if(c==='?'||c==='H'||(c==='B'&&ct)){
  L.t[ty][tx]='U';delete L.cont[k];bump(tx,ty);sfx('bump');
  const kind=ct||'coin';
  if(kind==='coin'){addCoin();L.fx.push({k:'cp',x:tx*T+8,y:ty*T,t:0});}
  else{const it=kind==='power'?(G.form===0?'onigiri':'uchiwa'):kind;L.items.push({k:it,x:tx*T+1,y:ty*T,w:14,h:14,vx:0,vy:0,em:16,onG:false});sfx('sprout');}
 }else if(c==='B'){
  if(G.form>0){L.t[ty][tx]='.';for(let i=0;i<4;i++)L.fx.push({k:'deb',x:tx*T+4+(i%2)*8,y:ty*T+4+(i>1?8:0),vx:(i%2?1.2:-1.2),vy:i>1?-3:-4.5,t:0});sfx('brk');addScore(50);}
  else{bump(tx,ty);sfx('bump');}
 }else sfx('bump');
 if(tileAt(L,tx,ty-1)==='o'){L.t[ty-1][tx]='.';addCoin();L.fx.push({k:'cp',x:tx*T+8,y:(ty-1)*T,t:0});}
 for(const e of L.ents)if(!e.dead&&e.act&&Math.abs(e.y+e.h-ty*T)<4&&e.x<tx*T+16&&e.x+e.w>tx*T)killEnemy(e,e.x+e.w/2<tx*T+8?-1:1);
}
function collectItem(it){
 it.gone=true;const P=G.P;
 if(it.k==='onigiri'){if(G.form===0)setForm(1);addScore(1000,it.x,it.y);sfx('power');}
 else if(it.k==='uchiwa'){setForm(2);addScore(1000,it.x,it.y);sfx('power');}
 else if(it.k==='star'){P.star=600;sfx('power');addScore(1000,it.x,it.y);playBgm('star');}
 else if(it.k==='1up'){G.lives++;G.L.pops.push({x:it.x,y:it.y,txt:'1UP',t:50});sfx('up1');}
}
function stompEnemy(e){
 if(e.k==='manju'||e.k==='frog'){e.st='squish';e.t=30;}
 else if(e.k==='snail'){if(e.st==='shell'){e.vx=0;}else{e.st='shell';e.vx=0;e.y+=3;e.h=12;}}
 else if(e.k==='bat'){e.dead=true;e.vy=0;e.vx=0;}
 sfx('stomp');
}

function stepPlay(){
 const L=G.L,P=G.P,ch=CH();
 if(P.inv>0)P.inv--;if(P.grow>0)P.grow--;if(P.fcd>0)P.fcd--;
 if(P.star>0){P.star--;if(P.star%6===0)sfx('star');if(P.star===0)playBgm(songFor(G.mainL||L));}
 // platforms
 for(const pl of L.plats){let nx=pl.x+pl.v;if(nx>pl.x1||nx<pl.x0){pl.v=-pl.v;nx=pl.x+pl.v;}pl.dx=nx-pl.x;pl.x=nx;}
 if(P.on){P.x+=P.on.dx;}
 // horizontal
 const run=inp.b,maxS=(run?2.4:1.4)*ch.spd,ax=(inp.r?1:0)-(inp.l?1:0);
 if(ax){const turning=P.vx*ax<0;P.vx+=ax*(P.onG?(turning?0.24:0.09):0.07);P.dir=ax;}
 else if(P.onG){if(Math.abs(P.vx)<=0.1)P.vx=0;else P.vx-=Math.sign(P.vx)*0.1;}
 if(Math.abs(P.vx)>maxS)P.vx=Math.sign(P.vx)*Math.max(maxS,Math.abs(P.vx)-0.06);
 // jump
 if(ep.a)P.jb=7;else if(P.jb>0)P.jb--;
 if(P.onG)P.coy=6;else if(P.coy>0)P.coy--;
 if(P.jb>0&&P.coy>0){P.vy=-(5.0+Math.abs(P.vx)*0.25)*ch.jmp;P.jb=0;P.coy=0;P.onG=false;P.on=null;sfx('jump');}
 const fl=ch.flo&&inp.a&&P.vy>0;P.vy=Math.min(P.vy+((inp.a&&P.vy<0)?0.18:fl?0.1:0.42),fl?1.2:5.5);
 // fire
 if(ep.b&&G.form===2&&P.fcd<=0&&L.balls.length<2){L.balls.push({x:P.x+(P.dir>0?P.w:-6),y:P.y+8,vx:3.6*P.dir,vy:1,w:6,h:6,b:0});P.fcd=10;sfx('fire');}
 // move
 P.pb=P.y+P.h;moveX(P,L);const prevTop=P.y;const hh=moveY(P,L,true,prevTop);
 P.on=null;
 if(P.vy>=0)for(const pl of L.plats){if(P.pb<=pl.y+1&&P.y+P.h>=pl.y&&P.x+P.w>pl.x&&P.x<pl.x+pl.w){P.y=pl.y-P.h;P.vy=0;P.onG=true;P.on=pl;}}
 if(hh)hitBlock(hh.tx,hh.ty);
 if(P.onG)P.combo=0;
 if(P.x<0)P.x=0;if(P.x>L.w*T-P.w)P.x=L.w*T-P.w;
 P.anim+=P.onG?Math.abs(P.vx)*0.22:0;
 // coins & lava
 const l=Math.floor(P.x/T),r=Math.floor((P.x+P.w-0.01)/T),tp=Math.floor(P.y/T),bt=Math.floor((P.y+P.h-0.01)/T);
 for(let ty=tp;ty<=bt;ty++)for(let tx=l;tx<=r;tx++){const c=tileAt(L,tx,ty);if(c==='o'){L.t[ty][tx]='.';addCoin();}else if(c==='L'&&P.y+P.h>ty*T+5){die();return;}}
 if(P.y>H*T+10){die();return;}
 // checkpoint
 if(L.cp&&!L.cpOn&&P.x>L.cp.tx*T){L.cpOn=true;sfx('sprout');}
 // pipes
 if(inp.d&&P.onG){const cx=P.x+P.w/2,below=Math.round((P.y+P.h)/T);
  if(!L.bonus&&L.warp&&!L.warpUsed&&below===L.warp.ty&&cx>L.warp.tx*T+6&&cx<L.warp.tx*T+26){G.st='pipe';G.pdir='in';G.dt=0;P.vx=0;P.x=L.warp.tx*T+10;sfx('pipe');return;}
  if(L.bonus&&below===L.exit.ty&&cx>L.exit.tx*T+6&&cx<L.exit.tx*T+26){G.st='pipe';G.pdir='out';G.dt=0;P.vx=0;P.x=L.exit.tx*T+10;sfx('pipe');return;}
 }
 // arena
 if(L.arena&&!L.arenaOn&&P.x>(L.arena.x0+3)*T){L.arenaOn=true;for(let y=3;y<12;y++)L.t[y][L.arena.x0]='S';sfx('boss');}
 // goal
 if(L.pole&&P.x+P.w>=L.pole.tx*T+6){
  const h=L.pole.base-P.y;const pts=h>120?5000:h>90?2000:h>60?800:h>30?400:100;addScore(pts,P.x+14,P.y);
  G.st='goal';G.goal={ph:0,t:0};P.vx=0;P.vy=0;P.x=L.pole.tx*T+7-P.w;stopBgm();sfx('clear');return;
 }
 updWorld();
}
function updWorld(){
 const L=G.L,P=G.P;
 // items
 for(const it of L.items){
  if(it.em>0){it.y-=1;it.em--;if(it.em===0){if(it.k==='onigiri'||it.k==='1up')it.vx=1;if(it.k==='star'){it.vx=1.3;it.vy=-3;}}continue;}
  it.vy=Math.min(it.vy+0.3,5);
  if(it.k!=='uchiwa'&&moveX(it,L))it.vx=-it.vx;
  moveY(it,L,false,0);if(it.k==='star'&&it.onG)it.vy=-3.8;
  if(it.y>H*T)it.gone=true;
  if(P&&G.st==='play'&&ov(P,it))collectItem(it);
 }
 L.items=L.items.filter(i=>!i.gone);
 // enemies
 for(const e of L.ents){
  if(e.gone)continue;
  if(!e.act){if(e.x<G.cam+VW+24)e.act=true;else continue;}
  updEnemy(e,L);
 }
 // shells hitting others
 for(const s of L.ents)if(s.k==='snail'&&s.st==='shell'&&s.vx!==0&&!s.dead)for(const e of L.ents)if(e!==s&&e.act&&!e.dead&&!e.gone&&e.st!=='squish'&&e.k!=='boss'&&ov(s,e))killEnemy(e,Math.sign(s.vx));
 // player vs enemies
 if(G.st==='play')for(const e of L.ents){
  if(!e.act||e.dead||e.gone||e.st==='squish'||!ov(P,e))continue;
  if(P.star>0&&e.k!=='boss'){killEnemy(e,P.dir);continue;}
  const stomp=P.vy>0&&P.pb<=e.y+7;
  if(e.k==='snail'&&e.st==='shell'&&e.vx===0){e.vx=(P.x+P.w/2<e.x+e.w/2)?3.6:-3.6;e.grace=14;sfx('kick');addScore(400,e.x,e.y);if(stomp)P.vy=-3.6;continue;}
  if(e.k==='boss'){
   if(stomp){if(e.inv<=0){e.hp--;e.inv=70;sfx('boss');P.vy=-6;if(e.hp<=0)bossDown(e);}else P.vy=-4.5;continue;}
   if(e.inv>40)continue;hurt();continue;
  }
  if(stomp){stompEnemy(e);P.combo++;P.vy=inp.a?-5.4:-3.8;addScore(100*Math.min(8,1<<(P.combo-1)),e.x,e.y);continue;}
  if(e.grace>0)continue;
  hurt();if(G.st!=='play')return;
 }
 L.ents=L.ents.filter(e=>!e.gone);
 // player fireballs
 for(const b of L.balls){
  b.vy=Math.min(b.vy+0.35,4);b.x+=b.vx;
  if(isSolid(tileAt(L,Math.floor((b.x+3)/T),Math.floor((b.y+3)/T)))){b.gone=true;L.fx.push({k:'puff',x:b.x,y:b.y,t:0});continue;}
  b.y+=b.vy;const ty=Math.floor((b.y+6)/T);
  if(isSolid(tileAt(L,Math.floor((b.x+3)/T),ty))){b.y=ty*T-6;b.vy=-3.2;b.b++;if(b.b>6)b.gone=true;}
  if(b.x<G.cam-20||b.x>G.cam+VW+20||b.y>H*T)b.gone=true;
  for(const e of L.ents){if(!e.act||e.dead||e.st==='squish'||!ov(b,e))continue;b.gone=true;L.fx.push({k:'puff',x:b.x,y:b.y,t:0});
   if(e.k==='boss'){if(e.inv<=0){e.hp-=0.34;e.inv=12;sfx('stomp');if(e.hp<=0.01)bossDown(e);}}else killEnemy(e,Math.sign(b.vx));break;}
 }
 L.balls=L.balls.filter(b=>!b.gone);
 // enemy fireballs
 for(const f of L.efb){f.vy+=0.1;f.x+=f.vx;f.y+=f.vy;f.t=(f.t||0)+1;if(f.y>H*T||isSolid(tileAt(L,Math.floor((f.x+4)/T),Math.floor((f.y+4)/T))))f.gone=true;if(G.st==='play'&&ov(P,{x:f.x+1,y:f.y+1,w:6,h:6}))hurt();}
 L.efb=L.efb.filter(f=>!f.gone);
 // firebars
 for(const bar of L.bars){bar.a+=bar.sp;if(G.st!=='play')continue;for(let i=1;i<bar.n;i++){const bx=bar.cx+Math.cos(bar.a)*i*7,by=bar.cy+Math.sin(bar.a)*i*7;if(bx>P.x-3&&bx<P.x+P.w+3&&by>P.y-3&&by<P.y+P.h+3){hurt();break;}}}
 // fx
 for(const f of L.fx){f.t++;if(f.k==='deb'){f.vy+=0.3;f.x+=f.vx;f.y+=f.vy;if(f.y>H*T+20)f.gone=true;}else if(f.t>26)f.gone=true;}
 L.fx=L.fx.filter(f=>!f.gone);
 for(const p of L.pops){p.t--;p.y-=0.5;}L.pops=L.pops.filter(p=>p.t>0);
 for(const k in L.bumps){L.bumps[k]--;if(L.bumps[k]<=0)delete L.bumps[k];}
 if(L.bossDown){L.bossDown++;if(L.bossDown>110&&G.st==='play'){G.st='wclear';G.dt=0;stopBgm();sfx('clear');}}
}
function bossDown(e){e.dead=true;e.vy=-4;e.vx=0;G.L.bossDown=1;addScore(5000,e.x,e.y);G.L.efb=[];sfx('boss');}
function updEnemy(e,L){
 if(e.dead){e.vy+=0.3;e.y+=e.vy;e.x+=e.vx;if(e.y>H*T+40)e.gone=true;return;}
 if(e.st==='squish'){if(--e.t<=0)e.gone=true;return;}
 e.t++;if(e.grace>0)e.grace--;if(e.inv>0)e.inv--;
 const P=G.P;
 if(e.k==='manju'||e.k==='snail'){
  if(e.st!=='shell')e.vx=e.dir*(e.k==='manju'?0.5:0.4);
  e.vy=Math.min(e.vy+0.3,5);
  if(moveX(e,L)){if(e.st==='shell'){e.vx=-e.vx;sfx('bump');}else e.dir*=-1;}
  moveY(e,L,false,0);
  if(e.st==='shell'&&e.vx!==0&&Math.abs(e.x-G.cam)>VW*2)e.gone=true;
 }else if(e.k==='frog'){
  e.vy=Math.min(e.vy+0.25,5);
  if(e.onG){e.vx=0;if(e.t>70){e.t=0;e.dir=P&&P.x<e.x?-1:1;e.vy=-4.2;e.vx=e.dir*1.1;}}
  if(moveX(e,L))e.vx=-e.vx;moveY(e,L,false,0);
 }else if(e.k==='bat'){
  e.x+=e.dir*0.55;e.y=e.y0+Math.sin(e.t*0.05)*18;
 }else if(e.k==='boss'){
  if(!L.arenaOn)return;
  const a=L.arena,spd=0.55+L.world*0.08;
  if(e.x<(a.x0+3)*T)e.dir=1;if(e.x>(a.x1-3)*T)e.dir=-1;
  e.vx=e.dir*spd;e.vy=Math.min(e.vy+0.28,5);
  if(e.onG&&e.t%150===0)e.vy=-5.6;
  if(e.t%120===60){const tx=P.x+P.w/2,dir=tx<e.x+14?-1:1;L.efb.push({x:e.x+14,y:e.y+8,vx:dir*(1.4+L.world*0.15),vy:-2.6});sfx('fire');}
  moveX(e,L);moveY(e,L,false,0);
 }
 if(e.y>H*T+20)e.gone=true;
}

// ===== state steps =====
function stepGoal(){
 const L=G.L,P=G.P,g=G.goal;g.t++;
 if(g.ph===0){P.y+=2;L.pole.fy=Math.min(L.pole.fy+2,L.pole.base-14);if(P.y+P.h>=L.pole.base){P.y=L.pole.base-P.h;g.ph=1;g.t=0;}}
 else if(g.ph===1){if(g.t>25){g.ph=2;P.dir=1;P.x+=4;}}
 else if(g.ph===2){P.vx=1.2;P.vy=Math.min(P.vy+0.42,5);moveX(P,L);moveY(P,L,false,0);P.anim+=0.3;if(P.x+P.w/2>=L.torii.tx*T+8){P.hide=true;g.ph=3;g.t=0;}}
 else if(g.ph===3){if(g.t>130)finishStage();}
 updWorld();
}
function finishStage(){
 save.cleared[G.world+'-'+G.stage]=true;persist();
 let w=G.world,s=G.stage+1;if(s>4){s=1;w=Math.min(4,w+1);}
 goMap(w,s);
}
function goMap(w,s){persist();G.st='map';G.mapW=w||G.mapW;G.mapS=s||G.mapS;G.P=null;playBgm('map');}
function firstOpen(){for(let w=4;w>=1;w--)for(let s=1;s<=4;s++)if(unlocked(w,s)&&!save.cleared[w+'-'+s])return [w,s];return [4,4];}
function stepMap(){
 const w=G.mapW;
 if(ep.r){if(G.mapS<4){if(unlocked(w,G.mapS+1)){G.mapS++;sfx('sel');}}else if(w<4&&unlocked(w+1,1)){G.mapW++;G.mapS=1;sfx('sel');}}
 if(ep.l){if(G.mapS>1){G.mapS--;sfx('sel');}else if(w>1){G.mapW--;G.mapS=4;sfx('sel');}}
 if(ep.a)enterStage(G.mapW,G.mapS);
}
function enterStage(w,s){if(!unlocked(w,s))return;sfx('pause');startLevel(w,s,false);}
function titleGo(i){if(i===0){sfx('pause');const f=firstOpen();goMap(f[0],f[1]);}else if(i===1)openChara('title');else{setSnd(save.snd?0:1);sfx('sel');}}
function openChara(back){G.cback=back;G.csel=Math.max(0,CHARS.indexOf(CH()));G.cj=0;G.st='chara';sfx('pause');}
function pickChara(){const c=CHARS[G.csel];if(!hasChara(c)){openShop(2,'chara');G.ssel=SHOP[2].items.findIndex(i=>i.cid===c.id);return;}save.chara=c.id;persist();G.form=0;sfx('power');G.st=G.cback;}
function openShop(tab,back){G.sback=back;G.stab=tab||0;G.ssel=0;G.toast=null;G.st='shop';sfx('pause');}
function shopState(it){
 if(it.k==='boost')return save.boost===it.id?'もってる':save.boost?'ほかのを もってる':'buy';
 if(it.k==='life')return G.lives>=9?'いっぱい':'buy';
 if(it.k==='acc')return save.owned[it.id]?(save.acc===it.id?'はずす':'つける'):'buy';
 if(it.k==='chara')return save.owned[it.id]?(save.chara===it.cid?'つかってる':'このキャラにする'):'buy';
}
function toast(t){G.toast={txt:t,t:90};}
function shopAct(){
 const it=SHOP[G.stab].items[G.ssel];if(!it)return;const st=shopState(it);
 if(st==='つける'){save.acc=it.id;persist();sfx('sprout');toast(it.name+'を つけたよ');return;}
 if(st==='はずす'){save.acc=null;persist();sfx('sel');toast('はずしたよ');return;}
 if(st==='このキャラにする'){save.chara=it.cid;G.form=0;persist();sfx('power');toast(it.name+'に したよ！');return;}
 if(st!=='buy'){sfx('bump');toast(st==='ほかのを もってる'?'どうぐは 1つまで もてるよ':st==='いっぱい'?'のこりは 9まで':'もう もってるよ');return;}
 if(save.koban<it.price){sfx('bump');toast('小判が あと '+(it.price-save.koban)+' たりないよ');return;}
 save.koban-=it.price;
 if(it.k==='boost')save.boost=it.id;
 else if(it.k==='life')G.lives++;
 else if(it.k==='acc'){save.owned[it.id]=true;save.acc=it.id;}
 else if(it.k==='chara'){save.owned[it.id]=true;save.chara=it.cid;G.form=0;}
 persist();sfx('up1');toast('かったよ！');
}
function togglePause(){if(G.st!=='play')return;G.paused=!G.paused;sfx('pause');}

function step(){
 edges();G.t++;
 if(G.paused)return;
 const P=G.P;
 switch(G.st){
  case 'title':if(ep.r||ep.d){G.tsel=((G.tsel||0)+1)%3;sfx('sel');}if(ep.l){G.tsel=((G.tsel||0)+2)%3;sfx('sel');}if(ep.a)titleGo(G.tsel||0);break;
  case 'shop':{const n=SHOP[G.stab].items.length;if(ep.r){G.ssel=(G.ssel+1)%n;sfx('sel');}if(ep.l){G.ssel=(G.ssel+n-1)%n;sfx('sel');}if(ep.d){G.stab=(G.stab+1)%SHOP.length;G.ssel=0;sfx('sel');}if(ep.a)shopAct();if(ep.b){G.st=G.sback;sfx('sel');}if(G.toast&&--G.toast.t<=0)G.toast=null;}break;
  case 'chara':if(ep.r){G.csel=(G.csel+1)%CHARS.length;G.cj=0;sfx('sel');}if(ep.l){G.csel=(G.csel+CHARS.length-1)%CHARS.length;G.cj=0;sfx('sel');}if(ep.a)pickChara();if(ep.b){G.st=G.cback;sfx('sel');}break;
  case 'map':stepMap();break;
  case 'intro':G.dt++;if(G.dt>80||(G.dt>20&&ep.a)){G.st='play';playBgm(G.P.star>0?'star':songFor(G.L));}break;
  case 'play':stepPlay();break;
  case 'dying':G.dt++;if(G.dt===30)P.vy=-5.5;if(G.dt>30){P.vy+=0.25;P.y+=P.vy;}
   if(G.dt>170){G.form=0;G.lives--;if(G.lives<=0){G.st='over';G.dt=0;}else{const ml=G.mainL||G.L;startLevel(G.world,G.stage,ml.cpOn);}}break;
  case 'pipe':G.dt++;P.y+=0.6;if(G.dt>44){
   if(G.pdir==='in'){G.mainL=G.L;G.L=buildBonus(G.world);P.x=2*T+2;P.y=2*T;P.vx=P.vy=0;G.cam=0;G.st='play';}
   else{G.L=G.mainL;G.mainL=null;G.L.warpUsed=true;const wp=G.L.warp;P.x=wp.tx*T+10;P.y=wp.ty*T;P.vx=P.vy=0;G.st='pipeup';G.dt=0;sfx('pipe');}
  }break;
  case 'pipeup':P.y-=0.6;if(P.y<=G.L.warp.ty*T-P.h){P.y=G.L.warp.ty*T-P.h;G.st='play';}break;
  case 'goal':stepGoal();break;
  case 'wclear':G.dt++;if(G.dt>220){save.cleared[G.world+'-4']=true;persist();if(G.world===4){G.st='ending';G.dt=0;playBgm('map');}else goMap(G.world+1,1);}break;
  case 'over':G.dt++;if(G.dt>90&&ep.a){G.lives=5;G.form=0;G.coins=0;goMap(G.world,G.stage);}break;
  case 'ending':G.dt++;if(G.dt>200&&ep.a){G.lives=5;goMap(4,4);}break;
 }
 // camera
 if(G.L&&P&&G.st!=='map'){
  const L=G.L;let mn=0,mx=L.w*T-VW;
  if(L.arenaOn){mn=L.arena.x0*T;mx=(L.arena.x1+1)*T-VW;}
  let tg=P.x+P.w/2-VW*0.4;
  if(mx<mn)tg=(mn+mx)/2;else tg=Math.max(mn,Math.min(mx,tg));
  if(L.bonus&&L.w*T<VW)tg=(L.w*T-VW)/2;
  G.cam+=(tg-G.cam)*(G.st==='intro'?1:0.18);
 }
}

// ===== drawing =====
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function circ(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
function fs(fill,stroke,lw){if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}}
function pal(L){
 const w=WORLDS[(L?L.world:1)-1]||WORLDS[0];
 if(!L)return w;
 if(L.type==='cave')return Object.assign({},w,{sky:['#3b2e5e','#21193a'],dirt:'#9a86c9',dirt2:'#826eb3',grass:'#c3b2f3',brick:'#7f9be0'});
 if(L.type==='castle')return Object.assign({},w,{sky:['#3e3549','#201b28'],dirt:'#a59fb3',dirt2:'#867f96',grass:'#bdb7c9',brick:'#a59fb3'});
 return w;
}
const FONT='"Hiragino Maru Gothic ProN","Hiragino Sans","M PLUS Rounded 1c",system-ui,sans-serif';
function text(s,x,y,size,fill,stroke,align){ctx.font='800 '+size+'px '+FONT;ctx.textAlign=align||'center';ctx.textBaseline='middle';ctx.lineJoin='round';if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=size*0.28;ctx.strokeText(s,x,y);}ctx.fillStyle=fill;ctx.fillText(s,x,y);}
function hash(a,b){let h=(a*374761393+b*668265263)>>>0;h=(h^(h>>>13))*1274126177>>>0;return (h>>>0)/4294967296;}

function cloud(x,y,s,c){ctx.fillStyle=c||'#fff';circ(x,y,7*s);ctx.fill();circ(x+8*s,y-4*s,9*s);ctx.fill();circ(x+18*s,y,7*s);ctx.fill();rr(x-6*s,y-2*s,30*s,9*s,4*s);ctx.fill();}
function drawBG(L,cam){
 const p=pal(L);const g=ctx.createLinearGradient(0,0,0,VH);g.addColorStop(0,p.sky[0]);g.addColorStop(1,p.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);
 const type=L?L.type:'ground';
 if(type==='cave'){
  ctx.fillStyle='rgba(195,178,243,.18)';
  for(let i=-1;i<VW/60+2;i++){const bx=i*60-((cam*0.3)%60);const h=30+hash(Math.floor((cam*0.3)/60)+i,3)*60;ctx.beginPath();ctx.moveTo(bx,OY+32);ctx.lineTo(bx+14,OY+32+h*0.5);ctx.lineTo(bx+28,OY+32);ctx.fill();}
  for(let i=0;i<24;i++){const sx=((hash(i,9)*VW*2-cam*0.15)%(VW+20)+VW+20)%(VW+20)-10;ctx.fillStyle='rgba(255,240,180,'+(0.3+0.3*Math.sin(G.t*0.05+i))+')';circ(sx,OY+40+hash(i,4)*150,1.2);ctx.fill();}
  return;
 }
 if(type==='castle'){
  for(let i=-1;i<VW/48+2;i++){const bx=i*48-((cam*0.4)%48);ctx.fillStyle='rgba(0,0,0,.18)';rr(bx+8,OY+70,22,40,11);ctx.fill();ctx.fillStyle='rgba(255,120,70,'+(0.25+0.15*Math.sin(G.t*0.06+i))+')';rr(bx+12,OY+78,14,30,7);ctx.fill();}
  return;
 }
 // sun
 ctx.fillStyle='rgba(255,236,150,.9)';circ(VW-46,OY+40+(type==='sky'?20:0),18);ctx.fill();
 // far
 ctx.fillStyle=p.far;
 for(let i=-1;i<VW/120+2;i++){const bx=i*120-((cam*0.12)%120);ctx.beginPath();ctx.moveTo(bx-20,OY+200);ctx.quadraticCurveTo(bx+40,OY+80+hash(i+Math.floor(cam*0.12/120),1)*40,bx+110,OY+200);ctx.fill();}
 // clouds
 for(let i=-1;i<VW/110+2;i++){const k=Math.floor(cam*0.2/110)+i;const bx=i*110-((cam*0.2)%110);cloud(bx+20,OY+40+hash(k,2)*50,0.9+hash(k,5)*0.5,'rgba(255,255,255,.95)');}
 if(type==='sky'){for(let i=-1;i<VW/90+2;i++){const k=Math.floor(cam*0.45/90)+i;const bx=i*90-((cam*0.45)%90);cloud(bx+10,OY+150+hash(k,7)*40,1.3,'rgba(255,255,255,.7)');}return;}
 // hills
 for(let i=-1;i<VW/150+2;i++){const k=Math.floor(cam*0.35/150)+i;const bx=i*150-((cam*0.35)%150);const hh=40+hash(k,3)*40;
  ctx.beginPath();ctx.moveTo(bx,OY+200);ctx.bezierCurveTo(bx+10,OY+200-hh,bx+110,OY+200-hh,bx+130,OY+200);ctx.closePath();fs(i%2?p.hill:p.hill2,'rgba(74,59,54,.35)',1.2);
  ctx.fillStyle='rgba(255,255,255,.5)';for(let j=0;j<4;j++){circ(bx+30+j*22,OY+200-hh*0.45+hash(k,j)*12,1.6);ctx.fill();}
 }
}
function drawTiles(L,cam){
 const p=pal(L),x0=Math.max(0,Math.floor(cam/T)),x1=Math.min(L.w-1,Math.ceil((cam+VW)/T));
 const ground=L.type==='castle'?'S':'#';
 for(let ty=0;ty<H;ty++)for(let tx=x0;tx<=x1;tx++){
  const c=L.t[ty][tx];if(c==='.'||c==='H')continue;
  const bk=L.bumps[tx+','+ty];const x=tx*T,y=ty*T-(bk?Math.sin((8-bk)/8*Math.PI)*5:0);
  if(c==='#'||c==='S'){
   ctx.fillStyle=p.dirt;ctx.fillRect(x,y,T+0.5,T+0.5);
   if(c==='S'){ctx.strokeStyle=p.dirt2;ctx.lineWidth=1;ctx.strokeRect(x+0.5,y+0.5,15,7.5);ctx.strokeRect(x+(ty%2?4:-4)+0.5,y+8.5,15,7);}
   else{ctx.fillStyle=p.dirt2;for(let i=0;i<2;i++){circ(x+3+hash(tx,ty*3+i)*10,y+4+hash(ty,tx*5+i)*9,1.3);ctx.fill();}}
   const up=tileAt(L,tx,ty-1);
   if(ty>0&&!isSolid(up)){ctx.fillStyle=p.grass;ctx.fillRect(x,y,T+0.5,4);for(let i=0;i<3;i++){circ(x+2.7+i*5.3,y+4,2.7);ctx.fill();}ctx.strokeStyle=OL;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y+0.6);ctx.lineTo(x+T,y+0.6);ctx.stroke();}
   ctx.strokeStyle=OL;ctx.lineWidth=1.2;
   if(!isSolid(tileAt(L,tx-1,ty))){ctx.beginPath();ctx.moveTo(x+0.6,y);ctx.lineTo(x+0.6,y+T);ctx.stroke();}
   if(!isSolid(tileAt(L,tx+1,ty))){ctx.beginPath();ctx.moveTo(x+T-0.6,y);ctx.lineTo(x+T-0.6,y+T);ctx.stroke();}
  }else if(c==='B'){
   rr(x+0.6,y+0.6,T-1.2,T-1.2,3);fs(p.brick,OL,1.2);ctx.strokeStyle='rgba(74,59,54,.45)';ctx.lineWidth=0.9;ctx.beginPath();ctx.moveTo(x+2,y+8);ctx.lineTo(x+14,y+8);ctx.moveTo(x+8,y+2);ctx.lineTo(x+8,y+8);ctx.moveTo(x+4,y+8);ctx.lineTo(x+4,y+14);ctx.moveTo(x+12,y+8);ctx.lineTo(x+12,y+14);ctx.stroke();
   ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x+3,y+3,4,1.5);
  }else if(c==='?'){
   rr(x+0.6,y+0.6,T-1.2,T-1.2,3.5);fs('#ffcf3f',OL,1.2);ctx.fillStyle='rgba(255,255,255,.45)';rr(x+2.5,y+2.5,11,3,1.5);ctx.fill();
   text('?',x+8,y+9+Math.sin(G.t*0.08+tx)*0.6,11,'#fff',OL);
  }else if(c==='U'){rr(x+0.6,y+0.6,T-1.2,T-1.2,3);fs('#caa47c',OL,1.2);ctx.fillStyle=OL;[[4,4],[12,4],[4,12],[12,12]].forEach(q=>{circ(x+q[0],y+q[1],0.9);ctx.fill();});}
  else if(c==='='){rr(x+0.6,y+0.6,T-1.2,T-1.2,3);fs(L.type==='castle'?'#c9c3d6':'#f0d3a6',OL,1.2);ctx.fillStyle='rgba(255,255,255,.5)';rr(x+3,y+3,10,3,1.5);ctx.fill();ctx.fillStyle='rgba(74,59,54,.15)';rr(x+3,y+10,10,3,1.5);ctx.fill();}
  else if(c==='['||c==='{'){
   const lip=c==='[';ctx.fillStyle='#5ccb70';ctx.fillRect(x+1.5,y+(lip?8:0),29,lip?8:16.5);
   ctx.fillStyle='#a4f0ae';ctx.fillRect(x+5,y+(lip?8:0),4,lip?8:16.5);ctx.fillStyle='#3a9c50';ctx.fillRect(x+24,y+(lip?8:0),4,lip?8:16.5);
   ctx.strokeStyle=OL;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x+1.5,y+(lip?8:0));ctx.lineTo(x+1.5,y+16.5);ctx.moveTo(x+30.5,y+(lip?8:0));ctx.lineTo(x+30.5,y+16.5);ctx.stroke();
   if(lip){rr(x-1,y+0.6,34,10,3);fs('#6bd77f',OL,1.2);ctx.fillStyle='#b8f6c0';ctx.fillRect(x+3,y+2.5,4,6);}
  }else if(c==='c'){
   const top=tileAt(L,tx,ty-1)!=='c';ctx.fillStyle='#fff';
   if(top){rr(x-0.5,y+3,T+1,T-3,0);ctx.fill();circ(x+5,y+5,5);ctx.fill();circ(x+12,y+4,5.5);ctx.fill();ctx.strokeStyle='#9fb6d9';ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(x+5,y+5,5,Math.PI*1.05,Math.PI*1.75);ctx.stroke();ctx.beginPath();ctx.arc(x+12,y+4,5.5,Math.PI*1.2,Math.PI*1.95);ctx.stroke();}
   else{ctx.fillStyle='#eef4ff';ctx.fillRect(x-0.5,y,T+1,T+0.5);}
  }else if(c==='L'){
   ctx.fillStyle='#ff6a3d';ctx.fillRect(x,y+5,T+0.5,T-5);ctx.fillStyle='#ffc34d';ctx.beginPath();ctx.moveTo(x,y+7);for(let i=0;i<=4;i++)ctx.lineTo(x+i*4,y+5+Math.sin(G.t*0.12+tx*2+i*1.6)*1.8);ctx.lineTo(x+T,y+9);ctx.lineTo(x,y+9);ctx.fill();
  }else if(c==='o'){
   const s=Math.abs(Math.cos(G.t*0.07+tx*0.7))*4.5+1;ctx.beginPath();ctx.ellipse(x+8,y+8,s,6.5,0,0,Math.PI*2);fs('#ffd23f','#b9800f',1.1);if(s>3){ctx.strokeStyle='#e7a91a';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(x+8,y+3.5);ctx.lineTo(x+8,y+12.5);ctx.stroke();}
  }
 }
}
// --- osuberi samurai ---
function drawSam(x,y,dir,k,o){
 ctx.save();ctx.translate(x,y);ctx.scale(dir*k,k);ctx.lineJoin='round';
 const kim=o.star?('hsl('+((G.t*12)%360)+',85%,60%)'):(o.form===2?'#e5484d':o.gold?'#ffcf3f':'#3c6fd6');
 const sw=o.air?0:Math.sin(o.ph||0)*2;
 ctx.lineWidth=0.9;
 // fukikaeshi back
 rr(-8,-18,3.4,6,1.5);fs('#8a4fd1',OL,0.9);
 // legs
 if(o.air){rr(-4.2,-6.5,3.8,4.5,1.3);fs('#2b3a67',OL,0.9);rr(0.8,-7.5,3.8,4.5,1.3);fs('#2b3a67',OL,0.9);}
 else{rr(-4.2+sw*0.6,-5,3.8,5,1.3);fs('#2b3a67',OL,0.9);rr(0.6-sw*0.6,-5,3.8,5,1.3);fs('#2b3a67',OL,0.9);}
 // body
 rr(-5.2,-11.5,10.4,7.8,2.6);fs(kim,OL,0.9);
 ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=0.55;
 for(const q of [[-3,-4.6],[0,-4.6],[3,-4.6],[-1.5,-6.2],[1.5,-6.2]]){ctx.beginPath();ctx.arc(q[0],q[1],1.5,Math.PI,0);ctx.stroke();ctx.beginPath();ctx.arc(q[0],q[1],0.7,Math.PI,0);ctx.stroke();}
 ctx.fillStyle='#ffd34d';ctx.fillRect(-5,-8.4,10,1.5);
 // hand
 circ(4.8,o.air?-11:-7.6+sw*0.3,1.8);fs('#ffd9b0',OL,0.8);
 // head
 circ(0,-14,5.3);fs('#ffdcb5',OL,0.9);
 // kabuto
 ctx.beginPath();ctx.arc(0,-15.6,5.9,Math.PI,Math.PI*2);ctx.closePath();fs(o.gold?'#e7ad1b':'#2d5bd1',OL,0.9);
 ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.arc(-1.5,-18.5,1.6,0,Math.PI*2);ctx.fill();
 rr(-6.8,-16.4,13.6,2,1);fs(o.gold?'#b8860b':'#1f43a8',OL,0.8);
 rr(4.6,-17.8,2.8,4.6,1.2);fs('#8a4fd1',OL,0.8);
 // kuwagata
 ctx.lineCap='round';ctx.strokeStyle=OL;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(-2.6,-26);ctx.lineTo(0.8,-21);ctx.lineTo(5,-25.6);ctx.stroke();
 ctx.strokeStyle='#ffc928';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-2.6,-26);ctx.lineTo(0.8,-21);ctx.lineTo(5,-25.6);ctx.stroke();
 circ(0.8,-21.2,1.4);fs('#ffc928',OL,0.7);
 // face
 ctx.fillStyle='#2b211c';ctx.fillRect(0.4,-14,2.6,1.2);ctx.fillRect(3.4,-14.2,2.3,1.2);
 circ(1.8,-12.2,0.8);ctx.fill();circ(4.3,-12.2,0.8);ctx.fill();
 ctx.fillStyle='rgba(255,130,130,.45)';circ(0.2,-10.8,1.1);ctx.fill();
 ctx.fillStyle='#3b2a22';ctx.beginPath();ctx.moveTo(1,-10.2);ctx.quadraticCurveTo(3.2,-11.6,5.6,-10.4);ctx.quadraticCurveTo(6.2,-9.2,5,-9.4);ctx.quadraticCurveTo(3.2,-10,1.6,-9.2);ctx.closePath();ctx.fill();
 ctx.restore();
}
function outfit(o,base){return o.star?('hsl('+((G.t*12)%360)+',85%,60%)'):(o.form===2?'#ff7a2f':base);}
function legs(o,col,sw){if(o.air){rr(-4.2,-6.5,3.8,4.5,1.3);fs(col,OL,0.9);rr(0.8,-7.5,3.8,4.5,1.3);fs(col,OL,0.9);}else{rr(-4.2+sw*0.6,-5,3.8,5,1.3);fs(col,OL,0.9);rr(0.6-sw*0.6,-5,3.8,5,1.3);fs(col,OL,0.9);}}
function eyes(c){ctx.fillStyle=c||'#2b211c';circ(1.8,-13,0.85);ctx.fill();circ(4.3,-13,0.85);ctx.fill();}
const HEAD={samurai:[-26.6,-12.2],gold:[-26.6,-12.2],ninja:[-20.4,-13],usagi:[-19.6,-14.4],neko:[-19.8,-13],kuma:[-20.6,-14.4],oni:[-19.6,-13]};
function drawAcc(acc,id){
 const h=HEAD[id]||HEAD.samurai,top=h[0],ey=h[1];ctx.lineJoin='round';
 if(acc==='a_hana'){['#ff8fab','#ffd24d','#ff6f7d','#b8e986','#9fd8ff'].forEach((c,i)=>{circ(-5+i*2.5,top+1.4-(i===2?0.5:0),1.6);fs(c,OL,0.5);});}
 else if(acc==='a_glass'){ctx.strokeStyle='#2b211c';ctx.lineWidth=0.7;ctx.beginPath();ctx.moveTo(0.2,ey-0.4);ctx.lineTo(-4.5,ey-1.2);ctx.stroke();rr(0.1,ey-1.4,3,2.6,1.1);fs('#2b211c');rr(3.4,ey-1.4,3,2.6,1.1);fs('#2b211c');ctx.fillRect(2.8,ey-0.8,0.8,0.6);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(0.8,ey-0.9,1,0.6);ctx.fillRect(4.1,ey-0.9,1,0.6);}
 else if(acc==='a_crown'){const t=top-0.3;ctx.beginPath();ctx.moveTo(-4,t);ctx.lineTo(-4.4,t-4.2);ctx.lineTo(-2,t-2.2);ctx.lineTo(0,t-5.4);ctx.lineTo(2,t-2.2);ctx.lineTo(4.4,t-4.2);ctx.lineTo(4,t);ctx.closePath();fs('#ffcf3f',OL,0.8);circ(0,t-1.6,0.9);fs('#ff5a4f');circ(-2.6,t-1.2,0.6);fs('#5aa8ff');circ(2.6,t-1.2,0.6);fs('#5aa8ff');}
}
function drawCape(){const w=Math.sin(G.t*0.2)*1.5;ctx.beginPath();ctx.moveTo(-3,-11.5);ctx.quadraticCurveTo(-9,-8+w,-11,-1+w);ctx.lineTo(-4,-1.5);ctx.closePath();fs('#e0364f',OL,0.9);ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.moveTo(-3.5,-10);ctx.quadraticCurveTo(-7,-7+w,-8,-3+w);ctx.lineTo(-6.5,-3);ctx.closePath();ctx.fill();}
function drawChar(id,x,y,dir,k,o){
 const acc=o.acc!==undefined?o.acc:(id===save.chara?save.acc:null);
 if(acc==='a_cape'){ctx.save();ctx.translate(x,y);ctx.scale(dir*k,k);drawCape();ctx.restore();}
 drawBody(id,x,y,dir,k,o);
 if(acc&&acc!=='a_cape'){ctx.save();ctx.translate(x,y);ctx.scale(dir*k,k);drawAcc(acc,id);ctx.restore();}
 if(id==='gold'&&G.t%20<10){ctx.fillStyle='#fff6b0';const a=G.t*0.3;circ(x+Math.cos(a)*8*k,y-14*k+Math.sin(a)*8*k,1.2*k);ctx.fill();}
}
function drawBody(id,x,y,dir,k,o){
 if(!id||id==='samurai'||id==='gold')return drawSam(x,y,dir,k,id==='gold'?Object.assign({},o,{gold:1}):o);
 ctx.save();ctx.translate(x,y);ctx.scale(dir*k,k);ctx.lineJoin='round';ctx.lineCap='round';
 const sw=o.air?0:Math.sin(o.ph||0)*2;
 if(id==='ninja'){
  const sc=outfit(o,'#e0364f'),wv=Math.sin(G.t*0.25)*1.5;
  ctx.strokeStyle=OL;ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(-3,-15);ctx.quadraticCurveTo(-8,-14+wv,-12,-16-wv);ctx.stroke();
  ctx.strokeStyle=sc;ctx.lineWidth=1.6;ctx.stroke();
  legs(o,'#2b2a4a',sw);
  rr(-5.2,-11.5,10.4,7.8,2.6);fs('#3a3866',OL,0.9);ctx.fillStyle=sc;ctx.fillRect(-5,-8.4,10,1.5);
  ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=0.7;ctx.beginPath();ctx.moveTo(-3,-11);ctx.lineTo(1,-8);ctx.stroke();
  circ(4.8,o.air?-11:-7.6+sw*0.3,1.8);fs('#3a3866',OL,0.8);
  circ(0,-14.5,5.8);fs('#3a3866',OL,0.9);
  rr(-0.6,-15.6,7,4.6,2.2);fs('#ffdcb5',OL,0.8);
  ctx.fillStyle='#2b211c';ctx.fillRect(0.6,-15,2.4,0.9);ctx.fillRect(3.6,-15.1,2.2,0.9);eyes();
  rr(-6.2,-17.8,12.6,2,1);fs(sc,OL,0.7);
  ctx.fillStyle='#d9dce8';ctx.beginPath();ctx.arc(-3,-16.8,1.1,0,Math.PI*2);ctx.fill();
 }else if(id==='usagi'){
  const vc=outfit(o,'#4f9df0'),fl=o.air?-1.5:0;
  for(const ex of [-2.8,1.2]){ctx.save();ctx.translate(ex,-18);ctx.rotate(ex<0?-0.25+fl*0.1:0.12-fl*0.1);rr(-1.9,-10,3.8,11,1.9);fs('#fff',OL,0.9);rr(-0.8,-8.5,1.6,7.5,0.8);fs('#ffb3c6');ctx.restore();}
  legs(o,'#fff',sw);
  rr(-5.2,-11.5,10.4,7.8,3);fs('#fff',OL,0.9);rr(-5.2,-11.5,10.4,5,2.5);fs(vc,OL,0.8);
  circ(4.8,o.air?-11:-7.6+sw*0.3,1.8);fs('#fff',OL,0.8);
  circ(-5.6,-5.5,2);fs('#fff',OL,0.8);
  circ(0,-14,5.6);fs('#fff',OL,0.9);
  ctx.fillStyle='#e0364f';circ(2,-14.4,1);ctx.fill();circ(4.4,-14.4,1);ctx.fill();ctx.fillStyle='#fff';circ(2.3,-14.7,0.35);ctx.fill();circ(4.7,-14.7,0.35);ctx.fill();
  ctx.fillStyle='#ff8fab';circ(5.2,-12,0.8);ctx.fill();ctx.fillStyle='rgba(255,140,170,.45)';circ(0.6,-11.8,1.2);ctx.fill();
  ctx.strokeStyle=OL;ctx.lineWidth=0.6;ctx.beginPath();ctx.moveTo(5,-11.3);ctx.quadraticCurveTo(4,-10.3,3.2,-11);ctx.stroke();
 }else if(id==='neko'){
  const bc='#ffa94d',nc=outfit(o,'#4fcf86'),tw=Math.sin(G.t*0.12)*2;
  ctx.strokeStyle=OL;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-4.5,-6);ctx.quadraticCurveTo(-10,-8,-9,-14+tw);ctx.stroke();ctx.strokeStyle=bc;ctx.lineWidth=1.8;ctx.stroke();
  legs(o,bc,sw);
  rr(-5.2,-11.5,10.4,7.8,3);fs(bc,OL,0.9);ctx.beginPath();ctx.ellipse(0.8,-6.5,3,2.4,0,0,Math.PI*2);fs('#fff3e0');
  circ(4.8,o.air?-11:-7.6+sw*0.3,1.8);fs(bc,OL,0.8);
  for(const ex of [-3.4,2.4]){ctx.beginPath();ctx.moveTo(ex-2.4,-17);ctx.lineTo(ex+0.6,-22.5);ctx.lineTo(ex+3,-17);ctx.closePath();fs(bc,OL,0.9);ctx.beginPath();ctx.moveTo(ex-0.8,-17.6);ctx.lineTo(ex+0.6,-20.6);ctx.lineTo(ex+1.6,-17.6);ctx.closePath();fs('#ffb3c6');}
  circ(0,-14,5.6);fs(bc,OL,0.9);
  ctx.strokeStyle='#d9782a';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(-1,-19.2);ctx.lineTo(-1,-17.4);ctx.moveTo(1,-19.4);ctx.lineTo(1,-17.6);ctx.stroke();
  ctx.beginPath();ctx.ellipse(3.6,-11.4,2.6,1.9,0,0,Math.PI*2);fs('#fff3e0');
  eyes();ctx.fillStyle='#ff6f8a';circ(4.6,-12.1,0.6);ctx.fill();
  ctx.strokeStyle=OL;ctx.lineWidth=0.45;ctx.beginPath();ctx.moveTo(5.5,-11.8);ctx.lineTo(8.2,-12.5);ctx.moveTo(5.5,-11.2);ctx.lineTo(8.2,-10.9);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-4.6,-9.6);ctx.lineTo(4.8,-9.6);ctx.lineTo(1,-7.4);ctx.closePath();fs(nc,OL,0.7);
 }else if(id==='oni'){
  const bc='#ff7a6b',pc=outfit(o,'#ffd24d');
  legs(o,'#e0564a',sw);
  rr(-5.2,-11.5,10.4,7.8,3);fs(bc,OL,0.9);rr(-5.2,-7.4,10.4,3.6,1.2);fs(pc,OL,0.8);ctx.fillStyle=OL;for(let i=-4;i<5;i+=3)ctx.fillRect(i,-7.2,1,3.2);
  circ(4.8,o.air?-11:-7.6+sw*0.3,1.8);fs(bc,OL,0.8);
  circ(0,-14,5.6);fs(bc,OL,0.9);
  ctx.beginPath();ctx.moveTo(-1.4,-19.2);ctx.lineTo(0.2,-24);ctx.lineTo(1.8,-19.2);ctx.closePath();fs('#ffe08a',OL,0.8);
  ctx.fillStyle='#3b2a22';for(const q of[[-4,-17.6],[-2.4,-19],[2.8,-18.6],[4.3,-17]]){circ(q[0],q[1],1.3);ctx.fill();}
  ctx.fillStyle='#2b211c';ctx.fillRect(0.6,-15,2.4,1);ctx.fillRect(3.5,-15.2,2.2,1);eyes();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(3.4,-10.8);ctx.lineTo(4,-9.3);ctx.lineTo(4.6,-10.8);ctx.fill();
  ctx.strokeStyle=OL;ctx.lineWidth=0.6;ctx.beginPath();ctx.moveTo(2.4,-10.8);ctx.lineTo(5.4,-10.8);ctx.stroke();
 }else if(id==='kuma'){
  const bc='#b07a4f',hc=outfit(o,'#ffcf3f');
  legs(o,'#94603b',sw);
  rr(-5.6,-11.8,11.2,8.2,3.2);fs(bc,OL,0.9);rr(-5.6,-8.6,11.2,3.4,1.2);fs(hc,OL,0.8);
  ctx.fillStyle='rgba(74,59,54,.35)';for(let i=-4;i<5;i+=3)ctx.fillRect(i,-8.4,1,3);
  circ(5,o.air?-11:-7.6+sw*0.3,2);fs(bc,OL,0.8);
  for(const ex of [-4,3]){circ(ex,-18.6,2.4);fs(bc,OL,0.9);circ(ex,-18.6,1.2);fs('#e8b48a');}
  circ(0,-14,5.8);fs(bc,OL,0.9);
  ctx.beginPath();ctx.ellipse(3.4,-11.6,2.8,2.1,0,0,Math.PI*2);fs('#f2d2ae',OL,0.6);
  ctx.fillStyle='#2b211c';ctx.beginPath();ctx.ellipse(4.6,-12.4,1,0.75,0,0,Math.PI*2);ctx.fill();
  circ(1.6,-14.4,0.85);ctx.fill();circ(4.4,-15,0.85);ctx.fill();
  ctx.fillStyle='rgba(255,130,130,.4)';circ(-0.4,-12.2,1.1);ctx.fill();
 }
 ctx.restore();
}
function drawPlayer(P){
 if(!P||P.hide)return;
 if(P.inv>0&&Math.floor(P.inv/4)%2)return;
 const big=G.form>0&&!(P.grow>0&&Math.floor(P.grow/5)%2);
 const k=big?1.62:0.9;
 if(P.star>0){ctx.fillStyle='rgba(255,240,120,.35)';circ(P.x+P.w/2,P.y+P.h/2,P.h*0.75);ctx.fill();}
 drawChar(save.chara,P.x+P.w/2,P.y+P.h,P.dir,k,{form:G.form,air:!P.onG&&G.st==='play',ph:P.anim,star:P.star>0});
}
function drawEnemy(e){
 const cx=e.x+e.w/2,by=e.y+e.h;ctx.save();ctx.translate(cx,by);if(e.dead)ctx.scale(1,-1),ctx.translate(0,e.h);ctx.lineJoin='round';
 const st=Math.sin(e.t*0.25)*1.5;
 if(e.k==='manju'){
  if(e.st==='squish'){ctx.beginPath();ctx.ellipse(0,-2.5,8,2.8,0,0,Math.PI*2);fs('#f7d9a8',OL,1);}
  else{ctx.beginPath();ctx.ellipse(-3.5+st,-0.8,2.4,1.4,0,0,Math.PI*2);fs('#8a5a3a',OL,0.8);ctx.beginPath();ctx.ellipse(3.5-st,-0.8,2.4,1.4,0,0,Math.PI*2);fs('#8a5a3a',OL,0.8);
   ctx.beginPath();ctx.ellipse(0,-6.8,7.4,6,0,0,Math.PI*2);fs('#f7d9a8',OL,1.1);
   circ(0,-10.4,2.2);fs('#c47c40');ctx.fillStyle='#f7d9a8';circ(0,-10.4,1);ctx.fill();
   ctx.strokeStyle=OL;ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-4.4,-8.4);ctx.lineTo(-1.4,-7.2);ctx.moveTo(4.4,-8.4);ctx.lineTo(1.4,-7.2);ctx.stroke();
   ctx.fillStyle=OL;circ(-2.4,-5.9,0.9);ctx.fill();circ(2.4,-5.9,0.9);ctx.fill();
   ctx.beginPath();ctx.arc(0,-2.6,1.5,Math.PI*1.1,Math.PI*1.9);ctx.stroke();}
 }else if(e.k==='snail'){
  if(e.st==='shell'){ctx.rotate(e.vx?G.t*0.3*Math.sign(e.vx):0);circ(0,-6,6.2);if(!e.vx)ctx.translate(0,0);fs('#ff9a4d',OL,1.1);ctx.strokeStyle='#c0602a';ctx.lineWidth=1;ctx.beginPath();for(let a=0;a<12;a+=0.3){const r=a*0.45;ctx.lineTo(Math.cos(a)*r,-6+Math.sin(a)*r);}ctx.stroke();}
  else{ctx.scale(-e.dir,1);rr(-8,-4.5,15,4.5,2.2);fs('#a6e28a',OL,1);ctx.strokeStyle=OL;ctx.lineWidth=0.9;ctx.beginPath();ctx.moveTo(-6,-4);ctx.lineTo(-7.5,-9);ctx.moveTo(-4.5,-4);ctx.lineTo(-4.5,-9.5);ctx.stroke();ctx.fillStyle=OL;circ(-7.5,-9.3,1.1);ctx.fill();circ(-4.5,-9.8,1.1);ctx.fill();
   circ(2,-8.5,6);fs('#ff9a4d',OL,1.1);ctx.strokeStyle='#c0602a';ctx.lineWidth=1;ctx.beginPath();for(let a=0;a<12;a+=0.3){const r=a*0.45;ctx.lineTo(2+Math.cos(a)*r,-8.5+Math.sin(a)*r);}ctx.stroke();}
 }else if(e.k==='frog'){
  const air=!e.onG;ctx.scale(-e.dir,1);
  ctx.beginPath();ctx.ellipse(0,-5.5-(air?1:0),7,air?6.4:5.4,0,0,Math.PI*2);fs('#6fd46b',OL,1.1);
  ctx.beginPath();ctx.ellipse(0,-3.5,4,2.4,0,0,Math.PI*2);fs('#e9ffd9');
  for(const s of [-3,3]){circ(s,-10.5,2.6);fs('#fff',OL,0.9);ctx.fillStyle=OL;circ(s-0.6,-10.6,1);ctx.fill();}
  if(air){ctx.strokeStyle=OL;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-5,-1);ctx.lineTo(-7,2);ctx.moveTo(5,-1);ctx.lineTo(7,2);ctx.stroke();}
 }else if(e.k==='bat'){
  const f=Math.sin(e.t*0.4)*4;ctx.fillStyle='#7c62c9';ctx.strokeStyle=OL;ctx.lineWidth=0.9;
  for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*3,-6);ctx.lineTo(s*11,-8-f);ctx.lineTo(s*8,-3);ctx.lineTo(s*5,-4);ctx.closePath();ctx.fill();ctx.stroke();}
  circ(0,-5,5);fs('#8f75dd',OL,1);ctx.fillStyle='#ffe36b';circ(-1.8,-5.6,1.2);ctx.fill();circ(1.8,-5.6,1.2);ctx.fill();
 }else if(e.k==='boss'){
  if(e.inv>0&&Math.floor(e.inv/4)%2)ctx.globalAlpha=0.45;
  ctx.scale(e.dir<0?1:-1,1);
  for(const s of[-7,7]){ctx.beginPath();ctx.moveTo(s-3,-28);ctx.lineTo(s,-37);ctx.lineTo(s+3,-28);ctx.closePath();fs('#ffe08a',OL,1.1);}
  rr(-6,-4,5,4,1.5);fs('#c9403a',OL,1);rr(1,-4,5,4,1.5);fs('#c9403a',OL,1);
  rr(-13,-31,26,28,11);fs('#ee5a4f',OL,1.3);
  rr(-12,-11,24,7,2.5);fs('#ffd24d',OL,1);ctx.fillStyle=OL;for(let i=-9;i<12;i+=5)ctx.fillRect(i,-11,1.6,7);
  ctx.strokeStyle=OL;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-9,-24);ctx.lineTo(-3,-22);ctx.moveTo(9,-24);ctx.lineTo(3,-22);ctx.stroke();
  for(const s of[-5,5]){circ(s,-19.5,2.6);fs('#fff',OL,0.9);ctx.fillStyle=OL;circ(s-0.8,-19.3,1.2);ctx.fill();}
  rr(-6,-15,12,3.6,1.6);fs('#7a2a26',OL,0.9);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-5,-15);ctx.lineTo(-3.6,-12.6);ctx.lineTo(-2.2,-15);ctx.moveTo(5,-15);ctx.lineTo(3.6,-12.6);ctx.lineTo(2.2,-15);ctx.fill();
 }
 ctx.restore();
}
function drawItem(it){
 const x=it.x+7,y=it.y+14;ctx.save();ctx.translate(x,y);ctx.lineJoin='round';
 if(it.k==='onigiri'){ctx.beginPath();ctx.moveTo(0,-13.5);ctx.quadraticCurveTo(8.5,-3,7,-0.5);ctx.lineTo(-7,-0.5);ctx.quadraticCurveTo(-8.5,-3,0,-13.5);fs('#fff',OL,1.1);rr(-3.5,-5.5,7,5,1);fs('#2f3b2f');ctx.fillStyle=OL;circ(-1.6,-8.5,0.7);ctx.fill();circ(1.6,-8.5,0.7);ctx.fill();}
 else if(it.k==='uchiwa'){ctx.strokeStyle='#8a5a3a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(0,0);ctx.stroke();circ(0,-9,6.2);fs('#ff5a4f',OL,1.1);ctx.fillStyle='#ffd24d';ctx.beginPath();ctx.moveTo(0,-14);ctx.quadraticCurveTo(4,-9,0,-5.5);ctx.quadraticCurveTo(-4,-9,0,-14);ctx.fill();}
 else if(it.k==='star'){const g=ctx.createLinearGradient(-6,-13,6,-1);['#ff6b6b','#ffd24d','#6fd46b','#5aa8ff','#b67bff'].forEach((c,i)=>g.addColorStop(i/4,c));circ(0,-7,6.3);fs(g,OL,1.1);ctx.fillStyle='#fff';circ(-2,-9,1.6);ctx.fill();ctx.fillStyle=OL;circ(-1.8,-6.5,0.8);ctx.fill();circ(1.8,-6.5,0.8);ctx.fill();}
 else if(it.k==='1up'){rr(-5.5,-12,11,12,2.5);fs('#5cc96b',OL,1.1);ctx.strokeStyle='#ffd24d';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-5,-12);ctx.lineTo(0,-15);ctx.lineTo(5,-12);ctx.stroke();text('1UP',0,-5.5,5.5,'#fff');}
 ctx.restore();
}
function drawWorld(){
 const L=G.L,P=G.P,cam=Math.round(G.cam*SC*dpr)/(SC*dpr);
 drawBG(L,cam);
 ctx.save();ctx.translate(-cam,OY);
 // pole & torii & checkpoint (behind)
 if(L.pole){const px=L.pole.tx*T+8;ctx.fillStyle='#e9e2d0';ctx.fillRect(px-1.2,L.pole.top,2.4,L.pole.base-L.pole.top);ctx.strokeStyle=OL;ctx.lineWidth=0.8;ctx.strokeRect(px-1.2,L.pole.top,2.4,L.pole.base-L.pole.top);circ(px,L.pole.top-2,3);fs('#ffd24d',OL,1);
  rr(px-13,L.pole.fy,12,22,1.5);fs('#fff',OL,1);ctx.fillStyle='#ff5a4f';ctx.fillRect(px-13,L.pole.fy+18,12,3);text('ゴ',px-7,L.pole.fy+6,7,'#ff5a4f');text('ル',px-7,L.pole.fy+13,7,'#ff5a4f');}
 if(L.torii){const tx=L.torii.tx*T+8,b=groundTop(L,L.torii.tx);ctx.fillStyle='#ef4b3c';ctx.strokeStyle=OL;ctx.lineWidth=1.1;
  rr(tx-19,b-46,4.5,46,1);ctx.fill();ctx.stroke();rr(tx+14.5,b-46,4.5,46,1);ctx.fill();ctx.stroke();rr(tx-24,b-40,48,4,1);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(tx-30,b-52);ctx.quadraticCurveTo(tx,b-46,tx+30,b-52);ctx.lineTo(tx+28,b-46);ctx.quadraticCurveTo(tx,b-42,tx-28,b-46);ctx.closePath();ctx.fillStyle='#2b211c';ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(30,20,20,.25)';ctx.fillRect(tx-14,b-36,29,36);}
 if(L.cp){const cx=L.cp.tx*T+8,b=groundTop(L,L.cp.tx);ctx.fillStyle='#8a5a3a';ctx.fillRect(cx-0.8,b-30,1.6,30);rr(cx+0.8,b-29,9,15,1);fs(L.cpOn?'#ff5a4f':'#d9d2c5',OL,0.9);if(L.cpOn)text('中',cx+5.3,b-21.5,6,'#fff');}
 if(L.warp&&!L.warpUsed&&G.st==='play'){const wx=L.warp.tx*T+16,wy=L.warp.ty*T-14+Math.sin(G.t*0.12)*2;text('▼',wx,wy,9,'#ffd24d',OL);}
 // emerging items + player in pipe behind tiles
 for(const it of L.items)if(it.em>0)drawItem(it);
 if(G.st==='pipe'||G.st==='pipeup')drawPlayer(P);
 drawTiles(L,cam);
 for(const pl of L.plats){rr(pl.x,pl.y,pl.w,pl.h,3);fs(L.type==='castle'?'#c9c3d6':'#f0d3a6',OL,1.2);ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(pl.x+4,pl.y+2,pl.w-8,1.5);}
 for(const it of L.items)if(!(it.em>0))drawItem(it);
 for(const e of L.ents)if(e.act||Math.abs(e.x-cam)<VW+40)drawEnemy(e);
 for(const bar of L.bars){circ(bar.cx,bar.cy,2);fs('#555');for(let i=1;i<bar.n;i++){const bx=bar.cx+Math.cos(bar.a)*i*7,by=bar.cy+Math.sin(bar.a)*i*7;circ(bx,by,3.4);fs(i%2?'#ffb13d':'#ff6a3d',OL,0.8);}}
 for(const b of L.balls){circ(b.x+3,b.y+3,3.4);fs(G.t%4<2?'#ffd24d':'#ff7a3d',OL,0.8);}
 for(const f of L.efb){circ(f.x+4,f.y+4,4);fs(G.t%4<2?'#ff5a4f':'#ffb13d',OL,0.9);}
 if(G.st!=='pipe'&&G.st!=='pipeup')drawPlayer(P);
 for(const f of L.fx){
  if(f.k==='cp'){const yy=f.y-Math.sin(f.t/26*Math.PI)*28;ctx.beginPath();ctx.ellipse(f.x,yy,Math.abs(Math.cos(f.t*0.5))*4+1,6,0,0,Math.PI*2);fs('#ffd23f','#b9800f',1);}
  else if(f.k==='deb'){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.t*0.3);rr(-3,-3,6,6,1.5);fs(pal(L).brick,OL,0.9);ctx.restore();}
  else if(f.k==='puff'){circ(f.x+3,f.y+3,2+f.t*0.3);ctx.fillStyle='rgba(255,255,255,'+(1-f.t/26)+')';ctx.fill();}
 }
 for(const p of L.pops)text(p.txt,p.x+6,p.y,7,'#fff',OL);
 if(L.arena&&L.arenaOn){const b=L.ents.find(e=>e.k==='boss');if(b&&!b.dead){for(let i=0;i<(b.maxhp||3);i++){const hx=L.arena.x0*T+(G.cam-L.arena.x0*T)+VW/2-((b.maxhp||3)-1)*8+i*16;text(i<Math.ceil(b.hp-0.01)?'♥':'♡',hx,58,12,'#ff5a4f',OL);}}}
 ctx.restore();
 if(L.type==='cave'||L.type==='castle'){ctx.fillStyle=pal(L).dirt;ctx.fillRect(0,0,VW,OY+0.5);}
 drawHUD();
}
function drawHUD(){
 rr(4,4,VW-34,20,8);fs('rgba(255,250,240,.88)',OL,1.2);
 ctx.save();ctx.beginPath();ctx.rect(6,5,18,18);ctx.clip();ctx.translate(15,30);ctx.scale(0.95,0.95);drawChar(save.chara,0,0,1,1,{form:0,ph:0});ctx.restore();
 text('×'+G.lives,26,14,9,OL,null,'left');
 ctx.beginPath();ctx.ellipse(62,14,3.5,5,0,0,Math.PI*2);fs('#ffd23f','#b9800f',1);
 text('×'+save.koban,68,14,9,OL,null,'left');
 text(G.L&&G.L.bonus?'ひみつのへや':(G.world+'-'+G.stage),Math.max(150,VW-80),14,9,OL,null,'center');
 text(String(G.score).padStart(6,'0'),104,14,8,'#8a6b55',null,'left');
 rr(VW-26,4,22,20,7);fs('rgba(255,250,240,.88)',OL,1.2);ctx.fillStyle=OL;ctx.fillRect(VW-18.5,9,2.4,10);ctx.fillRect(VW-13.5,9,2.4,10);
}
function drawSamHead(){ctx.save();ctx.scale(0.75,0.75);ctx.translate(0,4);drawSam(0,0,1,1,{form:0,air:false,ph:0});ctx.restore();}
function panel(x,y,w,h){rr(x,y,w,h,10);fs('rgba(255,250,240,.95)',OL,1.6);}
function drawIntro(){
 const p=pal(G.L);ctx.fillStyle=p.sky[1];ctx.fillRect(0,0,VW,VH);
 const n=WORLDS[G.world-1].name;
 text('ワールド '+G.world+'-'+G.stage,VW/2,VH*0.36,18,'#fff',OL);
 text(STAGE_NAMES[G.stage-1]+'  ('+n+')',VW/2,VH*0.36+26,10,OL);
 drawChar(save.chara,VW/2-14,VH*0.36+76,1,1.6,{form:G.form,ph:0});text('× '+G.lives,VW/2+18,VH*0.36+60,14,OL);
}
function nodePos(i){const xs=[0.15,0.38,0.62,0.85],ys=[0.66,0.5,0.66,0.46];return [VW*xs[i],OY+20+(224-20)*ys[i]];}
function drawMap(){
 const w=G.mapW,p=WORLDS[w-1];drawBG({type:'ground',world:w},G.t*0.3);
 panel(12,30,VW-24,34);text('ワールド'+w+'  '+p.name,VW/2,47,13,OL);
 ctx.setLineDash([4,4]);ctx.strokeStyle=OL;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<4;i++){const q=nodePos(i);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);}ctx.stroke();ctx.setLineDash([]);
 for(let i=0;i<4;i++){const [nx,ny]=nodePos(i),s=i+1,un=unlocked(w,s),cl=save.cleared[w+'-'+s];
  if(s===4){ctx.fillStyle=un?'#ef4b3c':'#b9b2a8';rr(nx-14,ny-18,28,18,2);ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=1.2;ctx.stroke();ctx.beginPath();ctx.moveTo(nx-18,ny-18);ctx.lineTo(nx,ny-30);ctx.lineTo(nx+18,ny-18);ctx.closePath();fs('#2b211c',OL,1.2);ctx.beginPath();ctx.moveTo(nx-12,ny-30);ctx.lineTo(nx,ny-40);ctx.lineTo(nx+12,ny-30);ctx.closePath();fs('#2b211c',OL,1.2);rr(nx-4,ny-10,8,10,3);fs('#3b2a22');}
  else{circ(nx,ny,11);fs(un?(cl?'#ffd24d':'#fff'):'#cfc8bd',OL,1.6);text(un?String(s):'×',nx,ny+0.5,11,OL);}
  if(cl)text('★',nx+11,ny-14,10,'#ffd24d',OL);
 }
 const [sx,sy]=nodePos(G.mapS-1);drawChar(save.chara,sx,sy-(G.mapS===4?40:12)-Math.abs(Math.sin(G.t*0.1))*4,1,1.5,{form:0,ph:0});
 if(G.mapW>1)text('◀',14,OY+130,14,'#fff',OL);
 if(G.mapW<4&&unlocked(G.mapW+1,1))text('▶',VW-14,OY+130,14,'#fff',OL);
 const un=unlocked(w,G.mapS);
 panel(VW/2-80,VH-40,160,30);text(un?(STAGE_NAMES[G.mapS-1]+' にいく！'):'まだ いけないよ',VW/2,VH-25,11,un?'#ef4b3c':'#8a7a6a');
 text('のこり×'+G.lives,VW/2-30,80,10,OL,'#fff');ctx.beginPath();ctx.ellipse(VW/2+12,80,3.5,5,0,0,Math.PI*2);fs('#ffd23f','#b9800f',1);text(String(save.koban),VW/2+18,80,10,OL,'#fff','left');
 if(save.boost){const nm={onigiri:'おにぎり',uchiwa:'うちわ',star:'にじだま'}[save.boost];text('つぎは '+nm+' つき！',VW/2,95,8,'#ef4b3c','#fff');}
 rr(6,98,44,24,7);fs('#ffe39a',OL,1.2);ctx.beginPath();ctx.ellipse(15,110,3.5,5,0,0,Math.PI*2);fs('#ffd23f','#b9800f',1);text('おみせ',33,110,7.5,OL);
 rr(6,70,44,24,7);fs('rgba(255,250,240,.92)',OL,1.2);ctx.save();ctx.beginPath();rr(7,71,18,22,6);ctx.clip();drawChar(save.chara,16,99,1,1,{form:0,ph:0});ctx.restore();text('キャラ',37,82,7,OL);
 rr(VW-30,72,24,20,7);fs('rgba(255,250,240,.9)',OL,1.2);text(save.snd?'♪':'×',VW-18,82,11,OL);
}
function miniBlock(x,y,q){rr(x+0.6,y+0.6,T-1.2,T-1.2,3.5);fs(q?'#ffcf3f':'#f29b62',OL,1.2);if(q)text('?',x+8,y+9,11,'#fff',OL);else{ctx.strokeStyle='rgba(74,59,54,.45)';ctx.lineWidth=0.9;ctx.beginPath();ctx.moveTo(x+2,y+8);ctx.lineTo(x+14,y+8);ctx.moveTo(x+8,y+2);ctx.lineTo(x+8,y+8);ctx.stroke();}}
function groundStrip(gy){const p=WORLDS[0];ctx.fillStyle=p.dirt;ctx.fillRect(0,gy,VW,VH-gy);ctx.fillStyle=p.dirt2;for(let i=0;i<VW/9;i++){circ((i*9+hash(i,1)*6)%VW,gy+8+hash(i,2)*(VH-gy-10),1.3);ctx.fill();}ctx.fillStyle=p.grass;ctx.fillRect(0,gy,VW,4);for(let x=0;x<VW+6;x+=5.3){circ(x,gy+4,2.7);ctx.fill();}ctx.strokeStyle=OL;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,gy+0.6);ctx.lineTo(VW,gy+0.6);ctx.stroke();}
function titleBtns(){const bw=Math.min(156,VW-44),bx=VW/2-bw/2,by=Math.max(126,VH*0.13+90);return [0,1,2].map(i=>({x:bx,y:by+i*33,w:bw,h:27}));}
function drawTitle(){
 drawBG({type:'ground',world:1},G.t*0.4);
 const gy=VH-24;groundStrip(gy);
 // floating blocks
 // logo sign
 const lw=Math.min(190,VW-24),lx=VW/2-lw/2,ly=Math.max(42,VH*0.13);
 ctx.fillStyle='#8a5a3a';ctx.fillRect(lx+18,ly+60,5,30);ctx.fillRect(lx+lw-23,ly+60,5,30);
 rr(lx,ly,lw,66,14);fs('#fff3dc',OL,2);rr(lx+5,ly+5,lw-10,56,10);fs(null,'#f2c48a',1.2);
 text('おすべり',VW/2,ly+21,23,'#fff',OL);text('ジャンプ',VW/2,ly+46,23,'#ffcf3f',OL);
 // ribbon
 rr(VW/2-58,ly+60,116,15,7);fs('#ff6f7d',OL,1.3);text('おすべり侍と なかまたち',VW/2,ly+67.5,7.5,'#fff');
 // chosen char hopping on sign
 const hop=Math.max(0,Math.sin(G.t*0.09))*12;drawChar(save.chara,lx+lw-22,ly-hop,-1,1.25,{form:0,ph:0,air:hop>1});
 // menu
 const bs=titleBtns(),lab=['はじめる','キャラをえらぶ','おと '+(save.snd?'ON':'OFF')],col=['#ff6f7d','#4f8ff0','#fff6e3'];
 bs.forEach((b,i)=>{const on=(G.tsel||0)===i,dy=on?0:0;rr(b.x,b.y+3,b.w,b.h,10);ctx.fillStyle=OL;ctx.fill();rr(b.x,b.y+dy,b.w,b.h,10);fs(col[i],OL,1.6);
  text(lab[i],b.x+b.w/2,b.y+b.h/2+dy,11.5,i<2?'#fff':OL,i<2?'rgba(74,59,54,.55)':null);
  if(on){const ax=b.x-8+Math.sin(G.t*0.15)*2;ctx.beginPath();ctx.moveTo(ax,b.y+b.h/2);ctx.lineTo(ax-7,b.y+b.h/2-5);ctx.lineTo(ax-7,b.y+b.h/2+5);ctx.closePath();fs('#ffcf3f',OL,1.1);}
  if(i===1){ctx.save();ctx.beginPath();rr(b.x+4,b.y+3,20,22,7);ctx.clip();drawChar(save.chara,b.x+14,b.y+32,1,1,{form:0,ph:0});ctx.restore();}});
 // parade
 const span=VW+CHARS.length*30+40;
 CHARS.forEach((c,i)=>{const px=((G.t*0.8-i*30)%span+span)%span-30;const j=Math.max(0,Math.sin(G.t*0.07+i*1.3))*10;
  drawChar(c.id,px,gy-j,1,1,{form:0,ph:G.t*0.3+i,air:j>1});});
 text('版 '+BUILD,VW/2,VH-6,6,'rgba(74,59,54,.6)');
}
function shopLayout(){const cw=(VW-28)/2,top=68,bh=64,ch=Math.max(56,Math.min(84,(VH-top-bh-14)/2));return {cw,ch,top,by:top+ch*2+12};}
function coinIcon(x,y,s){ctx.beginPath();ctx.ellipse(x,y,3.5*s,5*s,0,0,Math.PI*2);fs('#ffd23f','#b9800f',1);}
function drawShop(){
 drawBG({type:'ground',world:2},G.t*0.2);ctx.fillStyle='rgba(255,246,227,.55)';ctx.fillRect(0,0,VW,VH);
 panel(10,8,VW-20,28);text('おみせ',VW/2-10,22,12,OL);rr(14,12,34,20,7);fs('#fff',OL,1.2);text('もどる',31,22,7.5,OL);
 coinIcon(VW-54,22,1);text(String(save.koban),VW-48,22,10,OL,null,'left');
 const tw=(VW-20)/SHOP.length;SHOP.forEach((t,i)=>{rr(10+i*tw+2,40,tw-4,22,8);fs(i===G.stab?'#ff6f7d':'#fff6e3',OL,1.3);text(t.tab,10+i*tw+tw/2,51,9.5,i===G.stab?'#fff':OL);});
 const Lo=shopLayout(),items=SHOP[G.stab].items;
 items.forEach((it,i)=>{const cx=10+(i%2)*(Lo.cw+8),cy=Lo.top+Math.floor(i/2)*(Lo.ch+6),sel=i===G.ssel,st=shopState(it);
  rr(cx,cy,Lo.cw,Lo.ch,10);fs(sel?'#ffe39a':'#fffaf0',OL,sel?2.2:1.3);
  const ix=cx+Lo.cw/2,iy=cy+Lo.ch*0.52;
  if(it.k==='boost'||it.k==='life'){ctx.save();ctx.translate(ix,iy);ctx.scale(1.6,1.6);drawItem({k:it.k==='life'?'1up':it.id,x:-7,y:-10});ctx.restore();}
  else if(it.k==='acc'){ctx.save();ctx.beginPath();rr(cx+2,cy+17,Lo.cw-4,Lo.ch-32,4);ctx.clip();drawChar(save.chara,ix,cy+Lo.ch-17,1,1.3,{form:0,ph:0,acc:it.id});ctx.restore();}
  else{const c=CHARS.find(c=>c.id===it.cid);ctx.save();ctx.beginPath();rr(cx+2,cy+17,Lo.cw-4,Lo.ch-32,4);ctx.clip();drawChar(c.id,ix,cy+Lo.ch-17,1,1.3,{form:0,ph:0,acc:null});ctx.restore();}
  text(it.name,ix,cy+10,8.5,OL);
  const owned=st!=='buy'&&!(it.k==='boost'&&st==='ほかのを もってる')&&!(it.k==='life');
  if(owned&&it.k!=='life'){text(st==='はずす'||st==='つかってる'?'そうびちゅう':st==='もってる'?'もってる':'もってる',ix,cy+Lo.ch-8,7.5,'#3a9c50');}
  else{coinIcon(ix-14,cy+Lo.ch-8,0.75);text(String(it.price),ix-9,cy+Lo.ch-8,8.5,save.koban>=it.price?OL:'#c9403a',null,'left');}
 });
 // bottom bar
 const it=items[G.ssel];if(!it)return;const st=shopState(it);const desc=it.k==='chara'?CHARS.find(c=>c.id===it.cid).desc:it.desc;
 panel(10,Lo.by,VW-20,60);if(G.toast)text(G.toast.txt,VW/2,Lo.by+13,9,'#ef4b3c');else text(desc,VW/2,Lo.by+13,7.5,OL);
 const lab=st==='buy'?('かう！'):st;const ok=st==='buy'?save.koban>=it.price:(st==='つける'||st==='はずす'||st==='このキャラにする');
 const bw=Math.min(140,VW-50);rr(VW/2-bw/2,Lo.by+27,bw,26,10);ctx.fillStyle=OL;ctx.fill();rr(VW/2-bw/2,Lo.by+25,bw,26,10);fs(ok?'#ff6f7d':'#d9d2c5',OL,1.5);
 if(st==='buy'){coinIcon(VW/2-30,Lo.by+38,0.8);text(lab+' '+it.price,VW/2-24,Lo.by+38,11,'#fff','rgba(74,59,54,.5)','left');}else text(lab,VW/2,Lo.by+38,11,ok?'#fff':'#8a7a6a',ok?'rgba(74,59,54,.5)':null);
}
function charaLayout(){const cw=Math.min(40,(VW-16)/CHARS.length),tx0=VW/2-cw*CHARS.length/2;const sy=Math.max(160,VH*0.5);return {cw,tx0,ty:42,sy,ny:sy+12,by:Math.min(VH-34,sy+86)};}
function stars(n,x,y){let s='';for(let i=0;i<3;i++)s+=i<n?'★':'☆';text(s,x,y,10,'#ffb800',null,'left');}
function drawChara(){
 drawBG({type:'ground',world:2},G.t*0.3);
 const Lo=charaLayout(),c=CHARS[G.csel];
 panel(10,8,VW-20,28);text('キャラを えらぶ',VW/2,22,12,OL);
 rr(14,12,34,20,7);fs('#fff',OL,1.2);text('もどる',31,22,7.5,OL);
 CHARS.forEach((ch,i)=>{const x=Lo.tx0+i*Lo.cw;rr(x+2,Lo.ty,Lo.cw-4,36,8);fs(i===G.csel?'#ffe39a':'rgba(255,250,240,.9)',OL,i===G.csel?2:1.2);
  ctx.save();ctx.beginPath();rr(x+3,Lo.ty+1,Lo.cw-6,34,7);ctx.clip();if(hasChara(ch))drawChar(ch.id,x+Lo.cw/2,Lo.ty+33,1,1.05,{form:0,ph:0});else text('?',x+Lo.cw/2,Lo.ty+18,16,'#cfc8bd',OL);ctx.restore();
  if(save.chara===ch.id)text('✓',x+Lo.cw-6,Lo.ty+5,8,'#ef4b3c','#fff');});
 // stage
 G.cj=(G.cj||0)+1;const ph=G.cj%100,jy=ph<30?Math.sin(ph/30*Math.PI)*22:0;
 ctx.fillStyle='rgba(74,59,54,.18)';ctx.beginPath();ctx.ellipse(VW/2,Lo.sy,30-jy*0.4,5,0,0,Math.PI*2);ctx.fill();
 if(hasChara(c))drawChar(c.id,VW/2,Lo.sy-jy,1,2.2,{form:0,ph:ph<30?0:G.t*0.2,air:jy>1});else{ctx.globalAlpha=0.25;drawChar(c.id,VW/2,Lo.sy,1,2.2,{form:0,ph:0,acc:null});ctx.globalAlpha=1;text('?',VW/2,Lo.sy-30,30,'#fff',OL);}
 text('◀',20,Lo.sy-30,20,'#fff',OL);text('▶',VW-20,Lo.sy-30,20,'#fff',OL);
 // info
 const iw=Math.min(190,VW-20),ix=VW/2-iw/2;panel(ix,Lo.ny,iw,66);
 text(hasChara(c)?c.name:'ひみつのキャラ',VW/2,Lo.ny+13,14,'#ef4b3c');text(hasChara(c)?c.desc:('おみせで 小判'+c.lock+'まいで かえるよ'),VW/2,Lo.ny+30,8,OL);
 text('はやさ',ix+20,Lo.ny+47,8,OL,null,'left');stars(c.spd>1.1?3:c.spd<0.95?1:2,ix+50,Lo.ny+47);
 text('ジャンプ',ix+iw/2+6,Lo.ny+47,8,OL,null,'left');stars(c.jmp>1.05||c.flo?3:c.jmp<0.99?1:2,ix+iw/2+42,Lo.ny+47);
 text('「'+c.line+'」',VW/2,Lo.ny+60,7.5,'#8a6b55');
 const bw=Math.min(150,VW-40);rr(VW/2-bw/2,Lo.by+3,bw,27,10);ctx.fillStyle=OL;ctx.fill();rr(VW/2-bw/2,Lo.by,bw,27,10);fs(hasChara(c)?'#ff6f7d':'#ffcf3f',OL,1.6);text(!hasChara(c)?'おみせへ いく':save.chara===c.id?'このキャラで いく！':'これにする！',VW/2,Lo.by+13.5,11.5,'#fff','rgba(74,59,54,.55)');
}
function overlay(a){ctx.fillStyle='rgba(43,33,28,'+a+')';ctx.fillRect(0,0,VW,VH);}
function draw(){
 ctx.setTransform(SC*dpr,0,0,SC*dpr,0,0);
 switch(G.st){
  case 'title':drawTitle();break;
  case 'chara':drawChara();break;
  case 'shop':drawShop();break;
  case 'map':drawMap();break;
  case 'intro':drawIntro();break;
  case 'ending':drawBG({type:'ground',world:4},G.t*0.5);for(let i=0;i<30;i++){const x=hash(i,1)*VW,y=(hash(i,2)*VH+G.t*(0.6+hash(i,3)))%VH;ctx.fillStyle=['#ff5a4f','#ffd24d','#5aa8ff','#6fd46b','#b67bff'][i%5];ctx.fillRect(x,y,3,5);}
   panel(16,VH*0.22,VW-32,90);text('ぜんぶ クリア！',VW/2,VH*0.22+26,18,'#ef4b3c');text('おにを たいじしたぞ',VW/2,VH*0.22+52,11,OL);text('スコア '+G.score,VW/2,VH*0.22+72,10,'#8a6b55');
   drawChar(save.chara,VW/2,VH*0.72,1,3,{form:2,ph:0});text('「'+CH().end+'」',VW/2,VH*0.72+16,11,OL,'#fff');break;
  default:drawWorld();
   if(G.st==='goal'&&G.goal.ph===3){panel(VW/2-80,OY+70,160,46);text('ステージクリア！',VW/2,OY+93,15,'#ef4b3c');}
   if(G.st==='wclear'){panel(VW/2-90,OY+60,180,56);text('ワールド'+G.world+' クリア！',VW/2,OY+80,15,'#ef4b3c');text('おにを やっつけた！',VW/2,OY+101,10,OL);}
   if(G.st==='over'){overlay(0.55);text('ゲームオーバー',VW/2,VH*0.42,20,'#fff',OL);if(G.dt>90)text('ジャンプでマップへ',VW/2,VH*0.42+30,11,'#fff',OL);}
   if(G.paused){overlay(0.5);panel(VW/2-70,VH/2-62,140,124);
    PB.forEach(b=>{rr(VW/2-56,VH/2+b.dy,112,26,8);fs(b.c,OL,1.3);text(b.t(),VW/2,VH/2+b.dy+13,11,OL);});}
 }
}
const PB=[{dy:-50,c:'#ffe39a',t:()=>'つづける',f:()=>{G.paused=false;}},{dy:-16,c:'#fff',t:()=>'マップにもどる',f:()=>{G.paused=false;G.form=G.form;goMap(G.world,G.stage);}},{dy:18,c:'#fff',t:()=>'おと '+(save.snd?'ON':'OFF'),f:()=>{setSnd(save.snd?0:1);}}];

// ===== taps on canvas =====
cv.addEventListener('pointerdown',e=>{
 audioInit();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/SC,y=(e.clientY-r.top)/SC;
 if(G.st==='title'){const bs=titleBtns();for(let i=0;i<3;i++){const b=bs[i];if(x>b.x-6&&x<b.x+b.w+6&&y>b.y-3&&y<b.y+b.h+5){G.tsel=i;titleGo(i);return;}}return;}
 if(G.st==='shop'){
  if(x<52&&y<36){G.st=G.sback;sfx('sel');return;}
  if(y>40&&y<62){const tw=(VW-20)/SHOP.length,i=Math.floor((x-10)/tw);if(i>=0&&i<SHOP.length&&i!==G.stab){G.stab=i;G.ssel=0;sfx('sel');}return;}
  const Lo=shopLayout(),items=SHOP[G.stab].items;
  for(let i=0;i<items.length;i++){const cx=10+(i%2)*(Lo.cw+8),cy=Lo.top+Math.floor(i/2)*(Lo.ch+6);if(x>cx&&x<cx+Lo.cw&&y>cy&&y<cy+Lo.ch){if(G.ssel===i)shopAct();else{G.ssel=i;sfx('sel');}return;}}
  if(y>Lo.by+20&&y<Lo.by+58)shopAct();
  return;}
 if(G.st==='chara'){const Lo=charaLayout();
  if(x<52&&y<36){G.st=G.cback;sfx('sel');return;}
  if(y>Lo.ty&&y<Lo.ty+36){const i=Math.floor((x-Lo.tx0)/Lo.cw);if(i>=0&&i<CHARS.length){G.csel=i;G.cj=0;sfx('sel');}return;}
  const bw=Math.min(150,VW-40);if(y>Lo.by-4&&y<Lo.by+32&&Math.abs(x-VW/2)<bw/2+6){pickChara();return;}
  if(y>Lo.ty+36&&y<Lo.ny){if(x<VW*0.33){G.csel=(G.csel+CHARS.length-1)%CHARS.length;G.cj=0;sfx('sel');}else if(x>VW*0.67){G.csel=(G.csel+1)%CHARS.length;G.cj=0;sfx('sel');}else G.cj=0;}
  return;}
 if(G.st==='map'){
  if(x>VW-34&&y>68&&y<96){setSnd(save.snd?0:1);return;}
  if(x<54&&y>66&&y<97){openChara('map');return;}
  if(x<54&&y>=97&&y<126){openShop(0,'map');return;}
  if(x<30&&G.mapW>1){G.mapW--;G.mapS=1;sfx('sel');return;}
  if(x>VW-30&&G.mapW<4&&unlocked(G.mapW+1,1)){G.mapW++;G.mapS=1;sfx('sel');return;}
  for(let i=0;i<4;i++){const [nx,ny]=nodePos(i);if(Math.hypot(x-nx,y-ny+(i===3?16:0))<22){if(G.mapS===i+1)enterStage(G.mapW,i+1);else if(unlocked(G.mapW,i+1)){G.mapS=i+1;sfx('sel');}return;}}
  if(y>VH-44)enterStage(G.mapW,G.mapS);return;
 }
 if(G.paused){for(const b of PB){if(x>VW/2-56&&x<VW/2+56&&y>VH/2+b.dy&&y<VH/2+b.dy+26){sfx('sel');b.f();return;}}return;}
 if(G.st==='play'&&x>VW-30&&y<28){togglePause();return;}
 if(G.st==='over'||G.st==='ending'||G.st==='intro')latch.a=1;
});

// ===== loop =====
let last=performance.now(),acc=0;
function frame(now){
 acc+=Math.max(0,Math.min(100,now-last));last=now;let n=0;
 while(acc>=1000/60&&n<4){step();acc-=1000/60;n++;}
 try{draw();}catch(err){console.error(err);}
 requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.st==='play')G.paused=true;});
playBgm('map');window.__G=G;window.__app={store,G,save:()=>save,start:startLevel,inp,latch,step,titleBtns,sc:()=>SC};window.__start=startLevel;window.__save=save;window.__inp=inp;window.__latch=latch;window.__step=step;
requestAnimationFrame(frame);
}
