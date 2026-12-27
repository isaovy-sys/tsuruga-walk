// 出典：境内/劔神社.json、越前町織田文化歴史館「劔神社」唐破風・檜皮葺
// 推定：神門・表参道の設備、正面破風の反り。高さ、素材の色と細部は外観用の近似。
import {garden} from './garden.js'
import {towerGate, veranda, cluster} from './timber.js'
export const info={名前:'劔神社',枚:'-3_3',原点:[-737,-4001],
 消す:[[0,0],[-17,1]],木:[[18,17,14],[-22,23,14],[-13,39,15],[14,45,11],[-11,60,14],[15,65,14],[18,-11,14],[-15,-20,12],[0,-26,16],[26,2,16]]}

export function keidai(T,H){
 const g=garden(T,H,info)
 const {place,hall,path,gate,lantern,marker,torii,pair,basin,fence,k}=g
 const c=0x594435,w=0x683e29
 hall(.25,-9,3,10.2,13.8,5,c,w,{base:1.2,rise:4.31})
 hall(1.25,4.1,3,22,9.35,4.8,c,w,{porch:true,rise:4.21})
 hall(-17.65,1,96,18.6,8,3.5,0x725042,w)
 place(1.55,7.7,3,({p,beam,box})=>{
  const f=(x,z)=>[x,5.22+1.85*Math.exp(-.22*x*x)+.68*(x/5)**4,z]
  for(let j=-20;j<20;j++){
   let u=j/4,v=u+.25
   k.quad(p(...f(u,3)),p(...f(v,3)),p(...f(v,-2)),p(...f(u,-2)),c)
   beam(f(u,3),f(v,3),.19,.17,0x37281d)
  }
  for(const s of [-1,1]){box(3.86*s,2.56,2.28,.26,5.32,.26,w);box(3.86*s,5.11,2.28,1.48,.23,.62,w)}
 })
 path([[1,85],[.7,40],[1.5,11]],4.4);path([[1.5,11],[1.3,8]],4.2,true)
 torii(1,78,0,7.4,0x908c83);gate(1,25,0,10,w)
 marker(7,79,0);basin(-8,31,30);pair(1,15,0,3.8)
 for(const s of [-1,1]){fence(1+s*5,25,1+s*19,24,1.8,w);for(let j=0;j<5;j++)lantern(1+s*4,33+j*9,2.34)}

 return g.finish()
}