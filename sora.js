// ヘリコプター。どこでも呼べて、広い所ならどこにでも降りられる。形は小型の双発機（救急や報道で使う大きさ）を手で組んだ物
import {suijou} from './suijou.js'
import * as T from 'three'
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mixf=(a,b,t)=>a+(b-a)*t
export const TOP=300/3.6,BOOST=430/3.6
// 胴体の断面：[前後の位置, 半分の幅, 上の高さ, 下の高さ, 角ばり]。前がマイナス
const BODY=[[-3.32,.05,1.02,.92,2],[-3.24,.30,1.20,.74,2.1],[-3.05,.52,1.36,.60,2.2],[-2.7,.72,1.60,.50,2.4],[-2.2,.86,1.96,.45,2.6],[-1.6,.94,2.26,.43,2.8],[-.9,.97,2.42,.42,3],[0,.98,2.47,.42,3.1],[.9,.97,2.46,.43,3],[1.7,.90,2.42,.54,2.8],[2.4,.70,2.34,.86,2.6],[3.0,.42,2.22,1.24,2.4],[3.7,.27,2.12,1.50,2.2],[5.0,.205,2.06,1.62,2],[6.4,.165,2.04,1.70,2],[7.1,.13,2.03,1.74,2]]
// エンジンとローターの付け根のふくらみ
const COWL=[[-1.35,.10,2.36,2.2,2],[-1.05,.42,2.62,2.1,2.4],[-.4,.60,2.86,2.1,2.8],[.6,.62,2.92,2.1,2.8],[1.5,.56,2.86,2.1,2.6],[2.2,.36,2.62,2.1,2.3],[2.9,.12,2.36,2.1,2]]
function loft(S,n=44,sub=6){const p=[],uv=[],ix=[],R=[];const cat=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<S.length-1;i++)for(let k=0;k<sub;k++){const t=k/sub,g=j=>cat(S[Math.max(0,i-1)][j],S[i][j],S[i+1][j],S[Math.min(S.length-1,i+2)][j],t);R.push([mixf(S[i][0],S[i+1][0],t),Math.max(.01,g(1)),g(2),g(3),g(4)])}R.push(S.at(-1))
 for(const[z,w,a,b,e]of R){const y=(a+b)/2,h=(a-b)/2;for(let j=0;j<=n;j++){const q=j/n*Math.PI*2,c=Math.cos(q),s=Math.sin(q);p.push(w*Math.sign(c)*Math.abs(c)**(2/e),y+h*Math.sign(s)*Math.abs(s)**(2/e),z);uv.push(j/n,z)}}
 for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;ix.push(a,a+1,b,a+1,b+1,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<R.length;i++){const a=i*(n+1),b=a+n,v=[0,1,2].map(k=>(N.array[a*3+k]+N.array[b*3+k])/2),l=Math.hypot(...v)||1;for(const q of[a,b])N.setXYZ(q,v[0]/l,v[1]/l,v[2]/l)}return g}
