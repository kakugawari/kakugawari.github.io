// 小さな光の計算 (丸い部品 SDF)。cc -O3 -march=native -ffast-math -fopenmp rt.c -lm
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <stdint.h>
typedef struct{float x,y,z;}V;
static inline V v(float x,float y,float z){V r={x,y,z};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);} static inline V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline V nrm(V a){return mul(a,1/sqrtf(dot(a,a)+1e-20f));} static inline float cl(float a,float b,float c){return a<b?b:a>c?c:a;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);} static inline V mixv(V a,V b,float k){return add(mul(a,1-k),mul(b,k));}
typedef struct{int ty;V c,R,U,F,h,r,col;float m,g,B;}P; static P p[400];static int n;
typedef struct{uint64_t s;}Rn; static inline float rf(Rn*r){r->s=r->s*6364136223846793005ULL+1442695040888963407ULL;uint32_t x=(uint32_t)(((r->s>>18)^r->s)>>27),q=r->s>>59;x=(x>>q)|(x<<((-q)&31));return (x>>8)/16777216.f;}
static float hs(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777216.f;}
static float ns(V q){int x=floorf(q.x),y=floorf(q.y),z=floorf(q.z);float a=q.x-x,b=q.y-y,c=q.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define H(i,j,k) hs(x+i,y+j,z+k)
#define L(a,b,t) ((a)+((b)-(a))*(t))
 return L(L(L(H(0,0,0),H(1,0,0),a),L(H(0,1,0),H(1,1,0),a),b),L(L(H(0,0,1),H(1,0,1),a),L(H(0,1,1),H(1,1,1),a),b),c);}
static float fb(V q){return ns(q)*.5f+ns(mul(q,2.03f))*.25f+ns(mul(q,4.1f))*.125f+ns(mul(q,8.3f))*.0625f;}
static inline V loc(const P*o,V q){V d=sub(q,o->c);return v(dot(d,o->R),dot(d,o->U),dot(d,o->F));}
static float sd(const P*o,V q){V l=loc(o,q);
 if(o->ty==1){float r=o->r.x,a=sqrtf(l.x*l.x+l.z*l.z)-o->h.x+r,b=fabsf(l.y)-o->h.y+r;float A=a>0?a:0,B=b>0?b:0;return sqrtf(A*A+B*B)+fminf(fmaxf(a,b),0)-r;}
 if(o->ty==2){float r=o->r.x,a=fabsf(sqrtf(l.x*l.x+l.z*l.z)-o->h.x)-o->h.z+r,b=fabsf(l.y)-o->h.y+r;float A=a>0?a:0,B=b>0?b:0;return sqrtf(A*A+B*B)+fminf(fmaxf(a,b),0)-r;}
 if(o->ty==3){float u=cl((l.y+o->h.y)/(2*o->h.y),0,1),w=u<.64f?powf(sinf(u/.64f*1.5708f),.72f):1-.22f*ss(.64f,1,u),rr=sqrtf(l.x*l.x+l.z*l.z),th=atan2f(l.x,l.z);float R=o->h.x*w*(1+.012f*sinf(th*26+5*ns(v(th*2,l.y*3,1))));float a=(rr-R)*.62f,b=fabsf(l.y)-o->h.y;return fmaxf(a,b);}
 V h=o->h,r=o->r;float a=fabsf(l.x)-h.x+r.x,b=fabsf(l.y)-h.y+r.y,c=fabsf(l.z)-h.z+r.z;float mn=fminf(r.x,fminf(r.y,r.z));
 if(a<=0&&b<=0&&c<=0)return fmaxf(a-r.x,fmaxf(b-r.y,c-r.z));
 a=(a>0?a:0)/r.x;b=(b>0?b:0)/r.y;c=(c>0?c:0)/r.z;float k0=sqrtf(a*a+b*b+c*c);a/=r.x;b/=r.y;c/=r.z;float k1=sqrtf(a*a+b*b+c*c);return k0<1e-4f?-mn:k0*(k0-1)/k1;}
