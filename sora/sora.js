/*!
 * sora.js — 空の道具箱 (空と雲を GPU で描くエンジン)
 *
 *  - 雲は「雲の濃さの地図」(1024×1024 のテクスチャ) に GPU で筆を置いて描く。
 *      R: 低い雲 (積雲・入道雲)   G: 中くらいの高さの雲 (うろこ雲・畝雲)
 *      B: 高い薄い雲 (すじ雲・霞雲・飛行機雲)   A: 入道雲の背の高さ (厚み)
 *  - 見せるときは画面の1点ごとに、細かい揺らぎで縁を削り (粒の集まりではなく、ふわっとした縁)、
 *    太陽のほうへ雲の中をたどって光の届き方を計算する (厚い所は陰、薄い縁は光が透けて輝く)。
 *  - 太陽の光の筋 (薄明光線) は、雲のすき間から漏れる光を太陽から放射状にぼかして作る。
 *  - 空の色は太陽の高さで決まる (朝焼け → 昼 → 夕焼け → 黄昏 → 月夜)。
 *  - WebGL1 だけで動く。iPhone の Safari を主に想定。
 *
 *  使い方:
 *    const sky = Sora.create(canvas);
 *    sky.setTime(0.88);                       // 夕焼け
 *    const w = sky.toWorld(x, y);             // 画面の座標 (CSS px) → 空の座標
 *    sky.beginStroke(); sky.stamp('cumulus', w.x, w.y, sky.radius(60));
 *    function loop(t){ sky.frame(t); requestAnimationFrame(loop); }
 *
 *  window.Sora (ブラウザ) / module.exports (node、テスト用の計算だけ) で使えます。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Sora = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================= 色の計算 (node でもテストできる) ================= */
  const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
  const lin = c => c.map(x => Math.pow(x, 2.2));
  const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // 太陽の高さ e ごとの色。 zen=真上 mid=中ほど hor=地平線 sun=日の光 glow=太陽のまわり amb=雲の明るい面の空の光 shade=雲の陰
  const KEYS = ['zen', 'mid', 'hor', 'sun', 'glow', 'amb', 'shade'];
  const DAY = [
    [-0.14, '#0b1230', '#1b2350', '#38386a', '#ff7f5a', '#b04f70', '#2a2f55', '#121733'],
    [-0.06, '#16224d', '#44498a', '#d9806c', '#ff9a66', '#ff6f58', '#56507a', '#262342'],
    [0.00, '#283d73', '#8478a8', '#ff9b6a', '#ffae66', '#ff8248', '#87748f', '#433657'],
    [0.07, '#33558f', '#ab98b0', '#ffbe88', '#ffc98a', '#ffa865', '#a69bb0', '#5b536e'],
    [0.18, '#3b6caa', '#a6bedb', '#f3d8bc', '#ffe5c0', '#ffd6a2', '#b7c1d4', '#6a748e'],
    [0.35, '#2e6bb9', '#90bbe4', '#d4e7f4', '#fff5e2', '#fff0d6', '#c3d1e2', '#7a88a2'],
    [1.00, '#1d5bb1', '#7cb1e5', '#cbe5f6', '#ffffff', '#fffaf0', '#ccd8e6', '#7f8ea8']
  ].map(r => ({ e: r[0], c: r.slice(1).map(h => hex(h)) }));
  const MORNING = { hor: hex('#ffb0a8'), glow: hex('#ff9fa4'), mid: hex('#a596c2'), zen: hex('#2b3b82') };
  const NIGHT = { zen: '#02040c', mid: '#08122c', hor: '#15264b', sun: '#dfe8ff', glow: '#7f97d6', amb: '#34456e', shade: '#0d152c' };
  Object.keys(NIGHT).forEach(k => { NIGHT[k] = hex(NIGHT[k]); });
  const OVERCAST = hex('#9aa3b1');

  /** 空の色 (sRGB 0〜1)。e: 太陽の高さ -0.14〜1、morning: 朝らしさ 0〜1、night: 夜らしさ 0〜1、over: 曇り 0〜1 */
  function palette(e, morning, night, over) {
    e = clamp(e, DAY[0].e, 1);
    let i = 0;
    while (i < DAY.length - 2 && e > DAY[i + 1].e) i++;
    const a = DAY[i], b = DAY[i + 1], k = smooth(0, 1, (e - a.e) / (b.e - a.e));
    const p = {};
    KEYS.forEach((key, j) => { p[key] = mix(a.c[j], b.c[j], k); });
    const mk = (morning || 0) * (1 - smooth(0.02, 0.32, e));
    Object.keys(MORNING).forEach(key => { p[key] = mix(p[key], MORNING[key], mk * 0.55); });
    if (night) KEYS.forEach(key => { p[key] = mix(p[key], NIGHT[key], night); });
    if (over) ['zen', 'mid', 'hor', 'amb'].forEach(key => {
      const g = (p[key][0] + p[key][1] + p[key][2]) / 3;
      p[key] = mix(p[key], mix(OVERCAST.map(x => x * (0.5 + g)), [g, g, g], 0.5), over * 0.75);
    });
    return p;
  }

  /** 時刻 t (0 夜明け前 … 0.46 正午 … 0.88 夕焼け … 1 月夜) → 太陽の位置と空の具合 */
  const DAYEND = 0.92;
  function timeToSky(t) {
    t = clamp(t, 0, 1);
    const d = Math.min(t, DAYEND) / DAYEND;
    return {
      sunX: 0.12 + 0.76 * d,
      sunE: -0.12 + 1.02 * Math.sin(Math.PI * d),
      morning: 1 - smooth(0.38, 0.54, t),
      night: smooth(DAYEND, 0.985, t)
    };
  }
  /** 太陽の高さと朝夕から、いちばん近い時刻を返す (太陽を動かしたあと、時刻のつまみを合わせるため) */
  function skyToTime(e, morning, night) {
    if (night > 0.5) return 1;
    const s = clamp((e + 0.12) / 1.02, 0, 1), a = Math.asin(s) / Math.PI; // 0〜0.5
    return (morning > 0.5 ? a : 1 - a) * DAYEND;
  }

  /* ================= 筆の種類 ================= */
  // r: 大きさの倍率  sp: 点の間隔 (半径に対する割合)  k: 1点の濃さ  sh: 筆の形 (横, 縦)
  const BRUSH = {
    cumulus: { id: 0, label: '積雲', r: 1.0, sp: 0.32, k: 0.2, sh: [1, 1] },
    nyudo: { id: 1, label: '入道雲', r: 1.15, sp: 0.3, k: 0.22, sh: [0.85, 1.2] },
    une: { id: 2, label: '畝雲', r: 1.45, sp: 0.26, k: 0.16, sh: [1, 1] },
    haze: { id: 3, label: '霞雲', r: 2.5, sp: 0.3, k: 0.1, sh: [1, 1] },
    scale: { id: 4, label: 'うろこ雲', r: 1.25, sp: 0.24, k: 0.11, sh: [1, 1] },
    cirrus: { id: 5, label: 'すじ雲', r: 1.05, sp: 0.12, k: 0.11, sh: [1, 1] },
    hikou: { id: 6, label: '飛行機雲', r: 0.32, sp: 0.18, k: 0.2, sh: [1, 1] },
    erase: { id: 9, label: '消す', r: 1.3, sp: 0.3, k: 0.3, sh: [1, 1] }
  };

  /** 前の点から今の点まで、間隔 step で点を打つ。残りの長さを返して、次の線に持ち越す */
  function along(x0, y0, x1, y1, step, carry) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), out = [];
    let s = step - (carry || 0);
    while (s <= len) { const k = len ? s / len : 0; out.push([x0 + dx * k, y0 + dy * k]); s += step; }
    return { pts: out, carry: len - (s - step), ang: Math.atan2(dy, dx) };
  }

  /* ================= つなぎ目のない揺らぎの模様 (256×256) ================= */
  function makeNoise(size, seed) {
    size = size || 256; seed = seed || 7;
    let s = seed >>> 0;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const grads = P => { const g = new Float32Array(P * P * 2); for (let i = 0; i < P * P; i++) { const a = rnd() * Math.PI * 2; g[i * 2] = Math.cos(a); g[i * 2 + 1] = Math.sin(a); } return g; };
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
    function perlin(P) {
      const g = grads(P), out = new Float32Array(size * size);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const fx = x / size * P, fy = y / size * P, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
        const dot = (cx, cy, ox, oy) => { const k = ((cy % P) * P + (cx % P)) * 2; return g[k] * ox + g[k + 1] * oy; };
        const a = dot(ix, iy, tx, ty), b = dot(ix + 1, iy, tx - 1, ty), c = dot(ix, iy + 1, tx, ty - 1), d = dot(ix + 1, iy + 1, tx - 1, ty - 1);
        const u = fade(tx), v = fade(ty);
        out[y * size + x] = (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
      }
      return out;
    }
    function worley(P) {
      const pt = new Float32Array(P * P * 2); for (let i = 0; i < P * P * 2; i++) pt[i] = rnd();
      const out = new Float32Array(size * size);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const fx = x / size * P, fy = y / size * P, ix = Math.floor(fx), iy = Math.floor(fy);
        let m = 9;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          const cx = ix + i, cy = iy + j, k = ((((cy % P) + P) % P) * P + (((cx % P) + P) % P)) * 2;
          const d = Math.hypot(cx + pt[k] - fx, cy + pt[k + 1] - fy); if (d < m) m = d;
        }
        out[y * size + x] = m;
      }
      return out;
    }
    const sum = (list) => { const o = new Float32Array(size * size); list.forEach(([a, w]) => { for (let i = 0; i < o.length; i++) o[i] += a[i] * w; }); return o; };
    const norm = (a) => { let lo = 1e9, hi = -1e9; for (const x of a) { if (x < lo) lo = x; if (x > hi) hi = x; } const o = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.round((a[i] - lo) / (hi - lo) * 255); return o; };
    const p4 = perlin(4), p8 = perlin(8), p16 = perlin(16), p32 = perlin(32), p64 = perlin(64);
    const R = norm(sum([[p4, 1], [p8, 0.5], [p16, 0.25]]));
    const G = norm(sum([[p8, 1], [p16, 0.5], [p32, 0.25]]));
    const w = worley(8), B = new Uint8Array(size * size);
    for (let i = 0; i < B.length; i++) B[i] = Math.round(clamp(w[i] / 0.9, 0, 1) * 255);
    const A = norm(sum([[p32, 1], [p64, 0.5]]));
    const out = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) { out[i * 4] = R[i]; out[i * 4 + 1] = G[i]; out[i * 4 + 2] = B[i]; out[i * 4 + 3] = A[i]; }
    return out;
  }

  /* ================= シェーダ ================= */
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*0.5+0.5;gl_Position=vec4(a,0.0,1.0);}';
  const VS_STAMP = 'attribute vec2 a;uniform vec2 uC;uniform vec2 uS;varying vec2 vL;varying vec2 vW;' +
    'void main(){vL=a;vW=uC+a*uS;gl_Position=vec4(vW*2.0-1.0,0.0,1.0);}';

  const FS_STAMP = `precision highp float;
varying vec2 vL;varying vec2 vW;
uniform sampler2D uN;uniform float uT;uniform float uK;uniform float uA;uniform float uR;
void main(){
  vec2 l=vL;float r=length(l);vec4 o=vec4(0.0);
  if(uT<0.5){
    float wob=texture2D(uN,vW*2.0).g;
    vec2 q=l;if(q.y<0.0)q.y*=1.6;
    float rr=length(q)/(0.72+0.42*wob);
    o.r=(1.0-smoothstep(0.3,1.0,rr))*uK;
  }else if(uT<1.5){
    float wob=texture2D(uN,vW*2.5).g;
    float base=smoothstep(-0.66,-0.44,l.y);
    vec2 q=vec2(l.x/(0.7+0.4*wob),l.y);
    float m=(1.0-smoothstep(0.35,1.0,length(q)))*base;
    o.r=m*uK;o.a=m*uK*(0.55+0.45*smoothstep(-0.4,0.6,l.y));
  }else if(uT<2.5){
    float m=1.0-smoothstep(0.3,1.0,r);
    float wob=texture2D(uN,vW*3.0).r;
    float ph=(vW.y+vW.x*0.16+(texture2D(uN,vW*vec2(4.0,2.0)).g-0.5)*uR*0.5)*6.2832/max(uR*0.55,0.004)+wob*3.0;
    float band=smoothstep(0.25,0.95,0.5+0.5*sin(ph));
    float lump=1.0-texture2D(uN,vW*vec2(14.0,8.0)).b;
    lump=smoothstep(0.25,0.85,lump*0.7+texture2D(uN,vW*vec2(9.0,5.0)).g*0.5);
    o.g=m*band*lump*uK*1.25;
  }else if(uT<3.5){
    float m=1.0-smoothstep(0.0,1.0,r);m*=m;
    o.b=m*(0.5+0.5*texture2D(uN,vW*2.0).r)*uK;
  }else if(uT<4.5){
    float m=1.0-smoothstep(0.35,1.0,r);
    float sc=1.0/max(uR*2.2,0.004);
    vec2 jw=vW*sc+(texture2D(uN,vW*5.0).rg-0.5)*0.03;
    float f=texture2D(uN,jw).b;
    float cell=1.0-smoothstep(0.05,0.72,f);
    float vr=0.25+0.75*smoothstep(0.25,0.75,texture2D(uN,vW*3.0).r);
    o.g=m*cell*cell*vr*uK;
  }else if(uT<5.5){
    float c=cos(uA);float s=sin(uA);
    vec2 d=vec2(c*l.x+s*l.y,-s*l.x+c*l.y);
    float m=1.0-smoothstep(0.25,1.0,length(d*vec2(0.8,1.5)));
    vec2 w=vec2(c*vW.x+s*vW.y,-s*vW.x+c*vW.y);
    float fib=texture2D(uN,w*vec2(1.0,8.0)).r*0.55+texture2D(uN,w*vec2(2.0,19.0)).a*0.25+texture2D(uN,vW*4.0).g*0.2;
    o.b=m*smoothstep(0.25,1.0,fib)*(0.5+0.5*texture2D(uN,vW*3.0).r)*uK*1.2;
  }else if(uT<6.5){
    float m=exp(-r*r*12.0);
    o.b=m*(0.7+0.3*texture2D(uN,vW*24.0).g)*uK;
  }else{
    float m=1.0-smoothstep(0.15,1.0,r);
    o=vec4(m*uK);
  }
  gl_FragColor=o;
}`;

  const FS_COPY = 'precision highp float;varying vec2 v;uniform sampler2D uT;void main(){gl_FragColor=texture2D(uT,v);}';

  // 共通: 空の座標・雲の地図の読み出し・地面の高さ
  const COMMON = `precision highp float;
varying vec2 v;
uniform sampler2D uD;uniform sampler2D uN;
uniform float uAsp;uniform float uWind;uniform float uTime;uniform vec2 uSun;uniform float uSunR;uniform float uHor;
uniform float uScene;uniform float uOpa;
vec2 W(vec2 uv){return vec2(uv.x*uAsp+uWind,uv.y);}
vec4 D(vec2 w){float k=step(0.0,w.y)*step(w.y,1.0);return texture2D(uD,vec2(w.x,clamp(w.y,0.001,0.999)))*k;}
float farY(float x){
  float n=texture2D(uN,vec2(x*uAsp*0.35+0.13,0.71)).r*0.75+texture2D(uN,vec2(x*uAsp*1.4+0.5,0.33)).g*0.25;
  return uHor+0.01+n*0.11;
}
float nearY(float x){
  float n=texture2D(uN,vec2(x*uAsp*0.22+0.61,0.27)).r*0.8+texture2D(uN,vec2(x*uAsp*0.9+0.2,0.83)).g*0.2;
  return uHor-0.045+n*0.1;
}
float groundY(float x){
  if(uScene<0.5)return -1.0;
  if(uScene<1.5)return uHor;
  return max(farY(x),nearY(x));
}
float detail(vec2 w){
  float b1=1.0-texture2D(uN,w*5.0+vec2(uTime*0.003,0.0)).b;
  float b2=1.0-texture2D(uN,w*11.0-vec2(0.0,uTime*0.004)).b;
  float n2=texture2D(uN,w*7.0-vec2(0.0,uTime*0.005)).g;
  float n3=texture2D(uN,w*19.0+vec2(uTime*0.008,uTime*0.003)).a;
  return b1*0.38+b2*0.22+n2*0.24+n3*0.16;
}
float lowDen(float cov,float fb){return clamp((cov-(1.0-fb)*0.62*(1.0-cov*0.5))*3.2,0.0,1.0);}
`;

  // 光の筋のもと: 太陽のまわりの明るさを、雲が隠すぶんだけ減らす
  const FS_OCC = COMMON + `
void main(){
  vec2 uv=v;vec2 sd=(uv-uSun)*vec2(uAsp,1.0);float sr=length(sd);
  float m=exp(-sr*8.0)+(1.0-smoothstep(uSunR*0.7,uSunR*1.3,sr))*1.4;
  vec2 w=W(uv);vec4 d=D(w);
  float den=lowDen(d.r,detail(w));
  float a=1.0-exp(-den*3.5*(1.0+d.a));
  a=max(a,clamp(d.g*1.5,0.0,1.0)*0.85);
  a=max(a,clamp(d.b*1.2,0.0,1.0)*0.4);
  a*=uOpa;
  float g=step(groundY(uv.x),uv.y);
  gl_FragColor=vec4(vec3(m*(1.0-a)*g),1.0);
}`;

  // 放射状にぼかして、光の筋にする
  const FS_RAYS = `precision highp float;varying vec2 v;uniform sampler2D uO;uniform vec2 uSun;uniform float uLen;
void main(){
  vec2 dl=(v-uSun)*(uLen/48.0);vec2 p=v;float il=1.0;float acc=0.0;
  for(int i=0;i<48;i++){p-=dl;acc+=texture2D(uO,p).r*il;il*=0.955;}
  gl_FragColor=vec4(vec3(acc*0.045),1.0);
}`;

  const FS_MAIN = COMMON + `
uniform sampler2D uRay;uniform vec2 uRes;
uniform vec3 uZen;uniform vec3 uMid;uniform vec3 uHorC;uniform vec3 uSunC;uniform vec3 uGlowC;uniform vec3 uAmb;uniform vec3 uShade;
uniform float uSunI;uniform float uGlowI;uniform float uNight;uniform float uRays;uniform float uExt;uniform float uExp;uniform float uDisc;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 skyC(vec2 uv){
  float y=clamp((uv.y-uHor)/(1.0-uHor),0.0,1.0);
  vec3 c=mix(uHorC,uMid,smoothstep(0.0,0.42,y));
  c=mix(c,uZen,smoothstep(0.3,1.0,y));
  vec2 sd=(uv-uSun)*vec2(uAsp,1.0);float r=length(sd);
  c+=uGlowC*(exp(-r*3.2)*0.5+exp(-r*11.0)*0.65)*uGlowI;
  float low=1.0-smoothstep(0.0,0.3,uSun.y-uHor);
  c+=uGlowC*exp(-abs(uv.y-uHor)*7.0)*exp(-abs(sd.x)*1.6)*0.45*low*uGlowI;
  return c;
}
vec3 tm(vec3 c){return mix(c,0.78+0.22*(1.0-exp(-(c-0.78)/0.22)),step(0.78,c));}
void main(){
  vec2 uv=v;vec2 w=W(uv);
  vec2 sd=(uv-uSun)*vec2(uAsp,1.0);float sr=length(sd);
  vec3 col=skyC(uv);
  // 星と月 / 太陽
  if(uNight>0.01){
    vec2 g=uv*uRes/3.0;vec2 id=floor(g);float h=hash(id);
    float st=step(0.9965,h)*(1.0-smoothstep(0.05,0.5,length(fract(g)-0.5)))*(0.5+0.9*hash(id+3.7));
    st*=0.65+0.35*sin(uTime*1.7+h*60.0);
    col+=vec3(st)*uNight*smoothstep(uHor,uHor+0.15,uv.y);
    vec2 q=sd/uSunR;float md=length(q);
    float disc=1.0-smoothstep(0.94,1.0,md);
    float mare=texture2D(uN,q*0.22+vec2(0.31,0.57)).r;
    float lit=smoothstep(-0.35,0.15,q.x*0.8+0.25);
    vec3 moon=uSunC*(0.78+0.3*smoothstep(0.35,0.7,mare))*(0.55+0.45*lit);
    col=mix(col,moon*1.15,disc*uNight);
  }
  float core=(1.0-smoothstep(uSunR*0.82,uSunR,sr))*uDisc;
  col+=uSunC*core*5.0*(1.0-uNight);
  // 雲
  vec4 d=D(w);
  vec2 ld=-sd/(sr+0.00001);
  float fwd=exp(-sr*4.2);
  // 高い雲
  float hn=texture2D(uN,w*7.0-vec2(0.0,uTime*0.005)).g;
  float hb=d.b*(0.65+0.7*hn);
  float hA=clamp(hb*1.15,0.0,1.0)*0.85*uOpa;
  vec3 hiC=mix(uAmb*1.05,uSunC*1.2,0.55)*(0.4+0.6*uSunI)+uSunC*fwd*1.8*uSunI;
  // 中くらいの雲
  float m3=texture2D(uN,w*19.0+vec2(uTime*0.008,uTime*0.003)).a;
  float mden=clamp(d.g*(0.8+0.4*m3)*1.5-0.06,0.0,1.0);
  float mo=(D(w+ld*0.012).g+D(w+ld*0.03).g)*0.5;
  float mT=exp(-mo*1.8);
  vec3 midC=mix(uShade,uAmb,0.35+0.65*mT)*0.95+uSunC*uSunI*(0.25+0.75*mT)+uSunC*uSunI*fwd*1.2;
  float mA=(1.0-exp(-mden*2.7))*uOpa;
  // 低い雲: 太陽のほうへたどって、届く光を計算する
  float fb=detail(w);
  float den=lowDen(d.r,fb);
  float tow=d.a;
  float od=0.0;float s=0.004;
  for(int i=0;i<6;i++){s*=1.6;vec4 q=D(w+ld*s);od+=(q.r*(1.0+q.a*1.3)+q.g*0.25)*s;}
  float T=exp(-od*uExt);
  float T2=exp(-od*uExt*0.22);
  float pw=1.0-exp(-den*5.0);
  float top=1.0-D(w+vec2(0.0,0.035)).r*0.75;
  vec3 amb=mix(uShade,uAmb,clamp(top*(1.0-tow*0.45)*(0.55+0.45*fb),0.0,1.0));
  vec3 dir=uSunC*uSunI*(T*mix(1.0,pw,0.55)*1.15+T2*0.32);
  float edge=1.0-den;
  vec3 rim=uSunC*uSunI*fwd*edge*edge*smoothstep(0.0,0.22,den)*3.2*(0.35+0.65*T);
  float under=1.0-smoothstep(0.0,0.5,uv.y-uHor);
  vec3 lowC=amb*(0.72+0.34*den)+dir+rim+uGlowC*uGlowI*(0.12+0.9*fwd)*under*(0.4+0.6*T2)*0.55;
  float lA=(1.0-exp(-den*3.2*(1.0+tow)))*uOpa;
  float gy=groundY(uv.x);
  float sky=smoothstep(gy,gy+0.004,uv.y);
  col=mix(col,hiC,hA*sky);
  col=mix(col,midC,mA*sky);
  col=mix(col,lowC,lA*sky);
  // 光の筋
  float ray=texture2D(uRay,uv).r;
  col+=uSunC*ray*uRays*(1.0-lA*0.55);
  // 地面: 海 / 丘
  if(uScene>0.5&&uv.y<gy){
    if(uScene<1.5){
      float dep=clamp((gy-uv.y)/max(gy,0.01),0.0,1.0);
      vec3 refl=skyC(vec2(uv.x,gy+(gy-uv.y)*2.2));
      vec3 sea=mix(refl*0.55,mix(uShade,uZen,0.4)*0.55,smoothstep(0.0,1.0,dep));
      float rip=texture2D(uN,vec2(uv.x*uAsp*3.0+uTime*0.004,uv.y*28.0/(dep+0.25)+uTime*0.01)).r;
      float gx=(uv.x-uSun.x)*uAsp;
      float colw=exp(-gx*gx/(0.0012+dep*0.03));
      float glit=colw*smoothstep(0.5,0.85,rip)*step(uHor,uSun.y)*(1.0-uNight*0.6);
      sea+=uSunC*glit*uSunI*(1.4-dep)*1.4;
      sea+=uGlowC*colw*0.18*uGlowI;
      col=sea;
    }else{
      float ny=nearY(uv.x);
      vec3 land=mix(uShade*0.35,vec3(0.035,0.07,0.045),clamp(uSunI*(1.0-uNight),0.0,1.0))*(0.35+0.65*uSunI);
      vec3 farC=mix(land*1.4,uHorC*0.8,0.58);
      farC=mix(farC,uHorC,0.25*(1.0-smoothstep(0.0,0.03,gy-uv.y)));
      float tex=texture2D(uN,vec2(uv.x*uAsp*9.0,uv.y*14.0)).g*0.6+texture2D(uN,vec2(uv.x*uAsp*31.0,uv.y*40.0)).a*0.4;
      float dn=clamp((ny-uv.y)/0.12,0.0,1.0);
      vec3 nearC=land*mix(1.7,0.75,dn)*(0.8+0.4*tex);
      nearC=mix(nearC,farC*0.9,0.25*(1.0-dn));
      float gx=(uv.x-uSun.x)*uAsp;
      farC+=uGlowC*uGlowI*exp(-gx*gx*6.0)*0.12;
      vec3 hill=uv.y<ny?nearC:farC;
      float rimL=exp(-(gy-uv.y)*300.0)*0.3*exp(-gx*gx*3.0);
      hill+=uSunC*rimL*uSunI;
      col=hill;
    }
  }
  col=tm(col*uExp);
  col=pow(max(col,0.0),vec3(1.0/2.2));
  col+=(hash(uv*uRes+fract(uTime*0.37))-0.5)/255.0;
  gl_FragColor=vec4(col,1.0);
}`;

  /* ================= エンジン ================= */
  function create(canvas, opts) {
    opts = opts || {};
    const TEX = opts.size || 1024, UNDO = opts.undo || 10;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }) ||
      canvas.getContext('experimental-webgl');
    if (!gl) throw new Error('この端末では WebGL が使えません');

    const st = {
      sunX: 0.7, sunE: 0.2, morning: 0, night: 0, moonX: 0.68, moonY: 0.74,
      over: 0, scene: 0, rays: 0.8, wind: 0.12, opacity: 1, sunSize: 1, exposure: 1
    };
    let P = {}, quality = Math.min(opts.maxScale || 1.6, window.devicePixelRatio || 1), cssW = 1, cssH = 1;
    let windOff = 0, last = 0, clock = 0, dirty = true;
    let dens = null, undo = [], undoN = 0, noiseTex = null, occ = null, rays = null, quad = null, sq = null;
    const ft = []; let lastAdapt = 0;

    function sh(type, src) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('シェーダ: ' + gl.getShaderInfoLog(s));
      return s;
    }
    function prog(vs, fs) {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('シェーダ: ' + gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    }
    function tex(w, h, data, repeat) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data || null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const wr = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
      return t;
    }
    function target(w, h, repeat, data) {
      const t = tex(w, h, data, repeat), f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { t, f, w, h };
    }
    function init() {
      P.stamp = prog(VS_STAMP, FS_STAMP);
      P.copy = prog(VS, FS_COPY);
      P.occ = prog(VS, FS_OCC);
      P.rays = prog(VS, FS_RAYS);
      P.main = prog(VS, FS_MAIN);
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      sq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sq);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      noiseTex = tex(256, 256, makeNoise(256, 11), true);
      dens = target(TEX, TEX, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dens.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      undo = []; undoN = 0; occ = rays = null;
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
      gl.enableVertexAttribArray(0);
      resize(true);
    }

    function resize(force) {
      const r = canvas.getBoundingClientRect();
      cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
      const w = Math.round(cssW * quality), h = Math.round(cssH * quality);
      if (!force && canvas.width === w && canvas.height === h) return;
      canvas.width = w; canvas.height = h;
      const qw = Math.max(8, Math.round(w / 4)), qh = Math.max(8, Math.round(h / 4));
      [occ, rays].forEach(x => { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } });
      occ = target(qw, qh, false); rays = target(qw, qh, false);
      dirty = true;
    }

    function draw(p, target, buf, count) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null);
      gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf || quad);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, count || 3);
    }
    function bindTex(p, name, t, unit) {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      if (p.u[name]) gl.uniform1i(p.u[name], unit);
    }
    function copy(src, dst) {
      gl.disable(gl.BLEND); gl.useProgram(P.copy.p); bindTex(P.copy, 'uT', src.t, 0); draw(P.copy, dst);
    }

    /* ---------- 筆 ---------- */
    function stampOne(type, x, y, r, k, ang) {
      const b = BRUSH[type] || BRUSH.cumulus;
      const p = P.stamp;
      gl.useProgram(p.p);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.blendEquation(b.id === 9 ? gl.FUNC_REVERSE_SUBTRACT : gl.FUNC_ADD);
      bindTex(p, 'uN', noiseTex, 0);
      gl.uniform1f(p.u.uT, b.id); gl.uniform1f(p.u.uK, k); gl.uniform1f(p.u.uA, ang || 0); gl.uniform1f(p.u.uR, r);
      const sx = r * b.sh[0], sy = r * b.sh[1];
      x = x - Math.floor(x);
      const xs = [x]; if (x - sx < 0) xs.push(x + 1); if (x + sx > 1) xs.push(x - 1);
      xs.forEach(cx => {
        gl.uniform2f(p.u.uC, cx, y); gl.uniform2f(p.u.uS, sx, sy);
        draw(p, dens, sq, 6);
      });
      gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND);
      dirty = true;
    }

    function snapshotUndo() {
      if (!undo[undoN % UNDO]) undo[undoN % UNDO] = target(TEX, TEX, true);
      copy(dens, undo[undoN % UNDO]);
      undoN++;
      if (undoN > UNDO) undo.base = undoN - UNDO; // これより前には戻れない
    }

    /* ---------- 描く ---------- */
    function uniforms(p) {
      const u = p.u;
      const night = st.night;
      const sunY = st.sunE * 0.8 + horizon() + 0.02;
      const sx = night > 0.5 ? st.moonX : st.sunX, sy = night > 0.5 ? st.moonY : sunY;
      gl.uniform1f(u.uAsp, cssW / cssH); gl.uniform1f(u.uWind, windOff); gl.uniform1f(u.uTime, clock);
      gl.uniform2f(u.uSun, sx, sy);
      gl.uniform1f(u.uSunR, (night > 0.5 ? 0.034 : 0.03) * st.sunSize);
      gl.uniform1f(u.uHor, horizon()); gl.uniform1f(u.uScene, st.scene);
      gl.uniform1f(u.uOpa, st.opacity);
      return { sx, sy };
    }
    function horizon() { return st.scene ? 0.15 : 0.04; }

    function render() {
      const pal = palette(st.sunE, st.morning, st.night, st.over);
      const L = {}; Object.keys(pal).forEach(k => { L[k] = lin(pal[k]); });
      // 夜は月明かり、昼は太陽の高さで光の強さが変わる
      const sunUp = smooth(-0.13, 0.04, st.sunE);
      const sunI = (sunUp * (1 - st.over * 0.6)) * (1 - st.night) + 0.38 * st.night;
      const glowI = (0.35 + 0.65 * sunUp) * (1 - 0.5 * smooth(0.25, 1, st.sunE)) * (1 - st.over * 0.55) * (1 - st.night) + 0.35 * st.night;
      const rayK = st.rays * (0.55 + 0.9 * (1 - smooth(0.05, 0.5, st.sunE))) * (1 - st.over * 0.5) * (1 - st.night * 0.6);

      // 1. 光の筋のもと
      gl.disable(gl.BLEND);
      let p = P.occ; gl.useProgram(p.p);
      const pos = uniforms(p);
      bindTex(p, 'uD', dens.t, 0); bindTex(p, 'uN', noiseTex, 1);
      draw(p, occ);
      // 2. 放射状にぼかす
      p = P.rays; gl.useProgram(p.p);
      bindTex(p, 'uO', occ.t, 0);
      gl.uniform2f(p.u.uSun, pos.sx, pos.sy); gl.uniform1f(p.u.uLen, 0.95);
      draw(p, rays);
      // 3. 仕上げ
      p = P.main; gl.useProgram(p.p);
      uniforms(p);
      bindTex(p, 'uD', dens.t, 0); bindTex(p, 'uN', noiseTex, 1); bindTex(p, 'uRay', rays.t, 2);
      const u = p.u;
      gl.uniform2f(u.uRes, cssW, cssH);
      gl.uniform3fv(u.uZen, L.zen); gl.uniform3fv(u.uMid, L.mid); gl.uniform3fv(u.uHorC, L.hor);
      gl.uniform3fv(u.uSunC, L.sun); gl.uniform3fv(u.uGlowC, L.glow); gl.uniform3fv(u.uAmb, L.amb); gl.uniform3fv(u.uShade, L.shade);
      gl.uniform1f(u.uSunI, sunI); gl.uniform1f(u.uGlowI, glowI); gl.uniform1f(u.uNight, st.night);
      gl.uniform1f(u.uRays, rayK * 0.85); gl.uniform1f(u.uExt, 24); gl.uniform1f(u.uExp, st.exposure);
      gl.uniform1f(u.uDisc, (1 - st.over * 0.7) * smooth(-0.04, 0.02, st.sunE));
      draw(p, null);
      dirty = false;
    }

    function frame(now) {
      now = now || performance.now();
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now;
      clock += dt;
      windOff = (windOff + st.wind * st.wind * 0.012 * dt) % 1;
      if (cssW !== canvas.clientWidth || cssH !== canvas.clientHeight) resize();
      render();
      // 重いときは画面の細かさを下げる
      ft.push(dt); if (ft.length > 40) ft.shift();
      if (opts.adapt !== false && now - lastAdapt > 1500 && ft.length >= 40) {
        const avg = ft.reduce((a, b) => a + b, 0) / ft.length;
        if (avg > 0.024 && quality > 0.65) { quality = Math.max(0.65, quality * 0.85); lastAdapt = now; ft.length = 0; resize(true); }
        else if (avg < 0.0175 && quality < Math.min(opts.maxScale || 1.6, window.devicePixelRatio || 1) - 0.05) { quality = Math.min(quality * 1.08, window.devicePixelRatio || 1); lastAdapt = now; ft.length = 0; resize(true); }
      }
    }

    /* ---------- 保存 (雲の地図を PNG 2枚にする。透明が絡むと色が壊れるので、RGB と A を分ける) ---------- */
    function readDensity() {
      const px = new Uint8Array(TEX * TEX * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dens.f);
      gl.readPixels(0, 0, TEX, TEX, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return px;
    }
    function exportDensity() {
      const px = readDensity();
      let any = false; for (let i = 0; i < px.length; i += 4) if (px[i] | px[i + 1] | px[i + 2]) { any = true; break; }
      if (!any) return null;
      const mk = (f) => {
        const c = document.createElement('canvas'); c.width = c.height = TEX;
        const g = c.getContext('2d'), im = g.createImageData(TEX, TEX);
        for (let i = 0; i < px.length; i += 4) f(im.data, px, i);
        g.putImageData(im, 0, 0); return c.toDataURL('image/png');
      };
      return {
        rgb: mk((o, s, i) => { o[i] = s[i]; o[i + 1] = s[i + 1]; o[i + 2] = s[i + 2]; o[i + 3] = 255; }),
        a: mk((o, s, i) => { o[i] = o[i + 1] = o[i + 2] = s[i + 3]; o[i + 3] = 255; })
      };
    }
    function importDensity(d) {
      return new Promise((res) => {
        if (!d || !d.rgb) return res(false);
        const load = src => new Promise((ok, ng) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ng; im.src = src; });
        Promise.all([load(d.rgb), load(d.a || d.rgb)]).then(([a, b]) => {
          const read = im => { const c = document.createElement('canvas'); c.width = c.height = TEX; const g = c.getContext('2d'); g.drawImage(im, 0, 0, TEX, TEX); return g.getImageData(0, 0, TEX, TEX).data; };
          const A = read(a), B = read(b), px = new Uint8Array(TEX * TEX * 4);
          for (let i = 0; i < px.length; i += 4) { px[i] = A[i]; px[i + 1] = A[i + 1]; px[i + 2] = A[i + 2]; px[i + 3] = d.a ? B[i] : 0; }
          gl.bindTexture(gl.TEXTURE_2D, dens.t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TEX, TEX, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
          dirty = true; res(true);
        }).catch(() => res(false));
      });
    }

    init();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (opts.onLost) opts.onLost(); });
    canvas.addEventListener('webglcontextrestored', () => { try { init(); if (opts.onRestored) opts.onRestored(); } catch (e) { } });

    const api = {
      gl, BRUSH,
      get state() { return Object.assign({}, st); },
      get quality() { return quality; },
      set(o) { Object.assign(st, o); dirty = true; return api; },
      /** 時刻 0〜1 で空を決める (太陽の位置・朝夕・夜) */
      setTime(t) { Object.assign(st, timeToSky(t)); return api; },
      time() { return skyToTime(st.sunE, st.morning, st.night); },
      /** 太陽 (夜は月) を画面の位置 (0〜1、下が0) へ */
      moveSun(x, y) {
        if (st.night > 0.5) { st.moonX = clamp(x, 0, 1); st.moonY = clamp(y, horizon() + 0.03, 0.97); }
        else { st.sunX = clamp(x, 0, 1); st.sunE = clamp((y - horizon() - 0.02) / 0.8, -0.14, 1); }
        return api;
      },
      sunScreen() {
        const night = st.night > 0.5;
        return { x: night ? st.moonX : st.sunX, y: night ? st.moonY : st.sunE * 0.8 + horizon() + 0.02 };
      },
      /** 画面の座標 (CSS px、左上が0) → 空の座標 */
      toWorld(px, py) { return { x: ((px / cssH + windOff) % 1 + 1) % 1, y: 1 - py / cssH }; },
      /** 画面の長さ (CSS px) → 空の長さ */
      radius(cssPx) { return cssPx / cssH; },
      beginStroke() { snapshotUndo(); },
      canUndo() { return undoN > (undo.base || 0); },
      undo() {
        if (!api.canUndo()) return false;
        undoN--; copy(undo[undoN % UNDO], dens); dirty = true; return true;
      },
      stamp(type, x, y, r, k, ang) {
        const b = BRUSH[type] || BRUSH.cumulus;
        stampOne(type, x, y, r, k === undefined ? b.k : k, ang);
      },
      clear(keepUndo) {
        if (keepUndo) snapshotUndo();
        gl.bindFramebuffer(gl.FRAMEBUFFER, dens.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); dirty = true;
      },
      /** おまかせの空。seed を変えると別の空になる */
      randomize(seed, o) {
        o = o || {};
        let s = (seed || 1) >>> 0;
        const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
        api.clear(o.undo !== false);
        const asp = cssW / cssH, x0 = windOff;
        const sx = x => x0 + x * asp;            // 画面の横 0〜1 → 空の座標
        const pick = R();
        const strokeLine = (type, xa, ya, xb, yb, r, k) => {
          const b = BRUSH[type], step = r * b.sp, a = along(sx(xa), ya, sx(xb), yb, step, 0);
          a.pts.forEach(q => stampOne(type, q[0], q[1] + (R() - 0.5) * r * 0.25, r * (0.8 + R() * 0.4), k || b.k, a.ang));
        };
        // 入道雲: 下は横に広く、上へ行くほどもこもこ大きく
        const tower = (x, yb, h, r) => {
          const n = Math.round(h / (r * 0.35));
          for (let i = 0; i <= n; i++) {
            const f = i / n, y = yb + h * f, rr = r * (0.75 + 0.45 * Math.sin(Math.PI * Math.min(1, f * 1.15)) + 0.25 * f);
            const k = f < 0.15 ? 4 : 3;
            for (let j = 0; j < k; j++) stampOne('nyudo', sx(x) + (R() - 0.5) * r * (f < 0.15 ? 3.0 : 1.2 + 1.4 * f), y + (R() - 0.5) * r * 0.3, rr * (0.8 + R() * 0.3), BRUSH.nyudo.k, 0);
          }
        };
        // 高い空
        if (pick < 0.4) for (let i = 0; i < 3 + R() * 3; i++) { const y = 0.6 + R() * 0.35, x = R() * 0.8; strokeLine('cirrus', x, y, x + 0.25 + R() * 0.4, y + (R() - 0.5) * 0.15, 0.045 + R() * 0.03); }
        else if (pick < 0.7) { const y = 0.55 + R() * 0.25; for (let i = 0; i < 5; i++) strokeLine('scale', R() * 0.2 - 0.1, y + i * 0.04 + R() * 0.02, 1.1, y + i * 0.045 + (R() - 0.5) * 0.05, 0.07 + R() * 0.03); }
        else { for (let i = 0; i < 3; i++) { const y = 0.5 + R() * 0.4; strokeLine('haze', -0.1, y, 1.1, y + (R() - 0.5) * 0.1, 0.12); } }
        if (R() < 0.35) { const y = 0.7 + R() * 0.2; strokeLine('hikou', -0.05, y, 1.05, y + (R() - 0.5) * 0.3, 0.012, 0.25); }
        // 低い空
        let towerX = null;
        if (R() < 0.3) { towerX = 0.2 + R() * 0.6; tower(towerX, 0.1 + R() * 0.08, 0.3 + R() * 0.2, 0.07 + R() * 0.02); }
        const n = 3 + Math.floor(R() * 3), used = [];
        if (towerX !== null) used.push([towerX, 0.15]);
        for (let i = 0; i < n; i++) {
          let x = 0, y = 0, ok = false;
          for (let tr = 0; tr < 12 && !ok; tr++) { x = R() * 1.1 - 0.05; y = 0.13 + R() * 0.3; ok = used.every(u => Math.abs(u[0] - x) > 0.28 || Math.abs(u[1] - y) > 0.12); }
          if (!ok) continue;
          used.push([x, y]);
          const far = 1 - (y - 0.13) / 0.3 * 0.45, w = (0.1 + R() * 0.2) * far, r = (0.035 + R() * 0.025) * far;
          strokeLine('cumulus', x - w / 2, y, x + w / 2, y + (R() - 0.5) * 0.02, r);
          if (R() < 0.7) strokeLine('cumulus', x - w / 4, y + r * 0.7, x + w / 5, y + r * 0.9, r * 0.8);
        }
        return api;
      },
      frame, render, resize,
      /** 今の空を画像 (PNG の dataURL) にする */
      snapshot() { render(); return canvas.toDataURL('image/png'); },
      exportDensity, importDensity
    };
    return api;
  }

  return { create, palette, timeToSky, skyToTime, along, makeNoise, BRUSH, VERSION: '1.0.0',
    SHADERS: { VS, VS_STAMP, FS_STAMP, FS_COPY, FS_OCC, FS_RAYS, FS_MAIN } };
});
