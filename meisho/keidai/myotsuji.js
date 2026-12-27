// 出典：境内/明通寺.json、明通寺本堂14.72×14.87m、三重塔総高22.12m、全国観光資源台帳
// 推定：三重塔各層の配分、山門・鐘楼と庫裏の配置。高さ、素材の色と細部は外観用の近似。
import {garden} from './garden.js'
import {towerGate, veranda, cluster} from './timber.js'
export const info={名前:'明通寺',枚:'-8_13',原点:[684,-111],
 消す:[[0,0],[-29,23],[-17,15],[85,-18]],木:[[17,-16,15],[18,8,14],[-12,23,17],[-28,9,18],[-37,32,15],[-17,34,15],[34,0,17],[42,-30,13],[54,-19,18],[4,-21,18]]}

export function keidai(T,H){
 const g=garden(T,H,info)
 const {place,hall,path,gate,lantern,marker,torii,pair,basin,fence,k}=g
 const roofColor=0x604c3b,w=0x573e2c
 hall(.8,-2,119.5,17.52,18.36,5.32,roofColor,w,{rise:6.38,porch:true,base:1.24})
 place(.8,-2,119.5,({box})=>box(0,1.04,0,16.6,.18,16.6,w))
 place(-28.8,22.69,113,({box,roof,cyl})=>{
  box(0,-.54,0,7,2.92,7,0x79776e)
  for(let i=0;i<3;i++){
   const y=.92+i*4.63,d=4.18-i*.37
   box(0,y+1.79,0,d,3.58,d,0x93816b)
   for(const s of [-1,1]){
    for(let j=0;j<=3;j++){
     const u=(j/3-.5)*d
     box(u,y+1.84,s*d/2,.18,3.67,.18,w)
     box(s*d/2,y+1.84,u,.18,3.67,.18,w)
    }
    box(0,y+1.39,s*(d/2+.05),d*.31,2.74,.15,0x302920)
    box(s*(d/2+.05),y+1.39,0,.15,2.74,d*.31,0x302920)
   }
   box(0,y+3.15,0,d+1,.24,d+1,w)
   roof(y+3.39,d+4.3,d+4.3,2.87,.1,roofColor,.56)
  }
  cyl(0,19.17,0,.177,5.9,0x4e5142,.032)
  for(let i=0;i<9;i++)cyl(0,17.38+.36*i,0,.56-.028*i,.087,0x535446)
 })
 gate(-17.3,14.2,113,6.15,w,true)
 hall(80,-36,5,15,16,4.32,0x423e39,w)
 hall(85,-15,5,15,18,4.32,0x423e39,w)
 hall(65,-42,5,11,15,3.1,0x45433e,w)
 towerGate(g,48,-24,116,6.8,4.25,8.75,w,roofColor)
 path([[58,-29],[48,-24],[29,-15],[11,-7]],3.38,true)
 path([[11,-7],[4,14]],1.98)
 path([[4,14],[-23,21]],2.05,true)
 place(-28.8,22.69,113,({box})=>{
  for(let j=0;j<4;j++)box(0,.108*(4-j),3.62+j*.34,2.39,.216*(4-j),.37,0x8b877e)
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const z=2.16-.185*j
   for(let q=-2;q<=2;q++){
    box(s*z,3.75+j*4.63,q*.86,.66,.25,.21,w)
    box(q*.86,3.75+j*4.63,s*z,.21,.25,.66,w)
   }
  }
 })
 marker(51,-21,117)
 for(let j=0;j<3;j++)for(const s of [-1,1])lantern(16+j*10+s*1.51,-9-j*4.6+s*3,1.74)
 return g.finish()
}