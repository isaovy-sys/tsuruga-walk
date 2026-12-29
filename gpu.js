// PC専用アプリの最高画質。グラフィックボードの余力を、影・接地の陰・光の筋・にじみ・鮮明さに使う。
import * as T from 'three'
// 影は同じ太陽を3枚に分ける：足元（細かい）・街区・遠くの街並み。範囲に入る一番細かい1枚を選び、境目は混ぜる
const NEAR=32,RING=[[125,4096,2],[520,4096,5]]
const cascade=`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 3
 float sunTap(sampler2DShadow m,vec3 c,float r,float phi){
  float s=0.;
  #ifdef LEAF
  for(int i=0;i<3;i++)s+=texture(m,vec3(c.xy+vogelDiskSample(i,3,phi)*r,c.z));
  return s/3.;
  #else
  for(int i=0;i<10;i++)s+=texture(m,vec3(c.xy+vogelDiskSample(i,10,phi)*r,c.z));
  return s*.1;
  #endif
 }
 float sunEdge(vec3 c){vec2 e=abs(c.xy-.5)*2.;return c.z>1.?0.:1.-smoothstep(.86,.98,max(e.x,e.y));}
 float sunCascade(){
  float phi=interleavedGradientNoise(gl_FragCoord.xy)*PI2,left=1.,s=0.;
  vec3 a=vDirectionalShadowCoord[0].xyz;a.z+=directionalLightShadows[0].shadowBias;
  float k=sunEdge(a);
  if(k>0.){s+=k*sunTap(directionalShadowMap[0],a,3.4/4096.,phi);left-=k;}
  if(left>.001){
   a=vDirectionalShadowCoord[1].xyz;a.z+=directionalLightShadows[1].shadowBias;
   k=sunEdge(a)*left;
   if(k>0.){s+=k*sunTap(directionalShadowMap[1],a,1.7/4096.,phi);left-=k;}
  }
  if(left>.001){
   a=vDirectionalShadowCoord[2].xyz;a.z+=directionalLightShadows[2].shadowBias;
   k=sunEdge(a)*left;
   if(k>0.){s+=k*sunTap(directionalShadowMap[2],a,1.3/4096.,phi);left-=k;}
  }
  return s+left;
 }
#endif
`
let patched=false
function patch(){
 if(patched)return;patched=true
 const C=T.ShaderChunk,mark='#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'
 if(!C.lights_fragment_begin.includes(mark))throw Error('影の部品が合いません')
 C.lights_fragment_begin=C.lights_fragment_begin.replace(mark,`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 3 && defined( RE_Direct )
 { DirectionalLight sunOne=directionalLights[0];
  getDirectionalLightInfo(sunOne,directLight);
  if(receiveShadow&&dot(geometryNormal,directLight.direction)>0.)directLight.color*=sunCascade();
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 }
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )`)
 C.shadowmap_pars_fragment+=cascade
 // 遠いほど青くかすむ空気。もやの濃さは天気に合わせる。山も街も同じ式にして境目を出さない
 C.fog_fragment=`#ifdef USE_FOG
 #ifdef FOG_EXP2
  {float r=fogDensity/.00045,k=1.-exp(-vFogDepth*8.5e-5*r*r);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(.56,.74,1.),vec3(1.),k*k),k);}
 #else
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,vFogDepth));
 #endif
#endif`
}
const vert='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
const space=`
 varying vec2 v;uniform sampler2D depth;uniform vec2 frustum,clip,px;
 float dist(vec2 st){return clip.x/(1.-textureLod(depth,st,0.).x*clip.y);}
 vec3 point(vec2 st){float d=dist(st);return vec3((st-.5)*2.*frustum*d,-d);}
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`
// 水平線の角度から求める接地の陰（GTAO）。細い溝と、軒下・車の下のような大きな陰を一度に見る
const aoF=space+`
 const float PI=3.14159265;
 vec3 edge(vec3 c,vec2 e){vec3 l=c-point(v-e),r=point(v+e)-c;return abs(l.z)<abs(r.z)?l:r;}
 void main(){
  vec3 p=point(v);float far=-p.z;
  if(far>190.){gl_FragColor=vec4(1.,far,0.,1.);return;}
  vec3 n=normalize(cross(edge(p,vec2(px.x,0.)),edge(p,vec2(0.,px.y)))),view=normalize(-p);
  float R=mix(1.9,5.,smoothstep(12.,90.,far)),rad=clamp(R/far,.006,.24);
  float n1=ign(gl_FragCoord.xy),n2=ign(gl_FragCoord.yx+37.),sum=0.;
  for(int s=0;s<3;s++){
   float a=(float(s)+n1)*PI/3.;vec2 d=vec2(cos(a),sin(a));
   vec3 dir=vec3(d,0.),o=dir-dot(dir,view)*view,ax=normalize(cross(o,view)),pn=n-ax*dot(n,ax);
   float L=length(pn)+1e-5,g=sign(dot(o,pn))*acos(clamp(dot(pn,view)/L,-1.,1.));
   float h[2];
   for(int k=0;k<2;k++){
    float sg=k==0?-1.:1.,low=cos(g+sg*PI*.5),c=low;
    for(int i=0;i<6;i++){
     float t=(float(i)+n2)/6.;t=t*t+.012;
     vec3 q=point(v+d*sg*t*rad/frustum*.5)-p;float l=length(q),w=clamp(1.-l*l/(R*R),0.,1.);
     c=max(c,mix(low,dot(q,view)/max(l,1e-4),w));
    }
    h[k]=sg*acos(clamp(c,-1.,1.));
   }
   float a0=g+max(h[0]-g,-PI*.5),a1=g+min(h[1]-g,PI*.5);
   sum+=L*.25*(-cos(2.*a0-g)+cos(g)+2.*a0*sin(g)-cos(2.*a1-g)+cos(g)+2.*a1*sin(g));
  }
  float ao=clamp(sum/3.,0.,1.);
  gl_FragColor=vec4(mix(ao,1.,smoothstep(120.,190.,far)),far,0.,1.);
 }`
