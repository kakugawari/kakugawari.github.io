{
const $=i=>document.getElementById(i), W=256, TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), sgn=v=>v<0?-1:1;
let H=270;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

/* ========== 3Dの土台 ========== */
const cv=$('cv'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,stencil:false,powerPreference:'high-performance'});
const{sin,cos,PI,hypot,abs,min,max,floor,sqrt}=Math,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const Tr=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),Sc=(x,y,z)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]);
const RY=a=>{const c=cos(a),s=sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},RZ=a=>{const c=cos(a),s=sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},RX=a=>{const c=cos(a),s=sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])};
const chain=(...m)=>m.reduce(mul),tp=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k);
const persp=(tx,asp,n,f)=>{const o=new Float32Array(16);o[0]=1/tx;o[5]=asp/tx;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o};
const look=(e,c)=>{const z=nrm(sub(e,c)),x=nrm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const hex=h=>typeof h==='string'?[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255):h;

const COMMON=`#version 300 es
precision highp float;precision highp int;
uniform mat4 uVP;uniform vec3 uCam;uniform float uT,uN,uS;
#define DAY step(.5,uS)*step(uS,1.5)
#define SIRO step(1.5,uS)
uniform sampler2D uLT,uTex;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*13.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
vec3 lamp(float x){return texture(uLT,vec2((x+100.)/2460.,.5)).rgb;}
vec3 haze(){vec3 h=mix(vec3(.96,.62,.50),vec3(.28,.28,.56),uN);h=mix(h,vec3(.80,.92,.97),DAY);return mix(h,vec3(.40,.20,.34),SIRO*.7);}
`;
const VS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec4 aB;layout(location=4)in vec2 aU;
`;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS+vs],[gl.FRAGMENT_SHADER,'out vec4 o;\n'+fs]]){const h=gl.createShader(t);gl.shaderSource(h,COMMON+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h)+s.slice(0,200));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}}
let PC,PW,PG,PS,PF,PB,PX,PO;
function programs(){
 /* キャラ：骨で曲げ、2段の影とふちの光 */
 PC=prog(`uniform mat4 uB[23];uniform float uOut,uFlat;out vec3 vP,vN,vC;out vec2 vU;flat out float vM;
 void main(){vec4 p=vec4(aP,1.);int a=int(aB.x),b=int(aB.y);vec3 w=(uB[a]*p).xyz*(1.-aB.z)+(uB[b]*p).xyz*aB.z;vec3 n=mat3(uB[a])*aN*(1.-aB.z)+mat3(uB[b])*aN*aB.z;n=normalize(n);
 w+=n*uOut;if(uFlat>.5){w.x+=w.y*.34;w.z+=w.y*.30;w.y=.35;}vP=w;vN=n;vC=aC;vU=aU;vM=aB.w;gl_Position=uVP*vec4(w,1.);}`,
 `in vec3 vP,vN,vC;in vec2 vU;flat in float vM;uniform float uOut,uFlat,uFlash;uniform vec3 uTint;
 void main(){if(uFlat>.5){o=vec4(.05,.02,.13,.5);return;}int m=int(vM+.5);vec3 L=lamp(vP.x);
 if(uOut>0.){if(m==7)discard;o=vec4(mix(vC*.16,vec3(.10,.04,.17),.6),0.);o.rgb=mix(o.rgb,vec3(1),uFlash*.6);return;}
 vec3 N=normalize(vN),V=normalize(uCam-vP),c=vC;float g=0.;if(!gl_FrontFacing)N=-N;
 if(m==11||m==13){vec2 p=vU*(m==11?vec2(12.,13.):vec2(5.,7.));float aw=clamp(length(fwidth(p))*.9,.03,.5),q0=0.;for(int j=0;j<3;j++){float ry=floor(p.y)+1.-float(j);vec2 q=vec2(fract(p.x+mod(ry,2.)*.5)-.5,(ry-p.y)*.25);float r=length(q);if(r<.5&&q.y<=0.26){q0=smoothstep(.25-aw,.25+aw,abs(fract(r*4.+.02)-.5));break;}}c=mix(c,vec3(.90,.94,.97),q0*.82*smoothstep(.5,.2,aw)+.28*smoothstep(.2,.5,aw));}
 if(m==12||m==14){vec2 p=vU*(m==12?vec2(11.,8.):vec2(5.,4.));p.x+=.5*mod(floor(p.y),2.);vec2 q=fract(p)-.5;float a=atan(q.y,q.x),r=length(q);c=mix(c,vec3(.98,.90,.62),smoothstep(.03,-.03,r-.27-.07*cos(a*5.))*.9);c=mix(c,vec3(.66,.22,.14),smoothstep(.02,-.02,r-.08));}
 vec3 K=normalize(vec3(-.42,.72,.62));float d=dot(N,K);if(m==8)d=dot(normalize(N+vec3(0,.25,.1)),K)+.06;
 float k=m==8?smoothstep(-.10,.34,d):m>=10?smoothstep(.0,.15,d):smoothstep(.08,.17,d),k2=smoothstep(.72,.78,d);
 vec3 sh=c*mix(mix(vec3(.66,.44,.66),vec3(.47,.42,.78),uN),vec3(.62,.64,.84),DAY)+c*L*.16;vec3 li=c*mix(mix(vec3(1.10,1.0,.92),vec3(1.0,.96,1.02),uN),vec3(1.06,1.05,.98),DAY);
 vec3 r=mix(sh,li,k);r+=c*k2*.10;
 if(m==5){float h=dot(N,normalize(K+V));float b=smoothstep(.93,.95,h);r+=mix(c,vec3(.75,.8,1.),.45)*b*.55;}
 if(m==3){float h=pow(max(dot(N,normalize(K+V)),0.),24.);r=mix(r,vec3(1.,.97,.85),smoothstep(.3,.5,h));g=h*.4;}
 float f=1.-max(dot(N,V),0.),e=smoothstep(.58,.70,f)*smoothstep(-.35,.25,N.y*.5-N.z*.5+abs(N.x)*.3);
 r+=e*(L*.95+mix(mix(vec3(.55,.20,.12),vec3(.16,.14,.42),uN),vec3(.22,.26,.24),DAY));g=max(g,e*.22);
 if(m==4){r=c*1.15;g=.9;}if(m==7){r=c*mix(.86,1.,k);g=0.;}
 r=mix(r,vec3(1.,.97,.9),uFlash*.85);o=vec4(r*uTint,g);}`);
 /* 街・小物 */
 PW=prog(`uniform mat4 uM;out vec3 vP,vN,vC;out vec2 vU;flat out float vM;void main(){vec4 w=uM*vec4(aP,1.);int m=int(aB.w+.5);if(m==7){w.z+=sin(uT*.045+w.x*.09)*(1.-aU.y)*3.;}vP=w.xyz;vN=normalize(mat3(uM)*aN);vC=aC;vU=aU;vM=aB.w;gl_Position=uVP*w;}`,
 `in vec3 vP,vN,vC;in vec2 vU;flat in float vM;uniform float uFlash,uDim;
 void shade(){int m=int(vM+.5);vec3 N=normalize(vN),c=vC,V=normalize(uCam-vP);float g=0.;
 if(m==1){o=vec4(c*mix(.96,1.04,uN),mix(.22,.50,uN));}
 else if(m==10){vec3 t=mix(mix(vec3(1.06,.84,.80),vec3(.46,.48,.80),uN),vec3(1.,1.02,1.04),DAY);o=vec4(mix(c*t,haze(),.22+.50*smoothstep(150.,0.,vP.y)),0.);return;}
 else if(m==12){float q=vn(vec2(vP.x*.30,vP.y*.05+vP.z*.05+uT*.06)),n=vn(vec2(vP.x*.75+5.,vP.y*.09+uT*.10));vec3 w=mix(vec3(.50,.78,.92),vec3(1.),smoothstep(.35,.72,q*.6+n*.45));o=vec4(w,.06+.10*q);return;}
 else if(m==2||m==7||m==9){vec4 t=texture(uTex,vU);if(t.a<.35)discard;float fl=m==2?step(.03,h1(vec2(floor(uT*.12),floor(vP.x*.02))))*.35+.65:1.;c=t.rgb;if(m==7){float w=sin(uT*.045+vP.x*.09+vU.y*3.);o=vec4(c*(.82+.14*w),.12);}else if(m==9)o=vec4(c*mix(1.,.80,uN),.04);else o=vec4(c*fl*1.1,.46*fl*max(c.r,max(c.g,c.b)));}
 else{
  if(m==3){ /* 窓のならぶ壁 */
   vec2 q=abs(N.z)>.5?vec2(vP.x,vP.y):vec2(vP.z,vP.y);float far=step(vP.z,-240.);vec2 s=mix(vec2(33.,34.),vec2(15.,19.),far);vec2 i=floor(q/s),f=fract(q/s);float r=h1(i+floor(c.r*50.)*7.),lit=step(mix(.52,.72,far),r+uN*.16);
   float a=step(.16,f.x)*step(f.x,.84)*step(.22,f.y)*step(f.y,.80),b=step(.20,f.x)*step(f.x,.80)*step(.26,f.y)*step(f.y,.76)*mix(step(.025,abs(f.x-.5)),1.,far);
   vec3 warm=mix(vec3(1.,.72,.36),mix(vec3(1.,.86,.62),vec3(.62,.86,1.),step(.86,r)),step(.7,r));vec3 w=mix(mix(vec3(.30,.22,.44),vec3(.13,.11,.28),uN)+.16*smoothstep(.3,.9,f.y-f.x*.4+.2),warm*(.72+.4*f.y),lit);
   c=mix(c,c*.55,a*(1.-far));c*=1.-.10*step(.93,f.y)*(1.-far);if(b>.5){g=lit*.42;float dk=mix(.9,1.,uN);o=vec4(mix(w*dk,haze(),smoothstep(-180.,-900.,vP.z)*.75),g);return;}}
  if(m==8){vec2 q=vec2(vP.x/9.,vP.y/3.9);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);c*=(.91+.15*h1(floor(q)))*mix(.82,1.,step(.06,f.x)*step(.12,f.y));}
  if(m==13){vec2 q=vP.xy/vec2(22.,13.);float ro=floor(q.y);q.x+=h1(vec2(ro,3.))*.9;vec2 i=floor(q),f=fract(q);float a=h1(i);f.x+=(a-.5)*.16;vec2 e=min(f,1.-f)*vec2(22.,13.);float d=min(e.x,e.y)+1.2*vn(vP.xy*.25)-.6;c*=mix(.52,1.,smoothstep(.5,1.9,d))*(.80+.34*a)*(1.+.10*smoothstep(.5,.9,f.y));}
  if(m==5){vec2 q=vP.xy*vec2(.05,1.3);c*=.88+.20*vn(q)+.06*vn(vP.xy*vec2(.9,.08));}
  if(m==6){vec2 q=vec2(vP.x+vP.y,vP.x-vP.y)/9.;vec2 f=abs(fract(q)-.5);c=mix(c,vec3(.95,.93,.88),smoothstep(.40,.43,max(f.x,f.y)));}
  if(m==0)c*=.96+.07*vn(vP.xy*.13+vP.z);
  vec3 K=normalize(vec3(-.42,.72,.62));float k=smoothstep(.0,.14,dot(N,K));
  vec3 L=lamp(vP.x)*mix(.45,1.,uN)*smoothstep(150.,20.,vP.y)*(.55+.45*smoothstep(-130.,-80.,vP.z));
  vec3 r=c*mix(mix(mix(vec3(.66,.46,.56),vec3(.34,.33,.62),uN),mix(vec3(1.10,.90,.76),vec3(.64,.62,.92),uN),k),mix(vec3(.60,.66,.80),vec3(1.06,1.05,.96),k),DAY)+c*L*.62;
  float e=smoothstep(.62,.74,1.-max(dot(N,V),0.));if(vP.z>-70.)r+=e*L*.35;
  if(m==4){r+=pow(max(dot(N,normalize(K+V)),0.),20.)*.5;}
  r=mix(r,haze(),smoothstep(-140.,-1000.,vP.z)*.82);o=vec4(mix(r,vec3(1),uFlash),g);}}
 void main(){shade();if(uDim>.5){float y=dot(o.rgb,vec3(.3,.59,.11));o.rgb=mix(vec3(y),o.rgb,.90)*mix(.80,.88,smoothstep(60.,150.,vP.y));o.a*=.62;}}`);
 /* 土の道 */
 PG=prog(`out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP,1.);}`,
 `in vec3 vP;
 void main(){vec2 p=vP.xz;float n=fb(p*.03),f=vn(p*.9),s=vn(p*vec2(.35,1.6));vec3 c=mix(vec3(.84,.62,.42),vec3(.72,.50,.35),smoothstep(.3,.7,n));c=mix(c,vec3(.92,.74,.53),smoothstep(.62,.8,fb(p*.055+9.))*.6);c*=.95+.07*f+.05*s;
 /* わだち */for(int i=0;i<2;i++){float z=10.+float(i)*26.+3.*sin(p.x*.013+float(i));float d=abs(p.y-z);c=mix(c,c*.86,smoothstep(3.4,1.6,d)*(.5+.5*vn(p*vec2(.05,.3))));}
 /* 小石 */vec2 q=p/vec2(15.,10.),i=floor(q);float r=h1(i);if(r>.72){vec2 o=vec2(h1(i+3.1),h1(i+7.7))*.6+.2;vec2 e=(fract(q)-o)*vec2(15.,10.);float l=length(e*vec2(1.,1.35)),R=.8+1.5*fract(r*9.);float a=smoothstep(R+.35,R-.1,l);c=mix(c,mix(vec3(.60,.53,.50),vec3(.80,.74,.67),step(e.y,-R*.1)),a);c*=1.-.22*smoothstep(R+1.6,R,l)*(1.-a);}
 /* 店の前の石だたみ */if(p.y<-70.){vec2 w=p/vec2(21.,9.5);w.x+=.5*mod(floor(w.y),2.);vec2 e=fract(w);float k=step(.05,e.x)*step(.09,e.y);c=mix(vec3(.46,.38,.37),vec3(.70,.64,.60)*(.90+.18*h1(floor(w))),k);if(p.y>-73.)c=vec3(.80,.74,.68);}
 else c=mix(c,c*.70,smoothstep(-64.,-71.,p.y)*.6);
 /* 草 */float gr=smoothstep(.60,.66,vn(p*.06+31.))*smoothstep(-52.,-66.,p.y)*step(-70.,p.y);c=mix(c,vec3(.42,.56,.26)*(.85+.3*f),gr*.85);

 if(uS>.5&&uS<1.5){ /* 山道 */float e=6.*vn(vec2(p.x*.05,2.))+4.*vn(p*.2);c=mix(vec3(.80,.66,.46),vec3(.68,.55,.38),smoothstep(.3,.75,n));c*=.94+.08*f+.05*s;for(int i=0;i<2;i++){float z=8.+float(i)*28.+4.*sin(p.x*.011+float(i));c=mix(c,c*.88,smoothstep(3.6,1.6,abs(p.y-z))*(.4+.6*vn(p*vec2(.05,.3))));}
  vec2 q=p/vec2(17.,11.),i=floor(q);float r=h1(i+40.);if(r>.66){vec2 o2=vec2(h1(i+3.1),h1(i+7.7))*.6+.2,d=(fract(q)-o2)*vec2(17.,11.);float l=length(d*vec2(1.,1.4)),R=1.+2.1*fract(r*9.),a=smoothstep(R+.35,R-.1,l);c=mix(c,mix(vec3(.56,.56,.54),vec3(.80,.80,.76),step(d.y,-R*.1)),a);c*=1.-.22*smoothstep(R+1.6,R,l)*(1.-a);}
  float g=max(smoothstep(-52.+e,-60.+e,p.y),smoothstep(74.-e,82.-e,p.y));g=max(g,smoothstep(.70,.76,vn(p*.055+12.))*.9);vec3 gr2=mix(vec3(.47,.67,.30),vec3(.60,.78,.36),vn(p*vec2(.25,.6)))*(.90+.18*f);c=mix(c,gr2,g);}
 if(uS>1.5){if(p.x<1246.){ /* 玉じゃりと石だたみ */c=vec3(.60,.57,.62)*(.82+.30*vn(p*1.3))*(.94+.1*n);if(abs(p.y-4.)<30.){vec2 w=p/vec2(40.,20.);w.x+=.5*mod(floor(w.y+.2),2.);w.y+=.2;vec2 e=fract(w);float k=step(.03,e.x)*step(.055,e.y);c=mix(vec3(.36,.33,.38),vec3(.72,.68,.70)*(.88+.18*h1(floor(w)))*(.95+.08*f),k);}if(p.y<-72.)c*=.86;}
  else if(p.y<-62.){ /* ろうか */vec2 w=p/vec2(90.,7.);w.x+=.37*floor(w.y);c=mix(vec3(.30,.17,.11),vec3(.56,.34,.20)*(.86+.22*h1(floor(w))),step(.10,fract(w.y)));c*=.92+.14*vn(p*vec2(.05,.9));}
  else{ /* たたみ */vec2 w=vec2(p.x-1246.,p.y+62.)/vec2(86.,43.);float od=mod(floor(w.y),2.);w.x+=.5*od;vec2 e=fract(w),d=min(e,1.-e)*vec2(86.,43.);c=mix(vec3(.74,.70,.42),vec3(.80,.76,.50),h1(floor(w)))*(.94+.07*sin(p.x*2.2)*step(.2,f));c=mix(c,vec3(.16,.30,.24),step(d.y,2.6));c=mix(c,c*.72,step(d.x,.7));}}
 vec3 t=mix(mix(vec3(1.,.80,.72),vec3(.50,.46,.78),uN),vec3(1.03,1.02,.97),DAY);c=c*t+c*lamp(p.x)*mix(.5,1.35,uN)*(1.1*smoothstep(40.,-95.,p.y)+.20);o=vec4(c,0.);}`);
 /* 空 */
 PS=prog(`out vec2 vU;void main(){vU=aP.xy*.5+.5;gl_Position=vec4(aP.xy,.99999,1.);}`,
 `in vec2 vU;uniform float uPan;void main(){float y=vU.y;vec3 a=mix(vec3(1.,.80,.50),vec3(1.,.56,.42),smoothstep(.40,.68,y));a=mix(a,vec3(.56,.42,.66),smoothstep(.62,1.,y));vec3 b=mix(vec3(.40,.36,.66),vec3(.14,.17,.44),smoothstep(.40,.74,y));b=mix(b,vec3(.06,.08,.26),smoothstep(.68,1.,y));vec3 c=mix(a,b,uN);c=mix(c,mix(vec3(.84,.95,1.),vec3(.30,.62,.94),smoothstep(.42,1.,y)),DAY);c=mix(c,vec3(.74,.20,.24),SIRO*smoothstep(.86,.42,y)*.72);
 vec2 q=vec2(vU.x*2.2+uPan,y*5.5);float n=fb(q+vec2(uT*.0006,0.))-.03*DAY,n2=fb(q+vec2(.12,.22)+vec2(uT*.0006,0.));float cl=smoothstep(.50,.56,n)*smoothstep(.45,.7,y);vec3 cc=mix(mix(vec3(1.,.72,.60),vec3(.72,.34,.52),smoothstep(-.02,.1,n-n2+.02)),mix(vec3(.36,.24,.56),vec3(.16,.12,.36),smoothstep(-.02,.1,n-n2+.02)),uN);cc=mix(cc,mix(vec3(1.),vec3(.78,.88,.97),smoothstep(-.02,.1,n-n2+.02)),DAY);cc=mix(cc,vec3(.34,.10,.22),SIRO*.55);c=mix(c,cc,cl*.85);
 float st=step(.9965,h1(floor(vec2(vU.x*1.0+uPan*.45,y*1.17)*260.)))*uN*(1.-cl)*smoothstep(.5,.8,y);c+=st*vec3(1.,.95,.85);
 vec2 m=(vU-vec2(.74-uPan*.10,.86))*vec2(1.,1.17);float d=length(m);float mo=smoothstep(.062,.060,d);c=mix(c,vec3(1.,.93,.74)-.10*smoothstep(.45,.6,vn(m*60.)),mo*smoothstep(.15,.6,uN)*(1.-cl*.5));c+=vec3(1.,.8,.5)*exp(-d*13.)*.28*uN;o=vec4(c,mo*.4*uN);}`);
 /* 光・文字の板 */
 PB=prog(`out vec4 vC;out vec2 vU;void main(){vC=vec4(aC,aB.x);vU=aU;gl_Position=uVP*vec4(aP,1.);}`,`in vec4 vC;in vec2 vU;void main(){vec4 t=texture(uTex,vU);o=vec4(t.rgb*vC.rgb,t.a*vC.a);}`);
 /* 仕上げ */
 const fv=`out vec2 vU;void main(){vU=aP.xy*.5+.5;gl_Position=vec4(aP.xy,0.,1.);}`;
 PX=prog(fv,`in vec2 vU;uniform vec2 uD;uniform float uTh;void main(){if(uTh>0.){vec3 c=vec3(0);for(int i=0;i<4;i++){vec4 t=texture(uTex,vU+uD*(vec2(i&1,i>>1)*2.-1.));c+=t.rgb*(t.a+smoothstep(.86,1.05,max(t.r,t.g))*.12);}o=vec4(c*.25,1.);return;}vec3 c=texture(uTex,vU).rgb*.227;c+=(texture(uTex,vU+uD*1.385).rgb+texture(uTex,vU-uD*1.385).rgb)*.316;c+=(texture(uTex,vU+uD*3.231).rgb+texture(uTex,vU-uD*3.231).rgb)*.0703;o=vec4(c,1.);}`);
 PO=prog(fv,`in vec2 vU;uniform sampler2D uA,uB2;uniform float uVig,uWh;void main(){vec3 c=texture(uTex,vU).rgb;c+=texture(uA,vU).rgb*.55+texture(uB2,vU).rgb*.62;vec2 q=vU-.5;c*=1.-dot(q,q)*.42;c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),-.12);c=c/(1.+max(vec3(0),c-.86)*.55);c=mix(c,vec3(1.,.97,.9),uWh);o=vec4(c,1.);}`);
}
/* 頂点: 位置3 法線3 色3 骨a 骨b 重み 材質 uv2 */
const STR=15;
class Mesh{constructor(q=1){this.v=[];this.i=[];this.q=q}
 grid(nu,nv,f,col,bone=0,mat=0){nu=max(1,Math.round(nu));nv=max(1,Math.round(nv));const c=hex(col),s=this.v.length/STR,e=2e-3,v=this.v;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,w=j/nv,p=f(u,w),a=f(u+e,w),b=f(u-e,w),d=f(u,w+e),g=f(u,w-e);let n=cross([a[0]-b[0],a[1]-b[1],a[2]-b[2]],[d[0]-g[0],d[1]-g[1],d[2]-g[2]]);const h=[p[3],p[4],p[5]];n=hypot(...n)<1e-9?nrm(h):nrm(n);if(dot(n,h)<0)n=n.map(x=>-x);
   const B=typeof bone==='function'?bone(p):[bone,0,0],uv=p[6]!==undefined?[p[6],p[7]]:[u,w];v.push(p[0],p[1],p[2],...n,...c,...B,mat,...uv)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=s+j*(nu+1)+i,d=a+nu+1;this.tri(a,a+1,d);this.tri(a+1,d+1,d)}return this}
 tri(a,b,c){const v=this.v,P=i=>[v[i*STR],v[i*STR+1],v[i*STR+2]],n=cross(sub(P(b),P(a)),sub(P(c),P(a))),k=a*STR+3,l=b*STR+3,m=c*STR+3;const h=[v[k]+v[l]+v[m],v[k+1]+v[l+1]+v[m+1],v[k+2]+v[l+2]+v[m+2]];dot(n,h)<0?this.i.push(a,c,b):this.i.push(a,b,c)}
 ell(x,y,z,a,b,c,col,bone=0,mat=0,R=null,cut=1){return this.grid(16*this.q,11*this.q,(u,w)=>{const t=u*TAU,p=w*PI*cut;let q=[a*sin(p)*cos(t),b*cos(p),c*sin(p)*sin(t)];if(R)q=tp(R,q);return[x+q[0],y+q[1],z+q[2],q[0],q[1],q[2]]},col,bone,mat)}
 tube(P,rad,col,bone=0,mat=0,sq=1,seg=9,flat=[0,0,1]){const n=P.length-1,g=i=>P[clamp(i,0,n)],at=t=>{t=clamp(t,0,1)*n;const i=min(n-1,floor(t)),f=t-i,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b.map((y,k)=>.5*(2*y+(c[k]-a[k])*f+(2*a[k]-5*y+4*c[k]-d[k])*f*f+(3*y-a[k]-3*c[k]+d[k])*f*f*f))};
  return this.grid(seg*this.q,max(1,n>1?n*3*this.q:1),(u,w)=>{const c=at(w),d=nrm(sub(at(w+.02),at(w-.02))),s=nrm(cross(d,abs(dot(d,flat))>.93?[0,1,0]:flat)),t=cross(d,s),r=typeof rad==='function'?rad(clamp(w,0,1)):rad,a=u*TAU,h=[0,1,2].map(i=>s[i]*cos(a)+t[i]*sin(a)*sq);return[c[0]+h[0]*r,c[1]+h[1]*r,c[2]+h[2]*r,...h]},col,bone,mat)}
 /* 輪切りを積んだ胴: [y,前後,横,前へのずれ] a0..a1の角度だけも作れる(0=正面) */
 loft(R,col,bone=0,mat=0,a0=0,a1=TAU,seg=26,pw=1){const n=R.length-1,g=i=>R[clamp(i,0,n)],at=t=>{t=clamp(t,0,1)*n;const i=min(n-1,floor(t)),f=t-i,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b.map((y,k)=>.5*(2*y+((c[k]||0)-(a[k]||0))*f+(2*(a[k]||0)-5*y+4*(c[k]||0)-(d[k]||0))*f*f+(3*y-(a[k]||0)-3*(c[k]||0)+(d[k]||0))*f*f*f))};
  return this.grid(seg*this.q,n*3*this.q,(u,w)=>{const[y,x,z,ox=0]=at(w),t=lerp(a0,a1,u),c=cos(t),s=sin(t),k=pw===1?1:(abs(c)**(2*pw)+abs(s)**(2*pw))**(-1/(2*pw));return[ox+c*x*k,y,s*z*k,c,0,s]},col,bone,mat)}
 box(x,y,z,a,b,c,col,mat=0,ry=0){const C=hex(col),F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],q=cos(ry),r=sin(ry);for(const n of F){if(n[2]<0&&this.noback)continue;const s=this.v.length/STR,t=abs(n[1])?[1,0,0]:[0,1,0],o=cross(n,t);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,1,2].map(k=>(n[k]+t[k]*i+o[k]*j)*[a,b,c][k]);this.v.push(x+p[0]*q+p[2]*r,y+p[1],z-p[0]*r+p[2]*q,n[0]*q+n[2]*r,n[1],-n[0]*r+n[2]*q,...C,0,0,0,mat,0,0)}this.tri(s,s+1,s+2);this.tri(s,s+2,s+3)}return this}
 quad(c,r,u,uv,mat=2,sub=1,col='#ffffff'){const n=nrm(cross(r,u));return this.grid(sub,sub,(a,b)=>{const x=a*2-1,y=1-b*2;return[c[0]+r[0]*x+u[0]*y,c[1]+r[1]*x+u[1]*y,c[2]+r[2]*x+u[2]*y,...n,lerp(uv[0],uv[2],a),lerp(uv[1],uv[3],b)]},col,0,mat)}
 done(){const a=gl.createVertexArray();gl.bindVertexArray(a);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.v),gl.STATIC_DRAW);attrs();const i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(this.i),gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,n:this.i.length}}}
function attrs(){let o=0;[3,3,3,4,2].forEach((n,l)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,STR*4,o*4);o+=n})}
function texC(c,smooth=true){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}

/* ========== ポーズ ========== */
const P={
 zidle0:{h:[0,33],l:.04,n:[17,40],f:[16,42],N:[-10,0],F:[11,0],w:.42},
 zidle1:{h:[0,32],l:.06,n:[17,39],f:[16,41],N:[-10,0],F:[11,0],w:.36},
 zjab:{h:[6,31],l:.28,n:[36,40],f:[4,42],N:[-12,0],F:[16,0],w:-.45},
 zcross0:{h:[3,28],l:.30,n:[14,28],f:[10,40],N:[-11,0],F:[13,0],w:-1.0},
 zcross:{h:[7,35],l:-.06,n:[28,68],f:[2,40],N:[-12,0],F:[15,0],w:1.35},
 zup0:{h:[-2,34],l:-.18,n:[-14,80],f:[2,74],N:[-11,0],F:[13,0],w:2.6},
 zup1:{h:[9,27],l:.48,n:[36,34],f:[24,36],N:[-15,0],F:[18,0],w:-.55},
 zkick0:{h:[-5,29],l:-.08,n:[-12,42],f:[22,48],N:[-13,0],F:[11,0],w:.10},
 zkick1:{h:[14,28],l:.34,n:[46,46],f:[-10,44],N:[-20,0],F:[22,0],w:.0},
 zjkick:{h:[0,38],l:.25,n:[32,40],f:[10,54],N:[-10,16],F:[10,18],w:-.75},
 zjump0:{h:[0,26],l:.25,n:[18,34],f:[12,38],N:[-9,0],F:[10,0],w:.2},
 zjump1:{h:[0,38],l:.15,n:[26,46],f:[18,60],N:[-8,14],F:[12,20],w:.25},
 zhurt:{h:[-3,32],l:-.38,n:[-2,34],f:[18,40],N:[-10,0],F:[10,0],e:1,w:1.9},
 zgut:{h:[-5,31],l:.55,n:[10,32],f:[14,34],N:[-10,0],F:[9,0],e:1,w:-.5},
 zcall:{h:[0,34],l:-.14,n:[18,82],f:[-8,40],N:[-13,0],F:[13,0],e:2},
 zslide:{h:[0,20],l:-.25,n:[34,62],f:[34,62],N:[-5,-14],F:[5,-14],r:-1.38,e:2},
 idle0:{h:[0,33.6],l:-.02,n:[13,40],f:[21,45],N:[-10,0],F:[10,0]},
 idle1:{h:[0,32.8],l:.0,n:[13,39],f:[21,44],N:[-10,0],F:[10,0]},
 jab:{h:[3,32],l:.2,n:[8,49],f:[38,55],N:[-12,0],F:[14,0]},
 cross0:{h:[-1,32],l:-.02,n:[-8,46],f:[18,51],N:[-11,0],F:[11,0]},
 cross:{h:[7,31],l:.34,n:[44,52],f:[12,48],N:[-11,0],F:[16,0]},
 up0:{h:[3,25],l:.42,n:[4,28],f:[20,42],N:[-11,0],F:[14,0]},
 up1:{h:[7,36],l:-.1,n:[27,80],f:[4,42],N:[-7,0],F:[14,0]},
 kick0:{h:[2,34],l:-.12,n:[0,44],f:[16,50],N:[17,20],F:[0,0]},
 kick1:{h:[4,35],l:-.5,n:[-16,42],f:[8,50],N:[40,52],F:[1,0]},
 jump0:{h:[0,24],l:.35,n:[-6,30],f:[10,34],N:[-9,0],F:[10,0]},
 jump1:{h:[0,38],l:.15,n:[-8,50],f:[18,60],N:[-8,14],F:[12,20]},
 jkick:{h:[0,38],l:-.25,n:[-14,50],f:[14,58],N:[36,22],F:[4,24]},
 grab:{h:[2,32],l:.25,n:[24,50],f:[26,56],N:[-12,0],F:[9,0]},
 knee:{h:[6,35],l:-.05,n:[22,48],f:[24,54],N:[14,18],F:[-2,0]},
 lift:{h:[0,33],l:-.12,n:[-4,86],f:[12,86],N:[-10,0],F:[10,0]},
 toss:{h:[6,30],l:.6,n:[40,38],f:[40,44],N:[-12,0],F:[16,0]},
 hurt:{h:[-3,32],l:-.38,n:[-2,34],f:[18,40],N:[-10,0],F:[10,0],e:1},
 gut:{h:[-5,31],l:.62,n:[10,32],f:[14,34],N:[-10,0],F:[9,0],e:1},
 held:{h:[-2,33],l:-.10,n:[12,44],f:[16,42],N:[-7,0],F:[8,0],e:1},
 fly:{h:[0,24],l:-.1,n:[-16,50],f:[18,56],N:[-4,-6],F:[10,-2],r:1.0,e:1},
 fly2:{h:[0,16],l:-.1,n:[-14,44],f:[12,46],N:[-3,-16],F:[9,-12],r:1.45,e:1},
 lie:{h:[0,8],l:0,n:[-9,10],f:[9,12],N:[-3,-25],F:[4,-24],r:1.55,e:1},
 up:{h:[-2,17],l:.75,n:[16,8],f:[18,14],N:[-12,0],F:[9,0]},
 spin0:{h:[0,38],l:-.1,n:[-20,50],f:[22,54],N:[-6,6],F:[4,8]},
 spin1:{h:[0,40],l:-.35,n:[-20,56],f:[14,62],N:[38,42],F:[-2,10]},
 sw0:{h:[-1,32],l:-.1,n:[-12,62],f:[2,60],N:[-11,0],F:[11,0],w:2.5},
 sw1:{h:[6,31],l:.32,n:[34,50],f:[28,48],N:[-11,0],F:[16,0],w:-.05},
 sw2:{h:[7,29],l:.42,n:[22,30],f:[20,34],N:[-11,0],F:[16,0],w:-.8},
 win:{h:[0,34],l:-.05,n:[16,88],f:[6,36],N:[-8,0],F:[8,0],e:2},
 tired:{h:[0,28],l:.62,n:[10,20],f:[16,20],N:[-10,0],F:[11,0],e:1},
 wind:{h:[-4,31],l:-.15,n:[-16,50],f:[16,50],N:[-13,0],F:[9,0]},
 rush:{h:[4,29],l:.7,n:[18,30],f:[24,36],N:[-12,0],F:[14,2]},
 rush1:{h:[4,30],l:.7,n:[18,30],f:[24,36],N:[10,2],F:[-10,0]},
 stomp:{h:[0,30],l:.3,n:[-12,56],f:[22,58],N:[-9,4],F:[12,4]},
 slam:{h:[0,22],l:.6,n:[14,4],f:[20,6],N:[-14,0],F:[13,0]},
 fan0:{h:[-3,32],l:-.20,n:[-16,66],f:[16,48],N:[-12,0],F:[11,0],w:2.5},fan1:{h:[5,31],l:.30,n:[40,46],f:[18,44],N:[-13,0],F:[15,0],w:-.1},hov:{h:[0,36],l:.12,n:[14,54],f:[20,50],N:[-7,12],F:[9,17],w:1.4},div:{h:[0,34],l:.55,n:[30,70],f:[22,66],N:[-8,20],F:[8,24],w:2.2},
 qk0:{h:[-2,34],l:-.22,n:[10,88],f:[16,84],N:[-12,0],F:[12,0],w:2.0},qk1:{h:[4,24],l:.62,n:[34,24],f:[30,24],N:[-14,0],F:[15,0],w:-.45},
};
for(let i=0;i<8;i++){const a=i/8*TAU,f=q=>[Math.cos(q)*13,Math.max(0,-Math.sin(q))*6];P['w'+i]={h:[1,32.5+Math.abs(Math.sin(a))*1.4],l:.05,n:[9-Math.cos(a)*9,38],f:[11+Math.cos(a)*9,40],N:f(a),F:f(a+Math.PI)}}
const WPN={bat:{n:'かなぼう',len:30,dmg:13,use:9,reach:54},nobori:{n:'のぼり',len:46,dmg:11,use:8,reach:66}};
/* ========== おすべり侍と敵たち ========== 前=+x 上=+y 手前=+z
 おすべり島と同じ寸法(1=44、前が-z)で形を決め、ここの向きに直して置く */
const U=44,CH={};
function limb(a,b,len){const d=nrm(sub(a,b)),z0=abs(d[2])>.95?[1,0,0]:[0,0,1],z=nrm(add(z0,d,-dot(z0,d))),x=cross(d,z),s=hypot(...sub(a,b))/len;return new Float32Array([...x,0,d[0]*s,d[1]*s,d[2]*s,0,...z,0,...a,1])}
/* 体の寸法: hip腰 sp腰→胸 hn胸→首 ft足首 fwまたの幅 ey目 my口 br寝たときの厚み arm腕の[横,高さ]の肩と手 */
const mkR=o=>{const R={s:1,hip:13.2,sp:5,hn:10,ft:3.2,fw:6.2,ey:43.2,my:37,top:80,pz:47,arm:[[.20,.74],[.41,.42]],br:11,...o};const[a,b]=R.arm.map(p=>[0,p[1]*U,p[0]*U]),mid=add(a,sub(b,a),.5);R.sw=a[2];R.shy=a[1]-R.hip-R.sp;R.A=hypot(...sub(b,a))/2;R.L=(R.hip-R.ft)/2;
 const nk=R.nk=R.hip+R.sp+R.hn,B=[Tr(0,R.hip,0),Tr(0,R.hip+R.sp,0),Tr(0,nk,0)];for(const q of[1,-1]){const f=p=>[p[0],p[1],p[2]*q],A=q>0?3:6,L=q>0?9:12;B[A]=limb(f(a),f(mid),R.A);B[A+1]=limb(f(mid),f(b),R.A);B[A+2]=B[A+1].slice();for(let i=0;i<3;i++)B[A+2][12+i]=f(b)[i];const z=R.fw*q;B[L]=Tr(0,R.hip,z);B[L+1]=Tr(0,(R.hip+R.ft)/2,z);B[L+2]=Tr(0,R.ft,z)}
 B[15]=Tr(-12,nk+6,0);B[16]=B[0];if(R.wing)B[15]=B[16]=Tr(-9,R.hip+R.sp+7,0);for(const i of[17,18,19])B[i]=Tr(0,R.ey,0);B[20]=Tr(0,R.ey+5,0);B[21]=B[22]=Tr(0,R.my,0);
 R.bi=B.map(m=>{const r=i=>[m[i*4],m[i*4+1],m[i*4+2]],t=r(3),X=r(0),Y=r(1),Z=r(2);return new Float32Array([X[0],Y[0],Z[0],0,X[1],Y[1],Z[1],0,X[2],Y[2],Z[2],0,-dot(X,t),-dot(Y,t),-dot(Z,t),1])});return R};
const BODY={ren:mkR({s:1.02}),sabu:mkR({s:.90,top:72}),masa:mkR({s:1.10,top:74}),hyoro:mkR({s:.96,top:68}),dosu:mkR({s:1.16,top:74,fw:9.5,br:16,arm:[[.34,.72],[.60,.44]]}),boss:mkR({s:1.38,top:76,arm:[[.24,.74],[.46,.42]]}),tengu:mkR({s:1.36,top:78,arm:[[.23,.74],[.45,.42]],wing:1}),shogun:mkR({s:1.56,top:84,fw:7.6,br:14,arm:[[.28,.74],[.52,.42]]})};
/* 島の座標で形を足す道具 */
class Plush{constructor(k,q=1.6,o={}){this.R=BODY[k];this.m=new Mesh(q);this.HR=o.hr??[.465,.405,.41];this.hc=1.04;this.w=o.w??1}
 p(a){return[-a[2]*U,a[1]*U,a[0]*U]}
 b(k){const R=this.R;if(typeof k==='function')return k;if(k===0)return p=>[0,1,ss(R.hip-2,R.hip+9,p[1])];if(k===1)return 2;if(k===2||k===3){const A=k===3?3:6,a=[R.arm[0][1]*U,R.arm[0][0]*U],b=[R.arm[1][1]*U,R.arm[1][0]*U],d=[b[0]-a[0],b[1]-a[1]],l=d[0]*d[0]+d[1]*d[1];return p=>{const t=((p[1]-a[0])*d[0]+(abs(p[2])-a[1])*d[1])/l;return[A,A+1,ss(.25,.75,t)]}}if(k===4||k===5){const L=k===5?9:12;return p=>[L,L+1,ss(10,6,p[1])]}return k-100}
 g(nu,nv,f,col,k=0,mat=10,c=[0,null,0]){const C=this.p([c[0],c[1]??0,c[2]]);this.m.grid(nu,nv,(u,w)=>{const r=f(u,w),q=this.p(r);return r.length>3?[...q,...[-r[5],r[4],r[3]],...r.slice(6)]:[...q,q[0]-C[0],c[1]===null?0:q[1]-C[1],q[2]-C[2]]},col,this.b(k),mat);return this}
 ell(x,y,z,a,b,c,col,k=0,mat=10,rz=0,rx=0,cut=1){const q=this.m.q,M=mul(RZ(rz),RX(rx));return this.g(18*q,12*q,(u,w)=>{const t=u*TAU,p=w*PI*cut,f=tp(M,[a*sin(p)*cos(t),b*cos(p),c*sin(p)*sin(t)]);return[x+f[0],y+f[1],z+f[2]]},col,k,mat,[x,y,z])}
 tube(P,r,col,k=0,mat=10,sq=1,seg=10,flat=[1,0,0]){this.m.tube(P.map(p=>this.p(p)),typeof r==='function'?w=>r(w)*U:r*U,col,this.b(k),mat,sq,seg,flat);return this}
 /* 頭の表面(前むき)の点 */
 sf(X,Y,l=0){const[a,b,c]=this.HR,k=max(0,1-abs(X/a)**2.5-abs((Y-this.hc)/b)**2.5)**.4;return[X,Y,-c*k-l]}
 head(col,mat=8){const H=this.HR;return this.g(56,40,(u,w)=>{const a=u*TAU,t=w*PI,d=[sin(t)*cos(a),cos(t),sin(t)*sin(a)],n=(abs(d[0]/H[0])**2.5+abs(d[1]/H[1])**2.5+abs(d[2]/H[2])**2.5)**-.4;return[d[0]*n,this.hc+d[1]*n,d[2]*n]},col,1,mat,[0,this.hc,0])}
 /* 頭の表面にふっくら盛る形: f(角度)->[横,縦]、中心(x,y) */
 pad(x,y,f,col,k=1,mat=7,h=.016,rim=.003,n=24){const B=typeof k==='number'&&k>6?k+100:k;return this.g(n,7,(u,q)=>{const[a,b]=f(u*TAU),r=q;return[...this.sf(x+a*r,y+b*r,rim+h*sqrt(max(0,1-r*r))),0,.2,-1]},col,B,mat)}
 line(P,r,col,k,l=.006,mat=7){return this.tube(P.map(([x,y])=>this.sf(x,y,l)),r,col,k>6?k+100:k,mat,1,7)}
 done(){return this.m.done()}}
const oval=(a,b)=>t=>[a*cos(t),b*sin(t)];
/* 目・まゆ・口: 骨17目 18><の目 19^^の目 20まゆ 21とじ口 22あき口 */
function face(P,o={}){const K='#1d1b1f',ex=o.ex??.162,ey=o.ey??.983;for(const s of[-1,1]){
  if(o.eye==='oni'){P.pad(s*ex,ey+.01,oval(.066,.070),o.white??'#ffffff',17,7,.012,.004);P.pad(s*(ex-.012),ey+.004,oval(.034,.040),K,17,7,.006,.018);P.pad(s*(ex-.012)+.012,ey+.020,oval(.011,.011),'#ffffff',17,7,.004,.027)}
  else if(o.eye==='sly'){P.pad(s*ex,ey,t=>[.070*cos(t),(sin(t)>0?.020+.014*s*cos(t):.034)*sin(t)],'#fff6e0',17,7,.010,.004);P.pad(s*(ex-.016),ey-.005,oval(.020,.024),K,17,7,.006,.016)}
  else{P.pad(s*ex,ey,oval(.034*(o.es??1),.037*(o.es??1)),K,17,7,.014,.003);P.pad(s*ex+.011,ey+.014,oval(.0105,.0105),'#ffffff',17,7,.004,.018)}
  P.line([[s*(ex+.045),ey+.035],[s*(ex-.04),ey],[s*(ex+.045),ey-.035]],.0125,K,18,.012);P.line([-1,-.5,0,.5,1].map(q=>[s*ex+q*.05,ey-.015+.04*(1-q*q)]),.0125,K,19,.012);
  /* まゆ: 内がわが下がる太い形 */const b=o.brow??[[.105,1.080],[.225,1.160],[.243,1.122],[.117,1.037]];if(b)P.g(14,8,(u,w)=>{const q=(a,c,i)=>lerp(b[a][i],b[c][i],u),x=lerp(q(0,1,0),q(3,2,0),w),y=lerp(q(0,1,1),q(3,2,1),w)+.010*sin(u*PI);return[...P.sf(s*x,y,.003+.020*(sin(w*PI)*sin(clamp(u,.02,.98)*PI))**.4),0,.2,-1]},o.browc??K,120,7);
  /* 口ひげ */if(o.hige)P.g(26,8,(u,w)=>{const t=u,x=lerp(.030,.168,t)*(o.hige??1),yt=.915-.0*t-.040*t**2.6,yb=.862-.016*sin(t*PI)+.006*t,e=min(1,t/.07,(1-t)/.10)**.5,ym=(yt+yb)/2,y=ym+(w*2-1)*-.5*(yt-yb)*e;return[...P.sf(s*x,y,.003+.022*(sin(w*PI)*e)**.6),0,.2,-1]},o.higec??K,1,7);
  if(o.cheek)P.pad(s*(ex+.10),ey-.075,oval(.040,.026),o.cheek,1,7,.003,.002)}
 const my=o.my??.845;if(o.mouth!==0){if(o.smile!==undefined)P.line([-1,-.5,0,.5,1].map(q=>[q*(o.mw??.07)+(o.skew??0),my+.03+o.smile*q*q]),.011,K,21,.006);if(o.fang)for(const s of[-1,1])P.g(8,4,(u,w)=>[...P.sf(s*(.075+(u-.5)*.040*(1-w)),my+.030+.055*w*o.fang,.014),0,0,-1],'#ffffff',121,7);
  const mw=o.ow??.062,mh=o.oh??.046;P.pad(0,my-.006,t=>[mw*cos(t)*(sin(t)<0?.9:1.05),(sin(t)>0?.55:1)*mh*sin(t)],'#4a1018',22,7,.006,.004);P.pad(0,my-.030,oval(mw*.55,mh*.35),'#e8737a',22,7,.004,.011)}
}
/* どのキャラも同じ、まるい手足 */
function curveR(P,t){t=clamp(t,0,1)*(P.length-1);const i=min(P.length-2,floor(t)),f=t-i,g=k=>P[clamp(k,0,P.length-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b.map((y,k)=>.5*(2*y+(c[k]-a[k])*f+(2*a[k]-5*y+4*c[k]-d[k])*f*f+(3*y-a[k]-3*c[k]+d[k])*f*f*f))}
function limbs(P,o){const R=P.R,[a,b]=R.arm,fw=R.fw/U;for(const s of[-1,1]){const L=s<0?4:5,A=s<0?2:3,sl=o.sleeve!==undefined;
  const at=t=>[lerp(a[0],b[0],t)*s+.012*sin(t*PI)*s,lerp(a[1],b[1],t),-.005-.02*t];
  P.tube([-.10,.15,.4,.65,.86].map(at),w=>(sl?.065+.062*w**.7:.066+.016*sin(w*PI))*(o.aw??1),sl?o.sleeve:o.skin,A,o.smat??10,1,18);
  if(sl){P.tube([at(.84),at(.90)],w=>.127*(1-.25*w)*(o.aw??1),o.cuff??o.sleeve,A,10,1,18);P.ell(...at(.90),.085*(o.aw??1),.06,.085*(o.aw??1),'#2a2436',A,10)}
  {const h=at(1.05),k=o.hand??1;P.ell(h[0],h[1]-.005,h[2],.086*k,.092*k,.088*k,o.hc??o.skin,(s<0?8:5)+100,10);P.ell(h[0]-.055*s*k,h[1]+.012,h[2]-.062*k,.034*k,.050*k,.034*k,o.hc??o.skin,(s<0?8:5)+100,10)}
  const x=fw*s,lw=o.lw??.118;P.g(26,14,(u,w)=>{const q=curveR([[.40,lw*1.02],[.28,lw*1.06],[.15,lw],[.085,lw*.86]],w),t=u*TAU;return[x+cos(t)*q[1]*(o.slim??1),q[0],sin(t)*q[1]]},o.pants??o.skin,L,10,[x,null,0]);
  P.ell(x,.060,-.05,.100*(o.fk??1),.066,.155*(o.fk??1),o.foot??o.skin,(s<0?14:11)+100,10);if(o.sole)P.ell(x,.022,-.05,.108,.024,.165,o.sole,(s<0?14:11)+100,10)}}
const bodyR=(P,prof,col,mat=10,sx=.83,sz=.82)=>P.g(56,40,(u,w)=>{const[y,r]=curveR(prof,w),a=u*TAU;return[cos(a)*r*sx,y,sin(a)*r*sz,...(0?[]:[])]},col,0,mat);
const ring=(P,y,h,r,col,k=0,sx=.83,sz=.82,mat=10)=>P.g(50,8,(u,w)=>{const a=u*TAU,t=w*PI,R=r-.012+.030*sin(t)**.6;return[cos(a)*R*sx,y+h*cos(t),sin(a)*R*sz]},col,k,mat);
const BR0=[[.84,.10],[.82,.17],[.77,.255],[.68,.305],[.56,.33],[.44,.345],[.32,.365],[.24,.375],[.20,.34],[.21,.1]];
/* えりもと: 首から帯へ、体に沿う帯。右前 */
function collar(P,prof,col,inn,sx=.83,sz=.82){const rad=y=>{let t=0;for(let i=0;i<=60;i++)if(curveR(prof,i/60)[0]>=y)t=i/60;return curveR(prof,t)[1]},S=(x,y,l)=>{const r=rad(y),k=clamp(x/(r*sx),-.99,.99);return[x,y,-sqrt(1-k*k)*r*sz-l]};
 P.g(20,10,(u,w)=>{const y=lerp(.80,.64,w),hw=(y-.63)*.62;return[...S((u*2-1)*hw,y,.006),0,0,-1]},inn,0,10);
 for(const s of[1,-1])P.g(5,22,(u,w)=>{const y=lerp(.80,s>0?.54:.625,w),x=s*(y-.63)*.62+(u-.5)*.055;return[...S(x,y,(s>0?.016:.010)+.006*sin(u*PI)),0,.1,-1]},col,0,10)}
function oniHair(P,col,n=30){for(let i=0;i<n;i++){const a=i*2.4,q=sqrt(i/n)*1.38;P.ell(cos(a)*sin(q)*.40,1.10+cos(q)*.37,.06+sin(a)*sin(q)*.36,.115,.095,.115,col,1,5)}}
function tora(P,r=1){P.g(44,8,(u,w)=>{const a=u*TAU,R=(.372+.045*w)*r;return[cos(a)*R*.86,.44-w*.20-.02*sin(a*8)*w,sin(a)*R*.85]},'#f6c63c',0,10);for(let j=0;j<2;j++)for(let i=0;i<9;i++){const a=(i+j*.5)/9*TAU,y=.375-.085*j,R=(.392+.012*j)*r;P.ell(cos(a)*R*.86,y,sin(a)*R*.85,.034,.024,.034,'#2a2226',0,10,.4)}}
function buildChars(){let P;const fin=k=>{CH[k]={m:P.done()}};
 {/* おすべり侍 */const SK='#f4bd88',BL='#2f66b4',DB='#1f4680',GO='#f0b63a',NV='#232f4c',PU='#6a28a8',BK='#23242e',OB='#b9683c',CO='#9db2d6',KI='#3a72b6';P=new Plush('ren',1.7);
  bodyR(P,BR0,KI,11);ring(P,.485,.055,.34,OB);P.ell(0,.485,-.285,.07,.06,.05,OB);for(const s of[-1,1]){P.ell(.10*s,.50,-.285,.085,.060,.042,OB,0,10,.25*s);P.ell(.06*s,.375,-.305,.038,.105,.024,OB,0,10,.2*s)}
  collar(P,BR0,'#335fa8','#f5f5f2');limbs(P,{skin:SK,sleeve:KI,smat:13,cuff:'#f5f5f2',pants:NV,foot:'#efe6d6',sole:'#c8a468'});
  P.head(SK);face(P,{hige:1,my:.800,ow:.050,oh:.040});
  for(const s of[-1,1]){/* 吹返し: 紺・紫・黒の帯と白い縫い目 */const FP=(u,v)=>[(.44+.25*u+.15*v)*s,1.275+.16*u-.29*v,-.13-.15*u+.05*u*u-.06*sin(PI*u)*(1-.3*v)+.02*v];for(const[a,b,c]of[[0,.44,'#2a62a8'],[.44,.73,PU],[.73,1,BK]])for(const t of[0,.022])P.g(10,4,(u,w)=>{const q=FP(u,lerp(a,b,w));return[q[0],q[1],q[2]+t,s*.3,.2,t?1:-1]},c,1,10);
   for(const v of[.05,.44,.73,.95])for(let i=0;i<8;i++){const q=FP(.07+i*.12,v);P.ell(q[0],q[1],q[2]-.004,.022,.0075,.008,'#eef0f6',1,7,.5*s)}
   P.ell(.05*s,.655,-.325,.045,.026,.016,CO,1,10,.35*s);P.tube([[.015*s,.65,-.325],[.05*s,.60,-.335],[.075*s,.545,-.345]],.012,CO,1,10)}
  {const Q=[];for(let i=0;i<=30;i++){const f=i/30*PI,d=[cos(f)*.46,.16-.53*sin(f),-.10-.13*sin(f)],H=P.HR,n=(abs(d[0]/H[0])**2.5+abs(d[1]/H[1])**2.5+abs(d[2]/H[2])**2.5)**-.4*1.008;Q.push([d[0]*n,1.04+d[1]*n,d[2]*n])}P.tube(Q,.0125,CO,1,7,1,6)}
  P.g(150,24,(u,w)=>{const a=u*TAU,t=w*PI*.5,k=1+.042*(1-abs(cos(a*8))**5)*sin(t);return[cos(a)*.50*sin(t)*k,1.215+.42*cos(t),.015+sin(a)*.48*sin(t)*k]},BL,1,5,[0,1.2,0]);
  P.g(64,5,(u,w)=>{const a=u*TAU,f=max(0,-sin(a))**1.3,q=.99+w*(.035+.17*f);return[cos(a)*.505*(.99+w*(.035+.05*f)),1.245-w*.02-w*w*.045*f+.012*sin(w*PI),.015+sin(a)*.485*q,0,1,0]},BL,1,10);P.ell(0,1.635,.015,.05,.03,.05,GO,1,3);
  for(let k=0;k<4;k++)P.g(48,4,(u,w)=>{const a=lerp(-.02,PI+.02,u),r=.485+k*.036+w*.05;return[cos(a)*r,1.235-k*.082-w*.10,.015+sin(a)*r*.98,cos(a),.3,sin(a)]},k&1?'#20304f':DB,1,10);
  /* くわがた */{const cy=1.475,sg=(x,p)=>Math.sign(x)*abs(x)**p,KK=t=>{const s=Math.sign(t)||1,q=abs(t);if(q<.42){const h=q/.42*PI/2;return[.205*sin(h)*s,cy-.205*cos(h)]}const u=(q-.42)/.58;return[(.205+.10*u**2.4)*s,cy+.42*u]};
   P.g(16,90,(u,w)=>{const t=w*2-1,c=KK(t),a=KK(t-.01),b=KK(t+.01),d=nrm([b[0]-a[0],b[1]-a[1],0]),n=[d[1],-d[0]],e=-u*TAU,h=max(0,(abs(t)-.42)/.58),H0=.058+.045*h**3,x=sg(cos(e),.35)*H0,z=sg(sin(e),.35)*.020*(1-max(0,abs(t)-.95)*20),o=ss(-.9,.9,cos(e)),ex=h**5*o;return[c[0]+n[0]*x+Math.sign(t)*ex*.10,c[1]+n[1]*x+ex*.10,-.515-(c[1]-1.27)*.10+z,n[0]*cos(e),n[1]*cos(e),sin(e)]},GO,1,3);P.ell(0,1.395,-.53,.066,.066,.028,GO,1,3)}
  /* さや */P.tube([[-.30,.52,-.2],[-.36,.41,.2],[-.39,.32,.48]],.03,'#3a2230',0,10);P.ell(-.285,.545,-.255,.055,.055,.02,GO,0,3);fin('ren')}
 const oni=(k,b,v,h,horn)=>{P=new Plush(k,1.35,{hr:[.45,.385,.40]});const B=[[.80,.14],[.76,.24],[.66,.315],[.54,.355],[.42,.37],[.30,.37],[.23,.33],[.24,.1]];bodyR(P,B,b);P.ell(0,.53,-.105,.215,.21,.225,v);tora(P);limbs(P,{skin:b,aw:1.15,hand:1.1,lw:.112,fk:1.05});P.head(b);
   for(const s of[-1,1])P.ell(.45*s,1.02,.02,.05,.085,.055,b,1,10);oniHair(P,h);if(horn===1)P.tube([[0,1.36,-.20],[0,1.50,-.23],[0,1.68,-.22]],w=>.095*(1-w)**.8+.008,'#ffe9b0',1,10,1,16);else for(const s of[-1,1])P.tube([[.20*s,1.32,-.16],[.25*s,1.48,-.18],[.26*s,1.64,-.17]],w=>.085*(1-w)**.8+.008,'#ffe9b0',1,10,1,16);return P};
 oni('sabu','#e2574c','#f7b59c','#3a2a2c',1);face(P,{eye:'oni',smile:-.018,mw:.085,fang:1,my:.825,brow:[[.075,1.090],[.235,1.140],[.240,1.108],[.085,1.050]]});fin('sabu');
 oni('masa','#4f86d8','#bcd7f7','#4b3a5c',2);face(P,{eye:'oni',smile:.018,mw:.10,fang:1.2,my:.805,ow:.08,oh:.055,brow:[[.060,1.085],[.245,1.175],[.262,1.128],[.075,1.030]]});fin('masa');
 {/* しのび */const C='#39406a',D='#272c4c',R='#d8343a';P=new Plush('hyoro',1.45,{hr:[.45,.395,.40]});bodyR(P,BR0,C);ring(P,.47,.05,.34,R);P.tube([[-.05,.72,-.27],[.18,.50,-.30]],.018,'#8a93b8',0,10);P.tube([[.06,.72,-.27],[-.18,.50,-.30]],.018,'#8a93b8',0,10);limbs(P,{skin:C,sleeve:C,cuff:D,hc:'#f0b888',pants:C,foot:D,lw:.112});P.head(C,10);
  P.g(34,12,(u,w)=>{const x=(u*2-1)*.31,k=sqrt(max(0,1-abs(u*2-1)**4)),y=.985+(1-w*2)*.095*k;return[...P.sf(x,y,.006),0,0,-1]},'#f4bd88',1,7);P.tube([...Array(21)].map((_,i)=>{const a=i/20*TAU,c=cos(a),s=sin(a);return P.sf(Math.sign(c)*abs(c)**.7*.315,.985+Math.sign(s)*abs(s)**.7*.098,.006)}),.016,D,1,10,1,7);
  face(P,{es:1.15,mouth:0,ex:.15,brow:[[.075,1.065],[.225,1.095],[.225,1.070],[.080,1.035]]});/* 額当て */P.g(30,6,(u,w)=>{const x=(u*2-1)*.20,y=1.225-.105*w;return[...P.sf(x,y,.018+.010*sin(w*PI)),0,.3,-1]},'#c4cce0',1,3);P.pad(0,1.172,oval(.032,.032),D,1,7,.004,.032);
  P.g(50,5,(u,w)=>{const a=u*TAU,H=P.HR;return[cos(a)*(H[0]*.90),1.235-.11*w+.0*sin(a),sin(a)*(H[2]*.93)]},D,1,10);P.ell(0,1.44,.06,.10,.09,.10,C,1,10);
  /* 赤いマフラー */ring(P,.655,.065,.335,R,1,1,1);for(const s of[-1,1])P.tube([[.03*s,.67,.28],[.07*s,.70,.50],[.10*s,.64,.74],[.12*s,.66,.98]],w=>.075*sin((.25+w*.70)*PI)+.01,R,115,10,.34,12);fin('hyoro')}
 {/* 大すもう */const SK='#f6c49a',N='#2c3f8c';P=new Plush('dosu',1.45,{hr:[.45,.385,.41]});const B=[[.86,.14],[.81,.28],[.70,.43],[.57,.525],[.45,.545],[.33,.50],[.25,.40],[.22,.1]];bodyR(P,B,SK,10,.95,.84);P.ell(0,.50,-.19,.31,.265,.29,SK);for(const s of[-1,1]){P.ell(.19*s,.70,-.30,.17,.115,.11,SK);P.ell(.19*s,.685,-.405,.022,.018,.014,'#e08a78')}P.ell(0,.475,-.475,.022,.020,.014,'#d08a70');
  P.g(50,8,(u,w)=>{const a=u*TAU,t=w*PI,R=.512+.028*sin(t)**.6;return[cos(a)*R*.95,.355+.072*cos(t),sin(a)*R*.86]},N,0,10);P.g(6,12,(u,w)=>[(u-.5)*.20,.36-.20*w,-.475-.03*sin(w*PI),0,0,-1],'#e0b03c',0,10);for(let i=-3;i<=3;i++)if(i)P.tube([[i*.075,.33,-.475+abs(i)*.018],[i*.082,.20,-.48+abs(i)*.018]],.013,'#e0b03c',0,10);
  limbs(P,{skin:SK,aw:1.45,hand:1.25,lw:.165,fk:1.25});P.head(SK);face(P,{cheek:'#f49a80',smile:.0,mw:.045,my:.855,ow:.055,es:.85,brow:[[.090,1.085],[.215,1.120],[.225,1.085],[.100,1.045]]});for(const s of[-1,1])P.ell(.45*s,1.0,.02,.05,.08,.055,SK,1,10);
  mage(P,'#26222e',1);fin('dosu')}
 {/* 悪代官 */const SK='#eab48c',KA='#4a2a7a',GK='#d8a22c';P=new Plush('boss',1.6,{hr:[.445,.41,.41]});const B=BR0.map(([y,r])=>[y,r*1.06]);bodyR(P,B,GK,12);ring(P,.47,.06,.365,'#8a1f2c');collar(P,B,'#8a1f2c','#f8f4ea');limbs(P,{skin:SK,sleeve:GK,smat:14,cuff:'#8a1f2c',pants:KA,foot:'#f4f0e6',sole:'#b98a50',lw:.135,hand:1.05});
  /* かみしも: 体に沿う前身ごろと、左右にぴんと張る肩 */{const rad=y=>{let t=0;for(let i=0;i<=60;i++)if(curveR(B,i/60)[0]>=y)t=i/60;return curveR(B,t)[1]};
   for(const s of[-1,1]){P.g(14,14,(u,w)=>{const y=lerp(.79,.50,w),a=lerp(lerp(.50,.12,w),2.95,u),r=rad(y)+.022;return[s*sin(a)*r*.85,y,-cos(a)*r*.85]},KA,0,10);
    for(const t of[-1,1])P.g(12,8,(u,w)=>{const x=lerp(.16,.50,u),z=lerp(-.24,.24,w)*(1-.10*u);return[s*x,.775-.02*u+.045*u*u+t*.014-.03*(w*2-1)**2*(1-u),z,0,t,0]},KA,0,10);P.tube([[s*.50,.80,-.215],[s*.50,.80,.215]],.016,'#6a46a0',0,10);P.ell(.20*s,.665,-.275,.040,.040,.018,'#f0cf6a',0,3)}}
  P.head(SK);face(P,{eye:'sly',skew:.02,smile:.020,mw:.085,my:.815,ow:.085,oh:.050,brow:[[.055,1.060],[.250,1.190],[.285,1.150],[.075,1.005]]});for(const s of[-1,1]){P.ell(.445*s,1.0,.02,.05,.085,.055,SK,1,10);P.line([[.05*s,.905],[.12*s,.915],[.19*s,.895],[.235*s,.845]],q=>.016*(1-q*.75),'#1d1b1f',1,.010)}P.tube([P.sf(0,.735,.008),P.sf(0,.69,.03),[0,.62,-.34]],w=>.030*(1-w)+.006,'#1d1b1f',1,10);for(const s of[-1,1])P.line([[.235*s,.965],[.215*s,.945]],.006,'#c8806a',1,.004);
  mage(P,'#26222e',0);fin('boss')}
 {/* 大てんぐ: 赤い顔に長い鼻、白い髪とひげ、黒いつばさ、山伏の衣 */const SK='#dc4436',W1='#f5f0e2',NV='#3b3f6b',WT='#f6f2e8',GO='#e0a92e',FD='#2c2c3e',FL='#43435c';P=new Plush('tengu',1.55,{hr:[.435,.405,.41]});const B=BR0.map(([y,r])=>[y,r*1.04]);
  for(const s of[-1,1])for(let j=0;j<2;j++)for(let i=0;i<7-j*2;i++){const a=lerp(1.25,-.62,i/(6-j*2)),L=(j?.44:.74)*(1-.10*abs(i-2)),c=[.10*s,.66,.24+j*.03],e=[s*(.16+cos(a)*L),.66+sin(a)*L,.34+.10*cos(a)+j*.03];P.tube([c,[lerp(c[0],e[0],.55),lerp(c[1],e[1],.55)+.05,lerp(c[2],e[2],.5)+.03],e],w=>.082*sin((.16+.80*w)*PI)**.8+.004,(i+j)%2?FL:FD,s<0?116:115,10,.34,10,[0,0,1])}
  bodyR(P,B,W1);collar(P,B,NV,'#ffffff');ring(P,.47,.055,.355,NV);limbs(P,{skin:SK,sleeve:W1,cuff:NV,hc:SK,pants:NV,foot:W1,sole:'#6a4430',lw:.128,hand:1.06});
  for(const s of[-1,1]){P.tube([[.10*s,.80,-.235],[.17*s,.68,-.300],[.165*s,.53,-.325]],.030,GO,0,10,.6);for(const y of[.735,.60])P.ell(.165*s,y,-.345,.052,.052,.046,'#ff8f2a',0,10)}
  P.head(SK);/* 白い髪 */for(let i=0;i<34;i++){const a=i*2.4,q=sqrt(i/34)*1.62,y=1.08+cos(q)*.37,z=.07+sin(a)*sin(q)*.37;if(z<-.20&&y<1.26)continue;P.ell(cos(a)*sin(q)*.42,y,z,.120,.100,.120,i%3?WT:'#e6e0d2',1,10)}for(const s of[-1,1])P.tube([[.40*s,1.14,-.04],[.46*s,.98,-.06],[.43*s,.80,-.08]],w=>.085*(1-w*.72),WT,1,10,.8,12);
  face(P,{eye:'oni',white:'#fff0b0',ex:.178,ey:1.005,my:.765,ow:.075,oh:.045,hige:1.20,higec:WT,browc:WT,brow:[[.090,1.105],[.270,1.215],[.300,1.150],[.100,1.050]]});
  P.tube([P.sf(0,.945,-.03),[0,.950,-.56],[0,.965,-.72],[0,.985,-.84]],w=>.070*(1-w*.32)*min(1,(1-w)*6+.35)**.5,'#c9302a',1,10,1,16);
  P.tube([P.sf(0,.735,-.01),P.sf(0,.66,.05),[0,.55,-.40]],w=>.095*(1-w)**.8+.010,WT,1,10,.7,14);
  /* ときん */P.ell(0,1.44,-.16,.115,.100,.110,'#22222e',1,5);P.ell(0,1.385,-.16,.135,.035,.130,'#22222e',1,5);for(const s of[-1,1]){P.ell(.435*s,1.0,.03,.05,.09,.06,SK,1,10);P.tube([[.10*s,1.38,-.20],[.34*s,1.26,-.14],[.44*s,1.05,-.02]],.012,GO,1,7)}fin('tengu')}
 {/* 鬼しょうぐん: 黒と赤のよろい、二本角のかぶと、金の三日月 */const SK='#8a5ac0',BK='#2a2634',RD='#b82a30',GO='#eab23a',HO='#f6e6bc';P=new Plush('shogun',1.5,{hr:[.45,.395,.41]});const B=BR0.map(([y,r])=>[y,r*1.14]);
  /* マント */for(const t of[0,.02])P.g(22,12,(u,w)=>{const x=(u*2-1),k=.30+.26*w;return[x*k,.80-.66*w,.30+.20*w-.10*x*x+.022*sin(u*22)*w+t,0,.1,t?1:-1]},t?'#8a1a24':RD,0,10);
  bodyR(P,B,BK,5,.86,.86);for(let i=0;i<4;i++)ring(P,.745-i*.072,.038,[.335,.368,.392,.408][i],i%2?RD:BK,0,.90,.90,i%2?10:5);ring(P,.455,.045,.415,GO,0,.90,.90,3);P.ell(0,.655,-.345,.085,.085,.045,GO,0,3);
  /* 草ずり */for(let i=0;i<7;i++){const a=i/7*TAU+.45;for(let j=0;j<3;j++)P.g(6,5,(u,w)=>{const q=a+(u-.5)*.78,r=.385+.030*j+.05*w,y=.425-.075*j-.085*w;return[cos(q)*r,y,sin(q)*r*.96,cos(q),.2,sin(q)]},j%2?BK:RD,0,j%2?5:10)}
  limbs(P,{skin:SK,sleeve:'#4a3a6a',cuff:BK,hc:SK,pants:'#3a3048',foot:BK,sole:GO,aw:1.15,hand:1.22,lw:.140,fk:1.12});
  /* 大そで */for(const s of[-1,1])for(let j=0;j<4;j++)P.g(10,5,(u,w)=>{const t=u*2-1;return[s*(.375+.035*j+.10*(1-t*t)*.6+.05*w),.800-.070*j-.090*w,t*.235*(1+.05*j),s,.25,t*.5]},j%2?BK:RD,0,j%2?5:10);
  P.head(SK);face(P,{eye:'oni',white:'#ffe884',smile:-.020,mw:.115,fang:1.55,my:.800,ow:.095,oh:.060,brow:[[.055,1.075],[.255,1.175],[.285,1.110],[.070,1.000]]});for(const s of[-1,1]){P.ell(.455*s,.985,.02,.055,.10,.055,SK,1,10);P.line([[.055*s,.895],[.125*s,.900],[.185*s,.865]],q=>.017*(1-q*.7),'#1d1b1f',1,.010)}
  /* かぶと */P.g(90,18,(u,w)=>{const a=u*TAU,t=w*PI*.5,k=1+.035*(1-abs(cos(a*6))**5)*sin(t);return[cos(a)*.505*sin(t)*k,1.205+.40*cos(t),.015+sin(a)*.485*sin(t)*k]},BK,1,5,[0,1.2,0]);P.g(60,5,(u,w)=>{const a=u*TAU,f=max(0,-sin(a))**1.3,q=.99+w*(.05+.15*f);return[cos(a)*.515*(.99+w*.05),1.235-w*.02-w*w*.05*f+.012*sin(w*PI),.015+sin(a)*.495*q,0,1,0]},RD,1,10);
  for(let k=0;k<4;k++)P.g(48,4,(u,w)=>{const a=lerp(-.10,PI+.10,u),r=.495+k*.042+w*.055;return[cos(a)*r,1.225-k*.085-w*.10,.015+sin(a)*r*.98,cos(a),.3,sin(a)]},k&1?RD:BK,1,k&1?10:5);
  for(const s of[-1,1]){P.tube([[.34*s,1.40,-.10],[.58*s,1.46,-.15],[.74*s,1.66,-.15],[.68*s,1.93,-.12]],w=>.098*(1-w)**.75+.008,HO,1,10,1,16);P.ell(.37*s,1.40,-.10,.115,.115,.115,GO,1,3)}
  P.g(12,50,(u,w)=>{const t=lerp(-2.45,2.45,w)-PI/2,e=u*TAU,r=.170,h=.052*max(0,cos((w-.5)*PI))**.6+.004;return[cos(t)*(r+h*cos(e)),1.515+sin(t)*(r+h*cos(e)),-.500-.02*sin(e)*1.2,cos(t)*cos(e),sin(t)*cos(e),-.6-sin(e)]},GO,1,3);P.ell(0,1.30,-.515,.060,.060,.030,GO,1,3);P.ell(0,1.62,.015,.055,.05,.055,GO,1,3);fin('shogun')}
}
/* まげ: full=頭ぜんぶ髪、0=月代(さかやき) */
function mage(P,H,full){const hr=P.HR,sh=(a,t,l)=>{const d=[sin(t)*cos(a),cos(t),sin(t)*sin(a)],n=(abs(d[0]/hr[0])**2.5+abs(d[1]/hr[1])**2.5+abs(d[2]/hr[2])**2.5)**-.4*l;return[d[0]*n,P.hc+d[1]*n,d[2]*n]};
 if(full)P.g(60,20,(u,w)=>{const a=u*TAU,f=max(0,-sin(a)),lim=lerp(1.95,1.05,ss(.1,.75,f));return sh(a,w*lim,1.055-.03*w**6)},H,1,5,[0,P.hc,0]);
 else for(const s of[1])P.g(60,16,(u,w)=>{const a=lerp(-.62,PI+.62,u),e=ss(0,.12,u)*ss(1,.88,u);return sh(a,lerp(lerp(1.15,.62,ss(.15,.5,min(u,1-u))),lerp(1.35,2.05,e),w),1.06-.03*abs(w*2-1)**6)},H,1,5,[0,P.hc,0]);
 const y=full?1.45:1.44;P.ell(0,y-.02,.20,.13,.08,.11,H,1,5);P.tube([[0,y+.01,.26],[0,y+.07,.17],[0,y+.075,.02],[0,y+.035,-.13]],w=>.070*(1+.25*w)*min(1,(1-w)*9+.25)**.5,H,1,5,.72,14);P.ell(0,y+.055,.13,.078,.062,.026,'#f6f2e6',1,10)}
/* 表情: n目 h><の目 s^^の目 oあき口 bまばたき g視線 br眉の高さ */
const FACE0={n:1,h:0,s:0,o:0,b:0,g:0,br:0};
function faceStep(e,now){const q=e.fc||(e.fc={...FACE0,bt:40+rnd(120),gt:0,g1:0}),x=e.ex||0,k=now?1:.34,go=(a,v,r=k)=>q[a]+=(v-q[a])*r;go('n',x===0||x===3?1:0);go('h',x===1?1:0);go('s',x===2?1:0);go('o',x===0?0:x===3?.9:1);go('br',x===1?.5:x===3?-.3:0);
 if(--q.bt<0)q.bt=q.two?(q.two=0,90+rnd(190)):(rnd()<.25&&(q.two=1),q.two?16:90+rnd(190));const c=q.bt;q.b=now?0:c<8?1-abs(c-4)/4:0;if(--q.gt<0){q.gt=50+rnd(110);q.g1=rnd(-.06,.06)}go('g',(x===3?0:q.g1),now?1:.2)}
/* ポーズ→骨。e.ps(今のポーズ)は毎コマ目標へ近づく */
const KEYS=['h0','h1','l','n0','n1','f0','f1','N0','N1','F0','F1','r','w'];
const flat=p=>[p.h[0],p.h[1],p.l,p.n[0],p.n[1],p.f[0],p.f[1],p.N[0],p.N[1],p.F[0],p.F[1],p.r||0,p.w??1.15];
const FP={};for(const k in P)FP[k]=flat(P[k]);
function ik3(a,t,l1,l2,pole,mx=1.08){let d=sub(t,a),L=hypot(...d)||.01;const u=d.map(x=>x/L),st=clamp(L/(l1+l2),1,mx);l1*=st;l2*=st;L=clamp(L,3,l1+l2-.02);const q=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(0,l1*l1-q*q)),k=dot(pole,u),p=nrm(add(pole,u,-k));return[add(add(a,u,q),p,h),add(a,u,L)]}
const BUF=new Float32Array(23*16);
/* ポーズは元の寸法(腰33.6 腕25.8)で書き、体の大きさに合わせて縮める */
function bones(e,X,Y,Z){const R=BODY[e.type],p=e.ps,s=R.s*(e.grow||1),l=p[2],r=p[11],kH=R.hip/33.6,kA=2*R.A/25.8,hx=p[0]*.7,hy=p[1]*kH+R.br*min(1,abs(sin(r))*1.1),root=chain(Tr(X,Y,Z),RY(e.yaw),Sc(s*(2-(e.sq||1)),s*(e.sq||1),s*(2-(e.sq||1))),Tr(hx,hy,0),RZ(r),Tr(-hx,-hy,0));
 const tw=clamp((p[3]-p[5])/46,-1,1)*.8,PM=chain(Tr(hx,hy,0),RY(tw*.3),RZ(-l*.3)),CM=chain(PM,Tr(0,R.sp,0),RZ(-l*.45),RY(tw*.5)),HM=chain(CM,Tr(0,R.hn,0),RY(-tw*.8+(e.hy||0)),RZ(l*.50+(e.ex===1?.16:0)));
 const M=new Array(23);M[0]=PM;M[1]=CM;M[2]=HM;const S0=tp(CM,[0,R.shy,0]),ox=p[0]+sin(l*1.05)*18.3,oy=p[1]+cos(l*1.05)*18.3;
 for(const q of[1,-1]){const A=q>0?3:6,L=q>0?9:12,dx=((q>0?p[3]:p[5])-ox)*kA,dy=((q>0?p[4]:p[6])-oy)*kA,S=tp(CM,[0,R.shy,R.sw*q]),far=ss(12,26,abs(dx)),up=ss(4,22,dy),hz=q*lerp(R.arm[1][0]*U*1.02,R.sw*1.05,max(far,up*.0));const[E,Wr]=ik3(S,[S0[0]+dx,S0[1]+dy,hz],R.A,R.A,nrm([-.5,-.6,q*.9]),1.5);M[A]=limb(S,E,R.A);M[A+1]=limb(E,Wr,R.A);const h=M[A+1].slice();h[12]=Wr[0];h[13]=Wr[1];h[14]=Wr[2];{const k=hypot(h[4],h[5],h[6]);h[4]/=k;h[5]/=k;h[6]/=k}M[A+2]=h;
  const fx=((q>0?p[7]:p[9])-p[0])*.62,fy=(q>0?p[8]:p[10]),hp=tp(PM,[0,0,R.fw*q]),lift=fy>0?1.35:1,ty=hy+(fy*lift-p[1])*kH+R.ft;const[K,An]=ik3(hp,[hx+fx,ty,q*R.fw*1.05],R.L,R.L,nrm([1,.1,q*.2]),1.9);M[L]=limb(hp,K,R.L);M[L+1]=limb(K,An,R.L);const fl=fy<3&&abs(r)<.2;let F;if(fl)F=mul(Tr(...An),RY(-q*.22));else{F=M[L+1].slice();const k=hypot(F[4],F[5],F[6]);F[4]/=k;F[5]/=k;F[6]/=k;F[12]=An[0];F[13]=An[1];F[14]=An[2]}M[L+2]=F}
 const tail=e.tail||0;M[15]=chain(HM,Tr(-12,6,0),RZ(-.25-abs(tail)*.8+.10*sin(T*.11+(e.ph||0))),RY((e.tail2||0)*.8));M[16]=PM;if(R.wing){const fl=e.st==='hover'?.55*sin(T*.5):e.st==='dive'||e.st==='fly'?-.55:.10*sin(T*.07);for(const q of[1,-1])M[q>0?15:16]=chain(CM,Tr(-9,7,0),RY(q*(.15+fl)),RX(q*fl*.5))}
 {const q=e.fc||FACE0,sc=(i,Y,w,y=1,rot=0,dy=0)=>{const g=w<.02?.55:lerp(.55,1,min(1,w*1.6));M[i]=chain(HM,Tr(0,Y-R.nk+dy,0),RY(rot),Sc(g,g*y,g))};sc(17,R.ey,q.n,max(.12,1-q.b),q.g);sc(18,R.ey,q.h);sc(19,R.ey,q.s);sc(20,R.ey+5,1,1,q.g*.4,q.br);sc(21,R.my,1-q.o);sc(22,R.my,q.o,lerp(.35,1,q.o))}
 for(let i=0;i<23;i++)BUF.set(mul(mul(root,M[i]),R.bi[i]),i*16);e.root=root;e.M=M;return BUF}
const drawBody=(u,e)=>drawM(CH[e.type].m);
/* 持ち物 */
const PROP={};
function buildProps(){let m=new Mesh(1.2);m.tube([[-8,0,0],[7,0,0]],1.5,'#8a5a36',0,0,1,12);m.ell(-8.4,0,0,2.2,2.2,2.2,'#f0b63a',0,4);m.tube([[6,0,0],[14,0,0],[24,0,0],[33,0,0],[35,0,0]],w=>w>.94?5*(1-w)/.06+.3:2.4+2.7*w,'#4a4652',0,4,1,16);for(let j=0;j<5;j++)for(let i=0;i<6;i++){const a=(i+j*.5)/6*TAU,x=11+j*5,r=2.9+j*.45;m.ell(x,cos(a)*r,sin(a)*r,1.1,1.1,1.1,'#e8e2d2')}PROP.bat=m.done();
 m=new Mesh();m.tube([[-12,0,0],[47,0,0]],1,'#fff6ea',0,0,1,8);m.quad([30,-7.5,0],[15,0,0],[0,7.5,0],LAB.nobori,9);m.quad([30,-7.5,-.3],[-15,0,0],[0,7.5,0],[LAB.nobori[2],LAB.nobori[1],LAB.nobori[0],LAB.nobori[3]],9);m.tube([[14,0,0],[14,-15,0]],.6,'#fff6ea');PROP.nobori=m.done();
 const bar=b=>{m=new Mesh(1.2);for(let i=0;i<12;i++){const a=i/12*TAU;m.grid(3,8,(u,w)=>{const q=a+(u-.5)*TAU/12*.97,r=11+3*sin(w*PI);return[cos(q)*r,w*34,sin(q)*r,cos(q),0,sin(q)]},i%2?'#c27a3c':'#a8642e')}for(const y of[6,28])m.loft([[y-1.8,12.6,12.6],[y,13.2,13.2],[y+1.8,12.6,12.6]],'#8f96b8',0,4);m.grid(20,1,(u,w)=>{const a=u*TAU;return[cos(a)*11*w,33.2,sin(a)*11*w,0,1,0]},'#d99a58');if(b){m.tube([[8,26,10],[13,20,4],[7,14,11]],.8,'#3a1c1c');m.tube([[13,20,4],[12,11,7]],.7,'#3a1c1c')}return m.done()};PROP.barrel=bar(0);PROP.barrel2=bar(1);
 m=new Mesh(1.4);m.grid(30,14,(u,w)=>{const a=u*TAU,t=w*PI,R=8*(1+.16*cos(3*(a-PI/2)))*sin(t)**.6;return[cos(a)*R,8+sin(a)*R,3.8*cos(t),cos(a)*sin(t),sin(a)*sin(t),cos(t)]},'#ffffff');m.box(0,3.4,0,3.1,3.2,4.1,'#26332c');PROP.onigiri=m.done();
 m=new Mesh(1.3);m.tube([[0,0,0],[0,2,0],[0,8,0]],w=>4.5+6.5*w**.6,'#e8283c',0,0,1,20);m.tube([[0,6.8,0],[0,8.6,0]],11.3,'#ffffff',0,0,1,20);m.ell(0,8.4,0,10.4,.8,10.4,'#ffcf6a');m.ell(3,9.2,4,3.4,.9,3.4,'#ffb08a');m.ell(-4,9.4,3,2.8,1.8,2.3,'#fff6e0');m.ell(-4,10.8,3.2,1.6,.7,1.5,'#ffa020');m.box(0,12,-6,4.4,5,.5,'#1f3a30');for(let i=0;i<6;i++)m.ell(sin(i*3)*4,9.5,-1+cos(i*5)*3,1,.5,1,'#5ad060');PROP.ramen=m.done();
 m=new Mesh(1.3);m.loft([[0,7,7],[2,9.4,9.4],[9,10.6,10.6],[15,8,8],[18,5.6,5.6],[19.5,6,6]],'#8a4a24');m.loft([[17.4,6.6,6.6],[19,7.2,7.2],[21,6,6],[22.4,1,1]],'#e8283c');m.loft([[15.4,7.6,7.6],[16.3,8,8],[17.2,7,7]],'#ffe9b0');m.quad([0,8.6,10.9],[6.4,0,0],[0,5.4,0],LAB.tare,9);PROP.tare=m.done();
 m=new Mesh();m.box(0,0,0,5,1.1,2.2,'#c27a3c');PROP.chip=m.done();
 /* 通行手形・お城のかぎ・ボスの持ち物 */m=new Mesh(1.2);m.box(0,9,0,8.6,10.6,1.3,'#c99652');m.quad([0,9,1.5],[7.6,0,0],[0,9.6,0],LAB.tegata,9);m.tube([[0,19,0],[-3,23,0],[0,26,0],[3,23,0],[0,19,0]],.8,'#d8402f');PROP.tegata=m.done();
 m=new Mesh(1.3);m.grid(24,8,(u,w)=>{const a=u*TAU,b=w*TAU,r=5.4+1.7*cos(b);return[cos(a)*r,18+sin(a)*r,1.7*sin(b),cos(a)*cos(b),sin(a)*cos(b),sin(b)]},'#ffd23e',0,4);m.tube([[0,12,0],[0,-4,0]],1.8,'#ffd23e',0,4,1,10);for(const y of[-3,1.4])m.box(3.6,y,0,3,1.3,1.1,'#ffd23e',4);PROP.kagi=m.done();
 m=new Mesh(1.3);m.tube([[-9,0,0],[12,0,0]],1.5,'#3a2420',0,0,1,10);for(let i=-3;i<=3;i++){const a=i*.34;m.tube([[10,0,0],[10+cos(a)*13,sin(a)*13,i*.3],[10+cos(a)*(30-abs(i)*1.6),sin(a)*(30-abs(i)*1.6),i*.3]],w=>5.2*sin((.12+.84*w)*PI)**.7+.2,i%2?'#f6f1e4':'#3a5a4a',0,0,.22,12)}m.ell(10,0,0,3,3,2,'#e0b03c',0,4);PROP.uchiwa=m.done();
 /* 小判 */m=new Mesh(1.3);m.grid(30,5,(u,w)=>{const a=u*TAU,t=w*PI;return[cos(a)*5.6*sin(t)**.5,9+sin(a)*8.6*sin(t)**.5,1.1*cos(t),cos(a)*.4,sin(a)*.4,cos(t)]},'#ffd23e',0,4);for(const z of[-1,1]){for(const y of[5.5,9,12.5])m.box(0,y,z*1.05,2.6,.35,.25,'#d89018')}PROP.coin=m.done();
 /* 刀 */m=new Mesh(1.3);const KL=42,C=t=>[7+t*KL,3.6*t*t,0];m.grid(8,18,(u,w)=>{const a=u*TAU,q=C(w),h=2.0*(1-max(0,w-.84)*6);return[q[0],q[1]+sin(a)*h,cos(a)*.55,0,sin(a),cos(a)]},'#eef3fa',0,4);m.grid(2,16,(u,w)=>{const q=C(w*.9);return[q[0],q[1]-1.9+u*.9,.58,0,0,1]},'#a9c4e8',0,4);m.tube([[-8,0,0],[6,0,0]],1.35,'#2b3a66',0,0,1,10);for(let i=0;i<5;i++)m.ell(-6+i*2.6,0,0,.75,1.5,1.5,'#e8d9a8');m.tube([[5.6,0,0],[6.8,0,0]],3.6,'#f0b63a',0,4,1,18);m.grid(18,1,(u,w)=>{const a=u*TAU;return[6.9,cos(a)*3.6*w,sin(a)*3.6*w,1,0,0]},'#f0b63a',0,4);m.grid(18,1,(u,w)=>{const a=u*TAU;return[5.5,cos(a)*3.6*w,sin(a)*3.6*w,-1,0,0]},'#f0b63a',0,4);PROP.katana=m.done();
 m=new Mesh();m.tube([[0,0,0],[13,0,0]],1.35,'#2b3a66',0,0,1,10);for(let i=0;i<4;i++)m.ell(3+i*2.8,0,0,.75,1.5,1.5,'#e8d9a8');PROP.hilt=m.done();
}
/* ========== 横丁 ========== */
const LEN=2260,LAB={},ZF=-100;let atlas,sprA,lights=[],chunks=[],farM;
const hash=n=>{const x=Math.sin(n*127.1)*43758.5;return x-Math.floor(x)};
const BF='"Yuji Boku","Hiragino Mincho ProN",serif';let FIRE=[],FIRE2=[],SPRAY=[],ST=0;
const DF='"Dela Gothic One","Hiragino Kaku Gothic StdN","Hiragino Sans",sans-serif';
function labels(){const c=mk(2048,2048),g=c.getContext('2d');let X=4,Y=4,RH=0;
 const put=(k,w,h,f)=>{if(X+w+4>2048){X=4;Y+=RH+6;RH=0}g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,w,h);g.clip();f(w,h);g.restore();LAB[k]=[(X+1)/2048,(Y+1)/2048,(X+w-1)/2048,(Y+h-1)/2048];X+=w+6;RH=Math.max(RH,h)};
 const T=(s,x,y,z,fill,st,sw=0,mw,ff=DF)=>{g.font=`400 ${z}px ${ff}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(st){g.strokeStyle=st;g.lineWidth=sw;g.strokeText(s,x,y,mw)}g.fillStyle=fill;g.fillText(s,x,y,mw)};
 const board=(k,s,w,h,bg,fg,ed,sz)=>put(k,w,h,()=>{g.fillStyle=ed;g.fillRect(0,0,w,h);g.fillStyle=bg;g.fillRect(6,6,w-12,h-12);T(s,w/2,h/2+2,sz||h*.62,fg,null,0,w-30)});
 const vert=(k,s,bg,fg,ed)=>put(k,96,s.length*84+28,(w,h)=>{g.fillStyle=ed;g.beginPath();g.roundRect(0,0,w,h,14);g.fill();g.fillStyle=bg;g.beginPath();g.roundRect(7,7,w-14,h-14,9);g.fill();[...s].forEach((q,i)=>{T(q,w/2,58+i*84,66,fg,ed,5)})});
 const ki=(k,s,w,h,o={})=>put(k,w,h,()=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,o.a??'#c99258');G.addColorStop(1,o.b??'#a8703c');g.fillStyle=G;g.fillRect(0,0,w,h);g.strokeStyle='#6a402022';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(0,h*(i+.5)/9);g.bezierCurveTo(w*.3,h*(i+.2)/9,w*.6,h*(i+.9)/9,w,h*(i+.5)/9);g.stroke()}g.strokeStyle='#4a2c1c';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);T(s,w/2,h/2+4,o.z??h*.72,o.f??'#2a1a18',null,0,w-40,BF)});
 ki('sg0','だんご',480,140);ki('sg1','ごふく',480,140);ki('sg2','そば処',480,140);ki('sg3','酒',480,140,{a:'#3a3a48',b:'#2a2a36',f:'#ffe2a0'});ki('sg4','ゆ',480,140,{a:'#35506e',b:'#26405c',f:'#fff6e0'});ki('sg5','米',480,140);ki('sg6','代官所',460,164,{a:'#f6ecd4',b:'#e6d6b4'});
 put('jin',100,160,(w,h)=>{g.fillStyle='#2c2630';g.fillRect(0,0,w,h);g.strokeStyle='#e0b03c';g.lineWidth=7;g.strokeRect(6,6,w-12,h-12);T('福',w/2,h/2+4,74,'#ffd75a',null,0,90,BF)});
 const mon=(k,bg,fg,s,z)=>put(k,120,140,(w,h)=>{g.clearRect(0,0,w,h);T(s,w/2,h/2+4,z,fg,null,0,w,BF)});mon('ldan','', '#2a1414','だ',112);mon('lsoba','','#2a1414','そ',112);mon('lsake','','#2a1414','酒',108);mon('lgo','','#2a1414','御',108);
 put('mon',140,140,(w,h)=>{g.clearRect(0,0,w,h);g.translate(w/2,h/2);g.fillStyle='#f3ecdc';g.beginPath();g.arc(0,0,66,0,TAU);g.fill();g.fillStyle='#3a4256';g.beginPath();g.arc(0,0,56,0,TAU);g.fill();g.fillStyle='#f3ecdc';for(let i=0;i<3;i++){g.save();g.rotate(i*TAU/3);g.beginPath();g.arc(0,-26,21,0,TAU);g.fill();g.restore()}});
 const noren=(k,s,bg,n)=>put(k,420,200,(w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#fff6e6';g.fillRect(0,h-20,w,7);T(s,w/2,h*.50,130,'#fff6e6',null,0,w-40,BF);for(let i=1;i<n;i++)g.clearRect(w*i/n-2,54,5,h)});noren('n0','だんご','#b8432f',4);noren('n1','呉服','#5a3a7a',4);noren('n2','そば','#27508c',4);noren('n3','酒','#2f5a48',4);noren('n4','ゆ','#2a5aa6',4);noren('n5','こめ','#8a5a24',4);
 const nb=(k,s,bg,fg,e)=>put(k,110,440,(w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=e;g.fillRect(0,0,w,20);g.fillRect(0,h-20,w,20);[...s].forEach((q,i)=>T(q,w/2,h/2+(i-(s.length-1)/2)*(s.length>2?112:130)+4,98,fg,null,0,w,BF))});nb('nb0','お茶','#4a8a5a','#fff6e0','#e0c05a');nb('nb1','大入','#d8402f','#fff6e0','#e0b03c');nb('nb2','御用','#3a2a5a','#fff6e0','#e0b03c');
 put('nobori',360,180,(w,h)=>{g.fillStyle='#d8402f';g.fillRect(0,0,w,h);g.fillStyle='#ffd75a';g.fillRect(0,0,w,14);g.fillRect(0,h-14,w,14);T('大入り',w/2,h/2+4,104,'#fff6e0',null,0,w-20,BF)});put('tare',150,128,(w,h)=>{g.fillStyle='#fff6e0';g.fillRect(0,0,w,h);T('タレ',w/2,h/2+4,76,'#c8182c',null,0,w,BF)});
 /* 山道とお城の 看板・旗・ふすま絵 */
 ki('mtoge','とうげ',300,84);ki('mshiro','お城',300,84);ki('sgc','茶屋',480,140);ki('sgo','大手門',380,150,{a:'#f6ecd4',b:'#e6d6b4'});nb('nb3','天狗','#2f6a4a','#fff6e0','#e0b03c');nb('nb4','鬼','#8a1420','#ffe2a0','#1d1418');noren('n6','御殿','#3a2a5a',4);mon('loni','','#a01c20','鬼',108);
 put('tegata',150,190,(w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#e8bf80');G.addColorStop(1,'#c99652');g.fillStyle=G;g.fillRect(0,0,w,h);T('手',w/2,62,84,'#3a1c14',null,0,w,BF);T('形',w/2,138,84,'#3a1c14',null,0,w,BF)});
 const kin=(k,seed)=>put(k,220,470,(w,h)=>{const G=g.createLinearGradient(0,0,w*.4,h);G.addColorStop(0,'#f2cf6a');G.addColorStop(.5,'#dba93c');G.addColorStop(1,'#c48a2a');g.fillStyle=G;g.fillRect(0,0,w,h);g.strokeStyle='#fff0b455';g.lineWidth=2;for(let i=1;i<5;i++){g.beginPath();g.moveTo(0,h*i/5);g.lineTo(w,h*i/5);g.stroke()}g.strokeRect(1,1,w-2,h-2);
  g.fillStyle='#f8e2a0';for(let i=0;i<9;i++){const x=w*hash(i+seed),y=h*(.12+.8*hash(i*3+seed));for(let j=0;j<4;j++){g.beginPath();g.ellipse(x+j*26-40,y+(j%2)*9,30,13,0,0,TAU);g.fill()}}
  if(seed===1){g.strokeStyle='#4a2c1c';g.lineWidth=26;g.lineCap='round';g.beginPath();g.moveTo(w*.9,h);g.bezierCurveTo(w*.5,h*.8,w*.9,h*.55,w*.3,h*.30);g.stroke();g.lineWidth=13;g.beginPath();g.moveTo(w*.62,h*.55);g.quadraticCurveTo(w*.3,h*.55,w*.05,h*.62);g.stroke();for(const[x,y,r]of[[.25,.24,58],[.62,.33,54],[.12,.58,46],[.75,.60,48],[.45,.12,40]]){g.fillStyle='#1f5a44';g.beginPath();g.ellipse(x*w,y*h,r,r*.5,0,0,TAU);g.fill();g.fillStyle='#3f8a5e';g.beginPath();g.ellipse(x*w-4,y*h-7,r*.8,r*.32,0,0,TAU);g.fill()}}
  else if(seed===2){g.fillStyle='#d8352c';g.beginPath();g.arc(w*.5,h*.27,62,0,TAU);g.fill();g.fillStyle='#3a5a9a';for(let i=0;i<4;i++){g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=10)g.lineTo(x,h*(.66+i*.09)+16*Math.sin(x*.045+i*2));g.lineTo(w,h);g.fillStyle=['#5a82c0','#3f66a8','#2c4c8c','#1f376c'][i];g.fill();g.strokeStyle='#fff6e0';g.lineWidth=4;g.stroke()}}
  else{for(const[x,y,z]of[[.30,.66,1.1],[.68,.44,.9]]){g.save();g.translate(x*w,y*h);g.scale(z,z);g.strokeStyle='#2a2430';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-6,40);g.lineTo(-10,112);g.moveTo(8,40);g.lineTo(6,112);g.stroke();g.fillStyle='#fffaf0';g.beginPath();g.ellipse(0,10,40,28,-.3,0,TAU);g.fill();g.fillStyle='#22222e';g.beginPath();g.ellipse(-36,26,20,12,.5,0,TAU);g.fill();g.strokeStyle='#fffaf0';g.lineWidth=13;g.beginPath();g.moveTo(28,-4);g.quadraticCurveTo(62,-34,34,-76);g.stroke();g.strokeStyle='#22222e';g.lineWidth=6;g.beginPath();g.moveTo(36,-82);g.lineTo(62,-76);g.stroke();g.fillStyle='#d8352c';g.beginPath();g.arc(32,-88,8,0,TAU);g.fill();g.restore()}}});kin('kin0',1);kin('kin1',2);kin('kin2',3);
 put('oni',300,470,(w,h)=>{g.fillStyle='#8a1420';g.fillRect(0,0,w,h);g.fillStyle='#f0d9a0';g.fillRect(20,34,w-40,h-68);T('鬼',w/2,h/2+6,250,'#1d1418',null,0,w,BF)});
 atlas=texC(c);
 // エフェクト
 const e=mk(1024,1024),q=e.getContext('2d');const cell=(k,i,w,f)=>{const x=(i%4)*256,y=(i>>2)*256;q.save();q.beginPath();q.rect(x,y,w*256,256);q.clip();q.translate(x+w*128,y+128);f();q.restore();LAB[k]=[(x+2)/1024,(y+2)/1024,(x+w*256-2)/1024,(y+254)/1024]};
 cell('star',0,1,()=>{const s=(n,R,r,c)=>{q.fillStyle=c;q.beginPath();for(let i=0;i<n*2;i++){const a=i/n*PI,d=i%2?r:R*(.72+.28*hash(i*3.3));q.lineTo(cos(a)*d,sin(a)*d)}q.fill()};s(11,124,52,'#ff7a1e');s(11,104,46,'#ffd23e');s(11,78,40,'#fffdf0')});
 cell('puff',1,1,()=>{for(const[c,r]of[['#8a78b0',0],['#d8c8ea',-8],['#fff6ff',-20]]){q.fillStyle=c;q.beginPath();for(const[x,y,z]of[[-42,16,46],[38,20,50],[0,-22,58],[-10,34,44]]){q.moveTo(x+z+r,y+r);q.arc(x+r*.4,y+r*.8,max(4,z+r),0,TAU)}q.fill()}});
 cell('ring',2,1,()=>{const G=q.createRadialGradient(0,0,70,0,0,126);G.addColorStop(0,'#fff0');G.addColorStop(.7,'#ffffff');G.addColorStop(.86,'#ffffff');G.addColorStop(1,'#fff0');q.fillStyle=G;q.fillRect(-128,-128,256,256)});
 cell('glow',3,1,()=>{const G=q.createRadialGradient(0,0,0,0,0,126);G.addColorStop(0,'#ffff');G.addColorStop(.3,'#fff8');G.addColorStop(1,'#fff0');q.fillStyle=G;q.fillRect(-128,-128,256,256)});
 cell('sweep',4,1,()=>{const G=q.createLinearGradient(-128,0,128,0);G.addColorStop(0,'#fff0');G.addColorStop(1,'#ffff');q.fillStyle=G;q.fillRect(-128,-128,256,256);q.globalCompositeOperation='destination-in';const V=q.createLinearGradient(0,-128,0,128);V.addColorStop(0,'#000f');V.addColorStop(.45,'#000c');V.addColorStop(1,'#0000');q.fillStyle=V;q.fillRect(-128,-128,256,256)});
 cell('bang',5,1,()=>{q.fillStyle='#2a1030';q.beginPath();q.roundRect(-34,-116,68,160,30);q.arc(0,84,38,0,TAU);q.fill();q.fillStyle='#ffe14a';q.beginPath();q.moveTo(-22,-104);q.lineTo(22,-104);q.lineTo(12,34);q.lineTo(-12,34);q.fill();q.beginPath();q.arc(0,84,24,0,TAU);q.fill()});
 cell('line',6,1,()=>{const G=q.createLinearGradient(-120,0,120,0);G.addColorStop(0,'#fff0');G.addColorStop(.5,'#ffff');G.addColorStop(1,'#fff0');q.fillStyle=G;q.beginPath();q.moveTo(-124,0);q.lineTo(0,-12);q.lineTo(124,0);q.lineTo(0,12);q.fill()});
 cell('petal',7,1,()=>{q.fillStyle='#ffc0d4';q.beginPath();q.moveTo(0,-96);q.bezierCurveTo(70,-60,76,50,0,104);q.bezierCurveTo(-76,50,-70,-60,0,-96);q.fill();q.fillStyle='#ffe4ec';q.beginPath();q.ellipse(-8,10,22,62,0,0,TAU);q.fill()});
 const word=(k,i,s,f,o,z)=>cell(k,i,2,()=>{q.rotate(-.07);q.font=`400 ${z*1.12}px ${BF}`;q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';for(const[w,c]of[[36,'#2a1620'],[15,'#fff6e0']]){q.lineWidth=w;q.strokeStyle=c;q.strokeText(s,0,4,430)}q.fillStyle=f;q.fillText(s,0,4,430)});
 word('ドカッ',8,'ドカッ','#e8301e',0,122);word('バキッ',10,'バキッ','#f0701a',0,122);word('ズドーン',12,'ズドーン','#e8301e',0,104);word('ボコッ',14,'ボコッ','#f0a01a',0,122);
 sprA=texC(e);
 const t=mk(1024,512),h=t.getContext('2d');const W2=(k,i,s,f)=>{const x=(i%2)*512,y=(i>>1)*128;h.font=`400 64px ${DF}`;h.textAlign='center';h.textBaseline='middle';h.lineJoin='round';h.lineWidth=18;h.strokeStyle='#2a1030';h.strokeText(s,x+256,y+66,470);h.fillStyle=f;h.fillText(s,x+256,y+66,470);LAB[k]=[x/1024,y/512,(x+512)/1024,(y+128)/512]};
 ['かいふく','まんぷく！','+500','かなぼう','のぼり'].forEach((s,i)=>W2(s,i,s,['#8affa0','#8affa0','#ffe14a','#ffffff','#ffffff'][i]));{const X=0,Y=384;h.fillStyle='#2a1620';h.beginPath();h.roundRect(X+6,Y+4,500,98,46);h.fill();h.beginPath();h.moveTo(X+226,Y+94);h.lineTo(X+256,Y+127);h.lineTo(X+290,Y+94);h.fill();h.fillStyle='#fffaf0';h.beginPath();h.roundRect(X+12,Y+10,488,86,40);h.fill();h.beginPath();h.moveTo(X+236,Y+92);h.lineTo(X+256,Y+117);h.lineTo(X+280,Y+92);h.fill();h.fillStyle='#2a1620';h.font=`400 58px ${BF}`;h.fillText('おすべりいたす！',X+256,Y+55,460);LAB.say=[X/1024,Y/512,(X+512)/1024,(Y+128)/512]}LAB.T=texC(t);
}
/* 山道とお城の、いちばん遠く */
function farOf(st){const f=new Mesh(),F=u=>{const s=abs(u*2-1),y=300*(1/(1+(s*2.3)**1.55)-.17)/.83;return max(0,min(y,262+5*sin(u*140)))};
 const fuji=(cx,k,col,dy=0)=>{f.grid(90,16,(u,w)=>[(u*2-1)*560*k+cx,F(u)*k*(1-w)-10+dy,-1300,0,0,1],col,0,10);f.grid(90,6,(u,w)=>{const y=F(u),b=178+16*sin(u*95)+12*sin(u*210+1);return[(u*2-1)*560*k+cx,(y>b?lerp(y,b,w):y)*k+dy,-1296,0,0,1]},'#ffffff',0,10)};
 const yama=(z,c,a,k,b=0)=>f.grid(140,2,(u,w)=>{const x=lerp(-900,900,u);return[x,lerp(20+b+a+a*.5*sin(x*.011*k+k)+a*.3*sin(x*.027*k),-160,w),z,0,0,1]},c,0,10);
 const siro=(cx,cz,S,y0,n=4)=>{const WH='#fff4e2',RF='#4c5674';f.grid(4,5,(u,w)=>{const a=(u+.125)*TAU,r=lerp(74,108,w**1.6)*S;return[cx+cos(a)*r*1.35,y0+lerp(70,-20,w)*S,cz+sin(a)*r,cos(a),.2,sin(a)]},'#8d8894',0,10);let y=70;for(let i=0;i<n;i++){const w=78-i*(68/n),h=26-i*2;f.box(cx,y0+(y+h/2)*S,cz,w*S,h/2*S,w*.6*S,WH,10);for(let k=-2;k<3;k++)f.box(cx+k*w*.34*S,y0+(y+h*.5)*S,cz+(w*.6+.6)*S,2.6*S,4.6*S,.4,st===2?'#ffcf7a':'#3d4560',10);f.grid(20,3,(u,q)=>{const t=u*2-1;return[cx+t*lerp(w*.84,w*1.30,q)*S,y0+(y+h+15-17*q+6*abs(t)**4*q)*S,cz+lerp(w*.3,w*.86,q)*S,0,1,.5]},RF,0,10);if(i%2===0)f.grid(2,1,(u,q)=>{const t=u*2-1;return[cx+t*w*.38*S,y0+lerp(y+h+2+20*(1-abs(t)),y+h+1,q)*S,cz+w*.80*S,0,0,1]},WH,0,10);y+=h+13}f.tube([[cx-26*S,y0+(y+5)*S,cz],[cx+26*S,y0+(y+5)*S,cz]],3.4*S,RF,0,10,1,6);for(const s of[-1,1])f.tube([[cx+s*24*S,y0+(y+5)*S,cz],[cx+s*28*S,y0+(y+14)*S,cz],[cx+s*23*S,y0+(y+20)*S,cz]],w=>4*S*(1-w*.7),'#ffd23e',0,10,1,6)};
 if(st===1){fuji(-120,1.05,'#7f9fd0',10);yama(-1220,'#9cc0c8',70,1.2,30);siro(215,-1090,.62,104);yama(-1060,'#7fae9a',56,1.9,8);yama(-960,'#6a9f78',40,2.7,-6)}
 else{yama(-1240,'#5a4a78',80,1.3,10);siro(40,-820,1.28,20,5);yama(-780,'#3f3a5e',26,2.3,-10)}
 return f.done()}
/* st: 0=町 1=山道 2=お城 */
function buildStreet(st=0){const C=[];lights=[];FIRE=[];FIRE2=[];SPRAY=[];const M=x=>{const i=clamp(floor((x+100)/220),0,11);return C[i]||(C[i]=new Mesh())};
 const li=(x,c,i,w=46)=>lights.push([x,hex(c),i,w]),B=(x,y,z,a,b,c,col,mat=0)=>M(x).box(x,y,z,a,b,c,col,mat);
 const W1='#7a4e32',W2='#5c3826',W3='#9a6a42',PL='#f3e8d2',TL='#56607c',TD='#454d68',LT='#ffcf7a';
 const lantern=(x,y,z=ZF+13,c='#ff5a34',s=1,k)=>{const m=M(x),seg=14;m.grid(seg,12,(u,w)=>{const a=u*TAU,t=w*PI,R=5.2*s*sin(t)**.55*(1+.05*cos(w*PI*12));return[x+cos(a)*R,y-6.6*s*cos(t),z+sin(a)*R,cos(a),-cos(t)*.6,sin(a)]},c,0,1);for(const d of[-6.4,6.4])m.tube([[x,y+d*s-.7,z],[x,y+d*s+.7,z]],2.9*s,'#2a1a1c',0,0,1,10);m.tube([[x,y+7*s,z],[x,y+11*s,z]],.35,'#2a1a1c',0,0,1,4);if(k)m.quad([x,y,z+5.35*s],[3.3*s,0,0],[0,3.9*s,0],LAB[k],9);li(x,'#ffae5a',.42,24)};
 const noren=(k,x,y,w,h,z=ZF+6)=>{M(x).quad([x,y-h/2,z],[w/2,0,0],[0,h/2,0],LAB[k],7,10);M(x).tube([[x-w/2-3,y,z],[x+w/2+3,y,z]],.9,'#c89a5a')};
 /* 瓦の屋根: 奥の高い所から手前の軒へ。x0..x1 */
 const roof=(x0,x1,yt,zt,yb,zb,c=TL,d=TD,st=7.4)=>{const n=Math.round((x1-x0)/st),f=t=>[lerp(yt,yb,t)-sin(t*PI)*(yt-yb)*.10,lerp(zt,zb,t)],cx=(x0+x1)/2;
  M(cx).grid(2,7,(u,w)=>{const[y,z]=f(w);return[lerp(x0,x1,u),y,z,0,1,.6]},d);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n);M(cx).grid(6,7,(u,w)=>{const a=u*PI,[y,z]=f(w);return[x+cos(a)*1.7,y+sin(a)*1.7,z+sin(a)*.6,cos(a),sin(a),.4]},c);const[y,z]=f(1);M(cx).ell(x,y+.2,z+.6,1.9,1.9,.9,'#7d88a8')}
  for(const t of[.3,.55,.8]){const[y,z]=f(t);M(cx).box(cx,y+.5,z,(x1-x0)/2,.35,.5,c)}B(cx,f(1)[0]-1.5,f(1)[1]-1,(x1-x0)/2+.5,1,1.4,W2);M(cx).tube([[x0-1,yt+1,zt],[x1+1,yt+1,zt]],3,c,0,0,1,10);for(const x of[x0-1,x1+1])M(cx).ell(x,yt+2,zt,2.4,4.4,4.4,'#7d88a8')};
 const post=(x,y0,y1,z,r=2,c=W2)=>B(x,(y0+y1)/2,z,r,(y1-y0)/2,r,c,5);
 const lattice=(x0,x1,y0,y1,z,st=5,c=W2,lit=LT)=>{const cx=(x0+x1)/2,w=(x1-x0)/2,cy=(y0+y1)/2,h=(y1-y0)/2;B(cx,cy,z-2,w,h,.5,lit,1);for(let x=x0+st/2;x<x1;x+=st)B(x,cy,z,.75,h,.8,c);for(const y of[y0,cy,y1])B(cx,y,z+.4,w+1,1,1.1,c)};
 /* 町家: 1階は店、2階は格子窓、大きな瓦屋根 */
 const shop=(x,w,o)=>{const x1=x+w,c=x+w/2,h=o.h??136,wall=o.wall??PL,z2=ZF-16;
  B(c,h/2+30,z2-26,w/2-1,h/2-30,26,wall);B(c,30,ZF-52,w/2-1,42,1,'#c9854a');for(const q of[x+2,x1-2])B(q,36,ZF-24,2,38,26,W1,5);B(c,1.5,ZF-24,w/2,2,26,W3,5);
  /* 2階 */const n=o.win??2;for(let i=0;i<n;i++){const q=x+w*(i+.5)/n,k=w/n*.33;lattice(q-k,q+k,98,h-10,z2+1.6,4.2,W2,o.lit2?LT:'#8a6a4a')}for(const q of[x+2,x1-2])post(q,84,h,z2+1,2);B(c,h-3,z2+1,w/2,2.4,2,W2,5);B(c,93,z2+1,w/2,1.6,1.6,W2,5);
  roof(x-7,x1+7,h+38,z2-26,h-1,ZF+12,o.tc??TL,o.td??TD);roof(x-3,x1+3,93,z2,76,ZF+19,o.tc??TL,o.td??TD);
  /* 1階 */for(const q of[x+2.5,c+(o.dp??0),x1-2.5])post(q,0,77,ZF+.5,2.3);B(c,72,ZF+1,w/2,3.4,2.6,W1,5);
  const d=o.door??.68,dx=x+w*d,dw=o.dw??21;B(dx,35,ZF-22,dw,34,.6,'#ffcb82',1);noren(o.n,dx,68,dw*2,o.nh??22,ZF+5);li(dx,'#ffb060',.85,36);
  const a=x+6,b=dx-dw-3;if(b-a>16){B((a+b)/2,10,ZF-1,(b-a)/2,10,2.2,W1,5);if(o.goods)o.goods(a,b);else lattice(a,b,22,64,ZF,5)}const a2=dx+dw+3,b2=x1-6;if(b2-a2>12){B((a2+b2)/2,10,ZF-1,(b2-a2)/2,10,2.2,W1,5);lattice(a2,b2,22,64,ZF,5)}
  if(o.sg){const q=x+w*(o.sx??.36),sw=o.sw??62;B(q,88,ZF+20,sw/2+2,10.5,1.6,W2);M(q).quad([q,88,ZF+22],[sw/2,0,0],[0,9,0],LAB[o.sg],9);li(q,'#ffd08a',.22,26)}
  for(let i=0;i<(o.la??2);i++)lantern(x+14+i*((w-28)/Math.max(1,(o.la??2)-1)),62,ZF+18,o.lc??'#ff5a34',1,o.lk)};
 /* 売り物だな */
 const shelf=(a,b,f)=>{for(let j=0;j<2;j++){const z=ZF+2+(1-j)*9,y=20+j*11;B((a+b)/2,y,z,(b-a)/2,1,5,W3,5);B((a+b)/2,y-5,z-3,(b-a)/2,4.5,1,W1,5);for(let x=a+5;x<b-3;x+=9)f(x,y+1,z,j)}B((a+b)/2,46,ZF-22,(b-a)/2,18,1,'#ffc27a',1)};
 const dango=(a,b)=>shelf(a,b,(x,y,z)=>{const c=['#ffb3c7','#fffaf0','#a8d47c'];for(let i=0;i<3;i++)M(x).ell(x,y+2.4+i*3.9,z,2.3,2.2,2.3,c[i]);M(x).tube([[x,y,z],[x,y+13,z]],.35,'#d8b070',0,0,1,4)});
 const soba=(a,b)=>shelf(a,b,(x,y,z)=>{M(x).tube([[x,y,z],[x,y+5,z]],w=>2.4+1.6*w,'#c8352c',0,0,1,12);M(x).ell(x,y+5,z,3.8,.8,3.8,'#f4d8a0')});
 const cloth=(a,b)=>{for(let x=a+7,i=0;x<b-3;x+=13,i++){const c=['#d8435a','#3a72b6','#e0a93c','#5aa06a','#8a5ab8'][i%5];M(x).grid(4,8,(u,w)=>[x-5+u*10,62-w*34,ZF+4+1.2*sin(u*9+i),0,0,1],c);for(let k=0;k<4;k++)B(x,57-k*8,ZF+5.4,5,.9,.3,'#fff3dc');B(x,20,ZF+6,5,3,5,c);B(x,26,ZF+5,5,2.4,4,['#fff','#e8c05a','#d8435a'][i%3])}M(a).tube([[a,62.5,ZF+4],[b,62.5,ZF+4]],.8,W3)};
 const sake=(a,b)=>{for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){const x=(a+b)/2+(i-(2-j)/2)*15,y=7+j*12.5;M(x).tube([[x,y-6,ZF+10],[x,y+6,ZF+10]],6.8,'#f2e2bc',0,0,1,16);M(x).ell(x,y+6,ZF+10,6.6,.6,6.6,'#d8bf8a');M(x).tube([[x,y-2.6,ZF+10],[x,y+2.6,ZF+10]],6.95,j%2?'#c8352c':'#2f5aa8',0,0,1,16)}};
 const rice=(a,b)=>{for(let j=0;j<2;j++)for(let i=0;i<3-j;i++){const x=a+12+i*14+j*7,y=6+j*11;M(x).tube([[x,y,ZF+4],[x,y,ZF+19]],6.2,'#e3c078',0,0,1,14);M(x).ell(x,y,ZF+19,6,6,1.2,'#f0d596');for(const z of[ZF+8,ZF+15])M(x).tube([[x,y,z],[x,y,z+1.2]],6.6,'#b08a46',0,0,1,14)}};
 /* 土蔵: 白かべ、なまこ壁、黒い屋根 */
 const kura=(x,w,h=104)=>{const c=x+w/2;B(c,h/2,ZF-34,w/2-2,h/2,34,'#fbf6ea');M(c).grid(1,1,(u,q)=>[lerp(x+2,x+w-2,u),lerp(38,0,q),ZF+.6,0,0,1],'#47505f',0,6);B(c,38,ZF+1,w/2-2,1.4,1.4,'#fbf6ea');B(c,h-8,ZF+1,w/2-1,2.4,2,'#e4dccb');roof(x-5,x+w+5,h+36,ZF-34,h-2,ZF+12,'#4c566e','#39415a');
  B(c,h*.62,ZF+2,11,12,2.4,'#e4dccb');B(c,h*.62,ZF+4,7,8.5,1,'#3a3238');for(const s of[-1,1])B(c+s*15,h*.62,ZF+4.5,4.4,12,1.6,'#fbf6ea');for(let i=-1;i<2;i++)B(c+i*4,h*.62,ZF+5,.6,8.5,.5,'#8a8a90');M(c).quad([c,h+13,ZF-7],[9,0,0],[0,9,0],LAB.mon,9)};
 const fence=(x,w,z=ZF-6,h=46)=>{const n=Math.round(w/8);for(let i=0;i<n;i++)B(x+4+i*8,h/2,z,3.8,h/2,.8,i%3?W3:'#8c5e3a',5);B(x+w/2,h,z,w/2,1.4,2.6,W2);B(x+w/2,h*.3,z+1.2,w/2,1.2,.6,W2)};
 const sakura=(x,z,s=1,c=['#ffc4d6','#ffa9c4','#ffe0ea'])=>{const m=M(x);m.tube([[x,0,z],[x+3*s,26*s,z],[x-2*s,50*s,z-2],[x+4*s,76*s,z]],w=>(6.4-3.6*w)*s,'#5a3a34',0,0,1,10);for(const[a,b,d]of[[-26,78,4],[28,84,-6],[10,100,2]])m.tube([[x,46*s,z],[x+a*.5*s,62*s,z+d],[x+a*s,b*s,z+d]],w=>(3.2-2.2*w)*s,'#5a3a34',0,0,1,7);for(let i=0;i<26;i++){const a=i*2.4,q=sqrt(i/26);m.ell(x+cos(a)*q*44*s,(88+sin(a)*q*26+6*hash(i+x))*s,z+(hash(i*3+x)-.5)*30*s,(12+6*hash(i))*s,(9+4*hash(i+2))*s,11*s,c[i%3])}};
 const pine=(x,z,s=1)=>{const m=M(x);m.tube([[x,0,z],[x-6*s,28*s,z],[x+8*s,58*s,z],[x+2*s,92*s,z]],w=>(5.6-3*w)*s,'#6a4430',0,0,1,10);for(const[a,y,r]of[[-22,44,17],[24,60,19],[-16,76,16],[10,92,18],[2,106,12]]){for(let i=0;i<5;i++)m.ell(x+(a+(i-2)*r*.5)*s,(y+(i%2)*2)*s,z+(i%3-1)*6*s,r*.52*s,5*s,9*s,i%2?'#3f7a4c':'#4f9058')}};
 const yanagi=(x,z)=>{const m=M(x);m.tube([[x,0,z],[x+4,34,z],[x-2,70,z]],w=>5-2*w,'#6a4a38',0,0,1,10);for(let i=0;i<22;i++){const a=i/22*TAU,r=17+9*hash(i),l=44+26*hash(i*3);m.tube([[x-2,72,z],[x+cos(a)*r*.7,86,z+sin(a)*r*.5],[x+cos(a)*r*1.2,74,z+sin(a)*r*.7],[x+cos(a)*r*1.35,78-l,z+sin(a)*r*.8]],w=>1.8*(1.1-.6*w),i%2?'#8fbf5a':'#6fa64c',0,0,1,5)}};
 /* 火の見やぐら */
 const yagura=x=>{const z=ZF-30;for(const s of[-1,1])for(const t of[-1,1])M(x).tube([[x+s*19,0,z+t*14],[x+s*10,176,z+t*8]],2.4,W2,0,0,1,7);for(const y of[40,84,128])for(const t of[-1,1]){const k=19-9*y/176;M(x).tube([[x-k,y,z+t*(14-6*y/176)],[x+k,y,z+t*(14-6*y/176)]],1.3,W1,0,0,1,6);M(x).tube([[x-k,y-36,z+t*12],[x+k,y,z+t*11]],1,W1,0,0,1,6)}B(x,150,z,16,1.6,13,W3,5);for(let i=0;i<5;i++)B(x-14+i*7,158,z+13,.8,8,.8,W1);B(x,166,z+13,16,1,1,W1);roof(x-19,x+19,198,z,180,z+20,TL,TD);roof(x-19,x+19,198,z,180,z-18,TL,TD);M(x).loft([[161,5.4,5.4,x],[166,4.8,4.8,x],[171,2.6,2.6,x],[172,.3,.3,x]].map(r=>[r[0],r[1],r[2],r[3]]),'#c89a3a',0,4);{const v=M(x).v;for(let i=v.length-27*10*STR;i<v.length;i+=STR)v[i+2]+=z+4}lantern(x+13,140,z+16,'#ffd79a')};
 const torii=(x,z,s=1)=>{const R='#d8402f',m=M(x);for(const d of[-1,1]){m.tube([[x+d*34*s,0,z],[x+d*31*s,100*s,z]],4.6*s,R,0,0,1,16);m.tube([[x+d*34*s,0,z],[x+d*34*s,9*s,z]],5.6*s,'#2c2630',0,0,1,16)}B(x,76*s,z,41*s,3*s,3*s,R);m.tube([0,.25,.5,.75,1].map(t=>[x+(t*2-1)*52*s,(101+6*(t*2-1)**2)*s,z]),4.2*s,R,0,0,1.1,8);m.tube([0,.25,.5,.75,1].map(t=>[x+(t*2-1)*56*s,(107+7*(t*2-1)**2)*s,z]),3.4*s,'#2c2630',0,0,1,8);B(x,89*s,z+1,7*s,10*s,2.6*s,'#2c2630');m.quad([x,89*s,z+4*s],[5*s,0,0],[0,8*s,0],LAB.jin,9);m.tube([[x-29*s,74*s,z+5],[x-12*s,67*s,z+6],[x+12*s,67*s,z+6],[x+29*s,74*s,z+5]],w=>(2+2*sin(w*PI))*s,'#e8cf96',0,0,1,9);for(let i=-1;i<2;i++)for(let k=0;k<2;k++)B(x+i*15*s+k*2.6*s,(58-k*3)*s,z+6,1.5*s,4*s,.4,'#ffffff')};
 const ishi=(x,z)=>{B(x,3,z,8,3,7,'#9a98a0');M(x).tube([[x,6,z],[x,24,z]],3.2,'#b0aeb4',0,0,1,10);B(x,26,z,7,2,7,'#9a98a0');B(x,33,z,5,5,5,'#ffd98a',1);for(const s of[-1,1])for(const t of[-1,1])B(x+s*5,33,z+t*5,1.1,5,1.1,'#9a98a0');M(x).grid(4,3,(u,w)=>{const a=(u+.125)*TAU,r=12*(1-w)**1.3+.3;return[x+cos(a)*r,38+w*10,z+sin(a)*r,cos(a),.8,sin(a)]},'#a8a6ae');M(x).ell(x,49,z,2,2.6,2,'#b0aeb4');li(x,'#ffd08a',.5,26)};
 const toro=x=>{post(x,0,54,ZF+22,1.6);B(x,58,ZF+22,7,8,6,'#fff0c0',1);for(const s of[-1,1]){B(x+s*6.6,58,ZF+28,.8,8,.8,W2);B(x,58+s*8,ZF+22,8,1,7,W2)}B(x,58,ZF+28.3,.6,8,.5,W2);roof(x-10,x+10,74,ZF+22,67,ZF+31,TL,TD,5);roof(x-10,x+10,74,ZF+22,67,ZF+13,TL,TD,5);li(x,'#ffdf9a',.7,40)};
 const oke=(x,z)=>{const t=(a,y)=>{M(x).tube([[a,y,z],[a,y+9,z]],w=>4.6+.5*w,'#c89a5e',0,0,1,14);M(x).tube([[a,y+2,z],[a,y+3,z]],5,'#7a5a3a',0,0,1,14);M(x).tube([[a,y+6.4,z],[a,y+7.4,z]],5.3,'#7a5a3a',0,0,1,14);M(x).ell(a,y+9,z,4.8,.3,4.8,'#6aa8c8')};t(x-11,0);t(x,0);t(x+11,0);t(x-5.5,10);t(x+5.5,10);t(x,20)};
 const bench=(x,z)=>{B(x,11,z,24,1.4,8,'#c8352c');B(x,12.6,z,24,.3,8,'#e0453a');for(const s of[-1,1])B(x+s*20,5,z,1.4,5,6,W2);for(let i=0;i<3;i++)M(x).ell(x-12+i*3.6,14.6,z,1.9,1.9,1.9,['#ffb3c7','#fffaf0','#a8d47c'][i]);B(x-8,13.2,z,8,.4,3,'#f4ead0');M(x).tube([[x+8,13,z],[x+8,16.5,z]],1.9,'#4a7a5a',0,0,1,10)};
 const kasa=(x,z)=>{M(x).tube([[x,0,z],[x,72,z]],1.3,W3);M(x).grid(16,4,(u,w)=>{const a=u*TAU,r=34*w;return[x+cos(a)*r,74-10*w**1.5,z+sin(a)*r*.8,cos(a)*.3,1,sin(a)*.3]},'#d8402f');M(x).grid(16,1,(u,w)=>{const a=u*TAU,r=lerp(25,29,w);return[x+cos(a)*r,74.4-10*(r/34)**1.5,z+sin(a)*r*.8,cos(a)*.3,1,sin(a)*.3]},'#fff3dc');M(x).ell(x,75,z,2.4,2.4,2.4,'#e0b03c')};
 const nobori=(x,k,z=ZF+20)=>{M(x).tube([[x,0,z],[x,98,z]],1,'#e8d8b0',0,0,1,6);M(x).tube([[x,95,z],[x+17,95,z]],.7,'#e8d8b0',0,0,1,5);M(x).quad([x+9,60,z],[8,0,0],[0,34,0],LAB[k],7,10)};
 const ido=(x,z)=>{M(x).tube([[x,0,z],[x,17,z]],13,'#8f8c94',0,0,1,16);M(x).ell(x,17,z,11,.5,11,'#2a3440');for(const s of[-1,1])post(x+s*13,0,56,z,1.5);roof(x-20,x+20,70,z,56,z+15,'#a8824c','#8a6636',6);roof(x-20,x+20,70,z,56,z-15,'#a8824c','#8a6636',6);M(x).tube([[x-13,50,z],[x+13,50,z]],1.5,W1);M(x).tube([[x,50,z],[x,28,z]],.4,'#e8d8b0');M(x).tube([[x,22,z],[x,29,z]],4,'#c89a5e',0,0,1,12)};
 const wall=(x,w,z=ZF-4,h=58)=>{const c=x+w/2;B(c,h/2,z,w/2,h/2,5,'#fbf6ea');B(c,8,z+1,w/2,8,5,'#8a8890');for(let i=1;i<4;i++)B(c,h*.32+i*8,z+5.2,w/2,.6,.3,'#d8cfbc');roof(x,x+w,h+15,z,h,z+13,'#4c566e','#39415a');roof(x,x+w,h+15,z,h,z-13,'#4c566e','#39415a')};
 if(st===0){/* ===== 一の巻 町 ===== */
 /* ならび */
 kura(-96,86,110);shop(-8,176,{h:132,win:2,sg:'sg0',n:'n0',goods:dango,la:3,lk:'ldan',door:.70});
 sakura(200,ZF-26,1.02);ido(212,ZF+2);fence(168,80,ZF-44);
 shop(250,164,{h:138,win:3,sg:'sg1',n:'n1',goods:cloth,la:2,lc:'#ffd79a',door:.72,wall:'#e9d3ae',tc:'#6a5a5e',td:'#54464c'});
 kura(418,92,118);toro(414);
 shop(516,168,{h:130,win:2,sg:'sg2',n:'n2',goods:soba,la:3,lk:'lsoba',door:.68,lit2:1});
 yanagi(700,ZF-2);yagura(736);fence(684,112,ZF-50);oke(772,ZF+12);
 /* 神社 */{const c=886;for(let i=0;i<4;i++)B(c,2+i*4,ZF-36-i*10,48,2+i*4,10,i%2?'#a8a4aa':'#b6b2b8');fence(796,48,ZF-50,40);fence(928,60,ZF-50,40);torii(c,ZF-10,1.05);ishi(c-56,ZF+6);ishi(c+56,ZF+6);B(c,48,ZF-94,40,32,10,'#a8442f');for(let i=-2;i<3;i++)post(c+i*18,16,78,ZF-82,2.4,'#d8402f');B(c,46,ZF-83,13,22,1,'#ffcb82',1);roof(c-58,c+58,122,ZF-100,80,ZF-60,'#5f8a78','#4a7264');sakura(812,ZF-30,.92);sakura(964,ZF-34,1.0);lantern(c-24,68,ZF-58);lantern(c+24,68,ZF-58)}
 shop(1000,170,{h:134,win:2,sg:'sg3',n:'n3',goods:sake,la:2,lk:'lsake',door:.66,wall:'#e2c79c'});
 /* 茶屋 */fence(1172,120,ZF-44);sakura(1196,ZF-28,1);kasa(1240,ZF+4);bench(1236,ZF+14);nobori(1278,'nb0');
 shop(1292,174,{h:142,win:3,sg:'sg4',n:'n4',la:3,lc:'#ffd79a',door:.5,dw:26,nh:26,lit2:1,tc:'#4f6a86',td:'#3d536c'});oke(1306,ZF+14);
 kura(1470,88,108);pine(1574,ZF-20,1);toro(1560);fence(1558,44,ZF-44);
 shop(1602,168,{h:130,win:2,sg:'sg5',n:'n5',goods:rice,la:2,door:.70,tc:'#6a5a5e',td:'#54464c'});
 sakura(1790,ZF-28,.96);nobori(1776,'nb1');fence(1770,50,ZF-46);
 /* 代官所 */wall(1818,210);{const c=2086;for(const s of[-1,1]){B(c+s*44,48,ZF,6,48,6,W2,5);B(c+s*22,42,ZF-4,20,38,1.6,W1,5);for(let j=0;j<4;j++)for(let i=0;i<4;i++)M(c).ell(c+s*(8+i*9),14+j*18,ZF-1.6,1.9,1.9,1.2,'#e0b03c',0,4)}B(c,92,ZF,56,5,7,W2,5);roof(c-66,c+66,140,ZF-16,100,ZF+22,'#4c566e','#39415a');B(c,92,ZF+12,26,9.5,1.6,W2);M(c).quad([c,92,ZF+14],[24,0,0],[0,8.5,0],LAB.sg6,9);for(const s of[-1,1]){lantern(c+s*36,70,ZF+14,'#ffe0a8',1.35,'lgo');/* かがり火 */const x=c+s*72;for(let i=0;i<3;i++){const a=i*2.1;M(x).tube([[x+cos(a)*10,0,ZF+12+sin(a)*8],[x-cos(a)*3,34,ZF+12-sin(a)*3]],1.2,'#3a3034',0,0,1,6)}M(x).tube([[x,30,ZF+12],[x,39,ZF+12]],w=>4+5*w,'#3a3034',0,0,1,10);FIRE.push([x,42,ZF+12]);li(x,'#ff9a3c',1.1,48)}}wall(2144,240);pine(1880,ZF-34,1.15);pine(2210,ZF-36,1.25);pine(1970,ZF-40,.95);for(const x of[1850,1930,2000,2190,2250])nobori(x,'nb2');
 /* 町じゅうの ちょうちん */for(const[a,w]of[[30,180],[280,150],[540,170],[1020,170],[1320,160],[1620,170]]){const P=t=>[a+t*w,168-22*sin(t*PI),-84];M(a+w/2).tube([...Array(9)].map((_,i)=>{const p=P(i/8);return[p[0],p[1]+10,p[2]]}),.4,'#3a2a2c',0,0,1,4);for(let i=0;i<6;i++){const p=P(i/5);lantern(...p,i%2?'#ffe0a8':'#ff5a34',.9)}}
 // 遠くの町なみ
 for(let i=0;i<30;i++){const x=-320+i*96+hash(i)*40,z=-230-hash(i*2.3)*150,w=34+hash(i*1.7)*26,h=34+hash(i*3.1)*26;B(x,h/2,z,w,h/2,14,i%3?'#e0cfae':'#b08a62');M(x).grid(1,4,(u,q)=>[x+(u*2-1)*(w+6),h+26-28*q-sin(q*PI)*2,z-4+q*24,0,1,.6],i%2?TL:'#5d5560');M(x).tube([[x-w-6,h+26,z-4],[x+w+6,h+26,z-4]],2.2,'#454d68',0,0,1,6);if(i%2)B(x,h*.55,z+14.5,w*.3,6,.5,LT,1)}
 for(let i=0;i<26;i++){const x=-300+i*108+hash(i*7)*50,z=-190-hash(i)*60,c=i%3===0?'#f2a8bc':i%3===1?'#4a7a50':'#5a8a58';for(let k=0;k<4;k++)M(x).ell(x+(k-1.5)*13,24+(k%2)*8,z,15,17,10,c)}
 B(1100,1,-245,1700,1.6,80,'#8a7a62');
 }
 if(st===1){/* ===== 二の巻 山道: 杉、竹林、滝、茶屋、つり橋、天狗の社 ===== */
  const val=x=>ss(1235,1290,x)*ss(1625,1570,x),hy=(x,w)=>w**.75*(62+26*sin(x*.013)+14*sin(x*.031+2))*(1-val(x))-val(x)*60*min(1,w*9);
  for(let k=-2;k<12;k++){const a=k*220-100;M(a+110).grid(22,8,(u,w)=>{const x=lerp(a,a+220,u);return[x,hy(x,w)+(w>.05?2.5*sin(x*.21+w*9):0),-106-w*230,0,1,.7]},k%2?'#7fae52':'#77a84e')}
  const bush=(x,y,z,s=1,c='#5d9a4a')=>{for(let i=0;i<4;i++)M(x).ell(x+(i-1.5)*9*s,y+5*s+(i%2)*4*s,z+(i%2)*3,9*s,8*s,7*s,i%2?c:'#6fac54')};
  const sugi=(x,z,s=1,y=0)=>{const m=M(x),h=150*s;m.tube([[x,y-4,z],[x,y+h*.6,z],[x,y+h,z]],w=>(6.5-5*w)*s,'#7a5238',0,0,1,9);for(let i=0;i<6;i++){const b=y+(34+i*21)*s,r=(31-i*4.3)*s;m.grid(15,3,(u,w)=>{const a=u*TAU,q=r*w**.8*(1+.10*cos(a*5+i));return[x+cos(a)*q,b+34*s*(1-w)-4*s*sin(w*PI)-(w>.9?2*s*cos(a*5+i):0),z+sin(a)*q*.8,cos(a),.5,sin(a)]},i%2?'#3f8258':'#357550')}};
  const take=(x,w,z,n)=>{for(let i=0;i<n;i++){const q=x+w*(i+.2+.6*hash(i*3.1+x))/n,zz=z-26*hash(i*7.7+x),l=(hash(i+x)-.5)*16,H=188+40*hash(i*2.2),r=2.5+hash(i*5)*.9,c=['#8fbf58','#7fb04e','#9cc868'][i%3],P=t=>[q+l*t*t,H*t,zz];M(q).tube([P(0),P(.5),P(1)],w=>r*(1-.45*w),c,0,0,1,8);for(let j=1;j<9;j++){const p=P(j/9);M(q).tube([[p[0],p[1]-.6,zz],[p[0],p[1]+.6,zz]],r*1.18*(1-.045*j),'#5f8a3a',0,0,1,8)}for(let j=0;j<7;j++){const p=P(.52+j*.075),s=j%2?1:-1;for(let k=0;k<3;k++)M(q).ell(p[0]+s*(6+k*5),p[1]+3-k*3.4,zz+4,6.2,1.7,2.4,k%2?'#a5d468':'#86bb4e')}}};
  const rock=(x,y,z,a,b,c,col='#8b9098')=>{M(x).ell(x,y,z,a,b,c,col);M(x).ell(x+a*.35,y+b*.25,z+c*.3,a*.55,b*.6,c*.6,'#9aa0a8');M(x).ell(x-a*.45,y-b*.1,z+c*.4,a*.45,b*.5,c*.5,'#7c828c')};
  const jizo=(x,z,s=1)=>{const m=M(x);B(x,3*s,z,9*s,3*s,7*s,'#8f939b');m.loft([[6*s,6*s,6.6*s,0],[14*s,5.6*s,6.2*s,0],[22*s,4*s,4.6*s,0],[24*s,1,1,0]].map(r=>[r[0],r[1],r[2],0]),'#b4b8be');const v=m.v,n=27*10*STR;for(let i=v.length-n;i<v.length;i+=STR){v[i]+=x;v[i+2]+=z}m.ell(x,28*s,z,5.6*s,6*s,5.4*s,'#bcc0c6');m.ell(x,20.5*s,z+3.2*s,5.4*s,3.6*s,3.4*s,'#d8402f');m.ell(x,31.5*s,z,5.9*s,3.6*s,5.7*s,'#e0533f');for(const d of[-1,1])m.tube([[x+d*3.4*s,28.4*s,z+4.7*s],[x+d*2*s,27.7*s,z+5.5*s],[x+d*.8*s,28.3*s,z+5.6*s]],.35*s,'#4a4c54',0,0,1,5)};
  const kui=(a,b,z=ZF+20,h=26)=>{for(let x=a;x<=b;x+=34)M(x).tube([[x,0,z],[x,h,z]],2.2,W1,0,0,1,8);for(const y of[h*.45,h*.88])for(let x=a;x<b;x+=34)M(x).tube([[x,y,z+2],[x+17,y-3,z+2.4],[x+34,y,z+2]],.9,'#e0c48a',0,0,1,6)};
  const michi=(x,z,ks)=>{M(x).tube([[x,0,z],[x,62,z]],2.4,W1,0,0,1,8);M(x).ell(x,62,z,2.6,2,2.6,W1);ks.forEach((k,i)=>{const y=52-i*15;B(x+5,y,z+2.4,25,6.6,1.2,W2);M(x).quad([x+5,y,z+3.8],[24,0,0],[0,5.6,0],LAB[k],9)})};
  /* 杉の木立ちと奥の森 */for(let i=0;i<46;i++){const x=-90+i*53+hash(i)*26;if(x>1225&&x<1640)continue;sugi(x,-178-hash(i*3)*70,.75+.35*hash(i*5),hy(x,.36))}
  for(let i=0;i<40;i++){const x=-90+i*60+hash(i*9)*30;if(x>1240&&x<1620)continue;bush(x,hy(x,.03),-112-hash(i)*8,.8+.5*hash(i*4),i%3?'#5d9a4a':'#86b84f')}
  sugi(-40,ZF-22,1.12);sugi(70,ZF-30,1.2);michi(150,ZF+6,['mtoge','mshiro']);jizo(232,ZF+8,1.05);jizo(258,ZF+6,.9);jizo(281,ZF+9,.8);sugi(330,ZF-26,1.15);toro(392);
  take(425,265,ZF-8,26);take(430,255,ZF-36,20);kui(440,670,ZF+12);
  /* 滝 */{const c=800,z=ZF-46;for(const[a,y,d,r,h]of[[-62,30,0,40,62],[62,34,0,40,66],[-58,104,-18,36,50],[60,110,-18,38,54],[-30,168,-34,34,34],[34,170,-34,34,36],[0,40,-32,50,50],[0,120,-44,50,60]])rock(c+a,y,z+d,r,h,24);
   M(c).grid(10,14,(u,w)=>{const t=u*2-1;return[c+t*(17+9*w),176-172*w,z+26-16*(1-w)+5*sin(w*PI)-t*t*4,0,0,1]},'#cfe9f8',0,12);M(c).grid(24,3,(u,w)=>{const a=u*TAU;return[c+cos(a)*58*w,2.2,ZF-2+sin(a)*20*w,0,1,0]},'#8fd0e8',0,12);for(let i=0;i<11;i++){const a=i/11*TAU;M(c).ell(c+cos(a)*60,3,ZF-2+sin(a)*21,10+4*hash(i),6+3*hash(i*2),7,i%2?'#8b9098':'#9aa0a8')}SPRAY.push([c,6,ZF-6]);bush(c-92,0,ZF-10,1.2);bush(c+94,0,ZF-10,1.2);sugi(c-118,ZF-34,1.1);sugi(c+124,ZF-32,1.15)}
  /* 峠の茶屋 */shop(960,172,{h:120,win:2,sg:'sgc',n:'n0',goods:dango,la:3,lk:'ldan',door:.70,wall:'#eed9b2',tc:'#8a7a58',td:'#6e6044'});kasa(1164,ZF+6);bench(1160,ZF+16);nobori(1206,'nb0');michi(938,ZF+10,['mtoge']);
  /* 谷と つり橋 */kui(1252,1610,ZF+6,24);for(const s of[0,1]){const x=s?1612:1246;rock(x,20,ZF-26,34,38,26);sugi(x+(s?26:-26),ZF-40,1.2)}{const P=t=>[lerp(1250,1610,t),48-34*sin(t*PI),-196];for(const d of[-7,7])for(const h of[0,17])M(1430).tube([...Array(13)].map((_,i)=>{const p=P(i/12);return[p[0],p[1]+h,p[2]+d]}),h?.9:1.1,'#a8834e',0,0,1,5);for(let i=0;i<=34;i++){const p=P(i/34);B(p[0],p[1]+.8,p[2],3.6,.8,8,i%2?W3:'#8c5e3a');if(i%3===0)for(const d of[-7,7])M(p[0]).tube([[p[0],p[1],p[2]+d],[p[0],p[1]+17,p[2]+d]],.4,'#a8834e',0,0,1,4)}for(const t of[0,1]){const p=P(t);for(const d of[-9,9])M(p[0]).tube([[p[0],-10,p[2]+d],[p[0],74,p[2]+d]],3,W2,0,0,1,8)}}
  take(1650,120,ZF-14,13);jizo(1690,ZF+8,1);jizo(1716,ZF+8,.85);toro(1775);
  /* 天狗の社 */{const c=2076;for(let i=0;i<5;i++)B(c,2+i*4,ZF-34-i*10,46,2+i*4,10,i%2?'#a8a4aa':'#b6b2b8');torii(c,ZF-8,1.28);B(c,62,ZF-98,40,34,10,'#a8442f');for(let i=-2;i<3;i++)post(c+i*18,24,96,ZF-86,2.6,'#d8402f');B(c,58,ZF-87,13,24,1,'#ffcb82',1);roof(c-62,c+62,146,ZF-106,98,ZF-62,'#5f6a78','#465060');
   for(const s of[-1,1]){const x=c+s*92;sugi(x,ZF-14,1.7);M(x).tube([[x-12,40,ZF-5],[x,34,ZF+1],[x+12,40,ZF-5]],w=>2.2+2.4*sin(w*PI),'#e8cf96',0,0,1,9);for(let i=-1;i<2;i++)B(x+i*6,27,ZF+2,1.8,5,.4,'#ffffff');ishi(c+s*58,ZF+8);nobori(c+s*132-8,'nb3');nobori(c+s*166-8,'nb3')}}
  for(let i=0;i<9;i++)bush(1830+i*58,0,ZF-20-8*hash(i),1.1);take(2270,110,ZF-12,12);
 }
 if(st===2){/* ===== 三の巻 お城: 大手門、石垣の庭、金ぶすまの大広間 ===== */
  const IN=1246;
  const ishigaki=(x,w,h,z=ZF,b=10)=>{const c=x+w/2;M(c).grid(1,3,(u,q)=>[lerp(x-(u?0:0),x+w,u),h*(1-q),z-b*(1-q)**1.4,0,.15,1],'#8d8b98',0,13);B(c,h-1,z-b-9,w/2,1,9,'#a5a3b0');for(const s of[0,1])M(c).grid(2,2,(u,q)=>[x+s*w,h*(1-q),z-b*(1-q)**1.4-u*20,s*2-1,0,.2],'#77758a',0,13)};
  const shiroK=(x,w,y,h=36,z=ZF-16)=>{const c=x+w/2;B(c,y+h/2,z,w/2,h/2,5,'#f4efe6');B(c,y+4,z+1,w/2,4,5,'#4a4654');for(let q=x+20,i=0;q<x+w-8;q+=34,i++)if(i%2)B(q,y+h*.56,z+5.4,2,6,.6,'#2c2836');else M(q).tube([[q,y+h*.56,z+5],[q,y+h*.56,z+6]],4,'#2c2836',0,0,1,10);roof(x,x+w,y+h+13,z,y+h-1,z+13,'#4a5068','#363b52');roof(x,x+w,y+h+13,z,y+h-1,z-13,'#4a5068','#363b52')};
  const kagari=(x,z=ZF+14,s=1)=>{for(let i=0;i<3;i++){const a=i*2.1;M(x).tube([[x+cos(a)*10*s,0,z+sin(a)*8*s],[x-cos(a)*3*s,34*s,z-sin(a)*3*s]],1.2*s,'#3a3034',0,0,1,6)}M(x).tube([[x,30*s,z],[x,39*s,z]],w=>(4+5*w)*s,'#3a3034',0,0,1,10);FIRE.push([x,42*s,z]);li(x,'#ff9a3c',1.1,48)};
  const yag=(x,w,y,n,z=ZF-40)=>{let h=y;for(let i=0;i<n;i++){const k=w/2-i*13,H=44-i*3;B(x,h+H/2,z,k,H/2,24-i*4,'#f4efe6');B(x,h+5,z+.8,k+.3,5,24-i*4,'#4a4654');for(let q=-1;q<2;q++)lattice(x+q*k*.56-7,x+q*k*.56+7,h+18,h+34,z+26-i*4,3.6,'#3a3040','#ffcf7a');roof(x-k-12,x+k+12,h+H+20,z,h+H-3,z+40-i*4,'#4a5068','#363b52');h+=H+14}for(const s of[-1,1])M(x).tube([[x+s*(w/2-n*13+8),h+4,z],[x+s*(w/2-n*13+12),h+13,z],[x+s*(w/2-n*13+7),h+18,z]],w=>3.4*(1-w*.7),'#e0b03c',0,4,1,7)};
  /* そとがわの石垣と 大手門 */ishigaki(-110,330,64);shiroK(-110,330,64);pine(40,ZF+2,.9);for(const x of[-20,90,178])nobori(x,'nb4');kagari(130);
  {const c=330;ishigaki(214,58,84);ishigaki(388,58,84);for(const s of[-1,1]){B(c+s*52,50,ZF-4,7,50,7,W2,5);B(c+s*25,44,ZF-10,22,42,1.8,W1,5);for(let j=0;j<4;j++)for(let i=0;i<4;i++)M(c).ell(c+s*(9+i*10),16+j*18,ZF-7.6,2.1,2.1,1.3,'#e0b03c',0,4);for(const y of[24,64])B(c+s*25,y,ZF-7.8,22,2.6,.6,'#3a3040')}B(c,97,ZF-2,64,6,8,W2,5);B(c,124,ZF-26,106,22,24,'#f4efe6');B(c,106,ZF-25,106.5,4,24,'#4a4654');for(let i=-2;i<3;i++)lattice(c+i*40-12,c+i*40+12,112,136,ZF+.6,4,'#3a3040','#ffcf7a');roof(c-122,c+122,182,ZF-26,144,ZF+20,'#4a5068','#363b52');for(const s of[-1,1])M(c).tube([[c+s*112,184,ZF-26],[c+s*120,196,ZF-26],[c+s*111,206,ZF-26]],w=>4.6*(1-w*.7),'#e0b03c',0,4,1,8);B(c,97,ZF+8,20,9,1.4,W2);M(c).quad([c,97,ZF+10],[17,0,0],[0,8,0],LAB.sgo,9);for(const s of[-1,1]){lantern(c+s*52,76,ZF+12,'#ffe0a8',1.35,'lgo');kagari(c+s*84)}}
  /* 石垣の庭 */ishigaki(446,300,52);shiroK(446,300,52);pine(520,ZF+4,1);toro(606);for(const x of[470,660])nobori(x,'nb4');kagari(566);
  ishigaki(746,150,78);yag(821,130,78,2);kagari(716);
  ishigaki(896,230,52);shiroK(896,230,52);pine(960,ZF+2,.85);ishi(1010,ZF+12);kagari(1056);nobori(1090,'nb4');nobori(906,'nb4');
  /* 御殿の入口 */B(1184,116,ZF-20,62,116,16,'#efe6d6');/* 二階と 三階: しっくいの壁、木のはり、こうし窓、かわら屋根 */for(const[y,w,z]of[[166,62,ZF-20],[264,50,ZF-26]]){const c=y<200?1184:1196;if(y>200)B(c,y+28,z,w,34,14,'#efe6d6');B(c,y+6,z+.8,w+.4,5,16,'#4a4654');B(c,y+56,z+1,w+.4,3,16,'#3a2420');for(const q of y<200?[-38,0,38]:[-26,26])lattice(c+q-13,c+q+13,y+20,y+46,z+19.5,4,'#3a2420','#ffcf7a');for(const q of[-1,1])post(c+q*(w-2.5),y,y+58,z+15,2.6,'#3a2420');roof(c-w-12,1254,y+92,z-6,y+56,z+42,'#4a5068','#363b52')}for(const[x,y,z]of[[1116,256,ZF-26],[1138,354,ZF-32]])M(x).tube([[x+8,y,z],[x,y+12,z],[x+9,y+21,z]],w=>4.2*(1-w*.7),'#e0b03c',0,4,1,8);B(1184,60,ZF-3,44,56,1,'#ffcb82',1);for(const q of[-44,-15,15,44])post(1184+q,0,124,ZF+1,3.4,'#3a2420');lattice(1142,1226,60,112,ZF,7,'#3a2420');noren('n6',1184,116,84,34,ZF+8);roof(1112,1254,166,ZF-30,126,ZF+24,'#4a5068','#363b52');lantern(1140,104,ZF+16,'#ffe0a8',1.5,'lgo');lantern(1228,104,ZF+16,'#ffe0a8',1.5,'lgo');B(1184,3,ZF+10,62,3,10,W3,5);
  /* 大広間 */const X1=2400,cx=(IN+X1)/2;for(let x=IN;x<X1;x+=180){const c=x+90;B(c,226,ZF-6,90,62,3,'#4a2c24',5);B(c,300,ZF-6,90,40,3,'#33201c',5);B(c,152,ZF-4,90,14,2,'#f4e8cc');B(c,128,ZF-3,90,3.4,4,'#2a1a1a');B(c,168,ZF-2,90,4.4,5,'#2a1a1a');B(c,1.6,ZF-3,90,3,4,'#2a1a1a');
   for(let i=0;i<3;i++){const q=x+30+i*60;B(q,63,ZF-4,29,62,1,'#1d1418');M(q).quad([q,64,ZF-2.6],[27.5,0,0],[0,59,0],LAB['kin'+((i+floor(x/180))%3)],9);M(q).tube([[q+20,58,ZF-2.4],[q+20,58,ZF-1.4]],2.2,'#2a1a1a',0,4,1,12);
    /* らんま */B(q,145,ZF-1.6,22,7.4,.6,'#2a1a1a');for(let k=-4;k<5;k++)M(q).tube([[q+k*5-2,139,ZF-.8],[q+k*5+2,145,ZF-.6],[q+k*5-2,151,ZF-.8]],.7,'#e0b03c',0,4,1,5)}
   for(let i=0;i<6;i++)for(let j=0;j<2;j++){B(x+15+i*30,200+j*34,ZF-2.6,13,14,.6,'#6a3c2a',5);M(x).ell(x+15+i*30,200+j*34,ZF-1.6,2.6,2.6,1,'#e0b03c',0,4)}
   post(x,0,330,ZF+3,5.4,'#8a2a22');for(const y of[8,122,170])B(x,y,ZF+3,6,3.4,6,'#e0b03c',4)}
  const andon=(x,z=ZF+18)=>{B(x,3,z,8,2,8,'#2a1a1a');B(x,24,z,6.4,17,6.4,'#ffe6b0',1);for(const s of[-1,1])for(const t of[-1,1])B(x+s*6.6,24,z+t*6.6,.8,19,.8,'#2a1a1a');B(x,43,z,7.6,1.2,7.6,'#2a1a1a');li(x,'#ffd08a',.95,58)};
  for(const x of[1290,1470,1650,1830])andon(x);for(const x of[1380,1560,1740])lantern(x,112,ZF+20,'#ffd79a',1.5,'loni');
  /* 上だん: 鬼しょうぐんの席 */{const c=2072;B(c,7,ZF+4,96,7,16,'#3a2420',5);B(c,14.6,ZF+4,96,.8,16.4,'#c9b25e');B(c,7,ZF+20.4,96,7,.6,'#8a2a22');for(const s of[-1,1]){M(c).grid(14,8,(u,w)=>{const x=lerp(c+s*96,c+s*(40+26*(1-w)),u);return[x,126-108*w*(1-.25*(1-u)),ZF+6+2.4*sin(u*16),0,0,1]},'#a8202c');for(let i=0;i<2;i++){const x=c+s*(66+i*22);M(x).tube([[x,15,ZF+12],[x,60,ZF+12]],1.4,'#e0b03c',0,4,1,7);M(x).tube([[x,60,ZF+12],[x,70,ZF+12]],2.2,'#fff6e0',0,1,1,8);FIRE2.push([x,72,ZF+13])}nobori(c+s*128-8,'nb4',ZF+16);li(c+s*78,'#ffb050',1,50)}
   B(c,76,ZF+2,31,47,1.4,'#2a1a1a');M(c).quad([c,76,ZF+4],[28,0,0],[0,44,0],LAB.oni,9);B(c,20,ZF+8,20,5,7,'#a8202c');B(c,26,ZF+8,20,1.4,7.4,'#e0b03c',4)}
  andon(2262);
 }
 chunks=C.filter(m=>m&&m.i.length).map(m=>({...m.done(),x0:Math.min(...m.v.filter((_,k)=>k%STR===0)),x1:Math.max(...m.v.filter((_,k)=>k%STR===0))}));
 /* いちばん遠く: 富士山・お城・山なみ(カメラといっしょに ゆっくり動く) */
 if(st)farM=farOf(st);else{const f=new Mesh(),F=(u,w)=>{const x=(u*2-1),s=abs(x);const y=300*(1/(1+ (s*2.3)**1.55)-.17)/.83*(1);return max(0,min(y,262+5*sin(u*140)))};
  f.grid(90,16,(u,w)=>[(u*2-1)*560+250,F(u)*(1-w)-10,-1300,0,0,1],'#6f7fb0',0,10);f.grid(90,6,(u,w)=>{const y=F(u),b=188+16*sin(u*95)+12*sin(u*210+1);return[(u*2-1)*560+250,y>b?lerp(y,b,w):y,-1296,0,0,1]},'#ffffff',0,10);
  for(const[z,c,a,k]of[[-1180,'#8a86b0',64,1],[-1060,'#6f7a98',44,2.3]])f.grid(140,2,(u,w)=>{const x=lerp(-900,900,u);return[x,lerp(20+a+a*.5*sin(x*.011*k+k)+a*.3*sin(x*.027*k),-160,w),z,0,0,1]},c,0,10);
  /* お城 */const cx=-170,cz=-980,WH='#fff4e2',RF='#5a6684';f.grid(4,5,(u,w)=>{const a=(u+.125)*TAU,r=lerp(74,108,w**1.6);return[cx+cos(a)*r*1.35,lerp(70,0,w),cz+sin(a)*r,cos(a),.2,sin(a)]},'#8d8894',0,10);let y=70;for(let i=0;i<4;i++){const w=78-i*17,h=26-i*2;f.box(cx,y+h/2,cz,w,h/2,w*.6,WH,10);for(let k=-2;k<3;k++)f.box(cx+k*w*.34,y+h*.5,cz+w*.6+.6,2.6,4.6,.4,'#3d4560',10);f.grid(20,3,(u,q)=>{const t=u*2-1;return[cx+t*lerp(w*.84,w*1.30,q),y+h+15-17*q+6*abs(t)**4*q,cz+lerp(w*.3,w*.86,q),0,1,.5]},RF,0,10);if(i%2===0)f.grid(2,1,(u,q)=>{const t=u*2-1;return[cx+t*w*.38*1,lerp(y+h+2+20*(1-abs(t)),y+h+1,q),cz+w*.80,0,0,1]},WH,0,10);y+=h+13}f.tube([[cx-26,y+5,cz],[cx+26,y+5,cz]],3.4,RF,0,10,1,6);for(const s of[-1,1])f.tube([[cx+s*24,y+5,cz],[cx+s*28,y+14,cz],[cx+s*23,y+20,cz]],w=>4*(1-w*.7),'#ffd23e',0,10,1,6);
  farM=f.done()}
 // 光の表
 const px=new Uint8Array(512*4);for(let i=0;i<512;i++){const x=i/512*2460-100;let c=[.05,.04,.06];for(const[a,q,k,w]of lights){const f=k*Math.exp(-(((x-a)/w)**2));c=c.map((v,j)=>v+q[j]*f*.55)}c=c.map(v=>v/(1+v*.55));for(let j=0;j<3;j++)px[i*4+j]=clamp(c[j]*255,0,255);px[i*4+3]=255}
 const q=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,q);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,1,0,gl.RGBA,gl.UNSIGNED_BYTE,px);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return q}
