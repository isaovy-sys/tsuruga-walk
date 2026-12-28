// 田んぼ。区切りは ta.png（tools/ken/tanbo.py が地図の田の記号と航空写真のあぜの線から作る）。1画素2m、左上が(-2200,-5200)
// 赤＝あぜまでの距離×40、緑＝田んぼごとの番号、青＝植えた列の向き(0〜π)。田でない所は全部0
// 季節：春＝水張りと小さな苗（転作の田は六条大麦の実り）、夏＝青田（転作は大豆）、秋＝黄金色と刈り跡（転作はそばの花）、冬＝切り株と水たまり
import * as T from 'three';import {cv,tex,mobile,akeru} from './tex.js';import {breeze} from './trees.js';
const W=3200,H0=3400,fc=v=>v-Math.floor(v);
function taS(b){const w=W/2,h=H0/2,c=cv(w,h),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(b,0,0,w,h);const s=g.getImageData(0,0,w,h).data,d=new Uint8Array(w*h*2);c.width=c.height=1;let nuru=false;for(let i=0;i<w*h;i++){const r=d[i*2]=s[i*4],q=d[i*2+1]=s[i*4+1];if(!r&&q)nuru=true}
 const t=new T.Texture(b);t.flipY=false;t.premultiplyAlpha=false;t.magFilter=t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;akeru(t);const k=(x,z)=>x<-2200||z<-5200||x>=4200||z>=1600?-1:(((z+5200)/4|0)*w+((x+2200)/4|0))*2
 return{tex:t,d,k,nuru,nu(x,z){const i=k(x,z);return i<0||d[i]?0:Math.round(d[i+1]/20)},at(x,z){const i=k(x,z);return i<0?0:d[i]/40}}}
