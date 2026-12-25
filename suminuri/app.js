{
'use strict';
const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b=0)=>b+Math.random()*(a-b),TAU=Math.PI*2;
const angTo=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const store=Shell.createStore({app:APP.id,defaults:{app:{fluid:1,look:1,snd:1,st:0,v:0}}}),mem=store.data.app,keep=()=>store.save(); // 記録は共通の殻で kakugawari:suminuri に

/* ───────── 広場。まるい和紙(半径RD)。高さは0.25mきざみで、ゆるい段は筆の線がとぎれない。180度まわすと同じ形（公平） ───────── */
const S=28,MID=14,RD=12.5,U=.25,HT=new Uint8Array(S*S),WALK=new Uint8Array(S*S);
let RAIN=0;const BR=new Uint8Array(S*S),FN=56,FL=new Float32Array(FN*FN*2); // RAIN 雨と川がある広場、BR 川をまたぐ橋、FL 川の流れ(m/s)
let RH=0,stage=0; // RH まん中の穴の半径（0 なら穴なし）
const both=(x,z,h)=>{HT[x+z*S]=h;HT[S-1-x+(S-1-z)*S]=h},each=f=>{for(let z=0;z<S;z++)for(let x=0;x<S;x++)f(x,z)};
/* 広場を足すときは、ここへ1つ足すだけ。hole 穴の半径、make 高さを置く */
const RIV=[[11,14],[7.5,15.4],[4,14.4],[.6,16.2]];
const STAGES=[
 {n:'丘の庭',hole:0,make(){each((x,z)=>{const d=Math.hypot(x+.5-MID,z+.5-MID);HT[x+z*S]=d<2?4:d<2.9?3:d<3.8?2:d<4.8?1:0}); // まん中の丘
   for(let z=8;z<11;z++)for(let x=5;x<9;x++)both(x,z,7);                              // のぼる高台
   [1,2,3,4,3,2,1].forEach((h,i)=>{for(let z=8;z<11;z++)both(16+i,z,Math.max(h,HT[16+i+z*S]))})}}, // たいこ橋
 {n:'円窓',hole:5,make(){[1,2,3,4,4].forEach((h,i)=>{for(let z=13;z<15;z++)both(9+i,z,h)}); // 穴をわたる橋
   for(let z=7;z<10;z++)for(let x=5;x<8;x++)both(x,z,6);                               // のぼる高台
   each((x,z)=>{const d=Math.hypot(x+.5-20.2,z+.5-7.6);if(d<1.5)both(x,z,2);else if(d<2.6)both(x,z,1)})}},
 /* 雨の庭：地面は1段目、高さ0が水。泉の島から左右へ川が流れ、ふちから落ちる。島や橋をぬると、その下流がずっと同じ色に染まる */
 {n:'雨の庭',hole:0,rain:1,make(){HT.fill(1);const near=(x,z)=>{let b=9;for(let i=1;i<RIV.length;i++){const[p,q]=RIV[i-1],[u,v]=RIV[i],t=clamp(((x-p)*(u-p)+(z-q)*(v-q))/((u-p)**2+(v-q)**2),0,1);b=Math.min(b,Math.hypot(x-p-(u-p)*t,z-q-(v-q)*t))}return b};
   each((x,z)=>{const d=Math.hypot(x+.5-MID,z+.5-MID);if(d<3.4||near(x+.5,z+.5)<1.35)both(x,z,0)});
   for(let z=13;z<15;z++)for(let x=13;x<15;x++)both(x,z,2);                               // 泉の島
   for(let x=6;x<8;x++)for(let z=12;z<18;z++){const w=!HT[x+z*S];both(x,z,w?3:2);if(w)BR[x+z*S]=BR[S-1-x+(S-1-z)*S]=1} // 橋
   for(let z=6;z<9;z++)for(let x=7;x<10;x++)both(x,z,7);                                  // のぼる高台
   each((x,z)=>{const d=Math.hypot(x+.5-20,z+.5-7.8);if(d<1.5)both(x,z,3);else if(d<2.6)both(x,z,2)});
   for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){let x=(i+.5)/2-MID,z=(j+.5)/2-MID,k=1;if(x>0){x=-x;z=-z;k=-1}const d=Math.hypot(x,z)||.1;let u=x/d,v=z/d,sp=1.5;
     if(d>3){let b=9;for(let n=1;n<RIV.length;n++){const p=RIV[n-1][0]-MID,q=RIV[n-1][1]-MID,U=RIV[n][0]-MID-p,V=RIV[n][1]-MID-q,L=Math.hypot(U,V),t=clamp(((x-p)*U+(z-q)*V)/(L*L),0,1),e=Math.hypot(x-p-U*t,z-q-V*t);if(e<b){b=e;u=U/L;v=V/L}}sp=2.1}
     FL[(i+j*FN)*2]=u*k*sp;FL[(i+j*FN)*2+1]=v*k*sp}}}];
const flowAt=(x,z)=>{const i=((clamp(x,0,S-.1)*2|0)+(clamp(z,0,S-.1)*2|0)*FN)*2;return[FL[i],FL[i+1]]},isWater=(x,z)=>RAIN>0&&!hc(x,z);  // 低い丘
const hc=(x,z)=>x<0||z<0||x>=S||z>=S?0:HT[(x|0)+(z|0)*S],hy=(x,z)=>hc(x,z)*U;
/* 紙の上か（m はふちからの余裕）。穴の上は、橋の幅だけ紙 */
const inR=(x,z,m=0)=>{const X=x-MID,Z=z-MID,d=Math.hypot(X,Z);return d<RD-m&&(!RH||d>RH+m||Math.abs(Z)<1-m)};
/* ふちと穴から出ないように、いちばん近い紙の上へもどす */
const keepOn=a=>{const m=.38,X=a.x-MID,Z=a.z-MID,l=Math.hypot(X,Z)||.01;if(l>RD-m){a.x=MID+X/l*(RD-m);a.z=MID+Z/l*(RD-m)}else if(RH&&l<RH+m&&Math.abs(Z)>1-m){if(Math.abs(Z)-(1-m)<RH+m-l)a.z=MID+Math.sign(Z)*(1-m);else{a.x=MID+X/l*(RH+m);a.z=MID+Z/l*(RH+m)}}};
/* 歩いて行ける所（1歩で0.5mまで）。それ以外の上は、壁をのぼって行く */
function mkWalk(){WALK.fill(0);const q=[MID+24*S];WALK[q[0]]=1;for(let i=0;i<q.length;i++){const c=q[i],x=c%S,z=c/S|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b,n=X+Z*S;if(X<0||Z<0||X>=S||Z>=S||WALK[n]||!inR(X+.5,Z+.5,.45)||HT[n]-HT[c]>2)continue;WALK[n]=1;q.push(n)}}}
const walkable=(x,z)=>x>=0&&z>=0&&x<S&&z<S&&WALK[(x|0)+(z|0)*S]>0;

/* ───────── WebGL ───────── */
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('test')});
const floatOK=gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
if(!gl||!floatOK){$('none').hidden=false;$('title').hidden=true}
else{
cv.addEventListener('webglcontextlost',e=>{e.preventDefault()});cv.addEventListener('webglcontextrestored',()=>location.reload());
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2D;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+s);gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const FULL=`out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,.9999,1);}`;
const texNew=(w,h,int,fmt,type,data,filt,wrap)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,type,data);for(const k of['MIN','MAG'])gl.texParameteri(gl.TEXTURE_2D,gl[`TEXTURE_${k}_FILTER`],filt);for(const k of['S','T'])gl.texParameteri(gl.TEXTURE_2D,gl[`TEXTURE_WRAP_${k}`],wrap);return t};
const fbo=(n,int,fmt,type,filt)=>{const t=texNew(n,n,int,fmt,type,null,filt,gl.CLAMP_TO_EDGE),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,n}};
const two=(...a)=>{let r=fbo(...a),w=fbo(...a);return{get r(){return r},get w(){return w},swap(){[r,w]=[w,r]}}};
const bind=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);return i};
const HF=gl.HALF_FLOAT,LIN=gl.LINEAR,NEA=gl.NEAREST;

/* 紙のせんいとむら。くり返してもつながるノイズ */
const NT=256,ntex=(()=>{const d=new Uint8Array(NT*NT*4),lay=n=>{const g=new Float32Array(n*n).map(()=>Math.random());return(x,y)=>{const a=x/NT*n,b=y/NT*n,i=a|0,j=b|0,s=t=>t*t*(3-2*t),u=s(a-i),v=s(b-j),q=(p,r)=>g[p%n+r%n*n];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)}};
 const mk=()=>{const L=[8,16,32,64,128].map(lay);return(x,y)=>L.reduce((s,f,i)=>s+f(x,y)*.5**(i+1),0)/.97};const A=mk(),B=mk(),fib=new Float32Array(NT*NT);
 for(let k=0;k<620;k++){let x=rnd(NT),y=rnd(NT),a=rnd(TAU);const l=rnd(46,8),c=rnd(.09,-.09),s=rnd(1,.3);for(let i=0;i<l;i++){const j=((x|0)+NT)%NT+((y|0)+NT)%NT*NT;fib[j]=Math.max(fib[j],s);x+=Math.cos(a);y+=Math.sin(a);a+=c}}
 for(let y=0;y<NT;y++)for(let x=0;x<NT;x++){const i=x+y*NT;d[i*4]=clamp((A(x,y)-.5)*1.9+.5,0,1)*255;d[i*4+1]=clamp((B(x,y)-.5)*1.9+.5,0,1)*255;d[i*4+2]=fib[i]*255;d[i*4+3]=Math.random()*255}
 const t=texNew(NT,NT,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,d,LIN,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t})();
const ftex=texNew(FN,FN,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(FN*FN*4).fill(127),LIN,gl.CLAMP_TO_EDGE);
const RIVER=`uniform sampler2D uF,uD;uniform float uRn;bool wat(float h){return uRn>.5&&h<.1;}vec2 back(vec2 v,float dt){vec2 c=v-dt*(texture(uF,v).rg-.498)*8./${S}.;float q=hh(c);if(q>.6){vec4 b=texture(uD,c);if(b.r+b.g<.25){c=v-normalize(texture(uF,v).rg-.498+1e-5)*2.6/${S}.;return hh(c)<.1?c:v;}}return q<.1||q>.4?c:v;}\n`; // 川：上流の色をひきよせる。島や、ぬった橋の色が流れ出す。ぬっていない橋の下は、上流の色がくぐる
const htex=texNew(S,S,gl.R8,gl.RED,gl.UNSIGNED_BYTE,HT,NEA,gl.CLAMP_TO_EDGE);
const HF_=`uniform sampler2D uH;float hh(vec2 u){return texture(uH,u).r*63.75;}\n`; // 高さ(m)

