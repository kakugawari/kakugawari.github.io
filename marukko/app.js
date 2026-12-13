{
const $=s=>document.querySelector(s);
const app=$('#app'),cv=$('#field'),cx=cv.getContext('2d'),mini=$('#mini'),mx=mini.getContext('2d');
let DPR=Math.min(2,window.devicePixelRatio||1);
const OUT='#3b2618';

/* ===== なかま・てき・ステージ ===== */
const UNITS=[
 {id:'maru',name:'まるっこ',desc:'すぐ出せる きほんの なかま',cost:60,cd:2,hp:120,atk:12,range:30,rate:1.1,spd:42,kb:3,area:false,size:34,col:'#ffd166',unlock:0},
 {id:'kabe',name:'かべっこ',desc:'かたい たてで まえを まもる',cost:120,cd:5,hp:560,atk:4,range:28,rate:1.5,spd:30,kb:2,area:false,size:38,col:'#8ecae6',unlock:0},
 {id:'yari',name:'やりっこ',desc:'長い やりで まとめて つく',cost:180,cd:6,hp:190,atk:28,range:78,rate:1.6,spd:38,kb:3,area:true,size:34,col:'#f4a261',unlock:1},
 {id:'haya',name:'はやっこ',desc:'つばさで びゅんと はしる',cost:240,cd:7,hp:170,atk:24,range:32,rate:.75,spd:100,kb:3,area:false,size:32,col:'#9be3a8',unlock:2},
 {id:'ono',name:'おのっこ',desc:'大きな おので なぎはらう',cost:360,cd:10,hp:340,atk:66,range:46,rate:2.2,spd:32,kb:3,area:true,size:40,col:'#ff8f6b',unlock:3},
 {id:'yumi',name:'ゆみっこ',desc:'とおくから 矢を ふらせる',cost:480,cd:14,hp:150,atk:72,range:230,rate:3,spd:34,kb:2,area:true,size:34,col:'#cdb4db',unlock:4,proj:'arrow'},
 {id:'deka',name:'でかまるっこ',desc:'でっかい ハンマーで ドーン！',cost:1100,cd:35,hp:2400,atk:190,range:66,rate:3.2,spd:24,kb:2,area:true,size:76,col:'#ffb4a2',unlock:6,at:.75},
 {id:'chibi',name:'ちびっこ',desc:'やすくて すぐ出る ちいさな かべ',cost:45,cd:2.2,hp:95,atk:5,range:26,rate:1.2,spd:48,kb:2,area:false,size:26,col:'#ffd6e0',unlock:0},
 // ガチャの なかま
 {id:'mahou',name:'まほっこ',desc:'まほうの たまで てきを こおらせる',cost:420,cd:12,hp:280,atk:34,range:150,rate:2.2,spd:34,kb:3,area:false,size:34,col:'#b8e0ff',rar:'R',gacha:1,proj:'magic',freeze:{tr:['aka','kuro'],ch:.5,t:2.6}},
 {id:'fuwa',name:'ふわっこ',desc:'空の てきが だいすき。ふわふわ じょうぶ',cost:300,cd:8,hp:650,atk:36,range:34,rate:1.3,spd:40,kb:3,area:false,size:38,col:'#e8f4ff',rar:'R',gacha:1,strong:['tobu']},
 {id:'roke',name:'ロケっこ',desc:'ロケットパンチで くろい てきを ふっとばす',cost:360,cd:9,hp:300,atk:40,range:44,rate:1.5,spd:56,kb:3,area:false,size:34,col:'#ffadad',rar:'R',gacha:1,kbch:{tr:['kuro'],ch:.6}},
 {id:'hoshi',name:'ほしっこ',desc:'ほしの ちからで クリティカル！てつも こわす',cost:600,cd:14,hp:420,atk:60,range:40,rate:1.4,spd:44,kb:3,area:false,size:36,col:'#fff1a8',rar:'SR',gacha:1,crit:.3},
 {id:'ryu',name:'りゅうっこ',desc:'とおくまで 火を ふく。あかい てきに つよい',cost:1500,cd:30,hp:1400,atk:150,range:210,rate:3,spd:26,kb:2,area:true,size:62,col:'#7bd389',rar:'SR',gacha:1,strong:['aka'],at:.7,proj:'fire'},
 {id:'nin',name:'にんじゃっこ',desc:'すばやく 近づき れんぞく こうげき',cost:540,cd:10,hp:380,atk:34,range:34,rate:.55,spd:110,kb:3,area:false,size:32,col:'#6c6f93',rar:'SR',gacha:1,crit:.12},
];
const TRN={aka:'あか',kuro:'くろ',tobu:'そら',tetsu:'てつ'};
const FOES={
 kaku:{name:'カクっち',hp:90,atk:9,range:28,rate:1.3,spd:34,kb:3,size:34,col:'#8b7be0',coin:20},
 toge:{name:'トゲっち',hp:70,atk:11,range:26,rate:1,spd:72,kb:3,size:32,col:'#ef476f',coin:25,tr:'aka'},
 gotsu:{name:'ゴツブロック',hp:750,atk:32,range:34,rate:2,spd:20,kb:2,size:58,col:'#6b7385',coin:120,at:.7,tr:'kuro'},
 biri:{name:'ビリっち',hp:230,atk:28,range:150,rate:2.6,spd:28,kb:2,size:38,col:'#2ec4b6',coin:90,proj:'zap'},
 basa:{name:'バサっち',hp:280,atk:28,range:30,rate:.9,spd:62,kb:3,size:36,col:'#4d5a8a',coin:80,tr:'tobu'},
 kachi:{name:'カチカチ',hp:24,atk:22,range:26,rate:1.4,spd:30,kb:1,size:30,col:'#c9d1db',coin:320,tr:'tetsu'},
 dtoge:{name:'デカトゲ',hp:2000,atk:58,range:42,rate:2.6,spd:18,kb:2,size:78,col:'#d62839',coin:300,area:true,at:.75,tr:'aka'},
 king:{name:'キングカクカク',hp:7000,atk:160,range:74,rate:3,spd:15,kb:3,size:110,col:'#5a347e',coin:600,area:true,boss:true,at:.9,tr:'kuro'},
};
for(const k in FOES)FOES[k].id=k;
const THEMES=[
 {sky:['#7cc8f2','#e3f6ff'],h1:'#a8e39a',h2:'#73c46c',g:'#7cc95a',dirt:'#b9865a',deco:'grass',sun:'#fff3a3'},
 {sky:['#ffb3cf','#fff0f6'],h1:'#c4ec92',h2:'#8fd16b',g:'#86c95a',dirt:'#b9865a',deco:'flower',sun:'#fff7c2'},
 {sky:['#ff8f5e','#ffd6a5'],h1:'#cf8a6a',h2:'#a0615a',g:'#97a85c',dirt:'#8a5a3c',deco:'grass',sun:'#ffe08a'},
 {sky:['#5fcbf2','#fff3c4'],h1:'#5ab8de',h2:'#2f8fb8',g:'#f2d38c',dirt:'#d9b26a',deco:'shell',sun:'#fffbd1'},
 {sky:['#9dbde4','#f1f6fc'],h1:'#ffffff',h2:'#d4e2f1',g:'#f4f8fc',dirt:'#b8c8da',deco:'snow',sun:'#ffffff'},
 {sky:['#171b45','#3f3b7d'],h1:'#283b5e',h2:'#1a2742',g:'#2f5a46',dirt:'#3b2f2a',deco:'night',sun:'#fff8d6',moon:1},
 {sky:['#3f1a24','#c2452d'],h1:'#43262a',h2:'#2c1a1c',g:'#5e3c33',dirt:'#3a2420',deco:'lava',sun:'#ffb36b'},
 {sky:['#24183f','#7b4fa0'],h1:'#3a2c5a',h2:'#281e42',g:'#4c4568',dirt:'#2c2640',deco:'night',sun:'#ffd6f5',moon:1},
 {sky:['#ffb347','#fff1c1'],h1:'#f2c47a',h2:'#e0a458',g:'#f0cf8a',dirt:'#c99a5b',deco:'shell',sun:'#fff7d1'},
 {sky:['#8aa3b8','#e6eef5'],h1:'#9aa6b5',h2:'#6f7d8f',g:'#8c96a3',dirt:'#5b6471',deco:'rock',sun:'#ffffff'},
 {sky:['#7fd3ff','#ffffff'],h1:'#ffffff',h2:'#e4f4ff',g:'#f4fbff',dirt:'#cfe6f7',deco:'cloud',sun:'#fff7b0'},
];
// spawn: [種類, さいしょ(秒), 間かく(秒)]   rush: てきの城が at を下回ったら list を出す [種類, おくれ, 強さ]
const STAGES=[
 {name:'はじまりの草原',sub:'まずは まるっこで すすもう',len:1000,castle:1500,mult:1,reward:120,theme:0,spawn:[['kaku',3,8],['toge',35,16]],rush:[{at:.5,list:[['kaku',0],['kaku',1.2],['toge',2.4]]}]},
 {name:'お花ばたけ',sub:'かべっこで まえを まもろう',len:1050,castle:2500,mult:1.1,reward:160,theme:1,spawn:[['kaku',2,6.5],['toge',14,10],['gotsu',70,45]],rush:[{at:.6,list:[['gotsu',0],['toge',1],['toge',2]]}]},
 {name:'夕やけの丘',sub:'とおくから ビリビリが くるぞ',len:1100,castle:3500,mult:1.2,reward:220,theme:2,spawn:[['kaku',2,6],['toge',10,9],['biri',30,34],['gotsu',55,36]],rush:[{at:.5,list:[['biri',0],['gotsu',1],['kaku',2],['kaku',2.8],['kaku',3.6]]}]},
 {name:'すなはまロード',sub:'トゲっちの むれに ちゅうい',len:1150,castle:5000,mult:1.45,reward:280,theme:3,spawn:[['toge',2,4.5],['kaku',5,7],['biri',22,25],['gotsu',40,30]],rush:[{at:.6,list:[['toge',0],['toge',.6],['toge',1.2],['toge',1.8],['gotsu',2.5],['biri',4]]}]},
 {name:'雪の山道',sub:'空から バサっちが とんでくる',len:1200,castle:6500,mult:1.65,reward:350,theme:4,spawn:[['kaku',2,5],['basa',18,20],['gotsu',15,26],['biri',28,22]],rush:[{at:.6,list:[['gotsu',0],['gotsu',2],['basa',3],['basa',4]]}]},
 {name:'夜のもり',sub:'くらやみから つぎつぎ くる',len:1200,castle:8000,mult:1.85,reward:420,theme:5,spawn:[['toge',3,5],['basa',5,12],['biri',20,20],['gotsu',30,22]],rush:[{at:.7,list:[['basa',0],['basa',.8],['biri',1.5],['gotsu',2.5],['gotsu',4]]},{at:.3,list:[['toge',0],['toge',.5],['toge',1],['basa',1.5],['biri',2]]}]},
 {name:'火山のふもと',sub:'ついに キングが あらわれる',len:1250,castle:10000,mult:1.9,reward:520,theme:6,spawn:[['kaku',2,4.5],['gotsu',12,20],['biri',20,18],['basa',30,15]],rush:[{at:.7,list:[['king',0,.6],['kaku',1],['kaku',2]]},{at:.35,list:[['gotsu',0],['biri',1],['basa',2],['toge',3]]}]},
 {name:'カクカク城',sub:'せかい1 さいごの たたかい！',len:1300,castle:15000,mult:2.2,reward:800,theme:7,spawn:[['kaku',2,4],['toge',6,6],['gotsu',15,18],['biri',18,17],['basa',25,13]],rush:[{at:.9,list:[['king',0],['gotsu',1.5]]},{at:.4,list:[['king',0],['basa',1],['basa',2],['biri',3]]}]},
 // せかい2 カクカク大陸
 {name:'大陸の入り口',sub:'てつの カチカチが まじってる',len:1150,castle:9000,mult:2.4,reward:600,theme:2,spawn:[['kaku',2,4.2],['toge',6,6],['kachi',25,38],['gotsu',18,22]],rush:[{at:.6,list:[['dtoge',0,.8],['toge',1],['toge',1.6]]}]},
 {name:'トゲトゲ砂ばく',sub:'あかい てきの むれ',len:1200,castle:11000,mult:2.6,reward:650,theme:8,spawn:[['toge',2,3.6],['kaku',4,6],['biri',15,22],['dtoge',30,42]],rush:[{at:.7,list:[['dtoge',0],['toge',1],['toge',1.5]]},{at:.3,list:[['toge',0],['toge',.4],['toge',.8],['toge',1.2],['dtoge',2]]}]},
 {name:'てつの谷',sub:'カチカチだらけ！ クリティカルか 砲で',len:1200,castle:12000,mult:2.7,reward:700,theme:9,spawn:[['kaku',2,4.5],['kachi',8,16],['gotsu',12,20],['biri',20,22]],rush:[{at:.6,list:[['kachi',0],['kachi',1],['kachi',2],['gotsu',3]]}]},
 {name:'くもの上',sub:'そらの バサっちが いっぱい',len:1250,castle:14000,mult:2.9,reward:750,theme:10,spawn:[['basa',14,11],['kaku',2,5],['biri',22,22],['gotsu',30,26]],rush:[{at:.6,list:[['basa',0],['basa',.6],['basa',1.2],['basa',1.8]]},{at:.3,list:[['gotsu',0],['basa',1],['biri',2]]}]},
 {name:'こおりの町',sub:'かたい てきが かたまって くる',len:1250,castle:16000,mult:3.05,reward:800,theme:4,spawn:[['kaku',2,4.5],['gotsu',10,16],['basa',20,16],['kachi',35,40]],rush:[{at:.7,list:[['king',0,.7],['kaku',1],['kaku',2]]},{at:.35,list:[['gotsu',0],['gotsu',1.5],['kachi',2.5]]}]},
 {name:'まよいの森',sub:'あか・くろ・そら ぜんぶ くる',len:1300,castle:18000,mult:3.2,reward:850,theme:5,spawn:[['toge',3,5],['basa',16,15],['biri',20,20],['dtoge',35,38],['gotsu',25,26]],rush:[{at:.6,list:[['dtoge',0],['basa',1],['basa',1.6],['gotsu',2.4]]}]},
 {name:'よるの火山',sub:'キングと デカトゲが いっしょに',len:1300,castle:21000,mult:3.4,reward:950,theme:6,spawn:[['kaku',2,4],['dtoge',20,30],['biri',16,17],['gotsu',12,20],['kachi',40,45]],rush:[{at:.75,list:[['king',0,.8],['dtoge',1.5]]},{at:.3,list:[['toge',0],['toge',.5],['dtoge',1],['basa',1.5]]}]},
 {name:'カクカク大王の城',sub:'さいごの さいごの たたかい！',len:1350,castle:26000,mult:3.7,reward:1200,theme:7,spawn:[['kaku',2,3.8],['toge',5,6],['gotsu',12,17],['biri',16,16],['basa',20,13],['dtoge',35,34],['kachi',45,42]],rush:[{at:.9,list:[['king',0],['dtoge',1.5]]},{at:.5,list:[['king',0],['kachi',1],['kachi',2]]},{at:.2,list:[['dtoge',0],['dtoge',1.5],['basa',2],['basa',2.5]]}]},
];
const W1=8;
for(let i=W1;i<STAGES.length;i++){STAGES[i].mult=+(STAGES[i].mult*1.5).toFixed(2)} // せかい2は つよい
const W_RATE=[20,27,35,44,54,65,77,90],W_MAX=[600,1000,1500,2100,2800,3600,4500,5500],W_COST=[120,220,320,420,520,620,720];

/* ===== セーブ ===== */
const SKEY='marukko-gassen-v1';
const save={cleared:0,stars:0,lv:UNITS.map(()=>1),cannon:1,castle:1,sound:true,bgm:true,best:{}};
// アプリ置き場(kakugawari.github.io)では 殻の Shell.createStore (kakugawari:marukko) に しまう。アーティファクトでは localStorage
const STORE=(typeof Shell!=='undefined'&&Shell.createStore)?Shell.createStore({app:'marukko'}):null;
try{const s=STORE?STORE.data.app.save:JSON.parse(localStorage.getItem(SKEY)||'null');if(s&&typeof s==='object')Object.assign(save,JSON.parse(JSON.stringify(s)))}catch(e){}
if(!Array.isArray(save.lv))save.lv=[];while(save.lv.length<UNITS.length)save.lv.push(1);
if(!Array.isArray(save.own))save.own=[];while(save.own.length<UNITS.length)save.own.push(0);
if(typeof save.balls!=='number')save.balls=10; // はじめての プレゼント
if(!save.lastW)save.lastW=0;
function persist(){if(STORE){STORE.data.app.save=JSON.parse(JSON.stringify(save));STORE.save();return}try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(e){}}
const unlocked=i=>UNITS[i].gacha?!!save.own[i]:save.cleared>=UNITS[i].unlock;
if(!Array.isArray(save.team)||save.team.length!==10){const base=[0,1,7,2,3,4,5,6];save.team=Array(10).fill(-1);let k=0;for(const i of base)if(unlocked(i))save.team[k++]=i}
function addToTeam(i){if(save.team.includes(i))return;const k=save.team.indexOf(-1);if(k>=0)save.team[k]=i}
const teamUnits=()=>save.team.filter(i=>i>=0&&i<UNITS.length&&unlocked(i));
const hasTr=(d,list)=>!!(d.tr&&list&&list.includes(d.tr));
const castleMax=()=>2000+600*(save.castle-1);
const cannonTime=()=>Math.max(14,28-3*(save.cannon-1));
const cannonDmg=()=>90*(1+.4*(save.cannon-1));
const uMult=i=>1+.25*(save.lv[i]-1);
const upCost=i=>{const d=UNITS[i],base=d.rar==='SR'?320:d.rar==='R'?220:Math.min(300,50+i*35);return Math.round(base*save.lv[i])};

/* ===== おと ===== */
let AC=null,sfxG,bgmG,NB=null;
function audio(){
 if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();const m=AC.createGain();m.gain.value=.8;m.connect(AC.destination);sfxG=AC.createGain();sfxG.connect(m);bgmG=AC.createGain();bgmG.gain.value=.5;bgmG.connect(m);
  NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}
 if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});
}
function tone(f,dur,type,vol,f2,when,dest){if(!AC)return;const t=(when||AC.currentTime),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||sfxG);o.start(t);o.stop(t+dur+.03)}
function noise(dur,vol,freq,ftype,when,dest){if(!AC)return;const t=(when||AC.currentTime),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=ftype||'lowpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(dest||sfxG);s.start(t,Math.random()*.5);s.stop(t+dur+.03)}
const SFX={
 pop(){tone(480,.09,'sine',.3,950);tone(950,.07,'sine',.12,1400,AC.currentTime+.05)},
 hit(){noise(.05,.22,2400,'bandpass');tone(220,.05,'square',.05,120)},
 thud(){noise(.2,.35,420);tone(120,.22,'sine',.3,45)},
 coin(){tone(988,.06,'square',.06);tone(1319,.14,'square',.06,0,AC.currentTime+.06)},
 poof(){tone(700,.28,'triangle',.14,180)},
 ready(){[660,880,1175].forEach((f,i)=>tone(f,.16,'triangle',.18,0,AC.currentTime+i*.08))},
 beam(){noise(1,.32,1400);tone(240,1,'sawtooth',.12,55);tone(480,.8,'sine',.15,900)},
 boss(){tone(98,.7,'sawtooth',.22,82);tone(147,.7,'sawtooth',.12,123,AC.currentTime+.35);noise(.6,.2,300)},
 win(){[523,659,784,1047,0,784,1047].forEach((f,i)=>f&&tone(f,.22,'square',.1,0,AC.currentTime+i*.13))},
 lose(){[523,466,415,349].forEach((f,i)=>tone(f,.32,'triangle',.18,0,AC.currentTime+i*.22))},
 tap(){tone(760,.04,'square',.05)},
 up(){tone(523,.08,'square',.1);tone(784,.14,'square',.1,0,AC.currentTime+.08)},
 zap(){tone(1600,.14,'sawtooth',.07,260)},
 shoot(){noise(.09,.14,3500,'highpass')},
 rush(){[392,370,392,370].forEach((f,i)=>tone(f,.12,'square',.1,0,AC.currentTime+i*.12))},
 no(){tone(200,.1,'square',.07,150)},
 crit(){tone(1800,.08,'square',.09,2600);noise(.12,.2,5000,'highpass')},
 ice(){tone(2400,.18,'sine',.1,3200);tone(1800,.22,'triangle',.08,1200,AC.currentTime+.05)},
 boom(){noise(.35,.3,700);tone(160,.3,'sine',.25,50)},
 spin(){for(let i=0;i<8;i++)tone(500+i*60,.06,'square',.05,0,AC.currentTime+i*.08)},
 open(){[784,988,1175,1568].forEach((f,i)=>tone(f,.18,'triangle',.16,0,AC.currentTime+i*.07))},
 fan(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.22,'square',.08,0,AC.currentTime+i*.09))},
 wave(){noise(.6,.3,500);tone(90,.6,'sawtooth',.18,40)},
};
const lastS={};
function sfx(n){if(!save.sound||!AC||(B&&B.demo&&mode!=='battle'))return;const t=performance.now();if(lastS[n]&&t-lastS[n]<45)return;lastS[n]=t;try{SFX[n]()}catch(e){}}
// BGM
const MEL=[76,79,84,79,81,79,76,0,77,81,84,81,79,0,74,0,76,79,84,88,86,84,81,79,77,76,74,76,72,0,0,0];
const BAS=[48,55,48,55,53,60,53,60,48,55,45,52,43,50,48,43];
let bgmTimer=null,bgmNext=0,bgmStep=0,bgmTempo=128,bgmWave='square';
function bgmStart(tempo,wave){if(!AC||!save.bgm)return;bgmTempo=tempo;bgmWave=wave||'square';if(bgmTimer)return;bgmNext=AC.currentTime+.08;bgmStep=0;bgmTimer=setInterval(bgmTick,30)}
function bgmStop(){if(bgmTimer){clearInterval(bgmTimer);bgmTimer=null}}
const mf=m=>440*Math.pow(2,(m-69)/12);
function bgmTick(){if(!AC)return;const st=60/bgmTempo/2;while(bgmNext<AC.currentTime+.15){const s=bgmStep,t=bgmNext;const m=MEL[s];if(m)tone(mf(m),st*.85,bgmWave,.05,0,t,bgmG);if(s%2===0){tone(mf(BAS[s>>1]),st*1.7,'triangle',.16,0,t,bgmG)}if(s%4===0)tone(130,.12,'sine',.22,45,t,bgmG);if(s%2===1)noise(.03,.035,7000,'highpass',t,bgmG);bgmNext+=st;bgmStep=(s+1)%32}}

