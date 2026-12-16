{
const $=id=>document.getElementById(id);
const Oto=window.Oto;
const oto=Oto?Oto.create({ignoreSilentSwitch:true}):null;

/* ===== パッドの中身 ===== */
const NN=['ド','ド♯','レ','ミ♭','ミ','ファ','ファ♯','ソ','ラ♭','ラ','シ♭','シ'];
/* ドラム: [なまえ, 楽器, 高さ('R'=キーのいちばん下), 強さ, そのほか, キックの低音, ノリ] 下の段から */
const KITS=[
 {n:'ふとい',p:[
  ['キック','kick',36,1.05,0,1,1],['ドスン','kick',33,1.15,0,1.25,1],['スネア','snare',38,1],['クラップ','clap',39,.95],
  ['ハット','hat',42,.8],['チキ','hat',42,.42],['オープン','hat',46,.8,{open:true}],['シェイク','shaker',70,1],
  ['タム','tom',50,1],['タム中','tom',45,1],['ドコ','tom',40,1.05],['リム','rim',37,1],
  ['ドン','taiko',37,1],['カッ','taikoka',80,1],['シャーン','crash',49,.85],['ズーン','sub808','R',1]]},
 {n:'ピコピコ',p:[
  ['キック','ckick',36,1.1,0,.5,1],['ドスン','ckick',33,1.15,0,1,1],['スネア','csnare',38,1],['ザザッ','cnoise',49,.45],
  ['ハット','chat',42,1],['チキ','chat',42,.55],['オープン','chat',46,1,{open:true}],['ピッ','sq12',84,.5,{d:.04}],
  ['ピコタム','tri',52,.9,{d:.12}],['ピコタム中','tri',45,.9,{d:.12}],['ピコドコ','tri',40,.95,{d:.14}],['ポッ','sq25',72,.45,{d:.03}],
  ['ドン','taiko',37,1],['カッ','taikoka',80,1],['シャーン','cnoise',49,.9],['ズーン','sub808','R',1]]},
 {n:'わだいこ',p:[
  ['ドン','taiko',37,1.05,0,.8,1],['ドコ','taiko',43,.9],['カッ','taikoka',80,1],['しめ','shime',67,.95],
  ['ポン','tsuzumi',69,1],['カネ','kane',88,.7,{short:true}],['チン','kane',88,.85],['カチ','hyoshigi',92,.9],
  ['ポク','mokugyo',72,1],['シャン','suzu',96,.8],['コツ','ishi',98,1],['リン','rin',81,.8],
  ['キック','kick',36,1.05,0,1,1],['クラップ','clap',39,.95],['ハット','hat',42,.8],['ズーン','sub808','R',1]]},
 {n:'アコースティック',p:[
  ['ボディ','abody',40,1,0,0,1],['ボディ弱','abody',40,.55],['スラップ','aslap',62,1],['手拍子','clap',39,.9],
  ['シェイク','shaker',70,.9],['チキ','hat',42,.35],['シャカ','shaker',70,.5],['スナップ','asnap',0,.9],
  ['カホン','abody',34,1.1,0,0,1],['カホン高','aslap',70,.9],['ノック','rim',37,.8],['ミュート','achuck','R12',1],
  ['ストンプ','kick',33,.9,0,.6,1],['タンバ','suzu',96,.6],['シャーン','crash',49,.5],['ズーン','sub808','R',.9]]}
];
/* 楽器のパート: vars = [楽器, ずらす半音, 強さ, なまえ] */
const LANES=[
 {n:'ドラム',col:'#ff7a5c'},
 {n:'ベース',col:'#4f9dff',vars:[['bass',0,1,'ぶいーん'],['sub808',0,1,'ズーン'],['tri',0,.95,'まるい'],['sq',12,.7,'ピコ']]},
 {n:'コード',col:'#b88cff',vars:[['pad',0,1,'ふわふわ'],['strings',0,1,'ストリングス'],['organ',0,.9,'オルガン'],['epiano',0,1,'エレピ'],['choir',0,1,'コーラス'],['piano',0,.8,'ピアノ'],['guitar',0,1,'アコギ',1]]},
 {n:'メロディ',col:'#ffd24a',vars:[['lead',0,1,'シンセ'],['sq25',0,.85,'ピコピコ'],['epiano',0,1,'エレピ'],['bell',12,1,'ベル'],['flute',0,1,'フルート'],['whistle',12,1,'くちぶえ'],['brass',0,1,'ラッパ'],['kalimba',0,1,'カリンバ']]}
];
LANES[0].vars=KITS.map(k=>[0,0,1,k.n]);
const LV=[1,.95,.6,.8],REV=[.05,.03,.34,.3],ECHO=[0,0,.07,.2],HOLD=[0,2.6,6,4],REL=[0,.06,.2,.1];
const SC={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10]},PEN={maj:[0,2,4,7,9],min:[0,3,5,7,10]};
/* コード: [何番目の和音, 形] 下の段から */
const CH=[[0,'t'],[3,'t'],[4,'t'],[5,'t'],[1,'t'],[2,'t'],[6,'t'],[0,'hi'],[0,'7'],[3,'7'],[4,'7'],[5,'7'],[1,'7'],[2,'7'],[4,'sus'],[0,'add9']];

