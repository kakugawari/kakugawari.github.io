# 画面で使う字だけの字体を Google Fonts からもらう (要ネット)。画面の字を変えて fonts.test.js が落ちたら流す
#   python3 hakoniwasuminuri/.tools/fonts.py hakoniwasuminuri
import re,urllib.parse,urllib.request,sys
app=sys.argv[1]; out=app+'/fonts'
t=open(app+'/index.html',encoding='utf8').read()+open(app+'/app.js',encoding='utf8').read()
t=re.sub(r'/\*.*?\*/','',t,flags=re.S); t=re.sub(r'(^|\s)// .*$','',t,flags=re.M)
ch=''.join(sorted({c for c in t if ord(c)>126}|{chr(i) for i in range(32,127)})); ch=''.join(dict.fromkeys(ch+'版')); print(len(ch),'字')
UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'}
got=[]
for fam,wg,f in [('Yuji Boku','','yuji-boku'),('Zen Maru Gothic',':wght@500','zen-maru-500'),('Zen Maru Gothic',':wght@700','zen-maru-700')]:
  u='https://fonts.googleapis.com/css2?family='+fam.replace(' ','+')+wg+'&text='+urllib.parse.quote(ch)
  css=urllib.request.urlopen(urllib.request.Request(u,headers=UA)).read().decode(); us=re.findall(r'url\((.*?)\)',css)
  if len(us)!=1: sys.exit('字体が 1 つにまとまっていない: '+f)
  got.append((f,urllib.request.urlopen(urllib.request.Request(us[0],headers=UA)).read()))
for f,b in got: open(out+'/'+f+'.woff2','wb').write(b); print(f,len(b))
open(out+'/chars.txt','w',encoding='utf8').write(ch)
