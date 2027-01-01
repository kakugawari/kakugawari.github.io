{
const $=i=>document.getElementById(i),R=Math.random,PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lp=(a,b,t)=>a+(b-a)*t,hy=Math.hypot;
const ga=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*PI*R());
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
const OL='#26352b';

/* ───── キャラクターの頭 ───── */
let g;
const P=(f,fill,w=3.2)=>{g.beginPath();f(g);if(fill){g.fillStyle=fill;g.fill()}if(w){g.lineWidth=w;g.strokeStyle=OL;g.stroke()}};
const E=(x,y,a,b,fill,w,r=0)=>P(c=>c.ellipse(x,y,a,b,r,0,7),fill,w);
const Q=(pts,fill,w)=>P(c=>{c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=4)c.quadraticCurveTo(pts[i],pts[i+1],pts[i+2],pts[i+3])},fill,w);
const leaf=(x,y,a,l,w,col)=>{g.save();g.translate(x,y);g.rotate(a);Q([0,0,-w,-l*.6,0,-l,w,-l*.6,0,0],col,2.6);g.restore()};
const ln=(x,y,X,Y,col,w)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=col;g.stroke()};
const sp=(list,r,col)=>list.forEach(([x,y])=>E(x,y,r,r,col,0));
const G1='#4fa83a',G2='#2f7f35';
const H={
 imo(){Q([-24,0,-28,-26,-4,-26,24,-28,27,0,26,25,0,25,-26,25,-24,0],'#d9a860');sp([[-14,-14],[15,-15],[18,12]],2,'#a87738')},
 ninjin(){leaf(0,-22,-.5,24,8,G1);leaf(0,-22,.5,24,8,G1);leaf(0,-22,0,28,8,G1);Q([-24,-16,0,-34,24,-16,24,14,0,34,-24,14,-24,-16],'#f28a2e');ln(-22,-4,-12,-3,'#c9641a',2.5);ln(21,8,12,9,'#c9641a',2.5)},
 tama(){leaf(0,-22,-.25,18,6,'#9cba4c');leaf(0,-22,.3,18,6,'#9cba4c');Q([0,-30,8,-22,22,-16,40,12,0,26,-40,12,-22,-16,-8,-22,0,-30],'#e7b45c');P(c=>{c.ellipse(0,0,14,25,0,2.2,4.1)},0,1.8);P(c=>{c.ellipse(0,0,14,25,0,-1,.9)},0,1.8)},
 daikon(){leaf(0,-26,-.6,24,9,G1);leaf(0,-26,.6,24,9,G1);leaf(0,-26,0,26,9,G2);Q([-22,-20,0,-36,22,-20,26,20,0,34,-26,20,-22,-20],'#fbfaf0');ln(-20,-14,20,-14,'#bfd98c',4)},
 kyuri(){Q([-19,-14,-18,-38,0,-36,18,-38,19,-14,24,30,0,29,-24,30,-19,-14],'#3f9440');sp([[-10,-24],[8,-26],[-13,14],[13,16],[0,23]],2.2,'#a9d67d');E(0,-36,4,3,'#d9d36a')},
 piman(){ln(0,-22,3,-34,OL,9);ln(0,-22,3,-33,G2,4.5);Q([0,-22,-12,-32,-24,-18,-34,8,-16,26,-8,30,0,24,8,30,16,26,34,8,24,-18,12,-32,0,-22],'#58b53f');ln(-15,-18,-19,-4,'#a7e07f',3.5)},
 nasu(){Q([0,-28,24,-24,26,4,24,28,0,28,-24,28,-26,4,-24,-24,0,-28],'#6a3f93');Q([-18,-18,-8,-34,0,-30,8,-34,18,-18,8,-22,5,-13,0,-22,-5,-13,-8,-22,-18,-18],G2);ln(0,-30,3,-38,OL,6);},
 kyabe(){E(0,0,28,26,'#9fd46a');Q([-27,0,-20,-30,2,-25,-16,-14,-18,18,-27,14,-27,0],'#7dbf4e',2.4);Q([27,2,24,-26,6,-25,18,-12,17,19,27,14,27,2],'#7dbf4e',2.4)},
 moyashi(){Q([4,-16,10,-40,-14,-38,4,-30,-6,-14],'#f7f5df');E(0,2,20,23,'#fbf8de');E(-15,-37,8,6,'#f0d35a')},
 tomato(){E(0,1,28,25,'#e8412f');for(let i=-2;i<3;i++)leaf(0,-21,i*.85,14,4,G2);E(-15,-8,4,6,'#ff9c86',0,.5)},
 buro(){Q([-12,10,-16,30,0,29,16,30,12,10],'#a9cf6d');[[-19,-4,13],[19,-4,13],[-10,-18,14],[10,-18,14],[0,-8,17]].forEach(a=>E(a[0],a[1],a[2],a[2],'#3d8f3b'));E(0,6,19,17,'#a9cf6d',0)},
 kabo(){ln(0,-20,4,-33,OL,10);ln(0,-20,4,-32,'#b98a4a',5);E(-15,1,16,23,'#2f7d3f');E(15,1,16,23,'#2f7d3f');E(0,1,17,25,'#3c9148');ln(-22,-8,-23,6,'#b8cf63',3);ln(22,-8,23,6,'#b8cf63',3)},
 gobo(){leaf(0,-30,.3,20,9,G1);Q([-17,-18,0,-40,17,-18,20,26,0,32,-20,26,-17,-18],'#a5774c');ln(-16,-12,-8,-11,'#74502f',2);ln(16,14,8,15,'#74502f',2);ln(-17,16,-10,17,'#74502f',2)},
 renkon(){E(0,0,28,26,'#f0dcb4');for(let i=0;i<8;i++){const a=i*PI/4+.4;E(Math.cos(a)*20,Math.sin(a)*18.5,4,4,'#a9875a',1.6)}},
 shiitake(){Q([-14,0,-16,28,0,28,16,28,14,0],'#f3e4c4');Q([-31,0,-28,-34,0,-32,28,-34,31,0,0,10,-31,0],'#8a5733');ln(-8,-20,8,-14,'#f1dbb0',3.5);ln(8,-22,-7,-13,'#f1dbb0',3.5)},
 satsuma(){leaf(4,-26,.5,18,8,G1);Q([-22,8,-28,-20,0,-32,26,-24,23,6,20,32,0,29,-22,28,-22,8],'#a9345f');ln(-19,-8,-12,-9,'#7c1f43',2.4);ln(19,14,12,14,'#7c1f43',2.4)},
 toukibi(){Q([0,-36,22,-26,21,2,20,28,0,28,-20,28,-21,2,-22,-26,0,-36],'#ffd23f');for(let y=-24;y<-9;y+=7)for(let x=-10;x<12;x+=7)E(x,y,2.8,2.8,'#f0a91c',0);Q([-24,-8,-32,26,0,31,-20,16,-24,-8],G1);Q([24,-8,32,26,0,31,20,16,24,-8],G1)},
 aspa(){Q([0,-42,17,-26,16,0,17,29,0,29,-17,29,-16,0,-17,-26,0,-42],'#6fb84a');[-26,-14].forEach((y,i)=>{leaf(-6+i,y+4,-.3,12,5,'#3f8a3c');leaf(7-i,y+4,.3,12,5,'#3f8a3c')});leaf(0,-26,0,14,6,'#3f8a3c')},
 togara(){Q([-20,-14,0,-32,20,-14,24,18,4,28,16,38,20,34,-2,42,-14,26,-24,10,-20,-14],'#d92323');Q([-17,-19,0,-34,17,-19,0,-12,-17,-19],G2);ln(0,-27,5,-38,OL,6);E(-12,-4,3,6,'#ff8d7d',0)},
 takeno(){Q([0,-42,24,-14,25,26,0,32,-25,26,-24,-14,0,-42],'#c99a58');Q([0,-42,6,-18,-18,-8,-20,-24,0,-42],'#a97638',2.2);Q([4,-34,22,-20,22,-2,6,-14,4,-34],'#b98646',2.2);Q([-24,8,-14,14,-10,26,-22,28,-24,8],'#a97638',2.2)},
 ninniku(){Q([0,-38,6,-24,20,-14,36,16,14,26,0,30,-14,26,-36,16,-20,-14,-6,-24,0,-38],'#fffaf0');P(c=>{c.moveTo(-3,-24);c.quadraticCurveTo(-22,-4,-16,24);c.moveTo(3,-24);c.quadraticCurveTo(22,-4,16,24)},0,1.8)},
 matsu(){Q([-15,-4,-17,30,0,30,17,30,15,-4],'#f0d9a8');Q([-27,-4,-24,-36,0,-36,24,-36,27,-4,0,8,-27,-4],'#9a5f2c');sp([[-12,-20],[4,-26],[14,-14]],3,'#d9a45c');for(let i=0;i<4;i++){const a=i*1.57;ln(27+Math.cos(a)*3,-30+Math.sin(a)*3,27+Math.cos(a)*8,-30+Math.sin(a)*8,'#ffe98a',2.5)}},
 melon(){ln(0,-24,0,-35,OL,8);ln(-8,-35,8,-35,OL,8);ln(0,-24,0,-34,'#7a9a4a',3.5);ln(-7,-35,7,-35,'#7a9a4a',3.5);E(0,1,28,27,'#a8d672');[-14,14].forEach(x=>P(c=>c.ellipse(x*.4,1,Math.abs(x),26,0,x<0?1.8:-1.3,x<0?4.5:1.3),0,0));g.save();g.beginPath();g.ellipse(0,1,26,25,0,0,7);g.clip();for(let i=-3;i<4;i++){ln(i*11-14,-28,i*11+12,30,'#e8f5c8',1.8);ln(i*11+14,-28,i*11-12,30,'#e8f5c8',1.8)}g.restore()},
 suika(){E(0,0,29,27,'#3da046');g.save();g.beginPath();g.ellipse(0,0,27,25,0,0,7);g.clip();[-24,-9,9,24].forEach(x=>{g.beginPath();g.moveTo(x*.4,-28);for(let y=-20;y<=28;y+=8)g.lineTo(x*Math.cos(y/28)+(y/8&1?3:-3),y);g.lineWidth=5;g.strokeStyle='#17572c';g.stroke()});g.restore();ln(0,-26,5,-35,OL,6)},
 kabu(){leaf(0,-20,-.7,26,10,G1);leaf(0,-20,.7,26,10,G1);leaf(0,-20,0,28,10,G1);Q([0,-24,30,-26,28,2,24,24,0,34,-24,24,-28,2,-30,-26,0,-24],'#ffcf33');E(-15,-8,4,7,'#fff3b0',0,.5);sp([[24,-26],[-26,-24]],2.6,'#fff6c2')},
 ringo(){ln(0,-18,4,-34,OL,6);leaf(4,-26,1,18,7,G1);Q([0,-20,-14,-32,-27,-12,-32,20,-10,27,0,23,10,27,32,20,27,-12,14,-32,0,-20],'#d8262c');E(-16,-8,4,7,'#ff9d90',0,.4)},
 mikan(){leaf(2,-22,.9,16,7,G1);E(0,1,29,24,'#ff9a26');sp([[-20,8],[20,-6],[16,13],[-17,-9]],1.6,'#d97511')},
 lemon(){Q([0,-32,8,-24,20,-16,34,8,14,22,4,26,0,32,-6,26,-16,21,-34,6,-20,-16,-8,-24,0,-32],'#ffe04a');sp([[-18,6],[17,10]],1.6,'#cfae1f')},
 banana(){Q([-6,-38,4,-40,6,-32,30,-10,19,14,10,34,-14,26,-22,12,-18,-6,-14,-24,-6,-38],'#ffd93b');ln(-3,-36,4,-36,'#6b4a1f',5);ln(14,-14,15,6,'#d9a916',2.4)},
 pine(){for(let i=-2;i<3;i++)leaf(0,-20,i*.42,26-Math.abs(i)*3,7,G2);E(0,4,24,26,'#f0a72a');g.save();g.beginPath();g.ellipse(0,4,22,24,0,0,7);g.clip();for(let i=-4;i<5;i++){ln(i*10-18,-28,i*10+18,34,'#b97212',1.6);ln(i*10+18,-28,i*10-18,34,'#b97212',1.6)}g.restore()},
 ichigo(){Q([0,-22,30,-26,26,0,20,24,0,33,-20,24,-26,0,-30,-26,0,-22],'#ec2f4b');for(let i=-2;i<3;i++)leaf(0,-19,i*.8,15,5,G1);sp([[-17,-6],[17,-6],[-14,12],[14,12],[0,25]],1.8,'#ffe08a')},
 budou(){ln(0,-22,2,-36,OL,6);leaf(2,-28,1.1,18,9,G1);[[-17,-12],[17,-12],[0,-18],[-21,3],[21,3],[-11,17],[11,17],[0,28],[0,2]].forEach(a=>E(a[0],a[1],11,11,'#7b3fa8',2.4));E(0,2,17,15,'#7b3fa8',0)},
 niku(){ln(18,14,32,28,OL,12);ln(18,14,31,27,'#fff8e8',7);E(34,25,4,4,'#fff8e8',2);E(29,31,4,4,'#fff8e8',2);E(0,-2,27,25,'#b85a34');E(-10,-14,9,4,'#e39a66',0,-.5)},
 onigiri(){Q([0,-34,12,-32,18,-16,38,18,24,25,0,29,-24,25,-38,18,-18,-16,-12,-32,0,-34],'#fffdf5');Q([-13,12,0,10,13,12,14,20,13,27,0,28,-13,27,-14,20,-13,12],'#24332a')},
};
const face=(fx,mood)=>{const x=fx*9,s=1-Math.abs(fx)*.25;
 if(mood===2){[-8,8].forEach(d=>P(c=>c.arc(x+d*s,1,3.6,PI,0),0,2.6));P(c=>{c.arc(x,6,6*s,0,PI);c.closePath()},'#b3261e',2)}
 else if(mood===3){[-8,8].forEach(d=>{ln(x+d*s-3,-3,x+d*s+3,3,OL,2.4);ln(x+d*s+3,-3,x+d*s-3,3,OL,2.4)});P(c=>c.arc(x,12,4,PI,0),0,2.4)}
 else{[-8,8].forEach(d=>{E(x+d*s,0,3.1,4.2,OL,0);E(x+d*s+1,-1.6,1.1,1.3,'#fff',0)});ln(x-12*s,-8,x-5*s,-6.5,OL,2.4);ln(x+12*s,-8,x+5*s,-6.5,OL,2.4);P(c=>c.arc(x,5.5,3.6*s,.2,PI-.2),0,2.2)}
 E(x-14*s,7,3.4,2.2,'#ff5f5555',0);E(x+14*s,7,3.4,2.2,'#ff5f5555',0)};
