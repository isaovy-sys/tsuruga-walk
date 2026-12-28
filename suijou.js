// 水の上の動きと水しぶき。車の下の6点で波の高さを受け、浮く・傾く・波を飛び出す・着水するを計算する
import * as T from 'three'
import {mobile} from './tex.js'
import {SKY} from './wallm.js'
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)},rnd=(a=1,b=0)=>b+(a-b)*Math.random()
// 浮く点：[右, 後ろ]
const PT=[[-1.15,-2.5],[1.15,-2.5],[-1.2,-.1],[1.2,-.1],[-1.15,2.3],[1.15,2.3]],DR=.35,KB=28
export function suijou({S,scene,snd}){
 const N=mobile?1100:4600,g=new T.BufferGeometry(),A=new Float32Array(N*3),V=new Float32Array(N*3),K=new Float32Array(N*4).fill(0),at=[[A,3],[V,3],[K,4]].map(([a,n])=>new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage))
 for(let i=0;i<N;i++)K[i*4]=-99
 g.setAttribute('position',at[0]);g.setAttribute('v',at[1]);g.setAttribute('k',at[2])
 // しぶきの絵：左＝粒の集まり、右＝霧
 const cv=document.createElement('canvas');cv.width=256;cv.height=128;{const c=cv.getContext('2d');let q=7;const R=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<520;i++){const r=Math.sqrt(R())*56,a=R()*6.283,s=(1.15-r/62)*(.9+R()*R()*5),x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,h=c.createRadialGradient(x,y,0,x,y,s);h.addColorStop(0,'rgba(255,255,255,'+(.35+.6*R())+')');h.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=h;c.fillRect(x-s,y-s,s*2,s*2)}for(let i=0;i<34;i++){const r=Math.sqrt(R())*34,a=R()*6.283,s=16+R()*13,x=192+Math.cos(a)*r,y=64+Math.sin(a)*r,h=c.createRadialGradient(x,y,0,x,y,s);h.addColorStop(0,'rgba(255,255,255,.16)');h.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=h;c.fillRect(x-s,y-s,s*2,s*2)}}
 const tx=new T.CanvasTexture(cv),U={t:{value:0},px:{value:900},m:{value:tx},c:{value:new T.Color(1,1,1)}}
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`attribute vec3 v;attribute vec4 k;uniform float t,px;varying vec4 q;
  void main(){float a=t-k.x,L=k.y,mist=step(2.,k.z),s=k.z-mist*2.;if(a<0.||a>L){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;q=vec4(0.);return;}
  float d=mix(.75,2.1,mist),e=(1.-exp(-d*a))/d;vec3 p=position+vec3(v.x*e,v.y*mix(a,e,mist)-mix(4.9,.5,mist)*a*a,v.z*e);float u=a/L;
  vec4 w=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*w;float z=max(.4,-w.z);gl_PointSize=min(px*s*(1.+mix(1.5,2.4,mist)*sqrt(u))/z,px*.24);
  float al=k.w*smoothstep(0.,.06,u)*(1.-u)*smoothstep(1.2,4.,z)*smoothstep(-.75,-.05,p.y-position.y);q=vec4(al,mist,fract(k.x*7.31+position.x)*6.283,0.);}`,
  fragmentShader:`varying vec4 q;uniform sampler2D m;uniform vec3 c;void main(){vec2 u=gl_PointCoord-.5;float s=sin(q.z),o=cos(q.z);u=mat2(o,s,-s,o)*u;if(max(abs(u.x),abs(u.y))>.495)discard;float a=texture2D(m,vec2((u.x+.5+q.y)*.5,u.y+.5)).a*q.x;if(a<.004)discard;gl_FragColor=vec4(c,a);}`})
 const pts=new T.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=4;pts.visible=false;scene.add(pts);const sz=new T.Vector2();pts.onBeforeRender=r=>{U.px.value=r.getDrawingBufferSize(sz).y}
 let j=0,from=-1,now=0,live=0
 // 大きさ s、mist＝霧
 const put=(x,y,z,vx,vy,vz,life,s,al,mist=0,ago=0)=>{A[j*3]=x;A[j*3+1]=y;A[j*3+2]=z;V[j*3]=vx;V[j*3+1]=vy;V[j*3+2]=vz;K[j*4]=now-ago;K[j*4+1]=life;K[j*4+2]=s+mist*2;K[j*4+3]=al;if(from<0)from=j;j=(j+1)%N;live=Math.max(live,now+life)}
 let full=false;pts.onAfterRender=()=>{full=false};const flush=()=>{if(from<0)return;if(at[0].updateRanges.length>90)full=true;for(const a of at){if(full)a.clearUpdateRanges();else if(j>from)a.addUpdateRange(from*a.itemSize,(j-from)*a.itemSize);else a.clearUpdateRanges();a.needsUpdate=true}if(j<=from)full=true;from=-1}
 // 水をたたく音
 let nb=null;const zabun=k=>{const C=snd?.ctx,o=snd?.out;if(!C||!o||C.state!=='running')return;if(!nb){nb=C.createBuffer(1,C.sampleRate*1.6,C.sampleRate);const d=nb.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=l*.9+w*.1;d[i]=l*1.8+w*.35}}const t=C.currentTime,play=(type,f0,f1,v,at,de)=>{const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=nb;s.playbackRate.value=.85+Math.random()*.3;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+de);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+de);s.connect(f);f.connect(g);g.connect(o);s.start(t,Math.random()*.3);s.stop(t+de+.05)};play('lowpass',420,110,.75*k+.02,.012,.38+.25*k);play('bandpass',2300,900,.34*k+.01,.05,.6+.7*k)}
 const B={on:false,vy:0,wp:0,wr:0,vs:0,s:PT.map(()=>0),air:0,hit:0,rest:0,acc:0,e:0,r:0,said:0};
 // 波の高さと坂。川と湖では、その場所の水面の高さ（kawa.js）
 const nm=(x,z,t)=>{const k=S.kawa?.y(x,z);return k!=null?[k+S.kawa.yure(x,z,t),0,0]:S.nami?S.nami.at(x,z,t):[0,0,0]},wave=(x,z,t)=>nm(x,z,t)[0]
 const burst=(st,k,m)=>{const c=Math.cos(st.yaw),n=Math.sin(st.yaw),q=Math.round((mobile?70:300)*Math.min(1.5,k));for(let i=0;i<q;i++){const a=rnd(6.283),u=Math.cos(a)*1.35,v=Math.sin(a)*2.7,o=rnd(5.5,1.6)*(.6+k*.7),mist=Math.random()<.14?1:0,du=Math.cos(a)*o,dv=Math.sin(a)*o*.8;put(st.x+u*c+v*n,m+.05,st.z-u*n+v*c,du*c+dv*n+st.vx*.4,rnd(6.4,1.5)*(.45+k*.65),-du*n+dv*c+st.vz*.4,rnd(1.7,.8),mist?rnd(1.6,.8):rnd(.62,.16),mist?.2:rnd(.95,.5),mist,rnd(.05))}S.nami?.ring(st.x,st.z,3.6+k*3.4,Math.min(1,.55+k*.5),now)}
 return{B,put,burst,
  dust(x,y,z,k,v){now=S.riverTime.value;for(let i=0;i<(mobile?7:26)*k;i++){const a=rnd(6.283),o=rnd(3.4,.8)*k;put(x+Math.cos(a)*.5,y,z+Math.sin(a)*.5,Math.cos(a)*o+v[0]*.12,rnd(1.5,.3)*k,Math.sin(a)*o+v[1]*.12,rnd(1.3,.6),rnd(1.5,.6),.10,1)}flush()},
  tick(){now=U.t.value=S.riverTime.value;pts.visible=now<live;if(from>=0)flush()},
  stop(){B.on=false;S.nami?.trail(0,0,0,0,now)},
  // 水の上の1コマ。lock＝変形中（止まろうとする）。clear(x,z)＝車が居られる水か
  step(st,dt,i,lock,clear,say){
   const t=S.riverTime.value+dt,speed0=Math.abs(st.boatSpeed),c0=Math.cos(st.yaw),n0=Math.sin(st.yaw)
   if(!B.on){Object.assign(B,{on:true,vy:cl(st.vy||0,-5,0),wp:0,wr:0,vs:0,air:0,acc:0,e:0,r:0});st.y=Math.max(st.y,wave(st.x,st.z,t)-.1)}
   const wet=cl(PT.reduce((a,p,k)=>a+cl(B.s[k]/DR,0,1),0)/6*1.6,0,1),grip=.2+.8*wet
   // 向き：速いほど大きく回る。水から浮いている間はほとんど効かない
   st.yr+=((-i.x*(1.12-speed0*.012)*(lock?0:1)*(st.boatSpeed<-.5?-1:1)*(.35+.65*sm(0,5,speed0)))-st.yr)*Math.min(1,dt*3*grip);const a=st.yr*dt;st.yaw+=a
   {const v=st.boatSpeed,c=Math.cos(a),s=Math.sin(a);st.boatSpeed=v*c-B.vs*s;B.vs=v*s+B.vs*c}
   const lose=B.vs*Math.min(1,dt*(2.1+st.foil*.9)*grip);B.vs-=lose
   const f=[-Math.sin(st.yaw),-Math.cos(st.yaw)],r=[-f[1],f[0]],dir=Math.sign(st.boatSpeed)||1
   let target=lock?0:Math.sign(i.f)*Math.abs(i.f)**1.35*(i.f>0?41.67:6);if(i.asa)target=cl(target,-6,15);const br=lock?6.5:14,range=speed0*speed0/(2*br)+4;for(let d=2;d<=range;d+=2)if(!clear(st.x+f[0]*d*dir,st.z+f[1]*d*dir)){target=i.kawa?Math.sign(target)*Math.min(Math.abs(target),Math.max(6.5,Math.sqrt(2*br*Math.max(0,d-3))*.95)):0;break}
   if(i.f<-.05&&st.boatSpeed>.6)st.tome=.45;else if(st.tome>0)st.tome-=dt;if(st.tome>0)target=0;const v0=st.boatSpeed,off=Math.abs(target)<.1&&!lock&&i.f>-.1;st.boatSpeed+=cl(target-v0,-dt*(off?1.5+speed0*.11:i.f<0?4+br*-i.f:br)*1,dt*(v0<0?br:9.5-speed0*.09))*grip
   const w0=nm(st.x,st.z,t);st.boatSpeed-=(w0[1]*f[0]+w0[2]*f[1])*3.2*wet*dt
   B.acc+=((st.boatSpeed-v0)/Math.max(dt,.004)-B.acc)*Math.min(1,dt*5)
   // 進む。浅瀬や岸では、すべれる向きへ流してから跳ね返す
   const ox=st.x,oz=st.z;let vx=f[0]*st.boatSpeed+r[0]*B.vs+w0[1]*-.55,vz=f[1]*st.boatSpeed+r[1]*B.vs+w0[2]*-.55;const b=i.box,free=(x,z)=>clear(x,z)&&!(b&&(x<b[0]||z<b[1]||x>b[2]||z>b[3]))
   if(!free(ox+vx*dt,oz+vz*dt)){const k=Math.hypot(vx,vz);if(k>3){if(now-B.said>4){B.said=now;const hs=i.kawa&&S.onDeck(ox+vx*.2+f[0]*2*dir,oz+vz*.2+f[1]*2*dir);say?.(hs?'橋が低くて通れません':'岸です',hs?'飛行モードで越えられます':i.kawa?'低い岸からは上がれます。高い岸は飛行モードで':'なだらかな浜から上がるか、飛行モードへ')}if(k>7){i.hit?.(k*.4);burst(st,Math.min(.7,k*.03),w0[0]);zabun(.5)}}let ok=false;if(i.kawa)for(const a of[.3,-.3,.6,-.6,.9,-.9,1.2,-1.2]){const c=Math.cos(a),n=Math.sin(a),X=(vx*c-vz*n)*c,Z=(vx*n+vz*c)*c;if(free(ox+X*dt,oz+Z*dt)){vx=X;vz=Z;ok=true;break}}/* 川岸にそって流れる */if(ok);else if(free(ox+vx*dt,oz))vz=0;else if(free(ox,oz+vz*dt))vx=0;else{vx*=-.25;vz*=-.25;if(!free(ox+vx*dt,oz+vz*dt))vx=vz=0}st.boatSpeed=vx*f[0]+vz*f[1];B.vs=vx*r[0]+vz*r[1]}
   st.x+=vx*dt;st.z+=vz*dt;st.vx=vx;st.vz=vz
   const V=Math.hypot(vx,vz);{const u=sm(13,23,Math.abs(st.boatSpeed));st.foil+=(u-st.foil)*Math.min(1,dt*3)}
   // 浮き沈みと傾き
   const c=Math.cos(st.yaw),n=Math.sin(st.yaw),soft=1-.12*st.foil,mz=S.kawa?.y(st.x,st.z)??0/* 川と湖の水面の高さ（波だけを弱める） */,plan=.10*sm(4,14,V)*(1-st.foil),lift=st.foil*.63+plan+.018,h0=PT.map(([u,v])=>mz+(wave(ox+u*c0+v*n0,oz-u*n0+v*c0,t-dt)-mz)*soft),h1=PT.map(([u,v])=>mz+(wave(st.x+u*c+v*n,st.z-u*n+v*c,t)-mz)*soft),wv=h1.map((h,k)=>cl((h-h0[k])/dt,-7,7))
   const pT=cl(B.acc*.011,-.06,.10)+.055*sm(2,9,V)*(1-.75*st.foil),rT=st.yr*cl(V*.013,0,.34)-B.vs*.006
   const ns=Math.max(1,Math.ceil(dt/.008)),q=dt/ns;let slam=0
   for(let s=1;s<=ns;s++){let F=0,P=0,R=0;for(let k=0;k<6;k++){const[u,v]=PT[k],y=st.y-lift+u*(st.rol-rT)-v*(st.pit-pT),h=h0[k]+(h1[k]-h0[k])*s/ns,d=h+DR-y;if(d>0){const rv=B.vy+u*B.wr-v*B.wp-wv[k]*.8;if(B.s[k]<=0&&rv<-1.4)slam=Math.max(slam,-rv);const a=Math.max(-1.5,KB*Math.min(d,1.3)-rv*(4.6-.9*st.foil));F+=a;P-=a*v;R+=a*u}B.s[k]=d}
    B.vy+=(F/6-G)*q;B.wp+=(P/6/3.3-B.wp*.9)*q;B.wr+=(R/6/1.15-B.wr*.9)*q
    const air=B.s.every(d=>d<=0);if(air){B.air+=q;B.wp-=B.wp*q*1.2+st.pit*q*2.2;B.wr-=B.wr*q*1.2+st.rol*q*2.4}st.y+=B.vy*q;st.pit=cl(st.pit+B.wp*q,-.5,.5);st.rol=cl(st.rol+B.wr*q,-.6,.6)}
   if(slam&&now-B.hit>.18){const k=cl((slam-1.2)/5.5,0,1.4);B.hit=now;if(k>.08){burst(st,k*.9,h1[0]);zabun(cl(k*.9,.08,1));if(k>.3)i.hit?.(k*9);st.boatSpeed*=1-.07*k}}
   if(B.s.some(d=>d>0))B.air=0;B.wet=wet;B.h=h1;B.wv=wv;st.agl=Math.max(0,B.air?st.y-h1[2]:0)},
  // しぶき・霧・航跡。水の上でも、低く飛んでいる時でも毎コマ呼ぶ
  fx(st,dt,sea){now=U.t.value=S.riverTime.value+dt;const V=Math.hypot(st.vx,st.vz),c=Math.cos(st.yaw),n=Math.sin(st.yaw),f=[-n,-c],r=[c,-n],Q=mobile?.26:1,W=(u,v)=>[st.x+u*c+v*n,st.z-u*n+v*c]
   if(!st.water&&B.on){B.on=false;S.nami?.trail(st.x,st.z,st.yaw,0,now)}
   if(st.splash>0){const k=cl(st.splash/130,.2,1);burst(st,k,wave(st.x,st.z,now));zabun(.9*k);st.splash=0}
   if(st.water&&B.on&&B.h){const wet=B.wet,p=sm(1.2,22,V),hull=1-.38*st.foil,[tx,tz]=W(0,2.5),m=(B.h[4]+B.h[5])/2;S.nami?.trail(tx,tz,st.yaw,wet>.15?Math.max(V,.31*(V>.25)):0,now)
    // 船首の左右に開く水の幕
    for(const s of[-1,1]){const k=s<0?0:1,sub=cl(B.s[k]/DR,0,2),dig=Math.max(0,B.wv[k]-B.vy),turn=1+Math.max(0,s*B.vs)*.16;B.e+=Q*dt*hull*sub*(26*sm(.8,4,V)+430*p)*turn*(1+dig*.35);while(B.e>1){B.e--;const ago=rnd(dt),v=-2.2+p*1.7+rnd(.9,-.3),[x,z]=W(s*1.2,v),o=s*(1.1+V*rnd(.27,.06))*turn,up=rnd(1,.25)*(.9+V*.13+dig*.5),fw=V*rnd(.8,.4),mist=Math.random()<.2?1:0;put(x-st.vx*ago,B.h[k]+.04,z-st.vz*ago,f[0]*fw+r[0]*o,up,f[1]*fw+r[1]*o,rnd(1.2,.5),mist?rnd(1.7,.8):rnd(.75,.25)*(1+p*.5),mist?.2:rnd(.9,.45),mist,ago)}}
    // ジェットの後ろに立つ水柱
    B.r+=Q*dt*wet*(40*sm(.5,3,V)+780*p*p+240*p);while(B.r>1){B.r--;const s=Math.random()<.5?-1:1,ago=rnd(dt),[x,z]=W(s*1.22+rnd(.12,-.12),2.65),q=Math.random(),up=(1+V*.225*q)*rnd(1.1,.75),bk=V*rnd(.62,.12)-rnd(4),o=rnd(1.2,-1.2)*(.5+p),mist=Math.random()<.2?1:0;put(x-st.vx*ago,m+.05,z-st.vz*ago,f[0]*bk+r[0]*o,up,f[1]*bk+r[1]*o,rnd(1.7,.7),mist?rnd(2.6,1.1):rnd(.95,.3)*(1+p*.5),mist?.2:rnd(.9,.45),mist,ago)}
   }else if(sea&&!st.water&&st.y-(S.kawa?.y(st.x,st.z)??0)<15&&st.rpm>.45){const sy=Math.max(0,st.y-(S.kawa?.y(st.x,st.z)??0));// ローターの風が海面をたたく
    const h=cl(1-sy/15,0,1)*cl((st.rpm-.45)/.4,0,1);B.e+=Q*dt*h*230;while(B.e>1){B.e--;const a=rnd(6.283),d=rnd(5.2,2.6)+sy*.12,o=rnd(9.5,4)*h,mist=Math.random()<.45?1:0,x=st.x+Math.cos(a)*d,z=st.z+Math.sin(a)*d;put(x,wave(x,z,now)+.05,z,Math.cos(a)*o+st.vx*.2,rnd(2.2,.4)*(mist?1.3:1),Math.sin(a)*o+st.vz*.2,rnd(1.7,.7),mist?rnd(2.3,1):rnd(.34,.1),mist?.13*h:rnd(.6,.2)*h,mist)}
    B.rest-=dt;if(B.rest<0){B.rest=.42;S.nami?.ring(st.x,st.z,6.5+sy*.2,.42*h,now,.12)}}
   const nt=S.WU.night.value,hc=SKY.hor.value,mx=Math.max(hc.r,hc.g,hc.b,.001);U.c.value.setRGB(.62+.3*hc.r/mx,.62+.3*hc.g/mx,.62+.3*hc.b/mx).multiplyScalar(1-.86*nt);pts.visible=now<live;flush()}}
}
const G=9.81
