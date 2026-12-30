{
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),ov=$('ov'),ban=$('ban');
ctx.imageSmoothingEnabled=false;
let W=192;const H=144,TS=16;
const BUILD=(window.PWA&&PWA.build)||APP.build;
const G=.22,JV=-4.8,MAXF=4,SPD=1.5;

/* ---------- sprites ---------- */
const PAL={k:'#1a1420',w:'#f6e8c8',s:'#d8b98a',x:'#a0785a',b:'#4a74c8',n:'#2c4688',r:'#f08a8a',h:'#2a2430',y:'#f0c040',
 W:'#ffffff',R:'#e03a3a',T:'#a0683a',t:'#7a4a26',F:'#f2d6b4',Y:'#dce8f0',Q:'#a02828',G:'#7ac860',D:'#4a7a40',P:'#9a6ac8',p:'#c8a0f0',o:'#f08a24',O:'#c0601a',B:'#f2eee2',e:'#7ab0ff'};
const SPR={
 sam0:["......hhh.......",".....khhhk......","...kkkkkkkkk....","..khhhhhhhhhk...",".kwxwwwwwwwwwk..",".kwwwkwwwwkwwk..",".kwwkkkwwkkkwk..",".kwrwkwwwwkwrk..",".kwwwwwxxwwwwk..","..kkwwwwwwwkk...","..kbbbwwwbbbk...",".kbbbbbwbbbbbk..",".kbnbbbbbbbnbk..",".kbyyyyyyyyybk..","..knnnnnnnnnk...","..kkkk...kkkk..."],
 sam1:["................","......hhh.......",".....khhhk......","...kkkkkkkkk....","..khhhhhhhhhk...",".kwxwwwwwwwwwk..",".kwwwkwwwwkwwk..",".kwwkkkwwkkkwk..",".kwrwkwwwwkwrk..",".kwwwwwxxwwwwk..","..kkwwwwwwwkk...","..kbbbwwwbbbk...",".kbbbbbwbbbbbk..",".kbyyyyyyyyybk..","..knnnnnnnnnk...","...kkk..kkk....."],
 samj:["......hhh.......",".....khhhk......","...kkkkkkkkk....","..khhhhhhhhhk...",".kwxwwwwwwwwwk..",".kwwwkwwwwkwwk..",".kwwkkkwwkkkwk..",".kwrwkwwwwkwrk..",".kwwwwwkkwwwwk..","..kkwwwwwwwkk...","kkbbbbwwwbbbbkk.","kwkbbbbwbbbbkwk.",".kkbnbbbbbnbkk..","..kbyyyyyyybk...","...knnnnnnnk....","....kkk.kkk....."],
 gho:[".....khhhhk.....","....khhWhhhk....","...khhWWWhhhk...","...khYYYYYYhk...","...khYkYYkYhk...","...khYYYYYYhk...","...khYYkkYYhk...","...khhYYYYhhk...","..kWWkhhhhkWWk..",".kWWWWkWWkWWWWk.",".kWWYYWWWWYYWWk.","..kWYYWWWWYYWk..","..kWWWWWWWWWWk..","...kWWWWWWWWk...","....kWWWWWWk....",".....kkWWkk....."],
 zom:["................","....kkkkkkk.....","...kFFFFFFFk....","..kFFFFFFFFFk...","..kFFFkkkFFFk...","..kFFkWWWkFFk...","..kFFkWkWkFFk...","..kFFkWWWkFFk...","..kFFFkkkFFFk...","...kFFFkkFFk....","..kkPPPPPPPkk...",".kFkPPPWPPPkFk..",".kFkPPPPPPPkFk..","..k.kPPPPPk.k...","....kFk.kFk.....","....kkk.kkk....."],
 bat0:["................","................","kk............kk",".khk........khk.","..khhk....khhk..","...khhkkkkhhk...","....khhhhhhk....","....khhhhhWhk...","....khhhhhhhyyy.",".....khhhhhhk...","......kk..kk....","................","................","................","................","................"],
 bat1:["................","................","................","................","................","......kkkkk.....",".....khhhhWk....","..kkkhhhhhhyyy..",".khhhhhhhhhk....","khhk..khhhhk....","kk.....kkkk.....","................","................","................","................","................"],
 pum:["................",".....kkkkkk.....","....kkhhhhkk....","...kRRRRRRRRk...","..kQQQQQQQQQQk..","..kRRRkkkkRRRk..","..kRRkWWWWkRRk..","..kQQkWkkWkQQk..","..kRRkWWWWkRRk..","..kRRRkkkkRRRk..","..kQQQkRRkQQQk..","..kRRRkrrkRRRk..","...kRRkrrkRRk...","....kkhrrhkk....",".......rr.......","................"],
 ske:["....kkkkkkk.....","...kBBBBBBBk....","..kBBBBBBBBBk...","..kBkkBBBkkBk...","..kBkkBBBkkBk...","..kBBBBkBBBBk...","...kBkBkBkBk....","....kkkkkkk.....","..kk.kBBBk.kk...",".kBk.kBBBk.kBk..",".kBkkBkBkBkkBk..","..k..kBBBk..k...","......kBk.......",".....kBkBk......","....kBk.kBk.....","....kk...kk....."],
 oni:["................","................","......kkkk......",".....kWWWWk.....","....kWWWWWWk....","...kWWWWWWWWk...","..kWWWWWWWWWWk..","..kWWWkkkkWWWk..","..kWWkhhhhkWWk..","..kWWkhhhhkWWk..","...kkkkkkkkkk...","................","................","................","................","................"],
 kasa:[".......kk.......","......kRRk......",".....kRWRRk.....","....kRRWWRRk....","...kRRRWWRRRk...","..kRWkkWRRRRRk..","..kRWkkWRRRRRk..",".kRRRRRRRRRRRRk.",".kRRRkRRRRkRRRk.",".kkkkkkrrkkkkkk.",".......rr.......",".......kk.......",".......kk.......",".......kk.......",".....kkkkkk.....",".....kyyyyk....."],
 coin:["...kkkk...","..kyyyyk..",".kyWyyyyk.",".kyWyyyyk.","kyWyyyyyyk","kyyOOOOyyk","kyyyyyyyyk","kyyOOOOyyk","kyyyyyyyyk",".kyyyyyyk.","..kyyyyk..","...kkkk..."],
 box:["................","................","................","..kkkkkkkkkkkk..","..kTTTTTTTTTTk..",".kTTTTTTTTTTTTk.",".kttttttttttttk.",".kkkkkkyykkkkkkk",".kTTTTkyykTTTTk.",".kTTTTTkkTTTTTk.",".kTyTTTTTTTTyTk.",".kTTTTTTTTTTTTk.",".kttttttttttttk.",".kkkkkkkkkkkkkk.","................","................"],
 hon:["................","................","................",".kkkkkk..kkkkkk.","kWWWWWWkkWWWWWWk","kWWkkWWkkWWkkWWk","kWWkkWWkkWWkkWWk","kWWWWWWkkWWWWWWk","kWWWRRRRRRRRWWWk","kWWWWkWkkWkWWWWk","kPPPPPPkkPPPPPPk",".kkkkkkkkkkkkkk.","................","................","................","................"],
 kooni:["...y.......y....","...yk.....ky....","....kkkkkkk.....","...kRRRRRRRk....","..kRRRRRRRRRk...","..kRWkRRRWkRk...","..kRkkRRRkkRk...","..kRRRRRRRRRk...","..kRRWkkkWRRk...","...kRRRRRRRk....","..kkkyykyykkk...",".kRkyyykyyykRk..",".kRkkyykyykkRk..","...kRRk.kRRk....","...kRRk.kRRk....","...kkk...kkk...."],
 heart:[".kk.kk..","kRRkRRk.","kRRRRRk.","kRRRRRk.",".kRRRk..","..kRk...","...k....","........"],
 crown:["y......y","yy....yy",".yy..yy.","..yyyy..","..kyyk.."]
};
const IMG={};
for(const k in SPR){const rows=SPR[k],h=rows.length,w=rows[0].length;
 const mk=(flip,white)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  rows.forEach((r,y)=>{for(let i=0;i<w;i++){const ch=r[i];if(ch==='.'||!PAL[ch])continue;x.fillStyle=white?'#ffffff':PAL[ch];x.fillRect(flip?w-1-i:i,y,1,1)}});return c};
 IMG[k]={n:mk(0,0),f:mk(1,0),w:mk(0,1),wf:mk(1,1)}}
function spr(k,x,y,flip,white,s=1){const I=IMG[k],c=white?(flip?I.wf:I.w):(flip?I.f:I.n);ctx.drawImage(c,rq(x),rq(y),c.width*s,c.height*s)}

/* ---------- stages ---------- */
const STAGES=[
 {name:'おはかの よる',theme:0,len:112,song:'s0',boss:'pum',bossName:'ちょうちん大王',
  pits:[[22,2],[47,2],[71,2]],plats:[[14,4,4],[30,4,5],[45,4,4],[58,4,4],[78,4,6]],blocks:[[37,5,2,2],[64,6,1,1],[88,5,2,2]],
  spawn:[[9,'zom'],[16,'bat',1],[25,'zom'],[29,'hone'],[33,'gho',2],[40,'zom'],[43,'hone'],[66,'kasa'],[68,'zom'],[75,'bat',1],[80,'hone'],[84,'gho',2],[92,'zom'],[95,'kasa']],
  boxes:[[12,'coin'],[35,'coin'],[44,'oni'],[86,'coin']],
  room:{x:50,prize:'kiai',waves:[[['zom',0],['zom',0],['bat',1,1]],[['hone',-1],['kasa',1],['gho',1,2],['zom',0]]]},
  items:[[32,3],[90,4]]},
 {name:'ゆうれい やしき',theme:1,len:116,song:'s1',boss:'ske',bossName:'がしゃどくろ',
  pits:[[26,2],[54,2],[80,2]],plats:[[12,4,5],[24,4,6],[40,4,4],[52,4,6],[66,4,5],[78,4,6],[92,4,4]],blocks:[[20,5,2,2],[35,6,2,1],[46,5,1,2],[72,5,2,2],[97,5,2,2]],
  spawn:[[8,'gho',3],[14,'pum'],[18,'hone'],[22,'bat',1],[28,'gho',2],[33,'kasa'],[38,'pum'],[44,'hone'],[50,'gho',2],[76,'gho',3],[78,'kasa'],[86,'pum'],[90,'bat',1],[95,'hone'],[100,'gho',2]],
  boxes:[[10,'coin'],[30,'coin'],[48,'oni'],[84,'coin'],[99,'coin']],
  chand:[16,31,43,63,75,88],
  room:{x:58,prize:'kiai',waves:[[['hone',-1],['hone',1],['gho',1,2]],[['kasa',-1],['pum',1],['bat',-1,1],['hone',1]]]},
  items:[[27,3],[55,3],[93,3]]},
 {name:'おばけ なつまつり',theme:2,len:120,song:'s2',boss:'gho',bossName:'ゆうれい大将',
  pits:[[18,2],[40,2],[66,4],[88,4]],plats:[[10,4,4],[22,4,4],[34,4,5],[58,4,6],[74,4,4],[84,4,3],[98,4,4]],blocks:[[28,5,2,2],[52,6,2,1],[70,5,1,2],[94,5,2,2]],
  mplats:[[65,68,6],[87,91,6]],
  spawn:[[8,'pum'],[14,'bat',1],[21,'gho',2],[26,'hone'],[32,'kasa'],[37,'bat',1],[60,'gho',2],[62,'hone'],[68,'bat',1],[73,'kasa'],[78,'pum'],[86,'gho',2],[92,'bat',1],[97,'hone'],[102,'kasa']],
  boxes:[[12,'coin'],[30,'coin'],[60,'oni'],[82,'coin'],[100,'coin']],
  room:{x:44,prize:'kiai',waves:[[['kasa',-1],['kasa',1],['gho',1,2]],[['hone',-1],['pum',1],['bat',1,1],['zom',0],['gho',-1,3]]]},
  items:[[24,3],[86,2]]},
 {name:'よるの がっこう',theme:3,len:120,song:'s3',boss:'kasa',bossName:'からかさ大将',
  pits:[[20,2],[44,2],[72,3],[90,2]],plats:[[12,4,3],[26,4,4],[36,4,3],[52,4,5],[64,4,3],[80,4,4],[96,4,3]],blocks:[[32,5,1,2],[48,6,2,1],[60,5,1,2],[86,5,2,2]],
  mplats:[[71,73,6]],
  spawn:[[8,'hon',1],[16,'zom'],[18,'gho',2],[24,'hone'],[30,'hon',1],[34,'kasa'],[40,'zom'],[46,'gho',2],[50,'hone'],[70,'hon',1],[77,'kasa'],[82,'hone'],[88,'gho',2],[94,'zom'],[100,'hon',1],[103,'kasa']],
  boxes:[[10,'coin'],[28,'coin'],[38,'oni'],[84,'coin'],[98,'coin']],
  room:{x:54,prize:'kiai',waves:[[['hon',-1,1],['hone',1],['zom',0]],[['kasa',-1],['kasa',1],['gho',1,2],['hon',-1,2],['hone',1]]]},
  items:[[27,3],[81,3]]},
 {name:'おにの しろ',theme:4,len:124,song:'s4',boss:'akaoni',bossName:'おに大将',
  pits:[[18,2],[38,3],[62,2],[84,4],[100,2]],plats:[[10,4,4],[24,4,4],[36,4,6],[50,4,4],[66,4,4],[76,4,4],[92,4,4],[104,4,3]],blocks:[[30,5,2,2],[46,6,1,1],[58,5,1,2],[72,5,2,2],[96,6,2,1]],
  mplats:[[83,86,6]],chand:[14,28,44,70,90],
  spawn:[[8,'kooni'],[13,'bat',1],[20,'kasa'],[26,'gho',2],[33,'kooni'],[42,'hone'],[48,'bat',1],[54,'kooni'],[80,'kasa'],[82,'gho',2],[90,'kooni'],[94,'bat',1],[98,'hone'],[106,'kooni']],
  boxes:[[11,'coin'],[22,'coin'],[44,'oni'],[56,'coin'],[94,'coin'],[108,'coin']],
  room:{x:64,prize:'kiai',waves:[[['kooni',-1],['kooni',1],['bat',1,1]],[['hone',-1],['kasa',1],['gho',-1,2],['kooni',1],['zom',0]]]},
  items:[[25,3],[67,3],[93,3]]}
];
function build(s){
 const m=Array.from({length:9},()=>Array(s.len).fill('.'));
 for(let x=0;x<s.len;x++){m[7][x]='#';m[8][x]='#'}
 for(const [a,l] of s.pits)for(let x=a;x<a+l;x++){m[7][x]='.';m[8][x]='.'}
 for(const [x0,r,l] of s.plats)for(let x=x0;x<x0+l;x++)m[r][x]='=';
 for(const [x0,r,w,h] of s.blocks)for(let y=r;y<r+h;y++)for(let x=x0;x<x0+w;x++)m[y][x]='#';
 return m;
}