/* ───────── 墨の流体（駒花火の水墨エンジンを、床いちまい分に作りかえた物） ───────── */
const SIM=128,DYE=+Q.get('dye')||1024,OWN=112;
const vel=two(SIM,gl.RG16F,gl.RG,HF,LIN),prs=two(SIM,gl.R16F,gl.RED,HF,NEA),dvg=fbo(SIM,gl.R16F,gl.RED,HF,NEA),crl=fbo(SIM,gl.R16F,gl.RED,HF,NEA);
const wet=two(DYE,gl.RGBA16F,gl.RGBA,HF,LIN),dry=two(DYE,gl.RGBA16F,gl.RGBA,HF,LIN),own=fbo(OWN,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,NEA);
const NB=`in vec2 v;out vec4 o;uniform vec2 px;
#define SM(t,x,y) texture(t,v+vec2(x,y)*px)\n`;
const pCurl=prog(FULL,NB+`uniform sampler2D uV;void main(){o=vec4(.5*(SM(uV,1,0).y-SM(uV,-1,0).y-SM(uV,0,1).x+SM(uV,0,-1).x));}`);
const pVort=prog(FULL,NB+`uniform sampler2D uV,uC;uniform float dt;void main(){float L=SM(uC,-1,0).x,R=SM(uC,1,0).x,T=SM(uC,0,1).x,B=SM(uC,0,-1).x,C=SM(uC,0,0).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=16.*C;f.y*=-1.;o=vec4(clamp(SM(uV,0,0).xy+f*dt,-30.,30.),0,1);}`);
const pDiv=prog(FULL,NB+`uniform sampler2D uV;void main(){vec2 C=SM(uV,0,0).xy;float L=v.x<px.x?-C.x:SM(uV,-1,0).x,R=v.x>1.-px.x?-C.x:SM(uV,1,0).x,T=v.y>1.-px.y?-C.y:SM(uV,0,1).y,B=v.y<px.y?-C.y:SM(uV,0,-1).y;o=vec4(.5*(R-L+T-B));}`);
const pPrs=prog(FULL,NB+`uniform sampler2D uP,uD;uniform float k;void main(){o=vec4((SM(uP,-1,0).x+SM(uP,1,0).x+SM(uP,0,1).x+SM(uP,0,-1).x)*k*.25-SM(uD,0,0).x*.25);}`);
const pGrad=prog(FULL,NB+`uniform sampler2D uP,uV;void main(){o=vec4(SM(uV,0,0).xy-vec2(SM(uP,1,0).x-SM(uP,-1,0).x,SM(uP,0,1).x-SM(uP,0,-1).x),0,1);}`);
const pAdvV=prog(FULL,HF_+`in vec2 v;out vec4 o;uniform sampler2D uV;uniform float dt;void main(){vec2 c=v-dt*texture(uV,v).xy/${S}.;o=vec4(texture(uV,c).xy*exp(-2.4*dt),0,1);}`);
/* ぬれた墨：流れと紙のせんいで運ぶ。段のちがう所へは広がらない */
const pAdvW=prog(FULL,HF_+RIVER+`in vec2 v;out vec4 o;uniform sampler2D uV,uW,uN;uniform float dt,uFl;void main(){vec4 n=texture(uN,v*7.);vec2 c=v-dt*(texture(uV,v).xy*uFl+(n.xy-.5)*.34)/${S}.;float h=hh(v);if(wat(h))c=back(c,dt);else if(abs(hh(c)-h)>.3)c=v;vec4 w=texture(uW,c);vec2 k=(n.yx-.5)*.006+vec2(.0016,-.0011);if(abs(hh(c+k)-h)<.3&&abs(hh(c-k)-h)<.3)w=mix(w,.5*(texture(uW,c+k)+texture(uW,c-k)),.22);o=w*exp(-(uRn>.5?1.15:1.75)*dt);}`);
/* かわいて紙にのこる墨。新しい色が前の色をおおう */
const pDry=prog(FULL,HF_+RIVER+`in vec2 v;out vec4 o;uniform sampler2D uW,uN;uniform float dt;void main(){bool W=wat(hh(v));vec4 w=texture(uW,v),d=texture(uD,W?back(v,dt):v);if(W)d*=vec4(vec3(exp(-.09*dt)),exp(-1.2*dt));float t=w.r+w.g,k=1.-exp(-smoothstep(.09,.4,t)*9.*dt),n=texture(uN,v*3.3).g;o=vec4(mix(d.rgb,vec3(w.rg/max(t,1e-4),clamp(w.b/max(t,1e-4)*.8-.12+(n-.5)*.55,0.,1.)),k),mix(d.a,(w.r-w.g)/max(t,1e-4),(1.-exp(-smoothstep(.03,.16,t)*4.*dt))));}`);
const pOwn=prog(FULL,`in vec2 v;out vec4 o;uniform sampler2D uD;void main(){vec2 s=vec2(0);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++)s+=texture(uD,v+vec2(i,j)/${OWN*3}.).rg;o=vec4(s/9.,0,1);}`);
/* 着弾。1つの四角に1しずく */
const pSpl=prog(HF_+`layout(location=0) in vec4 a;layout(location=1) in vec4 b;out vec2 p;flat out vec4 A,B;out vec2 vU;void main(){p=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*1.55;vec2 q=a.xy+p*a.z;vU=q/${S}.;A=a;B=b;gl_Position=vec4(vU*2.-1.,0,1);}`,
HF_+`in vec2 p,vU;flat in vec4 A,B;uniform float uK;out vec4 o;float h1(float x){return fract(sin(x*127.1)*43758.5);}float vn(float x){float i=floor(x),f=x-i;return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}void main(){float r=length(p);
if(uK>.5&&uK<1.5){o=vec4(B.xy*exp(-r*r*2.2),0,0);return;}
float up=hh(vU)-hh(A.xy/${S}.);if(up>.3||up<-.6)discard;
if(A.w>3.5){ // 筆の線：進む向きに毛のすじ。墨がへるほど、かすれる
 vec2 d=normalize(B.xy+1e-4);float al=dot(p,d),ac=dot(p,vec2(-d.y,d.x)),s=B.w*61.,n=vn(ac*8.+s)*.55+vn(ac*21.+s*3.)*.45;
 n-=(1.-B.z)*.34*vn(dot(vU*28.,d)*2.6+floor(ac*9.)*7.3);float th=mix(.60,.13,B.z)+.42*smoothstep(.62,1.,abs(ac));
 float a=smoothstep(1.,.86,length(vec2(al*1.35,ac)))*smoothstep(th,th+.05,n),q=uK>1.5?1.:.17;o=vec4(A.w<5.5?a*q:0.,A.w<5.5?0.:a*q,a*q*clamp(-.35+n*1.9,0.,1.),a);return;}
if(uK>1.5)discard;
float s=B.w*37.,g=atan(p.y,p.x),e=1.+.11*sin(g*3.+s)+.08*sin(g*5.-s*2.3)+.05*sin(g*9.+s*4.1),a=smoothstep(e,e-.42,r)*B.z;o=vec4(A.w<1.5?a:0.,A.w<1.5?0.:a,a,a);}`);
const sV=gl.createVertexArray(),sB=gl.createBuffer();gl.bindVertexArray(sV);gl.bindBuffer(gl.ARRAY_BUFFER,sB);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)}
const nul=gl.createVertexArray();
let spl=[];
/* 場所x,z 大きさr 組1/2 流れvx,vz こさ */
const splat=(x,z,r,t,vx=0,vz=0,k=1)=>{if(spl.length<8*160)spl.push(x,z,r,t,vx,vz,k,Math.random())};
/* 筆の毛のあとがのこる一打ち。wet 墨の多さ0〜1、sd は線ごとに同じ数（すじがつながる） */
const bristle=(x,z,r,t,vx,vz,wet,sd)=>{if(spl.length<8*160)spl.push(x,z,r,t+4,vx,vz,wet,sd)};
const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
const pass=(P,to,tx,set)=>{gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,to.f);gl.viewport(0,0,to.n,to.n);let i=0;for(const k in tx)gl.uniform1i(P.u[k],bind(i++,tx[k]));if(P.u.px)gl.uniform2f(P.u.px,1/SIM,1/SIM);for(const k in set)if(P.u[k])gl.uniform1f(P.u[k],set[k]);tri()};
function fluid(dt){
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
 if(spl.length){const n=spl.length/8;gl.bindBuffer(gl.ARRAY_BUFFER,sB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(spl),gl.STREAM_DRAW);spl=[];gl.bindVertexArray(sV);gl.useProgram(pSpl.p);gl.uniform1i(pSpl.u.uH,bind(0,htex));gl.enable(gl.BLEND);
  for(const k of[0,2,1]){const t=[wet,vel,dry][k].r;gl.colorMask(true,true,true,k!==2);gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,t.n,t.n);gl.uniform1f(pSpl.u.uK,k);gl.blendFunc(gl.ONE,k===1?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}gl.disable(gl.BLEND)}
 paintWall();gl.bindVertexArray(nul);
 if(mem.fluid){
  pass(pCurl,crl,{uV:vel.r.t});pass(pVort,vel.w,{uV:vel.r.t,uC:crl.t},{dt});vel.swap();pass(pDiv,dvg,{uV:vel.r.t});
  for(let i=0;i<14;i++){pass(pPrs,prs.w,{uP:prs.r.t,uD:dvg.t},{k:i?1:.8});prs.swap()}
  pass(pGrad,vel.w,{uP:prs.r.t,uV:vel.r.t});vel.swap();pass(pAdvV,vel.w,{uV:vel.r.t,uH:htex},{dt});vel.swap()}
 pass(pAdvW,wet.w,{uV:vel.r.t,uW:wet.r.t,uN:ntex,uH:htex,uF:ftex,uD:dry.r.t},{dt,uFl:mem.fluid?1:0,uRn:RAIN});wet.swap();
 pass(pDry,dry.w,{uW:wet.r.t,uD:dry.r.t,uN:ntex,uH:htex,uF:ftex},{dt,uRn:RAIN});dry.swap()}
function wipe(){spl=[];wsp=[];drips=[];wmap.fill(0);gl.clearColor(0,0,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,wall.f);gl.clear(gl.COLOR_BUFFER_BIT);for(const d of[vel,prs,wet,dry])for(const t of[d.r,d.w]){gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.clear(gl.COLOR_BUFFER_BIT)}map.fill(0);wait=null;tally()}

/* 壁の横の面。ひとつづきの壁ごとに、1枚の絵(32m×32m)へ帯で並べる */
const WD=[[1,0],[-1,0],[0,1],[0,-1]],wall=fbo(1024,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,LIN),face=new Map(),ROW=2.9;
function mkFaces(){face.clear();const g=new Map();for(let z=0;z<S;z++)for(let x=0;x<S;x++)WD.forEach(([a,b],k)=>{const X=x+a,Z=z+b;if(X<0||Z<0||X>=S||Z>=S||hc(x,z)-hc(X,Z)<3)return;const A=(x+.5)*b-(z+.5)*a,q=k+'_'+(a?x:z);if(!g.has(q))g.set(q,[]);g.get(q).push({i:(x+z*S)*4+k,A})});
 let row=0,u=0;for(const l of g.values()){l.sort((p,q)=>p.A-q.A);for(let i=0;i<l.length;){let j=i+1;while(j<l.length&&l[j].A-l[j-1].A<1.01)j++;const n=j-i;if(u+n>32){u=0;row++}for(let k=i;k<j;k++)face.set(l[k].i,{A:l[k].A,u:u+k-i+.5,u0:u,u1:u+n,v:row*ROW+.15});u+=n+.25;i=j}}if((row+1)*ROW>32)console.warn('wall atlas full')}
const pWal=prog(`layout(location=0) in vec4 a;layout(location=1) in vec4 b;out vec2 p,vU;flat out vec4 A,B;void main(){p=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*1.4;vU=a.xy+p*a.z;A=a;B=b;gl_Position=vec4(vU/16.-1.,0,1);}`,
`in vec2 p,vU;flat in vec4 A,B;uniform sampler2D uN;out vec4 o;void main(){if(vU.x<B.x||vU.x>B.y)discard;float s=B.w*37.,g=atan(p.y,p.x),e=1.+(.11*sin(g*3.+s)+.08*sin(g*5.-s*2.3))*step(.2,A.z),a=smoothstep(e,e-.45,length(p));o=vec4(A.w<1.5?a:0.,A.w<1.5?0.:a,a*clamp(.45+(texture(uN,vU*.21).g-.5)*.9,0.,1.),a);}`);
let wsp=[],drips=[];
const wmap=new Uint8Array(256*256);
const wput=(f,u,v,R,t)=>{if(wsp.length<8*400)wsp.push(u,v,R,t,f.u0,f.u1,0,Math.random());if(R<.12)return;const q=R*.82;for(let j=Math.max(0,Math.floor((v-q)*8));j<=(v+q)*8&&j<256;j++)for(let i=Math.max(0,Math.ceil(Math.max(u-q,f.u0)*8-.5));i<=Math.min(u+q,f.u1)*8-.5;i++)if(Math.hypot((i+.5)/8-u,(j+.5)/8-v)<q)wmap[i+j*256]=t};
/* 壁cell(X,Z)のk面、場所(x,z)高さyの墨はだれの物か */
const wallOwn=(X,Z,k,x,z,y)=>{const f=face.get((X+Z*S)*4+k);if(!f)return 0;const[a,b]=WD[k],u=f.u+(b?x*b:-z*a)-f.A;return wmap[(clamp(u,f.u0,f.u1-.01)*8|0)+((f.v+y)*8|0)*256]||0};
/* 点(px,pz)から(x,z)へ進んで当たった壁の、高さyの所をぬる */
function smear(px,pz,x,z,y,R,t){const cx=x|0,cz=z|0,ox=px|0,oz=pz|0;let k=-1,X=cx,Z=cz;if(cx!==ox&&hy(x,pz)>y){k=cx>ox?1:0;Z=oz}else if(cz!==oz&&hy(px,z)>y){k=cz>oz?3:2;X=ox}else if(cz!==oz)k=cz>oz?3:2;else if(cx!==ox)k=cx>ox?1:0;
 const f=face.get((X+Z*S)*4+k);if(!f)return;const[a,b]=WD[k],hx=a?(a>0?X+1:X):px,hz=b?(b>0?Z+1:Z):pz,u=f.u+(hx*b-hz*a)-f.A,v=f.v+y;wput(f,u,v,R,t);
 for(let i=0;i<2&&drips.length<70;i++)drips.push({f,u:u+rnd(R*.7,-R*.7),v:v-R*.4,r:rnd(.085,.04),l:rnd(1.1,.25),t,s:rnd(1.5,.6)})}
function runDrips(dt){drips=drips.filter(d=>{const q=d.s*dt;d.v-=q;d.l-=q;d.s*=Math.exp(-dt*.7);if(d.v<d.f.v-.1)return false;wput(d.f,d.u,d.v,d.r*(.6+.4*Math.min(1,d.l*3)),d.t);return d.l>0&&d.s>.12})}
function paintWall(){if(!wsp.length)return;const n=wsp.length/8;gl.bindVertexArray(sV);gl.bindBuffer(gl.ARRAY_BUFFER,sB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(wsp),gl.STREAM_DRAW);wsp=[];gl.useProgram(pWal.p);gl.uniform1i(pWal.u.uN,bind(0,ntex));gl.bindFramebuffer(gl.FRAMEBUFFER,wall.f);gl.viewport(0,0,1024,1024);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.disable(gl.BLEND)}

/* どちらの陣地か。見えている絵をそのまま小さく読みもどす（絵と点数がずれない） */
const map=new Uint8Array(OWN*OWN*4),pbo=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.bufferData(gl.PIXEL_PACK_BUFFER,map.length,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
let wait=null,pct=[0,0],area=0;
const okCell=new Uint8Array(OWN*OWN),mkCells=()=>{for(let j=0;j<OWN;j++)for(let i=0;i<OWN;i++)okCell[i+j*OWN]=inR((i+.5)/OWN*S,(j+.5)/OWN*S)?1:0};
function tally(){let a=0,b=0;for(let i=0;i<okCell.length;i++)if(okCell[i]){if(map[i*4]>107)a++;else if(map[i*4+1]>107)b++}const t=a+b;area=t;pct=t?[a/t*100,b/t*100]:[0,0]}
const ownPass=()=>{gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.bindVertexArray(nul);pass(pOwn,own,{uD:dry.r.t})};
function peek(){if(wait){const s=gl.clientWaitSync(wait,0,0);if(s===gl.TIMEOUT_EXPIRED)return;gl.deleteSync(wait);wait=null;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,map);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);tally()}
 ownPass();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.readPixels(0,0,OWN,OWN,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);wait=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
function peekNow(){if(wait){gl.deleteSync(wait);wait=null}ownPass();gl.readPixels(0,0,OWN,OWN,gl.RGBA,gl.UNSIGNED_BYTE,map);tally()}
const whose=(x,z)=>{const i=((x/S*OWN)|0)+((z/S*OWN)|0)*OWN;return map[i*4]>107?1:map[i*4+1]>107?2:0};

