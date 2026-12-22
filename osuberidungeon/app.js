{
// ============ 基本 ============
const $=s=>document.querySelector(s);
const cv=$('#cv'),X=cv.getContext('2d'),mini=$('#mini'),MX=mini.getContext('2d'),ov=$('#ov');
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const sgn=v=>v>0?1:v<0?-1:0;
const W=60,H=42,INV_MAX=20,STORE_MAX=40,LAST=50;
const N8=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];

// ============ どうぐ ============
const IT={
 onigiri:{n:'おにぎり',t:'food',v:50,pr:50,w:20,d:'まんぷくが 50 もどる'},
 bento:{n:'じゅうばこべんとう',t:'food',v:100,pr:130,w:4,mf:4,d:'まんぷくが ぜんぶ もどる'},
 yakusou:{n:'たいりょくそう',t:'herb',pr:40,w:12,d:'HPが 25 かいふく'},
 otogiri:{n:'おとぎりそう',t:'herb',pr:150,w:5,mf:3,d:'HPが 100 かいふく'},
 chikara:{n:'ちからのくさ',t:'herb',pr:300,w:3,mf:3,d:'ちからが 1 あがる'},
 shiawase:{n:'しあわせのくさ',t:'herb',pr:500,w:2,mf:5,d:'レベルが 1 あがる'},
 bou:{n:'ぼくとう',t:'wep',v:2,pr:100,w:5,sl:3,d:'こうげき +2'},
 dou:{n:'わきざし',t:'wep',v:4,pr:400,w:4,mf:3,sl:4,d:'こうげき +4'},
 mikazuki:{n:'みかづきなぎなた',t:'wep',v:5,pr:1200,w:2,mf:5,sl:4,s:'san',d:'こうげき +5'},
 iyashi:{n:'さくらのかたな',t:'wep',v:5,pr:1200,w:2,mf:6,sl:4,s:'iya',d:'こうげき +5'},
 katana:{n:'うちがたな',t:'wep',v:7,pr:900,w:3,mf:9,sl:5,s:'kai',d:'こうげき +7'},
 dragonk:{n:'りゅうきりまる',t:'wep',v:10,pr:2000,w:1,mf:16,sl:6,s:'ryu',d:'こうげき +10'},
 yari:{n:'すやり',t:'wep',v:6,pr:1000,w:3,mf:10,sl:5,d:'こうげき +6'},
 hayabusa:{n:'はやぶさのかたな',t:'wep',v:4,pr:2500,w:1,mf:14,sl:5,s:'haya',d:'こうげき +4'},
 oonata:{n:'おおなた',t:'wep',v:9,pr:1500,w:2,mf:18,sl:4,d:'こうげき +9'},
 muramasa:{n:'むらまさ',t:'wep',v:13,pr:3000,w:1,mf:24,sl:6,s:'kai',d:'こうげき +13'},
 kusanagi:{n:'くさなぎのつるぎ',t:'wep',v:17,pr:5000,w:1,mf:36,sl:8,s:'ryu',d:'こうげき +17'},
 kitate:{n:'たけのたて',t:'shd',v:2,pr:100,w:5,sl:3,d:'ぼうぎょ +2'},
 doutate:{n:'かわのたて',t:'shd',v:4,pr:400,w:4,mf:3,sl:4,d:'ぼうぎょ +4'},
 haramochi:{n:'はらもちのたて',t:'shd',v:3,pr:1000,w:2,mf:4,sl:4,s:'hara',d:'ぼうぎょ +3'},
 nusumi:{n:'ぬすみよけのたて',t:'shd',v:3,pr:1000,w:2,mf:5,sl:4,s:'nusu',d:'ぼうぎょ +3'},
 togetate:{n:'トゲのたて',t:'shd',v:4,pr:1200,w:2,mf:8,sl:4,s:'kae',d:'ぼうぎょ +4'},
 hagatate:{n:'てつのたて',t:'shd',v:7,pr:900,w:3,mf:9,sl:5,d:'ぼうぎょ +7'},
 honoyoke:{n:'ひよけのたて',t:'shd',v:6,pr:1500,w:2,mf:12,sl:5,s:'hono',d:'ぼうぎょ +6'},
 omotate:{n:'おにがわらのたて',t:'shd',v:10,pr:2000,w:1,mf:16,sl:6,d:'ぼうぎょ +10'},
 kagami:{n:'かがみのたて',t:'shd',v:6,pr:2000,w:1,mf:15,sl:5,s:'kaga',d:'ぼうぎょ +6'},
 kooritate:{n:'こおりのたて',t:'shd',v:9,pr:1800,w:2,mf:22,sl:5,d:'ぼうぎょ +9'},
 uroko:{n:'りゅうのうろこのたて',t:'shd',v:12,pr:3000,w:1,mf:28,sl:6,s:'hono',d:'ぼうぎょ +12'},
 yata:{n:'やたのかがみ',t:'shd',v:15,pr:5000,w:1,mf:36,sl:8,s:'kaga',d:'ぼうぎょ +15'},
 ya:{n:'や',t:'arrow',pr:8,w:6,d:'なげると てきに あたる'},
 akari:{n:'あかりのまきもの',t:'scroll',pr:150,w:5,d:'フロアの ちずが ぜんぶ わかる'},
 nemuri:{n:'ねむりのまきもの',t:'scroll',pr:200,w:4,d:'みえる てきを ねむらせる'},
 kaminari:{n:'かみなりのまきもの',t:'scroll',pr:300,w:3,mf:2,d:'みえる てき みんなに 25ダメージ'},
 tsuyoku:{n:'つよくなるまきもの',t:'scroll',pr:400,w:2,mf:2,d:'そうびした ぶきが +1'},
 mamori:{n:'まもりのまきもの',t:'scroll',pr:400,w:2,mf:2,d:'そうびした たてが +1'},
 warp:{n:'ワープのまきもの',t:'scroll',pr:150,w:3,d:'フロアの どこかへ とぶ'},
 gousei:{n:'ごうせいのつぼ',t:'pot',pr:1000,w:3,mf:3,d:'ぶきや たてを いれると、なかの おなじ しゅるいと ごうせいされる。わると とりだせる'},
 dasshutsu:{n:'だっしゅつのまきもの',t:'scroll',pr:600,w:3,mf:2,d:'もちものを もったまま むらへ かえれる'},
 fuki:{n:'ふきとばしのつえ',t:'staff',pr:400,w:3,mf:2,d:'てきを とおくへ ふきとばす'},
 kana:{n:'かなしばりのつえ',t:'staff',pr:400,w:3,mf:2,d:'てきを しばらく うごけなくする'},
 ika:{n:'いかずちのつえ',t:'staff',pr:500,w:2,mf:4,d:'てきに 20ぐらいの ダメージ'},
 basho:{n:'ばしょがえのつえ',t:'staff',pr:300,w:2,mf:3,d:'てきと いばしょを いれかえる'},
 otakara:{n:'うちでのこづち',t:'treasure',pr:0,d:'さいかいそうの おたから'},
 gold:{n:'こばん',t:'gold'}
};
const SHOP=['onigiri','bento','yakusou','otogiri','ya','bou','kitate','dou','doutate','akari','warp','dasshutsu','nemuri','kaminari','fuki','kana','gousei'];
const SEAL={ryu:{n:'りゅうきり',d:'りゅうに 2ばいの ダメージ'},kai:{n:'かいしん',d:'ときどき 1.5ばいの いちげき'},san:{n:'3ぽう',d:'まえと ななめ 3ほうこうを いっぺんに こうげき'},iya:{n:'いやし',d:'あたえた ダメージで HPが すこし もどる'},
 hara:{n:'はらもち',d:'おなかが へりにくい'},nusu:{n:'ぬすみよけ',d:'どうぐを ぬすまれない'},hono:{n:'ひよけ',d:'ほのおの ダメージが はんぶん'},kae:{n:'はねかえし',d:'うけた ダメージの いちぶを あいてに かえす'},haya:{n:'はやぶさ',d:'1かいで 2かい こうげきする'},kaga:{n:'かがみ',d:'とびどうぐや じゅつを はんぶんの かくりつで はねかえす'}};
const isGear=it=>it&&(IT[it.k].t==='wep'||IT[it.k].t==='shd');
const seals=it=>it.s||(IT[it.k].s?[IT[it.k].s]:[]);
const slots=it=>IT[it.k].sl||3;
function mkItem(k,o){const d=IT[k],it={k,...(o||{})};if(d.s&&!it.s)it.s=[d.s];if(d.t==='pot'){if(!it.n)it.n=rnd(2,4);if(!it.c)it.c=[]}return it}
const STK=t=>t==='food'||t==='herb'||t==='scroll';
const stk=it=>STK(IT[it.k].t),cnt=it=>it.n||1;
function addInv(o){if(stk(o)){const e=P.inv.find(i=>i.k===o.k);if(e){e.n=cnt(e)+cnt(o);return true}}if(P.inv.length>=INV_MAX)return false;P.inv.push(o);return true}
function takeOne(i){const it=P.inv[i];if(stk(it)&&cnt(it)>1){it.n=cnt(it)-1;return {k:it.k}}P.inv.splice(i,1);return it}
const iname=it=>{const d=IT[it.k];let s=d.n;if(STK(d.t)&&cnt(it)>1)s+=' ×'+cnt(it);if(it.pl)s+='+'+it.pl;if(d.t==='arrow')s+=' '+it.n+'ほん';if(d.t==='staff')s+=' ['+it.n+']';if(d.t==='pot')s+=' ['+(it.n-(it.c||[]).length)+']';if(isGear(it))s+=` 〔${seals(it).length}/${slots(it)}〕`;return s};
const sealChips=it=>isGear(it)?seals(it).map(k=>`<i class="chip">${SEAL[k].n}</i>`).join(''):'';
const sellPrice=it=>Math.floor(((IT[it.k].pr||0)*(IT[it.k].t==='arrow'?(it.n||1):1)+(it.pl||0)*200+(isGear(it)?seals(it).length*300:0))/2);
const gearOn=k=>[wep(),shd()].some(g=>g&&seals(g).includes(k));

// ============ ようかい ============
const MD={
 puni:{n:'まめだぬき',hp:8,at:2,df:0,ex:3,f:[1,7]},
 kou:{n:'かまいたち',hp:7,at:3,df:0,ex:4,f:[2,10],fast:1},
 kino:{n:'まくらがえし',hp:12,at:3,df:1,ex:6,f:[3,12],sl:1},
 tori:{n:'いたずらぎつね',hp:12,at:2,df:1,ex:10,f:[4,22],thief:1},
 iwa:{n:'ぬりかべ',hp:22,at:6,df:5,ex:13,f:[6,16],slow:1},
 yumi:{n:'からすてんぐ',hp:18,at:6,df:2,ex:15,f:[7,20],rng:{d:6,p:.35,dm:6,fx:'arrow'}},
 yure:{n:'ゆうれい',hp:16,at:7,df:2,ex:15,f:[8,22],ghost:1},
 hono:{n:'おにび',hp:26,at:9,df:3,ex:24,f:[11,28],rng:{d:4,p:.25,dm:10,fx:'fire'}},
 gai:{n:'がしゃどくろ',hp:32,at:12,df:5,ex:36,f:[14,32]},
 yuki:{n:'ゆきおに',hp:40,at:13,df:6,ex:45,f:[16,38]},
 maju:{n:'おおてんぐ',hp:34,at:10,df:4,ex:50,f:[18,40],rng:{d:7,p:.35,dm:12,fx:'kaze'}},
 dora:{n:'りゅう',hp:62,at:18,df:8,ex:120,f:[22,50],rng:{d:5,p:.3,dm:20,fx:'fire'},dragon:1},
 kappa:{n:'かっぱ',hp:46,at:15,df:6,ex:60,f:[20,36],rng:{d:5,p:.3,dm:14,fx:'mizu'}},
 rokuro:{n:'ろくろくび',hp:56,at:17,df:7,ex:75,f:[24,40]},
 tsuchi:{n:'つちぐも',hp:64,at:18,df:9,ex:90,f:[27,44],sl:1},
 yukio:{n:'ゆきおんな',hp:58,at:16,df:8,ex:95,f:[30,46],rng:{d:6,p:.35,dm:20,fx:'ice'}},
 nue:{n:'ぬえ',hp:70,at:21,df:9,ex:120,f:[32,48],fast:1},
 kyubi:{n:'きゅうびのきつね',hp:80,at:22,df:10,ex:150,f:[36,50],rng:{d:6,p:.3,dm:26,fx:'fire'},thief:1},
 akaoni:{n:'あかおに',hp:110,at:30,df:14,ex:200,f:[40,50]},
 aooni:{n:'あおおに',hp:100,at:27,df:13,ex:200,f:[42,50],slow:1},
 oodanuki:{n:'おおだぬき',hp:90,at:9,df:3,ex:150,f:[99,99],big:1,boss:1,spr:'puni'},
 daitengu:{n:'だいてんぐ',hp:200,at:16,df:7,ex:400,f:[99,99],big:1,boss:1,spr:'maju',rng:{d:7,p:.35,dm:22,fx:'kaze'}},
 oogasha:{n:'おおがしゃどくろ',hp:320,at:24,df:11,ex:700,f:[99,99],big:1,boss:1,spr:'gai'},
 yukijo:{n:'こおりのじょおう',hp:400,at:28,df:13,ex:1000,f:[99,99],big:1,boss:1,spr:'yukio',rng:{d:7,p:.35,dm:30,fx:'ice'}},
 boss:{n:'やまたのおろち',hp:420,at:38,df:18,ex:1500,f:[99,99],rng:{d:6,p:.3,dm:36,fx:'fire'},dragon:1,big:1,boss:1}
};
const BOSSF={10:'oodanuki',20:'daitengu',30:'oogasha',40:'yukijo'},RESTF=new Set([11,21,31,41]);
const need=l=>Math.round(12*Math.pow(l-1,1.8));

// ============ むら ============
const TOWN=[
"TTTTTTTTTTTTT",
"TTTTRRCRRTTTT",
"TT,,,,I,,,,TT",
"T,AAA,.,BBB,T",
"T,AAA,.,BBB,T",
"T,,,,,.,,,,,T",
"T,.........,T",
"T,,,,,.,,,,,T",
"T,DDD,.,s,w,T",
"T,DDD,.,,,,,T",
"T,,,,,.,,,,,T",
"TTTTTTTTTTTTT"];
const TW=13,TH=TOWN.length,WALK=',.CI';
const HOUSES=[{x:2,y:3,s:'shop'},{x:8,y:3,s:'kura'},{x:2,y:8,s:'smith'}];
const NPCS=[{x:3,y:5,k:'shop',n:'よろずやの おやじ'},{x:9,y:5,k:'store',n:'くらばん'},{x:9,y:9,k:'baba',n:'ものしりばあちゃん'},{x:3,y:10,k:'smith',n:'かじや'}];
const TIPS=['ダンジョンでは レベルが 1から はじまるよ。そだてながら もぐるんじゃ。','おなかが 0になると HPが へっていく。おにぎりを わすれずにな。','かいだんに のると つぎの かいへ すすめるよ。','たおれると そうびも もちものも ぜんぶ なくしてしまう。だいじな ものは くらへ あずけるんじゃ。おかねは なくならんよ。','へやに ようかいが いっぱい いたら ようかいやしきじゃ！ まきものや つえを つかうんじゃよ。','いたずらぎつねは どうぐを ぬすんで にげる。たおせば とりかえせるぞ。','ゆうれいは かべの なかを すすんでくる。きをつけて。','ななめには かべの かどを こえて すすめないよ。','だっしゅつのまきものを よめば、もちものを もったまま むらへ かえれるぞ。','かじやでは ぶきや たてを きたえたり、ごうせいして とくせいを うつしたり できるんじゃ。','ぶきの 〔1/4〕は、とくせいが いくつ はいるかの わくじゃよ。','50かいの おくには うちでのこづちが ねむっているそうじゃ。やまたのおろちに きをつけよ。','やは まとめて もてる。なげて つかうんじゃ。','「むきだけ」を おしてから やじるしで、うごかずに むきだけ かえられるよ。','10かいごとに けしきが かわる。たけやぶ、おにのしろ、こおりのどうくつ、そして さいごは よみのくにじゃ。','あかおにや あおおには とても つよい。しっかり ぶきを きたえてから いくんじゃ。','かがみの たては とびどうぐを はねかえすことが あるぞ。','はやぶさの かたなは 1かいで 2かい きれるんじゃ。'];

// ============ データ ============
let S,G,P;
const vis=new Uint8Array(W*H);
let FX=[],POP=[],dist=new Int16Array(W*H);
let lock=false,aim=null,faceOnly=false,soundOn=true,shake=0,dirtyMini=true;
const K_S='onidan_s1',K_G='onidan_g1';
// 記録は殻の Shell.createStore (kakugawari:osuberidungeon) の data.app に、もとの鍵の名前のまま文字で持つ。
// 全アプリで localStorage は 1 つなので、もとの onidan_* には書かない。アーティファクトの記録は住所が違うので引き継げない
const store=Shell.createStore({app:APP.id,defaults:{app:{}}});
// もとのように 1 回ずつその場で書く (閉じぎわの save() も殻の書き切りのあとで残る)。
// 書く前に今の中身を読み直してから自分の鍵だけ変える。手もとの古い控えをまるごと書くと、ほかで書いた物を消してしまう
const LS={
 fresh(){try{const d=JSON.parse(localStorage.getItem(store.key)||'null');if(d&&typeof d==='object'){if(!d.app||typeof d.app!=='object')d.app={};store.data=d}}catch(e){}},
 getItem(k){const v=store.data.app[k];return typeof v==='string'?v:null},
 setItem(k,v){LS.fresh();store.data.app[k]=String(v);store.flush()},
 removeItem(k){LS.fresh();delete store.data.app[k];store.flush()}
};

function newP(){return {x:6,y:10,dir:[0,-1],hp:15,mhp:15,lv:1,exp:0,str:8,full:100,mfull:100,rg:0,sleep:0,inv:[{k:'onigiri'},{k:'yakusou'}]}}
function resetStats(){Object.assign(P,{hp:15,mhp:15,lv:1,exp:0,str:8,full:100,mfull:100,rg:0,sleep:0})}
function save(){try{S.P=P;LS.setItem(K_S,JSON.stringify(S));
 if(G.mode==='dun'){const g={...G,map:Array.from(G.map).join(''),seen:Array.from(G.seen).join(''),roomAt:null};LS.setItem(K_G,JSON.stringify(g))}else LS.removeItem(K_G)}catch(e){}}
function load(){
 try{S=JSON.parse(LS.getItem(K_S)||'null')}catch(e){S=null}
 if(!S||!S.P){S={gold:300,store:[],best:0,clears:0};P=newP();G={mode:'town'};return false}
 P=S.P;
 let g=null;try{g=JSON.parse(LS.getItem(K_G)||'null')}catch(e){}
 if(g&&g.map){g.map=Uint8Array.from(g.map,c=>+c);g.seen=Uint8Array.from(g.seen,c=>+c);g.roomAt=calcRoomAt(g.rooms);G=g}
 else{G={mode:'town'};P.x=6;P.y=3;P.hp=P.mhp}
 return true}

