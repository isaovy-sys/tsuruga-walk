import * as T from 'three'
import {merge,paint,box,cyl} from './models.js'
const steel='#90999d',ink='#20232a',glass='#253945',white='#ecece4'
const bar=(a,b,r,c)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),7);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...A.lerp(B,.5).toArray());return paint(g,c)}
const ball=(x,y,z,w,h,d,c)=>paint(new T.SphereGeometry(1,12,9).scale(w,h,d).translate(x,y,z),c)
function batch(root,g,n,m){
 const I=new T.InstancedMesh(g,m,n)
 I.castShadow=I.receiveShadow=true;I.count=0;I.frustumCulled=false;root.add(I);return I
}
export function freight(group,K,WU){
 const fleet={},M=new T.Matrix4(),A=new T.Matrix4(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.19})
 for(const big of [true,false]){
 const L=big?10.9:5.35,w=big?2.41:1.89,h=big?3.68:2.76,cab=big?2.12:1.69,r=big?.49:.35,f=-L/2,b=L/2,s=f+cab+.16,painted=big?'#186575':'#eae9df',belt=big?'#1c5462':'#2b8377',Y=big?1.14:.85,H=big?2.99:2.27
 const g=[],B=(x,y,z,W,T,D,c)=>g.push(box(W,T,D,x,y,z,c))
 B(0,r+.09,0,w*.68,.26,L-.1,ink)
 B(0,(Y+h)/2,(b+s)/2,w,h-Y,b-s,'#cdd2d3')
 B(0,(H+r)/2,f+cab/2,w-.09,H-r,cab,painted)
 B(0,H-.48,f-.018,w-.25,.72,.04,glass)
 B(0,H-.09,f+.06,w-.11,.07,.35,ink)
 B(0,r+.47,f-.04,w*.57,.47,.1,ink)
 B(0,r-.05,f-.02,w-.09,.28,.14,steel)
 B(0,Y+.64,(b+s)/2,w+.014,.22,b-s,belt)
 B(0,h-.05,(b+s)/2,w+.06,.12,b-s+.05,white)
 B(0,r-.08,b-.08,w,.14,.16,steel)
 for(let i=0;i<4;i++)B(0,r+.29+i*.12,f-.094,w*.5,.042,.024,steel)
 for(let j=Y+.9;j<h-.1;j+=.14)B(0,j,(b+s)/2,w+.016,.023,b-s,'#a3abad')
 for(let d of [-1,1]){
  B(d*w*.248,(h+Y)/2,b+.018,w*.482,h-Y-.1,.05,'#e4e5df')
  B(d*w*.16,(h+Y)/2,b+.06,.04,h-Y-.22,.06,steel)
  B(d*w*.39,r+.26,f-.062,.34,.17,.06,'#fcf5ce')
  B(d*w*.39,r+.19,b-.015,.35,.16,.07,'#aa2021')
  B(d*(w/2-.035),H-.48,f+cab*.39,.036,.7,cab*.58,glass)
  B(d*(w/2+.075),H-.42,f+.12,.16,.36,.14,ink)
  B(d*w*.44,Y-.28,.04,.065,.22,big?3.8:1.54,steel)
  for(const z of big?[f+1.2,b-2.85,b-1.56]:[f+1,b-1.15]){
   g.push(cyl(r,r,.28,22,d*(w/2-.15),r,z,ink,'z'),cyl(r*.64,r*.64,.04,16,d*(w/2-.006),r,z,steel,'z'),cyl(r*.31,r*.31,.06,14,d*(w/2+.008),r,z,ink,'z'))
  }
 }
 const key=big?'truck':'delivery';K[key]={r,L,w,wp:[]}
 fleet[key]=batch(group,merge(g),12,mat)
 }
 const lamp=batch(group,merge([-1,1].map(d=>box(.32,.125,.04,d*.39,0,0,'#ff3824'))),24,new T.MeshBasicMaterial({vertexColors:true}))
 const list=[...Object.values(fleet),lamp]
 return {begin(){for(const i of list)i.count=0},set(k,m,l){let i=fleet[k];if(!i||i.count>=12)return
 i.setMatrixAt(i.count++,m)
 const {L,r,w}=K[k];if(WU.night.value>.4||l===2){M.makeScale(w,l===2?1.35:.8,1);M.setPosition(0,r+.19,L*.5+.032);lamp.setMatrixAt(lamp.count++,A.multiplyMatrices(m,M))}
 },end(){for(let i of list){i.visible=i.count>0;i.instanceMatrix.needsUpdate=true}}}
}
export function busDwell(S,c,t,u,v){
 if(c.until>t)return 0
 if(c.readyAt>t)return Infinity
 let speed=Infinity
 for(const [x,z] of S.busStops.at(c.x,c.z)){
  const dx=x-c.x,dz=z-c.z,side=dx*v-dz*u,f=dx*u+dz*v
  if(side<.45||side>7||f<-.25||f>24)continue
  speed=Math.min(speed,Math.max(0,(f-1.2)*.75))
  if(f<1.75&&c.v<1){c.until=t+3.6;c.readyAt=t+16;return 0}
 }
 return speed
}

