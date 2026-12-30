import * as T from 'three'
import {SKY,SKYGL} from './wallm.js'
import {CITY,CITY_GL} from './optics.js'

const inR=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
// 足羽川の両岸を橋の下で接続。各断面の両端は同じ水位を共有する。
// 足羽川の水面は、両岸の河川敷より低くする（元の値は約3m高く、水が宙に浮いて見えていた）。川底の地面も水面の下へ下げる
const MEN={8:1.6,9:1.7,3:1.8,10:1.9,11:2.1,12:2.5,13:2.7,14:3.3,15:4.5}
export function channel(water,S,h,NX,NZ,X0,Z0){
 for(const i in MEN){const w=water[i],y=w.y=MEN[i];if(h)for(let a=Math.max(0,Math.ceil((w.bx[1]-Z0)/10));a<=Math.min(NZ-1,(w.bx[3]-Z0)/10);a++)for(let b=Math.max(0,Math.ceil((w.bx[0]-X0)/10));b<=Math.min(NX-1,(w.bx[2]-X0)/10);b++)if(inR(w.p,b*10+X0,a*10+Z0))h[a*NX+b]=Math.min(h[a*NX+b],(y-1.2)*100)}
 const parts=[[8,13,7],[9,17,7],[3,26,11],[10,9,2],[11,15,8],[12,0,4],[13,2,0],[14,82,48],[15,27,15]]
 const edges=[]
 for(let [i,a,b] of parts){
  const w=water[i],p=w.p
  w.main=true;w.seams=[a,b];w.levels=p.map(()=>w.y)
  for(let k=0;k<p.length;k++)if(k!==a&&k!==b)edges.push([p[k],p[(k+1)%p.length],w])
 }
 for(let j=1;j<parts.length;j++){
  const [i,a]=parts[j],w=water[i],prev=water[parts[j-1][0]],b=parts[j-1][2]
  for(let s=0;s<2;s++){
   const l=(b+s)%prev.p.length,r=(a+1-s)%w.p.length
   const A=prev.p[l],B=w.p[r],x=(A[0]+B[0])/2,z=(A[1]+B[1])/2
   A[0]=B[0]=x;A[1]=B[1]=z
   prev.levels[l]=w.levels[r]=(prev.y+w.y)/2
  }
 }
 for(const w of water){
  if(w.main){
   let x=w.p.map(q=>q[0]),z=w.p.map(q=>q[1])
   w.bx=[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]
  }else if(!w.r)w.p.forEach((a,i)=>edges.push([a,w.p[(i+1)%w.p.length],w]))
 }
 S.waterPlane=(x,z)=>{
  let best=120*120,y=null
  for(const [a,b,w] of edges){
   if(x<w.bx[0]-120||x>w.bx[2]+120||z<w.bx[1]-120||z>w.bx[3]+120)continue
   const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)))
   const d=(x-a[0]-t*u)**2+(z-a[1]-t*v)**2
   if(d<best){best=d;y=w.y}
  }
  return y
 }
}

// 斜面を短い区間に分けて起伏に追従。水際まで砂利と草の色を分ける。
export function shore(w,H,g){
 const p=w.p
 function point(i,t,d){
  const j=(i+1)%p.length,a=p[i],b=p[j],x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t
  const y=w.levels[i]*(1-t)+w.levels[j]*t
  const u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v)||1
  const h=Math.max(y+.12,H(x,z)+.07,H(x+v/l,z-u/l)+.04)
  const width=Math.min(3.1,.78+(h-y)*1.1+.29*Math.sin(x*.83+z*.54)+.24*Math.cos(z*1.6-x*.41))
  if(d<-1){const o=.44*width+.3+Math.max(.2,h-H(x+v/l*3,z-u/l*3))*1.2,X=x+v/l*o,Z=z-u/l*o;return g.v(X,Math.min(h,H(X,Z))-.1,Z,v/l,.76,-u/l,t*l/3,d*1.12,[.4,.53,.21])}// 岸の外側：低い地面まで土手をつなぐ
  return g.v(x-v/l*d*width,d===1?y-.25:d<=0?h:h+(y-h)*d,z+u/l*d*width,-v/l,.76,u/l,t*l/3,d*1.12,d<=0?[.4,.53,.21]:d===1?[.29,.32,.26]:[.8,.73,.55])
 }
 p.forEach((a,i)=>{
  if(w.seams.includes(i))return
  const b=p[(i+1)%p.length],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.7)
  let last
  for(let k=0;k<=n;k++){
   const r=[-2,-.44,0,.63,1].map(d=>point(i,k/n,d))
   if(last)for(let j=0;j<4;j++)g.q(last[j],r[j],r[j+1],last[j+1])
   last=r
  }
 })
}

