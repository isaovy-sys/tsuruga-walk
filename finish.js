// 奥行きから物の接点の薄い影を求め、夜の光だけをにじませる。半解像度で共有する。
import * as T from 'three';
import {mobile} from './tex.js';
const vertexShader=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const contact=`
 varying vec2 v;uniform sampler2D image,depth;
 uniform vec2 stepUV,frustum;uniform vec2 clip;uniform float night;
 vec3 point(vec2 st){
  float z=texture2D(depth,st).x;
  float d=clip.x/(1.-z*clip.y);
  return vec3((st-.5)*2.*frustum*d,-d);
 }
 vec3 shortEdge(vec3 c,vec2 e){
  vec3 l=c-point(v-e),r=point(v+e)-c;
  return abs(l.z)<abs(r.z)?l:r;
 }
 void main(){
  vec3 p=point(v);
  float shade=0.;
  if(-p.z<88.){
    vec3 n=normalize(cross(shortEdge(p,vec2(stepUV.x*1.45,0.)),shortEdge(p,vec2(0.,stepUV.y*1.45))));
    float radius=clamp(.82/max(.01,-p.z),.008,.088);
    vec2 axis=vec2(.7874,.6165);
    float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.0058388))));
    axis=normalize(axis+vec2(-axis.y,axis.x)*(seed-.5)*1.82);
    for(int i=0;i<SAMPLES;i++){
      float l=(float(i)+.66)/float(SAMPLES);
      vec2 t=v+axis*(.052+.948*l*l)*radius/frustum;
      vec3 a=point(t)-p;
      float d=dot(a,a)+.00012;
      shade+=max(dot(n,a)*inversesqrt(d)-.098,0.)*max(0.,1.-d*.375)/(1.+.76*d);
      axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
    }
    shade=min(.59,shade*2.64/float(SAMPLES))*(1.-smoothstep(46.,88.,-p.z));
  }
  vec3 c=texture2D(image,v).rgb;
  float bright=max(c.r,max(c.g,c.b));
  float glow=smoothstep(mix(1.2,.36,night),mix(2.,.95,night),bright);
  gl_FragColor=vec4(clamp(c*.53,0.,1.)*glow,shade);
 }`;
import {createLens,lensGL} from './lens.js'
const finish=`
 varying vec2 v;uniform sampler2D image,blur,depth;
 uniform vec2 stepUV;uniform float night,wet,bloom;
 ${lensGL}
 void main(){
  vec3 c=texture2D(image,v).rgb;
  c=lensColor(c,v,stepUV);
  vec2 s=stepUV*2.8;
  vec4 center=texture2D(blur,v);
  vec4 a=texture2D(blur,v-s)+texture2D(blur,v+s)+texture2D(blur,v+vec2(-s.x,s.y))+texture2D(blur,v+vec2(s.x,-s.y));
  vec3 wide=texture2D(blur,v,1.35).rgb;
  float ao=center.a*.53+a.a*.1175;
  float depth0=texture2D(depth,v).x;
  float geometry=1.-step(.999995,depth0);
  c*=1.-ao*vec3(.99,.96,.91)*geometry;
  c+=bloom*(.48*wide+.055*a.rgb+.08*center.rgb);
  // ほんの少し空の色を日陰に乗せる。照明と白い外壁の階調を残す。
  float lum=dot(c,vec3(.25,.63,.12));
  float shadow=1.-smoothstep(.028,.24,lum);
  c*=mix(vec3(1.024,1.006,.994),vec3(.954,1.012,1.068),shadow);
  c=mix(vec3(lum),c,.974+.078*night);
  float r=dot(v-.5,v-.5);
  c*=1.-.35*r*r-.084*r;
  c=max(vec3(0.),c-.002);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
export function finishing(renderer,S,high){
 const gl=renderer.getContext();
 const ok=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
 if(!ok)return {paint:(scene,camera)=>renderer.render(scene,camera)};
 const max=(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[])[0]||0;
 let main=null,blur=null;
 const lens=createLens(renderer);
 const uniforms={...lens.uniforms,image:{value:null},depth:{value:null},blur:{value:null},stepUV:{value:new T.Vector2()},
  frustum:{value:new T.Vector2()},clip:{value:new T.Vector2()},night:S.WU.night,wet:S.WU.wet,bloom:{value:.06}};
 const q=new T.PlaneGeometry(2,2),view=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const pass=(fragmentShader,defines={})=>{
  const s=new T.Scene(),m=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines,depthWrite:false,depthTest:false});
  const plane=new T.Mesh(q,m);plane.frustumCulled=false;s.add(plane);return s;
 };
 const depthPass=pass(contact,{SAMPLES:mobile?8:13}),screen=pass(finish);
 function resize(w,h,quality){
  if(main?.width===w&&main.height===h)return;
  if(main){main.dispose();blur.dispose()}
  const samples=mobile?Math.min(2,max):Math.min(max,4);
  const opts={depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),type:T.HalfFloatType,samples,resolveDepthBuffer:true};
  main=new T.WebGLRenderTarget(w,h,opts);
  blur=new T.WebGLRenderTarget(Math.ceil(w/2),Math.ceil(h/2),{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  uniforms.depth.value=main.depthTexture;uniforms.image.value=main.texture;
  uniforms.blur.value=blur.texture;uniforms.stepUV.value.set(1/w,1/h)
 }
 function paint(scene,camera,quality){
  if(quality>2&&high){if(main){main.dispose();blur.dispose();main=blur=null}return high.paint(scene,camera)}
  if(!quality){
   if(main){main.dispose();blur.dispose();main=blur=null}
   return renderer.render(scene,camera);
  }
  const {width:w,height:h}=renderer.domElement;
  resize(w,h,quality);
  const pe=camera.projectionMatrix.elements;
  uniforms.frustum.value.set(1/pe[0],1/pe[5]);uniforms.clip.value.set(camera.near,1-camera.near/camera.far);
  uniforms.bloom.value=.065+S.WU.night.value*.34;
  const reset=renderer.info.autoReset;renderer.info.autoReset=false;renderer.info.reset();
  try{
   renderer.setRenderTarget(main);renderer.render(scene,camera);
   renderer.setRenderTarget(blur);renderer.render(depthPass,view);
   lens.update(main.depthTexture,camera);
   renderer.setRenderTarget(null);renderer.render(screen,view)
  }finally{
   renderer.setRenderTarget(null);renderer.info.autoReset=reset
  }
 }
 // 街を描く時と同じ描き先（画質「軽い」は画面へ直接なので null）
 return{paint,yoi(quality){if(!quality)return;const{width:w,height:h}=renderer.domElement;resize(w,h,quality);try{renderer.setRenderTarget(blur);renderer.compile(depthPass,view);renderer.setRenderTarget(null);renderer.compile(screen,view)}finally{renderer.setRenderTarget(null)}},saki(quality){if(!quality)return null;const{width:w,height:h}=renderer.domElement;resize(w,h,quality);return main}}
}