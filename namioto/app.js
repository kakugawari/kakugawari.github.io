{
/* ============ なみおと v3 — おまかせのリズムに パッドで音を足す ============ */
const $=id=>document.getElementById(id);
const R=n=>Math.random()*n|0,P=p=>Math.random()<p;
const Oto=window.Oto;
const oto=Oto?Oto.create({ignoreSilentSwitch:true}):null;
const fx=(n,o)=>{try{if(oto)oto.sfx(n,o)}catch(e){}};
/* ドラムセット: 行ごとの [楽器, 高さ, 強さ, そのほか] */
const KITS=[
 {lab:['キック','スネア','クラップ','ハット','オープン','タム','リム','シェイク'],
  h:[['kick',36,1.05],['snare',38,1],['clap',39,.95],['hat',42,.75],['hat',46,.8,{open:true}],['tom',45,1],['rim',37,1],['shaker',70,1]]},
 {lab:['キック','スネア','ザザッ','ハット','オープン','ピコタム','ピッ','チキ'],
  h:[['ckick',36,1.1],['csnare',38,1],['cnoise',49,.45],['chat',42,1],['chat',46,1,{open:true}],['tri',45,.9,{d:.12}],['sq12',84,.5,{d:.04}],['chat',42,.55]]},
 {lab:['ドン','ドコ','カッ','しめ','ポン','カネ','カチ','シャン'],
  h:[['taiko',37,1],['taiko',43,.85],['taikoka',80,1],['shime',67,.9],['tsuzumi',69,1],['kane',88,.7,{short:true}],['hyoshigi',92,.9],['suzu',96,.8]]}
];
/* 楽器: v = [道具箱の楽器, ずらす半音, 強さ, 長さ] 長さ: 数=マス, 'leg'=次の音まで, 'chord'=次の和音まで */
const INST=[
 {name:'ドラム',col:'#ff8a7a',vars:['ふつう','ピコピコ','和太鼓'],vd:['ほんものっぽい','ゲームの音','ドドンと ひびく'],rev:.06,echo:0,amp:1.5,rad:22},
 {name:'ベース',col:'#6f9bff',base:36,vars:['ぶいーん','まるい','ピコ','ピチカート','びわ'],vd:['ぶあつく うなる','やわらかい','みじかく はねる','弦を はじく','和の 弦'],
  v:[['bass',0,1,'leg'],['tri',0,.95,'leg'],['sq',12,.75,1],['pizz',12,1,1],['biwa',12,.95,2]],rev:.06,echo:0,amp:1.4,rad:26},
 {name:'メロディ',col:'#ffd166',base:60,vars:['ピコピコ','ギザギザ','ふえ','ピアノ','エレピ','しのぶえ','くちぶえ','ラッパ'],vd:['ゲームの音','するどく 明るい','ふわっと ゆれる','ころんと きれい','とろける 鍵盤','和の 笛','ひゅーっと','パーンと ひびく'],
  v:[['sq25',0,.85,'leg'],['lead',0,1,'leg'],['flute',0,1,'leg'],['piano',0,1,'leg'],['epiano',0,1,'leg'],['fue',12,1,'leg'],['whistle',12,1,'leg'],['brass',0,1,'leg']],rev:.28,echo:.2,amp:1,rad:16},
 {name:'ベル',col:'#5ee6c8',base:72,vars:['ベル','マリンバ','オルゴール','しずく','カリンバ','こと','ハープ'],vd:['キラキラ ひびく','木を たたく音','やさしく のこる','水の つぶ','ぽろんと 指で','和の 弦','ゆめの 弦'],
  v:[['bell',0,1,2],['marimba',-12,1,2],['orgel',0,1,2],['epiano',-12,1,2],['kalimba',-12,1,2],['koto',-12,1,3],['harp',-12,1,3]],rev:.4,echo:.24,amp:.8,rad:12},
 {name:'わおん',col:'#c49bff',base:60,vars:['ふわふわ','オルガン','ストリングス','コーラス','しょう','ピアノ'],vd:['雲みたいに ひろがる','パイプの音','バイオリンの なかま','あーと うたう','和の 笛の和音','ころんと 和音'],
  v:[['pad',0,1,'chord'],['organ',0,1,'chord'],['strings',0,1,'chord'],['choir',0,1,'chord'],['sho',0,1,'chord'],['piano',0,.75,4]],rev:.42,echo:.06,amp:1.2,rad:34}
];


const SCALES={
 penta:{s:[0,2,4,7,9,12,14,16]},doremi:{s:[0,2,4,5,7,9,11,12]},minor:{s:[0,2,3,5,7,8,10,12]},
 wa:{s:[0,2,5,7,9,12,14,17]},miyako:{s:[0,1,5,7,8,12,13,17]}};
const MOODS=[
 {n:'たのしい',sc:'penta',key:0,bpm:116,v:[0,0,0,1,1]},
 {n:'かっこいい',sc:'minor',key:-3,bpm:100,v:[0,0,1,0,0]},
 {n:'しっとり',sc:'doremi',key:2,bpm:84,v:[0,1,2,2,2]},
 {n:'ゲームっぽい',sc:'penta',key:0,bpm:132,v:[1,2,0,1,1]},
 {n:'わのよる',sc:'miyako',key:2,bpm:96,v:[2,4,5,5,4]},
 {n:'ノリノリ',sc:'minor',key:-3,bpm:124,v:[0,0,1,0,0]},
 {n:'うみべ',sc:'penta',key:5,bpm:104,v:[0,0,4,6,2]},
 {n:'まつり',sc:'wa',key:0,bpm:128,v:[2,3,5,5,1]},
 {n:'よぞら',sc:'doremi',key:-2,bpm:92,v:[0,0,3,2,3]}];
const MAX=32;
let S,cur=-1,lastT=0;
function blank(){return{bpm:100,len:16,key:0,scale:'penta',pump:true,mood:-1,tr:INST.map(()=>({vol:.8,mute:false,oct:0,v:0,st:Array(MAX).fill(0)}))}}
const store=Shell.createStore({app:APP.id,defaults:{app:{s:null}}});
function load(){try{const o=store.data.app.s;if(o&&o.tr&&o.tr.length===INST.length&&SCALES[o.scale]){o.tr.forEach((t,i)=>{if(!(t.v<(i?INST[i].v.length:KITS.length)))t.v=0;t.mute=false});if(o.pump===undefined)o.pump=true;return o}}catch(e){}return null}
function save(){store.data.app.s=S;store.save()}
const isOn=(i,s,r)=>S.tr[i].st[s]>>r&1;
/* おまかせ: ふんいきを1つ選んで、5つの楽器のリズムをいっぺんにつくる */
function omakase(){
 let k;do k=R(MOODS.length);while(k===S.mood&&MOODS.length>1);
 const m=MOODS[k];S.mood=k;S.scale=m.sc;S.key=m.key;S.bpm=m.bpm+[-4,0,0,4][R(4)];S.len=16;S.ver=4;
 INST.forEach((_,i)=>{const T=S.tr[i];T.v=m.v[i];T.oct=0;T.mute=false;T.vol=[.95,.9,.78,.72,.55][i];T.st=gen(i)});
 if(P(.25))S.tr[3].st=Array(MAX).fill(0);
 save();return m}
/* ---------- おまかせ ---------- */
function gen(i){const a=Array(16).fill(0),set=(s,r)=>a[s]|=1<<r;
 if(i===0){const KP=[[0,4,8,12],[0,3,6,8,10],[0,2,3,8,10,11],[0,6,8,11,14],[0,3,4,8,11,12,14,15],[0,1,2,8,9,10]][R(6)];KP.forEach(s=>set(s,0));if(P(.5)){set(14,0);set(15,0)}const sn=P(.6)?1:2;[4,12].forEach(s=>set(s,sn));if(P(.5))set(12,P(.5)?1:2);if(P(.5))set([7,9,15][R(3)],1);const hs=P(.55)?2:1;for(let s=0;s<16;s+=hs)if(!(P(.15)&&hs===1))set(s,3);if(P(.6)){set(P(.5)?6:14,4);a[6]&=~8;a[14]&=~8}if(P(.55)){[12,13,14,15].forEach(s=>{if(P(.8)){set(s,5);a[s]&=~8}})}if(P(.35))for(let s=1;s<16;s+=2)if(P(.5))set(s,7);if(P(.25))set(R(16),6)}
 else if(i===1){const SC=SCALES[S.scale].s,ov=r=>{const k=SC.indexOf(SC[r]+12);return k<0?r:k};const TP=[[0,3,4,6,8,11,12,14],[0,2,4,6,8,10,12,14],[0,1,3,4,6,8,9,11,12,14],[0,3,6,8,10,11,14],[0,2,3,5,6,8,10,11,13,14]][R(5)],oc=P(.6);const roots=[0,[3,4,2,0,1][R(5)]];TP.forEach((s,k)=>{let r=roots[s>>3];if(oc&&k%2&&ov(r)!==r)r=ov(r);set(s,r)});if(P(.4))set(15,ov(roots[1])!==roots[1]?ov(roots[1]):roots[1])}
 else if(i===2){let r=R(6)+1;for(let s=0;s<16;s++)if((s%2===0&&P(.55))||P(.12)){r=Math.max(0,Math.min(7,r+[-2,-1,-1,0,1,1,2][R(7)]));set(s,r)}}
 else if(i===3){const ar=[0,2,4,7,4,2],st=P(.5)?2:3;let k=R(3);for(let s=R(2);s<16;s+=st)if(P(.75))set(s,ar[k++%ar.length])}
 else{const ch=[[0,2,4],[1,3,5],[2,4,6],[0,3,5],[3,5,7]];ch[R(5)].forEach(r=>set(0,r));ch[R(5)].forEach(r=>set(8,r))}
 return Array.from({length:MAX},(_,s)=>a[s%16])}

/* ---------- 音のつなぎ ---------- */
let ac=null,bus,bed,hp,master,fxg,revIn,echoIn,dly,noiseB,tg=[],pg=[],padG=[],route=false;
const live=[];
function impulse(sec){const sr=ac.sampleRate,n=sr*sec|0,b=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const k=i/n;lp+=(.9-.72*k)*((Math.random()*2-1)-lp);d[i]=lp*Math.pow(1-k,2.6)*(i<sr*.012?0:1)}}return b}
const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g};
function initAudio(){
 if(!oto)return;
 oto.unlock();
 if(ac)return;
 ac=oto.ctx;if(!ac)return;
 const out=oto.analyser();
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.1;lim.connect(out);
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=8;comp.ratio.value=3.5;comp.attack.value=.006;comp.release.value=.2;comp.connect(lim);
 master=gain(.82,comp);
 hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=20;hp.Q.value=.9;hp.connect(master);
 bus=gain(1,hp);fxg=gain(.9,master);
 const conv=ac.createConvolver();conv.buffer=impulse(2.4);revIn=gain(1);revIn.connect(conv);conv.connect(gain(.34,hp));
 dly=ac.createDelay(2);const fb=gain(.34),lp=ac.createBiquadFilter();lp.frequency.value=2800;
 echoIn=gain(1);echoIn.connect(dly);dly.connect(lp);lp.connect(fb);fb.connect(dly);lp.connect(gain(.32,hp));
 noiseB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const nd=noiseB.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 bed=gain(1,bus);
 /* 楽器ごとの音の通り道。ドラムとベースは ひずませて 太くする */
 const chain=(i,src,dest)=>{if(i<2){const ws=ac.createWaveShaper(),n=1024,cv=new Float32Array(n),k=i?3.2:2.2;for(let j=0;j<n;j++){const v=j/(n-1)*2-1;cv[j]=Math.tanh(k*v)/Math.tanh(k)}ws.curve=cv;ws.oversample='2x';
   const pre=gain(i?.9:.8),post=gain(i?.85:1.05,dest);src.connect(pre);pre.connect(ws);
   if(i){const lp=ac.createBiquadFilter();lp.frequency.value=2200;lp.Q.value=.8;ws.connect(lp);lp.connect(post)}else ws.connect(post)}
  else src.connect(dest);const x=INST[i];if(x.rev)src.connect(gain(x.rev,revIn));if(x.echo)src.connect(gain(x.echo,echoIn))};
 /* おまかせの音(bed を通る)と、パッドの音(大きく、引っこまない) */
 const PADV=[1.35,1.45,1.75,1.8,1.45];
 INST.forEach((x,i)=>{pg[i]=gain(1,bed);tg[i]=gain(.8);chain(i,tg[i],pg[i]);padG[i]=gain(PADV[i]);padG[i]._pad=1;chain(i,padG[i],bus)});
 applyMix();
}
function applyMix(){if(!ac)return;S.tr.forEach((t,i)=>tg[i].gain.setTargetAtTime(t.mute?0:t.vol,ac.currentTime,.02));dly.delayTime.setTargetAtTime(Math.min(1.5,sDur()*3),ac.currentTime,.05)}
/* 道具箱の楽器を、きまった時刻に1音 */
function voice(n,out,t,m,d,vel,extra){
 const ins=Oto.INST[n];if(!ins||!ac)return;
 const now=ac.currentTime;while(live.length&&live[0]<now)live.shift();
 if(live.length>72&&out!==tg[0]&&out!==fxg&&!out._pad)return;
 const e=t+d+1.4;let k=live.length;while(k>0&&live[k-1]>e)k--;live.splice(k,0,e);
 try{ins.play(Object.assign({c:ac,out,t,m,f:Oto.mtof(m),d:Math.max(.03,d),vel:Math.max(0,Math.min(1.45,vel))},extra||{}))}catch(err){}
}
const sDur=()=>60/S.bpm/4;
function nLen(i,s,mode){
 const T=S.tr[i];if(typeof mode==='number')return mode;
 const cap=mode==='chord'?8:4;
 for(let k=1;k<=cap;k++)if(T.st[(s+k)%S.len])return mode==='chord'?Math.max(1,k):Math.max(.55,k-.15);
 return cap}
