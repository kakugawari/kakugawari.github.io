{
/* ===== データ ===== */
const RN=['ノーマル','レア','スーパーレア','ウルトラレア'];
const RC=['#888','#3a8fd8','#a24de0','#e8463a'];
const U={
maru:{n:'まるっこ',r:0,hp:250,atk:20,rng:140,spd:60,per:1.2,fore:.3,kb:3,cost:75,cd:2.5,d:'いちばん基本。安くてすぐ出せる'},
tate:{n:'たてっこ',r:0,hp:1000,atk:4,rng:110,spd:45,per:2,fore:.4,kb:1,cost:150,cd:4,area:1,d:'かべ役。てきの足をとめる'},
ono:{n:'おのっこ',r:0,hp:400,atk:70,rng:150,spd:70,per:1,fore:.35,kb:3,cost:200,cd:4,d:'おので、すばやく攻撃'},
noppo:{n:'のっぽっこ',r:0,hp:400,atk:100,rng:350,spd:50,per:3.5,fore:.8,kb:3,cost:400,cd:6,area:1,d:'足が長い。とおくからまとめて攻撃'},
haya:{n:'はやっこ',r:0,hp:500,atk:18,rng:140,spd:220,per:.45,fore:.12,kb:5,cost:500,cd:6,d:'とにかく足がはやい'},
tori:{n:'とりっこ',r:0,hp:500,atk:180,rng:170,spd:60,per:3,fore:.6,kb:3,cost:600,cd:8,area:1,fly:1,fh:80,d:'空からまとめて攻撃'},
sakana:{n:'さかなっこ',r:0,hp:1600,atk:230,rng:150,spd:60,per:3,fore:.6,kb:3,cost:700,cd:10,d:'がんじょうで力もち'},
toka:{n:'トカっこ',r:0,hp:1500,atk:350,rng:400,spd:50,per:4,fore:1,kb:3,cost:1000,cd:15,pj:'fire',d:'とおくまで火の玉をとばす'},
kyojin:{n:'きょじんっこ',r:0,hp:4000,atk:1000,rng:160,spd:40,per:4,fore:1,kb:3,cost:1500,cd:25,area:1,d:'でっかい。ひと振りでなぎはらう'},
ken:{n:'けんっこ',r:0,hp:900,atk:160,rng:140,spd:80,per:1.1,fore:.3,kb:3,cost:450,cd:6,d:'剣で すばやく切りつける'},
bakudan:{n:'ばくだんっこ',r:0,hp:600,atk:450,rng:300,spd:55,per:3.5,fore:.9,kb:3,cost:750,cd:12,area:1,pj:'bomb',d:'ばくだんを投げて、まとめてドカン'},
ninja:{n:'にんじゃっこ',r:1,hp:700,atk:60,rng:160,spd:100,per:.5,fore:.15,kb:3,cost:450,cd:8,d:'しゅりけん連打'},
mahou:{n:'まほうっこ',r:1,hp:800,atk:300,rng:300,spd:55,per:3,fore:.7,kb:3,cost:800,cd:15,area:1,frz:.3,pj:'star',d:'ときどき、てきをこおらせる'},
robo:{n:'ロボっこ',r:2,hp:3000,atk:40,rng:130,spd:50,per:1.5,fore:.4,kb:2,cost:400,cd:10,area:1,d:'かたい鉄のかべ'},
drago:{n:'ドラゴっこ',r:2,hp:2000,atk:800,rng:450,spd:45,per:5,fore:1.2,kb:3,cost:2000,cd:30,area:1,pj:'fire',d:'超ロングレンジの火炎'},
ryuou:{n:'りゅうおうっこ',r:3,hp:8000,atk:3000,rng:400,spd:50,per:4,fore:1,kb:3,cost:3500,cd:60,area:1,kbx:.3,pj:'beam',d:'王さまの光線。てきをふっとばす'},
yuki:{n:'ゆきっこ',r:0,hp:900,atk:120,rng:260,spd:55,per:2,fore:.5,kb:3,cost:500,cd:8,frz:.35,pj:'snow',d:'ゆきだまで、てきを こおらせる'},
yari:{n:'やりっこ',r:0,hp:1400,atk:260,rng:220,spd:65,per:1.6,fore:.4,kb:3,cost:600,cd:7,kbx:.2,d:'ながい やりで つく。ときどき ふっとばす'},
kame:{n:'かめっこ',r:0,hp:5000,atk:30,rng:110,spd:30,per:2,fore:.4,kb:2,cost:350,cd:12,area:1,d:'こうらが かたい。とても しぶとい かべ'},
hanabi:{n:'はなびっこ',r:0,hp:1500,atk:1200,rng:420,spd:45,per:4.5,fore:1,kb:3,cost:2200,cd:35,area:1,pj:'hanabi',d:'でっかい花火を うちあげて まとめてドーン'},
tenshi:{n:'てんしっこ',r:3,hp:3000,atk:400,rng:250,spd:80,per:1.5,fore:.4,kb:3,cost:2500,cd:45,area:1,fly:1,pj:'star',d:'空をとんで、すばやく範囲攻撃'}
};
const BASIC=['maru','tate','ono','noppo','haya','tori','sakana','toka','kyojin','ken','bakudan'];
// にほんへん だい2ぶ で はじめてクリアすると なかまになる (ステージの番号 → なかま)
const REW={14:'yuki',17:'yari',19:'kame',23:'hanabi'};
const EVOLV=10;
const EVO={maru:{n:'まるたいしょう',g:'kabuto'},tate:{n:'てっぺきっこ',g:'kabuto'},ono:{n:'まさかりっこ',g:'hachi'},noppo:{n:'ちょうのっぽっこ',g:'kabuto'},haya:{n:'ちょうはやっこ',g:'crown'},tori:{n:'わしっこ',g:'crown'},sakana:{n:'くじらっこ',g:'crown'},toka:{n:'ドラトカっこ',g:'kabuto'},kyojin:{n:'だいきょじんっこ',g:'crown'},ken:{n:'けんごうっこ',g:'kabuto'},bakudan:{n:'だいばくはっこ',g:'crown'},ninja:{n:'かげにんじゃっこ',g:'hachi'},mahou:{n:'だいまほうっこ',g:''},robo:{n:'スーパーロボっこ',g:'crown'},drago:{n:'ドラゴキング',g:'crown'},ryuou:{n:'しんりゅうおうっこ',g:''},tenshi:{n:'だいてんしっこ',g:''},yuki:{n:'ゆきのおうっこ',g:'crown'},yari:{n:'やりめいじんっこ',g:'hachi'},kame:{n:'おおがめっこ',g:'kabuto'},hanabi:{n:'だいはなびっこ',g:'crown'}};
const isEvo=k=>!!(S.u[k]&&S.u[k].lv>=EVOLV);
const nm=k=>isEvo(k)?EVO[k].n:U[k].n;
const POOL=[[],['ninja','mahou'],['robo','drago'],['ryuou','tenshi']];
const E={
dog:{n:'ころわん',hp:90,atk:8,rng:110,spd:50,per:1.2,fore:.3,kb:3,m:15},
snake:{n:'にょろすけ',hp:100,atk:15,rng:110,spd:100,per:1.4,fore:.3,kb:2,m:20},
sheep:{n:'もこもこ',hp:600,atk:50,rng:140,spd:45,per:1.5,fore:.4,kb:3,m:80,area:1},
hippo:{n:'かばどん',hp:1500,atk:80,rng:130,spd:40,per:2,fore:.5,kb:3,m:150,area:1},
kanga:{n:'ぴょんきち',hp:2000,atk:120,rng:150,spd:120,per:1,fore:.3,kb:3,m:250},
croc:{n:'わにぞう',hp:2500,atk:150,rng:330,spd:40,per:3,fore:.8,kb:3,m:300,pj:'water'},
gori:{n:'ゴリまる',hp:3000,atk:400,rng:140,spd:50,per:3,fore:.8,kb:2,m:400,area:1},
kuma:{n:'くまどん',hp:30000,atk:800,rng:180,spd:35,per:3,fore:.9,kb:1,m:1500,area:1,boss:1},
pen:{n:'ペタペタ',hp:1800,atk:120,rng:120,spd:70,per:1.2,fore:.3,kb:3,m:200,frz:.15},
fox:{n:'こんこん',hp:2200,atk:180,rng:140,spd:150,per:.8,fore:.2,kb:3,m:260},
deer:{n:'しかじか',hp:3500,atk:260,rng:170,spd:60,per:2.2,fore:.6,kb:3,m:350,kbx:.25},
kani:{n:'チョキっち',hp:4000,atk:300,rng:120,spd:45,per:1.6,fore:.4,kb:2,m:400,area:1},
tanu:{n:'ぽんぽこ',hp:6000,atk:150,rng:130,spd:35,per:2.5,fore:.6,kb:2,m:900,area:1},
inoshi:{n:'ドスこい',hp:60000,atk:1500,rng:170,spd:55,per:2.5,fore:.6,kb:1,m:2000,area:1,boss:1},
tora:{n:'とらだいおう',hp:120000,atk:2500,rng:200,spd:40,per:3,fore:.9,kb:1,m:3000,area:1,boss:1,kbx:.3}
};
// [てき, 開始秒, 間隔秒, 最大数(0=むげん), 強さ倍率, 城HP%で出現, ボス]
// em: そのステージの てき全部に かける強さ (だい2ぶの 強さの調整に使う)
const ST=[
{n:'那覇',L:1800,bh:1200,xp:300,sp:[['dog',2,6]]},
{n:'鹿児島',L:2000,bh:1800,xp:400,sp:[['dog',2,5],['snake',15,12]]},
{n:'福岡',L:2200,bh:3000,xp:600,sp:[['dog',2,4],['snake',8,10],['sheep',25,20,3]]},
{n:'広島',L:2400,bh:5000,xp:900,sp:[['dog',2,4],['sheep',12,15],['hippo',40,40,2],['hippo',0,30,0,1,70]]},
{n:'大阪',L:2600,bh:8000,xp:1200,sp:[['dog',2,3,0,1.5],['snake',6,8,0,1.5],['kanga',30,25],['hippo',0,35,0,1,80]]},
{n:'京都',L:2600,bh:11000,xp:1500,sp:[['dog',2,3,0,2],['sheep',10,12,0,1.5],['croc',20,30],['gori',0,99,1,1,60,1]]},
{n:'伊勢',L:2800,bh:14000,xp:1800,sp:[['dog',2,3,0,2],['kanga',15,20,0,1.5],['croc',25,25,0,1.5],['hippo',40,30,0,1.5],['gori',0,40,0,1,50]]},
{n:'名古屋',L:3000,bh:18000,xp:2200,sp:[['snake',2,5,0,3],['sheep',10,10,0,2],['gori',30,45],['kuma',0,99,1,.6,90,1]]},
{n:'静岡',L:3000,bh:24000,xp:2600,sp:[['dog',2,3,0,2],['kanga',10,16,0,1.5],['croc',20,22,0,1.5],['hippo',30,25,0,1.5],['gori',0,32,0,1.2,70]]},
{n:'東京',L:3200,bh:30000,xp:3000,sp:[['dog',2,3,0,3],['snake',5,7,0,3],['gori',20,38,0,1.2],['croc',30,26,0,2],['kuma',0,99,1,.8,80,1]]},
{n:'仙台',L:3200,bh:40000,xp:3500,sp:[['sheep',2,9,0,1.5],['kanga',8,17,0,1.5],['hippo',15,24,0,1.5],['croc',25,24,0,1.5],['gori',0,30,0,1.3,60]]},
{n:'札幌',L:3400,bh:60000,xp:5000,sp:[['dog',2,2.8,0,2.5],['kanga',6,17,0,1.8],['gori',15,34,0,1.3],['croc',25,24,0,1.8],['kuma',0,99,1,1.2,95,1],['gori',0,26,0,1.5,50]]},
/* ここから にほんへん だい2ぶ (函館 → 富士山) */
{n:'函館',L:3400,bh:70000,xp:6000,em:1.15,sp:[['pen',2,5,0,1],['dog',4,3,0,3],['gori',30,40,0,1.5],['pen',0,12,0,1.5,70]]},
{n:'青森',L:3400,bh:80000,xp:6500,em:1.3,sp:[['pen',2,6,0,1.5],['snake',5,5,0,4],['fox',3,10,0,1],['gori',20,36,0,1.6],['fox',0,7,0,1.5,60]]},
{n:'秋田',L:3400,bh:90000,xp:7000,em:1,sp:[['pen',2,4,0,2],['sheep',5,8,0,3],['fox',10,12,0,1.5],['hippo',20,24,0,2.5],['gori',0,99,1,2.5,85,1]]},
{n:'新潟',L:3600,bh:110000,xp:8000,em:1.35,sp:[['dog',2,2.5,0,4],['pen',4,8,0,2],['fox',10,12,0,2],['inoshi',0,99,1,1,95,1],['hippo',0,20,0,3,60]]},
{n:'金沢',L:3600,bh:120000,xp:8500,em:1.2,sp:[['kani',3,12,0,1.3],['fox',6,9,0,2.3],['croc',10,22,0,3],['kani',0,9,0,1.5,60],['gori',0,30,0,2,40]]},
{n:'長野',L:3600,bh:130000,xp:9000,em:1.3,sp:[['pen',2,5,0,2.5],['deer',4,14,0,1.3],['fox',8,10,0,2],['gori',25,30,0,2.2],['deer',0,10,0,1.5,70]]},
{n:'横浜',L:3800,bh:140000,xp:10000,em:1.35,sp:[['snake',2,3,0,6],['tanu',5,20,0,1],['kanga',10,14,0,3],['kani',15,16,0,1.8],['croc',25,24,0,3]]},
{n:'神戸',L:3800,bh:150000,xp:11000,em:1.25,sp:[['kani',3,9,0,2],['kanga',6,11,0,3.5],['deer',8,13,0,2],['croc',15,20,0,2.5],['kuma',0,99,1,1.3,80,1]]},
{n:'松山',L:3800,bh:160000,xp:12000,em:1.2,sp:[['fox',2,4.5,0,2],['tanu',6,16,0,2],['deer',12,14,0,2.3],['gori',20,24,0,2.6],['fox',0,3.5,0,2.2,50]]},
{n:'長崎',L:4000,bh:160000,xp:13000,em:1.5,sp:[['dog',2,3,0,6],['kani',5,8,0,2.5],['croc',10,16,0,3],['kuma',0,99,1,1.6,90,1],['inoshi',0,99,1,1.3,40,1]]},
{n:'熊本',L:4000,bh:200000,xp:14000,em:0.95,sp:[['pen',2,5,0,2.5],['fox',4,6,0,2.5],['deer',8,10,0,2.5],['tanu',12,20,0,2.2],['gori',15,22,0,2.6],['kani',0,7,0,2.8,60]]},
{n:'富士山',L:4200,bh:200000,xp:20000,em:0.7,sp:[['fox',2,4.5,0,2.8],['pen',3,6,0,2.8],['deer',8,11,0,2.7],['kani',12,11,0,2.7],['tanu',15,22,0,2.5],['inoshi',0,99,1,1.5,90,1],['kuma',0,60,0,2,60],['tora',0,99,1,1,30,1]]}
];
const THEME=[['#6fd0ff','#d8f6ff','#5fc77a','#e9d9a6'],['#7cc4ff','#e4f4ff','#4f9e57','#c9a774'],['#86b8ff','#eef3ff','#63a85a','#b9a27c'],['#9ad2ff','#fff3d8','#7aa86a','#c8a980'],['#ffb27a','#ffe7c4','#b88a5a','#d7b98a'],['#f4a4b4','#fff0f0','#8aa06a','#cdb48e'],['#5fb5e8','#d8f0ff','#3f8f6a','#d9c69a'],['#ff9a6a','#ffe0b8','#7a6a8a','#bfa384'],['#8fd0ff','#f0faff','#7fbf8f','#d8c49a'],['#6a6ab8','#ffb0a0','#4a4a7a','#8a7a8a'],['#a8c8e8','#f4f8ff','#7a9aaa','#c8c0b0'],['#c8e0ff','#ffffff','#e8f0ff','#f0f4ff'],
['#a8c8e8','#f4f8ff','#8aa8b8','#e8eef4','snow'],['#9ab8e0','#eef4ff','#6a8aa0','#dfe8f0','snow'],['#8aa0c8','#e8eef8','#7a8aa8','#f0f4fa','snow'],['#ff9a6a','#ffe0b8','#6a8a5a','#d8c070'],
['#7cc4ff','#e4f4ff','#4f8e67','#d9c08a'],['#86b8ff','#eef3ff','#5a7a9a','#d0d8e0','snow'],['#6a8ad8','#ffd0b0','#4a6a9a','#c8b8a0','sea'],['#5fb5e8','#d8f0ff','#5a8a7a','#d9c69a','sea'],
['#ffb27a','#ffe7c4','#7aa86a','#e0c890'],['#4a4a98','#c890b0','#3a3a6a','#9a8a9a','sea'],['#e08a5a','#ffd8a8','#8a5a4a','#c8a070'],['#5a8ae8','#fff0d8','#5a7ab8','#e8e0d0','fuji']];

/* ===== セーブ ===== */
const KEY='marukko-v1';
const def=()=>({xp:600,kp:30,clr:{},clr2:{},u:{maru:{lv:1},tate:{lv:1}},deck:['maru','tate'],pw:{base:0,wal:0,catk:0,cchg:0},snd:1});
// アプリ置き場(kakugawari.github.io)では 殻の Shell.createStore (kakugawari:marukko) の data.app.yuke に しまう。アーティファクトでは localStorage
const STORE=(typeof Shell!=='undefined'&&Shell.createStore)?Shell.createStore({app:'marukko'}):null;
let S;try{S=STORE?(STORE.data.app.yuke?JSON.parse(JSON.stringify(STORE.data.app.yuke)):null):JSON.parse(localStorage.getItem(KEY));}catch(e){}
S=Object.assign(def(),S&&S.u?S:{});
for(const i in S.clr){const k=+i<9?BASIC[+i+2]:REW[i];if(k&&U[k]&&!S.u[k]){S.u[k]={lv:1};if(S.deck.length<10)S.deck.push(k)}}
const save=()=>{if(STORE){STORE.data.app.yuke=JSON.parse(JSON.stringify(S));STORE.save();return}try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const lvM=lv=>1+.2*(lv-1);
const pm=k=>lvM(S.u[k].lv)*(isEvo(k)?1.3:1);
const upCost=(id,lv)=>Math.round([100,200,300,500][U[id].r]*lv);
const PW={base:{n:'おしろの体力',d:v=>'体力 '+(2000+800*v)},wal:{n:'おさいふ',d:v=>'お金のたまり +'+v*8+'%'},catk:{n:'ほうだいの力',d:v=>'ダメージ '+(150+120*v)},cchg:{n:'ほうだいチャージ',d:v=>'じゅうでん '+(45-3*v)+'秒'}};

/* ===== おと ===== */
let AC=null,lastHit=0,bgmOn=false,bgmT=0,bgmStep=0;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function tone(f,d,type='square',v=.06,sl=0,at=0){const a=ac();if(!a||!S.snd)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,v=.1,f=1200){const a=ac();if(!a||!S.snd)return;const t=a.currentTime,n=a.sampleRate*d,b=a.createBuffer(1,n,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=b;fl.type='lowpass';fl.frequency.value=f;g.gain.value=v;s.connect(fl).connect(g).connect(a.destination);s.start(t)}
const SFX={
pop(){tone(520,.09,'square',.05,400)},
hit(){const n=performance.now();if(n-lastHit<60)return;lastHit=n;noise(.06,.08,2200)},
big(){noise(.25,.18,700);tone(120,.25,'sine',.2,-60)},
boom(){noise(.7,.3,500);tone(90,.6,'sine',.35,-50)},
coin(){tone(988,.07,'square',.05);tone(1318,.12,'square',.05,0,.07)},
no(){tone(180,.12,'square',.05)},
win(){[523,659,784,1047].forEach((f,i)=>tone(f,.18,'square',.06,0,i*.13));tone(1047,.5,'triangle',.08,0,.55)},
lose(){[392,330,262,196].forEach((f,i)=>tone(f,.25,'triangle',.08,0,i*.2))},
boss(){tone(110,.8,'sawtooth',.12,-40);noise(.9,.25,400)},
soul(){tone(700,.2,'sine',.03,500)}
};
const MEL=[72,0,72,74,76,0,72,0,69,0,72,0,67,0,0,0,72,0,72,74,76,79,76,0,74,0,72,0,74,0,0,0];
const BAS=[48,55,48,55,45,52,43,50];
function bgm(){if(!bgmOn||!S.snd||!AC)return;const a=AC;while(bgmT<a.currentTime+.3){const st=bgmStep%32,f=m=>440*2**((m-69)/12);if(MEL[st])sched(f(MEL[st]),.14,'square',.025);if(st%4===0)sched(f(BAS[(st/4)%8]),.22,'triangle',.07);if(st%2===1)schedN();bgmT+=.15;bgmStep++}}
function sched(fr,d,ty,v){const a=AC,t=bgmT,o=a.createOscillator(),g=a.createGain();o.type=ty;o.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function schedN(){const a=AC,t=bgmT,n=a.sampleRate*.03,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const s=a.createBufferSource(),g=a.createGain(),fl=a.createBiquadFilter();fl.type='highpass';fl.frequency.value=6000;s.buffer=b;g.gain.value=.03;s.connect(fl).connect(g).connect(a.destination);s.start(t)}

/* ===== キャラの絵 ===== */
const O='#26211c',W='#fff',PK='#ffb4b4';
function P(c,w=3){c.lineWidth=w;c.strokeStyle=O;c.lineJoin='round';c.lineCap='round'}
function el(c,x,y,rx,ry,f,r=0){c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}c.stroke()}
function dot(c,x,y,r,f=O){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
function poly(c,pts,f){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(f){c.fillStyle=f;c.fill()}c.stroke()}
function ln(c,x1,y1,x2,y2,w,col=O){c.save();c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore()}
function rr(c,x,y,w,h,r,f){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}c.stroke()}
function face(c,x,y,s=1,ang=0){dot(c,x-6*s,y,2.4*s);dot(c,x+5*s,y,2.4*s);c.fillStyle=PK;c.beginPath();c.ellipse(x-10*s,y+5*s,3.5*s,2.2*s,0,0,7);c.ellipse(x+9*s,y+5*s,3.5*s,2.2*s,0,0,7);c.fill();c.save();P(c,2);c.beginPath();c.arc(x,y+3*s,2.6*s,.15*Math.PI,.85*Math.PI);c.stroke();if(ang){c.beginPath();c.moveTo(x-10*s,y-6*s);c.lineTo(x-3*s,y-3*s);c.moveTo(x+9*s,y-6*s);c.lineTo(x+2*s,y-3*s);c.stroke()}c.restore()}
const lean=a=>a.at<0?-a.at*4:-a.at*9;
function feet(c,a,dx=7,y=-4,col=W){const s=Math.sin(a.w);el(c,-dx+s*3,y,6,4,col);el(c,dx-s*3,y,6,4,col)}
const CH={
maru:{h:44,f(c,a){feet(c,a);const x=lean(a),y=-21-Math.abs(Math.sin(a.w))*2;el(c,x,y,20,17,W);face(c,x-5,y-2)}},
tate:{h:60,f(c,a){feet(c,a,9);const x=lean(a)*.5;rr(c,x-17,-58,34,54,12,W);ln(c,x-10,-14,x+10,-14,2,'#ddd');ln(c,x-12,-24,x+12,-24,2,'#ddd');face(c,x-5,-42)}},
ono:{h:52,f(c,a){feet(c,a);const x=lean(a),y=-21;const ang=a.at<0?-.5+a.at*1.3:(a.at>0?-.5+(1-a.at)*0+a.at*2.2:-.4);c.save();c.translate(x-10,y-4);c.rotate(-ang);ln(c,0,0,-6,-30,5,O);ln(c,0,0,-6,-30,2.5,'#b07a3c');poly(c,[[-6,-30],[-20,-38],[-22,-24],[-8,-24]],'#cfd6de');c.restore();el(c,x,y,20,17,W);face(c,x-5,y-2,1,1)}},
noppo:{h:96,f(c,a){const s=Math.sin(a.w),x=lean(a)*1.3;ln(c,x-6,-64,-6+s*6,-6,5);ln(c,x+6,-64,6-s*6,-6,5);el(c,-6+s*6,-4,6,4,W);el(c,6-s*6,-4,6,4,W);el(c,x,-76,16,14,W);face(c,x-4,-78,.85)}},
haya:{h:54,f(c,a){const s=Math.sin(a.w*1.6),x=lean(a);[-14,-5,6,15].forEach((lx,i)=>{const k=(i%2?s:-s)*7;ln(c,x+lx,-18,x+lx+k,-3,5)});el(c,x+4,-24,24,12,W);dot(c,x+12,-26,4,'#ffd6a0');el(c,x-18,-38,13,12,W);ln(c,x-30,-44,x-6,-44,4,'#e8463a');ln(c,x-6,-44,x+6,-50+s*3,3,'#e8463a');face(c,x-22,-38,.75);if(a.mv){ln(c,x+34,-30,x+50,-30,2,'#0004');ln(c,x+34,-20,x+56,-20,2,'#0004')}}},
tori:{h:64,f(c,a){const b=(a.ic?-34:-80)+Math.sin(a.t*5)*4,x=lean(a),fl=Math.sin(a.t*14)*.5;c.save();c.translate(x+4,b-8);c.rotate(-.4-fl);el(c,8,-6,14,7,W);c.restore();el(c,x,b,17,14,W);poly(c,[[x-16,b-2],[x-26,b+2],[x-16,b+5]],'#ffb02e');face(c,x-5,b-3,.8);c.save();c.translate(x+4,b-6);c.rotate(.2+fl);el(c,8,-4,13,6,W);c.restore();ln(c,x-4,b+14,x-4,b+20,2);ln(c,x+4,b+14,x+4,b+20,2)}},
sakana:{h:50,f(c,a){feet(c,a,8);const x=lean(a),y=-24;poly(c,[[x+20,y],[x+36,y-12],[x+36,y+12]],'#8fd0ff');el(c,x,y,25,15,'#bfe6ff');ln(c,x+6,y-12,x+6,y+12,2,'#7ab8e0');poly(c,[[x-2,y-14],[x+8,y-24],[x+12,y-13]],'#8fd0ff');face(c,x-10,y-2,.85)}},
toka:{h:64,f(c,a){feet(c,a,8,-4,'#9be08a');const x=lean(a)*.6;poly(c,[[x+14,-22],[x+40,-12],[x+14,-12]],'#9be08a');el(c,x+4,-24,20,15,'#9be08a');[[-4,-38],[6,-39],[16,-35]].forEach(p=>poly(c,[[x+p[0]-4,p[1]+2],[x+p[0],p[1]-6],[x+p[0]+4,p[1]+2]],'#ffd23f'));el(c,x-14,-42,14,12,'#9be08a');face(c,x-18,-43,.75);if(a.at>0)dot(c,x-30,-40,6+a.at*4,'#ff7a2e')}},
kyojin:{h:92,f(c,a){feet(c,a,14,-5);const x=lean(a)*1.2,y=-44,sw=a.at>0?a.at:a.at<0?a.at:0;c.save();c.translate(x-26,y+2);c.rotate(-.4-sw*1.2);el(c,-4,14,10,16,W);c.restore();el(c,x,y,34,34,W);ln(c,x-30,y+18,x+30,y+18,6,'#b07a3c');face(c,x-10,y-10,1.4,1);c.save();c.translate(x+28,y+4);c.rotate(.4);el(c,4,12,10,15,W);c.restore()}},
ninja:{h:46,f(c,a){feet(c,a,7,-4,'#2f3a5a');const x=lean(a),y=-21;ln(c,x+12,y+4,x+30,y+8+Math.sin(a.t*8)*4,5,'#e8463a');el(c,x,y,20,17,'#2f3a5a');c.save();c.beginPath();c.ellipse(x-3,y-2,13,7,0,0,7);c.fillStyle=W;c.fill();c.restore();face(c,x-5,y-3,.85,1)}},
mahou:{h:66,f(c,a){feet(c,a);const x=lean(a),y=-21;el(c,x,y,20,17,'#efe4ff');face(c,x-5,y-1);poly(c,[[x-22,y-10],[x+22,y-10],[x+6,y-46],[x-2,y-12]],'#7a4cc8');ln(c,x-24,y-11,x+24,y-11,5,O);ln(c,x-22,y-11,x+22,y-11,3,'#ffd23f');ln(c,x-18,y+2,x-30,y-14+a.at*4,3,'#b07a3c');star(c,x-31,y-18+a.at*4,6,'#ffd23f')}},
robo:{h:58,f(c,a){feet(c,a,9,-4,'#9aa6b2');const x=lean(a)*.5;ln(c,x,-50,x,-62,3);dot(c,x,-64,4,'#e8463a');rr(c,x-20,-52,40,46,8,'#cfd6de');rr(c,x-15,-44,22,10,3,'#26211c');dot(c,x-10,-39,2.5,'#ffd23f');dot(c,x+1,-39,2.5,'#ffd23f');ln(c,x-12,-22,x+12,-22,2,'#9aa6b2');ln(c,x-12,-16,x+12,-16,2,'#9aa6b2')}},
drago:{h:66,f(c,a){feet(c,a,8,-4,'#7fd36b');const x=lean(a)*.6,y=-30,fl=Math.sin(a.t*6)*.3;c.save();c.translate(x+10,y-10);c.rotate(-.6+fl);poly(c,[[0,0],[22,-24],[26,-6]],'#c84a4a');c.restore();poly(c,[[x+16,y+8],[x+40,y+18],[x+16,y+18]],'#7fd36b');el(c,x,y,22,20,'#7fd36b');poly(c,[[x-8,y-18],[x-4,y-30],[x+2,y-19]],'#ffd23f');poly(c,[[x+6,y-19],[x+12,y-29],[x+14,y-16]],'#ffd23f');face(c,x-7,y-3,.95,1);el(c,x-6,y+10,10,6,'#d8f5c0')}},
ryuou:{h:96,f(c,a){feet(c,a,14,-5,'#ffd45a');const x=lean(a),y=-46;c.save();c.translate(x+14,y-14);c.rotate(-.5+Math.sin(a.t*3)*.15);poly(c,[[0,0],[34,-34],[40,-8]],'#c84a4a');c.restore();el(c,x+6,y+26,28,10,'#c84a4a');el(c,x,y,32,30,'#ffd45a');poly(c,[[x-20,y-26],[x-16,y-44],[x-6,y-34],[x,y-48],[x+6,y-34],[x+16,y-44],[x+20,y-26]],'#ffd23f');dot(c,x,y-36,3,'#e8463a');face(c,x-10,y-4,1.3,1)}},
tenshi:{h:70,f(c,a){const b=-30+Math.sin(a.t*4)*3,x=lean(a),fl=Math.sin(a.t*10)*.4;c.save();c.translate(x+14,b-4);c.rotate(-.3-fl);el(c,10,-6,14,8,W);c.restore();el(c,x,b,19,16,'#fffbe8');face(c,x-5,b-2,.9);c.save();P(c,3);c.beginPath();c.ellipse(x,b-24,12,4,0,0,7);c.strokeStyle='#e0a800';c.stroke();c.restore();c.save();c.translate(x+10,b-2);c.rotate(.2+fl);el(c,10,-4,12,7,W);c.restore()}},
ken:{h:56,f(c,a){feet(c,a);const x=lean(a),y=-21;el(c,x,y,20,17,W);rr(c,x-19,y-12,38,6,3,'#3a8fd8');ln(c,x+18,y-9,x+28,y-14+Math.sin(a.t*6)*3,3,'#3a8fd8');face(c,x-5,y-1,1,1);const ang=a.at<0?-.3-a.at*1.2:a.at>0?-.3-a.at*1.4:-.3;c.save();c.translate(x-14,y+4);c.rotate(ang);ln(c,0,2,0,-8,6);ln(c,0,2,0,-8,3,'#8a5a30');ln(c,-8,-8,8,-8,6);ln(c,-8,-8,8,-8,3,'#ffd23f');poly(c,[[-4,-9],[4,-9],[4,-40],[0,-48],[-4,-40]],'#e6edf3');ln(c,0,-12,0,-40,1.5,'#b8c4d0');c.restore()}},
bakudan:{h:54,f(c,a){feet(c,a,7,-4,'#ffb02e');const x=lean(a),y=-21;el(c,x,y,20,17,W);c.beginPath();c.ellipse(x,y-6,21,14,0,Math.PI,0);c.closePath();c.fillStyle='#ffb02e';c.fill();c.stroke();dot(c,x,y-14,4,'#fff6a0');face(c,x-5,y+1,.9);let bx=null,by=0;if(a.at<0){bx=x+6;by=y-30+a.at*10}else if(a.at===0){bx=x-22;by=y+4}if(bx!==null){el(c,bx,by,9,9,'#2f2f3a');dot(c,bx-3,by-3,2,'#fff');ln(c,bx+3,by-8,bx+7,by-14,2,'#8a5a30');star(c,bx+8,by-16,3+Math.sin(a.t*20)*1.5,'#ff7a2e')}}},
/* てき (左向きに描いて反転) */
dog:{h:44,f(c,a){const s=Math.sin(a.w),x=lean(a);[-10,-2,8,14].forEach((lx,i)=>ln(c,x+lx,-12,x+lx+(i%2?s:-s)*4,-2,5));ln(c,x+18,-22,x+26,-30+s*2,4);el(c,x+4,-18,18,11,W);dot(c,x+8,-20,5,'#e3b27a');el(c,x-14,-28,11,10,W);el(c,x-8,-34,4,7,'#c98a4b',.4);dot(c,x-17,-30,2.2);dot(c,x-24,-27,2.6);c.save();P(c,2);c.beginPath();c.arc(x-20,-23,2.5,0,Math.PI);c.stroke();c.restore()}},
snake:{h:40,f(c,a){const s=Math.sin(a.w),x=lean(a);c.save();c.lineCap='round';const path=()=>{c.beginPath();c.moveTo(x+30,-6);c.quadraticCurveTo(x+18,-18+s*4,x+6,-8);c.quadraticCurveTo(x-6,0-s*4,x-14,-18)};c.lineWidth=15;c.strokeStyle=O;path();c.stroke();c.lineWidth=9;c.strokeStyle='#7cc96a';path();c.stroke();c.restore();el(c,x-18,-24,10,8,'#7cc96a');dot(c,x-20,-27,2.2);ln(c,x-28,-22,x-34,-21+s*2,2,'#e8463a')}},
sheep:{h:48,f(c,a){const s=Math.sin(a.w),x=lean(a);[-8,8].forEach((lx,i)=>ln(c,x+lx,-14,x+lx+(i?s:-s)*4,-2,5));[[-6,-28],[6,-30],[14,-22],[-2,-18],[10,-16]].forEach(p=>el(c,x+p[0],p[1],11,10,W));el(c,x-18,-26,8,10,'#3a3530');dot(c,x-21,-28,2,W);dot(c,x-15,-28,2,W)}},
hippo:{h:62,f(c,a){const s=Math.sin(a.w),x=lean(a)*.6;[-14,14].forEach((lx,i)=>rr(c,x+lx-6,-16+(i?s:-s)*2,12,14,4,'#b99ad6'));el(c,x+4,-32,30,22,'#b99ad6');el(c,x-24,-30,16,14,'#c9aee0');dot(c,x-34,-28,2);dot(c,x-30,-28,2);el(c,x-18,-44,4,5,'#b99ad6');dot(c,x-20,-36,2.2)}},
kanga:{h:84,f(c,a){const hop=Math.abs(Math.sin(a.w*.8))*10,x=lean(a);c.save();c.translate(0,-hop);ln(c,x+10,-20,x+30,-6,7,'#b8864e');el(c,x,-36,14,20,'#d4a26a');ln(c,x-4,-16,x-12,-4,6);el(c,x-10,-4,9,4,'#d4a26a');el(c,x-6,-62,10,9,'#d4a26a');el(c,x-2,-76,3,8,'#d4a26a');el(c,x+4,-74,3,8,'#d4a26a');dot(c,x-10,-63,2);ln(c,x-10,-38,x-18,-30+(a.at>0?-8:0),5);c.restore()}},
croc:{h:40,f(c,a){const s=Math.sin(a.w),x=lean(a)*.5,op=a.at<0?-a.at*.4:0;[-10,14].forEach((lx,i)=>ln(c,x+lx,-10,x+lx+(i?s:-s)*4,-2,5));poly(c,[[x+26,-18],[x+50,-12],[x+26,-8]],'#5fae5a');el(c,x+6,-16,24,10,'#5fae5a');c.save();c.translate(x-14,-18);c.rotate(op);rr(c,-26,-8,28,9,4,'#6fbf6a');c.restore();rr(c,x-40,-17,28,8,4,'#5fae5a');dot(c,x-14,-28,4,W);c.stroke();dot(c,x-14,-28,2)}},
gori:{h:84,f(c,a){const s=Math.sin(a.w),x=lean(a)*1.2;ln(c,x+10,-30,x+12-s*3,-4,10);ln(c,x+10,-30,x+12-s*3,-4,5,'#5a5560');feet(c,a,8,-4,'#5a5560');el(c,x+2,-40,24,26,'#5a5560');el(c,x-8,-64,13,12,'#5a5560');el(c,x-12,-62,8,7,'#a89a90');dot(c,x-15,-65,2);ln(c,x-14,-32,x-24-a.at*8,-6,10);ln(c,x-14,-32,x-24-a.at*8,-6,5,'#5a5560')}},
kuma:{h:130,f(c,a){feet(c,a,22,-6,'#8a5a30');const x=lean(a)*1.6,y=-60;el(c,x-30,y-34,10,10,'#a8703f');el(c,x+26,y-38,10,10,'#a8703f');el(c,x,y,46,48,'#a8703f');el(c,x-10,y+8,22,18,'#e8c89a');dot(c,x-12,y+2,4);dot(c,x-24,y-14,3.5);dot(c,x+4,y-16,3.5);c.save();P(c,3);c.beginPath();c.moveTo(x+10,y-28);c.lineTo(x+20,y-6);c.stroke();c.restore();poly(c,[[x-24,y-46],[x-20,y-64],[x-8,y-52],[x,y-68],[x+8,y-52],[x+20,y-64],[x+22,y-44]],'#ffd23f');ln(c,x-40,y+10,x-56-a.at*14,y+36,14);ln(c,x-40,y+10,x-56-a.at*14,y+36,9,'#a8703f')}},
/* にほんへん だい2ぶの てき */
pen:{h:52,f(c,a){const s=Math.sin(a.w),x=lean(a);el(c,x-6+s*2,-3,7,4,'#ffb02e');el(c,x+6-s*2,-3,7,4,'#ffb02e');c.save();c.translate(x+15,-30);c.rotate(.5+Math.sin(a.t*8)*.3+a.at*.6);el(c,0,8,5,12,'#2f3a5a');c.restore();el(c,x,-26,18,23,'#2f3a5a');el(c,x-5,-22,11,16,W);poly(c,[[x-15,-37],[x-26,-34],[x-15,-31]],'#ffb02e');dot(c,x-11,-41,2.4,W);dot(c,x-4,-42,2.4,W);dot(c,x-11,-41,1.2);dot(c,x-4,-42,1.2)}},
fox:{h:50,f(c,a){const s=Math.sin(a.w*1.4),x=lean(a);[-10,-3,8,15].forEach((lx,i)=>ln(c,x+lx,-12,x+lx+(i%2?s:-s)*5,-2,5));c.save();c.translate(x+20,-22);c.rotate(-.6+Math.sin(a.t*6)*.2);el(c,10,0,14,7,'#f08a3a');el(c,21,0,5,5,W);c.restore();el(c,x+4,-20,18,10,'#f08a3a');poly(c,[[x-21,-35],[x-23,-50],[x-13,-39]],'#f08a3a');poly(c,[[x-11,-38],[x-6,-50],[x-4,-35]],'#f08a3a');el(c,x-14,-30,11,10,'#f08a3a');poly(c,[[x-22,-30],[x-35,-26],[x-21,-22]],W);dot(c,x-35,-26,2);c.save();P(c,2);c.beginPath();c.moveTo(x-20,-33);c.lineTo(x-14,-31);c.stroke();c.restore()}},
deer:{h:80,f(c,a){const s=Math.sin(a.w),x=lean(a);[-10,-3,10,16].forEach((lx,i)=>ln(c,x+lx,-26,x+lx+(i%2?s:-s)*5,-2,5));el(c,x+4,-34,22,12,'#c8864e');[[-2,-36],[8,-30],[14,-38]].forEach(p=>dot(c,x+p[0],p[1],2.5,'#f4e2c4'));ln(c,x-12,-38,x-18,-54,9);ln(c,x-12,-38,x-18,-54,5,'#c8864e');const tl=x-22,ty=-64;c.save();c.lineWidth=4;c.strokeStyle='#7a5634';c.beginPath();c.moveTo(tl,ty);c.lineTo(tl-4-a.at*6,ty-18);c.moveTo(tl-2,ty-9);c.lineTo(tl-12-a.at*6,ty-14);c.moveTo(tl+6,ty);c.lineTo(tl+12,ty-16);c.moveTo(tl+9,ty-8);c.lineTo(tl+18,ty-10);c.stroke();c.restore();el(c,x-24,-58,10,8,'#c8864e');el(c,x-14,-64,4,3,'#c8864e');dot(c,x-27,-61,2.2);dot(c,x-34,-56,2.4)}},
kani:{h:50,f(c,a){const s=Math.sin(a.w*1.5),x=lean(a)*.6;[-16,-8,8,16].forEach((lx,i)=>ln(c,x+lx,-14,x+lx*1.4+(i%2?s:-s)*3,-2,4));ln(c,x-6,-34,x-8,-42,3);ln(c,x+4,-34,x+4,-42,3);el(c,x,-22,24,14,'#e8563a');el(c,x-8,-44,3.5,3.5,W);el(c,x+4,-44,3.5,3.5,W);dot(c,x-8,-44,1.6);dot(c,x+4,-44,1.6);const op=a.at<0?-a.at*.5:.15;c.save();c.translate(x-26,-26);ln(c,10,6,-2,0,5);c.rotate(-op);el(c,-8,-4,10,6,'#e8563a');c.rotate(op*2);el(c,-8,4,10,5,'#e8563a');c.restore()}},
tanu:{h:66,f(c,a){feet(c,a,12,-5,'#6a4a30');const x=lean(a)*.7,y=-32;el(c,x+26,y+12,10,14,'#6a4a30',-.6);el(c,x,y,28,27,'#a8805a');el(c,x-4,y+8,16,14,'#f0dcbc');el(c,x-12,y-26,7,6,'#6a4a30');el(c,x+10,y-27,7,6,'#6a4a30');el(c,x-10,y-10,13,7,'#4a3628');dot(c,x-15,y-11,2.6,W);dot(c,x-5,y-11,2.6,W);dot(c,x-15,y-11,1.2);dot(c,x-5,y-11,1.2);dot(c,x-20,y-2,3);poly(c,[[x-2,y-27],[x+6,y-40],[x+12,y-28]],'#6cc070')}},
inoshi:{h:110,f(c,a){const s=Math.sin(a.w),x=lean(a)*1.8,y=-52;[-28,-12,14,30].forEach((lx,i)=>rr(c,x+lx-7,y+30+(i%2?s:-s)*3,14,24,5,'#6a4a30'));poly(c,[[x-14,y-30],[x-4,y-50],[x+6,y-36],[x+18,y-50],[x+28,y-34],[x+40,y-44],[x+44,y-24]],'#5a3a20');el(c,x+4,y,48,38,'#8a5a34');el(c,x-38,y+4,22,22,'#8a5a34');el(c,x-56,y+10,10,11,'#e8a8a0');dot(c,x-59,y+8,2.2);dot(c,x-54,y+13,2.2);dot(c,x-40,y-4,3.5);poly(c,[[x-50,y+20],[x-62,y+6],[x-44,y+16]],'#fff6e0');poly(c,[[x-50,y-12],[x-48,y-28],[x-42,y-20],[x-38,y-32],[x-34,y-20],[x-28,y-28],[x-26,y-12]],'#ffd23f');dot(c,x-38,y-22,2.5,'#e8463a')}},
tora:{h:140,f(c,a){const s=Math.sin(a.w),x=lean(a)*1.6,y=-62;[-30,-14,18,34].forEach((lx,i)=>rr(c,x+lx-8,y+34+(i%2?s:-s)*3,16,28,7,'#f0a040'));c.save();c.translate(x+52,y-4);c.rotate(-.8+Math.sin(a.t*3)*.25);rr(c,0,-6,46,12,6,'#f0a040');[14,26,38].forEach(t=>ln(c,t,-6,t,6,3));c.restore();el(c,x+10,y+4,52,38,'#f0a040');[-6,10,26,40].forEach(t=>ln(c,x+t,y-32,x+t-6,y-12,4));el(c,x+6,y+20,30,13,W);el(c,x-62,y-42,9,9,'#f0a040');el(c,x-20,y-46,9,9,'#f0a040');el(c,x-40,y-20,32,30,'#f0a040');ln(c,x-44,y-46,x-40,y-38,3);ln(c,x-34,y-48,x-34,y-40,3);ln(c,x-24,y-42,x-28,y-34,3);el(c,x-54,y-8,14,10,W);dot(c,x-62,y-12,3.2);dot(c,x-52,y-26,4);dot(c,x-32,y-26,4);poly(c,[[x-62,y-50],[x-58,y-72],[x-48,y-60],[x-40,y-78],[x-32,y-60],[x-22,y-72],[x-18,y-50]],'#ffd23f');dot(c,x-40,y-62,3,'#e8463a');if(a.at>0){c.save();c.globalAlpha=a.at;star(c,x-80,y-10,16,'#fff6a0');c.restore()}}},
/* にほんへん だい2ぶの なかま */
yuki:{h:56,f(c,a){feet(c,a,7,-4,'#8fd0ff');const x=lean(a),y=-21;el(c,x,y,20,17,W);c.beginPath();c.ellipse(x,y-6,20,14,0,Math.PI,0);c.closePath();c.fillStyle='#3a8fd8';c.fill();c.stroke();ln(c,x-20,y-6,x+20,y-6,4,'#e8f4ff');el(c,x,y-21,5,5,W);face(c,x-5,y+2,.9);if(a.at<=0){const bx=a.at<0?x+12:x-22,by=a.at<0?y-22+a.at*8:y+3;el(c,bx,by,8,8,'#f4fbff')}}},
yari:{h:52,f(c,a){feet(c,a);const x=lean(a),y=-21,p=a.at>0?a.at*14:a.at*6;c.save();c.translate(x-p,y+2);ln(c,-40,0,26,0,6);ln(c,-40,0,26,0,3,'#b07a3c');poly(c,[[-40,-5],[-56,0],[-40,5]],'#e6edf3');ln(c,-40,-6,-40,6,4,'#e8463a');c.restore();el(c,x,y,20,17,W);face(c,x-5,y-2,1,1)}},
kame:{h:50,f(c,a){feet(c,a,12,-4,'#9be08a');const x=lean(a)*.4;c.beginPath();c.ellipse(x+4,-20,26,20,0,Math.PI,0);c.closePath();c.fillStyle='#4f9e57';c.fill();c.stroke();ln(c,x-22,-20,x+30,-20,4);[[-8,-30],[6,-34],[18,-28]].forEach(p=>el(c,x+p[0],p[1],6,5,'#7cc96a'));el(c,x-26,-22,12,11,'#9be08a');face(c,x-28,-22,.7)}},
hanabi:{h:66,f(c,a){feet(c,a,7,-4,'#ff8ac0');const x=lean(a),y=-21;c.save();c.translate(x+10,y-14);c.rotate(-.5);rr(c,-8,-34,16,36,4,'#e8463a');ln(c,-8,-24,8,-24,2,'#ffd23f');ln(c,-8,-14,8,-14,2,'#ffd23f');c.restore();el(c,x,y,20,17,W);rr(c,x-20,y+2,40,8,4,'#3a5aa8');face(c,x-5,y-3,.95);if(a.at<0)star(c,x+28,y-48,4-a.at*6,'#ffd23f')}}
};
function star(c,x,y,r,f){const p=[];for(let i=0;i<10;i++){const rr=i%2?r*.45:r,an=i*Math.PI/5-Math.PI/2;p.push([x+Math.cos(an)*rr,y+Math.sin(an)*rr])}P(c,2);poly(c,p,f);P(c)}
function drawCh(c,id,a){if(a.evo)aura(c,id,a);P(c);CH[id].f(c,a);if(a.evo&&EVO[id]&&EVO[id].g)gear(c,id,a)}
const HEAD={maru:a=>[lean(a),-21-Math.abs(Math.sin(a.w))*2,18],tate:a=>[lean(a)*.5,-41,17],ono:a=>[lean(a),-21,18],noppo:a=>[lean(a)*1.3,-76,15],haya:a=>[lean(a)-18,-38,12],tori:a=>[lean(a),(a.ic?-34:-80)+Math.sin(a.t*5)*4,16],sakana:a=>[lean(a),-24,15],toka:a=>[lean(a)*.6-14,-42,12],kyojin:a=>[lean(a)*1.2,-44,33],ken:a=>[lean(a),-21,18],bakudan:a=>[lean(a),-26,16],ninja:a=>[lean(a),-21,18],robo:a=>[lean(a)*.5,-34,18],drago:a=>[lean(a)*.6,-32,20],yuki:a=>[lean(a),-21,18],yari:a=>[lean(a),-21,18],kame:a=>[lean(a)*.4-26,-22,11],hanabi:a=>[lean(a),-21,18]};
function aura(c,id,a){const h=CH[id].h,cy=id==='tori'&&!a.ic?-80:-h*.5,r=h*.75+10;c.save();const g=c.createRadialGradient(0,cy,4,0,cy,r);g.addColorStop(0,'rgba(255,215,70,.6)');g.addColorStop(1,'rgba(255,215,70,0)');c.globalAlpha*=.7+.3*Math.sin(a.t*4);c.fillStyle=g;c.beginPath();c.arc(0,cy,r,0,7);c.fill();c.restore();if(!a.ic){const k=(a.t*1.3)%1;c.save();c.globalAlpha*=1-k;star(c,Math.sin(a.t*7)*h*.5,cy-h*.3-k*20,4,'#fff6a0');c.restore()}}
function gear(c,id,a){const H=HEAD[id];if(!H)return;const [x,cy,r]=H(a),g=EVO[id].g;P(c,2.5);
if(g==='kabuto'){c.beginPath();c.ellipse(x,cy-r*.35,r*1.05,r*.8,0,Math.PI,0);c.closePath();c.fillStyle='#3b4a7a';c.fill();c.stroke();ln(c,x-r*1.15,cy-r*.35,x+r*1.15,cy-r*.35,5);ln(c,x-r*1.15,cy-r*.35,x+r*1.15,cy-r*.35,2.5,'#5a6aa0');[-1,1].forEach(s=>{ln(c,x+s*3,cy-r*.95,x+s*r*.95,cy-r*2,6);ln(c,x+s*3,cy-r*.95,x+s*r*.95,cy-r*2,3,'#ffd23f')});dot(c,x,cy-r*.95,4,'#e8463a')}
if(g==='hachi'){const y=cy-r*.5;rr(c,x-r*.98,y-3,r*1.96,7,3,'#e8463a');ln(c,x+r*.9,y,x+r*1.7,y-5+Math.sin(a.t*8)*3,3,'#e8463a');ln(c,x+r*.9,y+2,x+r*1.6,y+6+Math.sin(a.t*8+1)*3,3,'#e8463a');dot(c,x-r*.2,y+.5,2.5,'#fff')}
if(g==='crown'){const b=cy-r*.8,w=r*.65,h=r*.75;poly(c,[[x-w,b],[x+w,b],[x+w,b-h],[x+w*.5,b-h*.55],[x,b-h*1.1],[x-w*.5,b-h*.55],[x-w,b-h]],'#ffd23f');dot(c,x,b-h*.35,2.5,'#e8463a')}
P(c)}

/* ===== アイコン ===== */
const ICON={};
function mkIcon(id,enemy,evo){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'),h=CH[id].h+(evo?16:0),s=Math.min(evo?1.3:1.5,96/h);c.translate(64,64+h*s/2+4);c.scale(enemy?-s:s,s);drawCh(c,id,{w:0,at:0,t:.3,ic:1,evo});return cv.toDataURL()}
const ICONE={};for(const k in U){ICON[k]=mkIcon(k);ICONE[k]=mkIcon(k,0,1)}
const ic=k=>isEvo(k)?ICONE[k]:ICON[k];for(const k in E)ICON[k]=mkIcon(k,1);

/* ===== 画面 ===== */
const $=id=>document.getElementById(id);
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id))}
let view='map',mode=1;
function hdr(){$('pXp').textContent='XP '+S.xp.toLocaleString();$('pKp').innerHTML='<i class="kp"></i>'+S.kp}
function render(){hdr();const v=$('view');document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===view));
$('mtitle').textContent={map:'にほんへん',deck:'へんせい',power:'パワーアップ',gacha:'ガチャ'}[view];
if(view==='map'){const hd=mode===2;let h=`<div class="mode"><button data-md="1" class="${hd?'':'on'}">★1 ふつう</button><button data-md="2" class="${hd?'on':''}">★2 むずかしい</button></div><div class="info">${hd?'てきが ぐんと強い！ クリアした町に もういちど攻めこもう。XPも こんぺいとうも多めだよ':'お金をためて、まるっこを出そう。てきのしろをこわせば かち！'}</div>`;
ST.forEach((s,i)=>{if(i===12)h+='<div class="sec part2">にほんへん だい2ぶ<small>函館から 富士山の てっぺんへ！</small></div>';const open=hd?S.clr[i]:(i===0||S.clr[i-1]),cl=hd?S.clr2[i]:S.clr[i],bh=s.bh*(hd?2:1),xp=s.xp*(hd?4:2);const ens=[...new Set(s.sp.map(x=>x[0]))];
h+=open?`<button class="stg${hd?' hd':''}" data-s="${i}"><span class="no">${i+1}</span><span class="tx"><b>${s.n}${hd?' ★2':''}</b><br><span class="sub">てきのしろ 体力 ${bh.toLocaleString()} ・ XP ${xp}</span><span class="ic">${ens.map(e=>`<img src="${ICON[e]}" alt="${E[e].n}">`).join('')}</span></span>${cl?'<span class="bd">クリア</span>':'<span class="bd n">NEW</span>'}</button>`:`<button class="stg lock" disabled><span class="no">${i+1}</span><span class="tx"><b>？？？</b><br><span class="sub">${hd?'★1でクリアすると ひらくよ':'まえのステージをクリアしよう'}</span></span></button>`});v.innerHTML=h}
if(view==='deck'){const own=Object.keys(U).filter(k=>S.u[k]);let h=`<div class="sec">しゅつげきメンバー（${S.deck.length}/10）</div><div class="grid">`;for(let i=0;i<10;i++){const k=S.deck[i];h+=k?`<button class="cell in" data-rm="${k}"><img src="${ic(k)}" alt=""><span>${U[k].cost}円</span></button>`:'<div class="cell empty"></div>'}
h+='</div><div class="info">タップで入れたり外したりできるよ</div><div class="sec">もっているまるっこ</div><div class="grid">';own.forEach(k=>{const r=U[k].r;h+=`<button class="cell ${S.deck.includes(k)?'in':''}" data-tg="${k}">${r?`<i class="r" style="color:${RC[r]}">${'★'.repeat(r)}</i>`:''}<img src="${ic(k)}" alt=""><span>${nm(k)}</span></button>`});v.innerHTML=h+'</div>'}
if(view==='power'){let h='<div class="sec">まるっこ</div><div class="list">';Object.keys(U).filter(k=>S.u[k]).forEach(k=>{const u=U[k],lv=S.u[k].lv,m=pm(k),c=upCost(k,lv);h+=`<div class="row"><img src="${ic(k)}" alt=""><div class="tx"><b>${nm(k)}</b> Lv${lv}<br>体力 ${Math.round(u.hp*m)} ・ こうげき ${Math.round(u.atk*m)}<br>${lv<EVOLV?`<span style="color:#a24de0;font-weight:800">Lv${EVOLV}で しんか！</span><br>`:''}${u.d}</div><button data-up="${k}" ${lv>=20||S.xp<c?'disabled':''}>${lv>=20?'MAX':'XP '+c}</button></div>`});
h+='</div><div class="sec" style="margin-top:16px">おしろ</div><div class="list">';for(const k in PW){const v2=S.pw[k],c=300*(v2+1);h+=`<div class="row"><div class="tx"><b>${PW[k].n}</b> Lv${v2+1}<br>${PW[k].d(v2)}</div><button data-pw="${k}" ${v2>=10||S.xp<c?'disabled':''}>${v2>=10?'MAX':'XP '+c}</button></div>`}v.innerHTML=h+'</div>'}
if(view==='gacha'){v.innerHTML=`<div id="gacha"><div class="mach" id="mach"><div class="gl">${[['#ff8ac0',30,70],['#8fd0ff',80,90],['#ffd23f',110,60],['#9be08a',55,100],['#e8463a',95,30]].map(b=>`<i class="ball" style="background:${b[0]};left:${b[1]}px;top:${b[2]}px"></i>`).join('')}</div><div class="bd"></div><div class="hd"></div></div>
<button id="bGacha" style="font-size:20px;background:var(--y)" ${S.kp<10?'disabled':''}>1回ひく（<i class="kp"></i>10）</button>
<div class="info" style="text-align:left">レア 70% ・ スーパーレア 25% ・ ウルトラレア 5%<br>もっているキャラが出たら、そのキャラのレベルが1あがるよ。こんぺいとうはステージをクリアするともらえる。</div>
<div class="grid">${[1,2,3].flatMap(r=>POOL[r]).map(k=>`<div class="cell">${S.u[k]?`<img src="${ic(k)}" alt=""><span>${nm(k)}</span>`:'<span style="font-size:26px">？</span>'}</div>`).join('')}</div></div>`}}
$('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ac();
if(b.dataset.md){mode=+b.dataset.md;SFX.pop();render();return}
if(b.dataset.s!=null){startBattle(+b.dataset.s,mode===2);return}
if(b.dataset.rm){S.deck=S.deck.filter(k=>k!==b.dataset.rm);SFX.pop()}
if(b.dataset.tg){const k=b.dataset.tg;if(S.deck.includes(k))S.deck=S.deck.filter(x=>x!==k);else if(S.deck.length<10)S.deck.push(k);else{SFX.no();return}SFX.pop()}
if(b.dataset.up){const k=b.dataset.up,c=upCost(k,S.u[k].lv);if(S.xp>=c){S.xp-=c;S.u[k].lv++;SFX.coin();if(S.u[k].lv===EVOLV){save();render();showEvo(k);return}}}
if(b.dataset.pw){const k=b.dataset.pw,c=300*(S.pw[k]+1);if(S.xp>=c){S.xp-=c;S.pw[k]++;SFX.coin()}}
if(b.id==='bGacha'){gacha();return}
save();render()});
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{ac();view=b.dataset.v;render();$('view').scrollTop=0});
function gacha(){if(S.kp<10)return;S.kp-=10;const r=Math.random(),ra=r<.05?3:r<.3?2:1,pool=POOL[ra],k=pool[Math.random()*pool.length|0];let msg;if(S.u[k]){const before=S.u[k].lv;S.u[k].lv=Math.min(20,S.u[k].lv+1);msg=before<EVOLV&&S.u[k].lv>=EVOLV?U[k].n+' が しんかして '+EVO[k].n+' になった！':'レベルが '+S.u[k].lv+' になった！'}else{S.u[k]={lv:1};if(S.deck.length<10)S.deck.push(k);msg='NEW！ なかまになった！'}save();
const m=$('mach');m.classList.remove('spin');void m.offsetWidth;m.classList.add('spin');tone(300,.6,'square',.04,600);
setTimeout(()=>{$('gR').textContent=RN[ra];$('gR').style.color=RC[ra];$('gI').src=ic(k);$('gN').textContent=nm(k);$('gM').textContent=msg;$('gres').classList.add('on');ra>=2?SFX.win():SFX.coin()},850)}
$('gOk').onclick=()=>{$('gres').classList.remove('on');render()};
function showEvo(k){$('gR').textContent='しんか！';$('gR').style.color='#e0a800';$('gI').src=ICONE[k];$('gN').textContent=EVO[k].n;$('gM').textContent=U[k].n+' が しんかした！ つよさ 1.3ばい';$('gres').classList.add('on');SFX.win()}