/* ===== 色 ===== */
function shade(hex,a){let n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(a<0?v*(1+a):v+(255-v)*a)));return'#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fs(c,fill,lw){c.fillStyle=fill;c.fill();c.lineWidth=lw||2.4;c.strokeStyle=OUT;c.stroke()}
function el(c,x,y,rx,ry,fill,lw){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);fs(c,fill,lw)}
const lerp=(a,b,t)=>a+(b-a)*t;
function starP(c,x,y,r,fill,lw){c.beginPath();for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5,rr2=i%2?r*.45:r;c.lineTo(x+Math.cos(an)*rr2,y+Math.sin(an)*rr2)}c.closePath();fs(c,fill,lw||2)}
function swing(p,rest,up,hit){if(p<0)return rest;if(p<.4)return lerp(rest,up,p/.4);if(p<.55)return lerp(up,hit,(p-.4)/.15);return lerp(hit,rest,(p-.55)/.45)}

/* ===== まるい なかまを かく(左むき) ===== */
function drawAlly(c,d,a){
 const s=d.size,r=s/2,id=d.id,p=a.p;
 const ph=a.ph||0,walk=a.walk;
 const bob=walk?Math.abs(Math.sin(ph*Math.PI))*s*.09:0;
 const cy=-r-s*.13-bob;
 const body=a.fl>0?'#ffffff':d.col,dark=shade(d.col,-.38);
 const fo=walk?Math.sin(ph*Math.PI)*r*.28:0;
 el(c,-r*.38+fo,-s*.07,r*.3,r*.17,dark);el(c,r*.34-fo,-s*.07,r*.3,r*.17,dark);
 // せなか側
 if(id==='haya'){const f=Math.sin(ph*Math.PI*2+(a.t||0)*20)*.5;for(const k of[0,1]){c.save();c.translate(r*.55,cy-r*.15);c.rotate(-.5-f*(k?1:.6)+k*.5);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.9,-r*.9,r*1.25,-r*.35);c.quadraticCurveTo(r*.8,-r*.2,r*.95,r*.1);c.quadraticCurveTo(r*.5,0,0,r*.25);c.closePath();fs(c,'#ffffff',2);c.restore()}
  c.beginPath();c.moveTo(r*.3,cy+r*.45);c.quadraticCurveTo(r*1.2,cy+r*.3+Math.sin((a.t||0)*14)*4,r*1.7,cy+r*.55+Math.sin((a.t||0)*14+1)*5);c.lineWidth=5;c.strokeStyle='#e63946';c.stroke()}
 if(id==='fuwa'){for(const [px,py,pr] of [[r*.75,cy+r*.1,r*.45],[r*.55,cy-r*.6,r*.4],[-r*.2,cy-r*.85,r*.38],[r*.95,cy-r*.25,r*.32]]){c.beginPath();c.arc(px,py,pr,0,7);fs(c,body,2)}}
 if(id==='ryu'){c.beginPath();c.moveTo(r*.7,cy+r*.4);c.quadraticCurveTo(r*1.6,cy+r*.5+Math.sin((a.t||0)*4)*4,r*1.9,cy-r*.2);c.lineTo(r*1.55,cy+r*.15);c.quadraticCurveTo(r*1.2,cy+r*.1,r*.75,cy-r*.05);c.closePath();fs(c,shade(d.col,-.15),2.4);
  const fl=Math.sin((a.t||0)*6)*.25;c.save();c.translate(r*.35,cy-r*.55);c.rotate(-.6+fl);c.beginPath();c.moveTo(0,0);c.lineTo(r*.6,-r*.9);c.lineTo(r*.75,-r*.35);c.lineTo(r*1.05,-r*.45);c.lineTo(r*.7,r*.05);c.closePath();fs(c,'#ffd166',2.4);c.restore()}
 if(id==='nin'){const w=Math.sin((a.t||0)*12)*3;c.lineWidth=4;c.strokeStyle='#e63946';c.beginPath();c.moveTo(r*.8,cy-r*.35);c.quadraticCurveTo(r*1.3,cy-r*.5+w,r*1.7,cy-r*.25-w);c.stroke();c.beginPath();c.moveTo(r*.8,cy-r*.3);c.quadraticCurveTo(r*1.2,cy-r*.1-w,r*1.55,cy+r*.1+w);c.stroke()}
 if(id==='yumi'){c.save();c.translate(r*.55,cy-r*.1);c.rotate(.35);rr(c,-r*.18,-r*.7,r*.36,r*1.1,4);fs(c,'#8d5a3b',2);c.strokeStyle='#fff';c.lineWidth=2;for(const k of[-.08,.08]){c.beginPath();c.moveTo(k*r,-r*.7);c.lineTo(k*r,-r*1.05);c.stroke()}c.restore()}
 // からだ
 c.beginPath();c.arc(0,cy,r,0,7);fs(c,body,s>60?3.2:2.4);
 c.beginPath();c.ellipse(-r*.3,cy-r*.45,r*.32,r*.18,-.5,0,7);c.fillStyle='rgba(255,255,255,.55)';c.fill();
 // かお
 const ex=[-r*.52,-r*.08],ey=cy-r*.05;
 for(const x of ex){if(a.dead){c.strokeStyle=OUT;c.lineWidth=2;c.beginPath();c.moveTo(x-r*.1,ey-r*.1);c.lineTo(x+r*.1,ey+r*.1);c.moveTo(x+r*.1,ey-r*.1);c.lineTo(x-r*.1,ey+r*.1);c.stroke()}
  else{c.beginPath();c.ellipse(x,ey,r*.1,r*.15,0,0,7);c.fillStyle=OUT;c.fill();c.beginPath();c.arc(x-r*.03,ey-r*.06,r*.045,0,7);c.fillStyle='#fff';c.fill()}}
 c.fillStyle='rgba(255,110,130,.45)';c.beginPath();c.ellipse(-r*.78,cy+r*.18,r*.14,r*.09,0,0,7);c.fill();c.beginPath();c.ellipse(r*.18,cy+r*.18,r*.14,r*.09,0,0,7);c.fill();
 c.beginPath();if(p>=0&&p<.7){c.ellipse(-r*.32,cy+r*.24,r*.1,r*.13,0,0,7);c.fillStyle='#7a2b2b';c.fill();c.lineWidth=1.6;c.strokeStyle=OUT;c.stroke()}else{c.arc(-r*.32,cy+r*.15,r*.13,.2,Math.PI-.2);c.lineWidth=2;c.strokeStyle=OUT;c.stroke()}
 // ぼうし
 if(id==='maru'){c.save();c.translate(r*.05,cy-r*.98);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.3);c.lineWidth=2.4;c.strokeStyle=OUT;c.stroke();el(c,-r*.2,-r*.36,r*.22,r*.1,'#6cc04a',2);el(c,r*.2,-r*.4,r*.22,r*.1,'#6cc04a',2);c.restore()}
 if(id==='kabe'){c.beginPath();c.arc(0,cy-r*.2,r*1.02,Math.PI*1.08,Math.PI*1.92);c.closePath();fs(c,'#b0bccb');c.beginPath();c.arc(0,cy-r*1.2,r*.13,0,7);fs(c,'#e63946',2)}
 if(id==='yari'){c.beginPath();c.rect(-r*.98,cy-r*.62,r*1.96,r*.24);c.save();c.clip();c.fillStyle='#e63946';c.fill();c.restore();c.lineWidth=2;c.strokeStyle=OUT;c.beginPath();c.arc(0,cy,r,Math.PI*1.13,Math.PI*1.87);c.stroke();c.beginPath();c.moveTo(r*.85,cy-r*.5);c.lineTo(r*1.35,cy-r*.75+Math.sin((a.t||0)*10)*3);c.lineTo(r*1.25,cy-r*.35);c.closePath();fs(c,'#e63946',2)}
 if(id==='ono'){c.beginPath();c.arc(0,cy,r,Math.PI*1.05,Math.PI*1.95);c.lineTo(r*.9,cy-r*.35);c.lineTo(-r*.9,cy-r*.35);c.closePath();fs(c,'#3a86ff')}
 if(id==='yumi'){c.beginPath();c.moveTo(-r*.95,cy-r*.45);c.quadraticCurveTo(0,cy-r*1.9,r*.95,cy-r*.45);c.closePath();fs(c,'#3aa05a');c.beginPath();c.moveTo(r*.5,cy-r*1.0);c.quadraticCurveTo(r*1.3,cy-r*1.7,r*1.5,cy-r*1.5);c.lineWidth=3;c.strokeStyle='#ffd166';c.stroke()}
 if(id==='chibi'){const y=cy-r*.95;c.beginPath();c.moveTo(0,y);c.lineTo(-r*.7,y-r*.45);c.lineTo(-r*.65,y+r*.25);c.closePath();fs(c,'#ff5d8f',2);c.beginPath();c.moveTo(0,y);c.lineTo(r*.7,y-r*.45);c.lineTo(r*.65,y+r*.25);c.closePath();fs(c,'#ff5d8f',2);c.beginPath();c.arc(0,y,r*.2,0,7);fs(c,'#ff8fb1',2)}
 if(id==='mahou'){c.beginPath();c.moveTo(-r*1.05,cy-r*.55);c.quadraticCurveTo(0,cy-r*.85,r*1.05,cy-r*.55);c.lineTo(r*.6,cy-r*.75);c.quadraticCurveTo(r*.5,cy-r*1.9,r*1.0,cy-r*2.2);c.quadraticCurveTo(-r*.1,cy-r*1.9,-r*.6,cy-r*.75);c.closePath();fs(c,'#7b52c4',2.4);starP(c,-r*.05,cy-r*1.15,r*.22,'#ffe066',1.6)}
 if(id==='fuwa'){c.beginPath();c.ellipse(0,cy-r*1.2,r*.55,r*.16,0,0,7);c.lineWidth=3;c.strokeStyle='#ffd166';c.stroke()}
 if(id==='roke'){c.beginPath();c.arc(0,cy,r*1.02,Math.PI*1.05,Math.PI*1.95);c.lineTo(r*.9,cy-r*.3);c.lineTo(-r*.9,cy-r*.3);c.closePath();fs(c,'#e63946');c.fillStyle='#9ad1ff';rr(c,-r*.85,cy-r*.42,r*.95,r*.22,4);c.fill();c.lineWidth=1.6;c.strokeStyle=OUT;c.stroke();c.beginPath();c.moveTo(0,cy-r);c.lineTo(0,cy-r*1.45);c.lineWidth=2;c.stroke();c.beginPath();c.arc(0,cy-r*1.5,r*.12,0,7);fs(c,'#ffe066',1.6)}
 if(id==='hoshi'){starP(c,0,cy-r*1.15,r*.55,'#ffd23f',2.4);if(Math.sin((a.t||0)*5)>.3){c.fillStyle='#fff';c.beginPath();c.arc(r*.9,cy-r*1.1,2.5,0,7);c.arc(-r*.95,cy-r*.9,2,0,7);c.fill()}}
 if(id==='ryu'){for(const sx of[-1,1]){c.beginPath();c.moveTo(sx*r*.35,cy-r*.85);c.lineTo(sx*r*.55,cy-r*1.45);c.lineTo(sx*r*.7,cy-r*.75);c.closePath();fs(c,'#ffe066',2.2)}c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(-r*.3,cy+r*.45,r*.45,r*.3,0,0,7);c.fill()}
 if(id==='nin'){c.beginPath();c.arc(0,cy,r,Math.PI*1.02,Math.PI*1.98);c.lineTo(r*.92,cy-r*.32);c.lineTo(-r*.92,cy-r*.32);c.closePath();fs(c,'#2b2d42');c.beginPath();c.arc(0,cy,r,Math.PI*.05,Math.PI*.95);c.lineTo(-r*.92,cy+r*.36);c.lineTo(r*.92,cy+r*.36);c.closePath();fs(c,'#2b2d42');rr(c,-r*1.02,cy-r*.42,r*2.04,r*.16,3);fs(c,'#e63946',1.6)}
 if(id==='deka'){c.beginPath();const y=cy-r*.92;c.moveTo(-r*.45,y);c.lineTo(-r*.5,y-r*.38);c.lineTo(-r*.25,y-r*.2);c.lineTo(0,y-r*.45);c.lineTo(r*.25,y-r*.2);c.lineTo(r*.5,y-r*.38);c.lineTo(r*.45,y);c.closePath();fs(c,'#ffc23d',3)}
 // まえの手と ぶき
 const hx=-r*.82,hy=cy+r*.3;
 if(id==='maru'){const an=swing(p,-.5,-2.2,.5);c.save();c.translate(hx,hy);c.rotate(an);rr(c,-2.5,-r*1.25,5,r*1.1,2);fs(c,'#d9a066',2);rr(c,-5,-r*.2,10,4,2);fs(c,'#8d5a3b',2);c.restore()}
 if(id==='kabe'){const push=p>=0?Math.sin(Math.min(1,p)*Math.PI)*r*.35:0;rr(c,-r*1.32-push,cy-r*.75,r*.55,r*1.45,r*.22);fs(c,'#3d6fa3',2.6);c.beginPath();c.arc(-r*1.05-push,cy,r*.18,0,7);fs(c,'#ffd166',2)}
 if(id==='yari'){const th=p<0?0:p<.4?-p/.4*r*.4:p<.55?lerp(-r*.4,r*1.0,(p-.4)/.15):lerp(r*1.0,0,(p-.55)/.45);c.save();c.translate(-th,0);c.lineWidth=4;c.strokeStyle='#8d5a3b';c.beginPath();c.moveTo(r*.5,hy);c.lineTo(-r*2.3,hy);c.stroke();c.lineWidth=1.5;c.strokeStyle=OUT;c.stroke();c.beginPath();c.moveTo(-r*2.3,hy-r*.22);c.lineTo(-r*2.95,hy);c.lineTo(-r*2.3,hy+r*.22);c.closePath();fs(c,'#dfe6ee',2);c.restore()}
 if(id==='haya'){const an=swing(p,-.3,-1.5,.8);c.save();c.translate(hx,hy);c.rotate(an);c.beginPath();c.moveTo(-2,0);c.lineTo(0,-r*.9);c.lineTo(3,0);c.closePath();fs(c,'#dfe6ee',2);c.restore()}
 if(id==='ono'||id==='deka'){const big=id==='deka',an=swing(p,-.6,-2.5,.55);c.save();c.translate(hx,hy);c.rotate(an);rr(c,-3,-r*1.5,6,r*1.55,3);fs(c,'#8d5a3b',2);
  if(big){rr(c,-r*.55,-r*1.85,r*1.1,r*.6,r*.12);fs(c,'#9aa5b1',3);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(-r*.45,-r*1.78,r*.9,r*.12)}
  else{c.beginPath();c.moveTo(0,-r*1.45);c.quadraticCurveTo(-r*1.0,-r*1.6,-r*.85,-r*.85);c.quadraticCurveTo(-r*.5,-r*1.05,0,-r*1.0);c.closePath();fs(c,'#dfe6ee',2.4)}c.restore()}
 if(id==='yumi'){const pull=p>=0&&p<.5?p/.5:0;c.save();c.translate(hx-r*.15,hy-r*.25);c.beginPath();c.arc(r*.55,0,r*.95,Math.PI*.62,Math.PI*1.38);c.lineWidth=4;c.strokeStyle='#8d5a3b';c.stroke();const bx=r*.55+Math.cos(Math.PI*.62)*r*.95,by=Math.sin(Math.PI*.62)*r*.95;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+pull*r*.5,0);c.lineTo(bx,-by);c.lineWidth=1.2;c.strokeStyle='#fff';c.stroke();if(pull>0){c.lineWidth=2;c.strokeStyle=OUT;c.beginPath();c.moveTo(bx+pull*r*.5,0);c.lineTo(bx-r*.9,0);c.stroke()}c.restore()}
 if(id==='mahou'){const an=swing(p,-.4,-1.8,.6);c.save();c.translate(hx,hy);c.rotate(an);rr(c,-2,-r*1.1,4,r*1.05,2);fs(c,'#8d5a3b',1.6);starP(c,0,-r*1.15,r*.26,'#9ad1ff',1.6);c.restore()}
 if(id==='roke'){const ex=p<0?0:p<.4?-p/.4*r*.2:p<.55?lerp(-r*.2,r*1.3,(p-.4)/.15):lerp(r*1.3,0,(p-.55)/.45);c.save();c.translate(-ex,0);if(ex>r*.3){c.fillStyle='#ffb703';c.beginPath();c.moveTo(hx+r*.3,hy-r*.18);c.lineTo(hx+r*.9,hy);c.lineTo(hx+r*.3,hy+r*.18);c.fill()}rr(c,hx-r*.42,hy-r*.28,r*.62,r*.56,r*.2);fs(c,'#e63946',2.4);c.restore()}
 if(id==='hoshi'){const an=swing(p,-.5,-2.3,.6);c.save();c.translate(hx,hy);c.rotate(an);rr(c,-2.5,-r*1.2,5,r*1.15,2);fs(c,'#8d5a3b',2);starP(c,0,-r*1.3,r*.38,'#ffd23f',2);c.restore()}
 if(id==='nin'){const an=swing(p,-.2,-1.9,1.0);c.save();c.translate(hx,hy);c.rotate(an);c.beginPath();c.moveTo(-2.5,0);c.lineTo(0,-r*1.1);c.lineTo(2.5,0);c.closePath();fs(c,'#dfe6ee',1.6);rr(c,-3,-1,6,r*.3,2);fs(c,'#2b2d42',1.4);c.restore()}
 if(id==='ryu'&&p>=.3&&p<.65){c.fillStyle='rgba(255,150,40,.85)';c.beginPath();c.ellipse(-r*1.05,cy+r*.15,r*.35,r*.18,0,0,7);c.fill()}
 c.beginPath();c.arc(hx,hy,r*.17,0,7);fs(c,body,2);
}

