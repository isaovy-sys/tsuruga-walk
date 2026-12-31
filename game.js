import {yomu as haba} from './haba.js';import {heli} from './sora.js';import {shirushi} from './shirushi.js';import {meishoLoad} from './nadai.js';import {taLoad} from './tanbo.js';import {mai,miseLoad,use as useMai,open as openMai,next as nextMai,MACHI,KEY,HAJIME,hajime,hajimeAt,machi} from './mai.js';import {currentPlaces} from './tenants.js';import {navigation} from './navigation.js';import {places} from './sights.js';import {mapView} from './map.js';import {mini as miniNa,dai} from './namae.js';import {saves,valid} from './save.js';let guide;
import {te,pedaru} from './te.js';import {cover,title,utsuru} from './title.js';import {tonari} from './tonari.js';import {iki,rest,yasu,mawasu} from './iki.js';
// the福井：操作・車・交通・画面表示
import * as T from 'three';import {optics} from './optics.js';import {finishing} from './finish.js';import {highend} from './gpu.js';import {cockpit} from './cockpit.js';import {installSignals} from './crossings.js';import {build,inP,X0,X1,Z0,Z1} from './city.js';import {life} from './life.js';import {sound} from './sound.js';import {mobile,ultra,rnd,shimau} from './tex.js';import {SKY,SKYGL} from './wallm.js';import {train} from './models.js';import {fleet,pick,hue} from './cars.js';
const $=i=>document.getElementById(i),body=document.body,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wait=()=>new Promise(r=>setTimeout(r,0));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(KEY+k))??d}catch{return d}},set(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch{}}};
const touch=matchMedia('(pointer:coarse)').matches||mobile;$('how').textContent=touch?'左の丸で移動、画面の右側をなぞって見まわす':'WASDで移動、ドラッグで見まわす、Eで車、Shiftで走る、Mで地図';if(navigator.getGamepads)$('how').append(document.createElement('br'),'コントローラーは、つないでボタンを押すと使えます');
const bar=$('bar').firstChild,stp=$('stp');let S,D;const fail=e=>{console.error(e);if(URA)TN?.bad(e.message||e);if(MACHI&&/fetch|load failed|network/i.test(e.message||'')){$('err').textContent=mai.id===HAJIME?'電波がつながりませんでした。つながる所で、もう一度開いてください。':'この町は、まだスマホに保存されていません。電波のある所で一度行くと、次からは電波なしでも行けます。';const b=document.createElement('button');b.textContent=mai.id===HAJIME?'もう一度開く':'もどる';b.style.cssText='display:block;margin:12px auto 0;min-height:52px;padding:0 28px;background:#ffd84a;color:#1b2a40;border-radius:10px;font-size:17px;font-weight:700';b.onclick=()=>location.replace(location.pathname);$('err').append(b)}else $('err').textContent='うまく開けませんでした。ページを開きなおしてください。（'+(e.message||e)+'）'};
const renderer=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});renderer.toneMapping=T.NeutralToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;if(mobile)renderer.shadowMap.autoUpdate=false;let kage=0;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.25,42000);scene.fog=new T.FogExp2(0xffffff,.0001);
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;scene.add(sun,sun.target);const hemi=new T.HemisphereLight(0xfff4e6,0x8a8070,.5);scene.add(hemi);
import {options} from './settings.js';import {hyouji,settei} from './ban-e.js'
import {controller} from './pad.js'
const settings=options(store),drive=settings.prefs;
let fine=1,calm=0;let Q=store.get('q',window.fukuiPC?3:2);if(!(Q>=0&&Q<=(window.fukuiPC?3:2)))Q=2;if(globalThis.fukuiKaru)Q=Math.max(0,Math.min(Q,2-globalThis.fukuiKaru));const high=window.fukuiPC?highend(renderer,scene,sun):null;
let mfine=1,m0=0,mtome=false;function gaso(){const d=devicePixelRatio||1;renderer.setPixelRatio(Q>2?d*fine:Math.min(d,[1,mobile?1.35:1.25,1.75][Q])*mfine)}function quality(){gaso();kage=0;const r=[45,mobile?70:110,mobile?90:140,high?.near][Q],s=[1024,mobile?1536:2048,mobile?1536:4096,4096][Q];sun.shadow.mapSize.set(s,s);sun.shadow.map?.dispose();sun.shadow.map=null;Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:700});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;S_R=r;S_S=s;high?.set(Q>2);resize()}
let S_R=80,S_S=2048;function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?74:62;cam.updateProjectionMatrix()}addEventListener('resize',resize);
// ---- 空
const skyU={sd:SKY.sd,top:SKY.top,hor:SKY.hor,sc:{value:new T.Color()},cc:{value:new T.Color()},nt:{value:0},cv:{value:.5},tt:{value:0},ev:{value:0},tS:SKY.tS,sp:SKY.sp,ph:SKY.ph,tn:SKY.tn,gd:{value:new T.Color(.2,.2,.19)}};
const skyM=new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform vec3 sd,top,hor,sc,cc,gd;uniform float nt,cv,tt,ev;${SKYGL}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 c=mix(hor,top,pow(1.-exp(-y*3.6),.85));float m=max(dot(r,sd),0.);c+=sc*(pow(m,900.)*9.+pow(m,40.)*.16+pow(m,6.)*.09);
if(ph>.5)c=photo(r)+sc*(pow(m,2600.)*9.+pow(m,90.)*.12);else if(r.y>.015){vec2 p=r.xz/(r.y+.12)*1.15+tt*.004;float q=fb(p),w=fb(p+sd.xz*.16);float k=smoothstep(cv,cv+.3,q)*smoothstep(.015,.2,r.y);vec3 l=cc*(.62+.55*clamp((q-w)*3.+.5,0.,1.));c=mix(c,l,k*.88);if(nt>.5){vec2 g=floor(r.xz/(r.y+.3)*380.);c+=step(.99962,h(g))*h(g+3.)*.53*(1.-k);}}
if(ev>.5){float az=atan(r.x,r.z)*6.,k=h(vec2(floor(az),3.)),e=smoothstep(.02,-.02,r.y-.03-.2*k);c=mix(c,mix(gd*(.7+.9*k),gd,smoothstep(0.,-.05,r.y)),e);}
gl_FragColor=vec4(c,1.);
#if defined(TONE_MAPPING)
if(ph<.5)gl_FragColor.rgb=toneMapping(c);
#endif
#include <colorspace_fragment>
}`});const sky=new T.Mesh(new T.SphereGeometry(10,48,24),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);const envS=new T.Scene(),envSky=new T.Mesh(sky.geometry,skyM);envSky.frustumCulled=false;envS.add(envSky);const pm=new T.PMREMGenerator(renderer);let env;
const TM=[{n:'昼',alt:43,az:215,top:[.15,.31,.60],hor:[.72,.80,.88],sc:[1,.95,.85],cc:[1.12,1.13,1.16],cv:.52,sun:0xfff3e4,si:4.18,he:.36,ev:1.10,ex:.95,fog:[.60,.70,.86],em:0},{n:'夕',alt:8,az:262,top:[.12,.18,.42],hor:[1.0,.55,.30],sc:[1.3,.62,.22],cc:[.95,.55,.42],cv:.46,sun:0xffd8b4,si:2.65,he:.41,ev:1.15,ex:.97,fog:[.72,.60,.54],em:.3},{n:'夜',alt:52,az:150,top:[.004,.008,.022],hor:[.035,.042,.07],sc:[.1,.12,.16],cc:[.035,.04,.055],cv:.5,sun:0xacc4ee,si:.34,he:.31,ev:.92,ex:1.19,fog:[.028,.034,.055],em:.62}];let tm=0;const sd=new T.Vector3();
let se=store.get('se',0),we=store.get('we',0),L=null,snowT=0,wetT=0;const snd=sound();if(store.get('snd',1)===0)snd.set(false);
// 空の写真（天気と時間で選ぶ）
const SP=[['sky0',.6,50],['sky1',.608,6.4],['sky2',.5,30]],ST={};async function skyLoad(k){if(ST[k])return;ST[k]=1;const im=new Image();im.src=k+(mobile&&Q<2?'_m':'')+'.jpg';await im.decode();const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;ST[k]=t}
function skyPhoto(i,w,a,z){if(i===2){SKY.ph.value=0;return}const[k,u,al]=SP[w?2:i],t=ST[k];if(!t||t===1){SKY.ph.value=0;if(!t)skyLoad(k).then(()=>{if(S)setTime()});return}SKY.tS.value=t;SKY.sp.value.set(u,z,a,al*Math.PI/180);SKY.ph.value=1;const n=w===2?[.52,.55,.59]:w===3?[.8,.82,.86]:w===1?[.95,.97,1]:[1,1,1];SKY.tn.value.setRGB(...n.map((v,j)=>v*(i===1?(w?[.62,.48,.42]:[.92,.80,.72])[j]:1)))}
const SN=['春','夏','秋','冬'],WN=['晴れ','くもり','雨','雪'];
const grey=(a,k,b)=>{const l=(a[0]*.3+a[1]*.5+a[2]*.2)*b;return a.map((v,i)=>v+(l*[.96,1,1.06][i]-v)*k)};
function setTime(i=tm){tm=i;const t={...TM[i]},ov=we>0;if(se===2&&!ov&&i<2)t.top=t.top.map((v,k)=>v*[.86,.9,1.02][k]);if(se===1&&i===0){t.alt=62;t.si*=1.06}if(se===3&&i===0){t.alt=30;t.si*=.92}if(ov){const k=[0,.7,.94,.94][we],b=[1,1.05,.72,1.02][we];t.top=grey(t.top,k,b*(we===3?1.25:1.55));t.hor=grey(t.hor,k,b);t.sc=t.sc.map(v=>v*(we===1?.25:.03));t.cc=grey(t.cc,.8,we===2?.55:we===3?.85:.8);t.cv=we===1?.2:.02;t.si*=we===1?.42:.13;t.he*=i===2?1.15:we===1?1.5:we===2?2:1.75;t.ev*=we===2?1.05:1.15;t.fog=grey(t.fog,.85,b*.96)}
 const a=t.alt*Math.PI/180,z=t.az*Math.PI/180;sd.set(Math.sin(z)*Math.cos(a),Math.sin(a),-Math.cos(z)*Math.cos(a));skyU.sd.value.copy(sd);skyU.top.value.setRGB(...t.top);skyU.hor.value.setRGB(...t.hor);skyU.sc.value.setRGB(...t.sc);skyU.cc.value.setRGB(...t.cc);skyU.nt.value=i===2?1:0;SKY.day.value=(i===2?.03:i===1?.55:1)*[1,.7,.5,.65][we];skyU.cv.value=t.cv;sun.color.set(t.sun);sun.intensity=t.si;hemi.intensity=t.he;scene.fog.color.setRGB(...t.fog);scene.fog.density=[.00066,.00094,.0019,.00295][we]*(ultra?.68:1);renderer.toneMappingExposure=t.ex;
 skyPhoto(i,we,a,z);const o=env;skyU.ev.value=1;env=pm.fromScene(envS,0,.1,100);skyU.ev.value=0;scene.environment=env.texture;scene.environmentIntensity=t.ev;o?.dispose();lens?.invalidate();const em=Math.max(t.em,we>=2?.16:0);S.em=em;S.WU.night.value=em;for(const m of S.night)m.emissiveIntensity=em;for(const m of S.signM)m.emissiveIntensity=em*.96;S.neonM.emissiveIntensity=em*1.35;S.vendM.emissiveIntensity=.12+em*1.3;S.stSign.emissiveIntensity=.1+em;S.dn.value=[0,.1,.5][i];S.lampsOn(i===2);head.intensity=i===2?228:we===2?50:0;
 snowT=se===3?.97:we===3?.62:0;wetT=we===2?1:we===3?.35:0;S.WU.dirty=1;L?.weather(we,se,i===2);{const b=S.TK[1].m;b.emissive.setRGB(...(se===0&&i===2?[.2,.11,.13]:[0,0,0]))}$('tm').innerHTML=SN[se]+'<br>'+t.n;for(const[k,v]of[['se',se],['we',we],['ti',i],['so',snd.on?1:0]])document.querySelectorAll(`#sky [data-${k}]`).forEach(b=>b.classList.toggle('on',+b.dataset[k]===v))}
function setSeason(v){se=v;store.set('se',v);S.setSeason(v);setTime()}function setWeather(v){we=v;store.set('we',v);setTime()}
// ---- 自分
const P={x:-77,z:-58,y:0,yaw:Math.atan2(-.954,-.3),pit:.1,car:false,vy:0,bob:0},C={x:0,z:0,y:0,yaw:0,v:0,st:0,pit:0,rol:0},cy={yaw:0,pit:.1,idle:9};let first=false;
const me=new T.Group();const head=new T.SpotLight(0xfff0d8,0,70,.62,.6,1.5);
const key={},inp={mx:0,my:0,gas:0,brk:0,run:false};
// トンネルの中（地面よりずっと下）では、上の町の建物や壁に当たらない
const tika=(x,z,y)=>y<S.H(x,z)-2.4;
const heri=(o,r)=>{const s=SK?.st;if(!s?.park||P.fly||Math.abs((o.y??C.y)-s.y)>3)return 0;const dx=o.x-s.x,dz=o.z-s.z;if(dx*dx+dz*dz>130)return 0;const c=Math.cos(s.yaw),n=Math.sin(s.yaw);let u=dx*c-dz*n,v=dx*n+dz*c,hit=0;for(const[a,b,w]of[[-2.1,1.2,1.32],[1.2,7.4,.42],[5.75,5.75,1.2]]){const t=cl(v,a,b),e=v-t,d=Math.hypot(u,e),R=w+r;if(d>=R)continue;hit=Math.max(hit,R-d);if(d<1e-4){u=-R;continue}u*=R/d;v=t+e*R/d}if(hit){o.x=s.x+u*c+v*n;o.z=s.z-u*n+v*c}return hit};
function hitWalls(o,r,park=true){let hit=heri(o,r);const oy=o.y??C.y,ue=oy-S.H(o.x,o.z)>2.8||tika(o.x,o.z,oy);if(ue)park=false;for(let k=0;k<3;k++){let any=false;for(const w of S.walls.at(o.x,o.z)){const dx=w[2]-w[0],dz=w[3]-w[1],l=dx*dx+dz*dz||1e-6,t=(w[4]===undefined?ue:Math.abs(w[4]-oy)>(w[5]||5))?9:cl(((o.x-w[0])*dx+(o.z-w[1])*dz)/l,0,1),x=o.x-w[0]-dx*t,z=o.z-w[1]-dz*t,d=Math.hypot(x,z);if(d<r&&d>1e-5){o.x+=x/d*(r-d);o.z+=z/d*(r-d);hit=Math.max(hit,r-d);any=true}}if(!any)break}
 if(park)for(const c of S.pc.at(o.x,o.z)){const x=o.x-c[0],z=o.z-c[1],d=Math.hypot(x,z),R=r+c[2];if(d<R&&d>1e-5){o.x+=x/d*(R-d);o.z+=z/d*(R-d);hit=Math.max(hit,R-d)}}return hit}