/* ===== タイトル ===== */
const tcv=$('tcv'),tc=tcv.getContext('2d');let tT=0;
function tLoop(){if(!$('title').classList.contains('on'))return;const d=devicePixelRatio||1,w=tcv.clientWidth,h=tcv.clientHeight;if(tcv.width!==w*d){tcv.width=w*d;tcv.height=h*d}tc.setTransform(d,0,0,d,0,0);tc.clearRect(0,0,w,h);tT+=1/60;const ids=['maru','ono','tate','noppo','haya','tori','kyojin','ryuou'];
ids.forEach((id,i)=>{const sp=60,x=((w+600)-((tT*sp+i*95)%(w+700)))-60;tc.save();tc.translate(x,h-10);tc.scale(.9,.9);drawCh(tc,id,{w:tT*sp/12+i,at:0,t:tT,mv:1});tc.restore()});requestAnimationFrame(tLoop)}
tLoop();
$('bStart').onclick=()=>{ac();show('menu');render()};

/* ===== バトル ===== */
const cv=$('cv'),ctx=cv.getContext('2d'),mini=$('mini'),mc=mini.getContext('2d');
const WH=320,GY=272;let G=null,raf=0,lastT=0;
const maxMoney=()=>500*G.wl+100*S.pw.wal,income=()=>(20+8*G.wl)*(1+.08*S.pw.wal),wCost=()=>40+80*G.wl,canTime=()=>45-3*S.pw.cchg,canDmg=()=>150+120*S.pw.catk;
function startBattle(si,hard){hard=!!hard;const st=ST[si],L=st.L,bh=2000+800*S.pw.base;
G={si,hard,st,L,t:0,money:S.pw.wal*50,wl:1,bp:{base:1,side:'p',x:L-130,hp:bh,max:bh,sh:0},be:{base:1,side:'e',x:130,hp:st.bh*(hard?2:1),max:st.bh*(hard?2:1),sh:0},ents:[],fx:[],waves:[],cd:{},can:0,spd:1,pause:false,over:0,endT:0,shown:0,shake:0,
sp:st.sp.map(a=>({k:a[0],s:a[1],i:a[2],n:a[3]||0,m:(a[4]||1)*(st.em||1),tr:a[5]||100,boss:a[6]||0,act:0,next:0,cnt:0})),zoom:1,cam:0};
show('battle');$('ovPause').classList.remove('on');$('ovRes').classList.remove('on');buildSlots();resize();G.cam=L;clampCam();
bgmOn=true;if(AC)bgmT=AC.currentTime+.1;lastT=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
let slotEls=[];
function buildSlots(){const s=$('slots');s.innerHTML='';slotEls=[];for(let i=0;i<10;i++){const k=S.deck[i],b=document.createElement('button');b.className='sl'+(k?'':' empty');if(k){b.innerHTML=`<img src="${ic(k)}" alt=""><b>${U[k].cost}円</b><i class="cd"></i>`;b.onpointerdown=e=>{e.preventDefault();deploy(k)}}s.appendChild(b);slotEls.push(k?{b,k,cd:b.querySelector('.cd'),st:''}:null)}}
function mkEnt(side,id,lvOrMag){const d=side==='p'?U[id]:E[id],m=side==='p'?pm(id):lvOrMag;return{side,id,d,x:0,y:(Math.random()*2-1)*12,hp:d.hp*m,max:d.hp*m,atk:d.atk*m,kbDone:0,st:'walk',t:0,hit:0,frz:0,ph:Math.random()*6,fl:0,evo:side==='p'&&isEvo(id)}}
function deploy(k){if(!G||G.over||G.pause)return;ac();const u=U[k],np=G.ents.filter(e=>e.side==='p'&&e.st!=='gone').length;if(G.money<u.cost||(G.cd[k]||0)>0||np>=50){SFX.no();return}G.money-=u.cost;G.cd[k]=u.cd;const e=mkEnt('p',k,S.u[k].lv);e.x=G.bp.x-50;G.ents.push(e);SFX.pop()}
function spawnE(s){const e=mkEnt('e',s.k,s.m);if(G.hard){e.hp*=2;e.max*=2;e.atk*=1.5}e.x=G.be.x+50;G.ents.push(e);if(s.boss){G.shake=.6;SFX.boss();G.fx.push({k:'ring',x:e.x,y:GY-40,t:0,life:1});for(const u of G.ents)if(u.side==='p'&&alive(u))knock(u,true)}}
const alive=e=>e.st!=='dead'&&e.st!=='gone';
const dirOf=e=>e.side==='p'?-1:1;
function foes(e){const out=[],dir=dirOf(e);for(const f of G.ents){if(f.side===e.side||!alive(f))continue;const d=dir*(f.x-e.x);if(d>=-30&&d<=e.d.rng)out.push([d,f])}const b=e.side==='p'?G.be:G.bp,bx=b.x-dir*40,d=dir*(bx-e.x);if(d<=e.d.rng+10&&b.hp>0)out.push([Math.max(d,0),b]);return out.sort((a,b)=>a[0]-b[0]).map(a=>a[1])}
function knock(t,force){if(t.base||t.st==='dead'||t.st==='gone')return;t.st='kb';t.t=0;t.kbFrom=t.x;t.kbDist=t.d.boss?40:90;t.frz=0}
function damage(t,dmg,src){if(t.base){t.hp=Math.max(0,t.hp-dmg);t.sh=.25;return}if(!alive(t)||t.st==='kb')return;t.hp-=dmg;t.fl=.12;const n=t.hp<=0?t.d.kb:Math.floor((1-t.hp/t.max)*t.d.kb+1e-9);if(t.hp<=0||n>t.kbDone){t.kbDone=n;knock(t);return}if(src&&src.d.frz&&Math.random()<src.d.frz){t.frz=2;G.fx.push({k:'ice',x:t.x,y:GY+t.y-30,t:0,life:.5})}else if(src&&src.d.kbx&&Math.random()<src.d.kbx)knock(t)}
function die(e){e.st='dead';e.t=0;if(e.side==='e'&&!G.over)G.money=Math.min(maxMoney(),G.money+e.d.m);G.fx.push({k:'soul',x:e.x,y:GY+e.y-20,t:0,life:1.2,side:e.side});SFX.soul()}
function doHit(e){const list=foes(e);if(!list.length)return;const tg=e.d.area?list:[list[0]],f=list[0],fy=f.base?GY-50:GY+f.y-(f.d&&f.d.fly?44:22);for(const t of tg)damage(t,e.atk,e);
const ey=GY+e.y-(e.d.fly?(e.d.fh||40):CH[e.id].h*.5);if(e.d.pj)G.fx.push({k:'pj',x0:e.x,y0:ey,x1:f.base?f.x-dirOf(e)*40:f.x,y1:fy,t:0,life:e.d.pj==='bomb'||e.d.pj==='hanabi'?.45:.22,ty:e.d.pj});if(e.d.pj==='hanabi'){G.fx.push({k:'hanabi',x:f.base?f.x-dirOf(e)*40:f.x,y:fy-40,t:-.45,life:.9});setTimeout(()=>SFX.big(),400/(G?G.spd:1))}if(e.d.pj==='bomb'){G.fx.push({k:'exp',x:f.base?f.x-dirOf(e)*40:f.x,y:fy,t:-.45,life:.45});setTimeout(()=>SFX.big(),400/(G?G.spd:1))}
G.fx.push({k:e.d.area?'slash':'spark',x:f.base?f.x-dirOf(e)*40:f.x,y:fy,t:0,life:.25,big:e.atk>500,dir:dirOf(e)});e.atk>800?SFX.big():SFX.hit()}
function updE(e,dt){if(e.fl>0)e.fl-=dt;const dir=dirOf(e);
if(e.st==='dead'){e.t+=dt;if(e.t>1.2)e.st='gone';return}
if(e.st==='kb'){e.t+=dt;const k=Math.min(1,e.t/.5);e.x=e.kbFrom-dir*e.kbDist*(1-(1-k)*(1-k));e.x=Math.max(G.be.x+20,Math.min(G.bp.x-20,e.x));if(k>=1){if(e.hp<=0)die(e);else{e.st='walk';e.t=0}}return}
if(e.frz>0){e.frz-=dt;return}
if(e.st==='walk'){if(foes(e).length){e.st='atk';e.t=0;e.hit=0}else{e.x+=dir*e.d.spd*dt;e.ph+=dt*e.d.spd/12;if(e.side==='p')e.x=Math.max(e.x,G.be.x+40);else e.x=Math.min(e.x,G.bp.x-40)}}
if(e.st==='atk'){e.t+=dt;if(!e.hit&&e.t>=e.d.fore){e.hit=1;doHit(e)}if(e.t>=e.d.per){if(foes(e).length){e.t=0;e.hit=0}else{e.st='walk';e.t=0}}}}
function fire(){if(!G||G.can<1||G.over||G.pause)return;G.can=0;G.waves.push({x:G.bp.x-60,end:G.bp.x-60-1500,hit:new Set()});G.shake=.4;SFX.boom()}
function step(dt){G.t+=dt;if(G.bp.sh>0)G.bp.sh-=dt;if(G.be.sh>0)G.be.sh-=dt;if(G.shake>0)G.shake-=dt;
if(!G.over){G.money=Math.min(maxMoney(),G.money+income()*dt);for(const k in G.cd)G.cd[k]=Math.max(0,G.cd[k]-dt);G.can=Math.min(1,G.can+dt/canTime());
const ne=G.ents.filter(e=>e.side==='e'&&alive(e)).length,pct=G.be.hp/G.be.max*100;
for(const s of G.sp){if(!s.act){if(pct<=s.tr){s.act=1;s.next=(s.tr<100?G.t:0)+s.s}else continue}if(s.n&&s.cnt>=s.n)continue;if(G.t>=s.next&&(ne<40||s.boss)){spawnE(s);s.cnt++;s.next=G.t+s.i*(.85+Math.random()*.3)*(G.hard?.8:1)}}}
for(const e of G.ents)updE(e,dt);
for(const w of G.waves){const px=w.x;w.x-=2200*dt;for(const e of G.ents)if(e.side==='e'&&alive(e)&&!w.hit.has(e)&&e.x<=px&&e.x>=w.x){w.hit.add(e);const was=e.st;damage(e,canDmg());if(alive(e)&&e.st!=='kb')knock(e)}}
G.waves=G.waves.filter(w=>w.x>Math.max(w.end,G.be.x));
for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<f.life);
if(G.ents.length>140)G.ents=G.ents.filter(e=>e.st!=='gone');
if(!G.over){if(G.be.hp<=0){G.over=1;G.shake=.8;SFX.boom();for(const e of G.ents)if(e.side==='e'&&alive(e))die(e);G.fx.push({k:'ring',x:G.be.x,y:GY-60,t:0,life:1.2})}else if(G.bp.hp<=0){G.over=2;G.shake=.8;SFX.boom()}}
else{G.endT+=dt;if(G.endT>1.6&&!G.shown){G.shown=1;result()}}}
function result(){bgmOn=false;const win=G.over===1,st=G.st,si=G.si;let p;
if(win){const hard=G.hard,cl=hard?S.clr2:S.clr,first=!cl[si];cl[si]=1;const xp=st.xp*(hard?4:2),kp=hard?(first?15:3):(first?10:2);S.xp+=xp;S.kp+=kp;p=`XP +${xp} ・ こんぺいとう +${kp}`;
if(!hard&&first){const k=si<9?BASIC[si+2]:REW[si];if(k&&!S.u[k]){S.u[k]={lv:1};if(S.deck.length<10)S.deck.push(k);p+=`<br><b>${U[k].n}</b> がなかまになった！`}if(si===ST.length-1){S.kp+=30;p+='<br><b>にほんへん かんぜんクリア！</b> おめでとう！<br>ごほうび こんぺいとう +30'}}SFX.win()}
else{const xp=Math.round(st.xp*.15);S.xp+=xp;p=`XP +${xp}<br>パワーアップしてリベンジしよう`;SFX.lose()}
save();$('rT').textContent=win?'かち！':'まけ…';$('rT').className=win?'win':'lose';$('rP').innerHTML=p;$('ovRes').classList.add('on')}
$('bRes').onclick=()=>{G=null;cancelAnimationFrame(raf);show('menu');view='map';render()};
$('bPause').onclick=()=>{if(!G||G.over)return;G.pause=true;bgmOn=false;$('ovPause').classList.add('on')};
$('bResume').onclick=()=>{G.pause=false;bgmOn=true;if(AC)bgmT=AC.currentTime+.1;$('ovPause').classList.remove('on')};
$('bRetry').onclick=()=>startBattle(G.si,G.hard);
$('bQuit').onclick=()=>{bgmOn=false;G=null;cancelAnimationFrame(raf);show('menu');render()};
$('bSpd').onclick=()=>{if(!G)return;G.spd=G.spd===1?2:1;$('bSpd').textContent='×'+G.spd};
const sndTx=()=>$('bSnd').textContent=S.snd?'おと':'むおん';sndTx();
$('bSnd').onclick=()=>{S.snd=S.snd?0:1;save();sndTx();if(S.snd&&AC)bgmT=AC.currentTime+.1};
$('bWork').onclick=()=>{if(!G||G.over||G.pause)return;if(G.wl<8&&G.money>=wCost()){G.money-=wCost();G.wl++;SFX.coin()}else SFX.no()};
$('bCan').onclick=fire;