export function surface(S,G){
 const m=new T.MeshStandardMaterial({color:0x245650,roughness:.17,envMapIntensity:.18,normalMap:G.wave,normalScale:new T.Vector2(0,0),vertexColors:true})
 m.userData.noWater=true;S.wake||={tw:{value:null},wc:{value:new T.Vector4(0,0,1,0)}}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,SKY,CITY,{clockRiver:S.riverTime,shower:S.rainRiver,riverMix:S.riverMix,...S.wake})
  s.vertexShader='varying vec3 riverP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nriverP=position;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+SKYGL+CITY_GL+`
   varying vec3 riverP;
   uniform float clockRiver,shower,riverMix;uniform sampler2D tw;uniform vec4 wc;
   uniform sampler2D puddle;uniform mat4 mirrorVP;
   vec2 ripple(vec2 uv){
    vec2 id=floor(uv),d=fract(uv)-.5;
    float h=fract(sin(dot(id,vec2(17.13,73.64)))*4301.7);
    float a=fract(h+clockRiver*1.9),r=length(d);
    return d/(r+.01)*sin(70.*(r-a*.44))*exp(-24.*abs(r-a*.44))*(1.-a);
   }
  `).replace('#include <normal_fragment_maps>',`
   vec2 p=riverP.xz;
   float speed=vColor.r;
   vec2 f=normalize(vColor.gb*2.-1.+vec2(.0001));
   float t=clockRiver;
   vec2 A=texture2D(normalMap,p*.16-vec2(.039,.016)*t).rg*2.-1.;
   vec2 B=texture2D(normalMap,mat2(.41,.24,-.24,.41)*p+vec2(.033,-.06)*t).rg*2.-1.;
   vec2 C=texture2D(normalMap,vec2(p.x*.34,p.y*.47)-f*t*vec2(.34,.47)*speed).rg*2.-1.;
   vec2 slope=(A*.074+B*.039+C*(.055+speed*.14))*(.55+.45*speed);
   if(shower>.01&&distance(cameraPosition,riverP)<64.)slope+=shower*.17*ripple(p*1.9);
   float awa=0.;vec2 wu=(p-wc.xy)/wc.z*.5+.5;wu.y=1.-wu.y;
   if(wc.w>.5&&wu.x>0.&&wu.y>0.&&wu.x<1.&&wu.y<1.){
    float ed=smoothstep(0.,.08,min(min(wu.x,wu.y),min(1.-wu.x,1.-wu.y))),e=.0018;vec2 q=texture2D(tw,wu).rg*ed;
    slope-=vec2(texture2D(tw,wu+vec2(e,0.)).g-texture2D(tw,wu-vec2(e,0.)).g,texture2D(tw,wu-vec2(0.,e)).g-texture2D(tw,wu+vec2(0.,e)).g)*ed*.42;
    vec2 e1=texture2D(normalMap,p*.47).rg-.5,e2=texture2D(normalMap,mat2(.6,.8,-.8,.6)*p*.83+.3).rg-.5,e3=texture2D(normalMap,mat2(.96,.28,-.28,.96)*p*1.9).rg-.5;
    float n=e1.x*1.1+e2.y*.9+e3.x*.7,wd=.035+.1*q.r,net=1.-smoothstep(wd*.4,wd+.05,min(abs(e1.y+e3.y*.35),abs(e2.x+e3.x*.35)));
    awa=clamp(max(smoothstep(.46,1.02,q.r+n*.62)*.9,net*smoothstep(.05,.42,q.r)*.72)*(.8+.5*e3.y),0.,1.);
   }
   vec3 N=normalize(vec3(slope.x,1.,slope.y));
   normal=mat3(viewMatrix)*N;
   diffuseColor.rgb=mix(vec3(.019,.051,.038),vec3(.017,.096,.094),speed)*(.92+.2*A.x);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.74,.75),awa);
  `).replace('#include <opaque_fragment>',`
   vec3 eye=normalize(cameraPosition-riverP),R=reflect(-eye,N);
   vec4 buildings=street(R,riverP,.6);
   vec3 ref=mix(photo(R),buildings.rgb,buildings.a);
   if(riverMix>.01){
    vec4 pos=mirrorVP*vec4(riverP,1.);
    vec2 q=pos.xy/pos.w*.5+.5+slope*vec2(.09,.22);
    vec2 border=min(q,1.-q);
    ref=mix(ref,texture2D(puddle,clamp(q,.001,.999),.65).rgb,riverMix*smoothstep(.0,.055,min(border.x,border.y)));
   }
   float fres=.16+.76*pow(1.-clamp(dot(N,eye),0.,1.),3.)*(1.-awa*.8);
   outgoingLight=outgoingLight*(1.-fres*.73)+ref*fres*vec3(.8,.94,.99);
   #include <opaque_fragment>`)
 }
 return m
}
// 支間は橋長から概算。短い橋や地面に近い箇所には置かない。
export function riverside(S,kit,inst,wx){
 const {H,gbf,obox,lin}=kit
 for(const r of S.roads){
  if(!r.b||!r.yf||r.fly||r.L.at(-1)<54)continue
  const length=r.L.at(-1),n=Math.ceil(length/42)
  for(let i=1;i<n;i++){
   const s=length*i/n,j=r.L.findIndex(t=>t>=s)
   if(j<1)continue
   const a=r.p[j-1],b=r.p[j],l=r.L[j]-r.L[j-1],u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
   const x=a[0]+u*(s-r.L[j-1]),z=a[1]+v*(s-r.L[j-1]),h=r.yf(s)-.96,y=S.waterPlane(x,z)
   if(y==null||h-Math.max(H(x,z),y)<1.7)continue
   const g=gbf('plain',x,z)
   obox(g,x,z,u,v,1.7,r.w*.72,Math.min(H(x,z),y)-1,h-.72,lin(156,151,141),1)
   obox(g,x,z,u,v,2.3,r.w-.25,h-.77,h+.06,lin(186,185,176),1)
   for(const s of [-1,1]){const o=s*r.w*.32;obox(g,x-v*o,z+u*o,u,v,1.45,.54,h-.05,h+.28,lin(70,74,77),1)}
   obox(g,x,z,u,v,1.81,r.w*.74,y-.4,y+.25,lin(94,95,84),1)
  }
 }
 let seed=47
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pos=[],col=[],ms=[],cl=[],stones=[],shades=[]
 for(let i=0;i<32;i++){
  const a=rand()*6.28,h=.26+rand()*.52,x=rand()-.5,z=rand()-.5
  pos.push(x,0,z,x+.035,0,z+.043,x+.24*Math.cos(a),h,z+.24*Math.sin(a))
  col.push(.18,.23,.12,.29,.33,.18,.94,1,.69)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.computeVertexNormals()
 for(const w of S.water.filter(w=>w.main))w.p.forEach(([x,z],i)=>{
  if(w.seams.includes(i))return
  const j=(i+1)%w.p.length,u=w.p[j][0]-x,v=w.p[j][1]-z,l=Math.hypot(u,v)
  for(let s=2;s<l-2;s+=5+rand()*9){
   if(rand()<.22)continue
   const t0=s/l,y=w.levels[i]*(1-t0)+w.levels[j]*t0
   for(let k=0;k<6;k++){
    const t=(s+rand()*2-1)/l,d=rand()*.52,a=x+u*t-v/l*d,b=z+v*t+u/l*d
    const h=Math.max(y+.04,H(a,b))
    if(h-y>1.8)continue
    const r=.12+rand()*.24
    stones.push(new T.Matrix4().makeRotationY(rand()*6).scale(new T.Vector3(r,r*.62,r*.85)).setPosition(a,h+.05,b))
    shades.push(new T.Color().setHSL(.09,.07,.37+rand()*.32))
   }
   for(let k=0;k<8;k++){
    const t=(s+rand()*3-1.5)/l,d=rand()*.75
    const a=x+u*t-v/l*d,b=z+v*t+u/l*d,h=Math.max(H(a,b),w.levels[i]*(1-t)+w.levels[j]*t)
    ms.push(new T.Matrix4().makeRotationY(rand()*6).scale(new T.Vector3(1,.68+rand(),1)).setPosition(a,h-.14,b))
    cl.push(new T.Color().setHSL(.19+rand()*.07,.39,.32+rand()*.23))
   }
  }
 })
 if(stones.length)inst(new T.IcosahedronGeometry(1,0),wx(new T.MeshStandardMaterial({roughness:.95}),.65,.6),stones,shades,false,95,160)
 inst(g,wx(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1}),.65,.42),ms,cl,false,115,260)
}