/* ---------- save ---------- */
let save={clear:{},best:{},mute:false};
// 記録は殻の Shell.createStore (kakugawari:osuberiyashiki) の data.app.save
const rec=Shell.createStore({app:APP.id,defaults:{app:{save:null}}});
{const d=rec.data.app.save;if(d&&d.clear)save={...save,...d}}
function store(){rec.data.app.save=save;rec.save()}

/* ---------- sound ---------- */
let AC=null,master=null,noiseBuf=null,bgm=null,bgmT=null;
function audio(){
 if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.6;master.connect(AC.destination);
  noiseBuf=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}}
 if(AC&&AC.state!=='running')AC.resume().catch(()=>{});
}
function tone(f,d,type,v,f2,dl=0){if(!AC||save.mute)return;const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.02)}
function noise(d,v,fq){if(!AC||save.mute)return;const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=fq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+d)}
function sfx(n){try{
 if(n==='jump')tone(330,.12,'square',.06,660);
 if(n==='slash')noise(.09,.14,3200);
 if(n==='hit'){tone(240,.12,'square',.07,90);noise(.06,.1,1400)}
 if(n==='pop')tone(620,.16,'triangle',.12,1300);
 if(n==='hurt')tone(420,.28,'sawtooth',.07,110);
 if(n==='item')[0,4,7,12].forEach((s,i)=>tone(523*2**(s/12),.1,'square',.05,0,i*.06));
 if(n==='boss')tone(110,.6,'sawtooth',.08,55);
 if(n==='thud')tone(90,.2,'triangle',.18,40);
 if(n==='clear')[0,4,7,12,7,12,16].forEach((s,i)=>tone(523*2**(s/12),.16,'square',.06,0,i*.11));
 if(n==='coin'){tone(988,.06,'square',.04);tone(1319,.12,'square',.04,0,.06)}
 if(n==='throw'){noise(.06,.1,5200);tone(900,.08,'triangle',.05,1600)}
 if(n==='swoosh')noise(.18,.12,800);
 if(n==='break'){noise(.14,.16,700);tone(180,.12,'square',.05,90)}
 if(n==='reform')tone(260,.25,'triangle',.08,620);
 if(n==='creak')tone(150,.35,'sawtooth',.04,120);
 if(n==='fire'){tone(500,.12,'square',.05,250);noise(.08,.08,2600)}
 if(n==='rumble'){noise(.9,.25,120);tone(55,.9,'sawtooth',.06,40)}
 if(n==='roar'){tone(160,.5,'sawtooth',.09,70);noise(.4,.08,400)}
 if(n==='slash1')noise(.09,.14,4200);
 if(n==='slash2'){noise(.14,.18,5200);tone(700,.12,'square',.04,1400)}
 if(n==='spark')tone(1600,.05,'square',.03,2400);
 if(n==='voice')[0,4,2,7,9,12].forEach((s,i)=>tone(523*2**(s/12),.07,'square',.05,0,i*.07));
 if(n==='hissatsu'){noise(.6,.2,2000);[0,4,7,12,16].forEach((s,i)=>tone(392*2**(s/12),.25,'sawtooth',.05,0,i*.06))}
 if(n==='full')[0,7,12,16,19,24].forEach((s,i)=>tone(523*2**(s/12),.12,'square',.05,0,i*.05));
 if(n==='clang'){tone(1800,.12,'square',.05,2600);tone(1200,.18,'triangle',.06,900)}
 if(n==='jump2'){tone(440,.1,'square',.05,880);tone(660,.12,'triangle',.05,1320,.05)}
 if(n==='over')[7,4,0,-5].forEach((s,i)=>tone(392*2**(s/12),.3,'triangle',.1,0,i*.22));
}catch(e){}}
const SONGS={
 room:{bpm:184,mel:[64,65,64,0,69,0,64,65,64,0,70,0,69,0,65,0,64,65,64,0,71,0,72,71,69,0,65,0,64,0,0,0],bas:[40,40,40,40,41,41,41,41,40,40,40,40,45,45,44,44]},
 s3:{bpm:150,mel:[76,0,72,0,74,0,67,0,67,0,74,0,76,0,72,0,76,79,76,72,74,0,71,0,72,0,74,72,71,0,69,0],bas:[48,55,43,50,43,50,48,55,48,55,43,50,45,52,45,52]},
 s4:{bpm:160,mel:[69,0,72,74,76,0,74,72,69,0,67,69,72,0,0,0,76,0,79,76,74,0,72,74,76,0,74,72,69,0,0,0],bas:[45,45,52,52,43,43,50,50,45,45,52,52,40,40,47,47]},
 s0:{bpm:150,mel:[64,0,65,0,69,0,71,0,72,0,71,69,65,0,64,0,69,0,71,72,76,0,72,71,69,0,65,0,64,0,0,0,64,0,65,69,71,0,72,0,76,0,77,76,72,0,71,0,69,71,72,71,69,0,65,64,0,0,64,0,52,0,0,0],bas:[40,47,40,47,41,48,41,48,45,52,45,52,40,47,40,0,40,47,40,47,41,48,41,48,45,52,44,52,40,47,40,0]},
 s1:{bpm:150,mel:[69,0,0,70,0,0,74,0,72,0,70,0,69,0,0,0,0,0,74,0,0,76,0,0,77,0,76,0,74,0,72,0,0,0,0,0,70,0,69,0,0,0,65,0,0,0,69,0],bas:[45,52,52,46,53,53,50,57,57,45,52,52,45,52,52,46,53,53,41,48,48,45,52,52]},
 s2:{bpm:168,mel:[72,0,74,77,79,0,77,74,72,0,69,72,74,0,0,0,79,0,81,79,77,0,74,77,79,77,74,72,74,0,0,0],bas:[48,55,48,55,50,57,50,57,53,60,53,60,43,50,43,50]},
 boss:{bpm:172,mel:[69,0,70,69,0,74,0,70,69,0,65,0,64,0,0,0,69,0,70,74,0,76,77,76,74,0,70,0,69,0,0,0],bas:[45,45,45,45,46,46,46,46,41,41,41,41,40,40,40,40]}
};
function note(m,d,type,v,t){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.02)}
function song(n){if(!AC)return;bgm=n?{s:SONGS[n],i:0,next:AC.currentTime+.08}:null;if(!bgmT)bgmT=setInterval(sched,30)}
function taiko(t,v){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(48,t+.16);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(master);o.start(t);o.stop(t+.22)}
function sched(){if(!bgm||!AC)return;const s=bgm.s,st=60/s.bpm/2;
 while(bgm.next<AC.currentTime+.15){const i=bgm.i,m=s.mel[i%s.mel.length];
  if(!save.mute){if(i%8===0||i%8===3)taiko(bgm.next,i%8===0?.22:.14);if(m)note(m,st*.85,'square',.04,bgm.next);if(i%2===0){const b=s.bas[(i/2)%s.bas.length];if(b)note(b,st*1.7,'triangle',.1,bgm.next)}}
  bgm.i++;bgm.next+=st}}

/* ---------- game state ---------- */
let off=-96,mode='title',LV=null,ST=null,st=0,P=null,cam=0,enemies=[],shots=[],pshots=[],parts=[],items=[],boxes=[],flyers=[],floats=[],chands=[],mplats=[],boss=null,bossLock=false,arenaX=0,score=0,timer=0,shake=0,frame=0,spawned=null,stop=0,combo=0,comboT=0,maxCombo=0,coins=0,room=null,banT=null,nekos=[],nekoGot=0,ptime=0,gateH=0,ren=0,renT=0,renPop=0,kiai=0,flash=0,slashFX=[];const KIAI=20;
const K={L:0,R:0,A:0,B:0,C:0},PK={A:0,B:0,C:0};
const GROUND=['zom','pum','hone','kasa','kooni'];

function solid(tx,ty){if(tx<0||tx>=ST.len)return true;if(ty<0||ty>=9)return false;return LV[ty][tx]==='#'}
function plat(tx,ty){if(tx<0||tx>=ST.len||ty<0||ty>=9)return false;return LV[ty][tx]==='='}
function groundY(tx){if(tx<0||tx>=ST.len)return null;for(let r=0;r<9;r++)if(LV[r][tx]==='#'||LV[r][tx]==='=')return r*16;return null}
function phys(e,useP){
 e.bump=0;e.x+=e.vx;
 const t0=Math.floor(e.y/16),t1=Math.floor((e.y+e.h-1)/16);
 if(e.vx>0){const tx=Math.floor((e.x+e.w-1)/16);for(let ty=t0;ty<=t1;ty++)if(solid(tx,ty)){e.x=tx*16-e.w;e.vx=0;e.bump=1;break}}
 else if(e.vx<0){const tx=Math.floor(e.x/16);for(let ty=t0;ty<=t1;ty++)if(solid(tx,ty)){e.x=(tx+1)*16;e.vx=0;e.bump=1;break}}
 const pb=e.y+e.h;e.y+=e.vy;e.on=false;
 const a=Math.floor(e.x/16),b=Math.floor((e.x+e.w-1)/16);
 if(e.vy>0){const ty=Math.floor((e.y+e.h-1)/16);for(let tx=a;tx<=b;tx++){if(solid(tx,ty)||(useP&&plat(tx,ty)&&pb<=ty*16+1)){e.y=ty*16-e.h;e.vy=0;e.on=true;break}}}
 else if(e.vy<0){const ty=Math.floor(e.y/16);for(let tx=a;tx<=b;tx++)if(solid(tx,ty)){e.y=(ty+1)*16;e.vy=0;break}}
}
const hitAB=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function showBan(main,sub,ms){ban.innerHTML=(sub&&main?`${main}<small>${sub}</small>`:main||`<small>${sub}</small>`);ban.className='on';clearTimeout(banT);banT=setTimeout(()=>ban.className='',ms||1400)}
function ftxt(x,y,s,col){floats.push({x,y,s,col:col||'#fff',t:55})}

function startStage(i){
 st=i;ST=STAGES[i];LV=build(ST);
 P={x:24,y:7*16-14,w:10,h:14,vx:0,vy:0,on:true,face:1,hp:5,inv:0,atk:0,atype:'slash',swing:0,anim:0,coy:0,kb:0,kbv:0,safeX:24,safeY:7*16-14,dead:0,wp:null,ammo:0,chain:0,chainT:0,atkMax:0,spins:0,say:'',sayT:0,onMp:null};
 cam=0;off=-W/2;gateH=0;enemies=[];shots=[];pshots=[];parts=[];flyers=[];floats=[];boss=null;bossLock=false;arenaX=(ST.len-12)*16;score=0;timer=0;ptime=0;shake=0;stop=0;ren=0;renT=0;kiai=0;flash=0;slashFX=[];frame=0;stop=0;combo=0;comboT=0;maxCombo=0;coins=0;
 spawned=ST.spawn.map(()=>false);
 items=ST.items.map(([tx,r])=>({kind:'oni',x:tx*16+3,y:r*16+4,w:10,h:8}));
 boxes=(ST.boxes||[]).map(([tx,c])=>({x:tx*16+1,y:groundY(tx)-12,w:14,h:12,c}));
 {const roomT=ST.room?[ST.room.x,ST.room.x+14]:[-1,-1],used=new Set(boxes.map(b=>Math.floor(b.x/16)));let k=0;
  for(let tx=7;tx<ST.len-15;tx+=10){let t=tx;while(t<tx+5&&(LV[7][t]!=='#'||LV[6][t]!=='.'||LV[5][t]!=='.'||LV[7][t-1]!=='#'||LV[7][t+1]!=='#'||used.has(t)||(t>=roomT[0]&&t<=roomT[1])))t++;
   if(t>=tx+5)continue;k++;const r=hsh(t*3+st);boxes.push({x:t*16+2,y:112-14,w:12,h:14,jar:1,c:r<.15?'gho':r<.3?'oni':r<.55?'coin6':'coin3'})}}
 nekos=[];nekoGot=0;{const ps=ST.plats.slice().sort((a,b)=>a[0]-b[0]).filter(p=>!ST.room||p[0]+p[2]<ST.room.x||p[0]>ST.room.x+14),n=ps.length;
  for(const i of [Math.floor(n*.15),Math.floor(n*.5),n-1]){const p=ps[Math.min(n-1,i)];if(!p)continue;const tx=p[0]+p[2]-1;if(nekos.some(q=>q.tx===tx))continue;nekos.push({tx,x:tx*16+2,y:(p[1]-1)*16+2,w:12,h:13})}}
 chands=(ST.chand||[]).map(tx=>({x:tx*16+2,y:6,w:12,h:10,st:0,t:0,vy:0}));
 mplats=(ST.mplats||[]).map(([a,b,r])=>({x:a*16,y:r*16+8,w:32,h:5,a:a*16,b:b*16,d:1,dx:0}));
 room=ST.room?{x:ST.room.x*16,w:W,waves:ST.room.waves,st:0,wi:0,q:[],qt:0,sh:0}:null;
 ov.className='';mode='intro';song(ST.song);
 showBan(`ステージ ${i+1}`,ST.name,1500);
 setTimeout(()=>{if(mode==='intro')mode='play'},1500);
 updScore();
}
function updScore(){$('score').textContent=String(score).padStart(5,'0')}