/* カメラ */
let base=1,SW=0,SH=0,DPR=1;
function resize(){DPR=Math.min(2,devicePixelRatio||1);SW=cv.clientWidth;SH=cv.clientHeight;cv.width=SW*DPR;cv.height=SH*DPR;mini.width=mini.clientWidth*DPR;mini.height=mini.clientHeight*DPR;base=Math.min(SH/WH,SW/(SH>SW*.9?430:760));if(G)clampCam()}
addEventListener('resize',()=>{if($('battle').classList.contains('on'))resize()});
const sc=()=>base*G.zoom,vw=()=>SW/sc();
function clampCam(){const v=vw();G.cam=v>=G.L?(G.L-v)/2:Math.max(0,Math.min(G.L-v,G.cam))}
const pts=new Map();let pinch0=0,zoom0=1;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){const [a,b]=[...pts.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);zoom0=G.zoom}});
cv.addEventListener('pointermove',e=>{if(!G||!pts.has(e.pointerId))return;const p=pts.get(e.pointerId);if(pts.size===1){G.cam-=(e.clientX-p.x)/sc();clampCam()}p.x=e.clientX;p.y=e.clientY;if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);const cx=G.cam+vw()/2;G.zoom=Math.max(.5,Math.min(1.8,zoom0*d/pinch0));G.cam=cx-vw()/2;clampCam()}});
const up=e=>pts.delete(e.pointerId);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{if(!G)return;e.preventDefault();if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){G.cam+=e.deltaX/sc()}else{const cx=G.cam+vw()/2;G.zoom=Math.max(.5,Math.min(1.8,G.zoom*(e.deltaY>0?.9:1.1)));G.cam=cx-vw()/2}clampCam()},{passive:false});
function miniMove(e){if(!G)return;const r=mini.getBoundingClientRect();G.cam=(e.clientX-r.left)/r.width*G.L-vw()/2;clampCam()}
mini.addEventListener('pointerdown',e=>{mini.setPointerCapture(e.pointerId);miniMove(e)});mini.addEventListener('pointermove',e=>{if(e.buttons||e.pressure)miniMove(e)});