const wet=(x,z,car)=>{for(const w of S.wg.at(x,z)){if(car===2&&S.kawa?.hiro(w))continue;if(x<w.bx[0]||x>w.bx[2]||z<w.bx[1]||z>w.bx[3])continue;if(inP(w.p,x,z)&&!S.onDeck(x,z)&&!(car&&S.roadD(x,z)<.7))return true}if(car!==2&&S.seaT&&S.H(x,z)<-.7&&!S.onDeck(x,z))return true;return x<X0+45||x>X1-45||z<Z0+45||z>Z1-45};
const TR=[],tv=new T.Vector3();
function nearRoad(x,z,mc=6){let b=null,m=1e9;for(const r of S.roads){if(r.c>mc||r.t)continue;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],e=r.p[i],l=r.L[i]-r.L[i-1];if(l<1)continue;const u=(e[0]-a[0])/l,v=(e[1]-a[1])/l,t=cl((x-a[0])*u+(z-a[1])*v,0,l),d=Math.hypot(x-a[0]-u*t,z-a[1]-v*t);if(d<m){m=d;b={r,x:a[0]+u*t,z:a[1]+v*t,u,v,d}}}}return b}
function callCar(){C.mode?.reset();const n=nearRoad(P.x,P.z);let{u,v}=n;const f=[-Math.sin(P.yaw),-Math.cos(P.yaw)];if(!n.r.o&&f[0]*u+f[1]*v<0){u=-u;v=-v}const o=n.r.o?(n.r.l>1?n.r.w/4:0):Math.min(n.r.w/4,3);C.x=n.x+v*o;C.z=n.z-u*o;C.yaw=Math.atan2(-u,-v);C.v=0;C.st=0;C.y=S.floor(C.x,C.z);hitWalls(C,1);return n.d}
import {doorControls} from './rp3-control.js';import {swing} from './door.js';import {boarding,LONG} from './noru.js';import {pause} from './pause.js';import {annai} from './annai.js';import {pedal,slide,skid} from './drift.js';let marks;
let nr,vw=null;const noru=()=>nr||=boarding({P,C,S,wet,sit:()=>!eye&&L?.hero?.ride?L.hero:null,car:on=>{P.car=on;if(on){cy.yaw=C.yaw;cy.pit=.12;cy.idle=9;C.v=0}else{P.x=C.x;P.z=C.z;P.yaw=C.yaw;P.pit=0}body.classList.toggle('car',on);reset();guide?.tick(0,true)}}),shotFrom=()=>{vw={p:cam.position.clone(),q:cam.quaternion.clone(),t:0}};
let suiW=false,umiAri=false,umiS=0;const umiMiru=()=>{const F=P.car?C:P;umiAri=!!(SK&&(S.seaT||S.kawa)&&(P.car&&!C.mode.want&&!C.mode.robot||P.fly&&!SK.st.water)&&SK.umi(F.x,F.z,hako()));body.classList.toggle('umi',umiAri);if(umiAri&&P.car&&!umiS){umiS=1;say('水辺が近くにあります','そのまま入ると、水上を走れます')}};let SK=null;const flyOff=()=>{P.fly=false;SK.st.on=false;SK.st.park=true;const s=SK.st,c=Math.cos(s.yaw),n=Math.sin(s.yaw);P.y=s.y;for(const[u,v]of[[-2.5,-.9],[2.5,-.9],[-3.4,-.9],[3.4,-.9],[-2.6,-3.6],[2.6,-3.6],[0,-5],[-4.6,0],[4.6,0],[0,-7],[-6.5,0],[6.5,0]]){const q={x:s.x+u*c+v*n,z:s.z-u*n+v*c,y:s.y},b=[q.x,q.z];hitWalls(q,.35);P.x=q.x;P.z=q.z;P.yaw=s.yaw+(u<0?-.4:u>0?.4:0);if(Math.hypot(q.x-b[0],q.z-b[1])<.25&&!wet(q.x,q.z)&&!S.inB(q.x,q.z)&&Math.abs(S.floor(q.x,q.z,s.y)-s.y)<1.3)break}P.y=S.floor(P.x,P.z,s.y);P.pit=-.06;body.classList.remove('fly');reset();vw=null;if(!eye){back3=3.2;follow(1);const p=cam.position.clone();p.x+=Math.sin(P.yaw)*2.2;p.z+=Math.cos(P.yaw)*2.2;p.y+=.9;vw={p,q:cam.quaternion.clone(),t:0}}};
// 乗車中の停止位置から車体を展開する
function folded(){
 const s=SK.st
 Object.assign(C,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,v:0,vs:0,pit:0,rol:0,st:0})
 SK.stop();P.fly=false;P.car=true;body.classList.remove('fly');body.classList.add('car')
 cy.yaw=C.yaw;cy.pit=.18;cy.idle=9;reset();shotFrom();guide?.tick(0,true);say('走行モード')
}
// 走行中の変形が終わった：速さと向きをそのまま空へ
function tobu2(){
 const s=SK.st,y=s.yuku,a=s.a,v=Math.max(0,C.v),f=[-Math.sin(C.yaw),-Math.cos(C.yaw)],pit=C.pit,rol=C.rol+(C.ban||0);s.rig=0
 if(!SK.start({rp3:true,launch:true,x:C.x,y:C.y,z:C.z,yaw:C.yaw}))return
 Object.assign(s,{deploy:1,rpm:1,a,ground:false,cine:false,vy:4,launchRise:1.5,keepV:v,keep:v>2?2.6:0,vx:f[0]*C.v-f[1]*(C.vs||0),vz:f[1]*C.v+f[0]*(C.vs||0),cy:cy.yaw,cp:cy.pit,idle:1,pit,rol,ky:C.y,yuku:y})
 sora1();if(!y)say('離陸',pad.on?'左スティックで前へ、右トリガーで上昇':mobile?'左の丸で前へ、「上がる」で上昇':'W で前へ、スペースで上昇')
}
// 車から空・水へ移る時の後始末。y＝押しているキーも忘れる
function sora1(y){Object.assign(P,{car:false,fly:true,x:C.x,y:C.y,z:C.z,yaw:C.yaw});C.v=C.vs=C.st=C.ban=C.dr=C.slide=0;C.leave=false;body.classList.remove('car');body.classList.add('fly');if(y||SK.st.yuku)reset();else if(!SK.st.water)pedalOff();shotFrom();guide?.tick(0,true)}
// 車のまま海へ入ると水上モード、浜へ上がると車
function nyusui(){
 if(C.mode.launch)C.mode.reset()
 const s=SK.st,v=C.v,vy=cl((C.y-(S.kawa?.at(C.x,C.z)??0))*-2-2,-6,-1);s.rig=0
 if(!SK.start({rp3:true,water:true,umi:1,x:C.x,y:C.y,z:C.z,yaw:C.yaw,boatSpeed:cl(v,-6,41)}))return
 Object.assign(s,{y:C.y,vy,cy:cy.yaw,cp:cy.pit,idle:1,nagasa:0,splash:cl(24+Math.abs(v)*6,24,150),pit:C.pit,rol:C.rol});sora1();pad.hit(6);say('水上モード','そのまま前へ。低い岸や浜から上がると車にもどります')
}
function agaru(){
 const s=SK.st;Object.assign(C,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,v:cl(s.boatSpeed,-6,drive.limit/3.6),vs:0,pit:s.pit,rol:s.rol,st:0,ban:0,dr:0,umiT:.9})
 cy.yaw=s.cy;cy.pit=cl(s.cp,.05,.4);cy.idle=1;SK.stop(true);P.fly=false;P.car=true;body.classList.remove('fly');body.classList.add('car');shotFrom();guide?.tick(0,true);say('走行モード')
}
const sm01=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// 水の上も車と同じ：アクセルで進み、ブレーキで止まる（止まってからはバック）
const suiko=()=>{const ky=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0),g=Math.max(inp.gas,pad.gas,ky<0?1:0,-inp.my),b=Math.max(inp.brk,pad.brk,ky>0?1:0);return b>.05?-b:g}
// 飛行から道路へ：速さを残したまま車にもどり、羽根は走りながらしまう
function oriru(){
 if(SK.st.fromRobot){
  const a=SK.st
  Object.assign(C,{x:a.x,y:a.y,z:a.z,yaw:a.yaw,v:0,vs:0,pit:0,rol:0,st:0,ban:0,dr:0})
  Object.assign(P,{fly:false,car:true,x:a.x,y:a.y,z:a.z,yaw:a.yaw})
  C.mode.reset()
  if(a.fromRobot.returnCar){
   const n=Math.sin(a.yaw),c=Math.cos(a.yaw)
   C.v=cl(-n*a.vx-c*a.vz,-6,drive.limit/3.6)
   C.vs=cl(c*a.vx-n*a.vz,-3,3)
   C.yr=C.slide=0;C.umiT=.15
   cy.yaw=a.cy;cy.pit=a.cp;cy.d=6.7+.035*Math.hypot(a.vx,a.vz);cy.idle=1;first=false
   SK.stop();body.classList.remove('fly','rpRobot');body.classList.add('car')
   shotFrom();vw.follow={x:C.x,z:C.z};pad.hit(2);guide?.tick(0,true);return
  }
  Object.assign(C.mode,{want:'robot',robot:1,yure:1})
  cy.yaw=a.cy;cy.pit=.16;cy.idle=0;first=false;SK.stop()
  body.classList.remove('fly');body.classList.add('car','rpRobot');pedalOff();shotFrom()
  snd.robot('land',1);pad.hit(5);guide?.tick(0,true);return
 }
 const s=SK.st,{deploy,rpm,a}=s,f=[-Math.sin(s.yaw),-Math.cos(s.yaw)]
 Object.assign(C,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,v:cl(s.vx*f[0]+s.vz*f[1],-4,drive.limit/3.6),vs:cl((-s.vx*f[1]+s.vz*f[0])*.35,-3,3),pit:s.pit*.5,rol:s.rol*.5,st:0,ban:0,dr:0,umiT:.9})
 cy.yaw=s.cy;cy.pit=cl(s.cp,.08,.4);cy.idle=1;SK.stop(true);Object.assign(s,{rp3:true,deploy,rpm,a,haya:-1})
 P.fly=false;P.car=true;body.classList.remove('fly');body.classList.add('car');pedalOff();shotFrom();pad.hit(5);snd.impact(2.5);guide?.tick(0,true);say('走行モード')
}
const michiN=(x,z)=>{let n=nearRoad(x,z,4);if(!n||n.d>170)n=nearRoad(x,z,5)||n;if(!n)return null;const{r}=n;return{r,x:n.x,z:n.z,u:n.u,v:n.v,d:n.d,o:r.o,lane:-(r.o?(r.l>1?r.w/4:0):Math.min(r.w/4,3))}}
// 変形（コントローラー ○・キー K・画面のボタン）。どの形態でも同じ：車⇔ロボット、空からは車。止まらなくてよい
function henkei(){
 if(!run||open||nemu||busy0()||!P.car&&!P.fly)return
 const m=C.mode
 if(P.fly)return SK.st.water?say('水の上では変形できません','浜から上がると車、飛ぶとロボットになります'):returnCar()
 if(m.launch||m.want==='camp')return returnCar()
 if(m.boost)return
 if(m.want==='robot'){
  // 走っている時は、勢いのまま車へ
  const v=m.v||0
  if(m.robot===1&&Math.abs(v)>1){m.attack=null;m.want='';m.v=0;C.v=v;C.vs=0;m.launch={t:0,retract:true};cy.idle=.4;return}
  return m.select('robot')
 }
 if(C.leave)return
 if(Math.hypot(C.v,C.vs||0)>.08&&!m.robot&&!m.camp){
  if(Object.values(C.openings).some(Boolean)||!$('rpPanel').hidden)return say('ドアと装備画面を閉じてください')
  m.launch={t:0,stay:true};return
 }
 m.select('robot')
}
// 乗り降り（△・キー E）。乗り降りだけに使う
function noriori(){
 const m=C.mode
 if(P.fly)return say('空と水の上では降りられません',SK.st.water?'浜から上がってから':'着地してから')
 if(m.launch||m.robot||m.want==='robot')return say('車に変形すると降りられます')
 ride()
}
function returnCar(){
 if(P.car){
  if(C.mode.launch){C.mode.launch.stay=false;return soar()}
  if(C.mode.want==='robot'||C.mode.want==='camp')C.mode.select(C.mode.want)
  return
 }
 if(!P.fly||SK.st.water)return
 const s=SK.st
 if(!s.fromRobot){if(!s.land)SK.exit();return}
 if(SK.ocean(s.x,s.z)||S.kawa?.at(s.x,s.z)!=null)return say('陸の上で車に変形できます','水へ降りると、そのまま水上を走れます')
 if(!s.land)SK.exit()
 if(s.land){s.fromRobot.returnCar=true;say('車に変形して着地します','上がると取り消し')}
}
import {action,advance} from './rp3-action.js'
function fight(kind){
 if(!P.car||P.fly||!run||open||nemu||busy0())return
 const m=C.mode
 if(m.boost||m.launch)return
 if(kind!=='boost')return action(m,kind)
 if(m.attack||m.robot!==1||m.want!=='robot')return
 m.boost={t:0};$('rpBoost').disabled=true
}
$('rpBoost').onclick=()=>fight('boost')
function thrustJump(m,dt){
 const j=m.boost
 $('rpBoost').disabled=!!j||!!m.attack||m.robot!==1||m.want!=='robot'
 if(!j)return
 const t=j.t+=dt,u=cl((t-.16)/1.32,0,1)
 if(!j.fired&&t>=.16){
  j.fired=true;snd.robot('launch',.93);pad.hit(5)
  SK?.kemuri(C.x,C.y+.07,C.z,.9,[0,0])
 }
 // 踏み切り、弾道、接地後の膝の沈み込み
 m.squat=sm01(t/.13)*(1-sm01((t-.13)/.12))+sm01((t-1.43)/.12)*(1-sm01((t-1.55)/.22))
 m.liftY=m.clearance=23.2*u*(1-u)
 m.jump=sm01(u*6)*sm01((1-u)*6)
 m.thrust=sm01((t-.09)/.09)*(1-sm01((u-.22)/.21))+.58*sm01((u-.69)/.16)*sm01((1-u)/.13)
 if(u===1&&!j.landed){
  j.landed=true;m.yure=1.35;pad.hit(9);snd.robot('land',1)
  for(const side of [-1,1])SK?.kemuri(C.x,C.y+.08,C.z,1.2,[side*Math.cos(C.yaw)*4,-side*Math.sin(C.yaw)*4])
 }
 if(t>=1.78){m.boost=null;m.squat=m.thrust=0;$('rpBoost').disabled=false}
}
document.getElementById('rpFight').onclick=e=>{if(e.target.dataset.move)fight(e.target.dataset.move)}
function soar(yuku){if(!Array.isArray(yuku))yuku=null;if(!SK||P.fly||C.doorTime||noru().on)return;if(P.car){
 const m=C.mode
 if(m.launch){
  // ロボットへ変形している途中で飛行を押したら、そのまま離陸まで続ける
  if(m.launch.stay){m.launch.stay=false;return}
  if(m.launch.retract)return
  if(m.robot){m.want='';m.v=m.squat=0;m.launch.retract=true;return say('変形を取り消しました')}
  m.launch=null;m.squat=0
  return say('変形を取り消しました')
 }
 if(m.robot===1&&m.want==='robot'){
  if(m.attack)return say('攻撃が終わってから離陸できます')
  $('rpPanel').hidden=true
  if(!SK.start({rp3:true,launch:true,fromRobot:true,x:C.x,y:C.y+(C.mode.liftY||0),z:C.z,yaw:C.yaw}))return
  const v=cl(C.mode.v||0,-3,12)
  SK.st.cy=cy.yaw;SK.st.cp=cy.pit;SK.st.idle=.5
  Object.assign(SK.st,{vx:-Math.sin(C.yaw)*v,vz:-Math.cos(C.yaw)*v,vy:5,ground:false,rig:0,launchRise:1})
  C.mode.reset();C.v=C.vs=C.st=C.ban=0;C.leave=false
  Object.assign(P,{car:false,fly:true,x:C.x,y:SK.st.y,z:C.z,yaw:C.yaw})
  body.classList.remove('car','rpRobot');body.classList.add('fly')
  SK.st.yuku=yuku;pedalOff();shotFrom();guide?.tick(0,true);snd.robot('launch',1);pad.hit(5);say("ジェット飛行");return
 }
 {
  if(m.want==='robot'){m.launch={t:0,yuku};return say('変形後に離陸します')}
  if(m.want||m.camp||m.robot||SK.st.haya||C.leave)return say('収納が終わってから離陸できます')
  if(Object.values(C.openings).some(Boolean)||!$('rpPanel').hidden)return say('ドアと装備画面を閉じてください')
  m.launch={t:0,yuku}
  if(Math.hypot(C.v,C.vs||0)>.08)say('離陸準備','走行の勢いで変形してブーストジャンプします')
  return
 }
}}
function ride(){
 if(C.mode.launch)return soar()
 if(C.mode.robot||C.mode.want==='robot'){C.mode.select('robot');return}
 if(P.car&&SK?.st.haya>0){SK.hashiri();return}
 if(P.fly){if(SK.exit())flyOff();return}if(C.doorTime||noru().on)return;if(P.car&&Math.hypot(C.v,C.vs||0)>.3){if(Math.abs(C.v)>8.4)say('30km/hまで落とすと降りられます');else C.leave=true;return}C.leave=false;C.v=C.vs=C.dr=C.yr=C.slide=0;if(!P.car&&Math.hypot(P.x-C.x,P.z-C.z)>6)callCar();if(P.car?nr.leave():nr.enter()){if(!first||!P.car)shotFrom();$('msg').classList.remove('on');clearTimeout(mt);return}C.doorTime=.0001;C.doorAngle=0;$('msg').classList.remove('on');clearTimeout(mt);if(P.car){const s=[Math.cos(C.yaw),-Math.sin(C.yaw)];P.car=false;P.x=C.x+s[0]*1.7;P.z=C.z+s[1]*1.7;hitWalls(P,.35);if(wet(P.x,P.z)){P.x=C.x;P.z=C.z}P.y=S.floor(P.x,P.z,C.y);P.yaw=C.yaw;P.pit=0}else{if(Math.hypot(P.x-C.x,P.z-C.z)>6)callCar();P.car=true;cy.yaw=C.yaw;cy.pit=.12;cy.idle=9;C.v=0}body.classList.toggle('car',P.car);reset();guide?.tick(0,true)}
