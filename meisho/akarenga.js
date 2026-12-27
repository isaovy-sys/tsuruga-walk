// 敦賀赤レンガ倉庫 https://www.fuku-e.com/spot/detail_1124.html 地図36×16m、長辺が正面。
// レンガは遠景視認用に大きく表現。扉の個数、梁間、裏側と高さは推定。
import {kit} from './maruoka.js'
export function akarenga(T){
 const k=kit(T,'敦賀赤レンガ倉庫'),{box,beam,quad,faces,sides}=k
 const brick=[0xac5437,0x904b38,0x9e462f,0xb96647,0x873e30,0xc17753],dark=0x522e28,stone=0xb9a990,iron=0x363635
 box(0,-.77,0,35.7,2.46,15.59,0x78746b)
 box(0,4,0,35.35,7.23,15.34,0xb79780)
 let seed=813
 const next=()=>brick[(seed=seed*16807%2147483647)%6]
 faces(0,0,35.35,15.34,(l,B,P,s,end)=>{
  function row(y,length,j){
   for(let x=-length/2;x<length/2-.01;){
    let b=Math.min(length/2,x+(x===-length/2&&j%2?.246:.492))
    quad(P(x,y,.021),P(b-.012,y,.021),P(b-.012,y+.195,.021),P(x,y+.195,.021),next())
    x=b
   }
  }
  for(let j=0;j<34;j++)row(.46+.21*j,l,j)
  for(let y of [.54,5.57,7.38])B(0,y,.09,l+.24,.18,.23,dark)
  for(let j=0;j<14;j++)for(let a of sides)B(a*(l/2-.28),.71+j*.484,.11,.56,.471,.24,brick[j%2])
  if(end){
   for(let j=0;j<17;j++)row(7.59+j*.21,l*(1-j/17),j)
   for(let a of sides){
    beam(P(a*l/2,7.48,.13),P(0,11.38,.13),.22,.22,dark)
    beam(P(a*2.3,7.51,.16),P(0,10.88,.16),.13,.14,iron)
   }
   B(0,8.78,.17,1.73,1.66,.21,iron)
   for(let i=0;i<9;i++)B(0,8.12+i*.164,.32,1.56,.06,.17,0x626567)
  }
  for(let u of end?[0]:[-9.82,9.82]){
   const w=end?3.48:3.04
   B(u,2.06,.13,w+.46,3.88,.24,dark)
   B(u,1.98,.275,w,3.84,.112,0x273134,'akari')
   for(let j=-2;j<=2;j++)B(u+j*w/4,1.95,.35,.08,3.8,.1,iron)
   for(let y of [.38,2.83,3.7])B(u,y,.35,w,.085,.12,iron)
   for(let a of sides){
    B(u+a*(w/2+.16),2,.28,.3,4,.28,0x99553b)
    B(u+a*(w/2+.16),.39,.33,.46,.78,.36,stone)
   }
   for(let j=-8;j<=8;j++){
    const p=(f,r)=>P(u+(w/2+.36+r)*Math.sin(f*.99),3.86+(.52+r)*Math.cos(f*1.54),.451)
    let a=(j-.468)/8.46,b=(j+.468)/8.46
    quad(p(a,0),p(b,0),p(b,.27),p(a,.27),j===0?stone:next())
   }
  }
  if(!end)for(let i of [-1,0,1]){
   B(i*14.6,2.38,.13,1.66,1.47,.2,0x2b3635,'akari')
   for(let j=-3;j<=3;j++)B(i*14.6+j*.24,2.38,.27,.055,1.48,.08,iron)
   B(i*14.6,1.6,.22,1.92,.14,.37,stone)
   B(i*14.6,3.2,.25,1.98,.2,.44,dark)
   B(i*14.6+1.58,3.88,.23,.14,7.56,.18,iron)
  }
 })
 for(let s of sides){
  quad([-18,11.47,0],[18,11.47,0],[18,7.58,8*s],[-18,7.58,8*s],0x394249)
  for(let i=-36;i<=36;i++)beam([i*.498,11.48,0],[i*.498,7.59,7.95*s],.055,.066,0x536069)
  box(0,7.57,s*7.91,36,.18,.17,iron)
 }
 box(0,11.49,0,36,.19,.3,0x454a4c)
 const o=k.done()
 for(const m of o.children)m.geometry.scale(.99,1,.977)
 return o
}