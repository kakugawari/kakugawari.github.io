{
const Q=Core.Q;

// 保存 (アプリ置き場の殻。kakugawari:marubatsu の data.app に best・plays・seen・sound)
// アーティファクトのときの localStorage (marubatsuIQ-v1) は住所が違うので引き継げない
const store=Shell.createStore({app:APP.id,defaults:{app:{best:0,plays:0,seen:[],sound:true}}});
const S=store.data.app;
const save=()=>store.save();

// 音
let ac=null;
const au=()=>{if(!S.sound)return null;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){ac=null}return ac};
function tone(f,t0,dur,type='sine',vol=.18){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;const t=a.currentTime+t0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
const sOK=()=>{tone(880,0,.18,'triangle');tone(1318,.1,.35,'triangle')};
const sNG=()=>{tone(220,0,.25,'square',.08);tone(185,.15,.35,'square',.08)};
const sTick=()=>tone(1500,0,.05,'square',.05);
const sTap=()=>tone(660,0,.06,'triangle',.1);
const sFan=()=>{[523,659,784,1046].forEach((f,i)=>tone(f,i*.12,.5,'triangle',.15))};

const $=id=>document.getElementById(id);
const show=id=>{document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));window.scrollTo(0,0)};

const {N,LIMIT}=Core;
let set=[], idx=0, res=[], t0=0, raf=0, lastTick=0, locked=false;

function renderTitle(){
  $('build').textContent='版 '+((window.PWA&&PWA.build)||APP.build);
  $('bestBox').innerHTML=S.plays?`<span>さいこうIQ <b>${S.best}</b></span><span>あそんだ回数 <b>${S.plays}</b></span>`:'';
  $('soundBtn').textContent='おと：'+(S.sound?'オン':'オフ');
}

function pick(){
  const r=Core.pick(S.seen);S.seen=r.seen;save();
  return r.set;
}

function start(){
  au();sTap();
  set=pick();idx=0;res=[];
  $('dots').innerHTML='<i></i>'.repeat(N);
  show('quiz');ask();
}

function ask(){
  const q=Q[set[idx]];locked=false;
  $('qno').innerHTML=`第${idx+1}問 <small>/ ${N}</small>`;
  $('qlv').textContent='★'.repeat(q[0])+'☆'.repeat(3-q[0]);
  $('qtext').textContent=q[2];
  $('fb').classList.remove('on');
  $('aYes').disabled=$('aNo').disabled=false;
  [...$('dots').children].forEach((d,i)=>{d.className=i<idx?(res[i].ok?'ok':'ng'):i===idx?'now':''});
  t0=performance.now();lastTick=0;$('timer').classList.remove('hurry');
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}

function loop(now){
  const left=Math.max(0,LIMIT-(now-t0));
  $('tbar').style.transform=`scaleX(${left/LIMIT})`;
  if(left<3500){$('timer').classList.add('hurry');const s=Math.ceil(left/1000);if(s!==lastTick&&left>0){lastTick=s;sTick()}}
  if(left<=0){answer(null);return}
  raf=requestAnimationFrame(loop);
}

function answer(v){
  if(locked)return;locked=true;cancelAnimationFrame(raf);
  const q=Q[set[idx]];
  const left=Math.max(0,LIMIT-(performance.now()-t0));
  const ok=v!==null&&v===q[1];
  res.push({i:set[idx],ok,v,left:ok?left/LIMIT:0});
  $('aYes').disabled=$('aNo').disabled=true;
  ok?sOK():sNG();
  $('stamp').innerHTML=ok
    ?'<circle cx="50" cy="50" r="36" fill="none" stroke="#C8442F" stroke-width="12"/>'
    :'<g stroke="var(--ai)" stroke-width="12" stroke-linecap="round"><path d="M18 18 82 82"/><path d="M82 18 18 82"/></g>';
  $('fbt').className='fbt '+(ok?'ok':'ng');
  $('fbt').textContent=ok?'せいかい！':(v===null?'じかんぎれ…':'ざんねん…');
  $('fba').textContent='こたえは '+(q[1]?'○':'×');
  $('fbe').textContent=q[3];
  $('nextBtn').textContent=idx===N-1?'けっかをみる':'つぎへ';
  $('fb').classList.add('on');
}

function next(){sTap();idx++;idx<N?ask():finish()}

