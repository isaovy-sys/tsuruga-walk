import * as T from 'three'
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
export function rotorKit({group,doors}){
 const kit=new T.Group(),shaft=new T.Group()
 group.add(kit);kit.add(shaft);kit.position.set(0,1.806,.205)
 const metal=(color,metalness=.55)=>new T.MeshStandardMaterial({color,metalness,roughness:.32})
 const steel=metal(0xaeb8c3),graphite=metal(0x222630),black=metal(0x0e1219,.18),red=metal(0x84203c),gold=metal(0xffbd36,.16)
 function mesh(parent,g,m,x,y,z){
  const obj=new T.Mesh(g,m);parent.add(obj);obj.position.set(x,y,z);return obj
 }
 const box=(p,m,w,h,d,...xyz)=>mesh(p,new T.BoxGeometry(w,h,d),m,...xyz)
 const ring=(p,m,r,h,y)=>mesh(p,new T.CylinderGeometry(r,r,h,32),m,0,y,0)
 for(const s of [-1,1]){
  const p=doors[s<0?'roofL':'roofR']=new T.Group()
  p.matrixAutoUpdate=false;group.add(p)
  box(p,red,.322,.024,1.026,s*.163,1.814,.205)
  box(p,graphite,.01,.024,1.026,s*.006,1.815,.205)
  box(kit,steel,.032,.03,.984,s*.304,0,0)
 }
 box(kit,black,.65,.032,1.03,0,-.016,0)
 ring(kit,red,.286,.036,.018);ring(kit,steel,.244,.03,.044)
 ring(shaft,graphite,.126,1,.5)
 const signal=new T.MeshBasicMaterial({color:0xffa72e})
 for(const s of [-1,1]){
  for(let j=0;j<4;j++)box(kit,signal,.016,.012,.054,s*.273,.016,-.386+j*.086)
  for(const z of [-.435,.435]){
   box(kit,graphite,.114,.038,.064,s*.221,.014,z)
   box(kit,steel,.043,.042,.049,s*.216,.017,z)
  }
 }
 ring(shaft,steel,.136,.14,.45);ring(shaft,red,.139,.042,.51)
 const heads=[]
 for(const sign of [-1,1]){
  const hub=new T.Group();kit.add(hub)
  ring(hub,steel,.189,.09,0);ring(hub,red,.138,.042,.061)
  ring(hub,graphite,.086,.034,.092)
  const blades=new T.Group();hub.add(blades)
  for(let j=0;j<3;j++){
   const arm=new T.Group();blades.add(arm);arm.rotation.y=j*2*Math.PI/3
   box(arm,steel,.45,.065,.112,.345,0,0)
   box(arm,graphite,1.48,.048,.223,1.195,0,0)
   box(arm,black,1.47,.037,.176,2.65,0,-sign*.021)
   box(arm,gold,.16,.04,.178,3.26,0,-sign*.021)
   box(arm,steel,.066,.052,.226,1.92,0,0)
  }
  const blur=new T.MeshBasicMaterial({color:0x273244,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide})
  const disc=mesh(hub,new T.RingGeometry(.38,3.39,96),blur,0,0,0);disc.rotation.x=-Math.PI/2
  heads.push({hub,sign,blades,blur,disc})
 }
 return state=>{
  const t=state?.deploy||0,open=ease((t-.075)/.23),lift=ease((t-.265)/.314)
  const spread=ease((t-.54)/.24),span=ease((t-.695)/.305)
  const rise=ease(t/.09),tilt=Math.sin(Math.PI*ease(t/.32))
  signal.color.setRGB(1,.36,.032).multiplyScalar(.42+1.8*Math.sin(t*26)**2)
  for(const s of [-1,1]){
   const m=doors[s<0?'roofL':'roofR'].matrix
   const roll=s*.083*tilt,dx=s*.163
   m.makeRotationZ(roll).setPosition(dx+s*.352*open-dx*Math.cos(roll)+1.825*Math.sin(roll),
     .047*rise+.029*tilt+1.825*(1-Math.cos(roll))-dx*Math.sin(roll),0)
  }
  kit.visible=t>0
  if(!kit.visible)return
  shaft.visible=lift>0;shaft.scale.y=.04+lift*1.073
  for(const {hub,sign,blades,blur,disc} of heads){
   hub.visible=lift>.018;hub.position.y=.052+lift*(sign===1?1.065:.79)
   hub.rotation.y=sign*(state.a||0)+(sign<0?Math.PI:0)
   for(let j=0;j<3;j++){
    const n=j-1
    blades.children[j].rotation.y=Math.PI/2+n*(.153+(2*Math.PI/3-.153)*spread)
    blades.children[j].position.y=n*.062*(1-spread)
   }
   hub.scale.y=lift
   const length=.057+.068*ease((t-.39)/.16)+.875*span
   blades.scale.set(length,1,length)
   const speed=ease((state.rpm-.34)/.52)
   disc.visible=speed>0;blur.opacity=.14*speed
  }
 }
}