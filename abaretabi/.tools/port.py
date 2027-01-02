# アーティファクトを取り込んだあと、アプリだけの直しを当てる。
#   python3 abaretabi/.tools/port.py abaretabi
# 目印が合わなければ、何も書かずに止まる (アーティファクトの中身が変わった合図。目で見て直す)
import sys, os
d = sys.argv[1]
def rd(f): return open(os.path.join(d, f), encoding='utf8').read()
H, C, J = rd('index.html'), rd('styles.css'), rd('app.js')
def one(s, a, b, n=1):
    if s.count(a) != n: sys.exit('目印が合わない (%d): %s' % (s.count(a), a[:90]))
    return s.replace(a, b)

# --- index.html: 字を中に入れる、説明、帯の色、版の番号
i = H.index('<link rel="stylesheet" href="https://fonts.googleapis.com'); H = H[:i] + H[H.index('\n', i) + 1:]
H = one(H, '<link rel="icon" href="./icon.svg" type="image/svg+xml">', '<link rel="icon" href="./icon-192.png" type="image/png">')
H = one(H, '<meta name="claude:search"', '<meta name="description"')
H = one(H, '<meta name="theme-color" content="#1b0f2b">', '<meta name="theme-color" content="THEME">')
H = one(H, '<link rel="stylesheet" href="./styles.css">', ''.join('<link rel="preload" href="./fonts/%s.woff2" as="font" type="font/woff2" crossorigin>\n' % f for f in ('yuji-boku', 'dela-gothic-one', 'mplus-rounded-800')) + '<link rel="stylesheet" href="./styles.css">')
H = one(H, '<button class="sub" id="quit">タイトルへ</button></div></div>', '<button class="sub" id="quit">タイトルへ</button></div><small id="ver"></small></div>')

# --- styles.css: 根っこの高さ、時計と下の棒のよはく
C = one(C, ':root{color-scheme:dark;--bg:#1b0f2b;', '''/* 字は使う分だけを入れてある (fonts/。足りない字が出たら fonts.test.js が落ちる)。ネットが無くても同じ字で出る */
@font-face{font-family:"Yuji Boku";src:url(./fonts/yuji-boku.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Dela Gothic One";src:url(./fonts/dela-gothic-one.woff2) format("woff2");font-display:swap}
@font-face{font-family:"M PLUS Rounded 1c";font-weight:800;src:url(./fonts/mplus-rounded-800.woff2) format("woff2");font-display:swap}
:root{--sa:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px);color-scheme:dark;--bg:#1c2140;''')
C = one(C, 'html,body{margin:0;height:100%;overflow:hidden;', '''/* 根っこは 100vh + relative (置き場の落とし穴の表)。Safari のタブだけ 100dvh。地の色は いちばん下の色と同じ */
@media (display-mode:browser){html,body{height:100dvh!important}}
html,body{margin:0;height:100vh;position:relative;overflow:hidden;''')
C = one(C, '#hud{background:linear-gradient(#120a22cc,transparent 96px);position:absolute;inset:0;pointer-events:none;padding:8px 10px;', '/* 絵は画面の上のはしまで描き、字とボタンだけ時計の下へ下げる (--sa) */\n#hud{background:linear-gradient(#120a22cc,transparent calc(96px + var(--sa)));position:absolute;inset:0;pointer-events:none;padding:calc(8px + var(--sa)) 10px 8px;')
C = one(C, '#pause{position:absolute;right:6px;top:70px;', '#pause{position:absolute;right:6px;top:calc(70px + var(--sa));')
C = one(C, 'position:absolute;left:12px;top:78px;font-size:18px;', 'position:absolute;left:12px;top:calc(78px + var(--sa));font-size:18px;')
C = one(C, 'position:absolute;left:0;right:0;top:26%;text-align:center;', 'position:absolute;left:0;right:0;top:calc(26% + var(--sa));text-align:center;')
C = one(C, 'padding:16px 20px max(18px,7vh);', 'padding:calc(16px + var(--sa)) 20px max(18px,7vh,calc(10px + var(--sb)));')
C = one(C, '#title h1{position:absolute;top:5%;', '#title h1{position:absolute;top:max(5%,calc(var(--sa) + 14px));')
C += '#ver{position:absolute;left:0;right:0;bottom:calc(10px + var(--sb));font-size:12px;opacity:.7}\n'

# --- app.js: 記録、入口、スティック、版
i = J.index("try{const s=JSON.parse(localStorage.getItem('neon-yokocho')"); k = J.index('const act=(type,x,z)', i)
J = J[:i] + '''/* 記録は殻の置き場 (kakugawari:abaretabi) の data.app。こわれた中身でも開けるように、形を見てから使う */
const store=Shell.createStore({app:APP.id});{let s=store.data.app;if(!s||typeof s!=='object'||Array.isArray(s))s=store.data.app={};if([0,1,2].includes(s.lv))lv=s.lv;if(s.sound===false)sound=false;if(s.best&&typeof s.best==='object')for(const k of[0,1,2])if(s.best[k]>0&&isFinite(s.best[k]))best[k]=+s.best[k]}
const save=()=>{Object.assign(store.data.app,{lv,sound,best});store.save()};
''' + J[k:]
i = J.index('const hot=window.claude?.hot;'); k = J.index('window.neon={', i); J = J[:i] + 'boot();\n' + J[k:]
J = one(J, 'window.neon={', '/* ui-check 用の入口。still=true で時計を止め、step で自分で進める */let still=false;\nwindow.__app={get still(){return still},set still(v){still=v},get ready(){return ready},get ac(){return ac},get song(){return song},get held(){return[sid,ptr.size,heldA]},useStage,nextStage,store,inp,')
J = one(J, 'const dt=Math.min(70,t-prev);prev=t;', 'const dt=clamp(t-prev,0,70);prev=t;if(still)return;')
# 指を離した合図が届かなかったとき、次にふれた時に直す
J = one(J, "pad.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();", "const fresh=new Set();pad.addEventListener('pointerdown',e=>{fresh.add(e.pointerId);e.preventDefault();initAudio();")
J = one(J, "pad.addEventListener('pointerup',rel);pad.addEventListener('pointercancel',rel);", '''pad.addEventListener('pointerup',rel);pad.addEventListener('pointercancel',rel);
/* 離した合図が届かないと、スティックやボタンが押しっぱなしになる。画面の指が全部いま触れた指なら、前の指は もういない */
const stale=all=>{for(const id of[sid,...ptr.keys()])if(id!==null&&(all||!fresh.has(id)))rel({pointerId:id});fresh.clear()};
addEventListener('touchstart',e=>{if(e.touches.length===e.changedTouches.length)stale();fresh.clear()},{capture:true,passive:true});for(const n of['touchend','touchcancel'])addEventListener(n,e=>{if(!e.touches.length)stale(true)},{capture:true,passive:true});''')
J = one(J, "async function boot(d){lvUI();", "async function boot(d){$('ver').textContent='版 '+PWA.build;lvUI();")

for f, s in (('index.html', H.replace('THEME', '#785790')), ('styles.css', C), ('app.js', J)): open(os.path.join(d, f), 'w', encoding='utf8').write(s)
print('直しを当てた')