// ============ ドットえ ============
const K='#1c1424';
function mk(w,h,fn,noOut){const Q=new Array(w*h).fill(null);
 const set=(x,y,c)=>{x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<w&&y<h)Q[y*w+x]=c};
 const A={p:set,r:(x,y,a,b,c)=>{for(let j=0;j<b;j++)for(let i=0;i<a;i++)set(x+i,y+j,c)},
  e:(cx,cy,rx,ry,c)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;if(a*a+b*b<=1)set(x,y,c)}},
  l:(x0,y0,x1,y1,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++)set(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),c)},
  eye:(x,y)=>{A.r(x,y,1,2,K)}};
 fn(A);
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let col=Q[y*w+x];
  if(!col&&!noOut&&((x>0&&Q[y*w+x-1])||(x<w-1&&Q[y*w+x+1])||(y>0&&Q[(y-1)*w+x])||(y<h-1&&Q[(y+1)*w+x])))col=K;
  if(col){g.fillStyle=col;g.fillRect(x,y,1,1)}}
 return c}
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296}}

// --- たびびと ---
const SK='#f3c79c';
// --- おすべり侍 (ぬいぐるみの侍。2026-12-21 おすべりジャンプ２と そろえて 描き直し、「四角すぎる」で まるく) ---
// 主役だけ 32 ドット (マスと 同じ 大きさ) で かく。16 ドットでは まるい かたちが 出せない
const SAMPAL={Y:'#f2c434',y:'#c8901a',B:'#2f56a8',L:'#5c86d6',D:'#1d3570',W:'#f4f0e6',P:'#6a48b4',Q:'#9878dc',F:'#f4cc98',f:'#e0a878',R:'#f29a8a',K:'#1c1424',N:'#3a62b0',n:'#86aee6',w:'#eef4ff',S:'#3e4a7a',h:'#f4cc98'};
// おすべり侍の 32 ドットの 絵 (ゲームの中も タイトルも)。まるい かたちを だ円で かく。
// v: 'f' まえ / 'b' うしろ / 's' よこ (右むき。左は うらがえす)。step: あるく ときの 足
function samBig(v,step){return mk(32,32,A=>{const C=SAMPAL,inE=(x,y,cx,cy,rx,ry)=>{const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;return a*a+b*b<=1},
  fillE=(cx,cy,rx,ry,c,y0=0,y1=32,x0=0,x1=32)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(inE(x,y,cx,cy,rx,ry))A.p(x,y,c)};
 const S=v==='s',B=v==='b',fx=S?2:0;   // よこむきは かおを 少し 前へ
 // しころ (かおより ひとまわり 大きい だ円の しま)。よこむきは うしろ側だけ
 const st=[C.B,C.P,C.Q,C.P,C.B,C.P,C.Q,C.P,C.B];
 for(let y=13;y<26;y++)for(let x=0;x<32;x++)if(inE(x,y,16,17.6,15.4,8.4)&&(!S||x<14)){const c=st[(y-13)%st.length];A.p(x,y,c);if(c===C.Q&&(x<5||x>26||B)&&(x%3===1))A.p(x,y,C.W)}
 // からだ・て・あし (かおの 下に かくれる ぶんも 先に かく)
 fillE(16+fx/2,28.6,7.8,3.6,C.N,26);
 for(const[cx,cy]of[[11,29],[15,28],[19,29],[13,30],[21,30],[17,30]])if(!S||cx>10){A.p(cx-1+fx/2,cy,C.n);A.p(cx+fx/2,cy-1,C.w);A.p(cx+1+fx/2,cy,C.n)}
 if(!B&&!S){A.r(14,26,4,1,C.W);A.p(15,27,C.W);A.p(16,27,C.W)}
 if(S){fillE(24,27.4,2,1.9,C.F)}else{fillE(8.2,27.6,2,1.9,C.F);fillE(23.8,27.6,2,1.9,C.F)}
 const lf=step?-1:0,rf=step?0:-1;  // あるく ときは 足を かたほうずつ 上げる
 fillE(12.6+(S?2:0),30.6+lf,2.6,1.4,C.S,28);fillE(19.4+(S?1:0),30.6+rf,2.6,1.4,C.S,28);
 // かお (うしろむきは しころで かくれる)
 if(!B){fillE(16+fx,19.2,S?9.6:10.6,7.6,C.F,12);
  for(let x=0;x<32;x++)for(let y=24;y<28;y++)if(inE(x,y,16+fx,19.2,S?9.6:10.6,7.6)&&!inE(x,y,16+fx,18.6,S?9.2:10.2,7.2))A.p(x,y,C.f)}
 else{fillE(16,19,13,7.2,C.P,13);for(let y=13;y<27;y++)for(let x=0;x<32;x++)if(inE(x,y,16,19,13,7.2)){const c=st[(y-13)%st.length];A.p(x,y,c);if(c===C.Q&&x%3===1)A.p(x,y,C.W)}}
 // かぶと: まるい はちと、はしが さがる まがった ふち
 const yb=x=>Math.round(12.4+Math.pow((x+.5-16)/12,2)*2.6);
 for(let x=3;x<29;x++){for(let y=0;y<yb(x);y++)if(inE(x,y,16,12.6,12.6,7.8))A.p(x,y,C.B);A.p(x,yb(x),(x%3===1)?C.W:C.D);A.p(x,yb(x)+1,C.D)}
 A.e(B?16:11,8.6,3.6,1.6,C.L);A.e(B?14.4:9.4,9.6,1.3,1,'#8cb0ee');
 // まゆ・め・ほお・ひげ
 if(v==='f'){A.l(8,16,12,18,C.K);A.l(9,16,12,17,C.K);A.l(23,16,19,18,C.K);A.l(22,16,19,17,C.K);
  A.r(10,20,2,2,C.K);A.r(20,20,2,2,C.K);A.p(10,20,'#6a5a7a');A.p(20,20,'#6a5a7a');
  A.r(7,22,3,1,C.R);A.r(22,22,3,1,C.R);A.r(15,21,2,1,C.f);
  A.r(11,23,4,1,C.K);A.r(17,23,4,1,C.K);A.p(10,24,C.K);A.p(21,24,C.K);A.p(11,24,C.K);A.p(20,24,C.K)}
 if(S){A.l(25,16,21,18,C.K);A.l(24,16,21,17,C.K);A.r(22,20,2,2,C.K);A.p(22,20,'#6a5a7a');A.r(16,22,3,1,C.R);
  A.r(28,19,1,3,C.F);A.p(29,20,C.F);A.p(28,21,C.f);A.r(22,23,6,1,C.K);A.p(28,24,C.K);A.p(21,24,C.K)}
 // くわがた (U) と たま。よこむきは かたほうの うで
 if(!S){for(let y=0;y<10;y++)for(let x=0;x<32;x++){if(inE(x,y,16,-1,8.8,8.6)&&!inE(x,y,16,-1,5.6,5.8)&&(!B||y<5))A.p(x,y,(x<16&&y>4)||(x>=16&&y>5)?C.y:C.Y)}
  if(!B){A.e(16,8.4,2.3,2,C.Y);A.p(15,7,'#fff2a8');A.p(17,9,C.y);A.p(16,9,C.y)}}
 else{for(let y=0;y<10;y++)for(let x=14;x<32;x++){if(inE(x,y,15,-1,9,8.6)&&!inE(x,y,15,-1,6,5.8)&&x>=17)A.p(x,y,y>5?C.y:C.Y)}A.e(22.4,8.4,2,2,C.Y);A.p(22,7,'#fff2a8')}
})}
const HERO={f:samBig('f'),b:samBig('b'),s:samBig('s'),f2:samBig('f',1),b2:samBig('b',1),s2:samBig('s',1)};
const HERO_BIG=HERO.f;

// --- むらびと ---
function villager(kim,obi,hair,extra){return mk(16,16,A=>{A.r(5,13,2,2,'#efe9dc');A.r(9,13,2,2,'#efe9dc');A.e(8,10.8,4.6,3.6,kim);A.r(4,11,8,1,obi);A.l(8,8,6,11,'#f4f0e6');A.p(3,11,SK);A.p(12,11,SK);
 A.e(8,6.6,3.2,2.7,SK);A.e(8,4.4,3.4,1.8,hair);A.p(6,7,K);A.p(9,7,K);A.p(5,8,'#f2a090');A.p(10,8,'#f2a090');if(extra)extra(A)})}
const NPCSPR={
 shop:villager('#8a5a32','#3a2a20','#3a2a2a',A=>{A.r(4,3,8,1,'#f4f0e6');A.p(11,4,'#f4f0e6');A.r(6,9,4,4,'#f4f0e6')}),
 store:villager('#2c3f7a','#c8a040','#3a2a2a',A=>{A.p(8,2,'#3a2a2a');A.r(7,1,2,1,'#3a2a2a');A.r(12,10,2,1,'#c8a040')}),
 baba:villager('#7a4a9a','#d8c0e8','#e8e8e8',A=>{A.e(8,2.4,1.8,1.4,'#e8e8e8');A.r(7,8,1,1,K);A.r(13,9,1,6,'#8a5a32')}),
 inn:villager('#d8803a','#7a3a1a','#3a2a2a',A=>{A.r(4,3,8,1,'#f4f0e6');A.r(6,9,4,4,'#f4f0e6');A.p(7,10,'#c8342c')}),
 smith:villager('#3a3a44','#c8342c','#2a2a2a',A=>{A.r(4,4,8,1,'#c8342c');A.r(12,7,3,2,'#8a8a96');A.r(13,9,1,4,'#8a5a32')})};

// --- ようかい ---
function oni(c){return mk(16,16,A=>{A.l(14,3,14,12,'#8a5a32');A.l(13,3,13,6,'#8a5a32');A.p(13,4,'#c9d3de');A.e(8,9.6,5.5,5,c);A.r(4,3,8,2,'#2a2222');A.p(5,1,'#f0d050');A.p(5,2,'#f0d050');A.p(10,1,'#f0d050');A.p(10,2,'#f0d050');A.r(5,7,2,2,'#fff');A.p(6,8,K);A.r(9,7,2,2,'#fff');A.p(9,8,K);A.r(4,6,3,1,K);A.r(9,6,3,1,K);A.r(6,11,4,1,K);A.p(6,10,'#fff');A.p(9,10,'#fff');A.r(4,13,8,2,'#f0b030');A.p(6,13,K);A.p(9,14,K)})}
const MSPR={
 puni:mk(16,16,A=>{A.e(4.5,4.5,1.8,1.8,'#8a5a2e');A.e(11.5,4.5,1.8,1.8,'#8a5a2e');A.e(8,9.5,6,5.2,'#b07a44');A.e(8,11.6,3.6,2.9,'#f2ddb0');A.e(5.5,8,1.9,1.4,'#5a3a20');A.e(10.5,8,1.9,1.4,'#5a3a20');A.r(5,7,1,2,K);A.p(5,7,'#fff');A.r(10,7,1,2,K);A.p(10,7,'#fff');A.p(8,9,K);A.p(3,10,'#f29a8a');A.p(12,10,'#f29a8a');A.e(8,3.5,2.2,1.1,'#5aa83a');A.p(8,3,'#3a7a2a')}),
 kou:mk(16,16,A=>{A.e(8,10,4.5,3.2,'#e9e4d6');A.e(8,6.5,3.4,2.8,'#e9e4d6');A.r(5,3,1,2,'#e9e4d6');A.r(10,3,1,2,'#e9e4d6');A.r(6,6,2,1,K);A.r(9,6,2,1,K);A.p(7,6,'#c8342c');A.p(9,6,'#c8342c');A.p(8,8,'#f29a8a');A.l(1,6,3,10,'#c9d3de');A.l(1,6,2,5,'#c9d3de');A.r(3,10,2,1,'#8a6a4a');A.l(14,6,12,10,'#c9d3de');A.l(14,6,13,5,'#c9d3de');A.r(11,10,2,1,'#8a6a4a');A.e(8,13,2.5,1.2,'#d8d2c2');A.p(2,13,'#bfe8ff');A.p(13,13,'#bfe8ff')}),
 kino:mk(16,16,A=>{A.e(8,9,4.6,4.6,'#8a64c0');A.r(5,4,6,1,'#5a7ad0');A.r(6,3,4,1,'#5a7ad0');A.r(7,2,2,1,'#5a7ad0');A.p(9,1,'#5a7ad0');A.p(10,1,'#fff');A.r(6,8,2,1,K);A.r(9,8,2,1,K);A.p(8,10,K);A.p(5,9,'#e88ab0');A.p(11,9,'#e88ab0');A.r(2,11,12,4,'#f4f0e6');A.r(2,12,12,1,'#7aa0d8');A.p(1,12,'#f4f0e6');A.p(14,12,'#f4f0e6')}),
 tori:mk(16,16,A=>{A.e(13,11,2.4,3.6,'#e8913a');A.e(13.5,8,1.5,1.6,'#fff');A.r(3,2,2,4,'#e8913a');A.r(11,2,2,4,'#e8913a');A.p(4,3,'#f6c7a0');A.p(11,3,'#f6c7a0');A.e(8,7.5,5,3.8,'#e8913a');A.e(5.5,9.5,2,1.4,'#fff');A.e(10.5,9.5,2,1.4,'#fff');A.r(5,7,2,1,K);A.r(9,7,2,1,K);A.p(4,6,'#c8342c');A.p(11,6,'#c8342c');A.p(8,9,K);A.e(8,12.8,3,2.2,'#e8913a');A.e(8,13,1.6,1.4,'#fff')}),
 iwa:mk(16,16,A=>{A.r(2,2,12,12,'#a8a49a');A.r(2,5,12,1,'#8a867c');A.r(2,10,12,1,'#8a867c');A.r(6,2,1,3,'#8a867c');A.r(10,6,1,4,'#8a867c');A.r(4,11,1,3,'#8a867c');A.r(9,11,1,3,'#8a867c');A.p(3,3,'#c8c4ba');A.p(11,7,'#c8c4ba');A.r(4,7,2,2,K);A.p(4,7,'#fff');A.r(10,7,2,2,K);A.p(10,7,'#fff');A.r(3,6,3,1,K);A.r(10,6,3,1,K);A.r(6,9,4,1,K);A.r(4,14,2,1,'#8a867c');A.r(10,14,2,1,'#8a867c')}),
 yumi:mk(16,16,A=>{A.e(3,10,2.2,4,'#1e1e2c');A.e(13,10,2.2,4,'#1e1e2c');A.e(8,11.8,4.5,3.4,'#6a4aa0');A.r(5,11,6,1,'#e8d8a0');A.e(8,6,3.8,3.4,'#2c2c3e');A.r(8,7,4,1,'#f0b030');A.r(8,8,3,1,'#d08a20');A.p(6,5,'#fff');A.p(10,5,'#fff');A.r(7,2,2,1,'#c8342c');A.l(1,6,1,13,'#9a6a3a')}),
 yure:mk(16,16,A=>{A.e(8,8,4.8,4.6,'#eef3ff');A.e(8,12.5,3,2.2,'#eef3ff');A.e(10,14,1.8,1,'#eef3ff');A.r(3,5,1,5,'#2a2a3a');A.r(12,5,1,5,'#2a2a3a');A.r(5,4,6,1,'#2a2a3a');A.r(7,3,2,1,'#fff');A.p(7,2,'#fff');A.r(6,7,1,1,K);A.r(9,7,1,1,K);A.p(5,6,'#7a7a9a');A.p(10,6,'#7a7a9a');A.r(7,10,2,1,'#c06070');A.p(2,10,'#eef3ff');A.p(13,10,'#eef3ff')}),
 hono:mk(16,16,A=>{A.e(8,10,5,4.4,'#ff7a2a');A.e(8,6,3.2,4,'#ff7a2a');A.e(8,2.6,1.4,2,'#ff7a2a');A.e(4.5,6.5,1.4,2,'#ff7a2a');A.e(11.5,6,1.4,2,'#ff7a2a');A.e(8,10.5,3.4,3,'#ffc94a');A.e(8,7.6,1.8,2.4,'#ffc94a');A.r(6,9,1,2,K);A.r(9,9,1,2,K);A.p(6,9,'#fff');A.p(9,9,'#fff');A.r(7,12,2,1,K)}),
 gai:mk(16,16,A=>{A.e(8,6,5,4.5,'#f2ecd8');A.r(5,10,6,2,'#e2dac2');A.p(6,11,K);A.p(8,11,K);A.p(10,11,K);A.e(6,6,1.5,1.6,'#2a1e2a');A.e(10,6,1.5,1.6,'#2a1e2a');A.p(6,6,'#ff4040');A.p(10,6,'#ff4040');A.p(8,8,'#2a1e2a');A.r(6,12,4,1,'#f2ecd8');A.r(5,13,6,1,'#f2ecd8');A.r(7,14,2,1,'#f2ecd8');A.l(4,12,2,14,'#f2ecd8');A.l(11,12,13,14,'#f2ecd8');A.p(4,3,'#fff')}),
 yuki:mk(16,16,A=>{A.e(8,10,5.5,4.8,'#dcefff');A.r(7,3,2,2,'#f0d050');A.p(8,2,'#f0d050');A.r(3,5,10,2,'#8ac4ee');A.p(4,7,'#8ac4ee');A.p(11,7,'#8ac4ee');A.p(7,7,'#8ac4ee');A.r(5,8,2,2,K);A.p(5,8,'#fff');A.r(9,8,2,2,K);A.p(9,8,'#fff');A.r(6,11,4,1,K);A.p(6,12,'#fff');A.p(9,12,'#fff');A.p(4,10,'#9ccff2');A.p(11,10,'#9ccff2')}),
 maju:mk(16,16,A=>{A.e(8,13,5,2.8,'#e8d8a0');A.r(7,11,2,4,'#c8342c');A.e(7,7,4,3.8,'#d8402e');A.r(9,7,4,2,'#d8402e');A.p(13,7,'#d8402e');A.r(4,5,2,1,'#fff');A.r(8,5,2,1,'#fff');A.p(5,6,K);A.p(8,6,K);A.e(7,10.6,2.4,1.3,'#f4f4f4');A.r(6,2,2,2,'#2c2c3e');A.e(2.5,10,1.6,2.6,'#4a9a3a');A.r(2,13,1,2,'#8a5a32')}),
 dora:mk(16,16,A=>{A.e(8,12.4,6,3,'#3aa86a');A.e(8,13,3,1.5,'#f0e0a0');A.e(8,7,4.5,3.5,'#3aa86a');A.e(8,9.2,3,1.8,'#5ac08a');A.p(7,9,K);A.p(9,9,K);A.l(4,4,3,1,'#f0d050');A.p(2,2,'#f0d050');A.l(12,4,13,1,'#f0d050');A.p(14,2,'#f0d050');A.r(5,6,2,2,'#fff');A.p(6,7,K);A.r(9,6,2,2,'#fff');A.p(9,7,K);A.l(4,9,1,11,'#f0d050');A.l(12,9,14,11,'#f0d050');A.r(6,3,4,1,'#c8342c')}),
 kappa:mk(16,16,A=>{A.e(8,10.5,5,4.4,'#4ab86a');A.e(8,5,5,2,'#2a6a3a');A.e(8,4.6,3.2,1.3,'#bfe8ff');A.r(6,10,4,2,'#f0c040');A.r(5,7,2,2,K);A.p(5,7,'#fff');A.r(10,7,2,2,K);A.p(10,7,'#fff');A.e(8,13.4,3,1.4,'#e8e0a0');A.p(2,11,'#4ab86a');A.p(13,11,'#4ab86a')}),
 rokuro:mk(16,16,A=>{A.e(8,13.6,4.2,2.2,'#d86a8a');A.r(6,13,4,1,'#f0c0d0');A.l(7,12,9,7,'#f6dcc8');A.l(8,12,10,7,'#f6dcc8');A.e(10,4.8,3,3,'#f6dcc8');A.e(10,3,3.4,2,'#2a2a2a');A.r(13,3,1,5,'#2a2a2a');A.p(9,5,K);A.p(11,5,K);A.p(10,7,'#c8342c');A.p(8,6,'#f2a0a0')}),
 tsuchi:mk(16,16,A=>{for(const k of[-1,1])for(let i=0;i<3;i++)A.l(8+k*3,8+i*2,8+k*7,5+i*4,'#2a2232');A.e(8,9,4.6,4,'#4a3a5a');A.r(5,10,6,1,'#e8c040');A.r(6,12,4,1,'#e8c040');A.p(6,6,'#ff4040');A.p(10,6,'#ff4040');A.p(7,7,'#ff4040');A.p(9,7,'#ff4040');A.r(7,8,2,1,'#fff')}),
 yukio:mk(16,16,A=>{A.r(4,3,8,10,'#2a2a3a');A.e(8,11.8,4.5,3.6,'#eef6ff');A.r(7,9,2,5,'#c8d8f0');A.e(8,6,2.8,2.8,'#f4f8ff');A.p(7,6,'#4a8ad8');A.p(9,6,'#4a8ad8');A.p(8,8,'#d86a8a');A.p(2,5,'#bfe8ff');A.p(13,8,'#bfe8ff');A.p(3,12,'#bfe8ff')}),
 nue:mk(16,16,A=>{A.l(14,11,14,4,'#4a8a4a');A.p(13,3,'#4a8a4a');A.p(14,3,'#c8342c');A.e(10,11,4.5,3,'#f0b030');A.r(8,9,1,4,K);A.r(11,9,1,4,K);A.e(6,6,3.4,3,'#8a5a3a');A.e(6,7.2,2,1.6,'#e8b890');A.p(5,6,'#ff4040');A.p(7,6,'#ff4040');A.p(3,4,'#8a5a3a');A.p(9,4,'#8a5a3a');A.r(8,14,2,1,'#f0b030');A.r(12,14,2,1,'#f0b030')}),
 kyubi:mk(16,16,A=>{for(const[x,y]of[[2,5],[4,3],[12,3],[14,5],[13,8]])A.e(x,y+2,1.6,3,'#f4e8c0');for(const[x,y]of[[2,5],[4,3],[12,3],[14,5]])A.p(x,y,'#c8342c');A.e(8,11,4,3.4,'#f8f0d8');A.e(8,6.4,3.4,3,'#f8f0d8');A.r(5,2,2,3,'#f8f0d8');A.r(9,2,2,3,'#f8f0d8');A.r(6,6,2,1,K);A.r(9,6,2,1,K);A.p(5,5,'#c8342c');A.p(10,5,'#c8342c');A.p(8,8,K);A.p(8,4,'#c8342c')}),
 akaoni:oni('#d8402e'),aooni:oni('#3a6ad8'),
 boss:mk(24,24,A=>{A.e(12,19,9.5,4.5,'#6a4a7a');A.e(12,20,6,2.6,'#d8c890');
  for(const[hx,hy]of[[5,8],[12,5],[19,8]]){A.e((hx+12)/2,(hy+17)/2,2,5.2,'#6a4a7a');}
  for(const[hx,hy]of[[5,8],[12,5],[19,8]]){A.e(hx,hy,3.4,2.8,'#8a5a9a');A.r(hx-2,hy-1,1,1,'#ffdd40');A.r(hx+1,hy-1,1,1,'#ffdd40');A.r(hx-1,hy+1,3,1,'#c8342c');A.p(hx-2,hy-3,'#f0d050');A.p(hx+2,hy-3,'#f0d050')}})};

