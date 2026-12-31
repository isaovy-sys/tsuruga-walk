// 地元のチェーン店とコンビニを、実際の店の色・看板の並び・のれん・ひさしに似せて作る。
// 写真は見て形と色を参考にしただけで、絵も字もここで描いている
import {catalog,brandIndex,paintBrand,trimBrand} from './chain-brands.js';import {paintShop,detailShop} from './meisho/chain-detail.js';import {mai,mise} from './mai.js';import reviewed from './verified.js';
import {yasu} from './iki.js';import * as T from 'three';import {cv,tex,mobile,akeru,chijime,karu} from './tex.js';
const JF='"Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif',MF='"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif',RF='"Arial Black","Helvetica Neue",Arial,sans-serif';
// 並び順が絵の場所になる。K=中の様子（store.js の種類番号） W=窓（L格子 G大きなガラス H腰窓） sg=看板の部品 [x,y,幅,高さ(px), 置く場所(-1左〜1右), 実物の高さm, 面の下からm, 前へ]
const D=[
 {id:'秋吉・青帯',K:1,W:'L',wall:'#b9aea0',base:'#3b4046',fr:'#231a15',in:'#f5a748',band:'#1669b5',bh:.62,noren:'wide',bench:1,flag:1,sg:[[0,0,230,230,-.45,1.25,-.2,.12],[240,0,390,96,.35,.4,.1,0]]},
 {id:'秋吉・赤看板',K:1,W:'L',wall:'#d8d1c4',base:'#3a4147',fr:'#241b16',in:'#f5a748',band:'#40474d',bh:1.05,noren:'wide',flag:1,lamp:2,sg:[[0,0,1024,200,0,.72,.16,.06]]},
 {id:'8番',K:3,W:'H',wall:'#8c6450',base:'#5d4336',fr:'#2d2623',in:'#ffd998',band:'#845a47',bh:1.5,eave:'#22484a',flag:1,post:'#4a3028',sg:[[0,0,790,220,0,.95,.42,.05],[800,0,220,220,-.86,.72,.5,.06]]},
 {id:'ヨーロッパ軒',K:4,W:'H',wall:'#96604b',base:'#7a4a39',fr:'#2c2320',in:'#ffdf9c',band:'#96604b',tx:1,bh:1.25,noren:'door',awn:'#a92f48',flag:1,brick:1,low:'pun',sg:[[0,0,900,130,0,.5,.55,.05]]},
 {id:'オレボ',K:9,W:'G',wall:'#8f8981',base:'#4a4643',fr:'#1f1e1e',in:'#fff0cc',band:'#a8a39a',tx:1,bh:1.5,cap:'#33373c',ubar:1,flag:1,sg:[[0,0,470,256,-.3,1.3,.12,.08],[480,40,520,110,.55,.5,.5,.05]]},
 {id:'海鮮アトム',K:5,W:'H',wall:'#eee3c8',base:'#2f2b2a',fr:'#2a211b',in:'#ffe2a6',band:'#f3ecd8',bh:1.25,eave:'#33363b',flag:1,noren:'door',sg:[[0,0,1024,190,0,.82,.24,.05]]},
 {id:'ゲンキー',K:13,W:'G',wall:'#e9e4d8',base:'#d8d2c6',fr:'#8a9196',in:'#f6fbff',band:'#1f3349',bh:2,line:'#d8504a',ubar:1,sg:[[0,0,700,256,0,1.75,.12,.05]]},
 {id:'食彩館',K:13,W:'G',wall:'#b49a7c',base:'#8d7459',fr:'#2f2a27',in:'#fff3d6',band:'#b59b7d',tx:1,bh:2.1,line:'#7b5138',ubar:1,sg:[[0,0,820,256,0,1.95,.1,.1]]},
 {id:'新鮮館',K:13,W:'G',wall:'#d9b98d',base:'#a98a63',fr:'#3a3a36',in:'#fff3d6',band:'#d8b486',bh:2.1,line:'#1f7a5a',ubar:1,sg:[[0,0,820,256,0,1.5,.35,.1]]},
 {id:'ハニー',K:13,W:'G',wall:'#e6dfd0',base:'#a99f8e',fr:'#4a4a48',in:'#fff3d6',band:'#efe9dc',bh:1.4,awn:'#b3262c',sg:[[0,0,760,220,0,1.05,.16,.05]]},
 {id:'アオキ',K:13,W:'G',wall:'#d9b98c',base:'#b9966a',fr:'#4b423c',in:'#f8fbff',band:'#4d3a33',bh:1.5,ubar:1,sg:[[0,0,1024,256,0,2.3,-.1,.12]]},
 {id:'つるき',K:4,W:'L',wall:'#efeae0',base:'#3d2a1f',fr:'#33231a',in:'#f7d494',band:'#efeae0',bh:.95,eave:'#3b3e42',noren:'door',flag:1,wood:1,sg:[[0,0,620,150,.1,.55,.2,.05]]},
 {id:'テキサス・れんが',K:8,W:'H',wall:'#a9805f',base:'#94694a',fr:'#1c4a38',in:'#ffdda0',band:'#9a6f52',tx:1,bh:1,awn:'#1d5a42',brick:1,flag:1,sg:[[0,0,900,130,0,.46,.34,.05]]},
 {id:'テキサス・黄緑',K:8,W:'G',wall:'#2b2d2e',base:'#222425',fr:'#141515',in:'#ffdda0',band:'#a5cf2b',bh:1,post:'#a5cf2b',flag:1,sg:[[0,0,1000,150,0,.6,.55,.12]]},
 {id:'ファミマ',K:9,W:'G',wall:'#f3f5f4',base:'#dfe5e4',fr:'#8d999e',in:'#f4fbff',band:'#ffffff',bh:1.05,bars:[[0,.26,'#0a8f4c'],[.74,1,'#1583c5']],ubar:1,sg:[[0,0,800,150,0,.5,.28,.03]]},
 {id:'ローソン',K:9,W:'G',wall:'#eef2f5',base:'#d5dde3',fr:'#8794a0',in:'#f4fbff',band:'#1a6bb3',bh:1.05,bars:[[.09,.15,'#ffffff'],[.86,.92,'#e2598b']],ubar:1,sg:[[0,0,760,190,0,.68,.19,.03]]},
 {id:'セブン',K:9,W:'G',wall:'#f4f2ee',base:'#9c5a3c',fr:'#8d8983',in:'#f8fbff',band:'#ffffff',bh:1.05,bars:[[.78,.98,'#e8762a'],[.56,.76,'#d3352b'],[.06,.26,'#1b8a50']],ubar:1,sg:[[0,0,250,250,-.3,.95,.05,.05]]}];