export async function taLoad(base){try{let r=await fetch(base+'ta2.png').catch(()=>null);if(!r?.ok)r=await fetch(base+'ta.png');if(!r.ok)return null;const b=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});if(mobile)return taS(b);const c=new OffscreenCanvas(W,H0),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0);b.close();const d=new Uint8Array(g.getImageData(0,0,W,H0).data.buffer),t=new T.DataTexture(d,W,H0);t.magFilter=t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;const k=(x,z)=>x<-2200||z<-5200||x>=4200||z>=1600?-1:((z+5200>>1)*W+(x+2200>>1))*4;let nuru=false;for(let i=0;i<d.length;i+=4)if(d[i]===0&&d[i+1]){nuru=true;break}return{tex:t,d,k,nuru,nu(x,z){const i=k(x,z);return i<0||d[i]?0:Math.round(d[i+1]/20)},at(x,z){const i=k(x,z);return i<0?0:d[i]/40}}}catch(e){console.warn('田んぼ',e);return null}}
// 田んぼの中に置いてしまった木と停まった車をどける
export function taClean(ta,c){if(!ta)return c;for(const k of['tr','park','slots'])if(c[k])c[k]=c[k].filter(q=>ta.at(q[0],q[1])<.02&&(!ta.nuru||ta.nu(q[0],q[1])!==3&&(k==='tr'||ta.nu(q[0],q[1])!==2)));return ta.cleanLand?ta.cleanLand(c):c}
export const TA_HEAD='uniform highp sampler2D taT;uniform float taS;float taW=0.;';
// 地面の色 cc を田んぼの色に置きかえる。taW は水の面の割合
export const TA_COL=`{vec2 tu=(wq.xz-vec2(-2200.,-5200.))/vec2(6400.,6800.);vec2 e1=vec2(1.1/3200.,0.),e2=vec2(0.,1.1/3400.);float td=(texture2D(taT,tu).r+texture2D(taT,tu+e1+e2).r+texture2D(taT,tu+e1-e2).r+texture2D(taT,tu-e1+e2).r+texture2D(taT,tu-e1-e2).r)*1.275,pxl=max(length(dFdx(wq.xz)),length(dFdy(wq.xz)));vec4 tn=texelFetch(taT,clamp(ivec2((wq.xz+vec2(2200.,5200.))*.5),ivec2(0),ivec2(3199,3399)),0);if(tn.r<.002&&tn.b>0.){float a1=texture(tA,vec3(wq.xz/11.,1.)).r,a2=texture(tA,vec3(wq.xz/2.3,8.)).r;cc=mix(cc,mix(gc*(.9+.6*a1),vec3(.20,.165,.105),smoothstep(.5,.75,a1*.6+a2*.4)*.55)*(.6+.7*a2),.9);}if(td>.02){
 float h=tn.g,h2=fract(h*7.13+.21),h3=fract(h*13.7+.4),an=tn.b*3.1416,u=dot(wq.xz,vec2(-sin(an),cos(an))),v=dot(wq.xz,vec2(cos(an),sin(an)));
 float n1=texture(tA,vec3(wq.xz/47.+h,1.)).r,n2=texture(tA,vec3(wq.xz/9.,1.)).r,n3=texture(tA,vec3(wq.xz/2.1,8.)).r;
 float fr=smoothstep(.16,.05,pxl),fm=smoothstep(1.1,.35,pxl),row=mix(.5,.5+.5*cos(u*20.944+n2*1.2),fr),sw=cos(u*2.618)*fm;
 float k=step(h3,.12),wat=0.;vec3 f;
 vec3 mud=mix(vec3(.085,.068,.045),vec3(.14,.115,.08),n3);
 if(taS<.5){vec3 nae=vec3(.13,.235,.045)*(.7+.6*n3);float cv=mix(.24,smoothstep(.62,.95,row)*(.35+.65*smoothstep(.3,.6,n3)),fr);f=mix(mud*.3,nae,cv);wat=(1.-cv)*.96;
  vec3 mugi=mix(vec3(.40,.31,.115),vec3(.50,.40,.17),n1)*(.62+.38*row+.3*(n3-.5));f=mix(f,mugi,k);wat*=1.-k;}
 else if(taS<1.5){f=mix(vec3(.125,.235,.045),vec3(.175,.285,.058),h2)*(.70+.5*n1)*(.62+.42*row+.35*(n3-.5));f*=1.+.05*sw;
  float r2=mix(.6,smoothstep(.15,.6,.5+.5*cos(u*8.98+n2)),smoothstep(.35,.12,pxl));vec3 mame=mix(vec3(.15,.13,.09),vec3(.065,.15,.028),r2)*(.65+.6*n1)*(.75+.5*n3);f=mix(f,mame,k);}
 else if(taS<2.5){f=mix(vec3(.42,.30,.075),vec3(.50,.385,.13),h2)*(.74+.42*n1)*(.66+.38*row+.4*(n3-.5));f*=1.+.05*sw;
  vec3 kari=mix(vec3(.30,.25,.15),vec3(.20,.23,.075),smoothstep(.35,.7,n2*.6+n1*.4))*(.55+.6*row)*(.8+.4*n3)*(1.+.16*sw);f=mix(f,kari,step(h2,.36));
  vec3 soba=mix(vec3(.13,.19,.055),vec3(.50,.51,.44),smoothstep(.38,.62,n3*.6+n2*.4+.06))*(.8+.35*n1);f=mix(f,soba,k);}
 else{f=mix(mud*1.15,vec3(.27,.235,.16),mix(.42,smoothstep(.55,.9,row),fr))*(.75+.5*n1)*(1.+.12*sw);float ko=smoothstep(.56,.66,n1*.55+n2*.45+(h2-.5)*.12);f*=1.-.45*ko;wat=ko*.9;
  vec3 mg=mix(mud,vec3(.10,.19,.045),mix(.5,smoothstep(.4,.8,row),fr))*(.8+.4*n1);f=mix(f,mg,k);wat*=1.-k;}
 f*=.9+.2*h;
 // あぜ：草の生えた土の帯。田の側は少し暗く落として、段がついて見えるようにする
 float az=smoothstep(2.3,1.75,td+(n2-.5)*.16);az*=mix(.45,1.,smoothstep(5.,1.2,pxl));float ds=smoothstep(3.1,2.,td)*(1.-az)*smoothstep(1.5,.4,pxl);f*=1.-.42*ds;
 vec3 ag=mix(gc*(1.0+.7*n2),vec3(.20,.165,.105),smoothstep(.55,.8,n2*.5+n3*.5)*.5)*(.6+.7*n3);f=mix(f,ag,az);wat*=1.-az;
 float on=smoothstep(.05,.55,td);cc=mix(cc,f,on);taW=wat*on;}}`;
