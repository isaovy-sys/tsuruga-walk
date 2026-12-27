// 毫摂寺。指定地図・地理院航空写真、https://www.fuku-e.com/spot/detail_1063.html の外観を参照。
// 本堂は実輪郭を基準に、各棟の高さ、組物、植栽と参道の細部を推定。
import {garden} from './garden.js'
import {towerGate,cluster} from './timber.js'
import {honden,walk} from './dozo.js'
export const info={名前:'毫摂寺',枚:'0_4',原点:[274,-1891],消す:[[0,-12],[55,-14],[54,21],[54,4]],木:[[-22,-1,12],[-25,-19,8],[-17,19,10],[-26,33,13],[-8,36,7],[17,32,7],[19,25,6],[21,16,7],[30,16,7],[38,17,7],[46,17,8],[42,-36,9],[32,-41,11],[23,-46,10],[-4,-47,9],[45,38,9],[62,31,8]]}
export function keidai(T,H){
 const g=garden(T,H,info)
 honden(T,g,4,-16,90,39.5,36.5,8.1,10.54,{roof:0x526968,bays:9,base:1.85,hip:.64,porch:true})
 honden(T,g,0,19,90,22.5,23.1,5.85,7.22,{roof:0x474f51,bays:5,base:1.27,porch:true})
 walk(g,0,5,90,9.2);walk(g,-26,-13,0,29);walk(g,-8,-48,90,31)
 towerGate(g,55,-15.5,90,10.7,5.31,11.22,0x4b3528,0x404648,false)
 g.gate(54,21,90,8.75,0x503826,true)
 g.fence(54,-7.7,54,16,2.25,0xe5ddcc,true)
 g.fence(54,-24,54,-38,2.25,0xe5ddcc,true)
 g.path([[68,-15.5],[55,-15.5],[20,-16]],4.1)
 g.path([[34,-16],[34,20],[12,20]],2.89)
 g.path([[34,20],[53,21]],2.31)
 g.path([[33,-16],[33,-52],[11,-54]],2.12)
 g.marker(61,-6.5,90)
 for(let z of [-22,-10])g.lantern(28,z,3.2)
 for(let x of [19,26,42,48])cluster(g,x,13.5,1.36,1.12,0x556233)
 g.place(4,-16,90,({box,beam})=>{
  for(let s of [-1,1])for(let j=0;j<=36;j++){
   const x=(j-18)*1.01
   beam([x,9.98,s*18.17],[x*.91,11.84,s*13.61],.081,.08,0x77928e)
  }
 })
 return g.finish()
}