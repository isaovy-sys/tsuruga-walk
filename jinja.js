// 神社の社殿・鳥居・狛犬・灯籠。場所と向きは jinja-data.js（航空写真と建物の輪郭から）。
// 杉杜白髭神社は写真を見て、唐破風と紫の幕を付けた。ほかの神社の細部は、よくある形で描いている
import * as T from 'three';import {cv,tex,akeru,chijime} from './tex.js';import {JINJA} from './jinja-data.js';import {mai} from './mai.js'
let LS=JINJA,NM=[];const pick=l=>{LS=l;NM=[];for(const j of l)if(j[0]&&NM.length<42&&!NM.some(q=>q===j[0]))NM.push(j[0])};pick(JINJA)
const N=2048,MF='"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif'
const R={maku:[0,700,1024,250],koshi:[0,960,256,384],shoji:[260,960,256,384],aka:[520,960,512,384],hako:[1040,960,300,200],white:[1040,1180,60,60],rope:[1120,1180,200,60]}
export const own=name=>NM.some(j=>j===name||j==='杉杜'+name)
function paint(){const c=cv(N,N),g=c.getContext('2d'),B=(r,f)=>{g.fillStyle=f;g.fillRect(...r)};B([0,0,N,N],'#ffffff')
 NM.forEach((j,i)=>{const x=i%6*340,y=(i/6|0)*96;B([x,y,340,96],'#2b1d14');g.strokeStyle='#b08a46';g.lineWidth=5;g.strokeRect(x+5,y+5,330,86);g.fillStyle='#e9cf8e';g.font='800 50px '+MF;g.textAlign='center';g.textBaseline='middle';g.fillText(j,x+170,y+51,300)})
 // 紫の幕と白い紋
 {const[x,y,w,h]=R.maku;B(R.maku,'#3d2a78');for(let i=0;i<9;i++){g.fillStyle=i%2?'#0002':'#fff1';g.fillRect(x+i*w/9,y,w/18,h)}for(let i=0;i<4;i++){const a=x+(i+.5)*w/4,b=y+h/2;g.fillStyle=g.strokeStyle='#f3f1f6';g.lineWidth=7;g.beginPath();g.arc(a,b,76,0,7);g.stroke();for(let k=0;k<8;k++){g.beginPath();g.ellipse(a+38*Math.cos(k*.785),b+38*Math.sin(k*.785),25,13,k*.785,0,7);g.fill()}g.beginPath();g.arc(a,b,12,0,7);g.fill()}}
 // 格子戸、障子
 for(const[r,bg,bar,n]of[[R.koshi,'#2a1c13','#7c5234',9],[R.shoji,'#efe9d8','#6b4529',4]]){const[x,y,w,h]=r;B(r,bg);g.fillStyle=bar;for(let i=0;i<=n;i++)g.fillRect(x+i*(w-10)/n,y,10,h);for(let i=0;i<=(n>5?13:6);i++)g.fillRect(x,y+i*(h-10)/(n>5?13:6),w,n>5?5:9);g.fillRect(x,y+h*.72,w,h*.28);g.fillRect(x,y,14,h);g.fillRect(x+w-14,y,14,h)}
 {const[x,y,w,h]=R.aka;B(R.aka,'#b3202c');for(let i=0;i<16;i++){g.fillStyle=i%2?'#00000022':'#ffffff18';g.fillRect(x+i*w/16,y,w/16,h)}B([x,y,w,40],'#f4f0e6')}
 {const[x,y,w,h]=R.hako;B(R.hako,'#6d4629');g.fillStyle='#f0e2bd';g.font='900 96px '+MF;g.textAlign='center';g.textBaseline='middle';g.fillText('奉納',x+w/2,y+h/2,w-30);g.fillStyle='#3a2415';g.fillRect(x,y,w,14);g.fillRect(x,y+h-14,w,14)}
 {const[x,y,w,h]=R.rope;B(R.rope,'#d9c078');g.strokeStyle='#a58a45';g.lineWidth=7;for(let i=-1;i<12;i++){g.beginPath();g.moveTo(x+i*20,y+h);g.lineTo(x+i*20+34,y);g.stroke()}}
 return c}
