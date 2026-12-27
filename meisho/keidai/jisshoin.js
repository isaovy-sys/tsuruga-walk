// 出典：境内/実性院.json、文化遺産オンライン 実性院本堂（173894）赤瓦、加賀温泉郷 萩の寺
// 推定：本堂と庫裏の棟分け、白萩と門の位置。高さ、素材の色と細部は外観用の近似。
import {garden} from './garden.js'
import {towerGate, veranda, cluster} from './timber.js'
export const info={名前:'実性院',枚:'1_-5',原点:[2840,-353],
 消す:[[0,0],[35,-17],[34,-2]],木:[[21,-6,8],[27,8,6],[10,20,5],[46,1,8],[-16,0,10],[-24,25,11],[24,29,7],[38,33,7]]}

export function keidai(T,H){
 const g=garden(T,H,info)
 const {place,hall,path,gate,lantern,marker,torii,pair,basin,fence,k}=g
 const red=0x944e37,wood=0x59402d
 hall(-4,0,60,38,20,5.61,red,wood,{porch:true,rise:6.5})
 hall(-6,30,-30,24,10.3,3.8,red,wood)
 hall(-24,13,60,10,12,3.3,red,wood)
 hall(40,-15,-29,22,12,3.87,0x55443e,wood)
 hall(10,-10,60,13,15,3.78,red,wood)

 place(24,7,-30,({box,roof})=>{
  box(0,2.24,0,36,4.5,5.5,0xe6dcc7);roof(4.5,37,7.42,2.25,30,red,.23)
  for(let j=-8;j<=8;j++)box(j*2,2.35,2.81,.115,4.4,.16,wood)
 })
 gate(47,32,60,8.85,wood);marker(50,28,60)
 path([[52,35],[31,23],[9,10]],2.53);path([[31,23],[26,31],[10,29]],1.43)
 for(let j=0;j<11;j++)for(const s of [-1,1]){
  const x=13+j*2.86-1.58*s,z=12+j*1.64+2.72*s
  cluster(g,x,z,1.05,.8,0x798a51)
  for(let t=0;t<8;t++)k.cyl(x+Math.cos(4*t)*.76,H(x,z)+.83+.15*Math.sin(t),z+Math.sin(4*t)*.76,.095,.17,0xeee7db,.052,5)
 }
 lantern(11,16);lantern(17,8);fence(43,17,34,24,1.15,wood)
 return g.finish()
}