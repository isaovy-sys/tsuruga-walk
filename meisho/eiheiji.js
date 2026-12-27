import {kit} from './maruoka.js'
const wood=0x59402c,ebony=0x37271d,tile=0x484744,stone=0x96918a
function brackets(k,x,y,z){
 for(let i=0;i<3;i++){
  k.box(x,y+i*.18,z,.49+i*.37,.17,.5+i*.43,wood)
  for(const s of k.sides)k.box(x+s*(.28+i*.19),y+.11+i*.18,z,.23,.18,.45+i*.49,ebony)
 }
}
export function karamon(T){
 const k=kit(T,'永平寺 唐門'),{box,quad,beam,sides}=k
 box(0,-.82,0,8,2.36,5.5,stone)
 for(let i=0;i<3;i++)box(0,.06+i*.12,3.4-i*.28,5,.12+i*.24,.3,stone)
 for(const s of sides){
  for(const t of sides){
   box(2.35*s,2.34,t*1.33,.44,4,.44,wood)
   brackets(k,2.35*s,4.1,t*1.33)
  }
  box(1.18*s,2.19,0,2.31,3.66,.24,wood)
  for(let i=0;i<12;i++)box(s*(.11+i*.19),2.2,.13,.023,3.6,.04,ebony)
  for(const y of [.62,2,3.67])box(1.18*s,y,.18,2.31,.19,.055,ebony)
  for(let i=0;i<5;i++)box(s*(.19+.45*i),2,.22,.08,.08,.04,0xc2a561,'metal')
 }
 for(const t of sides){
  box(0,4.12,t*1.35,6.4,.4,.38,wood)
  for(let j=0;j<13;j++)brackets(k,(j-6)*.46,4.38,t*1.4)
 }
 // 唐破風の反曲と両端の厚い破風板
 const P=(i,z,offset=0)=>[i,5.27+1.6*Math.exp(-.52*i*i)+.29*(i/4)**4+offset,z]
 for(let j=0;j<64;j++){
  const x=-4+j/8,u=x+.125
  quad(P(x,3),P(u,3),P(u,-3),P(x,-3),tile)
  for(const s of sides){
   beam(P(x,s*3),P(u,s*3),.19,.2,ebony)
   beam(P(x,s*3,-.22),P(u,s*3,-.22),.19,.16,wood)
   quad([x*.78,4.8,s*1.65],[u*.78,4.8,s*1.65],P(u*.78,s*1.65),P(x*.78,s*1.65),wood)
  }
 }
 return k.done()
}
export function sanmon(T){
 const k=kit(T,'永平寺 山門'),{box,cyl,sides}=k
 box(0,-.88,0,22,2.24,11,stone)
 for(const z of [-4,0,4])for(const x of [-9,-5.4,-1.8,1.8,5.4,9]){
  cyl(x,.43,z,.61,.4,stone)
  cyl(x,3.25,z,.43,5.4,wood)
  brackets(k,x,5.59,z)
 }
 for(const s of sides){
  for(const y of [4.86,5.42,6.12])box(0,y,s*4,20,.34,.42,ebony)
  box(7.2*s,2.6,0,3.4,4.75,7.3,wood)
  for(let i=0;i<16;i++)box(s*(5.6+i*.21),2.63,3.87,.09,4.7,.16,ebony)
 }
 k.roof(0,6.3,0,24,14,3,12,tile,.66)
 box(0,8.16,0,20,.42,10,ebony)
 k.hall(0,8.24,0,16,7.4,4.4,wood,0xece2c9,5)
 k.rail(0,8.34,0,19.6,9.8,wood)
 for(const s of sides)for(let j=-5;j<=5;j++)brackets(k,j*1.56,12.17,3.88*s)
 k.roof(0,12.88,0,23,14.3,5,10,tile,.78)
 box(0,10.9,4.1,1.25,2.7,.16,0x201b16)
 return k.done()
}
export function hatto(T){
 const k=kit(T,'永平寺 法堂'),{box,sides,cyl}=k
 box(0,-.53,0,32,2.94,24,stone)
 k.hall(0,.94,0,26,18,7.9,wood,0xeadfcd,9)
 for(const s of sides)for(let i=-5;i<=5;i++){
  const x=i*2.86
  cyl(x,4.6,s*10.9,.26,7.5,wood)
  brackets(k,x,8.12,s*10.9)
 }
 k.rail(0,.94,0,31,23,wood,10)
 k.roof(0,8.92,0,36,27,9.5,14,tile,.97,22)
 for(let i=0;i<7;i++)box(0,.069*(i+1),15-i*.45,10,.138*(i+1),.47,stone)
 for(const s of sides){cyl(s*4.45,3.51,14,.21,5.12,wood);brackets(k,s*4.45,5.53,14)}
 k.roof(0,6,12,11,6,2,6,tile)
 return k.done()
}