// 水際の駐車判定は道路・歩道の被覆判定から独立させる。
export function waterGuard(S,bridge){
 const rows=new WeakMap()
 function inside(w,x,z){
  const [l,t,r,b]=w.bx
  if(x<l||z<t||x>r||z>b)return false
  let bands=rows.get(w)
  if(!bands){
   bands=new Map();rows.set(w,bands)
   const p=w.p
   for(let i=0,j=p.length-1;i<p.length;j=i++){
    const a=p[j],b=p[i]
    if(a[1]===b[1])continue
    const edge=[a,b]
    for(let k=Math.floor(Math.min(a[1],b[1])/16);k<=Math.floor(Math.max(a[1],b[1])/16);k++){
     if(!bands.has(k))bands.set(k,[])
     bands.get(k).push(edge)
    }
   }
  }
  let hit=false
  for(const [a,b] of bands.get(Math.floor(z/16))||[])
   if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit
  return hit
 }
 function water(x,z,driving=false){
  if(S.seaT&&S.H(x,z)<-.7)return true
  for(const w of S.wg.at(x,z))if(inside(w,x,z)&&(!driving||S.kawa?.hiro(w)||w.main||w.g))return true
  return false
 }
 function dry([x,z,a=0]){
  if(water(x,z))return false
  const u=Math.cos(a),v=Math.sin(a)
  for(const d of [-2,0,2])for(const s of [-.86,0,.86]){
   if((d||s)&&water(x+u*d-v*s,z+v*d+u*s))return false
  }
  return true
 }
 function safe(x,z,r){
  return !!(r.b||r.t||r.ry||r.fly||!water(x,z,true)||bridge(x,z))
 }
 return {dry,safe,water}
}