/* ===== カクカク てきを かく(右むき) ===== */
function angry(c,x,y,sc,open,boss){
 const ex=[x-sc*.15,x+sc*.22];
 for(const e of ex){c.fillStyle='#fff';c.fillRect(e-sc*.1,y-sc*.08,sc*.2,sc*.17);c.lineWidth=1.6;c.strokeStyle=OUT;c.strokeRect(e-sc*.1,y-sc*.08,sc*.2,sc*.17);c.fillStyle=boss?'#e01e37':OUT;c.fillRect(e,y-sc*.04,sc*.08,sc*.1)}
 c.lineWidth=Math.max(2,sc*.06);c.strokeStyle=OUT;c.beginPath();c.moveTo(ex[0]-sc*.13,y-sc*.2);c.lineTo(ex[0]+sc*.12,y-sc*.1);c.moveTo(ex[1]+sc*.13,y-sc*.2);c.lineTo(ex[1]-sc*.12,y-sc*.1);c.stroke();
 const my=y+sc*.24;c.beginPath();if(open){rr(c,x-sc*.05,my-sc*.05,sc*.3,sc*.16,3);c.fillStyle='#5a1020';c.fill();c.lineWidth=1.6;c.stroke()}else{c.moveTo(x-sc*.05,my);for(let i=1;i<=4;i++)c.lineTo(x-sc*.05+i*sc*.075,my+(i%2?-sc*.05:0));c.lineWidth=2;c.stroke()}
}
function drawFoe(c,d,a){
 const s=d.size,id=d.id,p=a.p,ph=a.ph||0,walk=a.walk,t=a.t||0;
 const lunge=p>=0?Math.sin(Math.min(1,p)*Math.PI)*s*.16:0;
 const bob=walk?Math.abs(Math.sin(ph*Math.PI))*s*.06:0;
 const col=a.fl>0?'#ffffff':d.col,dark=shade(d.col,-.4),open=p>=0&&p<.75;
 c.save();c.translate(lunge,0);
 const fo=walk?Math.sin(ph*Math.PI)*s*.12:0;
 if(id!=='basa'){rr(c,-s*.32+fo,-s*.14,s*.22,s*.12,3);fs(c,dark,2);rr(c,s*.08-fo,-s*.14,s*.22,s*.12,3);fs(c,dark,2)}
 if(id==='kaku'||id==='king'||id==='kachi'){
  const w=s*.88,y=-w-s*.12-bob;rr(c,-w/2,y,w,w,w*(id==='kachi'?.08:.16));
  if(id==='kachi'&&!(a.fl>0)){const g=c.createLinearGradient(-w/2,y,w/2,y+w);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#c9d1db');g.addColorStop(.55,'#9aa5b1');g.addColorStop(1,'#e4e9ef');fs(c,g,2.6)}else fs(c,col,id==='king'?3.6:2.4);
  c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-w/2+w*.1,y+w*.08,w*.35,w*.1);
  if(id==='kachi'){const k=(t*.8)%2;if(k<1){c.save();c.beginPath();c.rect(-w/2,y,w,w);c.clip();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();const sx=-w+k*w*2;c.moveTo(sx,y);c.lineTo(sx+w*.25,y);c.lineTo(sx-w*.15,y+w);c.lineTo(sx-w*.4,y+w);c.closePath();c.fill();c.restore()}}
  if(id==='king'){c.beginPath();const cyy=y+4;c.moveTo(-w*.42,cyy);for(let i=0;i<=5;i++){c.lineTo(-w*.42+i*w*.168-w*.084,cyy-(i%2?w*.12:w*.32));}c.lineTo(w*.42,cyy);c.closePath();fs(c,'#ffc23d',3);
   const an=swing(p,.3,-1.4,1.1);c.save();c.translate(w*.5,y+w*.62);c.rotate(an);rr(c,-4,-w*.85,8,w*.9,4);fs(c,'#3b2618',2);c.beginPath();c.moveTo(0,-w*1.05);c.lineTo(w*.14,-w*.85);c.lineTo(0,-w*.68);c.lineTo(-w*.14,-w*.85);c.closePath();fs(c,'#e01e37',3);c.restore()}
  angry(c,w*.06,y+w*.45,w*.9,open,id==='king');
 }else if(id==='toge'||id==='dtoge'){
  const h=s*.95,y=-s*.12-bob;c.save();c.translate(0,y);c.rotate(walk?.12*(id==='dtoge'?.4:1):0);
  if(id==='dtoge'){for(const k of[-.28,.34]){c.beginPath();c.moveTo(s*k-s*.08,-h*.62);c.lineTo(s*k+s*.02,-h*1.05);c.lineTo(s*k+s*.12,-h*.58);c.closePath();fs(c,'#ffe066',2.4)}}
  c.beginPath();c.moveTo(-s*.5,0);c.lineTo(s*.06,-h);c.lineTo(s*.5,0);c.closePath();fs(c,col,id==='dtoge'?3.2:2.4);
  c.beginPath();for(let i=0;i<3;i++){const yy=-h*.25-i*h*.22;c.moveTo(-s*.42+i*s*.15,yy);c.lineTo(-s*.62+i*s*.15,yy-s*.08);c.lineTo(-s*.36+i*s*.15,yy-s*.12)}c.fillStyle=dark;c.fill();
  angry(c,s*.04,-h*.32,s*.62,open,false);c.restore();
 }else if(id==='gotsu'){
  const w=s,h=s*.82,y=-h-s*.1-bob;rr(c,-w/2,y,w,h,6);fs(c,col,3);
  c.strokeStyle=shade(d.col,-.35);c.lineWidth=2;c.beginPath();c.moveTo(-w*.3,y+h*.15);c.lineTo(-w*.15,y+h*.35);c.lineTo(-w*.28,y+h*.55);c.moveTo(w*.3,y+h*.7);c.lineTo(w*.18,y+h*.9);c.stroke();
  const an=swing(p,.2,-1.6,1.0);c.save();c.translate(w*.42,y+h*.45);c.rotate(an);rr(c,-w*.12,-w*.1,w*.24,w*.55,5);fs(c,shade(d.col,-.15),2.6);c.restore();
  angry(c,w*.02,y+h*.38,w*.62,open,false);
 }else if(id==='biri'){
  const h=s*1.05,y=-s*.12-bob-Math.sin(t*4)*2;c.beginPath();c.moveTo(0,y-h);c.lineTo(s*.48,y-h/2);c.lineTo(0,y);c.lineTo(-s*.48,y-h/2);c.closePath();fs(c,col,2.4);
  c.beginPath();c.moveTo(0,y-h);c.lineTo(0,y-h-s*.3);c.lineWidth=2.4;c.strokeStyle=OUT;c.stroke();c.beginPath();c.arc(0,y-h-s*.34,s*.1+(p>=0&&p<.5?s*.08:0),0,7);fs(c,'#fff36b',2);
  angry(c,s*.05,y-h*.52,s*.5,open,false);
 }else if(id==='basa'){
  const y=-s*.75-Math.sin(t*5)*5,fl=Math.sin(t*14)*.6;
  c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.ellipse(0,-2,s*.3,s*.08,0,0,7);c.fill();
  c.save();c.translate(s*.05,y-s*.1);c.rotate(-.9-fl*.8);c.beginPath();c.moveTo(0,0);c.lineTo(-s*.7,-s*.45);c.lineTo(-s*.5,-s*.12);c.lineTo(-s*.72,s*.02);c.closePath();fs(c,shade(d.col,-.5),2);c.restore();
  c.save();c.translate(-s*.1,y-s*.05);c.rotate(-.4+fl);c.beginPath();c.moveTo(0,0);c.lineTo(-s*.8,-s*.5);c.lineTo(-s*.55,-s*.12);c.lineTo(-s*.8,s*.02);c.closePath();fs(c,shade(d.col,-.3),2);c.restore();
  c.beginPath();for(let i=0;i<5;i++){const an=-Math.PI/2+i*Math.PI*2/5;c.lineTo(Math.cos(an)*s*.46,y+Math.sin(an)*s*.46)}c.closePath();fs(c,col,2.4);
  angry(c,s*.05,y-s*.02,s*.55,open,false);
 }
 c.restore();
}

