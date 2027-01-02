#!/usr/bin/env python3
"""
port.py — アーティファクト「おすべり島」を取り込み直したとき、アプリだけの直しをまとめて当てる。

  node tools/import-artifact.js <アーティファクトの HTML> osuberijima   (index.html・styles.css・app.js が置きかわる)
  python3 osuberijima/.tools/port.py osuberijima                         (1 回だけ)
  node osuberijima/island.test.js --write                                (計算ずみの島を作り直す。形が同じなら同じ物ができる)
  npm test && node tools/browser-check.js osuberijima

アーティファクトの HTML そのものに2 と 3 の直しだけを当てた物を作る (アーティファクトは書きかえない):

  python3 osuberijima/.tools/port.py --artifact <アーティファクトの HTML> <書き出す HTML>

目印の文が見つからないと、何も書かずに止まる (アーティファクトの作りが変わった所)。そこは手で直す。
このフォルダは点で始まるので、公開されない。
"""
import re,json,sys,os
ART=sys.argv[2:] if sys.argv[1]=='--artifact' else None  # [元の HTML, 書き出す HTML]
D=sys.argv[1]; OUT={}; HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def read(p): return OUT[p] if p in OUT else open(p,encoding='utf8').read()
def rep(s,a,b,n=1):
    assert s.count(a)==n,('目印が見つからない (または多い)',a[:90],s.count(a)); return s.replace(a,b)
def sub(p,prs):
    s=read(p)
    for a,b in prs: s=rep(s,a,b)
    OUT[p]=s

