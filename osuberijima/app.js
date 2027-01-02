{
'use strict';
const $=i=>document.getElementById(i),cv=$('c');
const gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance',alpha:false});
const {sin,cos,min,max,abs,sqrt,PI,hypot,floor,atan2,random,exp}=Math;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const angd=(a,b)=>{let d=(b-a)%(2*PI);return d>PI?d-2*PI:d<-PI?d+2*PI:d};
let seed=77;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
if(!gl){$('go').textContent='この画面では3Dが動きません';$('go').disabled=true}
/* 計算ずみの島を先に読みはじめておく (island.js) */const isle=gl?(self.Island?Island.load():Promise.resolve(null)):null;

/* ───────── 行列 ───────── */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const T=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),S=(x,y,z)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]);
const RX=a=>{const c=cos(a),s=sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])};
const RY=a=>{const c=cos(a),s=sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])};
const RZ=a=>{const c=cos(a),s=sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])};
const chain=(...m)=>m.reduce(mul);
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(R,n,f)=>new Float32Array([1/R,0,0,0,0,1/R,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
const norm=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,c)=>{const z=norm([e[0]-c[0],e[1]-c[1],e[2]-c[2]]),x=norm(cross(abs(z[1])>.999?[0,0,1]:[0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};

/* ───────── 地形 ───────── 1マス1m、1536m四方。x,zは -768..768 */
const N=1536,HALF=768,CN_=24,W=N+1,hgt=new Float32Array(W*W);
const RT=new Float32Array(65536);for(let i=0;i<65536;i++)RT[i]=rnd();
const vn=(x,y)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=(j&255)<<8,b=(j+1&255)<<8,k=i&255,l=i+1&255;return mix(mix(RT[a|k],RT[a|l],u),mix(RT[b|k],RT[b|l],u),v)};
const fbm=(x,y,o)=>{let s=0,a=.5,t=0;for(;o--;){s+=a*vn(x,y);t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return s/t};
/* 台地: x,z,半径,高さ,崖のはば,ゆるい坂の向き(なければnull),坂の長さ */
const MESA=[
 [0,250,54,54,15,.6,80],
 [-30,-190,122,40,20,.9,80],[-112,-158,24,63,14,2.6,34],[-58,-206,74,80,19,3.4,70],[40,-190,26,72,15,.3,46],[14,-236,24,100,16,null,0],[-34,-212,44,117,18,5.2,50],[-74,-228,15,136,13,null,0],[-30,-206,17,150,16,1.2,24],[-34,-204,8,166,13,null,0],
 [-232,20,13,44,8,null,0],[-262,62,11,60,8,null,0],[-222,92,12,74,9,null,0],[-282,12,12,82,9,null,0],[-196,58,9,30,7,null,0],
 [232,-36,48,36,34,2.6,60],[262,-104,34,54,16,1.4,60],[176,20,26,26,20,4,40],
 [292,318,26,32,14,3.9,30],[96,34,9,17,8,null,0],
 [-150,205,34,30,13,.3,50],[130,190,30,27,12,2.4,50],[-300,-150,46,50,16,.2,70],[150,-270,40,46,16,1,60],
 /* 外がわの 新しい土地 */[-150,-530,92,66,24,1.3,90],[-185,-560,40,108,22,2.2,50],[-200,-575,15,138,14,null,0],[150,-520,42,46,18,2.4,60],[35,-590,11,58,8,null,0],[-20,-420,10,44,8,null,0],
 [520,-60,56,46,26,3.1,80],[560,60,34,74,18,3.6,50],[470,210,40,34,16,2.6,60],[420,-190,10,54,8,null,0],[600,-170,13,62,9,null,0],
 [150,540,46,36,22,4.7,70],[-210,520,38,56,16,5.2,50],[60,610,10,42,8,null,0],[290,480,12,50,9,null,0],
 [-540,70,48,60,18,.1,60],[-500,-190,44,44,18,.4,60],[-560,230,30,80,16,6,50],[-440,140,11,56,8,null,0],[-430,290,9,46,7,null,0],[-610,-60,12,52,8,null,0],
 /* 外海の 島 */[682,-700,20,76,26,2.2,40],[-618,-698,13,50,12,2.2,30],[684,602,14,42,16,2.0,40],[-616,602,15,58,12,2.4,36]];
const ONSEN=[[-24,112],[-128,-74],[-196,20],[124,-92],[60,-120],[-93,-462],[457,26],[-455,210],[605,-685],[-695,-685],[605,615],[-695,615]],YAGURA=[[64,124],[-120,112],[186,-168],[-258,-132],[60,-455],[474,-57],[-1,479],[-430,17],[612,-608],[-688,-608],[612,692],[-688,692]],GIANT=[-96,30];
const CAMP=[[-6,0],[126,180],[-168,132],[210,-18],[126,-282]];
const HOKO=[[36,276],[-132,204],[228,84],[-156,-72],[-470,-60],[90,455],[100,-570],[-330,-470],[440,120],[-600,-630],[700,670],[700,-630],[-250,330],[-600,670],[300,-330]];
const NU=[[650,-650],[-650,-650],[650,650],[-650,650]];
const VIL=[6,44];
const ARENA=[-228,240];
const SPOT=[...NU.map(p=>[...p,17,10]),[...ARENA,23,11],[...VIL,20,11],...HOKO.map(p=>[...p,8,9]),...CAMP.map(p=>[...p,13,12]),...ONSEN.map(p=>[...p,9,8]),...YAGURA.map(p=>[...p,6,8]),[...GIANT,8,14],[0,222,9,10],[-34,-204,9,6]];
const PATH=[[34,196],[52,150],[30,112],[-10,86],[-30,30],[-70,-10],[-90,-50],[-60,-90]],PATH2=[[-30,30],[-110,60],[-160,56],[-190,40]],PATH3=[[52,150],[140,110],[176,60],[200,10]];
/* すべり道: 中心線を1mごとに持つ */
const TRK=[{n:'さとやまコース',P:[[-20,240],[-60,234],[-88,204],[-97,172],[-126,148]]},{n:'さくらコース',P:[[258,-92],[289,-62],[299,-10],[294,44],[264,92],[236,140]]},{n:'大てんぐコース',sp:1}],tmask=new Float32Array(W*W);
const flags=t=>{const n=t.L.length;t.g=[];for(let i=30;i<n-16;i+=27)t.g.push(i);t.g.push(n-10)};
function carve(){const cr=(P,i,f)=>{const g=k=>P[clamp(k,0,P.length-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
 const bd=new Float32Array(W*W).fill(99),bh=new Float32Array(W*W);
 for(const t of TRK){let L=[];if(t.sp){const HR=[[162,15],[117,42],[80,76],[40,124],[14,166]];let h=158,a=0;const w=[];while(h>15){let i=0;while(i<3&&h<HR[i+1][0])i++;const R=mix(HR[i][1],HR[i+1][1],clamp((HR[i][0]-h)/(HR[i][0]-HR[i+1][0]),0,1));w.push([R,a,h]);h-=.24;a-=1/R}const e=1.34-w[w.length-1][1];L=w.map(([R,a,h])=>[-34+cos(a+e)*R,-208+sin(a+e)*R,h])}
  else{const Q=[];for(let i=0;i<t.P.length-1;i++)for(let f=0;f<1;f+=.004)Q.push(cr(t.P,i,f));let l=0;L.push([...Q[0]]);for(let i=1;i<Q.length;i++){l+=hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);if(l>=1){l=0;L.push([...Q[i]])}}const a=H(...L[0]),z=L[L.length-1],b=H(z[0],z[1]);L.forEach((q,i)=>q[2]=mix(a,b,i/(L.length-1)))}
  const n=L.length,z=L[n-1],he=H(z[0],z[1]);t.L=L.map((q,i)=>{const e=ss(4,34,i)*ss(n-6,n-46,i);let h=q[2]+(t.sp?1.15:.95)*sin(i/(t.sp?6.4:5.6))*e;if(t.sp)h=mix(h,he,ss(n-46,n-4,i));return[q[0],q[1],h]});
  flags(t);
  for(const q of t.L)for(let j=Math.ceil(q[1]-15);j<=q[1]+15;j++)for(let i=Math.ceil(q[0]-15);i<=q[0]+15;i++){const d=hypot(i-q[0],j-q[1]),k=(j+HALF)*W+i+HALF;if(d<bd[k]){bd[k]=d;bh[k]=q[2]}}}
 for(let k=0;k<W*W;k++)if(bd[k]<15){const d=bd[k];hgt[k]=mix(hgt[k],bh[k]+min(1.25,.042*d*d),1-ss(6.5,15,d));tmask[k]=1-ss(3.9,5.6,d)}}
const onTrk=(x,z)=>{const i=floor(x+HALF),j=floor(z+HALF);for(const[a,b]of[[0,0],[7,0],[-7,0],[0,7],[0,-7]])if(tmask[clamp(j+b,0,N)*W+clamp(i+a,0,N)]>.02)return true;return false};
const segd=(x,z,P)=>{let m=1e9;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],ux=c-a,uz=d-b,t=clamp(((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz),0,1);m=min(m,hypot(x-a-ux*t,z-b-uz*t))}return m};
let MA=null;const LK=[[-30,545,30],[455,-330,36]];
function raw(x,z){
 const wx=(fbm(x*.012+3,z*.012,3)-.5)*46,wz=(fbm(x*.012+40,z*.012+9,3)-.5)*46,X=x+wx,Z=z+wz,r=hypot(X,Z);
 const m=max(ss(690,590,r),ss(104,74,hypot(abs(X)-650,abs(Z)-650))),roll=fbm(x*.0085,z*.0085+5,4);
 let h=-11+m*(17+26*ss(.28,.78,roll)+2.2*(fbm(x*.05,z*.05,2)-.5));
 h=mix(h,-6,ss(70,34,hypot(X-96,Z-34)));
 const rough=(fbm(x*.045,z*.045,3)-.5);
 for(const q of LK)h=mix(h,-6,ss(q[2]*2,q[2],hypot(X-q[0],Z-q[1])));
 for(const q of MA){const dx=x+wx*.3-q[0],dz=z+wz*.3-q[1],d=hypot(dx,dz);if(d>q[2]*1.6+q[4]+q[6]+12)continue;
  const a=atan2(dz,dx),big=q[2]>30&&q[3]>70||q[2]>100,jag=1+(big?.62:.3)*(vn(cos(a)*2.3+q[0],sin(a)*2.3+q[1])-.5)+(big?.34:.1)*(vn(cos(a)*6.1+q[1],sin(a)*6.1+q[0])-.5)+.07*rough;
  let w=q[4];if(q[5]!==null)w+=q[6]*ss(.62,.96,cos(a-q[5]));
  const D=d/jag+rough*3,t=ss(q[2]+w,q[2],D),top=q[3]+rough*min(5,q[2]*.12)+(big?(vn(x*.024+q[0],z*.024)-.5)*26*ss(6,30,d)-d*.05:0);if(top>h)h=mix(h,top,t)}
 return h}
const at=(i,j)=>hgt[j*W+i];
function H(x,z){if(room)return roomTop(x,z,hero.p[1]+.6);x=clamp(x+HALF,0,N-.001);z=clamp(z+HALF,0,N-.001);const i=x|0,j=z|0,u=x-i,v=z-j,k=j*W+i;return mix(mix(hgt[k],hgt[k+1],u),mix(hgt[k+W],hgt[k+W+1],u),v)}
const grad=(x,z)=>room?[0,0]:[(H(x+.8,z)-H(x-.8,z))/1.6,(H(x,z+.8)-H(x,z-.8))/1.6];
const ny=g=>1/sqrt(1+g[0]*g[0]+g[1]*g[1]);

/* ───────── GL 部品 ───────── */
const GLSL=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform mat4 uVP,uSVP;uniform vec3 uCam,uSun,uSunC,uAmb,uTop,uHor,uHero;uniform float uT,uNight,uRoom,uWet,uRb;
uniform sampler2D uNoise,uHT,uNT,uMT;uniform sampler2DShadow uShad;
vec4 nz(vec2 p){return textureLod(uNoise,p,0.);}
float hAt(vec2 p){p=clamp(p+768.,vec2(0.),vec2(1535.99));ivec2 i=ivec2(p);vec2 f=fract(p);
 return mix(mix(texelFetch(uHT,i,0).r,texelFetch(uHT,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uHT,i+ivec2(0,1),0).r,texelFetch(uHT,i+ivec2(1,1),0).r,f.x),f.y);}
vec2 tuv(vec2 p){return(p+768.5)/1537.;}
vec3 nAt(vec2 p){vec2 n=textureLod(uNT,tuv(p),0.).rg*2.-1.;return normalize(vec3(n.x,sqrt(max(.004,1.-dot(n,n))),n.y));}
float isl(vec2 p){return smoothstep(500.,535.,min(abs(p.x),abs(p.y)));}
vec4 bio(vec2 p){float w=(nz(p*.0042).r-.5)*110.;vec4 b=vec4(smoothstep(395.,465.,-p.y+w),smoothstep(395.,465.,p.x+w),smoothstep(405.,475.,p.y+w),smoothstep(395.,465.,-p.x+w));b.yzw*=1.-b.x;b.zw*=1.-b.y;b.w*=1.-b.z;return b*(1.-isl(p));}
vec3 ground(vec2 p){float a=nz(p*.0031).r,b=nz(p*.017+.3).g,c=nz(p*.0052+.6).b;
 vec3 g=mix(vec3(.30,.56,.23),vec3(.55,.72,.27),smoothstep(.32,.68,a));g=mix(g,vec3(.72,.74,.33),smoothstep(.58,.78,c)*.55);vec4 o=bio(p);g=mix(g,mix(vec3(.66,.52,.24),vec3(.80,.50,.22),smoothstep(.35,.65,a)),o.y*.85);g=mix(g,mix(vec3(.90,.80,.56),vec3(.84,.70,.46),smoothstep(.35,.7,c)),o.z);g=mix(g,mix(vec3(.74,.68,.34),vec3(.86,.76,.44),a),o.w*.9);g=mix(g,vec3(.80,.85,.92),o.x);float il=isl(p);if(il>0.){vec3 q=p.x>0.?(p.y<0.?mix(vec3(.19,.165,.17),vec3(.36,.25,.21),smoothstep(.35,.7,a)):mix(vec3(.47,.70,.33),vec3(.93,.64,.72),smoothstep(.42,.60,c))):(p.y<0.?mix(vec3(.20,.42,.22),vec3(.36,.55,.24),smoothstep(.3,.7,a)):mix(vec3(.22,.31,.50),vec3(.38,.33,.60),smoothstep(.35,.65,c)));g=mix(g,q,il);}return g*(mix(.88,.95,o.x)+mix(.24,.08,o.x)*b);}
vec3 skyc(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(smoothstep(0.,.75,y),.62));float s=max(dot(d,uSun),0.);return c+uSunC*(pow(s,6.)*.12+pow(s,60.)*.22)*(1.-uNight*.7);}
vec3 fog(vec3 c,vec3 p){vec3 v=p-uCam;float d=length(v);v/=d;v.y=max(v.y,.03);float f=1.-exp(-pow(d*.00175,1.35)*(1.25-clamp(p.y*.004,0.,.6)));return mix(c,skyc(normalize(v)),f*.94);}
float cloudSh(vec2 p){if(uRoom>.5)return 1.;return mix(.55,1.,smoothstep(.40,.56,textureLod(uNoise,p*.0016+uT*.0022,1.).a));}
float shad(vec3 p,vec3 n){float c=cloudSh(p.xz);vec4 q=uSVP*vec4(p+n*.14+uSun*.05,1.);vec3 s=q.xyz*.5+.5;float e=max(abs(q.x),abs(q.y));if(e>=1.||s.z>1.)return c;
 vec2 o=vec2(.7/1536.);float k=(texture(uShad,vec3(s.xy+o,s.z))+texture(uShad,vec3(s.xy-o,s.z))+texture(uShad,vec3(s.xy+vec2(o.x,-o.y),s.z))+texture(uShad,vec3(s.xy+vec2(-o.x,o.y),s.z)))*.25;
 return c*mix(k,1.,smoothstep(.8,1.,e));}
vec3 lit(vec3 a,vec3 n,vec3 p,float w){float k=smoothstep(-w,.34,dot(n,uSun))*shad(p,n);return a*(uAmb*(.82+.24*n.y)+uSunC*k);}
`;
const fail=(o,i)=>{throw new Error(i+'\n'+o)};
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,GLSL+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))fail(s,gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 ['a0','a1','a2','a3','a4','a5'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))fail('',gl.getProgramInfoLog(p));
 const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}}
const buf=(d,t=gl.ARRAY_BUFFER,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b};
function vao(list,idx){const v=gl.createVertexArray();gl.bindVertexArray(v);for(const[b,sz,attrs,div]of list){gl.bindBuffer(gl.ARRAY_BUFFER,b);let o=0;for(const[l,n]of attrs){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,sz*4,o*4);if(div)gl.vertexAttribDivisor(l,1);o+=n}}if(idx)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bindVertexArray(null);return v}
function tex(w,h,int,fmt,type,data,lin,rep,mip){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 if(data instanceof HTMLCanvasElement)gl.texImage2D(gl.TEXTURE_2D,0,int,fmt,type,data);else gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,type,data);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,lin?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:lin?gl.LINEAR:gl.NEAREST);
 for(const a of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t}

/* ───────── 立体をつくる ───────── 頂点: 位置3 法線3 色3 骨1 材質1 */
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
function Mesh(q=1){const v=[],ix=[];
 const o={v,ix,grid(nu,nv,f,c,b=0,m=0){c=typeof c=='string'?hex(c):c;const s=v.length/11,e=1e-3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,w=j/nv,p=f(u,w),a=f(u+e,w),a2=f(u-e,w),q=f(u,w+e),q2=f(u,w-e);let n=cross([a[0]-a2[0],a[1]-a2[1],a[2]-a2[2]],[q[0]-q2[0],q[1]-q2[1],q[2]-q2[2]]);
   n=hypot(...n)<1e-12?(p.n||[0,1,0]):norm(n);v.push(...p.slice(0,3),...n,...c,b,m)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=s+j*(nu+1)+i,d=a+nu+1;ix.push(a,a+1,d,a+1,d+1,d)}return o},
 ell(x,y,z,a,b,c,col,bone=0,mat=0,rz=0,rx=0,cut=1){const R=mul(RZ(rz),RX(rx));return o.grid(18*q|0,12*q|0,(u,w)=>{const t=u*2*PI,p=w*PI*cut,q=[a*sin(p)*cos(t),b*cos(p),c*sin(p)*sin(t)],f=q=>[R[0]*q[0]+R[4]*q[1]+R[8]*q[2],R[1]*q[0]+R[5]*q[1]+R[9]*q[2],R[2]*q[0]+R[6]*q[1]+R[10]*q[2]],g=f(q),r=[x+g[0],y+g[1],z+g[2]];r.n=norm(f([0,cos(p),0]));return r},col,bone,mat)},
 tube(P,rad,col,bone=0,mat=0,sq=1,seg=8){const n=P.length-1,at=t=>{t=clamp(t,0,1)*n;const i=min(n-1,floor(t)),f=t-i;return P[i].map((a,k)=>mix(a,P[i+1][k],f))};
  return o.grid(seg*q|0,n*(n>1?3:1),(u,w)=>{const c=at(w),d=norm((a=>a[0].map((x,i)=>a[1][i]-x))([at(w-.02),at(w+.02)])),s=norm(cross(d,abs(d[2])>.9?[0,1,0]:[0,0,1])),t=cross(d,s),r=typeof rad=='function'?rad(w):rad,a=-u*2*PI;return c.map((x,i)=>x+r*(s[i]*cos(a)+t[i]*sin(a)*sq))},col,bone,mat)},
 box(x,y,z,a,b,c,col,bone=0,mat=0,ry=0){col=typeof col=='string'?hex(col):col;const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],C=cos(ry),Q=sin(ry);for(const n of F){const s=v.length/11,t=abs(n[1])?[1,0,0]:[0,1,0],q=cross(n,t);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,1,2].map(k=>(n[k]+t[k]*i+q[k]*j)*[a,b,c][k]);v.push(x+p[0]*C+p[2]*Q,y+p[1],z-p[0]*Q+p[2]*C,n[0]*C+n[2]*Q,n[1],-n[0]*Q+n[2]*C,...col,bone,mat)}ix.push(s,s+1,s+2,s,s+2,s+3)}return o},
 done(){const b=buf(new Float32Array(v)),i=buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);return{vao:vao([[b,11,[[0,3],[1,3],[2,3],[3,2]]]],i),n:ix.length,b,i}}};return o}

function buildHero(C,D){const m=Mesh(1.8),SK=C.sk||'#f4bd88',BL=C.a,DB=C.b,KI=D.c,GO=C.g||'#f0b63a',NV=D.h||'#232f4c',PU=C.f2||'#6a28a8',BK=C.f3||'#23242e',OB=D.o||'#b9683c',CO=C.co||'#9db2d6';
 const sg=(x,p)=>Math.sign(x)*abs(x)**p,HC=[0,1.04,0],HR=[.465,.405,.41];
 /* 頭のまわりの点: 少し四角い、まんじゅう形 */
 const skin=(d,k=1)=>{const n=(abs(d[0]/HR[0])**2.5+abs(d[1]/HR[1])**2.5+abs(d[2]/HR[2])**2.5)**-.4*k;return d.map((x,i)=>HC[i]+x*n)};
 /* なめらかな筒: [高さ,半径] を曲線でつなぐ */
 const curve=(P,t)=>{t=clamp(t,0,1)*(P.length-1);const i=min(P.length-2,floor(t)),f=t-i,g=k=>P[clamp(k,0,P.length-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b.map((y,k)=>.5*(2*y+(c[k]-a[k])*f+(2*a[k]-5*y+4*c[k]-d[k])*f*f+(3*y-a[k]-3*c[k]+d[k])*f*f*f))};
 const smooth=(P,R,col,bone,mat,n=26,k=30)=>{const f=w=>curve(P,w),C=[];m.grid(k,n,(u,w)=>{const c=f(w),a=f(w-.02),b=f(w+.02),d=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),e=norm(cross(d,[0,0,1])),t=cross(d,e),r=max(0,curve(R,w)[0]),q=-u*2*PI;return c.map((x,i)=>x+r*(e[i]*cos(q)+t[i]*sin(q)))},col,bone,mat)};
 /* 体 */const BR=[[.84,.10],[.82,.17],[.77,.255],[.68,.305],[.56,.33],[.44,.345],[.32,.365],[.22,.385],[.19,.36],[.2,.2]];
 m.grid(56,44,(u,w)=>{const[y,R]=curve(BR,w),a=u*2*PI;return[cos(a)*R,y,sin(a)*R*.88]},KI,0,1);
 m.grid(56,10,(u,w)=>{const a=u*2*PI,t=w*PI,R=.338+.022*sin(t)**.6;return[cos(a)*R,.485-.05*cos(t)*-1-.0,sin(a)*R*.89].map((x,i)=>i===1?.485+.055*cos(t):x)},OB,0,7);
 m.ell(0,.485,.335,.07,.06,.05,OB,0,7);for(const s of[-1,1]){m.ell(.12*s,.50,.335,.095,.062,.04,OB,0,7,.25*s);m.ell(.07*s,.36,.345,.04,.115,.022,OB,0,7,.2*s)}
 for(const s of[-1,1]){const L=s<0?4:5,A=s<0?2:3;
  smooth([[.16*s,.36,0],[.165*s,.24,0],[.165*s,.13,-.005],[.165*s,.08,-.01]],[[.13],[.135],[.128],[.11]],NV,L,7,14);
  m.ell(.165*s,.062,-.05,.105,.068,.155,'#efe6d6',L,7);
  smooth([[.17*s,.775,0],[.27*s,.745,0],[.365*s,.65,-.005],[.435*s,.53,-.012],[.475*s,.43,-.02],[.478*s,.425,-.02]],[[.06],[.105],[.125],[.14],[.148],[.07]],KI,A,1,30);
  m.ell(.487*s,.395,-.022,.088,.092,.088,SK,A,7);
  /* 吹返し: 紺・紫・黒の帯と白い縫い目 */
  const FP=(u,v)=>[(.44+.25*u+.15*v)*s,1.275+.16*u-.29*v,-.13-.15*u+.05*u*u-.06*sin(PI*u)*(1-.3*v)+.02*v];
  for(const[a,b,c]of[[0,.44,C.f1||'#2a62a8'],[.44,.73,PU],[.73,1,BK]])m.grid(10,4,(u,w)=>FP(u,mix(a,b,w)),c,1,7.5);
  for(const v of[.05,.44,.73,.95])for(let i=0;i<9;i++){const q=FP(.06+i*.11,v);m.box(q[0],q[1],q[2],.0085,.0032,.0085,'#eef0f6',1,7,0)}
  for(let i=0;i<8;i++){const q=FP(.96,.1+i*.115);m.box(q[0],q[1],q[2],.0032,.0085,.0085,'#eef0f6',1,7,0)}
  /* あごひもの結び目 */m.ell(.05*s,.655,-.325,.045,.026,.016,CO,1,7,.35*s);m.tube([[.015*s,.65,-.325],[.05*s,.60,-.335],[.075*s,.545,-.345]],.012,CO,1,7)}
 /* 頭 */m.grid(56,36,(u,w)=>{const a=u*2*PI,t=w*PI,d=[sin(t)*cos(a),cos(t),sin(t)*sin(a)],P=skin(d);P.n=[0,cos(t),0];return P},SK,1,6);
 {const N=30,P=[];for(let i=0;i<=N;i++){const f=i/N*PI;P.push(skin([cos(f)*.46,.16-.53*sin(f),-.10-.13*sin(f)],1.008))}m.tube(P,.0125,CO,1,7,1,5);m.ell(0,.652,-.33,.024,.024,.02,CO,1,7)}
 /* かぶと: 縦のすじ */m.grid(160,24,(u,w)=>{const a=u*2*PI,t=w*PI*.5,k=1+.042*(1-abs(cos(a*8))**5)*sin(t);const q=[cos(a)*.50*sin(t)*k,1.215+.42*cos(t),.015+sin(a)*.48*sin(t)*k];q.n=[0,1,0];return q},BL,1,7);
 m.grid(64,5,(u,w)=>{const a=u*2*PI,f=max(0,-sin(a))**1.3,q=.99+w*(.035+.17*f);return[cos(a)*.505*(.99+w*(.035+.05*f)),1.245-w*.02-w*w*.045*f+.012*sin(w*PI),.015+sin(a)*.485*q]},BL,1,7.5);
 m.ell(0,1.635,.015,.05,.03,.05,GO,1,3);
 for(let k=0;k<4;k++)m.grid(48,4,(u,w)=>{const a=mix(-.02,PI+.02,u),r=.485+k*.036+w*.05;return[cos(a)*r,1.235-k*.082-w*.10,.015+sin(a)*r*.98]},k&1?C.b2||'#20304f':DB,1,7.5);
 /* 前立て */if(C.hd===1){/* 三日月 */m.tube(Array.from({length:25},(_,i)=>{const a=mix(-.62,PI+.62,i/24);return[cos(a)*.37,1.66-sin(a)*.37,-.505-.06*(1-sin(a))]}),w=>.10*sin(w*PI)**.8+.004,GO,1,3,.28,12);m.ell(0,1.30,-.50,.05,.05,.03,GO,1,3)}
 else if(C.hd===2){/* うさぎの耳 */for(const s of[-1,1]){m.tube([[.17*s,1.50,.02],[.20*s,1.72,.0],[.235*s,1.98,.02],[.25*s,2.16,.06]],w=>.115*sin((w*.9+.16)*PI)**.6,'#fdfdfd',1,7,.55,16);m.tube([[.175*s,1.56,-.045],[.20*s,1.74,-.065],[.232*s,1.95,-.045],[.243*s,2.06,-.01]],w=>.066*sin((w*.9+.08)*PI)**.7,'#ff9fb4',1,7,.4,14)}m.ell(0,1.42,-.44,.07,.055,.04,'#ff8aa4',1,7)}
 else if(C.hd===3){/* 鬼のつの */for(const s of[-1,1]){const P=[[.20*s,1.46,-.28],[.27*s,1.66,-.36],[.31*s,1.86,-.36],[.28*s,2.06,-.27]];m.tube(P,w=>.115*(1-w)**.8+.008,'#f5e6c4',1,7,1,16);m.ell(.20*s,1.47,-.28,.135,.07,.12,GO,1,3)}m.ell(0,1.38,-.47,.12,.12,.04,'#c8322c',1,7);m.ell(0,1.38,-.50,.06,.06,.03,GO,1,3)}
 else if(C.hd===4){/* 龍のつの */for(const s of[-1,1]){m.tube([[.18*s,1.50,-.22],[.30*s,1.74,-.16],[.50*s,1.98,-.02],[.60*s,2.12,.10]],w=>.07*(1-w)+.012,GO,1,3,1,12);m.tube([[.30*s,1.74,-.16],[.27*s,1.94,-.02]],w=>.045*(1-w)+.01,GO,1,3);m.tube([[.42*s,1.89,-.08],[.58*s,1.90,-.16]],w=>.038*(1-w)+.01,GO,1,3)}m.ell(0,1.40,-.45,.085,.085,.05,'#5ae0d0',1,4);for(let i=0;i<5;i++)m.ell(0,1.60-.02*i*i,.06+i*.11,.06,.12-.008*i,.07,'#8fe3dc',1,7)}
 else{const cy=1.475,K=t=>{const s=Math.sign(t)||1,q=abs(t);if(q<.42){const h=q/.42*PI/2;return[.205*sin(h)*s,cy-.205*cos(h)]}const u=(q-.42)/.58;return[(.205+.10*u**2.4)*s,cy+.42*u]};
  m.grid(16,90,(u,w)=>{const t=w*2-1,c=K(t),a=K(t-.01),b=K(t+.01),d=norm([b[0]-a[0],b[1]-a[1],0]),n=[d[1],-d[0]],e=-u*2*PI,h=max(0,(abs(t)-.42)/.58),H0=.058+.045*h**3,x=sg(cos(e),.35)*H0,z=sg(sin(e),.35)*.017*(1-max(0,abs(t)-.95)*20),o=ss(-.9,.9,cos(e)),ex=h**5*o;
   return[c[0]+n[0]*x+Math.sign(t)*ex*.10,c[1]+n[1]*x+ex*.10,-.515-(c[1]-1.27)*.10+z]},GO,1,3);
  m.grid(40,6,(u,w)=>{const a=u*2*PI,t=w*PI,k=sg(sin(t),.5)*.066;const q=[cos(a)*k,1.395+sin(a)*k,-.525-.022*cos(t)];q.n=[0,0,-cos(t)];return q},GO,1,3)}
 m.tube([[-.34,.52,-.2],[-.40,.41,.2],[-.43,.32,.48]],.03,'#3a2230',0,7);m.ell(-.325,.545,-.255,.06,.06,.018,GO,0,3);m.tube([[-.32,.55,-.27],[-.295,.60,-.41]],.025,'#efe6d6',0,7);
 /* ふろしき */m.grid(20,8,(u,w)=>{const x=u*2-1,z=w*2-1;return[x*1.6*(1-.1*z*z),2.62+.42*(1-x*x)-.30*z-.16*z*z+.03*sin(x*9),z*.82*(1-.16*x*x)]},'#ffffff',6,2);
 for(const s of[-1,1])for(const z of[-1,1])m.tube([[.60*s,.90,-.0],[1.42*s,2.60-.17*z,.55*z]],.014,'#f4ead6',6);
 /* 体の横はばを ほそく */{const v=m.v;for(let i=0;i<v.length;i+=11){const b=v[i+9],s=Math.sign(v[i]);if(b===0){v[i]*=.83;v[i+2]*=.93;v[i+3]/=.83}else if(b===4||b===5){v[i]*=.84;v[i+3]/=.84}else if(b===2||b===3){v[i]=s*(.25+(abs(v[i])-.3)*.9)}const l=hypot(v[i+3],v[i+4],v[i+5])||1;v[i+3]/=l;v[i+4]/=l;v[i+5]/=l}}
 return m.done()}
const SWL=[1.0,1.15,1.3,1.35,1.42,1.6,1.75];
function buildSword(lv){const m=Mesh(1.5),c=['#e6ebf2','#8fd0ff','#ffd766','#9ff0c0','#fff07a','#8fe9ff','#ffb8ea'][lv],L=SWL[lv],P=t=>[0,.10*t*t*L,-.10-t*L];
 m.grid(8,20,(u,w)=>{const a=-u*2*PI,q=P(w),h=(lv>2?.055:.042)*(1-max(0,w-.82)*5.4);return[cos(a)*.012,q[1]+sin(a)*h,q[2]]},c,0,3);m.tube([[0,0,.16],[0,0,-.06]],.026,'#2b3a66',0,7);m.ell(0,0,-.08,.075,.075,.018,'#f0b63a',0,3);return m.done()}
function buildOni(c){const m=Mesh(c.f?1.2:1.4),HN='#ffe9b0',CL='#8a5a36',YE='#f6c63c',BK='#2a2226',B=c.boss;
 m.ell(0,.50,0,.36,.34,.31,c.b,0,7);m.ell(0,.50,-.10,.27,.25,.24,c.v,0,7);
 m.grid(40,6,(u,w)=>{const a=u*2*PI,R=.352+.045*w;return[cos(a)*R,.42-w*.20-.03*sin(a*7)*w,sin(a)*R*.88]},YE,0,7.5);for(let i=0;i<9;i++){const a=i/9*2*PI;m.ell(cos(a)*.375,.31,sin(a)*.33,.030,.075,.030,BK,0,7)}
 for(const s of[-1,1]){const L=s<0?4:5,A=s<0?2:3;m.ell(.17*s,.15,-.01,.125,.17,.14,c.b,L,7);m.ell(.17*s,.055,-.05,.12,.065,.16,c.b,L,7);m.ell(.40*s,.60,0,.115,.22,.125,c.b,A,7,.30*s);m.ell(.465*s,.40,-.01,.10,.10,.10,c.b,A,7);
  m.tube([[.20*s,1.34,-.10],[.25*s,1.48,-.12],[.27*s,B?1.78:1.62,-.14]],w=>.085*(1-w)+.008,HN,1,7,1,14);m.ell(.45*s,1.05,0,.06,.09,.05,c.b,1,7)}
 m.grid(44,30,(u,w)=>{const a=u*2*PI,t=w*PI;const q=[.44*sin(t)*cos(a),1.03+.37*cos(t),.39*sin(t)*sin(a)];q.n=[0,cos(t),0];return q},c.b,1,6);
 for(let i=0;i<26;i++){const a=i*2.4,q=sqrt(i/26)*1.25;m.ell(cos(a)*sin(q)*.36,1.05+cos(q)*.36,.05+sin(a)*sin(q)*.34,.12,.095,.12,c.h,1,7)}
 if(B){for(let i=0;i<11;i++){const a=PI*(i/10);m.ell(cos(a)*.36,.80-.08*sin(a),-.10-.25*sin(a),.10,.13,.09,'#f3efe6',1,7)}m.grid(30,4,(u,w)=>{const a=u*2*PI;return[cos(a)*(.37),.72+.1*w,sin(a)*.33]},'#4a2f7a',0,7)}
 if(c.f){/* 里の鬼: はちまきと はっぴ */m.grid(36,2,(u,w)=>{const a=u*2*PI;return[cos(a)*.445,1.235+.075*(w-.5)*2-.02*sin(a),sin(a)*.40]},'#ffffff',1,7.5);for(const s of[-1,1])m.ell(.10*s,1.25,.42,.09,.05,.03,'#ffffff',1,7,.5*s);m.grid(40,8,(u,w)=>{const a=mix(-1.25,PI+1.25,u),R=mix(.24,.385,w**.6);return[cos(a)*R,.80-.36*w,sin(a)*R*.92]},c.f,0,7.5);return m.done()}
 /* 金棒 */m.tube([[.465,.40,.12],[.465,.42,-.18]],.035,CL,3,7);m.tube([[.465,.42,-.18],[.465,.46,-.80]],w=>.06+.055*w,c.k,3,7,1,14);m.ell(.465,.462,-.80,.115,.115,.05,c.k,3,7);for(let i=0;i<12;i++){const a=i*2.1,t=i/12;m.ell(.465+cos(a)*(.07+.05*t),.43+.03*t+sin(a)*(.07+.05*t),-.27-.48*t,.024,.024,.024,'#e8e2d2',3,3)}
 return m.done()}
function buildObake(){const m=Mesh(1.4),K='#2b2530';m.grid(40,40,(u,w)=>{const a=u*2*PI,t=w*PI,k=1+.028*cos(w*PI*18);const q=[cos(a)*.42*sin(t)**.7*k,1.0+.50*cos(t),sin(a)*.42*sin(t)**.7*k];q.n=[0,cos(t),0];return q},'#ffd9a0',1,6);
 m.tube([[0,1.42,0],[0,1.56,0]],.24,K,1,7,1,20);m.ell(0,1.56,0,.24,.03,.24,K,1,7);m.ell(0,.50,0,.22,.07,.22,K,1,7);m.tube([[0,1.55,0],[.03,1.72,0],[0,1.86,0]],.018,K,1,7);
 m.grid(12,14,(u,w)=>{const x=(u-.5)*.26*(1-.25*w*w),z=-.36-.20*sin(w*2.2);return[x,.86-w*.42+.03*cos((u-.5)*3),z-.02*cos((u-.5)*3)]},'#f0616a',0,7.5);for(const s of[-1,1])m.ell(.50*s,.95,0,.09,.07,.07,'#ffe6c0',1,7);return m.done()}
function buildCamp(){const m=Mesh(),W='#8d6239',D='#6d4a2b';for(let i=0;i<34;i++){const a=PI*.12+i/33*PI*1.76+PI/2,R=11.2+.3*sin(i*3),h=2.1+.5*abs(sin(i*7.7));if(i%11===5)continue;const x=cos(a)*R,z=sin(a)*R;m.tube([[x,-.8,z],[x*.99,h,z*.99]],.17,i%2?W:D,0,0,1,7);m.tube([[x*.99,h,z*.99],[x*.985,h+.38,z*.985]],w=>.17*(1-w)+.01,W,0,0,1,7)}
 for(let i=0;i<9;i++){const a=i*.7;m.tube([[cos(a)*.75,.05,sin(a)*.75],[cos(a+2.8)*.12,.62,sin(a+2.8)*.12]],.10,D,0,0,1,7)}for(let i=0;i<11;i++){const a=i/11*2*PI;m.ell(cos(a)*1.0,.05,sin(a)*1.0,.22,.17,.2,'#8d8a8c')}
 for(const[x,z]of[[-6.2,6.4],[6.2,6.4],[-7.4,-5],[7.4,-5]]){m.tube([[x,-.5,z],[x,4.6,z]],.07,'#e8dcc4');m.tube([[x,4.4,z],[x+.95,4.4,z]],.04,'#e8dcc4');m.grid(4,12,(u,w)=>[x+.08+u*.85,4.35-w*2.6,z+.10*sin(w*7+u*2)*w],'#c8322c',0,4.5);m.grid(20,3,(u,w)=>{const a=u*2*PI,q=[x+.5+cos(a)*.27*w,3.4+sin(a)*.27*w,z+.10*sin((4.35-3.4-sin(a)*.27*w)/2.6*7+(.42+cos(a)*.27*w)/.85*2)*((.95-sin(a)*.27*w)/2.6)];return q.map((v,i)=>i===2?v-.02:v)},'#f6efe0',0,4.5);m.grid(20,3,(u,w)=>{const a=u*2*PI;return[x+.5+cos(a)*.27*w,3.4+sin(a)*.27*w,z+.10*sin((4.35-3.4-sin(a)*.27*w)/2.6*7+(.42+cos(a)*.27*w)/.85*2)*((.95-sin(a)*.27*w)/2.6)+.02]},'#f6efe0',0,4.5)}return m.done()}
function buildChest(){const m=Mesh(),W='#a5632f',G='#f0b63a';m.box(0,.32,0,.62,.32,.42,W);for(const x of[-.5,0,.5])m.box(x,.32,0,.07,.335,.435,G);m.box(0,.62,0,.64,.035,.44,G);m.grid(12,1,(u,w)=>[mix(-.62,.62,w),.655+.30*sin(u*PI),-.42*cos(u*PI)],W,1,7.5);for(const x of[-.5,0,.5])m.grid(12,1,(u,w)=>[x+mix(-.075,.075,w),.66+.32*sin(u*PI),-.44*cos(u*PI)],G,1,7.5);for(const x of[-.62,.62])m.grid(12,1,(u,w)=>[x,.655+.30*sin(u*PI)*w,-.42*cos(u*PI)],W,1,7.5);m.box(0,.60,-.45,.11,.13,.03,G,1);return m.done()}
function buildOnigiri(){const m=Mesh(1.3);m.grid(30,14,(u,w)=>{const a=u*2*PI,t=w*PI,R=.30*(1+.16*cos(3*(a-PI/2)));const q=[cos(a)*R*sin(t)**.6,.34+sin(a)*R*sin(t)**.6,.13*cos(t)];q.n=[0,0,cos(t)];return q},'#ffffff',0,7);m.box(0,.17,0,.12,.13,.14,'#26332c');return m.done()}
function buildHoko(){const m=Mesh(1.2),S1='#a7aba8',S2='#868d8c',R='#3f4f63';m.box(0,-.2,0,3.0,.45,3.0,S2);m.box(0,.1,3.1,1.5,.18,.5,S2);
 m.box(-1.55,1.75,.1,.55,1.6,2.0,S1);m.box(1.55,1.75,.1,.55,1.6,2.0,S1);m.box(0,1.75,-1.5,1.4,1.6,.5,S1);m.box(0,3.05,.1,2.1,.35,2.0,S1);
 for(const s of[-1,1])m.grid(3,12,(u,w)=>{const t=w;return[s*(.02+t*3.1),4.75-1.35*t**.7+.16*t*t,mix(-2.6,2.7,s>0?u:1-u)]},R,0,4.5);m.tube([[0,4.78,-2.7],[0,4.78,2.8]],.17,'#2f3d4e');m.grid(12,3,(u,w)=>[mix(-2.6,2.6,u),mix(3.35,4.72-1.35*(abs(u*2-1)*.84)**.7,w),1.95],S1);
 m.grid(1,1,(u,w)=>[mix(-1.0,1.0,u),mix(.2,2.75,w),1.6],'#48d6f0',0,4);m.tube([[-1.9,2.8,2.15],[0,2.6,2.3],[1.9,2.8,2.15]],.10,'#e8dcb8');for(const x of[-1,0,1])m.box(x,2.38,2.28,.11,.20,.02,'#ffffff');
 for(const s of[-1,1]){m.tube([[s*2.7,-.2,3.6],[s*2.7,1.1,3.6]],.16,S2);m.box(s*2.7,1.35,3.6,.3,.25,.3,'#ffd98a',0,4);m.grid(4,1,(u,w)=>{const a=(u-.125)*2*PI,q=(1-w)*.6+.02;return[s*2.7+cos(a)*q,1.6+w*.4,3.6-sin(a)*q]},S2)}return m.done()}
function buildDragon(w){const m=Mesh(1.5),A=w?'#f4f7fb':'#3a3560',B=w?'#bfe6ea':'#6f67a8',M=w?'#9adfe0':'#8f4fd0',G='#f0b63a',K='#1a1622';
 m.ell(0,0,.1,1.05,.92,1.15,A,0,7);m.ell(0,-.18,-.95,.78,.55,.85,A,0,7);m.ell(0,-.52,-.75,.66,.28,.85,B,1,7);m.ell(0,-.30,-1.68,.42,.30,.2,B,0,7);
 for(const s of[-1,1]){m.ell(.20*s,-.18,-1.80,.09,.07,.06,K,0,7);m.ell(.52*s,.34,-.92,.27,.27,.18,w?'#ffffff':'#ffe14a',0,4);m.ell(.49*s,.34,-1.05,.12,.16,.09,K,0,7);m.ell(.46*s,.40,-1.13,.035,.04,.02,'#ffffff',0,4);
  m.tube([[.30*s,.66,-1.02],[.55*s,.68-(w?-.06:.0),-1.0],[.88*s,.62+(w?-.12:.22),-.82]],.10,w?'#7fb9c0':K,0,7);
  m.tube([[.42*s,.75,.1],[.62*s,1.35,.35],[.95*s,1.85,.55]],w=>.13*(1-w)+.02,G,0,3);m.tube([[.62*s,1.35,.35],[.55*s,1.75,.75]],w=>.08*(1-w)+.015,G,0,3);
  m.tube([[.50*s,-.28,-1.55],[1.15*s,-.10,-1.5],[1.65*s,.35,-1.1],[2.05*s,.30,-.5]],w=>.055*(1-w)+.012,G,0,3);m.ell(.95*s,.12,.35,.12,.30,.38,A,0,7,-.5*s);
  for(const z of[-1.5,-1.15])m.tube([[.42*s,-.42,z],[.42*s,-.72,z-.03]],w=>.09*(1-w)+.005,'#ffffff',0,7)}
 for(let i=0;i<20;i++){const a=i*2.4,q=.55+.8*(i%5)/5;m.ell(cos(a)*q,.25+sin(a)*q*.85,.75+.25*(i%3),.34,.34,.55,M,0,7)}return m.done()}
function buildSeg(w){const m=Mesh(1.3),A=w?'#f4f7fb':'#3a3560',B=w?'#bfe6ea':'#6f67a8',M=w?'#9adfe0':'#8f4fd0';m.ell(0,0,0,.82,.80,.95,A,0,7);m.ell(0,-.24,0,.66,.62,.90,B,0,7);m.tube([[0,.6,.35],[0,1.05,.25],[0,1.32,.55]],w=>.24*(1-w)+.02,M,0,7);for(const s of[-1,1])m.ell(.58*s,.32,0,.22,.12,.42,w?'#d9eef2':'#524a86',0,7,-.6*s);return m.done()}
function buildPortal(){const m=Mesh();m.grid(1,1,(u,w)=>[mix(-1.75,1.75,u),mix(0,3.3,w),0],'#7de8ff',0,4.5);return m.done()}
const cube=(c,b,t)=>{const m=Mesh();m.box(0,0,0,.5,.5,.5,c);if(b){m.box(0,.47,0,.503,.035,.503,b,0,4);if(t)for(const y of[-.2,.12])m.box(0,y,0,.504,.03,.51,b,0,4)}return m.done()};
function buildBall(){const m=Mesh(1.6);m.ell(0,0,0,1,1,1,'#9aa7ad');for(const[a,b]of[[0,1],[1,2],[0,2]])m.tube(Array.from({length:33},(_,i)=>{const q=[0,0,0];q[a]=cos(i/32*2*PI)*1.0;q[b]=sin(i/32*2*PI)*1.0;return q}),.07,'#f0b63a',0,3);return m.done()}
function buildDish(on){const m=Mesh();for(const[R,c]of[[1.25,on?'#7dffcf':'#ff9a3c'],[.7,on?'#7dffcf':'#ffc46a']])m.grid(40,2,(u,w)=>{const a=-u*2*PI,q=R-.16*w;const p=[cos(a)*q,.03,sin(a)*q];p.n=[0,1,0];return p},c,0,4);m.grid(40,2,(u,w)=>{const a=-u*2*PI,q=1.55*w;const p=[cos(a)*q,.015,sin(a)*q];p.n=[0,1,0];return p},'#4a5560');return m.done()}
function buildCry(c){const m=Mesh();m.tube([[0,0,0],[0,.55,0]],w=>.42-.18*w,'#6c767e',0,0,1,8);m.grid(6,1,(u,w)=>{const a=-u*2*PI,q=.42*w;return[cos(a)*q,1.95-.65*w,sin(a)*q]},c,0,4);m.grid(6,1,(u,w)=>{const a=-u*2*PI,q=.42*(1-w);return[cos(a)*q,1.3-.6*w,sin(a)*q]},c,0,4);return m.done()}
function buildTorch(big){const m=Mesh(),k=big?1.5:1;m.tube([[0,0,0],[0,.95,0]],w=>(.20-.06*w)*k,'#6c5a4a',0,0,1,8);m.tube([[0,.9,0],[0,1.2,0]],w=>(.18+.22*w)*k,'#8b8f96',0,0,1,10);m.ell(0,1.2,0,.38*k,.05,.38*k,'#2c2420');return m.done()}
function buildAltar(){const m=Mesh();m.tube([[0,0,0],[0,.35,0]],1.25,'#8d9aa3',0,0,1,16);m.ell(0,.35,0,1.25,.02,1.25,'#aab6bd');m.tube([[0,.3,0],[0,1.0,0]],w=>.42+.12*abs(w*2-1),'#8d9aa3',0,0,1,12);m.ell(0,1.0,0,.56,.05,.56,'#f0b63a',0,3);return m.done()}
function buildMaga(c){const m=Mesh(1.6),P=Array.from({length:14},(_,i)=>{const t=i/13,a=-.3+t*3.9;return[cos(a)*.24,sin(a)*.26,0]});m.tube(P,w=>w<.12?.19*sqrt(max(0,w/.12*(2-w/.12))):.19*(1-w)**.75+.012,c,0,3);m.ell(.23,-.03,0,.06,.06,.20,'#ffffff',0,4);return m.done()}
function buildFan(){const m=Mesh();m.grid(40,3,(u,w)=>{const a=u*2*PI,t=w*PI;return[cos(a)*(2.6+.35*sin(t)),.2-.3*cos(t),sin(a)*(2.6+.35*sin(t))]},'#8d9aa3',0,7.5);for(let i=0;i<6;i++){const a=i*PI/3;m.grid(4,3,(u,w)=>{const r=.3+w*2.1,t=a+(u-.5)*.7;return[cos(t)*r,.05+(u-.5)*.5,sin(t)*r]},'#5ad0e6',1,4.5)}m.ell(0,.05,0,.4,.25,.4,'#f0b63a',1,3);return m.done()}
function buildHouse(k){const m=Mesh(),W='#b98a58',D='#7a5534',R=['#b0803c','#6f7f5a','#4c5a70'][k],N=['#c8322c','#2f64b4','#39343c'][k];m.box(0,1.35,0,2.5,1.35,2.0,'#ead9b8');for(const x of[-2.5,2.5])for(const z of[-2,2])m.box(x,1.4,z,.14,1.45,.14,D);m.box(0,2.62,0,2.62,.10,2.12,D);m.box(0,.12,0,2.75,.14,2.25,W);
 for(const s of[-1,1])m.grid(6,14,(u,w)=>{const x=mix(-3.2,3.2,s>0?u:1-u);return[x,4.75-2.25*w+.35*sin(w*PI)*-.6,s*(.02+w*2.95)]},R,0,4.5);for(const s of[-1,1])m.grid(8,4,(u,w)=>[s*2.5,mix(2.6,4.7-2.1*abs(u*2-1),w),mix(-2,2,u)],'#ead9b8',0,7.5);m.tube([[-3.35,4.78,0],[3.35,4.78,0]],.22,D);
 m.box(0,1.1,2.02,1.05,1.05,.03,'#2c241e');for(const x of[-.78,-.26,.26,.78])m.grid(3,5,(u,w)=>[x-.24+u*.48,2.25-w*.75,2.16+.05*sin(w*3+x*4)],N,0,4.5);
 if(k===0){m.box(-1.6,.42,3.3,1.0,.08,.42,'#c8322c');for(const x of[-2.4,-.8])m.box(x,.2,3.3,.08,.2,.36,D);m.tube([[2.2,0,3],[2.2,2.7,3]],.06,D);for(let i=0;i<3;i++)m.ell(2.2,2.5-i*.34,3.12,.19,.17,.19,['#ffc2d2','#ffffff','#a8d08a'][i],0,7)}
 if(k===2){m.box(1.7,.45,3.2,.5,.45,.3,'#4a4a52');m.box(1.7,.95,3.2,.75,.10,.26,'#6d6f7a');m.box(-1.6,.5,3.1,.7,.5,.5,'#5a4a42');m.box(-1.6,.55,3.62,.38,.28,.03,'#ff8a3a',0,4)}return m.done()}
function buildTaiko(){const m=Mesh(),D='#8a5a32';for(const x of[-1.5,1.5])for(const z of[-1.5,1.5]){m.tube([[x,-.5,z],[x,4.6,z]],.12,D)}m.box(0,1.5,0,1.85,.1,1.85,'#c08a50');for(const s of[-1,1]){m.box(0,2.1,1.75*s,1.8,.05,.05,D);m.box(1.75*s,2.1,0,.05,.05,1.8,D)}m.grid(4,1,(u,w)=>{const a=(u-.125)*2*PI,q=(1-w)*2.9+.02;return[cos(a)*q,4.5+w*1.2,-sin(a)*q]},'#c8322c',0,4.5);
 m.grid(24,8,(u,w)=>{const a=u*2*PI;return[(w-.5)*1.3,2.45+cos(a)*(.62+.10*sin(w*PI)),sin(a)*(.62+.10*sin(w*PI))]},'#a5342c',0,7.5);for(const s of[-1,1])m.grid(24,2,(u,w)=>{const a=u*2*PI;return[.65*s,2.45+cos(a)*.62*w,sin(a)*.62*w]},'#f3e6c8',0,7.5);
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4,x=cos(a)*11,z=sin(a)*11;m.tube([[x,-.5,z],[x,3.4,z]],.08,D);for(let j=0;j<5;j++){const t=(j+.6)/5.4,px=mix(x,cos(a)*1.9,t),pz=mix(z,sin(a)*1.9,t),y=mix(3.3,4.5,t)-.8*sin(t*PI);m.ell(px,y-.28,pz,.20,.26,.20,j%2?'#ffe6b0':'#ff7a5a',0,4)}m.tube(Array.from({length:9},(_,j)=>{const t=j/8;return[mix(x,cos(a)*1.9,t),mix(3.3,4.5,t)-.8*sin(t*PI),mix(z,sin(a)*1.9,t)]}),.02,'#4a3a2a',0,0,1,4)}return m.done()}
function buildSign(c,big){const m=Mesh(),D='#7a5534';if(big){for(const s of[-1,1])m.tube([[3.1*s,-.6,0],[3.1*s,4.3,0]],.15,D);m.box(0,3.75,0,3.3,.55,.10,c);m.box(0,3.75,0,3.1,.40,.12,'#fdf6e4');for(let i=0;i<9;i++){const x=(i-4)*.62;m.grid(3,4,(u,w)=>[x-.26+u*.52*(1-w*.95)+.26*w*.95,3.2-w*.62,.02],i%2?c:'#ffffff',0,4.5)}for(let i=0;i<3;i++)m.ell(-1.3+i*1.3,3.75,.13,.24,.24,.03,c,0,0);return m.done()}
 for(const x of[-.7,.7])m.tube([[x,-.4,0],[x,1.7,0]],.07,D);m.box(0,1.3,0,1.05,.42,.06,'#e8cf9a');m.box(0,1.3,.05,.85,.05,.03,c);m.box(0,1.12,.05,.6,.05,.03,c);m.box(0,1.48,.05,.7,.05,.03,c);return m.done()}
function buildFlag(c){const m=Mesh();m.tube([[0,-.6,0],[0,2.7,0]],.055,'#fdf6e4');m.grid(6,5,(u,w)=>[.05+u*1.05,2.6-w*.75,.10*sin(u*5+w)*u],c,0,4.5);m.ell(0,2.75,0,.10,.10,.10,'#f0b63a',0,3);return m.done()}
function buildArena(){const m=Mesh(),D='#7a5534';m.tube(Array.from({length:61},(_,i)=>{const a=i/60*2*PI;return[cos(a)*16,.16,sin(a)*16]}),.27,'#d9b66a',0,0,1,10);for(let i=0;i<40;i++){const a=i/40*2*PI;m.ell(cos(a)*16,.16,sin(a)*16,.31,.30,.31,'#a8814a')}
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4,x=cos(a)*17.6,z=sin(a)*17.6;m.tube([[x,-.5,z],[x,5.2,z]],.20,['#c8322c','#2f64b4','#3d7a4a','#39343c'][i],0,0,1,12);m.ell(x,5.3,z,.34,.26,.34,'#f0b63a',0,3);for(const y of[4.3,3.6])m.ell(x*.965,y,z*.965,.30,.36,.30,'#ffe0a0',0,4)}
 for(let i=0;i<12;i++){const a=(i+.5)/12*2*PI;if(sin(a)>.86)continue;const x=cos(a)*19.4,z=sin(a)*19.4,c=['#c8322c','#2f64b4','#e0a92c','#3d9a5a'][i%4];m.tube([[x,-.5,z],[x,5.0,z]],.06,'#e8dcc4');m.tube([[x,4.8,z],[x-sin(a)*.95,4.8,z+cos(a)*.95]],.035,'#e8dcc4');m.grid(3,12,(u,w)=>[x-sin(a)*(.06+u*.86)+cos(a)*.10*sin(w*6+u*2)*w,4.75-w*3.3,z+cos(a)*(.06+u*.86)+sin(a)*.10*sin(w*6+u*2)*w],c,0,4.5)}
 for(const s of[-1,1]){m.tube([[2.6*s,-.5,18.4],[2.6*s,4.2,18.4]],.18,D);}m.box(0,4.1,18.4,3.3,.16,.18,D);m.box(0,3.45,18.4,1.7,.42,.07,'#fdf6e4');for(let i=0;i<3;i++)m.ell(-.95+i*.95,3.45,18.5,.24,.24,.03,'#c8322c');return m.done()}
function buildRing(){const m=Mesh();m.grid(40,10,(u,w)=>{const a=u*2*PI,b=-w*2*PI;return[cos(a)*(1+.07*cos(b)),sin(a)*(1+.07*cos(b)),.07*sin(b)]},'#ffd34d',0,4);return m.done()}
function buildHerb(){const m=Mesh();for(let i=0;i<9;i++){const a=i*2.4,l=.35+.2*(i%3);m.grid(3,5,(u,w)=>{const q=(u-.5)*.16*sin(w*PI*.9+.2);return[cos(a)*l*w-sin(a)*q,.65*w-.22*w*w,sin(a)*l*w+cos(a)*q]},i%2?'#7fd06a':'#b8f08a',0,4.5)}return m.done()}
const FISH=[{n:'こぶな',a:'#8a8f6a',b:'#e6dfc0',L:1,h:1.15,s:.62,cm:[12,23],p:1,q:'湖で いつでも つれる'},{n:'あゆ',a:'#7f9a62',b:'#f2e9b8',L:1.15,h:.75,s:.75,cm:[16,29],p:1,q:'湖で 明るい時に つれる'},{n:'なまず',a:'#4b4a45',b:'#cfc7b0',L:1.25,h:.95,s:1.15,cm:[38,72],p:2,q:'湖で 夜か 雨の時に つれる'},{n:'金の鯉',a:'#ffc638',b:'#fff0b0',L:1.05,h:1.1,s:1.3,cm:[55,96],p:3,mt:3,q:'湖に すむ まぼろしの 魚。虹が 出た時が ねらいめ'},
 {n:'あじ',a:'#5f8fa8',b:'#eef4f4',L:1.05,h:.95,s:.72,cm:[18,33],p:1,q:'海で いつでも つれる'},{n:'たい',a:'#e8756a',b:'#ffe0d4',L:1,h:1.45,s:1.1,cm:[36,78],p:2,q:'海で 明るい時に つれる'},{n:'たちうお',a:'#c9d6e2',b:'#ffffff',L:2.3,h:.62,s:.95,cm:[80,134],p:3,mt:3,q:'海で 夜に つれる'}];
function buildFish(f){const m=Mesh(1.3),a=f.a,L=f.L,h=f.h,t=f.mt||0;m.ell(0,0,0,.5*L,.2*h,.11,a,0,t);m.ell(.03*L,-.045*h,0,.45*L,.165*h,.113,f.b);for(const s of[-1,1]){m.ell(-.55*L,.09*h*s,0,.17,.055*h,.02,a,0,t,-.75*s);m.ell(.10*L,-.05*h,.105*s,.10,.035,.02,a,0,t,.5);m.ell(.34*L,.05*h,.072*s,.042,.042,.03,'#ffffff');m.ell(.35*L,.05*h,.092*s,.024,.026,.018,'#1a1a20')}m.ell(-.02*L,.19*h,0,.20*L,.06*h,.02,a,0,t);return m.done()}
function buildPed(){const m=Mesh(1.2);m.ell(0,-.05,0,1.25,.42,1.1,'#8b8f8a',0,8);m.ell(.1,.28,0,.70,.38,.62,'#a3a7a0',0,8);for(let i=0;i<6;i++){const a=i*1.05;m.ell(cos(a)*1.15,.05,sin(a)*1.05,.24,.18,.22,'#7f847f',0,8)}m.tube([[-.5,.5,.3],[0,.66,.42],[.5,.5,.3]],.05,'#fdf6e4');for(const x of[-.25,.25])m.box(x,.48,.45,.05,.11,.01,'#ffffff');return m.done()}
function buildRod(){const m=Mesh(),P=Array.from({length:9},(_,i)=>{const t=i/8;return[0,.16*t*t,.25-t*2.95]});m.tube(P,w=>.030*(1-.75*w),'#c9a04c');for(const t of[.25,.5,.75])m.ell(0,.16*t*t,.25-t*2.95,.034*(1-.6*t),.034*(1-.6*t),.02,'#7a5a2a');return m.done()}
function buildUki(){const m=Mesh(1.2);m.ell(0,.06,0,.13,.13,.13,'#ffffff');m.ell(0,.085,0,.134,.115,.134,'#e03a30',0,0,0,0,.5);m.tube([[0,.15,0],[0,.42,0]],.022,'#e03a30');return m.done()}
function buildPlant(k){const m=Mesh(1.1);if(k===0)for(const[x,z,s]of[[0,0,1],[.26,.10,.66],[-.18,.20,.5]]){m.tube([[x,-.05,z],[x,.30*s,z]],w=>(.085-.025*w)*s,'#f4e6cc');m.ell(x,.27*s,z,.23*s,.19*s,.23*s,'#c4552f',0,0,0,0,.52);for(let i=0;i<5;i++){const a=i*1.3;m.ell(x+cos(a)*.13*s,.27*s+.145*s,z+sin(a)*.13*s,.035*s,.02*s,.035*s,'#fff2dc')}}
 else if(k===1)for(let i=0;i<5;i++){const a=i*1.26,l=.42+.14*(i%3);m.tube(Array.from({length:12},(_,j)=>{const t=j/11,q=t<.6?0:(t-.6)/.4,c=q*5.2,R=.09*(1-.55*q),x=t<.6?.14*t:.084+R*(1-cos(c)),y=t<.6?l*t/.6:l+R*sin(c);return[cos(a)*(x+.06),y,sin(a)*(x+.06)]}),w=>.032*(1-.4*w),i%2?'#6f9a45':'#8a7a4a')}
 else if(k===2){for(let i=0;i<4;i++){const a=i*1.57+.4;m.ell(cos(a)*.17,.03,sin(a)*.17,.20,.02,.10,'#7fa84a',0,0,0,0)}for(const[x,z]of[[0,.07],[.14,-.06],[-.13,-.05]]){m.ell(x,.13,z,.10,.12,.10,'#a86a34');m.ell(x,.19,z,.11,.075,.11,'#6b4424',0,0,0,0,.5)}}
 else{for(let i=0;i<7;i++){const a=i*.9;m.ell(cos(a)*.17,.28+.07*(i%3),sin(a)*.17,.15,.07,.10,i%2?'#4f9a48':'#3d8040')}m.tube([[0,-.05,0],[0,.35,0]],.03,'#5a7a3a');for(let i=0;i<6;i++){const a=i*1.05+.3;m.tube([[cos(a)*.24,.34,sin(a)*.24],[cos(a)*.29,.22,sin(a)*.29],[cos(a)*.27,.08,sin(a)*.27]],w=>.042*(1-.85*w),'#e2281f')}}return m.done()}
function buildNabe(){const m=Mesh(1.2),D='#5c4030',K='#35343c';for(let i=0;i<3;i++){const a=i*2.094+.5;m.tube([[cos(a)*.95,-.15,sin(a)*.95],[0,2.0,0]],.05,D)}m.tube([[0,1.95,0],[0,1.15,0]],.02,K);m.tube([[0,.52,0],[0,.60,0],[0,.80,0],[0,1.0,0]],w=>.36+.16*sin(w*PI*.62),K,0,0,1,16);m.ell(0,.55,0,.36,.10,.36,K);m.ell(0,.97,0,.46,.02,.46,'#e8b45a');for(const[x,z,c]of[[.15,.1,'#e2683a'],[-.18,.05,'#7fb04a'],[.02,-.2,'#fff4e0'],[-.05,.22,'#c4552f']])m.ell(x,.985,z,.10,.035,.08,c);for(let i=0;i<5;i++){const a=i*1.257;m.tube([[cos(a)*.62,.05,sin(a)*.62],[cos(a+.3)*-.12,.20,sin(a+.3)*-.12]],.075,'#6b4730')}for(let i=0;i<9;i++){const a=i*.698;m.ell(cos(a)*.84,.05,sin(a)*.84,.17,.13,.15,'#9a9a98')}return m.done()}
function buildBowl(){const m=Mesh(1.3);m.tube([[0,0,0],[0,.08,0],[0,.26,0]],w=>.13+.24*w**.6,'#b3261f',0,0,1,18);m.ell(0,.25,0,.355,.02,.355,'#f0c878');for(const[x,z,c]of[[.12,.08,'#e2683a'],[-.14,.06,'#7fb04a'],[.0,-.15,'#fff4e0']])m.ell(x,.275,z,.11,.06,.09,c);return m.done()}
const BL8=['#ff6b6b','#ffd34d','#58c7f0','#ffffff'];
function buildKaza(){const m=Mesh();m.tube([[0,-.5,0],[0,2.3,0]],.05,'#f5efe0',0);for(let i=0;i<8;i++){const a=i*PI/4;m.grid(3,3,(u,w)=>{const r=.12+w*.98,t=a+(u*.62)*(1-.35*w);return[cos(t)*r,2.3+sin(t)*r,-.12-.26*u*sin(w*PI)]},BL8[i%4],1,4.5)}m.ell(0,2.3,-.18,.13,.13,.08,'#f2c12e',1,3);return m.done()}
function buildTorii(){const m=Mesh(),R='#d8402c';for(const s of[-1,1]){m.tube([[2*s,-1.5,0],[1.85*s,4.4,0]],.24,R,0,0,1,12);m.ell(2*s,.05,0,.38,.3,.38,'#3b3a40')}m.box(0,3.5,0,2.5,.16,.14,R);m.grid(16,1,(u,w)=>[mix(-2.9,2.9,u),4.35+.35*(u*2-1)**2+w*.32,-.24],R);m.grid(16,1,(u,w)=>[mix(2.9,-2.9,u),4.35+.35*(u*2-1)**2+w*.32,.24],R);m.grid(16,1,(u,w)=>[mix(-3.05,3.05,u),4.68+.35*(u*2-1)**2,mix(-.34,.34,w)],'#33343c');m.grid(16,1,(u,w)=>[mix(-3.05,3.05,u),4.36+.35*(u*2-1)**2,mix(.26,-.26,w)],R);m.box(0,3.95,-.02,.3,.32,.1,'#f2c12e');return m.done()}
const YH=15;
function buildYagura(){const m=Mesh(),A='#a4713f',B='#8a5a32';for(const x of[-1,1])for(const z of[-1,1])m.tube([[2.1*x,-2,2.1*z],[1.7*x,YH,1.7*z],[1.7*x,YH+3.1,1.7*z]],.17,A);
 for(let k=0;k<4;k++){const y=1.2+k*3.5,q=2.05-.4*(y/YH);for(const s of[-1,1]){m.box(0,y,q*s,q,.1,.08,B);m.box(q*s,y,0,.08,.1,q,B);m.tube([[-q,y,q*s],[q,y+3.4,(q-.08)*s]],.07,B);m.tube([[q*s,y,q],[(q-.08)*s,y+3.4,-q]],.07,B)}}
 m.box(0,YH-.12,0,2.75,.12,2.75,'#c08a50');for(const s of[-1,1]){m.box(0,YH+.75,2.65*s,2.7,.06,.06,A);m.box(2.65*s,YH+.75,0,.06,.06,2.7,A)}
 m.grid(4,1,(u,w)=>{const a=(u-.125)*2*PI,r=(1-w)*3.7+.02;return[cos(a)*r,YH+3+w*1.7,-sin(a)*r]},'#4c5a70');m.grid(4,1,(u,w)=>{const a=-(u-.125)*2*PI,r=(1-w)*3.65+.02;return[cos(a)*r,YH+2.98+w*1.6,-sin(a)*r]},'#7a5636');return m.done()}
function buildOnsen(){const m=Mesh();m.grid(28,1,(u,w)=>{const a=-u*2*PI,r=w*4.3;const p=[cos(a)*r,.12,sin(a)*r];p.n=[0,1,0];return p},'#8fe0dc',0,5);for(let i=0;i<17;i++){const a=i/17*2*PI,s=.65+rnd()*.5;m.ell(cos(a)*4.6,.1,sin(a)*4.6,s,s*.75,s*.9,['#8d8a8c','#a09a96','#77767e'][i%3],0,0,rnd(),rnd())}return m.done()}
function buildRock(){const m=Mesh();m.grid(12,8,(u,w)=>{const t=u*2*PI,p=w*PI,k=.75+.5*vn(cos(t)*sin(p)*1.6+9,sin(t)*sin(p)*1.6+cos(p)*2.2+9),q=[sin(p)*cos(t)*k,cos(p)*k*.95+.25,sin(p)*sin(t)*k];q.n=[0,cos(p),0];return q},'#9a9088');return m.done()}

/* 木: 葉は板をたくさん重ねる */
const TREE=[
 {c:['#5f9f3a','#8fc24a'],tr:'#7a5638',b:[[0,4.1,0,1.75,1.45],[1.05,3.4,.3,1.15,.95],[-.95,3.5,-.4,1.2,1],[.1,3.4,-1,1.1,.9],[-.2,3.3,1,1.1,.9]],top:5.4},
 {c:['#f29bb8','#ffd3e0'],tr:'#6b4a44',b:[[0,3.9,0,1.9,1.25],[1.35,3.3,.3,1.3,.85],[-1.3,3.4,-.3,1.35,.9],[.2,3.3,-1.25,1.2,.8],[-.2,3.2,1.25,1.25,.8]],top:5.0},
 {c:['#2f6d46','#5a9a52'],tr:'#6e4630',b:[[0,6.5,0,1.15,.75],[.75,5.3,.2,1.3,.6],[-.85,4.4,-.2,1.45,.6],[.5,3.4,.7,1.5,.6],[.1,3.3,-.8,1.3,.55]],top:7.1}];
TREE.push({...TREE[0],c:['#c8452a','#f2933a'],tr:'#5f4032'},{...TREE[2],c:['#a9c3cf','#ffffff'],tr:'#5a4436'},{...TREE[0],c:['#d9a11f','#ffe066'],tr:'#6b5236'});
TREE.push({c:['#4f9440','#9ccf55'],tr:'#7fa84a',w:.12,b:[[0,7.6,0,.85,1.5],[.45,6.0,.15,.7,.7],[-.45,5.1,-.1,.7,.6]],top:8.2},{...TREE[0],c:['#3c3034','#d2562c'],tr:'#2c2426',b:TREE[0].b.map((q,i)=>i?[q[0],q[1],q[2],q[3]*.5,q[4]*.5]:[0,4.1,0,.8,.7])});
const bioAt=(x,z)=>{const w=(vn(x*.013+3,z*.013)-.5)*70,a=q=>ss(395,465,q+w);if(min(abs(x),abs(z))>518)return x>0?z<0?5:7:z<0?6:8;return a(-z)>.5?1:a(x)>.5?2:ss(405,475,z+w)>.5?3:a(-x)>.5?4:0};
function buildTree(t,far){const v=[],ix=[];let k=0;for(const[x,y,z,r,ry]of t.b){const n=far?4:Math.round(17*r);for(let i=0;i<n;i++){const u=rnd()*2-1,a=k++*2.39996,q=sqrt(1-u*u),n0=[q*cos(a),u,q*sin(a)],rr=far?.55:.8,c=[x+n0[0]*r*rr,y+n0[1]*ry*rr,z+n0[2]*r*rr];
   const f=norm([n0[0]+(rnd()-.5)*1.1,n0[1]+(rnd()-.5)*1.1,n0[2]+(rnd()-.5)*1.1]),s=norm(cross(f,[.1,1,.2])),tt=cross(f,s),sz=(far?1.15:.72)*(r*.55+.35),nn=norm([n0[0]+x*.45,n0[1]*1.1+.25+(y-t.b[0][1])*.12,n0[2]+z*.45]),b=v.length/8;
   for(const[p,w]of[[-1,-1],[1,-1],[1,1],[-1,1]])v.push(...c.map((e,j)=>e+(s[j]*p+tt[j]*w)*sz),...nn,p*.5+.5,w*.5+.5);ix.push(b,b+1,b+2,b,b+2,b+3)}}
 return[new Float32Array(v),new Uint32Array(ix)]}
function buildTrunk(t){const m=Mesh(),h=t.b[0][1];m.tube([[0,-1.2,0],[0,.4,0],[.06,h*.5,.03],[0,h,0]],w=>(t.w||.36)*(1-.62*w),t.tr);t.b.slice(1).forEach(q=>m.tube([[0,q[1]*.62,0],[q[0]*.8,q[1],q[2]*.8]],w=>(t.w?.03:.13)*(1-.5*w),t.tr,0,0,1,5));
 const o=[];for(let i=0;i<m.v.length;i+=11)o.push(...m.v.slice(i,i+6),0,0);return[new Float32Array(o),new Uint32Array(m.ix)]}

/* ───────── 世界の部品をならべる ───────── */
const SHR=[],trees=[],rocks=[],cols=[],cgrid=new Map(),CK=(x,z)=>(floor(x/12)+100)*1000+floor(z/12)+100;
const addCol=c=>{cols.push(c);const R=max(c.r,c.tr)+1;for(let i=floor((c.x-R)/12);i<=floor((c.x+R)/12);i++)for(let j=floor((c.z-R)/12);j<=floor((c.z+R)/12);j++){const k=(i+100)*1000+j+100;cgrid.has(k)||cgrid.set(k,[]);cgrid.get(k).push(c)}return c};
const near=(x,z)=>room?[]:cgrid.get(CK(x,z))||[];
let KAZA=[],room=null,trans=null;
function place(){
 const bad=(x,z,p)=>onTrk(x,z)||SPOT.some(s=>hypot(x-s[0],z-s[1])<s[2]+p)||min(segd(x,z,PATH),segd(x,z,PATH2),segd(x,z,PATH3))<4;
 for(let i=0;i<9000&&trees.length<1500;i++){const x=(rnd()-.5)*860,z=(rnd()-.5)*860,h=H(x,z);if(h<2.4||h>112||ny(grad(x,z))<.86||bad(x,z,3)||hypot(x,z-215)<16)continue;
  const f=fbm(x*.014+8,z*.014,3);if(f<.5&&rnd()>.07)continue;const sak=hypot(x-230,z+45)<115||hypot(x+10,z-262)<34,t=sak?(rnd()<.85?1:0):h>38||fbm(x*.01,z*.01+70,2)>.62?2:rnd()<.05?1:0,s=.95+rnd()*.75;
  trees.push([t,x,h-.1,z,s,rnd()*6.28,rnd()]);addCol({x,z,y:h,r:.38*s,tr:1.5*s,top:h+TREE[t].top*s-.35,climb:1})}
 {const n0=trees.length;for(let i=0;i<16000&&trees.length<n0+1150;i++){const x=(rnd()-.5)*1400,z=(rnd()-.5)*1400,q=bioAt(x,z);if(!q||q>4)continue;const h=H(x,z);if(h<2.6||h>118||ny(grad(x,z))<.86||bad(x,z,3))continue;const f=fbm(x*.014+8,z*.014,3);if(f<(q===3?.66:q===4?.56:.47)&&rnd()>.05)continue;const s=.95+rnd()*.8,t=q===1?4:q===2?rnd()<.85?3:5:q===3?0:rnd()<.6?5:0;trees.push([t,x,h-.1,z,s,rnd()*6.28,rnd()]);addCol({x,z,y:h,r:.38*s,tr:1.5*s,top:h+TREE[t].top*s-.35,climb:1})}}
 NU.forEach(([X,Z],k)=>{let n=0;for(let i=0;i<5000&&n<[46,210,90,0][k];i++){const a=rnd()*6.28,R=sqrt(rnd())*92,x=X+cos(a)*R,z=Z+sin(a)*R,h=H(x,z);if(h<2.6||ny(grad(x,z))<.84||bad(x,z,k===1?1.5:3))continue;const s=(k===1?1.0:.9)+rnd()*.7,t=[7,6,1][k];n++;trees.push([t,x,h-.1,z,s,rnd()*6.28,rnd()]);addCol({x,z,y:h,r:(k===1?.2:.38)*s,tr:(k===1?.8:1.5)*s,top:h+TREE[t].top*s-.35,climb:1})}
  if(k===3)for(let i=0;i<3000&&SHR.length<26;i++){const a=rnd()*6.28,R=sqrt(rnd())*88,x=X+cos(a)*R,z=Z+sin(a)*R,h=H(x,z),s=4+rnd()**2*13;if(h<2.6||ny(grad(x,z))<.9||bad(x,z,2+s*.24)||SHR.some(q=>hypot(q.x-x,q.z-z)<(q.s+s)*.25+2))continue;SHR.push({x,y:h,z,s,c:SHR.length%3,a:rnd()*6});addCol({x,z,y:h,r:.085*s,tr:.21*s,top:h+.455*s,climb:1})}});
 {const[x,z]=GIANT,h=H(x,z),s=5;trees.push([0,x,h-.4,z,s,1,.35]);addCol({x,z,y:h,r:1.75,tr:6.4,top:h+TREE[0].top*s-1.2,climb:1})}
 for(let i=0;i<1500&&rocks.length<260;i++){const x=(rnd()-.5)*860,z=(rnd()-.5)*860,h=H(x,z);if(h<.6||ny(grad(x,z))<.75||bad(x,z,3)||hypot(x,z-225)<14)continue;const s=.35+rnd()**3*2.6;rocks.push([0,x,h-.15*s,z,s,rnd()*6.28,rnd()]);if(s>.8)addCol({x,z,y:h,r:.95*s,tr:.8*s,top:h+1.02*s,climb:s>1.3})}
 {const n0=rocks.length;for(let i=0;i<4000&&rocks.length<n0+170;i++){const x=(rnd()-.5)*1400,z=(rnd()-.5)*1400;if(!bioAt(x,z))continue;const h=H(x,z);if(h<.6||ny(grad(x,z))<.75||bad(x,z,3))continue;const s=.4+rnd()**3*3;rocks.push([0,x,h-.15*s,z,s,rnd()*6.28,rnd()]);if(s>.8)addCol({x,z,y:h,r:.95*s,tr:.8*s,top:h+1.02*s,climb:s>1.3})}}
 for(const[x,z]of YAGURA)addCol({x,z,y:H(x,z),r:2.35,tr:2.75,top:H(x,z)+YH,climb:1});
 const top=(x,z)=>[x,H(x,z),z],yt=i=>[YAGURA[i][0],H(...YAGURA[i])+YH,YAGURA[i][1]],g=cols.find(c=>c.x===GIANT[0]&&c.r===1.75);
 KAZA=[top(20,238),yt(0),top(96,34),yt(1),[g.x,g.top,g.z],top(-196,58),top(-282,12),yt(2),top(262,-104),top(-70,-150),top(292,318),top(-34,-208)].map((p,i)=>({p,got:false,spin:.4+i*.3,a:i}));
}

/* ───────── 絵づくり(シェーダー) ───────── */
let P={},G={};
function initGL(){
 P.sky=prog(`layout(location=0)in vec2 a0;out vec2 q;void main(){q=a0;gl_Position=vec4(a0,.99999,1.);}`,
 `in vec2 q;uniform mat4 uInv;out vec4 o;void main(){vec4 a=uInv*vec4(q,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);vec3 c=skyc(d);
 float s=dot(d,uSun);float disc=smoothstep(.9991,.9995,s);c=mix(c,mix(vec3(1.,.98,.88),vec3(.95,.97,1.),uNight),disc);
 if(uNight>.02&&d.y>0.){vec2 g=vec2(atan(d.x,d.z)*70.,d.y*95.);vec2 i=floor(g);vec4 r=texelFetch(uNoise,ivec2(mod(i*vec2(37.,17.)+i.yx*11.,256.)),0);float z=fract(r.r*91.7+r.g*57.3);if(z>.93)c+=vec3(.9,.95,1.)*smoothstep(.16,.0,length(fract(g)-.5))*uNight*(.6+.4*sin(uT*2.+z*400.));}
 vec3 lc=mix(mix(vec3(1.),uSunC*1.5,.35),vec3(.42,.5,.72),uNight),dk=mix(uHor*.86+uTop*.12,uTop*1.5,uNight*.5);
 /* 入道雲 */float an=atan(d.x,d.z)/6.28318;float b=nz(vec2(an*2.,.11)).r*.6+nz(vec2(an*5.,.7)).g*.4;float lim=.03+.40*smoothstep(.30,.92,b);
 vec2 cu=vec2(an*7.,d.y*1.9);float n=nz(cu+vec2(uT*.0004,0.)).r*.55+nz(cu*2.7+.3).g*.3+nz(cu*7.).b*.15;float cl=smoothstep(.0,.045,lim*(.15+1.75*n)-d.y-.02)*smoothstep(-.02,.03,d.y);
 float lt=smoothstep(.36,.62,n+d.y*.55-.08+.1*s);c=mix(c,mix(dk,lc,lt),cl*.9);
 /* うす雲 */if(d.y>.02){vec2 w=d.xz/(d.y+.16);float m=nz(w*.05+uT*.0011).a*.6+nz(w*vec2(.17,.12)+uT*.002).r*.4;c=mix(c,lc,smoothstep(.52,.74,m)*.65*smoothstep(.05,.3,d.y));}
 if(uWet>.01){float m=nz(d.xz/(abs(d.y)+.25)*.07+uT*.004).a*.6+nz(d.xz/(abs(d.y)+.25)*.19-uT*.006).g*.4;c=mix(c,mix(uHor,uTop,smoothstep(0.,.5,d.y))*(.62+.75*m),uWet*.88);}
 if(uRb>.01&&d.y>0.){float g=(acos(dot(d,normalize(vec3(-uSun.x,-.12,-uSun.z))))-.70)/.075;if(g>0.&&g<1.){vec3 h=clamp(abs(mod((1.-g)*4.6+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);c=mix(c,h*.6+.45,sin(g*3.1416)*.55*uRb*smoothstep(0.,.12,d.y));}}
 o=vec4(c,1.);}`);
 const TV=`layout(location=0)in vec3 a0;layout(location=1)in vec4 a1;out vec3 w;void main(){vec2 p=a1.xy+a0.xy*64.;float h=texelFetch(uHT,ivec2(clamp(p+768.,vec2(0.),vec2(1536.))+.5),0).r;w=vec3(p.x,h-a0.z*a1.z,p.y);gl_Position=uVP*vec4(w,1.);}`;
 P.terr=prog(TV,`in vec3 w;out vec4 o;void main(){vec3 n=nAt(w.xz);vec4 m=texture(uMT,tuv(w.xz));vec3 fn=normalize(cross(dFdx(w),dFdy(w)));if(fn.y<0.)fn=-fn;
 float d=length(w-uCam),n1=texture(uNoise,w.xz*.021).g,n2=texture(uNoise,w.xz*.13).r;
 float vs=texture(uNoise,vec2((w.x+w.z)*.055,w.y*.013)).b,vs2=texture(uNoise,vec2((w.x-w.z)*.021,w.y*.034)).r;
 float bd=smoothstep(.3,.7,texture(uNoise,vec2(vs2*.05+.3,w.y*.021+vs2*.045+n1*.02)).r);
 vec3 rock=mix(vec3(.50,.45,.47),vec3(.74,.66,.57),smoothstep(.25,.75,vs*.5+bd*.5));rock*=.86+.26*smoothstep(.3,.7,texture(uNoise,vec2((w.x+w.z)*.17,w.y*.11)).g);
 rock*=.84+.32*mix(.5,smoothstep(.25,.75,texture(uNoise,vec2((w.x+w.z)*.62,w.y*.33)).a*.6+texture(uNoise,vec2((w.x-w.z)*1.3,w.y*.8)).r*.4),1.-smoothstep(25.,90.,d));
 rock=mix(rock,vec3(.46,.55,.30),smoothstep(.56,.72,vs2)*smoothstep(.2,.6,n.y)*.7);
 vec3 g=ground(w.xz);float gm=smoothstep(.66,.76,n.y+(n2-.5)*.22);
 float fi=w.x>0.&&w.z<0.?isl(w.xz):0.;rock=mix(rock,rock*vec3(.52,.42,.42),fi);vec3 c=mix(rock,g,gm);
 c=mix(c,mix(vec3(.80,.68,.47),vec3(.70,.57,.38),n2),smoothstep(.35,.7,m.r+(n2-.5)*.5)*gm);
 {float e=m.b+(n2-.5)*.10;vec3 q=mix(vec3(.42,.63,.33),vec3(.52,.71,.38),smoothstep(.35,.65,n1));c=mix(c,q*(.94+.12*n2),smoothstep(.42,.62,e));c=mix(c,vec3(.96,.96,.90),smoothstep(.10,.18,e)*smoothstep(.56,.46,e));}
 c=mix(c,vec3(.93,.86,.66),(1.-smoothstep(1.3,2.6,w.y+(n1-.5)*2.))*smoothstep(.6,.8,n.y));
 float sn=smoothstep(126.,142.,w.y+(n1-.5)*26.)*smoothstep(.45,.65,n.y+(n2-.5)*.2);c=mix(c,vec3(.77,.81,.87),sn);float lav=0.;if(fi>0.){float v=abs(nz(w.xz*.0105+.13).r-.5)+(n2-.5)*.012;lav=smoothstep(.022,.007,v)*fi*smoothstep(2.5,5.,w.y);c=mix(c,vec3(.10,.07,.07),smoothstep(.04,.022,v)*fi);}
 n=normalize(mix(n,fn,(1.-gm)*.38*(1.-smoothstep(120.,320.,d))));c*=mix(.72,1.,m.g);
 c*=1.-.2*uWet*step(uRoom,.5);c=lit(c,n,w,.12);c+=vec3(.05,.05,.03)*(1.-uNight)*pow(1.-max(dot(n,normalize(uCam-w)),0.),3.)*gm;
 if(w.y<0.)c=mix(c,vec3(.12,.42,.52)*(uAmb+uSunC*.6),smoothstep(0.,5.,-w.y));o=vec4(fog(lav*vec3(1.25,.42,.07)*(.8+.2*sin(uT*1.3+w.x*.2))+c,w),1.);}`);
 P.terrS=prog(TV.replace('uVP*','uSVP*'),`void main(){}`);
 P.water=prog(`layout(location=0)in vec2 a0;out vec3 w;void main(){w=vec3(a0.x*2600.,0.,a0.y*2600.);gl_Position=uVP*vec4(w,1.);}`,
 `in vec3 w;out vec4 o;void main(){vec3 v=normalize(uCam-w);float dist=length(uCam-w);vec2 q=tuv(w.xz);float dep=12.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)dep=12.-texture(uNT,q).b*24.;
 float a=texture(uNoise,w.xz*.03+uT*.008).r,b=texture(uNoise,w.xz*.043-uT*.011).g;float fa=1.-smoothstep(40.,500.,dist);vec3 n=normalize(vec3((a-.5)*.5*fa,1.,(b-.5)*.5*fa));
 vec3 c=mix(vec3(.42,.82,.78),vec3(.10,.42,.62),smoothstep(.2,8.,dep));c*=uAmb+uSunC*.62*cloudSh(w.xz);vec3 r=reflect(-v,n);r.y=abs(r.y);float f=pow(1.-max(dot(v,n),0.),4.);c=mix(c,skyc(r),.12+.6*f);
 c+=uSunC*smoothstep(.985,.999,dot(r,uSun)+(a-.5)*.03)*.9;
 float e=dep+(b-.5)*1.1;float fo=smoothstep(.55,.35,e)+smoothstep(.12,.0,abs(fract(e*.42+uT*.13)-.5)-.0)*smoothstep(3.,1.,e)*.55;c=mix(c,vec3(.97)*(uAmb+uSunC*.6),clamp(fo,0.,1.)*.85);
 o=vec4(fog(c,w),clamp(.62+dep*.09,0.,1.));}`);
 P.grass=prog(`layout(location=0)in vec2 a0;layout(location=1)in vec4 a1;uniform vec4 uG;uniform vec3 uGC;out vec3 w,c,nn;out vec2 fu;out float fl;
 void main(){float R=uG.x;vec2 p=uGC.xy+mod(a1.xy*R-uGC.xy+R*.5,R)-R*.5;float dc=length(p-uCam.xz);vec3 n=nAt(p);float h=hAt(p);vec4 mm=textureLod(uMT,tuv(p),0.);float path=max(mm.r,mm.b*1.4);
 float k=smoothstep(.74,.84,n.y)*smoothstep(2.1,3.4,h)*(1.-smoothstep(.2,.5,path))*(1.-smoothstep(118.,132.,h));float dn=nz(p*.023+.2).g;k*=smoothstep(.25,.5,dn+a1.z*.32);vec4 bo=bio(p);k*=(1.-.97*bo.x)*(1.-.93*bo.z*step(.08,a1.w));if(p.x>0.&&p.y<0.)k*=1.-isl(p);
 k*=(1.-smoothstep(R*.36,R*.49,length(p-uGC.xy)))*smoothstep(uG.w,uG.w*1.5+.01,dc);fl=0.;
 if(uG.z>.5){k*=step(.60,nz(p*.011+.5).r+a1.z*.05);fl=1.;}
 if(k<.03){gl_Position=vec4(2.,2.,2.,1.);return;}
 float an=a1.z*6.283,hh=uG.y*(.55+.75*a1.w)*k*(.7+.6*dn)*(1.+.75*bo.w*(1.-fl));vec2 sd=vec2(cos(an),sin(an));
 vec2 wd=vec2(.8,.6);float gust=nz(p*.0062-wd*uT*.055).b;gust=smoothstep(.42,.72,gust);float sw=(.16+gust*.46)+.12*sin(uT*3.1+a1.w*9.+p.x*.4);
 vec2 hd=p-uHero.xz;float hl=length(hd);vec2 pu=hd/(hl+.01)*smoothstep(1.3,.2,hl)*1.2*step(abs(h-uHero.y),1.2);
 float t=a0.y;vec2 bend=(wd*sw+pu+vec2(cos(an*3.),sin(an*3.))*.25)*hh*t*t;w=vec3(p.x,h-.04,p.y);
 vec3 rt=normalize(cross(vec3(0.,1.,0.),uCam-w));float wid=uG.x<40.?.045:.10;
 vec3 g=ground(p);nn=n;
 if(fl>.5){vec3 up=vec3(0.,1.,0.);w+=vec3(bend.x*0.+wd.x*sw*hh*.5,hh,wd.y*sw*hh*.5)+(rt*a0.x+cross(normalize(uCam-w),rt)*(t*2.-1.))*.10;fu=vec2(a0.x,t*2.-1.);float s=fract(a1.w*7.3+floor(nz(p*.006).g*6.)*.37);c=s<.4?vec3(1.,1.,.97):s<.7?vec3(1.,.83,.25):s<.88?vec3(.98,.62,.74):vec3(.55,.62,.98);}
 else{w.xz+=bend+mix(sd,rt.xz,.6)*a0.x*wid*(1.-t*t);w.y+=hh*t*(1.-.25*sw*t);c=g*mix(.80,1.24,t)+vec3(.13,.13,.04)*gust*t*t;fu=vec2(0.);}
 gl_Position=uVP*vec4(w,1.);}`,
 `in vec3 w,c,nn;in vec2 fu;in float fl;out vec4 o;void main(){vec3 k=c;if(fl>.5){float r=length(fu),a=atan(fu.y,fu.x);if(r>.62+.34*cos(a*5.))discard;if(r<.26)k=vec3(1.,.78,.2);}o=vec4(fog(lit(k,nn,w,.12),w),1.);}`);
 const IV=s=>`layout(location=0)in vec3 a0;layout(location=1)in vec3 a1;layout(location=2)in vec2 a2;layout(location=3)in vec4 a3;layout(location=4)in vec2 a4;uniform float uLeaf;out vec3 w,n;out vec2 uv;out float r,ho;
 void main(){float c=cos(a4.x),s=sin(a4.x);vec3 p=a0*a3.w;p.xz=mat2(c,-s,s,c)*p.xz;n=a1;n.xz=mat2(c,-s,s,c)*n.xz;ho=a0.y;w=p+a3.xyz;float b=max(a0.y-1.,0.)*.02*a3.w;w.xz+=vec2(.8,.6)*b*(sin(uT*1.3+a3.x*.05+a3.z*.06)+.5);if(uLeaf>.5)w+=.05*a3.w*sin(uT*2.7+a0.zxy*3.+a3.x);uv=a2;r=a4.y;gl_Position=${s}*vec4(w,1.);}`;
 P.inst=prog(IV('uVP'),`in vec3 w,n;in vec2 uv;in float r,ho;uniform float uLeaf;uniform vec3 uC0,uC1;uniform sampler2D uTex;out vec4 o;void main(){vec3 c=uC0;vec3 N=normalize(n);float d=length(w-uCam);
 if(uLeaf>.5){float a=texture(uTex,uv,-.8).a;if(a<mix(.42,.22,smoothstep(20.,160.,d)))discard;
  float hd=length(uHero+vec3(0.,1.,0.)-uCam);float dth=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);if(d<hd*.95&&dth>smoothstep(1.,hd*1.05,d)*.9)discard;
  float k=smoothstep(-.5,.9,N.y+ (r-.5)*.5+dot(N,uSun)*.3);c=mix(uC0,uC1,k)*(.9+.2*r);float s=smoothstep(-.35,.45,dot(N,uSun))*shad(w,N);vec3 L=uAmb*(.8+.25*N.y)+uSunC*s;o=vec4(fog(c*L+uC1*uSunC*.10*pow(max(dot(normalize(w-uCam),uSun),0.),3.),w),1.);return;}
 if(uLeaf>-.5){/* 木の みきも、侍を かくす所だけ 透かす */vec3 a=w-uCam,b=uHero+vec3(0.,1.,0.)-uCam;float e=length(b),k=max(smoothstep(.985,.93,dot(a,b)/(d*e+.001)),smoothstep(.86,.95,d/e));if(k<.98&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>=k)discard;}
 float m=texture(uNoise,vec2(uv.x+atan(N.x,N.z)*.3,w.y*.12)).r;c*=.8+.4*m;if(uLeaf<-.5){c*=.85+.3*texture(uNoise,w.xz*.2+w.y*.1).g;c=mix(c,ground(w.xz),smoothstep(.55,.9,N.y)*.7);}o=vec4(fog(lit(c,N,w,.15),w),1.);}`);
 P.instS=prog(IV('uSVP'),`in vec2 uv;uniform float uLeaf;uniform sampler2D uTex;void main(){if(uLeaf>.5&&texture(uTex,uv).a<.4)discard;}`);
 const MV=(m,x='')=>`layout(location=0)in vec3 a0;layout(location=1)in vec3 a1;layout(location=2)in vec3 a2;layout(location=3)in vec2 a3;uniform mat4 uB[8];uniform float uOut;out vec3 w,n,c,op;out float m;void main(){mat4 B=uB[int(a3.x+.5)];w=(B*vec4(a0,1.)).xyz;n=normalize(mat3(B)*a1+vec3(0.,1e-5,0.));c=a2;op=a0;m=a3.y;${x}gl_Position=${m}*vec4(w,1.);}`;
 P.mesh=prog(MV('uVP'),`in vec3 w,n,c,op;in float m;uniform sampler2D uTex,uFace;uniform float uFlash,uGhost,uPat,uSee;uniform vec4 uPc;out vec4 o;void main(){
 if(uSee>.5){vec3 a=w-uCam,b=uHero+vec3(0.,1.,0.)-uCam;float d=length(a),e=length(b),k=max(smoothstep(.99,.965,dot(a,b)/(d*e+.001))*smoothstep(.3,.9,d),smoothstep(.86,.95,d/e));if(k<.98&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>=k)discard;}
 if(uGhost>.5&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.)discard;vec3 N=normalize(n),V=normalize(uCam-w);if(!gl_FrontFacing&&(m>1.5&&m<2.5||m>4.2&&m<4.8||m>7.2))N=-N;vec3 k=c;
 if(m>.5&&m<1.5){/*青海波*/vec2 p=vec2(atan(op.x,-op.z)*2.,op.y*22.);if(abs(op.x)>.345)p=vec2(op.z*5.6+.5,op.y*22.);float aw=clamp(length(fwidth(op))*26.,.02,1.),q0=0.;for(int j=0;j<3;j++){float ry=floor(p.y)-1.+float(j);vec2 q=vec2(fract(p.x+mod(ry,2.)*.5)-.5,(p.y-ry)*.25);float r=length(q);if(r<.5){q0=smoothstep(.27-aw,.27+aw,abs(fract(r*4.+.02)-.5));break;}}
  if(uPat>.5){float an=atan(op.x,-op.z);vec2 g=abs(op.x)>.345?vec2(op.z*9.,op.y*9.+.5):vec2(an*3.1831,op.y*9.+.5);float w=clamp(length(fwidth(op))*14.,.01,.5);
   if(uPat<1.5){vec2 t=smoothstep(-w,w,sin(g*3.14159));q0=t.x+t.y-2.*t.x*t.y;}
   else if(uPat<2.5){vec2 h=g*.9+vec2(mod(floor(g.y*.9),2.)*.5,0.);vec2 c=fract(h)-.5;float rr=length(c),a=atan(c.y,c.x);q0=smoothstep(w,-w,rr-.27-.09*cos(a*5.))*step(.07,rr);}
   else if(uPat<3.5){float y=op.y*26.+1.3*sin(g.x*3.1+op.y*9.)+.8*sin(g.x*6.28);q0=smoothstep(-.25-w,.25+w,sin(y)-.15);}
   else{vec2 h=g*1.3,i=floor(h),c=fract(h)-.5;float n=fract(sin(dot(mod(i,vec2(26.,97.)),vec2(12.9,78.2)))*43758.5);c+=(vec2(n,fract(n*7.3))-.5)*.5;float a=atan(c.y,c.x),rr=length(c);q0=n>.35?smoothstep(w,-w,rr-(.10+.10*n)*(.72+.34*cos(a*5.+n*6.))):0.;}}
  k=mix(k,uPc.rgb,mix(q0,.4,smoothstep(.12,.5,aw)*step(uPat,.5))*uPc.a);
  if(op.z<0.&&abs(op.x)<.3){/*えり*/float e=.003+length(fwidth(op.xy)),y=op.y-.63,w=y*.62,ax=abs(op.x),d=y>0.?ax-w:abs(op.x+y*.62);if(y>0.)k=mix(vec3(.96,.96,.95),k,smoothstep(-e,e,d));k=mix(vec3(.20,.38,.66),k,smoothstep(.040-e,.040+e,y>0.?abs(d-.022)+.018:d+.012));}}
 if(m>1.5&&m<2.5){k=texture(uTex,op.xz*vec2(.42,.42)+.5).rgb;}
 if(m>5.5&&m<6.5&&op.z<0.){vec4 f=texture(uFace,vec2(op.x/.9+.5,.5-(op.y-.99)/.9));k=mix(k,f.rgb/max(f.a,.01),f.a);}
 vec3 em=vec3(0.);if(m>7.9){/*ほこらの石*/vec3 an=abs(N);vec2 q=an.y>.6?w.xz:an.x>an.z?w.zy:w.xy;vec2 g=abs(fract(q*.5)-.5);float ln=smoothstep(.478,.494,max(g.x,g.y));k*=.86+.28*texture(uNoise,q*.07).g;k*=.95+.1*step(.5,fract((floor(q.x*.5)+floor(q.y*.5))*.5));k=mix(k,k*.66,ln);
  float y=w.y-500.;if(an.y<.6&&m>8.5){vec2 p=vec2(q.x*.5,y*2.);float v=0.;for(int j=0;j<3;j++){float ry=floor(p.y)-1.+float(j);vec2 z=vec2(fract(p.x+mod(ry,2.)*.5)-.5,(p.y-ry)*.25);float r=length(z);if(r<.5){v=smoothstep(.10,.03,abs(fract(r*4.+.02-.0)-.5));break;}}float bd=smoothstep(1.5,1.6,y)*smoothstep(3.4,3.3,y);em=vec3(.18,.62,.80)*v*bd*(.55+.25*sin(uT*1.2+q.x*.4))+vec3(.25,.75,.9)*(smoothstep(.05,.0,abs(y-1.5))+smoothstep(.05,.0,abs(y-3.4)))*.8;}}
 if(m>4.9&&m<5.5){float a=texture(uNoise,w.xz*.12+uT*.02).r;k*=.9+.3*smoothstep(.5,.6,a);}
 vec3 L=lit(k,N,w,.18);if(m>5.5&&m<7.8||m>.5&&m<1.5){/*侍: やわらかい陰*/float q=smoothstep(-.55,.95,dot(N,uSun))*shad(w+uSun*1.7,N);L=k*(uAmb*(.92+.2*N.y)+uSunC*q*1.08);}float rim=pow(1.-max(dot(N,V),0.),3.);L+=(uSunC*.4+uAmb*.15)*rim*.55*k;
 if(m>5.5&&m<6.5)L=mix(L,k*(uAmb*1.0+uSunC*.72),.55);
 if(m>2.5&&m<3.8){float s=max(dot(reflect(-uSun,N),V),0.);L+=vec3(1.,.95,.75)*smoothstep(.75,.9,s)*(m<3.2?.5:.16);}
 if(m>3.8&&m<4.8)L=mix(L,k,.35);L=mix(L,vec3(1.,.97,.9),uFlash)+em;if(uGhost>.5)L=mix(vec3(.10,.24,.62),vec3(.65,.88,1.),pow(1.-max(dot(N,V),0.),2.)+.22*dot(k,vec3(.33)));o=vec4(fog(L,w),1.);}`);
 P.meshS=prog(MV('uSVP'),`void main(){}`);
 P.line=prog(MV('uVP','vec4 cp=uVP*vec4(w,1.);w+=n*uOut*clamp(cp.w,2.,40.);'),`in vec3 w,n,c,op;in float m;out vec4 o;void main(){if(m>1.5&&m<2.5||m>7.2)discard;o=vec4(fog(c*.42*(uAmb+uSunC*.4),w),1.);}`);
 P.pt=prog(`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;uniform float uPx;out vec4 c;void main(){gl_Position=uVP*vec4(a0.xyz,1.);gl_PointSize=min(uPx*a0.w/gl_Position.w,220.);c=a1;}`,`in vec4 c;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=c.a*smoothstep(1.,.35,r);if(a<.01)discard;o=vec4(c.rgb,a);}`);
 P.rib=prog(`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;out vec4 c;void main(){gl_Position=uVP*vec4(a0.xyz,1.);c=a1;}`,`in vec4 c;out vec4 o;void main(){o=c;}`);
 /* 模様・ノイズの絵 */
 {const n=256,d=new Uint8Array(n*n*4);for(let ch=0;ch<4;ch++){const f=new Float32Array(n*n);let a=1;for(let per=4+ch;per<=128;per*=2){const g=new Float32Array(per*per).map(()=>rnd());for(let j=0;j<n;j++)for(let i=0;i<n;i++){let x=i/n*per,y=j/n*per;const u=x|0,v=y|0;x-=u;y-=v;x=x*x*(3-2*x);y=y*y*(3-2*y);const u1=(u+1)%per,v1=(v+1)%per;f[j*n+i]+=a*mix(mix(g[v*per+u],g[v*per+u1],x),mix(g[v1*per+u],g[v1*per+u1],x),y)}a*=.52}
   let lo=1e9,hi=-1e9;for(const x of f){lo=min(lo,x);hi=max(hi,x)}for(let i=0;i<n*n;i++)d[i*4+ch]=(f[i]-lo)/(hi-lo)*255}G.noise=tex(n,n,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d,1,1,1)}
 const can=(s,f)=>{const c=document.createElement('canvas');c.width=c.height=s;f(c.getContext('2d'),s);return c};
 G.leaf=tex(0,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,can(128,(x,s)=>{x.fillStyle='#fff';for(let i=0;i<46;i++){const a=i*2.4,r=s*.40*sqrt(i/46);x.save();x.translate(s/2+cos(a)*r,s/2+sin(a)*r);x.rotate(a+rnd()*1.4-.7);x.beginPath();x.ellipse(0,0,s*.085,s*.045,0,0,7);x.fill();x.restore()}}),1,0,1);
 G.cloth=tex(0,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,can(512,(x,s)=>{x.fillStyle='#1f8a56';x.fillRect(0,0,s,s);x.strokeStyle='#f6f3e2';x.lineCap='round';x.lineWidth=11;const sp=(cx,cy,r,d,a0)=>{x.beginPath();for(let t=0;t<=1;t+=.03){const a=a0+d*t*9,q=r*(1-t*.92);x[t?'lineTo':'moveTo'](cx+cos(a)*q,cy+sin(a)*q)}x.stroke()};for(const ox of[-s,0,s])for(const oy of[-s,0,s]){sp(ox+120,oy+125,72,1,0);sp(ox+365,oy+125,72,-1,3.1);sp(ox+245,oy+300,72,1,1.5);sp(ox+490,oy+330,64,-1,0);sp(ox+110,oy+430,60,-1,2);sp(ox+365,oy+455,52,1,4)}}),1,1,1);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 [G.face,G.blink]=[0,1].map(shut=>tex(0,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,can(512,x=>{/* 1mあたり569px。中心は顔のまん中 */const C=256,ov=(X,Y,a,b,c,t=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,a,b,t,0,7);x.fill()};x.lineCap=x.lineJoin='round';
  const K='#1d1b1f';x.fillStyle=K;for(const s of[-1,1]){const X=q=>C+q*s;
   if(shut){x.strokeStyle=K;x.lineWidth=8;x.beginPath();x.moveTo(X(72),262);x.lineTo(X(112),262);x.stroke()}else{ov(X(92),260,19,20,K);ov(X(92)+6,252,5.5,5.5,'#fff')}
   x.fillStyle=K;x.beginPath();x.moveTo(X(60),205);x.lineTo(X(128),160);x.lineTo(X(138),181);x.lineTo(X(66),229);x.closePath();x.fill();
   x.beginPath();x.moveTo(X(19),303);x.quadraticCurveTo(X(17),322,X(27),326);x.bezierCurveTo(X(48),331,X(78),332,X(94),328);x.quadraticCurveTo(X(100),325,X(93),317);x.bezierCurveTo(X(74),303,X(48),297,X(27),297);x.quadraticCurveTo(X(20),297,X(19),303);x.fill()}
 }),1,0,1));gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 {gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const face=f=>tex(0,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,can(512,x=>{const C=256,K='#241a1e',ov=(X,Y,a,b,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,a,b,0,0,7);x.fill()};x.lineCap=x.lineJoin='round';f(x,C,K,ov)}),1,0,1);
  G.fOni=face((x,C,K,ov)=>{for(const s of[-1,1]){ov(C+88*s,250,36,38,'#fff');ov(C+80*s,254,17,19,K);ov(C+80*s+5,247,5,5,'#fff');x.strokeStyle=K;x.lineWidth=20;x.beginPath();x.moveTo(C+44*s,212);x.lineTo(C+124*s,186);x.stroke()}ov(C,292,20,14,'#0003');x.fillStyle=K;x.beginPath();x.moveTo(C-72,322);x.quadraticCurveTo(C,342,C+72,322);x.quadraticCurveTo(C+40,384,C,384);x.quadraticCurveTo(C-40,384,C-72,322);x.fill();x.fillStyle='#fff';for(const s of[-1,1]){x.beginPath();x.moveTo(C+30*s,331);x.lineTo(C+58*s,327);x.lineTo(C+46*s,300);x.fill()}ov(C,370,24,11,'#e8737a')});
  G.fHappy=face((x,C,K,ov)=>{for(const s of[-1,1]){ov(C+140*s,292,34,20,'#ff8a8a70');x.strokeStyle=K;x.lineWidth=13;x.beginPath();x.moveTo(C+86*s-34,262);x.quadraticCurveTo(C+86*s,222,C+86*s+34,262);x.stroke();x.lineWidth=16;x.beginPath();x.moveTo(C+58*s,196);x.quadraticCurveTo(C+90*s,176,C+124*s,190);x.stroke()}ov(C,290,18,12,'#0003');x.fillStyle=K;x.beginPath();x.moveTo(C-58,316);x.quadraticCurveTo(C,334,C+58,316);x.quadraticCurveTo(C+36,378,C,378);x.quadraticCurveTo(C-36,378,C-58,316);x.fill();x.fillStyle='#fff';for(const s of[-1,1]){x.beginPath();x.moveTo(C+24*s,325);x.lineTo(C+48*s,321);x.lineTo(C+38*s,346);x.fill()}ov(C,364,22,10,'#e8737a')});
  G.fBoss=face((x,C,K,ov)=>{for(const s of[-1,1]){ov(C+88*s,248,38,30,'#ffe98a');ov(C+80*s,250,13,18,'#c02a20');x.strokeStyle='#f3efe6';x.lineWidth=30;x.beginPath();x.moveTo(C+36*s,218);x.quadraticCurveTo(C+90*s,176,C+146*s,176);x.stroke()}ov(C,290,26,17,'#0004');x.fillStyle=K;x.beginPath();x.ellipse(C,336,70,24,0,0,7);x.fill();x.fillStyle='#fff';for(const s of[-1,1]){x.beginPath();x.moveTo(C+26*s,352);x.lineTo(C+58*s,348);x.lineTo(C+46*s,300);x.fill()}});
  G.fObake=face((x,C,K,ov)=>{for(const s of[-1,1]){ov(C+76*s,222,40,42,'#fff');ov(C+70*s,226,18,22,K);ov(C+76*s,217,6,7,'#fff');ov(C+132*s,280,26,15,'#ff8a6a90')}ov(C,312,82,30,'#5a1f2a')});
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
 /* ふろしきの柄 */G.cloths=[G.cloth,...[['#c8322c','#fff6e0'],['#e0a92c','#7a3a12'],['','#ffffff']].map(([a,b])=>tex(0,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,can(512,(x,s)=>{if(a){x.fillStyle=a;x.fillRect(0,0,s,s)}else{const g=x.createLinearGradient(0,0,s,0);['#ff6b6b','#ffb14d','#ffe45a','#62d26f','#4fb4f0','#a07af0','#ff6b6b'].forEach((c,i)=>g.addColorStop(i/6,c));x.fillStyle=g;x.fillRect(0,0,s,s)}x.strokeStyle=x.fillStyle=b;x.lineWidth=9;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=(i+.5+(j%2)*.5)%4*s/4,Y=(j+.5)*s/4;if(a==='#c8322c'){for(let q=0;q<5;q++){const t=q*2*PI/5-PI/2;x.beginPath();x.ellipse(X+cos(t)*22,Y+sin(t)*22,17,12,t,0,7);x.fill()}}else if(a){x.beginPath();for(let q=0;q<=6;q++)x[q?'lineTo':'moveTo'](X+cos(q*PI/3)*44,Y+sin(q*PI/3)*44);x.stroke();x.beginPath();x.arc(X,Y,16,0,7);x.fill()}else{x.beginPath();x.arc(X,Y,30,PI,0);x.stroke();x.beginPath();x.arc(X,Y,14,PI,0);x.stroke()}}}),1,1,1))];
 G.shad=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,G.shad);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1536,1536,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const[a,b]of[[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 G.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,G.shad,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 G.quad=vao([[buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),2,[[0,2]]]]);
 G.lod=[1,2,4].map(s=>{const n=64/s,v=[],ix=[],w=n+3;for(let j=-1;j<=n+1;j++)for(let i=-1;i<=n+1;i++)v.push(clamp(i,0,n)/n,clamp(j,0,n)/n,i<0||j<0||i>n||j>n?1:0);for(let j=0;j<n+2;j++)for(let i=0;i<n+2;i++){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,CN_*CN_*16,gl.DYNAMIC_DRAW);return{n:ix.length,ib,d:new Float32Array(CN_*CN_*4),c:0,vao:vao([[buf(new Float32Array(v)),3,[[0,3]]],[ib,4,[[1,4]],1]],buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER))}});
 const gi=(n,strip)=>{const d=new Float32Array(n*4).map(()=>rnd());return{n,c:strip.length/2,vao:vao([[buf(new Float32Array(strip)),2,[[0,2]]],[buf(d),4,[[1,4]],1]])}};
 G.g1=gi(26000,[-1,0,1,0,-.9,.45,.9,.45,0,1]);G.g2=gi(30000,[-1,0,1,0,0,1]);G.fl=gi(2600,[-1,0,1,0,-1,1,1,1]);
 const inst=(d,ix,n)=>{const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,n*24,gl.DYNAMIC_DRAW);return{n:ix.length,ib,c:0,d:new Float32Array(n*6),vao:vao([[buf(d),8,[[0,3],[1,3],[2,2]]],[ib,6,[[3,4],[4,2]],1]],buf(ix,gl.ELEMENT_ARRAY_BUFFER))}};
 G.tree=TREE.map(t=>({trunk:inst(...buildTrunk(t),1600),leaf:inst(...buildTree(t),1600),far:inst(...buildTree(t,1),1600),c0:hex(t.c[0]),c1:hex(t.c[1]),tr:hex(t.tr)}));
 {const m=Mesh();m.grid(11,8,(u,w)=>{const t=u*2*PI,p=w*PI,cx=sin(p)*cos(t),cz=sin(p)*sin(t),k=.72+.6*vn(cx*1.5+9,cz*1.5+cos(p)*2+9),q=[cx*k,cos(p)*k*.9+.2,cz*k];q.n=[0,cos(p),0];return q},'#9a9088');const o=[];for(let i=0;i<m.v.length;i+=11)o.push(...m.v.slice(i,i+6),0,0);G.rock=inst(new Float32Array(o),new Uint32Array(m.ix),450)}
 G.hero=buildHero(KAB[0],KIM[0]);G.sword=[0,1,2,3,4,5,6].map(buildSword);G.ped=buildPed();G.foe={red:buildOni({b:'#e2574c',v:'#f7b59c',h:'#3a2a2c',k:'#4a4652'}),blue:buildOni({b:'#4f86d8',v:'#bcd7f7',h:'#4b3a5c',k:'#4a4652'}),boss:buildOni({b:'#8a4bb5',v:'#d2b0e8',h:'#f3efe6',k:'#3a3340',boss:1}),obake:buildObake()};Object.assign(G.foe,{fred:buildOni({b:'#e2574c',v:'#f7b59c',h:'#3a2a2c',f:'#2f64b4'}),fblue:buildOni({b:'#4f86d8',v:'#bcd7f7',h:'#4b3a5c',f:'#c8322c'}),fgold:buildOni({b:'#e8a23c',v:'#ffe0a8',h:'#4a3020',f:'#3d7a4a'}),fboss:buildOni({b:'#8a4bb5',v:'#d2b0e8',h:'#f3efe6',f:'#2b3550',boss:1})});G.house=[0,1,2].map(buildHouse);G.taiko=buildTaiko();G.vsign=buildSign('#c8322c');G.gsign=['#3d9a5a','#e0708f','#7a4bb0'].map(c=>buildSign(c,1));G.flag=['#e8453c','#2f7fd0'].map(buildFlag);G.ring=buildRing();G.arena=buildArena();G.herb=buildHerb();G.camp=buildCamp();G.chest=buildChest();G.food=buildOnigiri();G.rod=buildRod();G.uki=buildUki();G.fish=FISH.map(buildFish);G.pl=[0,1,2,3].map(buildPlant);G.nabe=buildNabe();G.bowl=buildBowl();G.hoko=buildHoko();G.wood=cube('#9c6b3c','#5d3d22');G.door=cube('#c9a24a','#8be8ff',1);G.cubeB=cube('#3f78d8','#a8d4ff');G.cubeR=cube('#d8483f','#ffc0b0');G.lift=cube('#7f8f9a','#ffe08a');G.ball=buildBall();G.dish=[buildDish(0),buildDish(1)];G.cry=[buildCry('#ff6a5a'),buildCry('#5aa8ff'),buildCry('#7dffcf')];G.torch=[buildTorch(0),buildTorch(1)];G.altar=buildAltar();G.maga=['#c9964a','#ff6a3c','#ffd84a','#5ae0b4','#e07ad0','#fff3a8','#8fd8ff','#b79aff','#ff9f5a','#7fd6a0','#ffb0c4','#ffd0a0','#c4f0ff','#9a8cff','#ffe680'].map(buildMaga);G.cup=buildCup();G.orb=buildOrb();G.die=[0,1].map(l=>[1,2,3,4,5,6].map(n=>buildDie(n,l)));G.shr=['#5f8fe0','#9a6ae0','#48b8c8'].map(buildShroom);Object.assign(G.foe,{n0:buildOni({b:'#d8452a',v:'#ffb070',h:'#2a1a1a',k:'#ff8a2a',boss:1}),n1:buildOni({b:'#3f9a5a',v:'#c8ecb0',h:'#24402c',k:'#8fbf4a',boss:1}),n2:buildOni({b:'#e87aa4',v:'#ffe0ea',h:'#a83a6a',k:'#f2c84a',boss:1}),n3:buildOni({b:'#4a4f9a',v:'#b8c0f0',h:'#e8ecff',k:'#8a7ae0',boss:1}),kage:buildHero({a:'#3f3168',b:'#2c2250',b2:'#1f183a',f1:'#55428c',f2:'#9a6af0',f3:'#1f183a',g:'#b49cf0',co:'#8a72c8',hd:0,sk:'#8f7cb8'},{c:'#382c5c',o:'#7a50c0',h:'#1f183a'})});G.ice=cube('#a9dcf2','#f4fcff');G.slab=cube('#cfeefa');G.tl=[cube('#5f7390','#8fa6c4'),cube('#e8a63a','#fff0a8')];G.gho=cube('#9a86e0','#e8dcff');G.mir=buildMir();G.src=buildSrc('#ffe27a');G.rcv=[buildSrc('#5d6a74'),buildSrc('#fff0a0')];G.bell=BLC.map(buildBell);G.fan=buildFan();G.gate=buildTorii();G.drg=[buildDragon(0),buildDragon(1)];G.seg=[buildSeg(0),buildSeg(1)];G.portal=buildPortal();G.kaza=buildKaza();G.torii=buildTorii();G.yagura=buildYagura();G.onsen=buildOnsen();
 G.pd=new Float32Array(900*8);G.pb=buf(G.pd,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);G.pt=vao([[G.pb,8,[[0,4],[1,4]]]]);
 G.rd=new Float32Array(5000*8);G.rb=buf(G.rd,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);G.rib=vao([[G.rb,8,[[0,4],[1,4]]]]);
}
function terrTex(){const n8=new Uint8Array(W*W*4),m8=new Uint8Array(W*W*4),pw=new Map(),pt=(k,v)=>pw.set(k,max(pw.get(k)||0,v));/* 広場のまわりだけ土の道に */
 {const[x0,z0]=ARENA;for(let j=z0-17;j<=z0+17;j++)for(let i=x0-17;i<=x0+17;i++)pt((j+HALF)*W+i+HALF,1-ss(15.2,16.6,hypot(i-x0,j-z0)));for(const s of SPOT)for(let j=s[1]-8;j<=s[1]+8;j++)for(let i=s[0]-8;i<=s[0]+8;i++)pt((j+HALF)*W+i+HALF,.8*(1-ss(4,7,hypot(i-s[0],j-s[1]))))}
 const pn=[];/* 道の近く (16m ごと)。ゆらぎ 1.5m と道はば 3m より遠ければ、道の色は付かない */for(let j=0;j<97;j++)for(let i=0;i<97;i++){const x=i*16-HALF+8,z=j*16-HALF+8;pn.push(min(segd(x,z,PATH),segd(x,z,PATH2),segd(x,z,PATH3))<17)}
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){const k=j*W+i,a=i?i-1:0,b=i<N?i+1:N,c=j?j-1:0,d=j<N?j+1:N,gx=(hgt[j*W+b]-hgt[j*W+a])/(b-a),gz=(hgt[d*W+i]-hgt[c*W+i])/(d-c),l=1/sqrt(1+gx*gx+gz*gz);
  n8[k*4]=(-gx*l*.5+.5)*255;n8[k*4+1]=(-gz*l*.5+.5)*255;n8[k*4+2]=clamp((hgt[k]+12)/24,0,1)*255;n8[k*4+3]=255;
  const x=i-HALF,z=j-HALF;let p=0;if(x>-215&&x<225&&z>-110&&z<215&&hgt[k]>1&&pn[(j>>4)*97+(i>>4)]){const w=(vn(x*.12,z*.12)-.5)*3;p=1-ss(1.2,3,min(segd(x+w,z-w,PATH),segd(x+w,z-w,PATH2),segd(x+w,z-w,PATH3)))}
  const q=pw.get(k);if(q>p)p=q;
  const e=5,av=(hgt[j*W+(i<e?0:i-e)]+hgt[j*W+(i>N-e?N:i+e)]+hgt[(j<e?0:j-e)*W+i]+hgt[(j>N-e?N:j+e)*W+i])/4;
  m8[k*4]=p*255;m8[k*4+2]=tmask[k]*255;m8[k*4+1]=clamp(1-(av-hgt[k])*.22,0,1)*255;m8[k*4+3]=255}
 G.h=tex(W,W,gl.R32F,gl.RED,gl.FLOAT,hgt,0,0,0);G.n=tex(W,W,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,n8,1,0,0);G.m=tex(W,W,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m8,1,0,0)}

/* ───────── 音 ───────── */
let AC=null,rnG,out,rev,windG,windF,slG,slF,mute=false;
function audio(){if(AC){AC.state!=='running'&&AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=mute?0:.8;out.connect(AC.destination);
 const L=AC.sampleRate*3,ir=AC.createBuffer(2,L,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(random()*2-1)*(1-i/L)**2.6}rev=AC.createConvolver();rev.buffer=ir;const rg=AC.createGain();rg.gain.value=.35;rev.connect(rg).connect(out);
 const nb=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=b*.96+(random()*2-1)*.04;d[i]=b*7}for(let i=0;i<4000;i++)d[i]=mix(d[d.length-4000+i],d[i],i/4000);
 const nz=(f,q)=>{const s=AC.createBufferSource(),g=AC.createGain(),l=AC.createBiquadFilter();s.buffer=nb;s.loop=true;l.type='bandpass';l.frequency.value=f;l.Q.value=q;g.gain.value=0;s.connect(l).connect(g).connect(out);s.start(0,random()*3);return[g,l]};[windG,windF]=nz(420,.5);[slG,slF]=nz(1500,.6);[rnG]=nz(2600,.25)}catch(e){AC=null}}
function note(f,t=0,v=.12,len=2.2,type=0){if(!AC)return;const T0=AC.currentTime+t,g=AC.createGain();g.gain.setValueAtTime(0,T0);g.gain.linearRampToValueAtTime(v,T0+.008);g.gain.exponentialRampToValueAtTime(.0004,T0+len);g.connect(out);g.connect(rev);
 for(const[m,a]of type?[[1,1],[2.76,.35],[5.4,.12]]:[[1,1],[2,.32],[3,.13],[4.02,.05]]){const o=AC.createOscillator(),q=AC.createGain();o.frequency.value=f*m;q.gain.value=a;o.connect(q).connect(g);o.start(T0);o.stop(T0+len)}}
function puff(f0,f1,len,v){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out);o.start();o.stop(t+len)}
const SC=[0,2,4,7,9,12,14,16,19,21];let nextM=3;
function music(dt){if(!AC)return;if(fightT>0||run&&run.cd<=0||fest){beat-=dt;if(beat<=0){beat+=fightT>0?.21:run?.17:.25;bi=(bi+1)%16;const h='x..xx.x.x..xxxx.'[bi],b=bossOn;if(h==='x')puff(b?92:112,46,.20,.26);if(bi%8===4)swish(2200,.05,.05);if(bi%4===0&&random()<.6)note((b?146.8:164.8)*2**(((fightT>0?[0,1,5,7,8,12]:[0,2,4,7,9,12])[floor(random()*6)])/12),0,.06,.7,1)}nextM=2;return}
 nextM-=dt;if(nextM>0)return;nextM=4+random()*6;const n=1+floor(random()*4);let k=floor(random()*7),t=0;const r=D.night>.5?196:220;if(random()<.5)note(r/2*2**(SC[k%5]/12),0,.06,4.5);for(let i=0;i<n;i++){note(r*2*2**(SC[k]/12),t,.055+random()*.025,3.6);t+=[.28,.42,.56,.84][floor(random()*4)];k=clamp(k+floor(random()*5)-2,0,9)}}

/* ───────── 時間と光 ───────── */
const KEY=[/* 時, 空の上, 空の下, 日光, かげ */
 [0,[.05,.09,.24],[.17,.26,.46],[.26,.33,.52],[.25,.31,.50]],[4.6,[.08,.13,.32],[.32,.36,.55],[.26,.32,.50],[.28,.33,.50]],[5.8,[.30,.46,.72],[1,.74,.58],[.72,.46,.30],[.46,.46,.58]],
 [7.5,[.24,.54,.86],[.80,.90,.93],[.68,.60,.46],[.50,.56,.66]],[12,[.19,.50,.87],[.74,.89,.96],[.68,.64,.54],[.52,.59,.70]],[16,[.23,.50,.82],[.88,.89,.84],[.72,.60,.42],[.50,.55,.66]],
 [18,[.33,.38,.66],[1,.66,.42],[.82,.44,.22],[.45,.42,.56]],[19.2,[.13,.16,.38],[.60,.42,.52],[.30,.30,.44],[.33,.35,.52]],[20.5,[.05,.09,.24],[.17,.26,.46],[.26,.33,.52],[.25,.31,.50]],[24,[.05,.09,.24],[.17,.26,.46],[.26,.33,.52],[.25,.31,.50]]];
const D={h:8.2,night:0,sun:[0,1,0]};
function day(){const mo=!room&&play?ss(150,95,hypot(hero.p[0]+650,hero.p[2]-650)):0,h=mo>0?mix(D.h<9?D.h+24:D.h,22.5,mo)%24:D.h;let i=0;while(KEY[i+1][0]<h)i++;const a=KEY[i],b=KEY[i+1],t=(h-a[0])/(b[0]-a[0]),m=k=>a[k].map((x,j)=>mix(x,b[k][j],t));D.top=m(1);D.hor=m(2);D.sunc=m(3);D.amb=m(4);D.night=max(ss(18.6,20,h),1-ss(4.6,5.6,h));
 const isM=h<5.1||h>19;let q=isM?((h+24-19)%24)/10.1:(h-5.1)/13.9;q=clamp(q,0,1);const e=PI*q,s=max(.16,sin(e));D.sun=norm([cos(e)*.95+.1,s*.95+.06,.42]);
 const f=min(ss(0,.05,q),ss(1,.95,q));D.sunc=D.sunc.map(x=>x*f);if(!room)skyMood();if(dress){D.sun=norm([sin(dress.Y+.55),.85,cos(dress.Y+.55)]);D.sunc=[.68,.64,.55];D.amb=[.53,.58,.68]}if(!room&&foes.some(e=>e.nu===4)){D.amb=[.50,.48,.66];D.sunc=[.34,.34,.48];D.hor=[.34,.28,.52];D.top=[.10,.08,.24]}if(!room);else if(room.c.boss){D.night=0;D.sun=norm([.3,.9,.32]);D.top=[.16,.15,.30];D.hor=[.42,.38,.55];D.sunc=[.42,.40,.42];D.amb=[.50,.50,.64];if(W_.fl>0)D.amb=D.amb.map(x=>x+W_.fl*.5)}else{D.night=0;D.sun=norm([.38,.86,.34]);D.top=[.05,.10,.18];D.hor=room.c.sky;D.sunc=[.56,.55,.50];D.amb=[.46,.52,.62]}}

/* ───────── おすべり侍 ───────── */
const hero={p:[0,0,218],v:[0,0,0],yaw:0,st:'ground',sta:100,smax:100,tired:false,n:[0,1,0],t:0,ph:0,col:null,leap:0,slT:0,cl:0,air:0,up:0,face:0};
const FAR=1.22;/* 侍からカメラまでの遠さ。1 = アーティファクトと同じ */
const cam={yaw:0,pitch:.16,d:9.2*FAR,p:[0,60,230],free:0,shake:0,t:null};
const inp={x:0,y:0,m:0,jump:0,slide:0,atk:0,hold:0};
let play=false,paused=false,time=0,won=false;
/* 記録は共通の殻 (shell.js) の置き場 kakugawari:osuberijima に。無い名前は null (アーティファクトの localStorage と同じ返し方) */
const rec=Shell.createStore({app:APP.id}),store=(k,v)=>{const a=rec.data.app;if(v===undefined)return typeof a[k]==='string'?a[k]:null;a[k]=String(v);rec.save()};
/* 画面の大きさは innerHeight ではなく、キャンバスが実際に占めている大きさ (ホーム画面から開いたとき食い違うことがある) */
let SW=430,SH=932;const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(w>=1&&h>=1){SW=w;SH=h}};fit();
let sayT=0,tipT=0,bigT=0;const tipped={};
function say(s,t=1.6){$('say').textContent=s;$('say').style.opacity=1;sayT=t}
function tip(k,s,t=5){if(tipped[k])return;tipped[k]=1;$('tip').textContent=s;$('tip').style.opacity=1;tipT=t}
function big(a,b,t=3.4){$('big').innerHTML='';$('big').append(a);const s=document.createElement('small');s.textContent=b;$('big').append(s);$('big').style.opacity=1;bigT=t}
function floorAt(x,z,y){if(room)return[roomTop(x,z,y+.25),null];let h=H(x,z),c=null;for(const q of near(x,z))if(y>=q.top-.5&&q.top>h&&hypot(x-q.x,z-q.z)<q.tr){h=q.top;c=q}return[h,c]}
const parts=[];function spark(x,y,z,vx,vy,vz,s,life,c,a=.9,g=6){if(parts.length<420)parts.push({x,y,z,vx,vy,vz,s,l:life,L:life,c,a,g})}
function burst(n,c,sp=4,g=6){const p=hero.p;for(let i=0;i<n;i++){const a=random()*6.28,r=random()*sp;spark(p[0]+cos(a)*.3,p[1]+.15,p[2]+sin(a)*.3,cos(a)*r,random()*sp*.7+1,sin(a)*r,.16+random()*.18,.5+random()*.5,c,.9,g)}}
function setSt(s){if(hero.st===s)return;if(s!=='air')hero.plunge=0;hero.st=s;hero.t=0;if(s==='glide'){puff(180,420,.18,.16);hero.up=0;G.trail=[]}label()}
function label(){const s=hero.st,j={ground:'とぶ',swim:'とぶ',slide:'とぶ',air:'ひろげる',glide:'とじる',climb:'とびつく',ride:'おりる'}[s],a=fi?{cast:'それっ',wait:'あわせる',bite:'いまだ！',reel:'まく',got:'やった！'}[fi.st]:s==='ride'?'ほえる':hero.jst?'めった斬り':ctx?ctx.n:'こうげき';if($('ba').textContent!==a)$('ba').textContent=a;$('ba').style.background=fi?fi.st==='bite'?'#e8a020':'#2f7fd0e6':hero.jst?'#e09a1cf0':ctx&&s==='ground'?'#2f9a5ce6':'';if($('bj').textContent!==j)$('bj').textContent=j;const b=fi?'やめる':s==='climb'?'はなす':s==='ride'?'はやく':s==='ground'&&fightT>0?'よける':'おすべり';$('ba').className=s==='climb'||s==='swim'?'dim':'';if($('bs').textContent!==b)$('bs').textContent=b;$('bj').className=fi?'dim':'';$('bs').className=s==='air'||s==='glide'||s==='swim'?'dim':''}
function use(x){hero.sta-=buff.sta>0?x*.5:x;if(hero.sta<=0){hero.sta=0;hero.tired=true;return false}return true}
function tryClimb(wx,wz,wm,g,h){if(room)return false;/* 地形の崖をつかむ */
 if(hero.tired||wm<.25)return false;const l=hypot(...g);if(l<1.25)return false;const ux=g[0]/l,uz=g[1]/l;if(wx*ux+wz*uz<.35)return false;if(H(hero.p[0]+ux*1.3,hero.p[2]+uz*1.3)-h<1.15)return false;
 hero.col=null;hero.v=[0,0,0];setSt('climb');hero.yaw=atan2(-ux,-uz);tip('climb','つかまった！ 上にすすむと のぼれる');return true}
function land(vy){if(hero.plunge)return;const p=hero.p;if(vy<-5){burst(vy<-16?18:8,[.93,.95,.8]);puff(170,60,.16,.25);cam.shake=min(.35,-vy*.012);hero.sq=min(.45,-vy*.02)}if(vy<-24)say('ぽよん！')}
function step(dt){if(run&&run.cd>0){inp.jump=inp.slide=inp.atk=0;return}
 const o=hero,p=o.p,v=o.v;o.t+=dt;
 const cy=cos(cam.yaw),sy=sin(cam.yaw);let wx=(cy*inp.x-sy*inp.y),wz=(-sy*inp.x-cy*inp.y);let wm=inp.m;if(wm>.01){const l=hypot(wx,wz)||1;wx/=l;wz/=l}else wx=wz=0;
 let J=inp.jump,SL=inp.slide;const AT=inp.atk;inp.jump=inp.slide=inp.atk=0;let rest=false;
 o.inv=max(0,(o.inv||0)-dt);o.fl=max(0,(o.fl||0)-dt);o.draw=max(0,(o.draw||0)-dt);
 if(o.dead){wx=wz=wm=0;J=SL=0;o.v[0]*=exp(-dt*6);o.v[2]*=exp(-dt*6)}
 else if(AT){if(ctx&&o.st==='ground'&&!o.atk&&!trans){const c=ctx;ctx=null;inp.hold=0;c.fn();return}if(o.jst&&(o.st==='ground'||o.st==='slide')&&rushStart()){}else if(o.st==='ground'){if(!o.atk)atkStart(0);else o.atk.next=1}else if(o.st==='slide'){o.v[1]=0;setSt('ground');atkStart(2)}else if((o.st==='air'||o.st==='glide')&&!o.plunge&&p[1]-H(p[0],p[2])>1.1){setSt('air');o.plunge=1;o.draw=3;v[0]*=.3;v[2]*=.3;v[1]=5;o.t=0;say('とりゃあ！',.9);swish(500,.22,.12)}}
 if(o.atk){const a=o.atk;a.t+=dt;if(o.st!=='ground'){o.atk=null}else if(a.n===5){wx=wz=wm=0;J=SL=0;rushStep(a,dt)}else if(a.n>2){wm*=.6;J=SL=0;spinStep(a,dt)}else{wx=wz=wm=0;const e=a.e;if(e&&!e.gone){const dx=e.x-p[0],dz=e.z-p[2],d=hypot(dx,dz)||1;o.yaw+=angd(o.yaw,atan2(-dx,-dz))*min(1,dt*18);if(a.t<.17&&d>1.35+e.s*.4){wx=dx/d;wz=dz/d;wm=1}}else if(a.t<.12&&!room){wx=-sin(o.yaw);wz=-cos(o.yaw);wm=.5}
   if(a.t>.06&&a.t<.24)strike(a);if(J||SL){o.atk=null}else if(a.t>[.27,.27,.50][a.n]){if(a.next&&a.n<2)atkStart(a.n+1);else if(a.t>[.36,.36,.78][a.n]){o.atk=null}}}}
 if(o.st==='ground'&&!o.atk&&!o.dead&&inp.hold&&!o.tired&&!run&&!fi){const c0=o.chg||0;o.chg=c0+dt;if(o.chg>.1){o.draw=max(o.draw,.5);wm*=.5}for(const[i,t]of[[0,CHG[0]],[1,CHG[1]]])if(c0<t&&o.chg>=t){puff(i?700:500,i?1500:900,.16,.16);note(i?1047:784,0,.08,.7,1);burst(i?16:8,i?[1,.85,.4]:[1,1,1],3.5,1)}if(o.chg>CHG[0]&&random()<dt*40){const a=random()*6.28;spark(p[0]+cos(a)*1.3,p[1]+.2,p[2]+sin(a)*1.3,-cos(a)*2,1.5+random()*2,-sin(a)*2,.12+random()*.1,.45,o.chg>CHG[1]?[1,.82,.35]:[.8,.95,1],1,0)}}
 else if(o.chg){const c=o.chg;o.chg=0;if(!inp.hold&&c>=CHG[0]&&o.st==='ground'&&!o.atk&&!o.dead)spin(c>=CHG[1]?4:3)}
 const turn=(k)=>{if(wm>.1)o.yaw+=angd(o.yaw,atan2(-wx,-wz))*min(1,k*dt)};
 const collide=()=>{if(room){roomPush(p,.36,1.5);return false}for(const c of near(p[0],p[2])){const dx=p[0]-c.x,dz=p[2]-c.z,d=hypot(dx,dz)||.01,R=c.r+.32;if(d<R&&p[1]<c.top-.5&&p[1]>c.y-3){
   if(c.climb&&!o.tired&&wm>.3&&(wx*-dx+wz*-dz)/d>.5&&o.st!=='slide'){o.col=c;o.ang=atan2(dz,dx);v[0]=v[1]=v[2]=0;setSt('climb');tip('climb','つかまった！ 上にすすむと のぼれる');return true}
   p[0]=c.x+dx/d*R;p[2]=c.z+dz/d*R}}return false};
 if(o.st==='ride'){rideStep(dt,J,SL,AT);return}
 if(o.st==='ground'){
  const sp=wm<.05?0:mix(1.8,(has(2)&&!o.atk?9.2:7.6)*(buff.spd>0?1.22:1),ss(.1,.95,wm)),k=min(1,dt*(sp?9:13));v[0]+=(wx*sp-v[0])*k;v[2]+=(wz*sp-v[2])*k;turn(12);
  const g0=grad(p[0],p[2]),h0=p[1],nx=p[0]+v[0]*dt,nz=p[2]+v[2]*dt;
  if(p[1]<H(p[0],p[2])+.3&&!o.atk&&tryClimb(wx,wz,wm,g0,H(p[0],p[2])))return;
  p[0]=nx;p[2]=nz;if(collide())return;
  const[h,c]=floorAt(p[0],p[2],h0+.3);o.on=c;const dh=h-h0;
  if(!c&&dh>0&&dh/(hypot(v[0],v[2])*dt+.001)>1.7){p[0]-=v[0]*dt;p[2]-=v[2]*dt;v[0]*=.5;v[2]*=.5}
  else if(dh<-max(.25,hypot(v[0],v[2])*dt*1.7)){v[1]=0;setSt('air');o.y0=p[1]}
  else p[1]=c?h:mix(h0,h,min(1,dt*30));
  if(p[1]<h)p[1]=h;
  rest=true;
  if(J){v[1]=8.2;setSt('air');o.y0=p[1];puff(260,520,.14,.16);burst(5,[.9,.95,.75])}
  else if(SL){const nf=foeNear(10)||room&&room.dr&&!room.dr.win;if(inp.m>.2&&nf){const l=hypot(cy*inp.x-sy*inp.y,sy*inp.x+cy*inp.y)||1;o.yaw=atan2(-(cy*inp.x-sy*inp.y)/l,(sy*inp.x+cy*inp.y)/l);o.v=[0,0,0]}o.dodge=nf?1:0;slideStart();if(o.dodge){o.v[0]=-sin(o.yaw)*11;o.v[2]=-cos(o.yaw)*11}}
  if(p[1]<-.55&&H(p[0],p[2])<-.7){setSt('swim');burst(12,[.85,.97,1])}
 }else if(o.st==='air'){
  if(o.plunge){v[1]=o.t<.16?2:-26}else v[1]=max(v[1]-21*dt,-42);const ac=min(1,dt*2.2);if(wm>.1){v[0]+=(wx*7*wm-v[0])*ac;v[2]+=(wz*7*wm-v[2])*ac;turn(7)}
  p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt;if(collide())return;
  const[h,c]=floorAt(p[0],p[2],p[1]-v[1]*dt+.2);
  if(h<-.7&&p[1]<-.6){p[1]=-.6;burst(26,[.85,.97,1],6);puff(300,90,.3,.25);v[1]=0;setSt('swim')}
  else if(p[1]<=h){const vy=v[1];p[1]=h;const g=c?[0,0]:grad(p[0],p[2]);if(!c&&ny(g)<.6){if(o.plunge&&o.t>1)o.plunge=0;if(!o.plunge&&tryClimb(wx,wz,max(wm,.01),g,h))return;/* 崖をすべり落ちる */const l=hypot(...g);v[0]=mix(v[0],-g[0]/l*6,.2);v[2]=mix(v[2],-g[1]/l*6,.2);v[1]=max(vy,-14)}
   else{const pl=o.plunge;if(!pl)land(vy);setSt('ground');v[1]=0;if(pl)slam()}}
  if(J&&!o.plunge){if(room&&!room.wind)say('風がなくて 広がらぬ',1.2);else if(o.tired)say('つかれたでござる…');else{setSt('glide');if(!win)tip('glide','みどりの輪が なくなる前に おりよう')}}
  if(p[1]-H(p[0],p[2])>6&&v[1]<-7&&o.st==='air')tip('open','もう一度おすと ふろしきが広がる');
 }else if(o.st==='glide'){
  let up=0;for(const[x,z,b,hh]of winds()){const d=hypot(p[0]-x,p[2]-z)*(room?2.2:1);if(d<10&&p[1]<b+hh&&p[1]>b-2){up=max(up,(1-ss(7,10,d))*(1-ss(b+hh*.8,b+hh,p[1])));if(d>1){p[0]-=(p[0]-x)/d*up*1.8*dt;p[2]-=(p[2]-z)/d*up*1.8*dt}}}
  if(up>.1&&!o.up){o.up=1;puff(240,620,.5,.12)}if(up<=.1)o.up=0;
  turn(2.6);const fs=mix(5.5,11.5,wm)*(1-.45*min(1,up*1.6)),fx=-sin(o.yaw),fz=-cos(o.yaw),k=min(1,dt*1.7);v[0]+=(fx*fs-v[0])*k;v[2]+=(fz*fs-v[2])*k;v[1]+=((up>.1?9.5*up:-1.75)-v[1])*min(1,dt*(up>.1?2.2:5));
  o.bank=mix(o.bank||0,wm>.1?clamp(angd(o.yaw,atan2(-wx,-wz)),-1,1)*.5:0,min(1,dt*4));
  p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt;if(collide())return;const[h,c]=floorAt(p[0],p[2],p[1]+.2);
  if(h<-.7&&p[1]<-.6){p[1]=-.6;burst(16,[.85,.97,1]);setSt('swim')}
  else if(p[1]<=h){p[1]=h;const g=c?[0,0]:grad(p[0],p[2]);if(!c&&ny(g)<.6){if(tryClimb(wx,wz,max(wm,.01),g,h))return;const l=hypot(...g);v[0]-=g[0]/l*30*dt;v[2]-=g[1]/l*30*dt}else{setSt('ground');land(-6)}}
  if(!use((up>.1||win?win?0:1:has(3)?2.3:4.3)*dt)){setSt('air');say('手が…！')}else if(J||SL){setSt('air');v[1]=min(v[1],0)}
 }else if(o.st==='climb'){
  const up=inp.y*wm/(hypot(inp.x,inp.y)||1),sd=inp.x*wm/(hypot(inp.x,inp.y)||1);if(J&&o.leap<=0&&!o.tired){o.leap=.32;use(9);o.lx=wm>.2?sd:0;o.ly=wm>.2?up:1;puff(230,460,.13,.15)}
  if(W_.rain>.5&&o.leap<=0&&wm>.2){o.slip=(o.slip||0)+dt;if(o.slip>2.7){o.slip=0;o.leap=.26;o.lx=0;o.ly=-.55;say('つるっ！',.7);puff(700,300,.14,.12)}}let vu=up*3,vs=sd*2.6;if(o.leap>0){o.leap-=dt;vu=o.ly*10.5;vs=o.lx*8}const mv=hypot(vu,vs);o.ph+=mv*dt*2.6;
  if(SL||!use(mv>.1?3.7*dt*min(1,mv/3):0)){const f=[-sin(o.yaw),-cos(o.yaw)];p[0]-=f[0]*.9;p[2]-=f[1]*.9;v[0]=-f[0]*3.5;v[2]=-f[1]*3.5;v[1]=1.5;p[1]+=.3;o.col=null;setSt('air');if(o.tired)say('手が…！');return}
  if(o.col){const c=o.col,R=c.r+.3;o.ang-=vs*dt/R;p[1]+=vu*dt;p[0]=c.x+cos(o.ang)*R;p[2]=c.z+sin(o.ang)*R;o.yaw=atan2(cos(o.ang),sin(o.ang));o.n=[cos(o.ang),0,sin(o.ang)];
   if(p[1]>=c.top-.1){p[1]=c.top;const q=min(c.tr*.6,max(0,c.r-.6));p[0]=c.x+cos(o.ang)*q;p[2]=c.z+sin(o.ang)*q;o.col=null;v[0]=v[1]=v[2]=0;setSt('ground');puff(300,520,.12,.12)}
   else if(p[1]<=H(p[0],p[2])){p[1]=H(p[0],p[2]);o.col=null;setSt('ground')}}
  else{const g=grad(p[0],p[2]),l=hypot(...g)||.01,ux=g[0]/l,uz=g[1]/l,q=1/sqrt(1+l*l);p[0]+=(ux*vu*q-uz*vs)*dt;p[2]+=(uz*vu*q+ux*vs)*dt;p[1]=H(p[0],p[2]);o.yaw+=angd(o.yaw,atan2(-ux,-uz))*min(1,dt*10);const n=norm([-g[0],1,-g[1]]);o.n=o.n.map((x,i)=>mix(x,n[i],min(1,dt*10)));
   if(l<1.02||p[1]<-.4){v[0]=ux*2*up;v[2]=uz*2*up;v[1]=0;setSt('ground')}}
 }else if(o.st==='slide'){
  if(o.sy===undefined)o.sy=0;const g=grad(p[0],p[2]),q=ny(g),spd=hypot(v[0],v[2]);const onG=p[1]<=H(p[0],p[2])+.06;
  if(onG){v[0]-=g[0]*q*q*30*dt;v[2]-=g[1]*q*q*30*dt;const f=exp(-dt*(.16+spd*.012)*(1-.55*(run?0:W_.rain)));v[0]*=f;v[2]*=f}
  if(wm>.1&&spd>1){const a=atan2(-v[0],-v[2]),d=angd(a,atan2(-wx,-wz)),na=a+clamp(d,-1,1)*min(1,dt*(onG?2.6:1)),s=spd*(1-abs(d)*.12*dt);v[0]=-sin(na)*s;v[2]=-cos(na)*s}
  const s2=hypot(v[0],v[2]);const cap=(run?23.5:27+7*W_.rain)+(allMedal()?3:0);if(s2>cap){v[0]*=cap/s2;v[2]*=cap/s2}if(s2>.5)o.yaw+=angd(o.yaw,atan2(-v[0],-v[2]))*min(1,dt*10);
  const px=p[0],pz=p[2],y0=p[1];p[0]+=v[0]*dt;p[2]+=v[2]*dt;collide();const h=floorAt(p[0],p[2],y0+.4)[0];
  if(onG){const gy=(h-y0)/dt;if(gy<o.sy-9*dt-2.2&&s2>6){p[1]=y0+o.sy*dt}else{p[1]=h;o.sy=clamp(gy,-26,12)}}else{o.sy-=19*dt;p[1]+=o.sy*dt;o.slA=(o.slA||0)+dt;if(p[1]<=h){if(o.sy<-7)burst(12,[.7,.86,.4]);p[1]=h;o.sy=0}}
  const up=(h-y0)/(s2*dt+.001);if(onG&&up>1.5){p[0]=px;p[2]=pz;p[1]=H(px,pz);v[0]*=-.2;v[2]*=-.2;setSt('ground')}
  if(onG&&s2>3&&random()<dt*45)spark(p[0]+random()*.6-.3,p[1]+.1,p[2]+random()*.6-.3,-v[0]*.1+random()*2-1,1.5+random()*2.5,-v[2]*.1+random()*2-1,.1+random()*.14,.6,p[1]<2.4?[.95,.88,.7]:p[1]>130?[1,1,1]:[.62,.8,.32]);
  rest=true;if(h<-.7&&p[1]<-.5){p[1]=-.6;burst(26,[.85,.97,1],7);v[0]*=.5;v[2]*=.5;setSt('swim')}
  else if(J){v[1]=max(0,o.sy)+8.5;setSt('air');puff(260,560,.14,.16)}else if((SL&&o.t>.3)||(onG&&(s2<1.6||o.dodge&&hypot(...g)<.28)&&o.t>.5)){v[1]=0;setSt(onG?'ground':'air')}
 }else if(o.st==='swim'){
  const k=min(1,dt*3);v[0]+=(wx*4.4*wm-v[0])*k;v[2]+=(wz*4.4*wm-v[2])*k;turn(6);p[0]+=v[0]*dt;p[2]+=v[2]*dt;p[1]=-.6+.06*sin(time*2.4);collide();rest=true;if(J){v[1]=8;p[1]=.1;setSt('air');burst(12,[.85,.97,1])}else if(H(p[0],p[2])>-.6){p[1]=H(p[0],p[2]);setSt('ground')}
  if(H(p[0],p[2])>.4&&p[1]<0)p[1]=H(p[0],p[2]);
 }
 const R=hypot(p[0],p[2]);if(max(abs(p[0]),abs(p[2]))>754){p[0]=clamp(p[0],-754,754);p[2]=clamp(p[2],-754,754);tip('edge','これより先は 海がひろすぎる')}
 if(rest){o.sta=min(o.smax,o.sta+dt*42);if(o.sta>=o.smax*.35)o.tired=false}
}
function slideStart(q){const o=hero,g=grad(o.p[0],o.p[2]),s=hypot(o.v[0],o.v[2]);let dx=-sin(o.yaw),dz=-cos(o.yaw);if(s<2&&hypot(...g)>.25){const l=hypot(...g);dx=-g[0]/l;dz=-g[1]/l}const b=max(s,q?s:8.5);o.v[0]=dx*b;o.v[2]=dz*b;o.sy=0;setSt('slide');if(!q){say('お滑りいたす！');puff(200,700,.22,.16)}}

/* 風車 */
function got(){return KAZA.filter(k=>k.got).length}
function count(){const n=got();$('num').textContent=n+' / '+KAZA.length;hero.smax=100+25*floor(n/3)+(VQ.q[2]===2?25:0)+(has(8)?25:0)+(has(10)?25:0);CHG[0]=has(5)?.28:.45;CHG[1]=has(5)?.72:1.15;const h=hpMax(),f4=floor(n/4);if(play&&count.h!==undefined&&f4>count.h){hero.hp=h;setTimeout(()=>tip('hk'+n,'風車 4本で ハートが ひとつ ふえた！',4),5200)}count.h=f4}
function kaza(dt){for(const k of KAZA){k.spin+=((k.got||win?9:.5)-k.spin)*min(1,dt*(k.got?1.5:1));k.a+=k.spin*dt;const d=hypot(k.p[0]-hero.p[0],k.p[2]-hero.p[2]);
  if(play&&!k.got&&d<2.4&&abs(k.p[1]-hero.p[1])<3.2){k.got=true;k.spin=26;const n=got();count();store('got',KAZA.map(q=>q.got?1:0).join(''));[0,4,7,12].forEach((s,i)=>note(523*2**(s/12),i*.09,.13,2,1));for(let i=0;i<34;i++){const a=random()*6.28;spark(k.p[0],k.p[1]+2.2,k.p[2],cos(a)*random()*6,random()*6,sin(a)*random()*6,.18+random()*.2,1.2,hex(BL8[i%4]),1,3)}
   const last=n===KAZA.length,up=n%3===0;if(up)hero.sta=hero.smax;pend={k,t:0,last,n,txt:last?['島じゅうの風車がまわった！','あっぱれ、おすべり侍']:up?['がんばりゲージが ふえた','もっと高く、もっと遠くへ']:[`風車 ${n}本め`,`のこり ${KAZA.length-n}本`]}}}
 if(pend&&!cine){pend.t+=dt;const d=hypot(pend.k.p[0]-hero.p[0],pend.k.p[2]-hero.p[2]);if(hero.st==='ground'&&d<5&&!hero.dead&&!hero.atk&&(fightT<=0||pend.t>1.2))startCine(pend);else if(pend.t>3){big(...pend.txt);pend=null}}}
/* 決めポーズ: [左腕, 右腕, 左ひらき, 右ひらき], [左足, 右足], [前傾, 横傾き], [頭の上下, 頭の向き] */
let pend=null,cine=null;
const MIE=[{s:'風車、見つけたり！',A:[-.35,2.9,.8,.85],L:[.0,.0],R:[.06,-.07],h:[.1,0]},
 {s:'いざ、参る！',A:[1.35,2.6,.75,1.0],L:[.55,-.35],R:[-.10,.10],h:[-.05,.22]},
 {s:'絶景でござる！',A:[2.9,2.9,.9,.9],L:[-.12,-.12],R:[.10,0],h:[.12,0]},
 {s:'つぎはどこじゃ！',A:[2.6,-.5,.95,.7],L:[-.3,.5],R:[-.06,.08],h:[.06,-.18]}];
function startCine(q){const o=hero,k=q.k.p;pend=null;o.v=[0,0,0];sayT=0;$('say').style.opacity=0;
 let dx=o.p[0]-k[0],dz=o.p[2]-k[2],l=hypot(dx,dz);if(l<.25){dx=sin(cam.yaw);dz=cos(cam.yaw);l=1}dx/=l;dz/=l;
 /* 風車に近すぎたら、少しはなれて立つ */const nx=k[0]+dx*1.35,nz=k[2]+dz*1.35,[f]=floorAt(nx,nz,o.p[1]+.4),to=l<1.35&&abs(f-o.p[1])<.5?[nx,f,nz]:[...o.p];
 /* 風車を背に、さえぎるものがない向きをさがす */const a0=atan2(dx,dz);let Y=a0+.32;for(const e of[.32,-.32,.8,-.8,1.4,-1.4,2.1,-2.1,PI]){const y=a0+e;let ok=1;for(let i=1;i<=9;i++){const x=to[0]+sin(y)*i*.55,z=to[2]+cos(y)*i*.55;if(H(x,z)>to[1]+1||near(x,z).some(c=>c.y<to[1]+2&&c.top>to[1]+.6&&hypot(x-c.x,z-c.z)<c.tr+.3))ok=0}if(ok){Y=y;break}}
 if(o.on&&o.on.r===2.35)Y=Math.round(Y/(PI/2))*PI/2;/* やぐらの柱をよける */
 cine={t:0,q,Y,to,from:[...o.p],S:{yaw:cam.yaw,pitch:cam.pitch,d:cam.d,hy:o.yaw},m:q.say?{...MIE[1],s:q.say}:q.last?MIE[2]:MIE[(q.n-1)%MIE.length],end:q.last?4.8:3.1,e:0,hop:0,on:false};$('hud').classList.add('cine')}
function endCine(){if(!cine)return;cam.yaw=cine.S.yaw;cam.pitch=cine.S.pitch;cam.d=cine.S.d;cam.free=.6;cine=null;$('hud').classList.remove('cine')}
function skipCine(){if(cine&&cine.t>.9&&cine.t<cine.end)cine.t=cine.end}
function stepCine(dt){const c=cine,o=hero,t0=c.t;c.t+=dt;const a=ss(0,.75,c.t),b=ss(c.end,c.end+.55,c.t);c.e=a*(1-b);
 for(let i=0;i<3;i++)o.p[i]=mix(c.from[i],c.to[i],a);o.yaw=c.S.hy+angd(c.S.hy,c.Y+PI)*ss(.05,.5,c.t)*(1-b);o.sta=min(o.smax,o.sta+dt*42);o.tired=false;
 cam.yaw=c.S.yaw+angd(c.S.yaw,c.Y)*c.e;cam.pitch=mix(c.S.pitch,.03,c.e);cam.d=mix(c.S.d,4.7-.22*min(3,c.t),c.e);cam.free=1;
 c.hop=c.t>.42&&c.t<.8?sin((c.t-.42)/.38*PI)*.5:0;c.on=c.t>.6&&c.t<c.end+.12;
 if(t0<.8&&c.t>=.8){/* 決まった瞬間 */o.sq=.22;cam.shake=.12;burst(9,[1,.93,.6],5,5);burst(7,[.9,.95,.75],4);puff(900,620,.07,.22);setTimeout(()=>puff(980,660,.09,.26),110);note(262,.12,.09,2.4);note(392,.12,.07,2.4);say(c.m.s,c.end-1.0);big(...c.q.txt,c.end-.9);
  if(c.q.last)for(let i=0;i<70;i++){const a=random()*6.28;spark(o.p[0],o.p[1]+2.6,o.p[2],cos(a)*random()*5,3+random()*6,sin(a)*random()*5,.14+random()*.2,2.6,hex(BL8[i%4]),1,3.2)}}
 if(c.t>=c.end+.55){endCine();if(room&&room.done)leaveRoom()}}


/* ───────── たたかい ───────── */
let foes=[],camps=[],shots=[],foods=[],rings=[],arcs=[],fightT=0,slowT=0,stopT=0,beat=0,bi=0,bossOn=null,mrkN=0;
const opened=()=>camps.filter(q=>q.open).length,REW=['刀','ハート','刀','ハート','ハート'];
const campLv=()=>{const n=opened();return n>=3?2:n>=1?1:0},hpMax=()=>{const n=opened();return 5+(n>=2)+(n>=4)+(n>=5)+floor(got()/4)+(has(6)?1:0)+(has(9)?1:0)+floor(nu.slice(0,4).filter(x=>x).length/2)};
const SWD=[{n:'いつもの刀',i:['#e6ebf2','#2b3a66'],q:''},{n:'青い名刀',i:['#8fd0ff','#2b3a66'],q:'とりでを 1つ 落とす'},{n:'黄金の刀',i:['#ffd766','#8a5a12'],q:'とりでを 3つ 落とす'},{n:'風切り丸',i:['#9ff0c0','#2f8a5c'],q:'百人組手の 東の 岩山で ぬく'},{n:'雷神の太刀',i:['#fff07a','#7a4bb0'],q:'西の 高い岩山で ぬく'},{n:'龍神の大太刀',i:['#8fe9ff','#1f56c0'],q:'おすべり山の 高い みねで ぬく'},{n:'おすべり丸',i:['#ffd0f0','#c8322c'],q:'月の島の 岩山で ぬく'}],DMG=[1,1.5,2,2.1,2.8,3.6,5],RNG=[2.35,2.5,2.75,2.95,2.95,3.2,3.5],NEED=[0,2,4,12];
const swOwn=i=>i<3?i<=campLv():!!bag.sw[i-3],swordLv=()=>{if(dr.s>0||dr.s===0){if(swOwn(dr.s))return dr.s}for(let i=6;i>0;i--)if(swOwn(i))return i;return 0};
function swish(f,len,v){if(!AC)return;const t=AC.currentTime,n=AC.sampleRate*len|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(random()*2-1)*sin(i/n*PI);const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;q.type='bandpass';q.Q.value=1.1;q.frequency.setValueAtTime(f*1.8,t);q.frequency.exponentialRampToValueAtTime(f*.6,t+len);g.gain.value=v*3;s.connect(q).connect(g).connect(out);s.start()}
const KIND={fred:{hp:9,s:1},fblue:{hp:9,s:1.1},fgold:{hp:9,s:1.05},fkid:{hp:9,s:.62},fboss:{hp:9,s:2},red:{hp:5,s:1,sp:3.7,n:'こおに'},blue:{hp:10,s:1.12,sp:4.2,n:'あおおに'},obake:{hp:4,s:.95,sp:2.6,n:'ちょうちんおばけ'},boss:{hp:100,s:2.5,sp:2.9,n:'大鬼'}};
const mk=(k,x,z,camp=-1)=>({k,x,z,hx:x,hz:z,y:H(x,z)+(k==='obake'?1:0),vx:0,vy:0,vz:0,yaw:random()*6,hp:KIND[k].hp,s:KIND[k].s,camp,st:'idle',t:random()*3,fl:0,bar:0,ph:random()*6,M:new Float32Array(128),pose:[.1,.1,0,0],sq:0,sc:1,cnt:0});
const TEAM=[['red','red','red'],['red','red','red','obake'],['blue','red','red','red','obake'],['blue','blue','red','red','obake','obake'],['boss','blue','red','red','obake']];
let WILD=[];
function setFoes(){foes=[];shots=[];foods=[];TEAM.forEach((t,i)=>{if(camps[i].open||camps[i].clear)return;t.forEach((k,j)=>{const a=j/t.length*6.28+.6,r=k==='boss'?3.4:4.6;foes.push(mk(k,CAMP[i][0]+cos(a)*r,CAMP[i][1]+sin(a)*r,i))})});for(const w of WILD)foes.push(mk(...w));for(const e of foes)foeM(e,0)}
function initFight(){const sv=store('camp')||'';camps=CAMP.map(([x,z],i)=>({p:[x,H(x,z-7),z-7],yaw:PI,open:sv[i]==='1'?1:0,clear:sv[i]==='1'?1:0}));for(const q of camps)addCol({x:q.p[0],z:q.p[2],y:q.p[1],r:.72,tr:.8,top:q.p[1]+1.15,climb:0});
 for(let i=0;i<4000&&WILD.length<16;i++){const x=(rnd()-.5)*640,z=(rnd()-.5)*640,h=H(x,z);if(h<3||h>64||ny(grad(x,z))<.93||hypot(x,z-215)<58||SPOT.some(s=>hypot(x-s[0],z-s[1])<24)||hypot(x-VIL[0],z-VIL[1])<48||hypot(x-ARENA[0],z-ARENA[1])<62||onTrk(x,z)||WILD.some(w=>hypot(w[1]-x,w[2]-z)<55))continue;const k=WILD.length%4===3?'obake':hypot(x,z)>190?'blue':'red';WILD.push([k,x,z]);if(k!=='obake'&&rnd()<.5)WILD.push([k,x+2.5,z+1.5])}
 {const n0=WILD.length;for(let i=0;i<9000&&WILD.length<n0+22;i++){const x=(rnd()-.5)*1300,z=(rnd()-.5)*1300,h=H(x,z);if(!bioAt(x,z)||h<3||h>64||ny(grad(x,z))<.93||SPOT.some(s=>hypot(x-s[0],z-s[1])<30)||WILD.some(w=>hypot(w[1]-x,w[2]-z)<60))continue;const k=['red','blue','obake'][WILD.length%3];WILD.push([k,x,z]);if(k!=='obake'&&rnd()<.5)WILD.push(['red',x+2.5,z+1.5])}}
 hero.hp=hpMax();setFoes()}
const live=e=>!e.gone&&e.st!=='dead';
function foeNear(R){let b=null,m=R;for(const e of foes){if(!live(e)||e.st==='idle'&&R>9)continue;const d=hypot(e.x-hero.p[0],e.z-hero.p[2])-e.s*.4;if(d<m&&abs(e.y-hero.p[1])<5){m=d;b=e}}return b}
function atkStart(n){const o=hero;const tg=room&&roomAim();let e=null,m=6.5;const f=[-sin(o.yaw),-cos(o.yaw)],w=inp.m>.3?[cos(cam.yaw)*inp.x-sin(cam.yaw)*inp.y,-sin(cam.yaw)*inp.x-cos(cam.yaw)*inp.y]:f;for(const q of foes){if(!live(q)||abs(q.y-o.p[1])>3.4)continue;const dx=q.x-o.p[0],dz=q.z-o.p[2],d=hypot(dx,dz)||1,c=d-q.s*.5-(dx*w[0]+dz*w[1])/d*1.6;if(d-q.s*.5<6.5&&c<m){m=c;e=q}}
 if(!e&&inp.m>.3)o.yaw=atan2(-w[0],-w[1]);if(tg)o.yaw=atan2(o.p[0]-tg.x,o.p[2]-tg.z);if(room&&room.dr&&dragonNear(6.5))e=room.dr;o.atk={n,t:0,e,hit:new Set(),next:0};o.draw=3.5;swish([900,1050,700][n],n===2?.26:.15,.14);if(n===2)say(['でやあっ！','そりゃあ！','成敗！'][floor(random()*3)],.8);arcs.push({n,t:0,lv:swordLv()})}
/* ため斬り・めった斬り */
const CHG=[.45,1.15],SPT=[.42,1.15],MU=[1,1,2,2.6,1.2,.9];
const BM=()=>buff.atk>0?1.5:1,PW=a=>(DMG[swordLv()]+(has(1)?.5:0)+(has(14)?1:0)+(VQ.q[3]===2?.5:0))*BM()*(a.fin?2.8:MU[a.n]),RX2=a=>RNG[swordLv()]+[0,0,has(0)?1.5:.35,(has(0)?2:1.3)+(has(11)?1:0),(has(0)?2.5:1.9)+(has(11)?1:0),.6][a.n];
function spin(n){const o=hero;if(!use(n===4?34:16))say('ふう…',.8);o.atk={n,t:0,e:null,hit:new Set(),next:0,tk:n===4?.2:9};o.draw=3.5;arcs.push({n,t:0,lv:swordLv()});swish(n===4?520:640,n===4?1.1:.4,.24);puff(n===4?160:240,n===4?700:520,n===4?.9:.35,.16);say(n===4?'お滑り 大つむじ！':'回転斬り！',1.1);cam.shake=max(cam.shake,.12)}
function spinStep(a,dt){const o=hero,p=o.p,T1=SPT[a.n-3];o.inv=max(o.inv,.15);if(a.n===4){if((a.tk-=dt)<=0&&a.t<T1){a.tk=.2;a.hit.clear();a.fin=a.t>T1-.3?1:0;swish(900,.14,.12)}for(let i=0;i<2;i++)if(random()<dt*70){const q=random()*6.28,R=1.2+random()*2.6;spark(p[0]+cos(q)*R,p[1]+.1+random()*.5,p[2]+sin(q)*R,-sin(q)*9,2+random()*5,cos(q)*9,.16+random()*.2,.5,[.9,.98,.85],.8,1)}}
 if(a.t>.04&&a.t<T1-.02)strike(a);if(a.t>T1+.10)o.atk=null}
function rushStart(){const o=hero,e=room?room.dr&&dragonNear(10)&&room.dr:foeNear(9);if(!e)return false;o.jst=0;o.chg=0;o.v=[0,0,0];setSt('ground');o.dodge=0;o.atk={n:5,t:0,e,hit:new Set(),k:0,tk:0,far:0,tw:0,next:0};o.draw=3.5;o.inv=2;slowT=max(slowT,1.5);say('めった斬り！',1.3);puff(300,1500,.25,.16);label();return true}
function rushEnd(){hero.atk=null;hero.inv=.6;slowT=min(slowT,.25)}
function rushStep(a,dt){const o=hero,p=o.p,dr_=room&&room.dr;let e=a.e;if(dr_?e.win:!live(e)){e=a.e=dr_?null:foeNear(7);a.far=0}if(!e){rushEnd();return}o.inv=.5;slowT=max(slowT,.4);o.v=[0,0,0];const dx=e.x-p[0],dz=e.z-p[2],d=hypot(dx,dz)||.01,n=dr_?2.5:1.15+e.s*.45;o.yaw=atan2(-dx,-dz);
 if(d>n+.05){const m=min(d-n,26*dt);p[0]+=dx/d*m;p[2]+=dz/d*m;spark(p[0],p[1]+.3+random()*1.2,p[2],0,0,0,.3,.3,[.6,.9,1],.7,0);if((a.far+=dt)>.8)rushEnd();if(d>n+1)return}
 if((a.tk-=dt)<=0){const mx=has(4)?11:7;if(++a.k>mx){rushEnd();return}a.fin=a.k===mx?1:0;a.tk=a.fin?.34:.085;a.hit.clear();a.tw=a.k%2?1.2:-1.2;arcs.push({n:a.fin?2:a.k%2,t:0,lv:swordLv(),c:[.62,.93,1]});swish(a.fin?600:1000+a.k*60,a.fin?.3:.1,.14);strike(a);if(a.fin){cam.shake=.3;puff(150,42,.3,.4)}}}
function strike(a){const o=hero,R=RX2(a);if(!room&&swordLv()===4&&!a.zp&&(a.n===2||a.n===3||a.fin)){const e=foes.find(e=>live(e)&&hypot(e.x-o.p[0],e.z-o.p[2])-e.s*.45<R);if(e){a.zp=1;bolt(e.x,e.y+.4,e.z);hitFoe(e,3*BM(),0,0,1)}}if(room){roomStrike(a,R);return}for(const e of foes){if(!live(e)||a.hit.has(e))continue;const dx=e.x-o.p[0],dz=e.z-o.p[2],d=hypot(dx,dz)||1;if(d-e.s*.45>R||abs(e.y-o.p[1])>2.6+e.s*.4)continue;if(a.n<2&&abs(angd(o.yaw,atan2(-dx,-dz)))>1.75&&d>1)continue;a.hit.add(e);hitFoe(e,PW(a),dx/d,dz/d,a.fin?11:[4.5,4.5,9,10,-1.5,.3][a.n])}
 for(const b of shots)if(!b.back&&hypot(b.x-o.p[0],b.z-o.p[2])<R+.7){const q=b.by&&live(b.by)?b.by:null,dx=q?q.x-b.x:-b.vx,dy=q?q.y+.9-b.y:0,dz=q?q.z-b.z:-b.vz,l=hypot(dx,dy,dz)||1;b.back=1;b.vx=dx/l*21;b.vy=dy/l*21;b.vz=dz/l*21;b.l=3;stopT=.05;puff(1400,700,.12,.2);say('打ち返し！',.8)}}
function hitFoe(e,dm,dx,dz,kb,up=3.2){e.hp-=dm;e.fl=.10;e.bar=3;e.sq=.35;stopT=max(stopT,e.hp<=0?.085:.05);cam.shake=max(cam.shake,.10);puff(240,70,.13,.34);swish(1500,.07,.16);const B=e.k==='boss',s=e.s;for(let i=0;i<12;i++){const a=random()*6.28;spark(e.x-dx*.3,e.y+.9*s,e.z-dz*.3,dx*5+cos(a)*4,random()*5+1,dz*5+sin(a)*4,.12+random()*.16,.45,has(1)?i%3?[1,.55,.2]:[1,.85,.4]:i%3?[1,.93,.55]:[1,1,1],1,8)}
 if(e.st==='idle')alarm(e);if(e.hp<=0){e.st='dead';e.t=0;e.vx=dx*(B?3:9);e.vz=dz*(B?3:9);e.vy=B?4:7.5;return}
 if(!B||e.st==='tired'){e.vx=dx*kb*(B?.15:1);e.vz=dz*kb*(B?.15:1);if(!B){if(kb>6)e.vy=up;if(e.k!=='blue'||kb>6||e.st!=='wind'){e.st='hurt';e.t=0}}}}
function alarm(e){for(const q of foes)if(q.st==='idle'&&!q.gone&&(q===e||q.camp>=0&&q.camp===e.camp||hypot(q.x-e.x,q.z-e.z)<6)){q.st='see';q.t=-random()*.15;puff(620,900,.09,.10)}}
function poof(e){setTimeout(()=>tip('chg','赤いボタンを 長おしして はなすと 回転斬り',5),1200);if(e.kt&&kt)ktDown(e);if(e.nu!==undefined)nuDown(e);if(e.k==='obake'&&VQ.q[3]===1&&VQ.lan<3){VQ.lan++;keepV();setTimeout(()=>tip('lan'+VQ.lan,`ちょうちんおばけ ${VQ.lan} / 3`,3),600)}const s=e.s;for(let i=0;i<(e.k==='boss'?70:24);i++){const a=random()*6.28,r=random()*4*s;spark(e.x,e.y+.7*s,e.z,cos(a)*r,random()*4*s,sin(a)*r,(.3+random()*.5)*s*.8,.7+random()*.5,i%4?[.96,.94,1]:hex(BL8[i%3]),.85,1.5)}puff(420,110,.22,.24);swish(600,.25,.12);
 const o=hero;if(random()<(e.kt?o.hp<=2?.35:.10:o.hp<=2?.9:.32)||e.k==='boss')for(let i=0;i<(e.k==='boss'?4:1);i++)foods.push({x:e.x+(i?cos(i*2)*1.6:0),z:e.z+(i?sin(i*2)*1.6:0),y:max(0,H(e.x,e.z)),t:0});
 if(e.camp>=0&&!camps[e.camp].clear&&!foes.some(q=>q!==e&&q.camp===e.camp&&!q.gone)){camps[e.camp].clear=1;say('成敗いたした！',2.2);big('とりでを おとした','宝箱がひらくぞ',2.6);[0,5,9,12].forEach((s,i)=>note(392*2**(s/12),.25+i*.1,.12,2,1))}
 e.gone=1;e.rt=0}
/* ダメージ */
function hurt(d,x,z){const o=hero;if(o.dead||cine||o.inv>0)return;const dx=o.p[0]-x,dz=o.p[2]-z,l=hypot(dx,dz)||1;
 if(o.st==='slide'&&o.t<(has(7)?.85:.5)){/* 見切り */o.inv=.6;slowT=has(13)?3:2;o.jst=1;setTimeout(label);stopT=.07;say('見切った！',1.3);puff(1200,2400,.18,.16);note(784,0,.1,1.6,1);note(1175,.06,.08,1.6,1);tip('jd','いまだ！ 黄色いボタンで めった斬り',3);rings.push({x:o.p[0],y:o.p[1]+.8,z:o.p[2],t:0,R:5,c:[.6,.9,1],l:.5});return}
 if(fi)endFish();o.chg=0;{const g=min(d,o.gold||0);o.gold=(o.gold||0)-g;o.hp-=d-g}o.inv=1.3;o.fl=.14;o.atk=null;o.plunge=0;stopT=.08;cam.shake=.3;o.sq=.35;puff(200,60,.25,.4);swish(500,.12,.2);$('hurt').style.opacity=1;setTimeout(()=>$('hurt').style.opacity=0,160);
 if(o.st==='climb')o.col=null;o.v=[dx/l*6,5,dz/l*6];o.p[1]+=.05;setSt('air');
 if(o.hp<=0&&VQ.dango>0&&!kt){VQ.dango--;keepV();o.hp=Math.ceil(hpMax()/2);say('だんごで ふっかつ！',1.6);chime(1.1);burst(16,[1,.75,.82],4,2)}else if(o.hp<=0){o.hp=0;o.dead=.001;big('むねん…',kt?`${kt.n}人ぬきで ここまで`:'温泉で ひとやすみ',2.6);slowT=2}else say(['ぬおっ！','いたた！','なんの！'][floor(random()*3)],.8)}
function slam(){const o=hero,p=o.p,lv=swordLv();if(room)roomStrike({n:2,hit:new Set()},3.4);o.plunge=0;o.sq=.4;cam.shake=.4;stopT=.06;burst(26,[.95,.93,.75],8);puff(150,42,.32,.5);swish(380,.3,.2);rings.push({x:p[0],y:p[1]+.12,z:p[2],t:0,R:4.4,c:[1,.95,.7],l:.4});for(const e of foes)if(live(e)){const dx=e.x-p[0],dz=e.z-p[2],d=hypot(dx,dz)||1;if(d-e.s*.5<3.7&&abs(e.y-p[1])<3)hitFoe(e,3*DMG[lv]*BM(),dx/d,dz/d,8,6)}}
/* 敵のうごき */
function foeStep(dt){const o=hero,p=o.p;let act=0,war=0;bossOn=null;for(const e of foes)if(e.st==='wind'||e.st==='swing')act++;
 if(o.dead){const t0=o.dead;o.dead+=dt/(slowT>0?.16:1);if(o.dead>1.7)$('dark').style.opacity=1;if(o.dead>2.6&&kt){endKt(0);return}if(o.dead>2.6){let b=ONSEN[0],m=1e9;for(const q of ONSEN){const d=hypot(q[0]-p[0],q[1]-p[2]);if(d<m){m=d;b=q}}const x=b[0]+6,z=b[1]+3;home();o.p=[x,H(x,z),z];o.hp=hpMax();o.inv=3;shots=[];foes=foes.filter(e=>!e.tmp);mines.length=0;for(const e of foes)if(!e.gone&&e.st!=='dead'){e.x=e.hx;e.z=e.hz;e.y=H(e.x,e.z)+(e.k==='obake'?1:0);e.hp=e.max||KIND[e.k].hp;e.rage=0;e.st='idle';e.vx=e.vy=e.vz=0}say('いい湯であった',2);tip('hint','「とめる」に「つよくなる ヒント」が あるぞ',6)}}
 /* 温泉でなおる */if(o.hp<hpMax()&&!o.dead&&ONSEN.some(q=>hypot(q[0]-p[0],q[1]-p[2])<4.6&&abs(p[1]-H(q[0],q[1]))<1.5)){o.heal=(o.heal||0)+dt;if(o.heal>.7){o.heal=0;o.hp++;note(660,0,.09,1.2,1);for(let i=0;i<8;i++)spark(p[0]+random()-.5,p[1]+.5,p[2]+random()-.5,0,2+random()*2,0,.2,.8,[1,.6,.7],.9,0)}}
 /* すべり体当たり */const sv=hypot(o.v[0],o.v[2]);
 for(const e of foes){
  if(e.gone){if(e.camp<0){e.rt+=dt;if(e.rt>100&&hypot(e.hx-p[0],e.hz-p[2])>70)Object.assign(e,mk(e.k,e.hx,e.hz))}continue}
  const K=KIND[e.k],dx=p[0]-e.x,dz=p[2]-e.z,d=hypot(dx,dz)||.01;if(d>85&&e.st==='idle')continue;e.t+=dt;e.fl-=dt;e.bar-=dt;e.sq*=exp(-dt*9);
  const B=e.k==='boss',fly=e.k==='obake',tw=a=>e.yaw+=angd(e.yaw,a)*min(1,dt*(B?4:8)),to=atan2(-dx,-dz),dy=p[1]-e.y,reach=e.rc||(B?4.6:1.95),see=!o.dead&&abs(dy)<(fly?16:7);let mx=0,mz=0,sp=0;
  if(e.st==='dead'){e.x+=e.vx*dt;e.z+=e.vz*dt;e.vy-=20*dt;e.y=max(e.y+e.vy*dt,H(e.x,e.z));e.spin=(e.spin||0)+dt*(B?2:11);if(e.t>(B?1.1:.45))poof(e);foeM(e,dt);continue}
  if(e.st!=='idle'&&e.st!=='back'){war=1;if(B)bossOn=e}
  const home_=hypot(e.x-e.hx,e.z-e.hz);
  if(e.st==='idle'){if(e.t>3){e.t=-random()*3;e.wa=random()*6.28}if(e.t<-.5&&home_<5||home_>5){const a=home_>5?atan2(e.hx-e.x,e.hz-e.z):e.wa;mx=sin(a);mz=cos(a);sp=1.1;tw(a+PI)}if(see&&d<(B?15:12.5)&&!cine)alarm(e)}
  else if(e.st==='see'){tw(to);if(e.t>.55){e.st='chase';e.t=0}}
  else if(e.st==='chase'){tw(to);if(e.nu!==undefined&&e.cd<=0&&d<24&&!o.dead){e.st='cast';e.t=0;puff(160,620,.7,.14)}else if(!see&&e.t>2.5||home_>(e.nu!==undefined?40:e.camp>=0?26:32)||d>(e.nu!==undefined?42:30)){e.st='back';e.t=0}
   else if(fly){const w=d<6?-1:d>9.5?1:0,q=sin(e.ph)>0?1:-1;mx=dx/d*w+dz/d*.6*q;mz=dz/d*w-dx/d*.6*q;sp=K.sp;if(e.t>1.7&&act<AM()&&d<17){e.st='wind';e.t=0;act++}}
   else if(d<reach&&abs(dy)<2.2&&e.t>.15){if(act<AM()||B){e.st='wind';e.t=0;act++;e.mv=B&&(e.cnt++%2===0)?1:0}}
   else{const wait=act>=AM()&&!B&&d<4.6;if(wait){mx=dz/d*(e.ph>3?1:-1);mz=-dx/d*(e.ph>3?1:-1);sp=1.6}else{mx=dx/d;mz=dz/d;sp=(e.sp0||K.sp)*(e.rage?1.45:1)}}}
  else if(e.st==='cast'||e.st==='dash'){const q=castStep(e,dt,d,dx,dz,to,tw);mx=q[0];mz=q[1];sp=q[2]}
  else if(e.st==='wind'){tw(to);if(e.t<dt*1.5)puff(B?200:500,B?120:760,.12,.10);if(B&&!e.rage&&e.hp<(e.rg||50)){e.rage=1;say((e.nu>=0?NUS[e.nu].s:'大鬼')+'が 本気に なった！',1.6);cam.shake=.3;puff(90,40,.6,.4)}const W=B?(e.ww?e.rage?e.ww*.8:e.ww:e.ez?1.2:e.rage?.72:.95):fly?.8:e.k==='blue'?.52:.66;if(!B&&!fly&&e.t>W-.16&&d>1.4){mx=dx/d;mz=dz/d;sp=5}if(e.t>W){e.st='swing';e.t=0;e.hitd=0;swish(B?260:520,.2,.14);
    if(fly){const l=hypot(dx,dy+.2,dz);shots.push({x:e.x+dx/d*.6,y:e.y+.8,z:e.z+dz/d*.6,vx:dx/l*9,vy:(dy-.0)/l*9,vz:dz/l*9,l:3.5,by:e});puff(700,240,.2,.15)}
    if(B&&e.mv){cam.shake=.4;puff(110,36,.4,.5);rings.push({x:e.x-sin(e.yaw)*2.4,y:H(e.x,e.z)+.14,z:e.z-cos(e.yaw)*2.4,t:0,R:9,c:[1,.45,.3],l:.85,foe:1});for(let i=0;i<24;i++){const a=i/24*6.28;spark(e.x-sin(e.yaw)*2.4,e.y+.1,e.z-cos(e.yaw)*2.4,cos(a)*7,2+random()*3,sin(a)*7,.3,.7,[.8,.7,.5],.9,8)}}}}
  else if(e.st==='swing'){if(!fly&&!e.hitd&&e.t<.18&&d<reach+(B&&!e.rc?.5:.35)&&abs(dy)<(B?3:1.9)&&abs(angd(e.yaw,to))<1.2){e.hitd=1;hurt(B&&e.rage?2:1,e.x,e.z)}else if(!fly&&!e.hitd&&e.t<.2&&o.st==='slide'&&o.dodge&&o.t<.55&&d<reach+3.6){e.hitd=1;hurt(1,e.x,e.z)}if(e.t>.3){e.st='tired';e.t=0}}
  else if(e.st==='tired'){if(e.t>(B?(e.tt?e.rage?e.tt*.75:e.tt:e.ez?2.2:e.rage?1.05:1.5):fly?.7:.85)){e.st='chase';e.t=0;e.ph=random()*6}}
  else if(e.st==='hurt'){if(e.t>.42&&e.y<=H(e.x,e.z)+(fly?1.4:.1)){e.st='chase';e.t=0}}
  else if(e.st==='back'){const a=atan2(e.hx-e.x,e.hz-e.z);tw(a+PI);mx=sin(a);mz=cos(a);sp=K.sp;e.hp=min(e.max||K.hp,e.hp+dt*(e.max?12:2));if(home_<2){e.st='idle';e.t=0}else if(see&&d<9&&home_<18){e.st='chase';e.t=0}}
  /* 動く */const kb=e.st==='hurt'||e.st==='tired';let nx=e.x+(mx*sp+e.vx)*dt,nz=e.z+(mz*sp+e.vz)*dt;const f=exp(-dt*5);e.vx*=f;e.vz*=f;
  for(const q of foes)if(q!==e&&live(q)){const ex=nx-q.x,ez=nz-q.z,l=hypot(ex,ez)||.01,m=(e.s+q.s)*.55;if(l<m){nx+=ex/l*(m-l)*.5;nz+=ez/l*(m-l)*.5}}
  if(d<e.s*.45+.35&&!o.dead){nx-=dx/d*dt*3;nz-=dz/d*dt*3}
  for(const c of near(nx,nz)){const ex=nx-c.x,ez=nz-c.z,l=hypot(ex,ez)||.01,m=c.r+.4*e.s;if(l<m&&e.y<c.top){nx=c.x+ex/l*m;nz=c.z+ez/l*m}}
  const h=H(nx,nz);if(!kb&&!fly&&(h-e.y>max(.3,hypot(nx-e.x,nz-e.z)*1.4)||h<.2||e.y-h>1.5)){}else{e.x=nx;e.z=nz}
  const g=H(e.x,e.z);if(fly){const ty=max(g,0)+1.1+.25*sin(time*2+e.ph)+(e.st==='chase'?clamp(dy,0,5)*.6:0);e.vy=0;e.y+=(ty-e.y)*min(1,dt*3)}else if(e.y>g+.05||e.vy>0){e.vy-=20*dt;e.y+=e.vy*dt;if(e.y<=g){if(e.vy<-15){e.y=g;hitFoe(e,4,0,0,0)}e.y=g;e.vy=0}}else e.y=g;
  if(e.y<-.3&&!fly){e.st='dead';e.t=1;for(let i=0;i<20;i++)spark(e.x,.1,e.z,random()*6-3,3+random()*4,random()*6-3,.3,.8,[.85,.97,1])}
  e.mv2=hypot(mx,mz)*sp;
  if(o.st==='slide'&&!o.dodge&&sv>8.5&&d<e.s*.5+.75&&abs(dy)<1.6&&!(e.bump>time)){e.bump=time+.6;hitFoe(e,(sv>13?3:1)*(has(12)?3:1),o.v[0]/sv,o.v[2]/sv,10,6);if(sv>13)say('お滑り体当たり！',.9)}
  foeM(e,dt)}
 /* 火の玉 */for(let i=shots.length;i--;){const b=shots[i];b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;let k=b.l<0||b.y<H(b.x,b.z)+.1;if(b.back){for(const e of foes)if(live(e)&&hypot(e.x-b.x,e.y+.8*e.s-b.y,e.z-b.z)<1+e.s*.4){hitFoe(e,5,b.vx/21,b.vz/21,8);k=1;break}}else if(hypot(p[0]-b.x,p[1]+.8-b.y,p[2]-b.z)<.85){hurt(1,b.x-b.vx,b.z-b.vz);k=1}if(k){for(let j=0;j<9;j++)spark(b.x,b.y,b.z,random()*5-2.5,random()*4,random()*5-2.5,.25,.4,[1,.6,.25]);shots.splice(i,1)}}
 ringStep(dt);mineStep(dt);foodStep(dt);
 /* 宝箱 */camps.forEach((q,i)=>{const d=hypot(q.p[0]-p[0],q.p[2]-p[2]);if(q.open){q.open=min(1,q.open+dt*2.2);return}if(d<2.3&&abs(p[1]-q.p[1])<2&&!o.dead&&!o.atk){if(!q.clear){tip('ch'+i,'鬼を ぜんぶたおすと 宝箱がひらく',3);return}
   const lv=swordLv();q.open=.02;store('camp',camps.map(c=>c.open?1:0).join(''));const n=opened(),r=REW[n-1];o.hp=hpMax();[0,4,7,12,16].forEach((s,i)=>note(440*2**(s/12),i*.1,.12,2.2,1));for(let j=0;j<40;j++){const a=random()*6.28;spark(q.p[0],q.p[1]+.8,q.p[2],cos(a)*random()*3,3+random()*5,sin(a)*random()*3,.14+random()*.2,1.3,[1,.88,.45],1,4)}
   pend={k:{p:q.p},t:.0,last:n===camps.length,n:n+1,txt:n===camps.length?['ぜんぶのとりでを おとした！','鬼たいじの たつじん']:r==='刀'?[campLv()===2?'黄金の刀を 手にいれた':'青い名刀を 手にいれた','こうげきが 強くなった']:['ハートが ひとつ ふえた','もっと たたかえる'],say:n===camps.length?'これにて一件落着！':null}}});
 fightT=war?1.2:max(0,fightT-dt);if(war)tip('fight','赤いボタンで こうげき！',4);if(foes.some(e=>e.st==='wind'&&!e.gone)&&hypot(1)&&war&&tipped.fight&&tipT<=0)tip('dodge','ひかったら「よける」！',3.5);if(mrkN!==(fightT>0)){mrkN=fightT>0;label()}}
function ringStep(dt){const p=hero.p;for(let i=rings.length;i--;){const q=rings[i];q.t+=dt;if(q.foe&&!q.hit){const R=q.R*q.t/q.l,d=hypot(p[0]-q.x,p[2]-q.z);if(abs(d-R)<.6&&p[1]-H(p[0],p[2])<.55){q.hit=1;hurt(1,q.x,q.z)}}if(q.t>q.l)rings.splice(i,1)}}
function foodStep(dt){const o=hero,p=o.p;for(let i=foods.length;i--;){const f=foods[i];f.t+=dt;if(f.t>.4&&hypot(f.x-p[0],f.z-p[2])<1.5&&abs(f.y-p[1])<2){if(o.hp<hpMax())o.hp++;foods.splice(i,1);note(523,0,.1,.8,1);note(784,.07,.1,.9,1);say('うまい！',.9);burst(8,[1,.7,.75],2,1)}else if(f.t>90)foods.splice(i,1)}}
/* 敵の骨 */
function foeM(e,dt){const s=e.s,st=e.st,B=e.k==='boss',w=time*(1)+e.ph;let A=[.1,.1],L=0,R=0,y=0,hd=0;
 if(e.k==='obake'){const t=st==='wind'?1+.25*min(1,e.t):1,q=e.sq;const M=chain(T(e.x,e.y,e.z),RY(e.yaw),RZ(e.st==='dead'?e.spin:.10*sin(w*2)),RX(st==='swing'?-.35:.06*sin(w*1.7)),S(s*t*(1+q*.5),s*t*(1-q),s*t*(1+q*.5)));for(let i=0;i<8;i++)e.M.set(M,i*16);e.M.set(chain(M,T(0,.86,-.3),RX(.25*sin(w*4)),T(0,-.86,.3)),0);return}
 const run=min(1,(e.mv2||0)/3);e.ph2=(e.ph2||0)+dt*(e.mv2||0)*2.6/s;const q=sin(e.ph2);A=[-q*.9*run+.1,q*.6*run+.5];L=q*.9*run;y=abs(cos(e.ph2))*.09*run;R=-.12*run;
 if(st==='idle')A=[.1+.05*sin(w*2),.3],y=.012*sin(w*2.2);if(st==='cheer'){A=[2.7+.25*sin(w*9),2.7-.25*sin(w*9)];y=.10*abs(sin(w*6))}if(st==='see'){y=.45*max(0,sin(clamp(e.t/.4,0,1)*PI));A=[2.2,2.2]}
 if(st==='wind'){const t=min(1,e.t/.25);A=[.6,mix(.5,2.75,t)];R=.28*t;L=.3}if(st==='swing'){const t=min(1,e.t/.10);A=[-.5,mix(2.75,.35,t)];R=-.42*t;L=-.5}if(st==='tired'){A=[.4,.35];R=-.28+.04*sin(w*7);hd=-.2}if(st==='hurt'){A=[1.8,1.8];R=.4;L=.4}
 if(st==='cast'){A=[2.5+.2*sin(w*14),2.5-.2*sin(w*14)];R=.12}if(st==='dash'){A=[-.9,1.5];R=-.5;L=.9}
 const k=1-exp(-dt*(st==='swing'?45:16)),P=e.pose;[A[0],A[1],L,R].forEach((v,i)=>P[i]=mix(P[i],v,k));const z=e.sq,sc=s*(st==='dead'?1-.3*min(1,e.t):1);
 const B0=chain(T(e.x,e.y+y*s,e.z),RY(e.yaw),T(0,.5*s,0),RX(P[3]+(e.spin||0)),T(0,-.5*s,0),S(sc*(1+z*.5),sc*(1-z),sc*(1+z*.5))),J=(x,y,m)=>chain(B0,T(x,y,0),m,T(-x,-y,0)),kg=e.sk==='kage',ax=kg?.25:.3,ay=kg?.76:.74;
 [B0,J(0,.8,RX(hd+.04*sin(w*2))),J(-ax,ay,mul(RZ(-.35*cos(P[0])),RX(P[0]))),J(ax,ay,mul(RZ(.35*cos(P[1])),RX(P[1]))),J(-.17,.3,RX(P[2])),J(.17,.3,RX(-P[2])),B0,B0].forEach((m,i)=>e.M.set(m,i*16));if(kg){e.M.fill(0,96,112);e.M.set(chain(e.M.slice(48,64),T(.418,.395,-.022),RX(-PI/2+.5)),112)}}
/* 剣のひかり・輪・HP・びっくりマーク */
function fightFx(V,Q,rt,c){const o=hero;for(let i=arcs.length;i--;){const a=arcs[i];const T1=[.17,.17,.30,...SPT][a.n];if(a.t>T1+.16){arcs.splice(i,1);continue}const h=a.n===4?min(1,a.t/T1):ss(.02,T1,a.t),[s0,s1]=a.n===0?[-1.5,1.35]:a.n===1?[1.35,-1.5]:[-1.4,[2*PI+.2,4*PI+.2,10*PI][a.n-2]],cur=mix(s0,s1,h),len=[2.3,2.3,3.6,5.2,5.8][a.n],dir=s1>s0?1:-1,st=dir>0?max(s0,cur-len):min(s0,cur+len),f=1-ss(T1,T1+.16,a.t),R0=[2.0,2.2,2.45,2.65,2.65,2.9,3.2][a.lv]+[0,0,has(0)?1.5:.35,(has(0)?2:1.3)+(has(11)?1:0),(has(0)?2.5:1.9)+(has(11)?1:0)][a.n],C=a.c||a.n===4&&[1,.9,.5]||room&&room.fire>0||has(1)?[1,.62,.28]:[[1,1,1],[.65,.9,1],[1,.88,.45],[.6,1,.78],[1,.95,.45],[.5,.9,1],[1,.7,.92]][a.lv],N=a.n>2?30:20;for(const[R,Y]of a.n===4?[[R0,.85],[R0*.72,1.5],[R0*.8,.3]]:[[R0,.85]]){const P=(g,r,y)=>[o.p[0]-sin(o.yaw+g)*r,o.p[1]+Y+y,o.p[2]-cos(o.yaw+g)*r];
  for(let j=0;j<N;j++){const g0=mix(st,cur,j/N),g1=mix(st,cur,(j+1)/N),q0=(j/N)**1.4*f,q1=((j+1)/N)**1.4*f,ty=g=>(a.n===1?-.25:.25)*sin(g);const w0=R-(.25+.75*j/N),w1=R-(.25+.75*(j+1)/N);const p0=P(g0,w0,ty(g0)),p1=P(g0,R,ty(g0)),p2=P(g1,w1,ty(g1)),p3=P(g1,R,ty(g1));V(p0,0,C);V(p1,q0*.95,C);V(p3,q1*.95,C);V(p0,0,C);V(p3,q1*.95,C);V(p2,q1*.15,C)}}}
 for(const q of rings){const R=q.R*ss(0,1,q.t/q.l*.9+.1),f=(1-q.t/q.l)*.9;for(let j=0;j<30;j++){const a=j/30*2*PI,b=(j+1)/30*2*PI,P=(a,r)=>{const x=q.x+cos(a)*r,z=q.z+sin(a)*r;return[x,q.foe?max(q.y,H(x,z)+.16):q.y,z]};Q(P(a,R-.7),P(a,R),P(b,R-.7),P(b,R),0,0,q.c);const p0=P(a,R-.9),p1=P(a,R),p2=P(b,R-.9),p3=P(b,R);V(p0,0,q.c);V(p1,f,q.c);V(p3,f,q.c);V(p0,0,q.c);V(p3,f,q.c);V(p2,0,q.c)}}
 for(const e of foes){if(room||e.gone||e.st==='dead'||hypot(e.x-c[0],e.z-c[2])>45)continue;const y=e.y+(e.k==='obake'?2.0:2.0)*e.s,E=(x,h)=>[e.x+rt[0]*x,y+h,e.z+rt[2]*x],bx=(x0,x1,h0,h1,C,a)=>Q(E(x0,h0),E(x1,h0),E(x0,h1),E(x1,h1),a,a,C);
  if(e.bar>0&&e.k!=='boss'){const t=clamp(e.hp/KIND[e.k].hp,0,1);bx(-.52,.52,-.02,.13,[.06,.12,.22],.7);bx(-.49,-.49+.98*t,.01,.10,[.95,.32,.27],1)}
  if(e.st==='see'||e.st==='wind'||e.st==='cast'){const C=e.st==='see'?[1,.87,.25]:[1,.3,.22],z=e.k==='boss'?2:1;bx(-.10*z,.10*z,.42*z,.95*z,C,1);bx(-.08*z,.08*z,.20*z,.34*z,C,1)}}}
let hpS='';function fightHud(dt){for(const a of arcs)a.t+=stopT>0||paused?0:dt;const m=hpMax(),gd=hero.gold||0,k=hero.hp+'/'+m+'/'+gd;{const c=hero.chg||0,b=$('bc');b.style.opacity=c>.12?1:0;if(c>.12){const l2=c>CHG[0],q=l2?(c-CHG[0])/(CHG[1]-CHG[0]):c/CHG[0];$('bd').setAttribute('stroke-dasharray',min(1,q)*100+' 100');$('bd').setAttribute('stroke',c>CHG[1]?'#ffb020':l2?'#ffe27a':'#fff')}$('slo').style.opacity=hero.jst||hero.atk&&hero.atk.n===5?1:0}foodHud();if(k!==hpS){hpS=k;$('hp').innerHTML=Array.from({length:m+gd},(_,i)=>`<svg viewBox="0 0 24 22" class="${i<hero.hp||i>=m?'':'e'}"><path d="M12 21C4 14 1 10.500 1 6.500A5.500 5.500 0 0 1 12 4.500A5.500 5.500 0 0 1 23 6.500C23 10.500 20 14 12 21Z" fill="${i>=m?'#ffc52e':i<hero.hp?'#f0473e':'#12385a'}" stroke="#fff" stroke-width="1.600"/></svg>`).join('')}
 hero.hide=0;const b=bossOn&&!cine&&!stry;$('boss').style.opacity=b?1:0;$('hud').classList.toggle('bs1',!!b);if(b)$('boss').querySelector('b').style.width=max(0,bossOn.hp/(bossOn.max||KIND.boss.hp)*100)+'%';if(b)$('boss').firstElementChild.textContent=bossOn.n||'大鬼'}

/* ───────── 勾玉・ワープ・場所の記録 ───────── */
let hok=[],mapO=[],hot=[],pin=null,mapWait=-1,hokSeen=[];
const bits=(k,n)=>{const v=store(k)||'';return Array.from({length:n},(_,i)=>v[i]==='1')},keep=(k,a)=>store(k,a.map(x=>x?1:0).join(''));
const has=i=>!!hok[i];
function initWorld(){const sv=store('hok')||'',n0=sv.length>0&&sv.length%2===0?min(HOKO.length,sv.length/2):HOKO.length,h=bits('hok',n0*2),pad=a=>[...a,...Array(HOKO.length).fill(false)].slice(0,HOKO.length);/* 前の版は ほこらが 少ない */hok=pad(h.slice(0,n0));hokSeen=pad(h.slice(n0));mapO=bits('map',YAGURA.length);hot=bits('hot',ONSEN.length);pin=null;if(!initWorld.did){initWorld.did=1;for(const[x,z]of HOKO)addCol({x,z:z-.3,y:H(x,z),r:2.35,tr:2.0,top:H(x,z)+4.6,climb:0,cam:3.9});baseMap()}}
const keepHok=()=>keep('hok',[...hok,...hokSeen]);
const WN=[];const winds=()=>{if(room)return room.fans.filter(f=>f.on).map(f=>[f.x,f.z,f.y,f.h]);if(!WN.length)for(const[x,z]of ONSEN)WN.push([x,z,H(x,z),66]);return WN};
function go2(cb){if(trans)return;trans={t:0,cb};$('dark').style.opacity=1}
function stepTrans(dt){const q=trans;q.t+=dt;if(q.t>.6&&q.cb){const f=q.cb;q.cb=null;f();trans=q;$('dark').style.opacity=0}if(q.t>.95)trans=null}
const calm=()=>{mrkN=false;Object.assign(hero,{atk:null,plunge:0,dodge:0,draw:0,col:null,inv:1.5,v:[0,0,0],leap:0});hero.sta=hero.smax;hero.tired=false;fightT=0;bossOn=null;slowT=0;shots.length=rings.length=arcs.length=parts.length=0;G.trail=[]};
/* 侍の後ろ (カメラの通る線) に 何がどれだけあるか。0 = よく見える。ほこらは屋根の広さで見る */
function camBlock(x,y,z,yaw){let b=0;for(let q=1.5;q<=12;q+=.75){const a=x+sin(yaw)*q,c=z+cos(yaw)*q,h=y+1.75+q*.2;if(H(a,c)+.5>h)b+=2;for(const k of near(a,c))if(k.top>h-.4&&k.y<h&&hypot(a-k.x,c-k.z)<(k.cam||k.tr+.3))b+=k.cam?2:1}return b}
const camYaw=(x,y,z,yaw,L=[0,.5,-.5,1,-1,1.5,-1.5,2.1,-2.1,PI])=>{let m=1e9,r=yaw;for(const a of L){const b=camBlock(x,y,z,yaw+a);if(b<m){m=b;r=yaw+a}if(!b)break}return r};
function putHero(x,y,z,yaw){hero.p=[x,y,z];hero.yaw=yaw;calm();hero.st='';setSt('ground');Object.assign(cam,{yaw:room?yaw:camYaw(x,y,z,yaw),pitch:.3,sm:null,free:0,ex:0,dd:undefined})}
function warp(q){closeMap();rd=null;go2(()=>{const x=q.x+q.dx,z=q.z+q.dz;putHero(x,H(x,z),z,q.yaw);label();say(q.k==='on'?'いい湯であった':'到着でござる',1.6);puff(300,900,.4,.14);for(let i=0;i<26;i++){const a=random()*6.28;spark(x+cos(a),hero.p[1]+random(),z+sin(a),cos(a)*1.5,1+random()*2.5,sin(a)*1.5,.5+random()*.5,1,[1,1,1],.6,0)}})}
function worldStep(dt){const p=hero.p;funStep(dt,p);if(hero.dead||cine||stry||run||kt)return;gateStep(p);{const q=p[1]<0?0:bioAt(p[0],p[2]);if(!q)worldStep.q=0;else if(q!==worldStep.q&&bigT<=0&&fightT<=0){worldStep.q=q;if(!tipped['bio'+q]){tipped['bio'+q]=1;big(RN[3+q],['','雪が しずかに ふっている','赤や 黄色の 葉が まう','どこまでも つづく 砂','金色の すすきが ゆれる','足もとの 火に 気をつけろ','風に 竹が ささやく','島いちめんの 花ざかり','ここだけは いつも 夜'][q],2.8);note(440,0,.08,2,1);note(659,.15,.08,2,1)}}}
 ONSEN.forEach(([x,z],i)=>{if(!hot[i]&&hypot(p[0]-x,p[2]-z)<7&&abs(p[1]-H(x,z))<4){hot[i]=true;keep('hot',hot);note(523,0,.08,1.5,1);note(784,.1,.08,1.6,1);big('温泉を 見つけた','地図から ワープできる',2.2)}});
 HOKO.forEach(([x,z],i)=>{const d=hypot(p[0]-x,p[2]-z);if(d>12)return;const y=H(x,z);if(!hokSeen[i]&&abs(p[1]-y)<5){hokSeen[i]=true;keepHok();tip('hk'+i,'青く光る入口に 入ってみよう',4)}
  if(abs(p[0]-x)<1.05&&p[2]-z>1.2&&p[2]-z<2.75&&abs(p[1]-y)<1.5&&fightT<=0){puff(300,1200,.5,.12);go2(()=>enterRoom(i))}});
 if(hero.st==='ground'&&hero.on&&hero.on.r===2.35&&!pend){const i=YAGURA.findIndex(q=>q[0]===hero.on.x&&q[1]===hero.on.z);if(i>=0&&!mapO[i]&&fightT<=0){mapO[i]=true;keep('map',mapO);[0,5,9,12].forEach((s,j)=>note(440*2**(s/12),j*.12,.1,2.4,1));openMap(i)}}}

/* ───────── ほこら ───────── x:右+  z:奥- 。高さは Y0 が床 */
const Y0=500;
const RULE=[
 {n:'玉のほこら',s:'玉を 光る皿へ',sky:[.09,.14,.20],t:'#9fb0b4',w:8,z1:-54,pow:['大地の勾玉','大回転が 大きくなった'],
  mk(R){R.floor(-8,8,4,-24);R.floor(-7.2,-2.8,-24,-31);R.block(-7,-27.5,.4,7.6,.55);R.block(-3,-27.5,.4,7.6,.55);R.floor(-8,8,-31,-54);R.wall(-17);R.door(0,-17,()=>R.dish[0].on);R.wall(-43);R.door(0,-43,()=>R.dish[1].on);
   R.ball(0,-6);R.dsh(4.6,-12.5);R.ball(-5,-20.6);R.dsh(4.6,-38);R.block(0,-9.6,2.2,1,1);R.block(-1,-35.5,1.1,6,1.2);R.alt=[0,-49];R.cps=[[0,1],[0,-19],[0,-33]];R.hints=[[3,'玉を おすか、こうげきで ころがそう'],[-19,'玉を 橋のむこうの 皿まで はこぼう']]}},
 {n:'火のほこら',s:'火を うつせ',sky:[.17,.10,.10],t:'#b3a398',w:8,z1:-51,pow:['火の勾玉','刀の いりょくが 上がった'],
  mk(R){R.floor(-8,8,4,-51);R.wall(-13);R.wood(0,-13);R.torch(-4.5,-5,1);R.wall(-37);R.door(0,-37,()=>R.tor.filter(t=>!t.src).every(t=>t.lit));R.torch(0,-24.5,1);for(const[x,z]of[[-6,-17],[6,-17],[6,-33],[-6,-33]])R.torch(x,z,0);R.block(-3.4,-24.5,1.2,5,2);R.block(3.4,-24.5,1.2,5,2);R.block(0,-29.5,4,1,1);
   R.alt=[0,-45];R.cps=[[0,1],[0,-15]];R.hints=[[3,'燃える火を こうげきすると 刀に火がつく'],[-15,'4つの灯を いちどに ともせ。火は きえてしまう']]}},
 {n:'からくりのほこら',s:'足もとに 気をつけよ',sky:[.12,.11,.20],t:'#a9a5bd',w:8,z1:-68,pow:['疾風の勾玉','足が はやくなった'],
  mk(R){R.floor(-8,8,4,-6);R.lift(0,-8.2,0,-17.8,7);R.floor(-8,8,-20,-27);R.cry(4.2,-23);R.tog(0,-30.4,0);R.floor(2.2,3.6,-32.5,-33.9);R.cry(2.9,-33.2);R.tog(0,-36.2,1);R.floor(-8,8,-39.6,-46);R.lift(-3,-48.9,3,-48.9,8);R.lift(3,-53.1,-3,-53.1,8);R.floor(-8,8,-56,-68);
   R.alt=[0,-62];R.cps=[[0,1],[0,-21.5],[0,-41.5],[0,-57]];R.hints=[[3,'うごく床に のりうつろう'],[-21,'水晶を こうげきすると 赤と青が いれかわる'],[-41,'むこうの床が 近づいたら とべ']]}},
 {n:'風のほこら',s:'風を つかまえろ',sky:[.07,.16,.17],t:'#9dbab0',w:9,z1:-104,wind:1,pow:['風の勾玉','ふろしきで 長く とべる'],
  mk(R){R.floor(-9,9,4,-6);R.fan(0,-12,-3,17);R.floor(-6,6,-22,-30,9);R.cry(4,-26,9);R.fan(0,-37,4,17,()=>R.state===1);R.floor(-6,6,-49,-57,15);R.fan(-3.5,-65,6,17,()=>sin(R.t*1.05)>-.25);R.fan(3.5,-78,6,17,()=>sin(R.t*1.05+PI)>-.25);R.floor(-7,7,-91,-104,15);
   R.alt=[0,-98,15];R.cps=[[0,1,0],[0,-24,9],[0,-51,15]];R.hints=[[3,'風の上へ とんで、ふろしきを広げよう'],[-22,'水晶で 次の風が ふきだす'],[-49,'ふいたり やんだり。風を よく見て']]}},
 {n:'おとの ほこら',s:'ひびく音を まねよ',sky:[.15,.09,.17],t:'#b5a0b0',w:8,z1:-58,q:'めった斬りの 回数が ふえる',pow:['音の勾玉','めった斬りが 11れんげきに なった'],
  mk(R){R.floor(-8,8,4,-58);R.wall(-22);R.door(0,-22,()=>R.songs[0].done);R.wall(-45);R.door(0,-45,()=>R.songs[1].done);R.song([[-4.6,-13,0],[0,-16,1],[4.6,-13,2]],[0,2,1],-4);R.song([[-6,-32,0],[-2.1,-36,1],[2.1,-36,2],[6,-32,3]],[1,3,0,2,3],-23.5);
   R.alt=[0,-52];R.cps=[[0,1],[0,-24]];R.hints=[[3,'たいこが 光る 順番を おぼえよう'],[-5,'おなじ 順番に こうげきで たたこう'],[-24,'こんどは 5回。ゆっくりで いい']]}},
 {n:'ひかりの ほこら',s:'光を みちびけ',sky:[.16,.15,.09],t:'#b8b096',w:8,z1:-59,q:'回転斬りを はやく ためられる',pow:['光の勾玉','回転斬りが はやく たまるように なった'],
  mk(R){R.floor(-8,8,4,-59);R.src(-6.6,-7,1,0);R.mir(4,-7,0);R.rcv(4,-14.5);R.wall(-18);R.door(0,-18,()=>R.rcvs[0].on);R.src(6.6,-24,-1,0);R.mir(-4,-24,1);R.mir(-4,-33,1);R.mir(4,-33,0);R.mir(4,-41,1);R.rcv(-6.4,-41);R.block(0,-28.5,3,2.6,2.4);R.block(0,-37,3,2.6,2.4);R.wall(-46);R.door(0,-46,()=>R.rcvs[1].on);
   R.alt=[0,-53];R.cps=[[0,1],[0,-20]];R.hints=[[3,'鏡を こうげきすると むきが かわる'],[-20,'光を つぎつぎ 曲げて むこうの 水晶へ']]}},
 {n:'こおりの ほこら',s:'すべるものは 止まらぬ',sky:[.09,.16,.22],t:'#a8bcc8',w:8,z1:-54,q:'ハートが ひとつ ふえる',pow:['氷の勾玉','ハートが ひとつ ふえた'],
  mk(R){R.floor(-8,8,4,-54);R.iceG(5,5,-6,[[1,2],[3,2],[0,4]],[2,1],[1,4]);R.wall(-19);R.door(0,-19,()=>R.ices[0].ok);R.iceG(7,7,-25,[[3,6],[0,2],[3,5],[6,1],[1,6],[6,0],[1,5],[3,3]],[1,3],[4,0]);R.wall(-42);R.door(0,-42,()=>R.ices[1].ok);
   R.cry(6.9,-3);R.crys[0].f=()=>R.ices[0].reset();R.cry(-7.1,-22);R.crys[1].f=()=>R.ices[1].reset();
   R.alt=[0,-48];R.cps=[[0,1],[0,-20.5]];R.hints=[[3,'氷を こうげきすると ぶつかるまで すべる'],[-5,'光る皿の上で 止めよう。水晶で やり直せる'],[-20,'むきを よく考えて。5回で とける']]}},
 {n:'まぼろしの ほこら',s:'見えぬ道を 歩め',sky:[.10,.08,.19],t:'#a59fc0',w:8,z1:-76,q:'「見切り」が しやすくなる',pow:['幻の勾玉','見切りが しやすくなった'],
  mk(R){R.floor(-8,8,4,-6);R.ghost(-6,[[2,0],[2,1],[1,1],[1,2],[1,3],[2,3],[3,3],[3,4],[3,5],[2,5],[2,6],[2,7]]);R.floor(-8,8,-26.8,-34);R.ghost(-34,[[1,0],[1,1],[0,1],[0,2],[0,3],[1,3],[2,3],[2,2],[3,2],[4,2],[4,3],[4,4],[3,4],[3,5],[2,5],[1,5],[1,6],[1,7],[2,7],[3,7],[3,8],[3,9],[2,9],[2,10]]);R.floor(-8,8,-62.6,-76);
   for(const[x,z]of[[3.4,-3.6],[4.6,-31]]){R.cry(x,z);R.crys[R.crys.length-1].f=()=>{R.show=5;puff(500,1400,.5,.1)}}R.alt=[0,-70];R.cps=[[0,1],[0,-29],[0,-64]];R.hints=[[3,'水晶を たたくと まぼろしの 道が 見える'],[-27,'ふんだ床は 消えない。何度でも 見ていい']]}},
 {n:'ひとふでの ほこら',s:'おなじ床を 二度 ふむな',sky:[.19,.12,.08],t:'#bba692',w:8,z1:-54,q:'がんばりゲージが ふえる',pow:['筆の勾玉','がんばりゲージが ふえた'],
  mk(R){R.floor(-8,8,4,-5);R.tiles(3,3,-5,[]);R.floor(-8,8,-12.8,-20);R.wall(-15.5);R.door(0,-15.5,()=>R.sets[0].ok);R.tiles(4,5,-20,[[1,1],[2,3]]);R.floor(-8,8,-33,-54);R.wall(-37);R.door(0,-37,()=>R.sets[1].ok);
   R.alt=[0,-46];R.cps=[[0,1],[0,-17.5]];R.hints=[[3,'ぜんぶの床を 1回ずつ ふもう。はしから 始めると よい'],[-16,'二度 ふむと さいしょから。よく見て 進もう']]}},
 {n:'おわんの ほこら',s:'玉は どこじゃ',sky:[.09,.16,.12],t:'#a9b8a0',w:8,z1:-40,q:'ハートが ひとつ ふえる',pow:['運の勾玉','ハートが ひとつ ふえた'],
  mk(R){R.floor(-8,8,4,-40);R.cup([-3.1,0,3.1],-13.5,[4,6,9]);R.wall(-22);R.door(0,-22,()=>R.cupS.done);R.alt=[0,-34];R.cps=[[0,1]];R.hints=[[3,'玉が 入った おわんを よく見よう'],[-5,'玉の 入った おわんを たたけ！ ぜんぶで 3回']]}},
 {n:'かずの ほこら',s:'たして ぴったりに せよ',sky:[.18,.12,.14],t:'#c0a8ac',w:8,z1:-76,q:'がんばりゲージが ふえる',pow:['数の勾玉','がんばりゲージが ふえた'],
  mk(R){R.floor(-8,8,4,-76);R.sum([[-4.2,-12.5,1],[-1.4,-14,2],[1.4,-14,3],[4.2,-12.5,5]],7,-4);R.wall(-20);R.door(0,-20,()=>R.sums[0].ok);R.sum([[-6,-28,2],[-3,-31,3],[0,-32.5,4],[3,-31,5],[6,-28,6]],13,-21);R.wall(-41);R.door(0,-41,()=>R.sums[1].ok);R.sum([[-6.2,-49,1],[-3.7,-52,2],[-1.2,-54,3],[1.2,-54,4],[3.7,-52,5],[6.2,-49,6]],18,-42);R.wall(-63);R.door(0,-63,()=>R.sums[2].ok);
   R.alt=[0,-70];R.cps=[[0,1],[0,-23],[0,-43.5]];R.hints=[[3,'石を たたいて 光らせ、点を たして「7」に せよ'],[-21,'こんどは「13」'],[-42,'さいごは「18」']]}},
 {n:'あわせ鏡の ほこら',s:'二つの光を 一度に',sky:[.19,.10,.07],t:'#b59c90',w:8,z1:-50,q:'回転斬りが もっと 広くなる',pow:['鏡の勾玉','回転斬りが 広くなった'],
  mk(R){R.floor(-8,8,4,-50);const X=i=>(i-1.5)*3.4,Z=j=>-9-j*4.6;[[3,0],[1,3],[0,1],[0,0],[3,2],[1,1]].forEach(([i,j],k)=>R.mir(X(i),Z(j),52>>k&1));R.src(-7.3,Z(1),1,0);R.src(7.3,Z(1),-1,0);R.rcv(-7.3,Z(3));R.rcv(7.3,Z(2));R.wall(-32);R.door(0,-32,()=>R.rcvs.every(q=>q.on));
   R.alt=[0,-44];R.cps=[[0,1]];R.hints=[[3,'左右の光を それぞれ べつの 水晶へ'],[-6,'鏡は うらからも 光を 曲げる']]}},
 {n:'つららの ほこら',s:'先の先まで よめ',sky:[.08,.14,.22],t:'#a3b6c6',w:8,z1:-62,q:'おすべり体当たりが 3ばいに なる',pow:['氷河の勾玉','おすべり体当たりが 強くなった'],
  mk(R){R.floor(-8,8,4,-62);R.iceG(7,7,-6,[[2,1],[0,0],[4,6],[1,5],[1,0],[3,1],[6,0]],[4,2],[3,2]);R.wall(-23);R.door(0,-23,()=>R.ices[0].ok);R.iceG(7,7,-30,[[0,0],[1,0],[2,6],[0,3],[6,4],[6,3],[6,6],[5,2],[1,3],[6,1]],[0,2],[1,6]);R.wall(-48);R.door(0,-48,()=>R.ices[1].ok);R.cry(7.2,-3.2);R.crys[0].f=()=>R.ices[0].reset();R.cry(-7.2,-26.5);R.crys[1].f=()=>R.ices[1].reset();
   R.alt=[0,-56];R.cps=[[0,1],[0,-25]];R.hints=[[3,'氷を 光る皿で 止めよう。4回で とける'],[-25,'こんどは 7回。あせらず いこう']]}},
 {n:'大ひとふでの ほこら',s:'のこさず ふめ',sky:[.12,.11,.22],t:'#aaa6c6',w:8,z1:-62,q:'「見切り」の時間が のびる',pow:['月の勾玉','見切りの 時間が のびた'],
  mk(R){R.floor(-8,8,4,-5);R.tiles(4,4,-5,[[1,1]]);R.floor(-8,8,-15.4,-23);R.wall(-18);R.door(0,-18,()=>R.sets[0].ok);R.tiles(5,5,-23,[[1,1],[3,1],[2,3]]);R.floor(-8,8,-36,-62);R.wall(-41);R.door(0,-41,()=>R.sets[1].ok);
   R.alt=[0,-54];R.cps=[[0,1],[0,-20.5]];R.hints=[[3,'ぜんぶの床を 1回ずつ。あなの 横が だいじ'],[-19,'どこから 入り、どこから 出る？']]}},
 {n:'しあげの ほこら',s:'すべての わざを 見せよ',sky:[.18,.16,.10],t:'#c6b894',w:8,z1:-112,q:'こうげきが 大きく 上がる',pow:['極みの勾玉','こうげきが 大きく 上がった'],
  mk(R){R.floor(-8,8,4,-66);R.song([[-6,-12,0],[-2.1,-16,1],[2.1,-16,2],[6,-12,3]],[2,0,3,1,2,0],-4);R.wall(-22);R.door(0,-22,()=>R.songs[0].done);
   R.src(-6.8,-28,1,0);R.mir(4,-28,0);R.mir(4,-35,0);R.mir(-4,-35,0);R.mir(-4,-40,0);R.rcv(6.6,-40);R.block(0,-31.5,3,2,2.2);R.wall(-44);R.door(0,-44,()=>R.rcvs[0].on);
   R.iceG(5,5,-49,[[1,2],[3,2],[0,4]],[2,1],[1,4]);R.cry(6.9,-46.5);R.crys[0].f=()=>R.ices[0].reset();R.wall(-62);R.door(0,-62,()=>R.ices[0].ok);
   R.ghost(-66,[[2,0],[2,1],[3,1],[3,2],[2,2],[1,2],[1,3],[1,4],[2,4],[3,4],[3,5],[2,5],[2,6],[2,7]]);R.cry(3.4,-63.8);R.crys[1].f=()=>{R.show=5;puff(500,1400,.5,.1)};R.floor(-8,8,-86.8,-112);R.sum([[-4.8,-92,2],[-1.6,-94.5,3],[1.6,-94.5,5],[4.8,-92,6]],11,-88);R.wall(-101);R.door(0,-101,()=>R.sums[0].ok);
   R.alt=[0,-107];R.cps=[[0,1],[0,-24],[0,-46],[0,-64.5],[0,-89]];R.hints=[[3,'まずは たいこ。6回'],[-23,'鏡で 光を 水晶へ'],[-45,'氷を 光る皿へ'],[-63,'まぼろしの 道を おぼえて わたれ'],[-88,'さいごは「11」に せよ']]}}];
const BLC=['#e8554a','#f2c12e','#4f9be8','#58c070'];
function enterRoom(k){const d=k===99?SKY:RULE[k],R={k,c:d,box:[],dyn:[],balls:[],dish:[],tor:[],crys:[],fans:[],t:0,state:0,fire:0,wind:d.wind,cp:0,done:0,maga:!has(k)};const add=(x0,x1,z0,z1,t,b,o)=>{const q={x0:min(x0,x1),x1:max(x0,x1),z0:min(z0,z1),z1:max(z0,z1),t:Y0+t,b:Y0+b,...o};(o&&o.kind?R.dyn:R.box).push(q);return q};
 R.floor=(x0,x1,z0,z1,t=0)=>add(x0,x1,z0,z1,t,t-14);R.block=(x,z,w,l,h)=>add(x-w/2,x+w/2,z-l/2,z+l/2,h,-.5);
 R.wall=z=>{for(const s of[-1,1])add(s*1.8,s*d.w,z-.5,z+.5,4.2,-1,{tall:1})};
 R.door=(x,z,f)=>add(x-1.8,x+1.8,z-.3,z+.3,4,-.2,{kind:'door',f,up:1});R.wood=(x,z)=>add(x-1.8,x+1.8,z-.35,z+.35,3,-.2,{kind:'wood',hp:1});
 R.lift=(x,z,x2,z2,T)=>add(x-1.8,x+1.8,z-1.8,z+1.8,0,-.7,{kind:'lift',a:[x,z],c:[x2,z2],T,vx:0,vz:0});
 R.tog=(x,z,s)=>add(x-1.8,x+1.8,z-1.8,z+1.8,0,-5,{kind:'tog',s,k:s===0?0:1});
 R.ball=(x,z)=>R.balls.push({x,y:Y0+.8,z,ox:x,oz:z,vx:0,vy:0,vz:0,r:.8,M:S(1,1,1)});R.dsh=(x,z)=>R.dish.push({x,z,y:Y0,on:0});
 R.torch=(x,z,src)=>{R.tor.push({x,z,y:Y0,src,lit:src,t:0});add(x-.3,x+.3,z-.3,z+.3,1.2,-.2,{thin:1})};R.cry=(x,z,t=0)=>{R.crys.push({x,z,y:Y0+t,fl:0});add(x-.35,x+.35,z-.35,z+.35,t+1.8,t-.2,{thin:1})};
 R.fan=(x,z,y,h,f)=>R.fans.push({x,z,y:Y0+y,h,f,on:!f,a:0,k:f?0:1});
 /* たいこ */R.songs=[];R.bells=[];R.song=(B,seq,z)=>{const g={B:B.map(([x,z2,c])=>{const b={x,z:z2,c,y:Y0,fl:0,g:null};add(x-.45,x+.45,z2-.45,z2+.45,1.7,-.2,{thin:1});R.bells.push(b);return b}),seq,z,t:0,i:-1,pos:0,done:0,st:'off'};g.B.forEach(b=>b.g=g);R.songs.push(g)};
 /* 光と鏡 */R.mirs=[];R.srcs=[];R.rcvs=[];R.beam=[];R.mir=(x,z,s)=>{R.mirs.push({x,z,y:Y0,s,a:s?PI/4:-PI/4});add(x-.4,x+.4,z-.4,z+.4,1.7,-.2,{thin:1})};R.src=(x,z,dx,dz)=>{R.srcs.push({x,z,dx,dz});add(x-.4,x+.4,z-.4,z+.4,1.5,-.2,{thin:1})};R.rcv=(x,z)=>{R.rcvs.push({x,z,on:0});add(x-.4,x+.4,z-.4,z+.4,1.5,-.2,{thin:1})};
 /* 氷 */R.ices=[];R.iceG=(C,Rw,z0,st,s0,g0)=>{const X=i=>(i-(C-1)/2)*2,Z=j=>z0-j*2;add(X(0)-1,X(C-1)+1,Z(Rw-1)-1,Z(0)+1,.03,-.3,{kind:'slab'});for(const[i,j]of st)R.block(X(i),Z(j),1.84,1.84,1.5);const q=add(X(s0[0])-.92,X(s0[0])+.92,Z(s0[1])-.92,Z(s0[1])+.92,1.84,.03,{kind:'ice'}),o={q,c:[...s0],ok:0,mv:0,g:[X(g0[0]),Z(g0[1])],free:(i,j)=>i>=0&&j>=0&&i<C&&j<Rw&&!st.some(s=>s[0]===i&&s[1]===j),
   reset(){if(o.ok)return;o.c=[...s0];o.mv=0;o.set(X(s0[0]),Z(s0[1]));puff(700,300,.3,.14)},set(x,z){q.x0=x-.92;q.x1=x+.92;q.z0=z-.92;q.z1=z+.92},
   push(dx,dz){if(o.mv||o.ok)return;let[i,j]=o.c,n=0;while(o.free(i+dx,j-dz)){i+=dx;j-=dz;n++}if(!n){puff(160,90,.12,.2);return}o.c=[i,j];o.mv=1;swish(1600,.35,.16);puff(900,500,.25,.12)},
   step(dt){if(!o.mv)return;const x=(q.x0+q.x1)/2,z=(q.z0+q.z1)/2,tx=X(o.c[0]),tz=Z(o.c[1]),l=hypot(tx-x,tz-z),m=min(l,15*dt);if(l>.001)o.set(x+(tx-x)/l*m,z+(tz-z)/l*m);if(random()<.6)spark(x,Y0+.1,z,random()*2-1,1+random(),random()*2-1,.14,.5,[.85,.97,1],.8,3);if(l-m<.001){o.set(tx,tz);o.mv=0;cam.shake=.1;puff(200,90,.15,.3);if(o.c[0]===g0[0]&&o.c[1]===g0[1]){o.ok=1;note(330,0,.12,1.6,1)}}}};R.ices.push(o)};
 /* まぼろしの道 */R.show=0;R.ghost=(z0,L)=>L.forEach(([i,j],k)=>add((i-2)*2.6-1.3,(i-2)*2.6+1.3,z0-j*2.6,z0-(j+1)*2.6,0,-.5,{kind:'gho',lit:0,k}));
 /* おわん */R.cups=[];R.cupS=null;R.cup=(X,z,N)=>{const g={X,z,N,lv:0,st:'off',t:0,done:0,n:0,L:X.map((x,i)=>({x,z,i,up:0}))};for(const x of X)add(x-.6,x+.6,z-.6,z+.6,1.3,-.2,{thin:1});R.cups=g.L;R.cupS=g};
 /* かずの石 */R.sums=[];R.dies=[];R.sum=(L,to,z)=>{const g={to,z,ok:0,L:L.map(([x,z2,n])=>{const d={x,z:z2,n,on:0,fl:0,y:Y0};add(x-.55,x+.55,z2-.55,z2+.55,1.3,-.2,{thin:1});R.dies.push(d);return d})};g.L.forEach(d=>d.sm=g);R.sums.push(g)};
 /* ひとふで */R.sets=[];R.tiles=(C,Rw,z0,H)=>{const g={L:[],ok:0,cur:null};for(let j=0;j<Rw;j++)for(let i=0;i<C;i++)if(!H.some(h=>h[0]===i&&h[1]===j)){const x=(i-(C-1)/2)*2.6,z=z0-1.3-j*2.6;g.L.push(add(x-1.24,x+1.24,z-1.24,z+1.24,0,-.6,{kind:'tile',lit:0,g}))}R.sets.push(g)};
 d.mk(R);if(d.boss)R.alt=[0,-90];R.alt=[R.alt[0],Y0+(R.alt[2]||0),R.alt[1]];add(R.alt[0]-.5,R.alt[0]+.5,R.alt[2]-.5,R.alt[2]+.5,(R.alt[1]-Y0)+1,(R.alt[1]-Y0)-.2,{thin:1});if(d.boss)R.maga=0;
 /* 部屋の形を1つの立体に */const m=Mesh(),c=hex(d.t),dk=c.map(v=>v*.84);for(const b of R.box)if(!b.thin)m.box((b.x0+b.x1)/2,(b.t+b.b)/2,(b.z0+b.z1)/2,(b.x1-b.x0)/2,(b.t-b.b)/2,(b.z1-b.z0)/2,b.tall?dk:c,0,8);
 const w=Mesh(),quad=(p,n,t,a,h)=>{const s=w.v.length/11,q=[0,1,0],sg=dot(cross(t,q),n)>0?1:-1;for(const[i,j]of[[-1,0],[1,0],[1,1],[-1,1]])w.v.push(p[0]+t[0]*i*sg*a,p[1]+j*h,p[2]+t[2]*i*sg*a,...n,...dk,0,9);w.ix.push(s,s+1,s+2,s,s+2,s+3)};
 const L=(4-d.z1)/2,zc=(4+d.z1)/2,top=d.wind?36:20;quad([-d.w,Y0-14,zc],[1,0,0],[0,0,1],L,top);quad([d.w,Y0-14,zc],[-1,0,0],[0,0,1],L,top);quad([0,Y0-14,d.z1],[0,0,1],[1,0,0],d.w,top);quad([0,Y0-14,4],[0,0,-1],[1,0,0],d.w,top);
 if(G.rm)for(const q of G.rm){gl.deleteVertexArray(q.vao);gl.deleteBuffer(q.b);gl.deleteBuffer(q.i)}G.rm=[m.done(),w.done()];foods=[];
 calm();endCine();pend=null;room=R;hero.p=[0,Y0,1];putHero(0,Y0,1,0);cam.pitch=.4;$('mapb').style.display='none';if(d.boss){startDragon(R);return}big(d.n,has(k)?'もう 解いた ほこら':d.s,2.6);[0,7,12].forEach((q,i)=>note(220*2**(q/12),i*.25,.1,3.5,1))}
function leaveRoom(){if(!room||trans)return;const k=room.k;go2(()=>{const[x,z]=k===99?[-34,-208]:HOKO[k];foods=[];bossOn=null;room=null;$('mapb').style.display='';const Y=H(x,z+7.5),y=camYaw(x,Y,z+7.5,PI,[1.4,-1.4,1.65,-1.65,1.15,-1.15,1.9,-1.9,2.3,-2.3]);putHero(x,Y,z+7.5,y);cam.yaw=y;cam.pitch=.2;cam.d=9.2*FAR})}
const roomAll=()=>room.box.concat(room.dyn);
function roomTop(x,z,y){let h=Y0-60,b=null;const f=q=>{if(q.t<=y&&q.t>h&&x>q.x0-.14&&x<q.x1+.14&&z>q.z0-.14&&z<q.z1+.14&&!q.gone){h=q.t;b=q}};room.box.forEach(f);room.dyn.forEach(f);room.tb=b;return h}
function camH(x,z){if(!room)return H(x,z);let h=-99;const f=q=>{if(!q.gone&&(q.tall||q.kind==='door'||q.kind==='wood')&&x>q.x0-.3&&x<q.x1+.3&&z>q.z0-.3&&z<q.z1+.3)h=max(h,q.t)};room.box.forEach(f);room.dyn.forEach(f);return h}
/* p を箱の外へおしだす。ぶつかった面の向きを返す */
function roomPush(p,r,h,lo=.38){let hit=null;const w=room.c.w-r;if(p[0]<-w){p[0]=-w;hit=[1,0]}if(p[0]>w){p[0]=w;hit=[-1,0]}if(p[2]>4-r){p[2]=4-r;hit=[0,-1]}if(p[2]<room.c.z1+r){p[2]=room.c.z1+r;hit=[0,1]}
 const f=q=>{if(q.gone||q.t<=p[1]+lo||q.b>=p[1]+h)return;const cx=clamp(p[0],q.x0,q.x1),cz=clamp(p[2],q.z0,q.z1);let dx=p[0]-cx,dz=p[2]-cz,d=hypot(dx,dz);if(d>=r)return;if(d<1e-5){const e=[[p[0]-q.x0,-1,0],[q.x1-p[0],1,0],[p[2]-q.z0,0,-1],[q.z1-p[2],0,1]].sort((a,b)=>a[0]-b[0])[0];p[0]+=e[1]*(e[0]+r);p[2]+=e[2]*(e[0]+r);hit=[e[1],e[2]];return}dx/=d;dz/=d;p[0]=cx+dx*r;p[2]=cz+dz*r;hit=[dx,dz]};room.box.forEach(f);room.dyn.forEach(f);return hit}
function chime(a=1){[0,4,7,12].forEach((s,i)=>note(587*a*2**(s/12),i*.08,.1,1.8,1))}
function roomStep(dt){const R=room,o=hero,p=o.p;R.t+=dt;R.fire=max(0,R.fire-dt);fightT=0;ringStep(dt);
 if(R.dr&&!dragonStep(R,dt))return;
 if(p[1]<Y0-9&&!trans){say('おっとっと！',1);puff(500,120,.4,.14);if(R.dr&&o.hp>1)o.hp--;go2(()=>{const c=R.c0||R.cps[0];putHero(c[0],Y0+(c[2]||0),c[1],0);cam.pitch=.4})}
 const on=o.st==='ground'?(roomTop(p[0],p[2],p[1]+.3),R.tb):null;if(on&&!on.kind)for(const c of R.cps)if(p[2]<=c[1]+1.5&&(!R.c0||c[1]<R.c0[1])&&abs(p[1]-Y0-(c[2]||0))<1)R.c0=c;
 for(const h of R.hints)if(p[2]<=h[0]&&!h.no)tip('r'+R.k+h[0],h[1],5);
 for(const q of R.dyn){if(q.kind==='lift'){const a=(1-cos(R.t/q.T*2*PI))/2,k=ss(.06,.94,a),x=mix(q.a[0],q.c[0],k),z=mix(q.a[1],q.c[1],k),dx=x-(q.x0+q.x1)/2,dz=z-(q.z0+q.z1)/2;q.x0+=dx;q.x1+=dx;q.z0+=dz;q.z1+=dz;if(on===q){p[0]+=dx;p[2]+=dz}}
  else if(q.kind==='door'){const w=q.f()?0:1;if(!w&&!q.rung){q.rung=1;chime();cam.shake=.12;puff(80,50,.9,.22)}q.up=clamp(q.up+(w?1:-1)*dt*.9,0,1);q.t=Y0+4*q.up-.06*(1-q.up);if(q.up<=0)q.gone=1;else q.gone=0}
  else if(q.kind==='tog'){const w=q.s===R.state?1:0;/* 沈むときは少し待つ */q.w=w?0:(q.w||0)+dt;q.k=clamp(q.k+(w?dt*2.4:q.w>.55?-dt*1.1:0),0,1);q.t=Y0-3.6*(1-q.k)+(!w&&q.w<.55?.03*sin(R.t*60):0)}
  else if(q.kind==='wood'&&q.burn){q.burn+=dt;if(random()<.9)spark(mix(q.x0,q.x1,random()),mix(Y0,q.t,random()),q.z1+.1,random()-.5,2+random()*2,random()*.6,.4+random()*.4,.6,random()<.5?[1,.6,.2]:[1,.85,.4],.9,-1);if(q.burn>1.5&&!q.gone){q.gone=1;chime()}}}
 for(const f of R.fans){f.on=f.f?f.f():true;f.k=clamp(f.k+(f.on?1:-1)*dt*2,0,1);f.a+=dt*9*f.k}
 for(const c of R.crys)c.fl=max(0,c.fl-dt);
 for(const t of R.tor)if(t.lit&&!t.src){const all=R.tor.every(q=>q.lit);if(all)t.t=99;else if((t.t-=dt)<=0){t.lit=0;puff(300,120,.2,.1)}}
 for(const b of R.balls)ballStep(b,dt);
 if(R.dr)return;roomExt(R,dt,on,p);
 /* 祭だん */const A=R.alt,d=hypot(p[0]-A[0],p[2]-A[2]);if(d<2&&abs(p[1]-A[1])<1.6&&!R.done){R.done=1;if(R.maga){hok[R.k]=true;hokSeen[R.k]=true;keepHok();R.maga=0;o.hp=hpMax();o.sta=o.smax;for(let i=0;i<40;i++){const a=random()*6.28;spark(A[0],A[1]+1.6,A[2],cos(a)*random()*4,random()*5,sin(a)*random()*4,.15+random()*.2,1.3,i%2?[.6,1,.85]:[1,.9,.5],1,3)}chime(1.25);const n=hok.filter(x=>x).length;pend={k:{p:[...A]},t:0,last:n===HOKO.length,n:R.k+1,txt:n===HOKO.length?['勾玉が ぜんぶ そろった',R.c.pow[1]]:[R.c.pow[0]+'を 手にいれた',R.c.pow[1]],say:['ずっしり重いぞ！','胸が熱くなる！','足がかるい！','いい風じゃ！','いい音じゃ！','まぶしいのう！','ひんやりするぞ！','見えたぞ！','一筆にて 候！','目は ごまかせぬ！','そろばんも とくいじゃ！','ぴかりと きた！','つるりと いけた！','ふみ のこしなし！','きわめたり！'][R.k]};count()}else leaveRoom()}
 if(R.done&&!pend&&!cine&&!trans&&room)leaveRoom()}
function roomExt(R,dt,on,p){R.show=max(0,R.show-dt);for(const o of R.ices)o.step(dt);
 if(on&&on.kind==='gho'&&!on.lit){on.lit=1;note(660*2**((on.k%7)*2/12),0,.06,.7,1)}
 for(const g of R.sets){if(g.ok)continue;const rs=()=>{if(g.L.some(q=>q.lit)){for(const q of g.L)q.lit=0;puff(300,120,.3,.16);say('さいしょから！',.9)}g.cur=null};if(on&&on.kind==='tile'&&on.g===g){const m=min(p[0]-on.x0,on.x1-p[0],p[2]-on.z0,on.z1-p[2]);if(on!==g.cur&&m>(on.lit?.5:.2)){if(on.lit){rs();on.lit=1;g.cur=on}else{on.lit=1;g.cur=on;const n=g.L.filter(q=>q.lit).length;note(392*2**(n/12),0,.08,.8,1);if(n===g.L.length){g.ok=1;say('できた！',1)}}}}else if(on&&!on.kind)rs()}
 /* たいこの お手本 */for(const b of R.bells)b.fl=max(0,b.fl-dt);R.songs.forEach((g,i)=>{if(g.done||p[2]>g.z||i&&!R.songs[i-1].done)return;g.t+=dt;const ring=b=>{b.fl=.45;note(262*2**([0,4,7,12][b.c]/12),0,.16,1.5);puff(140+b.c*30,60,.18,.22)};
  if(g.st==='off'){if(g.t>.9){g.st='demo';g.t=0;g.i=-1;g.pos=0}}else if(g.st==='demo'){const k=floor(g.t/.72);if(k>g.i&&k<g.seq.length){g.i=k;ring(g.B[g.seq[k]])}if(k>=g.seq.length){g.st='wait';g.t=0;say('さあ、まねるぞ！',1)}}else if(g.st==='wait'&&g.t>11){g.st='off';g.t=0}});
 for(const d of R.dies)d.fl=max(0,d.fl-dt);
 /* おわん まぜまぜ */{const g=R.cupS;if(g&&!g.done&&p[2]<-2){g.t+=dt;const st=q=>{g.st=q;g.t=0},L=g.L;
  if(g.st==='off'){if(g.t>.5){for(const c of L){c.b=0;c.x=g.X[c.i];c.z=g.z}g.n=0;L[floor(random()*L.length)].b=1;st('show');say('よく見ておれ！',1.2)}}
  else if(g.st==='show'){const u=min(ss(0,.4,g.t),ss(1.7,1.3,g.t));for(const c of L)c.up=u;if(g.t>1.9)st('mix')}
  else if(g.st==='mix'){const T_=[.62,.46,.34][g.lv];if(!g.sw){const a=floor(random()*L.length);let b=floor(random()*(L.length-1));if(b>=a)b++;g.sw=[L[a],L[b],L[a].x,L[b].x];g.t=0;puff(700+random()*300,500,.1,.08)}const u=ss(0,1,g.t/T_),[a,b,xa,xb]=g.sw;a.x=mix(xa,xb,u);b.x=mix(xb,xa,u);a.z=g.z+sin(u*PI)*1.5;b.z=g.z-sin(u*PI)*1.5;if(g.t>=T_){g.sw=null;g.t=0;if(++g.n>=g.N[g.lv]){st('pick');say('さあ、どれじゃ！',1.4)}}}
  else if(g.st==='open'){for(const c of L)c.up=(c===g.hit||g.t>.7)?min(1,c.up+dt*4):c.up;if(g.t>2){for(const c of L)c.up=0;if(g.win){if(++g.lv>=3){g.done=1;say('みごと！',1.4);for(const c of L)c.up=c.b}else st('off')}else st('off')}}}}
 /* 光をたどる */R.beam=[];for(const q of R.rcvs)q.w=0;for(const m of R.mirs)m.a+=angd(m.a,m.s?PI/4:-PI/4)*min(1,dt*12);
 for(const q of R.srcs){let x=q.x,z=q.z,dx=q.dx,dz=q.dz,P=[[x,z]],la=q;for(let n=0;n<16;n++){let hit=null,l=.4;for(;l<70;l+=.2){const a=x+dx*l,b=z+dz*l;const t=[...R.mirs,...R.rcvs,...R.srcs].find(m=>m!==la&&abs(m.x-a)<.25&&abs(m.z-b)<.25);if(t){hit=t;break}if(abs(a)>R.c.w||b>4||b<R.c.z1||R.box.some(k=>!k.thin&&k.t>Y0+1.2&&a>k.x0&&a<k.x1&&b>k.z0&&b<k.z1)||R.dyn.some(k=>!k.gone&&k.kind==='door'&&a>k.x0&&a<k.x1&&b>k.z0&&b<k.z1))break}
   if(!hit){P.push([x+dx*l,z+dz*l]);break}P.push([hit.x,hit.z]);if(hit.a===undefined){if('on'in hit)hit.w=1;break}[dx,dz]=hit.s?[-dz,-dx]:[dz,dx];x=hit.x;z=hit.z;la=hit}R.beam.push(P)}
 for(const q of R.rcvs){if(q.w&&!q.on)note(880,0,.1,1.6,1);q.on=q.w}}
function roomRib(V,Q){const R=room;if(!R||!R.beam)return;const C=[1,.93,.5];for(const P of R.beam)for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],l=hypot(c-a,d-b)||1,nx=-(d-b)/l,nz=(c-a)/l,y=Y0+1.25;for(const[w,k]of[[.17,.25],[.05,.95]]){Q([a+nx*w,y,b+nz*w],[a-nx*w,y,b-nz*w],[c+nx*w,y,d+nz*w],[c-nx*w,y,d-nz*w],k,k,C);Q([a,y+w,b],[a,y-w,b],[c,y+w,d],[c,y-w,d],k,k,C)}}}
function buildBell(c){const m=Mesh(1.3),D='#7a5534';for(const s of[-1,1])m.tube([[.5*s,-.1,0],[.42*s,1.75,0]],.06,D);m.box(0,1.75,0,.62,.06,.08,D);m.ell(0,1.05,0,.46,.46,.40,c,0,3);m.ell(0,1.05,.30,.30,.30,.14,'#fff6e0');m.ell(0,1.05,.42,.10,.10,.04,c);m.ell(0,.03,0,.55,.07,.4,'#8d9aa3');return m.done()}
function buildCup(){const m=Mesh(1.3);m.grid(36,14,(u,w)=>{const a=u*2*PI,t=w*PI/2;const q=[cos(a)*1.0*sin(t)**.7,1.25*cos(t)**.6+.02,sin(a)*1.0*sin(t)**.7];q.n=[0,1,0];return q},'#b3261f',0,7.5);m.tube([[0,1.22,0],[0,1.46,0]],.42,'#8a1a16',0,7,1,18);m.grid(36,2,(u,w)=>{const a=u*2*PI;return[cos(a)*1.02,.05+.12*w,sin(a)*1.02]},'#f0b63a',0,4.5);return m.done()}
function buildOrb(){const m=Mesh(1.3);m.ell(0,0,0,.42,.42,.42,'#ffe27a',0,4);return m.done()}
function buildDie(n,l){const m=Mesh(1.1),C=l?'#ffdf80':'#8f9aa4',D=l?'#c8322c':'#3a4450',P=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,1],[-1,1],[1,-1]],[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]]][n];m.box(0,.8,0,.62,.62,.62,C,0,l?4:0);m.box(0,.09,0,.75,.1,.75,'#6c767e');for(const[x,y]of P){const k=n===1?.20:.125;m.ell(x*.33,.8+y*.33,.62,k,k,.03,D,0,l?4:7);m.ell(x*.33,1.42,y*.33,k,.03,k,D,0,l?4:7)}return m.done()}
function buildShroom(c){const m=Mesh(1.4);m.tube([[0,-.06,0],[0,.14,0],[0,.32,0]],w=>.085-.03*sin(w*PI*.8),'#dfe4f4',0,7,1,16);m.ell(0,.27,0,.235,.19,.235,c,0,7,0,0,.52);m.ell(0,.268,0,.225,.02,.225,'#c8d4ff',0,4);for(let i=0;i<9;i++){const a=i*2.4,t=.25+.11*(i%3),q=[sin(t*PI)*cos(a),cos(t*PI),sin(t*PI)*sin(a)];m.ell(q[0]*.232,.27+q[1]*.187,q[2]*.232,.03,.02,.03,'#eaf2ff',0,4)}return m.done()}
function buildMir(){const m=Mesh(1.2);m.tube([[0,-.1,0],[0,.6,0]],w=>.34-.16*w,'#8d9aa3',0,0,1,14);m.box(0,1.25,0,.52,.62,.05,'#d9a93a',0,3);m.box(0,1.25,0,.44,.54,.065,'#dff4ff',0,4);return m.done()}
function buildSrc(c){const m=Mesh(1.2);m.tube([[0,-.1,0],[0,.75,0]],w=>.36-.14*w,'#8d9aa3',0,0,1,14);m.ell(0,1.25,0,.34,.42,.34,c,0,4);m.tube([[0,.74,0],[0,.84,0]],.30,'#d9a93a',0,3,1,14);return m.done()}
function ballStep(b,dt){const o=hero,p=o.p;if(b.set){const d=b.set;b.x=mix(b.x,d.x,min(1,dt*6));b.z=mix(b.z,d.z,min(1,dt*6));b.y=mix(b.y,d.y+b.r-.12,min(1,dt*6));const w=b.r+.36,dx=p[0]-b.x,dz=p[2]-b.z,l=hypot(dx,dz)||.01;if(l<w&&p[1]<b.y+.5){p[0]=b.x+dx/l*w;p[2]=b.z+dz/l*w}return}
 const dx=b.x-p[0],dz=b.z-p[2],l=hypot(dx,dz)||.01,w=b.r+.36;if(l<w&&abs(p[1]+.7-b.y)<1.2){const nx=dx/l,nz=dz/l,rel=(o.v[0]-b.vx)*nx+(o.v[2]-b.vz)*nz;if(rel>0){b.vx+=nx*rel*.75;b.vz+=nz*rel*.75}const k=w-l;b.x+=nx*k*.5;b.z+=nz*k*.5;p[0]-=nx*k*.5;p[2]-=nz*k*.5}
 const n=max(1,Math.ceil(hypot(b.vx,b.vz)*dt/.2)),h=dt/n;for(let i=0;i<n;i++){const ox=b.x,oz=b.z;b.x+=b.vx*h;b.z+=b.vz*h;const q=[b.x,b.y-b.r,b.z],c=roomPush(q,b.r*.92,1.4,.3);if(c){const d=b.vx*c[0]+b.vz*c[1];if(d<0){b.vx-=c[0]*d*1.45;b.vz-=c[1]*d*1.45;if(d<-2.5)puff(130,60,.12,min(.25,-d*.03))}b.x=q[0];b.z=q[2]}
  const g=roomTop(b.x,b.z,b.y-b.r+.35)+b.r;if(b.y>g+.03){b.vy-=20*h;b.y=max(g,b.y+b.vy*h)}else{b.y=g;b.vy=0;const f=exp(-h*.55);b.vx*=f;b.vz*=f;if(hypot(b.vx,b.vz)<.12)b.vx=b.vz=0}
  const mx=b.x-ox,mz=b.z-oz;if(mx||mz)b.M=mul(mul(RX(mz/b.r),RZ(-mx/b.r)),b.M)}
 for(const d of room.dish)if(!d.on&&hypot(b.x-d.x,b.z-d.z)<.95&&hypot(b.vx,b.vz)<11&&abs(b.y-b.r-d.y)<.3){d.on=1;b.set=d;b.vx=b.vz=0;puff(90,55,.3,.35);note(330,0,.12,1.6,1)}
 if(b.y<Y0-9)Object.assign(b,{x:b.ox,z:b.oz,y:Y0+3,vx:0,vy:0,vz:0})}
function roomAim(){let b=null,m=3.3;const p=hero.p,R=room,t=(q,y=q.y)=>{const d=hypot(q.x-p[0],q.z-p[2]);if(d<m&&abs(y-p[1])<2){m=d;b=q}};R.balls.forEach(q=>q.set||t(q,q.y-.8));R.crys.forEach(q=>t(q));R.tor.forEach(q=>t(q));R.bells.forEach(q=>t(q));R.mirs.forEach(q=>t(q));R.dies.forEach(q=>t(q));if(R.cupS&&R.cupS.st==='pick')R.cups.forEach(q=>t({x:q.x,z:q.z,y:Y0}));R.ices.forEach(o=>o.ok||t({x:(o.q.x0+o.q.x1)/2,z:(o.q.z0+o.q.z1)/2,y:Y0}));return b}
function roomStrike(a,r){if(room.dr){dragonHit(a,r);return}const R=room,p=hero.p,inR=(q,k)=>hypot(q.x-p[0],q.z-p[2])-k<r-.5&&!a.hit.has(q),pop=(q,c)=>{a.hit.add(q);stopT=.05;cam.shake=max(cam.shake,.08);for(let i=0;i<10;i++)spark(q.x,(q.y||Y0)+1.1,q.z,random()*5-2.5,random()*4,random()*5-2.5,.14+random()*.14,.5,c,1,6)};
 for(const q of R.balls)if(!q.set&&inR(q,.8)&&abs(q.y-.8-p[1])<1.6){const dx=q.x-p[0],dz=q.z-p[2],l=hypot(dx,dz)||1,v=a.n>=2?11:7.5;q.vx=dx/l*v;q.vz=dz/l*v;pop(q,[1,.95,.7]);puff(200,70,.14,.35)}
 for(const q of R.crys)if(inR(q,.35)&&abs(q.y-p[1])<2.2){if(q.f){q.fl=.25;pop(q,[.9,.85,1]);note(1047,0,.1,1.4,1);q.f();continue}R.state^=1;q.fl=.25;pop(q,[.7,1,.95]);note(880,0,.12,1.4,1);note(R.state?1320:660,.07,.1,1.4,1)}
 if(!a.ext){const L=[...R.bells,...R.mirs,...R.dies,...(R.cupS&&R.cupS.st==='pick'?R.cups:[]),...R.ices.filter(o=>!o.ok&&!o.mv).map(o=>({o,x:(o.q.x0+o.q.x1)/2,z:(o.q.z0+o.q.z1)/2}))].map(q=>[hypot(q.x-p[0],q.z-p[2])-(q.o?.9:.4),q]).filter(q=>q[0]<r-.5).sort((a,b)=>a[0]-b[0])[0];if(L){a.ext=1;const q=L[1];stopT=.05;cam.shake=max(cam.shake,.07);for(let i=0;i<8;i++)spark(q.x,Y0+1.1,q.z,random()*5-2.5,random()*4,random()*5-2.5,.14,.5,q.o?[.8,.96,1]:[1,.9,.55],1,6);
  if(q.sm){const g=q.sm;if(!g.ok){q.on^=1;q.fl=.3;const n=g.L.reduce((a,d)=>a+(d.on?d.n:0),0);note(330*2**(min(n,18)/12),0,.12,1.2,1);if(n===g.to){g.ok=1;say(`${n}！ ぴったり！`,1.6);chime(1.2)}else say(`いま ${n}（めざせ ${g.to}）`,2)}}else if(q.up!==undefined){const g=R.cupS;g.st='open';g.t=0;g.hit=q;g.win=q.b;if(q.b){say(['あたり！','またまた あたり！','ぜんぶ あたり！'][g.lv],1.4);note(784,.1,.1,1.4,1);note(1047,.2,.1,1.6,1)}else{say('はずれ…！ もう一度',1.4);puff(200,100,.4,.2)}}else if(q.o){const dx=q.x-p[0],dz=q.z-p[2];if(abs(dx)>abs(dz))q.o.push(Math.sign(dx),0);else q.o.push(0,Math.sign(dz))}else if(q.g){const g=q.g;q.fl=.45;note(262*2**([0,4,7,12][q.c]/12),0,.16,1.5);puff(140+q.c*30,60,.18,.25);if(!g.done&&g.st!=='demo'){g.st='wait';g.t=0;if(g.B[g.seq[g.pos]]===q){if(++g.pos===g.seq.length){g.done=1;say('みごと！',1.2)}}else{g.pos=0;g.st='off';g.t=-.6;say('ちがう！ もう一度',1.1);setTimeout(()=>puff(180,90,.4,.2),160)}}}else{q.s^=1;note(q.s?784:659,0,.1,1,1);puff(400,300,.1,.1)}}}
 for(const q of R.tor)if(q.lit&&inR(q,.3)&&!R.lk){if(R.fire<=0){puff(300,900,.3,.14);swish(900,.35,.12)}a.hit.add(q);R.fire=8}
 if(R.fire>0){for(const q of R.tor)if(!q.lit&&inR(q,.3)){q.lit=1;q.t=18;R.fire=8;pop(q,[1,.65,.25]);note(494,0,.1,1.4,1)}for(const q of R.dyn)if(q.kind==='wood'&&!q.burn){const x=clamp(p[0],q.x0,q.x1),z=clamp(p[2],q.z0,q.z1);if(hypot(x-p[0],z-p[2])<r){q.burn=.01;swish(500,.8,.16);say('もえよ！',1)}}}}
function roomDraw(one,sh){const R=room;gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);const I=S(1,1,1);if(sh)gl.disable(gl.CULL_FACE);one(G.rm[0],I);if(!sh&&!R.c.boss)one(G.rm[1],I);gl.disable(gl.CULL_FACE);
 for(const q of R.dyn){if(q.gone)continue;if(q.kind==='gho'&&!q.lit&&(R.show<=0||R.show<1.2&&sin(R.t*26)>.1))continue;const g=q.kind==='ice'?G.ice:q.kind==='slab'?G.slab:q.kind==='tile'?G.tl[q.lit||q.g.ok?1:0]:q.kind==='gho'?q.lit?G.tl[1]:G.gho:q.kind==='door'?G.door:q.kind==='wood'?G.wood:q.kind==='lift'?G.lift:q.s?G.cubeR:G.cubeB;if(q.kind==='wood'){for(let i=0;i<6;i++){const w=(q.x1-q.x0)/6;one(g,chain(T(q.x0+w*(i+.5),Y0+1.5+.08*sin(i*5),(q.z0+q.z1)/2),S(w*.93,3+.16*sin(i*5),.32)))}for(const y of[.8,2.2])one(g,chain(T((q.x0+q.x1)/2,Y0+y,q.z1),S(q.x1-q.x0,.28,.16)));continue}one(g,chain(T((q.x0+q.x1)/2,(q.t+q.b)/2,(q.z0+q.z1)/2),S(q.x1-q.x0,q.t-q.b,q.z1-q.z0)))}
 for(const b of R.bells){const k=1+.22*b.fl/.45;one(G.bell[b.c],chain(T(b.x,b.y,b.z),S(k,k,k)))}for(const c of R.cups){one(G.cup,T(c.x,Y0+c.up*1.5,c.z));if(c.b&&c.up>.02)one(G.orb,T(c.x,Y0+.5,c.z))}for(const d of R.dies){const k=1+.3*d.fl;one(G.die[d.on||d.sm.ok&&d.on?1:0][d.n-1],chain(T(d.x,Y0,d.z),S(k,k,k)))}for(const m of R.mirs)one(G.mir,chain(T(m.x,Y0,m.z),RY(m.a)));for(const q of R.srcs)one(G.src,T(q.x,Y0,q.z));for(const q of R.rcvs)one(G.rcv[q.on?1:0],T(q.x,Y0,q.z));for(const o of R.ices)one(G.dish[o.ok],T(o.g[0],Y0+.03,o.g[1]));
 for(const d of R.dish)one(G.dish[d.on],T(d.x,d.y,d.z));for(const b of R.balls)one(G.ball,chain(T(b.x,b.y,b.z),S(b.r,b.r,b.r),b.M));for(const t of R.tor)one(G.torch[t.src?1:0],T(t.x,t.y,t.z));
 for(const c of R.crys)one(G.cry[c.fl>0||c.f?2:R.wind?(R.state?2:0):R.state],chain(T(c.x,c.y,c.z),RY(R.t*.8)));for(const f of R.fans){const M=T(f.x,f.y,f.z);one(G.fan,M,chain(M,RY(f.a)))}
 if(R.dr){dragonDraw(one,R.dr);for(const f of foods)one(G.food,chain(T(f.x,f.y+.12+.08*sin(time*3+f.x),f.z),RY(time*1.6)));return}one(G.altar,T(...R.alt));if(R.maga)one(G.maga[R.k],chain(T(R.alt[0],R.alt[1]+1.75+.1*sin(R.t*2),R.alt[2]),RY(R.t*1.3),S(1.5,1.5,1.5)))}
function roomFx(add){const R=room;for(const d of R.dies)if(d.on)add(d.x,Y0+.8,d.z+.3,2.6,[1,.85,.4],.35);for(const b of R.bells)if(b.fl>0)add(b.x,Y0+1.1,b.z+.3,3.6*b.fl/.45,hex(BLC[b.c]),.6*b.fl/.45);for(const P of R.beam||[])for(const[x,z]of P)add(x,Y0+1.25,z,1.3,[1,.93,.55],.4);for(const t of R.tor)if(t.lit){const k=t.src?1.4:t.t<4?.55+.2*sin(R.t*20):1;for(let i=0;i<9;i++){const q=(i/9+R.t*1.1+i*.37)%1,a=i*2.4;add(t.x+cos(a)*.16*k*(1-q),t.y+1.2+q*.95*k,t.z+sin(a)*.16*k*(1-q),(.55*(1-q)+.1)*k,[1,mix(.88,.35,q),.2],.75*(1-q))}add(t.x,t.y+1.5,t.z,3.4*k,[1,.6,.25],.16)}
 for(const f of R.fans)if(f.k>.02)for(let i=0;i<30;i++){const q=(i/30+R.t*.42+i*.37)%1,a=i*2.4+q*2.5,r=.5+(i%5)*.45;for(let j=0;j<3;j++)add(f.x+cos(a-j*.05)*r,f.y+q*f.h-j*.32,f.z+sin(a-j*.05)*r,.24-j*.05,[.75,1,.95],.62*f.k*min(1,q*6)*(1-q)*(1-j*.25))}
 for(const c of R.crys)add(c.x,c.y+1.3,c.z,2.2,c.f?[.6,1,.85]:R.wind?(R.state?[.5,1,.8]:[1,.45,.35]):R.state?[.4,.7,1]:[1,.45,.35],.22);
 if(R.dr){dragonPt(add,R.dr);if(R.fire<=0)return}
 if(R.maga)add(R.alt[0],R.alt[1]+1.75,R.alt[2],3.2+.3*sin(R.t*3),[1,.95,.6],.32);if(!R.dr)for(let i=0;i<14;i++){const q=(i/14+R.t*.12)%1,a=i*2.4+R.t*.3;add(R.alt[0]+cos(a)*1.1,R.alt[1]+.2+q*3.5,R.alt[2]+sin(a)*1.1,.14,[.6,1,.95],.8*(1-q))}
 if(R.fire>0&&G.hb){const m=G.hb.subarray(112,128),L=SWL[swordLv()]+.1;hero.draw=max(hero.draw,.3);for(let i=0;i<9;i++){const z=-.2-(i/9)*(L-.2),k=.5+.5*random();add(m[8]*z+m[12]+.06*sin(R.t*30+i),m[9]*z+m[13]+.10*k,m[10]*z+m[14],.24+.20*k,i%2?[1,.55,.15]:[1,.85,.35],R.fire<2?.4+.3*sin(R.t*22):.75)}}}

/* ───────── 地図 ───────── */
const RN=['はじまりの野','石ばしらの里','さくらの丘','西の高台','雪の 北国','もみじの 谷','砂の 浜','すすきの 原','ほのおの 島','竹の 島','花の 島','月の 島'],mapS={z:1,x:0,y:0,sel:null,rv:-1,rt:0,base:null,fog:[],raf:0};
const regOf=(x,z)=>{let b=0,m=1e9;x+=(vn(x*.02+5,z*.02)-.5)*50;z+=(vn(x*.02,z*.02+9)-.5)*50;YAGURA.forEach((q,i)=>{const d=hypot(x-q[0],z-q[1]);if(d<m){m=d;b=i}});return b};
function baseMap(){const n=HALF,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),d=im.data,h=(i,j)=>hgt[clamp(j,0,N)*W+clamp(i,0,N)];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=i*2,b=j*2,v=h(a,b),gx=h(a+2,b)-h(a-2,b),gz=h(a,b+2)-h(a,b-2),sl=hypot(gx,gz)/4,X=a-HALF,Z=b-HALF;let c;
  if(v<0){const t=clamp(-v/9,0,1);c=[mix(158,95,t),mix(205,159,t),mix(200,174,t)]}else if(v<2)c=[238,222,176];else{const g=vn(X*.02,Z*.02),t=clamp(v/70,0,1);c=[mix(178,206,t)+g*14,mix(196,190,t)+g*10,mix(118,140,t)];{const q=v<2?0:bioAt(X,Z);if(q)c=[,[226,234,242],[222,176,112],[236,214,160],[224,204,122],[104,84,84],[128,176,104],[240,188,200],[122,128,176]][q].map(w=>w-clamp(v/70,0,1)*14+g*8)}if(v>128)c=[246,246,244];if(sl>1.1){const q=clamp((sl-1.1)*1.6,0,1);c=[mix(c[0],168,q),mix(c[1],146,q),mix(c[2],124,q)]}
   if(Math.floor(v/12)!==Math.floor(h(a+2,b)/12)||Math.floor(v/12)!==Math.floor(h(a,b+2)/12))c=c.map(q=>q*.84);if(hypot(X,Z)<240&&min(segd(X,Z,PATH),segd(X,Z,PATH2),segd(X,Z,PATH3))<2.4)c=[232,206,150]}
  const L=v<0?1:clamp(1+(gx+gz)*-.035,.68,1.18);if(v>=0&&(h(a+2,b)<0||h(a-2,b)<0||h(a,b+2)<0||h(a,b-2)<0))c=[92,78,60];const k=(j*n+i)*4;for(let q=0;q<3;q++)d[k+q]=c[q]*L;d[k+3]=255}x.putImageData(im,0,0);
 for(const t of trees){x.fillStyle=['#6f9a48','#e79ab4','#4d7f55','#cf5f33','#9db9c4','#d9a92f','#5f9a48','#4a3a3c'][t[0]];x.beginPath();x.arc((t[1]+HALF)/2,(t[3]+HALF)/2,t[4]>3?5:1.7,0,7);x.fill()}mapS.base=c;
 mapS.fog=YAGURA.map((_,k)=>{const m=128,c=document.createElement('canvas');c.width=c.height=m;const x=c.getContext('2d'),im=x.createImageData(m,m);for(let j=0;j<m;j++)for(let i=0;i<m;i++){const X=i*12-HALF,Z=j*12-HALF,q=(j*m+i)*4,s=vn(i*.16+k*9,j*.16)*.6+vn(i*.4,j*.4+k)*.4;im.data[q]=mix(196,240,s);im.data[q+1]=mix(202,236,s);im.data[q+2]=mix(200,222,s);im.data[q+3]=regOf(X,Z)===k?250*(1-ss(675,735,min(hypot(X,Z),hypot(abs(X)-650,abs(Z)-650)+575)-34*(s-.5))):0}x.putImageData(im,0,0);return c})}
function openMap(rv=-1){if(typeof rv!=='number')rv=-1;if(room||trans||cine||stry||run||kt||dress||ck||fi||pend||hero.dead||paused)return;paused=true;mapS.rv=rv;mapS.rt=0;mapS.sel=null;$('map').style.display='block';mapS.z=1.55;mapS.x=mapS.y=0;if(rv>=0){mapS.x=YAGURA[rv][0]*.8;mapS.y=YAGURA[rv][1]*.8}else{mapS.x=hero.p[0]*.55;mapS.y=hero.p[2]*.5}mapInfo();const f=()=>{if($('map').style.display!=='block')return;drawMap();requestAnimationFrame(f)};mapS.last=performance.now();f()}
function closeMap(){$('map').style.display='none';paused=false;last=0}
function mapPts(){const L=[],o=(x,z)=>mapO[regOf(x,z)];L.push({k:'gt',x:-34,z:-222,n:'天空の門',done:win,show:gateOn||win,off:win?'風の龍が 見まもっている':'山頂の鳥居で 風くいが まっている'});L.push({k:'st',x:0,z:212,dx:0,dz:0,yaw:0,n:'はじまりの丘',w:1,show:1});
 ONSEN.forEach(([x,z],i)=>L.push({k:'on',x,z,dx:6,dz:3,yaw:0,n:'温泉',w:hot[i],show:hot[i]||o(x,z),off:'一度 入ると ワープできる'}));
 HOKO.forEach(([x,z],i)=>L.push({k:'hk',x,z,dx:0,dz:5.5,yaw:0,n:RULE[i].n,w:hokSeen[i],done:has(i),show:hokSeen[i]||o(x,z),off:'近くまで 行くと ワープできる',i}));
 CAMP.forEach(([x,z],i)=>L.push({k:'cp',x,z,n:'鬼のとりで',done:camps[i].open,show:o(x,z)||camps[i].open,off:camps[i].open?'もう おとした':camps[i].clear?'宝箱が まっている':'鬼が 宝を まもっている'}));
 YAGURA.forEach(([x,z],i)=>L.push({k:'yg',x,z,n:RN[i]+'の やぐら',done:mapO[i],show:1,off:mapO[i]?'この あたりの地図は ひらいた':'てっぺんまで 登ると 地図がひらく'}));
 KAZA.forEach(q=>{const x=q.p[0],z=q.p[2];if(YAGURA.some(y=>hypot(x-y[0],z-y[1])<5))return;L.push({k:'kz',x,z,n:'風車',done:q.got,show:q.got||o(x,z),off:q.got?'もう まわした':'まだ 止まっている'})});TRK.forEach((t,i)=>{const[x,z]=t.L[0];L.push({k:'sl',x,z,dx:t.sx,dz:t.sz,yaw:t.yaw,n:t.n,w:race[i].seen,show:race[i].seen||o(x,z),done:race[i].m,off:'近くまで 行くと ワープできる',i})});
 L.push({k:'vl',x:VIL[0],z:VIL[1],dx:0,dz:19,yaw:0,n:opened()?'鬼の里':'鬼の里 よてい地',w:opened()>0,show:1,off:'とりでを 落とすと 鬼が ひっこしてくる'});L.push({k:'ka',x:ARENA[0],z:ARENA[1],dx:0,dz:25,yaw:0,n:'百人組手の 土俵',w:kumi.seen,show:kumi.seen||o(...ARENA),off:'近くまで 行くと ワープできる'});NU.forEach(([x,z],i)=>L.push({k:'nu',x,z,n:nu[i]?NUS[i].n+'が いた所':NUS[i].n,done:nu[i],show:win&&nu[5],off:nu[i]?'もう たおした':'島の主。龍に乗って 行こう'}));SWP.forEach((q,i)=>L.push({k:'sw',x:q.x,z:q.z,n:bag.sw[i]?'刀が ささっていた 岩':SWD[i+3].n,done:bag.sw[i],show:!bag.sw[i],off:NEED[i]?`岩に ささっている。勾玉が ${NEED[i]}こ いる`:'岩に ささっている。ぬきに 行こう'}));for(const q of goals())L.push({k:'tg',...q,show:1});if(win)RINGS.forEach((q,i)=>ringOk[i]||L.push({k:'rg',x:q[0],z:q[2],n:'空の輪',show:1,off:'龍に乗って くぐろう'}));return L.filter(q=>q.show)}
function mapPos(){const w=SW,h=SH,k=min(w,h-150)/1540*mapS.z;return{w,h,k,cx:w/2-mapS.x*k,cy:(h-60)/2-mapS.y*k}}
function drawMap(){const c=$('mc'),r=min(devicePixelRatio||1,2),m=mapPos(),t=performance.now();mapS.rt+=min(.25,(t-mapS.last)/1000);mapS.last=t;if(c.width!==(m.w*r|0)||c.height!==(m.h*r|0)){c.width=m.w*r|0;c.height=m.h*r|0}const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.fillStyle='#5f9fae';x.fillRect(0,0,m.w,m.h);x.imageSmoothingEnabled=true;const D0=[m.cx-HALF*m.k,m.cy-HALF*m.k,N*m.k,N*m.k];x.drawImage(mapS.base,...D0);
 mapS.fog.forEach((f,i)=>{const a=!mapO[i]?1:mapS.rv===i?1-ss(.5,2,mapS.rt):0;if(a>0){x.globalAlpha=a;x.drawImage(f,...D0);x.globalAlpha=1}});
 const P=(X,Z)=>[m.cx+X*m.k,m.cy+Z*m.k];x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';RN.forEach((n,i)=>{if(!mapO[i]||mapS.rv===i&&mapS.rt<1.2)return;const[a,b]=P(...[[70,176],[-190,170],[176,-96],[-236,-84],[20,-500],[500,-20],[60,520],[-510,10],[650,-728],[-650,-728],[650,728],[-650,728]][i]);x.font='600 15px "Hiragino Mincho ProN","Noto Serif JP",serif';x.lineWidth=4;x.strokeStyle='#fdf6e4d0';x.strokeText(n,a,b);x.fillStyle='#4a3a28';x.fillText(n,a,b)});
 const ic=q=>{const[a,b]=P(q.x,q.z),s=mapS.sel&&mapS.sel.x===q.x&&mapS.sel.z===q.z&&mapS.sel.k===q.k;x.save();x.translate(a,b);if(s)x.scale(1.4,1.4);x.lineWidth=2;x.strokeStyle='#fff';const C=(R,f)=>{x.beginPath();x.arc(0,0,R,0,7);x.fillStyle=f;x.fill();x.stroke()};x.globalAlpha=q.done&&q.k!=='hk'&&q.k!=='yg'?.6:1;
  if(q.k==='on'){C(11,q.w?'#e2604a':'#8d8f90');x.lineWidth=2;x.beginPath();for(const d of[-4,0,4]){x.moveTo(d,2);x.quadraticCurveTo(d-2.5,-1,d,-3.5);x.quadraticCurveTo(d+2,-5.5,d,-7)}x.moveTo(-6,3);x.quadraticCurveTo(0,8,6,3);x.stroke()}
  else if(q.k==='hk'){C(11,q.done?'#2f8f8a':q.w?'#2f7fd0':'#8d8f90');x.beginPath();x.moveTo(-6.5,-4.5);x.lineTo(6.5,-4.5);x.moveTo(-5,-1);x.lineTo(5,-1);x.moveTo(-3.5,-4.5);x.lineTo(-3.5,6);x.moveTo(3.5,-4.5);x.lineTo(3.5,6);x.stroke()}
  else if(q.k==='cp'){x.beginPath();x.moveTo(-5,8);x.lineTo(-5,-9);x.strokeStyle='#4a2a22';x.stroke();x.beginPath();x.moveTo(-5,-9);x.lineTo(8,-5);x.lineTo(-5,0);x.fillStyle=q.done?'#9a9a94':'#cf2f2a';x.fill();x.strokeStyle='#fff';x.lineWidth=1.2;x.stroke()}
  else if(q.k==='yg'){x.strokeStyle='#4a3524';x.lineWidth=2.2;x.beginPath();x.moveTo(-5,8);x.lineTo(-3,-3);x.moveTo(5,8);x.lineTo(3,-3);x.moveTo(-4,3);x.lineTo(4,3);x.stroke();x.fillStyle=q.done?'#b5793e':'#7f7468';x.beginPath();x.moveTo(-8,-3);x.lineTo(0,-10);x.lineTo(8,-3);x.fill();x.stroke()}
  else if(q.k==='kz'){for(let i=0;i<8;i++){x.rotate(PI/4);x.beginPath();x.moveTo(0,0);x.lineTo(7.5,0);x.quadraticCurveTo(7,4.5,3.4,3.8);x.fillStyle=q.done?BL8[i%4]:'#77706a';x.fill()}}
  else if(q.k==='sl'){C(11,q.w?['#2f9a5c','#c98a4a','#8f9aa6','#d9a520'][q.done||0]:'#8d8f90');x.beginPath();x.moveTo(-6,-5);x.lineTo(6,5);x.lineTo(-6,5);x.closePath();x.fillStyle='#fff';x.fill()}
  else if(q.k==='vl'){C(12,q.w?'#b5532c':'#8d8f90');x.fillStyle='#fff';x.beginPath();x.moveTo(-8,0);x.lineTo(0,-7.5);x.lineTo(8,0);x.closePath();x.fill();x.fillRect(-5,0,10,6)}
  else if(q.k==='ka'){C(12,q.w?'#3a3f52':'#8d8f90');x.beginPath();x.arc(0,0,6.5,0,7);x.strokeStyle='#ffd66b';x.lineWidth=3;x.stroke()}
  else if(q.k==='tg'){C(9,'#e2389a');x.fillStyle='#fff';x.fillRect(-1.6,-5.5,3.2,6.5);x.fillRect(-1.6,2.6,3.2,3)}
  else if(q.k==='nu'){C(13,q.done?'#8d8f90':'#a5281f');x.fillStyle='#ffe3a0';x.beginPath();x.moveTo(-6,5);x.quadraticCurveTo(-9,-3,-7,-9);x.quadraticCurveTo(-4,-4,0,-4);x.quadraticCurveTo(4,-4,7,-9);x.quadraticCurveTo(9,-3,6,5);x.quadraticCurveTo(0,9,-6,5);x.fill();x.fillStyle='#4a1a14';x.fillRect(-4,-1,3,2.5);x.fillRect(1,-1,3,2.5)}
  else if(q.k==='sw'){C(11,'#2a8f78');x.beginPath();x.moveTo(0,7);x.lineTo(0,-3.5);x.moveTo(-4.5,-3.5);x.lineTo(4.5,-3.5);x.moveTo(0,-3.5);x.lineTo(0,-7.5);x.strokeStyle='#fff';x.lineWidth=2.4;x.stroke()}
  else if(q.k==='rg'){x.beginPath();x.arc(0,0,6,0,7);x.lineWidth=4;x.strokeStyle='#ffcf3d';x.stroke()}
  else if(q.k==='gt'){C(13,'#8a3fd0');x.beginPath();x.moveTo(-7.5,-5);x.lineTo(7.5,-5);x.moveTo(-6,-1);x.lineTo(6,-1);x.moveTo(-4,-5);x.lineTo(-4,7);x.moveTo(4,-5);x.lineTo(4,7);x.stroke()}else{C(8,'#f0b63a')}x.restore()};mapPts().sort((a,b)=>(a.k==='kz'?0:1)-(b.k==='kz'?0:1)).forEach(ic);
 if(pin){const[a,b]=P(...pin);x.fillStyle='#d857c8';x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(a,b);x.lineTo(a-7,b-14);x.arc(a,b-16,7.5,PI*.9,PI*.1);x.closePath();x.fill();x.stroke()}
 {const[a,b]=P(hero.p[0],hero.p[2]);x.save();x.translate(a,b);x.beginPath();x.arc(0,0,15+3*sin(t*.004),0,7);x.fillStyle='#2f64c440';x.fill();x.rotate(-hero.yaw);x.beginPath();x.moveTo(0,-13);x.lineTo(8.5,9);x.lineTo(0,4.5);x.lineTo(-8.5,9);x.closePath();x.fillStyle='#1f56c0';x.strokeStyle='#fff';x.lineWidth=2.5;x.stroke();x.fill();x.restore()}}
function mapInfo(){const q=mapS.sel,t=$('mt'),w=$('mw');t.textContent='';const sm=v=>{const e=document.createElement('small');e.textContent=v;t.append(e)};w.style.display='none';if(q){t.append(q.n);if(q.w){sm(q.k==='sl'?q.done?`${MEDAL[q.done]}メダル　${race[q.i].t.toFixed(1)}秒`:'まだ すべっていない':q.k==='vl'?`住人 ${opened()}人`:q.k==='ka'?kumi.n?`いちばんは ${kumi.n}人ぬき`:'鬼に つぎつぎ いどむ':q.done?'もう 解いた ほこら':q.k==='hk'?'まだ 解いていない':'ひとっとびで 行ける');w.textContent='ワープ';w.style.display=''}else sm(q.off||'')}
 else if(pin&&mapS.tapPin){t.append('目印を つけた');sm('ピンクの光が 立っている');w.textContent='けす';w.style.display=''}else if(mapS.rv>=0){t.append(RN[mapS.rv]+'の 地図が ひらいた');sm('アイコンを タップすると わかる')}else{t.append(`勾玉 ${hok.filter(v=>v).length} / ${HOKO.length}　とりで ${camps.filter(v=>v.open).length} / 5　風車 ${got()} / 12`);sm(mapO.some(v=>!v)?'雲の所は やぐらに登ると 見える':'なにもない所を タップで 目印')}}
function mapPick(px,py){const m=mapPos();let b=null,d=26;for(const q of mapPts()){const l=hypot(m.cx+q.x*m.k-px,m.cy+q.z*m.k-py)-(q.w?6:0);if(l<d){d=l;b=q}}mapS.sel=b;mapS.tapPin=false;if(!b){const x=(px-m.cx)/m.k,z=(py-m.cy)/m.k;if(hypot(x,z)<470){pin=[x,z];mapS.tapPin=true}}else puff(700,900,.06,.08);mapInfo()}
{const c=$('mc'),pt=new Map();let mv=0,pd=0;c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId)}catch(_){}pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)mv=0;pd=0});
 const lim=()=>{mapS.z=clamp(mapS.z,1,6);mapS.x=clamp(mapS.x,-760,760);mapS.y=clamp(mapS.y,-760,760)};
 c.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];mv+=hypot(dx,dy);const k=mapPos().k*pt.size;if(mv>7){mapS.x-=dx/k;mapS.y-=dy/k}pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===2){const[p,q]=[...pt.values()],l=hypot(p[0]-q[0],p[1]-q[1]);if(pd)mapS.z*=l/pd;pd=l;mv=99}lim()});
 const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);if(e.type==='pointerup'&&!pt.size&&mv<=7)mapPick(e.clientX,e.clientY)};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('wheel',e=>{e.preventDefault();mapS.z*=exp(-e.deltaY*.002);lim()},{passive:false});
 $('mi').onclick=()=>{mapS.z*=1.5;lim()};$('mo').onclick=()=>{mapS.z/=1.5;lim()};$('mx').onclick=()=>closeMap();$('mw').onclick=()=>{if(mapS.sel&&mapS.sel.w)warp(mapS.sel);else{pin=null;mapS.tapPin=false;mapInfo()}}}

/* ───────── 天気 ───────── k: 0晴れ 1くもり 2雨 3雷雨 */
const W_={k:0,t:110,wet:0,rain:0,storm:0,rb:0,rbT:0,fl:0,next:5,zap:0};let bolts=[],win=false,gateOn=false,stry=null;
function setW(k,t){const was=W_.k;W_.k=k;W_.t=t||[90+random()*60,16,50+random()*22,48][k];if(k===0&&was>1&&D.night<.3)W_.rbT=45}
function weatherStep(dt){const w=W_,p=hero.p,ap=(k,v,s)=>w[k]+=clamp(v-w[k],-dt*s,dt*s);w.fl=max(0,w.fl-dt*3.2);for(let i=bolts.length;i--;)if((bolts[i].t+=dt)>.42)bolts.splice(i,1);if(room&&!stry)return;
 if(!stry){w.t-=dt;if(w.t<=0){if(w.k===0)setW(1);else if(w.k===1){const q=random();setW(q<.58?2:q<.86?3:0)}else setW(0)}}
 ap('wet',[0,.55,.85,1][w.k],.12);ap('rain',w.k>1?1:0,.2);ap('storm',w.k===3?1:0,.25);w.rbT-=dt;ap('rb',w.rbT>0&&w.rain<.3&&D.night<.4?1:0,.18);
 if(stry||cine||hero.dead)return;if(w.rain>.8&&w.k===2)tip('rain','雨の日は 崖も おすべりも よくすべる！',4);if(w.storm>.8)tip('storm','かみなりだ。高い所は あぶない！',4);
 if(w.storm>.6&&!kt){w.next-=dt;if(w.next<=0){w.next=4+random()*5;const f=foes.filter(e=>live(e)&&hypot(e.x-p[0],e.z-p[2])<48&&hypot(e.x-p[0],e.z-p[2])>5);if(f.length&&random()<.45){const e=f[floor(random()*f.length)];bolt(e.x,H(e.x,e.z),e.z);hitFoe(e,6,0,0,3,6)}else{const a=random()*6.28,r=90+random()*170,x=clamp(p[0]+cos(a)*r,-740,740),z=clamp(p[2]+sin(a)*r,-740,740);bolt(x,max(0,H(x,z)),z,r)}}
  const g=H(p[0],p[2]),up=p[1]-g,top=p[1]>60&&[[14,0],[-14,0],[0,14],[0,-14]].every(q=>H(p[0]+q[0],p[2]+q[1])<p[1]-3),ex=hero.st==='glide'&&up>16||up>4&&hero.st==='ground'||top;
  if(ex){w.zap+=dt;if(w.zap>.4&&random()<dt*30)spark(p[0]+random()*1.6-.8,p[1]+.6+random()*1.6,p[2]+random()*1.6-.8,random()*3-1.5,random()*3,random()*3-1.5,.12,.3,[1,.95,.5],1,0);if(w.zap>.5&&!w.war){w.war=1;say('びりびりする…！',1.6);puff(1500,1700,.5,.07)}if(w.zap>3.4){w.zap=0;w.war=0;bolt(p[0],p[1],p[2]);hurt(2,p[0]+random()-.5,p[2]+random()-.5)}}else{w.zap=max(0,w.zap-dt*2);if(w.zap<=0)w.war=0}}else w.zap=0}
function bolt(x,y,z,d=0){const P=[[x,y,z]];let a=x,b=z;const h=d>60?120:46;for(let i=1;i<=11;i++){a+=(random()-.5)*h*.10;b+=(random()-.5)*h*.10;P.push([a,y+h*i/11,b])}bolts.push({P,t:0,w:d>60?1.3:.32});W_.fl=d>60?.55:1;if(d<60){cam.shake=.4;for(let i=0;i<24;i++){const q=random()*6.28;spark(x,y+.3,z,cos(q)*random()*8,random()*7,sin(q)*random()*8,.16+random()*.2,.5,[1,.95,.6],1,9)}}
 setTimeout(()=>{puff(d>60?70:120,30,1.4,d>60?.22:.5);swish(d>60?160:700,d>60?1.6:.7,d>60?.12:.28)},d*2.4)}
function skyMood(){const w=W_,f=w.wet;if(f>.01){const n=D.night,g=[.52-.36*n,.57-.36*n,.64-.34*n],l=1-.35*w.storm;D.top=D.top.map((x,i)=>mix(x,g[i]*.72*l,f*.85));D.hor=D.hor.map((x,i)=>mix(x,g[i]*1.12*l,f*.85));D.sunc=D.sunc.map(x=>x*(1-.72*f));D.amb=D.amb.map(x=>x*(1-.10*f-.14*w.storm))}if(w.fl>0){D.amb=D.amb.map(x=>x+w.fl*.45);D.hor=D.hor.map(x=>x+w.fl*.18)}}
function weatherFx(V,Q,rt,c){for(const b of bolts){const a=(1-b.t/.42)*(b.t>.10&&b.t<.16?.25:1),C=[1,.97,.78];for(const[w,k]of[[b.w*3.2,.28],[b.w,1]])for(let i=0;i<b.P.length-1;i++){const A=b.P[i],B=b.P[i+1],o=(p,s)=>[p[0]+rt[0]*w*s,p[1],p[2]+rt[2]*w*s];Q(o(A,-1),o(A,1),o(B,-1),o(B,1),a*k,a*k,C)}}
 if(!room&&W_.rain>.03){const f=(a,b)=>((a%b)+b)%b,L=.30+.35*(1-D.night);for(let i=0;i<260;i++){const x=c[0]+fwd[0]*8+f(i*7.31+time*5-c[0]-fwd[0]*8,24)-12,y=c[1]+f(i*3.77-time*27-c[1],17)-6,z=c[2]+fwd[2]*8+f(i*11.13-c[2]-fwd[2]*8,24)-12,w=.011;const A=[x-rt[0]*w,y,z-rt[2]*w],B=[x+rt[0]*w,y,z+rt[2]*w],E=[A[0]-.17,y+1.05,A[2]],F=[B[0]-.17,y+1.05,B[2]];Q(A,B,E,F,L*W_.rain,0,[.86,.93,1])}}
 if(room&&room.dr)dragonFx(V,Q,rt)}
function weatherPt(add,c){if(room||W_.rain<.1)return;for(let i=0;i<46;i++){const q=(time*2.6+i*.137)%1,k=floor(time*2.6+i*.137)*17.3+i*91.7,x=c[0]+fwd[0]*8+(sin(k)*43758.5%1)*13,z=c[2]+fwd[2]*8+(cos(k*1.7)*24634.6%1)*13,h=max(H(x,z),0);if(abs(h-c[1])<9)add(x,h+.05+q*.12,z,.07+q*.22,[.88,.95,1],.55*(1-q)*W_.rain)}}

/* ───────── 物語 ───────── */
const kz=i=>KAZA[i].p,hy=(x,z)=>H(x,z);
const INTRO=[
 {d:6,s:'この島には いつも\nいい風が ふいていた',p:u=>{const a=-.35+u*.45;return[sin(a)*640,205-u*26,cos(a)*640]},a:u=>[0,45,0],on(){W_.wet=0;setW(0,200);D.h=8.5}},
 {d:5.5,s:'風車は くるくる まわり\nみんな なかよく くらしていた',p:u=>[kz(0)[0]+4-u*2,kz(0)[1]+2.6,kz(0)[2]+6.5-u],a:u=>[kz(0)[0],kz(0)[1]+2.1,kz(0)[2]],on(){KAZA[0].spin=60}},
 {d:7,dr:.35,s:'ある夜 山のてっぺんに\n黒い龍「風くい」が あらわれ\n島の風を ぜんぶ のみこんだ',p:u=>[70-u*22,176+u*6,-96-u*14],a:u=>[-34,184,-204],on(){W_.k=3;W_.wet=1;W_.storm=1;D.h=17.4;W_.t=99;setTimeout(()=>stry&&bolt(-10,160,-250,80),1500);setTimeout(()=>stry&&bolt(-80,140,-230,80),3600)}},
 {d:5.5,s:'風車は 止まり\n鬼たちが あばれだした',p:u=>[4-u*4,hy(-6,0)+4.6,15-u*2],a:u=>[-6,hy(-6,0)+1.4,0],on(){W_.rain=0;W_.k=1}},
 {d:6,s:'島の風を とりもどすため\nひとりの男が やってきた',p:u=>[1.6-u*1.2,hy(0,212)+1.5+u*.1,206.2+u*1.2],a:u=>[0,hy(0,212)+1.35,212],on(){home();W_.wet=.2;W_.storm=0;setW(0,110);D.h=8.4;say('お滑りいたす！',5)}}];
const DR=()=>room&&room.dr||{x:0,y:Y0+3,z:-18};
const ENDING=[
 {d:6,w:'風の龍',s:'……よくぞ わしの目を\nさましてくれた',p:u=>[3.4-u*1.4,Y0+2.6,-7.5-u],a:u=>[DR().x,DR().y+.2,DR().z]},
 {d:7,w:'風の龍',s:'黒い雲に とりつかれ\n風を のみこんで おったのじゃ',p:u=>[-4.5+u,Y0+1.6,-9.5],a:u=>[DR().x,DR().y+.3,DR().z]},
 {d:5.5,w:'おすべり侍',s:'なんの\nすべって おっただけで ござる',p:u=>[1.5-u*.7,Y0+1.5,-14.2+u*.8],a:u=>[0,Y0+1.3,-10],on(){hero.p=[0,Y0,-10];hero.yaw=0}}];
const ENDING2=[
 {d:7,s:'島に 風が もどった',p:u=>{const a=.5-u*.6;return[sin(a)*400,150-u*30,cos(a)*400]},a:u=>[0,60,-40],on(){D.h=9;W_.k=0;W_.wet=0;W_.rain=W_.storm=0;W_.rbT=60;W_.rb=1;W_.t=200}},
 {d:5.5,s:'十二の風車が\nいきおいよく まわりだす',p:u=>[kz(0)[0]+3-u*2,kz(0)[1]+2.6,kz(0)[2]+6-u*.6],a:u=>[kz(0)[0],kz(0)[1]+2.2,kz(0)[2]],on(){KAZA.forEach(k=>k.spin=12)}},
 {d:7,s:'おすべり侍の旅は\nまだまだ つづく',p:u=>[-34+5*sin(.5+u*.6),hy(-34,-203)+2.2+u*1.5,-203+6.5*cos(.5+u*.6)+u*3],a:u=>[-34,hy(-34,-203)+1.5+u*1.5,-203],on(){hero.p=[-34,hy(-34,-203),-203];hero.yaw=PI+.4}}];
const GATE=[{d:6.5,dr:3.5,s:'山頂の「天空の門」が ひらいた\n風くいとの 決戦だ',p:u=>[14-u*10,182+u*3,-158-u*6],a:u=>[-34,172,-212]}];
function story(L,cb){endCine();pend=null;stry={L,i:-1,t:0,cb};hero.v=[0,0,0];sayT=0;$('say').style.opacity=0;$('tip').style.opacity=0;tipT=0;bigT=0;$('big').style.opacity=0;$('hud').classList.add('cine');$('nar').classList.add('on');nextShot()}
function nextShot(){const q=stry;q.i++;q.t=0;if(q.i>=q.L.length){endStory();return}const e=q.L[q.i],n=$('nt');n.textContent='';if(e.w){const w=document.createElement('span');w.id='nw';w.textContent=e.w;n.append(w)}n.append(e.s);if(e.tap){const w=document.createElement('span');w.style.cssText='display:block;font-size:15px;opacity:.8';w.textContent='▼';n.append(w)}if(e.on)e.on();[0,7].forEach((s,i)=>note((stry.i%2?196:220)*2**(s/12),i*.2,.07,4))}
function endStory(){const q=stry;stry=null;$('nar').classList.remove('on');$('hud').classList.remove('cine');cam.sm=null;cam.free=0;$('say').style.opacity=0;sayT=0;if(q.cb)q.cb()}
function stepStory(dt){stry.t+=dt;if(stry.t>stry.L[stry.i].d)nextShot()}
$('nar').addEventListener('pointerdown',e=>{if(stry&&e.target.id!=='ns'&&stry.t>.6)nextShot()});$('ns').onclick=()=>{if(!stry)return;const L=stry.L;for(let i=stry.i+1;i<L.length;i++)if(L[i].on)L[i].on();endStory()};

/* ───────── 天空の門と 風くい ───────── */
const ready=()=>win||got()>=8&&opened()>=3&&hok.slice(0,4).every(x=>x);
function gateStep(p){if(!gateOn&&!win&&ready()&&!pend&&fightT<=0&&hero.st==='ground'&&!trans){gateOn=true;store('gate','1');const P=[...p],y=hero.yaw;story(GATE,()=>{putHero(...P,y);tip('gt','山頂の 光る鳥居を くぐろう',5)});return}
 const d=hypot(p[0]+34,p[2]+212);if(d<5&&abs(p[1]-H(-34,-212))<4){if(!ready())tip('lock'+got()+opened(),`天空の門：風車 ${min(8,got())}/8　とりで ${min(3,opened())}/3　はじめの勾玉 ${hok.slice(0,4).filter(x=>x).length}/4`,5);else if(abs(p[0]+34)<1.7&&abs(p[2]+212)<.9&&!trans){puff(200,1400,.8,.14);go2(()=>enterRoom(99))}}}
const SKY={n:'天空の決戦場',s:'',sky:[.42,.38,.55],t:'#a7a3c4',w:24,z1:-44,wind:1,boss:1,
 mk(R){R.floor(-14,14,-9,-27);R.floor(-9,9,-4,-32);R.floor(-12,12,-6,-30);for(const[x,z]of[[-15.5,-18],[15.5,-18],[0,-2.4],[0,-33.6]])R.fan(x,z,-1.5,21,()=>R.dr&&R.dr.st==='high');R.cps=[[0,-9]];R.hints=[]}};
function startDragon(R){hero.hp=hpMax();putHero(0,Y0,-9,0);cam.pitch=.3;R.c0=[0,-9];R.dr={k:'boss',x:0,y:Y0+9,z:-34,yaw:PI,s:2.2,hp:170,max:170,n:'風くい',st:'intro',t:0,a:-PI/2,tr:[],n0:0,ph:0,orb:[],mark:[],fl:0,win:win?1:0,seg:[]};const d=R.dr;for(let i=0;i<120;i++)d.tr.push([0,Y0+9+i*.12,-34-i*.25]);
 if(win){d.st='calm';say('風の龍どの！',2);return}tipT=0;$('tip').style.opacity=0;big('風くい','島の風を かえしてもらおう',2.8);puff(60,34,1.6,.5);swish(200,1.4,.2)}
const TAP=(i,n)=>1-(i/n)**2*.75,CUM=(n,k)=>{let a=0;return Array.from({length:n},(_,i)=>a+=k*TAP(i,n))},CD=CUM(18,1.12),CS=CUM(21,1);
const dragonNear=r=>{const d=room.dr,p=hero.p;return!d.win&&(d.st==='down'||d.y<Y0+3)&&hypot(d.x-p[0],d.z-p[2])-1.2<r};
function dragonStep(R,dt0){const d=R.dr,o=hero,p=o.p,C=[0,-18];foodStep(dt0);
 if(o.dead){o.dead+=dt0;if(o.dead>1.7)$('dark').style.opacity=1;if(o.dead>2.6){Object.assign(o,{dead:0,hp:hpMax()});$('dark').style.opacity=0;putHero(0,Y0,-9,0);o.inv=3;d.hp=[170,113,57][d.ph];d.st='circle';d.t=0;d.orb=[];d.mark=[];say('まだまだ！',1.4)}return false}
 const dt=slowT>0?dt0*.2:dt0;d.t+=dt;d.fl=max(0,d.fl-dt0);if(d.win){/* なかなおりのあと */bossOn=null;d.a+=dt*.5;move(C[0]+cos(d.a)*15,Y0+4+sin(d.a*2)*1.2,C[1]+sin(d.a)*15,9);return true}
 fightT=1.2;bossOn=d;if(!mrkN){mrkN=true;label()}const dx=p[0]-d.x,dz=p[2]-d.z,dl=hypot(dx,dz)||1,st=(s)=>{d.st=s;d.t=0;d.k=0};
 function move(x,y,z,sp,face){const ex=x-d.x,ey=y-d.y,ez=z-d.z,l=hypot(ex,ey,ez)||.01,m=min(l*min(1,dt*4),sp*dt);d.x+=ex/l*m;d.y+=ey/l*m;d.z+=ez/l*m;const w=face!==undefined?face:l>.4?atan2(-ex,-ez):d.yaw;d.yaw+=angd(d.yaw,w)*min(1,dt*5);d.pt=mix(d.pt||0,face!==undefined?0:clamp(ey/l,-1,1)*.7,min(1,dt*4));trail()}
 function trail(){const q=d.tr[0];if(hypot(q[0]-d.x,q[1]-d.y,q[2]-d.z)>.22){d.tr.unshift([d.x,d.y,d.z]);if(d.tr.length>130)d.tr.pop()}}
 const face=atan2(-dx,-dz),ph=d.hp<=57?2:d.hp<=113?1:0;
 if(ph>d.ph&&d.st!=='dead'){d.ph=ph;d.n0=0;big(ph===1?'黒い雲が うずまいた':'風くいが 風を のみはじめた',ph===1?'かみなりに 気をつけろ':'空から 急降下斬りだ',2.4);cam.shake=.4;puff(70,34,1.3,.5);foods.push({x:3,y:Y0,z:-15,t:0},{x:-3,y:Y0,z:-21,t:0});st(ph===2?'high':'circle')}
 if(d.st==='intro'){d.a+=dt*1.1;move(cos(d.a)*17,Y0+5,C[1]+sin(d.a)*17,17);if(d.t>3)st('circle')}
 else if(d.st==='circle'){d.a+=dt*(.85+.15*d.ph);move(cos(d.a)*17,Y0+4+1.5*sin(d.a*2),C[1]+sin(d.a)*17,17+d.ph*2);if(d.t>2.4-d.ph*.35){const q=d.ph===0?['orb','aim']:d.ph===1?['bolt','aim','orb']:['aim','bolt','orb','high'];st(q[d.n0++%q.length])}}
 else if(d.st==='orb'){d.a+=dt*.12;move(cos(d.a)*14,Y0+3+.3*sin(d.t*4),C[1]+sin(d.a)*14,16,face);const n=3+(d.ph>1?1:0);if(d.k<n&&d.t>1+d.k*.62){d.k++;const m=[d.x-sin(d.yaw)*2,d.y-.2,d.z-cos(d.yaw)*2],q=[p[0]-m[0],p[1]+.8-m[1],p[2]-m[2]],l=hypot(...q)||1;d.orb.push({x:m[0],y:m[1],z:m[2],vx:q[0]/l*11,vy:q[1]/l*11,vz:q[2]/l*11,l:4});puff(500,160,.24,.2)}if(d.t>1.6+n*.62)st('circle')}
 else if(d.st==='aim'){const c=[C[0]+(d.x-C[0]),d.z-C[1]],l=hypot(...c)||1;move(c[0]/l*15,Y0+1.35,C[1]+c[1]/l*15,20,face);if(d.t>.5&&!d.k){d.k=1;puff(200,500,.7,.18)}if(d.t<1.15)d.dir=[dx/dl,dz/dl];if(d.t>1.45){st('dive');d.go=0;swish(300,.6,.3)}}
 else if(d.st==='dive'){const v=max(5,32*(1-ss(17,25,d.go)));d.x+=d.dir[0]*v*dt;d.z+=d.dir[1]*v*dt;d.go+=v*dt;d.y=mix(d.y,Y0+1.15,min(1,dt*8));d.yaw+=angd(d.yaw,atan2(-d.dir[0],-d.dir[1]))*min(1,dt*14);d.pt=0;trail();if(dl<2.1&&p[1]<Y0+2.3)hurt(1,d.x,d.z);else if(dl<4.6&&o.st==='slide'&&o.dodge&&o.t<.5&&!d.k){d.k=1;hurt(1,d.x,d.z)}const over=hypot(d.x,d.z-C[1])>12.5&&d.go>12;if(d.go>24||over){st('down');d.dn=3.3;cam.shake=.35;puff(110,40,.4,.4);burst(1,[1,1,1])}}
 else if(d.st==='down'){d.y=mix(d.y,Y0+.95,min(1,dt*7));d.pt=mix(d.pt||0,-.12,min(1,dt*6));const l=hypot(d.x,d.z-C[1]);if(l>10.5){d.x-=d.x/l*dt*9;d.z-=(d.z-C[1])/l*dt*9}if(dl<1.7&&p[1]<Y0+2){p[0]+=dx/dl*dt*7;p[2]+=dz/dl*dt*7}if(d.t>d.dn)st('circle')}
 else if(d.st==='bolt'){d.a+=dt*.7;move(cos(d.a)*17,Y0+7,C[1]+sin(d.a)*17,16);const n=5+d.ph*2;if(d.k<n&&d.t>.7+d.k*.5){d.k++;const q=d.k%2?[p[0]+o.v[0]*.3,p[2]+o.v[2]*.3]:[p[0]+random()*7-3.5,p[2]+random()*7-3.5];d.mark.push({x:q[0],z:q[1],t:0});puff(900,1300,.1,.07)}if(d.t>1.6+n*.5)st('circle')}
 else if(d.st==='high'){d.a+=dt*.55;move(cos(d.a)*6.5,Y0+12.5+.6*sin(d.t*2),C[1]+sin(d.a)*6.5,14);tip('hg','風で上へ！ 龍の上で こうげき',5);if(o.plunge&&o.t>.1){let hit=dl<2.6&&abs(d.y-p[1])<2.6;for(const q of d.seg.slice(0,8))if(hypot(q[0]-p[0],q[1]-p[1]-.3,q[2]-p[2])<2.1)hit=1;if(hit){o.plunge=0;o.v=[0,10,0];o.t=0;setSt('air');o.inv=1.5;damage(20);st('down');d.dn=5.5;say('とったぞ！',1.4);cam.shake=.5;puff(90,34,.8,.5)}}
  if(d.t>22){st('circle');rings.push({x:0,y:Y0+.14,z:C[1],t:0,R:17,c:[.8,.5,1],l:1.5,foe:1});puff(80,34,1,.5);cam.shake=.4}}
 function damage(n){d.hp-=n;d.fl=.12;stopT=.06}
 for(let i=d.orb.length;i--;){const b=d.orb[i];b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;let k=b.l<0;if(b.back){if(hypot(b.x-d.x,b.y-d.y,b.z-d.z)<2){k=1;damage(9);puff(300,70,.3,.4);if(d.st==='orb'){st('down');d.dn=2.8}}}else if(hypot(p[0]-b.x,p[1]+.8-b.y,p[2]-b.z)<.95){hurt(1,b.x-b.vx,b.z-b.vz);k=1}if(k){for(let j=0;j<10;j++)spark(b.x,b.y,b.z,random()*6-3,random()*4,random()*6-3,.25,.4,[.8,.6,1]);d.orb.splice(i,1)}}
 for(let i=d.mark.length;i--;){const m=d.mark[i];m.t+=dt;if(m.t>.95){d.mark.splice(i,1);bolt(m.x,Y0,m.z);if(hypot(p[0]-m.x,p[2]-m.z)<1.75&&p[1]<Y0+3)hurt(1,m.x+.01,m.z)}}
 if(d.hp<=0&&!stry){d.hp=0;d.st='dead';bossOn=null;fightT=0;slowT=0;o.atk=null;o.plunge=0;o.hp=max(1,o.hp);d.orb=[];d.mark=[];foods=[];W_.fl=1;cam.shake=.6;chime(.75);puff(60,30,2,.5);for(let i=0;i<90;i++){const a=random()*6.28;spark(d.x,d.y+1,d.z,cos(a)*random()*9,random()*9,sin(a)*random()*9,.3+random()*.5,1.8,i%2?[1,1,1]:[.75,.55,1],.9,1)}
  o.v=[0,0,0];o.p=[0,Y0,-10];setSt('ground');o.yaw=0;d.win=1;d.x=0;d.y=Y0+2.4;d.z=-18;d.yaw=PI;d.pt=0;d.tr=Array.from({length:130},(_,i)=>[sin(i*.10)*2.4*min(1,i*.03),Y0+2.4+i*.07+.6*sin(i*.12),-18-i*.17]);
  story(ENDING,()=>go2(()=>{win=true;store('win','1');room=null;$('mapb').style.display='';const x=-34,z=-203;putHero(x,H(x,z),z,PI+.4);foods=[];story(ENDING2,()=>{putHero(x,H(x,z),z,0);big('おしまい','龍の風：ふろしきが つかれなくなった',6);o.sta=o.smax})}))}
 return true}
function dragonHit(a,r){const d=room.dr,p=hero.p;for(const b of d.orb)if(!b.back&&hypot(b.x-p[0],b.z-p[2])<r+1){const l=hypot(d.x-b.x,d.y-b.y,d.z-b.z)||1;b.back=1;b.vx=(d.x-b.x)/l*24;b.vy=(d.y-b.y)/l*24;b.vz=(d.z-b.z)/l*24;b.l=3;stopT=.05;puff(1400,700,.12,.2);say('打ち返し！',.8)}
 if(d.win||a.hit.has(d))return;const H1=hypot(d.x-p[0],d.z-p[2])-1.3<r&&abs(d.y-p[1])<3,S1=!H1&&d.seg.some(q=>hypot(q[0]-p[0],q[2]-p[2])-.8<r&&abs(q[1]-p[1])<2.4);if(!H1&&!S1)return;a.hit.add(d);let n=PW(a)*(a.t===undefined?1.5:1)*(H1?1.25:.6)*(d.st==='down'?1.25:.7);d.hp-=n;d.fl=.10;stopT=.05;cam.shake=max(cam.shake,.12);puff(240,70,.13,.34);swish(1500,.07,.16);for(let i=0;i<14;i++)spark(mix(p[0],d.x,.7),p[1]+1.1,mix(p[2],d.z,.7),random()*8-4,random()*6,random()*8-4,.14+random()*.18,.5,has(1)?[1,.6,.25]:[1,.95,.6],1,8)}
function dragonDraw(one,d){const g=d.win?1:0;let L=0,k=0;d.seg=[];const T0=d.tr;let a=[d.x,d.y,d.z];for(let i=0;i<T0.length&&k<17;i++){const b=T0[i],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);L+=l;while(k<17&&L>CD[k]+.25){const y=d.st==='down'?max(Y0+.75,b[1]-d.t*7):b[1];d.seg.push([b[0],y+.12*sin(time*3+k*.6),b[2],atan2(-(a[0]-b[0]),-(a[2]-b[2])),clamp((a[1]-b[1])/(l||1),-1,1)*.8]);k++}a=b}
 const f=!d.win&&d.fl>0;const M=chain(T(d.x,d.y+(d.st==='down'?0:.12*sin(time*2)),d.z),RY(d.yaw),RX(d.pt||0),S(1.35,1.35,1.35));one(G.drg[g],f?chain(M,S(1.12,1.12,1.12)):M,chain(M,T(0,-.35,0),RX(d.st==='orb'||d.st==='aim'||d.st==='high'?-.38:-.08),T(0,.35,0)));d.seg.forEach((q,i)=>{const s=1.15*TAP(i,18);one(G.seg[g],chain(T(q[0],q[1],q[2]),RY(q[3]),RX(q[4]),S(s,s,s)))})}
/* 山のまわりを とんでいる すがた */
function skyDragon(one){const g=win?1:0,R=win?64:44,at=a=>[-34+cos(a)*R,(win?172:186)+7*sin(a*2.3),-204+sin(a)*R],sh=stry&&stry.L[stry.i],A=sh&&sh.dr!==undefined?sh.dr+stry.t*.13:time*(win?.16:.13);if(hypot(cam.p[0]+34,cam.p[2]+204)>620)return;for(let i=-1;i<20;i++){const a=A-(i<0?0:CS[i]*2.25/R),p=at(a),q=at(a+.01),y=atan2(-(q[0]-p[0]),-(q[2]-p[2])),s=i<0?2.5:2.2*TAP(i,21),M=chain(T(...p),RY(y),RX(clamp((q[1]-p[1])/.6,-.6,.6)),S(s,s,s));one(i<0?G.drg[g]:G.seg[g],M)}}
function dragonPt(add,d){for(const b of d.orb){for(let i=0;i<6;i++)add(b.x-b.vx*i*.02,b.y-b.vy*i*.02,b.z-b.vz*i*.02,.95-i*.12,b.back?[.6,1,1]:i?[.62,.35,1]:[.95,.85,1],.85-i*.12)}
 if(!d.win)for(let i=0;i<d.seg.length;i++){const q=d.seg[i];add(q[0]+sin(time*2+i)*.6,q[1]+.3,q[2]+cos(time*1.7+i)*.6,2.6,[.22,.17,.36],.22)}if(d.st==='high')for(let i=0;i<26;i++){const q=(i/26+time*.7)%1,a=i*2.4+time*3,r=9*(1-q);add(d.x+cos(a)*r,d.y+sin(i)*2*(1-q),d.z+sin(a)*r,.35,[.8,1,.95],.6*q)}
 for(let i=0;i<40;i++){const a=i*2.4+time*.03,r=16+((i*7)%22);add(cos(a)*r,Y0-5-(i%5)*1.4,-18+sin(a)*r,15,[.62,.58,.74],.22)}}
function dragonFx(V,Q,rt){const d=room.dr;for(const m of d.mark){const f=m.t/.95;for(const[R,a]of[[1.75,.9],[1.75*(1-f)+.05,.7]])for(let j=0;j<26;j++){const A=j/26*2*PI,B=(j+1)/26*2*PI,P=(a,r)=>[m.x+cos(a)*r,Y0+.06,m.z+sin(a)*r];Q(P(A,R-.13),P(A,R),P(B,R-.13),P(B,R),a,a,[1,.85,.25])}}
 if(d.st==='aim'&&d.dir){const[a,b]=d.dir,w=1.5,k=.18+.22*abs(sin(d.t*12)),o=(l,s)=>[d.x+a*l-b*w*s,Y0+.05,d.z+b*l+a*w*s];Q(o(2,-1),o(2,1),o(26,-1),o(26,1),k,k*.3,[1,.25,.2])}
 if(!d.win&&(d.st==='aim'||d.st==='orb'&&d.t<1)){const y=d.y+2.7,E=(x,h)=>[d.x+rt[0]*x,y+h,d.z+rt[2]*x],C=[1,.3,.22];Q(E(-.2,.5),E(.2,.5),E(-.2,1.5),E(.2,1.5),1,1,C);Q(E(-.17,.05),E(.17,.05),E(-.17,.32),E(.17,.32),1,1,C)}}

/* ───────── おすべりコース・鬼の里・龍に乗る ───────── */
let run=null,rd=null,folk=[],VQ={met:0,q:[0,0,0,0,0],herb:[0,0,0,0,0],kid:0,lan:0,dango:0},race=[{},{},{}],ringOk=[],cloth=0,ctx=null,fest=false,vcol=[];
const MEDAL=['','銅','銀','金'],GOAL=[[11.5,14.5,20],[18,23,32],[33,41,56]],CN=['みどり','さくら','こがね','にじ'];
const keepV=()=>store('vil',JSON.stringify({...VQ,cloth})),keepR=()=>store('race',JSON.stringify(race)),allMedal=()=>race.every(q=>q.m),owned=i=>[1,VQ.q[1]===2,VQ.q[4]===2,ringOk.length>0&&ringOk.every(x=>x)][i];
const js=(k,d)=>{try{const v=JSON.parse(store(k)||'null');return v||d}catch(e){return d}};
const RINGS=Array.from({length:12},(_,i)=>{const a=i*PI/6+.3,R=[190,330,250,120][i%4];return[cos(a)*R,0,-10+sin(a)*R,a]});
function loadFun(){const v=js('vil',{});VQ={met:v.met||0,q:v.q||[0,0,0,0,0],herb:v.herb||[0,0,0,0,0],kid:v.kid||0,lan:v.lan||0,dango:v.dango||0};cloth=v.cloth||0;race=js('race',[{},{},{}]);ringOk=bits('ring',12);loadFood();loadNu();run=null;rd=null;ctx=null;loadDress();
 for(const q of RINGS)q[1]=max(H(q[0],q[2]),0)+[34,46,30,52][RINGS.indexOf(q)%4];
 TRK.forEach((t,i)=>{const a=t.L[0],b=t.L[9],l=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;t.dx=dx;t.dz=dz;t.yaw=atan2(-dx,-dz);t.sx=0;t.sz=0;const g=js('gh'+i,null);t.gh=g&&g.length>8?g:null});
 if(!vcol.length)for(const[n,x,z,R]of[[1,-12,-7,2.7],[2,12,-8,2.7],[3,0,4,2.2],[4,13.5,8,2.7]])vcol.push([n,addCol({x:VIL[0]+x,z:VIL[1]+z,y:H(...VIL),r:R,tr:R*.9,top:-99,climb:1}),n===3?5.0:4.3]);buildVil();count()}
/* --- コース --- */
const tpos=(t,i)=>{const n=t.L.length,q=t.L[clamp(i,0,n-1)],a=t.L[max(0,i-2)],b=t.L[min(n-1,i+2)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return{x:q[0],z:q[1],y:q[2],dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l}};
function startRun(c){const t=TRK[c];if(rd)rd=null;putHero(t.L[1][0],H(t.L[1][0],t.L[1][1]),t.L[1][1],t.yaw);cam.yaw=t.yaw;run={c,t:0,cd:3.4,gi:0,miss:0,rec:[],rt:0,pen:0,last:4};race[c].seen=1;ctx=null;$('mapb').style.display='none';big(t.n,t.gh?'青い影は いちばん速かった じぶん':'旗の間を すべりぬけよう',2.2)}
function stopRun(){if(run){run=null;$('mapb').style.display='';$('run').style.opacity=0}}
function runStep(dt){const R=run,t=TRK[R.c],o=hero,p=o.p;o.inv=1;if(R.cd>0){const k=Math.ceil(R.cd-.4);R.cd-=dt;const k2=Math.ceil(R.cd-.4);if(k2!==k&&k2>0&&k2<4)note(440,0,.12,.5);if(R.cd<=0){note(880,0,.16,1,1);o.v=[t.dx*13,0,t.dz*13];slideStart(1);say('お滑りいたす！',1.4);puff(200,700,.22,.16)}return}
 R.t+=dt;R.rt-=dt;if(R.rt<=0){R.rt+=.1;R.rec.push(+p[0].toFixed(1),+p[1].toFixed(1),+p[2].toFixed(1),+o.yaw.toFixed(2))}
 if(o.st==='ground'&&o.t>.12)slideStart(1);
 const i=t.g[R.gi],g=tpos(t,i),ax=p[0]-g.x,az=p[2]-g.z,f=ax*g.dx+az*g.dz,lat=ax*-g.dz+az*g.dx;
 if(f>0&&hypot(ax,az)<26){const end=R.gi===t.g.length-1;if(abs(lat)<5.9){const s=hypot(o.v[0],o.v[2])||1,k=min(26.5,s+2)/s;o.v[0]*=k;o.v[2]*=k;note(660*2**((R.gi%5)*2/12),0,.10,.7,1);for(const q of[-1,1])for(let j=0;j<7;j++)spark(g.x-g.dz*q*5,g.y+1.5,g.z+g.dx*q*5,random()*4-2,random()*4,random()*4-2,.2,.5,[1,.9,.5],1,5)}else{R.miss++;R.pen+=2;say('おしい！ ＋2秒',.9);puff(200,110,.3,.2)}R.gi++;if(end){finishRun();return}}
 /* 道から大きく外れたら、前の旗へ */const bi=R.gi?t.g[R.gi-1]:1;if(hypot(ax,az)>48||o.st==='swim'||p[1]<g.y-16||o.st==='climb'){const b=tpos(t,bi);R.pen+=1;const y=atan2(-b.dx,-b.dz);putHero(b.x,H(b.x,b.z),b.z,y);cam.yaw=y;o.v=[b.dx*12,0,b.dz*12];slideStart(1);say('もどって すべり直し！',1)}}
function finishRun(){const R=run,t=TRK[R.c],T0=R.t+R.pen,q=race[R.c],m=T0<=GOAL[R.c][0]?3:T0<=GOAL[R.c][1]?2:T0<=GOAL[R.c][2]?1:0,had=allMedal(),best=!q.t||T0<q.t;if(best){q.t=T0;t.gh=R.rec;store('gh'+R.c,JSON.stringify(R.rec))}q.m=max(q.m||0,m||1);keepR();stopRun();hero.v[0]*=.5;hero.v[2]*=.5;$('run').style.opacity=0;
 big(`${MEDAL[m||1]}メダル　${T0.toFixed(1)}秒`,best?'新きろく！':`いちばん速いのは ${q.t.toFixed(1)}秒`,4);chime(m===3?1.3:1);for(let i=0;i<30;i++){const a=random()*6.28;spark(hero.p[0]-sin(hero.yaw)*4,hero.p[1]+2,hero.p[2]-cos(hero.yaw)*4,cos(a)*random()*6,3+random()*6,sin(a)*random()*6,.10+random()*.12,1.6,hex(BL8[i%4]),1,4)}
 if(m<3)tip('g'+R.c+m,`${MEDAL[(m||1)+1]}は ${GOAL[R.c][2-(m||1)]}秒`,4);again={c:R.c,t:14};if(!had&&allMedal())setTimeout(()=>tip('all','全コース制覇！ おすべりが もっと速くなった',5),4300)}
let again=null;
function ghostDraw(u){if(!run||!G.rel||room)return;const g=TRK[run.c].gh;if(!g||run.cd>0)return;const f=run.t*10,i=floor(f),n=g.length/4;if(i>=n-1)return;const w=f-i,a=i*4,b=a+4,P=[0,1,2].map(k=>mix(g[a+k],g[b+k],w));if(hypot(P[0]-hero.p[0],P[2]-hero.p[2])<1.1)return;const M=mul(T(...P),RY(g[a+3]+angd(g[a+3],g[b+3])*w)),B=new Float32Array(128);for(let k=0;k<8;k++)B.set(mul(M,G.rel[k]),k*16);bindT(6,G.face);gl.uniform1f(u.uGhost,1);gl.uniformMatrix4fv(u.uB,false,B);gl.bindVertexArray(G.hero.vao);gl.drawElements(gl.TRIANGLES,G.hero.n,gl.UNSIGNED_INT,0);gl.uniform1f(u.uGhost,0)}
/* --- 鬼の里 --- */
const HERB=[[-34,66],[36,92],[58,18],[8,86],[-38,14]],KID=[172,10];
const FK=[['fred',-8.2,-3.6,'だんご屋の あかおに'],['fblue',7.6,-4.6,'おかあさん あおおに'],['fgold',3.9,7.2,'たいこの きおに'],['fblue',9.6,11.6,'かじ屋の あおおに'],['fboss',-1,-13.5,'もと 大鬼']];
function buildVil(){const n=opened();for(const[k,c,h]of vcol)c.top=n>=k?H(...VIL)+h:-99;folk=[];const put=(k,x,z,n,id)=>{const e=mk(k,x,z);Object.assign(e,{f:1,n,id,yaw:atan2(x-VIL[0]-0,z-VIL[1]-17),s:KIND[k].s,hx:x,hz:z,y:H(x,z)});folk.push(e);return e};FK.forEach((q,i)=>{if(i<n)put(q[0],VIL[0]+q[1],VIL[1]+q[2],q[3],i)});if(VQ.q[1]===1&&!VQ.kid)put('fkid',KID[0],KID[1],'まいごの こおに',9);if(VQ.kid||VQ.q[1]===2)put('fkid',VIL[0]+9.4,VIL[1]-3.4,'こおに',8);put('fblue',ARENA[0]+4,ARENA[1]+20.4,'くみての ししょう',10).s=1.3;for(const e of folk)foeM(e,0)}
const goals=()=>{const L=[];if(win&&!nu[4]&&nu.slice(0,4).every(x=>x))L.push({x:ARENA[0],z:ARENA[1],n:'影の まつ 土俵',off:'もうひとりの 自分が まっている'});if(VQ.q[0]===1)HERB.forEach(([x,z],i)=>VQ.herb[i]||L.push({x,z,n:'光る よもぎ',off:'だんご屋の おねがい'}));if(VQ.q[1]===1&&!VQ.kid)L.push({x:KID[0],z:KID[1],n:'まいごの こおに',off:'おかあさんが さがしている'});return L};
function talk(e,lines,cb){const o=hero,p=[...o.p],q=[e.x,e.y,e.z],dx=q[0]-p[0],dz=q[2]-p[2],l=hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,s=e.s,mx=(p[0]+q[0])/2,mz=(p[2]+q[2])/2;o.yaw=atan2(-dx,-dz);e.yaw=atan2(dx,dz);const Y=o.yaw,cy=(x,z,y)=>max(y,H(x,z)+.9);
 const L=lines.map((t,i)=>{const me=t[0]==='@',S0=i%2?1:-1;const f=u=>{const w=me?-1:1,cx=(me?p[0]:q[0])-w*dx/l*(1.7+1.6*s)+nx*S0*(2.3+s*.7),cz=(me?p[2]:q[2])-w*dz/l*(1.7+1.6*s)+nz*S0*(2.3+s*.7);return[cx+nx*u*.15,cy(cx,cz,q[1]+1.25*s+.45),cz+nz*u*.15]};return{d:99,tap:1,w:me?'おすべり侍':e.n,s:me?t.slice(1):t,p:f,a:()=>me?[p[0],p[1]+1.15,p[2]]:[q[0],q[1]+1.05*s,q[2]]}});
 story(L,()=>{putHero(...p,Y);if(cb)cb();label()})}
function done(i,a,b,cb){return()=>{VQ.q[i]=2;keepV();count();buildVil();chime(1.2);big(a,b,3.4);if(cb)cb()}}
const begin=i=>()=>{VQ.q[i]=1;keepV();buildVil();note(523,0,.1,1.4,1);note(698,.1,.1,1.6,1);tip('bq'+i,'地図に ピンクの印が ついた',4)};
function talkTo(e){const q=VQ.q,h=VQ.herb.filter(x=>x).length,i=e.id,fill=()=>{VQ.dango=3;keepV();hero.hp=hpMax();hero.sta=hero.smax;for(let j=0;j<14;j++)spark(hero.p[0],hero.p[1]+1,hero.p[2],random()*3-1.5,random()*4,random()*3-1.5,.18,.9,[1,.78,.85],1,2);tip('dg','だんごは たおれた時に ひとつ つかわれる',5)};
 if(i===0)return q[0]===0?talk(e,['おお、おまえか。もう あばれたり しねえよ','だんご屋を はじめたんだが\n光る「よもぎ」が たりねえんだ','里のまわりで 3つ\nとってきて くれねえか','@おやすい ご用でござる'],begin(0)):q[0]===1?h>=3?talk(e,['おお、いい よもぎだ！','これで うまい だんごが できる\nいつでも 食いにきな'],done(0,'だんごを 3つ もらった','たおれても ふっかつできる',fill)):talk(e,[`よもぎは あと ${3-h}つ だ\n里のまわりで 光ってるぞ`]):talk(e,['へい らっしゃい！\nできたてだ、食ってきな'],()=>{fill();big('だんごを もらった','元気いっぱい',2)});
 if(i===1)return q[1]===0?talk(e,['ああ、おさむらいさん\nうちの子が 帰ってこないんです','さくらの丘へ 花を見に行くと…\nさがして もらえませんか','@まかせるで ござる'],begin(1)):q[1]===1?VQ.kid?talk(e,['ぼうや！ よかった……','お礼に これを\nさくらもようの ふろしきです'],done(1,'さくらの ふろしき','「とめる」の中で 柄をかえられる',()=>{cloth=1;keepV()})):talk(e,['さくらの丘の 西がわ だと思うんです\nどうか おねがいします']):talk(e,['あの子ったら 毎日\nあなたの まねばかり しているんですよ']);
 if(i===2){const n=race.filter(q=>q.m).length;return q[2]===0||q[2]===1&&!n?talk(e,['ドンドン！ おれの たいこを きけ！','島の「おすべりコース」を\nひとつでも すべりきったら','とっておきの リズムで\n体力を つけてやるぞ！','@すべるのは 得意中の 得意でござる'],q[2]?null:begin(2)):q[2]===1?talk(e,['見てたぞ！ いい すべりだった！','この リズムで 体力アップだ！\nドンドコ ドン！'],done(2,'がんばりゲージが ふえた','たいこの リズム')):talk(e,['夜になると みんなで おどるんだ\nおまえも まざっていけ！'])}
 if(i===3)return q[3]===0?talk(e,['……かじ屋だ','夜道に ちょうちんおばけが 出て\n仕事に ならん','3びき こらしめてくれたら\n刀を みがいてやる','@しょうち いたした'],begin(3)):q[3]===1?VQ.lan>=3?talk(e,['……静かに なった。やるな','刀を よこせ。\n最高に みがいてやる'],done(3,'刀が ぴかぴかに なった','こうげきが 強くなった')):talk(e,[`……あと ${3-VQ.lan}ひき だ`]):talk(e,['……いい刀だ。だいじに しろ']);
 if(i===4)return q[4]===0?talk(e,['わっはっは！ まけた まけた！','風が 止まって みんな\nこわく なっていたんじゃ','島の風車を ぜんぶ まわしてくれ\nそれが わしの ねがいじゃ','@この足で かならず'],begin(4)):q[4]===1?got()===KAZA.length?talk(e,['十二の風車が ぜんぶ まわった！\nなんと いい風じゃ','わしの宝物を やろう'],done(4,'こがねの ふろしき','もと大鬼の 宝物',()=>{cloth=2;keepV()})):talk(e,[`風車は あと ${KAZA.length-got()}本じゃ\nたのんだぞ`]):talk(e,[win?'龍どのも 元気に なって\nほんとうに よかったのう':'山のてっぺんの 黒い龍も\nきっと くるしいのじゃ']);
 if(i===10)return talk(e,kumi.n>=100?[`百人ぬきの たつじんよ\nいちばん速い きろくは ${tm(kumi.t)}`,'もういちど やるか？']:kumi.n?[`いちばん よい きろくは ${kumi.n}人ぬき`,'さあ、もういちど こい！']:['ここは 鬼の 百人組手の 土俵だ','つぎつぎ 来る 鬼を\n何人 たおせるかな？','10人 たおすごとに ひとやすみ。\nよい きろくを 出せば 衣装を やろう','@のぞむ ところで ござる！'],()=>showAdv('kt'));
 if(i===9)return talk(e,['うわーん！\nかえりみちが わかんないよう','@もう だいじょうぶ。\nいっしょに 帰るでござる','うん！ ぼく、走って帰る！'],()=>{VQ.kid=1;keepV();buildVil();chime(1.1);tip('kid','里の おかあさんに 話しかけよう',5)});
 if(i===8)return talk(e,[['ぼくも おすべり侍に なるんだ！','おすべり いたす！\n……ねえ、にてた？','きょうは 三回 すべったよ！'][floor(random()*3)]])}
const VST=[{d:6,s:'たおされた鬼たちは\n心を いれかえた',p:u=>{const a=.9-u*.4;return[VIL[0]+sin(a)*30,H(...VIL)+11-u*2,VIL[1]+cos(a)*30]},a:()=>[VIL[0],H(...VIL)+1.5,VIL[1]],on(){D.h=9}},{d:6,s:'湖のほとりに\n「鬼の里」を つくりはじめたのだ',p:u=>[VIL[0]-3-u*1.5,H(...VIL)+2.4,VIL[1]+5],a:()=>[VIL[0]-10,H(...VIL)+1.5,VIL[1]-5]}];
function folkStep(dt,p){const v=hypot(p[0]-VIL[0],p[2]-VIL[1]),nf=D.night>.45&&opened()>=3;fest=nf&&v<42&&!hero.dead;for(const e of folk){if(hypot(p[0]-e.x,p[2]-e.z)>120)continue;e.t+=dt;e.fl=0;e.bar=0;e.mv2=0;const d=hypot(p[0]-e.x,p[2]-e.z);
  if(nf&&e.id<9&&e.id!==4&&d>2.6){/* 夜はみんなで たいこの まわりをまわる */const n=folk.length,a=time*.32+e.id*(2*PI/7),R=6.4,x=VIL[0]+cos(a)*R,z=VIL[1]+4+sin(a)*R,m=hypot(x-e.x,z-e.z),s=min(m,3.2*dt);if(m>.02){e.x+=(x-e.x)/m*s;e.z+=(z-e.z)/m*s}e.mv2=1.6;e.yaw+=angd(e.yaw,atan2(sin(a),-cos(a)))*min(1,dt*6);e.st=(floor(time*1.9)+e.id)%4<2?'cheer':'idle'}
  else{const m=hypot(e.hx-e.x,e.hz-e.z);if(m>.2&&!nf){const s=min(m,2.6*dt);e.x+=(e.hx-e.x)/m*s;e.z+=(e.hz-e.z)/m*s;e.mv2=2.6;e.yaw+=angd(e.yaw,atan2(e.x-e.hx,e.z-e.hz))*min(1,dt*7)}else if(e.id===10&&kt){e.yaw+=angd(e.yaw,atan2(e.x-p[0],e.z-p[2]))*min(1,dt*4);e.st=kt.rest>0||sin(time*2)>.3?'cheer':'idle';e.y=H(e.x,e.z);foeM(e,dt);continue}else if(d<7)e.yaw+=angd(e.yaw,atan2(e.x-p[0],e.z-p[2]))*min(1,dt*5);e.st=e.id===8&&floor(time*.5)%3===0||e.id===2&&sin(time*.8)>.2?'cheer':'idle'}
  e.y=H(e.x,e.z);foeM(e,dt)}}
/* --- 龍に乗る --- */
function callDragon(){if(!win||room||trans||cine||stry||run||kt||dress||ck||fi||pend||hero.dead||paused||rd||hero.st==='climb'||hero.st==='ride')return;puff(300,1100,.7,.12);note(587,0,.1,2.4,1);note(880,.18,.1,2.6,1);go2(()=>{const p=hero.p,y=hero.yaw;rd={x:p[0],y:max(H(p[0],p[2]),0)+max(9,p[1]-H(p[0],p[2])),z:p[2],yaw:y,pt:0,v:15,win:1,st:'fly',t:0,fl:0,seg:[],roar:0,tr:Array.from({length:130},(_,i)=>[p[0]+sin(y)*i*.26,max(H(p[0],p[2]),0)+9+.5*sin(i*.1),p[2]+cos(y)*i*.26])};calm();hero.st='';setSt('ride');hero.on=null;cam.yaw=y;cam.sm=null;cam.pitch=.24;seat();say('まいるぞ、龍どの！',1.8);tip('ride','スティックで 上下左右。金の輪を くぐろう',5)})}
function seat(){const d=rd,o=hero,c=cos(d.pt),s=sin(d.pt),b=1.15,h=1.28;o.p=[d.x+sin(d.yaw)*(b*c-h*s*-1*0),d.y+h*c-b*s*1+.0,d.z+cos(d.yaw)*b*c];o.yaw=d.yaw;o.v=[-sin(d.yaw)*d.v,0,-cos(d.yaw)*d.v]}
function rideStep(dt,J,SL,AT){const d=rd,o=hero;if(!d){setSt('air');return}o.inv=1;o.sta=o.smax;o.tired=false;d.t+=dt;if(SL){d.bo=1.7;swish(400,.8,.16);puff(200,420,.5,.1)}d.bo=max(0,(d.bo||0)-dt);
 d.v+=((d.bo>0?36:inp.m>.1?19:13)-d.v)*min(1,dt*1.8);d.yaw-=inp.x*dt*(1.35-d.bo*.3);d.pt+=((inp.y*.62)-d.pt)*min(1,dt*2.6);d.x-=sin(d.yaw)*cos(d.pt)*d.v*dt;d.z-=cos(d.yaw)*cos(d.pt)*d.v*dt;d.y+=sin(d.pt)*d.v*dt;
 const g=max(H(d.x,d.z),H(d.x-sin(d.yaw)*9,d.z-cos(d.yaw)*9),0)+2.6;if(d.y<g){d.y=mix(d.y,g,min(1,dt*7));if(d.pt<.1)d.pt=mix(d.pt,.12,min(1,dt*5))}if(d.y>250){d.y=250;d.pt=min(d.pt,0)}const R=hypot(d.x,d.z);if(max(abs(d.x),abs(d.z))>752){d.x=clamp(d.x,-752,752);d.z=clamp(d.z,-752,752);d.yaw+=angd(d.yaw,atan2(d.x,d.z))*min(1,dt*2)}
 const q=d.tr[0];if(hypot(q[0]-d.x,q[1]-d.y,q[2]-d.z)>.22){d.tr.unshift([d.x,d.y,d.z]);if(d.tr.length>130)d.tr.pop()}seat();
 if(d.y-max(H(d.x,d.z),0)<5&&random()<dt*50)spark(d.x+random()*4-2,max(H(d.x,d.z),0)+.2,d.z+random()*4-2,random()*4-2,2+random()*3,random()*4-2,.2+random()*.3,.7,H(d.x,d.z)<0?[.88,.97,1]:[.75,.9,.5],.8,6);
 if(AT&&!(d.rc>d.t)){d.rc=d.t+1.1;puff(140,60,.7,.34);swish(320,.7,.24);cam.shake=.2;const f=[-sin(d.yaw),-cos(d.yaw)];for(let i=0;i<34;i++){const a=random()*.9-.45,v=16+random()*18;spark(d.x+f[0]*3,d.y,d.z+f[1]*3,(f[0]*cos(a)-f[1]*sin(a))*v,sin(d.pt)*v+random()*4-4,(f[1]*cos(a)+f[0]*sin(a))*v,.5+random()*.6,.8,[.75,1,.95],.7,0)}for(const e of foes)if(live(e)){const x=e.x-d.x,z=e.z-d.z,l=hypot(x,z)||1;if(l<26&&(x*f[0]+z*f[1])/l>.6&&abs(e.y-d.y)<16)hitFoe(e,6,x/l,z/l,11,7)}}
 RINGS.forEach((r,i)=>{if(!ringOk[i]&&hypot(r[0]-d.x,r[1]-d.y,r[2]-d.z)<6.2){ringOk[i]=true;keep('ring',ringOk);d.bo=1.2;const n=ringOk.filter(x=>x).length;chime(1+n*.03);for(let j=0;j<40;j++){const a=j/40*6.28;spark(r[0]+cos(a)*4*cos(r[3]),r[1]+sin(a)*4,r[2]+cos(a)*4*sin(r[3]),random()*5-2.5,random()*5,random()*5-2.5,.35,1.2,[1,.88,.4],1,2)}if(n===12){cloth=3;keepV();big('空の輪を ぜんぶ くぐった！','にじの ふろしきを 手にいれた',4)}else big(`空の輪 ${n} / 12`,'',1.5)}});
 if(J){o.p[1]+=.6;const f=[-sin(d.yaw),-cos(d.yaw)];rd=null;o.v=[f[0]*8,4,f[1]*8];setSt('air');o.inv=1;say('かたじけない！',1.3);tip('off','もう一度おすと ふろしきが広がる')}}
/* --- 毎フレーム --- */
function funStep(dt,p){if(run)runStep(dt);if(again&&(again.t-=dt)<=0)again=null;folkStep(dt,p);if(kt)ktStep(dt,p);if(hero.dead||cine||stry||run||kt)return;if(fi){ctx=null;return}newDress(dt);pickStep(dt,p);let c=null;const gr=hero.st==='ground'&&fightT<=0;if(nuStep(dt,p,gr))return;if(gr)c=foodCtx(p);
 if(!VQ.met&&opened()>0&&gr&&!pend&&!trans){VQ.met=1;keepV();buildVil();const P=[...p],y=hero.yaw;story(VST,()=>{putHero(...P,y);tip('vil','鬼の里へは 地図から ワープできる',5)});return}
 TRK.forEach((t,i)=>{const d=hypot(p[0]-t.L[0][0],p[2]-t.L[0][1]);if(d<16&&!race[i].seen){race[i].seen=1;keepR();big(t.n,'おすべりコースを 見つけた',2.4);note(523,0,.08,1.5,1);note(784,.1,.08,1.6,1)}if(d<3.4&&gr)c={n:'スタート',fn:()=>startRun(i)}});
 if(again&&gr&&!c)c={n:'もう1回',fn:()=>{const k=again.c;again=null;go2(()=>startRun(k))}};
 for(const e of folk){const d=hypot(p[0]-e.x,p[2]-e.z);if(gr&&d<2.3+e.s*.8&&abs(p[1]-e.y)<2)c={n:'はなす',fn:()=>talkTo(e)}}
 if(VQ.q[0]===1)HERB.forEach(([x,z],i)=>{if(!VQ.herb[i]&&hypot(p[0]-x,p[2]-z)<1.7&&abs(p[1]-H(x,z))<2){VQ.herb[i]=1;keepV();const n=VQ.herb.filter(q=>q).length;note(784,0,.1,1.2,1);note(1047,.08,.1,1.2,1);burst(12,[.7,1,.5],3,2);big('光る よもぎ',n>=3?'だんご屋へ もどろう':`${n} / 3`,1.8)}});
 if(opened()!==funStep.n){funStep.n=opened();buildVil()}if((ctx&&ctx.n)!==(c&&c.n)){ctx=c;label()}else ctx=c}
function funHud(){const r=$('run');if(run&&!paused){r.style.opacity=1;const k=Math.ceil(run.cd-.4);if(run.cd>0){const v=k>3||k<1?'':String(k);if(r.dataset.v!==v){r.dataset.v=v;r.textContent=v}}else{r.dataset.v='';const t=TRK[run.c];r.textContent=(run.t+run.pen).toFixed(1);const s=document.createElement('small');s.textContent=`旗 ${run.gi} / ${t.g.length}　時速${Math.round(hypot(hero.v[0],hero.v[2])*3.6)}キロ`;r.append(s)}}else if(kt&&!paused){r.style.opacity=1;r.dataset.v='';r.textContent=`${kt.n}人`;const s=document.createElement('small');s.textContent=kt.rest>0&&kt.n?'ひとやすみ':`ひとやすみまで ${10-kt.n%10}人　${tm(kt.t)}`;r.append(s)}else r.style.opacity=0;
 $('drb').style.display=win&&!room&&!run&&!rd?'block':'none';const v=VQ.dango;if(funHud.d!==v){funHud.d=v;$('dg').innerHTML=v?'<svg viewBox="0 0 34 14"><path d="M0 7H34" stroke="#b98a58" stroke-width="2"/><circle cx="8" cy="7" r="5.500" fill="#ffc2d2"/><circle cx="17" cy="7" r="5.500" fill="#fff"/><circle cx="26" cy="7" r="5.500" fill="#a8d08a"/></svg>× '+v:''}}
function clothBtn(){$('clo').style.display=room||run||kt||fi?'none':''}
$('clo').onclick=()=>{menu(false);openDress()};$('drb').addEventListener('pointerdown',e=>{e.preventDefault();audio();callDragon()});
function funDraw(one,ok,far){const c=cam.p,n=opened(),vy=H(...VIL),v=(x,z,m,yaw,s=1)=>{const X=VIL[0]+x,Z=VIL[1]+z;ok(X,vy+2,Z,13,420)&&one(m,chain(T(X,H(X,Z),Z),RY(yaw),S(s,s,s)))};v(0,18,G.vsign,0);if(ok(ARENA[0],H(...ARENA)+3,ARENA[1],22,460))one(G.arena,T(ARENA[0],H(...ARENA),ARENA[1]));if(n>0)v(-12,-7,G.house[0],.9);if(n>1)v(12,-8,G.house[1],-.95);if(n>2)v(0,4,G.taiko,0);if(n>3)v(13.5,8,G.house[2],-1.75);
 TRK.forEach((t,i)=>{const q=t.L[0];if(ok(q[0],q[2]+2,q[1],5,460))one(G.gsign[i],chain(T(q[0]+t.dx*2.5,q[2],q[1]+t.dz*2.5),RY(t.yaw)));const z=tpos(t,t.L.length-8);if(ok(z.x,z.y+2,z.z,5,360))one(G.gsign[i],chain(T(z.x,z.y,z.z),RY(atan2(-z.dx,-z.dz))));
  t.g.forEach((k,j)=>{if(j===t.g.length-1)return;const g=tpos(t,k);if(hypot(g.x-c[0],g.z-c[2])>(run&&run.c===i?190:120))return;for(const s of[-1,1]){const x=g.x-g.dz*s*5.1,z=g.z+g.dx*s*5.1;if(ok(x,g.y+1,z,2,200))one(G.flag[j%2],chain(T(x,H(x,z),z),RY(atan2(-g.dx,-g.dz)+(s>0?0:PI)+.2*sin(time*2+j)),S(1.15,1.15,1.15)))}})});
 if(VQ.q[0]===1)HERB.forEach(([x,z],i)=>{if(!VQ.herb[i]&&ok(x,H(x,z),z,1,150))one(G.herb,chain(T(x,H(x,z)+.02,z),RY(time*.6),S(1.5,1.5,1.5)))});
 if(win&&far>200)RINGS.forEach((r,i)=>{if(!ringOk[i]&&ok(r[0],r[1],r[2],6,700))one(G.ring,chain(T(r[0],r[1],r[2]),RY(-r[3]+sin(time*.5)*.15),S(4.4,4.4,4.4)))});if(rd)dragonDraw(one,rd);foodDraw(one,ok);for(const q of SHR)ok(q.x,q.y+q.s*.25,q.z,q.s*.4,360)&&one(G.shr[q.c],chain(T(q.x,q.y,q.z),RY(q.a),S(q.s,q.s,q.s)))}
function funFx(V,Q,rt,c){if(room)return;foodFx(V,Q,rt);const beam=(x,y,z,h,cc,k,w0=.5)=>{const ds=hypot(x-c[0],z-c[2]),a=k*ss(9,40,ds);if(a<.02)return;const wd=w0+ds*.004,e=(w,q)=>[x+rt[0]*w,y+q,z+rt[2]*w];for(const s of[-1,1]){V(e(0,0),a,cc);V(e(wd*s,0),0,cc);V(e(0,h),0,cc)}};
 if(run){const t=TRK[run.c],g=tpos(t,t.g[run.gi]);if(g){for(const s of[-1,1]){const x=g.x-g.dz*s*5.1,z=g.z+g.dx*s*5.1,b=(w,q)=>[x+rt[0]*w,g.y+q,z+rt[2]*w];for(const q of[-1,1]){V(b(0,.2),.85,[1,.92,.4]);V(b(.45*q,.2),0,[1,.92,.4]);V(b(0,13),0,[1,.92,.4])}}}}
 if(win&&nu[5])NU.forEach((q,i)=>nu[i]||beam(q[0],H(q[0],q[1])+1,q[1],90,hex(['#ff7a2a','#8fd86a','#ff9ac0','#9aa8ff'][i]),.75,1.1));SWP.forEach((q,i)=>bag.sw[i]||beam(q.x,q.y+1,q.z,46,hex(SWD[i+3].i[0]),.6,.42));
 for(const q of goals())beam(q.x,H(q.x,q.z)+1,q.z,26,[1,.45,.8],.65,.35);
 if(hero.st==='ride'&&rd&&rd.bo>0&&G.trail){for(let i=0;i<16;i++){const a=i*2.4+time*2,r=4+i%4*1.6,x=hero.p[0]+rt[0]*cos(a)*r,y=hero.p[1]+sin(a)*r,z=hero.p[2]+rt[2]*cos(a)*r,f=[sin(rd.yaw)*6,0,cos(rd.yaw)*6];Q([x,y,z],[x,y+.05,z],[x+f[0],y,z+f[2]],[x+f[0],y+.05,z+f[2]],.5,0,[1,1,1])}}}

/* ───────── 鬼の百人組手 ───────── */
let kt=null,kumi={n:0,t:0,seen:0};
const tm=t=>`${floor(t/60)}分${String(floor(t%60)).padStart(2,'0')}秒`,AM=()=>kt&&kt.n>=60&&kt.n<99?3:2;
function startKt(){const[x,z]=ARENA;putHero(x,H(x,z+6),z+6,0);hero.hp=hpMax();foes=foes.filter(e=>!e.kt);kt={n:0,sp:0,t:0,rest:3.2,cd:0,g:0};ctx=null;$('hud').classList.add('kt');$('mapb').style.display='none';big('鬼の 百人組手','はっけよい……',2.8);puff(80,46,.5,.4);label()}
function stopKt(){if(!kt)return;kt=null;foes=foes.filter(e=>!e.kt);foods=[];shots=[];rings=[];bossOn=null;fightT=0;$('hud').classList.remove('kt');$('mapb').style.display=''}
/* 何人めかで、出てくる鬼が変わる */
const ktKind=i=>i===49||i===99?'boss':i<10?'red':i<20?i%5===4?'obake':'red':i<40?i%5===4?'obake':i%3===1?'blue':'red':i<70?i%6===5?'obake':i%2?'blue':'red':i%5===4?'obake':i%4===0?'red':'blue';
function ktSpawn(){const i=kt.sp++,k=ktKind(i),a=random()*6.28,q=8+random()*5,x=ARENA[0]+cos(a)*q,z=ARENA[1]+sin(a)*q,e=mk(k,x,z);e.kt=1;e.hx=ARENA[0];e.hz=ARENA[1];e.st=k==='obake'?'see':'hurt';e.t=0;if(k!=='obake')e.y+=7;if(k==='boss'){const l=i>60;e.hp=e.max=l?95:32;e.rg=l?40:.01;e.s=l?2.4:1.75;e.ez=l?0:1;big(l?'百人めの 大鬼':'五十人めの 大鬼','ふりかぶったら「よける」→「めった斬り」',2.6);for(const q of[-1,1])foods.push({x:ARENA[0]+q*9,z:ARENA[1],y:H(...ARENA),t:0});e.n=l?'百人めの 大鬼':'五十人めの 大鬼'}foes.push(e);foeM(e,0);for(let j=0;j<9;j++)spark(x,H(x,z)+.4,z,random()*5-2.5,random()*3,random()*5-2.5,.4,.5,[.95,.9,.8],.7,1);puff(500,240,.12,.10)}
function ktDown(){const K=kt;K.n++;note(523*2**([0,2,4,7,9][K.n%5]/12),0,.07,.6,1);if(K.n%10===0){K.rest=K.n===100?0:7;chime(1+K.n*.003);const up=K.n===100;if(!up){big(`${K.n}人ぬき！`,K.n===40?'つぎは 五十人めに 大鬼が くる':K.n===90?'さいごの十人、百人めは 大鬼だ':'ひとやすみ。おにぎりを 食べよう',3);for(let j=0;j<3;j++){const a=j*2.1+.4;foods.push({x:ARENA[0]+cos(a)*4,z:ARENA[1]+sin(a)*4,y:H(...ARENA),t:0})}}if(K.n>kumi.n){kumi.n=K.n;store('kumi',JSON.stringify(kumi))}}}
function ktStep(dt,p){const K=kt,d=hypot(p[0]-ARENA[0],p[2]-ARENA[1]);if(d>15.2&&!hero.dead){p[0]=ARENA[0]+(p[0]-ARENA[0])/d*15.2;p[2]=ARENA[1]+(p[2]-ARENA[1])/d*15.2}if(hero.dead)return;
 for(const e of foes)if(e.kt&&!e.gone){const l=hypot(e.x-ARENA[0],e.z-ARENA[1]);if(l>15&&e.st!=='dead'){e.x=ARENA[0]+(e.x-ARENA[0])/l*15;e.z=ARENA[1]+(e.z-ARENA[1])/l*15}}
 foes=foes.filter(e=>!(e.kt&&e.gone));if(K.n>=100){endKt(1);return}
 if(K.rest>0){K.rest-=dt;if(K.rest<=0){big(K.n?'つぎの 十人！':'はじめ！','',1.2);puff(90,50,.4,.4);swish(900,.2,.14)}return}K.t+=dt;
 const g=(floor(K.n/10)+1)*10,al=foes.filter(e=>e.kt&&e.st!=='dead').length,cap=min(7,3+floor(K.n/18));K.cd-=dt;const B=foes.some(e=>e.kt&&e.k==='boss'&&e.st!=='dead'),bn=ktKind(K.sp)==='boss';if(K.sp<g&&al<(bn?1:B?2:cap)&&K.cd<=0){ktSpawn();K.cd=.45}}
function endKt(w){const n=kt.n,t=kt.t,best=n>kumi.n||w&&(!kumi.t||t<kumi.t),old=kumi.n;if(n>kumi.n)kumi.n=n;if(w&&(!kumi.t||t<kumi.t))kumi.t=t;store('kumi',JSON.stringify(kumi));stopKt();const[x,z]=ARENA;
 if(!w)setTimeout(()=>{if(play&&!paused&&!kt)showAdv('lose')},2800);Object.assign(hero,{dead:0,hp:hpMax()});$('dark').style.opacity=0;if(!w)putHero(x+1.4,H(x+1.4,z+23),z+23,-.5);else{const a=hero.p;putHero(a[0],H(a[0],a[2]),a[2],hero.yaw)}
 big(w?'百人ぬき 達成！':`${n}人ぬき`,w?`きろく ${tm(t)}`:best||n>old?'新きろく！':`いちばんは ${kumi.n}人ぬき`,w?5:3.6);if(w){chime(1.5);for(let i=0;i<60;i++){const a=random()*6.28;spark(hero.p[0]+cos(a)*3,hero.p[1]+1,hero.p[2]+sin(a)*3,cos(a)*random()*4,4+random()*7,sin(a)*random()*4,.14+random()*.16,2,hex(BL8[i%4]),1,4)}say('これぞ 百人ぬき！',3)}}

/* ───────── クリアの あと: 島の主と 影 ───────── */
let nu=[0,0,0,0,0,0];const mines=[];
const NUS=[{n:'ほのおの主 えんま鬼',s:'えんま鬼',k:'n0',hp:360,cd:5},{n:'竹の主 いなずま鬼',s:'いなずま鬼',k:'n1',hp:420,cd:4.5},{n:'花の主 おぼろ鬼',s:'おぼろ鬼',k:'n2',hp:470,cd:5.5},{n:'月の主 まぼろし鬼',s:'まぼろし鬼',k:'n3',hp:520,cd:4.5},{n:'影のおすべり侍',s:'影',k:'kage',hp:540,cd:3.6}];
const keepN=()=>keep('nu',nu);function loadNu(){nu=bits('nu',6);mines.length=0}
const NST=[{d:6,w:'風の龍',s:'おすべり侍よ\nそなたに たのみが ある',p:u=>[9-u*2,hy(-34,-203)+3,-194],a:()=>[-34,hy(-34,-203)+9,-206],on(){D.h=9}},
 {d:7,w:'風の龍',s:'外の海の 四つの島に\n風くいの かけらが おちた',p:u=>{const a=.8+u*.5;return[650+sin(a)*190,110,-650+cos(a)*190]},a:()=>[650,24,-650]},
 {d:6,w:'風の龍',s:'かけらを くらった 鬼が\n「島の主」に なって おる',p:u=>{const a=-1.1+u*.5;return[-650+sin(a)*170,90,-650+cos(a)*170]},a:()=>[-650,24,-650]},
 {d:6.5,w:'風の龍',s:'わしの背に のり\n四つの島を めぐるのじゃ',p:u=>{const a=3.9+u*.5;return[-650+sin(a)*170,90,650+cos(a)*170]},a:()=>[-650,24,650]}];
const KST=[{d:6,s:'土俵に だれかが\n立っている……',p:u=>[ARENA[0]+7-u*3,hy(...ARENA)+2.2,ARENA[1]+11-u],a:()=>[ARENA[0],hy(...ARENA)+1.3,ARENA[1]-4],on(){D.h=21.6;nuSpawn(4)}},
 {d:6,w:'？？？',s:'……おすべり いたす',p:u=>[ARENA[0]+1.8-u*.8,hy(...ARENA)+1.5,ARENA[1]-.6],a:()=>[ARENA[0],hy(...ARENA)+1.15,ARENA[1]-4]}];
const KST2=[{d:6.5,w:'影',s:'みごとだ……\nわしは おぬしの 影',p:u=>[ARENA[0]+3-u,hy(...ARENA)+1.7,ARENA[1]+2.4],a:()=>[ARENA[0],hy(...ARENA)+1.2,ARENA[1]-2],on(){nuSpawn(4);putHero(ARENA[0],H(...ARENA),ARENA[1]-1,0)}},
 {d:7,w:'影',s:'おぬしが すべるたび\nうしろに のびて おったのだ',p:u=>[ARENA[0]-3+u,hy(...ARENA)+1.7,ARENA[1]+2.4],a:()=>[ARENA[0],hy(...ARENA)+1.2,ARENA[1]-1]},
 {d:6,w:'おすべり侍',s:'なんと！ それなら\nこれからも いっしょで ござるな',p:u=>[ARENA[0]+1.2-u*.5,hy(...ARENA)+1.5,ARENA[1]-3.6],a:()=>[ARENA[0],hy(...ARENA)+1.25,ARENA[1]-1]},
 {d:7,s:'夜が あけた\n影は 足もとへ かえっていった',p:u=>{const a=.3+u*.6;return[ARENA[0]+sin(a)*26,hy(...ARENA)+10+u*6,ARENA[1]+cos(a)*26]},a:()=>[ARENA[0],hy(...ARENA)+1,ARENA[1]],on(){D.h=6.2;foes=foes.filter(q=>q.nu!==4)}}];
function nuSpawn(i){foes=foes.filter(e=>e.nu!==i);const[x,z]=i===4?[ARENA[0],ARENA[1]-4]:NU[i],q=NUS[i],e=mk('boss',x,z);Object.assign(e,{nu:i,n:q.n,sk:q.k,hp:q.hp,max:q.hp,rg:q.hp*.5,cd:2.2,yaw:PI,s:i===4?1.15:2.3},i===4?{rc:2.7,sp0:5.6,ww:.6,tt:.95}:{});foes.push(e);foeM(e,0);return e}
function nuStep(dt,p,gr){for(const e of foes)if(e.nu!==undefined)e.cd-=dt;foes=foes.filter(e=>!(e.gone&&(e.tmp||e.nu!==undefined)));if(!win)return 0;
 if(!nu[5]&&gr&&!pend&&!trans){nu[5]=1;keepN();const P=[...p],y=hero.yaw,h=D.h;story(NST,()=>{D.h=h;putHero(...P,y);big('外海の 四つの島','右上の「龍」を よんで 飛んでいこう',4);tip('nst','のこりは「とめる」の やることちょうで',6)});return 1}
 {const e=foes.find(e=>e.nu===4);if(e)Object.assign(W_,{k:0,t:60,wet:0,rain:0,storm:0})}
 if(nu[5])NU.forEach(([x,z],i)=>{const d=hypot(p[0]-x,p[2]-z),e=foes.find(e=>e.nu===i);if(!nu[i]&&!e&&d<70)nuSpawn(i);else if(e&&d>130)foes=foes.filter(q=>q!==e);else if(e&&d<17&&e.st==='idle'&&!e.hi){e.hi=1;big(NUS[i].n,['火の玉と 火柱に 気をつけろ','ひかったら よけろ！ とっしんが くる','なかまを よぶ。火の玉は 打ち返せる','きえたら うしろを 見ろ！'][i],3);puff(70,38,1.2,.5)}});
 if(!nu[4]&&nu.slice(0,4).every(x=>x)&&gr&&!pend&&!trans&&hypot(p[0]-ARENA[0],p[2]-ARENA[1])<13&&!foes.some(e=>e.nu===4)){story(KST,()=>{putHero(ARENA[0],H(...ARENA),ARENA[1]+6,0);const e=foes.find(e=>e.nu===4)||nuSpawn(4);e.st='see';e.t=-.4;D.h=21.6;big(NUS[4].n,'おのれに 勝て',2.8);puff(60,34,1.4,.5)});return 1}
 return 0}
/* わざ */
function castStep(e,dt,d,dx,dz,to,tw){const p=hero.p,i=e.nu,rg=e.rage;
 if(e.st==='dash'){const q=e.da;if(e.t<.62){if(!e.hitd&&d<1.7+e.s*.4&&abs(p[1]-e.y)<2.4){e.hitd=1;hurt(rg&&i!==4?2:1,e.x-q[0]*2,e.z-q[1]*2)}spark(e.x,e.y+.5,e.z,-q[0]*3,1+random()*2,-q[1]*3,.3,.5,i===4?[.55,.35,.9]:[.7,1,.6],.8,2);return[q[0],q[1],i===4?19:20]}
  if(--e.dn>0){e.st='cast';e.t=.35;return[0,0,0]}e.st='tired';e.t=0;e.cd=(NUS[i].cd+random())*(rg?.7:1);return[0,0,0]}
 tw(to);if(random()<dt*60){const a=random()*6.28;spark(e.x+cos(a)*2.2,e.y+.3,e.z+sin(a)*2.2,-cos(a)*3,3+random()*3,-sin(a)*3,.25,.5,[[1,.5,.15],[.7,1,.5],[1,.65,.8],[.65,.7,1],[.6,.35,1]][i],.9,-1)}
 if(e.t<(rg?.62:.85))return[0,0,0];const end=()=>{e.st='tired';e.t=i===4?.2:0;e.cd=(NUS[i].cd+random())*(rg?.7:1)},X=dx/d,Z=dz/d,a0=atan2(X,Z);
 const fire=(a,v=9)=>shots.push({x:e.x+sin(a)*1.2,y:e.y+1.1,z:e.z+cos(a)*1.2,vx:sin(a)*v,vy:clamp((p[1]+.7-e.y-1.1)/d,-.6,.6)*v,vz:cos(a)*v,l:3.2,by:e}),mine=(x,z,t)=>{const y=H(x,z);if(y>.2)mines.push({x,y,z,t,R:1.9,c:i===0?[1,.4,.12]:[.55,.5,1]})};
 const dash=n=>{if(!(e.dn>0))e.dn=n;e.st='dash';e.t=0;e.hitd=0;e.da=[X,Z];e.yaw=atan2(-X,-Z);swish(300,.5,.24);puff(140,60,.3,.3)},tele=()=>{for(let j=0;j<26;j++){const q=random()*6.28;spark(e.x,e.y+1.2,e.z,cos(q)*4,random()*4,sin(q)*4,.5,.7,[.5,.45,.9],.8,0)}const b=hero.yaw,n=i===4?2.2:3.6;let x=p[0]+sin(b)*n,z=p[2]+cos(b)*n;const[hx,hz]=[e.hx,e.hz],q=hypot(x-hx,z-hz);if(q>24){x=hx+(x-hx)/q*24;z=hz+(z-hz)/q*24}e.x=x;e.z=z;e.y=H(x,z);e.st='wind';e.t=i===4?-.05:-.15;e.mv=0;e.cd=(NUS[i].cd+random())*(rg?.7:1);puff(900,200,.3,.2)};
 if(i===0){const n=rg?7:5;if((e.cn=(e.cn||0)+1)%2)for(let j=0;j<n;j++)fire(a0+(j-(n-1)/2)*.26);else for(let j=0;j<(rg?7:5);j++){const q=random()*6.28,R=j?2+random()*4.5:0;mine(p[0]+cos(q)*R,p[2]+sin(q)*R,1+j*.12)}end()}
 else if(i===1)dash(rg?3:2);
 else if(i===2){const k=foes.filter(q=>q.tmp&&live(q)).length;if((e.cn=(e.cn||0)+1)%2&&k<2){for(let j=0;j<(rg?3:2);j++){const q=a0+1.6+j*1.6,f=mk(j%2?'obake':'red',e.x+sin(q)*3.5,e.z+cos(q)*3.5);f.tmp=1;f.st='see';f.t=0;foes.push(f);foeM(f,0)}say('なかまを よんだ！',1.2)}else{const n=rg?16:11;for(let j=0;j<n;j++)fire(a0+j/n*6.28,7)}end()}
 else if(i===3){if((e.cn=(e.cn||0)+1)%3===0){for(let j=0;j<(rg?10:7);j++){const q=j/7*6.28;mine(p[0]+cos(q)*(j?3.4:0),p[2]+sin(q)*(j?3.4:0),1.1)}end()}else tele()}
 else{const k=e.cn=(e.cn||0)+1;if(k%3===1)dash(rg?3:2);else if(k%3===2)tele();else{rings.push({x:e.x,y:e.y+.14,z:e.z,t:0,R:10,c:[.6,.35,1],l:.9,foe:1});if(rg)for(let j=0;j<6;j++){const q=j/6*6.28;mine(p[0]+cos(q)*2.8,p[2]+sin(q)*2.8,1)}swish(300,.5,.25);end()}}
 cam.shake=max(cam.shake,.12);return[0,0,0]}
function mineStep(dt){for(let i=mines.length;i--;){const q=mines[i];q.t-=dt;if(q.t<=0){mines.splice(i,1);puff(150,50,.3,.3);cam.shake=max(cam.shake,.1);for(let j=0;j<16;j++){const a=random()*6.28;spark(q.x+cos(a)*random()*1.4,q.y+.1,q.z+sin(a)*random()*1.4,0,5+random()*9,0,.35+random()*.3,.6,j%3?q.c:[1,.9,.6],1,3)}if(hypot(hero.p[0]-q.x,hero.p[2]-q.z)<q.R&&hero.p[1]<q.y+2.6)hurt(1,q.x,q.z)}}}
function nuFx(add,c){for(const q of mines)for(let i=0;i<14;i++){const a=i/14*6.28+time*2,k=.5+.5*sin(time*18);add(q.x+cos(a)*q.R,q.y+.25,q.z+sin(a)*q.R,.55,q.c,.9);if(i<5)add(q.x+cos(a*3)*q.R*.5,q.y+.2,q.z+sin(a*3)*q.R*.5,1.3,q.c,.35*k)}
 if(hypot(c[0]-682,c[2]+700)<330){const y=H(682,-700);for(let i=0;i<16;i++){const t=(i/16+time*.10+i*.37)%1,a=i*2.4;add(682+cos(a)*(3+t*9)+t*9,y+t*34,-700+sin(a)*(3+t*9),3+t*9,t<.25?[1,.5,.2]:[.36,.32,.34],(t<.25?.5:.30)*(1-t))}}
 if(hypot(c[0]+650,c[2]-650)<200)for(const q of SHR)if(hypot(q.x-c[0],q.z-c[2])<70)add(q.x,q.y+q.s*.25,q.z,q.s*.5,[.45,.6,1],.22+.08*sin(time*1.5+q.a))}
function nuDown(e){const i=e.nu;mines.length=0;shots.length=0;for(const q of foes)if(q.tmp&&live(q)){q.hp=0;q.st='dead';q.t=0;q.vy=5}
 if(i===4){nu[4]=1;keepN();setTimeout(()=>{if(!stry)story(KST2,()=>{foes=foes.filter(q=>q.nu!==4);D.h=6.5;putHero(ARENA[0],H(...ARENA),ARENA[1],PI);hero.hp=hpMax();chime(1.4);big('真・おしまい','「かげ」の 衣装を 手にいれた',5);say('また すべりに 行くで ござる！',4)})},1200);return}
 nu[i]=1;keepN();count();hero.hp=hpMax();const n=nu.slice(0,4).filter(x=>x).length;chime(1.15);setTimeout(()=>{pend={k:{p:[hero.p[0],hero.p[1],hero.p[2]-1]},t:0,last:n===4,n,txt:[NUS[i].s+'を たおした！',n%2?'衣装を 手にいれた':'ハートが ひとつ ふえた'],say:n===4?'のこるは……？':'この島の主、成敗！'};if(n===4)setTimeout(()=>tip('kg','百人組手の 土俵に あやしい 影が……',7),6500)},500)}
/* やることちょう */
function todo(){const L=[],h=a=>a.filter(x=>x).length,near1=Q=>nr(Q),A=(n,a,b,q)=>L.push({n,a:min(a,b),b,q:a>=b?null:q});
 A('風車',got(),KAZA.length,near1(KAZA.filter(k=>!k.got).map(k=>[k.p[0],k.p[2]])));A('ほこら',h(hok),HOKO.length,near1(HOKO.filter((_,i)=>!hok[i])));A('鬼のとりで',opened(),CAMP.length,near1(CAMP.filter((_,i)=>!camps[i].open)));
 if(win){A('島の主',h(nu.slice(0,4)),4,near1(NU.filter((_,i)=>!nu[i])));if(nu.slice(0,4).every(x=>x))A('もうひとりの 自分',nu[4]?1:0,1,ARENA)}
 A('岩に ささった刀',h(bag.sw),SWP.length,near1(SWP.filter((_,i)=>!bag.sw[i]).map(q=>[q.x,q.z])));A('やぐら（地図）',h(mapO),YAGURA.length,near1(YAGURA.filter((_,i)=>!mapO[i])));A('温泉',h(hot),ONSEN.length,near1(ONSEN.filter((_,i)=>!hot[i])));
 A('おすべりコース 金メダル',race.filter(q=>q.m===3||q.m==='金').length,TRK.length,near1(TRK.filter((_,i)=>!(race[i].m===3)).map(t=>t.L[0])));A('鬼の里の おねがい',VQ.q.filter(x=>x===2).length,VQ.q.length,VIL);if(win)A('空の輪（龍に乗って）',h(ringOk),RINGS.length,near1(RINGS.filter((_,i)=>!ringOk[i]).map(q=>[q[0],q[2]])));
 A('百人組手',kumi.n,100,ARENA);A('魚ずかん',h(bag.mx),FISH.length,null);A('りょうり帳',h(bag.ck),DISH.length,NABE[0]);const D_=[...KAB.slice(0,-1),...KIM].filter(q=>q.ok);A('衣装',D_.filter(q=>q.ok()).length,D_.length,null);
 const k=L.reduce((a,q)=>a+q.a/q.b,0)/(L.length+(win?0:2)+(win&&!nu.slice(0,4).every(x=>x)?1:0));return{L,pc:floor(k*100+1e-6)}}
function showTodo(){if(trans||cine||stry||run||kt||dress||ck||fi||hero.dead)return;paused=true;const{L,pc}=todo(),a=$('adv');a.querySelector('b').textContent='やることちょう';const q=a.querySelector('p');q.innerHTML=`<u>${pc}%</u>`;q.append(pc>=100?'ぜんぶ やりとげた！ にじの かぶとを どうぞ':'えらぶと いちばん近い所に 光の柱が 立つ');
 $('al').replaceChildren(...L.map(v=>{const b=document.createElement('button');b.innerHTML=`<em>${v.a} / ${v.b}</em>${v.n}<span class="bar"><u style="width:${v.a/v.b*100}%"></u></span>`;if(v.a>=v.b)b.className='ok';b.onclick=()=>{if(!v.q){if(v.a<v.b)q.lastChild.textContent=v.n==='衣装'?'「きせかえ」の ？？？を おすと もらい方が わかる':'湖や 海で つろう。「もちもの」で ヒントが 見られる';return}pin=[v.q[0],v.q[1],1];closeAdv();say('いざ！',1.2);$('tip').textContent='ピンクの 光の柱を めざそう。地図にも 出ている';$('tip').style.opacity=1;tipT=5};return b}));$('ag').style.display='none';$('ax').textContent='とじる';a.style.display='flex';a.firstElementChild.scrollTop=0}

/* ───────── つよくなる ヒント ───────── */
const power=()=>(DMG[swordLv()]+(has(1)?.5:0)+(VQ.q[3]===2?.5:0))*BM()*(hpMax()+(hero.gold||0))/5,stars=p=>p<1.7?1:p<2.9?2:p<4.4?3:p<7?4:5;
const nr=L=>{const p=hero.p;return L.reduce((a,q)=>{const d=hypot(q[0]-p[0],q[1]-p[2]);return!a||d<a[2]?[q[0],q[1],d]:a},null)};
function advList(){const L=[],h=hok.filter(x=>x).length,n=opened(),A=(n,d,q)=>q&&L.push({n,d,x:q[0],z:q[1]}),sw=i=>[SWP[i].x,SWP[i].z];if(!bag.sw[0]&&swordLv()<2)A('「風切り丸」を ぬく','こうげきが 2ばいに。土俵の 東の 岩山に ささっている',sw(0));
 if(buff.atk<=0){if(bag.n[10])A('とうがらし料理を 食べる','しばらく こうげき 1.5ばい。土俵の 横の なべで 作れる',NABE[2]);else A('とうがらしを ひろう','なべで 料理すると こうげき 1.5ばい。魚と いっしょなら 長もち',nr(PL.filter(q=>q.k===3&&q.t<=0).map(q=>[q.x,q.z])))}
 if(h>=2&&!bag.sw[1])A('「雷神の太刀」を ぬく','とどめに 雷が おちる。勾玉は もう たりている',sw(1));if(h>=12&&!bag.sw[3])A('「おすべり丸」を ぬく','こうげき 5ばい。月の島の 岩山に ささっている',sw(3));if(h>=4&&!bag.sw[2])A('「龍神の大太刀」を ぬく','いちばん 強い刀。勾玉は もう たりている',sw(2));
 const c=CAMP.findIndex((_,i)=>!camps[i].open);if(c>=0)A(`とりでを 落とす（${n} / 5）`,REW[n]==='刀'?'宝箱から 強い刀が 出る':'宝箱で ハートが ふえる',CAMP[c]);
 const g=got();if(g<12)A(`風車を まわす（${g} / 12）`,`あと ${4-g%4}本で ハートが ふえる`,nr(KAZA.filter(k=>!k.got).map(k=>[k.p[0],k.p[2]])));
 if(h<HOKO.length){const i=has(1)?hok.findIndex(x=>!x):1;A(`「${RULE[i].n}」の 謎を とく（${h} / ${HOKO.length}）`,`${RULE[i].pow[0]}：${RULE[i].q||'とくと 強くなる'}`,HOKO[i])}
 if(n>=4&&VQ.q[3]!==2)A('かじ屋の おねがいを きく','刀を みがいて もらえる。鬼の里に いる',VIL);if(win)nu.slice(0,4).forEach((x,i)=>x||A(`${NUS[i].n}に いどむ`,`${RN[8+i]}に いる。2たい たおすごとに ハートが ふえる`,NU[i]));return L.slice(0,4)}
function showAdv(m){if(trans||cine||stry||run||kt||dress||ck||fi||hero.dead)return;paused=true;const s=stars(power()),a=$('adv'),L=advList();a.querySelector('b').textContent=m==='lose'?'ししょうの アドバイス':m==='kt'?'いまの つよさ':'つよくなる ヒント';const q=a.querySelector('p');q.innerHTML=`<u>${'★'.repeat(s)}${'☆'.repeat(5-s)}</u>`;q.append([L.length?'まだ はやいかも。10人ぬきを めざそう\nさきに きたえると らくに なる':'10人ぬきを めざそう','30人ぬきは いけそう\n五十人めの 大鬼は 手ごわいぞ','五十人めの 大鬼に いどめる つよさ','百人ぬきも 見えてきた！','百人ぬきに いどむ 時だ！'][s-1]);
 $('al').replaceChildren(...L.map(v=>{const b=document.createElement('button'),d=document.createElement('small');d.textContent=v.d;b.append(v.n,d);b.onclick=()=>{pin=[v.x,v.z,1];closeAdv();say('いざ！',1.2);$('tip').textContent='ピンクの 光の柱を めざそう。地図にも 出ている';$('tip').style.opacity=1;tipT=5};return b}));if(!L.length)q.append('\n技を みがくのみ！');$('ag').style.display=m==='menu'?'none':'';$('ag').textContent=m==='lose'?'もういちど いどむ':'いどむ';$('ax').textContent=m==='menu'?'とじる':'きたえてくる';a.style.display='flex';a.firstElementChild.scrollTop=0}
function closeAdv(){$('adv').style.display='none';paused=false;last=0;inp.atk=inp.hold=0}
$('ax').onclick=()=>closeAdv();$('ag').onclick=()=>{closeAdv();startKt()};$('hnt').onclick=()=>{menu(false);showAdv('menu')};$('tdo').onclick=()=>{menu(false);showTodo()};

/* ───────── きせかえ ───────── */
const KAB=[{n:'いつもの',a:'#24579f',b:'#1b3f78',hd:0,i:['#24579f','#f0b63a']},
 {n:'赤ぞなえ',a:'#b3261f',b:'#7e1a18',b2:'#2b1a1c',f1:'#c8322c',f2:'#f0b63a',f3:'#2b1a1c',co:'#f3d9a8',hd:1,i:['#b3261f','#f0b63a'],q:'百人組手で 10人ぬき',ok:()=>kumi.n>=10},
 {n:'うさぎ',a:'#f2f0ee',b:'#e0d9d8',b2:'#ffb3c4',f1:'#ffffff',f2:'#ff9fb4',f3:'#f2f0ee',g:'#ffb3c4',co:'#ff9fb4',hd:2,i:['#ffffff','#ff9fb4'],q:'さくらコースを すべりきる',ok:()=>!!race[1].m},
 {n:'鬼かぶと',a:'#33323c',b:'#23222b',b2:'#8e231f',f1:'#8e231f',f2:'#33323c',f3:'#e0a92c',co:'#d9b26a',hd:3,i:['#33323c','#c8322c'],q:'百人組手で 50人ぬき',ok:()=>kumi.n>=50},
 {n:'龍かぶと',a:'#2f9fa4',b:'#237b84',b2:'#eef6f6',f1:'#8fe3dc',f2:'#ffffff',f3:'#2f9fa4',co:'#ffffff',hd:4,i:['#2f9fa4','#ffffff'],q:'風くいとの 決戦に 勝つ',ok:()=>win},
 {n:'おうごん',a:'#e3a526',b:'#b97c16',b2:'#8a5a12',f1:'#f0b63a',f2:'#fff2c8',f3:'#b97c16',g:'#ffd257',co:'#fff2c8',hd:0,i:['#ffd257','#b97c16'],q:'百人組手で 100人ぬき',ok:()=>kumi.n>=100},
 {n:'えんま',a:'#3a2226',b:'#241416',b2:'#d8452a',f1:'#d8452a',f2:'#ff9a3a',f3:'#241416',g:'#ff8a2a',co:'#ffb070',hd:3,i:['#3a2226','#ff7a2a'],q:'ほのおの島の 主に 勝つ',ok:()=>nu[0]},
 {n:'竹ばやし',a:'#4f8f4a',b:'#2f6a3a',b2:'#8fbf4a',f1:'#8fbf4a',f2:'#e8f0c0',f3:'#2f6a3a',g:'#d8e86a',co:'#e8f0c0',hd:1,i:['#4f8f4a','#d8e86a'],q:'竹の島の 主に 勝つ',ok:()=>nu[1]},
 {n:'花うさぎ',a:'#f2a0bc',b:'#d86a94',b2:'#fff0f4',f1:'#fff0f4',f2:'#f2c84a',f3:'#d86a94',g:'#ffe27a',co:'#fff0f4',hd:2,i:['#f2a0bc','#ffe27a'],q:'花の島の 主に 勝つ',ok:()=>nu[2]},
 {n:'月よみ',a:'#39408a',b:'#252a60',b2:'#c8d0ff',f1:'#8a7ae0',f2:'#e8ecff',f3:'#252a60',g:'#e8ecff',co:'#c8d0ff',hd:1,i:['#39408a','#e8ecff'],q:'月の島の 主に 勝つ',ok:()=>nu[3]},
 {n:'かげ',a:'#2a2240',b:'#1a1530',b2:'#120e22',f1:'#3a2f5c',f2:'#7a4bd0',f3:'#120e22',g:'#a890e0',co:'#8a6ad0',hd:0,i:['#2a2240','#7a4bd0'],q:'もうひとりの 自分に 勝つ',ok:()=>nu[4]},
 {n:'にじ',a:'#ff8a8a',b:'#ffb85a',b2:'#8fd86a',f1:'#ffe27a',f2:'#6ac8ff',f3:'#b48aff',g:'#ffffff',co:'#ffffff',hd:4,i:['#ff8a8a','#6ac8ff'],q:'やることちょうを 100%に する',ok:()=>todo().pc>=100}];
const KIM=[{n:'青海波',c:'#3a5468',p:0,l:'#94a18f',a:.55,i:['#3a5468','#94a18f']},
 {n:'いちまつ',c:'#2b4a8c',p:1,l:'#dfe8f5',a:.85,o:'#c8322c',i:['#2b4a8c','#dfe8f5'],q:'百人組手で 30人ぬき',ok:()=>kumi.n>=30},
 {n:'花ふぶき',c:'#e68aa4',p:2,l:'#fff6f2',a:.95,o:'#8f4f9a',h:'#8a4560',i:['#e68aa4','#fff6f2'],q:'さとやまコースを すべりきる',ok:()=>!!race[0].m},
 {n:'とらがら',c:'#f0b93a',p:3,l:'#2e2622',a:.92,o:'#c8322c',h:'#2e2622',i:['#f0b93a','#2e2622'],q:'鬼の里で だんご屋の おねがい',ok:()=>VQ.q[0]===2},
 {n:'星空',c:'#232a5c',p:4,l:'#ffe27a',a:.95,o:'#7a5ac8',h:'#171b3c',i:['#232a5c','#ffe27a'],q:'大てんぐコースを すべりきる',ok:()=>!!race[2].m},
 {n:'白と金',c:'#f6f1e4',p:0,l:'#d9a428',a:.85,o:'#c8322c',h:'#8a2a2a',i:['#f6f1e4','#d9a428'],q:'百人組手で 70人ぬき',ok:()=>kumi.n>=70},
 {n:'ほのお',c:'#8e231f',p:3,l:'#ffb04a',a:.9,o:'#241416',h:'#241416',i:['#8e231f','#ffb04a'],q:'勾玉を 10こ あつめる',ok:()=>hok.filter(x=>x).length>=10},
 {n:'かげもよう',c:'#241d3a',p:4,l:'#a890e0',a:.95,o:'#5a3a8a',h:'#120e22',i:['#241d3a','#a890e0'],q:'もうひとりの 自分に 勝つ',ok:()=>nu[4]},
 {n:'りょうし',c:'#2f7f9a',p:1,l:'#e8f4f4',a:.8,o:'#f0b63a',h:'#1f4f64',i:['#2f7f9a','#e8f4f4'],q:'魚を 7しゅるい つる',ok:()=>bag.mx.every(x=>x)}];
const FUR=[{n:'みどり',i:['#1f8a56','#f6f3e2']},{n:'さくら',i:['#c8322c','#fff6e0'],q:'鬼の里で まいごさがし'},{n:'こがね',i:['#e0a92c','#7a3a12'],q:'鬼の里で もと大鬼の おねがい'},{n:'にじ',i:['#ff6b6b','#4fb4f0'],q:'龍に乗って 空の輪を ぜんぶ くぐる'}];
let dr={h:0,m:0,seen:[]},dress=null,ndT=2;
const unlocked=(t,i)=>t===3?swOwn(i):t===2?!!owned(i):!(t?KIM:KAB)[i].ok||!!(t?KIM:KAB)[i].ok(),keepD=()=>store('dress',JSON.stringify(dr));
function loadDress(){const v=js('dress',{}),k=js('kumi',{});dr={h:v.h||0,m:v.m||0,s:v.s>=0?v.s:-1,seen:v.seen||[]};kumi={n:k.n||0,t:k.t||0,seen:k.seen||0};kt=null;dress=null;wear()}
function wear(){const o=G.hero;G.hero=buildHero(KAB[dr.h],KIM[dr.m]);if(o){gl.deleteVertexArray(o.vao);gl.deleteBuffer(o.b);gl.deleteBuffer(o.i)}}
/* 新しい衣装が手に入ったら知らせる */
function newDress(dt){const p=hero.p;if(!kumi.seen&&hypot(p[0]-ARENA[0],p[2]-ARENA[1])<30){kumi.seen=1;store('kumi',JSON.stringify(kumi));big('百人組手の 土俵','ししょうに 話しかけてみよう',2.6)}
 if((ndT-=dt)>0||tipT>0||bigT>0||fightT>0)return;ndT=1;const N=[];[KAB,KIM].forEach((L,t)=>L.forEach((q,i)=>{const k=t+'-'+i;if(q.ok&&!dr.seen.includes(k)&&q.ok()){dr.seen.push(k);N.push(q.n)}}));if(N.length){keepD();note(784,0,.1,1.4,1);note(1047,.09,.1,1.6,1);tip('nd'+dr.seen.length,N.length===1?`衣装「${N[0]}」を 手にいれた`:`新しい衣装が ${N.length}つ ふえた`,4.5)}}
function openDress(){if(trans||cine||stry||run||kt||ck||fi||hero.dead)return;if(hero.st!=='ground'||fightT>0){say(fightT>0?'いまは それどころでは ない！':'地面で きがえよう',1.6);return}const p=hero.p;let Y=cam.yaw;for(const a of[0,.8,-.8,1.6,-1.6,2.4,-2.4,PI]){const y=cam.yaw+a;let ok=1;for(let i=1;i<9;i++){const x=p[0]+sin(y)*i*.75,z=p[2]+cos(y)*i*.75;if(camH(x,z)>p[1]+.9||near(x,z).some(c=>c.top>p[1]+.5&&c.y<p[1]+2&&hypot(x-c.x,z-c.z)<c.tr+.3))ok=0}if(ok){Y=y;break}}
 dress={tab:0,y0:hero.yaw,cy:cam.yaw,Y,rot:0,t:0};hero.v=[0,0,0];hero.draw=0;sayT=tipT=bigT=0;for(const k of['say','tip','big'])$(k).style.opacity=0;$('hud').classList.add('cine');$('dr').style.display='block';dressUI()}
function closeDress(){if(!dress)return;hero.yaw=dress.y0;cam.yaw=dress.cy;cam.sm=null;cam.dd=undefined;dress=null;hero.draw=0;$('dr').style.display='none';$('hud').classList.remove('cine');keepD();keepV();say(['これで よし！','にあうで ござるか？','気が ひきしまる！'][floor(random()*3)],1.8)}
function dressCam(dt){const o=hero,p=o.p,q=dress,g=q.tab===2;q.t+=dt;q.z=mix(q.z===undefined?(g?1:0):q.z,g?1:0,min(1,dt*6));if(!q.hold)q.rot*=exp(-dt*.8);o.yaw=q.Y+PI+.35*sin(q.t*.7)+q.rot;const D0=mix(5.0,7.6,q.z),h=SH,f=min(.5,$('dp').offsetHeight/h),sh=D0*.62*f*2*(aspect<1?1:.8),y=p[1]+mix(1.0,1.75,q.z)-sh*.5;cam.p=[p[0]+sin(q.Y)*D0,max(y+.35,camH(p[0]+sin(q.Y)*D0,p[2]+cos(q.Y)*D0)+.5),p[2]+cos(q.Y)*D0];cam.t=[p[0],y,p[2]];cam.sm=null}
function pickDress(t,i){const L=[KAB,KIM,FUR,SWD][t];if(!unlocked(t,i)){$('dm').textContent=`「${L[i].n}」は ${L[i].q}と もらえる`.replace('ぬきと','ぬきすると').replace('おねがいと','おねがいを かなえると').replace('さがしと','さがしを すると');puff(220,160,.12,.1);return}if(t===0)dr.h=i;else if(t===1)dr.m=i;else if(t===3)dr.s=i;else cloth=i;if(t<2)wear();note(660,0,.09,.9,1);hero.sq=.14;dressUI()}
function dressUI(){const t=dress.tab,L=[KAB,KIM,FUR,SWD][t],c=[dr.h,dr.m,cloth,swordLv()][t];hero.draw=t===3?3:0;$('dt').replaceChildren(...['かぶと','きもの','ふろしき','かたな'].map((n,i)=>{const b=document.createElement('button');b.textContent=n;if(i===t)b.className='on';b.onclick=()=>{dress.tab=i;dressUI()};return b}));
 $('dl').replaceChildren(...L.map((q,i)=>{const b=document.createElement('button'),s=document.createElement('i'),ok=unlocked(t,i);s.style.background=ok?`linear-gradient(135deg,${q.i[0]} 52%,${q.i[1]} 52%)`:'#b9b4a6';b.append(s,ok?q.n:'？？？');b.className=(i===c?'on ':'')+(ok?'':'no');b.onclick=()=>pickDress(t,i);return b}));const n=L.filter((_,i)=>unlocked(t,i)).length;$('dm').textContent=t===3?`${SWD[c].n}：こうげき ${DMG[c]}ばい`+(n<L.length?`　${n} / ${L.length}`:''):n<L.length?`${n} / ${L.length}　？を おすと もらい方が わかる`:'ぜんぶ そろった！'}
$('dx').onclick=()=>closeDress();{const e=$('dr');let id=null,x=0;e.addEventListener('pointerdown',v=>{if(v.target!==e||!dress)return;id=v.pointerId;x=v.clientX;dress.hold=1;try{e.setPointerCapture(id)}catch(_){}});e.addEventListener('pointermove',v=>{if(v.pointerId===id&&dress){dress.rot+=(v.clientX-x)*.011;x=v.clientX}});for(const n of['pointerup','pointercancel'])e.addEventListener(n,v=>{if(v.pointerId===id){id=null;if(dress)dress.hold=0}})}

/* ───────── つり・山の幸・りょうり ───────── */
let fi=null,ck=null,bag={n:Array(11).fill(0),mx:Array(7).fill(0),ck:Array(14).fill(0),sw:[0,0,0,0]},SWP=[];const buff={atk:0,sta:0,spd:0},PL=[];
const PLN=['きのこ','わらび','木の実','とうがらし'],iname=i=>i<7?FISH[i].n:PLN[i-7],keepB=()=>store('bag',JSON.stringify(bag));
const NABE=[[9,217],[VIL[0]-10,VIL[1]+10.5],[ARENA[0]-6,ARENA[1]+20.4],...ONSEN.map(([x,z])=>[x-6.8,z+2.2])];
function loadFood(){const v=js('bag',{}),f=(a,n)=>Array.from({length:n},(_,i)=>+(a&&a[i])||0);bag={n:f(v.n,11),mx:f(v.mx,7),ck:f(v.ck,14),sw:f(v.sw,4)};if(PL.length){for(const q of PL)q.t=0;return}
 for(const[x,z]of NABE)addCol({x,z,y:H(x,z),r:.72,tr:.5,top:H(x,z)+1.5,climb:0});
 [[-165,213,24],[-290,-140,44],[-64,-220,138],[-616,602,52]].forEach(([x,z,t],j)=>{let b=null;for(let i=0;i<1600&&!b;i++){const a=i*2.4,R=sqrt(i)*.6,X=x+cos(a)*R,Z=z+sin(a)*R;if(H(X,Z)>t&&hypot(...grad(X,Z))<(i>900?.55:.3)&&!onTrk(X,Z)&&!SPOT.some(s=>hypot(X-s[0],Z-s[1])<s[2]+3)&&!near(X,Z).some(c=>hypot(c.x-X,c.z-Z)<c.r+2.4))b=[X,Z]}b=b||[x,z];SWP.push({x:b[0],z:b[1],y:H(...b)});addCol({x:b[0],z:b[1],y:H(...b),r:.8,tr:.7,top:H(...b)+.9,climb:0})});
 const ok=(x,z)=>{const h=H(x,z);return h>1.2&&h<95&&ny(grad(x,z))>.9&&!onTrk(x,z)&&!SPOT.some(s=>hypot(x-s[0],z-s[1])<s[2]+2)&&!PL.some(q=>hypot(q.x-x,q.z-z)<16)},put=(k,x,z)=>PL.push({k,x,z,y:H(x,z),t:0,a:rnd()*6});
 const cnt=k=>PL.filter(q=>q.k===k).length;
 /* はじまりの丘の まわりには 1つずつ */[[0,-8,198],[1,12,202],[2,-16,222],[3,20,210]].forEach(([k,x,z])=>{for(let i=0;i<40;i++){const a=i*2.4,X=x+cos(a)*i*.5,Z=z+sin(a)*i*.5;if(H(X,Z)>1.2&&ny(grad(X,Z))>.9&&!near(X,Z).some(c=>hypot(c.x-X,c.z-Z)<c.r+.6)&&!onTrk(X,Z)){put(k,X,Z);break}}});
 for(let i=0;i<9000&&(cnt(0)<20||cnt(2)<20);i++){const t=trees[floor(rnd()*trees.length)],a=rnd()*6.28,x=t[1]+cos(a)*1.5,z=t[3]+sin(a)*1.5,k=rnd()<.5?0:2;if(cnt(k)<20&&ok(x,z))put(k,x,z)}
 for(let i=0;i<9000&&(cnt(1)<20||cnt(3)<20);i++){const x=(rnd()-.5)*720,z=(rnd()-.5)*720,k=rnd()<.5?1:3;if(cnt(k)<20&&ok(x,z)&&!near(x,z).some(c=>hypot(c.x-x,c.z-z)<c.r+1))put(k,x,z)}
 {const n0=PL.length;for(let i=0;i<20000&&PL.length<n0+56;i++){const x=(rnd()-.5)*1350,z=(rnd()-.5)*1350;if(bioAt(x,z)&&ok(x,z)&&!near(x,z).some(c=>hypot(c.x-x,c.z-z)<c.r+1))put((PL.length)%4,x,z)}}}
/* 歩いてひろう */
function pickStep(dt,p){if(pin&&pin[2]&&hypot(p[0]-pin[0],p[2]-pin[1])<9)pin=null;for(const q of PL){if(q.t>0){q.t-=dt;continue}if(abs(q.x-p[0])<1.3&&abs(q.z-p[2])<1.3&&abs(q.y-p[1])<1.6&&(hero.st==='ground'||hero.st==='slide')){q.t=240;bag.n[7+q.k]=min(99,bag.n[7+q.k]+1);keepB();say(PLN[q.k]+'！',1);note(659,0,.08,.9,1);note(988,.07,.08,1,1);for(let i=0;i<8;i++)spark(q.x,q.y+.3,q.z,random()*3-1.5,1.5+random()*2,random()*3-1.5,.12,.6,[1,.95,.6],1,4);tip('pk','なべの所で 料理できる。なべは 丘や 温泉に ある',5)}}}
/* 足もとから 5mさきが 水なら つれる */
function waterAt(p){if(p[1]>3.4||p[1]<-.5)return null;for(const a of[0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7]){const y=hero.yaw+a,x=p[0]-sin(y)*5.2,z=p[2]-cos(y)*5.2;if(H(x,z)<-1.1&&H(p[0]-sin(y)*2.6,p[2]-cos(y)*2.6)<p[1]+.4&&H(p[0]-sin(y)*7,p[2]-cos(y)*7)<-.8)return{x,z,y}}return null}
function pull(i){const q=SWP[i],h=hok.filter(x=>x).length;if(h<NEED[i]){say('ぬけない…！',1.3);puff(180,120,.3,.2);hero.sq=.2;big(SWD[i+3].n,`勾玉が あと ${NEED[i]-h}こ いる`,2.6);return}bag.sw[i]=1;dr.s=-1;keepB();keepD();hero.hp=hpMax();chime(1.3);puff(300,1600,.5,.16);for(let j=0;j<40;j++){const a=random()*6.28;spark(q.x,q.y+1.2,q.z,cos(a)*random()*4,2+random()*6,sin(a)*random()*4,.14+random()*.2,1.3,hex(SWD[i+3].i[0]),1,3)}if(i===1)bolt(q.x,q.y+1,q.z);pend={k:{p:[q.x,q.y,q.z]},t:0,last:0,n:i+3,txt:[SWD[i+3].n+'を ぬいた！',`こうげきが ${DMG[i+3]}ばいに なった`],say:'これは よい刀！'}}
function foodCtx(p){for(let i=0;i<SWP.length;i++){const q=SWP[i];if(!bag.sw[i]&&hypot(p[0]-q.x,p[2]-q.z)<2.4&&abs(p[1]-q.y)<2)return{n:'ぬく',fn:()=>pull(i)}}for(const[x,z]of NABE)if(hypot(p[0]-x,p[2]-z)<2.5&&abs(p[1]-H(x,z))<2){tip('nb','集めた 魚や 山の幸を なべで 料理できる',4);return{n:'りょうり',fn:()=>openCook([x,z])}}const w=waterAt(p);if(!w)return null;tip('fs','水べでは「つり」が できる',4);return{n:'つり',fn:()=>startFish(waterAt(hero.p)||w)}}
const isSea=(x,z)=>hypot(x-96,z-34)>95&&!LK.some(q=>hypot(x-q[0],z-q[1])<q[2]*2+14);
function pickFish(sea){const n=D.night>.5,w=W_.rain>.4,L=sea?[[4,4],[5,n?0:2.2],[6,n?3:0]]:[[0,4],[1,n?0:3],[2,n||w?3.5:0],[3,W_.rb>.3?2.2:.45]];let t=random()*L.reduce((a,q)=>a+q[1],0);for(const q of L)if((t-=q[1])<0)return q[0];return L[0][0]}
function startFish(w){const o=hero;o.yaw=w.y;o.v=[0,0,0];o.draw=0;o.chg=0;fi={st:'cast',t:0,x:w.x,z:w.z,sea:isSea(w.x,w.z),k:0,dip:0,cy:cam.yaw,ten:0,pr:0};cam.free=9;$('hud').classList.add('fish');swish(900,.3,.14);label();tip('f1','うきが 大きく しずんだら「あわせる」！',5)}
function endFish(){if(!fi)return;const f=fi;fi=null;inp.hold=0;$('hud').classList.remove('fish');$('fsh').style.display='none';if(f.st==='got')cam.yaw=hero.yaw;cam.free=.3;cam.sm=null;label()}
const fst=s=>{fi.st=s;fi.t=0;label()};
function splash(x,z,n,v=3){for(let i=0;i<n;i++){const a=random()*6.28;spark(x+cos(a)*.15,.08,z+sin(a)*.15,cos(a)*random()*v*.5,v*.5+random()*v*.7,sin(a)*random()*v*.5,.10+random()*.14,.6,[.88,.97,1],.95,9)}rings.push({x,y:.05,z,t:0,R:1.1+n*.03,c:[1,1,1],l:.8})}
function fishStep(dt){const f=fi,o=hero,A=inp.atk,q=inp.slide||inp.jump;inp.atk=inp.slide=inp.jump=0;inp.x=inp.y=inp.m=0;if(o.dead||o.st!=='ground'){endFish();return}if(fightT>0){endFish();say('鬼が きた！',1.2);return}if(q&&f.st!=='got'){endFish();say('また こよう',1);return}
 f.t+=dt;f.dip*=exp(-dt*(f.st==='bite'?.6:5));cam.free=1;const ty=f.st==='got'?o.yaw+PI+.45:o.yaw-.42;cam.yaw+=angd(cam.yaw,ty)*min(1,dt*(f.st==='got'?6:2.5));cam.pitch+=((f.st==='got'?.10:.34)-cam.pitch)*min(1,dt*3);
 if(f.st==='cast'){if(f.t>.6){splash(f.x,f.z,9);puff(420,160,.12,.16);f.wt=2+random()*3;f.nb=.8+random()*1.2;f.sa=random()*6;fst('wait')}}
 else if(f.st==='wait'){if(f.t>f.nb&&f.nb<f.wt-.5){f.nb+=.7+random()*1.4;f.dip=.5;puff(620,420,.06,.06);rings.push({x:f.x,y:.05,z:f.z,t:0,R:.7,c:[1,1,1],l:.6})}if(A){say('はやい！',.9);f.t=0;f.wt=2+random()*2.5;f.nb=1+random();puff(200,140,.1,.1)}else if(f.t>f.wt){f.k=pickFish(f.sea);f.dip=1.7;splash(f.x,f.z,12);puff(300,900,.12,.2);note(988,0,.12,.5,1);fst('bite')}}
 else if(f.st==='bite'){const W=[1.25,1.05,.9][FISH[f.k].p-1];if(A){f.pr=.3;f.ten=.15;f.ph=1.2;f.pull=0;say('きた！',.9);swish(1200,.15,.16);cam.shake=.12;tip('f2','「まく」を 長おし。赤い時は はなす',6);fst('reel')}else if(f.t>W){say('にげられた…',1.1);f.wt=2+random()*3;f.nb=1;f.dip=0;fst('wait')}}
 else if(f.st==='reel'){const w=FISH[f.k].p,h=inp.hold;if((f.ph-=dt)<=0){f.pull=!f.pull;f.ph=f.pull?.7+random()*.3+w*.12:1.3+random()*.9-w*.12;if(f.pull){splash(f.ux||f.x,f.uz||f.z,10,4);puff(260,420,.2,.14)}}
  f.ten=max(0,f.ten+dt*(h?f.pull?.62+.16*w:.17:-.95));f.pr+=dt*(h?f.pull?.02:.30-.03*w:f.pull?-.05*w:-.025);if(h&&(f.rs=(f.rs||0)-dt)<0){f.rs=.09;puff(f.pull?900:700,600,.03,.05)}if(random()<dt*(f.pull?22:6))splash(f.ux||f.x,f.uz||f.z,2,f.pull?4:2);
  if(f.ten>=1){say('糸が きれた…',1.3);puff(900,120,.2,.2);f.dip=0;fst('cast')}else if(f.pr<=0){say('にげられた…',1.1);f.dip=0;fst('cast')}
  else if(f.pr>=1){const F=FISH[f.k],cm=Math.round((F.cm[0]+(F.cm[1]-F.cm[0])*(random()+random())/2)*10)/10,nw=!bag.mx[f.k],b=cm>bag.mx[f.k];f.cm=cm;bag.n[f.k]=min(99,bag.n[f.k]+1);if(b)bag.mx[f.k]=cm;keepB();splash(f.ux,f.uz,24,6);puff(300,700,.2,.2);chime(f.k===3?1.5:1.15);big(F.n,`${cm}センチ${nw?'　はじめて つった！':b?'　新きろく！':''}`,3);say(f.k===3?'まぼろしの 鯉じゃ！':'つれた！',2);o.sq=.25;fst('got')}}
 else if(f.st==='got'&&(f.t>3||A&&f.t>.9)){endFish();return}
 const b=$('fsh');b.style.display=f.st==='reel'?'block':'none';if(f.st==='reel'){const u=b.querySelectorAll('u');b.firstElementChild.textContent=f.pull?'あばれている！ はなして':'いまだ！ まいて';b.style.background=f.pull?'#a82a24d8':'#12385ac8';u[0].style.width=clamp(f.pr,0,1)*100+'%';u[1].style.width=clamp(f.ten,0,1)*100+'%';u[1].style.background=f.ten>.7?'#ff5a4a':f.ten>.45?'#ffcf3d':'#7fd0ff'}}
const rodTip=()=>{const m=G.hb.subarray(112,128);return[0,1,2].map(i=>m[4+i]*.16+m[8+i]*-2.7+m[12+i])};
function ukiPos(){const f=fi,t=rodTip(),p=hero.p;if(f.st==='cast'){const u=ss(.1,.6,f.t);return[mix(t[0],f.x,u),mix(t[1],.04,u)+sin(u*PI)*1.5,mix(t[2],f.z,u)]}const u=f.st==='reel'?clamp(f.pr,0,1)*.62:0,w=f.st==='reel'?(f.pull?.9:.25):0,s=sin(time*(f.pull?7:3))*w,c=cos(hero.yaw),q=sin(hero.yaw);f.ux=mix(f.x,p[0],u)+c*s;f.uz=mix(f.z,p[2],u)-q*s;return[f.ux,.04+.03*sin(time*2.6)-.26*min(1.3,f.dip)-(f.st==='reel'?.12:0),f.uz]}
function foodPose(w){if(ck){if(ck.v||ck.st==='pick')return{A:[.15,.15,.14,.14],h:[.05,0],y:.012*sin(w*2.2)};return ck.st==='boil'?{A:[.5,1.15+.25*sin(w*9),.2,.25*sin(w*9+1.5)],h:[.15,0]}:{A:[2.75,2.75,.5,.5],h:[-.1,0],y:.10*abs(sin(w*6))}}
 if(fi.st==='got')return{A:[2.8,2.8,.42,.42],h:[-.05,0],y:.05*abs(sin(w*5))};const c=fi.st==='cast'?fi.t<.18?1:0:0,r=fi.st==='reel';return{A:[r?1.15+.18*sin(w*(inp.hold?16:3)):1.0,c?2.5:r?1.55+.06*sin(w*20)*(fi.pull?1:.2):1.25,.22,.10],R:[r?.16:c?.15:0,0],ba:c?.35:r?.42:.52}}
function foodDraw(one,ok){SWP.forEach((q,i)=>{if(!ok(q.x,q.y+1,q.z,2.5,420))return;one(G.ped,T(q.x,q.y,q.z));if(!bag.sw[i])one(G.sword[i+3],chain(T(q.x,q.y+1.62,q.z),RX(-PI/2+.10),S(1.25,1.25,1.25)))});for(const[x,z]of NABE){const h=H(x,z);ok(x,h+1,z,2,260)&&one(G.nabe,T(x,h,z))}for(const q of PL)if(q.t<=0&&ok(q.x,q.y+.3,q.z,1,95))one(G.pl[q.k],chain(T(q.x,q.y,q.z),RY(q.a),S(1.45,1.45,1.45)));
 if(fi){const p=hero.p;if(fi.st==='got'){const F=FISH[fi.k],s=F.s*(.85+.3*(fi.cm-F.cm[0])/(F.cm[1]-F.cm[0]));one(G.fish[fi.k],chain(T(p[0],p[1]+pose.y+2.12+.12*s*F.h,p[2]),RY(hero.yaw+.12*sin(time*3)),RZ(.10*sin(time*14)*exp(-fi.t)),S(s*1.25,s*1.25,s*1.25)))}else one(G.uki,T(...ukiPos()))}
 if(ck&&ck.st==='done'){const[x,z]=ck.pot,t=ck.t;one(G.bowl,chain(T(x,H(x,z)+1.1+.75*ss(0,.4,t)+.05*sin(time*3),z),RY(time*1.3),S(1.5*ss(0,.25,t)+.01,1.5*ss(0,.25,t)+.01,1.5*ss(0,.25,t)+.01)))}}
function foodFx(V,Q,rt){if(!fi||fi.st==='got')return;const a=rodTip(),b=ukiPos(),n=10,sg=fi.st==='reel'?.05:fi.st==='cast'?.1:.7,P=i=>{const t=i/n;return[mix(a[0],b[0],t),mix(a[1],b[1]+.4,t)-sin(t*PI)*sg,mix(a[2],b[2],t)]};for(let i=0;i<n;i++){const A=P(i),B=P(i+1),w=.011,o=(p,s)=>[p[0]+rt[0]*w*s,p[1]+w*s,p[2]+rt[2]*w*s];Q(o(A,-1),o(A,1),o(B,-1),o(B,1),.85,.85,[1,1,1])}
 /* 魚のかげ */const f=fi;if(f.st==='cast')return;const near_=f.st==='wait'?ss(0,f.wt,f.t):1,R=f.st==='reel'?0:mix(2.6,.55,near_),an=(f.sa||0)+time*.9,x=b[0]+cos(an)*R,z=b[2]+sin(an)*R,h=f.st==='reel'?time*5:an+PI/2,L=.55,k=.34*(f.st==='wait'?ss(0,1,f.t):1),C=[.03,.12,.20];for(let i=0;i<14;i++){const E=j=>{const t=j/14*2*PI,u=cos(t)*L,v=sin(t)*L*.34;return[x+cos(h)*u-sin(h)*v,.03,z+sin(h)*u+cos(h)*v]};V([x,.03,z],k,C);V(E(i),k*.5,C);V(E(i+1),k*.5,C)}}
function foodPt(add,c){for(const[x,z]of NABE){const d=hypot(x-c[0],z-c[2]);if(d>150)continue;const h=H(x,z);for(let i=0;i<9;i++){const t=(i/9+time*.9+i*.31)%1,a=i*2.4;add(x+cos(a)*.22*(1-t),h+.12+t*.5,z+sin(a)*.22*(1-t),.42*(1-t)+.08,[1,mix(.85,.32,t),.18],.75*(1-t))}for(let i=0;i<5;i++){const t=(i/5+time*.28)%1;add(x+sin(i*3+time)*.2,h+1.05+t*1.7,z+cos(i*2+time)*.2,.25+t*.6,[1,1,1],.28*(1-t)*min(1,t*5)*(ck&&ck.st==='boil'?2.4:1))}}
 for(const q of PL)if(q.t<=0){const d=hypot(q.x-c[0],q.z-c[2]);if(d<46){const s=max(0,sin(time*2.2+q.a*3))**6;if(s>.05)add(q.x+.15*sin(q.a),q.y+.75,q.z,.30*s,[1,1,.75],.9*s)}}}
/* --- なべ --- */
const DISH=[['魚の しおやき','魚を ひとつ'],['おさしみ もりあわせ','魚だけを いくつか'],['たいの すがたやき','たいだけで'],['きのこの 魚なべ','魚と きのこ'],['山菜の ほうばやき','魚と わらび'],['くるみ みそやき','魚と 木の実'],['ぴりから なべ','魚と とうがらし'],['やききのこ','きのこだけで'],['わらびの おひたし','わらびだけで'],['木の実 だんご','木の実だけで'],['げきから いため','とうがらしだけで'],['山の ごちそう','ちがう 山の幸を まぜる'],['よせなべ','魚と、ちがう 山の幸 2つ'],['黄金なべ','まぼろしの 魚を 入れる']];
function dish(s){const f=s.filter(i=>i<7),v=s.filter(i=>i>6).map(i=>i-7),k=[...new Set(v)],c=j=>v.filter(x=>x===j).length,fb=f.length?1:0,R={hp:f.length*2+v.length,gold:0,atk:0,sta:0,spd:0};
 R.id=f.includes(3)?13:fb?k.length>1?12:k.length?3+k[0]:f.every(i=>i===5)?2:f.length>1?1:0:k.length>1?11:7+k[0];
 if(c(0))R.gold=c(0)+fb;const T=n=>n?60*(n+fb):0;R.sta=T(c(1));R.spd=T(c(2));R.atk=T(c(3));if(R.id===13){R.hp=99;R.gold+=3;for(const q of['atk','sta','spd'])R[q]=max(R[q],180)}return R}
const mn=t=>t>=60?`${floor(t/60)}分`:`${t}秒`,effTx=R=>[R.hp>=99?'ハート ぜんかいふく':`ハート ${R.hp}かいふく`,R.gold&&`黄色いハート ${R.gold}こ`,R.atk&&`力もち ${mn(R.atk)}`,R.sta&&`がんばり ${mn(R.sta)}`,R.spd&&`はや足 ${mn(R.spd)}`].filter(x=>x).join('・');
const icon=i=>{const g=i<7?(f=>`<path d="M10 15L2 7Q4 15 2 23Z" fill="${f.a}"/><ellipse cx="22" cy="15" rx="${f.L>2?15:13}" ry="${f.h*6.5}" fill="${f.a}"/><ellipse cx="23" cy="${15+f.h*2}" rx="10" ry="${f.h*4}" fill="${f.b}"/><circle cx="31" cy="13.500" r="1.800" fill="#1a1a20"/>`)(FISH[i]):['<path d="M16 15h6v9q-3 3-6 0Z" fill="#f4e6cc"/><path d="M7 16Q8 4 19 4T31 16Z" fill="#c4552f"/><circle cx="14" cy="11" r="2" fill="#fff2dc"/><circle cx="23" cy="9" r="2" fill="#fff2dc"/>','<path d="M19 28V12q0-7 6-7t5 5-5 3M15 28V16q0-6-5-6t-4 5 4 2" fill="none" stroke="#6f9a45" stroke-width="3" stroke-linecap="round"/>','<ellipse cx="14" cy="18" rx="7" ry="9" fill="#a86a34"/><path d="M6 15q8-12 16 0Z" fill="#6b4424"/><ellipse cx="26" cy="20" rx="6" ry="8" fill="#a86a34"/><path d="M19 17q7-10 14 0Z" fill="#6b4424"/>','<path d="M12 6Q28 6 31 26Q16 24 12 6Z" fill="#e2281f"/><path d="M12 7L8 2" stroke="#4f9a48" stroke-width="3" stroke-linecap="round"/>'][i-7];return`<svg viewBox="0 0 38 30">${g}</svg>`};
const clearMsg=()=>{sayT=tipT=bigT=0;for(const k of['say','tip','big'])$(k).style.opacity=0};
function openCook(pot){if(trans||cine||stry||run||kt||dress||fi||ck||hero.dead)return;ck={tab:0,sel:[],pot,st:'pick',t:0,v:pot?0:1};clearMsg();$('ck').className=pot?'':'v';$('ck').style.display='block';if(pot){const p=hero.p,ux=pot[0]-p[0],uz=pot[1]-p[2],l=hypot(ux,uz)||1,u=[ux/l,uz/l];hero.v=[0,0,0];hero.draw=0;ck.cy=cam.yaw;ck.y0=hero.yaw;
  let best=null;for(const s of[1,-1]){const n=[-u[1]*s,u[0]*s],cx=(p[0]+pot[0])/2,cz=(p[2]+pot[1])/2;let b=0;for(let i=1;i<8;i++){const x=cx+n[0]*i,z=cz+n[1]*i;b+=max(0,H(x,z)-p[1]-.5)*3+near(x,z).filter(c=>c.top>p[1]+1&&hypot(c.x-x,c.z-z)<c.tr+.3).length}b+=.1*(n[0]*-sin(cam.yaw)+n[1]*-cos(cam.yaw));if(!best||b<best.b)best={b,n}}ck.n=best.n;const F=[u[0]*.55+ck.n[0],u[1]*.55+ck.n[1]];hero.yaw=atan2(-F[0],-F[1]);$('hud').classList.add('cine')}else paused=true;cookUI()}
function closeCook(q){if(!ck)return;const c=ck;ck=null;$('ck').style.display='none';if(c.v){paused=false;last=0;return}hero.yaw=c.y0;cam.yaw=c.cy;cam.sm=null;cam.dd=undefined;$('hud').classList.remove('cine');label()}
function cookUI(m){const t=ck.tab,L=$('cl'),B=(h,f,c)=>{const b=document.createElement('button');b.innerHTML=h;b.onclick=f;if(c)b.className=c;return b};$('ct').replaceChildren(...['ざいりょう','魚ずかん','りょうり帳'].map((n,i)=>B(n,()=>{ck.tab=i;cookUI()},i===t?'on':'')));const pk=t===0&&!ck.v;$('cs').style.display=pk?'':'none';$('cg').style.display=pk?'':'none';L.className=t===2?'w':'';let M=m||'';
 if(t===0){const H_=bag.n.map((n,i)=>[i,n-ck.sel.filter(x=>x===i).length]).filter(q=>bag.n[q[0]]>0);L.replaceChildren(...H_.map(([i,n])=>B(icon(i)+iname(i)+`<small>${n}こ</small>`,()=>{if(ck.v){cookUI(i<7?'食べると ハートが 2つ なおる':['黄色いハートが つく','がんばりゲージが へりにくくなる','足が はやくなる','こうげきが 強くなる'][i-7]);return}if(n>0&&ck.sel.length<3){ck.sel.push(i);note(523+ck.sel.length*80,0,.07,.6,1)}cookUI()},n>0?'':'no')));
  if(!M)M=!H_.length?'まだ なにもない。\n水べで 魚を つり、山で きのこを ひろおう':ck.v?'なべの 所で 料理できる':ck.sel.length?effTx(dish(ck.sel)):'3つまで なべに 入れよう';$('cs').replaceChildren(...[0,1,2].map(j=>B(ck.sel[j]===undefined?'':icon(ck.sel[j]),()=>{if(ck.sel[j]!==undefined){ck.sel.splice(j,1);cookUI()}},ck.sel[j]===undefined?'':'f')));[...$('cs').children].forEach((b,j)=>b.setAttribute('aria-label',ck.sel[j]===undefined?'からの ばしょ':iname(ck.sel[j])+'を もどす'));$('cg').disabled=!ck.sel.length}
 else if(t===1){L.replaceChildren(...FISH.map((f,i)=>B(bag.mx[i]?icon(i)+f.n+`<small>${bag.mx[i]}cm</small>`:'？？？',()=>cookUI(bag.mx[i]?f.n+'：'+f.q:'ヒント：'+f.q),bag.mx[i]?'':'no')));if(!M)M=`${bag.mx.filter(x=>x).length} / ${FISH.length} しゅるい`}
 else{L.replaceChildren(...DISH.map(([n,q],i)=>B(bag.ck[i]?n:'？？？',()=>cookUI(bag.ck[i]?n+'：'+q:'ヒント：'+q),bag.ck[i]?'':'no')));if(!M)M=`${bag.ck.filter(x=>x).length} / ${DISH.length} しゅるい`}$('cm').textContent=M}
function doCook(){if(!ck||ck.v||!ck.sel.length||ck.st!=='pick')return;const s=ck.sel;for(const i of s)bag.n[i]--;ck.R=dish(s);ck.nw=!bag.ck[ck.R.id];bag.ck[ck.R.id]++;keepB();ck.st='boil';ck.t=0;ck.sn=0;$('ck').style.display='none';for(const i of s)puff(500,200,.1,.1);say('ぐつぐつ…',1.6)}
function cookStep(dt){const c=ck;c.t+=dt;if(c.v)return;const[x,z]=c.pot,y=H(x,z);if(c.st==='boil'){if((c.sn-=dt)<0){c.sn=.13;puff(260+random()*260,180,.07,.09);spark(x+random()*.5-.25,y+1.0,z+random()*.5-.25,random()-.5,1.6+random()*1.5,random()-.5,.12,.5,[1,.86,.55],.9,6)}if(c.t>1.8){c.st='done';c.t=0;const R=c.R,o=hero;o.hp=min(hpMax(),o.hp+R.hp);o.gold=min(6,max(o.gold||0,R.gold));for(const k in buff)buff[k]=max(buff[k],R[k]);chime(1.2);say('うまい！',2.2);big(DISH[R.id][0],(c.nw?'あたらしい りょうり！　':'')+effTx(R),3);for(let i=0;i<26;i++){const a=random()*6.28;spark(x,y+1.5,z,cos(a)*random()*3,2+random()*4,sin(a)*random()*3,.12+random()*.14,1.1,i%2?[1,.85,.4]:[1,1,1],1,4)}}}else if(c.st==='done'&&c.t>2.9)closeCook()}
function cookCam(dt){const c=ck,p=hero.p,cx=(p[0]+c.pot[0])/2,cz=(p[2]+c.pot[1])/2,pk=c.st==='pick';c.z=mix(c.z===undefined?1:c.z,pk?1:0,min(1,dt*5));const D0=mix(6.6,7.6,c.z),f=min(.6,pk?$('cp').offsetHeight/SH:c.f||0);if(pk)c.f=f;const sh=D0*.62*f*c.z*2*(aspect<1?1:.8),y=p[1]+1.05-sh*.5,x=cx+c.n[0]*D0,z=cz+c.n[1]*D0;cam.p=[x,max(y+.55,camH(x,z)+.5),z];cam.t=[cx,y,cz];cam.sm=null}
$('cx').onclick=()=>closeCook();$('cg').onclick=()=>doCook();$('bag').onclick=()=>{menu(false);openCook(null)};
let bfS='';function foodHud(){const k=[['atk','力','#d2402f'],['sta','がんばり','#2f9a4c'],['spd','はや足','#2f7fd0']].filter(q=>buff[q[0]]>0).map(q=>`<span style="background:${q[2]}d0">${q[1]} ${floor(buff[q[0]]/60)}:${String(floor(buff[q[0]]%60)).padStart(2,'0')}</span>`).join('');if(k!==bfS){bfS=k;$('bf').innerHTML=k}}

/* ───────── 描く ───────── */
let VP,SVP,V2,vw=1,vh=1,scale=1,aspect=1,planes,fwd=[0,0,-1],fps=60,slow=0;
const pose={r:[0,0],h:[0,0],a:[0,0,0,0],l:[0,0],g:0,y:0};
function heroM(dt){const o=hero,s=hypot(o.v[0],o.v[2]);let R=[0,0],hd=[0,0],A=[.1,.1,.12,.12],L=[0,0],g=0,y=0;const st=o.st,w=time;
 if(st==='ground'){o.ph+=s*dt*1.75;const k=min(1,s/6),q=sin(o.ph*2),b=abs(cos(o.ph*2));A=[-q*1.0*k,q*1.0*k,.15+.2*k,.15+.2*k];L=[q*1.05*k,-q*1.05*k];y=b*.10*k+(1-k)*.012*sin(w*2.4);R=[-.22*k,q*.05*k];hd=[.12*k,0]}
 else if(st==='air'){const f=o.v[1];A=f>0?[2.75,2.75,.95,.95]:[2.5+.3*sin(w*18),2.5-.3*sin(w*18),1.1,1.1];L=[.5,-.4];R=[f>0?.1:-.15,0]}
 else if(st==='glide'){A=[PI-.05,PI-.05,.85,.85];L=[-.35+.15*sin(w*3),-.35-.15*sin(w*3)];R=[-.18-.12*inp.m,o.bank||0];hd=[.1,0];g=1}
 else if(st==='climb'){const q=sin(o.ph*1.6);A=[2.45+.4*q,2.45-.4*q,.95,.95];L=[.5-.5*q,.5+.5*q];hd=[.25,0]}
 else if(st==='slide'){A=[2.6+.2*sin(w*9),2.6-.2*sin(w*9),1.05,1.05];L=[1.35,1.2];R=[.42,0];hd=[-.3,0];y=-.16}
 else if(st==='swim'){const q=w*5;A=[PI/2+sin(q),PI/2+sin(q+PI),.95,.95];L=[.4*sin(q*1.5),-.4*sin(q*1.5)];R=[-.6,0];hd=[.55,0]}
 if(!play&&st==='ground'){hd=[.05,.1*sin(w*.7)]}
 let kk=14,ba=0,tw=0;if(st==='ground'&&o.draw>0&&!cine){A[1]=min(A[1],.5);A[3]=.55}
 if(st==='ride'){A=[1.15,1.15,.55,.55];L=[1.35,1.35];R=[.10,0];y=-.02}
 if(o.atk){const a=o.atk,t=ss(.02,.17,a.t);kk=40;ba=1;A=[-.7,1.42,.7,.15];hd=[0,0];L=[.5,-.5];R=[-.12,0];tw=a.n===0?mix(-1.5,1.35,t):a.n===1?mix(1.35,-1.5,t):a.n===3?mix(-1.4,4*PI+.2,ss(.02,.42,a.t)):a.n===4?mix(-1.4,10*PI,min(1,a.t/1.15)):a.n===5?a.tw:mix(-1.4,2*PI+.2,ss(.03,.30,a.t));if(a.n===4)y=.12;if(a.n===2)y=.16*sin(min(1,a.t/.32)*PI)}
 if(o.plunge&&st==='air'){kk=30;ba=1;const up=o.t<.16;A=up?[2.9,2.9,.7,.7]:[1.1,1.1,.12,.12];L=[.9,-.4];R=[up?.35:-.45,0]}
 if(o.dead){R=[1.35,0];A=[.3,.3,1.2,1.2];L=[.1,-.1];y=-.12}
 if(o.chg>.1)ba=1;if(dress&&dress.tab===3)ba=.75;if(fi||ck){const P=foodPose(w);A=P.A;L=[0,0];R=P.R||[0,0];hd=P.h||[0,0];ba=P.ba||0;y=P.y||0}o.ba=mix(o.ba||0,ba,1-exp(-dt*40));const cg=o.chg>.1&&!o.atk;if(cg){kk=18;A=[-.45,1.25,.5,.3];L=[.38,-.38];R=[-.15,0];y=-.05;tw=-1.5*ss(.1,.4,o.chg)}o.tw=o.atk||cg?tw:(o.tw=o.tw||0,abs(o.tw)>PI?0:o.tw*exp(-dt*12));if(o.atk)hd=[0,-clamp(tw,-1,1)*.35];
 if(dress){A=[.12,.12,.16,.16];L=[0,0];R=[0,0];hd=[0,.08*sin(w*.9)];y=.012*sin(w*2.2);if(dress.tab===3){A=[.12,1.15,.16,.5]}if(dress.tab===2){A=[PI-.05,PI-.05,.85,.85];L=[-.2+.1*sin(w*3),-.2-.1*sin(w*3)];g=1;y=.35+.08*sin(w*1.6)}}
 if(cine){y=cine.hop;if(cine.on){const m=cine.m,b=.03*sin(w*3);A=m.A.map((v,i)=>i>1?v+b:v);L=m.L;R=m.R;hd=m.h}}
 const k=1-exp(-dt*kk),F=(a,b)=>a.forEach((x,i)=>a[i]=mix(x,b[i],k));F(pose.r,R);F(pose.h,hd);F(pose.a,A);F(pose.l,L);pose.g+=(g-pose.g)*(1-exp(-dt*(g?11:20)));pose.y=mix(pose.y,y,k);o.sq=(o.sq||0)*exp(-dt*7);
 let tilt=S(1,1,1),off=[0,0,0];
 if(st==='climb'){const n=o.n,hx=hypot(n[0],n[2])||1,an=atan2(n[1],hx);tilt=RX(-an*.9);off=[n[0]*.36,n[1]*.36-.25,n[2]*.36]}
 else if(st==='slide'){const q=grad(o.p[0],o.p[2]),f=-(q[0]*sin(o.yaw)+q[1]*cos(o.yaw)),r=q[0]*cos(o.yaw)-q[1]*sin(o.yaw);o.tx=mix(o.tx||0,Math.atan(f),min(1,dt*12));o.tz=mix(o.tz||0,Math.atan(r),min(1,dt*12));tilt=mul(RZ(o.tz),RX(o.tx))}else if(st==='ride'&&rd){tilt=RX((rd.pt||0)*.8)}else{o.tx=o.tz=0}
 const q=o.sq,B0=chain(T(o.p[0]+off[0],o.p[1]+pose.y+off[1],o.p[2]+off[2]),RY(o.yaw+(o.tw||0)),tilt,T(0,.5,0),RZ(pose.r[1]),RX(pose.r[0]),T(0,-.5,0),S(1+q*.5,1-q,1+q*.5));
 const J=(x,y,z,m)=>chain(B0,T(x,y,z),m,T(-x,-y,-z)),z=max(.001,pose.g),arm=(s,a,w)=>J(.25*s,.76,0,chain(RZ(s*w*cos(a)),RY(-s*w*sin(a)),RX(a)));
 const b=[B0,J(0,.8,0,mul(RY(pose.h[1]),RX(pose.h[0]))),arm(-1,pose.a[0],pose.a[2]),arm(1,pose.a[1],pose.a[3]),J(-.17,.3,0,RX(pose.l[0])),J(.17,.3,0,RX(pose.l[1])),J(0,1.1,0,S(z,z*(.94+.06*sin(time*13)),z)),B0];b[7]=chain(b[3],T(.418,.395,-.022),RX(mix(.45,-PI/2+.12,o.ba)));
 if(st==='slide'&&run&&!paused){const I=mul(RY(-o.yaw),T(-o.p[0],-o.p[1],-o.p[2]));G.rel=b.map(m=>mul(I,m))}const o2=new Float32Array(128);b.forEach((m,i)=>o2.set(m,i*16));G.hb=o2;G.tips=[[-1.55,2.5,.6],[1.55,2.5,.6]].map(t=>{const m=b[6];return[0,1,2].map(i=>m[i]*t[0]+m[4+i]*t[1]+m[8+i]*t[2]+m[12+i])})}
const vis=(x,y,z,r)=>{for(const p of planes)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true};
function use_(P,sh){gl.useProgram(P.p);const u=P.u,f3=(n,v)=>u[n]&&gl.uniform3f(u[n],...v);u.uVP&&gl.uniformMatrix4fv(u.uVP,false,VP);u.uSVP&&gl.uniformMatrix4fv(u.uSVP,false,SVP);f3('uCam',cam.p);f3('uSun',D.sun);f3('uSunC',D.sunc);f3('uAmb',D.amb);f3('uTop',D.top);f3('uHor',D.hor);f3('uHero',hero.p);u.uT&&gl.uniform1f(u.uT,time);u.uNight&&gl.uniform1f(u.uNight,D.night);u.uRoom&&gl.uniform1f(u.uRoom,room?1:0);u.uWet&&gl.uniform1f(u.uWet,room&&room.c.boss?.9:W_.wet);u.uRb&&gl.uniform1f(u.uRb,room&&room.dr?room.dr.win?1:0:W_.rb);
 ['uNoise','uHT','uNT','uMT','uShad','uTex','uFace'].forEach((n,i)=>u[n]&&gl.uniform1i(u[n],i));return u}
const bindT=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};
function chunks(test,far){for(const l of G.lod)l.c=0;const c=cam.p;for(let j=0;j<CN_;j++)for(let i=0;i<CN_;i++){const x=i*64-HALF,z=j*64-HALF,q=G.cb[j*CN_+i];if(q[1]<-9)continue;const d=hypot(max(x-c[0],0,c[0]-x-64),max(z-c[2],0,c[2]-z-64));if(d>far||!test(x+32,(q[0]+q[1])/2,z+32,hypot(46,(q[1]-q[0])/2)))continue;const L=G.lod[d<130?0:d<330?1:2];L.d.set([x,z,d<130?2:d<330?4:9,0],L.c++*4)}
 for(const l of G.lod){gl.bindBuffer(gl.ARRAY_BUFFER,l.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,l.d,0,l.c*4)}}
const drawCh=()=>{for(const l of G.lod)if(l.c){gl.bindVertexArray(l.vao);gl.drawElementsInstanced(gl.TRIANGLES,l.n,gl.UNSIGNED_INT,0,l.c)}};
const fill=l=>{gl.bindBuffer(gl.ARRAY_BUFFER,l.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,l.d,0,l.c*6)},drawI=l=>{if(l.c){gl.bindVertexArray(l.vao);gl.drawElementsInstanced(gl.TRIANGLES,l.n,gl.UNSIGNED_INT,0,l.c)}};
const put=(l,t)=>{const k=l.c++*6,d=l.d;d[k]=t[1];d[k+1]=t[2];d[k+2]=t[3];d[k+3]=t[4];d[k+4]=t[5];d[k+5]=t[6]};
function flora(u,sh){for(const t of G.tree){gl.uniform1f(u.uLeaf,0);u.uC0&&gl.uniform3fv(u.uC0,t.tr);drawI(t.trunk);gl.uniform1f(u.uLeaf,1);u.uC0&&gl.uniform3fv(u.uC0,t.c0);u.uC1&&gl.uniform3fv(u.uC1,t.c1);drawI(t.leaf);sh||drawI(t.far)}gl.uniform1f(u.uLeaf,sh?0:-1);u.uC0&&gl.uniform3f(u.uC0,.62,.58,.56);drawI(G.rock)}
function gather(test,nearD,farD){for(const t of G.tree)t.trunk.c=t.leaf.c=t.far.c=0;G.rock.c=0;const c=cam.p;for(const t of trees){const d=hypot(t[1]-c[0],t[3]-c[2])/max(1,t[4]*.5);if(d>farD||!test(t[1],t[2]+4*t[4],t[3],5*t[4]))continue;const g=G.tree[t[0]];if(d<nearD)put(g.leaf,t);else put(g.far,t);if(d<nearD*2.2)put(g.trunk,t)}for(const r of rocks){if(hypot(r[1]-c[0],r[3]-c[2])<min(farD,60+r[4]*130)&&test(r[1],r[2],r[3],r[4]*1.6))put(G.rock,r)}
 for(const t of G.tree){fill(t.trunk);fill(t.leaf);fill(t.far)}fill(G.rock)}
const bones=new Float32Array(128);
function foesDraw(u,sh,pass){if(room)return;const c=cam.p;for(const e of foes.concat(folk)){if(e.gone||hypot(e.x-c[0],e.z-c[2])>(sh?60:pass?60:190)||!sh&&!vis(e.x,e.y+1,e.z,3*e.s))continue;if(!sh&&!pass){bindT(6,e.f?G.fHappy:e.k==='obake'?G.fObake:e.k==='boss'?G.fBoss:G.fOni);gl.uniform1f(u.uFlash,e.fl>0?.75:e.st==='wind'&&sin(e.t*28)>.2?.28:0)}if(!sh&&!pass&&e.sk==='kage')bindT(6,G.face);for(const g of e.sk==='kage'?[G.foe.kage,G.sword[5]]:[G.foe[e.sk||(e.k==='fkid'?'fred':e.k)]]){gl.uniformMatrix4fv(u.uB,false,g===G.sword[5]?[0,1,2,3,4,5,6,7].flatMap(()=>[...e.M.subarray(112,128)]):e.M);gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0)}}if(!sh&&!pass)gl.uniform1f(u.uFlash,0)}
function heroDraw(u,line){const o=hero;gl.uniformMatrix4fv(u.uB,false,G.hb);gl.bindVertexArray(G.hero.vao);gl.drawElements(gl.TRIANGLES,G.hero.n,gl.UNSIGNED_INT,0);const rd_=fi&&fi.st!=='got';if(o.draw>0&&!fi&&!ck||rd_){const g=rd_?G.rod:G.sword[swordLv()];bones.set(G.hb.subarray(112,128),0);gl.uniformMatrix4fv(u.uB,false,bones);gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0)}}
function props(u,far){const one=(m,M,M1)=>{bones.set(M,0);bones.set(M1||M,16);gl.uniformMatrix4fv(u.uB,false,bones);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};if(room){roomDraw(one,far<200);return}const c=cam.p,ok=(x,y,z,r,f)=>hypot(x-c[0],z-c[2])<min(f,far)&&(far<200||vis(x,y,z,r));
 for(const[x,z]of YAGURA){const h=H(x,z);ok(x,h+9,z,13,900)&&one(G.yagura,T(x,h,z))}for(const[x,z]of ONSEN){const h=H(x,z);ok(x,h,z,7,350)&&one(G.onsen,T(x,h,z))}
 for(const[x,z,a]of[[0,234,0],[-34,-212,0]]){const h=H(x,z);hypot(x-c[0],h+3-c[1],z-c[2])>5&&ok(x,h+2,z,6,600)&&one(G.torii,chain(T(x,h,z),RY(a)))}
 CAMP.forEach(([x,z],i)=>{const h=H(x,z),q=camps[i];ok(x,h+2,z,14,520)&&one(G.camp,T(x,h,z));if(ok(q.p[0],q.p[1],q.p[2],2,240)){const M=chain(T(...q.p),RY(q.yaw),S(1.25,1.25,1.25));one(G.chest,M,chain(M,T(0,.655,.42),RX(q.open*1.9),T(0,-.655,-.42)))}});u.uSee&&gl.uniform1f(u.uSee,1);HOKO.forEach(([x,z])=>{const h=H(x,z);ok(x,h+2,z,5,520)&&one(G.hoko,T(x,h,z))});u.uSee&&gl.uniform1f(u.uSee,0);if(ready()&&ok(-34,166,-212,4,500))one(G.portal,T(-34,H(-34,-212),-212));funDraw(one,ok,far);if(far>200&&!rd)skyDragon(one);for(const f of foods)ok(f.x,f.y,f.z,1,120)&&one(G.food,chain(T(f.x,f.y+.12+.08*sin(time*3+f.x),f.z),RY(time*1.6)));
 for(const k of KAZA)if(ok(...[k.p[0],k.p[1]+2,k.p[2]],3,420)){const s=1+clamp((hypot(k.p[0]-c[0],k.p[2]-c[2])-30)/70,0,2.2)*(k.got?0:1),M=chain(T(...k.p),RY(atan2(c[0]-k.p[0],c[2]-k.p[2])+PI),S(s,s,s));one(G.kaza,M,chain(M,T(0,2.3,0),RZ(k.a),T(0,-2.3,0)))}}
function render(dt){fit();
 const w=SW,h=SH,dpr=min(devicePixelRatio||1,2)*scale,W2=max(1,w*dpr|0),H2=max(1,h*dpr|0);if(cv.width!==W2||cv.height!==H2){cv.width=W2;cv.height=H2}vw=w;vh=h;aspect=w/h;
 const fov=(play?aspect<1?1.12:.9:aspect<1?1.3:1.12)+min(.16,hypot(...hero.v)*.006);V2=look(cam.p,cam.t);VP=mul(persp(fov,aspect,.25,2400),V2);const m=VP;
 planes=[[1,0],[-1,0],[1,1],[-1,1],[1,2]].map(([s,i])=>{const p=[m[3]+s*m[i],m[7]+s*m[4+i],m[11]+s*m[8+i],m[15]+s*m[12+i]],l=hypot(p[0],p[1],p[2]);return p.map(x=>x/l)});
 fwd=norm([cam.t[0]-cam.p[0],0,cam.t[2]-cam.p[2]]);
 /* 影 */const R=46,sc=[hero.p[0]+fwd[0]*22,hero.p[1],hero.p[2]+fwd[2]*22],SV=look(D.sun,[0,0,0]),tx=R*2/1536;{const a=[0,1].map(i=>SV[i]*sc[0]+SV[4+i]*sc[1]+SV[8+i]*sc[2]);SV[12]=-Math.round(a[0]/tx)*tx;SV[13]=-Math.round(a[1]/tx)*tx;SV[14]=-(SV[2]*sc[0]+SV[6]*sc[1]+SV[10]*sc[2])}SVP=mul(ortho(R,-150,150),SV);
 gl.bindVertexArray(null);bindT(0,G.noise);bindT(1,G.h);bindT(2,G.n);bindT(3,G.m);bindT(4,null);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,G.fb);gl.viewport(0,0,1536,1536);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2.2,3);
 const ns=(x,y,z,r)=>hypot(x-sc[0],z-sc[2])<R*1.5+r;
 bindT(5,G.leaf);if(!room){use_(P.terrS);chunks(ns,140);drawCh();gather(ns,90,90);flora(use_(P.instS),1)}let u=use_(P.meshS);props(u,90);foesDraw(u,1);if(!hero.hide)heroDraw(u);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W2,H2);gl.clearColor(...D.hor,1);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);bindT(4,G.shad);
 /* 侍 */u=use_(P.mesh);bindT(5,G.cloths[cloth]);gl.uniform1f(u.uGhost,0);{const q=KIM[dr.m];gl.uniform1f(u.uPat,q.p);gl.uniform4f(u.uPc,...hex(q.l),q.a)}bindT(6,time%3.7<.13||time%9.1<.12?G.blink:G.face);gl.uniform1f(u.uFlash,hero.fl>0?.6:0);if(!hero.hide)heroDraw(u);gl.uniform1f(u.uFlash,0);props(u,900);foesDraw(u);ghostDraw(u);
 u=use_(P.line);gl.uniform1f(u.uOut,.0013);gl.enable(gl.CULL_FACE);gl.cullFace(G.cullF);if(!hero.hide)heroDraw(u,1);foesDraw(u,0,1);gl.disable(gl.CULL_FACE);
 if(room){if(room.c.boss){u=use_(P.sky);gl.uniformMatrix4fv(u.uInv,false,inv(VP));gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(G.quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}else{bindT(5,G.leaf);gather(vis,75,1000);flora(use_(P.inst));
 u=use_(P.grass);{const g=(m,T0,h,f,mn,c)=>{gl.uniform4f(u.uG,T0,h,f,mn);gl.uniform3f(u.uGC,c[0],c[1],0);gl.bindVertexArray(m.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,m.c,m.n)},ce=k=>[cam.p[0]+fwd[0]*k,cam.p[2]+fwd[2]*k];const gk=dress||ck&&!ck.v?.34:1;g(G.g1,32,.62*gk,0,0,ce(12));g(G.g2,96,.72*gk,0,18,ce(36));g(G.fl,60,.5*gk,1,dress||ck&&!ck.v?8:4,ce(24))}
 use_(P.terr);chunks(vis,2000);drawCh();
 u=use_(P.sky);gl.uniformMatrix4fv(u.uInv,false,inv(VP));gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(G.quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);use_(P.water);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 gl.depthMask(false);fx(dt);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
function inv(m){const r=new Float32Array(16),a=[...m],b=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(let c=0;c<4;c++){let p=c;for(let r=c;r<4;r++)if(abs(a[c*4+r])>abs(a[c*4+p]))p=r;/* 列主体のまま行操作 */for(let k=0;k<4;k++){let t=a[k*4+c];a[k*4+c]=a[k*4+p];a[k*4+p]=t;t=b[k*4+c];b[k*4+c]=b[k*4+p];b[k*4+p]=t}const d=a[c*4+c];for(let k=0;k<4;k++){a[k*4+c]/=d;b[k*4+c]/=d}for(let q=0;q<4;q++)if(q!==c){const f=a[c*4+q];for(let k=0;k<4;k++){a[k*4+q]-=f*a[k*4+c];b[k*4+q]-=f*b[k*4+c]}}}r.set(b);return r}
function fx(dt){const d=G.pd;let n=0;const add=(x,y,z,s,c,a)=>{if(n<900){d.set([x,y,z,s,c[0],c[1],c[2],a],n++*8)}},L=[0,1,2].map(i=>min(1,D.amb[i]+D.sunc[i]*.85)),c=cam.p;
 if(room)roomFx(add);
 for(const[x,z]of ONSEN){if(room)break;const ds=hypot(x-c[0],z-c[2]);if(ds>420)continue;const h=H(x,z);for(let i=0;i<34;i++){const t=(i/34+time*.045+i*.13)%1,a=i*2.4+t*3,r=1+t*3.4;add(x+cos(a)*r+t*t*5,h+t*62,z+sin(a)*r+t*t*3,3+t*7,L,.34*min(1,t*9)*(1-t))}}
 const bq=room?0:bioAt(c[0],c[2]),sak=!room&&(c[0]>120&&c[2]<80&&!bq||hypot(c[0],c[2]-255)<60||bq===1||bq===2||bq===7);for(let i=0;i<60;i++){const f=(a,b)=>((a%b)+b)%b,x=c[0]+f(i*7.31+time*1.5-c[0],30)-15,y=c[1]+f(i*3.77-time*(sak?.6:-.15)-c[1],14)-7,z=c[2]+f(i*11.13+time*1.1-c[2],30)-15;add(x+sin(time+i)*.5,y,z,bq===1?.10:sak?.11:.055,bq===1?[1,1,1]:bq===5?[1,.5,.15]:bq===6?[.7,.95,.45]:bq===8?[.5,.95,1]:bq===2?[.95,.42,.2]:sak?[1,.78,.86]:D.night>.5?[.8,1,.5]:[1,1,.88],D.night>.5?.5+.5*sin(time*2+i):sak?.9:.55)}
 CAMP.forEach(([x,z])=>{if(room||hypot(x-c[0],z-c[2])>200)return;const h=H(x,z);for(let i=0;i<16;i++){const t=(i/16+time*.8+i*.31)%1,a=i*2.4;add(x+cos(a)*.3*(1-t),h+.4+t*1.5,z+sin(a)*.3*(1-t),.75*(1-t)+.12,[1,mix(.85,.32,t),.18],.7*(1-t))}});
 if(!room){foodPt(add,c);nuFx(add,c)}
 for(const b of shots){for(let i=0;i<5;i++)add(b.x-b.vx*i*.022,b.y,b.z-b.vz*i*.022,.72-i*.11,b.back?[.6,.9,1]:i?[1,.45,.15]:[1,.9,.5],.9-i*.15)}
 for(const e of foes)if(!room&&!e.gone&&e.k==='obake'&&hypot(e.x-c[0],e.z-c[2])<120)add(e.x,e.y+1,e.z,2.6+(e.st==='wind'?e.t*2:0),[1,.72,.35],.20);
 for(let i=parts.length;i--;){const p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;add(p.x,p.y,p.z,p.s,p.c.map((q,j)=>q*L[j]),p.a*min(1,p.l/p.L*2))}
 weatherPt(add,c);let u=use_(P.pt);gl.uniform1f(u.uPx,cv.height/1.1);gl.bindBuffer(gl.ARRAY_BUFFER,G.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,d,0,n*8);gl.bindVertexArray(G.pt);gl.drawArrays(gl.POINTS,0,n);
 /* 光の柱・風のすじ */const r=G.rd;let k=0;const V=(p,a,c)=>{if(k<5000)r.set([p[0],p[1],p[2],1,...c,a],k++*8)},Q=(a,b,e,f,a0,a1,c)=>{V(a,a0,c);V(b,a0,c);V(e,a1,c);V(b,a0,c);V(f,a1,c);V(e,a1,c)};
 const rt=norm(cross(fwd,[0,1,0]));for(const z of KAZA)if(!z.got&&!room){const ds=hypot(z.p[0]-c[0],z.p[2]-c[2]),a=.42*ss(14,60,ds);if(a<.02)continue;const wd=.35+ds*.0042,y=z.p[1]+1,x0=z.p[0],z0=z.p[2],cc=[1,.93,.62],e=q=>[x0+rt[0]*q,y,z0+rt[2]*q],t=q=>[x0+rt[0]*q,y+70,z0+rt[2]*q];for(const s of[-1,1]){V(e(0),a,cc);V(e(wd*s),0,cc);V(t(0),0,cc)}}
 G.trail=G.trail||[];if(hero.st==='glide'&&!paused)G.trail.push(G.tips);while(G.trail.length>(hero.st==='glide'?26:0))G.trail.shift();for(let i=1;i<G.trail.length;i++)for(const s of[0,1]){const A=G.trail[i-1][s],B=G.trail[i][s],a=i/G.trail.length*.5,o=(p,q)=>[p[0],p[1]+q,p[2]];Q(o(A,0),o(A,.05),o(B,0),o(B,.05),a*.9,a,[1,1,1])}
 /* とりでの赤い光 */camps.forEach(q=>{if(q.open||room)return;const ds=hypot(q.p[0]-c[0],q.p[2]-c[2]),a=.5*ss(26,80,ds);if(a<.02)return;const wd=.6+ds*.0042,y=q.p[1]+1,cc=q.clear?[1,.85,.4]:[1,.42,.34],e=(w,h)=>[q.p[0]+rt[0]*w,y+h,q.p[2]+rt[2]*w];for(const s of[-1,1]){V(e(0,0),a,cc);V(e(wd*s,0),0,cc);V(e(0,48),0,cc)}});
 weatherFx(V,Q,rt,c);funFx(V,Q,rt,c);
 /* ほこらの青い光・目印 */if(!room){const col=(x,z,h,cc,k)=>{const ds=hypot(x-c[0],z-c[2]),a=k*ss(20,70,ds);if(a<.02)return;const wd=.55+ds*.0042,y=H(x,z)+2,e=(w,q)=>[x+rt[0]*w,y+q,z+rt[2]*w];for(const s of[-1,1]){V(e(0,0),a,cc);V(e(wd*s,0),0,cc);V(e(0,h),0,cc)}};HOKO.forEach(([x,z],i)=>has(i)||col(x,z,52,[.35,.85,1],.55));if(pin)col(pin[0],pin[1],90,[1,.5,.95],.7)}
 fightFx(V,Q,rt,c);roomRib(V,Q);
 u=use_(P.rib);gl.bindBuffer(gl.ARRAY_BUFFER,G.rb);gl.bufferSubData(gl.ARRAY_BUFFER,0,r,0,k*8);gl.bindVertexArray(G.rib);gl.drawArrays(gl.TRIANGLES,0,k)}

/* ───────── カメラ ───────── */
function camera(dt){const o=hero,p=o.p;if(dress){dressCam(dt);return}if(ck&&!ck.v){cookCam(dt);return}if(stry){const q=stry.L[stry.i],u=min(1,stry.t/q.d),e=u*u*(3-2*u)*.5+u*.5;cam.p=q.p(e);cam.t=q.a(e);cam.sm=null;return}if(!play){/* タイトル: 夕焼けの山を見上げる */cam.yaw=.15+sin(time*.16)*.035;const D0=8,w=aspect>1?-.35:-.25,c=[p[0]+sin(cam.yaw)*D0,p[1]+3.75,p[2]+cos(cam.yaw)*D0];c[1]=max(c[1],H(c[0],c[2])+.8);cam.p=c;cam.t=[p[0],p[1]+3.4-w,p[2]];cam.sm=null;return}
 cam.free-=dt;const s=hypot(o.v[0],o.v[2]);if(cam.free<0&&!cine){let k=0;const foe=o.st==='ground'&&fightT>0&&foeNear(13)||room&&room.dr&&!room.dr.win&&o.st!=='glide'&&hypot(o.p[0]-room.dr.x,o.p[2]-room.dr.z)>3.2&&room.dr;if(foe){const y0=atan2(o.p[0]-foe.x,o.p[2]-foe.z),y=y0+(angd(y0,cam.yaw)<0?-1:1)*(foe.tr?.10:foe.k==='boss'?.45:foe.k==='obake'?.35:.8);cam.yaw+=angd(cam.yaw,y)*min(1,dt*(foe.tr?4.2:1.9));cam.pitch+=((foe.tr?.17:foe.k==='boss'?.30:.55)-cam.pitch)*min(1,dt*2.4);k=0}else if(o.st==='climb')k=1.6;else if(run)k=4.2;else if(o.st==='ride')k=3;else if(o.st==='slide'&&!o.dodge||o.st==='glide')k=1.5;else if(o.st==='ground'&&s>3)k=.55*abs(inp.x);cam.yaw+=angd(cam.yaw,o.yaw)*min(1,dt*k);const tp=foe?cam.pitch:o.st==='ride'?.24:run?.30:room?(o.st==='glide'?.42:.40):o.st==='glide'?.30:o.st==='slide'?.26:o.st==='climb'?-.05:.17;cam.pitch+=(tp-cam.pitch)*min(1,dt*(s>1||o.st==='climb'?.9:0))}
 if(!room&&!cine&&!run&&cam.free<0&&o.st!=='ride')for(const[x,z]of HOKO){const a=x-p[0],b=z-p[2],D0=hypot(a,b);if(D0>20||cam.d*cos(cam.pitch)<D0-4.8||abs(cam.p[1]-H(x,z)-2)>5)continue;const e=angd(atan2(a,b),cam.yaw),w=(D0>4.5?Math.asin(4.4/D0):PI/2)-abs(e);if(w>0)cam.yaw+=(e<0?-1:1)*w*min(1,dt*12)}
 const td=fi?fi.st==='got'?5.4:8.2:o.st==='ride'?21:FAR*(o.st==='glide'?12.5:o.st==='slide'?10.2+s*.07:o.st==='climb'?10:fightT>0?(bossOn?12.5:11):room?10.4:9.2);if(!cine)cam.d+=(td-cam.d)*min(1,dt*(fi?4:2));
 cam.sm=cam.sm||[...p];const f=[1-exp(-dt*16),1-exp(-dt*9)];cam.sm[0]=mix(cam.sm[0],p[0],f[0]);cam.sm[1]=mix(cam.sm[1],p[1],f[1]);cam.sm[2]=mix(cam.sm[2],p[2],f[0]);if(hypot(cam.sm[0]-p[0],cam.sm[1]-p[1],cam.sm[2]-p[2])>9)cam.sm=[...p];
 const t=[cam.sm[0],cam.sm[1]+1.75-(cine?cine.e*.12:0),cam.sm[2]],ray=e=>{const a=min(1.35,cam.pitch+e),c=cos(a),D=[sin(cam.yaw)*c,sin(a),cos(cam.yaw)*c];for(let q=1;q<=cam.d;q+=.5)if(camH(t[0]+D[0]*q,t[2]+D[2]*q)+.35>t[1]+D[1]*q)return[max(1.8,q-.4),D];return[cam.d,D]};let ex=0;while(ex<1.2&&ray(ex)[0]<min(5,cam.d))ex+=.1;cam.ex=mix(cam.ex||0,ex,min(1,dt*(ex>(cam.ex||0)?8:1.5)));let[d,dir]=ray(cam.ex);
 cam.dd=cam.dd===undefined?d:d<cam.dd?mix(cam.dd,d,min(1,dt*14)):mix(cam.dd,d,min(1,dt*3));d=cam.dd;const c=t.map((x,i)=>x+dir[i]*d);c[1]=max(c[1],camH(c[0],c[2])+.45,.35);cam.shake*=exp(-dt*7);c[1]+=sin(time*50)*cam.shake*.4;cam.p=c;cam.t=[t[0],t[1]+.1,t[2]]}
function hud(dt){fightHud(dt);funHud();const pr=(x,y,z)=>{const m=VP,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5*vw+vw/2,vh/2-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5*vh]},p=hero.p;
 const f=hero.sta/hero.smax,show=play&&(f<.995);$('ring').style.opacity=show?1:0;if(show){const a=pr(p[0]+cos(cam.yaw)*.95,p[1]+1.5,p[2]-sin(cam.yaw)*.95);const k=1+(hero.smax-100)/300;$('ring').style.transform=`translate(${clamp(a[0]+16,30,vw-30)}px,${a[1]}px) scale(${k})`;$('ra').setAttribute('stroke-dasharray',`${f*100} 100`);$('ra').setAttribute('stroke',hero.tired||f<.2?'#ff5a4a':f<.45?'#ffcf3d':'#8be04e');$('ra').style.visibility=f>.01?'visible':'hidden'}
 if(sayT>0){sayT-=dt;const a=pr(p[0],p[1]+(hero.st==='glide'?3.3:2.35),p[2]),hw=$('say').offsetWidth/2+8;$('say').style.left=clamp(a[0],hw,vw-hw)+'px';$('say').style.top=max(130,a[1])+'px';if(sayT<=0)$('say').style.opacity=0}
 if(tipT>0&&(tipT-=dt)<=0)$('tip').style.opacity=0;if(bigT>0&&(bigT-=dt)<=0)$('big').style.opacity=0}
/* ───────── 操作 ───────── */
const keys={},PADR=56;let sp=null,cp=null,base=[84,0];
function padHome(){fit();base=[92,SH-120];const e=$('pad');e.style.left=base[0]+'px';e.style.top=base[1]+'px';e.style.opacity=.55;e.firstElementChild.style.transform=''}
cv.addEventListener('pointerdown',e=>{if(!play||paused)return;if(e.isPrimary){sp=cp=null;inp.hold=0}audio();skipCine();try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(e.pointerType!=='mouse'&&e.clientX<SW*.5&&!sp){sp={id:e.pointerId,x:e.clientX,y:e.clientY};$('pad').style.left=sp.x+'px';$('pad').style.top=sp.y+'px';$('pad').style.opacity=1}else if(!cp)cp={id:e.pointerId,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(sp&&e.pointerId===sp.id){let dx=e.clientX-sp.x,dy=e.clientY-sp.y,l=hypot(dx,dy);if(l>PADR*1.35){const k=l-PADR*1.35;sp.x+=dx/l*k;sp.y+=dy/l*k;$('pad').style.left=sp.x+'px';$('pad').style.top=sp.y+'px'}const q=min(1,l/PADR);sp.vx=l>5?dx/l*q:0;sp.vy=l>5?-dy/l*q:0;$('pad').firstElementChild.style.transform=`translate(${(l?dx/l:0)*q*36}px,${(l?dy/l:0)*q*36}px)`}
 else if(cp&&e.pointerId===cp.id){cam.yaw-=(e.clientX-cp.x)*.0062;cam.pitch=clamp(cam.pitch+(e.clientY-cp.y)*.0048,-.75,1.25);cp.x=e.clientX;cp.y=e.clientY;cam.free=2.6}});
const upP=e=>{if(sp&&e.pointerId===sp.id){sp=null;padHome()}if(cp&&e.pointerId===cp.id)cp=null};for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,upP);
const btn=(id,k)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(!paused&&play)inp[k]=1;b.classList.add('on')});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>b.classList.remove('on'));b.addEventListener('contextmenu',e=>e.preventDefault())};btn('bj','jump');btn('bs','slide');btn('ba','atk');$('ba').addEventListener('pointerdown',()=>{if(!paused&&play)inp.hold=1});for(const n of['pointerup','pointercancel','lostpointercapture'])$('ba').addEventListener(n,()=>inp.hold=0);
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=1;if(!play||paused)return;if(e.code==='Space'||e.code==='KeyE')skipCine();if(e.code==='Space'){inp.jump=1;e.preventDefault()}if(e.code==='ShiftLeft'||e.code==='KeyE')inp.slide=1;if(e.code==='KeyF'||e.code==='KeyJ')inp.atk=inp.hold=1;if(e.code==='Escape')menu(true)});addEventListener('keyup',e=>{keys[e.code]=0;if(e.code==='KeyF'||e.code==='KeyJ')inp.hold=0});addEventListener('blur',()=>{inp.hold=0;for(const k in keys)keys[k]=0;sp=cp=null;padHome()});
function read(){let x=(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),y=(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0);if(sp){x=sp.vx||0;y=sp.vy||0}inp.x=x;inp.y=y;inp.m=min(1,hypot(x,y))}
function menu(b){$('outb').style.display=room?'':'none';$('stb').style.display=room?'none':'';clothBtn();paused=b;inp.hold=0;$('tdo').style.display=$('hnt').style.display=$('bag').style.display=room||run||kt||fi?'none':'';$('menu').style.display=b?'flex':'none';last=0;if(AC){b?AC.suspend():AC.resume()}}
$('pause').onclick=()=>menu(true);$('res').onclick=()=>menu(false);$('snd').onclick=()=>{mute=!mute;$('snd').textContent='音：'+(mute?'なし':'あり');if(out)out.gain.value=mute?0:.8;store('mute',mute?1:0)};
const home=()=>{endFish();closeCook(1);hero.chg=0;hero.jst=0;hero.gold=0;for(const k in buff)buff[k]=0;endCine();stopRun();stopKt();rd=null;pend=null;room=null;trans=null;$('mapb').style.display='';Object.assign(hero,{atk:null,plunge:0,dead:0,inv:1,dodge:0,draw:0,hide:0});$('dark').style.opacity=0;hero.p=[0,H(0,212),212];hero.v=[0,0,0];hero.yaw=0;hero.col=null;hero.sta=hero.smax;hero.tired=false;hero.leap=0;setSt('ground');cam.yaw=0;cam.pitch=.16;cam.sm=null;cam.free=0};
$('stb').onclick=()=>{if(room)return;menu(false);const P=[...hero.p],y=hero.yaw;story(INTRO,()=>putHero(...P,y))};$('outb').onclick=()=>{menu(false);leaveRoom()};$('mapb').onclick=()=>openMap();$('home').onclick=()=>{home();menu(false)};let arm=0;$('reset').onclick=()=>{if(!arm){arm=1;$('reset').textContent='もう一度おすと、ぜんぶもどす';setTimeout(()=>{arm=0;$('reset').textContent='ぜんぶはじめからやりなおす'},3000);return}arm=0;$('reset').textContent='ぜんぶはじめからやりなおす';KAZA.forEach(k=>k.got=false);store('got','');store('camp','');store('pos','');posA=null;for(const k of['hok','map','hot','win','gate','st'])store(k,'');win=false;gateOn=false;initWorld();for(const k of['nu','bag','kumi','dress','vil','race','ring','gh0','gh1','gh2'])store(k,'');loadFun();camps.forEach(q=>q.open=q.clear=0);hero.hp=hpMax();setFoes();count();home();menu(false)};
/* いた場所: 安全に立っていた地面を 半びょうごとに覚え、3 びょうごとと、裏に回る・閉じるときに残す (中身は [x,y,z,向き,時刻])。
   空中・水の中・崖・たたかい・ほこら・コース・組手・龍の背・物語の間は覚えない = その前に立っていた所へ戻る */
let posA=null,posT=0,posS=0;
function markPos(){if(!play||stry||cine||trans||room||run||kt||rd||fi||hero.dead||hero.st!=='ground'||fightT>0)return;const p=hero.p,[h,c]=floorAt(p[0],p[2],p[1]+.3);if(p[1]<-.3||abs(p[1]-h)>.6||!c&&ny(grad(p[0],p[2]))<.72)return;posA=[...p,hero.yaw,D.h].map(v=>+v.toFixed(3))}
function posStep(dt){if((posT+=dt)<.5)return;posS+=posT;posT=0;markPos();if(posS>=3){posS=0;keepPos()}}
const keepPos=()=>{if(posA&&!stry){const v=JSON.stringify(posA);if(v!==store('pos'))store('pos',v)}};
const savePos=()=>{if(!play)return;markPos();keepPos();rec.flush()};
/* 残した場所へ。無い・おかしいときは何もしない (はじまりの丘のまま) */
function backPos(){const q=js('pos',null);if(!Array.isArray(q)||q.length!==5||!q.every(Number.isFinite)||max(abs(q[0]),abs(q[2]))>754)return;const[x,y,z,yaw,t]=q,h=floorAt(x,z,y+.3)[0];if(h<-.3)return;putHero(x,h,z,yaw);D.h=clamp(t,0,23.99);posA=q}
addEventListener('pagehide',savePos);
/* タイトルの映像。絵 (index.html に入っている) の続きから始まる。島のファイルの後で読み、読めない・自動で流せないときは 絵のまま */
const tv=$('tv');const tvGo=()=>tv.play().catch(()=>addEventListener('pointerdown',()=>{if(!play)tv.play().catch(()=>{})},{once:true}));
if(!matchMedia('(min-aspect-ratio:1/1),(prefers-reduced-motion:reduce)').matches)(isle||Promise.resolve()).then(()=>fetch('./title.mp4')).then(r=>r.ok?r.blob():null).then(b=>{if(!b||play)return;tv.onplaying=()=>tv.classList.add('on');tv.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));tvGo()}).catch(()=>{});
const tvEnd=()=>{const s=tv.src;tv.onplaying=null;tv.pause();tv.removeAttribute('src');tv.load();$('tb').remove();if(s)URL.revokeObjectURL(s)};
$('go').onclick=()=>{audio();if(up)start();else{want=true;$('go').classList.add('wait')}};const start=()=>{play=true;tvEnd();D.h=8.5;{const d=$('dark');d.style.transition='none';d.style.opacity=1;d.offsetWidth;d.style.transition='';}home();if(store('st'))backPos();$('title').classList.add('hide');$('hud').classList.remove('hide');padHome();label();const n=got();const first=!store('st');if(first){store('st','1');story(INTRO,()=>{home();tip('start','光の柱に 風車がある。さがしに行こう',6)})}else if(n<1)setTimeout(()=>tip('start','光の柱に 風車がある。さがしに行こう',6),900)};
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){savePos();sp=cp=null;inp.hold=0;padHome();if(play&&!paused)menu(true);else if(AC)AC.suspend()}else{if(!play&&tv.src)tvGo();if(AC&&$('menu').style.display!=='flex')AC.resume().catch(()=>{})}});addEventListener('resize',padHome);document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();savePos();location.reload()});

/* ───────── まわす ───────── */
let last=0,acc=0,fr=0,ft=0;
function sim(dt){if(!paused){if(trans)stepTrans(dt);if(stry)stepStory(dt);if(play)posStep(dt);if(play&&!dress&&!ck)weatherStep(dt);if(hero.jst&&slowT<=0){hero.jst=0;label()}time+=dt;D.h=play?(D.h+dt*24/600)%24:17.6;if(D.h>21||D.h<4)D.h=(D.h+dt*24/500)%24;read();if(play){let n=Math.ceil(dt/.012);const q=dt/n;if(trans||stry||dress||ck){inp.jump=inp.slide=inp.atk=inp.hold=0;if(ck&&!trans&&!stry)cookStep(dt)}else if(cine){stepCine(dt);inp.jump=inp.slide=inp.atk=0}else{for(const k in buff)buff[k]=max(0,buff[k]-dt);if(fi)fishStep(dt);stopT-=dt;if(stopT<=0){while(n--)step(q);slowT=max(0,slowT-dt);if(room)roomStep(dt);else{foeStep(slowT>0?dt*.16:dt);worldStep(dt)}}}music(dt)}kaza(dt)}day();camera(dt);heroM(paused?0:dt);
 if(AC&&windG){const s=hypot(...hero.v),t=AC.currentTime,g=hero.st==='glide'||hero.st==='air';windG.gain.setTargetAtTime(.035+(g?min(.2,s*.012):0)+clamp(hero.p[1]*.0004,0,.05),t,.3);windF.frequency.setTargetAtTime(340+(g?s*30:0)+90*sin(time*.4),t,.3);rnG.gain.setTargetAtTime(room?0:W_.rain*.11,t,.5);slG.gain.setTargetAtTime(hero.st==='slide'?min(.2,s*.011):0,t,.06);slF.frequency.setTargetAtTime(900+s*70,t,.1);
  if(hero.st==='ground'&&s>1.5){const k=floor(hero.ph*2/PI);if(k!==G.fs){G.fs=k;puff(150+random()*40,70,.05,.05)}}}}
let still=false;/* ui-check 用: 時計と絵を止め、sim・render を自分で呼ぶ */
function loop(t){requestAnimationFrame(loop);if(still||!play){last=0;return}const dt=last?clamp((t-last)/1000,0,.05):.016,rawd=last?t-last:16;last=t;sim(dt);render(dt);hud(dt);
 /* 重い機種では、きめ細かさを自動で下げる */if(!paused&&rawd<200){ft+=rawd;if(++fr>=50){const a=ft/fr;fps=1000/a;fr=ft=0;if(!G.fix){if(a>21&&scale>.55)scale=max(.55,scale*.88);else if(a<17.2&&scale<1&&++slow>6){scale=min(1,scale*1.06);slow=0}}}}}
/* 島を計算で作る。ふだんは通らない: island.js の計算ずみの島が読めなかったときと、それを作るとき */
async function makeIsle(tick){
 for(let j=0;j<W;j++){MA=MESA.filter(q=>abs(j-HALF-q[1])<q[2]*1.6+q[4]+q[6]+22);for(let i=0;i<W;i++)hgt[j*W+i]=raw(i-HALF,j-HALF);if(j%40===0&&await tick())return}
 for(const[x,z,r,f]of SPOT){const c=H(x,z),on=ONSEN.some(o=>o[0]===x&&o[1]===z),R=r+f;for(let j=floor(z-R);j<=z+R;j++)for(let i=floor(x-R);i<=x+R;i++){const d=hypot(i-x,j-z),k=(j+HALF)*W+i+HALF;hgt[k]=mix(hgt[k],c,ss(R,r*.75,d))-(on&&d<4.6?.5*(1-ss(3.4,4.6,d)):0)}}
 carve()}
/* タイトルのボタンは はじめから押せる。島の用意が先に終わっていなければ、終わりしだい始める */
let up=false,want=false;const goText=()=>/1/.test(store('got')||'')||store('pos')?'つづきから':'冒険にでる';
async function boot(){const tick=()=>new Promise(r=>setTimeout(r)),go=$('go');go.textContent=goText();await Promise.race([$('tb').firstChild.decode().catch(()=>{}),new Promise(r=>setTimeout(r,500))]);/* 島の用意で手がふさがる前に、タイトルの絵を出し切る */await new Promise(r=>{requestAnimationFrame(()=>setTimeout(r));setTimeout(r,80)});/* タイトルを先に見せる */initGL();
 /* 計算ずみの島を待つ。遅いときは (はじめての時の通信) 自分でも計算しはじめ、先にできた方を使う。できる島はどちらも同じ */
 let file=null,ls=null;isle.then(b=>{file=b});const take=()=>{const b=file;file=null;return ls=b&&Island.unpack(b,W,hgt,tmask)};
 await Promise.race([isle,new Promise(r=>setTimeout(r,700))]);if(!take())await makeIsle(async()=>{await tick();return take()});
 G.baked=!!ls;if(ls)TRK.forEach((t,i)=>{t.L=ls[i];flags(t)});
 G.cb=[];for(let j=0;j<CN_;j++)for(let i=0;i<CN_;i++){let a=1e9,b=-1e9;for(let q=0;q<=64;q+=2)for(let s=0;s<=64;s+=2){const h=at(i*64+s,j*64+q);a=min(a,h);b=max(b,h)}G.cb.push([a-3,b+1])}
 terrTex();place();initFight();initWorld();loadFun();win=store('win')==='1';gateOn=store('gate')==='1';G.cullF=gl.FRONT;const sv=store('got');if(sv)KAZA.forEach((k,i)=>k.got=sv[i]==='1');if(store('mute')==='1'){mute=true;$('snd').textContent='音：なし'}count();
 $('ico').innerHTML=[0,1,2,3,4,5,6,7].map(i=>`<path d="M0 0L14 0Q12 9 6 7Z" fill="${BL8[i%4]}" transform="rotate(${i*45})"/>`).join('')+'<circle r="3" fill="#f2c12e"/>';
 home();hero.p=[9,H(9,206),206];hero.yaw=.15;cv.classList.add('on');go.textContent=goText();sim(.016);render(0);/* はじめの 1 枚を かくれて描いておく */up=true;requestAnimationFrame(loop);if(want)start()}
$('ver').textContent='版 '+PWA.build;
window.__app=window.__fudoki={rec,menu,home,sizeOf:()=>[SW,SH],get still(){return still},set still(v){still=v},hud,get AC(){return AC},get play(){return play},get up(){return up},get paused(){return paused},get sp(){return sp},get nu(){return nu},NU,NUS,todo,showTodo,nuSpawn,SHR,mines,showAdv,advList,power,SWP,pull,get pin(){return pin},get fi(){return fi},get ck(){return ck},get bag(){return bag},get buff(){return buff},PL,NABE,FISH,DISH,openCook,closeCook,cookUI,doCook,startFish,waterAt,spin,ARENA,KAB,KIM,get kt(){return kt},get kumi(){return kumi},get dr(){return dr},get dress(){return dress},startKt,openDress,closeDress,pickDress,unlocked,TRK,VIL,RINGS,get run(){return run},get rd(){return rd},get folk(){return folk},get VQ(){return VQ},get race(){return race},get ctx(){return ctx},get ringOk(){return ringOk},get fest(){return fest},set win(v){win=v},startRun,stopRun,callDragon,loadFun,buildVil,label,get W(){return W_},get stry(){return stry},get win(){return win},ready,story,INTRO,ENDING,ENDING2,bolt,get room(){return room},get trans(){return trans},get saved(){return{hok,mapO,hot}},enterRoom,leaveRoom,openMap,closeMap,mapPick,warp,get mapS(){return mapS},HOKO,YAGURA,get foes(){return foes},get camps(){return camps},get shots(){return shots},get foods(){return foods},get fight(){return{fightT,slowT,bossOn}},hurt,swordLv,hpMax,hero,cam,inp,D,G,get cine(){return cine},H,grad,get KAZA(){return KAZA},ONSEN,cols,keys,sim,render,setSt,get fps(){return fps},get scale(){return scale},set scale(v){scale=v;G.fix=1}};
if(gl)boot().catch(e=>{$('go').textContent='うまく動きませんでした';$('go').disabled=true;console.error(e)});
}