function spawnAt(t,x,row){
 const tx=Math.floor((x+6)/16),e={t,x,y:0,w:12,h:14,vx:0,vy:0,hp:1,face:-1,f:0,hit:-1,inv:0,kbt:0};
 if(GROUND.includes(t)){const gy=groundY(tx);if(gy==null)return null;e.hp=t==='kooni'?3:2;if(t==='pum')e.h=12;e.y=gy-e.h;if(t==='zom')e.rise=40}
 if(t==='gho'){e.y=(row??2)*16;e.by=e.y;e.h=12}
 if(t==='bat'||t==='hon'){e.y=(row??1)*16;e.st=0;e.h=10}
 enemies.push(e);return e;
}
function spawnBoss(){
 const t=ST.boss,x=ST.len*16-70;
 if(t==='pum')boss={t,x,y:-60,w:40,h:36,s:3,hp:9};
 if(t==='ske')boss={t,x,y:-60,w:20,h:30,s:2,hp:10};
 if(t==='gho')boss={t,x,y:56,w:36,h:36,s:3,hp:11,a:0,by:56};
 if(t==='kasa')boss={t,x,y:-60,w:34,h:42,s:3,hp:11};
 if(t==='akaoni')boss={t,x,y:-60,w:36,h:42,s:3,hp:14,wind:0,dash:0,stun:0};
 Object.assign(boss,{vx:0,vy:0,f:0,n:0,inv:0,face:-1,hit:-1,max:boss.hp});sfx('boss');
 showBan('ボス！',ST.bossName,1100);
}
function puff(x,y,n,col){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=.6+Math.random()*1.8;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-.8,life:30+Math.random()*20,c:col||(Math.random()<.7?'#ffffff':'#ffe8a8'),sz:Math.random()<.5?2:3})}}
function hurt(src){
 if(P.inv||P.dead)return;P.hp--;P.inv=boss?120:80;P.kb=12;P.kbv=(P.x+P.w/2<src.x+src.w/2?-1:1)*1.7;P.vy=-2.4;sfx('hurt');shake=8;
 puff(P.x+5,P.y+6,8,'#ffffff');
 if(P.hp<=0)die();
}
function die(){P.dead=1;P.vy=-3.5;mode='dying';timer=0;song(null);sfx('over')}
function dropCoin(x,y){items.push({kind:'coin',x,y,w:10,h:12,vx:(Math.random()-.5)*2.4,vy:-2.6-Math.random()*1.2,life:600,t:0,sp:Math.random()*60|0})}
function floorBelow(tx,y){for(let r=Math.max(0,Math.floor(y/16));r<9;r++)if(solid(tx,r)||plat(tx,r))return r*16;return null}
function sprOf(e){return e.t==='bat'?'bat0':e.t==='hone'?'ske':e.t}
function defeat(e,dir){
 e.gone=1;combo++;comboT=120;maxCombo=Math.max(maxCombo,combo);score+=100*combo;updScore();
 ftxt(e.x+6,e.y-2,'+'+100*combo,combo>1?'#ffd24a':'#ffffff');
 flyers.push({k:sprOf(e),x:e.x-2,y:e.y-2,vx:(dir||1)*2.4,vy:-3.6,r:0,fl:e.face<0});
 puff(e.x+e.w/2,e.y+e.h/2,12);sfx('pop');stop=Math.max(stop,5);
 const n=Math.random()<.5?1:2;for(let i=0;i<n;i++)dropCoin(e.x+3,e.y+2);
}
function addHit(x,y){ren++;renT=80;renPop=8;const was=kiai;kiai=Math.min(KIAI,kiai+1);if(was<KIAI&&kiai>=KIAI){ftxt(P.x+5,P.y-12,'ひっさつ OK！','#ffd24a');sfx('full')}
 for(let i=0;i<6;i++){const a=Math.random()*6.28;parts.push({x,y,vx:Math.cos(a)*2.6,vy:Math.sin(a)*2.6,life:10,c:i%2?'#ffffff':'#ffe060',sz:2})}sfx('spark');
 const M={10:['いいぞ！',300],20:['すごい！',600],30:['おすべり むそう！',1000],50:['でんせつの さむらい！',2000]}[ren];if(M){score+=M[1];updScore();ftxt(P.x+5,P.y-16,M[0]+' +'+M[1],'#ff6aa0');sfx('item')}}
function hitEnemy(e,n,dir){
 if(e.rise>0||e.gone)return false;
 if(e.pile>0){defeat(e,dir);return true}
 e.hp-=n;e.inv=10;stop=Math.max(stop,3);sfx('hit');addHit(e.x+e.w/2,e.y+e.h/2);
 if(e.t==='gho'||e.t==='bat')e.x+=dir*8;else{e.vx=dir*2.2;e.kbt=8}
 if(e.hp<=0){
  if(e.t==='hone'){e.pile=170;e.hp=0;puff(e.x+6,e.y+10,8,'#f2eee2');sfx('break');ftxt(e.x+6,e.y-4,'ばらばら','#f2eee2');return true}
  defeat(e,dir)}
 return true;
}
function hitBoss(n){
 const b=boss;b.hp-=n;b.inv=14;addHit(b.x+b.w/2,b.y+b.h/2);
 if(!b.half&&b.hp>0&&b.hp<=b.max/2){b.half=1;items.push({kind:'oni',x:ST.len*16-W/2-5,y:-10,w:10,h:8,vx:0,vy:0,phys:1});ftxt(ST.len*16-W/2,30,'おにぎり！','#fff')}stop=Math.max(stop,4);sfx('hit');puff(b.x+b.w/2,b.y+b.h/2,6);score+=50*n;updScore();
 if(b.hp<=0){score+=2000;updScore();puff(b.x+b.w/2,b.y+b.h/2,40);sfx('pop');boss=null;shots=[];mode='won';timer=0;song(null);sfx('clear')}
}
const bossVis=()=>boss&&(boss.t!=='gho'||boss.a>.5);
function breakBox(b){
 b.gone=1;sfx('break');score+=30;updScore();
 if(b.jar){for(let i=0;i<12;i++){const a=Math.random()*6.28;parts.push({x:b.x+6,y:b.y+7,vx:Math.cos(a)*2,vy:Math.sin(a)*2-1.5,life:28,c:i%3?'#e8eef8':'#3a5ab0',sz:2})}
  if(b.c==='gho'){const e=spawnAt('gho',b.x-2,0);if(e){e.y=e.by=b.y-6}ftxt(b.x+6,b.y-8,'わっ！','#ffffff')}
  else if(b.c==='oni')items.push({kind:'oni',x:b.x+1,y:b.y,w:10,h:8,vx:0,vy:-3,phys:1});
  else{const n=b.c==='coin6'?6:3;for(let i=0;i<n;i++)dropCoin(b.x+1,b.y);if(n===6)ftxt(b.x+6,b.y-8,'あたり！','#ffd24a')}
  return}
 puff(b.x+7,b.y+6,10,'#a0683a');
 if(b.c==='coin')for(let i=0;i<6;i++)dropCoin(b.x+3,b.y);
 else items.push({kind:b.c,x:b.x+2,y:b.y-4,w:10,h:b.c==='oni'?8:10,vx:0,vy:-3,phys:1});
}
function startAttack(){
 if(kiai>=KIAI){hissatsu();return}
 P.swing++;
 if(!P.on){if(P.spins>=3)return;P.spins++;P.atype='spin';P.atk=P.atkMax=20;sfx('slash');return}
 const cont=P.atype==='slash'&&(P.atk>0||P.chainT>0)&&P.chain<2;
 P.chain=cont?P.chain+1:0;P.atype='slash';P.atk=P.atkMax=[16,15,22][P.chain];sfx(['slash','slash1','slash2'][P.chain]);
 if(P.chain===2)P.vx=P.face*2;
}
function hissatsu(){kiai=0;mode='hissatsu';timer=0;P.atk=0;slashFX=[];sfx('hissatsu');showBan('おすべり 乱れ斬り！','',1300)}
function subAttack(){
 P.swing++;
 if(P.wp==='hi'){P.atype='throw';P.atk=14;pshots.push({kind:'fire',x:P.x+(P.face>0?P.w:-6),y:P.y+2,w:6,h:6,vx:P.face*2.6,vy:-1.2,g:.2,dmg:2,life:110});sfx('fire')}
 else if(P.wp==='shu'){P.atype='throw';P.atk=12;pshots.push({x:P.x+(P.face>0?P.w:-6),y:P.y+4,w:6,h:6,vx:P.face*3.6,life:70});sfx('throw')}
 else if(P.wp==='tsuchi'){P.atype='hammer';P.atk=26;sfx('swoosh')}
 useAmmo();
}
function updWp(){const b=$('cbtn'),a=$('camm');if(!b)return;const N={shu:'しゅりけん',tsuchi:'おおづち',hi:'ひのたま'};if(P&&P.wp){b.classList.remove('off');a.textContent=N[P.wp]+' '+P.ammo}else{b.classList.add('off');a.textContent='なし'}}
function useAmmo(){P.ammo--;if(P.ammo<=0){P.wp=null;P.ammo=0}updWp()}
function atkBox(){
 if(P.atk<=0)return null;
 if(P.atype==='slash'){const t=P.atkMax-P.atk;if(P.chain===2){if(t>=5&&t<=13)return{x:P.face>0?P.x+P.w-2:P.x-26,y:P.y-1,w:28,h:16,n:2,big:1}}else if(t>=2&&t<=9)return{x:P.face>0?P.x+P.w-2:P.x-16,y:P.y+1,w:18,h:13,n:1}}
 if(P.atype==='spin'&&P.atk>=3&&P.atk<=18)return{x:P.x-13,y:P.y-3,w:P.w+26,h:P.h+6,n:1,spin:1};
 if(P.atype==='hammer'&&P.atk>=10&&P.atk<=14)return{x:P.face>0?P.x+P.w-2:P.x-28,y:P.y-6,w:30,h:22,n:2};
 return null;
}
function hammerHit(){
 shake=9;sfx('thud');const gx=P.x+P.w/2+P.face*16,gy=P.y+P.h;
 for(let i=0;i<14;i++)parts.push({x:gx+(Math.random()-.5)*24,y:gy,vx:(Math.random()-.5)*3.4,vy:-Math.random()*2.4,life:26,c:'#e8d8b0',sz:2});
 for(const e of enemies){if(e.gone||e.rise>0||!GROUND.includes(e.t))continue;if(Math.abs(e.x+6-gx)<76&&Math.abs(e.y+e.h-gy)<20&&e.hit!==P.swing){e.hit=P.swing;hitEnemy(e,1,Math.sign(e.x+6-gx)||P.face)}}
 if(boss&&boss.t!=='gho'&&boss.on&&boss.inv===0&&boss.hit!==P.swing&&Math.abs(boss.x+boss.w/2-gx)<84){boss.hit=P.swing;hitBoss(1)}
}
function roomSpawn(t,side,row){
 const x=side<0?room.x+8:room.x+W-22;
 let e=null;
 if(t==='zom'){const xs=room.x+24+Math.random()*(W-60);e=spawnAt('zom',xs,row)}
 else e=spawnAt(t,x,row);
 if(e){e.wave=1;if(t==='bat'||t==='hon')e.st=1}
}

