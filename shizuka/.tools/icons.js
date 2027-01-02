// アイコンの見本 3 つを描く (ゲームの「初号機」の形を使う)。node shizuka/.tools/icons.js → icon-1.png 〜 icon-3.png。要 @napi-rs/canvas
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs');
const src=fs.readFileSync(require('path').join(__dirname,'../app.js'),'utf8');
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const game=c=>new Function('c','let now=.35;'+cut('const W=','const fix=')+cut('function flame','function ship()')+';return{ST,SH,FL,COL,W,R,rng,jag,craft,flame,set now(v){now=v}}')(c);
const L={game,createCanvas,save:(cv,f)=>fs.writeFileSync(f,cv.toBuffer('image/png'))};
const N=1024,W='#f2f0ea',R='#ff4a2b';
const mk=()=>{const cv=L.createCanvas(N,N),c=cv.getContext('2d');return[cv,c,L.game(c)]};
const path=(c,p,close)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close)c.closePath()};
// ---- 1 線画
{const[cv,c,G]=mk();c.fillStyle='#000';c.fillRect(0,0,N,N);const r=G.rng(8);c.fillStyle=W;
 for(let i=0;i<46;i++){c.globalAlpha=.35+r()*.6;const s=3+r()*5;c.fillRect(r()*N,r()*700,s,s)}c.globalAlpha=1;
 // 地球 (ゲームと同じ、線の密度で見せる明るい側)
 const er=180,ex=872,ey=212;c.save();c.beginPath();c.arc(ex,ey,er,0,7);c.fillStyle='#000';c.fill();c.clip();c.strokeStyle=W;c.lineWidth=9;for(let i=1;i<14;i++){const v=-er+i*er/7,h=Math.sqrt(Math.max(0,er*er-v*v)),e=-h*.1+Math.sin(i*1.7)*er*.1;c.beginPath();c.moveTo(ex-h,ey+v);c.lineTo(ex+e,ey+v);c.stroke()}c.restore();
 c.strokeStyle=W;c.lineWidth=14;c.beginPath();c.arc(ex,ey,er-6,1.4,4.9);c.stroke();
 // 月の地面と発着場
 const line=G.jag([[-60,700],[90,742],[190,850],[270,884],[754,884],[830,842],[930,716],[1090,660]],null,G.rng(4)).map(p=>p[1]>870&&p[0]>265&&p[0]<760?[p[0],884]:p);
 path(c,[...line,[1100,1100],[-60,1100]],1);c.fillStyle='#000';c.fill();path(c,line);c.strokeStyle=W;c.lineWidth=16;c.lineJoin='round';c.stroke();
 c.globalAlpha=.5;c.lineWidth=7;c.beginPath();const q=G.rng(5);for(let k=1;k<line.length-1;k++){if(line[k][0]>280&&line[k][0]<745&&k%2)continue;const d=30+q()*55;c.moveTo(line[k][0],line[k][1]+10);c.lineTo(line[k][0]-12+q()*8,line[k][1]+10+d)}c.stroke();c.globalAlpha=1;
 c.fillStyle=W;c.fillRect(270,872,484,28);c.fillStyle=R;for(const x of[270,754])c.fillRect(x-20,800,40,66);
 // 着陸船と炎
 const z=47,x=468,y=478;c.save();c.translate(x,y);c.rotate(.07);c.scale(z,-z);c.lineJoin='round';c.lineCap='round';
 c.strokeStyle=R;c.lineWidth=.85;c.beginPath();c.moveTo(-1.5,-4.5);c.lineTo(0,-8.3);c.lineTo(1.5,-4.5);c.stroke();c.lineWidth=.55;c.beginPath();c.moveTo(0,-5);c.lineTo(0,-5.9);c.stroke();
 c.strokeStyle=W;c.lineWidth=.5;for(const l of G.SH[0].s){c.beginPath();l.p.forEach((q,k)=>k?c.lineTo(...q):c.moveTo(...q));if(l.f){c.fillStyle=G.COL[l.f];c.fill()}c.stroke()}c.restore();L.save(cv,'icon-1.png')}