/* ===== 状態 ===== */
/* 記録は殻の Shell.createStore (kakugawari:kasaneloop) の data.app.s。アーティファクトの kasane-loop-v1 は住所が違うので引き継げない */
const store=Shell.createStore({app:APP.id,defaults:{app:{s:null}}});
const fresh=()=>({bpm:100,key:0,minor:false,bars:2,click:true,sel:0,renda:false,lanes:LANES.map((_,i)=>({v:0,mute:false,ev:[]}))});
let S=fresh();
try{const o=store.data.app.s;if(o&&Array.isArray(o.lanes)&&o.lanes.length===4){Object.assign(S,o);S.lanes.forEach((l,i)=>{if(!(l.v<LANES[i].vars.length))l.v=0;l.ev=(l.ev||[]).filter(e=>e&&e.s>=0&&e.p>=0&&e.p<16)})}}catch(e){}
S.sel=Math.max(0,Math.min(3,S.sel|0));
let saveT;function save(){clearTimeout(saveT);saveT=setTimeout(()=>{store.data.app.s=JSON.parse(JSON.stringify(S,(k,v)=>k==='skip'?undefined:v));store.save()},300)}
const steps=()=>S.bars*16,sd=()=>60/S.bpm/4,mod=(a,n)=>((a%n)+n)%n;
const sc=()=>S.minor?SC.min:SC.maj;
const deg=x=>12*Math.floor(x/7)+sc()[mod(x,7)];
const bassRoot=()=>36+S.key;
function notes(i,p){
 if(i===1)return[bassRoot()+deg(p)];
 if(i===3){const pn=S.minor?PEN.min:PEN.maj,k=p+2;return[48+S.key+12*Math.floor(k/5)+pn[k%5]]}
 const[d,ty]=CH[p],ds=ty==='sus'?[d,d+3,d+4]:ty==='7'?[d,d+2,d+4,d+6]:ty==='add9'?[d,d+2,d+4,d+8]:[d,d+2,d+4];
 const lo=ty==='hi'?67:55,hi=lo+19;
 return ds.map(x=>{let m=48+S.key+deg(x);while(m<lo)m+=12;while(m>hi)m-=12;return m}).sort((a,b)=>a-b)}
function chordName(p){
 const[d,ty]=CH[p],r=48+S.key+deg(d),t3=deg(d+2)-deg(d),t5=deg(d+4)-deg(d),t7=deg(d+6)-deg(d),n=NN[mod(r,12)];
 if(ty==='sus')return n+'sus4';
 if(ty==='add9')return n+(t3===3?'m':'')+'add9';
 if(ty==='7')return n+(t3===4?(t7===11?'M7':'7'):(t5===6?'m7♭5':'m7'));
 return n+(t3===3?(t5===6?'dim':'m'):'')}

