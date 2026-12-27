import {kit} from './maruoka.js'
export function jishodo(T){
 const k=kit(T,'大聖寺 時鐘堂'),{box,cyl,roof,faces,sides}=k
 const wood=0x51382b,trim=0x32271e,tile=0x50443f
 k.stone(0,0,4.14,4.14,2.32,.72)
 box(0,3.84,0,3.68,3.06,3.68,trim)
 faces(0,0,3.68,3.68,(l,B)=>{
  for(let j=0;j<26;j++)B((j-12.5)*l/26,3.81,.024,.131,2.96,.077,new T.Color(wood).multiplyScalar(.82+.25*Math.sin(j*8)))
  for(const x of [-1.79,0,1.79])B(x,3.83,.09,.11,3.08,.09,trim)
  for(const y of [2.39,5.08])B(0,y,.08,3.84,.12,.15,trim)
 })
 box(0,5.16,0,5.85,.12,5.85,trim)
 roof(0,5.27,0,6,6,1.47,.18,tile,.21)
 box(0,6.21,0,3.41,.24,3.41,trim)
 for(const s of sides)for(const t of sides){
  box(1.44*s,7.34,1.44*t,.23,2.45,.23,wood)
  for(let j=0;j<3;j++)box(1.44*s,8.23+j*.13,1.44*t,.36+j*.24,.14,.36+j*.24,wood)
 }
 faces(0,0,2.92,2.92,(l,B)=>{
  for(const x of [-.49,.49])B(x,7.37,0,.115,2.11,.13,wood)
  for(const y of [6.36,8.14,8.48])B(0,y,0,3.62,.145,.21,wood)
 })
 cyl(0,7.34,0,.62,1.36,0x41473c,.44,32,'metal')
 cyl(0,6.69,0,.67,.12,0x343a30)
 cyl(0,8.2,0,.09,.56,trim)
 box(0,8.56,0,5.45,.11,5.45,trim)
 roof(0,8.65,0,5.6,5.6,1.63,.17,tile,.29)
 cyl(0,10.71,0,.19,.56,trim,.034)
 return k.done()
}