def app_only():
    # ───── 1. 置き場に合わせる直し (記録・画面の大きさ・指・裏に回る・帯の色) ─────
    p=D+'/app.js'; s=read(p)
    s=rep(s,"const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('osuberi-fudoki-'+k);localStorage.setItem('osuberi-fudoki-'+k,v)}catch(e){return null}};",
"""/* 記録は共通の殻 (shell.js) の置き場 kakugawari:osuberijima に。無い名前は null (アーティファクトの localStorage と同じ返し方) */
const rec=Shell.createStore({app:APP.id}),store=(k,v)=>{const a=rec.data.app;if(v===undefined)return typeof a[k]==='string'?a[k]:null;a[k]=String(v);rec.save()};
/* 画面の大きさは innerHeight ではなく、キャンバスが実際に占めている大きさ (ホーム画面から開いたとき食い違うことがある) */
let SW=430,SH=932;const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(w>=1&&h>=1){SW=w;SH=h}};fit();""")
    s=s.replace('innerWidth','SW'); s=s.replace('innerHeight','SH')
    s=rep(s,'画面の大きさは SH ではなく','画面の大きさは innerHeight ではなく')
    s=rep(s,"function padHome(){base=","function padHome(){fit();base=")
    s=rep(s,"function render(dt){\n const w=SW","function render(dt){fit();\n const w=SW")
    # 離した合図が届かなかった指を、次にふれたとき片づける
    s=rep(s,"audio();skipCine();try{cv.setPointerCapture(e.pointerId)}catch(_){}","if(e.isPrimary){sp=cp=null;inp.hold=0}audio();skipCine();try{cv.setPointerCapture(e.pointerId)}catch(_){}")
    s=rep(s,"document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){if(play&&!paused)menu(true)}});",
"document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){sp=cp=null;inp.hold=0;padHome();if(play&&!paused)menu(true);else if(AC)AC.suspend()}else if(AC&&$('menu').style.display!=='flex')AC.resume().catch(()=>{})});")
    s=rep(s,"const dt=last?min(.05,(t-last)/1000):.016","const dt=last?clamp((t-last)/1000,0,.05):.016")
    s=rep(s,"window.__fudoki={","$('ver').textContent='版 '+PWA.build;\nwindow.__app=window.__fudoki={rec,menu,home,sizeOf:()=>[SW,SH],get AC(){return AC},get play(){return play},get paused(){return paused},get sp(){return sp},")
    OUT[p]=s

    p=D+'/styles.css'; s=read(p)
    s=s.replace('position:fixed','position:absolute')
    s=rep(s,"html,body{margin:0;height:100%;","/* 根っこは 100vh + relative、全画面の物はその中に absolute (置き場の落とし穴の表: ホーム画面から開いたとき下に帯が残る)。Safari のタブだけ 100dvh。\n   地の色は、上=タイトルの空、下=草 */\nhtml,body{margin:0;height:100vh;position:relative;")
    s=rep(s,"canvas#c{","@media (display-mode:browser){html,body{height:100dvh}}\ncanvas#c{")
    s=s.replace('right:16px;','right:calc(env(safe-area-inset-right) + 16px);')
    s=rep(s,"padding:calc(env(safe-area-inset-top) + 12px) 16px 0;","padding:calc(env(safe-area-inset-top) + 12px) calc(env(safe-area-inset-right) + 16px) 0 calc(env(safe-area-inset-left) + 16px);")
    # 「とめる」と「つよくなる ヒント」の板を、時計と下の棒の内がわに収める
    s=rep(s,"background:#0c2c4ab0;padding:20px}","background:#0c2c4ab0;padding:calc(env(safe-area-inset-top) + 8px) 20px calc(env(safe-area-inset-bottom) + 8px)}")
    s=rep(s,"background:#0c2c4ab0;padding:18px;color:#26344e}","background:#0c2c4ab0;padding:calc(env(safe-area-inset-top) + 8px) 18px calc(env(safe-area-inset-bottom) + 8px);color:#26344e}")
    s=rep(s,"max-height:88vh","max-height:min(88vh,100%)",2)
    s=s.rstrip()+"\n#ver{margin:12px 0 0;text-align:center;font-size:13px;font-weight:500;color:#4a5670}\n"
    OUT[p]=s

    ABOUT='あおい かぶとの おすべり侍が、どんな崖も よじのぼり、ふろしきで 空を とび、草の坂を すべる。ひろい島を じゆうに あるく 3Dの 冒険ゲーム'
    p=D+'/index.html'; s=read(p)
    s,c=re.subn(r'<meta name="claude:search" content="[^"]*">','<meta name="description" content="'+ABOUT+'">',s); assert c==1
    s=rep(s,'content="#151a2e"','content="#454b80"')
    i=s.rindex('</div></div>\n<script src="./app.js">'); s=s[:i]+'<p id="ver"></p>'+s[i:]
    OUT[p]=s
    m=json.loads(read(D+'/manifest.json')); m['description']=ABOUT; m['orientation']='any'; m['name']=m['short_name']='おすべり島'; m['theme_color']='#454b80'
    OUT[D+'/manifest.json']=json.dumps(m,ensure_ascii=False,indent=2)+'\n'

    sub(D+'/app.js',[
# 物語を「とばす」と、とばした場面の嵐が残って、青空なのに「かみなりだ」と出ていた
("on(){home();W_.wet=.2;setW(0,110);","on(){home();W_.wet=.2;W_.storm=0;setW(0,110);"),
("function loop(t){requestAnimationFrame(loop);","let still=false;/* ui-check 用: 時計と絵を止め、sim・render を自分で呼ぶ */\nfunction loop(t){requestAnimationFrame(loop);if(still){last=0;return}"),
("sizeOf:()=>[SW,SH],","sizeOf:()=>[SW,SH],get still(){return still},set still(v){still=v},hud,"),
])
if not ART: app_only()