const limb=(p,col,w)=>{for(const[W,C]of[[w+5,OL],[w,col]]){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.lineWidth=W;g.strokeStyle=C;g.stroke()}};
const key=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],t=cl((u-a[0])/(b[0]-a[0]),0,1),e=t*t*(3-2*t);return a.map((v,j)=>lp(v,b[j],e))};
//  時刻 体の回転 沈み 前足x 前足y 後足x 手x 手y バット角
const SWK=[[0,-.1,3,13,0,-13,-13,-44,-100],[.18,-.16,5,17,-5,-13,-19,-42,-60],[.4,-.02,5,21,0,-13,3,-33,24],[.5,.05,4,21,0,-12,16,-33,-4],[.72,.12,3,20,0,-11,13,-42,-105],[1,.12,2,19,0,-10,-3,-52,-215]];
//  時刻 傾き 前足x y 腕x 腕y グラブx グラブy 沈み
const PTK=[[0,0,-8,0,6,-38,-3,-37,0],[.32,-.06,-6,-22,5,-52,-4,-50,-2],[.58,-.1,-8,-14,24,-46,-20,-42,0],[.76,.02,-10,5,24,-70,-22,-36,3],[.88,.12,-10,7,-6,-46,-14,-28,8],[1,.14,-10,7,-20,-20,10,-30,8]];
function man(c,x,y,h,o){g=c;c.save();c.translate(x,y);c.scale(h/100*(o.fl?-1:1),h/100);c.lineCap=c.lineJoin='round';
 const a=o.a||0,u=o.uni,sk='#ffe2bd',ps=o.pose||'stand';let bob=0,rot=0,L=[-9,0],K=[9,0],A=[-21,-24],B=[21,-24],bat=null,front=0;
 if(ps==='run'){const s=Math.sin(a*15),q=Math.cos(a*15);bob=-Math.abs(q)*4;L=[-6+s*13,-Math.max(0,q)*10];K=[6-s*13,-Math.max(0,-q)*10];A=[-16-s*9,-30+s*5];B=[16-s*9,-30-s*5];rot=.08*(o.fx||0)}
 else if(ps==='ready'){bob=4+Math.sin(a*3)*1.2;L=[-14,0];K=[14,0];A=[-16,-19];B=[16,-19]}
 else if(ps==='cheer'){bob=-Math.abs(Math.sin(a*8))*12;A=[-25,-68];B=[25,-68];L=[-10,bob*.8];K=[10,bob*.8]}
 else if(ps==='throw'){const t=cl(a/.3,0,1);rot=lp(-.12,.14,t);A=[-22,-34];B=t<.4?[24,-66]:[lp(26,-10,t),lp(-60,-24,t)];L=[-15,0];K=[12,0]}
 else if(ps==='catch'){A=[-24,-58];B=[14,-34];bob=1}
 else if(ps==='squat'){bob=13;L=[-15,0];K=[15,0];A=[-14,-34];B=[13,-26]}
 else if(ps==='pitch'){const k=key(PTK,a);rot=k[1];L=[k[2],k[3]];B=[k[4],k[5]];A=[k[6],k[7]];bob=k[8]}
 else if(ps==='bat'){const k=key(SWK,a);rot=k[1];bob=k[2]+(a===0?Math.sin((o.t||0)*4)*1:0);K=[k[3],k[4]];L=[k[5],0];A=B=[k[6],k[7]];bat=k[8]}
 else bob=Math.sin(a*2.4+(o.s||0))*1;
 limb([-6,-20+bob,lp(-6,L[0],.6)-1,lp(-20+bob,L[1],.55),L[0],L[1]-4],'#fff',7);limb([6,-20+bob,lp(6,K[0],.6)+1,lp(-20+bob,K[1],.55),K[0],K[1]-4],'#fff',7);
 E(L[0]-1,L[1]-3,7,4,OL,0);E(K[0]+1,K[1]-3,7,4,OL,0);
 c.translate(0,bob);c.rotate(rot);
 const arms=()=>{limb([-10,-37,lp(-10,A[0],.5)-(bat==null?3:0),lp(-37,A[1],.5)+2,A[0],A[1]],u,6);limb([10,-37,lp(10,B[0],.5)+(bat==null?3:0),lp(-37,B[1],.5)+2,B[0],B[1]],u,6);
  if(bat!=null){c.save();c.translate(A[0],A[1]);c.rotate(bat*PI/180);P(q=>{q.moveTo(-5,-2);q.lineTo(16,-2.6);q.lineTo(40,-5);q.quadraticCurveTo(46,0,40,5);q.lineTo(16,2.6);q.lineTo(-5,2)},'#e0ac5e',2.6);c.restore()}
  E(B[0],B[1],4.6,4.6,sk,2.2);if(o.glove){E(A[0],A[1],8.5,8.5,'#9a5a2b',2.6)}else E(A[0],A[1],4.6,4.6,sk,2.2)};
 const over=bat!=null||ps==='pitch'||ps==='throw'||ps==='squat';if(!over)arms();
 P(q=>{q.moveTo(-12,-41);q.quadraticCurveTo(0,-45,12,-41);q.lineTo(12,-18);q.quadraticCurveTo(0,-14,-12,-18);q.closePath()},u,3);ln(-11,-19,11,-19,OL,3.5);
 c.save();c.translate(0,-67);c.rotate(-rot*.6);c.scale(.98,.98);H[o.k]();if(!o.back){face(o.fx||0,o.mood)}c.restore();
 if(over)arms();c.restore()}

/* ───── せんしゅ ───── id,名前,レア,[ミート,パワー,あし,しゅび,とう] */
const PL=[['imo','ごろ じゃがいも',1,[3,4,2,3,3]],['ninjin','はや にんじん',1,[4,2,5,3,2]],['tama','なみだ たまねぎ',1,[3,3,3,4,3]],['daikon','ごんぶと だいこん',1,[2,5,2,3,4]],['kyuri','ひょろ きゅうり',1,[4,2,4,3,3],1],['piman','にがみ ピーマン',1,[3,3,3,3,5]],['nasu','つや なす',1,[4,3,3,4,2]],['kyabe','まきまき キャベツ',1,[2,4,2,5,3]],['moyashi','もっち もやし',1,[4,1,5,4,2],1],
['tomato','まっか トマト',2,[5,5,4,4,4]],['buro','もこ ブロッコリー',2,[4,6,3,5,4]],['kabo','どっしり かぼちゃ',2,[4,8,1,4,4]],['gobo','すらり ごぼう',2,[5,3,6,5,5],1],['renkon','みとおし れんこん',2,[7,3,4,5,3]],['shiitake','かさかさ しいたけ',2,[4,4,4,7,4]],['satsuma','ほくほく さつまいも',2,[4,6,3,3,7]],
['toukibi','つぶつぶ とうもろこし',3,[7,6,5,5,5]],['aspa','しゅんそく アスパラ',3,[7,4,9,6,4],1],['togara','ファイヤー とうがらし',3,[5,6,6,5,9]],['takeno','ぐんぐん たけのこ',3,[5,9,5,6,5]],['ninniku','スタミナ にんにく',3,[6,7,4,9,6]],
['matsu','でんせつ まつたけ',4,[9,8,7,9,7]],['melon','おうじ メロン',4,[10,7,8,8,6],1],['suika','ホームラン すいか',4,[7,10,6,7,8]],['kabu','きんの カブ',4,[8,8,8,8,10]]];
const PM={};PL.forEach(p=>PM[p[0]]={k:p[0],n:p[1],r:p[2],s:p[3],l:p[4]});
const UNI='#e5402b';
const TEAMS=[['ごろごろポテト','#8a6a35',['imo','satsuma'],1.4,'のんびりやの いもチーム'],['まっかなアップル','#2b7a3a',['ringo'],2.4,'まとまりが いい'],['すっぱいカンキツ','#1f64b5',['mikan','lemon'],3.4,'まがる たまが とくい'],['トロピカルズ','#0d8f8a',['banana','pine'],4.7,'パワーが すごい'],['もりのキノコだん','#5d3f8f',['shiitake','matsu'],5.6,'しゅびが かたい'],['ベリーベリー','#c23b7c',['ichigo','budou'],6.5,'あしが はやい'],['おにくやブッチャー','#3b3b46',['niku'],7.6,'いちげきが おもい'],['おにぎりキングス','#16325c',['onigiri'],8.8,'さいごの おうじゃ']];
const NM={ringo:'りんご',mikan:'みかん',lemon:'レモン',banana:'バナナ',pine:'パイン',ichigo:'いちご',budou:'ぶどう',niku:'おにく',onigiri:'おにぎり',shiitake:'しいたけ',matsu:'まつたけ',imo:'じゃがいも',satsuma:'さつまいも'};