// --- どうぐ ---
function sword(bl,sh,hilt,gd){return mk(16,16,A=>{A.l(6,9,13,2,bl);A.l(7,9,13,3,sh);A.l(4,8,7,11,gd);A.l(2,13,5,10,hilt);A.l(3,13,5,11,hilt)})}
function shield(rim,face,crest,fn){return mk(16,16,A=>{A.e(8,8.5,5.5,6,rim);A.e(8,8.5,4.2,4.8,face);if(crest)A.e(8,8.5,1.6,1.6,crest);if(fn)fn(A)})}
function herb(c,f){return mk(16,16,A=>{A.e(5.5,9.5,2,4,c);A.e(10.5,9.5,2,4,c);A.e(8,7.5,2,4.5,c);A.r(8,11,1,4,'#3a6a2a');if(f)A.e(8,4,1.6,1.6,f)})}
function scroll(c){return mk(16,16,A=>{A.r(3,5,10,6,'#f2e6c2');A.r(2,4,2,8,'#8a5a32');A.r(12,4,2,8,'#8a5a32');A.r(7,5,2,6,c);A.r(4,7,2,1,'#b8a880');A.r(10,8,1,1,'#b8a880')})}
function staff(c){return mk(16,16,A=>{A.l(3,14,10,5,'#8a5a32');A.l(4,14,11,5,'#6a4228');A.e(12,3.6,2.4,2.4,c);A.p(12,3,'#fff')})}
const ISPR={
 onigiri:mk(16,16,A=>{for(let y=3;y<13;y++){const hw=Math.round((y-2)*.55)+1;A.r(8-hw,y,hw*2,1,'#fbfaf4')}A.r(6,10,4,3,'#1f3a2a');A.p(7,5,'#fff')}),
 bento:mk(16,16,A=>{A.r(2,4,12,9,'#c8342c');A.r(2,4,12,2,'#2a1a1a');A.r(3,7,4,4,'#fbfaf4');A.p(5,8,'#c8342c');A.r(8,7,2,2,'#f0c040');A.r(11,7,2,4,'#5aa83a');A.r(8,10,2,1,'#e88a4a')}),
 yakusou:herb('#4aa83a'),otogiri:herb('#2a9a8a','#f0d040'),chikara:herb('#5aa83a','#e04030'),shiawase:herb('#6ac04a','#ffe060'),
 bou:sword('#b07a44','#8a5a2e','#5a3a1e','#8a5a2e'),dou:sword('#d8dde4','#a8b0bc','#3a2a4a','#c8a040'),
 mikazuki:mk(16,16,A=>{A.l(2,14,10,6,'#8a5a32');A.l(3,14,11,6,'#6a4228');A.l(10,6,13,2,'#e4e8ee');A.l(11,6,14,3,'#e4e8ee');A.p(10,5,'#e4e8ee')}),
 iyashi:sword('#f8b8cc','#e890a8','#3a2a4a','#f0d050'),katana:sword('#e8ecf2','#b0b8c4','#2a2a3a','#2a2a3a'),dragonk:sword('#ffe070','#d8a830','#7a1e14','#c8342c'),
 yari:mk(16,16,A=>{A.l(2,14,11,5,'#8a5a32');A.l(3,14,12,5,'#6a4228');A.l(11,5,14,2,'#e4e8ee');A.p(12,3,'#e4e8ee');A.p(13,4,'#e4e8ee');A.r(10,5,2,2,'#c8342c')}),
 hayabusa:sword('#e8f4ff','#8ab8e8','#2a3a6a','#4a8ad8'),oonata:mk(16,16,A=>{A.l(2,14,7,9,'#5a3a1e');A.r(7,3,6,7,'#c9d3de');A.r(7,3,6,1,'#e8ecf2');A.r(12,3,1,7,'#8a92a0')}),
 muramasa:sword('#f0e8f4','#a878b8','#1a1a1a','#8a2a6a'),kusanagi:sword('#d8fff0','#6ad8b0','#7a5a1e','#f0c030'),
 kitate:shield('#8aa84a','#b8d06a',null,A=>{A.r(6,4,1,10,'#6a8a3a');A.r(9,4,1,10,'#6a8a3a')}),doutate:shield('#6a4228','#a8784a','#e8d8a0'),
 haramochi:shield('#8a5a32','#f4f0e6',null,A=>{for(let y=6;y<11;y++){const hw=Math.round((y-5)*.6)+1;A.r(8-hw,y,hw*2,1,'#fbfaf4')}A.r(7,9,2,2,'#1f3a2a')}),
 nusumi:shield('#3a3a4a','#5a6a8a','#f0c040'),togetate:shield('#5a5a64','#8a8a96',null,A=>{A.p(8,1,'#c9d3de');A.p(2,8,'#c9d3de');A.p(14,8,'#c9d3de');A.p(8,15,'#c9d3de');A.p(8,8,'#c9d3de')}),
 hagatate:shield('#6a6e7a','#b0b6c2','#e8ecf2'),honoyoke:shield('#7a1e14','#d8402e',null,A=>{A.e(8,9,2,2.5,'#ffc94a');A.p(8,6,'#ffc94a')}),
 omotate:shield('#3a3a44','#6a6e7a',null,A=>{A.r(5,7,2,2,K);A.r(9,7,2,2,K);A.r(6,11,4,1,K);A.p(5,5,'#f0d050');A.p(10,5,'#f0d050')}),
 kagami:shield('#c8a040','#e8f4ff',null,A=>{A.p(6,6,'#fff');A.p(7,5,'#fff');A.e(8,9,2,2.4,'#bfe8ff')}),kooritate:shield('#5a80a0','#c0e0f2','#ffffff'),
 uroko:shield('#2a7a4a','#4ab86a',null,A=>{for(let y=5;y<13;y+=2)for(let x=5+(y%4?1:0);x<12;x+=2)A.p(x,y,'#2a7a4a')}),yata:shield('#f0c030','#fff8e0',null,A=>{A.e(8,8.5,2.4,2.4,'#ffe070');A.p(7,7,'#fff')}),
 ya:mk(16,16,A=>{A.l(3,13,12,4,'#c8a070');A.r(12,3,2,2,'#c9d3de');A.p(13,2,'#c9d3de');A.p(14,3,'#c9d3de');A.r(2,12,2,2,'#f4f0e6');A.p(4,13,'#c8342c')}),
 akari:scroll('#f0c040'),nemuri:scroll('#8a64c0'),kaminari:scroll('#40a0f0'),tsuyoku:scroll('#c8342c'),mamori:scroll('#2c6a4a'),warp:scroll('#3ab0a0'),dasshutsu:scroll('#e8803a'),
 fuki:staff('#9ad8f0'),kana:staff('#f0d040'),ika:staff('#ffe070'),basho:staff('#c890e8'),
 otakara:mk(16,16,A=>{A.r(3,2,10,7,'#c8342c');A.r(3,2,10,1,'#f0c840');A.r(3,8,10,1,'#f0c840');A.e(8,5.5,1.6,1.6,'#f0c840');A.r(7,9,2,6,'#8a5a32');A.p(5,4,'#f88a7a')}),
 gold:mk(16,16,A=>{A.e(8,8.5,4.5,6,'#f0c840');A.e(8,8.5,3.2,4.8,'#e0b030');A.r(6,6,4,1,'#b88a1a');A.r(6,9,4,1,'#b88a1a');A.r(6,12,4,1,'#b88a1a');A.p(6,4,'#fff8c0')}),
 gousei:mk(16,16,A=>{A.e(8,10,5.5,4.6,'#a8683a');A.r(5,3,6,3,'#a8683a');A.r(4,3,8,1,'#c8884a');A.e(8,10,3.6,2.4,'#f2e6c2');A.r(6,9,4,1,'#c8342c');A.p(5,8,'#d89a5a');A.p(4,11,'#8a5028')}),
 bundle:mk(16,16,A=>{A.e(8,10,5,4,'#3c8a5a');A.e(8,5,2.4,1.6,'#3c8a5a');A.p(6,9,'#fff');A.p(10,11,'#fff');A.p(8,12,'#fff')})};
const FXSPR={arrow:ISPR.ya,
 fire:mk(16,16,A=>{A.e(8,10,4,4,'#ff7a2a');A.e(8,6,2.4,3.4,'#ff7a2a');A.e(8,10.4,2.2,2.4,'#ffd050')}),
 mizu:mk(16,16,A=>{A.e(8,9,3.4,4,'#4aa8e8');A.e(8,5,1.6,2,'#4aa8e8');A.p(7,8,'#bfe8ff')}),
 ice:mk(16,16,A=>{A.l(4,12,12,4,'#bfe8ff');A.l(5,12,12,5,'#e8f8ff');A.l(4,11,11,4,'#8ac4ee')}),
 kaze:mk(16,16,A=>{A.e(8,8,6,3.4,'#bfe8ff');A.e(8,8,3.4,1.6,'#ffffff');A.p(3,5,'#bfe8ff');A.p(13,11,'#bfe8ff')}),
 spark:mk(16,16,A=>{A.r(7,2,2,12,'#fff6a0');A.r(2,7,12,2,'#fff6a0');A.r(6,6,4,4,'#fff')}),
 bolt:mk(16,16,A=>{A.l(10,1,6,7,'#ffe040');A.l(11,1,7,7,'#ffe040');A.r(6,7,5,1,'#ffe040');A.l(10,8,6,14,'#ffe040');A.l(9,8,5,14,'#ffe040')})};
const ICON={};
const ich=k=>{if(!ICON[k])ICON[k]=ISPR[k].toDataURL();return `<img class="ic" alt="" src="${ICON[k]}">`};

// --- ちけい ---
const THEMES=[
 {name:'いわのどうくつ',bg:'#120c08',fl:['#c9a874','#b8955f','#d8bb88','#a88552'],wt:['#5e4430','#4a3424','#7a5a40'],wf:['#8a6a48','#6e5236','#a8845a']},
 {name:'たけやぶ',bg:'#0a140c',fl:['#8a9a5a','#7a8a4a','#9aaa6a','#6a7a3a'],wt:['#22402a','#1a3220','#2f5a38'],wf:['#5a9a4a','#3e7a36','#8ac46a']},
 {name:'おにのしろ',bg:'#0c0c14',fl:['#a87a48','#946838','#b88a58','#7a5430'],wt:['#4b5060','#3a3e4c','#5e6476'],wf:['#efe8d8','#d8d0bc','#2a2a2a']},
 {name:'こおりのどうくつ',bg:'#0a1018',fl:['#cfe4f0','#b8d4e6','#e6f2f8','#9cc0d8'],wt:['#3a5a7a','#2a4660','#5a80a0'],wf:['#8ab8d8','#6a98bc','#c0e0f2'],st:0},
 {name:'よみのくに',bg:'#140608',fl:['#5a3036','#4a262c','#6a3a40','#ff6a2a'],wt:['#2a1418','#1a0c10','#3e2026'],wf:['#4a2228','#341a1e','#c83a2a'],st:0}];
function tileSet(th,ti){const T={fl:[],top:[],face:[]},sti=th.st??ti;
 for(let v=0;v<4;v++){const R=rng(ti*1000+v*77+13);
  T.fl.push(mk(16,16,A=>{const c=th.fl;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const r=R();A.p(x,y,r<.12?c[1]:r<.18?c[2]:c[0])}
   if(sti===0){A.p(3+v*3,5,c[3]);A.p(11-v,11,c[3]);A.p(12-v,11,c[2])}
   if(sti===1){A.p(2+v*3,4,'#6a9a3a');A.p(3+v*3,3,'#6a9a3a');A.p(10,12-v,'#b8a050')}
   if(sti===2){for(let y=3;y<16;y+=4)A.r(0,y,16,1,c[3]);A.r((v*5)%14,1,1,2,c[3]);A.r((v*7+4)%14,9,1,3,c[3])}},1));
  T.top.push(mk(16,16,A=>{const c=th.wt;
   if(sti===0){A.r(0,0,16,16,c[0]);for(let y=0;y<16;y+=4){A.r(0,y,16,1,c[1]);const o=(y/4)%2?4:0;for(let x=o;x<16;x+=8)A.r(x,y,1,4,c[1]);A.p(o+2,y+1,c[2])}}
   if(sti===1){A.r(0,0,16,16,c[0]);for(const sx of[1,6,11]){A.r(sx+(v%2),0,3,16,c[2]);A.r(sx+(v%2),0,1,16,c[1]);A.r(sx+(v%2),4+v*2,3,1,c[1])}}
   if(sti===2){A.r(0,0,16,16,c[0]);for(let y=0;y<16;y+=4){for(let x=(y/4)%2?2:0;x<16;x+=4){A.r(x,y,3,3,c[2]);A.r(x,y+2,3,1,c[1])}}}},1));
  T.face.push(mk(16,16,A=>{const c=th.wf,t=th.wt;
   if(sti===0){A.r(0,0,16,16,c[0]);A.r(0,0,16,4,t[0]);A.r(0,3,16,1,t[1]);for(let y=4;y<16;y+=4){A.r(0,y,16,1,c[1]);const o=(y/4)%2?5:1;for(let x=o;x<16;x+=8)A.r(x,y,1,4,c[1]);A.r(o+1,y+1,2,1,c[2])}A.r(0,15,16,1,'#3a2818')}
   if(sti===1){A.r(0,0,16,16,'#1a3220');for(const sx of[0,5,10]){A.r(sx+(v%2),0,4,16,c[0]);A.r(sx+(v%2),0,1,16,c[1]);A.r(sx+(v%2)+2,0,1,16,c[2]);A.r(sx+(v%2),5+v,4,1,c[1]);A.r(sx+(v%2),12-v,4,1,c[1])}}
   if(sti===2){A.r(0,0,16,16,c[0]);A.r(0,0,16,3,t[0]);A.r(0,3,16,2,c[2]);A.r(0,13,16,3,c[2]);A.r(v%2?3:11,5,2,8,c[2]);A.r(1,7,1,1,c[1]);A.r(13,9,1,1,c[1])}},1))}
 return T}
const TILES=THEMES.map((th,i)=>tileSet(th,i));
const STAIRS=mk(16,16,A=>{A.r(1,1,14,14,'#3a2414');for(let k=0;k<4;k++){A.r(2+k,2+k*3,12-k*2,3,k%2?'#a8784c':'#c89462');A.r(2+k,4+k*3,12-k*2,1,'#6a4428')}},1);
const TRAPS={};for(const[k,c]of[['otoshi','#3a2a2a'],['nemu','#8a64c0'],['toge','#c9d3de'],['hara','#e8a040'],['tobi','#40b0a0']])TRAPS[k]=mk(16,16,A=>{A.e(8,8.5,5,4,'#c8342c');A.e(8,8.5,3,2.2,c)});

// --- むらの え ---
const TT={};
{const g1=rng(5);TT[',']=[0,1,2,3].map(v=>mk(16,16,A=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const r=g1();A.p(x,y,r<.1?'#6aaf4a':r<.16?'#8ed06a':'#7cc25a')}if(v===1){A.p(4,9,'#4a8f3a');A.p(5,8,'#4a8f3a');A.p(6,9,'#4a8f3a')}if(v===2){A.p(11,5,'#fff');A.p(12,6,'#ff9ab8')}},1));
 TT['.']=[0,1].map(v=>mk(16,16,A=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const r=g1();A.p(x,y,r<.12?'#d0b880':r<.16?'#f0e0b0':'#e2cf9a')}A.p(4+v*6,6,'#b8a070');A.p(5+v*6,6,'#c8b080')},1));
 TT.R=[0,1].map(v=>mk(16,16,A=>{A.r(0,0,16,16,'#7a7c86');for(let y=0;y<16;y+=5){A.r(0,y,16,1,'#5a5c66');A.r((y*3+v*5)%14,y,1,5,'#5a5c66');A.r((y*3+v*5)%14+2,y+1,3,1,'#9a9ca6')}},1));}