// 奥行きの段差をまたがないぼかし。陰と光の筋を一緒にならす
const blurF=`varying vec2 v;uniform sampler2D src;uniform vec2 dir;
 void main(){vec4 c=textureLod(src,v,0.);float w=1.;vec2 s=c.rb;
  for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=textureLod(src,v+dir*float(i),0.);
   float k=exp(-float(i*i)*.13)*step(abs(q.g-c.g),.04*c.g+.03);s+=q.rb*k;w+=k;}
  s/=w;gl_FragColor=vec4(s.x,c.g,s.y,1.);}`
// 街区の影を奥まで調べ、空気の中の光の筋を作る
const shaftF=space+`
 uniform sampler2D ao;uniform highp sampler2DShadow sunMap;uniform mat4 sunVP,world;uniform vec3 sunV;uniform float air;
 void main(){
  vec4 a=textureLod(ao,v,0.);float light=0.;
  if(air>0.){
   vec3 ray=vec3((v-.5)*2.*frustum,-1.);float end=min(a.g,150.),t0=ign(gl_FragCoord.xy+11.);
   for(int i=0;i<20;i++){
    float t=(float(i)+t0)/20.;t*=t;
    vec4 c=sunVP*(world*vec4(ray*(t*end),1.));
    float lit=any(greaterThan(abs(c.xyz-.5),vec3(.5)))?1.:texture(sunMap,vec3(c.xy,c.z-.0006));
    light+=lit*2.*sqrt(t);
   }
   float m=max(0.,dot(normalize(ray),sunV));
   light*=end/20.*(.07+.55*pow(m,5.)+1.5*pow(m,28.))*air;
  }
  gl_FragColor=vec4(a.r,a.g,light,1.);
 }`
const downF=`varying vec2 v;uniform sampler2D src;uniform vec2 px;uniform float first,night;
 vec3 g(vec2 o){vec3 c=min(textureLod(src,v+o*px,0.).rgb,vec3(24.));if(first>.5){float b=max(c.r,max(c.g,c.b));c*=smoothstep(mix(1.05,.5,night),mix(2.6,1.6,night),b)/(1.+b*.12);}return c;}
 void main(){vec3 c=g(vec2(0.))*.125+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.)))*.125;
  c+=(g(vec2(-2.,-2.))+g(vec2(2.,-2.))+g(vec2(-2.,2.))+g(vec2(2.)))*.03125+(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,-2.))+g(vec2(0.,2.)))*.0625;gl_FragColor=vec4(c,1.);}`
const upF=`varying vec2 v;uniform sampler2D src;uniform vec2 px;uniform float gain;
 void main(){vec3 c=textureLod(src,v,0.).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i%2==0?-1.:1.);c+=textureLod(src,v+o*px,0.).rgb+2.*textureLod(src,v+(i<2?vec2(o.y,0.):vec2(0.,o.y))*px,0.).rgb;}gl_FragColor=vec4(c/16.*gain,1.);}`
