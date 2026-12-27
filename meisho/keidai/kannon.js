// 加賀寺。地理院航空写真・指定輪郭78、69、68、72と https://www.kaga-club.jp/facility-information/ 参照。
// 本堂の奥と東の多角堂の立面、高さ、回廊の細部、樹木は推定。像の正面は南南西、参道の軸に合わせる。
import {garden} from './garden.js'
import {kannon} from '../kannon.js'
export const info={名前:'加賀大観音',枚:'2_-5',原点:[1624,-3346],消す:[[41,-48],[1,6],[70,14],[36,51]],
 木:[[2,-31,11],[4,-47,10],[6,-56,14],[12,-69,9],[27,-86,12],[50,-83,13],[69,-75,11],[77,-68,9],[76,-13,11],[62,-9,8],[58,-6,6],[51,7,6],[48,14,7],[40,20,5],[34,31,5],[11,-24,7],[-14,21,9],[17,36,6]]}
export function keidai(T,H){
 const g=garden(T,H,info),a=-13.5,roof=0x42494c,wood=0x8a3625
 // 標高格子の中央に台座由来と見られる約5mの隆起。周囲の地盤を基準にする。
 const origin=H(18,-49)
 g.prefab(t=>{const o=kannon(t);o.children.forEach(m=>m.geometry.translate(0,origin-H(41.5,-48),0));return o},41.5,-48,a)
 const pt=(x,z)=>[41.5+.97237*x-.23345*z,-48+.23345*x+.97237*z]
 // 隆起の前面を、実際の格子より低くならない石段で覆う
 g.place(41.5,-48,a,({box})=>{
  let level=-Infinity
  for(let i=26;i>=0;i--){
   const v=10.9+i*.49
   for(let x=-7.5;x<=7.5;x+=.5)level=Math.max(level,H(...pt(x,v-.25))+.11)
   const top=level-H(41.5,-48)
   box(0,top-1.2,v,15,2.4,.5,0x9a8871)
   for(let s of [-1,1])box(s*7.48,top-.83,v,.47,2.2,.5,0x80776a)
  }
 })
 g.path([pt(0,31),pt(0,89)],15,false,0xaf9880)
 for(let s of [-1,1]){
  g.path([pt(s*7.7,12),pt(s*7.7,24)],.5,false,0x746a5d)
  g.path([pt(s*7.7,31),pt(s*7.7,88)],.5,false,0x746a5d)
  g.path([pt(s*18,0),pt(s*18,23)],6)
  for(let z of [34,47,61,76])g.lantern(...pt(s*9,z),2.45)
 }
 function gallery(x,z,ang,w){
  g.place(x,z,ang,({box,roof:top})=>{
   box(0,-1.46,0,w,3.65,5.2,0x938677)
   box(0,3.68,0,w,.34,5,wood)
   for(let s of [-1,1])for(let j=0;j<=Math.round(w/3);j++)
    box(w*(j/Math.round(w/3)-.5),2,s*2,.32,3.66,.32,wood)
   top(3.83,w+1,6.4,1.73,w-1,roof,.14)
  })
 }
 for(let s of [-1,1]){
  gallery(...pt(s*23,-3),a+90,49)
  gallery(...pt(s*15.8,21),a,16)
 }
 for(let s of [-1,1])gallery(...pt(2+s*12.65,-28),a,19)
 gallery(44,54,a,84)
 g.hall(1,6,76.5,31,24,9.7,0x48504e,wood,{porch:true,base:2.8,rise:5.7})
 g.place(1,6,76.5,({box})=>{
  for(let j=0;j<16;j++){
   const h=2.8-j*.175
   box(0,h*.5-.6,10+j*.38,6.8,h+1.2,.39,0xb2ada1)
   for(let s of [-1,1])box(s*3.43,h*.5-.45,10+j*.38,.26,h+1.5,.39,0x88847e)
  }
 })
 for(let [x,z,r,h] of [[71,15,14,10],[49,38,10,6],[82,43,14,8]]){
  g.place(x,z,a,({cyl,box})=>{
   cyl(0,-1,0,r,4,0x908779,r,8)
   cyl(0,h/2,0,r*.9,h,0xe8dfcb,r*.9,8)
   for(let j=0;j<8;j++){
    const t=j*Math.PI/4
    box(.9*r*Math.sin(t),h/2,.9*r*Math.cos(t),.55,h,.55,wood)
   }
   cyl(0,h,0,r*1.09,.56,wood,r*1.09,8)
   cyl(0,h+.9,0,r*1.14,1.42,roof,r*.76,8)
   cyl(0,h+3.87,0,r*.76,4.52,roof,.55,8)
   cyl(0,h+6.88,0,.37,1.58,0xbf9155,.08)
  })
 }
 return g.finish()
}