/* ===== 音のつなぎ ===== */
let noiseB,ac=null,master,revIn,echoIn,dly,inp=[],mute=[],pumpG=[],livep=[],clickG;
const lvs=[];
const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g};
function impulse(sec){const sr=ac.sampleRate,n=sr*sec|0,b=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const k=i/n;lp+=(.9-.72*k)*((Math.random()*2-1)-lp);d[i]=lp*Math.pow(1-k,2.6)*(i<sr*.012?0:1)}}return b}
function shaper(k){const ws=ac.createWaveShaper(),n=1024,cv=new Float32Array(n);for(let j=0;j<n;j++){const v=j/(n-1)*2-1;cv[j]=Math.tanh(k*v)/Math.tanh(k)}ws.curve=cv;ws.oversample='2x';return ws}
function initAudio(){
 if(!oto)return false;
 oto.unlock();
 if(ac)return true;
 ac=oto.ctx;if(!ac)return false;
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.1;lim.connect(oto.analyser());
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=8;comp.ratio.value=3.5;comp.attack.value=.006;comp.release.value=.2;comp.connect(lim);
 master=gain(.85,comp);
 const conv=ac.createConvolver();conv.buffer=impulse(2.4);revIn=gain(1);revIn.connect(conv);conv.connect(gain(.34,master));
 dly=ac.createDelay(2);const fb=gain(.32),lp=ac.createBiquadFilter();lp.frequency.value=2800;
 echoIn=gain(1);echoIn.connect(dly);dly.connect(lp);lp.connect(fb);fb.connect(dly);lp.connect(gain(.3,master));
 clickG=gain(.35,ac.destination);
 noiseB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);{const nd=noiseB.getChannelData(0);for(let k=0;k<nd.length;k++)nd[k]=Math.random()*2-1}
 LANES.forEach((_,i)=>{
  inp[i]=gain(LV[i]);mute[i]=gain(S.lanes[i].mute?0:1);pumpG[i]=gain(1,master);
  if(i===0){const pre=gain(.8),ws=shaper(2.2),post=gain(1.05);inp[i].connect(pre);pre.connect(ws);ws.connect(post);post.connect(mute[i])}
  else if(i===1){const pre=gain(.9),ws=shaper(3.2),f=ac.createBiquadFilter(),post=gain(.85);f.frequency.value=2200;f.Q.value=.8;inp[i].connect(pre);pre.connect(ws);ws.connect(f);f.connect(post);post.connect(mute[i])}
  else inp[i].connect(mute[i]);
  mute[i].connect(pumpG[i]);
  if(REV[i])mute[i].connect(gain(REV[i],revIn));
  if(ECHO[i])mute[i].connect(gain(ECHO[i],echoIn));
  livep[i]=gain(i?1.15:1.1,inp[i]);
 });
 syncEcho();
 return true}
function syncEcho(){if(dly)dly.delayTime.setTargetAtTime(Math.min(1.5,sd()*3),ac.currentTime,.05)}
function voice(n,out,t,m,d,vel,x){
 if(n==='sub808')return sub808(out,t,m,d,vel);
 if(ACO[n])return ACO[n](out,t,m,vel);
 const ins=Oto.INST[n];if(!ins)return;
 const now=ac.currentTime;while(lvs.length&&lvs[0]<now)lvs.shift();
 if(lvs.length>80&&out!==livep[0]&&out!==inp[0])return;
 const e=t+d+1.4;let k=lvs.length;while(k>0&&lvs[k-1]>e)k--;lvs.splice(k,0,e);
 try{ins.play(Object.assign({c:ac,out,t,m,f:Oto.mtof(m),d:Math.max(.03,d),vel:Math.max(0,Math.min(1.45,vel))},x||{}))}catch(err){}
}
/* ズーン: 下にのびる 太い低音(キーに合わせて鳴る) */
function sub808(out,t,m,d,v){const f=Oto.mtof(m),o=ac.createOscillator(),g=ac.createGain(),o2=ac.createOscillator(),g2=ac.createGain();
 o.frequency.setValueAtTime(f*2.4,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.95*v,t+.005);g.gain.setTargetAtTime(.75*v,t+.02,.25);g.gain.setTargetAtTime(0,t+Math.max(.12,d),.09);
 o2.type='triangle';o2.frequency.value=f*2;g2.gain.setValueAtTime(.18*v,t);g2.gain.setTargetAtTime(0,t+.01,.06);
 o.connect(g);o2.connect(g2);g.connect(out);g2.connect(out);o.start(t);o2.start(t);const end=t+Math.max(.12,d)+.6;o.stop(end);o2.stop(end)}