/* ───── セーブ ───── */
// 記録は殻の Shell.createStore (kakugawari:yasaistadium) の data.app.save
const rec=Shell.createStore({app:APP.id,defaults:{app:{save:null}}});
let S={coin:300,own:{},order:PL.slice(0,9).map(p=>p[0]),pit:'piman',win:0,w:0,l:0,d:0,set:{lv:0,f:0,r:0,snd:1,inn:3},m:null,seen:{}};PL.slice(0,9).forEach(p=>S.own[p[0]]=1);
try{const o=rec.data.app.save;if(o&&o.own&&Array.isArray(o.order)){const ord=[...new Set(o.order.filter(k=>PM[k]&&o.own[k]))];if(ord.length===9)S={...S,...o,order:ord,own:{...S.own,...o.own},set:{...S.set,...o.set},seen:o.seen||{}};if(!S.order.includes(S.pit))S.pit=S.order[0];S.coin=+S.coin||0}}catch(e){}
const save=()=>{rec.data.app.save=S;rec.save()};
const eff=k=>PM[k].s.map(v=>v+((S.own[k]||1)-1)*.7);
const cost={one:100,ten:900};

/* ───── おと ───── */
let AC,crowd;
const snd=()=>{if(!S.set.snd)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();return AC}catch(e){return null}};
const tone=(f,t,d,ty='square',v=.08,f2)=>{const a=snd();if(!a)return;const o=a.createOscillator(),q=a.createGain(),s=a.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);q.gain.setValueAtTime(v,s);q.gain.exponentialRampToValueAtTime(.0005,s+d);o.connect(q).connect(a.destination);o.start(s);o.stop(s+d)};
let nb;const noise=(t,d,f,v,q=1,at=.002)=>{const a=snd();if(!a)return;if(!nb){nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=R()*2-1}const n=a.createBufferSource(),b=a.createBiquadFilter(),w=a.createGain(),s=a.currentTime+t;n.buffer=nb;n.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;w.gain.setValueAtTime(.0005,s);w.gain.exponentialRampToValueAtTime(v,s+at);w.gain.exponentialRampToValueAtTime(.0005,s+d);n.connect(b).connect(w).connect(a.destination);n.start(s);n.stop(s+d)};
const mel=(a,ty,v,st=.12)=>a.forEach((f,i)=>f&&tone(f,i*st,st*1.5,ty,v));
const SF={hit:q=>{noise(0,.07,2600,.7,.8);tone(900+q*500,0,.09,'triangle',.4,300);if(q>.8)noise(.05,1.8,900,.16,.5,.5)},mitt:()=>{noise(0,.08,700,.6,1);tone(150,0,.08,'sine',.4,70)},swing:()=>noise(0,.16,1200,.12,1.5,.06),thr:()=>noise(0,.12,2200,.08,2,.04),out:()=>mel([330,262,196],'square',.07,.1),safe:()=>mel([523,659,784],'square',.06,.08),run:()=>{mel([523,659,784,1047],'square',.08,.1);noise(0,1.6,1000,.2,.5,.2)},hr:()=>{mel([523,523,523,659,784,0,659,784,1047,1047],'square',.09,.13);noise(0,3.2,1000,.28,.4,.4)},tap:()=>tone(660,0,.05,'square',.04),str:()=>tone(880,0,.09,'square',.05),ball:()=>tone(330,0,.09,'square',.05),dig:()=>noise(0,.12,350,.35,1,.02),pop:r=>{tone(200,0,.2,'sine',.4,800);mel(r>2?[784,988,1175,1568,1175,1568]:[523,659,784],'square',.08,.1)},go:()=>mel([392,523,659,784,0,659,784],'square',.08,.13)};

/* ───── しあい ───── */
const BP=[[0,0],[19.4,19.4],[0,38.8],[-19.4,19.4],[0,0]],BL=27.4,fence=t=>66+11*Math.max(0,Math.cos(t*2));
const PS=['P','C','1B','2B','3B','SS','LF','CF','RF'],PJ={P:'ピッチャー',C:'キャッチャー','1B':'ファースト','2B':'セカンド','3B':'サード',SS:'ショート',LF:'レフト',CF:'センター',RF:'ライト'};
const HM={P:[0,17.6],C:[0,-4.9],'1B':[17,26],'2B':[9,36],'3B':[-17,26],SS:[-9,36],LF:[-28,51],CF:[0,60],RF:[28,51]};
let M=null,running=false,TM=0,stick={x:0,y:0,on:false},AUTO=0;
const cv=$('c'),cx=cv.getContext('2d');let W=390,Hh=844,D=1,cam={x:0,y:0,k:25,go:25};
// SAT・SAB = iPhone の時計と下の棒のよはく。そのぶん球場の見える所を内がわに寄せる (もとは 0 の前提で、ピッチャーが札にかくれた)
let SAT=0,SAB=0,TY=0;const fitc=()=>{SAB=parseFloat(getComputedStyle($('nav')).paddingBottom)||0;SAT=parseFloat(getComputedStyle($('hud')).getPropertyValue('scroll-padding-top'))||0;D=Math.min(2,devicePixelRatio||1);const w=cv.clientWidth,h=cv.clientHeight;if(w<1||h<1)return;W=w;Hh=h;cv.width=W*D;cv.height=Hh*D};
function team(i){if(i<0){const o=S.order.map(k=>({...PM[k],s:eff(k),nm:PM[k].n.split(' ')[1]}));return{n:'やさいズ',c:UNI,o,pit:o.findIndex(p=>p.k===S.pit)}}
 const t=TEAMS[Math.min(i,7)],lv=t[3]+Math.max(0,i-7)*.8,o=[];for(let j=0;j<9;j++){const k=t[2][j%t[2].length],v=q=>cl(lv+((j*7+q*5)%5-2)*.55,1,13);o.push({k,nm:NM[k],n:NM[k],s:[v(0),v(1)+(i===3||i===6?1.2:0),v(2)+(i===5?1.5:0),v(3)+(i===4?1.5:0),v(4)],l:j%4===1})}return{n:t[0],c:t[1],o,pit:0,lv}}
const posOf=T=>{const r=T.o.map((p,i)=>i).filter(i=>i!==T.pit).sort((a,b)=>T.o[b].s[3]+T.o[b].s[2]*.4-T.o[a].s[3]-T.o[a].s[2]*.4),q={P:T.pit};['SS','CF','2B','C','3B','RF','1B','LF'].forEach((p,i)=>q[p]=r[i]);return q};
function startMatch(op,sv){M={op,T:[team(-1),team(op)],inn:1,half:0,sc:[0,0],outs:0,b:0,s:0,ix:[0,0],on:[null,null,null],max:S.set.inn,t:0,ph:'ready',lastT:1,hr:0,...(sv||{})};M.pos=M.T.map(posOf);fitc();running=true;$('menu').hidden=true;$('ov').hidden=true;$('hud').hidden=false;cam.k=9;cam.x=0;cam.y=8;setField();ready();say(sv?'つづきから':'プレイボール！',M.inn+'かい '+(M.half?'うら':'おもて'));SF.go()}
const keep=()=>{const{op,inn,half,sc,outs,ix,on,max,hr,hs}=M;S.m={op,inn,half,sc,outs,ix,on,max,hr,hs};save()};
const Lv=()=>AUTO?2:S.set.lv,mine=()=>meBat()&&!AUTO;
const batT=()=>M.T[M.half],fldT=()=>M.T[1-M.half],meBat=()=>M.half===0,meRun=()=>meBat()&&!S.set.r&&!AUTO,meFld=()=>!meBat()&&!S.set.f&&!AUTO,batter=()=>batT().o[M.ix[M.half]];
function setField(){const T=fldT(),q=M.pos[1-M.half];M.F=PS.map(p=>{const pl=T.o[q[p]],[x,y]=HM[p];return{p,pl,x,y,tx:x,ty:y,sp:4.3+.2*pl.s[2]+.13*pl.s[3]+(M.half===0?[-.5,-.2,0]:[.7,.3,0])[Lv()],r:1+.06*pl.s[3],m:0,a:R()*9,pt:0}})}
const fp=p=>M.F.find(f=>f.p===p);
function ready(){M.ph='ready';M.t=0;M.sw=null;M.bl=null;M.R=[];M.p=null;M.bx=0;M.ch=null;M.hold=null;M.aim=0;M.msgd=0;M.plan=null;M.calm=0;M.q=0;M.F.forEach(f=>{f.tx=HM[f.p][0];f.ty=HM[f.p][1];f.run=0});ui()}
function pitch(ty,aim,bend=0){if(M.ph!=='ready')return;const pw=fp('P').pl.s[4],sl=mine()?[1.38,1.16,1][Lv()]:meBat()?1:.96;M.ph='pitch';M.t=0;M.p={ty,aim,bend,off:0,W:.62,T:(ty===1?1.42-.012*pw:ty===2?1.12-.022*pw:1.06-.03*pw)*sl,pw};ui()}
function swing(){if(M&&M.ph==='pitch'&&!M.sw&&M.t>M.p.W*.7){M.sw={t:0};SF.swing()}}
const pbx=()=>{const p=M.p,s=(M.t-p.W)/p.T;return p.aim*s+p.off};
function pstep(dt){const p=M.p,o=M.t;M.t+=dt;const s=(M.t-p.W)/p.T;if(o<p.W&&M.t>=p.W)SF.thr();
 const cpuB=!meBat()||AUTO;
 if(s>0&&s<1){p.off+=((!meBat()&&!AUTO)?stick.x:p.bend)*(.7+.13*p.pw)*dt*(p.ty===1?1.25:1)}
 if(!cpuB){M.bx=cl(M.bx+stick.x*3.2*dt,-1.1,1.1);const h=[2.6,1,0][Lv()];if(h&&s>.15&&Math.abs(stick.x)<.15){const x=p.aim+p.off;if(Math.abs(x)<1.3)M.bx+=cl(x-M.bx,-h*dt,h*dt)}}
 if(cpuB&&s>.5&&!M.plan){const b=batter(),est=p.aim+p.off*1.7+ga()*(.5-.03*b.s[0]),inz=Math.abs(est)<.95;let q=inz?.8:Math.max(.06,.5-(Math.abs(est)-.95)*.9);if(p.ty===2)q*=.8;if(M.s===2)q=Math.min(.95,q+.12);
  const sd=.074+[.022,.008,0][Lv()]-.004*b.s[0]+Math.max(0,1-p.T)*.05;M.plan={sw:R()<q,x:cl(est,-1.1,1.1),at:p.W+p.T-.1+cl((M.lastT-p.T)*.2,-.09,.05)+ga()*sd}}
 if(M.plan){M.bx+=cl(M.plan.x-M.bx,-4*dt,4*dt);if(M.plan.sw&&M.t>=M.plan.at)swing()}
 if(M.sw){const a=M.sw.t;M.sw.t+=dt;const ct=mine()?.05:.1;if(a<ct&&M.sw.t>=ct&&s<(mine()?1.24:1.12)){if(contact(M.t-p.W-p.T-(mine()?.08:0),pbx()-M.bx))return}}
 if(s>=1.24){M.lastT=p.T;SF.mitt();const x=p.aim+p.off;M.ph='dead';M.t=0;fp('C').pt=.3;
  if(M.sw){const e=M.sw.d;strike(e!=null&&meBat()?(e<-.05?'はやい！':e>.05?'おそい！':p.ty===2?'フォーク！':'からぶり'):'からぶり')}else if(Math.abs(x)<=.95&&p.ty!==2)strike('みのがし');else{M.b++;SF.ball();if(M.b>=4)walk();else say('ボール')}ui()}}