// ---- 交通
const NC=mobile?26:ultra?72:46;const tc=[];
const nextEdge=(ri,k,dir)=>{const n=S.roads[ri].i[k],o=[];for(const[r2,k2]of S.deg[n]){const r=S.roads[r2];if(r.c>5)continue;if(k2<r.i.length-1&&!(r2===ri&&k2===k&&dir<0))o.push([r2,k2,1]);if(k2>0&&!r.o&&!(r2===ri&&k2===k&&dir>0))o.push([r2,k2,-1])}if(!o.length)return null;const R=S.roads[ri],a=R.p[k-dir]||R.p[k],b=R.p[k],h=Math.atan2(b[1]-a[1],b[0]-a[0]);const w=o.map(e=>{const r=S.roads[e[0]],q=r.p[e[1]+e[2]],t=Math.cos(Math.atan2(q[1]-b[1],q[0]-b[0])-h);return(t<-.6?.001:t>.8?3:.8)*(r.c<4?1.6:.5)});let s=rnd()*w.reduce((a,b)=>a+b);for(let i=0;i<o.length;i++)if((s-=w[i])<=0)return o[i];return o[0]};
function spawn(c,near){const F=P.car?C:P;for(let t=0;t<16;t++){const an=rnd()*6.283,dd=near?25+rnd()*(mobile?250:360):120+rnd()*(mobile?170:290),qx=F.x+Math.cos(an)*dd,qz=F.z+Math.sin(an)*dd,g=S.rg.at(qx,qz);if(!g.length)continue;const s=g[rnd()*g.length|0],r=s.r;if((c.t==='bus'&&(r.c>2||r.w<6||r.m)||c.t==='truck'&&!(r.eight||r.n==='国道8号'||t>11&&r.c<=1&&r.w>=7))||r.c>4||r.p.length<2||rnd()<(r.c>3?.72:0))continue;const k=s.k-1,p=r.p[k],d=Math.hypot(p[0]-F.x,p[1]-F.z);if(d>(mobile?320:440)||d<(near?25:100))continue;if(!S.guard12.safe(p[0],p[1],r))continue;if(tc.some(o=>o!==c&&o.on&&Math.hypot(o.x-p[0],o.z-p[1])<14))continue;c.until=c.readyAt=0;c.joined=false;c.ri=S.roads.indexOf(r);c.dir=r.o||rnd()<.5?1:-1;c.k=c.dir>0?k:k+1;c.s=0;c.v=6;c.on=true;c.ang=null;c.x=p[0];c.z=p[1];c.yaw=Math.atan2(-s.u*c.dir,-s.v*c.dir);return}c.on=false}
const sigState=(a,t,j)=>S.signals.state(a,t,j);
import {busDwell} from './everyday23.js'
import {slip} from './bypass.js'
function lane(r,c){if(r.eight&&c.joined)return r.w/4;if(r.join)return slip(r,r.L[c.k]+c.s);return r.o?(r.l>1?(c.id%r.l-(r.l-1)/2)*r.w/r.l:0):r.l>=4?r.w*(c.id%2?.37:.14):r.w/4}
// 橋上の一般車は橋を描いた縦断線に沿わせる。川床を基準に高さを選ばない。
function trafficY(c){
 const r=S.roads[c.ri],x=c.x,z=c.z
 if(r.b||r.ry||r.t||r.fly){
  let s=r.L[c.k]+c.s*c.dir,nearest=Infinity
  for(let i=Math.max(1,c.k-2);i<=Math.min(r.p.length-1,c.k+2);i++){
   const a=r.p[i-1],b=r.p[i],u=b[0]-a[0],v=b[1]-a[1],dx=x-a[0],dz=z-a[1]
   const f=cl((dx*u+dz*v)/(u*u+v*v||1),0,1),d=(dx-u*f)**2+(dz-v*f)**2
   if(d<nearest){nearest=d;s=r.L[i-1]+f*(r.L[i]-r.L[i-1])}
  }
  return (r.top||r.yf)(s,x,z)
 }
 return S.floor(x,z,S.H(x,z))
}
function traffic(dt,t){const F=P.car?C:P;for(const c of tc){if(!c.on){if(rnd()<.05)spawn(c);continue}const r=S.roads[c.ri],a=r.p[c.k],b=r.p[c.k+c.dir];if(!b){const n=nextEdge(c.ri,c.k,c.dir);if(!n){c.on=false;continue}c.joined=!!r.join&&S.roads[n[0]].eight;[c.ri,c.k,c.dir]=n;continue}const l=Math.hypot(b[0]-a[0],b[1]-a[1])||.01,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;
  let stop=Infinity;
  const offset=lane(r,c),ax=a[0]+u*c.s+v*offset,az=a[1]+v*c.s-u*offset;
  let want=(r.m?r.mk?11:23:r.c<=1?12.5:r.c<=3?10.5:6.5)*(S.WU.snow.value>.5||we===3?.72:we===2?.88:1);const fx=-Math.sin(c.yaw||0),fz=-Math.cos(c.yaw||0);const see=(x,z,s)=>{const dx=x-c.x,dz=z-c.z,f=dx*fx+dz*fz,q=Math.abs(-dx*fz+dz*fx);if(f>1&&f<9+c.v*1.4&&q<1.7)want=Math.min(want,Math.max(0,(f-s)*.9))};if(c.x!==undefined){for(const o of tc)if(o!==c&&o.on&&!(Math.abs((o.hy??0)-(c.hy??0))>3)&&Math.abs(o.x-c.x)<26&&Math.abs(o.z-c.z)<26&&Math.cos(o.yaw-c.yaw)>-.3)see(o.x,o.z,(CAR.K[o.t].L+CAR.K[c.t].L)/2+2.4);for(const o of tc)if(o.on&&o.id<c.id&&o.x!==undefined&&Math.hypot(o.x-c.x,o.z-c.z)<2.6&&Math.cos(o.yaw-c.yaw)>.5){c.lap=(c.lap||0)+dt;if(c.lap>1.5&&Math.hypot(c.x-F.x,c.z-F.z)>30){c.lap=0;c.on=false}}const hy=c.hy??C.y;if(Math.abs(hy-C.y)<3)see(C.x,C.z,6.8);if(!P.car&&Math.abs(hy-P.y)<3)see(P.x,P.z,4.5);
   for(const s of S.st.at(ax,az)){
    const dot=s[2]*u+s[3]*v;if(dot<.78)continue;
    const dx=s[0]-ax,dz=s[1]-az,f=(dx*s[2]+dz*s[3])/dot-CAR.K[c.t].L*.5-.84;
    const lateral=Math.abs(dx*v-dz*u);
    if(f<-.72||f>32||lateral>s[4]+Math.min(.6,f*.04))continue;
    const g=sigState(s[5],t,s[6]);
    if(g===2||g===1&&f>c.v*c.v/8.5){
      stop=Math.min(stop,Math.max(0,f));
      want=Math.min(want,Math.sqrt(stop*6.1),stop*1.28)
    }
   }
   if(L)want=Math.min(want,L.stop(c,fx,fz))}
  if(c.t==='bus')want=Math.min(want,busDwell(S,c,t,u,v));c.brk=c.v<.3||want<c.v-.8;c.v+=cl(want-c.v,-9*dt,2.6*dt);if(c.v<.05&&want<.3)c.v=0;const ds=Math.min(c.v*dt,stop);if(ds<.001&&stop<.08)c.v=0;c.s+=ds;
  const f=Math.min(1,c.s/l),o=offset;if(c.s>=l){c.s-=l;c.k+=c.dir}
  const X=a[0]+(b[0]-a[0])*f+v*o,Z=a[1]+(b[1]-a[1])*f-u*o,w=Math.atan2(-u,-v);if(c.ang===null){c.x=X;c.z=Z;c.yaw=w;c.ang=1}const k=1-Math.exp(-dt*Math.max(1.5,c.v*.42));c.x+=(X-c.x)*k+0;c.z+=(Z-c.z)*k;if(!S.guard12.safe(c.x,c.z,r)){if(!S.guard12.safe(X,Z,r)){c.on=false;continue}c.x=X;c.z=Z}let d=w-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=d*(1-Math.exp(-dt*(c.v*.35)));if(Math.hypot(c.x-F.x,c.z-F.z)>(mobile?360:480)||c.x<X0+20||c.x>X1-20||c.z<Z0+20||c.z>Z1-20)c.on=false}
 // 後ろに並んだ車がカメラをふさぐ時は、その車だけ映さない
 const vx=cam.position.x-C.x,vz=cam.position.z-C.z,vl=Math.hypot(vx,vz)||1,inWay=c=>{if(!P.car||first)return false;const x=c.x-C.x,z=c.z-C.z,a=(x*vx+z*vz)/vl,b=c.t==='bus'||c.t==='truck'?6.5:3.2;return a>1.5&&a<vl+b&&Math.abs(x*vz-z*vx)/vl<2.1};
 CAR.begin();for(const c of tc)if(c.on&&c.x!==undefined&&!inWay(c)){c.sp=(c.sp||0)+c.v*dt/CAR.K[c.t].r;CAR.car(c.t,c.x,(c.hy=trafficY(c))+.04,c.z,c.yaw,c.col,want0(c),Math.hypot(c.x-cam.position.x,c.z-cam.position.z),-c.sp,0,c.id+1,...lean(c,dt))}
 if(C.doorTime||nr?.on||!(P.car&&first)){me.updateMatrixWorld();CAR.own(MYC,me.matrixWorld,'#80132e',P.car?(C.v<-.12?3:C.br?2:1):0,-C.sp,-C.st,C.doorAngle,C.openings,SK&&(P.fly&&SK.st.rp3||!P.fly&&(SK.st.haya||SK.st.deploy>0||SK.st.rig>0))?SK.st:null,SK?.st.fromRobot||C.mode)}CAR.end()}
const MYC='rp3',want0=c=>c.brk?2:1;let CAR;
// ---- 電車
function chain(k,re,near){const E=S.rails.filter(r=>r.k===k&&r.p.length>1&&(!re||re.test(r.n))).map(r=>({p:r.p.map((q,i)=>[q[0],q[1],r.y[i]])}));const K=q=>q[0].toFixed(0)+','+q[1].toFixed(0),m=new Map();E.forEach((e,i)=>{for(const s of[0,1]){const q=K(s?e.p.at(-1):e.p[0]);(m.get(q)||m.set(q,[]).get(q)).push([i,s])}});let best=[],bl=0;E.forEach((e0,i0)=>{for(const s0 of[0,1]){{const q=s0?e0.p.at(-1):e0.p[0];if(m.get(K(q)).length>1||near&&Math.hypot(q[0]-near[0],q[1]-near[1])>90)continue}const used=new Set();let i=i0,s=s0,out=[],L=0;for(;;){used.add(i);const p=s?E[i].p.slice().reverse():E[i].p;for(const q of p){if(out.length)L+=Math.hypot(q[0]-out.at(-1)[0],q[1]-out.at(-1)[1]);out.push(q)}const a=out.at(-3)||out[0],b=out.at(-1);let nx=null,bd=.55;for(const[j,t]of m.get(K(b))||[]){if(used.has(j))continue;const q=t?E[j].p.at(-2):E[j].p[1],l1=Math.hypot(b[0]-a[0],b[1]-a[1])||1,l2=Math.hypot(q[0]-b[0],q[1]-b[1])||1,d=((b[0]-a[0])*(q[0]-b[0])+(b[1]-a[1])*(q[1]-b[1]))/l1/l2;if(d>bd){bd=d;nx=[j,t]}}if(!nx)break;[i,s]=nx}if(L>bl){bl=L;best=out}}});const L=[0];for(let i=1;i<best.length;i++)L.push(L[i-1]+Math.hypot(best[i][0]-best[i-1][0],best[i][1]-best[i-1][1]));return{p:best,L,len:bl}}
const at=(c,s,o)=>{s=cl(s,0,c.len);let a=0,b=c.L.length-1;while(b-a>1){const m=a+b>>1;c.L[m]<=s?a=m:b=m}const t=(s-c.L[a])/(c.L[b]-c.L[a]||1),p=c.p[a],q=c.p[b];return o.set(p[0]+(q[0]-p[0])*t,p[2]+(q[2]-p[2])*t,p[1]+(q[1]-p[1])*t)};
const TNS=[];function mkTrain(kind,k,n,len,gap,v,wait0,y,re,near,s0=0){const c=chain(k,re,near);if(c.len<200)return;const hd=train(kind,true),md=train(kind,false),m=new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.15}),g=[];for(let i=0;i<n;i++){const o=new T.Mesh(i===0||i===n-1?hd:md,m);o.castShadow=true;o.visible=false;scene.add(o);g.push(o)}TNS.push({c,g,n,k,len:len+gap,v,s:s0?c.len*s0:-wait0*v,dir:1,wait:wait0,y,tot:n*(len+gap)})}
const A1=new T.Vector3(),B1=new T.Vector3();function trains(dt){for(const t of TNS){if(t.k===3&&!t.st){t.st=[];t.V=t.v;t.hold=0;t.done=-1;for(const[x,z]of[[1598,-1482],[297,-317]]){let m=60,q=0;for(let s=0;s<t.c.len;s+=6){at(t.c,s,A1);const d=Math.hypot(A1.x-x,A1.z-z);if(d<m){m=d;q=s}}if(m<60)t.st.push(q)}}
  if(t.st){const c=t.s-t.tot/2;let w=t.V;t.st.forEach((q,i)=>{const d=(t.dir>0?q:t.c.len-q)-c;if(t.done===i){if(Math.abs(d)>160)t.done=-1;return}if(d>-1&&d<130){w=Math.min(w,Math.sqrt(Math.max(0,d)*1.7)+.25);if(d<.5){w=0;t.hold+=dt;if(t.hold>14){t.hold=0;t.done=i}}}});t.v=w<t.v?w:Math.min(w,t.v+dt*.9)}t.s+=t.v*dt;if(t.s>t.c.len+t.tot){if(t.k!==3)t.dir*=-1;t.s=-t.wait*(t.V||t.v)}t.g.forEach((o,i)=>{const s=t.s-(i+.5)*t.len;if(s<t.len*.4||s>t.c.len-t.len*.4){o.visible=false;return}const f=t.dir>0?s+t.len*.33:t.c.len-s-t.len*.33,b=t.dir>0?s-t.len*.33:t.c.len-s+t.len*.33;at(t.c,f,A1);at(t.c,b,B1);o.visible=true;const x=(A1.x+B1.x)/2,z=(A1.z+B1.z)/2;o.position.set(x,(A1.y+B1.y)/2+t.y,z);o.rotation.y=Math.atan2(-(A1.x-B1.x),-(A1.z-B1.z))+(i===t.n-1?Math.PI:0)})}}