/* ---------- update ---------- */
function update(){
 frame++;
 const pA=K.A&&!PK.A,pB=K.B&&!PK.B,pC=K.C&&!PK.C;PK.A=K.A;PK.B=K.B;PK.C=K.C;
 for(const f of floats){f.y-=.4;f.t--}floats=floats.filter(f=>f.t>0);
 for(const f of flyers){f.x+=f.vx;f.y+=f.vy;f.vy+=.22;f.r+=.32}flyers=flyers.filter(f=>f.y<H+40);
 if(mode==='dying'){P.vy=Math.min(MAXF,P.vy+G);P.y+=P.vy;timer++;upParts();if(timer>100)gameOver();return}
 if(mode==='hissatsu'){timer++;upParts();if(shake>0)shake--;if(flash>0)flash--;
  if(timer%5===0&&timer<46){const a=Math.random()*3.14,cx=cam+W/2+(Math.random()-.5)*W*.6,cy=60+(Math.random()-.5)*50;slashFX.push({x:cx,y:cy,a,t:14});sfx('slash'+(timer%3===0?'1':''))}
  for(const f of slashFX)f.t--;slashFX=slashFX.filter(f=>f.t>0);
  if(timer===50){flash=12;shake=12;sfx('thud');shots=[];
   for(const e of enemies)if(!e.gone&&e.x>cam-16&&e.x<cam+W+8){e.rise=0;addHit(e.x+e.w/2,e.y+e.h/2);defeat(e,Math.sign(e.x-P.x)||1)}
   if(bossVis()&&boss.x<cam+W){boss.inv=0;hitBoss(3)}}
  if(mode==='hissatsu'&&timer>=72)mode='play';
  enemies=enemies.filter(e=>!e.gone);return}
 if(mode==='roomin'){timer++;upParts();if(shake>0)shake--;
  cam+=Math.max(-3,Math.min(3,room.x-cam));
  if(timer<=30)room.sh=Math.min(112,timer*3.8);if(timer===30){shake=8;sfx('thud')}
  if(timer===36)showBan('おばけべや！',`ぜんぶ たおせ！　なみ 1/${room.waves.length}`,1700);
  P.vy=Math.min(MAXF,P.vy+G);phys(P,true);if(P.x<room.x+10)P.x=room.x+10;if(P.x>room.x+room.w-P.w-10)P.x=room.x+room.w-P.w-10;
  if(timer>=95){mode='play';song('room')}
  return}
 if(mode==='roomout'){timer++;upParts();if(shake>0)shake--;
  if(timer%8===0&&timer<64)puff(room.x+16+Math.random()*(room.w-32),20+Math.random()*50,8,['#ffd24a','#ff6aa0','#7ab0ff','#7ac860'][timer/8%4|0]);
  const pz=room.prize;if(pz&&timer>40){pz.vy=Math.min(5,pz.vy+.3);pz.y+=pz.vy;if(pz.y>=pz.gy){boxes.push({x:pz.x,y:pz.gy,w:14,h:12,c:ST.room.prize});puff(pz.x+7,pz.gy+12,10,'#ffe8a8');sfx('thud');shake=4;room.prize=null}}
  if(timer>70)room.sh=Math.max(0,room.sh-4);
  P.vy=Math.min(MAXF,P.vy+G);phys(P,true);
  if(timer>=110&&!room.prize){mode='play';song(ST.song)}
  return}
 if(mode==='bossin'){timer++;upParts();if(shake>0)shake--;
  cam+=Math.max(-2,Math.min(2,ST.len*16-W-cam));
  if(timer<=30)gateH=Math.min(92,timer*3.1);if(timer===30){shake=8;sfx('thud')}
  if(timer===50)spawnBoss();
  if(timer===118){P.say='おすべりいたす！';P.sayT=80;P.vy=-2.6;P.on=false;sfx('voice')}
  if(timer===134){const healed=P.hp<5;P.hp=5;kiai=KIAI;puff(P.x+5,P.y+4,16,'#ff9ac0');sfx('full');ftxt(P.x+5,P.y-26,healed?'ハート ぜんかい！':'きあい MAX！','#ff6aa0');if(healed)setTimeout(()=>ftxt(P.x+5,P.y-26,'きあい MAX！','#ffd24a'),500)}
  if(P.sayT>0)P.sayT--;
  if(boss){if(boss.t==='gho')boss.a=Math.min(1,(timer-50)/40);else{boss.vy=Math.min(6,boss.vy+.3);const was=boss.on;phys(boss,false);if(boss.on&&!was){shake=12;sfx('thud');puff(boss.x+boss.w/2,boss.y+boss.h,16,'#e8d8b0')}}}
  P.vy=Math.min(MAXF,P.vy+G);P.vx=0;phys(P,true);if(P.x<arenaX+18)P.x=arenaX+18;
  if(timer>=205){mode='play';song('boss');P.sayT=0}
  return}
 if(mode==='won'){timer++;upParts();if(shake>0)shake--;if(flash>0)flash--;if(timer%10===0&&timer<80)puff(cam+30+Math.random()*(W-60),30+Math.random()*60,10,['#ffd24a','#ff6aa0','#7ab0ff'][timer/10%3|0]);if(timer>150)stageClear();return}
 if(mode!=='play')return;
 if(stop>0){stop--;return}
 timer++;ptime++;
 if(comboT>0)comboT--;else combo=0;
 /* moving platforms */
 for(const m of mplats){m.dx=m.d*.6;m.x+=m.dx;if(m.x>=m.b)m.d=-1;if(m.x<=m.a)m.d=1}
 /* player */
 let dir=(K.R?1:0)-(K.L?1:0);
 if(P.atype==='hammer'&&P.atk>0&&P.on)dir=0;
 P.vx=dir*SPD;if(dir)P.face=dir;
 if(P.kb>0){P.kb--;P.vx=P.kbv}
 if(P.onMp)P.x+=P.onMp.dx;
 if(P.on){P.coy=6;P.dj=0}else if(P.coy>0)P.coy--;
 if(P.flip>0)P.flip--;
 if(pA&&P.coy>0){P.vy=JV;P.coy=0;P.on=false;sfx('jump')}
 else if(pA&&!P.dj){P.dj=1;P.vy=JV*.92;P.flip=16;P.spins=0;sfx('jump2');for(let i=0;i<8;i++){const a=i/8*6.28;parts.push({x:P.x+5,y:P.y+P.h,vx:Math.cos(a)*1.6,vy:Math.sin(a)*.6,life:16,c:'#ffffff',sz:2})}}
 if(!K.A&&P.vy<-2.6)P.vy=-2.6;
 if(P.on)P.spins=0;if(P.chainT>0)P.chainT--;
 if(pB&&(P.atk===0||(P.atype==='slash'&&P.on&&P.atk<=6&&P.chain<2)||(P.atype==='spin'&&P.atk<=5)))startAttack();
 if(P.atk>0){P.atk--;if(P.atype==='hammer'&&P.atk===14)hammerHit();if(P.atk===0&&P.atype==='slash'){P.chainT=P.chain<2?12:0;if(P.chain===2)P.chain=0}}
 if(renT>0)renT--;else ren=0;if(renPop>0)renPop--;if(flash>0)flash--;
 P.vy=Math.min(MAXF,P.vy+G);
 if(P.atype==='spin'&&P.atk>0&&P.vy>0)P.vy*=.6;
 const pb=P.y+P.h;
 phys(P,true);
 P.onMp=null;
 for(const m of mplats)if(P.vy>=0&&pb<=m.y+2&&P.y+P.h>=m.y&&P.x+P.w>m.x+2&&P.x<m.x+m.w-2){P.y=m.y-P.h;P.vy=0;P.on=true;P.onMp=m}
 const lockL=bossLock?arenaX+18:room&&room.st===1?room.x:Math.max(0,cam-4);
 if(P.x<lockL)P.x=lockL;
 if(room&&room.st===1&&P.x>room.x+room.w-P.w)P.x=room.x+room.w-P.w;
 if(P.on&&!P.onMp){const cx=Math.floor((P.x+P.w/2)/16),ty=Math.floor((P.y+P.h)/16);if(solid(cx,ty)||plat(cx,ty)){P.safeX=P.x;P.safeY=P.y}}
 if(P.y>H+16){P.hp--;sfx('hurt');if(P.hp<=0){P.hp=0;die();return}let tx=Math.floor(P.safeX/16)-1;while(tx>0&&(groundY(tx)==null||groundY(tx+1)==null))tx--;P.x=tx*16+3;P.y=groundY(tx)-P.h-2;P.vy=0;P.vx=0;P.inv=90;P.kb=0;P.onMp=null;puff(P.x+5,P.y+6,10)}
 if(P.inv>0)P.inv--;
 P.anim++;
 /* camera */
 const maxC=ST.len*16-W;
 if(bossLock)cam+=Math.max(-2,Math.min(2,maxC-cam));
 else if(room&&room.st===1)cam+=Math.max(-2,Math.min(2,room.x-cam));
 else{const want=Math.round(-W/2+P.w/2+P.face*14);if(off<want)off+=.5;else if(off>want)off-=.5;cam=P.x+off}
 cam=Math.max(0,Math.min(maxC,cam));
 /* boss trigger */
 if(!boss&&!bossLock&&P.x>arenaX+24){bossLock=true;mode='bossin';timer=0;song(null);sfx('rumble');P.vx=0;P.atk=0;enemies=[];shots=[];pshots=[];showBan('','ボスの へや…',1100);return}
 /* room */
 if(room&&room.st===0&&!bossLock&&P.x>room.x+W/2-30&&P.x<room.x+W){room.st=1;room.w=W;room.wi=0;room.q=room.waves[0].slice();room.qt=40;enemies.forEach(e=>{if(e.x<room.x-8||e.x>room.x+W+8)e.gone=1});mode='roomin';timer=0;P.vx=0;P.atk=0;song(null);sfx('rumble');return}
 if(room&&room.st===1){
  if(room.q.length){if(--room.qt<=0){const [t,side,row]=room.q.shift();roomSpawn(t,side,row);room.qt=28}}
  else if(!enemies.some(e=>e.wave&&!e.gone)){room.wi++;
   if(room.wi<room.waves.length){room.q=room.waves[room.wi].slice();room.qt=90;showBan(`なみ ${room.wi+1}/${room.waves.length}`,'つぎの おばけが くるぞ！',1300);sfx('boss')}
   else{room.st=2;mode='roomout';timer=0;P.vx=0;P.atk=0;song(null);sfx('clear');score+=500;updScore();ftxt(P.x+5,P.y-10,'ボーナス +500','#ffd24a');showBan('おばけべや クリア！','たからばこが おちてくるよ',1900);
    let tx=Math.floor((room.x+room.w/2)/16);while(tx>Math.floor(room.x/16)&&(solid(tx,5)||solid(tx,6)||groundY(tx)==null))tx--;room.prize={x:tx*16+1,y:-20,gy:groundY(tx)-12,vy:0}}}}
 /* spawn */
 ST.spawn.forEach((s,i)=>{if(spawned[i])return;if(s[0]*16<cam+W+8&&s[0]*16>cam-16){spawned[i]=true;spawnAt(s[1],s[0]*16+2,s[2])}else if(s[0]*16<=cam-16)spawned[i]=true});
 /* enemies */
 const pc=P.x+P.w/2,pcy=P.y+P.h/2;
 for(const e of enemies){
  e.f++;if(e.inv>0)e.inv--;
  const aim=()=>{e.face=Math.sign(pc-(e.x+e.w/2))||e.face};
  if(e.t==='zom'){if(e.rise>0)e.rise--;else{if(e.kbt>0)e.kbt--;else{aim();e.vx=e.face*.45}e.vy=Math.min(MAXF,e.vy+G);phys(e,false)}}
  if(e.t==='hone'){e.vy=Math.min(MAXF,e.vy+G);
   if(e.pile>0){e.vx=0;e.pile--;if(e.pile===0){e.hp=2;e.inv=10;puff(e.x+6,e.y+8,8,'#f2eee2');sfx('reform');ftxt(e.x+6,e.y-4,'ふっかつ！','#f2eee2')}}
   else if(e.kbt>0)e.kbt--;else{aim();e.vx=e.face*.6}
   phys(e,false)}
  if(e.t==='pum'){e.vy=Math.min(MAXF,e.vy+G);if(e.kbt>0)e.kbt--;else if(e.on){e.vx=0;if(e.f%50===0){aim();e.vy=-3.2;e.vx=e.face*1.1}}phys(e,false);if(!e.on&&e.vx===0&&e.vy!==0&&!e.kbt)e.vx=e.face*1.1}
  if(e.t==='kasa'){e.vy=Math.min(MAXF,e.vy+G);if(e.kbt>0)e.kbt--;else if(e.on){e.vx=0;if(e.f%44===0){aim();e.vy=-4.3;e.vx=e.face*1.3}}phys(e,false);if(!e.on&&e.vx===0&&!e.kbt)e.vx=e.face*1.3}
  if(e.t==='gho'){aim();e.x+=e.face*.35;e.by+=Math.sign(pcy-8-e.by)*.12;e.y=e.by+Math.sin(e.f/20)*8}
  if(e.t==='kooni'){e.vy=Math.min(MAXF,e.vy+G);
   if(e.kbt>0)e.kbt--;else if(e.wind>0){e.wind--;e.vx=0;if(e.wind===0)e.dash=18}else if(e.dash>0){e.dash--;e.vx=e.face*2.2}else{aim();e.vx=e.face*.45;if(e.f%130===90&&Math.abs(pc-e.x)<90){e.wind=24}}
   phys(e,false)}
  if(e.t==='hon'){if(e.st===0){if(Math.abs(pc-e.x)<84)e.st=1}else{aim();e.x+=e.face*.8;e.y+=Math.sin(e.f/7)*1.5+(pcy-6-e.y)*.025}}
  if(e.t==='bat'){if(e.st===0){if(Math.abs(pc-e.x)<80)e.st=1}else{aim();e.x+=e.face*.9;e.y+=Math.sin(e.f/9)*1.3+(pcy-6-e.y)*.02}}
  if(room&&room.st===1&&e.wave){if(e.x<room.x)e.x=room.x;if(e.x>room.x+W-e.w)e.x=room.x+W-e.w}
  if(e.y>H+30)e.gone=1;
  if(!e.gone&&!(e.rise>0)&&!(e.pile>0)&&hitAB({x:P.x+1,y:P.y+2,w:P.w-2,h:P.h-2},{x:e.x+2,y:e.y+2,w:e.w-4,h:e.h-4}))hurt(e);
 }
 /* player attacks */
 const ab=atkBox();
 if(ab){
  for(const e of enemies)if(!e.gone&&e.hit!==P.swing&&hitAB(ab,e)){e.hit=P.swing;hitEnemy(e,ab.n,ab.spin?(Math.sign(e.x-P.x)||1):P.face);if(ab.big){stop=Math.max(stop,7);shake=Math.max(shake,4);if(!e.gone&&e.t!=='gho'&&e.t!=='bat')e.vx=P.face*3.2}}
  for(const b of boxes)if(!b.gone&&hitAB(ab,b))breakBox(b);
  for(const s of shots)if(s.life>0&&hitAB(ab,{x:s.x-3,y:s.y-3,w:s.w+6,h:s.h+6})){s.life=0;pshots.push({kind:'refl',x:s.x,y:s.y,w:7,h:7,vx:(ab.spin?(Math.sign(s.x-P.x)||1):P.face)*4.2,life:90,dmg:2});ftxt(s.x,s.y-6,'カキーン！','#7ab0ff');sfx('clang');stop=Math.max(stop,3)}
 }
 for(const s of pshots){s.x+=s.vx;s.life--;
  if(s.g){s.vy+=s.g;s.y+=s.vy;const tx=Math.floor((s.x+3)/16),ty=Math.floor((s.y+s.h)/16);if(s.vy>0&&(solid(tx,ty)||plat(tx,ty))){s.y=ty*16-s.h;s.vy=-2.6}if(frame%3===0)parts.push({x:s.x+2,y:s.y+3,vx:0,vy:-.3,life:12,c:'#ff8a30',sz:2});if(s.y>H)s.life=0}
  if(solid(Math.floor((s.x+3)/16),Math.floor((s.y+3)/16)))s.life=0;
  for(const e of enemies)if(s.life>0&&!e.gone&&!(e.rise>0)&&hitAB(s,e)){hitEnemy(e,s.dmg||1,Math.sign(s.vx));s.life=0}
  for(const b of boxes)if(s.life>0&&!b.gone&&hitAB(s,b)){breakBox(b);s.life=0}
  if(s.life>0&&bossVis()&&boss.inv===0&&hitAB(s,boss)){hitBoss(s.dmg||1);s.life=0}
  if(s.life<=0)puff(s.x+3,s.y+3,s.kind==='fire'?6:3,s.kind==='fire'?'#ffb040':'#c8ced8')}
 pshots=pshots.filter(s=>s.life>0);
 enemies=enemies.filter(e=>!e.gone);boxes=boxes.filter(b=>!b.gone);
 /* chandeliers */
 for(const ch of chands){
  if(ch.st===0&&Math.abs(pc-(ch.x+6))<28){ch.st=1;ch.t=30;sfx('creak')}
  else if(ch.st===1){if(--ch.t<=0)ch.st=2}
  else if(ch.st===2){ch.vy=Math.min(5,ch.vy+.3);ch.y+=ch.vy;
   if(hitAB(P,ch))hurt(ch);
   for(const e of enemies)if(!e.gone&&!(e.rise>0)&&hitAB(e,ch)){e.pile=0;hitEnemy(e,9,0)}
   const gy=groundY(Math.floor((ch.x+6)/16));
   if((gy!=null&&ch.y+ch.h>=gy)||ch.y>H){if(ST.theme===1)ftxt(ch.x+6,ch.y-6,'ガーン！','#ffd24a');ch.st=3;ch.t=40;if(gy!=null)ch.y=gy-ch.h;shake=6;sfx('break');puff(ch.x+6,ch.y+8,14,'#ffd24a')}}
  else if(ch.st===3&&--ch.t<=0)ch.gone=1}
 chands=chands.filter(c=>!c.gone);
 /* items */
 for(const it of items){
  if(it.kind==='coin'){it.t++;
   const dx=P.x+5-(it.x+5),dy=P.y+7-(it.y+6),d=Math.hypot(dx,dy)||1;
   if(it.t<30){it.vy+=.16;it.x+=it.vx;it.y+=it.vy;it.vx*=.96;const fy=floorBelow(Math.floor((it.x+5)/16),it.y);if(fy!=null&&it.y+it.h>fy){it.y=fy-it.h;it.vy=-Math.abs(it.vy)*.4}}
   else it.y+=Math.sin((frame+it.sp*7)/12)*.12;
   for(let k=0;k<40&&(solid(Math.floor((it.x+5)/16),Math.floor((it.y+it.h-1)/16))||solid(Math.floor((it.x+5)/16),Math.floor(it.y/16)));k++)it.y-=2;
   if(it.y<4)it.y=4;
   if(--it.life<=0)it.got=1}
  else if(it.phys){it.vy=Math.min(4,(it.vy||0)+.18);it.x+=it.vx||0;it.y+=it.vy;
   const tx=Math.floor((it.x+it.w/2)/16),ty=Math.floor((it.y+it.h)/16);
   if(it.vy>0&&(solid(tx,ty)||plat(tx,ty))&&it.y+it.h-it.vy<=ty*16+2){it.y=ty*16-it.h;if(it.kind==='coin'){it.vy=-it.vy*.35;it.vx*=.7;if(Math.abs(it.vy)<.7)it.vy=0}else it.vy=0}
   if(it.y>H+10)it.got=1;
   if(it.life!=null&&--it.life<=0)it.got=1}
  if(!it.got&&hitAB(P,{x:it.x-2,y:it.y-2,w:it.w+4,h:it.h+4})){it.got=1;
   if(it.kind==='coin'){coins++;sfx('coin');if(coins%30===0){if(P.hp<5){P.hp++;ftxt(P.x+5,P.y-6,'ハート+1','#ff6aa0')}else{score+=1000;updScore();ftxt(P.x+5,P.y-6,'+1000','#ffd24a')}sfx('item')}}
   else if(it.kind==='oni'){if(P.hp<5)P.hp++;else{score+=200;updScore()}sfx('item');puff(it.x+5,it.y+4,8,'#ffe8a8');ftxt(it.x+5,it.y-4,'おいしい！','#fff')}
   else if(it.kind==='kiai'){kiai=KIAI;sfx('full');puff(it.x+5,it.y+4,12,'#ffd24a');ftxt(P.x+5,P.y-8,'ひっさつの まきもの！','#ffd24a');setTimeout(()=>ftxt(P.x+5,P.y-8,'きあい まんたん！','#ff6aa0'),500)}}}
 items=items.filter(it=>!it.got);
 for(const n of nekos)if(!n.got&&hitAB(P,n)){n.got=1;nekoGot++;score+=500;updScore();sfx('full');puff(n.x+6,n.y+6,16,'#ffd24a');ftxt(n.x+6,n.y-6,`まねきねこ ${nekoGot}/3`,'#ffd24a')}
 /* boss */
 if(boss)upBoss(ab,pc,pcy);
 /* enemy shots */
 for(const s of shots){s.x+=s.vx;s.y+=s.vy;s.vy+=s.g;s.life--;
  if(s.kind==='wisp'){s.vx+=Math.sign(pc-s.x)*.01}
  if(hitAB(P,s)){s.life=0;hurt(s)}
  if(s.kind!=='wisp'&&s.kind!=='rock'&&s.y>7*16+4&&groundY(Math.floor(s.x/16))!=null)s.life=0}
 shots=shots.filter(s=>s.life>0);
 upParts();
 if(shake>0)shake--;
}
function upParts(){for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.08;p.vx*=.97;p.life--}parts=parts.filter(p=>p.life>0)}
function upBoss(ab,pc,pcy){
 const b=boss;b.f++;if(b.inv>0)b.inv--;
 if(b.t==='pum'){
  b.vy=Math.min(5,b.vy+G);const was=b.on;phys(b,false);
  if(b.on&&!was){shake=6;sfx('thud');if(b.n%3===0)for(let i=-1;i<=1;i++)shots.push({kind:'seed',x:b.x+b.w/2,y:b.y+8,w:4,h:4,vx:i*1.1,vy:-3.4,g:.14,life:200})}
  if(b.on){b.vx=0;if(b.f%(b.hp<=4?70:95)===0){b.face=Math.sign(pc-(b.x+b.w/2))||-1;b.vx=b.face*1.2;b.vy=-4.6;b.n++}}
  if(b.x<arenaX+22)b.x=arenaX+22;if(b.x+b.w>ST.len*16-4)b.x=ST.len*16-4-b.w;
 }
 if(b.t==='ske'){
  b.vy=Math.min(5,b.vy+G);
  if(b.on){const ph=b.f%160;b.face=Math.sign(pc-(b.x+b.w/2))||-1;
   if(ph<70)b.vx=Math.sin(b.f/12)*1.2;else b.vx=0;
   if(ph===80||(b.hp<=5&&ph===110)){const dx=pc-(b.x+b.w/2);shots.push({kind:'bone',x:b.x+b.w/2,y:b.y+4,w:6,h:4,vx:dx/55,vy:-4,g:.15,life:220})}
   if(b.f%240===230){b.vy=-4.8}}
  phys(b,false);if(b.x<arenaX+22)b.x=arenaX+22;if(b.x+b.w>ST.len*16-4)b.x=ST.len*16-4-b.w;
 }
 if(b.t==='gho'){
  const ph=b.f%180;
  if(ph<120){b.a=Math.min(1,b.a+.05);b.face=Math.sign(pc-(b.x+b.w/2))||-1;b.x+=b.face*.4;b.y=b.by+Math.sin(b.f/25)*14;
   if(ph===80){for(let i=-1;i<=1;i++){const dx=pc-(b.x+b.w/2),dy=pcy-(b.y+b.h/2),L=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx)+i*.35;shots.push({kind:'wisp',x:b.x+b.w/2,y:b.y+b.h/2,w:5,h:5,vx:Math.cos(a)*.8,vy:Math.sin(a)*.8,g:0,life:240})}}}
  else if(ph<140)b.a=Math.max(0,b.a-.06);
  else if(ph===140){const L0=ST.len*16-W;b.x=pc<L0+W/2?L0+W-b.w-12:L0+12;b.by=50+Math.random()*14}
  else b.a=Math.min(1,b.a+.05);
  if(b.x<arenaX+22)b.x=arenaX+22;if(b.x+b.w>ST.len*16-4)b.x=ST.len*16-4-b.w;
 }
 if(b.t==='kasa'){
  b.vy=Math.min(6,b.vy+G);const was=b.on;phys(b,false);
  if(b.on&&!was){shake=8;sfx('thud');puff(b.x+b.w/2,b.y+b.h,10,'#e8d8b0');b.n++;
   if(b.n%3===0)for(let i=0;i<4;i++)shots.push({kind:'rain',x:ST.len*16-W+8+Math.random()*(W-16),y:-10-i*16,w:3,h:6,vx:0,vy:1.3,g:.04,life:260})}
  if(b.on){b.vx=0;if(b.f%(b.hp<=5?75:100)===0){b.face=Math.sign(pc-(b.x+b.w/2))||-1;b.vx=b.face*1.5;b.vy=-6}}
  if(b.x<arenaX+22)b.x=arenaX+22;if(b.x+b.w>ST.len*16-4)b.x=ST.len*16-4-b.w;
 }
 if(b.t==='akaoni'){
  b.vy=Math.min(6,b.vy+G);
  if(b.stun>0){b.stun--;b.vx=0}
  else if(b.dash>0){b.dash--;b.vx=b.face*2.6}
  else if(b.wind>0){b.wind--;b.vx=0;if(b.wind===0){b.dash=60;sfx('swoosh')}}
  else if(b.on){b.face=Math.sign(pc-(b.x+b.w/2))||-1;b.vx=b.face*.45;const ph=b.f%210;
   if(ph===120){b.wind=54;sfx('roar')}
   if(b.hp<=6&&ph===40){b.vy=-5.5;b.vx=b.face*1.6;b.jump=1}}
  const was=b.on;phys(b,false);let hitW=b.bump;
  if(b.x<arenaX+22){b.x=arenaX+22;hitW=1}if(b.x+b.w>ST.len*16-4){b.x=ST.len*16-4-b.w;hitW=1}
  if(b.dash>0&&hitW){b.dash=0;b.stun=120;shake=10;sfx('thud');puff(b.x+b.w/2,b.y+10,12,'#ffd24a');ftxt(b.x+b.w/2,b.y-6,'くらくら','#ffd24a')}
  if(b.on&&!was&&b.jump){b.jump=0;shake=10;sfx('thud');for(const d of[-1,1])shots.push({kind:'rock',x:b.x+b.w/2-3,y:b.y+b.h-7,w:7,h:7,vx:d*1.4,vy:0,g:0,life:110})}
 }
 if(ab&&bossVis()&&b.inv===0&&b.hit!==P.swing&&hitAB(ab,b)){b.hit=P.swing;hitBoss(ab.n);if(!boss)return}
 if(bossVis()&&hitAB({x:P.x+1,y:P.y+2,w:P.w-2,h:P.h-2},{x:b.x+3,y:b.y+3,w:b.w-6,h:b.h-6}))hurt(b);
}