/* ===== 城 ===== */
function drawCastle(c,me,hpr,fl,fall){
 c.save();if(fall>0){c.translate(Math.sin(fall*40)*3,fall*90);c.rotate((me?1:-1)*fall*.08)}
 if(me){
  const w=92,h=128;rr(c,-w/2,-h,w,h,18);fs(c,fl>0?'#ffffff':'#fff1d0',3.2);
  for(let i=0;i<4;i++){rr(c,-w/2-6+i*((w+12)/4),-h-16,(w+12)/4-6,22,6);fs(c,'#ffe2a8',3)}
  c.beginPath();c.arc(0,-h-14,30,Math.PI,0);c.closePath();fs(c,'#ff7a2f',3.2);c.beginPath();c.arc(-8,-h-28,6,0,7);c.fillStyle='rgba(255,255,255,.5)';c.fill();
  c.lineWidth=3;c.strokeStyle=OUT;c.beginPath();c.moveTo(0,-h-44);c.lineTo(0,-h-84);c.stroke();c.beginPath();c.moveTo(0,-h-84);c.quadraticCurveTo(-18,-h-82,-34,-h-74);c.lineTo(-2,-h-64);c.closePath();fs(c,'#ffd166',2.4);c.beginPath();c.arc(-14,-h-74,5,0,7);fs(c,'#ff7a2f',1.6);
  c.beginPath();c.moveTo(-16,0);c.lineTo(-16,-28);c.arc(0,-28,16,Math.PI,0);c.lineTo(16,0);c.closePath();fs(c,'#8d5a3b',3);
  for(const [x,y] of [[-22,-90],[22,-90],[0,-62]]){c.beginPath();c.arc(x,y,10,0,7);fs(c,'#5fc3e4',2.4)}
  if(hpr<.5){c.strokeStyle=OUT;c.lineWidth=2;c.beginPath();c.moveTo(30,-110);c.lineTo(18,-92);c.lineTo(28,-80);c.lineTo(20,-64);c.moveTo(-34,-40);c.lineTo(-24,-30);c.stroke()}
 }else{
  const w=104,h=136;c.beginPath();c.moveTo(-w/2-8,0);c.lineTo(-w/2+6,-h);c.lineTo(w/2-6,-h);c.lineTo(w/2+8,0);c.closePath();fs(c,fl>0?'#ffffff':'#5b4b8a',3.2);
  c.fillStyle='rgba(0,0,0,.18)';for(let r2=0;r2<5;r2++)for(let k=0;k<4;k++)c.fillRect(-w/2+10+k*24+(r2%2)*12,-h+14+r2*24,18,4);
  for(let i=0;i<5;i++){rr(c,-w/2+4+i*(w-8)/5,-h-20,(w-8)/5-6,22,2);fs(c,'#4a3b78',3)}
  for(const sx of[-1,1]){c.beginPath();c.moveTo(sx*(w/2-4),-h-20);c.lineTo(sx*(w/2+10),-h-60);c.lineTo(sx*(w/2-22),-h-20);c.closePath();fs(c,'#ef476f',2.6)}
  c.lineWidth=3;c.strokeStyle=OUT;c.beginPath();c.moveTo(0,-h-20);c.lineTo(0,-h-80);c.stroke();c.beginPath();c.moveTo(0,-h-80);c.lineTo(34,-h-70);c.lineTo(0,-h-58);c.closePath();fs(c,'#ef476f',2.4);
  for(const sx of[-1,1]){c.beginPath();c.moveTo(sx*30,-h+40);c.lineTo(sx*8,-h+52);c.lineTo(sx*30,-h+62);c.closePath();fs(c,'#ffe066',2.4)}
  rr(c,-20,-40,40,40,3);fs(c,'#2a1f44',3);c.strokeStyle='#7d6bb0';c.lineWidth=2;for(let k=-12;k<=12;k+=8){c.beginPath();c.moveTo(k,-38);c.lineTo(k,-2);c.stroke()}
  if(hpr<.5){c.strokeStyle='#1c1430';c.lineWidth=2.4;c.beginPath();c.moveTo(-36,-120);c.lineTo(-24,-100);c.lineTo(-34,-86);c.moveTo(30,-60);c.lineTo(18,-44);c.lineTo(26,-30);c.stroke()}
 }
 c.restore();
}

