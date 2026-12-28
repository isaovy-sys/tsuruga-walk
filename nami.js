// 海の波。描く波と、車が受ける波を同じ式にする。高さは上下だけに動くので、JSの at() と絵がぴったり合う
import * as T from 'three'
import {mobile} from './tex.js'
const G=9.81,TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)}
// [向きx, 向きz, 波長m, 高さm]。日本海から岸（南東）へ寄せる波に、少し違う向きの波を重ねる
export const W=[[.80,.60,46,.34],[.45,.89,27,.20],[.98,-.20,15.5,.11],[.12,.99,9,.055],[.88,.47,5.3,.028]].map(([x,z,l,a])=>{const d=Math.hypot(x,z),k=TAU/l;return{x:x/d*k,z:z/d*k,w:Math.sqrt(G*k),a}})
const MEAN=.93160
const f=v=>v.toFixed(6),N=W.length
// nami(p) は x=高さ y,z=坂（どちらも荒さと岸の弱まりを掛ける前）
export const NAMIGL=`uniform float np[${N}];uniform float na;uniform vec4 npc;uniform sampler2D kt;uniform vec4 kr;
 vec3 nami(vec2 p){vec3 o=vec3(0.);float q,e;${W.map((w,i)=>`q=p.x*${f(w.x)}+p.y*${f(w.z)}-np[${i}];e=2.*exp(sin(q)-1.);o+=${f(w.a)}*vec3(e-${f(MEAN)},e*cos(q)*${f(w.x)},e*cos(q)*${f(w.z)});`).join('')}return o;}
 float kishiD(vec2 p){vec2 u=(p-kr.xy)/kr.zw;return all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))?texture2D(kt,u).r*159.375:160.;}
 float namiA(vec2 p){vec2 e=min(p-kr.xy,kr.xy+kr.zw-p);return na*smoothstep(3.,110.,kishiD(p))*smoothstep(0.,120.,min(e.x,e.y));}`