function play(i,r,t,vm,s){const out=route?padG[i]:tg[i];
 if(!ac)return;t=Math.max(t||0,ac.currentTime+.006);const T=S.tr[i];vm=vm||1;
 if(i===0){const h=KITS[T.v].h[r],x=h[3]||{};voice(h[0],out,t,h[1]+T.oct*3,x.d||.2,h[2]*vm,x);if(r===0){sub(t,vm,T.v===1?.5:1,out);if(S.pump)pump(t)}return}
 const sp=INST[i].v[T.v],m=INST[i].base+sp[1]+T.oct*12+S.key+SCALES[S.scale].s[r];
 const st=s==null?(typeof sp[3]==='number'?sp[3]:sp[3]==='chord'?4:2):nLen(i,s,sp[3]);
 voice(sp[0],out,t,m,st*sDur(),sp[2]*vm);if(i===1)bassSub(t,m,st*sDur(),vm,out)}
/* キックの下に ドスンと ひびく低い音 */
function sub(t,v,a,out){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(48,t+.08);o.frequency.exponentialRampToValueAtTime(40,t+.3);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55*v*a,t+.004);g.gain.setTargetAtTime(0,t+.05,.11);o.connect(g);g.connect(out||tg[0]);o.start(t);o.stop(t+.7)}
/* ベースの1オクターブ下に まるい低音を かさねる */
function bassSub(t,m,d,v,out){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=Oto.mtof(m-12);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2*v,t+.008);g.gain.setTargetAtTime(.14*v,t+.03,.08);g.gain.setTargetAtTime(0,t+Math.max(.05,d),.04);o.connect(g);g.connect(out||tg[1]);o.start(t);o.stop(t+d+.4)}
/* パッドをたたいた瞬間、おまかせの音を少し引っこめて パッドを前に出す */
function duck(t,i){if(!bed)return;const g=bed.gain,d=i===0?.62:.55;g.cancelScheduledValues(t);g.setTargetAtTime(d,t,.008);g.setTargetAtTime(1,t+.07,.22)}
/* キックにあわせて ほかの音が ふわっと引っこむ(ノリ) */
function pump(t){[[1,.55],[2,.8],[3,.85],[4,.3]].forEach(([i,d])=>{const g=pg[i].gain;g.setTargetAtTime(d,t,.005);g.setTargetAtTime(1,t+.035,.085)})}


