// 福井県観光連盟 https://www.fuku-e.com/feature/detail_191.html 一乗谷・朝倉館跡の唐門。
// 全寸法、背面の金物、屋根曲線と紋様の細部は外観写真から推定。門の中央を開口。
import {kit} from './maruoka.js'
export function ichijodaniMon(T){
 const k=kit(T,'一乗谷朝倉氏遺跡 唐門'),{box,cyl,quad,beam,sides}=k
 const oak=0x786049,dark=0x42372b,cap=0x46433d,iron=0x322f29,light=0x967757
 const profile=(x,z)=>3.47+1.35*Math.exp(-.445*x*x)+.09*(x/3.54)**6+.36*(1-(z/1.68)**2)
 for(let i=-36;i<36;i++){
  const p=(u,z,h=0)=>[u*.1,profile(u*.1,z)+h,z]
  for(let j=-9;j<9;j++){
   let a=j*.19,b=a+.19
   quad(p(i,a),p(i+1,a),p(i+1,b),p(i,b),j%3?cap:0x514c43)
   quad(p(i,a,-.27),p(i,b,-.27),p(i+1,b,-.27),p(i+1,a,-.27),dark)
  }
  for(let s of sides){
   let z=s*1.71
   for(const [h,r,c]of [[.01,.079,cap],[-.12,.18,0x695442],[-.26,.092,oak],[-.342,.064,dark]])
    beam(p(i,z,h),p(i+1,z,h),r,r,c)
   if(i%3===0)beam(p(i,0,-.27),p(i,z,-.38),.087,.09,oak)
   if(Math.abs(i)<25)quad(p(i,s*1.21,-.16),p(i+1,s*1.21,-.16),[(i+1)*.1,3.14,s*1.21],[i*.1,3.14,s*1.21],i%2?oak:light)
  }
 }
 for(let s of sides){
  for(let x of [1.28,2.81]){
   box(s*x,-.945,0,.61,2.11,2.86,0x858077)
   for(let t of sides){
    box(s*x,1.67,t*1.05,.248,3.26,.253,oak)
    for(let y of [.28,2.62,2.97])box(s*x,y,t*1.05,.266,.146,.272,iron)
    for(let j=0;j<3;j++)box(s*x,3.03+j*.16,t*1.07,.44+j*.17,.144,.55+j*.19,dark)
   }
   box(s*x,3.09,0,.232,.27,3.17,oak)
  }
  for(let j=0;j<11;j++)box(s*(1.43+j*.12),1.44,0,.115,2.61,.155,j%3?oak:light)
  for(let y of [.41,1.56,2.49])box(s*2.03,y,0,1.56,.145,.24,dark)
  for(let t of sides){
   for(let j=0;j<17;j++)box(s*(1.4+j*.079),1.56,t*1.048,.043,2.73,.095,oak)
   for(let y of [.29,1.64,2.63])box(s*2.03,y,t*1.05,1.53,.107,.17,dark)
  }
  for(let y of [2.86,3.15])box(0,y,1.14*s,6.62,.2,.24,oak)
  for(let i=-11;i<=11;i++)box(i*.109,3.49,s*1.31,.051,.56,.085,dark)
  box(0,3.79,s*1.28,2.54,.075,.138,dark)
  for(let j=0;j<3;j++){
   const x=(j-1)*.55,y=4.13-.17*Math.abs(j-1)
   k.add(new T.CylinderGeometry(.164,.164,.07,20).rotateX(Math.PI/2).translate(x,y,s*1.28),iron,'metal')
   for(let q=0;q<5;q++)k.add(new T.SphereGeometry(.047,8,5).translate(x+.076*Math.cos(q*1.257),y+.076*Math.sin(q*1.257),s*1.32),light)
  }
  for(let i=-9;i<9;i++){
   let a=i*.19,b=a+.19
   beam([s*3.57,profile(3.57,a)-.15,a],[s*3.57,profile(3.57,b)-.15,b],.31,.11,cap)
  }
 }
 return k.done()
}