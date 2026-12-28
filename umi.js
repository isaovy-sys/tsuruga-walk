// 海と、川・池の岸（福井駅以外の枚）
import * as T from 'three'
import {SKY,SKYGL} from './wallm.js'
// 海面：地面が海より低い升だけに張る。近くは10m、その外は100m、もっと遠くは375mの升
export function*umi(S,D,G,scene){
 const {h,hm,hf,nx:NX,nz:NZ,x0:X0,z0:Z0}=D,X1=X0+(NX-1)*10,Z1=Z0+(NZ-1)*10,p=[],ix=[]
 const rect=(a,b,c,d)=>{const o=p.length/3;p.push(a,0,b,c,0,b,c,0,d,a,0,d);ix.push(o,o+2,o+1,o,o+3,o+2)}
 const greedy=(n,m,sea,put)=>{const u=new Uint8Array(n*m);for(let i=0;i<m;i++)for(let j=0;j<n;j++){if(u[i*n+j]||!sea(i,j))continue;let w=1;while(j+w<n&&!u[i*n+j+w]&&sea(i,j+w))w++;let k=1;for(;i+k<m;k++){let ok=true;for(let q=0;q<w&&ok;q++)ok=!u[(i+k)*n+j+q]&&sea(i+k,j+q);if(!ok)break}for(let a=0;a<k;a++)for(let q=0;q<w;q++)u[(i+a)*n+j+q]=1;put(j,i,j+w,i+k)}}
 const low=(H,n,lim)=>(i,j)=>Math.min(H[i*n+j],H[i*n+j+1],H[i*n+n+j],H[i*n+n+j+1])<lim
 const a=low(h,NX,0);greedy(NX-1,NZ-1,a,(j,i,q,k)=>rect(X0+j*10,Z0+i*10,X0+q*10,Z0+k*10))
 yield;const b=low(hm,161,-5);greedy(160,160,(i,j)=>{const x=j*100-7950,z=i*100-7950;return!(x>X0&&x<X1&&z>Z0&&z<Z1)&&b(i,j)},(j,i,q,k)=>rect(j*100-8000,i*100-8000,q*100-8000,k*100-8000))
 yield;const c=low(hf,161,-5);greedy(160,160,(i,j)=>{const x=j*375-29812,z=i*375-29812;return!(Math.abs(x)<7950&&Math.abs(z)<7950)&&c(i,j)},(j,i,q,k)=>rect(Math.abs(j*375-30000)<8001&&Math.abs(i*375-29812)<8000?Math.sign(j*375-30000)*8000:j*375-30000,i*375-30000,q*375-30000,k*375-30000))
 if(!p.length)return;yield
 // 岸からの距離（10m升）。浅い所の色と、波打ちぎわの白い泡に使う
 const d=new Float32Array(NX*NZ);for(let k=0;k<d.length;k++)d[k]=h[k]>=0?0:99;for(const s of[1,-1])for(let q=0;q<d.length;q++){if(q%4096===4095)yield;const k=s>0?q:d.length-1-q,x=k%NX,z=k/NX|0;if(!d[k])continue;for(const[e,f,g]of[[-1,0,1],[0,-1,1],[-1,-1,1.41],[1,-1,1.41]]){const u=x+e*s,v=z+f*s;if(u>=0&&v>=0&&u<NX&&v<NZ&&d[v*NX+u]+g<d[k])d[k]=d[v*NX+u]+g}}
 const t=new T.DataTexture(Uint8Array.from(d,v=>Math.min(255,v*16)),NX,NZ,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true
 yield;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(ix)
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.24,envMapIntensity:.2,normalMap:G.wave,normalScale:new T.Vector2(0,0)});g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));m.userData.noWater=true
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,SKY,{ut:S.riverTime,kt:{value:t},kr:{value:new T.Vector4(X0,Z0,X1-X0,Z1-Z0)},umiRain:S.rainRiver});s.vertexShader='varying vec3 uP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nuP=position;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+SKYGL+'varying vec3 uP;uniform float ut,umiRain;uniform sampler2D kt;uniform vec4 kr;').replace('#include <normal_fragment_maps>',`
   vec2 p=uP.xz;float far=distance(cameraPosition,uP),nk=smoothstep(900.,60.,far),mk=smoothstep(6000.,400.,far);vec2 ku=(p-kr.xy)/kr.zw;bool inn=all(greaterThan(ku,vec2(0.)))&&all(lessThan(ku,vec2(1.)));float ds=inn?texture2D(kt,ku).r*255./1.6:160.;
   vec2 a=texture2D(normalMap,p*.013+vec2(.006,.002)*ut).rg*2.-1.,b=texture2D(normalMap,mat2(.8,.6,-.6,.8)*p*.041+vec2(.011,-.006)*ut).rg*2.-1.,c=texture2D(normalMap,p*.17+vec2(.05,.03)*ut).rg*2.-1.;
   vec2 sl=(a*.13+b*.10)*mk+c*.11*nk;vec3 N=normalize(vec3(sl.x,1.,sl.y));normal=mat3(viewMatrix)*N;
   float sh=smoothstep(70.,4.,ds);vec3 deep=mix(vec3(.006,.030,.052),vec3(.010,.045,.066),.5+a.x);diffuseColor.rgb=mix(deep,vec3(.030,.135,.135),sh*sh*.85);
   float wv=sin(ds*.42+ut*.75+a.x*3.+b.y*2.),fm=smoothstep(.72,1.,wv)*smoothstep(26.,5.,ds)*smoothstep(-.12,.3,c.x+b.x*.6)+smoothstep(6.,1.5,ds)*smoothstep(-.25,.35,c.y+b.x*.7);
   float cap=smoothstep(.34,.5,b.x+a.y*.6)*smoothstep(.1,.5,c.x)*.35*nk*(1.+umiRain);fm=clamp(fm*nk*1.1+cap,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.77,.79),fm);`).replace('#include <opaque_fragment>',`
   vec3 eye=normalize(cameraPosition-uP),R=reflect(-eye,N);R.y=abs(R.y);float fr=.02+.86*pow(1.-clamp(dot(N,eye),0.,1.),4.2);fr*=mix(.62,1.,mk);outgoingLight=outgoingLight*(1.-fr)+photo(R)*fr*(1.-fm*.8);
   #include <opaque_fragment>`)}
 const o=new T.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;o.matrixAutoUpdate=false;scene.add(o);S.umi=o}