const TREE=mk(16,16,A=>{A.r(7,11,2,4,'#7a5333');A.e(8,7,6.5,5,'#2f6a3a');A.e(6,5,3,2.4,'#3f8a4a');A.e(11,8,2.6,2,'#3f8a4a');A.p(5,4,'#5aa85a')});
const SAKURA=mk(16,16,A=>{A.r(7,10,2,5,'#7a5333');A.e(8,6.5,6.5,5,'#f4a8c0');A.e(6,5,3,2.4,'#fcc8d8');A.p(10,8,'#fff');A.p(4,7,'#fff');A.p(12,4,'#e88aa8')});
const WELL=mk(16,16,A=>{A.r(3,2,10,2,'#5a3a24');A.r(4,4,1,6,'#7a5333');A.r(11,4,1,6,'#7a5333');A.e(8,11.5,5.5,3,'#8a8c96');A.e(8,11,3.6,1.6,'#2b5f90')});
const CAVE=mk(16,16,A=>{A.e(8,13,6.5,9,'#120c08')},1);
const TORII=mk(32,32,A=>{A.r(1,3,30,3,'#2a2222');A.r(3,6,26,2,'#d8402e');A.r(5,11,22,2,'#d8402e');A.r(7,6,3,26,'#d8402e');A.r(22,6,3,26,'#d8402e');A.r(14,7,4,4,'#2a2222');A.r(6,29,5,3,'#2a2222');A.r(21,29,5,3,'#2a2222');A.r(0,2,3,2,'#2a2222');A.r(29,2,3,2,'#2a2222')});
function house(kind){return mk(48,32,A=>{
 const roof=kind==='kura'?'#3a3e4c':'#4b5468',roofL=kind==='kura'?'#5a5f70':'#6a7488';
 for(let y=0;y<12;y++){const ins=Math.max(0,6-y);A.r(1+ins,y,46-ins*2,1,y%3===2?roofL:roof)}A.r(0,11,48,2,'#2a2a34');
 if(kind==='shop'||kind==='yado'){A.r(3,13,42,18,'#e9dcc0');A.r(3,13,2,18,'#6a4a2a');A.r(43,13,2,18,'#6a4a2a');A.r(23,13,2,18,'#6a4a2a');A.r(3,29,42,2,'#5a3a20');
  A.r(8,15,12,8,'#2c3f7a');A.r(13,15,1,8,'#1c2c5a');A.e(14,19,2.4,2.4,'#f4f0e6');A.r(8,23,12,7,'#3a2a20');
  A.r(27,15,14,6,'#8a5a32');A.r(29,16,10,4,'#f2e6c2');A.r(28,23,12,6,'#c8a060');A.r(30,24,3,2,'#c8342c');A.r(35,24,3,2,'#5aa83a');A.r(19,2,10,6,'#8a5a32');A.r(21,3,6,4,'#f2e6c2')}
 if(kind==='kura'){A.r(4,13,40,18,'#f4f1e8');for(let y=24;y<31;y+=3)for(let x=4;x<44;x+=3){A.r(x,y,2,2,'#3a3e4c')}A.r(4,23,40,1,'#3a3e4c');A.r(19,14,10,16,'#3a3e4c');A.r(20,15,8,15,'#5a5f70');A.r(23,20,2,2,'#c8a040');A.r(8,15,5,5,'#2a2a2a');A.r(35,15,5,5,'#2a2a2a');A.e(24,6,2.5,2.5,'#f4f1e8')}
 if(kind==='smith'){A.r(3,13,42,18,'#7a5434');for(let x=3;x<45;x+=5)A.r(x,13,1,18,'#5a3a22');A.r(16,17,14,14,'#1a1210');A.e(23,26,5,3,'#ff8a2a');A.e(23,27,3,1.6,'#ffd050');A.r(35,0,5,10,'#5a5f6e');A.r(35,0,5,1,'#3a3e4c');A.r(6,22,7,3,'#3a3a44');A.r(8,25,3,4,'#3a3a44')}
},kind==='x')}
const HSPR={shop:house('shop'),kura:house('kura'),smith:house('smith'),yado:house('yado')};
{const c=HSPR.yado.getContext('2d');c.fillStyle='#c8342c';c.fillRect(8,15,12,8);c.fillStyle='#9a2018';c.fillRect(13,15,1,8);c.fillStyle='#f4f0e6';c.fillRect(13,18,2,2);c.fillRect(12,19,4,1);c.fillStyle='#4a2a1a';c.fillRect(27,15,14,6);c.fillStyle='#f2e6c2';c.fillRect(29,16,10,4);c.fillStyle='#c8342c';c.fillRect(31,17,2,2);c.fillRect(35,17,2,2)}

// ============ ダンジョン生成 ============
function calcRoomAt(rooms){const r=new Int16Array(W*H).fill(-1);rooms.forEach((R,i)=>{for(let y=R.y;y<R.y+R.h;y++)for(let x=R.x;x<R.x+R.w;x++)r[y*W+x]=i});return r}
function genFloor(f){
 const map=new Uint8Array(W*H),cols=4,rows=3,cw=15,chh=14;
 let cells;
 do{cells=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const room=Math.random()<.8;let w,h,x,y;
  if(room){w=rnd(5,cw-4);h=rnd(4,chh-4);x=c*cw+rnd(2,cw-w-2);y=r*chh+rnd(2,chh-h-2)}
  else{w=1;h=1;x=c*cw+rnd(3,cw-4);y=r*chh+rnd(3,chh-4)}
  cells.push({x,y,w,h,room,c,r})}}while(cells.filter(c=>c.room).length<6);
 const carve=(x1,y1,x2,y2)=>{for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)map[y*W+x]=1};
 for(const C of cells)carve(C.x,C.y,C.x+C.w-1,C.y+C.h-1);
 const id=(c,r)=>r*cols+c,edges=new Set(),seenC=new Set([0]),st=[0];
 while(st.length){const cur=st[st.length-1],c=cur%cols,r=(cur/cols)|0;
  const nb=[[c+1,r],[c-1,r],[c,r+1],[c,r-1]].filter(([a,b])=>a>=0&&a<cols&&b>=0&&b<rows&&!seenC.has(id(a,b)));
  if(!nb.length){st.pop();continue}
  const [a,b]=pick(nb),n=id(a,b);seenC.add(n);st.push(n);edges.add(Math.min(cur,n)+'-'+Math.max(cur,n))}
 for(let k=0;k<4;k++){const c=rnd(0,cols-1),r=rnd(0,rows-1);const o=Math.random()<.5?[c+1,r]:[c,r+1];if(o[0]<cols&&o[1]<rows)edges.add(id(c,r)+'-'+id(o[0],o[1]))}
 for(const e of edges){const [ai,bi]=e.split('-').map(Number),A=cells[ai],B=cells[bi];
  if(A.r===B.r){const y1=rnd(A.y,A.y+A.h-1),y2=rnd(B.y,B.y+B.h-1),x1=A.x+A.w-1,x2=B.x,mx=rnd(x1+2,x2-2);carve(x1,y1,mx,y1);carve(mx,y1,mx,y2);carve(mx,y2,x2,y2)}
  else{const x1=rnd(A.x,A.x+A.w-1),x2=rnd(B.x,B.x+B.w-1),y1=A.y+A.h-1,y2=B.y,my=rnd(y1+2,y2-2);carve(x1,y1,x1,my);carve(x1,my,x2,my);carve(x2,my,x2,y2)}}
 const rooms=cells.filter(c=>c.room).map(({x,y,w,h})=>({x,y,w,h}));
 const g={mode:'dun',floor:f,map,rooms,roomAt:calcRoomAt(rooms),seen:new Uint8Array(W*H),items:[],mons:[],traps:[],turn:G&&G.turn||0,reveal:false};
 const used=new Set();
 const spot=(ri)=>{const R=g.rooms[ri];for(let t=0;t<60;t++){const x=rnd(R.x,R.x+R.w-1),y=rnd(R.y,R.y+R.h-1);if(!used.has(y*W+x)){used.add(y*W+x);return{x,y}}}return null};
 const rr=()=>rnd(0,g.rooms.length-1);
 const pr=rr();let sr=rr();if(g.rooms.length>1)while(sr===pr)sr=rr();
 const ps=spot(pr);P.x=ps.x;P.y=ps.y;P.dx=P.x;P.dy=P.y;
 const ss=spot(sr);g.st=f<LAST?ss:null;
 const nItems=rnd(6,9)+(f/8|0);
 for(let i=0;i<nItems;i++){const s=spot(rr());if(!s)continue;
  if(Math.random()<.28)g.items.push({...s,k:'gold',n:rnd(10,30)+f*rnd(4,10)});else g.items.push({...s,...randItem(f)})}
 const nTr=rnd(2,4)+(f/5|0);
 for(let i=0;i<nTr;i++){const s=spot(rr());if(s)g.traps.push({...s,k:pick(['otoshi','nemu','toge','hara','tobi']),shown:false})}
 G=g;
 const nM=4+(f/4|0);
 for(let i=0;i<nM;i++){let ri=rr();if(ri===pr&&g.rooms.length>1)ri=(ri+1)%g.rooms.length;const s=spot(ri);if(s)g.mons.push(mkMon(pickMon(f),s.x,s.y,f))}
 if(f>=3&&f<LAST&&Math.random()<.16&&g.rooms.length>2){
  let hr=rr();for(let t=0;t<10&&(hr===pr||hr===sr);t++)hr=rr();
  if(hr!==pr&&hr!==sr){const R=g.rooms[hr];g.house=hr;const n=Math.min(R.w*R.h-4,7+(f/5|0));
   for(let i=0;i<n;i++){const s=spot(hr);if(!s)break;const m=mkMon(pickMon(f),s.x,s.y,f);m.house=1;g.mons.push(m)}
   for(let i=0;i<4;i++){const s=spot(hr);if(s)g.items.push({...s,...randItem(f)})}}}
 if(BOSSF[f]){const b=spot(sr)||ss;const m=mkMon(BOSSF[f],b.x,b.y,f);m.house=1;g.mons.push(m);g.stHide=ss;g.st=null;g.bossF=1}
 if(f===LAST){const b=spot(sr)||ss;const m=mkMon('boss',b.x,b.y,f);m.house=1;g.mons.push(m);g.items.push({x:ss.x,y:ss.y,k:'otakara'})}
 return g}
function randItem(f){const L=Object.entries(IT).filter(([k,v])=>v.w&&(v.mf||1)<=f);let tot=L.reduce((a,[,v])=>a+v.w,0),r=Math.random()*tot;
 for(const [k,v] of L){r-=v.w;if(r<=0){const it=mkItem(k);if(v.t==='arrow')it.n=rnd(5,12);if(v.t==='staff')it.n=rnd(3,6);if((v.t==='wep'||v.t==='shd')&&Math.random()<.3)it.pl=rnd(1,1+(f/7|0));return it}}
 return {k:'onigiri'}}
function pickMon(f){const L=Object.keys(MD).filter(k=>MD[k].f[0]<=f&&f<=MD[k].f[1]);return pick(L.length?L:['puni'])}
function mkMon(k,x,y,f){const d=MD[k];const hp=Math.round(d.hp*(1+Math.max(0,f-d.f[0])*.03));return{k,x,y,dx:x,dy:y,hp,mhp:hp,dir:[0,1],awake:false,sleep:0,para:0}}

// ============ ちけい ============
const iI=(x,y)=>y*W+x;
const isF=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&G.map[y*W+x]===1;
const monAt=(x,y)=>G.mons.find(m=>m.hp>0&&m.x===x&&m.y===y);
const itemAt=(x,y)=>G.items.find(i=>i.x===x&&i.y===y);
const diagOK=(x,y,dx,dy)=>!(dx&&dy)||(isF(x+dx,y)&&isF(x,y+dy));
function curRoom(){let r=G.roomAt[iI(P.x,P.y)];if(r<0)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=G.roomAt[iI(P.x+dx,P.y+dy)];if(q>=0){r=q;break}}return r}
function computeVis(){if(G.mode!=='dun')return;vis.fill(0);const r=curRoom();
 if(r>=0){const R=G.rooms[r];for(let y=R.y-1;y<=R.y+R.h;y++)for(let x=R.x-1;x<=R.x+R.w;x++)vis[iI(x,y)]=1}
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=P.x+dx,y=P.y+dy;if(x>=0&&y>=0&&x<W&&y<H)vis[iI(x,y)]=1}
 for(let i=0;i<W*H;i++)if(vis[i])G.seen[i]=1;
 for(const it of G.items)if(vis[iI(it.x,it.y)])it.sn=1;
 for(const t of G.traps)if(t.shown&&vis[iI(t.x,t.y)])t.sn=1;
 dirtyMini=true}
function buildDist(){dist.fill(-1);const q=[iI(P.x,P.y)];dist[q[0]]=0;
 for(let h=0;h<q.length;h++){const c=q[h],x=c%W,y=(c/W)|0,d=dist[c];if(d>=60)continue;
  for(const[dx,dy]of N8){const nx=x+dx,ny=y+dy;if(!isF(nx,ny)||!diagOK(x,y,dx,dy))continue;const n=iI(nx,ny);if(dist[n]<0){dist[n]=d+1;q.push(n)}}}}
function randFloorSpot(avoidVis){for(let t=0;t<200;t++){const R=pick(G.rooms),x=rnd(R.x,R.x+R.w-1),y=rnd(R.y,R.y+R.h-1);if((x!==P.x||y!==P.y)&&!monAt(x,y)&&!(avoidVis&&vis[iI(x,y)]))return{x,y}}return null}

// ============ メッセージ・音 ============
let LOG=[],logT;
function msg(t,col){LOG.push({t,col});if(LOG.length>3)LOG.shift();const L=$('#log');L.innerHTML=LOG.map(l=>`<div style="color:${l.col||'#fff'}">${l.t}</div>`).join('');L.classList.add('on');clearTimeout(logT);logT=setTimeout(()=>{L.classList.remove('on');LOG=[]},3800)}
let AC;
function snd(f,d=.08,type='square',v=.06,slide=0,delay=0){if(!soundOn)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.03)}catch(e){}}
const SE={hit:()=>snd(220,.09,'square',.07,-120),hurt:()=>snd(140,.15,'sawtooth',.07,-60),miss:()=>snd(500,.06,'sine',.04,200),get:()=>{snd(880,.06,'square',.04);snd(1320,.08,'square',.04,0,.06)},
 up:()=>[523,659,784,1046].forEach((f,i)=>snd(f,.12,'square',.05,0,i*.1)),stair:()=>[392,330,262].forEach((f,i)=>snd(f,.12,'triangle',.08,0,i*.09)),zap:()=>snd(900,.18,'sawtooth',.05,-700),eat:()=>{snd(300,.05,'triangle',.08);snd(360,.05,'triangle',.08,0,.08)}};
function banner(t){const b=$('#banner');b.textContent=t;b.classList.add('on');clearTimeout(banner.t);banner.t=setTimeout(()=>b.classList.remove('on'),1300)}
function pop(x,y,t,col){POP.push({x,y,t,col,a:0})}
function fx(x0,y0,x1,y1,ic){FX.push({x0,y0,x1,y1,ic,a:0,d:Math.max(.12,Math.hypot(x1-x0,y1-y0)*.035)})}

// ============ プレイヤー ============
const wep=()=>P.inv.find(i=>i.eq&&IT[i.k].t==='wep');
const shd=()=>P.inv.find(i=>i.eq&&IT[i.k].t==='shd');
const atkP=()=>2+Math.floor(P.lv*1.2)+Math.floor(P.str/2)+(wep()?IT[wep().k].v+(wep().pl||0):0);
// いまの そうびと くらべて どれだけ かわるか。そうびちゅうの ものや ぶき・たて いがいは null
const gearPow=g=>g?IT[g.k].v+(g.pl||0):0;
function gearDiff(it){if(!isGear(it)||it.eq)return null;const t=IT[it.k].t,cur=t==='wep'?wep():shd();
 return{lab:t==='wep'?'こうげき':'ぼうぎょ',d:gearPow(it)-gearPow(cur),cur}}
const diffTxt=d=>d.d>0?`${d.lab} +${d.d}`:d.d<0?`${d.lab} −${-d.d}`:`${d.lab} ±0`;
const diffCls=d=>d.d>0?'up':d.d<0?'dn':'eq';
const DIFF_COL={up:'#7dff9a',dn:'#ff8a8a',eq:'#c8cbe0'};
const diffChip=it=>{const d=gearDiff(it);return d?`<i class="cmp ${diffCls(d)}">${diffTxt(d)}</i>`:''};
const diffMsg=it=>{const d=gearDiff(it);return d?` <span style="color:${DIFF_COL[diffCls(d)]}">（いまより ${diffTxt(d)}）</span>`:''};
function diffInfo(it){const d=gearDiff(it);if(!d)return '';
 const was=d.cur?`いまの ${iname(d.cur)} より`:`${d.lab==='こうげき'?'ぶき':'たて'}を そうびしていないので`;
 return `<p class="desc">${was}<br><i class="cmp big ${diffCls(d)}">${diffTxt(d)}</i>${d.d>0?' つよくなる':d.d<0?' よわくなる':' かわらない'}</p>`}
const defP=()=>(shd()?IT[shd().k].v+(shd().pl||0):0)+Math.floor(P.lv/4);
function gainExp(e){P.exp+=e;let up=false;while(P.exp>=need(P.lv+1)){P.lv++;const u=rnd(3,5);P.mhp+=u;P.hp+=u;up=true;msg(`レベル ${P.lv} に あがった！`,'#ffe066')}if(up){lvupFanfare();banner('レベル '+P.lv+'！')}}
function hurtP(dm,src){P.hp-=dm;pop(P.x,P.y,dm,'#ff5555');shake=.25;SE.hurt();msg(`${src}の こうげき！ ${dm}の ダメージ`,'#ffb3b3')}
function bump(e,tx,ty){e.bx=sgn(tx-e.x)*.35;e.by=sgn(ty-e.y)*.35}

function pickupHere(manual){const it=itemAt(P.x,P.y);if(!it){if(manual)msg('あしもとには なにも ない');return false}
 if(it.k==='gold'){S.gold+=it.n;G.items.splice(G.items.indexOf(it),1);msg(`${it.n}もん を ひろった`,'#ffe066');SE.get();return true}
 if(it.k==='otakara'){G.items.splice(G.items.indexOf(it),1);win();return true}
 if(IT[it.k].t==='arrow'){const a=P.inv.find(i=>i.k===it.k);if(a){a.n+=it.n;G.items.splice(G.items.indexOf(it),1);msg(`${iname(it)} を ひろった`);SE.get();return true}}
 const {x,y,sn,...o}=it;delete o.eq;const dm=diffMsg(o);if(!addInv(o)){msg(`${iname(it)} に のった (もちものが いっぱい)${diffMsg(it)}`);return false}G.items.splice(G.items.indexOf(it),1);msg(`${iname(o)} を ひろった${dm}`);SE.get();return true}
function dropAt(it,x,y){const ok=(a,b)=>isF(a,b)&&!itemAt(a,b)&&!(G.st&&G.st.x===a&&G.st.y===b);
 if(ok(x,y)){G.items.push({...it,x,y,sn:1});return true}
 for(let r=1;r<=2;r++){const c=[];for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(ok(x+dx,y+dy))c.push([x+dx,y+dy]);if(c.length){const [a,b]=pick(c);G.items.push({...it,x:a,y:b,sn:1});return true}}
 msg(`${iname(it)} は きえてしまった`);return false}