// 人物本体の歩行処理を維持し、身につける物と小動物、自転車だけをまとめて描画
export function neighborhood(S,scene,small,safe){
 const mat=new T.MeshStandardMaterial({roughness:.8,vertexColors:true}),I={},root=new T.Group()
 scene.add(root)
 const make=(k,g,n=12)=>I[k]=batch(root,merge(g),n,mat)
 const ring=(r,w,x,y,z,c)=>paint(new T.TorusGeometry(r,w,6,24).rotateY(Math.PI/2).translate(x,y,z),c)
 const blue='#314e70',sand='#c68346',skin='#d6a886',hair='#352e2b'
 make('bag',[box(.118,.32,.26,0,0,0,'#cb9f68'),box(.12,.06,.27,0,.04,0,'#52715d'),ring(.083,.009,0,.16,0,'#ba9350')],24)
 make('school',[box(.29,.37,.145,0,0,0,blue),box(.26,.145,.05,0,-.06,.084,ink),box(.21,.019,.01,0,-.05,.114,white)],24)
 make('dog',[ball(0,.28,0,.115,.136,.225,sand),ball(0,.407,-.194,.121,.124,.13,sand),ball(0,.385,-.3,.074,.059,.073,white),ball(0,.4,-.36,.034,.028,.025,ink),bar([0,.32,.15],[0,.47,.26],.038,sand),cyl(.103,.11,.038,12,0,.34,-.16,'#ae2923'),...[-1,1].flatMap(s=>[cyl(0,.066,.14,5,s*.072,.527,-.187,sand),ball(.079*s,.435,-.284,.014,.016,.017,ink)])])
 make('paw',[cyl(.04,.026,.23,7,0,-.106,0,sand),ball(0,-.214,-.012,.036,.035,.052,white)],48)
 make('strap',[cyl(.007,.007,1,5,0,0,0,ink)])
 const cycle=[bar([0,.34,-.55],[0,1,-.36],.024,blue),bar([0,.34,.55],[0,.3,.05],.02,blue),bar([0,.34,.55],[0,.85,.18],.021,blue),bar([0,.3,.05],[0,.88,.18],.035,blue),bar([0,.32,.05],[0,.76,-.43],.036,blue),box(.19,.065,.26,0,.86,.18,ink),box(.34,.15,.23,0,.91,-.556,steel),
 ball(0,1.17,.054,.18,.345,.146,'#696457').rotateX(0),ball(0,1.594,-.06,.107,.145,.115,skin),ball(0,1.68,-.04,.123,.105,.136,hair)]
 for(const s of [-1,1]){
  const x=s*.16
  cycle.push(bar([x,1.36,.04],[x,1.19,-.14],.058,'#696457'),bar([x,1.19,-.14],[x,1,-.35],.04,skin),bar([0,1,-.36],[x,1,-.35],.02,ink))
 }
 make('cycle',cycle,6)
 make('wheel',[ring(.315,.028,0,0,0,ink),ring(.282,.012,0,0,0,steel),...Array.from({length:8},(_,i)=>cyl(.005,.005,.56,4,0,0,0,steel).rotateX(i*Math.PI/8))])
 make('leg',[cyl(.059,.078,1,8,0,0,0,blue)],24)
 make('shoe',[box(.095,.076,.21,0,0,0,ink)])
 make('fisher',[box(.4,.6,.28,0,1.14,0,'#526354'),ball(0,1.586,0,.133,.167,.124,skin),cyl(.17,.22,.093,12,0,1.714,0,blue),bar([0,1,-.21],[0,2.4,-3.65],.013,ink),bar([0,2.4,-3.65],[0,-.8,-4.2],.003,steel),box(.44,.33,.3,.58,.18,.14,'#bbd0c9'),...[-1,1].flatMap(s=>[bar([s*.12,.9,0],[s*.17,.12,s*.075],.095,ink),box(.16,.15,.28,s*.17,.08,s*.075-.04,ink),bar([s*.2,1.34,0],[s*.08,1.08,-.39],.068,'#526354')])],6)
 const M=new T.Matrix4(),Q=new T.Matrix4(),V=new T.Vector3(),Y=new T.Vector3(0,1,0),B=new T.Vector3()
 function put(k,x=0,y=0,z=0,a=0){const i=I[k];if(i.count>=i.instanceMatrix.count)return
 Q.makeRotationX(a);Q.setPosition(x,y,z);Q.premultiply(M);i.setMatrixAt(i.count++,Q)}
 function link(k,x,y,z,a,b,c){
 const i=I[k];if(i.count>=i.instanceMatrix.count)return
 V.set(a-x,b-y,c-z);const l=V.length()
 Q.makeRotationFromQuaternion(rot.setFromUnitVectors(Y,V.normalize())).scale(B.set(1,l,1)).setPosition((x+a)/2,(y+b)/2,(z+c)/2).premultiply(M)
 i.setMatrixAt(i.count++,Q)
 }
 const rot=new T.Quaternion(),bikes=[],anglers=[]
 let lastX=1e6,lastZ=1e6
 function roads(F){
  const rs=new Set()
  for(let x=-90;x<=90;x+=15)for(let z=-90;z<=90;z+=15)for(const r of S.rg.at(F.x+x,F.z+z))rs.add(r)
  for(const q of rs){
   if(bikes.length>=(small?2:4))break
   const {r,l,u,v,a}=q
   if(l<28||r.b||r.t||r.m||r.eight||r.ramp||r.c>2||bikes.some(j=>j.r===r))continue
   const o=r.w/2+1.42,x=a[0]+v*o,z=a[1]-u*o
   let start=3,lo=0,long=0
   for(let t=3;t<=l-2;t+=1.2){const X=x+u*t,Z=z+v*t
    if(!safe(X,Z)||S.roadD(X,Z)<.8||S.wg.at(X,Z).some(w=>S.inP(w.p,X,Z))){start=t+1.2;continue}
    if(t-start>long){long=t-start;lo=start}
   }
   if(long>20)bikes.push({x:x+u*lo,z:z+v*lo,u,v,r,t:long*.48,l:long,d:1,a:0})
  }
  for(const w of S.water||[]){
   if(!w.levels||anglers.length>=4)continue
   for(let j=0;j<w.p.length;j++){
    const [x,z]=w.p[j],[X,Z]=w.p[(j+1)%w.p.length],l=Math.hypot(X-x,Z-z)
    if(l<5||w.seams?.includes(j)||Math.hypot(x-F.x,z-F.z)>125)continue
    const u=(Z-z)/l,v=(x-X)/l,A=x+u*2.9,D=z+v*2.9
    if(!safe(A,D)||S.roadD(A,D)<3||Math.abs(S.H(A,D)-w.levels[j])>1.6||anglers.some(p=>Math.hypot(p.x-A,p.z-D)<47))continue
    anglers.push({x:A,z:D,yaw:Math.atan2(u,v)});break
   }
  }
 }
 return function update(dt,F,pp,rain){
  for(const i of Object.values(I))i.count=0
  if(Math.hypot(F.x-lastX,F.z-lastZ)>60){
   lastX=F.x;lastZ=F.z
   for(const arr of [bikes,anglers])for(let i=arr.length-1;i>=0;i--)if(Math.hypot(arr[i].x-F.x,arr[i].z-F.z)>145)arr.splice(i,1)
   roads(F)
  }
  for(const p of anglers){M.makeRotationY(p.yaw).setPosition(p.x,S.H(p.x,p.z)+.06,p.z);put('fisher')}
  for(const p of bikes){
   const {u,v,l}=p
   let x=p.x+u*p.t,z=p.z+v*p.t
   const go=!pp.some(q=>q.on&&Math.hypot(q.x-x-u*p.d,q.z-z-v*p.d)<.8)
   if(go){p.t+=dt*3.55*p.d;p.a+=dt*3.55/.337}
   if(p.t>l-6||p.t<6){p.d*=-1;p.t=Math.min(l-6,Math.max(6,p.t))}
   if(!safe(x,z))continue
   M.makeRotationY(Math.atan2(-u*p.d,-v*p.d)).setPosition(x,S.floor(x,z)+.045,z)
   put('cycle')
   for(const s of [-1,1]){
    put('wheel',0,.345,s*.55,-p.a)
    const a=p.a*.42+s*1.5708,x=s*.095,y=.375+.146*Math.cos(a),z=.032-.146*Math.sin(a),k=.617+.108*Math.cos(a)
    link('leg',x,.932,.15,x,k,-.18);link('leg',x,k,-.18,x,y,z);put('shoe',x,y,z)
   }
  }
  for(let i=0;i<pp.length;i++){
   const p=pp[i];if(!p.on||!Number.isFinite(p.x+p.z+p.yaw)||Math.hypot(p.x-F.x,p.z-F.z)>96)continue
   const c=Math.cos(p.yaw),s=Math.sin(p.yaw),x=p.x-c*(p.side||0),z=p.z+s*(p.side||0),h=S.floor(p.x,p.z)+.04
   M.makeRotationY(p.yaw).scale(V.setScalar(p.scale)).setPosition(x,h,z)
   const cycle=p.cy!=null?p.cy*6.283:p.phase,wave=Math.sin(cycle)*p.walk
   if(i%7===2)put('school',0,1.24,.185)
   if(i%6===1)put('bag',-.307,.612,.12*wave,.17*wave)
   if(i%9!==4||rain||p.cross||p.crossing)continue
   const dx=.69,dz=-.74,X=x+(c*dx+s*dz)*p.scale,Z=z+(-s*dx+c*dz)*p.scale
   if(!safe(X,Z)||S.roadD(X,Z)<.42)continue
   const dy=(S.floor(X,Z)-h+.045)/p.scale
   if(Math.abs(dy)>.23)continue
   put('dog',dx,dy,dz);link('strap',.29,.86,0,dx,dy+.35,dz-.12)
   for(const e of [-1,1])for(const b of [-1,1])put('paw',dx+.071*e,dy+.237,dz+.142*b,.53*e*b*Math.sin(cycle*2)*p.walk)
  }
  for(const i of Object.values(I)){i.visible=i.count>0;i.instanceMatrix.needsUpdate=true}
  return Object.fromEntries(Object.entries(I).map(([k,m])=>[k,m.count]))
 }
}
