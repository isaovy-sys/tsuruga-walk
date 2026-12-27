// 誠照寺。指定地図・地理院航空写真、https://www.fuku-e.com/spot/detail_1077.html の外観を参照。
// 本堂は実輪郭を基準に、各棟の高さ、組物、植栽と参道の細部を推定。
import {garden} from './garden.js'
import {towerGate,cluster} from './timber.js'
import {honden,walk} from './dozo.js'
export const info={名前:'誠照寺',枚:'-1_3',原点:[1261,-2800],消す:[[0,0],[0,40],[68,4]],木:[[-26,8,9],[-27,19,12],[-22,36,7],[22,48,6],[37,42,9],[44,16,7],[56,21,8],[46,-22,8],[33,-24,9],[12,-30,6],[6,-41,6],[60,-12,7],[55,10,5]]}
export function keidai(T,H){
 const g=garden(T,H,info)
 honden(T,g,-1,3,88,40,35,9.1,10.8,{roof:0x565d60,base:2.1,bays:9,hip:.61,porch:true})
 honden(T,g,1,42,88,28.4,26.6,6.19,7.85,{roof:0x534e49,base:1.42,bays:7,porch:true})
 walk(g,-10,25,90,10)
 // 鳥棲まずの門。銅色の反り屋根、彫り物のある梁、前後の控柱
 towerGate(g,68,5,88,9.15,4.8,10.7,0x472f20,0x986850,false)
 g.place(68,5,88,({box,cyl,beam})=>{
  for(let s of [-1,1]){
   box(0,5.25,s*2.6,10.1,.26,.34,0x39281d)
   for(let j=-12;j<=12;j++){
    const u=j*.379
    box(u,5.72,s*2.61,.17,.78,.38,0x61432c)
    beam([u,6.42,s*2.5],[u*1.28,6.28,s*4.43],.127,.145,0x473121)
   }
   for(let j=0;j<18;j++)cyl((j-8.5)*.162,5.14+.142*Math.sin(j*.78),s*2.85,.127,.215,0x725138,.092,8)
  }
 })
 g.marker(73,15,88)
 g.gate(-2,-87.5,178,6.4)
 g.path([[83,5.6],[68,5],[17,3]],4.6)
 g.path([[25,60],[24,4],[26,-32],[14,-36],[0,-36],[-2,-87]],2.7)
 g.path([[25,41],[12,42]],3)
 for(let z of [-11,21])g.fence(70,z-8,70,z+8,2.21,0xd8cbb6,true)
 for(let x of [24,41,57])for(let s of [-1,1])g.lantern(x,4+s*4.56,2.33)
 g.place(11,-36,0,({cyl})=>{cyl(0,.19,0,3.32,.39,0x888477);cyl(0,.41,0,2.94,.11,0x566637)})
 cluster(g,11,-36,2.54,1.33,0x3e5e2d)
 return g.finish()
}