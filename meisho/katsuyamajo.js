// 福井県観光連盟 https://www.fuku-e.com/spot/detail_1169.html 五層六階、鯱まで57.8m、地図55×50m。
// 各層の割付、北面の窓と石積み、小天守の奥行きは写真と外形から推定。
import {kit} from './maruoka.js'
export function katsuyamajo(T){
 const k=kit(T,'勝山城博物館'),{box,quad,beam,faces,sides,roof}=k
 const wall=0xf5f2e9,slate=0x37484c,wood=0x302a28,gold=0xb29959
 const base=kit(T,'石垣'),scale=.535
 base.stone(0,0,46*scale,41*scale,11.4*scale,4.3*scale)
 const blocks=base.done().children[0].geometry.scale(1/scale,1/scale,1/scale)
 const stones=blocks.attributes.position
 for(let i=0;i<stones.count;i++){
  if(stones.getY(i)<0)stones.setY(i,-2)
  stones.setX(i,Math.max(-27.5,Math.min(27.5,stones.getX(i))))
  stones.setZ(i,Math.max(-25,Math.min(25,stones.getZ(i))))
 }
 function floor(x,z,y,w,d,h,bays,open=false){
  box(x,y+h/2,z,w,h,d,wall)
  faces(x,z,w,d,(l,B)=>{
   const N=Math.round(l*bays/w),step=l/N,W=step*(open?.84:.47),H=h*(open?.52:.33)
   for(let j=0;j<N;j++){
    const u=-l/2+(j+.5)*step,Y=y+h*.52
    B(u,Y,.04,W,H,.11,0x262730,'akari')
    for(let a=-1;a<=1;a++)B(u+W*a/4,Y,.11,.079,H,.09,open?wood:0x8c8880)
    for(let s of sides)B(u,Y+s*H/2,.12,W+.22,.105,.15,wood)
    for(let s of sides)B(u+s*step*.31,y+h-.38,.33,.21,.54,.69,wood)
   }
   for(let v of [.16,h-.14])B(0,y+v,.12,l+.4,.23,.33,wood)
  })
  box(x,y+h-.16,z,w+3,.32,d+3,wood)
 }
 function peak(x,z,y,w,h,depth,axis,side,bow=false){
  const pos=(u,v,e)=>axis?[x+e*side,y+v,z+u]:[x+u,y+v,z+side*e]
  for(let s of sides)for(let j=0;j<7;j++){
   const p=(i,e=0,t=0)=>{
    const f=i/7
    return pos(s*w*.5*f,h*(bow?Math.cos(f*Math.PI/2)**3:(1-f)**1.28)+t,e)}
   quad(p(j),p(j+1),p(j+1,-depth),p(j,-depth),slate)
   quad(p(j,-.26),p(j+1,-.26),pos(s*w*(j+1)/24,-.16,-.26),pos(s*w*j/24,-.16,-.26),wall)
   beam(p(j),p(j+1),.28,.34,wood)
   beam(p(j,0,.22),p(j+1,0,.22),.16,.16,slate)
   beam(p(j,-.09,-.29),p(j+1,-.09,-.29),.12,.15,0xd6c7ac)
  }
  beam(pos(0,h+.15,.24),pos(0,h+.15,-depth),.36,.36,slate)
  k.add(new T.SphereGeometry(.43,9,6).translate(...pos(0,h*.33,-.19)),gold,'metal')
 }
 floor(0,0,11.4,46,41,5.7,14)
 roof(0,17.1,0,52,47,6,13,slate,1,4)
 const x=3,z=-4
 for(let [y,w,d,h,rh] of [[18.6,36,30,7,6],[26.6,28,23,6.5,5.9],[34.4,21,17,6,5.4],[41.8,15,12,6.6,7.1]]){
  const top=y+h,last=y>40
  floor(x,z,y,w,d,h,last?5:Math.round(w/3.6),last)
  roof(x,top,z,w+6,d+6,rh,w*.44,slate,last?1.55:1,4)
  faces(x,z,w,d,(l,B,P,s,end)=>{
   const span=l+6
   for(let j=-10;j<=10;j++){
    const u=j/11
    const pt=t=>P(u*(span*(1-t)+(end?0:w*.44)*t)/2,top+rh*t*(.7+.3*t)+(last?1.55:1)*u**4*(1-t)+.058,3-t*(end?(w+6-w*.44):d+6)/2)
    beam(pt(0),pt(.25),.074,.08,0x657071)
   }
  })
  if(last){k.rail(x,y+1,z,w+2,d+2,wood);box(x,y+.87,z,w+2.5,.28,d+2.5,wood)}
  for(const s of sides){
   if(y<34)peak(x,z+s*(d/2+2.5),top,w*.8,rh*1.34,9,false,s)
   else peak(x,z+s*(d/2+2.5),top,w*.58,rh*.64,5,false,s,true)
   if(y===26.6)for(let a of sides)peak(x+s*(w/2+2.5),z+a*5.4,top,11,4.4,6,true,s)
   else peak(x+s*(w/2+2.6),z,top,d*.84,rh*.93,6,true,s)
  }
 }
 floor(-12,13,17.4,14,10,6.6,4)
 roof(-12,24,13,19,15,5,7,slate,.85,4)
 peak(-12,20.4,24,17,3.2,7,false,1,true)
 for(let s of sides){
  const X=x+s*3.34
  for(let j=0;j<6;j++){
   const P=t=>[X+s*(.53*t*t-.42*t),55.76+1.86*t,z]
   beam(P(j/6),P((j+1)/6),.51-j*.065,.47-j*.048,gold,'metal')
  }
  // 鯱の口・背びれと二股の尾
  k.add(new T.SphereGeometry(1,10,6).scale(.51,.43,.34).translate(X+s*.17,56.08,z),gold,'metal')
  for(let j=0;j<4;j++){
   const y=56.14+j*.24
   beam([X,y,z],[X-s*(.74-j*.075),y+.25,z],.11,.14,gold,'metal')
  }
  for(let f of sides)quad([X,57.29,z],[X+.13*s,57.4,z],[X+.16*s,57.79,z+f*.37],[X-.07*s,57.68,z+f*.23],gold,'metal')
  beam([X,57.5,z],[X+s*.42,57.74,z],.14,.13,gold,'metal')
 }
 const o=k.done(),m=o.children.find(q=>q.material.name==='matte')
 for(const key of ['position','normal','color']){
  const a=m.geometry.attributes[key].array,b=blocks.attributes[key].array,c=new Float32Array(a.length+b.length)
  c.set(a);c.set(b,a.length);m.geometry.setAttribute(key,new T.BufferAttribute(c,3))
 }
 blocks.dispose()
 return o
}