import {createLens,lensGL} from './lens.js'
const endF=`varying vec2 v;uniform sampler2D image,ao,glow,depth;uniform vec2 px;uniform vec3 sunC;uniform float night,bloom,seed;
 ${lensGL}
 void main(){
  vec3 c=textureLod(image,v,0.).rgb;vec4 a=textureLod(ao,v,0.);
  // 輪郭を太らせずに細部だけ鮮明にする
  vec3 n=textureLod(image,v+vec2(0.,px.y),0.).rgb,s=textureLod(image,v-vec2(0.,px.y),0.).rgb,e=textureLod(image,v+vec2(px.x,0.),0.).rgb,w=textureLod(image,v-vec2(px.x,0.),0.).rgb;
  vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));
  c=clamp(c+(c*4.-n-s-e-w)*.16,lo,hi);
  c=lensColor(c,v,px);
  float solid=step(textureLod(depth,v,0.).x,.999995),lum=dot(c,vec3(.25,.63,.12));
  // 明るい面ほど光が回りこむので陰を浅くする
  vec3 alb=clamp(c*1.1,0.,.8),k=vec3(a.r);k=max(k,((k*(2.04*alb-.33)+(-4.8*alb+.64))*k+(2.76*alb+.69))*k);
  c*=mix(vec3(1.),k,solid*.86);
  c+=sunC*a.b;
  c+=textureLod(glow,v,0.).rgb*bloom;
  float shadow=1.-smoothstep(.028,.24,lum);
  c*=mix(vec3(1.024,1.006,.994),vec3(.962,1.01,1.056),shadow);
  // 中間調を整え、日陰の黒つぶれと強い青かぶりを抑える
  c=max(c,vec3(0.));
  c+=.009*shadow*solid*clamp(c*60.,0.,1.);
  c*=mix(vec3(1.025,1.012,1.),vec3(1.045,1.01,.968),shadow);
  c=mix(vec3(dot(c,vec3(.22,.7,.08))),c,1.035+.02*night);
  float r=dot(v-.5,v-.5);c*=1.-.3*r*r-.08*r;
  gl_FragColor=vec4(max(vec3(0.),c-.0015),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+seed,vec2(.06711056,.00583715))))-.5)/255.;
 }`
