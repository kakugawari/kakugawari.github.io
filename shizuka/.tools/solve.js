// 各面の降り方を探す (幅を決めた探索)。app.js の物理をそのまま使う
//   node shizuka/.tools/solve.js  → sol.json (ui-check.js の WAY に入れる。2〜3 分かかる)
const fs=require('fs');const src=fs.readFileSync(require('path').join(__dirname,'../app.js'),'utf8');
const a=src.indexOf('const W='),b=src.indexOf('// ---- ロケット');
const {ST,step,fresh,ground}=new Function(src.slice(a,b)+';return{ST,step,fresh,ground}')();
const HOLD=12/120;// 0.1秒ごとに指を決める
const ACT=[[0,0],[1,-1],[1,-.5],[1,0],[1,.5],[1,1],[1,-.2],[1,.2]];
const C=4;
function field(s){ // 発着場からの道のり
 const xs=s.line.map(p=>p[0]),x0=Math.min(...xs),x1=Math.max(...xs),y0=s.pad[2]-60,y1=430,w=Math.ceil((x1-x0)/C),h=Math.ceil((y1-y0)/C);
 const near=(x,y)=>{let m=1e9;for(const e of s.seg){if(e[4])continue;const dx=e[2]-e[0],dy=e[3]-e[1],L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-e[0])*dx+(y-e[1])*dy)/L));m=Math.min(m,Math.hypot(x-e[0]-t*dx,y-e[1]-t*dy))}return m};
 const D=new Float64Array(w*h).fill(1e9),cost=new Float64Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=near(x0+i*C,y0+j*C);cost[j*w+i]=n<7?1e6:1+Math.max(0,(16-n)/9)*2}
 const gx=Math.round(((s.pad[0]+s.pad[1])/2-x0)/C),gy=Math.round((s.pad[2]+8-y0)/C);for(let q=-1;q<=1;q++)cost[gy*w+gx+q]=1;
 D[gy*w+gx]=0;const B=[[]];B[0].push(gy*w+gx);const done=new Uint8Array(w*h);
 // 桶つきダイクストラ
 const put=(k,d)=>{const q=Math.floor(d);(B[q]=B[q]||[]).push(k)};
 for(let q=0;q<B.length&&q<4000;q++)for(const k of B[q]||[]){if(done[k])continue;done[k]=1;const i=k%w,j=(k-i)/w;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const u=i+dx,v=j+dy;if(u<0||v<0||u>=w||v>=h)continue;const n=v*w+u,nd=D[k]+cost[n]*Math.hypot(dx,dy)*C;if(cost[n]<1e6&&nd<D[n]){D[n]=nd;put(n,nd)}}}
 return(x,y)=>{const i=Math.round((x-x0)/C),j=Math.round((y-y0)/C);if(i<0||j<0||i>=w||j>=h)return 1e9;return D[j*w+i]}}
function solve(i,beam,want){const s=ST[i],F=field(s);let L=[{g:fresh(i),seq:[]}];const px=(s.pad[0]+s.pad[1])/2;let best=null;
 for(let n=0;n<400&&L.length;n++){const N=new Map();
  for(const o of L)ACT.forEach((A,ai)=>{const g={...o.g,path:[],pt:-1e9};for(let k=0;k<12&&!g.end;k++)step(g,1/120,!!A[0],A[1]);
   if(g.end){if(g.end.ok){const sc=(g.end.q?1:0)+(g.end.e?1:0),r={sc,t:g.t,fuel:g.fuel,v:g.end.v,seq:[...o.seq,ai],q:g.end.q,e:g.end.e};if(!best||r.sc>best.sc)best=r}return}
   const d=F(g.x,g.y);if(d>1e8)return;const sp=Math.hypot(g.vx,g.vy),vmax=Math.min(60,6+d*.45);
   const c=d+Math.max(0,sp-vmax)*6+Math.max(0,-g.vy-5-(g.y-s.pad[2])*.4)*5*(d<120)+Math.abs(g.a)*4-(g.fuel)*9+(d<60?Math.abs(g.x-px)*1.5+Math.abs(g.vx)*2:0);
   const key=[Math.round(g.x/3),Math.round(g.y/3),Math.round(g.vx/4),Math.round(g.vy/4),Math.round(g.a*4)].join();const q=N.get(key);if(!q||c<q.c)N.set(key,{c,g,seq:[...o.seq,ai]})});
  if(best&&best.sc>=want)return best;L=[...N.values()].sort((p,q)=>p.c-q.c).slice(0,beam)}
 return best}
const out=[];for(let i=0;i<10;i++){let r=null;for(const bm of[150,600,2000]){r=solve(i,bm,2);if(r&&r.sc>=2)break}console.log(i+1,ST[i].n,r&&{sc:r.sc,t:r.t.toFixed(1),fuel:(r.fuel/ST[i].fuel).toFixed(2),v:r.v.toFixed(1)});out.push(r&&r.seq.join(''))}
fs.writeFileSync('sol.json',JSON.stringify(out));