/* ========== 音 ========== */
let ac,master,mus,noiseB,sound=true,song=null,step=0,nextT=0;
function initAudio(){if(ac){ac.resume?.();return}try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=sound?.55:0;const c=ac.createDynamicsCompressor();master.connect(c);c.connect(ac.destination);mus=ac.createGain();mus.gain.value=.34;mus.connect(master);noiseB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;ac.resume?.()}catch(e){ac=null}}
function tone(f,t,d,v,type='square',to,out=master){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02)}
function noise(t,d,v,f,type='lowpass',out=master){if(!ac)return;const s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();s.buffer=noiseB;q.type=type;q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q);q.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const sfx={call(){const t=ac.currentTime;[392,523,523,698].forEach((f,i)=>tone(f,t+i*.055,.10,.2,'square',f*1.06));tone(1250,t+.01,.05,.25,'triangle',800)},slash(){const t=ac.currentTime;noise(t,.13,.5,4200,'bandpass');tone(1600,t,.10,.07,'sawtooth',500)},hit(){const t=ac.currentTime;noise(t,.09,.9,1500);tone(190,t,.1,.5,'triangle',60)},big(){const t=ac.currentTime;noise(t,.2,1.1,1000);tone(150,t,.26,.9,'triangle',36);tone(420,t,.07,.25,'square',120)},swing(){noise(ac.currentTime,.1,.22,1900,'bandpass')},jump(){tone(240,ac.currentTime,.14,.16,'square',520)},land(){noise(ac.currentTime,.12,.55,380)},wood(){const t=ac.currentTime;noise(t,.22,.9,1300,'bandpass');tone(210,t,.1,.5,'square',70)},item(){const t=ac.currentTime;[660,880,1320].forEach((f,i)=>tone(f,t+i*.06,.1,.16))},eat(){const t=ac.currentTime;[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.07,.14,.16))},hurt(){const t=ac.currentTime;noise(t,.1,.6,900);tone(300,t,.16,.28,'sawtooth',110)},special(){const t=ac.currentTime;tone(180,t,.45,.3,'sawtooth',900);noise(t,.5,.5,2400,'bandpass')},ko(){tone(520,ac.currentTime,.4,.2,'square',80)},warn(){const t=ac.currentTime;[0,.28,.56].forEach(a=>{tone(392,t+a,.2,.25,'sawtooth');tone(294,t+a,.2,.2,'square')})},go(){const t=ac.currentTime;tone(880,t,.08,.14);tone(1175,t+.1,.12,.14)},win(){const t=ac.currentTime;[523,523,523,659,784,1047].forEach((f,i)=>tone(f,t+[0,.13,.26,.39,.56,.76][i],i>4?.7:.16,.2))}};
const play=n=>{if(ac&&sound)try{sfx[n]()}catch(e){}};
const N=n=>440*2**((n-69)/12);
const SONG={
 stage:{bpm:126,b:[40,0,0,40,0,0,40,0,45,0,0,45,0,0,47,0, 40,0,0,40,0,0,40,0,41,0,0,41,0,40,0,0, 45,0,0,45,0,0,45,0,41,0,0,41,0,0,40,0, 45,0,0,47,0,0,41,0,40,0,0,40,0,40,40,0],
  l:[76,0,77,76,0,72,71,0,69,0,71,72,71,0,0,0, 64,0,65,69,0,71,72,0,71,0,69,65,64,0,0,0, 76,0,76,77,0,81,83,0,81,0,77,76,77,0,76,0, 72,0,71,69,0,71,65,0,64,0,0,64,0,64,64,0],c:[[64,71],[64,69],[69,76],[64,71]]},
 boss:{bpm:142,b:[40,40,0,40,0,40,41,0,40,40,0,40,0,45,43,41, 40,40,0,40,0,40,41,0,43,43,0,43,0,42,41,0],
  l:[0,0,0,0,76,0,77,76,0,0,0,0,84,0,83,81, 0,0,0,0,76,0,77,76,0,79,0,77,0,76,0,0],c:[[64,67,70],[64,67,70]]}};
