// 柴山潟の浮御堂 https://www.tabimati.net/spot/detail_238.html 公式写真参照、水面y=0。
// 浮台、渡り板、宝形屋根、細部の寸法は推定。岸までの連絡桟橋は地図側。
import {kit} from './maruoka.js'
export function ukimido(T){
 const k=kit(T,'柴山潟の浮御堂'),{box,cyl,beam,roof,faces,sides}=k
 const copper=0x577267,deep=0x423029,wood=0x803e29,l=0xa95e38,stone=0xadaaa0,steel=0x90999b
 box(0,-.61,0,10.68,2.78,8.2,0x435766)
 box(0,.87,0,10.94,.24,8.47,stone)
 for(let j=-20;j<=20;j++)box(0,1,j*.203,10.91,.035,.197,j%4?0xb9b6ae:stone)
 box(0,1.2,-.62,5.35,.37,5.35,0x88877f)
 box(0,1.44,-.62,5.18,.14,5.18,0xb5b3a5)
 for(let j=0;j<3;j++)box(0,1.055+j*.082,2.71-j*.26,2.76,.13+j*.157,.28,stone)
 faces(0,-.62,3.87,3.87,(w,B,P,s,t)=>{
  B(0,2.86,0,w,2.69,.18,deep)
  for(let j=-9;j<=9;j++)B(j*.195,2.7,.125,.18,2.36,.06,j%2?wood:0x723721)
  B(0,3.54,.17,3.51,.82,.086,0x291d19,'akari')
  for(let i=-17;i<=17;i++)B(i*.1,3.54,.244,.048,.82,.066,l)
  for(let a of sides){
   B(a*.85,2.73,.24,.11,2.48,.097,l)
   B(a*1.81,2.84,.25,.22,2.68,.24,wood)
   B(a*.17,2.45,.29,.09,.32,.06,0xc39b55,'metal')
  }
  for(let y of [1.61,3.1,3.99,4.24,4.47])B(0,y,.18,4.53,.144,.31,wood)
  for(let i=-8;i<=8;i++)beam(P(i*.282,4.58),P(i*.352,4.38+.14*(i/8)**4,.99),.102,.119,deep)
 })
 for(let s of sides)for(let t of sides){
  const x=s*2.32,z=t*2.32-.62
  cyl(x,2.82,z,.142,2.78,wood)
  cyl(x,1.62,z,.19,.22,deep)
  for(let j=0;j<3;j++)box(x,4.05+.161*j,z,.42+j*.26,.155,.46+j*.25,j===1?l:wood)
  cyl(x+s*.45,3.91,z+t*.45,.128,.4,0xffe1a1,.128,12,'akari')
  cyl(x+s*.45,4.17,z+t*.45,.22,.15,deep,.05)
 }
 roof(0,4.52,-.62,6.49,6.49,1.56,.04,copper,.384,16)
 for(let [y,r,h,R]of [[6.22,.32,.22,.22],[6.41,.17,.25,.12],[6.6,.23,.17,.16],[6.83,.154,.31,.017]])cyl(0,y,-.62,r,h,0xa18955,R,16,'metal')
 faces(0,0,10.48,8.02,(w,B,P,s,t)=>{
  const n=t?4:6
  for(let j=0;j<=n;j++){
   let u=w*(j/n-.5)
   if(!t&&s>0&&j===3)continue
   const [x,y,z]=P(u,1.47)
   cyl(x,y,z,.054,.96,steel,.054,8,'metal')
   box(x,1.93,z,.18,.16,.18,deep)
   if(j===n||(!t&&s>0&&j===2))continue
   for(let h of [1.49,1.84])for(let q=0;q<6;q++){
    const L=f=>P(u+w*f/n,h-.176*Math.sin(Math.PI*f))
    beam(L(q/6),L((q+1)/6),.024,.024,deep)
   }
  }
 })
 return k.done()
}