/* 描画 */
function drawBaseP(c,b){const x=b.x+(b.sh>0?Math.sin(b.sh*80)*3:0);P(c);poly(c,[[x-62,GY+6],[x+62,GY+6],[x+50,GY-34],[x-50,GY-34]],'#a9a39a');for(let i=0;i<3;i++)ln(c,x-48+i*4,GY-22+i*10,x+48-i*4,GY-22+i*10,2,'#8a857c');
rr(c,x-40,GY-110,80,78,6,'#fff');rr(c,x-12,GY-60,24,28,12,'#5a3a2a');poly(c,[[x-56,GY-104],[x+56,GY-104],[x+36,GY-128],[x-36,GY-128]],'#4a5568');rr(c,x-30,GY-160,60,34,4,'#fff');poly(c,[[x-42,GY-156],[x+42,GY-156],[x+24,GY-176],[x-24,GY-176]],'#4a5568');
c.save();c.translate(x-34,GY-92);c.rotate(-.12);rr(c,-46,-9,50,18,8,'#3a3a3a');c.restore();el(c,x-80,GY-98,6,10,'#222');ln(c,x,GY-176,x,GY-206,3);poly(c,[[x,GY-206],[x-26,GY-198],[x,GY-190]],'#e8463a');face(c,x-2,GY-142,.9);if(b.hp/b.max<.5){ln(c,x-30,GY-100,x-14,GY-80,2);ln(c,x-14,GY-80,x-22,GY-60,2);ln(c,x+20,GY-108,x+28,GY-84,2)}}
function drawBaseE(c,b){const x=b.x+(b.sh>0?Math.sin(b.sh*80)*3:0),dead=b.hp<=0;P(c);if(dead){poly(c,[[x-60,GY+6],[x+60,GY+6],[x+40,GY-30],[x+10,GY-50],[x-20,GY-36],[x-50,GY-20]],'#7a5634');return}
poly(c,[[x-56,GY+6],[x+56,GY+6],[x+40,GY-150],[x-40,GY-150]],'#8a5f3a');for(let i=1;i<6;i++)ln(c,x-54+i*3,GY+6-i*26,x+54-i*3,GY+6-i*26,2,'#6a4628');rr(c,x-12,GY-30,24,36,10,'#3a2618');rr(c,x-50,GY-176,100,30,4,'#6a4628');for(let i=0;i<4;i++)rr(c,x-46+i*25,GY-192,16,18,2,'#6a4628');rr(c,x-8,GY-110,16,20,3,'#ffd23f');ln(c,x,GY-192,x,GY-232,3);poly(c,[[x,GY-232],[x+32,GY-222],[x,GY-212]],'#3a3530');dot(c,x+11,GY-222,4,'#fff')}
function drawFx(c,f){if(f.t<0)return;const k=f.t/f.life;c.save();
if(f.k==='spark'){c.globalAlpha=1-k;star(c,f.x,f.y,8+k*10+(f.big?10:0),'#fff6a0')}
if(f.k==='slash'){c.globalAlpha=1-k;c.lineWidth=6;c.strokeStyle='#fff';c.beginPath();c.arc(f.x,f.y,20+k*30+(f.big?20:0),-1.2,1.2);c.stroke();c.lineWidth=2;c.strokeStyle=O;c.stroke();star(c,f.x,f.y,10+(f.big?12:0),'#ffe066')}
if(f.k==='pj'){const x=f.x0+(f.x1-f.x0)*k,y=f.y0+(f.y1-f.y0)*k-Math.sin(k*Math.PI)*(f.ty==='bomb'?80:f.ty==='hanabi'?140:20);if(f.ty==='beam'){c.globalAlpha=1-k*.6;ln(c,f.x0,f.y0,f.x1,f.y1,14,'#fff3a0');ln(c,f.x0,f.y0,f.x1,f.y1,6,'#ffd23f')}else{P(c,2);el(c,x,y,f.ty==='fire'?9:7,f.ty==='fire'?7:7,f.ty==='fire'?'#ff7a2e':f.ty==='water'?'#7ac8ff':f.ty==='bomb'?'#2f2f3a':f.ty==='snow'?'#f4fbff':f.ty==='hanabi'?'#ff8ac0':'#ffd23f')}}
if(f.k==='soul'){c.globalAlpha=1-k;const y=f.y-k*70,x=f.x+Math.sin(k*10)*5;P(c,2);c.beginPath();c.arc(x,y,9,Math.PI,0);c.lineTo(x+9,y+12);c.lineTo(x+4,y+8);c.lineTo(x,y+12);c.lineTo(x-4,y+8);c.lineTo(x-9,y+12);c.closePath();c.fillStyle=f.side==='e'?'#ffe0e0':'#fff';c.fill();c.stroke();dot(c,x-3,y-1,1.5);dot(c,x+3,y-1,1.5)}
if(f.k==='ring'){c.globalAlpha=1-k;c.lineWidth=8;c.strokeStyle='#fff';c.beginPath();c.ellipse(f.x,f.y,40+k*400,20+k*80,0,0,7);c.stroke()}
if(f.k==='exp'){c.globalAlpha=1-k*k;P(c,3);el(c,f.x,f.y,20+k*60,14+k*44,'#ff7a2e');el(c,f.x,f.y,10+k*36,8+k*26,'#ffe066');for(let i=0;i<6;i++){const an=i*1.05;dot(c,f.x+Math.cos(an)*(20+k*70),f.y+Math.sin(an)*(12+k*40),5*(1-k),'#3a3530')}}
if(f.k==='hanabi'){const cols=['#ff8ac0','#ffd23f','#8fd0ff','#9be08a','#ff7a2e'];c.globalAlpha=1-k*k;for(let i=0;i<16;i++){const an=i*Math.PI/8,r=14+k*90;dot(c,f.x+Math.cos(an)*r,f.y+Math.sin(an)*r+k*k*30,6*(1-k)+2,cols[i%5])}star(c,f.x,f.y,14*(1-k)+4,'#fff6a0')}
if(f.k==='ice'){c.globalAlpha=1-k;star(c,f.x,f.y-k*20,10,'#bfe6ff')}
c.restore()}
function draw(){const c=ctx,s=sc(),th=THEME[G.si];c.setTransform(DPR,0,0,DPR,0,0);
const gy=SH-(WH-GY)*s,sk=c.createLinearGradient(0,0,0,gy);sk.addColorStop(0,th[0]);sk.addColorStop(1,th[1]);c.fillStyle=sk;c.fillRect(0,0,SW,SH);if(G.hard){c.fillStyle='#b0306026';c.fillRect(0,0,SW,SH)}
let ox=0,oy=0;if(G.shake>0){ox=(Math.random()-.5)*12;oy=(Math.random()-.5)*8}
// 遠景
if(th[4]==='fuji')drawFuji(c,s,gy);if(th[4]==='sea')drawSea(c,s,gy);
c.fillStyle=th[2];c.globalAlpha=.55;c.beginPath();c.moveTo(0,gy);for(let x=0;x<=SW+40;x+=40){const wx=x/s*.35+G.cam*.35;c.lineTo(x,gy-(60+Math.sin(wx*.006)*40+Math.sin(wx*.017)*18)*s)}c.lineTo(SW,gy);c.fill();c.globalAlpha=1;
c.fillStyle='#fff9';for(let i=0;i<5;i++){const x=((i*260-G.cam*.15-G.t*6)%(SW/s+300)+SW/s+300)%(SW/s+300)-150;c.beginPath();c.ellipse(x*s,(40+i*17%50)*s,38*s,12*s,0,0,7);c.fill()}
c.setTransform(DPR*s,0,0,DPR*s,DPR*(-G.cam*s+ox),DPR*(SH-WH*s+oy));
c.fillStyle=th[3];c.fillRect(G.cam-50,GY,vw()+100,WH);P(c);ln(c,G.cam-50,GY,G.cam+vw()+50,GY,3);c.fillStyle='#0001';for(let x=Math.floor(G.cam/80)*80;x<G.cam+vw()+80;x+=80)c.fillRect(x,GY+18,30,4);
drawBaseE(c,G.be);drawBaseP(c,G.bp);
// 城HP
c.font='800 20px sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#fff';[[G.bp,'#26211c']].forEach(([b,col])=>{const t=Math.ceil(b.hp).toLocaleString()+' / '+b.max.toLocaleString();c.strokeText(t,b.x,GY-222);c.fillStyle=col;c.fillText(t,b.x,GY-222)});
const list=G.ents.filter(e=>e.st!=='gone'&&e.st!=='dead').sort((a,b)=>a.y-b.y);
for(const e of list){c.save();let hop=0;if(e.st==='kb'){const k=Math.min(1,e.t/.5);hop=Math.sin(k*Math.PI)*24}const sz=(1+e.y*.004)*(e.evo?1.12:1);c.translate(e.x,GY+e.y-hop);if(e.side==='e')c.scale(-sz,sz);else c.scale(sz,sz);
c.fillStyle='#0002';c.beginPath();c.ellipse(0,0,18*(CH[e.id].h/50),4,0,0,7);c.fill();
if(e.fl>0)c.globalAlpha=.45;let at=0;if(e.st==='atk'){const p=e.t;at=p<e.d.fore?-(p/e.d.fore):(p<e.d.fore+.15?1-(p-e.d.fore)/.15:0)}
if(e.st==='kb')c.rotate(.25);drawCh(c,e.id,{w:e.ph,at,t:G.t+e.ph,mv:e.st==='walk',evo:e.evo});
if(e.frz>0){c.globalAlpha=.45;c.fillStyle='#8fd0ff';c.beginPath();c.ellipse(0,-CH[e.id].h/2,26,CH[e.id].h/2+4,0,0,7);c.fill()}c.restore()}
for(const f of G.fx)drawFx(c,f);
for(const w of G.waves){c.save();c.globalAlpha=.85;const g=c.createLinearGradient(w.x,0,G.bp.x-60,0);g.addColorStop(0,'#fff');g.addColorStop(.1,'#ffe066');g.addColorStop(1,'#ffe06600');c.fillStyle=g;c.fillRect(w.x,GY-70,G.bp.x-60-w.x,60);star(c,w.x,GY-40,26,'#fff6a0');c.restore()}
// ミニマップ
const mw=mini.width,mh=mini.height;mc.setTransform(1,0,0,1,0,0);mc.clearRect(0,0,mw,mh);const k=mw/G.L;mc.fillStyle='#26211c22';mc.fillRect(G.cam*k,0,vw()*k,mh);mc.strokeStyle='#26211c';mc.lineWidth=2*DPR;mc.strokeRect(G.cam*k,1,vw()*k,mh-2);
for(const e of G.ents){if(!alive(e))continue;mc.fillStyle=e.side==='p'?'#3a8fd8':(e.d.boss?'#000':'#e8463a');mc.fillRect(e.x*k-2*DPR,mh/2-3*DPR,4*DPR,6*DPR)}
mc.fillStyle='#8a5f3a';mc.fillRect(G.be.x*k-4*DPR,2,8*DPR,mh-4);mc.fillStyle='#fff';mc.strokeRect(G.bp.x*k-4*DPR,2,8*DPR,mh-4);mc.fillRect(G.bp.x*k-4*DPR,2,8*DPR,mh-4);
if(th[4]==='snow'){c.setTransform(DPR,0,0,DPR,0,0);drawSnow(c)}}
// にほんへん だい2ぶの けしき
function drawFuji(c,s,gy){const cx=SW*.55-G.cam*s*.05,w=520*s,h=230*s,top=gy-h-40*s;c.save();c.globalAlpha=.85;c.fillStyle='#6a7fc0';c.beginPath();c.moveTo(cx-w,gy);c.lineTo(cx-60*s,top);c.lineTo(cx+60*s,top);c.lineTo(cx+w,gy);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(cx-60*s,top);c.lineTo(cx+60*s,top);c.lineTo(cx+130*s,top+70*s);c.lineTo(cx+80*s,top+58*s);c.lineTo(cx+40*s,top+78*s);c.lineTo(cx,top+60*s);c.lineTo(cx-40*s,top+80*s);c.lineTo(cx-80*s,top+56*s);c.lineTo(cx-130*s,top+70*s);c.closePath();c.fill();c.restore()}
function drawSea(c,s,gy){const y0=gy-70*s;c.save();c.fillStyle='#3a8fd8';c.globalAlpha=.6;c.fillRect(0,y0,SW,gy-y0);c.globalAlpha=.5;c.strokeStyle='#fff';c.lineWidth=2;for(let i=0;i<8;i++){const x=((i*170-G.cam*s*.2+G.t*12)%(SW+200)+SW+200)%(SW+200)-100,y=y0+12*s+(i%3)*14*s;c.beginPath();c.moveTo(x,y);c.lineTo(x+40*s,y);c.stroke()}c.restore()}
function drawSnow(c){c.save();c.fillStyle='#fff';for(let i=0;i<46;i++){const sp=28+(i%7)*7,x=((i*131.7+Math.sin(G.t*.9+i)*18-G.cam*.2)%SW+SW)%SW,y=((i*53.3+G.t*sp)%(SH+20))-10;c.globalAlpha=.55+(i%3)*.15;c.beginPath();c.arc(x,y,1.4+(i%4)*.7,0,7);c.fill()}c.restore()}
let lastUI='';
function ui(){const mm=maxMoney(),m=Math.floor(G.money);const s=m+'/'+mm+'/'+G.wl;if(s!==lastUI){lastUI=s;$('money').innerHTML=m.toLocaleString()+'円<small> / '+mm.toLocaleString()+'</small>';$('wTx').innerHTML=G.wl<8?`おさいふ Lv${G.wl}<br><b>${wCost()}円</b>`:'おさいふ<br><b>MAX</b>'}
const eh=Math.ceil(G.be.hp).toLocaleString();if($('ehp').dataset.v!==eh){$('ehp').dataset.v=eh;$('ehp').textContent=(G.hard?'★2 てきのしろ ':'てきのしろ ')+eh+' / '+G.be.max.toLocaleString()}
$('bWork').disabled=G.wl>=8||G.money<wCost();
for(const sl of slotEls){if(!sl)continue;const u=U[sl.k],cd=G.cd[sl.k]||0,no=G.money<u.cost;const st=(no?1:0)+'|'+Math.ceil(cd/u.cd*40);if(st!==sl.st){sl.st=st;sl.b.classList.toggle('no',no);sl.cd.style.height=(cd/u.cd*100)+'%'}}
const cb=$('bCan');cb.classList.toggle('ok',G.can>=1);$('cG').style.width=(G.can*100)+'%';$('cG').style.display=G.can>=1?'none':'block'}
function loop(now){raf=requestAnimationFrame(loop);if(!G)return;let dt=Math.min(.05,(now-lastT)/1000);lastT=now;if(!G.pause){const n=G.spd;for(let i=0;i<n;i++)step(dt)}bgm();draw();ui()}
window.MK={get G(){return G},startBattle,step,deploy,fire,S,U,ST,save,render,data:{ST,E,CH,THEME},wCost:()=>wCost(),work:()=>$('bWork').onclick()};
// テスト(ui-check.js)から中身をのぞく入口
window.__app={get store(){return STORE},mk:window.MK};
}
