// PC専用の近くの木。幹→大枝→中枝→小枝と枝分かれさせ、小枝の一本ずつに葉の房を付ける。
// 遠くの木（models.js）と同じ場所・大きさ・色で、近くにある間だけ入れかわる。風に揺れ、日の光が葉を透ける
import * as T from 'three'
import {cv,tex} from './tex.js'
const NEAR=88,MOVE=4
let sd=99;const rnd=()=>{sd=sd*16807%2147483647;return sd/2147483647},R=(a,b)=>a+(b-a)*rnd()
const V=(x,y,z)=>new T.Vector3(x,y,z)
// ---- 葉と花の絵：4種類の小枝を1枚に
function sprig(kind){
 const S=1024,c=cv(S,S),g=c.getContext('2d');g.lineCap='round'
 const leaf=(x,y,a,l,w,v,y0)=>{g.save();g.translate(x,y);g.rotate(a);const col=k=>`rgb(${[122+y0*30,132+y0*12,76-y0*8].map(q=>Math.min(255,q*v*k)|0)})`
  const q=g.createLinearGradient(-w,0,w,0);q.addColorStop(0,col(.84));q.addColorStop(.49,col(1));q.addColorStop(.51,col(1.16));q.addColorStop(1,col(.98));g.fillStyle=q
  g.beginPath();g.moveTo(0,0);const n=9;for(const s of[1,-1])for(let i=s>0?1:n-1;s>0?i<=n:i>=0;i+=s){const t=i/n,b=Math.sin(Math.pow(t,.8)*Math.PI)*w;g.lineTo(s*(b+(i%n?1.6:0)),-t*l+2);g.lineTo(s*b*.96,-t*l-1.5)}g.closePath();g.fill()
  g.strokeStyle=`rgba(226,236,170,.5)`;g.lineWidth=1.5;g.beginPath();g.moveTo(0,0);g.lineTo(0,-l*.94);g.stroke();g.lineWidth=.8;g.strokeStyle='rgba(226,236,170,.28)';for(let i=1;i<6;i++)for(const s of[1,-1]){g.beginPath();g.moveTo(0,-l*i/7);g.lineTo(s*w*.8,-l*(i+1.1)/7);g.stroke()}g.restore()}
 const flower=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(rnd()*7);const v=R(.9,1.05),p=rnd();for(let k=0;k<5;k++){g.rotate(1.2566);const q=g.createRadialGradient(0,0,0,0,-r*.5,r);q.addColorStop(0,'rgb(236,160,186)');q.addColorStop(.35,`rgb(${[252,p<.7?224:206,p<.7?233:220].map(a=>Math.min(255,a*v)|0)})`);q.addColorStop(1,`rgb(${[255,238,243].map(a=>Math.min(255,a*v)|0)})`);g.fillStyle=q;g.beginPath();g.ellipse(0,-r*.56,r*.36,r*.5,0,0,7);g.fill()}g.fillStyle='rgb(214,150,120)';g.beginPath();g.arc(0,0,r*.13,0,7);g.fill();g.restore()}
 for(let t=0;t<4;t++){g.save();g.beginPath();g.rect(t%2*512,(t>>1)*512,512,512);g.clip();g.translate(t%2*512+256,(t>>1)*512+500)
  const arms=[[0,0,R(-.08,.08),R(400,440)]];for(let i=0;i<4;i++)arms.push([0,-90-i*72,(i%2?1:-1)*R(.6,.95),R(170,235)-i*18])
  for(const[x0,y0,a,l]of arms){const dx=Math.sin(a),dy=-Math.cos(a);g.strokeStyle='#5d4d3b';g.lineWidth=5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+dx*l*.95,y0+dy*l*.95);g.stroke()
   if(kind){for(let k=0;k<l/62;k++){const u=k*62/l+.12,X=x0+dx*l*u+R(-26,26),Y=y0+dy*l*u;for(let j=0;j<6;j++){const a=j*1.05+R(-.3,.3),r=j?R(20,34):0;flower(X+Math.cos(a)*r,Y+Math.sin(a)*r,R(17,24))}}continue}
   const n=Math.max(4,l/27|0);for(let k=0;k<=n;k++){const u=.12+.88*k/n,s=k%2?1:-1,e=k===n;leaf(x0+dx*l*u,y0+dy*l*u,a+(e?R(-.2,.2):s*R(.7,1.15)),R(62,88),R(15,21),R(.72,1.16),rnd())}}
  g.restore()}
 // すき間の色がにじんで白くならないよう、透明な所にも葉の色を入れておく
 const im=g.getImageData(0,0,S,S),d=im.data,f=kind?[246,214,224]:[116,126,70];for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=f[0];d[i+1]=f[1];d[i+2]=f[2];d[i+3]=1}g.putImageData(im,0,0)
 const t=tex(c,true,false);return t}
