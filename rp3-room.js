// RP3の室内を車体と同じメートル座標で組む。前方は -Z。
import * as T from 'three';
import {RoundedBoxGeometry} from './rounded.js';
import {merge,paint} from './models.js';
import {CITY,CITY_GL} from './optics.js';

export function seats(inside=false){
 const parts=[],cloth=0x424047,leather=0x28272c,welt=0x999498;
 function pad(x,y,z,w,h,d,r,c,tilt=0){
  parts.push(paint(new RoundedBoxGeometry(w,h,d,1,r).rotateX(tilt).translate(x,y,z),c))
 }
 for(const [z,xs] of [[-.38,[-.362,.362]],[.59,[-.362,.362]],[1.57,[-.465,0,.465]]]){
  const bench=z>1;
  for(const x of xs){
   const w=bench?.46:.507;
   pad(x,.508,z,.413,.189,.448,.024,0x1a1b20);
   pad(x,.657,z,w,.154,.514,.064,leather,.07);
   pad(x,.724,z-.01,w-.134,.052,.465,.026,cloth,.07);
   // 運転者の視点に背もたれの断面が入らないよう着座中だけ省く
   if(inside&&z<0&&x>0)continue;
   pad(x,.989,z+.236,w-.036,.613,.152,.07,leather,.16);
   pad(x,1.002,z+.161,w-.143,.493,.059,.029,cloth,.16);
   for(const s of [-1,1]){
    pad(x+s*(w/2-.052),.988,z+.177,.099,.516,.158,.048,leather,.16);
    pad(x+s*(w/2-.096),.99,z+.113,.004,.46,.005,.002,welt,.16);
    pad(x+.069*s,1.328,z+.283,.012,.112,.012,.005,0x99999a);
    if(!bench&&(z>0||x*s<0))pad(x+.249*s,.896,z-.006,.068,.073,.374,.032,leather)
   }
   for(let j=0;j<4;j++)pad(x,.833+j*.087,z+.103+j*.014,w-.206,.004,.005,.001,leather,.16);
   pad(x,1.445,z+.273,bench?.226:.269,.217,.15,.063,leather,-.11);
   pad(x,1.442,z+.207,bench?.181:.218,.167,.051,.025,cloth,-.11)
  }
 }
 // 天井は前後のガラスの内側で止め、左右の肩はルーフの絞りに合わせて下げる。
 pad(0,1.75,.762,1.286,.048,2.63,.023,0x928f8b);
 for(const s of [-1,1]){
  pad(s*.648,1.722,.764,.114,.078,2.60,.033,0x676465);
  pad(s*.699,1.696,.782,.051,.052,2.54,.021,0x242329);
  pad(s*.711,1.64,.804,.049,.057,2.568,.014,0x24252a);
  for(const z of [.202,1.17]){
   pad(s*.531,1.71,z,.116,.039,.182,.015,0x8e8c87);
   pad(s*.531,1.687,z,.084,.012,.135,.005,0x292931);
   for(let j=-3;j<=3;j++)pad(s*.531,1.68,z+.017*j,.08,.005,.006,.002,0x92918b)
  }
  for(const z of [-.05,1.108,2.026]){
   pad(s*.725,1.34,z,.063,.702,.093,.025,0x3d3b3b);
   pad(s*.685,1.216,z+.005,.019,.504,.052,.006,0x1b1c1f);
   pad(s*.676,1.493,z,.044,.064,.089,.014,0x615e60)
  }
  for(const z of [-.333,.511,1.46]){
   pad(s*.631,1.628,z,.031,.034,.174,.014,0xbcbab3);
   for(const a of [-1,1])pad(s*.631,1.65,z+a*.077,.038,.061,.03,.01,0xbcbab3)
  }
  if(!inside){
   pad(s*.755,.722,1.616,.112,.574,.998,.036,leather);
   if(s<0){pad(-.755,.722,-.843,.112,.574,1.54,.036,leather);continue}

   pad(.755,.722,-1.32,.112,.574,.57,.036,leather);continue
  }
  pad(s*.755,.722,.314,.112,.574,3.641,.036,leather);
  pad(s*.699,.794,.331,.071,.084,3.38,.03,cloth)
 }
 pad(0,1.71,.342,.222,.045,.128,.014,0x898681);
 pad(0,1.682,.342,.172,.015,.078,.006,0xe3ded2);
 pad(0,1.673,2.095,1.41,.131,.167,.042,0x898783);
 if(inside)pad(0,.738,2.136,1.467,.54,.118,.028,leather);
 if(inside)pad(.215,1.319,2.154,.049,.642,.053,.011,0x2a292b);
 for(const s of [-1,1])pad(s*.652,1.341,2.109,.144,.693,.144,.041,0x4d4b49);
 pad(0,.395,.215,1.53,.053,3.87,.015,0x222125);
 if(!inside){
  pad(0,.855,-1.237,1.53,.44,.605,.061,leather);
  pad(0,1.077,-1.322,1.575,.065,.647,.032,0x33343b);
  pad(.227,1.135,-1.37,.681,.113,.224,.041,leather);
  pad(0,.91,-.911,.315,.275,.118,.019,0x16181d);
  pad(.36,.997,-.917,.119,.122,.265,.024,leather);
  // ガラスの内側に収める。前方（-Z）の先端と上端に余裕を持たせる。
  pad(.006,1.547,-.889,.244,.075,.039,.019,0x18191c);
  pad(0,1.609,-.873,.046,.118,.042,.012,leather,.83)
 }
 const g=merge(parts),m=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,envMapIntensity:.46});
 const o=new T.Mesh(g,m);o.receiveShadow=true;
 if(inside){
  const tint=new T.MeshBasicMaterial({color:0x142536,opacity:.41,transparent:true,side:T.DoubleSide,depthWrite:false});
  for(const s of [-1,1]){
   const side=new T.Mesh(new T.PlaneGeometry(2.128,.68),tint);
   side.rotation.y=Math.PI/2;side.position.set(s*.769,1.303,1.014);o.add(side)
  }
  const back=new T.Mesh(new T.PlaneGeometry(1.42,.696),tint);
  back.position.set(0,1.308,2.18);o.add(back)
 }
 return o
}
export function shell(panes){
 const group=new T.Group();group.matrixAutoUpdate=false;group.visible=false;
 group.add(seats());
 const steering=new T.Group();group.add(steering);
 steering.position.set(.36,1.012,-.801);steering.rotation.order='YXZ';steering.rotation.x=-.4;
 const mat=new T.MeshStandardMaterial({color:0x18191e,roughness:.63});
 steering.add(new T.Mesh(new T.TorusGeometry(.173,.018,12,48),mat),new T.Mesh(new RoundedBoxGeometry(.167,.121,.067,2,.028),mat));
 for(const a of [0,Math.PI,1.57]){
  const spoke=new T.Mesh(new RoundedBoxGeometry(.146,.031,.039,1,.011),mat);
  spoke.rotation.z=a;spoke.position.set(.098*Math.cos(a),.098*Math.sin(a),0);steering.add(spoke)
 }
 const sash=new T.Group();sash.matrixAutoUpdate=false;group.add(sash);
 const doors={}
 const trim=new T.MeshStandardMaterial({color:0x25252c,roughness:.72})
 const silver=new T.MeshStandardMaterial({color:0x99999c,metalness:.65,roughness:.3})
 function panel(parent,x,y,z,w,h,d,mat=trim){
  const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.012),mat)
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 for(const name of ['left','right','gate','leaf']){
  const part=doors[name]=new T.Group();part.matrixAutoUpdate=false;group.add(part)
  if(name==='left'||name==='right'){
   const s=name==='left'?-1:1
   panel(part,s*.77,.65,.506,.115,.705,1.13)
   panel(part,s*.697,.771,.47,.062,.09,.73)
   panel(part,s*.701,.864,.081,.034,.15,.038,silver)
   for(const z of [-.028,1.083])panel(part,s*.768,1.34,z,.038,.68,.044).rotation.z=s*.093
   panel(group,s*.746,.293,.508,.19,.047,1.145)
   for(let j=0;j<3;j++)panel(group,s*(.73+j*.031),.319,.498,.012,.007,1.03,silver)
  }else{
   const left=name==='leaf',x=left?-.194:.408,w=left?.82:.364
   panel(part,x,.677,2.257,w,.615,.092)
   panel(part,x,.721,2.202,w*.72,.082,.025)
   panel(part,x,1.667,2.212,w,.054,.058)
   for(const sign of [-1,1])panel(part,x+sign*(w/2-.016),1.319,2.231,.034,.694,.049).rotation.x=-.062
   panel(part,x,.436,2.194,.134,.037,.027,silver)
  }
 }
 // 横扉のヒンジを受ける縦枠は上開き時だけゲートと一緒に動く。
 panel(doors.gate,-.614,1.028,2.218,.041,1.338,.067)
 panel(doors.gate,0,1.694,2.22,1.25,.043,.06)
 for(const y of [.62,1.397])panel(doors.gate,-.619,y,2.265,.032,.082,.06,silver)
 const stays=[]
 for(const side of [-1,1]){
  const base=new T.Vector3(side*.609,1.255,2.146),tip=new T.Vector3(side*.613,.925,2.231)
  const axis=new T.Vector3(0,1,0),v=new T.Vector3()
  const tubes=[.015,.008].map((r,i)=>{
   const mesh=new T.Mesh(new T.CylinderGeometry(r,r,1,10),i?silver:trim)
   group.add(mesh);return mesh
  })
  stays.push(()=>{
   v.copy(tip).applyMatrix4(doors.gate.matrix).sub(base)
   const length=v.length();v.normalize()
   for(let i=0;i<2;i++){
    const tube=tubes[i],a=i?.30:0,b=i?length:.31
    tube.position.copy(base).addScaledVector(v,(a+b)/2)
    tube.scale.y=b-a;tube.quaternion.setFromUnitVectors(axis,v)
   }
  })
 }
 panel(group,0,.383,2.193,1.25,.056,.16)
 for(const [geometry,privacy,opening] of panes){
  const m=new T.MeshStandardMaterial({color:privacy?0x14202a:0x415561,transparent:true,opacity:privacy?.81:.325,roughness:.095,metalness:.16,depthWrite:false,envMapIntensity:.58,side:T.DoubleSide});
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,CITY);
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+CITY_GL).replace('#include <opaque_fragment>',`
   vec3 ray=normalize(vViewPosition);
   vec3 dir=inverseTransformDirection(reflect(-ray,normal),viewMatrix);
   vec3 wp=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec4 rr=street(dir,wp,.18);
   float rim=pow(1.-clamp(dot(normal,ray),0.,1.),3.);
   outgoingLight=mix(outgoingLight,rr.rgb/max(rr.a,.04),clamp(rr.a*(.27+.51*rim),0.,.8));
   diffuseColor.a=mix(diffuseColor.a,.96,rim);
   #include <opaque_fragment>`)
  };
  const glass=new T.Mesh(geometry,m);glass.renderOrder=2;(opening===true?sash:doors[opening]||group).add(glass)
 }
 return {group,steering,sash,doors,stays}
}