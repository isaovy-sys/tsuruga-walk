// あわら市 p000655、福井県観光連盟 https://www.fuku-e.com/spot/detail_1103.html 銅像5m、御影石台座約7m。
// 地理院航空写真の円形基壇と指定散策路を使用。正面方位、衣・笠、石碑と植栽は写真からの推定。
import {garden} from './garden.js'
import {kit} from '../maruoka.js'
export const info={名前:'吉崎御坊跡',枚:'0_-4',原点:[2448,-4282],消す:[],木:[
 [-15,2,8],[-13,11,7],[-15,19,8],[-12,27,8],[2,4,7],[3,13,7],[1,22,8],[-25,14,10],[-27,-4,9],[-30,-17,10],[-21,-30,8],[-10,-28,7],[6,-36,11],[24,-29,9],[28,-14,7],[32,-8,7],[39,8,7],[48,-7,10],[51,-23,9],[57,-32,8],[42,-48,11],[16,-56,8],[8,-58,9],[-7,-49,9],[-18,-44,7],[24,23,7],[37,26,9],[58,31,9],[75,-14,10]
]}
function statue(T){
 const k=kit(T,'蓮如上人像'),{cyl,box}=k,stone=0xc1b9ac,rim=0x998f81,m='rennyo',b=0x465049,hi=0x646d5f,deep=0x2d3631
 for(const [y,Y,r,R,c] of [[-2,.12,4,4,rim],[.12,.33,3.34,3.34,stone],[.33,.54,2.97,2.97,stone],[.54,.73,2.6,2.6,rim],[.73,1.12,2.26,2.25,stone],[1.12,1.5,2.25,1.75,stone],[1.5,1.68,1.79,1.79,rim],[1.68,5.86,1.63,1.33,stone],[5.86,6.07,1.37,1.61,rim],[6.07,6.27,1.63,1.63,stone],[6.27,6.43,1.51,1.21,stone],[6.43,7,1.16,.95,rim]]){
  const n=y<.7?32:8
  k.add(new T.CylinderGeometry(R,r,Y-y,n).rotateY(Math.PI/n).translate(0,(y+Y)/2,0),c)
 }
 k.add(new T.BoxGeometry(.68,2.84,.05).rotateX(-.067).translate(0,3.94,1.375),0x746e64)
 function ball(x,y,z,w,h,d,c=b,a=0,n=16){
  k.add(new T.SphereGeometry(1,n,12).scale(w,h,d).rotateZ(a).translate(x,y,z),c,m)
 }
 function fold(q,r,c=hi){
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(q.map(p=>new T.Vector3(...p))),14,r,7),c,m)
 }
 function layer(rows,c){
  const p=[],f=[],N=72
  for(let [j,[y,x,z,w,d,r]]of rows.entries())for(let i=0;i<N;i++){
   const a=i*2*Math.PI/N,t=1+r*(Math.sin(13*a+y*.7)+.42*Math.cos(21*a))
   p.push(x+w*t*Math.sin(a),y+r*.48*Math.cos(6*a),z+d*t*Math.cos(a))
   const u=j*N+i,v=j*N+(i+1)%N
   if(j)f.push(u-N,v-N,u,u,v-N,v)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(f);g.computeVertexNormals();k.add(g,c,m)
 }
 for(let s of [-1,1]){
  const x=.35*s
  ball(x,7.09,.09,.175,.107,.33)
  cyl(x,7.47,0,.135,.71,b,.172,16,m)
  ball(.247*s,11.55,.054,.061,.11,.062)
  ball(.103*s,11.581,.246,.081,.016,.035,deep,-s*.11)
  fold([[s*.014,11.65,.25],[s*.11,11.656,.233],[s*.19,11.63,.185]],.023)
 }
 layer([[7.61,0,0,0,0,0],[7.64,0,0,.79,.64,.072],[7.74,0,0,.79,.64,.06],[8.46,0,0,.71,.52,.08],[9.6,0,0,.67,.52,.046],[10.34,0,0,.78,.55,.039],[10.91,0,0,.69,.4,.024],[11.22,0,0,.22,.235,0]],b)
 for(let s of [-1,1]){
  layer([[8.08,.87*s,-.12,.06,.07,0],[8.27,.8*s,-.11,.32,.45,.13],[9,.76*s,.01,.32,.49,.083],[9.85,.79*s,.079,.41,.53,.065],[10.27,.77*s,.16,.4,.49,.057],[10.86,.53*s,0,.24,.32,.036],[11,.42*s,0,.05,.08,0]],b)
  fold([[s*.18,11.18,.2],[s*.36,10.95,.38],[s*.71,10.47,.57],[s*.94,10.05,.54],[s*.95,9.14,.41],[s*1.05,8.33,.25]],.04)
 }
 for(let i=0;i<4;i++)fold([[.57,10.9-i*.17,.32],[.33,10.53-i*.2,.52],[-.16,10.1-i*.22,.56],[-.64,9.87-i*.29,.39]],.046,i%2?hi:b)
 cyl(0,11.17,0,.207,.42,b,.18,24,m)
 ball(0,11.63,.04,.257,.37,.256,hi,0,28)
 ball(0,11.5,.29,.051,.085,.067,hi)
 ball(0,11.39,.251,.082,.014,.023,deep)
 ball(.71,10.14,.6,.142,.23,.132,hi,.27)
 fold([[.74,10.19,.68],[.59,9.86,.65],[.61,9.58,.67],[.79,9.78,.67],[.77,10.13,.65]],.021,deep)
 ball(-.51,9.99,.677,.128,.167,.143,hi)
 // 左側に提げた笠。浅い円錐と折返し縁
 const hat=g=>g.rotateX(1.445).rotateY(-.13).translate(-.59,9.11,.905)
 k.add(hat(new T.CylinderGeometry(.107,.896,.46,64)),b,m)
 k.add(hat(new T.TorusGeometry(.887,.042,8,64).rotateX(Math.PI/2).translate(0,-.219,0)),hi,m)
 for(let i=0;i<48;i++){
  const t=i*Math.PI/24
  k.add(hat(new T.CylinderGeometry(.009,.014,.927,5).rotateZ(1.038).translate(.47,.016,0).rotateY(t)),hi,m)
 }
 const o=k.done();for(let q of o.children)if(q.material.name===m){q.material.metalness=.28;q.material.roughness=.58}
 return o
}
export function keidai(T,H){
 const g=garden(T,H,info)
 g.prefab(statue,-4.5,23.5,178)
 g.path([[11.7,6.6],[6.7,.3],[-8.8,-9.9],[-22.3,-17.8],[-36.8,-27.5],[-31.9,-39.3],[-26.6,-52.8],[-12.4,-60.8],[2.6,-68.8],[16.3,-67.1],[32,-61.5],[44.3,-55.5],[58.8,-43.4],[72.8,-30.1],[77.6,-16.4],[77.2,-.7],[70.2,23],[68.5,26.1],[50.4,22.7],[28.9,17.6],[16.1,12.1],[11.7,6.6]],2.4,false,0xa19073)
 g.path([[11.7,6.6],[-.3,21.5]],2.2)
 g.path([[-4.6,-7],[-4.5,21]],3.18)
 g.path([[-20,-16],[10,-24],[20,-17],[16,12]],1.43)
 for(let s of [-1,1])for(let j=0;j<4;j++){
  const x=-4.5+2.57*s,z=j*6-1
  g.place(x,z,0,({box,roof})=>{
   box(0,.7,0,.108,1.7,.108,0x8d3723)
   box(0,1.77,0,.41,.55,.41,0xffcf93,'akari')
   for(let a of [-1,1])for(let b of [-1,1])box(a*.2,1.77,b*.2,.049,.62,.049,0xa7331e)
   roof(2.06,.67,.67,.24,.04,0x8d3020,.057)
  })
 }
 g.marker(11,-21,0);g.lantern(13,-19,1.33)
 g.place(15,-21,0,({box,roof})=>{
  box(0,.47,0,1.89,1.12,1.63,0x88847e)
  box(0,1.72,0,1.48,1.47,1.23,0x4b3d31)
  for(let j=-6;j<=6;j++)box(j*.11,1.76,.64,.055,1.37,.062,0x89694c)
  roof(2.47,2.16,2,.94,1.89,0x58534b,.09)
 })
 for(let [x,z,a]of [[-24,-21,117],[23,-8,20],[15,6,45]]){
  g.place(x,z,a,({box})=>{
   for(let u of [-.85,.85])box(u,.22,0,.15,.59,.46,0x544536)
   for(let i=-2;i<=2;i++)box(0,.53,i*.113,2.22,.087,.104,0x825a37)
  })
 }
 return g.finish()
}