// 岩礁：地図にある小さな島の形から、ごつごつした岩を立てる
export function iwa(S,D,add,GB,wall){if(!D.iwa?.length)return;const by=new Map(),h=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};for(const f of D.iwa){const p=[];for(let i=0;i<f.length;i+=2)p.push([f[i]/10,f[i+1]/10]);let A=0,cx=0,cz=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1];cx+=a[0]/p.length;cz+=a[1]/p.length});A=Math.abs(A/2);const s0=h(cx,cz),top=Math.min(9,Math.max(.7,Math.sqrt(A)*(.22+.3*s0))),n=Math.max(9,Math.min(30,p.length*2)),R=[];for(let k=0;k<n;k++){const t=k/n*p.length,i=Math.floor(t),a=p[i],b=p[(i+1)%p.length];R.push([a[0]+(b[0]-a[0])*(t-i)-cx,a[1]+(b[1]-a[1])*(t-i)-cz])}
  const kk=Math.floor(cx/600)+'|'+Math.floor(cz/600);let g=by.get(kk);if(!g)by.set(kk,g=new GB);const LV=[[1.12,-2.5],[1.02,.1],[.93,top*.38],[.78,top*.66],[.5,top*.9],[.18,top]],V=(l,k)=>{const q=R[k%n],r=h(cx+k%n*3.1,l*7.7+cz),[s,y]=LV[l],e=l>1?s*(.8+.42*r):s;return[cx+q[0]*e,l<2?y:y*(.82+.36*h(k%n*1.7+cx,l+cz)),cz+q[1]*e]};
  for(let l=1;l<LV.length;l++)for(let k=0;k<n;k++){const a=V(l-1,k),b=V(l-1,k+1),c=V(l,k+1),d=V(l,k);for(const T3 of[[a,b,c],[a,c,d]]){const[P,Q,W]=T3,ux=Q[0]-P[0],uy=Q[1]-P[1],uz=Q[2]-P[2],vx=W[0]-P[0],vy=W[1]-P[1],vz=W[2]-P[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const m=Math.hypot(nx,ny,nz)||1;const o=(nx*(P[0]-cx)+nz*(P[2]-cz)+ny*1.5)<0?-1:1;nx*=o/m;ny*=o/m;nz*=o/m;const id=T3.map(e=>{const w=Math.max(0,Math.min(1,(e[1]+.2)/.9)),v=(.8+.4*h(e[0],e[2]));return g.v(e[0],e[1],e[2],nx,ny,nz,e[0]/3,(e[1]+e[2])/3,[(.10+.19*w)*v,(.095+.165*w)*v,(.085+.135*w)*v])});g.t(...id)}}
  p.forEach((a,i)=>{const b=p[(i+1)%p.length];wall(a,b)})}
 return[...by.values()]}
// 川・池の岸：水の形のふちに沿って、石積みの低い壁を立てる。となりも水なら立てない
export function*kishi(w,S,H,ws,inP){const W3=[1,1,1];let L=0;for(let i=0;i<w.p.length;i++){yield;const a=w.p[i],j=(i+1)%w.p.length,b=w.p[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l,n=Math.ceil(l/8);for(let k=0;k<n;k++){const P=t=>[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n],A=P(k),B=P(k+1),mx=(A[0]+B[0])/2+nx*.4,mz=(A[1]+B[1])/2+nz*.4;const ot=S.wg.at(mx,mz).some(q=>q!==w&&inP(q.p,mx,mz));if(ot||H(mx,mz)<-1)continue;const y0=w.levels[i]+(w.levels[j]-w.levels[i])*k/n,y1=w.levels[i]+(w.levels[j]-w.levels[i])*(k+1)/n,top=(q,y)=>Math.max(y+.1,H(...q)+.03,H(q[0]+nx*1.3,q[1]+nz*1.3)-.12),ya=top(A,y0),yb=top(B,y1),s=l/n;ws.q(ws.v(A[0],y0-1.4,A[1],-nx,.1,-nz,L/4,y0/4,W3,.5),ws.v(B[0],y1-1.4,B[1],-nx,.1,-nz,(L+s)/4,y1/4,W3,.5),ws.v(B[0],yb,B[1],-nx,.1,-nz,(L+s)/4,yb/4,W3,.9),ws.v(A[0],ya,A[1],-nx,.1,-nz,L/4,ya/4,W3,.9));const f=(q,y)=>[q[0]+nx*1.1,H(q[0]+nx*1.1,q[1]+nz*1.1)-.04,q[1]+nz*1.1],C=f(A),E=f(B);ws.q(ws.v(A[0],ya,A[1],0,1,0,L/4,0,W3,.9),ws.v(B[0],yb,B[1],0,1,0,(L+s)/4,0,W3,.9),ws.v(...E,0,1,0,(L+s)/4,.3,W3,.85),ws.v(...C,0,1,0,L/4,.3,W3,.85));L+=s}}}