function setSong(n){if(song!==n){song=n;step=0;nextT=ac?ac.currentTime+.06:0}}
function music(){if(!ac||!song||!sound||ac.state!=='running')return;const s=SONG[song],d=60/s.bpm/4;if(nextT<ac.currentTime-.3)nextT=ac.currentTime+.05;
 while(nextT<ac.currentTime+.16){const t=nextT,i=step%s.b.length,k=i%16,b=s.b[i],loop=(step/s.b.length|0)%4;
  if(b){tone(N(b),t,d*1.5,.5,'sawtooth',0,mus);tone(N(b-12),t,d*1.5,.5,'triangle',0,mus)}
  if(loop>0&&s.l[i]){const f=N(s.l[i]);tone(f,t,d*1.9,.26,'sawtooth',0,mus);tone(f*2,t,d*.7,.12,'square',0,mus);tone(f*1.012,t,d*1.2,.12,'square',f,mus);noise(t,.025,.3,3200,'bandpass',mus)}
  if(k%8===3||k%8===6)for(const q of s.c[i>>4])tone(N(q),t,d*.9,.1,'sawtooth',0,mus);
  if(k%8===0||k===6||k===11){tone(118,t,.24,1.2,'sine',50,mus);noise(t,.05,.5,500,'lowpass',mus)}if(k%8===4){tone(210,t,.10,.5,'triangle',120,mus);noise(t,.05,.35,1400,'bandpass',mus)}if(k===14||k===15)tone(900,t,.04,.18,'triangle',700,mus);if(k===12)tone(1900,t,.5,.05,'sine',0,mus);
  step++;nextT+=d}}

