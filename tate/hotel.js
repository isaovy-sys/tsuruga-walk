// 福井駅前のホテル（福井市大手）。看板は実名を出さず「ホテル」にする（本人の希望）。位置と大きさは地図、外観は宿の紹介写真を参考にした（屋上を囲む白い看板、上2階が白・中がベージュ・1階が濃い灰色）。
// 写真に写っていない北東・南東の面は、同じ作りと推定
import {ato} from '../tex.js'
export const info={名前:'駅前のホテル',枚:'0_0',原点:[-29.8,-92.4],消す:[[9.8,-2.6],[27.8,-5.5]],木:[]}
export function keidai(T,H){
 const G=new T.Group(),W=23.3,L=29.3,ux=.7686,uz=.6398,y=Math.max(H(0,0),H(W*ux,W*uz))+.05
 // u＝正面の左から右、v＝正面から奥
 const P=(u,v)=>[u*ux+v*uz,u*uz-v*ux]
 // ---- 絵：看板、窓、入口
 const cv=document.createElement('canvas');cv.width=2048;cv.height=1024;const g=cv.getContext('2d'),R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)}
 const cn=document.createElement('canvas');cn.width=2048;cn.height=1024;const e=cn.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,2048,1024)
 const BL='#2f3f8f',MIN='"Yu Mincho","Hiragino Mincho ProN",serif'
 const board=(y,w)=>{R(0,y,2048,320,'#f4f5f6');R(0,y,2048,13,BL);R(0,y+307,2048,13,BL);g.fillStyle=BL;g.textBaseline='middle';g.textAlign='left';g.font='700 190px "Arial",sans-serif';g.fillText('HOTEL',70,y+166,w[0]);g.font='800 214px '+MIN;g.fillText('ホテル',70+w[0]+w[1],y+164,w[2]);g.lineWidth=5;g.strokeStyle=BL;g.strokeText('ホテル',70+w[0]+w[1],y+164,w[2])}
 board(0,[760,130,960]);e.drawImage(cv,0,0,2048,320,0,0,2048,320)
 // 窓8種類（白い枠、薄いカーテン、空の映りこみ）
 for(let i=0;i<8;i++){const x=i*128,y=330;R(x,y,128,140,'#e9e8e3');R(x+4,y+4,120,132,'#c9c8c2');R(x+11,y+11,106,118,'#3d4a56');const q=g.createLinearGradient(x,y,x+110,y+130);q.addColorStop(0,'#8fa7b8');q.addColorStop(.5,'#62788a');q.addColorStop(1,'#41515f');g.fillStyle=q;g.fillRect(x+13,y+13,102,114);const c=[0,.5,1,.28,.75,1,0,.4][i],n='#dfe0dccc';for(const s of[0,1]){const w=51*c;for(let k=0;k<w;k+=6)R(s?x+115-w+k:x+13+k,y+13,4,114,k%12?n:'#cfd2d0b0')}R(x+62,y+11,4,118,'#d8d7d1')
  if([1,2,4,5].includes(i)){e.fillStyle=['#000','#ffd9a0','#f2c98f','','#ffe3b8','#e9bd84'][i];e.globalAlpha=.75;e.fillRect(x+13,y+13,102,114);e.globalAlpha=1}}
 // 1階のガラスと入口、立て看板
 R(0,480,900,250,'#23272b');for(let i=0;i<6;i++){R(8+i*150,490,136,236,['#5a6c76','#4d5e68','#62747d'][i%3]);R(8+i*150,600,136,60,'#7b6a55');R(20+i*150,500,30,220,'#ffffff1c')}e.fillStyle='#e8c89a';e.globalAlpha=.8;for(let i=0;i<6;i++)e.fillRect(8+i*150,490,136,236);e.globalAlpha=1
 R(920,480,400,250,'#2b2f33');for(let i=0;i<2;i++){R(930+i*195,490,185,236,'#8a9aa2');R(950+i*195,500,40,220,'#ffffff30')}e.fillStyle='#ffe2b4';e.globalAlpha=.9;e.fillRect(930,490,380,236);e.globalAlpha=1
 R(1340,480,680,90,'#55565a');g.fillStyle='#d9b25a';g.font='700 62px "Courier New",monospace';g.textAlign='center';g.fillText('HOTEL',1680,527);e.fillStyle='#d9b25a';e.font=g.font;e.textAlign='center';e.textBaseline='middle';e.fillText('HOTEL',1680,527)
 {const x=1340,y=580;R(x,y,130,400,'#f4f5f6');R(x,y+300,130,100,BL);g.fillStyle=BL;g.font='800 62px '+MIN;[...'ホテル'].forEach((c,i)=>g.fillText(c,x+65,y+58+i*88));e.drawImage(cv,x,y,130,400,x,y,130,400)}
 const COL={wh:'#e4e1da',be:'#a39274',lo:'#96866b',gd:'#4c4d4f',ln:'#efece5',rf:'#8f9193',st:'#6a6d70',bl:BL,sd:'#b9ab8d'};const K={};Object.entries(COL).forEach(([k,c],i)=>{R(i*70,900,70,70,c);K[k]=[i*70+35,935]})
 const mk=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return ato(t)},tx=mk(cv),te=mk(cn),pos=[],nor=[],uv=[],ix=[]
 const quad=(q,n,r)=>{const i=pos.length/3,t=r.length===2?[r,r,r,r]:[[r[0],r[3]],[r[2],r[3]],[r[2],r[1]],[r[0],r[1]]],N=P(n[0],n[2]);q.forEach((p,j)=>{const[X,Z]=P(p[0],p[2]);pos.push(X,y+p[1],Z);nor.push(N[0],n[1],N[1]);uv.push(t[j][0]/2048,1-t[j][1]/1024)});ix.push(i,i+1,i+2,i,i+2,i+3)}
 // 四つの面。s=0正面 1右 2裏 3左。a,b＝外から見た左右の位置、o＝壁からの出
 const LEN=[W,L,W,L],at=(s,a,o)=>s===0?[a,-o]:s===1?[W+o,a]:s===2?[W-a,L+o]:[-o,L-a],NV=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]]
 const face=(s,a,b,y0,y1,o,r)=>{const A=at(s,a,o),B=at(s,b,o);quad([[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],NV[s],r)}
 // 壁から出た箱（帯・枠・ひさし）
 const slab=(s,a,b,y0,y1,o0,o1,k)=>{face(s,a,b,y0,y1,o1,K[k]);const A=at(s,a,o0),A1=at(s,a,o1),B=at(s,b,o0),B1=at(s,b,o1),l=NV[(s+3)%4],r=NV[(s+1)%4];quad([[A[0],y0,A[1]],[A1[0],y0,A1[1]],[A1[0],y1,A1[1]],[A[0],y1,A[1]]],l,K[k]);quad([[B1[0],y0,B1[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[B1[0],y1,B1[1]]],r,K[k]);quad([[A1[0],y1,A1[1]],[B1[0],y1,B1[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],[0,1,0],K[k]);quad([[A[0],y0,A[1]],[B[0],y0,B[1]],[B1[0],y0,B1[1]],[A1[0],y0,A1[1]]],[0,-1,0],K[k])}
 const F0=4.5,FH=2.92,TOP=F0+FH*10+.5,rowY=i=>F0+FH*i,B2=rowY(2),B8=rowY(8)
 for(let s=0;s<4;s++){const l=LEN[s],n=s%2?10:8
  face(s,0,l,-1.2,F0,0,K.gd);face(s,0,l,F0,B2,0,K.lo);face(s,0,l,B2,B8,0,K.be);face(s,0,l,B8,TOP,0,K.wh)
  slab(s,-.1,l+.1,F0-.18,F0+.12,0,.1,'st');slab(s,-.06,l+.06,rowY(1)-.05,rowY(1)+.05,0,.05,'sd');slab(s,-.08,l+.08,B2-.1,B2+.1,0,.08,'sd');slab(s,-.12,l+.12,B8-.16,B8+.2,0,.12,'ln');slab(s,-.12,l+.12,TOP-.3,TOP,0,.12,'ln')
  for(let r=0;r<10;r++)for(let c=0;c<n;c++){const x=l*(c+.5+(s%2?0:(c-3.5)*.02))/n,y0=rowY(r)+.95,k=(r*5+c*3+s*7+(r*c)%5)%8,w=.56;face(s,x-w,x+w,y0,y0+1.24,.05,[k*128,330,k*128+128,470]);slab(s,x-w-.06,x+w+.06,y0-.1,y0,.0,.13,'ln');if(c<n-1)for(const h of[.35,2.45])slab(s,x+l/n/2-.09,x+l/n/2+.09,rowY(r)+h,rowY(r)+h+.18,0,.05,r>7?'ln':'sd')}
  // 屋上の白い看板。骨組みの上に浮かせる
  const S0=TOP+.75,S1=S0+4.1,m=-.05;for(let x=.6;x<l;x+=2.2)slab(s,x-.06,x+.06,TOP-.1,S0+.2,-.5,-.38,'st');slab(s,.4,l-.4,TOP+.3,TOP+.4,-.5,-.36,'st');face(s,m,l-m,S0,S1,.05,[0,0,2048,320]);{const A=at(s,m,-.25),B=at(s,l-m,-.25);quad([[B[0],S0,B[1]],[A[0],S0,A[1]],[A[0],S1,A[1]],[B[0],S1,B[1]]],NV[(s+2)%4],K.st)}slab(s,m,l-m,S1,S1+.08,-.25,.08,'bl');slab(s,m,l-m,S0-.06,S0,-.25,.08,'st')}
 quad([[0,TOP-.05,0],[W,TOP-.05,0],[W,TOP-.05,L],[0,TOP-.05,L]],[0,1,0],K.rf)
 {const b=(u0,u1,v0,v1,a,c,k)=>{quad([[u0,a,v0],[u1,a,v0],[u1,c,v0],[u0,c,v0]],[0,0,-1],K[k]);quad([[u1,a,v0],[u1,a,v1],[u1,c,v1],[u1,c,v0]],[1,0,0],K[k]);quad([[u1,a,v1],[u0,a,v1],[u0,c,v1],[u1,c,v1]],[0,0,1],K[k]);quad([[u0,a,v1],[u0,a,v0],[u0,c,v0],[u0,c,v1]],[-1,0,0],K[k]);quad([[u0,c,v0],[u1,c,v0],[u1,c,v1],[u0,c,v1]],[0,1,0],K[k])}
  b(8,15,10,17,TOP-.1,TOP+3.2,'wh');b(3,6,20,25,TOP-.1,TOP+1.6,'st');b(17,20.5,21,25,TOP-.1,TOP+1.6,'st')
  // 1階：左にロビーのガラス、右寄りに入口のひさし
  face(0,1.4,11.6,.25,3.3,.06,[8,488,744,728]);slab(0,1.2,11.8,3.3,3.5,0,.16,'st');slab(0,1.2,11.8,.05,.25,0,.16,'st');for(const x of[1.3,4.7,8.2,11.7])slab(0,x-.1,x+.1,.05,3.4,0,.18,'gd')
  face(0,14.2,18.6,.02,3.1,.05,[922,484,1318,728]);slab(0,13.3,19.5,3.25,4.45,0,2.6,'gd');face(0,13.3,19.5,3.3,4.4,2.62,[1340,480,2020,570]);for(const x of[13.6,19.2])slab(0,x-.22,x+.22,-1,3.3,2.0,2.45,'gd')
  face(0,20.4,22.3,.7,3,.05,[330,488,466,728]);
  // 立て看板
  slab(0,4.4,5.7,0,4,.9,1.2,'wh');face(0,4.4,5.7,0,4,1.23,[1340,580,1470,980]);{const A=at(0,4.4,.88),B=at(0,5.7,.88);quad([[B[0],0,B[1]],[A[0],0,A[1]],[A[0],4,A[1]],[B[0],4,B[1]]],NV[2],[1340,580,1470,980])}}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('normal',new T.Float32BufferAttribute(nor,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(ix)
 const m=new T.MeshStandardMaterial({map:tx,emissiveMap:te,emissive:0xffffff,emissiveIntensity:0,roughness:.74,side:T.DoubleSide,envMapIntensity:.7});m.name='akari';G.add(new T.Mesh(q,m));return G}