/* ===== たたかいの しくみ ===== */
let B=null,mode='title',paused=false,zoomFar=false,camX=0,scale=1,groundY=300,FW=400,FH=300,viewW=400;
function newBattle(si,demo){
 const st=STAGES[si];
 const S={si,st,th:THEMES[st.theme],len:st.len,t:0,money:demo?99999:150,wl:1,ally:[],foe:[],proj:[],fx:[],uid:0,
  pc:{hp:castleMax(),max:castleMax(),x:st.len-50,fl:0},ec:{hp:st.castle,max:st.castle,x:50,fl:0},
  cool:UNITS.map(()=>0),cannon:0,cannonReady:false,spT:st.spawn.map(s=>s[1]),rush:st.rush.map(()=>false),queue:[],
  over:null,endT:0,speed:1,shake:0,beam:null,kills:0,demo:!!demo,demoT:1,clouds:[],deco:[]};
 for(let i=0;i<7;i++)S.clouds.push({x:Math.random()*1600,y:.08+Math.random()*.32,s:.7+Math.random()*.8});
 let seed=si*97+13;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let x=-80;x<st.len+120;x+=18+rnd()*30)S.deco.push({x,k:rnd(),z:4+rnd()*26});
 S.stars=[];for(let i=0;i<60;i++)S.stars.push({x:rnd(),y:rnd()*.6,r:rnd()*1.4+.4});
 return S;
}
function mkUnit(S,side,d,lv,mult){
 const m=side===1?1+.25*(lv-1):1;
 const hp=side===1?d.hp*m:d.tr==='tetsu'?d.hp*(1+(mult-1)*.35):d.hp*mult,atk=side===1?d.atk*m:d.atk*(1+(mult-1)*.6);
 const kbs=[];for(let k=d.kb-1;k>=1;k--)kbs.push(k/d.kb);
 return {side,d,hp,max:hp,atk,x:side===1?S.pc.x-38:S.ec.x+40,z:2+Math.random()*16,dir:side===1?-1:1,st:'walk',ph:Math.random()*2,p:-1,hit:false,cd:0,kbs,kbT:0,vx:0,fl:0,dt:0,t:Math.random()*5,id:++S.uid,frz:0};
}
function spawnAlly(S,i){
 if(S.over)return false;const d=UNITS[i];
 if(!S.demo&&(!unlocked(i)||S.cool[i]>0||S.money<d.cost||S.ally.length>=45)){sfx('no');return false}
 if(!S.demo){S.money-=d.cost;S.cool[i]=d.cd}
 const u=mkUnit(S,1,d,S.demo?1:save.lv[i]);S.ally.push(u);puff(S,u.x,u.z);sfx('pop');return true;
}
function spawnFoe(S,k,m){
 const d=FOES[k];if(!d)return;if(!d.boss&&S.foe.filter(u=>u.st!=='dead').length>=(S.demo?9:16))return;
 const u=mkUnit(S,-1,d,1,S.st.mult*(m||1));S.foe.push(u);
 if(d.boss){banner('ボス あらわる！',true);sfx('boss');S.shake=8;
  // ボスの しょうげきは: みかたを まとめて うしろへ
  S.fx.push({k:'wave',x:u.x,y:-40,t:0,life:.9,r:60});setTimeout(()=>sfx('wave'),250);
  for(const a of S.ally){if(a.st==='dead')continue;a.st='kb';a.kbT=.6;a.vx=170;a.p=-1}}
}
function reach(u,o){return u.d.range+o.d.size*.35}
function findTarget(S,u){
 const opp=u.side===1?S.foe:S.ally;let best=null,bd=1e9;
 for(const o of opp){if(o.st==='dead')continue;const d=(o.x-u.x)*u.dir;if(d<-12)continue;if(d<=reach(u,o)&&d<bd){bd=d;best=o}}
 const c=u.side===1?S.ec:S.pc,dc=(c.x-u.x)*u.dir-30;
 return {o:best,castle:dc<=u.d.range,c};
}
function hitArea(S,side,x,dir,range,dmg,area,src){
 const opp=side===1?S.foe:S.ally;let best=null,bd=1e9;
 for(const o of opp){if(o.st==='dead')continue;const d=(o.x-x)*dir;if(d>=-14&&d<=range+o.d.size*.35){if(area)damage(S,o,dmg,dir,src);else if(d<bd){bd=d;best=o}}}
 if(best)damage(S,best,dmg,dir,src);
 const c=side===1?S.ec:S.pc,dc=(c.x-x)*dir-30;
 if(dc<=range&&(area||!best))castleHit(S,c,dmg,side);
}
function doHit(S,u){
 if(u.d.proj){const tg=findTarget(S,u);const tx=tg.o?tg.o.x:tg.c.x;
  const pk=u.d.proj,sy=pk==='fire'?-u.d.size*.55:-u.d.size*.8;
  S.proj.push({side:u.side,k:pk,x:u.x+u.dir*u.d.size*.3,y:sy,sx:u.x+u.dir*u.d.size*.3,sy,tx,t:0,dur:pk==='arrow'?.5:pk==='fire'?.42:pk==='magic'?.32:.2,dmg:u.atk,area:!!u.d.area,z:u.z,dir:u.dir,src:u});
  sfx(pk==='arrow'?'shoot':pk==='fire'?'boom':'zap');return}
 hitArea(S,u.side,u.x,u.dir,u.d.range,u.atk,!!u.d.area,u);
 if(u.d.size>=58){S.shake=Math.min(8,S.shake+2.5);for(let i=0;i<5;i++)S.fx.push({k:'dust',x:u.x+u.dir*u.d.range*.6+(Math.random()-.5)*30,y:-4,vx:(Math.random()-.5)*60,vy:-30-Math.random()*40,t:0,life:.6,r:6+Math.random()*6})}
}
// src: こうげきした ユニット(砲なら null)
function damage(S,o,dmg,dir,src){
 if(o.st==='dead')return;
 const sd=src&&src.d;let crit=false,forceKb=false,label=null;
 if(sd&&src.side===1&&o.side===-1){
  if(sd.crit&&Math.random()<sd.crit){crit=true;dmg*=2}
  if(hasTr(o.d,sd.strong)){dmg*=1.8;label='とくい！'}
  if(sd.freeze&&hasTr(o.d,sd.freeze.tr)&&!o.d.boss&&Math.random()<sd.freeze.ch){o.frz=Math.max(o.frz,sd.freeze.t);label='とめた！';sfx('ice')}
  else if(sd.freeze&&hasTr(o.d,sd.freeze.tr)&&o.d.boss&&Math.random()<sd.freeze.ch*.5){o.frz=Math.max(o.frz,sd.freeze.t*.4);label='とめた！'}
  if(sd.kbch&&hasTr(o.d,sd.kbch.tr)&&Math.random()<sd.kbch.ch)forceKb=true;
 }
 if(sd&&src.side===-1&&o.side===1&&hasTr(sd,o.d.strong))dmg*=.5;
 if(o.d.tr==='tetsu'&&src&&!crit)dmg=1;
 o.hp-=dmg;o.fl=.1;
 S.fx.push({k:'spark',x:o.x-dir*o.d.size*.3,y:-o.d.size*.55+o.z*.2,z:o.z,t:0,life:.25,r:o.d.size*.45,crit});
 if(crit){S.fx.push({k:'txt',x:o.x,y:-o.d.size-20,t:0,life:.8,txt:'クリティカル！',col:'#ff6b6b'});sfx('crit');S.shake=Math.min(6,S.shake+1.5)}
 else if(label)S.fx.push({k:'txt',x:o.x,y:-o.d.size-20,t:0,life:.8,txt:label,col:label==='とめた！'?'#9ad1ff':'#ffe066'});
 sfx('hit');
 if(o.hp<=0){die(S,o,dir);return}
 if(forceKb||(o.kbs.length&&o.hp/o.max<o.kbs[0])){while(o.kbs.length&&o.hp/o.max<o.kbs[0])o.kbs.shift();o.st='kb';o.kbT=.5;o.vx=dir*(o.d.boss?55:115);o.p=-1;if(forceKb&&!label)S.fx.push({k:'txt',x:o.x,y:-o.d.size-20,t:0,life:.8,txt:'ふっとばし！',col:'#ffb703'})}
}
function die(S,o,dir){
 o.st='dead';o.dt=0;o.vx=dir*150;o.p=-1;
 if(o.side===-1){if(!S.over&&!S.demo){S.money=Math.min(W_MAX[S.wl-1],S.money+o.d.coin);S.fx.push({k:'txt',x:o.x,y:-o.d.size-14,t:0,life:1,txt:'+'+o.d.coin});sfx('coin')}S.kills++;
  for(let i=0;i<7;i++)S.fx.push({k:'shard',x:o.x,y:-o.d.size*.5,z:o.z,vx:(Math.random()-.5)*160+dir*60,vy:-80-Math.random()*120,t:0,life:.8,r:3+Math.random()*5,col:o.d.col,a:Math.random()*6})}
 else{S.fx.push({k:'soul',x:o.x,y:-o.d.size*.6,z:o.z,t:0,life:1.1,r:o.d.size*.22});sfx('poof')}
}
function castleHit(S,c,dmg,side){
 if(S.over)return;c.fl=.12;
 if(S.demo){return}
 c.hp=Math.max(0,c.hp-dmg);S.shake=Math.min(7,S.shake+1.2);sfx('thud');
 if(c===S.ec){
  S.st.rush.forEach((r,i)=>{if(!S.rush[i]&&c.hp/c.max<r.at){S.rush[i]=true;for(const [k,dl,m] of r.list)S.queue.push({k,t:dl,m});if(!r.list.some(l=>FOES[l[0]].boss)){banner('てきが おこった！',true);sfx('rush')}}});
  if(c.hp<=0)endBattle(S,'win');
 }else if(c.hp<=0)endBattle(S,'lose');
}
function fireCannon(S){
 if(S.over||S.cannon<1)return;S.cannon=0;S.cannonReady=false;S.beam={t:0,hit:new Set()};S.shake=10;sfx('beam');
}
function puff(S,x,z){for(let i=0;i<5;i++)S.fx.push({k:'dust',x:x+(Math.random()-.5)*20,y:-4,z,vx:(Math.random()-.5)*50,vy:-20-Math.random()*30,t:0,life:.45,r:5+Math.random()*5})}
function upUnit(S,u,dt){
 u.fl=Math.max(0,u.fl-dt);u.t+=dt;
 if(u.st==='dead'){u.dt+=dt;u.x+=u.vx*dt;u.vx*=.95;return}
 if(u.frz>0){u.frz-=dt;u.p=-1;if(u.st==='walk')u.st='idle';return}
 if(u.st==='kb'){u.kbT-=dt;u.x+=u.vx*dt;u.vx*=.94;u.x=Math.max(S.ec.x+10,Math.min(S.pc.x-10,u.x));if(u.kbT<=0){u.st='walk';u.cd=Math.max(u.cd,.2)}return}
 u.cd-=dt;
 if(u.p>=0){u.p+=dt/(u.d.at||.5);if(!u.hit&&u.p>=.5){u.hit=true;doHit(S,u)}if(u.p>=1)u.p=-1;return}
 const tg=findTarget(S,u);
 if(tg.o||tg.castle){u.st='idle';if(u.cd<=0&&!S.over){u.p=0;u.hit=false;u.cd=u.d.rate}}
 else{u.st='walk';u.ph+=dt*Math.min(2.2,u.d.spd/28);u.x+=u.dir*u.d.spd*dt}
}
function step(S,dt){
 S.t+=dt;
 if(!S.over){
  if(!S.demo){S.money=Math.min(W_MAX[S.wl-1],S.money+W_RATE[S.wl-1]*dt);for(let i=0;i<S.cool.length;i++)S.cool[i]=Math.max(0,S.cool[i]-dt);
   const was=S.cannon>=1;S.cannon=Math.min(1,S.cannon+dt/cannonTime());if(!was&&S.cannon>=1){sfx('ready')}}
  const esc=S.t<60?1.7-S.t/60*.7:S.t>150?.8:S.t>90?.9:1;
  S.st.spawn.forEach((sp,i)=>{S.spT[i]-=dt;if(S.spT[i]<=0){spawnFoe(S,sp[0]);S.spT[i]=sp[2]*esc*(.8+Math.random()*.4)*(S.demo?1.3:1)}});
  for(const q of S.queue)q.t-=dt;for(const q of S.queue.filter(q=>q.t<=0))spawnFoe(S,q.k,q.m);S.queue=S.queue.filter(q=>q.t>0);
  if(S.demo){S.demoT-=dt;if(S.demoT<=0&&S.ally.length<10){const pool=[0,1,2,3,4,5,7,9,10].filter(i=>i<2||Math.random()<.5);spawnAlly(S,pool[Math.floor(Math.random()*pool.length)]);S.demoT=1.2+Math.random()*1.8}
   if(S.foe.length>9)S.spT=S.spT.map(t=>Math.max(t,3))}
 }else S.endT+=dt;
 for(const u of S.ally)upUnit(S,u,dt);for(const u of S.foe)upUnit(S,u,dt);
 for(const pr of S.proj){pr.px=pr.x;pr.py=pr.y;pr.t+=dt;const k=Math.min(1,pr.t/pr.dur);pr.x=lerp(pr.sx,pr.tx,k);pr.y=pr.k==='arrow'?lerp(pr.sy,-14,k)-Math.sin(k*Math.PI)*70:pr.k==='fire'?lerp(pr.sy,-18,k)-Math.sin(k*Math.PI)*30:lerp(pr.sy,-20,k);
  if(pr.t>=pr.dur&&!pr.done){pr.done=true;const opp=pr.side===1?S.foe:S.ally;let best=null,bd=1e9;
   for(const o of opp){if(o.st==='dead')continue;const dd=Math.abs(o.x-pr.tx);if(dd<=(pr.k==='fire'?48:34)){if(pr.area)damage(S,o,pr.dmg,pr.dir,pr.src);else if(dd<bd){bd=dd;best=o}}}
   if(best)damage(S,best,pr.dmg,pr.dir,pr.src);const c=pr.side===1?S.ec:S.pc;if(Math.abs(c.x-pr.tx)<=48)castleHit(S,c,pr.dmg,pr.side);
   S.fx.push({k:'ring',x:pr.tx,y:-12,z:pr.z,t:0,life:.3,r:pr.k==='fire'?46:28,col:pr.k==='zap'?'#fff36b':pr.k==='fire'?'#ff9f1c':pr.k==='magic'?'#9ad1ff':'#ffffff'})}}
 S.proj=S.proj.filter(p=>!p.done);
 if(S.beam){const b=S.beam;b.t+=dt;const front=S.pc.x-40-560*Math.min(1,b.t/.8);
  for(const o of S.foe){if(o.st==='dead'||b.hit.has(o.id))continue;if(o.x>=front){b.hit.add(o.id);const before=o.hp;damage(S,o,cannonDmg()*(o.d.boss?.6:1),-1);if(o.st!=='dead'&&before>0){o.st='kb';o.kbT=.55;o.vx=-(o.d.boss?60:150);o.p=-1}}}
  if(b.t>1.1)S.beam=null}
 for(const f of S.fx){f.t+=dt;if(f.vx!==undefined){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=(f.k==='shard'?420:-10)*dt}}
 S.fx=S.fx.filter(f=>f.t<f.life);
 S.ally=S.ally.filter(u=>!(u.st==='dead'&&u.dt>.7));S.foe=S.foe.filter(u=>!(u.st==='dead'&&u.dt>.7));
 S.pc.fl=Math.max(0,S.pc.fl-dt);S.ec.fl=Math.max(0,S.ec.fl-dt);S.shake*=Math.pow(.02,dt);
 if(S.over&&S.endT>2.2&&!S.shown){S.shown=true;if(!S.demo)showResult(S)}
}
function endBattle(S,res){
 S.over=res;S.endT=0;S.beam=null;
 const losers=res==='win'?S.foe:S.ally;for(const u of losers)if(u.st!=='dead')die(S,u,res==='win'?-1:1);
 S.queue=[];S.shake=12;bgmStop();
 setTimeout(()=>sfx(res==='win'?'win':'lose'),300);
 banner(res==='win'?'しょうり！':'まけちゃった…',res!=='win');
}

