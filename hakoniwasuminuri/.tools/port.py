# アーティファクトを取り込んだあと、アプリだけの直しを当てる。
#   python3 hakoniwasuminuri/.tools/port.py hakoniwasuminuri
# 目印が合わなければ、何も書かずに止まる (アーティファクトの中身が変わった合図。目で見て直す)
import sys, os, re
d = sys.argv[1]
def rd(f): return open(os.path.join(d, f), encoding='utf8').read()
H, C, J = rd('index.html'), rd('styles.css'), rd('app.js')
def one(s, a, b, n=1):
    if s.count(a) != n: sys.exit('目印が合わない (%d): %s' % (s.count(a), a[:90]))
    return s.replace(a, b)

# --- index.html: アイコン、ホーム画面の短い名前、説明、字体 (中に入れた物を使う)、版の番号
H = one(H, '<link rel="icon" href="./icon.svg" type="image/svg+xml">', '<link rel="icon" href="./icon-192.png" type="image/png">\n<meta name="apple-mobile-web-app-title" content="はこすみぬり">')
H = one(H, '<meta name="claude:search"', '<meta name="description"')
H, n = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com/[^"]*">', '<link rel="preload" href="./fonts/yuji-boku.woff2" as="font" type="font/woff2" crossorigin>', H)
if n != 1: sys.exit('目印が合わない: 字体の読み込み')
H = one(H, '<button class="sub" id="quit">やめてタイトルへ</button>\n', '<button class="sub" id="quit">やめてタイトルへ</button>\n  <p id="ver"></p>\n')

# --- styles.css: 字体、時計と下の棒のよはく (--sa・--sb)、Safari のタブでの高さ
C = C.replace('env(safe-area-inset-top)', 'var(--sa)').replace('env(safe-area-inset-bottom)', 'var(--sb)')
if 'env(' in C: sys.exit('よはくの書き方が増えている')
C = one(C, ':root{--paper:', ''':root{--sa:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px);--paper:''')
C = one(C, '#man dl{max-height:calc(100vh - 280px);max-height:calc(100dvh - 280px);', '#man dl{max-height:calc(100vh - 280px - var(--sa) - var(--sb));max-height:calc(100dvh - 280px - var(--sa) - var(--sb));')
C = '''/* 字は使う分だけを入れてある (fonts/。足りない字が出たら fonts.test.js が落ちる)。ネットが無くても同じ字で出る */
@font-face{font-family:"Yuji Boku";src:url(./fonts/yuji-boku.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Zen Maru Gothic";font-weight:500;src:url(./fonts/zen-maru-500.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Zen Maru Gothic";font-weight:700;src:url(./fonts/zen-maru-700.woff2) format("woff2");font-display:swap}
''' + C.rstrip('\n') + '''
/* Safari のタブで開いたときは、見えている高さに合わせる (100vh だと、下のボタンが Safari の帯の下にかくれる) */
@media (display-mode:browser){html,body{height:100dvh}}
#ver{margin-top:12px;text-align:center;font-size:12px;color:var(--wash)}
'''

# --- app.js
# 記録は殻の置き場 (kakugawari:hakoniwasuminuri) の data.app。こわれた中身でも開けるように、形を見てから使う
i = J.index("const mem={fluid:1,look:1,snd:1,st:0,v:0};"); k = J.index('\n', J.index('const keep=', i))
J = J[:i] + '''/* 記録は殻の置き場 (kakugawari:hakoniwasuminuri) の data.app。こわれた中身でも開けるように、形を見てから使う
   fluid 墨のにじみ・look 向きをかえる速さ・snd 音・st 次の広場・v 広場が増えたときの合図 */
const store=Shell.createStore({app:APP.id}),mem=(o=>{const r={fluid:1,look:1,snd:1,st:0,v:0},M={fluid:1,look:2,snd:1,st:99,v:99};if(o&&typeof o==='object')for(const k in r)if(Number.isInteger(o[k])&&o[k]>=0&&o[k]<=M[k])r[k]=o[k];return r})(store.data.app);
const keep=()=>{store.data.app=mem;store.save()};''' + J[k:]
# 離した合図が届かないと、左の丸がきかないまま・ボタンが押しっぱなしになる。1 本目の指 (isPrimary) が来たら前の指はもういない。全部の指が離れたときも戻す
J = one(J, 'mv.onpointerdown=e=>{if(id!==null)return;', 'mv.onpointerdown=e=>{if(e.isPrimary)lost();if(id!==null)return;')
J = one(J, 'L.onpointerdown=e=>{e.preventDefault();', 'L.onpointerdown=e=>{e.preventDefault();if(e.isPrimary)lost();')
J = one(J, 'letGo=()=>{F.clear();hold()};', "letGo=()=>{F.clear();hold()};const lost=()=>{if(id!==null)up();if(F.size)letGo()};\n for(const n of['touchend','touchcancel'])addEventListener(n,e=>{if(!e.touches.length)lost()},{capture:true,passive:true});")
# とめている間、雨の音だけ鳴りつづけていた
J = one(J, "menuText();release();snd.slide(0)};", "menuText();release();snd.slide(0);if(v)snd.rain(0)};")
J = one(J, "const menuText=()=>{", "const menuText=()=>{$('ver').textContent='版 '+PWA.build;")
# ui-check 用の入口に、絵を出さずに時間を進めるための物を足す
J = one(J, "window.__app={get camS()", "window.__app={store,tick,draw,fluid,logic,pause,get paused(){return paused},get ac(){return snd.ac()},get view(){return[W,H,dpr]},get camS()")

for f, s in (('index.html', H), ('styles.css', C), ('app.js', J)): open(os.path.join(d, f), 'w', encoding='utf8').write(s)
print('直しを当てた')