# ───── 2. 開くたびに島を計算しない (island.js) ─────
if ART: HTML=CSS=JS=ART[0]
else: HTML,CSS,JS=[D+'/'+f for f in('index.html','styles.css','app.js')]
sub(HTML,[
('</style></head><body>','</style></head><body>\n<script>\n'+read(HERE+'/island.js').rstrip()+'\n</script>') if ART else ('<script src="./app.js">','<script src="./island.js"></script>\n<script src="./app.js">'),
('<button id="go" disabled>島をつくっています</button>','<button id="go">冒険にでる</button>')])
sub(CSS,[('#go:disabled{','#go.wait{opacity:.75}#go:disabled{')])
sub(JS,[
("if(!gl)$('go').textContent='この画面では3Dが動きません';","if(!gl){$('go').textContent='この画面では3Dが動きません';$('go').disabled=true}\n/* 計算ずみの島を先に読みはじめておく (island.js) */const isle=gl?(self.Island?Island.load():Promise.resolve(null)):null;"),
# すべり道の旗の場所は、中心線の長さだけで決まる
("  t.g=[];for(let i=30;i<n-16;i+=27)t.g.push(i);t.g.push(n-10);\n","  flags(t);\n"),
("function carve(){","const flags=t=>{const n=t.L.length;t.g=[];for(let i=30;i<n-16;i+=27)t.g.push(i);t.g.push(n-10)};\nfunction carve(){"),
# 地面の絵: 中身は同じまま、場所ごとの計算をその場所だけにする
("""function terrTex(){const n8=new Uint8Array(W*W*4),m8=new Uint8Array(W*W*4);
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){const k=j*W+i,a=max(0,i-1),b=min(N,i+1),c=max(0,j-1),d=min(N,j+1),gx=(at(b,j)-at(a,j))/(b-a),gz=(at(i,d)-at(i,c))/(d-c),l=1/sqrt(1+gx*gx+gz*gz);""",
"""function terrTex(){const n8=new Uint8Array(W*W*4),m8=new Uint8Array(W*W*4),pw=new Map(),pt=(k,v)=>pw.set(k,max(pw.get(k)||0,v));/* 広場のまわりだけ土の道に */
 {const[x0,z0]=ARENA;for(let j=z0-17;j<=z0+17;j++)for(let i=x0-17;i<=x0+17;i++)pt((j+HALF)*W+i+HALF,1-ss(15.2,16.6,hypot(i-x0,j-z0)));for(const s of SPOT)for(let j=s[1]-8;j<=s[1]+8;j++)for(let i=s[0]-8;i<=s[0]+8;i++)pt((j+HALF)*W+i+HALF,.8*(1-ss(4,7,hypot(i-s[0],j-s[1]))))}
 const pn=[];/* 道の近く (16m ごと)。ゆらぎ 1.5m と道はば 3m より遠ければ、道の色は付かない */for(let j=0;j<97;j++)for(let i=0;i<97;i++){const x=i*16-HALF+8,z=j*16-HALF+8;pn.push(min(segd(x,z,PATH),segd(x,z,PATH2),segd(x,z,PATH3))<17)}
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){const k=j*W+i,a=i?i-1:0,b=i<N?i+1:N,c=j?j-1:0,d=j<N?j+1:N,gx=(hgt[j*W+b]-hgt[j*W+a])/(b-a),gz=(hgt[d*W+i]-hgt[c*W+i])/(d-c),l=1/sqrt(1+gx*gx+gz*gz);"""),
("""  if(abs(x-ARENA[0])<18&&abs(z-ARENA[1])<18)p=max(p,1-ss(15.2,16.6,hypot(x-ARENA[0],z-ARENA[1])));
  for(const s of SPOT)if(abs(x-s[0])<9&&abs(z-s[1])<9)p=max(p,.8*(1-ss(4,7,hypot(x-s[0],z-s[1]))));
  const e=5,av=(at(max(0,i-e),j)+at(min(N,i+e),j)+at(i,max(0,j-e))+at(i,min(N,j+e)))/4;""",
"""  const q=pw.get(k);if(q>p)p=q;
  const e=5,av=(hgt[j*W+(i<e?0:i-e)]+hgt[j*W+(i>N-e?N:i+e)]+hgt[(j<e?0:j-e)*W+i]+hgt[(j>N-e?N:j+e)*W+i])/4;"""),
("let p=0;if(hgt[k]>1&&x>-215&&x<225&&z>-110&&z<215){","let p=0;if(x>-215&&x<225&&z>-110&&z<215&&hgt[k]>1&&pn[(j>>4)*97+(i>>4)]){"),
# 開く
("async function boot(){initGL();const tick=()=>new Promise(r=>setTimeout(r)),go=$('go');\n","""/* タイトルのボタンは はじめから押せる。島の用意が先に終わっていなければ、終わりしだい始める */
let up=false,want=false;const goText=()=>/1/.test(store('got')||'')?'つづきから':'冒険にでる';
async function boot(){const tick=()=>new Promise(r=>setTimeout(r)),go=$('go');go.textContent=goText();await new Promise(r=>{requestAnimationFrame(()=>setTimeout(r));setTimeout(r,80)});/* タイトルを先に見せる */initGL();
 /* 計算ずみの島を待つ。遅いときは (はじめての時の通信) 自分でも計算しはじめ、先にできた方を使う。できる島はどちらも同じ */
 let file=null,ls=null;isle.then(b=>{file=b});const take=()=>{const b=file;file=null;return ls=b&&Island.unpack(b,W,hgt,tmask)};
 await Promise.race([isle,new Promise(r=>setTimeout(r,700))]);if(!take())await makeIsle(async()=>{await tick();return take()});
 G.baked=!!ls;if(ls)TRK.forEach((t,i)=>{t.L=ls[i];flags(t)});
 G.cb=[];for(let j=0;j<CN_;j++)for(let i=0;i<CN_;i++){let a=1e9,b=-1e9;for(let q=0;q<=64;q+=2)for(let s=0;s<=64;s+=2){const h=at(i*64+s,j*64+q);a=min(a,h);b=max(b,h)}G.cb.push([a-3,b+1])}
"""),
(""";if(j%40===0){go.textContent=`島をつくっています ${floor(j/W*90)}%`;await tick()}}""",""";if(j%40===0&&await tick())return}"""),
(""" carve();
 G.cb=[];for(let j=0;j<CN_;j++)for(let i=0;i<CN_;i++){let a=1e9,b=-1e9;for(let q=0;q<=64;q+=2)for(let s=0;s<=64;s+=2){const h=at(i*64+s,j*64+q);a=min(a,h);b=max(b,h)}G.cb.push([a-3,b+1])}
 await tick();terrTex();""",""" carve()}
@@TAIL@@"""),
("go.disabled=false;go.textContent=got()?'つづきから':'冒険にでる';requestAnimationFrame(loop)}","go.textContent=goText();up=true;requestAnimationFrame(loop);if(want)start()}"),
("$('go').onclick=()=>{audio();play=true;","$('go').onclick=()=>{audio();if(up)start();else{want=true;$('go').classList.add('wait')}};const start=()=>{play=true;"),
("$('go').textContent='うまく動きませんでした';","$('go').textContent='うまく動きませんでした';$('go').disabled=true;"),
("window.__fudoki={","window.__fudoki={get up(){return up},") if ART else ("get play(){return play},","get play(){return play},get up(){return up},"),
])
# 島の計算を boot の外へ出す (読めなかったときだけ使う)
p=JS; s=read(p)
i=s.index("/* タイトルのボタンは はじめから押せる"); j=s.index(" for(let j=0;j<W;j++){MA=MESA",i); k=s.index("@@TAIL@@",j)
head,make,tail=s[i:j],s[j:k],s[k+8:]
s=s[:i]+"/* 島を計算で作る。ふだんは通らない: island.js の計算ずみの島が読めなかったときと、それを作るとき */\nasync function makeIsle(tick){\n"+make+head+" terrTex();"+tail
OUT[p]=s