export function jinja(S,EM,D){if(!mai.home)pick(D?.jn||[]);let made=false;const near=(p)=>{let x=0,z=0;for(const q of p){x+=q[0]/p.length;z+=q[1]/p.length}return LS.findIndex(j=>Math.abs(j[10][0]-x)<.7&&Math.abs(j[10][1]-z)<.7)}
 return{torii(k,x,z,a,tw){build(k,['⛩',x,z,a,0,0,tw,0,0,0],[])},draw(k,p,cx,cz){const i=near(p);if(i<0)return false;if(!made){made=true;const t=akeru(tex(chijime(paint()),true,false));t.anisotropy=8;EM.jin=new T.MeshStandardMaterial({map:t,vertexColors:true,roughness:.72,side:T.DoubleSide})}build(k,LS[i],p);return true}}
 function build(k,[name,x0,z0,a,w,d,rear,porch,len,green,,noT],poly){
  const{lin,gbf,obox,quad,blk,H}=k,c=Math.cos(a),s=Math.sin(a),pt=(u,v)=>[x0+u*c-v*s,z0+u*s+v*c],y=Math.max(H(x0,z0),...poly.map(q=>H(q[0],q[1])))
  if(d<w*.42){const e=Math.min(Math.max(0,porch-1.6),w*.55-d);if(e>0){porch-=e;const[X,Z]=pt(0,e/2);return build(k,[name,X,Z,a,w,d+e,rear,porch,len,green,0,noT],poly)}}
  const wood=lin(...(name.startsWith('杉杜')?[112,66,44]:[104,74,52])),dw=lin(58,40,29),wt=lin(236,231,218),st=lin(166,163,154),sd=lin(128,126,119),cu=lin(112,130,122),kw=lin(86,89,92),gold=lin(206,164,72),roofC=green?cu:kw,K=Math.min(1,.5+w/18)
  const B=(u,v,W,D,h,t,C,m='plain')=>obox(gbf(m,x0,z0),...pt(u,v),c,s,W,D,y+h,y+t,C,1),P=(u,v,h)=>{const[X,Z]=pt(u,v);return[X,y+h,Z]},Q=(A,C,uv=[[0,0],[1,0],[1,1],[0,1]],m='plain')=>quad(gbf(m,x0,z0),A.map(q=>P(...q)),C,uv)
  const pic=(r,u,v,W,h,t,C=[1,1,1],side=0)=>{const U=[r[0]+2,r[0]+r[2]-2].map(q=>q/N),V=[r[1]+r[3]-2,r[1]+2].map(q=>1-q/N),A=side?[[u,v-W/2*side,h],[u,v+W/2*side,h],[u,v+W/2*side,t],[u,v-W/2*side,t]]:[[u-W/2,v,h],[u+W/2,v,h],[u+W/2,v,t],[u-W/2,v,t]];Q(A,C,[[U[0],V[0]],[U[1],V[0]],[U[1],V[1]],[U[0],V[1]]],'jin')}
  // 反りのある屋根。入母屋（tg より上が切妻、下は四方へ流れる）
  function roof(u,v,W,D,h,r,C,tg=.48,lift=.34){const f=t=>h+r*(t**1.32),M=12,T1=7,tk=.17*K+.05,at=(q,t,sg)=>{const half=t<tg?W/2-D/2*t*.92:W/2-D/2*tg*.92+.12,e=q*half,up=lift*K*Math.abs(q)**5*(1-t)**2;return[u+e,v+sg*D/2*(1-t),f(t)+up]}
   for(const sg of[1,-1]){for(let i=0;i<T1;i++)for(let j=0;j<M;j++){const t0=i/T1,t1=(i+1)/T1,q0=j/M*2-1,q1=(j+1)/M*2-1,A=[at(q0,t0,sg),at(q1,t0,sg),at(q1,t1,sg),at(q0,t1,sg)];Q(A,C,A.map((e,n)=>[e[0]/2.2,(n<2?t0:t1)*D/4]),green?'plain':'tile')}
    for(let j=0;j<M;j++){const q0=j/M*2-1,q1=(j+1)/M*2-1,A=at(q0,0,sg),E=at(q1,0,sg);Q([[A[0],A[1],A[2]-tk],[E[0],E[1],E[2]-tk],E,A],C);Q([[A[0],A[1],A[2]-tk],[E[0],E[1],E[2]-tk],[E[0]*.86+u*.14,v+sg*(D/2-1.1*K),h-tk*.6],[A[0]*.86+u*.14,v+sg*(D/2-1.1*K),h-tk*.6]],dw)}}
   for(const e of[1,-1]){const n=8;for(let i=0;i<4;i++){const t0=tg*i/4,t1=tg*(i+1)/4;for(let j=0;j<n;j++){const g=(q,t)=>{const o=W/2-D/2*t*.92,V=q*D/2*(1-t);return[u+e*o,v+V,f(t)+lift*K*Math.abs(q)**5*(1-t)**2]},A=[g(j/n*2-1,t0),g((j+1)/n*2-1,t0),g((j+1)/n*2-1,t1),g(j/n*2-1,t1)];Q(A,C,A.map((q,m)=>[q[1]/2.2,(m<2?t0:t1)*D/4]),green?'plain':'tile');if(!i){const[a,b]=A;Q([[a[0],a[1],a[2]-tk],[b[0],b[1],b[2]-tk],b,a],C);Q([[a[0],a[1],a[2]-tk],[b[0],b[1],b[2]-tk],[u+e*(W/2-1.1*K),b[1]*.86+v*.14,h-tk*.6],[u+e*(W/2-1.1*K),a[1]*.86+v*.14,h-tk*.6]],dw)}}}
    const gx=u+e*(W/2-D/2*tg*.92-.16),gd=D/2*(1-tg)-.08;Q([[gx,v-gd,f(tg)],[gx,v+gd,f(tg)],[gx,v,h+r-.1],[gx,v,h+r-.1]],wt);for(const z of[1,-1]){const X=gx+e*.2;for(let i=0;i<4;i++){const t0=tg+(1-tg)*i/4,t1=tg+(1-tg)*(i+1)/4,V=t=>v+z*D/2*(1-t);Q([[X,V(t0),f(t0)-.26*K],[X,V(t1),f(t1)-.26*K],[X,V(t1),f(t1)+.02],[X,V(t0),f(t0)+.02]],dw)}}B(gx+e*.1-u*0,v,.1,.16,f(tg),h+r-.2,dw);B(gx+e*.22,v,.05,.34*K,h+r-.62*K,h+r-.24*K,gold)}
   const L=2*(W/2-D/2*tg*.92+.12);B(u,v,L,.34*K,h+r-.1,h+r+.26*K,C);B(u,v,L+.1,.2*K,h+r+.26*K,h+r+.36*K,C);for(const e of[1,-1])B(u+e*L/2,v,.16,.5*K,h+r-.2,h+r+.56*K,C)}
  if(name==='⛩'){gate(0,0,rear,0);return}
  if(!name){// 社務所など
   const h=3.1;B(0,0,w,d,-1,.35,st);B(0,0,w-.1,d-.1,.35,h,wt);for(const e of[1,-1]){const n=Math.max(2,Math.round(w/1.9));for(let i=0;i<=n;i++)B((i/n-.5)*(w-.1),e*d/2,.14,.14,.3,h,wood);for(let i=0;i<n;i++)pic(e>0?R.shoji:R.koshi,((i+.5)/n-.5)*w,e*(d/2+.02),w/n-.2,.45,2.5);B(0,e*d/2,w,.17,2.5,2.68,wood)}if(!green)pic(R.aka,0,d/2+.2,w*.62,1.55,2.75)
   roof(0,0,w+1.9,d+1.9,h+.1,d*.27+.5,roofC,.5,.16);return ring()}
  const fl=.72*K,h=(3.15+w*.055)*K+.25,r=(d/2+1.2)*.74*K+.3,kd=Math.max(1.7*K,Math.min(3.4,porch||2.1*K)),pw=Math.min(w*.46,6.4),kara=name.startsWith('杉杜'),F=d/2
  // 石の基壇、高い床、縁側
  B(0,0,w+1.3*K,d+1.3*K,-1.3,.16,st);B(0,0,w-.1,d-.1,.1,fl,dw);B(0,.12,w+1.5*K,d+1.3*K,fl-.1,fl,wood);for(let e of[1,-1]){for(let i=-2;i<=2;i++)B(e*(w/2+.62*K),i*(d/2)/2.1,.1,.1,.1,fl,wood);B(e*(w/2+.68*K),0,.06,d+1.1*K,fl+.42*K,fl+.49*K,wood);B(e*(w/2+.68*K),0,.05,d+1.1*K,fl+.22*K,fl+.26*K,wood);for(let i=0;i<=4;i++)B(e*(w/2+.68*K),(i/4-.5)*(d+1.1*K),.08,.08,fl,fl+.62*K,wood);const l=(w+1.36*K-pw)/2;B(e*(pw/2+l/2),F+.72*K,l,.06,fl+.42*K,fl+.49*K,wood);B(e*(pw/2+l/2),F+.72*K,l,.05,fl+.22*K,fl+.26*K,wood);B(e*pw/2,F+.72*K,.12,.12,fl,fl+.75*K,wood)}
  // 壁と戸
  B(0,0,w-.12,d-.12,fl,h,wt);const n=Math.max(3,Math.round(w/1.95)|1),m=Math.max(2,Math.round(d/2));for(const e of[1,-1]){for(let i=0;i<=n;i++)B((i/n-.5)*w,e*F,.2*K,.2*K,fl,h,wood);for(let i=0;i<=m;i++)B(e*w/2,(i/m-.5)*d,.2*K,.2*K,fl,h,wood);for(const q of[[fl,.12],[2.35*K+fl-.1,.16],[h-.2,.2]]){B(0,e*F,w,.2*K,q[0],q[0]+q[1],wood);B(e*w/2,0,.2*K,d,q[0],q[0]+q[1],wood)}for(let i=0;i<m;i++)pic(R.shoji,e*(w/2-.02),((i+.5)/m-.5)*d,d/m-.2*K,fl+.12,fl+2.28*K,[1,1,1],e)}
  for(let i=0;i<n;i++)pic(R.koshi,((i+.5)/n-.5)*w,F-.02,w/n-.2*K,fl+.12,fl+2.28*K)
  roof(0,0,w+2.7*K,d+2.7*K,h+.18,r,roofC)
  // 向拝：柱、虹梁、屋根
  const pf=F+kd,ph=h-.42*K;for(const e of[1,-1]){B(e*pw/2,pf-.2,.42*K,.42*K,-.6,.22,st);B(e*pw/2,pf-.2,.23*K,.23*K,.2,ph,wood);B(e*pw/2,F+kd/2-.1,.16*K,kd,ph-.42*K,ph-.2*K,wood);B(e*(pw/2+.24*K),pf-.2,.26*K,.17*K,ph-.4*K,ph-.18*K,wt)}B(0,pf-.2,pw+.5*K,.2*K,ph-.48*K,ph-.16*K,wood);B(0,pf-.2,.7*K,.24*K,ph-.16*K,ph+.12*K,gold)
  const slope=(v)=>{const t=(v-F)/(kd+.75*K);return h+.5*K-(h+.5*K-ph-.06)*Math.min(1,t)**.8},ew=pw/2+.75*K,front=pf+.75*K
  if(!kara){const nn=6;for(let i=0;i<nn;i++){const v0=F+(front-F)*i/nn,v1=F+(front-F)*(i+1)/nn;Q([[-ew,v1,slope(v1)],[ew,v1,slope(v1)],[ew,v0,slope(v0)],[-ew,v0,slope(v0)]],roofC,[[0,v1/2],[ew,v1/2],[ew,v0/2],[0,v0/2]],green?'plain':'tile');for(const e of[1,-1])Q([[e*ew,v0,slope(v0)-.2*K],[e*ew,v1,slope(v1)-.2*K],[e*ew,v1,slope(v1)],[e*ew,v0,slope(v0)]],dw)}Q([[-ew,front,slope(front)-.2*K],[ew,front,slope(front)-.2*K],[ew,front,slope(front)],[-ew,front,slope(front)]],roofC);Q([[-ew,front,slope(front)-.2*K],[ew,front,slope(front)-.2*K],[ew,F,ph+.1],[-ew,F,ph+.1]],dw)}
  else{// 唐破風：中央がふくらみ、両端が反り上がる
   const kh=1.35,Y=q=>{const t=Math.abs(q);return ph+.02+kh*(.5+.5*Math.cos(Math.PI*Math.min(1,t*1.12)))+.2*Math.max(0,t-.8)**1.2*4},M=22,X=ew+.35,back=F-1.6;for(let i=0;i<M;i++){const q0=i/M*2-1,q1=(i+1)/M*2-1,a=[q0*X,Y(q0)],b=[q1*X,Y(q1)];Q([[a[0],front,a[1]],[b[0],front,b[1]],[b[0],back,b[1]+.3],[a[0],back,a[1]+.3]],roofC);Q([[a[0],front,a[1]-.17],[b[0],front,b[1]-.17],[b[0],front,b[1]],[a[0],front,a[1]]],roofC);Q([[a[0],front-.07,a[1]-.5],[b[0],front-.07,b[1]-.5],[b[0],front-.07,b[1]-.15],[a[0],front-.07,a[1]-.15]],dw);Q([[a[0],front-.07,a[1]-.5],[b[0],front-.07,b[1]-.5],[b[0],F,b[1]-.4],[a[0],F,a[1]-.4]],wood)}
   Q([[-ew*.62,front-.3,ph-.1],[ew*.62,front-.3,ph-.1],[ew*.3,front-.3,ph+kh*.72],[-ew*.3,front-.3,ph+kh*.72]],wood);B(0,front-.02,.95,.1,ph+kh-.75,ph+kh-.38,gold);for(const e of[1,-1])B(e*X*.62,front-.02,.5,.08,Y(.62)-.44,Y(.62)-.22,gold);B(0,front-.5,.42,1.2,ph+kh,ph+kh+.36,roofC)
   pic(R.maku,-pw*.27,pf-.34,pw*.42,ph-1.5,ph-.5);pic(R.maku,pw*.27,pf-.34,pw*.42,ph-1.5,ph-.5)}
  // 名札、しめ縄、鈴の緒、さい銭箱、階段
  const id=Math.max(0,NM.indexOf(name)),nr=[id%6*340,(id/6|0)*96,340,96];pic(nr,0,F+.16,1.9*K,h-.78*K,h-.25*K)
  {const M=12,ry=q=>ph-.62*K-.26*K*(1-q*q);for(let i=0;i<M;i++){const q0=i/M*2-1,q1=(i+1)/M*2-1,t=.07+.09*(1-((q0+q1)/2)**2);const U=[R.rope[0]+2,R.rope[0]+R.rope[2]-2].map(q=>q/N),V=[R.rope[1]+R.rope[3]-2,R.rope[1]+2].map(q=>1-q/N);for(const v of[.09,-.09])Q([[q0*pw/2,pf-.05+v,ry(q0)-t*K],[q1*pw/2,pf-.05+v,ry(q1)-t*K],[q1*pw/2,pf-.05,ry(q1)+t*K],[q0*pw/2,pf-.05,ry(q0)+t*K]],[1,1,1],[[U[0],V[0]],[U[1],V[0]],[U[1],V[1]],[U[0],V[1]]],'jin')}for(const q of[-.6,-.2,.2,.6])for(let j=0;j<3;j++)B(q*pw/2+(j%2?.05:-.05),pf-.02,.13*K,.012,ry(q)-(.24+j*.14)*K,ry(q)-(.08+j*.14)*K,wt)}
  B(0,F+.75*K,.09,.09,fl+1.1*K,ph-.3,lin(190,48,44));B(0,F+.75*K,.26*K,.26*K,ph-.5*K,ph-.24*K,gold)
  const sn=Math.max(3,Math.round(fl/.19));for(let i=0;i<sn;i++)B(0,F+.72*K+(i+.5)*.3,pw*.86,.32,-.2,fl*(1-(i+.35)/sn),i?wood:wood);B(0,F+.2+.72*K,1.5*K,.55*K,fl,fl+.55*K,wood);pic(R.hako,0,F+.2+.72*K+.285*K,1.46*K,fl+.02,fl+.54*K)
  // 後ろの渡りと本殿
  if(rear>1.6){const bw=Math.min(w*.42,5),hb=Math.min(rear,Math.max(2.6,bw*.95)),v1=-F-rear+hb/2;if(rear-hb>.6){const l=rear-hb;B(0,-F-l/2,bw*.6,l+.3,-.8,h*.82,wt);B(0,-F-l/2,bw*.6+.1,l,fl,fl+.9,wood);for(const e of[1,-1])Q([[e*(bw*.3+.5),-F+.4,h*.82],[e*(bw*.3+.5),-F-l-.4,h*.82],[0,-F-l-.4,h*.82+.9*K],[0,-F+.4,h*.82+.9*K]],roofC)}
   B(0,v1,bw+.5,hb+.5,-1.2,.5,st);B(0,v1,bw-.1,hb-.1,.5,h*.98,wood);for(const e of[1,-1]){for(const q of[1,-1])B(e*bw/2,v1+q*hb/2,.2,.2,.4,h,dw);B(e*(bw/2),v1,.12,hb,h*.55,h*.6,dw)}roof(0,v1,bw+1.9*K,hb+1.9*K,h*.98,hb*.42+.6,roofC,.12,.2)
   const L=2*((bw+1.9*K)/2-(hb+1.9*K)/2*.11);for(let i=-1;i<=1;i++)B(i*L*.27,v1,.2,.85,h*.98+hb*.42+.75,h*.98+hb*.42+.98,dw);for(const e of[1,-1])for(const q of[1,-1]){const g=h*.98+hb*.42+.6,X=e*L*.47;Q([[X-.06,v1,g+.1],[X+.06,v1,g+.1],[X+.06,v1+q*.75,g+.95],[X-.06,v1+q*.75,g+.95]],dw)}}
  // 参道と、その左右
  const free=(u,v)=>v<pf+len&&k.free(...pt(u,v)),y1=(u,v)=>H(...pt(u,v))-y
  if(len>3){const v1=pf+Math.min(len,24);for(let v=pf+.9;v<v1;v+=1.6){const g=y1(0,v+.8);B(0,v+.75,2,1.5,g-.3,g+.075,(v*10|0)%3?st:sd)}
   const pr=(v,u,fn)=>{for(const e of[1,-1])if(free(e*u,v))fn(e*u,v,e)},g0=Math.min(3.4,pw/2+.9)
   if(len>4)pr(pf+2.2,g0,(u,v)=>{const g=y1(u,v),J=K*.95;B(u,v,.8*J,.8*J,g-.4,g+.24*J,st);B(u,v,.24*J,.24*J,g+.24*J,g+1.15*J,st);B(u,v,.66*J,.66*J,g+1.15*J,g+1.3*J,st);B(u,v,.4*J,.4*J,g+1.3*J,g+1.68*J,dw);for(const p of[1,-1])for(const q of[1,-1])B(u+p*.2*J,v+q*.2*J,.09*J,.09*J,g+1.3*J,g+1.68*J,st);for(let i=0;i<3;i++)B(u,v,(1.02-i*.32)*J,(1.02-i*.32)*J,g+(1.68+i*.1)*J,g+(1.79+i*.1)*J,st);B(u,v,.16*J,.16*J,g+1.98*J,g+2.2*J,st);solid(u,v,.4)})
   if(len>7&&w>7)pr(pf+5,g0+.5,(u,v,e)=>{const g=y1(u,v);B(u,v,1.15,1.35,g-.4,g+.3,sd);B(u,v,.85,1.05,g+.3,g+1.05,st);B(u,v,1,1.2,g+1.05,g+1.17,st);koma(u,v,g+1.17,-e);solid(u,v,.6)})
   // 鳥居
   const tv=pf+Math.min(len-1.2,21);if(!noT&&len>9&&free(2,tv)&&free(-2,tv))gate(0,tv,Math.min(4.4,2.6+w*.12),1)}
  function gate(u0,tv,tw,nm){{const G0=pt(0,tv);k.torii?.([...G0,a,tw]);const th=tw*.95+.5,g=H(...pt(0,tv))-y,n=8,rd=tw>6?.36:.17;for(const e of[1,-1]){for(let i=0;i<n;i++){const A=q=>[Math.cos(q*Math.PI*2/n)*rd,Math.sin(q*Math.PI*2/n)*rd],[p,q]=A(i),[P1,Q1]=A(i+1),b=e*tw/2,t=e*(tw/2-.13);Q([[b+p*1.1,tv+q*1.1,g-.6],[b+P1*1.1,tv+Q1*1.1,g-.6],[t+P1,tv+Q1,g+th],[t+p,tv+q,g+th]],st)}B(e*tw/2,tv,.62,.62,g-.5,g+.28,sd);solid(e*tw/2,tv,tw>6?.3:.14)}
     B(0,tv,tw+.9,.2,g+th-.95,g+th-.68,st);const M=8,X=tw/2+.95,Y=q=>.24*Math.abs(q)**2.4;for(const[lo,hi,dp]of[[0,.24,.17],[.24,.46,.26]])for(let i=0;i<M;i++){const q0=i/M*2-1,q1=(i+1)/M*2-1,A=[q0*X,g+th+lo+Y(q0)],E=[q1*X,g+th+lo+Y(q1)],o=hi-lo;for(const z of[dp,-dp])Q([[A[0],tv+z,A[1]],[E[0],tv+z,E[1]],[E[0],tv+z,E[1]+o],[A[0],tv+z,A[1]+o]],st);for(const q of[0,o])Q([[A[0],tv-dp,A[1]+q],[E[0],tv-dp,E[1]+q],[E[0],tv+dp,E[1]+q],[A[0],tv+dp,A[1]+q]],st);if(!i||i===M-1){const V=i?E:A;Q([[V[0],tv-dp,V[1]],[V[0],tv+dp,V[1]],[V[0],tv+dp,V[1]+o],[V[0],tv-dp,V[1]+o]],st)}}
     if(nm){B(0,tv,1.36,.12,g+th-.66,g+th-.08,dw);pic(nr,0,tv+.075,1.3,g+th-.63,g+th-.1)}}}
  ring()
  function solid(u,v,q){blk(pt(u-q,v),pt(u+q,v));blk(pt(u,v-q),pt(u,v+q))}
  function ring(){for(let i=0;i<poly.length;i++)blk(poly[i],poly[(i+1)%poly.length]);if(k.solid)k.solid(poly,y+4,y)}
  // 狛犬。e=参道の方を向く向き
  function koma(u,v,g,e){const ball=(du,dv,h,ru,rv,rh,C=st)=>{const A=7,L=5,V=(i,j)=>{const a=i/A*Math.PI*2,b=j/L*Math.PI-Math.PI/2,o=Math.cos(b);return[u+du+ru*o*Math.cos(a),v+dv+rv*o*Math.sin(a),g+h+rh*Math.sin(b)]};for(let i=0;i<A;i++)for(let j=0;j<L;j++)Q([V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)],C)}
   ball(0,-.22,.27,.24,.32,.27);ball(0,.02,.5,.21,.24,.38);ball(e*.05,.13,.92,.24,.25,.25);ball(e*.07,.36,.85,.14,.14,.12);ball(0,-.02,.84,.28,.2,.27,sd);for(const q of[1,-1]){ball(q*.13,.22,.24,.075,.09,.27);ball(q*.13,.32,.05,.09,.13,.06);ball(q*.19,-.16,.12,.11,.26,.13);ball(q*.17,.06,1.12,.06,.05,.09)}ball(0,-.5,.5,.13,.1,.32,sd)}
 }
}
