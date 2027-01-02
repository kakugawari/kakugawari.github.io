const fs=require('fs'),s=fs.readFileSync(__dirname+'/../../app.js','utf8');
const a=s.indexOf('/* ───────── 人（おもちゃの人形'),b=s.indexOf('const dyT=mkToys');const line=(q)=>{const i=s.indexOf(q);return s.slice(i,s.indexOf('\n',i))};
const src=`const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));const toy=(l,c,R,U,h,r,col,m,s)=>l.push({c,R,U,h,r:typeof r==='number'?[r,r,r]:r,col,m,s});let P1,P2;`+EX()+s.slice(a,b)+`return {BODY,drawActor,get toys(){return toys},set toys(v){toys=v}}`;
function EX(){let o='';for(const q of['const cross=','const INK=']){const i=s.indexOf(q);if(i<0){console.error('no',q);continue}o+=s.slice(i,s.indexOf('\n',i))+'\n'}return o}
const G=new Function(src)();
const base={inv:0,spin:0,hz:0,t:1.2,sl:0,vx:0,vz:0,ph:0,hold:0,cv:0,to:0,x:0,y:0,z:0,sw:0,bs:1,side:1,team:1};
module.exports=(o)=>{G.toys=[];G.drawActor({...base,...o});return G.toys};
if(require.main===module){const t=module.exports(JSON.parse(process.argv[2]||'{}'));console.log(JSON.stringify(t))}
module.exports.groups=G.BODY[1].map(p=>p.g);
module.exports.BODY=G.BODY[1];
