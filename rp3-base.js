import {seven,loadSeven} from './rp3-seven.js'
import * as T from 'three'
import {RoundedBoxGeometry} from './rounded.js'
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function add(p,geo,m,x,y,z){const q=new T.Mesh(geo,m);p.add(q);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;return q}
function box(p,m,x,y,z,w,h,d,r=0){return add(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function cyl(p,m,x,y,z,r,h,b=r){return add(p,new T.CylinderGeometry(r,b,h,16),m,x,y,z)}
function rod(p,m,a,b,r=.016){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=cyl(p,m,...a,r,v.length())
 o.position.addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
const mat=(color,metalness=.14)=>new T.MeshStandardMaterial({color,metalness,roughness:metalness>.5?.28:.66})
const wine=mat(0x831834,.58),iron=mat(0x333944,.66),black=mat(0x111720),silver=mat(0xbfc8d2,.76),brass=mat(0xd69a42,.61)
const glow=color=>new T.MeshBasicMaterial({color,toneMapped:false})
const led=glow(0x7bfcff),warm=glow(0xffdf9b),oak=mat(0xb57841),cloth=mat(0x38544e),tan=mat(0xe1b980)
function campsite(root){
 const roof=group(root,0,1.81,.49),awning=group(root,-.71,1.83,.32),kitchen=group(root,0,.42,2.04),patio=group(root,-2.18,-.03,.37)
 box(roof,cloth,0,.377,0,1.26,.78,2.49,.085)
 box(roof,wine,0,.815,0,1.48,.134,2.73,.064)
 box(roof,black,0,.751,0,1.41,.042,2.64)
 for(let s of [-1,1]){
  box(roof,tan,s*.625,.411,0,.04,.494,1.82,.019)
  box(roof,black,s*.649,.41,0,.018,.395,1.715)
  for(let j=-2;j<=2;j++)box(roof,cloth,s*.66,.41,j*.33,.02,.392,.022)
  for(let z of [-1.14,1.14])rod(roof,silver,[s*.67,0,z],[s*.67,.75,z*.72],.023)
 }
 box(roof,tan,0,.39,1.241,.91,.43,.03)
 box(roof,black,0,.39,1.26,.8,.35,.02)
 box(awning,cloth,-1.38,.131,0,2.84,.047,3.38).rotation.z=-.085
 box(awning,tan,-2.78,.175,0,.045,.165,3.4)
 for(const z of [-1.64,1.64]){
  rod(awning,iron,[-2.76,-1.87,z],[-2.76,.25,z],.024)
  rod(awning,brass,[0,.018,z],[-2.8,.26,z],.018)
  rod(awning,cloth,[-2.76,-.24,z],[-2.26,.21,z])
 }
 for(let j=0;j<=10;j++){
  const z=(j-5)*.303,y=.102-.21*Math.sin(Math.PI*j/10)
  if(j)rod(awning,black,[-2.73,.102-.21*Math.sin(Math.PI*(j-1)/10),z-.303],[-2.73,y,z],.007)
  cyl(awning,warm,-2.73,y-.034,z,.029,.065,.037)
 }
 box(kitchen,iron,0,.185,.62,1.08,.37,1.23,.034)
 box(kitchen,oak,0,.388,.63,1.18,.061,1.31,.02)
 for(const x of [-.274,.274]){
  box(kitchen,oak,x,.18,1.248,.513,.307,.029,.012)
  box(kitchen,silver,x,.26,1.276,.193,.018,.031)
 }
 box(kitchen,silver,.29,.421,.923,.397,.025,.4,.012);box(kitchen,black,.29,.433,.923,.339,.008,.34)
 rod(kitchen,silver,[.46,.43,.714],[.46,.682,.714],.014);rod(kitchen,silver,[.46,.68,.714],[.31,.68,.86],.014)
 box(kitchen,black,-.25,.46,.89,.467,.083,.423,.02)
 cyl(kitchen,silver,-.25,.615,.89,.129,.235,.153);cyl(kitchen,black,-.25,.741,.89,.133,.022)
 rod(kitchen,black,[-.36,.64,.89],[-.51,.69,.89],.026)
 rod(kitchen,silver,[-.149,.617,.89],[-.058,.73,1.02],.025)
 for(const s of [-1,1]){
  const chair=group(patio,0,0,s*.86);chair.rotation.y=s*.19
  box(chair,cloth,0,.406,0,.54,.059,.495,.027)
  box(chair,cloth,0,.697,s*.295,.54,.59,.046,.022).rotation.x=s*.2
  for(const x of [-.252,.252]){
   for(const a of [-1,1])rod(chair,silver,[x,0,a*.25],[x,.46,-a*.245])
   rod(chair,oak,[x,.44,s*.23],[x,1,s*.364],.02)
   rod(patio,iron,[x,0,s*.235],[x,.474,-s*.235])
  }
 }
 for(let j=-4;j<=4;j++)box(patio,oak,j*.098,.485,0,.094,.04,.55,.009)
 cyl(patio,warm,0,.66,0,.083,.215)
 for(const y of [.547,.778])cyl(patio,iron,0,y,0,.108,.067,.127)
 for(const x of [-.29,.29]){
  cyl(patio,tan,x,.561,0,.055,.113);cyl(patio,black,x,.62,0,.048,.005)
  add(patio,new T.TorusGeometry(.034,.008,6,14),tan,x+.057,.566,0)
 }
 const light=new T.PointLight(0xffba6a,3.8,3.8);light.position.set(0,.77,0);patio.add(light)
 return t=>{
  const a=ease(t/.49),b=ease((t-.18)/.53),c=ease((t-.55)/.45)
  roof.scale.y=a;awning.scale.x=b;awning.scale.y=.01+.99*b
  kitchen.scale.z=ease((t-.36)/.64);patio.scale.setScalar(c)
  for(const part of [roof,awning,kitchen,patio])part.visible=part.scale.x*part.scale.y*part.scale.z>.001
 }
}
export async function special(parent){
 const geos=await loadSeven()
 const base=group(parent),bot=group(parent),shields={left:new T.Matrix4(),right:new T.Matrix4()}
 for(const p of [base,bot])p.matrixAutoUpdate=p.visible=false
 let camp,robot
 const rig={feet:[new T.Vector3(),new T.Vector3()],shields,struts:[],wheels:Array.from({length:4},()=>new T.Matrix4()),plate:new T.Matrix4(),nose:new T.Matrix4(),body:new T.Matrix4()}
 return {...rig,hide(){base.visible=bot.visible=false},update(m,state){
  const t=state?.camp||0,v=state?.robot||0
  base.visible=t>0;bot.visible=v>0
  for(const p of [base,bot])if(p.visible){p.matrix.copy(m);p.matrixWorldNeedsUpdate=true}
  if(t)(camp??=campsite(base))(t)
  if(v)(robot??=seven(bot,rig,geos))(v,state)
 }}
}
