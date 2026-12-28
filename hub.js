// 福井駅前。建物正面から見た右を u、手前を d とする。
import * as T from 'three'
import {SKY,SKYGL} from './wallm.js'
import {CITY,CITY_GL} from './optics.js'
import {cv,tex,mobile,ato} from './tex.js'

function panels(){
 const c=cv(2048,2048),g=c.getContext('2d'),map=ato(tex(c,true,false)),cache=new Map()
 let i=0,seed=421
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function cell(j,h,fn){
  const x=j%4*512,y=(j>>2)*h+(h===256?0:768)
  if(y+h>2048)throw Error('駅前の看板の枚数超過')
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,512,h);g.clip();fn();g.restore()
  return [[x+3,y+h-3],[x+509,y+h-3],[x+509,y+3],[x+3,y+3]].map(([u,v])=>[u/2048,1-v/2048])
 }
 function rect(x,y,w,h,b){g.fillStyle=b;g.fillRect(x,y,w,h)}
 function text(t,x,y,s,w,b,f='sans-serif'){
  g.fillStyle=b;g.textAlign='center';g.textBaseline='middle';g.font='700 '+s+'px '+f;g.fillText(t,x,y,w)
 }
 function label(t,b='#16314c',a='#fff',sub=''){
  if(!cache.has(t))cache.set(t,cell(i++,80,()=>{g.scale(1,80/96)
   rect(0,0,512,96,b);text(t,256,sub?36:50,sub?47:63,468,a)
   if(sub)text(sub,256,75,21,465,a)
  }))
  return cache.get(t)
 }
 const glass=Array.from({length:12},(_,j)=>cell(j,256,()=>{
  if(j===11){
   rect(0,0,512,256,'#144861')
   for(let i=0;i<22;i++){
    g.strokeStyle='#95c6b765';g.lineWidth=3;g.beginPath();g.arc(200,190,i*22,Math.PI,6.3);g.stroke()
   }
   g.fillStyle='#f4cc80';g.beginPath();g.ellipse(254,53,64,16,0,0,6.3);g.fill()
   g.save();g.translate(256,0);g.scale(4,1)
   for(let i=0;i<3;i++)text('福井駅'[i],0,97+i*46,46,58,'white')
   g.restore()
   text('F U K U I',256,231,20,272,'#e1d59c')
   return
  }
  const station=j===0,office=j===1,sky=j===2,menu=j%2===0
  const grad=g.createLinearGradient(0,0,0,256)
  ;(sky?['#133e40','#578c83','#1a4545']:office?['#152939','#628693','#1b313f']:['#271e19','#a57d52','#29231f']).forEach((k,t)=>grad.addColorStop(t/2,k))
  rect(0,0,512,256,grad)
  if(sky||office){
   for(let x=0;x<512;x+=24)rect(x,0,1,256,'#fff1')
   for(let y of [24,210])rect(0,y,512,6,'#071b2566')
   for(let k=0;k<16;k++)rect(rand()*512,100+rand()*80,12+rand()*80,132,'#00213127')
   for(let k=0;k<4;k++)rect(k*140,45,84,3,'#b5ebe054')
  }else{
   for(let k=-3;k<=3;k++){
    g.strokeStyle='#fff4cd';g.lineWidth=3;g.beginPath();g.moveTo(256+k*84,0);g.lineTo(256+k*69,64);g.stroke()
   }
   rect(0,63,512,17,'#3b2b1b')
   for(let x=0;x<512;x+=42)rect(x,69,8,4,'#fffcdd')
   if(station){
    for(let x=0;x<512;x+=64){
     rect(x,86,58,101,'#b5bbb4');rect(x+6,88,48,92,'#59656b')
     rect(x+7,112,44,10,'#a3d3e2');rect(x,145,20,52,'#272e33');rect(x,146,20,7,'#74d3ae')
     rect(x,174,20,23,'#9babb7')
    }
    rect(112,76,286,36,'#121f2f');text('↑   新幹線     ・     ハピラインふくい',255,95,17,270,'white')
   }else{
    for(let x=0;x<512;x+=83){
     rect(x,83,80,94,'#38251b')
     for(let y=106;y<180;y+=23){
      for(let a=x+4;a<x+72;a+=10)rect(a,y-rand()*6-9,8,12,'hsl('+Math.floor(rand()*54)+',51%,'+(34+rand()*50)+'%)')
      rect(x,y,78,3,'#f7cc83')
     }
    }
    rect(0,171,512,36,'#583623');rect(0,170,512,4,'#e5ca93')
    if(menu){rect(40,80,88,114,'#fff4dc');text(['福','井','の','味'].join(''),84,104,16,78,'#672514');rect(55,125,58,34,'#bb632d');rect(55,165,55,3,'#733627')}
    for(let x=35;x<512;x+=118){rect(x,16,2,55,'#513224');g.fillStyle='#ffdd90';g.beginPath();g.arc(x,73,12,0,6.29);g.fill()}
   }
  }
  const refl=g.createLinearGradient(0,0,110,220)
  refl.addColorStop(0,'#d3f2ff55');refl.addColorStop(.65,'#38658126');refl.addColorStop(1,'#12324268')
  rect(0,0,512,256,refl)
  for(let x=0;x<512;x+=90)rect(x,0,rand()*60,256,'#cae8ff17')
  rect(0,0,512,10,'#10212a88')
 }))
 return {map,label,glass}
}