/* ---------- 時計(ループ・ザブーンのため・パッドのながおし) ---------- */
let playing=false,nextT=0,stepN=0,timer=null,clockNext=0;
const vq=[];
function vis(t,f){let k=vq.length;while(k>0&&vq[k-1].t>t)k--;vq.splice(k,0,{t,f})}
const holds=new Map();let bld=null;
function ensureClock(){if(!timer)timer=setInterval(tick,25)}
function tick(){
 if(!ac)return;const now=ac.currentTime;
 if(playing){while(nextT<now+.12){stepAt(stepN,nextT);nextT+=sDur();stepN=(stepN+1)%S.len}}
 else if(bld||holds.size){if(clockNext<now)clockNext=now+.02;while(clockNext<now+.12){extras(clockNext,-1);clockNext+=sDur()}}
 if(!playing&&!bld&&!holds.size){clearInterval(timer);timer=null}
}
function stepAt(s,t){extras(t,s);sched(s,t);vis(t,()=>{cur=s;lastT=t;onStep(s)})}
function sched(s,t){S.tr.forEach((T,i)=>{const b=T.st[s];if(!b)return;const acc=s%4===0?1:.86+Math.random()*.1;for(let r=0;r<8;r++)if(b>>r&1)play(i,r,t,acc,s)})}
let tickN=0;
function extras(t,s){
 tickN++;
 if(bld){
  const k=Math.min(1,(t-bld.t0)/bld.len),ev=k<.34?4:k<.7?2:1;
  if(bld.n%ev===0){rollHit(t,.35+.75*k);if(k>.82)rollHit(t+sDur()/2,.3+.8*k)}
  bld.n++;
 }
 holds.forEach(h=>{if(t<h.t0+.16)return;if(h.n++%h.p.every===0)padAct(h.p,t,false)});
}
function rollHit(t,v){const kit=KITS[S.tr[0].v],h=kit.h[1],x=h[3]||{};voice(h[0],fxg,t,h[1]+S.tr[0].oct*3,.2,v*.8,x);vis(t,()=>{glow+=.06;ambient(INST[0].col,.7)})}
function start(){initAudio();if(!ac)return;playing=true;stepN=0;nextT=ac.currentTime+.06;cur=-1;ensureClock();tick();setIco()}
function stop(){playing=false;cur=-1;vq.length=0;renderPH();setIco()}
function setIco(){$('playIco').setAttribute('d',playing?'M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z':'M7 4.5v15l12.5-7.5z');$('play').setAttribute('aria-label',playing?'とめる':'さいせい');$('play').classList.toggle('idle',!playing)}
function onStep(s){
 if((s>>4)!==half){half=s>>4;renderEQ()}
 renderPH();
 if(s%4===0){const p=$('play');p.classList.remove('beat');void p.offsetWidth;p.classList.add('beat');glow+=.05}
 const c=s&15;
 S.tr.forEach((T,i)=>{const b=T.st[s];if(!b)return;const x=INST[i];
  for(let r=0;r<8;r++)if(b>>r&1){
   const el=cells[(7-r)*16+c];
   if(i===0&&r===0){glow+=.28;drop(Math.random()*cssW,cssH*(.2+.6*Math.random()),x.rad*1.8,x.amp*1.3,x.col)}
   if(el){const p=center(el);drop(p.x,p.y,x.rad*.8,x.amp*(i===0&&r>2?.4:.75),x.col);if(i>1&&P(.35))spark(p.x,p.y,x.col,2,.6)}
   if(i>1&&P(.5))drop(Math.random()*cssW,Math.random()*cssH,x.rad,x.amp*.6,x.col);
  }});
}
/* ---------- パッド: たたくと 流れているリズムに 音を足す ---------- */
const CHORDS=[[0,2,4],[3,5,7],[1,3,5],[2,4,6],[0,3,5]];
let mel=3,bas=0,chd=0,arp=0;
const PADS=[
 {lab:'ドン',sub:'キック',i:0,every:1,act:t=>{play(0,0,t,1.15);return 0}},
 {lab:'パン',sub:'てびょうし',i:0,every:1,act:t=>{play(0,P(.5)?1:2,t,1)}},
 {lab:'ドコドコ',sub:'タム',i:0,every:4,act:t=>{fill(t);return 5}},
 {lab:'ブンブン',sub:'ベース',i:1,every:1,act:t=>{const SC=SCALES[S.scale].s,root=[0,0,3,4][(bas>>3)%4],k=SC.indexOf(SC[root]+12),w=(bas++%2&&k>=0)?k:root;play(1,w,t,1.1);return w}},
 {lab:'ズーン',sub:'ふかい低音',i:1,col:'#5b7cff',every:4,act:t=>{const r=rootNow();zoom(t,bm(r));return r}},
 {lab:'ブリブリ',sub:'ギザギザ',i:1,col:'#ff6f9f',every:2,act:t=>{const r=rootNow(),SC=SCALES[S.scale].s,w=[r,r,deg(SC[r]+7),r,deg(SC[r]+12),r][rif++%6];voice('lead',padG[1],t,bm(w)-12,sDur()*1.7,1.05);bassSub(t,bm(w),sDur()*1.7,.9,padG[1]);return w}},
 {lab:'グオン',sub:'うねる低音',i:1,col:'#3fd6c4',every:2,act:t=>{const r=rootNow(),SC=SCALES[S.scale].s,w=[r,r,deg(SC[r]+12),deg(SC[r]+7)][ben++%4];wob(t,bm(w),sDur()*1.9);return w}},
 {lab:'ジャーン',sub:'パワーコード',i:4,col:'#c49bff',every:8,act:t=>{const r=rootNow(),m=bm(r)+12,d=sDur()*6;[0,7,12].forEach(k=>voice('brass',padG[4],t,m+k,d,.9));voice('strings',padG[4],t,m-12,d,1);voice('organ',padG[4],t,m+7,d,.5);zoom(t,bm(r),.6);return r}}
];
PADS.forEach((p,k)=>p.k=k);
let rif=0,ben=0;
/* ベースの音の高さ(MIDI)と、半音から いちばん近い音階の段 */
const bm=r=>36+S.key+SCALES[S.scale].s[Math.max(0,Math.min(7,r))];
function deg(semi){const SC=SCALES[S.scale].s;let k=SC.indexOf(semi);if(k>=0)return k;let b=0;SC.forEach((x,i)=>{if(Math.abs(x-semi)<Math.abs(SC[b]-semi))b=i});return b}
/* いま流れている おまかせのベースの音(根っこ)。合わせて鳴らすと 音がぶつからない */
function rootNow(){if(cur<0)return 0;const SC=SCALES[S.scale].s,st=S.tr[1].st;
 for(let k=0;k<16;k++){const s=(cur-k+S.len)%S.len,b=st[s];if(b){for(let r=0;r<8;r++)if(b>>r&1)return deg(SC[r]%12)}}return 0}