/* アコースティック: ギターの胴をたたく音・弦をはじく音など(音声ファイルなしで作る) */
function noise(out,t,v,type,f,q,tc,len){const s=ac.createBufferSource();s.buffer=noiseB;const fl=ac.createBiquadFilter(),g=ac.createGain();fl.type=type;fl.frequency.value=f;fl.Q.value=q;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.setTargetAtTime(0,t+.004,tc);s.connect(fl);fl.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+(len||.4))}
function tone(out,t,f0,f1,v,tc,type){const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+.04);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.setTargetAtTime(0,t+.006,tc);o.connect(g);g.connect(out);o.start(t);o.stop(t+tc*8+.05)}
const ACO={
 abody(out,t,m,v){const f=Oto.mtof(m);tone(out,t,f*1.9,f,.95*v,.075);tone(out,t,f*3.1,f*2.6,.18*v,.03);noise(out,t,.45*v,'lowpass',900,.7,.018)},
 aslap(out,t,m,v){const k=(m-60)*55;noise(out,t,.85*v,'bandpass',1900+k,1.1,.04);noise(out,t,.3*v,'highpass',5200,.7,.02);tone(out,t,240,170,.32*v,.035,'triangle');tone(out,t,110,80,.35*v,.04)},
 asnap(out,t,m,v){noise(out,t,.9*v,'bandpass',2900,2.2,.016,.2);noise(out,t+.006,.25*v,'highpass',6000,.7,.012,.2)},
 achuck(out,t,m,v){const ch=[0,7,12].map(x=>Oto.mtof(m+x));ch.forEach((f,k)=>tone(out,t+k*.007,f*1.02,f,.22*v,.025,'sawtooth'));noise(out,t,.35*v,'bandpass',2400,1.4,.025)}
};
/* キックの下の ドスンという低音 */
function kickSub(out,t,v){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(48,t+.08);o.frequency.exponentialRampToValueAtTime(40,t+.3);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55*v,t+.004);g.gain.setTargetAtTime(0,t+.05,.11);o.connect(g);g.connect(out);o.start(t);o.stop(t+.7)}
function bassSub(out,t,m,d,v){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=Oto.mtof(m-12);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2*v,t+.008);g.gain.setTargetAtTime(.14*v,t+.03,.08);g.gain.setTargetAtTime(0,t+Math.max(.05,d),.04);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.4)}
/* キックにあわせて ほかの音が ふわっと引っこむ(ノリ) */
function pump(t){[[1,.6],[2,.62],[3,.85]].forEach(([i,d])=>{const g=pumpG[i].gain;g.setTargetAtTime(d,t,.005);g.setTargetAtTime(1,t+.035,.09)})}
const kicks=[];
/* 1つ鳴らす。d は秒(ドラムは無視) */
function hit(i,p,t,d,vel,out){
 const L=S.lanes[i];
 if(i===0){const k=KITS[L.v].p[p],x=k[4]||{},m=k[2]==='R'?bassRoot():k[2]==='R12'?bassRoot()+12:k[2];
  voice(k[1],out,t,m,x.d||(k[1]==='sub808'?.85:.2),k[3]*vel,x);
  if(k[5])kickSub(out,t,vel*k[5]);
  if(k[6]){pump(t);kicks.push(t);if(kicks.length>8)kicks.shift()}
  return}
 const[n,tr,vv,,strum]=LANES[i].vars[L.v];
 notes(i,p).forEach((m,k)=>{voice(n,out,t+(strum?k*.016:0),m+tr,d,vel*vv*(strum?1-k*.06:1));if(i===1&&n==='bass')bassSub(out,t,m,d,vel)})}
function click(t,top){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=top?1760:1180;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(top?.5:.3,t+.002);g.gain.setTargetAtTime(0,t+.01,.018);o.connect(g);g.connect(clickG);o.start(t);o.stop(t+.12)}

/* ===== ループの時計 ===== */
let playing=false,rec=false,t0=0,absNext=0,timer=null,recId=0,takeKey='';
const holds=new Map(),press=new Map();
const nowT=()=>ac?ac.currentTime:0;
function ensureTimer(){if(!timer)timer=setInterval(tick,25)}
function tick(){
 if(!ac)return;const now=ac.currentTime;
 if(playing){while(t0+absNext*sd()<now+.12){schedStep(absNext,t0+absNext*sd());absNext++}}
 else holds.forEach(h=>{if(h.nt<now)h.nt=now+.01;while(h.nt<now+.1){hit(0,h.p,h.nt,0,.85,livep[0]);h.nt+=sd()}});
 if(!playing&&!holds.size){clearInterval(timer);timer=null}
}
function schedStep(A,t){
 const st=steps(),s=mod(A,st);
 if(S.click&&rec&&s%4===0)click(t,s%16===0);
 S.lanes.forEach((L,i)=>{for(const e of L.ev)if(e.s===s&&e.skip!==A)hit(i,e.p,t,Math.max(.06,e.d*sd()*.96),s%4===0?1:.9,inp[i])});
 holds.forEach(h=>{if(A<h.start)return;const L=S.lanes[0];const has=L.ev.find(e=>e.s===s&&e.p===h.p);
  if(has&&has.skip!==A)return;hit(0,h.p,t,0,.85,livep[0]);
  if(rec){if(has)return;takeCheck(A);L.ev.push({s,p:h.p,d:1,skip:A});changed()}});
}
function takeCheck(A){const k=recId+':'+Math.floor(A/steps());if(k!==takeKey){pushUndo();takeKey=k}}
/* たたいた音をループに書きこむ */
function record(i,p,t){
 if(!playing||!rec)return null;
 const A=Math.round((t-t0)/sd()),st=steps(),s=mod(A,st),L=S.lanes[i];
 takeCheck(A);
 let e=L.ev.find(x=>x.s===s&&x.p===p);
 if(e){if(i===0)return null;e.d=1;e.skip=A}
 else{e={s,p,d:1,skip:A};L.ev.push(e)}
 changed();
 return{e,qt:t0+A*sd()}}