static V grad(const P*o,V q){float e=.0007f;return nrm(v(sd(o,v(q.x+e,q.y,q.z))-sd(o,v(q.x-e,q.y,q.z)),sd(o,v(q.x,q.y+e,q.z))-sd(o,v(q.x,q.y-e,q.z)),sd(o,v(q.x,q.y,q.z+e))-sd(o,v(q.x,q.y,q.z-e))));}
static int hit(V o,V d,float tm,float*T,int any){int L[400],m=0;float best=tm;int bi=-1;
 for(int i=0;i<n;i++){V w=sub(p[i].c,o);float b=dot(w,d),c=dot(w,w)-b*b,R=p[i].B;if(c>R*R)continue;float q=sqrtf(R*R-c),t0=b-q,t1=b+q;if(t1<0||t0>best)continue;if(t0<0)t0=0;
  float t=t0;for(int k=0;k<110&&t<t1&&t<best;k++){float s=sd(&p[i],add(o,mul(d,t)));if(s<.0004f){best=t;bi=i;if(any){*T=t;return i;}break;}t+=s*.92f;}}
 *T=best;return bi;}
static V SUN;static float TOON=0;static V SKY0,SKY1;static float FL_ENSO=1;
static V env(V d){float y=d.y;V c=mixv(v(.34f,.27f,.21f),v(.95f,.93f,.95f),ss(-.2f,.9f,y));
 // 大きな窓の明かり
 float a=dot(d,nrm(v(-.75f,.75f,.45f)));c=add(c,mul(v(1,.97f,.9f),3.2f*ss(.86f,.93f,a)));float b=dot(d,nrm(v(.9f,.35f,-.5f)));c=add(c,mul(v(1,.72f,.45f),1.6f*ss(.85f,.97f,b)));return c;}
static float enso(V q,float*wet){ // まるい一筆。切れ目あり
 float r=sqrtf(q.x*q.x+q.z*q.z),a=atan2f(q.x,q.z);float t=(a+3.14159f)/6.28318f;float A=t+.30f;A-=floorf(A); // A 0→1 一筆の進み
 float R=1.30f+.05f*sinf(a*2+1),w=.33f*(.72f+.28f*ss(0,.1f,A))*(1-.45f*ss(.72f,1,A));float e=(r-R)/w;float st=ns(v(e*9,A*7,3))*.6f+ns(v(e*23,A*12,7))*.4f;
 float dry=ss(.70f,1.02f,A);float k=ss(1.02f,.93f,fabsf(e)+.09f*(ns(v(a*6,1,2))-.5f));k*=ss(0,.012f,A-.004f)*ss(.965f,.94f,A-.03f*e*e);k*=1-ss(.35f,.62f,st*dry*1.05f);*wet=1-dry;return k;}