/* グオン: のこぎり波2本を、フィルターを開け閉めして うねらせる */
function wob(t,m,d){const f=Oto.mtof(m),lp=ac.createBiquadFilter(),g=ac.createGain();lp.type='lowpass';lp.Q.value=9;
 lp.frequency.setValueAtTime(140,t);lp.frequency.exponentialRampToValueAtTime(1900,t+d*.45);lp.frequency.exponentialRampToValueAtTime(160,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.42,t+.012);g.gain.setTargetAtTime(0,t+d,.05);
 [-7,7].forEach(c=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=c;o.connect(lp);o.start(t);o.stop(t+d+.4)});
 lp.connect(g);g.connect(padG[1]);bassSub(t,m,d,.8,padG[1])}
/* ズーン: 低い音が ぐーっと下がる 太い一発 */
function zoom(t,m,a){a=a||1;const o=ac.createOscillator(),g=ac.createGain(),f=Oto.mtof(m-12);o.frequency.setValueAtTime(f*2.2,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6*a,t+.005);g.gain.setTargetAtTime(.4*a,t+.08,.2);g.gain.setTargetAtTime(0,t+sDur()*3.5,.15);o.connect(g);g.connect(padG[1]);o.start(t);o.stop(t+sDur()*3.5+1);
 voice('bass',padG[1],t,m,sDur()*3,.7*a)}