function act(dx,dy){
 if(busy())return;
 if(aim){doAim(dx,dy);return}
 if(!dx&&!dy){if(G.mode==='dun'){endTurn()}return}
 P.dir=[dx,dy];
 if(G.mode==='town'){townMove(dx,dy);return}
 const nx=P.x+dx,ny=P.y+dy,m=monAt(nx,ny);
 if(G.npcs){const n=G.npcs.find(o=>o.x===nx&&o.y===ny);if(n){restTalk(n);return}}
 if(m){if(diagOK(P.x,P.y,dx,dy)||MD[m.k].ghost&&!isF(nx,ny)&&!(dx&&dy)){attackDir(dx,dy);endTurn()}return}
 if(!isF(nx,ny)||!diagOK(P.x,P.y,dx,dy))return;
 P.x=nx;P.y=ny;
 afterStep();endTurn();
}
function afterStep(){
 if(itemAt(P.x,P.y)){pickupHere();stopHold()}
 const tr=G.traps.find(t=>t.x===P.x&&t.y===P.y);if(tr)trap(tr);
 if(G.st&&P.x===G.st.x&&P.y===G.st.y&&P.hp>0){stopHold();setTimeout(stairAsk,120)}
}
function stairAsk(){if(busy())return;dlg(`<h2>かいだん</h2><p>${G.floor+1}かいへ すすむ？</p>`,[['すすむ',()=>goFloor(G.floor+1),'hot'],['まだ',null,'sub']])}
function trap(t){t.shown=true;stopHold();
 const f=G.floor;
 switch(t.k){
  case 'otoshi':msg('おとしあなだ！','#ffb3b3');P.hp-=3;if(P.hp<=0){die('おとしあな');return}lock=true;setTimeout(()=>{lock=false;if(G.mode==='dun'&&G.floor===f&&!G.dead)goFloor(f+1)},350);break;
  case 'nemu':msg('ねむりガスだ！ ぐうぐう…','#ffb3b3');P.sleep=5;break;
  case 'toge':{const d=5+(f/3|0);P.hp-=d;pop(P.x,P.y,d,'#ff5555');SE.hurt();msg(`トゲの ワナ！ ${d}の ダメージ`,'#ffb3b3');if(P.hp<=0)die('トゲの ワナ');break}
  case 'hara':P.full=Math.max(0,P.full-10);msg('はらぺこの ワナ！ おなかが へった','#ffb3b3');break;
  case 'tobi':{const s=randFloorSpot();if(s){P.x=s.x;P.y=s.y;P.dx=P.x;P.dy=P.y}msg('ワープの ワナ！ どこかへ とばされた','#ffb3b3');break}
 }}
function attack(m){const d=MD[m.k];m.awake=true;m.sleep=0;
 if(Math.random()<.07){msg('こうげきは はずれた');SE.miss();return}
 let a=atkP();if(d.dragon&&gearOn('ryu'))a*=2;
 if(gearOn('kai')&&Math.random()<.2){a*=1.5;msg('かいしんの いちげき！','#ffe066')}
 const dm=Math.max(1,Math.round(a*(.85+Math.random()*.3))-d.df);hurtM(m,dm);SE.hit();
 if(gearOn('iya')&&P.hp<P.mhp){const h=Math.max(1,Math.round(dm/5));P.hp=Math.min(P.mhp,P.hp+h);pop(P.x,P.y,'+'+h,'#7dff8a')}}
function attackDir(dx,dy){bump(P,P.x+dx,P.y+dy);const k=N8.findIndex(([a,b])=>a===dx&&b===dy);
 const dirs=gearOn('san')?[N8[(k+7)%8],[dx,dy],N8[(k+1)%8]]:[[dx,dy]];let hit=false;
 for(const[ax,ay]of dirs){const m=monAt(P.x+ax,P.y+ay);if(m&&m.hp>0&&(diagOK(P.x,P.y,ax,ay)||MD[m.k].ghost)){attack(m);if(gearOn('haya')&&m.hp>0)attack(m);hit=true}}
 if(!hit)SE.miss()}
function adjTarget(){if(G.mode!=='dun')return null;const L=[];for(const[dx,dy]of N8){const m=monAt(P.x+dx,P.y+dy);if(m&&m.hp>0&&vis[iI(m.x,m.y)]&&(diagOK(P.x,P.y,dx,dy)||MD[m.k].ghost))L.push({m,d:[dx,dy]})}
 if(!L.length)return null;return L.find(o=>o.d[0]===P.dir[0]&&o.d[1]===P.dir[1])||L.sort((a,b)=>a.m.hp-b.m.hp)[0]}
function lineTarget(){if(G.mode!=='dun')return null;let best=null;for(const[dx,dy]of N8){const r=flyPath(dx,dy,10);if(r.m&&vis[iI(r.m.x,r.m.y)]){const d=Math.max(Math.abs(r.x-P.x),Math.abs(r.y-P.y));if(!best||d<best.n||(d===best.n&&dx===P.dir[0]&&dy===P.dir[1]))best={m:r.m,d:[dx,dy],n:d}}}return best}
function swing(){if(busy())return;if(G.mode!=='dun'){townTalk();return}
 if(G.rest){const n=G.npcs.find(o=>Math.max(Math.abs(o.x-P.x),Math.abs(o.y-P.y))===1);if(n){P.dir=[n.x-P.x,n.y-P.y];restTalk(n)}else msg('だれも いない');return}
 if(aim){const t=lineTarget();if(t)doAim(...t.d);else doAim(P.dir[0],P.dir[1]);return}
 const t=adjTarget();if(t)P.dir=t.d;
 attackDir(...P.dir);endTurn()}
function hurtM(m,dm){m.hp-=dm;m.fl=.25;pop(m.x,m.y,dm,'#fff');if(m.hp<=0)killM(m)}
function killM(m){const d=MD[m.k];m.hp=0;msg(`${d.n}を たおした！ (+${d.ex})`,'#bfe9ff');
 if(m.stolen)dropAt(m.stolen,m.x,m.y);else if(Math.random()<.14)dropAt(randItem(G.floor),m.x,m.y);
 gainExp(d.ex);if(m.k==='boss')msg('おくに なにか ひかっている…！','#ffe066');
 if(d.boss&&m.k!=='boss'){SE.up();banner('ぬしを たおした！');msg(`${d.n}を うちとった！ かいだんが あらわれた！`,'#ffe066');
  if(G.stHide){G.st=G.stHide;G.seen[iI(G.st.x,G.st.y)]=1;dirtyMini=true}
  const L=Object.keys(IT).filter(k=>isGear({k})&&(IT[k].mf||1)<=G.floor+6&&(IT[k].mf||1)>=G.floor-12);const it=mkItem(pick(L.length?L:['katana']));it.pl=rnd(1,3);dropAt(it,m.x,m.y);msg(`${iname(it)}を おとした！`,'#ffe066')}}

// ============ ターン ============
function endTurn(){
 if(G.mode!=='dun'||G.dead)return;
 G.turn++;
if(P.sImm>0)P.sImm--;
 if(!G.rest&&G.turn%(gearOn('hara')?30:15)===0&&P.full>0){P.full--;if(P.full===20)msg('おなかが へってきた…','#ffe066');if(P.full===5)msg('もう ぺこぺこだ！','#ffb3b3');if(P.full===0)msg('おなかが すきすぎて ちからが でない！','#ff8080')}
 if(P.full<=0){P.hp--;if(P.hp<=0){die('うえ');return}}
 else{P.rg+=P.mhp/110;while(P.rg>=1){P.rg--;if(P.hp<P.mhp)P.hp++}}
 computeVis();buildDist();
 for(const m of G.mons.slice()){if(m.hp>0)monTurn(m);if(P.hp<=0){die(MD[m.k].n);return}if(G.mode!=='dun')return}
 G.mons=G.mons.filter(m=>m.hp>0);
 if(!G.rest&&G.turn%40===0&&G.mons.length<6+(G.floor/3|0)){const s=randFloorSpot(true);if(s)G.mons.push(mkMon(pickMon(G.floor),s.x,s.y,G.floor))}
 computeVis();
 const vc=G.mons.filter(m=>vis[iI(m.x,m.y)]).length;if(vc>(G.vc||0))stopHold();G.vc=vc;
 if(G.turn%8===0)save();
 if(P.sleep>0){lock=true;setTimeout(()=>{lock=false;P.sleep--;if(P.sleep===0){msg('めが さめた！ しばらくは ねむくならないぞ');P.sImm=8}endTurn()},280)}
}
function monTurn(m){const d=MD[m.k];
 if(d.slow){m.sc=(m.sc||0)+1;if(m.sc%2===0)return}
 const acts=d.fast?2:1;
 for(let a=0;a<acts;a++){
  if(m.hp<=0||P.hp<=0||G.mode!=='dun')return;
  if(m.para>0){m.para--;return}
  if(m.sleep>0){m.sleep--;return}
  const here=iI(m.x,m.y);
  if(!m.awake){
   if(vis[here]&&(m.house?(curRoom()===G.roomAt[here]&&Math.random()<.45):Math.random()<.55))m.awake=true;
   else{if(!m.house)wander(m);continue}}
  if(m.stolen){flee(m);continue}
  const ddx=P.x-m.x,ddy=P.y-m.y,adj=Math.max(Math.abs(ddx),Math.abs(ddy))===1;
  if(d.fast&&Math.random()<.3){randStep(m);continue}
  if(adj&&(d.ghost||diagOK(m.x,m.y,ddx,ddy))){monAttack(m);continue}
  if(d.rng&&Math.random()<d.rng.p&&inLine(m,d.rng.d)){ranged(m);continue}
  chase(m)}}
function canGo(m,x,y,dx,dy){if(x===P.x&&y===P.y)return false;if(G.mons.some(o=>o!==m&&o.hp>0&&o.x===x&&o.y===y))return false;
 if(MD[m.k].ghost)return x>0&&y>0&&x<W-1&&y<H-1;return isF(x,y)&&diagOK(m.x,m.y,dx,dy)}
function moveM(m,dx,dy){m.x+=dx;m.y+=dy;m.dir=[dx,dy]}
function chase(m){const here=dist[iI(m.x,m.y)];
 if(!MD[m.k].ghost&&here>0){let best=null,bd=here;for(const[dx,dy]of N8){const x=m.x+dx,y=m.y+dy;if(!canGo(m,x,y,dx,dy))continue;const v=dist[iI(x,y)];if(v>=0&&v<bd){bd=v;best=[dx,dy]}}if(best){moveM(m,...best);return}}
 greedy(m,P.x,P.y)}
function greedy(m,tx,ty){const c=N8.map(([dx,dy])=>[dx,dy,Math.max(Math.abs(tx-m.x-dx),Math.abs(ty-m.y-dy))+Math.abs(tx-m.x-dx)*.01+Math.abs(ty-m.y-dy)*.01]).sort((a,b)=>a[2]-b[2]);
 const cur=Math.max(Math.abs(tx-m.x),Math.abs(ty-m.y));
 for(const[dx,dy,v]of c){if(v>cur+.5)break;if(canGo(m,m.x+dx,m.y+dy,dx,dy)){moveM(m,dx,dy);return true}}return false}
function randStep(m){const c=N8.slice().sort(()=>Math.random()-.5);for(const[dx,dy]of c)if(canGo(m,m.x+dx,m.y+dy,dx,dy)){moveM(m,dx,dy);return}}
function wander(m){if(!m.goal||(m.x===m.goal.x&&m.y===m.goal.y)||Math.random()<.02){const R=pick(G.rooms);m.goal={x:rnd(R.x,R.x+R.w-1),y:rnd(R.y,R.y+R.h-1)}}
 if(!greedy(m,m.goal.x,m.goal.y)){if(Math.random()<.5)randStep(m);else m.goal=null}}
function flee(m){let best=null,bd=Math.max(Math.abs(P.x-m.x),Math.abs(P.y-m.y));for(const[dx,dy]of N8){const x=m.x+dx,y=m.y+dy;if(!canGo(m,x,y,dx,dy))continue;const v=Math.max(Math.abs(P.x-x),Math.abs(P.y-y));if(v>bd){bd=v;best=[dx,dy]}}if(best)moveM(m,...best);else randStep(m)}
function inLine(m,r){if(!vis[iI(m.x,m.y)])return false;const dx=P.x-m.x,dy=P.y-m.y;if(!(dx===0||dy===0||Math.abs(dx)===Math.abs(dy)))return false;const n=Math.max(Math.abs(dx),Math.abs(dy));if(n<2||n>r)return false;
 const sx=sgn(dx),sy=sgn(dy);for(let k=1;k<n;k++){const x=m.x+sx*k,y=m.y+sy*k;if(!isF(x,y)||monAt(x,y))return false}return true}
function ranged(m){const d=MD[m.k];m.dir=[sgn(P.x-m.x),sgn(P.y-m.y)];fx(m.x,m.y,P.x,P.y,d.rng.fx);
 if(Math.random()<.15){msg(`${d.n}の こうげきは はずれた`);return}
 if(gearOn('kaga')&&Math.random()<.5){fx(P.x,P.y,m.x,m.y,d.rng.fx);msg(`かがみが はねかえした！`,'#bfe9ff');hurtM(m,Math.round(d.rng.dm*(.9+Math.random()*.2)));return}
 let base=d.rng.dm*(.9+Math.random()*.2);if(d.rng.fx==='fire'&&gearOn('hono'))base/=2;const dm=Math.max(1,Math.round(base-(d.rng.fx==='arrow'?defP():defP()/2)));
 const what={fire:'ほのお',arrow:'や',kaze:'かぜ',mizu:'みずでっぽう',ice:'こおりのいき'}[d.rng.fx]||'じゅつ';P.hp-=dm;pop(P.x,P.y,dm,'#ff5555');shake=.25;SE.hurt();msg(`${d.n}の ${what}！ ${dm}の ダメージ`,'#ffb3b3')}
function monAttack(m){const d=MD[m.k];m.dir=[sgn(P.x-m.x),sgn(P.y-m.y)];bump(m,P.x,P.y);
 if(Math.random()<.12){msg(`${d.n}の こうげき！ でも はずれた`);SE.miss();return}
 if(d.thief&&!m.stolen&&gearOn('nusu')){msg(`${d.n}は ぬすもうとした… でも たてが まもった！`,'#bfe9ff');return}
 if(d.thief&&!m.stolen){const can=P.inv.filter(i=>!i.eq);if(can.length){const it=pick(can);P.inv.splice(P.inv.indexOf(it),1);m.stolen=it;msg(`${d.n}が ${iname(it)}を ぬすんだ！`,'#ffb3b3');
   const s=randFloorSpot(true);if(s){m.x=s.x;m.y=s.y;m.dx=s.x;m.dy=s.y}return}}
 const dm=Math.max(1,Math.round(d.at*(.85+Math.random()*.3))-defP());hurtP(dm,d.n);
 if(gearOn('kae')&&P.hp>0){const r=Math.max(1,Math.round(dm/3));msg(`トゲで ${r} はねかえした`);hurtM(m,r);if(m.hp<=0)return}
 if(d.sl&&Math.random()<.15&&P.hp>0&&!(P.sImm>0)&&!(P.sleep>0)){P.sleep=3;msg('ねむくなって しまった…','#ffb3b3')}}

// ============ どうぐを つかう ============
function useItem(i){const it=P.inv[i],d=IT[it.k];let ok=true;
 switch(d.t){
  case 'food':P.full+=d.v;if(P.full>P.mfull){P.mfull=Math.min(200,P.mfull+(d.v>=100?2:1));P.full=P.mfull;msg(`${d.n}を たべた。さいだいまんぷくが ${P.mfull}に！`)}else msg(`${d.n}を たべた。おいしい！`);SE.eat();break;
  case 'herb':
   if(it.k==='yakusou'||it.k==='otogiri'){const v=it.k==='yakusou'?25:100;if(P.hp>=P.mhp){P.mhp+=it.k==='yakusou'?1:2;P.hp=P.mhp;msg(`さいだいHPが ${P.mhp}に あがった`)}else{P.hp=Math.min(P.mhp,P.hp+v);msg(`${d.n}を のんだ。HPが かいふくした`)}pop(P.x,P.y,'+','#7dff8a')}
   else if(it.k==='chikara'){P.str++;msg(`ちからが ${P.str}に あがった！`)}
   else if(it.k==='shiawase'){P.exp=Math.max(P.exp,need(P.lv+1));gainExp(0)}
   SE.eat();break;
  case 'scroll':if(G.mode!=='dun'){msg('むらでは つかえないよ');return}readScroll(it.k);break;
  default:ok=false}
 if(!ok)return;
 takeOne(i);
 if(G.mode==='dun')endTurn();}
function readScroll(k){
 const vm=()=>G.mons.filter(m=>m.hp>0&&vis[iI(m.x,m.y)]);
 if(k==='akari'){G.reveal=true;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(G.map[iI(x,y)])for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const q=iI(x+dx,y+dy);if(q>=0&&q<W*H)G.seen[q]=1}msg('フロアの ようすが ぜんぶ わかった！');dirtyMini=true}
 else if(k==='nemuri'){const L=vm();L.forEach(m=>m.sleep=10);msg(L.length?'てきは ねむってしまった':'しかし なにも おこらなかった')}
 else if(k==='kaminari'){const L=vm();SE.zap();L.forEach(m=>{fx(P.x,P.y-3,m.x,m.y,'bolt');hurtM(m,25)});if(!L.length)msg('かみなりが なった… でも だれも いない')}
 else if(k==='tsuyoku'){const w=wep();if(w){w.pl=(w.pl||0)+1;msg(`${iname(w)} に なった！`)}else msg('ぶきを そうびしていない…')}
 else if(k==='mamori'){const s=shd();if(s){s.pl=(s.pl||0)+1;msg(`${iname(s)} に なった！`)}else msg('たてを そうびしていない…')}
 else if(k==='dasshutsu'){msg('まきものの ちからで むらへ かえった！','#ffe066');lock=true;setTimeout(()=>{lock=false;if(G.dead)return;toTown();msg('もちものを もちかえった！','#ffe066')},250)}
 else if(k==='warp'){const s=randFloorSpot();if(s){P.x=s.x;P.y=s.y;P.dx=s.x;P.dy=s.y}msg('ひゅーん！ ワープした');computeVis()}
 SE.zap()}
