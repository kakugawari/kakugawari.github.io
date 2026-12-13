(function(){
'use strict';
const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// 記録は殻の置き場へ。設定は kakugawari:sora、雲の絵 (大きい) は kakugawari:sora_kumo に分けてしまう
const store=Shell.createStore({app:APP.id});
const cloudStore=Shell.createStore({app:APP.id+'_kumo',delay:0});

/* ---------------- 空のエンジン ---------------- */
let sky;
try{
  sky=Sora.create($('sky'),{
    onRestored(){ restoreClouds(); }
  });
}catch(e){ $('nogl').style.display='flex'; console.warn(e); return; }

/* ---------------- 音 ---------------- */
let oto=null;
try{ oto=Oto.create({persist:'sora-sketch-oto'}); }catch(e){ oto=null; }
const SONG={title:'そらのうた',tempo:62,tracks:[
  {name:'パッド',inst:'pad',vol:0.34,rev:0.55,mml:'o4 L (ceg)1|(cea)1|(cfa)1|(dgb)1|(ceg)1|(cea)1|(cfa)1|(dgb)1|'},
  {name:'ハープ',inst:'harp',vol:0.26,rev:0.5,pan:0.2,mml:'o4 l8 L cg>ce<gr4.|ae>ce<ar4.|fa>cf<ar4.|gb>dg<br4.|cg>ce<gr4.|ae>ce<ar4.|fa>cf<ar4.|gb>dg<br4.|'},
  {name:'ベル',inst:'bell',vol:0.16,rev:0.7,pan:-0.25,mml:'o6 L r1|r1|r1|r1|r2e4d4|c1|r2g4e4|d1|'}
]};
const INST={cumulus:['harp',55],nyudo:['strings',48],une:['marimba',60],haze:['pad',55],scale:['bell',79],cirrus:['orgel',72],hikou:['flute',67]};
let soundOn=oto?!oto.mute():false, music=false, windNode=null;
function startSound(){
  if(!oto||!soundOn)return;
  try{ if(!music){ oto.play(SONG,{fadeIn:3}); music=true; } }catch(e){}
  try{
    const c=oto.ctx; if(!c||windNode)return;
    const len=c.sampleRate*3, b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0);
    let last=0; for(let i=0;i<len;i++){ last=(last+0.02*(Math.random()*2-1))/1.02; d[i]=last*3.5; }
    const src=c.createBufferSource(); src.buffer=b; src.loop=true;
    const f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=700;
    const g=c.createGain(); g.gain.value=0;
    src.connect(f); f.connect(g); g.connect(c.destination); src.start();
    windNode={g,f,c};
  }catch(e){}
}
function setSound(on){
  soundOn=on; $('soundVal').textContent=on?'あり':'なし';
  if(!oto)return;
  oto.mute(!on);
  if(on){ oto.unlock(); startSound(); }
}
let lastNote=0, noteDist=0;
function cloudNote(type,y){
  if(!oto||!soundOn||!INST[type])return;
  const now=performance.now(); if(now-lastNote<170)return; lastNote=now; noteDist=0;
  const [inst,root]=INST[type], sc=Oto.scaleNotes('penta',root,12);
  const n=sc[clamp(Math.floor(y*12),0,11)];
  try{ oto.note(inst,n,{len:type==='haze'||type==='nyudo'?1.6:0.9,vel:0.38}); }catch(e){}
}
function chime(){ if(oto&&soundOn) try{ oto.sfx('chirin',{vol:0.35}); }catch(e){} }

/* ---------------- 道具 ---------------- */
const ICONS=['sky','undo','ray','sun','erase','cirrus','scale','haze','hikou','cumulus','nyudo','une','kenun'];
const GROUPS=[['高い空',[['cirrus','筋雲'],['scale','鱗雲'],['haze','霞雲'],['hikou','飛行機雲']]],
              ['低い空',[['cumulus','綿雲'],['nyudo','入道雲'],['une','畝雲']]]];
function icon(el){ el.style.backgroundPosition=(ICONS.indexOf(el.dataset.ic)/(ICONS.length-1)*100)+'% 0'; }
const cl=$('clouds');
GROUPS.forEach((g,gi)=>{
  if(gi){ const s=document.createElement('div'); s.className='vsep'; cl.appendChild(s); }
  const w=document.createElement('div'); w.className='grp'; w.innerHTML='<small>'+g[0]+'</small><div></div>';
  g[1].forEach(([k,label])=>{
    const b=document.createElement('button'); b.className='chip'; b.dataset.k=k; b.setAttribute('aria-label',label);
    b.innerHTML='<i class="ic" data-ic="'+(k==='une'?'cumulus':k)+'"></i><span>'+label+'</span>';
    if(k==='une'){ b.querySelector('.ic').dataset.ic='une'; }
    b.onclick=()=>{ setBrush(k); };
    w.lastChild.appendChild(b);
  });
  cl.appendChild(w);
});
document.querySelectorAll('.ic').forEach(icon);

let brush='cumulus', mode='draw'; // draw | erase | sun
function setBrush(k){
  brush=k; mode='draw';
  document.querySelectorAll('.chip').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
  $('tErase').classList.remove('on'); $('tSun').classList.remove('on');
  closePops(); save();
}
function setMode(m){
  mode=(mode===m)?'draw':m;
  $('tErase').classList.toggle('on',mode==='erase'); $('tSun').classList.toggle('on',mode==='sun');
  document.querySelectorAll('.chip').forEach(b=>b.classList.toggle('on',mode==='draw'&&b.dataset.k===brush));
  closePops();
}
$('tErase').onclick=()=>setMode('erase');
$('tSun').onclick=()=>{ setMode('sun'); if(mode==='sun') toast(sky.state.night>0.5?'なぞると、月が動きます':'なぞると、太陽が動きます'); };
$('tUndo').onclick=()=>{ if(sky.undo()){ updateUndo(); queueSave(); } };
function updateUndo(){ $('tUndo').disabled=!sky.canUndo(); }

/* ---------------- ふきだし・板・メニュー ---------------- */
function closePops(except){
  if(except!=='sheet') $('skySheet').classList.remove('open');
  if(except!=='light') $('lightPop').classList.remove('open');
  if(except!=='menu') $('menu').classList.remove('open');
  $('tSky').classList.toggle('on',except==='sheet'); $('tLight').classList.toggle('on',except==='light');
  $('scrim').classList.toggle('on',!!except);
}
$('tSky').onclick=()=>{ const o=!$('skySheet').classList.contains('open'); closePops(o?'sheet':null); if(o)$('skySheet').classList.add('open'); };
$('tLight').onclick=()=>{ const o=!$('lightPop').classList.contains('open'); closePops(o?'light':null); if(o)$('lightPop').classList.add('open'); };
$('logo').onclick=()=>{ const o=!$('menu').classList.contains('open'); closePops(o?'menu':null); if(o)$('menu').classList.add('open'); };
$('scrim').addEventListener('pointerdown',e=>{ e.preventDefault(); closePops(); });
document.querySelectorAll('.veil').forEach(v=>v.addEventListener('click',e=>{
  if(v.id==='saveVeil'||e.target===v||e.target.hasAttribute('data-close')) v.classList.remove('on');
}));
$('mSound').onclick=()=>{ setSound(!soundOn); save(); };
$('mSave').onclick=()=>{ closePops(); const url=sky.snapshot(); $('shot').src=url; $('saveVeil').classList.add('on'); chime(); };
$('mHow').onclick=()=>{ closePops(); $('howVeil').classList.add('on'); };
$('mReset').onclick=()=>{ closePops(); $('resetVeil').classList.add('on'); };
$('doReset').onclick=()=>{ sky.clear(true); updateUndo(); queueSave(); $('resetVeil').classList.remove('on'); };

let toastT=0;
function toast(s){ const t=$('toast'); t.textContent=s; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2200); }