# ───── 3. 開き直しても、いた場所から始める ─────
sub(JS,[
("$('go').onclick=()=>{","""/* いた場所: 安全に立っていた地面を 半びょうごとに覚え、3 びょうごとと、裏に回る・閉じるときに残す (中身は [x,y,z,向き,時刻])。
   空中・水の中・崖・たたかい・ほこら・コース・組手・龍の背・物語の間は覚えない = その前に立っていた所へ戻る */
let posA=null,posT=0,posS=0;
function markPos(){if(!play||stry||cine||trans||room||run||kt||rd||fi||hero.dead||hero.st!=='ground'||fightT>0)return;const p=hero.p,[h,c]=floorAt(p[0],p[2],p[1]+.3);if(p[1]<-.3||abs(p[1]-h)>.6||!c&&ny(grad(p[0],p[2]))<.72)return;posA=[...p,hero.yaw,D.h].map(v=>+v.toFixed(3))}
function posStep(dt){if((posT+=dt)<.5)return;posS+=posT;posT=0;markPos();if(posS>=3){posS=0;keepPos()}}
const keepPos=()=>{if(posA&&!stry){const v=JSON.stringify(posA);if(v!==store('pos'))store('pos',v)}};
const savePos=()=>{if(!play)return;markPos();keepPos();rec.flush()};
/* 残した場所へ。無い・おかしいときは何もしない (はじまりの丘のまま) */
function backPos(){const q=js('pos',null);if(!Array.isArray(q)||q.length!==5||!q.every(Number.isFinite)||max(abs(q[0]),abs(q[2]))>754)return;const[x,y,z,yaw,t]=q,h=floorAt(x,z,y+.3)[0];if(h<-.3)return;putHero(x,h,z,yaw);D.h=clamp(t,0,23.99);posA=q}
addEventListener('pagehide',savePos);
$('go').onclick=()=>{"""),
("home();$('title').classList.add('hide');","home();if(store('st'))backPos();$('title').classList.add('hide');"),
("if(play&&!dress&&!ck)weatherStep(dt);","if(play)posStep(dt);if(play&&!dress&&!ck)weatherStep(dt);"),
("document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){","document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){savePos();"),
("e.preventDefault();location.reload()","e.preventDefault();savePos();location.reload()"),
("store('got','');store('camp','');","store('got','');store('camp','');store('pos','');posA=null;"),
("const goText=()=>/1/.test(store('got')||'')?","const goText=()=>/1/.test(store('got')||'')||store('pos')?"),
])
if ART: OUT[JS]=rep(OUT[JS],"keepPos();rec.flush()","keepPos()")

