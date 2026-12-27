// 福井県観光連盟 https://www.fuku-e.com/spot/detail_1468.html 朱塗り、全長224m。
// 幅と橋脚間隔・橋脚長・高欄は写真推定。橋中央の路面y=0、橋軸X。
import {kit} from './maruoka.js'
export function ojimabashi(T){
 const k=kit(T,'雄島橋'),{box,beam,cyl,sides}=k
 const red=0xb72d1b,top=0xe14b29,under=0x7c271d,pier=0x485351
 for(let j=0;j<16;j++){
  const x=-105+j*14
  box(x,-.16,0,13.992,.32,3.68,0x99928a)
  box(x-6.97,.002,0,.047,.007,3.64,0x494645)
  for(let s of sides){
   box(x,-.65,s*1.41,14,.72,.17,under)
   for(let y of [-.36,-1])box(x,y,1.41*s,14,.088,.48,red)
   for(let v of [.1,.47,1.05])box(x,v,1.78*s,14,v===.1?.22:.107,.158,v===1.05?top:red)
   for(let i=0;i<8;i++){
    let u=x-7+i*1.75
    box(u,.51,1.78*s,.14,1.18,.17,red)
    box(u,.13,1.78*s,.23,.25,.23,under)
    box(u,.98,1.78*s,.2,.09,.22,top)
    for(let t=1;t<=3;t++)box(u+t*.4375,.3,1.78*s,.066,.34,.078,red)
    box(u,-.66,1.51*s,.066,.64,.25,red)
   }
  }
  for(let i=-6;i<7;i+=3)box(x+i,-.63,0,.095,.5,2.84,under)
  if(!j)continue
  let u=x-7
  box(u,-1.18,0,.9,.44,3.94,0x797d76)
  for(let s of sides){
   cyl(u,-5.49,s*1.25,.342,8.3,pier,.342,12)
   for(let y of [-1.62,-4.27,-6.16])cyl(u,y,s*1.25,.38,.17,0x353e3d,.38,12)
   beam([u,-1.43,s*1.25],[u,-4.23,-s*1.25],.126,.145,pier)
  }
 }
 for(let a of sides)for(let b of sides){
  box(a*111.79,.58,b*1.76,.42,1.24,.42,red)
  box(a*111.79,1.23,b*1.76,.42,.086,.48,0x453d36,'metal')
  box(a*111.79,.73,b*1.76+.218*b,.21,.53,.035,0x403630,'metal')
 }
 return k.done()
}