/* ========== 遊びの中身 ========== */
const Z0=6,Z1=74,LVL=[{hp:.75,d:.55,cool:1.5,at:1},{hp:1,d:1,cool:1,at:2},{hp:1.25,d:1.45,cool:.72,at:3}];
const KIND={sabu:{n:'赤おに',hp:30,sp:.85,dmg:6,reach:38,pt:200},masa:{n:'青おに',hp:42,sp:.9,dmg:9,reach:42,pt:400},hyoro:{n:'しのび',hp:24,sp:1.35,dmg:5,reach:44,pt:300},dosu:{n:'大すもう',hp:62,sp:.6,dmg:11,reach:46,pt:600},boss:{n:'悪代官',hp:210,sp:.85,dmg:14,reach:56,pt:5000,boss:1,call:[['sabu',20],['hyoro',50]],say:'「であえ、であえ！」'},
 tengu:{n:'大てんぐ',hp:220,sp:.95,dmg:16,reach:58,pt:6000,boss:1,hold:'uchiwa',call:[['hyoro',20],['hyoro',50]],say:'「しのびども、ゆけ！」'},shogun:{n:'鬼しょうぐん',hp:205,sp:.8,dmg:8.5,reach:74,pt:8000,boss:1,hold:'bat',hs:1.55,call:[['masa',20],['sabu',50]],say:'「ここからが 本気だ！」'}};