// ---- 2 ドット絵 (32x32 のます)
{const M=[
 '................................','.........w...............bbbb...','..w....................bbBBgggb.','......................bBBgggBBBb','.....................bBBgggggBBBb','...w..........w......bBBBggBBwwBb','.....................bBwwBBBBBBBb'];
 const[cv,c,G]=mk(),S=32,k=N/S,P=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x*k,y*k,w*k,h*k)};
 P(0,0,S,S,'#0b1030');P(0,0,S,8,'#070a22');
 [[3,3],[12,2],[7,7],[2,11],[28,15],[5,16],[17,1],[25,18],[1,20]].forEach(([x,y],i)=>P(x,y,1,1,i%3?'#8fa0d8':'#ffffff'));
 // 地球
 for(let y=0;y<13;y++)for(let x=0;x<13;x++){const dx=x-6,dy=y-6,d=Math.hypot(dx,dy);if(d>6.3)continue;const lit=dx*-.7+dy*-.5;let f=lit>1.5?'#4fb4ff':lit>-2?'#2b7be0':'#1a3f96';const land=(Math.sin(x*.9+y*.5)+Math.cos(y*1.1-x*.3)>.75);if(land)f=lit>-2?'#58c86a':'#2a7a58';if((y===3&&x>3&&x<9)||(y===8&&x>1&&x<6))f=lit>-2?'#ffffff':'#9ab4e0';P(19+x,0+y,1,1,f)}
 // 月
 const top=[25,25,25,26,26,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,26,26,25,25,24,24,24,24];top.forEach((t,x)=>{P(x,t,1,S-t,'#8a8fa8');P(x,t,1,1,'#e9ecf6');if(t+2<S)P(x,t+2,1,S-t-2,'#6c7190')});[[3,29,3],[12,30,4],[24,28,3],[28,30,2]].forEach(([x,y,w])=>{P(x,y,w,1,'#4b5072');P(x,y+1,w,1,'#a7acc4')});
 P(7,26,1,1,'#ff4a2b');P(23,26,1,1,'#ff4a2b');P(7,27,17,1,'#ffffff');
 // 着陸船 (初号機)。k ふち w 白 l 灰 d 影 g 窓 o 朱
 const s=['...........l....','..........l.....','.....wwwwww.....','....wwwwwlll....','...wwgggwllld...','...wwgcggllld...','...wwggggllld...','...wwwwwwllld...','....wwwwllld....','..yyyyyyyyyyyo..','..ooooooooooor..','..oyyoyyoyyoor..','..ooooooooooor..','..ll.ldddd.ll...','.ll..lldddd.ll..','.l..llldddd..l..','lll.........lll.'],cm={k:'#1a1d36',w:'#ffffff',l:'#ccd2e6',d:'#8d94b8',g:'#2b7be0',c:'#9fe0ff',o:'#ffb52e',r:'#c97a12',y:'#e0921a',Y:'#ffe08a'};
 s.forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='.')P(6+x,5+y,1,1,cm[q])}));
 // 炎
 ['rooor','royor','.oyo.','.ryr.','..r..'].forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='.')P(11+x,21+y,1,1,{r:'#ff4a2b',o:'#ff9a2b',y:'#fff3b0'}[q])}));L.save(cv,'icon-2.png')}
