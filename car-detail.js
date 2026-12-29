import * as T from 'three';
import {tex,cv} from './tex.js';
// 車体座標で、前後の取付高・奥行き、次いでヘッドライトとテールランプの中心。
const mounts={
 rp3:[.456,2.418,.482,2.384,.646,.817,2.34,.739,1.062,2.331],
 swift2:[.495,1.936,.492,1.906,.595,.704,1.788,.677,.88,1.82],
 kei:[.46,1.708,.462,1.676,.509,.655,1.585,.575,.827,1.61],
 kei2:[.42,1.699,.68,1.678,.536,.68,1.59,.56,.787,1.63],
 every:[.48,1.649,.394,1.635,.36,.84,1.603,.474,.856,1.59],
 acty:[.41,1.634,.371,1.635,.55,.766,1.625,.52,.496,1.647],
 vezel:[.476,2.173,.775,2.166,.65,.76,2.034,.677,.90,2.09],
 leaf:[.515,2.235,.823,2.19,.65,.714,2.084,.701,.91,2.143],
 cx5:[.512,2.28,.778,2.208,.706,.782,2.11,.706,.965,2.15],
 prius:[.474,2.242,.838,2.143,.595,.714,2.067,.61,.846,2.123],
 mazda3h:[.503,2.24,.782,2.146,.67,.66,2.07,.626,.927,2.094],
 mazda3s:[.488,2.324,.802,2.277,.685,.676,2.15,.664,.875,2.19],
 sylphy:[.48,2.329,.707,2.232,.646,.688,2.162,.656,.84,2.193],
 crown:[.33,2.344,.623,2.245,.624,.582,2.298,.602,.667,2.242],
 bus:[.714,4.516,.676,4.516,.88,.765,4.53,.934,1.15,4.526]
};
// 絵はゲーム用の架空の番号。乗用と軽、路線バスで色を分ける。
function plateMap(){
 const canvas=cv(1024,1024),g=canvas.getContext('2d');
 g.textBaseline='middle';g.textAlign='center';
 for(let k=0;k<32;k++){
  const j=k%16,r=k>15,y=Math.floor(k/4)*128,x=k%4*256,bus=k===15;
  const t=String(j===0?2918:1000+(727*j+729*j*j)%8951);
  g.save();g.translate(x,y);
  g.fillStyle='#373b3d';g.fillRect(0,0,256,128);
  g.fillStyle=bus?'#134738':r?'#fed750':'#f7f7ee';g.fillRect(4,4,248,120);
  g.fillStyle=bus?'#fafbe9':r?'#1d2320':'#124328';
  g.font='bold 31px "Yu Gothic",sans-serif';
  g.fillText('福井 '+(r?580:bus?200:500+j),128,27);
  g.font='bold 32px sans-serif';g.fillText('さそとたちなすつねはふゆろてみあ'[j],34,79);
  g.font='bold 77px Arial';g.fillText(t.slice(0,2)+'-'+t.slice(2),142,82,173);
  for(const x of [38,218]){
    g.fillStyle='#888d85';g.beginPath();g.arc(x,24,5,0,7);g.fill();
    g.fillStyle='#cfd3ce';g.beginPath();g.arc(x-1,23,3,0,7);g.fill()
  }
  g.restore()
 }
 const t=tex(canvas,true,false);t.anisotropy=4;return t
}
export function details(WU){
 const group=new T.Group(),tmp=new T.Matrix4(),mt=new T.Matrix4(),white=new T.Color();
 // ゲートの左右の車名プレートは車体と一緒に回転
 const badges=new T.Group();badges.matrixAutoUpdate=false;group.add(badges);
 for(const [title,x,y,w] of [['STEP WGN',-.473,.728,.25],['SPADA',.487,.728,.204]]){
   const canvas=cv(512,96),ctx=canvas.getContext('2d');
   const grad=ctx.createLinearGradient(0,10,0,85);
   for(const [at,c] of [[0,'#c1d1da'],[.4,'#fff'],[.54,'#59636f'],[.96,'#e2ebee']])grad.addColorStop(at,c);
   ctx.font='italic 900 82px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#13141b';ctx.fillText(title,258,53,494);ctx.fillStyle=grad;ctx.fillText(title,256,48,494);
   const tag=new T.Mesh(new T.PlaneGeometry(w,.042),new T.MeshStandardMaterial({map:tex(canvas,true,false),alphaTest:.24,metalness:.28,roughness:.3}));
   tag.position.set(x,y,2.321);tag.rotation.y=x*.16;badges.add(tag)
 }
 const indices=new T.InstancedBufferAttribute(new Float32Array(350),1);
 const g=new T.PlaneGeometry(.365,.179);g.setAttribute('number',indices);
 const pmat=new T.MeshStandardMaterial({map:plateMap(),roughness:.35,metalness:.08});
 pmat.onBeforeCompile=s=>{
  s.vertexShader='attribute float number;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vMapUv=(vec2(mod(number,4.),7.-floor(number*.25))+.012+.976*uv)/vec2(4.,8.);`);
  s.uniforms.night=WU.night;
  s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.072+night*.56);');
 };
 const plates=new T.InstancedMesh(g,pmat,350);plates.frustumCulled=false;plates.receiveShadow=true;group.add(plates);
 const lamps=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 st;varying vec3 col;void main(){st=uv*2.-1.;col=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;varying vec3 col;void main(){float r=dot(st,st);
 float flare=exp(-7.*r)*.31+exp(-67.*r)*.8+exp(-r*280.)*3.7+exp(-abs(st.y)*95.-abs(st.x)*6.)*.44;
 gl_FragColor=vec4(col*flare,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}),220);lamps.frustumCulled=false;lamps.renderOrder=4;group.add(lamps);
 const lit=new T.InstancedMesh(new T.PlaneGeometry(5.9,12).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-22,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;void main(){float u=abs(st.x-.5),k=st.y;
 float x=(u-.107)/(.054+k*.35);float a=exp(-x*x*1.44)*smoothstep(.0,.19,k)*(1.-smoothstep(.2,1.,k));
 gl_FragColor=vec4(vec3(.27,.244,.19)*a,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}),55);lit.frustumCulled=false;lit.userData.noReflection=true;group.add(lit);
 let ni=0,base=0,nl=0,nb=0;
 const plate=(k,m,seed,back=m)=>{
   const q=mounts[k];
   if(!q||ni+2>350)return;
   const number=k==='bus'?15:(/^(kei|kei2|acty|every)$/.test(k)?16:0)+(seed?1+Math.abs(seed|0)%14:0);
   for(const side of [0,1]){
    const size=k==='bus'?1.28:k==='kei'?.93:1;
    tmp.makeScale(side?size:-size,size,side?1:-1);tmp.setPosition(0,q[side*2],q[side*2+1]*(side?1:-1));
    mt.multiplyMatrices(side?back:m,tmp);indices.setX(ni,number);plates.setMatrixAt(ni++,mt);
   }
 };
 const car=(k,m,light,d,seed,own=false,back=m,hatch=m)=>{
   if(own&&k==='rp3'){badges.visible=true;badges.matrix.identity();for(const tag of badges.children){tag.matrixAutoUpdate=false;tag.matrix.makeRotationY(tag.rotation.y).setPosition(tag.position).premultiply(tag.position.x<0?back:hatch);tag.matrixWorldNeedsUpdate=true}badges.matrixWorldNeedsUpdate=true}
   if(d<27)plate(k,m,seed,back);
   const night=WU.night.value,br=light===2;
   if(d>110||!light||night<.1&&!br||nl>216)return;
   const a=mounts[k];
   for(let j=0;j<2;j++){
     if(!j&&night<.1)continue;
     const s=j?br?.91:.68:k==='rp3'?.69:1.26,t=j?1:-1;
     if(j)white.setRGB(1,.026,.009).multiplyScalar(br?.92:.42*night);
     else white.setRGB(1,.964,.865).multiplyScalar(Math.min(.99,night*1.46));
     for(const sign of[-1,1]){
      tmp.makeScale(s*t,s,t);tmp.setPosition(a[4+j*3]*sign,a[5+j*3],(a[6+j*3]+.034)*t);
      mt.multiplyMatrices(m,tmp);lamps.setMatrixAt(nl,mt);lamps.setColorAt(nl++,white)
     }
   }
   if(!own&&night>.45&&d<68&&nb<55){
    tmp.makeTranslation(0,.066,-6.1-a[1]);lit.setMatrixAt(nb++,mt.multiplyMatrices(m,tmp))
   }
 };
 function frontPlate(world,local){
   if(ni>=350)return
   tmp.makeRotationY(Math.PI).premultiply(local)
   mt.multiplyMatrices(world,tmp);indices.setX(ni,0);plates.setMatrixAt(ni++,mt)
 }
 return {group,plate,car,frontPlate,resetPark(){ni=0},savePark(){base=ni},begin(){badges.visible=false;ni=base;nl=nb=0},end(){
    plates.count=ni;lamps.count=nl;lit.count=nb;
    plates.instanceMatrix.needsUpdate=true;indices.needsUpdate=true;
    lamps.instanceMatrix.needsUpdate=true;if(lamps.instanceColor)lamps.instanceColor.needsUpdate=true;
    lit.instanceMatrix.needsUpdate=true;lamps.visible=nl>0;lit.visible=nb>0
 }};
}