let WAVES=[{x:20,e:['sabu','sabu']},{x:290,e:['sabu','hyoro','sabu']},{x:610,e:['masa:bat','hyoro','sabu']},{x:960,e:['dosu','sabu','hyoro']},{x:1290,e:['masa','hyoro','hyoro','dosu']},{x:1610,e:['dosu','masa:bat','sabu','sabu']},{x:LEN-W-60,e:['boss']}];
let BARRELS=[[210,20,'onigiri'],[262,24,'coin'],[430,18,'bat'],[560,58,'onigiri'],[760,20,'coin'],[800,22,'ramen'],[1060,18,'nobori'],[1180,56,'onigiri'],[1400,20,'bat'],[1440,22,'coin'],[1560,56,'ramen'],[1780,18,'coin'],[1830,20,'nobori'],[1880,24,'ramen']];
/* 面: 敵の並び(x=足止めの場所)、樽、ボスの落とし物。強さは少しずつ上がる */
const STAGES=[{no:'一の巻',n:'町',go:'町をぬけろ！',key:'tegata',got:'通行手形を 手に入れた！',hp:1,d:1,waves:WAVES,barrels:BARRELS},
 {no:'二の巻',n:'山道',sub:'手形を手に、とうげをこえるでござる',go:'とうげを こえろ！',key:'kagi',got:'お城のかぎを 手に入れた！',hp:1.08,d:1.08,
  waves:[{x:20,e:['hyoro','sabu','sabu']},{x:300,e:['masa','hyoro','hyoro']},{x:620,e:['dosu','masa:bat','sabu']},{x:950,e:['hyoro','masa','hyoro','sabu']},{x:1290,e:['dosu','dosu','sabu']},{x:1610,e:['masa:bat','hyoro','masa','sabu']},{x:LEN-W-60,e:['tengu']}],
  barrels:[[215,20,'coin'],[268,56,'onigiri'],[470,20,'nobori'],[520,58,'coin'],[730,18,'onigiri'],[905,56,'bat'],[1120,22,'ramen'],[1180,20,'coin'],[1420,58,'onigiri'],[1480,20,'nobori'],[1560,22,'coin'],[1770,20,'bat'],[1830,56,'onigiri'],[1885,24,'ramen']]},
 {no:'三の巻',n:'お城',sub:'ひでんのタレは、この奥にござる',go:'お城へ のりこめ！',key:'tare',hp:1.16,d:1.16,
  waves:[{x:20,e:['masa','sabu','hyoro']},{x:300,e:['masa:bat','hyoro','hyoro','sabu']},{x:620,e:['dosu','masa','dosu']},{x:950,e:['hyoro','hyoro','masa:bat','hyoro']},{x:1290,e:['masa','dosu','masa','sabu']},{x:1610,e:['dosu','masa:bat','hyoro','masa']},{x:LEN-W-60,e:['shogun']}],
  barrels:[[215,20,'onigiri'],[262,56,'coin'],[455,20,'bat'],[560,58,'onigiri'],[760,20,'ramen'],[820,22,'coin'],[1070,18,'nobori'],[1130,56,'onigiri'],[1400,20,'coin'],[1450,56,'bat'],[1540,20,'ramen'],[1780,18,'onigiri'],[1830,20,'nobori'],[1885,24,'ramen']]}];