function start(){if(!initAudio())return;playing=true;t0=ac.currentTime+.08;absNext=0;recId++;ensureTimer();ui()}
function stop(){playing=false;rec=false;ui()}

/* ===== もどす ===== */
const U=[];
function snap(){return JSON.stringify({bars:S.bars,ev:S.lanes.map(l=>l.ev.map(({s,p,d})=>({s,p,d})))})}
function pushUndo(){U.push(snap());if(U.length>40)U.shift();$('undo').disabled=false}
function undo(){const x=U.pop();if(!x)return;const o=JSON.parse(x);S.bars=o.bars;S.lanes.forEach((l,i)=>l.ev=o.ev[i]);takeKey='';changed();ui();toast('ひとつ もどしました')}

/* ===== パッドの操作 ===== */
function padDown(p,id,el){
 if(!initAudio())return;
 const i=S.sel,t=ac.currentTime+.005;
 el.classList.add('hit');
 if(i===0){
  hit(0,p,t,0,.95,livep[0]);record(0,p,t);
  if(S.renda){const h={p,el,nt:t+sd(),start:playing?Math.round((t-t0)/sd())+1:0};holds.set(id,h);ensureTimer()}
  else press.set(id,{el});
  return}
 const g=gain(1,livep[i]);hit(i,p,t,HOLD[i],.95,g);
 press.set(id,{el,i,g,r:record(i,p,t)});
}
function padUp(id){
 const h=holds.get(id);if(h){h.el.classList.remove('hit');holds.delete(id);return}
 const q=press.get(id);if(!q)return;press.delete(id);q.el.classList.remove('hit');
 if(!q.g)return;const now=ac.currentTime;
 q.g.gain.cancelScheduledValues(now);q.g.gain.setTargetAtTime(0,now,REL[q.i]);setTimeout(()=>{try{q.g.disconnect()}catch(e){}},2500);
 if(q.r){q.r.e.d=Math.max(1,Math.min(steps(),Math.round((now-q.r.qt)/sd())));changed()}
}

/* ===== 画面 ===== */
const ICO={mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6"/></svg>',
 off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
 clr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></svg>'};
document.documentElement.style.setProperty('--c0',LANES[0].col);
function renderLanes(){$('lanes').innerHTML=LANES.map((x,i)=>{const L=S.lanes[i];return`<div class="lane${L.mute?' muted':''}" style="--c:${x.col}" aria-selected="${S.sel===i}"><button class="pick" data-pick="${i}"><b>${x.n}</b><span>${L.ev.length?L.ev.length+'こ ':''}${x.vars[L.v][3]}</span></button><div class="ops"><button data-mute="${i}" aria-pressed="${L.mute}" aria-label="${x.n}を${L.mute?'鳴らす':'消音'}">${L.mute?ICO.off:ICO.mute}</button><button data-clr="${i}" aria-label="${x.n}をけす">${ICO.clr}</button></div></div>`}).join('')}
let padEls=[];
function padLabel(i,p){
 if(i===0)return KITS[S.lanes[0].v].p[p][0];
 if(i===2)return chordName(p);
 const m=notes(i,p)[0];return NN[mod(m,12)]+`<small>${'・'.repeat(1+Math.floor((m-(i===1?bassRoot():48+S.key))/12))}</small>`}
function renderPads(){
 const i=S.sel,c=LANES[i].col,order=[];for(let r=3;r>=0;r--)for(let k=0;k<4;k++)order.push(r*4+k);
 $('pads').style.setProperty('--c',c);$('pads').classList.toggle('ch',i===2);
 $('pads').innerHTML=order.map(p=>{const root=i>0&&mod(notes(i,p)[0]-S.key,12)===0&&i!==2||(i===2&&CH[p][0]===0);
  return`<button class="pad${root?' root':''}" data-p="${p}" style="--k:${i===0?16+(p>>2)*3:12+p*1.4}%">${padLabel(i,p)}</button>`}).join('');
 padEls=[];$('pads').querySelectorAll('.pad').forEach(b=>padEls[+b.dataset.p]=b)}
function ui(){
 $('kName').textContent=NN[mod(S.key,12)];
 $('mode').textContent=S.minor?'せつない':'明るい';$('mode').classList.toggle('min',S.minor);
 $('bpmV').textContent=S.bpm;
 $('bars').textContent=S.bars+'小節';
 $('click').setAttribute('aria-pressed',S.click);$('click').textContent=S.click?'カチカチ あり':'カチカチ なし';
 $('rec').setAttribute('aria-pressed',rec);
 $('play').classList.toggle('on',playing);$('play').setAttribute('aria-label',playing?'とめる':'さいせい');
 $('playIco').setAttribute('d',playing?'M6 5h4.5v14H6zM13.5 5H18v14h-4.5z':'M7 4.5v15l12.5-7.5z');
 const x=LANES[S.sel];
 $('vLab').textContent=x.n+'の音';$('vName').textContent=x.vars[S.lanes[S.sel].v][3];
 document.querySelector('.snd .grp').style.setProperty('--c',x.col);
 $('renda').hidden=S.sel!==0;$('renda').setAttribute('aria-pressed',S.renda);
 $('undo').disabled=!U.length;
 renderLanes();renderPads()}
function changed(){save();clearTimeout(changed.t);changed.t=setTimeout(renderLanes,60)}
let toastT;function toast(s,ms){const t=$('toast');t.textContent=s;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),ms||1600)}

