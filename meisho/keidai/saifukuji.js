// 出典：境内/西福寺_書院庭園.json、大原山西福寺「建造物」御影堂・阿弥陀堂・渡廊下、見取り図の庭池
// 推定：棟のつなぎと庭園内の植栽、石組み、書院側の屋根。高さ、素材の色と細部は外観用の近似。
import {garden} from './garden.js'
import {towerGate, veranda, cluster} from './timber.js'
export const info={名前:'西福寺 書院庭園',枚:'-4_9',原点:[1975,-1819],
 消す:[[0,0],[-37,70],[17,26]],木:[[18,6,15],[16,-19,14],[-21,-19,16],[-42,9,9],[-55,7,10],[-67,4,17],[9,34,9],[-63,60,14],[-47,74,12],[-7,57,11]]}

export function keidai(T,H){
 const g=garden(T,H,info)
 const {place,hall,path,gate,lantern,marker,torii,pair,basin,fence,k}=g
 const c=0x45494c,w=0x5d4031
 hall(-2,2,0,30,29,8.46,c,w,{rise:9.15,porch:true,ridge:.45,base:1.1})
 place(-2,2,0,({cyl,box})=>{
  for(const x of [-5.9,0,5.9])cyl(x,18.08,0,.4,.73,0x525153,.36)
  for(const x of [-8,-4,4,8])box(x,4.43,13.77,.38,8.8,.38,w)
 })
 hall(-31,25,92,14.9,16,5.5,c,w,{porch:true})
 hall(-58,28,91,29,17.7,3.75,c,w)
 hall(-52,49,90,24,11.8,3.28,c,w)
 hall(-38,58,0,16,9,3.48,c,w)
 hall(-36,69,0,11,8.9,3.4,c,w)
 gate(17.6,25.9,0,6.44,w,true)
 for(const [x,z,d]of [[-23,4,12],[-42,34,13],[-34,16,12]])place(x,z,0,({box,roof})=>{
  box(0,1.8,0,d,3.8,3.8,0xe9dfcc);roof(3.72,d+.52,5,1.45,d-1,c)
  for(let j=-4;j<=4;j++)box(j*d/8,1.82,1.9,.13,3.76,.17,w)
 })
 path([[-2,65],[-2,18]],3.86);path([[-2,18],[-2,15]],4,true)
 path([[-22,25],[-3,25],[12,25]],2.87)
 marker(2,57,0);lantern(-8,21,2.65);lantern(5,21,2.65)
 for(let j=0;j<15;j++){
  const x=-35+Math.sin(j*2.4)*14,z=1+Math.cos(j*2.4)*8
  cluster(g,x,z,1.47,.83+.34*Math.cos(j),0x566d3a)
  k.cyl(x+.97,H(x,z)+.45,z+.5,.78,1.18,0x736d65,.49,7)
 }
 fence(-65,10,-69,48,1.21,w)
 return g.finish()
}