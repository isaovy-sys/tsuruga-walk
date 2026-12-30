import * as T from 'three'
// 円錐状の排気を芯・外炎と光芒に分ける。ロボットの各関節に追従。
export function engines(torso,sides){
 const pack=[],metal=new T.MeshStandardMaterial({color:0x435363,metalness:.77,roughness:.27})
 const rim=new T.MeshStandardMaterial({color:0xb9c4ce,metalness:.82,roughness:.22})
 const ice=new T.MeshBasicMaterial({color:0xd2fcff,toneMapped:false})
 const plume=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){float t=v.y;float q=.72+.22*sin(57.*t+6.283185*v.x);gl_FragColor=vec4(mix(vec3(.025,.23,1.),vec3(.23,.97,1.),t*t),t*q*.78);}`})
 const c=document.createElement('canvas');c.width=c.height=64
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'white');g.addColorStop(.19,'#82eeffda');g.addColorStop(.52,'#249dff55');g.addColorStop(1,'#205aff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 const halo=new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false})

 function nozzle(parent,x,y,z,r,len,kind,s){
  const p=new T.Group();p.position.set(x,y,z);parent.add(p)
  function tube(a,b,h,offset,m){
   const mesh=new T.Mesh(new T.CylinderGeometry(a,b,h,16,1,m===plume),m)
   mesh.position.y=offset;p.add(mesh);return mesh
  }
  tube(r*.94,r*1.14,r*1.45,r*.78,metal)
  tube(r*1.2,r*1.1,r*.25,r*.125,rim)
  tube(r,r*.94,r*.16,-r*.025,ice)
  const fire=tube(r,.018,1,0,plume),core=tube(r*.62,.014,1,0,ice)
  const glow=new T.Sprite(halo);glow.position.y=-.07;p.add(glow)
  pack.push({p,fire,core,glow,r,len,kind,s})
 }
 for(const {s,hand,foot} of sides){
  nozzle(foot,0,-.326,-.09,.193,2.24,'foot',s)
  nozzle(hand,0,-.431,0,.112,1.18,'palm',s)
  nozzle(torso,s*.69,-.51,1.098,.216,2.68,'back',s)
 }
 return state=>{
  const on=!!state.jet||!!state.boost&&state.thrust>0
  for(const {p,fire,core,glow,r,len,kind,s} of pack){
   p.visible=on&&(!state.boost||kind!=='palm');if(!p.visible)continue
   const boost=state.thrust,air=state.dive||0
   const flicker=1+.063*Math.sin(state.t*43+s*1.87)+.043*Math.cos(state.t*62)
   const length=len*(.53+.62*boost)*flicker*(kind==='foot'?Math.min(1,state.clearance/2.7):1)
   p.rotation.x=kind==='back'?-.32*(1-air):kind==='palm'?.24:0
   p.rotation.z=kind==='back'?s*.11:0
   fire.scale.y=length;fire.position.y=-length*.5
   core.scale.y=length*.46;core.position.y=-length*.23
   glow.scale.setScalar(r*(5.8+2*boost)*flicker)
  }
 }
}