// ---- 信号
function mkSignals(){return mawasu(installSignals(S,D,scene))}
function signals(t){S.signals.update(t,P.car?C:P)}
// ---- 地図
let mapC;const MS=mobile?.35:.5;function*mkMap(){mapC=document.createElement('canvas');mapC.width=(X1-X0)*MS;mapC.height=(Z1-Z0)*MS;const g=mapC.getContext('2d');g.fillStyle='#e9ebe4';g.fillRect(0,0,9999,9999);g.scale(MS,MS);g.translate(-X0,-Z0);{g.fillStyle='#cfe0bd';if(mai.home){for(let z=Z0;z<Z1;z+=20)for(let x=X0;x<-560;x+=20)if(S.H(x,z)>17)g.fillRect(x,z,20,20)}else for(let z=Z0;z<Z1;z+=20){yield;for(let x=X0;x<X1;x+=20){const h=S.H(x,z),s=Math.hypot(S.H(x+20,z)-h,S.H(x,z+20)-h);if(h<-1)g.fillStyle='#a9cfe8';else if(s>3)g.fillStyle=s>9?'#bcd2a8':'#cfe0bd';else continue;g.fillRect(x,z,20.5,20.5)}}}const poly=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(q=>g.lineTo(q[0],q[1]));g.fill()};for(const w of S.water)poly(w.p,'#8fc0e6');g.fillStyle='#cfd0c9';{const v=new DataView(D.fb0);for(let o=0;o<v.byteLength;o+=18){if(o%3600===0)yield;const f=i=>v.getInt16(o+i*2,true);g.save();g.translate(f(0)/5,f(1)/5);g.rotate(f(4)/1000);g.fillRect(-f(2)/20,-f(3)/20,f(2)/10,f(3)/10);g.restore()}}g.lineCap=g.lineJoin='round';for(const pass of[0,1])for(let c=7;c>=0;c--){for(const r of S.roads){if(r.c!==c)continue;yield;g.strokeStyle=pass?(c<=1?'#ffcf5c':c<=3?'#fff0a8':r.rn===2?'#efe6d2':'#fff'):r.rn?'#c0b89f':'#a9aca4';g.beginPath();r.p.forEach(q=>g.lineTo(q[0],q[1]));g.lineWidth=r.w+(pass?r.rn?.6:1.5:r.rn?3:5);if(r.t&&r.c<=5){g.save();g.lineCap='butt';if(pass){g.strokeStyle='rgba(255,255,255,.82)';g.lineWidth=Math.max(3,r.w-1)}else{g.setLineDash([16,11]);g.strokeStyle='#6f7680';g.lineWidth=r.w+8}g.stroke();g.restore()}else g.stroke()}}for(const r of S.rails){g.setLineDash(r.f===2?[14,14]:[]);g.beginPath();r.p.forEach(q=>g.lineTo(q[0],q[1]));g.lineWidth=r.k===2?6:4;g.strokeStyle=r.k===2?'#2c62b5':r.k?'#555':'#d06a3a';g.stroke()}}
// ミニマップの大きさ。[画面での大きさ, 映る範囲(m), 印の大きさ]
const MM=[[116,232,1],[210,700,1.15],[330,1500,1.35]];const mg=$('map').firstChild.getContext('2d');function mini(){const F=P.car?C:P,q=MM[drive.mm]||MM[0],n=q[0]*2,z=n/q[1]/MS,k=q[2]/z,y=P.car?C.yaw:P.yaw;if(mg.canvas.width!==n)mg.canvas.width=mg.canvas.height=n;mg.setTransform(1,0,0,1,0,0);mg.fillStyle='#dfe3dc';mg.fillRect(0,0,n,n);mg.translate(n/2,n/2);mg.scale(z,z);mg.drawImage(mapC,(X0-F.x)*MS,(Z0-F.z)*MS);guide?.paint(mg,x=>(x-F.x)*MS,z=>(z-F.z)*MS,k*2);D.pl.forEach((p,i)=>{const b=dai(p);mg.fillStyle=found[p[0]]?'#e0a400':'#d2322a';mg.beginPath();mg.arc((p[1]-F.x)*MS,(p[2]-F.z)*MS,k*(b?15:7),0,7);mg.fill();if(b){mg.strokeStyle='#fff';mg.lineWidth=k*4;mg.stroke()}});mg.setTransform(1,0,0,1,0,0);miniNa(mg,F,n,n/q[1]);mg.setTransform(q[2],0,0,q[2],n/2,n/2);mg.rotate(-y);mg.fillStyle='#124a9c';mg.strokeStyle='#fff';mg.lineWidth=4;mg.beginPath();mg.moveTo(0,-17);mg.lineTo(12,13);mg.lineTo(0,6);mg.lineTo(-12,13);mg.closePath();mg.stroke();mg.fill();mg.fillStyle='#124a9c';mg.font='700 24px sans-serif';mg.textAlign='center';mg.textBaseline='middle';mg.setTransform(1,0,0,1,n/2,n/2);mg.lineWidth=5;mg.strokeText('北',0,20-n/2);mg.fillText('北',0,20-n/2)}
function mmSize(){document.documentElement.style.setProperty('--mi',drive.mm);document.documentElement.style.setProperty('--mm',(MM[drive.mm]||MM[0])[0]+'px');if(run)mini()}
function mmNext(){drive.mm=(drive.mm+1)%3;store.set('mm',drive.mm);const e=$('settings').querySelector('select[name=mm]');if(e)e.value=drive.mm;mmSize();say('ミニマップ '+['小','中','大'][drive.mm],['まわり約230m','まわり約700m','まわり約1.5km'][drive.mm])}
let MV=null;function big(){MV?.redraw()}
const found=store.get('found',{});if(found['福井コロナワールド'])found['福井コロナシネマワールド']=1;function list(){guide.mark();$('pl').innerHTML=D.pl.map((p,i)=>!guide.visible(p)?'':`<li><button data-i="${i}" class="${found[p[0]]?'ok':''}"><b>${i+1}　${p[0]}</b><small>${p[3]}</small></button></li>`).join('');$('cnt').textContent=`見つけた名所 ${D.pl.filter(p=>found[p[0]]).length} / ${D.pl.length}　選ぶと左上と地図に道案内が出ます。`;document.querySelectorAll('#ql button').forEach(b=>b.classList.toggle('on',+b.dataset.q===Q))}
let open=false;const PZ=pause({save:()=>SV?.auto(),focus:()=>MV?.focus(),menu:v=>menu(v),settings:()=>$('gear').click(),soar:()=>soar(),henkei:()=>henkei(),mode:()=>C.mode,driving:()=>P.car});function menu(v){open=v;if(!v)PZ.hide();if(v&&document.pointerLockElement)document.exitPointerLock();snd.hush(v);$('sky').classList.remove('on');$('menu').classList.toggle('on',v);reset();if(v){list();SV?.auto();SV?.row();MV?.open()}else MV?.close()}
function go(i){guide.go(i)}
let mt;function say(a,b){$('msg').innerHTML='';const e=document.createElement('b');e.textContent=a;$('msg').append(e,b||'');/* 変形まわりの知らせは、動きが見えるように下のはしへ小さく出す */$('msg').classList.toggle('chi',(P.car||P.fly)&&/モード|ローター|離陸|離水|着水|着陸|設営|ロボットに/.test(a));$('msg').classList.add('on');clearTimeout(mt);mt=setTimeout(()=>$('msg').classList.remove('on'),3800)}
function where(){const F=P.car?C:P;let b='',m=14;for(const s of S.rg.at(F.x,F.z)){if(!s.r.n)continue;const d=S.near(s,F.x,F.z)[0]-s.r.w/2;if(d<m){m=d;b=s.r.n}}let n='',q=70;for(const e of D.named){const d=Math.abs(e[1]-F.x)<70?Math.hypot(e[1]-F.x,e[2]-F.z):99;if(d<q){q=d;n=e[0]}}let pn=null,pd=1e9;for(const p of D.pl){const d=Math.hypot(p[1]-F.x,p[2]-F.z);if(d<pd){pd=d;pn=p}}
 // 1行目＝いまいる市町と町名、2行目＝走っている道と、すぐ近くの目印
 const t=machi.at(F.x,F.z),A=t?[t.c,t.n].filter(Boolean).join('　'):'',N=n?n+' 付近':pn&&pd<220?pn[0]+' 付近':'';$('road').textContent=A||b||N||(pn&&pd<3000?pn[0]+' 方面':'山あいの道');$('near').textContent=[A&&b,N].filter(Boolean).join('・');if(!pn)return;if(pd<48&&!found[pn[0]]){found[pn[0]]=1;store.set('found',found);if(!guide.target)say(pn[0]+' を見つけた',pn[3])}}
// ---- 指とキーの操作
const pt=new Map();let stickId=null,sx=0,sy=0;const R0=52;function knob(){$('knob').style.transform=`translate(${inp.mx*40}px,${inp.my*40}px)`}
function mae0(){if(P.fly)SK.front();else if(P.car){cy.yaw=C.yaw;cy.pit=.12;cy.idle=9}else P.pit=0}
function reset(){pt.clear();stickId=null;inp.mx=inp.my=inp.gas=inp.brk=0;knob();for(const k in key)key[k]=false;pedalOff();document.querySelectorAll('.te.on').forEach(b=>b.classList.remove('on'))}
// 指の覚え違いを残さない：「離した」が届かないこと（重い時の打ち切り、画面の入れかえ）があるので、1本目の指が触れたら前の指を全部忘れる
addEventListener('pointerdown',e=>{if(!e.isTrusted||e.pointerType!=='touch'||!e.isPrimary)return;pt.clear();stickId=null;inp.mx=inp.my=0;inp.far=false;knob();pedalOff();key.Space=key.ShiftLeft=false;document.querySelectorAll('.te.on').forEach(b=>{b.classList.remove('on')})},true);
let stickT=0;const cvs=$('c'),oku=e=>{$('sky').classList.remove('on');try{cvs.setPointerCapture(e.pointerId)}catch{}const left=e.pointerType!=='mouse'&&e.clientX<innerWidth*.46&&e.clientY>innerHeight*.35;if(left&&(stickId===null||performance.now()-stickT>1500)){stickId=e.pointerId;const r=$('stick').getBoundingClientRect(),cx=r.left+r.width/2,cyy=r.top+r.height/2;const inS=Math.hypot(e.clientX-cx,e.clientY-cyy)<r.width*.75;sx=inS?cx:e.clientX;sy=inS?cyy:e.clientY;mv(e)}else pt.set(e.pointerId,[e.clientX,e.clientY])};cvs.addEventListener('pointerdown',oku);
function mv(e){stickT=performance.now();let x=(e.clientX-sx)/R0,y=(e.clientY-sy)/R0;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(Math.hypot(x,y)<.12)x=y=0;inp.mx=x;inp.my=y;inp.far=l>1.45;knob()}
cvs.addEventListener('pointermove',e=>{if(e.pointerId===stickId)return mv(e);const q=pt.get(e.pointerId);if(!q){if(e.pointerType==='touch'&&e.buttons)oku(e);return}/* 押したまま忘れられた指は、動いたら受け取り直す */const k=(e.pointerType==='mouse'?.0036:.0058),dx=(e.clientX-q[0])*k,dy=(e.clientY-q[1])*k;q[0]=e.clientX;q[1]=e.clientY;if(P.fly)SK.look(dx,dy);else if(P.car){cy.yaw-=dx;cy.pit=cl(cy.pit+dy*.6,-.12,1.1);cy.idle=0}else{P.yaw-=dx;P.pit=cl(P.pit-dy,-1.35,1.35)}});
const up=e=>{if(e.pointerId===stickId){stickId=null;inp.mx=inp.my=0;inp.far=false;knob()}pt.delete(e.pointerId)};cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);cvs.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());/* Android は touch-action だけで足りる。受け取り方が「待たせる」形だと、重い時にスマホがタッチを打ち切ってしまう */if(!/Android/.test(navigator.userAgent))document.addEventListener('touchmove',e=>{if(!open)e.preventDefault()},{passive:false});
const pedalOff=pedaru(inp,$);
$('run').onclick=()=>{inp.run=!inp.run;$('run').classList.toggle('on',inp.run)};$('ride').onclick=$('off').onclick=ride;$('view').onclick=()=>{if(P.car&&(C.mode.robot||C.mode.camp||C.mode.want)){cy.yaw+=Math.PI*.5;cy.idle=-3;return}if(P.fly){SK.view();return}if(!P.car&&L?.hero){eye=eye?0:1;store.set('eye',eye);return}first=!first;$('view').textContent=first?'外から':'運転席'};$('tm').onclick=()=>$('sky').classList.toggle('on');$('sky').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.se)setSeason(+d.se);else if(d.we)setWeather(+d.we);else if(d.ti)setTime(+d.ti);else if(d.so){snd.start();snd.set(d.so==='1');store.set('snd',+d.so);setTime()}else $('sky').classList.remove('on')};$('map').onclick=()=>menu(true);$('close').onclick=()=>menu(false);
// ---- セーブ
const BD=[X0,Z0,X1,Z1];let SV=null;
const place=(F=P.car?C:P)=>{let n='',q=90;for(const e of D.named){const d=Math.hypot(e[1]-F.x,e[2]-F.z);if(d<q){q=d;n=e[0]}}if(!n){let m=1e9;for(const p of D.pl){const d=Math.hypot(p[1]-F.x,p[2]-F.z);if(d<m){m=d;n=p[0]}}const t=machi.at(F.x,F.z);n=t&&t.n?t.c+' '+t.n:n+' 方面'}else n+=' 付近';return n};
function take(){const r=v=>Math.round(v*1000)/1000,F=P.car?C:P,t=guide?.target;return{x:r(F.x),z:r(F.z),y:r(F.y),yaw:r(P.car?cy.yaw:P.yaw),cx:r(C.x),cz:r(C.z),cyaw:r(C.yaw),car:P.car?1:0,first:first?1:0,se,we,tm,place:place(),n:D.pl.filter(p=>found[p[0]]).length,goal:t?t.slice(0,3):null,m:mai.id,...P.car&&C.mode.want==='robot'&&C.mode.robot===1?{rb:1}:{},...P.fly?SK.save():{}}}
// 記録の場所へ置く。街を建てる前に場所だけ、建てた後に車と向きを合わせる
function putAt(d){C.mode.reset();SK?.stop();P.fly=false;body.classList.remove('fly');nr?.stop();vw=null;C.doorAngle=C.doorTime=0;P.car=false;P.x=d.x;P.z=d.z;P.yaw=d.yaw;P.pit=0;C.v=0;C.st=0;C.vs=C.dr=C.yr=C.slide=0;C.leave=false}
function settle(d){let yobu=true;callCar();if(Math.hypot(d.cx-d.x,d.cz-d.z)<150&&!wet(d.cx,d.cz)&&!S.inB(d.cx,d.cz)){C.x=d.cx;C.z=d.cz;C.yaw=d.cyaw;yobu=false}C.y=S.floor(C.x,C.z,d.car?d.y:undefined);if(d.arr)arrive(d);else if(d.car){P.car=true;if(d.rb){C.mode.want='robot';C.mode.robot=1}P.x=C.x;P.z=C.z;cy.yaw=d.yaw;cy.pit=.12;cy.idle=9}else if(d.fly&&SK){P.fly=true;SK.st.rig=d.water?1:0;SK.start({...d,rp3:true,fromRobot:!d.water});if(!d.water)first=false;body.classList.add('fly')}else if(!S.inB(P.x,P.z)&&!wet(P.x,P.z)){if(Math.hypot(C.x-P.x,C.z-P.z)<(yobu?6:1.6))zurasu()}else{P.x=C.x+Math.cos(C.yaw)*1.7;P.z=C.z-Math.sin(C.yaw)*1.7;hitWalls(P,.35);if(yobu)zurasu()}P.y=P.fly?SK.st.y:S.floor(P.x,P.z,d.arr?undefined:d.y);first=!!d.first;$('view').textContent=first?'外から':'運転席';body.classList.toggle('car',P.car);reset()}
function refreshPlace(d){
 if(!d||(d.m||HAJIME)!==mai.id)return d
 const pos=d.car?{x:d.cx,z:d.cz}:d
 return {...d,place:place(pos)}
}
function goal(d){guide.reset();const t=d.goal;if(!t||!Number.isFinite(t[1])||!Number.isFinite(t[2]))return;const i=D.pl.findIndex(p=>p[0]===t[0]);guide.go(i>=0?i:[window.fukuiPC&&t[0]||place({x:t[1],z:t[2]}),t[1],t[2]],false,true)}
// PCでは画面をクリックするとマウスだけで見まわせる
if(window.fukuiPC){
 $('how').replaceChildren('W A S D で移動、画面をクリックするとマウスで見まわせます（Esc で矢印に戻る）',document.createElement('br'),'E 車に乗る　F 変形・着陸・着水・再離水　J キャンプ　K ロボット　Z パンチ　X キック　B ガード　Shift 走る　C 視点　M 地図　N ミニマップの大きさ　T 時間　Y 季節　U 天気　F11 全画面',document.createElement('br'),'コントローラーは、つないでボタンを押すと使えます')
 cvs.addEventListener('click',()=>{if(run&&!open&&!document.pointerLockElement)cvs.requestPointerLock()?.catch?.(()=>{})})
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement!==cvs||open)return;const dx=cl(e.movementX,-240,240)*.0021,dy=cl(e.movementY,-240,240)*.0021;if(P.fly)SK.look(dx,dy);else if(P.car){cy.yaw-=dx;cy.pit=cl(cy.pit+dy*.6,-.12,1.1);cy.idle=0}else{P.yaw-=dx;P.pit=cl(P.pit-dy,-1.35,1.35)}})
}
// ほかの枚へ移る。今は画面を作り直して続ける（場所・向き・速さ・季節・天気・時間・視点は引き継ぐ）
function lean(c,dt){const d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);if(d>170){c.pi=undefined;return[0,0]}const r=S.roads[c.ri],p=c.t==='bus'?2.8:1.3,X=-Math.sin(c.yaw),Z=-Math.cos(c.yaw);let a,b=0;if(r.t){const s=r.L[c.k]+c.s*c.dir;a=Math.atan2(r.yf(s+p*c.dir)-r.yf(s-p*c.dir),2*p)}else{const y=c.hy,h=(u,v)=>S.floor(c.x+X*u-Z*v,c.z+Z*u+X*v,y);a=Math.atan2(h(p,0)-h(-p,0),2*p);b=Math.atan2(h(0,.7)-h(0,-.7),1.4)}a=Math.max(-.3,Math.min(.3,a));b=Math.max(-.16,Math.min(.16,b));const k=c.pi===undefined?1:Math.min(1,dt*7);c.pi=(c.pi||0)+(a-(c.pi||0))*k;c.ba=(c.ba||0)+(b-(c.ba||0))*k;return[c.pi,c.ba]}
const motsu=d=>({...d,keys:Object.keys(key).filter(k=>key[k]),lock:!!document.pointerLockElement,pit:P.pit,cpit:cy.pit,cidle:cy.idle,cv:P.car?C.v:0,cst:P.car?C.st:0,ban:C.ban,tt});
// 画面を読み直す（裏で用意された町の番地 ?ura=… は外す）
// アプリでは入れ物ごと読み直す。中の画面だけを読み直すと、その時触れていた指の番号が「使用中」のまま残り、次から「押した」が届かなくなる
const yomi=()=>window.fukuiNaka?window.fukuiNaka.yomi():location.search?location.replace(location.pathname):location.reload();let leaving=false;async function tobu(id,d){if(leaving)return;leaving=true;const v=$('move');if(d.keep&&TN&&!TN.has(id)&&window.fukuiPC){
  open=true;utsuru(d.place||'となりの町',id,'となりの地図を準備しています')
  try{await TN.prepare(id,d)}catch(e){console.warn('地図の準備',e)}
 }if(TN?.has(id)){// 裏で用意した町があれば、そちらへ渡す
  // 用意ができていれば、むこうの支度が済むまでこちらで走り続ける。最後に ura.last で今の場所と速さを渡す
  const hop=motsu({...d,m:id}),dx=d.x-(P.car?C.x:P.x),dz=d.z-(P.car?C.z:P.z);ura.at=d.keep?[id,dx,dz]:null;ura.hop=hop;if(!TN.ready(id)||!d.keep){SV?.stop?.();open=true;utsuru(d.place||'となりの町',id,'用意を待っています')}if(await TN.go(id,hop))return}
 SV?.stop?.();open=true;utsuru(d.place||'となりの町',id,'向かっています');sessionStorage.setItem('fukui-tobu',JSON.stringify({...d,m:id}));// 裏で用意された画面は、番地に ?ura=… が付いている。そのまま読み直すと、また裏の用意になって表に戻れず固まる
 setTimeout(yomi,60)}