/* ───────── かげの焼きつけ（1回だけ） ───────── */
const SUN=(()=>{const v=[-.52,.74,.43],l=Math.hypot(...v);return v.map(a=>a/l)})();
const shade=fbo(512,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,LIN),pShade=prog(FULL,HF_+`in vec2 v;out vec4 o;void main(){float h=hh(v),s=0.,a=0.;for(int k=0;k<4;k++){vec2 d=normalize(vec2(${SUN[0]},${SUN[2]})+vec2(-.06,.04)*float(k));for(int i=1;i<34;i++){float r=float(i)*.1;if(hh(v+d*r/${S}.)>h+r*${(SUN[1]/Math.hypot(SUN[0],SUN[2])).toFixed(3)}){s+=.25;break;}}}
for(int k=0;k<16;k++)for(int j=1;j<4;j++){float g=float(k)*.3927,r=float(j)*.24;a+=clamp(hh(v+vec2(cos(g),sin(g))*r/${S}.)-h,0.,1.)/48.;}o=vec4(s,a,0,1);}`);
function mkShade(){{const d=new Uint8Array(FN*FN*4);for(let i=0;i<FN*FN;i++){d[i*4]=127+FL[i*2]/8*255;d[i*4+1]=127+FL[i*2+1]/8*255}bind(0,ftex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,FN,FN,gl.RGBA,gl.UNSIGNED_BYTE,d)}bind(0,htex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,S,S,gl.RED,gl.UNSIGNED_BYTE,HT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.bindVertexArray(nul);pass(pShade,shade,{uH:htex})}

/* ───────── 広場のかたち ───────── */
const gV=gl.createVertexArray(),gB=gl.createBuffer();let gN=0;
gl.bindVertexArray(gV);gl.bindBuffer(gl.ARRAY_BUFFER,gB);[3,3,4,2].reduce((o,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,48,o*4);return o+n},0);
function mkGeo(){const d=[],q=(P,n,ex)=>{for(const i of[0,1,2,0,2,3])d.push(...P[i],...n,...ex(i))};
 for(let z=0;z<S;z++)for(let x=0;x<S;x++){const h=hc(x,z)*U;if(RH&&!h&&Math.hypot(Math.abs(x+.5-MID)+.5,Math.abs(z+.5-MID)+.5)<RH)continue;if(Math.hypot(Math.max(0,Math.abs(x+.5-MID)-.5),Math.max(0,Math.abs(z+.5-MID)-.5))>RD)continue;q([[x,h,z+1],[x+1,h,z+1],[x+1,h,z],[x,h,z]],[0,1,0],()=>[h,0,0,0,0,0]);
  const br=BR[x+z*S];if(br)q([[x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z]],[0,1,0],()=>[0,0,0,0,0,0]);
  for(const[K,[a,b]]of WD.entries()){const X=x+a,Z=z+b,out=X<0||Z<0||X>=S||Z>=S,l=out?h:inR(X+.5,Z+.5)||!RH||!h||Math.hypot(X+.5-MID,Z+.5-MID)>RH?(br&&!hc(X,Z)?h-.3:hc(X,Z)*U):h-.6;if(l>=h)continue;const cx=x+.5+a*.5,cz=z+.5+b*.5,tx=b*.5,tz=-a*.5,same=s=>{const i=x+Math.sign(tx)*s,j=z+Math.sign(tz)*s;return i>=0&&j>=0&&i<S&&j<S&&hc(i,j)*U===h?0:1},e0=same(-1),e1=same(1);
   q([[cx-tx,l,cz-tz],[cx+tx,l,cz+tz],[cx+tx,h,cz+tz],[cx-tx,h,cz-tz]],[a,0,b],i=>{const w=face.get((x+z*S)*4+K),e=i===1||i===2?1:0;return[h,e,e0,e1,w?w.u-.5+e:-1,w?w.v+(i>1?h:l):-1]})}}
 for(let i=0;i<120;i++){const g=i/120*TAU,k=(i+1)/120*TAU,A=[MID+Math.sin(g)*RD,MID+Math.cos(g)*RD],B=[MID+Math.sin(k)*RD,MID+Math.cos(k)*RD],m=(g+k)/2,y=hy(MID+Math.sin(m)*(RD-.2),MID+Math.cos(m)*(RD-.2));q([[A[0],-5,A[1]],[B[0],-5,B[1]],[B[0],y,B[1]],[A[0],y,A[1]]],[Math.sin(m),0,Math.cos(m)],()=>[y,.5,0,0,-1,-1]);
  if(RH){const f=q=>[MID+Math.sin(q)*RH,MID+Math.cos(q)*RH],A=f(k),B=f(g);q([[A[0],-5,A[1]],[B[0],-5,B[1]],[B[0],0,B[1]],[A[0],0,A[1]]],[-Math.sin(m),0,-Math.cos(m)],()=>[0,.5,0,0,-1,-1])}}
 gl.bindBuffer(gl.ARRAY_BUFFER,gB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gN=d.length/12}
const PAPER='vec3(.957,.941,.894)';
const pG=prog(`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 e;layout(location=3) in vec2 w;uniform mat4 uM;out vec3 vP;flat out vec3 vN;out vec4 vE;out vec2 vA;void main(){vA=w;vP=p;vN=n;vE=e;gl_Position=uM*vec4(p,1);}`,
HF_+`in vec3 vP;flat in vec3 vN;in vec4 vE;in vec2 vA;uniform sampler2D uD,uW,uN,uL,uX;uniform vec3 uEye,uAim;uniform vec4 uS0,uS1;uniform sampler2D uF;uniform float uTop,uHole,uRn,uT;out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float rings(vec2 p,float t){float s=0.;for(int i=0;i<2;i++){vec2 q=p*(i==0?1.1:.8)+float(i)*3.7,g=floor(q);float k=h2(g+float(i)*9.),u=fract(t*(.9+k*.5)+k*7.);vec2 c=g+.3+.4*vec2(h2(g+floor(t*(.9+k*.5)+k*7.)),h2(g.yx+floor(t*(.9+k*.5)+k*7.)+5.));float r=length(q-c);s+=smoothstep(.05,.0,abs(r-u*.3))*(1.-u)*step(.35,k);}return s;}
const vec3 SUN=vec3(${SUN.map(v=>v.toFixed(3))});
void main(){bool top=vN.y>.5;float er=length(vP.xz-14.);if(top&&(er>${RD}||er<uHole&&vP.y<.1))discard;vec3 e=normalize(uEye-vP);vec2 m=vP.xz/${S}.;
vec2 pq=top?vP.xz:vec2(dot(vP.xz,vN.zx),vP.y);vec4 n=texture(uN,pq*.16),n2=texture(uN,pq*.61+.3);
vec3 pap=${PAPER}*(.965+.06*n.r)-n2.b*.035;
vec3 c=pap;float lin=0.,sh=0.,ao=0.;
if(top){vec4 L=texture(uL,m);sh=L.r;ao=L.g;c*=1.-ao*.75;c=mix(c,c*vec3(.80,.81,.84),sh*.8);
 vec2 f=fract(vP.xz),w=vec2(.035+.05*n.g);float h=vP.y;vec2 g=1./vec2(${S}.);
 if(abs(hh(m+vec2(g.x,0))-h)>.2)lin=max(lin,smoothstep(w.x,w.x*.3,1.-f.x));if(abs(hh(m-vec2(g.x,0))-h)>.2)lin=max(lin,smoothstep(w.x,w.x*.3,f.x));
 if(abs(hh(m+vec2(0,g.y))-h)>.2)lin=max(lin,smoothstep(w.x,w.x*.3,1.-f.y));if(abs(hh(m-vec2(0,g.y))-h)>.2)lin=max(lin,smoothstep(w.x,w.x*.3,f.y));
 lin=max(lin,smoothstep(w.x*1.4,w.x*.4,${RD}-er));if(uHole>0.&&vP.y<.1)lin=max(lin,smoothstep(w.x*1.4,w.x*.4,er-uHole));
}else{float l=max(dot(vN,SUN),0.);c*=.74+.3*l;c*=1.-.13*smoothstep(1.1,0.,vP.y)*step(-.01,vP.y);float w=.03+.05*n.g;lin=max(smoothstep(w,w*.3,vE.x-vP.y),max(vE.z*smoothstep(w,w*.3,vE.y),vE.w*smoothstep(w,w*.3,1.-vE.y)));
 m=(vP.xz-vN.xz*.09)/${S}.;}
bool wt0=uRn>.5&&hh(m)<.1&&(top?vP.y<.1:vA.x<0.);
if(wt0&&top){vec2 f=(texture(uF,m).rg-.498)*8.,fd=normalize(f+1e-4),q=vec2(dot(vP.xz,fd),dot(vP.xz,vec2(-fd.y,fd.x)));float a1=fract(uT*.35),a2=fract(uT*.35+.5);float w1=mix(texture(uN,(vP.xz-f*a1*2.8)*vec2(.13)).r,texture(uN,(vP.xz-f*a2*2.8)*vec2(.13)+.4).r,abs(a1*2.-1.));c=mix(vec3(.72,.77,.80),vec3(.90,.92,.92),smoothstep(.35,.75,w1));lin*=.5;}
vec4 d=texture(uD,m),wt=texture(uW,m);float jit=(n2.r-.5)*.17+(n.g-.5)*.10;
if(!top){float a=dot(vP.xz,abs(vN.zx)),q=texture(uN,vec2(a*.37,.2)).r*.9+texture(uN,vec2(a*1.9,.7)).g*.7-.45;float k=vA.x<0.?1.:smoothstep(0.,.1,q*.42-(vE.x-vP.y));d*=k;wt*=k;if(vA.x>=0.){vec4 X=texture(uX,vA/32.);d=vec4(d.rgb*(1.-X.a)+X.rgb,mix(d.a,sign(X.r-X.g)*.8,X.a));wt*=1.-X.a;}}
float a=smoothstep(.36,.5,d.r+jit*step(.02,d.r)),b=smoothstep(.36,.5,d.g+jit*step(.02,d.g));
float rim=1.-smoothstep(.5,.86,max(d.r,d.g)+jit*.6),wl=clamp(wt.r+wt.g,0.,1.4),den=clamp(d.b*.8+rim*.55+wl*.35,0.,1.);
float st=abs(d.a)*(.55+.9*n.r);c=mix(c,d.a>0.?vec3(.47,.47,.49):vec3(.94,.60,.47),clamp(st,0.,1.)*.24*(top?1.:.6));
vec3 sumi=mix(vec3(.40,.395,.41),vec3(.055,.052,.066),den),shu=mix(vec3(.90,.36,.22),vec3(.76,.16,.07),den);
sumi+=(n2.b*.05+max(n.r-.62,0.)*.35)*(1.-wl*.7);shu+=(n2.b*.07+max(n.r-.62,0.)*.3)*(1.-wl*.7);
float li=top?1.-sh*.2-ao*.45:.82;
if(wt0){float s=smoothstep(.12,.55,d.r+wt.r*.6),t=smoothstep(.12,.55,d.g+wt.g*.6);float gl=dot(c,vec3(.33));c=mix(c,vec3(.86,.33,.20)*(.55+gl*.5),t*.92);c=mix(c,vec3(.17,.17,.20)*(.6+gl*.7),s*.93);
 if(!top){float f=texture(uN,vec2(dot(vP.xz,vec2(1.3,.9))*.6,vP.y*.12+uT*.55)).r;c=mix(c,vec3(.93,.95,.95),smoothstep(.5,.72,f)*.75);}}
else{c=mix(c,shu*li,b);c=mix(c,sumi*li,a);}
if(uRn>.5&&top&&uTop<.5&&distance(vP,uEye)<20.)c+=rings(vP.xz,uT)*(wt0?.42:.20);
if(top&&uTop<.5){float px=1./1024.;vec2 gr=vec2(texture(uW,m+vec2(px*2.,0)).b-texture(uW,m-vec2(px*2.,0)).b,texture(uW,m+vec2(0,px*2.)).b-texture(uW,m-vec2(0,px*2.)).b);
 vec3 N=normalize(vec3(-gr.x*.9+(n.r-.5)*.12,1.,-gr.y*.9+(n.g-.5)*.12));float sp=pow(max(dot(N,normalize(SUN+e)),0.),70.),fr=pow(1.-max(dot(N,e),0.),4.);float k=smoothstep(.05,.5,wl)*max(a,b);c+=k*(sp*.75*(1.-sh)+fr*.30);}
c=mix(c,vec3(.10,.095,.11),lin*.82*(1.-n2.g*.5));
if(top){for(int i=0;i<2;i++){vec4 s=i==0?uS0:uS1;if(abs(vP.y-s.y)<.7)c*=1.-.42*smoothstep(s.w,s.w*.45,length(vP.xz-s.xz));}
 if(uAim.z>0.){float r=length(vP.xz-uAim.xy);float k=smoothstep(.07,.035,abs(r-1.5))*step(.25,fract(atan(vP.z-uAim.y,vP.x-uAim.x)*1.2732))+smoothstep(.12,.08,r);c=mix(c,a+b>.5?vec3(1.,.97,.86):vec3(.09,.085,.1),clamp(k,0.,1.)*.9);}}
float dist=length(vP-uEye);c=mix(c,${PAPER},(1.-exp(-pow(max(dist-15.,0.)*.026,1.4)))*(1.-uTop)*.8);
c=mix(c,${PAPER},smoothstep(-.1,-4.,vP.y));o=vec4(c,1);}`);

/* 空：紙に墨の山なみ */
const pSky=prog(FULL,`in vec2 v;uniform sampler2D uN;uniform vec3 uF,uR,uU;uniform vec2 uV;out vec4 o;void main(){vec2 q=v*2.-1.;vec3 e=normalize(uF+uR*q.x*uV.x+uU*q.y*uV.y);float a=atan(e.x,-e.z)/6.2832,y=e.y;vec4 n=texture(uN,vec2(a*3.,y*1.6)),f=texture(uN,q*vec2(1.1,2.3));vec3 c=${PAPER}*(.985+.03*n.r)-f.b*.018;
vec3 s=normalize(vec3(-.35,.34,-1.));float r=length(e-s);c=mix(c,vec3(.93,.80,.56),smoothstep(.125,.12,r)*.55);
for(int i=0;i<3;i++){float k=float(i),h=texture(uN,vec2(a*(2.+k),.13+k*.31)).r*.42+texture(uN,vec2(a*(9.+k*3.),.5+k*.2)).g*.07-.02-k*.075,d=h-y;float m=smoothstep(-.004,.006,d)*exp(-max(d,0.)*(7.5-k))*(.30+.17*k);c=mix(c,vec3(.20,.21,.25),m*(.75+.5*n.g)*smoothstep(-.12,.06,y));}
o=vec4(c,1);}`);

/* 箱（人・鳥居・竹） */
const mkBox=()=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const i of[0,1,2]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}return{v,b,n:0}};
const pB=prog(`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;uniform mat4 uM;out vec3 vP,vN,vC;void main(){vP=p;vN=n;vC=c;gl_Position=uM*vec4(p,1);}`,`in vec3 vP,vN,vC;uniform vec3 uEye;uniform sampler2D uN;uniform float uTop,uNear;out vec4 o;void main(){if(length(vP-uEye)<uNear)discard;float l=max(dot(normalize(vN),vec3(${SUN.map(v=>v.toFixed(3))})),0.);vec3 c=vC;if(dot(vN,vN)>.1)c*=.70+.42*l;float n=texture(uN,(vP.xy+vP.zz*.7)*.5).r;c+=(n-.5)*.07;float d=length(vP-uEye);c=mix(c,${PAPER},(1.-exp(-pow(max(d-17.5,0.)*.026,1.4)))*(1.-uTop)*.8);o=vec4(c,1);}`);
const FACE=[[[1,0,0],[1,0,1,1,0,0,1,1,0,1,1,1]],[[-1,0,0],[0,0,0,0,0,1,0,1,1,0,1,0]],[[0,1,0],[0,1,1,1,1,1,1,1,0,0,1,0]],[[0,-1,0],[0,0,0,1,0,0,1,0,1,0,0,1]],[[0,0,1],[0,0,1,1,0,1,1,1,1,0,1,1]],[[0,0,-1],[1,0,0,0,0,0,0,1,0,1,1,0]]];
let solid=[],line=[];
/* 中心c 軸[右,上,前] 半径h 色 ふちの太さ */
const obox=(c,ax,h,col,edge=.022)=>{const put=(L,g,flat)=>{for(const[n,q]of FACE){const N=flat?[0,0,0]:[0,1,2].map(i=>ax[0][i]*n[0]+ax[1][i]*n[1]+ax[2][i]*n[2]);for(const i of[0,1,2,0,2,3]){const a=(q[i*3]*2-1)*(h[0]+g),b=(q[i*3+1]*2-1)*(h[1]+g),d=(q[i*3+2]*2-1)*(h[2]+g);L.push(c[0]+ax[0][0]*a+ax[1][0]*b+ax[2][0]*d,c[1]+ax[0][1]*a+ax[1][1]*b+ax[2][1]*d,c[2]+ax[0][2]*a+ax[1][2]*b+ax[2][2]*d,...N,...(flat?[.09,.085,.1]:col))}}};put(solid,0);if(edge)put(line,edge,true)};
const fill=(m,a,use)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),use);m.n=a.length/9};
const I3=[[1,0,0],[0,1,0],[0,0,1]],hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const stS=mkBox(),stL=mkBox(),dyS=mkBox(),dyL=mkBox(),tg1=[mkBox(),mkBox()],tg2=[mkBox(),mkBox()];
{const torii=(z,c)=>{for(const s of[-1,1]){obox([14+s*2.5,-.6,z],I3,[.17,4.4,.17],c)}obox([14,3.0,z],I3,[2.9,.11,.12],c);obox([14,3.95,z],I3,[3.5,.17,.2],c);obox([14,4.18,z],I3,[3.75,.08,.27],[.12,.115,.13]);obox([14,3.48,z],I3,[.24,.36,.08],[.95,.9,.76])};
 for(const[g,z,c]of[[tg1,MID+RD+1,[.17,.165,.19]],[tg2,MID-RD-1,[.80,.22,.11]]]){torii(z,c);fill(g[0],solid,gl.STATIC_DRAW);fill(g[1],line,gl.STATIC_DRAW);solid=[];line=[]}
 const R=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})();
 const bam=(x,z,h)=>{const Y=-3;const g=.42+R()*.14,lean=(R()-.5)*.12;for(let i=0;i<h;i++)obox([x+lean*i,Y+.5*i+.25,z+lean*i*.6],I3,[.055,.235,.055],[g*.86,g,g*.78],.014);for(let i=0;i<9;i++){const a=R()*TAU,y=Y+h*.5*(.62+R()*.38),l=.35+R()*.3,f=[Math.cos(a)*.9,-.42,Math.sin(a)*.9],r=[-Math.sin(a),0,Math.cos(a)],u=[f[1]*r[2],f[2]*r[0]-f[0]*r[2],-f[1]*r[0]];obox([x+lean*(y-Y)*2+f[0]*l,y+f[1]*l,z+f[2]*l],[r,u,f],[.07,.008,l],[g*.7,g*.86,g*.66],0)}};
 for(let i=0;i<34;i++){const g=(i+R()*.7)/34*TAU,d=RD+1.1+R()*2.4;if(Math.abs(Math.sin(g))<.3)continue;bam(MID+Math.sin(g)*d,MID+Math.cos(g)*d,14+R()*7|0)}
 fill(stS,solid,gl.STATIC_DRAW);fill(stL,line,gl.STATIC_DRAW);solid=[];line=[]}

