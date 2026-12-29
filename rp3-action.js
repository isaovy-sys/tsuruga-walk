import * as T from 'three'
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const pulse=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)))
export function action(m,kind){
 if(m.want!=='robot'||m.robot<1)return
 const a=m.attack
 if(a){
  if(a.kind==='punch'&&kind==='punch')a.next=kind
  else if(a.t>=a.end-.15)a.next=kind
  return
 }
 const side=kind==='punch'?-(m.lastArm||-1):1
 m.lastArm=side
 m.attack={kind,side,t:0,end:kind==='punch'?.61:kind==='kick'?1.07:1.2}
}
export function advance(m,dt,pad,snd){
 const a=m.attack
 if(!a)return
 if(m.want!=='robot'){m.attack=null;return}
 const previous=a.t
 a.t+=dt
 const start=a.kind==='punch'?.167:a.kind==='kick'?.245:.102
 if(previous<start&&a.t>=start)snd.robot(a.kind,a.kind==='kick'?1:.85,a.side*.19)
 if(!a.hit&&a.t>=(a.kind==='punch'?.28:a.kind==='kick'?.46:.18)){
  a.hit=true;m.yure=a.kind==='kick'?.68:.35;pad.hit(a.kind==='kick'?4:2)
 }
 if(a.t>=a.end){m.attack=null;if(a.next)action(m,a.next)}
}
export function stance(st){
 const a=st.attack,t=a?.t||0,side=a?.side||1
 const punch=a?.kind==='punch',kick=a?.kind==='kick'
 const guard=a?.kind==='guard'?pulse(t,0,.19,.91,1.2):0
 const hit=punch?pulse(t,.145,.28,.325,.54):0,load=punch?pulse(t,0,.138,.16,.29):0
 const chamber=kick?pulse(t,.075,.31,.65,1.03):0,extend=kick?pulse(t,.32,.46,.525,.755):0
 const brace=guard||chamber||(punch?pulse(t,0,.17,.37,.61):0)
 const step=punch?pulse(t,0,.215,.37,.60):0,weight=kick?pulse(t,0,.22,.79,1.065):0
 const block=guard*pulse(t,.105,.18,.2,.38)
 return {step,weight,block,side,guard,hit,load,chamber,extend,brace}
}
export function optics(head){
 // 光源とビームは頭部のローカル軸に固定。影用の追加描画はしない。
 const lenses=[]
 const haze=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide,
 uniforms:{strength:{value:0}},vertexShader:`varying float fade; varying vec3 N,V;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);V=-p.xyz;N=normalMatrix*normal;fade=uv.y;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float strength;varying float fade;varying vec3 N,V;
 void main(){float a=abs(dot(normalize(N),normalize(V)));gl_FragColor=vec4(.44,.82,1.,strength*pow(fade,2.)*(.049+.13*a));}`})
 const beamGeo=new T.CylinderGeometry(.046,1.77,15,32,1,true)
 beamGeo.rotateX(Math.PI/2);beamGeo.translate(0,0,-7.5)
 const c=document.createElement('canvas');c.width=c.height=96
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'white');g.addColorStop(.16,'#9aeaffbf');g.addColorStop(.45,'#50bbff42');g.addColorStop(1,'#278cff00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
 const flare=new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 for(const s of [-1,1]){
  const lamp=new T.SpotLight(0xc2ecff,0,43,.171,.64,1.8)
  lamp.position.set(s*.155,.321,-.451)
  lamp.target.position.set(s*1.02,-4.23,-13.4)
  const beam=new T.Mesh(beamGeo,haze);beam.position.copy(lamp.position)
  beam.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),lamp.target.position.clone().sub(lamp.position).normalize())
  const glow=new T.Sprite(flare);glow.position.copy(lamp.position);glow.position.z-=.032;glow.scale.set(.73,.39,1)
  head.add(lamp,lamp.target,beam,glow);lenses.push({lamp,beam,glow})
 }
 return power=>{
  haze.uniforms.strength.value=flare.opacity=power
  for(const {lamp,beam,glow} of lenses){
   lamp.visible=beam.visible=glow.visible=power>.01
   lamp.intensity=power*1650
  }
 }
}