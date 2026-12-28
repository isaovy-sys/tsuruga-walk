// 運転席。視線を動かしても車体側にメーターを固定する。
import {seats} from './rp3-room.js';
import * as T from 'three';
import {box,cyl,merge,paint} from './models.js';
import {cv,tex,mobile} from './tex.js';
const TAU=Math.PI*2,V=T.Vector3;
function instrumentCanvas(w,h){
 const c=cv(w,h),g=c.getContext('2d'),t=tex(c,true,false);
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const text=(s,x,y,size,col='#f0fbff',max=w)=>{g.font='bold '+size+'px Arial,sans-serif';g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,max)};
 return {g,t,rect,text}
}
// ガソリン仕様の横長パネル。走行距離は今回のゲーム内走行分。
function cluster(){
 const {g,t,rect,text}=instrumentCanvas(1280,160);
 let last='',rpm=820,vel=0;
 function update(C,dt,km,night){
  const speed=Math.abs(C.v),v=Math.round(speed*3.6),rev=C.v<-.12,acc=Math.max(0,(speed-vel)/Math.max(.01,dt));vel=speed;
  rpm+=(Math.min(6400,810+speed*(rev?260:84)+Math.min(1900,acc*420))-rpm)*Math.min(1,dt*6);
  const now=new Date(),time=now.getHours()+':'+String(now.getMinutes()).padStart(2,'0'),eco=v>5&&rpm<2300&&!C.br;
  const ticks=Math.round(rpm/200),k=[v,rev,ticks,time,km.toFixed(1),eco,night>.5].join();
  if(k===last)return;last=k;
  rect(0,0,1280,160,'#04070b');
  const tint=eco?'#72efae':'#77cdfd';
  const bg=g.createLinearGradient(0,0,0,155);bg.addColorStop(0,'#1b282e');bg.addColorStop(.5,'#05080d');bg.addColorStop(1,'#0a1018');
  rect(2,3,1276,154,bg);rect(50,5,1180,3,tint);rect(55,151,1170,2,'#687682');
  rect(57,13,196,132,'#102435');text(time,155,46,43);rect(65,76,180,2,tint);
  text('TRIP A',105,98,19,tint);text(km.toFixed(1)+' km',160,123,27);
  for(let j=0;j<=40;j++){
   const x=287+j*8.1,major=j%5===0;
   rect(x,51,6,42,j>=32?'#f74235':j<ticks?'#e3faff':'#394750');
   rect(x,97,major?4:2,major?9:4,'#a7c7d9');
   if(major)text(j/5,x,124,24,j>=32?'#ff6655':'#e5f8ff')
  }
  text('×1000 r/min',455,28,21,'#afcbdc');text(rev?'R':'D',667,77,70,rev?'#ffb743':'#e1f8ff');
  rect(713,25,2,110,'#37515e');text(v,829,88,133);text('km/h',954,104,27);
  for(let j=0;j<20;j++)rect(1017+j*9,62,6,27,j<15?'#dbf7ff':'#42494f');
  text('E',1020,112,24);text('F',1190,112,24);text('⛽',1105,115,19);
  if(night>.5)text('◖≡',1105,34,25,'#4ff393');
  t.needsUpdate=true
 }
 return {t,update}
}
function headUnit(){
 const {g,t,rect,text}=instrumentCanvas(640,384);
 let last=-1,key='';
 function update(C,time,map,guide,x0,z0,ms,night){
  const goal=guide?.target?.[0]||'',k=[goal,night>.5,Math.round(C.x),Math.round(C.z),Math.round(C.yaw*90),Math.floor(time/10)].join();
  if(!map||k===key||time-last<.125)return;last=time;key=k;
  const dim=night>.5;
  rect(0,0,640,384,'#12243b');g.save();g.beginPath();g.rect(0,51,640,286);g.clip();
  rect(0,51,640,286,'#d3decf');g.translate(320,248);g.rotate(C.yaw);g.scale(1.48,1.48);
  g.drawImage(map,(x0-C.x)*ms,(z0-C.z)*ms);
  if(dim){g.fillStyle='rgba(9,28,51,.64)';g.fillRect(-600,-600,1200,1200)}
  guide?.paint(g,x=>(x-C.x)*ms,z=>(z-C.z)*ms,false);
  g.restore();
  g.fillStyle='#da2e33';g.strokeStyle='white';g.lineWidth=5;g.beginPath();g.moveTo(320,213);g.lineTo(342,271);g.lineTo(320,261);g.lineTo(298,271);g.closePath();g.fill();g.stroke();
  rect(0,0,640,50,'#082d53');rect(0,47,640,3,'#54bce9');text(goal?'案内中':'現在地',72,25,29,'#85ebff');
  text(goal||'福井市',380,25,31,'#ffffff',445);
  rect(0,337,640,47,'#102b40');text(goal?document.getElementById('action').textContent:'進行方向を上に表示',215,360,28,'#fff',391);
  text('100 m',552,360,22);rect(515,333,74,4,'#fff');
  t.needsUpdate=true
 }
 return {t,update}
}
import {RoundedBoxGeometry} from './rounded.js';
// フロントガラスの小さな水滴。払拭した範囲には時間差で新たな水滴が付着。
function glass(){
 const u={wet:{value:0},time:{value:0},night:{value:0},angle:{value:0}};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`varying vec2 glass;void main(){glass=position.xy;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 glass;uniform float wet,time,night,angle;
 float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.107,.0981));a+=dot(a,a.zyx+33.33);return fract((a.x+a.y)*a.z);}
 float swept(vec2 p,float r){
   float a=atan(p.y,p.x);
   float f=clamp((a-.10)/1.84,0.,1.);
   float age=.5*(1.-cos(angle));
   float delta=abs(f-age);
   float wipe=smoothstep(.06,.16,a)*(1.-smoothstep(1.89,1.95,a))*smoothstep(.09,.14,length(p))*(1.-smoothstep(r-.008,r,length(p)));
   return mix(1.,smoothstep(.02,.43,delta)*.42,wipe);
 }
 vec2 drops(vec2 p,float speed){
  vec2 tile=floor(p);float n=hash(tile);
  float d=fract(time*speed+n*5.);
  vec2 v=fract(p)-vec2(.22+.56*fract(n*7.),.65-.33*d+.16*fract(n*9.));
  v.y*=.63+n*.28;float r=length(v)/(.045+.185*n);
  float a=(1.-smoothstep(.66,1.,r))*smoothstep(.02,.2,d)*(1.-smoothstep(.7,.99,d));
  return vec2(a,smoothstep(-.06,.06,v.y)*a);
 }
 void main(){
  vec2 p=glass;
  float q=min(swept(p-vec2(-.20,-.31),.65),swept(p-vec2(-.82,-.31),.63));
  float m=wet*(.075+.92*q);
  vec2 a=drops(p*vec2(34.,23.),.33)+drops(p*vec2(74.,55.),.46)*.7;
  gl_FragColor=vec4(mix(vec3(.015,.025,.033),vec3(.93,1.,1.05)*(1.-night*.69),a.y/max(.01,a.x)),.54*m*a.x);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const g=new T.PlaneGeometry(1.57,.87);g.translate(-.3,.045,0);
 const pane=new T.Mesh(g,m);pane.renderOrder=7;return {pane,u};
}
export function*cockpit(scene,S,map,guide,x0,z0,ms){
 const root=new T.Group();root.visible=false;root.userData.noReflection=true;scene.add(root);
 const room=seats(true);room.position.set(-.362,-1.367,.38);root.add(room);
 const dark='#23262a',rubber='#14161a',trim='#a4aab2',rim='#41474f';
 const mat=(opt={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:.08,envMapIntensity:.47,...opt});
 const leather=mat({emissive:0x1c2127,emissiveIntensity:.024}),metal=mat({metalness:.53,roughness:.27,envMapIntensity:.94});
 leather.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 surface;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurface=position;');
   s.fragmentShader='varying vec3 surface;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q=fract(floor(surface*834.)*.1031);q+=dot(q,q.zyx+33.33);
   diffuseColor.rgb*=.84+.32*fract((q.x+q.y)*q.z);`)
 };
 const add=(g,m,parent=root)=>{const obj=new T.Mesh(g,m);parent.add(obj);return obj};
 const panel=[],edge=[];
 const rod=(a,b,r,c,seg=8)=>{
  const p=new V(...a),q=new V(...b),d=q.clone().sub(p),g=new T.CylinderGeometry(r,r,d.length(),seg);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));g.translate(...p.lerp(q,.5).toArray());return paint(g,c)
 };
 const ell=(x,y,z,w,h,d,c)=>{const g=new T.SphereGeometry(1,24,12);g.scale(w,h,d);g.translate(x,y,z);return paint(g,c)};
 // 横長のメーターバイザー、助手席側の上下二段の棚
 const R=(w,h,d,x,y,z,r,c)=>paint(new RoundedBoxGeometry(w,h,d,3,r).translate(x,y,z),c);
 const piano='#0c1016',silver='#c8cacf',slate='#36383e';
 yield;panel.push(R(1.62,.37,.48,-.348,-.451,-.91,.07,dark),
   R(1.59,.27,.126,-.348,-.47,-.689,.036,rubber),
   R(.65,.102,.19,-.122,-.196,-1.034,.04,rubber),
   R(.704,.028,.25,-.119,-.139,-1.041,.013,dark),
   R(.715,.048,.227,-.118,-.228,-1.025,.021,dark),
   R(1.52,.083,.22,-.339,-.265,-.82,.037,dark));
 // メーターフードの側壁と奥まった黒い縁
 yield;for(const s of [-1,1]){
  panel.push(R(.031,.103,.19,-.119+s*.316,-.183,-1.021,.012,piano));
  edge.push(box(.003,.002,.171,-.119+s*.315,-.135,-1.013,rim))
 }
 yield;panel.push(R(.636,.012,.023,-.118,-.222,-.926,.004,piano));
 yield;edge.push(R(.639,.003,.008,-.118,-.227,-.91,.001,rim));
 // 奥の棚とメーターをつなぐ傾斜面
 yield;for(const s of [-1,1]){
  panel.push(rod([-.119+s*.331,-.14,-.936],[-.119+s*.38,-.24,-.87],.02,dark));
 }
 yield;panel.push(R(.18,.12,.15,-.136,-.285,-.712,.02,rubber));
 yield;for(const [x,w] of [[-.557,.081],[-.197,.081],[.298,.119],[-1.01,.13]]){
  panel.push(R(w+.015,.103,.085,x,-.316,-.673,.009,piano));
  for(const s of[-1,1])edge.push(box(.003,.093,.005,x+w*.5*s,-.316,-.628,trim));
  for(let i=-3;i<=3;i++)panel.push(box(w-.008,.005,.017,x,-.316+i*.012,-.629,rim));
  edge.push(R(.027,.007,.006,x,-.316,-.617,.003,trim))
 }
 yield;for(const [x,w] of [[-.795,.31],[.29,.181],[-.122,.078]]){
  edge.push(R(w,.009,.018,x,-.37,-.619,.004,silver));
  panel.push(R(w,.037,.019,x,-.394,-.625,.006,'#423e40'));
  for(let k=0;k<7;k++)panel.push(box(w,.0014,.002,x,-.382-k*.004,-.614,k%2?'#4c4442':'#332f32'))
 }
 yield;panel.push(R(.35,.142,.051,-.772,-.312,-.696,.012,dark),
  R(.339,.067,.035,-.774,-.336,-.656,.011,rubber),R(.37,.02,.112,-.787,-.368,-.629,.009,dark),
  R(.38,.16,.08,-.78,-.498,-.649,.017,slate));
 yield;edge.push(R(.083,.012,.01,-.775,-.438,-.604,.005,trim));
 yield;for(const s of[-1,1]){
  const x=-.302+s*.841;
  for(let j=0;j<3;j++){
   const z=j*.025;panel.push(rod([x,-.355,-1.063+z],[-.312+s*(.757-j*.006),.39,-.303+z],.029,j===0?'#121316':j===1?'#686566':'#98948d',12))
  }
  panel.push(R(.114,.79,1.76,x,-.637,-.306,.035,dark),R(.174,.234,1.63,x,-.897,-.281,.03,rubber),R(.16,.114,.55,x-s*.013,-.698,-.32,.032,rubber),R(.146,.088,.72,x,-.45,-.19,.034,rubber));
  edge.push(box(.019,.011,1.19,x-s*.05,-.309,-.453,trim),R(.014,.029,.122,x-s*.056,-.357,-.42,.006,trim));
 }
 // センタースタック、ハザード、送風と温度調整、インパネシフト
 yield;panel.push(R(.281,.224,.106,-.377,-.33,-.66,.019,piano),R(.337,.17,.13,-.39,-.482,-.654,.021,dark));
 yield;edge.push(R(.257,.171,.016,-.377,-.322,-.605,.007,rim));
 yield;panel.push(R(.253,.165,.018,-.377,-.322,-.602,.006,piano));
 yield;const unit=headUnit(),nav=add(new T.PlaneGeometry(.216,.13),new T.MeshBasicMaterial({map:unit.t,toneMapped:false}));
 nav.position.set(-.38,-.322,-.591);
 yield;panel.push(box(.15,.002,.003,-.38,-.247,-.592,rim));
 yield;for(let i=0;i<5;i++)edge.push(box(.009,.002,.002,-.261,-.27-.026*i,-.591,trim));
 yield;panel.push(R(.041,.03,.017,-.194,-.387,-.593,.006,piano));
 const red=new T.MeshStandardMaterial({color:0xb7201d,emissive:0x770a05,metalness:.24,roughness:.25});
 yield;add(merge([rod([-.204,-.394,-.582],[-.184,-.394,-.582],.0019,'#fff'),rod([-.204,-.394,-.582],[-.194,-.378,-.582],.0019,'#fff'),rod([-.194,-.378,-.582],[-.184,-.394,-.582],.0019,'#fff')]),red);
 yield;edge.push(cyl(.021,.021,.012,32,-.197,-.426,-.578,silver,'x'));add(cyl(.018,.018,.014,32,-.197,-.426,-.572,'#fff','x'),red);
 yield;panel.push(R(.224,.086,.035,-.434,-.456,-.577,.011,piano),R(.074,.125,.048,-.271,-.466,-.573,.017,piano));
 yield;edge.push(R(.011,.097,.018,-.275,-.47,-.548,.005,trim));
 yield;for(let i=0;i<6;i++)panel.push(R(.03,.013,.012,-.516+i*.033,-.482,-.551,.003,slate));
 yield;for(let s of [-1,1]){
  edge.push(cyl(.021,.021,.021,28,-.434+s*.084,-.443,-.554,trim,'x'));
  panel.push(cyl(.018,.018,.024,28,-.434+s*.084,-.443,-.55,dark,'x'))
 }
 yield;const climate=cv(512,112),cg=climate.getContext('2d');cg.fillStyle='#0a151d';cg.fillRect(0,0,512,112);cg.font='bold 64px Arial';cg.fillStyle='#d0f6ff';cg.fillText('22.0',12,79);cg.fillText('22.0',362,79);cg.font='26px Arial';cg.fillText('AUTO   A/C',186,44);for(let i=0;i<7;i++)cg.fillRect(187+21*i,86-4*i,16,5+i*4);
 yield;add(new T.PlaneGeometry(.115,.026),new T.MeshBasicMaterial({map:tex(climate,true,false)})).position.set(-.434,-.445,-.557);
 yield;const shift=new T.Group();root.add(shift);add(merge([rod([-.273,-.466,-.546],[-.273,-.422,-.49],.009,trim),R(.043,.055,.039,-.273,-.41,-.487,.017,silver)]),metal,shift);
 yield;add(R(.048,.047,.048,-.273,-.397,-.482,.018,rubber),leather,shift);
 // シフトゲートと空調下段の照明付きボタン
 const label=(list,x,y,z,w,h,parent=root)=>{
  const c=cv(512,Math.max(64,Math.round(512*h/w))),g=c.getContext('2d');
  g.fillStyle='#13161b';g.fillRect(0,0,512,c.height);
  const dw=512/list.length;
  g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.floor(c.height*.51)+'px Arial';
  list.forEach((v,i)=>{g.fillStyle='#49515a';g.fillRect(dw*i,0,2,c.height);g.fillStyle=v==='R'?'#ffc67d':'#dceafa';g.fillText(v,dw*(i+.5),c.height*.52,dw*.89)});
  const o=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(c,true,false),toneMapped:false}),parent);o.position.set(x,y,z);return o
 };
 yield;label(['AUTO','A/C','MODE','SYNC','OFF'],-.431,-.481,-.545,.196,.022);
 yield;label(['現在地','MENU','AUDIO','−','＋'],-.38,-.399,-.59,.219,.017);
 yield;panel.push(R(.088,.142,.033,-.273,-.453,-.552,.013,piano));
 yield;edge.push(R(.011,.109,.009,-.273,-.454,-.531,.004,rim));
 yield;for(let i=0;i<5;i++)label([['P','R','N','D','S'][i]],-.305,-.414-i*.021,-.531,.015,.016);
 yield;add(R(.028,.039,.011,-.273,-.398,-.459,.005,rim),metal,shift);
 yield;add(R(.022,.029,.009,-.273,-.398,-.453,.004,piano),leather,shift);
 yield;for(const x of [-.518,-.35]){
  edge.push(paint(new T.TorusGeometry(.019,.0015,6,36).translate(x,-.443,-.536),silver));
  edge.push(box(.0016,.007,.003,x,-.43,-.536,trim))
 }
 // 足元のカーペット、収納、ペダル、ステッチ
 yield;panel.push(R(1.75,.095,1.94,-.329,-.997,-.156,.025,'#14151a'),
  R(1.69,.69,.115,-.344,-.687,-.856,.036,rubber),
  R(.295,.342,.201,-.385,-.666,-.645,.029,slate),
  R(.262,.127,.017,-.385,-.651,-.539,.008,piano),
  R(.27,.024,.075,-.385,-.713,-.524,.008,rubber),
  R(.347,.014,.653,.019,-.939,-.371,.006,'#202127'));
 yield;for(const [x,w,h] of [[-.046,.098,.061],[.111,.046,.114]]){
   panel.push(rod([x,-.7,-.784],[x,-.827,-.703],.012,piano),R(w,h,.02,x,-.819,-.685,.009,slate));
   for(let j=-2;j<=2;j++)panel.push(box(w*.87,.004,.005,x,-.819+j*h*.15,-.673,piano))
 }
 yield;for(let i=0;i<35;i++)panel.push(box(.006,.0015,.002,-.95+.0094*i,-.411,-.612,'#b3b2b1'));
 // コラムと左右レバー
 yield;panel.push(R(.115,.092,.174,0,-.333,-.598,.03,rubber));
 yield;for(let s of [-1,1]){
  panel.push(rod([s*.045,-.316,-.591],[s*.165,-.291,-.563],.009,rubber),rod([s*.13,-.298,-.571],[s*.179,-.288,-.561],.014,piano));
  edge.push(rod([s*.153,-.293,-.567],[s*.156,-.292,-.566],.0145,rim))
 }
 yield;add(merge(panel),leather);add(merge(edge),metal);
 yield;const dial=cluster(),d=add(new T.PlaneGeometry(.585,.0731),new T.MeshBasicMaterial({map:dial.t,toneMapped:false}));d.position.set(-.117,-.182,-.933);
 yield;const wheel=new T.Group();wheel.position.set(0,-.318,-.527);root.add(wheel);wheel.rotation.x=-.356;
 const a=[],b=[];
 yield;a.push(paint(new T.TorusGeometry(.172,.0165,20,96),rubber));
 yield;for(let i=0;i<128;i++){
  const p=t=>[.161*Math.cos(t),.161*Math.sin(t),.0126];
  b.push(rod(p(i*TAU/128),p((i+.57)*TAU/128),.00069,'#949397',5))
 }
 yield;a.push(R(.147,.112,.06,0,-.002,.01,.029,dark),ell(0,.008,.024,.074,.054,.023,dark));
 yield;for(const s of[-1,1]){
  a.push(rod([.061*s,-.004,.012],[.167*s,.015,0],.025,dark,14),
   rod([.051*s,-.037,.012],[.024*s,-.162,0],.018,dark),
   R(.061,.054,.029,.105*s,.009,.022,.013,piano),ell(.151*s,.072,.001,.021,.03,.018,rubber));
  b.push(rod([.069*s,-.026,.03],[.151*s,-.004,.017],.005,silver),
   rod([.064*s,-.024,.032],[.015*s,-.091,.028],.006,silver),
   rod([.016*s,-.091,.028],[.023*s,-.163,.012],.004,trim),
   rod([0,-.093,.027],[.017*s,-.091,.028],.006,silver));
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const x=(.087+.018*i)*s,y=.02-.022*j;
   a.push(R(.016,.019,.007,x,y,.037,.003,slate));
   b.push(box(.008,.0014,.001,x,y,.041,trim));
   if(!j&&i===1)b.push(box(.0014,.008,.001,x,y,.041,trim))
  }
 }
 yield;for(const s of [-1,1]){
  const rows=s<0?[['◀','＋','▶'],['◁','−','▷']]:[['RES','＋','SET'],['MAIN','−','LIM']];
  for(let j=0;j<2;j++)label(rows[j],.105*s,.02-.022*j,.0419,.051,.015,wheel);
  a.push(R(.053,.015,.009,.105*s,-.018,.033,.004,rubber))
 }
 yield;label(['SRS AIRBAG'],0,-.032,.043,.05,.008,wheel);
 // ホーンパッドの銀の縁と中央意匠
 yield;a.push(R(.047,.038,.008,0,.009,.045,.004,piano));
 yield;for(let s of [-1,1]){
  b.push(rod([s*.022,.024,.05],[s*.019,-.006,.05],.0016,silver),
   rod([s*.013,.022,.051],[s*.008,-.004,.051],.0025,silver),
   rod([s*.022,.024,.05],[0,.026,.05],.0015,silver),
   rod([s*.019,-.006,.05],[0,-.008,.05],.0016,silver))
 }
 b.push(rod([-.009,.007,.051],[.009,.007,.051],.0026,silver));
 yield;add(merge(a),leather,wheel);add(merge(b),metal,wheel);
 yield;add(ell(-.34,-.54,-1.415,.844,.079,.542,'#80132e'),mat({envMapIntensity:1.1,roughness:.23,metalness:.45}));
 const glassRig=new T.Group();root.add(glassRig);glassRig.position.set(0,.052,-1.061);glassRig.scale.set(1.46,1.28,1);glassRig.rotation.x=.45;
 const {pane,u}=glass();glassRig.add(pane);
 const wipers=[];
 yield;for(let i=0;i<2;i++){
  const w=new T.Group();w.position.set(-.2-.62*i,-.31,-.016);glassRig.add(w);
  const len=i?.63:.65;
  add(merge([rod([0,0,0],[.35,.012,.001],.006,'#323337'),rod([.134,0,.003],[len,0,.003],.008,rubber),rod([.134,.002,.006],[len,.002,.006],.0022,rim)]),leather,w);
  wipers.push(w)
 }
 const mm=add(box(.247,.074,.027,0,0,0,dark),leather);mm.position.set(-.307,.159,-.571);
 const mirrorT=new T.WebGLRenderTarget(mobile?192:324,mobile?54:90),rear=new T.PerspectiveCamera(24,3.6,.3,160);
 const mirror=add(new T.PlaneGeometry(.233,.061),new T.MeshBasicMaterial({map:mirrorT.texture,color:0xdee3e6}));mirror.position.set(-.307,.159,-.553);
 mirror.geometry.scale(-1,1,1);mirror.material.side=T.DoubleSide;
 const brace=add(rod([-.302,.167,-.584],[-.321,.222,-.598],.009,dark),leather);
 // バック時だけバンパー付近から後方を描画する
 const reverseT=new T.WebGLRenderTarget(512,304),back=new T.PerspectiveCamera(67,512/304,.075,105);
 const backView=add(new T.PlaneGeometry(.216,.13),new T.MeshBasicMaterial({map:reverseT.texture,side:T.DoubleSide}));
 backView.geometry.scale(-1,1,1);backView.position.copy(nav.position);
 const marks=cv(512,304),ctx=marks.getContext('2d');
 ctx.lineWidth=3;
 yield;for(let s of [-1,1]){
  ctx.strokeStyle='#ffdc3b';ctx.beginPath();ctx.moveTo(256+201*s,276);ctx.lineTo(256+74*s,113);ctx.stroke();
  for(let i of [0,1,2]){
   ctx.strokeStyle=i===0?'#ff4945':'#ffdc3b';ctx.beginPath();ctx.moveTo(256+(185-i*54)*s,255-i*69);ctx.lineTo(256+(151-i*54)*s,255-i*69);ctx.stroke()
  }
 }
 const lines=add(new T.PlaneGeometry(.216,.13),new T.MeshBasicMaterial({map:tex(marks,true,false),transparent:true,depthWrite:false,toneMapped:false}));
 lines.position.copy(nav.position);lines.position.z+=.0008;
 let last=-2,previous=0,angle=0,km=0,wasReverse=false;
 function update(active,C,cam,t,weather){
   const delta=Math.max(0,Math.min(.1,t-previous));km+=Math.abs(C.v)*delta/1000;
   root.visible=active;if(!active){previous=t;return}
   const dt=Math.min(.075,Math.max(0,t-previous));previous=t;
   root.position.copy(cam.position);
   root.rotation.set(C.pit,C.yaw,C.rol*.64,'YXZ');
   // たて長の時も視界と指をさまたげない範囲に合わせる。
   root.scale.y=cam.aspect<1?1.14:1;
   wheel.rotation.z=-C.st*10.6;
   dial.update(C,dt,km,S.WU.night.value);
   const reverse=C.v<-.12;
   backView.visible=lines.visible=reverse;nav.visible=!reverse;
   if(!reverse)unit.update(C,t,map,guide,x0,z0,ms,S.WU.night.value);
   shift.position.y+=((C.v<-.12?.029:0)-shift.position.y)*Math.min(1,dt*13);
   nav.material.color.setScalar(1-.38*S.WU.night.value);
   const rain=weather===2||weather===3;
   angle=rain?(angle+dt*(weather===2?5.65:3.26))%TAU:0;
   const a=.10+1.84*(1.-Math.cos(angle))*.5;
   wipers.forEach(w=>w.rotation.z=a);
   pane.visible=rain;u.angle.value=angle;u.time.value=t;u.night.value=S.WU.night.value;u.wet.value=S.WU.wet.value;
   d.material.color.setScalar(.93+S.WU.night.value*.1);
   leather.emissiveIntensity=.024+.79*S.WU.night.value;
   metal.emissive.setHex(0x707679);metal.emissiveIntensity=.22*S.WU.night.value;
   // 画面の左上にある道路名を避ける。横幅の狭い端末ほど中央へ寄せる。
   const mx=-Math.min(.286,Math.max(.025,.19*cam.aspect-.224));
   mirror.position.x=mx;mm.position.x=mx;brace.position.x=mx+.307;
   const show=cam.aspect>1.12;mm.visible=mirror.visible=brace.visible=show
 }
 function drawRear(renderer,C,t,q){
   if(!root.visible||(!mirror.visible&&!backView.visible))return;
   if(wasReverse!==backView.visible){last=-2;wasReverse=backView.visible}
   if(t-last<(q<1?.28:mobile?.12:.076))return;
   last=t;const rt=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;
   rear.position.copy(root.position);rear.position.y+=.085;rear.rotation.set(-C.pit-.025,C.yaw+Math.PI,0,'YXZ');
   root.visible=false;renderer.shadowMap.autoUpdate=false;
   try{
    if(mirror.visible){renderer.setRenderTarget(mirrorT);renderer.render(scene,rear)}
    if(backView.visible){
      back.position.set(C.x+Math.sin(C.yaw)*2.39,C.y+1.01+Math.sin(C.pit)*-2.39,C.z+Math.cos(C.yaw)*2.39);
      back.rotation.set(-C.pit-.54,C.yaw+Math.PI,0,'YXZ');
      renderer.setRenderTarget(reverseT);renderer.render(scene,back)
    }
   }
   finally{renderer.setRenderTarget(rt);root.visible=true;renderer.shadowMap.autoUpdate=auto}
 }
 return {root,update,drawRear};
}