function finish(){
  const sc=Core.score(res),iq=sc.iq,by=sc.by,sp=sc.sp;
  const top=Core.topPct(iq);
  const isBest=iq>S.best;
  S.plays++;if(isBest)S.best=iq;save();

  const fmt=top>=10?Math.round(top):top>=1?top.toFixed(1):top>=.1?top.toFixed(2):top.toFixed(3);
  $('rRank').innerHTML=`世界の <em>上位 ${fmt}%</em>`;
  let sub;
  if(top<=2){const n=Math.round(100/top);sub=`だいたい <b>${n.toLocaleString()}人に1人</b> のあたまのよさ`}
  else{sub=`100人いたら、上から <b>${Math.max(1,Math.ceil(top))}番目</b> くらい`}
  $('rSub').innerHTML=sub+(isBest&&S.plays>1?'<br>🎉 さいこう記録こうしん！':'');
  $('rTitle').textContent='しょうごう：'+Core.titleOf(iq);
  const ok=res.filter(r=>r.ok).length;
  $('bd').innerHTML=[[`${ok}/${N}`,'正解数'],[`${by[3][0]}/${by[3][1]}`,'むずかしい★★★'],[`${Math.round(sp/N*LIMIT/1000*10)/10}秒`,'のこり時間へいきん']].map(([b,s])=>`<div><b>${b}</b><small>${s}</small></div>`).join('');
  const wrong=res.filter(r=>!r.ok);
  $('rvSum').textContent=wrong.length?`まちがえた問題をふりかえる(${wrong.length}もん)`:'ぜんもん正解！かんぺき';
  $('rvList').innerHTML=wrong.map(r=>{const q=Q[r.i];return `<div class="rv"><b>${q[2]}　→ ${q[1]?'○':'×'}</b><span>${q[3]}</span></div>`}).join('');
  $('review').open=false;

  show('result');drawCurve(iq);sFan();
  // カウントアップ
  const el=$('iqNum'),st=performance.now(),D=1400;
  const step=n=>{const p=Math.min(1,(n-st)/D),e=1-Math.pow(1-p,3);el.textContent=Math.round(55+(iq-55)*e);if(p<1)requestAnimationFrame(step)};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)el.textContent=iq;else requestAnimationFrame(step);
}

function drawCurve(iq){
  const W=320,H=130,L=14,R=306,B=104,T=12,lo=50,hi=150;
  const X=v=>L+(v-lo)/(hi-lo)*(R-L);
  const pdf=v=>Math.exp(-(((v-100)/15)**2)/2);
  const Y=v=>B-pdf(v)*(B-T);
  let line='',area='';
  for(let v=lo;v<=hi;v+=1){line+=(v===lo?'M':'L')+X(v).toFixed(1)+' '+Y(v).toFixed(1)}
  area='M'+X(iq).toFixed(1)+' '+B;
  for(let v=iq;v<=hi;v+=1)area+='L'+X(v).toFixed(1)+' '+Y(v).toFixed(1);
  area+='L'+X(hi)+' '+B+'Z';
  const ticks=[70,85,100,115,130,145].map(v=>`<line x1="${X(v)}" y1="${B}" x2="${X(v)}" y2="${B+4}" stroke="currentColor" opacity=".4"/><text x="${X(v)}" y="${B+17}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${v}</text>`).join('');
  const mx=X(iq),my=Y(iq);
  const lx=Math.min(R-24,Math.max(L+24,mx));
  $('curve').innerHTML=`
    <path d="${area}" fill="#C8442F" opacity=".22"/>
    <path d="${line}" fill="none" stroke="currentColor" stroke-width="2" opacity=".7"/>
    <line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="currentColor" opacity=".3"/>
    ${ticks}
    <line x1="${mx}" y1="${B}" x2="${mx}" y2="${Math.min(my,B-14)-2}" stroke="#C8442F" stroke-width="2.5"/>
    <circle cx="${mx}" cy="${my}" r="5" fill="#C8442F"/>
    <text x="${lx}" y="${Math.max(11,Math.min(my,B-14)-8)}" text-anchor="middle" font-size="12" font-weight="700" fill="#C8442F">あなた</text>`;
  $('curve').style.color='var(--ink)';
}

$('startBtn').addEventListener('click',start);
$('againBtn').addEventListener('click',start);
$('homeBtn').addEventListener('click',()=>{sTap();renderTitle();show('title')});
$('soundBtn').addEventListener('click',()=>{S.sound=!S.sound;save();renderTitle();sTap()});
$('aYes').addEventListener('click',()=>answer(1));
$('aNo').addEventListener('click',()=>answer(0));
$('nextBtn').addEventListener('click',next);
renderTitle();
// テストからのぞく入口 (ui-check.js が使う)
window.__app={store,state:()=>({set,idx,res,locked,t0}),setT0:v=>{t0=v},answer,next,LIMIT};
}
