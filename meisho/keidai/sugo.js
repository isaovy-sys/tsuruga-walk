// 出典：境内/菅生石部神社.json、石川県観光案内 detail_5630、加賀温泉郷 detail_155、2_-5の区画59と航空写真
// 推定：原点は指定どおり。社殿は南約340mの実輪郭、鳥居・石段は推定位置。高さ、素材の色と細部は外観用の近似。
import {garden} from './garden.js'
import {towerGate, veranda, cluster} from './timber.js'
export const info={名前:'菅生石部神社',枚:'2_-5',原点:[-853,-2321],
 消す:[[2,330],[21,361],[-30,359]],木:[[17,326,14],[-13,323,15],[27,348,15],[-18,346,13],[-13,363,12],[30,372,11],[-10,380,9],[3,388,9],[23,389,10]]}

export function keidai(T,H){
 const g=garden(T,H,info)
 const {place,hall,path,gate,lantern,marker,torii,pair,basin,fence,k}=g
 const c=0x444747,w=0x694834
 hall(1,331,12,12.2,15.5,5,c,w,{rise:5,base:1.41})
 hall(4.45,345,12,22.3,14,5.2,c,w,{rise:5.6,porch:true})
 hall(-29,358,12,16,10,3.14,c,w)
 hall(-22,375,102,21,10,3,c,w)
 towerGate(g,22,361,13,10.35,5.1,11.68,w,c)
 torii(11,384,12,6.22,0x938f83)
 path([[13,394],[11,384],[9,373],[20,368]],3.8)
 path([[20,368],[22,361],[19,353]],3.45,true)
 path([[19,353],[6,354]],3.55)
 path([[9,373],[6,354]],3.65)
 marker(16,385,12);basin(-6,368,12);pair(7,357,12,3)
 for(const z of [364,372,380])for(const s of [-1,1])lantern(8+(z-364)*.18+s*3.3,z,2.29)
 fence(-13,353,-8,379,1.19);fence(26,340,30,360,1.14)
 place(11,383,12,({box})=>box(0,.06,0,8.8,.15,2.45,0x89867d))
 return g.finish()
}