/* ---------- draw ---------- */
const hsh=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
let Q=2;const rq=v=>Math.round(v*Q)/Q;
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(rq(x),rq(y),w,h)}
function pcirc(cx,cy,r,col){for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy));rect(cx-w,cy+dy,w*2+1,1,col)}}
function bg(){
 const th=ST?ST.theme:0,c=rq(cam);
 if(th===0){
  rect(0,0,W,48,'#2e2762');rect(0,48,W,30,'#433a86');rect(0,78,W,40,'#6a54a8');
  for(let i=0;i<24;i++){const x=hsh(i)*W|0,y=hsh(i+50)*60|0;rect(x,y,1,1,i%5?'#9a8ad0':'#fff')}
  pcirc(W-44,30,15,'#fff3b0');rect(W-50,24,4,3,'#f0dc8a');rect(W-40,33,3,3,'#f0dc8a');
  const p1=Math.floor(c*.2);for(let wx=p1-(p1%2);wx<p1+W+2;wx+=2){const y=88-Math.floor(Math.abs(Math.sin(wx/34))*14+Math.sin(wx/13)*2);rect(wx-p1,y,2,112-y,'#3a2f70')}
  const o2=Math.floor(c*.5);for(let i=Math.floor(o2/40)-1;i<Math.floor(o2/40)+7;i++){const x=i*40-o2,v=hsh(i);
   if(v<.45){rect(x+11,82,8,22,'#6a64a8');rect(x+11,82,8,1,'#8a84c8');rect(x+14,86,2,14,'#4a4488');rect(x+8,104,14,4,'#5a5094');rect(x+6,102,4,2,'#7ac860')}
   else if(v<.7){for(let k=0;k<3;k++){const hh=22+k*5,px=x+9+k*4;rect(px,108-hh,2,hh,'#a8946a');rect(px,108-hh,2,2,'#6a5a3a');rect(px,108-hh+5,2,1,'#6a5a3a')}}
   else if(v<.85){rect(x+18,64,3,44,'#3a2f70');rect(x+8,60,26,5,'#3a6a5a');for(let k=0;k<7;k++)rect(x+8+k*4,64,1,16+(k%3)*8,'#4a8a6a')}}
 }
 if(th===1){
  rect(0,0,W,H,'#4a3450');const o=Math.floor(c*.5);
  for(let x=-(o%64)-64;x<W;x+=64){rect(x,0,6,96,'#2e2018');rect(x+6,0,1,96,'#4a3020')}
  rect(0,0,W,8,'#2e2018');rect(0,8,W,1,'#c89a50');rect(0,96,W,16,'#3a2418');rect(0,95,W,2,'#c89a50');
  for(let i=Math.floor(o/128)-1;i<Math.floor(o/128)+3;i++){const x=i*128-o+14;
   rect(x,24,40,40,'#2e2018');rect(x+2,26,36,36,'#efe2b8');pcirc(x+12,36,5,'#fff8d8');rect(x+25,40,6,16,'#c8b48a');rect(x+26,36,4,5,'#c8b48a');
   for(let k=1;k<4;k++){rect(x+2+k*9,26,1,36,'#8a6a4a');rect(x+2,26+k*9,36,1,'#8a6a4a')}
   const kx=x+66;rect(kx,18,20,2,'#5a3420');rect(kx+1,20,18,40,'#efe6cc');rect(kx,60,20,2,'#5a3420');rect(kx+5,28,10,10,'#2a2018');rect(kx+7,30,6,6,'#efe6cc');rect(kx+12,28,3,3,'#efe6cc');rect(kx+8,46,4,1,'#c83030');rect(kx+8,47,4,4,'#c83030');
   const ax=x+100,fl=(frame>>3)%2;rect(ax,74,12,22,'#3a2418');rect(ax+2,76,8,17,fl?'#ffe8a0':'#fff0b8');rect(ax+2,84,8,1,'#c8a060');rect(ax+1,96,2,0,'#3a2418')}
 }
 if(th===2){
  rect(0,0,W,30,'#2b2f78');rect(0,30,W,24,'#4a3a96');rect(0,54,W,24,'#8a4a9e');rect(0,78,W,40,'#d8607e');
  for(let i=0;i<18;i++){rect(hsh(i)*W|0,hsh(i+9)*40|0,1,1,'#fff')}
  const fw=Math.floor(frame/150),ft=frame%150;if(ft<50){const fx=20+hsh(fw)*(W-40),fy=14+hsh(fw+7)*24,r=ft*.5,col=['#ffd24a','#ff6aa0','#7ab0ff','#7ac860'][fw%4];for(let k=0;k<14;k++){const a=k/14*6.283;rect(Math.round(fx+Math.cos(a)*r),Math.round(fy+Math.sin(a)*r+ft*.06),ft>36?1:2,ft>36?1:2,col)}}
  const o1=Math.floor(c*.15);for(let i=Math.floor(o1/260)-1;i<Math.floor(o1/260)+2;i++){const cx=i*260-o1+120;
   rect(cx-44,34,88,4,'#2a1a1a');rect(cx-40,38,80,5,'#c8384e');rect(cx-32,50,64,4,'#c8384e');rect(cx-28,38,6,70,'#c8384e');rect(cx+22,38,6,70,'#c8384e');rect(cx-3,43,6,7,'#2a1a1a')}
  const o2=Math.floor(c*.45);for(let i=Math.floor(o2/72)-1;i<Math.floor(o2/72)+4;i++){const x=i*72-o2;
   for(let r=0;r<7;r++)rect(x+3-r,64+r,46+r*2,1,'#8a4a2a');rect(x+5,71,2,37,'#5a3420');rect(x+43,71,2,37,'#5a3420');
   for(let k=0;k<6;k++)rect(x+7+k*6,71,6,10,k%2?'#f6f0e0':'#d8384e');rect(x+5,96,40,12,'#8a5a3a');rect(x+5,96,40,2,'#b07a4a');rect(x+21,58,8,6,'#e0403a');rect(x+23,59,4,4,'#ffb040')}
  const o3=Math.floor(c*.6);for(let x=-(o3%12);x<W;x+=12){const wx=x+o3;rect(x,20+Math.round(Math.sin(wx/30)*4),3,3,['#e0403a','#ffd24a','#f6f0e0'][(wx/12|0)%3])}
 }
 if(th===3){
  rect(0,0,W,80,'#2e4a58');rect(0,80,W,32,'#24384a');rect(0,79,W,2,'#8a9aa8');
  const o=Math.floor(c*.5);
  for(let i=Math.floor(o/96)-1;i<Math.floor(o/96)+4;i++){const x=i*96-o;
   if(((i%3)+3)%3===1){rect(x+4,20,72,42,'#8a6a40');rect(x+7,23,66,36,'#2e5a3e');
    rect(x+14,30,10,10,'#e8f0e8');rect(x+16,33,2,2,'#2e5a3e');rect(x+20,33,2,2,'#2e5a3e');rect(x+14,40,2,2,'#e8f0e8');rect(x+18,40,2,2,'#e8f0e8');rect(x+22,40,2,2,'#e8f0e8');
    rect(x+32,34,28,1,'#e8f0e8');rect(x+32,40,18,1,'#e8f0e8');rect(x+32,46,24,1,'#e8f0e8');rect(x+8,59,64,2,'#a08050');rect(x+52,57,6,2,'#f0f0f0')}
   else{rect(x+22,16,44,50,'#1a2a36');rect(x+25,19,38,44,'#3a5a9a');pcirc(x+36,30,5,'#fff3b0');rect(x+43,19,2,44,'#1a2a36');rect(x+25,40,38,2,'#1a2a36')}}
  for(let i=Math.floor(o/192)-1;i<Math.floor(o/192)+3;i++){const x=i*192-o+150;pcirc(x,9,6,'#f0f0e8');rect(x,5,1,4,'#1a1420');rect(x,9,3,1,'#1a1420')}
 }
 if(th===4){
  rect(0,0,W,112,'#c8b088');rect(0,0,W,14,'#4a2a1a');rect(0,14,W,2,'#d8b048');rect(0,96,W,16,'#5a3420');rect(0,95,W,2,'#d8b048');
  const o=Math.floor(c*.5);
  for(let x=-(o%48)-48;x<W;x+=48){const wx=Math.floor((x+o)/48),k=((wx%2)+2)%2;rect(x,16,6,80,'#4a2a1a');rect(x+6,16,1,80,'#6a4028');rect(x+18,44+k*14,22,4,'#d8b048');rect(x+22,40+k*14,12,4,'#d8b048')}
  for(let i=Math.floor(o/120)-1;i<Math.floor(o/120)+3;i++){const x=i*120-o+60;rect(x,16,1,10,'#2a1a12');pcirc(x,33,7,'#e0403a');rect(x-2,29,5,8,'#ffb040');rect(x-7,30,15,1,'#a02020');rect(x-7,36,15,1,'#a02020');rect(x-3,25,7,2,'#2a1a12');rect(x-3,40,7,2,'#2a1a12')}
 }
}
function tiles(){
 const th=ST.theme,c=rq(cam),a=Math.floor(c/16),b=a+Math.ceil(W/16)+1;
 for(let ty=0;ty<9;ty++)for(let tx=a;tx<=b;tx++){if(tx<0||tx>=ST.len)continue;const ch=LV[ty][tx],x=tx*16-c,y=ty*16;
  if(ch==='#'){const top=ty===0||LV[ty-1][tx]!=='#';
   if(th===0){rect(x,y,16,16,'#7a5236');rect(x+3,y+8,3,2,'#8e6446');rect(x+10,y+12,2,2,'#5e3e2a');if(top){rect(x,y,16,5,'#58b848');rect(x,y+5,16,1,'#3a8040');rect(x+2+(tx%3),y-1,1,2,'#7ad860');rect(x+9,y-1,1,2,'#7ad860')}}
   if(th===1){rect(x,y,16,16,'#7a4a30');rect(x,y+7,16,1,'#5a3220');rect(x+((tx%2)*8),y,1,16,'#5a3220');if(top){rect(x,y,16,4,'#c08050');rect(x,y+4,16,1,'#8a5a3a')}}
   if(th===3){if(ty<7){rect(x,y,16,16,'#6a8aa8');rect(x,y,16,1,'#8aaac8');rect(x+3,y+3,10,1,'#4a6a88');rect(x+3,y+5,10,1,'#4a6a88');rect(x+11,y+9,2,3,'#d8d8d8');rect(x+15,y,1,16,'#3a5a78')}else{rect(x,y,16,16,'#8a6a40');rect(x,y+8,16,1,'#6a4a28');if(top){rect(x,y,16,4,'#d0a868');rect(x+2+(tx%4)*3,y+1,4,1,'#f0d8a0');rect(x,y+4,16,1,'#8a6a40')}}}
   if(th===4){if(ty<7){rect(x,y,16,16,'#8a8a8a');rect(x,y+7,16,1,'#6a6a6a');rect(x+(ty%2)*8,y,1,7,'#6a6a6a');rect(x+((ty+1)%2)*8,y+8,1,8,'#6a6a6a');if(top)rect(x,y,16,2,'#a8a8a8')}else{rect(x,y,16,16,'#5a3420');rect(x,y+8,16,1,'#3a2214');if(top){rect(x,y,16,4,'#c8b070');rect(x,y+4,16,1,'#6a4a28');rect(x+(tx%2)*8,y,1,4,'#a89050')}}}
   if(th===2){rect(x,y,16,16,'#9a9488');rect(x,y+8,16,1,'#7a7468');rect(x+(ty%2)*8,y,1,8,'#7a7468');rect(x+((ty+1)%2)*8,y+8,1,8,'#7a7468');if(top){rect(x,y,16,3,'#c8c2b4');rect(x,y+3,16,1,'#6a6458')}}}
  if(ty===7&&ch==='.'){const L=tx>0&&LV[7][tx-1]==='#',Rr=tx<ST.len-1&&LV[7][tx+1]==='#',wall=['#5e3e2a','#5a3220','#5a5448','#5a4630','#3a2218'][th];
   rect(x,112,16,32,'#0c0814');rect(x,112,16,3,'#1e1430');
   if(L){rect(x,112,4,32,wall);rect(x+4,112,1,32,'#2a1e3c')}if(Rr){rect(x+12,112,4,32,wall);rect(x+11,112,1,32,'#2a1e3c')}
   if((frame+tx*37)%150<130&&hsh(tx)>.4){rect(x+6,124,2,2,'#ffd24a');rect(x+10,124,2,2,'#ffd24a')}
   if(L&&tx>1&&LV[7][tx-2]==='#'){const sx=x-14;rect(sx+4,100,2,12,'#8a6248');rect(sx,92,10,9,'#f0d070');rect(sx,92,10,1,'#1a1420');rect(sx,100,10,1,'#1a1420');rect(sx,92,1,9,'#1a1420');rect(sx+9,92,1,9,'#1a1420');rect(sx+4,94,2,4,'#d83030');rect(sx+4,99,2,1,'#d83030')}}
  if(ch==='='){
   if(th===0){rect(x,y,16,6,'#b07840');rect(x,y,16,2,'#d8a060');rect(x,y+6,16,1,'#5e3e2a');rect(x+7,y+2,1,4,'#8a5a30')}
   if(th===1){rect(x,y,16,6,'#7a4a2a');rect(x,y,16,2,'#a06a40');if(tx%2){rect(x+4,y-7,6,7,'#e8e8f0');rect(x+5,y-8,4,1,'#e8e8f0');rect(x+4,y-4,6,1,'#3a5ab0')}else{rect(x+3,y-2,9,2,'#e8e8f0');rect(x+4,y-1,7,1,'#3a5ab0')}}
   if(false){rect(x+10,y-7,3,7,'#7ac860')}
   if(th===2){rect(x,y,16,5,'#7ab060');rect(x,y,16,1,'#a8d880');rect(x+7,y,1,5,'#4a7a3a');rect(x,y+5,16,1,'#3a5a2a')}
   const le=tx===0||LV[ty][tx-1]!=='=',re=tx===ST.len-1||LV[ty][tx+1]!=='=';
   if(th===3){rect(x,y,16,4,'#c89a60');rect(x,y,16,1,'#e0b880');rect(x,y+4,16,1,'#6a4a28');if(le)rect(x+1,y+5,2,10,'#6a6a7a');if(re)rect(x+13,y+5,2,10,'#6a6a7a')}
   if(th===4){rect(x,y,16,5,'#b8302a');rect(x,y,16,1,'#e05a4a');rect(x,y+5,16,1,'#5a1410');if(le)rect(x,y,2,5,'#d8b048');if(re)rect(x+14,y,2,5,'#d8b048')}}
 }
}
function txt(s,x,y,col,al){ctx.font='8px "DotGothic16",monospace';ctx.textAlign=al||'left';ctx.lineWidth=2;ctx.strokeStyle='#1a1420';ctx.strokeText(s,rq(x),rq(y));ctx.fillStyle=col;ctx.fillText(s,rq(x),rq(y))}
function shuri(x,y){const col='#c8ced8';if((frame>>2)%2){rect(x+2,y,2,6,col);rect(x,y+2,6,2,col)}else{rect(x,y,2,2,col);rect(x+4,y,2,2,col);rect(x,y+4,2,2,col);rect(x+4,y+4,2,2,col);rect(x+2,y+2,2,2,col)}rect(x+2,y+2,2,2,'#5a5a6a')}
function mallet(x,y){rect(x+4,y+6,2,6,'#7a4a26');rect(x,y,10,7,'#a0683a');rect(x,y+1,10,1,'#c08a50');rect(x+2,y,1,7,'#7a4a26');rect(x+7,y,1,7,'#7a4a26')}
function flame(x,y){const f=(frame>>2)%2;rect(x+2,y+3,6,6,'#ff6a20');rect(x+3,y+1+f,4,3,'#ff6a20');rect(x+4,y,2,2,'#ffb040');rect(x+3,y+5,4,3,'#ffe060')}
function lantern(x,y){rect(x+3,y,4,1,'#1a1420');rect(x+1,y+1,8,8,'#e0403a');rect(x+3,y+2,4,6,'#ffb040');rect(x+1,y+3,8,1,'#a02020');rect(x+1,y+6,8,1,'#a02020');rect(x+3,y+9,4,1,'#1a1420')}
function neko(x,y){const D='#1a1420',Wh='#ffffff';
 for(const [a,b,w,h] of [[1,0,2,2],[9,0,2,2],[1,1,10,6],[1,6,10,6],[11,-3,2,5]]){rect(x+a-1,y+b,w+2,h,D);rect(x+a,y+b-1,w,h+2,D)}
 rect(x+1,y,2,2,Wh);rect(x+9,y,2,2,Wh);rect(x+1,y+1,10,6,Wh);rect(x+1,y+6,10,6,Wh);rect(x+11,y-3,2,5,Wh);
 rect(x+2,y+1,1,1,'#f8a0a0');rect(x+9,y+1,1,1,'#f8a0a0');rect(x+3,y+3,2,1,D);rect(x+7,y+3,2,1,D);rect(x+5,y+4,2,1,'#f080a0');
 rect(x+1,y+6,10,1,'#d83030');rect(x+5,y+7,2,2,'#ffd24a');rect(x+3,y+9,6,2,'#ffd24a');
 if((frame>>3)%4===0){rect(x-2,y-1,1,3,Wh);rect(x-3,y,3,1,Wh)}}