/* ---------------- 空の設定 ---------------- */
const PRESETS=[['朝焼け',0.04],['朝',0.12],['昼',0.46],['夕方',0.82],['夕焼け',0.875],['黄昏',0.905],['月夜',1]];
const css=c=>'rgb('+c.map(x=>Math.round(clamp(x,0,1)*255)).join(',')+')';
const pz=$('presets');
PRESETS.forEach(([name,t])=>{
  const s=Sora.timeToSky(t), p=Sora.palette(s.sunE,s.morning,s.night,0);
  const b=document.createElement('button'); b.className='pz'; b.dataset.t=t;
  b.innerHTML='<i style="background:radial-gradient(circle at 70% 78%,'+css(p.glow)+' 0,transparent 42%),linear-gradient(to bottom,'+css(p.zen)+','+css(p.mid)+' 55%,'+css(p.hor)+')"></i>'+name;
  b.onclick=()=>{ setFlow(false); setTime(t); chime(); };
  pz.appendChild(b);
});
let timeT=0.875;
function setTime(t,quiet){
  timeT=t; sky.setTime(t); $('time').value=Math.round(t*1000); markPreset(); updateSunLabel(); if(!quiet)queueSave();
}
function markPreset(){ document.querySelectorAll('.pz').forEach(b=>b.classList.toggle('on',Math.abs(+b.dataset.t-timeT)<0.006)); }
function updateSunLabel(){ const n=sky.state.night>0.5; $('sunLabel').textContent=n?'月':'太陽'; $('sunSizeLabel').textContent=n?'月の大きさ':'太陽の大きさ'; }
$('time').oninput=e=>{ setFlow(false); setTime(e.target.value/1000); };
let flowing=false;
function setFlow(on){ flowing=on; $('flow').classList.toggle('on',on); $('flow').textContent=on?'止める':'時を流す'; }
$('flow').onclick=()=>setFlow(!flowing);
const OVER=[0,0.38,0.78];
function seg(id,fn){ const el=$(id); el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); fn(+b.dataset.v); queueSave(); }); }
function segSet(id,v){ $(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',+x.dataset.v===v)); }
let weather=0, scene=0;
seg('weather',v=>{ weather=v; sky.set({over:OVER[v]}); });
seg('scene',v=>{ scene=v; sky.set({scene:v}); });
const sliders={
  wind:v=>sky.set({wind:v/100}), opa:v=>sky.set({opacity:v/100}),
  rays:v=>sky.set({rays:v/100}), sunSize:v=>sky.set({sunSize:v/100}), expo:v=>sky.set({exposure:v/100})
};
Object.keys(sliders).forEach(k=>{ $(k).addEventListener('input',e=>{ sliders[k](+e.target.value); queueSave(); }); });

/* ---------------- 描く ---------------- */
const cv=$('sky');
const BASE=44; // 大きさ100のときの筆の半径 (画面の点)
let ptr=null;
function radiusFor(k){ return sky.radius(BASE*(+$('size').value/100))*(Sora.BRUSH[k]||Sora.BRUSH.cumulus).r; }
function nearSun(x,y){
  const s=sky.sunScreen(), r=cv.getBoundingClientRect();
  const sx=s.x*r.width, sy=(1-s.y)*r.height;
  return Math.hypot(x-sx,y-sy)<Math.max(46,sky.state.sunSize*40);
}
function moveSunTo(x,y){
  const r=cv.getBoundingClientRect();
  sky.moveSun(x/r.width,1-y/r.height);
  timeT=sky.time(); $('time').value=Math.round(timeT*1000); markPreset();
}
cv.addEventListener('pointerdown',e=>{
  if(document.body.classList.contains('watch')){ endWatch(); return; }
  if(ptr||e.button>0)return;
  e.preventDefault(); closePops();
  try{ cv.setPointerCapture(e.pointerId); }catch(_){}
  hideHint();
  const x=e.clientX, y=e.clientY;
  if(mode==='sun'||nearSun(x,y)){
    ptr={id:e.pointerId,sun:true}; setFlow(false); moveSunTo(x,y); chime(); return;
  }
  const k=mode==='erase'?'erase':brush;
  const w=sky.toWorld(x,y);
  sky.beginStroke();
  ptr={id:e.pointerId,k,wx:w.x,wy:w.y,px:x,py:y,carry:0,moved:0,still:performance.now(),grow:0,lastGrow:0,ang:0};
  sky.stamp(k,w.x,w.y,radiusFor(k),undefined,0);
  cloudNote(k,w.y);
  updateUndo();
});
cv.addEventListener('pointermove',e=>{
  if(!ptr||e.pointerId!==ptr.id)return;
  e.preventDefault();
  const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  (evs.length?evs:[e]).forEach(ev=>stepTo(ev.clientX,ev.clientY));
});
function stepTo(x,y){
  if(ptr.sun){ moveSunTo(x,y); return; }
  const w=sky.toWorld(x,y);
  let dx=w.x-ptr.wx; if(dx>0.5)dx-=1; if(dx<-0.5)dx+=1;
  const tx=ptr.wx+dx, ty=w.y;
  const k=ptr.k, B=Sora.BRUSH[k], r=radiusFor(k);
  const a=Sora.along(ptr.wx,ptr.wy,tx,ty,Math.max(0.0015,r*B.sp),ptr.carry);
  const d=Math.hypot(dx,ty-ptr.wy);
  if(d>0.0005){ ptr.ang=a.ang; }
  a.pts.forEach(q=>sky.stamp(k,q[0],q[1],r,undefined,ptr.ang));
  ptr.carry=a.carry; ptr.wx=(tx%1+1)%1; ptr.wy=ty;
  if(Math.hypot(x-ptr.px,y-ptr.py)>3){ ptr.moved+=Math.hypot(x-ptr.px,y-ptr.py); ptr.px=x; ptr.py=y; ptr.still=performance.now(); ptr.grow=0; }
  noteDist+=d; if(noteDist>0.06) cloudNote(k,ty);
}
function endPtr(e){
  if(!ptr||e.pointerId!==ptr.id)return;
  const p=ptr; ptr=null;
  if(p.sun){ queueSave(); return; }
  if(p.moved<6&&p.k!=='erase'&&p.k!=='hikou'){
    // ぽんと置いたときは、ひとかたまりの雲にする
    const r=radiusFor(p.k);
    for(let i=0;i<4;i++){ const a=Math.random()*6.283, d=r*(0.25+Math.random()*0.35);
      sky.stamp(p.k,p.wx+Math.cos(a)*d,p.wy+Math.sin(a)*d*0.6+(p.k==='nyudo'?r*0.3:0),r*0.8,undefined,0); }
  }
  updateUndo(); queueSave();
}
cv.addEventListener('pointerup',endPtr); cv.addEventListener('pointercancel',endPtr);
// 指を止めると雲がふくらむ
function growTick(now){
  if(!ptr||ptr.sun)return;
  if(now-ptr.still<150||now-ptr.lastGrow<55||ptr.grow>46)return;
  const k=ptr.k; if(k==='hikou'||k==='cirrus')return;
  ptr.lastGrow=now; ptr.grow++;
  const r=radiusFor(k), g=ptr.grow;
  const a=Math.random()*6.283, d=r*Math.min(1,0.2+g*0.03)*Math.random();
  let y=ptr.wy+Math.sin(a)*d*0.55;
  if(k==='nyudo'){ y=ptr.wy+r*Math.min(2.6,g*0.06)*Math.random()+Math.sin(a)*r*0.2; }
  sky.stamp(k,ptr.wx+Math.cos(a)*d,y,r*(0.75+Math.random()*0.35),(Sora.BRUSH[k].k)*0.8,ptr.ang);
  if(g%6===0) cloudNote(k,y);
}

/* ---------------- おまかせ・眺める ---------------- */
$('omakase').onclick=()=>{
  closePops(); sky.randomize((Math.random()*1e9)|0); updateUndo(); queueSave(); hideHint(); chime();
};
let watchSaved=null;
$('watch').onclick=()=>{
  closePops(); hideHint();
  watchSaved={wind:+$('wind').value,flow:flowing};
  if(+$('wind').value<30){ sky.set({wind:0.3}); }
  setFlow(true); document.body.classList.add('watch');
};
function endWatch(){
  document.body.classList.remove('watch');
  if(watchSaved){ sky.set({wind:watchSaved.wind/100}); setFlow(watchSaved.flow); watchSaved=null; }
}

/* ---------------- ひとこと ---------------- */
let hinted=false;
function hideHint(){ if(hinted)return; hinted=true; $('hint').style.opacity=0; store.data.app.hinted=true; store.save(); }
if(store.data.app.hinted){ hinted=true; $('hint').style.opacity=0; }

/* ---------------- 残す ---------------- */
let saveT=0, densT=0, densDirty=false;
function settings(){
  return {v:1,brush,size:+$('size').value,weather,scene,time:timeT,flow:false,
    wind:+$('wind').value,opa:+$('opa').value,rays:+$('rays').value,sunSize:+$('sunSize').value,expo:+$('expo').value,
    sun:sky.state,sound:soundOn};
}
function save(){ store.data.app.s=settings(); store.save(); }
function queueSave(){
  save();
  densDirty=true; clearTimeout(densT); densT=setTimeout(saveClouds,1600);
}
function saveClouds(){
  if(ptr){ densT=setTimeout(saveClouds,1200); return; }
  if(!densDirty)return; densDirty=false;
  try{
    const d=sky.exportDensity();
    if(d) cloudStore.data.app.d=d; else delete cloudStore.data.app.d;
    if(!cloudStore.flush()) delete cloudStore.data.app.d;
  }catch(e){ /* いっぱいのときは雲だけ残さない */ }
}
function restoreClouds(){
  try{ const d=cloudStore.data.app.d||null; return d?sky.importDensity(d):Promise.resolve(false); }
  catch(e){ return Promise.resolve(false); }
}
function load(){
  const s=store.data.app.s||null;
  if(!s) return false;
  $('size').value=s.size||100; brush=s.brush||'cumulus';
  ['wind','opa','rays','sunSize','expo'].forEach(k=>{ if(s[k]!==undefined){ $(k).value=s[k]; sliders[k](+s[k]); } });
  weather=s.weather||0; scene=s.scene||0; sky.set({over:OVER[weather],scene});
  setTime(s.time!==undefined?s.time:0.875,true);
  if(s.sun) sky.set({sunX:s.sun.sunX,sunE:s.sun.sunE,morning:s.sun.morning,night:s.sun.night,moonX:s.sun.moonX,moonY:s.sun.moonY});
  if(s.sound===false) setSound(false);
  return true;
}
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ save(); if(densDirty){ clearTimeout(densT); saveClouds(); } } });

