// 敦賀 -3_9 の両商業施設。指定ポリゴンをそのまま用い、壁を左から右へたどる。
// 高さ、屋上設備、窓、入口の詳細は航空写真と外観から推定。駐車車両は地図の担当。
import {shop} from './tsuruga-shopkit.js'
export function mall(T,H,info,p,al){
 const q=shop(T,H),{R,g,e,word,win,sign,frame}=q
 const [x,z]=info.原点,pts=p.map(([a,b])=>[a-x,b-z])
 R(1990,840,48,48,'#ffda1b');q.K.yellow=[1992,842,2036,886]
 const y=q.base(pts)+.06,h=al?23:18.8
 const door=win(0,0,644,221,{nx:8,ny:2,fr:'#6a6e6c',on:.6})
 const pane=win(0,244,640,255,{nx:8,ny:3,fr:'#52667b'})
 let grad=g.createLinearGradient(0,510,0,938)
 grad.addColorStop(0,'#537999');grad.addColorStop(.51,'#7294ac');grad.addColorStop(.65,'#486a88');grad.addColorStop(1,'#243954')
 R(0,510,680,430,grad)
 for(let i=0;i<32;i++){const a=q.rnd()*675;R(a,775-q.rnd()*56,12+q.rnd()*42,142,'#162e4619')}
 for(let j=0;j<=13;j++)R(0,510+32.8*j,680,2,'#324966')
 for(let j=0;j<=10;j++)R(j*67.8,510,2,430,'#354c61')
 const glass=[0,511,679,938]
 const line=sign(702,605,1305,185,al?'アル・プラザ敦賀':'MEGA ドン・キホーテ',al?'#f1e8d6':'#211e23',al?'#147146':'#ffe336',137,.9)
 const park=sign(1460,810,495,106,'屋上駐車場　Ｐ','#303335','#f8f8f3',67,.51)
 const logo=[720,4,1296,580],side=[1310,4,1886,580]
 if(al){
  R(720,4,576,576,'#fffdf4');R(745,22,524,413,'#cc1024')
  function bird(x,y,c){
   g.save();g.translate(x,y);g.scale(.9,.9);g.fillStyle=c;g.beginPath()
   g.moveTo(0,40);g.bezierCurveTo(56,-35,141,9,161,59);g.bezierCurveTo(182,-8,235,-61,335,-41);g.bezierCurveTo(291,-15,292,66,275,93);g.lineTo(370,107);g.bezierCurveTo(273,214,119,209,78,94);g.quadraticCurveTo(63,42,0,40);g.fill()
   g.fillStyle='#294333';g.beginPath();g.arc(71,34,6,0,7);g.fill();g.restore()
  }
  bird(756,120,'#118a52');bird(899,203,'#fff')
  word('HEIWADO',1008,504,93,'#008c59',{w:515})
  R(1310,4,576,576,'#fffdf4')
  for(let j of [0,1]){
   g.beginPath();g.moveTo(1348+j*71,397);g.lineTo(1495+j*71,81);g.lineTo(1546+j*71,81);g.lineTo(1546+j*71,331-j*77);g.lineTo(1790+j*46,331-j*77);g.lineTo(1790+j*46,397-j*77);g.lineTo(1495+j*71,397-j*77);g.lineTo(1495+j*71,205);g.lineTo(1405+j*71,397);g.fillStyle='#078057';g.fill()
  }
  word('AL.PLAZA',1598,494,100,'#008556',{w:537})
 }else{
  R(720,4,576,576,'#17171e');word('MEGA',1008,171,164,'#ffda16',{w:530})
  word('ドン・キホーテ',1008,315,95,'#ffdd15',{w:546})
  word('ＵＮＹ',1008,462,101,'#ffffff')
  R(1310,4,576,576,'#ffe124');word('UNY',1598,285,228,'#191716',{w:528})
  word('敦賀店',1598,459,78,'#231f20')
 }
 e.globalAlpha=.83;e.drawImage(g.canvas,720,4,1166,576,720,4,1166,576);e.globalAlpha=1
 const world=frame(0,0,1,0,y)
 for(let f of T.ShapeUtils.triangulateShape(pts.map(t=>new T.Vector2(...t)),[])){
  const v=f.map(i=>[pts[i][0],h,-pts[i][1]])
  world.quad([...v,v[2]],[0,1,0],'gr')
 }
 for(let j=0;j<pts.length;j++){
  let [X,Z]=pts[j],[A,B]=pts[(j+1)%pts.length]
  const w=Math.hypot(X-A,Z-B),F=frame(A,B,(X-A)/w,(Z-B)/w,y),{box}=F,b=F.block(0,0,w,1)
  const front=al?[6,7,8].includes(j):[0,1,2,5].includes(j)
  b.face(0,0,w,-2,h,0,al?'be':'iv')
  box(0,w,-.16,.28,h-.21,h+.96,al?'be':'rd')
  box(0,w,-.24,.27,h+.94,h+1.04,'co')
  if(w<5)continue
  if(!al){
   b.slab(0,0,w,4.35,9.62,.23,'co')
   box(0,w,-.35,.22,4.14,4.39,'yellow')
   for(let j=0;j<16;j++)box(0,w,-.25,.03,4.55+j*.31,4.62+j*.31,'gr')
  }else{
   for(let i=0;i<6;i++)box(0,w,-.09,.05,4+i*3.55,4.15+i*3.55,'st')
  }
  const n=Math.max(1,Math.round(w/7.5))
  for(let i=0;i<n;i++){
   let a=w*i/n,l=w/n
   if(front)b.face(0,a+.14,a+l-.14,.22,3.92,.075,door,1)
   box(a,a+.31,-.28,.13,-.51,4.18,al?'iv':'gr')
   if(al){
    if(i%3===1||i%7===0)for(let h of [6,10.1,14.2,18.3])b.face(0,a+.74,a+l-.72,h,h+1.86,.11,pane,1)
   }else{
    for(let v of [11.55,15.6]){
     if((i===0||i===n-1)&&n>3)continue
     b.face(0,a+.12,a+l-.12,v,v+1.65,.07,'co')
     box(a+.11,a+l-.11,-.15,.1,v-.1,v+.12,'al')
    }
   }
  }
  if(al&&front){
   const width=j===7?w:j===6?20:9,a=j===6?0:w-width
   b.face(0,a,a+width,4.1,22.94,.44,glass,1)
   for(let i=0;i<=4;i++)box(a+width*i/4-.08,a+width*i/4+.08,-.5,-.1,4,23,'al')
   box(a,a+width,-1.75,.08,3.86,4.18,'iv')
  }
  if(front&&w>31){
   const center=al?w*.59:w*.5
   box(center-8,center+8,-2.14,.06,3.73,4.05,al?'be':'co')
   b.face(0,center-8,center+8,al?4.52:5.76,al?6.6:8.47,.51,line)
   for(let s of [-1,1])box(center+s*7.4-.17,center+s*7.4+.17,-1.92,-1.58,-.59,3.76,'al')
   if(!al){
    box(center-9.9,center-6.9,-.68,.15,0,15.6,'bk')
    b.face(0,center-9.9,center-6.9,12.6,15.58,.71,logo)
    b.face(0,center-9.9,center-6.9,10.95,11.66,.71,park)
   }
  }
 }
 const [u,v,W]=al?[15,12,13]:[11,-30,10]
 const deck=frame(u,v,al?.9915:.966,al?.13:.258,y),top=deck.block(0,0,W,W)
 deck.box(0,W,0,W,h,h+W,al?'be':'iv')
 for(let j=0;j<4;j++)top.face(j,.47,W-.47,h+.48,h+W-.48,.023,j%2?side:logo)
 for(let i=0;i<4;i++)world.box(-13+i*5,-9+i*5,-2,7,h,h+2.2,'al')
 if(!al){
  for(let i=-5;i<5;i++)for(let a of [-1,1])world.box(-29+5*i*.26+27,-29+5*i*.26+35,i*4*a+24*a,i*4*a+24*a+.12,h+.02,h+.06,'wh')
 }
 return q.finish()
}