/* ===== ループの円 ===== */
const cv=$('cv'),cx=cv.getContext('2d');let W=0,H=0,dpr=1;
function resize(){dpr=Math.min(2.5,window.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr|0;cv.height=H*dpr|0}
const ro=new ResizeObserver(resize);ro.observe(cv);
function rgba(hex,a){const n=parseInt(hex.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`}
function draw(){
 requestAnimationFrame(draw);
 if(!W)return;
 const st=steps(),now=ac?ac.currentTime-(ac.outputLatency||0):0,pos=playing?mod((now-t0)/sd(),st):-1;
 cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
 const X=W/2,Y=H/2+6,R=Math.min(W/2-4,H/2-4);if(R<40)return;
 let kick=0;if(playing)for(const k of kicks)if(now>=k)kick=Math.max(kick,Math.exp(-(now-k)*7));
 const bg=cx.createRadialGradient(X,Y,R*.1,X,Y,R*1.05);bg.addColorStop(0,rgba('#ff7a5c',.05+.18*kick));bg.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=bg;cx.beginPath();cx.arc(X,Y,R,0,7);cx.fill();
 const ang=s=>s/st*Math.PI*2-Math.PI/2,lw=R*.15,radii=[R*.87,R*.69,R*.51,R*.33];
 radii.forEach((r,i)=>{cx.lineWidth=lw;cx.strokeStyle=S.sel===i?rgba(LANES[i].col,.16):'rgba(255,255,255,.045)';cx.beginPath();cx.arc(X,Y,r,0,7);cx.stroke()});
 for(let s=0;s<st;s+=4){const a=ang(s),bar=s%16===0,r1=R*.97,r2=bar?R*.25:R*.94;cx.strokeStyle=bar?'rgba(255,255,255,.22)':'rgba(255,255,255,.12)';cx.lineWidth=bar?2:1;cx.beginPath();cx.moveTo(X+Math.cos(a)*r1,Y+Math.sin(a)*r1);cx.lineTo(X+Math.cos(a)*r2,Y+Math.sin(a)*r2);cx.stroke()}
 const lit=new Set();
 S.lanes.forEach((L,i)=>{const col=LANES[i].col,r0=radii[i],mu=L.mute;
  for(const e of L.ev){if(e.s>=st)continue;let dd=pos<0?99:mod(pos-e.s,st);const len=i===0?1:e.d,on=dd<len+.4,g=on?Math.max(0,1-dd/(len+.6)):0;
   if(on&&i===S.sel)lit.add(e.p);
   const r=i===0?r0+(e.p%4-1.5)*lw*.18:r0+(e.p/15-.5)*lw*.7;
   cx.globalAlpha=mu?.25:1;
   if(i===0){const a=ang(e.s+.5);cx.fillStyle=rgba(col,.55+.45*g);cx.beginPath();cx.arc(X+Math.cos(a)*r,Y+Math.sin(a)*r,R*.022*(1+g*1.2),0,7);cx.fill()}
   else{cx.strokeStyle=rgba(col,.5+.5*g);cx.lineWidth=R*.03*(1+g*.8);cx.lineCap='round';cx.beginPath();cx.arc(X,Y,r,ang(e.s+.2),ang(e.s+Math.max(.6,Math.min(e.d,st-e.s)-.2)));cx.stroke()}
   cx.globalAlpha=1}});
 if(pos>=0){const a=ang(pos);for(let k=0;k<14;k++){const b=ang(pos-k*.18);cx.strokeStyle=`rgba(255,255,255,${.4*(1-k/14)**2})`;cx.lineWidth=2;cx.beginPath();cx.moveTo(X+Math.cos(b)*R*.26,Y+Math.sin(b)*R*.26);cx.lineTo(X+Math.cos(b)*R*.98,Y+Math.sin(b)*R*.98);cx.stroke()}
  cx.strokeStyle=rec?'#ff3b5c':'#fff';cx.lineWidth=3;cx.beginPath();cx.moveTo(X+Math.cos(a)*R*.26,Y+Math.sin(a)*R*.26);cx.lineTo(X+Math.cos(a)*R*.99,Y+Math.sin(a)*R*.99);cx.stroke()}
 cx.textAlign='center';cx.textBaseline='middle';
 const empty=!S.lanes.some(l=>l.ev.length);
 if(rec){const b=.6+.4*Math.abs(Math.sin(now*4));cx.fillStyle=`rgba(255,59,92,${b})`;cx.font=`900 ${R*.12}px "Zen Maru Gothic",sans-serif`;cx.fillText('ろくおん',X,Y-R*.06);cx.fillStyle='#fff';cx.font=`700 ${R*.09}px "Zen Maru Gothic",sans-serif`;cx.fillText(beatText(pos),X,Y+R*.09)}
 else if(playing){cx.fillStyle='#fff';cx.font=`900 ${R*.15}px "Zen Maru Gothic",sans-serif`;cx.fillText(beatText(pos),X,Y)}
 else{cx.fillStyle='#fff';cx.font=`900 ${R*.1}px "Zen Maru Gothic",sans-serif`;cx.fillText(empty?'かさね':'▶ で',X,Y-R*.06);cx.fillText(empty?'ループ':'さいせい',X,Y+R*.07)}
 padEls.forEach((el,p)=>{if(el)el.classList.toggle('on',lit.has(p))});
}
function beatText(pos){if(pos<0)return'';const b=Math.floor(pos/4);return(Math.floor(b/4)+1)+' - '+(b%4+1)}

/* ===== ボタン ===== */
$('pads').addEventListener('pointerdown',e=>{const b=e.target.closest('.pad');if(!b)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(err){}padDown(+b.dataset.p,e.pointerId,b)});
['pointerup','pointercancel'].forEach(n=>window.addEventListener(n,e=>padUp(e.pointerId)));
$('pads').addEventListener('contextmenu',e=>e.preventDefault());
$('lanes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pick!==undefined){S.sel=+b.dataset.pick;save();ui()}
 else if(b.dataset.mute!==undefined){const i=+b.dataset.mute,L=S.lanes[i];L.mute=!L.mute;if(ac)mute[i].gain.setTargetAtTime(L.mute?0:1,ac.currentTime,.02);save();renderLanes()}
 else if(b.dataset.clr!==undefined){const i=+b.dataset.clr;if(!S.lanes[i].ev.length){toast(LANES[i].n+'は まだ からっぽです');return}pushUndo();S.lanes[i].ev=[];changed();toast(LANES[i].n+'を けしました(もどせます)')}});
const setKey=k=>{S.key=Math.max(-6,Math.min(5,k));save();ui();toast('キー '+NN[mod(S.key,12)])};
$('kUp').onclick=()=>{if(S.key>=5){toast('これより上げられません');return}setKey(S.key+1)};
$('kDn').onclick=()=>{if(S.key<=-6){toast('これより下げられません');return}setKey(S.key-1)};
$('mode').onclick=()=>{S.minor=!S.minor;save();ui()};
const setBpm=b=>{const old=sd();S.bpm=Math.max(60,Math.min(180,b));if(playing&&ac){const pt=t0+absNext*old;t0=pt-absNext*sd()}syncEcho();save();ui()};
$('bUp').onclick=()=>setBpm(S.bpm+2);$('bDn').onclick=()=>setBpm(S.bpm-2);
$('vUp').onclick=()=>cycleVar(1);$('vDn').onclick=()=>cycleVar(-1);
function cycleVar(k){const L=S.lanes[S.sel],n=LANES[S.sel].vars.length;L.v=mod(L.v+k,n);save();ui();
 if(initAudio()){const i=S.sel,p=i===0?0:i===2?0:7;hit(i,p,ac.currentTime+.005,.5,.9,livep[i])}}
$('renda').onclick=()=>{S.renda=!S.renda;save();ui()};
$('play').onclick=()=>{if(playing)stop();else start()};
$('rec').onclick=()=>{if(!playing){start();if(!playing)return;rec=true}else rec=!rec;if(rec){recId++;takeKey=''}ui()};
$('undo').onclick=undo;
$('bars').onclick=()=>{const nb=S.bars===1?2:S.bars===2?4:1,old=steps();pushUndo();
 if(nb>S.bars){const f=nb/S.bars;S.lanes.forEach(L=>{const add=[];for(let k=1;k<f;k++)L.ev.forEach(e=>add.push({s:e.s+k*old,p:e.p,d:e.d}));L.ev=L.ev.concat(add)})}
 else{const ns=nb*16;S.lanes.forEach(L=>{L.ev=L.ev.filter(e=>e.s<ns);L.ev.forEach(e=>e.d=Math.min(e.d,ns-e.s))})}
 S.bars=nb;changed();ui();toast(nb>old/16?nb+'小節に のばしました(録った音はくりかえし)':nb+'小節に しました')};
$('click').onclick=()=>{S.click=!S.click;save();ui();toast(S.click?'ろくおん中に カチカチ 鳴らします':'カチカチ なし')};
$('more').onclick=()=>{$('sheet').hidden=false};
$('shut').onclick=()=>{$('sheet').hidden=true};
$('sheet').addEventListener('click',e=>{if(e.target.id==='sheet')$('sheet').hidden=true});
/* おためしのビート: {パッド番号: 1小節の中の16分の位置} */
const EV=[0,2,4,6,8,10,12,14],OD=[1,3,5,7,9,11,13,15];
const BEATS=[
 {n:'ノリノリ',d:'4つ打ちで おどれる',kit:0,bpm:122,pat:{0:[0,4,8,12],3:[4,12],6:[2,6,10,14],5:OD}},
 {n:'アコースティック',d:'ギターの胴をたたく音と 手拍子',kit:3,bpm:96,aco:1,pat:{0:[0,8],1:[3,10],2:[4,12],3:[12],4:EV,5:OD,11:[6,14]}},
 {n:'カホン',d:'箱をたたく 木の音で ゆるく',kit:3,bpm:90,aco:1,pat:{8:[0,7,8],9:[4,12],6:EV,13:[4,12],7:[10]}},
 {n:'てびょうし',d:'手拍子と足ぶみで みんなで',kit:3,bpm:104,aco:1,pat:{12:[0,8],3:[4,12],7:[2,6,10,14],4:EV}},
 {n:'ヒップホップ',d:'ドスンと重い ゆれるビート',kit:0,bpm:88,pat:{0:[0,7,8,10],2:[4,12],4:EV,11:[15]}},
 {n:'ゆったり',d:'半分のはやさで しっとり',kit:0,bpm:76,pat:{0:[0,10],2:[8],4:EV,11:[14],15:[0]}},
 {n:'まつり',d:'和太鼓で にぎやかに',kit:2,bpm:120,pat:{0:[0,8],1:[3,11],2:[4,12],3:EV,5:[6,14]}},
 {n:'ピコピコ',d:'ゲームの音で はやく',kit:1,bpm:132,pat:{0:[0,8,11],2:[4,12],4:EV,7:[15]}}
];
$('seeds').innerHTML=BEATS.map((b,i)=>`<button class="seedb" data-b="${i}"><b>${b.n}</b><span>${b.d}(テンポ${b.bpm})</span></button>`).join('');
$('seeds').addEventListener('click',e=>{const x=e.target.closest('[data-b]');if(x)useBeat(BEATS[+x.dataset.b])});
function useBeat(B){
 pushUndo();const L=S.lanes[0],ev=[];
 for(let b=0;b<S.bars;b++)for(const p in B.pat)B.pat[p].forEach(s=>ev.push({s:b*16+s,p:+p,d:1}));
 L.ev=ev;L.v=B.kit;
 const others=S.lanes.slice(1).some(l=>l.ev.length);
 if(!others)setBpm(B.bpm);
 if(B.aco&&!S.lanes[2].ev.length)S.lanes[2].v=LANES[2].vars.length-1;
 S.sel=1;changed();ui();$('sheet').hidden=true;
 toast(B.n+' を入れました。次は ベース！',2400);if(!playing)start()}
$('wipe').onclick=()=>{pushUndo();S.lanes.forEach(L=>L.ev=[]);changed();ui();$('sheet').hidden=true;toast('ぜんぶ けしました(もどせます)')};
document.addEventListener('keydown',e=>{if(e.target.closest('input'))return;if(e.code==='Space'){e.preventDefault();$('play').click()}if(e.key==='r')$('rec').click()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()});
if(!oto)toast('音のエンジンが読みこめませんでした');
ui();requestAnimationFrame(draw);
if(oto&&!S.lanes.some(l=>l.ev.length))toast('● をおして パッドをたたくと 音がかさなります。右上の「おためしビート」からも はじめられます',6000);
window.__app={oto:()=>!!(window.Oto&&oto),state:()=>S,isPlaying:()=>playing,isRec:()=>rec,store};
window.__kasane={BEATS,useBeat,S,notes,chordName,KITS,LANES,steps,padDown,padUp,start,stop,tick,undo,get ac(){return ac},get t0(){return t0},rec:v=>{rec=v;if(v){recId++;takeKey=''}}};
}
