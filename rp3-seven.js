// 第7試作の可動節。Blenderの正面を -Z にそろえ、原画の立ち姿を回転ゼロにする。
import * as T from 'three'
import {stance,optics} from './rp3-action.js'
import {engines} from './rp3-jet.js'
const smooth=(x,a=0,b=1)=>T.MathUtils.smoothstep(x,a,b),mix=T.MathUtils.lerp,K=.59,PI=Math.PI
const V=T.Vector3,M=T.Matrix4
export async function loadSeven(){
 const res=await fetch(new URL('./rp3-seven.bin',import.meta.url))
 if(!res.ok)throw Error('変形用の車体を読めません')
 const buf=await res.arrayBuffer(),data=new DataView(buf),len=data.getUint32(0,true)
 const parts=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len)))
 const geos=new Map(),c=new T.Color()
 let pos=4+len
 for(const [name,n,ni] of parts){
  const g=new T.BufferGeometry(),p=new Float32Array(n*3),normal=new Int8Array(n*3),col=new Float32Array(n*3),props=new Uint8Array(n*3)
  for(let i=0;i<n;i++,pos+=16){
   for(let j=0;j<3;j++){
    p[3*i+j]=data.getInt16(pos+j*2,true)/2600
    normal[3*i+j]=data.getInt8(pos+6+j)
    props[3*i+j]=data.getUint8(pos+12+j)
   }
   c.setRGB(data.getUint8(pos+9)/255,data.getUint8(pos+10)/255,data.getUint8(pos+11)/255,T.SRGBColorSpace).toArray(col,i*3)
  }
  g.setAttribute('position',new T.BufferAttribute(p,3))
  g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  g.setAttribute('color',new T.BufferAttribute(col,3))
  g.setAttribute('finish',new T.BufferAttribute(props,3,true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(buf.slice(pos,pos+ni*2)),1));pos+=ni*2
  geos.set(name,g)
 }
 if(pos!==buf.byteLength||geos.size!==27)throw Error('変形用の部品を確認してください')
 return geos
}
export function seven(root,rig,geos){
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
 material.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 finish;varying vec3 vFinish;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFinish=finish;')
  s.fragmentShader='varying vec3 vFinish;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.x;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vFinish.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance=diffuseColor.rgb*vFinish.z*8.0;')
 }
 const anchors=new Map([[root,new V()]]),nodes=[]
 function joint(parent,name,x,y,z,...names){
  const a=new V(x,y,z),g=new T.Group()
  parent.add(g);g.name=name;g.position.copy(a).sub(anchors.get(parent));anchors.set(g,a)
  for(const key of names){
   const geo=geos.get(key)
   if(!geo)throw Error(key)
   const mesh=new T.Mesh(geo,material);mesh.name=key;mesh.position.copy(a).negate();mesh.castShadow=mesh.receiveShadow=true;g.add(mesh)
  }
  nodes.push(g);return g
 }
 const waist=joint(root,'骨盤',0,5.37,0,'腰部')
 const torso=joint(root,'背骨',0,5.37,0,'腰の旋回部')
 const chest=joint(torso,'胸',0,7.23,0,'胸部・前面')
 const neck=joint(torso,'首',0,8.12,0,'頸部','背中のガラス枠1','背中のガラス枠-1')
 const head=joint(neck,'頭',0,8.31,0,'頭部旋回')
 const eyes=joint(head,'両眼',-.10,8.409,-.457);eyes.scale.setScalar(1.07)
 const lamps=optics(eyes)
 const pack=joint(torso,'噴射口',0,6.8,-.52)
 const sides=[-1,1].map(s=>{
  const k=String(-s)
  const wing=joint(torso,'背扉',s*1.16,7.84,.64,'背面ドア'+k)
  const shoulder=joint(torso,'車軸',s*1.93,8.05,.21,'肩部ユニット'+k)
  const arm=joint(shoulder,'腕',s*1.94,7.83,.28,'上腕'+k,'肘'+k)
  const elbow=joint(arm,'肘',s*2.27,6.65,.41,'前腕'+k)
  const hand=joint(elbow,'手',s*2.5,5.09,-.38,'拳'+k)
  const shield=joint(elbow,'盾',s*3.15,5.6,.39,'前腕ドア'+k)
  const hip=joint(root,'股',s*.821,5.373,.022,'大腿'+k)
  const knee=joint(hip,'膝',s*1.266,3.374,.047,'膝とすね'+k)
  const foot=joint(knee,'足',s*1.835,.687,.416,'足首・足先'+k)
  const palm=joint(hand,'掌',s*2.5,4.76,-.45)
  const heel=joint(foot,'踵',s*1.91,.065,.25)
  return {s,arm,shoulder,elbow,hand,palm,shield,hip,knee,foot,heel,wing}
 })
 const jets=engines(pack,sides.map(({s,palm,heel})=>({s,hand:palm,foot:heel})))
 // ローカル空間で解決。車体の傾きや飛行姿勢は呼出側で全体に一度だけ掛ける。
 const scratch=new M(),offset=new M(),local=new Map([[root,new M()]])
 for(const n of nodes)local.set(n,new M())
 const resolve=()=>{for(const n of nodes){n.updateMatrix();local.get(n).multiplyMatrices(local.get(n.parent),n.matrix)}}
 const trans=(x,y,z)=>offset.makeTranslation(x,y,z)
 const a1=new V(),b1=new V(),up=new V(0,1,0)
 const endpoints=[]
 for(let j=0;j<6;j++){
  const tube=new T.Mesh(new T.CylinderGeometry(.046,.062,1,12),new T.MeshStandardMaterial({color:0x59616a,metalness:.62,roughness:.29}))
  root.add(tube);endpoints.push(new V())
  rig.struts[j]=(to,v)=>{
   const from=endpoints[j],d=to.distanceTo(from)
   tube.visible=v>.001&&v<.84&&d>.085
   if(!tube.visible)return
   tube.position.lerpVectors(from,to,.5);tube.quaternion.setFromUnitVectors(up,a1.subVectors(to,from).normalize())
   const f=smooth(v,0,.06)*(1-smooth(v,.59,.84));tube.scale.set(f,d,f)
  }
 }
 const platePos=new V(),plateQ=new T.Quaternion(),plateScale=new V(),baseQ=new T.Quaternion()
 const unit=new V(1,1,1)
 const swing=new M()
 // 原型の開いた脚を基準に、接地点から膝を前方へ解く。
 const axis=new V(),pole=new V(),thigh=new V(),shin=new V(),bind=new V()
 const q=new T.Quaternion(),lower=q.clone(),soleQ=q.clone()
 function plant(hip,knee,foot,s,x,y,z,pitch,w,yaw=.413,blade=0){
  const l=knee.position.length()*K,r=foot.position.length()*K
  axis.set(x,y,z).sub(hip.position)
  // 蹴り抜きは膝を逆に折らず、伸び切る直前だけ滑らかに減速する。
  const limit=l+r-.0001,dist=axis.length()
  const d=blade&&dist>limit-.20?limit-Math.max(0,limit+.20-dist)**2/.8:Math.min(limit,dist)
  const h=(l*l-r*r+d*d)/(2*d)
  axis.normalize()
  pole.set(0,0,-1).addScaledVector(axis,axis.z).normalize()
  if(blade){
   bind.set(-s*.78,1,-.5)
   bind.addScaledVector(axis,-axis.dot(bind)).normalize()
   pole.lerp(bind,blade).normalize()
  }
  thigh.copy(axis).multiplyScalar(h).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-h*h)))
  shin.copy(axis).multiplyScalar(d).sub(thigh)
  q.setFromUnitVectors(bind.copy(knee.position).normalize(),thigh.normalize())
  lower.setFromUnitVectors(bind.copy(foot.position).normalize(),shin.normalize())
  soleQ.setFromEuler(new T.Euler(pitch,s*yaw,-s*blade*1.20,'YXZ'))
  hip.quaternion.slerp(q,w)
  knee.quaternion.slerp(q.invert().multiply(lower),w)
  foot.quaternion.slerp(lower.invert().multiply(soleQ),w)
 }

 return (v,st)=>{
  const u=(a,b)=>smooth(v,a,b),a=stance(st),t=st.t||0,air=!!st.jet
  const rise=u(.115,.86),stand=u(.18,.86),lock=u(.81,1)
  const settle=.105*Math.sin(PI*lock),mv=air?0:(st.move||0)*lock*(1-(st.jump||0)),run=st.run||0,ph=2*PI*(st.phase||0)
  const jump=st.jump||0,breath=.015*Math.sin(t*1.65)*lock*(1-mv)
  const recoil=Math.sin(PI*u(.825,.97))*(1-u(.902,.97))
  const fold=1-stand,slide=u(.07,.7),carried=u(.54,.765)
  const length=4.6+4.6*run,contact=(2.4+.2*run)/length
  const clock=(st.phase||0)-.01,cycle=2*PI*(clock-contact*.5)
  // 回し蹴りは膝を外へ上げ、腰を先行させて足先を振り抜く。
  const kt=st.attack?.t||0
  const sweep=smooth(kt,.30,.60)
  const pivot=a.weight*(.36+1.59*sweep)*(1-smooth(kt,.68,1.03))
  const angle=1.16-2.32*smooth(kt,.32,.60)+1.82*smooth(kt,.61,.88)
  const drive=.16*a.load-.19*a.step-.29*a.hit+.12*a.block+.105*a.extend
  const shift=a.side*(.13*a.load-.17*a.hit-.88*a.weight)-mv*(.04+.005*run)*Math.cos(cycle)
  const sink=(st.squat||0)*.42+.17*a.step+.09*a.load+.13*a.weight-.075*a.extend+.14*a.guard+.07*a.block+mv*(.295+.035*run+(.034+.119*run)*Math.cos(2*cycle))
  const waistY=.69+2.63*stand-settle-sink-.13*a.guard
  waist.position.set(shift,waistY,drive+1.15*fold);waist.scale.setScalar(K*(.14+.86*u(.15,.69)))
  waist.rotation.y=a.side*(.23*a.hit-.15*a.load+pivot)
  torso.position.set(shift,.76+2.56*rise-settle+breath-.13*a.guard-sink,drive+.16*(1-rise))
  torso.scale.setScalar(K*(.25+.75*u(.06,.64)))
  torso.rotation.set(-mix(.105,.29,run)*mv-.07*a.hit+.04*a.extend-.075*a.guard,-(.17-.035*run)*Math.sin(cycle)*mv+a.side*(.38*a.hit-.19*a.load+pivot+.15*a.guard),-.18*(st.turn||0)*mv+a.side*(.03*a.hit+1.02*a.extend),'YXZ')
  chest.scale.setScalar(1.03*u(.19,.53)-.03*u(.53,.64))
  chest.rotation.x=-.058*recoil
  chest.position.z=-.039*recoil
  neck.scale.setScalar(u(.48,.83));head.scale.setScalar(u(.53,.88))
  head.rotation.set(.72*(1-u(.62,.94))-.064*recoil+(.075*(1-run)+.03*Math.sin(2*ph))*mv,-(.4+.45*a.brace)*torso.rotation.y-.18*(st.turn||0),-.32*a.side*a.extend)
  lamps(smooth(st.night||0,.22,.62)*u(.89,1));jets(st)
  for(const {s,wing,shoulder,arm,elbow,hand,shield,hip,knee,foot} of sides){
   const beat=ph+(s<0?0:PI),sw=s*Math.sin(cycle)*mv,stride=sw*mix(.47,.92,run)
   const active=s===a.side,hit=active?a.hit:0,draw=active?a.load:0,kick=active?a.chamber:0,extend=active?a.extend:0
   wing.scale.setScalar(u(.21,.72));wing.rotation.set(-1.48*(1-u(.28,.74)),s*.56*(1-u(.35,.82)),s*.2*Math.sin(PI*u(.33,.81)))
   shoulder.position.x=s*(1.93+.46*Math.sin(PI*slide))
   shoulder.scale.setScalar(.08+.92*u(.08,.54));shoulder.rotation.y=s*.87*(1-u(.11,.59))
   arm.scale.setScalar(.24+.76*u(.16,.71))
   arm.rotation.set(-stride+.47*a.brace+1.17*hit-.85*draw-.63*kick+.18*a.guard+(active?0:.37*a.load-.27*a.hit+.28*a.chamber)-.52*jump,s*(.72*a.guard+.085*hit+.25*kick),s*(.62*Math.sin(PI*u(.11,.81))-.35*a.guard+.083*a.brace+.36*kick),'YXZ')
   elbow.rotation.x=1.93*(1-u(.31,.81))+mv*(.32+.73*run)+1.27*a.brace-1.38*hit+.23*draw+.16*a.guard-.47*kick
   hand.scale.setScalar(u(.4,.77));hand.rotation.x=-.59*(1-u(.55,.8))
   hand.rotation.y=0
   if(a.step&&!air){
    const thrust=active?a.hit:a.load*.68,back=active?a.load:a.hit
    arm.rotation.set(.32*a.brace-.91*back,0,s*.045*a.brace,'YXZ')
    elbow.rotation.x=mix(1.12*a.brace+.24*back,-.57,thrust)
    // 肘の初期曲げを相殺し、胸の回転にかかわらず正面を狙う。
    if(thrust){
     bind.copy(hand.position).applyQuaternion(elbow.quaternion).add(elbow.position).normalize()
     axis.set(-s*.23,-.04,-1).normalize().applyQuaternion(q.copy(torso.quaternion).invert())
     lower.setFromEuler(new T.Euler(1.59,0,0))
     q.setFromUnitVectors(bind.applyQuaternion(lower),axis).multiply(lower)
     arm.quaternion.slerp(q,thrust)
     hand.rotation.y=s*.83*thrust
    }
   }
   if(a.weight&&!air){
    arm.rotation.set(.41*a.weight-.79*kick,.49*s*a.weight,s*(.22*a.weight+.29*kick),'YXZ')
    elbow.rotation.x=1.1*a.weight
   }
   shield.scale.setScalar(u(.29,.74));shield.rotation.x=.55*(1-u(.22,.76))
   const lift=Math.max(0,Math.sin(beat))*mv
   hip.position.set(s*(.49+.331*stand),waistY,1.16*fold+.022)
   hip.scale.setScalar(K*(.16+.84*u(.145,.765)))
   // かかとを引き上げ、すねを折り、最後に足裏を接地。曲げ角は股と足首の距離から求める。
   const L1=1.18,L2=1.586,reach=stride,dy=Math.max(.53,waistY-.556-lift*(.43+.62*run))
   const d=Math.min(L1+L2,Math.hypot(dy,reach))
   const bent=Math.acos(T.MathUtils.clamp((d*d-L1*L1-L2*L2)/(2*L1*L2),-1,1))
   hip.quaternion.identity();knee.quaternion.identity();foot.quaternion.identity()
   hip.rotation.x=fold*.95+stand*(Math.atan2(reach,dy)+Math.atan2(L2*Math.sin(bent),L1+L2*Math.cos(bent)))+1.39*kick+.35*jump
   knee.rotation.x=-1.94*fold-stand*bent-1.24*kick+1.19*extend-.51*jump
   foot.rotation.x=-hip.rotation.x-knee.rotation.x-.19*lift+.2*extend
   foot.scale.setScalar(.26+.74*u(.19,.515))
   hip.rotation.z=0
   if(mv>0){
    const time=clock+(s>0?.5:0),p=time-Math.floor(time)
    const f=Math.max(0,(p-contact)/(1-contact)),arc=Math.sin(PI*f)
    const z=length*(p-contact*.5-smooth(f))-(.13+.42*run)*arc*Math.sin(2*PI*f)
    const pitch=arc*(f-.62)*(.95+run)
    hip.position.x+=shift-s*.36*mv
    plant(hip,knee,foot,s,s*(.50-.135*run+.025*arc),.555+arc*(.40+.76*run),(.045-.045*run)+z,pitch,mv*(1-Math.max(kick,extend,jump)))
   }
   // 踏み込みの後は足を固定し、骨盤だけを打撃方向へ送る。
   const combat=Math.max(a.step,a.weight,a.guard)
   if(combat&&!air){
    hip.position.x+=shift+s*.821*(Math.cos(pivot)-1);hip.position.z+=drive-s*a.side*.821*Math.sin(pivot)
    const lead=active?0:a.step,raise=lead*(1-lead)
    const radius=1.1+2.56*extend
    const fx=s*mix(1.42-.35*lead-.36*a.guard,radius*Math.sin(angle),kick)
    const fy=.555+.55*raise+1.85*kick+3.12*extend
    const fz=.25-1.02*lead-.46*a.guard*(active?-1:1)-kick*(.25+radius*Math.cos(angle))
    plant(hip,knee,foot,s,fx,fy,fz,.82*extend-.16*kick,smooth(combat,0,.7),.31*lead+.45*kick-angle*kick+.14*a.guard-(active?0:.69*a.weight),kick)
   }
   if(air){
    const dive=st.dive||0,leap=st.leap||0
    arm.rotation.set(-.24-.19*dive-.34*leap,0,s*(.41-.3*dive));elbow.rotation.x=.13-.08*dive
    hip.rotation.x=.15*s*(1-dive)+.076+leap*(.43+.21*s);hip.rotation.z=s*(.097-.052*dive)
    knee.rotation.x=-.23*(1-dive)-.026-leap*(.71+.17*s);foot.rotation.x=-hip.rotation.x-knee.rotation.x
   }
  }
  resolve()
  // 後輪が支える間に両脚を展開。接地後は足裏を基準に全体の高さを逆算する。
  let drop=0
  if(!air&&v<1){
   const sole=local.get(sides[0].foot)
   drop=(sole.elements[13]-.939*sole.elements[5])*u(.218,.452)*(1-u(.96,1))
   torso.position.y-=drop;waist.position.y-=drop
   for(const leg of sides)leg.hip.position.y-=drop
   resolve()
  }
  for(const [j,{s,shoulder,knee,elbow}] of sides.entries()){
   rig.feet[j].set(0,-.939,-.41).applyMatrix4(local.get(sides[j].foot))
   const f=local.get(shoulder),h=local.get(knee),e=local.get(elbow)
   rig.wheels[j].copy(f).multiply(trans(.395*s,.059,-.016)).multiply(swing.makeRotationY((s>0?PI:0)+s*.36)).multiply(swing.makeScale(2.22,1.995,1.995))
   rig.wheels[j+2].copy(h).multiply(trans(s*1.09,-1.763,.456)).multiply(swing.makeRotationZ(s*.116)).multiply(swing.makeRotationY(s>0?PI:0)).multiply(swing.makeScale(2.21,2.1,2.1))
   endpoints[j].setFromMatrixPosition(f);endpoints[j+2].setFromMatrixPosition(h);endpoints[j+4].setFromMatrixPosition(e)
   const slideOut=u(.18,.41)
   endpoints[j].lerp(a1.set(s*.59,.48+.45*rise,-1.38),1-slideOut)
   endpoints[j+2].lerp(a1.set(s*.63,.44+.45*rise,1.39),1-slideOut)
   endpoints[j+4].lerp(a1.set(s*.76,.88+.46*rise,.52),1-slideOut)
   const shield=rig.shields[j?'right':'left']
   shield.copy(e).multiply(trans(s*.835,-1.04,-.03)).multiply(swing.makeRotationX(-.38)).multiply(swing.makeScale(.66,.72,.74)).multiply(trans(-s*.81,-1,-.52))
  }
  // ナンバーの中心を基準に、グリルの土台と車両の前面を同じ軌道で運ぶ。
  scratch.copy(local.get(chest)).multiply(trans(0,-.297,-1.686))
  if(v>.19)scratch.decompose(platePos,plateQ,plateScale)
  else{platePos.setFromMatrixPosition(scratch);plateQ.identity()}
  const plateLock=u(.22,.565)
  b1.set(0,.456+3.35*rise-.94*drop,-2.418+.59*u(.135,.57)).lerp(platePos,plateLock)
  const f=1-.984*carried
  rig.plate.compose(b1,plateQ.slerp(baseQ,1-plateLock),unit.setScalar(1-.174*plateLock))
  rig.nose.makeScale(f,f,f*(1-.56*slide)).setPosition(0,b1.y-.456*f,b1.z+2.418*f*(1-.56*slide)+.398*u(.528,.61))
  const core=1-.922*u(.208,.725)
  rig.body.makeRotationX(-1.29*u(.25,.68)).scale(a1.set(1-.8*u(.32,.82),core,1-.93*u(.106,.62)))
    .setPosition(0,3.84*rise-.61*drop,.95*slide)
 }
}