const scene=[];
/* 面の景色に切りかえる。作るのは最初の1回だけ */
function useStage(i){if(!scene[i]){const t=buildStreet(i);scene[i]={t,chunks,farM,FIRE,FIRE2,SPRAY}}({chunks,farM,FIRE,FIRE2,SPRAY}=scene[i]);ltTex=scene[i].t;ST=i;WAVES=STAGES[i].waves;BARRELS=STAGES[i].barrels}
let G=null,mode='title',lv=1,T=0,shake=0,stop=0,best={};
/* 記録は殻の置き場 (kakugawari:abaretabi) の data.app。こわれた中身でも開けるように、形を見てから使う */
const store=Shell.createStore({app:APP.id});{let s=store.data.app;if(!s||typeof s!=='object'||Array.isArray(s))s=store.data.app={};if([0,1,2].includes(s.lv))lv=s.lv;if(s.sound===false)sound=false;if(s.best&&typeof s.best==='object')for(const k of[0,1,2])if(s.best[k]>0&&isFinite(s.best[k]))best[k]=+s.best[k]}
const save=()=>{Object.assign(store.data.app,{lv,sound,best});store.save()};
const act=(type,x,z)=>({type,x,z,y:0,vx:0,vz:0,vy:0,face:1,st:'idle',t:0,hp:100,max:100,inv:0,flash:0,hit:new Set()});
function newGame(wave=0,keep,st=0){useStage(st);
 const p=act('ren',60,40);p.me=true;
 G={p,st,en:[],pr:[],sh:[],it:[],fx:[],cam:0,wave,lock:false,score:0,lives:3,time:0,combo:0,comboT:0,maxCombo:0,chain:0,chainT:0,last:null,lastT:0,spawn:[],goT:0,end:0,bossHp:0,kills:0,...keep};
 if(wave>0){G.cam=Math.max(0,WAVES[wave].x-150);p.x=G.cam+50}
 for(const[x,z,i]of BARRELS)if(x>G.cam-20)G.pr.push({x,z,y:0,hp:2,item:i,sh:0});
 cut=null;slow=0;punch=wh=0;setSong('stage');ui()}
const set=(e,s)=>{e.st=s;e.t=0;e.hit.clear()};
const fx=(k,x,y,z,o={})=>G.fx.push({k,x,y,z,t:0,...o});
function addScore(n){G.score+=n}
function spawnEnemy(def,i){const[k,w]=def.split(':'),K=KIND[k],e=act(k,0,rnd(Z0+8,Z1-6)),S=STAGES[G.st],side=K.boss?1:i%2?-1:1;e.boss=!!K.boss;e.x=side>0?G.cam+W+26:G.cam-26;e.face=-side;e.hp=e.max=Math.round(K.hp*LVL[lv].hp*S.hp);e.K=S.d===1?K:{...K,dmg:K.dmg*S.d};e.wpn=w;e.side=side;e.cool=rnd(30,80);e.slot=rnd();e.stag=0;e.enter=true;set(e,'walk');G.en.push(e);if(e.boss){e.cool=60;G.last=e;G.lastT=1e9}return e}

/* 攻撃の性能: 出はじめ/終わり/全体, 前後の届く範囲, 高さ */
const ATK={
 jab:{on:4,off:7,len:14,r:58,d:4,k:1.1},cross:{on:5,off:8,len:17,r:60,d:5,k:1.2},upper:{on:8,off:12,len:26,r:62,d:7,k:1.2,big:1},kick:{on:8,off:13,len:28,r:74,d:11,k:3.3,launch:3.1,big:1},
 jkick:{on:3,off:99,len:99,r:50,d:9,k:2.8,launch:2.6,big:1},swing:{on:9,off:14,len:27,r:54,d:12,k:3,launch:2.7,big:1},special:{on:12,off:50,len:58,r:48,d:14,k:3.6,launch:3.6,big:1,round:1}};
const AN={idle:[['idle0',24],['idle1',24]],jab:[['jab',8],['idle0',6]],cross:[['cross0',4],['cross',8],['idle0',5]],upper:[['up0',7],['up1',10],['idle0',7]],kick:[['kick0',7],['kick1',13],['kick0',8]],
 jump:[['jump0',3],['jump1',99]],jkick:[['jkick',99]],grab:[['grab',99]],knee:[['grab',3],['knee',9],['grab',6]],toss:[['lift',15],['toss',16]],hurt:[['hurt',99]],gut:[['gut',99]],held:[['held',99]],fly:[['fly',14],['fly2',99]],lie:[['lie',99]],rise:[['up',16],['idle1',8]],
 swing:[['sw0',8],['sw1',7],['sw2',12]],special:[['spin0',4],['spin1',5],['spin0',3],['spin1',5],['spin0',3],['spin1',5],['spin0',3],['spin1',5],['jump0',9]],win:[['win',999]],pick:[['up',10]],
 wind:[['wind',99]],ejab:[['jab',99]],ecross:[['cross',99]],ekick0:[['kick0',99]],ekick:[['kick1',99]],rush0:[['up0',99]],tired:[['tired',20],['gut',14]],stomp0:[['up0',99]],stomp:[['stomp',99]],slam:[['slam',99]],esw0:[['sw0',99]],esw:[['sw1',8],['sw2',99]],bsw0:[['sw0',99]],bsw:[['sw1',8],['sw2',99]],gust0:[['fan0',99]],gust:[['fan1',14],['fan0',10],['fan1',99]],hop0:[['slam',99]],hover:[['hov',99]],dive0:[['qk0',99]],dive:[['div',99]],quake0:[['qk0',99]],quake:[['qk1',99]],taunt:[['idle0',20],['idle1',20]]};
const ZW={};AN.rush=[['rush',5],['rush1',5]];
const LOOP={idle:1,tired:1,rush:1,taunt:1};

const key={},stick={x:0,y:0},tap={A:0,J:0,S:0};let heldA=false;
function inp(){let x=stick.x,y=stick.y;if(key.ArrowLeft||key.a)x=-1;if(key.ArrowRight||key.d)x=1;if(key.ArrowUp||key.w)y=-1;if(key.ArrowDown||key.s)y=1;const l=Math.hypot(x,y);return l>1?[x/l,y/l]:l<.22?[0,0]:[x,y]}

function damage(e,d,dir,o={}){ // プレイヤー側→敵
 if(e.inv>0||e.st==='fly'||e.st==='lie'||e.st==='rise'||e.st==='dead')return false;
 e.hp-=d;e.flash=5;G.last=e;G.lastT=150;G.combo++;G.comboT=100;G.maxCombo=Math.max(G.maxCombo,G.combo);addScore(d*10);
 stop=Math.max(stop,o.big?6:3);if(o.big){punch=1;if(!o.air&&!G.fx.some(f=>f.k==='word'&&f.t<12))fx('word',e.x+dir*10,e.y+70*BODY[e.type].s,e.z+2,{s:WORDS[G.combo%3],r:rnd(-.2,.2)})}if(o.big)shake=Math.max(shake,4);play(o.big?'big':'hit');
 fx('spark',e.x-dir*6,e.y+rnd(22,40)*(BODY[e.type].s),e.z+1,{big:o.big});
 if(G.p.grab===e&&!o.hold){G.p.grab=null;if(G.p.st==='grab'||G.p.st==='knee')set(G.p,'idle')}
 const boss=e.boss;if(boss){e.stag+=o.launch?3:1;if(e.y>20&&e.hp>0&&['hop0','hover','dive0','dive'].includes(e.st)){/* 空中で当てられると落ちる */e.stag=0;e.face=-dir;e.vx=dir*1.2;e.vy=1;set(e,'fly');return true}const busy=['rush','stomp','slam','rush0','stomp0','gust0','gust','hop0','hover','dive0','dive','bsw0','bsw','quake0','quake'].includes(e.st);if(e.hp>0&&!o.air){if(busy)return true;if(e.stag<8){if(e.st!=='tired'){if(['wind','ecross'].includes(e.st))return true;set(e,e.stag%2?'hurt':'gut');e.stun=10;e.vx=dir*.5}return true}}e.stag=0}
 if(e.hp<=0||o.launch){e.vx=dir*(o.k||2.4);e.vy=o.launch||2.8;e.y=Math.max(e.y,1);e.face=-dir;set(e,'fly');if(e.wpn&&!o.keep){dropW(e)}if(e.hp<=0&&!e.ko){e.ko=true;play('ko');addScore(e.K.pt);G.kills++;e.vy=Math.max(e.vy,3.2)}}
 else{set(e,o.big?'gut':(G.combo%2?'hurt':'gut'));e.stun=o.big?24:19;e.vx=dir*(o.k||1)}
 return true}
function dropW(e){G.it.push({k:e.wpn,x:e.x,z:e.z,y:30,vy:2,t:0,use:e.use??WPN[e.wpn].use});e.wpn=null;e.use=undefined}
function hurtMe(d,dir,o={}){const p=G.p;if(p.inv>0||['fly','lie','rise','toss','special','win','dead'].includes(p.st)||G.end)return false;
 if(p.grab){if(p.grab.st==='held')set(p.grab,'walk');p.grab=null}
 p.hp=Math.max(0,p.hp-Math.round(d*LVL[lv].d));p.flash=5;stop=4;shake=o.launch?6:3;play('hurt');fx('spark',p.x-dir*5,p.y+32,p.z+1,{red:1,big:o.launch});G.chain=0;
 if(p.hp<=0||o.launch||p.y>0){p.vx=dir*2.2;p.vy=3;p.y=Math.max(p.y,1);p.face=-dir;set(p,'fly');if(p.wpn)dropW(p)}else{set(p,rnd()<.5?'hurt':'gut');p.vx=dir*1.2;p.stun=16}return true}
function hitBarrel(b,dir,pw=1){b.hp-=pw;b.sh=8;play('wood');for(let i=0;i<4;i++)fx('chip',b.x,rnd(10,34),b.z,{vx:dir*rnd(.3,2)+rnd(-1,1),vy:rnd(1,3.4),i:i%3});if(b.hp<=0&&!b.dead){b.dead=true;stop=4;shake=3;for(let i=0;i<10;i++)fx('chip',b.x,rnd(5,34),b.z,{vx:rnd(-2.4,2.4),vy:rnd(1,4),i:i%3});addScore(50);G.it.push({k:b.item,x:b.x,z:b.z+1,y:12,vy:2.6,t:0})}}
function strike(p,a){const all=a.round;
 for(const e of G.en){if(p.hit.has(e))continue;const dx=(e.x-p.x)*p.face,w=e.type==='dosu'||e.boss?7:0;if(Math.abs(e.z-p.z)<(all?22:11)&&Math.abs(e.y-p.y)<46&&(all?Math.abs(dx)<a.r+w:dx>-6&&dx<a.r+w)){const dir=all?sgn(e.x-p.x):p.face;if(damage(e,a.d,dir,{k:a.k,launch:a.launch,big:a.big})){p.hit.add(e);p.conn=true}}}
 for(const b of G.pr){if(b.dead||p.hit.has(b))continue;const dx=(b.x-p.x)*p.face;if(Math.abs(b.z-p.z)<(all?24:15)&&(all?Math.abs(dx)<a.r:dx>-8&&dx<a.r+6)){p.hit.add(b);p.conn=true;hitBarrel(b,p.face,a.big?2:1)}}}
function tossDir(){const[ix]=inp();if(ix)return sgn(ix);const p=G.p;let l=0,r=0;for(const e of G.en)if(e!==p.grab&&!e.ko)e.x<p.x?l++:r++;return l===r?p.face:l>r?-1:1}

