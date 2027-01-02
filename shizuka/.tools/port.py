# アーティファクトを取り込んだあと、アプリだけの直しを当てる。
#   python3 shizuka/.tools/port.py shizuka
# 目印が合わなければ、何も書かずに止まる (アーティファクトの中身が変わった合図。目で見て直す)
import sys, os
d = sys.argv[1]
def rd(f): return open(os.path.join(d, f), encoding='utf8').read()
H, C, J = rd('index.html'), rd('styles.css'), rd('app.js')
def one(s, a, b, n=1):
    if s.count(a) != n: sys.exit('目印が合わない (%d): %s' % (s.count(a), a[:90]))
    return s.replace(a, b)

# --- index.html: 帯の色、アイコン、説明、よはくの物さし、版の番号
H = one(H, '<meta name="theme-color" content="#151a2e">', '<meta name="theme-color" content="#000000">')
H = one(H, '<link rel="icon" href="./icon.svg" type="image/svg+xml">', '<link rel="icon" href="./icon-192.png" type="image/png">')
H = one(H, '<meta name="claude:search"', '<meta name="description"')
H = one(H, '<canvas id="c"', '<i id="safe" aria-hidden="true"></i>\n<canvas id="c"')
H = one(H, '<div id="rows"></div></div>', '<div id="rows"></div><small id="ver"></small></div>')

# --- styles.css: 根っこの高さ、時計と下の棒のよはく
C = one(C, ':root{--w:#f2f0ea;', ':root{--sa:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px);--w:#f2f0ea;')
C = one(C, 'html,body{height:100%;', '''/* 根っこは 100vh + relative (置き場の落とし穴の表)。Safari のタブだけ 100dvh */
@media (display-mode:browser){html,body{height:100dvh!important}}
html,body{height:100vh;position:relative;''')
C = one(C, 'canvas{position:fixed;', '/* 時計と下の棒のよはくを、絵のほう (app.js の UP・DN) へ渡す物さし */\n#safe{position:absolute;visibility:hidden;width:0;padding:var(--sa) 0 var(--sb)}\ncanvas{position:absolute;')
C = one(C, '.s{position:fixed;', '.s{position:absolute;')
C = one(C, 'padding:12vh 28px 36px}', 'padding:max(12vh,calc(var(--sa) + 20px)) 28px max(36px,calc(var(--sb) + 16px))}')
# 一覧は時計の下から始める。中をスクロールしても、字が時計の後ろへ行かない
C = one(C, '#list{background:#000;padding:22px 20px;', '#list{background:#000;top:var(--sa);padding:22px 20px calc(22px + var(--sb));')
C = one(C, '#hud .t{position:absolute;top:22px;', '#hud .t{position:absolute;top:calc(22px + var(--sa));')
C = one(C, 'padding:0 24px 28px;background', 'padding:0 24px max(28px,calc(var(--sb) + 12px));background')
C = one(C, '#hang{display:flex;flex-direction:column;padding:22px 0 26px}', '#hang{display:flex;flex-direction:column;padding:calc(22px + var(--sa)) 0 max(26px,calc(var(--sb) + 12px))}')
C += '#ver{display:block;text-align:center;font-size:12px;color:var(--d);margin-top:16px}\n'

