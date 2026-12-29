// 地図にある飲食店や商店を、種類ごとの店構えにする。一覧は stores.json（tools/stores.mjs で作る）。
// 絵は1枚にまとめ、壁の前に薄い店先・ひさし・店名の板・のれん・ちょうちん・置き看板を足す
import {insideDetail,streetDetail} from './meisho/roji-area.js'
import {mai,mise} from './mai.js';import {yasu} from './iki.js';
import * as T from 'three';import {cv,tex,mobile,akeru} from './tex.js';import {chains,chainWall,which} from './chain.js';import {ADD,LAB} from './shop-data.js';
// 種類ごとの [壁, 腰壁, 枠, 奥の明かり, 窓の形, 戸の形, 店名の板の色と字の色（複数から選ぶ）, ひさし, のれん, ちょうちん, 置き看板]
// 窓 L格子 G大きなガラス S小窓 F品物の棚 Tシャッター　戸 L格子戸 G自動ドア W木の扉　ひさし w木 c布 m板
export const KIND=[
 ['居酒屋','#3a271a','#241811','#1c130d','#f0a850','L','L',[['#2a1a10','#f7ead0'],['#7c1d16','#fff3dc'],['#1d2430','#f5ecd8']],'w',0,2,0],
 ['焼鳥','#4a2c1a','#2b1a10','#1d120b','#f3a042','L','L',[['#8e1f16','#fff2d6'],['#1f1712','#ffd98a']],'w',1,3,1],
 ['スナック・バー','#2a2030','#17121c','#0f0c12','#8a4f8f','S','W',[['#1a1426','#f3c9e8'],['#5b1230','#ffe6ee'],['#12263c','#d8ecff']],'c',-1,0,2],
 ['ラーメン・中華','#a8332a','#5c1712','#2a1512','#ffd58a','G','G',[['#c2221a','#ffe45c'],['#f5c518','#b5170f'],['#1b1b1b','#ffffff']],'m',2,2,3],
 ['和食・そば','#d9cfb8','#4a3524','#3a281a','#f3cf92','L','L',[['#4b3220','#f7efdc'],['#f1e8d2','#33241a'],['#20384a','#f4ecd8']],'w',3,0,4],
 ['寿司','#e4dcc8','#3a2a1e','#2c1e14','#f5d9a2','L','L',[['#f4efe0','#1a1a1a'],['#1b2c4c','#ffffff'],['#2b1d14','#f5e6c6']],'w',4,1,5],
 ['焼肉','#2b2523','#151212','#100e0d','#ff9b4a','G','L',[['#8c1713','#fff0cc'],['#171310','#ff8a3c'],['#e9b51d','#5b0f0c']],'m',5,1,6],
 ['喫茶','#6d4a34','#3c281b','#2b1c12','#ffcf8c','G','W',[['#33241a','#f3e2c2'],['#1f3f35','#f4ead2'],['#efe5d0','#4a2f1d']],'c',-1,0,7],
 ['レストラン','#efe6d6','#8d3b26','#2f2a26','#ffdca6','G','G',[['#b3261c','#ffffff'],['#1f5b3a','#fff7dc'],['#f0b41c','#5a1c10']],'c',-1,0,8],
 ['コンビニ','#f2f4f3','#dfe4e2','#8d969a','#f4fbff','F','G',[['#ffffff','#17589f'],['#ffffff','#1b7d4a'],['#ffffff','#c8321f']],'m',-1,0,-1],
 ['菓子・パン','#f1e7d3','#9a6b45','#5a3b26','#ffe3ac','F','G',[['#f7efe0','#6a3b22'],['#7a2f3c','#fff1ea'],['#24485a','#fdf3dc']],'c',-1,0,9],
 ['服・雑貨','#e6e3dc','#b9b2a6','#3b3f42','#fff0d2','F','G',[['#f4f3ef','#2a2a2c'],['#2a3340','#ffffff'],['#b9447a','#ffffff']],'c',-1,0,-1],
 ['美容室','#eceae6','#cfc8bc','#54585a','#fff4e0','G','G',[['#fbfaf7','#3a3a3c'],['#3f5f66','#ffffff'],['#e9dccb','#6a4636']],'c',-1,0,10],
 ['商店','#dcd8cd','#a9a498','#7d8487','#f8f0d8','F','G',[['#ffffff','#1d3f86'],['#1c5d3b','#ffffff'],['#f3d021','#a8201a'],['#c22a20','#ffffff']],'c',-1,0,-1],
 ['医院・窓口','#f0efea','#d8d6ce','#8b9295','#f7fbff','G','G',[['#ffffff','#1a5fa3'],['#ffffff','#2a7d55'],['#eef4f8','#22394f']],'m',-1,0,-1],
 ['車・タイヤ','#e8eaea','#b8bfc2','#71797d','#eef4f6','T','G',[['#ffffff','#c4231c'],['#16467f','#ffffff'],['#f2c718','#1d1d1d']],'m',-1,0,-1]];