function strike(w){M.s++;if(M.s>=3){M.outs++;SF.out();say('さんしん！',w);M.nb=1}else{SF.str();say('ストライク',w)}}
function walk(){say('フォアボール');SF.safe();let c=M.ix[M.half];for(let i=0;i<3&&c!=null;i++){const o=M.on[i];M.on[i]=c;c=o}if(c!=null){M.sc[M.half]++;SF.run()}M.nb=1}
function contact(e,dx){const b=batter(),[mt,pw]=b.s,w=.1+.0058*mt+(mine()?[.07,.03,0][Lv()]:0),fk=M.p.ty===2;M.sw.d=e;if(Math.abs(e)>w||Math.abs(dx)>1.12||(fk&&R()<.5))return false;
 const q=cl(1-.55*(e/w)**2-.45*(dx/1.12)**2,0,1);let th=(e/w*(mine()?[36,46,52][Lv()]:52)+ga()*(mine()&&Lv()===0?9:12))*(b.l?-1:1),v=(20.5+16*q)*(.96+.014*pw-.013*M.p.pw-(mine()?0:[.07,.03,0][Lv()]))+R()*2.5,la=10+ga()*(12+9*(1-q))+pw*.5;if(fk)la-=14;if(q>.9){v*=1.05;la=lp(la,20,.45)}la=cl(la,-14,62);
 th*=PI/180;la*=PI/180;M.lastT=M.p.T;SF.hit(q);M.q=q;
 M.bl={m:'live',x:pbx(),y:.6,z:.9,vx:Math.sin(th)*Math.cos(la)*v,vy:Math.cos(th)*Math.cos(la)*v,vz:Math.sin(la)*v,bn:0};M.ph='play';M.t=0;M.runs=0;M.pout=0;M.caught=0;M.thq=0;M.calm=0;M.ai=0;
 M.R=[{i:M.ix[M.half],p:0,st:0,to:1,d:.28}];M.on.forEach((i,j)=>{if(i!=null)M.R.push({i,p:j+1,st:j+1,to:j+1,d:0})});M.R.forEach(r=>{r.pl=batT().o[r.i];r.v=6.4+.2*r.pl.s[2]});
 predict();M.fly=M.path.bt>1.25;pick();cover();if(!M.fly||M.outs===2)force();if(q>.9&&v>30)say('ジャスト！','',1);ui();return true}
function sb(b,dt){const v=hy(b.vx,b.vy,b.vz);if(b.z>.02||b.vz>0){const k=.0042*v;b.vx-=b.vx*k*dt;b.vy-=b.vy*k*dt;b.vz-=(9.8+b.vz*k)*dt}else{const h=hy(b.vx,b.vy),f=Math.max(0,h-4.2*dt)/(h||1);b.vx*=f;b.vy*=f}
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;let ev=0;if(b.z<=0){b.z=0;if(b.vz<0){if(!b.bn)ev=1;b.bn++;b.vz=b.vz<-1.6?-b.vz*.42:0;b.vx*=.8;b.vy*=.8}}
 const r=hy(b.x,b.y),t=Math.atan2(b.x,b.y),f=fence(t);if(!b.over&&b.y>0&&Math.abs(b.x)<=b.y+1&&r>f){if(b.z>2.6&&!b.bn){b.over=1;return 2}const nx=b.x/r,ny=b.y/r,d=b.vx*nx+b.vy*ny;if(d>0){b.vx-=1.35*d*nx;b.vy-=1.35*d*ny}b.x=nx*(f-.05);b.y=ny*(f-.05)}
 return ev}
function predict(){const b={...M.bl},a=[];a.bt=99;for(let t=0;t<8;t+=.05){const e=sb(b,.05);if(e===1){a.bt=t;a.bx=b.x;a.by=b.y}if(e===2){a.hr=1;break}a.push([b.x,b.y,b.z,t])}M.path=a;M.pt0=M.t}
function meet(f){const el=M.t-M.pt0,re=Math.max(0,.38-M.t);let l=null;for(const q of M.path){const t=q[3]-el;if(t<0)continue;l=q;if(q[2]<2.4&&hy(q[0]-f.x,q[1]-f.y)/f.sp+re<=t)return{t,x:q[0],y:q[1]}}return l?{t:9+hy(l[0]-f.x,l[1]-f.y)/f.sp,x:l[0],y:l[1]}:{t:99,x:f.x,y:f.y}}
function pick(){let bs=null;for(const f of M.F){const q=meet(f);if(f.p==='P')q.t+=.1;f.mt=q;if(!bs||q.t<bs.mt.t)bs=f}if(!M.ch||bs.mt.t<M.ch.mt.t-.35){M.ch=bs;cover()}}
function cover(){const u=new Set([M.ch]),lf=(M.bl?M.bl.vx:0)<0;M.cv={};[[1,['1B','P','2B']],[2,lf?['2B','SS','P']:['SS','2B','P']],[4,['C','P','1B']],[3,['3B','SS','P','LF']]].forEach(([b,l])=>{for(const n of l){const f=fp(n);if(!u.has(f)){u.add(f);M.cv[b]=f;f.tx=BP[b][0];f.ty=BP[b][1]+(b===4?.6:0);return}}});M.F.forEach(f=>{if(!u.has(f)&&f.p.length===2&&f.p[1]==='F'){f.tx=lp(f.x,M.path.at(-1)?.[0]??f.x,.4);f.ty=lp(f.y,M.path.at(-1)?.[1]??f.y,.3)}})}
const live=()=>M.R.filter(r=>!r.o&&!r.sc),bat0=()=>M.R[0];
const forced=r=>{if(M.caught||bat0().o||r.o||r.sc)return false;if(r.st===0)return r.p<1;for(let i=1;i<r.st;i++){const q=M.R.find(z=>z.st===i);if(!q||q.o)return false}return r.p<r.st+1};
const force=()=>live().forEach(r=>{if(forced(r))r.to=Math.max(r.to,r.st+1)});
const ahead=r=>live().filter(q=>q.st>r.st).sort((a,b)=>a.st-b.st)[0];
const lead=()=>live().sort((a,b)=>b.st-a.st);
function goRun(){if(!M||M.ph!=='play'||M.bl.over)return;lead().forEach(r=>{if(r.tag)return;const a=ahead(r),n=Math.min(4,r.to+1);if(!a||a.to>n||a.to===4)r.to=Math.min(n,Math.floor(r.p+.001)+2)});M.calm=0;SF.tap()}
function backRun(){if(!M||M.ph!=='play'||M.bl.over)return;live().sort((a,b)=>a.st-b.st).forEach(r=>{const f=Math.floor(r.p+.001);if(r.p>f+.02&&!forced(r)&&!live().some(q=>q!==r&&q.st<r.st&&Math.abs(q.p-f)<.05))r.to=f;else if(r.to>f+1)r.to=f+1});SF.tap()}
const rpos=p=>{const i=Math.min(3,Math.floor(p)),t=p-i,a=BP[i],b=BP[i+1];return[lp(a[0],b[0],t),lp(a[1],b[1],t)]};
function ballTo(b){const B=BP[b],x=M.bl,ts=22;if(x.m==='held')return hy(M.hold.x-B[0],M.hold.y-B[1])/ts+.3;if(x.m==='thr')return x.T-x.t+.35+hy(x.X-B[0],x.Y-B[1])/ts;const c=M.ch.mt||meet(M.ch);return Math.max(0,c.t)+.55+hy(c.x-B[0],c.y-B[1])/ts}
function runAI(){const cp=!meBat();lead().forEach(r=>{if(r.tag){r.to=r.st;return}if(M.bl.m==='live'&&!M.bl.bn&&M.fly&&M.outs<2&&r.st>0)return;const a=ahead(r);
  const n=r.to+1;if(n<=4&&(!a||a.to>n||a.to===4)&&n<=Math.floor(r.p+.001)+2){const tr=(n-r.p)*BL/r.v;if(tr<ballTo(n)-(n===4?.05:0))r.to=n}
  const f=Math.floor(r.p+.001),fr=r.p-f;if(r.to>r.p&&fr>.02&&fr<.5&&!forced(r)&&M.bl.m!=='live'&&r.to===f+1){if(ballTo(f+1)<(f+1-r.p)*BL/r.v-.35&&!live().some(q=>q.st<r.st&&q.to>=f))r.to=f}})}
function say(a,b='',hot=0){const e=$('big');e.innerHTML=esc(a)+(b?'<small>'+esc(b)+'</small>':'');e.className='';void e.offsetWidth;e.className='go'+(hot?' red':'')}
function out(r,fo,why){if(r.o||r.sc||M.outs>=3)return;r.o=1;r.ot=M.t;M.outs++;M.pout++;SF.out();say(M.pout===2?'ダブルプレー！':M.pout===3?'トリプルプレー！':'アウト！',why,M.pout>1&&!meBat());if(M.outs>=3){if(fo)M.runs=0;finish()}ui()}
function finish(){if(M.ph!=='play')return;M.ph='dead';M.t=0;M.nb=1;M.on=[null,null,null];M.R.forEach(r=>{if(!r.o&&!r.sc){const b=Math.round(cl(r.p,1,3));M.on[b-1]=r.i}});if(M.runs){M.sc[M.half]+=M.runs;if(M.outs<3){say(M.runs+'てん はいった！',meBat()?'ナイスバッティング':'',1)}}else if(!M.pout&&M.outs<3){const b=bat0();if(!b.o&&b.p>=1)say(b.p>=3?'スリーベース！':b.p>=2?'ツーベース！':'ヒット！')}ui()}
function foul(){M.ph='dead';M.t=0;if(M.s<2)M.s++;const e=M.sw?.d||0;say('ファウル',meBat()?(e<-.02?'すこし はやい':e>.02?'すこし おそい':''):'');M.R=[];SF.str();ui()}
function hold(f){M.bl.m='held';M.hold=f;f.pt=.25;M.ht=0;SF.mitt();ui()}
function throwTo(b){const h=M.hold;if(!h||M.bl.m!=='held')return;let c=M.cv[b];if(!c||c===h||hy(h.x-BP[b][0],h.y-BP[b][1])<5){h.run=b;return}const d=hy(h.x-BP[b][0],h.y-BP[b][1]);h.run=0;h.thr=.3;M.bl={...M.bl,m:'thr',b,sx:h.x,sy:h.y,X:BP[b][0],Y:BP[b][1],t:0,T:Math.max(.18,d/(19+.7*h.pl.s[3])),bn:1};M.hold=null;SF.thr();if(M.ch===h)M.ch=c;ui()}
function defAI(){const h=M.hold;let bs=0,bv=0;for(let b=1;b<=4;b++){const B=BP[b],d=hy(h.x-B[0],h.y-B[1]),c=M.cv[b],foot=d/h.sp,thr=c&&c!==h?Math.max(d/22+.12,hy(c.x-B[0],c.y-B[1])/c.sp-.2):99,tb=Math.min(foot,thr);for(const r of live()){const f=forced(r)&&r.st+1===b,t=r.tag&&r.st===b&&r.p>b+.02,m=!f&&!t&&r.p<b-.02&&r.to>=b&&Math.ceil(r.p-.001)===b;if(!f&&!t&&!m)continue;const tr=Math.abs(b-r.p)*BL/r.v,mg=tr-tb;if(mg>(m?.1:0)){const v=5+b*(f?1:.8)+Math.min(1.5,mg)*2;if(v>bv){bv=v;bs=b}}}}
 if(bs)return throwTo(bs);const mv=live().filter(r=>r.to>r.p+.02).sort((a,b)=>b.p-a.p)[0];if(h.y>42||Math.abs(h.x)>26){throwTo(mv?Math.min(4,Math.ceil(mv.p+.01)):2);return}h.run=0}
