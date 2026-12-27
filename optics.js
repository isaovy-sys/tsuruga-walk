// 周辺の街の反射。壁の実際の輪郭を使う軽い副景。メイン画面を6回描き直さない。
import * as T from 'three';
import {mobile,ultra} from './tex.js';
export const CITY={urban:{value:null},eyeCity:{value:new T.Vector3()},uStreet:{value:0},puddle:{value:null},mirrorVP:{value:new T.Matrix4()},mirrorY:{value:0},reflectMix:{value:0},rainTime:{value:0}};
export const CITY_GL=`
 uniform samplerCube urban;
 uniform vec3 eyeCity;
 uniform float uStreet;
 vec4 street(vec3 r,vec3 p,float bias){
   if(uStreet<.5)return vec4(0.);
   vec3 delta=(p-eyeCity)*.025;
   vec3 a=normalize(r+delta/max(1.,length(delta)*1.9));
   return textureCube(urban,a,bias);
 }
`;
export function sideScene(S){
 const scene=new T.Scene(),permanent={},clock={value:1};
 const wallM=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{night:S.WU.night,day:S.SKY.day,sun:S.SKY.sd,clock},
 vertexShader:`
 attribute vec4 tone;varying vec4 tint;varying vec2 st;varying float light;uniform vec3 sun;
 void main(){
  tint=tone;st=uv;light=.47+.82*max(0.,dot(normal,sun));
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 varying vec4 tint; varying vec2 st; varying float light;uniform float night,day;
 void main(){
  vec2 f=fract(st);
  float a=fract(dot(floor(st),vec2(.761,.687))+tint.g*77.);
  float pane=step(abs(f.x-.5),tint.w)*step(abs(f.y-.54),.317);
  vec3 c=mix(tint.rgb,vec3(.07,.11,.147)+a*.05,pane);
  float glow=step(.58,a)*pane;
  if(st.y<.95 && tint.w>.39){c=mix(c,vec3(.04,.07,.09),.55);glow=.28+.46*a;}
  gl_FragColor=vec4(c*light*(day+.052)+vec3(1.,.74,.44)*glow*night,1.);
 }`});
 function wall(owner,key,a,b,y0,y1,c,l,nx,nz){
  if(l<1||y1-y0<1)return;
  const o=owner||permanent,z=o.lines??={p:[],c:[],n:[],uv:[],i:[]};
  const idx=z.p.length/3,ww=Math.max(1,Math.round(l/3.1)),hh=Math.max(1,Math.round((y1-y0)/3.4));
  const glass=/^(gls|shop|grn|rib)$/.test(key)?.463:/^(wall|pan|sbu|wood)$/.test(key)?-.1:.302;
  for(const [p,y,u,v]of [[a,y0,0,0],[b,y0,ww,0],[b,y1,ww,hh],[a,y1,0,hh]]){
   z.p.push(p[0],y,p[1]);z.uv.push(u,v);z.c.push(c[0],c[1],c[2],glass);z.n.push(nx,0,nz);
  }
  z.i.push(idx,idx+2,idx+1,idx,idx+3,idx+2)
 }
 function add(owner){
  const o=owner||permanent,s=o.lines;if(!s)return;
  const g=new T.BufferGeometry();
  for(const [k,n,m]of[['p','position',3],['uv','uv',2],['n','normal',3],['c','tone',4]])g.setAttribute(n,new T.Float32BufferAttribute(s[k],m));
  g.setIndex(s.i);g.computeBoundingSphere();const m=new T.Mesh(g,wallM);m.matrixAutoUpdate=false;scene.add(m);(o.proxies??=[]).push(m);o.lines=null;
 }
 const leaves=Array.from({length:5},(_,i)=>new T.MeshBasicMaterial({map:S.G?.leaf,vertexColors:true,side:T.DoubleSide,alphaTest:.44}));
 function trees(owner,k,src){
  // 共有の頂点データと配置行列を使い、葉のシルエットを映す。
  const o=owner||permanent;
  for(const parent of src){
   const m=new T.InstancedMesh(parent.geometry,leaves[k],parent.count);
   m.instanceMatrix=parent.instanceMatrix;m.instanceColor=parent.instanceColor;
   m.boundingSphere=parent.boundingSphere;m.matrixAutoUpdate=false;m.userData.pass=true;
   scene.add(m);(o.proxies??=[]).push(m);
  }
 }
 function remove(owner){
   for(const m of owner.proxies||[]){scene.remove(m);if(m.isInstancedMesh)m.dispose();else m.geometry.dispose()}
   owner.proxies=null
 }
 function update(pos){
  const D=mobile?134:ultra?260:185;
  for(const m of scene.children){
   const b=m.boundingSphere||m.geometry.boundingSphere;
   m.visible=!b||Math.hypot(pos.x-b.center.x,pos.z-b.center.z)<D+b.radius
  }
  for(let k=0;k<5;k++){
   const mat=S.TK[k].m,m=leaves[k];m.visible=mat.visible;
   if(m.map!==mat.map){m.map=mat.map;m.needsUpdate=true}
   m.color.copy(mat.color).multiplyScalar(.68*(S.SKY.day.value+.03));
  }
 }
 return {wall,add,trees,remove,update,scene,permanent}
}
// 路面や水面だけに鏡像を描く。通常時には鏡像用の描画は行わない。
export function optics(renderer,scene,cam,S){
 const U=CITY,side=S.reflect;
 // 映りこみは2枚を使い回す。動いている間は1コマに1面ずつ裏の1枚へ描き、6面そろったら入れかえる
 const mk=()=>new T.WebGLCubeRenderTarget(mobile?96:ultra?384:192,{type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 let front=mk(),back=mk(),face=-1,made=false,odd=0;
 const cube=new T.CubeCamera(.35,265,front);U.urban.value=front.texture;
 function side6(i){if(cube.coordinateSystem!==renderer.coordinateSystem){cube.coordinateSystem=renderer.coordinateSystem;cube.updateCoordinateSystem()}if(cube.parent===null)cube.updateMatrixWorld();back.texture.generateMipmaps=i===5;renderer.setRenderTarget(back,i);renderer.render(side.scene,cube.children[i]);
  if(i===5){[front,back]=[back,front];U.urban.value=front.texture;U.eyeCity.value.copy(cube.position);made=true}}
 // 水面の鏡：小さな水路や、離れた水、高い空からは使わない（空と街の映りこみだけになる）
 const wide=w=>w.ar??=(()=>{let a=0;const p=w.p;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=(p[j][0]+p[i][0])*(p[j][1]-p[i][1]);return Math.abs(a/2)})();
 function waterAt(eye){if(mobile)return null;const y=S.waterPlane(eye.x,eye.z);if(y===null||cam.position.y-y>45)return null;const seen=new Set();for(let i=-100;i<=100;i+=100)for(let j=-100;j<=100;j+=100)for(const w of S.wg.at(eye.x+i,eye.z+j)){if(seen.has(w))continue;seen.add(w);if(wide(w)>500&&w.p.some((p,k)=>{const q=w.p[(k+1)%w.p.length],u=q[0]-p[0],v=q[1]-p[1],t=Math.max(0,Math.min(1,((eye.x-p[0])*u+(eye.z-p[1])*v)/(u*u+v*v||1)));return Math.hypot(p[0]+u*t-eye.x,p[1]+v*t-eye.z)<75}))return y}return null}
 let wx0=1e9,wz0=1e9,wy=null;const water=eye=>{if(Math.hypot(eye.x-wx0,eye.z-wz0)>6||cam.position.y-(wy??-1e9)>45){wx0=eye.x;wz0=eye.z;wy=waterAt(eye)}return wy};
 const mirror=new T.PerspectiveCamera(),v=new T.Vector3(),up=new T.Vector3(),last=new T.Vector3(1e6,1e6,1e6),clear=new T.Color();
 let was='',mrt=null,visible=-1,dirty=true,dv=0,mark=-1;
 function update(level,eye,t){
   const wet=S.WU.wet.value;
   U.rainTime.value=t;U.uStreet.value=level>0?1:0;
   if(level===0||mobile){U.reflectMix.value=0;S.riverMix.value=0}
   if(level===0)return;
   const day=S.SKY.day.value,shade=S.WU.night.value;
   const key=[day,shade,S.se,S.SKY.ph.value,S.live.size,level].join('.');
   const move=(eye.x-last.x)**2+(eye.z-last.z)**2;
   const newLight=was!==key;
   if(face<0&&(move>(mobile?30:9)||newLight||dirty))face=0;
   const renew=face>=0,river=water(eye),mirrorOn=river!==null||!mobile&&wet>.065;odd^=1;
   if(!mirrorOn){U.reflectMix.value=0;S.riverMix.value=0;mark=-1}
   if(!renew&&!mirrorOn)return;
   const restore=renderer.shadowMap.autoUpdate;
   renderer.shadowMap.autoUpdate=false;
   const target=renderer.getRenderTarget(),oldA=renderer.getClearAlpha();renderer.getClearColor(clear);
   try{
    if(renew){
      if(face===0){cube.position.set(eye.x,S.floor(eye.x,eye.z)+1.26,eye.z);cube.updateMatrixWorld();side.update(cube.position);last.copy(cube.position);was=key;dirty=false}
      renderer.setClearColor(0,0);if(made){side6(face);face=face===5?-1:face+1}else{for(let i=0;i<6;i++)side6(i);face=-1}
    }
    if(!mirrorOn)return;
    const size=renderer.domElement,ratio=level>2?.5:.45;
    const w=Math.floor(size.width*ratio),h=Math.floor(size.height*ratio);
    if(!mrt||mrt.width!==w||mrt.height!==h){
      mrt?.dispose();mrt=new T.WebGLRenderTarget(w,h,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});mark=-1
    }
    // 鏡は2コマに1回。描いた時の向き（mirrorVP）で貼るので、間のコマでもずれない
    if(mark>=0&&odd&&(river!==null)===(S.riverMix.value>0)&&Math.abs(cam.quaternion.dot(mirror.userData.q))>.9992)return;
    mark=t;cam.updateMatrixWorld();const height=river??(S.floor(eye.x,eye.z)+.06);U.mirrorY.value=height;
    mirror.position.copy(cam.position);mirror.position.y=2*height-cam.position.y;
    cam.getWorldDirection(v);v.y=-v.y;up.set(0,1,0).applyQuaternion(cam.quaternion);up.y=-up.y;
    mirror.up.copy(up);mirror.lookAt(v.add(mirror.position));mirror.userData.q=cam.quaternion.clone();
    mirror.projectionMatrix.copy(cam.projectionMatrix);mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    mirror.updateMatrixWorld();
    if(river!==null){
     const plane=new T.Plane(new T.Vector3(0,1,0),-height+.06).applyMatrix4(mirror.matrixWorldInverse)
     const a=new T.Vector4(...plane.normal.toArray(),plane.constant)
     const q=new T.Vector4(Math.sign(a.x),Math.sign(a.y),1,1).applyMatrix4(mirror.projectionMatrixInverse)
     a.multiplyScalar(2/a.dot(q))
     const e=mirror.projectionMatrix.elements
     e[2]=a.x;e[6]=a.y;e[10]=a.z+1;e[14]=a.w
     mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    }
    U.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    renderer.setRenderTarget(mrt);renderer.setClearColor(scene.fog.color,1);
    // 同じ光源を使い、道路を非表示にして自己参照と反射面の突き抜けを防ぐ。
    const masked=[];
    // 鏡には近くの区画だけを映す
    for(const c of S.live.values()){const x=-2200+(c.i/17|0)*400+200,z=-5200+c.i%17*400+200;if(c.grp.visible&&Math.hypot(x-cam.position.x,z-cam.position.z)>520){masked.push(c.grp);c.grp.visible=false}}
    scene.traverseVisible(o=>{
      if(o.material?.userData.noWater||o.material?.userData.floor||o.userData?.noReflection||o.isPoints&&o.frustumCulled===false){masked.push(o);o.visible=false}
    });
    try{renderer.render(scene,mirror)}finally{for(const o of masked)o.visible=true}
    U.puddle.value=mrt.texture;S.riverMix.value=river!==null?1:0;U.reflectMix.value=river!==null?0:1;
   }finally{
    renderer.setRenderTarget(target);renderer.setClearColor(clear,oldA);renderer.shadowMap.autoUpdate=restore;
   }
 }
 return {update,invalidate(){dirty=true}}
}