function draw(){
 ctx.setTransform(Q,0,0,Q,0,0);
 if(!ST){ST=STAGES[0];LV=build(ST)}
 const sx=shake?(Math.random()*4-2)|0:0,sy=shake?(Math.random()*4-2)|0:0;
 ctx.setTransform(Q,0,0,Q,sx*Q,sy*Q);
 bg();
 const c=rq(cam);
 for(const ch of chands)if(ch.st<2)rect(ch.x+5-c,0,2,ch.y,'#8a7a6a');
 tiles();
 for(const m of mplats){const x=m.x-c;rect(x,m.y,32,5,'#a0683a');rect(x,m.y,32,1,'#c89060');for(let k=1;k<4;k++)rect(x+k*8,m.y,1,5,'#6a3a1a');rect(x,m.y+5,32,1,'#5a3420');rect(x+14,m.y-9,1,9,'#5a3420');rect(x+11,m.y-8,7,6,'#e0403a');rect(x+13,m.y-7,3,4,'#ffb040')}
 if(mode!=='title'&&room){const L=room.x-c,R=room.x+room.w-c;
  if(room.st===0&&L>-60&&L<W+60){rect(L+2,30,3,82,'#4a2f6a');rect(L+43,30,3,82,'#4a2f6a');rect(L-4,20,56,11,'#6a4a9a');rect(L-4,20,56,1,'#c8a0f0');rect(L-4,30,56,1,'#2a1a3a');txt('おばけべや',L+24,29,'#ffd24a','center');spr('gho',L+16,4+Math.sin(frame/15)*2)}
  if(room.sh>0)for(const gx of [L,R-10])for(let k=0;k<3;k++){rect(gx+1+k*3,0,2,room.sh,'#3a2a52');rect(gx+1+k*3,room.sh-3,2,3,'#c8a0f0')}
  if(room.prize){const pz=room.prize;spr('box',pz.x-1-c,pz.y-4);if((frame>>2)%2)rect(pz.x+6-c,pz.y-10,2,4,'#ffd24a')}}
 if(mode!=='title'){const gx=arenaX+8-c;if(gx>-24&&gx<W+24){rect(gx-12,20,4,92,'#3a2418');rect(gx+4,20,4,92,'#3a2418');rect(gx-16,12,28,9,'#5a3420');rect(gx-16,12,28,1,'#d8b048');rect(gx-16,20,28,1,'#2a1a12');txt('ボス',gx-2,19,'#ffd24a','center');
  if(gateH>0)for(let k=0;k<4;k++){rect(gx-8+k*3,21,2,gateH,'#2a1a12');rect(gx-8+k*3,19+gateH,2,3,'#c8ced8')}}}
 for(const b of boxes){if(b.jar){const x=b.x-c,y=b.y;rect(x+3,y,6,2,'#1a1420');rect(x+4,y+1,4,2,'#e8eef8');rect(x+1,y+3,10,10,'#1a1420');rect(x+2,y+3,8,10,'#e8eef8');rect(x,y+5,12,6,'#1a1420');rect(x+1,y+5,10,6,'#e8eef8');rect(x+2,y+6,8,1,'#3a5ab0');rect(x+2,y+9,8,1,'#3a5ab0');rect(x+5,y+7,2,2,'#3a5ab0');rect(x+3,y+4,1,2,'#ffffff')}else spr('box',b.x-1-c,b.y-4)}
 for(const n of nekos)if(!n.got)neko(n.x-c,n.y+Math.round(Math.sin(frame/12)*1.5));
 for(const it of items){const x=it.x-c;if(it.life!=null&&it.life<100&&(frame>>2)%2)continue;
  if(it.kind==='oni'){const bob=it.phys?0:Math.sin(frame/10)*1.5;spr('oni',x-3,it.y-5+bob)}
  if(it.kind==='coin'){const g=.3+.15*Math.sin((frame+it.sp*5)/6);ctx.globalAlpha=g;pcirc(x+5,it.y+6,9,'#fff6b0');ctx.globalAlpha=g+.2;pcirc(x+5,it.y+6,7,'#ffffff');ctx.globalAlpha=1;spr('coin',x,it.y);const ph=(frame+it.sp)%50;if(ph<8){const sx=x+(ph<4?2:7),sy=it.y+(ph<4?2:5);rect(sx-1,sy,3,1,'#ffffff');rect(sx,sy-1,1,3,'#ffffff')}}
  if(it.kind==='shu'){rect(x-1,it.y-1,12,12,'#ffffff40');shuri(x+2,it.y+2)}
  if(it.kind==='tsuchi'){rect(x-1,it.y-1,12,12,'#ffffff40');mallet(x,it.y-1)}
  if(it.kind==='kiai'){const g=(frame>>3)%2;rect(x-2,it.y-2,14,14,g?'#ffd24a55':'#ffffff33');rect(x,it.y+1,10,8,'#f6ecd0');rect(x-1,it.y,2,10,'#b8302a');rect(x+9,it.y,2,10,'#b8302a');rect(x+2,it.y+3,6,1,'#1a1420');rect(x+2,it.y+5,4,1,'#1a1420');rect(x+4,it.y+9,2,3,'#d8b048')}}
 if(mode!=='title'){
  for(const e of enemies){const fl=e.face<0,wh=e.inv>0&&(e.inv>>1)%2,x=e.x-2-c;
   if(e.t==='zom'){if(e.rise>0){const gy=e.y+e.h;ctx.save();ctx.beginPath();ctx.rect(rq(x),gy-16,16,16);ctx.clip();spr('zom',x,gy-16+(e.rise/40)*16,fl,wh);ctx.restore();if(frame%6===0)parts.push({x:e.x+6+Math.random()*4-2,y:gy,vx:Math.random()-.5,vy:-1,life:15,c:'#7a5236',sz:2})}else spr('zom',x,e.y-2,fl,wh)}
   if(e.t==='hone'){if(e.pile>0){const j=e.pile<45?((frame>>1)%2):0;const bx=x+2+j,by=e.y+e.h;rect(bx,by-4,12,4,'#f2eee2');rect(bx+2,by-4,1,4,'#9a9488');rect(bx+7,by-3,1,3,'#9a9488');rect(bx+3,by-9,7,5,'#f2eee2');rect(bx+4,by-8,2,2,'#1a1420');rect(bx+7,by-8,2,2,'#1a1420')}else spr('ske',x,e.y-2,fl,wh)}
   if(e.t==='kasa')spr('kasa',x,e.y-2,fl,wh);
   if(e.t==='gho'){ctx.globalAlpha=.9;spr('gho',x,e.y-2,fl,wh);ctx.globalAlpha=1}
   if(e.t==='bat')spr((e.f>>3)%2?'bat0':'bat1',x,e.y-4,fl,wh);
   if(e.t==='hon')spr('hon',x,e.y-6+((e.f>>3)%2),fl,wh);
   if(e.t==='kooni'){const jx=e.wind>0?((frame>>1)%2):0,cy=e.wind>0?e.y-8:e.y+2;spr('kooni',x+jx,e.y-2,fl,wh);rect(fl?x-1+jx:x+14+jx,cy,3,11,'#7a4a26');rect(fl?x-2+jx:x+13+jx,cy,5,4,'#7a4a26')}
   if(e.t==='pum')spr('pum',x,e.y-2,fl,wh)}
  if(boss){const b=boss,wh=b.inv>0&&(b.inv>>1)%2,sz=16*b.s;ctx.globalAlpha=b.t==='gho'?b.a:1;
   const dx=b.x+b.w/2-sz/2-c;
   if(b.t==='pum'){const ty=b.y+b.h-15*b.s;spr('pum',dx,ty,b.face<0,wh,b.s);spr('crown',dx+sz/2-12,ty-6,false,false,3)}
   if(b.t==='ske'){const bob=b.on?Math.abs(Math.sin(b.f/8))*-3:0;spr('ske',dx,b.y+b.h-sz+bob,b.face<0,wh,b.s)}
   if(b.t==='gho'){spr('gho',dx,b.y-6,b.face<0,wh,b.s);spr('crown',dx+sz/2-12,b.y-10,false,false,3)}
   if(b.t==='kasa'){const ty=b.y+b.h-16*b.s;spr('kasa',dx,ty,b.face<0,wh,b.s);spr('crown',dx+sz/2-12,ty-12,false,false,3)}
   if(b.t==='akaoni'){const jx=b.wind>0?((frame>>1)%2?2:-2):0,ty=b.y+b.h-16*b.s;spr('kooni',dx+jx,ty,b.face<0,wh,b.s);spr('crown',dx+sz/2-12+jx,ty+3,false,false,3);
    const fl=b.face<0,cx=fl?dx-4:dx+sz-6,cy=b.wind>0?ty-6:ty+16;rect(cx+jx,cy,7,26,'#7a4a26');rect(cx-2+jx,cy,11,9,'#6a3a1a');for(let k=0;k<3;k++)rect(cx+k*3+jx,cy+2,2,2,'#d9c6a0');
    if(b.stun>0)for(let k=0;k<3;k++){const a=frame/8+k*2.1;rect(dx+sz/2+Math.cos(a)*16,ty+2+Math.sin(a)*4,3,3,'#ffd24a')}}
   ctx.globalAlpha=1}
  for(const f of flyers){const I=IMG[f.k];if(!I)continue;ctx.save();ctx.translate(rq(f.x+8-c),rq(f.y+8));ctx.rotate(f.r);ctx.drawImage(f.fl?I.f:I.n,-8,-8);ctx.restore()}
  drawPlayer(c);
  if(P.sayT>0&&P.say){ctx.font='8px "DotGothic16",monospace';const tw=Math.ceil(ctx.measureText(P.say).width)+10,bx=Math.max(2,Math.min(W-tw-2,P.x+5-c-tw/2)),by=P.y-30;rect(bx,by,tw,13,'#1a1420');rect(bx+1,by+1,tw-2,11,'#ffffff');rect(P.x+3-c,by+13,4,2,'#1a1420');rect(P.x+4-c,by+12,2,2,'#ffffff');ctx.textAlign='left';ctx.fillStyle='#c8384e';ctx.fillText(P.say,rq(bx+5),rq(by+10))}
  for(const ch of chands){const j=ch.st===1?((frame>>1)%2?1:-1):0,x=ch.x-c+j,y=ch.y;
   if(ST.theme===1){rect(x-1,y+2,14,2,'#e8c870');rect(x,y+4,12,5,'#d0a850');rect(x+1,y+9,10,1,'#a07830');rect(x+2,y+5,3,2,'#f6e0a0');continue}
   if(ST.theme===4){pcirc(x+6,y+6,6,'#e0403a');rect(x+4,y+2,5,8,'#ffb040');rect(x,y+3,13,1,'#a02020');rect(x,y+8,13,1,'#a02020');rect(x+3,y-1,7,2,'#2a1a12');rect(x+3,y+12,7,2,'#2a1a12');continue}
   rect(x,y+3,12,3,'#f0c040');rect(x+2,y+6,8,2,'#c89a30');rect(x+5,y+8,2,2,'#c89a30');
   for(const k of [0,5,10]){rect(x+k,y,2,3,'#f6f0e0');if(ch.st<3)rect(x+k,y-2-((frame>>3)%2),2,2,'#ffd060')}}
  for(const s of shots){const x=s.x-c;
   if(s.kind==='seed'){const f=(frame>>2)%2;rect(x,s.y+1,4,3,'#ff6a20');rect(x+1,s.y-f,2,2,'#ffb040');rect(x+1,s.y+2,2,1,'#ffe060')}
   if(s.kind==='bone'){const r=(frame>>2)%2;if(r){rect(x,s.y+1,6,2,'#f2eee2');rect(x-1,s.y,2,4,'#f2eee2');rect(x+5,s.y,2,4,'#f2eee2')}else{rect(x+2,s.y-1,2,6,'#f2eee2');rect(x+1,s.y-2,4,2,'#f2eee2');rect(x+1,s.y+4,4,2,'#f2eee2')}}
   if(s.kind==='rain'){rect(x,s.y,2,6,'#9ad0ff');rect(x,s.y+5,2,1,'#ffffff')}
   if(s.kind==='rock'){rect(x,s.y,7,7,'#7a7a7a');rect(x+1,s.y+1,3,2,'#b0b0b0');rect(x,s.y+6,7,1,'#4a4a4a')}
   if(s.kind==='wisp'){rect(x,s.y+1,5,3,'#7ab0ff');rect(x+1,s.y,3,5,'#7ab0ff');rect(x+1,s.y+1,2,2,'#ffffff')}}
  for(const s of pshots){if(s.kind==='refl'){const x=s.x-c,f=(frame>>1)%2;rect(x+2,s.y,3,7,f?'#ffffff':'#ffe060');rect(x,s.y+2,7,3,f?'#ffe060':'#ffffff');rect(x+2,s.y+2,3,3,'#7ab0ff');parts.push({x:s.x+3,y:s.y+3,vx:0,vy:0,life:6,c:'#bfe0ff',sz:2});continue}if(s.kind==='fire'){const f=(frame>>2)%2;rect(s.x-c,s.y+1,6,4,'#ff6a20');rect(s.x-c+1,s.y,4,6,'#ff6a20');rect(s.x-c+1+f,s.y+1,3,3,'#ffe060')}else shuri(s.x-c,s.y)}
  for(const p of parts)rect(p.x-c,p.y,p.sz,p.sz,p.c);
  for(const f of floats){ctx.globalAlpha=Math.min(1,f.t/15);txt(f.s,f.x-c,f.y,f.col,'center');ctx.globalAlpha=1}
  ctx.setTransform(Q,0,0,Q,0,0);
  for(let i=0;i<5;i++){ctx.globalAlpha=i<P.hp?1:.25;spr('heart',4+i*9,4)}ctx.globalAlpha=1;
  spr('coin',50,2);txt('×'+coins,62,11,'#ffe8a0');
  for(let i=0;i<3;i++){ctx.globalAlpha=i<nekoGot?1:.3;neko(W-44+i*14,20)}ctx.globalAlpha=1;
  const kx=4,full=kiai>=KIAI;rect(kx,16,46,6,'#1a1420');rect(kx+1,17,44*kiai/KIAI,4,full?((frame>>2)%2?'#ffd24a':'#ff6aa0'):'#7ab0ff');txt(full?'ひっさつOK！ きるで はつどう':'きあい',kx+49,23,full?'#ffd24a':'#c8d0e8');
  if(ren>=3&&renT>0){const sz=renPop>0?14+renPop:13;ctx.font=sz+'px "DotGothic16",monospace';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#1a1420';ctx.strokeText(ren+' れんげき！',rq(W/2),rq(40));ctx.fillStyle=ren>=30?'#ff6aa0':ren>=10?'#ffd24a':'#ffffff';ctx.fillText(ren+' れんげき！',rq(W/2),rq(40))}
  if(mode==='hissatsu'){ctx.fillStyle='rgba(20,10,40,.35)';ctx.fillRect(0,0,W,H);ctx.lineCap='round';for(const f of slashFX){const L=90,dx=Math.cos(f.a)*L,dy=Math.sin(f.a)*L,x=f.x-c,k=f.t/14;ctx.strokeStyle='rgba(255,255,255,'+k+')';ctx.lineWidth=4*k+1;ctx.beginPath();ctx.moveTo(x-dx,f.y-dy);ctx.lineTo(x+dx,f.y+dy);ctx.stroke();ctx.strokeStyle='rgba(255,224,96,'+k+')';ctx.lineWidth=1;ctx.stroke()}}
  if(flash>0){ctx.fillStyle='rgba(255,255,255,'+flash/12+')';ctx.fillRect(0,0,W,H)}
  if(boss){rect(W/2-41,H-10,82,6,'#1a1420');rect(W/2-40,H-9,80*boss.hp/boss.max,4,'#ff6aa0')}
  if(room&&room.st===1&&mode==='play'){const left=enemies.filter(e=>e.wave).length+room.q.length;txt(`おばけべや ${Math.min(room.wi+1,room.waves.length)}/${room.waves.length}　のこり ${left}`,W/2,H-4,'#ffd24a','center')}
 }
}
function drawPlayer(c){
 const p=P;if(p.inv&&(p.inv>>2)%2&&!p.dead)return;
 const fl=p.face<0;let k='sam0';
 if(p.dead||!p.on)k='samj';else if(p.vx!==0&&!p.kb)k=(p.anim>>3)%2?'sam1':'sam0';
 const x=p.x-3-c,y=p.y-2;
 if(p.dead){ctx.save();ctx.translate(rq(x+8),rq(y+8));ctx.rotate(timer/8);ctx.drawImage(IMG.samj.n,-8,-8);ctx.restore();return}
 if(p.flip>0&&!(p.atk>0)){ctx.save();ctx.translate(rq(x+8),rq(y+8));ctx.rotate((16-p.flip)/16*6.283*(fl?-1:1));ctx.drawImage(fl?IMG.samj.f:IMG.samj.n,-8,-8);ctx.restore();return}
 if(p.atk>0&&p.atype==='spin'){
  ctx.save();ctx.translate(rq(x+8),rq(y+8));ctx.rotate((20-p.atk)*.62*(fl?-1:1));ctx.drawImage(fl?IMG.samj.f:IMG.samj.n,-8,-8);ctx.restore();
  const a=(20-p.atk)*.62*(fl?-1:1);ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+8,y+8,15,a,a+4.4);ctx.stroke();ctx.strokeStyle='#ffe88a';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x+8,y+8,12,a+1,a+4.2);ctx.stroke();return}
 spr(k,x,y,fl,false);
 const hx=fl?x+2:x+13,hy=y+11,d=fl?-1:1;
 if(p.atk>0&&p.atype==='slash'){const t=p.atkMax-p.atk,cx=p.x+p.w/2-c+p.face*4,cy=p.y+7;
  if(p.chain===2){
   if(t<5){rect(fl?x+10:x-2,y+10,8,2,'#e8eef8');rect(fl?x+9:x+5,y+9,3,4,'#f0c040')}
   else if(t<14){const L=fl?-30:30,sx=fl?x-1:x+16;rect(fl?sx+L:sx,y+9,30,3,'#ffffff');rect(fl?sx+L:sx,y+10,30,1,'#ffe060');for(let k=0;k<3;k++)rect(fl?x+16+k*5:x-12-k*5,y+4+k*5,6,1,'#ffffffaa');rect(fl?x+1:x+13,y+8,3,4,'#f0c040')}
   else rect(fl?x-5:x+15,y+11,7,2,'#e8eef8')}
  else if(t<2){rect(fl?hx+4:hx-6,hy-10,2,9,'#e8eef8');rect(fl?hx+3:hx-7,hy-2,4,2,'#f0c040')}
  else if(t<10){ctx.strokeStyle=p.chain?'#bfe0ff':'#ffffff';ctx.lineWidth=3;ctx.beginPath();const up=p.chain===1,a0=fl?Math.PI+(up?-1.1:1.2):(up?1.1:-1.2),a1=fl?Math.PI+(up?1.2:-1.1):(up?-1.2:1.1);ctx.arc(cx,cy,13,Math.min(a0,a1),Math.max(a0,a1));ctx.stroke();ctx.strokeStyle='#ffe88a';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,10,Math.min(a0,a1),Math.max(a0,a1));ctx.stroke();
   rect(fl?x-8:x+16,y+9,9,2,'#e8eef8');rect(fl?x+1:x+13,y+8,3,4,'#f0c040')}
  else rect(fl?x-5:x+15,y+11,7,2,'#e8eef8')}
 else if(p.atk>0&&p.atype==='hammer'){const t=26-p.atk;
  if(t<12){const mx=x+8-d*6-5,my=y-12;rect(x+7,my+6,2,10,'#7a4a26');mallet(mx,my)}
  else{const mx=x+8+d*16-5,my=y+8;rect(Math.min(x+8,mx+5),y+11,Math.abs(mx+5-(x+8)),2,'#7a4a26');mallet(mx,my);if(t<18){rect(mx-8,y+15,6,1,'#fff');rect(mx+12,y+15,6,1,'#fff')}}}
 else if(p.atk>0&&p.atype==='throw'){rect(fl?x-1:x+13,y+8,4,2,'#f6e8c8')}
 else{rect(fl?x+1:x+12,hy+1,4,1,'#e8eef8');rect(fl?x+4:x+11,hy,2,3,'#f0c040');
  if(p.wp==='tsuchi'){rect(fl?x+12:x+1,y+2,2,10,'#7a4a26');rect(fl?x+10:x-1,y,6,5,'#a0683a')}
  if(p.wp==='hi'){rect(fl?x-2:x+14,y+8,3,3,'#ff8a30');rect(fl?x-1:x+15,y+7,1,1,'#ffe060')}}
}

