import {kit} from './maruoka.js'
// 国指定文化財の桁行・梁間。正面は南。東側に土庇。
export function choryutei(T){
 const k=kit(T,'長流亭'),{box,faces,roof,sides}=k
 const wood=0x614533,board=0x8d7054,wall=0xd6d0b8
 box(0,-.94,0,11.1,2.12,10,0x777267)
 box(0,1.77,0,9.5,2.48,8.4,wall)
 faces(0,0,9.5,8.4,(l,B,P,s,end)=>{
  const n=end?4:5,a=l/n
  for(let j=0;j<=n;j++){
   const x=-l/2+j*a
   B(x,.25,.68,.16,.52,.16,wood)
   B(x,.1,.68,.32,.18,.31,0x8c8982)
   B(x,1.77,.045,.114,2.58,.14,wood)
   if(j===n)break
   const door=!end&&s===1&&j===2
   const shutter=end&&j===0||!end&&s===1&&j===4
   B(x+a/2,1.6,.073,a-.12,1.97,.064,shutter?wood:door?0x332923:0xb5ae94,shutter||door?undefined:'akari')
   for(let q=1;q<12;q++)B(x+a*q/12,1.6,.122,q===6?.068:.019,1.97,.042,shutter?board:wood)
   if(!shutter)for(let q=0;q<=8;q++)B(x+a/2,.63+q*.243,.125,a-.11,.021,.04,wood)
   for(let q=0;q<8;q++)B(x+a/2,.52,.06+q*.112,a-.008,.085,.106,board)
  }
  for(const y of [.48,.61,2.59,2.99])B(0,y,.055,l+.15,.103,.162,wood)
  for(let j=0;j<32;j++)B(l*(j/32-.5),3,.68,.057,.085,1.42,wood)
  B(0,2.94,1.31,l+2.67,.11,.1,wood)
 })
 for(const x of sides){
  for(const z of sides)box(x*5.4,.48,z*4.84,1.28,.1,1.23,board)
  box(x*1.28,1.57,5.97,.14,3.14,.14,wood)
  box(6.41,1.26,x*3.65,.12,2.52,.12,wood)
 }
 box(0,3.04,0,12.25,.14,11.1,wood)
 roof(0,3.16,0,12.52,11.38,2.94,1.88,0x79644e,.075,26)
 roof(0,2.85,5.52,3.64,2.61,.67,1.39,0x79644e,.055)
 k.quad([4.71,2.97,-4],[4.71,2.97,4],[6.68,2.51,4],[6.68,2.51,-4],0x6b5544)
 box(6.46,2.5,0,.17,.14,8,wood)
 box(0,.18,5.69,2.36,.23,1.29,0x989288)
 return k.done()
}