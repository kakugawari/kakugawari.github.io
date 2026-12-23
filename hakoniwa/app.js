{
const $=i=>document.getElementById(i),W=256,LW=176,H=40,IW=96,OW=64,IO=(IW-OW)/2,HOME=[[88,128],[48,48],[128,48]],C=W/2,NC=W/16,OLDN=LW*LW*H,N=W*W*H,GROUND=12;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ix=(x,y,z)=>x+z*W+y*W*W, inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<W;

/* ---------- ドット絵（16×16をすべてコードで描く） ---------- */
const hs=(x,y,s=0)=>{let h=Math.imul(x*374761393+y*668265263+s*2147483647|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const pick=(a,r)=>a[Math.min(a.length-1,r*a.length|0)];
const layers=[];
const tile=f=>{const d=new Uint8Array(1024);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const c=f(x,y),o=(y*16+x)*4;if(!c)continue;const n=parseInt(c.slice(1,7),16);d[o]=n>>16;d[o+1]=n>>8&255;d[o+2]=n&255;d[o+3]=c.length>7?parseInt(c.slice(7),16):255}layers.push(d);return layers.length-1};
const grain=(p,s,w=1,h=1)=>(x,y)=>pick(p,hs(x/w|0,y/h|0,s));
const dirt=grain(['#8a5a3c','#9a6847','#7c4f35','#a87551','#8a5a3c'],1,2,1);
const T={
 grass:tile((x,y)=>{const t=hs(x>>2,y>>2,5),k=(x&3)+(y&3)*4;if(t>.45&&(k===4||k===6||k===9))return t>.75?'#a9dc62':'#4e9a44';return pick(['#6dbb4c','#74c352','#67b248'],hs(x,y,2))}),
 grassS:tile((x,y)=>{const e=4+[0,1,2,1][x&3]+(hs(x>>2,0,9)>.6?1:0);return y===0?'#9bd65c':y<e?(y===e-1?'#4b9341':'#6dbb4c'):dirt(x,y)}),
 dirt:tile(dirt),
 sand:tile((x,y)=>(y+Math.round(Math.sin(x*.8)*1.2)+16)%8===0?'#d9b876':pick(['#eed596','#f3dda4','#e8cd8b'],hs(x,y,3))),
 stone:tile((x,y)=>{const r=y>>2,o=[0,5,2,7][r],q=(x+o)%8;return y%4===3||q===7?'#6f7683':y%4===0||q===0?'#a9b0bb':pick(['#8e96a3','#969eaa','#878f9c'],hs(x,y,4))}),
 snow:tile((x,y)=>hs(x,y,6)>.93?'#cfe2f5':pick(['#f6fbff','#eef6fd','#ffffff'],hs(x>>1,y,7))),
 water:tile((x,y)=>{const s=(x+Math.round(Math.sin(y*.8)*2)+16)%8;return(y%5===1&&s<4?'#8fdcf5':y%5===2&&s<3?'#2f8fd6':'#3fa6e6')+'bb'}),
 leaf:tile((x,y)=>{const a=(x+(y>>2&1)*2)%4,b=y%4;return a===3||b===3?'#2f7a45':a===0&&b===0?'#8fd46a':hs(x>>2,y>>2,8)>.5?'#4da552':'#439949'}),
 flower:tile((x,y)=>{for(const[a,b,c]of[[4,6,'#ff6f91'],[11,4,'#ffd84f'],[8,9,'#ffffff']]){const X=Math.abs(x-a),Y=Math.abs(y-b);if(X+Y===0)return'#ff9b2e';if(X<2&&Y<2)return c;if(x===a&&y>b)return'#3d8f45'}return y>12&&hs(x,0,3)>.4?'#4ea34d':null}),
 sprout:tile((x,y)=>{if((x===7||x===8)&&y>5)return'#8a5a3c';const a=Math.abs(x-7.5),e=(y-4)*1.1;return y>0&&y<10&&a+Math.abs(e)<6.2&&(x+y)%5?(y<4?'#a5e36b':'#5dbb4f'):null}),
 wheelI:tile((x,y)=>{const a=x-7.5,b=y-7.5,d=Math.hypot(a,b);if(d<2)return'#5a3b2a';if(d>4.6&&d<6.2)return'#a8713f';if(d<7.9&&(Math.abs(a)<1||Math.abs(b)<1||Math.abs(Math.abs(a)-Math.abs(b))<.9))return d>6?'#dba668':'#8a5a3c';return null}),
 fireI:tile((x,y)=>{if(y>11)return Math.abs(x-7.5)<7&&(x+y*2)%7?'#7f563a':y>12?'#5a3b2a':null;const a=Math.abs(x-7.5),h=y-1;return a<h*.52&&a<5?(a<h*.2&&y>5?'#ffe98a':a<h*.36?'#ffab3d':'#ff6a35'):null}),
 torchI:tile((x,y)=>{const a=Math.abs(x-7.5);return y>7?(a<1.6?(x<8?'#a0714c':'#7f563a'):null):y>5?(a<2.6?'#3a2c33':null):a<(y+1)*.55?(a<1?'#ffe98a':'#ff8f3a'):null}),
 ash:tile((x,y)=>pick(['#4a4650','#5a5560','#3a3742'],hs(x>>1,y>>1,12))),
 sakura:tile((x,y)=>{const a=(x+(y>>2&1)*2)%4,b=y%4;return a===3||b===3?'#d9739a':a===0&&b===0?'#ffeaf2':hs(x>>2,y>>2,8)>.5?'#ffb3cd':'#f79bbd'}),
 gold:tile((x,y)=>x===0||y===0?'#fff2a8':x===15||y===15?'#b87a1c':(x+y)%9===0?'#fff6c4':y%5===4?'#d99a28':'#f7c23a'),
 cloud:tile((x,y)=>hs(x>>2,y>>2,21)>.62?'#e3edfb':hs(x>>1,y>>1,22)>.8?'#f1f6ff':'#ffffff'),
 gem:tile((x,y)=>{const d=Math.abs(x-7.5)+Math.abs(y-7.5);return x===0||y===0||x===15||y===15?'#4fa8d8':d<4?'#f4fdff':d<8?(x<8?'#b8f0ff':'#8adcf6'):(x+y)%5===0?'#d9f8ff':'#6cc6ec'}),
 rainbow:tile((x,y)=>['#ff6b6b','#ff6b6b','#ff6b6b','#ffa84a','#ffa84a','#ffa84a','#ffe45a','#ffe45a','#ffe45a','#6fdc6a','#6fdc6a','#58b4ff','#58b4ff','#58b4ff','#b584ff','#b584ff'][y]),
 doorI:tile((x,y)=>x<3||x>12?null:x===3||x===12||y===0||y===15||y===9?'#7d5334':y>9?'#b98050':x===7||y===3||y===6?'#a87649':'#fff8ea'),
 ladI:tile((x,y)=>x===3||x===4||x===11||x===12?'#a8713f':x>4&&x<11&&y%4<2&&y<15?'#dba668':null),
 iron:tile((x,y)=>pick(['#8d97a6','#a3adbb','#97a1b0'],hs(x>>1,y>>1,61))),
 ore:tile((x,y)=>{for(const[a,b,h]of[[4,6,4],[10,4,3],[9,11,4],[3,13,2],[13,10,2]]){const X=Math.abs(x-a),Y=y-b;if(X+Math.abs(Y)*.6<h*.62)return X<1&&Y<0?'#f4fdff':x<a?'#aeeaff':'#5cc0ea'}const r=y>>2,q=(x+[0,5,2,7][r])%8;return y%4===3||q===7?'#59606d':pick(['#79818f','#828a97','#727a87'],hs(x,y,4))}),
 dore:tile((x,y)=>{for(const[a,b]of[[4,4],[11,6],[6,11],[13,13]]){const d=Math.abs(x-a)+Math.abs(y-b);if(d<3)return d===0?'#ffffff':x<a||y<b?'#c9fff4':'#3fe0cf'}const r=y>>2,q=(x+[0,5,2,7][r])%8;return y%4===3||q===7?'#4f5562':pick(['#6b7280','#747b89','#646b79'],hs(x,y,4))}),
 diaB:tile((x,y)=>x===0||y===0?'#eafffb':x===15||y===15?'#1f9f98':(x+y)%8===0?'#d8fff8':x+y<15?'#6ff0e0':'#46d8cb'),
 field:tile((x,y)=>y%4===0?'#5a3a28':y%4===1?'#a87551':hs(x,y,63)>.7?'#7c4f35':'#8a5a3c'),
 rice1:tile((x,y)=>y>8&&[2,3,7,8,12,13].includes(x)&&(y>10||x%5!==2)?(hs(x,y,64)>.5?'#7fd05a':'#57b048'):null),
 rice2:tile((x,y)=>y>3&&x%3!==2&&(y>5||hs(x,0,65)>.4)?(hs(x,y,66)>.6?'#a4d85c':'#5fb54a'):null),
 rice3:tile((x,y)=>{if(y<8&&y>0&&x%4!==3&&hs(x>>1,y,67)>.18)return hs(x,y,68)>.5?'#f7d25a':'#e0a93a';return y>5&&x%3!==2?(hs(x,y,69)>.5?'#cdbb4e':'#a5a640'):null}),
 seedI:tile((x,y)=>{for(const[a,b]of[[4,4],[10,3],[7,8],[3,11],[11,11],[13,7]]){if(Math.abs(x-a)<2&&Math.abs(y-b)<2&&Math.abs(x-a)+Math.abs(y-b)<3)return x<a?'#ffe9a8':'#d9b05a'}return null}),
 railI:tile((x,y)=>x===4||x===5||x===10||x===11?'#a3adbb':y%5<2&&x>1&&x<14?'#a8713f':null),
 cartI:tile((x,y)=>{if(y>11){for(const a of[4,11])if(Math.hypot(x-a,y-13)<2.3)return Math.hypot(x-a,y-13)<1?'#d5dbe6':'#6b7484';return null}return y<3||x<1+(y>>2)*.5||x>14-(y>>2)*.5?null:y<5?'#97a1b0':y%3===2?'#7a4f30':'#a8713f'}),
 boatI:tile((x,y)=>{if(y>13)return null;if(y>7&&x>y-8&&x<23-y)return y===8?'#dba668':y%3===1?'#7a4f30':'#a8713f';return(x===10&&y>1)||(x===11&&y>4&&y<8)?'#c98f55':null}),
 riceI:tile((x,y)=>{const d=Math.hypot(x-7.5,y-6);if(y>8)return x>1&&x<14&&(y<13||x>3&&x<12)?(y===9?'#e4503f':'#c43a3a'):null;return y>2&&d<6?(hs(x,y,70)>.75?'#e3e7f2':'#ffffff'):null}),
 oniI:tile((x,y)=>{const h=(y-1)*.62+1;if(y<1||y>14||Math.abs(x-7.5)>Math.min(6.8,h))return null;return y>9&&Math.abs(x-7.5)<3?'#26302c':hs(x,y,71)>.85?'#e3e7f2':'#ffffff'}),
 cryI:tile((x,y)=>{const a=Math.abs(x-7.5),h=y<5?y:y>11?15-y:5;return a<h*.95&&y>0?(x<7?'#d8f8ff':x<9?'#8fe0fb':'#4db4e4'):null}),
 diaI:tile((x,y)=>{const a=Math.abs(x-7.5),h=y<6?4+y*.7:(15-y)*.86;return y>1&&a<h?(y===5?'#ffffff':y<5?(x%4<2?'#b8fff4':'#7ff3e4'):x<7?'#a5fff0':x<9?'#5fe8d8':'#2fbfb3'):null}),
 woodI:tile((x,y)=>{if(y<4||y>12)return null;if(x>11){const d=Math.hypot(x-12.5,(y-8)*.8);return d<1.2?'#8a5a3c':d<3.6?(d<2.4?'#d8ab73':'#c2925c'):null}return y===4||y===12?'#5a3b2a':hs(x>>2,y,81)>.6?'#a0714c':'#7f563a'}),
 stoneI:tile((x,y)=>{const d=Math.hypot((x-7.5)*.85,(y-8.5)*1.15);return d<6?(d>5?'#6f7683':x+y<12?'#b9c0ca':hs(x>>1,y>>1,82)>.6?'#878f9c':'#9aa2ae'):null}),
 benchT:tile((x,y)=>x===0||y===0||x===15||y===15?'#7a4f30':x===5||x===10||y===5||y===10?'#a8713f':'#e0ab70'),
 benchI:tile((x,y)=>{if(y>1&&y<5&&x>3&&x<9)return'#97a1b0';if(x>8&&x<13&&y===3)return'#a8713f';if(y>4&&y<8)return y===5?'#eabb82':'#c98f55';if(y>7&&(x===1||x===2||x===13||x===14))return'#7a4f30';return y===11&&x>2&&x<13?'#a8713f':null}),
 chestS:tile((x,y)=>x===0||x===15||y===0||y===15?'#5e3b26':y===6?'#5e3b26':x===2||x===13?'#e0b04a':hs(x>>2,y,83)>.6?'#a8713f':'#b98050'),
 chestI:tile((x,y)=>{if(y<3||y>14)return null;if(x>5&&x<10&&y>6&&y<11)return x>6&&x<9&&y>7&&y<10?'#8a5a1c':'#ffd45a';return x===0||x===15||y===3||y===14||y===8?'#5e3b26':x===3||x===12?'#e0b04a':y<8?'#c98f55':'#b07845'}),
 clampI:tile((x,y)=>{if(y>12)return x>3&&x<12?(y===13?'#a9b0bb':'#6f7683'):null;const a=Math.abs(x-7.5);if(a<2.6&&y>(a<1?1:a<2?2:4))return x<7?'#eafcff':x<9?'#9be6fd':'#56b9e8';if(y>7&&(x===4||x===3&&y>9||x===11&&y>8||x===12&&y>10))return'#7ed4f4';return null}),
 cflow:tile((x,y)=>{for(const[a,b]of[[4,7],[11,5],[8,10]]){const X=Math.abs(x-a),Y=Math.abs(y-b);if(X+Y===0)return'#ffffff';if(X+Y<3&&X<2)return x<a?'#cdf5ff':'#6fcbf2';if(x===a&&y>b)return'#4aa38c'}return null}),
 cglass:tile((x,y)=>x===0||y===0||x===15||y===15?'#d6f6ff':(x+y)%15===0||(x-y+30)%15===0?'#ffffffbb':x+y<15?'#7fd6f870':'#4fb4ec70'),
 mboxI:tile((x,y)=>{if(y>8)return y>14||x<1||x>14?null:y===9?'#ffd45a':x===1||x===14||y===14?'#5e3b26':(x===5||x===10)&&y<13?'#ffd45a':'#a8573f';if(x===10&&y>0&&y<8||y>0&&y<3&&x>5&&x<11||x===5&&y>0&&y<7)return'#9be6fd';return(x>3&&x<6&&y>5&&y<8)||(x>8&&x<11&&y>6&&y<9)?'#eafcff':null}),
 warpI:tile((x,y)=>{if(y>12)return x>0&&x<15?(y===13?'#a9b0bb':'#6f7683'):null;if(y>10)return x>2&&x<13?'#ffd45a':null;const a=Math.abs(x-7.5);return a<(y<4?y:4)*.9&&y>0?(x<7?'#c9fff4':x<9?'#6ff0e0':'#2fbfb3'):null}),
 pick1I:tile((x,y)=>{const c=x-y;if(Math.abs(x+y-15)<2&&x<11&&y>4)return x+y<15?'#c98f55':'#7a4f30';const d=Math.hypot(x-2,y-13);return d>12&&d<15.2&&x>2&&y<13?(d>14?'#d8f8ff':'#5cc0ea'):null}),
 pick2I:tile((x,y)=>{if(Math.abs(x+y-15)<2&&x<11&&y>4)return x+y<15?'#c98f55':'#7a4f30';const d=Math.hypot(x-2,y-13);return d>11.6&&d<15.4&&x>2&&y<13?(d>14?'#eafffb':'#3fe0cf'):null}),
 liteI:tile((x,y)=>{if(y<9&&Math.abs(x-7.5)<(y<3?y:3)&&y>0)return x<7?'#eafcff':x<9?'#9be6fd':'#56b9e8';const d=Math.hypot(x-7.5,y-13);return y<14&&d<7?(d>5.6?'#23408c':'#3d63c8'):y===14&&x>0&&x<15?'#ffd45a':null}),
 shoeI:tile((x,y)=>{const e=Math.hypot((x-7.5)*1.25,(y-9)*.95);if(e<6.4){if(y>4&&y<9&&Math.abs(Math.abs(x-7.5)-(y-4)*.9)<1)return'#4fd6c8';return y%3===0?'#c9a052':'#e6c67a'}return(y===2||y===4)&&x>11||(y===3&&x>12)?'#c9fff4':null}),
 bagI:tile((x,y)=>{if(y<5)return y>0&&(x===5||x===10||y===1&&x>5&&x<10)?'#8a5a3c':null;const a=Math.abs(x-7.5);if(a>(y<7?5.5:7)||y>14)return null;return y===5||y===14||a>6?'#7a4f30':y===9?'#8a5a3c':a<1.6&&y>7&&y<12?'#ffd45a':y<9?'#d9995a':'#c07f45'}),
 fishI:tile((x,y)=>{if(y<4||y>12)return null;if(x>11)return(y<7||y>9)&&x<15?'#5c86ad':x<13&&y>6&&y<10?'#7fb0d8':null;const a=Math.abs(y-8),l=4.4-Math.abs(x-6)*.62;if(a>l)return y===4&&x>4&&x<8?'#5c86ad':null;return x===3&&y===7?'#1b1020':y>8?'#eaf4fa':y<6?'#5c86ad':'#7fb0d8'}),
 rodI:tile((x,y)=>{if(Math.abs(x+y-15)<1&&x<13)return x<5?'#7a4f30':'#d9a05a';if(x===13&&y>1&&y<9)return'#eef0f8';if(x>11&&x<15&&y>8&&y<12)return y===9?'#ff5a48':'#ffffff';return null}),
 eggI:tile((x,y)=>{const d=Math.hypot((x-7.5)*(y<8?1.35:1.12),(y-8.5)*(y<8?.88:1.05));return d<6?(d>5.1?'#e0c9a8':x+y<13?'#fffdf4':'#fbeed8'):null}),
 milkI:tile((x,y)=>{if(y<1||y>14)return null;if(y<4)return x>5&&x<10?'#4f8fe0':null;const h=y<6?2:4;return Math.abs(x-7.5)<h?(y>8&&y<12?(x>5&&x<10?'#8a8f9c':'#cfe2f5'):x<6?'#ffffff':'#eef4fb'):null}),
 yakiI:tile((x,y)=>{if(y>11)return x>0&&x<15&&y<14?(y===12?'#e8ecf5':'#b9c3da'):null;if(x+y===17&&x>1)return'#d9b05a';const a=Math.abs(y-7);if(x>11)return a<4&&a>0&&x<15?'#7a4a28':null;return a<3.8-Math.abs(x-6)*.55?(x===3&&y===6?'#1b1020':(x+y)%4===0?'#6a3a20':y<7?'#c98042':'#e0a865'):null}),
 tamaI:tile((x,y)=>{if(y>11)return x>0&&x<15&&y<14?(y===12?'#e8ecf5':'#b9c3da'):null;if(y<5||x<2||x>13)return null;return x%4===1?'#e0a93a':y===5?'#fff2a8':(x*3+y)%7===0?'#f0c24a':'#ffd95e'}),
 dangoI:tile((x,y)=>{for(const[a,b,c]of[[4,11,'#a8d86a'],[7.5,7.5,'#fff8ea'],[11,4,'#ffa8bc']])if(Math.hypot(x-a,y-b)<2.7)return c;return Math.abs(x+y-15)<1?'#c98f55':null}),
 hotI:tile((x,y)=>{if(y<5)return(x===5||x===9)&&y!==2||(x===6||x===10)&&y===2?'#e8ecf5':null;if(y>14)return null;if(x>1&&x<11)return y===5?'#fffdf4':y===6?'#f3e6d0':(x+y)%6===0?'#ff9c52':'#ff7a45';return x>10&&x<14&&(y===7||y===11||x===13&&y>6&&y<12)?'#d95a2c':null}),
 sushiI:tile((x,y)=>{if(y>12)return y<15&&x>0&&x<15?(y===13?'#a8713f':'#7a4f30'):null;for(const o of[1,8]){const q=x-o;if(q>=0&&q<6){if(y>8&&y<13)return'#ffffff';if(y>4&&y<9)return o===1?(q%2?'#ff8a6a':'#ff6f52'):q===2||q===3?'#26302c':'#ffd95e'}}return null}),
 puddI:tile((x,y)=>{if(y>12)return x>0&&x<15&&y<15?(y===13?'#e8ecf5':'#b9c3da'):null;if(y<2)return x>6&&x<9?'#e4403a':null;const h=3.4+(y-3)*.36;return y>2&&Math.abs(x-7.5)<h?(y<6||y<8&&x%4===1?'#7a4420':x<6?'#ffe9a0':'#ffd76a'):null}),
 bentoI:tile((x,y)=>{if(y<3||y>13||x<1||x>14)return null;if(x===1||x===14||y===3||y===13||x===8)return'#b8323c';if(x<8)return y<8?(Math.hypot(x-4.5,y-6)<1.2?'#e4403a':'#ffffff'):y<9?'#26302c':'#ffffff';return y<7?'#ffd95e':y===7?'#5aa84a':y<10?'#c98042':'#ff8a6a'}),
 cakeI:tile((x,y)=>{if(y>13)return x>0&&x<15&&y<15?'#b9c3da':null;if(y<5)return x>5&&x<10&&y>1?(y===2?'#5aa84a':'#e4403a'):null;if(x<2||x>13)return null;return y<7?'#ffffff':y===7&&x%3?'#ffffff':y===10?'#ff8aa0':'#ffdf9a'}),
 cocoI:tile((x,y)=>{const d=Math.hypot(x-7.5,y-8.5);if(d>6.3)return y<4&&Math.abs(x-7.5)<1.6?'#4c8a3c':null;if(d>5.2)return'#5b3a20';return y>8?(d>4?'#fffaf0':'#e8f6f8'):(x*3+y*5)%7===0?'#5b3a20':x<6?'#a5713f':'#8a5a30'}),
 coal:tile((x,y)=>hs(x>>1,y>>1,13)>.45?'#ff8a35':hs(x,y,14)>.5?'#ffd35a':'#c23a22'),
 log:tile((x,y)=>x%4===0?'#5a3b2a':x%4===1&&hs(x>>2,y>>2,3)>.4?'#a0714c':hs(x>>2,y>>1,2)>.86?'#5a3b2a':'#7f563a'),
 logT:tile((x,y)=>{const r=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0;return r===7?'#6a4630':r%2?'#d8ab73':'#c2925c'}),
 plank:tile((x,y)=>{const r=y>>2;return y%4===3||(x+[3,11,6,14][r])%16===0?'#a8713f':hs(x>>2,y,4)>.75?'#c98f55':pick(['#dba668','#d79f60'],hs(r,0,5))}),
 brick:tile((x,y)=>{const r=y>>2,q=(x+(r&1)*4)%8;return y%4===3||q===7?'#e0c9b4':q===0&&y%4===0?'#e58064':pick(['#c4553f','#b94c38','#cd6148'],hs((x+(r&1)*4)>>3,r,6))}),
 wall:tile((x,y)=>y===15?'#d5cbbb':y===0?'#ffffff':hs(x,y,7)>.9?'#e6ddcf':'#f5efe4'),
 glass:tile((x,y)=>x===0||y===0||x===15||y===15?'#e9f7ff':(x+y===9||x+y===10&&x>3||x+y===20)?'#ffffffaa':'#a9dcf44a'),
 kawara:tile((x,y)=>{const r=y>>2,q=(x+(r&1)*4)%8,b=y%4,d=q>=1&&q<=6?3:2;return b===d||b===3?'#2f3a52':b===0?(q>1&&q<5?'#93a4c2':'#6e7f9e'):q===0||q===7?'#43506c':'#5a6a89'}),
 shoji:tile((x,y)=>x===0||x===15||y===0||y===15?'#7d5334':x===5||x===10||y===5||y===10?'#a87649':pick(['#fffaf0','#fbf3e4'],hs(x,y,9))),
 tatami:tile((x,y)=>x<2||x>13?(y%4===1&&(x===0||x===15)?'#c9a94f':'#2e4b45'):y%2?'#b7bf6e':hs(x>>1,y,2)>.5?'#cdd388':'#c4ca7d'),
 lantern:tile((x,y)=>y<4||y>12?'#2b2230':y%2?'#ff7a45':x>5&&x<10?'#ffe08a':'#ff9c52'),
 lamp:tile((x,y)=>x===0||x===15||y===0||y===15?'#8a5a2b':x%5===0||y%5===0?'#f0a53a':'#ffe9a0')
};
const dye=(a,b,c,s)=>tile((x,y)=>x===0||y===0?a:x===15||y===15?c:(x===4||x===11)&&(y===4||y===11)?c:(x===5||x===12)&&(y===5||y===12)?a:b);
Object.assign(T,{red:dye('#ff8f7d','#ec4b46','#b82f3c'),blue:dye('#7db8ff','#3d7be8','#2a56b8'),yel:dye('#fff09a','#ffd23c','#dc9f1f'),grn:dye('#97e68c','#3fb865','#268550'),wht:dye('#ffffff','#f1f3f8','#c5cbdb'),blk:dye('#5a607a','#33384d','#1f2233')});
/* [名前, 上, 横, 下, 音, 性質] */
const BL=[null,
 ['草',T.grass,T.grassS,T.dirt,'soft'],['土',T.dirt,T.dirt,T.dirt,'soft'],['砂',T.sand,T.sand,T.sand,'sand'],['石',T.stone,T.stone,T.stone,'stone'],
 ['雪',T.snow,T.snow,T.snow,'sand'],['水',T.water,T.water,T.water,'water',{see:1,blend:1,water:1}],['葉',T.leaf,T.leaf,T.leaf,'soft'],['花',T.flower,T.flower,T.flower,'soft',{see:1,cross:1}],
 ['丸太',T.logT,T.log,T.logT,'wood'],['板',T.plank,T.plank,T.plank,'wood'],['レンガ',T.brick,T.brick,T.brick,'stone'],['白壁',T.wall,T.wall,T.wall,'stone'],
 ['ガラス',T.glass,T.glass,T.glass,'glass',{see:1,blend:1,glow:1}],['瓦',T.kawara,T.kawara,T.kawara,'stone'],['障子',T.shoji,T.shoji,T.shoji,'wood',{glow:1}],['畳',T.tatami,T.tatami,T.tatami,'soft'],
 ['赤',T.red,T.red,T.red,'note'],['青',T.blue,T.blue,T.blue,'note'],['黄',T.yel,T.yel,T.yel,'note'],['緑',T.grn,T.grn,T.grn,'note'],['白',T.wht,T.wht,T.wht,'note'],['黒',T.blk,T.blk,T.blk,'note'],
 ['ちょうちん',T.lantern,T.lantern,T.lantern,'glass',{see:1,light:13,box:[3,1,3,13,15,13],glow:2}],['ランプ',T.lamp,T.lamp,T.lamp,'glass',{light:14,glow:2}],
 ['なえ',T.sprout,T.sprout,T.sprout,'soft',{see:1,cross:1}],
 /* 26〜30=ながれる水(よわい→つよい) 31=おちる水 32〜35=川の水(+x,-x,+z,-z) */
 ...[4,6,8,10,12,14,14,14,14,14].map(h=>['水',T.water,T.water,T.water,'water',{see:1,blend:1,water:1,hid:1,h}]),
 ['水車',T.wheelI,T.wheelI,T.wheelI,'wood',{see:1,icon:1,parts:()=>[]}],
 ['たき火',T.fireI,T.fireI,T.fireI,'wood',{see:1,icon:1,light:14,parts:()=>camp(true)}],
 ['消えたたき火',T.ash,T.ash,T.ash,'wood',{see:1,hid:1,parts:()=>camp(false)}],
 ['たいまつ',T.torchI,T.torchI,T.torchI,'wood',{see:1,icon:1,light:12,parts:(x,y,z)=>stick(x,y,z,T.coal,2)}],
 ['消えたたいまつ',T.ash,T.ash,T.ash,'wood',{see:1,hid:1,parts:(x,y,z)=>stick(x,y,z,T.ash,0)}],
 ['さくら',T.sakura,T.sakura,T.sakura,'soft'],['金',T.gold,T.gold,T.gold,'glass'],['くも',T.cloud,T.cloud,T.cloud,'sand'],['すいしょう',T.gem,T.gem,T.gem,'glass',{light:11,glow:2}],['にじ',T.rainbow,T.rainbow,T.rainbow,'note',{light:7,glow:2}],
 ['ドア',T.doorI,T.doorI,T.doorI,'wood',{see:1,icon:1,parts:()=>[]}],['ドアの上',T.doorI,T.doorI,T.doorI,'wood',{see:1,hid:1,parts:()=>[]}],
 ['はしご',T.ladI,T.ladI,T.ladI,'wood',{see:1,icon:1,parts:(x,y,z)=>ladder(x,y,z)}],
 ['線路',T.railI,T.railI,T.railI,'wood',{see:1,icon:1,parts:(x,y,z)=>rails(x,y,z)}],['トロッコ',T.cartI,T.cartI,T.cartI,'wood',{see:1,icon:1,parts:()=>[]}],['舟',T.boatI,T.boatI,T.boatI,'wood',{see:1,icon:1,parts:()=>[]}],
 ['いねのたね',T.seedI,T.seedI,T.seedI,'soft',{see:1,icon:1,parts:()=>[]}],['いね1',T.rice1,T.rice1,T.rice1,'soft',{see:1,cross:1,hid:1}],['いね2',T.rice2,T.rice2,T.rice2,'soft',{see:1,cross:1,hid:1}],['いね3',T.rice3,T.rice3,T.rice3,'soft',{see:1,cross:1,hid:1}],
 ['畑',T.field,T.dirt,T.dirt,'soft',{hid:1}],['水晶の原石',T.ore,T.ore,T.ore,'glass',{light:7,hid:1,glow:2}],['ダイヤの原石',T.dore,T.dore,T.dore,'glass',{light:4,hid:1,glow:2}],['ダイヤ',T.diaB,T.diaB,T.diaB,'glass'],
 ['作業台',T.benchI,T.benchI,T.benchI,'wood',{see:1,icon:1,parts:()=>[[[0,10,0,16,13,16],T.benchT,T.plank,0],...[[1,1],[12,1],[1,12],[12,12]].map(([a,b])=>[[a,0,b,a+3,10,b+3],T.logT,T.log,0]),[[3,3,3,13,5,13],T.plank,T.plank,0],[[3,13,4,7,16,7],T.iron,T.iron,0],[[7,14,5,13,15,6],T.plank,T.plank,0],[[9,13,10,13,14,14],T.wall,T.wall,0]]}],
 ['チェスト',T.chestI,T.chestI,T.chestI,'wood',{see:1,icon:1,parts:(x,y,z)=>chestBox(x,y,z)}],
 ['水晶ランプ',T.clampI,T.clampI,T.clampI,'glass',{see:1,icon:1,light:15,parts:()=>[[[4,0,4,12,3,12],T.stone,T.stone,0],[[6,3,6,10,14,10],T.gem,T.gem,2],[[4,3,8,6,8,11],T.gem,T.gem,2],[[10,3,5,12,10,8],T.gem,T.gem,2]]}],
 ['水晶の花',T.cflow,T.cflow,T.cflow,'glass',{see:1,cross:1,light:7,glow:2}],
 ['水晶ガラス',T.cglass,T.cglass,T.cglass,'glass',{see:1,blend:1,glow:1}],
 ['オルゴール',T.mboxI,T.mboxI,T.mboxI,'wood',{see:1,icon:1,parts:()=>[[[2,0,2,14,8,14],T.plank,T.red,0],[[1,8,1,15,10,15],T.gold,T.gold,0],[[6,10,6,10,15,10],T.gem,T.gem,2]]}],
 ['ワープ石',T.warpI,T.warpI,T.warpI,'stone',{see:1,icon:1,light:10,parts:()=>[[[1,0,1,15,4,15],T.stone,T.stone,0],[[3,4,3,13,6,13],T.gold,T.gold,0],[[5,6,5,11,16,11],T.diaB,T.diaB,2]]}]
].map(b=>b&&{n:b[0],t:b[1],s:b[2],b:b[3],snd:b[4],...(b[5]||{})});
const id=n=>BL.findIndex(b=>b&&b.n===n);
const solid=new Uint8Array(256),emit=new Uint8Array(256);BL.forEach((b,i)=>{if(b){solid[i]=b.see?0:1;emit[i]=b.light||0}});

const SRC=6,FALL=31,SAND=3,FLOWER=8,SPROUT=25,isW=v=>v===SRC||v>25&&v<36,isFlow=v=>v>25&&v<32,isSrc=v=>v===SRC||v>31&&v<36,open=v=>!v||v===FLOWER||isFlow(v);
const WHEEL=36,FIRE=37,ASH=38,TORCH=39,STICK=40,SAKURA=41,CLOUD=43,DOOR=46,DOOR2=47,LADDER=48,RAIL=49,CARTI=50,BOATI=51,SEED=52,RICE1=53,RICE2=54,RICE3=55,FIELD=56,ORE=57,DORE=58,DIA=59,BENCH=60,CHEST=61,CLAMP=62,CFLOW=63,CGLASS=64,MBOX=65,WARP=66,hard=v=>v===13||v>=BENCH&&v<=CLAMP||v>=CGLASS&&v<=WARP,soft=v=>v>=DOOR&&v<=RAIL||v>=RICE1&&v<=RICE3;
const camp=on=>[[[1,0,2,15,3,5],T.logT,T.log,0],[[1,0,11,15,3,14],T.logT,T.log,0],[[2,3,1,5,6,15],T.logT,T.log,0],[[11,3,1,14,6,15],T.logT,T.log,0],[[4,0,5,12,2,11],on?T.coal:T.ash,on?T.coal:T.ash,on?2:0]];
/* たいまつは、床がなければ横の壁につく */
const lean=(x,y,z)=>{if(solid[get(x,y-1,z)])return[0,0,0];for(const d of D4)if(solid[get(x+d[0],y,z+d[1])])return[d[0]*6,3,d[1]*6];return[0,0,0]};
const stick=(x,y,z,l,g)=>{const[a,b,c]=lean(x,y,z);return[[[7+a,b,7+c,9+a,9+b,9+c],T.logT,T.plank,0],[[6+a,9+b,6+c,10+a,11+b,10+c],l,l,g]]};
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
/* チェスト：壁を背にして、金具がこちらを向く */
const chestBox=(x,y,z)=>{const b=D4.find(d=>solid[get(x+d[0],y,z+d[1])])||[0,-1],f=[-b[0],-b[1]],k=f[0]?[f[0]>0?15:0,6,6,f[0]>0?16:1,11,10]:[6,6,f[1]>0?15:0,10,11,f[1]>0?16:1];return[[[1,0,1,15,9,15],T.plank,T.chestS,0],[[1,9,1,15,14,15],T.plank,T.chestS,0],[k,T.gold,T.gold,0]]};
/* はしご：となりの壁の向き */
/* まわりに壁がいくつもあるときは、下のはしごと同じ壁にそろえる */
const ladWall=(x,y,z)=>{const l=D4.filter(d=>solid[get(x+d[0],y,z+d[1])]);if(l.length<2||get(x,y-1,z)!==LADDER)return l[0];const b=ladWall(x,y-1,z);return l.includes(b)?b:l[0]};
const ladder=(x,y,z)=>{const d=ladWall(x,y,z)||[0,-1],P=(a0,y0,a1,y1,t0,t1)=>d[0]?[d[0]>0?16-t1:t0,y0,a0,d[0]>0?16-t0:t1,y1,a1]:[a0,y0,d[1]>0?16-t1:t0,a1,y1,d[1]>0?16-t0:t1];
 return[[P(2,0,4,16,0,2),T.plank,T.plank,0],[P(12,0,14,16,0,2),T.plank,T.plank,0],...[1,5,9,13].map(y=>[P(4,y,12,y+2,0,2),T.logT,T.plank,0])]};
/* 線路：となりの線路につながる形。1だん上へは坂になる */
const railAt=(x,y,z)=>get(x,y,z)===RAIL;
const railTo=(x,y,z,d)=>{const X=x+D4[d][0],Z=z+D4[d][1];for(const e of[0,1,-1])if(railAt(X,y+e,Z))return[X,y+e,Z];return null};
const railUp=(x,y,z)=>{for(let d=0;d<4;d++)if(!railAt(x+D4[d][0],y,z+D4[d][1])&&railAt(x+D4[d][0],y+1,z+D4[d][1]))return d;return-1};
const rails=(x,y,z)=>{const o=[],W2=T.plank,I=T.iron,up=railUp(x,y,z);
 /* a:進む向きの位置 b:横の位置 */
 const P=(d,a0,a1,b0,b1,y0,y1)=>{const f=D4[d],lo=f[0]+f[1]>0?a0:16-a1,hi=f[0]+f[1]>0?a1:16-a0;return f[0]?[lo,y0,b0,hi,y1,b1]:[b0,y0,lo,b1,y1,hi]};
 if(up>=0){for(let i=0;i<4;i++){o.push([P(up,i*4,i*4+4,3,5,i*4+1,i*4+4),I,I,0],[P(up,i*4,i*4+4,11,13,i*4+1,i*4+4),I,I,0],[P(up,i*4+1,i*4+3,1,15,i*4,i*4+2),W2,W2,0])}return o}
 let c=[0,1,2,3].filter(d=>railTo(x,y,z,d));if(!c.length)c=[2,3];if(c.length===1)c.push(c[0]^1);
 for(const d of c)o.push([P(d,6,16,3,5,1,2),I,I,0],[P(d,6,16,11,13,1,2),I,I,0],[P(d,9,11,1,15,0,1),W2,W2,0],[P(d,13,15,1,15,0,1),W2,W2,0]);return o};
/* ---------- 島を作る ---------- */
let w=new Uint8Array(N);
const get=(x,y,z)=>inside(x,y,z)?w[ix(x,y,z)]:0;
const noise=(x,z,s)=>{const X=Math.floor(x),Z=Math.floor(z),f=x-X,g=z-Z,u=f*f*(3-2*f),v=g*g*(3-2*g),m=(a,b,t)=>a+(b-a)*t;return m(m(hs(X,Z,s),hs(X+1,Z,s),u),m(hs(X,Z+1,s),hs(X+1,Z+1,s),u),v)};
/* 3つの土地はそれぞれ96×96で作り、あとで1枚の大陸につなぐ */
function makeIsland(kind){
 const W=IW,O=IO,N=IW*IW*H,ix=(x,y,z)=>x+z*W+y*W*W,inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<W;
 /* ここの座標は家を中心にしたローカル座標（ずれ=O） */
 const lx=(x,y,z)=>ix(x+O,y,z+O),lin=(x,y,z)=>inside(x+O,y,z+O);
 const a=new Uint8Array(N),K=s=>id(s),S=(x,y,z,n)=>{if(lin(x,y,z))a[lx(x,y,z)]=typeof n==='number'?n:K(n)};
 const skin=['草','雪','砂'][kind],under=kind===2?'砂':'土',topY=[];
 const G=(x,z)=>topY[(z+O)*W+x+O]??-1;
 for(let z=-O;z<W-O;z++)for(let x=-O;x<W-O;x++){
  const dx=x-31.5,dz=z-31.5,r=Math.hypot(dx,dz),R=33+noise(x/9,z/9,11+kind)*11,e=r/R;topY[(z+O)*W+x+O]=-1;if(e>1)continue;
  const hill=Math.max(0,noise(x/9,z/9,31+kind)-.38)*(11+Math.max(0,r-22)*.35)*Math.min(1,Math.max(0,(r-9)/7))*Math.min(1,(1-e)*4);
  const t=GROUND+Math.floor(hill),d=Math.floor(Math.pow(1-e,.6)*11+noise(x/3,z/3,51)*3);
  topY[(z+O)*W+x+O]=t;
  for(let y=Math.max(0,GROUND-d);y<=t;y++)S(x,y,z,y===t?skin:y>t-3?under:'石');
 }
 const flat=(x0,z0,x1,z1)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){if(G(x,z)<0)continue;for(let y=GROUND+1;y<H;y++)S(x,y,z,0);S(x,GROUND,z,skin);topY[(z+O)*W+x+O]=GROUND}};
 const box=(x0,y0,z0,x1,y1,z1,n)=>{for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)S(x,y,z,n)};
 flat(20,21,44,44);
 const g=GROUND;
 // 池
 for(let z=36;z<45;z++)for(let x=20;x<31;x++)if(Math.hypot((x-25)/5,(z-40)/3.6)<1&&G(x,z)>0){S(x,g,z,'水');S(x,g-1,z,'砂');topY[(z+O)*W+x+O]=-1}
 // 池から島のはしへ流れる川
 if(kind===0)for(let z=43,y=g;z<W-O;z++){const m=25+Math.round(Math.sin((z-43)*.28)*2.6);let any=0;for(let x=m-1;x<=m+1;x++)if(G(x,z)>0){any=1;y=Math.min(y,G(x,z))}if(!any){if(z<47)continue;break}
  for(let x=m-2;x<=m+2;x++){const t=G(x,z);if(t<0)continue;const e=Math.abs(x-m)===2;for(let q=y+1;q<=t+2;q++)if(!e||q>y+1)S(x,q,z,0);if(e){if(t>y){S(x,y+1,z,skin);topY[(z+O)*W+x+O]=y+1}}else{S(x,y,z,34);topY[(z+O)*W+x+O]=-1}}if(z===50)S(m,y+1,z,'水車')}
 if(kind===0){S(38,g+1,35,'たき火');for(const[a,b]of[[29,37],[35,37],[29,41],[35,41]])S(a,g+1,b,'たいまつ')}
 const tree=(x,z,h)=>{const t=G(x,z);if(t<0)return;for(let y=1;y<=h;y++)S(x,t+y,z,'丸太');for(let y=-2;y<=1;y++)for(let c=-2;c<=2;c++)for(let b=-2;b<=2;b++){const q=Math.abs(b)+Math.abs(c)+(y>0?1.5:0)+(y===-2?.6:0);if(q<3.4&&lin(x+b,t+h+y,z+c)&&!a[lx(x+b,t+h+y,z+c)])S(x+b,t+h+y,z+c,'葉');}if(kind===1)for(let c=-2;c<=2;c++)for(let b=-2;b<=2;b++)for(let y=t+h+2;y>t+h-2;y--)if(a[lx(x+b,y,z+c)]===K('葉')){S(x+b,y+1,z+c,'雪');break}};
 if(kind===0){ // 瓦屋根の家
  box(27,g,24,37,g,32,'石');box(28,g,25,36,g,31,'畳');
  for(let y=g+1;y<=g+4;y++)for(let x=27;x<=37;x++)for(let z=24;z<=32;z++){if(x>27&&x<37&&z>24&&z<32)continue;const c=(x===27||x===37)&&(z===24||z===32),p=(z===32&&(x===30||x===34));
   S(x,y,z,c||p||y===g+4?'丸太':z===32?(y<g+4&&x>30&&x<34?0:'障子'):(x===37||x===27)&&y===g+2&&z>26&&z<30?'ガラス':'白壁')}
  for(let i=0;i<=5;i++){for(let x=26;x<=38;x++){S(x,g+5+i,23+i,'瓦');S(x,g+5+i,33-i,'瓦')}for(let z=24+i;z<=32-i;z++){S(27,g+5+i,z,'白壁');S(37,g+5+i,z,'白壁')}}
  S(29,g+4,33,'ちょうちん');S(35,g+4,33,'ちょうちん');S(32,g+1,27,'ランプ');
  for(let z=33;z<=43;z++){S(32,g,z,'石');S(31+(z&1)*2,g,z,'石')}
  box(23,g+1,38,23,g+1,42,'板');box(24,g+1,38,24,g+1,42,'板');
 }else if(kind===1){ // かまくら
  for(let y=0;y<6;y++)for(let z=-5;z<=5;z++)for(let x=-5;x<=5;x++){const r=Math.hypot(x,y*1.05,z);if(r<5.4&&r>=4.2)S(33+x,g+1+y,29+z,'雪')}
  box(32,g+1,33,34,g+3,35,0);box(31,g,27,35,g,31,'畳');S(33,g+1,28,'ランプ');S(30,g+1,36,'ちょうちん');S(36,g+1,36,'ちょうちん');
 }else{ // 砂の遺跡
  for(let i=0;i<5;i++){box(28+i,g+1+i,24+i,38-i,g+1+i,34-i,'砂');}box(33,g+1,32,33,g+2,34,0);box(33,g+5,29,33,g+5,29,'黄');
  for(const[x,z]of[[26,36],[40,36],[26,22],[40,22]]){box(x,g+1,z,x,g+4,z,'レンガ');S(x,g+5,z,'ランプ')}
 }
 const clear=(x,z)=>x<19||x>45||z<20||z>45;
 for(let i=0,n=0;i<700&&n<(kind===2?9:26);i++){const x=4-O+(hs(i,1,kind+70)*(W-8)|0),z=4-O+(hs(i,2,kind+70)*(W-8)|0);if(G(x,z)<0||!clear(x,z)||G(x+2,z)<0||G(x-2,z)<0||G(x,z+2)<0||G(x,z-2)<0)continue;let ok=1;for(let c=-3;c<4;c++)for(let b=-3;b<4;b++)if(a[lx(x+b,G(x,z)+2,z+c)]===K('丸太'))ok=0;if(ok){tree(x,z,4+(hs(i,3)*3|0));n++}}
 if(kind!==1)for(let z=-O;z<W-O;z++)for(let x=-O;x<W-O;x++){const t=G(x,z);if(t>0&&hs(x,z,99)>(kind?.985:.94)&&a[lx(x,t,z)]===K(skin)&&!a[lx(x,t+1,z)])S(x,t+1,z,'花')}
 return a;
}

/* ---------- 保存 ---------- */
const ISL=['くさの土地','ゆきの土地','すなの土地'],KEY='kakugawari:hakoniwa:';
const pack=a=>{const o=[];for(let i=0;i<N;){let n=1;while(n<255&&i+n<N&&a[i+n]===a[i])n++;o.push(n,a[i]);i+=n}let s='';for(let i=0;i<o.length;i+=8192)s+=String.fromCharCode(...o.slice(i,i+8192));return btoa(s)};
const unpack=t=>{try{const s=atob(t),a=new Uint8Array(N);let p=0,sum=0;for(let i=0;i<s.length;i+=2)sum+=s.charCodeAt(i);if(![N,OLDN,IW*IW*H,OW*OW*H].includes(sum))return null;for(let i=0;i<s.length;i+=2){const n=s.charCodeAt(i),v=s.charCodeAt(i+1);if(!BL[v]&&v)return null;a.fill(v,p,p+=n)}return p===N?a:p===OLDN?grow1(a):a.slice(0,p)}catch{return null}};
/* 176マス時代の世界を、広くなった海のすみにそのまま置く。x,y,z は変わらない */
const wide=i=>i%LW+((i/LW|0)%LW)*W+(i/(LW*LW)|0)*W*W,grow1=a=>{const b=new Uint8Array(N);for(let y=0;y<H;y++)for(let z=0;z<LW;z++){const p=z*LW+y*LW*LW;b.set(a.subarray(p,p+LW),z*W+y*W*W)}b.old=true;return b},reBox=o=>{const q={};if(o&&typeof o==='object')for(const i in o)if(+i>=0&&+i<OLDN)q[wide(+i)]=o[i];return q};
/* 64マス時代のセーブを、大きい島のまんなかにはめこむ */
const widen=(o,kind)=>{
 const W=IW,O=IO,N=IW*IW*H,ix=(x,y,z)=>x+z*W+y*W*W,inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<W;
 if(!o||o.length===N)return o;const a=makeIsland(kind);
 for(let z=0;z<OW;z++)for(let x=0;x<OW;x++){let lo=-1;for(let y=0;y<H;y++)if(o[x+z*OW+y*OW*OW]){lo=y;break}if(lo<0)continue;
  for(let y=lo>GROUND?GROUND+1:lo;y<H;y++)a[ix(x+O,y,z+O)]=o[x+z*OW+y*OW*OW]}return a};
/* 3つの島を1枚の大陸にする。作ってあったものはそのまま入れて、すきまに新しい土地をはる */
function compose(parts){const W=LW,N=OLDN,ix=(x,y,z)=>x+z*W+y*W*W,inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<W;const a=new Uint8Array(N),off=HOME.map(h=>[h[0]-IW/2,h[1]-IW/2]),own=new Int8Array(W*W).fill(-1),gap=new Uint8Array(W*W),wake=[];
 const isl=parts.map((p,k)=>p||makeIsland(k)),low=isl.map(()=>new Int8Array(IW*IW).fill(-1)),I=(x,y,z)=>x+z*IW+y*IW*IW,far=(k,x,z)=>Math.hypot(x-HOME[k][0],z-HOME[k][1]);
 isl.forEach((p,k)=>{for(let z=0;z<IW;z++)for(let x=0;x<IW;x++){let lo=-1,real=false;for(let y=0;y<H;y++){const v=p[I(x,y,z)];if(v){if(lo<0)lo=y;if(!isFlow(v)){real=true;break}}}if(lo<0)continue;const X=x+off[k][0],Z=z+off[k][1],c=X+Z*W;low[k][x+z*IW]=real?lo:-2;if(real&&(own[c]<0||far(k,X,Z)<far(own[c],X,Z)))own[c]=k}});
 const hole=(X,Z)=>{for(let c=-1;c<2;c++)for(let b=-1;b<2;b++)if(X+b>=0&&Z+c>=0&&X+b<W&&Z+c<W)gap[X+b+(Z+c)*W]=1;if(Z>W-22)for(let q=Z;q<W;q++)for(let b=-1;b<2;b++)gap[X+b+q*W]=1};
 isl.forEach((p,k)=>{for(let z=0;z<IW;z++)for(let x=0;x<IW;x++){const X=x+off[k][0],Z=z+off[k][1];if(low[k][x+z*IW]===-2)hole(X,Z);for(let y=0;y<=GROUND+8;y++)if(isSrc(p[I(x,y,z)]))for(const[b,c]of D4)if(x+b>=0&&z+c>=0&&x+b<IW&&z+c<IW&&low[k][x+b+(z+c)*IW]===-1)hole(X+b,Z+c)}});
 const blobs=[[88,86,58],...HOME.map(h=>[...h,50])],base=new Uint8Array(W*W),cl=v=>Math.min(1,Math.max(0,v)),skin=['草','雪','砂'].map(id),stone=id('石'),soil=id('土'),logs=id('丸太'),leaf=id('葉');
 for(let Z=0;Z<W;Z++)for(let X=0;X<W;X++){const c=X+Z*W,k=own[c];let e=0;for(const[b,d,R]of blobs)e=Math.max(e,1-Math.hypot(X-b,Z-d)/(R+noise(X/8,Z/8,71)*10));
  if(Math.min(X,Z,W-1-X,W-1-Z)<2+noise(X/6,Z/6,72)*5||gap[c])e=0;const bot=Math.max(0,GROUND-Math.floor(Math.pow(cl(e*1.6),.6)*11+noise(X/3,Z/3,51)*3));
  let bi=0,bd=1e9;for(let q=0;q<3;q++){const d=far(q,X,Z)+noise(X/6,Z/6,60+q)*14;if(d<bd){bd=d;bi=q}}
  if(k>=0){const x=X-off[k][0],z=Z-off[k][1],lo=low[k][x+z*IW],p=isl[k];if(e>0)for(let y=bot;y<Math.min(lo,GROUND+1);y++)a[ix(X,y,Z)]=y===GROUND?skin[bi]:stone;for(let y=lo;y<H;y++)a[ix(X,y,Z)]=p[I(x,y,z)];if(!parts[k])for(let y=lo;y<H;y++)if(isSrc(a[ix(X,y,Z)]))wake.push([ix(X,y,Z)]);continue}
  isl.forEach((p,q)=>{const x=X-off[q][0],z=Z-off[q][1];if(x>=0&&z>=0&&x<IW&&z<IW&&low[q][x+z*IW]===-2)for(let y=0;y<H;y++)if(p[I(x,y,z)])a[ix(X,y,Z)]=p[I(x,y,z)]});
  if(e<=0)continue;const t=GROUND+Math.floor(Math.max(0,noise(X/10,Z/10,88)-.45)*14*cl((Math.min(far(0,X,Z),far(1,X,Z),far(2,X,Z))-45)/8)*cl(e*5));base[c]=t;for(let y=bot;y<=t;y++)a[ix(X,y,Z)]=y===t?skin[bi]:y>t-3?(bi===2?skin[2]:soil):stone}
 for(let i=0,n=0;i<1600&&n<46;i++){const X=4+(hs(i,1,95)*(W-8)|0),Z=4+(hs(i,2,95)*(W-8)|0),t=base[X+Z*W];if(!t)continue;const g=a[ix(X,t,Z)];if(g===skin[2]&&hs(i,5,95)>.2)continue;let ok=true;for(let c=-3;c<4&&ok;c++)for(let b=-3;b<4;b++){const q=inside(X+b,0,Z+c)?ix(X+b,t+2,Z+c):-1;if(q<0||a[q]||Math.abs(b)<3&&Math.abs(c)<3&&!base[X+b+(Z+c)*W]){ok=false;break}}if(!ok)continue;n++;
  const h=4+(hs(i,3)*3|0);for(let y=1;y<=h;y++)a[ix(X,t+y,Z)]=logs;for(let y=-2;y<=1;y++)for(let c=-2;c<=2;c++)for(let b=-2;b<=2;b++){const j=ix(X+b,t+h+y,Z+c);if(Math.abs(b)+Math.abs(c)+(y>0?1.5:0)+(y===-2?.6:0)<3.4&&!a[j])a[j]=leaf}
  if(g===skin[1])for(let c=-2;c<=2;c++)for(let b=-2;b<=2;b++)for(let y=t+h+2;y>t+h-2;y--)if(a[ix(X+b,y,Z+c)]===leaf){a[ix(X+b,y+1,Z+c)]=skin[1];break}}
 for(let Z=0;Z<W;Z++)for(let X=0;X<W;X++){const t=base[X+Z*W];if(t&&a[ix(X,t,Z)]===skin[0]&&!a[ix(X,t+1,Z)]&&hs(X,Z,99)>.95)a[ix(X,t+1,Z)]=FLOWER}
 return{a:grow1(a),wake:wake.map(e=>[wide(e[0])])}}
let saveFail=()=>{};
const mem={},load=k=>{try{return localStorage.getItem(KEY+k)??mem[k]??null}catch{return mem[k]??null}},store=(k,v)=>{mem[k]=v;try{localStorage.setItem(KEY+k,v)}catch{if(k==='world')saveFail()}};
let saveT=0,unsaved=false;
let saveFolk=()=>{},saveSpot=()=>{};
const saveNow=()=>{clearTimeout(saveT);if(unsaved){unsaved=false;store('world',pack(w))}saveFolk();saveSpot()};
const saveSoon=()=>{unsaved=true;clearTimeout(saveT);saveT=setTimeout(saveNow,500)};
addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',()=>document.hidden&&saveNow());

/* ---------- WebGL ---------- */
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){$('hint').textContent='この端末では3D（WebGL2）が使えないようです'}
else{
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();saveNow()});cv.addEventListener('webglcontextrestored',()=>location.reload());
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const VS=`layout(location=0) in uvec4 a0;layout(location=1) in uvec4 a1;layout(location=2) in uvec4 a2;
uniform mat4 uM;uniform vec3 uP0,uP1;uniform float uPS;
const vec3 NN[7]=vec3[7](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1),vec3(0,1,0));
out vec3 vW;out vec2 vT;out float vAO,vL;flat out vec3 vN;flat out float vLay,vCov;flat out uint vF;
void main(){vec3 cell=vec3(a0.xyz),c=vec3(a1.xyz)/16.;
if(all(greaterThanEqual(cell,uP0))&&all(lessThanEqual(cell,uP1)))c=(c-.5)*uPS+.5;
vW=cell+c;vT=vec2(a2.xy)/16.;vN=NN[a1.w];vLay=float(a0.w);
vAO=float(a2.z&3u)/3.;vL=float(a2.z>>2u&15u)/15.;vCov=float(a2.z>>6u);vF=a2.w;gl_Position=uM*vec4(vW,1);}`;
const pw=prog(VS,`uniform mediump sampler2DArray uT;uniform highp sampler2DShadow uS;uniform mat4 uSM;uniform vec3 uSun,uSC,uAC,uHaze;uniform float uNight,uTime,uCutout,uFl;uniform vec3 uEye;uniform vec2 uFog;uniform vec4 uGlow;uniform float uGR;
in vec3 vW;in vec2 vT;in float vAO,vL;flat in vec3 vN;flat in float vLay,vCov;flat in uint vF;out vec4 o;
void main(){vec2 tc=vec2(vT.x,1.-vT.y);uint fd=vF>>3u&7u;float ft=floor(uTime*16.*1.6)/16.;
if(fd==1u)tc.x-=ft;else if(fd==2u)tc.x+=ft;else if(fd==3u)tc.y-=ft;else if(fd==4u)tc.y+=ft;else if(fd==5u)tc.y-=ft*2.4;
vec4 t=texture(uT,vec3(tc,vLay));if(uCutout>.5&&t.a<.5)discard;
if(fd>0u){vec2 g=floor(tc*16.);float l=fd<3u?g.y:g.x,m=fd<3u?g.x:g.y,h=fract(sin(l*12.98+floor(dot(floor(vW.xz),vec2(3.1,7.7))))*437.5),q=fract(m/(fd==5u?16.:22.)+h);if(q>(fd==5u?.62:.8)&&h>.35)t=vec4(mix(t.rgb,vec3(.92,.98,1.),fd==5u?.75:.6),.88);}
vec3 q=mix((floor(vW*16.)+.5)/16.,vW,abs(vN)),s=(uSM*vec4(q+vN*.05,1)).xyz*.5+.5;
float sh=any(greaterThan(abs(s.xy-.5),vec2(.499)))?1.:texture(uS,vec3(s.xy,s.z-.0006)),d=max(dot(vN,uSun),0.);
float side=vN.y>.5?1.:vN.y<-.5?.62:abs(vN.x)>.5?.86:.94;
vec3 li=uAC*side*mix(.42,1.,vAO)*(vCov>1.5?.12:mix(1.,.72,vCov))+uSC*d*(vCov>1.5?0.:sh);li+=vec3(1.45,1.,.62)*uGlow.w*pow(max(0.,1.-length(vW-uGlow.xyz)/uGR),1.5)*mix(.45,1.,vAO);
li+=vec3(1.5,.92,.46)*uFl*vL*vL*mix(.5,1.35,uNight)*mix(.7,1.,vAO);
vec3 c=t.rgb*t.rgb;
if((vF&4u)>0u&&vN.y>.5){vec2 g=floor(vW.xz*8.);float k=sin(g.x*.7+uTime*1.3+sin(g.y*.6))*sin(g.y*.9-uTime);c+=step(.86,k)*vec3(.5,.6,.6);}
c*=li;
if((vF&3u)==2u)c=mix(c,t.rgb*t.rgb*1.25,.55+.45*uNight);
if((vF&3u)==1u)c+=t.rgb*t.rgb*vec3(1.15,.68,.3)*uNight*.95;
c=mix(c,uHaze*uHaze,pow(clamp((length(vW-uEye)-uFog.x)/(uFog.y-uFog.x),0.,1.),.8)*.94);
o=vec4(sqrt(c),max(t.a,(vF&3u)==1u?uNight*.75*step(t.a,.99)+t.a*step(.99,t.a):0.)*((vF&4u)>0u?smoothstep(-.5,7.,vW.y):1.));}`);
const ps=prog(VS,`uniform mediump sampler2DArray uT;in vec2 vT;flat in float vLay;void main(){if(texture(uT,vec3(vT.x,1.-vT.y,vLay)).a<.5)discard;}`);
const pc=prog(`layout(location=0) in vec3 p;layout(location=1) in vec4 c;uniform mat4 uM;out vec4 v;void main(){v=c;gl_Position=uM*vec4(p,1);}`,`in vec4 v;out vec4 o;void main(){o=v;}`);
const pk=prog(`out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,.9999,1);}`,`in vec2 v;uniform vec3 uA,uB,uF,uRt,uUp,uSun,uDisc;uniform vec2 uR,uV;uniform float uNight,uTime;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 n=v*2.-1.,g=floor(v*uR/4.);vec3 e=normalize(uF+uRt*n.x*uV.x+uUp*n.y*uV.y);float y=clamp(e.y*1.7,0.,1.)*14.,f=floor(y),d=step(.5,fract(y))*.5+step(.5,fract((g.x+g.y)*.5))*.25;vec3 c=mix(uB,uA,clamp((f+d)/13.,0.,1.));
vec2 a=floor(vec2(atan(e.x,e.z)*max(.2,sqrt(1.-e.y*e.y)),e.y)*150.);float s=h(a);c+=step(.9978,s)*uNight*(.6+.4*sin(uTime*2.+s*9e3))*vec3(1.,.95,.8)*smoothstep(.06,.3,e.y);
vec3 t=normalize(cross(uSun,vec3(0,1,0))),b=cross(t,uSun);if(dot(e,uSun)>0.){vec2 q=(floor(vec2(dot(e,t),dot(e,b))*90.)+.5)/90.;float r=length(q);c=mix(c,uDisc,clamp(.16-r*.5,0.,1.)*1.6*(1.-uNight*.6));if(r<.062)c=mix(uDisc,vec3(1.),.45);}
o=vec4(c,1);}`);
const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);
gl.texStorage3D(gl.TEXTURE_2D_ARRAY,4,gl.RGBA8,16,16,layers.length);layers.forEach((d,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,16,16,1,gl.RGBA,gl.UNSIGNED_BYTE,d));
gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
const SZ=Math.min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE)),sTex=gl.createTexture(),sFb=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sTex);
gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const[k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['COMPARE_MODE','COMPARE_REF_TO_TEXTURE'],['COMPARE_FUNC','LEQUAL']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);
gl.bindFramebuffer(gl.FRAMEBUFFER,sFb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);

/* ---------- ブロックを面にする ---------- */
const FACE=[[[1,0,0],[1,0,1,1,0,0,1,1,0,1,1,1]],[[-1,0,0],[0,0,0,0,0,1,0,1,1,0,1,0]],[[0,1,0],[0,1,1,1,1,1,1,1,0,0,1,0]],[[0,-1,0],[0,0,0,1,0,0,1,0,1,0,0,1]],[[0,0,1],[0,0,1,1,0,1,1,1,1,0,1,1]],[[0,0,-1],[1,0,0,0,0,0,0,1,0,1,1,0]]];
const UV=[(x,y,z)=>[16-z,y],(x,y,z)=>[z,y],(x,y,z)=>[x,16-z],(x,y,z)=>[x,z],(x,y,z)=>[x,y],(x,y,z)=>[16-x,y]];
const MAXQ=45000,idx=new Uint32Array(MAXQ*6);for(let i=0;i<MAXQ;i++)idx.set([0,1,2,0,2,3].map(k=>k+i*4),i*6);
const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
const mkMesh=()=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribIPointer(i,4,gl.UNSIGNED_BYTE,12,i*4)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bindVertexArray(null);return{v,b,n:0}};
const CH=[];for(let i=0;i<NC*NC;i++)CH.push({o:mkMesh(),t:mkMesh(),u:mkMesh(),dirty:true});
let spinHid=new Set();const hidden=new Set(),flowDir=new Uint8Array(N);let cut=H,light=new Uint8Array(N),shadowDirty=true;const colTop=new Uint8Array(W*W);
const vis=(x,y,z)=>{if(y>=cut||!inside(x,y,z))return 0;const i=ix(x,y,z);return spinHid.size&&spinHid.has(i)?0:w[i]};
const bufs=[0,1,2].map(()=>new Uint8Array(MAXQ*48));
function relight(){const n=new Uint8Array(N),q=[];{const z4=new Uint32Array(w.buffer,0,N>>2);for(let j4=0;j4<z4.length;j4++)if(z4[j4])for(let i=j4*4,e4=i+4;i<e4;i++){const e=emit[w[i]];if(e){n[i]=e;q.push(i)}}}
 for(let h=0;h<q.length;h++){const i=q[h],l=n[i]-1;if(l<1)continue;const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;for(let f=0;f<6;f++){const d=FACE[f][0],X=x+d[0],Y=y+d[1],Z=z+d[2];if(!inside(X,Y,Z))continue;const j=ix(X,Y,Z);if(solid[w[j]]||n[j]>=l)continue;n[j]=l;q.push(j)}}
 {const p4=new Uint32Array(n.buffer,0,N>>2),q4=new Uint32Array(light.buffer,0,N>>2);for(let j4=0;j4<p4.length;j4++)if(p4[j4]!==q4[j4])for(let i=j4*4,e4=i+4;i<e4;i++)if(n[i]!==light[i])mark(i%W,(i/W|0)%W)}light=n;
 colTop.fill(0);{const z4=new Uint32Array(w.buffer,0,N>>2);for(let j4=0;j4<z4.length;j4++)if(z4[j4])for(let i=j4*4,e4=i+4;i<e4;i++)if(solid[w[i]])colTop[i%(W*W)]=i/(W*W)|0}
 for(let c=0;c<W*W;c++){let v=0;for(let y=0;y<12&&!v;y++){const q=w[c+y*W*W];if(q&&!isW(q))v=1}if(low[c]!==v){low[c]=v;seaDirty=true}}}
function mark(x,z){for(const a of[x-1,x+1])for(const b of[z-1,z+1])if(a>=0&&b>=0&&a<W&&b<W)CH[(a>>4)+(b>>4)*NC].dirty=true}
const markAll=()=>CH.forEach(c=>c.dirty=true);
function build(k){const cx=k%NC*16,cz=(k/NC|0)*16,n=[0,0,0],c=[0,0,0];
 for(let y=0;y<cut;y++)for(let z=cz;z<cz+16;z++)for(let x=cx;x<cx+16;x++){
  const v=w[ix(x,y,z)];if(!v||hidden.size&&hidden.has(ix(x,y,z))||spinHid.size&&spinHid.has(ix(x,y,z)))continue;const B=BL[v],m=B.blend?1:0,out=bufs[m],flag0=(B.glow||0)|(B.water?4:0);
  if(B.cross){const L=light[ix(x,y,z)]<<2|3;for(const p of[[2,2,14,14],[14,14,2,2],[2,14,14,2],[14,2,2,14]])for(const[s,t]of[[0,0],[1,0],[1,1],[0,1]]){let o=n[0]++*12;out.set([x,y,z,B.s,s?p[2]:p[0],t*16,s?p[3]:p[1],6,s*16,t*16,L,0],o)}continue}
  if(B.parts){const L=light[ix(x,y,z)]<<2|3;for(const[bx,lt,ls,gw]of B.parts(x,y,z))for(let f=0;f<6;f++)for(let i=0;i<4;i++){const q=FACE[f][1],px=bx[q[i*3]*3],py=bx[q[i*3+1]*3+1],pz=bx[q[i*3+2]*3+2],t=UV[f](px,py,pz);out.set([x,y,z,f===2||f===3?lt:ls,px,py,pz,f,t[0],t[1],L,gw],n[0]++*12)}continue}
  const wt=B.water,wh=wt?(isW(vis(x,y+1,z))?16:B.h||14):0;
  const b=B.box||(wt?[0,0,0,16,wh,16]:null);
  for(let f=0;f<6;f++){const[d,q]=FACE[f],X=x+d[0],Y=y+d[1],Z=z+d[2],u=vis(X,Y,Z);
   let flag=flag0;
   if(wt){if(f===2?wh===16&&isW(u):solid[u])continue;b[1]=0;if(f!==2&&isW(u)){if(f===3)continue;const nh=isW(vis(X,Y+1,Z))?16:BL[u].h||14;if(nh>=wh)continue;b[1]=nh}
    flag|=(f===2?flowDir[ix(x,y,z)]:isFlow(v)||flowDir[ix(x,y,z)]?5:0)<<3}
   else if(!B.box&&(solid[u]||(B.see&&u===v)))continue;
   const a=d[0]?0:d[1]?1:2,a1=(a+1)%3,a2=(a+2)%3,lay=f===2?B.t:f===3?B.b:B.s,cov=inside(X,Y,Z)&&colTop[X+Z*W]>Y&&cut>colTop[X+Z*W]?64:0,und=Y<=10&&inside(X,Y,Z)&&solid[get(X,11,Z)],mm=und&&!m?2:m,ob=bufs[mm];
   const ao=[],lt=[];
   for(let i=0;i<4;i++){if(B.box||B.water){ao[i]=3;lt[i]=light[ix(x,y,z)];continue}
    const s1=q[i*3+a1]?1:-1,s2=q[i*3+a2]?1:-1;c[0]=X;c[1]=Y;c[2]=Z;const l0=inside(X,Y,Z)?light[ix(X,Y,Z)]:0;
    const at=(p,r)=>{c[a1]+=p;c[a2]+=r;const g=vis(c[0],c[1],c[2]),l=inside(c[0],c[1],c[2])?light[ix(c[0],c[1],c[2])]:0;c[a1]-=p;c[a2]-=r;return[solid[g],l]};
    const p=at(s1,0),r=at(0,s2),e=p[0]&&r[0]?[1,0]:at(s1,s2);ao[i]=p[0]&&r[0]?0:3-p[0]-r[0]-e[0];
    const cnt=1+!p[0]+!r[0]+!e[0];lt[i]=Math.round((l0+(p[0]?0:p[1])+(r[0]?0:r[1])+(e[0]?0:e[1]))/cnt)}
   const st=ao[0]+ao[2]<ao[1]+ao[3]?1:0;
   for(let j=0;j<4;j++){const i=(j+st)&3;let px=q[i*3]*16,py=q[i*3+1]*16,pz=q[i*3+2]*16;if(b){px=px?b[3]:b[0];py=py?b[4]:b[1];pz=pz?b[5]:b[2]}
    const t=UV[f](px,py,pz),o=n[mm]++*12;ob[o]=x;ob[o+1]=y;ob[o+2]=z;ob[o+3]=lay;ob[o+4]=px;ob[o+5]=py;ob[o+6]=pz;ob[o+7]=f;ob[o+8]=t[0];ob[o+9]=t[1];ob[o+10]=ao[i]|lt[i]<<2|(und?128:cov);ob[o+11]=flag}
   if(n[mm]>MAXQ*4-32)break}
 }
 [CH[k].o,CH[k].t,CH[k].u].forEach((M,i)=>{M.n=n[i]/4*6;gl.bindBuffer(gl.ARRAY_BUFFER,M.b);gl.bufferData(gl.ARRAY_BUFFER,bufs[i].subarray(0,n[i]*12),gl.DYNAMIC_DRAW)});CH[k].dirty=false;shadowDirty=true}

/* ---------- 行列とカメラ ---------- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,f)=>{const r=nrm(cross(f,[0,1,0])),u=cross(r,f);return{r,u,m:new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,e),-dot(u,e),dot(f,e),1])}};
let FOV=Math.tan(17*Math.PI/180);
const cam={yaw:.62,pitch:.6,dist:0,t:[HOME[0][0],16,HOME[0][1]]};let fly=null,asp=1,eye=[0,0,0],fwd=[0,0,-1],R=[1,0,0],U=[0,1,0],VP=new Float32Array(16);
const homeDist=()=>27/(FOV*Math.min(asp,1.15));
function camera(){if(!walk){cam.pitch=Math.min(1.5,Math.max(.12,cam.pitch));cam.dist=Math.min(460,Math.max(9,cam.dist));cam.t=[Math.min(W-2,Math.max(2,cam.t[0])),Math.min(38,Math.max(4,cam.t[1])),Math.min(W-2,Math.max(2,cam.t[2]))]}
 const c=Math.cos(cam.pitch);fwd=[-Math.sin(cam.yaw)*c,-Math.sin(cam.pitch),-Math.cos(cam.yaw)*c];eye=cam.t.map((v,i)=>v-fwd[i]*cam.dist);
 const L=look(eye,fwd);R=L.r;U=L.u;const n=walk?.12:Math.max(.5,cam.dist-160),f=cam.dist+950;
 VP=mul(new Float32Array([1/(FOV*asp),0,0,0,0,1/FOV,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]),L.m)}
const ray=(px,py)=>{const b=cv.getBoundingClientRect(),X=((px-b.left)/b.width*2-1)*FOV*asp,Y=(1-(py-b.top)/b.height*2)*FOV;return nrm([0,1,2].map(i=>fwd[i]+R[i]*X+U[i]*Y))};
function cast(d,thru){let t0=0,t1=1e9;const lim=[W,Math.min(cut,H),W];let face=-1;
 for(let i=0;i<3;i++){const v=d[i]||1e-9;let a=-eye[i]/v,b=(lim[i]-eye[i])/v;if(a>b)[a,b]=[b,a];if(a>t0){t0=a;face=i}t1=Math.min(t1,b)}
 if(t0>=t1)return null;const p=eye.map((e,i)=>e+d[i]*(t0+1e-4)),c=p.map((v,i)=>Math.min(lim[i]-1,Math.max(0,Math.floor(v)))),s=d.map(v=>v<0?-1:1),dt=d.map(v=>Math.abs(1/(v||1e-9))),tm=c.map((v,i)=>((d[i]<0?p[i]-v:v+1-p[i]))*dt[i]);
 for(let k=0;k<560;k++){const hv=w[ix(...c)];if(hv&&!isFlow(hv)&&!(thru&&(hv===7||hv===9))){const n=[0,0,0];if(face>=0)n[face]=-s[face];return{c:[...c],n}}
  face=tm[0]<tm[1]?(tm[0]<tm[2]?0:2):(tm[1]<tm[2]?1:2);c[face]+=s[face];tm[face]+=dt[face];if(c[face]<0||c[face]>=lim[face])return null}return null}

/* ---------- 時間 ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const TM=[['朝',[.75,.5,.42],'#fff0d0',1.0,'#b9c6ee',.62,'#5fa8ea','#ffd9c4','#fff4ec',.12],['昼',[.45,.85,.35],'#fff6df',.98,'#c9dcf5',.62,'#3d97e8','#bfe9fb','#ffffff',0],['夕',[-.8,.34,.45],'#ff9a52',1.15,'#a78fc4',.6,'#6a5cc0','#ff9f6b','#ffc7ab',.45],['夜',[-.4,.8,.5],'#7f9cff',.24,'#5a6cc0',.34,'#0d1440','#3a4a96','#5767b5',1]]
 .map(a=>({n:a[0],sun:nrm(a[1]),sc:hex(a[2]).map(v=>v*v*a[3]),ac:hex(a[4]).map(v=>v*v*a[5]*1.25),top:hex(a[6]),bot:hex(a[7]),cl:hex(a[8]),night:[a[9]]}));
let time=+(load('time')??1)||0,env=structuredClone(TM[time]),envT=1,envFrom=env;
const mixEnv=t=>{const o={};for(const k of['sun','sc','ac','top','bot','cl','night'])o[k]=envFrom[k].map((v,i)=>v+(TM[time][k][i]-v)*t);o.sun=nrm(o.sun);env=o;shadowDirty=true};

/* ---------- 箱・かけら・雲 ---------- */
let dyn=[];const dv=gl.createVertexArray(),db=gl.createBuffer();gl.bindVertexArray(dv);gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null);
const SH=[.84,.84,1,.66,.92,.92];
const cube=(a,b,c,al)=>{for(let f=0;f<6;f++){const q=FACE[f][1],s=SH[f];for(const i of[0,1,2,0,2,3])dyn.push(q[i*3]?b[0]:a[0],q[i*3+1]?b[1]:a[1],q[i*3+2]?b[2]:a[2],c[0]*s,c[1]*s,c[2]*s,al)}};
const flush=()=>{if(!dyn.length)return;gl.useProgram(pc.p);gl.uniformMatrix4fv(pc.u.uM,false,VP);gl.bindVertexArray(dv);gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dyn),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,dyn.length/7);dyn=[]};
const clouds=[...Array(40)].map((_,i)=>({x:hs(i,1)*620-222,y:62+hs(i,2)*22,z:C+(hs(i,3)-.5)*620,p:[...Array(5)].map((_,j)=>[(j-2)*8+hs(i,j,3)*5,hs(i,j,4)*3|0,hs(i,j,5)*9-4,9+hs(i,j,6)*9,2.5+hs(i,j,7)*2.5,7+hs(i,j,8)*9])}));
let bits=[],pop=null,stroke=null;
const texel=(l)=>{for(let i=0;i<9;i++){const o=(Math.random()*256|0)*4,d=layers[l];if(d[o+3]>100)return[d[o]/255,d[o+1]/255,d[o+2]/255]}return[1,1,1]};
const crumble=(x,y,z,v,n)=>{if(calm)return;for(let i=0;i<n&&bits.length<220;i++)bits.push({p:[x+Math.random(),y+Math.random(),z+Math.random()],v:[(Math.random()-.5)*5,2+Math.random()*5,(Math.random()-.5)*5],c:texel(BL[v].s),l:.7,s:.09+Math.random()*.12})};

/* ---------- 住人 ---------- */
/* 1ドット=1/16マスの箱で作る。前はz+。 g: b体 h頭 e目 l/r足 a/c手 t しっぽ */
const mir=(p)=>[p,[-p[3],p[1],p[2],-p[0],p[4],p[5],p[6],({l:'r',r:'l',a:'c',c:'a'})[p[7]]||p[7]]];
const eyes=(x,y,z,s=1)=>mir([x-s/2,y,z,x+s/2,y+1.5,z+.35,'#241a20','e']);
const person=(skin,wear,belt,leg)=>[...mir([1,0,-2,4,3.2,2,leg,'l']),[-4.5,3,-3,4.5,10,3,wear,'b'],[-4.8,5.2,-3.3,4.8,6.6,3.3,belt,'b'],[-1.3,7.8,2.8,1.3,10,3.3,'#fff6ea','b'],...mir([4.5,4.6,-1.5,6.4,9.4,1.5,wear,'a']),...mir([4.6,3.6,-1.3,6.2,4.8,1.3,skin,'a']),[-5,10,-4,5,17,4,skin,'h'],...eyes(2.3,12.6,4),...mir([3,11.4,3.9,4.4,12.3,4.2,'#ff9d8c','h'])];
const beast=(c,belly)=>[...mir([1,0,2,2.8,3.4,3.8,c,'l']),...mir([1,0,-4.4,2.8,3.4,-2.6,c,'r']),[-3.2,3,-5,3.2,8.4,4,c,'b'],[-2.6,2.7,-4,2.6,3.6,3.6,belly,'b'],[-3.8,6,3,3.8,12.4,9,c,'h'],[-2,6.2,8.9,2,8.8,10,belly,'h'],[-.7,8,9.9,.7,8.9,10.4,'#3a2628','h'],...eyes(2.3,9.2,9)];
const FOLK={
 samurai:{n:'おすべり侍',v:230,say:['よい世界でござる','つるつるでござる','もっと建てるでござる'],m:[...person('#ffdcb8','#3f78cf','#f0c23a','#2a3764'),
  ...[[-3.4,8.4],[0,8.4],[3.4,8.4],[-1.7,3.6],[1.7,3.6]].map(([x,y])=>[x-1.1,y,2.9,x+1.1,y+.7,3.25,'#a9d2fa','b']),...mir([.8,14.2,3.9,4.2,15.4,4.6,'#2a1d1a','h']),...mir([.3,10.9,3.9,3.6,12,4.6,'#2a1d1a','h']),
  [-5.8,15.4,-4.8,5.8,19,4.8,'#2f66cc','h'],[-4,19,-3.4,4,20.6,3.4,'#3f7ce4','h'],[-6.3,15.3,-5.2,6.3,16.3,5.4,'#234a9e','h'],[-6,11,-5.6,6,15.4,-4,'#234a9e','h'],...mir([5.6,13.8,1.2,7.4,17.4,4.6,'#8d52d6','h']),
  ...mir([1,17.4,4.8,4.4,18.6,5.6,'#ffcf3d','h']),...mir([3.4,18.6,4.8,4.8,23.5,5.6,'#ffcf3d','h']),[-1.2,16.8,4.8,1.2,19.2,5.8,'#ffe88a','h'],[5,4.6,-6,6,5.8,3.5,'#3a2430','b']]},
 musume:{n:'むすめ',v:520,say:['きれいな島ね','お花がいっぱい！','おさんぽ、たのしい'],m:[...person('#ffe0c4','#e8527c','#ffd45c','#7a2f52'),[-5.5,14.6,-4.6,5.5,18.6,4.4,'#3a2630','h'],[-5.5,9.6,-5,5.5,15,-3,'#3a2630','h'],...mir([4.6,10.5,-3.4,5.8,15,2.4,'#3a2630','h']),[-2.2,18.4,-3.4,2.2,21,.6,'#3a2630','h'],[2,17.4,3.4,4.6,20,5,'#ffd45c','h'],[-3.4,7.6,2.9,-2,9,3.3,'#ffd0dd','b'],[2,3.8,2.9,3.4,5,3.3,'#ffd0dd','b']]},
 daiku:{n:'だいくさん',v:170,say:['いい家だねえ','木のにおいは最高だ','つぎは何を建てる？'],m:[...person('#f3c79c','#2e7d6b','#e8e2d4','#30343f'),[-5.4,15.6,-4.4,5.4,17.6,4.4,'#f7f4ec','h'],[-5.6,15.4,4,5.6,16.6,4.8,'#e4503f','h'],[-3,10.2,3.9,3,11.6,4.7,'#c9c4bd','h'],...mir([1,14,3.9,3.6,14.8,4.5,'#c9c4bd','h']),[5.2,2,.6,6.2,8,1.6,'#a8713f','a'],[4.4,7.6,-.4,7,9.8,2.6,'#7b8494','a']]},
 neko:{n:'ねこ',v:760,say:['にゃあ','ごろごろ…','おさかな、いないかにゃ'],m:[...beast('#fffaf2','#ffffff'),[-3.4,6,-5.2,1,8.6,-1,'#f0a04b','b'],[-1,6.4,0,3.4,8.6,3,'#4a4048','b'],[-3.9,10,3,-.4,12.6,8,'#f0a04b','h'],[.6,10.6,3,3.9,12.6,7,'#4a4048','h'],[-3.7,12.4,4.4,-1.5,14.6,6,'#f0a04b','h'],[1.5,12.4,4.4,3.7,14.6,6,'#4a4048','h'],[-.8,7.6,-6.4,.8,13.4,-4.9,'#f0a04b','t'],[-3.3,5.6,3,3.3,6.6,5.4,'#e4503f','b'],[-.8,4.8,4.8,.8,6.2,6,'#ffd45c','b']]},
 inu:{n:'しばいぬ',v:430,say:['わん！','おさんぽ！','くーん'],m:[...beast('#e39a4c','#fff3e0'),...mir([1.6,6,8,3.9,8.6,9.4,'#fff3e0','h']),...mir([1.4,11,8.9,3,11.8,9.3,'#fff3e0','h']),...mir([1.6,12.4,4,3.7,14.8,5.8,'#c97f36','h']),[-1.4,8,-6.4,1.4,11.2,-3.6,'#e39a4c','t'],[-.7,9,-3.7,.7,11.6,-2.4,'#fff3e0','t'],[-3.4,5.4,3,3.4,6.6,5.2,'#3f78cf','b']]},
 usagi:{n:'うさぎ',v:900,hop:1,say:['ぴょん！','もぐもぐ','月がすき'],m:[...beast('#ffffff','#fff0f2'),...mir([.8,12.2,4.4,2.8,18.6,5.8,'#ffffff','h']),...mir([1.2,12.8,5.7,2.4,17.8,6,'#ffb3c0','h']),[-1.6,5.4,-6.4,1.6,8.4,-4.6,'#ffffff','t']]},
 tanuki:{n:'たぬき',v:210,say:['ぽんぽこ','ばけるの、とくいだよ','おなかへったなあ'],m:[...mir([1,0,-2,3.8,2.6,2.6,'#4c372e','l']),[-5,2.4,-3.6,5,10.4,3.4,'#8d6847','b'],[-3.7,3,3.2,3.7,9,4,'#f3dfb8','b'],...mir([4.8,5,-1.4,6.4,9.6,1.4,'#4c372e','a']),[-5,10,-4,5,16.4,4,'#9a734f','h'],...mir([.9,11.8,3.9,4.6,14.4,4.3,'#4c372e','h']),...mir([1.9,12.4,4.2,3.1,13.8,4.6,'#ffffff','e']),[-1.7,10.4,3.9,1.7,12.2,5.2,'#f3dfb8','h'],[-.7,11.8,5,.7,12.6,5.5,'#241a20','h'],...mir([2.6,16.2,-1,4.8,18.2,1,'#4c372e','h']),[-1.8,16.4,-.8,1.8,17,3,'#5dbb4f','h'],[-1.9,2.6,-7.6,1.9,6.4,-3.4,'#8d6847','t'],[-2,2.5,-9.4,2,6.5,-7.4,'#4c372e','t']]},
 hiyoko:{n:'ひよこ',v:1300,hop:1,small:1,say:['ぴよ','ぴよぴよ','ぴ？'],m:[...mir([.7,0,-.6,1.6,1.8,1.4,'#f08a2c','l']),[-3.1,1.6,-3.2,3.1,6.4,2.8,'#ffd94a','b'],[-2.7,5.4,-1.6,2.7,10,3.4,'#ffe26a','h'],...eyes(1.5,7.4,3.3,.9),[-1,6.4,3.2,1,7.4,4.8,'#f08a2c','h'],...mir([3,3,-1.8,3.9,5.6,1.4,'#f4c22e','a']),[-.5,10,.4,.5,11.6,1.4,'#f4c22e','h']]},
 penguin:{n:'ペンギン',v:600,swim:1,say:['ぺたぺた','すずしいね','すべるの、とくい'],m:[...mir([.7,0,-1.6,3.4,1.2,3.6,'#f59a2e','l']),[-4,1,-3.2,4,10,3,'#2c3b66','b'],[-3,1.6,2.8,3,9.4,3.6,'#ffffff','b'],...mir([4,4,-1.5,5,9.4,1.5,'#2c3b66','a']),[-3.8,9.6,-3,3.8,15.6,3,'#2c3b66','h'],...mir([.4,10.4,2.8,3,13.6,3.4,'#ffffff','h']),...eyes(1.8,11.6,3.3),[-1.1,10.4,3.2,1.1,11.5,5.2,'#f59a2e','h'],[-4.2,9,-3.4,4.2,10.4,3.4,'#e4503f','b']]},
 kaeru:{n:'かえる',v:330,hop:1,swim:1,small:1,say:['けろ','けろけろ','雨、ふらないかな'],m:[...mir([2.6,0,-3.4,5,2.2,2,'#4c9d3c','l']),[-4,.8,-3.6,4,6.4,3.6,'#6cc24a','b'],[-3.2,1,3.4,3.2,3.6,4,'#e9f5c8','b'],[-3,3.8,3.5,3,4.4,3.9,'#2f6b2c','b'],...mir([1.2,6,.6,3.8,8.6,3.4,'#6cc24a','h']),...eyes(2.5,6.7,3.3,1.3)]}
};
/* 家を建てないと会えない住人 */
Object.assign(FOLK,{
 yukidaruma:{n:'ゆきだるま',v:480,rare:1,say:['ひんやり','とけないよ、だいじょうぶ','雪のおうち、さいこう'],m:[[-5,0,-4.6,5,8.6,4.6,'#ffffff','b'],[-4,8,-3.8,4,15.4,3.8,'#ffffff','h'],...mir([.6,3,4.4,1,3.4,4.9,'#ffffff','b']),[-.8,2.4,4.4,.8,4,4.9,'#3a4260','b'],[-.8,5.2,4.4,.8,6.8,4.9,'#3a4260','b'],...eyes(1.9,11.6,3.8,1.3),[-.7,10,3.8,.7,11.2,7,'#f08a2c','h'],[-4.4,7.6,-4.2,4.4,9.2,4.3,'#e4503f','b'],[1.6,3.4,4,3.4,8,5,'#e4503f','b'],[-3.6,15.2,-3.4,3.6,19.6,3.4,'#3f78cf','h'],...mir([5,5,-.5,8.4,6,.5,'#7f563a','a'])]},
 kitsune:{n:'きつね',v:680,rare:1,say:['こん！','お社みたいで、すてき','おあげ、ある？'],m:[...beast('#f08b32','#fff6ea'),...mir([1.6,6,8,3.9,8.8,9.4,'#fff6ea','h']),...mir([1.7,12.3,4.2,3.7,16.4,5.8,'#f08b32','h']),...mir([2,12.6,5.7,3.4,15,6,'#4a2f28','h']),[-1.9,6,-10,1.9,10,-4.6,'#f08b32','t'],[-1.7,6.2,-12,1.7,9.8,-9.8,'#fff6ea','t'],[-3.4,5.4,3,3.4,6.6,5.2,'#e4403a','b']]},
 panda:{n:'パンダ',v:190,rare:1,say:['もぐもぐ…ささ','ごろーん','おなかいっぱい'],m:[...mir([1,0,-2,4,3,3,'#2c2f3d','l']),[-5,2.6,-3.8,5,10.4,3.8,'#ffffff','b'],[-5.2,8,-4,5.2,10.6,4,'#2c2f3d','b'],...mir([4.8,4.4,-1.6,6.8,9.8,1.8,'#2c2f3d','a']),[-5.2,10.4,-4.2,5.2,17.4,4.2,'#ffffff','h'],...mir([1.1,12.4,4.1,4.2,15.2,4.5,'#2c2f3d','h']),...mir([2,13.2,4.4,3.2,14.6,4.8,'#ffffff','e']),[-.9,11.8,4.1,.9,12.8,5,'#2c2f3d','h'],...mir([3,16.8,-1,5.6,19.2,1,'#2c2f3d','h']),[5.4,3,1.2,6.4,12,2.2,'#5dbb4f','a']]},
 ninja:{n:'にんじゃ',v:360,rare:1,say:['しのび、さんじょう！','にんにん','だれにも見られておらぬな'],m:[...person('#ffdcb8','#2b2f45','#7b4bd0','#1f2233'),[-5.4,10,-4.4,5.4,12.3,4.4,'#2b2f45','h'],[-5.4,15,-4.4,5.4,18.4,4.4,'#2b2f45','h'],[-5.4,12.2,-4.5,5.4,15.2,-2,'#2b2f45','h'],[-3,15.2,4.3,3,17.2,4.9,'#aab4c8','h'],[1,12,-8,3,14,-4.3,'#7b4bd0','t'],[-6,8,-4.4,-4.6,17,-3.2,'#8a5a3c','b']]},
 rakuda:{n:'らくだ',v:140,rare:1,say:['のんびり いこう','すなの上は、とくいさ','ぶるるん'],m:[...mir([1,0,2,2.8,7,3.8,'#c99655','l']),...mir([1,0,-4.4,2.8,7,-2.6,'#c99655','r']),[-3.4,6.6,-5.4,3.4,11.4,4.4,'#d9a963','b'],[-2.4,11,-4.6,2.4,14.4,-1,'#c99655','b'],[-2.4,11,.2,2.4,14.4,3.4,'#c99655','b'],[-1.5,8.6,3.6,1.5,17,6,'#d9a963','b'],[-2.3,15.4,4,2.3,19.4,9.6,'#d9a963','h'],[-1.8,15.4,9.4,1.8,17.6,10.8,'#f3dfb8','h'],...eyes(1.7,17.2,9.5),...mir([1.4,19.2,4.4,2.6,20.8,5.6,'#c99655','h']),[-3.7,9,-2.6,3.7,11.8,1.8,'#e4503f','b']]},
 hime:{n:'おひめさま',v:620,rare:1,say:['まあ、りっぱなお屋敷！','ごきげんよう','ここに住むと決めましたわ'],m:[...person('#ffe5d0','#b86ad8','#ffd45c','#8b3fae'),[-6,0,-4.4,6,4.6,4.4,'#c98be6','b'],[-6.2,0,-4.6,6.2,1.2,4.6,'#ffd45c','b'],[-5.5,14.8,-4.6,5.5,18.4,4.4,'#2f2233','h'],[-5.6,3,-5.4,5.6,15,-3.4,'#2f2233','h'],...mir([4.7,8,-3.6,5.9,15,2.4,'#2f2233','h']),[-3,18.2,1.6,3,19.4,3.4,'#ffd45c','h'],...mir([2,19.2,1.8,3,21.6,3,'#ffd45c','h']),[-.6,19.2,1.8,.6,23,3,'#ffe88a','h']]}
});
const FAV={samurai:'畳・障子・瓦の家',musume:'白壁や赤い家。まわりに花',daiku:'板と丸太の家',neko:'ガラスや障子の明るい家',inu:'レンガの家',usagi:'草の床と白い家',tanuki:'石や葉っぱの家',hiyoko:'黄色や板の、小さな小さな家',penguin:'雪や青の家。近くに水',kaeru:'緑の家。近くに水',yukidaruma:'ほとんど雪だけでできた家',kitsune:'赤と石の、お社みたいな家',panda:'白と黒、それに緑の家',ninja:'まっ黒な家',rakuda:'ほとんど砂とレンガの家',hime:'いろんな材料を使った大きなお屋敷'};
const HUMAN=['samurai','musume','daiku','ninja','hime'],START=[['samurai','musume','neko','inu','hiyoko'],['samurai','penguin','penguin','usagi'],['samurai','daiku','tanuki','kaeru']];
for(const k in FOLK)for(const p of FOLK[k].m)p[6]=hex(p[6]);
let folk=[],who='samurai';const FMAX=36;
const airy=v=>!v||v===FLOWER||isFlow(v)||soft(v),sup=v=>solid[v]||v===13||v===CGLASS;
const swims=r=>FOLK[r.k].swim||isW(get(r.x,r.y-1,r.z))||isW(get(r.x,r.y,r.z));
const can=(r,x,y,z)=>{if(!inside(x,y,z)||y<1)return false;const v=get(x,y,z),u=get(x,y-1,z);if(!airy(v)||!airy(get(x,y+1,z)))return false;return sup(u)&&u!==7&&(!isFlow(v)||swims(r))||isW(u)&&swims(r)};
const hops=(r,x,y,z)=>{const o=[];for(let d=0;d<4;d++){const X=x+D4[d][0],Z=z+D4[d][1];for(const Y of[y,y+1,y-1]){if(!can(r,X,Y,Z))continue;if(Y>y&&!airy(get(x,y+2,z))||Y<y&&!airy(get(X,y+1,Z)))continue;o.push([X,Y,Z,d]);break}}return o};
const taken=(r,x,z)=>folk.some(o=>o!==r&&o.x===x&&o.z===z);
/* 近くの目的地まで道をさがす */
function route(r,ok,max=900){const st=[r.x,r.y,r.z],from=new Map([[ix(...st),null]]),q=[st];for(let h=0;h<q.length&&h<max;h++){const c=q[h];if(ok(c[0],c[1],c[2])&&(h===0||!taken(r,c[0],c[2]))){const p=[];let k=c;while(from.get(ix(k[0],k[1],k[2]))){p.unshift(k);k=from.get(ix(k[0],k[1],k[2]))}return p}for(const n of hops(r,...c)){const i=ix(n[0],n[1],n[2]);if(!from.has(i)){from.set(i,c);q.push(n)}}}return null}
const spot=(r,h=HOME[0])=>{for(let t=0;t<400;t++){const x=h[0]-10+Math.random()*24|0,z=h[1]-9+Math.random()*24|0;for(let y=GROUND+1;y<GROUND+5;y++)if(can({k:r.k,x:0,y:2,z:0},x,y,z)&&!isW(get(x,y-1,z))&&colTop[x+z*W]<y)return[x,y,z]}
 for(let i=0;i<W*W;i++)if(colTop[i])return[i%W,colTop[i]+1,i/W|0];return[C,GROUND+1,C]};
const born=(k,x,y,z)=>({k,x,y,z,p:[x+.5,y,z+.5],yaw:Math.random()*6.28,to:0,path:[],mv:null,st:'idle',tm:Math.random()*2+.5,vy:0,ph:Math.random()*9,jump:0});
const smoke=p=>{if(!calm)for(let i=0;i<12;i++)bits.push({p:[p[0]+(Math.random()-.5)*.9,p[1]+Math.random()*1.1,p[2]+(Math.random()-.5)*.9],v:[(Math.random()-.5)*2,Math.random()*1.6,(Math.random()-.5)*2],c:[1,.98,.94],l:.5+Math.random()*.3,s:.09+Math.random()*.08,g:1})};
saveFolk=()=>store('folks',JSON.stringify(folkData()));
function loadFolk(fresh){folk.forEach(hush);let a=null;const rd=k=>{try{const v=JSON.parse(load(k));return Array.isArray(v)?v:null}catch{return null}};
 if(!fresh)a=rd('folks');if(!a)a=START.flatMap((l,k)=>(!fresh&&rd('f'+k)?.map(e=>e.length===4?[e[0],e[1]+HOME[k][0]-IW/2,e[2],e[3]+HOME[k][1]-IW/2]:[e[0],k]))||l.map(n=>[n,k]));
 folk=[];for(const e of a.slice(0,72)){if(!e||!Object.hasOwn(FOLK,e[0]))continue;const s=!fresh&&e.length>3&&e.slice(1,4).every(Number.isInteger)&&inside(e[1],e[2],e[3])?e.slice(1,4):spot({k:e[0]},HOME[e.length===2?e[1]:0]);const q=born(e[0],...s);if(!fresh&&Number.isInteger(e[4]))q.home=e[4];folk.push(q);book.add(e[0])}
 for(const k of rd('book')||[])if(typeof k==='string'&&Object.hasOwn(FOLK,k))book.add(k);dress()}
const voice=(r,n=2)=>{if(mute||!ac||!nb)return;const f=FOLK[r.k].v;for(let i=0;i<n;i++)tone(f*(1+Math.random()*.25),.07,.08,'triangle',f*(1.15+Math.random()*.3),i*.1)};
const hush=r=>{r.el?.remove();r.el=null};
function say(r,t,s=2.4){hush(r);if(r.p[1]>=cut)return;const e=document.createElement('div');e.textContent=t;$('says').append(e);r.el=e;r.elT=s}
const one=a=>a[Math.random()*a.length|0];
function greet(r){r.mv||(r.path=[]);r.slide=false;r.stone=0;r.st='idle';r.tm=2.6;r.jump=.5;{const q=walk?hero.p:eye;r.yaw=Math.atan2(q[0]-r.p[0],q[2]-r.p[2])}voice(r);say(r,r.k==='samurai'&&Math.random()<.5?'お滑りいたす！':one(FOLK[r.k].say))}
/* すべる：まっすぐ行けるだけ行く */
function glide(r){let best=null;for(let d=0;d<4;d++){const p=[];let x=r.x,y=r.y,z=r.z;while(p.length<8){const n=hops(r,x,y,z).find(h=>h[3]===d&&h[1]<=y);if(!n||taken(r,n[0],n[2]))break;p.push(n);[x,y,z]=n}if(!best||p.length>best.length)best=p}
 if(best.length<4)return false;r.path=best;r.slide=true;r.st='walk';if(r.k==='samurai')say(r,'お滑りいたす！',1.8);voice(r,3);return true}
function decide(r){const night=env.night[0]>.7;r.slide=false;if(!fes&&Math.random()<(night?.2:.42)&&funGo(r))return;
 if(night){if(!r.bed){r.bed=true;const hm=houseOf(r),p=hm&&route(r,(x,y,z)=>hm.cells.has(ix(x,y,z)),4000)||route(r,(x,y,z)=>flames.some(f=>f.big&&Math.abs(f.y-y)<1.5&&(d=>d>1.2&&d<3)(Math.hypot(f.x-x-.5,f.z-z-.5)))||colTop[x+z*W]>y+1&&light[ix(x,y,z)]>5);if(p&&p.length){r.path=p;r.st='walk';return}}
  const f=flames.find(f=>f.big&&Math.hypot(f.x-r.p[0],f.z-r.p[2])<4);if(f){r.yaw=Math.atan2(f.x-r.p[0],f.z-r.p[2]);if(Math.random()<.3)say(r,'あったかいね')}else if(Math.random()<.35)say(r,'すやすや…');r.st='sleep';r.tm=5+Math.random()*7;return}
 r.bed=false;const q=Math.random();
 if(Math.random()<.12){const hm=houseOf(r),p=hm&&!hm.cells.has(ix(r.x,r.y,r.z))&&route(r,(x,y,z)=>hm.cells.has(ix(x,y,z)),2500);if(p&&p.length){r.path=p;r.st='walk';return}}
 if(q<.16){if(r.k==='samurai'||r.k==='penguin'){if(glide(r))return}
  else if(r.k==='tanuki'){smoke(r.p);r.stone=1;r.st='idle';r.tm=4;return}
  else if(r.k==='daiku'){r.st='work';r.tm=2.4;return}
  else{r.jump=.45;say(r,one(FOLK[r.k].say),2);r.tm=2;r.st='idle';return}}
 if(q<.34){const o=folk.find(o=>o!==r&&o.st==='idle'&&!o.mv&&!o.path.length&&!o.stone&&Math.hypot(o.p[0]-r.p[0],o.p[2]-r.p[2])<3.5&&Math.abs(o.y-r.y)<2);
  if(o){r.yaw=Math.atan2(o.p[0]-r.p[0],o.p[2]-r.p[2]);o.yaw=r.yaw+Math.PI;say(r,wheels.some(w=>w.to&&Math.hypot(w.x-r.x,w.z-r.z)<7)?'水車、まわってるね':one(FOLK[r.k].say));voice(r,1);r.st=o.st='idle';r.tm=3.6;o.tm=2.4;o.reply=1.3;return}}
 if((r.k==='inu'||r.k==='hiyoko')&&q<.8){const m=(walk?[...folk,hero]:folk).filter(o=>HUMAN.includes(o.k)).sort((a,b)=>Math.hypot(a.x-r.x,a.z-r.z)-Math.hypot(b.x-r.x,b.z-r.z))[0];
  if(m&&Math.hypot(m.x-r.x,m.z-r.z)>2.5){const p=route(r,(x,y,z)=>Math.hypot(m.x-x,m.z-z)<2.2,500);if(p?.length){r.path=p.slice(0,9);r.st='walk';return}}}
 if(q<.55){r.st='idle';r.tm=1+Math.random()*2.5;return}
 r.path=[];let c=[r.x,r.y,r.z],d=-1;for(let k=0,n=2+Math.random()*6|0;k<n;k++){const o=hops(r,...c).filter(h=>d<0||h[3]!==(d^1));if(!o.length)break;const s=o.find(h=>h[3]===d),g=s&&Math.random()<.7?s:one(o);r.path.push(g);c=g;d=g[3]}
 r.st=r.path.length?'walk':'idle';r.tm=1+Math.random()}
function folkStep(dt){for(const r of folk){const F=FOLK[r.k];r.ph+=dt;r.tm-=dt;if(r.el&&(r.elT-=dt)<0)hush(r);if(r.jump>0)r.jump=Math.max(0,r.jump-dt);
  if(r.reply&&(r.reply-=dt)<=0){r.reply=0;say(r,one(F.say));voice(r,1)}
  if(r.fes){if(fes)fesFolk(r,dt);else r.fes=null;continue}
  if(r.use){funUse(r,dt);continue}
  if(r.mv){const m=r.mv;m.t+=dt/m.d;const t=Math.min(1,m.t),s=r.slide?t:t*t*(3-2*t)*.35+t*.65,h=m.b[1]-m.a[1];for(const i of[0,2])r.p[i]=m.a[i]+(m.b[i]-m.a[i])*s;r.p[1]=m.a[1]+h*(h>0?Math.min(1,t*2):Math.max(0,t*2-1))+(F.hop&&!r.slide?Math.sin(t*Math.PI)*.42:h?Math.sin(t*Math.PI)*.18:0);
   if(r.slide&&!calm&&Math.random()<.5&&bits.length<150)bits.push({p:[r.p[0],r.p[1]+.1,r.p[2]],v:[(Math.random()-.5)*2,1+Math.random(),(Math.random()-.5)*2],c:[.96,.95,.88],l:.35,s:.07,mist:1});
   if(t>=1){r.mv=null;r.p=[...m.b]}continue}
  /* 足もとが変わったとき：うまったら上へ、なくなったら落ちる */
  let g=0;while(!airy(get(r.x,r.y,r.z))&&!isW(get(r.x,r.y,r.z))&&r.y<H-1&&g++<H){r.y++;r.path=[]}if(g){r.p[1]=r.y;r.jump=.4}
  const u=get(r.x,r.y-1,r.z);if(!sup(u)&&!isW(u)&&r.y>0){const o=u&&!airy(u);if(!o){r.y--;r.path=[]}}
  if(r.p[1]>r.y+.01){r.vy+=26*dt;r.p[1]=Math.max(r.y,r.p[1]-r.vy*dt);if(r.y<=0&&r.p[1]<1){smoke(r.p);[r.x,r.y,r.z]=spot(r);r.p=[r.x+.5,r.y+3,r.z+.5];r.vy=0;say(r,'びっくりした！')}continue}r.vy=0;r.p[1]=r.y;
  if(r.path.length){const n=r.path[0];if(!hops(r,r.x,r.y,r.z).some(h=>h[0]===n[0]&&h[1]===n[1]&&h[2]===n[2])||!r.slide&&taken(r,n[0],n[2])){r.path=[];r.st='idle';r.tm=.5;continue}
   r.path.shift();r.mv={a:[...r.p],b:[n[0]+.5,n[1],n[2]+.5],t:0,d:r.slide?.13:F.hop?.42:isW(get(n[0],n[1]-1,n[2]))?.75:HUMAN.includes(r.k)?.5:.38};r.yaw=Math.atan2(D4[n[3]][0],D4[n[3]][1]);[r.x,r.y,r.z]=n;continue}
  if(r.go&&funStart(r))continue;
  if(r.st==='walk'){r.st='idle';r.slide=false;r.tm=r.bed?0:.4+Math.random()*1.6}
  if(r.st==='work'&&!mute&&ac&&nb&&Math.floor(r.ph*3)!==Math.floor((r.ph-dt)*3))tone(700,.03,.05,'triangle',480);
  if(r.st==='sleep'&&env.night[0]<.4){r.tm=0;r.jump=.3}
  if(r.tm<=0){if(r.stone){r.stone=0;smoke(r.p);say(r,'ばれてないよね？');r.tm=2;continue}decide(r)}}}
function drawFolk(){const pj=(p,h)=>{const d=[p[0]-eye[0],p[1]+h-eye[1],p[2]-eye[2]],f=dot(d,fwd);return[(dot(d,R)/f/FOV/asp+1)/2*cv.clientWidth,(1-dot(d,U)/f/FOV)/2*cv.clientHeight]};
 for(const r of[...folk,...stock,...(fes?fes.keep:[]),...(walk?[hero]:[])]){const show=r.p[1]<cut&&!(r===hero&&cam.dist<1.7);if(r.el){const seen=show&&inView(r.p[0],r.p[1]+1,r.p[2],.6);r.el.style.display=seen?'':'none';const s=pj(r.p,FOLK[r.k].small?.95:1.65);if(seen){const h=(r.el.w??=r.el.offsetWidth)/2+6;s[0]=Math.min(cv.clientWidth-h,Math.max(h,s[0]));s[1]=Math.max(92,s[1])}r.el.style.transform=`translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) translate(-50%,-100%)`}
  if(!show||!inView(r.p[0],r.p[1]+.6,r.p[2],1.6))continue;const tiny=cv.height/(2*FOV*Math.hypot(r.p[0]-eye[0],r.p[1]-eye[1],r.p[2]-eye[2]))/16<.7,dl=Math.atan2(Math.sin(r.yaw-r.to),Math.cos(r.yaw-r.to));r.to+=dl*.3;const inn=inside(r.x,r.y,r.z),L=Math.max(inn?light[ix(r.x,r.y,r.z)]/15:0,r===hero?dark*.8:0,fes&&Math.abs(r.p[0]-fes.x)<15&&Math.abs(r.p[2]-fes.z)<14&&r.p[1]>GROUND-2?.92:0),cov=inn&&deep(r.x,r.y,r.z)?.3:inn&&colTop[r.x+r.z*W]>r.y?.78:1,n=env.night[0],k=[0,1,2].map(i=>Math.max((1-[.6,.52,.28][i]*n)*cov,L*[1,.88,.7][i]));
  const wet=r!==hero&&!r.use&&isW(get(r.x,r.y-1,r.z))&&!r.mv?-.5:0,o=[r.p[0],r.p[1]+wet+(r.jump>0?Math.abs(Math.sin(r.jump*Math.PI*4))*.32:0),r.p[2]];
  if(r.stone){cube([o[0]-.45,o[1],o[2]-.45],[o[0]+.45,o[1]+.9,o[2]+.45],[.58,.62,.68].map((v,i)=>v*k[i]),1);cube([o[0]-.2,o[1]+.9,o[2]-.12],[o[0]+.2,o[1]+.95,o[2]+.12],[.36,.73,.31].map((v,i)=>v*k[i]),1);continue}
  let f=[Math.sin(r.to),0,Math.cos(r.to)],up=[0,1,0];const rt=cross(up,f);if(r.slide&&(r.mv||r.path.length)){const g=f;f=[0,-1,0];up=g;o[1]+=.3;for(const i of[0,2])o[i]-=g[i]*.6}
  const walk=r.mv&&!r.slide,sw=walk?Math.sin(r.ph*13):r.st==='dance'?Math.sin(r.ph*4.8)*.7:0,sl=r.st==='sleep',sit=sl||r.st==='ride',blink=sl||r.ph%4<.13,bob=walk?Math.abs(sw)*.5:Math.sin(r.ph*2.4)*.18,wk=r.st==='work'?Math.sin(r.ph*19)*2.2:0,dn=r.st==='dance'?Math.sin(r.ph*4.8):0;
  for(const p of r===hero&&shine?GOLDM:FOLK[r.k].m){if(tiny&&(p[3]-p[0]<1.7||p[4]-p[1]<1.4||p[5]-p[2]<.9))continue;let g=p[7],dy=0,dz=0,dx=0,hy=(p[4]-p[1])/32;if(g==='l'||g==='r'){dz=(p[0]>0===(g==='l')?1:-1)*sw*1.5;if(sit)dz+=1.4}else{dy=bob-(sit?1.2:0);if(g==='h'||g==='e')dy+=sl?-1+Math.sin(r.ph*1.6)*.3:bob*.5;if(g==='a'){dz=sw*1.4+(dn>0?dn*2:0);dy+=Math.max(0,wk)+Math.max(0,dn)*6}if(g==='c'){dz=-sw*1.4+(dn<0?-dn*2:0);dy+=Math.max(0,-dn)*6}if(g==='t')dx=Math.sin(r.ph*(r.k==='inu'?11:3))*.8}
   if(g==='e'&&blink)hy*=.22;const x=((p[0]+p[3])/2+dx)/16,y=((p[1]+p[4])/2+dy)/16,z=((p[2]+p[5])/2+dz)/16;
   obox(o.map((v,i)=>v+rt[i]*x+up[i]*y+f[i]*z),[rt,up,f],[(p[3]-p[0])/32,hy,(p[5]-p[2])/32],p[6].map((v,i)=>v*k[i]))}}}
const drawFeet=()=>{for(const r of[...folk,...stock,...(walk?[hero]:[])])if(r.p[1]<cut&&!r.use&&!isW(get(r.x,r.y-1,r.z))){const s=FOLK[r.k].small?.22:.33,y=Math.min(r.y,r.p[1])+.03;cube([r.p[0]-s,y,r.p[2]-s],[r.p[0]+s,y+.005,r.p[2]+s],[.05,.06,.14],.26)}flush()};
/* タップ：住人ならあいさつ（バイバイなら帰る）、地面なら呼ぶ */
function tapFolk(px,py){const d=ray(px,py),h=cast(d),far=h?dot(h.c.map((v,i)=>v+.5-eye[i]),d)+1.3:1e9;let best=null,bd=1e9;
 for(const r of folk){if(r.p[1]>=cut)continue;const v=[r.p[0]-eye[0],r.p[1]+(FOLK[r.k].small?.35:.65)-eye[1],r.p[2]-eye[2]],t=dot(v,d);if(t>far)continue;const e=Math.hypot(...v.map((q,i)=>q-d[i]*t));if(e<Math.max(.75,cam.dist*.016)&&e<bd){bd=e;best=r}}
 if(best){if(!walk&&tool==='call'&&who==='bye'){hush(best);smoke(best.p);voice(best);folk=folk.filter(r=>r!==best);saveFolk();sync()}else{greet(best);if(walk&&!titleOn&&!plan&&askOf(best)&&Math.hypot(best.p[0]-walk.p[0],best.p[2]-walk.p[2])<14)openAsk(askOf(best))}return true}
 if(walk||tool!=='call'||who==='bye'||!h)return;if(folk.length>=FMAX){tell(`いちどに住めるのは${FMAX}人までだよ`);return}
 const c=h.c.map((v,i)=>v+h.n[i]);let y=c[1];while(y>1&&airy(get(c[0],y,c[2]))&&airy(get(c[0],y-1,c[2])))y--;const n=born(who,c[0],y,c[2]);if(!can(n,c[0],y,c[2])){tell('そこには立てないみたい。地面をタップしてね');return}
 n.p[1]=y+2.5;folk.push(n);meet(who);smoke([c[0]+.5,y,c[2]+.5]);voice(n,3);n.tm=3;n.yaw=n.to=Math.atan2(eye[0]-c[0],eye[2]-c[2]);say(n,who==='samurai'?'お滑りいたす！':one(FOLK[who].say));$('hint').classList.add('off');saveFolk();sync()}

/* ---------- 家と引っこし ---------- */
let homes=[],houseT=0,lastEdit=null,newsT=0;const book=new Set(),told=new Set();
const wallish=v=>sup(v)&&v!==7||v===DOOR||v===DOOR2,houseOf=r=>r.home==null?null:homes.find(h=>h.cells.has(r.home))||null;
/* 屋根があり、4方向のうち3つ以上が壁でかこまれた床の集まりを「部屋」とみなす */
function rooms(){const memo=new Map(),seen=new Set(),out=[];
 const roof=(x,y,z)=>{if(!inside(x,y,z)||colTop[x+z*W]<=y)return 0;const k=ix(x,y,z);let v=memo.get(k);if(v===undefined){v=0;for(let Y=y+1;Y<=y+12&&Y<H;Y++)if(wallish(get(x,Y,z))){v=Y;break}memo.set(k,v)}return v};
 const inn=(x,y,z)=>{if(!inside(x,y,z)||!airy(get(x,y,z))||!airy(get(x,y+1,z))||!sup(get(x,y-1,z))||get(x,y-1,z)===7||!roof(x,y,z))return false;let n=0;for(const d of D4)for(let k=1;k<=10;k++){const X=x+d[0]*k,Z=z+d[1]*k;if(wallish(get(X,y,Z))){n++;break}if(!roof(X,y,Z))break}return n>=3};
 for(let z=0;z<W;z++)for(let x=0;x<W;x++){const top=colTop[x+z*W];for(let y=GROUND;y<=top-2;y++){if(!airy(w[ix(x,y,z)])||seen.has(ix(x,y,z))||!inn(x,y,z))continue;
  const list=[[x,y,z]],cells=new Set([ix(x,y,z)]);seen.add(ix(x,y,z));for(let h=0;h<list.length&&h<400;h++){const c=list[h];for(const d of D4)for(const e of[0,1,-1]){const X=c[0]+d[0],Y=c[1]+e,Z=c[2]+d[1];if(!inside(X,Y,Z))continue;const i=ix(X,Y,Z);if(!seen.has(i)&&inn(X,Y,Z)){seen.add(i);cells.add(i);list.push([X,Y,Z])}}}
  if(list.length<4||list.length>300)continue;
  const mats={};let tot=0,lit=false,door=false,a=[999,999,999],b=[0,0,0];const add=v=>{if(v){mats[v]=(mats[v]||0)+1;tot++}};
  for(const[X,Y,Z]of list){[X,Y,Z].forEach((v,i)=>{a[i]=Math.min(a[i],v);b[i]=Math.max(b[i],v)});add(get(X,Y-1,Z));add(get(X,roof(X,Y,Z),Z));for(const d of D4)for(const e of[0,1]){const v=get(X+d[0],Y+e,Z+d[1]);if(wallish(v))add(v)}if(light[ix(X,Y,Z)]>5)lit=true;if(!door)for(const n of hops({k:'musume',x:X,y:Y,z:Z},X,Y,Z))if(!cells.has(ix(n[0],n[1],n[2])))door=true}
  let water=0,flower=0,fire=false;for(let Y=a[1]-1;Y<=b[1]+1;Y++)for(let Z=a[2]-6;Z<=b[2]+6;Z++)for(let X=a[0]-6;X<=b[0]+6;X++){const v=get(X,Y,Z);if(isW(v))water++;else if(v===FLOWER)flower++;else if(v===FIRE)fire=true}
  const m=[0,1,2].map(i=>(a[i]+b[i])/2),c=[...list].sort((p,q)=>Math.hypot(p[0]-m[0],p[2]-m[2])-Math.hypot(q[0]-m[0],q[2]-m[2]))[0];
  out.push({cells,c,id:ix(...c),a,b,mats,tot,area:list.length,kinds:Object.keys(mats).length,lit,door,water,flower,fire,cap:Math.min(4,1+(list.length/16|0)),wait:3})}}
 return out}
function scanHomes(first){const all=rooms(),old=homes;homes=all.filter(h=>h.lit&&h.door);
 for(const h of homes){const o=old.find(o=>o.cells.has(h.id)||h.cells.has(o.id));if(o)h.wait=o.wait}
 if(first){for(const h of homes)if(HOME.some(q=>Math.hypot(q[0]-h.c[0],q[1]-h.c[2])<12))for(let n=0;n<h.cap;n++){const r=folk.filter(r=>r.home==null&&Math.hypot(r.x-h.c[0],r.z-h.c[2])<45).sort((p,q)=>fit(q.k,h)-fit(p.k,h))[0];if(r)r.home=h.id}saveFolk()}
 else if(lastEdit!=null){const e=[lastEdit%W,lastEdit/(W*W)|0,(lastEdit/W|0)%W],h=all.find(h=>!(h.lit&&h.door)&&e.every((v,i)=>v>=h.a[i]-3&&v<=h.b[i]+4));if(h&&!told.has(h.id+(h.lit?'d':'l'))){told.add(h.id+(h.lit?'d':'l'));tell(h.lit?'出入り口をあけると、だれか引っこしてくるかも':'中に明かりをおくと、だれか引っこしてくるかも')}}
 lastEdit=null}
/* 家の材料とまわりの様子から、気に入りそうな度合い */
function fit(k,h){const f=(...n)=>n.reduce((s,q)=>s+(h.mats[id(q)]||0),0)/h.tot,wet=h.water>3;switch(k){
 case'samurai':return f('畳','障子','瓦')*1.1;case'musume':return f('白壁','赤')*.8+Math.min(h.flower,6)*.05;case'daiku':return f('板','丸太');case'neko':return f('ガラス','障子')*1.1+(h.fire?.1:0);case'inu':return f('レンガ')*1.1+f('赤')*.4;case'usagi':return f('草')*.5+f('白')*.9;case'tanuki':return f('石','葉')*.9;case'hiyoko':return f('黄')*1.1+f('板')*.4+(h.area<=9?.25:0);case'penguin':return f('雪','青')*.8+(wet&&f('雪','青')>.2?.25:0);case'kaeru':return f('緑','葉')*.9+(wet?.25:0);
 case'yukidaruma':return f('雪','白')>.6?f('雪','白')*1.15:0;case'kitsune':return f('赤')>.2&&f('石')>.1?f('赤','石')*1.15:0;case'panda':return f('白')>.08&&f('黒')>.08?f('白','黒','緑','葉')*1.15:0;case'ninja':return f('黒')>.35?f('黒','瓦')*1.2:0;case'rakuda':return f('砂','レンガ')>.55&&f('砂')>.3?f('砂','レンガ')*1.15:0;case'hime':return h.kinds>=7&&h.area>=36?1.3:0}return 0}
const living1=h=>folk.filter(r=>r.home!=null&&h.cells.has(r.home));
function arrive(h){const inn=living1(h);if(inn.length&&!Object.keys(FOLK).some(k=>!inn.some(r=>r.k===k)&&fit(k,h)>.18)){h.wait=60;return}const lost=folk.find(r=>r.home!=null&&!houseOf(r));if(lost){lost.home=h.id;lost.tm=0;say(lost,'あたらしい おうちだ！');saveFolk();return}
 const k=Object.keys(FOLK)  .filter(k=>!inn.some(r=>r.k===k)&&(!inn.length||fit(k,h)>.18)).map(k=>[k,fit(k,h)+(fit(k,h)>.2&&!book.has(k)?.12:0)-.05*folk.filter(r=>r.k===k).length+Math.random()*.03]).sort((a,b)=>b[1]-a[1])[0][0];
 const g={k,x:h.c[0],y:h.c[1],z:h.c[2]},out=route(g,(x,y,z)=>!h.cells.has(ix(x,y,z))&&colTop[x+z*W]<=y&&Math.hypot(x-g.x,z-g.z)>6+Math.sqrt(h.area)/2,3000),s=out?.length?out[out.length-1]:h.c,r=born(k,s[0],s[1],s[2]);
 r.home=h.id;r.path=route(r,(x,y,z)=>h.cells.has(ix(x,y,z)),4000)||[];r.st=r.path.length?'walk':'idle';r.p[1]+=1.5;folk.push(r);smoke([s[0]+.5,s[1],s[2]+.5]);
 const fresh=!book.has(k);meet(k);say(r,'ここに住んでもいい？',4);news(fresh?`はじめまして！ ${FOLK[k].n}が引っこしてきたよ`:`${FOLK[k].n}が引っこしてきたよ`,k,h.c);
 if(!mute&&ac&&nb)[523,659,784,1047].forEach((f,i)=>tone(f,.13,.22,'triangle',f,i*.11));saveFolk();sync()}
function homesTick(dt){if(houseT>0&&(houseT-=dt)<=0){if(raise)houseT=.4;else{scanHomes();scanFun();scanBld();farmSync()}}if(newsT>0&&(newsT-=dt)<=0)$('news').hidden=true;
 if(folk.length>=FMAX)return;for(const h of homes)if(living1(h).length<h.cap&&(h.wait-=dt)<=0){h.wait=45;arrive(h);break}}
function news(t,k,c){const b=$('news');b.replaceChildren(typeof k==='string'?icon(k):k,Object.assign(document.createElement('span'),{textContent:t}));b.hidden=false;newsT=9;b.onclick=()=>{b.hidden=true;if(!c)return;if(walk){cam.yaw=Math.atan2(hero.p[0]-c[0],hero.p[2]-c[2]);return}fly=[c[0],16,c[2]];cam.dist=Math.min(cam.dist,58);b.hidden=true;wake()}}
/* 図鑑 */
function icon(k,dark,mod){const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),m=[...(mod||FOLK[k].m)].sort((a,b)=>a[5]-b[5]),top=Math.max(...m.map(p=>p[4])),q=Math.min(2,31/top);for(const p of m){g.fillStyle=dark?'#0b1028':`rgb(${p[6].map(v=>v*255|0)})`;const x=Math.round(16+p[0]*q),y=Math.round(31-p[4]*q);g.fillRect(x,y,Math.max(1,Math.round(16+p[3]*q)-x),Math.max(1,Math.round(31-p[1]*q)-y))}return c}
const meet=k=>{if(book.has(k))return;book.add(k);store('book',JSON.stringify([...book]));dress()};
function dress(){const box=$('folk');box.replaceChildren();for(const k in FOLK){const lock=FOLK[k].rare&&!book.has(k),b=document.createElement('button');b.dataset.k=k;b.setAttribute('aria-label',lock?'まだ会っていない住人':FOLK[k].n);b.append(icon(k,lock));if(lock)b.dataset.lock=1;box.append(b)}
 for(const[k,t]of[['bye','バイ<br>バイ'],['book','図鑑']]){const b=document.createElement('button');b.dataset.k=k;b.innerHTML=`<span>${t}</span>`;box.append(b)}}
function openBook(){$('cards').innerHTML=Object.keys(FOLK).map(k=>`<div><i data-k="${k}"></i><b>${book.has(k)?FOLK[k].n:'？？？'}</b><small>${FAV[k]}</small></div>`).join('');$('cards').querySelectorAll('i').forEach(i=>i.append(icon(i.dataset.k,!book.has(i.dataset.k))));$('bookn').textContent=`${book.size} / ${Object.keys(FOLK).length}`;$('book').showModal();$('book').scrollTop=0}
/* ---------- 世界の書き出し・読みこみ ---------- */
const folkData=()=>folk.map(r=>[r.k,r.x,r.y,r.z,r.home??null]);
const packAll=()=>JSON.stringify({v:1,w:pack(w),f:folkData(),b:[...book],g:gold,n:won,r:rides.map(v=>[v.t,...v.p.map(q=>+q.toFixed(2)),+v.yaw.toFixed(2)]),i:bag,c:chests,q:askData(),l:lvl,k:flog,s:isleData()});
const bin=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return s};
const pipe=async(d,s)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(s)).arrayBuffer());
async function toCode(s){try{return'HAKO1z'+btoa(bin(await pipe(s,new CompressionStream('deflate-raw'))))}catch{return'HAKO1p'+btoa(s)}}
async function fromCode(t){t=t.replace(/\s+/g,'');const m=/^HAKO1([zp])([A-Za-z0-9+/=]+)$/.exec(t);if(!m||t.length>4e6)return null;try{const raw=atob(m[2]);return readAll(m[1]==='p'?raw:new TextDecoder().decode(await pipe(Uint8Array.from(raw,c=>c.charCodeAt(0)),new DecompressionStream('deflate-raw'))))}catch{return null}}
function readAll(s){try{const o=JSON.parse(s),a=unpack(String(o.w));if(!a||a.length!==N)return null;return{a,f:(Array.isArray(o.f)?o.f:[]).filter(e=>Array.isArray(e)&&Object.hasOwn(FOLK,e[0])).slice(0,72),b:(Array.isArray(o.b)?o.b:[]).filter(k=>typeof k==='string'&&Object.hasOwn(FOLK,k)),g:goldOk(o.g),n:Math.min(GOAL,Math.max(0,o.n|0)),r:ridesOk(o.r),i:o.i||{},c:boxOk(a.old?reBox(o.c):o.c),q:askOk(o.q),l:Math.max(0,Math.min(8,o.l|0)),k:flogOk(o.k),s:o.s}}catch{return null}}
function useWorld(o){store('before',packAll());store('folks',JSON.stringify(o.f));for(const k of o.b)book.add(k);store('book',JSON.stringify([...book]));won=Math.max(won,o.n);store('won',String(won));store('gold',JSON.stringify(o.g));store('rides',JSON.stringify(o.r));{const nb=k=>{let n=0;for(const i in o.c)n+=o.c[i][k]||0;return n};for(const k in bag){const v=Number.isInteger(o.i[k])?Math.max(0,Math.min(9999,o.i[k])):0;bag[k]=k in ITEM?Math.max(0,Math.max(own(k),v+nb(k))-nb(k)):Math.max(bag[k],v)}}chests=o.c;saveBox();lvl=Math.max(lvl,o.l);for(const k in o.k){const a=flog[k]||[0,0];flog[k]=[Math.max(a[0],o.k[k][0]),Math.max(a[1],o.k[k][1])]}store('fishlog',JSON.stringify(flog));store('lv',String(lvl));addIsle(o.s);saveIsle();{const g=[...new Set([...ask.got,...o.q.got])],a=ask.act.length?ask.act:o.q.act;ask={n:Math.max(ask.n,o.q.n),got:g,act:a.filter(q=>!(q.b>=0&&g.includes(q.b)))};saveAsk()}gain('rice',0);enter(o.a);unsaved=true;saveNow();dress();sync();if(walk){homeGate();land()}else fly=[HOME[0][0],16,HOME[0][1]]}

/* ---------- 海と、遠くの景色 ---------- */
const FOGF=`uniform vec3 uEye;uniform vec2 uFog;float haze(vec3 p){float d=length(p-uEye);return pow(clamp((d-uFog.x)/(uFog.y-uFog.x),0.,1.),.8)*.94;}`;
const SEA=11.87,PADW=16,SW=W+PADW*2,low=new Uint8Array(W*W);let seaDirty=true;
/* 海かどうか：陸のない列と、世界の外 */
const seaAt=(x,z)=>{x=Math.floor(x);z=Math.floor(z);return x<0||z<0||x>=W||z>=W||!low[x+z*W]};
const ps2=prog(`out vec3 vP;uniform mat4 uM;uniform vec3 uEye;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vP=vec3(uEye.x+q.x*1500.,${SEA},uEye.z+q.y*1500.);gl_Position=uM*vec4(vP,1);}`,FOGF+`uniform mediump sampler2D uL;uniform highp sampler2DShadow uS;uniform mat4 uSM;uniform vec3 uSun,uSC,uAC,uHaze;uniform float uTime,uNight;in vec3 vP;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){ivec2 c=ivec2(floor(vP.xz))+${PADW};float far=12.;if(all(greaterThanEqual(c,ivec2(0)))&&all(lessThan(c,ivec2(${SW})))){far=texelFetch(uL,c,0).r*255.;if(far<.5)discard;}
float dist=length(vP-uEye),near=exp(-dist/95.);vec2 q=(floor(vP.xz*8.)+.5)/8.;float T=uTime;
float w=sin(q.x*.55+q.y*.23+T*.9)+sin(q.y*.71-q.x*.31-T*.7)+sin((q.x+q.y)*1.7+T*1.6)*.6;
vec3 col=mix(vec3(.30,.80,.82),vec3(.10,.42,.68),smoothstep(1.,9.,far));col*=1.+w*.045*near;
col=mix(col,vec3(.80,.95,1.),step(1.95,w)*near*.55);
float f=far+sin(T*1.1+h(floor(q*.5))*2.)*.35+w*.12;col=mix(col,vec3(1.),step(f,1.45)*.8);
vec3 s=(uSM*vec4(q.x,vP.y,q.y,1)).xyz*.5+.5;float sh=any(greaterThan(abs(s.xy-.5),vec2(.499)))?1.:texture(uS,vec3(s.xy,s.z-.0008));
vec3 l=col*col*(uAC+uSC*max(uSun.y,0.)*mix(.45,1.,sh));vec3 e=normalize(vP-uEye);
l=mix(l,uHaze*uHaze,pow(1.-abs(e.y),4.)*.6);
vec3 r=reflect(e,normalize(vec3(sin(q.x*2.1+T*1.3)*.07,1.,sin(q.y*2.3-T)*.07)));l+=uSC*pow(max(dot(r,uSun),0.),220.)*1.6*sh;
l=mix(l,uHaze*uHaze,haze(vP));o=vec4(sqrt(l),mix(.78,.97,smoothstep(0.,5.,far)));}`);
const lTex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,lTex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texStorage2D(gl.TEXTURE_2D,1,gl.R8,SW,SW);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.activeTexture(gl.TEXTURE0);
/* 岸からの距離（浅瀬の色と波うちぎわに使う） */
function shore(){seaDirty=false;const d=new Uint8Array(SW*SW).fill(12),q=[];for(let z=0;z<W;z++)for(let x=0;x<W;x++)if(low[x+z*W]){const i=x+PADW+(z+PADW)*SW;d[i]=0;q.push(i)}
 for(let h=0;h<q.length;h++){const i=q[h],n=d[i]+1;if(n>11)continue;const x=i%SW,z=i/SW|0;for(const[a,b]of D4){const X=x+a,Z=z+b;if(X<0||Z<0||X>=SW||Z>=SW)continue;const j=X+Z*SW;if(d[j]>n){d[j]=n;q.push(j)}}}
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,lTex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,SW,SW,gl.RED,gl.UNSIGNED_BYTE,d);gl.activeTexture(gl.TEXTURE0)}
/* 遠くの島と山。8マスずつのざっくりした形で、行けない景色 */
const pf=prog(`layout(location=0) in vec3 p;layout(location=1) in vec3 c;layout(location=2) in vec3 n;uniform mat4 uM;out vec3 vP,vC;flat out vec3 vN;void main(){vP=p;vC=c;vN=n;gl_Position=uM*vec4(p,1);}`,FOGF+`uniform vec3 uSun,uSC,uAC,uHaze;in vec3 vP,vC;flat in vec3 vN;out vec4 o;void main(){vec3 l=vC*vC*(uAC*(vN.y>.5?1.:.8)+uSC*max(dot(vN,uSun),0.));o=vec4(sqrt(mix(l,uHaze*uHaze,haze(vP))),1);}`);
const farV=gl.createVertexArray();let farN=0;
{const v=[],S=8,M=67,top=new Map(),key=(a,b)=>a*999+b,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),st=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 for(let b=-M;b<=M;b++)for(let a=-M;a<=M;a++){const x=a*S,z=b*S,d=Math.hypot(x,z),cheb=Math.max(Math.abs(x),Math.abs(z));if(cheb<196||d>530)continue;
  const n=noise(x/95+40,z/95+40,301)*.62+noise(x/38+9,z/38+9,302)*.28+noise(x/16,z/16,303)*.1,ring=st(270,440,d),h=(n-.5)*(46+ring*150)+ring*8-st(480,530,d)*70-(1-st(196,240,cheb))*14;if(h>1.5)top.set(key(a,b),12+Math.max(2,Math.round(h/4)*4))}
 const add=(x0,y0,z0,x1,y1,z1,c,sk=0)=>{for(let f=0;f<6;f++){if(f===3||sk>>f&1)continue;const[n,q]=FACE[f];for(const i of[0,1,2,0,2,3])v.push(q[i*3]?x1:x0,q[i*3+1]?y1:y0,q[i*3+2]?z1:z0,...c,...n)}};
 const G=['#64b04a','#6dbb4c','#5aa446'].map(rgb),Y=['#e6cd8c','#efd896'].map(rgb),K=['#7f8794','#8b93a0'].map(rgb),N2=['#eef5fc','#f8fbff'].map(rgb),T1=rgb('#2f7a45'),T2=rgb('#418f4b');
 for(const[k,h]of top){const a=Math.round(k/999),b=k-a*999,x=a*S+C,z=b*S+C,r=hs(a,b,310),ang=(-a-b)/Math.hypot(a,b),cold=30-ang*14,c=h<17&&ang>-.9?pick(Y,r):h>cold+22||ang>1.15?pick(N2,r):h>cold+6?pick(K,r):a-b>Math.hypot(a,b)*1.1?pick(Y,r):pick(G,r);
  let sk=0,lo=h;[[1,0],[-1,0],null,null,[0,1],[0,-1]].forEach((e,f)=>{if(!e)return;const n=top.get(key(a+e[0],b+e[1]))??10;if(n>=h)sk|=1<<f;lo=Math.min(lo,n)});add(x-S/2,lo,z-S/2,x+S/2,h,z+S/2,c,sk);
  if(G.includes(c)&&h>14)for(let t=0;t<3;t++)if(hs(a,b,320+t)>.45){const X=x+(hs(a,b,330+t)-.5)*5,Z=z+(hs(a,b,340+t)-.5)*5,q=1.6+hs(a,b,350+t)*1.3;add(X-q,h,Z-q,X+q,h+3.4+q,Z+q,t%2?T1:T2)}}
 const b=gl.createBuffer();gl.bindVertexArray(farV);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}gl.bindVertexArray(null);farN=v.length/9}
const fogSet=u=>{gl.uniform3fv(u.uEye,eye);const a=walk?95:cam.dist*1.25+70;gl.uniform2f(u.uFog,a,a+430)};
const sceneSet=(P,far)=>{gl.useProgram(P.p);const u=P.u;gl.uniformMatrix4fv(u.uM,false,VP);gl.uniform3fv(u.uSun,env.sun);gl.uniform3fv(u.uSC,env.sc);gl.uniform3fv(u.uAC,env.ac);gl.uniform3fv(u.uHaze,env.bot);fogSet(u)};
function drawFar(){sceneSet(pf);gl.bindVertexArray(farV);gl.drawArrays(gl.TRIANGLES,0,farN)}
function drawSea(){if(seaDirty)shore();sceneSet(ps2);const u=ps2.u;gl.uniform1i(u.uL,2);gl.uniform1i(u.uS,1);gl.uniformMatrix4fv(u.uSM,false,SM);gl.uniform1f(u.uTime,clock);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.CULL_FACE)}

/* ---------- おりて歩く ---------- */
let walk=null;const FAR=FOV,NEAR=Math.tan(33*Math.PI/180),keys=new Set();
const hero=Object.assign(born('samurai',0,0,0),{tm:1e9});
const firm=(x,y,z)=>{x=Math.floor(x);y=Math.floor(y);z=Math.floor(z);const v=get(x,y,z);if(fes&&inside(x,y,z)&&fes.solid.has(ix(x,y,z)))return true;if(spinHid.size&&v&&spinHid.has(ix(x,y,z)))return false;return!!(solid[v]||hard(v))};
/* からだ（幅0.54・高さ1.45）がブロックに当たるか */
const bump=(x,y,z)=>{for(const a of[-.27,.27])for(const b of[-.27,.27])for(const h of[.002,.75,1.45])if(firm(x+a,y+h,z+b))return true;return false};
const heroSay=(t,s=1.6)=>say(hero,t,s);
const setMode=on=>{document.body.classList.toggle('walk',on);$('land').textContent=on?'空から建てる':'歩くにもどる'};
/* at=[x,y,z,向き] があれば、前にいた場所からつづける */
function land(at,calmly){const cx=Math.floor(at?at[0]:cam.t[0]),cz=Math.floor(at?at[2]:cam.t[2]);let best=null,bd=1e9;const same=at&&inside(cx,Math.floor(at[1]),cz)&&!bump(at[0],at[1],at[2])&&(firm(at[0],at[1]-.1,at[2])||firm(at[0],at[1]-1.1,at[2]));
 if(same)best=[cx,Math.floor(at[1]),cz];else for(let z=cz-26;z<=cz+26;z++)for(let x=cx-26;x<=cx+26;x++){if(!inside(x,0,z))continue;const y=colTop[x+z*W]+1,d=Math.hypot(x-cx,z-cz)+Math.abs(y-GROUND-1)*2;if(y<2||d>=bd||!sup(get(x,y-1,z))||get(x,y-1,z)===7||!airy(get(x,y,z)))continue;bd=d;best=[x,y,z]}
 if(!best)best=spot(hero);if(cut<H)setCut(H);stroke=fly=fling=null;
 walk={p:same?[at[0],at[1],at[2]]:[best[0]+.5,calmly?best[1]:Math.min(H+4,best[1]+7),best[2]+.5],v:[0,0,0],safe:best,ground:false,wet:false,sl:0,dir:[0,1],lift:0,zoom:8.5,stick:[0,0],step:0,jump:0,up:0,view:0,moved:0};if(at&&Number.isFinite(at[3]))cam.yaw=at[3];hero.yaw=hero.to=cam.yaw+Math.PI;hero.p=[...walk.p];if(calmly){FOV=NEAR;cam.dist=8.5;cam.t=[walk.p[0],walk.p[1]+1.2,walk.p[2]]}
 cam.pitch=.42;setMode(true);if(!calmly){wakeAudio();heroSay('いざ、まいる！')}brief('左で歩く・画面をなぞって見まわす',4500);if(load('flicktip')!=='1')setTimeout(()=>{if(walk&&!titleOn){store('flicktip','1');brief('スティックを すばやく倒すと、おすべり！',4200)}},4800);shadowDirty=true;$('talk').hidden=$('do').hidden=true;hero.st='idle';nearby=undefined;wake()}
function rise(){if(!walk)return;fishBye();funOut();planEnd();tapSet('');if(walk.ride)getOff();const p=walk.p;walk=null;hush(hero);keys.clear();setMode(false);pickBlock(false);$('talk').hidden=$('do').hidden=true;FOV=FAR;cam.t=[p[0],16,p[2]];cam.dist=homeDist()*.75;cam.pitch=.6;shadowDirty=true;$('hint').classList.add('off');sync();wake()}
const leap=()=>{if(walk)walk.jump=.14};
let slipSay=-1e4;
function slip(to){const k=walk;if(!k||k.sl||k.wet||k.ride||k.use||k.fish||k.cook>0)return;const f=to||[Math.sin(hero.yaw),Math.cos(hero.yaw)];k.sl=k.run?14:11.5;k.dir=f;hero.yaw=Math.atan2(f[0],f[1]);if(performance.now()-slipSay>6000){slipSay=performance.now();heroSay('お滑りいたす！',1.3)}if(!mute&&ac&&nb){hiss(1200,.7,.3,.29,'lowpass');tone(300,.09,.3,'triangle',760)}}
let nearby;
/* スティックをすばやく倒した向きへ、すべる */
function flick(x,y){if(!walk||plan||titleOn)return;const m=Math.hypot(x,y)||1,a=-Math.sin(cam.yaw),b=-Math.cos(cam.yaw);x/=m;y/=m;slip([a*y-b*x,b*y+a*x])}
/* アクションボタン。すべるの場所に、いまできることを大きく出す。話せる人もいっしょなら、話すほうは画面の下に出す */
const lab=t=>{let sm='',q=t.match(/^(.*)（(.*)）$/);if(q){t=q[1];sm=q[2]}let L=[t];if(t.length>5){let i=t.indexOf(' ');if(i>0)L=[t.slice(0,i),t.slice(i+1)];else{i=Math.max(...['を','に','で','て'].map(c=>t.lastIndexOf(c,t.length-3)));if(i>0)L=[t.slice(0,i+1),t.slice(i+1)]}}return[L,sm]};
function dressAct(k){const T=$('talk'),D=$('do'),slot=D.hidden&&!(performance.now()-(k.reaped||-1e4)<700),key=[D.hidden?'':k.ctx,T.hidden?'':k.tl,slot].join('|');if(key===k.actK)return;k.actK=key;
 const put=(b,L,sm,top)=>{b.replaceChildren();b.style.setProperty('--n',Math.max(4,...L.map(v=>v.length)));const S=()=>{const e=document.createElement('small');e.textContent=sm;b.append(e)};if(sm&&top)S();L.forEach((v,i)=>{if(i)b.append(document.createElement('br'));b.append(v)});if(sm&&!top)S()};
 if(!D.hidden){const[L,sm]=lab(k.ctx);put(D,L,sm,false);D.setAttribute('aria-label',k.ctx)}
 if(!T.hidden){const h=slot?$('act'):$('ctx');if(T.parentNode!==h)h.append(T);T.setAttribute('aria-label',k.tl);if(slot)put(T,[askOf(nearby)?'おねがい':'はなす'],FOLK[nearby.k].n,true);else T.textContent=k.tl}
 $('act0').hidden=!D.hidden||slot&&!T.hidden}
/* 目の前のどのマスを置く・こわすか。置く＝足もと→上へ積む（穴なら橋になる）。こわす＝胸の高さ→足もと→上→地面 */
const full=v=>!!v&&!isW(v)&&v!==FLOWER;
function reachCell(){const k=walk,p=k.p,y=Math.floor(p[1]+(k.wet?.35:.02)),f=[Math.sin(hero.yaw),Math.cos(hero.yaw)];let X,Z;for(const t of[.8,1.05,1.35]){X=Math.floor(p[0]+f[0]*t);Z=Math.floor(p[2]+f[1]*t);if(p[0]+.27<=X||p[0]-.27>=X+1||p[2]+.27<=Z||p[2]-.27>=Z+1)break}
 let put=null,del=null;const ok=c=>inside(...c)&&!(p[0]+.27>c[0]&&p[0]-.27<c[0]+1&&p[2]+.27>c[2]&&p[2]-.27<c[2]+1&&p[1]+1.45>c[1]&&p[1]+.01<c[1]+1);
 /* 跳んでいるあいだは足もとに置いて、のぼれる */
 const ux=Math.floor(p[0]),uz=Math.floor(p[2]);if(!k.ground&&!k.wet){let q=Math.floor(p[1]+.01)-1;while(q>0&&!full(get(ux,q,uz))&&!full(get(ux,q-1,uz))&&q>p[1]-4)q--;const c=[ux,q,uz];if(full(get(ux,q-1,uz))&&!full(get(...c))&&ok(c)&&!bump(p[0],Math.max(p[1],q+1),p[2]))put=c}
 /* はしごは、壁にくっついていれば自分のいるマスにも上へのばせる */
 if(cur===LADDER&&!turn(get(X,y,Z))){const free=(a,c)=>{for(let q=y;q<y+5;q++){const v=get(a,q,c);if(v===LADDER)continue;return full(v)||!ladWall(a,q,c)?null:[a,q,c]}return null};put=free(X,Z)||free(ux,uz)}
 if(!put){if(!full(get(X,y,Z))&&!full(get(X,y-1,Z))&&k.ground)put=[X,y-1,Z];else for(let q=y;q<y+4;q++){const v=get(X,q,Z);if(turn(v)||!full(v)){put=[X,q,Z];break}}if(put&&!ok(put)&&!soft(cur))put=null}
 for(const q of[y+1,y,y+2,y+3,y-1]){const v=get(X,q,Z);if(v&&!isW(v)&&inside(X,q,Z)){del=[X,q,Z];break}}
 return{put,del}}
/* 床は、立ち止まって、ひと呼吸おいてから押したときだけこわせる。歩きながら・連打・長押しでは壁だけをほる */
const isFloor=c=>c[1]<Math.floor(walk.p[1]+(walk.wet?.35:.02)),floorOk=()=>{const k=walk;return(k.ground||k.wet)&&Math.hypot(...(k.in||[0,0]))<.15&&Math.hypot(k.v[0],k.v[2])<.8&&performance.now()-(k.dug||-1e4)>650};
/* 長押しでザクザクほれるもの。自分で建てた物は、うっかりこわさないようゆっくり */
const brisk=v=>natural(v)||v===9||v===7||v===SAKURA||v===FLOWER||v===RICE3;
function handle(kind,rep){if(plan){if(kind==='put'&&!rep)planBuild();return}if(walk?.fish){if(!rep)fishPull();return}if(walk&&!rep)tapSet(kind);if(walk)walk.rep=rep;if(!walk||walk.ride||walk.use||walk.cook>0)return;if(kind==='put'&&(cur===CARTI||cur===BOATI)){putRide(cur===CARTI?'cart':'boat');return}if(kind==='del'){const v=rides.find(v=>Math.abs(v.p[1]-walk.p[1])<1.6&&Math.hypot(v.p[0]-walk.p[0]-Math.sin(hero.yaw)*1.1,v.p[2]-walk.p[2]-Math.cos(hero.yaw)*1.1)<.95);if(v){rides=rides.filter(q=>q!==v);crumble(Math.floor(v.p[0]),Math.floor(v.p[1]),Math.floor(v.p[2]),10,12);hit(10,0,true);saveRides();return}}
 const c=reachCell()[kind];if(rep&&kind==='del'&&c&&(get(...c)===RICE1||get(...c)===RICE2))return;if(!c){if(kind==='put')heroSay('ここには置けぬでござる',1);return}
 if(kind==='del'){if(isFloor(c)){if(rep||!floorOk()){walk.dug=performance.now();walk.busy=Math.max(walk.busy||0,.9);if(!rep&&!told.has('floor')){told.add('floor');brief('床は、立ち止まって少し待ってから「こわす」でほれるよ',3400)}return}}else walk.dug=performance.now()}work(kind,c)}
/* 1マスに対して、こわす・おくをする。one＝ねらった1つだけ */
function work(kind,c,one){if(kind==='del'&&mine(c,one))return;const v0=get(...c);if(kind==='del'&&v0===9){const t=treeAt(c);if(t){fell(t);return}}const n0=undoS.length+(undoS.at(-1)?.length||0);
 const t=tool;tool=kind;stroke={a:[...c],b:[...c]};hero.st='work';walk.act=.22;commit();tool=t;sync();if(kind==='del'&&v0===9&&get(...c)!==9)matGain(1,0);if(kind==='put'&&cur===SEED&&n0===undoS.length+(undoS.at(-1)?.length||0)&&get(...c)!==RICE1)heroSay('土か草の上に うえるでござる',1.5)}
/* 「こわす」が黄色のあいだは、画面のブロックをタップしてもこわせる（とおくの空に残ったものも） */
let tapT=0,tapMode='';const REACH=34;
function tapSet(v){clearTimeout(tapT);if(v)tapT=setTimeout(()=>tapSet(''),30000);if(v===tapMode)return;tapMode=v;$('wdel').setAttribute('aria-pressed',v==='del');$('wput').setAttribute('aria-pressed',v==='put');if(v&&!told.has('tap'+v)){told.add('tap'+v);brief(v==='del'?'黄色のあいだは、ブロックをタップしてもこわせるよ':'黄色のあいだは、タップした面にもおけるよ',3200)}}
/* 「おく」が黄色のあいだは、タップした面にブロックがつく */
function tapPut(px,py){const k=walk;if(!k||k.ride||k.use||k.fish||k.cook>0)return false;const h=cast(ray(px,py));if(!h)return false;const v=get(...h.c),c=turn(v)||v===FLOWER&&cur!==FLOWER?h.c:h.c.map((q,i)=>q+h.n[i]),p=k.p;if(!inside(...c))return false;tapSet('put');if(Math.hypot(...c.map((q,i)=>q+.5-p[i]-(i===1?.8:0)))>REACH){heroSay('とおくて、とどかぬでござる',1.4);return true}
 if(full(get(...c))&&!turn(get(...c)))return true;if(!soft(cur)&&!BL[cur].cross&&!isW(cur)&&cur!==CARTI&&cur!==BOATI&&cur!==SEED&&p[0]+.27>c[0]&&p[0]-.27<c[0]+1&&p[2]+.27>c[2]&&p[2]-.27<c[2]+1&&p[1]+1.45>c[1]&&p[1]+.01<c[1]+1||cur===LADDER&&!ladWall(...c)){heroSay('ここには置けぬでござる',1.2);return true}
 hero.yaw=Math.atan2(c[0]+.5-p[0],c[2]+.5-p[2]);k.rep=false;work('put',c);return true}
function tapDig(px,py){const k=walk;if(!k||k.ride||k.use||k.fish||k.cook>0)return false;let h=null;for(const[a,b]of[[0,0],[0,-9],[0,9],[-9,0],[9,0],[-16,-16],[16,-16],[-16,16],[16,16],[0,-20],[0,20],[-20,0],[20,0]]){const q=cast(ray(px+a,py+b));if(q&&(!h||a*a+b*b<200&&h.far)){const far=Math.hypot(...q.c.map((v,i)=>v+.5-k.p[i]-(i===1?.8:0)))>REACH;if(!h||h.far&&!far)h={c:q.c,far};if(!far)break}}
 if(!h||!inside(...h.c)||!get(...h.c)||isW(get(...h.c)))return false;tapSet('del');if(h.far){heroSay('とおくて、とどかぬでござる',1.4);return true}const c=h.c;hero.yaw=Math.atan2(c[0]+.5-k.p[0],c[2]+.5-k.p[2]);k.rep=false;k.dug=performance.now();
 if(!calm){const o=[k.p[0],k.p[1]+1.1,k.p[2]],e=c.map(v=>v+.5),n=Math.min(9,Math.hypot(e[0]-o[0],e[1]-o[1],e[2]-o[2])|0);for(let i=1;i<=n;i++)bits.push({p:o.map((v,a)=>v+(e[a]-v)*i/(n+1)),v:[0,0,0],c:[1,.9,.45],l:.1+i*.025,s:.05,g:0,mist:1,lit:1})}work('del',c,true);return true}
/* いま置ける場所（白）とこわせる場所（赤）のわく */
function drawAim(){const t=reachCell(),wire=(a,c,al,g)=>{const b=a.map(v=>v+1+g),o=a.map(v=>v-g),h=.022;for(let i=0;i<3;i++)for(const p of[0,1])for(const q of[0,1]){const j=(i+1)%3,k=(i+2)%3,m=[],n=[];m[i]=o[i];n[i]=b[i];const J=p?b[j]:o[j],K=q?b[k]:o[k];m[j]=J-h;n[j]=J+h;m[k]=K-h;n[k]=K+h;cube(m,n,c,al)}};
 if(t.del&&(!isFloor(t.del)||floorOk()))wire(t.del,[1,.3,.28],.75,.015);if(t.put){wire(t.put,[1,1,1],.95,-.01);cube(t.put.map(v=>v+.03),t.put.map(v=>v+.97),ghostCol,.3)}flush()}
function talk(){if(nearby){const q=askOf(nearby);greet(nearby);if(q)openAsk(q);hero.yaw=Math.atan2(nearby.p[0]-hero.p[0],nearby.p[2]-hero.p[2])}}
const spray=(p,c,n,up=2)=>{if(!calm)for(let i=0;i<n;i++)bits.push({p:[p[0]+(Math.random()-.5)*.6,p[1]+.1,p[2]+(Math.random()-.5)*.6],v:[(Math.random()-.5)*3,up*(.5+Math.random()),(Math.random()-.5)*3],c,l:.4,s:.06+Math.random()*.04,mist:1})};
function walkStep(dt){const k=walk;let p=k.p;
 let sx=k.stick[0],sy=k.stick[1];if(keys.size){sx=(keys.has('d')?1:0)-(keys.has('a')?1:0);sy=(keys.has('w')?1:0)-(keys.has('s')?1:0)}const m=Math.min(1,Math.hypot(sx,sy));k.in=[sx,sy];
 if(!k.sl&&k.ride?.t!=='cart')cam.yaw-=sx*dt*1.15;
 const f=[-Math.sin(cam.yaw),-Math.cos(cam.yaw)],r=[-f[1],f[0]],go=m>.12?nrm([f[0]*sy+r[0]*sx,0,f[1]*sy+r[1]*sx]):null;
 foodTick(k,dt);if(k.fish){fishStep(k,dt,m);if(k.fish){darkTick(dt);camStep(dt);return}}if(k.use){heroUse(k,dt,m);if(k.use){darkTick(dt);camStep(dt);return}}if(k.ride){rideStep(k,dt,go,m);if(k.ride){darkTick(dt);camStep(dt);return}}
 if(bump(...p))p[1]=Math.floor(p[1])+1;
 const cx=Math.floor(p[0]),cz=Math.floor(p[2]),wy=Math.floor(p[1]+.35),wv=get(cx,wy,cz),sea=seaAt(cx,cz)&&p[1]<11.6,wet=sea||isW(wv),under=get(cx,Math.floor(p[1]-.05),cz);
 if(wet&&!k.wet){spray([p[0],wy+.8,p[2]],[.86,.96,1],14,3.5);if(k.v[1]<-3||k.sl)hit(SRC,0);k.sl=0}k.wet=wet;
 const ly=[Math.floor(p[1]+.05),Math.floor(p[1]+.8)].find(y=>get(cx,y,cz)===LADDER),lad=ly!==undefined&&!wet;k.tilt=m>.93&&!wet&&!k.sl&&!k.cook?(k.tilt||0)+dt:0;k.run=k.tilt>.4&&!lad;if(k.cook>0)k.v[0]=k.v[2]=0;let sp=(wet?2.9:k.cook>0?0:4.6*(k.run?1.72:1))*(k.power>0?1.28:1)*(bag.shoe?1.2:1);if(k.run&&k.ground&&Math.random()<dt*16&&bits.length<140)spray(p,under===5?[1,1,1]:[.86,.8,.68],1,1.2);
 if(k.sl){const fr=k.ground?(under===5?.35:under===14||under===SAND?.75:1.25):.25;k.sl*=Math.exp(-fr*dt);if(go){const a=nrm([k.dir[0]+go[0]*dt*2.4,0,k.dir[1]+go[2]*dt*2.4]);k.dir=[a[0],a[2]]}k.v[0]=k.dir[0]*k.sl;k.v[2]=k.dir[1]*k.sl;hero.yaw=Math.atan2(k.dir[0],k.dir[1]);if(k.ground&&Math.random()<.7&&bits.length<150)spray(p,under===5?[1,1,1]:[.95,.93,.84],1);if(k.sl<4.2)k.sl=0}
 else{const e=1-Math.exp(-dt*(k.ground?14:wet?6:5));k.v[0]+=((go?go[0]*sp*m:0)-k.v[0])*e;k.v[2]+=((go?go[2]*sp*m:0)-k.v[2])*e;if(go)hero.yaw=Math.atan2(go[0],go[2])}
 let ex=0,ez=0;if(wet&&inside(cx,wy,cz)){const d=flowDir[ix(cx,wy,cz)];if(d&&d<5){ex=D4[d-1][0]*1.5;ez=D4[d-1][1]*1.5}}
 if(wet){let s=wy;while(isW(get(cx,s+1,cz)))s++;const to=sea?(SEA-.76-p[1])*5:wv===FALL?-5.5:(s+.12-p[1])*5;k.v[1]+=(to-k.v[1])*Math.min(1,dt*8)}else if(lad&&k.v[1]<4.5){const d=ladWall(cx,ly,cz),t=!go?0:d?go[0]*d[0]+go[2]*d[1]:1;k.v[1]=t>.25?4*m:t<-.25&&!k.ground?-3.6:0;if(t<-.25&&!k.ground)k.v[0]=k.v[2]=0;if(k.v[1])k.climb=.12}else k.v[1]=Math.max(-17,k.v[1]-27*dt);
 if(k.jump>0){k.jump-=dt;if(k.ground||wet||lad){k.v[1]=wet?9.5:lad&&!k.ground?8.5:k.power>0?k.pj?17:13.8:bag.shoe?12.4:11;k.ground=false;k.jump=0;if(!mute&&ac&&nb)tone(330,.09,.13,'triangle',620)}}
 if(get(cx,Math.floor(p[1]+.05),cz)===FIRE&&k.v[1]<=0){k.v[1]=10;k.sl=0;heroSay('あちちち！');spray(p,[1,.6,.2],10,4)}
 /* 横に動く。1だんの段差はひょいと上がる */
 const dx=(k.v[0]+ex)*dt,dz=(k.v[2]+ez)*dt,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.2));
 for(let i=0;i<n;i++)for(const a of[0,2]){const d=(a?dz:dx)/n;if(!d)continue;const q=[...p];q[a]+=d;if(!bump(...q)){p[a]=q[a];continue}let y=Math.floor(p[1]+.01)+1;if(wet&&bump(q[0],y,q[2]))y++;
  if((k.ground||wet)&&!bump(q[0],y,q[2])&&!bump(p[0],y,p[2])){k.lift+=y-p[1];p[1]=y;p[a]=q[a];if(k.sl)k.sl*=.86;if(k.v[1]<0)k.v[1]=0}
  else if(k.sl){if(Math.abs(k.dir[a?1:0])>.6){if(k.sl>6){heroSay('いてっ！',1);spray(p,[1,.95,.7],8,3);if(!mute&&ac&&nb)tone(170,.2,.12,'triangle',90)}k.sl=0}}else k.v[a]=0}
 const was=k.ground;k.ground=false;const ny=p[1]+k.v[1]*dt;if(bump(p[0],ny,p[2])){if(k.v[1]<=0){p[1]=Math.floor(ny+.002)+1;if(bump(...p))p[1]=Math.floor(ny)+2;k.ground=true;if(!was&&k.v[1]<-6&&get(cx,Math.floor(p[1]-.05),cz)===CLOUD){k.v[1]=0;k.boing=1}if(!was&&k.v[1]<-9)spray(p,texel(BL[get(cx,Math.floor(p[1]-.05),cz)||1].t),8)}k.v[1]=0;if(k.boing){k.boing=0;k.v[1]=17;k.ground=false;heroSay('ふわ〜ん！',1);spray(p,[1,1,1],10,3);if(!mute&&ac&&nb)tone(260,.12,.3,'sine',780)}}else p[1]=ny;
 if(k.ground&&!wet)k.safe=[...p];
 if(sea)for(const a of[0,2]){const q=Math.min(W+34,Math.max(-34,p[a]));if(q!==p[a]){p[a]=q;if(!hero.el)heroSay('この先は波が高いでござる！',2)}}
 if(p[1]<-14){smoke(hero.p);k.p=[...k.safe];k.p[0]=Math.floor(k.p[0])+.5;k.p[2]=Math.floor(k.p[2])+.5;k.p[1]+=5;k.v=[0,0,0];k.sl=0;heroSay('び、びっくりしたでござる…',2.4)}
 if(k.act>0&&(k.act-=dt)<=0)hero.st='idle';k.lift*=Math.exp(-dt*13);const mov=Math.hypot(k.v[0],k.v[2])>.7;if(mov&&k.moved<2&&(k.moved+=dt)>=2)$('hint').classList.add('off');
 if(mov&&k.ground&&!k.sl&&(k.step+=dt*Math.max(.5,m))>.3){k.step=0;if(!mute&&ac&&nb)hiss(under===5?2600:under===4||under===14?1900:800,1,.05,.045,'bandpass')}
 hero.ph+=dt*(mov?Math.max(.5,m):1);hero.p=[k.p[0],k.p[1]-k.lift,k.p[2]];hero.slide=!!k.sl;if(k.climb>0){k.climb-=dt;hero.mv={};hero.ph+=dt*.6}else hero.mv=mov?{}:null;hero.x=Math.floor(k.p[0]);hero.z=Math.floor(k.p[2]);let gy=Math.min(H-1,Math.max(0,Math.floor(k.p[1]+.01)));while(gy>0&&!firm(k.p[0],gy-1,k.p[2]))gy--;hero.y=gy;if(hero.el&&(hero.elT-=dt)<0)hush(hero);
 let b=null,bd=2.6;for(const o of folk){const d=Math.hypot(o.p[0]-k.p[0],o.p[1]-k.p[1],o.p[2]-k.p[2]);if(d<bd){bd=d;b=o}}const tl=b?FOLK[b.k].n+(askOf(b)?'のおねがいをきく':'とはなす'):'';if(b!==nearby||tl!==k.tl){nearby=b;k.tl=tl;$('talk').hidden=!b;if(b)$('talk').textContent=tl}
 ctxTick(k);darkTick(dt);camStep(dt)}
/* 後ろからついていくカメラ。壁があれば手前に寄る */
function camStep(dt){const k=walk;
 k.view=Math.min(1.25,Math.max(-.25,cam.pitch-k.up));const e=1-Math.exp(-dt*11),T=[hero.p[0],hero.p[1]+(k.use?.85:1.2),hero.p[2]];cam.t=cam.t.map((v,i)=>v+(T[i]-v)*(Math.abs(T[i]-v)>12?.12:e));FOV+=(NEAR*(k.run||k.ride&&k.ride.sp>6?1.12:1)-FOV)*(1-Math.exp(-dt*4));
 const reach=q=>{if(k.use&&FUN[k.use.a.i].wheel)return k.zoom;const c=Math.cos(q),b=[Math.sin(cam.yaw)*c,Math.sin(q),Math.cos(cam.yaw)*c];for(let s=.4;s<=k.zoom+.3;s+=.15){const x=cam.t[0]+b[0]*s,y=cam.t[1]+b[1]*s,z=cam.t[2]+b[2]*s;if(firm(x,y,z)||y<SEA+.3&&seaAt(x,z)||s>1.2&&(firm(x,y-.7,z)||firm(x+R[0]*.45,y-.3,z+R[2]*.45)||firm(x-R[0]*.45,y-.3,z-R[2]*.45)))return Math.max(.9,s-.35)}return k.zoom};
 const good=Math.min(k.zoom,5);let lim=reach(k.view),add=0;if(lim<good)for(let a=.18;k.view+a<1.3;a+=.18){const l=reach(k.view+a);if(l>lim+.4){lim=l;add=a}if(l>=good)break}
 k.up+=(add-k.up)*(1-Math.exp(-dt*6));cam.pitch=k.view+k.up;lim=reach(cam.pitch);
 {const q=[...cam.t,cam.yaw,cam.pitch,cam.dist],m=k.last?Math.max(...q.map((v,i)=>Math.abs(v-k.last[i]))):1;k.last=q;k.busy=m>.0015||!k.ground?.4:Math.max(0,(k.busy||0)-dt)}
 if(cam.dist>k.zoom*1.5)cam.dist+=(k.zoom-cam.dist)*(1-Math.exp(-dt*4));else if(lim<cam.dist)cam.dist=lim;else cam.dist+=(lim-cam.dist)*(1-Math.exp(-dt*5))}
$('land').addEventListener('click',()=>{$('menu').close();walk?rise():land()});
/* 置く・こわす場所のわく。ふだんは出さない */
let guide=load('guide')==='1';
const heroAt=()=>walk?[...walk.p.map(v=>+v.toFixed(3)),+cam.yaw.toFixed(3)]:null,saveHero=()=>{saveRides();if(walk&&!walk.ride&&(walk.ground||walk.wet)&&!seaAt(walk.p[0],walk.p[2]))store('hero',JSON.stringify(heroAt()))};saveSpot=saveHero;
const homeGate=()=>{cam.t=[HOME[0][0],16,HOME[0][1]+9];cam.yaw=0};
{const z=$('stick'),n=$('nub');let id=null,o=[0,0],trail=[],arm=false,lowT=null,highT=null;
 /* はじき＝まんなかで休んでいた指が、0.07秒のうちに ふちまで動いた時だけ。ふつうに倒す・走りながら向きを変える時は出さない */
 const snap=(e,x,y,m)=>{const t=e.timeStamp;while(trail.length>1&&trail[1][0]<=t-70)trail.shift();const q=trail[0],dx=e.clientX-q[1],dy=e.clientY-q[2];trail.push([t,e.clientX,e.clientY]);if(lowT!==null&&t-lowT>50)arm=true;lowT=m<.4?lowT??t:null;highT=m>.85?highT??t:null;if(!arm||highT===null)return;if(Math.hypot(dx,dy)>=36&&dx*x+dy*y>0){arm=false;flick(x,-y)}else if(t-highT>90)arm=false};
 const set=(e,mv)=>{let x=(e.clientX-o[0])/46,y=(e.clientY-o[1])/46;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}if(walk)walk.stick=[x,-y];n.style.transform=`translate(${x*40}px,${y*40}px)`;if(mv)snap(e,x,y,Math.min(1,m));else{trail=[[e.timeStamp,e.clientX,e.clientY]];arm=true;lowT=highT=null}},end=e=>{if(id===null||e&&e.pointerId!==id)return;id=null;if(walk)walk.stick=[0,0];n.style.transform='';$('base').style.translate=''};
 z.addEventListener('pointerdown',e=>{e.preventDefault();wakeAudio();id=e.pointerId;try{z.setPointerCapture(id)}catch{}const b=z.getBoundingClientRect(),r=58;o=[Math.min(b.right-r,Math.max(b.left+r,e.clientX)),Math.min(b.bottom-r,Math.max(b.top+r,e.clientY))];$('base').style.translate=`${o[0]-b.left-b.width/2}px ${o[1]-b.top-b.height/2}px`;set(e)});
 z.addEventListener('pointermove',e=>e.pointerId===id&&set(e,1));for(const v of['pointerup','pointercancel'])addEventListener(v,end,true);z.addEventListener('lostpointercapture',end);
 /* 指をはなした合図がとどかないことがあるので、画面にのこっている指を数えて確かめる */
 z.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});for(const v of['touchstart','touchend','touchcancel'])document.addEventListener(v,e=>{const on=q=>[...e.touches].some(t=>q.contains(t.target));if(!on(z))end();if(v!=='touchstart'&&!on(cv)&&pts.size)setTimeout(()=>pts.clear())},{passive:true});
 for(const v of['blur','pagehide'])addEventListener(v,()=>{end();pts.clear()});document.addEventListener('visibilitychange',()=>{end();pts.clear()})}
for(const[i,f]of[['leap',leap],['talk',talk],['do',()=>doIt()]]){$(i).addEventListener('pointerdown',e=>{e.preventDefault();wakeAudio();f()});$(i).addEventListener('click',e=>{if(e.detail===0)f()})}
/* おしっぱなしで続けて置く・こわす */
{let id=0;const stop=()=>{clearTimeout(id);id=0};for(const[i,q]of[['wput','put'],['wdel','del']]){const b=$(i);b.addEventListener('pointerdown',e=>{e.preventDefault();wakeAudio();try{b.setPointerCapture(e.pointerId)}catch{}stop();handle(q);const gap=(a,b)=>{if(q==='put'||!walk)return b;const c=reachCell().del;return !c||brisk(get(...c))?a:b},again=()=>{if(!walk)return stop();handle(q,true);id=setTimeout(again,gap(105,240))};id=setTimeout(again,gap(230,430))});for(const v of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(v,stop);b.addEventListener('click',e=>{if(e.detail===0)handle(q)})}addEventListener('blur',stop);for(const v of['touchend','touchcancel'])document.addEventListener(v,e=>e.touches.length||stop(),{passive:true})}
const pickBlock=o=>{document.body.classList.toggle('pick',o);$('more')?.setAttribute('aria-expanded',!!o)};
/* 手もち6つ。「ぜんぶ」からえらぶと、いまの枠に入る */
let slots=[11,4,13,15,16,24],hold=0,briefT=0;slots=['板','石','白壁','瓦','障子','ランプ'].map(id);
try{const v=JSON.parse(load('slots'));if(Array.isArray(v)&&v.length===6&&v.every(k=>BL[k]&&!BL[k].hid))slots=v}catch{}
hold=Math.min(5,Math.max(0,+load('hold')||0));
const brief=(t,ms=1600)=>{tell(t);clearTimeout(briefT);briefT=setTimeout(()=>$('hint').classList.add('off'),ms)};
function dressSlots(){const box=$('slots');box.replaceChildren();slots.forEach((k,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),o=$('pal').querySelector(`[data-k="${k}"] canvas`);c.width=c.height=32;if(o)c.getContext('2d').drawImage(o,0,0);b.append(c);if(BKEYS.includes(k))b.dataset.n=avail(k);b.setAttribute('aria-label',BL[k].n);b.setAttribute('aria-pressed',k===cur);b.onclick=()=>{hold=i;cur=k;store('hold',String(i));wakeAudio();hit(cur,GROUND);pickBlock(false);brief(BL[k].n);sync()};box.append(b)});
 const m=document.createElement('button');m.id='more';m.textContent='ぜんぶ';m.setAttribute('aria-expanded',document.body.classList.contains('pick'));m.onclick=()=>pickBlock(!document.body.classList.contains('pick'));box.append(m)}
const takeBlock=k=>{const i=slots.indexOf(k);if(i>=0)hold=i;else{slots[hold]=k;store('slots',JSON.stringify(slots))}store('hold',String(hold));cur=k};
$('pad').addEventListener('contextmenu',e=>e.preventDefault());
const KM={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',w:'w',a:'a',s:'s',d:'d'};
addEventListener('keydown',e=>{if(titleOn){if(e.key==='Enter'&&document.activeElement?.id!=='tsound'){e.preventDefault();startGame()}return}if(!walk||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;const m=KM[e.key]||KM[e.key.toLowerCase()];if(m){keys.add(m);e.preventDefault()}else if(/^[1-6]$/.test(e.key))$('slots').children[e.key-1].click();else if(e.key==='f')handle('put');else if(e.key==='q')handle('del');else if(e.repeat)return;else if(e.key===' '){if(document.activeElement?.id!=='leap')leap();e.preventDefault()}else if(e.key==='Shift')slip();else if(e.key==='e')$('do').hidden?talk():doIt();else if(e.key==='r')eat();else if(e.key==='i')openBag();else if(e.key==='Escape')rise()});
addEventListener('keyup',e=>keys.delete(KM[e.key]||KM[e.key.toLowerCase()]));addEventListener('blur',()=>keys.clear());

/* ---------- 時間の流れ ---------- */
const LEN=[90,240,90,180],MELT=35;let flow=load('flow')!=='0',dayS=0,meltT=0;
const lerpEnv=(A,B,t)=>{const o={};for(const k of['sun','sc','ac','top','bot','cl','night'])o[k]=A[k].map((v,i)=>v+(B[k][i]-v)*t);o.sun=nrm(o.sun);env=o;shadowDirty=true};
function dayTick(dt){if(!flow||envT<1)return;dayS+=dt*(fes&&!fes.hold?.6:1);if(fes?.hold)return;const a=LEN[time]-MELT;if(dayS<a)return;if(dayS>=LEN[time]){time=(time+1)%4;dayS=0;lerpEnv(TM[time],TM[time],0);store('time',String(time));$('time').textContent=TM[time].n;onTime();return}
 if((meltT-=dt)<0){meltT=.4;const t=(dayS-a)/MELT;lerpEnv(TM[time],TM[(time+1)%4],t*t*(3-2*t))}}
/* ---------- 引き戸とさくら ---------- */
let doors=[],petals=[],petalT=0;
function doorTick(dt){for(const d of doors){let near=walk&&Math.hypot(hero.p[0]-d.x-.5,hero.p[2]-d.z-.5)<1.9&&Math.abs(hero.p[1]-d.y)<1.8;if(!near)for(const r of folk)if(Math.abs(r.p[0]-d.x-.5)<1.3&&Math.abs(r.p[2]-d.z-.5)<1.3&&Math.abs(r.p[1]-d.y)<1.5){near=true;break}
  if(near!==d.near){d.near=near;const v=ear(d.x,d.y,d.z);if(v>.05&&!mute&&ac&&nb)hiss(900,.8,.16*v,.2,'bandpass')}d.a+=((near?1:0)-d.a)*Math.min(1,dt*(calm?60:9))}
 if(!calm&&petals.length&&(petalT-=dt)<0){petalT=.12;for(let k=0;k<4;k++){const i=petals[Math.random()*petals.length|0],x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;if(walk&&Math.hypot(x-hero.p[0],z-hero.p[2])>26||bits.length>110)continue;bits.push({p:[x+Math.random(),y-.05,z+Math.random()],v:[.5+Math.random()*.5,-.3,(Math.random()-.5)*.8],c:Math.random()<.5?[1,.76,.85]:[1,.9,.94],l:2.6,s:.05,g:.5,mist:1})}}}
function drawDoors(){for(const d of doors){if(d.y>=cut)continue;const c=[d.x+.5,d.y+1,d.z+.5];if(!inView(...c,1.6))continue;const xw=!!(solid[get(d.x-1,d.y,d.z)]||solid[get(d.x+1,d.y,d.z)])||!(solid[get(d.x,d.y,d.z-1)]||solid[get(d.x,d.y,d.z+1)]),u=xw?[1,0,0]:[0,0,1],f=xw?[0,0,1]:[1,0,0],k=Math.max(1-.55*env.night[0],light[ix(d.x,d.y,d.z)]/15),C=(r,g,b)=>[r*k,g*k,b*k],o=d.a*.9,B=(a,b,h,v,t,col)=>obox(c.map((q,i)=>q+u[i]*(a+o)+(i===1?b:0)),[u,[0,1,0],f],[h,v,t],col),wood=C(.55,.36,.22),paper=C(1,.97,.9);
  B(0,.32,.43,.6,.03,paper);B(0,-.62,.43,.33,.045,C(.72,.5,.31));for(const a of[-.455,.455])B(a,0,.045,.99,.06,wood);for(const y of[-.95,-.3,.95])B(0,y,.43,.045,.06,wood);for(const y of[.1,.52])B(0,y,.43,.018,.045,wood);B(0,.32,.018,.6,.045,wood);B(.3,-.2,.04,.09,.07,C(.2,.16,.2))}}
/* ドアは上下2マスでひと組 */
function pairDoors(list){const m=new Map(list.map(e=>[e[0],e])),L=W*W;for(const e of[...list]){const[i,o,n]=e,u=i+L,d=i-L;if(n===SEED){const b=d>=0?w[d]:0;if(b===1||b===2||b===FIELD){e[2]=RICE1;if(b!==FIELD)m.set(d,[d,b,FIELD])}else e[2]=o;continue}if(!n&&o&&w[u]>=RICE1&&w[u]<=RICE3&&!m.has(u))m.set(u,[u,w[u],0]);if(n===DOOR){if(u>=N||(m.has(u)?m.get(u)[2]:full(w[u]))){e[2]=o;continue}m.set(u,[u,w[u],DOOR2])}
  if(o===DOOR&&n!==DOOR&&w[u]===DOOR2&&!m.has(u))m.set(u,[u,DOOR2,0]);if(o===DOOR2&&n!==DOOR2&&w[d]===DOOR&&!m.has(d))m.set(d,[d,DOOR,0])}return[...m.values()].filter(e=>e[1]!==e[2]&&!(e[0]<L&&!e[2]))}
/* ---------- 宝さがし ---------- */
const PRIZE=[[5,'さくら'],[10,'金'],[15,'くも'],[20,'すいしょう'],[25,'にじ'],[30,'金のおすべり侍']],GOAL=30,BOXN=3;
let gold=null,won=+load('won')||0,shine=load('shine')==='1',goldT=0;const sniffed=new Set();
const goldN=()=>gold?gold.reduce((s,c)=>s+(c[4]?c[3]?BOXN:1:0),0):0,locked=k=>{const p=PRIZE.find(p=>p[1]===BL[k]?.n);return BKEYS.includes(k)?bag['m'+k]?0:'m':k===DIA?(bag.diaAll<3?'d':0):p&&won<p[0]?p[0]:0};
const goldOk=g=>Array.isArray(g)&&g.length===22&&g.every(c=>Array.isArray(c)&&c.length===5&&c.slice(0,3).every(Number.isInteger)&&inside(c[0],c[1],c[2]))?g.map(c=>[c[0],c[1],c[2],c[3]?1:0,c[4]?1:0]):null;
const saveGold=()=>{store('gold',JSON.stringify(gold));store('won',String(won))};
/* 小判18まいを地面・木の上・高い所・水の上に、宝箱4つを地面の中にかくす */
function hideGold(){gold=[];const far=(x,z,m)=>gold.every(c=>Math.hypot(c[0]-x,c[2]-z)>=m),put=(kind,box,n,near)=>{for(let t=0,k=0;t<9000&&k<n;t++){const x=near?near[0]+(Math.random()*2-1)*near[2]|0:5+Math.random()*(LW-10)|0,z=near?near[1]+(Math.random()*2-1)*near[2]|0:5+Math.random()*(LW-10)|0;if(!inside(x,0,z)||!far(x,z,t<5000?13:5))continue;const y=colTop[x+z*W],v=get(x,y,z),dirt=v>0&&v<6;if(y<GROUND-1||y>H-4)continue;
  if(kind==='water'){let q=GROUND+4;while(q>8&&!isW(get(x,q,z)))q--;if(!isSrc(get(x,q,z))||full(get(x,q+1,z)))continue;gold.push([x,q+1,z,0,0])}else{if(full(get(x,y+1,z))||kind==='tree'&&v!==7||kind==='high'&&(v===7||y<GROUND+4)||kind==='land'&&!dirt||box&&(!dirt||get(x,y+1,z)))continue;gold.push(box?[x,y,z,1,0]:[x,y+1,z,0,0])}k++}};
 put('land',0,1,[HOME[0][0],HOME[0][1]+12,9]);put('land',1,1,[HOME[0][0],HOME[0][1]+4,24]);put('water',0,2);put('tree',0,4);put('high',0,3);put('land',1,3);while(gold.length<22&&gold.length<60){const b=gold.length;put('land',gold.filter(c=>c[3]).length<4,1);if(gold.length===b){const s=spot(hero);gold.push([s[0],s[1],s[2],0,0])}}
 for(const c of gold){if(gold.filter(q=>q[3]).length>=4)break;const v=get(c[0],c[1]-1,c[2]);if(!c[3]&&v>0&&v<6){c[1]--;c[3]=1}}saveGold()}
function loadGold(fresh){sniffed.clear();gold=null;if(!fresh)try{gold=goldOk(JSON.parse(load('gold')))}catch{}if(!gold)hideGold();dressPal()}
const coinY=c=>{let y=c[1];while(y<H-1&&full(get(c[0],y,c[2])))y++;return y};
function goldStep(dt){if(!gold||!walk)return;goldT+=dt;const h=hero.p;for(const c of gold){if(c[4])continue;const dx=c[0]+.5-h[0],dz=c[2]+.5-h[2],d=Math.hypot(dx,dz);if(d>24)continue;
  if(c[3]){if(!full(get(c[0],c[1],c[2]))){if(d<9)found(c);continue}if(!calm&&d<18&&Math.random()<dt*7)bits.push({p:[c[0]+Math.random(),c[1]+1.05,c[2]+Math.random()],v:[0,.8+Math.random()*.6,0],c:[1,.93,.5],l:.9,s:.045,g:-.3,mist:1,lit:1})}
  else{const y=coinY(c);if(d<1.15&&Math.abs(y+.5-h[1]-.7)<1.35){found(c);continue}}
  const id=c.slice(0,3).join();if(d<8&&!sniffed.has(id)){sniffed.add(id);heroSay(c[3]?'地面がきらきらしておる…ほってみるでござる':Math.abs(coinY(c)-h[1])>3?'高いところに なにか光っておる！':'なにか光っておるぞ！',2.8)}}}
function found(c){c[4]=1;const n=goldN(),old=won;won=Math.max(won,n);saveGold();const p=[c[0]+.5,c[3]?c[1]+1.2:coinY(c)+.5,c[2]+.5];if(!calm)for(let i=0;i<(c[3]?34:16);i++)bits.push({p:[...p],v:[(Math.random()-.5)*5,2.5+Math.random()*4,(Math.random()-.5)*5],c:Math.random()<.6?[1,.83,.3]:[1,.96,.72],l:.8,s:.06+Math.random()*.05,lit:1});
 if(!mute&&ac&&nb)(c[3]?[659,784,988,1319,1568]:[988,1319]).forEach((f,i)=>tone(f,.1,.24,'triangle',f,i*.09));
 const win=PRIZE.find(q=>old<q[0]&&won>=q[0]);if(win){if(win[0]===GOAL){shine=true;store('shine','1')}dressPal();news(`ごほうび！「${win[1]}」${win[0]===GOAL?'に変身できるよ':'ブロックが使えるよ'}`,win[0]===GOAL?icon('samurai',0,GOLDM):blockIcon(id(win[1])));if(!mute&&ac&&nb)[523,659,784,1047,1319].forEach((f,i)=>tone(f,.12,.3,'triangle',f,.4+i*.12))}
 else news(c[3]?`宝箱だ！ 小判${BOXN}まい（${n} / ${GOAL}）`:`小判を見つけた！（${n} / ${GOAL}）`,coinIcon());sync()}
const coinIcon=()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');for(const[x,y,a,b,q]of[[9,3,14,26,'#d9962a'],[7,6,18,20,'#d9962a'],[10,5,12,22,'#ffcf3d'],[9,8,14,16,'#ffcf3d'],[13,10,6,2,'#d9962a'],[13,15,6,2,'#d9962a'],[13,20,6,2,'#d9962a']]){g.fillStyle=q;g.fillRect(x,y,a,b)}return c};
const blockIcon=k=>{const c=document.createElement('canvas');c.width=c.height=32;const o=$('pal').querySelector(`[data-k="${k}"] canvas`);if(o)c.getContext('2d').drawImage(o,0,0);return c};
function drawGold(){if(!walk||!gold)return;for(const c of gold){if(c[4]||c[3])continue;const y=coinY(c)+.55+Math.sin(goldT*2.2+c[0])*.09,p=[c[0]+.5,y,c[2]+.5];if(Math.hypot(p[0]-eye[0],p[2]-eye[2])>60||!inView(...p,1))continue;const a=goldT*2.4+c[2],u=[Math.cos(a),0,Math.sin(a)],f=[-Math.sin(a),0,Math.cos(a)],B=(h,v,t,q,b=0)=>obox([p[0],p[1]+b,p[2]],[u,[0,1,0],f],[h,v,t],q);
  B(.2,.26,.035,[1,.8,.24]);B(.14,.33,.034,[1,.8,.24]);for(const b of[-.14,0,.14])B(.09,.018,.045,[.78,.5,.12],b)}}
/* 金のおすべり侍 */
const GOLDM=FOLK.samurai.m.map(p=>{const c=p[6],l=c[0]*.3+c[1]*.59+c[2]*.11,q=[...p];if(c[2]>c[0]+.08)q[6]=[Math.min(1,.55+l*.95),Math.min(1,.36+l*.85),.1+l*.35];else if(c[0]>.9&&c[1]>.7&&c[2]<.5)q[6]=[.92,.2,.2];return q});
const dressPal=()=>document.querySelectorAll('#pal button').forEach(b=>{const n=locked(+b.dataset.k);if(n)b.dataset.lock=n;else delete b.dataset.lock;if(BKEYS.includes(+b.dataset.k)&&!n)b.dataset.n=avail(+b.dataset.k);else delete b.dataset.n});
function openGold(){const n=goldN();$('goldn').textContent=`${n} / ${GOAL}`;$('prizes').innerHTML='';for(const[q,t]of PRIZE){const d=document.createElement('div'),ok=won>=q,b=document.createElement('b'),m=document.createElement('small');d.append(q===GOAL?icon('samurai',!ok,ok?GOLDM:0):blockIcon(id(t)));if(!ok)d.dataset.lock=1;b.textContent=ok?t:'？？？';m.textContent=`小判 ${q}まい`;d.append(b,m);$('prizes').append(d)}
 $('goldmsg').textContent=n>=GOAL?'ぜんぶ見つけた！ お見事でござる！':'地面、木の上、高いところ、水の上…。地面がきらきらしていたら、ほってみよう。';$('shine').hidden=won<GOAL;$('shine').textContent=shine?'金のよろい：きている':'金のよろい：ぬいでいる';$('gold').showModal();$('gold').scrollTop=0}

/* ---------- もちもの ---------- */
const bag={rice:0,oni:0,cry:0,dia:0,cryAll:0,diaAll:0,wood:0,stone:0,pick:0,lite:0,shoe:0,fish:0,rod:0,egg:0,milk:0,yaki:0,tama:0,dango:0,hot:0,sushi:0,pudd:0,bento:0,cake:0,coco:0};for(const k of[CHEST,CLAMP,CFLOW,CGLASS,MBOX,WARP])bag['m'+k]=0;try{const b=JSON.parse(load('bag'));for(const k in bag)if(Number.isInteger(b?.[k])&&b[k]>=0)bag[k]=Math.min(9999,b[k])}catch{}
const BAGI={rice:T.riceI,oni:T.oniI,cry:T.cryI,dia:T.diaI,wood:T.woodI,stone:T.stoneI,fish:T.fishI,egg:T.eggI,milk:T.milkI,yaki:T.yakiI,tama:T.tamaI,dango:T.dangoI,hot:T.hotI,sushi:T.sushiI,pudd:T.puddI,bento:T.bentoI,cake:T.cakeI,coco:T.cocoI},BAGN={coco:'ヤシの実',yaki:'焼き魚',tama:'たまごやき',dango:'おだんご',hot:'ホットミルク',sushi:'おすし',pudd:'プリン',bento:'おべんとう',cake:'ケーキ',egg:'たまご',milk:'ミルク',fish:'さかな',wood:'木',stone:'石',rice:'お米',oni:'おにぎり',cry:'水晶',dia:'ダイヤ'};
/* ---------- 料理 ---------- */
const FOOD={oni:{n:'おにぎり',s:45,c:{rice:1},q:1},dango:{n:'おだんご',s:45,c:{rice:2},q:3},yaki:{n:'焼き魚',s:60,c:{fish:1},q:1},tama:{n:'たまごやき',s:60,c:{egg:1},q:1},hot:{n:'ホットミルク',s:60,c:{milk:1},q:1},sushi:{n:'おすし',s:90,c:{rice:1,fish:1},q:2},pudd:{n:'プリン',s:60,j:1,c:{egg:1,milk:1},q:1},bento:{n:'おべんとう',s:150,c:{rice:2,fish:1,egg:1},q:1},cake:{n:'ケーキ',s:120,j:1,c:{egg:2,milk:2,rice:2},q:1},coco:{n:'ヤシの実',s:60,raw:1,c:{},q:1}};
const FEFF=f=>`${f.s>=60&&f.s%60===0?f.s/60+'分':f.s>60?`${f.s/60|0}分${f.s%60}秒`:f.s+'秒'}、足が速くなる${f.j?'。ジャンプも すごく高い':''}`;
let eatLast=load('eat')||'oni',cooking=null;const eatK=()=>bag[eatLast]>0&&FOOD[eatLast]?eatLast:Object.keys(FOOD).find(k=>bag[k]>0);
const cookable=()=>['rice','fish','egg','milk'].some(k=>own(k)>0),canCook=k=>Object.entries(FOOD[k].c).every(([i,n])=>own(i)>=n);
function openCook(){$('ckm').textContent='食べると しばらく 元気いっぱい！ 住人の おねがいにも つかえるよ。';drawCook();if(!$('cook').open)$('cook').showModal();$('cook').scrollTop=0;if(!mute&&ac&&nb)hiss(700,1,.1,.25,'bandpass')}
function drawCook(){$('ckmat').replaceChildren(...['rice','fish','egg','milk'].map(k=>chipOf(k,String(own(k)))));const l=$('ckl');l.replaceChildren();for(const k in FOOD){if(FOOD[k].raw)continue;const F=FOOD[k],d=document.createElement('div'),x=document.createElement('div'),h=document.createElement('b'),s=document.createElement('small'),c=document.createElement('div'),b=document.createElement('button'),ok=canCook(k);d.className='rec'+(ok?' ok':'');h.textContent=F.n+(F.q>1?` ×${F.q}`:'')+(bag[k]?`（いま ${bag[k]}）`:'');s.textContent=FEFF(F);c.className='cost';for(const i in F.c)c.append(chipOf(i,`${own(i)}/${F.c[i]}`,own(i)<F.c[i]));x.append(h,s,c);b.textContent='つくる';b.disabled=!!cooking||!ok;b.setAttribute('aria-label',F.n+'をつくる');b.onclick=()=>doCook(k,d);d.append(itemIcon(ITEM[k][1]),x,b);l.append(d)}}
function doCook(k,d){if(cooking||!canCook(k))return;wakeAudio();cooking=k;$('ckl').querySelectorAll('button').forEach(b=>b.disabled=true);d.classList.add('now');d.querySelector('button').textContent=k==='oni'||k==='sushi'||k==='dango'?'にぎにぎ':'ジュー';if(!mute&&ac&&nb)for(let i=0;i<5;i++)hiss(k==='hot'?600:3200,.8,.07,.2,'bandpass',i*.15);
 setTimeout(()=>{cooking=null;if(!canCook(k))return drawCook();pay(FOOD[k].c);gain(k,FOOD[k].q);eatLast=k;store('eat',k);dressBag();$('ckm').textContent=`${FOOD[k].n}が できた！ ほかほかだよ`;const c=$('ckmade');c.replaceChildren(itemIcon(ITEM[k][1]));c.classList.remove('go');void c.offsetWidth;c.classList.add('go');drawCook();if(!mute&&ac&&nb)[659,880,1047].forEach((f,i)=>tone(f,.1,.22,'triangle',f,i*.09));if(walk)heroSay('よい においで ござる！',1.8)},calm?200:850)}
function eat(k){const h=walk;if(typeof k!=='string')k=eatK();if(!h||h.eat>0||!k||!bag[k])return;gain(k,-1);eatLast=k;store('eat',k);h.eat=1.3;h.food=k;if(!mute&&ac&&nb)for(let i=0;i<4;i++)hiss(1500,1.5,.12,.05,'bandpass',i*.26);dressBag()}
/* 画面には「もちもの」ボタンと、食べ物ひとつだけ。手に入れた物は、数秒だけ見せる */
const BMAX=9999,flash=new Map();
function dressBag(){const box=$('bag'),now=performance.now(),o=document.createElement('button');box.replaceChildren();o.id='bagb';o.append(tinyIcon(T.bagI),'もちもの');o.onclick=openBag;box.append(o);
 const ek=eatK();for(const k in BAGI){const f=flash.get(k),hot1=f&&now<f.t;if(!bag[k]||k!==ek&&!hot1)continue;const b=document.createElement(k===ek?'button':'div');b.append(tinyIcon(BAGI[k]),String(bag[k]));b.setAttribute('aria-label',`${BAGN[k]} ${bag[k]}`);if(k===ek){b.append(' たべる');b.onclick=()=>eat(k)}if(hot1){const p=document.createElement('em');p.textContent='+'+f.n;b.append(p);if(f.fresh){f.fresh=false;b.className='got'}}box.append(b)}}
const tinyIcon=t=>{const c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').drawImage(flatTile(t),0,0);return c};
const shine1=(k,n)=>{const now=performance.now(),f=flash.get(k);flash.set(k,{n:(f&&now<f.t?f.n:0)+n,t:now+3500,fresh:true});setTimeout(dressBag,3600)};
const gain=(k,n)=>{if(n>0)shine1(k,n);bag[k]=Math.min(BMAX,bag[k]+n);if(n>0&&k+'All' in bag)bag[k+'All']+=n;store('bag',JSON.stringify(bag));dressBag();dressPal()};
const pickLv=()=>bag.pick;
const matGain=(a,b)=>{if(a)gain('wood',a);if(b)gain('stone',b)};
/* ---------- 洞くつ ---------- */
const natural=v=>v>0&&v<6||v===ORE||v===DORE;
let caveAt=null;
function digCaves(){caveAt=null;const L=W*W,man=new Uint8Array(L),G0=GROUND;
 for(let c=0;c<L;c++){let m=0;for(let y=0;y<G0&&!m;y++){const v=w[c+y*L];if(v&&!natural(v)&&!isW(v)&&v!==FLOWER)m=1}if(m){const x=c%W,z=c/W|0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(inside(x+a,0,z+b))man[x+a+(z+b)*W]=1}}
 /* 陸の下を岩でうめて、底をつくる */
 for(let c=0;c<L;c++)if(low[c]){let y=0;while(y<G0&&(!w[c+y*L]||isFlow(w[c+y*L]))){w[c+y*L]=4;y++}}
 const near=(x,z,r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(!inside(x+a,0,z+b)||!low[x+a+(z+b)*W])return true;return false};
 const okC=(x,y,z)=>{if(y<1||y>9||!inside(x,y,z))return false;const c=x+z*W;if(man[c]||!natural(w[c+y*L])||!solid[w[c+10*L]]||!solid[w[c+11*L]]||near(x,z,2))return false;for(const[a,b]of[[0,0],...D4])for(let q=y;q<Math.min(H,y+3);q++)if(isW(get(x+a,q,z+b)))return false;return!(y>7&&isW(get(x,12,z)))};
 const air=new Set(),carve=(x,y,z)=>{if(okC(x,y,z)){const i=ix(x,y,z);w[i]=0;air.add(i)}};
 const blob=(cx,fy,cz,r,h)=>{for(let z=Math.floor(cz-r);z<=cz+r;z++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const q=Math.hypot(x+.5-cx,z+.5-cz)/r;if(q>1)continue;const t=fy+Math.max(2,Math.round(h*Math.sqrt(1-q*q*.8)));for(let y=fy;y<t;y++)carve(x,y,z)}};
 const doors=[],put=(x,y,z,v)=>{if(inside(x,y,z))w[ix(x,y,z)]=v};
 const mouth=(box,min)=>{for(let t=0;t<2600;t++){const x=box[0]+(Math.random()*2-1)*box[2]|0,z=box[1]+(Math.random()*2-1)*box[2]|0,d=Math.random()*4|0,f=D4[d],s=[f[1],f[0]];if(Math.hypot(x-box[0],z-box[1])<min||doors.some(e=>Math.hypot(e.x-x,e.z-z)<34))continue;let ok=true;
   for(let i=-2;i<=13&&ok;i++)for(let q=-3;q<=3&&ok;q++){const X=x+f[0]*i+s[0]*q,Z=z+f[1]*i+s[1]*q,c=X+Z*W;if(!inside(X,0,Z)||man[c]||!low[c]||near(X,Z,1)){ok=false;break}const top=colTop[c];if(i<5?top!==G0||!natural(get(X,G0,Z))||get(X,G0+1,Z)&&get(X,G0+1,Z)!==FLOWER:top<G0||isW(get(X,G0,Z)))ok=false}
   if(!ok)continue;const at=(i,q)=>[x+f[0]*i+s[0]*q,z+f[1]*i+s[1]*q];
   for(let i=0;i<=9;i++){const y=G0-i;for(let q=-2;q<=2;q++){const[X,Z]=at(i,q),wall=Math.abs(q)===2,roof=Math.min(G0,y+3);for(let Y=Math.max(1,y-1);Y<=G0;Y++){if(wall||Y===y-1){if(Y<G0||wall&&i<4)put(X,Y,Z,4)}else if(Y<=roof)put(X,Y,Z,0);else if(Y<G0)put(X,Y,Z,4)}if(!wall&&i<4)put(X,G0+1,Z,0)}
    if(i===5||i===8){const[X,Z]=at(i,-1);put(X,y+2,Z,TORCH)}}
   for(const q of[-2,2]){const[X,Z]=at(3,q);for(let Y=1;Y<4;Y++)put(X,G0+Y,Z,9);const[A,B]=at(-1,q);put(A,G0+1,B,TORCH)}for(let q=-3;q<=3;q++){const[X,Z]=at(3,q);put(X,G0+4,Z,q%2?14:9)}{const[X,Z]=at(3,0);put(X,G0+3,Z,23)}
   const[ex,ez]=at(11,0);doors.push({x,z,ex,ez,d});for(let i=9;i<=12;i++)for(let q=-1;q<=1;q++){const[X,Z]=at(i,q);for(let Y=3;Y<7;Y++)if(natural(get(X,Y,Z)))put(X,Y,Z,0);air.add(ix(X,3,Z))}return true}return false};
 mouth([HOME[0][0],HOME[0][1],36],11)||mouth([HOME[0][0],HOME[0][1]-20,60],11);mouth([HOME[1][0],HOME[1][1],38],8);mouth([HOME[2][0],HOME[2][1],38],8);mouth([88,86,40],0);mouth([LW/2,LW/2,80],0);if(!doors.length)return false;caveAt=[doors[0].x,G0+1,doors[0].z];
 /* 入口どうしをトンネルでつなぎ、ところどころを広間にする */
 const worm=(a,b)=>{let x=a[0],z=a[1],y=3,ang=Math.atan2(b[1]-z,b[0]-x),n=0,next=18;while(Math.hypot(b[0]-x,b[1]-z)>3&&n++<420){const to=Math.atan2(b[1]-z,b[0]-x),df=Math.atan2(Math.sin(to-ang),Math.cos(to-ang));ang+=df*.16+(Math.random()-.5)*.75;x+=Math.cos(ang);z+=Math.sin(ang);if(n%7===0&&Math.random()<.6)y=Math.min(5,Math.max(2,y+(Math.random()<.5?1:-1)));if(Math.hypot(b[0]-x,b[1]-z)<9&&n%2===0)y+=Math.sign(3-y);blob(x,y,z,1.9+Math.random()*.7,4);
   if(--next<0){next=24+Math.random()*16;const r=5+Math.random()*3.5,fy=Math.max(2,y-1);blob(x,y,z,3,5);blob(x,fy,z,r,7);if(Math.random()<.55){const px=x+(Math.random()-.5)*r*.7,pz=z+(Math.random()-.5)*r*.7,R=1.8+Math.random()*1.5;for(let Z=Math.floor(pz-R);Z<=pz+R;Z++)for(let X=Math.floor(px-R);X<=px+R;X++)if(Math.hypot(X+.5-px,Z+.5-pz)<R&&air.has(ix(X,fy,Z))&&natural(get(X,fy-1,Z))&&D4.every(e=>get(X+e[0],fy-1,Z+e[1])))put(X,fy-1,Z,SRC)}
    if(Math.random()<.6){const q=Math.random()*6.28;worm2(x,y,z,q)}}}};
 const worm2=(x,y,z,q)=>{for(let i=0;i<26;i++){q+=(Math.random()-.5)*.8;x+=Math.cos(q);z+=Math.sin(q);if(i%6===5)y=Math.min(5,Math.max(2,y+(Math.random()<.5?1:-1)));blob(x,y,z,1.7+Math.random()*.6,3.6)}blob(x,Math.max(2,y),z,4.2,6)};
 for(let i=0;i<doors.length;i++){const a=doors[i],b=doors[(i+1)%doors.length];blob(a.ex+.5,3,a.ez+.5,3.2,5);if(doors.length>1&&(i||doors.length>2||i===0))worm([a.ex+.5,a.ez+.5],[b.ex+.5,b.ez+.5]);else worm2(a.ex,3,a.ez,Math.random()*6)}
 /* かべに水晶とダイヤ */
 let cn=0,dn=0;const face=[];for(const i of air){const x=i%W,z=(i/W|0)%W,y=i/L|0;for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]]){if(!inside(x+a,y+b,z+c))continue;const j=ix(x+a,y+b,z+c);if(w[j]>1&&w[j]<5&&y+b<10&&y+b>0)face.push(j)}}
 for(const j of face){if(w[j]===ORE||w[j]===DORE)continue;const r=Math.random();if(r<.0085){w[j]=DORE;dn++}else if(r<.024){let i=j;for(let k=0;k<3;k++){if(natural(w[i])&&w[i]!==DORE&&(i/L|0)>0&&(i/L|0)<10){w[i]=ORE;cn++}i+=[1,-1,W,-W,L][Math.random()*5|0]}}}
 for(let k=0;k<900;k++){const c=(Math.random()*LW|0)+(Math.random()*LW|0)*W,y=1+Math.random()*7|0,i=c+y*L;if(low[c]&&!man[c]&&w[i]===4)w[i]=Math.random()<.25?DORE:ORE}
 return{air:air.size,cn,dn,doors}}
/* ---------- ほる・収穫する ---------- */
function mine(c,one){const k=walk,v=get(...c),y0=Math.floor(k.p[1]+.02);
 if(v===RICE3){const i=ix(...c);w[i]=RICE1;mark(c[0],c[2]);field();saveSoon();gain('rice',2);hit(8,0,true);crumble(...c,RICE3,10);if(!told.has('rice')){told.add('rice');brief('お米がとれた！ たき火のそばで、りょうりできるよ',3600)}hero.st='work';k.act=.22;return true}
 if(!natural(v))return false;let cells=[c];const lv=one?0:pickLv();if(lv&&c[1]>=y0){cells=[];const f=Math.abs(Math.sin(hero.yaw))>Math.abs(Math.cos(hero.yaw)),r=lv>1?1:0;for(let q=-r;q<=r;q++)for(let y=y0;y<y0+3;y++){const p=f?[c[0],y,c[2]+q]:[c[0]+q,y,c[2]];if(natural(get(...p)))cells.push(p)}if(!cells.length)cells=[c]}
 cells=cells.filter(p=>p[1]>0);if(!cells.length){heroSay('かたくて、ほれぬでござる',1);return true}
 let a=0,d=0,st=0;const list=cells.map(p=>{const i=ix(...p),o=w[i];if(o===4)st++;if(o===ORE)a++;if(o===DORE)d++;return[i,o,0]}),full=settle(pairDoors(list));for(const[i,o]of list)crumble(i%W,i/(W*W)|0,(i/W|0)%W,o,Math.ceil(12/list.length));if(d||a||!k.rep||(k.beat=!k.beat))hit(d||a?ORE:v,0,true);
 if(!(a||d)){undoS.push(full);if(undoS.length>150)undoS.shift();redoS=[]}apply(full);hero.st='work';k.act=.22;
 if(st)matGain(0,st);if(a)gain('cry',a);if(d)gain('dia',d);if((a||d)&&!mute&&ac&&nb)(d?[1319,1568,2093,2637]:[1047,1568]).forEach((f,i)=>tone(f,.08,.25,'sine',f,i*.08));
 if(d)heroSay('ダイヤでござる！！',1.6);else if(a&&Math.random()<.4)heroSay('きれいな水晶じゃ',1.4);
 if(a&&!bag.pick&&own('cry')>=5&&!told.has('mk')){told.add('mk');news('水晶が5こたまった！ 作業台で「水晶のつるはし」が作れるよ',itemIcon(T.pick1I))}return true}
const itemIcon=t=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(flatTile(t),0,0,32,32);return c};
/* ---------- 作業台・チェスト・クラフト ---------- */
/* 名前のある品。ブロックは「作った数−おいた数−しまった数」が手もちになる */
const ITEM={rice:['お米',T.riceI],oni:['おにぎり',T.oniI],wood:['木',T.woodI],stone:['石',T.stoneI],cry:['水晶',T.cryI],dia:['ダイヤ',T.diaI],fish:['さかな',T.fishI],egg:['たまご',T.eggI],milk:['ミルク',T.milkI],yaki:['焼き魚',T.yakiI],tama:['たまごやき',T.tamaI],dango:['おだんご',T.dangoI],hot:['ホットミルク',T.hotI],sushi:['おすし',T.sushiI],pudd:['プリン',T.puddI],bento:['おべんとう',T.bentoI],cake:['ケーキ',T.cakeI],coco:['ヤシの実',T.cocoI]},BKEYS=[CHEST,CLAMP,CFLOW,CGLASS,MBOX,WARP];
let stations=[],chests={},boxAt=-1,making=null;const P=new Int32Array(256);
const inBox=k=>{let n=0;for(const i in chests)n+=chests[i][k]||0;return n},avail=k=>Math.max(0,bag['m'+k]-P[k]-inBox('m'+k)),own=k=>bag[k]+inBox(k);
const boxOk=o=>{const r={};if(o&&typeof o==='object')for(const i in o){if(!(+i>=0&&+i<N)||!o[i])continue;const c={};for(const k of[...Object.keys(ITEM),...BKEYS.map(k=>'m'+k)])if(Number.isInteger(o[i][k])&&o[i][k]>0)c[k]=Math.min(9999,o[i][k]);r[i]=c}return r};
const saveBox=()=>{for(const i in chests)if(!Object.keys(chests[i]).length)delete chests[i];store('chests2',JSON.stringify(chests))},loadBox=()=>{try{chests=load('chests2')!==null?boxOk(JSON.parse(load('chests2'))):boxOk(reBox(JSON.parse(load('chests'))))}catch{chests={}}};
const saveBag=()=>{store('bag',JSON.stringify(bag));dressBag();dressPal()};
/* チェストがなくなったら、中身は持ち物にもどす */
function boxFix(){let back=0,ch=false;for(const i in chests)if(w[i]!==CHEST){for(const k in chests[i])if(k in ITEM){bag[k]+=chests[i][k];back++}else back++;delete chests[i];ch=true}
 for(const k of BKEYS){const n=P[k]+inBox('m'+k);if(bag['m'+k]<n){bag['m'+k]=n;ch=true}}
 if(ch){saveBox();saveBag()}else dressPal();if(back)setTimeout(()=>brief('チェストの中身は、もちものに もどしたよ',2600),60)}
const MAKE=[
 {k:'m'+CHEST,n:'チェスト',d:'もちものを しまっておける箱',c:{wood:6},q:1},
 {k:'m'+CFLOW,n:'水晶の花',d:'ほんのり光る、小さな花',c:{cry:1,wood:1},q:3},
 {k:'m'+CLAMP,n:'水晶ランプ',d:'いちばん明るい灯り。洞くつにも',c:{cry:2,stone:2},q:2},
 {k:'m'+CGLASS,n:'水晶ガラス',d:'夜になると光る、青いガラス',c:{cry:1,stone:3},q:4},
 {k:'m'+MBOX,n:'オルゴール',d:'ならすと、住人がよろこぶ',c:{cry:3,wood:4},q:1},
 {k:'m'+WARP,n:'ワープ石',d:'2つおくと、行ったり来たりできる',c:{dia:2,cry:4,stone:4},q:2},
 {k:'pick',v:1,n:'水晶のつるはし',d:'いちどに たて3つ ほれる',c:{cry:5,wood:2},i:T.pick1I},
 {k:'pick',v:2,n:'ダイヤのつるはし',d:'いちどに 3×3 ほれる',c:{dia:3,wood:2},i:T.pick2I},
 {k:'lite',v:1,n:'水晶のかぶと灯',d:'洞くつの中で、遠くまで明るい',c:{cry:4,wood:2},i:T.liteI},
 {k:'shoe',v:1,n:'風のぞうり',d:'いつも足が速く、少し高く跳べる',c:{dia:2,wood:3},i:T.shoeI},
 {k:'rod',v:1,n:'つりざお',d:'池・川・海で 魚がつれる',c:{wood:4},i:T.rodI}];
const can1=r=>Object.entries(r.c).every(([k,n])=>own(k)>=n),got1=r=>r.v&&bag[r.k]>=r.v,wait1=r=>r.v===2&&!bag.pick;
function pay(c){for(const k in c){let n=c[k];const a=Math.min(n,bag[k]);bag[k]-=a;n-=a;for(const i in chests){if(!n)break;const b=Math.min(n,chests[i][k]||0);if(b){chests[i][k]-=b;if(!chests[i][k])delete chests[i][k];n-=b}}}saveBox()}
const chipOf=(k,t,bad)=>{const s=document.createElement('span'),c=itemIcon(ITEM[k][1]);s.className='chip'+(bad?' bad':'');s.setAttribute('aria-label',`${ITEM[k][0]} ${t}`);s.append(c,t);return s};
function openWork(){$('workmsg').textContent='材料をあつめて、つくってみよう。チェストの中の材料も使えるよ。';drawWork();if(!$('work').open)$('work').showModal();$('work').scrollTop=0;if(!mute&&ac&&nb)hit(10,GROUND)}
function drawWork(){const m=$('mats');m.replaceChildren(...['wood','stone','cry','dia'].map(k=>chipOf(k,String(own(k)))));const l=$('recipes');l.replaceChildren();
 for(const r of MAKE){const d=document.createElement('div'),b=document.createElement('button'),x=document.createElement('div'),h=document.createElement('b'),s=document.createElement('small'),c=document.createElement('div'),has=got1(r),lock=wait1(r);d.className='rec';h.textContent=r.n+(r.q>1?` ×${r.q}`:'');s.textContent=r.d;c.className='cost';
  if(!has)for(const k in r.c)c.append(chipOf(k,`${own(k)}/${r.c[k]}`,own(k)<r.c[k]));x.append(h,s,c);b.textContent=has?'もってる':'つくる';b.disabled=!!making||has||lock||!can1(r);b.setAttribute('aria-label',`${r.n}を${has?'もっている':'つくる'}`);if(lock)s.textContent='先に「水晶のつるはし」をつくろう';b.onclick=()=>make(r,d);
  d.append(r.i?itemIcon(r.i):blockIcon(+r.k.slice(1)),x,b);if(!has&&!lock&&can1(r))d.classList.add('ok');l.append(d)}}
/* トン、トン、トン…できた！ */
function make(r,d){if(making||got1(r)||wait1(r)||!can1(r))return;wakeAudio();making=r;$('recipes').querySelectorAll('button').forEach(b=>b.disabled=true);d.classList.add('now');d.querySelector('button').textContent='トントン';$('workmsg').textContent=`${r.n}をつくっているよ…`;
 if(!mute&&ac&&nb)for(let i=0;i<4;i++){hiss(1800,2,.16,.05,'bandpass',i*.26);tone(r.c.cry||r.c.dia?880+i*110:240+i*20,.06,.09,'triangle',r.c.cry||r.c.dia?700:180,i*.26)}
 setTimeout(()=>{making=null;if(!can1(r)){drawWork();return}pay(r.c);if(r.v)bag[r.k]=r.v;else bag[r.k]+=r.q;saveBag();if(!r.v)takeBlock(+r.k.slice(1));$('workmsg').textContent=r.v?`できた！ ${r.n}を身につけたよ`:`できた！ 手にもったよ。とじて「おく」でおけるよ`;const c=$('made');c.replaceChildren(r.i?itemIcon(r.i):blockIcon(+r.k.slice(1)));c.classList.remove('go');void c.offsetWidth;c.classList.add('go');drawWork();sync();
  if(!mute&&ac&&nb)[659,784,1047,1319].forEach((f,i)=>tone(f,.11,.28,'triangle',f,i*.08));if(walk){heroSay(r.v?'これは良いものじゃ！':'うむ、よい出来でござる！',2);if(!calm)spray([hero.p[0],hero.p[1]+1,hero.p[2]],[1,.9,.45],14,3)}},calm?250:1100)}
/* もちもの：どこでも見られる。作った品はおすと手にもち、おにぎりは食べる */
const USES={egg:'たき火で、おいしい料理に なるよ',milk:'たき火で、おいしい料理に なるよ',fish:'焼いて食べたり、住人に わたしたりできるよ',rice:'たき火で、おにぎりや おだんごに なるよ',wood:'作業台で、チェストやつるはしの材料になるよ',stone:'作業台で、ランプやガラスの材料になるよ',cry:'作業台で、ランプやつるはしの材料になるよ',dia:'作業台で、ワープ石や風のぞうりの材料になるよ'};
function openBag(){drawBag();$('bagmsg').textContent='食べ物は おすと食べるよ。作った品は 手にもてるよ';if(!$('mybag').open)$('mybag').showModal();$('mybag').scrollTop=0;if(!mute&&ac&&nb)hiss(1200,1,.07,.09,'bandpass')}
function drawBag(){const g=$('bagg');g.replaceChildren();const cell=(ic,n,q,f)=>{const b=document.createElement('button'),s=document.createElement('span');s.textContent=n;b.append(ic,s);if(q!=null)b.dataset.n='×'+q;b.setAttribute('aria-label',n+(q!=null?` ${q}こ`:''));b.onclick=f;g.append(b)};
 for(const k in ITEM)if(bag[k])cell(itemIcon(ITEM[k][1]),ITEM[k][0],bag[k],()=>{if(FOOD[k]){if(walk?.eat>0)return;$('mybag').close();eat(k)}else $('bagmsg').textContent=`${ITEM[k][0]}：${USES[k]}`});
 for(const k of BKEYS){const n=avail(k);if(n)cell(blockIcon(k),BL[k].n,n,()=>{takeBlock(k);sync();$('mybag').close();brief(`「${BL[k].n}」を手にもったよ`)})}
 $('bagno').hidden=!!g.children.length;$('tofish').hidden=!Object.keys(flog).length;{const l=$('bpg');l.replaceChildren(...[...ask.got].reverse().map(i=>{const b=document.createElement('button'),s=document.createElement('span');s.textContent=BP[i].n;b.append(bpIcon(i),s);b.onclick=()=>{$('mybag').close();planStart(i)};return b}));$('bph').textContent=`設計図（${ask.got.length}）`;$('bph').hidden=!ask.got.length}const w1=$('worn'),l=MAKE.filter(r=>r.v&&got1(r)&&!(r.k==='pick'&&r.v<bag.pick));w1.replaceChildren(...l.map(r=>{const d=document.createElement('div'),x=document.createElement('span'),m=document.createElement('small');x.textContent=r.n;m.textContent=r.d;x.append(m);d.append(itemIcon(r.i),x);return d}));$('wornh').hidden=!l.length}
/* チェスト */
let boxAll=true;const boxName=k=>k in ITEM?ITEM[k][0]:BL[+k.slice(1)].n,boxIcon=k=>k in ITEM?itemIcon(ITEM[k][1]):blockIcon(+k.slice(1)),hand=k=>k in ITEM?bag[k]:avail(+k.slice(1));
function moveBox(k,to,n){const c=chests[boxAt]||(chests[boxAt]={});n=Math.min(n,to?hand(k):c[k]||0,k in ITEM?BMAX-(to?c[k]||0:bag[k]):BMAX);if(n<1)return;c[k]=(c[k]||0)+(to?n:-n);if(!c[k])delete c[k];if(k in ITEM)bag[k]-=to?n:-n}
const endBox=()=>{saveBox();if(!chests[boxAt])chests[boxAt]={};saveBag();sync();drawBox()};
function openBox(i){boxAt=i;chests[i]||={};drawBox();if(!$('box').open)$('box').showModal();$('box').scrollTop=0;if(!mute&&ac&&nb){tone(170,.07,.28,'triangle',300);hiss(700,2,.08,.2,'bandpass')}}
function drawBox(){const c=chests[boxAt]||{},all=[...Object.keys(ITEM),...BKEYS.map(k=>'m'+k)];for(const[el,to]of[['inhand',true],['inbox',false]]){const l=$(el);l.replaceChildren();for(const k of all){const n=to?hand(k):c[k]||0;if(!n)continue;const b=document.createElement('button'),s=document.createElement('span');s.textContent=boxName(k);b.append(boxIcon(k),s,'×'+n);b.setAttribute('aria-label',`${boxName(k)} ${n}こ ${to?'しまう':'とりだす'}`);b.onclick=()=>{moveBox(k,to,boxAll?1e9:1);if(!mute&&ac&&nb)tone(to?420:560,.08,.08,'triangle',to?300:760);endBox()};l.append(b)}if(!l.children.length){const p=document.createElement('p');p.textContent=to?'なにも もっていないよ':'からっぽ';l.append(p)}}
 $('boxall').disabled=!all.some(k=>hand(k));$('boxone').textContent=boxAll?'おすと：ぜんぶ うごく':'おすと：1こずつ うごく'}
/* オルゴール（この世界のための、みじかい曲） */
const SONG=[[0,659],[1,784],[2,880],[3,784],[4,659],[5,587],[6,523],[8,587],[9,659],[10,784],[11,1047],[12,880],[14,784],[16,880],[17,1047],[18,1175],[19,1047],[20,880],[21,784],[22,659],[24,587],[25,659],[26,523],[27,440],[28,523],[30,523]];let songT=0;
function playBox(s){if(mute)return brief('いまは、音がなしになっているよ');wakeAudio();if(performance.now()<songT)return;songT=performance.now()+9000;if(ac&&nb){for(const[b,f]of SONG){tone(f,.075,.7,'sine',f,b*.28);tone(f*2,.02,.35,'sine',f*2,b*.28)}for(let b=0;b<32;b+=4)tone([262,220,349,392,262,220,392,262][b/4],.04,.9,'triangle',[262,220,349,392,262,220,392,262][b/4],b*.28)}
 let n=0;for(const r of folk)if(Math.hypot(r.p[0]-s.x,r.p[2]-s.z)<9&&n++<4){r.jump=.5;say(r,one(['♪','いい音〜','すてきな曲！','♪♪']),3)}heroSay('よい音色でござる…',2.4)}
/* ワープ石 */
function warpGo(s){const l=stations.filter(q=>q.v===WARP).sort((a,b)=>a.i-b.i);if(l.length<2){heroSay('もうひとつ置けば、行き来できるでござる',2.4);return}const t=l[(l.findIndex(q=>q.i===s.i)+1)%l.length];let to=null;
 for(const r of[1,2])for(let a=-r;a<=r&&!to;a++)for(let b=-r;b<=r&&!to;b++)for(const e of[0,-1,1]){const p=[t.x+a+.5,t.y+e,t.z+b+.5];if(p[1]<1||!a&&!b||bump(...p)||!firm(p[0],p[1]-.5,p[2])||isW(get(t.x+a,t.y+e,t.z+b)))continue;to=p;break}
 if(!to){heroSay('むこうの石のまわりが、ふさがっておる',2.4);return}const k=walk;smoke(hero.p);k.p=to;k.v=[0,0,0];k.sl=0;k.lift=0;k.ground=true;k.safe=[...to];hero.p=[...to];cam.t=[to[0],to[1]+1.2,to[2]];hero.yaw=Math.atan2(t.x+.5-to[0],t.z+.5-to[2]);cam.yaw=hero.yaw+Math.PI;dark=deep(Math.floor(to[0]),Math.floor(to[1]+.3),Math.floor(to[2]))?1:0;shadowDirty=true;saveHero();
 if(!calm)for(let i=0;i<26;i++)bits.push({p:[to[0]+(Math.random()-.5),to[1]+Math.random()*1.6,to[2]+(Math.random()-.5)],v:[0,1.5+Math.random()*2,0],c:Math.random()<.5?[.45,1,.92]:[.9,1,1],l:.9,s:.05,g:0,mist:1,lit:1});if(!mute&&ac&&nb)[523,784,1047,1568].forEach((f,i)=>tone(f,.09,.3,'sine',f*1.02,i*.06));heroSay('しゅんかん、いどう！',1.6)}
/* いちばん目の前にある設備 */
const STN={[BENCH]:'作業台をつかう',[CHEST]:'チェストをあける',[MBOX]:'オルゴールをならす',[WARP]:'ワープする'};
const nearStation=k=>{const x=k.p[0]+Math.sin(hero.yaw)*.7,z=k.p[2]+Math.cos(hero.yaw)*.7;let b=null,bd=1.35;for(const s of stations){if(Math.abs(s.y-k.p[1])>1.6)continue;const d=Math.hypot(s.x+.5-x,s.z+.5-z);if(d<bd){bd=d;b=s}}return b};
const useStation=s=>{if(s.v===BENCH)openWork();else if(s.v===CHEST)openBox(s.i);else if(s.v===MBOX)playBox(s);else warpGo(s)};
/* さいしょの作業台とチェストを、家の中（なければ家のそば）におく */
let giftAt=null;
function gift(){giftAt=null;const H0=HOME[0],spots=[],fl=(x,y,z)=>!get(x,y,z)&&!get(x,y+1,z)&&!!solid[get(x,y-1,z)],wl=(x,y,z)=>D4.filter(d=>solid[get(x+d[0],y,z+d[1])]),doorBy=(x,y,z)=>{for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)for(let e=-1;e<2;e++){const v=get(x+a,y+e,z+b);if(v===DOOR||v===DOOR2||v===LADDER)return true}return false};
 for(const h of rooms())if(h.area>7&&Math.hypot(h.c[0]-H0[0],h.c[2]-H0[1])<22)for(const i of h.cells){const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;if(!fl(x,y,z)||doorBy(x,y,z))continue;const n=wl(x,y,z);if(!n.length)continue;
  /* 通り道をふさがない：まわりの床が2マス以上のこる */
  if(D4.filter(d=>fl(x+d[0],y,z+d[1])).length<4-n.length)continue;spots.push([Math.hypot(h.c[0]-H0[0],h.c[2]-H0[1])*3-n.length*4,x,y,z])}
 spots.sort((a,b)=>a[0]-b[0]);let a=spots[0],b=a&&spots.find(q=>q!==a&&q[2]===a[2]&&Math.abs(q[1]-a[1])+Math.abs(q[3]-a[3])===1);
 if(!b){a=null;for(let r=5;r<30&&!a;r++)for(let t=0;t<24&&!a;t++){const x=H0[0]+Math.cos(t/24*6.28)*r|0,z=H0[1]+Math.sin(t/24*6.28)*r|0,y=colTop[x+z*W]+1,g=(x,z)=>inside(x,y,z)&&colTop[x+z*W]===y-1&&[1,2,3].includes(get(x,y-1,z))&&!isW(get(x,y,z));if(g(x,z)&&g(x+1,z)&&g(x,z+1)&&g(x+1,z+1)&&g(x-1,z)){a=[0,x,y,z];b=[0,x+1,y,z]}}}
 if(!a||!b)return;w[ix(a[1],a[2],a[3])]=BENCH;w[ix(b[1],b[2],b[3])]=CHEST;mark(a[1],a[3]);mark(b[1],b[3]);giftAt=[a[1],a[2],a[3]];relight();saveSoon()}
/* ---------- 木を切りたおす ---------- */
/* 自然の木だけ：まっすぐな幹に葉がついていて、建てた物がどこにもくっついていない */
let fells=[];
function treeAt(c){const[x,cy,z]=c,LF=v=>v===7||v===SAKURA,free=v=>!v||v===FLOWER||v===SPROUT||LF(v)||natural(v)||isW(v);let a=cy,b=cy;while(get(x,a-1,z)===9)a--;while(get(x,b+1,z)===9)b++;if(b-a>12)return null;const g=get(x,a-1,z);if(!(natural(g)||!full(g)))return null;
 for(let y=a;y<=b;y++)for(let q=-1;q<2;q++)for(let p=-1;p<2;p++)if((p||q)&&!free(get(x+p,y,z+q)))return null;
 const near=[];for(let q=-6;q<7;q++)for(let p=-6;p<7;p++){if(!p&&!q)continue;for(let y=b-4;y<=b+4;y++)if(get(x+p,y,z+q)===9){near.push([p,q]);break}}
 const mine=(p,q)=>!near.some(e=>Math.hypot(e[0]-p,e[1]-q)<Math.hypot(p,q)),cells=[],seen=new Set(),fr=[];let leaf=0;for(let y=a;y<=b;y++){cells.push([x,y,z,9]);seen.add(ix(x,y,z));fr.push([x,y,z])}
 for(let h=0;h<fr.length;h++)for(const f of FACE){const X=fr[h][0]+f[0][0],Y=fr[h][1]+f[0][1],Z=fr[h][2]+f[0][2];if(!inside(X,Y,Z))continue;const i=ix(X,Y,Z),v=w[i];if(seen.has(i))continue;if(Math.abs(X-x)<4&&Math.abs(Z-z)<4&&Y>b-5&&Y<b+5&&mine(X-x,Z-z)&&(LF(v)||v===5&&Y>b-3&&Y>a+1)){seen.add(i);cells.push([X,Y,Z,v]);fr.push([X,Y,Z]);if(LF(v))leaf++;if(cells.length>160)return null}else if(v!==9&&!free(v))return null}
 return leaf<5?null:{x,y:a,z,n:b-a+1,cells}}
function fell(t){const k=walk,s=Math.sin(hero.yaw),c=Math.cos(hero.yaw),d=Math.abs(s)>Math.abs(c)?[Math.sign(s),0]:[0,Math.sign(c)||1],list=settle(t.cells.map(([x,y,z,v])=>[ix(x,y,z),v,0]));undoS.push(list);if(undoS.length>150)undoS.shift();redoS=[];hit(9,0,true);hero.st='work';k.act=.22;crumble(t.x,t.y,t.z,9,8);
 fells.push({p:[t.x+.5,t.y,t.z+.5],d,n:t.n,t:0,cells:t.cells.map(([x,y,z,v])=>[(x-t.x)*d[0]+(z-t.z)*d[1],y-t.y+.5,(x-t.x)*d[1]-(z-t.z)*d[0],v,texel(BL[v].s)])});apply(list);if(Math.random()<.5)heroSay('たおれるぞ〜！',1.3);if(!mute&&ac&&nb&&!calm){tone(120,.05,.7,'sawtooth',62);hiss(500,3,.07,.5,'bandpass',.15)}}
/* たおれる途中の、部品の場所と向き */
const fellAx=f=>{const a=Math.PI/2*Math.min(1,Math.pow(f.t/.85,2.3)),s=Math.sin(a),c=Math.cos(a),u=[f.d[0]*s,c,f.d[1]*s],v=[f.d[0]*c,-s,f.d[1]*c],r=[f.d[1],0,-f.d[0]];return{ax:[r,u,v],at:q=>f.p.map((p,i)=>p+u[i]*q[1]+v[i]*q[0]+r[i]*q[2])}};
function fellTick(dt){for(const f of fells){f.t+=dt;if(f.t<.85&&!calm)continue;f.done=1;f.t=.85;const g=fellAx(f);if(!calm)for(const q of f.cells)if(bits.length<200){const p=g.at(q),log=q[3]===9;for(let i=0;i<(log?3:2);i++)bits.push({p:[p[0]+Math.random()-.5,Math.max(f.p[1]+.2,p[1]),p[2]+Math.random()-.5],v:[(Math.random()-.5)*4,1.5+Math.random()*3.5,(Math.random()-.5)*4],c:q[4],l:.75,s:.09+Math.random()*.1})}
  if(!mute&&ac&&nb){tone(82,.2,.22,'sine',40);hiss(420,.8,.16,.2,'lowpass');hiss(2600,.7,.07,.32,'bandpass',.03)}gain('wood',f.n)}fells=fells.filter(f=>!f.done)}
function drawFells(){const n=1-.5*env.night[0];for(const f of fells){const g=fellAx(f);for(const q of f.cells)obox(g.at(q),g.ax,[.5,.5,.5],q[4].map(v=>v*n))}}
/* ---------- 設計図 ---------- */
/* y=0 は地面の高さ。いちばん手前(zの大きいほう)が正面。open＝まわりをけずらない */
const BP=[];
{const P1={g:1,d:2,st:4,wa:6,lf:7,fl:8,lo:9,pl:10,br:11,wh:12,gl:13,ka:14,sh:15,ta:16,re:17,bl:18,ye:19,gr:20,ww:21,bk:22,ch:23,la:24,sk:41,au:42,to:39,D:46,E:47,L:48};
 const add=(n,w,d,f,open)=>{const m=new Map(),s=(x,y,z,k)=>{if(x>=0&&z>=0&&x<w&&z<d)k?m.set(x+','+y+','+z,[x,y,z,P1[k]]):m.delete(x+','+y+','+z)},b=(x0,y0,z0,x1,y1,z1,k)=>{for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)s(x,y,z,k)};
  /* 屋根：平らな四角 / 切妻 */
  const wall=(x0,y0,z0,x1,y1,z1,k)=>{b(x0,y0,z0,x1,y1,z0,k);b(x0,y0,z1,x1,y1,z1,k);b(x0,y0,z0,x0,y1,z1,k);b(x1,y0,z0,x1,y1,z1,k)},posts=(x0,y0,z0,x1,y1,z1,k)=>{for(const x of[x0,x1])for(const z of[z0,z1])b(x,y0,z,x,y1,z,k)};f(s,b,wall,posts);const c=[...m.values()];BP.push({n,w,d,h:Math.max(...c.map(q=>q[1])),c,open})};
 add('小さな家',9,9,(s,b,wall,posts)=>{b(1,0,1,7,0,7,'lo');b(2,0,2,6,0,6,'ta');wall(1,1,1,7,3,7,'wh');posts(1,1,1,7,3,7,'lo');for(let z=1;z<8;z++){const t=3+Math.min(z,8-z);for(const x of[1,7])b(x,4,z,x,t-1,z,'wh')}for(let k=0;k<5;k++)for(const z of[k,8-k])b(0,3+k,z,8,3+k,z,'ka');for(const x of[2,6])s(x,2,7,'sh');b(3,2,1,5,2,1,'sh');s(1,2,4,'sh');s(7,2,4,'sh');s(4,1,7,'D');s(4,2,7,'E');s(2,1,2,'la');b(4,0,8,4,0,8,'st')});
 add('赤い鳥居',9,3,(s,b)=>{b(3,0,0,5,0,2,'st');for(const x of[2,6]){s(x,0,1,'st');b(x,1,1,x,6,1,'re')}b(2,4,1,6,4,1,'re');s(4,5,1,'au');b(1,6,1,7,6,1,'re');b(0,7,1,8,7,1,'bk')});
 add('石どうろうの小道',5,9,(s,b)=>{b(1,0,0,3,0,8,'st');for(const z of[1,4,7])for(const x of[0,4]){b(x,0,z,x,1,z,'st');s(x,2,z,'ch');s(x,3,z,'ka')}for(const z of[0,2,3,5,6,8])for(const x of[0,4]){s(x,0,z,'g');s(x,1,z,'fl')}});
 add('お花見ひろば',11,11,(s,b)=>{b(0,0,0,10,0,10,'g');const t=(x,z,h)=>{for(let y=-2;y<2;y++)for(let c=-2;c<3;c++)for(let a=-2;a<3;a++)if(Math.abs(a)+Math.abs(c)+(y>0?1.5:0)+(y===-2?.6:0)<3.4)s(x+a,h+y,z+c,'sk');b(x,1,z,x,h,z,'lo')};t(2,2,5);t(8,3,6);t(2,8,5);b(5,0,5,9,0,8,'ta');for(const[x,z]of[[5,1],[10,10],[4,10],[0,5]])s(x,1,z,'fl');for(const[x,z]of[[4,9],[10,4]]){b(x,1,z,x,2,z,'lo');s(x,3,z,'ch')}});
 add('たいこ橋',5,15,(s,b)=>{for(let z=0;z<15;z++){const y=Math.min(3,Math.floor(Math.min(z,14-z)*.75));b(1,y,z,3,y,z,'pl');for(const x of[0,4]){s(x,y,z,'re');s(x,y+1,z,'re')}}for(const z of[0,7,14])for(const x of[0,4])s(x,(z===7?3:0)+2,z,z===7?'ch':'au')},1);
 add('お茶屋さん',11,9,(s,b,wall,posts)=>{b(1,0,1,9,0,8,'pl');b(1,1,1,9,3,1,'wh');b(1,1,2,1,3,4,'wh');b(9,1,2,9,3,4,'wh');for(const x of[3,5,7])s(x,2,1,'sh');for(const x of[1,9])for(const z of[1,5])b(x,1,z,x,3,z,'lo');b(0,4,0,10,4,5,'ka');b(1,5,1,9,5,4,'ka');b(2,6,2,8,6,3,'ka');for(let x=0;x<11;x++){s(x,4,6,x%2?'ww':'re');s(x,3,7,x%2?'ww':'re')}b(3,1,4,7,1,4,'pl');s(3,2,4,'la');for(const x of[2,3,7,8])s(x,1,7,'re');for(const x of[0,10])s(x,2,7,'ch');s(8,1,2,'fl')});
 add('見はりやぐら',7,7,(s,b,wall,posts)=>{posts(1,0,1,5,8,5,'lo');b(3,0,3,3,8,3,'lo');for(const y of[4]){b(1,y,1,5,y,1,'pl');b(1,y,5,5,y,5,'pl')}b(0,9,0,6,9,6,'pl');for(let y=1;y<10;y++)s(3,y,4,'L');wall(0,10,0,6,10,6,'re');s(3,10,6,0);s(3,10,5,0);posts(0,10,0,6,12,6,'lo');b(0,13,0,6,13,6,'ka');b(1,14,1,5,14,5,'ka');b(2,15,2,4,15,4,'ka');s(3,12,3,'ch')});
 add('あずまや',9,9,(s,b,wall,posts)=>{b(1,0,1,7,0,7,'st');b(2,0,2,6,0,6,'pl');posts(1,1,1,7,3,7,'re');b(0,4,0,8,4,8,'ka');b(1,5,1,7,5,7,'ka');b(2,6,2,6,6,6,'ka');b(3,7,3,5,7,5,'ka');s(4,8,4,'au');s(4,3,4,'ch');b(2,1,1,6,1,1,'ta');b(1,1,2,1,1,6,'ta');b(7,1,2,7,1,6,'ta')});
 add('露天ぶろ',11,11,(s,b)=>{b(0,0,0,10,0,10,'st');b(3,0,3,7,0,7,'wa');s(3,0,3,'st');s(7,0,3,'st');s(3,0,7,'st');s(7,0,7,'st');for(const[x,z,h]of[[2,2,2],[8,2,1],[2,5,1],[8,7,1],[3,8,1],[1,3,1]])b(x,1,z,x,h,z,'st');b(0,1,0,10,2,0,'lo');b(0,1,0,0,2,8,'lo');b(10,1,0,10,2,8,'lo');for(const[x,z]of[[0,0],[10,0],[0,8],[10,8]])s(x,3,z,'ch');b(4,0,8,6,0,10,'pl');for(let y=3;y<6;y++)for(let c=0;c<4;c++)for(let a=6;a<11;a++)if(Math.abs(a-9)+Math.abs(c-1)+(y===5?1:0)<3)s(a,y,c,'sk');b(9,1,1,9,3,1,'lo')});
 add('三重の塔',11,11,(s,b,wall,posts)=>{b(1,0,1,9,0,9,'st');b(3,0,3,7,0,7,'ta');[[2,8],[3,7],[4,6]].forEach(([p,q],i)=>{const y=1+i*4;wall(p,y,p,q,y+2,q,'wh');posts(p,y,p,q,y+2,q,'re');for(const t of[p,q]){s(5,y+1,t,'sh');s(t,y+1,5,'sh')}b(p-2,y+3,p-2,q+2,y+3,q+2,'ka');for(const x of[p-2,q+2])for(const z of[p-2,q+2])s(x,y+4,z,'au');if(i<2)b(p-1,y+4,p-1,q+1,y+4,q+1,'ka')});for(let i=1;i<3;i++){const[p,q]=[[3,7],[4,6]][i-1];wall(p,1+i*4,p,q,3+i*4,q,'wh');posts(p,1+i*4,p,q,3+i*4,q,'re');for(const t of[p,q]){s(5,2+i*4,t,'sh');s(t,2+i*4,5,'sh')}}b(3,13,3,7,13,7,'ka');b(4,14,4,6,14,6,'ka');b(5,15,5,5,18,5,'au');s(5,1,8,'D');s(5,2,8,'E');s(3,1,3,'la');s(7,1,3,'la')});
 add('おすべり侍の像',11,7,(s,b)=>{b(1,0,1,9,1,5,'st');b(2,2,1,8,2,5,'st');for(const x of[3,6])b(x,3,2,x+1,4,4,'bk');b(3,5,2,7,9,4,'bl');b(3,6,2,7,6,4,'ye');s(5,9,4,'ww');for(const x of[2,8]){b(x,6,3,x,9,3,'bl');s(x,5,3,'pl')}b(2,10,1,8,14,5,'pl');b(2,10,1,8,14,1,'bl');for(const x of[3,7])b(x,12,5,x,13,5,'bk');b(3,11,5,4,11,5,'bk');b(6,11,5,7,11,5,'bk');b(1,14,1,9,14,5,'bl');b(1,14,6,9,14,6,'bl');b(2,15,1,8,16,5,'bl');b(3,17,2,7,17,4,'bl');b(4,15,6,6,15,6,'au');for(const x of[3,7])b(x,15,6,x,18,6,'au');for(const x of[1,9])b(x,12,4,x,15,5,'re')});
 add('お城',19,17,(s,b,wall,posts)=>{b(1,0,1,17,0,15,'st');b(2,1,2,16,2,13,'st');b(4,2,4,14,2,11,'ta');const t=(p,q,r,u,y,h)=>{wall(p,y,q,r,y+h-1,u,'wh');posts(p,y,q,r,y+h-1,u,'lo');for(let x=p+2;x<r-1;x+=2)for(const z of[q,u])s(x,y+1,z,'sh');for(let z=q+2;z<u-1;z+=2)for(const x of[p,r])s(x,y+1,z,'sh')};const rf=(p,q,r,u,y)=>{b(p-1,y,q-1,r+1,y,u+1,'ka')};t(3,3,15,12,3,4);rf(3,3,15,12,7);b(3,8,3,15,8,12,'ka');t(5,5,13,10,9,3);rf(5,5,13,10,12);b(5,13,5,13,13,10,'ka');t(7,6,11,9,14,3);rf(7,6,11,9,17);b(7,18,6,11,18,9,'ka');b(8,19,7,10,19,8,'ka');for(const x of[7,11]){s(x,19,7,'au');s(x,20,7,'au')}s(9,3,12,'D');s(9,4,12,'E');b(8,1,14,10,1,14,'st');b(8,0,15,10,0,16,'st');b(8,2,13,10,2,13,'st');for(const x of[7,11]){b(x,1,14,x,2,14,'st');s(x,3,14,'ch')}for(const[x,z]of[[4,4],[14,4],[4,11],[14,11]])s(x,3,z,'la');for(const x of[1,17]){s(x,1,15,'st');s(x,2,15,'ch')}});
 /* ---- 小さいもの ---- */
 Object.assign(P1,{sa:3,sn:5,fi:37,cr:44,rb:45,ra:49});
 add('木の門',5,1,(s,b)=>{b(0,1,0,0,3,0,'lo');b(4,1,0,4,3,0,'lo');b(0,4,0,4,4,0,'ka');s(1,3,0,'ch');s(3,3,0,'ch')});
 add('石の階段',3,5,(s,b)=>{for(let z=0;z<5;z++)b(0,1,z,2,5-z,z,'st')});
 add('木の階段',5,4,(s,b)=>{for(let z=0;z<4;z++){b(1,4-z,z,3,4-z,z,'pl');if(z<3)b(1,1,z,3,3-z,z,'lo');for(const x of[0,4])b(x,1,z,x,5-z,z,'lo')}});
 add('花だん',5,3,(s,b,wall)=>{wall(0,1,0,4,1,2,'br');b(1,1,1,3,1,1,'g');b(1,2,1,3,2,1,'fl')});
 add('ベンチ',4,2,(s,b)=>{b(0,1,1,3,1,1,'pl');b(0,1,0,3,2,0,'pl');for(const x of[0,3])s(x,1,0,'lo')});
 add('街灯',3,1,(s,b)=>{b(1,1,0,1,4,0,'lo');b(0,5,0,2,5,0,'ka');s(0,4,0,'ch');s(2,4,0,'ch')});
 add('井戸',5,3,(s,b,wall)=>{wall(1,1,0,3,1,2,'st');s(2,1,1,'wa');for(const x of[1,3])b(x,2,1,x,3,1,'lo');b(0,4,0,4,4,2,'ka');b(1,5,1,3,5,1,'ka')});
 add('木のさく',7,1,(s,b)=>{b(0,1,0,6,1,0,'pl');for(const x of[0,3,6])b(x,1,0,x,2,0,'lo')});
 add('かわらのへい',7,1,(s,b)=>{b(0,1,0,6,1,0,'st');b(0,2,0,6,2,0,'wh');b(0,3,0,6,3,0,'ka')});
 add('赤いポスト',1,1,(s,b)=>{s(0,1,0,'st');b(0,2,0,0,3,0,'re')});
 add('すな場',5,5,(s,b,wall)=>{wall(0,1,0,4,1,4,'lo');b(1,1,1,3,1,3,'sa');s(1,2,1,'sa');s(2,2,1,'sa');s(1,3,1,'sa')});
 add('ゆきだるまの像',3,3,(s,b)=>{b(0,1,0,2,2,2,'ww');b(0,3,0,2,4,2,'ww');s(1,2,2,'bk');s(0,4,2,'bk');s(2,4,2,'bk');s(1,3,2,'re');b(0,5,0,2,5,2,'bk');s(1,6,1,'bk')});
 add('大きなきのこ',5,5,(s,b,wall,posts)=>{b(2,1,2,2,3,2,'ww');b(0,3,1,4,3,3,'re');b(1,3,0,3,3,4,'re');s(2,3,2,'ww');b(1,4,1,3,4,3,'re');for(const[x,y,z]of[[1,3,4],[4,3,2],[0,3,3],[3,3,0],[2,4,3],[2,4,1]])s(x,y,z,'ww')});
 add('石のかまど',3,3,(s,b)=>{b(0,1,0,2,2,2,'br');s(1,1,2,0);s(1,1,1,'fi');s(1,2,1,0);s(1,2,2,'br');b(1,3,0,1,4,0,'br')});
 add('小さな池',7,5,(s,b)=>{b(1,0,0,5,0,4,'st');b(0,0,1,6,0,3,'st');b(1,0,1,5,0,3,'wa');s(0,1,1,'st');s(5,1,4,'st');s(1,1,0,'fl');s(6,1,3,'fl')});
 add('小さな橋',3,7,(s,b)=>{b(0,0,0,2,0,0,'pl');b(0,1,1,2,1,5,'pl');b(0,0,6,2,0,6,'pl');for(const x of[0,2])for(const z of[1,5])s(x,2,z,'lo')},1);
 add('たき火ひろば',7,7,(s,b)=>{b(2,0,2,4,0,4,'st');s(3,1,3,'fi');b(2,1,0,4,1,0,'lo');b(0,1,2,0,1,4,'lo');b(6,1,2,6,1,4,'lo');for(const[x,z]of[[0,0],[6,0],[0,6],[6,6]])s(x,1,z,'to')});
 add('ハートの広場',9,8,(s,b)=>{['.xx...xx.','xoox.xoox','xooxxooox','xooooooox','.xooooox.','..xooox..','...xox...','....x....'].forEach((r,z)=>[...r].forEach((c,x)=>c!=='.'&&s(x,0,z,c==='x'?'re':'sk')))});
 add('すべり台',5,8,(s,b)=>{for(let y=1;y<5;y++)s(2,y,0,'L');b(2,1,1,2,4,1,'pl');b(1,4,1,3,4,2,'pl');for(const x of[0,4])b(x,1,2,x,4,2,'lo');for(let z=2;z<7;z++){const y=Math.max(1,6-z);b(1,y,z,3,y,z,'ye');for(const x of[0,4]){s(x,y,z,'bl');s(x,y+1,z,'bl')}}for(const x of[0,4])s(x,5,1,'bl')});
 add('竹の庭',7,5,(s,b)=>{for(const[x,z,h]of[[0,0,6],[2,1,7],[4,0,5],[6,1,7],[1,3,5],[5,3,6],[3,2,8]]){b(x,1,z,x,h,z,'gr');for(const[a,c]of D4)if((a+c+x+z)%2)s(x+a,h,z+c,'lf');s(x,h+1,z,'lf')}s(3,1,4,'st');s(3,2,4,'ch')});
 /* ---- 中くらい ---- */
 add('噴水',9,9,(s,b,wall)=>{b(1,0,1,7,0,7,'st');wall(1,1,1,7,1,7,'st');b(2,1,2,6,1,6,'wa');b(4,1,4,4,3,4,'st');s(4,4,4,'wa');for(const x of[1,7])for(const z of[1,7]){s(x,2,z,'ch')}});
 add('にじのアーチ',15,3,(s,b)=>{for(let x=0;x<15;x++)for(let y=0;y<8;y++){const q=Math.round(Math.hypot(x-7,y+.2));const k={7:'re',6:'ye',5:'gr',4:'bl'}[q];if(k)s(x,y+1,1,k)}for(const x of[1,13])for(const z of[0,2]){s(x,1,z,'ww')}b(0,1,0,2,1,2,'ww');b(12,1,0,14,1,2,'ww')});
 add('風車小屋',11,8,(s,b,wall,posts)=>{b(3,0,1,7,0,5,'pl');wall(3,1,1,7,8,5,'wh');posts(3,1,1,7,8,5,'lo');s(5,1,5,'D');s(5,2,5,'E');s(3,4,3,'sh');s(7,4,3,'sh');s(4,1,2,'la');b(2,9,0,8,9,6,'re');b(3,10,1,7,10,5,'re');b(4,11,2,6,11,4,'re');s(5,12,3,'re');s(5,7,6,'lo');s(5,7,7,'lo');for(let k=1;k<5;k++)for(const[a,c]of D4){s(5+a*k,7+c*k,7,'lo');if(k>1)s(5+a*k-c,7+c*k+a,7,'ww')}});
 add('灯台',9,9,(s,b,wall,posts)=>{b(1,0,1,7,0,7,'st');for(let y=1;y<13;y++)wall(2,y,2,6,y,6,(y-1>>1)%2?'re':'wh');b(3,1,3,5,12,5,0);s(4,1,6,'D');s(4,2,6,'E');b(1,13,1,7,13,7,'st');for(let y=1;y<14;y++)s(4,y,3,'L');s(3,1,5,'la');wall(1,14,1,7,14,7,'lo');posts(2,14,2,6,16,6,'lo');b(4,14,5,4,15,5,'la');b(1,17,1,7,17,7,'re');b(2,18,2,6,18,6,'re');b(3,19,3,5,19,5,'re');s(4,20,4,'au')});
 add('お花の温室',9,9,(s,b,wall,posts)=>{b(1,0,1,7,0,7,'g');wall(1,1,1,7,3,7,'gl');posts(1,1,1,7,3,7,'lo');for(let k=1;k<5;k++)for(const z of[k,8-k])b(1,3+k,z,7,3+k,z,k===4?'pl':'gl');for(let z=2;z<7;z++){const t=3+Math.min(z,8-z);for(const x of[1,7])b(x,4,z,x,t-1,z,'gl')}s(4,1,7,'D');s(4,2,7,'E');for(const x of[2,3,5,6])for(let z=2;z<7;z++)s(x,1,z,'fl');b(4,0,2,4,0,7,'st');s(4,1,2,'la')});
 add('かまくら',9,9,(s,b)=>{for(let x=0;x<9;x++)for(let z=0;z<9;z++)for(let y=1;y<6;y++){const q=Math.hypot(x-4,(y-1)*1.05,z-4);if(q<4.4&&q>=3.1)s(x,y,z,'sn')}b(1,0,1,7,0,7,'sn');b(3,0,3,5,0,5,'ta');b(4,1,6,4,2,8,0);s(4,3,8,0);s(3,1,2,'la')});
 add('ツリーハウス',9,9,(s,b,wall,posts)=>{b(4,1,4,4,12,4,'lo');for(let y=1;y<7;y++)s(4,y,5,'L');b(1,6,1,7,6,7,'pl');s(4,6,5,'L');wall(1,7,1,7,7,7,'pl');posts(1,7,1,7,9,7,'lo');for(let y=10;y<14;y++)for(let x=0;x<9;x++)for(let z=0;z<9;z++){const q=Math.hypot(x-4,(y-10)*1.3,z-4);if(q<4.7)s(x,y,z,'lf')}s(2,9,2,'ch');s(6,9,6,'ch')});
 add('まきばの小屋',13,9,(s,b,wall,posts)=>{for(const z of[0,8])b(0,1,z,12,1,z,'pl');for(const x of[0,12])b(x,1,0,x,1,8,'pl');for(const x of[0,4,8,12])for(const z of[0,8])b(x,1,z,x,2,z,'lo');b(8,1,8,9,1,8,0);b(1,0,1,6,0,5,'sa');wall(1,1,1,6,3,5,'re');posts(1,1,1,6,3,5,'ww');b(3,1,5,4,2,5,0);for(let k=0;k<4;k++)for(const z of[k,6-k])b(0,3+k,z,7,3+k,z,'ka');for(const x of[1,6]){b(x,4,2,x,4,4,'re');s(x,5,3,'re')}s(2,1,2,'la');b(9,1,2,10,1,3,'ye');s(9,2,2,'ye')});
 add('大きなケーキ',9,9,(s,b)=>{const c=(r,y,k)=>{for(let x=0;x<9;x++)for(let z=0;z<9;z++)if(Math.hypot(x-4,z-4)<r)s(x,y,z,k)};c(4.6,1,'pl');c(4.6,2,'ww');c(4.6,3,'pl');c(4.6,4,'ww');c(2.6,5,'sk');c(2.6,6,'ww');for(let i=0;i<8;i++){const a=i*Math.PI/4;s(4+Math.round(Math.cos(a)*3.4),5,4+Math.round(Math.sin(a)*3.4),'re')}for(const[x,z]of[[4,4],[3,3],[5,3],[3,5],[5,5]])s(x,7,z,'to')});
 /* ---- 大きいもの ---- */
 add('ロケット',9,9,(s,b)=>{const c=(r,y,k)=>{for(let x=0;x<9;x++)for(let z=0;z<9;z++)if(Math.hypot(x-4,z-4)<r)s(x,y,z,k)};for(let y=3;y<13;y++)c(2.6,y,y===5||y===11?'re':'ww');c(2.2,13,'re');c(1.5,14,'re');b(4,15,4,4,17,4,'re');c(1.6,2,'bk');c(1.2,1,'ye');for(const[a,d]of D4){b(4+a*3,1,4+d*3,4+a*3,5,4+d*3,'bl');b(4+a*4,1,4+d*4,4+a*4,3,4+d*4,'bl')}b(4,8,6,4,9,6,'gl')});
 add('緑のめいろ',17,17,(s,b)=>{b(0,0,0,16,0,16,'st');b(0,1,0,16,3,16,'lf');const o=(x,z)=>b(x,1,z,x,3,z,0),v=new Set(['1,1']),k=[[1,1]];o(1,1);let n=7;while(k.length){const[x,z]=k[k.length-1],d=D4.filter(e=>{const a=x+e[0]*2,c=z+e[1]*2;return a>0&&c>0&&a<16&&c<16&&!v.has(a+','+c)});if(!d.length){k.pop();continue}const e=d[hs(x,z,n++)*d.length|0];o(x+e[0],z+e[1]);o(x+e[0]*2,z+e[1]*2);v.add((x+e[0]*2)+','+(z+e[1]*2));k.push([x+e[0]*2,z+e[1]*2])}o(9,16);b(7,1,7,9,3,9,0);b(8,1,8,8,2,8,'au');s(8,3,8,'ch')});
 add('ピラミッド',17,17,(s,b)=>{for(let k=0;k<9;k++)b(k,1+k,k,16-k,1+k,16-k,k===8?'au':'sa');b(7,1,15,9,3,16,'st');b(8,1,14,8,2,16,0);s(7,4,15,'ch');s(9,4,15,'ch');s(8,1,14,'la')});
 add('かんらん車',17,5,(s,b)=>{const cx=8,cy=9;for(let x=0;x<17;x++)for(let y=1;y<18;y++){const q=Math.hypot(x-cx,y-cy);if(Math.abs(q-6.5)<.55)s(x,y,2,'ww')}for(let k=-6;k<7;k++){s(cx+k,cy,2,'ye');s(cx,cy+k,2,'ye');if(Math.abs(k)<5){s(cx+k,cy+k,2,'ye');s(cx+k,cy-k,2,'ye')}}['re','bl','ye','gr','re','bl','ye','gr'].forEach((c,i)=>{const a=i*Math.PI/4,x=Math.round(cx+Math.cos(a)*6.5),y=Math.round(cy+Math.sin(a)*6.5);b(x,y-1,1,x,y,3,c);s(x,y,3,'la')});for(const z of[0,4])for(let k=0;k<9;k++){const t=Math.round(k*.6);s(cx-5+t,1+k,z,'lo');s(cx+5-t,1+k,z,'lo')}b(cx,cy,0,cx,cy,4,'au')});
 add('大きな帆船',9,21,(s,b)=>{const wd=z=>z<2?2:z<16?3:z<18?2:z<20?1:0;for(let z=0;z<21;z++){const r=wd(z);b(4-Math.max(0,r-1),0,z,4+Math.max(0,r-1),0,z,'lo');for(let y=1;y<4;y++){s(4-r,y,z,y===3?'re':'pl');s(4+r,y,z,y===3?'re':'pl')}b(4-Math.max(0,r-1),1,z,4+Math.max(0,r-1),1,z,'pl')}b(2,1,0,6,3,0,'pl');b(2,4,0,6,4,4,'pl');b(2,2,4,6,3,4,'pl');s(4,2,4,'D');s(4,3,4,'E');s(3,2,2,'la');s(2,5,0,'ch');s(6,5,0,'ch');for(const[z,h]of[[8,15],[14,13]]){b(4,2,z,4,h,z,'lo');b(1,h-2,z+1,7,h-2,z+1,'lo');b(1,h-8,z+1,7,h-3,z+1,'ww');b(1,h-6,z+1,7,h-6,z+1,'re');s(4,h+1,z,'re');s(5,h+1,z,'re')}b(4,4,18,4,4,20,'lo');b(0,1,11,0,3,11,'L')},1);
 add('神社',15,13,(s,b,wall,posts)=>{b(1,0,0,13,0,12,'st');b(2,1,1,12,1,8,'pl');wall(4,2,2,10,4,6,'wh');posts(4,2,2,10,4,6,'re');for(const x of[2,12])for(const z of[1,8])b(x,2,z,x,4,z,'re');for(const x of[5,9])b(x,2,8,x,4,8,'re');for(const x of[5,6,8,9])s(x,3,6,'sh');s(7,2,6,'D');s(7,3,6,'E');s(5,2,3,'la');for(let k=0;k<5;k++)for(const z of[k,9-k])b(1,5+k,z,13,5+k,z,'ka');for(const x of[2,12])for(let z=1;z<9;z++){const t=5+Math.min(z,9-z);if(t>5)b(x,5,z,x,t-1,z,'wh')}for(const x of[1,13]){s(x,10,4,'au');s(x,10,5,'au')}b(6,1,9,8,1,9,'st');b(6,1,11,8,1,11,'lo');for(const x of[2,12]){b(x,1,11,x,2,11,'st');s(x,3,11,'ch');s(x,4,11,'ka')}});
 add('大きなお屋敷',19,15,(s,b,wall,posts)=>{b(1,0,1,17,0,13,'st');b(2,0,2,16,0,12,'pl');b(3,0,3,15,0,10,'ta');wall(2,1,2,16,3,11,'wh');for(let x=2;x<17;x+=2){b(x,1,2,x,3,2,'lo');b(x,1,11,x,3,11,'lo')}for(const x of[3,5,7,11,13,15]){b(x,1,11,x,2,11,'sh');s(x,2,2,'sh')}for(const z of[5,8])for(const x of[2,16])s(x,2,z,'sh');b(9,1,11,9,2,11,0);s(9,1,11,'D');s(9,2,11,'E');b(8,1,11,8,3,11,'lo');b(10,1,11,10,3,11,'lo');for(let k=0;k<6;k++){b(k,4+k,k+1,18-k,4+k,k+1,'ka');b(k,4+k,12-k,18-k,4+k,12-k,'ka');b(k,4+k,k+1,k,4+k,12-k,'ka');b(18-k,4+k,k+1,18-k,4+k,12-k,'ka')}b(6,9,6,12,9,7,'ka');b(5,10,6,13,10,7,'ka');s(5,11,6,'au');s(13,11,6,'au');for(const x of[4,14])for(const z of[4,9])s(x,1,z,'la');for(const x of[7,11]){b(x,1,13,x,3,13,'re')}b(6,4,13,12,4,14,'ka');for(const x of[7,11])s(x,3,14,'ch');b(8,0,12,10,0,14,'st')});
 add('五重の塔',15,15,(s,b,wall,posts)=>{b(1,0,1,13,0,13,'st');for(let i=0;i<5;i++){const p=2+i,q=12-i,y=1+i*4;b(p-2+(i?1:0),y+3,p-2+(i?1:0),q+2-(i?1:0),y+3,q+2-(i?1:0),'ka');b(p,y+3,p,q,y+3,q,'ka')}for(let i=0;i<5;i++){const p=2+i,q=12-i,y=1+i*4;if(i)b(p,y,p,q,y+2,q,0);else b(p,0,p,q,0,q,'ta');wall(p,y,p,q,y+2,q,'ww');posts(p,y,p,q,y+2,q,'re');for(const t of[p,q]){s(7,y+1,t,'sh');s(t,y+1,7,'sh')}}b(7,21,7,7,25,7,'au');b(6,22,7,8,22,7,'au');b(6,24,7,8,24,7,'au');s(7,1,12,'D');s(7,2,12,'E');s(4,1,4,'la');s(10,1,4,'la')});
 /* ---- 色ちがい ---- */
 const sw=(i,n,m)=>{const b=BP[i];BP.push({...b,n,c:b.c.map(q=>{const k=Object.keys(m).find(k=>P1[k]===q[3]);return k?[q[0],q[1],q[2],P1[m[k]]]:q})})};
 sw(0,'レンガの家',{wh:'br',ka:'re'});sw(0,'森の家',{wh:'pl',ka:'lf'});sw(0,'青い屋根の家',{ka:'bl',wh:'ww'});sw(0,'雪の家',{ka:'sn',lo:'st',wh:'ww'});sw(0,'さくら色の家',{ka:'sk'});sw(5,'青いのれんのお店',{re:'bl'});sw(9,'金色の塔',{ka:'au',re:'bk'});sw(11,'赤い屋根のお城',{ka:'re'});sw(11,'黒いお城',{wh:'bk',ka:'bl'});sw(17,'さくらの街灯',{lo:'re',ka:'sk'});
 /* ---- 町のお祝い（おねがいでは もらえない） ---- */
 add('町のかんばん',5,1,(s,b)=>{for(const x of[0,4])b(x,1,0,x,3,0,'lo');b(1,2,0,3,3,0,'pl');b(0,4,0,4,4,0,'ka');s(2,3,0,'au')});
 add('時計台',9,9,(s,b,wall,posts)=>{b(1,0,1,7,0,7,'st');wall(2,1,2,6,11,6,'br');posts(2,1,2,6,11,6,'st');s(4,1,6,'D');s(4,2,6,'E');b(1,7,1,7,7,7,'st');wall(2,8,2,6,10,6,'ww');posts(2,8,2,6,10,6,'st');for(const z of[1,7]){b(3,8,z,5,10,z,'ww');s(4,9,z,'bk');s(4,10,z,'bk');s(5,9,z,'bk')}b(1,12,1,7,12,7,'ka');b(2,13,2,6,13,6,'ka');b(3,14,3,5,14,5,'ka');b(4,15,4,4,16,4,'au');s(3,1,3,'la');for(const x of[3,5])for(const y of[4])s(x,y,6,'sh')});
 add('大きな城門',17,7,(s,b,wall,posts)=>{b(0,0,1,16,0,5,'st');for(const x of[0,12]){b(x,1,1,x+4,3,5,'st');b(x,4,2,x+4,4,4,'st')}b(5,1,3,6,4,3,'lo');b(10,1,3,11,4,3,'lo');b(4,5,1,12,5,5,'pl');wall(5,6,2,11,8,4,'wh');posts(5,6,2,11,8,4,'lo');for(const x of[7,9])for(const z of[2,4])s(x,7,z,'sh');b(4,9,0,12,9,6,'ka');b(5,10,1,11,10,5,'ka');b(6,11,2,10,11,4,'ka');for(const x of[6,10])s(x,12,3,'au');b(0,5,2,3,5,4,'wh');b(13,5,2,16,5,4,'wh');b(0,6,1,3,6,5,'ka');b(13,6,1,16,6,5,'ka');for(const x of[6,10])s(x,4,5,'ch')});
 add('空の気球',11,11,(s,b,wall)=>{for(let y=6;y<17;y++)for(let x=0;x<11;x++)for(let z=0;z<11;z++){const q=Math.hypot(x-5,(y-11.5)*(y<11?.82:1),z-5);if(q<5.3&&q>=4)s(x,y,z,['re','ww','ye','ww'][Math.floor((Math.atan2(z-5,x-5)+Math.PI)/(Math.PI/4))%4])}wall(4,2,4,6,3,6,'pl');b(4,1,4,6,1,6,'pl');for(const x of[4,6])for(const z of[4,6])b(x,4,z,x,7,z,'lo');s(5,6,5,'ch');s(5,3,6,0)});
 {const g=BP[11],m={[P1.ka]:P1.au,[P1.lo]:P1.re};BP.push({...g,n:'金の天守閣',c:g.c.map(q=>[q[0],q[1],q[2],m[q[3]]||q[3]])})}
 add('りゅうの像',15,9,(s,b)=>{b(1,0,1,13,0,7,'st');b(3,1,2,11,1,6,'st');const pt=[[3,2,4],[4,3,5],[6,3,6],[8,4,5],[9,5,4],[8,6,3],[6,7,3],[5,8,4],[6,9,5],[8,10,5],[9,11,5]];for(let i=0;i<pt.length-1;i++)for(let t=0;t<1;t+=.2){const[x,y,z]=pt[i].map((v,j)=>Math.round(v+(pt[i+1][j]-v)*t));b(x,y,z,x+1,y+1,z,'gr');s(x,y,z,'ye')}b(8,11,4,11,13,6,'gr');b(12,11,4,13,11,6,'gr');b(12,12,4,13,12,6,'re');for(const z of[4,6]){s(11,13,z,'ww');b(9,14,z,9,15,z,'au');s(8,13,z,'re')}s(13,13,5,'gr');s(2,2,4,'re');s(1,3,4,'re');s(4,2,6,'cr')});
 add('にじの大橋',7,25,(s,b)=>{const c=['re','ye','gr','bl','bl'];for(let z=0;z<25;z++){const y=Math.min(5,Math.floor(Math.min(z,24-z)*.7));for(let x=1;x<6;x++)s(x,y,z,c[x-1]);for(const x of[0,6]){s(x,y,z,'ww');s(x,y+1,z,'ww')}if(z%6===0)for(const x of[0,6])s(x,y+2,z,z===12?'cr':'ch')}},1);
 /* ---- 島のお宝 ---- */
 add('やしの小屋',11,8,(s,b,wall,posts)=>{b(0,0,1,6,0,7,'pl');posts(0,1,1,6,3,7,'lo');b(0,4,0,7,4,7,'lf');b(1,5,1,5,5,6,'lf');b(2,6,2,4,6,5,'lf');b(0,1,1,0,1,7,'pl');b(1,1,1,5,1,1,'pl');b(1,1,3,2,1,4,'ta');s(3,1,4,'lo');s(5,1,2,'la');for(let y=0;y<7;y++)s(9,y,4,'lo');s(9,7,4,'lf');for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]]){s(9+x,7,4+z,'lf');if(x<1){s(9+x*2,7,4+z*2,'lf');s(9+x*2,6,4+z*2,'lf')}}s(8,0,7,'fl');s(10,0,6,'fl')},1);
 add('岩の巨人',11,9,(s,b)=>{b(0,0,0,10,0,8,'st');b(2,1,2,4,2,7,'st');b(6,1,2,8,2,7,'st');b(2,3,1,8,8,4,'st');b(3,4,5,7,7,5,'st');b(0,4,2,1,8,4,'st');b(9,4,2,10,8,4,'st');b(0,3,2,1,3,6,'st');b(9,3,2,10,3,6,'st');b(3,9,1,7,13,5,'st');b(3,12,5,7,12,6,'st');b(5,10,6,5,11,6,'st');s(4,11,5,'cr');s(6,11,5,'cr');b(4,9,5,6,9,5,'bk');s(5,6,5,'cr');b(3,14,1,7,14,4,'lf');s(2,9,2,'lf');s(8,9,3,'lf');s(9,9,3,'fl');b(1,1,1,1,1,1,'lf')});
 add('宝船',11,23,(s,b)=>{for(let z=0;z<23;z++){const q=z<6?Math.min(4,1+Math.floor(z*.7)):z>20?3:4,up=z<3?3-z:z>18?1:0;b(5-q+1,0,z,5+q-1,0,z,'lo');b(5-q,1,z,5+q,1,z,'pl');for(const x of[5-q,5+q]){b(x,2,z,x,2+up,z,'pl');s(x,3+up,z,z%2?'re':'au')}}b(5,1,0,5,5,0,'lo');s(5,6,0,'au');b(5,2,10,5,17,10,'lo');for(let y=7;y<16;y++)for(let x=1;x<10;x++)s(x,y,9,y===7||y===15?'re':Math.hypot(x-5,y-11)<2.3?'au':'ww');b(0,16,9,10,16,9,'lo');s(5,18,10,'re');s(5,18,11,'re');for(let z=12;z<16;z++)for(let x=3;x<8;x++){const h=3-Math.abs(x-5)-Math.floor(Math.abs(z-13.5));if(h>0)b(x,2,z,x,1+h,z,(x+z)%3?'au':'cr')}b(2,2,17,8,4,21,'wh');b(3,2,18,7,4,20,0);b(5,2,17,5,3,17,0);for(const x of[2,8])s(x,3,19,'sh');b(1,5,16,9,5,22,'ka');b(2,6,17,8,6,21,'ka');b(4,7,19,6,7,19,'au');for(const x of[2,8])s(x,4,16,'ch')});
}
/* もらえる順番：小さいもの・中くらい・大きいものを、まぜこぜに */
const BIGN=i=>{const b=BP[i],v=b.w*b.d*b.h;return v<260?0:v<1500?1:2},BORD=(()=>{const g=[[],[],[]],o=[];BP.forEach((_,i)=>i<59&&g[BIGN(i)].push(i));let t=0;const pat=[0,1,0,0,1,2,0,1,1,2];while(g.some(l=>l.length)){const k=pat[t++%pat.length],l=g[k].length?g[k]:g.find(l=>l.length);o.push(l.shift())}return[0,...o.filter(i=>i!==0)]})(),bpPic=[];
/* 色（ドット絵の平均）・見えている面 */
const avg=l=>{const d=layers[l],c=[0,0,0];let n=0;for(let i=0;i<1024;i+=4)if(d[i+3]>60){n++;for(let k=0;k<3;k++)c[k]+=d[i+k]/255}return c.map(v=>v/Math.max(1,n))},hue=[];
const hueOf=v=>hue[v]||(hue[v]={t:avg(BL[v].t),s:avg(BL[v].s)});
function spun(b,r){let c=b.c,w1=b.w,d1=b.d;for(let i=0;i<r%4;i++){const D=d1;c=c.map(([x,y,z,v])=>[D-1-z,y,x,v]);[w1,d1]=[d1,w1]}return{c,w:w1,d:d1,h:b.h}}
const shell=c=>{const m=new Set(c.map(q=>q[0]+','+q[1]+','+q[2])),o=[];for(const[x,y,z,v]of c)FACE.forEach((f,i)=>{if(!m.has((x+f[0][0])+','+(y+f[0][1])+','+(z+f[0][2])))o.push([x,y,z,i,f[0][1]>0?hueOf(v).t:hueOf(v).s])});return o};
/* 設計図の絵 */
function bpIcon(i,dark,px=96){if(!dark&&px===96&&bpPic[i])return bpPic[i];const b=BP[i],c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=px;const s=Math.min(px*.94/((b.w+b.d)*.87),px*.94/(b.h+1.2+(b.w+b.d)*.45)),cx=px/2+(b.d-b.w)*.435*s,by=px*.97-(b.w+b.d)*.45*s,at=(x,y,z)=>[cx+(x-z)*.87*s,by+(x+z)*.45*s-y*s];
 const f=(p,q)=>{g.fillStyle=q;g.strokeStyle=q;g.lineWidth=.6;g.beginPath();p.forEach((e,i)=>g[i?'lineTo':'moveTo'](...e));g.closePath();g.fill();g.stroke()},col=(q,k)=>dark?`rgb(${[38,52,104].map(v=>v*k|0)})`:`rgb(${q.map(v=>v*k*255|0)})`;
 for(const[x,y,z,v]of[...b.c].sort((p,q)=>p[0]+p[1]+p[2]-q[0]-q[1]-q[2])){const h=hueOf(v);f([at(x,y+1,z),at(x+1,y+1,z),at(x+1,y+1,z+1),at(x,y+1,z+1)],col(h.t,1.06));f([at(x,y+1,z+1),at(x+1,y+1,z+1),at(x+1,y,z+1),at(x,y,z+1)],col(h.s,.9));f([at(x+1,y+1,z),at(x+1,y+1,z+1),at(x+1,y,z+1),at(x+1,y,z)],col(h.s,.7))}if(!dark&&px===96)bpPic[i]=c;return c}
/* 建てる場所をえらぶ */
let plan=null,raise=null;
function planStart(i){if(!walk)return;fishBye();funOut();if(walk.ride)getOff();tapSet('');pickBlock(false);if(!walk.z0)walk.z0=walk.zoom;walk.zoom=Math.max(walk.zoom,Math.min(22,9+Math.max(BP[i].w,BP[i].d,BP[i].h)*.62));plan={i,r:0,y:null,key:''};document.body.classList.add('planning');brief('歩いて場所をきめて「ここに建てる」',3600);wake()}
const zoomBack=()=>{if(walk?.z0){walk.zoom=walk.z0;walk.z0=0}};
function planEnd(keep){if(!plan)return;plan=null;if(keep!==1)zoomBack();document.body.classList.remove('planning');wake()}
const tame=v=>!v||natural(v)||isW(v)||v===FLOWER||v===7||v===SPROUT||v===SAKURA;
function planAt(){const k=walk,q=plan,s=Math.sin(hero.yaw),c=Math.cos(hero.yaw),f=Math.abs(s)>Math.abs(c)?[Math.sign(s),0]:[0,Math.sign(c)||1],hx=Math.floor(k.p[0]),hz=Math.floor(k.p[2]);if(k.ground||k.wet||q.y===null)q.y=Math.floor(k.p[1]+.02)-1;
 const n0=[[0,1],[-1,0],[0,-1],[1,0]].findIndex(e=>e[0]===-f[0]&&e[1]===-f[1]),r=(n0+q.r)%4,key=[hx,hz,q.y,f,r].join();if(key===q.key)return q;q.key=key;if(q.sr!==r){q.b=spun(BP[q.i],r);q.f=shell(q.b.c);q.sr=r}
 const st=(h,e,n)=>e>0?h+2:e<0?h-1-n:h-(n>>1),b=q.b;q.o=[st(hx,f[0],b.w),q.y,st(hz,f[1],b.d)];q.list=null;q.why='';const[X,Y,Z]=q.o,open=BP[q.i].open;
 if(X<1||Z<1||X+b.w>=W||Z+b.d>=W||Y<1||Y+b.h>=H-1){q.why='ここは、世界のはしっこだよ';return q}
 const m=new Map(),put=(x,y,z,v)=>{const i=ix(x,y,z);m.set(i,[i,w[i],v])},trees=new Set(),chk=(x,y,z)=>{const v=get(x,y,z);if(tame(v))return true;const i=ix(x,y,z);if(trees.has(i))return true;if(v===9){const t=treeAt([x,y,z]);if(t){for(const e of t.cells){trees.add(ix(e[0],e[1],e[2]));put(e[0],e[1],e[2],0)}return true}}return false};
 const bad=()=>{q.why='建てた物があるから、ここには建てられないよ';return q};
 if(!open)for(let y=1;y<=b.h;y++)for(let z=0;z<b.d;z++)for(let x=0;x<b.w;x++){if(!chk(X+x,Y+y,Z+z))return bad();if(get(X+x,Y+y,Z+z))put(X+x,Y+y,Z+z,0)}
 const bot=new Map();for(const[x,y,z,v]of b.c){if(!chk(X+x,Y+y,Z+z))return bad();put(X+x,Y+y,Z+z,v);const e=x+','+z;if(!bot.has(e)||bot.get(e)>y)bot.set(e,y)}
 if(!open)for(const[e,y0]of bot){if(y0>1)continue;const[x,z]=e.split(',').map(Number);for(let y=Y+y0-1,n=0;y>0&&n<7;y--,n++){if(solid[get(X+x,y,Z+z)])break;put(X+x,y,Z+z,4)}}
 q.list=[...m.values()].filter(e=>e[1]!==e[2]);return q}
function planBuild(){if(!plan)return;const q=planAt();if(!q.list){heroSay('ここには建てられぬ…',1.6);return brief(q.why,2600)}const[X,Y,Z]=q.o,b=q.b,name=BP[q.i].n;planEnd(1);if(calm)zoomBack();
 for(const r of folk)if(r.p[0]>X-1&&r.p[0]<X+b.w+1&&r.p[2]>Z-1&&r.p[2]<Z+b.d+1){let to=null;const hx=Math.floor(walk.p[0]),hz=Math.floor(walk.p[2]);for(let d=1;d<9&&!to;d++)for(let a=-d;a<=d&&!to;a++)for(let c=-d;c<=d&&!to;c++)for(const e of[0,1,-1]){const x=hx+a,z=hz+c,y=Y+1+e;if(x>=X-1&&x<=X+b.w&&z>=Z-1&&z<=Z+b.d)continue;if(can(r,x,y,z)&&!taken(r,x,z)){to=[x,y,z];break}}if(to){[r.x,r.y,r.z]=to;r.p=[to[0]+.5,to[1],to[2]+.5];r.path=[];r.mv=null;r.use=r.go=null;r.st='idle';r.tm=1}}
 undoS.push(q.list);if(undoS.length>150)undoS.shift();redoS=[];const ly=new Map();if(!calm)for(const[i,,n]of q.list)if(n){const y=i/(W*W)|0;if(!ly.has(y))ly.set(y,[]);ly.get(y).push(i);hidden.add(i)}
 apply(q.list);raise=calm?null:{l:[...ly].sort((a,b)=>a[0]-b[0]),t:.05,n:0,name,c:[X+b.w/2,Y+b.h/2,Z+b.d/2],w:b.w,d:b.d};if(calm)brief(`「${name}」ができたよ！`,2600);heroSay('いざ、建てるでござる！',1.6);wakeAudio()}
function raiseTick(dt){if((raise.t-=dt)>0)return;raise.t=Math.max(.07,.16-raise.l.length*.004);const e=raise.l.shift(),a=raise;if(e){for(const i of e[1]){hidden.delete(i);mark(i%W,(i/W|0)%W)}shadowDirty=true;a.n++;for(let k=0;k<8&&bits.length<150;k++){const i=e[1][Math.random()*e[1].length|0];bits.push({p:[i%W+.5,e[0]+.6,((i/W|0)%W)+.5],v:[(Math.random()-.5)*4,2+Math.random()*2,(Math.random()-.5)*4],c:[1,.95,.8],l:.4,s:.07,mist:1})}if(!mute&&ac&&nb){tone(300*Math.pow(1.06,a.n),.1,.09,'triangle',240);hiss(1500,1.5,.1,.05,'bandpass')}}
 if(!raise.l.length){raise=null;setTimeout(()=>{if(!plan&&!raise)zoomBack()},1400);for(let k=0;k<34;k++)bits.push({p:[a.c[0]+(Math.random()-.5)*a.w,a.c[1]+2,a.c[2]+(Math.random()-.5)*a.d],v:[(Math.random()-.5)*5,4+Math.random()*4,(Math.random()-.5)*5],c:[[1,.83,.3],[1,.5,.6],[.5,.9,1],[.7,1,.6]][k%4],l:1.1,s:.09,g:9,lit:1});if(!mute&&ac&&nb)[523,659,784,1047,1319].forEach((f,i)=>tone(f,.11,.3,'triangle',f,i*.09));brief(`「${a.name}」ができたよ！`,2800);heroSay('みごとな出来でござる！',2)}}
function drawPlan(){const q=planAt(),[X,Y,Z]=q.o,ok=!!q.list,al=.8+(calm?0:.08*Math.sin(clock*4));gl.depthMask(true);for(const[x,y,z,f,c]of q.f){const e=FACE[f][1],s=SH[f],C=ok?c.map(v=>(v*.72+.24)*s):[(.75+c[0]*.25)*s,c[1]*.35*s,c[2]*.35*s];for(const i of[0,1,2,0,2,3])dyn.push(X+x+(e[i*3]?1.002:-.002),Y+y+(e[i*3+1]?1.002:-.002),Z+z+(e[i*3+2]?1.002:-.002),C[0],C[1],C[2],al)}flush();gl.depthMask(false)}
/* ---------- 住人のおねがい ---------- */
let ask={n:0,act:[],got:[]},askT=6,askNow=null,askWon=null;
const askKeys=[...Object.keys(ITEM),...BKEYS.map(k=>'m'+k)];
const askOk=o=>{const r={n:0,act:[],got:[]};if(!o||typeof o!=='object')return r;r.n=Math.max(0,Math.min(99999,o.n|0));for(const i of Array.isArray(o.got)?o.got:[])if(BP[i]&&!r.got.includes(i))r.got.push(i);for(const q of Array.isArray(o.act)?o.act:[])if(q&&Object.hasOwn(FOLK,q.k)&&askKeys.includes(q.i)&&q.q>0&&q.q<100&&r.act.length<3&&(q.b>=0?BP[q.b]&&!r.got.includes(q.b)&&!r.act.some(e=>e.b===q.b):askKeys.includes(q.r?.[0])&&q.r[1]>0&&q.r[1]<50))r.act.push({k:q.k,i:q.i,q:q.q|0,s:q.s|0,b:q.b>=0?q.b|0:-1,r:q.b>=0?null:[q.r[0],q.r[1]|0]});return r};
const askData=()=>({n:ask.n,got:ask.got,act:ask.act.map(({k,i,q,s,b,r})=>({k,i,q,s,b,r}))}),saveAsk=()=>store('ask',JSON.stringify(askData()));
try{ask=askOk(JSON.parse(load('ask')))}catch{}
const WHY={coco:['南の島の くだものを 食べてみたいな！','ヤシの実って どんな味？'],yaki:['いい においが 食べたいな。'],tama:['おべんとうに いれたいの。'],dango:['お月見を したいんだ。','おだんご、だいすき！'],hot:['ねむれなくて…。','からだを あたためたいな。'],sushi:['きょうは お祝いなの！'],pudd:['ぷるぷるの あまいのが 食べたい！'],bento:['ピクニックに 行くんだ！'],cake:['たんじょうびの おいわいを するの！'],egg:['オムレツを 作りたいの。','ひよこに 見せてあげたいな。'],milk:['せが のびたいんだ！','おふろあがりに のみたいな。'],fish:['ばんごはんは お魚が いいな。','ねこが まっているの。'],wood:['新しい いすを作りたいの。','まきが たりなくなっちゃった。','かきねを なおしたいんだ。'],stone:['庭に 石の道を作りたいな。','かまどを作ろうと思って。'],rice:['おもちを つきたいんだ。','おかゆが 食べたいな。'],oni:['おなかが ぺこぺこなの…。','おべんとうに もっていきたいな。'],cry:['きらきらした物が 大すきなの。','まどべに かざりたいな。'],dia:['ともだちに おくりものを したいんだ。','ひとめでいいから、見てみたいな。'],['m'+CHEST]:['お部屋が ちらかっちゃって…。'],['m'+CLAMP]:['夜になると 暗くて こわいんだ。','本を読む 明かりがほしいな。'],['m'+CFLOW]:['お花を かざりたいの。','げんかんを かわいくしたいな。'],['m'+CGLASS]:['まどを きれいにしたいな。'],['m'+MBOX]:['ねる前に 音楽を ききたいな。']};
const HOW={coco:'舟で「やしの島」へ 行って、ヤシの木から とろう',yaki:'たき火の そばで「りょうりする」',tama:'たき火の そばで「りょうりする」',dango:'たき火の そばで「りょうりする」',hot:'たき火の そばで「りょうりする」',sushi:'たき火の そばで「りょうりする」',pudd:'たき火の そばで「りょうりする」',bento:'たき火の そばで「りょうりする」',cake:'たき火の そばで「りょうりする」',egg:'「まきばの小屋」の にわとりから もらおう',milk:'「まきばの小屋」の うしから もらおう',fish:'「つりざお」を作って、池・川・海で つろう',wood:'木をこわすと 手に入るよ',stone:'石をほると 手に入るよ',rice:'「いねのたね」を土にうえて、金色になったら「かりとる」',oni:'お米を持って、たき火の そばで「りょうりする」',cry:'洞くつの 水色に光る石から とれるよ',dia:'洞くつの おくに かくれているよ'},howOf=k=>HOW[k]||'作業台で 作れるよ';
const haveOf=k=>k in ITEM?own(k):avail(+k.slice(1))+inBox(k);
function takeOf(k,n){if(k in ITEM)pay({[k]:n});else{let a=n-Math.min(n,avail(+k.slice(1)));for(const i in chests){if(!a)break;const b=Math.min(a,chests[i][k]||0);if(b){chests[i][k]-=b;if(!chests[i][k])delete chests[i][k];a-=b}}bag[k]-=n;saveBox()}saveBag()}
const askOf=r=>r&&ask.act.find(q=>q.o===r);
function newAsk(){const a=ask.act,free=folk.filter(r=>!askOf(r)&&!a.some(q=>q.k===r.k));if(!free.length)return null;const at=walk?walk.p:cam.t,o=free.map(r=>[Math.hypot(r.p[0]-at[0],r.p[2]-at[2])+Math.random()*30,r]).sort((p,q)=>p[0]-q[0])[0][1],L=ask.n+a.length;
 const T0=[['wood',5],['stone',8],['wood',8],['rice',2],['oni',1]],T1=[['oni',2],['cry',3],['wood',15],['stone',30],['m'+CFLOW,3],['m'+CLAMP,1],['rice',6]],T2=[['m'+CGLASS,4],['m'+MBOX,1],['dia',1],['m'+CLAMP,3],['cry',8],['oni',4],['m'+CHEST,1],['dia',2],['m'+CFLOW,6]],XX=(bag.rod&&(T1.push(['fish',2],['fish',3]),T2.push(['fish',5],['yaki',2],['sushi',2])),stock.length&&(T1.push(['egg',1],['milk',1]),T2.push(['egg',3],['milk',2],['tama',2],['pudd',1],['hot',2])),T1.push(['dango',3]),bag.rod&&stock.length&&T2.push(['bento',1],['cake',1]),isleSeen.has(0)&&(T1.push(['coco',2]),T2.push(['coco',4])),0),left=BORD.filter(j=>!ask.got.includes(j)&&!a.some(e=>e.b===j)),b=left.length&&(a.filter(e=>e.b>=0).length<2)?left[0]:-1,z=b>=0?BIGN(b):1,pool=(L<3?T0:L<7&&z>1||z===1&&L<16?T1:z?T2:[...T0,...T1]).filter(e=>!a.some(q=>q.i===e[0])),[i,q]=pool[Math.random()*pool.length|0];
 const rw=[['cry',4],['dia',1],['m'+CFLOW,3],['m'+CLAMP,2],['oni',3],['cry',6]].filter(e=>e[0]!==i);
 const n={k:o.k,i,q,s:Math.random()*WHY[i].length|0,b,r:b>=0?null:rw[Math.random()*rw.length|0],o};a.push(n);saveAsk();return n}
function askTick(dt){if(titleOn)return;let ch=false;for(const q of ask.act)if(!q.o||!folk.includes(q.o)){q.o=folk.find(r=>r.k===q.k&&!ask.act.some(z=>z!==q&&z.o===r))||null;if(!q.o)q.gone=ch=true}if(ch){ask.act=ask.act.filter(q=>!q.gone);saveAsk()}
 if((askT-=dt)>0)return;askT=ask.act.length?26:5;if(ask.act.length>=Math.min(3,folk.length))return;const q=newAsk();if(q&&$('news').hidden)news(`${FOLK[q.k].n}が、おねがいが あるみたい`,q.k,q.o.p)}
/* 頭の上の「！」。持っているときは緑の「○」 */
function drawAsk(){if(!walk)return;for(const q of ask.act){const r=q.o;if(!r||r.p[1]>=cut||!inView(r.p[0],r.p[1]+2,r.p[2],1.5)||Math.hypot(r.p[0]-eye[0],r.p[2]-eye[2])>80)continue;const ok=haveOf(q.i)>=q.q,y=r.p[1]+(FOLK[r.k].small?1.35:1.95)+(calm?0:Math.sin(clock*3+r.p[0])*.09),a=cam.yaw,u=[Math.cos(a),0,-Math.sin(a)],f=[Math.sin(a),0,Math.cos(a)],B=(x,b,h,v,t,c)=>obox([r.p[0]+u[0]*x+f[0]*t,y+b,r.p[2]+u[2]*x+f[2]*t],[u,[0,1,0],f],[h,v,.05],c);
  if(ok){const g=[.45,1,.4],d=[.1,.3,.14];B(0,.3,.3,.3,-.06,d);B(0,.46,.2,.07,0,g);B(0,.14,.2,.07,0,g);B(-.2,.3,.07,.16,0,g);B(.2,.3,.07,.16,0,g)}else{const g=[1,.86,.25],d=[.32,.17,.06];B(0,.42,.15,.3,-.06,d);B(0,.02,.15,.13,-.06,d);B(0,.42,.09,.24,0,g);B(0,.02,.09,.08,0,g)}}}
const rwName=q=>q.b>=0?'なにかの 設計図':`${boxName(q.r[0])} ×${q.r[1]}`,rwIcon=q=>q.b>=0?bpIcon(q.b,true):boxIcon(q.r[0]);
const box1=(ic,t,cls)=>{const d=document.createElement('div'),s=document.createElement('span');d.className='asr '+(cls||'');s.textContent=t;d.append(ic,s);return d};
function openAsk(q){askNow=q;askWon=null;const n=haveOf(q.i),ok=n>=q.q;$('askh').replaceChildren(icon(q.k));$('askn').textContent=FOLK[q.k].n;$('askt').textContent=`${WHY[q.i][q.s%WHY[q.i].length]}「${boxName(q.i)}」を ${q.q}こ、もってきてくれる？`;
 $('askb').replaceChildren(box1(boxIcon(q.i),`${boxName(q.i)}　${Math.min(n,9999)} / ${q.q}`,ok?'ok':'bad'),Object.assign(document.createElement('h3'),{textContent:'お礼'}),box1(rwIcon(q),rwName(q)));if(!ok){const p=document.createElement('p');p.textContent=howOf(q.i);$('askb').firstChild.after(p)}
 $('askgo').textContent=ok?'わたす':`あと ${q.q-n}こ`;$('askgo').disabled=!ok;$('askx').textContent='またあとで';$('ask').classList.remove('won');if(!$('ask').open)$('ask').showModal();$('ask').scrollTop=0}
function askGo(){if(askWon!=null){const b=askWon;$('ask').close();if(b>=0)planStart(b);return}const q=askNow;if(!q||!ask.act.includes(q)||haveOf(q.i)<q.q)return;takeOf(q.i,q.q);ask.act=ask.act.filter(e=>e!==q);ask.n++;askT=14;askWon=q.b;
 if(q.b>=0)ask.got.push(q.b);else if(q.r[0]in ITEM)gain(q.r[0],q.r[1]);else{bag[q.r[0]]+=q.r[1];saveBag()}saveAsk();sync();const r=q.o;if(r){r.jump=.5;say(r,'ありがとう！',4);if(!calm)for(let i=0;i<26;i++)bits.push({p:[r.p[0],r.p[1]+1.4,r.p[2]],v:[(Math.random()-.5)*4,3+Math.random()*3,(Math.random()-.5)*4],c:[[1,.83,.3],[1,.5,.6],[.5,.9,1]][i%3],l:1,s:.07,g:9,lit:1})}
 if(!mute&&ac&&nb)[659,784,988,1319,1568].forEach((f,i)=>tone(f,.1,.3,'triangle',f,i*.1));$('askt').textContent='わあ、ありがとう！ これは お礼だよ。';const c=q.b>=0?bpIcon(q.b,false,220):boxIcon(q.r[0]);c.className='prize';$('askb').replaceChildren(c,Object.assign(document.createElement('h3'),{className:'big',textContent:q.b>=0?`設計図「${BP[q.b].n}」`:rwName(q)}));
 if(q.b>=0){const p=document.createElement('p');p.textContent='何度でも建てられるよ。「もちもの」から いつでも使えるよ。';$('askb').append(p)}$('ask').classList.add('won');$('askgo').hidden=q.b<0;$('askgo').disabled=false;$('askgo').textContent='いま建てる';$('askx').textContent=q.b>=0?'あとで':'とじる'}
function openAsks(){const l=$('asksl');l.replaceChildren();$('asksp').textContent=ask.act.length?'頭の上に「！」が出ている住人だよ。':'いまは、おねがいが ないみたい。少し待ってみてね。';for(const q of ask.act){const r=q.o;if(!r)continue;const d=document.createElement('div'),x=document.createElement('div'),b=document.createElement('button'),h=document.createElement('b'),m=document.createElement('small'),n=haveOf(q.i);d.className='rec'+(n>=q.q?' ok':'');h.textContent=FOLK[q.k].n;m.textContent=`${boxName(q.i)} ${Math.min(n,9999)}/${q.q}　→　${rwName(q)}`;x.append(h,m);if(walk){const e=document.createElement('small');e.textContent=`ここから ${Math.round(Math.hypot(r.p[0]-walk.p[0],r.p[2]-walk.p[2]))}マス`;x.append(e)}b.textContent='そっちを向く';b.onclick=()=>{$('asks').close();if(walk)cam.yaw=Math.atan2(walk.p[0]-r.p[0],walk.p[2]-r.p[2]);else fly=[r.p[0],16,r.p[2]];wake()};d.append(icon(q.k),x,b);l.append(d)}
 $('askc').textContent=`おねがい ${ask.n}回　設計図 ${ask.got.filter(i=>i<59).length} / 59`;$('asks').showModal()}
/* ---------- 建物が動きだす ---------- */
/* 席：[x,高さ,z,向きx,向きz]。座標は設計図の中の場所（正面が z の大きいほう） */
const SEAT=(l,y,fx,fz)=>l.map(([x,z])=>[x+.5,y,z+.5,fx,fz]);
const FUN={
 5:{t:'お茶をのむ',sit:1,prop:'tea',seat:SEAT([[2,7.1],[3,7.1],[7,7.1],[8,7.1]],1.84,0,1),say:['お茶が おいしい〜','おだんご、もう一本！','ほっとするね'],T:14},
 8:{t:'おふろに はいる',prop:'towel',seat:[...SEAT([[4,3.6],[6,3.6]],-.22,0,1),...SEAT([[3.6,5.5],[6.4,5.5]],-.22,0,1)],say:['いい湯だな〜','ぽかぽか…','ごくらく、ごくらく'],T:18},
 16:{t:'すわる',sit:1,seat:SEAT([[.4,1.1],[2.6,1.1]],1.84,0,1),say:['ひとやすみ','いい ながめだね'],T:12},
 28:{t:'すわって あたたまる',sit:1,prop:'dango',seat:[[3.5,1.84,.6,0,1],[2.5,1.84,.6,0,1],[.6,1.84,3.5,1,0],[6.4,1.84,3.5,-1,0]],say:['あったかいね','おだんご、やけたかな','ぱちぱち いってる'],T:16},
 3:{t:'すわって お花見',sit:1,prop:'oni',seat:[[6.5,.86,2.5,1,1],[7.5,.86,6.5,0,-1],[9.2,.86,5.5,-1,0],[6,.86,4.7,1,0]],say:['お花が きれい…','お花見って たのしいね','おべんとう、おいしい！'],T:18},
 7:{t:'すわる',sit:1,prop:'tea',seat:[[3.5,1.84,1.6,0,1],[5.5,1.84,1.6,0,1],[1.6,1.84,4.5,1,0],[7.4,1.84,4.5,-1,0]],say:['すずしい〜','ひとやすみ、ひとやすみ'],T:14},
 37:{t:'すわって あたたまる',sit:1,prop:'tea',seat:[[3.9,.86,3.9,0,1],[5.4,.86,4.2,0,1]],say:['なかは あったかいね','おもち、たべたいな'],T:14},
 32:{t:'',seat:[[4.5,1,8.4,0,-1],[.5,1,4.5,1,0],[8.5,1,4.5,-1,0]],say:['水が きらきらしてる','すずしいね〜','きれい…'],T:9},
 40:{t:'',seat:[[.7,1,.7,1,1],[8.3,1,8.3,-1,-1],[.7,1,8.3,1,-1]],say:['おいしそう…！','たべちゃ だめ？','ろうそくが いっぱい！'],T:9},
 22:{t:'',work:1,seat:[[3.5,2,3.4,-1,-1],[1.5,2,3.5,1,-1]],say:['お城を つくるんだ！','すなあそび、だいすき'],T:12},
 46:{t:'おまいりする',pray:1,seat:[[7.5,2,7.6,0,-1],[6.4,2,7.6,0,-1],[8.6,2,7.6,0,-1]],say:['ぱん、ぱん','よいことが ありますように','ありがとうございます'],T:6.5},
 1:{t:'',seat:[[4.5,1,2.4,0,-1]],say:['りっぱな鳥居だね','ぺこり'],pray:1,T:5},
 30:{t:'すべる',slide:1,seat:[[2.5,0,1,0,1]],say:['わーい！','もう一回！','しゅーっ！'],T:4},
 44:{t:'かんらん車に のる',wheel:1,seat:Array.from({length:8},(_,s)=>[0,0,0,0,1]),say:['たかーい！','町が ぜんぶ見える！','わあ、いい ながめ'],T:26},
 34:{mill:1,seat:[]},35:{beam:1,seat:[]},41:{rocket:1,seat:[]}};
FUN[54]=FUN[5];
let funs=[],launch=null,funAng=0;
const funSp=new Map(),spunOf=(i,r)=>{const k=i*4+r;let b=funSp.get(k);if(!b)funSp.set(k,b=spun(BP[i],r));return b};
/* 設計図の中の点・向きを、世界の場所になおす */
function funAt(a,x,z){let d=BP[a.i].d,q=BP[a.i].w;for(let n=0;n<a.r;n++){[x,z]=[d-z,x];[d,q]=[q,d]}return[a.o[0]+x,a.o[2]+z]}
const funDir=(a,x,z)=>{for(let n=0;n<a.r;n++)[x,z]=[-z,x];return[x,z]};
/* 世界の中から、設計図どおりの建物をさがす（自分で同じ形に建ててもOK） */
function scanFun(){const cnt=new Int32Array(256);{const z4=new Uint32Array(w.buffer,0,N>>2);for(let j4=0;j4<z4.length;j4++)if(z4[j4])for(let i=j4*4,e4=i+4;i<e4;i++)cnt[w[i]]++}const jobs=[],need=new Map();
 for(const s in FUN){const i=+s,b=BP[i];if(!b)continue;let id=0;for(const c of b.c)if(!id||cnt[c[3]]<cnt[id])id=c[3];if(!cnt[id])continue;jobs.push([i,id]);need.set(id,[])}
 if(need.size){const ok=new Uint8Array(256);for(const k of need.keys())ok[k]=1;{const z4=new Uint32Array(w.buffer,0,N>>2);for(let j4=0;j4<z4.length;j4++)if(z4[j4])for(let i=j4*4,e4=i+4;i<e4;i++)if(ok[w[i]])need.get(w[i]).push(i)}}
 const out=[];for(const[i,id]of jobs)for(let r=0;r<4;r++){const b=spunOf(i,r),c0=b.c.find(c=>c[3]===id),max=b.c.length*.06;for(const j of need.get(id)){const X=j%W-c0[0],Z=(j/W|0)%W-c0[2],Y=(j/(W*W)|0)-c0[1];if(X<0||Z<0||Y<0||X+b.w>W||Z+b.d>W||Y+b.h>=H||out.some(a=>a.i===i&&a.o[0]===X&&a.o[1]===Y&&a.o[2]===Z))continue;let bad=0;for(const[x,y,z,v]of b.c){const q=get(X+x,Y+y,Z+z);if(q!==v&&!(isW(q)&&isW(v))&&!(v===1&&q===2)&&++bad>max)break}
   if(bad>max)continue;const old=funs.find(a=>a.i===i&&a.r===r&&a.o[0]===X&&a.o[1]===Y&&a.o[2]===Z);out.push(old||{i,r,o:[X,Y,Z],who:[],c:[X+b.w/2,Y,Z+b.d/2]})}}
 for(const a of funs)if(!out.includes(a))a.gone=true;funs=out;if(launch&&launch.a.gone)launch=null;hideFun()}
function hideFun(){const n=new Set(),put=(a,x,y,z)=>{const[p,q]=funAt(a,x+.5,z+.5);n.add(ix(Math.floor(p),a.o[1]+y,Math.floor(q)))};if(!calm)for(const a of funs){const F=FUN[a.i],c=BP[a.i].c;a.spin=false;if(!F.wheel&&!F.mill&&launch?.a!==a)continue;const l=F.wheel?c.filter(q=>q[2]>0&&q[2]<4&&!(q[0]===8&&q[1]===9)):F.mill?c.filter(q=>q[2]===7&&!(q[0]===5&&q[1]===7)):c;
  if(!F.rocket&&l.some(q=>{const[x,z]=funAt(a,q[0]+.5,q[2]+.5);return get(Math.floor(x),a.o[1]+q[1],Math.floor(z))!==q[3]}))continue;a.spin=true;for(const q of l)put(a,q[0],q[1],q[2])}
 for(const i of n)if(!spinHid.has(i))mark(i%W,(i/W|0)%W);for(const i of spinHid)if(!n.has(i))mark(i%W,(i/W|0)%W);const ch=n.size!==spinHid.size;spinHid=n;if(ch)shadowDirty=true}
/* 席にいるときの、場所・向き・かっこう */
const WR=6.5,cabAt=(a,s)=>{const t=funAng+s*Math.PI/4,[x,z]=funAt(a,8.5+Math.cos(t)*WR,2.5);return[x,a.o[1]+9.5+Math.sin(t)*WR,z]};
function seatPose(a,s,t){const F=FUN[a.i];if(F.dance)return fes?fesPos({m:'dance',i:s}):{p:[...walk.p],yaw:0,st:'idle'};const q=F.seat[s],d=funDir(a,q[3],q[4]),yaw=Math.atan2(d[0],d[1]);if(F.wheel){const p=cabAt(a,s),e=funDir(a,0,1);return{p:[p[0],p[1]-.82,p[2]],yaw:Math.atan2(e[0],e[1]),st:'ride'}}
 if(F.slide){let y,z,st='idle';if(t<1.5){z=.55;y=1+t/1.5*4;st='climb'}else if(t<2){z=.55+(t-1.5)/.5*1.9;y=5}else{const k=Math.min(1,(t-2)/1.35),e=k*k*.6+k*.4;z=2.45+e*4.95;y=5.05-e*3.95;st='ride'}const[X,Z]=funAt(a,2.5,z);return{p:[X,a.o[1]+y,Z],yaw,st,done:t>3.5}}
 const[X,Z]=funAt(a,q[0],q[2]);return{p:[X,a.o[1]+q[1],Z],yaw,st:F.sit?'ride':F.work?'work':F.pray&&(t%2.4>.7&&t%2.4<1.3)?'ride':'idle'}}
const seatFree=(a,s)=>{const r=a.who[s];return!r||r!==hero&&(!folk.includes(r)||r.use?.a!==a&&r.go?.a!==a)||r===hero&&walk?.use?.a!==a};
/* 住人が、あそびに行く */
function funGo(r){if(!funs.length)return false;const l=funs.filter(a=>FUN[a.i].seat.length&&Math.hypot(a.c[0]-r.p[0],a.c[2]-r.p[2])<46);if(!l.length)return false;const a=one(l),F=FUN[a.i],o=F.seat.map((_,s)=>s).filter(s=>seatFree(a,s));if(!o.length)return false;const s=one(o),q=F.wheel?[8.5,0,4.6]:F.slide?[2.5,0,.2]:F.seat[s],[X,Z]=funAt(a,q[0],q[2]),y=a.o[1]+1,p=route(r,(x,h,z)=>Math.hypot(x+.5-X,z+.5-Z)<(F.wheel?3.6:3.1)&&Math.abs(h-y)<3,2600);if(!p)return false;r.path=p;r.go={a,s};a.who[s]=r;r.st='walk';return true}
function funStart(r){const g=r.go;r.go=null;const a=g.a,F=FUN[a.i];if(a.gone||Math.hypot(a.c[0]-r.p[0],a.c[2]-r.p[2])>16||r.mv)return false;const q=F.wheel?[8.5,0,4.6]:F.slide?[2.5,0,.2]:F.seat[g.s],[X,Z]=funAt(a,q[0],q[2]);if(Math.hypot(X-r.p[0],Z-r.p[2])>4.6)return false;
 if(F.wheel){/* 下に来たかごに乗る */let b=null;for(let s=0;s<8;s++)if((seatFree(a,s)||a.who[s]===r)&&(!b||cabAt(a,s)[1]<cabAt(a,b.s)[1]))b={s};if(!b)return false;a.who[g.s]=null;g.s=b.s;a.who[g.s]=r}
 r.use={a,s:g.s,t:0,T:F.T*(.7+Math.random()*.6),from:[...r.p],talk:1+Math.random()*2};return true}
function funUse(r,dt){const u=r.use,a=u.a,F=FUN[a.i],home=[r.x+.5,r.y,r.z+.5];u.t+=dt;if(u.out==null&&(a.gone||F.slide?a.gone||u.t-.45>3.5:u.t>u.T&&!(F.wheel&&cabAt(a,u.s)[1]>a.o[1]+4)))u.out=0;
 if(u.out!=null){if(!u.o0)u.o0=[...r.p];u.out+=dt/.5;const k=Math.min(1,u.out);r.st='idle';for(let i=0;i<3;i++)r.p[i]=u.o0[i]+(home[i]-u.o0[i])*k;r.p[1]+=Math.sin(k*Math.PI)*.5;if(k>=1){r.p=home;r.use=null;a.who[u.s]=null;r.tm=1+Math.random()*2;if(F.slide&&Math.random()<.6&&!a.gone&&seatFree(a,0)){a.who[0]=r;r.use={a,s:0,t:0,T:4,from:[...r.p],talk:9}}}return}
 const q=seatPose(a,u.s,Math.max(0,u.t-.45)),k=Math.min(1,u.t/.45);r.p=q.p.map((v,i)=>u.from[i]+(v-u.from[i])*k);if(k<1)r.p[1]+=Math.sin(k*Math.PI)*.45;r.yaw=q.yaw;r.st=k<1?'idle':q.st==='climb'?'work':q.st;if((u.talk-=dt)<0){u.talk=6+Math.random()*8;if(Math.random()<.75)say(r,one(F.say),2.6)}
 if(F.work&&!calm&&Math.random()<dt*5&&bits.length<130)bits.push({p:[r.p[0]+Math.sin(r.yaw)*.6,r.p[1]+.1,r.p[2]+Math.cos(r.yaw)*.6],v:[(Math.random()-.5)*2,2,(Math.random()-.5)*2],c:[.95,.85,.6],l:.5,s:.06})}
/* おすべり侍も、すわれる・入れる・乗れる */
function funNear(k){let b=null,bd=2.1;const x=k.p[0]+Math.sin(hero.yaw)*.6,z=k.p[2]+Math.cos(hero.yaw)*.6;for(const a of funs){if(Math.hypot(a.c[0]-x,a.c[2]-z)>13||Math.abs(a.o[1]+1.5-k.p[1])>2.6)continue;const F=FUN[a.i];if(F.rocket){const d=Math.hypot(a.c[0]-x,a.c[2]-z)-3.6;if(!launch&&d<bd){bd=d;b={a,s:-1,t:'ロケットを うちあげる'}}continue}if(!F.t)continue;
  if(F.wheel){const[X,Z]=funAt(a,8.5,4.2),d=Math.hypot(X-x,Z-z)-1.6;if(d<bd){let m=-1;for(let s=0;s<8;s++)if(seatFree(a,s)&&(m<0||cabAt(a,s)[1]<cabAt(a,m)[1]))m=s;if(m>=0){bd=d;b={a,s:m,t:F.t}}}continue}
  F.seat.forEach((q,s)=>{if(!seatFree(a,s))return;const[X,Z]=F.slide?funAt(a,2.5,.3):funAt(a,q[0],q[2]),d=Math.hypot(X-x,Z-z);if(d<bd){bd=d;b={a,s,t:F.t}}})}return b}
function funHero(n){if(n.s<0)return blast(n.a);const k=walk;k.use={a:n.a,s:n.s,t:0,from:[...k.p]};n.a.who[n.s]=hero;k.v=[0,0,0];k.sl=0;hero.slide=false;hero.mv=null;tapSet('');if(!mute&&ac&&nb)tone(520,.08,.12,'triangle',700);const F=FUN[n.a.i];brief(F.slide?'しゅーっ！':'スティックを倒すと、たちあがるよ',2200);if(F.wheel)heroSay('いざ、空のたびへ！',2);if(n.a.i===8)hit(SRC,0)}
function funOut(end){const k=walk,u=k?.use;if(!u)return;u.a.who[u.s]=null;k.use=null;hero.use=null;hero.st='idle';let to=u.from;if(end){const[X,Z]=funAt(u.a,2.5,8.4),y=u.a.o[1]+1;if(!bump(X,y,Z))to=[X,y,Z]}k.p=[...to];k.v=[0,0,0];k.ground=true}
function heroUse(k,dt,m){const u=k.use,a=u.a,F=FUN[a.i];u.t+=dt;if(a.gone)return funOut();const q=seatPose(a,u.s,Math.max(0,u.t-.35)),t=Math.min(1,u.t/.35);if(q.done){heroSay('お滑りいたした！',1.6);return funOut(true)}if(!F.slide&&u.t>.6&&(m>.45||k.jump>0)&&(!F.wheel||m>.8||k.jump>0)){k.jump=0;return funOut()}k.jump=0;
 hero.use=u;hero.p=q.p.map((v,i)=>u.from[i]+(v-u.from[i])*t);hero.yaw=q.yaw;hero.st=q.st==='climb'?'work':q.st;hero.ph+=dt;if(hero.el&&(hero.elT-=dt)<0)hush(hero);hero.x=Math.floor(hero.p[0]);hero.y=Math.max(0,Math.min(H-1,Math.floor(hero.p[1]+.4)));hero.z=Math.floor(hero.p[2]);
 const z=u.t|0;if(z!==u.z){u.z=z;if(z>2&&z%8===3&&F.say)heroSay(a.i===8?'ごくらくで ござる…':F.wheel?'ぜっけいで ござる！':F.pray?'ぱん、ぱん':one(F.say),2.4);if(z===6&&(a.i===8||F.prop==='tea')&&!(k.power>0)){k.power=30;brief('からだが ぽかぽか！ 30秒、足が速くなるよ',2600)}}
 ctxTick(k);k.moveT=1}
/* ロケット */
function blast(a){if(launch)return;launch={a,t:0,n:4,f:shell(spunOf(a.i,a.r).c)};wakeAudio();if(calm){launch=null;return brief('ロケットは、いまは お休み中',2000)}hideFun();wake()}
function blastTick(dt){const l=launch,o=l.a.o,c=l.a.c;l.t+=dt;const n=3-Math.floor(l.t);if(n!==l.n&&n>0){l.n=n;brief(`${n}…`,1000);if(!mute&&ac&&nb)tone(440,.12,.14,'square',440)}if(n<=0&&l.n>0){l.n=0;brief('はっしゃ！',1600);if(!mute&&ac&&nb){hiss(300,.6,.35,2.4,'lowpass');tone(880,.14,.5,'square',880)}for(const r of folk)if(Math.hypot(r.p[0]-c[0],r.p[2]-c[2])<26){r.jump=.5;if(Math.random()<.5)say(r,one(['いってらっしゃーい！','とんだー！','すごーい！']),3)}}
 const t=l.t-3;l.h=t<0?0:t<4.6?1.5*Math.pow(t,2.35):t<7?1e3:Math.max(0,54*Math.pow(1-Math.min(1,(t-7)/5),2));l.x=t<0&&l.t>1?(Math.random()-.5)*.07:0;const fire=t>-.6&&t<4.6||t>7&&t<11.8;if(fire&&l.h<70)for(let i=0;i<5&&bits.length<210;i++)bits.push({p:[c[0]+(Math.random()-.5)*2,o[1]+1+l.h,c[2]+(Math.random()-.5)*2],v:[(Math.random()-.5)*(l.h<3?9:2),-3-Math.random()*4,(Math.random()-.5)*(l.h<3?9:2)],c:i%3?[1,.65,.25]:[.9,.9,.92],l:.5+Math.random()*.6,s:.12+Math.random()*.14,g:i%3?0:-2,mist:1,lit:1});
 if(t>=12){launch=null;hideFun();brief('ロケットが かえってきたよ！',2200);hit(4,0);smoke([c[0],o[1]+1,c[2]])}}
/* まい時間の動き */
let mistT=0;
function funTick(dt){funAng+=dt*.2;if(launch)blastTick(dt);if(calm||(mistT-=dt)>0)return;mistT=.16;for(const a of funs){if(a.i!==8&&a.i!==32)continue;if(Math.hypot(a.c[0]-eye[0],a.c[2]-eye[2])>46||bits.length>120)continue;if(a.i===8){const[X,Z]=funAt(a,3.5+Math.random()*4,3.5+Math.random()*4);bits.push({p:[X,a.o[1]+1,Z],v:[(Math.random()-.5)*.3,.6+Math.random()*.4,(Math.random()-.5)*.3],c:[.97,.98,1],l:1.5,s:.07+Math.random()*.08,g:-.1,mist:1})}
  else for(let i=0;i<3;i++){const[X,Z]=funAt(a,4.5,4.5),q=Math.random()*6.28;bits.push({p:[X,a.o[1]+5,Z],v:[Math.cos(q)*2,4+Math.random()*2,Math.sin(q)*2],c:[.8,.95,1],l:.9,s:.06,g:12,mist:1})}}}
function drawFun(){const n=1-.5*env.night[0],K=(c,l)=>l?c:c.map(v=>v*n);
 for(const a of funs){const F=FUN[a.i];if(!a.spin||!inView(a.c[0],a.o[1]+8,a.c[2],14))continue;const e=funDir(a,1,0),u=[e[0],0,e[1]],g=funDir(a,0,1),v=[g[0],0,g[1]],up=[0,1,0];
  if(F.wheel){const[X,Z]=funAt(a,8.5,2.5),C=[X,a.o[1]+9.5,Z],P=(r,t,d)=>C.map((q,i)=>q+u[i]*Math.cos(t)*r+up[i]*Math.sin(t)*r+v[i]*d),A=t=>[u.map((q,i)=>q*Math.cos(t)+up[i]*Math.sin(t)),u.map((q,i)=>-q*Math.sin(t)+up[i]*Math.cos(t)),v],COL=[[.93,.3,.28],[.25,.5,.93],[1,.82,.25],[.26,.74,.42]];
   for(let i=0;i<24;i++){const t=funAng+(i+.5)*Math.PI/12;for(const d of[-.8,.8])obox(P(WR,t,d),A(t),[.12,WR*.134,.12],K([.96,.96,.98]))}
   for(let i=0;i<8;i++){const t=funAng+i*Math.PI/4;for(const d of[-.8,.8])obox(P(WR/2,t,d),A(t),[WR/2,.09,.09],K([1,.84,.3]));const p=cabAt(a,i),c=COL[i%4],lit=env.night[0]>.35,ax=[u,up,v],B=(x,y,z,h,w1,d,q,l)=>obox([p[0]+u[0]*x+v[0]*z,p[1]+y,p[2]+u[2]*x+v[2]*z],ax,[h,w1,d],K(q,l));B(0,-.9,0,.62,.08,.62,c,lit);B(0,.68,0,.68,.1,.68,c,lit);B(0,-.62,-.56,.6,.24,.05,c,lit);for(const s of[-1,1])B(s*.57,-.62,0,.05,.24,.6,c,lit);for(const x of[-.55,.55])for(const z of[-.55,.55])B(x,-.1,z,.05,.72,.05,[.95,.95,.97]);if(lit)B(0,.5,0,.12,.09,.12,[1,.92,.6],1)}
   obox(C,[u,up,v],[.4,.4,1.05],K([1,.8,.25]))}
  else if(F.mill){const[X,Z]=funAt(a,5.5,7.5),C=[X,a.o[1]+7.5,Z],q=funAng*4.2;for(let i=0;i<4;i++){const t=q+i*Math.PI/2,r=u.map((k,j)=>k*Math.cos(t)+up[j]*Math.sin(t)),s=u.map((k,j)=>-k*Math.sin(t)+up[j]*Math.cos(t));obox(C.map((k,j)=>k+r[j]*2.4),[r,s,v],[2.2,.16,.14],K([.45,.3,.2]));obox(C.map((k,j)=>k+r[j]*2.9+s[j]*.62),[r,s,v],[1.6,.48,.07],K([.97,.96,.93]))}}}
 if(launch&&launch.h<200){const l=launch,o=l.a.o;for(const[x,y,z,f,c]of l.f){const e=FACE[f][1],s=SH[f]*n;for(const i of[0,1,2,0,2,3])dyn.push(o[0]+x+e[i*3]+(l.x||0),o[1]+y+e[i*3+1]+l.h,o[2]+z+e[i*3+2],c[0]*s,c[1]*s,c[2]*s,1)}}
 for(const r of walk?[...folk,hero]:folk){const p=r.use&&FUN[r.use.a.i].prop;if(!p||r.use.out!=null||!inView(...r.p,1.5))continue;const s=Math.sin(r.yaw),c=Math.cos(r.yaw),small=FOLK[r.k].small,B=(x,y,z,h,q)=>obox([r.p[0]+c*x+s*z,r.p[1]+y,r.p[2]-s*x+c*z],[[c,0,-s],[0,1,0],[s,0,c]],h,K(q)),y=small?.3:.42;
  if(p==='towel'){const t=r.top??=Math.max(...FOLK[r.k].m.filter(q=>q[5]-q[2]>3).map(q=>q[4]))/16;B(0,t+.04,r===hero||!FOLK[r.k].small&&['inu','neko','usagi','kitsune'].includes(r.k)?.2:0,[.24,.06,.2],[1,1,1])}
  else if(p==='tea'){const l=Math.sin(r.ph*.9)>.6?.18:0;B(.18,y+l,.42,[.08,.09,.08],[.35,.62,.45]);if(!calm&&Math.random()<.02)bits.push({p:[r.p[0]+s*.42,r.p[1]+y+.2,r.p[2]+c*.42],v:[0,.4,0],c:[1,1,1],l:.6,s:.03,g:-.2,mist:1})}
  else if(p==='oni')B(.16,y+(Math.sin(r.ph*1.1)>.5?.18:0),.42,[.1,.09,.06],[1,1,1]);else{B(.2,y,.62,[.02,.02,.3],[.7,.5,.3]);for(const[z,q]of[[.7,[1,.75,.8]],[.82,[1,1,.95]],[.94,[.65,.85,.5]]])B(.2,y,z,[.06,.06,.06],q)}}}
/* 灯台のあかり（夜だけ） */
function drawBeam(){const n=env.night[0];if(n<.35)return;for(const a of funs){if(!FUN[a.i].beam)continue;const[X,Z]=funAt(a,4.5,4.5),y=a.o[1]+15.6;for(const s of[0,Math.PI]){const t=funAng*2.4+s,d=[Math.cos(t),0,Math.sin(t)],e=[-d[2],0,d[0]],L=30,q=[];for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])q.push([[X+e[0]*i*.4,y+j*.35,Z+e[2]*i*.4],[X+d[0]*L+e[0]*i*3,y-1.5+j*2.4,Z+d[2]*L+e[2]*i*3]]);for(let k=0;k<4;k++){const A=q[k],B=q[(k+1)%4],al=.3*n,V=(p,o)=>dyn.push(p[0],p[1],p[2],1,.94,.66,o);V(A[0],al);V(B[0],al);V(B[1],0);V(A[0],al);V(B[1],0);V(A[1],0);V(A[0],al);V(B[1],0);V(B[0],al);V(A[0],al);V(A[1],0);V(B[1],0)}}}flush()}
/* ---------- お祭りの夜 ---------- */
/* 屋台ややぐらはブロックではなく、お祭りのあいだだけ現れる。世界は変えない */
let fes=null,fw=[],fesNext=false,mask=null;
const nightsOf=()=>{const v=parseInt(load('nights'));return Number.isInteger(v)&&v>=0?v:2};
const SHOP=[
 {k:'wata',n:'わたあめ',t:'わたあめを たべる',c:[1,.62,.78],at:[-6,-8,0,1],who:'musume'},
 {k:'fish',n:'金魚すくい',t:'金魚すくいを する',c:[.3,.62,.95],at:[0,-8,0,1],who:'daiku'},
 {k:'tako',n:'たこやき',t:'たこやきを たべる',c:[.95,.32,.28],at:[6,-8,0,1],who:'tanuki'},
 {k:'ring',n:'わなげ',t:'わなげを する',c:[.35,.78,.45],at:[-9.5,-2,1,0],who:'neko'},
 {k:'apple',n:'りんごあめ',t:'りんごあめを たべる',c:[.88,.2,.3],at:[-9.5,4,1,0],who:'usagi'},
 {k:'mask',n:'お面',t:'お面を かぶる',c:[.98,.78,.28],at:[9.5,-2,-1,0],who:'kitsune'},
 {k:'hana',n:'花火',t:'花火を うちあげる',c:[.55,.42,.9],at:[9.5,4,-1,0],who:'ninja'}];
/* なるべく平らで、建物のない広場をさがす */
function fesSpot(){const base=walk&&!deep(hero.x,hero.y,hero.z)?walk.p:[HOME[0][0],0,HOME[0][1]],hx=(base[0]+HOME[0][0])/2,hz=(base[2]+HOME[0][1])/2;let best=null,bs=1e9;for(let z=14;z<LW-12;z+=3)for(let x=13;x<LW-13;x+=3){const d=Math.hypot(x-hx,z-hz);if(d>75||d*.35>=bs)continue;let lo=99,hi=0,s=d*.35;for(let b=-10;b<=8&&s<bs;b+=2)for(let a=-10;a<=10;a+=2){const c=x+a+(z+b)*W,y=colTop[c],v=w[c+y*W*W];if(!low[c]||isW(get(x+a,y+1,z+b))||y<GROUND){s+=30;continue}if(v===7||v===SAKURA||v===9)s+=2.2;else if(!natural(v))s+=9;else{lo=Math.min(lo,y);hi=Math.max(hi,y)}}s+=hi<lo?500:(hi-lo)*3;if(s<bs){bs=s;best=[x,z]}}return best||[HOME[0][0],HOME[0][1]+12]}
function fesStart(){if(fes)return;const[x,z]=fesSpot(),f={x:x+.5,z:z+.5,t:0,g:new Map(),solid:new Set(),beat:-1,nb:0,boom:3,won:new Set(),keep:[],drum:0,n:0};
 /* 広場のゆか：木の上などは、まわりの高さにそろえる */
 const hs1=[];for(let b=-11;b<=10;b++)for(let a=-12;a<=12;a++){const X=x+a,Z=z+b;if(inside(X,0,Z)){let y=colTop[X+Z*W];while(y>GROUND-1&&!natural(get(X,y,Z)))y--;hs1.push(y)}}hs1.sort((a,b)=>a-b);const mid=hs1[hs1.length>>1]??GROUND;f.y=mid+1;
 fes=f;f.gy=(X,Z)=>{X=Math.floor(X);Z=Math.floor(Z);const k=X+Z*999;let y=f.g.get(k);if(y===undefined){y=mid+1;if(inside(X,0,Z))for(let q=Math.min(H-3,mid+4);q>=mid-4&&q>0;q--)if(solid[get(X,q,Z)]&&get(X,q,Z)!==7&&!solid[get(X,q+1,Z)]&&!solid[get(X,q+2,Z)]){y=q+1;break}f.g.set(k,y)}return y};
 const wallc=(X,Z,y,h)=>{for(let q=0;q<h;q++)if(inside(Math.floor(X),y+q,Math.floor(Z)))f.solid.add(ix(Math.floor(X),y+q,Math.floor(Z)))};
 f.shops=SHOP.map(s=>{const[a,b,fx,fz]=s.at,X=f.x+a,Z=f.z+b;let y=0;for(const p of[-1,0,1])for(const q of[-.6,.6])y=Math.max(y,f.gy(X+fz*p+fx*q,Z+fx*p+fz*q));for(const p of[-1,0,1])for(const q of[-.5,.5])wallc(X+fz*p+fx*q,Z+fx*p+fz*q,y,3);const r=born(s.who,Math.floor(X),y,Math.floor(Z));r.p=[X-fx*.35,y,Z-fz*.35];r.yaw=r.to=Math.atan2(fx,fz);f.keep.push(r);return{...s,p:[X,y,Z],f:[fx,0,fz]}});
 f.ty=f.gy(f.x,f.z);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)f.ty=Math.max(f.ty,f.gy(f.x+a,f.z+b));for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)wallc(f.x+a,f.z+b,f.ty,7);for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)wallc(f.x+a,f.z+b,f.ty+6,1);
 f.dance={i:99,o:[x,f.ty-1,z],c:[f.x,f.ty,f.z],who:{}};
 /* みんなを集める */
 const l=[...folk].sort((a,b)=>Math.hypot(a.p[0]-f.x,a.p[2]-f.z)-Math.hypot(b.p[0]-f.x,b.p[2]-f.z));l.forEach((r,i)=>{if(r.use){r.use.a.who[r.use.s]=null;r.p=[r.x+.5,r.y,r.z+.5]}r.use=r.go=null;r.mv=null;r.path=[];r.slide=false;r.bed=false;r.stone=0;const m=i%5<3&&f.n<13?'dance':i%5===3?'see':'shop';r.fes={m,i:m==='dance'?f.n++:i,t:-1-Math.random()*4,s:Math.random()*7|0,o:Math.random()*2-1};if(Math.hypot(r.p[0]-(walk?walk.p[0]:0),r.p[2]-(walk?walk.p[2]:0))<24){r.jump=.5;say(r,one(['お祭りだ！','いこう、いこう！','まってました！']),2.6)}});
 fesNext=false;news('お祭りが はじまったよ！ おすと、そっちを向くよ',lampIcon(),[f.x,f.ty,f.z]);if(!mute&&ac&&nb)for(let i=0;i<5;i++)drum(i%2,.5,i*.16);murmur();wake()}
const lampIcon=()=>itemIcon(T.lantern);
function fesEnd(quiet){const f=fes;if(!f)return;if(walk?.use?.a===f.dance)funOut();fes=null;mask=null;for(const r of f.keep)hush(r);if($('mini').open)$('mini').close();for(const r of folk)if(r.fes){r.fes=null;let to=null;for(let d=0;d<7&&!to;d++)for(let a=-d;a<=d&&!to;a++)for(let b=-d;b<=d&&!to;b++)for(const e of[0,1,-1,2,-2]){const X=Math.floor(r.p[0])+a,Y=Math.round(r.p[1])+e,Z=Math.floor(r.p[2])+b;if(can(r,X,Y,Z)&&!taken(r,X,Z)){to=[X,Y,Z];break}}if(!to)to=spot(r);[r.x,r.y,r.z]=to;r.p=[to[0]+.5,to[1],to[2]+.5];r.st='idle';r.tm=1+Math.random()*3;r.bed=false;if(!quiet&&Math.random()<.4)say(r,one(['たのしかったね','また やろうね','ふわぁ…']),3)}
 if(!quiet){for(const s of f.shops)smoke([s.p[0],s.p[1]+1,s.p[2]]);smoke([f.x,f.ty+2,f.z]);brief('お祭りは おしまい。また こんどね',3000)}saveFolk();murmur()}
/* 住人のいる場所 */
function fesPos(q){const f=fes;if(q.m==='dance'){const n=Math.max(8,f.n+1),a=q.i/n*Math.PI*2+f.t*.11,R1=5.3,X=f.x+Math.cos(a)*R1,Z=f.z+Math.sin(a)*R1;return{p:[X,f.gy(X,Z),Z],yaw:Math.atan2(-Math.sin(a),Math.cos(a))+Math.sin(f.t*2.4)*.45,st:'dance'}}
 if(q.m==='shop'){const s=f.shops[(q.s+Math.floor((f.t+q.i*3)/22))%7],o=q.o*1.1,X=s.p[0]+s.f[0]*2+s.f[2]*o,Z=s.p[2]+s.f[2]*2+s.f[0]*o;return{p:[X,f.gy(X,Z),Z],yaw:Math.atan2(-s.f[0],-s.f[2]),st:'idle'}}
 const X=f.x-7+(q.i*5.3)%14,Z=f.z+7.5+(q.i%3)*.9;return{p:[X,f.gy(X,Z),Z],yaw:Math.PI,st:'idle'}}
function fesFolk(r,dt){const q=r.fes,b=q.t;q.t+=dt;if(q.t<0){r.st='idle';return}const g=fesPos(q);if(b<0){q.a=[...r.p];if(Math.hypot(g.p[0]-r.p[0],g.p[2]-r.p[2])>15){smoke(r.p);q.a=[...g.p];smoke(g.p)}}
 const k=Math.min(1,q.t/1.1),d=Math.hypot(g.p[0]-r.p[0],g.p[2]-r.p[2]);if(k<1){r.p=g.p.map((v,i)=>q.a[i]+(v-q.a[i])*k);r.p[1]+=Math.abs(Math.sin(k*9))*.25}else{const e=Math.min(1,dt*2.4);r.p=r.p.map((v,i)=>v+(g.p[i]-v)*(i===1?Math.min(1,dt*9):q.m==='dance'?Math.min(1,dt*6):e))}
 r.yaw=d>.8&&q.m==='shop'?Math.atan2(g.p[0]-r.p[0],g.p[2]-r.p[2]):g.yaw;r.st=g.st;r.x=Math.floor(r.p[0]);r.y=Math.round(r.p[1]);r.z=Math.floor(r.p[2]);
 if((q.w=(q.w??Math.random()*9)-dt)<0){q.w=7+Math.random()*12;if(Math.random()<.55)say(r,one(q.m==='dance'?['ドドンが ドン！','それっ、それっ','おどると たのしい！']:q.m==='shop'?['おいしそう！','ひとつ くださいな','どれに しようかな']:['きれい…','花火、だいすき','つぎは どんな花火かな']),2.4)}}
/* 太鼓と笛（この世界のための、みじかい おはやし） */
const drum=(hi,v,d=0)=>{if(hi){hiss(2100,2,.09*v,.05,'bandpass',d);tone(420,.05*v,.05,'triangle',330,d)}else{tone(118,.34*v,.24,'sine',58,d);hiss(240,.8,.12*v,.08,'lowpass',d)}};
const HAYA=[0,2,3,2,0,-1,0,null,2,3,5,3,2,0,2,null,5,null,5,3,2,3,2,0,-1,0,2,0,-1,-2,-1,null],PENT=[587,659,784,880,988,1175],TAI='x..x.xx.x..xx.o.x..x.xx.x.o.o.oo';
const fesVol=()=>{if(!fes||mute||!ac||!nb||titleOn)return 0;const p=walk?hero.p:cam.t,d=Math.hypot(p[0]-fes.x,p[2]-fes.z);return Math.max(0,1-d/40)**1.6*(walk&&dark>.5?.15:1)};
function fesMusic(){const f=fes,b=Math.floor(f.t/.215);if(b===f.beat)return;f.beat=b;const v=fesVol();if(v<.02)return;const c=TAI[b%32];if(c!=='.'){drum(c==='o',v*.55);f.drum=1}const n=HAYA[b%32];if((b/64|0)%3!==2&&n!=null){const q=PENT[Math.max(0,n+2)]||523;tone(q*1.002,.028*v,.2,'triangle',q);tone(q*2,.007*v,.16,'sine',q*2)}}
/* 花火 */
const FC=[[1,.45,.4],[1,.82,.35],[.45,.8,1],[.6,1,.55],[1,.6,.9],[.8,.65,1],[1,1,.9]];
function shoot(kind){const f=fes;if(!f||fw.length>620)return;const x=f.x+(Math.random()-.5)*30,z=f.z-44-Math.random()*8;fw.push({r:1,p:[x,f.y+2,z],y:f.y+22+Math.random()*10,v:26,k:kind??Math.random()*6|0,l:9});const v=fesVol();if(v>.02)tone(700,.022*v,.95,'sine',1700)}
function burst(o){const c=one(FC),c2=one(FC),k=o.k,n=calm?36:84,add=(v,q,l,g=2.2,s=.3)=>fw.push({p:[...o.p],v,c:q,l,m:l,g,s});
 if(k===4)for(let i=0;i<52;i++){const t=i/52*6.283,x=16*Math.sin(t)**3,y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);add([x*.62,y*.62+1.5,0],[1,.42,.6],1.9,1.6)}
 else if(k===5){for(let i=0;i<40;i++){const t=i/40*6.283;add([Math.cos(t)*10,Math.sin(t)*10+1,0],[1,.86,.3],2,1.6)}for(const x of[-3.6,3.6])for(let i=0;i<4;i++)add([x+(i%2)*.8,3.6+(i>>1)*1.1,0],[1,.9,.5],2,1.6);for(let i=0;i<13;i++){const t=Math.PI+(i+1)/14*Math.PI;add([Math.cos(t)*5.6,Math.sin(t)*5.6+.8,0],[1,.55,.4],2,1.6)}}
 else for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996,q=k===3?7.5+Math.random()*2:k===1&&i%2?5.5:10.5+Math.random();add([Math.cos(a)*r*q,y*q+1,Math.sin(a)*r*q],k===3?[1,.8,.38]:k===1&&i%2?c2:k===2?FC[i%6]:c,k===3?3:1.6+Math.random()*.5,k===3?5.5:3,k===3?.24:.32)}
 const v=fesVol();if(v>.01){hiss(130,.6,.4*v,.8,'lowpass',.12);tone(64,.2*v,.6,'sine',32,.12);if(k===3)for(let i=0;i<7;i++)hiss(4200,2,.03*v,.05,'bandpass',.5+i*.11)}if(fes)for(const r of folk)if(r.fes&&Math.random()<.12)say(r,one(['たまやー！','かぎやー！','わあ！','きれーい！']),2)}
function fwTick(dt){for(const o of[...fw]){o.l-=dt;if(o.r){o.p[1]+=o.v*dt;o.v*=Math.exp(-dt*.42);o.p[0]+=Math.sin(o.l*14)*.02;if(o.p[1]>=o.y||o.v<4){o.l=0;burst(o)}}else{const e=Math.exp(-dt*1.35);for(let i=0;i<3;i++){o.v[i]*=e;o.p[i]+=o.v[i]*dt}o.v[1]-=o.g*dt}}fw=fw.filter(o=>o.l>0)}
function fesTick(dt){if(fw.length)fwTick(dt);const f=fes;if(!f){return}if(titleOn)return;f.t+=dt;f.drum=Math.max(0,f.drum-dt*6);for(const r of f.keep){r.ph+=dt;if(r.jump>0)r.jump=Math.max(0,r.jump-dt);if(r.el&&(r.elT-=dt)<0)hush(r)}fesMusic();if((f.boom-=dt)<0){f.boom=2.4+Math.random()*4.5;shoot();if(++f.nb%7===0)for(let i=0;i<4;i++)setTimeout(()=>shoot(),260*i+300)}if(f.hold&&f.t>200)fesEnd()}
/* 時間が変わったとき */
function onTime(){if(time===2){const n=nightsOf()+1;store('nights',String(n));fesNext=n%3===0;if(fesNext)setTimeout(()=>{if(fesNext&&!fes)news('こんやは お祭り！ 夜になったら はじまるよ',lampIcon())},900)}else if(time===3){if(fesNext)setTimeout(()=>{if(time===3&&fesNext&&!titleOn)fesStart()},2500)}else{fesNext=false;if(fes)fesEnd()}}
function fesNow(){if(fes)return fesEnd();if(time!==3){envFrom=env;time=3;envT=0;dayS=0;store('time','3');$('time').textContent=TM[3].n}fesStart();if(fes)fes.hold=1}
/* おすべり侍が できること */
function fesNear(k){const f=fes,x=k.p[0]+Math.sin(hero.yaw)*.6,z=k.p[2]+Math.cos(hero.yaw)*.6;for(const s of f.shops){const X=s.p[0]+s.f[0]*1.3,Z=s.p[2]+s.f[2]*1.3;if(Math.hypot(X-x,Z-z)<1.6&&Math.abs(s.p[1]-k.p[1])<3)return{s,t:s.k==='mask'&&mask?'お面を はずす':s.t}}const d=Math.hypot(f.x-x,f.z-z);if(d<2.7&&Math.abs(f.ty-k.p[1])<3)return{drum:1,t:'たいこを たたく'};if(d<7&&Math.abs(f.ty-k.p[1])<3)return{dance:1,t:'いっしょに おどる'};return null}
function fesDo(n){const f=fes,k=walk;if(!f)return;if(n.dance){const s=f.n;k.use={a:f.dance,s,t:0,from:[...k.p]};f.dance.who[s]=hero;k.v=[0,0,0];k.sl=0;tapSet('');heroSay('それっ、ドドンが ドン！',2);return brief('スティックを倒すと、おどりを やめるよ',2200)}
 if(n.drum){f.drum=1;hero.st='work';k.act=.25;f.hit=(f.hit||0)+1;if(!mute&&ac&&nb)drum(f.hit%4===0,1);spray([f.x,f.ty+4.6,f.z],[1,.9,.5],4,2);if(f.hit%5===0){heroSay(one(['ドン！','ドドン！','カッ！']),.9);for(const r of folk)if(r.fes&&Math.random()<.3)r.jump=.35}return}
 const s=n.s,r=f.keep[f.shops.indexOf(s)];r.jump=.4;if(s.k==='hana'){say(r,'はっしゃ！',1.2);shoot();setTimeout(()=>shoot(),350);return}if(s.k==='mask'){mask=mask?null:one(['kitsune','hyotto','neko']);heroSay(mask?'にあうかな？':'ふう',1.6);if(!mute&&ac&&nb)tone(660,.08,.12,'triangle',880);return}
 if(s.k==='fish'||s.k==='ring')return miniOpen(s);if(k.eat>0)return;say(r,'へい、おまち！',1.6);if(!mute&&ac&&nb)for(let i=0;i<4;i++)hiss(1500,1.5,.1,.05,'bandpass',.3+i*.22);f.food={k:s.k,t:2.2};const first=!f.won.has(s.k);f.won.add(s.k);setTimeout(()=>{if(!walk)return;heroSay(one(['うまい！','あまくて おいしい！','ほっぺが おちる！']),2);walk.power=Math.max(walk.power||0,40);if(first)brief('40秒、足が速くなって、高く跳べるよ',2400)},1300)}
/* ミニゲーム：動く印を、まん中で止める（3回） */
let mini=null;const FISH=[[1,.4,.3],[1,.65,.3],[.2,.2,.28]];
function miniOpen(s){mini={s,n:0,hit:0,t:0,run:true,sp:1.9,w:.17};$('minit').textContent=s.n;$('minim').textContent=s.k==='fish'?'金魚が まん中に来たら「いま！」':'わが まん中に来たら「いま！」';$('minib').textContent='いま！';$('miniw').style.width='34%';miniDots();$('mini').showModal();let last=performance.now();const go=n=>{if(!mini||!$('mini').open)return;const dt=Math.min(.05,(n-last)/1000);last=n;if(mini.run)mini.t+=dt*mini.sp;$('minik').style.left=50+Math.sin(mini.t)*46+'%';requestAnimationFrame(go)};requestAnimationFrame(go);const g=$('minik').getContext('2d');g.clearRect(0,0,16,16);if(s.k==='fish'){g.fillStyle='#ff6a3c';g.fillRect(3,5,8,6);g.fillRect(4,4,6,8);g.fillStyle='#ffb08a';g.fillRect(11,3,3,4);g.fillRect(11,9,3,4);g.fillStyle='#1b1020';g.fillRect(4,6,2,2)}else{g.fillStyle='#ffd84f';g.fillRect(3,2,10,12);g.fillRect(2,3,12,10);g.clearRect(5,5,6,6)}}
const miniDots=()=>{$('minid').textContent=Array.from({length:3},(_,i)=>i<mini.n?mini.log[i]?'○':'×':'・').join(' ')};
function miniTap(){const m=mini;if(!m)return $('mini').close();if(m.end)return $('mini').close();if(!m.run)return;m.run=false;m.log=m.log||[];const ok=Math.abs(Math.sin(m.t)*.46)<=m.w;m.log.push(ok);m.n++;if(ok)m.hit++;$('minim').textContent=ok?one(['やった！','おみごと！','じょうず！']):one(['おしい！','あらら…']);if(!mute&&ac&&nb)ok?[784,1047].forEach((f,i)=>tone(f,.1,.18,'triangle',f,i*.08)):tone(240,.1,.2,'triangle',150);miniDots();
 setTimeout(()=>{if(mini!==m)return;if(m.n<3){m.run=true;m.sp*=1.32;m.w*=.82;$('miniw').style.width=m.w*200+'%';$('minim').textContent=`あと ${3-m.n}回！`;return}m.end=true;const first=fes&&!fes.won.has(m.s.k),p=[['wood',3],['cry',1],['cry',3],['dia',1]][m.hit];if(first){fes.won.add(m.s.k);gain(...p)}$('minim').textContent=(m.hit===3?'ぜんぶ せいこう！ ':m.hit?`${m.hit}回 せいこう！ `:'ざんねん賞！ ')+(first?`「${ITEM[p[0]][0]}」を ${p[1]}こ もらったよ`:'けいひんは、お祭り1回に 1つだよ');$('minib').textContent='とじる';if(m.hit===3&&!mute&&ac&&nb)[523,659,784,1047].forEach((f,i)=>tone(f,.1,.25,'triangle',f,i*.09))},800)}
/* 描く */
function drawFes(){for(const o of fw){if(o.r){cube(o.p.map(v=>v-.16),o.p.map(v=>v+.16),[1,.85,.5],1);cube([o.p[0]-.1,o.p[1]-1.3,o.p[2]-.1],[o.p[0]+.1,o.p[1]-.3,o.p[2]+.1],[1,.6,.3],1);continue}const q=o.l/o.m,s=o.s*Math.min(1,q*1.8+.15),t=q>.86?1:0;cube(o.p.map(v=>v-s),o.p.map(v=>v+s),o.c.map(v=>Math.min(1.25,(v*1.15+.06)*(.4+q)+t*.6)),1)}
 const f=fes;if(!f||Math.hypot(f.x-eye[0],f.z-eye[2])>110)return;const L=(p,s=.2,c=[1,.55,.25])=>{const b=.92+.08*Math.sin(clock*5+p[0]*3);cube([p[0]-s*.7,p[1]-s-.05,p[2]-s*.7],[p[0]+s*.7,p[1]+s+.05,p[2]+s*.7],[.2,.14,.16],1);cube([p[0]-s,p[1]-s,p[2]-s],[p[0]+s,p[1]+s,p[2]+s],c.map(v=>Math.min(1,v*b*1.12)),1)},wd=[.52,.34,.22],pop1=Math.min(1,f.t*1.6);
 for(const s of f.shops){if(!inView(s.p[0],s.p[1]+1.5,s.p[2],3))continue;const u=[s.f[2],0,s.f[0]],ax=[u,[0,1,0],s.f],B=(x,y,z,h,v,d,c)=>obox([s.p[0]+u[0]*x+s.f[0]*z,s.p[1]+y*pop1,s.p[2]+u[2]*x+s.f[2]*z],ax,[h,v*pop1,d],c);
  B(0,.42,.62,1.45,.42,.26,wd);B(0,.87,.6,1.55,.05,.36,[.75,.53,.34]);B(0,.45,.9,1.45,.3,.02,s.c);for(const x of[-1.42,1.42])for(const z of[-.8,.8])B(x,1.35,z,.06,1.35,.06,wd);B(0,.9,-.85,1.42,.9,.04,[.42,.27,.2]);
  for(let i=0;i<6;i++){const c=i%2?[.97,.96,.94]:s.c,x=-1.42+i*.568;B(x,2.72,.1,.285,.07,1.12,c);B(x,2.52,1.2,.285,.17,.04,c)}B(0,3.14,.95,.72,.34,.06,[.98,.95,.86]);
  const q=(x,y,h,v,c)=>B(x,3.14+y,1.03,h,v,.03,c);if(s.k==='wata'){q(0,.06,.2,.17,[1,.7,.85]);q(0,-.19,.03,.1,wd)}else if(s.k==='fish'||s.k==='ring'){if(s.k==='fish'){q(-.05,0,.2,.11,[1,.4,.25]);q(.24,0,.08,.15,[1,.6,.35])}else{q(0,.17,.2,.05,[.3,.6,1]);q(0,-.17,.2,.05,[.3,.6,1]);q(-.17,0,.05,.17,[.3,.6,1]);q(.17,0,.05,.17,[.3,.6,1])}}else if(s.k==='tako')for(const x of[-.28,0,.28]){q(x,0,.11,.11,[.72,.42,.2]);q(x,.06,.06,.04,[.35,.18,.12])}else if(s.k==='apple'){q(0,.03,.17,.15,[.9,.12,.18]);q(0,-.2,.025,.09,[.9,.8,.6])}else if(s.k==='mask'){q(0,0,.18,.16,[1,1,1]);for(const x of[-.13,.13])q(x,.2,.05,.07,[1,.55,.3])}else for(let i=0;i<6;i++){const a=i*Math.PI/3;q(Math.cos(a)*.18,Math.sin(a)*.18,.05,.05,FC[i])}
  for(let i=0;i<5;i++){const x=-1.1+i*.55;if(s.k==='wata')B(x,1.2,.62,.15,.17,.15,FC[(i*2+4)%7]);else if(s.k==='fish')B(x,.95,.6+Math.sin(clock*1.6+i*2)*.14,.1,.04,.06,FISH[i%3]);else if(s.k==='tako')B(x,.98,.62,.12,.09,.12,[.75,.45,.22]);else if(s.k==='ring')B(x,1.08,.6,.05,.18,.05,FC[i]);else if(s.k==='apple')B(x,1.14,.62,.11,.11,.11,[.92,.14,.2]);else if(s.k==='mask')B(x,1.7,-.76,.19,.2,.05,[[1,1,1],[1,.75,.35],[1,.6,.6],[.6,.8,1],[1,1,1]][i]);else B(x,1.05,.62,.07,.17,.07,FC[i])}
  if(s.k==='fish')B(0,.93,.6,1.3,.02,.3,[.35,.68,.95]);for(const x of[-1.5,1.5])L([s.p[0]+u[0]*x+s.f[0]*1.25,s.p[1]+2.1*pop1,s.p[2]+u[2]*x+s.f[2]*1.25],.19)}
 /* やぐら */
 {const X=f.x,Y=f.ty,Z=f.z,C=(a,b,c,d,e,g,q)=>cube([X+a,Y+b*pop1,Z+c],[X+d,Y+e*pop1,Z+g],q,1),rd=[.86,.2,.2],wh=[.97,.95,.92];for(const a of[-1.4,1.2])for(const c of[-1.4,1.2]){C(a,0,c,a+.2,6.2,c+.2,rd)}for(let i=0;i<8;i++){const q=i%2?wh:rd,a=-1.4+i*.35;C(a,2.7,1.36,a+.35,3.5,1.44,q);C(a,2.7,-1.44,a+.35,3.5,-1.36,q);C(1.36,2.7,a,1.44,3.5,a+.35,q);C(-1.44,2.7,a,-1.36,3.5,a+.35,q)}C(-1.45,3.4,-1.45,1.45,3.55,1.45,[.75,.53,.34]);C(-1.9,6.1,-1.9,1.9,6.35,1.9,[.3,.34,.48]);C(-1.3,6.35,-1.3,1.3,6.6,1.3,[.36,.41,.56]);C(-.6,6.6,-.6,.6,6.85,.6,[.42,.48,.65]);for(const y of[.9,1.8])C(-1.3,y,-.07,1.3,y+.12,.07,wd);
  const h=f.drum*.12;C(-.62-h,4,-.5,.62+h,5.2,.5,[.66,.2,.16]);C(-.5,4.08,.5,.5,5.12,.58+h,[1,.93,.78]);C(-.5,4.08,-.58-h,.5,5.12,-.5,[1,.93,.78]);C(-.7,3.55,-.3,.7,4,.3,wd);for(const[a,c]of[[-1.7,-1.7],[1.7,-1.7],[-1.7,1.7],[1.7,1.7]])L([X+a,Y+5.75*pop1,Z+c],.22)}
 /* ちょうちんの列 */
 for(const[a,b]of[[-11,-9.5],[11,-9.5],[-11,7.5],[11,7.5],[0,-10],[-4.5,9.5],[4.5,9.5]]){const X=f.x+a,Z=f.z+b,y=f.gy(X,Z);cube([X-.07,y,Z-.07],[X+.07,y+4.4*pop1,Z+.07],wd,1);const A=[f.x,f.ty+6.2*pop1,f.z],B=[X,y+4.3*pop1,Z];for(let i=1;i<8;i++){const t=i/8,s=Math.sin(t*Math.PI)*.9,p=A.map((v,j)=>v+(B[j]-v)*t);p[1]-=s;if(inView(...p,.5))L(p,.17,i%2?[1,.55,.25]:[1,.84,.45])}}
 /* 手に持ったもの・お面 */
 if(f.food&&walk){const s=Math.sin(hero.yaw),c=Math.cos(hero.yaw),q=[hero.p[0]+c*.2+s*.42,hero.p[1]+.62,hero.p[2]-s*.2+c*.42],z=f.food.k==='wata'?.17:.1,k=f.food.k==='wata'?[1,.75,.88]:f.food.k==='apple'?[.92,.14,.2]:[.75,.45,.22];cube([q[0]-.02,q[1]-.3,q[2]-.02],[q[0]+.02,q[1],q[2]+.02],[.9,.8,.6],1);cube(q.map(v=>v-z*Math.min(1,f.food.t)),q.map(v=>v+z*Math.min(1,f.food.t)),k,1)}
 if(mask&&walk&&cam.dist>1.7){const y=hero.to,s=Math.sin(y),c=Math.cos(y),ax=[[c,0,-s],[0,1,0],[s,0,c]],B=(x,b,z,h,v,d,k)=>obox([hero.p[0]+c*x+s*z,hero.p[1]+b,hero.p[2]-s*x+c*z],ax,[h,v,d],k),m=mask;B(0,.82,.31,.27,.2,.03,m==='hyotto'?[1,.86,.7]:[1,1,1]);for(const x of[-.12,.12]){B(x,.86,.345,.05,.022,.01,[.2,.1,.12]);if(m!=='hyotto')B(x*1.5,1.06,.31,.05,.08,.03,m==='neko'?[1,.7,.3]:[1,.95,.9])}if(m==='hyotto')B(-.06,.73,.38,.05,.05,.05,[.9,.45,.4]);else{B(0,.79,.35,.03,.02,.02,[.2,.1,.12]);for(const x of[-.18,.18])B(x,.77,.345,.05,.015,.01,[.9,.25,.25])}}}
FUN[99]={dance:1,seat:[],say:['ドドンが ドン！','たのしいで ござる！','それっ！'],T:999};
/* ---------- 町のレベル ---------- */
const TOWN=[[0,'はらっぱの村'],[34,'小さな村',{cry:5}],[52,'にぎやかな村',{wood:30,cry:5}],[75,'さかえる町',{dia:2}],[105,'大きな町',{dia:3,cry:10}],[145,'城下町',{dia:5}],[195,'みやこ',{dia:6,cry:20}],[260,'天下一の都',{dia:15}]],TBP=[0,59,60,61,62,63,64,65];
let blds=[],lvl=Math.min(TOWN.length,Math.max(0,parseInt(load('lv'))||0)),lvT=9;
/* 設計図の建物を、ぜんぶ数える */
function scanBld(){const cnt=new Int32Array(256);{const z4=new Uint32Array(w.buffer,0,N>>2);for(let j4=0;j4<z4.length;j4++)if(z4[j4])for(let i=j4*4,e4=i+4;i<e4;i++)cnt[w[i]]++}const jobs=[],need=new Map();BP.forEach((b,i)=>{let id=0;for(const c of b.c)if(!id||cnt[c[3]]<cnt[id])id=c[3];if(!cnt[id]||cnt[id]>1400)return;jobs.push([i,id]);need.set(id,[])});if(need.size){const ok=new Uint8Array(256);for(const k of need.keys())ok[k]=1;{const z4=new Uint32Array(w.buffer,0,N>>2);for(let j4=0;j4<z4.length;j4++)if(z4[j4])for(let i=j4*4,e4=i+4;i<e4;i++)if(ok[w[i]])need.get(w[i]).push(i)}}
 const out=new Map();for(const[i,id]of jobs)for(let r=0;r<4;r++){const b=spunOf(i,r),c0=b.c.find(c=>c[3]===id),max=b.c.length*.12;for(const j of need.get(id)){const X=j%W-c0[0],Z=(j/W|0)%W-c0[2],Y=(j/(W*W)|0)-c0[1];if(X<0||Z<0||Y<0||X+b.w>W||Z+b.d>W||Y+b.h>=H)continue;let bad=0;for(const[x,y,z,v]of b.c){const q=get(X+x,Y+y,Z+z);if(q!==v&&!(isW(q)&&isW(v))&&!(v===1&&q===2)&&++bad>max)break}if(bad>max)continue;const k=[X,Y,Z].join(),e=out.get(k);if(!e||BP[i].c.length>BP[e.i].c.length)out.set(k,{i,r,o:[X,Y,Z],w:b.w,d:b.d,h:b.h})}}
 /* 中にうまっている小さい形は、数えない */
 const l=[...out.values()].sort((a,b)=>BP[b.i].c.length-BP[a.i].c.length);blds=[];for(const a of l)if(!blds.some(b=>a.o[0]>=b.o[0]&&a.o[2]>=b.o[2]&&a.o[0]+a.w<=b.o[0]+b.w&&a.o[2]+a.d<=b.o[2]+b.d&&a.o[1]<b.o[1]+b.h&&a.o[1]+a.h>b.o[1]))blds.push(a)}
const townScore=()=>{const b=blds.reduce((s,a)=>s+[1,3,6][BIGN(a.i)],0),h=homes.length*3,r=folk.length*2,q=Math.min(60,ask.n);return{b,h,r,q,all:b+h+r+q}};
const levelOf=s=>{let l=1;for(let i=0;i<TOWN.length;i++)if(s>=TOWN[i][0])l=i+1;return l};
function townTick(dt){if(titleOn||!walk||raise||walk.ride||walk.use||walk.fish||fes||document.querySelector('dialog[open]')||(lvT-=dt)>0)return;lvT=2.5;if(!lvl){lvl=1;store('lv','1')}const l=levelOf(townScore().all);if(l>lvl)levelUp(lvl+1)}
function levelUp(l){lvl=l;store('lv',String(l));const t=TOWN[l-1],b=TBP[l-1];for(const k in t[2])gain(k,t[2][k]);if(BP[b]&&!ask.got.includes(b)){ask.got.push(b);saveAsk()}
 $('lvh').textContent=`${t[1]}に なったよ！`;const x=$('lvb');x.replaceChildren();if(BP[b]){const c=bpIcon(b,false,220);c.className='prize';x.append(c,Object.assign(document.createElement('h3'),{className:'big',textContent:`設計図「${BP[b].n}」`}))}const g=document.createElement('div');g.className='cost';for(const k in t[2])g.append(chipOf(k,'+'+t[2][k]));x.append(g);$('lvup').showModal();wakeAudio();
 if(!mute&&ac&&nb)[523,523,523,698,880,784,698,784,1047].forEach((f,i)=>tone(f,.11,.3,'triangle',f,i*.13));const p=walk.p;if(!calm)for(let i=0;i<5;i++)setTimeout(()=>{const a=cam.yaw+Math.PI+(Math.random()-.5)*1.1;fw.push({r:1,p:[p[0]+Math.sin(a)*36,p[1]+3,p[2]+Math.cos(a)*36],y:p[1]+16+Math.random()*7,v:24,k:i%6,l:9})},300+i*420);for(const r of folk)if(Math.hypot(r.p[0]-p[0],r.p[2]-p[2])<30){r.jump=.5;if(Math.random()<.5)say(r,one(['おめでとう！','やったね！','いい町に なったね']),3)}wake()}
function openTown(){scanBld();const s=townScore(),l=Math.max(1,lvl),n=TOWN[l],a=TOWN[l-1][0];$('tnh').textContent=TOWN[l-1][1];$('tnl').textContent=`レベル ${l}`;$('tnbar').style.width=n?Math.max(3,Math.min(100,(s.all-a)/(n[0]-a)*100))+'%':'100%';$('tnn').textContent=n?`つぎの「${n[1]}」まで、あと ${Math.max(0,n[0]-s.all)}ポイント`:'いちばん上の レベルだよ！';
 $('tnr').replaceChildren(...[[icon('daiku'),`設計図の建物 ${blds.length}けん`,s.b],[blockIcon(24),`住める家 ${homes.length}けん`,s.h],[icon('musume'),`住人 ${folk.length}人`,s.r],[itemIcon(T.oniI),`かなえた おねがい ${ask.n}回`,s.q]].map(([i,t,p])=>{const d=document.createElement('div'),x=document.createElement('span'),b=document.createElement('b');x.textContent=t;b.textContent=p;d.append(i,x,b);return d}));$('town').showModal()}
/* ---------- 釣り ---------- */
/* [名前, 場所, 出やすさ, 最小cm, 最大cm, 魚の数, 体の色, おなか, ひれ, とくべつ] */
const FI={funa:['フナ','pond',46,8,24,1,'#8d8a62','#d9d3a4','#6d6a48'],koi:['コイ','pond',28,30,75,2,'#e8e4da','#ffffff','#e4643c'],zari:['ザリガニ','pond',20,6,13,1,'#c43a32','#e2685a','#8f2520'],kin:['金のコイ','pond',6,45,90,5,'#ffcf3d','#fff2a8','#e89a28',1],
 ayu:['アユ','river',44,12,26,1,'#9aa65a','#eef0d2','#d8c24a'],yama:['ヤマメ','river',32,15,32,1,'#a88f78','#f3e4cf','#8a6a5a'],iwana:['イワナ','river',18,20,42,2,'#6f7c66','#e8c48a','#4f5a48'],niji:['ニジマス','river',6,40,80,4,'#7fb8a8','#ffd0dc','#e4708c',1],
 aji:['アジ','sea',38,12,32,1,'#6f9ab8','#eaf4fa','#c8b85a'],ika:['イカ','sea',22,18,45,2,'#f3e6ea','#ffffff','#d9a8b8'],tai:['タイ','sea',20,30,80,3,'#ee6f6a','#ffd9d2','#c84a52'],hira:['ヒラメ','sea',14,35,80,3,'#9a8258','#f3ead2','#7a6340'],maguro:['マグロ','sea',6,140,280,6,'#34507e','#dfe8f2','#f0c23a',1]};
let flog={};try{const o=JSON.parse(load('fishlog'));for(const k in FI)if(Array.isArray(o?.[k])&&o[k][0]>0)flog[k]=[o[k][0]|0,o[k][1]|0]}catch{}
const flogOk=o=>{const r={};for(const k in FI)if(Array.isArray(o?.[k])&&o[k][0]>0)r[k]=[Math.min(9999,o[k][0]|0),Math.min(400,o[k][1]|0)];return r};
function fishPic(k,dark){const c=document.createElement('canvas'),g=c.getContext('2d'),F=FI[k];c.width=c.height=16;const R=(x,y,a,b,q)=>{g.fillStyle=dark?'#0b1028':q;g.fillRect(x,y,a,b)};if(!F){R(4,1,6,9,'#6d4a34');R(4,9,10,5,'#7d5638');R(4,13,10,2,'#3a2a22');R(4,1,6,2,'#a5794f');return c}const[a,b,d]=[F[6],F[7],F[8]];
 if(k==='ika'){R(6,0,4,2,a);R(4,2,8,2,a);R(5,4,6,6,a);R(5,8,6,1,d);for(const x of[4,6,8,10])R(x,10,1,x%4?5:4,d);R(5,6,2,2,'#1b1020');R(9,6,2,2,'#1b1020')}
 else if(k==='zari'){R(6,3,4,9,a);R(5,12,6,3,b);R(2,1,3,4,d);R(11,1,3,4,d);R(4,5,2,1,a);R(10,5,2,1,a);for(const y of[7,9])R(3,y,10,1,b);R(6,3,1,1,'#1b1020');R(9,3,1,1,'#1b1020')}
 else{const h=k==='tai'||k==='hira'||k==='koi'?1:0,l=k==='maguro'||k==='yama'||k==='niji'?1:0;R(3,5-h,8+l,6+h*2,a);R(2,6,10+l,4,a);R(1,7,2,2,a);R(3,9,8,2+h,b);R(6,3-h,4,2,d);R(6,11+h,2,2,d);R(12+l,4,3-l,3,d);R(12+l,9,3-l,3,d);R(11+l,7,2,2,a);R(3,6,2,2,'#ffffff');R(3,7,1,1,'#1b1020');if(k==='koi'){R(5,4,3,3,d);R(9,6,2,2,d)}if(k==='niji')R(4,8,7,1,d);if(k==='yama'||k==='iwana')for(const x of[6,8,10])R(x,6,1,1,b)}return c}
const pic32=c=>{const o=document.createElement('canvas');o.width=o.height=32;const g=o.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,32,32);return o};
/* 目の前の水面 */
function fishSpot(k){if(k.wet||!k.ground)return null;const s=Math.sin(hero.yaw),c=Math.cos(hero.yaw);for(const d of[2.6,3.4,1.9,4.2]){const x=k.p[0]+s*d,z=k.p[2]+c*d,X=Math.floor(x),Z=Math.floor(z);if(firm(x,k.p[1]+.5,z)||firm(k.p[0]+s*d*.5,k.p[1]+1.1,k.p[2]+c*d*.5))continue;const y=waterY(x,z,k.p[1]);if(y===null||k.p[1]-y>5||y>k.p[1]+.6)continue;if(funs.some(a=>(a.i===8||a.i===32)&&Math.hypot(a.c[0]-x,a.c[2]-z)<5))continue;const q=Math.floor(y),sea=seaAt(x,z)||!inside(X,q,Z);let ty='pond';if(sea)ty='sea';else for(let b=-2;b<3&&ty==='pond';b++)for(let a=-2;a<3;a++)if(inside(X+a,q,Z+b)&&flowDir[ix(X+a,q,Z+b)]){ty='river';break}return{x,y,z,ty}}return null}
function fishGo(s){const k=walk;if(!bag.rod)return brief('作業台で「つりざお」を つくろう（木 4こ）',2800);k.fish={...s,m:'cast',t:0,n:3+Math.random()*5,from:[...k.p]};k.v=[0,0,0];k.sl=0;tapSet('');heroSay('ねらいは 大物で ござる',1.8);if(!told.has('fish')){told.add('fish');brief('うきが しずんだら「ひっぱる！」',3000)}if(!mute&&ac&&nb)hiss(1800,1.5,.12,.22,'bandpass')}
const fishBye=t=>{const k=walk;if(!k?.fish)return;k.fish=null;hero.st='idle';if(t)heroSay(t,1.8)};
function fishPull(){const k=walk,f=k.fish;if(!f||f.m==='cast'||f.m==='land')return;if(f.m==='wait'){f.early=(f.early||0)+1;if(f.early>1)return fishBye('また こんどに いたそう');f.n+=1.5;return heroSay('まだまだ…',1)}
 if(f.m==='bite'){const l=Object.keys(FI).filter(q=>FI[q][1]===f.ty),sum=l.reduce((s,q)=>s+FI[q][2],0);let r=Math.random()*(sum+5);f.k='boot';for(const q of l)if((r-=FI[q][2])<0){f.k=q;break}const F=FI[f.k];f.big=!!(F&&(F[9]||F[4]>70&&Math.random()<.5));if(f.big){f.m='fight';f.t=0;f.need=F[9]?11:7;f.got=0;heroSay('こ、これは 大物！',1.4);brief('れんだ！ れんだ！',2200)}else{f.m='land';f.t=0}}
 else if(f.m==='fight'){f.got++;if(!mute&&ac&&nb)tone(300+f.got*45,.08,.07,'triangle',380+f.got*45);spray([f.x,f.y+.2,f.z],[.85,.96,1],3,3);if(f.got>=f.need){f.m='land';f.t=0}}
 if(f.m==='land'){spray([f.x,f.y+.2,f.z],[.85,.96,1],12,4);hit(SRC,0)}}
function fishStep(k,dt,m){const f=k.fish;f.t+=dt;if(k.jump>0||m>.5&&f.m!=='fight'){k.jump=0;return fishBye()}k.jump=0;hero.yaw=Math.atan2(f.x-k.p[0],f.z-k.p[2]);hero.p=[...k.p];f.all=(f.all||0)+dt;if(f.all<1.6&&!pts.size){const q=hero.yaw+Math.PI+.55;cam.yaw+=Math.atan2(Math.sin(q-cam.yaw),Math.cos(q-cam.yaw))*Math.min(1,dt*3.2)}hero.mv=null;hero.slide=false;hero.ph+=dt;hero.st=f.m==='fight'?'work':'idle';if(hero.el&&(hero.elT-=dt)<0)hush(hero);
 if(f.m==='cast'&&f.t>.55){f.m='wait';f.t=0;spray([f.x,f.y+.1,f.z],[.85,.96,1],5,2);if(!mute&&ac&&nb)hiss(900,1,.08,.12,'bandpass')}
 else if(f.m==='wait'){if(f.t>f.n){f.m='bite';f.t=0;if(!mute&&ac&&nb){tone(880,.12,.1,'triangle',1320);tone(880,.12,.1,'triangle',1320,.13)}spray([f.x,f.y+.1,f.z],[.85,.96,1],8,3)}else if(f.n-f.t>.8&&Math.random()<dt*.35)f.nib=.35}
 else if(f.m==='bite'&&f.t>1.25)return fishBye('にげられたで ござる…');else if(f.m==='fight'&&f.t>4.2)return fishBye('糸が 切れたで ござる…');
 else if(f.m==='land'&&f.t>.75){const F=FI[f.k];if(!F){fishBye();heroSay('な、ながぐつ…！？',2.4);news('ながぐつが つれた…！',pic32(fishPic('boot')))}else{const cm=Math.round(F[3]+(F[4]-F[3])*Math.pow(Math.random(),1.5)*(f.big&&!F[9]?1:1)),o=flog[f.k],nw=!o,rec=o&&cm>o[1];flog[f.k]=[(o?.[0]||0)+1,Math.max(cm,o?.[1]||0)];store('fishlog',JSON.stringify(flog));gain('fish',F[5]);if(f.k==='kin')gain('dia',1);k.show={k:f.k,t:2.4};fishBye(F[9]?'たいりょうで ござる！！':'つれたで ござる！');news(`${nw?'はじめて！ ':rec?'さいこう記録！ ':''}${F[0]} ${cm}cm（さかな＋${F[5]}）`,pic32(fishPic(f.k)));if(!mute&&ac&&nb)(F[9]?[523,659,784,1047,1319]:[659,880,1047]).forEach((q,i)=>tone(q,.11,.22,'triangle',q,i*.09));if(F[9]&&!calm)spray([k.p[0],k.p[1]+1.6,k.p[2]],[1,.9,.45],18,4)}return}
 if(f.nib>0)f.nib-=dt;ctxTick(k);k.moveT=1}
const RGB=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)/255);
function drawFishing(){const k=walk;if(!k)return;const n=1-.5*env.night[0],K=c=>c.map(v=>v*n),fishAt=(p,id,yaw,s)=>{const F=FI[id],a=F?RGB(F[6]):[.5,.34,.24],b=F?RGB(F[7]):a,d=F?RGB(F[8]):[.3,.2,.16],c=Math.cos(yaw),e=Math.sin(yaw),B=(x,y,h,v,w1,q)=>obox([p[0]+e*x,p[1]+y,p[2]+c*x],[[e,0,c],[0,1,0],[c,0,-e]],[h,v,w1],K(q));B(0,0,.3*s,.15*s,.08*s,a);B(0,-.1*s,.24*s,.06*s,.085*s,b);B(-.38*s,0,.09*s,.16*s,.03*s,d);B(.02*s,.2*s,.1*s,.06*s,.02*s,d);for(const z of[1,-1])obox([p[0]+e*.2*s+c*z*.085*s,p[1]+.04*s,p[2]+c*.2*s-e*z*.085*s],[[e,0,c],[0,1,0],[c,0,-e]],[.03*s,.03*s,.01],[.1,.06,.1])};
 if(k.show){if((k.show.t-=1/60)<=0)k.show=null;else fishAt([hero.p[0],hero.p[1]+1.85,hero.p[2]],k.show.k,cam.yaw+Math.PI/2,FI[k.show.k][4]>100?2.1:FI[k.show.k][4]>60?1.5:1.1)}
 const f=k.fish;if(!f)return;const s=Math.sin(hero.yaw),c=Math.cos(hero.yaw),pull=f.m==='fight'?.5+.25*Math.sin(clock*22):f.m==='land'?.9:f.m==='bite'?.2:.35,h=[hero.p[0]+c*.34+s*.25,hero.p[1]+.62,hero.p[2]-s*.34+c*.25],d=nrm([s*Math.cos(pull),Math.sin(pull),c*Math.cos(pull)]),r=[c,0,-s],u=cross(d,r),L=1.75,tip=h.map((v,i)=>v+d[i]*L);obox(h.map((v,i)=>v+d[i]*L/2),[r,u,d],[.03,.03,L/2],K([.75,.55,.3]));
 let b=[f.x,f.y+.06,f.z];if(f.m==='cast'){const t=f.t/.55;b=tip.map((v,i)=>v+(b[i]-v)*t);b[1]+=Math.sin(t*Math.PI)*1.6}else if(f.m==='land'){const t=Math.min(1,f.t/.7);b=b.map((v,i)=>v+(([hero.p[0],hero.p[1]+1.2,hero.p[2]])[i]-v)*t);b[1]+=Math.sin(t*Math.PI)*2;fishAt(b,f.k,clock*9,1)}else b[1]+=f.m==='bite'||f.m==='fight'?-.28+Math.sin(clock*26)*.06:Math.sin(clock*2.4)*.03-(f.nib>0?.12:0);
 for(let i=0;i<14;i++){const t=(i+.5)/14,p=tip.map((v,j)=>v+(b[j]-v)*t);p[1]-=Math.sin(t*Math.PI)*(f.m==='fight'?0:.35);cube(p.map(v=>v-.012),p.map(v=>v+.012),[.95,.95,.98],1)}if(f.m!=='land'){cube([b[0]-.07,b[1],b[2]-.07],[b[0]+.07,b[1]+.13,b[2]+.07],[1,.3,.25],1);cube([b[0]-.07,b[1]-.08,b[2]-.07],[b[0]+.07,b[1],b[2]+.07],[1,1,1],1)}
 if(f.m==='bite'){const y=hero.p[1]+2.1;const a=cam.yaw,U=[[Math.cos(a),0,-Math.sin(a)],[0,1,0],[Math.sin(a),0,Math.cos(a)]];obox([hero.p[0],y+.32,hero.p[2]],U,[.1,.24,.06],[1,.3,.2]);obox([hero.p[0],y-.08,hero.p[2]],U,[.1,.08,.06],[1,.3,.2])}}
function openFish(){const n=Object.keys(flog).length;$('flh').textContent=`つりの記録 ${n} / ${Object.keys(FI).length}`;$('fll').replaceChildren(...Object.keys(FI).map(k=>{const F=FI[k],o=flog[k],d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('small');b.textContent=o?F[0]:'？？？';s.textContent=o?`${o[0]}ひき・さいだい ${o[1]}cm`:{pond:'池で つれる',river:'川で つれる',sea:'海で つれる'}[F[1]];d.append(pic32(fishPic(k,!o)),b,s);return d}));$('fishd').showModal();$('fishd').scrollTop=0}
/* ---------- まきばの動物 ---------- */
{const M=l=>l.map(p=>{const q=[...p];q[6]=RGB(p[6]);return q}),D=(k,v)=>Object.defineProperty(FOLK,k,{value:v,enumerable:false}),two=p=>[p,[-p[3],p[1],p[2],-p[0],...p.slice(4)]];
 D('niwa',{n:'にわとり',v:900,small:1,say:['コケッ','コッコッコ','コケコッコー！'],m:M([...two([.5,0,-.5,1.3,1.8,.6,'#f0a02c','l']),[-2.5,1.6,-3.6,2.5,6.2,2.4,'#fffdf6','b'],[-1.5,4.6,-5.6,1.5,8,-3,'#fffdf6','t'],...two([2.4,2.4,-2.6,3.2,5.2,1.2,'#eee8da','a']),[-1.6,5.4,.8,1.6,9.6,3.8,'#fffdf6','h'],[-.5,9.4,.6,.5,11,3.4,'#e4403a','h'],[-.7,7,3.6,.7,8,5.2,'#f0a02c','h'],[-.5,5.8,3.6,.5,7,4.3,'#e4403a','h'],...two([1.5,7.6,2.2,1.75,8.5,3,'#241a20','e'])])});
 D('ushi',{n:'うし',v:120,say:['モー','モ〜〜','のんびり モー'],m:M([...two([1.6,0,4,3.8,5,6.4,'#fbf8f2','l']),...two([1.6,0,-6.6,3.8,5,-4.2,'#fbf8f2','r']),[-4.6,4.6,-7,4.6,12.4,6.6,'#fbf8f2','b'],[-4.75,8,-4.6,1.4,12.55,-.6,'#3a3540','b'],[.6,6.6,1,4.75,12.55,4.6,'#3a3540','b'],[-2.2,3.4,-4.4,2.2,4.8,-1.4,'#ffb9c4','b'],[-3.6,9,5.4,3.6,15.6,11.4,'#fbf8f2','h'],[-3.75,11.8,5.4,-.6,15.75,9.4,'#3a3540','h'],[-2.9,8.8,11,2.9,12,13,'#ffb9c4','h'],...two([1,10.2,12.9,1.8,11,13.2,'#8a4a58','h']),...two([1.6,12.4,11.3,2.6,14,11.65,'#241a20','e']),...two([3.4,13,7,6.2,14.6,8.4,'#fbf8f2','h']),...two([1.6,15.4,7.4,2.8,17.4,8.6,'#e8dcc0','h']),[-.5,5,-7.6,.5,12,-6.8,'#fbf8f2','t']])})}
let stock=[];const GOODS={niwa:'egg',ushi:'milk'};
function farmSync(){const l=[];for(const a of blds.filter(a=>a.i===39).slice(0,4)){const k=a.o.join()+a.r,old=stock.filter(s=>s.bk===k);if(old.length){for(const s of old)s.b=a;l.push(...old);continue}['niwa','niwa','ushi'].forEach((q,i)=>{const s=born(q,0,0,0);Object.assign(s,{bk:k,b:a,lx:8+i*1.2,lz:6.9,go:null,T:12+Math.random()*25+i*8,tm:1+i});l.push(s)})}for(const s of stock)if(!l.includes(s)){hush(s);if(walk)smoke(s.p)}stock=l}
function farmTick(dt){for(const s of stock){s.ph+=dt;if(s.jump>0)s.jump=Math.max(0,s.jump-dt);if(s.el&&(s.elT-=dt)<0)hush(s);if(s.T>0)s.T-=dt;const v=s.k==='ushi'?.55:1.05;
  if(s.path.length){const[q,z]=s.path[0],d=Math.hypot(q-s.lx,z-s.lz);if(d<v*dt+.02){s.lx=q;s.lz=z;s.path.shift();if(!s.path.length){s.mv=null;s.tm=1.5+Math.random()*5}}else{s.lx+=(q-s.lx)/d*v*dt;s.lz+=(z-s.lz)/d*v*dt;const e=funDir(s.b,(q-s.lx)/d,(z-s.lz)/d);s.yaw=Math.atan2(e[0],e[1]);s.mv={}}}
  else if((s.tm-=dt)<0){const A=Math.random()<.65,t=A?[7.9+Math.random()*3.2,4.6+Math.random()*2.6]:[1.8+Math.random()*5,6.7+Math.random()*.5];if(A!==s.lx>7.5)s.path.push([7.9,7]);s.path.push(t);s.tm=1;if(Math.random()<.22&&!fes)say(s,one(FOLK[s.k].say),2)}
  const[X,Z]=funAt(s.b,s.lx,s.lz);s.p=[X,s.b.o[1]+1,Z];s.x=Math.floor(X);s.y=s.b.o[1]+1;s.z=Math.floor(Z)}}
function farmNear(k){let b=null,bd=2.3;for(const s of stock){const d=Math.hypot(s.p[0]-k.p[0]-Math.sin(hero.yaw)*.5,s.p[2]-k.p[2]-Math.cos(hero.yaw)*.5);if(d<bd-(s.T<=0?0:.4)&&Math.abs(s.p[1]-k.p[1])<1.6){bd=d;b=s}}return b&&{s:b,t:b.T<=0?(b.k==='ushi'?'ミルクを もらう':'たまごを もらう'):b.T>9&&bag.rice>0?'えさを あげる（お米 1）':FOLK[b.k].n+'を なでる'}}
const hearts=(p,n)=>{if(!calm)for(let i=0;i<n;i++)bits.push({p:[p[0]+(Math.random()-.5)*.7,p[1]+.9+Math.random()*.4,p[2]+(Math.random()-.5)*.7],v:[(Math.random()-.5)*.6,1.1+Math.random()*.6,(Math.random()-.5)*.6],c:[1,.45,.6],l:1,s:.06,g:-.2,mist:1,lit:1})};
function farmDo(n){const s=n.s,k=walk;s.path=[];s.mv=null;s.tm=2.2;hero.yaw=Math.atan2(s.p[0]-k.p[0],s.p[2]-k.p[2]);s.yaw=hero.yaw+Math.PI;s.jump=.35;hero.st='work';k.act=.3;const cry=()=>{if(!mute&&ac&&nb)s.k==='ushi'?tone(190,.1,.55,'sawtooth',130):[900,760].forEach((f,i)=>tone(f,.07,.09,'square',f*1.2,i*.12))};cry();
 if(s.T<=0){const g=GOODS[s.k];gain(g,1);s.T=70+Math.random()*40;hearts(s.p,4);heroSay(g==='egg'?'ほかほかの たまごじゃ':'しぼりたてで ござる',1.8);if(!mute&&ac&&nb)[784,1047].forEach((f,i)=>tone(f,.09,.16,'triangle',f,i*.08));return}
 if(s.T>9&&bag.rice>0){gain('rice',-1);s.T=3;hearts(s.p,8);return say(s,s.k==='ushi'?'モ〜♪':'コッコッ♪',2)}hearts(s.p,3);if(Math.random()<.4)heroSay('よしよし',1.2)}
/* もらえるとき：頭の上に たまご・ミルク */
function drawFarm(){const n=1-.4*env.night[0],K=c=>c.map(v=>v*n);for(const s of stock){if(s.T>0||!inView(...s.p,2))continue;const y=s.p[1]+(s.k==='ushi'?1.55:1.05)+Math.sin(clock*3+s.ph)*.06,p=(a,b,h,v,c)=>cube([s.p[0]-h,y+a,s.p[2]-h],[s.p[0]+h,y+b,s.p[2]+h],K(c),1);if(s.k==='niwa'){p(0,.24,.12,0,[1,.97,.88]);p(.05,.32,.08,0,[1,.97,.88])}else{p(0,.3,.12,0,[.97,.98,1]);p(.3,.38,.07,0,[.97,.98,1]);p(.38,.44,.09,0,[.35,.6,.95])}}}
/* ---------- 田んぼ ---------- */
let crops=[];const growT=new Map();
function cropTick(dt){let ch=false;for(const c of crops){let t=growT.get(c.i);if(t===undefined){let wet=false;for(let b=-4;b<5&&!wet;b++)for(let a=-4;a<5&&!wet;a++)for(let e=-2;e<1;e++)if(isW(get(c.x+a,c.y+e,c.z+b))){wet=true;break}t=(wet?20:42)*(.8+Math.random()*.4)}t-=dt;if(t>0){growT.set(c.i,t);continue}growT.delete(c.i);if(w[c.i]===RICE1||w[c.i]===RICE2){w[c.i]++;mark(c.x,c.z);ch=true}}
 if(ch){field();saveSoon()}}
/* 実った稲をかりとる。近くの分をまとめて、足もとから外へ さくさくと */
function ripeNear(p,R){const o=[],X=Math.floor(p[0]),Y=Math.floor(p[1]+.1),Z=Math.floor(p[2]),n=Math.ceil(R);for(let y=Y-1;y<Y+2;y++)for(let z=Z-n;z<=Z+n;z++)for(let x=X-n;x<=X+n;x++)if(inside(x,y,z)&&w[ix(x,y,z)]===RICE3){const d=Math.hypot(x+.5-p[0],z+.5-p[2]);if(d<=R)o.push([x,y,z,d])}return o.sort((a,b)=>a[3]-b[3])}
function reap(L){const k=walk;if(!k||!L.length)return;for(const[x,y,z]of L){const i=ix(x,y,z);w[i]=RICE1;growT.delete(i);mark(x,z)}field();saveSoon();gain('rice',L.length*2);k.reaped=performance.now();hero.yaw=Math.atan2(L[0][0]+.5-k.p[0],L[0][2]+.5-k.p[2]);hero.st='work';k.act=.22+Math.min(.5,L.length*.03);
 const m=Math.max(1,Math.ceil(L.length/8));L.forEach(([x,y,z],j)=>setTimeout(()=>{if(!walk)return;crumble(x,y,z,RICE3,L.length>8?6:10);if(j%m===0)hit(8,0,true);wake()},Math.min(j*45,420)));
 if(!told.has('rice')){told.add('rice');brief('お米がとれた！ たき火のそばで、りょうりできるよ',3600)}}
function tapRice(px,py){const k=walk;if(!k||k.ride||k.use||k.fish||k.cook>0)return false;for(const[a,b]of[[0,0],[0,-9],[0,9],[-9,0],[9,0]]){const q=cast(ray(px+a,py+b));if(!q||!inside(...q.c)||get(...q.c)!==RICE3)continue;const c=q.c;if(Math.hypot(c[0]+.5-k.p[0],c[2]+.5-k.p[2])>REACH)return false;reap(ripeNear([c[0]+.5,c[1],c[2]+.5],1.5));return true}return false}
/* ---------- 海の向こうの島 ---------- */
/* 世界をひろげてできた海にだけ作るので、いままでの土地や建てた物にはさわらない */
const ISLES=[{n:'やしの島',at:[96,224],R:22,b:66,g:{coco:3,dia:2},say:'ヤシの実が なってるよ。おいしいよ'},{n:'火山の島',at:[226,92],R:24,b:67,g:{dia:3,cry:10},say:'山の中に つづく穴が あるみたい'},{n:'いせきの島',at:[222,224],R:22,b:68,g:{dia:5},say:'むかしの石の建物が のこっているよ'}];
const palms=[],isleSeen=new Set(),isleGot=new Set(),BOXAT=[];
const isleOk=o=>['s','g'].map(k=>(Array.isArray(o?.[k])?o[k]:[]).filter(i=>ISLES[i])),isleData=()=>({s:[...isleSeen],g:[...isleGot]}),saveIsle=()=>store('isle',JSON.stringify(isleData())),addIsle=o=>{const[s,g]=isleOk(o);s.forEach(i=>isleSeen.add(i));g.forEach(i=>isleGot.add(i))};
try{addIsle(JSON.parse(load('isle')))}catch{}
/* 島の形（いつも同じ） */
const isleH=(q,x,z)=>{const[a,b]=ISLES[q].at,d=Math.hypot(x-a,z-b),g=Math.atan2(z-b,x-a),r=ISLES[q].R*(.8+noise(Math.cos(g)*1.7+q*9+5,Math.sin(g)*1.7+5,401)*.34),e=1-d/r;if(e<=0)return 0;const n=noise(x/5,z/5,402+q);if(q===1)return GROUND+Math.min(16,Math.floor(Math.pow(Math.max(0,e-.2),1.05)*21+n*1.6*(e>.25)));return GROUND+(q?e>.24?1:0:Math.floor(Math.max(0,e-.3)*5+n*.9*(e>.4)))};
{const q=0,[a,b]=ISLES[0].at;for(const[x,z]of[[-6,-7],[5,-9],[10,-2],[-11,1],[-7,8],[3,9],[10,7],[-1,-13],[-13,-6]]){const X=a+x,Z=b+z,t=isleH(q,X,Z);if(t)palms.push({x:X,z:Z,y:t,h:6+(X*7+Z)%2,T:0})}
 BOXAT.push([a+1,isleH(0,a+1,b)+1,b],[226,GROUND+1,92],[222,GROUND+7,224])}
function addIsles(){const S=(x,y,z,k)=>{if(inside(x,y,z))w[ix(x,y,z)]=k?id(k):0},box=(x0,y0,z0,x1,y1,z1,k)=>{for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)S(x,y,z,k)},G=GROUND;
 ISLES.forEach((I,q)=>{const[a,b]=I.at;for(let z=b-32;z<=b+31;z++)for(let x=a-32;x<=a+31;x++){if(!inside(x,0,z)||x<LW&&z<LW)continue;const t=isleH(q,x,z);if(!t)continue;const n=noise(x/4,z/4,411),d=Math.hypot(x-a,z-b),edge=[[2,0],[-2,0],[0,2],[0,-2]].some(([p,r])=>!isleH(q,x+p,z+r)),top=edge||q===0&&t<G+1?'砂':q===1?t>G+2?n>.58?'黒':'石':n>.55?'砂':'草':'草';
   for(let y=0;y<=t;y++)S(x,y,z,y===t?top:y>t-3&&top!=='石'&&top!=='黒'?top==='砂'?'砂':'土':'石');if(top==='草'&&hs(x,z,412)>.9)S(x,t+1,z,'花')}});
 /* やしの島 */
 for(const p of palms){S(p.x,p.y+1,p.z,0);const T=p.y+p.h;for(let y=p.y+1;y<=T;y++)S(p.x,y,p.z,'丸太');S(p.x,T+1,p.z,'葉');for(const[c,d]of D4){for(let k=1;k<4;k++)S(p.x+c*k,T+(k<3?1:0),p.z+d*k,'葉');S(p.x+c*3,T-1,p.z+d*3,k3(c,d))}for(const c of[-1,1])for(const d of[-1,1])S(p.x+c,T+1,p.z+d,'葉')}
 {const[a,b]=ISLES[0].at;for(let z=-2;z<3;z++)for(let x=-2;x<3;x++)if(Math.abs(x)+Math.abs(z)<4&&isWalk(get(a+1+x,isleH(0,a+1+x,b+z)+1,b+z)))S(a+1+x,isleH(0,a+1+x,b+z)+1,b+z,0)}
 /* 火山の島：火口、山の中の部屋、温泉 */
 {const[a,b]=ISLES[1].at;for(let z=-4;z<=4;z++)for(let x=-4;x<=4;x++){const d=Math.hypot(x,z);if(d<3.4){for(let y=G+13;y<H-1;y++)S(a+x,y,b+z,0);S(a+x,G+12,b+z,'黒');S(a+x,G+11,b+z,'石')}if(d<1.9)S(a+x,G+13,b+z,'たき火')}
  for(let y=0;y<6;y++)for(let z=-6;z<=6;z++)for(let x=-6;x<=6;x++)if(Math.hypot(x,z,y*1.05)<6)S(a+x,G+1+y,b+z,0);
  for(let z=-6;z<=6;z++)for(let x=-6;x<=6;x++)if(Math.hypot(x,z)<6.2)S(a+x,G,b+z,'石');
  for(let z=3;z<25;z++)for(let x=-1;x<2;x++){if(!isleH(1,a+x,b+z))continue;for(let y=1;y<4;y++)S(a+x,G+y,b+z,0);if(get(a+x,G,b+z)!==SAND)S(a+x,G,b+z,z>14?'砂':'石')}
  for(let y=0;y<6;y++)for(let z=-8;z<=8;z++)for(let x=-8;x<=8;x++){const v=get(a+x,G+1+y,b+z);if(v!==4&&v!==22||!FACE.some(f=>!get(a+x+f[0][0],G+1+y+f[0][1],b+z+f[0][2])))continue;const r=hs(a+x+y*31,b+z,413);if(Math.hypot(x,z)<7.6&&(Math.abs(x)>2||z<3)){if(r>.93)S(a+x,G+1+y,b+z,'ダイヤの原石');else if(r>.7)S(a+x,G+1+y,b+z,'水晶の原石')}}
  for(const z of[9,15])for(const x of[-2,2])if(get(a+x,G+2,b+z)===4)S(a+x,G+2,b+z,'ランプ');
  const X=a-15,Z=b+9;for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++){if(!isleH(1,X+x,Z+z))continue;const d=Math.max(Math.abs(x),Math.abs(z));for(let y=G+1;y<G+6;y++)S(X+x,y,Z+z,0);if(d===3)S(X+x,G,Z+z,'石');else{S(X+x,G,Z+z,'水');S(X+x,G-1,Z+z,'砂')}}}
 /* いせきの島 */
 {const[a,b]=ISLES[2].at,g=G+1;for(let k=0;k<5;k++){const r=7-k;box(a-r,g+1+k,b-r,a+r,g+1+k,b+r,k%2?'レンガ':'石')}box(a-1,g+1,b+4,a+1,g+5,b+8,0);for(let k=0;k<5;k++)box(a-1,g+1,b+8-k,a+1,g+1+k,b+8-k,'白壁');
  for(const x of[-3,3])for(const z of[-3,3]){box(a+x,g+6,b+z,a+x,g+9,b+z,'石');S(a+x,g+10,b+z,'水晶ランプ')}
  for(let k=0;k<10;k++){const t=(k+.5)/10*6.283,x=a+Math.round(Math.cos(t)*12),z=b+Math.round(Math.sin(t)*12),h=2+(hs(k,3,414)*4|0),y=isleH(2,x,z);if(!y||Math.abs(x-a)<3&&z>b)continue;box(x,y+1,z,x,y+h,z,k%3?'石':'レンガ');if(k%3===0)S(x,y+h+1,z,'葉')}
  for(const x of[-2,2])box(a+x,g+1,b+12,a+x,g+5,b+12,'赤');box(a-3,g+6,b+12,a+3,g+6,b+12,'黒');box(a-2,g+4,b+12,a+2,g+4,b+12,'赤');
  for(const[x,z]of[[-12,8],[12,9],[-9,-11],[10,-11]]){const y=isleH(2,a+x,b+z);if(!y)continue;for(let h=1;h<6;h++)S(a+x,y+h,b+z,'丸太');for(let h=4;h<8;h++)for(let r=-2;r<3;r++)for(let c=-2;c<3;c++)if(Math.abs(c)+Math.abs(r)+(h===7?1.6:0)+(h===4?.6:0)<3.4&&!get(a+x+c,y+h,b+z+r))S(a+x+c,y+h,b+z+r,'さくら')}}
}
const k3=()=>'葉',isWalk=v=>v===FLOWER;
const hasIsles=()=>ISLES.some(I=>w[ix(I.at[0],0,I.at[1])]);
/* 近くにあるもの：宝箱・ヤシの実 */
function isleNear(k){const x=k.p[0]+Math.sin(hero.yaw)*.6,z=k.p[2]+Math.cos(hero.yaw)*.6;for(let i=0;i<BOXAT.length;i++){const b=BOXAT[i];if(!isleGot.has(i)&&Math.hypot(b[0]+.5-x,b[2]+.5-z)<1.9&&Math.abs(b[1]-k.p[1])<1.7)return{i,t:'宝箱を あける'}}
 for(const p of palms)if(p.T<=0&&Math.hypot(p.x+.5-x,p.z+.5-z)<1.8&&Math.abs(p.y+1-k.p[1])<2.2&&get(p.x,p.y+2,p.z)===9&&get(p.x,p.y+p.h,p.z)===9)return{p,t:'ヤシの実を とる'};return null}
function isleDo(n){hero.st='work';walk.act=.3;if(n.p){const p=n.p;p.T=60+Math.random()*30;hero.yaw=Math.atan2(p.x+.5-walk.p[0],p.z+.5-walk.p[2]);gain('coco',2);crumble(p.x+Math.sin(clock)*.4,p.y+p.h-1,p.z,7,8);if(!mute&&ac&&nb){hiss(900,1.2,.16,.14,'bandpass');tone(300,.09,.16,'triangle',150,.12)}if(!told.has('coco')){told.add('coco');brief('ヤシの実は そのまま食べられるよ。足が 速くなる！',3200)}return}
 const i=n.i,I=ISLES[i],b=BOXAT[i];isleGot.add(i);saveIsle();for(const k in I.g)gain(k,I.g[k]);if(!ask.got.includes(I.b)){ask.got.push(I.b);saveAsk()}
 if(!calm)for(let q=0;q<40;q++)bits.push({p:[b[0]+.5,b[1]+.7,b[2]+.5],v:[(Math.random()-.5)*5,3+Math.random()*4,(Math.random()-.5)*5],c:[[1,.83,.3],[1,.96,.72],[.6,.95,1]][q%3],l:1,s:.07,g:9,lit:1});if(!mute&&ac&&nb)[523,659,784,1047,1319,1568].forEach((f,q)=>tone(f,.11,.28,'triangle',f,q*.1));
 $('lvh').textContent='お宝を 見つけた！';const x=$('lvb'),c=bpIcon(I.b,false,220),g=document.createElement('div');c.className='prize';g.className='cost';for(const k in I.g)g.append(chipOf(k,'+'+I.g[k]));x.replaceChildren(c,Object.assign(document.createElement('h3'),{className:'big',textContent:`設計図「${BP[I.b].n}」`}),g);$('lvup').showModal()}
let isleT=0,crabs=null;
const sailBox=$('sail');
function isleTick(dt){for(const p of palms)if(p.T>0)p.T-=dt;const k=walk;
 if(!k||titleOn){sailBox.hidden=true;return}
 const P=k.p;for(let i=0;i<ISLES.length;i++){const I=ISLES[i],d=Math.hypot(P[0]-I.at[0],P[2]-I.at[1]);
  if(d<I.R+3&&!isleSeen.has(i)){isleSeen.add(i);saveIsle();news(`${I.n}を 見つけた！（${isleSeen.size} / ${ISLES.length}） ${I.say}`,blockIcon(id(['葉','黒','レンガ'][i])),[BOXAT[i][0],0,BOXAT[i][2]]);if(!mute&&ac&&nb)[523,659,784,1047].forEach((f,q)=>tone(f,.1,.3,'triangle',f,q*.13))}
  if(i===1&&d<120&&!calm&&bits.length<150){if(Math.random()<dt*5)bits.push({p:[I.at[0]+.5+(Math.random()-.5)*4,GROUND+16,I.at[1]+.5+(Math.random()-.5)*4],v:[.5+Math.random()*.4,1.6+Math.random(),(Math.random()-.5)*.4],c:[.5,.47,.5],l:3.4,s:.22+Math.random()*.25,g:-.1,mist:1});if(d<50&&Math.random()<dt*5)bits.push({p:[I.at[0]-14.5+(Math.random()-.5)*4,GROUND+1,I.at[1]+9.5+(Math.random()-.5)*4],v:[0,.7,0],c:[1,1,1],l:1.4,s:.1,g:-.1,mist:1})}}
 /* かに */
 {const I=ISLES[0],d=Math.hypot(P[0]-I.at[0],P[2]-I.at[1]);if(d<48&&!calm){if(!crabs){crabs=[];for(let t=0;t<400&&crabs.length<6;t++){const g=Math.random()*6.28,r=10+Math.random()*12,x=I.at[0]+Math.cos(g)*r,z=I.at[1]+Math.sin(g)*r;if(!seaAt(x,z)&&get(Math.floor(x),colTop[Math.floor(x)+Math.floor(z)*W],Math.floor(z))===SAND)crabs.push({x,z,y:0,a:g,s:0,t:Math.random()*2})}}
   for(const c of crabs){if((c.t-=dt)<0){c.s=c.s?0:(Math.random()<.5?1:-1)*(.7+Math.random()*.6);c.t=.6+Math.random()*2;if(Math.random()<.3)c.a+=Math.random()*2-1}const run=Math.hypot(P[0]-c.x,P[2]-c.z)<2.2?2.4:1;if(run>1&&!c.s)c.s=1;if(c.s){const X=c.x+Math.cos(c.a)*c.s*run*dt,Z=c.z-Math.sin(c.a)*c.s*run*dt;if(!seaAt(X,Z)&&colTop[Math.floor(X)+Math.floor(Z)*W]===colTop[Math.floor(c.x)+Math.floor(c.z)*W]&&!get(Math.floor(X),colTop[Math.floor(X)+Math.floor(Z)*W]+1,Math.floor(Z))){c.x=X;c.z=Z}else c.s*=-1}c.y=colTop[Math.floor(c.x)+Math.floor(c.z)*W]+1}}else crabs=null}
 /* 舟の上の道しるべ */
 if((isleT-=dt)>0)return;isleT=.12;const v=k.ride,on=v?.t==='boat'&&seaAt(v.p[0],v.p[2]);sailBox.hidden=!on;if(!on)return;
 const l=ISLES.map((I,i)=>({n:isleSeen.has(i)?I.n:'まだ見ぬ島',x:I.at[0],z:I.at[1],R:I.R,o:isleSeen.has(i)?1:0,d:Math.hypot(I.at[0]-v.p[0],I.at[1]-v.p[2])})).filter(I=>I.d>I.R+4).sort((a,b)=>a.o-b.o||a.d-b.d),t=[l[0],{n:'おうち',x:HOME[0][0],z:HOME[0][1],d:Math.hypot(HOME[0][0]-v.p[0],HOME[0][1]-v.p[2]),R:0}].filter(Boolean);
 while(sailBox.children.length<t.length){const e=document.createElement('div');e.append(document.createElement('i'),document.createElement('span'));sailBox.append(e)}
 [...sailBox.children].forEach((e,i)=>{e.hidden=!t[i];if(!t[i])return;const x=t[i].x-v.p[0],z=t[i].z-v.p[2],f=[-Math.sin(cam.yaw),-Math.cos(cam.yaw)];e.firstChild.style.transform=`rotate(${Math.atan2(-f[1]*x+f[0]*z,f[0]*x+f[1]*z)}rad)`;e.lastChild.textContent=`${t[i].n} あと${Math.max(1,Math.round(t[i].d-t[i].R))}`})}
function drawIsle(){const n=1-.5*env.night[0],K=(r,g,b)=>[r*n,g*n,b*n];
 BOXAT.forEach((b,i)=>{const x=b[0]+.5,y=b[1],z=b[2]+.5;if(y>=cut||Math.hypot(x-eye[0],z-eye[2])>70||!inView(x,y+.5,z,1.2))return;const got=isleGot.has(i),B=(a,c,d,e,f,g,q)=>cube([x+a,y+c,z+d],[x+e,y+f,z+g],q,1),k=i===1?[.62,.36,.18]:K(.62,.36,.18),au=i===1?[1,.8,.24]:K(1,.8,.24);B(-.42,0,-.3,.42,.42,.3,k);for(const a of[-.44,.34])B(a,0,-.32,a+.1,.44,.32,au);if(got){B(-.42,.42,-.42,.42,.9,-.3,k);B(-.36,.38,-.24,.36,.43,.24,K(.16,.09,.06))}else{B(-.42,.42,-.3,.42,.7,.3,k);B(-.44,.4,-.32,.44,.46,.32,au);B(-.09,.32,.3,.09,.54,.36,au);if(!calm&&Math.random()<.12)bits.push({p:[x+(Math.random()-.5),y+.5+Math.random()*.6,z+(Math.random()-.5)],v:[0,.5,0],c:[1,.93,.5],l:.8,s:.045,g:-.2,mist:1,lit:1})}});
 for(const p of palms){if(p.T>0||Math.hypot(p.x-eye[0],p.z-eye[2])>75||p.y+p.h>=cut||get(p.x,p.y+p.h,p.z)!==9||!inView(p.x+.5,p.y+p.h,p.z+.5,1.5))continue;for(const[a,c]of[[.72,.1],[-.65,.3],[.1,-.7]]){const q=[p.x+.5+a,p.y+p.h+.62,p.z+.5+c];cube(q.map((v,j)=>v-(j===1?.26:.2)),q.map((v,j)=>v+(j===1?.26:.2)),K(.5,.32,.17),1);cube([q[0]-.21,q[1]+.1,q[2]-.21],[q[0]+.21,q[1]+.2,q[2]+.21],K(.62,.42,.24),1)}}
 if(crabs)for(const c of crabs){if(!inView(c.x,c.y,c.z,.8))continue;const f=[Math.sin(c.a),0,Math.cos(c.a)],r=[Math.cos(c.a),0,-Math.sin(c.a)],m=c.s?Math.sin(clock*22)*.04:0,B=(x,y,z,h,v,t,q)=>obox([c.x+r[0]*x+f[0]*z,c.y+y,c.z+r[2]*x+f[2]*z],[r,[0,1,0],f],[h,v,t],q),R1=K(.93,.32,.22),R2=K(.78,.22,.17);B(0,.17,0,.2,.09,.14,R1);for(const s of[-1,1]){B(s*.3,.2,.15,.08,.07,.08,R1);B(s*.09,.32,.11,.025,.07,.025,K(1,1,1));B(s*.09,.39,.115,.035,.03,.035,K(.1,.08,.1));for(const z of[-.09,.03])B(s*.25,.07+(z>0?m:-m)*s,z,.07,.05,.025,R2)}}}
/* ---------- おにぎり ---------- */

function cook(){const k=walk;if(!k||k.cook>0||!bag.rice)return;k.cook=1.8;gain('rice',-1);hero.st='work';k.act=1.8;heroSay('にぎ、にぎ…',1.7)}
function foodTick(k,dt){if(k.cook>0){if(!calm&&Math.random()<dt*9)bits.push({p:[hero.p[0]+(Math.random()-.5)*.5,hero.p[1]+1,hero.p[2]+(Math.random()-.5)*.5],v:[0,.9,0],c:[1,1,1],l:.6,s:.06,g:-.4,mist:1});if((k.cook-=dt)<=0){gain('oni',1);heroSay('おにぎり、できたでござる！',2);if(!mute&&ac&&nb)[659,880].forEach((f,i)=>tone(f,.1,.2,'triangle',f,i*.1))}}
 if(k.eat>0&&(k.eat-=dt)<=0){const F=FOOD[k.food]||FOOD.oni;k.power=Math.max(k.power||0,F.s);if(F.j)k.pj=1;heroSay(F.j?'うまい！ からだが 軽い！':'うまい！ 力がみなぎる！',2.2);brief(`${F.n}で、${FEFF(F)}よ`,2800);if(!mute&&ac&&nb)[523,659,784].forEach((f,i)=>tone(f,.1,.2,'triangle',f,i*.08))}
 if(k.power>0){k.power-=dt;if(!calm&&Math.random()<dt*6)bits.push({p:[hero.p[0]+(Math.random()-.5)*.8,hero.p[1]+Math.random()*1.2,hero.p[2]+(Math.random()-.5)*.8],v:[0,1,0],c:[1,.9,.45],l:.5,s:.04,g:0,mist:1,lit:1});if(k.power<=0)k.pj=0;if(k.power<=0)heroSay('おなかが すいてきたな…',1.8)}}
/* ---------- トロッコと舟 ---------- */
let rides=[],near2=null,nearS=null,nearF=null,nearM=null,nearZ=null,nearA=null,nearR=[],nearI=null;const RMAX=16;
const saveRides=()=>store('rides',JSON.stringify(rides.map(v=>[v.t,+v.p[0].toFixed(2),+v.p[1].toFixed(2),+v.p[2].toFixed(2),+v.yaw.toFixed(2)])));
const newRide=(t,p,yaw)=>({t,p:[...p],yaw,sp:0,v:[0,0],A:null,B:null,s:0,pit:0,ph:Math.random()*6});
const ridesOk=a=>(Array.isArray(a)?a:[]).filter(e=>Array.isArray(e)&&(e[0]==='cart'||e[0]==='boat')&&e.slice(1,5).every(Number.isFinite)).slice(0,RMAX);
function loadRides(fresh){rides=[];if(walk)walk.ride=null;if(fresh){saveRides();return}try{rides=ridesOk(JSON.parse(load('rides'))).map(e=>newRide(e[0],e.slice(1,4),e[4]))}catch{}}
const waterY=(x,z,y)=>{if(seaAt(x,z)&&y<14)return SEA;x=Math.floor(x);z=Math.floor(z);for(let q=Math.min(H-1,Math.floor(y)+1);q>=Math.max(0,y-6);q--){const v=get(x,q,z);if(isW(v))return isW(get(x,q+1,z))?null:q+.87;if(v&&!airy(v))return null}return null};
function putRide(t){const f=[Math.sin(hero.yaw),Math.cos(hero.yaw)],p=walk.p;if(rides.length>=RMAX)return heroSay('もう置けぬでござる',1);
 if(t==='boat'){for(let d=1.1;d<3.6;d+=.25){const x=p[0]+f[0]*d,z=p[2]+f[1]*d,y=waterY(x,z,p[1]);if(y!==null&&boatFits(x,z,y)){rides.push(newRide('boat',[x,y,z],hero.yaw));hit(SRC,0);saveRides();return heroSay('舟を うかべたぞ',1.3)}}return heroSay('水のほうを向いて おくでござる',1.6)}
 const y0=Math.floor(p[1]+.02);for(const d of[0,.8,1.3,2])for(const e of[0,-1,1]){const x=Math.floor(p[0]+f[0]*d),z=Math.floor(p[2]+f[1]*d);if(railAt(x,y0+e,z)&&!rides.some(v=>v.t==='cart'&&Math.hypot(v.p[0]-x-.5,v.p[2]-z-.5)<.9)){rides.push(newRide('cart',[x+.5,y0+e,z+.5],hero.yaw));hit(4,0);saveRides();return heroSay('トロッコ、よし！',1.3)}}heroSay('線路の上に おくでござる',1.6)}
const boatFits=(x,z,y)=>[[-.42,-.42],[.42,-.42],[-.42,.42],[.42,.42]].every(([a,b])=>{const q=waterY(x+a,z+b,y);return q!==null&&q<=y+.35&&(!firm(x+a,y+.5,z+b)||get(Math.floor(x+a),Math.floor(y+.5),Math.floor(z+b))===WHEEL)});
const mid=c=>c[1]+(railUp(...c)>=0?.5:0),opts=(c,no)=>{const o=[];for(let d=0;d<4;d++){const n=railTo(c[0],c[1],c[2],d);if(n&&!(no&&n[0]===no[0]&&n[2]===no[2]))o.push([...n,d])}return o};
function cartTick(v,dt,go,m){const on=v===walk?.ride;if(!v.A){const c=[Math.floor(v.p[0]),Math.round(v.p[1]-.1),Math.floor(v.p[2])];v.A=[0,-1,1].map(e=>[c[0],c[1]+e,c[2]]).find(c=>railAt(...c))||null}
 if(!v.A||!railAt(...v.A)){v.A=v.B=null;v.sp=0;if(!firm(v.p[0],v.p[1]-.05,v.p[2])&&v.p[1]>1)v.p[1]-=Math.min(.3,dt*8);else v.p[1]=Math.ceil(v.p[1]-.05);return}
 if(!v.B||!railAt(...v.B)){const f=[Math.sin(v.yaw),Math.cos(v.yaw)];v.B=opts(v.A).sort((a,b)=>D4[b[3]][0]*f[0]+D4[b[3]][1]*f[1]-D4[a[3]][0]*f[0]-D4[a[3]][1]*f[1])[0]||null;v.s=0;if(!v.B){v.sp=0;v.p=[v.A[0]+.5,mid(v.A),v.A[2]+.5];return}}
 const flip=()=>{[v.A,v.B]=[v.B,v.A];v.s=1-v.s};let dir=[v.B[0]-v.A[0],v.B[2]-v.A[2]],want=on?v.sy||0:0;const side=on?v.sx||0:0;
 if(want<-.25&&v.sp<.6){flip();v.sp=.3;want=-want}if(want>.2)v.sp+=8*dt*want;else if(want<-.25)v.sp-=15*dt;v.sp-=(mid(v.B)-mid(v.A))*7*dt+v.sp*(on?.16:.4)*dt;if(v.sp<0){flip();v.sp=-v.sp*.9}v.sp=Math.min(12,v.sp);if(!want&&v.sp<.12&&mid(v.A)===mid(v.B))v.sp=0;
 v.s+=v.sp*dt;let g=0;while(v.s>=1&&g++<4){const old=v.A,o=opts(v.B,old);dir=[v.B[0]-v.A[0],v.B[2]-v.A[2]];v.A=v.B;v.s-=1;if(!o.length){if(v.sp>4){heroSay&&on&&heroSay('終点でござる！',1.2);spray(v.p,[1,.8,.4],8,3)}v.B=old;v.s=0;v.sp=0;break}
  const val=q=>{const e=D4[q[3]];return(e[0]===dir[0]&&e[1]===dir[1]?.45:0)+(e[0]*-dir[1]+e[1]*dir[0])*side};v.B=o.sort((a,b)=>val(b)-val(a))[0]}
 const a=mid(v.A),b=mid(v.B),e=Math.max(v.A[1],v.B[1]),y=v.s<.5?a+(e-a)*v.s*2:e+(b-e)*(v.s*2-1),dx=v.B[0]-v.A[0],dz=v.B[2]-v.A[2],px=v.p[0],pz=v.p[2];v.p=[v.A[0]+.5+dx*v.s,y,v.A[2]+.5+dz*v.s];
 const t=Math.atan2(dx,dz);v.yaw+=Math.atan2(Math.sin(t-v.yaw),Math.cos(t-v.yaw))*Math.min(1,dt*(6+v.sp));const sl=v.s<.5?(e-a)*2:(b-e)*2;v.pit+=(Math.atan(sl)-v.pit)*Math.min(1,dt*10);v.ph+=v.sp*dt;
 if(on&&v.sp>1&&!mute&&ac&&nb&&(v.snd=(v.snd||0)+v.sp*dt)>1.1){v.snd=0;hiss(700,2,.045,.05,'bandpass');tone(140,.03,.05,'triangle',110)}}
function boatTick(v,dt,go,m){const on=v===walk?.ride,e=1-Math.exp(-dt*(on&&go?1.7:.8)),x0=Math.floor(v.p[0]),z0=Math.floor(v.p[2]);v.ph+=dt;let fx=0,fz=0;const q=Math.floor(v.p[1]);if(inside(x0,q,z0)){const d=flowDir[ix(x0,q,z0)];if(d&&d<5){fx=D4[d-1][0]*2.2;fz=D4[d-1][1]*2.2}}
 const mx=(on&&go?go[0]*8.2*m:0)+fx,mz=(on&&go?go[2]*8.2*m:0)+fz;v.v[0]+=(mx-v.v[0])*e;v.v[1]+=(mz-v.v[1])*e;const sp=Math.hypot(...v.v);v.sp=sp;const n=Math.max(1,Math.ceil(sp*dt/.2));
 for(let i=0;i<n;i++)for(const a of[0,1]){const p=[...v.p];p[a*2]+=v.v[a]*dt/n;if(boatFits(p[0],p[2],v.p[1]))v.p=p;else{if(on&&Math.abs(v.v[a])>4)hit(10,0,true);v.v[a]*=-.15}}
 for(const a of[0,2])v.p[a]=Math.min(W+56,Math.max(-56,v.p[a]));let y=waterY(v.p[0],v.p[2],v.p[1]);if(y!==null){for(const a of[-.42,.42])for(const b of[-.42,.42]){const q=waterY(v.p[0]+a,v.p[2]+b,v.p[1]);if(q!==null&&q>y&&q<y+1.2)y=q}v.p[1]+=(y-v.p[1])*Math.min(1,dt*6)}
 if(sp>.5){const t=Math.atan2(v.v[0],v.v[1]);v.yaw+=Math.atan2(Math.sin(t-v.yaw),Math.cos(t-v.yaw))*Math.min(1,dt*2.6)}if(on&&sp>2.5&&Math.random()<dt*sp*2.2&&bits.length<130)spray([v.p[0]-Math.sin(v.yaw)*.9,v.p[1],v.p[2]-Math.cos(v.yaw)*.9],[.9,.97,1],1,1.4)}
function ridesTick(dt){for(const v of rides){if(v===walk?.ride)continue;if(v.t==='cart'){if(v.sp||!v.A||!railAt(...v.A)||mid(v.A)!==v.p[1])cartTick(v,dt,null,0)}else boatTick(v,dt,null,0)}}
function getOn(v){const k=walk;k.ride=v;k.sl=0;k.v=[0,0,0];k.lift=0;heroSay(v.t==='boat'?'いざ、船出じゃ！':'しゅっぱつ、しんこう！',1.6);brief(v.t==='boat'?'スティックの向きに こぐよ':'スティックを前に倒すと進むよ',2600)}
function getOff(){const k=walk,v=k.ride;if(!v)return;k.ride=null;hero.st='idle';let best=null,bd=9;const x0=Math.floor(v.p[0]),z0=Math.floor(v.p[2]),y0=Math.floor(v.p[1]+.3);for(let z=z0-3;z<=z0+3;z++)for(let x=x0-3;x<=x0+3;x++)for(let y=y0-2;y<=y0+2;y++){if(!firm(x+.5,y-.5,z+.5)||bump(x+.5,y,z+.5)||isW(get(x,y,z))||x===x0&&z===z0)continue;const d=Math.hypot(x+.5-v.p[0],z+.5-v.p[2])+Math.abs(y-v.p[1])*.7+(railAt(x,y,z)?.8:0);if(d<bd){bd=d;best=[x+.5,y,z+.5]}}
 k.p=best||[v.p[0]+Math.cos(v.yaw)*.9,v.p[1]-.5,v.p[2]-Math.sin(v.yaw)*.9];k.v=[0,0,0];v.v=[0,0];saveRides()}
function rideStep(k,dt,go,m){const v=k.ride;if(!rides.includes(v)){k.ride=null;return}v.sx=k.in[0];v.sy=k.in[1];v.t==='cart'?cartTick(v,dt,go,m):boatTick(v,dt,go,m);
 k.p=[v.p[0],v.p[1]+(v.t==='cart'?.22:.05),v.p[2]];if(k.jump>0){k.jump=0;return getOff()}hero.yaw=v.yaw;hero.p=[k.p[0],k.p[1]+(v.t==='boat'?Math.sin(v.ph*1.8)*.05:0),k.p[2]];hero.slide=false;hero.mv=null;hero.st='ride';hero.ph+=dt;hero.x=Math.floor(k.p[0]);hero.z=Math.floor(k.p[2]);hero.y=Math.max(0,Math.min(H-1,Math.floor(k.p[1])));k.ground=true;k.wet=false;k.run=false;
 if(hero.el&&(hero.elT-=dt)<0)hush(hero);if((v.t==='cart'||v.sp>1.2&&k.in[1]>-.2)&&!pts.size){const t=v.yaw+Math.PI;cam.yaw+=Math.atan2(Math.sin(t-cam.yaw),Math.cos(t-cam.yaw))*Math.min(1,dt*(v.t==='cart'?2.6:1.5))}ctxTick(k);k.moveT=1}
/* 近くのものに合わせて出るボタン */
function ctxTick(k){let v=null,d=2.7;if(!k.ride)for(const r of rides){const q=Math.hypot(r.p[0]-k.p[0],r.p[2]-k.p[2])+Math.abs(r.p[1]-k.p[1])*.6;if(q<d){d=q;v=r}}
 const fire=!k.ride&&!k.use&&!k.fish&&!(k.cook>0)&&cookable()&&flames.some(f=>f.big&&Math.hypot(f.x-k.p[0],f.z-k.p[2])<2.3&&Math.abs(f.y-k.p[1])<1.6),sn=!k.ride&&!v&&!(k.cook>0)?nearStation(k):null,fs=fes&&!k.ride&&!k.use&&!v&&!sn&&!(k.cook>0)?fesNear(k):null,fn=!fs&&!k.ride&&!k.use&&!v&&!sn&&!(k.cook>0)&&!fire?funNear(k):null,fa=!k.ride&&!k.use&&!k.fish&&!v&&!sn&&!fs&&!(k.cook>0)&&stock.length?farmNear(k):null,fz=!fa&&!k.ride&&!k.use&&!v&&!sn&&!fs&&!fn&&!fire&&!(k.cook>0)&&!k.fish?fishSpot(k):null;let t=k.fish?({bite:'ひっぱる！',fight:'れんだ！'})[k.fish.m]||'やめる':k.use?FUN[k.use.a.i].slide?'':FUN[k.use.a.i].wheel?'おりる':FUN[k.use.a.i].dance?'おどりを やめる':'たちあがる':k.ride?'おりる':v?(v.t==='boat'?'舟にのる':'トロッコにのる'):sn?STN[sn.v]:fs?fs.t:fa?fa.t:fn?fn.t:fz?'つりをする':fire?'りょうりする':'';near2=v;nearS=sn;nearF=fn;nearM=fs;nearZ=fz;nearA=fa;if(!k.ride&&!k.use&&!k.fish&&!(k.cook>0)){nearR=ripeNear(k.p,2.7);nearI=nearR.length?null:isleNear(k);if(nearR.length)t='かりとる';else if(nearI)t=nearI.t;else if(performance.now()-(k.reaped||-1e4)<700)t=''}else{nearR=[];nearI=null}if(t!==k.ctx){k.ctx=t;$('do').hidden=!t;$('do').textContent=t}
 if((k.ride||k.use||k.fish)&&!$('talk').hidden){$('talk').hidden=true;nearby=undefined}dressAct(k)}
const doIt=()=>{const k=walk;if(!k)return;if(k.fish)return k.fish.m==='bite'||k.fish.m==='fight'?fishPull():fishBye();if(k.use)funOut();else if(k.ride)getOff();else if(nearR.length)reap(ripeNear(k.p,2.7));else if(!k.ctx)return;else if(nearI)isleDo(nearI);else if(near2)getOn(near2);else if(nearS)useStation(nearS);else if(nearM&&fes)fesDo(nearM);else if(nearA)farmDo(nearA);else if(nearF)funHero(nearF);else if(nearZ)fishGo(nearZ);else if(k.ctx)openCook()};
function drawRides(){const C=(k,r,g,b)=>[r*k[0],g*k[1],b*k[2]];for(const v of rides){if(v.p[1]>=cut||!inView(v.p[0],v.p[1]+.5,v.p[2],1.8))continue;const cy=Math.cos(v.yaw),sy=Math.sin(v.yaw),n=env.night[0],xi=Math.floor(v.p[0]),yi=Math.floor(v.p[1]+.3),zi=Math.floor(v.p[2]),L=inside(xi,yi,zi)?light[ix(xi,yi,zi)]/15:0,g=v===walk?.ride?dark*.75:0,k=[.6,.52,.28].map(q=>Math.max((1-q*n)*(1-(inside(xi,yi,zi)&&deep(xi,yi,zi)?.75:0)),L,g)),bob=v.t==='boat'?Math.sin(v.ph*1.8)*.05:0,roll=v.t==='boat'?Math.sin(v.ph*1.3)*.05:0;
  const f=[sy*Math.cos(v.pit),Math.sin(v.pit),cy*Math.cos(v.pit)],r0=[cy,0,-sy],u0=cross(f,r0),r=r0.map((q,i)=>q*Math.cos(roll)+u0[i]*Math.sin(roll)),u=u0.map((q,i)=>q*Math.cos(roll)-r0[i]*Math.sin(roll)),B=(x,y,z,a,b,c,col)=>obox([0,1,2].map(i=>v.p[i]+r[i]*x+u[i]*(y+bob)+f[i]*z),[r,u,f],[a,b,c],col);
  if(v.t==='cart'){const w1=C(k,.62,.4,.24),w2=C(k,.48,.3,.18),m=C(k,.42,.46,.54);B(0,.24,0,.36,.05,.5,w2);for(const s of[-1,1]){B(s*.37,.46,0,.05,.24,.52,w1);B(0,.46,s*.5,.36,.24,.05,w1);B(s*.375,.68,0,.065,.035,.56,m);B(0,.68,s*.51,.36,.035,.065,m);for(const q of[-1,1]){B(s*.32,.13,q*.3,.035,.11,.11,m);B(s*.35,.13,q*.3,.03,.045,.045,w2)}}}
  else{const h=C(k,.66,.42,.25),d=C(k,.5,.31,.19),i=C(k,.82,.6,.38);B(0,0,0,.42,.06,1,d);for(const s of[-1,1]){B(s*.46,.17,0,.05,.17,1,h);B(s*.47,.35,0,.075,.03,1.04,i)}B(0,.17,-1.02,.44,.17,.05,h);B(0,.22,1.08,.34,.2,.1,h);B(0,.32,1.24,.2,.16,.1,h);B(0,.42,1.36,.09,.16,.06,i);B(0,.2,-.45,.42,.035,.13,i);B(0,.2,.5,.42,.035,.13,i);if(v===walk?.ride){const a=Math.sin(v.ph*5)*.35*Math.min(1,v.sp/2);B(.62,.32,a*.8,.03,.03,.03,d);obox([0,1,2].map(q=>v.p[q]+r[q]*.62+u[q]*.12+f[q]*a),[r,nrm(u.map((q,j)=>q+f[j]*a*-.8)),nrm(f.map((q,j)=>q+u[j]*a*.8))],[.03,.5,.05],i)}}}}
/* 地下の暗さ（主人公のまわりだけ、ぼんやり明るい） */
let dark=0;const deep=(x,y,z)=>y<=10&&!!solid[get(x,11,z)];
function darkTick(dt){const t=walk&&deep(hero.x,Math.floor(hero.p[1]+.3),hero.z)?1:0;dark+=(t-dark)*Math.min(1,dt*3)}

/* ---------- 描画 ---------- */
const uni=(P,M)=>{gl.useProgram(P.p);gl.uniformMatrix4fv(P.u.uM,false,M);gl.uniform1i(P.u.uT,0);const p=pop||{a:[999,0,0],b:[0,0,0],s:1};gl.uniform3fv(P.u.uP0,p.a);gl.uniform3fv(P.u.uP1,p.b);gl.uniform1f(P.u.uPS,p.s)};
const inView=(x,y,z,rad)=>{const d=[x-eye[0],y-eye[1],z-eye[2]],f=dot(d,fwd),m=rad*1.2;return f>-rad&&Math.abs(dot(d,R))<f*FOV*asp+m&&Math.abs(dot(d,U))<f*FOV+m};
CH.forEach((c,k)=>{c.x=k%NC*16+8;c.z=(k/NC|0)*16+8});
const chunks=(k,sh,lim)=>{for(const c of CH)if(c[k].n&&!(lim&&Math.hypot(c.x-hero.p[0],c.z-hero.p[2])>lim)&&(sh?Math.hypot(c.x-sun.c[0],c.z-sun.c[2])<sun.r*1.5+30:inView(c.x,17,c.z,24))){gl.bindVertexArray(c[k].v);gl.drawElements(gl.TRIANGLES,c[k].n,gl.UNSIGNED_INT,0)}};
const sun={c:[0,15,0],r:0};let SM=new Float32Array(16),clock=0;
function size(){const d=Math.min(2,devicePixelRatio||1),b=cv.getBoundingClientRect(),W2=Math.max(1,b.width*d|0),H2=Math.max(1,b.height*d|0);if(cv.width!==W2||cv.height!==H2){const o=homeDist(),k=cam.dist?cam.dist/o:0;cv.width=W2;cv.height=H2;asp=W2/H2;if(!walk)cam.dist=(k||1)*homeDist()}}
function draw(clean){size();camera();
 {const q=[];for(let k=0;k<CH.length;k++)if(CH[k].dirty)q.push(k);if(q.length>1)q.sort((a,b)=>Math.hypot(CH[a].x-cam.t[0],CH[a].z-cam.t[2])-Math.hypot(CH[b].x-cam.t[0],CH[b].z-cam.t[2]));const t=performance.now();for(const k of q){build(k);if(!clean&&performance.now()-t>14)break}}
 /* 影は、いま見ているあたりだけをくっきり描く */
 {const r=walk?56:Math.min(134,Math.max(36,cam.dist*FOV*Math.max(asp,1/Math.sin(Math.max(.28,cam.pitch)))+16));if(Math.hypot(cam.t[0]-sun.c[0],cam.t[2]-sun.c[2])>sun.r*.14||r>sun.r||r<sun.r*.6)shadowDirty=true;if(shadowDirty){sun.c=[cam.t[0],15,cam.t[2]];sun.r=Math.min(134,r*1.15)}}
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
 if(shadowDirty||pop){shadowDirty=!!pop;const c=sun.c,e=c.map((v,i)=>v+env.sun[i]*170),L=look(e,env.sun.map(v=>-v)),r=sun.r;
  SM=mul(new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/340,0,0,0,-1,1]),L.m);
  gl.bindFramebuffer(gl.FRAMEBUFFER,sFb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);uni(ps,SM);chunks('o',true);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 gl.useProgram(pk.p);gl.depthMask(false);gl.bindVertexArray(null);gl.uniform3fv(pk.u.uA,env.top);gl.uniform3fv(pk.u.uB,env.bot);gl.uniform2f(pk.u.uR,cv.width,cv.height);gl.uniform3fv(pk.u.uF,fwd);gl.uniform3fv(pk.u.uRt,R);gl.uniform3fv(pk.u.uUp,U);gl.uniform2f(pk.u.uV,FOV*asp,FOV);gl.uniform3fv(pk.u.uSun,env.sun);{const m=Math.max(...env.sc);gl.uniform3fv(pk.u.uDisc,env.sc.map(q=>Math.sqrt(q/m)))}gl.uniform1f(pk.u.uNight,env.night[0]);gl.uniform1f(pk.u.uTime,clock);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
 for(const c of clouds){const x=(c.x+clock*.45+222)%620-222,d=Math.hypot(x-eye[0],c.y-eye[1],c.z-eye[2]);if(!walk&&Math.hypot(x-cam.t[0],c.z-cam.t[2])<cam.dist*1.15+60||!inView(x,c.y,c.z,30))continue;const a=Math.min(.8,Math.max(0,(d-110)/420)),q=env.cl.map((v,i)=>v+(env.bot[i]-v)*a);for(const p of c.p)cube([x+p[0],c.y+p[1],c.z+p[2]],[x+p[0]+p[3],c.y+p[1]+p[4],c.z+p[2]+p[5]],q,1)}
 for(const b of bits)cube(b.p.map(v=>v-b.s),b.p.map(v=>v+b.s),b.lit?b.c:b.c.map(v=>v*(1-.55*env.night[0])),1);
 drawLiving();drawWarm();drawFolk();drawDoors();drawGold();drawRides();drawFells();drawAsk();drawFun();drawFes();drawFishing();drawFarm();drawIsle();flush();
 uni(pw,VP);const u=pw.u;gl.uniform1i(u.uS,1);gl.uniformMatrix4fv(u.uSM,false,SM);gl.uniform3fv(u.uSun,env.sun);gl.uniform3fv(u.uSC,env.sc);gl.uniform3fv(u.uAC,env.ac);gl.uniform3fv(u.uHaze,env.bot);gl.uniform1f(u.uNight,env.night[0]);gl.uniform1f(u.uTime,clock);
 fogSet(u);gl.uniform4f(u.uGlow,hero.p[0],hero.p[1]+1.1,hero.p[2],walk?dark*(bag.lite?1.15:.95):0);gl.uniform1f(u.uGR,bag.lite?17:9);if(fes&&!(dark>.1)){gl.uniform4f(u.uGlow,fes.x,fes.ty+3.5,fes.z,1.05*env.night[0]*Math.min(1,fes.t));gl.uniform1f(u.uGR,22)}gl.uniform1f(u.uFl,flames.length&&!calm?1+.05*Math.sin(clock*11)+.04*Math.sin(clock*17.3):1);gl.uniform1f(u.uCutout,1);chunks('o');if(walk)chunks('u',false,64);drawFar();gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);drawSea();drawBeam();gl.useProgram(pw.p);gl.uniform1f(u.uCutout,0);gl.depthMask(false);chunks('t');drawFeet();if(walk&&guide&&!clean&&!plan)drawAim();if(walk&&plan&&!clean)drawPlan();
 if(stroke?.free&&!clean){for(const[i,v]of stroke.free){const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;if(v||tool==='del')cube([x-.03,y-.03,z-.03],[x+1.03,y+1.03,z+1.03],tool==='del'?[1,.25,.25]:ghostCol,.62)}flush()}else if(stroke&&!clean){const e=.02,a=stroke.a.map(v=>v-e),b=stroke.b.map(v=>v+1+e),c=tool==='del'?[1,.25,.25]:ghostCol,g=tool==='del'?[1,.3,.3]:[1,1,1],t=Math.max(.035,cam.dist*.0011);cube(a,b,c,tool==='del'?.4:.6);flush();gl.disable(gl.DEPTH_TEST);
  for(let i=0;i<3;i++)for(const p of[0,1])for(const q of[0,1]){const j=(i+1)%3,k=(i+2)%3,m=[],n=[];m[i]=a[i];n[i]=b[i];const J=p?b[j]:a[j],K=q?b[k]:a[k];m[j]=J-t;n[j]=J+t;m[k]=K-t;n[k]=K+t;cube(m,n,g,.95)}flush()}
}
let last=0,busy=0,prev=0;
function loop(t){requestAnimationFrame(loop);const active=titleOn&&(intro||!calm)||launch||fes||fw.length||walk&&walk.busy>0||fly||fling||t<busy||pop||bits.some(b=>!b.mist)||wq.size||falls.length||plan||raise||fells.length||grow.length||envT<1||stroke||CH.some(c=>c.dirty);if(!active&&t-last<(calm?250:wheels.length||flames.length||folk.length?30:50))return;
 const dt=Math.min(.05,(t-prev)/1000);prev=last=t;if(!calm)clock+=dt;
 if(envT<1){envT=calm?1:Math.min(1,envT+dt*1.6);mixEnv(envT*envT*(3-2*envT))}
 if(pop){pop.t+=dt;const k=pop.t/.32;if(k>=1){pop=null;shadowDirty=true}else pop.s=1+.32*Math.exp(-4*k)*Math.cos(k*9)*(1-k)}
 if(pop&&pop.s<1)pop.s=1;
 if(titleOn)titleStep(dt);else if(walk){fly=fling=null;walkStep(dt)}
 if(fling){pan(fling[0]*dt,fling[1]*dt);const d=Math.exp(-dt*4);fling=[fling[0]*d,fling[1]*d];if(Math.hypot(...fling)<12)fling=null}
 if(fly){for(let i=0;i<3;i++)cam.t[i]+=(fly[i]-cam.t[i])*(calm?1:Math.min(1,dt*5));if(Math.hypot(...fly.map((v,i)=>v-cam.t[i]))<.2)fly=null}
 living(dt);if(fells.length)fellTick(dt);if(raise)raiseTick(dt);askTick(dt);funTick(dt);fesTick(dt);townTick(dt);if(stock.length)farmTick(dt);isleTick(dt);if(fes?.food&&(fes.food.t-=dt)<0)fes.food=null;if(!calm)folkStep(dt);
 for(const b of bits){b.l-=dt;b.v[1]-=(b.g??20)*dt;for(let i=0;i<3;i++)b.p[i]+=b.v[i]*dt;const c=b.p.map(Math.floor);if(solid[get(...c)]&&b.v[1]<0){b.v=[b.v[0]*.5,-b.v[1]*.35,b.v[2]*.5];b.p[1]=c[1]+1.05}}bits=bits.filter(b=>b.l>0);
 draw()}
const wake=()=>{busy=performance.now()+400};

/* ---------- 生きたブロック ---------- */
let wq=new Set(),wt=0,falls=[],grow=[],feet=[],ponds=[],fish=null,fishT=4,streams=0;
const block=(x,y,z)=>{const v=get(x,y,z);return!!v&&!isW(v)&&v!==FLOWER};
const lev=v=>isSrc(v)?6:v-25;
/* いちばん近い段差のほうへだけ流れる（だから川になる） */
const seek=new Map();
function dirs(x,y,z){const key=ix(x,y,z);let m=seek.get(key);if(m!==undefined)return m;m=0;let best=99;
 for(let d=0;d<4;d++){let fr=[[x+D4[d][0],z+D4[d][1]]],dist=99;const seen=new Set([x+z*W]);
  for(let k=1;k<5&&fr.length&&dist>98;k++){const nx=[];for(const[a,b]of fr){const q=a+b*W;if(!inside(a,y,b)||seen.has(q)||!open(get(a,y,b)))continue;seen.add(q);if(!block(a,y-1,b)){dist=k;break}for(const e of D4)nx.push([a+e[0],b+e[1]])}fr=nx}
  if(dist<best){best=dist;m=0}if(dist===best&&inside(x+D4[d][0],y,z+D4[d][1])&&open(get(x+D4[d][0],y,z+D4[d][1])))m|=1<<d}
 seek.set(key,m);return m}
function want(i){const v=w[i];if(!open(v))return v;const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;if(isW(get(x,y+1,z)))return FALL;let b=0;
 for(let d=0;d<4;d++){const X=x-D4[d][0],Z=z-D4[d][1],n=get(X,y,Z);if(!isW(n))continue;const L=lev(n);if(L-1<=b)continue;const u=get(X,y-1,Z);if(!(block(X,y-1,Z)||isSrc(n)&&isSrc(u)))continue;if(dirs(X,y,Z)>>d&1)b=L-1}
 return b?25+b:v===FLOWER?v:0}
function wakeWater(list){for(const[i]of list){const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;for(let Y=y-1;Y<=y+1;Y++)for(let c=-5;c<6;c++)for(let a=-5;a<6;a++){const X=x+a,Z=z+c;if(!inside(X,Y,Z))continue;const j=ix(X,Y,Z);if(wq.has(j)||!open(w[j]))continue;if(isFlow(w[j])||isW(get(X,Y+1,Z))||D4.some(d=>isW(get(X+d[0],Y,Z+d[1]))))wq.add(j)}}}
function flowStep(){const ch=[];seek.clear();for(const i of wq){const n=want(i);if(n!==w[i])ch.push([i,n])}wq=new Set();if(!ch.length)return;
 for(const[i,n]of ch){w[i]=n;const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;mark(x,z);for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0],[0,0,0]])if(inside(x+a,y+b,z+c))wq.add(ix(x+a,y+b,z+c))}
 field();saveSoon()}
/* 水面のもようが動く向き・滝つぼ・魚のいる池をしらべる */
function field(){const nd=new Uint8Array(N),q=[],src=[];feet=[];ponds=[];streams=0;seek.clear();flames=[];const was=new Map(wheels.map(q=>[q.i,q]));wheels=[];const wasD=new Map(doors.map(d=>[d.i,d]));doors=[];petals=[];crops=[];stations=[];P.fill(0);let wet=false;
 {const z4=new Uint32Array(w.buffer,0,N>>2);for(let j4=0;j4<z4.length;j4++)if(z4[j4])for(let i=j4*4,e4=i+4;i<e4;i++){const v=w[i];if(!spec[v])continue;const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;
  if(v>=BENCH&&v<=WARP){P[v]++;if(v===BENCH||v===CHEST||v>=MBOX)stations.push({x,y,z,i,v});continue}
  if(v===RICE1||v===RICE2){crops.push({i,x,y,z});continue}if(v===DOOR){doors.push({x,y,z,i,a:wasD.get(i)?.a||0,near:wasD.get(i)?.near||false});continue}if(v===SAKURA){if(petals.length<400&&!get(x,y-1,z))petals.push(i);continue}
  if(v===WHEEL){wheels.push({i,x,y,z,a:was.get(i)?.a||0,v:was.get(i)?.v||0});continue}
  if(v===FIRE||v===TORCH){if(isW(get(x,y+1,z))||v===FIRE&&D4.some(d=>isW(get(x+d[0],y,z+d[1])))){w[i]=v+1;mark(x,z);puff(x,y,z);wet=true}else{const l=v===TORCH?lean(x,y,z):[0,0,0];flames.push({x:x+.5+l[0]/16,y:y+(v===TORCH?(11+l[1])/16:.14),z:z+.5+l[2]/16,big:v===FIRE,i})}continue}
  if(isFlow(v)){streams++;if(block(x,y-1,z)){const m=dirs(x,y,z);for(let d=0;d<4;d++)if(m>>d&1&&isW(get(x+D4[d][0],y,z+D4[d][1]))){nd[i]=d+1;break}}if(v===FALL&&y>0&&(y===12&&!low[x+z*W]||!isFlow(get(x,y-1,z))))feet.push([x,y===12&&!low[x+z*W]?11.7:y,z])}
  else{src.push(i);let full=v===SRC&&!get(x,y+1,z);for(let d=0;d<4;d++){const n=get(x+D4[d][0],y,z+D4[d][1]);if(isFlow(n)){if(!nd[i]){nd[i]=d+1;q.push(i)}}if(!isSrc(n))full=false}if(full)ponds.push([x,y,z])}}}
 for(let h=0;h<q.length;h++){const i=q[h],x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;for(let d=0;d<4;d++){const X=x-D4[d][0],Z=z-D4[d][1];if(!inside(X,y,Z))continue;const j=ix(X,y,Z);if(!nd[j]&&isSrc(w[j])){nd[j]=d+1;q.push(j)}}}
 for(const i of src)if(!nd[i]&&w[i]>31)nd[i]=w[i]-31;
 rill=[];for(const i of src)if(nd[i])rill.push(i);{const z4=new Uint32Array(w.buffer,0,N>>2);for(let j4=0;j4<z4.length;j4++)if(z4[j4])for(let i=j4*4,e4=i+4;i<e4;i++)if(isFlow(w[i]))rill.push(i)}
 for(const q of wheels){q.u=was.get(q.i)?.u||[1,0];q.to=0;for(let y=q.y-1;y>=q.y-2&&!q.to;y--){const j=inside(q.x,y,q.z)?ix(q.x,y,q.z):-1,d=j<0?0:nd[j];if(d){q.u=D4[d-1];q.to=1.5}else if(j<0||!isFlow(w[j]))break}
  if(!q.to)for(const k of[1,2])for(const d of D4)if(!q.to&&get(q.x+d[0]*k,q.y,q.z+d[1]*k)===FALL){q.u=d;q.to=-2.6}}
 if(wet)relight();
 {const p4=new Uint32Array(nd.buffer,0,N>>2),q4=new Uint32Array(flowDir.buffer,0,N>>2);for(let j4=0;j4<p4.length;j4++)if(p4[j4]!==q4[j4])for(let i=j4*4,e4=i+4;i<e4;i++)if(nd[i]!==flowDir[i]){flowDir[i]=nd[i];mark(i%W,(i/W|0)%W)}}
 boxFix();murmur()}
/* 火と水 */
const spec=new Uint8Array(256).map((_,v)=>isW(v)||v===FIRE||v===TORCH||v===WHEEL||v===DOOR||v===SAKURA||v===RICE1||v===RICE2||v>=BENCH&&v<=WARP?1:0);
let flames=[],wheels=[],knock=0,crack=0;
const puff=(x,y,z)=>{if(!mute&&ac&&nb)hiss(3600,.6,.3,.29,'bandpass');if(!calm)for(let i=0;i<10;i++)bits.push({p:[x+.2+Math.random()*.6,y+.4,z+.2+Math.random()*.6],v:[(Math.random()-.5)*1.2,1+Math.random()*1.4,(Math.random()-.5)*1.2],c:[.86,.88,.92],l:.7+Math.random()*.5,s:.1+Math.random()*.1,g:-1})};
const turn=v=>isW(cur)?({[FIRE]:ASH,[TORCH]:STICK})[v]||0:cur===FIRE||cur===TORCH?({[ASH]:FIRE,[STICK]:TORCH})[v]||0:0;
function warm(dt){
 for(const q of wheels){q.v+=(q.to-q.v)*Math.min(1,dt*1.8);if(calm)continue;const b=q.a;q.a+=q.v*dt;if(Math.abs(q.v)>.4&&Math.floor(b*4/Math.PI)!==Math.floor(q.a*4/Math.PI)){
   if(bits.length<120)for(let k=0;k<2;k++)bits.push({p:[q.x+.5+q.u[0]*.8,q.y-.1,q.z+.5+q.u[1]*.8],v:[q.u[0]*q.v+(Math.random()-.5)*2,2+Math.random()*2,q.u[1]*q.v+(Math.random()-.5)*2],c:[.86,.96,1],l:.4,s:.07,mist:1});
   if(!mute&&ac&&nb&&clock-knock>.4){knock=clock;tone(210+Math.random()*30,.0005+.022*ear(q.x,q.y,q.z),.09,'triangle',150)}}}
 if(calm)return;let camps=0;for(const f of flames)if(f.big){camps++;if(Math.random()<dt*3&&bits.length<150)bits.push(Math.random()<.45?{p:[f.x,f.y+.8,f.z],v:[(Math.random()-.5)*.8,1.4,(Math.random()-.5)*.8],c:[1,.62,.2],l:.9,s:.04,g:-1.5,mist:1,lit:1}:{p:[f.x,f.y+1,f.z],v:[(Math.random()-.5)*.4,.9,(Math.random()-.5)*.4],c:[.66,.64,.68],l:1.5,s:.09,g:-.4,mist:1})}
 if(camps&&!mute&&ac&&nb&&(crack-=dt)<0){crack=.08+Math.random()*.5;let v=0;for(const f of flames)if(f.big)v=Math.max(v,ear(f.x,f.y,f.z));if(v>.02)hiss(1500+Math.random()*2500,3,(.03+Math.random()*.03)*v,.025,'bandpass')}}
/* ななめの箱（水車用） */
const obox=(c,ax,h,col)=>{for(let f=0;f<6;f++){const[d,q]=FACE[f],n=[0,1,2].map(k=>ax[0][k]*d[0]+ax[1][k]*d[1]+ax[2][k]*d[2]),s=.78+.2*n[1]+.08*n[0];for(const i of[0,1,2,0,2,3]){const a=(q[i*3]*2-1)*h[0],b=(q[i*3+1]*2-1)*h[1],e=(q[i*3+2]*2-1)*h[2];dyn.push(c[0]+ax[0][0]*a+ax[1][0]*b+ax[2][0]*e,c[1]+ax[0][1]*a+ax[1][1]*b+ax[2][1]*e,c[2]+ax[0][2]*a+ax[1][2]*b+ax[2][2]*e,col[0]*s,col[1]*s,col[2]*s,1)}}};
function drawWarm(){
 for(const q of wheels){if(q.y>=cut)continue;const k=Math.max(1-.55*env.night[0],light[q.i]/15),C=(r,g,b)=>[r*k,g*k,b*k],u=[q.u[0],0,q.u[1]],up=[0,1,0],A=cross(u,up),c=[q.x+.5,q.y+.55,q.z+.5],at=(a,b,e)=>c.map((v,i)=>v+u[i]*a+up[i]*b+A[i]*e),m=C(.5,.34,.22),l=C(.86,.65,.41),n=C(.66,.44,.25);
  for(let i=0;i<8;i++){const a=q.a+i*Math.PI/4,R1=u.map((v,j)=>v*Math.cos(a)+up[j]*Math.sin(a)),T1=u.map((v,j)=>-v*Math.sin(a)+up[j]*Math.cos(a)),b=a+Math.PI/8,R2=u.map((v,j)=>v*Math.cos(b)+up[j]*Math.sin(b)),T2=u.map((v,j)=>-v*Math.sin(b)+up[j]*Math.cos(b));
   obox(c.map((v,j)=>v+R1[j]*1.22),[R1,T1,A],[.23,.05,.4],l);
   for(const e of[-.36,.36]){obox(c.map((v,j)=>v+R1[j]*.55+A[j]*e),[R1,T1,A],[.55,.06,.05],m);obox(c.map((v,j)=>v+R2[j]*.98+A[j]*e),[R2,T2,A],[.07,.43,.06],n)}}
  obox(c,[u,up,A],[.12,.12,.8],m);for(const e of[-.68,.68])obox(at(0,-.72,e),[u,up,A],[.1,.82,.08],m)}
 const t=calm?0:Math.floor(clock*9);let k=0;for(const f of flames){if(f.y>=cut||k++>160)continue;const j=n=>hs(f.i,t,n)-.5,b=(x,y,z,r,h,c)=>cube([f.x+x-r,f.y+y,f.z+z-r],[f.x+x+r,f.y+y+h,f.z+z+r],c,1);
  if(f.big){b(j(1)*.12,0,j(2)*.12,.27,.42+j(3)*.12,[1,.42,.18]);b(j(4)*.2,.36,j(5)*.2,.18,.34+j(6)*.2,[1,.62,.2]);b(j(7)*.26,.64,j(8)*.26,.1,.3+j(9)*.3,[1,.8,.32]);b(.24+j(10)*.1,.1,.2,.09,.34+j(11)*.3,[1,.56,.18]);b(-.22,.1,-.22+j(12)*.1,.09,.36+j(13)*.3,[1,.56,.18])}
  else{b(0,0,0,.12,.17+j(1)*.06,[1,.55,.2]);b(j(2)*.08,.13,j(3)*.08,.07,.15+j(4)*.12,[1,.86,.42])}}}
/* 砂は下があいていると落ちる */
function settle(list){const m=new Map(list.map(e=>[e[0],e])),val=i=>m.has(i)?m.get(i)[2]:w[i],put=(i,n)=>{const e=m.get(i);if(e)e[2]=n;else m.set(i,[i,w[i],n])},col=new Map();
 for(const[i]of list){const k=i%(W*W),y=i/(W*W)|0,c=col.get(k);col.set(k,c?[Math.min(c[0],y),Math.max(c[1],y)]:[y,y])}
 for(const[k,[y0,y1]]of col)for(let y=y0;y<H;y++){const i=k+y*W*W;if(val(i)!==SAND){if(y>y1)break;continue}
  let t=y;while(t>0&&(v=>!v||isW(v)||v===FLOWER)(val(k+(t-1)*W*W)))t--;if(t===y&&y>0)continue;if(t===y&&!list.some(e=>e[0]===i))continue;
  put(i,0);if(t>0)put(k+t*W*W,SAND);if(!calm){falls.push({x:k%W,z:k/W|0,y,to:t>0?t:-30,v:0,i:t>0?k+t*W*W:-1});if(t>0)hidden.add(k+t*W*W)}}
 return[...m.values()].filter(e=>e[1]!==e[2])}
const stopFalls=()=>{for(const f of falls)if(f.i>=0)mark(f.x,f.z);falls=[];hidden.clear();if(raise){raise=null;zoomBack();markAll()}};
/* なえは、しばらくすると木になる */
function sprouted(i){const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0,h=4+Math.random()*3|0,m=new Map(),set=(X,Y,Z,v)=>{if(!inside(X,Y,Z))return;const j=ix(X,Y,Z),o=w[j];if(j===i||!o||o===FLOWER||isFlow(o))if(!m.has(j))m.set(j,[j,o,v])};
 for(let q=0;q<h;q++)set(x,y+q,z,id('丸太'));for(let b=-2;b<=1;b++)for(let c=-2;c<=2;c++)for(let a=-2;a<=2;a++)if(Math.abs(a)+Math.abs(c)+(b>0?1.5:0)+(b===-2?.6:0)<3.4)set(x+a,y+h-1+b,z+c,id('葉'));
 const list=[...m.values()];undoS.push(list);return{list,y,t:0,top:y+h+1}}
function living(dt){
 homesTick(dt);dayTick(dt);doorTick(dt);goldStep(dt);cropTick(dt);ridesTick(dt);if((brookT-=dt)<0){brookT=.3;murmur()}
 warm(dt);
 wt+=dt;if(wt>.13){wt=0;if(wq.size)flowStep()}
 for(const f of falls){f.v+=34*dt;f.y-=f.v*dt;if(f.y<=f.to){f.done=1;if(f.i>=0){hidden.delete(f.i);mark(f.x,f.z);hit(SAND,0);crumble(f.x,f.to,f.z,SAND,3)}}}falls=falls.filter(f=>!f.done);
 for(const g of grow){g.t-=dt;if(g.t>0)continue;if(!g.job){if(w[g.i]!==SPROUT){g.done=1;continue}g.job=sprouted(g.i)}
  const j=g.job,now=j.list.filter(e=>(e[0]/(W*W)|0)===j.y);if(now.length){for(const e of now){w[e[0]]=e[2];mark(e[0]%W,(e[0]/W|0)%W)}relight();wakeWater(now);if(!calm){const xs=now.map(e=>e[0]%W),zs=now.map(e=>(e[0]/W|0)%W);pop={a:[Math.min(...xs),j.y,Math.min(...zs)],b:[Math.max(...xs),j.y,Math.max(...zs)],s:1.3,t:0}}hit(id('葉'),j.y)}
  j.y++;g.t=.13;if(j.y>j.top){g.done=1;saveSoon();sync()}}grow=grow.filter(g=>!g.done);
 if(calm)return;
 if(feet.length&&bits.length<90)for(let k=0;k<Math.min(3,feet.length);k++)if(Math.random()<.5){const p=feet[Math.random()*feet.length|0];bits.push({p:[p[0]+Math.random(),p[1]+.3,p[2]+Math.random()],v:[(Math.random()-.5)*2.4,2+Math.random()*2.5,(Math.random()-.5)*2.4],c:[.88,.96,1],l:.45,s:.06+Math.random()*.07,mist:1})}
 if(fish){fish.t+=dt/.9;if(fish.t>=1){splash(fish.p,fish.d);fish=null}}else if((fishT-=dt)<0){fishT=2+Math.random()*4;if(ponds.length>3){const p=ponds[Math.random()*ponds.length|0];if(isSrc(get(...p))&&p[1]<cut){fish={p,d:D4[Math.random()*4|0],t:0};splash(p,[0,0])}}}}
const splash=(p,d)=>{for(let i=0;i<6;i++)bits.push({p:[p[0]+.5+d[0]*.9,p[1]+.95,p[2]+.5+d[1]*.9],v:[(Math.random()-.5)*2.6,1.5+Math.random()*2,(Math.random()-.5)*2.6],c:[.85,.95,1],l:.4,s:.06,mist:1})};
function drawLiving(){const n=1-.5*env.night[0],lit=c=>c.map(v=>v*n);
 for(const f of falls)if(f.y<cut)cube([f.x,f.y,f.z],[f.x+1,f.y+1,f.z+1],lit([.93,.83,.58]),1);
 if(fish){const{p,d,t}=fish,c=[p[0]+.5+d[0]*(t*1.6-.7),p[1]+.75+Math.sin(t*Math.PI)*1.25,p[2]+.5+d[1]*(t*1.6-.7)],up=Math.cos(t*Math.PI)*.16,b=(o,l,h,col)=>{const m=[c[0]+d[0]*o,c[1]+up*o*4,c[2]+d[1]*o],e=[d[0]?l:.11,h,d[1]?l:.11];cube(m.map((v,i)=>v-e[i]),m.map((v,i)=>v+e[i]),lit(col),1)};
  b(.05,.2,.16,[1,.48,.24]);b(.24,.1,.12,[1,.97,.92]);b(-.24,.09,.2,[1,.62,.35])}}

/* ---------- 音 ---------- */
let ac,nb,mute=load('mute')==='1';
const wakeAudio=()=>{if(mute)return;try{ac??=new(self.AudioContext||self.webkitAudioContext)();if(ac.state!=='running')ac.resume();if(!nb){nb=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}}catch{}};
const tone=(f,g,l,type='sine',to=f,d=0)=>{const t=ac.currentTime+d,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+l);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0005,t+l);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+l)};
const hiss=(f,q,g,l,type,d=0)=>{const t=ac.currentTime+d,s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=nb;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0005,t+l);s.connect(b).connect(a).connect(ac.destination);s.start(t,Math.random()*.05,l)};
const PENTA=[0,2,4,7,9];
function hit(v,y,del,d=0){if(mute||!ac||!nb)return;const r=.94+Math.random()*.12,k=del?.72:1;({
 wood(){tone(430*r*k,.28,.09,'triangle',300*k,d);tone(980*r*k,.1,.04,'sine',800,d);hiss(1800,1,.1,.03,'bandpass',d)},
 stone(){hiss(2600*r*k,2.5,.4,.05,'bandpass',d);tone(1500*r*k,.09,.045,'square',1100,d);tone(210*k,.2,.06,'sine',150,d)},
 soft(){hiss(700*r*k,.8,.5,.1,'lowpass',d);tone(170*k,.2,.08,'sine',110,d)},
 sand(){hiss(3300*r*k,.7,.22,.12,'bandpass',d);tone(140*k,.15,.07,'sine',100,d)},
 glass(){tone(1850*r*k,.13,.28,'sine',1845*k,d);tone(2790*r*k,.06,.2,'sine',2780*k,d)},
 water(){tone(320*r*k,.25,.13,'sine',820*k,d);tone(500*r*k,.12,.1,'sine',1100*k,d+.06)},
 note(){const n=Math.max(0,y-GROUND+3),f=196*2**((PENTA[n%5]+12*Math.min(3,n/5|0))/12)*(del?.5:1);tone(f,.28,.45,'sine',f,d);tone(f*4,.05,.1,'sine',f*4,d)}
 })[BL[v].snd]()}

/* 音は近いほど聞こえる。空からは、かすかに */
const ear=(x,y,z)=>{if(!walk)return .22;const d=Math.hypot(x-hero.p[0],y-hero.p[1],z-hero.p[2]);return d>15?0:(1-d/15)**2};
let rill=[],brookT=0;
const brookVol=()=>{if(mute||!rill.length)return 0;if(!walk)return .0035;let m=1e9;for(const i of rill){const x=i%W-hero.p[0],z=(i/W|0)%W-hero.p[2],y=(i/(W*W)|0)-hero.p[1],d=x*x+y*y+z*z;if(d<m)m=d}const d=Math.sqrt(m);return d>15?0:.014*(1-d/15)**2};
/* 川のせせらぎ */
let brook;
function murmur(){if(!ac||ac.state!=='running')return;if(!brook){if(!rill.length)return;const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l+=(Math.random()*2-1-l)*.25;d[i]=l*(.7+.3*Math.sin(i/d.length*Math.PI*2*5))}const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=620;f.Q.value=.6;brook=ac.createGain();brook.gain.value=0;s.connect(f).connect(brook).connect(ac.destination);s.start()}
 brook.gain.setTargetAtTime(brookVol(),ac.currentTime,.6)}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});

/* ---------- あそぶ ---------- */
let titleOn=false;
let tool='put',shape='one',cur=id('板'),undoS=[],redoS=[],ghostCol=[1,1,1];
/* ただの石や土をけずっただけなら、まわりの明るさだけを直す（ザクザクほっても重くならない） */
function applyFast(list){for(const[i,o,n]of list){if(n||!solid[o]||emit[o]||spec[o])return false;const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;for(const f of FACE){const v=get(x+f[0][0],y+f[0][1],z+f[0][2]);if(spec[v])return false}}
 const q=[],up=(i,l)=>{light[i]=l;mark(i%W,(i/W|0)%W);q.push(i)};for(const[i]of list){w[i]=0;mark(i%W,(i/W|0)%W)}
 for(const[i]of list){const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;let l=0;for(const f of FACE){const X=x+f[0][0],Y=y+f[0][1],Z=z+f[0][2];if(inside(X,Y,Z))l=Math.max(l,light[ix(X,Y,Z)]-1)}if(l>light[i])up(i,l);
  const c=i%(W*W);if(colTop[c]===y){let t=y;while(t>0&&!solid[w[c+t*W*W]])t--;colTop[c]=t}if(y<12){let v=0;for(let e=0;e<12&&!v;e++){const g=w[c+e*W*W];if(g&&!isW(g))v=1}if(low[c]!==v){low[c]=v;seaDirty=true}}}
 for(let h=0;h<q.length;h++){const i=q[h],l=light[i]-1;if(l<1)continue;const x=i%W,z=(i/W|0)%W,y=i/(W*W)|0;for(const f of FACE){const X=x+f[0][0],Y=y+f[0][1],Z=z+f[0][2];if(!inside(X,Y,Z))continue;const j=ix(X,Y,Z);if(!solid[w[j]]&&light[j]<l)up(j,l)}}
 wakeWater(list);houseT=.9;lastEdit=null;saveSoon();wake();$('undo').disabled=!undoS.length;$('redo').disabled=!redoS.length;return true}
function apply(list,back){if(back!==undefined){stopFalls();grow=grow.filter(g=>!g.job)}else if(list.length<12&&applyFast(list))return;for(const[i,o,n]of list){w[i]=back?o:n;mark(i%W,(i/W|0)%W)}relight();wakeWater(list);field();houseT=.9;lastEdit=list[0]?.[0]??null;saveSoon();wake();sync()}
function commit(){const s=stroke;stroke=null;if(!s)return;let list=[];if(tool==='put'&&(cur===CARTI||cur===BOATI)){const c=s.s||s.a,q=cur===CARTI?[c,[c[0],c[1]-1,c[2]]].find(c=>railAt(...c)):[c[0],waterY(c[0]+.5,c[2]+.5,c[1]),c[2]];if(q&&q[1]!==null&&rides.length<RMAX){rides.push(newRide(cur===CARTI?'cart':'boat',[q[0]+.5,q[1],q[2]+.5],0));saveRides();hit(cur,0)}else tell(cur===CARTI?'線路の上においてね':'水の上においてね');return}
 if(s.free){for(const[i,n]of s.free)if(w[i]!==n)list.push([i,w[i],n])}
 else for(let y=s.a[1];y<=s.b[1];y++)for(let z=s.a[2];z<=s.b[2];z++)for(let x=s.a[0];x<=s.b[0];x++){if(!inside(x,y,z))continue;const i=ix(x,y,z),o=w[i],water=o&&BL[o].water;let n=o;
  if(tool==='put'){n=turn(o)||(!o||water||walk&&o===FLOWER?cur:o)}else if(tool==='del')n=0;else if(o)n=cur;if(n!==o)list.push([i,o,n])}
 if(tool!=='del'&&BKEYS.includes(cur)){let a=avail(cur);const m=list.length;list=list.filter(e=>e[2]!==cur||a-->0);if(m&&!list.length){walk?heroSay('もう持っておらぬ。作業台で作るでござる',2):tell(`「${BL[cur].n}」は、作業台で作れるよ`);return}}
 list=pairDoors(list);if(!list.length)return;
 if(tool==='put'&&s.b[1]>=cut)setCut(s.b[1]+1);
 if(tool==='put')for(const[i,,n]of list)if(n===ASH||n===STICK)puff(i%W,i/(W*W)|0,(i/W|0)%W);
 const shown=list;list=settle(list);if(!list.length){sync();return}undoS.push(list);if(undoS.length>150)undoS.shift();redoS=[];
 const seeds=list.filter(e=>e[2]===SPROUT);const del=tool==='del',each=Math.max(1,Math.ceil(12/shown.length));if(del)for(const[i,o]of shown)crumble(i%W,i/(W*W)|0,(i/W|0)%W,o,each);else if(!calm&&!s.free)pop={a:s.a,b:s.b,s:1.3,t:0};
 for(let k=0;k<Math.min(4,shown.length);k++)hit(del?shown[k][1]:cur,s.a[1]+k,del,k*.055);
 $('hint').classList.add('off');apply(list);for(const[i]of seeds)grow.push({i,t:calm?.5:2.5+Math.random()*2})}
const doUndo=()=>{const l=undoS.pop();if(l){redoS.push(l);apply([...l].reverse(),true);hit(id('板'),0,true)}},doRedo=()=>{const l=redoS.pop();if(l){undoS.push(l);apply(l,false);hit(id('板'),0)}};
const aim=(x,y)=>{const h=cast(ray(x,y));if(!h)return null;const c=tool==='put'&&!turn(w[ix(...h.c)])?h.c.map((v,i)=>v+h.n[i]):h.c;return inside(...c)?c:null};
function begin(x,y){const c=aim(x,y);if(!c)return false;const a=shape==='floor'?1:Math.abs(fwd[0])>Math.abs(fwd[2])?0:2;stroke={s:c,axis:a,a:[...c],b:[...c],x,y,far:false};if(shape==='free'){stroke.free=new Map();stroke.lx=x;stroke.ly=y;stroke.last=null;trace(x,y)}return true}
/* 指のあとをなぞって並べる。水なら地面をほって川にする */
const river=()=>tool==='put'&&isW(cur);
function trace(x,y){const s=stroke,h=cast(ray(x,y),river());if(!h)return;const tn=tool==='put'&&turn(w[ix(...h.c)]);let c=river()||tn||tool!=='put'?h.c:h.c.map((v,i)=>v+h.n[i]);if(!inside(...c))return;const add=(p,v)=>{s.free.set(ix(...p),v);s.a=s.a.map((q,i)=>Math.min(q,p[i]));s.b=s.b.map((q,i)=>Math.max(q,p[i]))};
 if(tn){add(c,tn);return}
 if(!river()){const o=w[ix(...c)];if(tool==='put'?!o||isW(o)||o===FLOWER:o)add(c,tool==='del'?0:cur);return}
 const p=s.last;if(p&&p[0]===c[0]&&p[2]===c[2])return;const dx=p?c[0]-p[0]:0,dz=p?c[2]-p[2]:0,v=!p?SRC:Math.abs(dx)>Math.abs(dz)?(dx>0?32:33):(dz>0?34:35);if(p&&s.free.size<6)for(const k of s.free.keys())if(s.free.get(k)===SRC)s.free.set(k,v);s.last=c;
 const n=p?Math.max(Math.abs(dx),Math.abs(dz)):1,hi=Math.max(c[1],p&&n<14?p[1]:0)+1,lo=Math.min(c[1],p&&n<14?p[1]:99)-1;
 for(let k=n<14?1:n;k<=n;k++)for(const[a,b]of[[0,0],...D4]){const X=(p?Math.round(p[0]+dx*k/n):c[0])+a,Z=(p?Math.round(p[2]+dz*k/n):c[2])+b;for(let Y=hi;Y>=lo;Y--){if(!inside(X,Y,Z))continue;const g=w[ix(X,Y,Z)];if(!g||g===FLOWER||g===7||isFlow(g))continue;const u=get(X,Y+1,Z);if(![1,2,3,4,5].includes(g)&&!isSrc(g)||u&&u!==FLOWER&&u!==7&&!isFlow(u))break;if(u===FLOWER)s.free.set(ix(X,Y+1,Z),0);add([X,Y,Z],v);break}}}
function extend(x,y){const s=stroke;if(Math.hypot(x-s.x,y-s.y)>10)s.far=true;if(!s.far)return;
 if(s.free){const n=Math.max(1,Math.ceil(Math.hypot(x-s.lx,y-s.ly)/5));for(let k=1;k<=n;k++)trace(s.lx+(x-s.lx)*k/n,s.ly+(y-s.ly)*k/n);s.lx=x;s.ly=y;return}
 if(shape==='one'){const c=aim(x,y);if(c){s.a=[...c];s.b=[...c]}return}
 const d=ray(x,y),t=(s.s[s.axis]+.5-eye[s.axis])/d[s.axis];if(!(t>0&&t<900))return;const e=[0,1,2].map(i=>Math.min((i===1?H:W)-1,Math.max(0,Math.floor(eye[i]+d[i]*t))));e[s.axis]=s.s[s.axis];if(shape==='wall')e[1]=Math.max(e[1],tool==='put'?s.s[1]:0);
 s.a=e.map((v,i)=>Math.min(v,s.s[i]));s.b=e.map((v,i)=>Math.max(v,s.s[i]))}
const pts=new Map();let mode='',pin=null,tap=null;
const orbit=(dx,dy)=>{cam.yaw-=dx*.0085;cam.pitch+=dy*.0075};
const pan=(dx,dy)=>{ /* 地面をつかんで動かす */
 const k=2*FOV*cam.dist/cv.clientHeight,q=Math.sin(cam.pitch),v=(q<0?-1:1)*Math.max(.35,Math.abs(q));cam.t=[cam.t[0]-R[0]*dx*k-Math.sin(cam.yaw)*dy*k/v,cam.t[1]+(16-cam.t[1])*.12,cam.t[2]-R[2]*dx*k-Math.cos(cam.yaw)*dy*k/v]};
let fling=null,drag=[0,0,0];
const pinch=()=>{const[a,b]=[...pts.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y),r:Math.atan2(b.y-a.y,b.x-a.x)}};
cv.addEventListener('pointerdown',e=>{e.preventDefault();fly=fling=null;drag=[0,0,0];wakeAudio();murmur();wake();try{cv.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pts.size===2){stroke=tap=null;mode='two';pin=pinch()}else if(pts.size===1){tap=e.button===0&&(walk||tool==='look'||tool==='call')?{m:0}:null;mode=walk?'orbit':e.button===1||e.shiftKey?'pan':e.button===2?'orbit':tool==='look'||tool==='call'?'pan':!begin(e.clientX,e.clientY)?'orbit':'edit'}});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;wake();if(tap&&(tap.m+=Math.abs(dx)+Math.abs(dy))<9)return;tap=null;
 if(mode==='orbit')orbit(dx,dy);else if(mode==='pan'){pan(dx,dy);const n=performance.now(),g=Math.max(4,n-drag[2]);drag=[drag[0]*.6+dx/g*400*.4/1,drag[1]*.6+dy/g*400*.4/1,n]}else if(mode==='edit')extend(p.x,p.y);
 else if(mode==='two'&&walk&&pts.size===2){const n=pinch();orbit(n.x-pin.x,n.y-pin.y);if(pin.d>10)walk.zoom=Math.min(22,Math.max(2.5,walk.zoom*pin.d/Math.max(10,n.d)));pin=n}
 else if(mode==='two'&&pts.size===2){const n=pinch();(tool==='look'?orbit:pan)(n.x-pin.x,n.y-pin.y);if(pin.d>10)cam.dist*=pin.d/Math.max(10,n.d);let r=n.r-pin.r;r=Math.atan2(Math.sin(r),Math.cos(r));cam.yaw+=r;pin=n}});
const up=(e,ok)=>{if(!pts.delete(e.pointerId))return;if(tap&&ok)tapFolk(e.clientX,e.clientY)||!titleOn&&!plan&&!tapRice(e.clientX,e.clientY)&&(tapMode==='del'?tapDig(e.clientX,e.clientY):tapMode==='put'&&tapPut(e.clientX,e.clientY));tap=null;if(mode==='edit'){if(ok)commit();else stroke=null}if(!pts.size){if(mode==='pan'&&ok&&!calm&&performance.now()-drag[2]<70&&Math.hypot(drag[0],drag[1])>60)fling=[drag[0]*1.6,drag[1]*1.6];mode=''}else if(mode==='two')mode='wait';wake()};
cv.addEventListener('pointerup',e=>up(e,true));cv.addEventListener('pointercancel',e=>up(e,false));cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();if(walk)walk.zoom=Math.min(22,Math.max(2.5,walk.zoom*Math.exp(e.deltaY*.0012)));else cam.dist*=Math.exp(e.deltaY*.0012);wake()},{passive:false});
addEventListener('keydown',e=>{if(!walk&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo()}});

/* ---------- タイトル画面：いまの世界を、空からゆっくりながめる ---------- */
let intro=null,later=[];
const wait=(f,ms)=>{later.push([f,ms])};
function showTitle(first){fishBye();funOut();planEnd();tapSet('');if(walk?.ride)getOff();if(!walk)land();keys.clear();walk.stick=[0,0];pickBlock(false);titleOn=true;intro=null;walk.cam0=[...cam.t,cam.yaw,cam.pitch,cam.dist];if(cut<H)setCut(H);
 const h=HOME[0],p=hero.p,o=Math.hypot(p[0]-h[0],p[2]-h[1])<60?h:[p[0],p[2]];cam.t=[o[0],15,o[1]];cam.yaw=first?.75:cam.yaw;cam.pitch=.42;cam.dist=innerWidth<innerHeight?62:46;FOV=NEAR*1.25;shadowDirty=true;
 $('start').textContent=goldN()||load('played')||load('hero')?'つづきから':'はじめる';$('tsound').textContent=mute?'音：なし':'音：あり';$('title').classList.remove('bye');document.body.classList.add('title');wake()}
function startGame(){if(!titleOn||intro)return;wakeAudio();store('played','1');if(!mute&&ac&&nb)[523,659,784,1047,1319].forEach((f,i)=>tone(f,.1,.32,'triangle',f,i*.09));$('title').classList.add('bye');const c=walk.cam0,d=Math.atan2(Math.sin(c[3]-cam.yaw),Math.cos(c[3]-cam.yaw));intro={t:0,a:[...cam.t,cam.yaw,cam.pitch,cam.dist,FOV],b:[c[0],c[1],c[2],cam.yaw+d,c[4],Math.min(c[5],8.5),NEAR]};
 setTimeout(()=>document.body.classList.remove('title'),calm?0:360);wake()}
function titleStep(dt){if(!intro){if(!calm)cam.yaw+=dt*.045;return}intro.t+=dt/(calm?.01:1.5);const k=Math.min(1,intro.t),e=k*k*(3-2*k),m=intro.a.map((v,i)=>v+(intro.b[i]-v)*e);cam.t=m.slice(0,3);cam.yaw=m[3];cam.pitch=m[4];cam.dist=m[5];FOV=m[6];
 if(k<1)return;titleOn=false;intro=null;walk.last=null;walk.up=0;for(const[f,ms]of later)setTimeout(f,ms);later=[];sync()}

/* ---------- ボタンなど ---------- */
const LOW=GROUND;
function setCut(v){v=Math.min(H,Math.max(LOW,Math.round(v)));if(v!==cut){cut=v;markAll();shadowDirty=true;wake()}
 $('knob').style.top=(1-(cut-LOW)/(H-LOW))*100+'%';$('knob').textContent=cut===H?'高さ':cut-LOW+'だん';const c=$('cut');c.setAttribute('aria-valuemin',0);c.setAttribute('aria-valuemax',H-LOW);c.setAttribute('aria-valuenow',cut-LOW)}
{const c=$('cut'),f=e=>{const b=c.getBoundingClientRect();setCut(LOW+(1-(e.clientY-b.top)/b.height)*(H-LOW))};c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);f(e)});c.addEventListener('pointermove',e=>c.hasPointerCapture(e.pointerId)&&f(e));c.addEventListener('keydown',e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();setCut(cut+d)}})}
const TOOLS=[['put','おく'],['del','こわす'],['paint','かえる'],['call','よぶ'],['look','みる']],SHAPES=[['one','ひとつ'],['free','なぞる'],['floor','ゆか'],['wall','かべ']];
$('tools').innerHTML=TOOLS.map(t=>`<button data-k="${t[0]}">${t[1]}</button>`).join('');$('shape').innerHTML=SHAPES.map(t=>`<button data-k="${t[0]}">${t[1]}</button>`).join('');
$('pal').innerHTML=[1,2,3,4,5,6,7,8,25,36,37,39,46,48,49,50,51,52,...Array.from({length:16},(_,i)=>i+9),41,42,43,44,45,59,60,61,62,63,64,65,66].map(i=>[BL[i],i]).map(([b,i])=>b?`<button data-k="${i}" aria-label="${b.n}"><canvas width="32" height="32"></canvas></button>`:'').join('');
const flatTile=l=>{const c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(layers[l]),16,16),0,0);return c};
document.querySelectorAll('#pal button').forEach(b=>{const B=BL[b.dataset.k],g=b.firstChild.getContext('2d');g.imageSmoothingEnabled=false;
 if(B.cross||B.box||B.icon){g.drawImage(flatTile(B.s),0,0,32,32);if(B.box){g.clearRect(0,0,6,32);g.clearRect(26,0,6,32)}return}
 const f=(l,a,s)=>{g.save();g.setTransform(...a);g.drawImage(flatTile(l),0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(16,14,50,${s})`;g.fillRect(0,0,16,16);g.restore()};
 f(B.t,[.9,.45,-.9,.45,16,1.5],0);f(B.s,[.9,.45,0,.96,1.6,8.7],.16);f(B.s,[.9,-.45,0,.96,16,15.9],.34)});
const press=(box,k)=>box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===String(k)));
function sync(){press($('tools'),tool);press($('shape'),shape);press($('pal'),cur);press($('folk'),who);const noShape=tool==='look'||tool==='call';$('shape').style.display=noShape?'none':'';$('pal').hidden=tool==='call';$('folk').hidden=tool!=='call';dressSlots();$('guide').setAttribute('aria-pressed',guide);$('undo').disabled=!undoS.length;$('redo').disabled=!redoS.length;$('time').textContent=TM[time].n;
 $('now').innerHTML=tool==='look'?'指1本で移動・指2本で回す':tool==='call'?(who==='bye'?'帰ってもらう住人をタップ':`よぶ住人 <b>${FOLK[who].n}</b>　いま${folk.length}人`):tool==='del'?'こわすところをタップ':tool==='paint'?`タップしたブロックを <b>${BL[cur].n}</b> にかえる`:`えらんだブロック <b>${BL[cur].n}</b>`;
 const d=layers[BL[cur].s],c=[0,0,0];let n=0;for(let i=0;i<1024;i+=4)if(d[i+3]>60){n++;for(let k=0;k<3;k++)c[k]+=d[i+k]/255}ghostCol=c.map(v=>v/n)}
let auto=false;const RIVER='地面をなぞると、川になるよ',tell=t=>{$('hint').textContent=t;$('hint').classList.remove('off')};
const on=(el,f)=>el.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled){wakeAudio();f(b.dataset.k,b);sync();wake()}});
on($('tools'),k=>{tool=k;if(k==='call')tell('地面をタップすると、住人が来るよ')});on($('folk'),(k,b)=>{if(k==='book')return openBook();if(b.dataset.lock)return tell('まだ会っていないよ。すきな家：'+FAV[k]);who=k;if(k!=='bye')voice({k})});on($('shape'),k=>{shape=k;auto=false;if(k!=='one'){$('hint').textContent=k==='free'?(cur===SRC?RIVER:'指でなぞったところに、ならぶよ'):k==='floor'?'なぞった広さに、平らにならぶよ':'なぞった広さに、たてにならぶよ';$('hint').classList.remove('off')}});
on($('pal'),(k,b)=>{if(b.dataset.lock)return brief(b.dataset.lock==='m'?`「${BL[k].n}」は、作業台で作れるよ`:b.dataset.lock==='d'?'洞くつでダイヤを3つほると、使えるよ':`小判を${b.dataset.lock}まい見つけると、使えるよ`,2600);cur=+k;if(walk){if(tool==='del'||tool==='look')tool='put';takeBlock(cur);hit(cur,GROUND);pickBlock(false);brief(BL[cur].n);return}if(cur!==SRC&&auto){auto=false;shape='one'}if(tool==='del'||tool==='look')tool='put';if(cur===SRC){auto=shape!=='free';shape='free';tell(RIVER)}else if(cur===WHEEL)tell('川の上におくと、回りだすよ');else if(cur===FIRE)tell('水をえらんで火をタップすると、消えるよ');else if(cur===TORCH)tell('床にも壁にもつくよ。夜にためしてね');else if(cur===SPROUT)tell('うえて少しまつと、木になるよ');else if(cur===SAND)tell('砂は、下があいていると落ちるよ');hit(cur,GROUND)});
on($('undo'),doUndo);on($('redo'),doRedo);
on($('time'),()=>{envFrom=env;time=(time+1)%4;envT=0;dayS=0;store('time',String(time));onTime()});
on($('photo'),()=>{$('menu').close();draw(true);$('shot').querySelector('img').src=cv.toDataURL('image/png');$('shot').showModal()});on($('shotx'),()=>$('shot').close());
let sure=false;
const menu=()=>{$('totown').textContent=`町のようす（${TOWN[Math.max(1,lvl)-1][1]}）`;$('tofes').textContent=fes?'お祭りを おわりにする':'お祭りを ひらく';$('toask').textContent=`住人のおねがい（${ask.act.length}）`;$('togold').textContent=`宝さがし（${goldN()} / ${GOAL}）`;$('flow').textContent=flow?'時間：ながれる':'時間：とまっている';$('sound').textContent=mute?'音：なし':'音：あり';$('wipe').textContent=sure?'ぜんぶ消えます。ほんとうにもどす？':'世界をぜんぶ最初にもどす';$('wipe').classList.toggle('sure',sure)};
let newCave=null;
function enter(data,reset){stock.forEach(hush);fesEnd(true);fw=[];let wake=[];const got=!reset&&(data?.length===N?data:unpack(load('world')||''));
 if(got&&got.length===N)w=got;else{if(!reset&&load('world'))store('world-backup',load('world'));const old=[0,1,2].map(k=>reset?null:widen(data?.k===k?data.a:unpack(load('w'+k)||''),k)||null),c=compose(old);w=c.a;wake=c.wake;saveSoon()}
 undoS=[];redoS=[];stroke=pop=fish=null;bits=[];falls=[];fells=[];raise=null;planEnd();hidden.clear();wq.clear();setCut(H);markAll();relight();newCave=null;if(!w.includes(DORE)){const old=load('world');newCave=digCaves();if(newCave){if(old&&got)store('world-nocave',old);relight();markAll();saveSoon()}}if(!hasIsles()){addIsles();relight();markAll();saveSoon()}crabs=null;loadRides(reset);growT.clear();grow=[];for(let i=0;i<N;i++){if(w[i]===SPROUT)grow.push({i,t:2+Math.random()*3});}if(!reset)loadBox();{const first=!load('craft1');if(first){store('craft1','1');if(!bag.pick)bag.pick=bag.diaAll>=5?2:bag.cryAll>=10?1:0;saveBag()}if(first||reset)gift();else giftAt=null}wakeWater(wake);field();loadFolk(reset);loadGold(reset);homes=[];told.clear();lastEdit=null;scanHomes(reset||!load('homes1'));funs=[];launch=null;if(walk)walk.use=null;hero.use=null;scanFun();scanBld();stock=[];farmSync();lvT=9;store('homes1','1');sync();self.requestAnimationFrame(()=>{busy=performance.now()+400})}
saveFail=()=>tell('保存できませんでした。端末のあき容量をたしかめてね');
on($('isle'),()=>{sure=false;menu();$('menu').showModal()});on($('flow'),()=>{flow=!flow;store('flow',flow?'1':'0');menu()});on($('togold'),()=>{$('menu').close();openGold()});on($('goldx'),()=>$('gold').close());on($('shine'),()=>{shine=!shine;store('shine',shine?'1':'0');$('shine').textContent=shine?'金のよろい：きている':'金のよろい：ぬいでいる'});
on($('tobook'),()=>{$('menu').close();openBook()});on($('bookx'),()=>$('book').close());
let code='',got=null;const ioSay=t=>{$('iomsg').textContent=t},dl=self.claude?self.claude.use('downloads').catch(()=>null):null;
on($('toio'),async()=>{$('menu').close();saveNow();got=null;code='';$('iobox').value='';$('iogo').hidden=true;$('ioback').hidden=!load('before');$('iocopy').disabled=$('iosave').disabled=true;ioSay('コードを作っています…');$('io').showModal();code=await toCode(packAll());$('iocopy').disabled=$('iosave').disabled=false;ioSay(`コードができました（${Math.ceil(code.length/1000)}KB）`);if(dl&&!await dl)$('iosave').hidden=true});
on($('iox'),()=>$('io').close());
on($('iocopy'),()=>{navigator.clipboard.writeText(code).then(()=>ioSay('コピーしました。メモやメールに貼ってとっておけます'),()=>{$('iobox').value=code;$('iobox').select();ioSay('下の枠にコードを出しました。長押しでコピーしてください')})});
on($('iosave'),async()=>{const d=new Date(),p=n=>String(n).padStart(2,'0'),filename=`hakoniwa-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.txt`;try{const file=self.File&&new File([code],filename,{type:'text/plain'});if(dl){await(await dl).save({filename,data:code})}else if(file&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]})}else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}ioSay('ファイルに保存しました')}catch{ioSay('保存されませんでした。「コピー」も使えます')}});
const check=async()=>{const t=$('iobox').value;got=null;$('iogo').hidden=true;if(!t.trim()||t===code)return;const o=await fromCode(t);if($('iobox').value!==t)return;if(!o)return ioSay('このコードは読めませんでした。さいごまでコピーできているか、たしかめてね');got=o;let n=0;for(const v of o.a)if(v)n++;ioSay(`読めました！ ブロック${n.toLocaleString()}こ・住人${o.f.length}人の世界です`);$('iogo').hidden=false};
$('iobox').addEventListener('input',check);$('iofile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>4e6)return ioSay('ファイルが大きすぎます');$('iobox').value=await f.text();check()});
on($('iogo'),()=>{if(!got)return;useWorld(got);$('io').close();tell('世界を読みこんだよ')});
on($('ioback'),()=>{const o=readAll(load('before')||'');if(!o)return ioSay('もどせる世界がありませんでした');useWorld(o);$('io').close();tell('ひとつ前の世界にもどしたよ')});
on($('pspin'),()=>{if(plan)plan.r=(plan.r+1)%4});on($('pgo'),planBuild);on($('pno'),()=>planEnd());on($('askgo'),askGo);on($('askx'),()=>$('ask').close());$('ask').addEventListener('close',()=>{$('askgo').hidden=false});on($('totown'),()=>{$('menu').close();openTown()});on($('tnx'),()=>$('town').close());on($('lvx'),()=>$('lvup').close());on($('tofish'),()=>{$('mybag').close();openFish()});on($('fldx'),()=>$('fishd').close());on($('ckx'),()=>$('cook').close());on($('tofes'),()=>{$('menu').close();fesNow()});on($('minib'),miniTap);$('mini').addEventListener('close',()=>{mini=null});on($('toask'),()=>{$('menu').close();openAsks()});on($('asksx'),()=>$('asks').close());on($('mybagx'),()=>$('mybag').close());on($('workx'),()=>$('work').close());on($('boxx'),()=>$('box').close());on($('boxone'),()=>{boxAll=!boxAll;drawBox()});on($('boxall'),()=>{for(const k of[...Object.keys(ITEM),...BKEYS.map(k=>'m'+k)])moveBox(k,true,1e9);if(!mute&&ac&&nb)[420,360,300].forEach((f,i)=>tone(f,.08,.1,'triangle',f*.8,i*.07));endBox()});
on($('start'),startGame);on($('tsound'),()=>{mute=!mute;store('mute',mute?'1':'0');$('tsound').textContent=mute?'音：なし':'音：あり';if(!mute){wakeAudio();if(ac&&nb)tone(784,.1,.15,'triangle')}murmur()});on($('totitle'),()=>{$('menu').close();saveNow();saveHero();showTitle()});
on($('shut'),()=>$('menu').close());$('ver').textContent='版 '+(self.PWA?.build||'');
on($('guide'),()=>{guide=!guide;store('guide',guide?'1':'0');brief(guide?'おく場所は白、こわす場所は赤のわく':'ガイドを消したよ')});
on($('sound'),()=>{mute=!mute;store('mute',mute?'1':'0');if(!mute)wakeAudio();menu();murmur()});
on($('wipe'),()=>{if(!sure){sure=true;return menu()}sure=false;store('before',packAll());enter(null,true);if(walk){homeGate();land()}$('menu').close()});
new ResizeObserver(wake).observe(cv);

const boot=d=>{cur=slots[hold];size();const a=d?.w&&unpack(d.w);enter(a?(a.length===N?a:{k:d.isle,a}):null);{let at=null;try{at=JSON.parse(load('hero'))}catch{}const ok=Array.isArray(at)&&at.length===4&&at.every(Number.isFinite);if(!ok)homeGate();land(ok?at:null,true)}dressBag();if(load('rides')===null||load('rides')==='[]'&&!load('boat1')){store('boat1','1');const y=waterY(83,137,13);if(y!==null){rides.push(newRide('boat',[83,y,137],.6));saveRides()}}
 if(newCave&&caveAt)wait(()=>news('洞くつの入口ができたよ！ おすと、そっちを向くよ',itemIcon(T.cryI),caveAt),11500);if(giftAt){const g=giftAt;wait(()=>news('作業台とチェストがとどいたよ！ おすと、そっちを向くよ',blockIcon(BENCH),g),newCave?21500:3200)}if(!load('isle1')){store('isle1','1');wait(()=>news('海の向こうに 島が あるみたい！ 舟で さがしに行こう',blockIcon(BOATI),[96,13,224]),newCave||giftAt?41000:1800)}if(!goldN())wait(()=>brief('世界のどこかに、小判がかくれているよ',4200),6500);if(!load('farm1')){store('farm1','1');if(!ask.got.includes(39)){ask.got.push(39);ask.act=ask.act.filter(q=>q.b!==39);saveAsk();wait(()=>{if($('news').hidden)news('「まきばの小屋」の設計図が とどいたよ！ 「もちもの」から建ててみよう',bpIcon(39,false,95))},goldN()||load('hero')?5200:34000)}}if(d){for(const[f,ms]of later)setTimeout(f,ms);later=[]}else showTitle(true);requestAnimationFrame(loop)};
const hot=self.claude?.hot;hot?.snapshot?.(()=>(saveFolk(),{w:pack(w),cam,sz:W}));
hot?.ready?hot.ready(boot):boot(hot?.data);
}
}