/* 墨のつぶ */
const pP=prog(`layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform mat4 uM;uniform vec3 uR,uU;out vec2 p;flat out vec3 c;void main(){p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;c=b.xyz;gl_Position=uM*vec4(a.xyz+(uR*p.x+uU*p.y*b.w)*a.w,1);}`,`in vec2 p;flat in vec3 c;out vec4 o;void main(){float r=dot(p,p);if(r>1.)discard;vec3 n=vec3(p,sqrt(1.-r));o=vec4(c*(.75+.4*n.y)+pow(max(dot(n,normalize(vec3(-.4,.7,.6))),0.),18.)*.75,1);}`);
const ppV=gl.createVertexArray(),ppB=gl.createBuffer();gl.bindVertexArray(ppV);gl.bindBuffer(gl.ARRAY_BUFFER,ppB);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)}
gl.bindVertexArray(null);
const INK=[,[.07,.066,.085],[.84,.21,.10],[.80,.87,.90]]; // 3 は水しぶき

/* ───────── 人（はこにわクラフトのおすべり侍・にんじゃ） ───────── */
const mir=p=>[p,[-p[3],p[1],p[2],-p[0],p[4],p[5],p[6],({l:'r',a:'c'})[p[7]]||p[7]]];
const eyes=(x,y,z,s=1)=>mir([x-s/2,y,z,x+s/2,y+1.5,z+.35,'#241a20','e']);
const person=(skin,wear,belt,leg)=>[...mir([1,0,-2,4,3.2,2,leg,'l']),[-4.5,3,-3,4.5,10,3,wear,'b'],[-4.8,5.2,-3.3,4.8,6.6,3.3,belt,'b'],[-1.3,7.8,2.8,1.3,10,3.3,'#fff6ea','b'],...mir([4.5,4.6,-1.5,6.4,9.4,1.5,wear,'a']),...mir([4.6,3.6,-1.3,6.2,4.8,1.3,skin,'a']),[-5,10,-4,5,17,4,skin,'h'],...eyes(2.3,12.6,4),...mir([3,11.4,3.9,4.4,12.3,4.2,'#ff9d8c','h'])];
const BODY=[,[...person('#ffdcb8','#3f78cf','#f0c23a','#2a3764'),...[[-3.4,8.4],[0,8.4],[3.4,8.4],[-1.7,3.6],[1.7,3.6]].map(([x,y])=>[x-1.1,y,2.9,x+1.1,y+.7,3.25,'#a9d2fa','b']),...mir([.8,14.2,3.9,4.2,15.4,4.6,'#2a1d1a','h']),...mir([.3,10.9,3.9,3.6,12,4.6,'#2a1d1a','h']),[-5.8,15.4,-4.8,5.8,19,4.8,'#2f66cc','h'],[-4,19,-3.4,4,20.6,3.4,'#3f7ce4','h'],[-6.3,15.3,-5.2,6.3,16.3,5.4,'#234a9e','h'],[-6,11,-5.6,6,15.4,-4,'#234a9e','h'],...mir([5.6,13.8,1.2,7.4,17.4,4.6,'#8d52d6','h']),...mir([1,17.4,4.8,4.4,18.6,5.6,'#ffcf3d','h']),...mir([3.4,18.6,4.8,4.8,23.5,5.6,'#ffcf3d','h']),[-1.2,16.8,4.8,1.2,19.2,5.8,'#ffe88a','h']],
 [...person('#ffdcb8','#c8381f','#2b2428','#5a1c14'),[-5.4,10,-4.4,5.4,12.3,4.4,'#c8381f','h'],[-5.4,15,-4.4,5.4,18.4,4.4,'#c8381f','h'],[-5.4,12.2,-4.5,5.4,15.2,-2,'#c8381f','h'],[-3,15.2,4.3,3,17.2,4.9,'#aab4c8','h'],[1,12,-8,3,14,-4.3,'#2b2428','t'],[-3,12.4,-7.4,-1,14.2,-4.3,'#2b2428','t']]];
for(const m of BODY.slice(1))for(const p of m)p[6]=hex(p[6]);
/* 背中の墨つぼ */
for(const t of[1,2])BODY[t].push([-3,3.8,-6.6,3,10,-3.3,[.80,.68,.42],'b'],[-2.2,10,-6,2.2,10.9,-3.9,INK[t],'b']);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l)};
function drawActor(a){
 if(a.inv>0&&a.spin<=0&&!a.hz&&a.t*14%2<.8)return;
 if(a.spin>0)for(let i=0;i<4;i++){const q=a.t*6+i*1.571,h=.075+.02*Math.sin(a.t*12+i);obox([a.x+Math.sin(q)*.55,a.y+1.62+Math.sin(q*2)*.06,a.z+Math.cos(q)*.55],[[Math.cos(q),.5,0],[-.5,Math.cos(q),0],[0,0,1]].map(nrm),[h,h,h],[1,.8,.22],.02)}
 const s=a.sl,mv=Math.min(1,Math.hypot(a.vx,a.vz)/4.5)*(1-s),sw=Math.sin(a.ph*11)*mv,bob=Math.abs(Math.sin(a.ph*11))*.5*mv+Math.sin(a.t*2.4)*.16*(1-mv),k=1.02/16;
 const F=[Math.sin(a.to),0,Math.cos(a.to)],an=s*1.42,ca=Math.cos(an),sa=Math.sin(an),f=[F[0]*ca,-sa,F[2]*ca],up=[F[0]*sa,ca,F[2]*sa],r=cross([0,1,0],F),ax=[r,up,f];
 const o=[a.x-F[0]*.62*s,a.y+.30*s,a.z-F[2]*.62*s],blink=a.t%4<.13;
 for(const p of BODY[a.team]){const g=p[7];let dx=0,dy=bob*.6,dz=0,h=(p[4]-p[1])/2;
  if(g==='l'){dz=sw*1.7;dy=0}else if(g==='r'){dz=-sw*1.7;dy=0}else if(g==='h'||g==='e')dy+=bob*.4;
  if(g==='a'||g==='c'){if(a.hold>0&&s<.5){dz=2.6;dy+=1.7;dx=(g==='a'?-1:1)*1.5}else dz=(g==='a'?-1:1)*sw*1.6}
  if(a.cv>.05){const q=Math.sin(a.ph*9);if(g==='a'){dy+=a.cv*(5.5+q*1.6);dz=a.cv*1.5}if(g==='c'){dy+=a.cv*(5.5-q*1.6);dz=a.cv*1.5}if(g==='l')dy+=a.cv*(1+q*1.2);if(g==='r')dy+=a.cv*(1-q*1.2)}
  if(g==='t')dx=Math.sin(a.t*5)*.6;if(g==='e'&&blink)h*=.2;
  const X=((p[0]+p[3])/2+dx)*k,Y=((p[1]+p[4])/2+dy)*k,Z=((p[2]+p[5])/2+dz)*k,big=(p[3]-p[0])*(p[4]-p[1])*(p[5]-p[2])>9;
  obox([0,1,2].map(i=>o[i]+r[i]*X+up[i]*Y+f[i]*Z),ax,[(p[3]-p[0])/2*k,h*k,(p[5]-p[2])/2*k],p[6],big?.02:0)}
 if(s<.5){const on=a.hold>0||a.sw>0,sw=a.sw>0,g=sw?a.side*mix(-1.3,1.3,1-a.sw/.17):Math.sin(a.t*9)*.16,Z=a.bs,d=nrm([0,1,2].map(i=>on?(f[i]*Math.cos(g)+r[i]*Math.sin(g))*.85-up[i]*.5:up[i]*.92+f[i]*.25-r[i]*.3)),e=nrm(cross(d,Math.abs(d[1])>.95?r:[0,1,0])),w=cross(e,d),X=[e,w,d],h=[0,1,2].map(i=>o[i]+up[i]*(on?.62+(Z-1)*.5:.5)+f[i]*.34+r[i]*(on?0:.36)),B=(l,n,k,c)=>obox(h.map((v,i)=>v+d[i]*l*Z),X,[k*Z,k*Z,n*Z],c);
  B(-.05,.52,.045,[.80,.68,.42]);B(.50,.07,.115,Z>1.3?[.95,.74,.2]:[.72,.2,.13]);B(.64,.09,.15,[.93,.90,.82]);B(.80,.09,.165,INK[a.team]);B(.95,.07,.115,INK[a.team]);B(1.05,.045,.055,INK[a.team])}}

/* ───────── 動き ───────── */
const mkActor=(team,x,z,yaw)=>({loop:[],len:0,gap:0,rest:0,dx:0,dz:0,enso:0,mo:1,ds:false,spd:1,spin:0,inv:0,hits:0,swHit:0,ln:0,mi:0,kb:0,hr:null,hn:0,hz:0,ha:0,hf:0,team,x,z,y:hy(x,z),vx:0,vy:0,vz:0,yaw,to:yaw,ink:1,sl:0,ph:0,t:rnd(9),hold:0,cd:0,air:0,trail:0,sp:0,big:0,bs:1,sw:0,side:1,sd:0,st:0,line:0,was:false,ai:{t:0,path:[],n:0}});
let P1,P2,bits=[],time=0,left=60,mode='title',phase=0,shake=0,stopT=0;
const RAD=.3,ledge=(a,x,z)=>{let m=0;for(const i of[-RAD,RAD])for(const j of[-RAD,RAD])m=Math.max(m,hy(x+i,z+j));return m};
const spray=(x,y,z,t,n,v,s=.06)=>{for(let i=0;i<n&&bits.length<260;i++){const a=rnd(TAU);bits.push({x,y,z,vx:Math.cos(a)*rnd(v),vy:rnd(v*1.25,v*.4),vz:Math.sin(a)*rnd(v),r:rnd(s*1.5,s*.5),t,l:.8})}};
/* 壁のぼり：自分の墨の壁へ、すべりながら向かうと、はりついてのぼる */
const GAP=RAD+.03,findWall=(a,mx,mz)=>{let b=null;for(const[d,ax,k]of[[mx,0,mx>0?1:0],[mz,2,mz>0?3:2]]){if(Math.abs(d)<.35||b&&Math.abs(d)<=b.d)continue;const x=a.x+(ax?0:Math.sign(d)*(RAD+.16)),z=a.z+(ax?Math.sign(d)*(RAD+.16):0);if(x<0||z<0||x>=S||z>=S||hy(x,z)<=a.y+.56)continue;if(wallOwn(x|0,z|0,k,a.x,a.z,a.y+.4)===a.team)b={d:Math.abs(d),k}}return b};
const tall=(a,k)=>{const n=WD[k],x=a.x-n[0]*(GAP+.2),z=a.z-n[1]*(GAP+.2);return{x:x|0,z:z|0,h:hy(x,z)}};
function climb(a,c,dt){const k=a.cl.k,n=WD[k],into=-(c.mx*n[0]+c.mz*n[1]),side=n[0]?c.mz:c.mx,off=q=>{a.cl=null;a.vx=n[0]*q;a.vz=n[1]*q;a.vy=0};
 if(!c.slide||into<-.55){off(into<-.55?4:1);return}
 a.cb*=Math.exp(-dt*2.2);let w=tall(a,k);const vy=into>.15?into*(4.6+a.cb):into<-.15?into*4:0;let ny=a.y+vy*dt;
 if(vy>0&&ny+.4<w.h&&wallOwn(w.x,w.z,k,a.x,a.z,ny+.4)!==a.team){ny=a.y;if(a===P1&&into>.5&&!a.dryT){a.dryT=1;tip('上は まだ ぬれていないよ')}}
 const lx=n[0]?0:side*4.4*dt,lz=n[0]?side*4.4*dt:0,b={x:a.x+lx,z:a.z+lz};if(ledge(a,b.x,b.z)<=a.y+.3){const q=tall(b,k);if(q.h<=a.y||wallOwn(q.x,q.z,k,b.x,b.z,a.y+.4)===a.team||a.y+.4>=q.h){a.x=b.x;a.z=b.z;w=q}}
 a.y=ny;a.yaw=Math.atan2(-n[0],-n[1]);a.to+=angTo(a.to,a.yaw)*(1-Math.exp(-dt*20));a.cm=Math.hypot(vy,side*4.4);a.ph+=a.cm*dt*.3;
 if(a.cm>1){a.trail-=dt;if(a.trail<=0){a.trail=.05;const f=face.get((w.x+w.z*S)*4+k);bits.push({x:a.x+rnd(.3,-.3),y:a.y+.15,z:a.z+rnd(.3,-.3),vx:n[0]*rnd(1.6,.4)+rnd(.8,-.8),vy:rnd(1,-.5),vz:n[1]*rnd(1.6,.4)+rnd(.8,-.8),r:rnd(.07,.03),t:a.team,l:.7})}}
 if(a.y>=w.h-.04){a.cl=null;a.y=w.h;if(n[0])a.x=(n[0]>0?w.x+1:w.x)-n[0]*.36;else a.z=(n[1]>0?w.z+1:w.z)-n[1]*.36;a.vx=-n[0]*4;a.vz=-n[1]*4;a.vy=0;spray(a.x,a.y+.1,a.z,a.team,7,2.8,.06);if(a===P1)snd.up();return}
 if(a.y<=ledge(a,a.x,a.z)&&vy<0){a.y=ledge(a,a.x,a.z);a.cl=null}}