/* タムを 高いほうから 低いほうへ ドコドコ */
function fill(t){const v=S.tr[0].v,d=sDur()/2,
 seq=v===2?[['taiko',45],['taiko',43],['taiko',40],['taiko',37],['taiko',43],['taiko',37]]:v===1?[['tri',57],['tri',52],['tri',48],['tri',45],['tri',40],['ckick',36]]:[['tom',52],['tom',50],['tom',47],['tom',45],['tom',43],['tom',40]];
 seq.forEach(([n,m],k)=>{voice(n,padG[0],t+k*d,m,v===1?.1:.2,1.05-k*.04);vis(t+k*d,()=>{const el=padEls[2];if(el){const c=center(el);drop(c.x+(k-2.5)*14,c.y-40,26,1.6,INST[0].col)}glow+=.05})});
 sub(t+5*d,.9,1,padG[0])}
/* たたいた時刻: リズムが流れていたら いちばん近い拍に そっとそろえる */
function snapT(){const now=ac.currentTime;if(!playing||cur<0)return now;const d=sDur(),n=lastT+Math.ceil((now-lastT)/d)*d;return n-now<.07?n:now}
function padAct(p,t,first){
 route=true;let r;try{r=p.act(t)}finally{route=false}
 duck(t,p.i);
 vis(t,()=>{padFx(p,first?1:.6,r)});
}
function padFx(p,a,r){
 const el=padEls[p.k];if(!el)return;const c=center(el),x=Object.assign({},INST[p.i],p.col?{col:p.col}:{});
 el.classList.add('hit');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('hit'),110);
 drop(c.x,c.y-30,x.rad*1.4*a,x.amp*1.3*a,x.col);spark(c.x,c.y,x.col,a>.8?8:3,.9);
 drop(Math.random()*cssW,cssH*(.12+.5*Math.random()),x.rad*1.6,x.amp*1.1*a,x.col);
 glow+=p.i===0?.12:.06;
 /* 真ん中のマス目にも 足した音を光らせる */
 const col=cur>=0?cur&15:(idleCol=(idleCol+1)&15),row=r==null?[0,1,3][p.k]:r;
 const ce=cells[(7-Math.max(0,Math.min(7,row)))*16+col];
 if(ce&&ce.animate&&!RM.matches)ce.animate([{background:x.col,boxShadow:`0 0 22px ${x.col}`,opacity:1},{background:'rgba(255,255,255,.035)',boxShadow:'0 0 0 transparent'}],{duration:520,easing:'ease-out'});
}
let idleCol=0;
/* ---------- ザブーン(ためて、はなつ) ---------- */
function hold(p,v,t){try{if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{const x=p.value;p.cancelScheduledValues(t);p.setValueAtTime(x,t)}}catch(e){p.cancelScheduledValues(t);p.setValueAtTime(v,t)}}
function buildStart(){
 initAudio();if(!ac||bld)return;const now=ac.currentTime,len=Math.min(4.5,60/S.bpm*8);
 bld={t0:now,len,n:0};
 hold(hp.frequency,20,now);hp.frequency.exponentialRampToValueAtTime(1300,now+len);
 const src=ac.createBufferSource();src.buffer=noiseB;src.loop=true;
 const bp=ac.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(400,now);bp.frequency.exponentialRampToValueAtTime(7500,now+len);
 const g=ac.createGain();g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.2,now+len);
 src.connect(bp);bp.connect(g);g.connect(fxg);src.start(now);
 const o=ac.createOscillator();o.type='triangle';o.frequency.setValueAtTime(180,now);o.frequency.exponentialRampToValueAtTime(1500,now+len);
 const og=ac.createGain();og.gain.setValueAtTime(.0001,now);og.gain.exponentialRampToValueAtTime(.05,now+len);o.connect(og);og.connect(fxg);o.start(now);
 bld.nodes=[src,o];bld.gains=[g,og];
 if(!playing)clockNext=now+.02;ensureClock();
}
function charge(){return bld&&ac?Math.min(1,(ac.currentTime-bld.t0)/bld.len):0}
function buildEnd(cancel){
 if(!bld)return;const k=charge(),b=bld;bld=null;const now=ac.currentTime;
 let t=now+.03;if(playing&&cur>=0){const d=sDur();t=lastT+Math.ceil((t-lastT)/d)*d}
 hold(hp.frequency,20,now);hp.frequency.setValueAtTime(Math.max(20,hp.frequency.value||20),Math.max(now,t-.005));hp.frequency.exponentialRampToValueAtTime(20,t+.06);
 b.gains.forEach(g=>{hold(g.gain,.0001,now);g.gain.exponentialRampToValueAtTime(.0001,t+.04)});b.nodes.forEach(n=>{try{n.stop(t+.1)}catch(e){}});
 if(cancel)return;
 boom(t,k);vis(t,()=>dropFx(k));
 }