// 店名が未確認の場所は、ガラス・建具と立体部分を再利用。文字の絵とチェーン固有の配色を外す。
const burgerShop=D.length;
D.push({
 id:'マクドナルド',K:9,W:'G',wall:'#51483f',base:'#413731',fr:'#282625',in:'#fff0ce',
 band:'#2f2b2a',cap:'#201e1e',bh:1.43,sg:[[0,0,1000,224,0,1.21,-1,.048]]
});
const start=D.length;D.push(...catalog)
const unmarked=D.map(({K,W,bh,bench,ubar,lamp,eave,awn,post})=>({
 K,W,bench,ubar,lamp,bh:Math.min(bh,.68),sg:[],wall:'#dad7cf',
 band:W==='L'?'#624434':'#73777a',cap:'#434a4c',
 eave:eave&&'#4d4d4b',awn:awn&&'#645952',post:post&&'#545151'
}))
const CW=1024,CH=768,CO=4;let AW=CW*CO,AH=CH,SL=[];
// その町で使う店の絵だけを並べる。SL[種類]=絵の場所（無ければ-1）
function slots(){const u=new Set(),add=(n,x=0,z=0)=>{const i=which(n,x,z);if(i>=0)u.add(i)};if(mai.home){for(let i=0;i<start+11;i++)u.add(i);for(const n of Object.values(reviewed.signs))if(typeof n==='string')add(n)}else if(mise.d)for(const L of Object.values(mise.d.sg))for(const s of L)add(s[0],s[1],s[2]);else D.forEach((_,i)=>u.add(i));let k=0;SL=D.map((_,i)=>u.has(i)?k++:-1);AH=CH*Math.max(1,Math.ceil(k/CO))}
mise.has=i=>SL[i]>=0;
// 店の名前と場所から種類を決める。外観が確かめられた支店だけ分け、ほかは代表の形にする
export function which(n,x,z,HH){
 if(/^マクドナルド/.test(n)&&
    (!mai.home||Math.hypot(x-1786,z+1037)<3||Math.hypot(x-2278,z+2670)<3))return burgerShop;
 if(/^秋吉/.test(n))return Math.hypot(x+55,z+111)<60?0:1;if(/^(8|８)番ら/.test(n)||/^(8|８)番ラーメン/.test(n))return 2;if(/^ヨーロッパ軒/.test(n))return 3;if(/^オレボ/.test(n))return 4;if(/^海鮮アトム/.test(n))return 5;if(/^ゲンキー/.test(n))return 6;
 if(/^ハニー/.test(n))return/食彩館/.test(n)?7:/新鮮館/.test(n)?8:9;if(/^クスリのアオキ/.test(n))return 10;if(/^(越前)?つるき/.test(n))return 11;if(/^テキサスハンズ/.test(n))return z<-900?12:13;if(/^ファミリーマート/.test(n))return 14;if(/^ローソン/.test(n))return 15;if(/^セブン.?イレブン/.test(n))return 16;const j=brandIndex(n);return j<0?-1:start+j}
