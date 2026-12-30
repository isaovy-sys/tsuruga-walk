import {mai} from './mai.js';
// 近くで見た時の細かい物：住宅の窓枠・雨どい・玄関・物干し、歩道の植樹ます・防護柵・標識、電柱の付属品、足元の草。
// 細かい物は100mごとにまとめ、近い分だけ映す（gbf の名前に |d| を入れると city.js が距離で消す）
import * as T from 'three';import {cv,tex,mobile,ultra} from './tex.js';import {breeze} from './trees.js';import {ine} from './tanbo.js';
const DC=100,fr=Math.fround,fc=v=>v-Math.floor(v);
// wallm.js の hs() と同じ計算。外壁の絵の窓と、立体の窓枠の位置を合わせる
const hs=(a,b,c)=>{let x=fc(fr(a*.1031+.017)),y=fc(fr(b*.1130+.017)),z=fc(fr(c*.0973+.017));const d=x*(z+31.32)+y*(y+31.32)+z*(x+31.32);x+=d;y+=d;z+=d;return fc((x+y)*z)};
const FR=[[.62,.62,.60],[.045,.04,.038],[.30,.30,.30]];
import {landBoundaries} from './meisho/land.js'
export function detail({S,H,scene,EM,obox,quad,gbf,lin,near,roadD,crossD,inB,inP,wx,images}){const soto=(x,z)=>Math.min(roadD(x,z),S.fuchiD(x,z))

 landBoundaries(S,H,mai.id)
 const key=(m,x,z)=>gbf(m+'|d|'+Math.floor(x/DC)+'|'+Math.floor(z/DC),x,z);
 const rng=(x,z)=>{let s=(Math.abs(Math.round(x*131+z*977))%2147483000)+1;for(let i=0;i<3;i++)s=s*16807%2147483647;return()=>(s=s*16807%2147483647)/2147483647};
 const WHITE=lin(226,226,220),STEEL=lin(150,156,158),DARK=lin(52,48,46),CONC=lin(168,165,156),GREEN=[.62,.8,.55];
 // ---- 看板と標識の絵
 const C0=cv(1024,512),g=C0.getContext('2d'),F='"Yu Gothic","Hiragino Sans",sans-serif';
 const cell=(i,f)=>{g.save();g.translate(i%8*128,(i>>3)*128);g.beginPath();g.rect(0,0,128,128);g.clip();g.textAlign='center';g.textBaseline='middle';f();g.restore()};
 const disc=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(64,64,r,0,7);g.fill()},T0=(s,x,y,h,c,w=118)=>{g.font=`900 ${h}px ${F}`;g.fillStyle=c;g.fillText(s,x,y,w)};
 for(const[i,s]of[[0,'40'],[1,'50'],[2,'30']])cell(i,()=>{disc(62,'#f4f4f0');disc(59,'#c8202a');disc(45,'#f4f4f0');T0(s,64,68,62,'#1d3f8f',76)});
 cell(3,()=>{disc(62,'#f4f4f0');disc(59,'#c8202a');disc(46,'#2350a0');g.strokeStyle='#c8202a';g.lineWidth=13;g.beginPath();g.moveTo(30,30);g.lineTo(98,98);g.stroke()});
 cell(4,()=>{const tri=(d,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(3+d*1.7,8+d);g.lineTo(125-d*1.7,8+d);g.lineTo(64,118-d*2);g.fill()};tri(0,'#f6f6f2');tri(3,'#c8202a');T0('止まれ',64,40,27,'#fff',72)});
 cell(5,()=>{g.fillStyle='#f4f4f0';g.beginPath();g.moveTo(64,2);g.lineTo(126,50);g.lineTo(126,126);g.lineTo(2,126);g.lineTo(2,50);g.fill();g.fillStyle='#2350a0';g.beginPath();g.moveTo(64,8);g.lineTo(121,52);g.lineTo(121,121);g.lineTo(7,121);g.lineTo(7,52);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(64,28);g.lineTo(108,112);g.lineTo(20,112);g.fill();g.strokeStyle='#17336b';g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(66,54,4,0,7);g.moveTo(65,66);g.lineTo(62,84);g.lineTo(76,104);g.moveTo(62,84);g.lineTo(48,104);g.moveTo(64,70);g.lineTo(80,82);g.stroke();for(let k=0;k<4;k++){g.fillStyle='#17336b';g.fillRect(30+k*19,107,11,5)}});
 cell(6,()=>{disc(62,'#f4f4f0');disc(58,'#c4161e');T0('消',64,40,36,'#fff');T0('火栓',64,82,34,'#fff')});
 [['#17539b','#fff','歯科','この先200m'],['#f3d21c','#1b1b1b','質','中央1丁目'],['#0f7a4c','#fff','整骨院','次の角 右'],['#fff','#b3202a','学習塾','生徒募集'],['#ece6d6','#273a7a','不動産','貸家あります'],['#7a1f3d','#fff','美容室','すぐそこ']].forEach(([b,c,s,t],i)=>cell(8+i,()=>{g.fillStyle=b;g.fillRect(24,0,80,128);[...s].forEach((q,k,a)=>T0(q,64,(k+.5)*92/a.length+2,Math.min(56,84/a.length),c));T0(t,64,112,14,c,74)}));
 [['#d8232a','#fff','営業中'],['#f2c818','#c01820','大売出'],['#1760ad','#fff','駐車場'],['#1f8a4a','#fff','地場産'],['#f4f1ea','#c2202c','おすすめ'],['#e46a14','#fff','ランチ']].forEach(([b,c,s],i)=>cell(16+i,()=>{g.fillStyle=b;g.fillRect(36,0,56,128);g.fillStyle=c;g.fillRect(36,0,56,3);g.fillRect(36,121,56,4);[...s].forEach((q,k,a)=>T0(q,64,(k+.5)*112/a.length+6,Math.min(44,104/a.length),c))}));
 // 24 誘導員の黄黒 25 番地札 26 インターホン 27 花 28 ポスター
 cell(24,()=>{g.fillStyle='#161616';g.fillRect(0,0,128,128);g.fillStyle='#e9b916';for(let k=-4;k<5;k++){g.beginPath();g.moveTo(k*42,128);g.lineTo(k*42+21,128);g.lineTo(k*42+149,0);g.lineTo(k*42+128,0);g.fill()}});
 cell(25,()=>{g.fillStyle='#1f6b42';g.fillRect(44,0,40,128);[...(mai.home?'福井市':'通学路')].forEach((q,k)=>T0(q,64,18+k*28,24,'#fff'));T0('3',64,104,24,'#fff')});
 cell(27,()=>{for(let i=0;i<150;i++){const a=i*2.4,r=Math.sqrt(i/150)*58;g.fillStyle=i%3?['#3c6a2c','#517f36','#2f5723'][i%5%3]:['#e85a8a','#f6d13a','#fff','#c93a4a','#a064c8'][i%5];g.beginPath();g.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,i%3?8:6.5,0,7);g.fill()}});
 cell(7,()=>disc(62,'#8f9698'));cell(28,()=>{g.fillStyle='#8f9698';g.beginPath();g.moveTo(3,8);g.lineTo(125,8);g.lineTo(64,118);g.fill()});
 const at=tex(C0,true,false);EM.sgn=wx(new T.MeshStandardMaterial({map:at,roughness:.5,alphaTest:.5}),.25,.2);
 EM.trim=EM.plain;const up=m=>{const p=m.onBeforeCompile,k=m.customProgramCacheKey()+'|up';m.onBeforeCompile=(s,r)=>{p.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')};m.customProgramCacheKey=()=>k;return m};
 EM.mir=new T.MeshStandardMaterial({color:0xc7d2dc,metalness:1,roughness:.04,envMapIntensity:1.2});
 const card=(x,y,z,nx,nz,w,h,i,cx=0,cw=1)=>{const b=key('sgn',x,z),tx=nz*w/2,tz=-nx*w/2,u0=(i%8+cx)/8+.002,u1=u0+cw/8-.004,v1=1-(i>>3)/4-.002,v0=v1-.246;b.q(b.v(x-tx,y-h/2,z-tz,nx,0,nz,u0,v0,[1,1,1]),b.v(x+tx,y-h/2,z+tz,nx,0,nz,u1,v0,[1,1,1]),b.v(x+tx,y+h/2,z+tz,nx,0,nz,u1,v1,[1,1,1]),b.v(x-tx,y+h/2,z-tz,nx,0,nz,u0,v1,[1,1,1]))};
 const post=(x,z,h,c=STEEL,w=.075)=>{const y=H(x,z);obox(key('plain',x,z),x,z,1,0,w,w,y-.1,y+h,c);return y};
 const bush=(x,z,u,v,w,d,y0,y1,c=GREEN)=>{const g=key('hedge',x,z),ring=(k,y,ny,q)=>{const r=[];for(let i=0;i<8;i++){const a=(i+.5)*.7854,cx=Math.sign(Math.cos(a))*Math.min(1,Math.abs(Math.cos(a))*1.25)*w/2*k,cz=Math.sign(Math.sin(a))*Math.min(1,Math.abs(Math.sin(a))*1.25)*d/2*k,nx=Math.cos(a)*(1-ny*.6),nz=Math.sin(a)*(1-ny*.6);r.push(g.v(x+u*cx-v*cz,y,z+v*cx+u*cz,u*nx-v*nz,ny,v*nx+u*nz,(i/8*(w+d)*2)/1.1,(y-y0+(1-k)*w)/1.1,c,q))}return r},h=y1-y0,L=[ring(.92,y0,.1,.55),ring(1.04,y0+h*.45,.25,.85),ring(.93,y0+h*.8,.7,1.05),ring(.6,y1,1,1.15)];for(let k=0;k<3;k++)for(let i=0;i<8;i++){const j=(i+1)%8;g.q(L[k][i],L[k][j],L[k+1][j],L[k+1][i])}const t=L[3];for(let i=1;i<7;i++)g.t(t[0],t[i],t[i+1])};
 // ---- 住宅
 // L=壁の一覧 [a,b,下,上,階数,絵の番号,間口の数,玄関の面か]
 function windows(L,sd,r){const k0=hs(sd,4,2)<.45?0:hs(sd,4,3)<.5?1:2,c=FR[k0],hood=r()<.42,hc=r()<.5?DARK:lin(190,186,176);
  for(const[a,b,y0,y1,f,of,N,dr,st]of L){if(!N)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,nx=v,nz=-u,sx=l/N/2.7,sy=(y1-y0)/f/2.75;
   for(let j=0;j<N;j++)for(let fl=0;fl<f;fl++){const lb=of+j,h=hs(lb*1.7+.5,fl*1.7+.5,sd*1.7+.5);let O=null,K=1;
    if((dr&&lb===32||st)&&!fl)continue;
    if([.27,.46,.5,.62,.68,.72,.76].some(q=>Math.abs(h-q)<.006))continue;
    if(!fl){if(h<.27)O=[.48,.32,2.2,2.34];else if(h<.5)O=[.5,1.12,2.18,2.24];else if(h<.68){O=[.95,1.4,1.72,2.14];K=2}else if(h<.76)O=[1.15,.75,1.52,2.2]}
    else if(h<.46)O=[.5,.92,2.18,2.08];else if(h<.62)O=[.95,1.2,1.75,2];else if(h<.72)O=[1.15,.7,1.52,2.05];
    if(!O)continue;const s=l-(j+(O[0]+O[2])/5.4)*l/N,w=(O[2]-O[0])*sx,lo=y0+(fl*2.75+O[1])*sy,hi=y0+(fl*2.75+O[3])*sy,X=a[0]+u*s,Z=a[1]+v*s,e=key('trim',X,Z);
    const bar=(ds,ww,d,A,B,q=c,bt=0)=>obox(e,X+u*ds+nx*d/2,Z+v*ds+nz*d/2,u,v,ww,d,A,B,q,bt);
    bar(0,w+.13,.115,lo-.075,lo-.005,c);bar(0,w+.1,.075,hi,hi+.055,c,1);bar(-w/2-.028,.055,.07,lo,hi);bar(w/2+.028,.055,.07,lo,hi);
    if(!fl&&h<.27){bar(0,w+.16,.2,hi+.03,hi+.3,c,1);bar(-w/2-.05,.05,.1,lo,hi);bar(w/2+.05,.05,.1,lo,hi)}
    else if(hood&&w>1)bar(0,w+.34,.42,hi+.12,hi+.17,hc,1);
    if(K===2)for(let q=-3;q<4;q++)bar(q*w/6.4,.018,.085,lo-.02,hi+.02,k0===1?DARK:STEEL)}}}
 function house({p,L,ya,top,sd,ty,o,hw,hd,cs,sn,ov,pt,ey,ry,rl,ox,oz,hip,rc}){const r=rng(p[0][0],p[0][1]),n=p.length;if(ty===0)windows(L,sd,r);
  // 基礎のコンクリート
  for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.7)continue;const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;obox(key('plain',a[0],a[1]),(a[0]+b[0])/2+v*.02,(a[1]+b[1])/2-u*.02,u,v,l+.04,.05,ya-.5,ya+.33,CONC)}
  if(!o)return;const W=(u,v)=>[ox+u*cs-v*sn,oz+u*sn+v*cs],gc=r()<.45?DARK:r()<.6?WHITE:lin(120,96,78),e=key('trim',ox,oz);
  for(const s of[1,-1]){const[x,z]=W(0,s*(hd+ov+.05));obox(e,x,z,cs,sn,2*(hw+ov),.11,ey-.15,ey-.05,gc,1);
   const t=s*(r()<.5?1:-1),[a,b]=W(t*(hw-.12),s*(hd+.06)),[c,d]=W(t*(hw-.12),s*(hd+ov/2));if(ty===0){const y=H(a,b);obox(e,a,b,cs,sn,.07,.07,y,ey-.42,gc);obox(e,c,d,-sn,cs,ov+.1,.06,ey-.46,ey-.4,gc)}
   if(hip){const[x,z]=W(s*(hw+ov+.05),0);obox(e,x,z,-sn,cs,2*(hd+ov),.11,ey-.15,ey-.05,gc,1)}
   // 雪止めの金具
   const m=[rc[0]*.55,rc[1]*.55,rc[2]*.55],q=hd+ov-.75,y=ey+.75*pt,lim=hip?hw-.7:hw+ov-.25;if(q>.6)for(let k=-Math.floor(lim/.62);k<=lim/.62;k++){const[x,z]=W(k*.62,s*q);obox(e,x,z,cs,sn,.2,.05,y-.02,y+.1,m)}}
  if(rl>.6){const[x,z]=W(0,0),c=[rc[0]*.8,rc[1]*.8,rc[2]*.8];obox(e,x,z,cs,sn,2*rl+.1,.34,ry-.1,ry+.09,c);obox(e,x,z,cs,sn,2*rl+.2,.17,ry+.09,ry+.19,c);if(ty===0)for(const s of[1,-1]){const[x,z]=W(s*(rl+.05),0);obox(e,x,z,cs,sn,.12,.44,ry-.18,ry+.27,c)}
   if(ty===0&&r()<.36){const[x,z]=W((r()-.5)*rl,.2),h=1.7+r()*.8,q=STEEL;obox(e,x,z,1,0,.035,.035,ry,ry+h,q);obox(e,x,z,.5,.87,1.3,.022,ry+h-.12,ry+h-.095,q);for(let k=0;k<7;k++)obox(e,x+(k-3)*.1,z+(k-3)*.174,-.87,.5,.2+k*.05,.014,ry+h-.115,ry+h-.1,q)}}
  if(ty===0){const c=S.cur()?.eave;c&&c.push([...W((r()<.5?1:-1)*hw*.8,(r()<.5?1:-1)*(hd+.1)),ey-.35])}}
 // 玄関先：踏み段、ひさしの柱、鉢植え、門柱
 function porch(a,s,u,v,l,ya,k){const nx=v,nz=-u,r=rng(a[0]+s,a[1]),P=(f,o)=>[a[0]+u*(s+f)+nx*o,a[1]+v*(s+f)+nz*o],[x,z]=P(0,.62),e=key('plain',x,z),y=H(x,z),tile=r()<.5?lin(150,128,112):lin(176,174,168);
  const put=(f,o,w,d,A,B,c,bt=0)=>{const q=P(f,o);obox(e,q[0],q[1],u,v,w,d,A,B,c,bt)};
  put(0,.6,1.9,1.2,y-.2,ya+.2,tile);if(soto(...P(0,1.5))>.3)put(0,1.36,1.5,.34,y-.2,Math.max(y,ya)+.1,tile);
  if(r()<.55)put(r()<.5?.92:-.92,1.12,.11,.11,ya+.1,ya+2.44,k);
  put(-.98,.05,.13,.09,ya+1.35,ya+1.6,DARK);put(-.98,.05,.09,.07,ya+1.95,ya+2.15,[2.2,1.9,1.4]);
  const pot=(f,o,w)=>{const q=P(f,o);if(soto(...q)<.25||Math.abs(f+s-l/2)>l/2+.4)return;const Y=H(...q);obox(e,q[0],q[1],u,v,w*.7,w*.7,Y,Y+w*.62,r()<.5?lin(150,84,58):lin(196,190,178));bush(q[0],q[1],u,v,w,w,Y+w*.55,Y+w*(1.3+r()*.9));if(r()<.6)for(const[X,Z]of[[nx,nz],[u,v]])card(q[0]+X*w*.5,Y+w*1.2,q[1]+Z*w*.5,X,Z,w*1.05,w*.8,27)};
  for(let i=0,m=r()*4|0;i<m;i++)pot((r()<.5?1:-1)*(1.35+i*.42),.3+r()*.15,.3+r()*.16);
  // 門柱（表札・ポスト・灯り）
  const q=P(-1.25,2.3+r()*.7);if(r()<.6&&soto(...q)>.45&&!inB(...q)){const Y=H(...q),c=r()<.5?lin(214,208,196):lin(120,112,104),b=key('blok',...q);obox(b,q[0],q[1],u,v,.95,.2,Y-.2,Y+1.42,c,0,1.6);const N=(f,A,B,w,d,cc)=>obox(e,q[0]+u*f+nx*.12,q[1]+v*f+nz*.12,u,v,w,d,Y+A,Y+B,cc);N(-.12,1.05,1.24,.34,.05,DARK);N(.24,.98,1.14,.09,.06,STEEL);N(-.1,.62,.88,.4,.09,r()<.4?lin(168,42,36):STEEL);N(.28,1.24,1.36,.12,.12,[2,1.75,1.3])}}
 // ベランダ：手すり、物干しざお、洗濯物
 function balcony(X,Z,u,v,w,ya){const nx=v,nz=-u,r=rng(X,Z),e=key('trim',X,Z),y=ya+3.82,put=(f,o,ww,d,A,B,c,bt=0)=>obox(e,X+u*f+nx*o,Z+v*f+nz*o,u,v,ww,d,A,B,c,bt);
  put(0,.42,w+.06,.08,y,y+.05,STEEL);put(0,.42,w,.045,y+.2,y+.25,STEEL,1);for(let k=0;k<=4;k++)put((k/4-.5)*(w-.06),.42,.04,.04,y,y+.2,STEEL);for(const s of[1,-1])put(s*(w/2-.02),0,.05,.86,y+.02,y+.07,STEEL);
  put(0,0,w-.1,.03,y+.72,y+.75,STEEL);for(const s of[1,-1])put(s*(w/2-.3),.2,.03,.45,y+.68,y+.71,STEEL),put(s*(w/2-.3),.42,.03,.03,y,y+.7,STEEL);
  if(r()<.5){let f=-w/2+.35;while(f<w/2-.4){const b=.3+r()*.4,h=.5+r()*.42;put(f+b/2,.0,b,.03,y+.72-h,y+.73,[WHITE,WHITE,lin(150,184,212),lin(222,170,176),lin(92,110,140),lin(228,212,150)][r()*6|0]);f+=b+.07}}}
 // ---- 歩道と道ばた
 const segAt=(x,z,ok)=>{let b=null,m=99;for(const s of S.rg.at(x,z)){if(!ok(s.r))continue;const[d,t]=near(s,x,z),k=d-s.r.w/2;if(k<m){m=k;b=[s,t]}}return b?[m,...b]:null};
 // 街路樹を縁石寄りへ動かし、植樹ますを付ける
 function tree(q,k){if(k>1)return q;const[x,z]=q,h=segAt(x,z,r=>r.c<=2&&!r.b);if(!h||h[0]<.7||h[0]>1.7)return q;const[d,s,t]=h,cx=s.a[0]+s.u*t,cz=s.a[1]+s.v*t,l=Math.hypot(x-cx,z-cz)||1,nx=(x-cx)/l,nz=(z-cz)/l,o=s.r.w/2+.98,X=cx+nx*o,Z=cz+nz*o;
  const y=H(X,Z),e=key('plain',X,Z),r=rng(X,Z),w=1.15,L=1.5,c=CONC;for(const f of[1,-1]){obox(e,X+s.u*f*L/2,Z+s.v*f*L/2,s.u,s.v,.1,w,y-.05,y+.13,c);obox(e,X+nx*f*w/2,Z+nz*f*w/2,s.u,s.v,L+.1,.1,y-.05,y+.13,c)}obox(e,X,Z,s.u,s.v,L-.1,w-.1,y-.05,y+.09,lin(84,66,50));
  if(hs(s.r.n?.length||3,Math.floor(cx/160),Math.floor(cz/160))<.62)for(const f of[1,-1]){bush(X+s.u*f*.44,Z+s.v*f*.44,s.u,s.v,.6,1,y+.06,y+.4+r()*.16)}return[X,Z]}
 // 歩道の防護柵と標識
 function*road(list){let n=0;for(const[r,i0,i1]of list){if(r.c>2||r.b||r.ramp||r.eight)continue;for(let i=i0;i<=i1;i++){const a=r.p[i-1],l=r.L[i]-r.L[i-1];if(l<4)continue;const u=(r.p[i][0]-a[0])/l,v=(r.p[i][1]-a[1])/l;if(++n%10===0)yield;
   for(let s=0;s+4<=l;s+=4)for(const sd of[1,-1]){const m=s+2,o=sd*(r.w/2+.42),x=a[0]+u*m-v*o,z=a[1]+v*m+u*o,q=r.L[i-1]+m,blk=Math.floor(q/44);if(hs(blk,sd+3,r.p[0][0]|0)>.42)continue;if(S.driveCut(x,z,u,v,r)<1||crossD(x,z,u,v,r)<6.5||S.zeb(x,z,5.5)||segAt(x,z,w=>w!==r)?.[0]<3.6||inB(x,z))continue;
     const e=key('plain',x,z),c=hs(r.p[0][0]|0,2,5)<.5?WHITE:lin(104,82,66);for(const[f,hh]of[[-1.96,.82],[0,.82]]){const X=x+u*f,Z=z+v*f,y=H(X,Z);obox(e,X,Z,u,v,.09,.09,y,y+hh,c)}const y=H(x,z);for(const yy of[.42,.7])obox(e,x,z,u,v,4,.055,y+yy,y+yy+.06,c,1)}
   for(let s=Math.max(8,70-(r.L[i-1]%140));s<l-8;s+=140)for(const sd of[1,-1]){const o=sd*(r.w/2+.4),x=a[0]+u*s-v*o,z=a[1]+v*s+u*o;if(crossD(x,z,u,v,r)<5||S.zeb(x,z,5)||inB(x,z))continue;const y=post(x,z,3),d=r.o?-1:sd,nx=u*d,nz=v*d;/* 左側通行：近づく車へ向ける */const k=r.c?0:1;for(const[f,h]of[[k,2.65],[3,2.02]]){card(x+nx*.06,y+h,z+nz*.06,nx,nz,.6,.6,f);card(x+nx*.05,y+h,z+nz*.05,-nx,-nz,.6,.6,7)}}}}}
 // 止まれの標識、カーブミラー
 function stops(dec){for(const[x,z,u,v,t,w]of dec){if(t!==1)continue;/* 停止線の左わき */for(const o of[1.9,2.4,3]){const X=x+u*2.4+v*o,Z=z+v*2.4-u*o;if(roadD(X,Z)<.25||inB(X,Z))continue;const y=post(X,Z,2.75,WHITE);card(X-u*.06,y+2.4,Z-v*.06,-u,-v,.8,.8,4);card(X-u*.05,y+2.4,Z-v*.05,u,v,.8,.8,28);break}
   if(hs(Math.abs(x|0),Math.abs(z|0),4)<.3)for(const o of[2.6,3.4]){const X=x+u*(w+7)-v*o,Z=z+v*(w+7)+u*o;if(roadD(X,Z)<.3||inB(X,Z))continue;const y=post(X,Z,3.1,lin(224,104,24),.09),a=Math.atan2(-u-v*.75,-v+u*.75),nx=Math.sin(a),nz=Math.cos(a),e=key('mir',X,Z),b=key('plain',X,Z),R=.4,c=[X+nx*.12,y+2.85,Z+nz*.12],id=[];const V=(g,rr,d,k,n=1,cc=[1,1,1])=>{const q=k/16*6.2832,cx=Math.cos(q)*rr,sy=Math.sin(q)*rr,nn=n*rr*.9,L=Math.hypot(1,nn);return g.v(c[0]+nz*cx+nx*d,c[1]+sy,c[2]-nx*cx+nz*d,(nx+nz*Math.cos(q)*nn)/L,Math.sin(q)*nn/L,(nz-nx*Math.cos(q)*nn)/L,0,0,cc)};const m=e.v(c[0]+nx*.07,c[1],c[2]+nz*.07,nx,0,nz,0,0,[1,1,1]);for(let k=0;k<=16;k++)id.push(V(e,R,0,k));for(let k=0;k<16;k++)e.t(m,id[k],id[k+1]);const og=lin(224,104,24);for(let k=0;k<16;k++)b.q(V(b,R,.01,k,0,og),V(b,R+.05,.02,k,0,og),V(b,R+.05,.02,k+1,0,og),V(b,R,.01,k+1,0,og));break}}}
 // 電柱：足元の黄黒、番地札、広告、変圧器の下の箱
 function pole(x,z,u,v,i,lamps){const y=H(x,z),e=key('plain',x,z),a=[[u,v],[-u,-v],[v,-u],[-v,u]],f=hs(Math.abs(x|0),Math.abs(z|0),2);for(const[nx,nz]of a)card(x+nx*.176,y+1,z+nz*.176,nx,nz,.35,1.2,24,.2,.35);card(x+u*.19,y+2.05,z+v*.19,u,v,.62,.55,25,.3,.4);
  if(f<.5)for(const s of[1,-1])card(x+u*.2*s,y+3.15,z+v*.2*s,u*s,v*s,.62,1.15,8+(f*1e4|0)%6,.18,.64);if(f>.35&&f<.6)for(const s of[1,-1])card(x+u*.02*s+v*.62,y+5,z+v*.02*s-u*.62,u*s,v*s,.78,1.25,8+(f*1e5|0)%6,.18,.64);
  {const h=i%2?null:segAt(x,z,r=>r.c<=7);if(h&&!lamps.some(q=>Math.hypot(q[0]-x,q[1]-z)<24)){const[,s,t]=h,cx=s.a[0]+s.u*t-x,cz=s.a[1]+s.v*t-z,l=Math.hypot(cx,cz)||1,a=cx/l,b=cz/l;obox(e,x+a*.45,z+b*.45,a,b,.7,.045,y+4.86,y+4.9,STEEL);obox(e,x+a*.85,z+b*.85,a,b,.46,.17,y+4.78,y+4.88,lin(214,218,220),1);S.cur().bl.push([x+a*1.1,z+b*1.1,y+4.74])}}
  for(let k=0;k<9;k++){const s=k%2?1:-1;obox(e,x+v*.21*s,z-u*.21*s,v,-u,.14,.02,y+3.9+k*.45,y+3.92+k*.45,STEEL)}}
 // 店先ののぼり旗
 function flags(ps){for(const[x,z,u,v,n]of ps){if(/会館|病院|学校|ビル|センター|マンション|公園|郵便|銀行|寺|神社/.test(n))continue;const q=hs(Math.abs(x|0),Math.abs(z|0),6)*6|0,c=S.cur().nobori||=[];for(const s of[-1,1])for(let k=0;k<3;k++){const f=s*(3.6+k*1.7),X=x-v*f,Z=z+u*f;if(roadD(X,Z)<.5||inB(X,Z))continue;const y=post(X,Z,2.7,WHITE,.03);for(const d of[1,-1])card(X-v*.3,y+1.75,Z+u*.3,u*d,v*d,1.28,1.7,16+(q+k%2)%6)}}}
 // 家のそばの車の屋根（カーポート）
 function carport(park,slots){for(const[x,z,a]of park){const r=rng(x,z);if(r()<.35||slots.some(s=>Math.hypot(s[0]-x,s[1]-z)<4))continue;const u=Math.cos(a),v=Math.sin(a),P=(f,o)=>[x+u*f-v*o,z+v*f+u*o];let ok=true,nb=false;for(const f of[-2.4,0,2.4])for(const o of[-1.3,1.3]){const q=P(f,o);if(roadD(...q)<.25||inB(...q))ok=false}for(const o of[-3.2,3.2])if(inB(...P(0,o)))nb=true;if(!ok||!nb)continue;const s=r()<.5?1:-1,e=key('plain',x,z),y=H(x,z),c=r()<.5?DARK:STEEL;
   for(const f of[-1.9,0,1.9]){const q=P(f,s*1.32);obox(e,q[0],q[1],u,v,.09,.09,y-.1,y+2.3,c);const b=P(f,0);obox(e,b[0],b[1],-v,u,2.75,.07,y+2.3,y+2.38,c,1)}const q=P(0,0);obox(e,q[0],q[1],u,v,5.1,2.8,y+2.4,y+2.43,[.20,.25,.29],1);for(const o of[-1.4,1.4]){const b=P(0,o);obox(e,b[0],b[1],u,v,5.15,.07,y+2.34,y+2.47,c,1)}}}
 // 家への引き込み線
 function drops(ln,poles,dk){const P=[];for(const L of poles)for(const q of L)P.push(q);for(const[x,z,y]of S.cur().eave){let b=null,m=24;for(const q of P){const d=Math.hypot(q[0]-x,q[1]-z);if(d<m&&d>2){m=d;b=q}}if(!b)continue;const y0=dk(b[0],b[1])+7.1;for(let k=0;k<4;k++)for(const t of[k/4,(k+1)/4])ln.push(b[0]+(x-b[0])*t,y0+(y-y0)*t-Math.sin(t*Math.PI)*.35,b[1]+(z-b[1])*t)}}
 // ---- 足元の草：いる場所のまわりだけ。航空写真の緑と、土手の傾きから生える所を決める
 const gt=cv(256,128),q=gt.getContext('2d');q.lineCap='round';for(let i=0;i<150;i++){const t=(i*.618)%1*2-1,x=128+t*46*((i*.37)%1),b=t*(74+(i*31%30)),h=(118-Math.abs(t)*58)*(.55+.45*((i*.271)%1)),v=.62+(i*17%60)/100;q.strokeStyle=`rgb(${(i%9?[156,172,92]:[196,180,110]).map(c=>Math.min(255,c*v)|0)})`;q.lineWidth=2.2+i%3*.7;q.beginPath();q.moveTo(x,130);q.quadraticCurveTo(x+b*.25,128-h*.7,x+b,128-h);q.stroke()}
 const gm=tex(gt,true,false);const blade=new T.BufferGeometry();{const p=[],n=[],u=[],ix=[];for(let k=0;k<3;k++){const a=k*1.047,c=Math.cos(a)*.5,s=Math.sin(a)*.5,b=k*4;p.push(-c,0,-s,c,0,s,c,1,s,-c,1,-s);for(let j=0;j<4;j++)n.push(0,1,0);u.push(0,0,1,0,1,1,0,1);ix.push(b,b+1,b+2,b,b+2,b+3)}blade.setAttribute('position',new T.Float32BufferAttribute(p,3));blade.setAttribute('normal',new T.Float32BufferAttribute(n,3));blade.setAttribute('uv',new T.Float32BufferAttribute(u,2));blade.setIndex(ix)}
 const gmat=up(wx(new T.MeshStandardMaterial({map:gm,alphaTest:.42,side:T.DoubleSide,roughness:.95,envMapIntensity:.45}),.8,.3)),MAX=mobile?2600:ultra?42000:6000,R0=mobile?17:ultra?46:26,GI=new T.InstancedMesh(blade,ultra?breeze(gmat,S):gmat,MAX);GI.frustumCulled=false;GI.receiveShadow=true;GI.count=0;GI.matrixAutoUpdate=false;scene.add(GI);
 const cells=new Map(),GS=6,m4=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),PV=new T.Vector3(),SV=new T.Vector3(),greens=images.walks.greens.map(w=>{const p=[];let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let j=0;j<w[1].length;j+=2){const x=w[1][j]/10,z=w[1][j+1]/10;p.push([x,z]);a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z)}return[p,a,b,c,d]});
 S.greenOf=(im,hz)=>{const c=cv(400,hz/2),e=c.getContext('2d',{willReadFrequently:true});e.drawImage(im,0,0,400,hz/2);const d=e.getImageData(0,0,400,hz/2).data,o=new Uint8Array(200*hz);for(let i=0;i<o.length;i++){const f=k=>Math.pow(d[i*4+k]/255,2.2),r=f(0),G=f(1),b=f(2);o[i]=G/Math.max(r,b,.004)>1.085&&(r+G+b)/3<.55?1:0}return o};
 function grow(ci,cj){const o=[],r=rng(ci*7.3+.1,cj*3.7+.2),sl0=[];for(const c of S.live.values())for(const q of c.slots||[])if(Math.abs(q[0]-(ci+.5)*GS)<6&&Math.abs(q[1]-(cj+.5)*GS)<6)sl0.push(q);for(let k=0;k<GS*GS*(ultra?8:4.4);k++){const x=(ci+r())*GS,z=(cj+r())*GS,s=r(),a=r()*6.3,w=r();/* 駅前広場は石だたみ */if(Math.abs(x+82)<58&&Math.abs(z+15)<77||Math.abs(x-23)<43&&Math.abs(z-88)<58)continue;const t=S.tiles.find(t=>x>=t.x0&&x<t.x0+800&&z>=t.z0&&z<t.z0+t.hz);if(!t)continue;const sl=Math.hypot(H(x+2,z)-H(x-2,z),H(x,z+2)-H(x,z-2))/4;const tq=S.ta?S.ta.at(x,z):0;if(tq>1.5)continue;let ku=false;if(S.ta?.nuru){const e=S.ta.nu(x,z);if(e&&e!==9&&(e!==3||s>.12))continue;ku=e===9}let ok=ku||tq>.2||sl>.17||t.gm&&t.gm[(z-t.z0>>1)*400+(x-t.x0>>1)];if(!ok&&greens.some(([p,a,b,c,d])=>x>a&&x<c&&z>b&&z<d&&inP(p,x,z)))ok=true;if(!ok||S.fuchiD(x,z)<.3||roadD(x,z)<.45||inB(x,z)||S.onDeck(x,z)||sl0.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.7))continue;let wet=false;for(const q of S.wg.at(x,z))if(inP(q.p,x,z)){wet=true;break}if(wet)continue;o.push(x,H(x,z)-.03,z,.26+s*.32,(sl>.17?.13:.075)+w*w*w*(sl>.17?.36:.17),a)}return o}
 let gx=1e9,gz=1e9,miss=false,gs=-1;
 const rice=S.ta&&!mobile?ine(S,scene,S.ta,up,wx,H):null;S.grass=(x,z)=>{rice?.(x,z);const mv=Math.hypot(x-gx,z-gz);if(mv<(ultra?3:1.5)&&!miss&&gs===S.se)return;gs=S.se;miss=false;const most=mv>40?999:7;gx=x;gz=z;if(S.se===3){GI.visible=false;return}GI.visible=true;gmat.color.setRGB(...(ultra?[[.46,.53,.36],[.34,.46,.28],[.78,.66,.44],[1,1,1]]:[[.60,.76,.50],[.44,.66,.38],[.92,.78,.50],[1,1,1]])[S.se]);
  const ci=Math.floor(x/GS),cj=Math.floor(z/GS),n=Math.ceil(R0/GS);let made=0;const L=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)L.push([i*i+j*j,ci+i,cj+j]);L.sort((a,b)=>a[0]-b[0]);let k=0;
  for(const[,i,j]of L){const id=i*8192+j;let c=cells.get(id);if(!c){if(made>=most){miss=true;continue}c=grow(i,j);cells.set(id,c);made++}for(let q=0;q<c.length&&k<MAX;q+=6){const d=Math.hypot(c[q]-x,c[q+2]-z);if(d>R0)continue;const f=Math.min(1,(R0-d)/5);PV.set(c[q],c[q+1],c[q+2]);SV.set(c[q+3],c[q+4]*f,c[q+3]);GI.setMatrixAt(k++,m4.compose(PV,Q.setFromAxisAngle(Y,c[q+5]),SV))}}
  GI.count=k;GI.instanceMatrix.needsUpdate=true;if(cells.size>(ultra?1600:700))cells.clear()};
 S.grassReset=(x0,z0,s)=>{for(const k of cells.keys()){const i=Math.floor((k+4096)/8192),j=k-i*8192,x=i*GS,z=j*GS;if(x>=x0-GS&&x<x0+s&&z>=z0-GS&&z<z0+s)cells.delete(k)}miss=true};
 return{up,house,porch,balcony,tree,road,stops,pole,flags,carport,drops}
}
