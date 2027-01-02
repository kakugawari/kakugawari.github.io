// 見本1: おぼんの上で、円を一筆でかくおもちゃの侍 (ゲームの人形の部品をそのまま使う)
const doll=require('./dump.js'),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)};
const lin=c=>c.map(x=>Math.pow(x,2.2));const out=[];const P=(ty,c,R,U,h,r,col,m,g)=>out.push([ty,...c,...R,...U,...h,...r,...lin(col),m,g].map(x=>+x.toFixed(5)).join(' '));
const k=1.98,yaw=.16,O=[-.13,0,-.05];const A=doll({to:yaw,t:1.2}),G=doll.groups,BD=doll.BODY;
const rx3=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]},rz3=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]]},ry3=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]};
G.forEach((g,i)=>{let t=A[i];if(g==='a'){ // 右うでは横へのばして筆をにぎる
  const p=BD[i],pv=[4.4,8.9,0],rot=v=>ry3(rz3(rx3(v,0),1.50),yaw-.62),q=rot(p.p.map((v,j)=>(v-pv[j])*(j===1?1.12:1))),b=ry3(pv,yaw);t={...t,c:q.map((v,j)=>(v+b[j])*1.02/16),R:rot(p.R),U:rot(p.U)}}
 P(0,t.c.map((v,j)=>v*k+O[j]),t.R,t.U,t.h.map(v=>v*k),t.r.map(v=>v*k),t.col,t.m,t.s)});
const Y=[0,1,0],X=[1,0,0];
{ // 大筆: 穂先が線のおわりに着いていて、柄は右上へ
 const tip=[.96,.0,.52],d=nrm([.07,.97,-.07]),e=nrm(cross(d,[0,0,1])),W=1.12,at=l=>tip.map((v,i)=>v+d[i]*l*W),Q=(l,n,w,col,m,g,r,ty=1)=>P(ty,at(l),e,d,[w*W,n*W,w*W],[r*W,0,0],col,m,g);
 Q(.46,.47,.31,[1,1,1],7,1,0,3);Q(.95,.07,.235,[.84,.16,.09],0,.9,.035);Q(1.045,.035,.20,[1,.78,.2],0,1,.03);Q(1.72,.70,.092,[.82,.60,.33],2,.6,.04);Q(2.42,.05,.112,[.84,.16,.09],0,.9,.04)}
P(1,[0,-.06,0],X,Y,[2.28,.06,0],[.03,0,0],[.985,.965,.915],11,.06);
P(1,[0,-.18,0],X,Y,[2.75,.06,0],[.05,0,0],[.62,.24,.12],10,.9);
P(2,[0,-.04,0],X,Y,[2.72,.20,.085],[.08,0,0],[.50,.13,.08],10,1);
P(0,[0,-.74,0],X,Y,[30,.5,30],[.1,.1,.1],[.72,.45,.24],12,.35);
const e=(process.env.EYE||'.35,4.5,8.9').split(',').map(Number),at=(process.env.AT||'.10,1.06,0').split(',').map(Number);
console.log([...e,...at,process.env.FOV||22.6,process.env.AP||.10,Math.hypot(...e.map((v,i)=>v-at[i]))-.9,process.env.MODE||0,1].join(' '));console.log('-.45 .95 .62');console.log(out.join('\n'));
