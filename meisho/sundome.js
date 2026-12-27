// https://sundome.sankan.jp/mystery/ 直径116m・高さ55m、正面東。地図の輪郭113×111mに合わせ外周を縮尺補正。
// 公式写真集参照。鉄骨の本数、リング高さ、出入口と外装材の割付は推定。
import {kit} from './maruoka.js'
export function sundome(T){
 const k=kit(T,'サンドーム福井'),{box,beam,cyl,quad}=k,N=64,t=Math.PI*2/N
 const red=0x993d2b,light=0xc66844,stone=0xc9bdb1,black=0x442829,white=0xf2e9d9
 const P=(i,r,y)=>[Math.sin(i*t)*r,y,Math.cos(i*t)*r]
 cyl(0,-.88,0,55.3,2.24,0x84786e,55.3,N)
 // 窓を挟むコンクリート柱と赤茶のパネル
 for(let i=0;i<N;i++){
  function slab(a,b,y,Y,r,c,m){quad(P(i+a,r,y),P(i+b,r,y),P(i+b,r,Y),P(i+a,r,Y),c,m)}
  slab(0,1,0,23,52.8,0x764943)
  for(let j=0;j<4;j++){
   const y=1+j*5.2
   slab(.04,.96,y,y+3.68,53,j===0?0x37474b:0x63423e,j===0?'akari':'matte')
   slab(0,1,y+3.68,y+5.1,53.13,0x9a6755)
   for(let f of [.07,.5,.93])beam(P(i+f,53,y),P(i+f,53,y+3.7),.1,.12,black)
  }
  if(i%4===2){
   for(let j of [-.32,.32])beam(P(i+j,54,.1),P(i+j,54,24),2.2,2.4,stone)
   beam(P(i,55,1),P(i,55,22),.77,.6,0xa09083)
  }
  for(let h of [6,11.2,16.4,21.6])beam(P(i,53.25,h),P(i+1,53.25,h),.32,.35,0x4d3534)
 }
 // 屋根の放射骨・斜材と段状の天窓
 const R=[[55,22],[53.9,25.4],[51.7,28.6],[48.6,31.85],[44.6,34.8],[39.4,37.6],[33.4,40.1],[27,42.5],[23,45.7],[20.9,49.1],[18,51.1],[12,52.2],[4,52.8]]
 for(let j=1;j<R.length;j++)for(let i=0;i<N;i++){
  const p=(f,b,e=0)=>{let [r,y]=R[j-1+b];return P(i+f,r+e,y+e)}
  const c=j>9?0x6c392d:j%3===1?0x583638:0x71372c
  quad(p(0,0),p(1,0),p(1,1),p(0,1),c)
  beam(p(0,0,.4),p(1,0,.4),.44,.4,light)
  beam(p(0,0,.32),p(0,1,.32),.39,.39,red)
  if(j<=9)beam(p(i%2,0,.27),p(1-i%2,1,.27),.24,.25,light)
 }
 cyl(0,53.17,0,5.1,1.04,black,4.9,48);cyl(0,54.34,0,4.92,1.32,light,2.4,48)
 // 三重アーチ、石張りの袖壁とガラス扉
 for(let s of [-1,1]){
  box(13*s,10.5,52,7.8,21,6.45,stone)
  for(let j=0;j<8;j++)box(13*s,1+j*2.6,55.26,7.84,.1,.12,0x89786a)
  box(s*8.38,6,54,2.3,12,4.5,white)
  box(s*6.9,6,54,1,12,4.2,black)
 }
 for(let j=0;j<32;j++)for(let [a,b,z,c] of [[6.1,7.4,56,black],[7.4,9.6,56.25,white],[9.6,10,55.95,black]]){
  const p=(i,r,Z=z)=>[r*Math.cos(i*t),12+r*Math.sin(i*t),Z]
  quad(p(j,a),p(j,b),p(j+1,b),p(j+1,a),c)
  quad(p(j,b),p(j,b,51),p(j+1,b,51),p(j+1,b),c)
  quad(p(j,a),p(j,a,51),p(j+1,a,51),p(j+1,a),c)
 }
 box(0,8.9,53.2,13,17.8,.36,0x24313c,'akari')
 for(let j=-5;j<=5;j++)box(j*1.17,7.7,53.5,.12,15.4,.21,0x958b7e)
 for(let j=1;j<=4;j++)box(0,j*3.3,53.55,12.8,.18,.29,0xbfb6a9)
 const o=k.done()
 for(const m of o.children)m.geometry.scale(1,1,.973)
 return o
}