function mv(f,x,y,s,dt){const d=hy(x-f.x,y-f.y);if(d<.08){f.m=0;return}const q=Math.min(d,s*dt);f.dx=(x-f.x)/d;f.x+=(x-f.x)/d*q;f.y+=(y-f.y)/d*q;f.m=1;f.a+=dt}
function play(dt){M.t+=dt;const b=M.bl,me=meFld();if(M.sw)M.sw.t+=dt;
 if(b.over){M.t2=(M.t2||0)+dt;b.vz-=9.8*dt;b.x+=b.vx*dt*.8;b.y+=b.vy*dt*.8;b.z+=b.vz*dt;M.R.forEach(r=>{r.p=Math.min(4,r.p+dt*r.v*2.1/BL)});if(M.t2>3){M.sc[M.half]+=M.R.length;M.on=[null,null,null];M.ph='dead';M.t=.6;M.nb=1;M.R=[];ui()}return}
 M.t2=0;
 if(b.m==='live'){const e=sb(b,dt),fo=Math.abs(b.x)>b.y+.4;
  if(e===2){M.hr++;const n=M.R.length;say(n===4?'まんるい ホームラン！':'ホームラン！',n+'てん！',1);SF.hr();M.R.forEach(r=>{r.to=4});return}
  if((e===1&&fo)||(b.bn&&fo&&hy(b.x,b.y)<27&&M.t<4&&!M.fair)||(!b.bn&&(Math.abs(b.x)-b.y>16||b.y<-10)))return foul();
  if(b.bn&&!fo&&hy(b.x,b.y)>27)M.fair=1;if(e===1){if(M.fly)force();M.fly=false}
  M.pk=(M.pk||0)-dt;if(M.pk<0){M.pk=.2;if(!(me&&stick.on&&hy(stick.x,stick.y)>.2&&M.ch&&hy(b.x-M.ch.x,b.y-M.ch.y)<14)){M.ch.mt=meet(M.ch);pick()}else M.ch.mt=meet(M.ch)}
  for(const f of M.F){if(f===M.ch||hy(b.x-f.x,b.y-f.y)<.9){const rr=f.r+(me&&f===M.ch?.45:0)-(b.bn?0:.1);if(b.z<2.5&&hy(b.x-f.x,b.y-f.y)<rr&&M.t>(f.p==='P'?.5:f.p==='C'?.9:.25)){if(f!==M.ch)M.ch=f;const fly=!b.bn;hold(f);if(fly){M.caught=1;M.fly=false;live().forEach(r=>{if(r.st>0&&r.p>r.st+.02){r.tag=1;r.to=r.st}else if(r.st>0)r.to=r.st});out(bat0(),1,'キャッチ')}break}}}
 }else if(b.m==='thr'){b.t+=dt;const s=cl(b.t/b.T,0,1),d=hy(b.X-b.sx,b.Y-b.sy);b.x=lp(b.sx,b.X,s);b.y=lp(b.sy,b.Y,s);b.z=1.4+Math.sin(s*PI)*d*.07;if(s>=1){let c=null,m=3.2;M.F.forEach(f=>{const q=hy(f.x-b.X,f.y-b.Y);if(q<m){m=q;c=f}});if(c){c.x=lp(c.x,b.X,.8);c.y=lp(c.y,b.Y,.8);M.ch=c;hold(c);if(M.thq){const q=M.thq;M.thq=0;if(q!==b.b)throwTo(q)}}else{const l=d||1;b.m='live';b.z=.5;b.vx=(b.X-b.sx)/l*6;b.vy=(b.Y-b.sy)/l*6;b.vz=0;b.bn=1;M.fair=1;predict();M.ch.mt=meet(M.ch);pick()}}}
 if(M.ph!=='play')return;
 const h=M.hold;M.F.forEach(f=>{f.m=0;f.pt=Math.max(0,f.pt-dt);f.thr=Math.max(0,(f.thr||0)-dt);if(M.t<.22)return;
  if(f===h&&b.m==='held'){if(me&&hy(stick.x,stick.y)>.25){f.run=0;mv(f,f.x+stick.x*9,f.y-stick.y*9,f.sp,dt)}else if(f.run)mv(f,BP[f.run][0],BP[f.run][1],f.sp,dt)}
  else if(f===M.ch&&b.m==='live'){if(me&&hy(stick.x,stick.y)>.2){mv(f,f.x+stick.x*9,f.y-stick.y*9,f.sp*1.08,dt)}else{const q=f.mt||meet(f);mv(f,q.x,q.y,f.sp*(me?[1,.9,.8][Lv()]:1),dt)}}
  else if(f.thr<=0)mv(f,f.tx,f.ty,f.sp,dt);
  const r=hy(f.x,f.y),fe=fence(Math.atan2(f.x,f.y))-1;if(r>fe&&f.y>0){f.x*=fe/r;f.y*=fe/r}});
 M.ai-=dt;if(M.ai<0){M.ai=.12;if(!meRun()||Lv()===0)runAI()}
 lead().forEach(r=>{if(r.d>0){r.d-=dt;return}const a=ahead(r),o=r.p,s=r.v/BL*dt;if(r.p<r.to)r.p=Math.min(r.to,r.p+s,a&&a.p<4?Math.max(r.p,a.p-.04):9);else if(r.p>r.to)r.p=Math.max(r.to,r.p-s);r.m=r.p!==o;r.bk=r.p<o;if(r.tag&&r.p<=r.st)r.tag=0;if(r.p>=4){r.sc=1;M.runs++;SF.run()}});
 if(h&&b.m==='held'){b.x=h.x;b.y=h.y;b.z=1.3;M.ht+=dt;
  for(const r of live()){if(M.ph!=='play')return;const p=rpos(r.p),fr=Math.abs(r.p-Math.round(r.p));for(let q=1;q<=4;q++)if(hy(h.x-BP[q][0],h.y-BP[q][1])<1.5){if(forced(r)&&r.st+1===q)out(r,1);else if(r.tag&&r.st===q)out(r,0,'とびだし')}if(!r.o&&fr>.015&&!(r.st===0&&r.p<.05)&&hy(h.x-p[0],h.y-p[1])<1.5)out(r,r.st===0&&r.p<1,'タッチ')}
  if(M.ph!=='play')return;
  if(me){if(M.thq){const q=M.thq;M.thq=0;throwTo(q)}else if(Lv()<2&&M.ht>[.8,1.6][Lv()]&&!h.run&&!stick.on){M.ht=0;defAI()}else if(h.run&&hy(h.x-BP[h.run][0],h.y-BP[h.run][1])<.3)h.run=0}else if(M.ht>.42-.02*h.pl.s[3]&&!h.run){M.ht=0;defAI()}else if(h.run&&hy(h.x-BP[h.run][0],h.y-BP[h.run][1])<.3)h.run=0}
 if(!live().length)return finish();
 if(b.m==='held'&&live().every(r=>Math.abs(r.p-r.to)<.001&&r.d<=0)){M.calm+=dt;if(M.calm>.85)finish()}else M.calm=0;
 if(M.t>25)finish()}
function next(){const f=M.half;if(M.nb){M.ix[f]=(M.ix[f]+1)%9;M.b=M.s=0;M.nb=0}
 const last=M.inn>=M.max;if(f===1&&last&&M.sc[1]>M.sc[0])return end('サヨナラ…');
 if(M.sc[f]-(M.hs||0)>=7&&M.outs<3){M.outs=3;M.cap=1}
 if(M.outs>=3){M.outs=0;M.b=M.s=0;M.on=[null,null,null];M.lastT=1;if(f===1){if((last&&M.sc[0]!==M.sc[1])||M.inn>=M.max+2||Math.abs(M.sc[0]-M.sc[1])>=10)return end();M.inn++}M.half=1-f;M.hs=M.sc[M.half];setField();keep();ready();M.t=-1.2;say(M.cap?'7てんで こうたい！':'チェンジ',M.inn+'かい '+(M.half?'うら：まもり':'おもて：こうげき'));cam.k=9;M.cap=0;return}
 keep();ready()}
function step(dt){TM+=dt;if(!M)return;
 if(M.ph==='ready'){M.t+=dt;M.F.forEach(f=>{f.m=0;mv(f,f.tx,f.ty,9,dt)});const cp=meBat()||AUTO;if(!cp)M.aim=cl(M.aim+stick.x*2.6*dt,-1.7,1.7);else if(meBat()&&!AUTO)M.bx=cl(M.bx+stick.x*3.2*dt,-1.1,1.1);
  if(cp&&M.t>1.15){const lv=meBat()?M.T[1].lv:5,r=R(),ty=r<.55?0:r<.55+.3?1:lv>[99,5,3.5][Lv()]?2:0,wd=M.b>=3?.12:.3;pitch(ty,(R()<wd?(1.05+R()*.6):R()*.85)*(R()<.5?-1:1),R()<.25+lv*.06?(R()*2-1)*(.4+lv*.07)*[.4,.8,1][Lv()]:0)}}
 else if(M.ph==='pitch')pstep(dt);else if(M.ph==='play')play(dt);
 else if(M.ph==='dead'){M.t+=dt;if(M.sw)M.sw.t+=dt;if(M.t>(M.nb?1.5:1.05))next()}}
function end(w){const[a,b]=M.sc,win=a>b,dr=a===b,op=M.op;const c=(win?170+Math.min(op,12)*35:dr?90:60)+a*10+M.hr*20;S.coin+=c;S[win?'w':dr?'d':'l']++;const nw=win&&op===S.win;if(nw)S.win++;S.m=null;save();running=false;const m=M;M=null;$('hud').hidden=true;
 ov(`<h2>${win?'かち！':dr?'ひきわけ':w||'まけ…'}</h2><canvas id="ec" style="margin:8px auto"></canvas><p style="font-size:44px;line-height:1.1;margin:6px 0;font-weight:900">${a} − ${b}</p><p style="margin:0">やさいズ 対 ${esc(m.T[1].n)}</p><p style="font-size:22px;color:var(--sun);margin:14px 0">コイン +${c}</p>${nw?`<p>${op<7?'つぎは「'+TEAMS[op+1][0]+'」と たたかえる！':op===7?'ぜんチームに かった！ ここからは もっと つよい おにぎりが まっている':'またひとつ きろくを のばした！'}</p>`:''}<button class="cta" id="eo">もどる</button>`);
 const t=performance.now(),dr2=()=>{const e=$('ec');if(!e)return;const q=fit(e,300,130);q.clearRect(0,0,300,130);S.order.slice(0,4).forEach((k,i)=>man(q,42+i*72,122,92,{k,uni:UNI,pose:win?'cheer':'stand',a:(performance.now()-t)/1000+i*.2,mood:win?2:dr?0:3}));requestAnimationFrame(dr2)};dr2();win?SF.hr():SF.out();$('eo').onclick=()=>{SF.tap();$('ov').hidden=true;$('ov').firstElementChild.innerHTML='';show('home')}}

/* ───── ひょうじ ───── */
const vis=(id,v)=>{$(id).hidden=!v};
function ui(){if(!M)return;const mb=meBat(),pl=M.ph;[0,1].forEach(i=>{const e=$('t'+i);e.className='tm'+(M.half===i?' on':'');e.children[0].textContent=M.T[i].n;e.children[1].textContent=M.sc[i]});
 const on=pl==='play'?[1,2,3].map(b=>M.R.some(r=>!r.o&&!r.sc&&r.p>=b&&r.p<b+1)):M.on.map(v=>v!=null);$('dia').innerHTML=[[34,20],[23,9],[12,20]].map(([x,y],i)=>`<rect x="${x-6}" y="${y-6}" width="12" height="12" transform="rotate(45 ${x} ${y})" fill="${on[i]?'#ffd23f':'#ffffff2e'}"/>`).join('')+`<text x="23" y="38" text-anchor="middle" font-size="12" font-weight="900" fill="#fffdf2">${M.inn}${M.half?'うら':'おもて'}</text>`;
 $('bso').innerHTML=[['B',M.b,3,'#6fd35c'],['S',M.s,2,'#ffd23f'],['O',M.outs,2,'#ff6a55']].map(([l,n,m,c])=>l+Array.from({length:m},(_,i)=>`<i style="${i<n?'background:'+c:''}"></i>`).join('')).join('<br>');
 const b=batter();$('who').textContent=(M.ix[M.half]+1)+'ばん '+b.nm;
 vis('pBat',mb&&pl!=='play');vis('pRun',mb&&pl==='play'&&!S.set.r&&!M.bl?.over);vis('pPit',!mb&&pl!=='play');vis('pThr',!mb&&pl==='play'&&!S.set.f);vis('stick',!(mb&&pl==='play')&&!(!mb&&pl==='play'&&S.set.f));
 let t='';const n=S.seen;if(mb&&pl==='ready')t=(n.b|0)<4?`${Lv()<2?'きいろい わが しろい わに かさなったら':'ホームに きたら'}「うつ」！`:'';else if(mb&&pl==='play'&&!S.set.r)t=(n.r|0)<4?'「すすめ」で つぎの るいへ！':'';else if(!mb&&pl==='ready')t=(n.p|0)<4?'スティックで ねらい、ボタンで なげる。なげたあとも まげられる！':'';else if(!mb&&pl==='play'&&!S.set.f)t=(n.f|0)<5?'スティックで ボールを おいかけて、なげる るいを おす':'';$('tip').textContent=t;$('tip').className=pl==='play'?'up':'';
 const k=pl==='ready'?(mb?'b':'p'):pl==='play'?(mb?'r':'f'):0;if(k&&M.lk!==k)n[k]=(n[k]|0)+1;if(k)M.lk=k;
 document.querySelectorAll('#pThr button').forEach(e=>e.classList.toggle('q',+e.dataset.b===M.thq))}