/* ---------- screens ---------- */
function title(){
 mode='title';ST=STAGES[0];LV=build(ST);cam=0;song(null);boss=null;enemies=[];items=[];boxes=[];chands=[];mplats=[];room=null;flyers=[];floats=[];pshots=[];
 const rows=STAGES.map((s,i)=>{const ok=i===0||save.clear[i-1];return `<button data-s="${i}" ${ok?'':'disabled'}><span>${i+1}. ${s.name}</span><span class="st">${save.clear[i]?((save.rank&&save.rank[i])||'★')+' '+(save.best[i]||0)+' ねこ'+((save.neko&&save.neko[i])||0)+'/3':ok?'':'？'}</span></button>`}).join('');
 ov.innerHTML=`<h1>おすべり<br>屋敷</h1><p>ぬいぐるみの おさむらい、おばけやしきへ！</p><div class="sel">${rows}</div><p class="how">◀▶ あるく　とぶ　きる<br>きるを れんだ → 3だんぎり（3つめは つき）<br>ジャンプ中に もういちど とぶ → 2だんジャンプ<br>ジャンプ中に きる → くるくる斬り<br>あてると「きあい」が たまる → まんたんで きる → ひっさつ！<br>おばけべやの たからばこには ひっさつの まきもの！<br>とんでくる たまは きると はねかえせる<br>つぼを きると なにかが でるよ　かくれた まねきねこを 3びき さがそう<br>こばん30まいで ハートが ひとつ もどる</p><p class="ver">版 ${BUILD}</p>`;
 ov.className='on';
}
function gameOver(){mode='over';ov.innerHTML=`<h2>ぽふっ… やられた</h2><p>${ST.name}</p><button class="go" data-r="retry">もういちど</button><button class="go sub" data-r="title">タイトルへ</button>`;ov.className='on'}
function stageClear(){
 mode='clear';const t=Math.floor(ptime/60),rank=score>=7000?'S':score>=5000?'A':score>=3000?'B':'C';
 const RO='CBAS';save.clear[st]=1;save.best[st]=Math.max(save.best[st]||0,score);save.neko=save.neko||{};save.neko[st]=Math.max(save.neko[st]||0,nekoGot);save.rank=save.rank||{};if(!save.rank[st]||RO.indexOf(rank)>RO.indexOf(save.rank[st]))save.rank[st]=rank;store();
 const last=st===STAGES.length-1;
 ov.innerHTML=`<h2>${last?'ぜんぶ クリア！':'ステージ クリア！'}</h2><div class="rk">${rank}</div><p>スコア ${score}<br>タイム ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}　こばん ${coins}まい　さいだい ${maxCombo}れんぞく<br>まねきねこ ${nekoGot}/3 ${nekoGot===3?'コンプリート！':''}</p>${last?'<p>おすべり侍は おばけたちと なかなおりした！</p>':''}${last?'':'<button class="go" data-r="next">つぎへ</button>'}<button class="go sub" data-r="retry">もういちど</button><button class="go sub" data-r="title">タイトルへ</button>`;
 ov.className='on';
}
ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audio();
 if(b.dataset.s!=null)startStage(+b.dataset.s);
 const r=b.dataset.r;if(r==='retry')startStage(st);if(r==='next')startStage(st+1);if(r==='title')title()});