function boom(t,k){
 voice('crash',fxg,t,49,.2,.55+.6*k);voice('kick',fxg,t,36,.2,1.2);
 const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(30,t+.6);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35+.5*k,t+.006);g.gain.setTargetAtTime(0,t+.06,.22);o.connect(g);g.connect(fxg);o.start(t);o.stop(t+1.6);
 if(k>.45){const sc=SCALES[S.scale].s,base=72+S.key;[0,2,4,5,7].forEach((r,j)=>{const m=base+sc[r];voice('bell',fxg,t+.04+j*.045,m,.3,.5+.4*k);if(k>.8)voice('shizuku',revIn,t+.06+j*.05,m+12,.2,.7)})}
 if(k>.8)voice('crash',revIn,t+.01,49,.2,.4);
}


/* ---------- 水面(WebGL の波シミュレーション) ---------- */
const cv=$('fx'),spc=$('sp'),sx=spc.getContext('2d');
let gl=null,prog,tex,SW=0,SH=0,ha,hb,dr,dg,db,px,cssW=1,cssH=1,dpr=1,glow=0,uLoc={},rip=[];
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision mediump float;uniform sampler2D t;uniform vec2 px;uniform float tm,gw;varying vec2 v;
float H(vec2 q){return (texture2D(t,q).a-.5)*6.4;}
void main(){
 float hl=H(v-vec2(px.x,0.)),hr=H(v+vec2(px.x,0.)),hu=H(v-vec2(0.,px.y)),hd=H(v+vec2(0.,px.y)),h=H(v);
 vec3 n=normalize(vec3((hl-hr)*.55,(hu-hd)*.55,1.));
 vec2 q=v+n.xy*.035;
 vec3 c1=vec3(.055,.31,.36),c2=vec3(.03,.19,.24),c3=vec3(.014,.085,.115);
 vec3 col=q.y<.42?mix(c1,c2,q.y/.42):mix(c2,c3,(q.y-.42)/.58);
 vec2 mo=q-vec2(.8,.03);col+=vec3(.5,.85,.9)*.22*exp(-dot(mo,mo)*22.);
 float sx=abs(q.x-.8+sin(q.y*38.+tm*1.3)*.006);col+=vec3(.6,.92,.95)*exp(-sx*sx*260.)*smoothstep(.95,.05,q.y)*.13;
 vec3 dye=texture2D(t,q).rgb;col+=dye*.62;
 vec3 L=normalize(vec3(.35,-.55,.76));float sp=pow(max(reflect(-L,n).z,0.),70.);
 col+=vec3(.85,1.,1.)*sp*.9;
 float cu=hl+hr+hu+hd-4.*h;col+=vec3(.45,.95,1.)*max(-cu,0.)*.5+dye*max(cu,0.)*.25;
 col+=vec3(.05,.15,.16)*gw;
 vec2 e=v-.5;col*=1.-dot(e,e)*.55;
 gl_FragColor=vec4(col,1.);}`;
function glInit(){
 try{gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,powerPreference:'high-performance'})}catch(e){gl=null}
 if(!gl)return;
 const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
 try{prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('link')}catch(e){gl=null;return}
 gl.useProgram(prog);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR));
 [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE));
 ['px','tm','gw','t'].forEach(k=>uLoc[k]=gl.getUniformLocation(prog,k));gl.uniform1i(uLoc.t,0);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});
}
function rs(){
 cssW=innerWidth;cssH=document.body.clientHeight||innerHeight;dpr=Math.min(gl?1.5:2,devicePixelRatio||1);
 cv.width=cssW*dpr|0;cv.height=cssH*dpr|0;
 const sd=Math.min(2,devicePixelRatio||1);spc.width=cssW*sd|0;spc.height=cssH*sd|0;spc._s=sd;
 SW=Math.max(40,Math.min(96,Math.round(cssW/6)));SH=Math.max(60,Math.min(190,Math.round(cssH/6)));
 const n=SW*SH;ha=new Float32Array(n);hb=new Float32Array(n);dr=new Float32Array(n);dg=new Float32Array(n);db=new Float32Array(n);px=new Uint8Array(n*4);
 if(gl){gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(uLoc.px,1/SW,1/SH)}
}
const hex=c=>[parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255];
const COLS={};const rgb=c=>COLS[c]||(COLS[c]=hex(c));
/* x,y は画面の位置、rad は半径(px)、amp は強さ */
function drop(x,y,rad,amp,col){
 if(!gl){rip.push({x,y,col,max:rad*4.5,t:0});if(rip.length>70)rip.shift();return}
 const cx=x/cssW*SW,cy=y/cssH*SH,rr=Math.max(1.3,rad/cssW*SW),c=col?rgb(col):null;
 for(let j=Math.max(1,cy-rr|0);j<=Math.min(SH-2,cy+rr+1|0);j++)for(let i=Math.max(1,cx-rr|0);i<=Math.min(SW-2,cx+rr+1|0);i++){
  const d=Math.hypot(i-cx,j-cy);if(d>=rr)continue;const f=.5+.5*Math.cos(Math.PI*d/rr),k=j*SW+i;
  ha[k]+=amp*f;if(c){const m=f*.85;dr[k]=Math.min(1.2,dr[k]+c[0]*m);dg[k]=Math.min(1.2,dg[k]+c[1]*m);db[k]=Math.min(1.2,db[k]+c[2]*m)}}
}
function ambient(col,a){drop(Math.random()*cssW,Math.random()*cssH,10+Math.random()*10,(a||.5)*.8,col)}
function simStep(){
 const W=SW;for(let j=1;j<SH-1;j++){let k=j*W+1;for(let i=1;i<W-1;i++,k++){hb[k]=((ha[k-1]+ha[k+1]+ha[k-W]+ha[k+W])*.5-hb[k])*.988}}
 const t=ha;ha=hb;hb=t;
}
function waterDraw(now){
 if(!gl)return;
 simStep();simStep();
 const n=SW*SH;for(let k=0;k<n;k++){dr[k]*=.968;dg[k]*=.968;db[k]*=.968;const o=k*4,h=ha[k]*20+128;
  px[o]=dr[k]*210;px[o+1]=dg[k]*210;px[o+2]=db[k]*210;px[o+3]=h<0?0:h>255?255:h}
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SW,SH,0,gl.RGBA,gl.UNSIGNED_BYTE,px);
 gl.uniform1f(uLoc.tm,now/1000);gl.uniform1f(uLoc.gw,Math.min(1.6,glow));
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}
function ripDraw(dt){ /* WebGL がない時の 波紋 */
 const cx=cv.getContext('2d');if(!cx)return;cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,cssW,cssH);
 for(let k=rip.length-1;k>=0;k--){const p=rip[k];p.t+=dt;const life=p.t/1.6;if(life>=1){rip.splice(k,1);continue}
  const Rr=p.max*(1-Math.pow(1-life,2.2));cx.globalAlpha=(1-life)*.55;cx.strokeStyle=p.col||'#8ff5e6';
  for(let j=0;j<3;j++){const rr=Rr-j*14;if(rr<=0)continue;cx.lineWidth=2.2-j*.6;cx.beginPath();cx.arc(p.x,p.y,rr,0,7);cx.stroke()}}
 cx.globalAlpha=1}

/* ---------- きらきら ---------- */
const sps=[];const RM=matchMedia('(prefers-reduced-motion: reduce)');
function spark(x,y,col,n,pw){if(RM.matches)return;for(let k=0;k<n;k++){const a=Math.random()*Math.PI*2,v=(40+Math.random()*160)*(pw||1);sps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40*(pw||1),l:1,d:.45+Math.random()*.6,c:col,s:1.2+Math.random()*2.4})}if(sps.length>320)sps.splice(0,sps.length-320)}
function sparkDraw(dt){
 const s=spc._s||1;sx.setTransform(s,0,0,s,0,0);sx.clearRect(0,0,cssW,cssH);if(!sps.length)return;
 sx.globalCompositeOperation='lighter';
 for(let k=sps.length-1;k>=0;k--){const p=sps[k];p.l-=dt/p.d;if(p.l<=0){sps.splice(k,1);continue}
  p.vx*=.94;p.vy=p.vy*.94+60*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  sx.globalAlpha=p.l*.35;sx.fillStyle=p.c;sx.beginPath();sx.arc(p.x,p.y,p.s*3,0,7);sx.fill();
  sx.globalAlpha=p.l;sx.fillStyle='#f4fffd';sx.beginPath();sx.arc(p.x,p.y,p.s*.8,0,7);sx.fill()}
 sx.globalAlpha=1;sx.globalCompositeOperation='source-over'}
function center(el){const b=el.getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2}}
function pop(el,big){if(!el||RM.matches||!el.animate)return;el.animate([{transform:`scale(${big?1.3:1.17})`,filter:'brightness(1.9)'},{transform:'scale(1)',filter:'brightness(1)'}],{duration:big?380:260,easing:'cubic-bezier(.2,.9,.3,1)'})}
function dropFx(k){
 glow+=.6+1.2*k;
 const n=6+(k*10|0);for(let j=0;j<n;j++)drop(cssW*(j+.5)/n,cssH*(.62+.3*Math.random()),22+30*k,1.2+2.2*k,INST[j%5].col);
 drop(cssW/2,cssH*.55,60+90*k,2+3*k,'#8ff5e6');
 
 for(let j=0;j<(k*5|0);j++)spark(Math.random()*cssW,cssH*(.3+.5*Math.random()),INST[R(5)].col,8,1);
 if(RM.matches)return;
 $('flash').animate([{opacity:.25+.55*k},{opacity:0}],{duration:450+500*k,easing:'ease-out'});
 const m=3+8*k;$('app').animate([{transform:`translate(0,${m}px)`},{transform:`translate(${-m*.6}px,${-m*.5}px)`},{transform:`translate(${m*.4}px,${m*.3}px)`},{transform:'translate(0,0)'}],{duration:340,easing:'ease-out'});
}


/* ---------- まいフレーム ---------- */
let lastF=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-lastF)/1000);lastF=now;
 if(ac){const t=ac.currentTime;while(vq.length&&vq[0].t<=t)vq.shift().f()}
 if(!bld&&P(playing?.03:.015))ambient(P(.5)?'#8ff5e6':INST[R(5)].col,.5);
 const k=charge();
 if(bld){if(P(.15+.6*k))ambient(INST[R(5)].col,.4+k);glow=Math.max(glow,k*.8)}
 
 glow*=Math.pow(.06,dt);
 if(gl)waterDraw(now);else ripDraw(dt);
 sparkDraw(dt);
 requestAnimationFrame(frame)}

/* ---------- 画面 ---------- */
let cells=[],padEls=[],half=0;
const PRI=[0,1,4,3,2];
function renderEQ(){
 let h='';for(let d=0;d<8;d++){const r=7-d;for(let c=0;c<16;c++){const s=half*16+c;let col=null;
  for(const i of PRI)if(S.tr[i].st[s]>>r&1)col=INST[i].col;
  h+=`<div class="c${col?' on':''}${c%4===0?' beat':''}"${col?` style="--c:${col}"`:''}></div>`}}
 $('eq').innerHTML=h;cells=[...$('eq').children];renderPH()}
function renderPH(){const c=cur&15,on=cur>=0&&(cur>>4)===half;cells.forEach((el,k)=>el.classList.toggle('ph',on&&k%16===c))}
function renderPads(){$('pads').innerHTML=PADS.map(p=>`<button class="pad" data-k="${p.k}" style="--c:${p.col||INST[p.i].col}" aria-label="${p.lab} ${p.sub}">${p.lab}<small>${p.sub}</small></button>`).join('');padEls=[...$('pads').children]}
function renderMood(){const m=MOODS[S.mood];$('mood').textContent=m?`いまは「${m.n}」 テンポ ${S.bpm}`:'おまかせの音に パッドで音を足そう'}
function toast(m,ms){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),ms||1600)}

/* ---------- 操作 ---------- */
document.addEventListener('pointerdown',()=>initAudio(),{capture:true});
$('play').onclick=()=>{playing?stop():start();fx(playing?'decide':'menuclose',{vol:.4})};
$('omakase').onclick=()=>{
 initAudio();const m=omakase();half=0;applyMix();renderEQ();renderMood();mel=3;bas=0;chd=0;arp=0;
 fx('magic',{vol:.6});toast(`「${m.n}」に したよ`);
 for(let j=0;j<8;j++)drop(cssW*(j+.5)/8,cssH*(.3+.4*Math.random()),40,2,INST[j%5].col);
 glow+=.9;const b=center($('omakase'));spark(b.x,b.y,'#8ff5e6',24,1.2);
 if(!RM.matches)$('mood').animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:300});
 if(playing){stepN=0;nextT=Math.max(nextT,ac.currentTime+.05)}else start();
};
function padDown(k,id){
 initAudio();if(!ac)return;const p=PADS[k];
 const t=snapT();padAct(p,t,true);
 holds.set(id,{p,t0:ac.currentTime,n:1});if(!playing&&!bld)clockNext=ac.currentTime+sDur();ensureClock();
}
$('pads').addEventListener('pointerdown',e=>{const el=e.target.closest('.pad');if(!el)return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}padDown(+el.dataset.k,e.pointerId)});
const padUp=e=>holds.delete(e.pointerId);
['pointerup','pointercancel','lostpointercapture'].forEach(n=>$('pads').addEventListener(n,padUp));
$('pads').addEventListener('contextmenu',e=>e.preventDefault());



const KEYS='12345678';
document.addEventListener('keydown',e=>{if(e.repeat)return;
 if(e.code==='Space'){e.preventDefault();initAudio();playing?stop():start()}
 else{const k=KEYS.indexOf(e.key);if(k>=0)padDown(k,'key'+k)}});
document.addEventListener('keyup',e=>{const k=KEYS.indexOf(e.key);if(k>=0)holds.delete('key'+k)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing)stop();if(bld)buildEnd(true);holds.clear()}});

glInit();addEventListener('resize',rs);rs();
S=load();if(!S||S.ver!==4){S=S||blank();omakase()}if(S.mood==null)S.mood=-1;
renderEQ();renderPads();renderMood();setIco();
requestAnimationFrame(frame);
// テスト (ui-check.js) がのぞく入口
window.__app={store,state:()=>S,isPlaying:()=>playing,gl:()=>!!gl,oto:()=>!!oto};
if(!oto)toast('音のエンジンを よみこめませんでした',4000);
else setTimeout(()=>toast('▶で はじめよう。ドンを ながおしで ドコドコ',3200),600);
}