const SEAT=[];for(let i=0;i<1100;i++){const t=(R()*2-1)*1.25,d=4+R()*42;SEAT.push([t,d,['#fff','#ffd23f','#e5402b','#2567b8','#f5b58a','#8fd06f'][i%6],R()*9])}
const sy0=()=>Hh-SAB-(Hh<720?232:262);let A0=580;
const X=x=>W/2+(x-cam.x)*cam.k,Y=(y,z=0)=>A0-(y-cam.y)*cam.k*.8-z*cam.k*.8;
const poly=(c,p,f)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1],q[2]||0)):c.moveTo(X(q[0]),Y(q[1],q[2]||0)));c.closePath();if(f){c.fillStyle=f;c.fill()}};
const circ=(c,x,y,r,f)=>{c.beginPath();c.ellipse(X(x),Y(y),r*cam.k,r*cam.k*.8,0,0,7);c.fillStyle=f;c.fill()};
const ARC=[];for(let i=-20;i<=20;i++){const t=i/20*PI/4,f=fence(t);ARC.push([Math.sin(t)*f,Math.cos(t)*f])}
const WALL=[[-14,-16],[-24,-6],[-60,38],...ARC,[60,38],[24,-6],[14,-16]];
function draw(){const c=cx,k=cam.k;c.setTransform(D,0,0,D,0,0);c.fillStyle='#2d5f86';c.fillRect(0,0,W,Hh);
 if(k<16){for(let i=1;i<5;i++){c.strokeStyle='#ffffff14';c.lineWidth=2;c.beginPath();ARC.forEach((q,j)=>{const s=1+i*.1;j?c.lineTo(X(q[0]*s),Y(q[1]*s,i*2)):c.moveTo(X(q[0]*s),Y(q[1]*s,i*2))});c.stroke()}
  const ex=M&&(M.bl?.over||0),q=Math.max(2,k*.5);for(const s of SEAT){const f=fence(s[0]*.63)+s[1]*.9,t=s[0]*.72,x=X(Math.sin(t)*f),y=Y(Math.cos(t)*f,2+s[1]*.1)-(ex?Math.abs(Math.sin(TM*9+s[3]))*5:0);if(x<-5||x>W+5||y<-5||y>Hh)continue;c.fillStyle=s[2];c.fillRect(x,y,q,q)}}
 poly(c,WALL,'#58b04a');c.save();c.clip();
 for(let y=-16;y<96;y+=12){c.fillStyle='#64bd54';c.fillRect(0,Y(y+6),W,6*k*.8+1)}
 c.save();poly(c,[[0,-3],[70,67],[0,120],[-70,67]]);c.clip();circ(c,0,17,31,'#c8784a');c.restore();
 poly(c,[[0,3.4],[17,20],[0,36.2],[-17,20]],'#64bd54');circ(c,0,0,5.4,'#c8784a');circ(c,0,17.6,3.2,'#c8784a');BP.slice(1,4).forEach(b=>circ(c,b[0]*.97,b[1],3.4,'#c8784a'));
 c.strokeStyle='#fffdf2';c.lineWidth=Math.max(1.6,k*.14);c.beginPath();c.moveTo(X(-55),Y(55));c.lineTo(X(-1.6),Y(1.6));c.moveTo(X(1.6),Y(1.6));c.lineTo(X(55),Y(55));c.stroke();
 if(k>14){[-1,1].forEach(s=>{c.strokeRect(X(s*2.3)-1.05*k,Y(1.9),2.1*k,3.7*k*.8)})}
 c.restore();
 for(const[a,b]of[[ARC,1]]){c.beginPath();a.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1])):c.moveTo(X(q[0]),Y(q[1])));[...a].reverse().forEach(q=>c.lineTo(X(q[0]),Y(q[1],2.8)));c.closePath();c.fillStyle='#0f4a35';c.fill();c.beginPath();a.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1],2.8)):c.moveTo(X(q[0]),Y(q[1],2.8)));c.strokeStyle='#ffd23f';c.lineWidth=3;c.stroke()}
 const bs=Math.max(1,k*.075);BP.slice(1,4).forEach(b=>{c.beginPath();c.moveTo(X(b[0]),Y(b[1])-7*bs);c.lineTo(X(b[0])+9*bs,Y(b[1]));c.lineTo(X(b[0]),Y(b[1])+7*bs);c.lineTo(X(b[0])-9*bs,Y(b[1]));c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=1.5;c.strokeStyle=OL;c.stroke()});
 poly(c,[[-.85,.6],[.85,.6],[.85,-.3],[0,-1],[-.85,-.3]],'#fff');c.lineWidth=1.5;c.strokeStyle=OL;c.stroke();c.fillStyle='#fff';c.fillRect(X(-.7),Y(17.7),1.4*k,Math.max(2,.22*k));
 if(!M)return;
 const mb=meBat(),L=[],hh=Math.max(k*3.5,40),b=M.bl,u=fldT().c;
 const sh=(x,y,s)=>{c.fillStyle='#14401d55';c.beginPath();c.ellipse(X(x),Y(y),s,s*.42,0,0,7);c.fill()};
 M.F.forEach(f=>{let ps='ready',a=TM+f.a;if(f.p==='C'&&M.ph!=='play')ps='squat';if(f.p==='P'&&(M.ph==='pitch')){ps='pitch';a=cl(M.t/(M.p.W*1.12),0,1)}else if(f.p==='P'&&M.ph==='ready'){ps='pitch';a=0}else if(f.m){ps='run';a=f.a}else if(f.thr>0){ps='throw';a=.3-f.thr}else if(f.pt>0||f===M.hold)ps='catch';else if(M.ph==='dead'&&M.pout&&f.p!=='C'){ps='cheer'}
  L.push([f.y,()=>{sh(f.x,f.y,hh*.24);if(f===M.ch&&M.ph==='play'&&!b.over&&!mb){c.strokeStyle='#ffd23f';c.lineWidth=4;c.beginPath();c.ellipse(X(f.x),Y(f.y),hh*.36,hh*.17,0,0,7);c.stroke();c.fillStyle='#ffd23f';const ay=Y(f.y)-hh*1.2+Math.sin(TM*8)*3;c.beginPath();c.moveTo(X(f.x)-9,ay-11);c.lineTo(X(f.x)+9,ay-11);c.lineTo(X(f.x),ay);c.fill()}
   man(c,X(f.x),Y(f.y),hh,{k:f.pl.k,uni:u,pose:ps,a,fx:f.m?cl(f.dx||0,-1,1):0,back:f.p==='C'&&M.ph!=='play',glove:1,s:f.a})}])});
 const Bc=batT().c;
 if(M.ph!=='play'||M.t<.3){if(!(M.ph==='dead'&&M.nb&&!M.sw&&M.R.length)&&!(M.ph==='dead'&&M.R.length)){const bt=batter(),s=bt.l?1:-1;const bx=s*2.35+M.bx*.75;L.push([.3,()=>{sh(bx,0,hh*.26);man(c,X(bx),Y(-.2),hh,{k:bt.k,uni:Bc,pose:'bat',a:M.sw?cl((M.sw.t+(mine()?.05:0))/.2,0,1):0,t:TM,fx:.7,fl:bt.l,mood:M.ph==='dead'&&M.s>=3?3:0})}])}}
 if(M.ph==='play'||M.ph==='dead'&&M.R.length)M.R.forEach(r=>{if(r.sc||(r.st===0&&M.t<.3&&M.ph==='play')||(b?.over&&r.p>=4))return;if(r.o&&M.ph==='play'&&M.t-r.ot>1)return;const p=rpos(r.p),dx=p[0]&&Math.cos((Math.floor(Math.min(r.p,3.9))*.5+.25)*PI);L.push([p[1]-.2,()=>{sh(p[0],p[1],hh*.24);man(c,X(p[0]),Y(p[1]),hh,{k:r.pl.k,uni:Bc,pose:(r.m||b?.over)&&!r.o?'run':'stand',a:TM,fx:(dx>0?.8:-.8)*(r.bk?-1:1),mood:r.o?3:b?.over?2:0})}])});
 else M.on.forEach((i,j)=>{if(i==null)return;const q=BP[j+1],pl=batT().o[i];L.push([q[1]-.2,()=>{sh(q[0],q[1],hh*.24);man(c,X(q[0]),Y(q[1]),hh,{k:pl.k,uni:Bc,a:TM,s:j})}])});
 if(M.ph==='play'&&b.m==='live'&&!b.bn&&!b.over&&M.path.bt<90&&M.path.bt>.9&&!M.path.hr){const s=10+Math.sin(TM*10)*3;c.strokeStyle='#e5402b';c.lineWidth=3.5;c.beginPath();c.ellipse(X(M.path.bx),Y(M.path.by),s*1.5,s,0,0,7);c.stroke()}
 if(!mb&&!AUTO&&(M.ph==='ready'||M.ph==='pitch')){const x=X(M.ph==='ready'?M.aim:M.p.aim+M.p.off),y=Y(.1);c.strokeStyle=Math.abs(M.ph==='ready'?M.aim:M.p.aim+M.p.off)<=.95?'#e5402b':'#2567b8';c.lineWidth=4;c.beginPath();c.arc(x,y,13,0,7);c.moveTo(x-19,y);c.lineTo(x+19,y);c.moveTo(x,y-19);c.lineTo(x,y+19);c.stroke()}
 if(mine()&&Lv()<2&&M.ph==='pitch'&&M.t>=M.p.W&&!M.sw){const q=(M.t-M.p.W)/M.p.T,x=X(0),y=Y(0),ok=Math.abs(M.t-M.p.W-M.p.T)<.09;c.lineWidth=5;c.strokeStyle='#fffdf2';c.beginPath();c.arc(x,y,24,0,7);c.stroke();if(q<1.12){c.strokeStyle=ok?'#e5402b':'#ffd23f';c.lineWidth=ok?9:5;c.beginPath();c.arc(x,y,24+Math.max(0,1-q)*95,0,7);c.stroke()}}
 let bd=null;if(M.ph==='pitch'&&M.t>=M.p.W){const s=(M.t-M.p.W)/M.p.T;let z=1.7-s*.9+(M.p.ty===1?Math.sin(s*PI)*1.5:0);if(M.p.ty===2&&s>.7)z-=(s-.7)*2.6;bd=[pbx(),17.2*(1-s),Math.max(0,z)]}else if(M.ph==='play'||(M.ph==='dead'&&b&&M.R.length))bd=b.m==='held'?null:[b.x,b.y,b.z];
 if(bd){const r=Math.max(k*.33,5);L.push([bd[1]-.3,()=>{sh(bd[0],bd[1],r);if(b?.over&&b.z<-6)return;c.beginPath();c.arc(X(bd[0]),Y(bd[1],bd[2]),r*(1+Math.min(1,bd[2]/30)),0,7);c.fillStyle='#fff';c.fill();c.lineWidth=2;c.strokeStyle=OL;c.stroke();if(r>7){c.strokeStyle='#e5402b';c.lineWidth=1.6;c.beginPath();c.arc(X(bd[0])-r,Y(bd[1],bd[2]),r*.8,-.7+TM*0,.7);c.stroke()}}])}
 L.sort((a,b)=>b[0]-a[0]).forEach(l=>l[1]())}