/* in: mx,mz 向き(長さ0〜1) fire slide yaw */
/* 筆のぶつかり合い */
function bump(a,x,z,v,up){a.loop.length=0;a.len=0;a.vx=x*v;a.vz=z*v;a.y+=.05;a.vy=up;a.cl=null;a.line=0;a.sw=0;a.was=false}
const cap=a=>a===P1?2:1; // ためられる量：1で大筆、2で大はね(相手は大筆まで)
function strike(a,b){const X=b.x-a.x,Z=b.z-a.z,d=Math.hypot(X,Z)||.01,x=X/d,z=Z/d,B=a.big>0;if(b.spin>0||b.inv>0||a.spin>0||b.y-a.y>1.2||a.y-b.y>2.6||hy((a.x+b.x)/2,(a.z+b.z)/2)>Math.max(a.y,b.y)+.6)return;
 const g=Math.abs(angTo(a.yaw,Math.atan2(X,Z))),sw=a.sw>0&&!a.swHit&&d<(B?3.1:2.15)&&g<1.5,ln=a.line&&Math.hypot(a.vx,a.vz)>3.5&&d<(B?2.3:1.3)&&g<.9;if(!sw&&!ln)return;a.swHit=1;
 const me=a===P1||b===P1&&mode==='play',face=Math.abs(angTo(b.yaw,Math.atan2(-X,-Z)))<1.3;
 if(face&&B===(b.big>0)&&(b.sw>0||b.line&&ln)){ // 筆と筆がぶつかった
  bump(a,-x,-z,6.5,2.5);bump(b,x,z,6.5,2.5);a.inv=b.inv=.4;a.cd=b.cd=.3;for(const q of[a,b])spray((a.x+b.x)/2,a.y+.8,(a.z+b.z)/2,q.team,9,4.5,.06);if(me&&mode==='play'){msg('カキン！',.5);shake=.12;stopT=.05}snd.clang(a);return}
 if(b.big>0&&!B){bump(a,-x,-z,8,3);a.inv=.5;if(a===P1)tip('大筆には はじかれる！');snd.clang(a);return}
 bump(b,x,z,B?14:8,B?6.5:4);b.spin=B?1.7:1.15;b.inv=b.spin+1.5;b.sl=0;a.hits++;a.sp=Math.min(cap(a),a.sp+(B?0:.16));
 splat(b.x,b.z,B?2.3:1.35,a.team,x*5,z*5,1);for(let i=0;i<7;i++){const q=i*.9+rnd(.5),w=B?2.6:1.55;splat(b.x+Math.sin(q)*w,b.z+Math.cos(q)*w,rnd(B?.9:.55,.25),a.team,Math.sin(q)*6,Math.cos(q)*6,1)}
 spray(b.x,b.y+.8,b.z,a.team,B?34:20,5.5,.09);snd.hit(a,B);
 if(mode==='play'){stopT=B?.12:.08;shake=B?.4:.24;if(a===P1)msg(B?'ふきとばした！':'一本！',.8);else{msg('やられた！',.7)}}}
function act(a,c,dt){
 a.inv=Math.max(0,a.inv-dt);if(a.spin>0){a.spin-=dt;c=IDLE;a.to+=dt*(a.spin>.25?21:9);a.yaw=a.to}
 a.hz=Math.max(0,a.hz-dt);if(a.hn>0){a.inv=Math.max(a.inv,.1);if(a===P1)a.ha=c.yaw;c={...c,mx:c.mx*.35,mz:c.mz*.35,slide:false,big:false,fire:true}}
 if(a.kb>0){a.kb-=dt;c=IDLE} // とめで おしかえされている間
 a.t+=dt;a.cd-=dt;a.hold=c.fire?.35:Math.max(0,a.hold-dt);
 const m=Math.min(1,Math.hypot(c.mx,c.mz));
 a.mi=m;
 if(c.climb&&!a.cl){const F=m>.3?[c.mx,c.mz]:[-Math.sin(cam.yaw),-Math.cos(cam.yaw)],w=findWall(a,...F);a.near=!!w;if(w&&!a.wt&&a===P1){a.wt=1;tip('すべりながら 壁へ むかうと のぼれるよ',2.6)}
  if(w&&c.slide&&m>.3){const v=Math.hypot(a.vx,a.vz),n=WD[w.k];a.cl=w;a.cb=clamp(v*.55,0,5);a.dryT=0;if(n[0])a.x=(n[0]>0?Math.floor(a.x-RAD-.16)+1:Math.floor(a.x+RAD+.16))+n[0]*GAP;else a.z=(n[1]>0?Math.floor(a.z-RAD-.16)+1:Math.floor(a.z+RAD+.16))+n[1]*GAP;snd.swish(a)}}
 a.cv=(a.cv||0)+((a.cl?1:0)-(a.cv||0))*(1-Math.exp(-dt*16));
 if(a.cl){climb(a,c,dt);if(a.cl){a.gl=true;a.on=a.team;a.near=true;a.vx=a.vz=a.vy=0;a.air=0;a.sl*=Math.exp(-dt*18);a.sw=0;a.line=0;a.was=false;a.ink=clamp(a.ink+dt*.55,0,1);a.big=Math.max(0,a.big-dt);return}}
 const on=whose(a.x,a.z),mine=on===a.team,foe=on&&!mine;a.on=on;
 /* 前すべり：まだぬっていない所へも、体の墨で細い道を作りながら すべれる。勢い(mo)が切れたら ひと息ついて、また出る。相手の色の上では すぐ止まる */
 /* 足もとではなく少し先を見る。自分が今つくった道は「自分の墨の上」に数えない */
 const ah=c.dash&&m>.2?whose(clamp(a.x+c.mx/m*1.1,0,S-.01),clamp(a.z+c.mz/m*1.1,0,S-.01)):on,open=mine&&(ah===a.team||!inR(a.x+c.mx,a.z+c.mz)),foeA=ah&&ah!==a.team;
 if(!a.ds&&a.mo>.5&&c.dash&&c.slide&&!open&&!a.air&&m>.2)a.ds=true;if(a.ds&&(!c.slide||open||m<=.2||a.mo<=0))a.ds=false;
 a.mo=clamp(a.mo+dt*(a.ds?(foeA?-2.6:-1.25):open?2.5:foe?.2:1.05),0,1);const dash=a.ds;
 const glide=c.slide&&open&&!a.air||dash;a.gl=glide;a.sl+=((c.slide&&(glide||c.dash&&(mine||a.mo<.5)||m>.1&&a.sl>.3&&a.gt>0)?1:0)-a.sl)*(1-Math.exp(-dt*15));a.gt=glide&&!dash?.12:Math.max(0,(a.gt||0)-dt);
 const top=(dash?(8.4+a.mo*5)*(foeA?.5:1):glide||a.gt>0?14:foe?2.5:c.slide?3.6:c.fire?(a.big>0?6.8:5.4):4.9)*a.spd,e=1-Math.exp(-dt*(a.spin>0||a.kb>0?2.4:a.gt>0?6:12));
 a.vx+=(c.mx*top-a.vx)*e;a.vz+=(c.mz*top-a.vz)*e;
 if(c.fire&&m<=.2){a.yaw=c.yaw}else if(m>.12)a.yaw=Math.atan2(c.mx,c.mz);a.to+=angTo(a.to,a.yaw)*(1-Math.exp(-dt*(c.fire?26:14)));
 a.wat=isWater(a.x,a.z)&&a.y<.2;if(a.wat){const[u,v]=flowAt(a.x,a.z);a.dx=u*.75;a.dz=v*.75;if(Math.hypot(a.vx,a.vz)>2&&Math.random()<.4)spray(a.x,.1,a.z,3,1,2.2,.05)}else{a.dx=a.dz=0}
 /* 横：1段(0.5m)はのぼれる */
 const d=Math.hypot(a.vx,a.vz)*dt,n=Math.max(1,Math.ceil(d/.12));for(let i=0;i<n;i++){let x=a.x+(a.vx+a.dx)*dt/n;if(ledge(a,x,a.z)<=a.y+.56)a.x=x;else a.vx*=.2;let z=a.z+(a.vz+a.dz)*dt/n;if(ledge(a,a.x,z)<=a.y+.56)a.z=z;else a.vz*=.2}
 keepOn(a);
 a.ph+=d*.42;const g=ledge(a,a.x,a.z);if(a.y>g+.02){a.vy-=22*dt;a.y+=a.vy*dt;a.air=a.y>g+.12?1:0;if(a.y<=g){a.y=g;a.vy=0;a.air=0}}else{a.y+=(g-a.y)*(1-Math.exp(-dt*22));a.vy=0;a.air=0}
 a.ink=clamp(a.ink+dt*(glide?.55:c.slide&&mine?.4:c.fire?0:.07),0,1);
 /* すべると、ぬれた墨がかきまざって渦をまく */
 a.rest-=dt;a.gap+=dt;if(a.gap>1.2&&a.loop.length){a.loop.length=0;a.len=0}
 if(glide&&m>.2){a.trail-=dt;if(a.trail<=0){a.trail=.035;enso(a,[a.x,a.z]);splat(a.x,a.z,dash?.42:.52,a.team,a.vx*.5,a.vz*.5,dash?1:.6);spray(a.x-Math.sin(a.to)*.5,a.y+.1,a.z-Math.cos(a.to)*.5,a.team,a===P1?3:1,a===P1?3.6:2.6,.055)}}
 if(c.big&&a.sp>=2){a.sp=0;a.big=0;a.hn=HN;a.hz=1.9;a.ha=c.yaw;a.hf=0;a.ink=1;a.sw=0;a.line=0;snd.fling(a);msg('大はね！',.9)}
 else if(c.big&&a.sp>=1){a.sp-=1;a.big=5;a.ink=1;snd.don();if(a===P1)msg('大筆！',.8);else if(mode==='play')tip('相手が 大筆をつかった！')}
 a.big=Math.max(0,a.big-dt);a.bs+=((a.hn>0?2:a.big>0?1.75:1)-a.bs)*(1-Math.exp(-dt*9));if(a.big>0)a.ink=1;
 if(a.hn>0)fling(a,dt);else brush(a,c.fire,dt)}
/* 大はね：筆を二回ふりまわし(まわりをぬる)、向いているほうへ 三すじの墨を はね飛ばす。高台ごしにも届き、壁に当たれば壁がぬれる */
const HN=.8;
function fling(a,dt){const p=1-a.hn/HN,q=Math.min(1,p/.8);a.hn-=dt;if(a.hn<=0)a.hn=0;a.was=false;a.to=a.yaw=a.ha-12.566*(1-q**1.5);const x=Math.sin(a.to),z=Math.cos(a.to);
 if(q<1){for(const far of[1.2,2.3])dab(a,x,z,far,1.15,z*6,-x*6,.95);for(let i=0;i<2;i++){const w=rnd(7,3);bits.push({x:a.x+x*1.4,y:a.y+.9,z:a.z+z*1.4,vx:x*w,vy:rnd(3.4,1.2),vz:z*w,r:rnd(.1,.05),t:a.team,l:1.2})}return}
 if(a.hf)return;a.hf=1;a.yaw=a.to=a.ha;shake=.2;snd.don();const hx=a.x+Math.sin(a.ha)*1.3,hz=a.z+Math.cos(a.ha)*1.3,hh=a.y+1.1;
 const toss=(g,D,R,r)=>{const X=a.x+Math.sin(g)*D,Z=a.z+Math.cos(g)*D;if(!inR(X,Z,.1))return;const t=(.26+D*.05)*rnd(1.12,.9);bits.push({x:hx,y:hh,z:hz,vx:(X-hx)/t,vz:(Z-hz)/t,vy:(hy(X,Z)-hh+7*t*t)/t,r,t:a.team,l:t+.6,big:R,hn:R>.4})};
 for(const k of[-1,0,1])for(let i=0;i<17;i++){const u=i/16;toss(a.ha+k*(.2+.09*u)+rnd(.02,-.02),2.8+u*(k?10.2:12.2),mix(1.05,.62,u)*rnd(1.1,.9),rnd(.2,.13))}
 for(let i=0;i<34;i++)toss(a.ha+rnd(.46,-.46),rnd(14.5,4),rnd(.3,.1),rnd(.09,.045))}
function none(a){if(a.cd>0)return;a.cd=.4;if(a===P1&&mode==='play'){tip('墨がからっぽ！ そのまま 前へ すべろう');snd.empty()}}
/* 体から(dx,dz)の向きへ手をのばして一打ち。とちゅうに壁があれば、壁の横の面をぬる */
function dab(a,dx,dz,far,R,vx,vz,wet){let x=a.x,z=a.z;for(let k=.1;k<=far+.01;k+=.1){const X=a.x+dx*k,Z=a.z+dz*k,h=hy(X,Z);if(h>a.y+.56){for(const q of [.35,1.05,1.75])if(a.y+q<h+.45)smear(x,z,X,Z,Math.min(a.y+q,h-.12),R*.72,a.team);R*=.6;break}x=X;z=Z}
 if(a.big<=0&&whose(x,z)!==a.team)a.sp=Math.min(cap(a),a.sp+(a!==P1?.0034:a.sp<1?.014:.022));bristle(x,z,R,a.team,vx,vz,wet,a.sd);return[x,z]}
