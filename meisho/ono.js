import {kit} from './maruoka.js'
export function ono(T){
 const k=kit(T,'越前大野城'),{box,roof,hall,gable,stone,sides,rail}=k
 const tile=0x44484c,wood=0x584338
 stone(0,0,24,14,5.7,2)
 for(const [x,w,d,H]of [[-4,13,11,1],[7.55,7.6,7.5,.66]]){
  const y=5.7
  hall(x,y,0,w,d,6.83*H,wood,0xf1ede6,5,true)
  roof(x,y+6.8*H,0,w+2.1,d+2.1,4*H,w*.5,tile,.5)
  gable(x,y+6.7*H,d/2+.94,w*.68,3.3*H,wood)
  if(H===1){
   hall(x,14.6,0,8.5,6.8,3.54,wood,0xf6f0df,4)
   box(x,14.63,0,10.5,.25,8.6,wood)
   rail(x,14.71,0,10.2,8.4,wood)
   roof(x,18.1,0,11.4,9.8,3.27,5.7,tile,.62)
   for(const s of sides)k.beam([x+s*2.75,21.48,0],[x+s*3,22,0],.23,.31,tile)
  }
 }
 hall(3.1,5.7,0,2.5,4,3.1,wood,0xe9e4da,2,true)
 return k.done()
}