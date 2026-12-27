// 羽賀寺。指定地図・地理院航空写真、https://www.fuku-e.com/spot/detail_1098.html の外観を参照。
// 本堂は実輪郭を基準に、各棟の高さ、組物、植栽と参道の細部を推定。
import {garden} from './garden.js'
import {towerGate,cluster} from './timber.js'
import {honden,walk} from './dozo.js'
export const info={名前:'羽賀寺',枚:'-9_12',原点:[2007,-2044],消す:[[-9,-6],[-2,18]],木:[[-25,-4,13],[-23,-16,13],[-15,-23,16],[-6,-20,12],[1,-15,11],[10,-12,10],[26,-6,14],[32,1,11],[32,18,9],[21,21,10],[6,26,7],[-3,32,9],[-3,42,12],[-12,44,9],[-18,34,13],[-24,29,9],[-29,19,11],[-27,11,9]]}
export function keidai(T,H){
 const g=garden(T,H,info)
 honden(T,g,-9,-7,-26,19,16.1,4.81,5.21,{roof:0x695144,base:1.14,hip:.53,porch:true,bays:5})
 g.hall(18.2,4,-26,22.46,11.27,3.88,0x454847,0x594433,{ridge:.66,base:.87})
 walk(g,3,-1,-26,9,2.8)
 g.gate(-2,18,-26,7.16,0x524031)
 g.fence(-13,12,-5.5,16.32,1.94,0xd8cbb4,true)
 g.fence(1.24,19.52,11.34,24.49,1.94,0xd8cbb4,true)
 g.path([[-9,45],[-9,38],[-8,31],[-7,25],[-6,23],[-2,18]],2.62,true)
 g.path([[-2,18],[1,11],[-11,6],[-13,1]],2.74)
 g.path([[1,11],[6,8],[15,9]],1.83)
 g.marker(-6.6,19.3,-26)
 for(let j=0;j<8;j++){
  const x=-5.3+.34*j,z=26+j*1.66
  cluster(g,x,z,1.05,.78,0x496237)
  for(let v=0;v<6;v++){
   const X=x+.71*Math.sin(v*2.4),Z=z+.67*Math.cos(v*2.4)
   g.k.add(new T.IcosahedronGeometry(.21,1).translate(X,H(x,z)+.83+.16*Math.cos(v*2),Z),[0x8a85bd,0xb17cab,0x898eca][(j+v)%3])
  }
 }
 for(let [x,z] of [[-16,4],[-8,9],[-10,29],[-6,37]])g.lantern(x,z,1.83)
 return g.finish()
}