static V surf(const P*o,V q,V N,float*g){V l=loc(o,q),c=o->col;*g=o->g;int m=(int)(o->m+.5f);
 if(m==1){float s=5.2f,u=l.x*s*1.9f,w=l.y*s*3.0f;if(fabsf(dot(N,o->F))<.55f)u=l.z*s*1.9f;float bd=9,rr=9;for(int k=-1;k<3;k++){float row=floorf(w)+(-k),cx=floorf(u+((int)fabsf(row)&1)*.5f)+.5f-((int)fabsf(row)&1)*.5f;float X=(u-cx),Y=(w-row)*.5f;float r=sqrtf(X*X+Y*Y);if(r<.56f&&w-row>=0){rr=r;bd=row;}}
  (void)bd;if(rr<1){float z=fabsf(fmodf(rr,.19f)-.095f);c=mixv(c,v(.55f,.72f,.95f),.55f*ss(.06f,.03f,z));}}
 if(m==2){V w=v(l.x*9,l.y*2.2f,l.z*9);float k=fb(w),z=.5f+.5f*sinf((l.x+l.z)*46+k*16);c=mul(c,.80f+.34f*z*.6f+.2f*(k-.45f));}
 if(m==6){*g=1;}
 if(m==7){float th=atan2f(l.x,l.z),e=l.y/o->h.y+.10f*(ns(v(th*3,2,5))-.5f)+.05f*sinf(th*17);float k=ss(.36f,.30f,e);c=mixv(v(.90f,.83f,.70f),v(.012f,.011f,.016f),k);*g=L(.15f,1,k);}
 if(m==10){ // おぼん：こい木目
  float k=fb(v(q.x*1.3f,q.y*3,q.z*9)),z=.5f+.5f*sinf(q.z*20+k*15+.6f*sinf(q.x*2));c=mul(c,.70f+.42f*z*.55f+.35f*(k-.4f));}
 if(m==12){float k=fb(v(q.x*.7f,0,q.z*6)),z=.5f+.5f*sinf(q.z*11+k*13);float line=ss(.02f,.0f,fabsf(fmodf(fabsf(q.x+20.f),1.7f)-.85f));c=mul(c,(.72f+.38f*z*.5f+.4f*(k-.4f))*(1-.5f*line));}
 if(m==11){float f=fb(mul(q,9));c=mul(c,.95f+.09f*f);if(N.y>.6f&&FL_ENSO>.5f){float wet,k=enso(q,&wet);
   // 朱のしずく
   float s=0;static const float D[9][3]={{1.50f,1.28f,.25f},{1.84f,1.02f,.07f},{1.16f,1.66f,.08f},{1.80f,1.24f,.04f},{1.42f,1.66f,.05f},{-1.95f,-.6f,.0f},{-2.0f,-.2f,.0f},{.78f,1.83f,.035f},{1.66f,1.30f,.03f}};
   for(int i=0;i<9;i++){float dx=q.x-D[i][0],dz=q.z-D[i][1],r=sqrtf(dx*dx+dz*dz),a=atan2f(dx,dz),e=D[i][2]*(1+.16f*sinf(a*3+i)+.1f*sinf(a*5+i*2));if(D[i][2]>0)s=fmaxf(s,ss(e,e-.02f,r));}
   static const float K[7][3]={{-1.9f,.75f,.07f},{-1.78f,1.05f,.035f},{-2.03f,.45f,.03f},{1.9f,-.5f,.05f},{1.98f,-.15f,.03f},{-.2f,-.0f,0},{-1.35f,1.72f,.04f}};for(int i=0;i<7;i++){float dx=q.x-K[i][0],dz=q.z-K[i][1];if(K[i][2]>0)k=fmaxf(k,ss(K[i][2],K[i][2]-.02f,sqrtf(dx*dx+dz*dz)));}
   c=mixv(c,v(.72f,.085f,.035f),s);c=mixv(c,v(.016f,.015f,.021f),k);*g=fmaxf(*g,fmaxf(s*.85f,k*(.35f+.6f*wet)));}}
 return v(powf(cl(c.x,0,1),m==11?1:1),c.y,c.z);}
static V onb(V N,float a,float b){float s=N.z<0?-1:1,A=-1/(s+N.z),B=N.x*N.y*A;V t=v(1+s*N.x*N.x*A,s*B,-s*N.x),w=v(B,s+N.y*N.y*A,-N.y);float r=sqrtf(a),f=6.28318f*b;return add(add(mul(t,r*cosf(f)),mul(w,r*sinf(f))),mul(N,sqrtf(1-a)));}
static V trace(V o,V d,Rn*R){V L=v(0,0,0),T=v(1,1,1);int spec=1;for(int b=0;b<5;b++){float t;int i=hit(o,d,60,&t,0);if(i<0){L=add(L,had(T,env(d)));return L;}
  V q=add(o,mul(d,t)),N=grad(&p[i],q);if(dot(N,d)>0)N=mul(N,-1);float g;V c=surf(&p[i],q,N,&g);V Q=add(q,mul(N,.0025f));
  if((int)(p[i].m+.5f)==20)return add(L,had(T,c));
  float co=-dot(N,d),F=(.04f+.96f*powf(1-co,5))*(.25f+.75f*g);float rough=L(.55f,.06f,g);
  if(rf(R)<F){V h=nrm(add(N,mul(onb(N,rf(R),rf(R)),rough*rough*1.2f)));d=sub(d,mul(h,2*dot(d,h)));if(dot(d,N)<=0)return L;o=Q;spec=1;
    // 太陽のつや
    continue;}
  // 直接の光
  {V s=nrm(add(SUN,mul(onb(SUN,rf(R),rf(R)),.10f)));float nl=dot(N,s);if(nl>0){float t2;if(hit(Q,s,30,&t2,1)<0){V lc=v(2.9f,2.65f,2.2f);L=add(L,mul(had(had(T,c),lc),nl));V h=nrm(sub(s,d));float sp=powf(fmaxf(dot(N,h),0),L(20,420,g*g))*L(.05f,2.2f,g*g);L=add(L,mul(had(T,lc),sp*nl));}}}
  T=had(T,c);d=onb(N,rf(R),rf(R));o=Q;spec=0;float m=fmaxf(T.x,fmaxf(T.y,T.z));if(b>1){if(rf(R)>m)return L;T=mul(T,1/m);}}
 return L;}