export function heli({S,P,scene,wet,cam,say,snd,hud}){
 const G=new T.Group(),me=new T.Group();G.add(me);G.visible=false;G.rotation.order='YXZ';scene.add(G)
 const paint=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.24,metalness:.1,clearcoat:.8,clearcoatRoughness:.08,side:T.DoubleSide,envMapIntensity:.7})
 // 窓・扉のすき間・塗り分けは、形の上に式で描く（どれだけ近づいても、にじまない）
 paint.onBeforeCompile=s=>{s.vertexShader='varying vec3 hP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhP=position;');s.fragmentShader='varying vec3 hP;float hBox(vec2 p,vec2 a,vec2 b,float r){vec2 c=(a+b)*.5,h=(b-a)*.5-r;vec2 q=abs(p-c)-h;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}float hG;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec2 p=vec2(hP.z,hP.y);float ax=abs(hP.x),aa=max(fwidth(p.x),fwidth(p.y))*1.2+.002;float body=step(hP.z,1.9);
  float ws=max(p.x+1.72-(p.y-1.3)*.42,1.02+smoothstep(-3.3,-1.9,p.x)*.10-p.y);ws=max(ws,.035-ax);
  float d1=hBox(vec2(p.x-(p.y-1.3)*.2,p.y),vec2(-1.62,1.16),vec2(-.72,2.12),.12),d2=hBox(p,vec2(-.50,1.22),vec2(.52,2.12),.13),d3=hBox(p,vec2(.72,1.28),vec2(1.42,2.08),.16);float sideK=smoothstep(.55,.62,ax);
  float ch=max(max(p.x+2.25,-2.98-p.x),max(p.y-.86,ax-.42));ch=max(ch,.05-ax);
  float w=min(ws,min(ch,min(d1,min(d2,d3))+(1.-sideK)*9.));hG=(1.-smoothstep(-aa,aa,w))*body*step(p.y,2.3);
  float wave=1.02+.18*smoothstep(-3.,3.,p.x)+.62*smoothstep(1.2,6.,p.x);vec3 red=vec3(.52,.015,.02),navy=vec3(.012,.035,.13);
  vec3 c=vec3(.86,.87,.88);c=mix(c,navy,smoothstep(aa,-aa,p.y-wave+.10));c=mix(c,red,smoothstep(aa,-aa,abs(p.y-wave)-.055));
  float door=min(abs(hBox(p,vec2(-1.72,.62),vec2(-.62,2.24),.12)),abs(hBox(p,vec2(-.60,.62),vec2(.62,2.24),.12)))+(1.-sideK)*9.;c*=mix(.42,1.,smoothstep(.004,.010+aa,door));
  float fr=smoothstep(.045+aa,.045,w)*(1.-hG)*body*step(p.y,2.3);c=mix(c,vec3(.02),fr*.9);diffuseColor.rgb=mix(c,vec3(.012,.018,.022),hG);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.04,hG);')}
 const dark=new T.MeshStandardMaterial({color:0x1b1d20,roughness:.55,metalness:.4}),metal=new T.MeshStandardMaterial({color:0x9a9ea4,roughness:.32,metalness:.85}),white=new T.MeshPhysicalMaterial({color:0xdfe1e3,roughness:.26,clearcoat:.7}),red=new T.MeshPhysicalMaterial({color:0xa30d12,roughness:.28,clearcoat:.7}),navy=new T.MeshPhysicalMaterial({color:0x0d1f45,roughness:.28,clearcoat:.7})
 const add=(g,m,x=0,y=0,z=0,o=me)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;o.add(q);return q}
 const body=add(loft(BODY),paint);const cw=loft(COWL,32,5);add(cw,white)
 for(const s of[-1,1]){// 空気の取り入れ口、排気管、水平尾翼、足
  const a=add(new T.CylinderGeometry(.15,.19,.34,20,1,true),dark,s*.40,2.62,-.72);a.rotation.x=Math.PI/2;dark.side=T.DoubleSide;const b=add(new T.CylinderGeometry(.15,.13,.62,18,1,true),metal,s*.42,2.66,2.0);b.rotation.set(Math.PI/2-.22,0,s*.42)
  const h=add(new T.BoxGeometry(1.05,.055,.44),navy,s*.62,1.98,5.75);h.rotation.z=s*.02;add(new T.BoxGeometry(.05,.62,.62),red,s*1.15,2.02,5.82).rotation.x=.12
  const tb=(pts,r,m)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),40,r,10),m);tb([[s*1.08,.34,-2.55],[s*1.1,.12,-2.3],[s*1.1,.055,-1.95],[s*1.1,.055,0],[s*1.1,.055,1.35],[s*1.1,.06,1.6]],.052,metal);for(const z of[-1.35,.95])tb([[s*1.1,.07,z],[s*1.06,.3,z],[s*.82,.52,z],[0,.58,z]],.042,metal);add(new T.BoxGeometry(.24,.035,1.5),dark,s*1.0,.36,-.3)}
 // 尾の丸い囲いと、中で回る羽根
 {const sh=new T.Shape();sh.moveTo(6.5,1.68);sh.bezierCurveTo(6.8,1.42,7.05,1.22,7.6,1.22);sh.bezierCurveTo(8.1,1.22,8.36,1.6,8.35,1.98);sh.bezierCurveTo(8.34,2.3,8.28,2.5,8.36,2.7);sh.lineTo(8.86,3.5);sh.lineTo(8.34,3.52);sh.bezierCurveTo(7.95,3.0,7.5,2.62,7.1,2.36);sh.bezierCurveTo(6.9,2.2,6.7,2.12,6.5,2.1);const ho=new T.Path();ho.absarc(7.62,1.95,.50,0,Math.PI*2,true);sh.holes.push(ho);const g=new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:4,curveSegments:40});g.translate(0,0,-.1);g.rotateY(-Math.PI/2);add(g,navy)}
 const fan=new T.Group();fan.position.set(0,1.95,7.62);me.add(fan);for(let i=0;i<10;i++){const b=add(new T.BoxGeometry(.03,.46,.09),metal,0,0,0,fan);b.geometry.translate(0,.28,0);b.rotation.set(i*Math.PI/5,.4,0)}add(new T.CylinderGeometry(.1,.1,.16,16).rotateZ(Math.PI/2),dark,0,0,0,fan)
 // 回転翼
 add(new T.CylinderGeometry(.075,.11,.5,16),metal,0,3.05,.15);const rot=new T.Group();rot.position.set(0,3.32,.15);me.add(rot);add(new T.CylinderGeometry(.2,.24,.14,20),dark,0,0,0,rot)
 const blades=new T.Group();rot.add(blades);{const sh=new T.Shape();sh.moveTo(-.13,0);sh.quadraticCurveTo(-.08,.05,.02,.035);sh.lineTo(.16,.004);sh.quadraticCurveTo(-.05,-.02,-.13,0);for(let i=0;i<4;i++){const g=new T.ExtrudeGeometry(sh,{depth:4.55,bevelEnabled:false,steps:14});g.translate(0,0,.5);const q=g.attributes.position;for(let k=0;k<q.count;k++){const r=q.getZ(k);q.setY(k,q.getY(k)-(r/5)**2*.16);if(r>4.7)q.setX(k,q.getX(k)*.7+.06)}g.computeVertexNormals();const b=add(g,dark,0,0,0,blades);b.rotation.y=i*Math.PI/2;add(new T.BoxGeometry(.12,.07,.55),metal,0,0,0,b).position.z=.3;const y=add(new T.BoxGeometry(.262,.045,.16),red,0,-.13,4.45,b);y.castShadow=false}}
 // 速く回っている時の、うすい円
 const disc=new T.Mesh(new T.CircleGeometry(5.05,72).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:{value:0},a:{value:0},l:{value:1}},vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float k,a,l;void main(){float r=length(q),t=atan(q.y,q.x)+a;float s=pow(.5+.5*cos(t*4.),6.);float v=(.10+.22*s)*smoothstep(.3,.8,r)*smoothstep(5.05,4.95,r);float e=smoothstep(4.55,4.62,r)*smoothstep(4.8,4.72,r);gl_FragColor=vec4(mix(vec3(.05,.055,.06),vec3(.5,.06,.05),e*.7)*l,v*k);}'}));disc.position.y=-.06;rot.add(disc)
 // 点滅灯
 const lamp=(c,x,y,z)=>{const m=new T.MeshBasicMaterial({color:c});const q=add(new T.SphereGeometry(.045,10,8),m,x,y,z);q.castShadow=false;q.base=new T.Color(c);return q},LR=lamp(0xff2010,-1.19,2.06,5.62),LG=lamp(0x10ff40,1.19,2.06,5.62),LW=lamp(0xffffff,0,3.62,8.5),LB=lamp(0xff1808,0,.42,.6)
 // 音：羽根が空気を切る音と、タービンの高い音
 let Z=null;const audio=()=>{const A=snd.ctx,out=snd.out;if(!A||!out)return null;if(Z)return Z;const g=A.createGain();g.gain.value=0;g.connect(out);const n=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=n.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.05*(Math.random()*2-1))/1.05;d[i]=l*4}for(let i=0;i<3000;i++)d[i]=d[i]*(i/3000)+d[d.length-3000+i]*(1-i/3000);const src=()=>{const s=A.createBufferSource();s.buffer=n;s.loop=true;s.loopEnd=2-3000/A.sampleRate;s.start();return s}
  const f1=A.createBiquadFilter();f1.type='lowpass';f1.frequency.value=210;f1.Q.value=1.1;const chop=A.createGain();chop.gain.value=.25;src().connect(f1);f1.connect(chop);chop.connect(g);const k=A.createOscillator(),kg=A.createGain(),sh=A.createWaveShaper(),cv=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;cv[i]=Math.max(0,x)**2.4}sh.curve=cv;k.frequency.value=2;kg.gain.value=1.7;k.connect(sh);sh.connect(kg);kg.connect(chop.gain);k.start()
  const f2=A.createBiquadFilter();f2.type='bandpass';f2.frequency.value=900;f2.Q.value=.6;const air=A.createGain();air.gain.value=.22;src().connect(f2);f2.connect(air);air.connect(g);const w=A.createOscillator(),wg=A.createGain();w.type='sine';w.frequency.value=600;wg.gain.value=.012;w.connect(wg);wg.connect(g);w.start();const w2=A.createOscillator(),wg2=A.createGain();w2.type='triangle';w2.frequency.value=300;wg2.gain.value=.010;w2.connect(wg2);wg2.connect(g);w2.start();return Z={g,k,f1,f2,w,w2,air}}
 let I=null // 今のコマの入力（道をさがす時に使う）
 // 道路へ降りる：止まらずに道の向きへ合わせて滑り降り、着いた所から車で走る
 const michiE=(near)=>{const k=near?0:1.1,r=I?.road?.(st.x+st.vx*k,st.z+st.vz*k);if(!r||r.d>(near?14:320))return false;const g=st.vx*r.u+st.vz*r.v,h=-Math.sin(st.yaw)*r.u-Math.cos(st.yaw)*r.v,s=r.o||(Math.abs(g)>2?g:h)>=0?1:-1;Object.assign(st,{ori:{u:r.u*s,v:r.v*s,x:r.x,z:r.z,o:r.lane,r:r.r},oriT:0,nose:!!near,land:true,to:null,umi:0});return true}
 const orite=dt=>{if((st.oriT+=dt)>7&&st.agl>2){st.oriT=0;if(!michiE())return}const q=st.ori;let u=q.u,v=q.v,x=q.x,z=q.z,o=q.o
  if(st.nose){let m=1e9,b=null;for(const s of S.rg.at(st.x,st.z)){if(s.r.t||s.r.c>6||s.r.w<3)continue;const[d,t]=S.near(s,st.x,st.z),k=s.u*u+s.v*v;if(Math.abs(k)<.6)continue;const e=d+(s.r===q.r?0:4);if(e<m){m=e;b=[s,t,Math.sign(k)]}}if(b){const[s,t,g]=b;u=s.u*g;v=s.v*g;x=s.a[0]+s.u*t;z=s.a[1]+s.v*t;q.r=s.r;q.u=u;q.v=v}else{const t=(st.x-x)*u+(st.z-z)*v;x+=u*t;z+=v*t}}
  const dx=x-v*o-st.x,dz=z+u*o-st.z,D=Math.hypot(dx,dz),V=Math.hypot(st.vx,st.vz);let tx,tz,ty
  if(!st.nose){const w=Math.min(cl(V,26,46),D*1.5+10);tx=dx/(D||1)*w;tz=dz/(D||1)*w;ty=cl((13-st.agl)*1.8,-30,11);if(D<20)st.nose=true}
  else{const w=cl(V,11,36),e=Math.min(1,11/(D*2.4||1));tx=u*w+dx*2.4*e;tz=v*w+dz*2.4*e;const yoko=Math.abs(dx*v-dz*u),nd=Math.abs(Math.atan2(Math.sin(Math.atan2(-u,-v)-st.yaw),Math.cos(Math.atan2(-u,-v)-st.yaw)));ty=S.inB(st.x,st.z)||S.inB(st.x+st.vx*.35,st.z+st.vz*.35)?8:yoko>1.6||nd>.3?cl((3.2-st.agl)*2.2,-24,7):-cl(st.agl*1.9,2.4,24)}
  const k=Math.min(1,dt*3.2);st.vx+=(tx-st.vx)*k;st.vz+=(tz-st.vz)*k;st.vy+=(ty-st.vy)*Math.min(1,dt*6)
  const a=st.nose?Math.atan2(-u,-v):Math.atan2(-tx,-tz),g=Math.atan2(Math.sin(a-st.yaw),Math.cos(a-st.yaw));st.yr=0;st.yaw+=g*Math.min(1,dt*(st.nose?5:2.6))}
 const st={ori:null,nose:false,tonda:0,haya:0,gear:0,keep:0,keepV:0,yuku:null,umi:0,on:false,rpm:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pit:0,rol:0,yr:0,ground:true,first:false,cy:0,cp:.2,idle:9,d:15,land:false,t:0,agl:0}
 const roof=(x,z)=>{let h=-1e9;for(const b of S.bg.at(x,z))if(S.inP?.(b.p,x,z)){const y=(b.top??S.H(x,z)+8)+1;if(y>h)h=y}return h}
 const under=(x,z)=>{let g=Math.max(S.floor(x,z,st.y),S.H(x,z));const b=roof(x,z),kw=S.kawa?.at(x,z);if(kw!=null&&!(S.onDeck(x,z)&&g>kw+2.4))return[Math.max(kw,b),b>kw];return[Math.max(g,b,S.seaT?(S.H(x,z)<0?umiY(x,z):0):-1e9),b>g]}
 const MZ=suijou({S,scene,snd}),umiY=(x,z)=>S.nami?S.nami.at(x,z,S.riverTime.value+(S.ndt||0))[0]:0 // 波と水しぶきは suijou.js
 const ocean=(x,z)=>S.seaT&&S.H(x,z)<-.7&&!S.onDeck(x,z)&&!S.inB(x,z)
 // 車で上がれる浜：低くてなだらかで、建物や橋の無い所。michi＝水上モードで進める所（海か浜）
 const hama=(x,z)=>{if(!S.seaT||S.kawa?.at(x,z)!=null)return false;const h=S.H(x,z);return h<1.6&&h>-9&&Math.abs(S.H(x+2,z)-S.H(x-2,z))<2.2&&Math.abs(S.H(x,z+2)-S.H(x,z-2))<2.2&&!S.onDeck(x,z)&&!S.inB(x,z)&&(h<-.7||!wet(x,z,2))}
 const kawaC=(x,z,m)=>!!S.kawa?.clear(x,z,m)&&!S.onDeck(x,z) // 川と湖（kawa.js）。橋の上はのぞく
 const michi=(x,z)=>clearSea(x,z)||!!S.kawa?.clear(x,z)||hama(x,z)
 // いちばん近い、広く空いた海。ボタンを出すか決めるのにも使うので、同じ場所では計算し直さない
 let uq=[1e9,0,null,0];const umi=(x,z,box)=>{if(!S.seaT&&!S.kawa)return null;const now=performance.now();if(Math.hypot(x-uq[0],z-uq[1])<6&&now-uq[3]<4000)return uq[2];let r=null;for(let d=0;d<=520&&!r;d+=d<80?16:30)for(let k=0;k<(d?20:1);k++){const X=x+Math.cos(k*.314)*d,Z=z+Math.sin(k*.314)*d;if(box&&(X<box[0]||Z<box[1]||X>box[2]||Z>box[3]))continue;if(kawaC(X,Z,4.5)||S.seaT&&clearSea(X,Z)&&clearSea(X+7,Z)&&clearSea(X-7,Z)&&clearSea(X,Z+7)&&clearSea(X,Z-7)){r=[X,Z,d];break}}uq=[x,z,r,now];return r}
 const clearSea=(x,z)=>kawaC(x,z,2.6)||ocean(x,z)&&ocean(x+3,z)&&ocean(x-3,z)&&ocean(x,z+3)&&ocean(x,z-3)
 const spotOk=(x,z)=>{for(const[a,b]of[[0,0],[2.4,0],[-2.4,0],[0,3.4],[0,-3.4],[0,7]]){const c=Math.cos(st.yaw),s=Math.sin(st.yaw),X=x+a*c+b*s,Z=z-a*s+b*c;if(S.inB(X,Z)||wet(X,Z))return false}return true}
 const put=()=>{G.visible=!st.rp3;G.position.set(st.x,st.y,st.z);G.rotation.set(st.pit,st.yaw,st.rol,'YXZ');rot.rotation.y=st.a||0;fan.rotation.x=(st.a||0)*3.1;const k=cl((st.rpm-.35)/.4,0,1);blades.visible=k<.98;disc.visible=k>0;disc.material.uniforms.k.value=k;disc.material.uniforms.a.value=(st.a||0)*.21;const n=S.WU.night.value;disc.material.uniforms.l.value=1-.7*n;const fl=(p,w)=>st.t%p<w?1:0;LR.material.color.copy(LR.base).multiplyScalar(.6+n*3);LG.material.color.copy(LG.base).multiplyScalar(.6+n*3);LW.material.color.copy(LW.base).multiplyScalar(fl(1.3,.07)*(2+n*5)+.2);LB.material.color.copy(LB.base).multiplyScalar(fl(1.1,.12)*(1.5+n*4)+.1)}
 const view=()=>{const v=st.first&&!st.rp3;body.visible=!v;if(v){const e=new T.Vector3(.3,1.72,-2.35).applyEuler(G.rotation).add(G.position);cam.position.copy(e);cam.rotation.set(st.pit*.6-(st.cp-.2)-.08,st.cy,st.rol*.5,'YXZ');return}const cp=Math.cos(st.cp),dx=Math.sin(st.cy)*cp,dz=Math.cos(st.cy)*cp;let d=(st.rp3?6.7+st.deploy*2.7+(st.fromRobot?5.15*st.fromRobot.robot+st.fromRobot.dive*1.8:0):15.5)+Math.hypot(st.vx,st.vz)*.035,X=st.x+dx*d,Z=st.z+dz*d,y0=st.ky??st.y,Y=y0+(st.fromRobot?1.9+1.5*st.fromRobot.robot:st.rp3?1.9:2.3)+Math.sin(st.cp)*d;Y=Math.max(Y,under(X,Z)[0]+1);cam.position.set(X,Y,Z);const lead=st.rp3?.35:3;cam.lookAt(st.x-dx*lead,y0+(st.rp3?1.35+1.78*(st.fromRobot?.robot||0):2.4),st.z-dz*lead)}
 const fold=()=>{if(!st.folding){st.folding=true;st.land=false;st.cine=true;st.cineYaw=st.cy;st.cinePitch=st.cp
     // 等減速で回転を止め、格納時は羽根を車体の前後にそろえる。
     st.brakeTime=0;st.brakeSpeed=st.rpm;st.brakeAngle=st.a||0
     const circle=2*Math.PI
     st.brakeArc=Math.ceil((st.brakeAngle+19*st.rpm*st.rpm)/circle)*circle-st.brakeAngle
     st.brakeDuration=st.rpm>.16?2*st.brakeArc/(31*st.rpm):.42
     if(st.rpm<=.16)st.brakeArc=Math.round(st.brakeAngle/circle)*circle-st.brakeAngle
     st.vx=st.vy=st.vz=0;say('着陸しました')}
    }
 return{st,get on(){return st.on},group:G,
  // 乗る。空から来た時（枚の乗り換え・セーブ）は d に高さと速さが入っている
  start(d){
   Object.assign(st,{ori:null,tonda:d&&!d.launch&&!d.water?1:0,haya:0,gear:d&&!d.launch&&!d.water?1:0,keep:0,yuku:null,umi:0,launchRise:0,water:false,launching:false,float:0,foil:0,splash:0,boatSpeed:0})
   st.fromRobot=d?.fromRobot?{robot:1,jet:true,t:d.launch?0:2,phase:0,move:0,dive:0,clearance:0,thrust:.5}:null
   st.rp3=!!d?.rp3;st.deploy=st.rp3&&!d.launch?1:0;st.folding=false;st.park=false;st.to=null
   if(st.rp3){st.first=false;st.a=0;st.cine=!!d.launch}
   if(d?.launch){
    Object.assign(st,{x:d.x,z:d.z,y:d.y,yaw:d.yaw,vx:0,vy:0,vz:0,rpm:0,ground:true,agl:0})
   }else if(d){Object.assign(st,{x:d.x,z:d.z,y:Math.max(d.fy??d.y,S.H(d.x,d.z)),yaw:d.fw??d.yaw,vx:d.vx||0,vy:0,vz:d.vz||0,rpm:1,ground:false})}else{st.yaw=P.yaw;Object.assign(st,{x:P.x,z:P.z,vx:0,vy:0,vz:0,rpm:.1,ground:true});if(!spotOk(st.x,st.z)){let ok=false;for(let r=3;r<90&&!ok;r+=3)for(let k=0;k<16&&!ok;k++){const X=P.x+Math.cos(k*.393)*r,Z=P.z+Math.sin(k*.393)*r;if(spotOk(X,Z)&&Math.abs(S.H(X+3,Z)-S.H(X-3,Z))<1.6){st.x=X;st.z=Z;ok=true}}if(!ok){say('ここでは呼べません','広い所で呼んでください');return false}}st.y=S.floor(st.x,st.z)}if(d?.water&&(d.umi||michi(st.x,st.z))){
    Object.assign(st,{water:true,deploy:0,rpm:0,float:1,ground:true,boatSpeed:d.boatSpeed||0,foil:d.foil||0})
   }
   if(st.fromRobot){st.rpm=1;st.a=st.deploy=0;st.cine=false;st.launchRise=d.launch?1.28:0;st.tonda=d.launch?0:1}
   st.on=true;st.land=false;st.pit=st.rol=st.yr=0;st.cy=st.yaw;st.cp=st.fromRobot?.155:d?.launch?.48:.2;st.idle=9;G.visible=true;put();return true},
  look(x,y){if(Math.abs(x)+Math.abs(y)>.001)st.cine=false;st.cy-=x;st.cp=cl(st.cp+y*.6,-.5,1.2);st.idle=0},front(){st.cine=false;st.cy=st.yaw;st.cp=.2;st.idle=9},view(){if(st.rp3){st.cine=false;st.cy+=Math.PI*.5;st.cp=.42;st.idle=-2;return}st.first=!st.first},
  // 降りる：地面の上なら降りる。空なら自動で着陸してから降りる
  exit(){if(st.water&&st.launching)return false
   if(st.fromRobot){
    if(st.land){st.fromRobot.returnCar=false;st.land=false;st.umi=0;st.to=st.ori=null;return false}
    if(!clearSea(st.x,st.z)&&!wet(st.x,st.z)&&!S.inB(st.x,st.z)){
     st.land=true;st.launchRise=0;st.to=st.ori=null;st.tonda=1
     say('ロボットで着地','上がると取り消し');return false
    }
   }
   if(st.water){
    if(!st.launching){
     st.folding=st.cine=st.land=false;st.launching=true;st.rpm=st.deploy=0
     st.fromRobot={robot:0,t:0,phase:0,move:0,dive:0,clearance:0,thrust:0}
     say('水上から離陸','水上の脚を収納してロボットに変形します')
    }
    return false
   }
   if(st.rp3&&st.ground){
    fold()
    return false
   }if(st.ground)return spotOk(st.x,st.z)?(st.on=false,G.visible=true,st.park=true,true):(say('ここには降りられません','水や建物の無い、広い所へ'),false);if(st.land){st.land=false;st.umi=0;st.ori=null;return false}st.to=null;st.umi=0;if(clearSea(st.x,st.z)){st.land=true;say("自動着水","水上モードに移行します");return false}if(michiE()){say('道路へ着陸します','「上がる」で取り消し');return false}if(!spotOk(st.x,st.z)){for(let r=8;r<260&&!st.to;r+=8)for(let k=0;k<20&&!st.to;k++){const X=st.x+Math.cos(k*.314)*r,Z=st.z+Math.sin(k*.314)*r;if(spotOk(X,Z)&&spotOk(X+4,Z)&&spotOk(X-4,Z)&&spotOk(X,Z+4)&&spotOk(X,Z-4)&&Math.abs(S.H(X+3,Z)-S.H(X-3,Z))<1.6&&Math.abs(S.H(X,Z+3)-S.H(X,Z-3))<1.6)st.to=[X,Z]}if(!st.to){say('ここには降りられません','水や建物の無い、広い所へ');return false}}st.land=true;say('着陸します','「上がる」で取り消し');return false},
  // 水上モードへ：近い海まで飛んで、自動で着水する
  chaku(box){if(!st.on||st.water)return;const u=umi(st.x,st.z,box);if(!u){say('近くに水辺がありません','海・川・湖から500mくらいまで近づくと使えます');return}if(st.ground||st.rpm<.98){st.yuku=u;say('水上モードへ','飛び上がって、水面へ降ります');return}st.umi=1;st.to=u[2]?[u[0],u[1]]:null;st.land=true;say('水上モードへ','近くの水面へ自動で降ります')},
  umi,michi,ocean,kawaE:(x,z)=>kawaC(x,z,1.3),kemuri:(x,y,z,k,v)=>MZ.dust(x,y,z,k,v),
  // 走りながらの変形。車のまま走って、羽根が回りきったら飛び立つ
  hashiri(yuku){if(st.haya>0){st.haya=-1;st.yuku=null;say('取り消しました');return}Object.assign(st,{haya:1,rp3:true,yuku:yuku||null,foil:0,water:false,ground:true,folding:false,said:0});if(!st.deploy)st.rpm=st.a=0},
  stop(nokosu){st.fromRobot=null;MZ.stop();st.ori=null;st.land=false;st.nobo=0;st.haya=st.gear=st.keep=st.umi=st.foil=0;st.yuku=null;if(!nokosu)st.rig=st.float=0;st.water=false;st.rp3=st.folding=false;st.deploy=st.rpm=0;if(Z)Z.g.gain.setTargetAtTime(0,snd.ctx.currentTime,.08);st.on=false;st.park=false;G.visible=false},
  save:()=>({fly:1,jet:!!st.fromRobot&&!st.water,water:st.water,boatSpeed:st.boatSpeed,foil:st.foil,rp3:st.rp3,fy:+st.y.toFixed(2),fw:+st.yaw.toFixed(3),vx:+st.vx.toFixed(2),vz:+st.vz.toFixed(2)}),
  tick(dt,i){I=i;S.ndt=dt;st.t+=dt;if(!st.on)MZ.tick();if(!st.on&&i.car&&(st.haya||st.rig>0)){// 車で走っている間の変形：羽根を開く・しまう、水の足をしまう
    st.float=0;st.ground=true;st.rig=Math.max(0,(st.rig||0)-dt/1.38)
    if(st.haya>0){if(st.deploy<1)st.deploy=Math.min(1,st.deploy+dt/2.1);else st.rpm=Math.min(1,st.rpm+dt*.95)}
    else if(st.haya<0){st.rpm=Math.max(0,st.rpm-dt*1.1);if(!st.rpm){st.a+=(Math.round(st.a/(Math.PI/2))*Math.PI/2-st.a)*Math.min(1,dt*9);st.deploy=Math.max(0,st.deploy-dt/2.1);if(!st.deploy)st.haya=0}}
    if(st.rpm)st.a=(st.a+st.rpm*31*dt)%(Math.PI*2)
    const q=st.haya||Z?audio():null;if(q){const t=snd.ctx.currentTime;q.g.gain.setTargetAtTime(st.haya?st.rpm*.6:0,t,.12);q.k.frequency.setTargetAtTime(1.5+st.rpm*19.5,t,.15);q.w.frequency.setTargetAtTime(500+st.rpm*2300,t,.2);q.w2.frequency.setTargetAtTime(200+st.rpm*760,t,.2)}
    if(st.haya>0&&st.rpm>=1){const c=i.car;if(S.H(c.x,c.z)-c.y>2.2||roof(c.x,c.z)>c.y+1&&S.inB(c.x,c.z)){if(!st.said){st.said=1;say('上がふさがっています','空の見える所へ出ると飛び立ちます')}}else i.tobu()}
    return}
   if(!st.on){// 降りた後も、羽根はゆっくり止まる
    if(st.park){st.rpm=Math.max(0,st.rpm-dt*.12);st.a=((st.a||0)+st.rpm*26*dt)%(Math.PI*2);put();const q=st.rpm>0||Z?audio():null;if(q){const D=Math.hypot(P.x-st.x,P.z-st.z);q.g.gain.setTargetAtTime(st.rpm*.6/(1+D*D/900),snd.ctx.currentTime,.1);q.k.frequency.setTargetAtTime(1+st.rpm*20,snd.ctx.currentTime,.2)}}return}
   if(st.rp3){
    if(st.folding){
     if(st.water&&(Math.abs(i.f)>.1||Math.abs(st.boatSpeed)>5))st.cine=false // 格納を待たずに走り出せる
     const u=Math.min(1,(st.brakeTime+=dt)/st.brakeDuration)
     st.rpm=st.brakeSpeed*(1-u);st.a=st.brakeAngle+st.brakeArc*u*(2-u)
     if(u===1){st.a=0;st.deploy=Math.max(0,st.deploy-dt/2.76)}
     if(!st.deploy){
      if(!st.water){i.folded();return}
      st.folding=st.cine=false;st.idle=1;say('水上モード','そのまま前へ。低い岸や浜から上がると車にもどります')
     }
    }else if(st.water&&!st.launching){st.rpm=0}
    else if(st.water&&st.launching){
     const a=st.fromRobot,prev=a.robot
     a.t+=dt;a.robot=cl((a.t-.34)*.42,0,1)
     if(a.robot!==prev)snd.transform(prev,a.robot)
     st.float=0
     if(a.robot===1){
      a.jet=true;a.thrust=1;st.rpm=1;st.rig=0;st.foil=0
      snd.robot('launch',1)
     }
    }
    else if(st.fromRobot){
     const a=st.fromRobot,t=a.t+=dt
     const speed=Math.max(0,-st.vx*Math.sin(st.yaw)-st.vz*Math.cos(st.yaw))
     // 下降速度で収納開始高度を変える。上昇へ転じれば空中で展開し直す。
     const sea=clearSea(st.x,st.z),height=st.y-(S.kawa?.at(st.x,st.z)??0)
     const rate=Math.max(0,-st.vy),start=cl(10+rate*1.35,14,56)
     if(sea&&st.launchRise<=0&&height<start&&(st.land||i.dn>.1||rate>1))a.skim=true
     if(!sea||i.up>.15||height>start+8||st.vy>1)a.skim=false
     // 手動降下は地面が近づいたら車へ。明示したロボ着地・水上への移行を優先。
     if(!st.land&&!st.yuku&&!st.umi&&!st.ori&&!sea&&st.launchRise<=0&&i.up<.1&&
        (i.dn>.2||st.vy<-.6)&&!wet(st.x,st.z)&&!S.inB(st.x,st.z)){
      const [floor,roof]=under(st.x,st.z)
      if(!roof&&st.y-floor<=cl(5+rate*.55,5,15)){
       a.returnCar=true;st.land=true;st.tonda=1
      }
     }
     const dry=a.returnCar&&st.land&&!sea&&!st.to&&!st.ori&&!st.umi&&!wet(st.x,st.z)&&!S.inB(st.x,st.z)
     const gap=dry?st.y-under(st.x,st.z)[0]:Infinity
     a.rolling=dry&&st.vy<=.1&&gap<=(a.rolling?19:cl(5+rate*.50,5,14))
     const prev=a.robot
     a.robot=cl(a.robot+dt*(a.skim?-1.03:a.rolling?-1.22:1.05),0,1)
     if(a.robot!==prev)snd.transform(prev,a.robot)
     a.jet=a.robot>.73
     if(a.leap)a.leap=Math.max(0,a.leap-dt*1.65)
     const u=cl((speed-1.5)/25,0,1),dive=(a.skim||a.rolling||a.leap)?0:Math.max(u*u*(3-2*u),cl(rate/32,0,1)*.95)*cl((st.agl-.3)/4,0,1)
     a.dive+=(dive-a.dive)*Math.min(1,dt*(a.skim||a.rolling?10:4.1))
     a.clearance=Math.max(0,st.agl)
     a.thrust=cl(.27+speed/77+Math.max(0,st.vy)*.044+(i.boost?.19:0),0,1)
     st.rpm=1;st.deploy=0
    }
    else if(st.deploy<1)st.deploy=Math.min(1,st.deploy+dt/3.1)
    else st.rpm=Math.min(1,st.rpm+dt*.66)
   }else st.rpm=Math.min(1,st.rpm+dt*.42)
   if(!st.folding)st.a=((st.a||0)+st.rpm*31*dt)%(Math.PI*2);if(st.land&&i.up>.2&&st.agl>2){if(st.fromRobot)st.fromRobot.returnCar=false;st.land=false;st.umi=0;st.ori=null}
   if(st.agl>5)st.tonda=1
   // 道路の近くまで下げると、自動で道へ降りて走り出す
   if(!st.fromRobot&&st.tonda&&!st.water&&!st.land&&!st.yuku&&st.launchRise<=0&&i.up<.1&&(i.dn>.2&&st.agl<15||st.agl<3)&&!S.inB(st.x,st.z)&&S.roadD(st.x,st.z)<6)michiE(true)
   if(st.yuku&&!st.water&&st.rpm>=.98){st.launchRise=Math.max(st.launchRise,1.15);st.to=st.yuku.slice(0,2);st.yuku=null;st.umi=1;st.land=true}
   // タイヤ：飛び上がったらしまい、降りる時は地面に着く前に出す
   {const dasu=st.water||st.ground||!(st.umi&&st.land)&&(!!st.ori||st.agl<Math.max(4,-st.vy*1.5)&&st.vy<=.3);st.gear=cl(st.gear+(dasu?-dt/1.05:st.agl>1.3?dt/1.3:0),0,1)}
   if(st.water){
    const u0=S.H(st.x,st.z),kw=S.kawa?.at(st.x,st.z);i.kawa=kw!=null;i.asa=!i.kawa&&u0>-2.4;st.nagasa=(st.nagasa||0)+dt
    MZ.step(st,dt,i,false,michi,say)
    if(st.nagasa>1.2&&!st.launching&&!st.folding&&Math.abs(st.boatSpeed)>.6&&hama(st.x,st.z)){const h=S.H(st.x,st.z),k=2/(Math.hypot(st.vx,st.vz)||1);if(h>-.62&&S.H(st.x+st.vx*k,st.z+st.vz*k)>h-.05){i.agaru();return}}
    if(i.kawa&&st.nagasa>1&&!st.launching&&!st.folding&&Math.abs(st.boatSpeed)>.8){const v=Math.hypot(st.vx,st.vz)||1,d=Math.sign(st.boatSpeed);if(S.kawa.agari(st.x,st.z,-Math.sin(st.yaw)*d,-Math.cos(st.yaw)*d,v)){i.agaru();return}}
    if(st.launching&&st.rpm>=.98){
     st.water=st.launching=false;st.ground=false;st.vy=6;st.keepV=Math.abs(st.boatSpeed);st.keep=2.6;st.nagasa=0;st.launchRise=1.15;st.splash=0;st.cine=false
    }
   }
   if(!st.water){
   const above=clearSea(st.x,st.z)
   const ya=st.y-(S.kawa?.y(st.x,st.z)??0);st.float=st.fromRobot?(!st.fromRobot.returnCar||above?cl((.72-st.fromRobot.robot)/.6,0,1):0):cl(st.float+dt*(above&&ya<13?1.75:-1.4),0,1)
   const live=st.folding?0:cl((st.rpm-.7)/.3,0,1),top=BOOST,f=[-Math.sin(st.yaw),-Math.cos(st.yaw)],r=[-f[1],f[0]];let vf=st.vx*f[0]+st.vz*f[1],vs=st.vx*r[0]+st.vz*r[1];const[g,onRoof]=under(st.x,st.z);st.agl=st.y-g;
   let want=st.land&&!(above&&st.fromRobot&&!st.to)?0:Math.sign(i.f)*Math.abs(i.f)**1.35*(i.f>0?top:16),up=st.land?(st.to&&Math.hypot(st.to[0]-st.x,st.to[1]-st.z)>2.5?(st.umi?(st.agl<20&&!clearSea(st.x,st.z)?11:st.agl>40?-9:st.agl>9&&Math.hypot(st.to[0]-st.x,st.to[1]-st.z)<45&&clearSea(st.x,st.z)?-9:0):st.agl<22?3:st.agl>40?-6:0):-cl(st.agl*(st.umi?1.1:1.3),st.umi?2.2:1.2,st.umi?18:22)):(i.up*22-i.dn*20);if(st.keep>0){st.keep-=dt;if(Math.abs(i.f)<.15&&!st.land)want=Math.max(want,st.keepV)}if(st.ground){want=0;if(up<0)up=0}
   const carApproach=st.fromRobot?.returnCar&&st.land&&!above&&!st.to&&!st.ori&&!st.umi
   if(carApproach){
    // 離したままなら惰性を維持。飛行速度が車の上限を超える場合だけ徐々に減速。
    const limit=i.carMax
    want=cl(Math.abs(i.f)<.1?vf:i.f>0?Math.max(vf,i.f*limit):i.f*6,-6,limit)
    if(st.fromRobot.rolling)st.gear=Math.min(st.gear,Math.max(0,st.fromRobot.robot*1.4-.22))
   }
   if(st.launchRise>0){up=8;st.launchRise=Math.max(0,st.launchRise-dt)}
   if(st.fromRobot&&above&&up<0&&st.launchRise<=0){
    const fast=Math.max(i.dn,st.land?1:0)
    up=-Math.min(38*fast,Math.max(3,ya*1.25))
    if(st.fromRobot.skim&&st.fromRobot.robot>.04)st.vy=Math.max(st.vy,-Math.max(0,ya-.35)/(st.fromRobot.robot+.08))
   }else if(above&&ya<9&&up<0)up=Math.max(up,-Math.max(1,ya*.8))
   vf+=cl((want-vf)*(want?1:1.1),-20,17)*dt*live;vs-=vs*Math.min(1,dt*1.5);st.vy+=(up*live-st.vy)*Math.min(1,dt*1.9);if(carApproach&&st.fromRobot.rolling){
    const remaining=st.fromRobot.robot/1.22
    st.vy=Math.max(st.vy,-Math.max(0,st.agl-.04)/(remaining+.055),-Math.max(1.65,Math.sqrt(Math.max(0,st.agl)*24)))
   }
   st.yr+=(-i.x*(1.25-.55*Math.min(1,Math.abs(vf)/TOP))*live*(st.ground?0:1)-st.yr)*Math.min(1,dt*2.8);const oy=st.yaw;st.yaw+=st.yr*dt;
   // 曲がる時は少し外へ流れる
   const nf=[-Math.sin(st.yaw),-Math.cos(st.yaw)],nr=[-nf[1],nf[0]];vs+=st.yr*vf*dt*.45;st.vx=nf[0]*vf+nr[0]*vs;st.vz=nf[1]*vf+nr[1]*vs;if(st.land&&st.to){const dx=st.to[0]-st.x,dz=st.to[1]-st.z,D=Math.hypot(dx,dz),v=st.umi?Math.min(st.agl<9&&!clearSea(st.x,st.z)?6:48,Math.max(4,D*.95)):Math.min(16,D*.55),k=Math.min(1,dt*1.8);st.vx+=(dx/(D||1)*v-st.vx)*k;st.vz+=(dz/(D||1)*v-st.vz)*k;if(st.umi&&D>14){const a=Math.atan2(-dx,-dz)-st.yaw;st.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*1.6)}if(D<(st.umi?3:.7))st.to=null}if(st.ori)orite(dt);if(st.nobo>0){st.nobo-=dt;st.vy+=(17-st.vy)*Math.min(1,dt*7);const q=1-Math.min(1,dt*5);st.vx*=q;st.vz*=q;if(st.ori&&st.nose&&st.oriT>.5){st.nose=false}}// 地図の端：近づくほどゆっくりにして、手前で止める。外にいたら中へ戻す
   if(i.box&&!st.land){const[a,b,c,d]=i.box,ux=st.vx,uz=st.vz;st.vx=cl(st.vx,(a-st.x)*.6,(c-st.x)*.6);st.vz=cl(st.vz,(b-st.z)*.6,(d-st.z)*.6);if(Math.hypot(ux-st.vx,uz-st.vz)>2)i.edge?.()}
   const ox=st.x,oz=st.z;st.x+=st.vx*dt;st.z+=st.vz*dt;st.y=Math.min(st.y+st.vy*dt,1800);
   const[g2,r2]=under(st.x,st.z)
   // 地面に着いた：そのまま車で走り出す
   if(carApproach&&!r2&&st.fromRobot.robot>0&&st.y<g2+.16&&g2-st.y<.8&&!wet(st.x,st.z)){
    st.y=g2+.16;st.vy=0
   }
   if(st.tonda&&st.rp3&&!r2&&st.vy<=.5&&st.launchRise<=0&&!st.umi&&st.y<g2+(carApproach?.09:.3)&&g2-st.y<2&&(st.ori||st.land||i.dn>.2||Math.hypot(st.vx,st.vz)<4)&&!S.inB(st.x,st.z)&&!wet(st.x,st.z)){st.y=carApproach?g2:Math.max(st.y,g2);st.ori=null;i.oriru();return}
   if(st.y<g2+.02){const up2=g2-st.y;if(up2>2.5&&r2||up2>9){st.x=ox;st.z=oz;st.vx*=-.15;st.vz*=-.15;st.vy=Math.max(st.vy,3);if(st.land)st.nobo=1.1/* 高い建物は、上へ越えて行く */;i.hit?.(9)}else{st.y=g2+.02;if(st.vy<-3&&!above)i.hit?.(-st.vy);st.vy=Math.max(0,st.vy);const k=Math.hypot(st.vx,st.vz);if(above&&st.fromRobot){st.vy=0}else if(k>7){st.vy=Math.max(3,up2/dt*.5>14?14:3)}else{const q=Math.max(0,1-dt*5);st.vx*=q;st.vz*=q}}}
   st.agl=st.y-g2;const w=st.ground;st.ground=st.agl<.12&&st.vy<=.4&&Math.hypot(st.vx,st.vz)<3&&!r2;if(st.rp3&&!st.folding&&st.agl<.12&&st.vy<=.4&&clearSea(st.x,st.z)){
    const jetArrival=!!st.fromRobot
    if(jetArrival){st.fromRobot=null;st.rpm=st.deploy=st.gear=0;st.rig=1;st.land=st.cine=false;st.to=st.ori=null;st.nagasa=0}
    st.water=st.ground=true;st.float=1;st.splash=130;st.boatSpeed=-(st.vx*Math.sin(st.yaw)+st.vz*Math.cos(st.yaw));st.launchRise=0;if(!jetArrival)fold();else{st.boatSpeed=cl(st.boatSpeed,-6,42);say('水上モード','浜から上がると車にもどります')}
   }else if(st.ground&&!w){i.hit?.(4)}if(st.water)st.umi=st.nagasa=0;if(st.fromRobot&&st.ground&&!st.water&&st.launchRise<=0&&!wet(st.x,st.z)&&!S.inB(st.x,st.z)){i.oriru();return}if(st.ground&&st.land&&!st.water&&st.launchRise<=0){st.land=false;st.umi=0;i.done?.()}
   const acc=cl(want-vf,-30,30)/30,gp=st.ground?1:0,sh=1-gp;st.pit+=((-vf/BOOST*.20-acc*.13)*sh-st.pit)*Math.min(1,dt*2.2);st.rol+=(cl(st.yr*(.22+Math.abs(vf)/TOP*.42),-.62,.62)*sh-st.rol)*Math.min(1,dt*2.6);if(carApproach&&st.fromRobot.rolling){const level=cl(st.fromRobot.robot*1.5,0,1);st.pit*=level;st.rol*=level}
   const tb=sh*(.004+.004*Math.min(1,Math.abs(vf)/60));G.userData.sh=tb
   }
   const boat=st.water
   const vf=boat?st.boatSpeed:Math.hypot(st.vx,st.vz),sh=st.ground?0:1,oy=st.yaw-st.yr*dt,tb=G.userData.sh||0
   MZ.fx(st,dt,st.rp3&&st.y-(S.kawa?.y(st.x,st.z)??0)<16&&clearSea(st.x,st.z));st.ky=boat&&st.ky!==undefined?st.ky+(st.y-st.ky)*Math.min(1,dt*3.2):st.y
   P.x=st.x;P.z=st.z;P.y=st.y;P.yaw=st.yaw;put();G.rotation.z+=Math.sin(st.t*3.1)*tb;G.position.y+=sh*Math.sin(st.t*1.3)*.05
   if(st.cine){
    const u=st.deploy,e=u*u*(3-2*u),zoom=st.folding?Math.min(1,st.brakeTime/.89):1
    const k=zoom*zoom*(3-2*zoom),yaw=st.yaw+.92-.68*e
    const from=st.folding?st.cineYaw:st.yaw
    st.cy=from+k*Math.atan2(Math.sin(yaw-from),Math.cos(yaw-from))
    st.cp=(st.cinePitch||0)*(1-k)+(.632-.38*e)*k
    if(!st.folding&&st.deploy===1)st.cine=false
    st.idle=.7
   }st.idle+=dt;if(st.idle>1.3||st.first&&st.idle>.9){let d=st.yaw-st.cy;d=Math.atan2(Math.sin(d),Math.cos(d));st.cy+=d*Math.min(1,dt*(st.first?6:1+Math.min(2.4,Math.abs(vf)*.05)));st.cp+=(.2-st.cp)*Math.min(1,dt*1.1)}else st.cy+=st.yaw-oy;view()
   const q=audio();if(q){const t=snd.ctx.currentTime,l=Math.min(1,Math.abs(vf)/TOP),m=st.first?.55:1;q.g.gain.setTargetAtTime((st.rpm*.62+(boat?.095+.46*Math.abs(vf)/42:0))*m,t,.12);q.k.frequency.setTargetAtTime(st.fromRobot?63+36*l:boat?15+Math.abs(vf)*1.1:1.5+st.rpm*19.5,t,.15);q.f1.frequency.setTargetAtTime((st.fromRobot?340:190)+l*110+Math.max(0,st.vy)*7,t,.2);q.air.gain.setTargetAtTime(st.fromRobot?.49+.42*l:boat?.24+Math.abs(vf)*.012:.12+l*.3,t,.2);q.w.frequency.setTargetAtTime(st.fromRobot?390+700*l:boat?84+Math.abs(vf)*5:500+st.rpm*2300+st.vy*12,t,.3);q.w2.frequency.setTargetAtTime(st.fromRobot?98+210*l:boat?46+Math.abs(vf)*2:200+st.rpm*760+st.vy*5,t,.3)}
   hud?.(Math.hypot(st.vx,st.vz)*3.6,Math.max(0,st.y-Math.max(S.H(st.x,st.z),0)))}}
}
