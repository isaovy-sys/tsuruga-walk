// PC版の歩行者。実写風の10人の体を、本物の歩行の記録で動かす。足が地面についている間は進んだ距離と足の動きが一致する。
import * as T from 'three'
let WHO=0 // 主人公 0男性 1女性
const N=10,ME=4,name=k=>k===ME?WHO?'herof':'hero':'p'+k,who=i=>{const j=(i*5+Math.floor(i/9)*2)%9;return j>=ME?j+1:j} // 4番は主人公。街の人には使わない
async function load(k){
 const na=name(k),b=await(await fetch(`hd/${na}.bin`)).arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n
 const take=(A,c)=>{const a=new A(b.slice(o,o+c*A.BYTES_PER_ELEMENT));o+=c*A.BYTES_PER_ELEMENT;return a},g=new T.BufferGeometry(),v=h.nv
 g.setAttribute('position',new T.BufferAttribute(take(Float32Array,v*3),3));const nr=take(Int8Array,v*4);g.setAttribute('normal',new T.BufferAttribute(nr,4,true));if(h.mt)g.setAttribute('mt',new T.BufferAttribute(Float32Array.from({length:v},(_,i)=>nr[i*4+3]),1));g.setAttribute('uv',new T.BufferAttribute(take(Uint16Array,v*2),2,true))
 g.setAttribute('si',new T.BufferAttribute(take(Uint8Array,v*4),4));g.setAttribute('sw',new T.BufferAttribute(take(Uint8Array,v*4),4,true));g.setIndex(new T.BufferAttribute(take(h.ix===4?Uint32Array:Uint16Array,h.ni),1));if(h.ix!==4&&h.ni%2)o+=2
 const F=(h.fw+h.fi)*2+(h.fr||0)+(h.fn||0)+(h.jn||0)*2,an=new T.DataTexture(take(Float32Array,F*h.nb*12),h.nb*3,F,T.RGBAFormat,T.FloatType);an.needsUpdate=true
 const img=async(s,srgb)=>{const t=new T.Texture(await createImageBitmap(await(await fetch(`hd/${na}_${s}.webp`)).blob(),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}));t.flipY=false;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
 const[map,nm]=await Promise.all([img('c',true),img('n')]);return{h,g,an,map,nm}
}
// 直立時の頭頂までの高さを骨の変換後に一度だけ測る。
function modelHeight(a){
 const {position,si,sw}=a.g.attributes,data=a.an.image.data
 let top=0;const feet=[[],[]]
 for(let i=0;i<position.count;i++){
  let y=0
  for(let j=0;j<4;j++){
   const b=si.array[i*4+j]*12+4
   y+=(data[b]*position.getX(i)+data[b+1]*position.getY(i)+data[b+2]*position.getZ(i)+data[b+3])*sw.array[4*i+j]/255
  }
  top=Math.max(top,y)
  if(y<.085){
   let x=0
   for(let j=0;j<4;j++){
    const b=si.array[i*4+j]*12
    x+=(data[b]*position.getX(i)+data[b+1]*position.getY(i)+data[b+2]*position.getZ(i)+data[b+3])*sw.array[4*i+j]/255
   }
   feet[x<0?0:1].push(i)
  }
 }
 // 靴底の頂点の重みをまとめ、歩行・停止・傘の各コマで左右の位置を記録する。
 a.soles=feet.map(ids=>{
  const coeff=new Float32Array(a.h.nb*4)
  for(const i of ids)for(let j=0;j<4;j++){
   const b=si.array[i*4+j]*4,w=sw.array[i*4+j]/(255*ids.length)
   coeff[b]+=position.getX(i)*w;coeff[b+1]+=position.getY(i)*w;coeff[b+2]+=position.getZ(i)*w;coeff[b+3]+=w
  }
  const out=new Float32Array(a.an.image.height*3)
  for(let i=0;i<out.length;i++)for(let b=0;b<coeff.length;b++)if(coeff[b]){
   out[i]+=coeff[b]*data[(Math.floor(i/3)*a.h.nb+Math.floor(b/4))*12+i%3*4+b%4]
  }
  return ids.length?out:null
 })
 return top
}
const head=`#include <common>
attribute vec4 si,sw,ia;attribute vec3 it;uniform highp sampler2D an;uniform vec2 fr;uniform vec4 jp;varying vec3 vTint;varying float vLevel;uniform float heightM;
#ifdef MT
attribute float mt;varying float vMt;
#endif
#ifndef HERO
attribute float gaze;
mat2 turnFace(float y){
 float a=gaze*smoothstep(.817,.91,y/heightM);
 return mat2(cos(a),sin(a),-sin(a),cos(a));
}
#endif
// ia: 歩きの位相, 歩き/立ちの割合, 立ち姿の位相, 傘
void row(int b,float at,float n,float base,float k,inout mat3x4 m){float f=at*n,i=floor(f),t=f-i;int y0=int(base+mod(i,n)),y1=int(base+mod(i+1.,n));for(int r=0;r<3;r++)m[r]+=k*mix(texelFetch(an,ivec2(b*3+r,y0),0),texelFetch(an,ivec2(b*3+r,y1),0),t);}
mat3x4 pose(){mat3x4 m=mat3x4(0.);
#ifdef HERO
 // ia.w=2 は車の乗り降りの動き（ia.y コマのうち ia.x の所）
 bool rd=ia.w>1.5;float run=rd?0.:ia.w,go=1.-run,q0=(fr.x+fr.y)*2.;for(int j=0;j<4;j++){float w=sw[j];if(w<.004)continue;int b=int(si[j]+.5);if(rd){row(b,ia.x,ia.y,q0+36.,w,m);continue;}if(jp.y>.004){row(b,jp.x,jp.w,jp.z,w*jp.y,m);w*=1.-jp.y;if(w<.004)continue;}if(run>.01)row(b,ia.x,36.,q0,w*run,m);w*=go;if(w<.004)continue;if(ia.y>.01)row(b,ia.x,fr.x,0.,w*ia.y,m);if(ia.y<.99)row(b,ia.z,fr.y,fr.x,w*(1.-ia.y),m);}return m;
#else
 float o=ia.w*(fr.x+fr.y);for(int j=0;j<4;j++){float w=sw[j];if(w<.004)continue;int b=int(si[j]+.5);if(ia.y>.01)row(b,ia.x,fr.x,o,w*ia.y,m);if(ia.y<.99)row(b,ia.z,fr.y,o+fr.x,w*(1.-ia.y),m);}return m;
#endif
}
`
// only＝主人公だけを読む（画質が「最高」でない時、スマホ・ブラウザ）
export async function people(scene,count,U,only=false,dare=0){WHO=dare?1:0
 const A=await Promise.all(Array.from({length:N},(_,k)=>only&&k!==ME?null:load(k))),size=k=>k===ME?1:Math.ceil(count/N)*(k===6?2:1),M=new T.Matrix4(),W=new T.Vector3()
 const make=(a,k)=>{if(!a)return null
  const g=a.g,per=size(k),ia=new T.InstancedBufferAttribute(new Float32Array(per*4),4),it=new T.InstancedBufferAttribute(new Float32Array(per*3),3);ia.setUsage(T.DynamicDrawUsage);it.setUsage(T.DynamicDrawUsage);g.setAttribute('ia',ia);g.setAttribute('it',it)
  const gaze=new T.InstancedBufferAttribute(new Float32Array(per),1)
  g.setAttribute('gaze',gaze)
  const u={heightM:{value:modelHeight(a)},an:{value:a.an},fr:{value:new T.Vector2(a.h.fw,a.h.fi)},jp:{value:a.jp=new T.Vector4()}},patch=(m,norm)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>',head).replace('#include <begin_vertex>',norm?'vec3 transformed=vec4(position,1.)*ps;vTint=it;':'mat3x4 ps=pose();vec3 transformed=vec4(position,1.)*ps;')
   s.vertexShader=s.vertexShader.replace('vec3 transformed=vec4(position,1.)*ps;',`vec3 transformed=vec4(position,1.)*ps;
 vLevel=transformed.y/heightM;
 #ifdef MT
 vMt=mt;
 #endif
 #ifndef HERO
 transformed.xz=turnFace(transformed.y)*transformed.xz;
 #endif
 `)
   if(norm){s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','mat3x4 ps=pose();vec3 objectNormal=normalize(vec4(normal,0.)*ps);\n#ifndef HERO\nobjectNormal.xz=turnFace((vec4(position,1.)*ps).y)*objectNormal.xz;\n#endif\n')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vTint;varying float vLevel;float skinK;
#ifdef MT
varying float vMt;
// 主人公の素材：0肌 1布 2革 3髪 4目 5金具 6ナイロン 7靴
float ara(float m){return m<.5?.54:m<1.5?.9:m<2.5?.44:m<3.5?.56:m<4.5?.16:m<5.5?.3:m<6.5?.6:.5;}
#endif`)
     // 服だけ少し色を変える。肌と顔はそのまま
     .replace('#include <map_fragment>',`#include <map_fragment>
 #ifdef MT
 skinK=1.-smoothstep(.25,.75,vMt);
 #else
 {vec3 q=diffuseColor.rgb;float mx=max(q.r,max(q.g,q.b)),mn=min(q.r,min(q.g,q.b)),sa=(mx-mn)/max(mx,.001);
  skinK=smoothstep(.12,.25,mx)*smoothstep(.25,.42,sa)*smoothstep(.0,.06,q.r-q.g)*smoothstep(-.02,.04,q.g-q.b);
  if(vMapUv.x>.6667)skinK=max(skinK,.8);
  vec3 cloth=mix(vec3(.83,.87,.95)+.23*vTint.bgr,vTint,smoothstep(.44,.58,vLevel));
  float exposed=max(skinK,smoothstep(.80,.87,vLevel));
  vec3 weave=q*cloth+sqrt(q)*.092;
  diffuseColor.rgb=mix(weave,q,exposed);
  diffuseColor.rgb*=mix(.67,1.,smoothstep(.01,.095,vLevel));}
 #endif`)
     .replace('#include <roughnessmap_fragment>',`#ifdef MT
 float roughnessFactor=ara(vMt);
 #else
 float roughnessFactor=mix(.88,.56,skinK);
 #endif`)
     // 肌は光がにじむので、影の境目をわずかに赤くする
     .replace('#include <opaque_fragment>','outgoingLight+=vec3(.68,.79,1.)*.054*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*(1.-skinK)*clamp(length(reflectedLight.indirectDiffuse)*12.,.0,1.);outgoingLight+=sqrt(diffuseColor.rgb)*(.042+.055*skinK)*clamp(length(reflectedLight.indirectDiffuse)*6.,.12,1.);outgoingLight+=diffuseColor.rgb*vec3(.10,.028,.014)*skinK*dot(reflectedLight.indirectDiffuse,vec3(.4));\n#include <opaque_fragment>')}}
   if(k===ME)m.defines={...m.defines,HERO:1,...(a.h.mt?{MT:1}:{})};m.customProgramCacheKey=()=>'person'+norm+(k===ME?'h':'')+(a.h.mt?'m':'');return m}
  const m=patch(new T.MeshStandardMaterial({map:a.map,normalMap:a.nm,normalScale:new T.Vector2(1,1),alphaTest:.42,side:T.DoubleSide,roughness:.85,envMapIntensity:.8}),1),I=new T.InstancedMesh(g,m,per)
  I.customDepthMaterial=patch(new T.MeshDepthMaterial({side:T.DoubleSide}),0);I.frustumCulled=false;I.castShadow=I.receiveShadow=true;I.count=0;I.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(I);return{jp:a.jp,I,ia,it,gaze,soles:a.soles,h:a.h,n:0,per}},L=A.map(make)
 let me=L[ME],kae=0;const one=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0),turn=new T.Quaternion(),at=new T.Vector3();L[ME].hero=true;me.it.setXYZ(0,1,1,1);let ju=1,jw=0,jk=0,ja=0,jq=1;let hx,hz,hc=0,hg=0,hr=0,hi=0,ha=0,hk=null
 // 主人公。進んだ距離だけ足を動かし、速くなると走りへ変わる
 const hero=(x,y,z,yaw,dt,show,air,vy=0,pre=0)=>{const h=me.h;me.I.count=1;me.I.visible=show;if(hx===undefined||Math.hypot(x-hx,z-hz)>3){hx=x;hz=z;ha=yaw}
  const dx=x-hx,dz=z-hz,d=Math.hypot(dx,dz),v=d/Math.max(dt,.001),e=k=>Math.min(1,dt*k);hx=x;hz=z
  if(v>.25){let q=Math.atan2(-dx,-dz)-ha;q=Math.atan2(Math.sin(q),Math.cos(q));ha+=q*e(11);hk=null}else if(hk!==null){const q=hk-ha;ha+=Math.atan2(Math.sin(q),Math.cos(q))*e(12)}
  const s=Math.min(1,Math.max(0,(v-3)/1.8));hr+=(s-hr)*e(8);hg+=(Math.min(1,v/1.1)-hg)*e(9);if(h.jn){// ジャンプ：しゃがむ・空中・着地。空中は上がる速さから姿を決めるので、高い所から下りても合う
   if(pre){if(!ja){ja=1;jk=v>2.4?1:0;ju=0}ju=Math.min(.15,ju+dt*(jk?3:1.5));jw+=(1-jw)*e(26)}else if(air){if(ja<2){if(!ja){jk=v>2.4?1:0;ju=.47}ja=2}ju+=(Math.min(.8,Math.max(.15,.15+.65*(5.3-vy)/10.6))-ju)*e(30);jw+=(1-jw)*e(ju>.4&&jw<.5?9:26)}else if(ja){if(ja<3){ja=3;ju=.8;if(jk)hc=0}ju=Math.min(1,ju+dt*(jk?1.1:.62));const k=jk?(ju-.8)/.16:(ju-.93)/.07+Math.min(1,v/2)*.8;jw=Math.min(jw,1-Math.min(1,Math.max(0,k)));if(jw<=.004){ja=0;jw=0}}
   me.jp.set(ju*(h.jn-1.001)/h.jn,jw,(h.fw+h.fi)*2+h.fr+h.fn+jk*h.jn,h.jn)}
  if(!air)hc=(hc+d/(h.stride+(h.rs-h.stride)*hr))%1;hero.k=hc;hi=(hi+dt/h.id)%1
  me.I.setMatrixAt(0,M.compose(at.set(x,y,z),turn.setFromAxisAngle(up,ha),one));me.ia.setXYZW(0,hc,hg,hi,hr);me.I.instanceMatrix.needsUpdate=me.ia.needsUpdate=me.it.needsUpdate=true}
 // 乗り降り。m は車の位置と傾き、t は 0（ドアの前に立つ）〜1（座って運転）
 hero.ride=(m,t)=>{jw=ja=0;me.jp.y=0;const n=me.h.fn;me.I.count=1;me.I.visible=true;me.I.setMatrixAt(0,m);me.ia.setXYZW(0,Math.min(n-1.001,Math.max(0,t)*(n-1))/n,n,0,2);me.I.instanceMatrix.needsUpdate=me.ia.needsUpdate=true}
 // 主人公を選びなおす。読み終わってから入れかえるので、姿が消える時間は無い
 hero.who=async n=>{n=n?1:0;const id=++kae;if(n===WHO)return;const mae=WHO;WHO=n;let a;try{a=await load(ME)}catch(e){WHO=mae;throw e}if(id!==kae||WHO!==n){a.g.dispose();a.an.dispose();a.map.dispose();a.nm.dispose();return}
  const o=me,q=make(a,ME);q.hero=true;q.it.setXYZ(0,1,1,1);q.I.count=o.I.count;q.I.visible=o.I.visible;q.I.instanceMatrix.copy(o.I.instanceMatrix);q.ia.copy(o.ia);q.jp.copy(o.jp);L[ME]=me=q;scene.remove(o.I);o.I.geometry.dispose();o.I.material.map.dispose();o.I.material.normalMap.dispose();o.I.dispose()}
 hero.aim=a=>{hk=a};hero.put=(x,z,a)=>{hx=x;hz=z;ha=a;hg=hr=hi=0;hk=null}
 if(only)return{hero};const TI=[[1,1,1],[.49,.78,1.38],[1.42,1.12,.79],[1.36,.58,.61],[.52,1.1,.88],[.85,.63,1.12],[.42,.51,.7],[1.3,.85,.38],[1.05,1.23,1.45],[.78,1.23,1.03],[1.31,.86,.94],[.65,.56,.53]],Z=new T.Matrix4().makeScale(0,0,0);let step=.016,all=[]
 // 全歩行者の接地影を一度に描画。地面から離れた足の影は薄くする。
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:`varying vec2 point;varying float strength;
   void main(){point=uv-.5;strength=instanceMatrix[1].y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 point;varying float strength;
   void main(){float r=dot(point,point);gl_FragColor=vec4(.006,.008,.012,strength*exp(-18.*r)*(1.-smoothstep(.15,.25,r)));}`
 }),count*2)
 shade.frustumCulled=false;shade.count=0;shade.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(shade)
 const shoe=new T.Matrix4()
 function sample(track,offset,n,t,k){
  const f=t*n,j=Math.floor(f),a=track[(offset+j)*3+k],b=track[(offset+(j+1)%n)*3+k]
  return a+(b-a)*(f-j)
 }
 function contact(track,h,p,base){
  if(!track)return
  const off=U.um.value>.5?h.fw+h.fi:0
  for(let k=0;k<3;k++){
   const idle=sample(track,off+h.fw,h.fi,p.id,k)
   W.setComponent(k,idle+(sample(track,off,h.fw,p.cy,k)-idle)*p.go)
  }
  const strength=.44*Math.exp(-Math.max(0,W.y-.035)*10)
  shoe.makeScale(.45,strength,.68);shoe.setPosition(W.x,-.009,W.z);shoe.premultiply(base)
  shade.setMatrixAt(shade.count++,shoe)
 }
 return{hero,speed:i=>{const h=A[who(i)].h;return h.stride/h.wd},
  begin(dt,pp){shade.count=0;step=dt;all=pp;for(const l of L)if(!l.hero)l.n=0},
  set(i,m,p,IU){
   const l=L[who(i)],h=l.h;if(!p.on){IU.setMatrixAt(i,Z);p.lx=undefined;return}
   const e=m.elements,sc=Math.hypot(e[0],e[2])
   if(!(sc>.01)||!Number.isFinite(e[12]+e[13]+e[14])){IU.setMatrixAt(i,Z);p.lx=undefined;return}
   // すれちがう人どうしは肩をよける
   const fx=-e[8]/sc,fz=-e[10]/sc;let to=0;for(const o of all){if(o===p||!o.on||o.x===undefined)continue;const dx=o.x-p.x,dz=o.z-p.z,f=dx*fx+dz*fz,s=-dx*fz+dz*fx;if(f>-.5&&f<1.9&&Math.abs(s)<.62){to=s>0||s===0&&i%2?-.34:.34;break}}
   p.side=(p.side||0)+(to-(p.side||0))*Math.min(1,step*2.6);const X=e[12]-fz*p.side,Zz=e[14]+fx*p.side
   if(!Number.isFinite(p.lx+p.lz+p.cy+p.go+p.id)){p.side=0;p.lx=X;p.lz=Zz;p.cy=(i*.37)%1;p.id=(i*.61)%1;p.go=0}
   const d=Math.min(.2,Math.hypot(X-p.lx,Zz-p.lz));p.lx=X;p.lz=Zz;const v=d/Math.max(step,.001)
   p.go+=(Math.min(1,Math.max(0,v/(h.stride/h.wd)*1.6-.15))-p.go)*Math.min(1,step*5.5)
   // 進んだ距離だけ足を進める。歩き出しと立ち止まりは記録どうしを混ぜる
   p.cy=(p.cy+d/(h.stride*sc))%1;p.id=(p.id+step/h.id)%1
   const n=l.n++;if(n>=l.per)return;const glance=Math.sin(p.id*6.283+i*2.63)
   l.gaze.setX(n,.26*glance**5*(1-.55*p.go)+.26*p.side)
   const look=p.look??i,build=.92+.045*(look%5)
   M.copy(m);M.elements[0]*=build;M.elements[2]*=build;M.elements[8]*=build;M.elements[10]*=build;M.elements[12]=X;M.elements[14]=Zz;l.I.setMatrixAt(n,M);l.ia.setXYZW(n,p.cy,p.go,p.id,U.um.value>.5?1:0);l.it.setXYZ(n,...TI[look%TI.length])
   for(const track of l.soles)contact(track,h,p,M)
   if(U.um.value>.5){W.set(h.hand[0]-.13,h.hand[1]-1.38,h.hand[2]+.12);M.multiply(new T.Matrix4().makeTranslation(W.x,W.y,W.z));IU.setMatrixAt(i,M)}
  },
  end(){shade.instanceMatrix.needsUpdate=true;for(const l of L){if(l.hero)continue;l.I.count=l.n;l.I.visible=l.n>0;l.ia.needsUpdate=l.gaze.needsUpdate=l.I.instanceMatrix.needsUpdate=l.it.needsUpdate=true}},L}
}
