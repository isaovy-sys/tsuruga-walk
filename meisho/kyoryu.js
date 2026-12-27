import {kit} from './maruoka.js'
export function kyoryu(T){
 const {box,cyl,quad,beam,add,done}=kit(T,'福井県立恐竜博物館')
 const silver=0xc2cfdb,glass=0x345668,white=0xd6dcdf
 function egg(x,z,r,y,h){
  cyl(x,0,z,r,4,white,r,72)
  add(new T.SphereGeometry(1,72,30,0,Math.PI*2,0,Math.PI/2).scale(r,h,r*.91).translate(x,y,z),silver,'metal')
  for(let j=0;j<24;j++){
   const t=j*Math.PI/50
   add(new T.TorusGeometry(r*Math.cos(t),.055,4,72).rotateX(Math.PI/2).scale(1,1,.91).translate(x,y+h*Math.sin(t),z),0x8193a0,'metal')
  }
  for(let j=0;j<36;j++){
   const a=j*Math.PI/18,p=t=>[x+r*Math.cos(a)*Math.cos(t),y+h*Math.sin(t),z+.91*r*Math.sin(a)*Math.cos(t)]
   for(let k=0;k<12;k++)beam(p(k*Math.PI/24),p((k+1)*Math.PI/24),.074,.074,0x7f95a8,'metal')
  }
 }
 egg(-27,-10,31,2,35.5)
 egg(42,10,14,6,10)
 cyl(42,2,10,14,8,white,14,64)
 // 弧を描くガラスの回廊、緑化屋根
 const P=(t,y,e)=>[t*53,y,20-9*Math.sin(t*3.2)+e]
 for(let j=0;j<80;j++){
  const t=j/40-1,u=t+.025
  for(const [a,b,c,m] of [[-2,.6,white],[.6,5.3,glass,'glass'],[5.3,7,white]]){
   quad(P(t,a,0),P(u,a,0),P(u,b,0),P(t,b,0),c,m)
   quad(P(u,a,-21),P(t,a,-21),P(t,b,-21),P(u,b,-21),white)
  }
  beam(P(t,0,.1),P(t,5.4,.1),.12,.18,silver)
  quad(P(t,7,0),P(u,7,0),P(u,7,-21),P(t,7,-21),0x748454)
  for(const e of [0,-21])beam(P(t,7,e),P(u,7,e),.36,.39,white)
 }
 for(const t of [-1,1])quad(P(t,-2,0),P(t,7,0),P(t,7,-21),P(t,-2,-21),white)
 box(-19,2.45,28,17,5,9,glass,'glass')
 cyl(-19,5.2,34,9,.48,silver,9,48,'metal')
 for(const x of [-25,-13])cyl(x,2.5,36,.17,5,white)
 // ドーム前の立ち上がり。底を -2m にそろえる。
 for(const s of [-1,1]){
  const x=-26+s*.62
  quad([x,-2,23],[x,7,23],[x,30,6],[x,-2,6],silver,'metal')
 }
 quad([-26.62,7,23],[-25.38,7,23],[-25.38,30,6],[-26.62,30,6],silver,'metal')
 box(-26,2.5,23,1.24,9,.14,silver,'metal')
 return done()
}