/* 円相：一本の線が輪になってつながると、中がぜんぶ自分の色になる */
let fills=[];
/* 道のり：ぬる・すべるのどちらでも続く。1.2秒までは とぎれてもよい。閉じるのは、しるしの近く(2.4m)まで来れば、残りは筆が勝手につなぐ */
function enso(a,p){if(a!==P1||mode!=='play')return;const L=a.loop,q=L[L.length-1];a.gap=0;const d=q?Math.hypot(p[0]-q[0],p[1]-q[1]):0;if(q&&d<.15)return;if(d>3)L.length=0;L.push([p[0],p[1],(d>3||!q?0:q[2]+d)]);const end=L[L.length-1][2];while(end-L[0][2]>52)L.shift();
 a.len=end-L[0][2];if(a.len<11||a.rest>0)return;
 for(let i=0;i<L.length&&end-L[i][2]>11;i++){if(Math.hypot(L[i][0]-p[0],L[i][1]-p[1])>2.4)continue;
  const G=L.slice(i);let A=0,len=0,cx=0,cz=0;G.forEach(([x,z],k)=>{const[X,Z]=G[(k+1)%G.length];A+=x*Z-X*z;len+=Math.hypot(X-x,Z-z);cx+=x;cz+=z});A=Math.abs(A)/2;cx/=G.length;cz/=G.length;const round=12.566*A/(len*len);
  if(A<14||A/len<1.1||round<.3)continue; // 小さすぎる輪、となりをぬり返しただけの細い輪は数えない
  const inside=(x,z)=>{let c=false;for(let k=0,j=G.length-1;k<G.length;j=k++){const[a1,b1]=G[k],[a2,b2]=G[j];if(b1>z!==b2>z&&x<(a2-a1)*(z-b1)/(b2-b1)+a1)c=!c}return c},R=Math.sqrt(A/Math.PI)*1.25,win=RH>0&&inside(MID,MID+2);
  const e=G[0],D=Math.hypot(e[0]-p[0],e[1]-p[1]);for(let k=0;k<=D;k+=.3)splat(mix(p[0],e[0],k/(D||1)),mix(p[1],e[1],k/(D||1)),.85,a.team,0,0,1);
  for(let z=.35;z<S;z+=.62)for(let x=.35;x<S;x+=.62)if(inR(x,z)&&(inside(x,z)||win&&Math.hypot(x-MID,z-MID)<RH+3.6)){const d=Math.hypot(x-cx,z-cz);fills.push({x:x+rnd(.12,-.12),z:z+rnd(.12,-.12),t:.06+(win?Math.max(0,d-RH)*.16:Math.max(0,1-d/R)*.6),a:a.team,vx:(cx-x)*1.6,vz:(cz-z)*1.6})}
  a.enso++;a.rest=2.5;a.sp=Math.min(cap(a),a.sp+(a.big>0?0:Math.min(.4,A*(round>.75?.007:.003))));L.length=0;a.len=0;msg('円相！',1);tip(win?'円窓が ひらいた！ まわりまで 墨の色に':round>.75?'まんまる！ 大筆が よくたまる':'輪の中が ぜんぶ 墨の色に',2);stopT=.07;shake=.16;snd.enso();return}}
/* 筆。ひとふり(止まる・押したとき)、一本の線(走る)、はらい(走りながら離す) */
/* とめ・はらい：長い線(4m以上)の終わり方で決まる。ぬったまま止まれば「とめ」、動きながら はなせば「はらい」。長く引いた線ほど強い */
const LN=4,named=(t,s)=>{$('waza').textContent=t;$('waza').classList.add('on');wazaT=.8;if(s&&!P1['k'+t]){P1['k'+t]=1;tip(s,2)}};let wazaT=0;
function tome(a){const k=clamp((a.ln-LN)/8,0,1),R=1.7+k*1.2;a.line=0;a.ln=0;a.sw=0;a.cd=.5;a.ink=Math.max(0,a.ink-.05);a.bs=1.7;
 for(let d=0;d<=R-.55;d+=.55){const n=d?Math.ceil(d*TAU/.75):1;for(let i=0;i<n;i++){const g=i/n*TAU+d,x=a.x+Math.sin(g)*d,z=a.z+Math.cos(g)*d;if(inR(x,z)&&Math.abs(hy(x,z)-a.y)<.6)fills.push({x,z,t:.02+d*.07,a:a.team,vx:Math.sin(g)*3,vz:Math.cos(g)*3})}}
 spray(a.x,a.y+.2,a.z,a.team,16,4.2,.07);shake=Math.max(shake,.1);snd.tome();
 if(mode!=='play')return;named('とめ','とめ！ 墨が まるく ひろがる');const o=a===P1?P2:P1,X=o.x-a.x,Z=o.z-a.z,d=Math.hypot(X,Z)||.01;if(d<R+.7&&Math.abs(o.y-a.y)<1.2&&o.spin<=0&&o.inv<=0){bump(o,X/d,Z/d,o.big>0?5:9,3);o.kb=.5;o.cd=.7;o.sw=0;o.line=0;snd.clang(a)}}
function harai(a,F,R,wet){const k=clamp((a.ln-LN)/8,0,1);a.hr={b:Object.assign(Object.create(a),{x:a.x,y:a.y,z:a.z,sp:0}),F,R,wet,L:3.6+k*5.4,d:.8,vx:F[0]*9,vz:F[1]*9,hit:0};a.ln=0;a.ink=Math.max(0,a.ink-.04);snd.harai();if(mode==='play')named('はらい','はらい！ 線の先が 長くのびる')}
function sweep(a,dt){const h=a.hr,to=Math.min(h.L,h.d+dt*38),o=a===P1?P2:P1;for(;h.d<to-.001;h.d+=.2){const u=(h.d-.8)/(h.L-.8),[x,z]=dab(h.b,h.F[0],h.F[1],h.d,h.R*(1-u*.93)**.65,h.vx,h.vz,h.wet*(1-u*.35));if(Math.random()<.5)bits.push({x,y:hy(x,z)+.15,z,vx:h.F[0]*rnd(8,4),vy:rnd(2.4,1),vz:h.F[1]*rnd(8,4),r:rnd(.07,.035),t:a.team,l:.9});
  if(!h.hit&&mode==='play'&&o.spin<=0&&o.inv<=0&&o.big<=0&&Math.hypot(x-o.x,z-o.z)<.95&&Math.abs(hy(x,z)-o.y)<.9){h.hit=1;bump(o,h.F[0],h.F[1],8,4);o.spin=1.15;o.inv=2.65;o.sl=0;a.hits++;splat(o.x,o.z,1.3,a.team,h.F[0]*5,h.F[1]*5,1);spray(o.x,o.y+.8,o.z,a.team,18,5,.09);snd.hit(a,false);stopT=.08;shake=.24;msg('一本！',.8)}}
 if(h.d>=h.L-.001)a.hr=null}
function brush(a,on,dt){const v=Math.hypot(a.vx,a.vz),go=v>1.3,F=[Math.sin(a.yaw),Math.cos(a.yaw)],B=a.big>0,wet=B?.95:clamp(.14+a.ink*.86,.1,.92),R=(B?2.2:1.32)*(.5+.5*Math.min(1,a.ink*2.6)),T=.17;
 if(a.hr)sweep(a,dt);if(a===P1&&on&&!go&&a.line&&a.ln>=LN&&a.mi<.2&&a.ink>.03)tome(a);
 if(on&&(!go||!a.was)&&a.cd<=0&&a.sw<=0){if(a.ink<.03)none(a);else{a.cd=.38;if(!B)a.ink-=.026;a.side=-a.side;a.sw=T;a.swHit=0;a.sd=Math.random();snd.swish(a)}}
 if(a.sw>0){const p=1-a.sw/T;a.sw-=dt;for(const q of[p,p+dt/T/2]){const g=a.yaw+a.side*mix(-1.3,1.3,Math.min(1,q)),x=Math.sin(g),z=Math.cos(g),[X,Z]=dab(a,x,z,B?2.1:1.3,R*.74,z*a.side*7,-x*a.side*7,wet);if(q===p){const w=rnd(5,2.5);bits.push({x:X,y:hy(X,Z)+.3,z:Z,vx:x*w,vy:rnd(2.6,1.2),vz:z*w,r:rnd(.08,.04),t:a.team,l:1})}}}
 if(on&&go){if(!a.line){a.line=1;a.ln=0;a.sd=Math.random();a.st=.2}a.st+=v*dt;while(a.st>.16){a.st-=.16;a.ln+=.16;if(a.ink<.006){a.st=0;none(a);break}if(!B)a.ink-=a.len>20?.0025:a.len>9?.0034:.0046;const[x,z]=dab(a,F[0],F[1],.8,R,a.vx,a.vz,wet);enso(a,[x,z]);if(Math.random()<.22)spray(x,hy(x,z)+.1,z,a.team,1,2.2,.045)}}
 else if(a.line){a.line=0;if(a===P1&&!on&&go&&a.ln>=LN&&a.ink>.03)harai(a,F,R,wet);else if(!on&&go&&a.ink>.01)for(let i=1;i<9;i++)dab(a,F[0],F[1],.8+i*.2,R*(1-i/9.5)**.8,a.vx,a.vz,wet*(1-i/12))}
 a.was=on}
const vol=(x,z)=>clamp(1.15-Math.hypot(x-P1.x,z-P1.z)/17,.08,1);
function fly(dt){
 bits=bits.filter(b=>{b.l-=dt;b.vy-=14*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.hn&&mode==='play'){const o=b.t===1?P2:P1;if(o.spin<=0&&o.inv<=0&&Math.hypot(b.x-o.x,b.z-o.z)<.8&&b.y>o.y-.3&&b.y<o.y+1.5){const l=Math.hypot(b.vx,b.vz)||1;bump(o,b.vx/l,b.vz/l,9,4);o.spin=1;o.inv=2.5;o.sl=0;msg('命中！',.8);snd.hit(o,1)}}
  const h=inR(b.x,b.z)?hy(b.x,b.z):-9;if(b.y<=h){if(h-b.y<.4&&b.t<3)splat(b.x,b.z,b.big||rnd(.15,.07),b.t,b.hn?b.vx*.3:0,b.hn?b.vz*.3:0,b.big?1:.8);else if(b.hn)smear(b.x-b.vx*dt,b.z-b.vz*dt,b.x,b.z,Math.min(b.y,h-.12),b.big*.8,b.t);return false}return b.l>0})}

/* ───────── CPU：ぬれていない所をさがして歩いてぬる ───────── */
function route(x0,z0,x1,z1){const st=(x0|0)+(z0|0)*S,en=(x1|0)+(z1|0)*S,from=new Int16Array(S*S).fill(-1);from[st]=st;const q=[st];for(let i=0;i<q.length;i++){const c=q[i];if(c===en)break;const x=c%S,z=c/S|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b,n=X+Z*S;if(!walkable(X+.5,Z+.5)&&!(X>=0&&Z>=0&&X<S&&Z<S&&HT[n]&&HT[n]===HT[st])||from[n]>=0||HT[n]-HT[c]>2)continue;from[n]=c;q.push(n)}}if(from[en]<0)return[];const p=[];for(let c=en;c!==st;c=from[c])p.unshift([c%S+.5,(c/S|0)+.5]);return p}
/* 強さ：v 速さ f ぬる割合 ag 向かってくる度合い cl のぼる度合い re ふるまでの間 e 相手の陣地を消したがる度合い */
const LV=[{n:'にんじゃ',v:.84,f:.36,ag:.1,cl:.05,re:.65,e:.9}];
/* のぼれる壁の一覧：足もとのマス(fx,fz)から k の面をのぼる */
const SITES=[];function mkSites(){SITES.length=0;for(let z=1;z<S-1;z++)for(let x=1;x<S-1;x++)if(HT[x+z*S]&&!WALK[x+z*S])WD.forEach(([p,q],k)=>{if(walkable(x+p+.5,z+q+.5))SITES.push({k,x:x+.5,z:z+.5,h:HT[x+z*S]*U,fx:x+p+.5,fz:z+q+.5})});
 for(const q of SITES){let X=0,Z=0,n=0;each((x,z)=>{if(HT[x+z*S]*U===q.h&&!WALK[x+z*S]&&Math.hypot(x+.5-q.x,z+.5-q.z)<5){X+=x+.5;Z+=z+.5;n++}});q.o=[X/n,Z/n];q.r=Math.max(.3,Math.sqrt(n)/2-.95)}}
const goClimb=(a,X,Z,near)=>{let b=null,m=near;for(const q of SITES){const d=Math.hypot(q.x-X,q.z-Z)+rnd(.6);if(d<m&&(near<4||whose(q.x,q.z)!==a.team)){m=d;b=q}}if(!b)return false;const i=a.ai,p=route(a.x,a.z,b.fx,b.fz);if(!p.length&&Math.hypot(a.x-b.fx,a.z-b.fz)>1)return false;i.path=p;i.cs={s:b,st:0,t:0};return true};
const step=(a,i)=>{while(i.path.length&&Math.hypot(i.path[0][0]-a.x,i.path[0][1]-a.z)<.45)i.path.shift();const g=i.path[0];if(!g)return[0,0];const l=Math.hypot(g[0]-a.x,g[1]-a.z)||1;return[(g[0]-a.x)/l*.97,(g[1]-a.z)/l*.97]};
function climbing(a,dt){const i=a.ai,c=i.cs,q=c.s,n=WD[q.k];c.t+=dt;const go=st=>{c.st=st;c.t=0},end=()=>{i.cs=null;i.t=0;i.path=[]};
 if(c.st===0){let[mx,mz]=step(a,i);if(!i.path.length){const X=q.fx-a.x,Z=q.fz-a.z,l=Math.hypot(X,Z);if(l>1.6){end();return IDLE}if(l<.16)go(1);else{mx=X/l*.6;mz=Z/l*.6}}if(c.t>6)end();return{...IDLE,mx,mz,slide:true}}
 if(c.st===1){if(c.t>.6)go(2);return{...IDLE,fire:true,yaw:Math.atan2(-n[0],-n[1])}}
 if(c.st===2){if(!a.cl&&a.y>=q.h-.1)go(3);else if(c.t>2.4)end();return{...IDLE,mx:-n[0],mz:-n[1],slide:true,climb:1}}
 if(c.t>2.8||a.y<q.h-.3)end();const o=q.o,g=i.n*2.6,X=o[0]+Math.sin(g)*q.r-a.x,Z=o[1]+Math.cos(g)*q.r-a.z,l=Math.hypot(X,Z)||1;return{...IDLE,mx:X/l*.75,mz:Z/l*.75,fire:true,yaw:a.yaw}}