export function highend(renderer,scene,sun){
 patch()
 const more=RING.map(([r,s])=>{const l=new T.DirectionalLight(0xffffff,0);l.castShadow=true;l.visible=false;l.shadow.mapSize.set(s,s);Object.assign(l.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:1500});l.shadow.camera.updateProjectionMatrix();l.shadow.autoUpdate=false;l.shadow.needsUpdate=true;scene.add(l,l.target);return l})
 let S=null,on=false,frame=0,was=new T.Vector3(),W=0,H=0,main=null,half=[],chain=[],air=0
 const gl=renderer.getContext(),max=Math.min(4,(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[0])[0])
 const view=new T.OrthographicCamera(-1,1,1,-1,0,1),plane=new T.PlaneGeometry(2,2),stage=new T.Scene(),quad=new T.Mesh(plane);quad.frustumCulled=false;stage.add(quad)
 const lens=createLens(renderer)
 const U={depth:{value:null},frustum:{value:new T.Vector2()},clip:{value:new T.Vector2()}}
 const mk=(fragmentShader,u)=>new T.ShaderMaterial({vertexShader:vert,fragmentShader,uniforms:u,depthTest:false,depthWrite:false})
 const V=x=>({value:x}),v2=()=>V(new T.Vector2())
 const M={ao:mk(aoF,{...U,px:v2()}),blur:mk(blurF,{src:V(null),dir:v2()}),
  shaft:mk(shaftF,{...U,px:v2(),ao:V(null),sunMap:V(null),sunVP:V(new T.Matrix4()),world:V(new T.Matrix4()),sunV:V(new T.Vector3()),air:V(0)}),
  down:mk(downF,{src:V(null),px:v2(),first:V(0),night:V(0)}),up:mk(upF,{src:V(null),px:v2(),gain:V(1)}),
  end:mk(endF,{...lens.uniforms,image:V(null),ao:V(null),glow:V(null),depth:U.depth,px:v2(),sunC:V(new T.Color()),night:V(0),bloom:V(.05),seed:V(0)})}
 M.up.blending=T.AdditiveBlending;M.up.transparent=true
 const pass=(m,to)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(stage,view)}
 const rt=(w,h)=>new T.WebGLRenderTarget(Math.max(2,w),Math.max(2,h),{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 function free(){main?.depthTexture.dispose();main?.dispose();for(const t of[...half,...chain])t.dispose();main=null;half=[];chain=[];W=H=0}
 function size(w,h){
  if(w===W&&h===H)return;free();W=w;H=h
  main=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:max,resolveDepthBuffer:true,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
  const a=w>>1,b=h>>1;half=[rt(a,b),rt(a,b)];for(let i=1;i<=6;i++)chain.push(rt(w>>i,h>>i))
  U.depth.value=main.depthTexture;M.ao.uniforms.px.value.set(1/w,1/h);M.end.uniforms.px.value.set(1/w,1/h)
 }
 const view3=new T.Vector3(),half4=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
 return{near:NEAR,link(s){S=s},
  set(v){on=v;for(const l of more){l.visible=v;l.shadow.needsUpdate=true;if(!v){l.shadow.map?.depthTexture?.dispose();l.shadow.map?.dispose();l.shadow.map=null}}if(v){sun.shadow.bias=-.00012;sun.shadow.normalBias=.022;more.forEach((l,i)=>{l.shadow.bias=[-.00022,-.0005][i];l.shadow.normalBias=[.07,.32][i]})}else free()},
  // 遠い影ほど、たまに描き直す。向きや場所が大きく変わった時はすぐ描く
  follow(F,fx,fz,y,sd){
   if(!on)return;frame++;const turn=was.distanceToSquared(sd)>1e-6;was.copy(sd)
   more.forEach((l,i)=>{const[r,s,n]=RING[i],t=r*2/s*8,x=F.x+fx*r*.55,z=F.z+fz*r*.55,m=l.userData
    const jump=turn||m.x===undefined||Math.hypot(x-m.x,z-m.z)>r*.2
    if(!jump&&(frame+i)%n)return
    m.x=x;m.z=z;l.target.position.set(Math.round(x/t)*t,Math.round(y/4)*4,Math.round(z/t)*t);l.position.copy(l.target.position).addScaledVector(sd,760);l.shadow.needsUpdate=true})
  },
  // 材質の準備を同時に進めて、起動を短くする
  async compile(scene,camera,screen){const{width:w,height:h}=renderer.domElement;if(!screen)size(w,h);renderer.setRenderTarget(screen?null:main);try{await renderer.compileAsync(scene,camera)}finally{renderer.setRenderTarget(null)}},
  paint(scene,camera){
   const{width:w,height:h}=renderer.domElement;size(w,h)
   const e=camera.projectionMatrix.elements;U.frustum.value.set(1/e[0],1/e[5]);U.clip.value.set(camera.near,1-camera.near/camera.far)
   const reset=renderer.info.autoReset;renderer.info.autoReset=false;renderer.info.reset()
   const night=S.WU.night.value,wet=S.WU.wet.value,day=S.SKY.day.value
   try{
    renderer.setRenderTarget(main);renderer.render(scene,camera)
    pass(M.ao,half[0])
    const m=more[0].shadow,s=M.shaft.uniforms
    // 朝夕は強く、真昼は控えめ。夜と雨の日は出さない
    air=sun.intensity>1&&wet<.3?.0003+.0024*(1-Math.min(1,was.y*1.6)):0
    s.air.value=m.map?.depthTexture?air:0;s.sunMap.value=m.map?.depthTexture||null
    if(m.map){s.sunVP.value.copy(m.matrix);s.world.value.copy(camera.matrixWorld);s.sunV.value.copy(was).transformDirection(camera.matrixWorldInverse)}
    s.ao.value=half[0].texture;pass(M.shaft,half[1])
    const b=M.blur.uniforms
    b.src.value=half[1].texture;b.dir.value.set(1/half[0].width,0);pass(M.blur,half[0])
    b.src.value=half[0].texture;b.dir.value.set(0,1/half[0].height);pass(M.blur,half[1])
    const d=M.down.uniforms;d.night.value=Math.min(1,night*1.6)
    let from=main;for(let i=0;i<chain.length;i++){d.first.value=i?0:1;d.src.value=from.texture;d.px.value.set(1/from.width,1/from.height);pass(M.down,chain[i]);from=chain[i]}
    const auto=renderer.autoClear;renderer.autoClear=false
    for(let i=chain.length-1;i>0;i--){M.up.uniforms.src.value=chain[i].texture;M.up.uniforms.px.value.set(1/chain[i].width,1/chain[i].height);M.up.uniforms.gain.value=.85;pass(M.up,chain[i-1])}
    renderer.autoClear=auto
    const f=M.end.uniforms;f.image.value=main.texture;f.ao.value=half[1].texture;f.glow.value=chain[0].texture;f.night.value=night;f.bloom.value=.045+night*.13+wet*.02;f.sunC.value.copy(sun.color).multiplyScalar(sun.intensity);f.seed.value=(f.seed.value+5.588)%64
    lens.update(main.depthTexture,camera)
    pass(M.end,null)
   }finally{renderer.setRenderTarget(null);renderer.info.autoReset=reset}
  }}
}
