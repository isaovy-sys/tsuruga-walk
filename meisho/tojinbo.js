import {kit} from './maruoka.js'
export function tojinbo(T){
 const k=kit(T,'東尋坊タワー'),{box,faces,quad,beam}=k
 const white=0xc7c7bd,blue=0x253344,glass=0x436075
 box(0,3,0,37,10,29,white)
 faces(0,0,37,29,(l,B)=>{
  for(const y of [1.9,5.75]){
   B(0,y,.09,l,2.93,.16,glass,'glass')
   for(let j=0;j<20;j++)B((j/20-.5)*l,y,.21,.095,3,.15,white)
   B(0,y+1.61,.5,l+1.3,.31,1.23,white)
  }
  for(let i=0;i<=16;i++)B((i/16-.5)*l,8.5,0,.068,1,.068,blue)
  B(0,9,0,l,.07,.07,blue)
 })
 faces(0,0,10,10,(l,B,P)=>{
  const p=(s,y,e=0)=>P(s*(5-(y-8)*.044),y,-(y-8)*.044+e)
  quad(p(-1,8),p(1,8),p(1,49),p(-1,49),0xb2b3b2)
  for(const s of [-1,1]){
   beam(p(s,8),p(s,49),.42,.42,blue)
   for(let j=0;j<11;j++)B(s*1.75,10+j*3.55,.03-(2+j*3.55)*.044,.36,.69,.12,blue)
  }
 })
 box(0,52,0,17,7.8,17,0xb99b8c)
 faces(0,0,17,17,(l,B)=>{
  for(const y of [49,52.7,55.8])B(0,y,.12,l+.4,.24,.36,blue)
  B(0,54.17,.1,l,2.15,.14,glass,'glass')
  for(let j=0;j<=12;j++)B((j/12-.5)*l,52.26,.23,.14,7.2,.22,white)
  for(let j=-3;j<=3;j++)B(j*2.39,48,-2.4,.34,.4,5,blue)
 })
 box(0,56.36,0,5,1,6,white)
 k.cyl(0,59,0,.078,6,blue)
 return k.done()
}