export function station({S,EM,H,tree,inst,G,wx},{gbf,lin,quad,obox,blk,W3},E){
 const {map,label,glass}=panels();S.hubGlass=glass;
 EM.hub=new T.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,roughness:.32,vertexColors:true,emissiveIntensity:0})
 // 上の三段はガラス。視線方向に応じて町と空を映す。
 EM.hub.onBeforeCompile=s=>{
  Object.assign(s.uniforms,SKY,CITY,{hubDusk:S.WU.night})
  const vary='varying vec3 hubP,hubN;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhubP=position;hubN=normal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+vary+SKYGL+CITY_GL+'uniform float hubDusk;\n').replace('#include <opaque_fragment>',`
   if(vMapUv.y>.625){
    vec3 V=normalize(cameraPosition-hubP),N=normalize(hubN),R=reflect(-V,N);
    float edge=pow(1.-abs(dot(N,V)),3.);
    vec4 town=street(R,hubP,.6);
    vec3 sky=photo(R)*smoothstep(-.25,.25,R.y);
    vec3 reflection=mix(sky,town.rgb,town.a*(1.-smoothstep(58.,158.,distance(cameraPosition,hubP))));
    outgoingLight=mix(outgoingLight,reflection,(.24+.55*edge)*(1.-.6*hubDusk));
   }
   #include <opaque_fragment>`)
 }
 S.signM.push(EM.hub)
 EM.strip=new T.MeshBasicMaterial({vertexColors:true})
 const steel=lin(151,165,171),white=lin(230,233,230),ink=lin(38,48,54),wood=lin(152,94,55),gold=lin(255,225,167)
 const pools=[]
 function facade(x,z,n,m,Y=H(x,z)){
  const l=Math.hypot(n,m);n/=l;m/=l
  const p=(u,d)=>[x+m*u+n*d,z-n*u+m*d]
  function box(u,d,w,depth,b,t,col=steel,key='plain'){
   obox(gbf(key,x,z),...p(u,d),m,-n,w,depth,Y+b,Y+t,col,1,key==='hedge'?1.6:0)
  }
  function panel(u,d,w,b,t,uv,color=W3){
   const [a,c]=p(u-w/2,d),[e,f]=p(u+w/2,d)
   quad(gbf('hub',x,z),[[a,Y+b,c],[e,Y+b,f],[e,Y+t,f],[a,Y+t,c]],color,uv)
  }
  function sign(u,d,w,b,h,...args){
   box(u,d-.075,w+.08,.13,b-.04,b+h+.04,ink)
   panel(u,d,w,b,b+h,label(...args))
  }
  function glazing(w,b,t,num,j,d=.22){
   for(let i=0;i<num;i++){
    const a=w*((i+.5)/num-.5)
    panel(a,d,w/num,b,t,glass[j<3?j:3+(j+i)%8])
    if(j===0)box(a,d+.04,.052,.09,b,t,steel)
   }
   for(let i=0;i<=num;i++)box(w*(i/num-.5),d+.06,.11,.15,b,t,j===2?lin(106,152,146):ink)
   for(let k of [b,t-.09])box(0,d+.04,w,.13,k,k+.09,steel)
  }
  function shop(w,j,name,bg,fg,sub,h=4.3){
   box(0,.05,w,.23,-.7,h,ink)
   glazing(w-.25,-.22,h-1.15,Math.ceil(w/5.6),j)
   box(0,.31,w,.14,.15,.28,steel)
   box(0,.7,w+.08,1.46,h-.25,h,ink)
   box(0,1.33,w-.2,.08,h-.285,h-.245,gold,'strip')
   sign(0,.39,w-.23,h-1.21,.93,name,bg,fg,sub)
   for(let u of [-1,1])box(u*(w/2-.11),.31,.22,.42,-.55,h,wood)
   pools.push([...p(0,1.7),4])
  }
  return {p,box,panel,sign,glazing,shop}
 }
 const at=s=>{let q=E.wp.at(E.N+s);return facade(q.x,q.z,...q.n,E.y)}
 function gate({box,panel,sign,glazing,p},west){
  const w=west?18:13
  box(0,.1,w,.42,-.65,5.52,ink)
  glazing(w,-.35,3.33,west?6:4,0,.34)
  for(let u of [-1,1]){
   box(w*.5*u,.4,.43,.88,-.42,5.58,white)
   sign(w*.32*u,.53,w*.25,3.6,.82,u<0?'↑ 新幹線':'↑ ハピラインふくい','#173a61','#fff',u<0?'SHINKANSEN':'HAPI-LINE FUKUI')
  }
  sign(0,.54,w*.37,3.52,1,'福井駅  '+(west?'西口':'東口'),'#f2f4f1','#1a354b',west?'FUKUI STATION   West Exit':'FUKUI STATION   East Exit')
  for(let h of [1.14,1.25,3.2])box(0,.45,w,.04,h,h+.04,h===1.14?lin(60,136,197):white)
  box(0,1.84,w+.4,3.95,4.7,5.27,white)
  for(let u=-w/2;u<=w/2+.01;u+=w/12){
   box(u,2.07,.105,3.65,4.51,4.73,steel)
   box(u,1.89,.065,2.34,4.48,4.52,W3,'strip')
  }
  for(let i=0;i<4;i++)box(0,3.845,w+.35,.08,4.78+i*.135,4.82+i*.135,steel)
  for(let u=-5;u<=5;u+=5)pools.push([...p(u,3),5.2])
 }
 gate(at(90.2),true)
 const east=E.ep.at(E.ep.k[3]-7.4)
 gate(facade(east.x+15.12,east.z+8.4,...east.n,E.ey),false)
 at(104.9).shop(10.7,4,'くるふ福井駅','#4f3540','#ffdfac','CURU-F   FUKUI')
 at(115.2).shop(9.7,6,'福井みやげ','#284447','#fff0cc','FUKUI  GIFTS')
 at(125).shop(9.5,3,'越前そば','#683126','#fff4cd','SOBA')
 at(79.2).shop(3.8,8,'駅 弁','#8d2721','#fff')
 for(let [d,name,bg] of [[20,'観光案内所','#165362'],[31,'越前の味','#503529']]){
  let q=E.ep.at(E.ep.k[3]-d);facade(q.x+15.12,q.z+8.4,...q.n,E.ey).shop(10.8,6,name,bg,'white')
 }
 for(const s of [18,73,106,128,152]){
  const {box,glazing}=at(s),h=s<120?24:25.5,b=s<80?.02:5.4
  glazing(8,b,h,4,2,3.84)
  for(let i=0;i<10;i++)box(0,3.91,8.06,.1,b+(h-b)*i/10,b+(h-b)*i/10+.052,steel)
  box(0,4.2,8.8,.1,h-.12,h,gold,'strip')
 }
 for(let [s,w] of [[81,4],[101,4],[118,10],[141,13]]){
  const {box}=at(s)
  for(let b of [7.2,12.4])for(let u=-w/2;u<=w/2;u+=1.5)box(u,.115,.064,.09,b,b+1.25,steel)
 }
 // 駅前の街区
 function edge(x,z,a,b){
  const w=Math.hypot(a-x,b-z)
  return {...facade((x+a)/2,(z+b)/2,b-z,x-a),w}
 }
 function row(f,shops){
  const {w,box,p}=f,dx=p(0,1)[0]-p(0,0)[0],dz=p(0,1)[1]-p(0,0)[1]
  shops.forEach(([name,bg,sub],i)=>facade(...p(w*((i+.5)/shops.length-.5),0),dx,dz).shop(w/shops.length,3+i,name,bg,'#fff8e4',sub))
  box(0,.6,w,.94,4.28,4.44,steel)
  for(let i=0;i<=w/1.6;i++)box(-w/2+i*1.6,.35,.07,.65,4.5,5.2,ink)
 }
 {
  const f=edge(-168.5,9.8,-186.1,32.4)
  row(f,[['福井の地酒','#28333a','SAKE'],['福井屋台村','#9b3522','FOOD HALL'],['越前海鮮','#153954','FRESH FISH']])
  f.glazing(f.w,4.45,13.9,9,1,.14)
  for(let i=0;i<=42;i++)f.box(f.w*(i/42-.5),.42,i%3?.105:.28,.55,4.4,14.25,wood)
  f.box(0,.25,f.w,.54,14,15.36,ink)
  f.sign(0,.82,12,6.6,3.1,'M I N I É','#233439','#fff0ce','FUKUMACHI  BLOCK')
  f.sign(5,.61,15,14.05,1.23,'F U K U M A C H I    B L O C K','#202b31')
 }
 for(const f of [edge(-189.4,-21.9,-150.9,-21.1),edge(-150.9,-21.1,-146.8,-15.2),edge(-146.8,-15.2,-161.5,1.4)]){
  row(f,f.w>30?[['越前料理','#503429'],['焼 き 鳥','#8d281b'],['珈琲と洋菓子','#143937'],['福井名産','#373641']]:f.w>12?[['食 事 処','#4c302a'],['駅前酒場','#8c291e']]:[['加藤ビル','#563a35']])
  for(let h of [4.5,8.1,11.7,15.3,18.9])f.box(0,.13,f.w,.34,h,h+.13,steel)
  for(let i=0;i<Math.round(f.w/2);i++)f.box(f.w*(i/Math.round(f.w/2)-.5),.1,.075,.19,4.5,22.4,ink)
  if(f.w<10)f.sign(0,.55,6.7,19.9,1.8,'加 藤 ビ ル','#683f32')
 }
 row(edge(-161.8,1.9,-167.9,9.5),[['サイゼリヤ','#156141','Saizeriya']])
 for(const f of [edge(-191,-22,-197,2),edge(-197,2,-203,30),edge(-219,-22,-191,-22)]){
  for(let i=0;i<=8;i++)f.box(f.w*(i/8-.5),.31,.35,.8,13.7,101.8,white)
  for(let j=0;j<=4;j++)f.box(0,.3,f.w,.6,13.6+j*3.5,14+j*3.5,steel)
  f.box(0,.14,f.w,.4,12,13.7,ink)
  f.sign(0,.56,14,12.08,1.42,'C O U R T Y A R D','#232930')
 }
 const pl=edge(-112.7,-68.1,-122.5,-68.2)
 pl.sign(0,.39,9.8,23,2.1,'福井プラザホテル','#203447')
 pl.shop(9,1,'PLAZA HOTEL','#283137')
 // ハピテラス
 {
  const f=facade(-123.25,52.84,.282,-.96,H(-125,61))
  f.glazing(40,0,4.48,12,0,.26)
  for(let i=-10;i<=10;i++)f.box(i*2,.34,.086,.25,0,13.1,steel)
  for(let i=0;i<=4;i++)f.box(0,.42,40,.12,4.36+i*2.15,4.45+i*2.15,steel)
  f.sign(-5,.6,10,3.22,1.06,'ハピリン','#163c49','#fff','HAPPIRING')
  f.sign(11,.64,10,6.4,3.5,'星空の旅','#16356a','#fff4cb','セーレンプラネット    5F')
  f.box(0,1.6,40,3,4.56,4.76,ink)
  for(let i=-4;i<=4;i++){
   f.box(i*4.1,1.57,3.9,.16,4.52,4.56,gold,'strip')
   pools.push([...f.p(i*4.1,2.4),4])
  }
 }
 // 駅前広場の自立式案内板。両面
 function guide(x,z,n,m,title,sub,info,small=false){
  const w=small?1.05:2.05,h=small?2.82:3.14
  const b=facade(x,z,n,m)
  b.box(0,0,w,.29,-.2,h,ink)
  b.box(0,0,w+.14,.44,0,.16,steel)
  b.box(0,0,w+.08,.4,h-.08,h,gold,'strip')
  for(let side of [-1,1]){
   const f=facade(x,z,n*side,m*side)
   f.panel(0,.16,w-.07,h-.75,h-.12,label(title,'#085188','#fff',sub))
   if(small){
    for(let i=0;i<15;i++)f.box(0,.16,w*.83,.02,.55+.094*i,.625+.094*i,i%3?white:steel)
   }else{
    f.panel(0,.16,w-.18,.74,h-.83,glass[11])
    f.panel(0,.16,w-.09,.26,.68,label(info,'#f3ecdb','#1b323b'))
   }
  }
  blk(b.p(-w/2,0),b.p(w/2,0));pools.push([x,z,2.4])
 }
 guide(-49,-18,-.91,-.42,'福井駅  西口','FUKUI STATION','恐竜広場 ・ 福井鉄道')
 guide(-83,-13,.96,.28,'のりば案内','BUS  /  TRAM','バス ・ 路面電車')
 guide(21,51,.9,.5,'福井駅  東口','FUKUI STATION','えちぜん鉄道')
 guide(-119,-15,.62,-.77,'福井駅','FUKUI','福井鉄道')
 guide(-112.9,-10.7,.7,.7,'福井鉄道','TRAM','',true)
 ;[[-117.7,15.4],[-103,6.1],[-81.1,24],[-88,36.7]].forEach(([x,z],i)=>guide(x,z,x+99.5,z-21.9,(i+1)+' 番','BUS','',true))
 for(let [x,z] of [[-126,4],[-130,9]]){
  const f=facade(x,z,.77,.63)
  f.box(0,0,4,.08,.82,.9,steel)
  for(let i=-2;i<=2;i++)f.box(i,0,.075,.08,0,.9,steel)
 }
 // 低い縁石、腰掛けと植栽
 const ms=[],colors=[]
 function shrub(x,z,i,y=.33){
  const a=.28+.067*Math.sin(i*55)
  ms.push(new T.Matrix4().makeRotationY(i*2.4).scale(new T.Vector3(.42,a,.42)).setPosition(x,H(x,z)+y-a*1.12,z))
  colors.push(new T.Color().setHSL(.226+.04*Math.sin(i),.53,.3+.075*Math.cos(i*3.3)))
 }
 for(let i=0;i<62;i++){
  const a=i*Math.PI/31
  shrub(-99.5+Math.cos(a)*8,21.9+Math.sin(a)*4.84,i,.25)
 }
 for(let [x,z,n,m,len] of [[-71.5,-16.5,.5,-.86,5],[-58,-36.1,-.5,.86,5],[-84.5,-34.7,.87,.5,4],[-43.4,-34,.87,.5,4],[20,59,.85,.5,5],[-101,-20,.88,.5,4]]){
  const {box,p}=facade(x,z,n,m)
  box(0,0,len,1.48,-.4,.32,steel)
  box(0,0,len+.09,1.57,.32,.42,white)
  box(0,0,len-.31,1.22,.42,.57,lin(58,86,33),'hedge')
  for(let j=0;j<len*2;j++)shrub(...p((j+.5)/2-len/2,Math.sin(j)*.23),j,.5)
  for(let j=-1;j<=1;j+=2)box(j,1,.12,.5,-.04,.38,ink)
  for(let j=0;j<5;j++)box(0,.82+j*.1,2.45,.086,.39,.46,wood)
  blk(p(-len/2,0),p(len/2,0))
  pools.push([...p(len/2-.4,.3),3])
 }
 inst(tree.leaf,new T.MeshStandardMaterial({map:G.leaf,vertexColors:true,alphaTest:.45,side:T.DoubleSide,roughness:.9}),ms,colors,!mobile,145)
 // 駅前通り。歩道側の庇、店先と低層階の額縁
 for(const [a,b,c,d,name,sub] of [
  [-182.2,-69.8,-190.7,-69.9,'ヤマシタカメラ','CAMERA'],
  [-169.8,-69.7,-182.2,-69.7,'',''],
  [-215.8,-71.3,-236,-71.2,'システム大手ビル','OTE'],
  [-242.9,-71.4,-257.5,-71.3,'',''],
  [-240.6,-23.4,-219.3,-22.2,'K u m o','ROOF TOP PARK'],
  [-299.7,-18.8,-240.6,-23.4,'FUKUMACHI  BLOCK','CENTRAL']
 ]){
  const f=edge(a,b,c,d),{w,box,sign}=f
  f.glazing(w,-.05,3.54,Math.round(w/4),w>10?1:6)
  for(let i=0;i<=w/4;i++)box(i*4-w/2,.4,.37,.62,-.15,4.8,steel)
  box(0,.63,w,1.52,3.5,3.78,ink)
  box(0,.73,w-1,.14,3.46,3.51,gold,'strip')
  box(0,.16,w,.4,3.77,5.13,ink)
  if(name)sign(0,.48,Math.min(12,w*.91),3.84,1.18,name,'#28363b','#ffefd3',sub)
  for(let i=0;i<w-3;i+=4)box(i-w/2+2.25,.37,3.48,.55,5.15,5.24,white)
 }
 // 街路灯に吊った観光フラッグ
 for(const [x,z,v] of [[-245.93,-36.07,-1],[-278.91,-36.95,-1],[-311.9,-37.84,-1],[-242.43,-61.89,1],[-275.42,-62.77,1],[-308.41,-63.65,1],[-209.48,-61.08,1],[-146.92,-33.94,-1],[-179.89,-34.47,-1],[-186.78,-60.69,1]]){
  const f=facade(x,z,1,0)
  for(let h of [3.95,5.66])f.box(-v*.46,0,1.05,.07,h,h+.053,ink)
  for(let side of [-1,1])facade(x,z,side,0).panel(-v*.49*side,.035,.79,4,5.65,glass[11])
 }
 // タクシーはロータリー内側の待機スペースに限る
 S.taxi=[]
 for(let i=0;i<2;i++){
  const x=-54.2-i*5.65,z=-29.5-i*3.05,r=Math.atan2(.88,.475)
  S.taxi.push({k:i?'prius':'crown',x,z,r,y:H(x,z)+.05,c:i?'#edece6':'#111420'})
  const f=facade(x,z,-.475,.88)
  for(let t of [-1,1])blk(f.p(-2.29,t*.86),f.p(2.29,t*.86))
  f.box(0,0,.32,.1,1.51,1.64,gold,'strip')
  f.box(0,1.23,5.5,.09,.057,.063,white)
 }
 // 乗車列の小屋根、化粧梁、誘導サイン
 function shelter(f,w,y,words,sub){
  f.box(0,0,w,2.8,y,y+.22,white)
  f.box(0,1.38,w,.12,y-.1,y+.12,steel)
  f.box(0,.84,w-.3,.1,y-.078,y-.038,gold,'strip')
  for(let i=-1;i<=1;i++){
   const u=i*(w*.5-.4)
   f.box(u,-.65,.18,.18,-.23,y,white)
   f.box(u,-.65,.26,.26,-.23,.53,steel)
   f.box(u,0,.15,2.72,y-.14,y,steel)
   blk(f.p(u-.06,-.65),f.p(u+.06,-.65))
   pools.push([...f.p(u,.38),4.4])
  }
  for(let u of [-1,1])f.box(u*1.72,.67,.048,.05,y-.42,y,ink)
  f.sign(0,.8,4.24,y-.94,.62,words,'#123351','#fff',sub)
 }
 shelter(facade(-56.2,-23.1,.475,-.88),10,3.72,'タクシーのりば','TAXI')
 shelter(facade(-110.7,-7.8,.78,.63),6.2,3.47,'福井駅   福井鉄道','FUKUI RAILWAY')
 // 舗装上の縁取りと明かり
 for(let [x,z,n,m,len] of [[-68,-11,-.48,.87,9],[-80.4,-17.7,-.48,.87,4],[-55,-19,.48,-.87,8]]){
  const f=facade(x,z,n,m)
  for(let i=0;i<=len;i+=2){
   let u=i-len/2
   f.box(u,0,.082,.082,0,.84,steel)
   f.box(u,0,.091,.091,.73,.8,gold,'strip')
   if(i+2<=len)for(let k=0;k<10;k++){
    
    const j0=.67-.23*Math.sin(k*Math.PI/10),j1=.67-.23*Math.sin((k+1)*Math.PI/10)
    const [a,c]=f.p(u+.2*k,0),[b,d]=f.p(u+.2*k+.2,0)
    const v=H(x,z)
    quad(gbf('plain',x,z),[[a,v+j0,c],[b,v+j1,d],[b,v+j1+.023,d],[a,v+j0+.023,c]],steel,[[0,0],[1,0],[1,1],[0,1]])
   }
  }
 }
 // 歩行者用の短い往復路。ゲーム側で全区間の安全を確認して使う。
 S.plazaWalk=[[-39,-16,-52,-23],[-49,-13,-61,-20],[-58,-21,-70,-28],[-58,-19,-64,-10],[-79,-24,-75,-32],[-60,-8,-51,-20],[-57,-17,-67,-22],[-78,-22,-67,-16],[-72,-54,-78,-47],[-40,-59,-33,-48],[17,44,24,31],[-140,44,-108,53]]
 // 恐竜の広場の植え込み、地面を照らす短い灯柱
 for(let [x,z] of [[-67.3,-48.7],[-54.5,-51.4],[-50,-66],[-42,-60],[-84,-28],[-81,-32],[-59,-11],[-77,-19]]){
  const f=facade(x,z,0,1)
  f.box(0,0,.24,.24,0,.55,ink)
  f.box(0,0,.21,.21,.55,.79,gold,'strip')
  f.box(0,0,.23,.23,.79,.84,ink)
  pools.push([x,z,4])
 }
 // 西口の塔の横目地と駅名下の連窓
 const center=at(91)
 center.box(0,.11,16.1,.17,12.4,13.65,ink)
 for(let u=-8;u<=8;u+=1.6)center.box(u,.23,.065,.09,12.4,13.65,steel)
 center.box(0,.32,16.6,.65,12.18,12.39,white)
 center.box(0,.28,18.2,.61,17.37,17.57,white)
 for(let i=0;i<12;i++)pools.push([...at(78+i*4.1).p(0,5.3),6])
 // 点字ブロックは地形に沿わせて道路や線路の手前で止める
 const tile=cv(128,128),tg=tile.getContext('2d')
 tg.fillStyle='#bd8624';tg.fillRect(0,0,128,128);tg.fillStyle='#e1af41';tg.fillRect(2,2,124,124)
 for(let i=8;i<=108;i+=30){
  tg.fillStyle='#ac7624';tg.fillRect(i+2,10,15,111);tg.fillStyle='#fdda70';tg.fillRect(i,8,14,108)
 }
 EM.braille=wx(new T.MeshStandardMaterial({map:tex(tile),roughness:.82,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),.36,.6)
 function strip([x,z],[X,Z]){
  const len=Math.hypot(X-x,Z-z),N=Math.ceil(len/.7),u=(X-x)/len,v=(Z-z)/len
  const p=(i,j)=>{const a=x+u*i*len/N-v*j,b=z+v*i*len/N+u*j;return [a,H(a,b)+.049,b]}
  const g=gbf('braille',x,z)
  for(let i=0;i<N;i++){
   const a=i*len/N/.34,b=(i+1)*len/N/.34
   quad(g,[p(i,-.17),p(i,.17),p(i+1,.17),p(i+1,-.17)],W3,[[0,a],[1,a],[1,b],[0,b]])
  }
 }
 for(let path of [[at(90.2).p(0,.6),[-59,-23.6],[-75,-32.8]], [[-59,-23.6],[-65,-13.2]], [[-75,-32.8],[-80,-24],[-75,-21]],[[14,46.1],[23,51],[29,40]],[[23,51],[17,62]]]){
  for(let i=1;i<path.length;i++)strip(path[i-1],path[i])
 }
 // 暖色の照明を床へ落とす。夜だけ濃くなる共通の光量図。
 const g=S.hubLight.image.getContext('2d')
 g.globalCompositeOperation='lighter'
 for(let [x,z,r] of pools){
  const u=(x+192)*4,v=(z+96)*4
  const gr=g.createRadialGradient(u,v,0,u,v,r*4)
  gr.addColorStop(0,'#ffd28a');gr.addColorStop(.5,'#6d4825');gr.addColorStop(1,'#000000')
  g.fillStyle=gr;g.fillRect(u-r*4,v-r*4,r*8,r*8)
 }
 S.hubLight.needsUpdate=true
}