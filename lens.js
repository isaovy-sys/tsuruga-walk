import * as T from 'three'
// ピントの距離はGPU内だけで平滑化。道路上の細いポールや粒子には反応しにくくする。
export const lensGL=`
uniform sampler2D focal;
uniform float aperture;
uniform vec2 lensClip;
vec3 lensColor(vec3 color,vec2 pos,vec2 texel){
 if(aperture<.5)return color;
 float z=(1.-textureLod(depth,pos,0.).x*lensClip.y)/lensClip.x;
 float focus=textureLod(focal,vec2(.5),0.).x;
 bool cinema=aperture>1.5;
 float coc=max(0.,focus-z-(cinema?.009:.027));
 float radius=min(cinema?5.2:2.1,coc*(cinema?32.:9.));
 if(radius<.18)return color;
 vec2 scale=texel*(radius*clamp(.001/texel.y,.75,2.));
 vec3 total=color;float count=1.;
 vec2 dir=vec2(.7071,.7071);
 int taps=cinema?24:10;
 for(int i=0;i<taps;i++){
  vec2 uv=pos+dir*scale*sqrt((float(i)+.5)/float(taps));
  float other=(1.-textureLod(depth,uv,0.).x*lensClip.y)/lensClip.x;
  float w=1.-smoothstep(.008,.045,other-z);
  total+=textureLod(image,uv,0.).rgb*w;count+=w;
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 return mix(color,total/count,smoothstep(.18,.9,radius));
}
`
const lenses=new WeakMap()
export function createLens(renderer){
 if(lenses.has(renderer))return lenses.get(renderer)
 const aperture={value:0},focal={value:null},lensClip={value:new T.Vector2()}
 const uniforms={aperture,focal,lensClip}
 let mode=1,targets,scene,camera,material,prev=0
 if(window.fukuiPC){
  const q=document.getElementById('ql')
  if(q){
   const title=document.createElement('h2'),row=document.createElement('div')
   title.textContent='被写界深度（背景ぼけ）';title.style.cssText='font-size:17px;margin:16px 0 8px'
   row.className='opt';q.after(title,row)
   const select=n=>{mode=n;for(const b of row.children){const on=+b.dataset.lens===n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}}
   ;['切','自然','映画風'].forEach((label,i)=>{const b=document.createElement('button');b.textContent=label;b.dataset.lens=i;row.append(b);b.onclick=()=>{select(i);try{localStorage.setItem('fukui-lens',String(i))}catch{}}})
   try{const n=Number(localStorage.getItem('fukui-lens')??1);select([0,1,2].includes(n)?n:1)}catch{select(1)}
   const sync=()=>{const off=q.querySelector('[data-q="0"]')?.classList.contains('on');row.hidden=title.hidden=!!off;row.style.display=off?'none':''}
   new MutationObserver(sync).observe(q,{subtree:true,attributes:true,attributeFilter:['class']});sync()
  }
 }
 function update(depth,cam){
  aperture.value=window.fukuiPC?mode:0
  if(!aperture.value){prev=0;return}
  if(!targets){
   targets=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false}))
   scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
   material=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{last:{value:null},rate:{value:1},src:{value:null},lensClip},
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D src,last;uniform float rate;uniform vec2 lensClip;
    float readZ(vec2 o){return (1.-texture2D(src,vec2(.5)+o).r*lensClip.y)/lensClip.x;}
    void main(){
     float sum=0.,low=1.,high=0.;
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      float z=clamp(readZ(vec2(float(i)*.034,float(j)*.052)),.036,.65);
      sum+=z;low=min(z,low);high=max(z,high);
     }
     float target=(sum-low-high)/7.;
     gl_FragColor=vec4(mix(texture2D(last,vec2(.5)).r,target,rate),0.,0.,1.);
    }`})
   scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
  }
  lensClip.value.set(cam.near,1-cam.near/cam.far)
  const now=performance.now(),u=material.uniforms
  u.rate.value=prev?1-Math.exp((prev-now)/145):1;prev=now
  u.src.value=depth;u.last.value=targets[0].texture
  renderer.setRenderTarget(targets[1]);renderer.render(scene,camera)
  targets.reverse();focal.value=targets[0].texture
 }
 const lens={uniforms,update};lenses.set(renderer,lens);return lens
}