function equip(i){const it=P.inv[i],t=IT[it.k].t;if(it.eq){it.eq=false;msg(`${iname(it)}を はずした`)}else{P.inv.forEach(o=>{if(IT[o.k].t===t)o.eq=false});it.eq=true;msg(`${iname(it)}を そうびした`)}SE.get();if(G.mode==='dun')endTurn()}
function putItem(i){if(G.mode!=='dun'){msg('ここには おけないよ');return}if(itemAt(P.x,P.y)||(G.st&&G.st.x===P.x&&G.st.y===P.y)){msg('ここには おけない');return}const it=P.inv.splice(i,1)[0];it.eq=false;G.items.push({...it,x:P.x,y:P.y,sn:1});msg(`${iname(it)}を おいた`);endTurn()}
function startAim(i,mode){if(G.mode!=='dun'){msg('むらでは できないよ');return}aim={i,mode};$('#aim').classList.add('on')}
function doAim(dx,dy){const a=aim;aim=null;$('#aim').classList.remove('on');if(!dx&&!dy)return;P.dir=[dx,dy];if(a.mode==='zap')zap(a.i,dx,dy);else throwIt(a.i,dx,dy);endTurn()}
function flyPath(dx,dy,max){let x=P.x,y=P.y;for(let s=0;s<max;s++){const nx=x+dx,ny=y+dy;if(!isF(nx,ny)||(s===0&&!diagOK(P.x,P.y,dx,dy)))break;const m=monAt(nx,ny);if(m)return{x:nx,y:ny,m};x=nx;y=ny}return{x,y,m:null}}
function throwIt(i,dx,dy){const it=P.inv[i],d=IT[it.k];let th;
 if(d.t==='arrow'&&it.n>1){it.n--;th={k:it.k,n:1}}else if(stk(it)&&cnt(it)>1){it.n--;th={k:it.k}}else{P.inv.splice(i,1);th={...it,eq:false};delete th.eq}
 const r=flyPath(dx,dy,10);fx(P.x,P.y,r.x,r.y,'i:'+th.k);
 if(r.m&&Math.random()<.88){const md=MD[r.m.k];let dm=d.t==='arrow'?4+rnd(0,3)+(P.lv/4|0):d.t==='wep'?d.v+2+(th.pl||0):d.t==='shd'?d.v:rnd(1,3);
  r.m.awake=true;msg(`${iname(th)}が ${md.n}に あたった`);hurtM(r.m,dm);SE.hit();
  if((d.t==='wep'||d.t==='shd'))dropAt(th,r.x,r.y);return}
 if(r.m)msg(`${iname(th)}は はずれた`);
 dropAt(th,r.x,r.y)}
function zap(i,dx,dy){const it=P.inv[i],d=IT[it.k];
 if(it.n<=0){msg('つえを ふった… しかし なにも おこらなかった');return}
 it.n--;SE.zap();const r=flyPath(dx,dy,12);fx(P.x,P.y,r.x,r.y,'spark');
 if(!r.m){msg('まほうは なにも あたらなかった');return}
 const m=r.m,md=MD[m.k];m.awake=true;
 if(it.k==='ika'){msg(`いかずちが ${md.n}に！`);hurtM(m,rnd(17,24))}
 else if(it.k==='kana'){m.para=20;msg(`${md.n}は うごけなくなった！`)}
 else if(it.k==='basho'){const px=P.x,py=P.y;P.x=m.x;P.y=m.y;m.x=px;m.y=py;msg(`${md.n}と いれかわった`);computeVis()}
 else if(it.k==='fuki'){let n=0;while(n<10&&isF(m.x+dx,m.y+dy)&&!monAt(m.x+dx,m.y+dy)&&!(m.x+dx===P.x&&m.y+dy===P.y)){m.x+=dx;m.y+=dy;n++}msg(`${md.n}を ふきとばした！`);hurtM(m,rnd(5,8))}}

// ============ フロア・むら・おわり ============
function genRest(f){const map=new Uint8Array(W*H),R={x:22,y:15,w:16,h:11};
 for(let y=R.y;y<R.y+R.h;y++)for(let x=R.x;x<R.x+R.w;x++)map[iI(x,y)]=1;
 const houses=[{x:23,y:16,s:'kura'},{x:34,y:16,s:'shop'},{x:23,y:21,s:'yado'},{x:34,y:21,s:'smith'}];
 for(const h of houses)for(let y=h.y;y<h.y+2;y++)for(let x=h.x;x<h.x+3;x++)map[iI(x,y)]=0;
 P.x=30;P.y=24;
 return {mode:'dun',floor:f,map,rooms:[R],roomAt:calcRoomAt([R]),seen:new Uint8Array(W*H).fill(1),items:[],mons:[],traps:[],turn:G&&G.turn||0,reveal:true,rest:true,
  st:{x:30,y:16},houses,npcs:[{x:24,y:18,k:'store'},{x:35,y:18,k:'shop'},{x:24,y:23,k:'inn'},{x:35,y:23,k:'smith'}]}}
function goFloor(f){if(f>LAST)return;G=RESTF.has(f)?genRest(f):genFloor(f);P.dx=P.x;P.dy=P.y;P.sleep=0;aim=null;$('#aim').classList.remove('on');
 if(f>(S.best||0))S.best=f;computeVis();buildDist();G.vc=G.mons.filter(m=>vis[iI(m.x,m.y)]).length;
 banner(f===LAST?'さいかいそう':f+'かい');SE.stair();if(f>1)msg('「お滑りいたす！」','#ffd34d');

 if(f===LAST)msg('ふかい ねむりから なにかが めざめそうだ…','#ffb3b3');
 if(BOSSF[f])msg(`このかいには ぬしの ${MD[BOSSF[f]].n}が いる…。たおさないと かいだんは でてこない！`,'#ffb3b3');
 if(G.rest){banner('やすみのさと');msg('やすみのさとに ついた。ひとやすみ していこう。','#bfe9ff')}
 save();dirtyMini=true}
function enterDungeon(){resetStats();G={turn:0};goFloor(1);msg('おすべり侍「お滑りいたす！」','#ffd34d');banner('お滑りいたす！')}
function toTown(){G={mode:'town'};P.x=6;P.y=3;P.dx=P.x;P.dy=P.y;P.dir=[0,1];P.sleep=0;P.hp=P.mhp;save();banner('むら');dirtyMini=true}
function die(src){if(G.dead)return;G.dead=true;stopHold();lock=false;const f=G.floor;P.inv=[];LS.removeItem(K_G);
 SE.hurt();setTimeout(()=>{dlg(`<h2>ちからつきた…</h2><p>おすべり侍は ${f}かいで ${src}に やられてしまった。</p><p class="desc">そうびも もちものも ぜんぶ なくなった…<br>(おかねと そうこの なかみは ぶじ)<br>これまでの さいこう：${S.best}かい</p>`,[['むらへ もどる',toTown,'hot']])},500)}
function win(){S.clears=(S.clears||0)+1;S.gold+=5000;stopHold();G.dead=true;SE.up();
 setTimeout(()=>dlg(`<h2>うちでのこづちを てにいれた！</h2><p>${LAST}かいの ダンジョンを とうはした！ ごほうび 5000もん。</p><p class="desc">とうは かいすう：${S.clears}かい</p>`,[['むらへ かえる',()=>{G.dead=false;toTown()},'hot']]),500)}
const townT=(x,y)=>(y<0||y>=TH||x<0||x>=TW)?'T':TOWN[y][x];
const npcAt=(x,y)=>NPCS.find(n=>n.x===x&&n.y===y);
function townMove(dx,dy){const nx=P.x+dx,ny=P.y+dy,n=npcAt(nx,ny);if(n){talk(n);return}
 const t=townT(nx,ny);if(!WALK.includes(t))return;if(dx&&dy&&(!WALK.includes(townT(P.x+dx,P.y))||!WALK.includes(townT(P.x,P.y+dy))))return;
 P.x=nx;P.y=ny;if(t==='C'){stopHold();setTimeout(()=>dlg('<h2>ダンジョンの いりぐち</h2><p>ダンジョンに はいる？</p><p class="desc">レベルは 1から。もちものは そのまま もっていくよ。</p>',[['はいる',enterDungeon,'hot'],['やめる',()=>{P.y+=1},'sub']]),120)}}
function restTalk(n){stopHold();if(n.k==='shop')shopMenu('buy');else if(n.k==='store')storeMenu('in');else if(n.k==='smith')smithMenu('forge');
 else dlg('<h2>やどや</h2><p>ようこそ、おすべり侍どの。<br>ここで ひとやすみ していきなされ。</p><p class="desc">「かえる」を えらぶと、もちものを もったまま むらへ もどれるよ。</p>',[['やすむ',()=>{if(G.rested){msg('もう じゅうぶん やすんだ');return}G.rested=true;P.hp=P.mhp;P.full=P.mfull;SE.up();banner('すっきり！');msg('HPも おなかも まんたんに なった！','#7dff8a');save()},'hot'],['かえる',()=>{toTown();msg('もちものを もって むらへ かえった','#ffe066')}],['やめる',null,'sub']])}
function townTalk(){let n=npcAt(P.x+P.dir[0],P.y+P.dir[1])||NPCS.find(o=>Math.max(Math.abs(o.x-P.x),Math.abs(o.y-P.y))===1);if(n){P.dir=[sgn(n.x-P.x),sgn(n.y-P.y)];talk(n)}else msg('ちかくに だれも いない')}
function talk(n){stopHold();if(n.k==='shop')shopMenu('buy');else if(n.k==='store')storeMenu('in');else if(n.k==='smith')smithMenu('forge');else dlg(`<h2>${n.n}</h2><p>${pick(TIPS)}</p><p class="desc">これまでの さいこう：${S.best||0}かい／とうは：${S.clears||0}かい</p>`,[['ありがとう',null]])}

// ============ メニュー ============
function busy(){return !ov.hidden||lock||(G&&G.dead)||!$('#title').hidden}
function closeOv(){ov.hidden=true;ov.innerHTML=''}
function dlg(html,btns){ov.innerHTML=`<div class="card win">${html}<div class="row">${btns.map((b,i)=>`<button data-b="${i}" class="${b[2]||''}">${b[0]}</button>`).join('')}</div></div>`;ov.hidden=false;
 ov.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{const b=btns[+e.dataset.b];closeOv();if(b[1])b[1]()})}
function itemRow(it,i,right,cmp){const ch=(cmp?diffChip(it):'')+sealChips(it);return `<button data-i="${i}">${ich(it.k)}<span>${iname(it)}${ch?'<br>'+ch:''}</span>${it.eq?'<b>E</b>':''}${right?`<span class="r">${right}</span>`:''}</button>`}
function invMenu(){if(busy())return;if(aim){aim=null;$('#aim').classList.remove('on')}
 const rows=P.inv.map((it,i)=>itemRow(it,i,'',1)).join('')||'<div class="none">なにも もっていない</div>';
 ov.innerHTML=`<div class="card win"><h2>もちもの ${P.inv.length}/${INV_MAX}</h2><p class="desc">ちから ${P.str}　こうげき ${atkP()}　ぼうぎょ ${defP()}　まんぷく ${P.full}/${P.mfull}</p><div class="row sm"><button class="sub" data-feet>あしもと</button><button class="sub" data-map>ちず</button></div><div class="list">${rows}</div><div class="row"><button class="sub" data-x>とじる</button></div></div>`;ov.hidden=false;
 ov.querySelector('[data-x]').onclick=closeOv;ov.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>itemActs(+e.dataset.i));
 ov.querySelector('[data-feet]').onclick=()=>{closeOv();feetAct()};ov.querySelector('[data-map]').onclick=()=>{closeOv();mapToggle()}}
function itemActs(i){const it=P.inv[i],d=IT[it.k],b=[];
 if(d.t==='food')b.push(['たべる',()=>useItem(i),'hot']);
 if(d.t==='herb')b.push(['のむ',()=>useItem(i),'hot']);
 if(d.t==='scroll')b.push(['よむ',()=>useItem(i),'hot']);
 if(d.t==='wep'||d.t==='shd')b.push([it.eq?'はずす':'そうびする',()=>equip(i),'hot']);
 if(d.t==='staff')b.push(['ふる',()=>startAim(i,'zap'),'hot']);
 if(d.t==='pot'){b.push(['いれる',()=>potMenu(i),'hot']);b.push(['わる',()=>breakPot(i)])}
 b.push([d.t==='arrow'?'うつ':'なげる',()=>startAim(i,'throw')]);
 b.push(['おく',()=>putItem(i)]);
 b.push(['すてる',()=>dlg(`<h2>すてる？</h2><p>${iname(it)}を すてるよ。<br>もう もどってこないよ。</p>`,[['すてる',()=>{P.inv.splice(P.inv.indexOf(it),1);msg(`${iname(it)}を すてた`);save()},'hot'],['やめる',()=>itemActs(P.inv.indexOf(it)),'sub']])]);
 b.push(['もどる',invMenu,'sub']);
 dlg(`<h2 class="big-ic">${ich(it.k)} ${iname(it)}</h2><p class="desc">${d.d}</p>${diffInfo(it)}${sealInfo(it)}${d.t==='pot'?`<p class="desc">なかみ：${(it.c||[]).length?it.c.map(c=>iname(c)).join('、'):'からっぽ'}</p>`:''}`,b)}
function shopMenu(tab){const list=tab==='buy'?SHOP.map(k=>({k,n:IT[k].t==='arrow'?10:IT[k].t==='staff'?4:IT[k].t==='pot'?3:undefined})):P.inv;
 const rows=list.map((it,i)=>itemRow(it,i,(tab==='buy'?(IT[it.k].t==='arrow'?IT[it.k].pr*10:IT[it.k].pr):sellPrice(it))+'もん',1)).join('')||'<div class="none">うれるものが ない</div>';
 ov.innerHTML=`<div class="card win"><h2>みせ</h2><div class="tabs"><button data-t="buy" class="${tab==='buy'?'on':''}">かう</button><button data-t="sell" class="${tab==='sell'?'on':''}">うる</button></div><p>おかね <span class="gold">${S.gold}もん</span>　もちもの ${P.inv.length}/${INV_MAX}</p><div class="list">${rows}</div><div class="row"><button class="sub" data-x>さようなら</button></div></div>`;ov.hidden=false;
 ov.querySelector('[data-x]').onclick=()=>{closeOv();save()};ov.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>shopMenu(e.dataset.t));
 ov.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const it=list[+e.dataset.i];
  if(tab==='buy'){const pr=IT[it.k].t==='arrow'?IT[it.k].pr*10:IT[it.k].pr;if(S.gold<pr){toastOv('おかねが たりないよ');return}if(P.inv.length>=INV_MAX&&!(STK(IT[it.k].t)&&P.inv.some(i=>i.k===it.k))){toastOv('もちものが いっぱいだよ');return}
   S.gold-=pr;const o=mkItem(it.k);if(it.n)o.n=it.n;addInv(o);SE.get()}
  else{S.gold+=sellPrice(it);takeOne(P.inv.indexOf(it));SE.get()}
  save();shopMenu(tab)})}
function sealInfo(it){if(!isGear(it))return '';const s=seals(it);
 return `<p class="desc">とくせい 〔${s.length}/${slots(it)}〕${s.length?'':'：なし'}</p>`+s.map(k=>`<p class="desc"><i class="chip">${SEAL[k].n}</i> ${SEAL[k].d}</p>`).join('')}
const forgeCost=it=>150*((it.pl||0)+1);
const SYN_COST=300;
function smithMenu(tab,base){
 const gear=P.inv.map((it,i)=>[it,i]).filter(([it])=>isGear(it));
 let head='',rows='';
 if(tab==='forge'){head='ぶきや たてを きたえて つよくするよ（+25まで）';
  rows=gear.map(([it,i])=>itemRow(it,i,(it.pl||0)>=25?'さいだい':forgeCost(it)+'もん')).join('')}
 else if(base===undefined){head='まず「もと」に する ぶき・たてを えらんでね。ざいりょうの つよさと とくせいが もとに うつるよ。';
  rows=gear.map(([it,i])=>itemRow(it,i,'もと')).join('')}
 else{const B=P.inv[base];head=`もと：${ich(B.k)} ${iname(B)}<br>つぎに「ざいりょう」を えらんでね（${SYN_COST}もん・ざいりょうは なくなるよ）`;
  rows=gear.filter(([it,i])=>i!==base&&IT[it.k].t===IT[B.k].t).map(([it,i])=>itemRow(it,i,'ざいりょう')).join('')}
 ov.innerHTML=`<div class="card win"><h2>かじや</h2><div class="tabs"><button data-t="forge" class="${tab==='forge'?'on':''}">きたえる</button><button data-t="syn" class="${tab==='syn'?'on':''}">ごうせい</button></div><p>おかね <span class="gold">${S.gold}もん</span></p><p class="desc">${head}</p><div class="list">${rows||'<div class="none">えらべる ものが ない（もちものに いれてきてね）</div>'}</div><div class="row">${base!==undefined?'<button class="sub" data-back>もどる</button>':''}<button class="sub" data-x>とじる</button></div></div>`;ov.hidden=false;
 ov.querySelector('[data-x]').onclick=()=>{closeOv();save()};
 const bk=ov.querySelector('[data-back]');if(bk)bk.onclick=()=>smithMenu('syn');
 ov.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>smithMenu(e.dataset.t));
 ov.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const i=+e.dataset.i,it=P.inv[i];
  if(tab==='forge'){if((it.pl||0)>=25)return;const c=forgeCost(it);if(S.gold<c){toastOv('おかねが たりないよ');return}S.gold-=c;it.pl=(it.pl||0)+1;SE.up();save();smithMenu('forge')}
  else if(base===undefined)smithMenu('syn',i);
  else synthAsk(base,i)})}
function synthResult(B,M){const s=[...seals(B)],over=[];for(const k of seals(M)){if(s.includes(k))continue;if(s.length<slots(B))s.push(k);else over.push(k)}return{pl:Math.min(99,(B.pl||0)+(M.pl||0)),s,over}}
function synthAsk(bi,mi){const B=P.inv[bi],M=P.inv[mi],r=synthResult(B,M);
 const prev={...B,pl:r.pl,s:r.s};
 dlg(`<h2>ごうせい する？</h2><p>${ich(B.k)} ${iname(B)}<br>＋ ${ich(M.k)} ${iname(M)}</p><p>↓</p><p><b>${ich(B.k)} ${iname(prev)}</b></p>${sealInfo(prev)}${r.over.length?`<p class="desc" style="color:#c0392b">わくが たりなくて ${r.over.map(k=>SEAL[k].n).join('・')} は はいらない</p>`:''}<p>${SYN_COST}もん</p>`,
  [['ごうせい！',()=>{if(S.gold<SYN_COST){dlg('<h2>かじや</h2><p>おかねが たりないよ</p>',[['もどる',()=>smithMenu('syn')]]);return}
   S.gold-=SYN_COST;B.pl=r.pl||undefined;B.s=r.s;P.inv.splice(P.inv.indexOf(M),1);SE.up();save();
   dlg(`<h2>カーン！ できた！</h2><p>${ich(B.k)} <b>${iname(B)}</b></p>${sealInfo(B)}`,[['かじやへ',()=>smithMenu('syn')]])},'hot'],['やめる',()=>smithMenu('syn',bi),'sub']])}
function potMenu(pi){const pot=P.inv[pi];const L=P.inv.map((it,i)=>[it,i]).filter(([it])=>isGear(it));
 ov.innerHTML=`<div class="card win"><h2>${ich('gousei')} どれを いれる？</h2><p class="desc">のこり ${pot.n-pot.c.length}こ ぶん。なかに おなじ しゅるい（ぶき／たて）が あれば、それと ごうせいされるよ。</p><div class="list">${L.map(([it,i])=>itemRow(it,i)).join('')||'<div class="none">いれられる ものが ない</div>'}</div><div class="row"><button class="sub" data-x>やめる</button></div></div>`;ov.hidden=false;
 ov.querySelector('[data-x]').onclick=closeOv;ov.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{closeOv();potPut(pot,P.inv[+e.dataset.i])})}
function potPut(pot,g){const t=IT[g.k].t,base=pot.c.find(x=>IT[x.k].t===t);
 if(!base&&pot.c.length>=pot.n){msg('つぼが いっぱいで はいらない');return}
 P.inv.splice(P.inv.indexOf(g),1);const was=g.eq;delete g.eq;
 if(base){const r=synthResult(base,g);base.pl=r.pl||undefined;base.s=r.s;msg(`つぼの なかで ごうせいされた！ ${iname(base)}`,'#ffd34d');SE.up()}
 else{pot.c.push(g);msg(`${iname(g)}を つぼに いれた`);SE.get()}
 if(was)msg('（そうびが はずれた）');
 if(G.mode==='dun')endTurn();else save()}
