// 本物の車種の形（公開されている3Dモデルを軽くした物）を、まとめて1回で描く
import {freight} from './everyday23.js'
import * as T from 'three';import {special} from './rp3-base.js';import {floats,marineDrop,retractWheels} from './rp3-marine.js';import {rotorKit} from './rp3-air.js';import {driverDoor,passengerDoors} from './door.js';import {yasu,mawasu} from './iki.js';import {shell} from './rp3-room.js';import {spada} from './rp3.js';import {details} from './car-detail.js';import {CITY,CITY_GL} from './optics.js';import {mobile,cv,tex} from './tex.js';
const lin=(r,g,b)=>{const c=new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace);return[c.r,c.g,c.b]};
// 材質：0塗装 1ガラス 2黒い樹脂 3メッキ 4前照灯 5尾灯 6タイヤ 7ホイール 8ナンバー 9橙 10そのほか → [色,粗さ,金属,光り方]
const MT=[[[255,255,255],.235,.15,0],[[15,20,24],.03,0,0],[[17,18,20],.55,0,0],[[205,208,212],.16,1,0],[[214,220,226],.08,.55,.5],[[122,8,8],.14,.1,1],[[16,16,17],.9,0,0],[[150,154,160],.3,.75,0],[[236,238,236],.45,0,0],[[214,96,14],.2,0,0],[null,.5,.1,0],
 // RP3のスモーク、導光部、制動灯、後退灯、透明部、反射板、番号灯、赤レンズ、導光部の芯
 [[30,34,41],.079,.36,0],[[165,14,21],.115,.23,.10],[[131,12,19],.112,.21,.14],
 [[147,158,167],.102,.5,.18],[[82,90,103],.104,.49,0],[[142,8,16],.155,.21,0],
 [[209,211,203],.19,.38,.22],[[74,13,21],.123,.23,0],[[197,21,26],.11,.2,.06],[[201,205,212],.21,.67,0]];