/* ===== えがく ===== */
function resize(){
 const r=cv.getBoundingClientRect();FW=Math.max(1,r.width);FH=Math.max(1,r.height);DPR=Math.min(2,window.devicePixelRatio||1);
 cv.width=Math.round(FW*DPR);cv.height=Math.round(FH*DPR);
 const mr=mini.getBoundingClientRect();mini.width=Math.round(mr.width*DPR);mini.height=Math.round(mr.height*DPR);
 calcView();
}
function calcView(){
 if(!B)return;const land=FW>FH*1.25;groundY=FH*(mode==='battle'?(land?.72:.8):.6);
 const needH=mode==='battle'?300:300;
 let sc=zoomFar&&mode==='battle'?FW/(B.len+60):FW/(land?520:400);
 sc=Math.min(sc,groundY/needH*(zoomFar?1.6:1));if(!zoomFar)sc=Math.max(sc,.55);
 scale=sc;viewW=FW/scale;clampCam();
}
function clampCam(){if(!B)return;const lo=-40,hi=B.len+40-viewW;camX=hi<lo?(B.len-viewW)/2:Math.max(lo,Math.min(hi,camX))}
function render(S){
 const c=cx,th=S.th;c.setTransform(DPR,0,0,DPR,0,0);
 const sk=c.createLinearGradient(0,0,0,groundY);sk.addColorStop(0,th.sky[0]);sk.addColorStop(1,th.sky[1]);c.fillStyle=sk;c.fillRect(0,0,FW,FH);
 if(th.moon)for(const s of S.stars){c.globalAlpha=.5+.5*Math.sin(S.t*2+s.x*40);c.fillStyle='#fff';c.beginPath();c.arc(s.x*FW,s.y*groundY,s.r,0,7);c.fill()}c.globalAlpha=1;
 const sunX=FW*.78-camX*scale*.03,sunY=groundY*.22;c.fillStyle=th.sun;c.globalAlpha=.35;c.beginPath();c.arc(sunX,sunY,46,0,7);c.fill();c.globalAlpha=1;c.beginPath();c.arc(sunX,sunY,30,0,7);c.fill();
 if(th.moon){c.fillStyle=th.sky[0];c.beginPath();c.arc(sunX+12,sunY-8,26,0,7);c.fill()}
 for(const cl of S.clouds){const x=((cl.x+S.t*6-camX*.12)%1700+1700)%1700-150,y=groundY*cl.y,s=cl.s*scale*1.2;c.fillStyle=th.moon?'rgba(200,200,255,.18)':'rgba(255,255,255,.88)';c.beginPath();c.ellipse(x,y,40*s,14*s,0,0,7);c.ellipse(x-18*s,y-6*s,18*s,14*s,0,0,7);c.ellipse(x+12*s,y-10*s,22*s,17*s,0,0,7);c.fill()}
 hills(c,.25,th.h1,95,55,170,1.3);hills(c,.5,th.h2,60,22,120,4.1);
 if(th.deco==='lava'){c.fillStyle='rgba(255,120,40,.35)';c.beginPath();c.ellipse(FW*.3-camX*scale*.25,groundY-80*scale,90,30,0,0,7);c.fill()}
 c.fillStyle=th.g;c.fillRect(0,groundY-8*scale,FW,FH);c.fillStyle=th.dirt;c.fillRect(0,groundY+32*scale,FW,FH);
 c.fillStyle=shade(th.g,.25);c.fillRect(0,groundY-8*scale,FW,3*scale);c.fillStyle=shade(th.dirt,-.2);c.fillRect(0,groundY+32*scale,FW,3*scale);
 // せかい座標
 const sh=S.shake>.3?(Math.random()-.5)*S.shake:0,shy=S.shake>.3?(Math.random()-.5)*S.shake*.6:0;
 c.setTransform(DPR*scale,0,0,DPR*scale,(-camX*scale+sh)*DPR,(groundY+shy)*DPR);
 for(const d of S.deco){if(d.x<camX-30||d.x>camX+viewW+30)continue;drawDeco(c,th.deco,d,S.t)}
 for(const [cs,me] of [[S.ec,false],[S.pc,true]]){c.save();c.beginPath();c.rect(cs.x-160,-420,320,428);c.clip();c.translate(cs.x,0);
  drawCastle(c,me,cs.hp/cs.max,cs.fl,S.over===(me?'lose':'win')?Math.min(1,S.endT/1.5):0);c.restore();
  if(!S.demo){const ty=-236,txt=Math.ceil(cs.hp)+'/'+cs.max;c.font='900 '+(zoomFar?30:19)+'px "M PLUS Rounded 1c",sans-serif';c.textAlign='center';c.lineWidth=zoomFar?7:5;c.strokeStyle=OUT;c.lineJoin='round';c.strokeText(txt,cs.x,ty);c.fillStyle=me?'#fff':'#ffe0f0';c.fillText(txt,cs.x,ty);
   const bw=96,by=ty+8;c.fillStyle='#1c110a';c.fillRect(cs.x-bw/2,by,bw,8);c.fillStyle=me?'#ffb703':'#b48cff';c.fillRect(cs.x-bw/2+1.5,by+1.5,(bw-3)*Math.max(0,cs.hp/cs.max),5)}}
 const all=S.ally.concat(S.foe).sort((a,b)=>a.z-b.z);
 for(const u of all){if(u.x<camX-120||u.x>camX+viewW+120)continue;
  c.save();c.translate(u.x,u.z);
  c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(0,0,u.d.size*.42,u.d.size*.1,0,0,7);c.fill();
  let hop=0;if(u.st==='kb')hop=Math.sin((1-u.kbT/.5)*Math.PI)*22;if(u.st==='dead'){hop=Math.sin(Math.min(1,u.dt/.7)*Math.PI)*30;c.globalAlpha=Math.max(0,1-u.dt/.7)}
  c.translate(0,-hop);if(u.st==='dead')c.rotate(u.dir*-u.dt*3);
  const a={p:u.p,ph:u.ph,walk:u.st==='walk',fl:u.fl,t:u.t,dead:u.st==='dead'||u.st==='kb'};
  if(u.side===1)drawAlly(c,u.d,a);else drawFoe(c,u.d,a);
  if(u.frz>0&&u.st!=='dead'){const w=u.d.size*1.05,h=u.d.size*1.15;c.globalAlpha=.55;c.fillStyle='#bfe8ff';rr(c,-w/2,-h-4,w,h,6);c.fill();c.globalAlpha=1;c.lineWidth=2;c.strokeStyle='#6fb7e8';c.stroke();c.strokeStyle='#fff';c.beginPath();c.moveTo(-w*.3,-h);c.lineTo(-w*.1,-h*.7);c.stroke()}
  c.restore();
  if(u.d.boss&&u.st!=='dead'){const w=110;c.fillStyle='#1c110a';c.fillRect(u.x-w/2,u.z-u.d.size*1.4,w,9);c.fillStyle='#e01e37';c.fillRect(u.x-w/2+1.5,u.z-u.d.size*1.4+1.5,(w-3)*Math.max(0,u.hp/u.max),6)}
 }
 for(const pr of S.proj){c.save();c.translate(pr.x,pr.y+pr.z);
  if(pr.k==='arrow'){c.rotate(pr.px===undefined?(pr.dir>0?0:Math.PI):Math.atan2(pr.y-pr.py,pr.x-pr.px));c.lineWidth=2.4;c.strokeStyle='#8d5a3b';c.beginPath();c.moveTo(-14,0);c.lineTo(10,0);c.stroke();c.beginPath();c.moveTo(14,0);c.lineTo(8,-4);c.lineTo(8,4);c.closePath();c.fillStyle='#dfe6ee';c.fill();c.fillStyle='#ffd166';c.fillRect(-16,-3,5,6)}
  else if(pr.k==='magic'){c.fillStyle='rgba(154,209,255,.45)';c.beginPath();c.arc(0,0,13,0,7);c.fill();starP(c,0,0,9,'#e8f6ff',1.6)}
  else if(pr.k==='fire'){c.fillStyle='rgba(255,120,30,.5)';c.beginPath();c.arc(0,0,20,0,7);c.fill();c.fillStyle='#ffb703';c.beginPath();c.arc(0,0,12,0,7);c.fill();c.fillStyle='#fff3a0';c.beginPath();c.arc(-3,-2,6,0,7);c.fill()}
  else{c.strokeStyle='#fff36b';c.lineWidth=4;c.beginPath();c.moveTo(-12,-6);c.lineTo(0,4);c.lineTo(4,-4);c.lineTo(14,6);c.stroke();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke()}
  c.restore()}
 if(S.beam){const b=S.beam,k=Math.min(1,b.t/.8),x1=S.pc.x-40,x0=x1-560*k,al=b.t<.8?1:Math.max(0,1-(b.t-.8)/.3);
  c.globalAlpha=al;const g=c.createLinearGradient(0,-110,0,10);g.addColorStop(0,'rgba(255,240,150,0)');g.addColorStop(.5,'rgba(255,220,90,.85)');g.addColorStop(1,'rgba(255,255,255,.95)');c.fillStyle=g;c.fillRect(x0,-110,x1-x0,120);
  c.fillStyle='#fff';c.beginPath();c.ellipse(x0,-50,26,62,0,0,7);c.fill();c.globalAlpha=1}
 for(const f of S.fx){const k=f.t/f.life;c.globalAlpha=1-k;
  if(f.k==='spark'){c.strokeStyle=f.crit?'#ff6b6b':'#fff7c2';c.lineWidth=f.crit?5:3;c.beginPath();for(let i=0;i<6;i++){const an=i*Math.PI/3+f.x;c.moveTo(f.x+Math.cos(an)*f.r*.2,f.y+Math.sin(an)*f.r*.2);c.lineTo(f.x+Math.cos(an)*f.r*(.4+k*.6),f.y+Math.sin(an)*f.r*(.4+k*.6))}c.stroke()}
  else if(f.k==='dust'){c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(f.x,f.y+(f.z||0),f.r*(1+k),0,7);c.fill()}
  else if(f.k==='shard'){c.save();c.translate(f.x,f.y+(f.z||0));c.rotate(f.a+f.t*10);c.fillStyle=f.col;c.fillRect(-f.r,-f.r,f.r*2,f.r*2);c.lineWidth=1.5;c.strokeStyle=OUT;c.strokeRect(-f.r,-f.r,f.r*2,f.r*2);c.restore()}
  else if(f.k==='soul'){const y=f.y+(f.z||0)-k*50;c.fillStyle='#fff';c.beginPath();c.arc(f.x+Math.sin(k*10)*4,y,f.r,0,7);c.fill();c.strokeStyle='#ffd166';c.lineWidth=2;c.beginPath();c.ellipse(f.x+Math.sin(k*10)*4,y-f.r*1.3,f.r*.8,f.r*.25,0,0,7);c.stroke()}
  else if(f.k==='ring'){c.strokeStyle=f.col;c.lineWidth=3;c.beginPath();c.ellipse(f.x,f.y+(f.z||0),f.r*(.3+k),f.r*(.15+k*.4),0,0,7);c.stroke()}
  else if(f.k==='txt'){c.font='900 16px "M PLUS Rounded 1c",sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle=OUT;const y=f.y-k*30;c.strokeText(f.txt,f.x,y);c.fillStyle=f.col||'#ffd23f';c.fillText(f.txt,f.x,y)}
  else if(f.k==='wave'){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=6;c.beginPath();c.ellipse(f.x+k*300,-30,30+k*40,60+k*30,0,-1.3,1.3);c.stroke();c.strokeStyle='rgba(180,140,255,.8)';c.lineWidth=3;c.beginPath();c.ellipse(f.x+k*260,-30,22+k*30,50+k*25,0,-1.3,1.3);c.stroke()}
 }c.globalAlpha=1;
 if(S.over==='win'||S.over==='lose'){const cs=S.over==='win'?S.ec:S.pc;if(S.endT<1.6&&Math.random()<.6)S.fx.push({k:'dust',x:cs.x+(Math.random()-.5)*100,y:-Math.random()*90,vx:(Math.random()-.5)*40,vy:-20,t:0,life:.8,r:10+Math.random()*12})}
 c.setTransform(DPR,0,0,DPR,0,0);
}
function hills(c,par,col,amp,base,wl,seed){
 c.fillStyle=col;c.beginPath();c.moveTo(0,FH);
 for(let sx=0;sx<=FW+8;sx+=8){const wx=camX*par+sx/scale;const y=groundY-(base+amp*(Math.sin(wx/wl+seed)*.55+Math.sin(wx/(wl*.43)+seed*2)*.3+.2))*scale*.8;c.lineTo(sx,y)}
 c.lineTo(FW,FH);c.closePath();c.fill();
}
function drawDeco(c,kind,d,t){
 const x=d.x,y=d.z-8;
 if(kind==='grass'||kind==='flower'||kind==='night'){c.strokeStyle=kind==='night'?'#24483a':'#4f9a3a';c.lineWidth=2;c.beginPath();c.moveTo(x-4,y);c.lineTo(x-6,y-8);c.moveTo(x,y);c.lineTo(x,y-10);c.moveTo(x+4,y);c.lineTo(x+6,y-7);c.stroke();
  if(kind==='flower'&&d.k>.4){const cols=['#ff6b9a','#ffd23f','#ffffff','#b28dff'];c.fillStyle=cols[Math.floor(d.k*10)%4];for(let i=0;i<5;i++){c.beginPath();c.arc(x+Math.cos(i*1.26)*3.5,y-12+Math.sin(i*1.26)*3.5,2.6,0,7);c.fill()}c.fillStyle='#ffb000';c.beginPath();c.arc(x,y-12,2,0,7);c.fill()}
  if(kind==='night'&&d.k>.8){c.fillStyle='rgba(220,255,140,'+(.4+.4*Math.sin(t*3+d.x))+')';c.beginPath();c.arc(x,y-24-Math.sin(t+d.x)*6,2.4,0,7);c.fill()}}
 else if(kind==='shell'){if(d.k>.5){c.fillStyle=d.k>.75?'#ffb4a2':'#fff';c.beginPath();c.arc(x,y,4,Math.PI,0);c.fill()}else{c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x-6,y+2,12,2)}}
 else if(kind==='snow'){c.fillStyle='#fff';c.beginPath();c.arc(x,y,5+d.k*4,Math.PI,0);c.fill();c.fillStyle='rgba(255,255,255,.9)';const sy=((t*20+d.x*3)%240)-200;c.beginPath();c.arc(x+Math.sin(t+d.x)*8,sy,1.8,0,7);c.fill()}
 else if(kind==='rock'){if(d.k>.5){c.fillStyle='#6f7d8f';c.beginPath();c.moveTo(x-7,y+3);c.lineTo(x-3,y-6);c.lineTo(x+5,y-4);c.lineTo(x+8,y+3);c.closePath();c.fill()}else{c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x-5,y+2,10,2)}}
 else if(kind==='cloud'){if(d.k>.6){c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(x,y,6,0,7);c.arc(x+7,y+1,5,0,7);c.arc(x-7,y+1,4,0,7);c.fill()}}
 else if(kind==='lava'){if(d.k>.55){c.fillStyle='rgba(255,'+Math.round(110+60*Math.sin(t*3+d.x))+',40,.9)';c.fillRect(x-7,y,14,3)}else{c.fillStyle='#3a2420';c.beginPath();c.moveTo(x-6,y+2);c.lineTo(x,y-7);c.lineTo(x+6,y+2);c.fill()}}
}
function renderMini(S){
 const w=mini.width,h=mini.height,c=mx;c.setTransform(1,0,0,1,0,0);c.fillStyle='#2a1a0e';c.fillRect(0,0,w,h);
 const k=w/(S.len+40),ox=20*k;c.fillStyle='#4a3020';c.fillRect(0,h*.45,w,h*.2);
 c.fillStyle='rgba(255,255,255,.18)';c.fillRect(ox+camX*k,1,viewW*k,h-2);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=DPR;c.strokeRect(ox+camX*k,1,viewW*k,h-2);
 c.fillStyle='#8b7be0';c.fillRect(ox+(S.ec.x-14)*k,h*.2,28*k+2,h*.6);c.fillStyle='#ff7a2f';c.fillRect(ox+(S.pc.x-14)*k,h*.2,28*k+2,h*.6);
 for(const u of S.foe){if(u.st==='dead')continue;c.fillStyle=u.d.boss?'#ff2244':'#e0a0ff';c.fillRect(ox+u.x*k-1.5*DPR,h*.38,3*DPR,h*.34)}
 for(const u of S.ally){if(u.st==='dead')continue;c.fillStyle='#ffe066';c.fillRect(ox+u.x*k-1.5*DPR,h*.38,3*DPR,h*.34)}
}

