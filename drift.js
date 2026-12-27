// サイドブレーキとドリフト。車の向きと進む向きのずれ（横滑り C.vs、右が正）を扱う。滑っていない時は今までの走りと同じ
import * as T from 'three'
const cl=(v,a,b)=>Math.max(a,Math.min(b,v))
// 押し込みの深さで、出せる速さと加速の両方が変わる
export function pedal(C,gas,brk,dt,acc,mxv){
 if(gas){const top=gas>.97?1e9:mxv*(.07+.93*gas**1.35);if(C.v<0)C.v+=16*gas*dt;else if(C.v<top){const a=5.6*acc*gas**.8*Math.max(.28,1-(C.v/mxv)**2)*(top>1e8?1:Math.min(1,(top-C.v)/2.2));C.v+=a*dt}else C.v-=Math.min(C.v-top,(1.1+C.v*C.v*.004)*dt)}
 if(brk){if(C.v>.3)C.v=Math.max(0,C.v-17*brk**1.15*dt);else C.v-=3.4*brk*dt}
 if(!gas&&!brk)C.v-=Math.sign(C.v)*Math.min(Math.abs(C.v),(1.1+C.v*C.v*.004)*dt)
}
// 向きと横滑りを1コマ進める。hb=サイドブレーキ 0〜1、grip=路面（乾き1、雨.8、雪.55）
export function slide(C,dt,{hb,gas,brk,grip}){
 C.vs||=0;C.dr||=0;const V=Math.hypot(C.v,C.vs),be=Math.atan2(C.vs,Math.abs(C.v)),yb=-C.v*Math.tan(C.st)/2.89
 if(hb>.05)C.v-=Math.sign(C.v)*Math.min(Math.abs(C.v),(C.dr>.5&&Math.abs(be)>.15?3.2:6.5)*hb*dt)
 // グリップが抜ける・もどる
 if(hb>.3&&C.v>4.5)C.dr=Math.min(1,C.dr+dt*(Math.abs(C.st)>.03||C.dr>.2?7:2.5))
 else{const keep=gas>.3&&brk<.2&&V>5.5&&Math.abs(be)>.12;C.dr=Math.max(0,C.dr-dt*(V<3?5:keep?.12:brk>.3?2.2:1.35))}
 if(!C.dr&&Math.abs(C.vs)<.12){C.vs=0;C.yr=yb;C.yaw+=yb*dt;C.slide=hb>.3&&V>1.5?.35*hb:brk>.85&&V>4?.25:0;return}
 const d=C.dr,fwd=C.v>0
 // ハンドルで曲がる力、進む向きへもどろうとする力
 let want=yb*(1+d*(.95+.5*hb));if(fwd)want-=be*(hb>.3?1:2.15)*d+(Math.abs(be)>1?Math.sign(be)*(Math.abs(be)-1)*7:0)
 C.yr=(C.yr||0)+(cl(want,-2.7,2.7)-(C.yr||0))*Math.min(1,dt*(6+4*(1-d)));const a=C.yr*dt,c=Math.cos(a),s=Math.sin(a),v=C.v
 C.yaw+=a;C.v=v*c-C.vs*s;C.vs=v*s+C.vs*c
 // 横滑りをタイヤが受け止める。アクセルを踏んでいれば、その分が前へ進む力になる
 const s0=Math.abs(C.vs),lose=Math.min(s0,(8.6*grip+(1-d)*(1-d)*34)*dt),n=s0-lose;C.vs=Math.sign(C.vs)*n
 if(fwd&&gas>.2)C.v+=lose*Math.min(1,s0/Math.max(V,1))*.85*gas
 C.slide=cl(s0/5.5,0,1)*Math.min(1,V/5)
}
// タイヤの跡と煙
export function skid(S,scene){
 const N=700,P=new Float32Array(N*12),A=new Float32Array(N*4),ix=new Uint32Array(N*6);for(let i=0;i<N;i++)ix.set([0,1,2,0,2,3].map(k=>k+i*4),i*6)
 const g=new T.BufferGeometry(),pa=new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage),aa=new T.BufferAttribute(A,1).setUsage(T.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('al',aa);g.setIndex(new T.BufferAttribute(ix,1))
 const alpha=(m,size)=>{m.onBeforeCompile=s=>{s.vertexShader='attribute float al;'+(size?'attribute float sz;':'')+'varying float vAl;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAl=al;').replace('gl_PointSize = size;',size?'gl_PointSize = size*sz;':'gl_PointSize = size;');s.fragmentShader='varying float vAl;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=vAl;')};return m}
 const m=new T.Mesh(g,alpha(new T.MeshBasicMaterial({color:0x0b0b0c,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-20})));m.frustumCulled=false;m.renderOrder=1;scene.add(m)
 const K=220,Q=new Float32Array(K*3),B=new Float32Array(K),Z=new Float32Array(K),L=Array.from({length:K},()=>({t:9})),h=new T.BufferGeometry(),at=[[Q,3],[B,1],[Z,1]].map(([a,n])=>new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage));h.setAttribute('position',at[0]);h.setAttribute('al',at[1]);h.setAttribute('sz',at[2])
 const pm=alpha(new T.PointsMaterial({map:S.glow,color:0xd9dadb,size:1,transparent:true,depthWrite:false}),1),p=new T.Points(h,pm);p.frustumCulled=false;p.renderOrder=3;scene.add(p);let j=0,k=0,last=[null,null],emit=0,live=0
 return(C,dt,on,dark,wet)=>{const v=on?C.slide||0:0,f=[-Math.sin(C.yaw),-Math.cos(C.yaw)],r=[-f[1],f[0]];pm.color.setScalar(dark?.16:.72)
  for(const s of[0,1]){const e=s?.76:-.76,x=C.x-f[0]*1.42+r[0]*e,z=C.z-f[1]*1.42+r[1]*e;if(v<.12){last[s]=null;continue}
   const q=last[s],dx=q?x-q.x:0,dz=q?z-q.z:0,l=Math.hypot(dx,dz);if(q&&l<.16)continue;const y=S.floor(x,z,C.y)+.085;if(q&&l<3){const w=.1+.05*v,nx=-dz/l*w,nz=dx/l*w,a=q.e?[q.e[0],q.e[1],q.e[2],q.e[3]]:[q.x+nx,q.z+nz,q.x-nx,q.z-nz],b=[x+nx,z+nz,x-nx,z-nz];P.set([a[0],q.y,a[1],a[2],q.y,a[3],b[2],y,b[3],b[0],y,b[1]],j*12);const al=(wet?.22:.62)*Math.min(1,v*1.5);A.set([q.al||0,q.al||0,al,al],j*4);j=(j+1)%N;pa.needsUpdate=aa.needsUpdate=true;last[s]={x,z,y,e:b,al}}else last[s]={x,z,y}}
  emit+=v>.2?v*dt*(wet?26:58):0;while(emit>1){emit--;const s=k%2?.76:-.76,q=L[k];Object.assign(q,{t:0,d:1+Math.random()*.7,x:C.x-f[0]*1.5+r[0]*s,z:C.z-f[1]*1.5+r[1]*s,y:C.y+.22,vx:(Math.random()-.5)*1.3+f[0]*C.v*.12,vz:(Math.random()-.5)*1.3+f[1]*C.v*.12,a:.55*v});k=(k+1)%K;live=2.5}
  if(live>0){live-=dt;for(let i=0;i<K;i++){const q=L[i];if(q.t>=(q.d||0)){B[i]=0;Z[i]=0;continue}q.t+=dt;const u=q.t/q.d;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=(.5+u*.6)*dt;Q.set([q.x,q.y,q.z],i*3);Z[i]=.7+3.1*Math.sqrt(u);B[i]=q.a*Math.min(1,u*8)*(1-u)}for(const a of at)a.needsUpdate=true}p.visible=live>0}
}
