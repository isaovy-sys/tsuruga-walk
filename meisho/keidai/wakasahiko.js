// 出典：境内/若狭彦神社.json、福井県文化財「若狭彦神社」三間社流造・檜皮葺、夫婦杉と二か所の門は見取り図
// 推定：本殿の軒の出と中庭の配置。高さ、素材の色と細部は外観用の近似。
import {garden} from './garden.js'
import {towerGate, veranda, cluster} from './timber.js'
export const info={名前:'若狭彦神社',枚:'-9_13',原点:[3201,-1526],
 消す:[[-54,21],[-39,22],[-11,21],[-43,7]],木:[[-2,22.5,21],[0.66,22,24],[-2,9,18],[-16,10,17],[-22,36,18],[-43,37,16],[-55,39,20],[-53,4,22],[-30,6,18],[-65,9,21]]}
for(let i=0;i<9;i++)for(const s of [-1,1])info.木.push([42-i*4+s*4.55,-34+i*5.45+s*3.58,15+3*Math.sin(i+s)])
export function keidai(T,H){
 const g=garden(T,H,info)
 const {place,hall,path,gate,lantern,marker,torii,pair,basin,fence,k}=g
 const c=0x594638,w=0x6a4831
 hall(-54.1,21.5,90,9.14,15.9,4.4,c,w,{base:1.24,porch:true,ridge:.72})
 hall(-43.3,7.1,88,3.02,2.84,1.77,c,w)
 towerGate(g,-11.35,21.6,90,8.21,5.3,8.88,w,c)
 gate(-39.2,21.8,90,5.24,w)
 path([[60,-55],[46.2,-39.2],[29,-19],[24,-13],[4,15],[2,17],[-8,21],[-36,22]],3.25)
 path([[-36,22],[-45,22]],2.55,true)
 for(const z of [16.8,29.1])fence(-32,z,-22,z,1.27,w)
 for(const x of [-32,-22]){fence(x,16.8,x,20,1.27,w);fence(x,24,x,29.1,1.27,w)}
 torii(46.2,-39.2,139,6.38,0x847e71)
 marker(48,-45,139);pair(-5,20,99,2.9)
 basin(-32,35,91)
 for(const [x,z]of [[31,-15],[25,-20],[13,9],[4,4],[-17,18],[-17,25]])lantern(x,z,1.86)
 for(const s of [-1,1]){
  for(let j=0;j<5;j++)lantern(34-j*7+s*3.7,-25+j*9+s*2.96,1.52)
  fence(-12,21+s*4,-34,21+s*9,1.74,w)
  fence(-34,21+s*9,-59,21+s*9,1.74,w)
 }
 return g.finish()
}