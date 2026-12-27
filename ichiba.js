// 福井市中央卸売市場（大和田）。西の細長い棟が一般の人も入れる「ふくい鮮いちば」、東の大きな棟が卸売場。
// 建物の位置は地図、外観の色と形は写真を見て描いた。中の店の名前と並びは地図の記録（2026年12月に現地確認と書かれているもの）
import * as T from 'three';import {cv,tex} from './tex.js'
const N=2048,JF='"Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif',MF='"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif'
// [店名, 入口からの距離m, 西側0 東側1, 食堂1 売り場0, 何の店, 看板の色, 字の色]
const SH=[['たにや食堂',6,0,1,'定食','#f4efe0','#2a2420'],['翔',16,0,1,'お食事処','#1f2a44','#f4f0e2'],['喜多亭',34,0,1,'海鮮丼','#f6f1e4','#b0231c'],['あらや食堂',52,0,1,'定食','#7c1f18','#fff3dc'],['群青 惣菜部',68,0,1,'海鮮','#1d3f7a','#ffffff'],['さくだ屋',82,0,1,'立喰いすし','#f3e9d2','#28201a'],['魚慶',115,0,1,'海鮮','#16324e','#f8f4e6'],['安田蒲鉾',143,0,0,'かまぼこ','#ffffff','#b5231d'],["にわ〜ず デリ",172,0,0,'パン・お惣菜','#e9dfc8','#5b3a22'],
 ['群青',4,1,1,'海鮮料理','#1d3f7a','#ffffff'],['ドライブインやまだ',14,1,1,'お食事処','#f2c63a','#3a2416'],['笠松商店',24,1,0,'日用品','#e8ecee','#23426a'],['松乃江商店',34,1,0,'お惣菜','#f4efe2','#33502c'],['手摘屋',46,1,0,'青果','#3b7a34','#ffffff'],['さくだ屋',78,1,0,'鮮魚','#12355e','#ffffff'],['VEGE小屋',90,1,1,'野菜料理','#eef0dc','#4a7a2c'],['群青 惣菜部',107,1,0,'お惣菜','#1d3f7a','#ffffff'],['TSUTOYA',117,1,0,'お惣菜','#2c2a28','#f2e3c0'],['ますよね',138,1,0,'かに・海産物','#f7f4ea','#c4251c'],['名大同',150,1,0,'青果','#f4f4ee','#1f6b3a'],['さくだ屋',165,1,0,'鮮魚','#12355e','#ffffff'],['丸貴屋',199,1,0,'お惣菜','#f0e6d0','#4a2a1a'],['手摘屋',208,1,0,'青果','#3b7a34','#ffffff'],['Salice',216,1,0,'洋菓子','#f3e6e2','#6a3a34']]
const R={sen:[0,0,380,360],mk:[390,0,620,300],wel:[1020,0,720,300],park:[1750,0,290,210],flag:[1750,220,110,390],white:[1870,220,60,60],dark:[1940,220,60,60],lamp:[1870,290,60,60],clock:[1880,360,150,150],floor:[1750,520,120,110],ceil:[1880,520,80,110],pale:[1968,520,76,110],menu:[1860,850,180,330],
 sht:[0,370,256,256],bay:[260,370,256,256],box:[520,370,256,256],styro:[780,370,256,256],clere:[1040,370,690,128],lime:[1040,510,690,110],
 fish:[0,640,512,200],veg:[520,640,512,200],deli:[1040,640,512,200],crab:[1560,640,480,200],eat:[0,850,680,330],back:[690,850,680,330],shut:[1380,850,470,330]}