// 地図の外へは出さない。となりの枚がある側は乗り換えるので広めに、無い側は手前で止める
const hako=()=>{const[i,j]=mai.id.split('_').map(Number),m=(p,q)=>mai.list.has((i+p)+'_'+(j+q))?50:260;return[X0+m(-1,0),Z0+m(0,-1),X1-m(1,0),Z1-m(0,1)]};
let hashiT=-1e9;const hashi=()=>{if(performance.now()-hashiT<9000)return;hashiT=performance.now();say('この先はまだありません','地図の端です。引き返してください')};
function edge(){{const F=P.car?C:P;if(run&&!P.fly&&!nextMai(F.x,F.z,780)&&Math.min(F.x-X0,X1-F.x,F.z-Z0,Z1-F.z)<62)hashi()}if(leaving||moving||nr?.on||C.doorTime)return;const F=P.car?C:P,n=nextMai(F.x,F.z,780,id=>TN?.ready(id));if(!n)return;const s=take(),dx=n[1]-F.x,dz=n[2]-F.z;tobu(n[0],{v:1,t:Date.now(),...s,x:n[1],z:n[2],cx:s.cx+dx,cz:s.cz+dz,goal:s.goal?[s.goal[0],s.goal[1]+dx,s.goal[2]+dz]:null,spd:P.car?C.v:0,keep:1})}
// 県内と加賀市の行き先。選ぶと、その近くの道まで一気に移る
let BS=[],town=store.get('town','大聖寺');async function towns(){try{const r=await fetch('ken/basho.json');if(r.ok)BS=await r.json()}catch{}const on=BS.length>0&&mai.list.size>1;for(const i of['tooku','tookuMsg','towns','bs'])$(i).hidden=!on;if(!on)return;const c=[...new Set(BS.map(b=>b[1]))];if(!c.includes(town))town=BS.find(b=>b[2]===HAJIME)?.[1]||c[0];const show=()=>{$('towns').replaceChildren(...c.map(n=>{const b=document.createElement('button');b.textContent=n;b.classList.toggle('on',n===town);b.onclick=()=>{town=n;store.set('town',n);show()};return b}));$('bs').replaceChildren(...BS.map((b,i)=>[b,i]).filter(([b])=>b[1]===town).sort((a,b)=>b[0][5]-a[0][5]).map(([b,i])=>{const l=document.createElement('li'),k=document.createElement('button'),t=document.createElement('b');t.textContent=b[0];k.append(t);k.onclick=()=>warp(i);l.append(k);return l}))};show()}
function warp(i){const b=BS[i];if(!b)return;loadSave({v:1,t:Date.now(),x:b[3],z:b[4],y:0,yaw:0,cx:b[3],cz:b[4],cyaw:0,car:0,first:0,se,we,tm,place:b[0],goal:null,m:b[2],arr:1})}
// 車を道にそって7〜9mずらす（人と重ならないように）
function zurasu(){const o=[C.x,C.z],b=[Math.sin(C.yaw),Math.cos(C.yaw)];for(const q of[9,7,-9,-7]){const X=o[0]+b[0]*q,Z=o[1]+b[1]*q;if(!wet(X,Z)&&!S.inB(X,Z)&&nearRoad(X,Z)?.d<3){C.x=X;C.z=Z;C.y=S.floor(X,Z);break}}}
// 着いた所：いちばん近い道の脇に車と並んで立ち、名所の方を向く
function arrive(d){const c=[Math.cos(C.yaw),-Math.sin(C.yaw)],o=[C.x,C.z],sd=(d.x-o[0])*c[0]+(d.z-o[1])*c[1]<0?1:-1;zurasu();P.x=o[0]-c[0]*sd*1.6;P.z=o[1]-c[1]*sd*1.6;if(!wet(P.x,P.z)&&!S.inB(P.x,P.z)){const x=d.x-P.x,z=d.z-P.z;P.yaw=Math.hypot(x,z)>3?Math.atan2(-x,-z):C.yaw;return}P.x=C.x-c[0]*1.9;P.z=C.z-c[1]*1.9;hitWalls(P,.35);if(wet(P.x,P.z)||S.inB(P.x,P.z)){P.x=C.x+c[0]*1.8;P.z=C.z+c[1]*1.8}const x=d.x-P.x,z=d.z-P.z;P.yaw=Math.hypot(x,z)>3?Math.atan2(-x,-z):C.yaw}
// ---- となりの町を裏で用意する（PC版）。この画面は「表」「裏で待つ」のどちらにもなる
const URA=window.fukuiPC?.tonari||window.fukuiNaka?new URLSearchParams(location.search).get('ura'):null;let nemu=!!URA,TN=null;const NAKA=!window.fukuiPC&&!!window.fukuiNaka;if(NAKA&&URA)iki.ms=5;if(NAKA)window.__fwSuteru=()=>{run=false;nemu=true;snd.ctx?.close?.();renderer.dispose();renderer.forceContextLoss()};
// 描く処理（シェーダー）の準備を頼むだけ頼んでおく。街を建てている間に、裏で進む
// まだ1つも建っていない区画の材質（壁・屋根・道）も、同じ形の仮の板で頼む
function tanomu(ku){if(high&&Q>2)return;const t=Q?new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}):null;let o=scene;if(ku){const g=new T.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['uv',2],['color',3]])g.setAttribute(k,new T.Float32BufferAttribute(new Float32Array(n*3),n));o=new T.Group();for(const m of new Set([S.M,S.RM,S.EM].flatMap(l=>Object.values(l||{}))))if(m?.isMaterial){const q=new T.Mesh(g,m);q.receiveShadow=true;o.add(q)}}
 try{renderer.setRenderTarget(t);renderer.compile(o,cam,scene)}catch(e){console.warn('先の準備 '+e.message)}finally{renderer.setRenderTarget(null);t?.dispose()}}
// 裏の町（アプリ）：描く処理の準備と絵の受け渡しを、少しずつ済ませておく。入れかわる時に固まらないように
const NR=new WeakSet(),NK=new Set();let NS=null,NT=null;async function narasu(){if(!NAKA||!nemu)return;const go=()=>nemu,v=[],li=[];scene.traverseVisible(o=>{if(o.isLight)li.push(o);else if((o.isMesh||o.isLineSegments||o.isPoints)&&o.material&&!NR.has(o))v.push(o)})
 const sm=renderer.shadowMap,at=(t,f)=>{const a=sm.autoUpdate,n=sm.needsUpdate;sm.autoUpdate=sm.needsUpdate=false;renderer.setRenderTarget(t);try{f()}finally{renderer.setRenderTarget(null);sm.autoUpdate=a;sm.needsUpdate=n}}
 const key=o=>[].concat(o.material).map(m=>m.uuid).join()+(o.isInstancedMesh?'i':'')+(o.instanceColor?'c':'')+(o.isBatchedMesh?'b':'')+(o.isSkinnedMesh?'s':'')+(o.receiveShadow?'r':'')+Object.keys(o.geometry?.attributes||{}).length
 for(const o of v){const k=key(o);if(NK.has(k))continue;NK.add(k);const n=renderer.info.programs.length;at(finish.saki?.(Q)??null,()=>renderer.compile({traverse:f=>f(o),traverseVisible(){}},cam,scene));const t0=performance.now();while(iki.ms&&performance.now()-t0<9000&&renderer.info.programs.slice(n).some(p=>!p.isReady()))await rest();await yasu();if(!go())return}
 NS||=new T.Scene();NS.matrixWorldAutoUpdate=false;NS.fog=scene.fog;NS.environment=scene.environment;NS.environmentIntensity=scene.environmentIntensity;NT||=new T.WebGLRenderTarget(32,32,{type:T.HalfFloatType})
 // 絵は1枚ずつ先に送る（地面の大きな絵を、描く時にまとめて送ると長く止まる）
 for(const m of new Set(v.flatMap(o=>o.material))){const u=renderer.properties?.get(m)?.uniforms||{};for(const t of[...Object.values(m),...Object.values(u).map(q=>q?.value)].flat()){if(!t?.isTexture||t.isRenderTargetTexture||t.isDepthTexture||NR.has(t)||!t.image)continue;NR.add(t);try{renderer.initTexture(t)}catch{}await yasu();if(!go())return}}
 for(let i=0;i<v.length;i+=3){const l=v.slice(i,i+3).filter(o=>o.parent),f=l.map(o=>o.frustumCulled);l.forEach(o=>{o.frustumCulled=false;NR.add(o)});NS.children=[...li,...l];try{at(Q?NT:null,()=>renderer.render(NS,cam))}finally{NS.children=[];l.forEach((o,j)=>o.frustumCulled=f[j])}await yasu();if(!go())return}
 // 影と仕上げの描く処理も、1種類ずつ先に作る。最後にまとめて作ると、「読み込み済み」になる瞬間に長く止まり、触っている指まで打ち切られる
 for(const o of v){if(!o.castShadow||!o.parent)continue;const m=[].concat(o.material)[0],k='影'+[o.type,!!o.isInstancedMesh,!!o.isBatchedMesh,!!o.isSkinnedMesh,m.side,m.shadowSide,m.alphaTest>0?m.uuid:'',m.alphaMap?.uuid,o.customDepthMaterial?.uuid,m.displacementMap?.uuid,m.clipShadows,m.wireframe].join();if(NK.has(k))continue;NK.add(k);const f=o.frustumCulled;o.frustumCulled=false;NS.children=[...li,o];const a=sm.needsUpdate;renderer.setRenderTarget(Q?NT:null);sm.needsUpdate=true;try{renderer.render(NS,cam)}finally{renderer.setRenderTarget(null);sm.needsUpdate=a;NS.children=[];o.frustumCulled=f}await yasu();if(!go())return}
 {const n=renderer.info.programs.length;finish.yoi?.(Q);const t0=performance.now();while(iki.ms&&performance.now()-t0<9000&&renderer.info.programs.slice(n).some(p=>!p.isReady()))await rest()}
 await yasu();if(go())draw()}