function breakPot(i){const pot=P.inv.splice(i,1)[0];msg('つぼを わった！','#ffd34d');SE.hit();
 for(const c of pot.c||[]){if(addInv(c)||(G.mode!=='dun'&&P.inv.push(c))){msg(`${iname(c)}を とりだした`)}else dropAt(c,P.x,P.y)}
 if(G.mode==='dun')endTurn();else save()}
function toastOv(t){const p=ov.querySelector('.card p');if(p){p.textContent=t;p.style.color='#c0392b'}}
function storeMenu(tab){const src=tab==='in'?P.inv:S.store;
 const rows=src.map((it,i)=>itemRow(it,i,'',1)).join('')||'<div class="none">なにも ない</div>';
 ov.innerHTML=`<div class="card win"><h2>そうこ</h2><div class="tabs"><button data-t="in" class="${tab==='in'?'on':''}">あずける</button><button data-t="out" class="${tab==='out'?'on':''}">ひきだす</button></div><p>そうこ ${S.store.length}/${STORE_MAX}　もちもの ${P.inv.length}/${INV_MAX}</p><div class="list">${rows}</div><div class="row"><button class="sub" data-x>とじる</button></div></div>`;ov.hidden=false;
 ov.querySelector('[data-x]').onclick=()=>{closeOv();save()};ov.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>storeMenu(e.dataset.t));
 ov.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const i=+e.dataset.i;
  if(tab==='in'){if(S.store.length>=STORE_MAX){toastOv('そうこが いっぱいだよ');return}const it=P.inv.splice(i,1)[0];delete it.eq;const e=stk(it)&&S.store.find(o=>o.k===it.k);if(e)e.n=cnt(e)+cnt(it);else S.store.push(it)}
  else{if(!addInv(S.store[i])){toastOv('もちものが いっぱいだよ');return}S.store.splice(i,1)}
  SE.get();save();storeMenu(tab)})}

// ============ えがく ============
let DPR=1,VW=0,VH=0,TS=32,last=0;
function resize(){const r=cv.getBoundingClientRect();DPR=Math.min(3,window.devicePixelRatio||1);VW=r.width;VH=r.height;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR)}
new ResizeObserver(resize).observe($('#view'));
const hh=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return (h^(h>>>16))>>>0};
const thi=()=>Math.min(4,((G.floor||1)-1)/10|0);
const img=(s,x,y,w,h,flip)=>{if(flip){X.save();X.translate(x+w,y);X.scale(-1,1);X.drawImage(s,0,0,w,h);X.restore()}else X.drawImage(s,x,y,w,h)};
function shadow(cx,cy,t){X.fillStyle='rgba(0,0,0,.28)';X.beginPath();X.ellipse(cx,cy,t*.3,t*.08,0,0,7);X.fill()}
function txt(s,x,y,size,col){X.font=`${size}px "DotGothic16",monospace`;X.textAlign='center';X.textBaseline='middle';X.lineWidth=Math.max(3,size/5);X.strokeStyle='#000';X.lineJoin='round';X.strokeText(s,x,y);X.fillStyle=col;X.fillText(s,x,y)}
function heroImg(step){const[dx,dy]=P.dir,k=dx?'s':dy<0?'b':'f',f=dx<0;return[HERO[k+(step?'2':'')],f]}
function drawHero(S2,t,tm){const[sx,sy]=S2(P.dx+(P.bx||0),P.dy+(P.by||0));const moving=Math.abs(P.x-P.dx)+Math.abs(P.y-P.dy)>.04;
 const up=moving?Math.floor(tm*10)%2:Math.floor(tm*2)%2,b=up?-t/16:0;shadow(sx+t/2,sy+t*.92,t);const[s,f]=heroImg(moving&&up);img(s,sx,sy+b,t,t,f);
 if(P.sleep>0)txt('Zz',sx+t*.85,sy+t*.05,t*.35,'#fff')}

// ============ BGM（わがっき） ============
const YO=[0,2,5,7,9],IN=[0,1,5,7,8];
const SONGS={
 title:{bpm:76,root:62,sc:YO,tr:[
  ['shaku',0,'4 - - - 3 - 2 - 1 - - - 2 - - - 4 - 5 - 4 - 3 - 2 - - - - - - - 1 - 2 - 4 - 2 - 1 - 0 - -1 - - - 0 - - - - - - - . . . . . . . .'],
  ['koto',-1,'0 2 4 5 4 2 0 2']]},
 town:{bpm:108,root:67,sc:YO,tr:[
  ['shami',0,'0 . 2 . 4 . 2 . 3 . 2 . 1 . 0 . 2 . 4 . 5 . 4 . 3 . 2 . 1 . . . 0 . 2 . 4 . 2 . 3 . 4 . 5 . 6 . 5 . 4 . 2 . 1 . 0 - - - . . . .'],
  ['koto',-2,'0 . . . 2 . . . 3 . . . 2 . . .'],
  ['taiko',0,'x . . . . . x . x . . . . . . .'],['tsuzu',0,'. . . . x . . . . . . . x . x .']]},
 cave:{bpm:84,root:57,sc:IN,tr:[
  ['koto',0,'0 . 1 . 2 . 1 . 0 . 1 . 3 . 2 .'],
  ['shaku',1,'4 - - - 3 - - - 2 - 1 - 2 - - - . . . . . . . . . . . . . . . . 2 - 3 - 4 - 5 - 4 - - - 3 - - - . . . . . . . . . . . . . . . .'],
  ['taiko',0,'x . . . . . . . x . . . . . . .']]},
 bamboo:{bpm:92,root:64,sc:YO,tr:[
  ['shaku',0,'4 - - - 5 - 4 - 2 - - - 1 - - - 2 - 4 - 5 - 7 - 6 - - - - - - - 5 - 4 - 2 - 4 - 2 - 1 - 0 - - - 1 - 2 - 1 - 0 - -1 - - - - - - -'],
  ['koto',-1,'0 4 2 4 0 4 2 4 1 4 3 4 1 4 3 4'],['tsuzu',0,'. . . . x . . . . . . . x . . x']]},
 castle:{bpm:116,root:60,sc:IN,tr:[
  ['shami',0,'0 0 1 . 3 . 2 1 0 . . . 3 2 1 . 0 0 1 . 3 . 5 . 4 3 2 . 1 . . . 5 . 4 . 3 . 2 . 3 . 2 . 1 . 0 . 1 1 2 . 3 . 4 . 3 2 1 . 0 . . .'],
  ['koto',-2,'0 . 0 . 0 . 0 . -1 . -1 . -1 . -1 .'],
  ['taiko',0,'x . . x . . x . x . x . x . . .'],['tsuzu',0,'. . x . . . . . . . x . . . x .']]},
 ice:{bpm:72,root:69,sc:IN,tr:[
  ['bell',1,'0 . . . 2 . . . 4 . . . 3 . . . 2 . . . 1 . . . 0 . . . . . . .'],
  ['koto',0,'0 2 4 2 1 3 5 3']]},
 yomi:{bpm:96,root:50,sc:IN,tr:[
  ['koto',-1,'0 . . . 0 . . . 1 . . . 0 . . .'],
  ['shaku',1,'1 - - - 0 - - - -1 - - - 0 - - - 2 - 1 - 0 - - - 1 - - - - - - -'],
  ['taiko',0,'x . . . x . . . x . . x x . . .']]},
 rest:{bpm:80,root:62,sc:YO,tr:[
  ['koto',0,'0 2 4 2 3 2 1 2 0 2 4 5 4 2 1 2'],
  ['shaku',1,'2 - - - 1 - 0 - 1 - - - - - - - 2 - 4 - 3 - 2 - 1 - - - 0 - - -']]},
 boss:{bpm:140,root:57,sc:IN,tr:[
  ['shami',1,'0 1 0 . 3 2 1 . 0 1 0 . 5 4 3 . 2 3 2 . 5 4 3 . 2 1 0 . -1 . . .'],
  ['koto',-1,'0 0 . 0 0 . 1 . 0 0 . 0 2 . 1 .'],
  ['taiko',0,'x . x . x . x x x . x . x . x x'],['tsuzu',0,'. . . x . . . . . . . x . . x .']]}};
for(const s of Object.values(SONGS))s.tr=s.tr.map(([i,o,p])=>({i,o,p:p.trim().split(/\s+/)}));
let NOISE=null;
function noiseBuf(){if(!NOISE){NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NOISE}
const mf=m=>440*Math.pow(2,(m-69)/12);
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function osc(type,f,t,end,dst){const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(dst);o.start(t);o.stop(end);return o}
function noise(t,len,dst,type,freq){const s=AC.createBufferSource();s.buffer=noiseBuf();const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=freq;s.connect(fl).connect(dst);s.start(t);s.stop(t+len)}
function inst(name,t,f,d,out){const g=AC.createGain();g.connect(out);
 if(name==='koto'){const dec=Math.max(.5,d*1.3);env(g,t,.004,.32,dec);const o=osc('triangle',f*1.012,t,t+dec+.1,g);o.frequency.exponentialRampToValueAtTime(f,t+.04);const g2=AC.createGain();g2.gain.value=.35;g2.connect(g);osc('sine',f*2,t,t+dec,g2)}
 else if(name==='shami'){const dec=Math.min(.35,d+.1);env(g,t,.003,.22,dec);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(3200,t);lp.frequency.exponentialRampToValueAtTime(900,t+dec);lp.connect(g);osc('sawtooth',f,t,t+dec+.05,lp);noise(t,.02,g,'highpass',3000)}
 else if(name==='shaku'){const end=t+d+.18;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(.2,t+.09);g.gain.setValueAtTime(.2,t+Math.max(.1,d-.05));g.gain.exponentialRampToValueAtTime(0.0001,end);
  const o=osc('sine',f,t,end,g);const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.012,t+.35);l.connect(lg).connect(o.frequency);l.start(t);l.stop(end);
  const ng=AC.createGain();ng.gain.value=.035;ng.connect(g);noise(t,d+.15,ng,'bandpass',f*2)}
 else if(name==='bell'){env(g,t,.002,.18,1.6);osc('sine',f,t,t+1.7,g);const g2=AC.createGain();g2.gain.value=.3;g2.connect(g);osc('sine',f*2.76,t,t+.8,g2)}
 else if(name==='taiko'){env(g,t,.003,.7,.45);const o=osc('sine',95,t,t+.5,g);o.frequency.exponentialRampToValueAtTime(48,t+.35);const ng=AC.createGain();env(ng,t,.002,.25,.08);ng.connect(out);noise(t,.1,ng,'lowpass',600)}
 else if(name==='tsuzu'){env(g,t,.002,.35,.16);const o=osc('sine',420,t,t+.2,g);o.frequency.exponentialRampToValueAtTime(260,t+.12);const ng=AC.createGain();env(ng,t,.001,.12,.04);ng.connect(out);noise(t,.05,ng,'highpass',2500)}}
const BGM={cur:null,song:null,step:0,next:0,g:null,timer:null};
function bgmStop(){if(BGM.g&&AC){const o=BGM.g;o.gain.setTargetAtTime(0,AC.currentTime,.12);setTimeout(()=>{try{o.disconnect()}catch(e){}},900)}BGM.g=null;BGM.song=null;BGM.cur=null}
function bgmPlay(name){if(BGM.cur===name)return;if(!AC||!soundOn)return;bgmStop();BGM.cur=name;
 const g=AC.createGain();g.gain.value=0.0001;g.connect(AC.destination);g.gain.setTargetAtTime(.13,AC.currentTime+.15,.35);BGM.g=g;BGM.song=SONGS[name];BGM.step=0;BGM.next=AC.currentTime+.2;
 if(!BGM.timer)BGM.timer=setInterval(bgmTick,30)}
function bgmTick(){if(!AC||!BGM.song||!BGM.g||AC.state!=='running')return;const s=BGM.song,dt=60/s.bpm/2;
 if(BGM.next<AC.currentTime-.3)BGM.next=AC.currentTime+.05;
 while(BGM.next<AC.currentTime+.18){const t=BGM.next;
  for(const tr of s.tr){const L=tr.p.length,tok=tr.p[BGM.step%L];
   if(tok==='x')inst(tr.i,t,0,dt,BGM.g);
   else if(tok!=='.'&&tok!=='-'){let h=1;while(tr.p[(BGM.step+h)%L]==='-'&&h<L)h++;const n=+tok,oct=Math.floor(n/5)+tr.o,deg=((n%5)+5)%5;inst(tr.i,t,mf(s.root+s.sc[deg]+12*oct),dt*h,BGM.g)}}
  BGM.step++;BGM.next+=dt}}
function bgmWant(){if(!$('#title').hidden)return 'title';if(G.mode!=='dun')return 'town';if(G.rest)return 'rest';
 if(G.mons&&G.mons.some(m=>m.hp>0&&MD[m.k].boss&&m.awake&&vis[iI(m.x,m.y)]))return 'boss';return ['cave','bamboo','castle','ice','yomi'][thi()]}
function bgmUpdate(){if(!AC||!soundOn){if(BGM.cur)bgmStop();return}const w=bgmWant();if(w!==BGM.cur)bgmPlay(w)}
function lvupFanfare(){if(!soundOn)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+.03,out=AC.createGain();out.gain.value=.24;out.connect(AC.destination);
 if(BGM.g){BGM.g.gain.setTargetAtTime(.025,AC.currentTime,.04);BGM.g.gain.setTargetAtTime(.13,AC.currentTime+1.7,.3)}
 const f=m=>mf(m);
 inst('taiko',t,0,.2,out);inst('taiko',t+.16,0,.2,out);
 [74,76,79,81,83].forEach((m,i)=>inst('koto',t+.34+i*.075,f(m),.12,out));
 inst('taiko',t+.74,0,.3,out);inst('tsuzu',t+.74,0,.2,out);
 inst('koto',t+.74,f(86),.9,out);inst('koto',t+.76,f(81),.9,out);inst('koto',t+.78,f(74),.9,out);inst('bell',t+.74,f(86),1,out);inst('bell',t+.9,f(93),1,out);
 inst('tsuzu',t+1.02,0,.15,out);inst('taiko',t+1.2,0,.3,out);setTimeout(()=>{try{out.disconnect()}catch(e){}},3500)}catch(e){}}
addEventListener('pointerdown',()=>{initAudio();bgmUpdate()},true);
addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});

