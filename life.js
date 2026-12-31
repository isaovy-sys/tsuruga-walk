// 街の動くもの：歩く人、踏切、雨・雪・花びら
import {neighborhood} from './everyday23.js'
import * as T from 'three';import {merge,box,cyl,paint} from './models.js';import {mobile,ultra} from './tex.js';import {people} from './people.js';
const rnd=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// 歩く人：公開モデルの男女。足・ひざ・腕は重みで曲げる
async function human(n){const b=await(await fetch(n+'.bin')).arrayBuffer(),d=new DataView(b),nv=d.getUint32(0,true),ni=d.getUint32(4,true),g=new T.BufferGeometry(),P=new Int16Array(b,8,nv*4),p=new Float32Array(nv*3),c=new Float32Array(nv);for(let i=0;i<nv;i++){for(let k=0;k<3;k++)p[i*3+k]=P[i*4+k]/4000;c[i]=P[i*4+3]?1:0}let q=8+nv*8;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('cm',new T.BufferAttribute(c,1));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,q,nv*4),4,true));q+=nv*4;g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,q,nv*2),2,true));q+=nv*4;g.setAttribute('wt',new T.BufferAttribute(new Uint8Array(b,q,nv*4),4,true));q+=nv*4;g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(q,q+ni*2)),1));const im=new Image();im.src=n+'.jpg';await im.decode();const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return{g,t}}
function umbrella(){const u=new T.ConeGeometry(.56,.24,12,1,true);u.translate(.14,2.0,-.12);const g=[paint(u,'#ffffff'),cyl(.012,.012,.95,5,.14,1.55,-.12,'#9a9ea2')];return merge(g)}
export async function life(S,scene,D){const L={},U={um:{value:0},tt:{value:0}};
 // ---- 歩く人
 const HM=ultra?[]:await Promise.all(['man','woman'].map(human)),PC=ultra?await people(scene,44,U,false,S.who).catch(e=>{console.error('人',e);throw e}):null,NP=mobile?26:PC?44:54,NH=NP/2,ph=[0,1].map(()=>new T.InstancedBufferAttribute(new Float32Array(NH*3),3)),angles=ph.map(()=>new T.InstancedBufferAttribute(new Float32Array(NH*4),4));
 const IS=(PC?[]:HM).map(({g,t},k)=>{g.setAttribute('aw',ph[k]);g.setAttribute('legs',angles[k]);const hy=k?.86:.9,sy=k?1.29:1.46,m=new T.MeshStandardMaterial({map:t,roughness:.82,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute float cm;attribute vec3 aw;attribute vec4 legs;attribute vec4 wt;uniform float um,tt;varying float vc;
vec3 bend(vec3 p,float py,float pz,float a){float c=cos(a),s=sin(a),y=p.y-py,z=p.z-pz;return vec3(p.x,py+y*c-z*s,pz+y*s+z*c);}
void walk(inout vec3 p,inout vec3 n){float ph=aw.x,on=aw.y;for(int i=0;i<2;i++){float w=i==0?wt.x:wt.y,f=ph+float(i)*3.14159,a=(i==0?legs.x:legs.z)*w,k=(i==0?legs.y:legs.w)*w*(1.-smoothstep(.39,.56,position.y));
float ankle=(k-a)*(1.-smoothstep(.095,.19,position.y));
p=bend(p,.09,.035,ankle);
p=bend(p,${((hy+.09)/2).toFixed(3)},.035,-k);
p=bend(p,${hy.toFixed(2)},.035,a);
n=bend(n,0.,0.,a-k+ankle);
float v=i==0?wt.z:wt.w,e=(-cos(f)*.245*on+.075)*v;float wrist=smoothstep(${(sy-.22).toFixed(2)},${(sy-.42).toFixed(2)},position.y)*v;p.x-=sign(position.x)*wrist*.027;if(um>.5&&i==0){e=.55*v;float el=v*smoothstep(${(sy-.22).toFixed(2)},${(sy-.32).toFixed(2)},position.y)*1.5;p=bend(p,${(sy-.27).toFixed(2)},0.,el);}p=bend(p,${sy.toFixed(2)},0.,e);n=bend(n,0.,0.,e);}p.y-=aw.z;p.x+=sin(ph)*.019*on*smoothstep(.12,.88,p.y);}`).replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vec3 pp0=position;walk(pp0,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=pp0;vc=cm;').replace('#include <color_vertex>','vColor=vec4(instanceColor.rgb,1.);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vc;').replace('#include <color_fragment>','{float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*(.45+1.7*l),smoothstep(.5,.9,vc));}')};m.customProgramCacheKey=()=>'hm'+k;const I=new T.InstancedMesh(g,m,NH);I.frustumCulled=false;I.castShadow=I.receiveShadow=true;scene.add(I);return I}),IU=new T.InstancedMesh(umbrella(),new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}),NP);IU.frustumCulled=false;IU.castShadow=true;scene.add(IU);
 const CM=['#2b2f38','#1d2230','#4a4d52','#23262c','#6b6257','#31405a','#3b3a38','#7b7f86','#262b26','#54483c'],CU=['#23262c','#e9ecee','#2b4a78','#7a5a7e','#3d3f44','#c9b391'],CO=['#e9e6df','#23262c','#5a6b80','#8a3f3a','#c9b391','#3d5a4a','#9aa2ab','#d8c04a','#7a5a7e','#2b4a78','#f2f2f0','#6a5442'],pp=[];for(let i=0;i<NP;i++){pp.push({on:false,v:0,pz:0});IS[i%2]?.setColorAt(i>>1,new T.Color((i%2?CO:CM)[(i>>1)%10]));IU.setColorAt(i,new T.Color(CU[i%6]))}const I={setMatrixAt(i,m){if(PC)return PC.set(i,m,pp[i],IU);IS[i%2].setMatrixAt(i>>1,m);IU.setMatrixAt(i,m)}};
 // 横断歩道の両端から歩道に沿った短い経路を作る。信号待ちの間は足も止める。
 const routes=[],grid=new (S.rg.constructor)(32);
 for(const q of D.paths){
   const [x,z,bx,bz,a,j]=q,l=Math.hypot(bx-x,bz-z);
   if(l<4||l>26||S.rg.at((x+bx)/2,(z+bz)/2).some(s=>s.r.fly||s.r.ramp)||Math.min(S.roadD(x,z),S.roadD(bx,bz))<-.65)continue;
   const r={x,z,bx,bz,a,j,l,u:(bx-x)/l,v:(bz-z)/l};
   grid.add(r,Math.min(x,bx)-8,Math.min(z,bz)-8,Math.max(x,bx)+8,Math.max(z,bz)+8);routes.push(r)
 }
 const atWalk=(x,z)=>!S.inB(x,z)&&S.roadD(x,z)>-.14&&!S.walls.at(x,z).some(([a,b,c,d])=>{
  const f=cl(((c-a)*(x-a)+(d-b)*(z-b))/((c-a)**2+(d-b)**2||1),0,1);
  return Math.hypot(a+(c-a)*f-x,b+(d-b)*f-z)<.27
 });
 function route(p,F,near){
  const list=routes.filter(q=>Math.abs(q.x-F.x)<105&&Math.abs(q.z-F.z)<105&&Math.hypot(q.x-F.x,q.z-F.z)>(near?10:45));
  for(let j=0;j<10&&list.length;j++){
   const q=list[rnd()*list.length|0],lane=(rnd()-.5)*1.85,dx=q.v*lane,dz=-q.u*lane;
   if(pp.some(o=>o!==p&&o.on&&o.cross===q&&Math.abs(o.lane-lane)<.6))continue;
   const path=[[q.x+dx-.21*q.u,q.z+dz-.21*q.v],[q.bx+dx+.21*q.u,q.bz+dz+.21*q.v]];
   const [a,b]=path;if(!atWalk(...a)||!atWalk(...b))continue;
   for(let k=0;k<2;k++){
    const [x,z]=k?b:a;let e=[x,z],length=0;
    for(const sign of [1,-1])for(let l=1;l<14;l+=1.2){
     const X=x+q.v*sign*l,Z=z-q.u*sign*l;if(!atWalk(X,Z))break;
     if(l>length){length=l;e=[X,Z]}
    }
    if(length<2.1)break;
    if(k===0)path.unshift(e);else path.push(e)
   }
   if(path.length!==4)continue;
   const d=rnd()<.5?1:-1;
   p.cross=q;p.lane=lane;p.path=path;p.k=d===1?0:3;p.d=d;p.s=0;
   p.sp=1.16+rnd()*.44;p.x=path[p.k][0];p.z=path[p.k][1];
   p.yaw=Math.atan2(p.x-path[p.k+d][0],p.z-path[p.k+d][1]);p.on=true;p.wait=0;p.crossing=false;
   return true
  }return false
 }
 function onPath(p,t,dt,C,car){
  const q=p.cross,a=p.path[p.k],b=p.path[p.k+p.d],l=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const across=p.k===1&&p.d===1||p.k===2&&p.d===-1;
  if(across&&!p.crossing){
   const remain=S.signals.walkTime(q.a,t,q.j);
   if(remain<Math.max(3.1,l/p.sp-1.7)||car&&Math.hypot(C.x-p.x,C.z-p.z)<2.5){p.wait=1;return}
   p.crossing=true
  }
  p.wait=0;p.s=Math.min(l,p.s+p.sp*dt);p.x=a[0]+(b[0]-a[0])*p.s/l;p.z=a[1]+(b[1]-a[1])*p.s/l;
  if(p.s>=l){p.k+=p.d;p.s=0;p.crossing=false;if(p.k===3||p.k===0)p.d*=-1}
 }
 const town=(x,z)=>Math.hypot(x+300,z)<620?1:.34,sideO=r=>r.c<=2?r.w/2+1.25:r.c===8?r.w*.22:r.w/2+.68;
 // 自動車専用の区間には生成せず、平行な側道も含め毎歩の実位置をチェックする。
 const safe=(x,z)=>!S.rg.at(x,z).some(s=>s.r.c<8&&S.near(s,x,z)[0]<s.r.w/2+(s.r.c<=2?.52:.2))&&!S.inB(x,z);
 const settlement=(x,z)=>{for(let i=-25;i<=25;i+=25)for(let j=-25;j<=25;j+=25)if(S.bg.at(x+i,z+j).length)return true;return false};
 const pedestrian=r=>r.c>0&&!r.rn&&!r.m&&!r.ry&&r.c!==7&&!r.b;
 const plazas=S.plazaWalk.filter(([x,z,a,b])=>{
  for(let j=0;j<=40;j++){
   const u=x+(a-x)*j/40,v=z+(b-z)*j/40
   if(!safe(u,v)||S.walls.at(u,v).some(([x1,z1,x2,z2])=>{
    const dx=x2-x1,dz=z2-z1,t=cl(((u-x1)*dx+(v-z1)*dz)/(dx*dx+dz*dz||1),0,1)
    return Math.hypot(x1+t*dx-u,z1+t*dz-v)<.45
   }))return false
  }
  return true
 })
 L.plazas=plazas
 const spawn=(p,F,near)=>{p.on=false;p.plaza=null;p.cross=null;p.crossing=false;p.wait=0;p.phase=rnd()*6.28;p.walk=0;p.scale=.924+rnd()*.148;p.hold=0;
 p.look=((p.look??pp.indexOf(p)*11)+7)%60
 if(!PC){const i=pp.indexOf(p),pal=i%2?CO:CM;IS[i%2].setColorAt(i>>1,new T.Color(pal[p.look%pal.length]));IS[i%2].instanceColor.needsUpdate=true}
 const pl=plazas[pp.indexOf(p)]
 if(pl&&Math.hypot(F.x-pl[0],F.z-pl[1])<90){p.plaza=pl;p.s=rnd();p.d=rnd()<.5?1:-1;p.on=true;p.sp=1.05+rnd()*.45;p.x=undefined;p.yaw=0;return}
 if(pp.indexOf(p)%3===0&&route(p,F,near))return;for(let t=0;t<14;t++){const a=rnd()*6.283,d=(near?12:45)+rnd()*(mobile?60:ultra?130:90),x=F.x+Math.cos(a)*d,z=F.z+Math.sin(a)*d;if(rnd()>town(x,z))continue;const s=S.rg.at(x,z).filter(s=>pedestrian(s.r));if(!s.length)continue;const e=s[rnd()*s.length|0];p.r=e.r;p.k=e.k;p.d=rnd()<.5?1:-1;p.s=rnd()*e.l;const xx=e.a[0]+p.s*e.u,zz=e.a[1]+p.s*e.v;if(p.r.c<8&&!settlement(xx,zz)&&(S.H(xx,zz)>75||Math.abs(S.H(xx+12,zz)-S.H(xx-12,zz))+Math.abs(S.H(xx,zz+12)-S.H(xx,zz-12))>3))continue;p.sd=rnd()<.5?1:-1;p.sp=1.05+rnd()*.5;p.wt=0;p.on=true;p.x=undefined;return}};
 const M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),V=new T.Vector3(),one=new T.Vector3(1,1,1);L.people=pp;L.hero=(PC||await people(scene,0,U,true,S.who).catch(()=>null))?.hero;L.show=PC&&((dt,at)=>{PC.begin(dt,pp);for(let i=0;i<10;i++){const[x,y,z,a]=at(i),p=pp[i];p.on=true;p.x=x;p.z=z;M.compose(V.set(x,y,z),Q.setFromAxisAngle(Y,a),one.setScalar(1));PC.set(i,M,p,IU)}IU.instanceMatrix.needsUpdate=true;IU.visible=U.um.value>.5;PC.end()});
 L.resetPeople=F=>pp.forEach(p=>spawn(p,F,true));
 // 通常画質の二関節歩行。接地中は進んだ分だけ足を後方へ、遊脚だけ膝を曲げる。
 const gait=(p,i,dist)=>{
  const k=i%2,n=i>>1,L=k?.77:.81,R=k?.28:.30
  p.phase=(p.phase+dist*Math.PI/(2*R*p.scale))%(2*Math.PI)
  const t=p.phase/(2*Math.PI),w=p.walk,r=R*w
  const reach=r*(1-4*(t%.5)),drop=L-Math.sqrt(L*L-reach*reach)
  ph[k].setXYZ(n,p.phase,w,drop)
  const v=angles[k]
  for(let side=0;side<2;side++){
   const q=(t+.5*side)%1,u=Math.max(0,2*q-1)
   const z=q<.5?r*(1-4*q):-r*Math.cos(u*Math.PI)
   const y=L-drop-.135*w*Math.sin(u*Math.PI)**2
   const bend=Math.acos(Math.min(1,Math.hypot(z,y)/L))
   v.setComponent(n,side*2,Math.atan2(z,y)+bend)
   v.setComponent(n,side*2+1,2*bend)
  }
 }
 const extras=neighborhood(S,scene,mobile,safe);const walkers=(dt,F,C,car)=>{PC?.begin(dt,pp);for(let i=0;i<NP;i++){const p=pp[i];if(PC&&p.sp!==p.hs)p.sp=p.hs=PC.speed(i)*(.94+rnd()*.13);if(!p.on){if(rnd()<.03)spawn(p,F);M.makeScale(0,0,0);I.setMatrixAt(i,M);continue}const oldX=p.x,oldZ=p.z;
 if(p.plaza){
  const [x,z,a,b]=p.plaza,dx=a-x,dz=b-z,l=Math.hypot(dx,dz)
  const avoid=car&&Math.hypot(C.x-(x+p.s*dx),C.z-(z+p.s*dz))<3.25
  if(!avoid)p.s+=dt*p.d*p.sp/l
  if(p.s>1||p.s<0){p.d*=-1;p.s=cl(p.s,0,1)}
  p.x=x+p.s*dx;p.z=z+p.s*dz
  if(!safe(p.x,p.z)){p.on=false;I.setMatrixAt(i,M.makeScale(0,0,0));continue}
  if(oldX===undefined)p.yaw=Math.atan2(-dx*p.d,-dz*p.d)
 }else if(p.cross){onPath(p,U.tt.value,dt,C,car)}
 else{
 const a=p.r.p[p.k-1],b=p.r.p[p.k];if(!a||!b){p.on=false;continue}const l=Math.hypot(b[0]-a[0],b[1]-a[1])||.01,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,o=sideO(p.r)*p.sd,X=a[0]+u*p.s-v*o,Z=a[1]+v*p.s+u*o;let go=1;if(p.x!==undefined){const dx=C.x-p.x,dz=C.z-p.z,f=(dx*u+dz*v)*p.d,q=Math.abs(-dx*v+dz*u);if(f>-1.5&&f<3.4&&q<1.6)go=0;if(!car&&Math.hypot(F.x-p.x,F.z-p.z)<.7)go=.2}// 交差道路へ不用意に入らない。横断歩道を渡る人は専用の経路を使う。
   p.hold-=dt;
   if(p.hold<=0&&p.r.c!==8){
    const testX=X+u*p.d*.72,testZ=Z+v*p.d*.72;
    if(S.rg.at(testX,testZ).some(s=>s.r!==p.r&&s.r.c<=4&&Math.abs(s.u*u+s.v*v)<.78&&S.near(s,testX,testZ)[0]<s.r.w/2+.2)
      || S.inB(testX,testZ)){p.d*=-1;p.hold=1.8}
   }
   p.s+=p.sp*dt*p.d*go;if(p.s>l||p.s<0){const k=p.k+p.d;if(k<1||k>=p.r.p.length){const n=p.r.i[p.d>0?p.r.i.length-1:0],o=S.deg[n].filter(([ri])=>{const r=S.roads[ri];return r!==p.r&&pedestrian(r)&&r.p.length>1});if(o.length){const[ri,q]=o[rnd()*o.length|0],r=S.roads[ri],d=q<r.p.length-1?1:-1;p.r=r;p.k=d>0?q+1:q;p.d=d;p.s=d>0?0:r.L[p.k]-r.L[p.k-1]}else{p.d*=-1;p.s=cl(p.s,0,l)}}else{p.k=k;p.s=p.d>0?0:p.r.L[k]-p.r.L[k-1]}}
   if(!safe(X,Z)){
    if(p.x===undefined){p.on=false;M.makeScale(0,0,0);I.setMatrixAt(i,M);continue}
    p.d=p.lastDir*-1;p.k=p.lastK;p.r=p.lastR;p.s=p.lastS;p.hold=1.8;
   }else{p.lastK=p.k;p.lastR=p.r;p.lastS=p.s;p.lastDir=p.d}
   if(p.x===undefined){p.x=X;p.z=Z;p.yaw=Math.atan2(-u*p.d,-v*p.d)}const e=1-Math.exp(-dt*2.2);const mx=(X-p.x)*e,mz=(Z-p.z)*e,sp=Math.hypot(mx,mz),mm=1.7*dt,f=sp>mm?mm/sp:1;if(safe(p.x+mx*f,p.z+mz*f)){p.x+=mx*f;p.z+=mz*f}else{p.d*=-1;p.hold=1.5;p.s=cl(p.s+p.d*1.2,0,l)}}
   const dx=oldX===undefined?0:p.x-oldX,dz=oldZ===undefined?0:p.z-oldZ,dist=Math.hypot(dx,dz);
   p.walk+=(Math.min(1,dist/Math.max(.0001,dt*1.12))-p.walk)*Math.min(1,dt*13);
   if(!PC)gait(p,i,dist);
   if(dist>.001){let d=Math.atan2(-dx,-dz)-p.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));p.yaw+=d*Math.min(1,dt*6)}if(Math.hypot(p.x-F.x,p.z-F.z)>(mobile?125:ultra?210:170)||S.inB(p.x,p.z)&&rnd()<.05){p.on=false;continue}M.compose(V.set(p.x,S.floor(p.x,p.z)+(PC ? .058 : .012),p.z),Q.setFromAxisAngle(Y,p.yaw),one.setScalar(p.scale));I.setMatrixAt(i,M)}
   if(!PC)for(let k=0;k<2;k++)ph[k].needsUpdate=angles[k].needsUpdate=true;
   for(const q of IS)q.instanceMatrix.needsUpdate=true;IU.instanceMatrix.needsUpdate=true;IU.visible=U.um.value>.5;PC?.end();L.neighbors=extras(dt,F,pp,U.um.value>.5)};
 // ---- 踏切
 const X=[];{const pg=merge([cyl(.09,.11,3.5,8,0,1.75,0,'#e8c51c'),cyl(.115,.115,.5,8,0,.9,0,'#1b1b1b'),cyl(.115,.115,.5,8,0,2.0,0,'#1b1b1b'),...[.78,-.78].map(r=>{const g=new T.BoxGeometry(1.25,.17,.04);g.rotateZ(r);g.translate(0,3.35,.09);return paint(g,'#f0cf25')}),box(.95,.3,.1,0,2.62,.09,'#17181a'),box(.42,.75,.36,0,.75,.0,'#c9ccc8')]),pmt=S.wx(new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),.8,.3),lg=new T.CircleGeometry(.115,14),on=new T.MeshBasicMaterial({color:new T.Color(3.2,.12,.06)}),of=new T.MeshStandardMaterial({color:0x3a0a08});
  for(const x of D.xing){const o={x:x.x,z:x.z,k:0,c:false,g:[]};for(const[gx,gz,ax,az,len,u,v]of x.g){const G=new T.Group();G.position.set(gx,S.H(gx,gz),gz);G.rotation.y=Math.atan2(-u,-v);const p=new T.Mesh(pg,pmt);p.castShadow=true;G.add(p);const q=[];for(let i=0;i<len;i+=.5)q.push(box(.5,.09,.05,.25+i,0,0,(i*2)%2?'#17181a':'#f0cf25'));const lp=[-.3,.3].map(d=>{const m=new T.Mesh(lg,of);m.position.set(d,2.62,.15);G.add(m);return m});const ar=new T.Mesh(merge(q),pmt),pv=new T.Group();pv.position.set(0,1.0,0);
    // 腕は道の内側（右）へのびる
    pv.add(ar);G.add(pv);const w=new T.Vector3(1,0,0).applyAxisAngle(Y,G.rotation.y);if(w.x*ax+w.z*az<0)ar.rotation.y=Math.PI;o.sg=ar.rotation.y?-1:1;scene.add(G);S.lod.push([G,gx,gz,mobile?200:330]);o.g.push({pv,lp,s:ar.rotation.y?-1:1,x:gx,z:gz,u,v})}X.push(o)}L.xing=X;
  L.gates=(dt,t,F,TNS)=>{L.bell=null;let bd=1e9;for(const x of X){const d=Math.hypot(x.x-F.x,x.z-F.z);if(d>520)continue;let c=false;for(const t of TNS){for(const o of t.g)if(o.visible&&Math.hypot(o.position.x-x.x,o.position.z-x.z)<(t.k===1?190:125)){c=true;break}if(c)break}x.c=c;x.k=cl(x.k+(c?dt/3.2:-dt/2.4),0,1);for(const g of x.g){g.pv.rotation.z=g.s*(1-x.k)*1.42;const b=c&&Math.floor(t*2.1)%2;g.lp[0].material=c&&b?on:of;g.lp[1].material=c&&!b?on:of}if(c&&d<bd){bd=d;L.bell={x:x.x,z:x.z}}}};
  // 閉まった踏切の手前で車を止める
  L.stop=(c,fx,fz)=>{let w=99;
   for(const p of pp)if(p.on&&p.crossing){
     const dx=p.x-c.x,dz=p.z-c.z,d=dx*fx+dz*fz,l=Math.abs(dx*fz-dz*fx);
     if(d>0&&d<15&&l<2.55)w=Math.min(w,Math.max(0,d-(c.t==='bus'||c.t==='truck'?6.8:3.65)))
   }for(const x of X){if(!x.c||Math.abs(x.x-c.x)>45||Math.abs(x.z-c.z)>45)continue;for(const g of x.g){if(g.u*fx+g.v*fz<.6)continue;const dx=g.x-c.x,dz=g.z-c.z,f=dx*fx+dz*fz;if(f>1.2&&f<26&&Math.abs(-dx*fz+dz*fx)<9)w=Math.min(w,Math.max(0,(f-3.6)*.7))}}return w}}
 // ---- 雨・雪・花びら（カメラのまわりだけに降らせる）
 const W={cam:{value:new T.Vector3()},t:{value:0},col:{value:new T.Color()},sz:{value:1},vel:{value:new T.Vector3()},sw:{value:0},a:{value:1},hh:{value:800}};const mk=(n,B,lines)=>{const p=[],e=[];for(let i=0;i<n;i++){const a=[rnd()*B[0],rnd()*B[1],rnd()*B[2]];p.push(...a);e.push(0);if(lines){p.push(...a);e.push(1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('en',new T.Float32BufferAttribute(e,1));
  const m=new T.ShaderMaterial({uniforms:W,transparent:true,depthWrite:false,vertexShader:`uniform vec3 cam,vel;uniform float t,sz,sw,hh;attribute float en;varying float f;void main(){vec3 B=vec3(${B.map(v=>v.toFixed(1)).join()});vec3 q=position+vel*t;q.x+=sin(t*1.3+position.y*3.)*sw;q.z+=cos(t*1.1+position.x*3.)*sw;q=mod(q-cam,B)-B*.5;f=1.-smoothstep(.3,.5,length(q/B));q+=cam;q-=vel*en*.05;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(sz*hh/max(.6,-v.z),1.,26.);}`,fragmentShader:lines?'uniform vec3 col;uniform float a;varying float f;void main(){gl_FragColor=vec4(col,a*f);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}':'uniform vec3 col;uniform float a;varying float f;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(col,a*f*smoothstep(.5,.2,d));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});const o=lines?new T.LineSegments(g,m):new T.Points(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=5;scene.add(o);return o};
 const rain=mk(mobile?1100:ultra?6500:2400,[26,16,26],true),fl=mk(mobile?1500:ultra?9000:3400,[34,20,34],false),pt=mk(mobile?90:170,[36,10,36],false);
 L.weather=(w,se,night)=>{rain.visible=w===2;fl.visible=w===3;pt.visible=se===0&&w<2;U.um.value=w>=2?1:0;const n=night?.4:1;if(w===2){W.col.value.setRGB(.62*n,.68*n,.76*n);W.vel.value.set(1.2,-13,.6);W.a.value=.5;W.sw.value=0}else if(w===3){W.col.value.setRGB(1*n+.1,1*n+.1,1.05*n+.1);W.vel.value.set(.7,-1.7,.4);W.sz.value=.05;W.sw.value=.35;W.a.value=.92}else{W.col.value.setRGB(1*n,.74*n,.82*n);W.vel.value.set(.55,-.75,.3);W.sz.value=.032;W.sw.value=.7;W.a.value=.9}};
 L.tick=(dt,t,F,C,car,cam,TNS,ch)=>{S.nami?.tick(t,cam,dt);U.tt.value=t;W.t.value=t;W.hh.value=ch;W.cam.value.copy(cam.position);walkers(dt,F,C,car);L.gates(dt,t,F,TNS);if(pt.visible){let n=0;for(const q of S.chr||[])if(Math.hypot(q[0]-F.x,q[1]-F.z)<55&&++n>4)break;pt.material.uniforms.a.value=n>4?.9:0}};return L}