/* ===== がめん UI ===== */
let ubs=[],page=0;
function iconCanvas(cvs,i,foe){
 const r=cvs.getBoundingClientRect(),w=Math.max(28,r.width||64),h=Math.max(26,r.height||56);cvs.width=w*DPR;cvs.height=h*DPR;
 const c=cvs.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,w,h);
 const d=foe?FOES[i]:UNITS[i],ext=d.id==='yari'?1.5:d.id==='deka'||d.id==='ryu'?1.3:d.id==='fuwa'?1.25:1.1;
 const sc=Math.min(1.3,(h*.78)/(d.size*(d.id==='mahou'?1.6:1.35)),(w*.9)/(d.size*ext*1.25));
 c.translate(w/2+(d.id==='yari'?d.size*.45*sc:0)-(d.id==='ryu'||d.id==='fuwa'?d.size*.18*sc:0),h*.94);c.scale(sc,sc);
 if(foe)drawFoe(c,d,{p:-1,ph:0,t:0});else drawAlly(c,d,{p:-1,ph:0,t:0});
}
function buildUnits(){
 const box=$('#units');box.innerHTML='';ubs=[];page=0;box.classList.remove('pg2');
 for(let k=0;k<10;k++){const i=save.team[k];const b=document.createElement('button');b.className='ub';
  if(i>=0&&i<UNITS.length&&unlocked(i)){b.innerHTML='<canvas></canvas><i class="cool"></i><span class="cost"><i class="coin"></i><b></b></span><i class="cbar"></i>';b.querySelector('.cost b').textContent=UNITS[i].cost;b.setAttribute('aria-label',UNITS[i].name+' '+UNITS[i].cost);
   b.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(B&&!paused&&mode==='battle')spawnAlly(B,i)});ubs.push({b,i,k,bar:b.querySelector('.cbar'),last:''})}
  else{b.className='ub empty';b.disabled=true;b.setAttribute('aria-label','あき')}
  box.appendChild(b)}
 requestAnimationFrame(drawUnitIcons);
}
function drawUnitIcons(){for(const u of ubs)iconCanvas(u.b.querySelector('canvas'),u.i)}
let uiCache={};
function updateUI(S){
 const set=(k,v,fn)=>{if(uiCache[k]!==v){uiCache[k]=v;fn(v)}};
 set('money',Math.floor(S.money),v=>$('#money').textContent=v);
 set('max',W_MAX[S.wl-1],v=>$('#moneyMax').textContent='/'+v);
 const wmax=S.wl>=W_RATE.length,wc=wmax?0:W_COST[S.wl-1],can=!wmax&&S.money>=wc;
 set('wl',S.wl+'/'+can,()=>{$('#wTxt').textContent=wmax?'MAX':'Lv'+S.wl;$('#wCost').textContent=wmax?'さいだい':wc;const w=$('#walletBtn');w.classList.toggle('off',!wmax&&!can);w.classList.toggle('can',can)});
 set('cn',Math.floor(S.cannon*100),v=>{const b=$('#cannonBtn');if(b.style.setProperty)b.style.setProperty('--p',v);b.classList.toggle('full',v>=100);$('#cTxt').textContent=v>=100?'はっしゃ！':'まるっこ砲';$('#cSub').textContent=v>=100?'':v+'%'});
 for(const u of ubs){const d=UNITS[u.i],cool=S.cool[u.i]/d.cd,poor=S.money<d.cost;const key=Math.round(cool*50)+'/'+poor;
  if(u.last!==key){u.last=key;u.bar.style.width=(cool>0?(1-cool)*100:0)+'%';u.b.classList.toggle('cooling',cool>0);u.b.classList.toggle('poor',poor);u.b.classList.toggle('ready',!poor&&cool<=0)}}
}
let banT=null;
function banner(txt,red){const b=$('#banner');b.textContent=txt;b.className='';void b.offsetWidth;b.className='show'+(red?' red':'');clearTimeout(banT);banT=setTimeout(()=>b.className='',1700)}
function show(id){for(const o of document.querySelectorAll('.ov'))o.classList.toggle('on',o.id===id);}
function syncCounts(){$('#tStars').textContent=save.stars;$('#tBalls').textContent=save.balls;document.querySelectorAll('.sv').forEach(e=>e.textContent=save.stars);document.querySelectorAll('.bv').forEach(e=>e.textContent=save.balls)}
function goTitle(){mode='title';paused=false;app.classList.remove('battle');show('title');B=newBattle(Math.min(save.cleared,STAGES.length-1)%W1,true);camX=B.len*.35;syncCounts();syncToggles();requestAnimationFrame(()=>{resize()});bgmStop();if(AC)bgmStart(104,'triangle')}
const tl=l=>l.map(t=>TRN[t]).join('・');
function abil(d){const a=[];
 if(d.strong)a.push(tl(d.strong)+'に とくい');
 if(d.freeze)a.push(tl(d.freeze.tr)+'を とめる');
 if(d.kbch)a.push(tl(d.kbch.tr)+'を ふっとばす');
 if(d.crit)a.push('クリティカル '+Math.round(d.crit*100)+'%');
 return a}
function stageFoes(st){const ks=[];for(const s of st.spawn)if(!ks.includes(s[0]))ks.push(s[0]);for(const r of st.rush)for(const l of r.list)if(!ks.includes(l[0]))ks.push(l[0]);return ks}
let curW=0;
function goStages(w){
 mode='stages';show('stages');syncCounts();
 if(w===undefined)w=save.lastW||0;if(w===1&&save.cleared<W1)w=0;curW=w;save.lastW=w;
 const T=$('#wTabs');T.innerHTML='';
 ['せかい1 まるっこ平原','せかい2 カクカク大陸'].forEach((n,k)=>{const b=document.createElement('button');b.className='tab'+(k===w?' on':'');b.textContent=n;
  if(k===1&&save.cleared<W1){b.disabled=true;b.textContent='せかい2 (せかい1を クリアで)'}else b.addEventListener('click',()=>{sfx('tap');goStages(k)});T.appendChild(b)});
 const L=$('#stageList');L.innerHTML='';
 for(let i=w*W1;i<Math.min(STAGES.length,(w+1)*W1);i++){const st=STAGES[i],lock=i>save.cleared,clr=i<save.cleared;const b=document.createElement('button');b.className='sc'+(lock?' lock':'');
  const th=THEMES[st.theme];
  b.innerHTML='<span class="num"></span><span><h3></h3><p></p><span class="foes"></span></span><span class="rw"></span>';
  const n=b.querySelector('.num');n.textContent=i-w*W1+1;n.style.background='linear-gradient('+th.sky[0]+','+th.g+')';
  b.querySelector('h3').textContent=lock?'？？？':st.name;
  b.querySelector('p').textContent=lock?'まえの ステージを クリアしよう':st.sub+'  (城 '+st.castle+')';
  const rw=b.querySelector('.rw');
  if(!lock){rw.innerHTML=(clr?'<i class="crown"></i><br>':'')+'<i class="star"></i> <b></b>';rw.querySelector('b').textContent=st.reward;
   if(save.best[i]){const s=document.createElement('div');s.style.cssText='font-size:11px;color:#6b4a30';s.textContent='ベスト '+fmt(save.best[i]);rw.appendChild(s)}
   const F=b.querySelector('.foes'),ks=stageFoes(st),trs=[];
   for(const k of ks){const c2=document.createElement('canvas');F.appendChild(c2);requestAnimationFrame(()=>iconCanvas(c2,k,true));if(FOES[k].tr&&!trs.includes(FOES[k].tr))trs.push(FOES[k].tr)}
   for(const t of trs){const e=document.createElement('span');e.className='tb '+t;e.textContent=TRN[t];e.style.alignSelf='center';F.appendChild(e)}
   b.addEventListener('click',()=>{audio();sfx('tap');startBattle(i)})}
  L.appendChild(b)}
}
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function goTeam(msg){
 mode='team';show('team');
 const rows=[$('#tRow1'),$('#tRow2')];rows.forEach(r=>r.innerHTML='');
 save.team.forEach((i,k)=>{const b=document.createElement('button');const ok=i>=0&&i<UNITS.length&&unlocked(i);b.className='ts'+(ok?'':' empty');
  if(ok){b.innerHTML='<canvas></canvas><span class="x">×</span>';b.setAttribute('aria-label',UNITS[i].name+'を はずす');
   b.addEventListener('click',()=>{if(teamUnits().length<=1){sfx('no');goTeam('1たいは つれていこう');return}save.team[k]=-1;persist();sfx('tap');goTeam()});requestAnimationFrame(()=>iconCanvas(b.querySelector('canvas'),i))}
  else{b.disabled=true;b.setAttribute('aria-label','あき')}
  rows[k<5?0:1].appendChild(b)});
 $('#team .gnote').textContent=msg||'下の なかまを おすと 入れたり はずしたり できるよ';
 const L=$('#ownList');L.innerHTML='';
 UNITS.forEach((d,i)=>{if(!unlocked(i))return;const inT=save.team.includes(i);const b=document.createElement('button');b.className='oc'+(inT?' in':'');
  b.innerHTML='<canvas></canvas><b></b><span style="font-size:11.5px;font-weight:500"></span>';b.querySelector('b').textContent=d.name;b.querySelector('span').textContent='Lv'+save.lv[i]+'・'+d.cost;
  if(d.rar){const r=document.createElement('span');r.className='rar '+d.rar;r.textContent=d.rar;b.appendChild(r)}
  b.addEventListener('click',()=>{const k=save.team.indexOf(i);
   if(k>=0){if(teamUnits().length<=1){sfx('no');goTeam('1たいは つれていこう');return}save.team[k]=-1}
   else{const e=save.team.indexOf(-1);if(e<0){sfx('no');goTeam('わくが いっぱい。上の わくを おして はずしてね');return}save.team[e]=i}
   persist();sfx('tap');goTeam()});
  L.appendChild(b);requestAnimationFrame(()=>iconCanvas(b.querySelector('canvas'),i))});
}
function goShop(){
 mode='shop';show('shop');syncCounts();
 const L=$('#shopList');L.innerHTML='';
 const row=(icon,title,lv,desc,stats,cost,canBuy,max,onBuy,lock,rar,abs)=>{
  const r=document.createElement('div');r.className='ur'+(lock?' lock':'');r.innerHTML='<canvas></canvas><div><h3></h3><p></p><div class="stat"></div><button class="btn green"></button></div>';
  const h=r.querySelector('h3');h.textContent=title;if(rar){const l=document.createElement('span');l.className='rar '+rar;l.textContent=rar;h.appendChild(l)}if(lv){const l=document.createElement('span');l.className='lv';l.textContent='Lv'+lv;h.appendChild(l)}
  r.querySelector('p').textContent=desc;
  if(abs&&abs.length){const p2=document.createElement('div');for(const a of abs){const e=document.createElement('span');e.className='ab';e.textContent=a;p2.appendChild(e)}r.querySelector('p').after(p2)}
  const st=r.querySelector('.stat');for(const s of stats){const e=document.createElement('span');e.textContent=s;st.appendChild(e)}
  const b=r.querySelector('button');if(lock){b.remove()}else if(max){b.textContent='さいだい レベル';b.disabled=true}else{b.textContent='レベルアップ  ★'+cost;b.disabled=!canBuy;b.addEventListener('click',()=>{if(save.stars<cost)return;save.stars-=cost;onBuy();persist();sfx('up');goShop()})}
  L.appendChild(r);requestAnimationFrame(()=>icon(r.querySelector('canvas')));
 };
 UNITS.forEach((d,i)=>{const lock=!unlocked(i),m=uMult(i),c=upCost(i);
  if(lock&&d.gacha)return;
  row(cv2=>iconCanvas(cv2,i),lock?'？？？':d.name,lock?0:save.lv[i],lock?'ステージ'+d.unlock+'を クリアすると なかまに なるよ':d.desc,
   lock?[]:['たいりょく '+Math.round(d.hp*m),'こうげき '+Math.round(d.atk*m),'コスト '+d.cost,d.area?'まとめて こうげき':'1たいに こうげき'],c,save.stars>=c,save.lv[i]>=10,()=>save.lv[i]++,lock,d.rar,lock?null:abil(d))});
 const gl=GPOOL.filter(i=>!save.own[i]).length;
 if(gl){const n=document.createElement('p');n.className='gnote';n.textContent='ガチャで あと '+gl+'たいの なかまに 会えるよ';L.appendChild(n)}
 const cc=150*save.cannon;
 row(cv2=>drawIconCannon(cv2),'まるっこ砲',save.cannon,'ためて うつ 光の なみ。てきを ふっとばす。てつにも きく',['たまるまで '+cannonTime()+'秒','いりょく '+Math.round(cannonDmg())],cc,save.stars>=cc,save.cannon>=5,()=>save.cannon++);
 const kc=100*save.castle;
 row(cv2=>drawIconCastle(cv2),'みかたの城',save.castle,'城が じょうぶに なる',['たいりょく '+castleMax()],kc,save.stars>=kc,save.castle>=10,()=>save.castle++);
}
function prepIcon(cvs){const r=cvs.getBoundingClientRect(),w=r.width||72,h=r.height||64;cvs.width=w*DPR;cvs.height=h*DPR;const c=cvs.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);return [c,w,h]}
function drawIconCastle(cvs){const [c,w,h]=prepIcon(cvs);c.translate(w/2,h*.95);c.scale(.27,.27);drawCastle(c,true,1,0,0)}
function drawIconCannon(cvs){const [c,w,h]=prepIcon(cvs);const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,h*.45);g.addColorStop(0,'#fff');g.addColorStop(.4,'#ffe066');g.addColorStop(1,'rgba(255,122,47,0)');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle=OUT;c.lineWidth=2.4;c.beginPath();c.arc(w/2,h/2,h*.2,0,7);c.fillStyle='#ff7a2f';c.fill();c.stroke()}
/* ガチャ */
const GPOOL=UNITS.map((d,i)=>i).filter(i=>UNITS[i].gacha);
const BALLC=['#ff8fb8','#ffe066','#9ad1ff','#a8e6a1','#ffb36b','#c9a7ff'];
let capState=null;
function goGacha(){
 mode='gacha';show('gacha');syncCounts();
 const D=$('#dome');if(!D.children.length){for(let k=0;k<11;k++){const e=document.createElement('i');e.style.background='radial-gradient(circle at 35% 30%,#fff,'+BALLC[k%6]+' 55%)';e.style.left=(8+(k*37)%70)+'%';e.style.top=(38+((k*23)%40))+'%';D.appendChild(e)}}
 const L=$('#lineup');L.innerHTML='';
 for(const i of GPOOL){const d=UNITS[i],own=!!save.own[i];const e=document.createElement('div');e.className='oc';e.innerHTML='<canvas></canvas><b></b><span class="rar"></span>';
  e.querySelector('b').textContent=own?d.name:'？？？';const r=e.querySelector('.rar');r.className='rar '+d.rar;r.textContent=d.rar;
  const cvs=e.querySelector('canvas');if(!own)cvs.style.filter='brightness(0) opacity(.35)';L.appendChild(e);requestAnimationFrame(()=>iconCanvas(cvs,i))}
 $('#spinBtn').disabled=save.balls<5;$('#buyBtn').disabled=save.stars<600;
}
function spinGacha(){
 if(save.balls<5){sfx('no');return}save.balls-=5;
 const sr=Math.random()<.25,list=GPOOL.filter(i=>(UNITS[i].rar==='SR')===sr),i=list[Math.floor(Math.random()*list.length)];
 let tag,info;
 if(!save.own[i]){save.own[i]=1;addToTeam(i);tag='NEW!';info=UNITS[i].desc}
 else if(save.lv[i]<10){save.lv[i]++;tag='レベルアップ！ Lv'+save.lv[i];info='おなじ なかまが 出たので つよく なったよ'}
 else{save.stars+=200;tag='ほし +200';info='もう さいだい レベルなので ほしに かわったよ'}
 persist();syncCounts();
 const gm=$('#gm');gm.classList.remove('spin');void gm.offsetWidth;gm.classList.add('spin');sfx('spin');
 $('#spinBtn').disabled=true;
 setTimeout(()=>openCap(i,tag,info),750);
}
function openCap(i,tag,info){
 show('cap');const cap=$('#capsule');cap.className='';void cap.offsetWidth;cap.className='capsule '+UNITS[i].rar;cap.style.display='';
 $('#capTap').style.display='';$('#reveal').classList.remove('on');
 capState={i,tag,info,opened:false};setTimeout(()=>{if(capState&&!capState.opened)cap.classList.add('wob')},950);
}
function crackCap(){
 if(!capState||capState.opened)return;capState.opened=true;const {i,tag,info}=capState,cap=$('#capsule');
 cap.classList.remove('wob');cap.classList.add('open');sfx(UNITS[i].rar==='SR'?'fan':'open');
 setTimeout(()=>{cap.style.display='none';$('#capTap').style.display='none';
  $('#rvTag').textContent=tag;$('#rvName').innerHTML='';const nm=document.createElement('span');nm.textContent=UNITS[i].name+' ';const r=document.createElement('span');r.className='rar '+UNITS[i].rar;r.textContent=UNITS[i].rar;r.style.verticalAlign='4px';$('#rvName').append(nm,r);
  $('#rvInfo').textContent=info+(abil(UNITS[i]).length?'(' +abil(UNITS[i]).join('、')+')':'');
  $('#rvAgain').disabled=save.balls<5;$('#reveal').classList.add('on');requestAnimationFrame(()=>iconCanvas($('#rvCv'),i))},420);
}
function startBattle(i){
 if(!teamUnits().length){goTeam('なかまを 1たい いじょう 入れてね');return}
 audio();mode='battle';paused=false;app.classList.add('battle');show(null);uiCache={};
 B=newBattle(i,false);zoomFar=false;$('#zoomSign').setAttribute('d','M6 8.5h5');$('#speedBtn').textContent='×1';
 buildUnits();resize();camX=B.len;clampCam();
 $('#hint').style.opacity=1;setTimeout(()=>$('#hint').style.opacity=0,4500);
 banner(i>=W1?'せかい2 '+(i-W1+1):'しゅつじん！');bgmStop();bgmStart(i>=W1?140:132,'square');
}
function showResult(S){
 const win=S.over==='win',st=S.st;let gain,first=false,newU=[],balls=0;
 if(win){gain=st.reward;balls=1;if(S.si===save.cleared){save.cleared++;first=true;balls=5;UNITS.forEach((u,i)=>{if(!u.gacha&&u.unlock===save.cleared){newU.push(i);addToTeam(i)}})}
  if(!save.best[S.si]||S.t<save.best[S.si])save.best[S.si]=Math.round(S.t)}else gain=Math.max(10,Math.floor(st.reward*.12));
 save.stars+=gain;save.balls+=balls;persist();
 const C=$('#resCard');C.innerHTML='';
 const h=document.createElement('h2');h.className=win?'win':'lose';h.textContent=win?'しょうり！':'まけちゃった…';C.appendChild(h);
 const res=document.createElement('div');res.className='res';
 const rows=[['たおした てき',S.kills],['じかん',fmt(S.t)],['もらった ほし','+'+gain],['もっている ほし',save.stars]];
 if(balls)rows.push(['もらった まるだま','+'+balls],['もっている まるだま',save.balls]);
 for(const [a,b] of rows){const d=document.createElement('div');d.textContent=a;const bb=document.createElement('b');bb.textContent=b;d.appendChild(bb);res.appendChild(d)}
 C.appendChild(res);
 for(const i of newU){const n=document.createElement('div');n.className='newu';n.innerHTML='<canvas></canvas><div><div style="font-size:13px">あたらしい なかま！ へんせいに 入れたよ</div><b></b></div>';n.querySelector('b').textContent=UNITS[i].name;C.appendChild(n);requestAnimationFrame(()=>iconCanvas(n.querySelector('canvas'),i))}
 const note=t=>{const p=document.createElement('p');p.style.cssText='margin:0;font-size:14px;font-weight:700';p.textContent=t;C.appendChild(p)};
 if(win&&first&&S.si===W1-1)note('せかい2「カクカク大陸」が ひらいた！');
 if(win&&first&&S.si===STAGES.length-1)note('ぜんぶの ステージを クリア！ おめでとう！');
 if(save.balls>=5&&win)note('まるだまが 5こ いじょう あるよ。ガチャを まわそう！');
 if(!win)note('ほしで なかまを きょうか、ガチャで なかまを ふやすと つよく なるよ');
 const br=document.createElement('div');br.className='tr';
 const mk=(t,cls,fn)=>{const b=document.createElement('button');b.className='btn '+cls;b.textContent=t;b.addEventListener('click',()=>{audio();sfx('tap');fn()});return b};
 if(win&&S.si+1<STAGES.length){C.appendChild(mk('つぎの ステージへ','',()=>startBattle(S.si+1)))}
 else if(!win)C.appendChild(mk('もういちど','',()=>startBattle(S.si)));
 br.appendChild(mk('きょうか','blue',goShop));br.appendChild(mk('ガチャ','pink',goGacha));C.appendChild(br);
 C.appendChild(mk('ステージえらび','sub',()=>goStages(S.si>=W1?1:0)));
 show('result');
}
function setPause(on){if(mode!=='battle'||!B||B.over)return;paused=on;show(on?'pause':null);syncToggles();if(on)bgmStop();else bgmStart(B.si>=W1?140:132,'square')}
function syncToggles(){for(const id of['#sndT','#sndT2']){const e=$(id);e.textContent='こうかおん '+(save.sound?'ON':'OFF');e.classList.toggle('offt',!save.sound)}for(const id of['#bgmT','#bgmT2']){const e=$(id);e.textContent='BGM '+(save.bgm?'ON':'OFF');e.classList.toggle('offt',!save.bgm)}}

