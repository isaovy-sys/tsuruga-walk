// 敦賀駅西口＋駅西広場公園。既存の線路・東口・連絡通路は元の駅から継承。
// https://tsurugaeki-nishi.jp/shop/ の平面配置、航空写真と外観を参考。階高と区画の幅、店舗内は推定。
import {info as eki,keidai as base} from '../tate/tsuruga-eki.js'
import {shop} from './tsuruga-shopkit.js'
export const info={...eki,名前:'敦賀駅・オッタ',消す:[...eki.消す,[-158,22],[-142,45],[-108,24]],札:[...eki.札,[-158,22,35],[-142,45,24]],木:[[6,-8],[18,-8],[34,-8],[63,-8],[7,-28],[19,-28],[37,-28],[64,-28]].map(([u,v],i)=>[-141+(v-u)*Math.SQRT1_2,-10+(v+u)*Math.SQRT1_2,4.1+(i%3)*.48]),よける:[...eki.よける,[-149,15,14],[-173,37,13],[-130,34,15],[-158,58,12],[-176,-40,6],[-196,-20,6]]}
export function keidai(T,H){
 const o=base(T,H),q=shop(T,H),{frame,R,sign,win,g,word}=q
 const hotel=sign(0,0,1010,87,'❂ HOTEL','#38393a','#fcf2cf',70,.94,'Georgia,serif')
 const book=sign(0,99,610,99,'ち え な み き','#624535','#fff3cd',77)
 const guide=sign(0,210,604,79,'敦賀駅　｜　バスのりば','#28272a','#faf8eb',43)
 const gate=sign(0,300,610,80,'敦賀駅交流施設　オルパーク','#302f30','#eee8dc',42)
 const car=sign(0,394,602,78,'Ｐ  敦賀市駅前立体駐車場','#2e526e','#f7ffff',46)
 const glass=win(0,490,900,260,{nx:8,ny:2,fr:'#2b2b28',on:.82,cur:.05,t:6,b:5})
 const pane=win(0,760,613,185,{nx:6,ny:1,fr:'#2e3339',on:.52,cur:.5})
 const room=win(1015,0,588,484,{nx:4,ny:4,fr:'#535456',on:.51,cur:.48})
 R(1020,500,990,260,'#eeefea');word('JR',1140,617,143,'#1667ad',{font:'Arial',wt:900});word('敦 賀 駅',1598,591,145,'#262931');word('TSURUGA STATION',1598,710,54,'#3f4647',{ls:6})
 const jr=[1021,501,2008,759]
 R(1610,0,420,480,'#f5f1e8')
 g.strokeStyle='#d51b16';g.lineWidth=31;g.beginPath();g.arc(1816,124,51,0,Math.PI*2);g.stroke()
 g.beginPath();g.moveTo(1796,76);g.lineTo(1914,29);g.stroke()
 word('otta',1820,282,154,'#151416',{font:'Arial',ls:14});word('TSURUGA POLT SQUARE',1820,394,29,'#161616')
 const logo=[1612,2,2029,477]
 // 書架をガラス奥に並べる
 R(1020,775,1000,175,'#473428')
 for(let j=0;j<5;j++)for(let i=0;i<149;i++){
  const h=13+q.rnd()*15
  R(1021+i*6.67,807+j*34-h,6,h,['#c99f68','#876f57','#ece7c8','#90574c','#56747c'][Math.floor(q.rnd()*5)])
 }
 for(let i=0;i<12;i++)R(1020+i*85,775,6,174,'#bc915e')
 const shelf=[1021,776,2019,949]
 const d=Math.SQRT1_2,y=H(-157,8),F=frame(-141,-10,-d,d,y),{box,block}=F
 // 駅西。駅に向く高層部と広場を囲む二層部
 box(0,70,0,21.4,-2,8.92,'st','rf')
 box(2,19,21,52,-2,8.92,'co','rf')
 const low=block(0,0,70,21.4)
 for(let i=0;i<10;i++){
  const u=i*7
  low.face(0,u+.14,u+6.9,.22,4.1,.05,glass,1)
  low.face(0,u+.14,u+6.9,4.75,8.68,.05,i>4?shelf:glass,1)
  for(let j=0;j<5;j++)box(u+j*1.4,u+j*1.4+.09,-.21,0,.13,8.9,'bk')
  if(i>3)for(let j=0;j<9;j++)box(u+j*.78,u+j*.78+.15,-.42,-.16,4.67,8.9,'br')
 }
 low.ring(8.75,9.1,.36,'co')
 low.face(3,.2,21.2,.34,8.6,.05,glass,1)
 low.face(3,8,11.5,4.6,8.55,.18,logo)
 low.face(0,44,54,3.74,5.24,3.64,book)
 const tower=(u,v,w,l,sides)=>{
  const a=block(u,v,w,l)
  box(u,u+w,v,v+l,8.86,33.1,'iv','gr')
  for(let s of sides){
   const len=s%2?l:w,n=Math.round(len/3.47),p=len/n
   for(let j=0;j<n;j++){
    let x=j*p+.5*p
    a.slab(s,x-.69,x+.69,9,32.85,.08,'co')
    for(let k=0;k<8;k++)a.face(s,x-.58,x+.58,9.4+2.9*k,11.5+2.9*k,.105,[1016+(j%4)*147,1+(k%4)*121,1161+(j%4)*147,120+(k%4)*121],1)
    a.slab(s,x+.71,x+.83,9,32.97,.19,'al')
   }
  }
  a.ring(32.84,33.28,.22,'co')
  return a
 }
 const top=tower(2,1,17,51,[0,1,2,3])
 tower(19,1,9,16,[0,1,2])
 top.face(3,24,50,31.56,33.72,.31,hotel)
 block(2,1,26,16).face(0,9,26,31.56,33.72,.33,hotel)
 box(7,13,16,37,33,34.74,'gr','al')
 for(let j=0;j<7;j++)box(8,12,17+j*2.8,19+j*2.8,34.7,35.02,'rf','co')
 for(let j=0;j<6;j++)block(2,21,17,31).face(3,.3+j*5,4.8+j*5,.3,7.6,.12,glass,1)
 box(-3.6,.2,0,21.5,3.46,3.84,'bk','al')
 for(let i=0;i<5;i++)box(-3.3,-3.08,1+i*4.9,1.21+i*4.9,-1,3.5,'co')
 // 立体駐車場。開放部と転落防止柵
 for(let i=0;i<=7;i++)for(let j=0;j<=4;j++)box(19+i*6,19.49+i*6,22+j*7.3,22.54+j*7.3,-1,12,'gr')
 for(let j=0;j<=4;j++){
  box(19,62,22,52,j*3-.22,j*3+.07,'al','gr')
  block(19,22,43,30).ring(j*3+.06,j*3+.91,.11,'rf')
 }
 box(57,62,22,28,-1,14,'iv')
 block(19,22,43,30).face(1,9,20,7.93,9.4,.22,car)
 // 芝生を横切る歩道脇の円形ベンチ
 const [px,pz]=F.P(51,-18),ph=H(px,pz)-y
 F.round(51,-18,[[3,ph-.2],[3,ph+.5],[2.5,ph+.51],[2.5,ph+.1]],48,'be')
 F.round(51,-18,[[3.05,ph+.5],[3.05,ph+.57],[2.47,ph+.57]],48,'gd')
 F.round(51,-18,[[2.48,ph+.46],[0,ph+.46]],48,[652,777,887,941])
 // 飲食棟、木の軒天、広場と中央の横断路
 R(650,775,240,170,'#80965e')
 for(let i=0;i<6000;i++)R(650+q.rnd()*238,776+q.rnd()*165,2,2,i%2?'#879f69':'#768e55')
 const lawn=[652,777,887,941]
 function paving(u,U,v,V,c,h){
  const pts=[[u,v],[U,v],[U,V],[u,V]].map(([a,b])=>{
   const [x,z]=F.P(a,b);return [a,H(x,z)-y+h,b]})
  F.quad(pts,[0,1,0],c)
 }
 for(let i=0;i<35;i++)for(let j=0;j<18;j++){
  const a=i*2,b=-36+j*2
  paving(a,a+2,b,b+2,a>=4&&a<68&&(a!==50||b>=-20&&b< -16)&&b>=-30&&b< -6?lawn:'st',.094)
 }
 for(const [u,U] of [[1,35],[38,66]]){
  box(u,U,-46,-36,-1.4,4.54,'iv','al')
  const B=block(u,-46,U-u,10)
  for(let j=0;j<3;j++){
   const p=(U-u)/3
   B.face(2,p*j+.2,p*(j+1)-.2,.2,3.53,.09,glass,1)
   B.face(0,p*j+.4,p*(j+1)-.4,.54,3.21,.09,pane,1)
   for(let r=0;r<3;r++)box(u+p*j+r*1.32,u+p*j+r*1.32+.15,-36,-35.7,0,3.62,'dk')
   box(u+p*j+4,u+p*j+8,-35.71,-34,2.54,2.76,['br','be','co'][j])
  }
  B.ring(4.2,4.79,.29,'co')
 }
 for(const v of [-36,-3.5]){
  box(0,69,v,v+3.5,3.45,3.85,'co','rf')
  for(let j=0;j<12;j++)box(j*6,j*6+.19,v+1.68,v+1.89,-1.1,3.54,'co')
  for(let j=0;j<12;j++)box(0,69,v+j*.29,v+j*.29+.22,3.4,3.46,'be')
 }
 box(-2,1,-35,0,3.45,3.85,'co','rf')
 for(let j=0;j<6;j++)box(-1.8,-1.57,-33+j*6,-32.8+j*6,-1,3.5,'co')
 box(2,2.38,-21,-18,-1,3.38,'iv')
 block(2,-21,.38,3).face(3,.03,2.97,.2,3.36,.015,logo)
 for(let u of [9,24,42,56])for(let v of [-31,-5]){
  let [x,z]=F.P(u,v),h=H(x,z)-y
  box(u,u+4,v,v+.7,h-.2,h+.43,'gr')
  for(let i=0;i<5;i++)box(u,u+4,v+i*.14,v+i*.14+.12,h+.43,h+.54,'gd')
 }
 for(let u of [8,17,26,44,52,60]){
  for(let j=0;j<2;j++){
   let b=u+j*2.6,v=-33,[x,z]=F.P(b,v),h=H(x,z)-y
   F.round(b,v,[[.19,h+.1],[.08,h+.18],[.08,h+.81],[.48,h+.82],[.48,h+.88],[0,h+.88]],12,'dk')
   for(let s of [-1,1]){
    box(b+s*.92-.22,b+s*.92+.22,v-.25,v+.25,h+.46,h+.52,'be')
    for(let a of [-1,1])box(b+s*.92-.035,b+s*.92+.035,v+a*.19-.03,v+a*.19+.03,h,h+.47,'co')
   }
  }
 }
 // 西口。オルパークの縦格子と入口、駅名の白い壁
 const sy=H(-110,0),S=frame(-71.7,-28.3,-.707,.707,sy+.12),B=S.block(0,0,51.8,16.6)
 S.box(-26,-8,2.45,3.35,4.52,9,'wh')
 S.block(-26,2.45,18,1).face(0,.17,17.83,4.63,8.86,.04,jr)
 S.box(-46,0,-.14,3.32,3.72,4.08,'co','al')
 for(let i=0;i<46;i+=3)S.box(-46+i,-45.85+i,2.66,3.15,-1,3.76,'gr')
 for(let i=0;i<51;i++)S.box(i,i+.09,-.18,0,9.6,10.36,'gr')
 for(let i of [0,30,50])for(let j=0;j<(i?6:13);j++)S.box(i+j*.43,i+j*.43+.19,-.45,.06,.1,10.42,'dk')
 for(let j=0;j<16;j++)S.box(33+j*1.1,33.12+j*1.1,-.34,.01,.22,9.72,'bk')
 for(let u of [7,15,23]){
  S.box(u,u+6,-1.38,0,.01,3.62,'bk')
  S.block(u,-1.38,6,1.5).face(0,.16,5.84,.1,3.02,.02,pane,1)
  S.box(u+2.93,u+3.07,-1.5,0,0,3.05,'al')
 }
 B.face(0,33,49,4,5.34,.43,gate)
 for(let i=0;i<15;i++)S.box(4,32,-6+i*.4,-5.8+i*.4,4.39,4.48,'be')
 for(const L of [[[-140,-90],[-90,-68],[-76,-53],[-74,-34]],[[-157,-57],[-146,-62],[-99,-18]],[[-99,-18],[-116,0],[-158,-42]]]){
  for(let i=1;i<L.length;i++){
   const a=L[i-1],b=L[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),Y=Math.max(H(...a),H(...b),sy-.3)
   const D=frame(...a,(b[0]-a[0])/l,(b[1]-a[1])/l,Y)
   for(let j=0;j<13;j++)D.box(.1,l-.1,-2.2+j*.35,-2.04+j*.35,3.6,3.69,j%3?'gd':'be')
   for(let u=3;u<l-3;u+=4.5)D.box(u,u+.1,-2.2,2.2,3.53,3.62,'co')
   if(l>30){
    D.box(8,8.14,-1.5,1.5,2.87,3.62,'bk')
    D.block(8,-1.5,.14,3).face(3,0,3,2.96,3.48,.01,guide)
   }
  }
 }
 o.add(...q.finish().children.slice())
 return o
}