function camera(dt){A0=sy0();const near=cl((A0-SAT-215)/(17.6*.8),13,34),pl=M&&(M.ph==='play'||(M.ph==='dead'&&M.R.length));let k=near,x=0,y=0;if(pl){k=cl(W/50,7,15);const b=M.bl;x=cl(b.x*.8,-46,46);y=Math.max(SAB/(k*.8),b.y-(A0-SAT-190)/(k*.8));if(b.over)y=Math.min(y,34)}const e=1-Math.exp(-dt*(pl?6:4));cam.k=lp(cam.k,k,e);cam.x=lp(cam.x,x,e);cam.y=lp(cam.y,y,e)}

/* ───── そうさ ───── */
let sid=null,s0=[0,0];const nb2=$('stick').firstElementChild;
const sset=(x,y)=>{const d=hy(x,y),m=36,q=d>m?m/d:1;stick.x=x*q/m;stick.y=y*q/m;nb2.style.transform=`translate(${x*q}px,${y*q}px)`};
const spos=(x,y)=>{const s=$('stick').style;if(x==null){s.left='';s.top='';s.bottom=''}else{s.left=x-58+'px';s.top=y-58+'px';s.bottom='auto'}};
cv.addEventListener('pointerdown',e=>{if(!M)return;e.preventDefault();snd();if(e.clientX>W*.55&&meBat()&&M.ph==='pitch'){swing();return}/* isPrimary = ほかに指が無い。離した合図が届かずに残っていても、次にふれたとき直る */if((sid==null||e.isPrimary)&&e.clientY>140){sid=e.pointerId;s0=[e.clientX,e.clientY];spos(e.clientX,e.clientY);stick.on=true;sset(0,0);try{cv.setPointerCapture(sid)}catch(_){}}});
cv.addEventListener('pointermove',e=>{if(e.pointerId===sid)sset(e.clientX-s0[0],e.clientY-s0[1])});
const sup=e=>{if(!e||e.pointerId===sid){sid=null;stick.on=false;sset(0,0);spos()}};['pointerup','pointercancel','lostpointercapture'].forEach(n=>cv.addEventListener(n,sup));
const dn=(e,f)=>e.addEventListener('pointerdown',v=>{v.preventDefault();snd();f()});
dn($('bSw'),swing);dn($('bGo'),goRun);dn($('bBk'),backRun);
document.querySelectorAll('#pPit button').forEach(b=>dn(b,()=>{if(M&&!meBat()&&M.t>.15)pitch(+b.dataset.p,M.aim)}));
document.querySelectorAll('#pThr button').forEach(b=>dn(b,()=>{if(!M||M.ph!=='play'||!meFld())return;const q=+b.dataset.b;if(M.bl.m==='held')throwTo(q);else{M.thq=q;ui()}SF.tap()}));
const kd={};const ks=()=>{const x=(kd.ArrowRight|0)-(kd.ArrowLeft|0),y=(kd.ArrowDown|0)-(kd.ArrowUp|0);stick.on=!!(x||y);sset(x*36,y*36)};
addEventListener('keydown',e=>{if(!M||e.repeat)return;if(/^Arrow/.test(e.key)){kd[e.key]=1;ks();e.preventDefault()}else if(e.key===' '){e.preventDefault();if(meBat())M.ph==='play'?goRun():swing()}else if('1234'.includes(e.key)&&!meBat()){if(M.ph==='play'){M.bl.m==='held'?throwTo(+e.key):(M.thq=+e.key,ui())}else if(e.key<4)pitch(e.key-1,M.aim)}});
addEventListener('keyup',e=>{if(/^Arrow/.test(e.key)){kd[e.key]=0;ks()}});
let qt=0;$('quit').onclick=()=>{if(!qt){qt=1;$('quit').textContent='ほんとうに？';setTimeout(()=>{qt=0;$('quit').textContent='やめる'},2200);return}qt=0;$('quit').textContent='やめる';M=null;running=false;sup();$('hud').hidden=true;show('home')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){sup();AC&&AC.suspend()}});
addEventListener('blur',()=>sup());
document.addEventListener('gesturestart',e=>e.preventDefault());

/* ───── メニュー ───── */
const fit=(e,w,h)=>{const d=Math.min(2,devicePixelRatio||1);if(e.width!==w*d){e.width=w*d;e.height=h*d;e.style.width=w+'px';e.style.height=h+'px'}const q=e.getContext('2d');q.setTransform(d,0,0,d,0,0);return q};
const ov=h=>{$('ov').hidden=false;$('ov').firstElementChild.innerHTML=h;$('ov').scrollTop=0};
const RK=v=>v>=9?'S':v>=7?'A':v>=5?'B':v>=3?'C':'D',RC={S:'#ffd23f',A:'#ff8f7d',B:'#8fe07c',C:'#a9d4ff',D:'#a9beb1'},SN=['ミ','パ','あ','し','と'];
const stt=k=>`<div class="stt">${eff(k).map((v,i)=>`<span>${SN[i]}<b style="color:${RC[RK(v)]}">${RK(v)}</b></span>`).join('')}</div>`;
const stars=n=>`<span class="star">${'★'.repeat(n)}</span>`,lvl=k=>S.own[k]>1?` レベル${S.own[k]}`:'';
const pics=()=>document.querySelectorAll('canvas[data-k]').forEach(e=>{const w=+e.dataset.w||48,q=fit(e,w,w*1.08),k=e.dataset.k;q.clearRect(0,0,w,w*1.2);man(q,w/2,w*1.04,w*.98,{k,uni:e.dataset.u||UNI,a:0});if(e.dataset.x){q.globalCompositeOperation='source-in';q.fillStyle='#2c6f28';q.fillRect(0,0,w,w*1.2);q.globalCompositeOperation='source-over'}});
let tab='home',sel=null,ch=null;
function show(t){tab=t;const p=$('page');$('menu').hidden=false;$('coin').textContent=S.coin;document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));const st=p.scrollTop;
 if(t==='home'){if(ch==null||ch>S.win)ch=S.win;const T=team(ch),n=ch>7?T.n+' '+(ch-6)+'ごう':T.n;
  p.innerHTML=`<canvas id="hero"></canvas><div class="in" style="padding-top:0"><div class="pn"><div class="vs"><canvas data-k="${T.o[0].k}" data-u="${T.c}" data-w="88"></canvas><div><p>${ch===S.win?'つぎの あいて':'もういちど たたかう'}</p><h2>${esc(n)}</h2><p>${TEAMS[Math.min(ch,7)][4]}</p><p>つよさ ${Math.round(T.lv*10)}</p></div></div><div class="lad">${TEAMS.map((_,i)=>`<button data-o="${i}" aria-label="${TEAMS[i][0]}" class="${i<S.win?'w':''} ${i===Math.min(ch,7)?'on':''}" ${i>S.win?'disabled':''}>${i+1}</button>`).join('')}</div></div><div class="seg" style="margin-top:14px">${['やさしい','ふつう','むずかしい'].map((n,i)=>`<button data-lv="${i}" style="flex:1" class="${S.set.lv===i?'on':''}">${n}</button>`).join('')}</div><div style="margin-top:12px">${S.m?`<button class="cta" id="res">つづきから（${S.m.inn}かい ${S.m.sc[0]}−${S.m.sc[1]}）</button><button class="cta b" id="play" style="margin-top:14px">あたらしい しあい</button>`:`<button class="cta" id="play">しあい かいし</button>`}</div><p style="text-align:center;margin:16px 0 0;color:var(--ink)">せいせき ${S.w}しょう ${S.l}はい ${S.d}わけ</p></div>`;
  p.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{S.set.lv=+b.dataset.lv;save();SF.tap();show('home')});$('play').onclick=()=>startMatch(ch);if(S.m)$('res').onclick=()=>{const m=S.m;startMatch(m.op,JSON.parse(JSON.stringify(m)))};p.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{SF.tap();ch=+b.dataset.o===7&&S.win>7?S.win:+b.dataset.o;show('home')})}
 if(t==='team'){const T=team(-1),q=posOf(T),ps={};PS.forEach(x=>ps[q[x]]=PJ[x]);const be=Object.keys(S.own).filter(k=>PM[k]&&!S.order.includes(k)).sort((a,b)=>PM[b].r-PM[a].r);
  p.innerHTML=`<div class="in" style="padding-top:calc(var(--st) + 14px)"><h2 style="color:var(--ink);font-size:30px">チーム</h2><p style="margin:0;color:var(--ink);font-size:15px">ふたり つづけて タップすると いれかわる。<br>ミート・パワー・あし・しゅび・とうきゅう</p>${S.order.map((k,i)=>`<button class="row ${sel===k?'sel':''}" data-k2="${k}"><span class="n">${i+1}</span><canvas data-k="${k}"></canvas><span><strong>${PM[k].n}</strong><em>${ps[i]}${lvl(k)}</em></span>${stt(k)}</button>`).join('')}<div class="two"><button class="cta b" id="auto">おまかせで くむ</button><button class="cta b" id="mkp" ${sel&&S.order.includes(sel)&&sel!==S.pit?'':'disabled'}>ピッチャーに する</button></div>
  <h2 style="color:var(--ink);margin-top:22px">ひかえ</h2>${be.length?be.map(k=>`<button class="row ${sel===k?'sel':''}" data-k2="${k}"><span class="star">★${PM[k].r}</span><canvas data-k="${k}"></canvas><span><strong>${PM[k].n}</strong><em>ひかえ${lvl(k)}</em></span>${stt(k)}</button>`).join(''):'<p style="color:var(--ink)">ガチャで なかまを ふやそう。</p>'}
  <h2 style="color:var(--ink);margin-top:22px">ずかん ${Object.keys(S.own).length} / ${PL.length}</h2><div class="grid">${PL.map(a=>S.own[a[0]]?`<div class="cd"><canvas data-k="${a[0]}" data-w="70"></canvas>${stars(a[2])}<br>${PM[a[0]].n.split(' ')[1]}</div>`:`<div class="cd un"><canvas data-k="${a[0]}" data-w="70" data-x="1"></canvas>${stars(a[2])}<br>？？？</div>`).join('')}</div></div>`;
  p.querySelectorAll('[data-k2]').forEach(b=>b.onclick=()=>{const k=b.dataset.k2;SF.tap();if(sel&&sel!==k){const i=S.order.indexOf(sel),j=S.order.indexOf(k);if(i>=0||j>=0){if(i>=0&&j>=0)[S.order[i],S.order[j]]=[S.order[j],S.order[i]];else if(i>=0){S.order[i]=k;if(S.pit===sel)S.pit=k}else{S.order[j]=sel;if(S.pit===k)S.pit=sel}save();sel=null}else sel=k}else sel=sel===k?null:k;show('team')});
  $('auto').onclick=()=>{SF.safe();const a=Object.keys(S.own).filter(k=>PM[k]),pit=[...a].sort((x,y)=>eff(y)[4]*2+eff(y)[0]-eff(x)[4]*2-eff(x)[0])[0],v=k=>{const e=eff(k);return e[0]*1.3+e[1]*1.2+e[2]*.6+e[3]*.7};const r=a.filter(k=>k!==pit).sort((x,y)=>v(y)-v(x)).slice(0,8),o=[];const tk=f=>{r.sort((x,y)=>f(eff(y))-f(eff(x)));o.push(r.shift())};tk(e=>e[2]*1.2+e[0]);tk(e=>e[0]+e[2]*.5);tk(e=>e[0]+e[1]);tk(e=>e[1]*1.3+e[0]*.5);while(r.length)tk(e=>e[1]+e[0]);o.push(pit);S.order=o;S.pit=pit;sel=null;save();show('team')};
  $('mkp').onclick=()=>{S.pit=sel;sel=null;SF.safe();save();show('team')}}
 if(t==='gacha'){p.innerHTML=`<canvas id="farm"></canvas><div class="in"><h2 style="color:var(--ink);font-size:30px">しゅうかくガチャ</h2><p style="margin:0;color:var(--ink);font-size:15px">はたけから せんしゅを ひっこぬく！ おなじ せんしゅが でたら レベルアップ（さいだい 6）。</p><div class="two"><button class="cta" id="g1" ${S.coin<cost.one?'disabled':''}>1かい<br><span style="font-size:16px">${cost.one}コイン</span></button><button class="cta" id="g10" ${S.coin<cost.ten?'disabled':''}>10かい<br><span style="font-size:16px">${cost.ten}コイン</span></button></div><div class="pn" style="font-size:15px">でやすさ：★ 50%　★★ 33%　★★★ 14%　★★★★ 3%<br>10かいなら ★★★いじょうが かならず 1にん。</div></div>`;$('g1').onclick=()=>pull(1);$('g10').onclick=()=>pull(10)}
 if(t==='set'){const o=(k,l,a)=>`<div class="opt"><span>${l}</span><div class="seg">${a.map(([v,n])=>`<button data-s="${k}" data-v="${v}" class="${S.set[k]===v?'on':''}">${n}</button>`).join('')}</div></div>`;
  p.innerHTML=`<div class="in" style="padding-top:calc(var(--st) + 14px)"><h2 style="color:var(--ink);font-size:30px">せってい</h2><div class="pn">${o('lv','むずかしさ',[[0,'やさしい'],[1,'ふつう'],[2,'むずい']])}${o('f','まもり',[[0,'じぶん'],[1,'おまかせ']])}${o('r','はしる',[[0,'じぶん'],[1,'おまかせ']])}${o('inn','イニング',[[3,'3かい'],[5,'5かい']])}${o('snd','おと',[[1,'オン'],[0,'オフ']])}</div><div class="pn"><h2>あそびかた</h2><ul class="how"><li><b>やさしい</b>　たまが おそく、バッターも そうるいも しゅびも じどうで てつだう。じぶんで うごかしても いい。</li><li><b>うつ</b>　ボールが ホームベースに きたら「うつ」。はやいと ひっぱり、おそいと ながしに なる。スティックで バッターを よこに うごかす。</li><li><b>はしる</b>　1るいへは かってに はしる。もっと いけそうなら「すすめ」、あぶなければ「もどれ」。フライの ときは とびだすと アウト。</li><li><b>なげる</b>　スティックで ねらって、3つの ボタンで なげる。なげたあとに スティックを よこに たおすと まがる。フォークは おちるので、みのがされると ボール。</li><li><b>こうたい</b>　3アウトか、1かいに 7てん はいったら こうたい。</li><li><b>まもる</b>　きいろい やじるしの せんしゅを うごかす。とるまえに るいの ボタンを おしておくと、とった しゅんかんに なげる。</li></ul></div><p class="ver">版 ${esc(PWA.build)}</p></div>`;
  p.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.set[b.dataset.s]=+b.dataset.v;save();SF.tap();show('set')})}
 p.scrollTop=t==='team'?st:0;pics()}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{SF.tap();sel=null;$('page').scrollTop=0;show(b.dataset.t)});