// 絵の素材をグラフィックボードへ先に送る
function zenbu(){const v=[];scene.traverse(o=>{if(o.isMesh||o.isLineSegments){v.push([o,o.frustumCulled]);o.frustumCulled=false}});draw();v.forEach(([o,f])=>o.frustumCulled=f)}
const ura={
 isogu(){iki.ms=0},
 // 着きそうな場所が変わった：そのまわりの街を建て直す
 async pos(p){if(!nemu||!S)return;P.x=C.x=p[0];P.z=C.z=p[1];await S.ensure(p[0],p[1]);if(NAKA&&nemu){S.lodAll?.(P.x,P.z);await narasu()}},
 async warm(p){if(!nemu||!S)return;high?.set(Q>2);await ura.pos(p);if(!nemu)return;P.y=S.floor(P.x,P.z);C.y=P.y;S.lodAll?.(P.x,P.z);step(.016,tt);zenbu();renderer.getContext().finish();if(nemu)ura.karu()},
 // 渡す側：今の状態を、むこうの枚の座標で返して止まる
 last(){SV?.stop?.();open=true;if(!ura.at)return ura.hop;const[m,dx,dz]=ura.at,s=take();return motsu({v:1,t:Date.now(),...s,x:s.x+dx,z:s.z+dz,cx:s.cx+dx,cz:s.cz+dz,goal:s.goal?[s.goal[0],s.goal[1]+dx,s.goal[2]+dz]:null,m})},
 // 受け取る側：もらった場所と速さに合わせて1コマ描く
 sync(d){putAt(d);settle(d);if(P.car){C.v=d.cv||0;C.st=d.cst||0;C.yaw=d.cyaw;C.ban=d.ban||0;cy.pit=d.cpit??cy.pit;cy.idle=d.cidle??cy.idle}P.pit=d.pit||0;for(const k of d.keys||[])key[k]=true;tt=d.tt||tt;S.tick(P.car?C.x:P.x,P.car?C.z:P.z,8);step(.016,tt);draw();mini();where();renderer.getContext().finish();open=false;run=true;pad.wake=true;snd.set(!!store.get('snd',1));snd.start();snd.hush(false);last=performance.now();n=0;SV.start()},
 async enter(d){iki.ms=NAKA?12:0;high?.set(Q>2);const first=!run;nemu=false;leaving=false;settings.reload();Object.assign(found,store.get('found',{}));eye=store.get('eye',0);tt=d.tt||tt
  if(first)$('go').onclick();putAt(d);if(se!==d.se)setSeason(d.se);if(we!==d.we)setWeather(d.we);snowT=d.we===3?1:0;wetT=d.we===2?1:0;if(tm!==d.tm)setTime(d.tm)
  await Promise.all([S.ensure(d.x,d.z),L.hero?.who?.(drive.who)?.catch(e=>console.error('主人公',e))]);/* 裏で用意した後に主人公を選び直していることがある */settle(d);if(P.car){C.v=d.cv||0;C.st=d.cst||0;C.yaw=d.cyaw;cy.pit=d.cpit??cy.pit;cy.idle=d.cidle??cy.idle}P.pit=d.pit||0;for(const k of d.keys||[])key[k]=true
  tc.forEach(c=>spawn(c,true));L.resetPeople(P);lod();goal(d);mmSize();step(.016,tt);draw();mini();where();$('move').hidden=true;$('msg').classList.remove('on')
  open=true;run=true;iki.ms=0},
 sleep(){if(NAKA)iki.ms=5;nemu=true;open=true;SV?.stop();snd.hush(true);snd.ctx?.suspend();reset();if(document.pointerLockElement)document.exitPointerLock();$('move').hidden=true;leaving=false;ura.karu()},
 // 裏にいる間は、影と画面用の記憶を返しておく
 karu(){if(high){high.set(false);sun.shadow.map?.dispose();sun.shadow.map=null}}
};
let moving=false;async function loadSave(d){if(moving)return;if((d.m||HAJIME)!==mai.id)return tobu(d.m||HAJIME,d);moving=true;menu(false);open=true;const v=$('move');v.hidden=false;v.textContent=d.place+' へ移動しています';try{await wait();putAt(d);setSeason(d.se);setWeather(d.we);setTime(d.tm);await S.ensure(d.x,d.z);settle(d);tc.forEach(c=>spawn(c,true));L.resetPeople(P);lod();goal(d);step(.016,tt);draw();mini();where();say(d.place,d.arr?'着きました':'セーブした所から再開')}finally{v.hidden=true;open=false;last=performance.now();snd.hush(false);moving=false;SV.auto()}}
$('pl').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};
$('ql').onclick=e=>{const b=e.target.closest('button');if(!b)return;store.set('q',+b.dataset.q);useQ(+b.dataset.q)};
// PCでは材質をまとめて準備してから切り替える（1つずつだと画面が固まる）
let swapping=false;async function useQ(v){if(swapping||v===Q)return;Q=v;fine=1;quality();list();if(!high||!run)return;swapping=true;const m=$('move'),was=open;open=true;m.hidden=false;m.textContent='画質を切り替えています';try{await wait();await high.compile(scene,cam,Q===0);draw()}finally{m.hidden=true;open=was||$('settings').open||$('menu').classList.contains('on');swapping=false;last=performance.now()}}
// 主人公を選びなおす（設定・題の画面・はじめの画面から）
const dare=v=>{drive.who=v;store.set('who',v);return Promise.resolve(L?.hero?.who?.(v)).catch(e=>{console.error('主人公',e);say('主人公を読みこめませんでした','もう一度ためしてください')})};
settings.bind({
 pause(v){open=v;if(v&&document.pointerLockElement)document.exitPointerLock();reset();snd.hush(v);$('sky').classList.remove('on')},
 read:()=>({q:Q,snd:+snd.on}),
 change(k,v){
  if(k==='q')useQ(v)
  if(k==='who')dare(v)
  if(k==='mm')mmSize()
  if(k==='snd'){snd.start();snd.set(!!v);snd.hush(true);setTime()}
  if(k==='limit')C.v=Math.min(C.v,v/3.6)
  if(k==='collision'&&P.car&&v!==2&&S.inB(C.x,C.z)){callCar();P.x=C.x;P.z=C.z}
 }
})
addEventListener('keydown',e=>{if($('settings').open)return;if(AN?.on){if(/^(Escape|KeyG|Enter|Space|KeyE)$/.test(e.code)){e.preventDefault();AN.close()}return}if(body.classList.contains('wait'))return;if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;key[e.code]=true;if(e.code==='KeyM'){if(MV?.W?.on&&!open){menu(true);PZ.map(true)}else menu(!open)}if(e.code==='Escape'){if(!open){e.preventDefault();PZ.open();return}if($('mapBox').classList.contains('full')){if(!MV?.esc())PZ.back()}else menu(false)}if(open)return;if(e.code==='Space'&&P.car&&C.mode.robot)fight('boost');if(!e.repeat&&['KeyZ','KeyX','KeyB'].includes(e.code))fight(({KeyZ:'punch',KeyX:'kick',KeyB:'guard'})[e.code]);if(!e.repeat&&e.code==='KeyJ')C.mode.select('camp');if(!e.repeat&&e.code==='KeyK')henkei();if(e.code==='KeyG')AN?.open();if(e.code==='KeyE')noriori();if(e.code==='KeyF')P.fly?ride():soar();if(e.code==='KeyC')$('view').click();if(e.code==='KeyN')mmNext();if(e.code==='KeyT')setTime((tm+1)%3);if(e.code==='KeyY')setSeason((se+1)%4);if(e.code==='KeyU')setWeather((we+1)%4)});addEventListener('keyup',e=>key[e.code]=false);addEventListener('blur',()=>reset());document.addEventListener('visibilitychange',()=>snd.hush(document.hidden||open));
const pad=controller({prefs:drive,state:()=>moving?'move':!run?'load':open?'wait':'play',act:{asleep:()=>nemu,mm:mmNext,car:()=>P.car,fly:()=>P.fly,soar,henkei,noriori,fight,sui:()=>suiW,robo:()=>P.car&&C.mode.want==='robot',umi:()=>umiAri,first:()=>first,eye:()=>eye,ride,menu,pause:PZ,annai:()=>AN,view(){$('view').click()},settings(){$('gear').click()},map:{get W(){return MV?.W},esc:()=>MV?.esc(),step:(x,y,c)=>MV?.step(x,y,c),hover:(x,y)=>MV?.hover(x,y),pan:(a,b)=>MV?.pan(a,b),zoom:k=>MV?.zoom(k),center:()=>MV?.center(),point:(x,y)=>MV?.point(x,y),zoomAt:(k,x,y)=>MV?.zoomAt(k,x,y),here:()=>MV?.here()},
 look(x,y){if(P.fly)SK.look(x,y);else if(P.car){cy.yaw-=x;cy.pit=cl(cy.pit+y*.6,-.12,1.1);cy.idle=0}else{P.yaw-=x;P.pit=cl(P.pit-y,-1.35,1.35)}},front:()=>mae0(),
 time(){setTime((tm+1)%3);say(['昼','夕方','夜'][tm])},season(){setSeason((se+1)%4);say(['春','夏','秋','冬'][se])},weather(){setWeather((we+1)%4);say(['晴れ','くもり','雨','雪'][we])},lost(){say('コントローラーが外れました','つなぎ直してボタンを押してください')}}});