// 足元から50mほどの立体の稲・麦・大豆・そば
export function ine(S,scene,ta,up,wx,H){const leaf=(n,f)=>{const c=cv(256,128),q=c.getContext('2d');q.lineCap='round';for(let i=0;i<n;i++)f(q,i,(i*.618)%1*2-1,(i*.271)%1,(i*.37)%1);return tex(c,true,false)};
 const tL=leaf(130,(q,i,t,a,b)=>{const x=128+t*112,l=t*18+(a-.5)*56,h=122*(.62+.38*b),v=.6+(i*17%60)/100;q.strokeStyle=`rgb(${[236,246,214].map(c=>Math.min(255,c*v)|0)})`;q.lineWidth=2+i%3*.8;q.beginPath();q.moveTo(x,130);q.quadraticCurveTo(x+l*.3,128-h*.75,x+l,128-h);q.stroke()});
 const tE=leaf(120,(q,i,t,a,b)=>{const x=128+t*112,s=a>.5?1:-1,h=112*(.66+.34*b),v=.55+(i*17%60)/130;q.strokeStyle=`rgb(${(i%3?[236,214,150]:[190,196,110]).map(c=>Math.min(255,c*v)|0)})`;q.lineWidth=1.8;q.beginPath();q.moveTo(x,130);q.quadraticCurveTo(x+s*3,128-h*.9,x+s*13,128-h);q.stroke();if(i%2){q.fillStyle=`rgb(${[255,226,150].map(c=>c*(.75+a*.25)|0)})`;for(let k=0;k<9;k++){const u=k/8;q.beginPath();q.ellipse(x+s*(10+u*15),128-h+u*u*30-2+u*4,2.1,3.3,s*.5,0,7);q.fill()}}});
 const g=new T.BufferGeometry();{const p=[],n=[],u=[],ix=[];for(let k=0;k<3;k++){const a=k*1.047,c=Math.cos(a)*.5,s=Math.sin(a)*.5,b=k*4;p.push(-c,0,-s,c,0,s,c,1,s,-c,1,-s);for(let j=0;j<4;j++)n.push(0,1,0);u.push(0,0,1,0,1,1,0,1);ix.push(b,b+1,b+2,b,b+2,b+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix)}
 const CT={value:new T.Vector2()},rim=m=>{const p=m.onBeforeCompile,k=m.customProgramCacheKey()+'|ine';m.onBeforeCompile=(s,r)=>{p.call(m,s,r);s.uniforms.ineC=CT;s.vertexShader='uniform vec2 ineC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed*=smoothstep(52.,40.,distance(instanceMatrix[3].xz,ineC));\n#endif')};m.customProgramCacheKey=()=>k;return m};
 const MAX=30000,mk=t=>{const m=new T.InstancedMesh(g,rim(breeze(up(wx(new T.MeshStandardMaterial({map:t,alphaTest:.4,side:T.DoubleSide,roughness:.9,envMapIntensity:.45}),.8,.3)),S)),MAX);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(MAX*3),3);m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;m.count=0;m.visible=false;scene.add(m);return m},ML=mk(tL),ME=mk(tE);
 const GS=6,R=52,cells=new Map(),m4=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),P=new T.Vector3(),V=new T.Vector3(),co=new T.Color();
 const grow=(ci,cj)=>{const o=[],x0=ci*GS,z0=cj*GS,i=ta.k(x0+3,z0+3);let any=0;for(const[a,b]of[[3,3],[0,0],[6,0],[0,6],[6,6]])if(ta.at(x0+a,z0+b)>0)any=1;if(!any||i<0)return o;
  // 列は田んぼごとの向きでそろえる（全体の座標から数えるので、升の境目でもつながる）
  const seen=new Set();for(const[a,b]of[[3,3],[.5,.5],[5.5,.5],[.5,5.5],[5.5,5.5]]){const k=ta.k(x0+a,z0+b);if(k<0||!ta.d[k])continue;const id=ta.d[k+1]*256+ta.d[k+2];if(seen.has(id))continue;seen.add(id);const an=ta.d[k+2]/255*3.1416,c=Math.cos(an),s=Math.sin(an);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[p,q]of[[0,0],[GS,0],[0,GS],[GS,GS]]){const X=x0+p,Z=z0+q,u=-X*s+Z*c,v=X*c+Z*s;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
   for(let r=Math.ceil(u0/.6);r*.6<=u1;r++)for(let q=Math.ceil(v0/.52);q*.52<=v1;q++){const j=fc(Math.sin(r*12.9+q*78.2)*4375.5),u=r*.6+(j-.5)*.07,v=q*.52+(fc(j*37)-.5)*.2,x=v*c-u*s,z=v*s+u*c;if(x<x0||x>=x0+GS||z<z0||z>=z0+GS)continue;const e=ta.k(x,z);if(ta.d[e]<72||ta.d[e+1]*256+ta.d[e+2]!==id)continue;o.push(x,H(x,z)-.03,z,an+(j-.5)*.5,j,ta.d[e+1]/255)}}return o};
 // [高さ, 幅, 穂の絵か, 色]。田んぼの種類の決め方は地面の絵（TA_COL）と同じ
 const kind=h=>{const h2=fc(h*7.13+.21),k=fc(h*13.7+.4)<=.12,se=S.se;if(se===0)return k?[.78,.62,1,.95,.80,.50]:[.16,.25,0,.33,.52,.16];if(se===1)return k?[.5,.72,0,.20,.36,.11]:[.64,.62,0,.25+.08*h2,.41+.09*h2,.11];if(se===2)return k?[.5,.62,0,.95,.96,.86]:h2<=.36?[.12,.36,0,.72,.62,.36]:[.72,.64,1,.86,.72,.36];return k?[.10,.40,0,.32,.50,.17]:[.09,.34,0,.55,.48,.34]};
 // 升ごとに、並べる行列と色を作っておき、動いた時は写すだけにする（1本ずつ計算すると走行中に引っかかる）
 const bake=(c,se)=>{const n=c.o.length/6,g=[[],[]];c.se=se;c.b=null;if(!n)return;const KH=new Map();for(let q=0;q<c.o.length;q+=6){const h=c.o[q+5];let k=KH.get(h);if(!k)KH.set(h,k=kind(h));g[k[2]].push(q,k)}
  c.b=g.map(l=>{const n=l.length/2;if(!n)return null;const M=new Float32Array(n*16),K=new Float32Array(n*3);for(let j=0;j<n;j++){const q=l[j*2],k=l[j*2+1],t=c.o[q+4],w=.82+t*.34;P.set(c.o[q],c.o[q+1],c.o[q+2]);V.set(k[1]*(.9+t*.3),k[0]*(.86+t*.28),k[1]*(.9+t*.3));m4.compose(P,Q.setFromAxisAngle(Y,-c.o[q+3]),V).toArray(M,j*16);co.setRGB(k[3]*w,k[4]*w,k[5]*w).toArray(K,j*3)}return[M,K,n]})};
 const N=Math.ceil(R/GS),RING=[];for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++)if(Math.hypot(i,j)*GS<R+GS*.7)RING.push([i*i+j*j,i,j]);RING.sort((a,b)=>a[0]-b[0]);
 let gx=1e9,gz=1e9,miss=false,gs=-1;
 return(x,z)=>{const mv=Math.hypot(x-gx,z-gz);if(mv<3&&!miss&&gs===S.se)return;const most=mv>40?999:7;gx=x;gz=z;gs=S.se;miss=false;CT.value.set(x,z);const ci=Math.floor(x/GS),cj=Math.floor(z/GS);let made=0;const n=[0,0],MM=[ML,ME];
  for(const[,di,dj]of RING){const i=ci+di,j=cj+dj,id=i*8192+j;let c=cells.get(id);if(!c||c.se!==gs){if(made>=most){miss=true;if(!c)continue}else{if(!c)cells.set(id,c={o:grow(i,j)});bake(c,gs);if(c.b)made++}}if(!c.b)continue;for(let k=0;k<2;k++){const b=c.b[k];if(!b||n[k]+b[2]>MAX)continue;MM[k].instanceMatrix.array.set(b[0],n[k]*16);MM[k].instanceColor.array.set(b[1],n[k]*3);n[k]+=b[2]}}
  MM.forEach((M,k)=>{const c=n[k];M.count=c;M.visible=c>0;if(c){M.instanceMatrix.clearUpdateRanges();M.instanceMatrix.addUpdateRange(0,c*16);M.instanceMatrix.needsUpdate=true;M.instanceColor.clearUpdateRanges();M.instanceColor.addUpdateRange(0,c*3);M.instanceColor.needsUpdate=true}});if(cells.size>2600)cells.clear()}}
