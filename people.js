// PC版の歩行者。実写風の10人の体を、本物の歩行の記録で動かす。足が地面についている間は進んだ距離と足の動きが一致する。
import * as T from 'three'
const N=10,ME=4,name=k=>k===ME?'hero':'p'+k,who=i=>i%N===ME?6:i%N // 4番は主人公。街の人には使わない
async function load(k){
 const b=await(await fetch(`hd/${name(k)}.bin`)).arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n
 const take=(A,c)=>{const a=new A(b.slice(o,o+c*A.BYTES_PER_ELEMENT));o+=c*A.BYTES_PER_ELEMENT;return a},g=new T.BufferGeometry(),v=h.nv
 g.setAttribute('position',new T.BufferAttribute(take(Float32Array,v*3),3));g.setAttribute('normal',new T.BufferAttribute(take(Int8Array,v*4),4,true));g.setAttribute('uv',new T.BufferAttribute(take(Uint16Array,v*2),2,true))
 g.setAttribute('si',new T.BufferAttribute(take(Uint8Array,v*4),4));g.setAttribute('sw',new T.BufferAttribute(take(Uint8Array,v*4),4,true));g.setIndex(new T.BufferAttribute(take(Uint16Array,h.ni),1));if(h.ni%2)o+=2
 const F=(h.fw+h.fi)*2+(h.fr||0)+(h.fn||0)+(h.jn||0)*2,an=new T.DataTexture(take(Float32Array,F*h.nb*12),h.nb*3,F,T.RGBAFormat,T.FloatType);an.needsUpdate=true
 const img=async(s,srgb)=>{const t=new T.Texture(await createImageBitmap(await(await fetch(`hd/${name(k)}_${s}.webp`)).blob(),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}));t.flipY=false;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
 const[map,nm]=await Promise.all([img('c',true),img('n')]);return{h,g,an,map,nm}
}
const head=`#include <common>
attribute vec4 si,sw,ia;attribute vec3 it;uniform highp sampler2D an;uniform vec2 fr;uniform vec4 jp;varying vec3 vTint;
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
export async function people(scene,count,U,only=false){
 const A=await Promise.all(Array.from({length:N},(_,k)=>only&&k!==ME?null:load(k))),size=k=>k===ME?1:Math.ceil(count/N)*(k===6?2:1),M=new T.Matrix4(),W=new T.Vector3()
 const L=A.map((a,k)=>{if(!a)return null
  const g=a.g,per=size(k),ia=new T.InstancedBufferAttribute(new Float32Array(per*4),4),it=new T.InstancedBufferAttribute(new Float32Array(per*3),3);ia.setUsage(T.DynamicDrawUsage);it.setUsage(T.DynamicDrawUsage);g.setAttribute('ia',ia);g.setAttribute('it',it)
  const u={an:{value:a.an},fr:{value:new T.Vector2(a.h.fw,a.h.fi)},jp:{value:a.jp=new T.Vector4()}},patch=(m,norm)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>',head).replace('#include <begin_vertex>',norm?'vec3 transformed=vec4(position,1.)*ps;vTint=it;':'mat3x4 ps=pose();vec3 transformed=vec4(position,1.)*ps;')
   if(norm){s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','mat3x4 ps=pose();vec3 objectNormal=normalize(vec4(normal,0.)*ps);')
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTint;float skinK;')
     // 服だけ少し色を変える。肌と顔はそのまま
     .replace('#include <map_fragment>',`#include <map_fragment>
 {vec3 q=diffuseColor.rgb;float mx=max(q.r,max(q.g,q.b)),mn=min(q.r,min(q.g,q.b)),sa=(mx-mn)/max(mx,.001);
  skinK=smoothstep(.12,.25,mx)*smoothstep(.25,.42,sa)*smoothstep(.0,.06,q.r-q.g)*smoothstep(-.02,.04,q.g-q.b);
  if(vMapUv.x>.6667)skinK=max(skinK,.8);
  diffuseColor.rgb=mix(q*vTint,q,vMapUv.x>.6667?1.:skinK);}`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.88,.56,skinK);')
     // 肌は光がにじむので、影の境目をわずかに赤くする
     .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(.10,.028,.014)*skinK*dot(reflectedLight.indirectDiffuse,vec3(.4));\n#include <opaque_fragment>')}}
   if(k===ME)m.defines={...m.defines,HERO:1};m.customProgramCacheKey=()=>'person'+norm+(k===ME?'h':'');return m}
  const m=patch(new T.MeshStandardMaterial({map:a.map,normalMap:a.nm,normalScale:new T.Vector2(1,1),alphaTest:.42,side:T.DoubleSide,roughness:.85,envMapIntensity:.8}),1),I=new T.InstancedMesh(g,m,per)
  I.customDepthMaterial=patch(new T.MeshDepthMaterial({side:T.DoubleSide}),0);I.frustumCulled=false;I.castShadow=I.receiveShadow=true;I.count=0;I.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(I);return{jp:a.jp,I,ia,it,h:a.h,n:0,per}})
 const me=L[ME],one=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0),turn=new T.Quaternion(),at=new T.Vector3();L[ME].hero=true;me.it.setXYZ(0,1,1,1);let ju=1,jw=0,jk=0,ja=0,jq=1;let hx,hz,hc=0,hg=0,hr=0,hi=0,ha=0,hk=null
 // 主人公。進んだ距離だけ足を動かし、速くなると走りへ変わる
 const hero=(x,y,z,yaw,dt,show,air,vy=0,pre=0)=>{const h=me.h;me.I.count=1;me.I.visible=show;if(hx===undefined||Math.hypot(x-hx,z-hz)>3){hx=x;hz=z;ha=yaw}
  const dx=x-hx,dz=z-hz,d=Math.hypot(dx,dz),v=d/Math.max(dt,.001),e=k=>Math.min(1,dt*k);hx=x;hz=z
  if(v>.25){let q=Math.atan2(-dx,-dz)-ha;q=Math.atan2(Math.sin(q),Math.cos(q));ha+=q*e(11);hk=null}else if(hk!==null){const q=hk-ha;ha+=Math.atan2(Math.sin(q),Math.cos(q))*e(12)}
  const s=Math.min(1,Math.max(0,(v-3)/1.8));hr+=(s-hr)*e(8);hg+=(Math.min(1,v/1.1)-hg)*e(9);if(h.jn){// ジャンプ：しゃがむ・空中・着地。空中は上がる速さから姿を決めるので、高い所から下りても合う
   if(pre){if(!ja){ja=1;jk=v>2.4?1:0;ju=0}ju=Math.min(.15,ju+dt*(jk?3:1.5));jw+=(1-jw)*e(26)}else if(air){if(ja<2){if(!ja){jk=v>2.4?1:0;ju=.47}ja=2}ju+=(Math.min(.8,Math.max(.15,.15+.65*(5.3-vy)/10.6))-ju)*e(30);jw+=(1-jw)*e(ju>.4&&jw<.5?9:26)}else if(ja){if(ja<3){ja=3;ju=.8;if(jk)hc=0}ju=Math.min(1,ju+dt*(jk?1.1:.62));const k=jk?(ju-.8)/.16:(ju-.93)/.07+Math.min(1,v/2)*.8;jw=Math.min(jw,1-Math.min(1,Math.max(0,k)));if(jw<=.004){ja=0;jw=0}}
   me.jp.set(ju*(h.jn-1.001)/h.jn,jw,(h.fw+h.fi)*2+h.fr+h.fn+jk*h.jn,h.jn)}
  if(!air)hc=(hc+d/(h.stride+(h.rs-h.stride)*hr))%1;hi=(hi+dt/h.id)%1
  me.I.setMatrixAt(0,M.compose(at.set(x,y,z),turn.setFromAxisAngle(up,ha),one));me.ia.setXYZW(0,hc,hg,hi,hr);me.I.instanceMatrix.needsUpdate=me.ia.needsUpdate=me.it.needsUpdate=true}
 // 乗り降り。m は車の位置と傾き、t は 0（ドアの前に立つ）〜1（座って運転）
 hero.ride=(m,t)=>{jw=ja=0;me.jp.y=0;const n=me.h.fn;me.I.count=1;me.I.visible=true;me.I.setMatrixAt(0,m);me.ia.setXYZW(0,Math.min(n-1.001,Math.max(0,t)*(n-1))/n,n,0,2);me.I.instanceMatrix.needsUpdate=me.ia.needsUpdate=true}
 hero.aim=a=>{hk=a};hero.put=(x,z,a)=>{hx=x;hz=z;ha=a;hg=hr=hi=0;hk=null}
 if(only)return{hero};const TI=[[1,1,1],[.72,.78,.9],[1.18,1.1,1],[.85,.74,.66],[.9,1.02,.86],[1.05,.86,.84]],Z=new T.Matrix4().makeScale(0,0,0);let step=.016,all=[]
 return{hero,speed:i=>{const h=A[who(i)].h;return h.stride/h.wd},
  begin(dt,pp){step=dt;all=pp;for(const l of L)if(!l.hero)l.n=0},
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
   const n=l.n++;if(n>=l.per)return;M.copy(m);M.elements[12]=X;M.elements[14]=Zz;l.I.setMatrixAt(n,M);l.ia.setXYZW(n,p.cy,p.go,p.id,U.um.value>.5?1:0);l.it.setXYZ(n,...TI[((i/N|0)+(i%N===ME?3:0))%TI.length])
   if(U.um.value>.5){W.set(h.hand[0]-.13,h.hand[1]-1.38,h.hand[2]+.12);M.multiply(new T.Matrix4().makeTranslation(W.x,W.y,W.z));IU.setMatrixAt(i,M)}
  },
  end(){for(const l of L){if(l.hero)continue;l.I.count=l.n;l.I.visible=l.n>0;l.I.instanceMatrix.needsUpdate=l.ia.needsUpdate=l.it.needsUpdate=true}},L}
}