// ---- 3 アニメ風
{const[cv,c,G]=mk();let g=c.createLinearGradient(0,0,0,N);g.addColorStop(0,'#0a0f3c');g.addColorStop(.6,'#2a2f86');g.addColorStop(1,'#7a4fae');c.fillStyle=g;c.fillRect(0,0,N,N);const r=G.rng(12);
 for(let i=0;i<60;i++){const x=r()*N,y=r()*720,s=2+r()*6;c.globalAlpha=.5+r()*.5;c.fillStyle='#fff';c.beginPath();c.moveTo(x,y-s*2);c.quadraticCurveTo(x,y,x+s*2,y);c.quadraticCurveTo(x,y,x,y+s*2);c.quadraticCurveTo(x,y,x-s*2,y);c.quadraticCurveTo(x,y,x,y-s*2);c.fill()}c.globalAlpha=1;
 // 地球
 const ex=700,ey=300,er=345;g=c.createRadialGradient(ex,ey,er*.9,ex,ey,er*1.3);g.addColorStop(0,'rgba(120,210,255,.75)');g.addColorStop(1,'rgba(120,210,255,0)');c.fillStyle=g;c.fillRect(0,0,N,N);
 c.save();c.beginPath();c.arc(ex,ey,er,0,7);c.fillStyle='#2f8cf0';c.fill();c.clip();c.fillStyle='#4cc47a';const blob=(x,y,a,b,t)=>{c.beginPath();for(let i=0;i<=40;i++){const q=i/40*6.283,m=1+.22*Math.sin(q*3+t)+.1*Math.sin(q*7+t*2);c.lineTo(x+Math.cos(q)*a*m,y+Math.sin(q)*b*m)}c.fill()};blob(620,150,150,90,1);blob(820,380,130,120,2.4);blob(560,480,90,70,4);
 c.fillStyle='rgba(255,255,255,.92)';for(const[x,y,w]of[[520,250,200],[760,215,170],[680,420,210],[880,540,150]]){c.beginPath();c.ellipse(x,y,w*.5,17,-.12,0,7);c.ellipse(x+w*.18,y-15,w*.26,17,-.12,0,7);c.fill()}
 c.beginPath();c.rect(0,0,N,N);c.moveTo(ex-95+er*1.02,ey-70);c.arc(ex-95,ey-70,er*1.02,0,Math.PI*2);c.fillStyle='rgba(18,20,90,.5)';c.fill('evenodd');c.restore();
 // 月の地面
 c.beginPath();c.moveTo(-20,850);c.bezierCurveTo(200,770,380,900,560,880);c.bezierCurveTo(760,860,880,790,1044,810);c.lineTo(1044,1044);c.lineTo(-20,1044);c.closePath();g=c.createLinearGradient(0,800,0,N);g.addColorStop(0,'#f4efff');g.addColorStop(.35,'#bdb4e6');g.addColorStop(1,'#6f63b0');c.fillStyle=g;c.fill();c.strokeStyle='#1c1548';c.lineWidth=14;c.stroke();
 for(const[x,y,w]of[[150,930,90],[820,920,110],[930,990,60]]){c.fillStyle='#8678c4';c.beginPath();c.ellipse(x,y,w,w*.26,0,0,7);c.fill();c.fillStyle='#5b4f9c';c.beginPath();c.ellipse(x,y-w*.05,w*.86,w*.17,0,0,7);c.fill()}
 // 炎の光と煙
 const x=490,y=455,z=47;g=c.createRadialGradient(x-10,y+330,20,x-10,y+330,330);g.addColorStop(0,'rgba(255,190,90,.95)');g.addColorStop(1,'rgba(255,110,60,0)');c.fillStyle=g;c.fillRect(0,0,N,N);
 const pf=[[-300,442,40],[-232,425,64],[-150,442,82],[-60,470,52],[50,470,52],[150,440,84],[238,424,62],[306,440,40]];
 c.fillStyle='#1c1548';for(const[dx,dy,q]of pf){c.beginPath();c.arc(x+dx,y+dy,q+9,0,7);c.fill()}c.fillStyle='#ffcf9e';for(const[dx,dy,q]of pf){c.beginPath();c.arc(x+dx,y+dy,q,0,7);c.fill()}c.fillStyle='#fff';for(const[dx,dy,q]of pf){c.beginPath();c.arc(x+dx-q*.06,y+dy-q*.2,q*.82,0,7);c.fill()}
 c.save();c.translate(x,y);c.rotate(.07);c.scale(z,-z);c.lineJoin=c.lineCap='round';
 const fl=(w,h,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(-w,-3.6);c.quadraticCurveTo(-w*1.25,-3.6-h*.5,0,-3.6-h);c.quadraticCurveTo(w*1.25,-3.6-h*.5,w,-3.6);c.fill()};fl(2,5.6,'#ff4a2b');fl(1.4,4.1,'#ffae2b');fl(.8,2.6,'#fff6c8');
 const sh=(p,f,lw=.34)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();if(f){c.fillStyle=f;c.fill()}c.strokeStyle='#1c1548';c.lineWidth=lw;c.stroke()};
 // 脚 (初号機の線)
 for(const s of[-1,1]){for(const[lw,co]of[[.95,'#1c1548'],[.42,'#ffd15c']]){c.strokeStyle=co;c.lineWidth=lw;c.beginPath();c.moveTo(s*4.6,-.4);c.lineTo(s*6.6,-5);c.moveTo(s*2.6,-2);c.lineTo(s*6.1,-3.8);c.moveTo(s*5.3,-5);c.lineTo(s*7.9,-5);c.stroke()}}
 c.strokeStyle='#1c1548';c.lineWidth=.42;c.beginPath();c.moveTo(2,6.1);c.lineTo(2.9,8.4);c.stroke();c.fillStyle=R;c.beginPath();c.arc(2.95,8.6,.45,0,7);c.fill();c.lineWidth=.25;c.stroke();
 sh([[-.95,-2],[.95,-2],[1.9,-3.9],[-1.9,-3.9]],'#7f86b8');
 const top=[[1.2,6.5],[3.2,5.4],[4.2,3],[3,1]],all=[...top,...top.slice().reverse().map(a=>[-a[0],a[1]])];sh(all,'#ffffff');c.save();c.beginPath();all.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.clip();c.fillStyle='#b9c0ea';c.beginPath();c.moveTo(1.2,7);c.lineTo(2.2,3.6);c.lineTo(1.4,.8);c.lineTo(6,.8);c.lineTo(6,7);c.fill();c.restore();sh(all,null);
 sh([[-4.6,1],[4.6,1],[4.6,-2],[-4.6,-2]],'#ffc23d');c.fillStyle='#e08a1e';c.fillRect(1.9,-1.85,2.55,2.7);c.fillStyle='#fff0a8';c.fillRect(-4.3,.25,5.8,.42);sh([[-4.6,1],[4.6,1],[4.6,-2],[-4.6,-2]],null);
 sh([[-1.9,2.7],[0,5.1],[1.9,2.7]],'#2fc0ff');c.fillStyle='#d8f6ff';c.beginPath();c.moveTo(-1.35,2.95);c.lineTo(0,4.65);c.lineTo(.1,3.9);c.lineTo(-.65,2.95);c.fill();c.restore();L.save(cv,'icon-3.png')}