/* ===== そうさ ===== */
const tapGo=(id,fn)=>$(id).addEventListener('click',()=>{audio();sfx('tap');fn()});
tapGo('#goBtn',()=>goStages());
tapGo('#teamBtn',()=>goTeam());
tapGo('#shopBtn',goShop);
tapGo('#gachaBtn',goGacha);
tapGo('#howBtn',()=>{mode='how';show('how')});
tapGo('#stTeam',()=>goTeam());
tapGo('#teamGo',()=>goStages());
$('#spinBtn').addEventListener('click',()=>{audio();spinGacha()});
$('#buyBtn').addEventListener('click',()=>{audio();if(save.stars<600){sfx('no');return}save.stars-=600;save.balls+=5;persist();sfx('coin');goGacha()});
$('#capsule').addEventListener('click',crackCap);$('#capTap').addEventListener('click',crackCap);
$('#rvAgain').addEventListener('click',()=>{audio();goGacha();spinGacha()});
$('#rvOk').addEventListener('click',()=>{sfx('tap');goGacha()});
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>{sfx('tap');goTitle()}));
for(const id of['#sndT','#sndT2'])$(id).addEventListener('click',()=>{audio();save.sound=!save.sound;persist();syncToggles();sfx('tap')});
for(const id of['#bgmT','#bgmT2'])$(id).addEventListener('click',()=>{audio();save.bgm=!save.bgm;persist();syncToggles();if(!save.bgm)bgmStop();else if(mode==='title')bgmStart(104,'triangle')});
$('#pauseBtn').addEventListener('click',()=>{sfx('tap');setPause(true)});
$('#resumeBtn').addEventListener('click',()=>{sfx('tap');setPause(false)});
$('#retryBtn').addEventListener('click',()=>{sfx('tap');startBattle(B.si)});
$('#quitBtn').addEventListener('click',()=>{sfx('tap');bgmStop();app.classList.remove('battle');goStages(B&&B.si>=W1?1:0)});
$('#speedBtn').addEventListener('click',()=>{if(!B)return;B.speed=B.speed===1?2:1;$('#speedBtn').textContent='×'+B.speed;sfx('tap')});
$('#zoomBtn').addEventListener('click',()=>{zoomFar=!zoomFar;$('#zoomSign').setAttribute('d',zoomFar?'M6 8.5h5M8.5 6v5':'M6 8.5h5');const mid=camX+viewW/2;calcView();camX=mid-viewW/2;clampCam();sfx('tap')});
$('#pageBtn').addEventListener('click',()=>{page^=1;$('#units').classList.toggle('pg2',page===1);sfx('tap');requestAnimationFrame(drawUnitIcons)});
$('#walletBtn').addEventListener('pointerdown',e=>{e.preventDefault();audio();const S=B;if(!S||mode!=='battle'||paused||S.over)return;if(S.wl>=W_RATE.length||S.money<W_COST[S.wl-1]){sfx('no');return}S.money-=W_COST[S.wl-1];S.wl++;sfx('up');banner('さいふ Lv'+S.wl)});
$('#cannonBtn').addEventListener('pointerdown',e=>{e.preventDefault();audio();if(!B||mode!=='battle'||paused)return;if(B.cannon<1){sfx('no');return}fireCannon(B);camX=Math.max(camX,B.pc.x-viewW+40);clampCam()});
let drag=null;
cv.addEventListener('pointerdown',e=>{audio();if(mode!=='battle')return;drag={x:e.clientX,cam:camX};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;camX=drag.cam-(e.clientX-drag.x)/scale;clampCam()});
const endDrag=()=>drag=null;cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
cv.addEventListener('wheel',e=>{if(mode!=='battle')return;e.preventDefault();camX+=(e.deltaX||e.deltaY)/scale;clampCam()},{passive:false});
let mdrag=false;const miniMove=e=>{if(!B)return;const r=mini.getBoundingClientRect(),k=(e.clientX-r.left)/r.width;camX=k*(B.len+40)-20-viewW/2;clampCam()};
mini.addEventListener('pointerdown',e=>{mdrag=true;mini.setPointerCapture(e.pointerId);miniMove(e)});mini.addEventListener('pointermove',e=>{if(mdrag)miniMove(e)});mini.addEventListener('pointerup',()=>mdrag=false);
window.addEventListener('keydown',e=>{if(mode!=='battle'||!B)return;const n=parseInt(e.key,10);
 if(!isNaN(n)&&!paused){const k=n===0?9:n-1,i=save.team[k];if(i>=0&&unlocked(i)){audio();spawnAlly(B,i)}}
 else if(e.key===' '){e.preventDefault();fireCannon(B)}else if(e.key==='w'||e.key==='q'){$('#walletBtn').dispatchEvent(new Event('pointerdown'))}else if(e.key==='ArrowLeft'){camX-=60;clampCam()}else if(e.key==='ArrowRight'){camX+=60;clampCam()}else if(e.key==='Escape')setPause(!paused)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='battle'&&B&&!B.over)setPause(true);bgmStop()}});
window.addEventListener('resize',()=>{resize();if(mode==='battle')drawUnitIcons()});
document.addEventListener('pointerdown',()=>{if(!AC){audio();if(mode==='title')bgmStart(104,'triangle')}},{once:false,capture:true});

/* ===== ループ ===== */
let last=performance.now();
function frame(now){
 requestAnimationFrame(frame);
 let dt=Math.min(.05,(now-last)/1000);last=now;if(!B)return;
 if(mode==='battle'&&!paused){for(let k=0;k<B.speed;k++)step(B,dt);updateUI(B);renderMini(B);render(B)}
 else if(mode==='title'){step(B,dt);const front=B.ally.reduce((m,u)=>u.st!=='dead'?Math.min(m,u.x):m,B.pc.x);camX=lerp(camX,Math.max(front-viewW*.55,0),dt*.8);clampCam();render(B)}
}
window.__mk={get B(){return B},start:startBattle,save,step:(n,dt)=>{for(let i=0;i<n;i++)step(B,dt||1/30)},spawn:i=>spawnAlly(B,i),wallet:()=>$('#walletBtn').dispatchEvent(new Event('pointerdown')),cannon:()=>fireCannon(B),goShop,goStages,goTitle,goTeam,goGacha,spinGacha,crackCap,UNITS,STAGES,FOES};
goTitle();resize();requestAnimationFrame(frame);
// テスト(ui-check.js)から中身をのぞく入口
window.__app={get store(){return STORE},mk:window.__mk};
// 版の番号を あそびかたの いちばん下に 小さく出す
(function(){const b=document.getElementById('buildNo');if(b&&window.PWA&&PWA.build)b.textContent='ばん '+PWA.build})();
}