// kb が無い時＝海の無い町（川と湖の泡と引き波だけに使う）
export function nami(S,D,kb){
 const {nx:NX,nz:NZ,x0:X0,z0:Z0}=D,WX=(NX-1)*10,WZ=(NZ-1)*10
 S.wake||={tw:{value:null},wc:{value:new T.Vector4(0,0,1,0)}}
 const u={np:{value:new Float32Array(N)},na:{value:.6},npc:{value:new T.Vector4(0,0,0,1)},...S.wake}
 // 岸からの距離。絵の読み方（なめらかにつなぐ）と同じにする
 const ds=(x,z)=>{if(!kb)return 0;const a=(x-X0)/WX,b=(z-Z0)/WZ;if(a<=0||b<=0||a>=1||b>=1)return 160;const X=a*NX-.5,Z=b*NZ-.5,i=Math.floor(X),j=Math.floor(Z),p=X-i,q=Z-j,g=(c,d)=>kb[cl(d,0,NZ-1)*NX+cl(c,0,NX-1)];return((g(i,j)*(1-p)+g(i+1,j)*p)*(1-q)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*q)/255*159.375}
 const amp=(x,z)=>u.na.value*sm(3,110,ds(x,z))*sm(0,120,Math.min(x-X0,z-Z0,X0+WX-x,Z0+WZ-z))
 const at=(x,z,t)=>{if(!kb)return[0,0,0];let h=0,gx=0,gz=0;for(const w of W){const q=x*w.x+z*w.z-w.w*t,e=2*Math.exp(Math.sin(q)-1),c=e*Math.cos(q);h+=w.a*(e-MEAN);gx+=w.a*c*w.x;gz+=w.a*c*w.z}const a=amp(x,z);return[h*a,gx*a,gz*a]}
 // 足元のこまかい海面
 const cell=mobile?1.5:1.25,n=kb?mobile?96:224:1,half=n*cell/2,g=new T.BufferGeometry()
 {const p=new Float32Array((n+1)*(n+1)*3),m=new Float32Array(p.length),v=new Float32Array((n+1)*(n+1)*2),ix=new Uint32Array(n*n*6);let o=0;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++,o++){p[o*3]=j*cell-half;p[o*3+2]=i*cell-half;m[o*3+1]=1}o=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;ix.set([a,b,a+1,a+1,b,b+1],o);o+=6}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(m,3));g.setAttribute('uv',new T.BufferAttribute(v,2));g.setIndex(new T.BufferAttribute(ix,1))}
 // 水面に残る泡と引き波。上から見た1枚の絵に描き、海面の色と傾きに使う（赤＝泡、緑＝盛り上がり）
 const RS=mobile?512:1024,RH=mobile?72:130,sc=new T.Scene(),oc=new T.OrthographicCamera(-RH,RH,RH,-RH,.1,20);oc.up.set(0,0,-1);let rt=null,live=0
 const tm={value:0},blend={transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor}
 const M=mobile?200:420,Q=new Float32Array(M*6),K=new Float32Array(M*8),H=new Float32Array(M*2),sg=new T.BufferGeometry(),qa=new T.BufferAttribute(Q,3).setUsage(T.DynamicDrawUsage),ka=new T.BufferAttribute(K,4).setUsage(T.DynamicDrawUsage)
 {const ix=[];for(let i=0;i<M;i++){const a=i*2,b=(i+1)%M*2;ix.push(a,a+1,b,a+1,b+1,b);H[a]=-1;H[a+1]=1}sg.setAttribute('position',qa);sg.setAttribute('k',ka);sg.setAttribute('s',new T.BufferAttribute(H,1));sg.setIndex(ix)
  K.fill(0);for(let i=0;i<M*2;i++)K[i*4+2]=-999
  const m=new T.ShaderMaterial({...blend,uniforms:{t:tm},vertexShader:`attribute vec4 k;attribute float s;uniform float t;varying vec4 v;
   void main(){float a=max(0.,t-k.z),w=1.5+13.*(1.-exp(-a*abs(k.w)*.021));v=vec4(s*w,w,a,abs(k.w));vec3 p=position+vec3(k.x,0.,k.y)*s*w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec4 v;void main(){float L=abs(v.x),a=v.z,p=smoothstep(1.5,22.,v.w);float c=1.15+.42*sqrt(a);
   float f=smoothstep(c,c*.25,L)*exp(-a*.30)*(.30+.66*p)*smoothstep(.4,3.,v.w);float ar=exp(-pow((L-v.y*.86)/(.30+.13*a),2.))*exp(-a*.38)*p;float g=exp(-pow((L-v.y*.80)/(.5+.2*a),2.))*exp(-a*.22)*(.25+.75*p)*smoothstep(.6,3.,v.w);
   gl_FragColor=vec4(clamp(max(f,ar*.62),0.,1.)*smoothstep(13.5,9.,a),g*smoothstep(13.5,9.,a),0.,1.);}`})
  const o=new T.Mesh(sg,m);o.frustumCulled=false;sc.add(o)}
 let hd=0,on=false,lx=0,lz=0
 const put=(i,x,z,nx,nz,t,v)=>{Q.set([x,0,z,x,0,z],i*6);K.set([nx,nz,t,v,nx,nz,t,v],i*8)}
 // 航跡：船尾の場所を毎コマ渡す。v＝速さ（0で切れる）
 const trail=(x,z,yaw,v,t)=>{const nx=Math.cos(yaw),nz=-Math.sin(yaw);if(!(v>.3)){if(on){on=false;hd=(hd+1)%M;put(hd,lx,lz,nx,nz,t,0)}return}live=t+14
  if(!on){on=true;hd=(hd+1)%M;put(hd,x,z,nx,nz,t,0);hd=(hd+1)%M;lx=x;lz=z}put(hd,x,z,nx,nz,t,v);if(Math.hypot(x-lx,z-lz)>Math.max(mobile?1.1:.7,v*.035)){hd=(hd+1)%M;put(hd,x,z,nx,nz,t,v);lx=x;lz=z}
  put((hd+1)%M,x,z,nx,nz,t,0);for(const q of[2,3])K[((hd+q)%M)*8+3]=K[((hd+q)%M)*8+7]=0;qa.needsUpdate=ka.needsUpdate=true}
 // しぶきが落ちた所の泡と輪
 const R=40,P=new Float32Array(R*12),A=new Float32Array(R*16),rg=new T.BufferGeometry(),pa=new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage),aa=new T.BufferAttribute(A,4).setUsage(T.DynamicDrawUsage);let rj=0
 {const c=[],ix=[];for(let i=0;i<R;i++){c.push(-1,-1,1,-1,1,1,-1,1);ix.push(...[0,1,2,0,2,3].map(q=>q+i*4))}for(let i=0;i<R*4;i++)A[i*4]=-999;rg.setAttribute('position',pa);rg.setAttribute('k',aa);rg.setAttribute('c',new T.BufferAttribute(new Float32Array(c),2));rg.setIndex(ix)
  const m=new T.ShaderMaterial({...blend,uniforms:{t:tm},vertexShader:'attribute vec4 k;attribute vec2 c;uniform float t;varying vec2 q;varying vec3 v;varying float v2;void main(){v2=k.w;float a=max(0.,t-k.x),r=k.z*(.45+1.5*(1.-exp(-a*.85)));q=c*r*1.35;v=vec3(a,k.y,r);gl_Position=projectionMatrix*viewMatrix*vec4(position+vec3(c.x,0.,c.y)*r*1.35,1.);}',
   fragmentShader:'varying vec2 q;varying vec3 v;varying float v2;void main(){float r=length(q)/v.z,a=v.x;float f=smoothstep(1.,.35,r)*exp(-a*.9)*v2*.85,e=exp(-pow((r-1.)/.11,2.))*exp(-a*1.1)*.6;gl_FragColor=vec4(max(f,e)*v.y,e*v.y,0.,1.);}'});const o=new T.Mesh(rg,m);o.frustumCulled=false;sc.add(o)}
 const ring=(x,z,r,s,t,fill=1)=>{live=Math.max(live,t+5);const i=rj;rj=(rj+1)%R;for(let q=0;q<4;q++){P.set([x,0,z],i*12+q*3);A.set([t,s,r,fill],i*16+q*4)}pa.needsUpdate=aa.needsUpdate=true}
 let cam=null,time=0,done=-1,are=null
 const O={u,at,ds,geo:g,trail,ring,mesh:null,get rough(){return u.na.value},
  // 1コマに1回。t は S.riverTime に入れる物と同じ時刻
  tick(t,c,dt=.016){time=tm.value=t;cam=c;const a=.70+.72*S.rainRiver.value+.35*(S.WU?.snow?.value||0);are=are===null?a:are+(a-are)*Math.min(1,dt*.25);u.na.value=are;W.forEach((w,i)=>u.np.value[i]=w.w*t%TAU)
   const e=c.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1,s=(kb?half:mobile?72:130)*.34,near=c.position.y<170,x=Math.round((c.position.x-e[8]/l*s)/cell)*cell,z=Math.round((c.position.z-e[10]/l*s)/cell)*cell;u.npc.value.set(x,z,near?half:0,half);if(O.mesh)O.mesh.visible=near&&(ds(x,z)>0||ds(x+half,z)>0||ds(x-half,z)>0||ds(x,z+half)>0||ds(x,z-half)>0)||false;if(!O.mesh?.visible)u.npc.value.z=0},
  // 泡の絵。海面を描く直前に、1コマに1回だけ
  paint(r,c){if(c!==cam||done===time)return;done=time;if(time>live){u.wc.value.w=0;return}rt||=new T.WebGLRenderTarget(RS,RS,{depthBuffer:false,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});const px=2*RH/RS*4,x=Math.round(u.npc.value.x/px)*px,z=Math.round(u.npc.value.y/px)*px;oc.position.set(x,10,z);oc.lookAt(x,0,z);oc.updateMatrixWorld();u.wc.value.set(x,z,RH,1);u.tw.value=rt.texture
   const b=r.getRenderTarget(),k=r.shadowMap.autoUpdate,col=r.getClearColor(new T.Color()),al=r.getClearAlpha(),ac=r.autoClear;r.shadowMap.autoUpdate=false;r.autoClear=false;r.setRenderTarget(rt);r.setClearColor(0,1);r.clear(true,false,false);r.render(sc,oc);r.setRenderTarget(b);r.setClearColor(col,al);r.autoClear=ac;r.shadowMap.autoUpdate=k}}
 return O}