let lens,finish,cabin;
// ブラウザの決まりで、コントローラーのボタンだけでは音が始まらないことがある。画面かキーにさわった時に鳴らす
for(const v of['pointerdown','keydown'])addEventListener(v,()=>{if(run&&snd.on&&snd.ctx?.state==='suspended')snd.start()},true);
// 三人称の歩き。右肩の後ろから見て、建物にめりこむ時は近づける
let eye=store.get('eye',0),back3=3.2;function follow(dt){const cp=Math.cos(P.pit),dx=Math.sin(P.yaw)*cp,dz=Math.cos(P.yaw)*cp,dy=-Math.sin(P.pit),rx=Math.cos(P.yaw)*.42,rz=-Math.sin(P.yaw)*.42,Y=P.y+1.52;let side=S.inB(P.x+rx*1.5,P.z+rz*1.5)?0:1,k=3.2;const X=P.x+rx*side,Z=P.z+rz*side;for(let s=.2;s<=3.5;s+=.15)if(S.inB(X+dx*s,Z+dz*s)&&!tika(X+dx*s,Z+dz*s,P.y)||heri({x:X+dx*s,z:Z+dz*s,y:P.y},.12)){k=Math.max(.25,s-.35);break}back3+=(k-back3)*Math.min(1,dt*(k<back3?22:4));const x=X+dx*back3,z=Z+dz*back3;cam.position.set(x,Math.max(S.floor(x,z,P.y)+.28,Y+dy*back3),z);cam.rotation.set(P.pit,P.yaw,0,'YXZ')}
let SI=null;function draw(){if(mobile&&kage++%3===0)renderer.shadowMap.needsUpdate=true;cabin.update(P.car&&first&&!C.doorTime&&!nr?.on,C,cam,tt,we);lens.update(Q,P.car?C:P,tt);cabin.drawRear(renderer,C,tt,Q);finish.paint(scene,cam,Q);if(run){AN||=annai({S,D,scene,wet,list:()=>BS||[],found,shoot,sound:()=>snd.impact?.(1.2)});SI||=shirushi({S,D,cam,found,visible:p=>guide.visible(p),list:()=>BS,goal:()=>guide.target});SI.update(drive.mk,!!P.fly,.016)}}
// ---- 毎回の動き
const updateDoors=doorControls(P,C,()=>busy0()||AN?.on||!!SK?.st.haya,kind=>{
 if(first)$('view').click()
 if(kind==='takeoff'){cy.pit=.12;cy.idle=0}
 else{cy.yaw=C.yaw+(kind==='robot'?Math.PI+.36:-.8);cy.pit=kind==='robot'?-.115:.31;cy.idle=-3}
},say,kind=>{
 const c=Math.cos(C.yaw),s=Math.sin(C.yaw)
 for(let x=kind==='camp'?-3.6:-1.7;x<=1.71;x+=.6)for(let z=-2.2;z<=(kind==='camp'?3.81:2.21);z+=.6){
  const X=C.x+c*x+s*z,Z=C.z-s*x+c*z
  if(S.inB(X,Z)||wet(X,Z)||Math.abs(S.floor(X,Z,C.y)-C.y)>.68)return false
 }
 return true
},snd.transform);const busy0=()=>C.doorTime||noru().on;
function autoLift(dt){
 const m=C.mode,j=m.launch
 if(!j)return
 if(j.retract){for(const k of['move','run','push','turn'])m[k]=(m[k]||0)*Math.exp(-dt*9);if(!m.robot)m.launch=null;return}
 if(!P.car||P.fly||C.leave||busy0()||SK.st.haya||m.camp){m.launch=null;m.squat=0;return}
 if(m.want!=='robot'){
  if(SK.st.rig>0)return
  m.select('robot',true)
  if(m.want!=='robot')m.launch=null
  return
 }
 // 接地中は通常の操舵と衝突を維持し、膝を伸ばす瞬間の速度を引き継ぐ。
 m.squat=j.stay?0:.85*sm01((m.robot-.76)/.24)
 if(m.robot<1)return
 if(j.stay){m.launch=null;m.v=cl(C.v,-3,22);m.phase=0;C.v=C.vs=C.yr=C.slide=0;pedalOff();return}
 j.t+=dt
 m.squat=.85*(1-sm01(j.t/.15))
 if(j.t>=.15){
  const v=C.v,vs=C.vs||0
  m.launch=null;m.squat=0
  SK.kemuri(C.x,C.y+.08,C.z,1.1,[0,0])
  soar(j.yuku)
  if(!P.fly)return
  const a=SK.st,n=Math.sin(a.yaw),c=Math.cos(a.yaw)
  Object.assign(a,{vx:-n*v+c*vs,vz:-c*v-n*vs,vy:15,keepV:v,keep:1.45,launchRise:.75})
  a.fromRobot.leap=1
 }
}
let AN=null;function step(dt,t){const nb=noru().on;if(nb){const w=nr.walking;nr.tick(dt);if(w&&!nr.walking&&nr.on)shotFrom();if(!nr.on)shotFrom()}else swing(C,dt);autoLift(dt);const doorsActive=updateDoors(dt),busy=C.doorTime||nr.on;const kx=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0),ky=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0);const rd=AN?.on?0:1,mx=cl(inp.mx+kx+pad.mx,-1,1)*rd,my=cl(inp.my+ky+pad.my,-1,1)*rd;if(P.car||P.fly)P.air=P.pre=0;AN?.tick(dt,P.x,P.z,!P.car&&!P.fly&&!busy0(),pad.on?pad.name(1):'G');
 SK?.tick(dt,{carMax:drive.limit/3.6,box:hako(),edge:hashi,x:mx,f:P.fly&&SK.st.water?suiko():pad.on&&pad.fly?cl(-pad.fly[1]-ky+pad.fly[4],-1,1):-my,up:Math.max(key.Space?1:0,pad.fly?.[2]||0),dn:Math.max(key.ShiftLeft||key.ShiftRight?1:0,pad.fly?.[3]||0),car:P.fly?null:C,road:michiN,oriru,tobu:tobu2,agaru,hit:v=>{pad.hit(v);snd.impact(v)},done:()=>ride(),folded});
 {const w=!!(P.fly&&SK?.st.water);if(w!==suiW){suiW=w;body.classList.toggle('mizu',w);if(!w&&!P.car)pedalOff()}}if(P.fly){if(SK.st.rp3){const s=SK.st;
 const goal=s.float||0
 s.rig=cl((s.rig??(s.water?1:0))+cl(goal-(s.rig??(s.water?1:0)),-dt/1.38,s.fromRobot?dt*1.9:dt/1.65),0,1)
 Object.assign(C,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,pit:s.pit,rol:s.rol})}L?.hero?.(P.x,P.y,P.z,P.yaw,dt,false);C.v*=.9}
 else if(!P.car){let l=busy?0:Math.hypot(mx,my);const run=pad.run||inp.run||inp.far||key.ShiftLeft||key.ShiftRight,tgt=(run?6.2:2.6)*Math.min(1,l/.85);P.sp=(P.sp||0)+(tgt-(P.sp||0))*Math.min(1,dt*(P.air?3:9));const sp=P.sp,jp=!busy&&!!(key.Space||pad.jump);pad.jump=false;if(l>.01){const s=Math.sin(P.yaw),c=Math.cos(P.yaw),x=(mx*c+my*s)/l,z=(-mx*s+my*c)/l,o=[P.x,P.z];P.x+=x*sp*dt;P.z+=z*sp*dt;hitWalls(P,.34);if(wet(P.x,P.z)){P.x=o[0];P.z=o[1]}P.bob+=sp*dt*1.9}const y=S.floor(P.x,P.z,P.y);if(P.air){P.vy-=14*dt;P.y+=P.vy*dt;if(P.y<=y&&P.vy<=0){P.y=y;P.air=0}}else if(P.pre){P.pre-=dt;if(P.pre<=0){P.pre=0;P.air=1;P.vy=5.3}}else if(jp&&!P.jk)P.pre=sp>2.4?.05:.1;else if(P.y-y>.8){P.air=1;P.vy=0}else P.y+=(y-P.y)*Math.min(1,dt*12);P.jk=!!key.Space;if(!busy&&Math.hypot(P.x-C.x,P.z-C.z)<3){const c=Math.cos(C.yaw),s=Math.sin(C.yaw),X=P.x-C.x,Z=P.z-C.z;let a=X*c-Z*s,b=X*s+Z*c;const u=1.2-Math.abs(a),v=2.62-Math.abs(b);if(u>0&&v>0){if(u<v)a=a<0?-1.2:1.2;else b=b<0?-2.62:2.62;P.x=C.x+a*c+b*s;P.z=C.z-a*s+b*c}}const tp=!eye&&!!L?.hero;if(tp)follow(dt);else{cam.position.set(P.x,P.y+1.62+Math.sin(P.bob*1.0)*.028,P.z);cam.rotation.set(P.pit,P.yaw,0,'YXZ')}L?.hero?.(P.x,P.y+.055,P.z,P.yaw,dt,alive()&&tp&&back3>.7,P.air,P.vy||0,P.pre||0);C.v*=.9}
 else if(!C.mode.launch&&(C.mode.robot||C.mode.want==='robot')){
  const m=C.mode;advance(m,dt,pad,snd);thrustJump(m,dt)
  const walking=!m.launch&&!m.attack&&m.robot===1&&m.want==='robot'&&!busy
  L?.hero?.(P.x,P.y,P.z,P.yaw,dt,false)
  // 半分までは歩き、いっぱいで走る。キーは人の歩きと同じで、シフトを押すと走る
  let in0=walking?Math.max(-my,pad.gas,inp.gas):0;if(ky<0&&!(key.ShiftLeft||key.ShiftRight))in0=walking?Math.max(.5,pad.gas,-pad.my,-inp.my):0
  const goal=in0<0?in0*3:in0<.55?in0*7.6:4.18+(in0-.55)/.45*10.4,v0=m.v||0;m.v=v0+cl(goal-v0,-dt*(Math.abs(goal)<Math.abs(v0)?15:9),dt*(goal>v0&&v0>=0?8.5:15));if(Math.abs(m.v)<.03&&!goal)m.v=0
  const go=Math.abs(m.v),tn=walking?mx:0;m.turn=(m.turn||0)+(tn-(m.turn||0))*Math.min(1,dt*6);C.yaw-=m.turn*dt*(1.9-.55*Math.min(1,go/14))
  m.t=t;m.back=m.v<0;m.push=(m.push||0)+(cl((m.v-v0)/Math.max(dt,.004)/9,-1,1)-(m.push||0))*Math.min(1,dt*6)
  const kabe=(x,z)=>{const y=S.floor(x,z,C.y);if(Math.abs(y-C.y)>.62)return true;for(let j=0;j<8;j++){const a=x+1.92*Math.cos(j*Math.PI/4),b=z+1.92*Math.sin(j*Math.PI/4);if(wet(a,b)||S.inB(a,b))return true}return false}
  let ok=!m.v;if(m.v)for(const[a,k]of[[0,1],[.5,.8],[-.5,.8],[1,.5],[-1,.5]]){const d=m.v*dt*k,x=C.x-d*Math.sin(C.yaw+a),z=C.z-d*Math.cos(C.yaw+a);if(kabe(x,z))continue;C.x=P.x=x;C.z=P.z=z;ok=true;if(k<1)m.v*=1-dt*(1-k)*4;break}
  if(!ok){if(go>5){pad.hit(go);snd.robot('collision',cl(go/12,.45,1))}m.v=0}
  C.y+=(S.floor(C.x,C.z,C.y)-C.y)*Math.min(1,dt*18)
  // 歩幅：歩き4.6m、走り9.2m（左右2歩ぶん）。足が地面をすべらない
  m.run=(m.run||0)+(sm01((go-4.6)/5)-(m.run||0))*Math.min(1,dt*5);const p0=m.phase||0;m.phase=p0+m.v*dt/(4.6+4.6*m.run);if(!go&&m.move<.02)m.phase=0
  m.move+=(Math.min(1,go/1.6)-m.move)*Math.min(1,dt*(go?7:5))
  // 着地：重い足音、ゆれ、土けむり
  if(!m.boost&&ok&&go>1&&Math.floor(p0*2+.98)!==Math.floor(m.phase*2+.98)){const s=Math.floor(Math.max(p0,m.phase)*2+.98)%2?-1:1,c=Math.cos(C.yaw),n=Math.sin(C.yaw),k=.35+.65*m.run,u=s*(.50-.135*m.run),w=(m.back?1:-1)*(1.2+.1*m.run)+.045*(1-m.run);m.yure=k;snd.robot('foot',.55+.45*k,s*.26);pad.hit(2+4*k);SK?.kemuri(C.x+u*c+w*n,C.y+.05,C.z-u*n+w*c,k,[-n*m.v,-c*m.v])}
  m.yure=Math.max(0,(m.yure||0)-dt*4.5)
  C.pit=C.rol=C.ban=C.st=C.throttle=0;C.reverseInput=0
  cy.idle+=dt;if(go>.5&&cy.idle>-.55)cy.yaw+=Math.atan2(Math.sin(C.yaw-cy.yaw),Math.cos(C.yaw-cy.yaw))*Math.min(1,dt*(2.2+m.run*1.6))
  const d=(cam.aspect<1?9.3:8.2)+(cam.aspect<1?4.4:2.9)*m.robot+1.7*m.run,yu=m.yure**2*.07*Math.sin(t*61)
  const CX=C.x+d*Math.sin(cy.yaw)*Math.cos(cy.pit),CZ=C.z+d*Math.cos(cy.yaw)*Math.cos(cy.pit)
  cam.position.set(CX,Math.max(S.floor(CX,CZ,C.y)+.5,C.y+(m.liftY||0)*.76+1.56+(1.23-.5*m.run)*m.robot+d*Math.sin(cy.pit))+yu,CZ)
  cam.lookAt(C.x,C.y+(m.liftY||0)*.93+1.26+1.93*m.robot+yu*.6,C.z)
  $('spd').firstChild.textContent=Math.round(go*3.6)
 }
 else{L?.hero?.(P.x,P.y,P.z,P.yaw,dt,false);const off=busy||doorsActive&&!C.mode.launch||C.leave,gas=off?0:Math.max(inp.gas,pad.gas,my<-.1&&ky?1:0),brk=off?0:Math.max(inp.brk,pad.brk,ky>0?1:0),hb=off?0:Math.max(pad.hb||0,inp.hb||0,key.Space?1:0);C.hb=hb;if(C.leave){C.v-=Math.sign(C.v)*Math.min(Math.abs(C.v),17*dt);C.dr=0;if(Math.hypot(C.v,C.vs||0)<.3)ride()}C.throttle=gas;C.reverseInput=brk;const mxv=drive.limit/3.6;if(!C.mode.launch||gas||brk)pedal(C,hb>.3?gas*.35:gas,brk,dt,drive.accel,mxv);C.v=cl(C.v,-6,mxv);
  const ms=.56*drive.steer/(1+Math.abs(C.v)*.115)*(1+.45*(C.dr||0)),sr=2.4+2.6*(C.dr||0);C.st+=cl(mx*Math.abs(mx)**.35*ms-C.st,-sr*dt,sr*dt);const ov=C.v,o=[C.x,C.z,C.yaw];slide(C,dt,{hb,gas,brk,grip:(we===3||se===3&&S.WU.snow.value>.5)?.55:we===2?.8:1});if(C.slide>.55)pad.hit(2.2);const f=[-Math.sin(C.yaw),-Math.cos(C.yaw)];const slices=Math.max(1,Math.ceil(Math.hypot(C.v,C.vs)*dt/.74));for(let slice=0;slice<slices;slice++){
 C.x+=(f[0]*C.v-f[1]*C.vs)*dt/slices;C.z+=(f[1]*C.v+f[0]*C.vs)*dt/slices;let h=0;for(const s of[1.51,0,-1.51]){const q={x:C.x+f[0]*s,z:C.z+f[1]*s,y:C.y},b=[q.x,q.z];const k=drive.collision===2?0:hitWalls(q,.86,false);if(k){h=Math.max(h,k);const dx=q.x-b[0],dz=q.z-b[1];C.x+=dx;C.z+=dz;C.yaw+=cl((dx*-f[1]+dz*f[0])*-s*.35,-.05,.05)}if(wet(q.x,q.z,2)){C.x=o[0];C.z=o[1];C.yaw=o[2];C.v*=-.2;C.vs=0;h=0;slice=slices;break}}if(h>.004){pad.hit(Math.abs(C.v));snd.impact(Math.abs(C.v));const k=Math.max(.2,1-h*9-dt*2);C.v*=k;C.vs*=k*.6}
  // ほかの車に当たっても速さは落とさない。相手と自分が少しずつ横へよける
  if(!drive.collision){const X=C.x,Z=C.z,go=Math.min(1,dt*(5+Math.abs(C.v)*.75)),nudge=(x,z,L,w,share)=>{const dx=x-X,dz=z-Z,a=dx*f[0]+dz*f[1];if(Math.abs(a)>L)return 0;let s=-dx*f[1]+dz*f[0];const n=w-Math.abs(s);if(n<=0)return 0;const m=s<0?-1:1,mine=Math.min(n*share*go,dt*3.2);C.x+=f[1]*m*mine;C.z-=f[0]*m*mine;return m*(n*go)};
   for(const c of tc){if(!c.on||c.x===undefined||Math.abs((c.hy??C.y)-C.y)>3||Math.abs(c.x-X)>9||Math.abs(c.z-Z)>9)continue;const k=nudge(c.x,c.z,(CAR.K[c.t].L+4)/2,c.t==='bus'||c.t==='truck'?2.35:1.95,.3);if(k){c.x-=f[1]*k*.8;c.z+=f[0]*k*.8;if(!c.bump){pad.hit(4);snd.impact(Math.hypot(C.v-c.v,Math.sin(C.yaw-c.yaw)*c.v)||4)}c.bump=.4}else if(c.bump)c.bump=Math.max(0,c.bump-dt)}
   if(C.y-S.H(X,Z)<2.8)for(const c of S.pc.at(X,Z))if(nudge(c[0],c[1],2.1,c[2]+.95,.9))snd.impact(Math.abs(C.v));
   if(wet(C.x,C.z,2)||S.inB(C.x,C.z)&&!tika(C.x,C.z,C.y)){C.x=X;C.z=Z}}}
  P.x=C.x;P.z=C.z;if(SK&&!busy&&(C.umiT=(C.umiT||0)-dt)<0&&(S.seaT&&S.H(C.x,C.z)<-.7&&SK.ocean(C.x,C.z)||SK.kawaE(C.x,C.z)))nyusui();const wh=(p,q)=>S.floor(C.x+f[0]*p-f[1]*q,C.z+f[1]*p+f[0]*q,C.y),fr=wh(1.4,.75),fl=wh(1.4,-.75),rr=wh(-1.4,.75),rl=wh(-1.4,-.75),a=(fr+fl)/2,b=(rr+rl)/2;C.ban=(C.ban||0)+(cl(Math.atan2(fr+rr-fl-rl,3),-.35,.35)-(C.ban||0))*Math.min(1,dt*9);C.y+=((a+b)/2-C.y)*Math.min(1,dt*14);C.pit+=(Math.atan2(a-b,2.8)+(C.v-ov)/dt*-.0035*0+cl((C.v-ov)/dt,-9,6)*.004-C.pit)*Math.min(1,dt*7);C.rol+=(cl(C.v*C.st*.022*(1-.6*(C.dr||0))-C.vs*.009,-.11,.11)-C.rol)*Math.min(1,dt*6);
  cy.idle+=dt;if(first){if(cy.idle>1){let d=C.yaw-cy.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));cy.yaw+=d*Math.min(1,dt*10)}const r=[Math.cos(C.yaw),-Math.sin(C.yaw)];cam.position.set(C.x+r[0]*.355+f[0]*.41,C.y+1.454,C.z+r[1]*.355+f[1]*.41);cam.rotation.set(C.pit-(cy.pit-.12)-.133,cy.yaw,C.rol*.34,'YXZ')}
  else{if(cy.idle>1.2&&!C.mode.camp){let d=C.yaw-cy.yaw;d-=Math.atan2(C.vs||0,Math.abs(C.v)+1)*.6;d=Math.atan2(Math.sin(d),Math.cos(d));cy.yaw+=d*Math.min(1,dt*(1.2+Math.abs(C.v)*.28));cy.pit+=(.17-cy.pit)*Math.min(1,dt*1.5)}const dist=(cam.aspect<1?8.65:7.45)+C.mode.camp*1.7+C.mode.robot*(cam.aspect<1?3.2:4.4),cp=Math.cos(cy.pit),dx=Math.sin(cy.yaw)*cp,dz=Math.cos(cy.yaw)*cp;let k=dist;for(let s=1.6;s<=dist;s+=.4)if(S.inB(C.x+dx*s,C.z+dz*s)&&!tika(C.x+dx*s,C.z+dz*s,C.y)){k=Math.max(1.8,s-.5);break}cy.d=(cy.d||dist)+(k-(cy.d||dist))*Math.min(1,dt*(k<(cy.d||9)?18:3));const X=C.x+dx*cy.d,Z=C.z+dz*cy.d;cam.position.set(X,Math.max(S.floor(X,Z,C.y)+.4,C.y+1.63+1.77*C.mode.robot+Math.sin(cy.pit)*cy.d),Z);cam.lookAt(C.x-dx*1.5,C.y+1.54+1.59*C.mode.robot,C.z-dz*1.5)}
  $('spd').firstChild.textContent=Math.round(Math.abs(C.v)*3.6)}
 if(C.doorTime&&!nr.on||nr.on&&!nr.walking){
  const c=Math.cos(C.yaw),s=Math.sin(C.yaw);
  cam.position.set(C.x+3.38*c+1.48*s,C.y+1.47,C.z-3.38*s+1.48*c);
  let far=1;if(nr.on)for(let k=.45;k<=1;k+=.1)if(S.inB(C.x+3.38*k*c+1.48*k*s,C.z-3.38*k*s+1.48*k*c)){far=Math.max(.4,k-.12);break}if(far<1){cam.position.x=C.x+(3.38*c+1.48*s)*far;cam.position.z=C.z+(-3.38*s+1.48*c)*far}
  cam.lookAt(C.x+.62*c-.47*s,C.y+.96,C.z-.62*s-.47*c)
 }
 // 視点は切りかえずに、なめらかにつなぐ
 if(vw){if(vw.follow&&P.car){vw.p.x+=C.x-vw.follow.x;vw.p.z+=C.z-vw.follow.z;vw.follow.x=C.x;vw.follow.z=C.z}vw.t+=dt;const k=Math.min(1,vw.t/.65),e=k*k*(3-2*k);if(k>=1||P.car&&first&&!nr.on)vw=null;else{cam.position.lerpVectors(vw.p,cam.position,e);cam.quaternion.copy(vw.q.clone().slerp(cam.quaternion,e))}}
 me.position.set(C.x,C.y+.055+(C.mode.liftY||0),C.z);me.rotation.set(C.pit,C.yaw,C.rol+(C.ban||0),'YXZ');if(L?.hero?.ride){if(nr.on&&!nr.walking){me.updateMatrixWorld();L.hero.ride(me.matrixWorld,nr.t/LONG)}else if(P.car&&!C.mode.robot&&!first&&!C.doorTime){me.updateMatrixWorld();L.hero.ride(me.matrixWorld,1)}}const spin=P.fly&&SK.st.fromRobot?.rolling?-(SK.st.vx*Math.sin(C.yaw)+SK.st.vz*Math.cos(C.yaw))*(1-SK.st.gear):C.v;C.sp=(C.sp||0)+spin*dt/.324;(marks||=skid(S,scene))(C,dt,P.car,tm===2,we===2);C.br=(C.leave||inp.brk||pad.brk||key.KeyS||key.ArrowDown)&&C.v>=-.15;
 head.intensity=P.car?(tm===2?228:we===2?58:0):0;
 guide?.tick(dt);traffic(dt,t);trains(dt);signals(t);{const F=P.car?C:P,w=S.WU,k=Math.min(1,dt*.9);w.snow.value+=(snowT-w.snow.value)*k;w.wet.value+=(wetT-w.wet.value)*k;L.tick(dt,t,F,C,P.car,cam,TNS,renderer.domElement.height);hear(dt,t,F)}S.riverTime.value=t;S.rainRiver.value=we===2?1:0;S.dt.value=t;skyU.tt.value=t;const F=P.car?C:P,tx=S_R*2/S_S*8;const fx=-Math.sin(P.car?cy.yaw:P.yaw)*S_R*.45,fz=-Math.cos(P.car?cy.yaw:P.yaw)*S_R*.45;sun.target.position.set(Math.round((F.x+fx)/tx)*tx,Math.round((P.car?C.y:P.y)/2)*2,Math.round((F.z+fz)/tx)*tx);sun.position.copy(sun.target.position).addScaledVector(sd,350);if(Q>2)high?.follow(F,fx/S_R/.45,fz/S_R/.45,P.car?C.y:P.y,sd)}
const sndT=(a,b,c)=>{try{snd.tick(a,b,c)}catch(e){console.warn('音',e)}};let ears={sig:null,town:.6,tree:0},et=-9,lp=[0,0];
// 音のための、まわりの様子：海・川・田んぼ・トンネル・足もとの種類（sound.js の ASHI の番号）・地面からの高さ
const RIN=[12,30,60,110,170].flatMap((r,k)=>Array.from({length:8},(_,i)=>[Math.cos((i+k*.5)*.7854)*r,Math.sin((i+k*.5)*.7854)*r,r]));
function mawari(F){const y=F.y??0,h=S.H(F.x,F.z);let u=null,k=null,n=0
 for(const[a,b,r]of[[0,0,3],...RIN]){const x=F.x+a,z=F.z+b;if(S.seaT&&!u&&S.H(x,z)<-.5&&S.kawa?.at(x,z)==null)u={x,z,d:Math.max(4,r*.75)};if(!k&&r<=60&&S.kawa?.at(x,z)!=null)k={x,z,d:Math.max(3,r*.75)};if(S.ta&&r<=60&&S.ta.at(x,z)>.05)n++}
 if(u){let m=0;const l=Math.hypot(u.x-F.x,u.z-F.z)||1;for(let s=0;s<1;s+=.12)m=Math.max(m,S.H(F.x+(u.x-F.x)*s,F.z+(u.z-F.z)*s));u.iwa=m>4.5}
 ears.umi=u;ears.kawa=k;ears.ta=Math.min(1,n/9);ears.alt=P.fly?Math.max(0,y-h):0
 // 地面より3.2m以上低い所を走っている＝トンネル（S.rg にはトンネルの道が入っていない）
 ears.tun=h>y+3.2?1:0;let e=1e9,road=null;for(const g of S.rg.at(F.x,F.z)){const d=S.near(g,F.x,F.z)[0]-g.r.w/2;if(d<e){e=d;road=g.r}}
 // 4砂利 5草と土 6木の床 0ふつうの舗装
 const g=S.ta?.nu?S.ta.nu(F.x,F.z):0;ears.ashi=ears.tun?0:y-h>.7&&!(e<.6&&road?.b)&&S.onDeck?.(F.x,F.z)?6:e<.3?road?.rn===2?4:0:S.ta?.at(F.x,F.z)>.05?5:[ears.tree>.5&&e>1.5?5:0,0,4,5,0,0,4,4,5,5,0,0][g]??0}
function hear(dt,t,F){if(t-et>.4){et=t;mawari(F);let sg=null,sm=38;for(const q of S.sg.at(F.x,F.z)){const d=Math.hypot(q[0]-F.x,q[1]-F.z);if(d<sm){sm=d;const a=q[5];if(sigState(a,t,q[6])===2){sg={x:q[0],z:q[1],d,k:a}}}}ears.sig=sg;ears.town=!mai.home?.35:Math.max(0,Math.min(1,1.25-Math.hypot(F.x+300,F.z)/800));ears.tree=Math.max(S.H(F.x,F.z)>16?1:0,Math.min(1,(S.chr||[]).filter(q=>Math.abs(q[0]-F.x)<45&&Math.abs(q[1]-F.z)<45).length/9))}
 if(P.car&&snd.on){
   let edge=Infinity,road=null
   for(const seg of S.rg.at(F.x,F.z)){
    const d=S.near(seg,F.x,F.z)[0]-seg.r.w/2
    if(d<edge){edge=d;road=seg.r}
   }
   ears.rough=ears.tun?.08:edge>.8?1:road?.c>=5?.5:road?.c>=3?.23:.08
   ears.deck=edge<.35&&!!road?.b
   ears.door=S.nearDoor?.(F.x,F.z)
   ears.walkers=L?.people
  }
  const sp=Math.hypot(P.x-lp[0],P.z-lp[1])/Math.max(dt,.001);lp=[P.x,P.z];sndT(dt,t,{...ears,beat:P.car||P.fly?null:L?.hero?.k,air:!P.car&&!P.fly&&P.air,F,yaw:P.car?cy.yaw:P.yaw,car:P.car&&noru().seated,C,gas:C.throttle,motorVolume:drive.motorVolume,first,speed:sp>12?0:sp,se,we,tm,cars:tc,tns:TNS,bell:L.bell,dinos:S.dinos,wet:S.WU.wet.value>.5,snow:S.WU.snow.value})}
