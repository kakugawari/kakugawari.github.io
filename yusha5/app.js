/* ==== 00_core.js ==== */
/* ちいさなゆうしゃ５ — 4 の 作りを 土台に した だい5だん (てんしょく・はいごう・しかけ・メダル・ミニゲーム・むらの ふっかつ) */
const $=s=>document.querySelector(s);
const cv=$('#cv'),c=cv.getContext('2d');
const VW=352,TS=32;
const BOT=window.__BOT||null;
function resize(){const r=cv.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1);if(r.width<1||r.height<1)return;
 cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);}
addEventListener('resize',resize);
let RNG=Math.random;
let OPT={se:1,bgm:1,spd:1};
const rnd=(a,b)=>a+Math.floor(RNG()*(b-a+1));
const wait=ms=>BOT?Promise.resolve():new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pickOne=a=>a[Math.floor(RNG()*a.length)];

/* ---------- サウンド ---------- */
let AC=null,MASTER=null;
function ac(){if(BOT)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();MASTER=AC.createGain();MASTER.gain.value=1;MASTER.connect(AC.destination)}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='square',v=.08,at=0,dest){const a=ac();if(!a||!f)return;if(OPT&&!OPT.se&&!dest)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||MASTER);o.start(t);o.stop(t+d+.02)}
function seq(notes,step=.1,type='square',v=.07){notes.forEach((n,i)=>{if(n)tone(n,step*1.6,type,v,i*step)})}
const SE={
 cur:()=>tone(880,.05,'square',.04),
 hit:()=>{tone(220,.08,'sawtooth',.1);tone(110,.12,'square',.08,.04)},
 crit:()=>seq([880,1320,1760,660],.05,'sawtooth',.08),
 hurt:()=>{tone(90,.2,'sawtooth',.12);tone(60,.25,'square',.08,.05)},
 enc:()=>seq([523,494,523,494,523,659,784],.06),
 win:()=>seq([523,659,784,1047,0,784,1047],.11,'square',.07),
 lv:()=>seq([392,523,659,784,659,784,1047],.12,'triangle',.12),
 spell:()=>seq([1200,1500,1800,2100,2400],.04,'triangle',.08),
 heal:()=>seq([784,988,1175,1568],.08,'triangle',.1),
 fire:()=>{for(let i=0;i<6;i++)tone(300-i*30,.1,'sawtooth',.06,i*.04)},
 ice:()=>seq([2093,1760,2349,1976,2637],.04,'triangle',.07),
 run:()=>seq([600,500,400,300],.05),
 inn:()=>seq([523,659,784,659,784,1047],.2,'triangle',.1),
 buy:()=>seq([988,1319],.07),
 equip:()=>seq([660,880,1320],.06,'triangle',.09),
 join:()=>seq([523,659,784,1047,784,1047,1319],.1,'triangle',.1),
 boss:()=>seq([131,0,131,123,117,110],.14,'sawtooth',.1),
 dead:()=>seq([392,370,349,330,311,294],.2,'triangle',.1),
 step:()=>tone(160,.03,'triangle',.03),
 door:()=>seq([300,400,300],.06,'square',.06),
 stairs:()=>seq([523,392,330,262],.06,'triangle',.08),
 key:()=>seq([1047,1319,1568,2093],.07,'triangle',.1),
 poison:()=>seq([200,180,160],.06,'sawtooth',.07),
 warp:()=>seq([392,523,659,784,1047,1319,1568],.05,'triangle',.09),
 charge:()=>seq([200,250,300,350,400,450],.06,'sawtooth',.06),
 big:()=>{seq([1568,1319,1047,1568,2093],.05,'square',.09);tone(80,.4,'sawtooth',.12)},
 push:()=>{tone(70,.18,'sawtooth',.1);tone(55,.22,'square',.06,.05)},
 medal:()=>seq([1568,2093,2637,3136],.06,'triangle',.09),
 splash:()=>{for(let i=0;i<5;i++)tone(900-i*120,.06,'triangle',.06,i*.03)}
};

/* ---------- BGM ---------- */
const NOTE={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
function nf(s){const m=/^([A-G]#?)(\d)$/.exec(s);if(!m)return 0;return 440*Math.pow(2,(NOTE[m[1]]+12*(+m[2]+1)-69)/12)}
function parseVoice(str){const out=[];str.trim().split(/\s+/).forEach(tk=>{const[n,l]=tk.split(':');out.push([n==='r'?0:nf(n),+(l||1)])});return out}
const TUNES={
 title:{bpm:112,w:'square',v:.045,mel:'G4:2 C5:2 E5:3 D5 C5:2 E5:2 G5:4 A5:2 G5 E5 F5:2 D5:2 E5:6 r:2 G4:2 C5:2 E5:3 D5 C5:2 A4:2 G4:4 F4:2 A4:2 D5:2 B4:2 C5:6 r:2',
  bass:'C3:4 G3:4 C3:4 E3:4 F3:4 G3:4 C3:4 G3:4 C3:4 E3:4 F3:4 C3:4 D3:4 G3:4 C3:4 C3:4'},
 field:{bpm:128,w:'square',v:.035,mel:'E5 G5 A5:2 G5 E5 D5:2 C5 D5 E5:2 D5:4 E5 G5 A5:2 C6 A5 G5:2 E5 G5 D5:2 E5:4 F5 A5 C6:2 A5 F5 E5:2 D5 E5 F5:2 G5:4 E5 D5 C5:2 D5 E5 G5:2 E5 D5 C5:2 C5:4',
  bass:'C3:2 G3:2 C3:2 G3:2 A2:2 E3:2 G2:2 D3:2 C3:2 G3:2 F2:2 C3:2 G2:2 D3:2 C3:2 G3:2 F2:2 C3:2 F2:2 C3:2 C3:2 G3:2 G2:2 D3:2 A2:2 E3:2 G2:2 D3:2 C3:2 G2:2 C3:4'},
 town:{bpm:104,w:'triangle',v:.07,mel:'C5:2 E5 G5 A5:2 G5:2 F5 E5 D5:2 C5:4 D5:2 F5 A5 C6:2 A5:2 G5 F5 E5:2 D5:4 C5:2 E5 G5 A5:2 G5:2 F5 A5 G5 E5 D5:2 E5:2 C5:2 D5 E5 C5:4 r:4',
  bass:'C3:4 A2:4 F2:4 G2:4 D3:4 F2:4 G2:4 G2:4 C3:4 A2:4 F2:4 G2:4 C3:4 G2:4 C3:8'},
 village:{bpm:92,w:'triangle',v:.07,mel:'G4:2 A4 C5 D5:2 E5:2 D5 C5 A4:2 G4:4 A4:2 C5 D5 E5:2 G5:2 E5 D5 C5:6 r:2',
  bass:'C3:4 F2:4 C3:4 G2:4 F2:4 C3:4 G2:4 C3:4'},
 karakuri:{bpm:120,w:'square',v:.03,mel:'C5 E5 G5 E5 C5 E5 G5 C6 B4 D5 G5 D5 B4 D5 G5 B5 A4 C5 F5 C5 A4 C5 F5 A5 G4 B4 D5 G5 F5 D5 B4 G4',
  bass:'C3:4 C3:4 G2:4 G2:4 F2:4 F2:4 G2:4 G2:4'},
 cave:{bpm:92,w:'triangle',v:.07,mel:'A4:2 r C5 B4:2 r E4 A4:2 C5 E5 D5:4 F5:2 r E5 D5:2 C5 B4 A4:2 G#4 B4 A4:4',
  bass:'A2:4 A2:4 E2:4 E2:4 D2:4 D2:4 E2:4 A2:4'},
 snow:{bpm:96,w:'triangle',v:.07,mel:'E5:2 B4 E5 F#5:2 G5:2 F#5 E5 D5 B4 E5:4 G5:2 A5 G5 F#5:2 E5:2 D5 E5 F#5 D5 E5:4',
  bass:'E3:4 C3:4 D3:4 E3:4 C3:4 D3:4 B2:4 E3:4'},
 sea:{bpm:116,w:'square',v:.035,mel:'D5:3 A4 D5 F#5:3 E5:2 D5 C#5 D5:4 r:2 B4:3 D5 G5:3 F#5:2 E5 C#5 D5:6',
  bass:'D3:4 A2:4 D3:4 A2:4 G2:4 D3:4 A2:4 D3:4'},
 battle:{bpm:160,w:'sawtooth',v:.03,mel:'A4 C5 E5 A5 G5 E5 C5 E5 F5 E5 D5 C5 B4 C5 D5 E5 A4 C5 E5 A5 B5 A5 G5 E5 F5 G5 A5 G5 E5:4',
  bass:'A2 A3 A2 A3 A2 A3 A2 A3 F2 F3 F2 F3 G2 G3 G2 G3 A2 A3 A2 A3 E2 E3 E2 E3 F2 F3 G2 G3 A2:4'},
 boss:{bpm:150,w:'sawtooth',v:.032,mel:'E4 E4 G4 E4 A#4 A4 G4 E4 E4 E4 G4 E4 B4:2 A4:2 C5 B4 A4 G4 F#4 G4 A4 B4 E5:4 D5:2 B4:2',
  bass:'E2 E3 E2 E3 E2 E3 E2 E3 C2 C3 C2 C3 D2 D3 D2 D3 A1 A2 A1 A2 B1 B2 B1 B2 E2:4 B1:4'},
 last:{bpm:140,w:'sawtooth',v:.034,mel:'D5 D5 D5 C5 D5:2 F5:2 E5 D5 C5 A4 C5:4 D5 D5 D5 C5 D5:2 A5:2 G5 F5 E5 C#5 D5:4 F5:2 G5:2 A5:2 C6:2 A#5 A5 G5 F5 E5:4 D5 F5 A5 D6 C#6:4 D6:4',
  bass:'D2:2 D3:2 D2:2 D3:2 A#1:2 A#2:2 C2:2 C3:2 D2:2 D3:2 D2:2 D3:2 A1:2 A2:2 D2:2 D3:2 A#1:2 A#2:2 F2:2 F3:2 C2:2 C3:2 A1:2 A2:2 D2:2 A2:2 D2:4'},
 tower:{bpm:100,w:'square',v:.03,mel:'F#4:2 A4 C#5 F#5:2 E5 C#5 D5:2 B4 D5 C#5:4 F#4:2 A4 C#5 G5:2 F#5 E5 D5 C#5 B4 C#5 F#5:4',
  bass:'F#2:4 F#2:4 B1:4 C#2:4 F#2:4 E2:4 D2:4 C#2:4'},
 night:{bpm:84,w:'triangle',v:.065,mel:'A4:2 C5 E5 D5:2 C5 B4 A4:4 G4:2 B4 D5 C5:2 B4 G4 A4:6 r:2 E5:2 G5 E5 D5:2 C5 D5 E5:4 C5:2 B4 G4 A4:6 r:2',
  bass:'A2:4 F2:4 G2:4 E2:4 A2:4 F2:4 G2:4 A2:4'},
 fly:{bpm:138,w:'square',v:.034,mel:'G5:2 D5 G5 A5:2 B5:2 A5 G5 E5 D5 G5:4 C6:2 B5 A5 G5:2 E5:2 D5 E5 F#5 A5 G5:4 B5:2 C6 D6 B5:2 G5:2 A5 B5 A5 F#5 G5:6 r:2',
  bass:'G2:4 D3:4 C3:4 G2:4 C3:4 G2:4 D3:4 G2:4 G2:4 E3:4 C3:4 D3:4'},
 race:{bpm:170,w:'square',v:.035,mel:'C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2 G5 G5 F5 F5 E5 E5 D5:2 G5 G5 F5 F5 E5 E5 D5:2',
  bass:'C3 G3 C3 G3 F2 C3 C3 G3 F2 C3 C3 G3 G2 D3 C3 G3 C3 G3 F2 C3 C3 G3 G2 D3 C3 G3 F2 C3 C3 G3 G2 D3'},
 end:{bpm:96,w:'triangle',v:.08,mel:'C5:2 E5:2 G5:4 F5:2 A5:2 G5:4 E5:2 C5:2 D5:2 E5:2 D5:6 r:2 C5:2 E5:2 G5:4 A5:2 C6:2 B5:4 A5:2 F5:2 G5:2 B4:2 C5:8',
  bass:'C3:4 E3:4 F3:4 C3:4 A2:4 E3:4 G2:4 G2:4 C3:4 E3:4 F3:4 G3:4 F3:4 D3:4 G2:4 C3:4'}
};
let bgmCur=null,bgmTimer=null,bgmGain=null;
function bgm(name){
 if(BOT)return;
 if(name===bgmCur)return;bgmCur=name;
 if(bgmTimer){clearInterval(bgmTimer);bgmTimer=null}
 if(bgmGain){const g=bgmGain;try{g.gain.setTargetAtTime(0,AC.currentTime,.15)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},600);bgmGain=null}
 if(!name||!TUNES[name])return;
 const a=ac();if(!a)return;
 const T=TUNES[name],sp=60/T.bpm/2,vs=[[parseVoice(T.mel),T.w,T.v],[parseVoice(T.bass),'triangle',T.v*1.6]];
 bgmGain=a.createGain();bgmGain.gain.value=OPT.bgm?1:0;bgmGain.connect(MASTER);const G=bgmGain;
 const st=vs.map(()=>({i:0,t:a.currentTime+.1}));
 const tick=()=>{if(G!==bgmGain)return;const now=a.currentTime;
  vs.forEach(([v,w,vol],k)=>{const s=st[k];while(s.t<now+.4){const[f,l]=v[s.i];if(f)tone(f,Math.max(.06,sp*l*.9),w,vol,s.t-now,G);s.t+=sp*l;s.i=(s.i+1)%v.length}})};
 tick();bgmTimer=setInterval(tick,120);
}
function bgmVol(){if(bgmGain)bgmGain.gain.value=OPT.bgm?1:0}

/* ==== 01_data.js ==== */
/* ---------- キャラクター ---------- */
const LVMAX=40;
const CH={
 hero:{name:'ゆうしゃ',job:'ゆうしゃ',col:'#2f4fae',sz:1,b:{hp:16,mp:4,str:6,vit:3,agi:5},g:{hp:[4,7],mp:[2,3],str:[2,3],vit:[1,2],agi:[1,2]},w0:0},
 gou:{name:'ゴウ',job:'せんし',col:'#c0392b',sz:1.12,b:{hp:24,mp:0,str:9,vit:5,agi:3},g:{hp:[6,8],mp:[0,0],str:[2,4],vit:[2,3],agi:[0,1]},w0:1},
 lili:{name:'リリ',job:'まほうつかい',col:'#7a4fc8',sz:.95,b:{hp:12,mp:10,str:3,vit:2,agi:6},g:{hp:[3,5],mp:[3,4],str:[1,1],vit:[1,1],agi:[1,2]},w0:1},
 sora:{name:'ソラ',job:'そうりょ',col:'#eef0fa',sz:.97,b:{hp:16,mp:10,str:4,vit:4,agi:4},g:{hp:[4,6],mp:[3,4],str:[1,2],vit:[1,2],agi:[1,1]},w0:1}
};
const ROBE=id=>id==='lili'||id==='sora';
// ゆうしゃの みため (なまえを きめる ときに えらぶ)
const HAIRC=['#7a3f1c','#2b2340','#e0a040','#c9402e'],BANDC=['#d6455a','#3f8fd6','#4fb84a','#ffcf3a'];
const HAIRN=['ちゃいろ','くろ','きんいろ','あか'],BANDN=['あか','あお','みどり','きいろ'];
const WPN={
 hero:[{n:'すで',a:0,p:0,k:'none',fx:'#fff'},
  {n:'こんぼう',a:4,p:20,k:'club',fx:'#fff',d:'かたい きの こんぼう'},
  {n:'どうのつるぎ',a:10,p:110,k:'copper',fx:'#ffd2a6',d:'あかがね いろの みじかい けん'},
  {n:'てつのつるぎ',a:17,p:380,k:'steel',fx:'#ffffff',d:'じょうぶな てつの けん'},
  {n:'はがねのつるぎ',a:25,p:900,k:'steel',fx:'#dff4ff',d:'ピカピカの はがねの けん'},
  {n:'こおりのつるぎ',a:32,p:1700,k:'ice',fx:'#bfeeff',el:'ice',d:'てきを こおらせる ことがある'},
  {n:'ほのおのつるぎ',a:38,p:2700,k:'flame',fx:'#ff8a3a',el:'fire',d:'ふると ほのおが ふきだす！'},
  {n:'かみなりのつるぎ',a:44,p:0,rare:1,k:'thunder',fx:'#fff36a',el:'bolt',d:'いなずまが はしる レアな けん'},
  {n:'ひかりのつるぎ',a:50,p:5200,k:'light',fx:'#fff6a0',el:'light',d:'かがやく ひかりの けん'},
  {n:'たいようのつるぎ',a:62,p:0,rare:1,k:'light',fx:'#ffe27a',el:'light',d:'たいようの ちからが やどる でんせつの けん'},
  {n:'にじのつるぎ',a:72,p:0,rare:1,k:'rainbow',fx:'#ffb3f0',el:'rainbow',d:'にじいろに かがやく さいきょうの けん'}],
 gou:[{n:'すで',a:0,p:0,k:'none',fx:'#fff'},
  {n:'いしのおの',a:5,p:30,k:'stoneaxe',fx:'#fff',d:'いしを ひもで しばった おの'},
  {n:'てつのおの',a:15,p:300,k:'ironaxe',fx:'#ffffff',d:'ずっしり おもい てつの おの'},
  {n:'せんしのおの',a:24,p:850,k:'ironaxe',fx:'#dff4ff',d:'せんしの ための おおきな おの'},
  {n:'ほのおのおの',a:33,p:2200,k:'fireaxe',fx:'#ff8a3a',el:'fire',d:'もえる おの。ほのおが でる！'},
  {n:'おうごんのおの',a:43,p:4600,k:'goldaxe',fx:'#ffe27a',el:'light',d:'きんいろに かがやく おの'},
  {n:'だいちのおの',a:55,p:0,rare:1,k:'earthaxe',fx:'#b5e06a',el:'quake',d:'だいちを ゆらす レアな おの'}],
 lili:[{n:'すで',a:0,p:0,k:'none',fx:'#fff',mag:1},
  {n:'きのつえ',a:2,p:20,k:'woodstaff',fx:'#fff',mag:1,d:'ふつうの きの つえ'},
  {n:'まどうしのつえ',a:6,p:500,k:'orbstaff',fx:'#9fe6ff',mag:1.25,d:'まほうが 1.25ばい つよくなる'},
  {n:'ほしのつえ',a:10,p:2000,k:'starstaff',fx:'#ffe27a',mag:1.5,d:'まほうが 1.5ばい つよくなる'},
  {n:'けんじゃのつえ',a:14,p:4400,k:'orbstaff',fx:'#c9ffb8',mag:1.75,d:'まほうが 1.75ばい つよくなる'},
  {n:'にじのつえ',a:18,p:0,rare:1,k:'rainbowstaff',fx:'#ffb3f0',mag:2.1,d:'まほうが 2ばい いじょう！ レアな つえ'}],
 sora:[{n:'すで',a:0,p:0,k:'none',fx:'#fff',heal:1},
  {n:'ひのきのぼう',a:3,p:15,k:'stick',fx:'#fff',heal:1,d:'かるい きの ぼう'},
  {n:'てつのメイス',a:11,p:320,k:'mace',fx:'#ffffff',heal:1.15,d:'かいふくが すこし つよくなる'},
  {n:'ぎんのメイス',a:20,p:1300,k:'silvermace',fx:'#dff4ff',heal:1.3,d:'かいふくが 1.3ばい'},
  {n:'せいなるつえ',a:26,p:0,rare:1,k:'holy',fx:'#fff6a0',heal:1.6,d:'かいふく 1.6ばい！ レアな つえ'},
  {n:'てんしのメイス',a:34,p:4800,k:'silvermace',fx:'#fff6a0',heal:1.8,d:'かいふく 1.8ばい。てんしの はねの かざり'}]
};
const ARMORS=[{n:'ふだんぎ',d:0,p:0,lk:0},{n:'ぬののふく',d:3,p:20,col:'#d9cfb4',lk:1},{n:'かわのよろい',d:8,p:120,col:'#a8743f',lk:2},
 {n:'くさりかたびら',d:13,p:420,col:'#8d96a8',lk:3},{n:'てつのよろい',d:19,p:1000,col:'#9aa3b5',lk:3},{n:'はがねのよろい',d:27,p:2100,col:'#c3ccdc',lk:3},
 {n:'まほうのよろい',d:34,p:3600,col:'#9b8be0',lk:4,res:1},{n:'ひかりのよろい',d:44,p:6000,col:'#fff1b8',lk:4,res:1},{n:'たいようのよろい',d:56,p:0,rare:1,col:'#ffe9a8',lk:4,res:1}];
const HELMS=[{n:'なし',d:0,p:0,lk:0},{n:'かわのぼうし',d:2,p:40,lk:1},{n:'てつのかぶと',d:7,p:400,lk:2},{n:'はがねのかぶと',d:12,p:1300,lk:2},{n:'ひかりのかぶと',d:18,p:3400,lk:3},{n:'ほしのかぶと',d:25,p:0,rare:1,lk:3}];
const SHIELDS=[{n:'なし',d:0,p:0,lk:0},{n:'かわのたて',d:3,p:60,lk:1},{n:'てつのたて',d:8,p:450,lk:2},{n:'はがねのたて',d:13,p:1400,lk:2},{n:'ひかりのたて',d:20,p:3600,lk:3},{n:'ほしのたて',d:27,p:0,rare:1,lk:3}];
const GEAR={a:{L:ARMORS,t:'よろい'},h:{L:HELMS,t:'かぶと'},s:{L:SHIELDS,t:'たて'}};
const plusOf=(o,j=o.w)=>(o.up&&o.up[j])||0;
const wAtk=(o,j=o.w)=>WPN[o.id][j].a+plusOf(o,j)*4;
const wName=(o,j=o.w)=>WPN[o.id][j].n+(plusOf(o,j)?'+'+plusOf(o,j):'');
const gearDef=o=>ARMORS[o.a].d+HELMS[o.h||0].d+SHIELDS[o.s||0].d;
const SMITH=[null,{ore:1,g:100},{ore:2,g:300},{ore:3,g:700}];
const SP={
 hero:[{n:'いやしのひかり',lv:3,mp:3,k:'heal'},{n:'ひばな',lv:4,mp:2,k:'atk',min:10,max:14,fx:'fire',el:'fire'},{n:'ぬけみち',lv:7,mp:4,k:'exit',d:'ダンジョンから そとへ でる'},
  {n:'ひとっとび',lv:9,mp:6,k:'warp',d:'いちど いった まちへ とぶ'},{n:'しのびあし',lv:12,mp:4,k:'repel',d:'よわい まものが でなくなる'},{n:'いかずち',lv:15,mp:6,k:'atk',min:42,max:54,fx:'bolt',el:'bolt'},
  {n:'ほしのいのり',lv:19,mp:8,k:'full'},{n:'りゅうせいぐん',lv:26,mp:12,k:'atk',min:130,max:160,fx:'star',el:'star'},{n:'ゆうしゃのひかり',lv:34,mp:20,k:'atk',min:250,max:290,fx:'star',el:'light'}],
 gou:[],
 lili:[{n:'ひばな',lv:1,mp:2,k:'atk',min:11,max:15,fx:'fire',el:'fire'},{n:'つららおとし',lv:5,mp:3,k:'atk',min:17,max:23,fx:'ice',el:'ice',stun:.3},{n:'よわめ',lv:9,mp:4,k:'weak',d:'てきの しゅびを さげる'},
  {n:'いかずち',lv:12,mp:6,k:'atk',min:40,max:50,fx:'bolt',el:'bolt'},{n:'ふぶき',lv:16,mp:8,k:'atk',min:68,max:84,fx:'ice',el:'ice',stun:.25},{n:'ほのおのうず',lv:22,mp:11,k:'atk',min:105,max:128,fx:'fire',el:'fire'},
  {n:'ほしふり',lv:29,mp:15,k:'atk',min:170,max:205,fx:'star',el:'star'},{n:'ばくえん',lv:36,mp:22,k:'atk',min:270,max:310,fx:'fire',el:'fire'}],
 sora:[{n:'いやしのひかり',lv:1,mp:3,k:'heal'},{n:'どくけし',lv:3,mp:2,k:'cure'},{n:'まもりのいのり',lv:6,mp:4,k:'guard'},{n:'ちからのいのり',lv:10,mp:6,k:'power'},
  {n:'いやしのかぜ',lv:14,mp:8,k:'healall'},{n:'よみがえり',lv:18,mp:12,k:'revive'},{n:'ぜんかいのかぜ',lv:27,mp:20,k:'fullall'},{n:'てんしのうた',lv:33,mp:30,k:'reviveall'}]
};
const isHealSp=s=>['heal','full','healall','revive','cure','fullall','reviveall'].includes(s.k);
const isFieldSp=s=>isHealSp(s)||['exit','warp','repel'].includes(s.k);

/* ---------- しょくぎょう (てんしょく) ---------- */
// ステータスの ボーナスと、しょくぎょうレベルで おぼえる「とくぎ」。おぼえた とくぎは てんしょく しても のこる
const TECH={
 'はやぶさぎり':{k:'pmulti',hits:2,mul:.8,mp:0,d:'すばやく 2かい きりつける'},'ゆうしゃのたて':{k:'guard',mp:3,d:'みんなの ダメージを へらす'},
 'ギガブレイク':{k:'patk',mul:2.4,el:'bolt',fx:'bolt',mp:8,d:'いなずまの いちげき'},'ひかりのいちげき':{k:'patk',mul:3,el:'light',fx:'star',mp:12,d:'ひかりを まとった いちげき'},
 'もろはぎり':{k:'patk',mul:1.9,recoil:.12,mp:0,d:'つよいが じぶんも すこし きずつく'},'かぶとわり':{k:'patk',mul:1.2,armor:1,mp:2,d:'てきの かたさを さげる'},
 'まもりのかまえ':{k:'guard',mp:3,d:'みんなの ダメージを へらす'},'まじんぎり':{k:'patk',mul:3,hit:.5,mp:0,d:'あたれば すごい！ はずれる ことも'},
 'ひのたま':{k:'atk',min:20,max:28,fx:'fire',el:'fire',mp:3},'こおりのやいば':{k:'atk',min:30,max:40,fx:'ice',el:'ice',stun:.3,mp:4},
 'まほうのかべ':{k:'guard',mp:4,d:'みんなの ダメージを へらす'},'メテオ':{k:'atk',min:150,max:190,fx:'star',el:'star',mp:14},
 'いやしのひかり':{k:'heal',mp:3},'どくけし':{k:'cure',mp:2},'いやしのかぜ':{k:'healall',mp:8},'よみがえり':{k:'revive',mp:12},
 'せいけんづき':{k:'patk',mul:1.7,mp:0,d:'こころを こめた つき'},'れんぞくげり':{k:'pmulti',hits:2,mul:.85,mp:0,d:'2かい けりを いれる'},
 'きあいため':{k:'charge',mp:0,d:'つぎの こうげきが すごく つよくなる'},'ばくれつけん':{k:'pmulti',hits:4,mul:.6,mp:3,d:'4かい れんぞくで なぐる'},
 'くちぶえ':{k:'fun',f:'whistle',mp:0,d:'ピーッと ふく。なにか おきる かも'},'ねころぶ':{k:'fun',f:'nap',mp:0,d:'ごろんと ねころんで ひとやすみ'},
 'あそぶ':{k:'fun',f:'play',mp:0,d:'なにが おきるかは おたのしみ'},'スーパーダンス':{k:'fun',f:'dance',mp:0,d:'みんなを えがおに する ふしぎな おどり'},
 'ぜんかいのひかり':{k:'full',mp:6},'ぜんかいのかぜ':{k:'fullall',mp:20},'ばくえん':{k:'atk',min:270,max:310,fx:'fire',el:'fire',mp:22},'てんしのうた':{k:'reviveall',mp:30}
};
const JOBS={
 yuusha:{n:'ゆうしゃ',str:.05,vit:.05,only:'hero',d:'バランスが いい。ゆうしゃ だけの しょくぎょう',t:[[2,'はやぶさぎり'],[3,'ゆうしゃのたて'],[4,'ギガブレイク'],[5,'ひかりのいちげき']]},
 senshi:{n:'せんし',str:.15,vit:.1,d:'ちからと まもりが あがる',t:[[2,'もろはぎり'],[3,'かぶとわり'],[4,'まもりのかまえ'],[5,'まじんぎり']]},
 mahou:{n:'まほうつかい',mag:.2,d:'こうげきの まほうが つよくなる',t:[[2,'ひのたま'],[3,'こおりのやいば'],[4,'まほうのかべ'],[5,'メテオ']]},
 souryo:{n:'そうりょ',heal:.2,vit:.05,d:'かいふくが つよくなる',t:[[2,'いやしのひかり'],[3,'どくけし'],[4,'いやしのかぜ'],[5,'よみがえり']]},
 butou:{n:'ぶとうか',str:.08,agi:.3,crit:2.5,d:'かいしんの いちげきが でやすい',t:[[2,'せいけんづき'],[3,'れんぞくげり'],[4,'きあいため'],[5,'ばくれつけん']]},
 asobi:{n:'あそびにん',luck:1,d:'ゴールドが おおく もらえる。わざは なにが おきるか わからない',t:[[2,'くちぶえ'],[3,'ねころぶ'],[4,'あそぶ'],[5,'スーパーダンス']]},
 kenja:{n:'けんじゃ',mag:.25,heal:.25,d:'まほうも かいふくも つよい。なるのは むずかしい',t:[[2,'ぜんかいのひかり'],[3,'ぜんかいのかぜ'],[4,'ばくえん'],[5,'てんしのうた']]}
};
const NATJOB={hero:'yuusha',gou:'senshi',lili:'mahou',sora:'souryo'};
const JPN=[0,0,3,9,20,36];
const jb=(o,k)=>(o&&JOBS[o.job]&&JOBS[o.job][k])||0;
const jpOf=o=>(o.jps&&o.jps[o.job])||0;
function jlvOf(o){const p=jpOf(o);let l=1;for(let i=2;i<=5;i++)if(p>=JPN[i])l=i;return l}
const kenjaOk=o=>!!(P.keys.satori||(o.jm&&((o.jm.mahou&&o.jm.souryo)||o.jm.asobi)));
const EXPL=L=>Math.round(1+L+L*L*.5);
const NEED=[0,0];for(let l=1;l<=LVMAX;l++)NEED[l+1]=NEED[l]+Math.round(EXPL(l)*(l<4?3:l<10?7:l<20?11:13));
function makeHuman(id,lv){const C=CH[id],o={id,lv,exp:NEED[lv]};
 for(const k of['hp','mp','str','vit','agi']){const[a,b]=C.g[k];o[k]=C.b[k]+Math.floor((a+b)/2*(lv-1))}
 o.mhp=o.hp;o.mmp=o.mp;o.w=C.w0;o.a=0;o.h=0;o.s=0;o.up={};o.own=C.w0?[0,C.w0]:[0];o.st={};
 o.job=NATJOB[id];o.jps={};o.jm={};o.tech=[];return o}

/* ---------- どうぐ ---------- */
const ITEMS={
 herb:{n:'やくそう',p:10,d:'HPを 30くらい かいふく',k:'heal',v:[28,36]},
 herb2:{n:'じょうやくそう',p:70,d:'HPを 110くらい かいふく',k:'heal',v:[100,120]},
 anti:{n:'どくけしそう',p:8,d:'どくを なおす',k:'cure'},
 wing:{n:'かぜのはね',p:30,d:'いちど いった まちへ とぶ',k:'warp',field:1},
 bell:{n:'まものよけのすず',p:40,d:'しばらく よわい まものが でなくなる',k:'repel',field:1},
 mpnut:{n:'まりょくのみ',p:240,d:'MPを 40 かいふく',k:'mp',v:[36,44]},
 elix:{n:'いのちのしずく',p:0,d:'ひとりの HPと MPを ぜんぶ かいふく',k:'elix'},
 seedS:{n:'ちからのたね',p:0,d:'ちからが 2〜3 あがる',k:'seed',st:'str'},
 seedV:{n:'まもりのたね',p:0,d:'まもりが 2〜3 あがる',k:'seed',st:'vit'},
 seedL:{n:'いのちのたね',p:0,d:'さいだいHPが 6〜9 あがる',k:'seed',st:'hp'}
};
const KEYS={key:'まほうのかぎ',wind:'みどりのかけら',water:'あおのかけら',earth:'きいろのかけら',fire:'あかのかけら',white:'しろのかけら',ladder:'ほしのはしご',badge:'つきのメダル',sand:'つきのすなどけい',satori:'さとりのしょ'};
const ELN={fire:'ほのお',ice:'こおり',bolt:'かみなり',light:'ひかり'};

/* ---------- モンスター ---------- */
const ROLE={n:[1,1,1,1,1,1],w:[.75,.9,.8,1,.8,.8],t:[1.5,.95,1.5,.7,1.3,1.2],f:[.85,1.05,.9,1.6,1.1,1],m:[.85,.85,.9,1,1.15,1.1],s:[1.3,1.2,1.2,1,1.5,1.4],B:[1,1.3,1.25,1.1,8,6],k:[1.5,.9,1.1,1.3,1.3,10]};
const EN={
 poteri:{n:'ぽてり',L:1,r:'w'},chupi:{n:'ちゅぴ',L:2,r:'f'},mogu:{n:'もぐらん',a:'mogu',L:2,r:'n'},
 moku:{n:'もくもく',a:'moku',L:3,r:'n'},kinoko:{n:'きのっこ',a:'kinoko',L:4,r:'n',sp:[{t:'どくの こなを まいた！',p:.6,r:.25,poison:.5}]},hebi:{n:'にょろん',a:'hebi',L:4,r:'f'},
 koumori:{n:'こうもりん',a:'koumori',L:5,r:'f'},iwa:{n:'いわごろん',a:'iwa',L:6,r:'t'},dkino:{n:'どくきのっこ',a:'kinoko',hue:[-60,1.1,0],L:6,r:'m',sp:[{t:'どくの こなを まいた！',p:.7,r:.3,poison:.6,all:1}]},
 homu:{n:'ほむら',a:'homu',L:7,r:'n',sp:[{t:'ひのこを はいた！',p:.9,r:.2,el:'fire',fx:'fire'}],weak:'ice'},ookami:{n:'もりおおかみ',a:'ookami',L:8,r:'f'},kanicchi:{n:'かにっち',a:'kani',L:8,r:'t',weak:'bolt'},
 mhebi:{n:'もりにょろん',a:'hebi',hue:[70,1,0],L:9,r:'n',sp:[{t:'どくの きばで かみついた！',p:1,r:.25,poison:.5}]},koguma:{n:'こぐまる',a:'moriguma',L:10,r:'s'},
 habatan:{n:'はばたん',a:'washi',hue:[160,.8,.05],L:10,r:'f'},mayoi:{n:'まよいだけ',a:'kinoko',hue:[150,1,0],L:11,r:'m',sp:[{t:'ふしぎな こなを まいた！',p:.7,r:.3,poison:.4,all:1}]},
 fuwarin:{n:'ふわりん',a:'obake',L:11,r:'m',sp:[{t:'つめたい いきを ふいた！',p:.6,r:.3,all:1,el:'ice',fx:'ice'}],weak:'light'},komajo:{n:'こまじょ',a:'majo',L:12,r:'m',sp:[{t:'ひばなを となえた！',p:1.1,r:.35,el:'fire',fx:'fire'}]},
 numakura:{n:'ぬまくらげ',a:'kurage',hue:[150,.9,-.05],L:10,r:'n',sp:[{t:'しびれる しょくしゅ！',p:1,r:.25,poison:.4}]},dhebi:{n:'どくにょろん',a:'hebi',hue:[-90,1,0],L:12,r:'f',sp:[{t:'どくの きばで かみついた！',p:1.1,r:.3,poison:.6}]},
 numagyo:{n:'ぬまぎょ',a:'sakana',hue:[60,.8,-.05],L:13,r:'n'},norogame:{n:'のろがめ',a:'kame',L:14,r:'t'},
 yukidarun:{n:'ゆきだるん',a:'yuki',hue:[0,.3,.08],L:14,r:'t',weak:'fire'},penpen:{n:'ぺんぺん',a:'pen',L:14,r:'n',weak:'bolt'},
 yookami:{n:'ゆきおおかみ',a:'ookami',hue:[190,.3,.15],L:16,r:'f',weak:'fire'},kooriko:{n:'こおりにゃん',a:'munya',hue:[150,.8,.1],L:15,r:'m',sp:[{t:'こおりの いきを はいた！',p:.7,r:.3,all:1,el:'ice',fx:'ice'}],weak:'fire'},
 penking:{n:'ぺんぎんたいちょう',a:'pen',hue:[200,1,-.05],crown:-56,L:16,r:'s',weak:'bolt'},yukioni:{n:'ゆきおに',a:'yuki',L:17,r:'s',weak:'fire'},
 sorakuji:{n:'そらくじら',a:'kujira',hue:[40,.8,.05],L:17,r:'t'},tsurara:{n:'つららこうもり',a:'koumori',hue:[180,.7,.15],L:18,r:'f',weak:'fire'},
 kooriiwa:{n:'こおりいわ',a:'iwa',hue:[200,.8,.15],L:18,r:'t',weak:'fire'},yurei:{n:'こおりゆうれい',a:'obake',hue:[180,.8,.1],L:19,r:'m',sp:[{t:'ふぶきを よんだ！',p:.75,r:.3,all:1,el:'ice',fx:'ice'}],weak:'fire'},
 sabocchi:{n:'サボッチ',a:'sabo',L:19,r:'n',sp:[{t:'トゲを とばした！',p:.65,r:.25,all:1}]},sasorin:{n:'さそりん',a:'sasori',L:20,r:'n',sp:[{t:'どくばりで さした！',p:1.1,r:.3,poison:.6}]},
 sunahebi:{n:'すなにょろん',a:'hebi',hue:[-170,.6,.1],L:20,r:'f'},sunamogu:{n:'すなもぐら',a:'mogu',hue:[20,.6,.1],L:21,r:'t'},
 asasori:{n:'あかさそり',a:'sasori',hue:[-30,1.2,0],L:22,r:'s',sp:[{t:'どくばりで さした！',p:1.2,r:.3,poison:.7}]},tsuchigo:{n:'つちゴーレム',a:'golem',L:23,r:'t',weak:'ice'},
 sunamajo:{n:'すなまじょ',a:'majo',hue:[160,.7,.1],L:23,r:'m',sp:[{t:'すなあらしを よんだ！',p:.7,r:.35,all:1}]},munya:{n:'ムーニャ',a:'munya',L:24,r:'f'},
 yoroimaru:{n:'よろいまる',a:'knight',L:25,r:'t',weak:'bolt'},iseki:{n:'いせきゆうれい',a:'obake',hue:[60,.6,0],L:24,r:'m',sp:[{t:'のろいの こえ！',p:.8,r:.3,all:1}],weak:'light'},
 hinoko:{n:'ひのこぎつね',a:'homu',hue:[-15,1.2,0],L:24,r:'f',sp:[{t:'ほのおを はいた！',p:1.1,r:.25,el:'fire',fx:'fire'}],weak:'ice'},chibidora:{n:'ちびドラ',a:'dora',hue:[-40,1,0],L:25,r:'n',sp:[{t:'ほのおを はいた！',p:.7,r:.25,all:1,el:'fire',fx:'fire'}]},
 yougan:{n:'ようがんがめ',a:'kame',hue:[-100,1.2,0],L:26,r:'t',weak:'ice'},raigaru:{n:'ライガル',a:'raigaru',L:27,r:'s',sp:[{t:'いなずまを よんだ！',p:.75,r:.25,all:1,fx:'bolt'}]},
 dora:{n:'ドラゴン',a:'dora',hue:[-150,1,0],L:28,r:'s',sp:[{t:'はげしい ほのおを はいた！',p:.8,r:.3,all:1,el:'fire',fx:'fire'}],weak:'ice'},magmaiwa:{n:'マグマいわ',a:'iwa',hue:[-110,1.4,-.05],L:28,r:'t',weak:'ice'},
 hinotori:{n:'ひのとり',a:'washi',hue:[-170,1.3,0],L:29,r:'f',sp:[{t:'ほのおの はねを とばした！',p:.75,r:.3,all:1,el:'fire',fx:'fire'}],weak:'ice'},honoki:{n:'ほのおのきし',a:'knight',hue:[-140,1.2,0],L:30,r:'s',weak:'ice'},
 umikura:{n:'うみくらげ',a:'kurage',hue:[-100,.8,0],L:27,r:'n',sp:[{t:'しびれる しょくしゅ！',p:1,r:.25,poison:.4}]},shachimaru:{n:'しゃちまる',a:'sakana',hue:[-180,.4,-.1],L:28,r:'s'},
 kujira:{n:'くじらん',a:'kujira',L:29,r:'t'},takocchi:{n:'たこっち',a:'tako',L:30,r:'n',sp:[{t:'すみを はいた！',p:.7,r:.25,all:1}]},
 kageokami:{n:'かげおおかみ',a:'ookami',hue:[100,.6,-.15],L:31,r:'f',weak:'light'},kageyu:{n:'かげゆうれい',a:'obake',hue:[120,.8,-.15],L:31,r:'m',sp:[{t:'やみの いきを ふいた！',p:.75,r:.3,all:1}],weak:'light'},
 kurokishi:{n:'くろのきし',a:'knight',hue:[100,.5,-.2],L:32,r:'t',weak:'light'},yamimajo:{n:'やみのまじょ',a:'majo',hue:[-50,1,-.1],L:33,r:'m',sp:[{t:'いかずちを となえた！',p:1.2,r:.35,fx:'bolt'}],weak:'light'},
 kageboushi:{n:'かげぼうし',a:'kage',L:33,r:'f',weak:'light'},kagekishi:{n:'かげのきし',a:'knight',hue:[140,.4,-.25],L:34,r:'s',weak:'light'},
 yorunya:{n:'よるにゃん',a:'munya',hue:[-40,1,-.1],L:34,r:'f',sp:[{t:'つきの ひかりを はなった！',p:.8,r:.3,all:1,fx:'star'}]},madoushi:{n:'まどうし',a:'majo',hue:[80,1,-.05],L:35,r:'m',sp:[{t:'ほのおのうずを となえた！',p:.8,r:.35,all:1,el:'fire',fx:'fire'}]},
 hoshikuzu:{n:'ほしくず',a:'hoshi',L:36,r:'n',sp:[{t:'ほしを ふらせた！',p:.75,r:.3,all:1,fx:'star'}]},soradora:{n:'そらドラ',a:'dora',hue:[40,1,.05],L:37,r:'s',sp:[{t:'つめたい いきを はいた！',p:.85,r:.3,all:1,el:'ice',fx:'ice'}]},
 yamikage:{n:'やみかげ',a:'kage',hue:[-60,1,-.1],L:38,r:'s',weak:'light'},hoshiwashi:{n:'ほしわし',a:'washi',hue:[30,1,.05],L:38,r:'f'},
 // からくりやかたの まもの
 haguruma:{n:'はぐるまん',a:'iwa',hue:[160,.5,.05],L:14,r:'t',weak:'bolt'},karayoroi:{n:'からくりよろい',a:'knight',hue:[20,.6,.05],L:16,r:'t',weak:'bolt'},
 // よるだけ でる まもの
 tsukipo:{n:'つきぽてり',a:'poteri',hue:[200,1,-.05],L:3,r:'n',night:1},yofuku:{n:'よふくろう',a:'fukuro',L:4,r:'f',night:1},
 yamikou:{n:'やみこうもり',a:'koumori',hue:[-60,1,-.15],L:9,r:'f',night:1},hotaru:{n:'ほたるぐも',a:'moku',hue:[60,1.4,0],L:11,r:'m',night:1,sp:[{t:'まぶしく ひかった！',p:.6,r:.3,all:1,fx:'star'}]},
 yukifuku:{n:'ゆきふくろう',a:'fukuro',hue:[0,.15,.2],L:16,r:'f',night:1,weak:'fire'},tsukinya:{n:'つきにゃん',a:'munya',hue:[-80,.8,.05],L:17,r:'m',night:1,sp:[{t:'つきの ひかりを はなった！',p:.75,r:.3,all:1,fx:'star'}]},
 sunafuku:{n:'すなふくろう',a:'fukuro',hue:[10,.6,.1],L:21,r:'f',night:1},hoshisaso:{n:'ほしさそり',a:'sasori',hue:[160,1,0],L:23,r:'s',night:1,sp:[{t:'ほしの どくばり！',p:1.2,r:.3,poison:.6}]},
 hifuku:{n:'ひのふくろう',a:'fukuro',hue:[-40,1.4,0],L:27,r:'f',night:1,weak:'ice'},yorudora:{n:'よるドラ',a:'dora',hue:[100,.7,-.15],L:29,r:'s',night:1,sp:[{t:'やみの ほのおを はいた！',p:.8,r:.3,all:1,fx:'fire'}],weak:'light'},
 tsukikuji:{n:'つきくじら',a:'kujira',hue:[-60,.6,-.05],L:30,r:'t',night:1},kagefuku:{n:'かげふくろう',a:'fukuro',hue:[100,.6,-.2],L:33,r:'f',night:1,weak:'light'},
 // はいごう だけで うまれる まもの
 potedora:{n:'ぽてドラ',a:'dora',hue:[160,1.1,.1],L:22,r:'n',mix:1,sp:[{t:'ぽよんと ほのおを はいた！',p:.7,r:.25,all:1,el:'fire',fx:'fire'}]},
 mokoking:{n:'もこもこキング',a:'moku',hue:[40,1.5,0],crown:-56,L:24,r:'m',mix:1},
 tenshinya:{n:'てんしにゃん',a:'munya',hue:[0,.15,.22],crown:-56,L:30,r:'m',mix:1},
 kingkani:{n:'キングガニ',a:'kani',hue:[40,1.2,.05],crown:-40,L:20,r:'t',mix:1},
 // ふくびきの とくしょう
 garapon:{n:'ガラポン',a:'poteri',hue:[300,1.4,.05],crown:-50,L:12,r:'s',gacha:1},
 // けいけんち たくさん(かたくて すぐ にげる)
 kirapo:{n:'ぎんぽてりん',a:'poteri',hue:[0,.08,.16],crown:-50,L:6,r:'r',rx:{exp:350,g:20,hp:5,atk:14}},
 hoshipo:{n:'ほしぽてりん',a:'poteri',hue:[-60,1.4,.1],crown:-50,L:20,r:'r'},
 nijipo:{n:'にじぽてりん',a:'poteri',hue:[180,1.3,.06],crown:-50,L:34,r:'r',rx:{exp:6000,g:150,hp:10,atk:70}},
 // ゴールド たくさん
 kobanmogu:{n:'こばんもぐら',a:'mogu',hue:[20,1.4,.08],crown:-46,L:5,r:'k'},
 kinnya:{n:'きんぴかにゃん',a:'munya',hue:[140,1.2,.1],crown:-56,L:18,r:'k'},
 ougondora:{n:'おうごんドラ',a:'dora',hue:[-128,1.3,.05],crown:-60,L:32,r:'k'},
 // ボス
 dorimogu:{n:'モグラッパ',a:'mogu',hue:[-20,1.2,-.05],crown:-46,sc:1.35,L:7,r:'B',hp:230,big:1,weak:'fire'},
 ganirasu:{n:'ハサミード',a:'kani',hue:[-10,1.2,0],crown:-40,sc:1.4,L:9,r:'B',hp:440,big:1,charge:{t:'おおきな はさみを ふりあげた！',p:2.4},weak:'bolt'},
 gasutoru:{n:'キノコング',a:'kinoko',hue:[-25,1.2,-.05],crown:-60,sc:1.45,L:14,r:'B',hp:720,big:1,sp:[{t:'どくの こなを まきちらした！',p:.7,r:.3,all:1,poison:.5}],charge:{t:'かさを おおきく ふくらませた！',p:1.5,all:1,f:'ほうしの あらし'},weak:'fire'},
 yukidon:{n:'ユキダイオウ',a:'yuki',hue:[0,1,0],crown:-60,sc:1.45,L:15,r:'B',hp:820,big:1,sp:[{t:'ゆきだまを なげた！',p:1.1,r:.25}],charge:{t:'おおきく いきを すいこんだ！',p:1.35,all:1,el:'ice',fx:'ice',f:'ふぶき'},weak:'fire'},
 karakuri:{n:'からくりキング',a:'golem',hue:[180,.7,.05],crown:-70,sc:1.35,L:17,r:'B',hp:1050,big:1,sp:[{t:'はぐるまを とばした！',p:.8,r:.3,all:1}],charge:{t:'からだの はぐるまが ぐるぐる まわりだした！',p:2.2,f:'からくりパンチ'},weak:'bolt'},
 frostia:{n:'フブキング',a:'pen',hue:[190,1,.08],crown:-60,sc:1.4,L:20,r:'B',hp:1500,big:1,sp:[{t:'つららおとしを となえた！',p:1.2,r:.3,el:'ice',fx:'ice'},{t:'ふぶきを となえた！',p:.75,r:.25,all:1,el:'ice',fx:'ice'}],charge:{t:'まわりが こおりついていく……',p:1.5,all:1,el:'ice',fx:'ice',f:'こおりの せかい'},heal:.025,weak:'fire'},
 goremoon:{n:'サンドロス',a:'golem',hue:[40,.8,.05],crown:-70,sc:1.35,L:26,r:'B',hp:2300,big:1,charge:{t:'りょうてを たかく あげた！',p:2.6,f:'だいちくだき'},sp:[{t:'いわを なげた！',p:1,r:.25,all:1}],weak:'ice'},
 sasorudo:{n:'サソリオン',a:'sasori',hue:[-90,1,-.05],crown:-46,sc:1.45,L:26,r:'B',hp:2600,big:1,sp:[{t:'どくばりで さした！',p:1.3,r:.3,poison:.9}],charge:{t:'しっぽを ふりかぶった！',p:2.4},weak:'ice'},
 magmadon:{n:'ボルカドラ',a:'dora',hue:[-150,1.4,-.05],crown:-60,sc:1.5,L:31,r:'B',hp:3200,big:1,sp:[{t:'マグマを はいた！',p:.85,r:.3,all:1,el:'fire',fx:'fire'}],charge:{t:'こうらが まっかに かがやいた！',p:1.6,all:1,el:'fire',fx:'fire',f:'ふんか'},weak:'ice'},
 yorufuku:{n:'ヨルフクロウ',a:'fukuro',hue:[-20,1.1,-.08],crown:-62,sc:1.45,L:18,r:'B',hp:1200,big:1,sp:[{t:'ねむりの はばたきを した！',p:.7,r:.3,all:1},{t:'するどい つめで ひっかいた！',p:1.25,r:.25}],charge:{t:'まんまるの つきを みあげた……',p:1.5,all:1,fx:'star',f:'つきの しずく'},weak:'light'},
 daioudako:{n:'ウズマキダコ',a:'tako',hue:[-20,1.2,0],crown:-60,sc:1.5,L:32,r:'B',hp:3400,big:1,multi:2,sp:[{t:'すみを ふきかけた！',p:.8,r:.25,all:1}],charge:{t:'8ほんの あしを ひろげた！',p:1.4,all:1,f:'うずまきなみ'},weak:'bolt'},
 kagenaito:{n:'つきのきし',a:'knight',hue:[190,.5,.1],crown:-62,sc:1.45,L:35,r:'B',hp:4400,big:1,charge:{t:'けんを ゆっくり かまえた……',p:2.8,f:'やみぎり'},counter:1,weak:'light'},
 hoshikurai:{n:'ほしくらい',a:'kage',hue:[60,1.1,-.05],crown:-64,sc:1.5,L:36,r:'B',hp:4400,big:1,multi:2,sp:[{t:'ほしの ひかりを すいとった！',p:.9,r:.3,all:1,fx:'star'},{t:'かげの つめで ひきさいた！',p:1.4,r:.2}],charge:{t:'くちを おおきく あけた……',p:1.7,all:1,fx:'star',f:'ほしのみこみ'},heal:.01,weak:'light'},
 meiga:{n:'ねむりのまじょ ネムリア',a:'majo',hue:[-60,1.1,-.1],crown:-64,sc:1.45,L:37,r:'B',hp:4300,big:1,sp:[{t:'いかずちを となえた！',p:1.25,r:.3,fx:'bolt'},{t:'ほのおのうずを となえた！',p:.85,r:.3,all:1,el:'fire',fx:'fire'}],charge:{t:'やみの まりょくを あつめている……',p:1.65,all:1,fx:'star',f:'やみのほうせき'},heal:.015,weak:'light'},
 guramu:{n:'よるのおう ノクス',a:'boss',hue:[-110,1,-.1],sc:1.2,L:39,r:'B',hp:5200,big:1,sp:[{t:'やみの ほのおを はいた！',p:.85,r:.3,all:1,el:'fire',fx:'fire'},{t:'いかずちを おとした！',p:1.3,r:.2,fx:'bolt'}],charge:{t:'りょうてに やみを あつめた……',p:1.7,all:1,fx:'star',f:'かげのあらし'},weak:'light'},
 guramu2:{n:'しんの ノクス',a:'kage',hue:[-80,1.2,-.05],crown:-64,sc:1.6,L:41,r:'B',hp:6800,big:1,multi:2,sp:[{t:'やみの ほのおを はいた！',p:.9,r:.3,all:1,el:'fire',fx:'fire'},{t:'つめで ひきさいた！',p:1.5,r:.2}],charge:{t:'せかいの かげが あつまっていく……',p:1.8,all:1,fx:'star',f:'しっこくの ほし'},weak:'light'},
 mamoribito:{n:'たいようの せいれい',a:'hoshi',hue:[20,1.3,.08],crown:-62,sc:1.5,L:44,r:'B',hp:8200,big:1,multi:2,sp:[{t:'ほしの ひかりを はなった！',p:.95,r:.3,all:1,fx:'star'}],charge:{t:'ほしの ちからを ためている……',p:1.9,all:1,fx:'star',f:'ギャラクシア'}},
 stelladora:{n:'にじいろドラゴン',a:'dora',hue:[120,1.3,.08],crown:-60,sc:1.55,L:47,r:'B',hp:9000,big:1,multi:2,sp:[{t:'ほしの いきを はいた！',p:1,r:.3,all:1,fx:'star'},{t:'しっぽで なぎはらった！',p:1.2,r:.2,all:1}],charge:{t:'ほしぞらが ゆがんで いく……',p:2,all:1,fx:'star',f:'スターブレス'}}
};
for(const id in EN){const e=EN[id],R=ROLE[e.r]||ROLE.n,L=e.L;
 e.a=e.a||id;
 if(e.r==='r'){Object.assign(e,{hp:8,atk:20+L,def:250,agi:200,exp:1800,g:60,flee:.5},e.rx||{});continue}
 const hp=Math.round((6+3.4*L)*R[0]);
 e.hp=e.hp||hp;e.atk=Math.round((3+2.6*L)*R[1]);e.def=Math.round((2+1.6*L)*R[2]);e.agi=Math.round((4+1.5*L)*R[3]);
 e.exp=Math.round(EXPL(L)*R[4]);e.g=Math.round((4+3.2*L)*R[5]);
 if(e.r==='B'){e.exp=Math.round(EXPL(L)*5);e.g=Math.round((4+3.2*L)*8)}
 if(e.r==='k')e.flee=.15;
}
const artOf=id=>EN[id].a;
const ZT={
 A:['poteri','chupi','mogu'],B:['chupi','mogu','moku','kinoko','hebi'],
 d1:['koumori','iwa','dkino','mogu'],
 C:['homu','ookami','kanicchi','moku'],c:['mhebi','koguma','habatan','ookami'],
 d2:['mayoi','fuwarin','komajo','habatan','koguma'],
 M:['numakura','dhebi','numagyo','norogame'],o1:['tsukinya','yukifuku','yurei','yookami'],
 d8:['haguruma','karayoroi','fuwarin','komajo','norogame'],
 D:['yukidarun','penpen','yookami','kooriko'],d:['penking','yukioni','sorakuji','tsurara','yookami'],
 d3:['tsurara','kooriiwa','yurei','yukioni','penking'],
 E:['sabocchi','sasorin','sunahebi','sunamogu'],e:['asasori','tsuchigo','sunamajo','munya'],
 d4:['tsuchigo','yoroimaru','iseki','munya','asasori'],
 F:['hinoko','chibidora','yougan','raigaru'],f:['dora','magmaiwa','hinotori','raigaru'],
 d5:['yougan','magmaiwa','honoki','dora','hinotori'],
 S:['umikura','shachimaru','kujira','takocchi'],T:['umikura','shachimaru','kujira','takocchi'],
 G:['kageokami','kageyu','kurokishi','yamimajo'],
 d6:['kageboushi','kagekishi','yorunya','madoushi','kurokishi'],
 N:['yorunya','madoushi','kagekishi','yamikage'],
 sky:['hoshikuzu','soradora','yamikage','hoshiwashi'],
 H:['hoshikuzu','soradora','yamikage','hoshiwashi','kagekishi']
};
const ZL={N:36,A:1,B:3,d1:5,C:8,c:10,d2:12,M:12,o1:16,d8:14,D:14,d:16,d3:18,E:19,e:22,d4:24,F:24,f:27,d5:28,S:28,T:29,G:31,d6:34,sky:37,H:40};
const ZN={A:['tsukipo','yofuku','chupi'],B:['tsukipo','yofuku','moku','hebi'],C:['yamikou','ookami','hotaru'],c:['yamikou','hotaru','koguma','ookami'],
 M:['hotaru','dhebi','tsukinya','numagyo'],D:['yukifuku','yookami','kooriko'],d:['yukifuku','tsukinya','yukioni','tsurara'],
 E:['sunafuku','sasorin','sunahebi'],e:['sunafuku','hoshisaso','munya','sunamajo'],F:['hifuku','chibidora','raigaru'],f:['hifuku','yorudora','hinotori'],
 S:['tsukikuji','umikura','shachimaru'],T:['tsukikuji','umikura','takocchi'],G:['kagefuku','kageyu','yamimajo'],H:['kagefuku','yorunya','yamikage','soradora'],N:['kagefuku','yorunya','yamikage','madoushi']};
const EVON={poteri:'ぽてりキング',chupi:'チュピバード',mogu:'ドリルもぐら',moku:'かみなりぐも',potedora:'ぽてドラゴン',tenshinya:'めがみにゃん'};
const evoLv=id=>Math.min(32,Math.max(15,EN[id].L+10));
for(const id of Object.keys(EN)){const e=EN[id];if(e.r==='B'||e.r==='r'||e.r==='k'||e.gacha)continue;
 const h=e.hue||[0,1,0];EN[id+'_e']=Object.assign({},e,{n:EVON[id]||('メガ'+e.n),evo:1,base:id,hue:[h[0]+25,Math.min(1.6,h[1]*1.15+.05),h[2]+.03],crown:e.crown||-56,sc:(e.sc||1)*1.12,L:e.L+6,night:0})}
const ZUKAN=Object.keys(EN);
const PSK={
 poteri:{n:'たいあたり',k:'power',mul:1.6},chupi:{n:'つつく',k:'multi'},mogu:{n:'あなほり',k:'power',mul:1.5},moku:{n:'あまぐも',k:'heal',b:10,m:2.2},
 kinoko:{n:'ほうしの こな',k:'stun',b:6,m:1.6,fx:'heal'},hebi:{n:'まきつき',k:'power',mul:1.7},koumori:{n:'ちょうおんぱ',k:'stun',b:5,m:1.8,fx:'bolt'},iwa:{n:'いわおとし',k:'power',mul:1.9},
 homu:{n:'ひのこ',k:'magic',b:8,m:2.6,fx:'fire'},ookami:{n:'かみつき',k:'multi'},kani:{n:'はさみうち',k:'multi'},moriguma:{n:'ベアーパンチ',k:'power',mul:2},
 washi:{n:'つむじかぜ',k:'magic',b:10,m:2.8,fx:'slash'},obake:{n:'おどかす',k:'stun',b:8,m:2.2,fx:'star'},majo:{n:'まほう',k:'magic',b:10,m:3.2,fx:'fire'},kurage:{n:'いやしの なみ',k:'healall',b:8,m:1.7},
 sakana:{n:'みずでっぽう',k:'magic',b:10,m:2.8,fx:'ice'},kame:{n:'こうらで まもる',k:'power',mul:1.8},yuki:{n:'ゆきだま',k:'magic',b:10,m:2.8,fx:'ice'},pen:{n:'すべりこみ',k:'multi'},
 munya:{n:'つきの ひかり',k:'heal',b:12,m:2.6},kujira:{n:'しおふき',k:'healall',b:10,m:2},sabo:{n:'トゲミサイル',k:'multi'},sasori:{n:'どくばり',k:'power',mul:2},
 golem:{n:'ちからいっぱい',k:'power',mul:2.2},knight:{n:'まもりの けん',k:'multi'},dora:{n:'ほのお',k:'magic',b:14,m:3.4,fx:'fire'},raigaru:{n:'かみなり',k:'stun',b:12,m:3,fx:'bolt'},
 tako:{n:'8ほんあし',k:'multi'},fukuro:{n:'ねむりの はね',k:'stun',b:8,m:2.2,fx:'star'},kage:{n:'かげうち',k:'power',mul:2.2},hoshi:{n:'ほしの いのり',k:'healall',b:14,m:2.4}
};
const canJoin=id=>!'Brk'.includes(EN[id].r)&&!EN[id].evo&&!EN[id].gacha&&PSK[artOf(id)];
const PARTYMAX=5;
// plus = はいごうで うまれた かいすう (★)。つよさが すこしずつ あがる
function palStats(p){const e=EN[p.id],R=ROLE[e.r]||ROLE.n,L=p.lv;
 const m=(e.evo?1.2:e.gacha?1.15:e.mix?1.12:1)*(1+.08*(p.plus||0));return{mhp:Math.round((14+5.6*L)*R[0]*m),atk:Math.round((7+3.9*L)*R[1]*m),def:Math.round((4+2.6*L)*R[2]*m),agi:Math.round((4+1.5*L)*R[3]*m)}}
function makePal(id,lv,plus=0){const p={id,lv,exp:NEED[lv],plus};Object.assign(p,palStats(p));p.hp=p.mhp;p.st={};return p}
const palName=p=>EN[p.id].n+(p.plus?'★'.repeat(Math.min(3,p.plus))+(p.plus>3?p.plus:''):'');

/* ==== 02_art.js ==== */
let HUE=null;const PCC=new Map();
function pc(hex){if(!HUE)return hex;const k=hex+HUE.join();if(PCC.has(k))return PCC.get(k);
 let h=hex.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');if(h.length!==6){PCC.set(k,hex);return hex}
 let r=parseInt(h.slice(0,2),16)/255,g=parseInt(h.slice(2,4),16)/255,b=parseInt(h.slice(4,6),16)/255;
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let H=0,S=0,L=(mx+mn)/2;
 if(mx!==mn){const d=mx-mn;S=L>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}
 let out=hex;
 if(!(L>.93||L<.14||(S<.12&&L>.8))){H=(H+HUE[0]+360)%360;S=clamp(S*HUE[1],0,1);L=clamp(L+HUE[2],0,1);
  const q=L<.5?L*(1+S):L+S-L*S,p=2*L-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
  const hx=v=>Math.round(v*255).toString(16).padStart(2,'0');out='#'+hx(f(H/360+1/3))+hx(f(H/360))+hx(f(H/360-1/3))}
 PCC.set(k,out);return out}
if(typeof CanvasRenderingContext2D!=='undefined'){for(const pr of['fillStyle','strokeStyle']){const D=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,pr);
 if(D&&D.set)Object.defineProperty(c,pr,{configurable:true,get(){return D.get.call(c)},set(v){D.set.call(c,HUE&&typeof v==='string'&&v[0]==='#'&&v!==OL?pc(v):v)}})}}
const OL='#2b2340',SKIN='#f6cfa6';
function ell(x,y,rx,ry,r=0){c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2)}
function fs(fill,lw=4){c.fillStyle=fill;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=OL;c.lineJoin='round';c.stroke()}}
function poly(pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function rr(x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function star(x,y,r,n=5){const p=[];for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,rr2=i%2?r*.45:r;p.push([x+Math.cos(a)*rr2,y+Math.sin(a)*rr2])}poly(p)}
function eye(x,y,r,col=OL){ell(x,y,r*.8,r);c.fillStyle=col;c.fill();ell(x-r*.25,y-r*.4,r*.32,r*.36);c.fillStyle='#fff';c.fill();ell(x+r*.25,y+r*.38,r*.15,r*.15);c.fill()}
function cheek(x,y,r){ell(x,y,r,r*.6);c.fillStyle='rgba(255,110,140,.55)';c.fill()}
function smile(x,y,w){c.beginPath();c.arc(x,y,w,.15*Math.PI,.85*Math.PI);c.lineWidth=3.5;c.strokeStyle=OL;c.lineCap='round';c.stroke()}
function shine(x,y,rx,ry){ell(x,y,rx,ry,-.5);c.fillStyle='rgba(255,255,255,.5)';c.fill()}
function mirror(f){f(1);c.save();c.scale(-1,1);f(-1);c.restore()}

function sword(len,blade,edge,guard,gw,grip){
 c.fillStyle=grip;c.fillRect(-1,0,2,4.2);ell(0,4.8,1.6,1.6);c.fillStyle=guard;c.fill();
 poly([[-1.8,-1],[1.8,-1],[1.8,-len+2.6],[0,-len],[-1.8,-len+2.6]]);c.fillStyle=blade;c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke();
 c.beginPath();c.moveTo(-.6,-2);c.lineTo(-.6,-len+2.8);c.lineWidth=.8;c.strokeStyle=edge;c.stroke();
 rr(-gw/2,-2,gw,2.4,1);c.fillStyle=guard;c.fill();c.lineWidth=.7;c.strokeStyle=OL;c.stroke();
}
function flames(top,bot,T,n=3){for(let i=0;i<n;i++){const k=((T*1.6+i/n)%1),y=bot+(top-bot)*k;c.globalAlpha=1-k*.6;
 ell(Math.sin(T*9+i*2)*1.6+(i%2?2:-2),y,1.6*(1-k*.5),2.6*(1-k*.5));c.fillStyle=i%2?'#ffcf3a':'#ff5b36';c.fill()}c.globalAlpha=1}
function sparkles(top,T,col='#fff',n=3){for(let i=0;i<n;i++){const ph=(T*1.3+i*.37)%1;if(ph>.5)continue;const s=Math.sin(ph*Math.PI*2)*2;
 const x=Math.sin(i*2.3)*4,y=top+i*5;c.fillStyle=col;star(x,y,s+.4,4);c.fill()}}
function axe(hcol,head,edge){
 c.fillStyle=hcol;rr(-1.1,-18,2.2,23,1);c.fill();c.lineWidth=.6;c.strokeStyle=OL;c.stroke();
 poly([[.6,-17.5],[6.5,-21],[8.5,-15],[6.5,-9],[.6,-12.5]]);c.fillStyle=head;c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke();
 c.beginPath();c.moveTo(6.5,-20.4);c.quadraticCurveTo(9,-15,6.5,-9.6);c.lineWidth=1.2;c.strokeStyle=edge;c.stroke();
}
function staff(col){c.fillStyle=col;rr(-1,-18,2,23,1);c.fill();c.lineWidth=.6;c.strokeStyle=OL;c.stroke()}
function drawWpn(k,T){
 c.lineJoin='round';c.lineCap='round';
 if(k==='club'){c.fillStyle='#7a4a22';c.fillRect(-1,-4,2,8);ell(0,-10,3.3,7);c.fillStyle='#a8743f';c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke();ell(-1,-12,.9,1.2);c.fillStyle='#6b4420';c.fill();ell(1.2,-8,.8,1);c.fill()}
 else if(k==='copper')sword(14,'#e0995a','#ffd9b3','#8c5a2b',7,'#5a3a1a');
 else if(k==='steel'){sword(17,'#e6edf7','#ffffff','#3d6fd6',9,'#2b2340');ell(0,-.8,1,1);c.fillStyle='#ff5b6b';c.fill()}
 else if(k==='flame'){sword(17,'#ff6a3a','#ffe14a','#8c1c1c',9,'#3a1a1a');flames(-19,-3,T,4)}
 else if(k==='ice'){sword(17,'#bfeeff','#ffffff','#5fb8e8',10,'#2a4f7a');poly([[-5,-1],[-6.5,-4],[-3.5,-2]]);c.fillStyle='#e8fbff';c.fill();poly([[5,-1],[6.5,-4],[3.5,-2]]);c.fill();sparkles(-16,T,'#ffffff',3)}
 else if(k==='light'){c.save();c.shadowColor='#ffe27a';c.shadowBlur=7;sword(20,'#fffbe6','#ffffff','#ffcf3a',8,'#7a5a1a');c.restore();
  mirror(()=>{poly([[3,-2],[8,-5],[6.5,-1.2]]);c.fillStyle='#ffcf3a';c.fill();c.lineWidth=.6;c.strokeStyle=OL;c.stroke()});sparkles(-18,T,'#fff6a0',3)}
 else if(k==='stoneaxe'){axe('#8c5a2b','#9a95a8','#c4c0d4');c.strokeStyle='#e6cf98';c.lineWidth=.9;c.beginPath();c.moveTo(-1.4,-15.5);c.lineTo(1.4,-13.5);c.moveTo(-1.4,-13.5);c.lineTo(1.4,-11.5);c.stroke()}
 else if(k==='ironaxe')axe('#5a3a1a','#b8c0cc','#ffffff');
 else if(k==='fireaxe'){axe('#3a1a1a','#e8502e','#ffcf3a');flames(-24,-12,T,3)}
 else if(k==='goldaxe'){c.save();c.shadowColor='#ffe27a';c.shadowBlur=6;axe('#7a5a1a','#ffcf3a','#fff6c8');c.restore();sparkles(-20,T,'#fff6a0',2)}
 else if(k==='woodstaff'){staff('#9a6a3e');c.beginPath();c.arc(1.6,-18.5,2.4,Math.PI*.9,Math.PI*2.4);c.lineWidth=2;c.strokeStyle='#7a4a22';c.stroke()}
 else if(k==='orbstaff'){staff('#5a3a7a');c.beginPath();c.moveTo(-2.6,-17);c.quadraticCurveTo(-3,-22,0,-24.5);c.moveTo(2.6,-17);c.quadraticCurveTo(3,-22,0,-24.5);c.lineWidth=1;c.strokeStyle='#c9a85c';c.stroke();
  c.save();c.shadowColor='#5fd0ff';c.shadowBlur=6+Math.sin(T*4)*3;ell(0,-20.5,3,3);c.fillStyle='#5fd0ff';c.fill();c.restore();ell(-1,-21.5,1,.8);c.fillStyle='#fff';c.fill()}
 else if(k==='thunder'){sword(18,'#fff36a','#ffffff','#2a4fa8',9,'#1a1a3a');c.strokeStyle='#3d6fd6';c.lineWidth=.9;c.beginPath();c.moveTo(0,-3);c.lineTo(-1,-7);c.lineTo(1,-9);c.lineTo(-1,-13);c.lineTo(.5,-16);c.stroke();
  if(Math.floor(T*6)%3===0){c.strokeStyle='#fff6a0';c.lineWidth=.8;c.beginPath();c.moveTo(2,-15);c.lineTo(5,-17);c.lineTo(3.5,-18);c.lineTo(6.5,-21);c.stroke()}}
 else if(k==='rainbow'){c.save();c.shadowColor='#ffb3f0';c.shadowBlur=8;const g=c.createLinearGradient(0,0,0,-22);['#ff5b6b','#ffb13b','#ffe14a','#5be07a','#5fb8ff','#a77bff'].forEach((col,i)=>g.addColorStop(i/5,col));sword(22,g,'#ffffff','#ffffff',11,'#7a5a9a');c.restore();sparkles(-20,T,'#ffffff',4)}
 else if(k==='earthaxe'){axe('#5a3a1a','#7bc35a','#e8ffd0');ell(4.5,-15,1.6,1.6);c.fillStyle='#a8743f';c.fill();ell(0,-19.5,2.2,1.6);c.fillStyle='#5fb043';c.fill()}
 else if(k==='rainbowstaff'){staff('#ffffff');c.save();c.shadowColor='#ffb3f0';c.shadowBlur=9;const g=c.createLinearGradient(-3,-24,3,-18);g.addColorStop(0,'#ff8ad8');g.addColorStop(.5,'#ffe14a');g.addColorStop(1,'#5fb8ff');ell(0,-21,3.6,3.6);c.fillStyle=g;c.fill();c.restore();c.beginPath();c.arc(0,-21,5.5,Math.PI*.9+T,Math.PI*1.6+T);c.lineWidth=.8;c.strokeStyle='#fff';c.stroke();sparkles(-26,T,'#ffffff',3)}
 else if(k==='stick'){c.fillStyle='#c99a62';rr(-1.2,-16,2.4,21,1.2);c.fill();c.lineWidth=.6;c.strokeStyle=OL;c.stroke()}
 else if(k==='mace'||k==='silvermace'){const col=k==='mace'?'#9aa3b5':'#e6f2ff';c.fillStyle='#5a3a1a';c.fillRect(-1,-12,2,16);ell(0,-15,4,4);c.fillStyle=col;c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke();for(let i=0;i<6;i++){const a=i/6*Math.PI*2;poly([[Math.cos(a)*3.5,-15+Math.sin(a)*3.5],[Math.cos(a+.25)*6,-15+Math.sin(a+.25)*6],[Math.cos(a+.5)*3.5,-15+Math.sin(a+.5)*3.5]]);c.fillStyle=col;c.fill()}if(k==='silvermace')sparkles(-20,T,'#dff4ff',2)}
 else if(k==='holy'){staff('#fff6dc');c.save();c.shadowColor='#fff6a0';c.shadowBlur=9;c.beginPath();c.arc(0,-21,4.2,0,Math.PI*2);c.lineWidth=1.6;c.strokeStyle='#ffcf3a';c.stroke();ell(0,-21,1.8,1.8);c.fillStyle='#bfeeff';c.fill();c.restore();sparkles(-27,T,'#fff6a0',3)}
 else if(k==='starstaff'){staff('#efe6c8');c.save();c.shadowColor='#ffe27a';c.shadowBlur=8;c.translate(0,-21.5);c.rotate(Math.sin(T*2)*.2);star(0,0,5);c.fillStyle='#ffe14a';c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke();c.restore();sparkles(-26,T,'#fff6a0',3)}
}

function drawHelm(h,dir){
 if(!h)return;
 if(h===1){c.beginPath();c.ellipse(0,-28.5,10,6.5,0,Math.PI,0);c.closePath();c.fillStyle='#a8743f';c.fill();c.lineWidth=.9;c.strokeStyle=OL;c.stroke();
  ell(dir===1?4:0,-28.5,dir===1?8:11.5,2);c.fillStyle='#8c5a2b';c.fill();c.stroke();ell(-2,-33,1.4,1);c.fillStyle='#d9a86a';c.fill();return}
 const met=h===2?'#b8c0cc':'#ffd23f',dk=h===2?'#7d8596':'#d69a1a';
 if(h===3){c.save();c.shadowColor='#ffe27a';c.shadowBlur=6}
 c.beginPath();c.ellipse(0,-28,10.4,8,0,Math.PI,0);c.lineTo(10.4,-26);c.lineTo(-10.4,-26);c.closePath();c.fillStyle=met;c.fill();c.lineWidth=.9;c.strokeStyle=OL;c.stroke();
 if(h===3)c.restore();
 c.fillStyle=dk;c.fillRect(-10.4,-27.5,20.8,1.8);
 if(dir!==0){c.fillStyle=dk;c.fillRect(dir===1?5:-1,-27,2,4)}
 if(h===2){mirror(()=>{poly([[8,-31],[13,-38],[11,-30]]);c.fillStyle='#fff3dc';c.fill();c.lineWidth=.7;c.strokeStyle=OL;c.stroke()})}
 else{mirror(()=>{poly([[9,-30],[16,-36],[15,-32],[18,-31],[11,-28]]);c.fillStyle='#ffffff';c.fill();c.lineWidth=.7;c.strokeStyle=OL;c.stroke()});ell(0,-34,1.6,1.6);c.fillStyle='#5fb8ff';c.fill()}
}
function drawShield(s){
 if(!s)return;
 if(s===1){ell(0,0,5,5.6);c.fillStyle='#a8743f';c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();ell(0,0,3.4,4);c.lineWidth=.8;c.strokeStyle='#6b4420';c.stroke();ell(0,0,1.2,1.2);c.fillStyle='#d9d3e8';c.fill();return}
 const met=s===2?'#b8c0cc':'#ffe9a0',dk=s===2?'#4c7be2':'#ffcf3a';
 if(s===3){c.save();c.shadowColor='#ffe27a';c.shadowBlur=7}
 c.beginPath();c.moveTo(-5.5,-6);c.lineTo(5.5,-6);c.lineTo(5.5,0);c.quadraticCurveTo(5,5,0,8);c.quadraticCurveTo(-5,5,-5.5,0);c.closePath();c.fillStyle=met;c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();
 if(s===3)c.restore();
 c.fillStyle=dk;c.fillRect(-1,-5,2,11);c.fillRect(-4.5,-3,9,2);
 if(s===3){ell(0,-2,1.8,1.8);c.fillStyle='#ff5b8a';c.fill()}
}
const heroLook=()=>(typeof P!=='undefined'&&P&&P.look)||{hair:0,band:0};
function drawPerson(o,opt={}){
 const dir=opt.dir??2;
 if(dir===3){c.save();c.scale(-1,1);drawPerson(o,{...opt,dir:1});c.restore();return}
 const ALK=ARMORS[o.a||0].lk,C=CH[o.id],T=opt.T||0,step=opt.moving?Math.sin(T*16):0,wp=WPN[o.id][o.w]||WPN[o.id][0];
 const body=o.a?ARMORS[o.a].col:C.col,plus=plusOf(o);
 c.save();c.scale(C.sz,C.sz);
 ell(0,0,9,3);c.fillStyle='rgba(0,0,0,.22)';c.fill();
 const hand=dir===1?[4.5,-12]:dir===2?[8.5,-12]:[-8.5,-12];
 let ang=dir===0?-.35:.35;
 if(opt.swing>=0)ang=-1.5+opt.swing*3.1;else if(opt.cast)ang=-.1;
 const weapon=()=>{if(wp.k==='none')return;c.save();c.translate(hand[0],hand[1]);c.rotate(ang);if(o.id==='gou'&&opt.swing<0&&!opt.cast)c.rotate(.15);
  if(plus){c.shadowColor=['','rgba(255,255,255,.95)','#6fd0ff','#ffd23f'][plus];c.shadowBlur=3+plus*3}
  drawWpn(wp.k,T);c.restore();
  if(plus===3){c.save();c.translate(hand[0],hand[1]);c.rotate(ang);sparkles(-22,T*1.4,'#ffe27a',3);c.restore()}};
 const fist=()=>{ell(hand[0],hand[1],2.3,2.3);c.fillStyle=SKIN;c.fill();c.lineWidth=.7;c.strokeStyle=OL;c.stroke()};
 const shieldAt=(x,y)=>{if(!o.s)return;c.save();c.translate(x,y);drawShield(SHIELDS[o.s].lk);c.restore()};
 if(dir===0){weapon();fist()}
 if(dir===1)shieldAt(-6,-12);
 const l1=step>0?step*2:0,l2=step<0?-step*2:0;
 c.fillStyle='#4a2f1d';
 if(ROBE(o.id)){c.fillRect(-4,-5-l1,3,5);c.fillRect(1,-5-l2,3,5)}
 else{rr(-5,-8-l1,4,8,1.5);c.fill();rr(1,-8-l2,4,8,1.5);c.fill()}
 if(ROBE(o.id)){poly([[-6,-18],[6,-18],[9,-3],[-9,-3]]);c.fillStyle=body;c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();
  if(o.id==='sora'&&!o.a){c.fillStyle='#3f8fd6';c.fillRect(-4,-18,2.4,14);c.fillRect(1.6,-18,2.4,14);c.fillStyle='#ffcf3a';c.fillRect(-4,-6,2.4,1.4);c.fillRect(1.6,-6,2.4,1.4)}}
 else{rr(-7,-18.5,14,12,4);c.fillStyle=body;c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke()}
 const lk=heroLook();
 if(o.a===0&&o.id!=='sora'){c.fillStyle=o.id==='hero'?BANDC[lk.band||0]:o.id==='gou'?'#5a3a1a':'#ffcf3a';c.fillRect(-7,-10,14,1.8)}
 if(ALK===1){c.fillStyle='#8c6a3a';c.fillRect(-7,-10,14,1.6);c.fillStyle='#b9ab8a';c.fillRect(-2,-18,4,2)}
 if(ALK===2){c.fillStyle='#5a3a1a';c.fillRect(-7,-10.2,14,2);c.fillStyle='#ffcf3a';c.fillRect(-1.2,-10.4,2.4,2.4);c.strokeStyle='#d9a86a';c.lineWidth=.6;c.beginPath();c.moveTo(-4,-17);c.lineTo(-4,-11);c.moveTo(4,-17);c.lineTo(4,-11);c.stroke()}
 if(ALK===3){mirror(()=>{ell(6.5,-16.5,3.6,3);c.fillStyle='#c7cfdc';c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke()});c.strokeStyle='#6d7488';c.lineWidth=.8;c.beginPath();c.moveTo(-4,-13);c.quadraticCurveTo(0,-11,4,-13);c.stroke()}
 if(ALK===4){c.save();c.shadowColor='#ffe27a';c.shadowBlur=5;rr(-5.5,-17,11,9,3);c.lineWidth=1.3;c.strokeStyle='#ffcf3a';c.stroke();c.restore();mirror(()=>{ell(6.5,-16.5,3.4,2.8);c.fillStyle='#ffcf3a';c.fill();c.lineWidth=.7;c.strokeStyle=OL;c.stroke()});ell(0,-13,1.6,1.6);c.fillStyle='#ff5b8a';c.fill()}
 ell(0,-25,9,8);c.fillStyle=SKIN;c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();
 const helm=o.h&&o.id!=='lili';
 if(o.id==='hero'){
  c.fillStyle=HAIRC[lk.hair||0];
  if(dir===0){ell(0,-26,9.6,8);c.fill()}
  else{c.beginPath();c.ellipse(0,-28,9.6,6,0,Math.PI,0);c.fill();if(!helm){poly([[-8,-29],[-11,-34],[-4,-32]]);c.fill();poly([[-2,-33],[1,-37],[3,-33]]);c.fill();poly([[5,-32],[10,-34],[8,-28]]);c.fill()}}
  if(!helm){c.fillStyle=BANDC[lk.band||0];c.fillRect(-9,-28,18,2)}
 }else if(o.id==='gou'){
  c.fillStyle='#e0702e';
  if(dir===0){ell(0,-26,9.6,8);c.fill()}
  else{c.beginPath();c.ellipse(0,-28,9.6,5.5,0,Math.PI,0);c.fill();if(!helm)for(let i=-2;i<=2;i++){poly([[i*3.6-2.4,-31],[i*4.2,-38+Math.abs(i)],[i*3.6+2.4,-31]]);c.fill()}
   c.fillStyle='#a8461e';c.fillRect(dir===1?1:-6,-24.5-4,dir===1?6:4,1.6);if(dir!==1)c.fillRect(2,-28.5,4,1.6)}
 }else if(o.id==='sora'){
  c.fillStyle='#3a2a1a';
  if(dir===0){ell(0,-25,9.6,8.5);c.fill()}else{c.beginPath();c.ellipse(0,-27,9.6,5.5,0,Math.PI,0);c.fill();ell(dir===1?-7:-8.5,-24,2.4,4);c.fill();if(dir===2){ell(8.5,-24,2.4,4);c.fill()}}
  if(!helm){c.beginPath();c.moveTo(-7.5,-30);c.quadraticCurveTo(-7,-38,0,-40);c.quadraticCurveTo(7,-38,7.5,-30);c.closePath();c.fillStyle='#3f8fd6';c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke();c.fillStyle='#ffcf3a';c.fillRect(-7.5,-31.5,15,2);ell(0,-35,1.6,1.6);c.fill()}
 }else{
  c.fillStyle='#f6d36b';
  if(dir===0){ell(0,-23,9.6,9);c.fill()}else{ell(-8,-21,3.2,6.5);c.fill();if(dir===2){ell(8,-21,3.2,6.5);c.fill()}c.beginPath();c.ellipse(0,-27,9.4,5,0,Math.PI,0);c.fill()}
  ell(0,-30.5,13,3.4);c.fillStyle='#5a3399';c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke();
  c.beginPath();c.moveTo(-7,-31);c.lineTo(7,-31);c.quadraticCurveTo(4,-38,2,-42);c.quadraticCurveTo(6,-45,9,-44);c.quadraticCurveTo(2,-48,-1,-44);c.closePath();c.fillStyle='#6a3fb0';c.fill();c.stroke();
  c.fillStyle='#ffcf3a';c.fillRect(-6.5,-33.5,13,2);
 }
 if(helm)drawHelm(HELMS[o.h].lk,dir,HELMS[o.h].col);
 if(dir===2){c.fillStyle=OL;rr(-4.6,-25.5,2.2,3.4,1);c.fill();rr(2.4,-25.5,2.2,3.4,1);c.fill();ell(-5.5,-21.5,2,1.2);c.fillStyle='rgba(255,110,140,.5)';c.fill();ell(5.5,-21.5,2,1.2);c.fill()}
 else if(dir===1){c.fillStyle=OL;rr(3.4,-25.5,2.2,3.4,1);c.fill();ell(4.5,-21.5,2,1.2);c.fillStyle='rgba(255,110,140,.5)';c.fill()}
 if(dir===2)shieldAt(-8.5,-11);
 if(dir===0)shieldAt(0,-13);
 if(dir!==0){weapon();fist()}
 if(opt.cast){sparkles(hand[1]-20,T*2,'#fff6a0',3)}
 c.restore();
}
/* ---------- モンスター ---------- */
const MON={
 fukuro(t){
  const f=Math.sin(t*6)*.18;
  c.save();c.translate(-46,8);c.rotate(.35+f);ell(0,0,14,30);fs('#7a5a3c');c.restore();
  c.save();c.translate(46,8);c.rotate(-.35-f);ell(0,0,14,30);fs('#7a5a3c');c.restore();
  mirror(()=>{poly([[-30,-40],[-22,-62],[-12,-42]]);fs('#8d6a48',3.5)});
  ell(0,4,46,52);fs('#9b7650');
  ell(0,20,30,32);c.fillStyle='#e8d3a8';c.fill();
  for(let i=0;i<3;i++){c.beginPath();c.arc(-10+i*10,16+i%2*10,5,.1*Math.PI,.9*Math.PI);c.lineWidth=2.5;c.strokeStyle='#b8996a';c.stroke()}
  mirror(()=>{ell(-18,-16,15,15);c.fillStyle='#fff6d8';c.fill();c.lineWidth=3;c.strokeStyle=OL;c.stroke()});
  eye(-18,-16,8,'#3a2a14');eye(18,-16,8,'#3a2a14');
  poly([[-7,-4],[7,-4],[0,8]]);fs('#ffb13b',3);
  mirror(()=>{c.beginPath();c.moveTo(-14,54);c.lineTo(-14,62);c.moveTo(-20,62);c.lineTo(-8,62);c.lineWidth=4;c.strokeStyle='#ff9d2e';c.lineCap='round';c.stroke()});
  shine(-24,-30,9,5);
 },
 poteri(t){
  mirror(()=>{ell(22,52,15,8);fs('#5aa63a')});
  ell(0,10,52,46);fs('#a3e374');shine(-22,-14,14,8);
  c.beginPath();c.moveTo(0,-34);c.quadraticCurveTo(3,-48,0,-56);c.lineWidth=9;c.strokeStyle=OL;c.stroke();c.lineWidth=4;c.strokeStyle='#3f8a2a';c.stroke();
  const sw=Math.sin(t*3)*.12;
  c.save();c.translate(0,-56);c.rotate(sw);
  mirror(()=>{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(14,-26,34,-12);c.quadraticCurveTo(18,4,0,0);fs('#5fc44a',3.5)});
  c.restore();
  eye(-17,4,9);eye(17,4,9);cheek(-33,18,7);cheek(33,18,7);smile(0,14,8);
 },
 chupi(t){
  const f=Math.sin(t*10)*.25;
  c.save();c.translate(-44,12);c.rotate(.5+f);ell(0,0,13,22);fs('#68b9ef');c.restore();
  c.save();c.translate(44,12);c.rotate(-.5-f);ell(0,0,13,22);fs('#68b9ef');c.restore();
  mirror(()=>{c.beginPath();c.moveTo(12,50);c.lineTo(12,60);c.moveTo(12,60);c.lineTo(4,64);c.moveTo(12,60);c.lineTo(20,64);c.lineWidth=4;c.strokeStyle='#ff9d2e';c.lineCap='round';c.stroke()});
  ell(0,6,48,48);fs('#94d6ff');
  ell(0,22,30,25);c.fillStyle='#effaff';c.fill();
  shine(-22,-18,12,7);
  c.beginPath();c.moveTo(-4,-40);c.quadraticCurveTo(-10,-62,4,-60);c.quadraticCurveTo(-2,-52,6,-42);fs('#94d6ff',3.5);
  eye(-17,-6,9);eye(17,-6,9);cheek(-31,10,6);cheek(31,10,6);
  poly([[-9,6],[9,6],[0,18]]);fs('#ffb13b',3);
 },
 moku(t){
  const Q=[[-32,4,25],[32,4,25],[0,-22,30],[-18,26,23],[18,26,23],[-22,-14,20],[22,-14,20],[0,8,34]];
  Q.forEach(([x,y,r])=>{ell(x,y,r,r);c.lineWidth=9;c.strokeStyle=OL;c.stroke()});
  Q.forEach(([x,y,r])=>{ell(x,y,r,r);c.fillStyle='#f6f2ff';c.fill()});
  shine(-28,-14,10,6);
  mirror(()=>{c.beginPath();c.arc(26,-30,9,Math.PI*.9,Math.PI*2.3);c.lineWidth=5;c.strokeStyle='#c9a85c';c.lineCap='round';c.stroke()});
  ell(0,10,24,20);fs('#b9a6ea',3.5);
  eye(-9,7,5.5);eye(9,7,5.5);cheek(-15,17,4);cheek(15,17,4);
  mirror(()=>{ell(14,50,8,6);fs('#b9a6ea',3)});
 },
 homu(t){
  const s=Math.sin(t*4)*4;
  c.beginPath();c.moveTo(20,36);c.quadraticCurveTo(66,40,56,-4+s);c.quadraticCurveTo(50,20,22,22);fs('#ffa04a');
  const fl=1+Math.sin(t*12)*.08;
  c.save();c.translate(56,-8+s);c.scale(fl,fl);
  c.beginPath();c.moveTo(-12,6);c.quadraticCurveTo(-14,-14,0,-30);c.quadraticCurveTo(4,-16,12,-20);c.quadraticCurveTo(18,0,8,10);c.quadraticCurveTo(0,14,-12,6);fs('#ff5b36',3.5);
  c.beginPath();c.moveTo(-5,5);c.quadraticCurveTo(-6,-8,1,-16);c.quadraticCurveTo(8,-4,5,6);c.closePath();c.fillStyle='#ffe14a';c.fill();
  c.restore();
  mirror(()=>{ell(16,54,9,7);fs('#ffa04a',3.5)});
  ell(0,32,30,24);fs('#ffa04a');ell(0,38,16,14);c.fillStyle='#fff1d6';c.fill();
  mirror(()=>{poly([[36,-20],[30,-62],[8,-38]]);fs('#ffa04a');poly([[30,-26],[27,-50],[15,-38]]);c.fillStyle='#fff1d6';c.fill()});
  ell(0,-10,40,33);fs('#ffa04a');shine(-20,-28,11,6);
  ell(0,6,19,12);c.fillStyle='#fff1d6';c.fill();
  ell(0,-1,4.5,3.5);c.fillStyle=OL;c.fill();
  eye(-16,-14,8);eye(16,-14,8);cheek(-30,0,6);cheek(30,0,6);smile(0,4,5);
 },
 kurage(t){
  for(let i=-3;i<=3;i++){
   const x0=i*12;c.beginPath();c.moveTo(x0,20);
   for(let k=1;k<=4;k++){c.lineTo(x0+Math.sin(t*4+i+k)*5,20+k*11)}
   c.lineCap='round';c.lineJoin='round';c.lineWidth=12;c.strokeStyle=OL;c.stroke();c.lineWidth=6;c.strokeStyle='#f7a6d6';c.stroke();
  }
  c.beginPath();c.moveTo(-52,22);c.bezierCurveTo(-56,-58,56,-58,52,22);c.quadraticCurveTo(0,36,-52,22);fs('#ffc8ea');
  [[-30,-18,6],[28,-24,5],[6,-36,4]].forEach(([x,y,r])=>{ell(x,y,r,r);c.fillStyle='#ff9fd2';c.fill()});
  shine(-24,-26,12,7);
  eye(-16,0,8);eye(16,0,8);cheek(-30,12,6);cheek(30,12,6);smile(0,9,6);
 },
 iwa(t){
  mirror(()=>{ell(58,20,13,11);fs('#8f8aa3')});
  poly([[-50,44],[-58,4],[-36,-36],[0,-50],[38,-40],[58,-2],[50,44]]);fs('#aaa6bd');
  poly([[-36,-36],[0,-50],[38,-40],[14,-28],[-14,-30]]);c.fillStyle='#c4c0d4';c.fill();
  c.beginPath();c.moveTo(-40,30);c.lineTo(-28,20);c.lineTo(-30,8);c.moveTo(34,34);c.lineTo(26,22);c.lineWidth=3;c.strokeStyle='#6d6884';c.stroke();
  c.beginPath();c.moveTo(-12,-46);c.quadraticCurveTo(0,-62,16,-46);c.closePath();fs('#7bc35a',3);
  eye(-17,0,8);eye(17,0,8);
  mirror(()=>{c.beginPath();c.moveTo(8,-14);c.lineTo(26,-10);c.lineWidth=4;c.strokeStyle=OL;c.lineCap='round';c.stroke()});
  c.beginPath();c.moveTo(-6,20);c.lineTo(6,20);c.lineWidth=4;c.stroke();
 },
 munya(t){
  const f=Math.sin(t*8)*.2;
  mirror(()=>{c.save();c.translate(30,0);c.rotate(-f);c.beginPath();c.moveTo(0,-6);c.lineTo(50,-34);c.lineTo(46,0);c.lineTo(36,-4);c.lineTo(32,18);c.lineTo(20,10);c.lineTo(0,18);c.closePath();fs('#5a3e8f');c.restore()});
  mirror(()=>{poly([[34,-14],[30,-56],[6,-34]]);fs('#8a64c8');poly([[28,-22],[26,-46],[14,-34]]);c.fillStyle='#ffb3d9';c.fill()});
  ell(0,8,42,40);fs('#8a64c8');shine(-20,-12,11,6);
  ell(0,28,22,16);c.fillStyle='#c7b0ef';c.fill();
  c.beginPath();c.arc(0,-20,9,Math.PI*.15,Math.PI*1.85);c.arc(4,-20,7,Math.PI*1.75,Math.PI*.25,true);c.closePath();c.fillStyle='#ffe27a';c.fill();
  eye(-16,2,9,'#2b2340');eye(16,2,9,'#2b2340');
  mirror(()=>{poly([[5,17],[10,17],[7.5,24]]);c.fillStyle='#fff';c.fill()});
  cheek(-30,16,6);cheek(30,16,6);
 },
 kujira(t){
  c.save();c.translate(52,-4);c.rotate(Math.sin(t*3)*.15);
  c.beginPath();c.moveTo(-6,10);c.quadraticCurveTo(12,0,14,-24);c.quadraticCurveTo(22,-10,34,-26);c.quadraticCurveTo(30,6,4,22);c.closePath();fs('#4f9be6');c.restore();
  ell(-4,12,62,40);fs('#5fadf2');
  c.save();ell(-4,12,62,40);c.clip();ell(-8,46,52,24);c.fillStyle='#e8f6ff';c.fill();
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(-40+i*14,30);c.lineTo(-36+i*14,44);c.lineWidth=2;c.strokeStyle='#b9dcf6';c.stroke()}c.restore();
  ell(-4,12,62,40);c.lineWidth=4;c.strokeStyle=OL;c.stroke();
  shine(-26,-12,14,7);
  ell(-14,40,13,7,.5);fs('#4f9be6',3.5);
  eye(-38,6,9);cheek(-46,20,6);smile(-48,16,7);
  const s=(t*2)%1;
  [[-10,-34],[-18,-42],[-2,-44]].forEach(([x,y])=>{ell(x,y-s*8,5,6);fs('#bfe6ff',2.5)});
 },
 moriguma(t){
  mirror(()=>{ell(36,-46,15,15);fs('#9a6a3e');ell(36,-46,8,8);c.fillStyle='#ecc196';c.fill()});
  mirror(()=>{c.save();c.translate(54,22);c.rotate(-.3+Math.sin(t*3)*.08);ell(0,0,15,22);fs('#8a5c32');c.restore()});
  mirror(()=>{ell(26,60,17,10);fs('#8a5c32')});
  ell(0,10,56,54);fs('#a8743f');shine(-26,-24,14,8);
  ell(0,30,34,28);c.fillStyle='#ecc89e';c.fill();
  c.beginPath();c.moveTo(0,18);c.quadraticCurveTo(-14,30,0,46);c.quadraticCurveTo(14,30,0,18);fs('#6fbf4a',3);
  ell(0,-2,19,13);c.fillStyle='#f4dcbc';c.fill();
  ell(0,-8,7,5);c.fillStyle=OL;c.fill();
  smile(0,-2,6);
  eye(-19,-18,8);eye(19,-18,8);
  mirror(()=>{c.beginPath();c.moveTo(10,-32);c.lineTo(28,-28);c.lineWidth=4;c.strokeStyle=OL;c.lineCap='round';c.stroke()});
  cheek(-34,-4,6);cheek(34,-4,6);
  ell(-20,-56,5,9);fs('#fff2e0',3);
  c.beginPath();c.ellipse(-20,-62,15,10,0,Math.PI,0);c.closePath();fs('#e2574c',3.5);
  [[-26,-66],[-14,-64]].forEach(([x,y])=>{ell(x,y,2.5,2.5);c.fillStyle='#fff';c.fill()});
 },
 raigaru(t){
  const fl=Math.floor(t*8)%2;
  poly([[24,30],[60,14],[48,8],[74,-22],[50,-16],[58,-42],[34,-4],[46,-2],[20,20]]);fs('#fff36a');
  mirror(()=>{ell(22,58,14,9);fs('#f5b800')});
  ell(0,26,40,34);fs('#ffcf2a');
  ell(0,34,22,22);c.fillStyle='#fff8e0';c.fill();
  mirror(()=>{c.beginPath();c.moveTo(38,16);c.lineTo(28,20);c.moveTo(39,30);c.lineTo(28,32);c.lineWidth=4;c.strokeStyle=OL;c.lineCap='round';c.stroke()});
  mirror(()=>{poly([[42,-36],[36,-74],[12,-54]]);fs('#ffcf2a');poly([[36,-44],[33,-64],[20,-52]]);c.fillStyle='#ffb3c8';c.fill()});
  ell(0,-22,48,38);fs('#ffcf2a');shine(-24,-42,12,7);
  c.beginPath();c.moveTo(-8,-58);c.lineTo(-4,-46);c.moveTo(0,-60);c.lineTo(0,-46);c.moveTo(8,-58);c.lineTo(4,-46);c.lineWidth=4;c.strokeStyle=OL;c.lineCap='round';c.stroke();
  mirror(()=>{c.beginPath();c.moveTo(34,-16);c.lineTo(48,-20);c.moveTo(34,-6);c.lineTo(48,-4);c.lineWidth=4;c.stroke()});
  ell(0,-6,19,12);c.fillStyle='#fff8e0';c.fill();
  poly([[-5,-12],[5,-12],[0,-6]]);c.fillStyle=OL;c.fill();
  mirror(()=>{poly([[5,0],[10,0],[7.5,7]]);c.fillStyle='#fff';c.fill()});
  eye(-19,-26,9,'#2a4fa8');eye(19,-26,9,'#2a4fa8');
  mirror(()=>{c.beginPath();c.moveTo(8,-40);c.lineTo(30,-36);c.lineWidth=4.5;c.strokeStyle=OL;c.lineCap='round';c.stroke()});
  if(fl){c.strokeStyle='#fff36a';c.lineWidth=3;[[-66,-30],[64,-60],[-58,40]].forEach(([x,y])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+8,y+8);c.lineTo(x+2,y+10);c.lineTo(x+10,y+20);c.stroke()})}
 },
 koumori(t){
  const f=Math.sin(t*14)*.35;
  mirror(()=>{c.save();c.translate(24,-4);c.rotate(-f);c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(30,-40,58,-18);c.quadraticCurveTo(50,-10,52,0);c.quadraticCurveTo(42,-6,38,6);c.quadraticCurveTo(28,0,24,12);c.quadraticCurveTo(12,4,0,10);c.closePath();fs('#4a3a7a');c.restore()});
  mirror(()=>{poly([[14,-24],[26,-58],[30,-20]]);fs('#6b5aa8');poly([[18,-28],[25,-48],[26,-26]]);c.fillStyle='#ffb3d9';c.fill()});
  ell(0,4,34,32);fs('#6b5aa8');shine(-14,-12,9,5);
  ell(0,16,20,14);c.fillStyle='#b9a6ea';c.fill();
  eye(-12,0,7,'#c8173d');eye(12,0,7,'#c8173d');
  mirror(()=>{poly([[3,14],[8,14],[5.5,21]]);c.fillStyle='#fff';c.fill()});
  smile(0,10,7);
 },
 dora(t){
  const s=Math.sin(t*3)*4;
  c.beginPath();c.moveTo(30,40);c.quadraticCurveTo(80,50,74,10+s);c.quadraticCurveTo(64,30,34,24);fs('#2fa89a');
  poly([[74,10+s],[88,0+s],[80,18+s]]);fs('#7fe0d0',3);
  mirror(()=>{c.save();c.translate(38,8);c.rotate(-.3+Math.sin(t*4)*.15);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(26,-34,48,-26);c.quadraticCurveTo(36,-14,40,0);c.quadraticCurveTo(24,-6,0,12);c.closePath();fs('#7fe0d0');c.restore()});
  mirror(()=>{ell(22,62,14,9);fs('#2fa89a')});
  ell(0,32,44,34);fs('#3fc0b0');ell(0,40,26,24);c.fillStyle='#e8fff4';c.fill();
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(-16,28+i*10);c.quadraticCurveTo(0,32+i*10,16,28+i*10);c.lineWidth=2;c.strokeStyle='#b9ead8';c.stroke()}
  mirror(()=>{poly([[16,-46],[22,-74],[30,-42]]);fs('#ffe9a8',3.5)});
  mirror(()=>{poly([[34,-30],[52,-38],[40,-18]]);fs('#7fe0d0',3.5)});
  ell(0,-22,40,32);fs('#3fc0b0');shine(-20,-38,11,6);
  ell(0,-6,22,14);c.fillStyle='#bff2e6';c.fill();
  mirror(()=>{ell(7,-10,2.5,2);c.fillStyle=OL;c.fill()});
  eye(-17,-26,8.5);eye(17,-26,8.5);cheek(-30,-12,6);cheek(30,-12,6);smile(0,-2,6);
 },
 boss(t){
  const f=Math.sin(t*2)*.08;
  mirror(()=>{c.save();c.translate(36,-10);c.rotate(-f);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(40,-70,90,-56);c.quadraticCurveTo(78,-36,86,-20);c.quadraticCurveTo(66,-24,64,-2);c.quadraticCurveTo(44,-10,38,14);c.quadraticCurveTo(20,4,0,20);c.closePath();fs('#3a2560');c.restore()});
  mirror(()=>{ell(26,62,16,10);fs('#5a359c')});
  ell(0,24,58,50);fs('#6a3fb0');
  ell(0,36,34,34);c.fillStyle='#e3c8ff';c.fill();
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(-22,22+i*14);c.quadraticCurveTo(0,28+i*14,22,22+i*14);c.lineWidth=2.5;c.strokeStyle='#bf9fe6';c.stroke()}
  mirror(()=>{ell(54,22,12,14);fs('#6a3fb0')});
  mirror(()=>{c.beginPath();c.moveTo(22,-62);c.quadraticCurveTo(46,-80,40,-104);c.quadraticCurveTo(56,-84,34,-54);c.closePath();fs('#ffe9a8')});
  ell(0,-40,46,36);fs('#6a3fb0');shine(-22,-58,12,6);
  poly([[-20,-74],[-22,-92],[-10,-82],[0,-96],[10,-82],[22,-92],[20,-74]]);fs('#ffcf3a',3.5);
  ell(0,-84,3.5,3.5);c.fillStyle='#ff3b6b';c.fill();
  ell(0,-24,24,14);c.fillStyle='#8d63d1';c.fill();
  eye(-18,-44,10,'#c8173d');eye(18,-44,10,'#c8173d');
  mirror(()=>{c.beginPath();c.moveTo(6,-60);c.lineTo(28,-54);c.lineWidth=4.5;c.strokeStyle=OL;c.lineCap='round';c.stroke()});
  c.beginPath();c.moveTo(-14,-22);c.quadraticCurveTo(0,-12,14,-22);c.lineWidth=3.5;c.stroke();
  mirror(()=>{poly([[6,-19],[12,-19],[9,-11]]);c.fillStyle='#fff';c.fill()});
 }
};

function drawMon(id,t){const e=EN[id];HUE=e.hue||null;try{MON[e.a](t)}finally{HUE=null}
 const cy=e.crown;if(cy){poly([[-18,cy+12],[-20,cy-6],[-9,cy+2],[0,cy-10],[9,cy+2],[20,cy-6],[18,cy+12]]);fs('#ffcf3a',3);ell(0,cy+3,3,3);c.fillStyle='#ff3b6b';c.fill()}}

function drawPiyo(st,t,fly){
 if(st<=0){const w=Math.sin(t*3)*.12;c.save();c.rotate(w);ell(0,0,26,32);fs('#fff8e6');
  c.beginPath();c.moveTo(-24,-2);c.lineTo(-12,-10);c.lineTo(-2,-2);c.lineTo(8,-10);c.lineTo(18,-2);c.lineTo(25,-6);c.lineWidth=3;c.strokeStyle='#ffb84d';c.stroke();
  for(const[x,y]of[[-10,12],[8,16],[12,-18]]){ell(x,y,4,4);c.fillStyle='#8fd0ff';c.fill()}shine(-10,-16,7,4);c.restore();return}
 const big=st>=3,col=st>=4?'#ffd94a':st>=3?'#ffe27a':'#fff07a',wing=st>=4?'#ff9f3a':'#ffd23a';
 const f=Math.sin(t*(fly?9:5))*(fly?.5:.2);
 if(st>=2){c.save();c.translate(-30,6);c.rotate(.4+f);ell(0,0,big?22:12,big?34:20);fs(wing);c.restore();
  c.save();c.translate(30,6);c.rotate(-.4-f);ell(0,0,big?22:12,big?34:20);fs(wing);c.restore()}
 if(st>=3){poly([[-6,-36],[0,-58],[6,-36]]);fs('#ff7a3a',3);poly([[-16,-34],[-14,-52],[-4,-36]]);fs('#ff9f3a',3)}
 if(st>=4){c.save();c.translate(0,34);poly([[-14,0],[0,30],[14,0]]);fs('#ff7a3a',3);c.restore()}
 ell(0,4,big?36:30,big?36:30);fs(col);
 ell(0,16,big?22:18,big?16:13);c.fillStyle='#fffbe0';c.fill();
 eye(-11,-4,6);eye(11,-4,6);cheek(-20,6,5);cheek(20,6,5);
 poly([[-6,4],[6,4],[0,13]]);fs('#ff9d2e',3);
 if(st===1){c.beginPath();c.moveTo(-8,-30);c.quadraticCurveTo(0,-44,6,-30);c.lineWidth=3;c.strokeStyle=OL;c.stroke()}
 mirror(()=>{c.beginPath();c.moveTo(-10,36);c.lineTo(-10,44);c.lineWidth=4;c.strokeStyle='#ff9d2e';c.lineCap='round';c.stroke()});
}

/* ==== 03_mon.js ==== */
Object.assign(MON,{
 mogu(t){
  mirror(()=>{ell(30,50,14,8);fs('#7a4a2a')});
  mirror(()=>{c.save();c.translate(46,22);c.rotate(-.4+Math.sin(t*5)*.15);ell(0,0,12,9);fs('#f2b6a0');[-6,0,6].forEach(x=>{poly([[x-2,-6],[x+2,-6],[x,-14]]);c.fillStyle='#fff';c.fill()});c.restore()});
  ell(0,14,50,44);fs('#9a6440');shine(-22,-12,13,7);
  ell(0,28,30,22);c.fillStyle='#d8a77e';c.fill();
  c.beginPath();c.ellipse(0,-22,34,16,0,Math.PI,0);c.closePath();fs('#ffcf3a',3.5);c.fillStyle='#e0a91c';c.fillRect(-34,-24,68,5);
  ell(0,-34,8,7);fs('#fff6c0',3);
  eye(-15,0,7);eye(15,0,7);ell(0,14,10,8);fs('#ff8fa6',3);cheek(-30,14,6);cheek(30,14,6);
 },
 kinoko(t){
  mirror(()=>{ell(18,54,12,7);fs('#efe0c0')});
  rr(-24,4,48,48,16);fs('#fff1d6');
  c.beginPath();c.moveTo(-60,10);c.quadraticCurveTo(-58,-56,0,-58);c.quadraticCurveTo(58,-56,60,10);c.quadraticCurveTo(0,22,-60,10);fs('#e5484d');
  [[-32,-20,10],[8,-38,8],[34,-8,9],[-6,-8,6]].forEach(([x,y,r])=>{ell(x,y,r,r*.85);c.fillStyle='#fff';c.fill()});
  shine(-34,-38,12,6);
  eye(-10,28,5.5);eye(10,28,5.5);cheek(-18,38,4);cheek(18,38,4);smile(0,36,4);
 },
 hebi(t){
  const w=Math.sin(t*4)*4;
  ell(0,40,52,20);fs('#5fbf4a');ell(0,40,30,10);c.fillStyle='#d9f29a';c.fill();
  ell(14,18,38,18);fs('#5fbf4a');
  c.save();c.translate(-8+w,-22);ell(0,0,34,28);fs('#6fd055');shine(-14,-12,9,5);
  eye(-12,-4,7);eye(12,-4,7);cheek(-22,8,5);cheek(22,8,5);
  c.beginPath();c.moveTo(0,14);c.lineTo(0,24);c.lineTo(-5,30);c.moveTo(0,24);c.lineTo(5,30);c.lineWidth=3;c.strokeStyle='#e5484d';c.lineCap='round';c.stroke();c.restore();
  poly([[48,36],[64,26],[58,44]]);fs('#5fbf4a',3);
 },
 kani(t){
  const o=Math.sin(t*6)*.15;
  mirror(()=>{for(let i=0;i<3;i++){c.beginPath();c.moveTo(30,24+i*10);c.lineTo(54,34+i*10);c.lineTo(58,48+i*8);c.lineWidth=7;c.strokeStyle=OL;c.lineCap='round';c.stroke();c.lineWidth=3.5;c.strokeStyle='#e8603c';c.stroke()}});
  mirror(()=>{c.save();c.translate(48,-14);c.rotate(-.4-o);ell(0,0,18,14);fs('#e8603c');poly([[6,-10],[26,-22],[14,0]]);fs('#e8603c',3);c.restore()});
  ell(0,26,50,34);fs('#f2754e');shine(-22,8,13,6);
  mirror(()=>{c.beginPath();c.moveTo(14,-4);c.lineTo(18,-28);c.lineWidth=4;c.strokeStyle=OL;c.stroke();eye(18,-32,7)});
  ell(0,38,26,10);c.fillStyle='#ffc2a8';c.fill();smile(0,30,6);cheek(-30,30,6);cheek(30,30,6);
 },
 ookami(t){
  c.save();c.translate(50,24);c.rotate(Math.sin(t*5)*.2);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(26,-10,30,-34);c.quadraticCurveTo(14,-20,-4,-10);c.closePath();fs('#8e98aa');c.restore();
  mirror(()=>{ell(20,56,11,8);fs('#7d8698')});
  ell(0,26,40,32);fs('#9aa4b6');ell(0,34,20,20);c.fillStyle='#eef1f6';c.fill();
  mirror(()=>{poly([[34,-26],[30,-66],[8,-40]]);fs('#9aa4b6');poly([[28,-32],[26,-54],[16,-40]]);c.fillStyle='#ffb3c8';c.fill()});
  ell(0,-14,42,34);fs('#9aa4b6');shine(-20,-32,11,6);
  ell(0,4,22,16);c.fillStyle='#eef1f6';c.fill();ell(0,-4,6,4.5);c.fillStyle=OL;c.fill();
  eye(-16,-18,7.5,'#3a6fd8');eye(16,-18,7.5,'#3a6fd8');
  mirror(()=>{c.beginPath();c.moveTo(8,-30);c.lineTo(26,-30);c.lineWidth=4;c.strokeStyle=OL;c.lineCap='round';c.stroke()});
  mirror(()=>{poly([[4,10],[9,10],[6.5,17]]);c.fillStyle='#fff';c.fill()});
 },
 washi(t){
  const f=Math.sin(t*8)*.3;
  mirror(()=>{c.save();c.translate(30,0);c.rotate(-.3-f);c.beginPath();c.moveTo(0,-6);c.quadraticCurveTo(40,-40,76,-30);c.lineTo(62,-18);c.lineTo(72,-8);c.lineTo(56,0);c.lineTo(62,12);c.quadraticCurveTo(30,14,0,18);c.closePath();fs('#9a6438');c.restore()});
  mirror(()=>{c.beginPath();c.moveTo(14,48);c.lineTo(16,60);c.moveTo(16,60);c.lineTo(8,64);c.moveTo(16,60);c.lineTo(24,64);c.lineWidth=4;c.strokeStyle='#ffb13b';c.lineCap='round';c.stroke()});
  ell(0,18,40,36);fs('#a8703f');ell(0,26,22,22);c.fillStyle='#f6e4c4';c.fill();
  ell(0,-24,32,28);fs('#fbf6ee');shine(-14,-38,9,5);
  poly([[-10,-18],[10,-18],[0,-2]]);fs('#ffb13b',3);
  eye(-13,-28,7);eye(13,-28,7);
  mirror(()=>{c.beginPath();c.moveTo(4,-40);c.lineTo(22,-38);c.lineWidth=4;c.strokeStyle=OL;c.lineCap='round';c.stroke()});
 },
 obake(t){
  const b=Math.sin(t*3)*5;
  c.save();c.translate(0,b);
  c.beginPath();c.moveTo(-46,0);c.bezierCurveTo(-48,-64,48,-64,46,0);
  for(let i=0;i<5;i++){const x=46-i*23;c.quadraticCurveTo(x-6,46+Math.sin(t*5+i)*6,x-11.5,34);c.quadraticCurveTo(x-17,24,x-23,36)}
  c.closePath();fs('#f6f4ff');shine(-22,-30,12,7);
  mirror(()=>{c.save();c.translate(42,6);c.rotate(-.5+Math.sin(t*4)*.2);ell(0,0,10,16);fs('#f6f4ff');c.restore()});
  eye(-14,-14,8);eye(14,-14,8);cheek(-26,0,6);cheek(26,0,6);
  ell(0,6,7,9);c.fillStyle=OL;c.fill();ell(0,10,4,4);c.fillStyle='#ff7fa6';c.fill();
  c.restore();
 },
 majo(t){
  c.save();c.rotate(Math.sin(t*2)*.04);
  poly([[-40,58],[-30,0],[30,0],[40,58]]);fs('#5a3aa8');
  mirror(()=>{ell(36,24,10,12);fs('#5a3aa8')});
  ell(0,-14,30,28);fs('#ffd9b8');
  c.fillStyle='#ffcf6a';ell(-24,-6,8,16);c.fill();ell(24,-6,8,16);c.fill();
  ell(0,-36,54,10);fs('#3f2a7a');
  c.beginPath();c.moveTo(-28,-38);c.lineTo(28,-38);c.quadraticCurveTo(14,-70,20,-92);c.quadraticCurveTo(-2,-80,-28,-38);c.closePath();fs('#4a3290');
  c.fillStyle='#ffcf3a';c.fillRect(-26,-46,52,6);star(20,-90,7);fs('#ffe27a',2);
  eye(-11,-12,6);eye(11,-12,6);cheek(-20,-2,5);cheek(20,-2,5);smile(0,0,5);
  c.save();c.translate(-40,30);c.rotate(-.6);c.fillStyle='#8c5a2b';rr(-3,-50,6,64,3);c.fill();c.lineWidth=3;c.strokeStyle=OL;c.stroke();ell(0,-54,9,9);fs('#ff6fb0',3);c.restore();
  c.restore();
 },
 sakana(t){
  const w=Math.sin(t*6)*.25;
  c.save();c.translate(46,4);c.rotate(w);poly([[0,0],[30,-26],[24,0],[30,26]]);fs('#3f8fe0');c.restore();
  poly([[-6,-30],[14,-56],[22,-28]]);fs('#3f8fe0',3.5);
  ell(-4,4,54,38);fs('#5fadf2');ell(-4,18,40,18);c.fillStyle='#dff2ff';c.fill();
  for(let i=0;i<3;i++){c.beginPath();c.arc(10+i*14,-6,9,-.9,.9);c.lineWidth=2.5;c.strokeStyle='#3f8fe0';c.stroke()}
  shine(-28,-14,12,6);eye(-30,-4,9);cheek(-40,12,5);
  ell(-52,10,6,5);fs('#ff8fa6',2.5);
 },
 kame(t){
  mirror(()=>{ell(34,44,14,12);fs('#7cc06a')});
  c.save();c.translate(-54,10+Math.sin(t*3)*3);ell(0,0,24,22);fs('#8fd07a');eye(-6,-6,6);cheek(-12,6,4);smile(-6,4,4);c.restore();
  c.beginPath();c.ellipse(4,16,54,40,0,Math.PI,0);c.lineTo(58,26);c.lineTo(-50,26);c.closePath();fs('#a5703c');
  [[-24,-4],[4,-14],[30,-4],[-10,12],[18,12]].forEach(([x,y])=>{poly([[x-10,y],[x-5,y-9],[x+5,y-9],[x+10,y],[x+5,y+9],[x-5,y+9]]);c.fillStyle='#c98b4c';c.fill();c.lineWidth=2;c.strokeStyle='#7a4f24';c.stroke()});
  rr(-50,22,108,10,5);fs('#e8d6a0',3);shine(-20,-18,12,6);
 },
 yuki(t){
  mirror(()=>{c.save();c.translate(50,10);c.rotate(-.2+Math.sin(t*3)*.12);ell(0,0,16,26);fs('#ffffff');c.restore()});
  mirror(()=>{ell(22,58,16,10);fs('#e6ecf6')});
  const Q=[[-30,10,24],[30,10,24],[0,-10,40],[-20,34,24],[20,34,24],[0,30,34]];
  Q.forEach(([x,y,r])=>{ell(x,y,r,r);c.lineWidth=8;c.strokeStyle=OL;c.stroke()});Q.forEach(([x,y,r])=>{ell(x,y,r,r);c.fillStyle='#ffffff';c.fill()});
  ell(0,-8,26,22);fs('#8fc8f0',3.5);
  eye(-10,-12,6);eye(10,-12,6);ell(0,2,8,5);c.fillStyle=OL;c.fill();
  mirror(()=>{poly([[3,0],[7,0],[5,6]]);c.fillStyle='#fff';c.fill()});
  mirror(()=>{poly([[16,-42],[26,-62],[30,-38]]);fs('#cfd8e6',3)});
 },
 pen(t){
  const f=Math.sin(t*8)*.2;
  mirror(()=>{ell(16,58,13,6);fs('#ffb13b')});
  mirror(()=>{c.save();c.translate(38,10);c.rotate(-.3-f);ell(0,0,10,26);fs('#2f3a5a');c.restore()});
  ell(0,10,40,50);fs('#33405f');ell(0,20,28,38);c.fillStyle='#ffffff';c.fill();
  shine(-20,-22,10,6);
  ell(-13,-18,10,11);c.fillStyle='#fff';c.fill();ell(13,-18,10,11);c.fill();
  eye(-12,-17,6);eye(12,-17,6);poly([[-8,-6],[8,-6],[0,4]]);fs('#ffb13b',3);cheek(-24,-2,5);cheek(24,-2,5);
 },
 sabo(t){
  c.save();c.rotate(Math.sin(t*3)*.05);
  rr(-38,44,76,20,6);fs('#d9874a');
  mirror(()=>{c.save();c.translate(38,4);rr(0,-6,24,14,7);fs('#5fae4a');rr(12,-30,14,30,7);fs('#5fae4a');c.restore()});
  rr(-30,-50,60,100,28);fs('#6fc255');
  for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*14,-44);c.lineTo(i*14,40);c.lineWidth=2.5;c.strokeStyle='#4f9a3a';c.stroke()}
  [[-24,-20],[24,-10],[-22,20],[22,24],[0,-40]].forEach(([x,y])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+(x<0?-7:7),y-4);c.lineWidth=2;c.strokeStyle='#fff';c.stroke()});
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;ell(Math.cos(a)*8,-56+Math.sin(a)*8,7,7);c.fillStyle='#ff6fa6';c.fill()}ell(0,-56,4,4);c.fillStyle='#ffe27a';c.fill();
  eye(-11,-6,6);eye(11,-6,6);cheek(-20,6,5);cheek(20,6,5);smile(0,6,5);
  c.restore();
 },
 sasori(t){
  const s=Math.sin(t*4)*.15;
  c.save();c.translate(30,10);c.rotate(s);
  [[0,0],[14,-22],[16,-48],[4,-70]].forEach(([x,y],i)=>{ell(x,y,13-i,12-i);fs('#c9853c',3.5)});
  poly([[-4,-78],[12,-96],[10,-74]]);fs('#e5484d',3);c.restore();
  mirror(()=>{for(let i=0;i<3;i++){c.beginPath();c.moveTo(20,30+i*8);c.lineTo(46,42+i*6);c.lineWidth=6;c.strokeStyle=OL;c.lineCap='round';c.stroke();c.lineWidth=3;c.strokeStyle='#b5702c';c.stroke()}});
  mirror(()=>{c.save();c.translate(-50,6);c.rotate(.3);ell(0,0,14,10);fs('#c9853c');poly([[-8,-6],[-26,-16],[-14,2]]);fs('#c9853c',3);c.restore()});
  ell(-6,30,44,26);fs('#d99448');shine(-26,20,11,5);
  eye(-20,20,6.5);eye(4,20,6.5);cheek(-32,34,5);cheek(14,34,5);
 },
 golem(t){
  mirror(()=>{rr(22,40,26,24,5);fs('#8f8aa3')});
  mirror(()=>{c.save();c.translate(58,4);c.rotate(Math.sin(t*2)*.08);rr(-14,-20,28,52,10);fs('#9a95ae');rr(-16,26,32,22,8);fs('#8a85a0');c.restore()});
  rr(-46,-20,92,66,14);fs('#aaa6bd');
  rr(-32,-74,64,54,12);fs('#b8b4ca');shine(-18,-62,10,5);
  c.beginPath();c.moveTo(-36,0);c.lineTo(-20,10);c.lineTo(-24,24);c.moveTo(30,-8);c.lineTo(22,6);c.lineWidth=3;c.strokeStyle='#6d6884';c.stroke();
  ell(0,10,12,12);c.fillStyle='#5fe0d0';c.fill();c.lineWidth=3;c.strokeStyle=OL;c.stroke();
  ell(-13,-50,7,6);c.fillStyle='#ffe27a';c.fill();ell(13,-50,7,6);c.fill();
  c.fillStyle=OL;c.fillRect(-10,-34,20,4);
  c.beginPath();c.moveTo(-12,-78);c.quadraticCurveTo(0,-92,14,-78);c.closePath();fs('#7bc35a',3);
 },
 knight(t){
  mirror(()=>{rr(10,42,18,20,4);fs('#6f7890')});
  c.save();c.translate(-50,0);rr(-14,-26,28,48,8);fs('#c3ccdc');c.fillStyle='#4c7be2';c.fillRect(-3,-22,6,40);c.fillRect(-10,-6,20,6);c.restore();
  c.save();c.translate(48,10);c.rotate(-.5+Math.sin(t*2)*.05);c.fillStyle='#e6edf6';poly([[-5,-80],[5,-80],[6,0],[-6,0]]);c.fill();c.lineWidth=3;c.strokeStyle=OL;c.stroke();rr(-16,0,32,7,3);fs('#ffcf3a',2.5);rr(-4,7,8,18,3);fs('#6b4420',2.5);c.restore();
  rr(-34,-8,68,56,14);fs('#9aa3b5');c.fillStyle='#ffcf3a';c.fillRect(-34,18,68,6);
  ell(0,-34,34,32);fs('#b8c0cc');shine(-16,-50,10,5);
  rr(-24,-40,48,12,6);c.fillStyle='#1d1830';c.fill();
  ell(-10,-34,4,4);c.fillStyle='#ffe27a';c.fill();ell(10,-34,4,4);c.fill();
  c.beginPath();c.moveTo(0,-64);c.quadraticCurveTo(26,-90,40,-66);c.quadraticCurveTo(22,-74,4,-60);c.closePath();fs('#e5484d',3);
 },
 tako(t){
  for(let i=0;i<6;i++){const x0=-40+i*16;c.beginPath();c.moveTo(x0,10);for(let k=1;k<=4;k++)c.lineTo(x0+Math.sin(t*4+i+k)*7+(i-2.5)*k*2,10+k*12);
   c.lineCap='round';c.lineWidth=15;c.strokeStyle=OL;c.stroke();c.lineWidth=9;c.strokeStyle='#f0705a';c.stroke()}
  ell(0,-14,48,44);fs('#f58a70');shine(-22,-36,13,7);
  [[-28,-30,5],[24,-38,4],[30,-14,5]].forEach(([x,y,r])=>{ell(x,y,r,r);c.fillStyle='#d9604a';c.fill()});
  eye(-15,-6,8);eye(15,-6,8);cheek(-28,8,6);cheek(28,8,6);
  ell(0,12,7,6);fs('#d9604a',3);
  rr(-20,-52,40,8,4);c.fillStyle='#fff';c.fill();
 },
 kage(t){
  const w=Math.sin(t*3);
  c.save();c.globalAlpha=.9;
  c.beginPath();c.moveTo(-54,50);c.quadraticCurveTo(-60,-30,-30,-50);c.quadraticCurveTo(0,-66,30,-50);c.quadraticCurveTo(60,-30,54,50);
  for(let i=0;i<4;i++){const x=54-i*27;c.quadraticCurveTo(x-8,30+w*6,x-13.5,46);c.quadraticCurveTo(x-20,62,x-27,50)}
  c.closePath();fs('#3a2d5c');c.restore();
  mirror(()=>{poly([[24,-46],[46,-84],[38,-40]]);fs('#2a2048',3.5)});
  mirror(()=>{c.save();c.translate(50,0);c.rotate(-.3+w*.15);c.beginPath();c.moveTo(0,0);c.lineTo(24,-6);c.lineTo(18,4);c.lineTo(30,6);c.lineTo(16,14);c.closePath();fs('#3a2d5c',3);c.restore()});
  shine(-24,-30,12,6);
  [[-16,-14],[16,-14]].forEach(([x,y])=>{ell(x,y,10,7,x<0?.3:-.3);c.fillStyle='#ffe27a';c.fill();ell(x,y,3.5,5);c.fillStyle='#c8173d';c.fill()});
  c.beginPath();c.moveTo(-16,12);c.quadraticCurveTo(0,20,16,12);c.lineWidth=3.5;c.strokeStyle='#ffe27a';c.stroke();
 },
 hoshi(t){
  c.save();c.rotate(Math.sin(t*2)*.12);
  star(0,4,62);fs('#ffe27a');star(0,4,40);c.fillStyle='#fff3a8';c.fill();
  shine(-16,-20,10,5);eye(-14,4,7);eye(14,4,7);cheek(-24,16,5);cheek(24,16,5);smile(0,14,5);
  c.restore();
  sparkles(-60,t,'#fff',4);
 }
});

/* ---------- まちの ひとの え ---------- */
const NPCK={
 man:{body:'#4f8a3a',hair:'#5a3a1a',hs:1},woman:{body:'#d9607a',hair:'#8c4a1a',hs:2,robe:1},kid:{body:'#f0a33a',hair:'#3a2a1a',hs:1,sz:.8},girl:{body:'#ff8fb0',hair:'#e0a040',hs:3,robe:1,sz:.82},
 old:{body:'#7a6a9a',hair:'#e8e8e8',hs:4,robe:1},oldw:{body:'#9a6a7a',hair:'#e8e8e8',hs:5,robe:1},soldier:{body:'#9aa3b5',hair:'#5a3a1a',hs:6},shop:{body:'#3f8fd6',hair:'#3a2a1a',hs:7},
 inn:{body:'#e8a33a',hair:'#6b3a1a',hs:2,robe:1},nun:{body:'#2b2340',hair:'#2b2340',hs:8,robe:1},sailor:{body:'#ffffff',hair:'#3a2a1a',hs:9},smith:{body:'#8c5a2b',hair:'#2a1a0a',hs:10},
 elder:{body:'#a83f5a',hair:'#f4f4f4',hs:11,robe:1},sage:{body:'#3f9a8a',hair:'#f4f4f4',hs:11,robe:1},chief:{body:'#c98b2b',hair:'#2a1a0a',hs:12},
 merchant:{body:'#4b3a8a',hair:'#2b2340',hs:8,robe:1},gacha:{body:'#e5484d',hair:'#3a2a1a',hs:13},
 fisher:{body:'#3f9a6a',hair:'#5a3a1a',hs:14},farmer:{body:'#8a6a3a',hair:'#3a2a1a',hs:15},medal:{body:'#ffcf3a',hair:'#f4f4f4',hs:12,robe:1},gossip:{body:'#e08ac0',hair:'#6b3a1a',hs:2,robe:1}
};
function drawNPC(k,dir,T,moving){
 if(dir===3){c.save();c.scale(-1,1);drawNPC(k,1,T,moving);c.restore();return}
 const K=NPCK[k]||NPCK.man,step=moving?Math.sin(T*12):0;
 c.save();c.scale(K.sz||1,K.sz||1);
 ell(0,0,9,3);c.fillStyle='rgba(0,0,0,.22)';c.fill();
 c.fillStyle='#4a2f1d';
 if(K.robe){c.fillRect(-4,-5-(step>0?step*2:0),3,5);c.fillRect(1,-5-(step<0?-step*2:0),3,5);poly([[-6,-18],[6,-18],[9,-3],[-9,-3]]);c.fillStyle=K.body;c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke()}
 else{rr(-5,-8-(step>0?step*2:0),4,8,1.5);c.fill();rr(1,-8-(step<0?-step*2:0),4,8,1.5);c.fill();rr(-7,-18.5,14,12,4);c.fillStyle=K.body;c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke()}
 if(k==='shop'){c.fillStyle='#fff';c.fillRect(-5,-16,10,9)}
 if(k==='sailor'){c.fillStyle='#3f6fd6';c.fillRect(-7,-12,14,2);c.fillRect(-7,-16,14,2)}
 if(k==='smith'){c.fillStyle='#5a3a1a';c.fillRect(-6,-16,12,10)}
 if(k==='gacha'){c.fillStyle='#fff';c.fillRect(-7,-14,14,3)}
 if(k==='merchant'){c.fillStyle='#ffcf3a';ell(10,-10,3,4);c.fill();c.strokeStyle='#5a3a1a';c.lineWidth=1;c.beginPath();c.moveTo(10,-14);c.lineTo(10,-18);c.stroke()}
 if(k==='fisher'){c.strokeStyle='#8c5a2b';c.lineWidth=1.4;c.beginPath();c.moveTo(7,-10);c.lineTo(16,-34);c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=.6;c.beginPath();c.moveTo(16,-34);c.lineTo(18,-14);c.stroke()}
 if(k==='farmer'){c.fillStyle='#6b4420';c.fillRect(-7,-12,14,2)}
 if(k==='medal'){c.fillStyle='#ffcf3a';ell(0,-13,3,3);c.fill();c.strokeStyle=OL;c.lineWidth=.7;c.stroke()}
 ell(0,-25,9,8);c.fillStyle=SKIN;c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();
 c.fillStyle=K.hair;const hs=K.hs;
 if(dir===0){ell(0,-26,9.6,8);c.fill()}
 else{c.beginPath();c.ellipse(0,-28,9.6,5.5,0,Math.PI,0);c.fill();
  if(hs===2||hs===3||hs===5){ell(-8,-22,3,6);c.fill();if(dir===2){ell(8,-22,3,6);c.fill()}}
  if(hs===3){ell(-10,-28,3,3);c.fillStyle='#ff6fa6';c.fill()}}
 if(hs===4||hs===11){c.fillStyle=K.hair;ell(0,-17,6,5);c.fill()}
 if(hs===6){c.beginPath();c.ellipse(0,-28,10.4,8,0,Math.PI,0);c.closePath();c.fillStyle='#b8c0cc';c.fill();c.lineWidth=.9;c.strokeStyle=OL;c.stroke()}
 if(hs===7){ell(0,-30,10,3);c.fillStyle='#3f8fd6';c.fill()}
 if(hs===8){c.beginPath();c.ellipse(0,-26,11,10,0,Math.PI,0);c.lineTo(11,-16);c.lineTo(-11,-16);c.closePath();c.fillStyle='#2b2340';c.fill();c.fillStyle='#fff';c.fillRect(-7,-29,14,2)}
 if(hs===9){rr(-9,-36,18,7,3);c.fillStyle='#fff';c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke();c.fillStyle='#3f6fd6';c.fillRect(-9,-31,18,2)}
 if(hs===10){c.fillStyle='#e5484d';c.fillRect(-9,-29,18,2.5)}
 if(hs===11){poly([[-9,-29],[0,-42],[9,-29]]);c.fillStyle=K.body;c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke()}
 if(hs===13){ell(0,-31,9,4);c.fillStyle='#fff';c.fill();ell(0,-36,3,3);c.fillStyle='#e5484d';c.fill()}
 if(hs===12){poly([[-8,-30],[-9,-36],[-4,-32],[0,-38],[4,-32],[9,-36],[8,-30]]);c.fillStyle='#ffcf3a';c.fill();c.lineWidth=.8;c.strokeStyle=OL;c.stroke()}
 if(hs===14){c.beginPath();c.ellipse(0,-30,12,3.5,0,0,Math.PI*2);c.fillStyle='#e8cf8a';c.fill();c.beginPath();c.ellipse(0,-32,7,4,0,Math.PI,0);c.fill()}
 if(hs===15){c.beginPath();c.ellipse(0,-30,13,3.5,0,0,Math.PI*2);c.fillStyle='#f0d27a';c.fill();c.lineWidth=.7;c.strokeStyle=OL;c.stroke();c.beginPath();c.ellipse(0,-32,7,4.5,0,Math.PI,0);c.fillStyle='#f0d27a';c.fill();c.fillStyle='#e5484d';c.fillRect(-7,-32,14,1.5)}
 if(dir===2){c.fillStyle=OL;rr(-4.6,-25.5,2.2,3.4,1);c.fill();rr(2.4,-25.5,2.2,3.4,1);c.fill();ell(-5.5,-21.5,2,1.2);c.fillStyle='rgba(255,110,140,.5)';c.fill();ell(5.5,-21.5,2,1.2);c.fill()}
 else if(dir===1){c.fillStyle=OL;rr(3.4,-25.5,2.2,3.4,1);c.fill()}
 c.restore();
}

/* ==== 10_world.js ==== */
const WORLD=["~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.^....~~~~~~~~~~~~~~~~~~~~~",
"~~~~~....~~~~~~~~......hhh...~~~~~~~~~~~~~ff.........^^F*******~~~~~~~~~",
"~~~~......~~~~~~~......hhh......f~~~~~~..fff.........^^*************~~~~",
"~~~........~~~~~~......hh............ww...f.....ff...^^***********FF~~~~",
"~~~........~~~~~~....................ww........ffff..^^**^^******FFF~~~~",
"~~~........~~~~~~..................hhww.........fff..^^**^^******FFF~~~~",
"~~~........~~~~~~.................hhh==.....^...fffff^^**^********F~~~~~",
"~~~~......~~~~~~~~................hhhww.....^...ff..f^^************~~~~~",
"~~~~~....~~~~~~~~~...hh...........hhhww........ff....^^************~~~~~",
"~~~~~~~~~~~~~~~~~~...hh...f........h.ww..f.....f.......****FF******~~~~~",
"~~~~~~~~~~~~~~~~~~...................ww.fff...ff.....^^****FF******~~~~~",
"~~~~~~~~~~~~~~~~~~~..................ww.fff..fff..^..^^***FFF******~~~~~",
"~~~~~~~~~~~~~~~~~~~........hhh......fww..fffffff.....^^***wwww=wwww~~~~~",
"~~~~~~~~~~~~~~~~~~~........hhh......fww..f..ffff.....^^***wwww=wwww~~~~~",
"~~~~~~~~~~~~~~~~~~~.....f..hhh......fww......fff.....^^***wwww=wwww~~~~~",
"~~~~~~~..~~~~~~~~~~....ff..hh........ww......ff.....f^^***www***wwww~~~~",
"~~~~~~....~~~~~~~~~..................wwff..........ff^^***www***wwww~~~~",
"~~~~~......~~~~~~~~..................wwff...........f^^***www***wwww~~~~",
"~~~~~......~~~~~~~............f......wwff.......^...f^^***wwwwwwwwww~~~~",
"~~~~.......h~~~~~~...h.......fff.....wwff.......^...f^^***wwwwwwwwww~~~~",
"~~~~.......h~~~~~~...h...hh..fff.....wwff..........ff^^***wwwwwwwwww~~~~",
"~~~~........~~~~~~.......hh...f......wwff..........f.^^********FF****~~~",
"~~~~........~~~~~~........h..........wwf....ff....ff.^^********FF****~~~",
"~~~hh........~~~~....................ww^^^^^^^^^^^^^^^^*******FFF***~~~~",
"~~~hhh.......~~~~...............hh...ww^^^^^^^^^^^^^^^^*******FFF***~~~~",
"~~~hhh.......~~~~..h...........hhh...^^^yyyyyyyyyyyy^^^********F****~~~~",
"~~~hh........~~~~.hhh.......f..hhh...^^^yyyyyyyyyyyy^^^*************~~~~",
"~~~..........~~~~.hhh......ff...h....^^^yyyyyyyyyyyy^^^*************~~~~",
"~~~..........~~~~.hhh.......f........^^^yyyyyyyyyyyy^^^*F********^^*~~~~",
"~~~..........~~~~.hh.................^^^yyyyyyyyyyyy^^^*FF**********~~~~",
"~~~..........~~~~.................f..^^^yyyyyyyyyyyy^^^*FF***F*****~~~~~",
"~~~..........~~~~.................ff.^^^yyyyyyyyyyyy^^^******F*****~~~~~",
"~~~..........~~~~...ff.......hh...ff.^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~",
"~~~..........~~~~...fff......hh...f..^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~",
"~~~~........~~~~~...ff.......hh......^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~",
"~~~~....hh..~~~~~...ff...............^^^^^^^^^^^^^^^sshssssssssssss~~~~~",
"~~~~....hh..~~~~~....................^^^^^^^^^^^^^^^shhhsssssssssss~~~~~",
"~~~~..hhhh..~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^shhhsssssssssss~~~~~",
"~~~~~.hhhh.~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^shhhsssssssssss~~~~~",
"~~~~~.hhh..~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^sssssssssssssss~~~~~",
"~~~~~~....~~~~~~~vvvvvhhh.....vvvvv...............^^sssssssssssssss~~~~~",
"~~~~~~~..~~~~~~~~vvvv.hh.....vvvvvvv..............^^sssssssssssssss~~~~~",
"~~~~~~~~~~~~~~~~~vv..........vvvvvvv...........hh.^^ssss^sssssssshs~~~~~",
"~~~~~~~~~~~~~~~~~............vvvvvvvv.^.......hhh.^^ssss^^ssssssshs~~~~~",
"~~~~~~~~~~~~~~~~~........^..vvvvvhhvv.^.......hhh.^^ssss^ssssssssss~~~~~",
"~~~~~~~~~~~~~~~~~h......^^..vvvvvhhvvv.........h..^^sssssssssssssss~~~~~",
"~~~~~~~~~~~~~~~~~h......^^..vvvvvhhvvv............^^sssssssssssssss~~~~~",
"~~~~~~~~~~~~~~~~~...........vvvvvvvvv....v........^^sssssssssssssss~~~~~",
"~~~~~~~~~~~~~~~~~...........vvvvvvvv....vvvv.....^^^sssssshhssssss~~~~~~",
"~~~~~~~~~~~~~~~~~~..........vvvvvv......hvvv.....^^^ssssshhhssssss~~~~~~",
"~~~~~~~~~~~~~~~~~~........hhhvvvv...^...hhvvv....^^^ssssshhhssssss~~~~~~",
"~~~~~~~~~~~~~~~~~~^.......hhhvvv...^^...hvvvvv...vsssssssshssssssss~~~~~",
"~~~~~.....~~~~~~~~^.......hhhvv.....^....vvvvvv...^^sssssssssssssss~~~~~",
"~~~~.......~~~~~~~.......vhhvvv..........vvvvvvvvv^^sssssssssssssss~~~~~",
"~~~.........~~~~~~v.....vvvvvv...........vvvvvvvvv^^hsssssss^^sssss~~~~~",
"~~~.........~~~~~~....vvvvvvvv...........vvvvvvvvv^^hsssssss^^sssss~~~~~",
"~~~.........~~~~~~...vvvvvvvv^.......hh...vvvvvvvv^^hsssssss^^ssssss~~~~",
"~~~.........~~~~~~.hhvvvvvvv^^.......hhh..vvvvvvvv^^ssssssssssssssss~~~~",
"~~~~.......~~~~~~~.hhhvvvvvv^^.......hh.........vv^^ssssssssssssssss~~~~",
"~~~~~.....~~~~~~~~.hhvvvvvvvv^........h..........v^^ssssssssssssssss~~~~",
"~~~~~~~~~~~~~~~~~~....vvvvvvvv....................^^sssssssssshhssss~~~~",
"~~~~~~~~~~~~~~~~~.....vvvvvvvv.........vvv..h.....^^s^^sssssshhhsssss~~~",
"~~~~~~~~~~~~~~~~~......vvvvvv..h.....vvv^v..h.....^^s^^sssssshhhsssss~~~",
"~~~~~~~~~~~~~~~~~.......vvvvv.hhh...vvv^^v~~~~~~~h^^s^sssssssshssssss~~~",
"~~~~~~~~~~~~~~~~~~~~~.^..vv...hhh..vvvv^~~~~~~~~~~~~~sssssssssssssss~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~h...vv~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"];
const WZONE=["TTTTTTTTTTTTTTTTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
"TTTTTTTTTTTTTTTTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
"TTTTTTTTTTTTTTTTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
"TTTTTTTTTTTTTTTTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCCCCCSSSSSSSSSSSSSSSSSSSSS",
"TTTTTHHHHTTTTTTTSAAAAAAAAAAAASSSSSSSSSSSSSCCCCCCCCCCCCDDDDDDDDDSSSSSSSSS",
"TTTTHHHHHHTTTTTTSAAAAAAAAAAAAAAAASSSSSSCCCCCCCCCCCCCCCDDDDDDDDDDDDDDSSSS",
"TTTHHHHHHHHTTTTTSAAAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDDSSSS",
"TTTHHHHHHHHTTTTTSAAAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDDSSSS",
"TTTHHHHHHHHTTTTTSAAAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDDSSSS",
"TTTHHHHHHHHTTTTTSAAAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDSSSSS",
"TTTTHHHHHHTTTTTTSSAAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDSSSSS",
"TTTTTHHHHTTTTTTTSSAAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDSSSSS",
"TTTTTTTTTTTTTTTTSSAAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDSSSSS",
"TTTTTTTTTTTTTTTTSSAAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDSSSSS",
"TTTTTTTTTTTTTTTTSSSAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDSSSSS",
"TTTTTTTTTTTTTTTTSSSAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDSSSSS",
"TTTTTTTTTTTTTTTTSSSAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCCCCDDDDDDDDDDDDDSSSSS",
"TTTTTTTTTTTTTTTTSSSAAAAAAAAAAAAAAAAAAAccccccccccccccccDDDDDDDDDDDDDSSSSS",
"TTTTTTTGGTTTTTTTSSSAAAAAAAAAAAAAAAAAAAccccccccccccccccDDDDDDDdddDDDDSSSS",
"TTTTTTGGGGTTTTTTSSSAAAAAAAAAAAAAAAAAAAccccccccccccccccDDDDDDDdddDDDDSSSS",
"TTTTTGGGGGGTTTTTSSSAAAAAAAAAAAAAAAAAAAccccccccccccccccDDDDDDDdddDDDDSSSS",
"TTTTTGGGGGGTTTTTSSAAAAAAAAAAAAAAAAAAAAccccccccccccccccDDDDDDDDDDDDDDSSSS",
"TTTTGGGGGGGGTTTTSSBBBBBBBBBBBBBBBBBBBBccccccccccccccccddddddddddddddSSSS",
"TTTTGGGGGGGGTTTTSSBBBBBBBBBBBBBBBBBBBBccccccccccccccccddddddddddddddSSSS",
"TTTTGGGGGGGGTTTTSSBBBBBBBBBBBBBBBBBBBBccccccccccccccccdddddddddddddddSSS",
"TTTTGGGGGGGGTTTTSSBBBBBBBBBBBBBBBBBBBBccccccccccccccccdddddddddddddddSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBccccccccccccccccddddddddddddddSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBccccccccccccccccddddddddddddddSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBNNNNNNNNNNNNNNNNddddddddddddddSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBNNNNNNNNNNNNNNNNddddddddddddddSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBNNNNNNNNNNNNNNNNddddddddddddddSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBNNNNNNNNNNNNNNNNddddddddddddddSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBNNNNNNNNNNNNNNNNddddddddddddddSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBNNNNNNNNNNNNNNNNdddddddddddddSSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBNNNNNNNNNNNNNNNNdddddddddddddSSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSS",
"TTTGGGGGGGGGGTTTSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSS",
"TTTTGGGGGGGGTTTTSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSS",
"TTTTGGGGGGGGTTTTSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEEEEEEEEEEESSSSS",
"TTTTGGGGGGGGTTTTSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEEEEEEEEEEESSSSS",
"TTTTGGGGGGGGTTTTSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEEEEEEEEEEESSSSS",
"TTTTTGGGGGGTTTTTSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEEEEEEEEEEESSSSS",
"TTTTTGGGGGGTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEEESSSSS",
"TTTTTTGGGGTTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEEESSSSS",
"TTTTTTTGGTTTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEEESSSSS",
"TTTTTTTTTTTTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEEESSSSS",
"TTTTTTTTTTTTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEEESSSSS",
"TTTTTTTTTTTTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEEESSSSS",
"TTTTTTTTTTTTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEEESSSSS",
"TTTTTTTTTTTTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEEESSSSS",
"TTTTTTTTTTTTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEEESSSSS",
"TTTTTTTTTTTTTTTTSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEESSSSSS",
"TTTTTTTTTTTTTTTTSSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEEEEEEEEEEEEEESSSSSS",
"TTTTTTTTTTTTTTTTSSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeSSSSSS",
"TTTTTTTTTTTTTTTTSSFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeSSSSS",
"TTTTTHHHHHTTTTTTSSffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeSSSSS",
"TTTTHHHHHHHTTTTTSSffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeSSSSS",
"TTTHHHHHHHHHTTTTSSffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeSSSSS",
"TTTHHHHHHHHHTTTTSSffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeSSSSS",
"TTTHHHHHHHHHTTTTSSffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeeSSSS",
"TTTHHHHHHHHHTTTTSSffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeeSSSS",
"TTTTHHHHHHHTTTTTSSffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeeSSSS",
"TTTTTHHHHHTTTTTTSSffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeeSSSS",
"TTTTTTTTTTTTTTTTSSffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeeSSSS",
"TTTTTTTTTTTTTTTTSfffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeeeSSS",
"TTTTTTTTTTTTTTTTSfffffffffffffffffFFFFFFFFFFFFFFFFFeeeeeeeeeeeeeeeeeeSSS",
"TTTTTTTTTTTTTTTTSfffffffffffffffffFFFFFFFFSSSSSSSFFeeeeeeeeeeeeeeeeeeSSS",
"TTTTTTTTTTTTTTTTSSSSSfffffffffffffFFFFFFSSSSSSSSSSSSSeeeeeeeeeeeeeeeSSSS",
"TTTTTTTTTTTTTTTTSSSSSSSSSSSSSSSfffFFFSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
"TTTTTTTTTTTTTTTTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
"TTTTTTTTTTTTTTTTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
"TTTTTTTTTTTTTTTTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS"];
const WF={"T1":{"x":26,"y":10},"T2":{"x":33,"y":19},"D1":{"x":20,"y":17},"T9":{"x":24,"y":26},"Q1":{"x":31,"y":33},"G1":{"x":38,"y":9},"T3":{"x":46,"y":9},"D2":{"x":50,"y":21},"D8":{"x":42,"y":21},"G2":{"x":54,"y":12},"T4":{"x":62,"y":7},"O1":{"x":62,"y":19},"D3a":{"x":66,"y":33},"D3b":{"x":58,"y":40},"T5":{"x":60,"y":48},"D4":{"x":65,"y":60},"G3":{"x":51,"y":54},"T6":{"x":38,"y":54},"D5":{"x":24,"y":59},"T7":{"x":18,"y":64},"SHIP":{"x":15,"y":64},"T8":{"x":8,"y":24},"D6":{"x":6,"y":38},"G4":{"x":13,"y":31},"D7":{"x":45,"y":31},"O2":{"x":7,"y":58},"O3":{"x":6,"y":7}};

/* ==== 11_dun.js ==== */
const DUNR={
 "d1": [
  [
   "#####################",
   "#...#.........#.....#",
   "#.###.#.#####.#.###.#",
   "#.....#.....#..<#.#.#",
   "#.#########.#####.#.#",
   "#...........#.......#",
   "###...#######.#######",
   "#.#...#.............#",
   "#.###.#############.#",
   "#...#........>#.....#",
   "###.#########.#.#####",
   "#...#...#.......#C..#",
   "#.###.#.#.###...###.#",
   "#.....#.#.#.....#...#",
   "#######.#.#.#...#.#.#",
   "#C#...#...#.#.....#.#",
   "#.#.#.#####.###.###.#",
   "#...#...........#...#",
   "#####################"
  ],
  [
   "#####################",
   "#####.........#######",
   "#####....A....#######",
   "#####.N.......#######",
   "#####.........#######",
   "#####.........#######",
   "#########B###########",
   "#########.###########",
   "#...#...........#...#",
   "#.#.#.#######.#.#.#.#",
   "#.#...#.....#.#...#.#",
   "#.#####.###.#.#######",
   "#...#.....#.#.......#",
   "###.#####.#.#######.#",
   "#.......#C#.....#...#",
   "#.#####.###...###.#.#",
   "#.....#.#.........#.#",
   "#.#####.#.#.....#####",
   "#.......#.#.........#",
   "#.#######.#.#######.#",
   "#.........#.#.......#",
   "#####.....#.#.#####.#",
   "#.........#.#...#C#.#",
   "#.###.###.#####.#.#.#",
   "#.........#<....#...#"
  ]
 ],
 "d2": [
  [
   "#########################",
   "#.......#........p......#",
   "#.#####.#p#.p.###.....#.#",
   "#.#.....pp#.p.#.#.....#.#",
   "#.#########.p.#.#.....#.#",
   "#.#.....#.......#...pppp#",
   "#.#.###.#.#####p#.#.#.###",
   "#>..#...#.#.pp..#.#...#<#",
   "#.###.###.###.###.###.#.#",
   "#pp.#...#...#.....#p..#.#",
   "#p#####p###.#p#####p###p#",
   "#.#...#p#...#p#....p#.pp#",
   "#.#.#.#.#.#####.#######.#",
   "#C#.#...#.#.....#.......#",
   "###.#####.#.#####p#.###.#",
   "#...#.#...#...#C.p#...#.#",
   "#.###p#.#.###.###p###.###",
   "#...#p#.#.#.#...#p..#...#",
   "#.#.#.#.#.#.#.#.#######.#",
   "#.#.#.#.#.....#...#.....#",
   "#.#.#.#.#########.#.###.#",
   "#.....#.pp..........#...#",
   "#########################"
  ],
  [
   "#########################",
   "#.ppp.......#.........#.#",
   "#.#########.#.#######.#.#",
   "#.#...#.......#...#.#...#",
   "#.#.#.###.#####.#.#.###.#",
   "#...#...#.#.#...#<#p....#",
   "#.###...#.#.#.#########.#",
   "#p..ppp.#pp.#....ppp..#.#",
   "#####.#.#############.#.#",
   "#...#.#......C#.....#...#",
   "###.#.#####.###.###.###.#",
   "#...#.#...#.#...#C#.#...#",
   "#.#.#.#.#p#.#.###.#.#.###",
   "#>#.#.#.#p#...#...#.#.#.#",
   "#.#.#.###.#####.#.#.#.#.#",
   "#.#.#...........#.#...#.#",
   "#p#.###...#######.#####.#",
   "#...............#...#...#",
   "#.#####.#.#####.###.###.#",
   "#ppp.C#.....#.#...#...#.#",
   "#######pp...#.#.#####.#.#",
   "#...pp........#...#...#.#",
   "#.#####.....#.###p#.###.#",
   "#................p......#",
   "#########################"
  ],
  [
   "###########################",
   "#########.........#########",
   "#########....A....#########",
   "#########.........#########",
   "#########.........#########",
   "#########.........#########",
   "#############B#############",
   "#############.#############",
   "#...............#.........#",
   "#.###...###.###.#.###.#####",
   "#...#.........#.#...#.....#",
   "###.#.......#.#.###.#####.#",
   "#...#.........#.#.....#...#",
   "#.###.#.###.###.#.###.#.###",
   "#...#...#...#.#.#...#.#...#",
   "#####...#.###.#.###.#.###.#",
   "#.........#.#...#.#...#...#",
   "#.###...###.#.###.###.#.###",
   "#...#...#...#.#<......#...#",
   "###.#.#####.#.###########.#",
   "#.....#...#.#.............#",
   "#.#####.#.#.#############.#",
   "#...#...#...#.#.........#.#",
   "#.###.#.###.#.#.###.###.#.#",
   "#.#...#...#...#...#...#C#.#",
   "#.#.#####.#######.###.###.#",
   "#.......#...........#.....#"
  ]
 ],
 "o1": [
  [
   "#####################",
   "#####.........#######",
   "#####....A....#######",
   "#####.N.......#######",
   "#####.........#######",
   "#####.........#######",
   "#########B###########",
   "#########.###########",
   "#.......#....C#..p..#",
   "#.#####.#.#####p#p#.#",
   "#.#...#p#.#...ppp.#.#",
   "#.#.#.#p#.#.#.....#.#",
   "#.#C#...pp.ppp....#.#",
   "#.#######pp.....pp#.#",
   "#.#..p#C............#",
   "#.#.#p#######.#.#.###",
   "#...#.pp......#.#...#",
   "#.#######.#####.#...#",
   "#.....#<#......p#...#",
   "#.###.#.#########.#.#",
   "#.....#p..........#.#"
  ]
 ],
 "d3": [
  [
   "#########################",
   "#...#...#.#..iii#.#...ii#",
   "#i#.#.#i#.#.###i#.#i#.###",
   "#i#...#i..#i.C#i#..i#...#",
   "#.#######.#i###i#######i#",
   "#.i..ii.ii..#..i#i....#.#",
   "#ii..ii.###.#.###i###.#.#",
   "#iiii.i.#...#...#...#.#>#",
   "#i###.#.###.###.###.#.#.#",
   "#ii.#.#iii#...#.....#..i#",
   "###.#.#i#i#.###########.#",
   "#iii#.#i#.#.#...#..i....#",
   "#.###.#i#.###.#.#.#######",
   "#.#..i..#.#...#i#.#.iiii#",
   "#.#.#ii.#i#.###i#.#.###.#",
   "#.#.#.iiii#...#.#.i.....#",
   "#.#.#...#####.#.#######.#",
   "#...#.....LC#.#iii.iii#.#",
   "#.###.###i###.#.###.#i#.#",
   "#..i#...#i#..i#..i#...#.#",
   "###i###.#i#.#####i#####.#",
   "#<.i....#...iii.#...ii..#",
   "#########################"
  ],
  [
   "###########################",
   "#i.<.ii.iiiN#......ii.....#",
   "#i#######i###.###########i#",
   "#i....#C#..i#.....#ii..i#i#",
   "#####.#L###.#####.#.#.#i#.#",
   "#i....#..i#i#.....#.#.#.ii#",
   "#i#######i#i#.#####.#.###.#",
   "#.....iiii#i..#...#C#...#.#",
   "#i#####i#.#####ii.###.#.#.#",
   "#i#i....#...#iiii...#.#i#i#",
   "#.#i#######i#.#.###.###i#i#",
   "#..i#.....ii#.#....iiiii#.#",
   "#####.###########i.i###.#.#",
   "#iii#i#...#..iii#i..#...#.#",
   "#.###i#.#.#.#i#i#...#.#####",
   "#i#...#.#.#.#.#i....#...i.#",
   "#i#.###.#i#.#.###########.#",
   "#.#ii.ii#i#.i.#ii...#i....#",
   "#.#######.###i#####.#i#####",
   "#.ii.i..#...#i#...#..ii.ii#",
   "#.#####.###i#.#.#.#.#iiii.#",
   "#.iii.#.#..i#>..#.#iii.i..#",
   "#####i#.#.#######.###i###.#",
   "#C...i#.ii.ii.....#....ii.#",
   "###########################"
  ],
  [
   "###########################",
   "#########.........#########",
   "#########....A..E.#########",
   "#########.........#########",
   "#########.........#########",
   "#########.........#########",
   "#############B#############",
   "#############.#############",
   "#.......ii#...#<...i#.ii.i#",
   "#.###.#####..i#.###i#.###i#",
   "#i..#..i#.iiii#...#...ii..#",
   "###i###i#.#.ii###.#...ii#.#",
   "#iii#.#i#...iiii#i......#.#",
   "#.###.#.#######.#i#####.#.#",
   "#.....#iii..i.#.#C#...i.#.#",
   "#.#####.#####i#.###.#.#####",
   "#.#.ii#...#..i#...#.#.ii..#",
   "#.#.#i###.#i#i#.#.#i###i#.#",
   "#...#...#.ii#i..#.#i..ii#.#",
   "#.#####.#.#.#####.#i#####.#",
   "#...#..iii#.#.ii.i#i#...#.#",
   "#.#.#.#####i#.#####i#i###.#",
   "#.#.#iii..#i#.#.#.ii.i#..i#",
   "#.#.###i#.#.#.#i#.#####i#i#",
   "#i#...#i#.....#i..#iii#i#.#",
   "#i###.#.#.ii#######i#.#.#i#",
   "#...#...#.i.#...#ii.#.#.#i#",
   "###.#########.#.#.###i#.#.#",
   "#.............#...#..ii.#.#"
  ]
 ],
 "d4": [
  [
   "###########################",
   "#..<#.....#..............>#",
   "#.###.###.#.###.....#.###.#",
   "#.#...LC#.#...#.....#.....#",
   "#.#.#####.###.###########.#",
   "#.#.#......C#...#.....#...#",
   "#.#.#.#########.#####.#.###",
   "#.#.#...........#.....#...#",
   "#.#.#######.....#.#.#####.#",
   "#...#...#.........#.#.....#",
   "#.###.#.#.###########.###.#",
   "#.#...#.#.......#.......#.#",
   "#.#.#.#.#######.#.#.....#.#",
   "#.#.#.#.........#.#.......#",
   "#.#.#.###.......#.###.###.#",
   "#...#.............#.......#",
   "###.#.#####.....###.#####.#",
   "#...#.#..........C#.#...#.#",
   "#.#####.###.###.###.#.#.#.#",
   "#.#.....#.......#...#.#.#.#",
   "#.#.#.###.###.#.#.#.#.#.#.#",
   "#.#...#.......#.#.#...#.#.#",
   "#.###.#.#######.#.###.#.#.#",
   "#.....#.........#.....#...#",
   "###########################"
  ],
  [
   "###########################",
   "#.......#.................#",
   "#.#####.#...#.#######.#.###",
   "#.....#.#...#.........#...#",
   "#.###.#.###.###...###.###.#",
   "#.#..>#.#.#...#.....#.#...#",
   "#.#.###.#.###.#...#.#.#.###",
   "#.#.#...#...#.#...#...#...#",
   "#.#.#.###.#.#.###.###.###.#",
   "#...#.#.....#.#...#C#.#...#",
   "###.#.#.#####.#.###L#.#.###",
   "#.....#.....#...#.....#...#",
   "#.#...###.#.#####.#######.#",
   "#.#.....#.#...#...#C#.....#",
   "#.#...#.#.###.#.###.#.###.#",
   "#.#...#.......#.....#<..#.#",
   "#.#.#.###.....#.#######.#.#",
   "#.#.............#.......#.#",
   "#.#.....#.....###.#######.#",
   "#.......#.......#...#.....#",
   "###.....#.#.###.###.###.###",
   "#C#.......#...#...#...#...#",
   "#.###.#####.#.#.#####.###.#",
   "#.....#...#.#...#...#...#.#",
   "#.#####.#.#.#####.#.###.#.#",
   "#.......#.........#.......#",
   "###########################"
  ],
  [
   "#############################",
   "#########.........###########",
   "#########....A....###########",
   "#########.........###########",
   "#########.........###########",
   "#########.........###########",
   "#############B###############",
   "#############.###############",
   "#.........#.................#",
   "#.#######.#.#########.#.###.#",
   "#.......#.#...#.....#.#.....#",
   "###.#####.###.#.#.###.#####.#",
   "#C#.#.......#.#.#.#...#.....#",
   "#.#.#.#####.#.#.###.#########",
   "#.#.#.........#.#.#...#.....#",
   "#.#.###########.#.###.#.###.#",
   "#...............#...#.....#.#",
   "#.#...#...#####.###.#####.#.#",
   "#.....#...#...#...#.....#.#.#",
   "#####.#...#.#.###.#####.#.#.#",
   "#...#.....#.#.#.....#...#.#.#",
   "#.#.###.#.#.###.###.#.###.#.#",
   "#.....#.#.#.........#...#...#",
   "#.#.#.#.#.#.#.....#.###.#.#.#",
   "#.#.#.#.#.#.#.........#.#.#.#",
   "#.#.#L#.#.#.#.#.#.....#.#.#.#",
   "#.#.#C#...#...#.#.....#.#.#.#",
   "#.#.###########.#.....#.#.#.#",
   "#<#...................#...#.#"
  ]
 ],
 "d5": [
  [
   "###########################",
   "#.....#l......#ll...LC#ll.#",
   "#.#.#.#l#...ll#.###.###l#.#",
   "#.#.#.ll#..ll.#..<#.#lll#.#",
   "#.#.#####.....#####.#l###.#",
   "#.#.#.l......lll..#...#...#",
   "#.#.#.###########.#...#.#.#",
   "#.#.#.........#...#....l#l#",
   "#l#.#########.#.###.ll###l#",
   "#l#.#>.l#.ll..#...#.......#",
   "###.#.#.#.#######.###.#####",
   "#...#.#...#...#.....#lllll#",
   "#.###.#####.#.#.###.#.#l#.#",
   "#...#.......#.#.ll..#...#.#",
   "#.#.#########.###########.#",
   "#.#...lll.#.#.#C..........#",
   "#####l###.#.#.###.#########",
   "#...#lll#...#...#.#.....ll#",
   "#.#l###l###.###.#.#.#####.#",
   "#.#l....l.ll#l..#.......#.#",
   "#.#####.l.###l#########.#.#",
   "#.#l........#.#..lllll#.#.#",
   "#l#l###...#.#l###l###l###.#",
   "#l..ll....#..lll.l#....l..#",
   "###########################"
  ],
  [
   "###########################",
   "#.............#.....#C#l..#",
   "#.#l#########l#.#.#.#.#l#.#",
   "#.#ll.#lll....#.#l#ll.#l#l#",
   "#.###.###.#####.#l###.#.#l#",
   "#.#.#...#...#....lll..#.#.#",
   "#.#.###.###.#l#...#.###.#.#",
   "#.....#...#.#l#ll.#.ll#.#l#",
   "#####.###.#.#.#.#.###l#.#.#",
   "#...#..ll.#..l#.#...#.#.#.#",
   "#.#.#####.###.#.###.#l#.#.#",
   "#.#lll#..l#l..#.#l.lllll#.#",
   "#l###.#.###l###.###ll.###.#",
   "#l#...#.#....l#......llll.#",
   "#l###.#.#.###l#####..l###l#",
   "#...#..l....#...#.l......l#",
   "###.###l..#.###.#.#########",
   "#...#.....#...#.#.#.....#C#",
   "#.#####...###.#.#.###l#.#.#",
   "#.....#.......#.#..lll#.#.#",
   "#.###l#########.#######.#l#",
   "#.#C#l..#l.>......#.l...#l#",
   "#.#.###.#l###.#####.#####l#",
   "#...#l..#l#...#...#.#.....#",
   "#.#.#l###l#####.#.#.#.#.#.#",
   "#ll.#l.<#l......#.......#.#",
   "###########################"
  ],
  [
   "#############################",
   "#########.........###########",
   "#########....A....###########",
   "#########.........###########",
   "#########.........###########",
   "#########.........###########",
   "#############B###############",
   "#############.###############",
   "#.......#..l..........#ll.LC#",
   "#######l#.###########.###.###",
   "#......l#.#ll..l#...#...#lll#",
   "#.#######.#.#.#l#l#l###.###.#",
   "#.ll..lll.#.#.#l#C#l.l#...#.#",
   "#.###########.#l#####.###.#.#",
   "#.#...llll....#.#...#...#l#.#",
   "#.#.###...#####.#.#.###.#l#.#",
   "#.#.ll......#...#.#.....#.#.#",
   "#.#######.#.#.###.#.#####.#.#",
   "#.....ll#.#.......#.#.....#.#",
   "#####.ll#.#...#####.#######.#",
   "#.#lll..#.#.....ll#...#.....#",
   "#.#.#####l#...###.###.#.###.#",
   "#.#.#....l#.ll......#.#.....#",
   "#.#.#####l#########l#.#.###.#",
   "#.#..lll#..ll.......#.#ll.#l#",
   "#.#####.###.#########.#l#.#l#",
   "#.#.....#...#.#..l..#...#.#.#",
   "#.#l#####l###.#.###.#####.#.#",
   "#..l.....l#<......#.........#"
  ]
 ],
 "d6": [
  [
   "#######################",
   "#.....................#",
   "#.###.....###.#######.#",
   "#.#.........#.....#.#.#",
   "#.#.#.....#.#####.#.#.#",
   "#.#.#.....#...#...#...#",
   "#.#.#.#.#.#####.###.###",
   "#...#.#.#...#...#.#.#.#",
   "#####.#####.#.###.#.#.#",
   "#...#.#..>..#.#.......#",
   "#.#.#.#.###.#.###.....#",
   "#.#...#...#.#...#.....#",
   "#.#####.#.#.###.#.....#",
   "#.#C....#.#...#.......#",
   "#.#####.#.###.#######.#",
   "#...#...#..C#.#...#...#",
   "###.#.###.###.#.#.#####",
   "#.#...#.#.....#<#.....#",
   "#.#####.#.#########.#.#",
   "#...#.....#...#...#.#.#",
   "#.#.#.#####.#.#.#.###.#",
   "#.#.........#...#.....#",
   "#######################"
  ],
  [
   "#######################",
   "#.......#...........#.#",
   "#######.#.#########.#.#",
   "#.....#.#.#...#...#...#",
   "#.###.#.#.#.###.#.###.#",
   "#.#C#.#.#<#.....#.....#",
   "#.#L#.#.###.###########",
   "#.#.......#...........#",
   "#.#######.#####.....#.#",
   "#.....#.....#.........#",
   "#####.#.#####.#.....#.#",
   "#.....#...#...#.......#",
   "#.#######.#.###.###.#.#",
   "#.....#...#.....#...#.#",
   "#.###.###.#######.###.#",
   "#.#.#...#.....#....>..#",
   "#.#.###.#####.#.#####.#",
   "#.....#.#.#...........#",
   "#####.#.#.#.....#####.#",
   "#C#...#.#...........#.#",
   "#.#.###.###.....#.###.#",
   "#.....#.........#.....#",
   "#######################"
  ],
  [
   "#########################",
   "#######.........#########",
   "#######....A....#########",
   "#######.........#########",
   "#######.........#########",
   "#######.........#########",
   "###########B#############",
   "###########.#############",
   "#.LC#.........#.........#",
   "#.###.#######.#.#.#####.#",
   "#...#.#C#.......#.....#.#",
   "#.#.#.#.#.#...#####.#.#.#",
   "#.#.....#.#.........#.#.#",
   "#########.#...#######.#.#",
   "#.........#...........#.#",
   "#.#########.#.#.#.#####.#",
   "#.#...#.......#.#.......#",
   "#.#.#.#.#######.#.....###",
   "#.#.#.#.#.....#.#.......#",
   "#.#.#.#.###.#.#.#.....#.#",
   "#.....#.....#.#.......#.#",
   "#.....#.###############.#",
   "#.....#...........#...#.#",
   "#.###.###.#######.#.#.#.#",
   "#...#...........#..<#...#"
  ],
  [
   "#########################",
   "#######.........#########",
   "#######....A....#########",
   "#######.........#########",
   "#######.........#########",
   "#######.........#########",
   "###########B#############",
   "###########.#############",
   "#.......#...#...........#",
   "#.#...#.#.#.#.....#.###.#",
   "#.#...#...#.#.....#.....#",
   "#.#...#####.#####.#####.#",
   "#.....#C#.#.....#...#...#",
   "#####.#.#.#####.#.#.#.###",
   "#.....#.#.#...#.#...#.#<#",
   "#.#####.#.#...#.###.#.#.#",
   "#.#.....#.....#.#...#...#",
   "#.#.###.###.#.#.#.#.#####",
   "#.#.#.....#.#...#.#.....#",
   "#.#.#.###.#.#####.###.#.#",
   "#.#...#...#...........#.#",
   "#.#.#.#.###############.#",
   "#.#.#.#.#.....#.........#",
   "#.###.#.#.###.#.#######.#",
   "#.....#...#.....#.......#"
  ]
 ],
 "sky": [
  [
   "#########################",
   "#.#.....................#",
   "#.#.#####...###.#######.#",
   "#...#...........#.....#.#",
   "#.###.###...#####.###.#.#",
   "#...#...#.........#C#...#",
   "#######.#.#########.###.#",
   "#...#...#.............#.#",
   "#.#.#.###.#...#.#######.#",
   "#.#...#...#...#.#.....#.#",
   "#.###.#####...#.#.###.#.#",
   "#.....#.......#.#.....#.#",
   "#.###.#.###...#.#.....#.#",
   "#...#C#.......#.........#",
   "#.#.###.###...#.#.....###",
   "#.#.....#.....#.#.....#.#",
   "#.#####.#.#####.#.###.#.#",
   "#.#...#.#.#>..#...#.#.#.#",
   "###.#.#.#.#.#.#####.#.#.#",
   "#<#.#.#.#.#...#.....#.#.#",
   "#.#.#.###.#.#.#.#.###.#.#",
   "#...#.....#.#...#.......#",
   "#########################"
  ],
  [
   "###########################",
   "#########.........#########",
   "#########....A....#########",
   "#########.........#########",
   "#########.........#########",
   "#########.........#########",
   "#############B#############",
   "#############.#############",
   "#.......#.....#...........#",
   "#.#####.#.###.#.#.#.#...#.#",
   "#.......#.#...#...#.#...#.#",
   "#.#.....#.#.###.###.#.#.#.#",
   "#.......#.#.....#.....#.#C#",
   "#.......#.#.#####.#.###.###",
   "#.......#.#.#.#.......#...#",
   "#...#.###.#.#.#.#####.#.#.#",
   "#...#.....#.......#.#.#.#.#",
   "###.#############.#.#.###.#",
   "#...#.....#.....#.#.......#",
   "#.###.###.#.###.#.#######.#",
   "#.#...#<..#...#.#...#.#...#",
   "#.#.#.#.###.###.###.#.#.###",
   "#.#.#.#.....#...#...#.#.#C#",
   "#.#.#.#######.#.#.###.#.#.#",
   "#.#.......#...#.#.#.#...#.#",
   "#.#######.#.#####.#.#.###.#",
   "#.........#.......#.......#"
  ],
  [
   "###########################",
   "#########.........#########",
   "#########....A....#########",
   "#########.........#########",
   "#########.........#########",
   "#########.........#########",
   "#############B#############",
   "#############.#############",
   "#...#...#.....#...#.......#",
   "#.#.#.#.#.###.#.#.#######.#",
   "#.#.#.#...#...#.#.#.....#.#",
   "#.#.#.#####.###.#.#.###.#.#",
   "#.#.#...#.#...#.......#.#.#",
   "#.#.###.#.###.#.......#.#.#",
   "#.#...#...#.#.........#...#",
   "#.#.#.###.#.###.....#.###.#",
   "#.#.....#...#C#.....#.....#",
   "#.#####.###.#.#####.#.#####",
   "#.....#.#...#.......#.....#",
   "#.###.#.#.###.###.###...#.#",
   "#.#...#.#.#...#.#.#.......#",
   "#.#.###.#.#.###.#.#.#...#.#",
   "#.#.......#.....#.......#.#",
   "#.#############.#########.#",
   "#.#..<#.......#.........#.#",
   "#.#.#.#####.#.#####.###.#.#",
   "#...#.......#.......#.....#"
  ]
 ],
 "o2": [
  [
   "#######################",
   "#######.........#######",
   "#######....A....#######",
   "#######.........#######",
   "#######.........#######",
   "#######.........#######",
   "###########B###########",
   "###########.###########",
   "#.....#...#...........#",
   "#.###.#.###.#.#########",
   "#..C#.....#.#.........#",
   "#.###.....#.#.....###.#",
   "#.................#...#",
   "#.###.....###.....#.#.#",
   "#...................#.#",
   "#####.###.#.#.....###.#",
   "#.....#...#.#.....#...#",
   "#.#####.###.#####.#.#.#",
   "#.......#....C#.....#.#",
   "#########.#####.#####.#",
   "#.........#...#...#...#",
   "#.#########.#.###.###.#",
   "#........<..#.........#"
  ]
 ],
 "o3": [
  [
   "###########################",
   "#....<............#.......#",
   "#.###############.#.#####.#",
   "#.........#...#...#.#.#lll#",
   "###.#####.#l#.#.###.#.#l#l#",
   "#ll.#.....#.#...#...#.#.#.#",
   "#l###...ll#.###.#.###.#.#.#",
   "#l#.......#.l.#.#lll#.#.#.#",
   "#.#.###.#####.#####.#l#.#l#",
   "#.#.#...#C..#.....#.#l..#l#",
   "#.#l#.#####.#....l#.#l.l#.#",
   "#.ll#.......#l...l#..lll..#",
   "###.#.###.#.#l###.###.#.###",
   "#...#...#.#...#....C#.#...#",
   "#.#####.#.###.#l#####.###.#",
   "#l#..ll.#...#.#l#.......#.#",
   "#l###l#####.#.#.#l#####.#.#",
   "#...#.......#.#.#l#.......#",
   "###.#########.#.#.#.#####l#",
   "#.......#C.ll.#...#.#.#...#",
   "#.#####.#######.###.#.#.###",
   "#.....#.ll#...#.#ll.#.#.#>#",
   "#.#.#####.#.#.#.#.###.#.#.#",
   "#.#.ll......#...l.........#",
   "###########################"
  ],
  [
   "#############################",
   "#########.........###########",
   "#########....A....###########",
   "#########.........###########",
   "#########.........###########",
   "#########.........###########",
   "#############B###############",
   "#############.###############",
   "#.....#.....................#",
   "#.#.###.#.###.#############.#",
   "#.#...#.#.....#.....#.......#",
   "#.###.#.#######.###.#.#####.#",
   "#.#.#.#...#.....#...#...#...#",
   "#.#.#.#.#.#.#####.#####.#.###",
   "#.#.#.....#.....#.......#...#",
   "#.#.#########...#...#.#.#####",
   "#.#...#...#.....#...#.#.#...#",
   "#.#.###.#.#.###.#...#.#.#.#.#",
   "#...#...#.#.#.......#.#...#.#",
   "###.#.###.#.#.#######.#.###.#",
   "#...#.#.....#...#.....#.#...#",
   "#.###.#########.#...###.#.#.#",
   "#...#<#.....#.........#.#.#.#",
   "###.#.#.###.#####...###.#.#.#",
   "#...#...#C#.....#.....#.#...#",
   "#.#######.#####.###.#.#.###.#",
   "#...........#C#.....#...#...#",
   "#.###.#####.#.###.#######.###",
   "#.....#.........#...........#"
  ]
 ],
 "d8": [
  [
   "###############",
   "#<....#.......#",
   "#.....#..C....#",
   "#..o..g.......#",
   "#.....#.......#",
   "#..k..#...>...#",
   "###############"
  ],
  [
   "#################",
   "#.....#.........#",
   "#.o...#..iiiii..#",
   "#.....#..i...i..#",
   "#..o..g..iiCii..#",
   "#.....#..i...i..#",
   "#k...k#..iiiii.>#",
   "#..<..#.........#",
   "#################"
  ],
  [
   "###############",
   "####.......####",
   "####...A...####",
   "####.......####",
   "#######B#######",
   "#######.#######",
   "#.......#.....#",
   "#.k..o..g..C..#",
   "#.......#.....#",
   "#.<.....#.....#",
   "###############"
  ]
 ]
};

/* ==== 12_townmap.js ==== */
const TOWNMAP={"T1":{"n":"あさひのむら",
"g":".",
"rows":["tttttttttt,,tttttttt",
"t...F.....,,..F....t",
"t.#######.,,######.t",
"t.#fffff#.,,#bfff#.t",
"t.#ccfcc#.,,#ffcf#.t",
"t.#fffff#.,,#bfff#.t",
"t.###d###.,,##d###.t",
"t.........,,.......t",
"t...F..,,,,,,,..F..t",
"t.......,..o.,.....t",
"t.######,,..######.t",
"t.#ffff#,,..#cfff#.t",
"t.#fbff#,,..#ffff#.t",
"t.###d##,,..###d##.t",
"t.F.....,,.F.......t",
"tttttttt,,..tttttttt"]},"T2":{"n":"みずぐるまのまち",
"g":".",
"rows":["ttttttttttt,,ttttttttttt",
"t.........,,,,.........t",
"t.#######.,,,,.#######.t",
"t.#fffff#.,,,,.#bbfff#.t",
"t.#ccfcc#.,,,,.#fffcf#.t",
"t.#fffff#.,,,,.#fffff#.t",
"t.###d###.,,,,.###d###.t",
"t..F......,,,,......F..t",
"t.,,,,,,,,,,o,,,,,,,,,.t",
"t.,.......,..........,.t",
"t.,.#####.,..#######.,.t",
"t.,.#fff#.,..#fffff#.,.t",
"t.,.#fcf#.,..#ccfcc#.,.t",
"t.,.#fff#.,..#fffff#.,.t",
"t.,.##d##.,..###d###.,.t",
"t.,,,,,,,,,,,,,,,,,,,,.t",
"t.....aa..F..F..xxxxx..t",
"t...............x...x..t",
"t...............xxxxx..t",
"tttttttttttttttttttttttt"]},"T3":{"n":"ふくろうのさと",
"g":".",
"rows":["tttttttttt,,tttttttttttt",
"t..t...F..,,..F....t..tt",
"t..#####..,,...######..t",
"t..#fff#..,,,..#bfff#..t",
"tt.#fbf#....,..#ffcf#..t",
"t..#fff#....,..#ffff#..t",
"t..##d##....,..###d##.tt",
"t....,,,,,,,,,,,,,.....t",
"t.t..,....t...t..,.~~~.t",
"t....,...........,.~~~.t",
"t....,..#######..,.....t",
"t..F.,..#fffff#.#####.tt",
"t....,..#ccfcc#.#fcf#..t",
"t.t..,..#fffff#.#fff#..t",
"t....,..###d###.##d##..t",
"t.t..,,,,,,,,,,,,,,....t",
"tt...t.......F.....t..tt",
"tttttttttttttttttttttttt"]},"T4":{"n":"ゆきあかりのまち",
"g":"*",
"rows":["^^^^^^^^^^^,,^^^^^^^^^^^",
"^****t*****,,*****t****^",
"^*#######**,,**#######*^",
"^*#fffff#**,,**#bbfff#*^",
"^*#ccfcc#**,,**#fffcf#*^",
"^*#fffff#**,,**#fffff#*^",
"^*###d###**,,**###d###*^",
"^*****,,,,,,,,,,,,*****^",
"^****t**,****o***,***t*^",
"^*******,********,*****^",
"^***#######*,,*#######*^",
"^*t*#fffff#*,,*#fffff#*^",
"^***#fffcf#*,,*#ccfcc#*^",
"^***#fffff#*,,*#fffff#*^",
"^***###d###*,,*###d###*^",
"^******,,,,,,,,,,,*****^",
"^^^^^^^^^^^^^^^^^^^^^^^^"]},"T5":{"n":"すなかぜのまち",
"g":"s",
"rows":["ssssssssss,,ssssssssssss",
"s.t......s,,s..ssss.t..s",
"s..#####..,,.sss.#####.s",
"s..#fbf#..,,...s.#fcf#.s",
"s..#fff#..,,.....#fff#.s",
"s.##d##.,,,,,,,..##d##.s",
"s...,,,,,,~~~~,,,,,....s",
"s.t..,...~~~~~~~..,..t.s",
"s....,...~~~~~~~..,....s",
"s.t..,....~~~~~...,..t.s",
"s....,,,,,,,,,,,,,,....s",
"s..#######.,,..#######.s",
"s..#fffff#.,,..#fbbff#.s",
"s..#ccfcc#.,,..#fffff#.s",
"s..###d###.,,..###d###.s",
"s.....,,,,,,,,,,,,.....s",
"ssssssssssssssssssssssss"]},"T6":{"n":"ほのおのまち",
"g":"v",
"rows":["^^^^^^^^^^^,,^^^^^^^^^^^",
"^vvvvvvvvvv,,vvvvvvvvvv^",
"^v#######vv,,vv#######v^",
"^v#fffff#vv,,vv#bbfff#v^",
"^v#ccfcc#vv,,vv#fffcf#v^",
"^v#fffff#vv,,vv#fffff#v^",
"^v###d###vv,,vv###d###v^",
"^vvvvv,,,,,,,,,,,,vvvvv^",
"^vvvvv,vvvvvavvvv,vvvvv^",
"^vvv#######v,,v#######v^",
"^vvv#fffff#v,,v#fffff#v^",
"^vvv#ccfcc#v,,v#ccfcc#v^",
"^vvv#fffff#v,,v#fffff#v^",
"^vvv###d###v,,v###d###v^",
"^vvvvvv,,,,,,,,,,,vvvvv^",
"^^^^^^^^^^^,,^^^^^^^^^^^"]},"T7":{"n":"うみねこみなと",
"g":".",
"rows":["tttttttttttt,,tttttttttt",
"t...........,,.........t",
"t...#######.,,.#######.t",
"t...#fffff#.,,.#bbfff#.t",
"t...#ccfcc#.,,.#fffcf#.t",
"t...#fffff#.,,.#fffff#.t",
"t...###d###.,,.###d###.t",
"t......,,,,,,,,,,,.....t",
"t..aa..,...,.....,..aa.t",
"t..#####...,.....#####.t",
"t..#fff#...,.....#fcf#.t",
"t..#fbf#...,.....#fff#.t",
"t..##d##...,.....##d##.t",
"t.....,,,,,,,,,,,,,....t",
"t,,,,,,,,,,,,,,,,,,,,,,t",
"~~~~~~~~~~~=~~~~~~~~~~~~",
"~~~~~~~~~~~=~~~~~~~~~~~~",
"~~~~~~~~~~~@~~~~~~~~~~~~"]},"T8":{"n":"ほしぞらのむら",
"g":".",
"rows":["tttttttttt,,tttttttttttt",
"t...F.....,,,......F...t",
"t.#######.,,,..#######.t",
"t.#fffff#.,,,..#bbfff#.t",
"t.#ccfcc#.,,,..#fffcf#.t",
"t.#fffff#.,,,..#fffff#.t",
"t.###d###.,,,..###d###.t",
"t....,,,,,,o,,,,,,.....t",
"t..F..,..........,...F.t",
"t.#######..,,..#######.t",
"t.#fffff#..,,..#fffff#.t",
"t.#fffcf#..,,..#ccfcc#.t",
"t.#fffff#..,,..#fffff#.t",
"t.###d###..,,..###d###.t",
"t......,,,,,,,,,,......t",
"t...#####.......xxxxx..t",
"t...#fff#.......x...x..t",
"t...##d##.......xxxxx..t",
"tttttttttttttttttttttttt"]},
"T9":{"n":"あけぼのむら",
"g":".",
"rows":["tttttttt,,tttttttttt",
"t.......,,.........t",
"t..1....,,....2....t",
"t.......,,.........t",
"t.r.....,,......r..t",
"t...,,,,,,,,,,,....t",
"t...,.........,....t",
"t.3.,.........,.4..t",
"t...,.........,....t",
"t...,,,,,,,,,,,....t",
"t.r......5......r..t",
"t..................t",
"tttttttttttttttttttt"]}};

/* ==== 20_maps.js ==== */
const FEAT={};
const FEATS={T1:'town',T2:'town',T3:'town',T4:'town',T5:'town',T6:'town',T7:'town',T8:'town',T9:'town',D1:'d1',D2:'d2',D3a:'d3',D3b:'d3',D4:'d4',D5:'d5',D6:'d6',D7:'sky',D8:'d8',O1:'o1',O2:'o2',O3:'o3',Q1:'hut'};
for(const k in FEATS)if(WF[k])FEAT[WF[k].x+','+WF[k].y]=k;
const DUNDOOR={d1:'D1',d2:'D2',d3:'D3a',d4:'D4',d5:'D5',d6:'D6',d8:'D8',sky:'D7',o1:'O1',o2:'O2',o3:'O3'};
const GUARDS=[
 {id:'ganirasu',f:'G1',lv:8,hi:['おおきな カニが はしを ふさいでいる！','ハサミード「チョキチョキ！ この はしは とおさない！\nとおりたければ はさみで しょうぶだ！」'],ok:'ハサミードは かわへ にげていった。\nはしを わたれるように なった！'},
 {id:'yukidon',f:'G2',lv:14,hi:['とうげに おおきな ゆきの かたまりが ある……\nうごいた！','ユキダイオウ「ゴゴゴ……。ゆきの くにへ\nはいる ものは こおらせて しまうぞ」'],ok:'ユキダイオウは ゆきに なって とけていった。\nとうげを こえられるように なった！'},
 {id:'sasorudo',f:'G3',lv:25,hi:['すなが もりあがって きょだいな さそりが あらわれた！','サソリオン「ほのおの まちへ いく つもりか？\nこの どくばりで ねむらせて やる！」'],ok:'サソリオンは すなの なかへ もぐっていった。\nにしへ いけるように なった！'},
 {id:'daioudako',f:'G4',lv:31,hi:['うみが ぐるぐる うずまいている……','ウズマキダコ「にしの しまへは\nいかせないタコ！ うずに のまれろ！」'],ok:'ウズマキダコは うみの そこへ しずんでいった。\nにしの しまの はまべに ふねを つけられる！'}
];
const guardAt=(x,y)=>P.map==='world'&&GUARDS.find(g=>WF[g.f].x===x&&WF[g.f].y===y&&!P.mb[g.id]);

const DUN={
 d1:{n:'モグラッパの あな',t:'cave',dark:1,z:['d1','d1'],bgm:'cave',boss:{2:'dorimogu'},
  ch:{1:[{i:'herb',n:2},{g:60}],2:[{ore:1},{medal:1},{tix:2}]},npc:{2:'gou'},alt:{2:'none'}},
 d2:{n:'ささやきのもり',t:'forest',z:['d2','d2','d2'],bgm:'cave',boss:{3:'gasutoru'},
  ch:{1:[{i:'herb',n:3},{medal:1}],2:[{w:['gou',3]},{seed:'seedS'},{tix:2},{wood:3}],3:[{k:'key'}]},alt:{3:'wind'}},
 o1:{n:'つきの ほこら',t:'tower',z:['o1'],bgm:'tower',boss:{1:'yorufuku'},
  ch:{1:[{w:['lili',2]},{ore:2},{medal:1}]},npc:{1:'hermit'},alt:{1:'hermit'}},
 d8:{n:'からくりやかた',t:'karakuri',z:['d8','d8','d8'],bgm:'karakuri',boss:{3:'karakuri'},
  ch:{1:[{medal:1}],2:[{medal:2}],3:[{seed:'seedL'},{ore:2}]},alt:{3:'satori'},puzzle:1},
 d3:{n:'こおりの どうくつ',t:'ice',dark:1,z:['d3','d3','d3'],bgm:'snow',boss:{3:'frostia'},
  ch:{1:[{w:['hero',5]},{i:'herb2',n:2}],2:[{ore:2},{medal:1},{w:['sora',3]}],3:[{i:'elix'}]},npc:{2:'sora'},alt:{3:'water'}},
 d4:{n:'すなの いせき',t:'ruins',z:['d4','d4','d4'],bgm:'cave',boss:{3:'goremoon'},
  ch:{1:[{w:['gou',5]},{g:900},{medal:1}],2:[{w:['sora',4]},{ore:2},{seed:'seedS'}],3:[{seed:'seedL'},{tix:3}]},alt:{3:'earth'}},
 d5:{n:'ほのおの かざん',t:'volcano',dark:1,z:['d5','d5','d5'],bgm:'cave',boss:{3:'magmadon'},
  ch:{1:[{w:['gou',6]},{medal:1}],2:[{ore:3},{seed:'seedV'},{g:2000}],3:[{w:['lili',3]},{tix:4}]},alt:{3:'fire'}},
 d6:{n:'つきのとう',t:'tower',z:['d6','d6','d6','d6'],bgm:'tower',boss:{3:'kagenaito',4:'hoshikurai'},
  ch:{1:[{i:'herb2',n:4},{medal:1}],2:[{seed:'seedS'},{a:['h',5]}],3:[{a:['s',5]},{i:'elix'}],4:[{seed:'seedL'}]},alt:{3:'starsword',4:'white'}},
 sky:{n:'よるのしろ',t:'sky',z:['sky','sky','sky'],bgm:'last',boss:{2:'meiga',3:'guramu'},
  ch:{1:[{i:'elix',n:2},{medal:1}],2:[{i:'mpnut',n:3},{tix:5}],3:[{seed:'seedV'}]},alt:{2:'up',3:'throne'}},
 o2:{n:'たいようの ほこら',t:'tower',z:['H'],bgm:'tower',boss:{1:'mamoribito'},ch:{1:[{seed:'seedV'},{medal:2}]},alt:{1:'staramor'}},
 o3:{n:'にじの すみか',t:'volcano',dark:1,z:['H','H'],bgm:'cave',boss:{2:'stelladora'},ch:{1:[{w:['sora',5]},{seed:'seedS'},{medal:2}],2:[{w:['lili',5]},{i:'elix',n:3}]},alt:{2:'rainbow'}}
};
const isDun=m=>m.includes('-');
const dunOf=m=>m.split('-')[0],floorOf=m=>+m.split('-')[1];
function rowsOf(m){if(m==='world')return WORLD;if(TOWNMAP[m])return TOWNMAP[m].rows;return DUNR[dunOf(m)]&&DUNR[dunOf(m)][floorOf(m)-1]}
function findTile(m,ch){const R=rowsOf(m);for(let y=0;y<R.length;y++){const x=R[y].indexOf(ch);if(x>=0)return{x,y}}return null}
function tileIn(m,x,y){const R=rowsOf(m);if(y<0||x<0||y>=R.length||x>=R[0].length)return m==='world'?'~':TOWNMAP[m]?'OUT':'#';return R[y][x]}
const tile=(x,y)=>tileIn(P.map,x,y);
const mapName=m=>m==='world'?'ソレイユ たいりく':TOWNMAP[m]?TOWNMAP[m].n:DUN[dunOf(m)].n+(DUNR[dunOf(m)].length>1?' '+floorOf(m)+'かい':'');
const TOWNBLOCK='#tc~oxSb^a@r12345';
function passable(x,y){
 const t=tile(x,y),m=P.map;
 if(m==='world'){
  if(P.fly)return x>=0&&y>=0&&x<WORLD.length&&y<WORLD.length;
  if(P.onShip)return t==='~'||(t!=='^'&&t!=='w'&&t!=='m');
  if(P.ship&&P.ship.x===x&&P.ship.y===y)return true;
  if(t==='m')return isNight();
  return !'~^w'.includes(t)}
 if(TOWNMAP[m])return t==='OUT'||!TOWNBLOCK.includes(t);
 if(t==='#')return false;
 return true;
}

/* ---------- からくり (いわと スイッチと とびら) ---------- */
function rocksOf(m){P.rocks=P.rocks||{};if(!P.rocks[m]){const R=rowsOf(m),a=[];R.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='o')a.push([x,y])}));P.rocks[m]=a}return P.rocks[m]}
const rockAt=(x,y)=>isDun(P.map)&&DUN[dunOf(P.map)].puzzle&&rocksOf(P.map).some(r=>r[0]===x&&r[1]===y);
function switchesOf(m){const R=rowsOf(m),a=[];R.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='k')a.push([x,y])}));return a}
function gateOpen(m){if(P.f['gate:'+m])return true;const rs=rocksOf(m);return switchesOf(m).every(([x,y])=>rs.some(r=>r[0]===x&&r[1]===y))}
async function tryPush(x,y,d){
 const[dx,dy]=DIRS[d],bx=x+dx,by=y+dy,bt=tile(bx,by);
 if(bt==='#'||'BCN<>AEL'.includes(bt)||(bt==='g'&&!gateOpen(P.map))||rockAt(bx,by))return false;
 const r=rocksOf(P.map).find(q=>q[0]===x&&q[1]===y);r[0]=bx;r[1]=by;SE.push();
 if(!P.f['gate:'+P.map]&&gateOpen(P.map)){P.f['gate:'+P.map]=1;busy=true;evRun(async()=>{SE.key();flashW();await say('カチッ！\nゴゴゴゴ……\nどこかで とびらが ひらいた！')})}
 return true;
}

/* ---------- まちの ひと ---------- */
const SHOPS={
 T1:{item:['herb','anti','wing'],wpn:{hero:[1,2],gou:[1],lili:[1],sora:[1]},arm:{a:[1,2],h:[1],s:[1]}},
 T2:{item:['herb','anti','wing'],wpn:{hero:[2,3],gou:[1,2],lili:[1],sora:[1,2]},arm:{a:[1,2,3],h:[1,2],s:[1,2]}},
 T3:{item:['herb','anti','wing','bell'],wpn:{hero:[3,4],gou:[2,3],lili:[1,2],sora:[2]},arm:{a:[2,3,4],h:[1,2],s:[1,2]}},
 T4:{item:['herb','herb2','anti','wing','bell'],wpn:{hero:[4,5],gou:[3],lili:[2],sora:[2,3]},arm:{a:[3,4,5],h:[2,3],s:[2,3]}},
 T5:{item:['herb','herb2','anti','wing','bell'],wpn:{hero:[5,6],gou:[3,4],lili:[2,3],sora:[3]},arm:{a:[4,5,6],h:[3],s:[3]}},
 T6:{item:['herb2','anti','wing','bell','mpnut'],wpn:{hero:[6,8],gou:[4,5],lili:[3,4],sora:[3,5]},arm:{a:[5,6,7],h:[3,4],s:[3,4]}},
 T7:{item:['herb2','anti','wing','bell','mpnut'],wpn:{hero:[6,8],gou:[4,5],lili:[3,4],sora:[3,5]},arm:{a:[6,7],h:[4],s:[4]}},
 T8:{item:['herb2','anti','wing','bell','mpnut'],wpn:{hero:[8],gou:[5],lili:[4],sora:[5]},arm:{a:[7],h:[4],s:[4]}},
 T9:{item:['herb','herb2','anti','wing','bell'],wpn:{hero:[],gou:[],lili:[],sora:[]},arm:{a:[],h:[],s:[]}}
};
const NPCS={
 T1:[[15,3,'inn','inn'],[6,3,'shop','wpn'],[4,3,'shop','arm'],[14,11,'shop','item'],[6,11,'elder','t1elder'],[9,8,'kid','t1kid',1],[3,8,'woman','t1w',1],[12,14,'man','t1m',1],[2,1,'old','t1old'],[17,9,'merchant','nightshop'],[17,14,'gossip','gossip']],
 T2:[[19,3,'inn','inn'],[6,3,'shop','wpn'],[4,3,'shop','arm'],[17,11,'shop','item'],[15,11,'shop','item2'],[6,11,'smith','smith'],[19,17,'man','ranch'],[11,9,'soldier','t2s'],[3,7,'woman','t2w',1],[20,9,'kid','t2k',1],[8,16,'old','t2old'],[5,17,'gacha','gacha'],[3,16,'medal','medalking'],[8,9,'gossip','gossip']],
 T3:[[18,3,'inn','inn'],[12,11,'shop','wpn'],[10,11,'shop','arm'],[19,12,'shop','item'],[5,3,'girl','lili'],[4,5,'sage','t3elder'],[11,8,'woman','t3w',1],[16,9,'kid','t3k',1],[3,13,'man','t3m',1],[21,13,'merchant','nightshop'],[18,9,'fisher','fish'],[6,9,'nun','temple'],[8,16,'gossip','gossip']],
 T4:[[19,3,'inn','inn'],[6,3,'shop','wpn'],[4,3,'shop','arm'],[19,11,'shop','item'],[17,11,'smith','smith'],[7,11,'oldw','t4old'],[11,9,'man','t4m',1],[16,9,'kid','t4k',1],[3,8,'soldier','t4s'],[19,9,'merchant','nightshop'],[7,9,'gossip','gossip']],
 T5:[[20,3,'shop','item'],[6,3,'inn','inn'],[7,12,'shop','wpn'],[5,12,'shop','arm'],[17,13,'man','ranch'],[19,12,'chief','t5chief'],[16,6,'woman','t5w',1],[7,9,'kid','t5k',1],[4,15,'old','t5old',1],[20,8,'gacha','gacha'],[3,10,'merchant','race'],[21,15,'gossip','gossip']],
 T6:[[19,3,'inn','inn'],[6,3,'shop','wpn'],[4,3,'shop','arm'],[19,10,'shop','item'],[17,10,'shop','item2'],[8,10,'smith','smith'],[6,10,'oldw','t6old'],[13,8,'man','t6m',1],[3,14,'soldier','t6s',1],[8,8,'merchant','nightshop'],[20,8,'gossip','gossip']],
 T7:[[19,3,'inn','inn'],[8,3,'shop','wpn'],[6,3,'shop','arm'],[20,10,'shop','item'],[6,10,'sailor','captain'],[12,14,'sailor','t7s',1],[2,10,'woman','t7w',1],[16,13,'kid','t7k',1],[18,8,'man','ranch'],[14,8,'gacha','gacha'],[5,14,'fisher','fish'],[21,13,'gossip','gossip']],
 T8:[[19,3,'inn','inn'],[6,3,'shop','wpn'],[4,3,'shop','arm'],[19,10,'shop','item'],[17,10,'smith','smith'],[6,16,'sage','t8sage'],[6,10,'elder','t8elder'],[14,8,'girl','t8g',1],[3,15,'man','ranch'],[10,15,'kid','t8k',1],[19,8,'gacha','gacha'],[12,15,'merchant','nightshop'],[21,15,'gossip','gossip']],
 T9:[[9,7,'elder','vilchief'],[14,3,'inn','inn'],[3,7,'farmer','vilfarm'],[15,7,'shop','vilshop'],[9,11,'sage','viltower'],[6,11,'kid','vilkid',1],[12,8,'woman','vilw',1]]
};
const VILREQ={inn:2,vilfarm:3,vilshop:4,viltower:5,vilkid:3,vilw:4};
const altK=(d,fl)=>'alt:'+d+'-'+fl;

/* ==== 30_ui.js ==== */
const goldEl=$('#gold'),msgEl=$('#msg'),mt=$('#mt'),nx=$('#nx'),menuEl=$('#menu'),statEl=$('#stat'),areaEl=$('#area');
let tapRes=null,typing=null;
function show(text){if(BOT){BOT.log&&BOT.log(text);return}msgEl.style.display='block';mt.textContent=text;nx.style.display='none'}
function hideMsg(){if(!BOT)msgEl.style.display='none'}
function say(text,o={}){
 if(BOT){BOT.log&&BOT.log(text);return Promise.resolve()}
 held=-1;holdLock=true;
 const auto=(state==='battle'&&!o.hold)||o.auto;
 const sp=[26,13,4][OPT.spd]||13;
 return new Promise(res=>{
  msgEl.style.display='block';nx.style.display='none';
  let i=0;mt.textContent='';
  clearInterval(typing);clearTimeout(tapRes&&tapRes.t);
  let fin=false;
  const end=()=>{if(fin)return;fin=true;tapRes=null;res()};
  const done=()=>{clearInterval(typing);typing=null;mt.textContent=text;
   if(auto){nx.style.display='none';const t=setTimeout(end,[900,560,300][OPT.spd]+text.length*[18,10,4][OPT.spd]);tapRes=()=>{clearTimeout(t);SE.cur();end()}}
   else{nx.style.display='inline';tapRes=()=>{SE.cur();end()}}};
  if(sp<=4){done();return}
  typing=setInterval(()=>{i+=OPT.spd===2?3:1;mt.textContent=text.slice(0,i);if(i>=text.length)done()},sp);
  tapRes=()=>done();
 });
}
function advance(){if(tapRes)tapRes()}
let menuSel=0,menuItems=[],menuRes=null,menuT=0,menuOnSel=null;
function choose(opts,o={}){
 if(BOT){return Promise.resolve(BOT.choose(opts.map(x=>typeof x==='string'?x:x.t),o.ctx||''))}
 const {cols=1,withMsg=false,small=false,onSel=null,start=0}=o;
 held=-1;holdLock=true;
 return new Promise(res=>{
  menuEl.className='win'+(cols===1?' one':cols===3?' three':'')+(withMsg?' withmsg':'')+(small?' sm':'');
  menuEl.style.display='grid';
  menuItems=opts;menuSel=start;menuT=performance.now();menuOnSel=onSel;
  menuEl.innerHTML='';
  opts.forEach((x,i)=>{
   const b=document.createElement('button');
   b.textContent=typeof x==='string'?x:x.t;
   if(x.s){const s=document.createElement('small');s.textContent=x.s;b.appendChild(s)}
   if(x.off)b.classList.add('off');
   b.addEventListener('click',e=>{e.stopPropagation();if(performance.now()-menuT<180)return;pick(i)});
   menuEl.appendChild(b);
  });
  hl();
  if(onSel)onSel(start);
  menuRes=res;
 });
}
function hl(){[...menuEl.children].forEach((b,i)=>{b.classList.toggle('sel',i===menuSel);if(i===menuSel&&b.scrollIntoView)b.scrollIntoView({block:'nearest'})})}
function pick(i){if(!menuRes)return;const r=menuRes;menuRes=null;menuOnSel=null;menuEl.style.display='none';SE.cur();r(i)}
function menuMove(d){if(!menuRes)return;const cols=menuEl.classList.contains('one')?1:menuEl.classList.contains('three')?3:2,n=menuItems.length;
 if(d===0)menuSel=(menuSel-cols+n)%n;else if(d===2)menuSel=(menuSel+cols)%n;else if(d===1&&cols>1)menuSel=(menuSel+1)%n;else if(d===3&&cols>1)menuSel=(menuSel-1+n)%n;SE.cur();hl();if(menuOnSel)menuOnSel(menuSel)}
async function ask(q,opts){show(q);return choose(opts,{withMsg:true,ctx:q})}
async function yes(q){return(await ask(q,['はい','いいえ']))===0}
function updStat(){
 if(BOT)return;
 statEl.innerHTML='';
 const ms=state==='battle'?members():[members()[0]];
 statEl.style.gridTemplateColumns=`repeat(${ms.length},minmax(0,1fr))`;
 statEl.classList.toggle('party',ms.length>1);
 ms.forEach(m=>{
  const col=document.createElement('div');col.className='col'+(m.o.hp<=0?' down':m.o.hp<=m.o.mhp/4?' low':'')+(m.o.st&&m.o.st.psn?' psn':'');
  const one=ms.length===1;
  const lines=[one?`${m.name} Lv${m.o.lv}`:m.name,`HP ${m.o.hp}${one?'／'+m.o.mhp:''}`];
  if(m.human&&m.o.mmp)lines.push(`MP ${m.o.mp}${one?'／'+m.o.mmp:''}`);else lines.push(`Lv ${m.o.lv}`);
  if(state==='field')lines.push(`G  ${P.gold}`);
  lines.forEach(l=>{const d=document.createElement('div');d.textContent=l;col.appendChild(d)});
  statEl.appendChild(col);
 });
}
function fade(){if(BOT)return Promise.resolve();return new Promise(r=>{const o=document.createElement('div');o.style.cssText='position:absolute;inset:0;background:#000;opacity:0;transition:opacity .35s;z-index:5';$('#screen').appendChild(o);requestAnimationFrame(()=>o.style.opacity=1);setTimeout(()=>{fadeMid&&fadeMid();fadeMid=null;o.style.opacity=0;setTimeout(()=>{o.remove();r()},350)},450)})}
let fadeMid=null;
function flashW(){if(BOT)return;const o=document.createElement('div');o.style.cssText='position:absolute;inset:0;background:#fff;opacity:.6;transition:opacity .2s;pointer-events:none';$('#screen').appendChild(o);requestAnimationFrame(()=>o.style.opacity=0);setTimeout(()=>o.remove(),250)}
let areaT=null;
function showArea(name){if(BOT||!areaEl)return;areaEl.textContent=name;areaEl.style.opacity=1;clearTimeout(areaT);areaT=setTimeout(()=>areaEl.style.opacity=0,1600)}
// なまえを いれる
function askName(){
 if(BOT)return Promise.resolve('テスト');
 const box=$('#namebox'),inp=$('#nmIn'),pre=$('#nmPre'),ok=$('#nmOk');
 return new Promise(res=>{
  box.hidden=false;inp.value='';
  pre.innerHTML='';['ゆうしゃ','あきら','ひかり','ゆう','まる'].forEach(n=>{const b=document.createElement('button');b.textContent=n;b.onclick=e=>{e.stopPropagation();inp.value=n};pre.appendChild(b)});
  const fin=()=>{const v=inp.value.replace(/\s/g,'').slice(0,6);if(!v){inp.focus();return}box.hidden=true;inp.blur();ok.onclick=null;res(v)};
  ok.onclick=e=>{e.stopPropagation();SE.cur();fin()};
  inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing)fin()};
  setTimeout(()=>{try{inp.focus()}catch(e){}},50);
 });
}
['pointerdown','click'].forEach(ev=>$('#namebox').addEventListener(ev,e=>e.stopPropagation()));

/* ==== 31_field.js ==== */
let state='title',busy=false,held=-1,steps=0,mv=null,trail=[],holdLock=false;
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
const SKEY='chiisana-yuusha5-v1';
let P=null;
const H=()=>P.party[0];
const has=id=>P.party.some(o=>o.id===id);
const members=()=>[...P.party.map(o=>({name:CH[o.id].name,o,human:true,hero:o.id==='hero'})),...P.pals.map(p=>({name:palName(p),o:p}))];
const alive=()=>members().filter(m=>m.o.hp>0);
const allDown=()=>members().every(m=>m.o.hp<=0);
const followers=()=>[...P.party.slice(1),...P.pals];
const palSlots=()=>PARTYMAX-P.party.length;
function resetTrail(){trail=[0,1,2,3,4,5].map(()=>({x:P.x,y:P.y}))}
const itemN=k=>P.items[k]||0;
function addItem(k,n=1){P.items[k]=Math.min(99,(P.items[k]||0)+n)}
function useItem(k){P.items[k]=Math.max(0,(P.items[k]||0)-1);if(!P.items[k])delete P.items[k]}
function applyName(){CH.hero.name=(P&&P.name)||'ゆうしゃ'}

const PDEF=()=>({pals:[],box:[],items:{},keys:{},f:{},mb:{},chest:{},door:{},vis:{},seen:{},beat:{},bond:{gou:0,lili:0,sora:0},repel:0,ore:0,home:'T1',clock:20,tix:0,spent:0,piyo:null,fly:false,
 name:'ゆうしゃ',look:{hair:0,band:0},medal:0,mgot:{},mrew:0,wood:0,vil:0,hint:{},rocks:{},day:0,farmDay:-1,towerDay:-1,raceWin:0,fishN:0});
function newP(){
 P=Object.assign(PDEF(),{party:[makeHuman('hero',1)],gold:50,items:{herb:3},map:'world',x:WF.T1.x,y:WF.T1.y+1,dir:2,ship:null,onShip:false});
 resetTrail();
}
function fixP(){
 const d=PDEF();
 for(const k in d)if(P[k]===undefined)P[k]=d[k];
 P.party.forEach(o=>{o.st=o.st||{};o.up=o.up||{};o.own=o.own||[0];o.job=o.job||NATJOB[o.id];o.jps=o.jps||{};o.jm=o.jm||{};o.tech=o.tech||[]});
 P.pals.forEach(p=>p.st=p.st||{});P.box.forEach(p=>p.st=p.st||{});
 if(!rowsOf(P.map)){P.map='world';const h=WF[P.home]||WF.T1;P.x=h.x;P.y=h.y+1}
 applyName();
}
const STORE=(typeof Shell!=='undefined'&&Shell.createStore)?Shell.createStore({app:'yusha5'}):null;
function save(){if(BOT||!P)return;if(STORE){STORE.data.app.save=JSON.parse(JSON.stringify(P));STORE.save();return}try{localStorage.setItem(SKEY,JSON.stringify(P))}catch(e){}}
function load(){if(STORE){const s=STORE.data.app.save;return s?JSON.parse(JSON.stringify(s)):null}try{const s=localStorage.getItem(SKEY);return s?JSON.parse(s):null}catch(e){return null}}
function saveOpt(){if(STORE){STORE.data.settings.opt=Object.assign({},OPT);STORE.save();return}try{localStorage.setItem(SKEY+'-opt',JSON.stringify(OPT))}catch(e){}}
function loadOpt(){if(STORE)return STORE.data.settings.opt||null;try{return JSON.parse(localStorage.getItem(SKEY+'-opt')||'null')}catch(e){return null}}

/* ---- まちの ひと (うごく) ---- */
let NPCR={};
const npcShown=(n,m)=>!(n.r==='lili'&&has('lili'))&&!(m==='T9'&&VILREQ[n.r]&&P.vil<VILREQ[n.r]);
function npcsOf(m){if(!NPCS[m])return[];if(!NPCR[m])NPCR[m]=NPCS[m].map(([x,y,k,r,w])=>({x,y,hx:x,hy:y,k,r,w,dir:2,t:1+Math.random()*3,m:null}));return NPCR[m].filter(n=>npcShown(n,m))}
function npcAt(x,y){return npcsOf(P.map).find(n=>(n.x===x&&n.y===y)||(n.m&&n.m.tx===x&&n.m.ty===y))}
function moveNpcs(dt){
 if(!TOWNMAP[P.map])return;
 for(const n of npcsOf(P.map)){
  if(n.m){n.m.t+=dt/.32;if(n.m.t>=1){n.x=n.m.tx;n.y=n.m.ty;n.m=null}continue}
  if(!n.w||busy)continue;
  n.t-=dt;if(n.t>0)continue;n.t=1.2+Math.random()*2.5;
  const d=rnd(0,3),[dx,dy]=DIRS[d],x=n.x+dx,y=n.y+dy;n.dir=d;
  if(Math.abs(x-n.hx)>2||Math.abs(y-n.hy)>2)continue;
  const t=tileIn(P.map,x,y);if(t==='OUT'||(TOWNBLOCK+'d=').includes(t))continue;
  if((x===P.x&&y===P.y)||(mv&&mv.tx===x&&mv.ty===y)||npcAt(x,y)||trail.some(q=>q.x===x&&q.y===y))continue;
  n.m={fx:n.x,fy:n.y,tx:x,ty:y,t:0};
 }
}

/* ---- ちいさなメダルの かくしばしょ (まちごとに 2こ) ---- */
let MSP=null;
function medalSpots(){
 if(MSP)return MSP;MSP=[];
 for(const t of Object.keys(TOWNMAP)){const R=TOWNMAP[t].rows,home=new Set((NPCS[t]||[]).map(n=>n[0]+','+n[1])),cand=[];
  for(let y=2;y<R.length-1;y++)for(let x=1;x<R[0].length-1;x++){const ch=R[y][x];if(!'.F*sv'.includes(ch)||home.has(x+','+y))continue;
   const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>R[y+b][x+a]);if(nb.some(q=>q==='d'))continue;if(nb.filter(q=>'.F*sv,'.includes(q)).length<2)continue;cand.push([x,y])}
  cand.sort((a,b)=>hash(a[0]+t.charCodeAt(1)*7,a[1])-hash(b[0]+t.charCodeAt(1)*7,b[1]));
  const pick=[];for(const p of cand){if(pick.every(q=>Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])>6))pick.push(p);if(pick.length>=2)break}
  pick.forEach(([x,y])=>MSP.push({m:t,x,y,k:'m:'+t+':'+x+','+y}))}
 return MSP;
}
const medalHere=(m,x,y)=>medalSpots().find(s=>s.m===m&&s.x===x&&s.y===y&&!P.mgot[s.k]);
async function getMedal(n=1,why=''){P.medal=(P.medal||0)+n;SE.medal();await say(`${why}ちいさなメダルを ${n}まい てにいれた！\n(いま ${P.medal}まい。みずぐるまのまちの メダルおじさんに みせよう)`)}

/* ---- とおれるか ---- */
const bossHere=(x,y)=>{if(!isDun(P.map))return null;const d=DUN[dunOf(P.map)],id=d.boss&&d.boss[floorOf(P.map)];return tile(x,y)==='B'&&id&&!P.mb[id]?id:null};
const nKey=()=>'n:'+P.map;
function blocked(x,y){
 const t=tile(x,y);
 if(isDun(P.map)){
  if(t==='B'&&bossHere(x,y))return true;
  if(t==='L'&&!P.door[P.map+':'+x+','+y])return true;
  if(t==='N'&&!P.f[nKey()])return true;
  if(t==='g'&&!gateOpen(P.map))return true;
  if(rockAt(x,y))return true;
 }
 if(!passable(x,y))return true;
 if(TOWNMAP[P.map]&&npcAt(x,y))return true;
 return false;
}
let bumpT=0;
function tryStep(d){
 P.dir=d;const[dx,dy]=DIRS[d],tx=P.x+dx,ty=P.y+dy;
 if(P.map==='world'&&P.fly){
  if(tx<0||ty<0||tx>=WORLD[0].length||ty>=WORLD.length)return;
  if(WZONE[ty][tx]==='H'&&!P.f.clear){if(performance.now()-bumpT>800){bumpT=performance.now();busy=true;evRun(async()=>{await say('ふしぎな かぜに おしもどされた……\n(よるのおうを たおしたら いけるように なるかも)')})}return}
  mv={fx:P.x,fy:P.y,tx,ty,t:0,from:{x:P.x,y:P.y}};return}
 if(P.map==='world'&&P.onShip&&tileIn('world',tx,ty)!=='~'){
  if('^w'.includes(tileIn('world',tx,ty)))return;
  const z=WZONE[ty][tx];
  if(z==='G'&&!P.mb.daioudako){if(performance.now()-bumpT>800){bumpT=performance.now();const g=GUARDS.find(q=>q.id==='daioudako');busy=true;evRun(async()=>{await guardEvent(g)})}return}
  if(z==='H'&&!P.f.clear){if(performance.now()-bumpT>800){bumpT=performance.now();busy=true;evRun(async()=>{await say('ふしぎな ちからで ふねが おしもどされる……\n(よるのおうを たおしたら いけるように なるかも)')})}return}
  P.ship={x:P.x,y:P.y};P.onShip=false;
  mv={fx:P.x,fy:P.y,tx,ty,t:0,from:{x:P.x,y:P.y}};SE.step();return;
 }
 if(rockAt(tx,ty)){
  if(!tryPushSync(tx,ty,d)){if(performance.now()-bumpT>900){bumpT=performance.now();SE.hurt()}return}
 }
 if(blocked(tx,ty)){
  const t=tile(tx,ty);
  if(isDun(P.map)&&'BLNg'.includes(t)&&performance.now()-bumpT>700){bumpT=performance.now();held=-1;busy=true;evRun(()=>bump(tx,ty))}
  return;
 }
 mv={fx:P.x,fy:P.y,tx,ty,t:0,from:{x:P.x,y:P.y}};if(!P.onShip)SE.step();
}
function tryPushSync(x,y,d){let ok=false;const[dx,dy]=DIRS[d],bx=x+dx,by=y+dy,bt=tile(bx,by);
 if(!(bt==='#'||'BCN<>AEL'.includes(bt)||(bt==='g'&&!gateOpen(P.map))||rockAt(bx,by))){ok=true;tryPush(x,y,d)}return ok}
async function evRun(f){busy=true;statEl.style.display='none';try{await f()}catch(e){console.error(e)}hideMsg();save();busy=false;held=-1}

/* ---- ばしょを うつる ---- */
function setMap(m,x,y,dir=2){
 P.map=m;P.x=x;P.y=y;P.dir=dir;resetTrail();steps=0;mv=null;
 if(m!=='world')P.onShip=false;
 if(isDun(m)&&DUN[dunOf(m)].puzzle&&!P.f['gate:'+m]&&P.rocks)delete P.rocks[m];
 bgm(mapBgm());
}
function mapBgm(){if(P.map==='world')return P.fly?'fly':P.onShip?'sea':'Dd'.includes(WZONE[P.y][P.x])?'snow':isNight()?'night':'field';if(P.map==='T9')return'village';if(TOWNMAP[P.map])return'town';return DUN[dunOf(P.map)].bgm}
async function goMap(m,x,y,dir=2){SE.stairs();if(!BOT){fadeMid=()=>setMap(m,x,y,dir);await fade()}else setMap(m,x,y,dir);showArea(mapName(m))}
function townEntry(t){const R=TOWNMAP[t].rows,x=R[0].indexOf(',');return{x:x<0?Math.floor(R[0].length/2):x,y:1}}
async function enterTown(t){
 const e=townEntry(t);P.vis[t]=1;P.home=t;await goMap(t,e.x,e.y,2);
 if(!P.f['v'+t]){P.f['v'+t]=1;await townHello(t)}
}
async function leaveTown(){const w=WF[P.map];await goMap('world',w.x,w.y,2)}
async function warpTo(t){const w=WF[t];SE.warp();if(!BOT){fadeMid=()=>setMap('world',w.x,w.y+1,2);await fade()}else setMap('world',w.x,w.y+1,2);P.onShip=false;showArea(mapName('world'))}

/* ---- ついた とき ---- */
async function onArrive(from){
 const m=P.map,t=tile(P.x,P.y);steps++;
 const back=()=>{if(P.map===m){P.x=from.x;P.y=from.y;resetTrail()}};
 if(m==='world'){
  tickClock();
  if(P.fly)return;
  if(P.ship&&!P.onShip&&P.ship.x===P.x&&P.ship.y===P.y){P.onShip=true;SE.door();bgm('sea');return}
  const gd=guardAt(P.x,P.y);
  if(gd){await evRun(async()=>{if(!await guardEvent(gd))back()});return}
  const f=FEAT[P.x+','+P.y];
  if(f){await evRun(()=>enterFeat(f));return}
  if(!P.onShip)bgm(mapBgm());
 }
 if(TOWNMAP[m]&&t==='OUT'){await evRun(leaveTown);return}
 if(isDun(m)){
  const d=dunOf(m),fl=floorOf(m);
  if(t==='<'){await evRun(async()=>{
   if(d==='sky'&&fl===1){await goMap('world',WF.D7.x,WF.D7.y,2);return}
   if(d==='sky'&&fl===3){const a=findTile('sky-2','A');await goMap('sky-2',a.x,a.y+1,2);return}
   if(d==='d6'&&fl===4){const a=findTile('d6-3','A');await goMap('d6-3',a.x,a.y+1,2);return}
   if(fl===1){const w=WF[DUNDOOR[d]];await goMap('world',w.x,w.y,2);return}
   const p=findTile(d+'-'+(fl-1),'>');await goMap(d+'-'+(fl-1),p.x,p.y,2)});return}
  if(t==='>'){await evRun(async()=>{const p=findTile(d+'-'+(fl+1),'<');await goMap(d+'-'+(fl+1),p.x,p.y,2)});return}
  if(t==='E'){await evRun(async()=>{await goMap('world',WF.D3b.x,WF.D3b.y+1,2)});return}
  if(t==='C'){const k=m+':'+P.x+','+P.y;if(!P.chest[k]){await evRun(()=>openChest(m,P.x,P.y));return}}
  if(t==='A'){await evRun(()=>altarEvent(d,fl));return}
  if(t==='i'){const[dx,dy]=DIRS[P.dir],nt=tile(P.x+dx,P.y+dy);if((nt==='i'||nt==='.')&&!blocked(P.x+dx,P.y+dy)){mv={fx:P.x,fy:P.y,tx:P.x+dx,ty:P.y+dy,t:0,from:{x:P.x,y:P.y},slide:1};return}}
  if(t==='l'||t==='p'){floorHurt(t==='l'?.05:.025,t==='l'?'あつい！':'どくの ぬまだ！')}
  if(DUN[d].puzzle&&fl===1&&!P.f.pzTip){P.f.pzTip=1;await evRun(async()=>{await say('おおきな いわが ある……\nむこうへ あるくと おせそうだ。');await say('(いわを まるい スイッチに のせると\nとびらが ひらくよ。こまったら かいだんで\nでて はいりなおすと もとに もどる)')});return}
 }
 stepPoison();
 if(P.repel>0){P.repel--;if(!P.repel&&!BOT){busy=true;await say('まものよけの ききめが きれた。');hideMsg();busy=false}}
 const z=zoneHere();
 if(z&&steps>3){
  const tt=tile(P.x,P.y);
  const rate=(isDun(m)?(DUN[dunOf(m)].puzzle?1/22:1/15):P.onShip?1/26:tt==='f'?1/10:tt==='h'?1/13:tt==='='||tt==='m'?0:1/20)*(m==='world'&&isNight()?1.25:1);
  if(RNG()<rate){
   if(P.repel>0&&H().lv>=ZL[z]+3)return;
   busy=true;await battle(pickEnemy(z),{zone:z});busy=false;held=-1;
  }
 }
}
function zoneHere(){if(P.fly)return null;if(isDun(P.map)){const d=DUN[dunOf(P.map)];return d.z[floorOf(P.map)-1]}if(P.map==='world'){const z=WZONE[P.y][P.x];return P.onShip?(z==='T'?'T':'S'):(z==='S'||z==='T'?null:z)}return null}
function pickEnemy(z){const L=ZL[z]||1;if(L>=3){const t=L<14?0:L<28?1:2,r=RNG();
  if(r<1/40&&L>=5)return['kirapo','hoshipo','nijipo'][t];if(r<1/40+1/32)return['kobanmogu','kinnya','ougondora'][t]}
 if(ZN[z]&&RNG()<.3)return pickOne(ZN[z]);
 return pickOne(ZT[z])}
let flashRed=0;
function floorHurt(r,msg){let any=0;members().forEach(m=>{if(m.o.hp>1){m.o.hp=Math.max(1,m.o.hp-Math.max(1,Math.round(m.o.mhp*r)));any=1}});if(any){SE.hurt();flashRed=.6;updStat();if(!P.f['fh'+msg]){P.f['fh'+msg]=1;showArea(msg)}}}
function stepPoison(){let any=0;members().forEach(m=>{if(m.o.st&&m.o.st.psn&&m.o.hp>1){m.o.hp--;any=1}});if(any){flashRed=.35;SE.poison();updStat()}}
/* ---- ひると よる ---- */
const DAYLEN=120,NIGHTLEN=60;
const isNight=()=>false; // 5では ひると よるの きりかえは おやすみ
function setClock(v){const was=isNight();P.clock=((v%(DAYLEN+NIGHTLEN))+(DAYLEN+NIGHTLEN))%(DAYLEN+NIGHTLEN);if(was!==isNight()){if(was)P.day=(P.day||0)+1;if(!BOT)showArea(isNight()?'☾ よるに なった':'☀ あさに なった');NPCR={};updStat()}}
function tickClock(n=1){setClock(P.clock+n)}
/* ---- ピィ ---- */
const shardN=()=>['wind','water','earth','fire','white'].filter(k=>P.keys[k]).length;
function piyoSt(){if(P.piyo==null)return -1;const n=shardN();return n>=5?4:n>=4?3:n>=3?2:n>=1?1:0}
const PIYON=['ふしぎな たまご','ピィ','ピィ','ピィ','ソラドリ'];
const piyoName=()=>PIYON[Math.max(0,piyoSt())];
async function flyUp(){
 if(P.map!=='world'||piyoSt()<4){await say('ここでは とべないよ。');return}
 if(P.onShip){await say('ふねの うえからは とべないよ。');return}
 P.fly=true;SE.big();if(!BOT){showArea('ソラドリに のって とびたった！')}bgm('fly');
 if(!P.f.flyTip){P.f.flyTip=1;await say('ソラドリ「ピィーッ！」\nゆうしゃたちは そらへ まいあがった！');await say('(そらでは まものに であわない。\nAボタンで おりる。まちや ダンジョンの うえで おりると\nそのまま はいれるよ)')}
}
async function flyDown(){
 const t=tile(P.x,P.y);
 if('^~w'.includes(t)){await say('ここには おりられない。\n(じめんの うえで おりよう)');return}
 P.fly=false;SE.stairs();resetTrail();bgm(mapBgm());
 const f=FEAT[P.x+','+P.y];if(f){await enterFeat(f)}
}
function healAllFull(){P.party.forEach(o=>{o.hp=o.mhp;o.mp=o.mmp;o.st={}});P.pals.forEach(p=>{p.hp=p.mhp;p.st={}})}

/* ---- Aボタン ---- */
async function interact(){
 if(busy||mv||state!=='field')return;
 if(P.map==='world'&&P.fly){await evRun(flyDown);return}
 const[dx,dy]=DIRS[P.dir],x=P.x+dx,y=P.y+dy;
 if(TOWNMAP[P.map]){
  let n=npcAt(x,y);if(!n&&tile(x,y)==='c')n=npcAt(x+dx,y+dy);
  if(!n&&tile(x,y)==='c')for(const[a,b]of[[1,0],[-1,0]]){const q=npcAt(x+dx+a,y+dy+b);if(q){n=q;break}}
  if(n){n.dir=(P.dir+2)%4;await evRun(()=>talkTo(n.r,n));return}
  if(tile(x,y)==='S'){await evRun(()=>readSign(P.map));return}
  if(tile(x,y)==='@'&&P.map==='T7'){await evRun(()=>talkTo('captain'));return}
  const ms=medalHere(P.map,x,y)||medalHere(P.map,P.x,P.y);
  if(ms){await evRun(async()=>{P.mgot[ms.k]=1;await say('あしもとで なにかが きらっと ひかった……');await getMedal(1)});return}
  if(P.map==='T9'&&'12345'.includes(tile(x,y))){await evRun(()=>vilSpot(tile(x,y)));return}
 }
 if(isDun(P.map)&&'BLN'.includes(tile(x,y))&&blocked(x,y)){await evRun(()=>bump(x,y));return}
 fieldMenu();
}
async function bump(x,y){
 const t=tile(x,y);
 if(t==='B'){const id=bossHere(x,y);if(id)await bossEvent(id);return}
 if(t==='L'){
  if(!P.keys.key){await say('かぎの かかった とびらだ。\nあかない……');return}
  P.door[P.map+':'+x+','+y]=1;SE.key();await say('まほうのかぎで とびらを あけた！');return}
 if(t==='N'){await dunNpc(dunOf(P.map),floorOf(P.map));return}
 if(t==='g'){await say('がっしりした てつの とびらだ。\nスイッチを ぜんぶ おせば ひらきそう……');return}
}
async function guardEvent(g){
 SE.boss();bgm('boss');
 for(const l of g.hi)await say(l);
 await hintNote(g.id);
 const k=await ask(`${EN[g.id].n}と たたかう？（めやす Lv ${g.lv}）`,['たたかう','やめておく']);
 hideMsg();
 if(k!==0){bgm(mapBgm());return false}
 const r=await battle(g.id,{zone:WZONE[WF[g.f].y][WF[g.f].x]});
 bgm(mapBgm());
 return r==='win';
}
async function hintNote(id){if(P.hint[id]&&EN[id].weak)await say(`(うわさで きいた：${EN[id].n}は\n「${ELN[EN[id].weak]}」に よわい！ ねらうと 2ばいの ダメージ)`)}

/* ==== 32_draw.js ==== */
function hash(x,y){let h=x*374761393+y*668265263;h=(h^(h>>13))*1274126177;return ((h^(h>>16))>>>0)/4294967295}
const GROUND={y:['#3d3566','#2e2852'],'.':['#78c955','#5fb043'],'*':['#eef5fb','#d3e2f0'],s:['#ecd59a','#d6ba78'],v:['#6a4a3e','#553830'],p:['#5e6b45','#4c5838']};
function drawGround(g,px,py,x,y){const G=GROUND[g]||GROUND['.'];c.fillStyle=G[0];c.fillRect(px,py,TS,TS);
 const h=hash(x,y);if(h>.45){c.fillStyle=G[1];const a=hash(y,x)*20+4,b=hash(x+7,y)*20+6;if(g==='.'){c.fillRect(px+a,py+b,2,5);c.fillRect(px+a+4,py+b+1,2,4)}else{ell(px+a+3,py+b+2,3,1.6);c.fill()}}
 if(g==='.'&&h>.94){c.fillStyle=hash(x,y+3)>.5?'#fff':'#ffd24a';ell(px+8+hash(y,x+2)*16,py+8+hash(x+2,y)*16,2.2,2.2);c.fill()}
 if(g==='v'&&h>.85){c.fillStyle='#e0532c';ell(px+6+h*18,py+20,2,1.4);c.fill()}}
function drawTree(px,py,snowy,dark){c.fillStyle='#6b4a2a';c.fillRect(px+14,py+20,4,9);ell(px+16,py+15,12,12);c.fillStyle=dark?'#1f6a2c':'#2f8a3a';c.fill();ell(px+12,py+11,5,4);c.fillStyle=snowy?'#fff':dark?'#2f8a3a':'#4fae4f';c.fill();if(snowy){ell(px+19,py+9,5,3);c.fill()}}
function drawMount(px,py,snowy){poly([[px+1,py+31],[px+16,py+2],[px+31,py+31]]);c.fillStyle=snowy?'#8d93a8':'#9a7c5c';c.fill();poly([[px+16,py+2],[px+31,py+31],[px+21,py+31]]);c.fillStyle=snowy?'#6f7590':'#7b5f44';c.fill();poly([[px+10,py+14],[px+16,py+2],[px+22,py+14],[px+16,py+11]]);c.fillStyle='#fff';c.fill();if(snowy){poly([[px+7,py+20],[px+10,py+14],[px+16,py+11],[px+22,py+14],[px+25,py+20],[px+16,py+16]]);c.fill()}}
function drawWater(px,py,x,y,T,col='#3f95e0'){c.fillStyle=col;c.fillRect(px,py,TS,TS);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;const o=Math.sin(T*2+x+y)*3;c.beginPath();c.moveTo(px+5+o,py+10);c.quadraticCurveTo(px+9+o,py+7,px+13+o,py+10);c.moveTo(px+17-o,py+22);c.quadraticCurveTo(px+21-o,py+19,px+25-o,py+22);c.stroke()}
function drawBridge(px,py,v){c.fillStyle='#b5793e';if(v){c.fillRect(px+3,py,TS-6,TS);c.fillStyle='#8c5a2b';for(let i=0;i<4;i++)c.fillRect(px+3,py+i*8+3,TS-6,2);c.fillStyle='#6b4420';c.fillRect(px+3,py,3,TS);c.fillRect(px+TS-6,py,3,TS)}else{c.fillRect(px,py+3,TS,TS-6);c.fillStyle='#8c5a2b';for(let i=0;i<4;i++)c.fillRect(px+i*8+3,py+3,2,TS-6);c.fillStyle='#6b4420';c.fillRect(px,py+3,TS,3);c.fillRect(px,py+TS-6,TS,3)}}
function drawChest(px,py,open){c.fillStyle='#8c5a2b';rr(px+6,py+12,20,15,3);c.fill();c.lineWidth=1.5;c.strokeStyle=OL;c.stroke();
 if(open){c.fillStyle='#5a3a1a';rr(px+6,py+5,20,8,3);c.fill();c.stroke();c.fillStyle='#2b1a0a';c.fillRect(px+8,py+13,16,3)}
 else{c.fillStyle='#a8743f';rr(px+6,py+8,20,8,4);c.fill();c.stroke();c.fillStyle='#ffcf3a';c.fillRect(px+14,py+13,4,6);c.fillRect(px+6,py+15,20,2)}}
function drawShip(px,py,T){const b=Math.sin(T*3)*1.5;c.save();c.translate(px+16,py+20+b);
 poly([[-14,-2],[14,-2],[10,8],[-10,8]]);c.fillStyle='#8c5a2b';c.fill();c.lineWidth=1.5;c.strokeStyle=OL;c.stroke();c.fillStyle='#6b4420';c.fillRect(-1,-24,2,22);
 poly([[1,-23],[1,-5],[13,-6]]);c.fillStyle='#fff';c.fill();c.stroke();poly([[-1,-20],[-1,-6],[-10,-7]]);c.fillStyle='#f4f0e0';c.fill();c.stroke();c.fillStyle='#e5484d';c.fillRect(1,-27,7,4);c.restore()}
function drawRock(px,py){ell(px+16,py+27,12,4);c.fillStyle='rgba(0,0,0,.25)';c.fill();poly([[px+4,py+26],[px+5,py+12],[px+12,py+5],[px+22,py+5],[px+28,py+13],[px+28,py+26]]);c.fillStyle='#9a95a8';c.fill();c.lineWidth=1.5;c.strokeStyle=OL;c.stroke();
 poly([[px+8,py+12],[px+13,py+8],[px+20,py+8],[px+17,py+13]]);c.fillStyle='#c4c0d4';c.fill();c.strokeStyle='#6d6884';c.lineWidth=1;c.beginPath();c.moveTo(px+20,py+18);c.lineTo(px+24,py+23);c.stroke()}

function wBase(x,y){const z=(WZONE[y]&&WZONE[y][x])||'A';return 'Dd'.includes(z)?'*':'Ee'.includes(z)?'s':z==='M'?'p':'.'}
const TOWNCOL={T1:['#f08a3a','#3fa0d6'],T2:['#3f8ad6','#f0c03a'],T3:['#7a5a3c','#3f9a4a'],T4:['#cfe0f5','#e2574c'],T5:['#e8a83a','#3fb0a0'],T6:['#d6452c','#3c2f2f'],T7:['#ffffff','#3f6fd6'],T8:['#3c3f9a','#ffcf3a'],T9:['#ff9a5a','#f4d35e']};
function drawFeat(k,px,py,T){
 if(k==='T9'&&P.vil<2){c.fillStyle='#8a7a6a';c.fillRect(px+4,py+18,10,10);c.fillRect(px+18,py+14,10,14);poly([[px+2,py+19],[px+9,py+12],[px+12,py+17]]);c.fillStyle='#6b5a4a';c.fill();c.fillStyle='#5a4a3a';c.fillRect(px+20,py+10,3,6);return}
 if(k[0]==='T'){const col=TOWNCOL[k];
  if(k==='T5'){c.fillStyle='#6b4420';c.fillRect(px+24,py+8,3,20);ell(px+25,py+8,8,3);c.fillStyle='#3f9a4a';c.fill();poly([[px+2,py+28],[px+11,py+10],[px+20,py+28]]);c.fillStyle=col[0];c.fill();c.lineWidth=1.2;c.strokeStyle=OL;c.stroke();c.fillStyle='#6b4420';c.fillRect(px+9,py+20,4,8);return}
  [[3,12,col[0]],[17,6,col[1]]].forEach(([ox,oy,cl])=>{c.fillStyle=k==='T6'?'#c9a089':'#fff3dc';c.fillRect(px+ox,py+oy+7,12,10);poly([[px+ox-2,py+oy+8],[px+ox+6,py+oy],[px+ox+14,py+oy+8]]);c.fillStyle=cl;c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();c.fillStyle='#6b4420';c.fillRect(px+ox+4,py+oy+11,4,6)});
  if(k==='T8'){c.fillStyle='#ffe27a';star(px+26,py+4,4,5);c.fill()}
  if(k==='T9'&&P.vil>=5){c.fillStyle='#ffe27a';star(px+27,py+3,4,5);c.fill()}return}
 if(k==='D8'){c.fillStyle='#8a6a4a';c.fillRect(px+5,py+10,22,20);poly([[px+2,py+11],[px+16,py+1],[px+30,py+11]]);c.fillStyle='#5a3a2a';c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();
  c.save();c.translate(px+16,py+17);c.rotate(T*1.5);c.fillStyle='#ffcf3a';for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.fillRect(-1.2,-6,2.4,3)}ell(0,0,4,4);c.fill();c.restore();c.fillStyle='#2b1a0a';c.fillRect(px+13,py+23,6,7);return}
 if(k==='D2'){ell(px+16,py+14,15,14);c.fillStyle='#1f5a2c';c.fill();ell(px+10,py+9,6,5);c.fillStyle='#2f7a3a';c.fill();c.fillStyle='#4a2f1d';c.fillRect(px+12,py+20,8,11);ell(px+16,py+25,3,4);c.fillStyle='#120a05';c.fill();return}
 if(k==='D4'){c.fillStyle='#c9a46c';[4,13,22].forEach(o=>{c.fillRect(px+o,py+8,6,22);c.fillStyle='#a8834f';c.fillRect(px+o,py+8,6,3);c.fillStyle='#c9a46c'});c.fillStyle='#a8834f';c.fillRect(px+2,py+5,28,4);return}
 if(k==='D6'){c.fillStyle='#3c2f5c';c.fillRect(px+8,py-14,16,44);c.fillStyle='#58468a';c.fillRect(px+8,py-14,5,44);poly([[px+6,py-14],[px+16,py-28],[px+26,py-14]]);c.fillStyle='#261d3d';c.fill();c.fillStyle='#ffcf3a';c.fillRect(px+14,py-6,4,5);c.fillRect(px+14,py+8,4,5);c.fillStyle='#120a1e';c.fillRect(px+12,py+22,8,9);return}
 if(k==='D7'){c.fillStyle='#2b2350';c.fillRect(px+2,py+4,28,26);c.fillStyle='#463a7a';[2,12,22].forEach(o=>{c.fillRect(px+o,py-4,8,10)});poly([[px+12,py-4],[px+16,py-16],[px+20,py-4]]);c.fillStyle='#1a1430';c.fill();c.fillStyle=`rgba(255,226,122,${.6+.4*Math.sin(T*3)})`;c.fillRect(px+14,py+8,4,5);c.fillStyle='#120c22';c.fillRect(px+12,py+20,8,10);c.fillStyle='#fff6c0';ell(px+26,py-10,4,4);c.fill();c.fillStyle='#2b2350';ell(px+28,py-11,3.4,3.4);c.fill();return}
 if(k==='O1'){c.fillStyle='#e8ecf8';c.fillRect(px+6,py+14,20,16);poly([[px+3,py+15],[px+16,py+4],[px+29,py+15]]);c.fillStyle='#3c4f9a';c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();c.fillStyle='#2b2340';c.fillRect(px+13,py+20,6,10);c.fillStyle='#fff6c0';ell(px+16,py+2,4,4);c.fill();c.fillStyle='#3c4f9a';ell(px+18,py+1,3.2,3.2);c.fill();return}
 if(k==='O2'){c.fillStyle='#f4f0e0';c.fillRect(px+6,py+14,20,16);poly([[px+3,py+15],[px+16,py+4],[px+29,py+15]]);c.fillStyle='#7a4fc8';c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();c.fillStyle='#2b2340';c.fillRect(px+13,py+20,6,10);return}
 if(k==='Q1'){c.fillStyle='#d9b380';c.fillRect(px+7,py+14,18,15);poly([[px+4,py+15],[px+16,py+5],[px+28,py+15]]);c.fillStyle='#8c5a2b';c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke();c.fillStyle='#6b4420';c.fillRect(px+14,py+21,5,8);c.fillStyle='#ccc';c.fillRect(px+20,py+2,3,6);return}
 const sn=k==='D3a',vol=k==='D5'||k==='O3';
 poly([[px+1,py+31],[px+16,py+3],[px+31,py+31]]);c.fillStyle=sn?'#8d93a8':vol?'#5a2c22':'#9a7c5c';c.fill();if(sn){poly([[px+10,py+14],[px+16,py+3],[px+22,py+14]]);c.fillStyle='#fff';c.fill()}
 ell(px+16,py+25,8,7);c.fillStyle='#1a1410';c.fill();if(vol){c.fillStyle='rgba(255,120,40,.5)';ell(px+16,py+4,5+Math.sin(T*4)*1.5,3);c.fill()}
}
function drawWTile(t,x,y,px,py,T){
 if(t==='~'){drawWater(px,py,x,y,T);return}
 if(t==='w'){drawWater(px,py,x,y,T,'#4fa8e8');return}
 if(t==='='){drawWater(px,py,x,y,T,'#4fa8e8');drawBridge(px,py,true);return}
 if(t==='m'){drawWater(px,py,x,y,T,'#4fa8e8');if(isNight()){c.fillStyle=`rgba(255,246,190,${.75+.2*Math.sin(T*3+x)})`;c.fillRect(px,py+5,TS,TS-10);c.fillStyle='rgba(255,255,255,.9)';ell(px+8+((T*12+x*7)%16),py+16,2,2);c.fill()}else{c.fillStyle=`rgba(255,246,190,${.12+.08*Math.sin(T*2+x)})`;c.fillRect(px,py+8,TS,TS-16)}return}
 if(t==='y'){drawGround('y',px,py,x,y);if(hash(x,y)>.8){c.fillStyle='#ffe27a';star(px+8+hash(y,x)*16,py+8+hash(x,y+1)*16,2.5,5);c.fill()}return}
 const g=t==='s'||t==='*'||t==='p'||t==='v'?t:wBase(x,y);
 drawGround(g==='.'||g==='*'||g==='s'||g==='p'||g==='v'?g:'.',px,py,x,y);
 if(t==='h'){c.fillStyle=g==='*'?'#d3e2f0':g==='s'?'#d6ba78':'#5fae45';c.beginPath();c.arc(px+10,py+24,8,Math.PI,0);c.arc(px+23,py+20,7,Math.PI,0);c.fill();c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=1.2;c.beginPath();c.arc(px+10,py+24,8,Math.PI,0);c.stroke();c.beginPath();c.arc(px+23,py+20,7,Math.PI,0);c.stroke()}
 else if(t==='f')drawTree(px,py,false,false);
 else if(t==='F')drawTree(px,py,true,false);
 else if(t==='^')drawMount(px,py,g==='*'||'Dd'.includes((WZONE[y]&&WZONE[y][x])||''));
}
function drawRubble(px,py){c.fillStyle='#8a7a6a';[[6,20,9,7],[16,14,10,12],[10,8,7,7]].forEach(([a,b,w,h])=>{rr(px+a,py+b,w,h,2);c.fill();c.lineWidth=1;c.strokeStyle=OL;c.stroke()});c.fillStyle='#6b4420';c.fillRect(px+3,py+26,22,3)}
function drawVil(t,px,py,T){
 const n=+t,built=P.vil>=n;
 if(!built){drawRubble(px,py);if(n===P.vil+1&&Math.floor(T*2)%2){c.fillStyle='#ffe27a';c.font='900 14px sans-serif';c.textAlign='center';c.strokeStyle=OL;c.lineWidth=3;c.strokeText('?',px+16,py+6);c.fillText('?',px+16,py+6)}return}
 if(n===1){ell(px+16,py+18,12,10);c.fillStyle='#9aa3b5';c.fill();c.lineWidth=1.5;c.strokeStyle=OL;c.stroke();ell(px+16,py+18,7,5);c.fillStyle='#3f95e0';c.fill();c.fillStyle='#6b4420';c.fillRect(px+5,py+2,2,16);c.fillRect(px+25,py+2,2,16);c.fillRect(px+5,py+2,22,3);return}
 if(n===3){c.fillStyle='#8a5a2b';c.fillRect(px+1,py+4,30,26);for(let i=0;i<4;i++){c.fillStyle='#6b4420';c.fillRect(px+2,py+7+i*6,28,2);for(let j=0;j<5;j++){c.fillStyle='#5fc44a';ell(px+5+j*6,py+6+i*6,2,2.6);c.fill()}}return}
 const roof=n===2?'#e5484d':n===4?'#3f8fd6':'#7a4fc8';
 if(n===5){c.fillStyle='#e8e0d0';c.fillRect(px+9,py-14,14,44);c.lineWidth=1;c.strokeStyle=OL;c.strokeRect(px+9,py-14,14,44);poly([[px+7,py-14],[px+16,py-26],[px+25,py-14]]);c.fillStyle=roof;c.fill();c.stroke();c.fillStyle='#ffe27a';star(px+16,py-30,4,5);c.fill();c.fillStyle='#6b4420';c.fillRect(px+13,py+22,6,8);return}
 c.fillStyle='#fff3dc';c.fillRect(px+3,py+12,26,18);c.lineWidth=1;c.strokeStyle=OL;c.strokeRect(px+3,py+12,26,18);poly([[px+1,py+13],[px+16,py+1],[px+31,py+13]]);c.fillStyle=roof;c.fill();c.stroke();c.fillStyle='#6b4420';c.fillRect(px+13,py+20,6,10);
 c.fillStyle='#fff';c.font='800 8px sans-serif';c.textAlign='center';c.fillText(n===2?'INN':'SHOP',px+16,py+11);
}
function drawTTile(t,x,y,px,py,T,g){
 const R=rowsOf(P.map);
 if(t==='OUT'||t==='t'){drawGround(g,px,py,x,y);drawTree(px,py,g==='*',true);return}
 if(t==='~'||t==='@'){drawWater(px,py,x,y,T);if(t==='@'&&(P.f.sail||P.f.shipOk))drawShip(px,py,T);return}
 if(t==='='){drawWater(px,py,x,y,T);drawBridge(px,py,R[y-1]&&R[y-1][x]!=='~'||R[y+1]&&'~@'.includes(R[y+1][x]));return}
 if(t==='#'){const front=!(R[y+1]&&R[y+1][x]==='#');c.fillStyle='#8a6a4a';c.fillRect(px,py,TS,TS);c.fillStyle='#a8845e';c.fillRect(px,py,TS,front?12:TS);c.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<4;i++)c.fillRect(px,py+i*8+7,TS,1.5);if(front){c.fillStyle='#6b4f36';c.fillRect(px,py+TS-4,TS,4)}return}
 if('fcbd'.includes(t)){c.fillStyle='#d9b380';c.fillRect(px,py,TS,TS);c.fillStyle='#c49c68';for(let i=0;i<4;i++)c.fillRect(px,py+i*8+7,TS,1.5);
  if(t==='c'){c.fillStyle='#8c5a2b';c.fillRect(px,py+6,TS,20);c.fillStyle='#a8743f';c.fillRect(px,py+6,TS,6);c.lineWidth=1.2;c.strokeStyle=OL;c.strokeRect(px,py+6,TS,20)}
  if(t==='b'){c.fillStyle='#fff';rr(px+5,py+3,22,27,4);c.fill();c.lineWidth=1.2;c.strokeStyle=OL;c.stroke();c.fillStyle='#4c7be2';rr(px+5,py+13,22,17,3);c.fill();c.stroke()}
  if(t==='d'){c.fillStyle='#6b4420';c.fillRect(px+4,py,4,TS);c.fillRect(px+24,py,4,TS);c.fillRect(px+4,py,24,4)}
  return}
 drawGround(t===','?g:('*sv'.includes(t)?t:g),px,py,x,y);
 if(t===','){c.fillStyle=g==='*'?'#c6d3e2':g==='s'?'#e0c486':g==='v'?'#8a6a58':'#e3cf9b';c.fillRect(px,py,TS,TS);c.fillStyle='rgba(0,0,0,.08)';if(hash(x,y)>.5){ell(px+8+hash(y,x)*16,py+10+hash(x,y)*12,3,2);c.fill()}}
 else if(t==='F'){[[8,10,'#ff6f8f'],[22,8,'#ffd24a'],[14,22,'#fff'],[26,24,'#ff6f8f']].forEach(([a,b,cl])=>{ell(px+a,py+b,3,3);c.fillStyle=cl;c.fill();ell(px+a,py+b,1.2,1.2);c.fillStyle='#ffb000';c.fill()})}
 else if(t==='o'){ell(px+16,py+18,12,10);c.fillStyle='#9aa3b5';c.fill();c.lineWidth=1.5;c.strokeStyle=OL;c.stroke();ell(px+16,py+18,7,5);c.fillStyle='#3f95e0';c.fill();c.fillStyle='#6b4420';c.fillRect(px+5,py+2,2,16);c.fillRect(px+25,py+2,2,16);c.fillRect(px+5,py+2,22,3)}
 else if(t==='x'){c.fillStyle='#b5793e';c.fillRect(px,py+12,TS,3);c.fillRect(px,py+21,TS,3);c.fillRect(px+5,py+8,4,20);c.fillRect(px+21,py+8,4,20)}
 else if(t==='S'){c.fillStyle='#6b4420';c.fillRect(px+14,py+14,4,16);c.fillStyle='#d9b380';rr(px+5,py+4,22,13,2);c.fill();c.lineWidth=1.2;c.strokeStyle=OL;c.stroke();c.fillStyle='#6b4420';c.fillRect(px+9,py+8,14,1.5);c.fillRect(px+9,py+12,10,1.5)}
 else if(t==='^'){poly([[px+3,py+30],[px+12,py+8],[px+20,py+14],[px+29,py+30]]);c.fillStyle='#8a7a6a';c.fill();c.lineWidth=1.2;c.strokeStyle=OL;c.stroke()}
 else if(t==='a'){c.fillStyle='#a8743f';rr(px+7,py+6,18,22,5);c.fill();c.lineWidth=1.2;c.strokeStyle=OL;c.stroke();c.fillStyle='#6b4420';c.fillRect(px+7,py+11,18,2);c.fillRect(px+7,py+21,18,2)}
 else if(t==='r')drawRubble(px,py);
 else if('12345'.includes(t))drawVil(t,px,py,T);
}
const DPAL={cave:['#3a2e28','#4f4038','#2a201c','#6e5d50','#5e4f44'],forest:['#163f20','#2f7a3a','#0e2a15','#5c8a3c','#4f7a33'],swamp:['#2f3a22','#4f6038','#1c2414','#6a7048','#5a603c'],
 ice:['#4f74a8','#8fb6dd','#33507a','#d6ecf8','#bcdcef'],ruins:['#a8834f','#c9a46c','#7a5a33','#e3cf9b','#d1ba84'],volcano:['#3a1f1a','#5a2c22','#220f0c','#6b3a2c','#5a3024'],
 tower:['#3c2f5c','#58468a','#261d3d','#7b6fa0','#6c6090'],sky:['#8fd0ff','#ffffff','#bfe3ff','#ece8ff','#dcd6f8'],karakuri:['#4a3424','#7a5a3a','#2a1d14','#c9a878','#b8956a']};
function drawDTile(t,x,y,px,py,T,th){
 const p=DPAL[th]||DPAL.cave,m=P.map,d=dunOf(m),fl=floorOf(m);
 if(t==='#'){
  if(th==='forest'){c.fillStyle=p[0];c.fillRect(px,py,TS,TS);ell(px+10,py+12,10,10);c.fillStyle=p[1];c.fill();ell(px+23,py+21,10,10);c.fillStyle='#246a30';c.fill();return}
  if(th==='sky'){c.fillStyle=p[0];c.fillRect(px,py,TS,TS);c.fillStyle='#fff';ell(px+10,py+18,10,8);c.fill();ell(px+22,py+16,11,9);c.fill();ell(px+16,py+10,8,7);c.fill();return}
  c.fillStyle=p[0];c.fillRect(px,py,TS,TS);c.fillStyle=p[1];c.fillRect(px+2,py+2,13,12);c.fillRect(px+17,py+16,13,13);if(th==='ice'){c.fillStyle='rgba(255,255,255,.45)';c.fillRect(px+3,py+3,4,8)}
  if(th==='karakuri'&&hash(x,y)>.7){c.save();c.translate(px+9,py+8);c.rotate(T*(hash(y,x)>.5?1:-1));c.fillStyle='#c9a24a';for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.fillRect(-1,-6,2,3)}ell(0,0,3.5,3.5);c.fill();c.restore()}
  c.fillStyle=p[2];c.fillRect(px,py+TS-3,TS,3);return}
 c.fillStyle=p[3];c.fillRect(px,py,TS,TS);
 if(th==='tower'||th==='sky'||th==='ruins'||th==='karakuri'){c.strokeStyle='rgba(0,0,0,.1)';c.lineWidth=1;c.strokeRect(px+.5,py+.5,TS-1,TS-1)}
 else if(hash(x,y)>.6){c.fillStyle=p[4];ell(px+10+hash(y,x)*12,py+12+hash(x,y)*10,3,2);c.fill()}
 if(t==='i'){c.fillStyle='#bfe8ff';c.fillRect(px,py,TS,TS);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(px+4,py+5,10,2);c.fillRect(px+18,py+20,8,2);c.strokeStyle='rgba(120,180,220,.5)';c.strokeRect(px+.5,py+.5,TS-1,TS-1)}
 else if(t==='l'){const a=.5+.5*Math.sin(T*3+x+y);c.fillStyle='#e0532c';c.fillRect(px,py,TS,TS);c.fillStyle=`rgba(255,200,60,${a})`;ell(px+10,py+12,6,3);c.fill();ell(px+22,py+23,5,3);c.fill()}
 else if(t==='p'){c.fillStyle='#7a4f8a';c.fillRect(px,py,TS,TS);c.fillStyle='rgba(200,150,230,.7)';const k=(T*1.5+hash(x,y))%1;ell(px+10,py+20-k*6,3*(1-k)+1,3*(1-k)+1);c.fill();ell(px+22,py+12,2.5,2.5);c.fill()}
 else if(t==='<'){c.fillStyle='#c9a46c';for(let i=0;i<4;i++){c.fillRect(px+4+i*2,py+22-i*6,24-i*4,5)}c.fillStyle='rgba(255,250,210,.35)';ell(px+16,py+6,10,6);c.fill()}
 else if(t==='>'){c.fillStyle='#1a1410';c.fillRect(px+4,py+4,24,24);c.fillStyle='#8a7a6a';for(let i=0;i<4;i++)c.fillRect(px+5+i*2,py+5+i*6,22-i*4,3)}
 else if(t==='E'){c.fillStyle='#c99a62';c.fillRect(px+9,py+2,3,28);c.fillRect(px+20,py+2,3,28);for(let i=0;i<4;i++)c.fillRect(px+9,py+5+i*7,14,2);const g=c.createRadialGradient(px+16,py+4,2,px+16,py+4,20);g.addColorStop(0,'rgba(255,250,210,.7)');g.addColorStop(1,'rgba(255,250,210,0)');c.fillStyle=g;c.fillRect(px-4,py-4,40,30)}
 else if(t==='C')drawChest(px,py,P.chest[m+':'+x+','+y]);
 else if(t==='L'&&!P.door[m+':'+x+','+y]){c.fillStyle='#8c5a2b';rr(px+3,py+1,26,30,4);c.fill();c.lineWidth=1.5;c.strokeStyle=OL;c.stroke();c.fillStyle='#ffcf3a';ell(px+16,py+15,3,3);c.fill();c.fillRect(px+15,py+16,2,6);c.fillStyle='#6b4420';c.fillRect(px+3,py+8,26,2);c.fillRect(px+3,py+22,26,2)}
 else if(t==='A')drawAltar(d,fl,px,py,T);
 else if(t==='k'){const on=rocksOf(m).some(r=>r[0]===x&&r[1]===y);ell(px+16,py+17,12,8);c.fillStyle='#5a4a3a';c.fill();ell(px+16,py+(on?18:15),10,6);c.fillStyle=on?'#5be07a':'#ff6a5a';c.fill();c.lineWidth=1.5;c.strokeStyle=OL;c.stroke()}
 else if(t==='g'&&!gateOpen(m)){c.fillStyle='#3a2a1a';c.fillRect(px,py,TS,TS);c.fillStyle='#b8c0cc';for(let i=0;i<4;i++){c.fillRect(px+3+i*8,py+1,4,TS-2)}c.fillRect(px,py+6,TS,3);c.fillRect(px,py+22,TS,3);c.lineWidth=1;c.strokeStyle=OL;c.strokeRect(px+.5,py+.5,TS-1,TS-1)}
}
function altarKind(d,fl){return(DUN[d].alt||{})[fl]}
function altarDone(d,fl){const k=altarKind(d,fl);return k==='none'||k==='hermit'||!!P.f[altK(d,fl)]}
function drawAltar(d,fl,px,py,T){
 const k=altarKind(d,fl),seal=['wind','water','earth','fire','none','hermit'].includes(k),lit=seal?(k==='none'||k==='hermit'||P.f[altK(d,fl)]):!P.f[altK(d,fl)];
 if(seal){ell(px+16,py+18,14,10);c.fillStyle='#cfd6e6';c.fill();ell(px+16,py+18,11,7);c.fillStyle=lit?'#5fc8ff':'#4a3a6a';c.fill();
  if(lit){c.fillStyle=`rgba(255,255,255,${.5+.4*Math.sin(T*4)})`;ell(px+12,py+16,3,1.5);c.fill();const g=c.createRadialGradient(px+16,py+14,2,px+16,py+14,22);g.addColorStop(0,'rgba(160,230,255,.5)');g.addColorStop(1,'rgba(160,230,255,0)');c.fillStyle=g;c.fillRect(px-8,py-8,48,44)}
  else{c.fillStyle='rgba(120,60,160,.6)';ell(px+16,py+12-((T*20)%10),3,3);c.fill()}
  return}
 c.fillStyle='#d9d3e8';c.fillRect(px+8,py+14,16,14);c.fillStyle='#b7aed0';c.fillRect(px+6,py+26,20,4);c.lineWidth=1.2;c.strokeStyle=OL;c.strokeRect(px+8,py+14,16,14);
 if(lit){c.save();c.translate(px+16,py+10+Math.sin(T*3)*2);c.fillStyle=k==='rainbow'?`hsl(${(T*120)%360},90%,70%)`:'#ffe27a';star(0,0,6,5);c.fill();c.restore();const g=c.createRadialGradient(px+16,py+10,2,px+16,py+10,20);g.addColorStop(0,'rgba(255,240,160,.55)');g.addColorStop(1,'rgba(255,240,160,0)');c.fillStyle=g;c.fillRect(px-6,py-10,44,40)}
 else if(k==='starsword'||k==='ladder'){c.fillStyle='#1a1410';c.fillRect(px+11,py+15,10,10);c.fillStyle='#8a7a6a';c.fillRect(px+12,py+17,8,2);c.fillRect(px+13,py+21,6,2)}
}

function drawField(T,dt){
 let cx=P.x,cy=P.y;
 if(mv){const k=mv.t;cx=mv.fx+(mv.tx-mv.fx)*k;cy=mv.fy+(mv.ty-mv.fy)*k}
 const ox=VW/2-TS/2-cx*TS,oy=VW/2-TS/2-cy*TS,m=P.map;
 const x0=Math.floor(cx)-6,y0=Math.floor(cy)-6;
 const TW=TOWNMAP[m],th=isDun(m)?DUN[dunOf(m)].t:null;
 for(let y=y0;y<=y0+12;y++)for(let x=x0;x<=x0+12;x++){
  const px=Math.round(ox+x*TS),py=Math.round(oy+y*TS),t=tileIn(m,x,y);
  if(m==='world')drawWTile(t,x,y,px,py,T);else if(TW)drawTTile(t,x,y,px,py,T,TW.g);else drawDTile(t,x,y,px,py,T,th);
 }
 const spr=[];
 if(m==='world'){
  for(let y=y0;y<=y0+12;y++)for(let x=x0;x<=x0+12;x++){const f=FEAT[x+','+y];if(f)drawFeat(f,Math.round(ox+x*TS),Math.round(oy+y*TS),T)}
  for(const g of GUARDS){if(P.mb[g.id])continue;const p=WF[g.f];if(Math.abs(p.x-cx)>7||Math.abs(p.y-cy)>7)continue;spr.push({y:p.y,f:()=>{const sx=ox+p.x*TS+16,sy=oy+p.y*TS+16;
   c.save();c.translate(sx,sy);ell(0,13,13,4);c.fillStyle='rgba(0,0,0,.25)';c.fill();c.translate(0,-2+Math.sin(T*3)*1.5);c.scale(.26,.26);drawMon(g.id,T);c.restore();
   if(Math.floor(T*2)%2){c.fillStyle='#fff';c.strokeStyle=OL;c.lineWidth=3;c.font='900 14px sans-serif';c.textAlign='center';c.strokeText('!',sx+14,sy-12);c.fillText('!',sx+14,sy-12)}}})}
  if(P.ship&&!P.onShip)spr.push({y:P.ship.y,f:()=>drawShip(Math.round(ox+P.ship.x*TS),Math.round(oy+P.ship.y*TS),T)});
 }
 if(TW){for(const n of npcsOf(m)){let nx2=n.x,ny2=n.y;if(n.m){nx2=n.m.fx+(n.m.tx-n.m.fx)*n.m.t;ny2=n.m.fy+(n.m.ty-n.m.fy)*n.m.t;n.dir=n.m.tx>n.m.fx?1:n.m.tx<n.m.fx?3:n.m.ty<n.m.fy?0:2}
  spr.push({y:ny2,f:()=>{c.save();c.translate(ox+nx2*TS+16,oy+ny2*TS+29);drawNPC(n.k,n.dir,T,!!n.m);c.restore()}})}
  for(const s of medalSpots()){if(s.m!==m||P.mgot[s.k])continue;const ph=(T*.45+hash(s.x,s.y))%1;if(ph<.14){const a=Math.sin(ph/.14*Math.PI);c.save();c.globalAlpha=a;c.fillStyle='#fff6a0';star(ox+s.x*TS+16,oy+s.y*TS+16,3+a*4,4);c.fill();c.restore()}}}
 if(th){const d=dunOf(m),fl=floorOf(m),R=rowsOf(m);
  for(let y=Math.max(0,y0);y<=Math.min(R.length-1,y0+12);y++)for(let x=Math.max(0,x0);x<=x0+12&&x<R[0].length;x++){const t=R[y][x];
   if(t==='B'&&bossHere(x,y)){const id=DUN[d].boss[fl];spr.push({y,f:()=>{c.save();c.translate(ox+x*TS+16,oy+y*TS+18+Math.sin(T*2.5)*2);const s=.36/(EN[id].sc||1)*1.25;c.scale(s,s);drawMon(id,T);c.restore()}})}
   if(t==='N'&&!P.f['n:'+m]){const who=DUN[d].npc[fl];spr.push({y,f:()=>{c.save();c.translate(ox+x*TS+16,oy+y*TS+29);if(CH[who])drawPerson({id:who,w:CH[who].w0,a:0,h:0,s:0,up:{}},{dir:2,T});else drawNPC('sage',2,T);c.restore();
    if(Math.floor(T*2)%2){c.fillStyle='#fff';c.strokeStyle=OL;c.lineWidth=3;c.font='900 13px sans-serif';c.textAlign='center';const sx=ox+x*TS+28,sy=oy+y*TS-2;c.strokeText('?',sx,sy);c.fillText('?',sx,sy)}}})}
  }
  if(DUN[d].puzzle)for(const[rx,ry]of rocksOf(m))spr.push({y:ry,f:()=>drawRock(Math.round(ox+rx*TS),Math.round(oy+ry*TS))});
 }
 if(!P.onShip&&!P.fly){const fl=followers();
  for(let i=fl.length-1;i>=0;i--){
   let a=trail[i]||P,px=a.x,py=a.y;
   if(mv){const b=i===0?mv.from:trail[i-1];px=a.x+(b.x-a.x)*mv.t;py=a.y+(b.y-a.y)*mv.t}
   if(px===P.x&&py===P.y&&!mv)continue;
   const nxt=i===0?{x:P.x,y:P.y}:trail[i-1],dx=nxt.x-a.x,dy=nxt.y-a.y,d=dx>0?1:dx<0?3:dy<0?0:2,f=fl[i];
   spr.push({y:py-.01,f:()=>{c.save();c.translate(ox+px*TS+16,oy+py*TS+28);if(f.hp<=0)c.globalAlpha=.45;
    if(CH[f.id])drawPerson(f,{dir:(dx||dy)?d:P.dir,T,moving:!!mv});
    else{ell(0,0,9,3);c.fillStyle='rgba(0,0,0,.2)';c.fill();c.translate(0,-11-Math.abs(Math.sin(T*(mv?16:4)+i))*2);c.scale(.2,.2);drawMon(f.id,T+i)}
    c.restore()}});
  }}
 const pst=piyoSt();
 if(pst>=0&&!P.onShip&&!P.fly){const i=followers().length;let a=trail[i]||P,px=a.x,py=a.y;
  if(mv){const b=i===0?mv.from:trail[i-1];px=a.x+(b.x-a.x)*mv.t;py=a.y+(b.y-a.y)*mv.t}
  if(!(px===P.x&&py===P.y&&!mv))spr.push({y:py-.02,f:()=>{c.save();c.translate(ox+px*TS+16,oy+py*TS+28);ell(0,0,pst>=3?12:8,3);c.fillStyle='rgba(0,0,0,.2)';c.fill();
   const sc=[.2,.22,.26,.32,.4][pst];c.translate(0,-10-Math.abs(Math.sin(T*(mv?14:3)))*2);c.scale(sc,sc);drawPiyo(pst,T,false);c.restore()}})}
 if(P.fly&&m==='world'){spr.push({y:999,f:()=>{c.save();c.translate(VW/2,VW/2+30);ell(0,0,18,5);c.fillStyle='rgba(0,0,0,.25)';c.fill();c.restore();
   c.save();c.translate(VW/2,VW/2-6+Math.sin(T*4)*3);c.save();c.scale(.55,.55);drawPiyo(4,T,true);c.restore();c.translate(0,-10);c.scale(.8,.8);drawPerson(H(),{dir:2,T,moving:false});c.restore()}})}
 else spr.push({y:cy,f:()=>{c.save();if(P.onShip){drawShip(VW/2-16,VW/2-16,T);c.translate(VW/2,VW/2+2);c.scale(.85,.85)}else c.translate(VW/2,VW/2+12);drawPerson(H(),{dir:P.dir,T,moving:!!mv});c.restore()}});
 spr.sort((a,b)=>a.y-b.y).forEach(s=>s.f());
 if(th&&DUN[dunOf(m)].dark){const g=c.createRadialGradient(VW/2,VW/2,70,VW/2,VW/2,200);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.9)');c.fillStyle=g;c.fillRect(0,0,VW,VW)}
 if(!th&&isNight()){const g=c.createRadialGradient(VW/2,VW/2+4,P.fly?120:60,VW/2,VW/2,230);g.addColorStop(0,'rgba(10,14,60,.18)');g.addColorStop(1,TW?'rgba(10,14,60,.5)':'rgba(8,10,50,.68)');c.fillStyle=g;c.fillRect(0,0,VW,VW);
  if(m==='world'&&!P.fly){c.fillStyle='rgba(255,250,210,.9)';for(let i=0;i<14;i++){const sx=hash(i,P.x>>3)*VW,sy=hash(P.y>>3,i)*VW;if(hash(i,i+1)>.5){c.fillRect(sx,sy,1.5,1.5)}}}}
 if(P.repel>0){c.fillStyle='rgba(255,240,150,.08)';c.fillRect(0,0,VW,VW)}
 if(flashRed>0){c.fillStyle=`rgba(255,40,40,${flashRed*.4})`;c.fillRect(0,0,VW,VW);flashRed-=dt*2}
}

/* ==== 40_battle.js ==== */
let B=null;
const EX=238;
const atkOf=m=>{let a=m.human?Math.round(m.o.str*(1+jb(m.o,'str')))+wAtk(m.o):m.o.atk;if(B&&B.powT>0)a=Math.round(a*1.35);return a};
const defOf=m=>m.human?Math.round(m.o.vit*(1+jb(m.o,'vit')))+gearDef(m.o):m.o.def;
const agiOf=o=>Math.round(o.agi*(1+jb(o,'agi')));
const sp_=n=>n*[1,.7,.45][OPT.spd];
async function animAct(m,kind){B.act={o:m.o,t:0,kind};await wait(sp_(420));B.act=null}
function bgOf(z){
 if(isDun(P.map)&&!z)z=DUN[dunOf(P.map)].z[0];
 return({A:'grass',B:'grass',C:'grass',c:'forest',M:'swamp',o1:'swamp',D:'snow',d:'snow',E:'desert',e:'desert',F:'volcano',f:'volcano',S:'sea',T:'sea',G:'dark',
  d1:'cave',d2:'forest',d3:'ice',d4:'ruins',d5:'lava',d6:'tower',d8:'ruins',sky:'sky',H:'star'})[z]||'grass'}
function dmgCalc(a,d){const b=(a-d/2)/2;let dm=Math.floor(b*(.85+RNG()*.3));if(dm<1)dm=RNG()<.5?1:0;return dm}
// にがて ぞくせい。ボスの じゃくてんを うわさで しっていると 2ばい
const weakMul=(e,el)=>el&&e.weak===el?(B&&B.boss&&P.hint[e.id]?2:1.5):1;
const weakTxt=e=>B&&B.boss&&P.hint[e.id]?'じゃくてんを ついた！ こうかは ばつぐんだ！\n':'こうかは ばつぐんだ！\n';

async function battle(id,opt={}){
 const d=EN[id];
 P.seen[id]=true;
 B={zone:opt.zone||null,bg:bgOf(opt.zone),boss:d.r==='B',e:{id,...d,name:d.n,mhp:d.hp,alpha:1,flash:0,pop:0,stun:0,charge:null,weakT:0,lastCh:-9},
  fx:[],shake:0,red:0,white:0,act:null,act2:null,hurtO:null,hurtT:0,guardT:0,powT:0,turn:0,autoOn:false,lastMode:0};
 members().forEach(m=>{m.o.guard=false;m.o.skip=false;m.o.charge=false});
 if(!BOT){SE.enc();for(let i=0;i<3;i++){flashEl(true);await wait(60);flashEl(false);await wait(60)}}
 state='battle';bgm(B.boss?(id==='guramu'||id==='guramu2'?'last':'boss'):'battle');updStat();if(!BOT)statEl.style.display='grid';
 await say(B.boss?`${d.n}が たちはだかった！`:`${d.n}が あらわれた！`+(d.r==='r'?'\n(けいけんちが たくさん もらえる まものだ！)':d.r==='k'?'\n(ゴールドが たくさん もらえる まものだ！)':''));
 const e=B.e;let result=null;
 while(!result){
  B.turn++;
  P.party.forEach(o=>{o.guard=false;o.skip=false});P.pals.forEach(p=>p.guard=false);
  let mode=0;
  if(B.autoOn)mode=0;
  else if(members().filter(m=>m.o.hp>0).length>1){
   show('どうする？'+(B.turn===1?'\n(「みんなで」は じどうで たたかう。Bで とまる)':''));
   mode=await choose(['みんなで こうげき','ひとりずつ めいれい','にげる'],{withMsg:true,start:B.lastMode,ctx:'さくせん'});
   B.lastMode=mode===2?0:mode;
   if(mode===0)B.autoOn=true;
  }else mode=1;
  if(mode===2){if(await tryRun(H()))result='run';else{await enemyPhase();if(allDown())result='lose'}if(!result)await endRound();continue}
  for(const o of P.party){
   if(e.hp<=0||result)break;
   if(o.hp<=0||o.skip)continue;
   const m=members().find(q=>q.o===o);updStat();
   if(mode===0)await autoAct(m);
   else{const r=await humanTurn(m);if(r==='run'){result='run';break}}
  }
  if(result)break;
  for(const p of P.pals){if(e.hp<=0)break;if(p.hp>0)await palAct(p)}
  if(e.hp>0)await piyoAct();
  if(e.hp<=0){result='win';break}
  if((e.r==='r'||e.r==='k')&&RNG()<e.flee){await say(`${e.name}は にげだした！`);result='flee';break}
  await enemyPhase();
  if(allDown()){result='lose';break}
  if(await endRound()){result='lose';break}
  if(e.hp<=0){result='win';break}
 }
 B.autoOn=false;
 if(result==='win')await victory();
 else if(result==='lose')await defeat();
 statEl.style.display='none';hideMsg();if(state==='battle')state='field';steps=0;B.act=null;
 members().forEach(m=>{m.o.guard=false;m.o.charge=false});
 if(state==='field'&&result!=='lose')bgm(mapBgm());
 save();
 return result;
}
async function endRound(){
 const e=B.e;
 for(const m of members()){if(m.o.hp>0&&m.o.st&&m.o.st.psn){const dm=Math.max(1,Math.floor(m.o.mhp/12));m.o.hp=Math.max(0,m.o.hp-dm);SE.poison();updStat();await say(`${m.name}は どくで ${dm}の ダメージ！`);if(m.o.hp<=0)await say(`${m.name}は ちからつきた……`)}}
 if(e.heal&&e.hp>0&&e.hp<e.mhp){const h=Math.round(e.mhp*e.heal);e.hp=Math.min(e.mhp,e.hp+h);await say(`${e.name}の きずが すこし ふさがった。`)}
 if(B.guardT>0){B.guardT--;if(!B.guardT)await say('まもりの ひかりが きえた。')}
 if(B.powT>0){B.powT--;if(!B.powT)await say('ちからの いのりが きれた。')}
 if(e.weakT>0){e.weakT--;if(!e.weakT)await say(`${e.name}の かたさが もとに もどった。`)}
 return allDown();
}
async function tryRun(o){
 const e=B.e;
 if(B.boss){await say('しかし にげられない！');return false}
 const ch=clamp(.6+(agiOf(o)-e.agi)*.03,.3,.95);
 if(RNG()<ch){SE.run();await say(P.party.length+P.pals.length>1?'ゆうしゃたちは にげだした！':`${CH.hero.name}は にげだした！`);return true}
 await say('しかし まわりこまれてしまった！');return false;
}
async function humanTurn(m){
 const o=m.o,nm=m.name;
 const partners=P.party.filter(q=>q.id!=='hero'&&q.hp>0);
 let cmds=o.id==='gou'?['たたかう','ちからため','ぼうぎょ','どうぐ']:o.id==='hero'&&partners.length?['たたかう','じゅもん','れんけい','どうぐ','ぼうぎょ','にげる']:o.id==='hero'?['たたかう','じゅもん','どうぐ','にげる']:['たたかう','じゅもん','どうぐ','ぼうぎょ'];
 if(o.tech&&o.tech.length)cmds=[cmds[0],'とくぎ',...cmds.slice(1)];
 while(true){
  show(`${nm}は どうする？`+(B.e.charge?'\n(つよい こうげきが くる！ ぼうぎょで ふせげる)':''));
  const cmd=cmds[await choose(cmds,{cols:2,withMsg:true,ctx:'cmd:'+o.id})];
  if(cmd==='たたかう'){await doAttack(m);return}
  if(cmd==='ぼうぎょ'){o.guard=true;await say(`${nm}は みを まもっている！`);return}
  if(cmd==='ちからため'){o.charge=true;SE.charge();await say(`${nm}は ちからを ためている！\n(つぎの こうげきが 2ばい いじょうに なる)`);return}
  if(cmd==='じゅもん'){if(await doSpell(m))return;continue}
  if(cmd==='とくぎ'){if(await doTech(m))return;continue}
  if(cmd==='れんけい'){if(await doCombo(m))return;continue}
  if(cmd==='どうぐ'){if(await doItem(m))return;continue}
  if(cmd==='にげる'){if(await tryRun(o))return 'run';return}
 }
}
async function autoAct(m){
 const o=m.o,e=B.e,al=alive(),ls=SP[o.id].filter(s=>o.lv>=s.lv&&o.mp>=s.mp);
 const low=al.filter(x=>x.o.hp<x.o.mhp*.4).sort((a,b)=>a.o.hp/a.o.mhp-b.o.hp/b.o.mhp);
 const downs=members().filter(x=>x.o.hp<=0);
 const find=k=>ls.find(s=>s.k===k);
 if(downs.length&&(find('reviveall')||find('revive'))){const s=find('reviveall')||find('revive');await castSpell(m,s,s.k==='revive'?downs[0]:null);return}
 if(low.length>=2&&(find('fullall')||find('healall'))){await castSpell(m,find('fullall')||find('healall'));return}
 if(low.length&&(o.id==='sora'||low[0].o.hp<low[0].o.mhp*.25)){const s=find('full')&&low[0].o.mhp-low[0].o.hp>120?find('full'):find('heal');if(s){await castSpell(m,s,low[0]);return}}
 if(o.st.psn&&find('cure')){await castSpell(m,find('cure'),m);return}
 if(e.charge&&find('guard')&&!B.guardT){await castSpell(m,find('guard'));return}
 if(B.boss&&find('power')&&!B.powT&&B.turn%3===1){await castSpell(m,find('power'));return}
 if(o.id==='lili'||(o.id==='hero'&&B.boss&&o.mp>o.mmp*.5)){
  const atk=ls.filter(s=>s.k==='atk').sort((a,b)=>(b.max*weakMul(e,b.el))-(a.max*weakMul(e,a.el)));
  if(atk.length){const mag=(WPN[o.id][o.w].mag||1)*(1+jb(o,'mag')),need=e.hp;
   const kill=atk.slice().reverse().find(s=>s.min*mag*weakMul(e,s.el)>=need);
   if(B.boss&&find('weak')&&!e.weakT&&o.id==='lili'&&B.turn<3){await castSpell(m,find('weak'));return}
   const pick=kill&&o.id==='lili'?kill:(B.boss||o.mp>o.mmp*.6)&&o.id==='lili'?atk[0]:B.boss?atk[0]:null;
   if(pick&&(o.id==='lili'||pick.max*mag>atkOf(m))){await castSpell(m,pick);return}}
 }
 // ボスには ときどき とくぎ (MP0 の こうげきわざ)
 if(B.boss&&o.tech&&RNG()<.35){const ts=o.tech.map(n=>({n,...TECH[n]})).filter(t=>(t.k==='patk'||t.k==='pmulti')&&!t.hit&&!t.recoil&&o.mp>=t.mp);
  if(ts.length){await runTech(m,ts.sort((a,b)=>(b.mul*(b.hits||1))-(a.mul*(a.hits||1)))[0]);return}}
 await doAttack(m);
}
async function doAttack(m){
 const o=m.o,e=B.e,w=m.human?WPN[o.id][o.w]:{fx:'#fff'};
 await say(`${m.name}の こうげき！`);
 const p=animAct(m,'atk');await wait(sp_(180));B.fx.push({k:'slash',t:0,d:.35,col:w.fx});await p;
 let pre='',dm,a=atkOf(m);
 if(o.charge){a=Math.round(a*2.3);o.charge=false;pre='ためた ちからを たたきつけた！\n';B.shake=14}
 const critR=(o.id==='hero'?(w.el==='light'||w.el==='star'?1/10:1/20):1/36)*(m.human?(jb(o,'crit')||1):1);
 if(e.r==='r'){dm=RNG()<.35?1:0;if(RNG()<critR*3){dm=rnd(2,3);pre+='かいしんの いちげき！\n'}}
 else if(RNG()<critR){SE.crit();B.white=.7;dm=Math.max(1,Math.floor(a*(.9+RNG()*.2)));pre+='かいしんの いちげき！\n'}
 else{SE.hit();dm=dmgCalc(a,curDef())}
 if(e.r!=='r'&&w.el){
  const ch=w.el==='fire'||w.el==='bolt'||w.el==='quake'||w.el==='rainbow'?.3:w.el==='light'||w.el==='star'?.25:0;
  if(ch&&RNG()<ch){
   if(w.el==='fire'){B.fx.push({k:'fire',t:0,d:.6});SE.fire();pre+=`${w.n}から ほのおが ふきだした！\n`}
   else if(w.el==='bolt'){B.fx.push({k:'bolt',t:0,d:.6});B.white=.6;SE.fire();pre+='いなずまが はしった！\n'}
   else if(w.el==='quake'){B.shake=16;SE.hurt();pre+='だいちが ゆれた！\n'}
   else if(w.el==='rainbow'){B.fx.push({k:'star',t:0,d:.8});B.white=.5;SE.spell();pre+='にじいろの ひかりが あふれた！\n'}
   else{B.white=.8;B.fx.push({k:'star',t:0,d:.7});pre+=w.el==='star'?'ほしの ひかりが ふりそそいだ！\n':'ひかりが ほとばしった！\n'}
   dm=Math.floor(dm*1.4)+4}
  if(e.weak===w.el){dm=Math.floor(dm*weakMul(e,w.el));pre+=weakTxt(e)}
 }
 await hitEnemy(dm,pre);
 if(w.el==='ice'&&e.hp>0&&e.r!=='r'&&RNG()<(B.boss?.1:.3)){B.fx.push({k:'ice',t:0,d:.6});SE.ice();e.stun=1;e.stunBy='ice';await say(`${e.name}は こおりついた！`)}
 if(e.counter&&e.hp>0&&RNG()<.3){await say(`${e.name}の はんげき！`);await hurt(m,dmgCalc(e.atk,defOf(m)))}
}
const curDef=()=>B.e.weakT>0?Math.floor(B.e.def*.55):B.e.def;
async function doSpell(m){
 const o=m.o,ls=SP[o.id].filter(s=>o.lv>=s.lv&&!['exit','warp','repel'].includes(s.k));
 if(!ls.length){await say('まだ つかえる じゅもんが ない。');return false}
 const k=await choose([...ls.map(s=>({t:s.n,s:'MP'+s.mp,off:o.mp<s.mp})),'もどる'],{cols:ls.length>4?2:1,small:ls.length>6,ctx:'spell:'+o.id});
 if(k>=ls.length)return false;
 const s=ls[k];
 if(o.mp<s.mp){await say('MPが たりない！');return false}
 const t=await spellTarget(s);if(t===false)return false;
 await castSpell(m,s,t);return true;
}
async function spellTarget(s){
 if(['heal','full','cure'].includes(s.k)){const t=await pickAlly();return t||false}
 if(s.k==='revive'){const downs=members().filter(q=>q.o.hp<=0);if(!downs.length){await say('ちからつきた なかまは いないよ。');return false}
  const j=await choose([...downs.map(q=>q.name),'もどる']);if(j>=downs.length)return false;return downs[j]}
 return null;
}
async function castSpell(m,s,t){
 const o=m.o,e=B.e;
 o.mp-=s.mp;updStat();SE.spell();animAct(m,'cast');await say(s.tech?`${m.name}の ${s.n}！`:`${m.name}は ${s.n}を となえた！`);
 if(s.k==='atk'){
  B.fx.push({k:s.fx,t:0,d:.7});if(s.fx==='bolt')B.white=.6;if(s.fx==='star'){B.white=.5;B.shake=8}if(s.fx==='ice')SE.ice();else SE.fire();await wait(sp_(420));
  const mag=(WPN[o.id][o.w].mag||1)*(1+jb(o,'mag'));let dm=Math.floor(rnd(s.min,s.max)*mag*weakMul(e,s.el)),pre=weakMul(e,s.el)>1?weakTxt(e):'';
  if(e.r==='r')dm=RNG()<.3?1:0;
  await hitEnemy(dm,pre);
  if(s.stun&&e.hp>0&&e.r!=='r'&&RNG()<(B.boss?s.stun/3:s.stun)){e.stun=1;e.stunBy='ice';await say(`${e.name}は こおりついた！`)}
  return}
 if(s.k==='weak'){B.fx.push({k:'star',t:0,d:.6});if(e.r==='r'||(B.boss&&RNG()<.25)){await say(`しかし ${e.name}には きかなかった！`);return}e.weakT=4;await say(`${e.name}の かたさが さがった！`);return}
 if(s.k==='guard'){B.guardT=3;B.white=.4;SE.heal();await say('みんなを まもりの ひかりが つつんだ！\n(3ターン ダメージが はんぶんに なる)');return}
 if(s.k==='power'){B.powT=3;B.white=.4;SE.lv();await say('みんなの ちからが みなぎってきた！\n(3ターン こうげきが つよくなる)');return}
 B.fx.push({k:'heal',t:0,d:.8});SE.heal();
 if(s.k==='healall'||s.k==='fullall'){alive().forEach(q=>healOn(q,s.k==='fullall'?q.o.mhp:healAmt(s,q,o)));updStat();await say(s.k==='fullall'?'みんなの HPが ぜんぶ かいふくした！':'みんなの HPが かいふくした！');return}
 if(s.k==='reviveall'){members().forEach(q=>{q.o.hp=q.o.mhp;q.o.st={}});SE.lv();updStat();await say('てんしの うたが ひびいた！\nみんな すっかり げんきに なった！');return}
 if(s.k==='revive'){t=t||members().find(q=>q.o.hp<=0);if(!t)return;t.o.hp=Math.ceil(t.o.mhp/2);SE.lv();updStat();await say(`${t.name}が いきかえった！`);return}
 if(s.k==='cure'){t=t||m;t.o.st={};updStat();await say(`${t.name}の どくが きえた！`);return}
 t=t||m;const h=healOn(t,s.k==='full'?t.o.mhp:healAmt(s,t,o));updStat();await say(`${t.name}の HPが ${h} かいふくした！`);
}
const healAmt=(s,t,o)=>s.k==='full'?t.o.mhp:Math.floor((rnd(20,26)+o.lv*3.2)*(s.k==='healall'?.75:1)*(WPN[o.id][o.w].heal||1)*(1+jb(o,'heal')));
function healOn(t,h){if(t.o.hp<=0)return 0;const b=t.o.hp;t.o.hp=Math.min(t.o.mhp,t.o.hp+h);return t.o.hp-b}

/* ---- とくぎ ---- */
async function doTech(m){
 const o=m.o,ls=o.tech.map(n=>({n,tech:1,...TECH[n]}));
 const k=await choose([...ls.map(t=>({t:t.n,s:t.mp?'MP'+t.mp:'',off:o.mp<t.mp})),'もどる'],{cols:ls.length>4?2:1,small:ls.length>6,ctx:'tech:'+o.id});
 if(k>=ls.length)return false;
 const t=ls[k];
 if(o.mp<t.mp){await say('MPが たりない！');return false}
 if(['heal','full','cure','revive'].includes(t.k)){const tg=await spellTarget(t);if(tg===false)return false;await castSpell(m,t,tg);return true}
 await runTech(m,t);return true;
}
async function runTech(m,t){
 const o=m.o,e=B.e;
 if(!['patk','pmulti','charge','fun'].includes(t.k)){await castSpell(m,{...t,tech:1},null);return}
 o.mp-=t.mp||0;updStat();
 await say(`${m.name}の ${t.n}！`);
 if(t.k==='charge'){o.charge=true;SE.charge();await say(`${m.name}は きあいを ためた！\n(つぎの こうげきが すごく つよくなる)`);return}
 if(t.k==='fun'){await funTech(m,t);return}
 const hits=t.k==='pmulti'?t.hits:1,w=WPN[o.id][o.w];
 for(let i=0;i<hits&&e.hp>0;i++){
  animAct(m,'atk');await wait(sp_(160));
  B.fx.push(t.fx?{k:t.fx,t:0,d:.6}:{k:'slash',t:0,d:.35,col:w.fx});if(t.fx==='bolt')B.white=.6;if(t.fx==='star')B.white=.5;
  if(t.hit&&RNG()>t.hit){SE.run();await say('しかし ねらいが はずれた！');return}
  let a=Math.round(atkOf(m)*t.mul),pre='';
  if(o.charge){a=Math.round(a*2);o.charge=false;pre='ためた ちからが のった！\n'}
  let dm=e.r==='r'?(t.mul>=2.5?rnd(1,3):RNG()<.4?1:0):dmgCalc(a,curDef());
  if(t.el&&e.weak===t.el&&e.r!=='r'){dm=Math.floor(dm*weakMul(e,t.el));pre+=weakTxt(e)}
  SE.crit();if(t.mul>=2)B.shake=14;
  await hitEnemy(dm,pre);
 }
 if(t.armor&&e.hp>0&&e.r!=='r'){e.weakT=3;await say(`${e.name}の かたさが さがった！`)}
 if(t.recoil&&o.hp>1){const r=Math.max(1,Math.round(o.mhp*t.recoil));o.hp=Math.max(1,o.hp-r);updStat();await say(`${m.name}も ${r}の ダメージを うけた！`)}
}
async function funTech(m,t){
 const o=m.o,e=B.e,r=RNG();
 if(t.f==='whistle'){SE.spell();if(r<.45&&e.r!=='B'){e.stun=1;e.stunBy='bolt';await say(`ピーーッ！\n${e.name}は びっくりして かたまった！`)}else await say('ピーーッ！\n……しかし なにも おこらなかった。')}
 else if(t.f==='nap'){const h=healOn(m,Math.round(o.mhp*.3));SE.heal();updStat();await say(`${m.name}は ごろんと ねころんだ。\nHPが ${h} かいふくした！ (すやすや……)`)}
 else if(t.f==='play'){
  if(r<.3){B.fx.push({k:'star',t:0,d:.7});await hitEnemy(rnd(10,20)+o.lv*5,'いしを ぽーんと なげた！\nまっすぐ とんでいった！\n')}
  else if(r<.55){await say(`${m.name}は へんな かおを した。\n${e.name}は わらいころげている！`);if(e.r!=='B'){e.stun=1;e.stunBy='bolt'}}
  else if(r<.75){const h=Math.round(o.lv*2+10);alive().forEach(q=>healOn(q,h));SE.heal();updStat();await say('たのしい うたを うたった！\nみんな すこし げんきに なった！')}
  else await say(`${m.name}は すべって ころんだ……\nでも すぐ たちあがった！`)}
 else if(t.f==='dance'){
  B.white=.6;B.fx.push({k:'star',t:0,d:.9});SE.lv();
  if(r<.5){await say('みんなが つられて おどりだした！\nからだが かるく なった！');alive().forEach(q=>healOn(q,Math.round(q.o.mhp*.35)));updStat();B.powT=Math.max(B.powT,2);await say('(HPが かいふく！ 2ターン こうげきも つよくなる)')}
  else await hitEnemy(Math.round(atkOf(m)*2.6)+o.lv*4,`${e.name}も つられて おどりだし\nめを まわして たおれこんだ！\n`)}
}
async function pickAlly(){
 const ms=members();if(ms.length===1)return ms[0];
 const k=await choose([...ms.map(m=>({t:m.name,s:`HP ${m.o.hp}/${m.o.mhp}`+(m.o.st&&m.o.st.psn?' どく':''),off:m.o.hp<=0})),'もどる'],{cols:ms.length>3?2:1,ctx:'ally'});
 if(k>=ms.length)return null;
 if(ms[k].o.hp<=0){await say(`${ms[k].name}は ちからつきている。\n(よみがえりの じゅもんか やどやで げんきに なるよ)`);return null}
 return ms[k];
}
const BITEMS=['herb','herb2','anti','mpnut','elix'];
async function doItem(m){
 const ks=BITEMS.filter(k=>itemN(k)>0);
 if(!ks.length){await say('つかえる どうぐを もっていない。');return false}
 const k=await choose([...ks.map(k=>({t:ITEMS[k].n,s:'×'+itemN(k)})),'もどる'],{ctx:'item'});
 if(k>=ks.length)return false;
 const id=ks[k],it=ITEMS[id];
 let t=await pickAlly();if(!t)return false;
 if(it.k==='mp'&&!t.human){await say('モンスターには きかないよ。');return false}
 useItem(id);await say(`${m.name}は ${it.n}を つかった！`);await applyItem(id,t);return true;
}
async function applyItem(id,t){
 const it=ITEMS[id];SE.heal();if(B&&state==='battle')B.fx.push({k:'heal',t:0,d:.8});
 if(it.k==='heal'){const h=healOn(t,rnd(...it.v));updStat();await say(`${t.name}の HPが ${h} かいふくした！`)}
 else if(it.k==='cure'){t.o.st={};updStat();await say(`${t.name}の どくが きえた！`)}
 else if(it.k==='mp'){const b=t.o.mp;t.o.mp=Math.min(t.o.mmp,t.o.mp+rnd(...it.v));updStat();await say(`${t.name}の MPが ${t.o.mp-b} かいふくした！`)}
 else if(it.k==='elix'){t.o.hp=t.o.mhp;if(t.human)t.o.mp=t.o.mmp;t.o.st={};updStat();await say(`${t.name}は すっかり げんきに なった！`)}
}
async function palAct(p){
 const e=B.e,sk=PSK[artOf(p.id)]||{n:'こうげき',k:'multi'},nm=palName(p),m=members().find(x=>x.o===p);
 const al=alive(),weak=al.filter(x=>x.o.hp<x.o.mhp*.5).sort((a,b)=>a.o.hp/a.o.mhp-b.o.hp/b.o.mhp);
 const amt=()=>Math.floor((sk.b+p.lv*sk.m)*(.9+RNG()*.2)*(1+.08*(p.plus||0)));
 if(sk.k==='heal'||sk.k==='healall'){
  if(weak.length&&RNG()<.8){
   await say(`${nm}の ${sk.n}！`);B.fx.push({k:'heal',t:0,d:.8});SE.heal();
   if(sk.k==='heal'){const t=weak[0],h=healOn(t,amt());updStat();await say(`${t.name}の HPが ${h} かいふくした！`)}
   else{const h=amt();al.forEach(x=>healOn(x,h));updStat();await say('みんなの HPが かいふくした！')}
   return}
 }else if(RNG()<.35&&e.r!=='r'){
  await say(`${nm}の ${sk.n}！`);animAct(m,'atk');
  if(sk.k==='multi'){for(let i=0;i<2&&e.hp>0;i++){B.fx.push({k:'slash',t:0,d:.3});SE.hit();await wait(sp_(150));await hitEnemy(dmgCalc(atkOf(m),curDef()),'')}}
  else if(sk.k==='power'){B.fx.push({k:'slash',t:0,d:.4});B.shake=8;SE.crit();await wait(sp_(200));await hitEnemy(dmgCalc(Math.floor(atkOf(m)*sk.mul),curDef()),'')}
  else{B.fx.push({k:sk.fx,t:0,d:.7});SE.fire();await wait(sp_(400));await hitEnemy(amt(),'');
   if(sk.k==='stun'&&e.hp>0&&RNG()<(B.boss?.12:.4)){e.stun=1;e.stunBy='bolt';await say(`${e.name}は しびれた！`)}}
  return}
 await say(`${nm}の こうげき！`);animAct(m,'atk');
 B.fx.push({k:'slash',t:0,d:.3});SE.hit();await wait(sp_(180));
 await hitEnemy(e.r==='r'?(RNG()<.3?1:0):dmgCalc(atkOf(m),curDef()),'');
}
function flashEl(on){$('#screen').style.filter=on?'invert(1)':'none'}
async function hitEnemy(dm,pre){
 const e=B.e;
 if(dm<=0){await say(pre+`ミス！ ${e.name}に ダメージを あたえられない！`);return}
 e.hp-=dm;e.flash=.5;if(dm>=e.mhp*.25&&B.boss){B.shake=Math.max(B.shake,10)}
 if(dm>=200)SE.big();
 await say(pre+`${e.name}に ${dm}の ダメージ！`);
}
function pickTarget(){const al=alive(),w=al.map(m=>m.o.id==='gou'?3:m.hero?2:m.human?1.4:1);let r=RNG()*w.reduce((a,b)=>a+b,0);for(let i=0;i<al.length;i++){r-=w[i];if(r<0)return al[i]}return al[0]}
async function enemyPhase(){
 const e=B.e;
 if(e.hp<=0)return;
 if(e.stun>0){e.stun--;await say(`${e.name}は ${e.stunBy==='ice'?'こおって':'しびれて'} うごけない！`);if(e.charge){e.charge=null;await say('ためていた ちからが きえた！')}return}
 await wait(sp_(120));
 if(e.charge){await releaseCharge();return}
 let n=e.multi||1;
 if(B.boss&&!e.multi&&e.hp<e.mhp/2&&RNG()<.35)n=2;
 for(let i=0;i<n;i++){
  if(allDown()||e.hp<=0)return;
  if(i===1&&!e.multi)await say(`${e.name}は いかりくるっている！`);
  if(e.charge0===undefined)e.charge0=EN[e.id].charge||null;
  if(e.charge0&&B.turn-e.lastCh>=3&&RNG()<.3){
   e.charge=e.charge0;e.lastCh=B.turn;SE.charge();
   await say(`${e.name}は ${e.charge.t}`);
   if(!P.f.chTip){P.f.chTip=1;await say('(つぎの ターン すごい こうげきが くる！\n ぼうぎょ や まもりのいのりで ふせごう)',{hold:1})}
   return}
  const sps=e.sp||[];
  const sp=sps.length&&RNG()<(sps[0].r||.3)?pickOne(sps):null;
  if(sp)await enemySpecial(sp);
  else{
   e.pop=.12;setTimeout(()=>e.pop=0,180);
   const t=pickTarget();
   await say(`${e.name}の こうげき！`);
   const dodge=t.human&&t.o.job==='butou'?1/8:1/20;
   if(RNG()<dodge){await say(`${t.name}は ひらりと みを かわした！`);continue}
   await hurt(t,dmgCalc(e.atk,defOf(t)));
  }
 }
}
function spFx(fx){if(fx==='fire'){B.fx.push({k:'efire',t:0,d:.7});SE.fire()}else if(fx==='ice'){B.fx.push({k:'efire',t:0,d:.7,ice:1});SE.ice()}else if(fx==='bolt'){B.white=.8;SE.fire()}else if(fx==='star'){B.fx.push({k:'star',t:0,d:.8});B.white=.4;SE.spell()}else{B.shake=10;SE.hurt()}}
const magDmg=(e,p)=>Math.max(1,Math.round(e.atk*p*.48*(.88+RNG()*.24)));
async function enemySpecial(sp){
 const e=B.e;spFx(sp.fx);
 await say(`${e.name}は ${sp.t}`);
 const tg=sp.all?alive():[pickTarget()];
 for(const m of tg){
  let dm=magDmg(e,sp.p);if(sp.el&&m.human&&ARMORS[m.o.a].res)dm=Math.round(dm*.7);
  await hurt(m,dm);
  if(sp.poison&&m.o.hp>0&&!m.o.st.psn&&RNG()<sp.poison){m.o.st.psn=1;SE.poison();updStat();await say(`${m.name}は どくに おかされた！`)}
 }
}
async function releaseCharge(){
 const e=B.e,c0=e.charge;e.charge=null;
 B.shake=18;B.white=.6;spFx(c0.fx);SE.big();
 await say(`${e.name}の ${c0.f||'ひっさつの いちげき'}！`);
 if(c0.all){for(const m of alive()){let dm=magDmg(e,c0.p);if(c0.el&&m.human&&ARMORS[m.o.a].res)dm=Math.round(dm*.7);await hurt(m,dm)}}
 else{const t=pickTarget();await hurt(t,dmgCalc(Math.round(e.atk*c0.p),defOf(t)))}
}
async function hurt(m,dm){
 if(m.o.guard)dm=Math.ceil(dm/2);
 if(B.guardT>0)dm=Math.ceil(dm*.5);
 if(dm<=0){await say(`ミス！ ${m.name}は ダメージを うけない！`);return}
 m.o.hp=Math.max(0,m.o.hp-dm);if(BOT&&BOT.onHurt)BOT.onHurt();SE.hurt();B.shake=Math.max(B.shake,m.hero?12:7);B.red=m.hero?1:.5;B.hurtO=m.o;B.hurtT=.35;updStat();
 await say(`${m.name}は ${dm}の ダメージを うけた！`);
 if(m.o.hp<=0){m.o.st={};await say(m.hero?`${m.name}は たおれてしまった！`:`${m.name}は ちからつきた……`)}
}
async function gainExp(o,x){
 o.exp+=x;
 if(CH[o.id]){const C=CH[o.id];
  while(o.lv<LVMAX&&o.exp>=NEED[o.lv+1]){
   o.lv++;SE.lv();
   const g={};for(const k of['hp','mp','str','vit','agi'])g[k]=rnd(...C.g[k]);
   o.mhp+=g.hp;o.mmp+=g.mp;o.str+=g.str;o.vit+=g.vit;o.agi+=g.agi;if(o.hp>0)o.hp+=g.hp;o.mp+=g.mp;updStat();
   await say(`${C.name}の レベルが ${o.lv}に あがった！\nHP+${g.hp}${g.mp?' MP+'+g.mp:''} ちから+${g.str} まもり+${g.vit}`);
   for(const s of SP[o.id])if(s.lv===o.lv){SE.spell();await say(`${C.name}は ${s.n}を おぼえた！`+(s.d?`\n(${s.d})`:''))}
  }
 }else{
  while(o.lv<LVMAX&&o.exp>=NEED[o.lv+1]){o.lv++;const r=o.hp/o.mhp;Object.assign(o,palStats(o));if(o.hp>0)o.hp=Math.max(1,Math.round(o.mhp*r));SE.lv();updStat();await say(`${palName(o)}の レベルが ${o.lv}に あがった！`)}
  await tryEvolve(o);
 }
}
// しょくぎょうの けいけん (たたかうと たまる)
async function gainJp(o,n){
 if(!o.job||!JOBS[o.job])return;
 const j=JOBS[o.job],before=jlvOf(o);
 o.jps[o.job]=(o.jps[o.job]||0)+n;
 const now=jlvOf(o);
 if(now>before){SE.lv();await say(`${CH[o.id].name}の ${j.n}レベルが ${now}に あがった！`);
  for(const[l,name]of j.t)if(l<=now&&!o.tech.includes(name)){o.tech.push(name);SE.spell();await say(`${CH[o.id].name}は とくぎ「${name}」を おぼえた！`+(TECH[name].d?`\n(${TECH[name].d})`:''))}
  if(now>=5&&!o.jm[o.job]){o.jm[o.job]=1;SE.big();await say(`${CH[o.id].name}は ${j.n}を マスターした！`+(o.job==='mahou'||o.job==='souryo'||o.job==='asobi'?'\n(なにかの しょくぎょうに なれるかも……？)':''))}}
}
async function tryEvolve(o){
 const d=EN[o.id];if(!d||d.evo||!EN[o.id+'_e'])return;
 if(o.lv<evoLv(o.id))return;
 const before=d.n;
 await say(`おや？ ${before}の ようすが……！`);
 if(!BOT){for(let i=0;i<4;i++){B.white=.6;SE.spell();await wait(220)}}
 const r=o.hp/o.mhp;o.id=o.id+'_e';Object.assign(o,palStats(o));o.hp=Math.max(1,Math.round(o.mhp*Math.max(r,.5)));
 P.seen[o.id]=true;SE.join();updStat();
 await say(`おめでとう！ ${before}は\n${EN[o.id].n}に しんかした！\n(つよさが ぐんと あがった！)`);
}
async function piyoAct(){
 const s=piyoSt();if(s<1||RNG()>(s>=3?.16:.1))return;
 const nm=piyoName(),al=alive();
 if(al.some(m=>m.o.hp<m.o.mhp*.5)&&RNG()<.6){
  const h=6+s*12+Math.floor(H().lv*1.2);await say(`${nm}が うたった！ ♪`);B.fx.push({k:'heal',t:0,d:.6});SE.heal();
  al.forEach(m=>healOn(m,h));updStat();await say(`みんなの HPが すこし かいふくした！`);
 }else if(B.e.r!=='r'){
  await say(`${nm}が つついた！`);B.fx.push({k:'slash',t:0,d:.3});SE.hit();await wait(sp_(150));
  await hitEnemy(Math.floor((4+s*8+H().lv)*(.9+RNG()*.2)),'');
 }
}
async function victory(){
 const e=B.e;
 let fadeOut=setInterval(()=>{e.alpha-=.06;if(e.alpha<=0){e.alpha=0;clearInterval(fadeOut)}},30);
 SE.win();
 P.beat[e.id]=(P.beat[e.id]||0)+1;
 if(e.r==='B')P.mb[e.id]=true;
 await say(`${e.name}を やっつけた！`);
 const luck=P.party.some(o=>o.hp>0&&o.job==='asobi')?1.3:1,gg=Math.round(e.g*luck);
 P.gold+=gg;
 const nb=!B.boss&&P.map==='world'&&isNight(),ex=nb?Math.round(e.exp*1.2):e.exp;
 await say(`けいけんち ${ex}ポイント かくとく！`+(nb?'(よるの ボーナス)':'')+`\n${gg}ゴールドを てにいれた！`+(luck>1?'(あそびにんの ラッキー！)':''));
 for(const o of P.party)await gainExp(o,ex);
 for(const p of P.pals)await gainExp(p,ex);
 for(const o of P.party)if(o.hp>0)await gainJp(o,B.boss?3:1);
 if(B.boss&&!e.id.startsWith('guramu')){const n=e.L>=30?2:1;P.tix=(P.tix||0)+n;SE.buy();await say(`ふくびきけんを ${n}まい もらった！`)}
 if(e.id==='dorimogu'&&P.piyo==null){P.piyo=0;SE.join();await say('モグラッパの あなの おくで\nひかる たまごを みつけた！');await say('たまごは あたたかい……\nだいじに もっていこう。\n(ひかりの かけらを あつめると そだつ みたい)')}
 for(const o of P.party)if(o.id!=='hero'&&o.hp>0)await addBond(o.id,B.boss?3:1);
 if(e.r!=='r'&&RNG()<(B.boss?1:e.r==='k'?.35:.06)){const n=B.boss?2:1;P.ore+=n;SE.buy();await say(`ぎんのかけらを ${n}こ ひろった！`)}
 else if(!B.boss&&RNG()<.05){const k=ZL[B.zone]>=20?'herb2':'herb';addItem(k);await say(`${ITEMS[k].n}を ひろった！`)}
 if(!B.boss&&e.r!=='r'&&RNG()<(P.vis.T9&&P.vil<5?.16:.06)){const n=rnd(1,2);P.wood=(P.wood||0)+n;SE.buy();await say(`きのざいりょうを ${n}こ ひろった！`+(P.f.woodTip?'':'\n(あけぼのむらを なおすのに つかえる)'));P.f.woodTip=1}
 if(!B.boss&&RNG()<(e.r==='r'||e.r==='k'?.25:1/45)){await getMedal(1,`${e.name}が なにか おとしていった！\n`)}
 const gd=GUARDS.find(g=>g.id===e.id);
 if(gd){SE.lv();await say(gd.ok)}
 members().forEach(m=>{if(m.o.hp<=0&&!B.boss)m.o.hp=1});
 if(B.boss)members().forEach(m=>{if(m.o.hp<=0)m.o.hp=1});
 const rate=Math.max(.05,.18-(ZL[B.zone]||10)*.003);
 if(canJoin(e.id)&&!B.boss&&RNG()<rate){
  clearInterval(fadeOut);await wait(400);
  fadeOut=setInterval(()=>{e.alpha+=.08;if(e.alpha>=1){e.alpha=1;clearInterval(fadeOut)}},30);
  await wait(500);SE.spell();
  await say(`なんと ${e.name}が おきあがり\nなかよく なりたそうに こちらを みている！`);
  const k=await ask(`${e.name}を なかまに しますか？`,['なかまに する','しない']);
  if(k===0){
   const p=makePal(e.id,clamp(e.L,1,Math.max(1,H().lv)));SE.join();
   if(P.pals.length<palSlots()){P.pals.push(p);updStat();await say(`${e.name}が なかまに くわわった！`)}
   else{P.box.push(p);await say(`${e.name}が なかまに なった！\nパーティが いっぱいなので\nまちの ぼくじょうへ おくられた。`)}
  }else{fadeOut=setInterval(()=>{e.alpha-=.06;if(e.alpha<=0){e.alpha=0;clearInterval(fadeOut)}},30);await say(`${e.name}は さみしそうに さっていった。`)}
 }
}
async function defeat(){
 SE.dead();
 await say(members().length>1?'ゆうしゃたちは ぜんめつした……':`${CH.hero.name}は たおれてしまった……`);
 await say('めのまえが まっくらに なった……');
 hideMsg();statEl.style.display='none';
 P.gold=Math.floor(P.gold/2);healAllFull();state='field';
 const t=TOWNMAP[P.home]?P.home:'T1',e=townEntry(t);
 if(!BOT){fadeMid=()=>setMap(t,e.x,e.y+1,2);await fade()}else setMap(t,e.x,e.y+1,2);
 await say(`きがつくと ${TOWNMAP[t].n}に いた。\nゴールドが はんぶんに なってしまった……\n(レベルを あげて また いどもう！)`);
 hideMsg();save();
}

/* ---------- なかまの きずな ---------- */
const BOND=[10,35,80];
const heart=id=>{const b=(P.bond&&P.bond[id])||0;return b>=BOND[2]?3:b>=BOND[1]?2:b>=BOND[0]?1:0};
const hearts=id=>'♥'.repeat(heart(id))+'♡'.repeat(3-heart(id));
const BOND_TALK={
 gou:['ゴウ「おまえ、ちいさいのに なかなか やるな」','ゴウ「せなかは まかせたぜ、あいぼう！」','ゴウ「おまえと なら どんな やつにも まけねえ。\nふたりの ちからを ぜんぶ ぶつけようぜ！」'],
 lili:['リリ「いっしょに いると なんだか あんしん する」','リリ「ねえ、まほうけんの れんしゅう しようよ！」','リリ「ほしの ちからを けんに のせられそう……\nいっしょに やってみよう！」'],
 sora:['ソラ「きみの となりは あたたかいね」','ソラ「ぼく、もう さむくないよ。きみが いるから」','ソラ「ぼくの いのりに つばさが はえた みたい……\nみんなを まもる ひかりだよ」']};
const COMBO3={gou:'ギガントスラッシュ',lili:'ほしふるまほうけん',sora:'せいなるつばさ'};
async function addBond(id,n){
 if(!BOND_TALK[id])return;
 const h0=heart(id);P.bond[id]=(P.bond[id]||0)+n;const h1=heart(id);
 if(h1>h0){SE.join();await say(`${CH[id].name}との きずなが ふかまった！ ${hearts(id)}`);await say(BOND_TALK[id][h1-1]);
  if(h1===3){SE.spell();await say(`あたらしい れんけいわざ\n「${COMBO3[id]}」を つかえるように なった！`)}}
}
async function doCombo(m){
 const o=m.o,e=B.e,al=id=>P.party.find(q=>q.id===id&&q.hp>0);
 const C=[];
 if(al('gou'))C.push({t:'クロスぎり',s:'ゴウと',id:'gou'});
 if(al('lili'))C.push({t:'まほうけん',s:'リリ MP4',id:'lili',mp:4});
 if(al('sora'))C.push({t:'ひかりのいのり',s:'ソラ MP5',id:'sora',mp:5});
 if(al('gou')&&heart('gou')>=3)C.push({t:'ギガントスラッシュ',s:'ゴウ ♥',id:'gou',big:1});
 if(al('lili')&&heart('lili')>=3)C.push({t:'ほしふるまほうけん',s:'リリ MP8',id:'lili',mp:8,big:1});
 if(al('sora')&&heart('sora')>=3)C.push({t:'せいなるつばさ',s:'ソラ MP8',id:'sora',mp:8,big:1});
 if(al('gou')&&al('lili')&&al('sora')&&o.lv>=15)C.push({t:'ゆうしゃスペシャル',s:'4にんで',id:'all'});
 show('だれと いっしょに わざを だす？\n(なかまは この ターン うごけない)');
 const k=await choose([...C.map(x=>({t:x.t,s:x.s,off:x.mp&&al(x.id).mp<x.mp})),'もどる'],{withMsg:true,cols:C.length>3?2:1,small:C.length>5,ctx:'combo'});
 if(k>=C.length)return false;
 const x=C[k];
 if(x.mp&&al(x.id).mp<x.mp){await say(`${CH[x.id].name}の MPが たりない！`);return false}
 const ms=members(),mOf=id=>ms.find(q=>q.o.id===id&&q.human);
 const team=x.id==='all'?['gou','lili','sora']:[x.id];
 team.forEach(id=>al(id).skip=true);
 SE.join();await say(`${CH.hero.name}と ${team.map(id=>CH[id].name).join('と ')}の\nれんけいわざ「${x.t}」！`);
 animAct(m,x.id==='sora'?'cast':'atk');B.act2=team.map(id=>({o:mOf(id).o,t:0,kind:id==='gou'?'atk':'cast'}));
 await wait(sp_(300));
 const L=o.lv;
 if(x.big&&x.id==='gou'){B.fx.push({k:'slash',t:0,d:.45,col:'#fff'},{k:'slash',t:0,d:.45,col:'#ffcf3a',rev:1},{k:'star',t:0,d:.8});B.white=.8;B.shake=16;SE.crit();
  await hitEnemy(dmgCalc(Math.floor((atkOf(m)+atkOf(mOf('gou')))*1.9),Math.floor(curDef()/2)),'ふたりの おもいが ひとつの けんに！\n')}
 else if(x.big&&x.id==='lili'){const l=al('lili');l.mp-=8;B.fx.push({k:'star',t:0,d:.9},{k:'fire',t:0,d:.7},{k:'slash',t:0,d:.4,col:'#9fd0ff'});B.white=.7;SE.fire();
  await hitEnemy(dmgCalc(atkOf(m),curDef())+Math.floor((rnd(38,50)+l.lv*6)*(WPN.lili[l.w].mag||1)),'ほしが けんに ふりそそぐ！\n')}
 else if(x.big&&x.id==='sora'){const so=al('sora');so.mp-=8;B.white=.9;B.fx.push({k:'heal',t:0,d:.9});SE.heal();
  const dn=members().filter(q=>q.o.hp<=0);members().forEach(q=>{q.o.hp=q.o.mhp;q.o.st={}});updStat();
  await say((dn.length?'たおれた なかまも おきあがった！\n':'')+'みんなの HPが ぜんぶ かいふくした！');
  B.fx.push({k:'star',t:0,d:.8});await hitEnemy(rnd(24,34)+L*4,'ひかりの つばさが てきを つつむ！\n')}
 else if(x.id==='gou'){B.fx.push({k:'slash',t:0,d:.4,col:WPN.hero[o.w].fx});await wait(sp_(120));B.fx.push({k:'slash',t:0,d:.4,col:'#ffcf3a',rev:1});B.shake=10;SE.crit();
  await hitEnemy(dmgCalc(Math.floor((atkOf(m)+atkOf(mOf('gou')))*1.35),curDef()),'')}
 else if(x.id==='lili'){const l=al('lili');l.mp-=4;B.fx.push({k:'fire',t:0,d:.7},{k:'slash',t:0,d:.4,col:'#ff8a3a'});SE.fire();
  await hitEnemy(dmgCalc(atkOf(m),curDef())+Math.floor((rnd(18,26)+l.lv*3)*(WPN.lili[l.w].mag||1)),'ほのおを まとった けんが ひかる！\n')}
 else if(x.id==='sora'){const so=al('sora');so.mp-=5;B.white=.7;B.fx.push({k:'heal',t:0,d:.8});SE.heal();
  alive().forEach(q=>healOn(q,Math.floor((16+so.lv*3)*(WPN.sora[so.w].heal||1))));updStat();await say('みんなの HPが かいふくした！');
  B.fx.push({k:'star',t:0,d:.8});await hitEnemy(rnd(10,16)+L*3,'ひかりの つぶが ふりそそぐ！\n')}
 else{B.fx.push({k:'slash',t:0,d:.4,col:'#fff'},{k:'fire',t:0,d:.7},{k:'star',t:0,d:.9});B.white=.9;B.shake=14;SE.crit();
  const sum=atkOf(m)+atkOf(mOf('gou'))+atkOf(mOf('lili'))+atkOf(mOf('sora'));await hitEnemy(dmgCalc(Math.floor(sum*1.25),curDef())+L*4,'4にんの ちからが ひとつに なった！\n')}
 B.act2=null;
 for(const id of team)await addBond(id,1);
 return true;
}

/* ---------- バトルの え ---------- */
const BGS={grass:['#9fe0ff','#e8fbff','#6fc24e','#85d462'],forest:['#5fa06a','#bfe3b0','#3f8a3a','#5aa04a'],swamp:['#7a8a6a','#c9d0a8','#5e6b45','#6f7d52'],snow:['#a8c8ea','#f0f7ff','#e4eef8','#ffffff'],
 desert:['#ffb36b','#ffe8b0','#e8c97a','#f4dc9a'],volcano:['#5a2020','#c0583a','#5a3a30','#7a4a3a'],sea:['#7fc8ff','#e0f4ff','#3f95e0','#5fb0f0'],dark:['#1a0f2e','#4a2270','#2a1846','#3a2560'],
 cave:['#1a1410','#3a2e28','#4f4038','#6e5d50'],ice:['#33507a','#8fb6dd','#bcdcef','#d6ecf8'],ruins:['#8a6a3e','#e3cf9b','#c9a46c','#e3cf9b'],lava:['#220f0c','#6b2a1a','#5a3024','#6b3a2c'],
 tower:['#1c142e','#3c2f5c','#58468a','#7b6fa0'],sky:['#5fb0ff','#ffffff','#e8e4ff','#ffffff'],star:['#0c0a24','#3a2a70','#2a2050','#4a3a80']};
function memPos(i){return[[130,150],[76,164],[134,190],[80,208],[130,232]][i]||[80,232]}
function drawBattle(T,dt){
 const bg=BGS[B.bg]||BGS.grass,EY=178;
 let sx=0,sy=0;if(B.shake>0){sx=(Math.random()-.5)*B.shake;sy=(Math.random()-.5)*B.shake;B.shake*=.85;if(B.shake<.5)B.shake=0}
 c.save();c.translate(sx,sy);
 let g=c.createLinearGradient(0,0,0,VW);g.addColorStop(0,bg[0]);g.addColorStop(.62,bg[1]);c.fillStyle=g;c.fillRect(-10,-10,VW+20,VW+20);
 const night=['dark','star','cave','lava','tower'].includes(B.bg);
 if(!night){c.fillStyle='rgba(255,255,255,.8)';[[60,50],[270,80]].forEach(([x,y],i)=>{const xx=(x+T*6*(i+1))%(VW+80)-40;ell(xx,y,26,10);c.fill();ell(xx+18,y-6,18,10);c.fill()})}
 else if(B.bg==='dark'||B.bg==='star'||B.bg==='tower'){for(let i=0;i<30;i++){c.fillStyle=`rgba(255,255,255,${.3+.3*Math.sin(T*2+i)})`;c.fillRect(hash(i,1)*VW,hash(1,i)*160,2,2)}}
 if(B.bg==='cave'||B.bg==='lava'||B.bg==='ice'){c.fillStyle=bg[0];for(let i=0;i<6;i++){poly([[i*64-10,0],[i*64+22,0],[i*64+6,30+hash(i,4)*30]]);c.fill()}}
 if(B.bg==='volcano'||B.bg==='lava'){for(let i=0;i<8;i++){const k=(T*.4+hash(i,2))%1;c.fillStyle=`rgba(255,${120+i*10},40,${1-k})`;ell(hash(2,i)*VW,150-k*120,2,2);c.fill()}}
 c.fillStyle=bg[2];c.fillRect(-10,150,VW+20,220);
 c.fillStyle=bg[3];ell(EX,EY+56,96,20);c.fill();ell(86,190,74,44);c.fill();
 const e=B.e;
 if(e.alpha>0){
  const s=(e.sc||1)*.8*(1+(e.pop||0)),bob=Math.sin(T*3)*4,br=1+Math.sin(T*3)*.025;
  c.save();c.globalAlpha=e.alpha;
  ell(EX,EY+56,56*s,11);c.fillStyle='rgba(0,0,0,.22)';c.fill();
  if(e.charge){const k=.5+.5*Math.sin(T*10);const g2=c.createRadialGradient(EX,EY,10,EX,EY,110*s);g2.addColorStop(0,`rgba(255,80,60,${.35*k})`);g2.addColorStop(1,'rgba(255,80,60,0)');c.fillStyle=g2;c.fillRect(EX-130,EY-130,260,260)}
  const visible=!(e.flash>0&&Math.floor(e.flash*20)%2===0);
  if(visible){c.translate(EX-(e.pop||0)*80+(e.charge?Math.sin(T*40)*1.5:0),EY+bob);c.scale(s*br,s/br);drawMon(e.id,e.stun>0?0:T)}
  c.restore();
  if(e.stun>0&&e.alpha>0){c.fillStyle='rgba(190,240,255,.8)';for(let i=0;i<3;i++){star(EX-40+i*40,EY-50+Math.sin(T*3+i)*4,5,4);c.fill()}}
  if(e.weakT>0&&e.alpha>0){c.fillStyle='#7ad0ff';c.font='900 12px sans-serif';c.textAlign='center';c.fillText('▼かたさ',EX,EY-70)}
  if(e.flash>0)e.flash-=dt;
 }
 const ms=members();
 for(let i=ms.length-1;i>=0;i--){
  const m=ms[i];let[x,y]=memPos(i);
  let swing=-1,cast=0;
  const A2=B.act2&&B.act2.find(q=>q.o===m.o),act=B.act&&B.act.o===m.o?B.act:A2;
  if(act){act.t+=dt/.42;const t=Math.min(1,act.t);
   if(act.kind==='atk'){x+=Math.sin(Math.PI*t)*58;swing=clamp((t-.15)/.5,0,1)}else{cast=1;y-=Math.sin(Math.PI*t)*6}}
  if(B.hurtO===m.o&&B.hurtT>0)x+=(Math.random()-.5)*8;
  c.save();c.translate(x,y);
  if(m.o.hp<=0){c.globalAlpha=.5;c.rotate(-Math.PI/2);c.translate(6,6)}
  if(m.o.charge){c.fillStyle=`rgba(255,200,60,${.4+.3*Math.sin(T*12)})`;ell(0,-14,18,22);c.fill()}
  if(m.human){c.scale(1.5,1.5);drawPerson(m.o,{dir:1,T,swing,cast})}
  else{ell(0,0,14,4);c.fillStyle='rgba(0,0,0,.2)';c.fill();c.translate(0,-18+Math.sin(T*3+i)*2);c.scale(.28,.28);drawMon(m.o.id,m.o.hp>0?T+i:0)}
  c.restore();
 }
 if(B.guardT>0){c.strokeStyle=`rgba(150,220,255,${.35+.15*Math.sin(T*4)})`;c.lineWidth=3;ell(105,195,80,62);c.stroke()}
 if(B.hurtT>0)B.hurtT-=dt;
 B.fx=B.fx.filter(f=>{f.t+=dt;const k=f.t/f.d;if(k>=1)return false;drawFx(f,k,EY);return true});
 drawEnemyHp(e);
 if(B.autoOn){c.fillStyle='rgba(0,0,0,.55)';rr(8,8,96,22,6);c.fill();c.fillStyle='#ffe27a';c.font='800 12px "Hiragino Maru Gothic ProN",sans-serif';c.textAlign='left';c.fillText('みんなで ▶▶',16,24)}
 c.restore();
 if(B.red>0){c.fillStyle=`rgba(255,40,40,${B.red*.35})`;c.fillRect(0,0,VW,VW);B.red-=.05}
 if(B.white>0){c.fillStyle=`rgba(255,255,255,${B.white})`;c.fillRect(0,0,VW,VW);B.white-=.04}
}
function drawEnemyHp(e){
 if(e.alpha<=0)return;
 const mhp=e.mhp,hp=Math.max(0,e.hp);
 if(e.dhp===undefined)e.dhp=hp;
 e.dhp+=(hp-e.dhp)*.12;if(Math.abs(e.dhp-hp)<.3)e.dhp=hp;
 const w=150,x=VW-w-8,y=98,h=32;
 c.save();c.globalAlpha=Math.min(1,e.alpha*1.5);
 rr(x,y,w,h,7);c.fillStyle='rgba(0,0,0,.8)';c.fill();c.lineWidth=2.5;c.strokeStyle=e.charge?'#ff6a5a':'#fff';c.stroke();
 c.fillStyle='#fff';c.textAlign='left';c.font='800 12px "Hiragino Maru Gothic ProN",sans-serif';c.fillText(e.name.length>9?e.name.slice(0,9):e.name,x+8,y+14);
 c.textAlign='right';c.font='800 11px "Hiragino Maru Gothic ProN",sans-serif';c.fillText(`HP ${hp}`,x+w-8,y+14);
 const bx=x+8,by=y+19,bw=w-16,bh=7,r=e.dhp/mhp;
 c.fillStyle='#3a3546';rr(bx,by,bw,bh,4);c.fill();
 c.fillStyle=r>.5?'#5be07a':r>.2?'#ffd23f':'#ff5a5a';
 if(r>0){rr(bx,by,Math.max(4,bw*r),bh,4);c.fill()}
 if(B.boss&&P.hint[e.id]&&e.weak){c.fillStyle='#ffe27a';c.textAlign='left';c.font='800 11px "Hiragino Maru Gothic ProN",sans-serif';c.fillText('じゃくてん：'+ELN[e.weak],x+4,y+h+14)}
 c.restore();
}
function drawFx(f,k,EY){
 const X=EX,Y=EY-10;
 if(f.k==='slash'){c.strokeStyle=f.col||'#fff';c.lineCap='round';for(let i=0;i<3;i++){const kk=Math.min(1,k*2-i*.2);if(kk<=0)continue;c.globalAlpha=1-k;c.lineWidth=6;c.beginPath();const sg=f.rev?-1:1;c.moveTo(X-50*sg+i*20*sg,Y-55);c.lineTo(X-50*sg+i*20*sg+80*kk*sg,Y-55+110*kk);c.stroke()}c.globalAlpha=1}
 else if(f.k==='fire'||f.k==='efire'){const ex=f.k==='efire',cx=ex?100:X,cy=ex?190:Y;for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=20+k*(ex?50:60);ell(cx+Math.cos(a)*r*(ex?1.3:1),cy+Math.sin(a)*r*.6-k*30,10*(1-k)+3,12*(1-k)+3);c.fillStyle=f.ice?(i%2?'#bfeeff':'#5fb8e8'):(i%2?'#ffcf3a':'#ff5b36');c.globalAlpha=1-k;c.fill()}c.globalAlpha=1}
 else if(f.k==='ice'){for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=60*(1-k)+10;c.save();c.translate(X+Math.cos(a)*r,Y+Math.sin(a)*r*.7);c.rotate(a+Math.PI/2);poly([[0,-10],[4,0],[0,10],[-4,0]]);c.fillStyle=`rgba(200,245,255,${1-k*.5})`;c.fill();c.lineWidth=1.5;c.strokeStyle='#5fb8e8';c.stroke();c.restore()}}
 else if(f.k==='bolt'){c.globalAlpha=1-k;c.strokeStyle='#fff6a0';c.lineWidth=7;c.beginPath();let x=X+10,y=0;c.moveTo(x,y);while(y<Y+30){x+=rnd(-18,18);y+=22;c.lineTo(x,y)}c.stroke();c.globalAlpha=1}
 else if(f.k==='star'){for(let i=0;i<9;i++){const sx=hash(i,3)*VW,sy=-20+k*280-hash(3,i)*120;c.fillStyle=i%2?'#ffe27a':'#fff';ell(sx+k*60,sy,6,6);c.fill();c.strokeStyle='rgba(255,230,120,.6)';c.lineWidth=3;c.beginPath();c.moveTo(sx+k*60,sy);c.lineTo(sx+k*60-30,sy-50);c.stroke()}}
 else if(f.k==='heal'){for(let i=0;i<12;i++){c.fillStyle=`rgba(150,255,190,${1-k})`;ell(30+hash(i,9)*140,240-k*150*hash(9,i)-20,4,4);c.fill()}}
}

/* ==== 50_story.js ==== */
let preview=null;
const SEALS=['wind','water','earth','fire'];
const sealN=()=>SEALS.filter(k=>P.keys[k]).length;
const STG=[
 {ok:()=>has('gou'),lv:5,g:'むらの みなみにし「モグラッパの あな」で\nつかまった ゴウを たすけよう！'},
 {ok:()=>P.mb.ganirasu,lv:8,g:'むらの ひがしの はしに いる\nハサミードを たおそう。\n(みなみひがしの みずぐるまのまちで そうびを ととのえよう)'},
 {ok:()=>has('lili'),lv:10,g:'はしを わたって ひがしの「ふくろうのさと」へ。\nまほうつかいの おんなのこが いるらしい'},
 {ok:()=>P.keys.wind,lv:13,g:'ふくろうのさとの みなみひがし「ささやきのもり」で\nみどりの ひかりの かけらを とりもどそう'},
 {ok:()=>P.mb.yukidon,lv:14,g:'ふくろうのさとの ひがし、ゆきの とうげに\nいる ユキダイオウを たおそう'},
 {ok:()=>P.mb.yorufuku,lv:17,g:'ゆきあかりのまちの みなみ、みずうみの まんなかの\n「つきの ほこら」へ。\nながい はしを わたって いこう'},
 {ok:()=>P.keys.water,lv:19,g:'ゆきあかりのまちの ずっと みなみ「こおりの どうくつ」で\nあおの かけらを とりもどそう。\n(ぬけると さばくに でるよ)'},
 {ok:()=>P.keys.earth,lv:23,g:'すなかぜのまちの みなみ「すなの いせき」で\nきいろの かけらを とりもどそう'},
 {ok:()=>P.mb.sasorudo,lv:25,g:'すなかぜのまちの にし、さばくの みちを\nふさぐ サソリオンを たおそう'},
 {ok:()=>P.keys.fire,lv:28,g:'ほのおのまちの にし\n「ほのおの かざん」で あかの かけらへ'},
 {ok:()=>P.f.sail,lv:29,g:'4つの かけらが そろった！\nにしの うみべ「うみねこみなと」の せんちょうに あおう'},
 {ok:()=>P.mb.daioudako,lv:31,g:'ふねで にしの しまへ。\nうずを まく ウズマキダコに きをつけて！'},
 {ok:()=>P.f[altK('d6',3)],lv:34,g:'ほしぞらのむらの みなみ「つきのとう」で\nたいようのつるぎを さがそう'},
 {ok:()=>P.keys.white,lv:36,g:'つきのとうの てっぺんで\nさいごの「しろの かけら」を とりもどそう'},
 {ok:()=>P.f.clear,lv:38,g:'ソラドリに のって たいりくの まんなか\n「よるのしろ」へ！ よるのおう ノクスを たおそう'},
 {ok:()=>P.mb.mamoribito&&P.mb.stelladora,lv:42,g:'みなみにしの しまの「たいようの ほこら」と\nきたにしの しまの「にじの すみか」に\nつよい ちからが ねむっている'},
 {ok:()=>false,lv:40,g:'ぜんぶ クリア！ おめでとう！\nずかんを ぜんぶ うめられるかな？'}
];
const stageNo=()=>{const i=STG.findIndex(s=>!s.ok());return i<0?STG.length-1:i};
function goalHint(){
 const n=stageNo();
 if(n>=4&&!P.keys.key&&P.mb.gasutoru)return'\n(ささやきのもりの さいごの へやの たからばこを あけた？)';
 if(n===2&&!has('gou'))return'\n(ゴウを わすれていない？)';
 if(n===6&&!P.keys.key)return'\n(かぎの とびらは まほうのかぎで あくよ)';
 if(n===10&&sealN()<4)return`\n(ひかりの かけら ${sealN()}／4)`;
 if(n===14&&piyoSt()>=4&&!P.fly)return'\n(フィールドで メニューの「ソラドリ」を えらぼう)';
 return'';
}
function sideGoals(){
 const r=[];
 if(!P.vis.T9)r.push('あさひのむらの みなみ「あけぼのむら」に いってみよう');
 else if(P.vil<5)r.push(`あけぼのむらの ふっかつ ${P.vil}／5`);
 if(has('lili')&&!P.mb.karakuri)r.push('ふくろうのさとの みなみに「からくりやかた」が あるらしい');
 r.push(`ちいさなメダル ${P.medal||0}まい`);
 return r.length?'\n\nよりみち：\n・'+r.join('\n・'):'';
}
function goalText(){
 const s=STG[stageNo()],r=[];
 P.party.forEach(o=>{const w=recW(o,shopW(o));if(w)r.push(`${CH[o.id].name}→${WPN[o.id][w].n}`)});
 return `つぎの もくひょう：\n${s.g}${goalHint()}\nめやす Lv ${s.lv}（いま Lv ${H().lv}）`+(r.length&&TOWNMAP[P.map]?`\nおすすめ：${r.slice(0,2).join('、')}`:'');
}
const shopW=o=>{const S=SHOPS[P.map];return S?S.wpn[o.id]||[]:[]};
function recW(o,ids){let best=0;for(const j of ids){if(o.own.includes(j))continue;if(wAtk(o,j)<=wAtk(o))continue;if(WPN[o.id][j].p>P.gold)continue;if(!best||wAtk(o,j)>wAtk(o,best))best=j}return best}
function recG(o,k,ids){let best=0;if(k==='h'&&o.id==='lili')return 0;for(const j of ids){if(j<=(o[k]||0))continue;if(GEAR[k].L[j].p>P.gold)continue;best=j}return best}
const recA=(o,S)=>['a','h','s'].some(k=>recG(o,k,S.arm[k]));
const recHerb=()=>itemN('herb')+itemN('herb2')<4&&P.gold>=30;

function addHuman(id){
 const o=makeHuman(id,Math.max(1,H().lv-(id==='gou'?0:1)));
 o.a=Math.min(2,H().a||1);
 const st=(P.stash&&P.stash[id])||[];st.forEach(j=>{if(!o.own.includes(j))o.own.push(j);if(WPN[id][j].a>WPN[id][o.w].a)o.w=j});if(P.stash)delete P.stash[id];
 P.party.push(o);
 while(P.pals.length&&P.pals.length>Math.max(0,palSlots())){P.box.push(P.pals.pop())}
 resetTrail();updStat();return o;
}

const HELLO={
 T1:['あさひのむら。\nゆうしゃが うまれた ちいさな むらだ。'],
 T2:['みずぐるまのまち。おおきな みずぐるまが\nごとごと まわっている。','(かじや：ぎんのかけらで ぶきを きたえられる)\n(ぼくじょう：なかまの モンスターを あずけたり はいごう できる)\n(ふくびき・メダルおじさんも いるよ)'],
 T3:['ふくろうのさと。おおきな きの うえに\nふくろうが たくさん とまっている。','(てんしょくの しんでんが ある。\nシスターに はなすと しょくぎょうを かえられるよ)'],
 T4:['ゆきあかりのまち。ゆきが ランプの ひかりで\nきらきら ひかっている。'],
 T5:['すなかぜのまち。さばくの なかの いずみの まち。\nすなが さらさら ながれている。','(ぽてりレースじょうが ある！)'],
 T6:['ほのおのまち。じめんが あたたかい。\nつよい ぶきが うっている らしい。'],
 T7:['うみねこみなと。しおの かおりが する。\nおおきな ふねが とまっている！'],
 T8:['ほしぞらのむら。よぞらが ちかく\nほしが てに とどきそうだ。'],
 T9:['あけぼのむら……？\nいえは こわれ、いどは かれている。','まものに こわされた むらだ。\nまんなかに おじいさんが ひとり たっている。']
};
async function townHello(t){
 for(const l of HELLO[t]||[])await say(l);
 if(t!=='T1')await say(`(ここが「${TOWNMAP[t].n}」の きろくに なった。\nたおれたら ここに もどるよ)`);
 if(!P.f.medalTip&&t!=='T9'){P.f.medalTip=1;await say('(まちの なかで ときどき きらっと ひかる ばしょが ある。\nそばで Aボタンを おすと……？)')}
}
async function readSign(m){
 const S={T1:'「あさひのむら」\nひがし：はし　みなみにし：モグラッパの あな\nみなみ：あけぼのむら',T2:'「みずぐるまのまち」\nきたにし：あさひのむら　にし：あけぼのむら',T3:'「ふくろうのさと」\nみなみひがし：ささやきのもり　ひがし：ゆきの とうげ\nみなみ：からくりやかた',
  T4:'「ゆきあかりのまち」\nみなみ：みずうみと つきの ほこら\nずっと みなみ：こおりの どうくつ',T5:'「すなかぜのまち」\nみなみ：すなの いせき　にし：さばくの みち',T6:'「ほのおのまち」\nにし：かざん　みなみにし：みなと',
  T7:'「うみねこみなと」\nふねで いける：にしの しま',T8:'「ほしぞらのむら」\nみなみ：つきのとう'};
 await say(S[m]||'なにも かいていない。');
}

async function enterFeat(f){
 if(f.startsWith('T')){await enterTown(f);return}
 if(f==='Q1'){SE.inn();healAllFull();updStat();await say('たびびとの こや。\nだれも いないけれど あたたかい ベッドが ある。');await say('ひとやすみ した。\n(みんな げんきに なった！ きろくも した)');save();return}
 const d=FEATS[f];
 if(f==='D3b'){const e=findTile('d3-3','E');await goMap('d3-3',e.x,e.y-1>0&&tileIn('d3-3',e.x,e.y-1)!=='#'?e.y-1:e.y+1,0);return}
 if(d==='o1'&&!P.f.o1){P.f.o1=1;await say('つきの ひかりで できた しろい ほこらだ。\nホウ……ホウ……と なきごえが きこえる。')}
 if(d==='d8'&&!P.f.d8){P.f.d8=1;await say('はぐるまの ついた ふしぎな やかただ。\nなかから カタカタ カタカタ……と おとが する。')}
 if(d==='sky'&&!P.f.skyIn){P.f.skyIn=1;await say('まっくらな しろが そびえている。\nここから よるが せかいに ひろがっているんだ……');await say('ソラドリ「ピィ！」\n(ソラドリは そとで まっている)')}
 if(d==='o2'&&!P.f.o2){P.f.o2=1;await say('たいようの ひかりで できた ほこらだ。\nおくに なにかが まもっている……')}
 if(d==='o3'&&!P.f.o3){P.f.o3=1;await say('にじいろの かぜが ふきだす どうくつ。\nりゅうの いびきが きこえる……')}
 const p=findTile(d+'-1','<');await goMap(d+'-1',p.x,p.y,2);
 if(!P.f['in:'+d]){P.f['in:'+d]=1;const L=ZL[DUN[d].z[0]]||1;if(H().lv<L-2)await say(`(ここは めやす Lv ${L}くらい。\nあぶなく なったら すぐ もどろう)`)}
}
function chestIndex(m,x,y){const R=rowsOf(m);let i=0;for(let yy=0;yy<R.length;yy++)for(let xx=0;xx<R[0].length;xx++)if(R[yy][xx]==='C'){if(xx===x&&yy===y)return i;i++}return -1}
async function openChest(m,x,y){
 const k=m+':'+x+','+y;if(P.chest[k])return;
 const d=dunOf(m),fl=floorOf(m),list=(DUN[d].ch||{})[fl]||[],it=list[chestIndex(m,x,y)]||{g:30};
 P.chest[k]=1;SE.key();
 await say('たからばこを あけた！');
 await giveThing(it);
}
async function giveThing(it){
 if(it.g){P.gold+=it.g;SE.buy();await say(`${it.g}ゴールドを てにいれた！`);return}
 if(it.medal){await getMedal(it.medal);return}
 if(it.wood){P.wood=(P.wood||0)+it.wood;SE.buy();await say(`きのざいりょうを ${it.wood}こ てにいれた！\n(あけぼのむらを なおすのに つかえる)`);return}
 if(it.tix){P.tix=(P.tix||0)+it.tix;SE.buy();await say(`ふくびきけんを ${it.tix}まい てにいれた！\n(まちの「ふくびき」で くじが ひける)`);return}
 if(it.ore){P.ore+=it.ore;await say(`ぎんのかけらを ${it.ore}こ てにいれた！\n(かじやで ぶきを きたえられる)`);return}
 if(it.i){addItem(it.i,it.n||1);await say(`${ITEMS[it.i].n}を ${it.n||1}こ てにいれた！`);return}
 if(it.seed){addItem(it.seed,it.n||1);await say(`${ITEMS[it.seed].n}を ${it.n||1}こ てにいれた！\n(「どうぐ」で つかうと ずっと つよくなる)`);return}
 if(it.k){P.keys[it.k]=1;SE.key();await say(`${KEYS[it.k]}を てにいれた！`+(it.k==='key'?'\n(かぎの かかった とびらが あけられる)':''));return}
 if(it.w){const[id,j]=it.w,W=WPN[id][j];
  const o=P.party.find(q=>q.id===id);
  if(o){if(!o.own.includes(j))o.own.push(j);const up=wAtk(o,j)>wAtk(o);SE.equip();await say(`${W.n}を てにいれた！`);
   if(up){o.w=j;await say(`${CH[id].name}は ${W.n}を そうびした！\n(${W.d||''})`)}else await say(`(${CH[id].name}の ぶき。「そうび」で もちかえられる)`)}
  else{P.stash=P.stash||{};(P.stash[id]=P.stash[id]||[]).push(j);await say(`${W.n}を てにいれた！\n(${CH[id].name}の ぶきらしい。なかまに なったら わたそう)`)}
  return}
 if(it.a){const[k,j]=it.a,G=GEAR[k].L[j];
  const cand=P.party.filter(o=>!(k==='h'&&o.id==='lili')&&(o[k]||0)<j).sort((a,b)=>(a.id==='hero'?-1:1));
  await say(`${G.n}を てにいれた！`);
  if(cand.length){cand[0][k]=j;SE.equip();await say(`${CH[cand[0].id].name}が ${G.n}を そうびした！`)}
  return}
}

const SEALTXT={wind:['みどり','やさしい かぜが ふきぬけ、もりの ささやきが うたに かわった！'],water:['あお','すんだ みずが わきだし、こおりが きらきら ひかる！'],
 earth:['きいろ','だいちが あたたかく みゃくうつ！'],fire:['あか','ほのおが やさしい ひかりに かわった！']};
async function piyoGrow(before){
 const now=piyoSt();if(now<=before||now<0)return;
 SE.join();
 if(before===0&&now>=1){await say('……たまごが ぴかっと ひかった！\nピキッ……パリン！');await say('たまごから ちいさな ひよこが うまれた！\n「ピィ！」\n(ピィと なづけた。バトルで ときどき おうえん してくれる)')}
 else if(now===2)await say('ピィが かけらの ひかりを あびて\nすこし おおきく なった！「ピィピィ！」');
 else if(now===3)await say('ピィの はねが きんいろに ひかりだした！\nもうすぐ とべそうだ……');
 else if(now===4){await say('ピィの からだが まぶしく ひかる……！');await say('ピィは おおきな とり「ソラドリ」に なった！\n「ピィーーッ！」');await say('(フィールドで メニューの「ソラドリ」を えらぶと\nそらを とべるよ！)')}
}
async function altarEvent(d,fl){
 const k=altarKind(d,fl),key=altK(d,fl);
 if(k==='none'||k==='hermit'){SE.heal();healAllFull();updStat();await say('ひかりの いずみだ。\nみずを のむと ちからが わいてきた！\n(みんな げんきに なった)');return}
 if(SEALTXT[k]){
  if(!P.f[key]){const b=piyoSt();P.f[key]=1;P.keys[k]=1;SE.big();flashW();healAllFull();updStat();
   await say(`${SEALTXT[k][0]}の ひかりの いずみに ひかりが もどった！`);await say(SEALTXT[k][1]);
   await say(`「${KEYS[k]}」を てにいれた！\n(ひかりの かけら ${sealN()}／4)`);
   await piyoGrow(b);
   if(sealN()===4){await say('4つの かけらが そろった！\nうみの くらやみが すこし はれていく……');await say('(みなとの せんちょうに あいに いこう！)')}
   else await say('(いずみの ちからで みんな げんきに なった！)');
  }else{SE.heal();healAllFull();updStat();await say(`${SEALTXT[k][0]}の いずみが やさしく ひかっている。\n(みんな げんきに なった)`)}
  return}
 if(k==='satori'){
  if(!P.f[key]){P.f[key]=1;P.keys.satori=1;SE.big();flashW();healAllFull();updStat();
   await say('だいざの うえに ふるい ほんが ある……');await say('「さとりのしょ」を てにいれた！\n(てんしょくの しんでんで だれでも\n「けんじゃ」に なれるように なった！)')}
  else{SE.heal();healAllFull();updStat();await say('はぐるまが やさしく まわっている。\n(みんな げんきに なった)')}
  if(await yes('やかたの そとへ でる？')){const w=WF.D8;await goMap('world',w.x,w.y+1,2)}
  return}
 if(k==='starsword'){
  if(!P.f[key]){P.f[key]=1;const o=H();if(!o.own.includes(9))o.own.push(9);o.w=9;SE.big();flashW();
   await say('だいざに ささった けんが あさひの ように ひかっている……');await say(`${CH.hero.name}は たいようのつるぎを ぬいた！`);await say('たいようのつるぎを そうびした！\n(こうげき '+atkOf({human:1,o})+'。よるの まものに よく きく)');
   await say('だいざが うごいて うえへの かいだんが あらわれた！')}
  if(await yes('うえの かいへ のぼる？')){const p=findTile('d6-4','<');await goMap('d6-4',p.x,p.y,2)}
  return}
 if(k==='white'){
  if(!P.keys.white){
   if(P.piyo==null){P.piyo=0;await say('だいざの うえに ひかる たまごが ある……\nたまごを だきあげた。')}
   const b=piyoSt();P.keys.white=1;P.f[key]=1;SE.big();flashW();healAllFull();updStat();
   await say('とうの てっぺんで しろい ひかりが うかんでいる！');await say('「しろの かけら」を てにいれた！\n5つの ひかりの かけらが ぜんぶ そろった！');
   await piyoGrow(b);
   await say('ソラドリ「ピィ！」\nソラドリは たいりくの まんなかの\nくろい しろの ほうを みつめている……');
   await say('(とうの そとに でて ソラドリで とんでいこう！)')}
  if(await yes('とうの そと(ほしぞらのむら)へ もどる？')){await warpTo('T8')}
  return}
 if(k==='up'){
  if(await yes('うえの かいへ のぼる？')){const p=findTile('sky-3','<');await goMap('sky-3',p.x,p.y,2)}
  return}
 if(k==='throne'){
  if(!P.mb.guramu2){await guramuTrue();return}
  await say('からっぽの ぎょくざだ。\nそとから あたたかい あさひが さしこむ。');
  if(await yes('あさひのむらへ かえる？')){await warpTo('T1')}
  return}
 if(k==='staramor'){
  if(!P.f[key]){P.f[key]=1;const o=H();o.a=8;SE.big();flashW();await say('たいようの ひかりで できた よろいが うかんでいる……');await say(`たいようのよろいを てにいれた！\n${CH.hero.name}は たいようのよろいを そうびした！\n(じゅもんの ダメージも へらす)`)}
  else await say('たいようの ひかりが やさしく ふりそそぐ。');
  return}
 if(k==='rainbow'){
  if(!P.f[key]){P.f[key]=1;const o=H();if(!o.own.includes(10))o.own.push(10);o.w=10;SE.big();flashW();await say('りゅうの たからの やまの なかで\nにじいろに ひかる けんを みつけた！');await say(`にじのつるぎを てにいれた！\n${CH.hero.name}は にじのつるぎを そうびした！`)}
  else await say('りゅうの たからが きらきら ひかっている。');
  return}
}

async function dunNpc(d,fl){
 const m=P.map;
 if(d==='d1'){
  await say('ろうやの なかに おおきな おとこのこが いる！');
  await say('ゴウ「たすかったぜ！ モグラッパの やつ、\nおれを ひるめしに する つもりだったんだ」');
  await say(`ゴウ「おれは ゴウ。ちからなら だれにも まけない。\nおれいに いっしょに いくぜ、${CH.hero.name}！」`);
  addHuman('gou');P.f['n:'+m]=1;SE.join();await say('ゴウが なかまに くわわった！\n(バトルで「ちからため」が つかえる)');
  await say('(「みんなで こうげき」で なかまと いっしょに\nどんどん たたかえるよ！)');return}
 if(d==='d3'){
  await say('こおりの なかで ちいさな こが ふるえている……');
  await say('ソラ「……さむい……。\nいずみを まもろうと したら\nフブキングに こおらされたの」');
  await say('ソラ「たすけて くれて ありがとう。\nぼくは ソラ。けがを なおす いのりが できるよ」');
  addHuman('sora');P.f['n:'+m]=1;SE.join();await say('ソラが なかまに くわわった！\n(かいふくと まもりの いのりが とくい)');return}
 if(d==='o1'){
  if(!P.mb.yorufuku){await say('おじいさんが ふるえている。\n「ヨ、ヨルフクロウが……\nあの おおきな ふくろうを なんとか してくれ！」');return}
  if(!P.f.badge0){P.f.badge0=1;
   await say('せんにん「ホッホウ。ヨルフクロウを\nおいはらって くれたか。ありがとうよ」');
   await say('せんにん「よるのおう ノクスは ひるを ぬすみ\nせかいを よるばかりに しようと しておる。\n5つの ひかりの かけらを あつめるのじゃ」');
   P.keys.badge=1;SE.key();await say('つきのメダルを てにいれた！\n(すなかぜのまちの そんちょうが よろこぶらしい)');
   await say('せんにん「ふしぎな たまごは ひかりの かけらで そだつ。\nだいじに するのじゃぞ」')}
  else await say(pickOne(['せんにん「ふしぎな たまごは ひかりの かけらで そだつ。\nだいじに するのじゃぞ」','せんにん「ボスの じゃくてんは まちの うわさずきが\nよく しっておるぞ」','せんにん「よこの いずみも つかうと よい。\nいつでも げんきに なれるぞ」']));
  return}
}

const BOSSLINE={
 dorimogu:['モグラッパ「ムムッ！ おれの ひるめしを\nとりかえしに きたのか？ かえさないモグ！」'],
 gasutoru:['キノコング「この もりの ささやきは おれさまの もの！\nほうしで ねむらせて やる！」'],
 karakuri:['カタカタカタ……！ おおきな からくりにんぎょうが うごきだした！','からくりキング「ギギ……。ヤカタノ ヒミツハ\nワタサナイ。ガシャーン！」'],
 yorufuku:['ホウ……ホウ……。くらやみに おおきな めが ひかった！','ヨルフクロウ「よるは ノクスさまの もの。\nこの ほこらに ひるの ものは いらない！」'],
 frostia:['フブキング「ペペーン！ この どうくつは\nわしの こおりの おしろだ。こおりづけに してやる！」'],
 goremoon:['ゴゴゴ……。すなの なかから きょだいな かげ！','サンドロス「イセキ…… マモル…… シンニュウシャ…… ハイジョ」'],
 magmadon:['ボルカドラ「グオオ！ かざんの ねつで\nおれは もっと おおきく なるのだ！」'],
 kagenaito:['つきのきし「たいようのつるぎは わたさぬ。\nこの けんで きりすてて くれる」'],
 hoshikurai:['とうの てっぺんで ほしが きえていく……','ほしくらい「ほしも ひかりも ぜんぶ たべちゃう。\nつぎは おまえたちの ばんだ！」'],
 meiga:['ネムリア「ノクスさまの もとへは いかせないよ。\nずっと ねむって おしまい！」'],
 guramu:['よるのおう ノクス「よく きたな、ちいさき ゆうしゃよ。」','ノクス「ひるは わしが ぬすんだ。\nこの せかいを えいえんの よるに してやろう！」'],
 mamoribito:['たいようの せいれい「……たいようの よろいを のぞむ ものよ。\nちからを しめせ」'],
 stelladora:['にじいろドラゴン「ほう、ノクスを たおした ものか。\nわが たからが ほしければ かかってこい！」']
};
async function bossEvent(id){
 SE.boss();bgm('boss');
 for(const l of BOSSLINE[id]||[])await say(l);
 await hintNote(id);
 const lv=Math.max(1,EN[id].L-2);
 const k=await ask(`${EN[id].n}と たたかう？`+(H().lv<lv-2?`（めやす Lv ${lv}）`:''),['たたかう','やめておく']);
 hideMsg();
 if(k!==0){bgm(mapBgm());return}
 const r=await battle(id,{});
 if(r!=='win'){return}
 bgm(mapBgm());
 const d=dunOf(P.map),fl=floorOf(P.map),ak=altarKind(d,fl);
 if(id==='guramu'){await guramuTrue();return}
 if(id==='yorufuku'){await say('ほこらに つきの ひかりが もどった。\nおくに いる おじいさんに はなしかけてみよう。');return}
 if(SEALTXT[ak])await say('ボスを たおした！\nおくの ひかりの いずみに ちかづいてみよう。');
 else if(ak)await say('おくで なにかが ひかっている……');
}
async function guramuTrue(){
 await say('ノクス「ぐ……ぐぐ……。\nまだだ……まだ おわらぬ！」');
 SE.boss();B=null;
 await say('ノクスの かげが よぞら いっぱいに ひろがっていく……！');
 await say('しんの ノクス「みよ！ これが わしの\nほんとうの すがただ！」');
 const r=await battle('guramu2',{});
 if(r!=='win'){return}
 await ending();
}
/* ---- まちの ひと ---- */
const T_=(a,b)=>P.f.clear&&b?b:a;
function townTalk(r){
 const n=stageNo(),nt=isNight(),nm=CH.hero.name;
 const L={
  t1elder:()=>n===0?[`ちょうろう「${nm}よ、よく きいておくれ。\nよるのおう ノクスが「ひる」を ぬすんで\n5つの ひかりの かけらを ちらばらせた」`,'ちょうろう「ひるが みじかく なり、よるには\nつよい まものが でる ように なった。\nまずは みなみにしの モグラッパの あなへ。\nむらの ゴウが つれさられたのじゃ」']
   :P.f.clear?[`ちょうろう「${nm}よ、ありがとう！\nあさひが こんなに まぶしいのは ひさしぶりじゃ」`]:[`ちょうろう「ひかりの かけらは ${shardN()}つ。\n${nm}の たびは つづくのう」`,'ちょうろう「みなみの あけぼのむらは まものに こわされた。\nいつか なおして やりたいのう」'],
  t1kid:()=>[T_(nt?'こども「よるは こわい まものが でるんだって！\nでも けいけんちが いっぱい もらえるらしいよ」':`こども「${nm}、まものと たたかうの？\nあぶなく なったら やくそう だよ！」`,'こども「ぼくも おおきく なったら ゆうしゃに なる！」')],
  t1w:()=>['おんなのひと「まものは ばしょで つよさが かわるの。\nあたらしい ばしょでは まず すこし\nうろうろして レベルを あげてね」'],
  t1m:()=>['おとこのひと「みなみの あけぼのむらに いってごらん。\nゴールドと きのざいりょうが あれば\nむらを なおせる かもしれないよ」'],
  t1old:()=>['おじいさん「まちの すみっこで きらっと ひかる ものは\nちいさなメダルじゃ。あつめて\nみずぐるまのまちの メダルおじさんに みせるとよい」'],
  t2s:()=>[P.mb.ganirasu?'へいし「ハサミードが いなくなって\nきたの はしを わたれるように なった！」':'へいし「あさひのむらの ひがしの はしに\nおおきな カニが いすわって だれも わたれないんだ。\nゴウと ふたりなら かてるかも」'],
  t2w:()=>['おんなのひと「バトルで 「みんなで こうげき」を えらぶと\nなかまが じぶんで かんがえて うごくの。\nとまりたい ときは Bボタンよ」'],
  t2k:()=>['こども「なかまの モンスター 2ひきを\nぼくじょうで「はいごう」すると\nあたらしい モンスターが うまれるんだって！」'],
  t2old:()=>['おばあさん「ボスが みを かがめたら\nつよい こうげきの あいず。\nぼうぎょ すると はんぶんで すむよ」'],
  t3elder:()=>[has('lili')?'ちょうろう「リリを たのみましたぞ。\nあの この まほうは きっと やくに たつ」':'ちょうろう「この さとの リリは\nまほうの てんさいじゃ。はなして みなされ」','ちょうろう「みなみひがしの ささやきのもりの おくに\nみどりの かけらが ある」'],
  t3w:()=>['おんなのひと「ささやきのもりは みちが いりくんでるの。\nかべに そって あるくと いいわ」'],
  t3k:()=>[nt?'こども「よるに なると さとの ふくろうが\nいっせいに なくんだ。ホウ、ホウって！」':'こども「さとの みなみの もりに\nはぐるまの やかたが あるんだって！\nいわを おして すすむらしいよ」'],
  t3m:()=>['おとこのひと「ひがしの とうげに ユキダイオウが いて\nゆきあかりのまちに いけないんだ」'],
  t4old:()=>['おばあさん「こおりの どうくつの ゆかは つるつる。\nすべったら とまるまで すすむよ。\nどこで とまるか よく みてね」'],
  t4m:()=>['おとこのひと「みなみの みずうみの まんなかに\nつきの ほこらが あるんだ。\nながい はしを わたって いけるぞ」'],
  t4k:()=>['こども「ほのおの まものは こおりに よわいんだよ。\nこおりの まものは ほのおに よわいの」'],
  t4s:()=>['へいし「こおりの どうくつを ぬけると\nみなみの さばくに でられる らしい。\nどうくつの かぎの とびらには まほうのかぎが いるぞ」'],
  t5w:()=>['おんなのひと「さばくを あるくと のどが かわくわ。\nこの まちで ゆっくり やすんでね」'],
  t5k:()=>['こども「ぽてりレース、みどりは たまに\nものすごく はやいんだよ！」'],
  t5old:()=>['おじいさん「つきの ほこらの せんにんさまに\nみとめられた ものには そんちょうが\nたからを わたすそうじゃ」'],
  t6old:()=>['おばあさん「かざんの ゆかは あつい！\nあるくと すこし ダメージを うけるよ」'],
  t6m:()=>['おとこのひと「ぶとうかは かいしんの いちげきが でやすい。\nてんしょくの しんでんで なれるぞ」'],
  t6s:()=>['へいし「みなとは この にしの うみべだ。\nせんちょうは かけらの ひかりを まっている」'],
  t7s:()=>['ふなのり「ふねは うみの うえなら どこでも いける。\nはまべに つけると おりられるぞ」'],
  t7w:()=>['おんなのひと「にしの しまの まわりには\nウズマキダコが でるの。こわいわ」'],
  t7k:()=>['こども「とりに のって そらを とびたいなあ」'],
  t8sage:()=>[P.f[altK('d6',3)]?'けんじゃ「たいようのつるぎを ぬいたか！\nその けんで よるの かげを きりさくのじゃ」':'けんじゃ「つきのとうの なかほどに\nたいようのつるぎが ねむっている。\nよるの まものに つよい でんせつの けんじゃ」','けんじゃ「とうの てっぺんには さいごの かけら\n「しろの かけら」が ある。\nたまごの とりが きっと おおきく なるぞ」'],
  t8elder:()=>[T_('ちょうろう「この むらは ほしを みまもる むら。\nよるが ながく なってから\nほしまで へってしまった……」','ちょうろう「ひると よるが もとどおりだ！\nうみの むこうの しまにも ひかりが みえる」')],
  t8g:()=>['おんなのこ「ながれぼし みた？\nおねがいごと した？」'],
  t8k:()=>[P.f.clear?'こども「うみの きたにしと みなみにしの はなれじまに\nつよい まものが いるって！」':'こども「たいりくの まんなかの くろい しろ、\nあるいては いけないんだって。\nそらを とべたら いいのにね」'],
  vilkid:()=>[`こども「${nm}が むらを なおして くれたんだって！\nありがとう！」`],
  vilw:()=>['おんなのひと「また ここで くらせる なんて……\nほんとうに ありがとう」']
 };
 return L[r]?L[r]():null;
}
async function talkTo(r,n){
 if(r==='inn')return inn();
 if(r==='item')return itemShop();
 if(r==='item2')return fortune();
 if(r==='wpn')return weaponShop();
 if(r==='arm')return armorShop();
 if(r==='smith')return smith();
 if(r==='ranch')return ranch();
 if(r==='captain')return captain();
 if(r==='lili')return liliJoin();
 if(r==='t5chief')return chief();
 if(r==='gacha')return gacha();
 if(r==='nightshop')return nightShop();
 if(r==='temple')return temple();
 if(r==='medalking')return medalKing();
 if(r==='gossip')return gossip();
 if(r==='fish')return fishing();
 if(r==='race')return race();
 if(r==='vilchief')return vilChief();
 if(r==='vilfarm')return vilFarm();
 if(r==='vilshop')return vilShop();
 if(r==='viltower')return vilTower();
 const ls=townTalk(r);
 if(ls){for(const l of ls)await say(l);return}
 await say('「こんにちは！」');
}

/* ---- ふくびき ---- */
const GACHA=[
 {c:'しろ',col:'#f4f4f4',w:44,give:async()=>{addItem('herb',3);await say('やくそうを 3こ もらった！')}},
 {c:'あお',col:'#3f8fd6',w:26,give:async()=>{addItem('herb2',2);await say('じょうやくそうを 2こ もらった！')}},
 {c:'みどり',col:'#4fb84a',w:14,give:async()=>{const g=300+H().lv*20;P.gold+=g;await say(`${g}ゴールド もらった！`)}},
 {c:'あか',col:'#e5484d',w:9,give:async()=>{P.ore+=2;addItem('mpnut');await say('ぎんのかけら 2こと\nまりょくのみを もらった！')}},
 {c:'きん',col:'#ffcf3a',w:5,give:async()=>{const s=pickOne(['seedS','seedV','seedL']);addItem(s);addItem('elix');await say(`${ITEMS[s].n}と いのちのしずくを もらった！`)}},
 {c:'にじ',col:'rainbow',w:2,give:async()=>{
  if(!P.f.garapon){P.f.garapon=1;const p=makePal('garapon',clamp(H().lv,1,LVMAX));P.seen.garapon=true;SE.join();
   if(P.pals.length<palSlots()){P.pals.push(p);resetTrail()}else P.box.push(p);
   await say('なんと！ ガラガラの なかから\nにじいろの ガラポンが とびだした！');await say('ガラポンが なかまに なった！\n(ここでしか てにはいらない とくべつな なかま)'+(P.pals.includes(p)?'':'\n(ぼくじょうへ おくられた)'))}
  else{addItem('seedS');addItem('seedV');addItem('seedL');P.ore+=3;await getMedal(2,'ちから・まもり・いのちの たねと\nぎんのかけら 3こ、それから……\n')}}}
];
let gachaFx=null;
async function gacha(){
 await say(`ふくびきや「カランカラン！ ふくびきだよ！\nけん 1まいで 1かい ひけるよ」\n(ふくびきけん：${P.tix||0}まい)`);
 if(!P.f.gachaTip){P.f.gachaTip=1;await say('(けんは おみせで 200ゴールド つかうごと、\nたからばこ、ボスから もらえる。\nにじいろの たまが でたら おおあたり！)')}
 while(true){
  show(`ふくびきけん：${P.tix||0}まい\nしろ→あお→みどり→あか→きん→にじ の じゅんに すごい！`);
  const k=await choose(['1かい ひく','10かい ひく','やめる'],{withMsg:true,ctx:'gacha'});
  if(k===2)return;
  const n=k===1?10:1;
  if((P.tix||0)<n){await say(n>1?'けんが 10まい ないよ！':'ふくびきけんが ないよ！\n(おかいものや たからばこで あつめよう)');continue}
  for(let i=0;i<n;i++){
   P.tix--;
   const tot=GACHA.reduce((a,b)=>a+b.w,0);let r=RNG()*tot,g=GACHA[0];for(const x of GACHA){r-=x.w;if(r<0){g=x;break}}
   if(!BOT){gachaFx={t:0,col:g.col};SE.enc();await wait(n>1?350:900);gachaFx=null}
   if(g.c==='にじ'||g.c==='きん'){SE.big();flashW()}else SE.buy();
   await say(`ガラガラ……ポンッ！\n${g.c}の たまが でた！`+(g.c==='にじ'?' おおあたり〜！':g.c==='きん'?' あたり！':''));
   await g.give();
  }
  updStat();save();
 }
}
function drawGachaFx(T,dt){
 if(!gachaFx)return;gachaFx.t+=dt;const k=Math.min(1,gachaFx.t*2.2);
 c.save();c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,0,VW,VW);
 c.translate(VW/2,140);c.rotate(Math.sin(T*30)*.15*(1-k*.5));
 c.fillStyle='#a8643a';poly([[-40,-30],[40,-30],[50,20],[-50,20]]);c.fill();c.strokeStyle=OL;c.lineWidth=2;c.stroke();
 c.restore();
 const y=170+k*60;
 if(gachaFx.col==='rainbow'){const gr=c.createLinearGradient(VW/2-10,y-10,VW/2+10,y+10);['#e5484d','#ffcf3a','#4fb84a','#3f8fd6','#a86bd6'].forEach((cc,i)=>gr.addColorStop(i/4,cc));c.fillStyle=gr}else c.fillStyle=gachaFx.col;
 ell(VW/2,y,10,10);c.fill();c.strokeStyle=OL;c.lineWidth=1.5;c.stroke();
}

const NIGHTSHOP=[{id:'mpnut',p:180},{id:'seedS',p:2400},{id:'seedV',p:2400},{id:'seedL',p:2000},{id:'elix',p:1500}];
async function buyList(list,hello){
 await say(hello);
 while(true){
  show(`もちきん ${P.gold}G`);
  const k=await choose([...list.map(o=>({t:ITEMS[o.id].n,s:`${o.p}G ×${itemN(o.id)}`})),'もどる'],{cols:2,withMsg:true,small:true,ctx:'nightshop'});
  if(k>=list.length)return;
  const o=list[k],it=ITEMS[o.id];
  show(`${it.n}　${o.p}G\n${it.d}`);
  if(await choose(['かう','やめる'],{withMsg:true,ctx:'buy'})!==0)continue;
  if(itemN(o.id)>=20){await say('もう もちきれないよ！(20こ まで)');continue}
  if(P.gold<o.p){await say(`おかねが たりないよ！\n(あと ${o.p-P.gold}G)`);continue}
  await spend(o.p);addItem(o.id);SE.buy();await say(`${it.n}を かった！`);
 }
}
const nightShop=()=>buyList(NIGHTSHOP,'ふしぎなしょうにん「ヒッヒッ……たびの おかた、\nめずらしい ものが そろって いるよ」');
async function spend(g){
 P.gold-=g;P.spent=(P.spent||0)+g;
 let n=0;while(P.spent>=200&&n<5){P.spent-=200;n++}
 if(P.spent>=200)P.spent=199;
 if(n){P.tix=(P.tix||0)+n;await say(`(おかいもの ありがとう！\nふくびきけんを ${n}まい もらった)`)}
}
async function liliJoin(){
 await say('リリ「あなたが ゆうしゃ？ ちっちゃい！」');
 await say('リリ「わたしは リリ。まほうの しゅぎょう ちゅう。\nひるを とりもどす たびなら、わたしも いく！」');
 addHuman('lili');SE.join();
 await say('リリが なかまに くわわった！\n(こうげきの まほうが とくい。\nてきの よわい ぞくせいを ねらおう)');
}
async function chief(){
 if(P.keys.badge&&!P.f.badge){
  await say('そんちょう「おお！ それは つきのメダル！\nせんにんさまが みとめた あかしじゃな」');
  await say('そんちょう「この むらの たからを さずけよう」');
  P.f.badge=1;delete P.keys.badge;const o=H();if(!o.own.includes(7))o.own.push(7);
  SE.big();await say('かみなりのつるぎを てにいれた！\n(いなずまが はしる レアな けん)');
  if(wAtk(o,7)>wAtk(o)){o.w=7;SE.equip();await say(`${CH.hero.name}は かみなりのつるぎを そうびした！`)}
  return}
 if(P.f.badge){await say('そんちょう「かみなりのつるぎは\nかみなりに よわい てきに よく きくぞ」');return}
 await say('そんちょう「ようこそ すなかぜのまちへ。\nつきの ほこらの せんにんさまに みとめられた ものに\nむらの たからを わたす きまりじゃ」');
}

const innCost=()=>Math.max(4,H().lv*3+P.party.length*2);
async function inn(){
 const cost=P.map==='T9'?0:innCost();
 const k=await ask(cost?`やどや「ひとばん ${cost}ゴールドです。\nおとまりに なりますか？」`:'やどや「むらを なおして くれた おれいです。\nただで とまって いってください！」',['とまる','やめる']);
 if(k!==0)return;
 if(P.gold<cost){await say('やどや「おかねが たりない ようですね……」');return}
 P.gold-=cost;hideMsg();
 if(!BOT){fadeMid=()=>{SE.inn()};await fade()}
 P.day=(P.day||0)+1;healAllFull();save();updStat();
 await say('やどや「おはようございます。\nゆうべは よく おやすみでしたね」\n(みんなの HPと MPが かいふくした！)');
 if(P.party.length>1)await say(talkLine(P.party[rnd(1,P.party.length-1)]));
}
async function itemShop(){
 const S=SHOPS[P.map];
 await say('どうぐや「いらっしゃい！ なにを かう？」');
 while(true){
  show(`もちきん ${P.gold}G`+(recHerb()?'\n★ やくそうを 5こ くらい もっておくと あんしん':''));
  const ks=S.item;
  const k=await choose([...ks.map(id=>({t:ITEMS[id].n,s:`${ITEMS[id].p}G ×${itemN(id)}`})),'もどる'],{cols:2,withMsg:true,small:ks.length>4,ctx:'itemshop'});
  if(k>=ks.length)break;
  const id=ks[k],it=ITEMS[id];
  show(`${it.n}　${it.p}G\n${it.d}`);
  const q=await choose(['1こ かう','5こ かう','やめる'],{withMsg:true,ctx:'qty'});
  if(q===2)continue;
  const n=q===1?5:1,cap=20-itemN(id),nn=Math.min(n,cap),cost=it.p*nn;
  if(cap<=0){await say('もう もちきれないよ！(20こ まで)');continue}
  if(P.gold<cost){await say(`おかねが たりないよ！\n(${nn}こで ${cost}G)`);continue}
  addItem(id,nn);SE.buy();await say(`${it.n}を ${nn}こ かった！`);await spend(cost);
 }
}
async function fortune(){
 await say('うらないし「ほっほっ……。\nあなたの みらいを みてあげよう」');
 await say(goalText());
 const s=STG[stageNo()],d=s.lv-H().lv;
 await say(d>=4?'うらないし「まだ ちからが たりないようじゃ。\nまわりで レベルを あげるが よい」':d>=1?'うらないし「すこし きびしいかも しれぬ。\nそうびを みなおすと よいぞ」':'うらないし「いまの あなたなら だいじょうぶ。\nゆうきを もって すすむのじゃ」');
 const z=ZUKAN.filter(x=>P.seen[x]).length;
 await say(`うらないし「ずかんは ${z}／${ZUKAN.length}。\nまだ みぬ まものが いるようじゃ」`);
}
async function pickHuman(q,starFn){
 if(P.party.length===1)return P.party[0];
 show(q);
 const k=await choose([...P.party.map(o=>({t:(starFn&&starFn(o)?'★ ':'')+CH[o.id].name,s:JOBS[o.job]?JOBS[o.job].n:CH[o.id].job})),'もどる'],{withMsg:true,ctx:'who'});
 return k<P.party.length?P.party[k]:null;
}
async function weaponShop(){
 const S=SHOPS[P.map];
 while(true){
  const o=await pickHuman('ぶきや「だれの ぶきを みる？」',o=>recW(o,S.wpn[o.id]));if(!o)return;
  const L=WPN[o.id],ids=S.wpn[o.id],nm=CH[o.id].name;
  while(true){
   const rec=recW(o,ids);preview={...o};
   show(`${nm}の ぶき（いま：${wName(o)}）`+(rec?`\n★ いまは「${L[rec].n}」が おすすめ！`:''));
   const opts=ids.map(j=>({t:(rec===j?'★ ':'')+L[j].n,s:o.own.includes(j)?(o.w===j?'そうび中':'もってる'):L[j].p+'G'}));opts.push('もどる');
   const k=await choose(opts,{cols:2,withMsg:true,small:true,ctx:'wshop',onSel:s=>{preview={...o,w:s<ids.length?ids[s]:o.w}}});
   if(k>=ids.length)break;
   const j=ids[k],it=L[j];preview={...o,w:j};
   const cur=o.str+wAtk(o),nw=o.str+wAtk(o,j);
   if(o.own.includes(j)){if(o.w!==j){o.w=j;SE.equip();await say(`${nm}は ${wName(o,j)}を そうびした！`)}else await say('もう そうびしているよ！');continue}
   show(`${it.n}　${it.p}G（もちきん ${P.gold}G）\nこうげき ${cur} → ${nw}${nw>cur?' ↑':''}\n${it.d||''}`);
   if(await choose(['かう','やめる'],{withMsg:true,ctx:'buy'})!==0)continue;
   if(P.gold<it.p){await say(`おかねが たりないよ！\n(あと ${it.p-P.gold}G)`);continue}
   o.own.push(j);o.w=j;SE.buy();await wait(200);SE.equip();
   await say(`${nm}は ${it.n}を そうびした！\nこうげきが ${nw}に なった！`);await spend(it.p);
  }
  preview=null;if(P.party.length===1)return;
 }
}
async function armorShop(){
 const S=SHOPS[P.map];
 while(true){
  const o=await pickHuman('ぼうぐや「だれの ぼうぐを みる？」',o=>recA(o,S));if(!o)return;
  const nm=CH[o.id].name;
  while(true){
   preview={...o};
   show(`${nm}の しゅび ${o.vit+gearDef(o)}\n${ARMORS[o.a].n} ／ ${HELMS[o.h].n} ／ ${SHIELDS[o.s].n}`);
   const cats=['a','h','s'];
   const ck=await choose([...cats.map(k=>(recG(o,k,S.arm[k])?'★ ':'')+GEAR[k].t),'もどる'],{cols:2,withMsg:true,ctx:'acat'});
   if(ck>=3)break;
   const k=cats[ck],G=GEAR[k],list=S.arm[k],rec=recG(o,k,list);
   if(k==='h'&&o.id==='lili'){await say('リリ「わたしは この ぼうしが いいの！」\n(リリは かぶとを つけない)');continue}
   show(`${G.t}を えらんでね（いま：${G.L[o[k]].n}）`+(rec?`\n★ いまは「${G.L[rec].n}」が おすすめ！`:''));
   const opts=list.map(j=>({t:(rec===j?'★ ':'')+G.L[j].n,s:o[k]===j?'そうび中':G.L[j].p+'G',off:o[k]>=j}));opts.push('もどる');
   const n=await choose(opts,{cols:2,withMsg:true,small:true,ctx:'ashop',onSel:s=>{preview={...o,[k]:s<list.length?list[s]:o[k]}}});
   if(n>=list.length)continue;
   const j=list[n],it=G.L[j];preview={...o,[k]:j};
   if(o[k]>=j){await say('それより つよい ものを もっているよ。');continue}
   const nd=o.vit+gearDef({...o,[k]:j});
   show(`${it.n}　${it.p}G（もちきん ${P.gold}G）\nしゅび ${o.vit+gearDef(o)} → ${nd}`+(it.res?'\n(じゅもんの ダメージも へらす)':''));
   if(await choose(['かう','やめる'],{withMsg:true,ctx:'buy'})!==0)continue;
   if(P.gold<it.p){await say(`おかねが たりないよ！\n(あと ${it.p-P.gold}G)`);continue}
   o[k]=j;SE.buy();await wait(200);SE.equip();await say(`${nm}は ${it.n}を そうびした！`);await spend(it.p);
  }
  preview=null;if(P.party.length===1)return;
 }
}
async function smith(){
 await say(`かじや「カーン、カーン！ ぎんのかけらと ゴールドで\nぶきを きたえて やるぞ。さいだい +3 だ！」\n(ぎんのかけら：${P.ore}こ)`);
 while(true){
  const o=await pickHuman(`だれの ぶきを きたえる？（かけら ${P.ore}こ）`,o=>o.w&&plusOf(o)<3&&P.ore>=SMITH[plusOf(o)+1].ore);if(!o)return;
  const own=[...o.own].filter(j=>j>0).sort((a,b)=>a-b),nm=CH[o.id].name;
  if(!own.length){await say('きたえる ぶきが ないよ。');if(P.party.length===1)return;continue}
  preview={...o};
  show(`${nm}の どの ぶきを きたえる？`);
  const k=await choose([...own.map(j=>{const p=plusOf(o,j);return{t:wName(o,j),s:p>=3?'MAX':`→+${p+1}`,off:p>=3}}),'もどる'],{cols:2,withMsg:true,small:true,ctx:'smithw',onSel:s=>{preview={...o,w:s<own.length?own[s]:o.w}}});
  if(k>=own.length){preview=null;if(P.party.length===1)return;continue}
  const j=own[k],p=plusOf(o,j);preview={...o,w:j};
  if(p>=3){await say('もう これいじょう きたえられないぞ！');continue}
  const cost=SMITH[p+1];
  show(`${wName(o,j)} → +${p+1}\nこうげき ${o.str+wAtk(o,j)} → ${o.str+wAtk(o,j)+4}\nかけら ${cost.ore}こ ＋ ${cost.g}G（もちきん ${P.gold}G・かけら ${P.ore}こ）`);
  if(await choose(['きたえる','やめる'],{withMsg:true,ctx:'buy'})!==0)continue;
  if(P.ore<cost.ore){await say('ぎんのかけらが たりないよ！\n(たからばこや モンスターから てにはいる)');continue}
  if(P.gold<cost.g){await say('おかねが たりないよ！');continue}
  P.ore-=cost.ore;await spend(cost.g);hideMsg();
  for(let i=0;i<3;i++){tone(1400,.08,'square',.09);tone(700,.12,'triangle',.08,.02);flashW();await wait(260)}
  o.up[j]=p+1;o.w=j;preview={...o};SE.lv();
  await say(`カーン！\n${WPN[o.id][j].n}が +${p+1}に なった！`+(p+1===3?'\nきんいろに かがやいている！':p+1===2?'\nあおく ひかっている！':'\nしろく ひかっている！'));
 }
}

/* ---- ぼくじょう と はいごう ---- */
const palLabel=p=>({t:palName(p),s:`Lv${p.lv} HP${p.hp}/${p.mhp}`});
const palInfo=p=>{const sk=PSK[artOf(p.id)];return`${palName(p)}　Lv ${p.lv}　HP ${p.hp}/${p.mhp}\nこうげき ${p.atk}　しゅび ${p.def}　すばやさ ${p.agi}\nとくぎ：${sk?sk.n:'-'}`+(p.plus?`　はいごう ★${p.plus}`:'')};
const MIXLV=10;
const baseId=id=>EN[id].base||id;
// とくべつな くみあわせ
const RECIPE=[['poteri','dora','potedora'],['moku','kurage','mokoking'],['munya','hoshi','tenshinya'],['kani','kame','kingkani']];
function mixResult(a,b){
 const A=baseId(a.id),Bb=baseId(b.id),aa=artOf(A),bb=artOf(Bb);
 for(const[x,y,r]of RECIPE){if(!EN[r])continue;if((aa===x&&bb===y)||(aa===y&&bb===x))return r}
 const top=Math.max(EN[A].L,EN[Bb].L)+4;
 const cand=Object.keys(EN).filter(id=>canJoin(id)&&!EN[id].night&&!EN[id].mix&&id!==A&&id!==Bb);
 cand.sort((p,q)=>Math.abs(EN[p].L-top)-Math.abs(EN[q].L-top)||hash(p.length+A.length,q.length+Bb.length)-.5);
 const near=cand.slice(0,3);return near[(A.length*7+Bb.length*3)%near.length];
}
async function haigou(){
 const all=[...P.pals,...P.box];
 if(!P.f.mixTip){P.f.mixTip=1;await say(`ぼくじょう「はいごう だね！\nレベル${MIXLV}いじょうの モンスター 2ひきから\nあたらしい モンスターが 1ぴき うまれるよ」`);await say('ぼくじょう「おやの 2ひきは いなく なって しまうけど、\nうまれた こは ★が ついて すこし つよいんだ。\nとくべつな くみあわせも あるらしいよ！」')}
 const ok=all.filter(p=>p.lv>=MIXLV);
 if(ok.length<2){await say(`はいごう できる モンスターが たりないよ。\n(レベル${MIXLV}いじょうが 2ひき いるよ)`);return}
 show('ひとりめを えらんでね');
 const i=await choose([...ok.map(palLabel),'やめる'],{withMsg:true,small:ok.length>5,ctx:'mixA'});if(i>=ok.length)return;
 const a=ok[i],rest=ok.filter(p=>p!==a);
 show(`${palName(a)}と だれを はいごう する？`);
 const j=await choose([...rest.map(palLabel),'やめる'],{withMsg:true,small:rest.length>5,ctx:'mixB'});if(j>=rest.length)return;
 const b=rest[j],r=mixResult(a,b),seen=P.seen[r];
 if(!await yes(`${palName(a)}と ${palName(b)}を はいごう すると……\n「${seen?EN[r].n:'？？？'}」が うまれそうだ。\nはいごう する？`))return;
 for(const p of[a,b]){let k=P.pals.indexOf(p);if(k>=0)P.pals.splice(k,1);else{k=P.box.indexOf(p);if(k>=0)P.box.splice(k,1)}}
 const plus=Math.min(9,Math.max(a.plus||0,b.plus||0)+1),lv=clamp(Math.floor((a.lv+b.lv)/4)+3,1,LVMAX);
 const np=makePal(r,lv,plus);P.seen[r]=true;
 hideMsg();if(!BOT){for(let i=0;i<5;i++){SE.spell();flashW();await wait(200)}}
 SE.join();
 if(P.pals.length<palSlots())P.pals.push(np);else P.box.push(np);resetTrail();
 await say(`ピカーーッ！\n${EN[r].mix?'とくべつな ':''}${palName(np)}が うまれた！`+(EN[r].mix?'\n(はいごうでしか うまれない めずらしい こだ！)':''));
}
async function ranch(){
 await say('ぼくじょう「なかまに なった モンスターを\nあずけたり、はいごう したり できるよ。\nどこの ぼくじょうでも おなじ なかまが いるよ」');
 while(true){
  show(`つれている：${P.pals.length}／${palSlots()}　ぼくじょう：${P.box.length}\n(にんげんと あわせて 5にんまで)`);
  const k=await choose(['つれていく','あずける','なかまを みる','はいごう','もどる'],{cols:2,withMsg:true,ctx:'ranch'});
  if(k===0){
   if(!P.box.length){await say('ぼくじょうには だれも いないよ。');continue}
   if(P.pals.length>=palSlots()){await say(palSlots()?`モンスターは ${palSlots()}ひきまで つれていけるよ。\nさきに だれかを あずけてね。`:'パーティが いっぱいだよ。');continue}
   const j=await choose([...P.box.map(palLabel),'もどる'],{small:P.box.length>6,ctx:'box'});
   if(j<P.box.length){const p=P.box.splice(j,1)[0];p.hp=p.mhp;P.pals.push(p);resetTrail();SE.buy();await say(`${palName(p)}が なかまに くわわった！`)}
  }else if(k===1){
   if(!P.pals.length){await say('つれている モンスターが いないよ。');continue}
   const j=await choose([...P.pals.map(palLabel),'もどる'],{ctx:'pals'});
   if(j<P.pals.length){const p=P.pals.splice(j,1)[0];P.box.push(p);resetTrail();await say(`${palName(p)}を ぼくじょうに あずけた。`)}
  }else if(k===2){
   const all=[...P.pals,...P.box];
   if(!all.length){await say('まだ なかまが いないよ。');continue}
   const j=await choose([...all.map(palLabel),'もどる'],{small:all.length>6,ctx:'see'});
   if(j<all.length)await say(palInfo(all[j]));
  }else if(k===3)await haigou();
  else break;
 }
}

/* ---- せんちょう ---- */
async function captain(){
 if(!P.f.sail){
  if(sealN()<4){await say(`せんちょう「うみが まっくらな よるの きりで おおわれて\nふねが だせないんだ」`);await say(`せんちょう「4つの ひかりの かけらが そろえば\nきりも はれる はずなんだが……\n(ひかりの かけら ${sealN()}／4)」`);return}
  await say('せんちょう「おお！ きりが はれた！\nきみが ひかりの かけらを あつめて くれたのか！」');
  await say('せんちょう「この ふねを つかって くれ。\nにしの しまの ほしぞらのむらへ いけるはずだ」');
  P.f.sail=1;P.ship={x:WF.SHIP.x,y:WF.SHIP.y};SE.join();await say('ふねを てにいれた！\n(うみを すすみ、はまべに つけて おりられる)');
 }
 const atPort=P.ship&&P.ship.x===WF.SHIP.x&&P.ship.y===WF.SHIP.y;
 const k=await ask('せんちょう「ふねに のるかい？」',atPort?['のる','やめる']:['のる','ふねを みなとに もどす','やめる']);
 if(k===0){P.ship={x:WF.SHIP.x,y:WF.SHIP.y};await goMap('world',WF.SHIP.x,WF.SHIP.y,2);P.onShip=true;bgm('sea');return}
 if(!atPort&&k===1){P.ship={x:WF.SHIP.x,y:WF.SHIP.y};await say('せんちょう「ふねを みなとに もどしておいたよ」')}
}

/* ---- てんしょくの しんでん ---- */
async function temple(){
 await say('シスター「ここは てんしょくの しんでん。\nあたらしい しょくぎょうに なれますよ」');
 if(!P.f.jobTip){P.f.jobTip=1;await say('シスター「たたかうと しょくぎょうレベルが あがり\n「とくぎ」を おぼえます。おぼえた とくぎは\nてんしょく しても わすれませんよ」');await say('シスター「レベルは そのまま。\nなんど でも てんしょく できます」')}
 while(true){
  const o=await pickHuman('シスター「だれが てんしょく しますか？」');if(!o)return;
  const nm=CH[o.id].name;
  const ids=Object.keys(JOBS).filter(j=>!JOBS[j].only||JOBS[j].only===o.id);
  const lab=j=>{const J=JOBS[j],lock=j==='kenja'&&!kenjaOk(o);return{t:(o.job===j?'▷':'')+J.n,s:lock?'？？？':o.jm[j]?'マスター':'Lv'+(function(){const p=(o.jps[j]||0);let l=1;for(let i=2;i<=5;i++)if(p>=JPN[i])l=i;return l})(),off:lock}};
  preview={...o};
  show(`${nm}（いま：${JOBS[o.job].n} Lv${jlvOf(o)}）\nなにに なる？`);
  const k=await choose([...ids.map(lab),'もどる'],{cols:2,withMsg:true,small:true,ctx:'job'});
  preview=null;
  if(k>=ids.length){if(P.party.length===1)return;continue}
  const j=ids[k],J=JOBS[j];
  if(j==='kenja'&&!kenjaOk(o)){await say('シスター「けんじゃに なるには\nまほうつかいと そうりょを どちらも マスターするか、\nふしぎな ほんが ひつよう です」');continue}
  if(o.job===j){await say(`${nm}は もう ${J.n}です。`);continue}
  if(!await yes(`${J.n}：${J.d}\nとくぎ：${J.t.map(x=>x[1]).join('・')}\n${nm}を ${J.n}に しますか？`))continue;
  o.job=j;hideMsg();if(!BOT){SE.spell();flashW();await wait(300)}SE.lv();
  await say(`${nm}は ${J.n}に なった！`);
 }
}

/* ---- メダルおじさん ---- */
const MREW=[{n:3,t:'いのちのたね 2こ',g:{seed:'seedL',n:2}},{n:6,t:'ぎんのかけら 5こ',g:{ore:5}},{n:10,t:'ほしのかぶと',g:{a:['h',5]}},{n:15,t:'だいちのおの (ゴウ)',g:{w:['gou',6]}},{n:20,t:'ほしのたて',g:{a:['s',5]}},{n:25,t:'にじのつえ (リリ)',g:{w:['lili',5]}},{n:30,t:'せいなるつえ (ソラ)',g:{w:['sora',4]}}];
async function medalKing(){
 await say(`メダルおじさん「わしは ちいさなメダルが だいすきじゃ！\nあつめた かずに よって ごほうびを あげよう」\n(いま ${P.medal||0}まい)`);
 let any=false;
 while(P.mrew<MREW.length&&(P.medal||0)>=MREW[P.mrew].n){const r=MREW[P.mrew];P.mrew++;any=true;SE.big();await say(`メダルおじさん「${r.n}まい たまったな！\nごほうびじゃ！」`);await giveThing(r.g)}
 const nx=MREW[P.mrew];
 await say(nx?`メダルおじさん「つぎは ${nx.n}まいで「${nx.t}」じゃ。\nあと ${nx.n-(P.medal||0)}まい！」`:'メダルおじさん「すごい！ ごほうびは ぜんぶ わたしたぞ！\nこれからも あつめて みせておくれ」');
 if(!any&&!P.f.mTip2){P.f.mTip2=1;await say('(メダルは まちの ひかる ばしょ・たからばこ・\nつり・レース・めずらしい まもの から てにはいる)')}
}

/* ---- うわさずき (ボスの じゃくてん) ---- */
const GOSSIP={T1:['dorimogu','ganirasu'],T2:['ganirasu','gasutoru'],T3:['gasutoru','yukidon','karakuri'],T4:['frostia','yorufuku','karakuri'],T5:['goremoon','sasorudo'],T6:['magmadon','sasorudo','daioudako'],T7:['daioudako','kagenaito'],T8:['kagenaito','hoshikurai','meiga','guramu']};
async function gossip(){
 const ids=(GOSSIP[P.map]||[]).filter(id=>EN[id].weak&&!P.mb[id]);
 const id=ids.find(x=>!P.hint[x])||ids[0];
 if(!id){await say('うわさずき「このへんの こわい まものは\nもう ぜんぶ たおされたって うわさよ！」');return}
 P.hint[id]=1;SE.cur();
 await say(`うわさずき「ねえねえ、しってる？\n${EN[id].n}って「${ELN[EN[id].weak]}」に とっても よわいんだって！」`);
 await say(`(${EN[id].n}の じゃくてんを おぼえた！\nその ぞくせいで こうげきすると 2ばいの ダメージ)`);
}

/* ---- つり ---- */
const FISH=[{n:'こざかな',w:40,g:8},{n:'あじ',w:26,g:20},{n:'たい',w:14,g:60},{n:'まぐろ',w:8,g:150},{n:'ながぐつ',w:6,g:0,junk:1},{n:'にじうお',w:4,g:80,medal:1},{n:'きんのさかな',w:2,g:400,medal:2}];
let mini=null,miniHit=null;
async function fishing(){
 await say('つりびと「つりを して いくかい？\nうきが しずんだ しゅんかんに Aボタンだ！」');
 while(true){
  const k=await ask('つりを する？',['つる','やめる']);if(k!==0)return;
  hideMsg();mini={k:'fish',t:0,ph:'wait'};SE.splash();
  let early=false;
  await new Promise(r=>{const tm=setTimeout(r,BOT?0:rnd(1500,4200));miniHit=()=>{early=true;clearTimeout(tm);r()}});
  miniHit=null;
  if(early){mini=null;await say('はやすぎた！ さかなが にげちゃった。');continue}
  mini.ph='bite';mini.t=0;SE.cur();tone(1200,.1,'square',.1);
  const got=await new Promise(r=>{const win=BOT?0:950;const tm=setTimeout(()=>r(BOT?RNG()<.6:false),win);miniHit=()=>{clearTimeout(tm);r(true)}});
  miniHit=null;mini=null;
  if(!got){await say('あっ！ にげられた……\n(うきが しずんだら すぐ Aボタン！)');continue}
  const tot=FISH.reduce((a,b)=>a+b.w,0);let r=RNG()*tot,f=FISH[0];for(const x of FISH){r-=x.w;if(r<0){f=x;break}}
  P.fishN=(P.fishN||0)+1;SE.splash();
  if(f.junk){await say('つれた！ ……ながぐつだった。\n(ざんねん！)');if(RNG()<.5){P.wood=(P.wood||0)+1;await say('なかに きのざいりょうが はいっていた！')}continue}
  P.gold+=f.g;SE.buy();await say(`つれた！ ${f.n}だ！\n${f.g}ゴールドで かいとって もらった。`);
  if(f.medal)await getMedal(f.medal,'おなかの なかから……\n');
 }
}
/* ---- ぽてりレース ---- */
const RACERS=[{n:'あか',h:-100,odds:2,w:42},{n:'あお',h:110,odds:3,w:28},{n:'きいろ',h:-50,odds:4,w:20},{n:'みどり',h:0,odds:8,w:10}];
async function race(){
 await say('レースじょう「ぽてりレースへ ようこそ！\n1ばんに なる ぽてりを あてたら\nかけた ゴールドが オッズばいに なるよ！」');
 while(true){
  show(`もちきん ${P.gold}G\nどの ぽてりに かける？`);
  const k=await choose([...RACERS.map(r=>({t:r.n+'ぽてり',s:'×'+r.odds})),'やめる'],{cols:2,withMsg:true,ctx:'race'});
  if(k>=RACERS.length)return;
  const bets=[10,50,100,500].filter(b=>b<=P.gold);
  if(!bets.length){await say('おかねが たりないよ！');return}
  const bi=await ask(`${RACERS[k].n}ぽてりに いくら かける？`,[...bets.map(b=>b+'G'),'やめる']);if(bi>=bets.length)continue;
  const bet=bets[bi];P.gold-=bet;hideMsg();
  const tot=RACERS.reduce((a,b)=>a+b.w,0);let r=RNG()*tot,win=0;for(let i=0;i<4;i++){r-=RACERS[i].w;if(r<0){win=i;break}}
  const T=[0,1,2,3].map(i=>i===win?5:5.4+RNG()*1.1);
  mini={k:'race',t:0,T,win,pick:k};bgm('race');
  if(!BOT)await new Promise(res=>{const chk=()=>{if(!mini||mini.t>Math.max(...T)+.6)res();else setTimeout(chk,100)};chk()});
  mini=null;bgm(mapBgm());
  await say(`ゴール！！ 1ばんは ${RACERS[win].n}ぽてり！`);
  if(win===k){const g=bet*RACERS[k].odds;P.gold+=g;P.raceWin=(P.raceWin||0)+1;SE.big();await say(`あたり！ ${g}ゴールド もらった！`);
   if(RACERS[k].odds>=8||P.raceWin%5===0)await getMedal(1,'レースじょう「おみごと！ ごほうびだよ」\n')}
  else{SE.run();await say('ざんねん…… はずれちゃった。')}
 }
}
function drawMini(T,dt){
 if(!mini)return;mini.t+=dt;
 if(mini.k==='fish'){
  let g=c.createLinearGradient(0,0,0,VW);g.addColorStop(0,'#9fe0ff');g.addColorStop(.35,'#e8fbff');g.addColorStop(.36,'#3f95e0');g.addColorStop(1,'#1f5aa8');c.fillStyle=g;c.fillRect(0,0,VW,VW);
  for(let i=0;i<8;i++){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;const y=150+i*24,o=Math.sin(T*2+i)*10;c.beginPath();c.moveTo(20+o,y);c.quadraticCurveTo(60+o,y-5,100+o,y);c.stroke()}
  const bite=mini.ph==='bite',bx=VW/2,by=180+(bite?14+Math.sin(T*30)*3:Math.sin(T*3)*3);
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1;c.beginPath();c.moveTo(VW-30,20);c.lineTo(bx,by-10);c.stroke();
  ell(bx,by,9,11);c.fillStyle='#fff';c.fill();c.lineWidth=2;c.strokeStyle=OL;c.stroke();c.beginPath();c.ellipse(bx,by,9,11,0,Math.PI,0);c.fillStyle='#e5484d';c.fill();
  if(bite){c.fillStyle='#fff';c.strokeStyle=OL;c.lineWidth=5;c.font='900 54px sans-serif';c.textAlign='center';c.strokeText('!',bx,by-34);c.fillText('!',bx,by-34);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;ell(bx+Math.cos(a)*(20+mini.t*40),by+Math.sin(a)*8,3,2);c.fillStyle='rgba(255,255,255,.8)';c.fill()}}
  else{c.fillStyle='#fff';c.font='800 15px "Hiragino Maru Gothic ProN",sans-serif';c.textAlign='center';c.fillText('しずかに まとう……',VW/2,300)}
  return}
 if(mini.k==='race'){
  c.fillStyle='#6fc24e';c.fillRect(0,0,VW,VW);c.fillStyle='#9fe0ff';c.fillRect(0,0,VW,60);
  const L0=40,L1=VW-30;c.fillStyle='#fff';c.fillRect(L1,70,6,260);
  for(let i=0;i<4;i++){const y=90+i*62;c.fillStyle=i%2?'#d9b380':'#e3c58e';c.fillRect(0,y-22,VW,52);
   const t=mini.t,T=mini.T[i],k=Math.min(1,Math.max(0,t-.5)/T),e=k<1?k+Math.sin(t*9+i*2)*.012:1,x=L0+(L1-L0)*e;
   c.save();c.translate(x,y+4+(k<1?-Math.abs(Math.sin(t*12+i))*6:0));c.scale(.32,.32);HUE=[RACERS[i].h,1.1,0];try{MON.poteri(t+i)}finally{HUE=null}c.restore();
   c.fillStyle=OL;c.font='800 12px "Hiragino Maru Gothic ProN",sans-serif';c.textAlign='left';c.fillText(RACERS[i].n+(i===mini.pick?' ★':''),6,y-8)}
  if(mini.t<.5){c.fillStyle='#fff';c.strokeStyle=OL;c.lineWidth=5;c.font='900 40px sans-serif';c.textAlign='center';c.strokeText('よーい……',VW/2,46);c.fillText('よーい……',VW/2,46)}
  else if(mini.t<1.2){c.fillStyle='#ffe27a';c.strokeStyle=OL;c.lineWidth=5;c.font='900 40px sans-serif';c.textAlign='center';c.strokeText('ドン！',VW/2,46);c.fillText('ドン！',VW/2,46)}
 }
}

/* ---- あけぼのむら (むらの ふっかつ) ---- */
const VILL=[null,{g:100,w:3,n:'いど',d:'いつでも みんなが げんきに なれる'},{g:300,w:5,n:'やどや',d:'ただで とまれる'},{g:600,w:8,n:'はたけ',d:'やどやに とまるたびに やくそうが もらえる'},{g:1200,w:12,n:'おみせ',d:'めずらしい たねが かえる'},{g:2500,w:15,n:'ほしみのとう',d:'むらの たからと まいにちの ふくびきけん'}];
async function vilChief(){
 if(!P.f.vil0){P.f.vil0=1;
  await say(`むらおさ「おお、たびの おかた……。\nこの むらは まものに こわされて しまった」`);
  await say('むらおさ「ゴールドと「きのざいりょう」が あれば\nすこしずつ なおして いけるのじゃが……\nてつだって くれんかのう？」');
  await say('(きのざいりょうは まものを たおすと ひろえる。\nたからばこや つりでも てにはいるよ)')}
 if(P.vil>=5){await say(`むらおさ「${CH.hero.name}の おかげで\nあけぼのむらは すっかり げんきに なった！\nほんとうに ありがとう」`);return}
 const v=VILL[P.vil+1];
 await say(`むらおさ「つぎは「${v.n}」を なおしたい。\n(${v.d})\n${v.g}ゴールドと きのざいりょう ${v.w}こ ひつようじゃ」\n(もちきん ${P.gold}G・きのざいりょう ${P.wood||0}こ)`);
 if(P.gold<v.g||(P.wood||0)<v.w){await say(`むらおさ「たまったら また きておくれ」\n(あと ${Math.max(0,v.g-P.gold)}G・ざいりょう ${Math.max(0,v.w-(P.wood||0))}こ)`);return}
 if(!await yes(`${v.n}を なおす？`))return;
 P.gold-=v.g;P.wood-=v.w;P.vil++;NPCR={};hideMsg();
 if(!BOT){fadeMid=()=>{for(let i=0;i<4;i++)setTimeout(()=>tone(300+i*80,.1,'square',.08),i*150)};await fade()}
 SE.big();flashW();await say(`トンテン カンテン……\n「${v.n}」が できあがった！`);
 if(P.vil===1)await say('(いどの まえで Aボタンを おすと\nみんな げんきに なれるよ)');
 if(P.vil===5){await say('むらの ひとたちが よろこんで あつまってきた！');await say('むらおさ「これは むらに つたわる たからじゃ。\nうけとって おくれ」');await giveThing({a:['h',5]});await getMedal(3)}
}
async function vilSpot(t){
 const n=+t;
 if(P.vil<n){await say(n===P.vil+1?'こわれて いる……\n(むらおさに はなすと なおせるよ)':'こわれて いる……');return}
 if(n===1){SE.heal();healAllFull();updStat();await say('いどの みずを のんだ。\nつめたくて おいしい！\n(みんな げんきに なった)');return}
 await say(['','','やどやの かんばんだ。','はたけで やさいが そだっている。','おみせの かんばんだ。','ほしみのとう。てっぺんが きらきら ひかっている。'][n]);
}
async function vilFarm(){
 if(P.farmDay===P.day){await say('のうふ「やどやに とまって\nあさに なったら また とれるよ」');return}
 P.farmDay=P.day;addItem('herb',3);addItem('anti',1);SE.buy();
 await say('のうふ「はたけで とれた やくそうだよ。\nもって いきな！」\n(やくそう 3こと どくけしそうを もらった)');
}
const vilShop=()=>buyList([{id:'seedS',p:1800},{id:'seedV',p:1800},{id:'seedL',p:1500},{id:'elix',p:1200},{id:'mpnut',p:200}],'むらの みせ「いらっしゃい！ むらで そだてた\nめずらしい たねも あるよ」');
async function vilTower(){
 await say(`ほしみの おじいさん「${CH.hero.name}よ、ほしが きれいじゃのう」`);
 if(P.towerDay!==P.day){P.towerDay=P.day;P.tix=(P.tix||0)+1;SE.buy();await say('ほしみの おじいさん「きょうの おまもりじゃ」\n(ふくびきけんを 1まい もらった)')}
 await say(goalText()+sideGoals());
}

/* ---- なかまの ひとこと ---- */
const TALK={
 gou:{any:['ゴウ「はらへったなあ。やどやの めし、うまいんだよな」','ゴウ「あぶなく なったら おれの うしろに かくれろ！」','ゴウ「ちからため して おもいっきり ぶつけるのが すきなんだ」','ゴウ「おのを かじやで ピカピカに しようぜ！」','ゴウ「ぶとうかって かっこいいよな……\nいちど なって みたいぜ」','ゴウ「いわを おすのは まかせとけ！」'],
  cave:'ゴウ「くらいな……。お、おれは こわくなんか ないぞ！」',end:'ゴウ「へへっ、おれたち さいきょうだな！」'},
 lili:{any:['リリ「てきの よわい ぞくせいを ねらうと\nダメージが 1.5ばい なんだよ」','リリ「うわさずきの おばさんの はなしは\nちゃんと きいておこうね。ボスの じゃくてんが わかるの」','リリ「おなか すいた……。ゴウ、おやつ ある？」','リリ「けんじゃに なりたいなあ！」','リリ「ピィって ほんとに かわいいよね〜！」','リリ「はいごうで うまれた こ、★が ついてて かわいい！」'],
  cave:'リリ「こうもり きらい〜！ はやく でよう！」',end:'リリ「ずかん、ぜんぶ うめちゃおうよ！」'},
 sora:{any:['ソラ「まもりのいのりで みんなの ダメージを へらせるよ」','ソラ「ちからのいのりは ボスに つかうと いいよ」','ソラ「あけぼのむら、はやく なおして あげたいね」','ソラ「メイスは かいふくを つよく してくれるんだ」','ソラ「つりって、まつのが たのしいんだよ」'],
  cave:'ソラ「つめたい ところは ちょっと にがて……」',end:'ソラ「あさひって こんなに あたたかかったんだね」'}
};
function talkLine(o){const t=TALK[o.id];if(!t)return'';if(P.f.clear&&RNG()<.4)return t.end;if(isDun(P.map)&&RNG()<.4)return t.cave;return pickOne(t.any)}
async function partyTalk(){
 if(P.party.length<2&&!P.pals.length){await say(`${CH.hero.name}は ひとりごとを いった。\n「がんばるぞ！」`);return}
 const hs=P.party.slice(1);
 if(hs.length){const o=pickOne(hs);await say(talkLine(o));if(heart(o.id)<3)await say(`(${CH[o.id].name}との きずな ${hearts(o.id)})`)}
 if(P.pals.length&&(!hs.length||RNG()<.5)){const p=pickOne(P.pals);await say(`${palName(p)}は うれしそうに ${artOf(p.id)==='poteri'?'ぽよん':'くるくる'}と まわった。`)}
 if(piyoSt()>=1&&RNG()<.5)await say(piyoSt()>=4?`ソラドリは ${CH.hero.name}の かたに あたまを すりよせた。「ピィ♪」`:`ピィは ${CH.hero.name}の あたまの うえで「ピィピィ！」と ないた。`)
}

/* ---- まえの ぼうけん ---- */
async function legacyGift(){
 if(P.legacy)return;
 let o=null,ver=0;
 for(const[k,v]of[['chiisana-yuusha4-v1',4],['chiisana-yuusha3-v1',3],['chiisana-yuusha2-v1',2]]){try{const x=JSON.parse(localStorage.getItem(k)||'null');if(x&&(x.boss||(x.f&&x.f.clear)||(x.pals&&x.pals.length))){o=x;ver=v;break}}catch(e){}}
 if(!o)return;
 P.legacy=1;
 const cand=[...(o.pals||[]),...(o.box||[])].map(q=>q&&{...q,id:q.id&&EN[q.id]&&EN[q.id].base?EN[q.id].base:q.id}).filter(q=>q&&EN[q.id]&&canJoin(q.id)).sort((a,b)=>(b.lv||0)-(a.lv||0));
 const id=cand.length?cand[0].id:'poteri';
 const p=makePal(id,3);
 SE.spell();await say(`……ふしぎな ひかりが ${CH.hero.name}を つつんだ。`);
 await say(`まえの ぼうけんの きおくが よみがえる！\n(「ちいさなゆうしゃ${['','','２','３','４'][ver]}」の きろくを みつけた)`);
 SE.join();if(P.pals.length<palSlots())P.pals.push(p);else P.box.push(p);
 P.gold+=100;P.tix=(P.tix||0)+3;P.medal=(P.medal||0)+1;
 await say(`まえの たびの なかま ${EN[id].n}が\nおいかけてきた！「また いっしょに いこう！」\n(おまけに 100ゴールドと ふくびきけん 3まい、\nちいさなメダル 1まい)`);
}

/* ---- オープニング ---- */
async function opening(){
 await say('むかし むかし……\nソレイユ たいりくでは ひると よるが\nなかよく かわりばんこに やってきていた。');
 await say('ところが ある ひ、よるのおう ノクスが\n「ひる」を ぬすみ、たいようの ひかりを\n5つの かけらに わけて ちらばらせて しまった。');
 await say('ひるは みじかく なり、ながい よるには\nつよい まものが あらわれる ように なった……');
 await say('……そして あさひのむら。\nちいさな ゆうしゃが めを さました。');
 hideMsg();
 const nm=await askName();P.name=nm;applyName();SE.join();
 preview={...H()};
 show(`${nm}の かみの いろは？`);
 const hk=await choose(HAIRN,{withMsg:true,cols:2,ctx:'hair',onSel:s=>{P.look.hair=s;preview={...H()}}});P.look.hair=hk;
 show(`${nm}の はちまきの いろは？`);
 const bk=await choose(BANDN,{withMsg:true,cols:2,ctx:'band',onSel:s=>{P.look.band=s;preview={...H()}}});P.look.band=bk;
 preview=null;hideMsg();
 await say(`ちいさな ゆうしゃ ${nm}の たびが はじまる！`);
 await say(`ちょうろう「${nm}よ。むらの ゴウが\nにしの モグラッパの あなへ つれさられた。\nたすけに いって くれんか」`);
 await say('(すすむ：じゅうじキー　しらべる・メニュー：Aボタン)');
}

/* ---- エンディング ---- */
let endT=0;
async function ending(){
 state='end';endT=0;bgm('end');hideMsg();
 P.f.clear=1;P.f.clearCnt=(P.f.clearCnt||0)+1;save();
 if(BOT){state='field';healAllFull();const e=townEntry('T1');setMap('T1',e.x,e.y+1,2);return}
 await wait(500);
 await say('ノクスは あさひの なかに きえていった……');
 await say('よるのしろが くずれ、たいようの ひかりが\nソレイユ たいりくに ふりそそぐ！');
 await say('ソラドリが うれしそうに そらを まわる。\nせかいに ほんとうの あさが やってきた。');
 hideMsg();
 await new Promise(r=>{const chk=()=>{if(endT>32||state!=='end')r();else setTimeout(chk,200)};chk()});
 await say(`ちょうろう「ちいさな ゆうしゃ ${CH.hero.name}よ、ありがとう。\nおまえは この むらの ほこりじゃ」`);
 await say('(クリア おめでとう！)\nうみの きたにしと みなみにしの はなれじまに\nあたらしい ちからが めざめた……');
 await say('(きろくした。つづきから あそべるよ)');
 hideMsg();healAllFull();state='field';const e=townEntry('T1');setMap('T1',e.x,e.y+1,2);save();
}
const ENDROLL=()=>['ちいさなゆうしゃ５','〜あけぼのむらと からくりやかた〜','',CH.hero.name,'ゴウ','リリ','ソラ','ソラドリ','','なかまの モンスターたち','','あけぼのむらの みんな','たびで であった ひとびと','','そして','あそんで くれた きみ','','おしまい'];
function drawEnd(T,dt){
 endT+=dt;
 const g=c.createLinearGradient(0,0,0,VW);g.addColorStop(0,'#0c1340');g.addColorStop(.6,'#3a4fa8');g.addColorStop(1,'#ffb36b');c.fillStyle=g;c.fillRect(0,0,VW,VW);
 for(let i=0;i<50;i++){c.fillStyle=`rgba(255,255,255,${.4+.4*Math.sin(T*2+i)})`;c.fillRect(hash(i,5)*VW,hash(5,i)*200,2,2)}
 for(let i=0;i<4;i++){const k=(endT*.25+i*.27)%1;c.fillStyle='#fff6a0';ell(VW-k*VW*1.3,k*160,2,2);c.fill();c.strokeStyle='rgba(255,240,160,.5)';c.lineWidth=2;c.beginPath();c.moveTo(VW-k*VW*1.3,k*160);c.lineTo(VW-k*VW*1.3+30,k*160-20);c.stroke()}
 c.fillStyle='#3e7a3a';c.fillRect(0,292,VW,60);
 const ms=members();if(piyoSt()>=4){c.save();c.translate(VW/2+Math.sin(endT*.8)*120,120+Math.sin(endT*1.7)*14);c.scale(.9,.9);drawPiyo(4,T,1);c.restore()}
 ms.forEach((m,i)=>{c.save();c.translate(70+i*52,300);if(m.human)drawPerson(m.o,{dir:1,T,moving:true});else{c.translate(0,-12);c.scale(.22,.22);drawMon(m.o.id,T)}c.restore()});
 c.textAlign='center';c.font='800 15px "Hiragino Maru Gothic ProN",sans-serif';
 ENDROLL().forEach((l,i)=>{const y=VW-endT*22+i*30;if(y<-20||y>280)return;c.fillStyle='rgba(0,0,0,.5)';c.fillText(l,VW/2+1,y+1);c.fillStyle='#fff';c.fillText(l,VW/2,y)});
}

/* ---- ずかんの せつめい ---- */
const ZD={
 poteri:'まるくて やわらかい。\nさわると ぽよんと はねる。',chupi:'ちいさな とり。\nひかる ものが だいすき。',mogu:'じめんを ほって くらす。\nめが あまり みえない。',
 moku:'くもの こども。\nなくと あめが ふる。',kinoko:'あたまの かさから\nこなを まく。',hebi:'ながい からだで\nくるくる まきつく。',
 koumori:'くらい どうくつに すむ。\nおとで まわりを みる。',iwa:'じっと していると\nただの いわに みえる。',dkino:'どくの こなを まく\nこわい きのこ。',
 homu:'ちいさな ほのおの せい。\nみずが にがて。',ookami:'もりを むれで かける。\nはなが きく。',kanicchi:'かわべの カニ。\nはさみが じまん。',
 mhebi:'もりの にょろん。\nきばに どくが ある。',koguma:'こぐまだけど ちからもち。\nはちみつが すき。',habatan:'つばさで かぜを おこす。',
 mayoi:'まよいのもりの きのこ。\nたびびとを まよわせる。',fuwarin:'ふわふわ うかぶ おばけ。\nひかりが にがて。',komajo:'まほうの みならい。\nひばなが とくい。',
 numakura:'ぬまの くらげ。\nしょくしゅが しびれる。',dhebi:'どくの つよい にょろん。',numagyo:'ぬまに すむ さかな。\nどろの なかでも へいき。',norogame:'とても のんびり。\nこうらが かたい。',
 yukidarun:'あるく ゆきだるま。\nほのおで とける。',penpen:'こおりの うえを\nすいすい すべる。',yookami:'ゆきやまの おおかみ。\nけが まっしろ。',kooriko:'こおりの いきを はく ねこ。',
 penking:'ぺんぺんの たいちょう。\nおうかんが じまん。',yukioni:'ゆきやまの おに。\nちからが つよい。',sorakuji:'そらを およぐ くじら。',tsurara:'からだが つららで できた\nこうもり。',
 kooriiwa:'こおりで できた いわ。\nとても かたい。',yurei:'こおりの どうくつの ゆうれい。\nふぶきを よぶ。',sabocchi:'さばくの サボテン。\nトゲを とばす。',sasorin:'さばくの さそり。\nどくばりに ちゅうい。',
 sunahebi:'すなの なかを およぐ。',sunamogu:'すなを ほる もぐら。',asasori:'あかい さそり。\nどくが とても つよい。',tsuchigo:'つちで できた ゴーレム。\nこおりで ひびわれる。',
 sunamajo:'すなあらしを よぶ まじょ。',munya:'つきの ひかりが すきな ねこ。',yoroimaru:'からっぽの よろい。\nだれかが うごかしている。',iseki:'いせきに すむ ゆうれい。\nのろいの こえを だす。',
 hinoko:'ひのやまの きつね。\nほのおを はく。',chibidora:'こどもの ドラゴン。\nもう ほのおが はける。',yougan:'ようがんの なかで ねむる かめ。',raigaru:'かみなりを まとう けもの。',
 dora:'ほんものの ドラゴン。\nはげしい ほのおを はく。',magmaiwa:'マグマで できた いわ。\nこおりに よわい。',hinotori:'ほのおの はねを もつ とり。',honoki:'ほのおの よろいの きし。',
 umikura:'うみの くらげ。\nなみに ゆられて くる。',shachimaru:'うみの ギャング。\nとても はやい。',kujira:'おおきな くじら。\nしおふきで なかまを いやす。',takocchi:'すみを はく たこ。',
 kageokami:'かげで できた おおかみ。\nひかりに よわい。',kageyu:'やみの いきを ふく ゆうれい。',kurokishi:'くろい よろいの きし。',yamimajo:'やみの まほうを つかう。\nいかずちが こわい。',
 kageboushi:'ひとの かげに すむ。',kagekishi:'ノクスの けらい。\nけんの うでは ばつぐん。',yorunya:'よぞらを かける ねこ。\nつきの ひかりを はなつ。',madoushi:'ほのおのうずを となえる\nまほうつかい。',
 hoshikuzu:'ほしの かけらの まもの。\nほしを ふらせる。',soradora:'そらを とぶ ドラゴン。\nつめたい いきを はく。',yamikage:'ノクスの ちからで うまれた\nこい かげ。',hoshiwashi:'ほしの ひかりを まとう わし。',
 haguruma:'はぐるまで できた いわ。\nカタカタ まわって ころがる。',karayoroi:'からくりで うごく よろい。\nかみなりで くるう。',
 potedora:'ぽてりと ドラゴンの こ。\nはいごうでしか うまれない。',mokoking:'もこもこの おうさま。\nはいごうでしか うまれない。',
 tenshinya:'てんしの はねを もつ ねこ。\nはいごうでしか うまれない。',kingkani:'こうらの かたい カニの おう。\nはいごうでしか うまれない。',
 kirapo:'ぎんいろに ひかる ぽてり。\nかたくて すぐ にげる。たおすと けいけんち たくさん！',
 hoshipo:'ほしの ちからを もった ぽてり。\nすぐ にげる。たおすと けいけんち たくさん！',
 nijipo:'にじいろに かがやく ぽてり。\nとても かたい。たおせば レベルが ぐんと あがる！',
 kobanmogu:'こばんを かかえた もぐら。\nたおすと ゴールドが たくさん！',
 kinnya:'きんいろの けなみの ねこ。\nたおすと ゴールドが たくさん！ にげあしも はやい。',
 ougondora:'おうごんの うろこの ドラゴン。\nたおすと ゴールドが ざくざく！',
 dorimogu:'あなの おやぶん。\nくいしんぼうで ひかる ものが すき。',ganirasu:'はしを ふさいだ おおガニ。\nはさみの いちげきが おもい。',gasutoru:'ささやきのもりの おおきのこ。\nねむくなる ほうしを まく。',
 karakuri:'からくりやかたの あるじ。\nはぐるまの パンチが こわい。',
 yukidon:'とうげの ぬし。\nふぶきを はく。',frostia:'こおりの どうくつの ペンギンの おう。\nあおの かけらを こおらせた。',goremoon:'すなの いせきを まもる\nきょだいな ゴーレム。',
 sasorudo:'さばくの おおさそり。\nどくばりが おそろしい。',magmadon:'かざんの ぬしの ドラゴン。\nうろこが まっかに もえる。',daioudako:'うみの ぬし。\n8ほんの あしで あばれる。',
 kagenaito:'たいようのつるぎを まもる つきの きし。\nはんげき してくる。',meiga:'ノクスの みぎうでの まじょ。\nだれでも ねむらせて しまう。',guramu:'よるのおう。\n「ひる」を ぬすんだ よるのしろの あるじ。',
 guramu2:'ノクスの ほんとうの すがた。',mamoribito:'たいようの よろいを まもる ひかりの せいれい。',stelladora:'にじの すみかに ねむる\nでんせつの りゅう。',
 yorufuku:'つきの ほこらに すみついた おおふくろう。\nねむりの はねを ちらす。',hoshikurai:'ほしを たべて しまう かげの まもの。\nつきのとうの てっぺんに いた。',
 tsukipo:'よるにだけ でる ぽてり。\nつきの ひかりで ほんのり ひかる。',yofuku:'よるの もりの ふくろう。\nくびが くるっと まわる。',yamikou:'よるに とびまわる こうもり。\nくらやみが だいすき。',
 hotaru:'ひかる くも。\nよるに ふわふわ ただよう。',yukifuku:'ゆきの ように しろい ふくろう。\nほのおが にがて。',tsukinya:'つきの ひかりを あびて\nつよく なる ねこ。',
 sunafuku:'さばくの よるを とぶ ふくろう。',hoshisaso:'ほしの ように ひかる さそり。\nどくばりに ちゅうい。',hifuku:'ほのおの はねの ふくろう。\nこおりが にがて。',
 yorudora:'よぞらを とぶ ドラゴン。\nひかりに よわい。',tsukikuji:'よるの うみを およぐ くじら。\nつきを せなかに のせている。',kagefuku:'かげで できた ふくろう。\nひかりに よわい。',
 garapon:'ふくびきの おおあたりで でてきた\nにじいろの ぽてり。とても めずらしい。'
};

/* ==== 60_main.js ==== */
const DEMO=[{id:'gou',w:4,a:4,h:2,s:2,job:'butou'},{id:'hero',w:9,a:7,h:3,s:3,up:{9:3}},{id:'lili',w:3,a:3},{id:'sora',w:3,a:2,h:0,s:1}];
function drawTitle(T){
 let g=c.createLinearGradient(0,0,0,VW);g.addColorStop(0,'#2a1d52');g.addColorStop(.5,'#e0705a');g.addColorStop(1,'#ffd48a');c.fillStyle=g;c.fillRect(0,0,VW,VW);
 for(let i=0;i<30;i++){c.fillStyle=`rgba(255,255,255,${.3+.35*Math.sin(T*2+i*1.7)})`;c.fillRect(hash(i,7)*VW,hash(7,i)*110,2,2)}
 c.save();c.translate(VW/2,250);const sg=c.createRadialGradient(0,0,10,0,0,120);sg.addColorStop(0,'rgba(255,240,180,.95)');sg.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=sg;c.fillRect(-140,-140,280,140);c.restore();
 c.save();c.translate(46,150);c.rotate(T*.6);c.fillStyle='rgba(120,70,40,.55)';for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillRect(-5,-30,10,12)}ell(0,0,22,22);c.fill();c.restore();
 c.fillStyle='#3a4a2a';poly([[0,250],[60,214],[120,240],[190,200],[260,236],[352,210],[352,260],[0,260]]);c.fill();
 c.fillStyle='#5fae4e';c.fillRect(0,252,VW,110);
 c.textAlign='center';c.lineJoin='round';
 c.font='900 34px "Hiragino Maru Gothic ProN",sans-serif';c.lineWidth=8;c.strokeStyle=OL;c.strokeText('ちいさなゆうしゃ５',VW/2,60);
 const tg=c.createLinearGradient(0,34,0,64);tg.addColorStop(0,'#fff9d8');tg.addColorStop(1,'#ffb83a');c.fillStyle=tg;c.fillText('ちいさなゆうしゃ５',VW/2,60);
 c.font='800 15px "Hiragino Maru Gothic ProN",sans-serif';c.lineWidth=5;c.strokeText('〜 あけぼのむらと からくりやかた 〜',VW/2,88);c.fillStyle='#fff';c.fillText('〜 あけぼのむらと からくりやかた 〜',VW/2,88);
 {const bx=VW/2+(T*40%520)-260,by=118+Math.sin(T*2)*8;c.save();c.translate(bx,by);c.scale(.32,.32);drawPiyo(4,T,true);c.restore()}
 DEMO.forEach((o,i)=>{c.save();c.translate(VW/2+(i-1.5)*74,222+(i===1?6:0));c.scale(2,2);drawPerson(o,{dir:2,T:T+i});c.restore()});
 ['potedora','tenshinya','mokoking'].forEach((id,i)=>{c.save();c.translate(64+i*112,306+Math.sin(T*3+i)*4);c.scale(.26,.26);drawMon(id,T+i);c.restore()});
}
async function titleMenu(){
 hideMsg();statEl.style.display='none';
 const sv=load();
 const opts=sv?['つづきから','はじめから']:['はじめから'];
 const i=await choose(opts,{ctx:'title'});
 if(sv&&i===0){newP();P=Object.assign(P,sv);fixP();resetTrail();state='field';busy=true;bgm(mapBgm());showArea(mapName(P.map));await legacyGift();hideMsg();busy=false;return}
 if(sv){show('いまの きろくは きえてしまいます。\nほんとうに はじめから？');const k=await choose(['はい','いいえ'],{withMsg:true,ctx:'reset'});hideMsg();if(k!==0)return titleMenu()}
 newP();applyName();state='field';busy=true;bgm('field');
 await opening();
 await legacyGift();
 hideMsg();save();busy=false;showArea(mapName(P.map));
}

const humanInfo=o=>`${CH[o.id].name}（${JOBS[o.job].n} Lv${jlvOf(o)}）Lv ${o.lv}　つぎまで ${o.lv>=LVMAX?'-':NEED[o.lv+1]-o.exp}\nHP ${o.hp}/${o.mhp}`+(o.mmp?`　MP ${o.mp}/${o.mmp}`:'')+(BOND_TALK[o.id]?`　${hearts(o.id)}`:'')+`\nこうげき ${atkOf({human:1,o})}　しゅび ${defOf({human:1,o})}　すばやさ ${agiOf(o)}\n${wName(o)} ／ ${ARMORS[o.a].n}`+(o.h?` ／ ${HELMS[o.h].n}`:'')+(o.s?` ／ ${SHIELDS[o.s].n}`:'')+(o.tech.length?`\nとくぎ：${o.tech.join('・')}`:'');
async function equipMenu(){
 const o=await pickHuman('だれの ぶきを もちかえる？');if(!o)return;
 const nm=CH[o.id].name,own=[...o.own].sort((a,b)=>a-b);
 preview={...o};statEl.style.display='none';
 show(`${nm}の ぶきを えらんでね\n(ぼうぐは かうと すぐ そうびするよ)`);
 const k=await choose([...own.map(j=>({t:wName(o,j)+(o.w===j?' (そうび)':''),s:'こうげき'+(o.str+wAtk(o,j))})),'もどる'],{cols:2,withMsg:true,small:true,ctx:'equip',onSel:s=>{preview={...o,w:s<own.length?own[s]:o.w}}});
 if(k<own.length&&o.w!==own[k]){o.w=own[k];preview={...o};SE.equip();await say(`${nm}は ${wName(o)}を そうびした！`)}
 preview=null;
}
async function chooseTown(){
 const ts=Object.keys(TOWNMAP).filter(t=>P.vis[t]);
 if(!ts.length){await say('まだ いった まちが ない。');return null}
 const k=await choose([...ts.map(t=>TOWNMAP[t].n),'もどる'],{cols:2,small:ts.length>6,ctx:'warp'});
 return k<ts.length?ts[k]:null;
}
async function fieldCast(){
 const cs=members().filter(m=>m.human&&m.o.hp>0&&SP[m.o.id].some(s=>m.o.lv>=s.lv&&isFieldSp(s)));
 if(!cs.length){await say('まだ ここで つかえる じゅもんを\nおぼえていない。');return}
 let cm=cs[0];
 if(cs.length>1){const k=await choose([...cs.map(m=>({t:m.name,s:`MP ${m.o.mp}`})),'もどる'],{ctx:'caster'});if(k>=cs.length)return;cm=cs[k]}
 const o=cm.o,hs=SP[o.id].filter(s=>o.lv>=s.lv&&isFieldSp(s));
 const k=await choose([...hs.map(s=>({t:s.n,s:'MP'+s.mp,off:o.mp<s.mp})),'もどる'],{cols:hs.length>4?2:1,small:hs.length>6,ctx:'fspell'});
 if(k>=hs.length)return;
 const s=hs[k];
 if(o.mp<s.mp){await say('MPが たりない！');return}
 if(s.k==='exit'){
  if(!isDun(P.map)){await say('ここでは つかえない。\n(ダンジョンから そとへ でる じゅもん)');return}
  o.mp-=s.mp;SE.warp();await say(`${cm.name}は ${s.n}を となえた！`);
  const w=WF[DUNDOOR[dunOf(P.map)]];
  await goMap('world',w.x,w.y+1,2);return}
 if(s.k==='warp'){
  if(isDun(P.map)){await say('ダンジョンの なかでは つかえない。');return}
  const t=await chooseTown();if(!t)return;
  o.mp-=s.mp;await say(`${cm.name}は ${s.n}を となえた！`);await warpTo(t);return}
 if(s.k==='repel'){o.mp-=s.mp;SE.spell();P.repel=90;await say(`${cm.name}は ${s.n}を となえた！\n(しばらく よわい まものが でなくなる)`);return}
 if(s.k==='healall'||s.k==='fullall'){o.mp-=s.mp;SE.heal();await say(`${cm.name}は ${s.n}を となえた！`);alive().forEach(q=>healOn(q,s.k==='fullall'?q.o.mhp:healAmt(s,q,o)));updStat();await say('みんなの HPが かいふくした！');return}
 if(s.k==='reviveall'){o.mp-=s.mp;SE.lv();await say(`${cm.name}は ${s.n}を となえた！`);members().forEach(q=>{q.o.hp=q.o.mhp;q.o.st={}});updStat();await say('みんな すっかり げんきに なった！');return}
 if(s.k==='revive'){const downs=members().filter(q=>q.o.hp<=0);if(!downs.length){await say('ちからつきた なかまは いないよ。');return}
  const j=await choose([...downs.map(q=>q.name),'もどる'],{ctx:'revive'});if(j>=downs.length)return;
  o.mp-=s.mp;SE.lv();await say(`${cm.name}は ${s.n}を となえた！`);downs[j].o.hp=Math.ceil(downs[j].o.mhp/2);updStat();await say(`${downs[j].name}が いきかえった！`);return}
 const t=await pickAlly();if(!t)return;
 o.mp-=s.mp;await say(`${cm.name}は ${s.n}を となえた！`);
 if(s.k==='cure'){SE.heal();t.o.st={};updStat();await say(`${t.name}の どくが きえた！`);return}
 SE.heal();const h=healOn(t,s.k==='full'?t.o.mhp:healAmt(s,t,o));updStat();await say(`${t.name}の HPが ${h} かいふくした！`);
}
async function fieldItem(){
 const ks=Object.keys(ITEMS).filter(k=>itemN(k)>0);
 const keys=Object.keys(KEYS).filter(k=>P.keys[k]);
 const opts=[...ks.map(k=>({t:ITEMS[k].n,s:'×'+itemN(k)}))];
 opts.push({t:'だいじな もの',s:''});
 opts.push('もどる');
 const k=await choose(opts,{cols:2,small:opts.length>8,ctx:'fitem'});
 if(k>=opts.length-1)return;
 if(k===ks.length){await say((keys.map(k=>KEYS[k]).join('、')||'')+`\nちいさなメダル ×${P.medal||0}　きのざいりょう ×${P.wood||0}`+(P.ore?`　ぎんのかけら ×${P.ore}`:'')+`\n(ひかりの かけら ${shardN()}／5　ふくびきけん ${P.tix||0}まい)`);return}
 const id=ks[k],it=ITEMS[id];
 show(`${it.n}：${it.d}`);
 if(await choose(['つかう','やめる'],{withMsg:true,ctx:'use'})!==0)return;
 if(it.k==='warp'){if(isDun(P.map)){await say('ダンジョンの なかでは つかえない。');return}const t=await chooseTown();if(!t)return;useItem(id);await say(`${it.n}を そらに なげた！`);await warpTo(t);return}
 if(it.k==='repel'){useItem(id);P.repel=90;SE.spell();await say(`${it.n}を ならした！\n(しばらく よわい まものが でなくなる)`);return}
 if(it.k==='seed'){const o=await pickHuman('だれに つかう？');if(!o)return;useItem(id);SE.lv();
  if(it.st==='hp'){const n=rnd(6,9);o.mhp+=n;o.hp+=n;await say(`${CH[o.id].name}の さいだいHPが ${n} あがった！`)}
  else{const n=rnd(2,3);o[it.st]+=n;await say(`${CH[o.id].name}の ${it.st==='str'?'ちから':'まもり'}が ${n} あがった！`)}
  updStat();return}
 const t=await pickAlly();if(!t)return;
 if(it.k==='mp'&&!t.human){await say('モンスターには きかないよ。');return}
 useItem(id);await say(`${it.n}を つかった！`);await applyItem(id,t);
}
async function settings(){
 while(true){
  const sp=['ゆっくり','ふつう','はやい'][OPT.spd];
  const k=await choose([{t:'メッセージ',s:sp},{t:'おんがく',s:OPT.bgm?'オン':'オフ'},{t:'こうかおん',s:OPT.se?'オン':'オフ'},'もどる'],{ctx:'opt'});
  if(k===0)OPT.spd=(OPT.spd+1)%3;else if(k===1){OPT.bgm=!OPT.bgm;bgmVol();if(OPT.bgm)bgm(mapBgm())}else if(k===2)OPT.se=!OPT.se;else break;
  saveOpt();
 }
}
let zk=null;
async function zukan(){
 statEl.style.display='none';hideMsg();zk={i:0};
 while(true){
  const k=await choose(['◀ まえ','つぎ ▶','とじる'],{cols:3,ctx:'zukan'});
  if(k===0)zk.i=(zk.i+ZUKAN.length-1)%ZUKAN.length;else if(k===1)zk.i=(zk.i+1)%ZUKAN.length;else break;
 }
 zk=null;
}
function drawZukan(T){
 if(!zk)return;
 const id=ZUKAN[zk.i],seen=P.seen[id],n=ZUKAN.filter(x=>P.seen[x]).length,e=EN[id];
 let g=c.createLinearGradient(0,0,0,VW);g.addColorStop(0,'#2a2350');g.addColorStop(1,'#14102a');c.fillStyle=g;c.fillRect(0,0,VW,VW);
 rr(14,40,VW-28,250,14);c.fillStyle='#fff8e8';c.fill();c.lineWidth=4;c.strokeStyle=e.r==='B'?'#ff8a8a':e.mix?'#7ad0ff':'#ffcf3a';c.stroke();
 c.textAlign='center';c.fillStyle='#fff';c.font='900 18px "Hiragino Maru Gothic ProN",sans-serif';c.fillText(`モンスターずかん　${n}／${ZUKAN.length}`,VW/2,28);
 c.fillStyle='#8c7754';c.font='800 12px "Hiragino Maru Gothic ProN",sans-serif';c.textAlign='left';c.fillText(`No.${String(zk.i+1).padStart(3,'0')}`+(e.r==='B'?'  ボス':'rk'.includes(e.r)?'  めずらしい':e.mix?'  はいごう':''),28,62);
 if(seen){c.save();c.translate(VW/2,128+Math.sin(T*3)*3);const sc=Math.min(.6,.6/(e.sc||1));c.scale(sc,sc);drawMon(id,T);c.restore()}
 else{ell(VW/2,124,44,44);c.fillStyle='#d9cfb4';c.fill();c.fillStyle='#fff8e8';c.font='900 54px sans-serif';c.textAlign='center';c.fillText('？',VW/2,143)}
 c.textAlign='center';c.fillStyle=OL;c.font='900 20px "Hiragino Maru Gothic ProN",sans-serif';c.fillText(seen?e.n:'？？？',VW/2,206);
 c.font='700 13px "Hiragino Maru Gothic ProN",sans-serif';c.fillStyle='#5a4a6a';
 (seen?(ZD[id]||(EN[id].evo?`${EN[EN[id].base].n}が しんかした すがた。\nつよさが ぐんと あがっている。`:'')):e.mix?'はいごうで うまれる らしい。\nどんな くみあわせ かな？':'まだ であって いない。\nどこに いるのかな？').split('\n').forEach((l,i)=>c.fillText(l,VW/2,230+i*19));
 if(seen){c.fillStyle='#b07a1a';c.font='800 12px "Hiragino Maru Gothic ProN",sans-serif';c.fillText(`たおした かず：${P.beat[id]||0}`+(e.weak?`　にがて：${ELN[e.weak]}`:''),VW/2,278)}
}
function drawPreview(T){
 if(!preview)return;
 c.save();
 rr(VW/2-86,6,172,110,14);c.fillStyle='rgba(16,12,36,.9)';c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();
 const g=c.createRadialGradient(VW/2,70,4,VW/2,70,70);g.addColorStop(0,'rgba(255,240,180,.35)');g.addColorStop(1,'rgba(255,240,180,0)');c.fillStyle=g;c.fillRect(VW/2-84,8,168,106);
 c.translate(VW/2-6,104);c.scale(2.3,2.3);drawPerson(preview,{dir:2,T});
 c.restore();
}
function fieldMenu(){
 if(busy||state!=='field'||mv)return;
 busy=true;held=-1;(async()=>{
  while(true){
   statEl.style.display='grid';updStat();
   const L=['つよさ','じゅもん','どうぐ','そうび','はなす','ずかん','もくひょう'];
   if(P.map==='world'&&piyoSt()>=4&&!P.fly)L.push('ソラドリ');
   if(P.keys.sand&&!isDun(P.map))L.push('すなどけい');
   L.push('せってい','とじる');
   const sel=L[await choose(L,{cols:3,ctx:'fmenu'})];
   if(sel==='ソラドリ'){statEl.style.display='none';await flyUp();break}
   if(sel==='すなどけい'){statEl.style.display='none';SE.spell();if(!BOT){fadeMid=()=>setClock(isNight()?0:DAYLEN);await fade()}else setClock(isNight()?0:DAYLEN);bgm(mapBgm());await say(isNight()?'すなどけいを ひっくりかえした。\nあたりが よるに なった！':'すなどけいを ひっくりかえした。\nあさが きた！');continue}
   if(sel==='つよさ'){
    const ms=members();let who=ms[0];
    if(ms.length>1){const k=await choose([...ms.map(m=>({t:m.name,s:'Lv'+m.o.lv})),'もどる'],{cols:2,ctx:'stat'});if(k>=ms.length)continue;who=ms[k]}
    statEl.style.display='none';await say(who.human?humanInfo(who.o):palInfo(who.o));
   }
   else if(sel==='じゅもん')await fieldCast();
   else if(sel==='どうぐ')await fieldItem();
   else if(sel==='そうび')await equipMenu();
   else if(sel==='はなす')await partyTalk();
   else if(sel==='ずかん')await zukan();
   else if(sel==='もくひょう'){statEl.style.display='none';await say(goalText());await say(sideGoals().trim()||'よりみちは ないよ。')}
   else if(sel==='せってい')await settings();
   else break;
  }
  hideMsg();save();busy=false;held=-1;
 })();
}

/* ---------- ループ ---------- */
let last=performance.now(),statKey='';
function loop(now){
 const dt=Math.max(0,Math.min(.05,(now-last)/1000));
 last=now;const T=now/1000;
 c.setTransform(cv.width/VW,0,0,cv.height/VW,0,0);
 try{
  if(state==='title')drawTitle(T);
  else if(state==='field'){
   if(mv){mv.t+=dt/(mv.slide?.09:P.fly?.08:P.onShip?.13:.16);if(mv.t>=1){P.x=mv.tx;P.y=mv.ty;const f=mv.from;trail=[f,...trail].slice(0,6);mv=null;onArrive(f)}}
   if(!mv&&!busy&&held>=0)tryStep(held);
   if(TOWNMAP[P.map])moveNpcs(dt);
   drawField(T,dt);
   if(!busy&&!mv&&!menuRes){const k=[P.party[0].hp,P.party[0].mp,P.party[0].lv,P.gold,P.party[0].st.psn,isNight()].join();if(k!==statKey||statEl.style.display!=='grid'){statKey=k;updStat();statEl.style.display='grid'}}
   else if(!busy&&mv)statEl.style.display='none';
  }
  else if(state==='battle')drawBattle(T,dt);
  else if(state==='end')drawEnd(T,dt);
  drawMini(T,dt);drawZukan(T);drawPreview(T);drawGachaFx(T,dt);
 }catch(err){console.error(err)}
 requestAnimationFrame(loop);
}

/* ---------- 入力 ---------- */
const joy=$('#joy');let joyId=null,lastMenuDir=-1,scrId=null;
function vecDir(x,y,dead){if(Math.hypot(x,y)<dead)return -1;return Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0)}
function setDir(d){joy.dataset.d=d;
 if(menuRes){held=-1;if(d>=0&&d!==lastMenuDir)menuMove(d);lastMenuDir=d;return}
 held=holdLock?-1:d}
function joyDir(e){const r=joy.getBoundingClientRect();return vecDir(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width*.1)}
joy.addEventListener('pointerdown',e=>{e.preventDefault();ac();try{joy.setPointerCapture(e.pointerId)}catch(_){}joyId=e.pointerId;holdLock=false;lastMenuDir=-1;setDir(joyDir(e))});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)setDir(joyDir(e))});
const joyUp=e=>{if(e.pointerId!==joyId)return;joyId=null;joy.dataset.d=-1;held=-1;lastMenuDir=-1};
joy.addEventListener('pointerup',joyUp);joy.addEventListener('pointercancel',joyUp);
function pressA(){ac();if(miniHit){miniHit();return}if(state==='end'){advance();return}if(menuRes){pick(menuSel);return}if(tapRes){advance();return}if(state==='field'&&!busy)interact()}
function pressB(){ac();
 if(state==='battle'&&B&&B.autoOn){B.autoOn=false;showArea('つぎの ターンで めいれい できるよ');return}
 if(menuRes){const n=menuItems.length,l=menuItems[n-1],lt=typeof l==='string'?l:l.t;if(['もどる','とじる','やめる','いいえ','やめておく','しない'].includes(lt)){pick(n-1);return}return}
 if(tapRes){advance();return}
 if(state==='field')fieldMenu()}
for(const[id,f]of[['#bA',pressA],['#bB',pressB]]){const el=$(id);
 el.addEventListener('pointerdown',e=>{e.preventDefault();el.classList.add('on');f()});
 const up=()=>el.classList.remove('on');el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up)}
const scr=$('#screen');
function scrDir(e){const r=scr.getBoundingClientRect();return vecDir(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width*.06)}
scr.addEventListener('pointerdown',e=>{ac();if(e.target.closest('#menu'))return;
 if(miniHit){miniHit();return}
 if(state==='field'&&!busy&&!menuRes&&!tapRes){const d=scrDir(e);if(d<0){interact();return}try{scr.setPointerCapture(e.pointerId)}catch(_){}scrId=e.pointerId;holdLock=false;held=d;return}
 advance()});
scr.addEventListener('pointermove',e=>{if(e.pointerId===scrId&&!holdLock)held=scrDir(e)});
const scrUp=e=>{if(e.pointerId!==scrId)return;scrId=null;held=-1};
scr.addEventListener('pointerup',scrUp);scr.addEventListener('pointercancel',scrUp);
const KM={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,w:0,d:1,s:2,a:3};
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if(e.key in KM){e.preventDefault();if(menuRes){if(!e.repeat)menuMove(KM[e.key])}else{holdLock=false;held=KM[e.key]}}else if(!e.repeat&&(e.key==='z'||e.key==='Enter'||e.key===' ')){e.preventDefault();pressA()}else if(!e.repeat&&(e.key==='x'||e.key==='Escape'))pressB()});
addEventListener('keyup',e=>{if(KM[e.key]===held)held=-1});
document.addEventListener('gesturestart',e=>e.preventDefault());

{const o=loadOpt();if(o)Object.assign(OPT,o)}
resize();requestAnimationFrame(loop);
titleMenu();
window.__app={state:()=>state,night:()=>isNight(),P:()=>P,busy:()=>busy,menu:()=>menuItems.map(o=>typeof o==='string'?o:o.t),menuOpen:()=>!!menuRes,goal:()=>goalText(),stage:()=>stageNo()};
