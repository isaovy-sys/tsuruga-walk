// 右前ドアだけを分割。境界で三角形を切り、面の向きと材質を引き継ぐ。
export function driverDoor(g){return split(g,[v=>v[0]-.706,v=>v[1]-.254,v=>1.719-v[1],v=>-.066-v[2],v=>v[2]+1.016,v=>v[2]+1.016-.59*(v[1]-1.035)])}
function split(g,planes){
 const vertices=Array.from({length:g.p.length/3},(_,i)=>[...g.p.subarray(i*3,i*3+3),...g.n.subarray(i*3,i*3+3),g.c[i*4]])
 function batch(){
  const map=new Map(),p=[],n=[],c=[],i=[]
  function index(v){
   if(!map.has(v)){
    map.set(v,p.length/3);p.push(...v.slice(0,3));c.push(v[6],0,0,0)
    const l=Math.hypot(v[3],v[4],v[5])||1
    n.push(...v.slice(3,6).map(q=>Math.round(q*127/l)))
   }
   return map.get(v)
  }
  return {push(poly){for(let j=2;j<poly.length;j++)i.push(index(poly[0]),index(poly[j-1]),index(poly[j]))},
   done(){if(p.length/3>=65535)throw Error('ドア分割の頂点数');return {p:new Float32Array(p),n:new Int8Array(n),c:new Uint8Array(c),i:new Uint16Array(i)}}}
 }
 const fixed=batch(),door=batch()
 for(let i=0;i<g.i.length;i+=3){
  let poly=[vertices[g.i[i]],vertices[g.i[i+1]],vertices[g.i[i+2]]]
  if(planes.some(f=>poly.every(v=>f(v)<0))){fixed.push(poly);continue}
  for(const f of planes){
   const inside=[],outside=[]
   for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length],u=f(a),v=f(b)
    ;(u>=0?inside:outside).push(a)
    if((u>=0)!==(v>=0)){
     const x=a.map((q,k)=>q+(b[k]-q)*u/(u-v));inside.push(x);outside.push(x)
    }
   }
   fixed.push(outside);poly=inside
   if(!poly.length)break
  }
  door.push(poly)
 }
 return [fixed.done(),door.done()]
}
export function swing(C,dt){
 if(!C.doorTime)return
 const t=C.doorTime+=dt,ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 C.doorAngle=1.08*ease(t/.42)*(1-ease((t-.69)/.38))
 if(t>=1.07){C.doorTime=0;C.doorAngle=0}
}export function passengerDoors(body){
 const parts={}
 for(const s of [-1,1]){
  const cut=split(body,[v=>s*v[0]-.69,v=>v[1]-.276,v=>1.693-v[1],v=>v[2]+.066,v=>1.115-v[2],v=>1.007+.18*v[1]-v[2]])
  body=cut[0];parts[s<0?'left':'right']=cut[1]
 }
 const [fixed,hatch]=split(body,[v=>v[2]-2.17,v=>v[1]-.355,v=>1.731-v[1],...[-1,1].flatMap(s=>[v=>.638-s*v[0],v=>.684-.057*v[1]-s*v[0]])])
 ;[parts.gate,parts.leaf]=split(hatch,[v=>.222-v[0],v=>1.697-v[1]])
 const [frame,panels]=split(fixed,[v=>v[1]-1.8245,v=>v[2]+.31,v=>.72-v[2],v=>.326-v[0],v=>.326+v[0]])
 ;[parts.roofR,parts.roofL]=split(panels,[v=>-v[0]])
 const [back,nose]=split(frame,[v=>-1.91-v[2]])
 parts.nose=nose
 return [back,parts]
}