export const KINDS=[['kei',26],['kei2',13],['every',7],['acty',6],['swift2',10],['leaf',3],['vezel',8],['cx5',7],['prius',11],['mazda3h',4],['mazda3s',2],['sylphy',3],['crown',1]];const KW=KINDS.reduce((a,b)=>a+b[1],0);
export const pick=r=>{r*=KW;for(const[k,w]of KINDS)if((r-=w)<0)return k;return'kei'};
const HU=['#f4f5f5','#f4f5f5','#f1f0ea','#c9cdd0','#a9aeb2','#17181b','#1b1c20','#101114','#6d7378','#243a63','#7e1f24','#b9ab93'],KE=['#f4f5f5','#f1efe6','#d8dadb','#17181b','#e6d9bd','#9fc0c6','#c98f86','#5d6b52','#7d5a48','#a9aeb2'];export const hue=(k,r)=>{const l=/^kei/.test(k)?KE:/acty|every/.test(k)?['#f2f3f2','#f2f3f2','#f2f3f2','#c4c8ca']:HU;return l[r*l.length|0]};
export async function fleet(url,wx,WU){
 const b=await(await fetch(url)).arrayBuffer(),hl=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)).trim()),o0=4+hl,RAW={};
 for(const e of J){await yasu();const g={};for(const k in e.g){const[n,m,p,q,c,i]=e.g[k],P=new Int16Array(b,o0+p,n*3),f=new Float32Array(n*3);for(let j=0;j<n*3;j++)f[j]=P[j]/4000;g[k]={p:f,n:new Int8Array(b,o0+q,n*3),c:new Uint8Array(b,o0+c,n*4),i:new Uint16Array(b,o0+i,m)}}RAW[e.n]={...e,g}}
 // 背の高い軽：腰から上だけを高くのばし、長さと幅を軽の規格にする
 const warp=(s,f,wp,r)=>{const g={};for(const k in s.g){const q=s.g[k];if(k==='wheel'){const t=r/s.r;g[k]={...q,p:q.p.map(v=>v*t)};continue}const p=q.p.slice(),n=new Int8Array(q.n.length);for(let i=0;i<p.length;i+=3){const a=[p[i],p[i+1],p[i+2]],[c,d]=f(a[0],a[1],a[2]);p[i]=c[0];p[i+1]=c[1];p[i+2]=c[2];let x=q.n[i]/d[0],y=q.n[i+1]/d[1],z=q.n[i+2]/d[2];const l=127/(Math.hypot(x,y,z)||1);n[i]=x*l;n[i+1]=y*l;n[i+2]=z*l}g[k]={...q,p,n}}return{...s,g,r,wp}};
 const tall=(s,sx,sz,yb,s0,s1,r)=>warp(s,(x,y,z)=>{const u=y>yb;return[[x*sx,u?yb*s0+(y-yb)*s1:y*s0,z*sz],[sx,u?s1:s0,sz]]},s.wp.map(q=>[q[0]*sx,r,q[2]*sz]),r);
 {const s=RAW.swift2;RAW.kei=tall(s,1.475/1.735,3.395/s.L,.86,.93,1.36,.285)}{const s=RAW.vezel;RAW.kei2=tall(s,1.475/1.79,3.395/s.L,.92,.88,1.14,.29)}
 RAW.kei.L=RAW.kei2.L=3.395;
 {const s=RAW.every,f=(x,y,z)=>[[Math.abs(x)>.66&&y<.58?Math.sign(x)*(Math.abs(x)-.19):x,y>.42&&Math.abs(x)<.9?y-.09*Math.min(1,(y-.42)*6):y,z],[1,1,1]];RAW.every=warp(s,f,s.wp.map(q=>[Math.sign(q[0])*.6,q[1],q[2]]),s.r)}
 const geos=[],K={};let nv=0,ni=0;const geo=(q,spadaPaint=false)=>{const n=q.p.length/3,g=new T.BufferGeometry(),c=new Uint8Array(n*4),m=new Uint8Array(n*4),N=new Int8Array(n*4);for(let i=0;i<n;i++){const k=q.c[i*4],t=MT[k]||MT[10],L=t[0]?t[0]:[q.c[i*4+1],q.c[i*4+2],q.c[i*4+3]];const l=lin(...L);for(let j=0;j<3;j++){c[i*4+j]=Math.sqrt(l[j])*255;N[i*4+j]=q.n[i*3+j]}c[i*4+3]=255;m[i*4]=t[1]*255;m[i*4+1]=t[2]*255;m[i*4+2]=t[3]*255;m[i*4+3]=k===0?255:0;if(spadaPaint&&k===0){m[i*4]=47;m[i*4+1]=83;m[i*4+2]=3}}
  g.setAttribute('position',new T.BufferAttribute(q.p,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('color',new T.BufferAttribute(c,4,true));g.setAttribute('mt',new T.BufferAttribute(m,4,true));g.setIndex(new T.BufferAttribute(q.i,1));nv+=n;ni+=q.i.length;geos.push(g);return g};
 for(const[k]of KINDS){await yasu();const s=RAW[k];K[k]={wp:s.wp,r:s.r,L:s.L,size:s.size,g:{}};for(const q of['near','mid','far','wheel'])K[k].g[q]=geo(s.g[q])}
 // プレイヤー専用。既存のタイヤは実寸へ拡縮。

 const panes=[],kuruma=await mawasu(spada(false,panes)),[rest,door]=(await yasu(),driverDoor(kuruma)),[body,parts]=passengerDoors(rest),_y=await yasu(),swingMatrix=new T.Matrix4(),pivot=new T.Matrix4().makeTranslation(-.797,0,1.016);K.rp3={L:4.76,r:.324,size:[1.695,1.825,4.76],wp:[[-.7375,.324,-1.415],[.7375,.324,-1.415],[-.7425,.324,1.475],[.7425,.324,1.475]],g:{near:geo(body,true),door:geo(door,true),...Object.fromEntries(Object.entries(parts).map(([k,g])=>[k,geo(g,true)])),wheel:geo(await mawasu(spada(true)))}};
 const mat=mobile?new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:1.1}):new T.MeshPhysicalMaterial({vertexColors:true,roughness:1,metalness:1,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.1});
 mat.onBeforeCompile=s=>{s.uniforms.nit=WU.night;Object.assign(s.uniforms,CITY);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 mt;varying vec4 vm;varying float vl;varying vec3 vo;').replace('#include <color_vertex>','vColor=vec4(color.rgb*color.rgb,1.);vm=mt;vo=position;vl=1.;\n#ifdef USE_BATCHING_COLOR\nvec4 bc=getBatchingColor(getIndirectIndex(gl_DrawID));vl=bc.a;vColor.rgb*=mix(vec3(1.),bc.rgb,mt.w);\n#endif');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vm;varying float vl;varying vec3 vo;uniform float nit;'+CITY_GL).replace('#include <roughnessmap_fragment>','float wine=vm.w*step(.006,vm.z)*(1.-step(.019,vm.z));float roughnessFactor=vm.x;').replace('#include <metalnessmap_fragment>',`float metalnessFactor=vm.y;
  if(wine>.5){
   float facing=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
   float edge=pow(1.-facing,1.6);
   vec3 flake=floor(vo*1350.);
   vec3 h=fract(flake*.1031);h+=dot(h,h.zyx+33.33);
   float grain=fract((h.x+h.y)*h.z)-.5;
   float nearMask=1.-smoothstep(.0007,.003,length(fwidth(vo)));
   diffuseColor.rgb*=mix(vec3(.38,1.43,.91),vec3(.19,.78,.65),edge)*(1.+.11*grain*nearMask);
   roughnessFactor+=.036*grain*nearMask;
  }{float low=1.-smoothstep(.12,.55,vo.y);diffuseColor.rgb*=1.-.4*low;}`)
  .replace('#include <emissivemap_fragment>',`{float hd=step(.25,vm.z)*step(vm.z,.75),tl=step(.75,vm.z),on=step(.5,vl)*smoothstep(.1,.2,nit),bk=step(1.5,vl)*(1.-step(2.5,vl));
   float guide=step(.04,vm.z)*(1.-step(.12,vm.z)),core=guide*(1.-step(.08,vm.z));
   float stopLight=step(.12,vm.z)*(1.-step(.16,vm.z)),rev=step(.16,vm.z)*(1.-step(.20,vm.z)),plate=step(.20,vm.z)*(1.-step(.24,vm.z));
   totalEmissiveRadiance+=vec3(1.,.008,.004)*(guide*on*1.7+stopLight*bk*5.4)+vec3(1.,.135,.038)*core*on*1.17+vec3(.92,.98,1.)*(rev*step(2.5,vl)*4.5+plate*on);
   totalEmissiveRadiance+=vec3(1.,.95,.86)*hd*on*3.5+vec3(1.,.02,.01)*tl*(on*.44+bk*1.12);}`).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=vm.w;material.clearcoatRoughness=mix(material.clearcoatRoughness,.078,wine);\n#endif').replace('#include <opaque_fragment>',`
   // 透明感のある窓、クリア層のある塗装、金属を別々に扱う。
   vec3 viewEye=normalize(vViewPosition);
   vec3 d=inverseTransformDirection(reflect(-viewEye,normal),viewMatrix);
   float grazing=1.-max(0.,dot(viewEye,normal));
   float windowMask=1.-step(.053,vm.x);
   float paint=vm.w,metal=vm.y*(1.-vm.z);
   vec3 world=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec4 rr=street(d,world,windowMask>.5?.08:paint>.5?mix(.55,.24,wine):1.15);
   float base=windowMask*.234+paint*.178+metal*.34;
   vec3 surface=rr.rgb/max(.04,rr.a);
   float env=clamp(base+(.62*windowMask+.33*paint+.22*metal)*pow(grazing,3.5),0.,.87);
   float coat=clamp(rr.a,0.,1.);
   if(wine>.5){
    // クリア層のフレネル反射と赤い下地の色を分ける
    // 深いボルドー。直射光の当たる面に赤いパールの色を出す
    float sunlit=smoothstep(.004,.063,reflectedLight.directDiffuse.r);
    outgoingLight+=reflectedLight.directDiffuse*vec3(1.46,.55,.09)*sunlit;
    float fresnel=.044+.956*pow(grazing,5.);
    env=.123+.78*fresnel+.075*grazing;
    // 映った街の明暗で空の反射を遮り、窓と壁の境界を残す
    outgoingLight*=1.-coat*.16;
    surface*=mix(vec3(1.01,.967,1.),vec3(1.),smoothstep(.08,.52,fresnel));
    outgoingLight*=1.-.35*coat*fresnel;
   }
   outgoingLight*=1.-coat*(.34*windowMask+.07*paint+.23*metal);
   outgoingLight+=surface*coat*env*vec3(.96,1.,1.04);
   if(windowMask>.6){
    outgoingLight+=vec3(.005,.009,.011)*(.8+nit);
    if(vo.z>1. && vo.y>.87){
      float lines=abs(fract(vo.y*24.)-.5);
      outgoingLight+=vec3(.038,.023,.013)*(1.-smoothstep(.005,.035,lines))*(1.-smoothstep(.012,.05,fwidth(vo.y)));
    }
   }
   #include <opaque_fragment>`)};mat.customProgramCacheKey=()=>'car';wx(mat,.8,.15);
 const NP=mobile?155:370,ND=mobile?116:182,B=new T.BatchedMesh(NP+ND,nv,ni,mat);B.castShadow=B.receiveShadow=true;B.frustumCulled=false;B.sortObjects=!mobile;for(const k in K)for(const q in K[k].g){const g=K[k].g[q];K[k].g[q]=B.addGeometry(g);g.dispose()}
 {const b=await(await fetch('bus.bin')).arrayBuffer(),n=new DataView(b).getUint32(0,true),P=new Int16Array(b,4,n*3),g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=P[i]/4000;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,4+n*6,n*2),2,true));g.computeVertexNormals();const im=new Image();im.src='bus.jpg';await im.decode();const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;t.needsUpdate=true;K.bus={r:.48,L:8.99,wp:[]};K.bus.m=new T.InstancedMesh(g,wx(new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xfff0d0,emissiveIntensity:0,roughness:.32,side:T.DoubleSide}),.8,.2),4);K.bus.m.castShadow=K.bus.m.receiveShadow=true;K.bus.m.frustumCulled=false}
 const c=new T.Color('#fff'),m0=new T.Matrix4();for(let i=0;i<NP+ND;i++){B.addInstance(K.kei.g.far);B.setMatrixAt(i,m0);B.setColorAt(i,c);B.setVisibleAt(i,false)}
 // 足もとの影
 const sc=cv(64,128),sg=sc.getContext('2d'),im=sg.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const a=Math.abs(x-31.5)/32,e=Math.abs(y-63.5)/64,f=(v,q)=>{const t=Math.max(0,Math.min(1,(1-v)/q));return t*t*(3-2*t)};im.data[(y*64+x)*4+3]=255*f(a,.42)*f(e,.24)}sg.putImageData(im,0,0);const SH=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tex(sc,true,false),color:0,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-24}),NP+ND);SH.frustumCulled=false;SH.count=0;
 const col=new Float32Array(4),setC=(i,h,l)=>{c.set(h);col[0]=c.r;col[1]=c.g;col[2]=c.b;col[3]=l;const d=B._colorsTexture.image.data;d[i*4]=c.r;d[i*4+1]=c.g;d[i*4+2]=c.b;d[i*4+3]=l;B._colorsTexture.needsUpdate=true};
 SH.userData.noReflection=true;
 const D1=mobile?9:22,D2=mobile?48:85,M=new T.Matrix4(),Mw=new T.Matrix4(),E=new T.Euler();
 // 自車と同じ順で車体を傾け、車輪・影・灯火も同じ行列から配置する。
 const pose=(m,x,y,z,yaw,pitch=0,bank=0)=>m.makeRotationFromEuler(E.set(pitch,yaw,bank,'YXZ')).setPosition(x,y,z);
 let i=0,sh=0;const one=(k,q,m,h,l)=>{B.setGeometryIdAt(i,K[k].g[q]);B.setMatrixAt(i,m);setC(i,h,l);B.setVisibleAt(i,true);i++};
 const p0=new T.Vector3(),p1=new T.Vector3(),s0=new T.Vector3(),s1=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion();const whl=(k,m,h,l,sp,st,retract=0,r=0,mode=null)=>{const z=K[k];for(const w of z.wp){E.set(w[0]>0?sp:-sp,(w[0]>0?Math.PI:0)+(w[2]<0?st:0),0,'YXZ');Mw.makeRotationFromEuler(E);Mw.setPosition(w[0]*(1-.32*retract),w[1]+.21*retract,w[2]);if(r){
    const j=(w[2]>0?2:0)+(w[0]>0?1:0)
    // 裏返さずにリムを正面へ向ける
    const target=modes.wheels[j]
    Mw.decompose(p0,q0,s0);target.decompose(p1,q1,s1)
    const front=j<2,u=T.MathUtils.smoothstep(mode.robot,front?.085:.455,front?.66:.805)
    p0.lerp(p1,u);p0.x+=Math.sign(w[0])*(front?.55:.31)*Math.sin(Math.PI*u)
    s0.lerp(s1,u)
    s0.x=Math.max(.96,s0.x);s0.y=s0.z=Math.max(1,s0.y)
    if(!front)p0.x+=Math.sign(w[0])*.64*T.MathUtils.smoothstep(mode.robot,.21,.47)*(1-u)
    p0.y=Math.max(p0.y,w[1]*s0.y)
    modes.struts[j](p0,mode.robot)
    Mw.compose(p0,q0.slerp(q1,u),s0)
   }
   one(k,'wheel',new T.Matrix4().multiplyMatrices(m,Mw),h,l)}};
 const shade=(k,m)=>{const z=K[k];Mw.makeScale((k==='bus'||k==='truck'?2.5:k.startsWith('kei')||k==='every'||k==='acty'?1.48:1.78)+.42,1,z.L+.4);Mw.setPosition(0,.049,0);SH.setMatrixAt(sh++,new T.Matrix4().multiplyMatrices(m,Mw))};
 await yasu();let parkN=0;const detail=details(WU);await yasu();const lowered=new T.Matrix4(),rear=new T.Matrix4(),leafWorld=new T.Matrix4(),hinge=new T.Matrix4(),interior=shell(panes);detail.group.add(interior.group);const airborne=new T.Matrix4(),modes=await special(detail.group),pack=new T.Matrix4(),frontBody=new T.Matrix4(),joint=new T.Matrix4();const deploy=rotorKit(interior),pontoons=floats(interior.group);
 const cargo=freight(detail.group,K,WU);let nb=0;return{K,mesh:B,shadow:SH,bus:K.bus.m,extras:detail.group,
  // 止まっている車（たまに並べ直す）
  park(l,x,z){detail.resetPark();const R=mobile?100:230,a=[];for(const p of l){const d=Math.hypot(p.x-x,p.z-z);if(d<R)a.push([d,p])}a.sort((p,q)=>p[0]-q[0]);i=0;sh=0;for(const[d,p]of a){const nr=d<D1,n=nr?5:1;if(i+n>NP)break;pose(p.m??=new T.Matrix4(),p.x,p.y,p.z,p.r,p.pitch,p.bank);if(nr){one(p.k,'near',p.m,p.c,0);whl(p.k,p.m,p.c,0,1,0)}else one(p.k,d<D2?'mid':'far',p.m,p.c,0);if(d<110)shade(p.k,p.m);if(d<28)detail.plate(p.k,p.m,Math.trunc(p.x*7+p.z*3)||1)}detail.savePark();parkN=sh;for(;i<NP;i++)B.setVisibleAt(i,false)},
  begin(){cargo.begin();modes.hide();interior.group.visible=false;detail.begin();i=NP;sh=parkN;nb=0},
  car(k,x,y,z,yaw,h,l,d,sp=0,st=0,id=1,pitch=0,bank=0){pose(M,x,y,z,yaw,pitch,bank);if(k==='truck'||k==='delivery'){cargo.set(k,M,l);shade(k,M);return}if(k==='bus'){if(nb<4){K.bus.m.setMatrixAt(nb++,M);shade(k,M);detail.car(k,M,l,d,id)}return}const nr=d<D1*1.25,n=nr?5:1;if(i+n>NP+ND-6)return;detail.car(k,M,l,d,id);if(nr){one(k,'near',M,h,l);whl(k,M,h,l,sp,st)}else one(k,d<D2*1.3?'mid':'far',M,h,l);if(d<130)shade(k,M)},
  own(k,m,h,l,sp,st,angle=0,open={},flight=null,mode=null){
   if(mode?.jet){
    const angle=-1.385*mode.dive
    m=airborne.copy(m).multiply(joint.makeTranslation(0,3.23,0))
      .multiply(joint.makeRotationX(angle)).multiply(joint.makeTranslation(0,-3.23,0))
   }
   const original=m,v=mode?.robot||0,r=v*v*(3-2*v)
   if(k==='rp3'){
   if(mode)mode.night=WU.night.value
   modes.update(m,mode)
   frontBody.copy(m)
   if(v){
    // 元のグリルを胸に、後方の車体を背中へ収める。
    frontBody.multiply(modes.nose)
    detail.frontPlate(original,modes.plate)
    m=pack.multiplyMatrices(original,modes.body)
   }
   if(v<.84)one(k,'nose',frontBody,h,l)
   // 波の物理座標はそのままに、水中翼の伸長時だけ車体を下げる。
   if(flight?.foil){m=lowered.copy(m);m.elements[13]-=marineDrop(flight)}
   interior.group.visible=v<.84;interior.group.matrix.copy(m);interior.group.matrixWorldNeedsUpdate=true;interior.steering.rotation.z=st*10.6;const sash=interior.sash;sash.matrix.makeRotationY(angle).setPosition(.797,0,-1.016).multiply(pivot);sash.matrixWorldNeedsUpdate=true;if(v<.84)one(k,'door',swingMatrix.multiplyMatrices(m,sash.matrix),h,l)
   const {left,right,gate,leaf}=interior.doors
   for(const [s,key,part] of [[-1,'left',left],[1,'right',right]]){
    const u=open[key]||0,t=Math.min(1,u*4),slide=Math.max(0,(u-.15)/.85)
    part.matrix.makeTranslation(s*.176*t*t*(3-2*t),0,1.055*slide*slide*(3-2*slide))
    if(r>0){
     
     // ドア中央を支点に、引き出し→旋回→前腕へ固定。
     const u=T.MathUtils.smoothstep(mode.robot,.19,.84),out=T.MathUtils.smoothstep(mode.robot,0,.19)*(1-T.MathUtils.smoothstep(mode.robot,.34,.84))
     joint.copy(modes.shields[key]).multiply(hinge.makeTranslation(s*.81,1,.52)).decompose(p1,q1,s1)
     part.matrix.premultiply(joint.copy(original).invert().multiply(m)).multiply(hinge.makeTranslation(s*.81,1,.52)).decompose(p0,q0,s0)
     p0.lerp(p1,u);p0.x+=s*.59*out;p0.y+=.22*Math.sin(Math.PI*u)
     modes.struts[s<0?4:5](p0,mode.robot)
     s1.multiplyScalar(1-.97*T.MathUtils.smoothstep(v,.54,.84))
     part.matrix.compose(p0,q0.slerp(q1,u),s0.lerp(s1,u)).multiply(hinge.makeTranslation(-s*.81,-1,-.52))
     part.matrix.premultiply(joint.copy(m).invert().multiply(original))
    }
   }
   gate.matrix.makeRotationX(-1.78*(open.up||0)).setPosition(0,1.731,2.31).multiply(hinge.makeTranslation(0,-1.731,-2.31))
   leaf.matrix.makeRotationY(-1.46*(open.side||0)).setPosition(-.638,0,2.368).multiply(hinge.makeTranslation(.638,0,-2.368)).premultiply(gate.matrix)
   deploy(flight);pontoons(flight)
   for(const key in interior.doors){
    const part=interior.doors[key];part.matrixWorldNeedsUpdate=true
    if(v<.84)one(k,key,swingMatrix.multiplyMatrices(m,part.matrix),h,l)
   }
   for(const update of interior.stays)update()
   rear.multiplyMatrices(m,gate.matrix);leafWorld.multiplyMatrices(m,leaf.matrix)
  }if(!v)detail.car(k,m,l,0,0,true,k==='rp3'?leafWorld:m,k==='rp3'?rear:m);if(v<.84)one(k,'near',m,h,l);whl(k,original,h,l,sp,st,retractWheels(flight),r,mode);if(!flight||flight.ground&&!flight.water){
    if(!v)shade(k,original)
    else{
     const u=T.MathUtils.smoothstep(v,.21,.62)
     if(v<.59)shade(k,joint.copy(original).multiply(hinge.makeScale(1-.99*u,1,1-.99*u).setPosition(0,0,1.03*u)))
     if(v>.24&&!mode.jet&&!(mode.jump>0)&&sh+2<=SH.instanceMatrix.count){
      for(const foot of modes.feet){
       const p=T.MathUtils.smoothstep(v,.4,.66)*(1-T.MathUtils.smoothstep(foot.y,.1,.62))
       if(p>.01)shade(k,joint.copy(original).multiply(hinge.makeScale(.32*p,1,.178*p).setPosition(foot.x,0,foot.z)))
      }
     }
    }
   }},
  end(){cargo.end();detail.end();K.bus.m.count=nb;K.bus.m.instanceMatrix.needsUpdate=true;K.bus.m.material.emissiveIntensity=WU.night.value*.35;for(;i<NP+ND;i++)B.setVisibleAt(i,false);SH.count=sh;SH.instanceMatrix.needsUpdate=true}}}