function playerStep(){const p=G.p,[ix,iy]=inp();p.t++;if(p.inv>0)p.inv--;if(p.flash>0)p.flash--;
 const A=tap.A>0||(heldA&&p.st!=='jump'&&T%9===0),J=tap.J>0,S=tap.S>0;
 if(G.chainT>0&&--G.chainT===0)G.chain=0;
 if(S&&!['special','fly','lie','rise','toss','win','dead'].includes(p.st)&&p.y<=0){tap.S=0;if(p.grab){if(p.grab.st==='held')set(p.grab,'walk');p.grab=null}p.hp=Math.max(1,p.hp-7);set(p,'special');p.vx=0;play('call');return}
 const move=(k=1)=>{p.x+=ix*1.62*k;p.z+=iy*1.05*k};
 switch(p.st){
 case'idle':case'walk':{
  if(ix)p.face=sgn(ix);const mv=ix||iy;if(mv&&p.st==='idle')set(p,'walk');if(!mv&&p.st==='walk')set(p,'idle');
  if(J){tap.J=0;set(p,'jump');p.vy=4.5;p.y=.1;p.vx=ix*1.9;play('jump');return}
  if(A){tap.A=0;p.conn=false;if(p.wpn){set(p,'swing')}else{set(p,['jab','cross','upper','kick'][G.chain])}play(p.wpn?'swing':'slash');return}
  move();
  if(ix&&!p.wpn){for(const e of G.en){const dx=(e.x-p.x)*p.face;if(!e.boss&&['walk','hurt','gut','idle','wind'].includes(e.st)&&!e.enter&&e.y<=0&&dx>4&&dx<(e.type==='dosu'?40:33)&&Math.abs(e.z-p.z)<8){p.gt=(p.gt||0)+1;if(p.gt>3){p.gt=0;p.grab=e;e.z=p.z-.5;e.face=-p.face;set(e,'held');set(p,'grab');p.knees=0;play('swing')}return}}p.gt=0}
  break}
 case'jab':case'cross':case'upper':case'kick':case'swing':{const a={...ATK[p.st]};if(p.st==='swing'){const w=WPN[p.wpn];a.r=w?w.reach:54;a.d=w?w.dmg:10}
  if(p.t===1&&p.st!=='swing')p.x+=p.face*1.5;
  if(p.t>=a.on&&p.t<=a.off)strike(p,a);
  if(p.t>=a.len){if(p.conn){if(p.st==='swing'){p.use=(p.use??WPN[p.wpn].use)-1;if(p.use<=0){fx('chip',p.x+p.face*30,46,p.z,{vx:2,vy:3,i:0});p.wpn=null;p.use=undefined;play('wood')}}else{G.chain=(G.chain+1)%4;G.chainT=34}}else G.chain=0;
   p.conn=false;if(ix)p.face=sgn(ix);set(p,'idle')}break}
 case'jump':case'jkick':p.x+=p.vx;p.z+=iy*.5;p.y+=p.vy;p.vy-=.2;if(p.st==='jump'&&A&&p.t>4){tap.A=0;set(p,'jkick');play('swing')}if(p.st==='jkick')strike(p,ATK.jkick);if(p.y<=0){p.y=0;set(p,'idle');play('land');fx('dust',p.x,0,p.z)}break;
 case'grab':case'knee':{const e=p.grab;if(!e||e.st!=='held'){p.grab=null;set(p,'idle');break}e.x=p.x+p.face*(e.type==='dosu'?42:35);e.t=0;
  if(p.st==='knee'){if(p.t===5){p.knees++;const fin=p.knees>=3;if(fin)p.grab=null;damage(e,fin?9:6,p.face,{k:fin?3:0,launch:fin?3:0,big:fin,hold:!fin});if(!fin&&e.st!=='fly')set(e,'held');else p.grab=null}if(p.t>17)set(p,p.grab?'grab':'idle');break}
  if(J){tap.J=0;const d=tossDir();p.face=d;set(p,'toss');e.face=-d;set(e,'lifted');e.dir=d;play('swing');break}
  if(A){tap.A=0;set(p,'knee');break}
  if(p.t>100){set(e,'walk');e.x+=p.face*6;p.grab=null;set(p,'idle')}break}
 case'toss':{const e=p.grab;if(e&&p.t<15){const k=clamp(p.t/12,0,1);e.x=p.x+p.face*lerp(18,2,k);e.y=lerp(0,64,k);e.z=p.z+.5}else if(e&&p.t===15){p.grab=null;e.y=56;e.vx=e.dir*4.4;e.vy=1.9;e.thrown=true;e.face=-e.dir;set(e,'fly');e.hp-=12;G.last=e;G.lastT=150;play('big');shake=4;if(e.hp<=0&&!e.ko){e.ko=true;addScore(e.K.pt);G.kills++}if(e.wpn)dropW(e)}if(p.t>30)set(p,'idle');break}
 case'special':{const a=ATK.special;p.y=0;if(p.t===1)fx('txt',p.x,97,p.z,{s:'say'});if(p.t===12){play('special');fx('ring',p.x,10,p.z,{})}if(p.t>=12&&p.t<=50){p.x+=p.face*lerp(5,2,(p.t-12)/38);p.z+=iy*1.1;if(p.x<=G.cam+15||p.x>=G.cam+W-15)p.face*=-1;if((p.t-12)%13===0)p.hit.clear();strike(p,a);if(p.t%3===0)fx('dust',p.x-p.face*16,0,p.z)}if(p.t>=a.len){p.inv=24;set(p,'idle')}break}
 case'hurt':case'gut':p.x+=p.vx;p.vx*=.8;if(p.t>p.stun){p.inv=14;set(p,'idle')}break;
 case'fly':p.x+=p.vx;p.y+=p.vy;p.vy-=.2;if(p.y<=0){p.y=0;if(!p.bn){p.bn=1;p.vy=1.6;p.y=.1;p.vx*=.5;play('land');fx('dust',p.x,0,p.z)}else{p.bn=0;set(p,'lie')}}break;
 case'lie':if(p.hp<=0){if(p.t>70){if(G.lives>1){G.lives--;p.hp=100;p.inv=120;set(p,'rise');for(const e of G.en)if(['walk','wind'].includes(e.st)){e.vx=sgn(e.x-p.x)*3;e.vy=3;e.y=1;set(e,'fly')}shake=6;play('special');fx('ring',p.x,30,p.z,{})}else{set(p,'dead');mode='over';show('over');setSong(null)}}}else if(p.t>26)set(p,'rise');break;
 case'rise':if(p.t>22){p.inv=Math.max(p.inv,50);set(p,'idle')}break;
 case'win':break}
 p.z=clamp(p.z,Z0,Z1);p.x=clamp(p.x,G.cam+12,G.cam+W-12);
 // 拾う
 if(['idle','walk'].includes(p.st))for(const i of G.it)if(!i.dead&&!i.key&&i.y<=0&&Math.abs(i.x-p.x)<17&&Math.abs(i.z-p.z)<11){
  if(WPN[i.k]){if(p.wpn||i.t<20)continue;p.wpn=i.k;p.use=i.use??WPN[i.k].use;play('item');fx('txt',p.x,82,p.z,{s:WPN[i.k].n});i.dead=true}
  else{i.dead=true;if(i.k==='onigiri'||i.k==='ramen'){const h=i.k==='ramen'?100:35;p.hp=Math.min(100,p.hp+h);play('eat');fx('txt',p.x,82,p.z,{s:i.k==='ramen'?'まんぷく！':'かいふく'})}else{addScore(500);play('item');fx('txt',p.x,82,p.z,{s:'+500'})}}break}
}
function enemyStep(e,idx){const p=G.p,K=e.K,L=LVL[lv];e.t++;if(e.flash>0)e.flash--;if(e.inv>0)e.inv--;const dx=p.x-e.x,dz=p.z-e.z,ad=Math.abs(dx);
 const down=['fly','lie','rise','dead','win'].includes(p.st)||p.inv>20;
 const foe=(r,d,o={})=>{const ddx=(p.x-e.x)*e.face;if(!e.hit.has(p)&&ddx>-4&&ddx<r&&Math.abs(dz)<(o.zr||10)&&p.y<(o.h||34)){if(hurtMe(d,e.face,o))e.hit.add(p)}};
 switch(e.st){
 case'walk':{e.face=sgn(dx);if(e.cool>0)e.cool--;
  const busy=G.en.filter(q=>q!==e&&(q.tok||['wind','ejab','ecross','ekick','ekick0','esw0','esw','rush0','rush'].includes(q.st))).length;
  e.tok=!down&&e.cool<30&&(e.tok||busy<L.at);
  const sd=e.side||1,gap=e.tok?K.reach-5:66+e.slot*34;let tx=p.x+sd*-1*-gap,tz=p.z+(e.tok?0:(e.slot-.5)*54+Math.sin(T/70+e.slot*9)*10);
  if(e.boss){tx=p.x+(e.x<p.x?-1:1)*(K.reach-7);tz=p.z}
  tx=clamp(tx,G.cam+20,G.cam+W-20);tz=clamp(tz,Z0,Z1);
  let mx=tx-e.x,mz=tz-e.z;const l=Math.hypot(mx,mz);if(l>2){e.x+=mx/l*K.sp;e.z+=mz/l*K.sp*.8;e.mv=true}else e.mv=false;
  if(e.enter){if(e.x>G.cam+14&&e.x<G.cam+W-14){e.enter=false;if(e.boss&&!e.intro){e.intro=true;e.face=-1;cut={e,t:0,k:0,len:125};msg(K.n+' あらわる！',120)}}break}
  // 重なりすぎない
  for(const q of G.en)if(q!==e&&q.st==='walk'&&Math.abs(q.x-e.x)<20&&Math.abs(q.z-e.z)<9){e.z+=e.z<q.z?-.35:.35;e.x+=e.x<q.x?-.3:.3}
  if(e.cool<=0&&!down){
   if(e.type==='tengu'){const r=rnd();if(ad<K.reach&&Math.abs(dz)<9&&r<.42)set(e,'wind');else if(r<.62&&ad>46)set(e,'gust0');else if(r<.90)set(e,'hop0')}
   else if(e.type==='shogun'){const r=rnd();if(ad<K.reach&&Math.abs(dz)<12&&r<.44)set(e,'bsw0');else if(r<.70)set(e,'quake0');else if(Math.abs(dz)<14||ad>80)set(e,'rush0')}
   else if(e.type==='boss'){const r=rnd();if(ad>80||r<.3){if(Math.abs(dz)<14||ad>80){set(e,'rush0');break}}if(r<.52&&ad>34){set(e,'stomp0');break}if(ad<K.reach&&Math.abs(dz)<9)set(e,'wind')}
   else if(e.type==='dosu'&&ad>50&&ad<110&&Math.abs(dz)<7&&rnd()<.03)set(e,'rush0');
   else if(e.tok&&ad<K.reach&&Math.abs(dz)<8)set(e,e.wpn?'esw0':e.type==='hyoro'?'ekick0':'wind')}
  break}
 case'wind':if(e.t>(e.boss?30:20)){set(e,e.boss||e.type==='dosu'||e.type==='masa'?'ecross':'ejab');play('swing');e.x+=e.face*3}break;
 case'ejab':case'ecross':if(e.t<7)foe(K.reach+6,K.dmg,{launch:e.boss||e.type==='dosu'});if(e.t>24)rest(e);break;
 case'ekick0':if(e.t>17){set(e,'ekick');play('swing')}break;
 case'ekick':if(e.t<9){e.x+=e.face*2;foe(K.reach+4,K.dmg)}if(e.t>26)rest(e);break;
 case'esw0':if(e.t>25){set(e,'esw');play('swing')}break;
 case'esw':if(e.t<7)foe(52,K.dmg+3,{launch:1});if(e.t>32)rest(e);break;
 case'rush0':e.face=sgn(dx);if(e.boss)e.z+=clamp(dz,-.5,.5);if(e.t>(e.boss?42:30))set(e,'rush');break;
 case'rush':e.x+=e.face*(e.boss?3.3:2.5);if(T%5===0)fx('dust',e.x-e.face*12,0,e.z);foe(24,K.dmg,{launch:1,zr:11,h:26});if(e.t>(e.boss?58:34)||e.x<G.cam+10||e.x>G.cam+W-10){e.x=clamp(e.x,G.cam+10,G.cam+W-10);if(e.boss)shake=5;set(e,'tired')}break;
 case'tired':if(e.t>(e.type==='shogun'?140:e.boss?105:50))rest(e);break;
 /* 大てんぐ: うちわの つむじ風、空からの急降下 */
 case'gust0':e.face=sgn(dx);e.z+=clamp(dz,-.6,.6);if(e.t>36)set(e,'gust');break;
 case'gust':if(e.t===5||e.t===24&&(lv===2||e.called)){play('swing');G.sh.push({k:'gust',x:e.x+e.face*26,z:e.z,vx:e.face*2.1,t:0,d:K.dmg*.7})}if(e.t>52)rest(e);break;
 case'hop0':if(e.t>20){set(e,'hover');play('jump');fx('dust',e.x,0,e.z)}break;
 case'hover':e.face=sgn(dx)||e.face;e.y+=(92-e.y)*.09;e.x+=clamp(dx,-1.45,1.45);e.z+=clamp(dz,-1,1);if(e.t>(lv===0?100:80))set(e,'dive0');break;
 case'dive0':e.y+=.35;if(e.t>(lv===0?28:lv===1?22:17)){set(e,'dive');play('swing')}break;
 case'dive':e.y-=5.6;if(e.y<=0){e.y=0;set(e,'tired');shake=8;play('big');fx('wave',e.x,0,e.z);if(Math.hypot(p.x-e.x,(p.z-e.z)*1.7)<44&&p.y<12)hurtMe(K.dmg,sgn(p.x-e.x),{launch:1})}break;
 /* 鬼しょうぐん: 大金棒の大振り、地をはしる地割れ(ジャンプでよける) */
 case'bsw0':if(e.t<16)e.face=sgn(dx);if(e.t>40){set(e,'bsw');play('swing')}break;
 case'bsw':if(e.t<8){e.x+=e.face*1.6;foe(80,K.dmg,{launch:1,zr:16,h:40})}if(e.t===9)shake=4;if(e.t>58)rest(e);break;
 case'quake0':if(e.t>40)set(e,'quake');break;
 case'quake':if(e.t===4||e.t===34&&e.called){shake=9;play('big');fx('wave',e.x+e.face*40,0,e.z);for(const q of[-1,1])G.sh.push({k:'quake',x:e.x+q*(q===e.face?46:16),z:e.z,vx:q*2.5,t:0,d:K.dmg*.8})}if(e.t>(e.called?84:66))rest(e);break;
 case'stomp0':if(e.t>30){set(e,'stomp');e.vy=5.2;e.y=.1;const n=52;e.vx=clamp((p.x-e.x)/n,-2.4,2.4);e.vz=clamp((p.z-e.z)/n,-1,1);play('jump')}break;
 case'stomp':e.x+=e.vx;e.z+=e.vz;e.y+=e.vy;e.vy-=.2;if(e.y<=0){e.y=0;set(e,'slam');shake=9;play('big');fx('wave',e.x,0,e.z);if(Math.hypot(p.x-e.x,(p.z-e.z)*1.7)<48&&p.y<8)hurtMe(K.dmg,sgn(p.x-e.x),{launch:1})}break;
 case'slam':if(e.t>46)rest(e);break;
 case'hurt':case'gut':e.x+=e.vx;e.vx*=.8;if(e.t>e.stun){set(e,'walk');e.cool=Math.max(e.cool,16)}break;
 case'held':if(!(p.grab===e))set(e,'walk');break;
 case'lifted':if(p.grab!==e){e.vy=0;set(e,'fly')}break;
 case'fly':e.x+=e.vx;e.y+=e.vy;e.vy-=.2;
  if(e.thrown)for(const q of G.en)if(q!==e&&Math.abs(q.x-e.x)<24&&Math.abs(q.z-e.z)<18&&!e.hit.has(q)){e.hit.add(q);if(damage(q,12,sgn(e.vx),{k:2.6,launch:3,big:1}))addScore(300)}
  if(e.thrown)for(const b of G.pr)if(!b.dead&&Math.abs(b.x-e.x)<18&&Math.abs(b.z-e.z)<16)hitBarrel(b,sgn(e.vx),2);
  if(!e.enter&&(e.x<G.cam+6||e.x>G.cam+W-6)){e.x=clamp(e.x,G.cam+6,G.cam+W-6);e.vx*=-.4}
  if(e.y<=0){e.y=0;if(!e.bn){e.bn=1;e.vy=1.8;e.y=.1;e.vx*=.5;play('land');fx('dust',e.x,0,e.z);if(e.type==='dosu'||e.boss)shake=5}else{e.bn=0;e.thrown=false;set(e,'lie')}}break;
 case'lie':if(e.hp<=0){if(e.t>46)e.dead=true}else if(e.t>34)set(e,'rise');break;
 case'rise':if(e.t>24){e.inv=8;rest(e);e.cool*=.6}break}
 e.z=clamp(e.z,Z0,Z1);
 if(e.boss&&e.hp<e.max*.55&&e.hp>0&&!e.called){e.called=true;K.call.forEach(([d,t],i)=>G.spawn.push({d,t,i}));msg(K.say,80)}
}
function rest(e){set(e,'walk');e.tok=false;e.cool=rnd(55,120)*LVL[lv].cool*(e.boss?.9:1);e.slot=rnd();if(rnd()<.3)e.side*=-1}
let msgT=0;function msg(s,t=90){$('msg').textContent=s;msgT=t}
function waveStep(){
 if(G.wave<WAVES.length){const w=WAVES[G.wave];if(!G.lock&&G.cam>=w.x-.5){G.lock=true;G.goT=0;w.e.forEach((d,i)=>G.spawn.push({d,t:i*38+6,i}));if(KIND[w.e[0]]?.boss){setSong('boss');play('warn')}}}
 for(const s of G.spawn)if(--s.t<=0){spawnEnemy(s.d,s.i);s.dead=true}G.spawn=G.spawn.filter(s=>!s.dead);
 const boss=G.en.find(e=>e.boss);
 if(boss&&boss.ko&&!G.end){G.end=1;stop=26;shake=10;slow=80;wh=.9;fx('word',boss.x,boss.y+110,boss.z,{s:'ズドーン',r:0});setSong(null);G.spawn=[];for(const e of G.sh)e.dead=true;for(const e of G.en)if(e!==boss&&!e.ko){e.hp=0;e.ko=true;e.vx=rnd(-2,2);e.vy=3;e.y=1;set(e,'fly')}G.it.push({k:STAGES[G.st].key,x:clamp(boss.x,G.cam+40,G.cam+W-40),z:clamp(boss.z,20,60),y:40,vy:3.6,t:0,dead:false,key:1})}
 if(G.lock&&!G.end&&!G.spawn.length&&!G.en.some(e=>!e.ko)&&G.wave<WAVES.length-1){G.lock=false;G.wave++;G.goT=1;slow=34;play('go')}
 if(G.end){G.end++;const p=G.p;if(G.end>90&&['idle','walk'].includes(p.st)){p.wpn=null;set(p,'win');p.face=1;play('win');cut={e:p,t:0,k:0,win:1,len:9999};const i=G.it.find(q=>q.key);if(i)i.up=true;if(STAGES[G.st].got)msg(STAGES[G.st].got,220)}if(G.end>330&&mode==='play')finish()}
 const lim=G.lock?WAVES[G.wave].x:Math.min(LEN-W,G.wave<WAVES.length?WAVES[G.wave].x:LEN-W),want=clamp(G.p.x-W*.45,G.cam,lim);G.cam+=clamp(want-G.cam,0,2.2)}
/* つぎの面へ: 幕をおろし、裏で景色を作ってから 幕を上げる */
function nextStage(){const g=G,st=g.st+1,S=STAGES[st],c=$('card'),[a,b,p]=c.children;mode='card';show(null);a.textContent=S.no;b.textContent=S.n;p.textContent=S.sub;c.hidden=false;void c.offsetWidth;c.classList.add('on');
 setTimeout(()=>{if(mode!=='card')return;newGame(0,{score:g.score,lives:g.lives,time:g.time,kills:g.kills,maxCombo:g.maxCombo,cont:g.cont},st);render();
  setTimeout(()=>{if(mode!=='card')return;for(const k in tap)tap[k]=0;mode='play';msg(S.go,90);c.classList.remove('on');setTimeout(()=>{if(mode!=='card')c.hidden=true},450);if(document.hidden)pause()},1700)},480)}
function finish(){if(G.st<STAGES.length-1)return nextStage();mode='clear';const s=G.score+G.lives*2000+Math.round(G.p.hp)*20,b=best[lv]||0;if(s>b){best[lv]=s;save()}const mm=G.time/60|0;
 $('rank').textContent=G.cont?'クリア！':G.lives===3?'天下のおすべり侍！':'クリア！';$('res').innerHTML=[['スコア',s.toLocaleString()],['じかん',(mm/60|0)+'分'+String(mm%60).padStart(2,'0')+'秒'],['たおした数',G.kills+'たい'],['最大れんぞく',G.maxCombo+'回'],['じこベスト',Math.max(s,b).toLocaleString()]].map(a=>`<dt>${a[0]}</dt><dd>${a[1]}</dd>`).join('');show('clear')}
function update(){T++;if(shake>0)shake*=.86;if(msgT>0&&--msgT===0)$('msg').textContent='';
 $('msg').classList.toggle('lo',!!cut&&!cut.win);punch*=.82;if(punch<.02)punch=0;wh*=.88;if(cut){cut.t++;cut.k=clamp(cut.t<cut.len-25?cut.k+.045:cut.k-.05,0,1);if(!cut.win){const p=G.p;if(Math.abs(p.x-cut.e.x)<95)p.x=Math.max(G.cam+14,p.x-2);if(p.y<=0&&['idle','walk'].includes(p.st))p.st='idle';animate(p);animate(cut.e);for(const e of[G.p,...G.en])if(e!==cut.e&&e!==p){e.pv=null;e.ps&&(e.pv=e.ps.map(()=>0))}if(cut.t>=cut.len)cut=null;return}}
 if(stop>0){stop--;return}
 for(const k in tap)if(tap[k]>0)tap[k]--;
 G.time++;if(G.comboT>0&&--G.comboT===0)G.combo=0;if(G.lastT>0)G.lastT--;
 playerStep();if(mode!=='play')return;G.en.forEach(enemyStep);G.en=G.en.filter(e=>!e.dead);
 for(const b of G.pr){if(b.sh>0)b.sh--}G.pr=G.pr.filter(b=>!b.dead&&b.x>G.cam-60);
 for(const i of G.it){i.t++;if(i.up){const p=G.p;i.x=p.x+p.face*9;i.y=i.y+(80-i.y)*.2;i.z=p.z+1;continue}if(i.y>0||i.vy>0){i.y+=i.vy;i.vy-=.2;if(i.y<=0){i.y=0;i.vy=i.vy<-1.6?-i.vy*.4:0}}}G.it=G.it.filter(i=>!i.dead&&i.x>G.cam-60);
 for(const f of G.fx){f.t++;if(f.vx!==undefined){f.x+=f.vx;f.y+=f.vy;f.vy-=.18;if(f.y<0){f.y=0;f.vy*=-.4;f.vx*=.6}}}G.fx=G.fx.filter(f=>f.t<({spark:11,chip:46,dust:18,ring:14,txt:50,wave:20,word:30}[f.k]));
 for(const e of[G.p,...G.en])if(e.y<=0&&!e.enter&&['idle','walk','hurt','gut','tired','rush'].includes(e.st))for(const b of G.pr){const dx=e.x-b.x,dz=(e.z-b.z)*1.7,q=Math.hypot(dx,dz),R=e.type==='dosu'||e.boss?25:21;if(q<R){const k=(R-q)/(q||1);e.x+=dx*k*.6;e.z=clamp(e.z+(Math.abs(dz)<3?(b.z>40?-2.4:2.4):dz*k*.6/1.7+(dz<0?-.5:.5)),Z0,Z1);e.x=clamp(e.x,G.cam+12,G.cam+W-12)}}
 for(const q of G.sh){q.t++;q.x+=q.vx;const p=G.p,g=q.k==='gust';if(Math.abs(p.x-q.x)<(g?15:10)&&(g?Math.abs(p.z-q.z)<11&&p.y<38:p.y<9)&&!q.hit&&hurtMe(q.d,sgn(q.vx),{launch:1}))q.hit=1;if(q.x<G.cam-24||q.x>G.cam+W+24||q.t>200)q.dead=true}G.sh=G.sh.filter(q=>!q.dead);
 waveStep();for(const e of[G.p,...G.en])animate(e);ui()}

function pick(e){if(e.st==='walk'&&(e.me||e.mv!==false)){return['w'+((T*(e.me?.2:.12+(e.K?.sp||1)*.07)|0)%8),null,1]}
 let a=AN[{walk:'idle',lifted:'fly'}[e.st]||e.st]||AN.idle,t=e.t;if(LOOP[e.st]||e.st==='walk'){t=(e.st==='walk'?T+((e.slot||0)*48|0):t)%a.reduce((s,q)=>s+q[1],0)}
 let i=0;while(i<a.length-1&&t>=a[i][1]){t-=a[i][1];i++}const pv=i?a[i-1][0]:e.st==='idle'||e.st==='walk'?null:'idle0';return[a[i][0],pv,pv&&t<2?0:1]}
/* ========== 描く ========== */
const zw=z=>(z-40)*1.7,TX=.277,D0=275/2/TX;
let FB=null,ltTex,quadV,quadN=0,batch={a:[],b:[],t:[]},bVao,bBuf,gndM,triM,CAM={k:0},VP,EYE,Rt,Up,uNv=.12,wh=0,punch=0,portr={},TY=90,cut=null,slow=0,trap=0;
const IDM=Sc(1,1,1);
function makeFB(w,h,o={}){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);let t=null;if(o.ms){const c=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,o.ms,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);o.c=c}else{t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)}
 let d=null;if(o.ms||o.d){d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);if(o.ms)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,o.ms,gl.DEPTH24_STENCIL8,w,h);else gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH24_STENCIL8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,d)}return{f,t,w,h,del(){gl.deleteFramebuffer(f);t&&gl.deleteTexture(t);d&&gl.deleteRenderbuffer(d);o.c&&gl.deleteRenderbuffer(o.c)}}}
function sizeFB(w,h){if(FB&&FB.w===w&&FB.h===h)return;if(FB)for(const k of['ms','sc','q1','q2','e1','e2'])FB[k].del();const q=(a,o)=>makeFB(Math.max(8,w/a|0),Math.max(8,h/a|0),o);FB={w,h,ms:q(1,{ms:min(4,gl.getParameter(gl.MAX_SAMPLES))}),sc:q(1),q1:q(4),q2:q(4),e1:q(10),e2:q(10)}}
function initGL(){programs();labels();useStage(0);buildProps();buildChars();let t=new Mesh();t.v.push(-1,-1,0,0,0,1,1,1,1,0,0,0,0,0,0, 3,-1,0,0,0,1,1,1,1,0,0,0,0,0,0, -1,3,0,0,0,1,1,1,1,0,0,0,0,0,0);t.i.push(0,1,2);triM=t.done();t=new Mesh();t.quad([1130,0,40],[1500,0,0],[0,0,-145],[0,0,1,1],0,1);gndM=t.done();
 bVao=gl.createVertexArray();gl.bindVertexArray(bVao);bBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bBuf);attrs();gl.bindVertexArray(null);for(const k in BODY)portr[k]=portrait(k)}
const drawM=q=>{gl.bindVertexArray(q.a);gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_INT,0)};
const bindT=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
function use(p,vp,eye,tex){gl.useProgram(p.p);const u=p.u;u.uVP&&gl.uniformMatrix4fv(u.uVP,false,vp);u.uCam&&gl.uniform3fv(u.uCam,eye);u.uT&&gl.uniform1f(u.uT,T);u.uN&&gl.uniform1f(u.uN,uNv);u.uS&&gl.uniform1f(u.uS,ST);if(u.uLT){bindT(1,ltTex);gl.uniform1i(u.uLT,1)}if(u.uTex){bindT(0,tex);gl.uniform1i(u.uTex,0)}return u}
/* 光の板をためて、まとめて描く */
function quad4(L,k,A,B,C,D,col,a,uv){const[u0,v0,u1,v1]=uv||LAB[k];const P=(p,u,v)=>L.push(p[0],p[1],p[2],0,0,1,col[0],col[1],col[2],a,0,0,0,u,v);P(A,u0,v0);P(B,u1,v0);P(C,u1,v1);P(A,u0,v0);P(C,u1,v1);P(D,u0,v1)}
function bill(L,k,p,w,h,rot=0,col=[1,1,1],a=1){const c=cos(rot),s=sin(rot),r=[0,1,2].map(i=>(Rt[i]*c+Up[i]*s)*w/2),u=[0,1,2].map(i=>(-Rt[i]*s+Up[i]*c)*h/2);quad4(L,k,sub(add(p,u),r),add(add(p,u),r),add(sub(p,u),r),sub(sub(p,u),r),col,a)}
const disc=(L,k,x,z,r,col,a,y=.5)=>quad4(L,k,[x-r,y,z-r],[x+r,y,z-r],[x+r,y,z+r],[x-r,y,z+r],col,a);
function flush(L,tex,addv,vp){if(!L.length)return;use(PB,vp,EYE,tex);gl.bindVertexArray(bVao);gl.bindBuffer(gl.ARRAY_BUFFER,bBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,addv?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,addv?gl.ONE:gl.ZERO,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,L.length/STR);gl.depthMask(true);gl.disable(gl.BLEND);L.length=0}
/* 動き: 今のポーズを、ばねで目標へ */
const SHOUT={upper:1,kick:1,special:1,swing:1,jkick:1,toss:1,knee:1,ecross:1,ekick:1,esw:1,rush:1,stomp:1,bsw:1,gust:1,dive:1,quake:1};
function animate(e){if(!e.ps){e.ps=FP.idle0.slice();e.pv=e.ps.map(()=>0);e.yaw=e.face>0?-.45:-PI+.45;e.tail=e.tail2=0;e.sq=1;e.ly=0;e.ph=rnd(8)}
 let g,A=.34,Dm=.50;const walk=e.st==='walk'&&(e.me||e.mv!==false);
 if(walk){e.ph=(e.ph+(e.me?.235:.12+(e.K?.sp||1)*.075))%8;const i=e.ph|0,f=e.ph-i,a=FP['w'+i],b=FP['w'+(i+1)%8];g=a.map((v,k)=>lerp(v,b[k],f));e.ex=0;Dm=.3;A=.5}
 else{let k=e.st==='special'?(e.t<12?'zcall':e.t<50?'zslide':'jump0'):pick(e)[0];if(e.type==='ren'&&!e.wpn&&FP['z'+k])k='z'+k;g=FP[k];e.ex=P[k].e||(SHOUT[e.st]?3:0);if(['jab','cross','upper','kick','swing','ejab','ecross','ekick','esw','bsw','gust','quake','jkick','knee'].includes(e.st)){A=.42;Dm=.52}else if(e.st==='fly'||e.st==='lie'){A=.16;Dm=.45}else if(e.st==='hurt'||e.st==='gut'){A=.45;Dm=.42}else if(e.st==='idle'||e.st==='walk'){A=.14;Dm=.55}
  if((e.st==='idle'||e.st==='walk')&&g){const q=sin(T*.13+e.ph*3);g=g.slice();g[1]+=q*.8;g[4]+=q*1.1;g[6]+=q*.9}}
 if(e.face<0)g=[g[0],g[1],g[2],g[5],g[6],g[3],g[4],g[9],g[10],g[7],g[8],g[11],g[12]];
 for(let i=0;i<13;i++){e.pv[i]=e.pv[i]*Dm+(g[i]-e.ps[i])*A;e.ps[i]+=e.pv[i]}
 faceStep(e);
 // 向き
 const atk=!['idle','walk','win','lie','rise'].includes(e.st),o=e.st==='win'?1.15:atk?.30:.84;e.hy=(e.hy||0)+((e.face>0?-1:1)*(e.st==='win'?.12:atk?.38:.24)-(e.hy||0))*.2;let y=e.face>0?-o:-PI+o;
 if(e.st==='special'&&e.t>=12)e.yaw-=.42;else{while(e.yaw<-PI*1.5)e.yaw+=TAU;e.yaw+=(y-e.yaw)*.3}
 if(e.thrown&&e.st==='fly')e.ps[11]+=.12;
 if(e.ly>0&&e.y<=0)e.sq=.84;e.sq+=(1-e.sq)*.2;const vx=(e.x-(e.lx??e.x))*e.face,vy=e.y-e.ly;e.lx=e.x;e.ly=e.y;
 e.tail+=((clamp(-vx*.16-vy*.14,-.9,.9)+.18*sin(T*.16+e.ph)+(e.st==='special'?.8:0))-e.tail)*.16;e.tail2=.25*sin(T*.11+1)}
function setChar(u,e,ox=0){gl.uniformMatrix4fv(u.uB,false,bones(e,e.x+ox,e.y,zw(e.z)));gl.uniform1f(u.uFlash,e.flash>2?1:0);const t=e.warn?[1.25,.8,.75]:[1,1,1];gl.uniform3fv(u.uTint,t)}
function hidden(e){return e.hp<=0&&e.st==='lie'&&!e.me&&e.t%6<3||e.me&&e.inv>20&&T%6<2&&mode!=='title'}
function world(vp,eye){const u=use(PW,vp,eye,atlas);gl.uniformMatrix4fv(u.uM,false,IDM);gl.uniform1f(u.uFlash,0);gl.uniform1f(u.uDim,1);const a=CAM.cx-420,b=CAM.cx+420;for(const c of chunks)if(c.x1>a&&c.x0<b)drawM(c);gl.uniform1f(u.uDim,0);gl.uniformMatrix4fv(u.uM,false,Tr(CAM.cx*.93+30,-34,0));drawM(farM);return u}
function props(u,L){for(const[p,M]of L){gl.uniformMatrix4fv(u.uM,false,M);gl.uniform1f(u.uDim,0);drawM(PROP[p])}}
const sortedProps=()=>{const L=[];if(!G||mode==='title')return L;for(const b of G.pr)L.push([b.hp<2?'barrel2':'barrel',mul(Tr(b.x+(b.sh?sin(b.sh*2)*1.6:0),0,zw(b.z)),b.sh?RZ(sin(b.sh*1.7)*.07):IDM)]);
 for(const i of G.it){if(i.up){const p=G.p,h=p.M?tp(p.root,tp(p.M[5],[0,-9,0])):[i.x,i.y,0];L.push([i.k,chain(Tr(h[0],h[1]-1,h[2]),RY(.25),Sc(.8,.8,.8))]);continue}const w=WPN[i.k],f=i.y<=0?2.5+1.5*sin(i.t*.09):0;L.push([i.k,w?chain(Tr(i.x-15,i.y+3,zw(i.z)),RY(.25),RX(-PI/2)):chain(Tr(i.x,i.y+f,zw(i.z)),RY(i.t*.035),Sc(1.25,1.25,1.25))])}
 for(const f of G.fx)if(f.k==='chip')L.push(['chip',chain(Tr(f.x,f.y+1.5,zw(f.z)),RY(f.t*.3+f.i),RZ(f.y>0?f.t*.4:0))]);return L};