# ───── 4. カメラを遠めに・ほこらを出た直後の視点・決まったタイトルの絵 (アプリだけ。2027-01-02 の 3 つのお願い) ─────
if not ART:
    sub(D+'/app.js',[
# 4-1. ふだんの視点を 1.22 倍遠く (龍の背と つりは そのまま)
("const cam={yaw:0,pitch:.16,d:9.2,","const FAR=1.22;/* 侍からカメラまでの遠さ。1 = アーティファクトと同じ */\nconst cam={yaw:0,pitch:.16,d:9.2*FAR,"),
("o.st==='ride'?21:o.st==='glide'?12.5:o.st==='slide'?10.2+s*.07:o.st==='climb'?10:fightT>0?(bossOn?12.5:11):room?10.4:9.2;","o.st==='ride'?21:FAR*(o.st==='glide'?12.5:o.st==='slide'?10.2+s*.07:o.st==='climb'?10:fightT>0?(bossOn?12.5:11):room?10.4:9.2);"),
# 4-2. 場面が切り替わって侍を置くとき、後ろが ほこら・崖・木で ふさがっていたら、いちばん近い ひらけた向きから見る
("function putHero(x,y,z,yaw){","""/* 侍の後ろ (カメラの通る線) に 何がどれだけあるか。0 = よく見える。ほこらは屋根の広さで見る */
function camBlock(x,y,z,yaw){let b=0;for(let q=1.5;q<=12;q+=.75){const a=x+sin(yaw)*q,c=z+cos(yaw)*q,h=y+1.75+q*.2;if(H(a,c)+.5>h)b+=2;for(const k of near(a,c))if(k.top>h-.4&&k.y<h&&hypot(a-k.x,c-k.z)<(k.cam||k.tr+.3))b+=k.cam?2:1}return b}
const camYaw=(x,y,z,yaw,L=[0,.5,-.5,1,-1,1.5,-1.5,2.1,-2.1,PI])=>{let m=1e9,r=yaw;for(const a of L){const b=camBlock(x,y,z,yaw+a);if(b<m){m=b;r=yaw+a}if(!b)break}return r};
function putHero(x,y,z,yaw){"""),
("Object.assign(cam,{yaw,pitch:.3,sm:null,free:0,ex:0})}","Object.assign(cam,{yaw:room?yaw:camYaw(x,y,z,yaw),pitch:.3,sm:null,free:0,ex:0,dd:undefined})}"),
("z:z-.3,y:H(x,z),r:2.35,tr:2.0,top:H(x,z)+4.6,climb:0}","z:z-.3,y:H(x,z),r:2.35,tr:2.0,top:H(x,z)+4.6,climb:0,cam:3.9}"),
# ほこらを出た侍は、入口を背にせず ななめ前を向く。カメラは真後ろで、ほこらは画面のはしに見える
("putHero(x,H(x,z+5),z+5,PI);cam.yaw=.5})}","const Y=H(x,z+7.5),y=camYaw(x,Y,z+7.5,PI,[1.4,-1.4,1.65,-1.65,1.15,-1.15,1.9,-1.9,2.3,-2.3]);putHero(x,Y,z+7.5,y);cam.yaw=y;cam.pitch=.2;cam.d=9.2*FAR})}"),
# カメラが ほこらの屋根の中へ回りこまないよう、手前で横へよける (指で見回している間は よけない)
(" const td=fi?fi.st==='got'?",""" if(!room&&!cine&&!run&&cam.free<0&&o.st!=='ride')for(const[x,z]of HOKO){const a=x-p[0],b=z-p[2],D0=hypot(a,b);if(D0>20||cam.d*cos(cam.pitch)<D0-4.8||abs(cam.p[1]-H(x,z)-2)>5)continue;const e=angd(atan2(a,b),cam.yaw),w=(D0>4.5?Math.asin(4.4/D0):PI/2)-abs(e);if(w>0)cam.yaw+=(e<0?-1:1)*w*min(1,dt*12)}
 const td=fi?fi.st==='got'?"""),
# コースは道の向きのまま
("putHero(t.L[1][0],H(t.L[1][0],t.L[1][1]),t.L[1][1],t.yaw);","putHero(t.L[1][0],H(t.L[1][0],t.L[1][1]),t.L[1][1],t.yaw);cam.yaw=t.yaw;"),
("putHero(b.x,H(b.x,b.z),b.z,y);o.v=","putHero(b.x,H(b.x,b.z),b.z,y);cam.yaw=y;o.v="),
# 歩いていてカメラが ほこらの中に入ったら、侍を かくす所だけ 透かす (木の葉と同じ見せ方)
("uniform float uFlash,uGhost,uPat;uniform vec4 uPc;out vec4 o;void main(){","""uniform float uFlash,uGhost,uPat,uSee;uniform vec4 uPc;out vec4 o;void main(){
 if(uSee>.5){vec3 a=w-uCam,b=uHero+vec3(0.,1.,0.)-uCam;float d=length(a),e=length(b),k=max(smoothstep(.99,.965,dot(a,b)/(d*e+.001))*smoothstep(.3,.9,d),smoothstep(.86,.95,d/e));if(k<.98&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>=k)discard;}
 """),
(" float m=texture(uNoise,vec2(uv.x+atan(N.x,N.z)*.3,w.y*.12)).r;",""" if(uLeaf>-.5){/* 木の みきも、侍を かくす所だけ 透かす */vec3 a=w-uCam,b=uHero+vec3(0.,1.,0.)-uCam;float e=length(b),k=max(smoothstep(.985,.93,dot(a,b)/(d*e+.001)),smoothstep(.86,.95,d/e));if(k<.98&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>=k)discard;}
 float m=texture(uNoise,vec2(uv.x+atan(N.x,N.z)*.3,w.y*.12)).r;"""),
("HOKO.forEach(([x,z])=>{const h=H(x,z);ok(x,h+2,z,5,520)&&one(G.hoko,T(x,h,z))});","u.uSee&&gl.uniform1f(u.uSee,1);HOKO.forEach(([x,z])=>{const h=H(x,z);ok(x,h+2,z,5,520)&&one(G.hoko,T(x,h,z))});u.uSee&&gl.uniform1f(u.uSee,0);"),
# 4-3. タイトルは、先に撮っておいた絵と映像 (title.mp4)。島の用意は その後ろで進め、タイトルの間は 3D を描かない
("$('go').onclick=()=>{","""/* タイトルの映像。絵 (index.html に入っている) の続きから始まる。島のファイルの後で読み、読めない・自動で流せないときは 絵のまま */
const tv=$('tv');const tvGo=()=>tv.play().catch(()=>addEventListener('pointerdown',()=>{if(!play)tv.play().catch(()=>{})},{once:true}));
if(!matchMedia('(min-aspect-ratio:1/1),(prefers-reduced-motion:reduce)').matches)(isle||Promise.resolve()).then(()=>fetch('./title.mp4')).then(r=>r.ok?r.blob():null).then(b=>{if(!b||play)return;tv.onplaying=()=>tv.classList.add('on');tv.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));tvGo()}).catch(()=>{});
const tvEnd=()=>{const s=tv.src;tv.onplaying=null;tv.pause();tv.removeAttribute('src');tv.load();$('tb').remove();if(s)URL.revokeObjectURL(s)};
$('go').onclick=()=>{"""),
("const start=()=>{play=true;","const start=()=>{play=true;tvEnd();"),
("if(still){last=0;return}","if(still||!play){last=0;return}"),
("go.textContent=goText();await new Promise(r=>{requestAnimationFrame(","go.textContent=goText();await Promise.race([$('tb').firstChild.decode().catch(()=>{}),new Promise(r=>setTimeout(r,500))]);/* 島の用意で手がふさがる前に、タイトルの絵を出し切る */await new Promise(r=>{requestAnimationFrame("),
("go.textContent=goText();up=true;requestAnimationFrame(loop);","go.textContent=goText();sim(.016);render(0);/* はじめの 1 枚を かくれて描いておく */up=true;requestAnimationFrame(loop);"),
("else if(AC&&$('menu').style.display!=='flex')AC.resume().catch(()=>{})});","else{if(!play&&tv.src)tvGo();if(AC&&$('menu').style.display!=='flex')AC.resume().catch(()=>{})}});"),
])
    import base64
    sub(D+'/index.html',[('<canvas id="c"></canvas>\n','<canvas id="c"></canvas>\n<div id="tb" aria-hidden="true"><img src="data:image/webp;base64,'+base64.b64encode(open(HERE+'/.tools/title.webp','rb').read()).decode()+'" alt=""><video id="tv" muted loop playsinline preload="none" disablepictureinpicture></video></div>\n')])
    sub(D+'/styles.css',[("button{font:inherit;","""/* タイトルの絵と映像。横長の画面は 横長の絵だけ */
#tb{position:absolute;inset:0;pointer-events:none;overflow:hidden}#tb img,#tb video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#tb video{opacity:0}#tb video.on{opacity:1}
@media (min-aspect-ratio:1/1){#tb{background:url(./title-wide.webp) center/cover}#tb img,#tb video{display:none}}
button{font:inherit;""")])

if ART: OUT={ART[1]:OUT[JS]}
for p,s in OUT.items(): open(p,'w',encoding='utf8').write(s)
print('当てた:',', '.join(os.path.basename(p) for p in OUT))