$('menu').addEventListener('click',()=>{audio();title()});
const mb=$('mute');const showMute=()=>{mb.textContent=save.mute?'おと ×':'おと ♪'};showMute();
mb.addEventListener('click',()=>{audio();save.mute=!save.mute;store();showMute()});

/* ---------- input ---------- */
// どのボタンが押されているかは「いま画面にふれている指が、どこにあるか」から毎回決め直す。
// ボタンごとに 押した・離した を数えると、◀ から ▶ へ指をすべらせたときに ◀ のままになり、
// 離した合図が届かなかったときも押しっぱなしになる (2026-12-30 に直した)
const pad=$('pad'),btn={},held=new Map();let lit=new Set();
for(const b of pad.querySelectorAll('button[data-k]'))btn[b.dataset.k]=b;
const mid=k=>{const r=btn[k].getBoundingClientRect();return r.left+r.width/2};
function keyAt(x,y){for(const k in btn){const r=btn[k].getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return k}return null}
function follow(id,x,y){const now=keyAt(x,y),k=held.get(id);
 if(k==='L'||k==='R')held.set(id,x<(mid('L')+mid('R'))/2?'L':'R');   // 左右は、まん中のどちら側か (ボタンから少しはみ出しても続く)
 else if(now&&(!k||now==='A'||now==='B'))held.set(id,now)}
function press(){const on=new Set(held.values());
 for(const k in btn){if(on.has(k)&&!lit.has(k)){K[k]=1;btn[k].classList.add('on')}if(!on.has(k)&&lit.has(k)){K[k]=0;btn[k].classList.remove('on')}}lit=on}
function release(){held.clear();press();for(const k in K)K[k]=0}
// 指: 画面に残っている指だけを見る。もう無い指の分は、次に何かふれたときに必ず消える
function touch(e){const ids=new Set();
 for(const t of e.touches)if(pad.contains(t.target)&&!t.target.closest('.sys')){ids.add(t.identifier);follow(t.identifier,t.clientX,t.clientY)}
 for(const id of held.keys())if(id!=='mouse'&&!ids.has(id))held.delete(id);
 press();
 if(pad.contains(e.target)&&!e.target.closest('.sys')){if(e.cancelable)e.preventDefault();audio()}}
for(const n of ['touchstart','touchmove','touchend','touchcancel'])document.addEventListener(n,touch,{passive:false,capture:true});
// マウス (パソコン)
pad.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&keyAt(e.clientX,e.clientY)){e.preventDefault();audio();follow('mouse',e.clientX,e.clientY);press()}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&held.has('mouse')){if(e.buttons&1)follow('mouse',e.clientX,e.clientY);else held.delete('mouse');press()}});
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerType==='mouse'&&held.delete('mouse'))press()});
pad.addEventListener('contextmenu',e=>e.preventDefault());
const KM={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'A',z:'A',Z:'A',' ':'A',x:'B',X:'B',c:'C',C:'C'};
addEventListener('keydown',e=>{const k=KM[e.key];if(k){K[k]=1;audio();e.preventDefault()}});
addEventListener('keyup',e=>{const k=KM[e.key];if(k)K[k]=0});
for(const n of ['blur','pagehide'])addEventListener(n,release);
document.addEventListener('visibilitychange',()=>{release();
 // 裏に回ったら曲を止め、戻ったら続ける (iPhone が戻すのを断ったときは、次にボタンを押したとき audio() が鳴らし直す)
 if(AC){if(document.hidden)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{})}});

/* ---------- size & loop ---------- */
function fit(){const a=$('app').getBoundingClientRect(),pd=$('pad').getBoundingClientRect(),over=getComputedStyle($('pad')).position==='fixed';
 const t=$('top').getBoundingClientRect(),aw=t.width-8,ah=t.height-8;
 let s=Math.max(1,Math.floor(Math.min(aw/176,ah/H)));
 const nw=Math.max(176,Math.min(208,Math.floor(aw/s)));
 Q=s;W=nw;if(cv.width!==W*Q||cv.height!==H*Q){cv.width=W*Q;cv.height=H*Q}ctx.imageSmoothingEnabled=false;
 cv.style.width=W*s+'px';cv.style.height=H*s+'px'}
new ResizeObserver(fit).observe($('top'));
let acc=0,lt=performance.now();const STEP=1000/60;
function loop(now){requestAnimationFrame(loop);acc+=Math.max(0,Math.min(100,now-lt));lt=now;let n=0;while(acc>=STEP-2&&n<4){update();acc-=STEP;n++}if(acc<0)acc=0;if(n)draw()}
window.__T={get nekos(){return nekos},get shake(){return shake},get pshots(){return pshots},get shots(){return shots},get kiai(){return kiai},set kiai(v){kiai=v},get ren(){return ren},get room(){return room},get coins(){return coins},get items(){return items},get boxes(){return boxes},get mode(){return mode},get P(){return P},get boss(){return boss},get enemies(){return enemies},K,startStage,get cam(){return cam}};

window.__app={T:window.__T,rec,get save(){return save},get AC(){return AC},get score(){return score}};

fit();title();requestAnimationFrame(loop);
}