function render(now){requestAnimationFrame(render);bgmUpdate();const dt=Math.max(0,Math.min(.05,(now-last)/1000))||.016;last=now;const tm=now/1000;
 if(!VW){resize();if(!VW)return}
 const town=G.mode==='town';
 TS=Math.max(32,Math.floor(VW/(town?12:11)/16)*16);const t=TS;
 X.setTransform(DPR,0,0,DPR,0,0);X.imageSmoothingEnabled=false;
 const lerp=e=>{if(e.dx===undefined||Math.abs(e.x-e.dx)>3||Math.abs(e.y-e.dy)>3){e.dx=e.x;e.dy=e.y}const k=Math.min(1,dt*15);e.dx+=(e.x-e.dx)*k;e.dy+=(e.y-e.dy)*k;e.bx=(e.bx||0)*(1-Math.min(1,dt*12));e.by=(e.by||0)*(1-Math.min(1,dt*12))};
 lerp(P);if(!town)G.mons.forEach(m=>{lerp(m);if(m.fl>0)m.fl-=dt});
 if(shake>0)shake-=dt;const sh=shake>0?(Math.random()-.5)*6:0;
 let camX=(P.dx+.5)*t-VW/2+sh,camY=(P.dy+.5)*t-VH*.52;
 if(town){camX=Math.max(-t*.5,Math.min(TW*t-VW+t*.5,camX));camY=Math.max(-t*.5,Math.min(TH*t-VH+t*.5,camY));if(TW*t<VW)camX=(TW*t-VW)/2;if(TH*t<VH)camY=(TH*t-VH)/2}
 camX=Math.round(camX*DPR)/DPR;camY=Math.round(camY*DPR)/DPR;
 X.fillStyle=town?'#1f4a2a':THEMES[thi()].bg;X.fillRect(0,0,VW,VH);
 const x0=Math.floor(camX/t)-1,y0=Math.floor(camY/t)-1,x1=x0+Math.ceil(VW/t)+2,y1=y0+Math.ceil(VH/t)+2;
 const S2=(x,y)=>[x*t-camX,y*t-camY];
 if(town){
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=townT(x,y),[sx,sy]=S2(x,y),h=hh(x+50,y+50);
   if(c==='.'||c==='I')img(TT['.'][h%2],sx,sy,t,t);else if(c==='R'||c==='C')img(TT.R[h%2],sx,sy,t,t);else img(TT[','][h%4],sx,sy,t,t);
   if(c==='T')img(TREE,sx,sy,t,t);if(c==='s')img(SAKURA,sx,sy,t,t);if(c==='w')img(WELL,sx,sy,t,t);if(c==='C')img(CAVE,sx,sy,t,t)}
  for(const hs of HOUSES){const[sx,sy]=S2(hs.x,hs.y);img(HSPR[hs.s],sx,sy,t*3,t*2);
   if(hs.s==='smith')for(let k=0;k<3;k++){const p=(tm*.6+k/3)%1;X.fillStyle=`rgba(200,200,210,${.6*(1-p)})`;const s=t/16*(2+p*3);X.fillRect(sx+t*2.35+Math.sin(p*6+k)*t*.12,sy-p*t*.9,s,s)}}
  const ents=[...NPCS.map(n=>({n,y:n.y})),{hero:1,y:P.dy}].sort((a,b)=>a.y-b.y);
  for(const e of ents){if(e.hero){drawHero(S2,t,tm);continue}const n=e.n,[sx,sy]=S2(n.x,n.y);shadow(sx+t/2,sy+t*.92,t);img(NPCSPR[n.k],sx,sy+(Math.floor(tm*1.5+n.x)%2?-t/16:0),t,t);
   txt({shop:'よろずや',store:'くら',baba:'？',smith:'かじや'}[n.k],sx+t/2,sy-t*.18,Math.max(12,t*.36),'#fff')}
  {const[sx,sy]=S2(6,2);img(TORII,sx-t/2,sy-t,t*2,t*2)}
 }else{
  const T=TILES[thi()];
  if(G.rest){const R0=G.rooms[0];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const[sx,sy]=S2(x,y),h=hh(x+50,y+50),inR=x>=R0.x&&x<R0.x+R0.w&&y>=R0.y&&y<R0.y+R0.h;
    if(inR&&(x===30||y===20))img(TT['.'][h%2],sx,sy,t,t);else img(TT[','][h%4],sx,sy,t,t);if(!inR)img(TREE,sx,sy,t,t)}
   for(const hs of G.houses){const[sx,sy]=S2(hs.x,hs.y);img(HSPR[hs.s],sx,sy,t*3,t*2)}
   for(const n of G.npcs){const[sx,sy]=S2(n.x,n.y);shadow(sx+t/2,sy+t*.92,t);img(NPCSPR[n.k],sx,sy+(Math.floor(tm*1.5+n.x)%2?-t/16:0),t,t);txt({shop:'よろずや',store:'くら',smith:'かじや',inn:'やどや'}[n.k],sx+t/2,sy-t*.18,Math.max(12,t*.36),'#fff')}}
  else for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(x<0||y<0||x>=W||y>=H)continue;const i=iI(x,y);if(!G.seen[i])continue;const[sx,sy]=S2(x,y),h=hh(x,y)%4;
   img(G.map[i]?T.fl[h]:isF(x,y+1)?T.face[h]:T.top[h],sx,sy,t,t)}
  if(G.st&&G.seen[iI(G.st.x,G.st.y)]){const[sx,sy]=S2(G.st.x,G.st.y);img(STAIRS,sx,sy,t,t)}
  for(const tr of G.traps)if(tr.shown&&G.seen[iI(tr.x,tr.y)]){const[sx,sy]=S2(tr.x,tr.y);img(TRAPS[tr.k],sx+t*.1,sy+t*.1,t*.8,t*.8)}
  for(const it of G.items)if(vis[iI(it.x,it.y)]||(it.sn&&G.seen[iI(it.x,it.y)])||G.reveal){const[sx,sy]=S2(it.x,it.y);if(sx<-t||sy<-t||sx>VW||sy>VH)continue;img(ISPR[it.k],sx+t*.125,sy+t*.125,t*.75,t*.75)}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(x<0||y<0||x>=W||y>=H)continue;const i=iI(x,y);if(G.seen[i]&&!vis[i]){const[sx,sy]=S2(x,y);X.fillStyle='rgba(0,0,16,.45)';X.fillRect(sx,sy,t,t)}}
  const ms=G.mons.filter(m=>m.hp>0&&vis[iI(m.x,m.y)]).sort((a,b)=>a.dy-b.dy);let hd=false;
  for(const m of ms){if(!hd&&m.dy>P.dy){drawHero(S2,t,tm);hd=true}const d=MD[m.k],[sx,sy]=S2(m.dx+(m.bx||0),m.dy+(m.by||0));
   if(m.fl>0&&Math.floor(m.fl*20)%2)continue;
   const sz=d.big?t*1.5:t,ox=sx+(t-sz)/2,oy=sy+t-sz,b=(m.para>0||m.sleep>0)?0:(Math.floor(tm*2.5+m.x)%2?-t/16:0);
   shadow(sx+t/2,sy+t*.92,sz);if(d.ghost)X.globalAlpha=.8;if(d.boss){X.fillStyle=`rgba(255,80,60,${.25+.15*Math.sin(tm*4)})`;X.beginPath();X.ellipse(sx+t/2,sy+t*.9,sz*.45,sz*.15,0,0,7);X.fill()}img(MSPR[d.spr||m.k],ox,oy+b,sz,sz,m.dir&&m.dir[0]<0);X.globalAlpha=1;
   if(m.stolen)img(ISPR.bundle,sx+t*.55,sy+t*.45,t*.5,t*.5);
   if(m.sleep>0||(!m.awake&&m.house))txt('z',sx+t*.85,sy+Math.sin(tm*3)*t*.05,t*.32,'#fff');
   if(m.para>0)txt('!',sx+t*.85,sy,t*.32,'#ffe066');
   if(m.hp<m.mhp){const w=t*.7,px=t/16;X.fillStyle='#000';X.fillRect(sx+t*.15-px,oy-px*3,w+px*2,px*3);X.fillStyle='#e83a3a';X.fillRect(sx+t*.15,oy-px*2,w*Math.max(0,m.hp/m.mhp),px)}}
  if(!hd)drawHero(S2,t,tm);
 }
 {const talkMode=town||!!G.rest,near=talkMode?(town?NPCS:G.npcs).some(o=>Math.max(Math.abs(o.x-P.x),Math.abs(o.y-P.y))===1):!!adjTarget();
  const rd=!G.dead&&ov.hidden&&near,b=$('#bAtk'),md=menuOn()?'menu':talkMode?'talk':'atk';if(md!==render.tm){render.tm=md;b.textContent=md==='menu'?'けってい':md==='talk'?'はなす':'こうげき';b.classList.toggle('talk',md==='talk');b.classList.toggle('menu',md==='menu');$('#bInv').textContent=md==='menu'?'もどる':'もちもの'}
  if(rd!==render.rd){render.rd=rd;b.classList.toggle('ready',rd)}}
 if(!town&&!G.dead&&ov.hidden){const tg=aim?lineTarget():adjTarget();if(tg){const[sx,sy]=S2(tg.m.dx,tg.m.dy),u=t/16,o=Math.floor(tm*4)%2?u:0,L=u*4;X.fillStyle=aim?'#ff7a5a':'#ffe066';
  for(const[cx,cy,ax,ay]of[[sx-o,sy-o,1,1],[sx+t+o,sy-o,-1,1],[sx-o,sy+t+o,1,-1],[sx+t+o,sy+t+o,-1,-1]]){X.fillRect(Math.min(cx,cx+ax*L),cy-(ay<0?u:0),L,u);X.fillRect(cx-(ax<0?u:0),Math.min(cy,cy+ay*L),u,L)}}}
 for(const f of FX){f.a+=dt/f.d;const k=Math.min(1,f.a),x=f.x0+(f.x1-f.x0)*k,y=f.y0+(f.y1-f.y0)*k,[sx,sy]=S2(x,y);const s=f.ic.startsWith('i:')?ISPR[f.ic.slice(2)]:FXSPR[f.ic];if(s)img(s,sx+t*.15,sy+t*.15,t*.7,t*.7)}
 FX=FX.filter(f=>f.a<1);
 for(const p of POP){p.a+=dt;const[sx,sy]=S2(p.x,p.y);X.globalAlpha=Math.max(0,1-p.a/.9);txt(String(p.t),sx+t/2,sy+t*.15-p.a*t*.5,t*.45,p.col);X.globalAlpha=1}
 POP=POP.filter(p=>p.a<.9);
 hud();if(dirtyMini)drawMini()}
function drawMini(){dirtyMini=false;if(G.mode!=='dun'){mini.style.display='none';return}mini.style.display='';const s=4;if(mini.width!==W*s){mini.width=W*s;mini.height=H*s}
 MX.clearRect(0,0,W*s,H*s);
 for(let i=0;i<W*H;i++)if(G.seen[i]&&G.map[i]){MX.fillStyle='rgba(120,170,255,.6)';MX.fillRect((i%W)*s,((i/W)|0)*s,s,s)}
 if(G.st&&G.seen[iI(G.st.x,G.st.y)]){MX.fillStyle='#ffa94d';MX.fillRect(G.st.x*s-1,G.st.y*s-1,s+2,s+2)}
 for(const it of G.items)if(it.sn||G.reveal){MX.fillStyle='#5ff0e0';MX.fillRect(it.x*s+1,it.y*s+1,s-2,s-2)}
 for(const tr of G.traps)if(tr.shown){MX.fillStyle='#ff5a5a';MX.fillRect(tr.x*s+1,tr.y*s+1,s-2,s-2)}
 for(const m of G.mons)if(m.hp>0&&vis[iI(m.x,m.y)]){MX.fillStyle='#ff3b3b';MX.fillRect(m.x*s,m.y*s,s,s)}
 MX.fillStyle='#ffe94d';MX.fillRect(P.x*s-1,P.y*s-1,s+2,s+2)}
let hudKey='';
function bossBar(){const b=G.mode==='dun'&&G.mons?G.mons.find(m=>m.hp>0&&MD[m.k].boss&&(vis[iI(m.x,m.y)]||m.awake)):null,el=$('#bossbar');if(!b){if(el.classList.contains('on'))el.classList.remove('on');return}el.classList.add('on');$('#bbN').textContent=MD[b.k].n;$('#bbH').style.width=Math.max(0,b.hp/b.mhp*100)+'%'}
function hud(){bossBar();const k=[G.mode,G.floor,P.lv,P.hp,P.mhp,P.full,S.gold].join();if(k===hudKey)return;hudKey=k;
 $('#hFl').textContent=G.mode==='dun'?G.floor+'かい':'むら';$('#hLv').textContent='Lv'+P.lv;$('#hHp').textContent=`HP${Math.max(0,P.hp)}/${P.mhp}`;
 const r=Math.max(0,P.hp/P.mhp);$('#hBar').style.width=r*100+'%';$('#hBar').style.background=r<.25?'#ff5a5a':r<.5?'#ffd34d':'#58d068';
 $('#hFull').textContent='はら'+P.full;$('#hFull').style.color=P.full<=20?'#ff8a8a':'';$('#hGold').textContent=S.gold+'もん'}

// ============ まど を ボタンで (2026-12-21) ============
// まど (もちもの・のむ など) は 画面の 下、ボタンの 台の すぐ上に 出す。ボタンの 台は かくさない。
// 十字で えらび、こうげき/まつ で けってい、もちもの で もどる。
const menuOn=()=>!ov.hidden&&$('#title').hidden;
let mFocus=null;const mMemo={};
const mBtns=()=>[...ov.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent!==null);
function mSet(b){if(mFocus)mFocus.classList.remove('kf');mFocus=b;if(b){b.classList.add('kf');b.scrollIntoView({block:'nearest'});const h=ov.querySelector('h2');if(h)mMemo[h.textContent]=mBtns().indexOf(b)}}
function mReset(){if(ov.hidden){mFocus=null;return}const bs=mBtns();if(!bs.length){mFocus=null;return}
 const h=ov.querySelector('h2'),k=h&&h.textContent;if(k&&mMemo[k]!=null&&bs[mMemo[k]]){mSet(bs[mMemo[k]]);return}
 mSet(ov.querySelector('.list button:not(:disabled)')||ov.querySelector('button.hot')||bs[0])}
function menuMove(dx,dy){const bs=mBtns();if(!bs.length)return;if(!mFocus||!bs.includes(mFocus)){mReset();return}
 if(dx&&dy)dx=0;   // ななめは たて
 const r0=mFocus.getBoundingClientRect(),c0=[r0.left+r0.width/2,r0.top+r0.height/2];let best=null,bd=1e9;
 for(const b of bs){if(b===mFocus)continue;const r=b.getBoundingClientRect(),c=[r.left+r.width/2,r.top+r.height/2],vx=c[0]-c0[0],vy=c[1]-c0[1];
  const along=dx?vx*dx:vy*dy,side=Math.abs(dx?vy:vx);if(along<=4)continue;const d=along+side*2.5;if(d<bd){bd=d;best=b}}
 if(best){mSet(best);snd(660,.03,'square',.03)}}
function menuOk(){if(mFocus&&ov.contains(mFocus)&&!mFocus.disabled)mFocus.click();else mReset()}
function menuBack(){const bs=mBtns(),back=ov.querySelector('[data-back]')||ov.querySelector('[data-x]')||bs.find(b=>/^(もどる|やめる|とじる|さようなら|いいえ)$/.test(b.textContent.trim()));
 if(back)back.click()}
const padRO=new ResizeObserver(()=>document.documentElement.style.setProperty('--padh',$('#pad').getBoundingClientRect().height+'px'));padRO.observe($('#pad'));
new MutationObserver(()=>{ov.classList.toggle('low',$('#title').hidden);mReset()}).observe(ov,{childList:true,attributes:true,attributeFilter:['hidden']});

// ============ そうさ ============
let holdT=null,holdD=null;
function stopHold(){clearTimeout(holdT);clearInterval(holdT);holdT=null;document.querySelectorAll('#dpad .on').forEach(b=>b.classList.remove('on'))}
function initAudio(){if(!AC&&soundOn){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}else if(AC&&AC.state==='suspended')AC.resume()}
document.querySelectorAll('#dpad button').forEach(b=>{const [dx,dy]=b.dataset.d.split(',').map(Number);
 b.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();stopHold();b.classList.add('on');
  if(menuOn()){if(!dx&&!dy){menuOk();return}menuMove(dx,dy);holdT=setTimeout(()=>{holdT=setInterval(()=>{if(!menuOn()){stopHold();return}menuMove(dx,dy)},130)},320);return}
  act(dx,dy);
  if(dx||dy)holdT=setTimeout(()=>{holdT=setInterval(()=>{if(busy()||faceOnly||aim){stopHold();return}act(dx,dy)},125)},260)});
 for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,stopHold)});
$('#bAtk').addEventListener('pointerdown',e=>{e.preventDefault();initAudio();if(menuOn()){menuOk();return}swing()});
$('#bInv').addEventListener('pointerup',e=>{e.preventDefault();initAudio();if(menuOn()){menuBack();return}invMenu()});
$('#pad').addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
$('#view').addEventListener('touchstart',e=>{if(!e.target.closest('button'))e.preventDefault()},{passive:false});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('dblclick',e=>e.preventDefault());
function feetAct(){if(busy())return;if(G.mode!=='dun'){msg('あしもとには なにも ない');return}
 if(G.st&&P.x===G.st.x&&P.y===G.st.y){stairAsk();return}if(pickupHere(true))endTurn()}
function mapToggle(){mini.classList.toggle('big');dirtyMini=true}
mini.addEventListener('pointerup',mapToggle);
$('#snd').onclick=()=>{soundOn=!soundOn;$('#snd').textContent=soundOn?'おと':'おと×';try{LS.setItem('onidan_snd',soundOn?'1':'0')}catch(e){}};
const KEYS={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],k:[0,-1],j:[0,1],h:[-1,0],l:[1,0],y:[-1,-1],u:[1,-1],b:[-1,1],n:[1,1],'.':[0,0]};
addEventListener('keydown',e=>{if(menuOn()){const d=KEYS[e.key];if(d&&(d[0]||d[1])){e.preventDefault();menuMove(...d)}else if(e.key==='Enter'||e.key==='z'||e.key===' '){e.preventDefault();menuOk()}else if(e.key==='x'||e.key==='Escape'){e.preventDefault();menuBack()}return}
 if(KEYS[e.key]){e.preventDefault();act(...KEYS[e.key])}else if(e.key==='z'||e.key===' '){e.preventDefault();swing()}else if(e.key==='x')invMenu();else if(e.key==='Escape'&&!ov.hidden)closeOv()});
addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);
ov.addEventListener('pointerdown',e=>e.stopPropagation());

// ============ はじまり ============
try{soundOn=LS.getItem('onidan_snd')!=='0'}catch(e){}
$('#snd').textContent=soundOn?'おと':'おと×';
let had=load();
function intro(){dlg('<h2>おすべりダンジョン</h2><p>わしは おすべり侍。<br>ちいさな むらの きたに、ふしぎな ダンジョンが ある。<br>50かいの おくには「うちでのこづち」が ねむっているという…</p><p class="desc">みせで じゅんびして、とりいの むこうの どうくつから はいろう。<br>こまったら「？」の ばあちゃんに はなしかけてね。</p>',[['お滑りいたす！',()=>{save()},'hot']])}
function startGame(fresh){const T=$('#title');T.hidden=true;tOn=false;initAudio();SE.up();hudKey='';dirtyMini=true;
 if(G.mode==='dun'){computeVis();buildDist();banner(G.floor+'かい');msg('つづきから はじめるよ')}
 else{banner('むら');if(fresh)setTimeout(intro,500)}}
function resetAll(){try{LS.removeItem(K_S);LS.removeItem(K_G)}catch(e){}had=load();}
// --- タイトルの え ---
const tcv=$('#tcv'),TX=tcv.getContext('2d');let tOn=true;
const PETALS=Array.from({length:22},()=>({x:Math.random(),y:Math.random(),v:.04+Math.random()*.05,s:Math.random()*6}));
function titleDraw(now){if(!tOn)return;requestAnimationFrame(titleDraw);const tm=now/1000;
 const r=tcv.getBoundingClientRect(),w=120,h=Math.max(160,Math.round(w*r.height/Math.max(1,r.width)));if(tcv.width!==w||tcv.height!==h){tcv.width=w;tcv.height=h}
 const g=TX;g.imageSmoothingEnabled=false;
 const sky=['#141038','#211850','#352266','#4e2c78','#73367e','#9e4078','#c85a6a','#e47e62','#f2a468','#f8c878'];
 const hz=Math.round(h*.62),band=hz/sky.length;
 for(let i=0;i<sky.length;i++){g.fillStyle=sky[i];g.fillRect(0,Math.floor(i*band),w,Math.ceil(band)+1);
  if(i<sky.length-1){g.fillStyle=sky[i+1];for(let x=(i%2);x<w;x+=2)g.fillRect(x,Math.floor((i+1)*band)-1,1,1)}}
 for(let i=0;i<30;i++){const sx=(i*37)%w,sy=(i*53)%Math.floor(hz*.45);if((Math.floor(tm*2)+i)%7){g.fillStyle='#fff';g.fillRect(sx,sy,1,1)}}
 g.fillStyle='#ffe9b0';for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(x*x+y*y<=81)g.fillRect(Math.round(w*.8)+x,Math.round(hz*.72)+y,1,1);
 g.fillStyle='#f8d898';for(const[x,y]of[[-3,-2],[2,3],[4,-4]])g.fillRect(Math.round(w*.8)+x,Math.round(hz*.72)+y,2,2);
 const mt=(col,base,amp,f,ph)=>{g.fillStyle=col;for(let x=0;x<w;x++){const y=Math.round(base-amp*(Math.sin(x*f+ph)*.6+Math.sin(x*f*2.3+ph*2)*.4));g.fillRect(x,y,1,h-y)}};
 mt('#5a3070',hz-8,10,.05,1);mt('#3a2050',hz+2,8,.08,3);
 g.fillStyle='#1c3a28';g.fillRect(0,hz+8,w,h);g.fillStyle='#26502f';for(let x=0;x<w;x+=3)g.fillRect(x,hz+8,2,1);
 const tx=Math.round(w*.14),ty=hz-6;g.fillStyle='#2a1a1a';g.fillRect(tx-3,ty-1,22,2);g.fillStyle='#c83a2a';g.fillRect(tx-1,ty+1,18,1);g.fillRect(tx,ty+4,16,1);g.fillRect(tx+1,ty+1,2,14);g.fillRect(tx+13,ty+1,2,14);
 const hs=4,hx=Math.round(w/2-8*hs/2),hy=Math.round(hz+14-16*hs/2+(Math.floor(tm*2)%2?-1:0));
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(hx+6,hy+30,20,2);g.drawImage(HERO_BIG,hx,hy,32,32);
 for(const p of PETALS){p.y+=p.v/60;p.x+=Math.sin(tm+p.s)*.0008;if(p.y>1){p.y=0;p.x=Math.random()}g.fillStyle=(p.s|0)%2?'#ffb8d0':'#ffd8e6';g.fillRect(Math.round(p.x*w),Math.round(p.y*h),1+((p.s|0)%2),1)}}
function titleSetup(){const cont=$('#tCont'),nw=$('#tNew');cont.disabled=!had;cont.classList.toggle('sel',had);nw.classList.toggle('sel',!had);
 $('#tRec').textContent=had?`さいこう ${S.best||0}かい　とうは ${S.clears||0}かい　${S.gold}もん`+(G.mode==='dun'?`　(いま ${G.floor}かい)`:''):'';
 cont.onclick=()=>startGame(false);
 nw.onclick=()=>{if(!had){startGame(true);return}
  dlg('<h2>はじめから</h2><p>いまの きろくは きえてしまうよ。<br>ほんとうに はじめから？</p>',[['はじめから',()=>{resetAll();startGame(true)},'hot'],['やめる',null,'sub']])}}
$('#tBuild').textContent='版 '+((window.PWA&&PWA.build)||APP.build);
window.__app={store,get G(){return G},get P(){return P},get S(){return S},act,swing,invMenu,busy,closeOv,IT,mkItem,gearDiff,BGM,goFloor,pickupHere,itemActs,shopMenu,storeMenu,msg};
titleSetup();requestAnimationFrame(titleDraw);
requestAnimationFrame(render);
window.__G=()=>({G,P,S});window.__dbg={goFloor,useItem,throwIt,zap,HERO,HERO_BIG,MSPR,ISPR};
}