int main(int ac,char**av){ // 絵の大きさ 光の数 書き出し先。入力: カメラ と部品
 int S=atoi(av[1]),spp=atoi(av[2]);V eye,at;float fov,ap,fd;int mode;if(scanf("%f%f%f%f%f%f%f%f%f%d%f",&eye.x,&eye.y,&eye.z,&at.x,&at.y,&at.z,&fov,&ap,&fd,&mode,&FL_ENSO)!=11)return 1;scanf("%f%f%f",&SUN.x,&SUN.y,&SUN.z);SUN=nrm(SUN);
 while(1){P*o=&p[n];if(scanf("%d%f%f%f%f%f%f%f%f%f%f%f%f%f%f%f%f%f%f%f%f",&o->ty,&o->c.x,&o->c.y,&o->c.z,&o->R.x,&o->R.y,&o->R.z,&o->U.x,&o->U.y,&o->U.z,&o->h.x,&o->h.y,&o->h.z,&o->r.x,&o->r.y,&o->r.z,&o->col.x,&o->col.y,&o->col.z,&o->m,&o->g)!=21)break;o->R=nrm(o->R);o->U=nrm(o->U);o->F=cross(o->R,o->U);o->B=(o->ty==0?sqrtf(dot(o->h,o->h)):(o->ty==1||o->ty==3)?sqrtf(o->h.x*o->h.x+o->h.y*o->h.y):sqrtf((o->h.x+o->h.z)*(o->h.x+o->h.z)+o->h.y*o->h.y))+.01f;
  if(o->ty==0){o->r.x=fminf(o->r.x,o->h.x);o->r.y=fminf(o->r.y,o->h.y);o->r.z=fminf(o->r.z,o->h.z);}n++;}
 V F=nrm(sub(at,eye)),X=nrm(cross(F,v(0,1,0))),Y=cross(X,F);float k=tanf(fov*.0087266f);float*im=calloc(S*S*8,4);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<S;y++)for(int x=0;x<S;x++){float*o=im+(x+y*S)*8;Rn R={(uint64_t)(x+y*S)*7919u+12345};rf(&R);
  if(mode==1){V d=nrm(add(F,add(mul(X,((x+.5f)/S*2-1)*k),mul(Y,(1-(y+.5f)/S*2)*k))));float t;int i=hit(eye,d,60,&t,0);if(i>=0){V q=add(eye,mul(d,t)),N=grad(&p[i],q);float g;V c=surf(&p[i],q,N,&g);float t2;int sh=hit(add(q,mul(N,.006f)),SUN,30,&t2,1)>=0;o[0]=c.x;o[1]=c.y;o[2]=c.z;o[3]=i+1;o[4]=dot(N,SUN);o[5]=sh;V h=nrm(sub(SUN,d));o[6]=powf(fmaxf(dot(N,h),0),40)*g;o[7]=t;}continue;}
  V a=v(0,0,0);for(int s=0;s<spp;s++){V d=add(F,add(mul(X,((x+rf(&R))/S*2-1)*k),mul(Y,(1-(y+rf(&R))/S*2)*k)));V f=add(eye,mul(d,fd));float r=ap*sqrtf(rf(&R)),w=6.28318f*rf(&R);V e=add(eye,add(mul(X,r*cosf(w)),mul(Y,r*sinf(w))));V c=trace(e,nrm(sub(f,e)),&R);c.x=fminf(c.x,8);c.y=fminf(c.y,8);c.z=fminf(c.z,8);a=add(a,c);}
  o[0]=a.x/spp;o[1]=a.y/spp;o[2]=a.z/spp;}
 FILE*f=fopen(av[3],"wb");fwrite(im,4,S*S*8,f);fclose(f);return 0;}
