// 信号の状態は灯器・車・歩行者で共有。1つの交差点の中では同じ時計を参照する。
import * as T from 'three';
import {mai} from './mai.js';
import {merge,box,cyl,paint} from './models.js';
import {mobile,cv,tex} from './tex.js';
const V=T.Vector3,Y=new V(0,1,0),tau=Math.PI*2;
const matrix=(x,y,z,r)=>new T.Matrix4().makeRotationY(r).setPosition(x,y,z);
const move=(m,x,y,z)=>m.clone().multiply(new T.Matrix4().makeTranslation(x,y,z));
const turn=(u,v)=>Math.atan2(-u,-v);
const color=['#485257','#9a9fa1','#292f32','#10171b','#a4a6a5'];
const [iron,steel,back,coal,silver]=color;
const h=Math.hypot;
function cabinet(vertical){
 const w=vertical?.415:1.185,d=vertical?1.19:.416;
 const parts=[box(w,d,.16,0,0,0,back),box(w-.034,d-.034,.024,0,0,.084,coal),
   box(.085,.34,.26,0,0,-.19,iron),box(.26,.14,.14,-.015,0,-.15,iron)];
 for(let j=-1;j<=1;j++){
  const x=vertical?0:j*.378,y=vertical?j*.378:0;
  const g=new T.CylinderGeometry(.173,.176,vertical?.12:.075,12,1,true,Math.PI*.5-.23,Math.PI+.46);
  g.rotateX(Math.PI/2);g.translate(x,y,.135);parts.push(paint(g,coal));
  parts.push(cyl(.168,.165,.032,12,x,y,.098,'#21272b','x'));
 }
 return merge(parts);
}
function boardAtlas(titles){
 const w=mobile?192:320,h=w/4,n=6,m=Math.max(1,Math.ceil(titles.length/n));
 const c=cv(n*w,m*h),g=c.getContext('2d');
 g.textAlign='center';g.textBaseline='middle';
 titles.forEach((s,i)=>{
  const x=i%n*w,y=Math.floor(i/n)*h;
  g.fillStyle='#f3f6f1';g.fillRect(x,y,w,h);
  g.strokeStyle='#224077';g.lineWidth=2;g.strokeRect(x+3,y+3,w-6,h-6);
  g.font='bold '+Math.round(h*.64)+'px "Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif';
  g.fillStyle='#163267';g.fillText([...s].length<=3?[...s].join(' '):s,x+w*.5,y+h*.55,w*.89);
 });return {n,m,texture:tex(c,true,false)};
}
// ランプの前面。歩行者用は立ち姿と歩く姿の形に発光させる。
function icons(){
 const c=cv(256,128),g=c.getContext('2d');
 g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=10;g.lineJoin='round';g.lineCap='round';
 const line=(...p)=>{g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
 for(let k=0;k<2;k++){
  g.save();g.translate(k*128,0);
  g.beginPath();g.arc(k?70:64,22,10,0,tau);g.fill();g.fillRect(k?57:50,12,28,6);
  g.fillRect(k?75:64,16,13,4);
  g.lineWidth=18;line(k?68:64,43,k?61:64,73);
  g.lineWidth=10;
  if(k){line(64,42,46,52,38,66);line(72,45,82,59,96,66);line(59,73,52,90,32,106);line(64,74,78,91,89,111)}
  else{line(56,42,48,45,48,74);line(72,42,80,45,80,74);line(58,74,58,111);line(70,74,70,111)}
  g.restore()
 }
 return tex(c,false,false);
}
function lenses(S,scene,N){
 const geo=new T.PlaneGeometry(1,1),a=new T.InstancedBufferAttribute(new Float32Array(N*4),4);
 geo.setAttribute('bulb',a);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{icon:{value:icons()},night:S.WU.night},
 vertexShader:`
 attribute vec4 bulb; varying vec2 v; varying vec4 info;
 void main(){info=bulb;v=uv*2.-1.;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;}`,
 fragmentShader:`
 uniform sampler2D icon; uniform float night;
 varying vec2 v; varying vec4 info;
 void main(){
   bool walk=info.z>0.5;
   vec2 q=v*(walk?2.7:3.8);float r=length(q),aa=clamp(fwidth(r)*.65,.005,1.);
   // 遠方の点灯が画素の間に落ちないよう、点灯時だけ輪郭を補う。
   float radius=1.+info.y*min(.82,aa*.82);
   float a=1.-smoothstep(radius-aa,radius+aa,walk?max(abs(q.x),abs(q.y)):r);
   float lights=walk?texture2D(icon,vec2((clamp(q.x*.5+.5,.01,.99)+info.z-1.)*.5,clamp(q.y*.5+.5,.01,.99))).a:1.;
   float grid=mix(1.,.77+.23*(1.-smoothstep(.21,.52,length(fract(q*12.)-.5))),1.-smoothstep(.02,.09,aa));
   vec3 hue=info.x<.5?vec3(.015,1.,.59):info.x<1.5?vec3(1.,.55,.022):vec3(1.,.017,.004);
   float bloom=exp(-r*r*.27)*(.39+night*.56)*info.y;
   float halo=(1.-smoothstep(2.1,walk?2.7:3.75,r))*bloom;
   vec3 lit=hue*(.014+lights*info.y*grid*(2.25+.12*night))+.008;
   vec3 col=mix(hue,lit,a);
   gl_FragColor=vec4(col,clamp(a+(1.-a)*halo,0.,1.));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`});
 const o=new T.InstancedMesh(geo,m,N);o.frustumCulled=false;o.renderOrder=5;scene.add(o);
 return {o,a};
}
export function*installSignals(S,D,scene){
 // 既存の信号と位置が一致する地図上の交差点名。重なり区間は共通の全域座標。
 for(const q of D.jct)if(!q[2]){
  const x=q[0]+mai.ox,z=q[1]+mai.oz
  if(x===-34153&&z===65622)q[2]='堤'
  if(x===-40160&&z===64306)q[2]='遠敷第２'
 }
 const Grid=S.rg.constructor;
 const primary=new Map(),titles=[...new Set(D.jct.map(q=>q[2]).filter(Boolean))];
 const boards=boardAtlas(titles),bg=new T.BufferGeometry(),bp=[],bu=[],bi=[],bn=[];
 const maxWalk=D.jct.map(()=>0);
 for(const [x,z,u,v,a,j] of D.paths)maxWalk[j]=Math.max(maxWalk[j],Math.hypot(x-u,z-v));
 const cycles=D.jct.map(([x,z,name,scramble],i)=>{
  const west=x>-245&&x<50&&z>-160&&z<100;
  // 福井では横型への更新も進んでいる。個々の形式が不明な場所は街区ごとの推定。
  const vertical=!scramble&&(west||name==='福井駅東口'||(Math.floor(x/230)*17+Math.floor(z/290)*11+999)%5<3);
  const half=Math.max(18+((i*47)%5),Math.ceil(Math.min(26,maxWalk[i])/1.15)+5),duration=2*half+(scramble?17:0);
  return {x,z,name,scramble,vertical,half,duration,offset:(i*13+6)%duration};
 });
 function state(axis,t,gi){
   const k=cycles[gi],s=(t+k.offset)%k.duration-axis*k.half;
   return s<0||s>=k.half-1.8?2:s<k.half-4.4?0:1;
 }
 const walkTime=(axis,t,gi)=>{
  const k=cycles[gi],s=(t+k.offset)%k.duration;
  const q=k.scramble?s-2*k.half:s-k.half*axis,until=(k.scramble?15:k.half-5)-q;
  return q>=0&&until>0?until:0;
 };
 yield;const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.26,side:T.DoubleSide});
 const poles=[],arms=[],heads=[[],[]],short=[],ped=[],emit=[],blocks=[],headPoints=[];
 const pole=merge([cyl(.085,.124,6.35,10,0,3.175,0,iron),cyl(.168,.184,.27,10,0,.135,0,steel),
  cyl(.115,.115,.1,10,0,5.45,0,silver),cyl(.112,.112,.1,10,0,6.12,0,silver),
  box(.27,.4,.225,0,2.1,-.13,iron),cyl(.137,.137,.16,8,0,.45,0,back)]);
 const brace=new T.CylinderGeometry(.022,.022,Math.hypot(.675,.92),6);
 brace.rotateZ(Math.atan2(.92,.675));brace.translate(.46,5.79,0);
 const arm=merge([cyl(.056,.072,1,8,.5,5.45,0,iron,'z'),paint(brace,iron)]);
 const pp=merge([cyl(.054,.075,3.09,8,0,1.545,0,iron),cyl(.12,.12,.21,8,0,.11,0,steel)]);
 const pedestrian=merge([box(.35,.725,.195,0,2.68,.164,iron),box(.315,.68,.02,0,2.68,.27,coal),
  box(.35,.035,.16,0,3.03,.328,back),box(.35,.032,.16,0,2.68,.328,back),box(.15,.225,.1,0,1.08,.136,'#cf9e20'),cyl(.04,.04,.025,8,0,1.08,.195,coal,'x')]);
 const addBlock=(x,z)=>{blocks.push([x,z]);S.walls.add([x-.035,z,x+.035,z],x-1.25,z-1.25,x+1.25,z+1.25)};
 const signs=(m,d,i)=>{
   if(i<0||Math.abs(d)<2.55)return;
   const x=Math.sign(d)*Math.min(Math.abs(d)-1.42,1.36),w=Math.min(2.16,(Math.abs(x)-.14)*2),h=w*.25;
   const gx=i%boards.n,gy=i/boards.n|0,base=bp.length/3;
   for(const [s,t]of[[0,0],[1,0],[1,1],[0,1]]){
    const v=new V(x+(s-.5)*w,5.445+(t-.5)*h,.127).applyMatrix4(m),n=new V(0,0,1).transformDirection(m);
    bp.push(v.x,v.y,v.z);bn.push(n.x,0,n.z);bu.push((gx+.004+s*.992)/boards.n,1-(gy+.99-t*.98)/boards.m)
   }bi.push(base,base+1,base+2,base,base+2,base+3);
 };
 S.sg=new Grid(24);S.st=new Grid(24);
 for(const q of D.stp)S.st.add(q,q[0]-34,q[1]-34,q[0]+34,q[1]+34);
 for(const q of D.sig){
  const [x,z,u,v,d,a,gi,i]=q,s=D.stp[i];
  q.bearing=(x-v*d-s[0])*s[2]+(z+u*d-s[1])*s[3];
  if(!primary.has(i)||q.bearing>primary.get(i).bearing)primary.set(i,q)
 }
 for(const q of D.sig){
  yield;const [x,z,u,v,d,a,gi,i]=q,st=D.stp[i],j=cycles[gi],yaw=turn(u,v);
  const m=matrix(x,S.floor(x,z),z,yaw),shared=poles.some(o=>h(o.elements[12]-x,o.elements[14]-z)<.32);
  if(!shared){poles.push(m);addBlock(x,z)}
  const ma=move(m,0,shared?.18:0,0),hd=move(ma,d,5.45,0),p=new V().setFromMatrixPosition(hd);
  const dx=p.x-st[0]+st[2]*9,dz=p.z-st[1]+st[3]*9;
  const hdYaw=turn(dx,dz);
  arms.push(ma.clone().multiply(new T.Matrix4().makeScale(d,1,1)));
  const aim=matrix(p.x,p.y,p.z,hdYaw).multiply(new T.Matrix4().makeRotationX(.045));
  heads[+j.vertical].push(aim);
  if(j.name&&(primary.get(i)===q||q.bearing>1.5))signs(ma,d,titles.indexOf(j.name));
  const bulbs=[];for(let k=0;k<3;k++){
   const t=(k-1)*.378;bulbs.push(move(aim,j.vertical?0:t,j.vertical?t:0,.124).multiply(new T.Matrix4().makeScale(1.13,1.13,1)));
  }
  emit.push({x:p.x,z:p.z,gi,a,bulbs,walk:0});
  headPoints.push({x:p.x,z:p.z,y:p.y,u:Math.sin(hdYaw),v:Math.cos(hdYaw),gi,a,vertical:j.vertical,si:i});
  S.sg.add(q,x-28,z-28,x+28,z+28);
 }
 for(const [x,z,u,v,a,gi]of D.psg){
  yield;const m=matrix(x,S.floor(x,z),z,turn(u,v));
  if(!blocks.some(q=>h(q[0]-x,q[1]-z)<.32)){short.push(m);addBlock(x,z)}
  ped.push(m);const bulbs=[2.85,2.506].map(y=>move(m,0,y,.287).multiply(new T.Matrix4().makeScale(.706,.755,1)));
  emit.push({x,z,a,gi,bulbs,walk:1});
 }
 // 柱や灯器は近くのものだけ同形ごとにまとめる。遠くにある全交差点を描かない。
 const batches=[];
 for(const [g,all] of [[pole,poles],[arm,arms],[cabinet(false),heads[0]],[cabinet(true),heads[1]],[pp,short],[pedestrian,ped]]){
   if(!all.length)continue;
   const mesh=new T.InstancedMesh(g,metal,all.length);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.count=0;
   scene.add(mesh);batches.push({mesh,all});
 }
 let bx=-1e5,bz=-1e5;
 if(bp.length){
  bg.setAttribute('position',new T.Float32BufferAttribute(bp,3));bg.setAttribute('normal',new T.Float32BufferAttribute(bn,3));
  bg.setAttribute('uv',new T.Float32BufferAttribute(bu,2));bg.setIndex(bi);
  const bm=new T.MeshStandardMaterial({map:boards.texture,emissive:0xffffff,emissiveMap:boards.texture,roughness:.55,emissiveIntensity:.08});
  scene.add(new T.Mesh(bg,bm));S.signM.push(bm)
 }
 yield;const l=lenses(S,scene,D.sig.length*3+D.psg.length*2);
 let tick=-1,sx=-1e5,sz=-1e5;
 function update(t,F){
  const time=Math.floor(t*12);
  if(tick===time&&h(sx-F.x,sz-F.z)<4)return;
  tick=time;sx=F.x;sz=F.z;let n=0;
  const d=mobile?192:305;
  if(h(bx-sx,bz-sz)>12){
   bx=sx;bz=sz;
   for(const {mesh,all} of batches){
    let i=0;
    for(const m of all)if(h(m.elements[12]-sx,m.elements[14]-sz)<d+24)mesh.setMatrixAt(i++,m);
    mesh.count=i;mesh.instanceMatrix.needsUpdate=true;
   }
  }
  for(const g of emit){
   if((g.x-sx)**2+(g.z-sz)**2>d*d)continue;
   const q=g.walk?walkTime(g.a,t,g.gi):0,s=!g.walk?state(g.a,t,g.gi):q<=0?0:q>3||time%6<3?1:2;
   for(let k=0;k<g.bulbs.length;k++){
    l.o.setMatrixAt(n,g.bulbs[k]);l.a.setXYZW(n,g.walk?k?0:2:k,k===s?1:0,g.walk?k+1:0,0);n++
   }
  }
  l.o.count=n;l.a.needsUpdate=true;l.o.instanceMatrix.needsUpdate=true;
 }
 return S.signals={state,walkTime,update,cycles,headPoints,blocks};
}