const roll=mn=>{const r=R(),q=Math.max(mn,r<.03?4:r<.17?3:r<.5?2:1),a=PL.filter(p=>p[2]===q);return a[R()*a.length|0][0]};
let gz=null;
function pull(n){const c=n>1?cost.ten:cost.one;if(gz||S.coin<c)return;S.coin-=c;const a=Array.from({length:n},()=>roll(1));if(n>1&&!a.some(k=>PM[k].r>2))a[n-1]=roll(3);const res=a.map(k=>{const nw=!S.own[k],mx=S.own[k]>=6;if(nw)S.own[k]=1;else if(!mx)S.own[k]++;else S.coin+=50;return{k,nw,mx}});save();
 const top=[...res].sort((x,y)=>PM[y.k].r-PM[x.k].r)[0];ov('<canvas id="gc" style="margin:auto;border-radius:20px"></canvas><p id="gt" style="min-height:3.2em;font-size:20px">タップして ひっこぬけ！</p>');gz={top,res,n:0,t:0,st:0,pop:0};const w=Math.min(420,innerWidth-40),e=$('gc');let l=performance.now();
 e.onpointerdown=()=>{if(gz&&!gz.pop){gz.n++;gz.st=.25;SF.dig();if(gz.n>=3){gz.pop=.001;SF.pop(PM[top.k].r)}}};
 const f=z=>{if(!gz||!$('gc'))return;const dt=cl((z-l)/1000,0,.05);l=z;gz.t+=dt;gz.st=Math.max(0,gz.st-dt);if(gz.pop)gz.pop+=dt;const q=fit(e,w,w),r=PM[top.k].r;soil(q,w,w,gz.t,gz);
  if(gz.pop>1.5&&!gz.fin){gz.fin=1;$('gt').innerHTML=`<span class="star" style="font-size:24px">${'★'.repeat(r)}</span><br>${PM[top.k].n}${top.nw?'　はじめまして！':top.mx?'　+50コイン':'　レベル'+S.own[top.k]+'！'}`;const b=document.createElement('button');b.className='cta';b.textContent=res.length>1?'ぜんいん みる':'よし！';b.onclick=()=>{SF.tap();gz=null;if(res.length>1){ov(`<h2 style="font-size:30px">しゅうかく！</h2><div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">${res.map(x=>`<div class="cd"><canvas data-k="${x.k}" data-w="70"></canvas>${stars(PM[x.k].r)}<br>${PM[x.k].n.split(' ')[1]}<br><span style="color:var(--sun)">${x.nw?'NEW':x.mx?'+50コイン':'レベルアップ'}</span></div>`).join('')}</div><button class="cta" style="margin-top:16px" id="gk">よし！</button>`);pics();$('gk').onclick=()=>{$('ov').hidden=true;show('gacha')}}else{$('ov').hidden=true;show('gacha')}};$('gt').after(b)}
  requestAnimationFrame(f)};requestAnimationFrame(f)}
function soil(q,w,h,t,G){const gr=h*.66;q.fillStyle='#8fd0f2';q.fillRect(0,0,w,h);q.fillStyle='#fff';[[.16,.2,1],[.76,.13,.8]].forEach(([x,y,s])=>{const X0=((x*w+t*6)%(w+90))-20;q.beginPath();q.arc(X0,y*h,16*s,0,7);q.arc(X0+20*s,y*h-7*s,20*s,0,7);q.arc(X0+42*s,y*h,15*s,0,7);q.fill()});q.fillStyle='#64bd54';q.fillRect(0,gr-26,w,40);
 if(G){const r=PM[G.top.k].r,p=G.pop,u=cl(p/.5,0,1),y=gr+58-(1-(1-u)**3)*h*.3,hh=h*.52;if(p){q.save();q.translate(w/2,gr-h*.12);q.rotate(t*.5);q.globalAlpha=u*.75;for(let i=0;i<12;i++){q.rotate(PI/6);q.fillStyle=['#fff','#fff','#ffd23f','#ff8f7d'][r-1];q.beginPath();q.moveTo(0,0);q.lineTo(-w*.07,-w);q.lineTo(w*.07,-w);q.fill()}q.restore()}
  man(q,w/2+(G.st?Math.sin(t*60)*5:0),p?y:gr+hh*.76-G.n*9,hh,{k:G.top.k,uni:UNI,pose:p>.2?'cheer':'stand',a:t,mood:p?2:0})}
 for(let i=0;i<3;i++){q.fillStyle=['#a45f36','#93532d','#80461f'][i];q.beginPath();q.moveTo(0,h);q.lineTo(0,gr+i*h*.11);for(let x=0;x<=w;x+=w/10)q.quadraticCurveTo(x+w/20,gr+i*h*.11-12,x+w/10,gr+i*h*.11);q.lineTo(w,h);q.fill()}
 if(!G){g=q;q.lineCap=q.lineJoin='round';for(let i=0;i<5;i++){const x=w*(.12+i*.19),s=Math.sin(t*2+i)*.08;q.save();q.translate(x,gr+4);q.scale(1.5,1.5);[-.5,.5,0].forEach(a=>leaf(0,0,a+s,26,9,i%2?G1:G2));q.restore()}}}
function hero(t){const e=$('hero');if(!e)return;const w=$('page').clientWidth,h=cl(innerHeight*.4,250,380)+SAT/2,q=fit(e,w,h),gy=h*.63;q.fillStyle='#8fd0f2';q.fillRect(0,0,w,h);
 q.fillStyle='#fff';for(let i=0;i<3;i++){const x=((i*170+t*5)%(w+120))-60,y=h*.4-i*14;q.beginPath();q.arc(x,y,16,0,7);q.arc(x+22,y-8,22,0,7);q.arc(x+46,y,15,0,7);q.fill()}
 q.fillStyle='#2d5f86';q.fillRect(0,h*.47,w,h*.2);for(let i=0;i<w/3.4;i++){const s=SEAT[i%1100];q.fillStyle=s[2];q.fillRect((i*37.7)%w,h*.485+(i*13%17)/17*h*.095+Math.abs(Math.sin(t*4+s[3]))*-2,4,4)}
 q.fillStyle='#0f4a35';q.fillRect(0,h*.585,w,h*.06);q.fillStyle='#ffd23f';q.fillRect(0,h*.58,w,3);q.fillStyle='#58b04a';q.fillRect(0,gy,w,h);q.fillStyle='#64bd54';for(let i=0;i<4;i+=2)q.fillRect(0,gy+i*h*.09,w,h*.09);
 const st=S.order,cxs=w/2,sp0=Math.min(w/4.3,130);[[-1.6,.82,3],[1.6,.82,4],[-.82,.95,1],[.82,.95,2]].forEach(([x,y,i])=>man(q,cxs+x*sp0,h*y,h*.36,{k:st[i],uni:UNI,a:t,s:i,glove:1,fx:-x*.35}));const u=(t%3.4);man(q,cxs,h*.98,h*.42,{k:st[0],uni:UNI,pose:'bat',a:u>2.6?cl((u-2.6)/.3,0,1):0,t,fx:.5});
 q.font='900 '+Math.min(w*.108,56)+'px "Hiragino Maru Gothic ProN","M PLUS Rounded 1c","Noto Sans CJK JP",sans-serif';q.textAlign='center';q.lineJoin='round';q.lineWidth=11;q.strokeStyle='#0f4a35';const ty=TY=Math.max(h*.33,82,SAT&&SAT+96);/* コインの札にかからない高さ */q.strokeText('やさいスタジアム',w/2,ty);q.fillStyle='#fffdf2';q.fillText('やさいスタジアム',w/2,ty)}

let lt=0;function loop(z){const dt=cl((z-lt)/1000||0,0,.05);lt=z;if(running&&M){let r=dt;while(r>0&&M){const s=Math.min(r,1/60);step(s);r-=s}if(M){camera(dt);draw()}}else if(!$('menu').hidden){hero(z/1000);const f=$('farm');if(f&&!gz){const w=$('page').clientWidth;soil(fit(f,w,230),w,230,z/1000)}}requestAnimationFrame(loop)}
addEventListener('resize',fitc);addEventListener('load',fitc);fitc();show('home');requestAnimationFrame(loop);
// ui-check.js が中身をのぞく入口
window.__app={get M(){return M},get S(){return S},get AC(){return AC},get gz(){return gz},get size(){return[W,Hh]},get safe(){return[SAT,SAB,TY]},Y,fitc,set AUTO(v){AUTO=v},set frozen(v){running=!v},stick,rec,PL,TEAMS,step,pitch,contact,startMatch,show,draw,camera,man,team,eff};
}