/* ---------------- はじめ ---------------- */
const had=load();
segSet('weather',weather); segSet('scene',scene); setBrush(brush); updateSunLabel(); markPreset();
$('soundVal').textContent=soundOn?'あり':'なし';
restoreClouds().then(ok=>{ if(!ok&&!had){ sky.setTime(0.875); timeT=0.875; $('time').value=875; markPreset(); sky.randomize(20261214,{undo:false}); } updateUndo(); });
$('go').onclick=()=>{
  document.body.classList.remove('titled'); $('title').classList.add('gone');
  if(oto){ oto.unlock(); startSound(); }
  setTimeout(()=>{ $('title').style.display='none'; },1100);
};

/* ---------------- まわす ---------------- */
let prev=0;
// 見えないはずの根っこの背景にも、地平線の色を敷いておく (iPhone のホーム画面から開いたとき、下まで描けなかった所が紺のベタにならないように)
let bgT=0;
function paintRoot(){
  const st=sky.state, h=Sora.palette(st.sunE,st.morning,st.night,st.over).hor;
  const c='rgb('+h.map(v=>Math.round(Math.max(0,Math.min(1,v))*255)).join(',')+')';
  if(document.documentElement.style.backgroundColor!==c) document.documentElement.style.backgroundColor=c;
}
function loop(now){
  const dt=prev?Math.min(0.1,(now-prev)/1000):0.016; prev=now;
  if(flowing){
    let t=timeT+dt/90; if(t>1.06)t=0;
    timeT=t; sky.setTime(Math.min(t,1)); $('time').value=Math.round(Math.min(t,1)*1000);
    if(Math.random()<0.05){ markPreset(); updateSunLabel(); }
  }
  growTick(now);
  if(now-bgT>600){ bgT=now; paintRoot(); }
  if(windNode&&soundOn){
    const w=+$('wind').value/100, wob=0.5+0.5*Math.sin(now/2300)*Math.sin(now/3700);
    windNode.g.gain.setTargetAtTime((0.008+w*0.05)*(0.6+0.4*wob)*(document.hidden?0:1),windNode.c.currentTime,0.3);
    windNode.f.frequency.setTargetAtTime(380+w*700+wob*200,windNode.c.currentTime,0.3);
  }else if(windNode){ windNode.g.gain.setTargetAtTime(0,windNode.c.currentTime,0.2); }
  try{ sky.frame(now); }catch(e){ console.error(e); }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.addEventListener('resize',()=>sky.resize());
$('build').textContent='版 '+((window.PWA&&PWA.build)||APP.build);
// テスト (ui-check.js) から中身をのぞく入口
window.__app={get sky(){return sky;},store,cloudStore,get brush(){return brush;},setBrush,save,saveClouds};
})();