SH.forEach((s,i)=>s.r=[i%4*512,1200+(i>>2)*132,508,128])
function paint(){
 const c=cv(N,N),g=c.getContext('2d');let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647
 const B=(r,f)=>{g.fillStyle=f;g.fillRect(...r)},Tx=(s,x,y,z,f,w='800',al='center',mw,fm=JF)=>{g.fillStyle=f;g.font=`${w} ${z}px ${fm}`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,mw)},In=(r,fn)=>{g.save();g.beginPath();g.rect(...r);g.clip();g.translate(r[0],r[1]);fn(r[2],r[3]);g.restore()}
 B([0,0,N,N],'#c9ccce');B(R.white,'#f1f2f0');B(R.dark,'#26292b');B(R.lamp,'#ffffff')
 // 筆で書いた「鮮」の幕
 In(R.sen,(w,h)=>{g.fillStyle='#f4f4f1';g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.transform(1,-.05,-.1,1.08,0,0);Tx('鮮',0,6,292,'#17181a','900','center',340,MF);g.strokeStyle='#17181a';g.lineWidth=7;g.strokeText('鮮',0,6,340);g.restore();for(let i=0;i<420;i++){g.fillStyle='rgba(244,244,241,.5)';g.fillRect(rn()*w,rn()*h,6+rn()*26,1.4)}g.fillStyle='#0001';for(let i=0;i<9;i++)g.fillRect(i*46,0,7,h)})
 // 魚と果物を合わせた丸い印
 const logo=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#2f9ab8';g.beginPath();g.moveTo(-46,-58);g.quadraticCurveTo(-70,10,-26,48);g.quadraticCurveTo(-34,-4,-8,-26);g.closePath();g.fill();g.strokeStyle='#8cc6b4';g.lineWidth=11;g.beginPath();g.arc(0,8,44,.3,3.5);g.stroke();g.strokeStyle='#e98a2e';g.lineWidth=15;g.beginPath();g.arc(2,10,26,.1,4.4);g.stroke();g.fillStyle='#df5a63';g.beginPath();g.arc(28,-24,21,0,7);g.arc(50,-6,17,0,7);g.arc(44,-36,15,0,7);g.fill();g.restore()}
 In(R.mk,(w,h)=>{g.fillStyle='#f2f2ee';g.fillRect(0,0,w,h);Tx('FUKUI',46,96,76,'#3a3c3d','700','left',250,MF);Tx('MARKET',46,182,76,'#3a3c3d','700','left',280,MF);logo(478,152,1.32);g.strokeStyle='#c6c8c6';g.lineWidth=7;g.strokeRect(3,3,w-6,h-6)})
 In(R.wel,(w,h)=>{g.fillStyle='#f4f3ee';g.fillRect(0,0,w,h);logo(110,150,1.15);Tx('Welcome to',330,52,48,'#2a4c86','700','left',330);Tx('ふくい',226,132,92,'#222426','900','left',300,MF);Tx('鮮',330,226,120,'#c9281f','900','left',130,MF);Tx('いちば',456,232,92,'#222426','900','left',250,MF);g.strokeStyle='#c6c8c6';g.lineWidth=7;g.strokeRect(3,3,w-6,h-6)})
 In(R.park,(w,h)=>{g.fillStyle='#1f56a6';g.fillRect(0,0,w,h);Tx('来場者用駐車場',w/2,60,38,'#fff','800','center',w-26);g.fillStyle='#fff';g.beginPath();g.moveTo(34,138);g.lineTo(92,98);g.lineTo(92,122);g.lineTo(198,122);g.lineTo(198,98);g.lineTo(256,138);g.lineTo(198,178);g.lineTo(198,154);g.lineTo(92,154);g.lineTo(92,178);g.fill()})
 In(R.flag,(w,h)=>{g.fillStyle='#f6f5f0';g.fillRect(0,0,w,h);[...'ふくい鮮いちば'].forEach((s,i)=>Tx(s,w/2,30+i*35,33,s==='鮮'?'#c9281f':'#23262a','900','center',90,MF));g.fillStyle='#2456a4';g.fillRect(8,h-122,w-16,114);[...'営業中'].forEach((s,i)=>Tx(s,w/2,h-102+i*36,34,'#fff','900'))})
 In(R.clock,(w,h)=>{g.fillStyle='#26292b';g.fillRect(0,0,w,h);g.fillStyle='#f4f4f0';g.beginPath();g.arc(75,75,66,0,7);g.fill();for(let i=0;i<12;i++){g.save();g.translate(75,75);g.rotate(i*.5236);g.fillStyle='#222';g.fillRect(-2.5,-60,5,i%3?9:16);g.restore()}g.strokeStyle='#181a1c';g.lineCap='round';g.lineWidth=7;g.beginPath();g.moveTo(75,75);g.lineTo(48,48);g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(75,75);g.lineTo(108,42);g.stroke()})
 In(R.sht,(w,h)=>{g.fillStyle='#b9bfc1';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=9){g.fillStyle='#8f979a';g.fillRect(0,y,w,2.5);g.fillStyle='#d6dadb';g.fillRect(0,y+3,w,2)}g.fillStyle='#7c8487';g.fillRect(0,0,9,h);g.fillRect(w-9,0,9,h);g.fillRect(0,h-13,w,13);g.fillStyle='#5a5550';for(let i=0;i<30;i++){g.globalAlpha=.12;g.fillRect(rn()*w,h-50*rn(),20*rn(),30)}g.globalAlpha=1})
 // 搬入口の奥：暗い中に荷物と蛍光灯
 In(R.bay,(w,h)=>{const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#2a3033');l.addColorStop(1,'#4b5254');g.fillStyle=l;g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle='#e9f2f0';g.fillRect(28+i*56,42+i%2*10,34,4)}for(let i=0;i<26;i++){const W=18+rn()*22,x=rn()*w,y=h-22-W*(1+(rn()*4|0));g.fillStyle=['#8a6a45','#a07d52','#c9cfcf','#6e5638','#4f6f58'][rn()*5|0];g.fillRect(x,y,W,W-1.5);g.fillStyle='#0003';g.fillRect(x,y+W-6,W,5)}g.fillStyle='#565b5b';g.fillRect(0,h-24,w,24)})
 In(R.box,(w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<3;x++){const X=x*w/3,Y=y*h/4,q=(x+y*2)%3;g.fillStyle=['#c59a63','#f0ece0','#b98d58'][q];g.fillRect(X,Y,w/3,h/4);g.fillStyle='#0002';g.fillRect(X,Y+h/4-4,w/3,4);g.fillRect(X+w/3-3,Y,3,h/4);g.fillStyle=['#8a5b2a','#3f7a34','#a63a22'][q];g.fillRect(X+8,Y+h/4-20,w/3-18,9);Tx(['野菜','みかん','りんご'][q],X+w/6,Y+24,23,['#6b431c','#d97a1c','#fff0d8'][q],'900','center',70)}})
 In(R.styro,(w,h)=>{for(let y=0;y<6;y++)for(let x=0;x<2;x++){const X=x*w/2,Y=y*h/6;g.fillStyle='#eef1f2';g.fillRect(X,Y,w/2,h/6);g.fillStyle='#c4cbce';g.fillRect(X,Y+11,w/2,2.5);g.fillRect(X,Y+h/6-3,w/2,3);g.fillRect(X+w/2-3,Y,3,h/6);if((x+y)%2)Tx('越前',X+w/4,Y+28,17,'#2a5a9a','800')}})
 In(R.clere,(w,h)=>{g.fillStyle='#9a9e9e';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){const l=g.createLinearGradient(0,20,0,h);l.addColorStop(0,'#a9bdc9');l.addColorStop(1,'#4f6470');g.fillStyle='#5d6466';g.fillRect(i*86+4,18,80,h-36);g.fillStyle=l;g.fillRect(i*86+8,23,34,h-46);g.fillRect(i*86+46,23,34,h-46)}})
 In(R.lime,(w,h)=>{g.fillStyle='#a9c934';g.fillRect(0,0,w,h);g.fillStyle='#bcd850';g.fillRect(0,0,w,9)})
 In(R.floor,(w,h)=>{g.fillStyle='#5b655f';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.fillStyle=i%2?'#0000000d':'#ffffff0d';g.fillRect(rn()*w,rn()*h,4+rn()*30,3+rn()*12)}g.fillStyle='#b9a23a';g.fillRect(4,0,3,h);g.fillRect(w-7,0,3,h)});B(R.ceil,'#474d4a');B(R.pale,'#8d928a')
 In(R.menu,(w,h)=>{g.fillStyle='#2c3a30';g.fillRect(0,0,w,h);Tx('本日の',w/2,30,30,'#f6f2e2','800');Tx('おすすめ',w/2,68,36,'#ffd866','900');['海鮮丼','刺身定食','焼き魚','だし巻き','みそ汁'].forEach((q,i)=>Tx(q,w/2,124+i*42,30,i%2?'#cfe6f2':'#f6f2e2','700','center',w-24,MF))})
 // 売り場の台
 const tray=(r,fn)=>In(r,(w,h)=>{g.fillStyle='#d9e2e4';g.fillRect(0,0,w,h);for(let y=0;y<3;y++)for(let x=0;x<8;x++){const X=x*w/8,Y=y*h/3;g.save();g.beginPath();g.rect(X+3,Y+3,w/8-6,h/3-6);g.clip();g.translate(X,Y);fn(w/8,h/3,x,y);g.restore();if(rn()<.55){g.fillStyle='#fffbe0';g.fillRect(X+w/16-15,Y+h/3-21,30,17);g.fillStyle='#c22a1e';g.fillRect(X+w/16-10,Y+h/3-15,20,5)}}})
 tray(R.fish,(w,h,x,y)=>{g.fillStyle='#eef6f8';g.fillRect(0,0,w,h);for(let i=0;i<3;i++){const Y=13+i*16,c=['#7d95a6','#c8604e','#5b7082','#b9c2c4'][(x+y)%4];g.fillStyle=c;g.beginPath();g.ellipse(w/2-3,Y,22,6.5,.06,0,7);g.fill();g.beginPath();g.moveTo(w-15,Y);g.lineTo(w-5,Y-6);g.lineTo(w-5,Y+6);g.fill();g.fillStyle='#e6ecec';g.fillRect(14,Y+2,28,2.5);g.fillStyle='#111';g.fillRect(14,Y-3,3,3)}})
 tray(R.veg,(w,h,x,y)=>{const q=(x*3+y*2)%6;g.fillStyle='#7a5a38';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.fillStyle=[['#d93a22','#e85a34'],['#4d8a2e','#79b04a'],['#e8902a','#f0ac48'],['#f2efe0','#d9e2b8'],['#5a2f6a','#74458a'],['#e9c83c','#d8b02a']][q][i%2];g.beginPath();g.arc(8+rn()*(w-16),8+rn()*(h-14),6+rn()*3,0,7);g.fill()}})
 tray(R.deli,(w,h,x,y)=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,w,h);for(let i=0;i<10;i++){g.fillStyle=['#a8692c','#c98a3c','#7a4220','#d8b04a','#5f7a34'][(x+y+i%3)%5];g.beginPath();g.ellipse(12+rn()*(w-24),12+rn()*(h-24),9,6,rn()*3,0,7);g.fill()}})
 tray(R.crab,(w,h)=>{g.fillStyle='#eef6f8';g.fillRect(0,0,w,h);g.strokeStyle='#c4442a';g.lineWidth=4;for(let i=-3;i<4;i++){if(!i)continue;g.beginPath();g.moveTo(w/2,h/2);g.quadraticCurveTo(w/2+i*9,h/2-22,w/2+i*10,h/2+20);g.stroke()}g.fillStyle='#cf5232';g.beginPath();g.ellipse(w/2,h/2,15,11,0,0,7);g.fill();g.fillStyle='#e8a070';g.fillRect(w/2-7,h/2-4,14,3)})
 // 食堂の正面：格子戸、のれん、お品書き
 In(R.eat,(w,h)=>{g.fillStyle='#cfc4ac';g.fillRect(0,0,w,h);const l=g.createLinearGradient(0,60,0,h);l.addColorStop(0,'#ffe0a0');l.addColorStop(1,'#a8743c');g.fillStyle=l;g.fillRect(24,62,300,170);g.fillRect(372,62,220,h-72);g.fillStyle='#4a2f1c';for(let x=24;x<=324;x+=20)g.fillRect(x,62,5,170);for(const x of[372,424,478,484,536,588])g.fillRect(x,62,6,h-72);for(const y of[62,146,228])g.fillRect(24,y,304,5);for(const y of[62,160,h-16])g.fillRect(372,y,222,6);g.fillStyle='#5a3a24';g.fillRect(24,234,300,h-244);g.fillStyle='#7c5434';g.fillRect(0,40,w,16);for(let i=0;i<4;i++){g.fillStyle='#21406e';g.fillRect(374+i*55,58,52,72)}for(let i=0;i<4;i++)Tx('お食事処'[i],400+i*55,94,38,'#f4f0e2','900','center',46,MF);for(let i=0;i<8;i++){g.fillStyle='#faf6e8';g.fillRect(606+i%3*23,70+(i/3|0)*66,19,58);g.fillStyle='#3a2a1e';g.fillRect(613+i%3*23,76+(i/3|0)*66,5,44)}g.fillStyle='#7a746a';g.fillRect(0,h-10,w,10)})
 // 売り場の奥：棚と明かり
 In(R.back,(w,h)=>{const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#fff6dc');l.addColorStop(1,'#a99c84');g.fillStyle=l;g.fillRect(0,0,w,h);for(let y=0;y<3;y++){g.fillStyle='#8a7a62';g.fillRect(0,96+y*74,w,7);for(let x=4;x<w-10;){const W=12+rn()*22,H=24+rn()*34;g.fillStyle=['#c44a34','#e8d9b0','#4a7a54','#3a6a9a','#e0a83c','#f2efe6','#7a4a30'][rn()*7|0];g.fillRect(x,96+y*74-H,W,H);x+=W+3}}for(let i=0;i<9;i++){g.fillStyle='#fffbe8';g.fillRect(14+i*74,8,46,30);g.fillStyle=['#c22a1e','#2a4c86'][i%2];g.fillRect(20+i*74,14,34,6);g.fillRect(20+i*74,25,24,4)}})
 In(R.shut,(w,h)=>{g.fillStyle='#aeb4b2';g.fillRect(0,0,w,h);for(let y=26;y<h;y+=10){g.fillStyle='#8d9593';g.fillRect(0,y,w,2.5)}g.fillStyle='#6f7674';for(const x of[0,w/2-6,w-12])g.fillRect(x,0,12,h);g.fillStyle='#d6d9d6';g.fillRect(0,0,w,26)})
 for(const s of SH)In(s.r,(w,h)=>{g.fillStyle=s[5];g.fillRect(0,0,w,h);g.fillStyle=s[6];g.globalAlpha=.85;g.fillRect(0,h-7,w,7);g.globalAlpha=1;Tx(s[0],w/2,53,76,s[6],'900','center',w-40,/[A-Z]/.test(s[0])?JF:MF);Tx(s[4],w/2,105,24,s[6],'700','center',w-60)})
 return c}
export function ichiba(S,EM){
 let made=false;const mats=()=>{if(made)return;made=true;const t=tex(paint(),true,false),m=(o)=>new T.MeshStandardMaterial({map:t,vertexColors:true,roughness:.6,side:T.DoubleSide,...o});EM.ichi=m({});EM.ichiS=m({emissiveMap:t,emissive:0xffffff,emissiveIntensity:0});EM.ichiL=m({emissiveMap:t,emissive:0xfff2dc,emissiveIntensity:.5});S.signM.push(EM.ichiS)}
 const at=(x,z,X,Z)=>Math.hypot(x-X,z-Z)<2
 return{own:s=>Math.abs(s[1]-2060.83)<.5&&Math.abs(s[2]+3130.41)<.5,
  draw(k,p,cx,cz){if(cx<2000||cx>2250||cz>-2990||cz<-3200)return false
   if(Math.hypot(cx-2032.6,cz+3016.2)<1.5)return true
   if(at(cx,cz,2044.2,-3131.2)){mats();west(k,p);return true}if(at(cx,cz,2177.6,-3115.6)){mats();main(k,p);return true}if(at(cx,cz,2101.1,-3083.3)||at(cx,cz,2113.1,-3155.2)){mats();link(k,p);return true}return false}}
 // 絵を貼った板（n=外向き）
 function face(k,m,r,x,z,nx,nz,w,y0,y1,c=[1,1,1]){const g=k.gbf(m,x,z),X=nz*w/2,Z=-nx*w/2,u0=(r[0]+1.5)/N,u1=(r[0]+r[2]-1.5)/N,v1=1-(r[1]+1.5)/N,v0=1-(r[1]+r[3]-1.5)/N;g.q(g.v(x+X,y0,z+Z,nx,0,nz,u1,v0,c),g.v(x+X,y1,z+Z,nx,0,nz,u1,v1,c),g.v(x-X,y1,z-Z,nx,0,nz,u0,v1,c),g.v(x-X,y0,z-Z,nx,0,nz,u0,v0,c))}
 // 4点の面。r の絵を、a,b,c,d の順（左下・右下・右上・左上）に貼る
 function sheet(k,m,r,P,n,c=[1,1,1]){const g=k.gbf(m,P[0][0],P[0][2]),U=[[r[0]+2,r[1]+r[3]-2],[r[0]+r[2]-2,r[1]+r[3]-2],[r[0]+r[2]-2,r[1]+2],[r[0]+2,r[1]+2]];g.q(...P.map((q,i)=>g.v(...q,...n,U[i][0]/N,1-U[i][1]/N,c)))}
 // 建物の向き。a=南の端からの距離、b=中心線から東への距離
 function frame(p){const s=p.slice().sort((a,b)=>b[1]-a[1]),lo=s.slice(0,2).sort((a,b)=>a[0]-b[0]),hi=s.slice(-2).sort((a,b)=>a[0]-b[0]),L=Math.hypot(hi[0][0]-lo[0][0],hi[0][1]-lo[0][1]),W=Math.hypot(lo[1][0]-lo[0][0],lo[1][1]-lo[0][1])
  const d=[(hi[0][0]-lo[0][0])/L,(hi[0][1]-lo[0][1])/L],e=[-d[1],d[0]];return{L,W,d,e,P:(a,b)=>{const s=a/L,t=b/W+.5;return[0,1].map(i=>(lo[0][i]*(1-t)+lo[1][i]*t)*(1-s)+(hi[0][i]*(1-t)+hi[1][i]*t)*s)}}}
 function box3(k,m,r,q,u,w,d,y0,y1){for(const[n,l,o]of[[[-u[1],u[0]],w,d],[[u[1],-u[0]],w,d],[u,d,w],[[-u[0],-u[1]],d,w]])face(k,m,r,q[0]+n[0]*o/2,q[1]+n[1]*o/2,n[0],n[1],l,y0,y1);k.obox(k.gbf('plain',...q),q[0],q[1],u[0],u[1],w-.01,d-.01,y1-.03,y1,k.lin(214,206,190))}
 function solid(k,q,top,y){k.solid(q,top,y)}
 function west(k,p){
  const{H,lin,obox,cap}=k,{L,W,d,e,P}=frame(p);let ya=0;for(const q of p)ya+=H(...q)/p.length;let lo=1e9;for(let a=0;a<=L;a+=10)for(const b of[-W/2,0,W/2])lo=Math.min(lo,H(...P(a,b)));const top=ya+6.2,y=lo-.3,cB=-1.6,hw=3,O=(q,u,w,dd,a,b,c)=>obox(k.gbf('plain',...q),q[0],q[1],u[0],u[1],w,dd,a,b,c,1)
  const white=lin(236,238,235),green=lin(34,112,58),blue=lin(70,146,196),orange=lin(224,120,34)
  const wl=(A,B,n,y0,y1,c)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]);if((B[1]-A[1])*n[0]-(B[0]-A[0])*n[1]<0)[A,B]=[B,A];k.wall('wall',A,B,y0,y1,c);k.blk(A,B)}
  const S0=[-d[0],-d[1]],E0=e,W0=[-e[0],-e[1]]
  // 外の壁
  wl(P(0,-W/2),P(0,cB-hw),S0,y,top,white);wl(P(0,cB+hw),P(0,W/2),S0,y,top,white);k.wall('wall',P(0,cB+hw),P(0,cB-hw),ya+4,top,white)
  wl(P(L,-W/2),P(L,cB-hw),d,y,top,white);wl(P(L,cB+hw),P(L,W/2),d,y,top,white);k.wall('wall',P(L,cB-hw),P(L,cB+hw),ya+4,top,white)
  wl(P(0,-W/2),P(L,-W/2),W0,y,top,white);wl(P(0,W/2),P(L,W/2),E0,y,top,white);cap(p,top,'roof',k.W3)
  // 屋根ぎわの青い帯と白い笠木
  for(const[A,B,n]of[[P(0,-W/2),P(0,W/2),S0],[P(L,-W/2),P(L,W/2),d],[P(0,-W/2),P(L,-W/2),W0],[P(0,W/2),P(L,W/2),E0]]){const l=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/l,(B[1]-A[1])/l],s=Math.ceil(l/40);for(let i=0;i<s;i++){const f=(i+.5)/s,q=[A[0]+(B[0]-A[0])*f+n[0]*.12,A[1]+(B[1]-A[1])*f+n[1]*.12];O(q,u,l/s+.3,.34,top-1.12,top-.42,blue);O(q,u,l/s+.5,.66,top-.42,top+.12,lin(232,228,214))}}
  // 緑の柱、黄緑の帯、換気口、シャッター
  const n=Math.round(L/8);for(let i=0;i<=n;i++)for(const[b,s]of[[-W/2,W0],[W/2,E0]]){const q=P(L*i/n,b);O([q[0]+s[0]*.06,q[1]+s[1]*.06],d,.55,.22,y,top-1.1,green)}
  for(let i=0;i<n;i++){const a=(i+.5)*L/n;{const q=P(a,-W/2),c=lin(168,200,56);O([q[0]+W0[0]*.05,q[1]+W0[1]*.05],d,L/n-.55,.1,ya+2.9,ya+4.35,c);if(i%4!==2)for(const t of[-2,1.4]){const h=P(a+t,-W/2);O([h[0]+W0[0]*.3,h[1]+W0[1]*.3],d,.7,.6,ya+2.05,ya+2.65,lin(222,224,222))}else face(k,'ichi',R.sht,q[0]+W0[0]*.06,q[1]+W0[1]*.06,...W0,3.4,H(...q),ya+2.8)}
   if(i%3!==1){const q=P(a,W/2);face(k,'ichi',i%2?R.sht:R.bay,q[0]+E0[0]*.05,q[1]+E0[1]*.05,...E0,4,H(...q),ya+3.4)}}
  for(const b of[-W/2+.3,cB-hw-.4,cB+hw+.4,7,12.2,W/2-.3]){const q=P(0,b);O([q[0]+S0[0]*.06,q[1]+S0[1]*.06],e,.62,.22,y,top-1.1,green)}
  // 南の入口：鮮の幕、オレンジのひさし、看板
  const at=(a,b)=>P(a,b),F=(m,r,b,o,w,y0,y1)=>{const q=P(0,b);face(k,m,r,q[0]+S0[0]*o,q[1]+S0[1]*o,...S0,w,y0,y1)}
  F('ichiS',R.sen,(-W/2+cB-hw)/2,.12,5.2,ya+.75,ya+5.0);F('ichiS',R.park,12.2+(W/2-12.2)/2-.1,.14,3.1,ya+2.9,ya+4.9)
  for(const[E,n0,r]of[[0,S0,R.mk],[L,d,R.wel]]){const pt=(b,o)=>{const q=P(E,b);return[q[0]+n0[0]*o,q[1]+n0[1]*o]},g=hi=>H(...hi);const w=hw+.7
   const m=pt(cB,.3);O(m,e,r[2]/r[3]*2.65+.2,.34,ya+4.35,ya+7.2,lin(206,208,206));const f=pt(cB,.49);face(k,'ichiS',r,f[0],f[1],...n0,r[2]/r[3]*2.65,ya+4.45,ya+7.1)
   // ひさし：前へ下がる布の屋根と、左右の布の壁
   const A=pt(cB-w,.2),B=pt(cB+w,.2),C=pt(cB+w,4.4),D=pt(cB-w,4.4),up=[n0[0]*.25,.96,n0[1]*.25],oc=[.72,.19,.022];sheet(k,'ichi',R.white,[[D[0],ya+3.35,D[1]],[C[0],ya+3.35,C[1]],[B[0],ya+4.4,B[1]],[A[0],ya+4.4,A[1]]],up,oc)
   O(pt(cB,4.42),e,w*2,.08,ya+2.85,ya+3.36,orange);for(const s of[-1,1]){O(pt(cB+s*w,3.7),n0,1.5,.12,ya-.1,ya+3.4,orange);O(pt(cB+s*w,2.2),n0,4.4,.1,ya+2.7,ya+3.5,orange);for(const o of[3,4.4])O(pt(cB+s*w,o),e,.14,.14,ya-.1,ya+3.4,green);k.blk(pt(cB+s*w,2.95),pt(cB+s*w,4.45))}
   const v=pt(cB+w-.02,4.5);face(k,'ichiS',R.flag,v[0]-e[0]*.0,v[1]-e[1]*.0,...n0,.78,ya+.35,ya+2.75);k.pool(...pt(cB,3),Math.atan2(-e[1],e[0]),12);k.pool(...pt(cB,7),Math.atan2(-e[1],e[0]),16)}
  // 中の通路：床、天井、はり、明かり
  const cb=[.42,.46,.43],fl=lin(120,128,120),K=Math.round(L/9.3),bl=L/K,Q=(a,b,yy)=>{const q=P(a,b);return[q[0],yy===undefined?H(...q)+.07:yy,q[1]]},cy=ya+5.1
  for(let i=0;i<K*2;i++){const a=i*bl/2,b=(i+1)*bl/2;sheet(k,'ichiL',R.floor,[Q(a,cB-hw),Q(a,cB+hw),Q(b,cB+hw),Q(b,cB-hw)],[0,1,0],[.8,.8,.8]);sheet(k,'ichiL',R.ceil,[Q(a,cB-hw,cy),Q(a,cB+hw,cy),Q(b,cB+hw,cy),Q(b,cB-hw,cy)],[0,-1,0],[.24,.255,.25])
   O(P(a,cB),e,hw*2,.16,cy-.42,cy,lin(150,156,150));if(i){for(const s of[-1,1]){const q=P(a,cB+s*1.1);sheet(k,'ichiL',R.lamp,[Q(a-.65,cB+s*1.1-.12,cy-.5),Q(a-.65,cB+s*1.1+.12,cy-.5),Q(a+.65,cB+s*1.1+.12,cy-.5),Q(a+.65,cB+s*1.1-.12,cy-.5)],[0,-1,0],[2.6,2.6,2.4])}}}
  {const q=P(3.2,cB);O(q,e,.95,.12,ya+3.9,ya+4.85,lin(60,64,66));face(k,'ichiL',R.clock,q[0]+S0[0]*.08,q[1]+S0[1]*.08,...S0,.9,ya+3.92,ya+4.82)}
  // 店。距離の近い区切りへ順番に入れる
  for(const sd of[0,1]){const take=new Array(K).fill(null),ls=SH.filter(s=>s[2]===sd).sort((a,b)=>a[1]-b[1]);let from=0;ls.forEach((s,j)=>{let i=Math.max(from,Math.min(K-(ls.length-j),Math.floor(s[1]/bl)));take[i]=s;from=i+1})
   const nn=sd?W0:E0,b=cB+(sd?hw:-hw);for(let i=0;i<K;i++){const s=take[i],a=(i+.5)*bl,q=P(a,b),pt=(t,o)=>{const c=P(a+t,b);return[c[0]+nn[0]*o,c[1]+nn[1]*o]},f0=H(...q)
    face(k,'ichiL',R.pale,q[0],q[1],...nn,bl,s?ya+2.8:ya+3.55,cy,[.8,.8,.8]);O(P(a-bl/2,b),d,.34,.4,y,cy,lin(70,120,88));k.blk(P(a-bl/2,b),P(a+bl/2,b))
    if(!s){face(k,'ichi',R.shut,q[0],q[1],...nn,bl,f0-.1,ya+3.6);continue}
    face(k,'ichiL',s[3]?R.eat:R.back,q[0],q[1],...nn,bl,f0-.1,ya+2.85);const m=pt(0,.22);O(m,d,4.1,.4,ya+2.76,ya+3.74,lin(96,98,94));O(pt(0,.45),d,bl-.4,.9,ya+2.68,ya+2.76,lin(...(i%2?[150,60,44]:[52,84,70])));const v2=pt(0,.46);face(k,'ichiL',s.r,v2[0],v2[1],...nn,3.9,ya+2.8,ya+3.7,[.92,.92,.92])
    if(!s[3]){const r=/鮮魚/.test(s[4])?R.fish:/かに/.test(s[4])?R.crab:/青果/.test(s[4])?R.veg:R.deli
     for(const t of[-2.3,2.3]){const c=pt(t,.62);O(c,d,3.7,1,f0-.1,f0+.68,lin(...(r===R.veg?[112,82,52]:[206,212,212])));const g=[pt(t-1.85*(sd?1:-1),1.12),pt(t+1.85*(sd?1:-1),1.12),pt(t+1.85*(sd?1:-1),.12),pt(t-1.85*(sd?1:-1),.12)];sheet(k,'ichiL',r,g.map((h,j)=>[h[0],f0+(j<2?.7:1.05),h[1]]),[nn[0]*.4,.9,nn[1]*.4],[.85,.85,.85])}
     k.blk(pt(-bl/2+.4,1.1),pt(bl/2-.4,1.1))}
    else{const c=pt(bl/2-1,.5);O(c,d,.6,.1,f0,f0+1.25,lin(50,42,36));const h=pt(bl/2-1,.56);face(k,'ichiL',R.menu,h[0],h[1],...nn,.52,f0+.18,f0+1.17)}}}
  for(const[a0,b0]of[[[0,-W/2],[L,cB-hw]],[[0,cB+hw],[L,W/2]]])solid(k,[P(a0[0],a0[1]),P(a0[0],b0[1]),P(b0[0],b0[1]),P(b0[0],a0[1])],top,y)}
 function main(k,p){
  const{H,lin,obox,cap}=k,{L,W,d,e,P}=frame(p);let ya=0;for(const q of p)ya+=H(...q)/p.length;const y=ya-.8,O=(q,u,w,dd,a,b,c,t=1)=>obox(k.gbf('plain',...q),q[0],q[1],u[0],u[1],w,dd,a,b,c,t)
  const conc=lin(196,196,190),grey=lin(150,153,152),e0=ya+4.5,e1=ya+5.7,top=ya+9;const R4=(m,n)=>[P(n,-W/2+m),P(n,W/2-m),P(L-n,W/2-m),P(L-n,-W/2+m)],mid=(A,B)=>[(A[0]+B[0])/2,(A[1]+B[1])/2]
  cap(p,e1,'roof',k.W3);cap(p,e0,'plain',lin(168,170,167))
  const ring=(q,f)=>q.forEach((A,i)=>{const B=q[(i+1)%4],l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=[-S0[0],-S0[1],e[0],e[1],d[0],d[1],-e[0],-e[1]].slice(i*2,i*2+2);if(i===0){n[0]=-d[0];n[1]=-d[1]}f(A,B,l,n,[(B[0]-A[0])/l,(B[1]-A[1])/l],i)}),S0=[-d[0],-d[1]]
  // 長くのびる灰色のひさしと柱
  ring(R4(0,0),(A,B,l,n,u)=>{const s=Math.ceil(l/40);for(let i=0;i<s;i++){const f=(i+.5)/s,q=[A[0]+(B[0]-A[0])*f+n[0]*.1,A[1]+(B[1]-A[1])*f+n[1]*.1];O(q,u,l/s+.2,.3,e0-.05,e1+.1,conc);O(q,u,l/s+.3,.42,e1+.02,e1+.16,lin(176,177,172))}const m=Math.round(l/8.2);for(let i=0;i<=m;i++){const q=[A[0]+u[0]*l*i/m-n[0]*.5,A[1]+u[1]*l*i/m-n[1]*.5];if(i&&i<m||n===S0){O(q,u,.55,.55,y,e0,conc,0);k.blk([q[0]-u[0]*.3,q[1]-u[1]*.3],[q[0]+u[0]*.3,q[1]+u[1]*.3])}}})
  // 奥の壁と搬入口
  let j=0;const IN=R4(5.5,3.5);ring(IN,(A,B,l,n,u)=>{const m=Math.round(l/8.2),X=(B[1]-A[1])*n[0]-(B[0]-A[0])*n[1]>0;k.wall('wall',X?A:B,X?B:A,y,e0,grey);k.blk(A,B);for(let i=0;i<m;i++){const q=[A[0]+u[0]*l*(i+.5)/m,A[1]+u[1]*l*(i+.5)/m],g=H(...q);j++;const b=j%5;face(k,'ichiS',b===1||b===4?R.sht:R.bay,q[0]+n[0]*.05,q[1]+n[1]*.05,...n,6.4,g,g+3.7)
    if(b!==1){const h=j*37%10/10,c=[q[0]+n[0]*(1.3+h)+u[0]*(h*4-2),q[1]+n[1]*(1.3+h)+u[1]*(h*4-2)];O(c,u,1.3,1.3,g,g+.15,lin(120,92,60));box3(k,'ichi',b===2?R.styro:R.box,c,u,1.15,1.15,g+.15,g+.8+h*1.1);k.blk([c[0]-u[0]*.6,c[1]-u[1]*.6],[c[0]+u[0]*.6,c[1]+u[1]*.6])}
    if(j%6===3&&l>100)truck(k,[q[0]+n[0]*3.7,q[1]+n[1]*3.7],u,n);if(j%9===4)lift(k,[q[0]+n[0]*3.3+u[0]*2.6,q[1]+n[1]*3.3+u[1]*2.6],u);if(j%2)k.pool(q[0]+n[0]*4,q[1]+n[1]*4,Math.atan2(-u[1],u[0]),9)}})
  // 上の段：横に長い窓と、灰色の屋根のふち
  const UP=R4(15,14);ring(UP,(A,B,l,n,u)=>{const m=Math.round(l/9),X=(B[1]-A[1])*n[0]-(B[0]-A[0])*n[1]>0;k.wall('wall',X?A:B,X?B:A,e1,top-1,conc);for(let i=0;i<m;i++){const q=[A[0]+u[0]*l*(i+.5)/m,A[1]+u[1]*l*(i+.5)/m];face(k,'ichiS',R.clere,q[0]+n[0]*.06,q[1]+n[1]*.06,...n,l/m,e1+.7,e1+2.3)}const s=Math.ceil(l/40);for(let i=0;i<s;i++){const f=(i+.5)/s;O([A[0]+(B[0]-A[0])*f+n[0]*.5,A[1]+(B[1]-A[1])*f+n[1]*.5],u,l/s+1,1.2,top-1,top+.1,conc)}});cap(UP,top,'roof',k.W3)
  for(const a of[.3,.55,.8]){const q=P(L*a,4);O(q,d,5,4,top,top+2.6,lin(214,214,208));O(q,d,2,2,top+2.6,top+4.2,lin(228,228,224))}
  solid(k,IN,top,y)}
 function wheel(k,q,u,r,y){const g=k.gbf('plain',...q),c=k.lin(24,25,27),n=[-u[1],u[0]];for(const s of[-1,1]){const o=[q[0]+n[0]*s*.12,q[1]+n[1]*s*.12],m=g.v(o[0],y+r,o[1],n[0]*s,0,n[1]*s,0,0,k.lin(150,154,156)),v=[];for(let i=0;i<12;i++){const t=i*.5236;v.push(g.v(o[0]+u[0]*Math.cos(t)*r,y+r+Math.sin(t)*r,o[1]+u[1]*Math.cos(t)*r,n[0]*s,0,n[1]*s,0,0,c))}for(let i=0;i<12;i++)g.i.push(m,v[i],v[(i+1)%12])}}
 function truck(k,q,u,n){const{lin}=k,y=k.H(...q),A=(a,b)=>[q[0]+u[0]*a+n[0]*b,q[1]+u[1]*a+n[1]*b],O=(c,w,d,a,b,col)=>k.obox(k.gbf('plain',...c),c[0],c[1],u[0],u[1],w,d,y+a,y+b,col,1),w=lin(238,240,240)
  O(A(-.9,0),4.3,2,.95,3.05,w);O(A(-.9,0),4.34,2.04,1,1.55,lin(86,160,206));O(A(0,0),6,1.2,.55,.95,lin(54,58,60));O(A(2.2,0),1.6,1.86,.5,1.35,w);O(A(2.12,0),1.4,1.8,1.35,2.15,lin(34,42,48));O(A(2.05,0),1.3,1.84,2.12,2.28,w);O(A(3.02,0),.1,1.8,.42,.7,lin(60,64,66));for(const a of[-2,2.1])for(const b of[-.82,.82])wheel(k,A(a,b),u,.38,y);k.blk(A(-3,1),A(3,1));k.blk(A(-3,-1),A(3,-1))}
 function lift(k,q,u){const{lin}=k,y=k.H(...q),n=[-u[1],u[0]],A=(a,b)=>[q[0]+u[0]*a+n[0]*b,q[1]+u[1]*a+n[1]*b],O=(c,w,d,a,b,col)=>k.obox(k.gbf('plain',...c),c[0],c[1],u[0],u[1],w,d,y+a,y+b,col,1),o=lin(232,128,28),b=lin(38,40,42)
  O(A(-.2,0),1.6,1,.25,.95,o);O(A(-.75,0),.5,1,.95,1.25,b);O(A(-.1,0),.5,.5,.95,1.4,b);for(const s of[-.45,.45]){O(A(-.7,s),.07,.07,1,2.1,b);O(A(.45,s),.07,.07,.9,2.1,b);O(A(.75,s*.6),.1,.09,.1,2.5,b);O(A(1.3,s*.55),1.1,.12,.1,.16,b)}O(A(-.12,0),1.35,1,2.08,2.15,b);for(const a of[-.65,.4])for(const s of[-.45,.45])wheel(k,A(a,s),u,.26,y);k.blk(A(-1,0),A(1.7,0))}
 // 二つの棟をつなぐ、緑の鉄骨の屋根つき通路
 function link(k,p){const{H,lin,obox,cap}=k;let ya=0,B=null;for(const q of p)ya+=H(...q)/p.length;const y1=ya+4.4,g=lin(36,116,76);cap(p,y1,'roof',k.W3);cap(p,y1-.3,'plain',lin(150,158,152));for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.5)continue;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];obox(k.gbf('plain',...m),m[0],m[1],u[0],u[1],l+.1,.2,y1-.42,y1+.08,g,1)
   if(l>20){const n=Math.round(l/7);for(let j=1;j<n;j++){const q=[a[0]+u[0]*l*j/n,a[1]+u[1]*l*j/n];if(k.roadD(...q)<.5)continue;obox(k.gbf('plain',...q),q[0],q[1],u[0],u[1],.26,.26,H(...q)-.3,y1-.3,g);k.blk([q[0]-.15,q[1]],[q[0]+.15,q[1]])}}}}
}