function think(a,dt,L){const i=a.ai,o=a===P1?P2:P1,X=o.x-a.x,Z=o.z-a.z,D=Math.hypot(X,Z),up=o.y-a.y;i.t-=dt;i.n+=dt;a.spd=L.v;if(a.ink<.06)i.rest=1;if(a.ink>.8)i.rest=0;
 if(a.spin>0){i.path=[];i.cs=null;i.job='';i.t=0;return IDLE}
 if(i.cs)return climbing(a,dt);
 const open=o.spin<=0&&o.inv<=0;if(i.job==='hunt'&&!open)i.t=0;
 if(i.t<=0||!i.path.length&&i.job!=='hunt'){i.sw=rnd(TAU);i.arm=0;const far=o.big>0&&a.big<=0&&D<6.5&&L.ag>.3;
  if(!far&&open&&!i.rest&&D<10&&Math.random()<L.ag){i.job='hunt';i.t=rnd(3.4,1.8);i.rt=0;if(up>.9&&!walkable(o.x,o.z)&&L.cl){i.job='';if(goClimb(a,o.x,o.z,2.4))return IDLE}}
  else if(!far&&a.ink>.4&&Math.random()<L.cl&&goClimb(a,a.x,a.z,11)){i.job='';return IDLE}
  else{i.job=far?'flee':'';let best=-99,to=null;for(let k=0;k<28;k++){const x=rnd(S-2,1.5),z=rnd(S-2,1.5);if(!walkable(x,z))continue;const d=Math.hypot(x-a.x,z-a.z);if(d>13||d<2)continue;let v=0;if(far)v=Math.hypot(x-o.x,z-o.z)*2-d;else{for(let j=0;j<9;j++){const w=whose(clamp(x+(j%3-1)*1.1,1,S-1.1),clamp(z+((j/3|0)-1)*1.1,1,S-1.1));v+=w===a.team?-.4:w?L.e:1}v-=d*.32}if(v>best){best=v;to=[x,z]}}i.path=to?route(a.x,a.z,...to):[];i.t=far?.9:rnd(3.4,2)}}
 if(i.job==='hunt'){i.rt-=dt;if(i.rt<=0){i.rt=.3;i.path=route(a.x,a.z,o.x,o.z);if(!i.path.length&&D>2)i.t=0}
  if(D<(a.big>0?2.6:1.8)&&Math.abs(up)<1.2){i.arm+=dt;const yaw=Math.atan2(X,Z);if(i.arm>L.re){i.arm=L.re-.42;return{...IDLE,fire:true,big:a.sp>=1,yaw}}return{...IDLE,mx:X/D*.25,mz:Z/D*.25,yaw}}i.arm=0}
 const[mx,mz]=step(a,i),g=i.path[Math.min(4,i.path.length-1)]||[a.x+Math.sin(a.yaw),a.z+Math.cos(a.yaw)];
 i.y=(i.y??a.yaw)+angTo(i.y??a.yaw,Math.atan2(g[0]-a.x,g[1]-a.z))*(1-Math.exp(-dt*7));const fire=!i.rest&&i.job!=='flee'&&i.n%2.2<2.2*L.f;
 return{mx,mz,fire,big:fire&&a.sp>=1,slide:!fire,yaw:i.y+Math.sin(i.n*3.1+i.sw)*.42}}

/* ───────── 指 ───────── */
const cam={yaw:0,pitch:.58,d:8.2},pad={x:0,y:0},press={fire:0,slide:0,big:0},keys=new Set();
let letGo=()=>{};
{const mv=$('move'),base=$('base'),nub=$('nub');let id=null,o=null;
 const put=(x,y)=>{nub.style.transform=`translate(${x*36}px,${y*36}px)`},up=()=>{id=null;pad.x=pad.y=0;put(0,0);base.style.left=base.style.bottom=base.style.top='';base.style.margin=''};
 mv.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;mv.setPointerCapture(id);o=[e.clientX,e.clientY];base.style.left=o[0]+'px';base.style.top=o[1]+'px';base.style.bottom='auto';base.style.margin='-62px 0 0 -62px'};
 mv.onpointermove=e=>{if(e.pointerId!==id)return;let x=(e.clientX-o[0])/50,y=(e.clientY-o[1])/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}pad.x=l<.14?0:x;pad.y=l<.14?0:y;put(x,y)};
 mv.onpointerup=mv.onpointercancel=e=>{if(e.pointerId===id)up()};
 /* 右手：ボタンの近く(30px外まで)なら、いちばん近いボタンが反応する。それより外は視点。
    押したまま もう一方のボタンへ指をすべらせると、離さずに持ちかえられる。ボタンの上でも横になぞれば向きが変わる */
 const L=$('look'),F=new Map(),EL={fire:$('fire'),slide:$('slip'),big:$('big')},hit=(x,y,pad)=>{let b='',m=pad;for(const k in EL){if(k==='big'&&P1.sp<1)continue;const q=EL[k],w=q.offsetWidth/2,d=Math.hypot(x-q.offsetLeft-w,y-q.offsetTop-w)-w;if(d<m||k==='big'&&d<4){m=k==='big'?-99:d;b=k}}return b};
 const hold=()=>{for(const k in EL){press[k]=[...F.values()].some(f=>f.k===k)?1:0;EL[k].classList.toggle('on',!!press[k])}};
 L.onpointerdown=e=>{e.preventDefault();L.setPointerCapture(e.pointerId);F.set(e.pointerId,{x:e.clientX,y:e.clientY,k:hit(e.clientX,e.clientY,30)});hold()};
 L.onpointermove=e=>{const f=F.get(e.pointerId);if(!f)return;const s=.0062*[.65,1,1.5][mem.look];cam.yaw-=(e.clientX-f.x)*s;cam.pitch=clamp(cam.pitch+(e.clientY-f.y)*s*(f.k?.35:.7),.02,1.05);f.x=e.clientX;f.y=e.clientY;
  if(f.k==='fire'||f.k==='slide'){const k=hit(f.x,f.y,-10);if(k&&k!==f.k&&k!=='big'){f.k=k;hold()}}};
 L.onpointerup=L.onpointercancel=e=>{if(F.delete(e.pointerId))hold()};letGo=()=>{F.clear();hold()};
 addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space'||e.code.startsWith('Arrow'))if(mode==='play')e.preventDefault()});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 for(const t of['contextmenu','gesturestart','dblclick'])addEventListener(t,e=>e.preventDefault())}
function hands(dt){let x=pad.x,y=-pad.y;const K=c=>keys.has(c)?1:0;if(keys.size){x+=K('KeyD')-K('KeyA');y+=K('KeyW')-K('KeyS');cam.yaw+=(K('ArrowLeft')-K('ArrowRight'))*dt*2.4;cam.pitch=clamp(cam.pitch+(K('ArrowDown')-K('ArrowUp'))*dt,.02,1.05)}
 const l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;cam.yaw-=x*dt*(press.fire?.35:.95);
 const f=[-Math.sin(cam.yaw),-Math.cos(cam.yaw)],r=[-f[1],f[0]];
 const fire=press.fire||K('Space');return{mx:f[0]*y+r[0]*x,mz:f[1]*y+r[1]*x,fire:!!fire,big:!!(press.big||K('KeyE')),slide:!fire&&!!(press.slide||K('ShiftLeft')||K('ShiftRight')),yaw:cam.yaw+Math.PI,climb:1,dash:1}}

/* ───────── 音（その場で作る） ───────── */
const snd=(()=>{let ac,out,nb,wash,wg,rg,last=0,next=0,step=0;
 const boot=()=>{if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}out=ac.createDynamicsCompressor();const g=ac.createGain();g.gain.value=.8;out.connect(g).connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;wash=ac.createBufferSource();wash.buffer=nb;wash.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=780;f.Q.value=.7;wg=ac.createGain();wg.gain.value=0;wash.connect(f).connect(wg).connect(out);wash.start();const w2=ac.createBufferSource(),f2=ac.createBiquadFilter();w2.buffer=nb;w2.loop=true;w2.playbackRate.value=.83;f2.type='highpass';f2.frequency.value=2600;rg=ac.createGain();rg.gain.value=0;w2.connect(f2).connect(rg).connect(out);w2.start()}if(ac.state!=='running')ac.resume()};
 const ok=()=>ac&&mem.snd&&ac.state==='running',en=(g,t,v,d)=>{g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d)};
 const noise=(f0,f1,q,v,d,t=ac.currentTime,type='bandpass')=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);en(g,t,v,d);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*.8);s.stop(t+d)};
 const tone=(f0,f1,v,d,t=ac.currentTime,type='sine')=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);en(g,t,v,d);o.connect(g).connect(out);o.start(t);o.stop(t+d)};
 const taiko=(v,t,f=92)=>{tone(f*1.7,f*.72,v,.42,t);noise(900,200,.6,v*.35,.06,t)},ki=(t,v=.3)=>{tone(1900,1750,v,.09,t,'triangle');tone(2850,2700,v*.5,.06,t,'triangle')};
 const pluck=(f,v,t)=>{tone(f,f*.995,v,.34,t,'triangle');tone(f*2.01,f*2,v*.35,.14,t,'square');noise(f*6,f*4,1,v*.5,.03,t)};
 const SC=[293.7,311.1,392,440,466.2,587.3,622.3],TUNE=[0,-1,2,-1,3,4,3,-1,2,-1,1,0,-1,-1,0,-1,3,-1,5,-1,6,5,4,3,2,-1,3,-1,0,-1,-1,-1],DR=[1,0,0,2,0,0,1,0,1,0,2,0,1,0,2,2];
 return{boot,swish:a=>{if(!ok()||ac.currentTime-last<.05)return;last=ac.currentTime;const v=vol(a.x,a.z)*(a.team===1?.3:.16);noise(500,1900,1.2,v,.1);noise(900,220,1.1,v*.8,.17,ac.currentTime+.08);tone(170,75,v*.4,.12,ac.currentTime+.08)},
  empty:()=>ok()&&tone(180,140,.12,.12,undefined,'square'),slide:v=>{if(ac)wg.gain.setTargetAtTime(mem.snd?v*.2:0,ac.currentTime,.05)},
  rain:v=>{if(ac&&rg)rg.gain.setTargetAtTime(mem.snd?v:0,ac.currentTime,.3)},don:()=>ok()&&taiko(.8,ac.currentTime),end:()=>{if(ok())for(const d of[0,.17,.34,.8])ki(ac.currentTime+d,.4)},tome:()=>{if(!ok())return;const t=ac.currentTime;taiko(.5,t,74);noise(500,160,.8,.3,.28,t+.03)},harai:()=>ok()&&noise(700,3600,.9,.45,.3),fling:a=>{if(!ok())return;const t=ac.currentTime;noise(300,1100,1,.3,.3,t);noise(400,1900,1,.4,.3,t+.27);noise(2600,300,.8,.6,.45,t+.62)},clang:a=>{if(!ok())return;const v=vol(a.x,a.z)*.3;tone(2300,2100,v,.22,undefined,'triangle');tone(3400,3250,v*.5,.16,undefined,'triangle');noise(3000,1200,1,v*.7,.08)},hit:(a,B)=>{if(!ok())return;const v=vol(a.x,a.z);noise(1500,160,.8,v*.75,B?.42:.26);tone(210,48,v*.6,B?.45:.28);noise(700,250,1.2,v*.3,.3,ac.currentTime+.09)},enso:()=>{if(!ok())return;const t=ac.currentTime;taiko(.9,t,80);noise(300,1500,.8,.3,.6,t);[0,2,3,5].forEach((n,i)=>pluck(SC[n],.2,t+.08+i*.09))},up:()=>ok()&&tone(330,700,.12,.16,undefined,'triangle'),tick:()=>ok()&&ki(ac.currentTime,.18),
  win:w=>{if(!ok())return;const t=ac.currentTime;taiko(.9,t);(w?[0,2,3,5,6,5]:[3,2,1,0]).forEach((n,i)=>pluck(SC[n],.2,t+.15+i*.14))},
  music:on=>{if(!ok())return;const t=ac.currentTime;if(!on){next=0;return}if(!next||next<t-.3){next=t+.08;step=0}while(next<t+.18){const k=step%16,d=DR[k],n=TUNE[(step>>1)%32];if(d)taiko(d===1?.34:.14,next,d===1?88:150);if(!(step&1)&&n>=0&&(step>>6)%4!==3)pluck(SC[n]*((step>>7)%2?1:.5),.085,next);next+=left<15?.112:.132;step++}},ac:()=>ac}})();

