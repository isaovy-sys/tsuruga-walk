import {shop} from './tsuruga-shopkit.js'
// 地図の外周と公式外観写真からの推定。斜材は1本ずつ同じメッシュへ。
export function timber(T,H,x,z,tx,tz){
 const q=shop(T,H),f=q.frame(x,z,tx,tz,H(0,0)),{quad,box}=f
 function beam(a,b,c,d,v,t,k,depth=.18){
  const L=Math.hypot(c-a,d-b),dx=(b-d)*t/L/2,dy=(c-a)*t/L/2
  const p=[[a-dx,b-dy],[c-dx,d-dy],[c+dx,d+dy],[a+dx,b+dy]]
  for(let s of [-1,1])quad((s<0?p:[...p].reverse()).map(([X,Y])=>[X,Y,v+s*depth/2]),[0,0,s],k)
  p.forEach(([X,Y],i)=>{let [U,V]=p[(i+1)%4],l=Math.hypot(U-X,V-Y);quad([[X,Y,v-depth/2],[X,Y,v+depth/2],[U,V,v+depth/2],[U,V,v-depth/2]],[(V-Y)/l,(X-U)/l,0],k)})
 }
 const paint=(i,c)=>{q.R(50*i,880,48,48,c);return [50*i+1,881,50*i+47,927]}
 return {...q,...f,beam,paint}
}
export function dynam(T,H,awara){
 const w=awara?53.65:29.23,d=awara?23.45:50.4
 const q=awara?timber(T,H,-8.9,-29.7,-.082,.99663):timber(T,H,-25.13,-14.86,-.01,.99995)
 const {box,block,beam,sign,win,gable,paint}=q
 const wood=paint(1,'#a15c39'),pine=paint(2,'#c38353'),green=paint(3,awara?'#488d78':'#486f71'),rim=paint(4,awara?'#e3bd4c':'#42878c')
 const title=sign(0,0,1220,210,'ダイナム',awara?'#478774':'#1b5263','#fffefa',181)
 const branch=sign(1230,0,800,210,awara?'ゆったり館':'福井丸岡店','#f6eed6','#955530',137)
 const pane=win(0,220,1190,400,{nx:7,ny:2,fr:'#605342',cur:.18,on:.37,t:6,b:6})
 const a=block(0,0,w,d)
 box(0,w,0,d,-1,6.15,awara?green:'be')
 a.ring(.01,.52,.18,'st');a.ring(5.68,6.14,.38,wood)

 gable(0,w,0,d,6.18,2.28,1.34,green,awara?green:'be',awara)
 for(const s of [0,1,2,3]){
  const l=a.len(s),end=awara?s%2:!(s%2),n=Math.round(l/5)
  a.slab(s,-1.38,l+1.38,5.76,6.14,1.44,rim)
  for(let i=0;i<=n;i++){
   let u=l*i/n
   a.slab(s,u-.13,u+.13,.2,5.96,.4,wood)
   if(i<n&&(s===0||awara&&end||!awara&&i%3===0))a.face(s,u+.18,u+l/n-.18,.66,3.96,.062,pane,1)
  }
  if(awara&&end){
   a.slab(s,1.2,l-1.2,.34,1.15,.16,pine)
   for(let j=0;j<=5;j++)a.slab(s,.2+(l-.65)*j/5,.45+(l-.65)*j/5,.05,6.03,.58,wood)
  }
  if(end)a.face(s,l*.29,l*.71,4.18,5.66,.46,title,1)
 }
 for(let i=0;i<=8;i++){
  let u=(i/8)*w
  box(u-.2,u+.2,-2.42,-2,-.5,5.69,wood);box(u-.31,u+.31,-2.55,-1.87,-.4,.61,'st')
  for(let s of [-1,1])if(i+s>=0&&i+s<=8)beam(u,3.39,u+s*Math.min(2.1,w/16),5.53,-2.18,.25,pine,.26)
 }
 box(-.51,w+.51,-2.57,-2,5.45,5.83,wood)
 if(!awara){
  gable(0,w,-2.36,.05,6.19,2.28,.52,green,green,false)
  for(let i=0;i<16;i++){
   const u=i*w/16,h=x=>6.17+2.28*(1-Math.abs(2*x/w-1))
   beam(u,h(u),u+w/16,h(u+w/16),-2.93,.33,rim,.35)
   beam(u,i%2?h(u):5.64,u+w/16,i%2?5.64:h(u+w/16),-2.4,.19,pine)
  }
 }else{
  box(-.5,w+.5,-2.76,.2,5.81,6.1,rim)
  const e=q.frame(-8.9+d*.99663,-29.7+d*.082,-.99663,-.082,H(0,0))
  for(let j=0;j<=4;j++){
   const x=.35+(d-.7)*j/4
   e.box(x-.16,x+.16,-1.34,-1.01,-.18,5.95,wood)
   if(j<4)e.box(x,x+(d-.7)/4,-1.22,-1.03,5.61,5.93,wood)
  }
  for(let j=0;j<2;j++)e.quad([[j*d/2,j?8.42:6.13,-1.53],[(j+1)*d/2,j?6.13:8.42,-1.53],[(j+1)*d/2,j?6.54:8.83,-1.53],[j*d/2,j?8.83:6.54,-1.53]],[0,0,-1],rim)
 }
 const u=w/2
 box(u-4.65,u+4.65,-1.4,-.05,.02,4.31,'dk')
 a.face(0,u-4.52,u+4.52,.08,3.98,1.42,pane,1)
 a.face(0,u-5,u+5,4.14,5.66,2.64,title,1)
 a.face(0,u-2.3,u+2.3,3.17,4,1.49,branch,1)
 for(let x of [-4.54,-1.67,0,1.67,4.54])box(u+x-.055,u+x+.055,-1.53,-1.4,0,3.1,'al')
 return q.finish()
}