// ガソリンスタンド。場所と会社は fuel-data.js（地図データ）、形と色は実物の写真を見て描いている
import * as T from 'three';import {cv,tex,chijime,akeru} from './tex.js';import DATA0 from './fuel-data.js';import {mai,mise} from './mai.js'
const W=2048,HH=1024,JF='"Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif'
// 絵の場所 [x,y,幅,高さ]
const R={band:{eneos:[0,0,1016,120],apollo:[1032,0,1016,120],ja:[0,130,1016,120],cosmo:[1032,130,1016,120],plain:[0,260,1016,120]},
 word:{eneos:[0,400,640,116],apollo:[660,400,640,116],ja:[0,530,640,116],cosmo:[660,530,640,116]},
 sign:{eneos:[1310,774,250,250],apollo:[1300,260,250,250],ja:[1560,260,250,250],cosmo:[1310,520,250,250],plain:[1570,520,250,250]},
 pump:{eneos:[0,660,170,340],apollo:[180,660,170,340],ja:[360,660,170,340],cosmo:[540,660,170,340],plain:[720,660,170,340]},self:[900,660,300,130],price:[900,800,300,210],hose:[1830,260,200,400],lamp:[1830,680,60,60]}
const C={eneos:['#e23a1e','#d5202a'],apollo:['#e6e8ea','#d8202c'],ja:['#0a8a4a','#0a7a42'],cosmo:['#e8ecf0','#1b4fa0'],plain:['#e8eaec','#3f6f9a']}
function paint(){
 const c=cv(W,HH),g=c.getContext('2d'),box=(r,f)=>{g.fillStyle=f;g.fillRect(...r)},T1=(s,x,y,z,f,o='700',al='center',mw)=>{g.fillStyle=f;g.font=`${o} ${z}px ${JF}`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,mw)}
 box([0,0,W,HH],'#d9dcde')
 const B=R.band,grad=(x0,x1,...s)=>{const a=g.createLinearGradient(x0,0,x1,0);s.forEach((q,i)=>a.addColorStop(i/(s.length-1),q));return a}
 // 屋根の帯
 {const[x,y,w,h]=B.eneos;box(B.eneos,'#e4401f');g.fillStyle='#ee5a30';g.fillRect(x,y,w,16);g.fillStyle='#c93015';g.fillRect(x,y+h-14,w,14)}
 {const[x,y,w,h]=B.apollo;box(B.apollo,'#e9ebed');g.fillStyle=grad(x,x+w,'#f6b21b','#f08a1d','#e0261f');g.fillRect(x+12,y+32,w-24,52);g.fillStyle='#c4c8cc';g.fillRect(x,y+h-7,w,7)}
 {const[x,y,w,h]=B.ja;box(B.ja,'#f2f4f2');g.fillStyle='#0b8f4d';g.fillRect(x,y,w,74);g.fillStyle='#f4c21d';g.fillRect(x,y+80,w,10)}
 {const[x,y,w,h]=B.cosmo;box(B.cosmo,'#eef1f4');g.fillStyle='#1c52a8';g.fillRect(x,y+62,w,34);g.fillStyle='#d9252f';g.fillRect(x,y+100,w,10)}
 {const[x,y,w,h]=B.plain;box(B.plain,'#e9ebec');g.fillStyle='#4c7ba6';g.fillRect(x,y+56,w,36)}
 // 横顔の印（赤い横顔と、後ろへ流れる髪）
 const face=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#d8202c';g.beginPath();g.moveTo(8,44);g.lineTo(22,28);g.quadraticCurveTo(44,12,98,8);g.lineTo(90,24);g.lineTo(62,28);g.lineTo(88,30);g.lineTo(80,45);g.lineTo(58,46);g.lineTo(76,51);g.lineTo(66,68);g.lineTo(54,66);g.lineTo(52,92);g.lineTo(24,82);g.lineTo(23,70);g.lineTo(12,68);g.lineTo(17,54);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=3.2;g.beginPath();g.moveTo(34,40);g.quadraticCurveTo(56,26,92,17);g.moveTo(38,54);g.quadraticCurveTo(54,40,84,37);g.moveTo(24,50);g.lineTo(33,51);g.stroke();g.restore()}
 const w=R.word;box(w.eneos,'#e4401f');T1('ENEOS',w.eneos[0]+320,w.eneos[1]+60,96,'#fff','italic 900','center',560)
 {const[x,y,W1,H1]=w.apollo;box(w.apollo,'#e9ebed');face(x+14,y+6,1.04);T1('apollo',x+140,y+58,82,'#d8202c','900','left',262);T1('station',x+398,y+58,82,'#d8202c','400','left',232)}
 {const[x,y]=w.ja;box(w.ja,'#0b8f4d');T1('JA-SS',x+320,y+60,92,'#fff','900','center',500)}
 {const[x,y]=w.cosmo;box(w.cosmo,'#eef1f4');T1('COSMO',x+320,y+60,92,'#1c52a8','900','center',560)}
 // 道路ぎわの大きな看板
 const s=R.sign;box(s.eneos,'#b8161f');g.fillStyle='#d9232c';g.fillRect(s.eneos[0]+8,s.eneos[1]+8,234,234);g.strokeStyle='#e8565c';g.lineWidth=5;for(let i=0;i<9;i++){g.beginPath();g.ellipse(s.eneos[0]+125,s.eneos[1]+125,112-i*3,22+i*11,0,0,7);g.globalAlpha=.35;g.stroke()}g.globalAlpha=1;g.fillStyle='#d9232c';g.fillRect(s.eneos[0]+10,s.eneos[1]+92,230,66);T1('ENEOS',s.eneos[0]+125,s.eneos[1]+126,62,'#fff','italic 900','center',212)
 {const[x,y]=s.apollo;box(s.apollo,'#a9aeb3');g.fillStyle='#f6f7f8';g.fillRect(x+40,y+36,170,176);face(x+44,y+42,1.62)}
 {const[x,y]=s.ja;box(s.ja,'#0b8f4d');T1('JA',x+125,y+100,120,'#fff','900');T1('SS',x+125,y+198,62,'#f4c21d','900')}
 {const[x,y]=s.cosmo;box(s.cosmo,'#f2f4f6');g.fillStyle='#1c52a8';g.fillRect(x+36,y+34,178,110);g.fillStyle='#d9252f';g.beginPath();g.moveTo(x+36,y+144);g.lineTo(x+214,y+34);g.lineTo(x+214,y+144);g.fill();T1('COSMO',x+125,y+198,52,'#1c52a8','900','center',200)}
 {const[x,y]=s.plain;box(s.plain,'#f2f4f6');g.fillStyle='#4c7ba6';g.fillRect(x+14,y+14,222,60);T1('ガソリン',x+125,y+140,52,'#26323c','900','center',210);T1('灯油',x+125,y+202,46,'#26323c','900')}
 // 計量機：上から行き先の印、画面、操作部、色の胴
 for(const k in R.pump){const[x,y,w1,h1]=R.pump[k],q=C[k];box(R.pump[k],'#eef0f1');g.fillStyle=q[1];g.fillRect(x,y,w1,34);g.fillStyle='#20262b';g.fillRect(x+16,y+46,w1-32,72);g.fillStyle='#39505c';g.fillRect(x+22,y+52,w1-44,60);T1('いらっしゃいませ',x+w1/2,y+82,16,'#d9f1ff','600','center',w1-52)
  g.fillStyle='#2b3035';g.fillRect(x+18,y+130,60,52);g.fillStyle='#aeb6bb';for(let i=0;i<9;i++)g.fillRect(x+24+i%3*17,y+136+(i/3|0)*15,13,10);g.fillStyle='#c9ced2';g.fillRect(x+92,y+130,60,20);g.fillRect(x+92,y+160,60,22);g.fillStyle='#15191c';g.fillRect(x+98,y+138,48,4);g.fillRect(x+98,y+168,48,6)
  g.fillStyle=q[1];g.fillRect(x,y+206,w1,h1-206);g.fillStyle='#ffffff2e';g.fillRect(x+10,y+218,w1-20,2);g.fillStyle='#00000026';g.fillRect(x,y+h1-26,w1,26);g.strokeStyle='#0002';g.lineWidth=3;g.strokeRect(x+1,y+1,w1-2,h1-2)}
 {const[x,y,w1,h1]=R.hose;box(R.hose,'#2c3135');['#d9252f','#e8b81c','#1f8f4a'].forEach((q,i)=>{const X=x+36+i*64;g.fillStyle='#4a5157';g.fillRect(X-24,y+16,48,h1-40);g.strokeStyle='#0c0e10';g.lineWidth=9;g.beginPath();g.moveTo(X-10,y+30);g.bezierCurveTo(X-24,y+190,X-14,y+370,X+6,y+350);g.quadraticCurveTo(X+15,y+320,X+8,y+214);g.stroke();g.fillStyle=q;g.fillRect(X-15,y+150,32,66);g.fillStyle='#e6e8ea';g.fillRect(X-22,y+98,44,30);T1(['レギュラー','ハイオク','軽油'][i],X,y+114,13,'#20262b','700','center',42)})}
 {const[x,y,w1,h1]=R.self;box(R.self,'#4b545c');T1('セルフ',x+w1/2,y+h1/2+4,82,'#fff','800','center',w1-40)}
 // 値段は入れない（実際の値段は分からないため、消えている数字にする）
 {const[x,y,w1,h1]=R.price;box(R.price,'#1a1e22');['レギュラー','ハイオク','軽油'].forEach((q,i)=>{const Y=y+36+i*68;T1(q,x+14,Y,28,['#ff8a80','#ffe07a','#8ae2a4'][i],'800','left',130);T1('888',x+w1-16,Y,54,'#33302f','700','right')})}
 box(R.lamp,'#ffffff')
 return c}
