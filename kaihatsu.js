// 開発・新保の目印。看板の矢印はゲーム内の道路方向から配置する。
import * as T from 'three';
import {west} from './bypass.js';import {cv,tex,ato} from './tex.js';
export function district({S,H,scene,EM,near},{gbf,obox,wall,lin,quad,RM}){
 const labels=[],plates=[],grey=lin(141,147,149),ivory=lin(232,227,211),sand=lin(165,134,108),dark=lin(55,49,46);
 const atlas=cv(2048,1024),g=atlas.getContext('2d');
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function type(s,x,y,h,col,width=480,italic=false){
  g.font=(italic?'italic 1000 ':'bold ')+h+'px "Yu Gothic",sans-serif';g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,width)
 }
 function face(x,z,y,nx,nz,w,h,U,V,W,D){
  const p=new T.PlaneGeometry(w,h),a=p.attributes.uv;
  for(let i=0;i<4;i++)a.setXY(i,(U+a.getX(i)*W)/2048,1-(V+(1-a.getY(i))*D)/1024);
  p.rotateY(Math.atan2(nx,nz));p.translate(x,y,z);plates.push([x,z,p])
 }
 function sign(i,up,left,right,num,side){
  g.save();g.translate(i*512,0);
  rect(0,0,512,416,'#143c87');g.lineWidth=6;g.strokeStyle='white';g.strokeRect(10,10,492,396);
  type(up,256,63,53,'white',375);
  type(left,102,181,37,'white',161);type(right,408,181,37,'white',162);
  const arrow=(x,y,a)=>{
   g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-28);g.lineTo(22,12);g.lineTo(-22,12);g.closePath();g.fillStyle='white';g.fill();g.restore()
  };
  rect(248,123,16,244,'#fff');rect(73,249,366,16,'#fff');
  arrow(256,123,0);arrow(76,257,-1.571);arrow(436,257,1.571);
  for(const [x,y,t]of [[315,130,num],[107,320,side],[405,320,side]]){
   g.beginPath();g.moveTo(x-40,y-24);g.lineTo(x+40,y-24);g.quadraticCurveTo(x+18,y+59,x,y+34);g.quadraticCurveTo(x-16,y+54,x-40,y-24);g.closePath();g.stroke();type(t,x,y,29,'white',64)
  }
  g.restore()
 }
 sign(0,'丸　岡','福井市街','勝　山','8','416');sign(1,'鯖　江','勝　山','福井市街','8','416');
 sign(2,'勝　山','丸　岡','鯖　江','416','8');sign(3,'福井市街','鯖　江','丸　岡','416','8');
 const board=(x,z,u,v,t,w)=>{
  const h=H(x,z),b=gbf('plain',x,z),px=x+v*w,pz=z-u*w;
  obox(b,px,pz,u,v,.29,.29,h-.3,h+8.68,grey,1);
  for(const j of [5.91,8.02])obox(b,(px+x)/2,(pz+z)/2,u,v,.14,w+.6,h+j,h+j+.16,grey,1);
  obox(b,x,z,u,v,.18,4.24,h+5.14,h+8.56,grey,1);
  face(x-u*.108,z-v*.108,h+6.85,-u,-v,4.2,3.4,t*512+1,1,510,414)
 };
 board(2094.6,-2513.8,.34,-.94,0,4.64);board(2168,-2690,-.326,.945,1,4.66);
 board(2030,-2597,.998,-.066,2,5.6);board(2235,-2604,-.998,.066,3,5.6);
 // 国道を挟む店舗。西面の長い曲面ガラスと上部の縦壁。
 const a=west(0),b=west(Math.hypot(3.5,51.4)),L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
 const pos=west,Y=H(...pos(23)),G=gbf('plain',...a);
 const box=(d,t,w,l,y,h,col)=>obox(G,...pos(d,t),u,v,w,l,Y+y,Y+y+h,col,1);
 box(L/2,.124,L,.26,0,19.6,ivory);
 for(const j of [3.3,L-3.3]){
  box(j,.56,6.63,1.21,7.4,12.31,ivory);
  for(let i=0;i<16;i++)box(j,1.18,6.61,.035,8+i*.745,.041,lin(186,178,161));
  for(let i=-3;i<=3;i++)box(j+i*.85,1.18,.028,.036,8.2,11.4,lin(177,167,154))
 }
 for(let i=0;i<16;i++){
  const pt=j=>pos(6.4+(L-12.8)*j/16,.85+2.04*Math.sin(Math.PI*j/16));
  const m=pt(i),n=pt(i+1);
  wall('gls',n,m,Y+6.8,Y+13.4,lin(94,131,159),{sd:47,fl:3});
  obox(G,...m,u,v,.11,.21,Y+7.2,Y+13.4,grey);
  if(i%4===0)box(6.5+i*(L-13)/16,1.79,.4,3.45,13.4,6.32,sand)
 }
 box(L-6.5,1.79,.4,3.45,13.4,6.32,sand);
 box(L/2,1.8,L-12.5,3.59,19.62,.4,ivory);
 box(L/2,1.57,L,3.09,6.42,2.84,sand);
 box(L/2,1.65,L+.1,3.16,9.22,.19,dark);
 for(let i=0;i<16;i++){const d=(i+.5)*L/16;
  box(d,3.15,2.41,.08,6.8,2.13,lin(132,106,90));box(d,3.21,2.28,.08,6.9,1.95,sand);
  if(i>4&&i<10){
   const lamp=L/2+(i-7)*2.33;
   box(lamp,3.49,1.19,.85,6.74,3.33,grey);
   for(let k=0;k<9;k++)box(lamp,3.946,1.16,.07,6.94+k*.35,.12,ivory)
  }
 }
 for(let i=0;i<12;i++){
  const d=i*L/12;
  box(d+.41,1.55,.82,3.12,0,6.5,sand);
  const A=pos(d+.82,1.31),B=pos(d+L/12,1.31);
  wall('gls',B,A,Y,Y+6.48,lin(73,86,93),{fl:1,sd:17})
 }
 box(L-.4,1.68,.81,3,0,6.5,sand);
 type('USA',255,536,151,'#601524',469,true);type('USA',249,527,151,'#d32c3b',469,true);
 for(const j of [3.3,L-3.3]){const [x,z]=pos(j,1.24);face(x,z,Y+18.06,-v,u,6,2.4,0,430,512,216)}
 // 正面の庇と風除室、歩行帯、車止め、駐車ます
 for(let j of [L*.25,L*.75]){
   box(j,2.48,7.9,3.96,4.27,.41,dark);box(j,4.5,7.94,.11,4.33,.24,ivory);
   for(let k=-2;k<=2;k++)box(j+k*1.42,1.4,.1,.18,.05,4.17,grey);
   box(j,1.42,5.7,.07,1.14,.12,ivory)
 }
 EM.lot=RM.asph;EM.bay=RM.line;
 const asphalt=gbf('lot',...a),line=gbf('bay',...a);
 function lay(d,t,w,h,color=null){
   const P=(i,j)=>{const [x,z]=pos(i,j);return [x,H(x,z)+(color?.085:.036),z]};
   quad(color?line:asphalt,[P(d,t),P(d+w,t),P(d+w,t+h),P(d,t+h)],color||[.91,.91,.91],[[0,0],[w,0],[w,h],[0,h]])
 }
 const white=lin(232,230,212);
 for(let i=0;i<30;i++)for(let j=0;j<42;j++)lay(-2+2*i,3+2*j,2,2);
 for(let i=0;i<6;i++){
  const d=2+i*9.72;
  for(let j=0;j<=25;j++){
   const t=18.175+j*2.65;lay(d,t,5,.092,white);
   if(j===25)continue;
   const [x,z]=pos(d+(i%2?.65:4.35),t+1.32),y=H(x,z);
   obox(G,x,z,u,v,.17,1.44,y+.04,y+.18,grey)
  }
 }
 for(let j of [L*.25,L*.75])for(let t=4;t<16;t+=1.18)lay(j-1.7,t,3.4,.56,white);
 for(let i=0;i<13;i++)lay(i*4,6.88,4,.14,white);
 // 店名は地図にあるものを採用。細かな仕上げは推定。
 const shop=(code,s,x,z,nx,nz,w,y,c,fg)=>{
  const col=code%2*768+512,row=416+Math.floor(code/2)*152;
  rect(col,row,768,152,c);type(s,col+384,row+76,84,fg,714);
  const o=gbf('plain',x,z),h=H(x,z)+y;
  obox(o,x,z,nz,-nx,w,.58,h-w*.10,h+w*.10,grey,1);
  face(x+nx*.31,z+nz*.31,h,nx,nz,w,.195*w,col+2,row+2,764,148);
  obox(o,x+nx*.49,z+nz*.49,nz,-nx,w+2,1.52,h-w*.1-.26,h-w*.10,ivory,1)
 };
 shop(0,'ヤマキシ',1521,-2520.3,.076,-.997,20,6.27,'#f7d915','#b31a18');
 shop(1,'トヨタカローラ福井',1576,-2585.95,-.015,1,14,5.74,'#e3621a','#ffffff');
 shop(2,'近新家具',1790,-2699.1,-.057,.998,17,12.1,'#134891','#ffffff');
 shop(3,'Audi 福井',2079.75,-2516.2,.945,.323,10,5.5,'#fbfbfb','#ad1023');
 shop(4,'福井トヨタ 東店',2107.1,-2414,-1,0,11,8.4,'#b41f2e','#ffffff');
 // 道路から見えるガラス面と玄関。外周の実測点に合わせる
 function frontage(x,z,X,Z,height,accent,door){
  const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len,n= Math.ceil(len/2.3)
  const p=(t,d)=>[x+dx*t+dz*d,z+dz*t-dx*d],y=H(...p(len/2,0))
  const block=(t,d,w,l,b,h,col,key='plain')=>obox(gbf(key,x,z),...p(t,d),dx,dz,w,l,y+b,y+b+h,col,1)
  wall('gls',p(.06,.12),p(len-.06,.12),y-.32,y+height,lin(183,210,216),{fl:1,sd:27})
  for(let i=0;i<=n;i++)block(i*len/n,.24,i%4?.085:.24,.31,-.3,height+.3,grey)
  for(let h of [.14,1.1,height-.93])block(len/2,.24,len,.19,h,.075,ivory)
  block(len/2,.34,len,.77,height,.66,accent)
  block(len/2,.44,len,.88,height+.66,.11,grey)
  if(door){
   block(door,.92,6.2,2.22,3.42,.32,dark)
   block(door,2.04,6.2,.1,3.44,.26,accent)
   block(door,1.82,5.84,.12,3.38,.04,ivory,'strip')
   for(let s of [-1,1]){
    block(door+s*2.8,1.68,.18,.18,-.15,3.6,grey)
    block(door+s*.32,.41,.05,.14,.82,.82,ivory)
   }
  }
 }
 frontage(1585,-2586.1,1568.6,-2586.4,4.25,lin(211,83,31),8)
 frontage(1497.4,-2521.4,1544.9,-2517.8,4.38,lin(244,179,25),23)
 frontage(1797.3,-2699.3,1778.8,-2700.4,4.65,lin(32,68,131),9)
 frontage(2082.5,-2522.9,2077.2,-2508.6,4.2,grey,7)
 frontage(2110.5,-2431.8,2121.3,-2431.6,5,lin(18,104,82),5)
 frontage(2110.2,-2423.6,2110.5,-2431.8,5,lin(18,104,82),0)
 // 進入路を横切らないよう駐車区画の端に集約
 rect(0,708,512,145,'#17458a');type('Ｐ  駐車場',256,781,87,'white',458)
 rect(0,866,512,148,'#8b2028');type('入 口',256,940,82,'white',450)
 rect(512,874,768,146,'#92202c');type('U S A　開発店',896,945,96,'#fff6db',708,true)
 for(const j of [L*.25,L*.75]){
  const [x,z]=pos(j,4.59)
  face(x,z,Y+4.01,-v,u,5.8,1.06,514,876,764,142)
  box(j,4.52,5.94,.11,3.43,1.11,dark)
  for(let s of [-1,1]){
   box(j+s*3.51,3.66,.24,.3,.04,4.3,grey)
   box(j+s*2.28,2.07,.25,.31,.2,3.37,ivory)
  }
 }
 for(const j of [1,L-1]){
  const [x,z]=pos(j,16.95),y=H(x,z)
  obox(G,x,z,u,v,.38,.42,y-.36,y+7.5,grey)
  obox(G,x,z,u,v,.39,5.4,y+4.25,y+7.7,dark,1)
  for(const s of [-1,1]){
   face(x+s*u*.22,z+s*v*.22,y+6.86,s*u,s*v,5.26,1.48,2,710,508,141)
   face(x+s*u*.22,z+s*v*.22,y+5.16,s*u,s*v,5.26,1.48,2,868,508,144)
  }
 }
 for(let i=0;i<6;i++){
  for(let t of [20,47,78]){
   const [x,z]=pos(2+i*9.72+(i%2?.12:4.88),t),h=H(x,z)
   if(i%2)continue
   obox(G,x,z,u,v,.16,.16,h,h+6.1,grey)
   obox(G,x,z,u,v,1.92,.4,h+6,h+6.2,dark,1)
   obox(gbf('strip',x,z),x,z,u,v,1.8,.34,h+5.93,h+6,ivory,1)
  }
 }
 const map=ato(tex(atlas,true,false)),mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xfff8e8,emissiveIntensity:0,roughness:.65,alphaTest:.4});
 S.signM.push(mat);
 for(const [x,z,p]of plates){const m=new T.Mesh(p,mat);m.receiveShadow=true;scene.add(m);S.lod.push([m,x,z,390])}
 // 橋脚は下の車道・線路と重ならない位置を選ぶ。
 for(const r of S.roads)if(r.fly){
  for(let d=36;d<r.L.at(-1)-32;d+=31){
   let placed=false;
   for(const f of [0,-4,4,-8,8]){
    const t=d+f,j=r.L.findIndex(l=>l>=t),a=r.p[j-1],b=r.p[j],l=r.L[j]-r.L[j-1],dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
    const x=a[0]+dx*(t-r.L[j-1]),z=a[1]+dz*(t-r.L[j-1]),h=r.yf(t),low=H(x,z);
    if(S.rg.at(x,z).some(q=>!q.r.fly&&near(q,x,z)[0]<q.r.w/2+1.86))continue;
    if(S.rails.some(q=>q.p.some(([X,Z])=>Math.hypot(x-X,z-Z)<6)))continue;
    if(h-low<1.8)continue;
    const g=gbf('plain',x,z);
    obox(g,x,z,dx,dz,1.68,2.42,low-.5,h-1.42,lin(151,150,142),1);
    obox(g,x,z,dx,dz,2.12,6.95,h-1.63,h-.89,lin(135,136,131),1);
    obox(g,x,z,dx,dz,1.92,2.7,low-.1,low+.42,grey,1);placed=true;break
   }
  }
 }
}