const NW=['酒処','やきとり','らーめん','お食事処','寿　し','焼　肉'],NC=[['#1f2d4d','#fff'],['#a32018','#fff'],['#c4241a','#fff8d8'],['#efe6d0','#2c2018'],['#f5f0e2','#1f2f55'],['#2a1713','#ffb45a']];
const VT=[['#f7ead0','#9c1c14','生ビール','冷えてます'],['#c8241a','#fff','焼鳥','一本から'],['#3b1f4c','#ffd9f2','カラオケ','営業中'],['#f4c81e','#b2170f','餃子','ラーメン'],['#efe6d0','#38261a','日替定食','ランチ'],['#fbf7ea','#1b3566','にぎり','地魚入荷'],['#241815','#ff9240','焼肉','ホルモン'],['#3a281d','#f5dfb6','珈琲','モーニング'],['#fff6df','#a4281c','ランチ','本日の一皿'],['#fdf3e4','#8a4a28','焼きたて','できました']];
export async function stores({S,H,EM,obox,gbf,lin,roadD,inB,wx}){
 const L=mai.home?await fetch('stores.json').then(r=>r.ok?r.json():[]).catch(()=>[]):(mise.d?.st||[]).map(q=>q.slice(0,5)),at=new Map(),by=new Map(),lab=new Map(mai.home?Object.entries(LAB):(mise.d?.st||[]).filter(q=>q[5]).map(q=>[q[0]+','+q[1]+','+q[4],q[5]]));
 // 地図にあるのに店構えが無かった所（shop-data.js）を足す
 if(mai.home)for(const q of ADD){L.push([q[1],q[2],q[7],q[8],q[9]]);lab.set(q[1]+','+q[2]+','+q[9],q[10])}
 // 和風の飲み屋・そば・寿司のほかは、住宅の形ではなく店の建物にする（3）
 for(const q of L)if(q[3]===1&&![0,1,2,4,5].includes(q[2]))q[3]=3;
 for(const[x,z,K,f,u]of L){const k=x+','+z;(by.get(k)||by.set(k,new Map()).get(k)).set(u,[K,f]);const c=Math.floor(x/2)*9999+Math.floor(z/2);(at.get(c)||at.set(c,[]).get(c)).push([x,z,f,K])}
 // 壁の真ん中の点から、そこが店かどうか（1 店舗兼住宅、2 平屋の店、0 ビルの店）
 // 近くの店の音源を探す。店名、座標はゲーム内の地図だけで扱う。
 const sounds=new Map()
 for(const [x,z,k] of L)if(k<=10){
  const key=Math.floor(x/32)*10000+Math.floor(z/32)
  if(!sounds.has(key))sounds.set(key,[])
  sounds.get(key).push({x,z,k})
 }
 S.localDining=(x,z,K)=>{
  const key=x+','+z;if(by.has(key))return
  by.set(key,new Map([[0,[K,0]]]))
  const c=Math.floor(x/2)*9999+Math.floor(z/2)
  if(!at.has(c))at.set(c,[])
  at.get(c).push([x,z,0,K])
  const cell=Math.floor(x/32)*10000+Math.floor(z/32)
  if(!sounds.has(cell))sounds.set(cell,[])
  sounds.get(cell).push({x,z,k:K})
 }
 S.nearDoor=(x,z)=>{
  let best=null,min=23
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
   for(const q of sounds.get((Math.floor(x/32)+i)*10000+Math.floor(z/32)+j)||[]){
    const d=Math.hypot(q.x-x,q.z-z)
    if(d<min){best=q;min=d}
   }
  return best
 }
 S.shopAt=(x,z)=>{const i=Math.floor(x/2),j=Math.floor(z/2);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of at.get((i+a)*9999+j+b)||[])if(Math.abs(q[0]-x)<.3&&Math.abs(q[1]-z)<.3)return q;return null};
 // ---- 絵：1種類 1024×256（左半分が窓、右半分が入口）。幅3m×高さ2.6mとして描く
 const q=mobile?.75:1,c=cv(2048*q,2560*q),g0=c.getContext('2d');let g=g0,s0=11;g.scale(q,q);const r=()=>(s0=s0*16807%2147483647)/2147483647;
 const JF='"Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif',MF='"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
 const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,2.6-y-h,w,h)},C=(x,y,d,k)=>{g.fillStyle=k;g.beginPath();g.arc(x,2.6-y,d,0,7);g.fill()},mixc=(k,f)=>{const n=parseInt(k.slice(1),16);return`rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,v*f))|0)})`};
 const glow=(x,y,w,h,k)=>{const t=g.createLinearGradient(0,2.6-y-h,0,2.6-y);t.addColorStop(0,mixc(k,1.05));t.addColorStop(.45,mixc(k,.82));t.addColorStop(1,mixc(k,.42));g.fillStyle=t;g.fillRect(x,2.6-y-h,w,h)};
 const shine=(x,y,w,h)=>{g.save();g.beginPath();g.rect(x,2.6-y-h,w,h);g.clip();g.fillStyle='rgba(215,235,250,.17)';for(const o of[.1,.62]){g.beginPath();g.moveTo(x+w*o,2.6-y);g.lineTo(x+w*o+.5,2.6-y-h);g.lineTo(x+w*o+.78,2.6-y-h);g.lineTo(x+w*o+.28,2.6-y);g.fill()}g.restore()};
 const goods=(K,x,y,w,h)=>{const pal=K===10?['#c98a48','#e0b070','#a9632f','#f0d9a8','#b8483a']:K===11?['#2f4a6a','#c45a6a','#e8e0d0','#5a7a5a','#8a6a9a','#d8a850']:K===9?['#d8402c','#2a6ab0','#f2c020','#f4f4f0','#3a9a58','#e87820']:['#3a70a8','#d04a34','#e8d8a0','#4a8a5a','#f0f0ec'];
  g.save();g.beginPath();g.rect(x,2.6-y-h*1.3,w,h*1.3);g.clip();
  if(K===15){R(x,y,w,h*1.3,'#4d565b');for(let X=x+.3;X<x+w;X+=.62)for(let k=0;k<3;k++){C(X,y+.28+k*.5,.25,'#17181a');C(X,y+.28+k*.5,.13,'#9aa2a6')}}
  else if(K===11){R(x,y,w,.12,'#8d7a62');for(let X=x+.42;X<x+w-.1;X+=.8){const t=mixc(pal[r()*pal.length|0],.8);C(X,y+1.52,.085,'#d9cbbb');g.fillStyle=t;g.beginPath();g.moveTo(X-.2,2.6-y-1.38);g.lineTo(X+.2,2.6-y-1.38);g.lineTo(X+.13,2.6-y-.95);g.lineTo(X+.26,2.6-y-.45);g.lineTo(X-.26,2.6-y-.45);g.lineTo(X-.13,2.6-y-.95);g.fill();R(X-.015,y+.12,.03,.34,'#555')}}
  else for(let l=0;l<3;l++){const Y=y+l*h*.3,H1=h*.3;R(x,Y,w,.025,'#8b8377');for(let X=x+.02;X<x+w;){const n=2+(r()*4|0),W=.05+r()*.07,T0=H1*(.35+r()*.35),q=pal[r()*pal.length|0],a=r()<.3;for(let i=0;i<n&&X<x+w;i++){const c=mixc(q,.5+r()*.14);if(a){C(X+W/2,Y+.03+W/2,W/2,c)}else{R(X,Y+.025,W,T0,c);R(X,Y+.025+T0*.55,W,T0*.2,'rgba(240,236,224,.42)')}X+=W+.012}X+=.03+r()*.09}R(x,Y+H1*.8,w,.018,'rgba(250,246,232,.35)')}
  const t=g.createLinearGradient(0,2.6-y-h,0,2.6-y);t.addColorStop(0,'rgba(255,246,222,.12)');t.addColorStop(1,'rgba(20,24,28,.42)');g.fillStyle=t;g.fillRect(x,2.6-y-h*1.3,w,h*1.3);g.restore()};
 const inside=(K,x,y,w,h,k)=>{glow(x,y,w,h,k);
  if('FT'.includes(KIND[K][5]))return goods(K,x,y,w,h*.78);
  if(K===12){for(const X of[x+w*.25,x+w*.7]){R(X-.22,y+.75,.44,.85,'#dfe9ec');R(X-.16,y+.05,.32,.5,'#33363a');R(X-.03,y+.1,.06,.2,'#888')}return}
  // 客席：カウンター、椅子、つるし灯、人かげ、棚のびん
  if(K===8||K===3||K===4||K===6){for(let X=x+.3;X<x+w-.2;X+=.8)R(X,y+h*.6,.4,.3,mixc(k,.62))}else{R(x,y+h*.62,w,.025,'#5a3a22')}for(let X=x+.05;K!==8&&K!==3&&K!==4&&K!==6&&X<x+w-.07;X+=.11)R(X,y+h*.62+.02,.06,.17+r()*.07,mixc(['#5a3a1e','#3c5a34','#8a5a28','#d8d0b8'][r()*4|0],.9));
  R(x,y,w,h*.3,mixc(k,.3));R(x,y+h*.3,w,.05,'#8a5c34');for(let X=x+.25;X<x+w-.1;X+=.55){if(r()<.45){g.globalAlpha=.62;const t=mixc(['#4a3a34','#5a4030','#3a3a40'][r()*3|0],.9);C(X,y+h*.3+.36,.075,t);g.beginPath();g.ellipse(X,2.6-y-h*.3-.05,.15,.24,0,Math.PI,0);g.fill();g.globalAlpha=1}C(X+.2,y+h*.93,.075,'#fff2cc')}};
 const pane=(K,x,y,w,h,fr,k,n,lat)=>{R(x-.06,y-.06,w+.12,h+.12,fr);inside(K,x,y,w,h,k);if(!lat)shine(x,y,w,h);for(let i=1;i<n;i++)R(x+w*i/n-.02,y,.04,h,fr);if(lat){for(let X=x+.05;X<x+w;X+=.095)R(X,y,.032,h,fr);for(const f of[.33,.68])R(x,y+h*f,w,.03,fr)}};
 for(let K=0;K<KIND.length;K++){await yasu();const[,wl,ws,fr,k,W,E]=KIND[K];g.save();g.translate(K%2*1024,(K>>1)*256);g.beginPath();g.rect(0,0,1024,256);g.clip();g.scale(512/3,256/2.6);
  for(const o of[0,3]){R(o,0,3,2.6,wl);const jp=K<2||K===4||K===5;if(jp&&K<2)for(let x=o;x<o+3;x+=.15)R(x,0,.012,2.6,mixc(wl,.6));else for(let i=0;i<26;i++)R(o+r()*3,r()*2.6,.3+r()*.5,.02,mixc(wl,.96));R(o,0,3,W==='G'||W==='F'?.34:.72,ws);if(!jp&&K!==2)for(let x=o;x<o+3;x+=.3)R(x,0,.008,.34,mixc(ws,.75));
   if(K===4||K===5)for(const x of[o,o+2.88])R(x,0,.12,2.6,fr);R(o,2.44,3,.16,fr);R(o,0,3,.1,'#5e5b56')}
  if(W==='L')pane(K,.32,.78,2.36,1.4,fr,k,2,true);else if(W==='S'){pane(K,.55,1.25,.5,.75,fr,k,1);R(1.45,.75,1.1,1.35,mixc(wl,1.7));for(let y=0;y<9;y++)R(1.45,.78+y*.15,1.1,.02,mixc(wl,.7))}
  else if(W==='T'){R(.12,.05,2.76,2.35,'#c3cacc');for(let y=.08;y<2.36;y+=.1)R(.12,y,2.76,.028,'#929b9f');R(1.2,.35,.6,.06,'#5a6366')}
  else pane(K,.12,.38,2.76,1.98,fr,k,W==='F'?3:2);
  if(E==='L'){pane(K,3.75,.12,1.5,2.05,fr,k,2,true);R(3.75,.12,1.5,.5,mixc(ws,1.5));R(4.42,1,.04,.24,'#c8a868');R(4.56,1,.04,.24,'#c8a868');R(5.48,1.15,.3,.62,'#f1ead6');for(let y=0;y<6;y++)R(5.52,1.22+y*.085,.22,.022,'#54402e')}
  else if(E==='W'){R(4,.05,1.02,2.2,fr);R(4.07,.1,.88,2.08,K===2?'#5a2436':'#7a4c2c');for(const y of[.25,1.2])R(4.17,y,.68,.75,K===2?'#48192a':'#8d5c37');glow(4.3,1.35,.42,.5,k);R(4.84,1,.05,.3,'#d8b45c');if(K===7){pane(K,5.2,.7,.62,1.4,fr,k,1);pane(K,3.2,.7,.62,1.4,fr,k,1)}else{C(3.6,1.7,.09,'#ffd0ea');R(5.3,1.2,.42,.55,'#ffd8ef');for(let y=0;y<4;y++)R(5.35,1.27+y*.11,.32,.03,'#7a3060')}}
  else{pane(K,3.4,.06,2.2,2.28,fr,k,1);R(4.48,.06,.04,2.28,fr);for(const x of[3.4,4.52]){R(x,.06,1.08,.07,fr);R(x,1.02,1.08,.07,K===9?'#e8622a':'#e9eef0')}shine(3.4,.06,2.2,2.28);if(K!==9)R(3.5,1.25,.3,.42,'#f7f5ee')}
  insideDetail(g,K,W,E)
  g.restore()}await yasu();
 // のれん（256×128）と縦の絵（128×256）
 for(let i=0;i<6;i++){const[b,f]=NC[i];g.save();g.translate(i*256,2048);g.fillStyle=b;g.fillRect(4,0,248,122);g.fillStyle='#0004';for(let k=1;k<4;k++)g.fillRect(k*62+2,34,3,90);g.fillStyle='#caa468';g.fillRect(0,0,256,6);g.fillStyle=f;g.font=`900 50px ${MF}`;g.textAlign='center';g.textBaseline='middle';g.fillText(NW[i],128,72,228);g.restore()}
 VT.forEach(([b,f,a,t],i)=>{g.save();g.translate(i*128,2304);g.fillStyle='#22211f';g.fillRect(0,0,128,256);g.fillStyle=b;g.fillRect(7,7,114,242);g.fillStyle=f;g.textAlign='center';g.textBaseline='middle';const n=[...a];n.forEach((s,j)=>{g.font=`900 ${Math.min(62,176/n.length)}px ${JF}`;g.fillText(s,64,18+(j+.5)*180/n.length,100)});g.font=`700 19px ${JF}`;g.fillText(t,64,224,104);g.restore()});
 for(const[i,b,f,t]of[[11,'#cf2a1c','#fff4d8','酒'],[12,'#f6ecd2','#26201a','そば'],[13,'#d83a20','#fff4d8','味']]){g.save();g.translate(i*128,2304);const l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,mixc(b,.7));l.addColorStop(.5,mixc(b,1.12));l.addColorStop(1,mixc(b,.7));g.fillStyle=l;g.fillRect(0,0,128,256);g.fillStyle='#0002';for(let y=26;y<236;y+=15)g.fillRect(0,y,128,3);g.fillStyle='#19130f';g.fillRect(0,0,128,22);g.fillRect(0,234,128,22);g.fillStyle=f;g.textAlign='center';g.textBaseline='middle';const n=[...t];n.forEach((s,j)=>{g.font=`900 ${n.length>1?72:92}px ${MF}`;g.fillText(s,64,128+(j-(n.length-1)/2)*80)});g.restore()}
 {g.save();g.translate(10*128,2304);g.beginPath();g.rect(0,0,128,256);g.clip();g.fillStyle='#f6f6f4';g.fillRect(0,0,128,256);for(let k=-2;k<9;k++)for(const[o,b]of[[0,'#c8242c'],[32,'#2450a0']]){g.fillStyle=b;g.beginPath();const y=k*64+o;g.moveTo(0,y);g.lineTo(128,y-70);g.lineTo(128,y-54);g.lineTo(0,y+16);g.fill()}g.restore()}
 // Eight window inserts in the unused strip under the curtains.
 for(let j=0;j<8;j++){
  g.save();g.translate(j*256,2176)
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  const colors=['#ab6250','#d9b071','#63878b','#cebfb2','#634956','#829676']
  rect(0,0,256,128,'#ddd4c4');rect(8,10,240,99,'#363538')
  for(let row=0;row<3;row++){
   const y=105-row*29;rect(10,y,236,3,'#c59764')
   for(let i=0;i<6;i++){
    const x=30+i*39,c=colors[(i+row*2)%6]
    if(j===0){
     rect(x-6,y-9,12,9,'#bc825e')
     for(let k=-2;k<=2;k++){dot(x+k*4,y-12,5,'#557754');dot(x+k*3,y-18+Math.abs(k)*2,4,['#d7646b','#fff4ce','#ecab4e'][(i+row)%3])}
    }else if(j===1){
     for(let k=0;k<6;k++){let h=16+(i+k*7+row)%9;rect(x-18+k*6,y-h,5,h,colors[(i+k+row)%6]);rect(x-18+k*6,y-h+4,5,2,'#f9ede2')}
    }else if(j===2){
     rect(x-7,y-13,14,2,'#dbbd93')
     for(let s of [-1,1]){dot(x+s*7,y-12,7,'#d9b785');dot(x+s*7,y-12,5,'#476070')}
    }else if(j===3){
     rect(x-12,y-14,24,14,c);dot(x,y-14,7,'#b49262');dot(x,y-14,5,'#37373a');rect(x-12,y-14,24,4,c)
    }else if(j===4){
     rect(x-12,y-24,24,22,'#ae915d');rect(x-10,y-22,20,18,'#f1e4ca');rect(x-7,y-19,14,12,c)
    }else if(j===5){
     rect(x-10,y-23,20,23,'#1c2028');rect(x-8,y-21,16,17,c);dot(x,y-2,1,'#fff')
    }else if(j===6){
     rect(x-14,y-6,28,4,'#eedfc4');rect(x-14,y-10,26,4,c);rect(x-13,y-15,14,6,c)
    }else{
     rect(x-11,y-17,22,17,c);rect(x-2,y-17,4,17,'#f5da9f');rect(x-12,y-19,24,4,'#eedfc4')
    }
   }
  }
  rect(8,10,240,99,'#30475436');rect(126,9,4,101,'#333');rect(8,10,240,4,'#fce1ad')
  g.transform(1,0,-.4,1,0,0);for(let x of [61,80,210])rect(x,14,10,94,'#ffffff18')
  g.restore()
 }
 const map=akeru(tex(c,true,false)),m=EM.store=wx(new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffe6c4,emissiveIntensity:0,roughness:.5,side:T.DoubleSide}),.35,.2);S.night.push(m);
 const CB=await chains({S,EM,wx,lin,H,obox,gbf,api:{R,C,pane,mixc,use:v=>{g=v||g0}}});S.chainWall=chainWall;
 // 同じ店が地図に2つ重なって入っている時は、1軒として壁いっぱいに作る
 S.chainOne=sl=>{const M=new Map();for(let i=0;i<sl.length;i++){const s=sl[i],I=s.shape??which(s[0],s[1],s[2]);if(!(I>=0&&mise.has(I)))continue;const k=I+','+s[1]+','+s[2],a=M.get(k);if(a){a.solo=(by.get(s[1]+','+s[2])?.size||0)<=2;sl.splice(i--,1)}else M.set(k,s)}};
 const W1=[1,1,1],key=(k,x,z)=>gbf(k+'|d|'+Math.floor(x/100)+'|'+Math.floor(z/100),x,z);
 const hash=(x,z)=>{let s=Math.abs(Math.round(x*53+z*197))%2147483000+1;s=s*16807%2147483647;return()=>(s=s*16807%2147483647)/2147483647};
 // 1軒ずつ。s = 地図の看板 [店名,x,z,外向き,横幅,高さ,…]。店名の板の場所を返す（看板の字は city.js が貼る）
 S.storeFront=s=>{const[n,x,z,nx,nz,l,HH,,u]=s,e=by.get(x+','+z),me=e?.get(u);if(!me)return null;
  const N=s.solo?1:Math.min(e.size,Math.max(1,Math.floor(l/3.3))),j=s.solo?0:[...e.keys()].sort((a,b)=>a-b).indexOf(u);if(j>=N)return null;
  {const I=s.shape??which(n,x,z,HH);if(I>=0&&mise.has(I))return CB(I,{name:n,x,z,nx,nz,sw:l/N,o:(j-(N-1)/2)*l/N,fl:me[1]===3?1:me[1],HH,free:([X,Z])=>roadD(X,Z)>.3&&!inB(X,Z)})}
  const[K,fl]=me,D0=KIND[K],rr=hash(x+j*3,z),U=nz,V=-nx,sw=l/N,w=Math.min(sw-.16,fl===2?15:fl===3?13:9.5),o=(j-(N-1)/2)*sw,P=(a,d)=>[x+U*(o+a)+nx*d,z+V*(o+a)+nz*d];
  let y=1e9;for(const a of[-w/2,0,w/2])y=Math.min(y,H(...P(a,.4)));const box=(k,a,d,ww,dd,A,B,col,bt=0)=>{const[X,Z]=P(a,d);obox(key(k,X,Z),X,Z,U,V,ww,dd,y+A,y+B,col,bt)},hx=k=>{const n=parseInt(k.slice(1),16);return lin(n>>16,n>>8&255,n&255)};
  const face=(a,b,A,B,d,px,py,pw,ph,d2=d)=>{const g=key('store',...P((a+b)/2,d)),v=(t,h,X,Y,q)=>{const[i,k]=P(t,q);return g.v(i,y+h,k,nx,0,nz,X/2048,1-Y/2560,W1)};g.q(v(a,A,px+1.5,py+ph-1.5,d),v(b,A,px+pw-1.5,py+ph-1.5,d),v(b,B,px+pw-1.5,py+1.5,d2),v(a,B,px+1.5,py+1.5,d2))};
  const top=2.62,dp=.13,fr=hx(D0[3]),n3=Math.max(1,Math.round(w/3)),mw=w/n3,dr=n3===1?0:rr()*n3|0,cx=K%2*1024,cy=(K>>1)*256;
  const label=lab.get(x+','+z+','+u)||''
  const display=K!==11||/洋品|服/.test(label)?-1:/花/.test(label)?0:/書店|本屋/.test(label)?1:/メガネ|眼鏡|時計|宝石/.test(label)?2:/かばん|バッグ/.test(label)?3:/画廊/.test(label)?4:/携帯/.test(label)?5:/くつ|靴/.test(label)?6:7
  for(let i=0;i<n3;i++)if(display>=0&&i!==dr)face(-w/2+i*mw,-w/2+(i+1)*mw,-.06,top,dp,display*256,2176,256,128)
  else face(-w/2+i*mw,-w/2+(i+1)*mw,-.06,top,dp,cx+(i===dr?512:0),cy,512,256);
  for(const t of[-1,1])box('trim',t*(w/2+.02),dp/2,.1,dp+.08,-.3,top,fr);box('trim',0,dp/2+.02,w+.1,dp+.08,-.4,-.05,hx('#6a6762'));
  const da=-w/2+(dr+.5)*mw,pal=D0[7][rr()*D0[7].length|0],bk=hx(pal[0]);
  // 店名の板
  const ty=top+.08,room=Math.max(.5,HH-ty-.12),bh=Math.min(.86,Math.max(.56,w*.17),room),bw=Math.min(w,bh*6.07);box('plain',0,.2,w+.06,.34,ty,ty+bh+.1,bk,1);
  if(K===9){const t=hx(pal[1]);box('plain',0,.38,w+.07,.02,ty+.02,ty+.17,t);box('plain',0,.38,w+.07,.02,ty+bh-.02,ty+bh+.08,hx('#e8762a'))}
  // ひさし
  if(D0[8]==='w'){const c=hx(D0[3]);box('trim',0,.5,w+.2,.86,top-.03,top+.05,c,1);for(let a=-w/2+.2;a<w/2;a+=.55)box('trim',a,.5,.06,.8,top-.12,top-.03,c)}
  else if(D0[8]==='m')box('trim',0,.62,w+.14,1.1,top-.02,top+.08,lin(212,214,214),1);
  else{const a1=bk,b1=lin(240,236,226),g=n3*4,t=w/g;for(let i=0;i<g;i++){const G=key('trim',...P(0,.6)),v=(a,h,d)=>{const[X,Z]=P(a,d);return G.v(X,y+h,Z,nx*.5,.86,nz*.5,0,0,i%2?b1:a1)},A=-w/2+i*t;G.q(v(A,top-.42,1.02),v(A+t,top-.42,1.02),v(A+t,top+.06,.16),v(A,top+.06,.16));G.q(v(A,top-.58,1.03),v(A+t,top-.58,1.03),v(A+t,top-.42,1.02),v(A,top-.42,1.02))}}
  // のれん・ちょうちん
  if(D0[9]>=0){face(da-.82,da+.82,1.58,2.2,dp+.13,D0[9]*256,2048,256,124,dp+.1);box('trim',da,dp+.1,1.8,.035,2.19,2.225,hx('#b08a50'))}
  const free=(a,d)=>{const[X,Z]=P(a,d);return roadD(X,Z)>.45&&!inB(X,Z)};
  for(let i=0;i<Math.min(D0[10],n3+1);i++){const a=i%2?da-1.16:da+1.16+(i>>1)*.62;if(Math.abs(a)>w/2-.1)continue;const c=K===4?12:i%3===2?13:11,G=key('store',...P(a,.6)),h=[[1.62,.1],[1.7,.17],[2.06,.17],[2.14,.1]],O=.62;for(let k=0;k<8;k++){const A=k*.7854,B=A+.7854,f=[Math.cos(A),Math.sin(A),Math.cos(B),Math.sin(B)];for(let t=0;t<3;t++){const v=(C1,S1,[Y,R1],U1)=>{const[X,Z]=P(a+C1*R1,O+S1*R1);return G.v(X,y+Y,Z,U*C1+nx*S1,0,V*C1+nz*S1,(c*128+4+U1*120)/2048,1-(2304+252-(Y-1.62)/.52*248)/2560,W1)},u0=k%4/4;G.q(v(f[0],f[1],h[t],1-u0),v(f[2],f[3],h[t],.75-u0),v(f[2],f[3],h[t+1],.75-u0),v(f[0],f[1],h[t+1],1-u0))}}}
  streetDetail({K,D0,w,top,da,mw,n3,dr,box,hx,fr,bw,ty,bh,free})
  // 置き看板、ビールケースや鉢植え、床屋の柱
  const sd=da+(da>0?-1:1)*1.5;if(D0[11]>=0&&D0[11]<10&&free(sd,1.15)){box('trim',sd,1.15,.5,.24,0,1.16,hx('#24221f'));for(const t of[1.28,1.02])face(sd-.23,sd+.23,.1,1.12,t,D0[11]*128,2304,128,256)}
  if(K===12&&n3>1){const a=da-1.32;for(const[dx,dd]of[[0,.36]]){face(a-.09,a+.09,1.1,1.95,dp+.2,1280,2304,128,256);box('trim',a,dp+.12,.22,.2,1.95,2.03,lin(190,194,196));box('trim',a,dp+.12,.22,.2,1.02,1.1,lin(190,194,196))}}
  if(K<2&&n3>1&&free(-da||w/3,.5)){const a=da>0?-w/2+.5:w/2-.5;for(let i=0;i<3;i++)box('trim',a,.42,.44,.36,i*.31,i*.31+.29,i%2?hx('#e0b01c'):hx('#b8301e'))}
  else if((K===4||K===5||K===7||K===10||K===12)&&n3>1){const a=da>0?-w/2+.45:w/2-.45;if(free(a,.5)){box('trim',a,.45,.42,.36,0,.34,hx('#6b4a34'));box('hedge',a,.45,.5,.44,.32,.92,[.62,.8,.55])}}
  {const[X,Z]=P(da,1.9);S.cur()?.sp.push([X,Z,Math.atan2(-V,U),Math.min(w,7)])}
  const[X,Z]=P(0,.385);return{lab:lab.get(x+','+z+','+u)||D0[0].split('・')[0],x:X,z:Z,y:y+ty+.05+bh/2,w:bw*.98,h:bh*.96,pal,kind:K,full:w}};
 // 店の前には塀や生け垣を置かない
 S.shopGap=(x,z)=>{const i=Math.floor(x/2),j=Math.floor(z/2);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(const q of at.get((i+a)*9999+j+b)||[])if(Math.hypot(q[0]-x,q[1]-z)<5.2)return true;return false}}