// 建物全体の壁の色（低い独立した店だけ。総本店は建物ごと茶色いタイル）
export function chainWall(sg,q,ht){for(const s of sg)if(Math.abs(s[1]-q[0])<.4&&Math.abs(s[2]-q[1])<.4){const i=which(s[0],s[1],s[2],s[6]);if(i<0)continue;const d=D[i];if(ht<10||d.low&&/総本店/.test(s[0])){const n=parseInt(d.wall.slice(1),16);return[ht>6.5&&d.low?d.low:'wall',[n>>16,n>>8&255,n&255],lowH(d,ht)]}}return null}
// 地図に高さが無い店は8mと仮定されているので、実際の平屋の店の高さに直す
const lowH=(d,h)=>h>10?h:Math.min(h,d.K===13?5.6:d.K===9?4.2:4.6);
export async function chains({S,EM,wx,lin,H,obox,gbf,api}){slots();
 const q=mobile?(AH>CH*5?.38:.5):.8,c=cv(AW*q,AH*q),g=c.getContext('2d');g.scale(q,q);api.use(g);const{R,C,pane,mixc}=api;let s0=77;const r=()=>(s0=s0*16807%2147483647)/2147483647;
 const tx=(t,x,y,z,f,k,o={})=>{g.save();g.translate(x,y);if(o.sk)g.transform(1,0,o.sk,1,0,0);if(o.ro)g.rotate(o.ro);g.font=`${o.w||900} ${z}px ${f}`;g.textAlign=o.al||'center';g.textBaseline='middle';g.lineJoin='round';const m=g.measureText(t).width;if(o.max)g.scale(o.fit?o.max/m:Math.min(1,o.max/m),1);if(o.st){g.strokeStyle=o.st;g.lineWidth=o.lw||10;g.strokeText(t,0,0)}if(o.bold){g.strokeStyle=k;g.lineWidth=o.bold;g.strokeText(t,0,0)}g.fillStyle=k;g.fillText(t,0,0);g.restore()};
 const vt=(t,x,y,h,z,f,k,o)=>{const n=[...t];n.forEach((s,i)=>tx(s,x,y+(i+.5)*h/n.length,Math.min(z,h/n.length*.98),f,k,o))};
 const rect=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)},round=(x,y,w,h,d,k)=>{g.fillStyle=k;g.beginPath();g.roundRect(x,y,w,h,d);g.fill()},disc=(x,y,d,k)=>{g.fillStyle=k;g.beginPath();g.arc(x,y,d,0,7);g.fill()};
 const brick=(x,y,w,h,k,bw=26,bh=9)=>{rect(x,y,w,h,mixc(k,.72));for(let j=0;j*bh<h;j++)for(let i=-1;i*bw<w;i++){const X=x+i*bw+(j%2)*bw/2,a=Math.max(x,X+1),b=Math.min(x+w,X+bw-1);if(b>a)rect(a,y+j*bh+1,b-a,Math.min(bh-1.6,h-j*bh-1),mixc(k,.88+r()*.24))}};
 const stone=(x,y,w,h,k)=>{rect(x,y,w,h,mixc(k,.6));for(let j=0;j<h;){const H1=8+r()*9;for(let i=0;i<w;){const W1=24+r()*62;rect(x+i,y+j,Math.min(W1-1.5,w-i),Math.min(H1-1.5,h-j),mixc(k,.78+r()*.42));i+=W1}j+=H1}};
 const sign={
  0(){disc(115,115,113,'#f6efe2');disc(115,115,106,'#d4231d');tx('やきとりの名門',115,48,25,JF,'#ffe34d',{max:150});tx('秋',84,112,92,MF,'#fff',{bold:7,sk:-.12});tx('吉',146,142,84,MF,'#fff',{bold:7,sk:-.12});tx('YAKITORI  AKIYOSHI',435,48,44,RF,'#ffe85a',{max:380})},
  1(){rect(0,0,1024,200,'#f4ead6');rect(8,8,1008,184,'#cf211b');tx('やきとりの名門',290,100,74,MF,'#ffdf3f',{bold:4,sk:-.15,max:500});tx('秋吉',760,100,158,MF,'#fff6e2',{bold:10,sk:-.12,st:'#3a0d08',lw:22})},
  2(){tx('8',62,96,190,RF,'#fff',{st:'#2a1a16',lw:16});tx('番',178,100,120,JF,'#fff',{bold:6,st:'#2a1a16',lw:18});tx('らーめん',500,98,158,JF,'#fff',{bold:9,st:'#2a1a16',lw:22,sk:-.18,max:520});g.strokeStyle='#d8241c';g.lineWidth=15;g.lineCap='round';g.beginPath();g.moveTo(236,196);g.quadraticCurveTo(500,214,770,184);g.stroke();disc(910,110,108,'#b3221c');disc(910,110,96,'#ffd42e');disc(910,110,72,'#c9281f');tx('8',910,116,118,RF,'#ffe04a')},
  3(){tx('ヨーロッパ軒',450,66,112,JF,'#d9d5cd',{bold:3,st:'#3a221b',lw:12,max:860,fit:1});tx('ヨーロッパ軒総本店',450,192,104,JF,'#d9d5cd',{bold:3,st:'#3a221b',lw:12,max:870,fit:1})},
  4(){tx('OreBo',235,82,140,RF,'#e5348c',{st:'#1f1420',lw:26,max:430,fit:1,bold:5});tx('Station',235,196,96,RF,'#e5348c',{st:'#1f1420',lw:22,max:330,fit:1,bold:3});tx('Delicatessen',740,96,88,MF,'#f1c65a',{st:'#2a1d12',lw:14,max:490,fit:1})},
  5(){disc(70,96,60,'#1c3f7a');tx('ア',70,100,78,MF,'#fff',{bold:5});tx('廻転寿司',300,100,88,MF,'#c8271f',{bold:4,max:320});tx('海鮮アトム',745,98,120,MF,'#172a4c',{bold:7,max:520,fit:1})},
  6(){tx('GENKY',385,84,176,RF,'#fff',{sk:-.12,bold:4,max:590,fit:1});round(100,176,560,74,8,'#2fa14a');tx('FOOD & DRUG',380,215,54,RF,'#fff',{max:500})},
  7(){rect(0,0,820,256,'#6d4a34');rect(8,8,804,240,'#f0e4c8');tx('FOOD MARKET',410,48,52,RF,'#e2762a',{max:560,fit:1});[['食','#d0281f'],['彩','#2a9a4a'],['館','#1d55a8']].forEach(([t,k],i)=>tx(t,170+i*240,158,170,JF,k,{bold:9,st:'#fff8e8',lw:22}))},
  8(){[['新','#1f8a55'],['鮮','#d0281f'],['館','#1d4a94']].forEach(([t,k],i)=>tx(t,150+i*260,130,210,JF,k,{bold:9,st:'#fff6e0',lw:24}))},
  9(){round(0,0,760,220,14,'#c4222a');tx('ハニー',380,114,170,JF,'#fff',{bold:9,max:640,fit:1})},
  10(){g.fillStyle='#cf2430';g.beginPath();g.moveTo(0,256);g.lineTo(0,62);g.quadraticCurveTo(512,-46,1024,62);g.lineTo(1024,256);g.fill();for(const[X,s]of[[118,1],[190,-1]]){disc(X,92,17,'#fff');g.strokeStyle='#fff';g.lineWidth=20;g.lineCap='round';g.beginPath();g.moveTo(X,120);g.lineTo(X-s*34,206);g.moveTo(X,120);g.lineTo(X+s*22,206);g.stroke()}tx('クスリの',410,150,92,JF,'#fff',{bold:4,max:310});tx('アオキ',770,142,146,JF,'#fff',{bold:10,max:400,fit:1})},
  11(){round(0,0,620,150,6,'#33231a');rect(8,8,604,134,'#c9a26a');tx('越前',120,76,64,MF,'#2a1a10',{bold:2});tx('つるき',390,76,118,MF,'#2a1a10',{bold:6,sk:-.1,max:380})},
  12(){tx('TEXAS HANDS',450,66,120,RF,'#e8dcc0',{st:'#173a2c',lw:16,max:850,fit:1})},
  13(){tx('TEXAS HANDS PIZZA',500,76,130,RF,'#d8361f',{st:'#fff3df',lw:12,max:960,fit:1})},
  14(){tx('FamilyMart',400,76,138,RF,'#1467a8',{max:760,fit:1})},
  15(){tx('LAWSON',380,98,168,RF,'#fff',{max:720,fit:1})},
  16(){rect(0,0,250,250,'#fff');rect(9,9,232,232,'#187a4a');rect(20,20,210,210,'#fff');g.fillStyle='#e8762a';g.beginPath();g.moveTo(48,38);g.lineTo(204,38);g.lineTo(204,78);g.quadraticCurveTo(140,140,132,222);g.lineTo(84,222);g.quadraticCurveTo(92,140,146,84);g.lineTo(48,84);g.fill();rect(28,122,194,42,'#fff');tx('ELEVEN',125,145,42,RF,'#c4231d',{max:186})}};
 sign[burgerShop]=()=>{
  rect(0,0,1000,224,'#2f2b2a');
  rect(0,0,224,224,'#bf1721');
  g.strokeStyle='#ffc729';g.lineWidth=19;g.beginPath();
  g.moveTo(34,185);g.bezierCurveTo(36,-14,109,-14,112,164);
  g.bezierCurveTo(115,-14,188,-14,190,185);g.stroke();
  tx('McDonald’s',614,116,143,RF,'#fffdf4',{max:730,fit:1})
 };
 catalog.forEach((d,j)=>sign[start+j]=()=>paintBrand(d,{rect,tx,disc,JF,MF}))
 const nor={0:['#c9201c','#fff','やきとりの名門　秋吉'],1:['#c9201c','#fff','やきとりの名門　秋吉'],3:['#f3efe4','#1f1a18','ヨーロッパ軒　西洋御料理'],5:['#1b3566','#fff','海鮮アトム'],11:['#f3efe4','#22304e','越前そば　つるき']};
 const flg={0:['#c8221c','#ffe95a','お持ち帰り'],1:['#c8221c','#ffe95a','お持ち帰り'],2:['#f7f4ea','#1d6a3c','野菜らーめん'],3:['#7c1c2e','#fff','ソースカツ丼'],4:['#f6cf28','#2a1a1a','できたて惣菜'],5:['#1c5fae','#fff','地魚入荷'],11:['#f3efe4','#8c1d1d','越前おろしそば'],12:['#1d5a42','#fff','ピザ焼きたて'],13:['#d8361f','#fff','ピザ焼きたて']};
 for(let i=0;i<D.length;i++){const d=D[i],sl=SL[i];if(sl<0)continue;await yasu();const ox=sl%CO*CW,oy=(sl/CO|0)*CH;g.save();g.translate(ox,oy);g.beginPath();g.rect(0,0,CW,CH);g.clip();sign[i]();
  // 窓と入口（幅3m×高さ2.6mずつ）
  if(d.brick)brick(0,256,1024,256,d.wall);else rect(0,256,1024,256,d.wall);g.save();g.translate(0,256);g.scale(512/3,256/2.6);
  for(const o of[0,3]){if(!d.brick||d.W==='G')R(o,0,3,d.W==='G'?.3:d.W==='H'?.8:.72,d.base);R(o,0,3,.09,'#6b6864');if(d.wood)for(const x of[o,o+1.44,o+2.88])R(x,0,.12,2.6,d.fr);if(d.wood)R(o,2.42,3,.14,d.fr)}
  if(d.W==='L')pane(d.K,.26,.76,2.48,1.4,d.fr,d.in,2,true);else if(d.W==='H')pane(d.K,.22,.88,2.56,1.4,d.fr,d.in,2);else pane(d.K,.05,.32,2.9,2.18,d.fr,d.in,3);
  if(d.W==='L'){pane(d.K,3.62,.08,1.76,2.12,d.fr,d.in,2,true)}else{pane(d.K,d.W==='G'?3.06:3.5,.08,d.W==='G'?2.88:2,2.36,d.fr,d.in,d.W==='G'?4:2);for(const x of[4.43,4.53])R(x,.9,.03,.5,'#dfe3e4');R(3.6,1.3,.3,.42,'#f7f4ea');if(d.K===13||d.K===9)for(const[x,k]of[[3.14,'#d8382c'],[5.32,'#f0c22a'],[5.32,'#2a78b8']])R(x,k==='#2a78b8'?.62:1.35,.44,.58,k)}
  if(d.K===13)for(const x of[.2,1.18,2.12])R(x,1.62,.62,.5,r()<.5?'#f4f0e4':'#e2483a');
  g.restore();
  // のれん・のぼり・壁の模様
  if(nor[i]){const[b,f,t]=nor[i];rect(0,512,512,116,b);for(let k=1;k<6;k++)rect(k*85,536,3,92,'#0005');rect(0,512,512,7,'#a98350');tx(t,256,574,70,MF,f,{bold:3,max:480})}
  if(flg[i]){const[b,f,t]=flg[i];rect(720,512,92,256,b);rect(724,516,84,6,f);vt(t,766,530,228,64,JF,f)}
  if(d.tx){if(d.brick)brick(0,640,512,128,d.band);else stone(0,640,512,128,d.band)}
  paintShop(g,d);g.restore()}
 await yasu();
 api.use(null);const map=akeru(tex(chijime(c,karu?.6:.8),true,false)),m=EM.chain=wx(new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffeedd,emissiveIntensity:0,roughness:.5,alphaTest:.4,side:T.DoubleSide}),.35,.2);S.night.push(m);
 const W1=[1,1,1],key=(k,x,z)=>gbf(k+'|d|'+Math.floor(x/100)+'|'+Math.floor(z/100),x,z),hx=k=>{const n=parseInt(k.slice(1),16);return lin(n>>16,n>>8&255,n&255)};
 return function build(I,{name,x,z,nx,nz,sw,o,fl,HH,free}){const d=name?D[I]:unmarked[I],U=nz,V=-nx,sl=Math.max(0,SL[I]),ox=sl%CO*CW,oy=(sl/CO|0)*CH,big=d.K===13,w=Math.min(sw-.12,big?44:d.K===9?18:15),P=(a,e)=>[x+U*(o+a)+nx*e,z+V*(o+a)+nz*e];
  let y=1e9;for(const a of[-w/2,0,w/2])y=Math.min(y,H(...P(a,.4)));
  const box=(k,a,e,ww,dd,A,B,col,bt=0)=>{const[X,Z]=P(a,e);obox(key(k,X,Z),X,Z,U,V,ww,dd,y+A,y+B,typeof col==='string'?hx(col):col,bt)};
  const face=(a,b,A,B,e,px,py,pw,ph,e2=e)=>{const G=key('chain',...P((a+b)/2,e)),v=(t,h,X,Y,E)=>{const[i,k]=P(t,E);return G.v(i,y+h,k,nx,0,nz,(ox+X)/AW,1-(oy+Y)/AH,W1)};G.q(v(a,A,px+1.5,py+ph-1.5,e),v(b,A,px+pw-1.5,py+ph-1.5,e),v(b,B,px+pw-1.5,py+1.5,e2),v(a,B,px+1.5,py+1.5,e2))};
  const h1=fl===2?4.6:fl===1?Math.min(HH,4.3):lowH(d,HH),k=big&&h1>5.5?1.15:1,top=2.62*k,dp=.14,n=Math.max(1,Math.round(w/(3*k))),mw=w/n,dr=n<3?0:n>>1,da=-w/2+(dr+.5)*mw;
  // 1階
  for(let i=0;i<n;i++)face(-w/2+i*mw,-w/2+(i+1)*mw,-.05,top,dp,i===dr?512:0,256,512,256);
  for(const t of[-1,1])box('plain',t*(w/2+.05),dp/2,.12,dp+.1,-.3,top,d.wall);box('trim',0,dp/2+.03,w+.16,dp+.1,-.4,-.04,'#6a6762');
  // 看板の帯
  const room=Math.max(.6,h1-top),bh=Math.min(d.bh*(w>24?1.25:1),room),b0=top,df=.36;box('plain',0,df/2,w+.12,df,b0,b0+bh,d.band,1);
  if(d.tx){const N=Math.max(1,Math.round(w/3)),M=Math.max(1,Math.round(bh/.75));for(let i=0;i<N;i++)for(let j=0;j<M;j++)face(-w/2+i*w/N,-w/2+(i+1)*w/N,b0+j*bh/M,b0+(j+1)*bh/M,df+.012,0,640,512,128)}
  if(d.cap)box('plain',0,df/2,w+.24,df+.14,b0+bh,b0+bh+.12,d.cap);if(d.line)box('plain',0,df/2+.03,w+.16,df+.1,b0-.02,b0+.24,d.line,1);for(const[A,B,k1]of d.bars||[])box('plain',0,df/2+.012,w+.14,df+.02,b0+bh*A,b0+bh*B,k1);
  for(const[sx,sy,pw,ph,at,hm,up,out]of d.sg){let hh=Math.min(hm*(w>24?1.2:1),bh-Math.max(0,up)*.5+(up<0?.6:0)),ww=hh*pw/ph;const mx=w*(d.sg.length>1?(at===d.sg[0][4]?.44:.5):.92);if(ww>mx){hh*=mx/ww;ww=mx}let a=Math.max(-w/2+ww/2+.05,Math.min(w/2-ww/2-.05,at*w/2)),c0=b0+(up<0?bh/2:Math.min(bh-hh/2-.03,Math.max(hh/2+.03,up*bh/d.bh+hh/2)));
   if(up<0&&I===0)box('trim',a,df+out/2,ww*.6,out,c0-.2,c0+.2,'#8d1713');if(I===10&&hh>bh&&c0+hh*.27>b0+bh)box('plain',0,df/2,ww*.98,df,b0+bh,c0+hh*.27,'#cf2430');face(a-ww/2,a+ww/2,c0-hh/2,c0+hh/2,df+out+.02,sx,I===3&&/総本店/.test(name)?126:sy,pw,ph);if((d.W!=='L'||I===1)&&w>5&&bh>.9)for(const t of ww>3?[-.33,.33]:[0]){box('trim',a+ww*t,df+.32,.04,.6,b0+bh+.1,b0+bh+.14,'#3a3d40');box('trim',a+ww*t,df+.62,.2,.14,b0+bh+.02,b0+bh+.13,'#dcdcd6')}}
  if(name)detailShop(d,{box,face,P,free,w,top,da,mw,n,dr,bh});
  if(name&&I>=start&&w>1.6)trimBrand(d,box,w,top,da,mw,n,bh)
  if(name&&I===burgerShop){
   const mall=mai.home&&x>2100;
   const shade=mall?w+.16:Math.min(mw+1,w);
   if(mall){
    box('trim',0,.82,w+.24,1.67,top-.18,top-.02,'#514943',1);
    box('plain',0,.24,w+.3,.44,top+bh+.14,top+bh+.49,'#dacfc0');
    for(const end of [-1,1])box('plain',end*(w/2-.15),.54,.32,1.13,-.19,top+bh+.48,'#b7aba0')
   }
   for(let j=1;j<n;j++)box('trim',j*mw-w/2,dp+.025,.074,.09,.03,top,'#272524');
   for(const side of [-1,1]){
    for(let j=0;j<6;j++)box('plain',side*(w/2-.05-j*.109),.218,.084,.18,0,top,'#966641');
    box('trim',da+side*.51,.228,.028,.063,.86,1.52,'#afaaa2')
   }
   box('trim',mall?0:da,.66,shade,1.28,top-.16,top-.03,'#302a28',1);
   box('plain',mall?0:da,mall?1.68:1.295,shade,.06,top-.18,top-.025,'#b72027');
   box('trim',da,.59,shade-.18,.065,top-.183,top-.161,'#ffe9ae')
  }
  if(!name&&w>3){
   // 現在の店名が未確認の建物は無記名のまま、玄関と外壁に奥行きを付ける。
   if(w>5&&n>=2){
    const wood=d.W==='H',frame=wood?'#574338':'#919694'
    for(const s of [-1,1]){
     box('trim',da+s*mw*.41,.2,.06,.1,.03,2.36,frame)
     box('trim',da+s*.086,.248,.032,.064,.86,1.31,'#a2a5a2')
     box('trim',s*(w/2-.135),.26,.25,.26,0,top+.02,frame)
    }
    box('trim',da,.22,mw*.84,.13,2.29,2.41,frame)
    box('trim',da,.32,.26,.09,2.32,2.38,'#29282a')
    box('trim',da,.48,Math.min(1.8,mw),.61,.01,.028,'#474944')
    box('trim',0,.38,w,.075,top+.025,top+.071,'#ccc9bc')
   }
   // 店名板の代わりに入口の金属ひさしと、窓の縦枠を出す。
   for(let j=1;j<n;j++)box('trim',j*mw-w/2,dp+.03,.07,.09,.05,top,'#4d5354')
   if(!d.eave&&!d.awn){
    const span=Math.min(w,4.6),a=Math.max(-w/2+span/2,Math.min(w/2-span/2,da))
    box('trim',a,.62,span,1.18,top-.12,top+.04,'#52585b',1)
    box('trim',a,1.2,span,.06,top-.15,top+.03,'#a9afb1')
   }
  }
  // 瓦のひさし・布のひさし・柱
  const slope=(mt,A,B,e0,e1,cl,us)=>{const G=key(mt,...P(0,.6)),c1=hx(cl),v=(a,h,e,u1,v1)=>{const[X,Z]=P(a,e);return G.v(X,y+h,Z,nx*.45,.89,nz*.45,u1,v1,c1)};const N=Math.max(1,Math.round(w/4));for(let i=0;i<N;i++){const a=-w/2-.12+i*(w+.24)/N,b=a+(w+.24)/N;G.q(v(a,A,e1,a/us,0),v(b,A,e1,b/us,0),v(b,B,e0,b/us,.55),v(a,B,e0,a/us,.55));if(mt!=='tile')G.q(v(a,A-.2,e1+.01,0,0),v(b,A-.2,e1+.01,0,0),v(b,A,e1,0,0),v(a,A,e1,0,0))}};
  if(d.eave){slope('tile',top-.12,top+.24,df,1.3,d.eave,2.2);box('trim',0,1.27,w+.24,.07,top-.2,top-.1,'#33261e');for(let a=-w/2+.3;a<w/2;a+=.62)box('trim',a,.72,.06,1.05,top-.16,top-.08,'#4a372b')}
  if(d.awn)slope('trim',top-.36,top+.05,df,1.12,d.awn,1);
  if(d.post)for(const t of[-1,1]){const a=I===13?t*(w/2-.1):Math.max(-w/2,Math.min(w/2,da+t*1.5));box('plain',a,I===13?.32:1.18,I===13?.42:.16,I===13?.6:.16,-.1,top-(I===13?0:.14),d.post)}
  // のれん
  if(d.noren){const wd=d.noren==='wide'?w*.94:Math.min(1.9,w*.8),N=Math.max(1,Math.round(wd/2.3)),ce=d.noren==='wide'?0:da;for(let i=0;i<N;i++)face(ce-wd/2+i*wd/N,ce-wd/2+(i+1)*wd/N-.02,1.76,2.24,dp+.16,0,512,512,116,dp+.12);box('trim',ce,dp+.12,wd+.1,.035,2.23,2.265,'#a98350')}
  if(d.lamp)for(let i=0;i<d.lamp;i++){const a=i?da+mw*.62:da-mw*.62;if(Math.abs(a)<w/2-.1){box('trim',a,.52,.26,.26,1.5,1.98,'#d3281c',1);box('trim',a,.52,.18,.18,1.98,2.04,'#1b1512');box('trim',a,.52,.18,.18,1.44,1.5,'#1b1512',1)}}
  // のぼり・ベンチ・車止め
  if(d.flag){let m0=0;for(const a of[w/2-.3,-w/2+.3]){const e=1.35;if(Math.abs(a-da)<1.25||m0>1||!free(P(a,e)))continue;m0++;box('trim',a-.27,e,.035,.035,0,2.35,'#e6e6e2');box('trim',a,e,.56,.025,2.28,2.31,'#e6e6e2');box('trim',a-.27,e,.34,.34,0,.11,'#d9dad6');for(const f of[.014,-.014])face(a-.25,a+.25,.72,2.27,e+f,720,512,92,256)}}
  if(d.bench&&w>4.5&&free(P(da+2.2,.75))){const a=Math.min(w/2-.8,da+2.2);box('trim',a,.72,1.3,.34,.38,.44,'#b8753c',1);for(const t of[-.5,.5])box('trim',a+t,.72,.08,.3,0,.38,'#8f5a2e')}
  if(d.ubar)for(let a=-w/2+1.3;a<w/2-1;a+=big?4.4:2.7){if(Math.abs(a-da)<1.5||!free(P(a,1.7)))continue;for(const t of[-.5,.5])box('trim',a+t,1.7,.07,.07,0,.78,d.K===9&&I!==4?'#c9cdd0':'#f0b51e');box('trim',a,1.7,1.07,.07,.74,.81,d.K===9&&I!==4?'#c9cdd0':'#f0b51e')}
  {const[X,Z]=P(da,2.1);S.cur()?.sp.push([X,Z,Math.atan2(-V,U),Math.min(w,8)])}
  return{own:true}}}