# --- app.js
# 記録は殻の置き場 (kakugawari:shizuka) の data.app。こわれた中身でも開けるように、形を見てから使う
i = J.index("let sv={m:{},b:{},fail:{},open:0,mute:false};try{"); k = J.index('sv.open=cl(', i)
J = J[:i] + '''/* 記録は殻の置き場 (kakugawari:shizuka) の data.app。こわれた中身でも開けるように、形を見てから使う */
const store=Shell.createStore({app:APP.id});
let sv=(o=>{const O=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},N=v=>Number.isFinite(v)&&v>=0,I=v=>Array.isArray(v)?v.filter(Number.isInteger):[];o=O(o);const r={m:{},b:{},fail:{},open:N(o.open)?o.open:0,mute:o.mute===true,ship:o.ship,fl:o.fl,own:I(o.own),ownf:I(o.ownf)};
 if(N(o.yen))r.yen=Math.floor(o.yen);ST.forEach((_,i)=>{const m=O(o.m)[i],b=O(o.b)[i],f=O(o.fail)[i];if(Array.isArray(m))r.m[i]=[0,1,2].map(k=>m[k]?1:0);if(N(b))r.b[i]=b;if(N(f))r.fail[i]=f|0});return r})(store.data.app);
''' + J[k:]
J = one(J, "const save=()=>{try{localStorage.setItem('shizuka-v1',JSON.stringify(sv))}catch(e){}};", 'const save=()=>{store.data.app=sv;store.save()};')
# 大きさは窓ではなく絵の入れ物から。上下のよはく (UP・DN) も読む
J = one(J, "function size(){D=Math.min(2,devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*D;cv.height=VH*D}addEventListener('resize',size);size();",
 "let UP=0,DN=0; // 時計と下の棒のよはく\nfunction size(){const q=getComputedStyle($('safe'));UP=parseFloat(q.paddingTop)||0;DN=parseFloat(q.paddingBottom)||0;D=Math.min(2,devicePixelRatio||1);VW=cv.clientWidth;VH=cv.clientHeight;cv.width=VW*D;cv.height=VH*D}addEventListener('resize',size);if(window.ResizeObserver)new ResizeObserver(()=>{if(cv.clientWidth!==VW||cv.clientHeight!==VH)size()}).observe(cv);size();")
J = one(J, "const top=75,bot=", "const top=75+UP,bot=")
J = one(J, 'y=cl(t[1],90,VH-m)', 'y=cl(t[1],90+UP,VH-m-DN)')
J = one(J, "t[1]>VH||t[1]<0){const m=30", "t[1]>VH-DN||t[1]<UP){const m=30")
J = one(J, "c.fillRect(20,14,L,3);c.fillStyle=q<.2?R:W;c.fillRect(20,14,L*q,3);c.fillStyle=W;c.fillRect(20+L*s.eco,10,1.5,11);", "c.fillRect(20,UP+14,L,3);c.fillStyle=q<.2?R:W;c.fillRect(20,UP+14,L*q,3);c.fillStyle=W;c.fillRect(20+L*s.eco,UP+10,1.5,11);")
# 指を離した合図が届かないと、押しっぱなしのまま次の指もきかなくなる。1 本目の指 (isPrimary) が来たら、前の指は もういない
J = one(J, "cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();", "cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(e.isPrimary)release();")
J = one(J, "addEventListener('blur',release);", "for(const n of['touchend','touchcancel'])addEventListener(n,e=>{if(!e.touches.length)release()},{capture:true,passive:true});\naddEventListener('blur',release);addEventListener('pagehide',release);")
# 噴射のすぐあとに「一覧」を押すと、噴射の音が鳴りつづけていた
J = one(J, "if(eng)eng.gain.setTargetAtTime(g.th*.5,ac.currentTime,.03);\n", "\n")
# 時計を止めて自分で進められるようにする (ui-check 用)
J = one(J, "function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;now+=dt;", "let still=false;\nfunction frame(ts){requestAnimationFrame(frame);const dt=cl((ts-last)/1000||0,0,.05);last=ts;if(!still)tick(dt)}\nfunction tick(dt,dr=1){now+=dt;if(eng)eng.gain.setTargetAtTime(mode==='play'?g.th*.5:0,ac.currentTime,.03);")
J = one(J, "if(mode!=='hangar')camera(dt);draw()}", "if(mode!=='hangar')camera(dt);if(dr)draw()}")
J = one(J, "marks();title();requestAnimationFrame(frame);", '''$('ver').textContent='版 '+PWA.build;
marks();title();requestAnimationFrame(frame);
/* ui-check 用の入口。still=true で時計を止め、tick(秒, 描くか) で自分で進める */
window.__app={get still(){return still},set still(v){still=v},tick,ST,SH,FL,step,fresh,ready,title,sc,inp,store,get g(){return g},get mode(){return mode},get sv(){return sv},get ep(){return ep},get cam(){return cam},get ac(){return ac},get eng(){return eng},get safe(){return[UP,DN]},get view(){return[VW,VH]}};''')

for f, s in (('index.html', H), ('styles.css', C), ('app.js', J)): open(os.path.join(d, f), 'w', encoding='utf8').write(s)
print('直しを当てた')