const weapons=A=>A.filter(e=>e.K?.hold&&e.M&&!['fly','lie','rise'].includes(e.st)).map(e=>{const h=tp(e.M[e.face<0?8:5],[0,-1,0]),z=e.K.hs||1;return[e.K.hold,chain(e.root,Tr(...h),RZ(e.ps[12]),Sc(z,z,z))]}).concat(A.filter(e=>e.wpn&&e.M).map(e=>{const h=tp(e.M[e.face<0?8:5],[0,-1,0]);return[e.wpn,chain(e.root,Tr(...h),RZ(e.ps[12]))]})).concat(A.filter(e=>e.type==='ren'&&e.M).map(e=>{if(armed(e)){const h=tp(e.M[e.face<0?8:5],[0,-1,0]);return['katana',chain(e.root,Tr(...h),RZ(e.ps[12]))]}return['hilt',chain(e.root,e.M[1],Tr(9,6.6,-11.6),RZ(.25))]}));
/* 刀をぬいているか(つかむ・投げる時や、ほかの武器を持つ時は さやの中) */
const armed=e=>!e.wpn&&!['grab','knee','toss','special','pick','fly','lie','rise','win'].includes(e.st);
/* 攻撃の軌道 */
function swoosh(e){const k={cross:[5,11],jab:[3,8],upper:[7,15],kick:[7,16],swing:[8,17],jkick:[2,40],ecross:[0,9],ejab:[0,8],esw:[0,9],bsw:[0,10],ekick:[0,10]}[e.st],kat=e.type==='ren'&&!e.wpn;if(!k&&e.st!=='special'&&e.st!=='rush')return;const s=BODY[e.type].s,X=e.x,Y=e.y,Z=zw(e.z)+5,f=e.face,col=e.me?[1,.86,.45]:[1,.45,.4],L=batch.b;
 const arc=(cx,cy,r,a0,a1,w,al,c=col)=>{const n=16,uv=LAB.sweep,p=(i,q)=>{const a=lerp(a0,a1,i/n),R=r-q*w*sin(min(1,i/n*1.2)*PI*.5);return[X+f*(cx+cos(a)*R)*s,Y+(cy-sin(a)*R)*s,Z+4]};for(let i=0;i<n;i++){const u0=lerp(uv[0],uv[2],i/n),u1=lerp(uv[0],uv[2],(i+1)/n);quad4(L,'',p(i,0),p(i+1,0),p(i+1,1),p(i,1),c,al,[u0,uv[1],u1,uv[3]])}};
 if(e.st==='special'){if(e.t<12||e.t>52)return;const n=30,uv=LAB.sweep,a0=-e.yaw,r=40;for(const[h,w,c,al]of[[13,13,[.55,.85,1],.95],[13,5,[1,1,1],.9]])for(let i=0;i<n;i++){const P2=(i,q)=>{const a=a0-(1-i/n)*4.2;return[X+cos(a)*(r-q*2),Y+h+(q-.5)*-w,zw(e.z)+sin(a)*(r-q*2)]};const u0=lerp(uv[0],uv[2],i/n),u1=lerp(uv[0],uv[2],(i+1)/n);quad4(L,'',P2(i,0),P2(i+1,0),P2(i+1,1),P2(i,1),c,al*clamp((52-e.t)/8,0,1),[u0,uv[1],u1,uv[3]])}return}
 if(e.st==='rush'){for(let i=0;i<5;i++){const y=14+i*17+hash(i+T)*8,x=X-f*(26+hash(T+i*3)*20);quad4(L,'',[x-f*56,y+2,Z],[x,y+2,Z],[x,y-2,Z],[x-f*56,y-2,Z],[1,.7,.5],.7,LAB.sweep)}return}
 if(e.t<k[0]||e.t>k[1])return;const q=(e.t-k[0])/(k[1]-k[0]),al=(1-q)**.7;const st=e.st;
 const BL=[.70,.90,1],WH=[1,1,1];if(kat){if(st==='jab'){arc(6,30,62,-1.5,.55,20,al,BL);arc(6,30,61,-1.1,.55,6,al,WH)}else if(st==='cross'){arc(6,30,62,.75,-1.5,20,al,BL);arc(6,30,61,.4,-1.5,6,al,WH)}else if(st==='upper'){arc(6,32,68,-2.5,.75,30,al,[1,.82,.45]);arc(6,32,67,-1.9,.75,9,al,WH)}else if(st==='jkick'){arc(2,30,60,-1.5,.95,24,.85,BL);arc(2,30,59,-1,.95,7,.9,WH)}else{for(const[w,c]of[[11,[1,.82,.45]],[4,WH]])quad4(L,'',[X-f*6,Y+27*s+w,Z+6],[X+f*84*s,Y+27*s+w*.2,Z+6],[X+f*84*s,Y+27*s-w*.2,Z+6],[X-f*6,Y+27*s-w,Z+6],c,al,LAB.sweep)}return}
 if(st==='bsw'){arc(6,34,84,-2.3,.7,30,al,[1,.55,.25]);arc(6,34,82,-1.7,.7,9,al,[1,1,.9])}else if(st==='swing'||st==='esw'){const R=e.wpn==='nobori'?76:62;arc(6,30,R,-2.3,.6,22,al);arc(6,30,R-1,-1.7,.6,7,al,[1,1,.9])}else if(st==='kick'||st==='ekick'){arc(4,16,38,.9,-.5,13,al)}else if(st==='upper'){arc(6,28,40,1.0,-1.1,15,al)}else if(st==='jkick'){arc(0,22,42,-.95,.42,14,.8)}else{const y=Y+31*s,x=X+f*36*s;quad4(L,'',[X+f*8,y+6,Z+8],[x,y+6,Z+8],[x,y-7,Z+8],[X+f*8,y-7,Z+8],col,al*.9,LAB.sweep)}}
const WORDS=['ドカッ','バキッ','ボコッ'];
function effects(acts){const{a,b,t}=batch;for(let i=0;i<26;i++){const sp=.35+.35*hash(i*3),cyc=420/sp,q=((T+hash(i)*cyc)%cyc)/cyc,x=CAM.cx-190+((hash(i*7+((T+hash(i)*cyc)/cyc|0))*420+q*70+14*sin(T*.02+i))%400),z=-70+hash(i*5)*150;if(ST===2){if(CAM.cx<1250&&i<16)bill(b,'glow',[x,190*q,z],3.6,3.6,0,[1,.55,.2],min(1,q*8,(1-q)*4)*(.6+.4*sin(T*.2+i)));continue}bill(a,'petal',[x,175*(1-q)+1,z],ST?3.4:4.6,(ST?7:5.6)*(.45+.55*abs(sin(T*.045+i))),T*.02+i*2,ST?[.62,1.15,.45]:[1,1,1],min(1,q*8,(1-q)*8)*.95)}
 for(const[x,y,z]of FIRE2)if(abs(x-CAM.cx)<260){const w=sin(T*.3+x);bill(b,'glow',[x+w*.6,y,z],15+w,19+w,0,[1,.62,.2],.85);bill(b,'glow',[x+w*.4,y-1,z+1],5,9,0,[1,.95,.7],1)}
 for(const[x,y,z]of SPRAY)if(abs(x-CAM.cx)<260)for(let k=0;k<9;k++){const q=(T*.012+k/9)%1;bill(a,'puff',[x+sin(k*2.4)*26*(.4+q),y+12*sin(q*PI),z+(k%3)*4],20*(.5+q*.7),15*(.5+q*.7),k,[1,1,1],(1-q)*.5)}
 for(const[x,y,z]of FIRE)if(abs(x-CAM.cx)<260){for(let k=0;k<7;k++){const q=(T*.022+k/7)%1;bill(b,'glow',[x+sin(k*3+T*.1)*4*(1-q),y+q*26,z],22*(1-q)+4,26*(1-q)+5,0,[1,.55-.3*q,.12],(1-q)*.75)}}
 for(const p of G&&mode!=='title'?G.pr:[])disc(a,'glow',p.x+4,zw(p.z)+4,21,[.04,.02,.12],.75);for(const i of G&&mode!=='title'?G.it:[])if(!i.up){disc(a,'glow',i.x,zw(i.z),13,[.04,.02,.12],.6);if(i.y<=0){disc(b,'ring',i.x,zw(i.z),13+2*sin(i.t*.1),[1,.85,.35],.55,.8)}}
 for(const e of acts){if(!e.M||!e.root)continue;const s=BODY[e.type].s;for(const k of[11,14]){const f=tp(e.root,tp(e.M[k],[1.6,-3,0]));if(f[1]<26)disc(a,'glow',f[0],f[2],13*s,[.14,.05,.06],.75*(1-max(0,f[1])/26),.45)}if(['lie','fly','lifted'].includes(e.st))disc(a,'glow',e.x-e.face*10*s,zw(e.z),34*s,[.03,.01,.09],.5*clamp(1-e.y/90,0,1),.45)}
 if(mode==='title')return;
 for(const f of G.fx){const x=f.x,y=f.y,z=zw(f.z)+14;
  if(f.k==='spark'){const q=f.t/12,s=(f.big?62:36)*(.55+.6*sqrt(q)),c=f.red?[1,.55,.55]:[1,1,1];f.r??=rnd(6);if(q<.75)bill(a,'star',[x,y,z],s,s,f.r+q*.5,c,1-max(0,q-.5)*3);bill(b,'glow',[x,y,z],s*2.2,s*2.2,0,f.red?[1,.3,.3]:[1,.7,.3],(1-q)*.8);for(let i=0;i<(f.big?9:5);i++){const an=f.r+i*2.4,d=s*(.4+q*1.1);bill(b,'line',[x+cos(an)*d,y+sin(an)*d,z+1],s*.8*(1-q),s*.22,Math.atan2(sin(an),cos(an)),[1,.9,.6],1)}
   if(f.big)bill(b,'ring',[x,y,z],s*(1+q*1.6),s*(1+q*1.6),0,[1,.8,.5],(1-q)*.9)}
  else if(f.k==='word'){const q=f.t/30,s=q<.14?lerp(1.7,1,q/.14):1+q*.05;bill(a,f.s,[x,y+q*9,z+20],62*s,31*s,f.r,[1,1,1],q>.7?(1-q)/.3:1)}
  else if(f.k==='dust'){const q=f.t/18;for(let i=-2;i<3;i++){const s=(13-abs(i)*2)*(.6+q*.8)*(1-q*.5);bill(a,'puff',[x+i*(6+q*13),3+q*(7-abs(i)*2)+s*.3,zw(f.z)+3],s,s,i,[1,1,1],(1-q)*.85)}}
  else if(f.k==='ring'){const q=f.t/14;disc(b,'ring',x,zw(f.z),34+q*52,[1,.75,.3],(1-q),3)}
  else if(f.k==='wave'){const q=f.t/20;disc(b,'ring',x,zw(f.z),30+q*78,[1,.45,.3],(1-q),2);disc(b,'ring',x,zw(f.z),16+q*60,[1,.95,.7],(1-q),2.5);for(let i=0;i<8;i++){const an=i*.785,d=20+q*54;bill(a,'puff',[x+cos(an)*d,5+q*12,zw(f.z)+sin(an)*d],22*(1-q*.6),22*(1-q*.6),an,[1,1,1],(1-q)*.8)}}
  else if(f.k==='txt'){const q=f.t/50,uv=LAB[f.s];if(uv&&f.s==='say'){const k=min(1,f.t/5),b=1+.25*sin(k*PI);bill(t,'say',[clamp(G.p.x,G.cam+72,G.cam+W-72),y+4,zw(G.p.z)+30],140*k*b,35*k*b,.02*sin(f.t*.5),[1,1,1],q>.85?(1-q)/.15:1)}else if(uv)bill(t,f.s,[x,y+10+min(14,f.t*.8),z+20],104,26,0,[1,1,1],q>.7?(1-q)/.3:1)}}
 for(const q of G.sh){const z=zw(q.z);if(q.k==='gust'){disc(a,'glow',q.x,z,20,[.04,.02,.12],.5);for(let i=0;i<7;i++){const y=5+i*7.5,r=(7+i*3.1),a0=T*.42+i*.9,x=q.x+sin(T*.16+i*.6)*3;const n=14,uv=LAB.sweep;for(let j=0;j<n;j++){const P=(j,k)=>{const t=a0+j/n*4.6;return[x+cos(t)*r,y+(k?-3.6:3.6),z+sin(t)*r*.8]},u0=lerp(uv[0],uv[2],j/n),u1=lerp(uv[0],uv[2],(j+1)/n);quad4(b,'',P(j,0),P(j+1,0),P(j+1,1),P(j,1),i%2?[.75,1,.85]:[.95,1,.98],.85,[u0,uv[1],u1,uv[3]])}}bill(a,'puff',[q.x-sgn(q.vx)*9,5,z],17,13,T*.2,[1,1,1],.6)}
  else for(let i=0;i<7;i++){const zz=-58+i*20,h=.75+.35*sin(T*.7+i*2);bill(b,'glow',[q.x-sgn(q.vx)*3,9*h,zz],30,30*h,0,[1,.42,.12],.75);bill(a,'puff',[q.x-sgn(q.vx)*7,5+3*h,zz+3],15,13*h,i+T*.1,[1,.90,.82],.85);bill(b,'line',[q.x,13*h,zz+4],26*h,9,PI/2,[1,.85,.4],1)}}
 for(const e of acts){swoosh(e);if(['wind','ekick0','esw0','rush0','stomp0','gust0','hop0','dive0','bsw0','quake0'].includes(e.st)){const q=min(1,e.t/5),s=BODY[e.type].s;bill(a,'bang',[e.x+2,e.y+BODY[e.type].top*s+12,zw(e.z)+6],17*q,(17+6*(1-q))*q,sin(e.t*.9)*.12,[1,1,1],1)}}}
function camera(){const A=W/H;let cx,ty,tz=-6,pt=.30,yw=0,zm=1;
 if(mode==='title'){cx=330+6*sin(T*.006);ty=92;tz=0;pt=.05;yw=.09*sin(T*.005);zm=1.14}
 else{cx=G.cam+W/2;ty=TY;if(cut){const k=ss(0,1,min(1,cut.k)),e=cut.e;const Zo=cut.win?1.78:1.5;cx=lerp(cx,e.x+(cut.win?0:0),k);ty=lerp(ty,cut.win?58:62,k);tz=lerp(tz,zw(e.z),k);pt=lerp(pt,.05,k);yw=(cut.win?.28:-.30)*k*(cut.win?cos(cut.t*.012):1);zm=lerp(1,Zo,k)}}
 zm*=1+punch*.09;const d=D0/zm,e=[cx+d*sin(yw)*cos(pt),ty+d*sin(pt),tz+d*cos(yw)*cos(pt)];e[1]=max(5,e[1]);const s=shake>.5?shake*.42:0,jx=s*(hash(T)-.5)*2,jy=s*(hash(T+.5)-.5)*2;e[0]+=jx;e[1]+=jy;const c=[cx+jx,ty+jy,tz];CAM.cx=cx;EYE=e;const V=look(e,c);Rt=[V[0],V[4],V[8]];Up=[V[1],V[5],V[9]];VP=mul(persp(TX,A,20,2200),V);return V}
function solveTY(){const A=W/H;let a=-60,b=330;for(let i=0;i<24;i++){const y=(a+b)/2,e=[0,y+D0*sin(.30),-6+D0*cos(.30)],m=mul(persp(TX,A,20,2200),look(e,[0,y,-6])),q=[0,0,86],w=m[3]*q[0]+m[7]*q[1]+m[11]*q[2]+m[15],Yn=(m[5]*q[1]+m[9]*q[2]+m[13])/w;Yn<-.96?b=y:a=y}TY=(a+b)/2}
let titleA=null;
function titleActors(){if(!titleA){const h=act('ren',306,58),L=[h];h.me=true;h.face=1;for(const[k,x,z]of[['sabu',372,48],['dosu',398,16],['masa',352,2],['hyoro',416,62]]){const e=act(k,x,z);e.face=-1;e.K=KIND[k];e.st='taunt';L.push(e)}titleA=L}
 const h=titleA[0];if(mode==='title'){const r=T%260;h.st=r<14?'jab':r<31?'cross':r<55?'upper':r<83?'kick':'idle';h.t=r<14?r:r<31?r-14:r<55?r-31:r<83?r-55:r-83;for(const e of titleA)if(!e.me)e.t++}return titleA}
function render(){if(!gl||gl.isContextLost())return;const title=mode==='title',acts=title?titleActors():[G.p,...G.en];uNv=title?.06:ST===0?clamp(G.cam/1900,0,1):ST===1?.10:lerp(.92,.42,ss(1100,1290,G.cam+W/2));for(const e of acts)if(!e.ps)animate(e);
 camera();const w=cv.width,h=cv.height;sizeFB(w,h);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.disable(gl.STENCIL_TEST);
 const vis=acts.filter(e=>!hidden(e)),pr=sortedProps();let u;
 // 本番
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ms.f);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
 gl.depthMask(false);u=use(PS,VP,EYE,null);gl.uniform1f(u.uPan,CAM.cx*.0005);drawM(triM);gl.depthMask(true);u=world(VP,EYE);
 use(PG,VP,EYE,null);drawM(gndM);
 u=use(PW,VP,EYE,atlas);gl.uniform1f(u.uFlash,0);props(u,pr);
 // 影
 u=use(PC,VP,EYE,null);gl.uniform1f(u.uOut,0);gl.uniform1f(u.uFlat,1);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false);for(const e of vis){setChar(u,e);drawBody(u,e)}gl.depthMask(true);gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.uniform1f(u.uFlat,0);
 // キャラとふちどり
 for(const e of vis){const ox=['rush0','stomp0','dive0','quake0'].includes(e.st)?(T%4<2?.8:-.8):0;setChar(u,e,ox);gl.uniform1f(u.uOut,0);drawBody(u,e);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.uniform1f(u.uOut,.78);drawBody(u,e);gl.disable(gl.CULL_FACE)}
 const wp=weapons(vis);if(wp.length){u=use(PW,VP,EYE,atlas);props(u,wp)}
 effects(vis);flush(batch.a,sprA,false,VP);flush(batch.b,sprA,true,VP);flush(batch.t,LAB.T,false,VP);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.sc.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 // 光のにじみ
 gl.disable(gl.DEPTH_TEST);const pass=(to,src,dx,dy,th)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,to.f);gl.viewport(0,0,to.w,to.h);const u=use(PX,VP,EYE,src);gl.uniform2f(u.uD,dx,dy);gl.uniform1f(u.uTh,th);drawM(triM)};
 pass(FB.q1,FB.sc.t,1/w,1/h,1);pass(FB.q2,FB.q1.t,1/FB.q1.w,0,0);pass(FB.q1,FB.q2.t,0,1/FB.q1.h,0);pass(FB.e1,FB.q1.t,1/FB.e1.w,0,0);pass(FB.e2,FB.e1.t,0,1/FB.e1.h,0);pass(FB.e1,FB.e2.t,1.6/FB.e1.w,0,0);pass(FB.e2,FB.e1.t,0,1.6/FB.e1.h,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);u=use(PO,VP,EYE,FB.sc.t);bindT(2,FB.q1.t);bindT(3,FB.e2.t);gl.uniform1i(u.uA,2);gl.uniform1i(u.uB2,3);gl.uniform1f(u.uWh,wh);drawM(triM);gl.bindVertexArray(null)}
/* 体力バーの横の顔 */
function portrait(k,ex=0,S=220,yw){const ow=cv.width,oh=cv.height;cv.width=cv.height=S;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,S,S);const c={ren:[1,.80,.42],sabu:[1,.86,.66],masa:[.78,.88,1],hyoro:[.74,.80,.95],dosu:[1,.84,.58],boss:[.86,.74,.98],tengu:[.74,.93,.72],shogun:[1,.70,.62]}[k];gl.clearColor(...c,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 const e=act(k,300,40);e.face=1;animate(e);e.yaw=yw??(k==='ren'?-1.05:-PI+1.05);e.ex=ex;e.ps=FP.idle0.slice();faceStep(e,1);uNv=.05;const s=BODY[k].s,t=[300,(k==='ren'?58:47)*s,0],eye=[300,t[1]+6*s,190*s],v=mul(persp(k==='ren'?.205:.158,1,5,900),look(eye,t));EYE=eye;const u=use(PC,v,eye,null);gl.uniform1f(u.uOut,0);gl.uniform1f(u.uFlat,0);setChar(u,e);e.flash=0;drawM(CH[k].m);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.uniform1f(u.uOut,.6);drawM(CH[k].m);gl.disable(gl.CULL_FACE);const o=mk(S/2,S/2);o.getContext('2d').drawImage(cv,0,0,S/2,S/2);cv.width=ow;cv.height=oh;return o.toDataURL('image/png')}
const last={};const put=(k,v,f)=>{if(last[k]!==v){last[k]=v;f(v)}};
function ui(){const p=G.p;put('hp',p.hp,v=>document.querySelectorAll('#pbar>*').forEach(b=>b.style.width=v+'%'));put('lv',G.lives,v=>$('lives').textContent='×'+v);put('sc',G.score,v=>$('score').textContent=v.toLocaleString());
 const e=G.lastT>0?G.last:null;put('eo',!!e,v=>$('ehud').style.opacity=v?1:0);if(e){put('en',e.K.n,v=>{$('ename').textContent=v;$('eimg').src=portr[e.type]});put('eh',Math.max(0,e.hp/e.max*100),v=>document.querySelectorAll('#ebar>*').forEach(b=>b.style.width=v+'%'))}
 put('cb',G.combo,v=>{$('combo').hidden=v<2;$('cn').textContent=v});put('go',!G.lock&&G.goT>0,v=>$('go').hidden=!v);
 const gr=p.st==='grab'||p.st==='knee';put('gr',gr,v=>{$('bJ').classList.toggle('grab',v);$('bJ').textContent=v?'なげる':'ジャンプ'})}

/* ========== 画面とボタン ========== */
const BT={A:$('bA'),J:$('bJ'),S:$('bS')},pad=$('pad');let home=[0,0],pos={},qual=2,ready=false;
function layout(){const w=$('app').clientWidth,h=$('app').clientHeight,padH=clamp(h*.4,Math.min(212,h*.5),340),sc=Math.min(w/W,(h-padH)/196);H=clamp(Math.floor((h-padH)/sc),196,300);Object.assign($('screen').style,{height:Math.round(H*sc)+'px',width:Math.round(W*sc)+'px',alignSelf:'center'});
 const k=Math.min(qual,devicePixelRatio||1);cv.width=Math.round(W*sc*k);cv.height=Math.round(H*sc*k);solveTY();
 const ph=h-Math.round(H*sc),u=clamp(Math.min(w/430,ph/300),.66,1.15);$('base').style.width=$('base').style.height=Math.round(136*Math.min(1,u))+'px';home=[w*.22,ph*.52];place(home);
 pos={A:[w-70*u-6,ph*.5,58*u],J:[w-176*u-6,ph*.5+52*u,45*u],S:[w-172*u-6,ph*.5-58*u,38*u]};for(const q in pos){const[x,y,r]=pos[q];Object.assign(BT[q].style,{left:x+'px',top:y+'px',width:r*2+'px',height:r*2+'px'})}}
const place=([x,y])=>{$('base').style.left=x+'px';$('base').style.top=y+'px'};
const ptr=new Map();let sid=null,org=[0,0];
const near=(x,y)=>{let b=null,m=1.3;for(const k in pos){const[a,c2,r]=pos[k],d=Math.hypot(x-a,y-c2)/r;if(d<m){m=d;b=k}}return b};
const xy=e=>{const r=pad.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const press=(k,on)=>{BT[k].classList.toggle('on',on);if(on){tap[k]=k==='A'?12:18}if(k==='A')heldA=on};
const fresh=new Set();pad.addEventListener('pointerdown',e=>{fresh.add(e.pointerId);e.preventDefault();initAudio();try{pad.setPointerCapture(e.pointerId)}catch(_){}const[x,y]=xy(e);if(x<pad.clientWidth*.5&&!near(x,y)){if(sid===null){sid=e.pointerId;org=[clamp(x,56,pad.clientWidth*.5-30),clamp(y,56,Math.max(56,pad.clientHeight-50))];place(org);mvs(x,y)}}else{const k=near(x,y);if(k){ptr.set(e.pointerId,k);press(k,true)}}});
function mvs(x,y){let dx=x-org[0],dy=y-org[1];const d=Math.hypot(dx,dy),R=44;if(d>R){dx*=R/d;dy*=R/d}stick.x=dx/R;stick.y=dy/R;$('knob').style.transform=`translate(${dx}px,${dy}px)`}
pad.addEventListener('pointermove',e=>{const[x,y]=xy(e);if(e.pointerId===sid)mvs(x,y);else if(ptr.has(e.pointerId)){const k=near(x,y),o=ptr.get(e.pointerId);if(k&&k!==o){press(o,false);ptr.set(e.pointerId,k);press(k,true)}}});
const rel=e=>{if(e.pointerId===sid){sid=null;stick.x=stick.y=0;$('knob').style.transform='';place(home)}else if(ptr.has(e.pointerId)){press(ptr.get(e.pointerId),false);ptr.delete(e.pointerId)}};
pad.addEventListener('pointerup',rel);pad.addEventListener('pointercancel',rel);
/* 離した合図が届かないと、スティックやボタンが押しっぱなしになる。画面の指が全部いま触れた指なら、前の指は もういない */
const stale=all=>{for(const id of[sid,...ptr.keys()])if(id!==null&&(all||!fresh.has(id)))rel({pointerId:id});fresh.clear()};
addEventListener('touchstart',e=>{if(e.touches.length===e.changedTouches.length)stale();fresh.clear()},{capture:true,passive:true});for(const n of['touchend','touchcancel'])addEventListener(n,e=>{if(!e.touches.length)stale(true)},{capture:true,passive:true});
function clearInput(){for(const k in key)key[k]=false;sid=null;stick.x=stick.y=0;$('knob').style.transform='';place(home);ptr.clear();for(const k in BT)BT[k].classList.remove('on');heldA=false;tap.A=tap.J=tap.S=0}
const KM={z:'A',j:'A',x:'J',k:'J',' ':'J',c:'S',l:'S'};
addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(mode!=='play'||e.repeat)return;if(k==='Escape'||k==='p')return pause();if(KM[k]){e.preventDefault();initAudio();press(KM[k],true)}else key[k]=true;if(k.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(KM[k])press(KM[k],false);else key[k]=false});
document.addEventListener('touchmove',e=>{if(e.cancelable&&!e.target.closest?.('.ov'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());
const OV=['title','help','pz','over','clear'];
function show(id){for(const o of OV)$(o).hidden=o!==id;$('hud').hidden=mode==='title';clearInput()}
function toTitle(){if(ready)useStage(0);mode='title';$('card').hidden=true;$('card').classList.remove('on');setSong(null);$('msg').textContent='';msgT=0;show('title');const b=best[lv];$('best').textContent=b?'じこベスト '+b.toLocaleString():''}
function start(w=0,keep,st=0){newGame(w,keep,st);mode='play';show(null);if(!w)msg(STAGES[st].go,90)}
function pause(){if(mode==='play'){mode='pause';show('pz');ac?.suspend?.()}}
function resume(){if(mode==='pause'){mode='play';show(null);initAudio()}}
const lvUI=()=>document.querySelectorAll('#lv button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===lv));
const sndUI=()=>{document.querySelectorAll('.snd').forEach(b=>b.textContent='おと：'+(sound?'あり':'なし'));if(master)master.gain.value=sound?.55:0};
document.querySelectorAll('#lv button').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;save();lvUI();toTitle()});
document.querySelectorAll('.snd').forEach(b=>b.onclick=()=>{sound=!sound;save();sndUI()});
$('start').onclick=$('again').onclick=()=>{initAudio();start()};$('how').onclick=()=>show('help');document.querySelector('[data-close]').onclick=toTitle;
$('pause').onclick=pause;$('resume').onclick=resume;$('quit').onclick=$('quit2').onclick=$('quit3').onclick=()=>{initAudio();toTitle()};
$('cont').onclick=()=>{initAudio();start(G.wave,{score:Math.floor(G.score/2),time:G.time,kills:G.kills,maxCombo:G.maxCombo,cont:true},G.st)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});addEventListener('resize',layout);
let acc=0,prev=0;function loop(t){requestAnimationFrame(loop);const dt=clamp(t-prev,0,70);prev=t;if(still)return;if(mode==='play'&&!document.hidden){trap=trap*.98+dt*.02;if(trap>24&&qual>1.2&&T>200){qual-=.3;trap=14;layout()}}if(slow>0)slow--;acc+=dt*(slow>0?.38:1);let n=0;while(acc>=16.66&&n<4){acc-=16.66;n++;if(mode==='play')update();else if(mode==='title'){T++;titleActors().forEach(animate)}}if(n===4)acc=0;if(n&&(mode==='play'||mode==='title'))render();if(mode==='play')music()}
async function boot(d){$('ver').textContent='版 '+PWA.build;lvUI();sndUI();layout();show('title');$('hud').hidden=true;if(!gl){$('lead').textContent='この画面では3Dが動きません';return}
 try{await Promise.race([Promise.all([document.fonts.load('400 60px "Yuji Boku"','おすべりいたす！だんごそば処呉服酒ゆ米代官所福御お茶大入り用タレこめドカッバキボコズーンあば旅侍とうげ城屋手門天狗鬼殿形一二三の巻町山道'),document.fonts.load('400 60px "Dela Gothic One"','かいふくまんぷく！かなぼうのぼり+500')]),new Promise(r=>setTimeout(r,3500))])}catch(e){}
 await new Promise(r=>setTimeout(r,30));initGL();layout();$('pimg').src=portr.ren;$('lead').textContent='「ひでんのタレ」を とりかえすでござる！';$('start').disabled=false;ready=true;toTitle();if(d&&d.w>=0){lv=d.lv??lv;newGame(d.w,d.k,STAGES[d.st]?d.st:0);mode='pause';show('pz')}render();cv.classList.add('on');requestAnimationFrame(t=>{prev=t;loop(t)})}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()});cv.addEventListener('webglcontextrestored',()=>location.reload());
boot();
/* ui-check 用の入口。still=true で時計を止め、step で自分で進める */let still=false;
window.__app={get still(){return still},set still(v){still=v},get ready(){return ready},get ac(){return ac},get song(){return song},get held(){return[sid,ptr.size,heldA]},useStage,nextStage,store,inp,get G(){return G},get mode(){return mode},step(n,d){for(let i=0;i<n&&mode==='play';i++)update();if(d)render()},start,stick,tap,render,animate,get cut(){return cut},portrait};
}