export function fuel(S,EM){
 const DATA=mai.home?DATA0:mise.d?.fu||[];if(!DATA.length)return{draw:()=>false,extra(){}}
 const t=akeru(tex(chijime(paint(),.6),true,false));EM.fuel=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.42,side:T.DoubleSide});S.signM.push(EM.fuel)
 const canopy=new Map(),office=new Map(),key=(x,z)=>Math.round(x)+','+Math.round(z),add=(m,x,z,q)=>{for(const a of[-1,0,1])for(const b of[-1,0,1])m.set(key(x+a,z+b),q)}
 for(const q of DATA){const s={b:q[0],x:q[1],z:q[2],own:!q[3]&&!q[4],ox:q[3],oz:q[4]};add(canopy,s.x,s.z,s);if(!s.own)add(office,s.ox,s.oz,s)}
 const inP=(p,x,z)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])k=!k;return k}
 return{
  // 地図に屋根が無い店の分を、その区画の建物へ足す
  extra(L,inside){for(const q of DATA)if(q[5]&&inside(q[1],q[2])&&!L.some(b=>b[0]===q[5]))L.push([q[5],56,7,0,0,0])},
  draw(kit,p,cx,cz){
   const s=canopy.get(key(cx,cz));if(s&&Math.hypot(s.x-cx,s.z-cz)<1.2){roof(kit,p,s);return true}
   const o=office.get(key(cx,cz));if(o&&Math.hypot(o.ox-cx,o.oz-cz)<1.2){shop(kit,p,o);return true}return false}}
 // 絵を貼った板。n=外向き、中心から左右 w/2
 function face(k,r,x,z,nx,nz,w,y0,y1,c=[1,1,1]){const g=k.gbf('fuel',x,z),X=nz*w/2,Z=-nx*w/2,u0=(r[0]+1)/W,u1=(r[0]+r[2]-1)/W,v1=1-(r[1]+1)/HH,v0=1-(r[1]+r[3]-1)/HH;g.q(g.v(x+X,y0,z+Z,nx,0,nz,u1,v0,c),g.v(x+X,y1,z+Z,nx,0,nz,u1,v1,c),g.v(x-X,y1,z-Z,nx,0,nz,u0,v1,c),g.v(x-X,y0,z-Z,nx,0,nz,u0,v0,c))}
 function edges(p){return p.map((a,i)=>{const b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6;return{a,b,l,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,nx:(b[1]-a[1])/l,nz:-(b[0]-a[0])/l}})}
 function band(k,p,b,y0,y1,out){for(const e of edges(p))if(e.l>.15)face(k,R.band[b],e.x+e.nx*out,e.z+e.nz*out,e.nx,e.nz,e.l+out*2,y0,y1)}
 function shop(k,p,s,all){
  const{H,wall,cap,lin,blk}=k;let ya=0,lo=1e9;for(const q of p){const h=H(...q);ya+=h/p.length;lo=Math.min(lo,h)}const top=ya+3.7,c=lin(232,234,235),E=edges(p)
  let best=null;for(const e of E){const dx=s.x-e.x,dz=s.z-e.z,l=Math.hypot(dx,dz)||1,f=(dx*e.nx+dz*e.nz)/l*Math.min(e.l,14);if(!best||f>best.f)best={f,e}}
  for(const e of E){const glass=e.l>2.4&&(e===best.e||(e.nx*best.e.nx+e.nz*best.e.nz)>(all?-.3:.9));wall(glass?'shop':'wall',e.a,e.b,lo-.25,glass?ya+3.1:top,glass?k.W3:c,{fl:1});if(glass)wall('wall',e.a,e.b,ya+3.1,top,c);blk(e.a,e.b)}
  cap(p,top,'plain',lin(196,199,201));band(k,p,s.b,top-.12,top+.5,.06);const e=best.e;if(R.word[s.b]&&e.l>4)face(k,R.word[s.b],e.x+e.nx*.1,e.z+e.nz*.1,e.nx,e.nz,Math.min(3.1,e.l*.6),top-.1,top+.46)
  k.solid(p,top,lo-.25);k.pool(e.x+e.nx*2,e.z+e.nz*2,Math.atan2(-(e.b[1]-e.a[1]),e.b[0]-e.a[0]),e.l)}
 function roof(k,p,s){
  const{H,cap,lin,obox,blk,free}=k,E=edges(p);let ya=0;for(const q of p)ya+=H(...q)/p.length
  // 一番小さい囲みの四角
  let B=null;for(const e of E){if(e.l<1)continue;const u=[(e.b[0]-e.a[0])/e.l,(e.b[1]-e.a[1])/e.l];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of p){const a=q[0]*u[0]+q[1]*u[1],b=-q[0]*u[1]+q[1]*u[0];a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b)}const A=(a1-a0)*(b1-b0);if(!B||A<B.A)B={A,u,w:a1-a0,d:b1-b0,a:(a0+a1)/2,b:(b0+b1)/2}}
  let{u,w,d}=B,x=B.a*u[0]-B.b*u[1],z=B.a*u[1]+B.b*u[0]
  // 近くて広い道路の側を正面にする
  let n=null,m=1e9;for(const[a,b,l]of[[u[0],u[1],w],[-u[0],-u[1],w],[-u[1],u[0],d],[u[1],-u[0],d]]){let q=99;for(let t=2;t<=34;t+=2){const X=x+a*(l/2+t),Z=z+b*(l/2+t);for(const e of S.rg.at(X,Z))if(!e.r.fly&&e.r.c<8&&S.near(e,X,Z)[0]<e.r.w/2+1)q=Math.min(q,t-e.r.w*2.2-(e.r.c<=3?40:0))}if(q<m||!n){m=q;n=[a,b,l]}}
  const D=n[2],Wd=Math.abs(n[2]-w)<1e-6&&Math.abs(n[0]*u[0]+n[1]*u[1])>.5?d:w,nx=n[0],nz=n[1],rx=nz,rz=-nx,P=(a,b)=>[x+rx*a+nx*b,z+rz*a+nz*b] // a=正面から見た右, b=道路の方
  let hi=ya;for(const a of[-.5,0,.5])for(const b of[-.5,0,.5])hi=Math.max(hi,H(...P(a*Wd,b*D)));const y0=hi+4.7,y1=y0+.92,white=lin(236,238,239),steel=lin(206,210,212),O=(q,W1,D1,a,b,c)=>obox(k.gbf('plain',...q),q[0],q[1],rx,rz,W1,D1,a,b,c,1)
  cap(p,y1-.1,'plain',lin(190,194,196));cap(p,y0,'plain',lin(226,229,230));const logo=e=>e.l<6||!R.word[s.b]?0:Math.min(4.9,e.l*.4)
  for(const e of E)if(e.l>.15){const L=logo(e);face(k,R.band[s.b],e.x+e.nx*.07-e.nz*L/2,e.z+e.nz*.07+e.nx*L/2,e.nx,e.nz,e.l+.14-L,y0-.03,y1)}
  // 会社の名前は長い辺ごとに1つ
  for(const e of E){const L=logo(e),o=e.l/2-L/2+.07;if(!L)continue;face(k,R.word[s.b],e.x+e.nx*.07+e.nz*o,e.z+e.nz*.07-e.nx*o,e.nx,e.nz,L,y0-.03,y1)}
  if(s.own){ // 事務所を屋根の下の奥へ
   const dp=Math.min(5,D*.36),ww=Math.min(Wd-1.4,13),q=(a,b)=>P(a*ww/2,-D/2+.5+dp/2+b*dp/2),r=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)],e=edges(r)[0];if(e.nx*(r[0][0]-r[3][0])+e.nz*(r[0][1]-r[3][1])<0)r.reverse()
   const f=P(0,30);shopIn(k,r,s,f,y0)}
  const inner=s.own?-D/2+Math.min(5,D*.36)+3.2:-D/2+1.6,span=D/2-1.6-inner,rows=Math.max(1,Math.floor(span/7.2)+(span>4.5?1:0)),cols=Math.max(1,Math.floor((Wd-1.5)/8.2))
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const b=rows===1?(inner+D/2-1.6)/2:inner+1.2+(span-2.4)*i/(rows-1),a=(j-(cols-1)/2)*Math.min(9.5,Wd/cols),q=P(a,b);if(!inP(p,...q)||!free(...q))continue
   const y=H(...q);O(q,5.1,1.2,y-.2,y+.17,lin(188,189,186));O(q,5.16,1.26,y+.1,y+.14,lin(232,196,40))
   O(q,.42,.42,y,y0,white);O(P(a,b),.46,.46,y+.17,y+1.1,lin(...s.b==='eneos'?[214,60,34]:s.b==='ja'?[12,130,72]:[196,200,203]))
   for(const v of[-1,1]){const o=P(a+v*1.35,b);O(o,1.02,.62,y+.17,y+1.82,white);const h=P(a+v*2.13,b);O(h,.5,.5,y+.17,y+2.35,lin(52,57,61))
    for(const f of[-1,1]){const g=P(a+v*1.35,b+f*.325);face(k,R.pump[s.b],g[0],g[1],nx*f,nz*f,1,y+.18,y+1.82);const e=P(a+v*2.13,b+f*.265);face(k,R.hose,e[0],e[1],nx*f,nz*f,.48,y+.42,y+2.3)}}
   const ex=P(a+.42,b+.1);O(ex,.16,.16,y+.17,y+.68,lin(196,28,30));blk(P(a-2.5,b),P(a+2.5,b))
   for(const c of[-3.4,3.4])for(const e of[0,1])k.pool(...P(a,b+c),Math.atan2(-rz,rx),e?20:13)}
  // 屋根の裏の照明
  const nl=Math.max(2,Math.round(Wd/4.2)),ml=Math.max(2,Math.round(D/4)),l=R.lamp,U=(l[0]+l[2]/2)/W,V=1-(l[1]+l[3]/2)/HH;for(let i=0;i<nl;i++)for(let j=0;j<ml;j++){const a=((i+.5)/nl-.5)*Wd,b=((j+.5)/ml-.5)*D,q=P(a,b);if(!inP(p,...q))continue;O(q,.95,.62,y0-.09,y0+.02,steel);const g=k.gbf('fuel',...q),I=[[-.4,-.24],[.4,-.24],[.4,.24],[-.4,.24]].map(([e,f])=>{const t=P(a+e,b+f);return g.v(t[0],y0-.1,t[1],0,-1,0,U,V,[1.5,1.5,1.45])});g.q(...I)}
  // 道路ぎわの看板
  for(const[a,b]of[[Wd/2-1,D/2+4],[-Wd/2+1,D/2+4],[Wd/2-1,D/2+2.4],[-Wd/2+1,D/2+2.4],[Wd/2+1.6,D/2],[-Wd/2-1.6,D/2],[Wd/2+1.6,0],[-Wd/2-1.6,0]]){const q=P(a,b);if(!free(...q)||k.busy(...q))continue
   const y=H(...q);O(q,.34,.3,y-.3,y+8.9,lin(120,126,131));O(q,2.36,.42,y+6.4,y+8.8,steel);O(q,2.36,.4,y+5.3,y+6.32,lin(75,84,92));O(q,2.1,.36,y+2.7,y+4.25,lin(40,45,50))
   // 走ってくる車から見えるよう、道に直角と道の方の両面に貼る
   for(const f of[-1,1]){const e=P(a,b+f*.215);face(k,R.sign[s.b],e[0],e[1],nx*f,nz*f,2.3,y+6.44,y+8.76);const h=P(a,b+f*.205);face(k,s.own||s.b!=='ja'?R.self:R.sign[s.b],h[0],h[1],nx*f,nz*f,2.3,y+5.32,y+6.3);const c=P(a,b+f*.185);face(k,R.price,c[0],c[1],nx*f,nz*f,2.04,y+2.74,y+4.21)}
   blk([q[0]-.2,q[1]],[q[0]+.2,q[1]]);break}
 }
 function shopIn(k,p,s,f,y0){const x=s.x,z=s.z;shop(k,p,{...s,x:f[0],z:f[1]},true)}
}