// ---- 形
class Mesh{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 v(p,n,u,v,c){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.u.push(u,v);this.c.push(...c);return this.p.length/3-1}
 geo(){const g=new T.BufferGeometry();for(const[k,a,s]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(this.i);g.computeBoundingSphere();return g}}
function tube(m,pts,r0,r1,sides,col,flare=0){let old=null;const X=V(1,0,.01),a=V(),b=V(),d=V(),o=V();for(let i=0;i<pts.length;i++){d.subVectors(pts[Math.min(i+1,pts.length-1)],pts[Math.max(0,i-1)]).normalize();a.crossVectors(d,Math.abs(d.x)>.9?V(0,1,0):X).normalize();b.crossVectors(d,a);const t=i/(pts.length-1),r=(r0+(r1-r0)*t)*(1+flare*Math.exp(-t*9)),row=[];for(let k=0;k<=sides;k++){const q=k/sides*6.2832;o.copy(a).multiplyScalar(Math.cos(q)).addScaledVector(b,Math.sin(q));const w=flare?1+.09*Math.sin(q*3+1):1;row.push(m.v(pts[i].clone().addScaledVector(o,r*w),o,k/sides,t,col))}if(old)for(let k=0;k<sides;k++)m.i.push(old[k],row[k],old[k+1],old[k+1],row[k],row[k+1]);old=row}}
const bend=(a,b,up,n)=>{const m=a.clone().lerp(b,.5);m.y+=up;const o=[];for(let i=0;i<=n;i++){const t=i/n,s=1-t;o.push(V(a.x*s*s+2*m.x*s*t+b.x*t*t,a.y*s*s+2*m.y*s*t+b.y*t*t,a.z*s*s+2*m.z*s*t+b.z*t*t))}return o}
// 名前ごとの樹形：幹の高さ、樹冠の中心と半径、枝の数、葉の房の大きさ
const KIND={0:{th:2.35,tr:.15,c:[0,3.95,0],r:[1.62,1.62,1.62],n:[7,40,170],card:.62,bark:'#a3988a',up:.18},1:{th:1.55,tr:.27,c:[0,3.75,0],r:[3.45,1.35,3.45],n:[8,60,400],card:.5,bark:'#74655c',up:.42},3:{th:2.1,tr:.16,c:[0,3.6,0],r:[2.5,2.2,2.5],n:[7,56,340],card:.56,bark:'#93826f',up:.2},4:{th:.95,tr:.07,c:[0,1.75,0],r:[1.05,1.0,1.05],n:[6,26,90],card:.44,bark:'#93826f',up:.08}}
function shape(K){const w=new Mesh(),l=new Mesh(),C=V(...K.c),bc=new T.Color(K.bark).toArray()
 const ph=rnd()*6,at=(i,n,k0,k1)=>{const y=1-2*(i+.5)/n,a=i*2.39996+ph+R(-.25,.25),r=Math.sqrt(1-y*y),k=R(k0,k1);return V(C.x+Math.cos(a)*r*K.r[0]*k,C.y+y*K.r[1]*k*(y<0?.82:1),C.z+Math.sin(a)*r*K.r[2]*k)}
 const top=V(R(-.06,.06),K.th,R(-.06,.06)),tr=[V(0,-.1,0),V(R(-.02,.02),K.th*.25,0),V(R(-.05,.05),K.th*.6,R(-.05,.05)),top];tube(w,tr,K.tr,K.tr*.72,12,bc,.55)
 const lead=V(C.x,C.y+K.r[1]*.45,C.z);tube(w,bend(top,lead,0,4),K.tr*.7,K.tr*.16,7,bc)
 const L1=[],L2=[],nr=(L,p)=>{let b=L[0],m=1e9;for(const q of L){const d=q.distanceToSquared(p)+(q.y>p.y+.2?.6:0);if(d<m){m=d;b=q}}return b}
 for(let i=0;i<K.n[0];i++){const a=i/K.n[0]*6.2832+ph,k=R(.48,.62),e=V(C.x+Math.cos(a)*K.r[0]*k,C.y+R(-.35,.35)*K.r[1],C.z+Math.sin(a)*K.r[2]*k),s=top.clone().lerp(lead,rnd()*.35);s.y-=rnd()*.12;const p=bend(s,e,-K.up*.6,5);tube(w,p,K.tr*.5,K.tr*.2,6,bc);L1.push(p[3],p[4],e)}L1.push(lead,top.clone().lerp(lead,.6))
 for(let i=0;i<K.n[1];i++){const e=at(i,K.n[1],.66,.84),s=nr(L1,e),p=bend(s,e,K.up*.5,3);tube(w,p,K.tr*.19,K.tr*.07,5,bc);L2.push(p[2],e)}
 const card=(p,dir,s)=>{const out=p.clone().sub(C);out.set(out.x/K.r[0],out.y/K.r[1],out.z/K.r[2]);const e=Math.min(1.1,out.length());const nn=V(out.x/K.r[0],out.y/K.r[1]+.12,out.z/K.r[2]).normalize().add(V(R(-1,1),R(-.6,1),R(-1,1)).multiplyScalar(.42)).normalize()
  const y=dir.clone().normalize(),x=V(R(-1,1),R(-.35,.35),R(-1,1)).cross(y).normalize(),z=x.clone().cross(y),t=rnd()*4|0,u0=t%2*.5,v0=(t>>1)*.5,k=(.42+.6*Math.pow(e,1.6))*(.86+.16*out.y)*R(.86,1.12),q=[k,k,k],row=[]
  for(let j=0;j<3;j++){const h=j/2;for(const g of[-.5,.5])row.push(l.v(p.clone().addScaledVector(x,g*s).addScaledVector(y,(h-.06)*s).addScaledVector(z,-h*h*s*.22+Math.abs(g)*s*.12),nn,u0+(g+.5)*.5,v0+h*.5,q))}
  for(let j=0;j<2;j++){const a=row[j*2],b=row[j*2+1],c=row[j*2+2],d=row[j*2+3];l.i.push(a,b,c,b,d,c)}}
 for(let i=0;i<K.n[2];i++){const e=at(i,K.n[2],.72,1.0),s=nr(L2,e),p=bend(s,e,K.up*.3,2);tube(w,p,K.tr*.075,K.tr*.03,3,bc);const d=e.clone().sub(s);for(let j=0;j<7;j++){const q=s.clone().lerp(e,.2+.8*j/6),a=d.clone().normalize().add(V(R(-1,1),R(-.5,.9),R(-1,1)).multiplyScalar(j===6?.35:1.05));card(q,a,K.card*R(.8,1.2))}}
 for(let i=1;i<L2.length;i+=2)for(let j=0;j<3;j++)card(L2[i],V(R(-1,1),R(-.3,1),R(-1,1)),K.card*R(.8,1.15))
 return[w.geo(),l.geo()]}
// 印の付いた形（遠くの木）だけが入れかえの相手。ほかの形は同じ材質でも消えない
export const mark=g=>{g.setAttribute('isFar',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1));return g}
const chain=(m,key,f)=>{const p=m.onBeforeCompile,k=(m.customProgramCacheKey?.()??'')+'|'+key;m.onBeforeCompile=(s,r)=>{p?.call(m,s,r);f(s)};m.customProgramCacheKey=()=>k;return m}
// 近くの木に入れかわった分だけ、遠くの木を描かない（影も同じ）
// 影は、足元の1枚だけ細かい葉で描き、街区と遠くの2枚は遠くの木の軽い形で描く
const C={value:new T.Vector3(0,0,0)},CS={value:new T.Vector3(0,0,0)},SHADE=44,fine=c=>c.right<60
const HIDE='#include <project_vertex>\n#ifdef USE_INSTANCING\nif(isFar>.5&&distance(instanceMatrix[3].xz,treeC.xy)<treeC.z)gl_Position=vec4(2.,2.,2.,1.);\n#endif'
export const hide=(m,c=C)=>chain(m,'far',s=>{s.uniforms.treeC=c;s.vertexShader='uniform vec3 treeC;attribute float isFar;\n'+s.vertexShader.replace('#include <project_vertex>',HIDE)})
export const farDepth=m=>hide(new T.MeshDepthMaterial(m?{map:m.map,alphaTest:.45,side:T.DoubleSide}:{}),CS)
export const farShade=o=>{o.onBeforeShadow=(r,q,cam,sc,g,d)=>{CS.value.copy(C.value);CS.value.z=fine(sc)?Math.min(SHADE,C.value.z):0;d.uniformsNeedUpdate=true}}
// 草も同じ風で揺らす
export const breeze=(m,S)=>chain(m,'grasswind',s=>{s.uniforms.wt=S.wind;s.vertexShader='uniform float wt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec2 o=instanceMatrix[3].xz;transformed.xz+=vec2(sin(wt*2.1+o.x*.55+o.y*.21),cos(wt*1.7+o.y*.6))*.16*position.y*position.y*(.55+.45*sin(wt*.6+o.x*.05));}\n#endif')})
export function forest(S,wx,bark,scene){
 const wind=S.wind={value:0},leafT=sprig(0),petal=sprig(1),lists=[],MAX={0:110,1:70,3:36,4:140},NV=3
 const sway=(s,k)=>{s.uniforms.wt=wind;s.vertexShader='uniform float wt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 {vec2 o=instanceMatrix[3].xz;float h=smoothstep(.8,5.,position.y),g=.6+.4*sin(wt*.31+o.x*.021+o.y*.017);
  transformed.xz+=vec2(sin(wt*1.15+o.x*.3+position.y*.5),cos(wt*.93+o.y*.3+position.x*.4))*.045*h*g;
  ${k?'transformed+=vec3(sin(wt*5.1+position.z*9.+o.x),sin(wt*4.3+position.x*11.),cos(wt*5.7+position.y*10.+o.y))*.017*g;':''}}
 #endif`)}
 const see=(m)=>chain(m,'leafpc',s=>{sway(s,1);s.fragmentShader=s.fragmentShader
  .replace('#include <map_fragment>','#include <map_fragment>\n{vec2 q=fwidth(vMapUv)*1024.;diffuseColor.a*=1.+.34*max(0.,log2(max(max(q.x,q.y),1.)));}')
  .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
  .replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
  {float nl=dot(geometryNormal,directLight.direction),back=pow(max(dot(-geometryViewDir,directLight.direction),0.),3.);vec3 sun=directLight.color;
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 3
   if(nl<=0.)sun*=sunCascade();
  #endif
   reflectedLight.directDiffuse+=sun*RECIPROCAL_PI*diffuseColor.rgb*vec3(1.08,1.06,.68)*(max(-nl,0.)*.34+back*.55);}`)})
 for(const k of[0,1,3,4]){const t=S.TK[k],m=see(wx(new T.MeshStandardMaterial({map:leafT,vertexColors:true,alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide,roughness:.62,envMapIntensity:.55}),.75,.3));m.color=t.m.color;(m.defines??={}).LEAF=1;(t.m.defines??={}).LEAF=1
  const b=bark.clone();b.onBeforeCompile=bark.onBeforeCompile;b.customProgramCacheKey=bark.customProgramCacheKey;chain(b,'barkpc',s=>sway(s,0))
  const vs=[];for(let j=0;j<NV;j++){const[w,l]=shape(KIND[k]),o=[w,l].map((g,i)=>{const q=new T.InstancedMesh(g,i?m:b,MAX[k]);q.frustumCulled=false;q.castShadow=q.receiveShadow=true;q.matrixAutoUpdate=false;q.count=0;q.visible=false;scene.add(q);q.onBeforeShadow=(r,o,cam,sc)=>{q.userData.n=q.count;q.count=fine(sc)?q.userData.s|0:0};q.onAfterShadow=()=>{q.count=q.userData.n};if(i)q.setColorAt(0,new T.Color());return q});o[1].onBeforeRender=()=>{wind.value=performance.now()/1000%3600};vs.push(o)}
  lists.push({k,t,m,vs})}
 let gx=1e9,gz=1e9,sig=-1;const M=new T.Matrix4(),c=new T.Color()
 S.nearTrees=(x,z,srcs)=>{let n=0;for(const L of srcs)for(const e of L)n+=e[1].count*(e[0]+3);
  for(const q of lists){const mp=q.k===1&&S.se===0?petal:leafT;if(q.m.map!==mp){q.m.map=mp}for(const[,l]of q.vs)l.visible=l.count>0&&q.t.m.visible}
  if(Math.hypot(x-gx,z-gz)<MOVE&&n===sig)return;gx=x;gz=z;sig=n;const by={0:[],1:[],3:[],4:[]};
  for(const L of srcs)for(const[k,o]of L){if(!by[k])continue;const s=o.boundingSphere;if(Math.hypot(s.center.x-x,s.center.z-z)>s.radius+NEAR)continue;const a=o.instanceMatrix.array;for(let i=0;i<o.count;i++){const d=Math.hypot(a[i*16+12]-x,a[i*16+14]-z);if(d<NEAR)by[k].push([d,o,i])}}
  // どれか1種類でも多すぎる時は、全体の範囲をせばめて重なりと抜けを防ぐ
  let r=NEAR;for(const q of lists){const a=by[q.k];a.sort((u,v)=>u[0]-v[0]);if(a.length>MAX[q.k])r=Math.min(r,a[MAX[q.k]][0]-.01)}
  C.value.set(x,z,r)
  for(const q of lists){const cnt=[0,0,0],sh=[0,0,0];for(const[d,o,i]of by[q.k]){if(d>=r)break;o.getMatrixAt(i,M);const v=Math.abs(Math.floor(M.elements[12]*3.7+M.elements[14]*5.3))%NV,[w,l]=q.vs[v],j=cnt[v]++;if(d<SHADE)sh[v]=cnt[v];w.setMatrixAt(j,M);l.setMatrixAt(j,M);if(o.instanceColor){o.getColorAt(i,c);l.setColorAt(j,c)}else l.setColorAt(j,c.setRGB(1,1,1))}
   q.vs.forEach(([w,l],v)=>{w.count=l.count=cnt[v];w.userData.s=l.userData.s=sh[v];w.visible=cnt[v]>0;l.visible=cnt[v]>0&&q.t.m.visible;w.instanceMatrix.needsUpdate=l.instanceMatrix.needsUpdate=true;if(l.instanceColor)l.instanceColor.needsUpdate=true})}
  S.nearCount=lists.map(q=>q.vs.reduce((a,b)=>a+b[0].count,0));S.nearR=r}
}
