// USA開発店の北棟。南西角から東へu、北へv。外周は159区画、階構成・スロープは推定。
export function garage(q,H){
 const y=H(-5.4,-33.1),F=q.frame(-38.2,-19.8,.99887,.04752,y)
 const {box:B,block,quad}=F,w=64.65,d=30.22,A=block(0,0,w,d)
 const plate=q.sign(1310,540,210,210,'P','#174d83','#fff',177,.68)
 const label=q.sign(1530,540,505,174,'立体駐車場','#174d83','#fff',86,.52)
 const stop=q.sign(1530,725,505,110,'徐 行','#ead24e','#241e18',81,.42)
 const rib=(x,z,h)=>B(x-.16,x+.16,z-.16,z+.16,-.65,h,'rf')
 const stripe=(x,z)=>{for(let j=0;j<4;j++)B(x-.19,x+.19,z-.19,z+.19,j*.25,j*.25+.25,j%2?'bk':'gd')}
 // 1階と屋上。北側は昇降路の開口を残す。
 for(const h of [0,3.35]){
  if(h===0)B(0,w,0,d,-.7,0,'st','gr')
  else{
   B(0,w,0,23.55,h-.28,h,'rf','gr')
   B(0,9,23.55,d,h-.28,h,'rf','gr')
   B(w-9,w,23.55,d,h-.28,h,'rf','gr')
   A.ring(h-.43,h-.16,.1,'iv')
  }
  for(let j=0;j<=20;j++){
   const x=5+j*2.66
   for(const z of [1.1,13.3])B(x,x+.087,z,z+4.95,h+.011,h+.022,'wh')
  }
  for(const s of [0,1,2,3]){
   const l=A.len(s)
   for(const [a,b] of (s===0&&h===0?[[0,3],[11,l]]:[[0,l]])){
    A.slab(s,a,b,h+.06,h+.38,.11,'rf')
    for(const t of [.56,.81,1.1])A.slab(s,a,b,h+t,h+t+.063,.105,'al')
   }
  }
  for(let j=0;j<10;j++){
   const x=6.6+j*5.3
   if(h===0)for(let z of [6,17])B(x,x+1.5,z,z+.17,h+2.82,h+2.93,'wh')
   if((j*5+Math.round(h*3))%7<3||h===3.35&&j%3)continue
   const z=h===0&&j<2?14:1.5,c=['iv','co','al','bl','wh'][j%5]
   B(x-.87,x+.87,z,z+4.18,h+.2,h+.85,c)
   B(x-.77,x+.77,z+.64,z+3.76,h+.85,h+1.41,'co')
   B(x-.78,x+.78,z+.61,z+3.79,h+1.4,h+1.51,c)
   for(let k of [-1,1])B(x+k*.61-.135,x+k*.61+.135,z-.02,z+.02,h+.51,h+.68,'rd')
  }
 }
 for(let j=0;j<=8;j++)for(let z of [.24,12,23.24,d-.24]){
  const x=.23+j*(w-.46)/8
  if(z===.24&&j===1)continue
  rib(x,z,4.54);if(z===.24)stripe(x,z)
 }
 for(const x of [3,11]){rib(x,.24,3.1);stripe(x,.24)}
 for(let s of [1,3])for(let z of [5.7,17.7,26.6])rib(s===1?w-.23:.23,z,4.54)
 {
  const a=0,b=3.35,v=23.6
  quad([[9,a,v],[w-9,b,v],[w-9,b,v+6.42],[9,a,v+6.42]],[(a-b)/(w-18),1,0],'gr')
  for(const z of [v,v+6.42])for(const [l,u] of [[-.23,.18],[.75,.85]])quad([[9,a+l,z],[w-9,b+l,z],[w-9,b+u,z],[9,a+u,z]],[0,0,-1],'rf')
 }
 // 屋外階段の塔と平面駐車場に面する案内。
 B(56.9,60.7,-.78,5,-.34,5.61,'iv')
 B(56.68,60.92,-.96,5.2,5.58,5.82,'gr')
 for(let j=0;j<2;j++)A.face(0,57.38,60.22,j*2.53+.72,j*2.53+2.21,.81,q.win2,1)
 B(2.65,11.4,-.45,.15,2.67,3.34,'gd')
 A.face(0,5.69,8.38,2.7,3.3,.465,stop,1)
 for(const s of [0,3]){
  A.slab(s,1,10,3.32,4.97,.28,'bl')
  A.face(s,1.04,2.69,3.34,4.95,.31,plate,1)
  A.face(s,2.69,9.96,3.34,4.95,.31,label,1)
 }
}