/* ───────── 画面の字 ───────── */
let tipT=0,msgT=0;const tip=(t,s=2)=>{$('tip').textContent=t;$('tip').classList.add('on');tipT=s},msg=(t,s=.9)=>{$('msg').textContent=t;$('msg').classList.add('on');msgT=s};
const shown={};const put=(id,k,v)=>{const q=id+k;if(shown[q]===v)return;shown[q]=v;if(k==='t')$(id).textContent=v;else if(k==='x')$(id).style.transform=v;else $(id).classList.toggle(k,v)};
const split=()=>{const a=Math.round(pct[0]);return area?[a,100-a]:[0,0]};
function dress(){const[a,b]=split();put('pi','t','墨 '+a+'%');put('pr','t','朱 '+b+'%');const f=area?pct[0]/100:.5;put('bi','x',`scaleX(${f.toFixed(3)})`);put('br','x',`scaleX(${(1-f).toFixed(3)})`);put('clock','t',String(Math.ceil(left)));put('clock','hot',left<=10);put('tank','x',`scaleY(${(Math.round(P1.ink*40)/40)})`);$('ink').firstChild.style.transform=`scaleY(${P1.ink.toFixed(3)})`;put('ink','low',P1.ink<.25);put('fire','dry',P1.ink<.25);put('slip','can',P1.on!==2||!!P1.near);put('sp','x',`scaleY(${(Math.round((P1.big>0?Math.max(P1.big/5,P1.sp>=1?1:0):Math.min(1,P1.sp))*30)/30)})`);put('sp2','x',`scaleY(${Math.round(clamp(P1.sp-1,0,1)*30)/30})`);put('bl','t',P1.sp>=2?'大はね':'大筆');if(P1.sp>=2&&!P1.told2){P1.told2=1;tip('大はね！ 向いているほうへ 墨をとばせるよ',2.4)}put('big','can',P1.sp>=1);if(P1.sp>=1&&!P1.told){P1.told=1;tip('大筆が つかえるよ！ もっとためると 大はね',2.4)}}
function loadStage(n){stage=n%STAGES.length;const g=STAGES[stage];RH=g.hole;RAIN=g.rain||0;HT.fill(0);BR.fill(0);FL.fill(0);g.make();mkWalk();mkFaces();mkCells();mkShade();mkGeo();mkSites()}
const setup=()=>{P1=mkActor(1,14,24.4,Math.PI);P2=mkActor(2,14,3.6,0);bits=[];fills=[];wipe();for(const a of[P1,P2])for(let i=0;i<9;i++)splat(a.x+(i%3-1)*1.05,a.z+((i/3|0)-1)*1.05,.95,a.team,0,0,1)};
const show=m=>{mode=m;$('title').hidden=m!=='title';$('hud').hidden=!(m==='ready'||m==='play'||m==='stop');$('over').hidden=m!=='over'};
const release=()=>{letGo();press.fire=press.slide=press.big=0;pad.x=pad.y=0;keys.clear()};
function start(){snd.boot();setup();left=60;phase=0;cam.yaw=0;cam.pitch=.58;view=null;zip=cz=cw=lift=0;release();show('ready');msg('よーい',1);tip('〜 '+STAGES[stage].n+' 〜',1.8)}
function toTitle(){if(stage!==mem.st)loadStage(mem.st);setup();left=60;show('title');view=null}
function finish(){mem.st=(stage+1)%STAGES.length;keep();show('stop');phase=0;msg('そこまで！',1.5);snd.end();snd.slide(0);release()}
function result(){peekNow();show('over');phase=0;$('win').textContent='';$('kos').textContent=`一本：墨 ${P1.hits}回　朱 ${P2.hits}回${P1.enso?`　円相 ${P1.enso}回`:''}`;for(const i of['ri','rr'])$(i).textContent=i==='ri'?'墨 …':'朱 …';$('rbi').style.transform='scaleX(0)';snd.slide(0)}
let paused=false;const menuText=()=>{$('ver').textContent='版 '+PWA.build;$('sFluid').textContent='墨のにじみ：'+(mem.fluid?'流体（きれい）':'軽い');$('sLook').textContent='向きをかえる速さ：'+['ゆっくり','ふつう','はやい'][mem.look];$('sSnd').textContent='音：'+(mem.snd?'あり':'なし')};
const man=v=>{$('mMain').hidden=v;$('man').hidden=!v};$('toMan').onclick=()=>man(true);$('manBack').onclick=()=>man(false);
const pause=v=>{paused=v;man(false);$('menu').hidden=!v;menuText();release();snd.slide(0)};
$('go').onclick=start;$('again').onclick=()=>{loadStage(mem.st);start()};$('pause').onclick=()=>pause(true);$('resume').onclick=()=>{snd.boot();pause(false)};$('quit').onclick=()=>{pause(false);toTitle()};
$('sFluid').onclick=()=>{mem.fluid^=1;keep();menuText()};$('sLook').onclick=()=>{mem.look=(mem.look+1)%3;keep();menuText()};$('sSnd').onclick=()=>{mem.snd^=1;keep();menuText()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'||mode==='ready')pause(true);snd.ac()?.suspend()}else if(mem.snd)snd.ac()?.resume()});

const IDLE={mx:0,mz:0,fire:false,slide:false,yaw:0};let auto=false;
function logic(dt){if(stopT>0){stopT-=dt;return}time+=dt;shake*=Math.exp(-dt*7);if(tipT>0&&(tipT-=dt)<=0)$('tip').classList.remove('on');if(wazaT>0&&(wazaT-=dt)<=0)$('waza').classList.remove('on');if(msgT>0&&(msgT-=dt)<=0)$('msg').classList.remove('on');phase+=dt;
 if(mode==='title'){act(P1,think(P1,dt,LV[0]),dt);act(P2,think(P2,dt,LV[0]),dt);strike(P1,P2);strike(P2,P1);left-=dt;if(left<18){left=60;setup()}}
 else if(mode==='ready'){hands(dt);act(P1,IDLE,dt);act(P2,IDLE,dt);if(phase>1.2){show('play');msg('はじめ！',.8);snd.don()}}
 else if(mode==='play'){act(P1,auto?think(P1,dt,LV[0]):hands(dt),dt);act(P2,think(P2,dt,LV[0]),dt);if(Math.random()<.5){strike(P1,P2);strike(P2,P1)}else{strike(P2,P1);strike(P1,P2)}const b=Math.ceil(left);left-=dt;if(left<=10&&Math.ceil(left)!==b&&left>0)snd.tick();snd.slide(P1.gl||P1.line?Math.min(1,(P1.cl?P1.cm*1.6:Math.hypot(P1.vx,P1.vz))/9):0);if(left<=0){left=0;finish()}}
 else{act(P1,IDLE,dt);act(P2,IDLE,dt);if(mode==='stop'&&phase>2)result();
  if(mode==='over'){const k=clamp((phase-1.3)/1.5,0,1),[a,b]=split(),e=1-(1-k)**3;if(phase>1.3&&!$('win').textContent){$('ri').textContent='墨 '+Math.round(a*e)+'%';$('rr').textContent='朱 '+Math.round(b*e)+'%';$('rbi').style.transform=`scaleX(${mix(.5,pct[0]/100,e)})`;if(k>=1){const w=a===b?'ひきわけ':a>b?'墨の勝ち！':'朱の勝ち…';$('win').textContent=w;snd.win(a>=b)}}}}
 fills=fills.filter(f=>{if((f.t-=dt)>0)return true;splat(f.x,f.z,.72,f.a,f.vx,f.vz,1);if(Math.random()<.1)spray(f.x,hy(f.x,f.z)+.1,f.z,f.a,1,2.4,.05);return false});
 fly(dt);runDrips(dt)}

/* ───────── カメラと描画 ───────── */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
let W=0,H=0,dpr=1,scale=1,asp=1,view=null,VP,eye=[0,0,0],Fw,Rt,Up,FO;
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(w<1||h<1)return;dpr=Math.min(2,devicePixelRatio||1)*scale;const X=Math.round(w*dpr),Y=Math.round(h*dpr);if(X!==W||Y!==H){W=cv.width=X;H=cv.height=Y}asp=w/h}
let zip=0,cz=0,cw=0,lift=0; // cz すべって引く量、cw 壁で寄る量、lift 高台のかげに入ったとき上がる角度
const hidden=(p,d)=>{const c=Math.cos(p),X=Math.sin(cam.yaw)*c,Y=Math.sin(p),Z=Math.cos(cam.yaw)*c;for(let s=.7;s<d;s+=.25){const x=P1.x+X*s,z=P1.z+Z*s;if(inR(x,z)&&P1.y+.35+Y*s<hy(x,z))return true}return false};
function follow(dt){const ease=(v,t,up,dn)=>v+(t-v)*(1-Math.exp(-dt*(t>v?up:dn)));cz=ease(cz,P1.hz>0?1:zip,3.2,1.8);cw=ease(cw,P1.cl?1:0,4,2.5);let w=0;if(!P1.cl)while(w<.6&&hidden(cam.pitch+w,8))w+=.1;lift=ease(lift,Math.min(w,Math.max(0,1.2-cam.pitch)),5,1.6)}
function camera(dt){zip+=(clamp((Math.hypot(P1.vx,P1.vz)-6.5)/7,0,1)*P1.sl-zip)*(1-Math.exp(-dt*7));let g,top=0;
 if(mode==='title'){const a=time*.07+.5;g={t:[14,-4,14],yaw:a,pitch:.60,d:30,f:.52}}
 else if(mode==='over'){const f=.36,w=RD+1.1;g={t:[14,0,14+Math.max(0,.26*w/Math.min(asp,1))],yaw:0,pitch:1.569,d:Math.max(w/asp,w*1.5)/f,f};top=1}
 else{follow(dt);g={t:[P1.x+Math.cos(cam.yaw)*.42,P1.y+1.45-P1.sl*.35,P1.z-Math.sin(cam.yaw)*.42],yaw:cam.yaw,pitch:clamp(cam.pitch+lift+cz*.07-cw*.2,.02,1.2),d:cam.d+cz*2.6-cw*2.4,f:.70+cz*.13}}
 if(!view)view={...g,t:[...g.t]};else{const k=1-Math.exp(-dt*(top?2.6:mode==='title'?3:15)),q=top||mode==='title'?k:1;view.yaw+=angTo(view.yaw,g.yaw)*q;view.pitch+=(g.pitch-view.pitch)*q;view.d+=(g.d-view.d)*(top?k:1-Math.exp(-dt*8));view.f+=(g.f-view.f)*(top?k:1-Math.exp(-dt*8));for(let i=0;i<3;i++)view.t[i]+=(g.t[i]-view.t[i])*k}
 const c=Math.cos(view.pitch);Fw=[-Math.sin(view.yaw)*c,-Math.sin(view.pitch),-Math.cos(view.yaw)*c];let d=view.d;
 if(mode!=='title'&&mode!=='over')for(let s=.6;s<d;s+=.2){const x=view.t[0]-Fw[0]*s,y=view.t[1]-Fw[1]*s,z=view.t[2]-Fw[2]*s;if(inR(x,z)&&y<hy(x,z)+.2){d=Math.max(.9,s-.25);break}}
 eye=view.t.map((v,i)=>v-Fw[i]*d+(shake>.01?(Math.random()-.5)*shake:0));Rt=nrm(cross(Fw,[0,1,0]));Up=cross(Rt,Fw);FO=view.f;const n=.12,f=190;
 VP=mul(new Float32Array([1/(FO*asp),0,0,0,0,1/FO,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]),new Float32Array([Rt[0],Up[0],-Fw[0],0,Rt[1],Up[1],-Fw[1],0,Rt[2],Up[2],-Fw[2],0,-dot(Rt,eye),-dot(Up,eye),dot(Fw,eye),1]));
 view.top=top?clamp((view.top||0)+dt*.9,0,1):0}
function gauge(){{const X=P2.x-eye[0],Y=P2.y+.8-eye[1],Z=P2.z-eye[2],q=[X,Y,Z],f=dot(q,Fw),x=dot(q,Rt)/(FO*asp),out=f<.2||Math.abs(x)>f*1.04;put('foe','on',mode==='play'&&out&&Math.hypot(P2.x-P1.x,P2.z-P1.z)<15);if(out)$('foe').style.transform=`translate(${x>0?cv.clientWidth-52:12}px,${cv.clientHeight*(f<0?.52:.43)|0}px)`}
 const x=P1.x+Rt[0]*.8,y=P1.y+.25,z=P1.z+Rt[2]*.8,w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(w<=0)return;const X=((VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w+1)/2*cv.clientWidth,Y=(1-(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w)/2*cv.clientHeight;$('ink').style.transform=`translate(${clamp(X,8,cv.clientWidth-40).toFixed(1)}px,${clamp(Y,300,cv.clientHeight-250).toFixed(1)}px)`}
const drawBox=m=>{if(m.n){gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)}};
function draw(dt){size();if(!W)return;camera(dt);if(mode==='ready'||mode==='play')gauge();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
 let u=pG.u;gl.useProgram(pG.p);gl.uniformMatrix4fv(u.uM,false,VP);gl.uniform3fv(u.uEye,eye);let i=0;for(const[k,t]of[['uH',htex],['uD',dry.r.t],['uW',wet.r.t],['uN',ntex],['uL',shade.t],['uX',wall.t],['uF',ftex]])gl.uniform1i(u[k],bind(i++,t));gl.uniform1f(u.uTop,view.top||0);gl.uniform1f(u.uHole,RH);gl.uniform1f(u.uRn,RAIN);gl.uniform1f(u.uT,time%600);
 {const g=mode==='play'&&P1.len>9&&P1.loop[0];if(g&&!P1.eh&&P1.len>13){P1.eh=1;tip('丸い しるしに もどると 円相！',2.2)}gl.uniform3f(u.uAim,g?g[0]:0,g?g[1]:0,g?1:0)}
 const gone=mode==='over'&&phase>.5;for(const[k,a]of[['uS0',P1],['uS1',P2]])gl.uniform4f(u[k],a.x,ledge(a,a.x,a.z),a.z,gone?.001:.62);
 gl.bindVertexArray(gV);gl.drawArrays(gl.TRIANGLES,0,gN);
 solid=[];line=[];if(!gone){drawActor(P1);drawActor(P2)}fill(dyS,solid,gl.STREAM_DRAW);fill(dyL,line,gl.STREAM_DRAW);
 u=pB.u;gl.useProgram(pB.p);gl.uniformMatrix4fv(u.uM,false,VP);gl.uniform3fv(u.uEye,eye);gl.uniform1i(u.uN,bind(0,ntex));gl.uniform1f(u.uTop,view.top||0);const gate=mode==='over'?[]:mode==='title'?[tg1,tg2]:[...(eye[2]<MID+RD-1.4?[tg1]:[]),...(eye[2]>MID-RD+1.4?[tg2]:[])];const near=v=>gl.uniform1f(u.uNear,v),far=mode==='title'||mode==='over'?0:view.d+.5;near(far);drawBox(stS);near(0);drawBox(dyS);for(const g of gate)drawBox(g[0]);gl.cullFace(gl.FRONT);near(far);drawBox(stL);near(0);drawBox(dyL);for(const g of gate)drawBox(g[1]);gl.cullFace(gl.BACK);
 const pp=[];if(RAIN&&mode!=='over')for(let i=0;i<150;i++){const a=i*.618%1,b=i*.377%1,f=(time*1.35+i*.731)%1,D=mode==='title'?26:11,cx=mode==='title'?MID:eye[0]+Fw[0]*8,cz=mode==='title'?MID:eye[2]+Fw[2]*8;pp.push(cx+(a-.5)*D*2,9-f*10+(mode==='title'?2:0),cz+(b-.5)*D*2,.011,.62,.66,.70,24)}
 for(const b of bits)pp.push(b.x,b.y,b.z,b.r,...INK[b.t],1);
 if(pp.length){gl.disable(gl.CULL_FACE);u=pP.u;gl.useProgram(pP.p);gl.uniformMatrix4fv(u.uM,false,VP);gl.uniform3fv(u.uR,Rt);gl.uniform3fv(u.uU,Up);gl.bindVertexArray(ppV);gl.bindBuffer(gl.ARRAY_BUFFER,ppB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pp),gl.STREAM_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,pp.length/8)}
 gl.disable(gl.CULL_FACE);u=pSky.u;gl.useProgram(pSky.p);gl.uniform3fv(u.uF,Fw);gl.uniform3fv(u.uR,Rt);gl.uniform3fv(u.uU,Up);gl.uniform2f(u.uV,FO*asp,FO);gl.uniform1i(u.uN,bind(0,ntex));gl.bindVertexArray(nul);tri()}

/* ───────── 毎コマ。重い端末では細かさを下げる ───────── */
let prev=0,acc=0,fr=0,sum=0,cnt=0,half=false;
function tick(now){requestAnimationFrame(tick);const raw=clamp((now-prev)/1000||0,0,.25);prev=now;if(paused||document.hidden){acc=0;return}
 const dt=Math.min(raw,.067);acc+=dt;let n=0;while(acc>=1/60-1e-4&&n<4){logic(1/60);acc-=1/60;n++}
 if(n){if(!half||fr&1)fluid(half?Math.min(.05,dt*2):Math.min(.034,n/60));if(++fr%3===0)peek();if(mode!=='title')dress()}
 draw(dt);snd.music(mode==='play');snd.rain(RAIN&&mode!=='over'?.03:0);
 if(raw<.2){sum+=raw;if(++cnt>=60){const f=cnt/sum;$('fps').textContent=Math.round(f)+' fps';if(f<48&&mode==='play'){if(scale>.6)scale-=.15;else half=true}sum=cnt=0}}}
if(mem.v!==3){mem.v=3;mem.st=2;keep()} // 新しい広場を、いちばん先に
loadStage(mem.st|0);setup();show('title');
window.__app={get camS(){return{cz,cw,lift,d:view&&view.d,pitch:view&&view.pitch}},get mode(){return mode},get left(){return left},set left(v){left=v},get pct(){return pct},get area(){return area},get P1(){return P1},get P2(){return P2},get scale(){return scale},loadStage,inR,isWater,flowAt,get stage(){return stage},hy,strike,wmap,smear,wall,cam,press,pad,map,mem,splat,whose,start,set auto(v){auto=v},peekNow,hc,
 run(n,g=1){for(let i=0;i<n;i++){logic(1/60);if(i%g===0){fluid(Math.min(.034,g/60));if(i%(3*g)===0)peekNow()}}dress()},shot(){draw(1/60);draw(2)},gl};
if(!Q.has('test'))requestAnimationFrame(tick);
}}