function lod(){const F=P.car?C:P;S.lodAll(F.x,F.z);const l=[];for(const c of S.live.values())if(c.ok)l.push(...c.park);l.push(...S.taxi);CAR.park(l,F.x,F.z)}
if(window.fukuiPC)cover();hyouji();settei($('settings'));let last=0,tt=0,n=0,slow=0,run=false;// 画素数の変更は次のコマの描画の直前に行う。描いた後に変えると、その1コマが真っ白になってちらつく
let redo=false;const alive=()=>run;function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(.001,(now-last)/1000||.016)),raw=now-last;last=now;if(!run||open||nemu||document.hidden)return;if(redo){redo=false;renderer.setPixelRatio((devicePixelRatio||1)*fine);resize()}tt+=dt;step(dt,tt);{const F=P.car?C:P,a=P.car?C.v*2.2:0;if(P.fly)S.nokori=S.tick(F.x+SK.st.vx*3.2,F.z+SK.st.vz*3.2,6);else S.nokori=S.tick(F.x-Math.sin(C.yaw)*a,F.z-Math.cos(C.yaw)*a,mobile?4.5:6)}draw();if(++n%5===0)mini();if(n%20===0){where();umiMiru();lod();edge()}if(Q>2&&n>120&&raw<200){calm=calm*.96+raw*.04;if(n%90===0){if(calm>19.5&&fine>.66){fine=Math.max(.66,fine*.88);redo=true}else if(calm<17.4&&fine<1&&n%1800===0){fine=Math.min(1,fine*1.09);redo=true}}}
 if(n>120&&raw<400&&!TN?.tsukuri/* 裏で町を用意している間の重さは、画質の自動の上げ下げに数えない */){slow=slow*.97+raw*.03;if(mobile&&n%60===0&&!mtome){let f=slow>27?Math.max(.65,mfine-.1):slow<18?Math.min(1,mfine+.05):mfine;if(mfine===1&&f<1)m0=slow;if(mfine<.7&&slow>m0*.92){f=1;mtome=true/* 画素数を減らしても速くならない（省電力など） */}if(f!==mfine){mfine=f;gaso();kage=0;draw()}}if(slow>42&&Q>0&&n%240===0&&!store.get('q')){Q--;fine=1;quality();draw()}}}
// ---- 読みこみ
async function bytes(u,w,o){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const rd=r.body?.getReader();if(!rd){const b=await r.blob();o(w);return b}const a=[];let g=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);g+=value.length;o(Math.min(g,w))}o(w);return new Blob(a,{type:r.headers.get('content-type')||''})}
const img=async b=>{const i=new Image();i.src=URL.createObjectURL(b);await i.decode();return i};
async function main(){let hop=null;await openMai();if(URA){const q=new URLSearchParams(location.search),g=k=>+q.get(k)||0;hop={v:1,m:URA,x:g('x'),z:g('z'),y:0,yaw:0,cx:g('x'),cz:g('z'),cyaw:0,car:0,first:0,se:g('se'),we:g('we'),tm:g('tm'),place:'',goal:null}}else try{hop=JSON.parse(sessionStorage.getItem('fukui-tobu'));sessionStorage.removeItem('fukui-tobu')}catch{}{const d=hop||store.get('save-auto',null),id=d?.m||HAJIME;if(mai.list.has(id))useMai(id);else if(hop)hop=null}TN=tonari({mai,ura:URA,on:ura,q:()=>Q,state:()=>!run||nemu||leaving||moving||nr?.on?null:{x:P.car?C.x:P.x,z:P.car?C.z:P.z,vx:P.fly?SK.st.vx:P.car?-Math.sin(C.yaw)*C.v:0,vz:P.fly?SK.st.vz:P.car?-Math.cos(C.yaw)*C.v:0,se,we,tm,n:S?.nokori||0},pct:()=>parseFloat(bar.style.width)||0});const SZ={d:1.6e6,g:1.31e6,f:1.07e6,b:.75e6},G={d:0,g:0,f:0,b:0},tot=SZ.d+SZ.g+SZ.f+SZ.b,o=k=>v=>{G[k]=v;const g=G.d+G.g+G.f+G.b;bar.style.width=g/tot*55+'%';stp.textContent='地図を読みこんでいます'};
 const J=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r}),I=async u=>img(await(await J(u)).blob()),[a,b,c,fb,dj,mu,tk,gd,mn]=await Promise.all([bytes(mai.base+'data.json',SZ.d,o('d')),bytes(mai.base+'mid.jpg',SZ.g,o('g')),bytes(mai.base+'far.jpg',SZ.f,o('f')),bytes(mai.base+'far.bin',SZ.b,o('b')),...MACHI&&!mai.home?[{},...[0,0,0,0].map(()=>{const c=document.createElement('canvas');c.width=c.height=4;return c})]:[J(mobile&&(Q<2||MACHI)?'dinos_m.json':'dinos.json').then(r=>r.json()),I('mural.jpg'),I('trick.jpg'),I('p/2_6.jpg'),I('mineral.jpg')]]);D=JSON.parse(await a.text());try{haba(D,mai.id,await(await J('haba.bin')).arrayBuffer())}catch(e){console.warn('道の幅が読めません',e)}if(mai.home)currentPlaces(D);if(mai.home)D.pl.push(['国道8号・開発の合流',1931,-2009,'側道から丸岡方面へ'],['国道8号・新保交差点',2088,-2495,'国道416号と交わる大通り']);places(D);D.dino=dj;D.fb0=await fb.arrayBuffer();const im={mineral:mn,ground:gd,mid:await img(new Blob([b],{type:'image/jpeg'})),far:await img(new Blob([c],{type:'image/jpeg'})),mural:mu,trick:tk,fb:D.fb0};let k=55;
 [im.walks,im.ta]=await Promise.all([J(mai.base+'walks.json').then(r=>r.json()),ultra||MACHI?taLoad(mai.base):null,miseLoad()]);await meishoLoad(D);S=await build(D,scene,im,async s=>{stp.textContent=s;bar.style.width=(k=Math.min(75,k+3))+'%';await(iki.ms?rest():wait())});S.eyeY=()=>cam.position.y;if(!URA&&!window.fukuiPC){me.add(head,head.target);scene.add(me);await skyLoad('sky0');quality();setTime();tanomu();tanomu(1)}S.onChunk=c=>{for(const m of S.signM)m.emissiveIntensity=S.em*.75};
 CAR=await fleet('cars.bin',S.wx,S.WU);scene.add(CAR.mesh,CAR.shadow,CAR.bus,CAR.extras);S.CAR=CAR;S.inst(CAR.bus.geometry,CAR.bus.material,S.depot.map(([x,z,r])=>new T.Matrix4().makeRotationY(r).setPosition(x,S.H(x,z)+.095,z)),null,true,250);{head.position.set(0,.75,-1.9);head.target.position.set(0,-.6,-16);me.add(head,head.target);scene.add(me)}
 for(let i=0;i<NC;i++){const k=i<4?'bus':i<(mobile?7:10)?'truck':i<(mobile?10:16)?'delivery':pick(rnd());tc.push({id:i,on:false,t:k,col:hue(k,rnd())})}
 const walks=im.walks;await yasu();guide=navigation({S,D,scene,P,C,walks,menu,list,big,say,found,store});await yasu();await skyLoad('sky0');await mkSignals();await yasu();mkTrain('shin',2,8,25,.5,30,14,.24);mkTrain('rail',1,3,20,.5,15,5,.1,mai.home?/ハピライン/:null);if(!mai.home){mkTrain('rail',3,2,18,.5,12,3,.1);mkTrain('tram',0,3,9,.35,13,6,0)}if(mai.home){mkTrain('rail',3,2,18,.5,12,3,.1,/勝山/);mkTrain('rail',3,1,18,.5,12,40,.1,/三国/);mkTrain('tram',0,3,9,.35,7,2,0,/福武/);mkTrain('tram',0,3,9,.35,7,2,0,/福武/,[-185,42]);for(const q of[.27,.52,.78])mkTrain('rail',3,2,18,.5,12,3,.1,/勝山/,null,q);}await yasu();S.who=drive.who;L=await life(S,scene,D);await yasu();{const b=document.createElement('div');b.id='sora';b.className='hud';b.innerHTML='<b>0</b> <span>km/h</span><i>高さ 0m</i>';body.append(b);let k=0;SK=heli({S,P,scene,wet,cam,say,snd,hud(v,h){if(++k%4)return;b.firstChild.textContent=Math.round(v);const s=SK.st
 b.lastChild.textContent=s.water?(s.launching?'離水準備':s.folding?'着水・格納中':s.foil>.55?'水中翼':'水上走行'):'高さ '+Math.round(h)+'m'
 const ori=$('teOri')
 const om=s.water?'mizu':SK.ocean(s.x,s.z)?'umi':s.fromRobot?'bot':'riku'
 if(ori&&ori.dataset.mode!==om){
  ori.dataset.mode=om;ori.innerHTML={mizu:'飛行<br>モード',umi:'着水',bot:'ロボで<br>着地',riku:'着陸<br>格納'}[om]
  for(const id of ['teUe','teSita'])$(id).style.visibility=s.water?'hidden':''
 }}})}lens=optics(renderer,scene,cam,S);high?.link(S);finish=finishing(renderer,S,high);await yasu();await mawasu(mkMap());cabin=await mawasu(cockpit(scene,S,mapC,guide,X0,Z0,MS));await yasu();{const W0=await fetch(mai.base+'c/chr.json').then(r=>r.json());S.chr=W0}const hopOk=hop&&valid(hop,BD),back=hopOk||(d=>d&&(d.m||HAJIME)===mai.id?refreshPlace(d):null)(valid(store.get('save-auto',null),BD));const moto=!back&&MACHI?hajime(1,0,5):null;if(moto){moto.y=S.H(moto.x,moto.z);se=1;we=0;putAt(moto)}if(back){se=back.se;we=back.we;putAt(back)}S.setSeason(se);{let mx=0;if(mobile)S.firstR=90;if(!URA&&!window.fukuiPC){quality();setTime(back?back.tm:0);tanomu()}/* スマホは足元だけ先に作り、周りは始まってから足す（読みこみ中のメモリの山を下げる） */await S.ensure(P.x,P.z,n=>{mx=Math.max(mx,n);stp.textContent='まわりの街を建てています';bar.style.width=75+20*(1-n/(mx||1))+'%'})}D.b=D.hf=D.hm=D.dino=D.fb0=D.water=null;shimau();if(back)settle(back);else if(moto)settle(moto);else{callCar();P.y=S.floor(P.x,P.z)}MV=mapView({S,D,P,C,X0,Z0,X1,Z1,MS,img:()=>mapC,guide:()=>guide,found,fast:q=>loadSave({v:1,t:Date.now(),x:q.x,z:q.z,y:0,yaw:0,cx:q.x,cz:q.z,cyaw:0,car:0,first:0,se,we,tm,place:q.n,goal:null,m:q.m,arr:1})});towns();SV=saves({store,bounds:BD,take,load:loadSave,refreshPlace});tc.forEach(c=>spawn(c,true));L.resetPeople(P);await yasu();quality();await yasu();setTime(back?back.tm:0);await yasu();S.WU.snow.value=snowT;S.WU.wet.value=wetT;lod();await yasu();step(.016,0);await yasu();stp.textContent='絵を整えています';await wait();if(high&&Q>2)await high.compile(scene,cam);te({P,C,key,ride,soar,robot:henkei,AN:()=>AN,body,eye:()=>eye,hero:()=>!!L?.hero,front:mae0,mm:mmNext,say,store,cvs});if(!URA)zenbu();bar.style.width='100%';stp.textContent='準備ができました';$('go').style.display='block';$('go').onclick=()=>{snd.start();S.firstR=0;$('load').remove();body.classList.remove('wait');run=true;last=performance.now();mmSize();where();if(back){say(back.place,'前のつづきから再開');goal(back)}else say(hajimeAt().place,hajimeAt().sub);if(!URA)SV.start();if(!URA&&pad.on)setTimeout(()=>{if(snd.on&&snd.ctx?.state==='suspended')say('音は、画面を1回さわると出ます')},4200)};if(back){{const e=document.createElement('small');e.textContent=back.place;$('go').replaceChildren('つづきから',e)}const f=$('fresh');f.style.display='block';f.onclick=()=>{$('go').onclick();loadSave(hajime(se,we,S.H(hajimeAt().x,hajimeAt().z)))}}if(URA){$('load').style.display='none';ura.karu();if(NAKA&&nemu){await yasu();await narasu()}TN.done();requestAnimationFrame(loop);return}if(!window.fukuiPC&&!hopOk&&$('go').parentElement){const b=document.createElement('button'),f=()=>b.textContent='主人公　'+(drive.who?'女性':'男性');b.id='dare';f();b.onclick=()=>{dare(drive.who?0:1);f()};const w=document.createElement('div');w.id='erabu';$('go').before(w);w.append($('go'),b)}if(window.fukuiPC&&!hopOk){snd.start();title({back,SV,S,P,cam,who:()=>drive.who,dare,hero:()=>L?.hero,step:dt=>step(dt,tt+=dt),draw,start:$('go').onclick,load:loadSave,running:()=>run,settings:()=>$('gear').click(),quit:()=>fukuiPC.quit(),fresh:()=>(hajime(se,we,S.H(hajimeAt().x,hajimeAt().z)))})}if(hopOk){$('go').onclick();$('move').hidden=true;if(hop.spd&&P.car){C.v=hop.spd;C.yaw=hop.cyaw}say(hop.place||place())}requestAnimationFrame(loop)}
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();run=false;const b=document.createElement('button');b.textContent='画面が止まりました。もう一度開く';b.style.cssText='position:fixed;inset:auto 20px 45%;min-height:64px;background:#ffd84a;color:#1b2a40;border-radius:10px;font-size:18px';b.onclick=()=>yomi();body.append(b)});
// 案内の写真：名所をななめ上から写す
function shoot(e){const p=cam.position.clone(),q=cam.quaternion.clone(),[,x,z]=e.p,v=e.b?.v||[],y=S.floor(x,z),a=Math.atan2(e.s.x-x,e.s.z-z),r=v[0]||62,h=v[1]||30;let best=null;for(const da of[0,.5,-.5,1,-1,1.6,-1.6]){const X=x+Math.sin(a+da)*r,Z=z+Math.cos(a+da)*r,Y=Math.max(y,S.floor(X,Z))+h;best||=[X,Y,Z];if(S.floor(X,Z)<y+h*.5&&!S.inB(X,Z)){best=[X,Y,Z];break}}L?.hero?.(P.x,P.y,P.z,P.yaw,.001,false);cam.position.set(...best);cam.lookAt(x,y+(v[2]??5),z);cam.updateMatrixWorld();S.lodAll?.(cam.position.x,cam.position.z);const s=SI;SI={update(){}};let u='';try{draw();u=renderer.domElement.toDataURL('image/jpeg',.9)}catch(err){console.warn('案内の写真 '+err.message)}SI=s;cam.position.copy(p);cam.quaternion.copy(q);cam.updateMatrixWorld();S.lodAll?.(p.x,p.z);return u}
window.__fw={henkei,get ears(){return ears},noriori,key,get AN(){return AN},omote:()=>run&&!nemu&&!leaving,get tonari(){return TN},warp,get BS(){return BS},soar,get SK(){return SK},mai,tobu,edge,useQ,get Q(){return Q},pad,step,wet,get MV(){return MV},get SV(){return SV},loadSave,take,menu,get guide(){return guide},draw,setSeason,setWeather,snd,get L(){return L},P,C,cam,renderer,scene,ride,noru,go,setTime,inp,get first(){return first},get cabin(){return cabin},get S(){return S},get D(){return D},tc,TNS,sim(s){for(let i=0;i<s*30;i++){tt+=1/30;step(1/30,tt);S.tick(P.car?C.x:P.x,P.car?C.z:P.z,8)}draw();lod();mini();where()}};
main().catch(fail);
