import * as T from 'three';import {own} from './jinja.js';import {ato} from './tex.js';
// 現地の建物輪郭に合わせた局所座標。正面は +v。
export function heritage({S,H,lin,roadD,inst,EM,bark},{gbf,obox,quad,blk},walks){
 const clay=lin(65,67,66),wood=lin(89,58,38),cedar=lin(152,106,68),paper=lin(230,225,206),dark=lin(44,38,32),stone=lin(153,149,139),jade=lin(157,191,161),glass=lin(51,68,66),white=lin(248,245,228);
 let seed=1263;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function local(x,z,a=0,y=H(x,z)){
  const c=Math.cos(a),s=Math.sin(a),pt=(u,v)=>[x+u*c-v*s,z+u*s+v*c],p=(u,v,h)=>{const [X,Z]=pt(u,v);return [X,y+h,Z]};
  const B=(u,v,w,d,h,t,C)=>obox(gbf('plain',x,z),...pt(u,v),c,s,w,d,y+h,y+t,C,1);
  function Q(arr,C,tile=false,w=1,d=1){quad(gbf(tile?'tile':'plain',x,z),arr.map(v=>p(...v)),C,[[0,0],[w,0],[w,d],[0,d]])}
  function roof(u,v,w,d,h,r,k=.28,C=clay,tile=true){
   let l=u-w/2,b=u+w/2,m=Math.min(w*.46,d*k);
   B(u,v,w,d,h-.18,h,C);
   for(let i of [-1,1]){
    Q([[l,v+i*d/2,h],[b,v+i*d/2,h],[b-m,v,h+r],[l+m,v,h+r]],C,tile,w/2,d/4);
    const e=i<0?l:b;
    Q([[e,v-d/2,h],[e,v+d/2,h],[e-i*m,v,h+r]],C,tile,d/2,d/4);
    B(u,v+i*(d/2-.07),w,.14,h-.29,h-.15,wood)
   }
   B(u,v,w-2*m+.5,.32,h+r-.04,h+r+.24,C)
  }
  function facade(w,d,h,front=0,u=0){
   B(u,front-d/2,w,d,-1.8,h,paper);
   const n=Math.ceil(w/.94);
   for(let j=0;j<n;j+=2)B(u-w/2+(j+.5)*w/n,front+.18,w/n-.12,.052,.74,2.43,paper);
   B(u,front+.07,w,.15,.6,h-.32,glass);
   for(let i=0,n=Math.ceil(w/.94);i<=n;i++)B(u-w/2+i*w/n,front+.19,i%2?.055:.135,.19,.21,h,wood);
   for(let t of [.4,.69,2.42,h-.26])B(u,front+.19,w,.22,t,t+.11,wood);
   B(u,front+.46,w+.4,1.18,.19,.42,cedar)
  }
  return {B,Q,roof,pt,facade,y}
 }
 // お堀の輪郭から石垣を一段ずつ積む
 for(const [id,first,last] of [[0,10,25],[1,12,32]]){
  const {p,y}=S.water[id];
  for(let i=first;i<last;i++){
   const [x,z]=p[i],[ex,ez]=p[i+1],w=Math.hypot(ex-x,ez-z),a=Math.atan2(ez-z,ex-x);
   const {B,pt}=local(x,z,a,y),h=Math.max(4.1,H(...pt(w/2,-2))-y+.7);
   B(w/2,-.25,w,1.1,-.7,h-.06,clay);
   for(let j=0,n=Math.ceil(h/.52);j<n;j++){
    let u=0;while(u<w-.01){let l=Math.min(w-u,.6+rand()*.89),b=88+rand()*54;B(u+l/2,.25+(1-j/n)*1.22,l-.009,.8+rand()*.13,j?h*j/n:-.55,h*(j+1)/n-.014,lin(b,b+2,b-1));u+=l}
   }
   B(w/2,-.42,w,2.1,h-.03,h+.1,lin(101,113,60));blk(pt(0,.2),pt(w,.2))
  }
 }
 // 御本城橋と御廊下橋
 {
 const {B}=local(-183.85,-213.7,1.501,S.floor(-183.85,-213.7));
 for(const s of [-1,1]){
  B(0,s*5.35,38.8,.7,-.9,.07,stone);
  for(let i=-19;i<=19;i+=1){
   B(i,5.35*s,.115,.14,0,1.02,wood);
   if(i%6===0){B(i,s*5.35,.28,.28,0,1.31,cedar);B(i,s*5.35,.31,.31,1.31,1.46,dark)}
  }
  for(let h of [.22,.7,1.02])B(0,s*5.35,38.5,.2,h,h+.13,cedar);
  for(let u of [-10,10])B(u,s*4.8,2.2,1.4,-5,-.44,stone)
 }}
 {
 const {B,roof,pt}=local(-279.4,-342.7,-.046,S.floor(-279.4,-342.7));
 roof(0,0,14,5.6,3.55,1.48,.04);
 for(let s of [-1,1]){
  B(0,s*1.88,13.2,.2,-3,1.02,wood);blk(pt(-6.6,s*1.88),pt(6.6,s*1.88));
  for(let i=-6;i<=6;i+=2){B(i,s*1.88,.21,.24,-3,3.55,cedar);B(i,0,.19,4.75,3,3.25,wood)}
  for(let h of [1,2.7])B(0,s*1.88,13.3,.3,h,h+.16,cedar)
 }}
 function gate(x,z,a,w,h){
  const {B,roof,pt}=local(x,z,a);
  for(let s of [-1,1]){
   B(s*(w/4+.9),0,w/2-1.8,4,-1,h,wood);
   for(let i=0;i<7;i++)B(s*(1.93+i*(w/2-1.93)/7),2.06,.38,.16,0,h,cedar);
   for(let k of [1.9,w/2-.3])B(k*s,2.14,.39,.45,-1,h,wood);
   blk(pt(s*1.8,2),pt(s*w/2,2));
   for(let i=-3;i<=3;i++)B(w*.28*s+i*.23,2.54,.107,.1,h+.68,h+1.87,dark)
  }
  B(0,0,w,5,h,h+2.64,white);B(0,0,w+.65,6,h-.34,h,wood);
  roof(0,0,w+2.4,7,h+2.71,2.16,.07);roof(0,2.8,w+1,2,h+.07,.33,.1)
 }
 gate(-253.7,-345.6,1.54,11.2,4.32);gate(-79,-737,0,8.4,3.58);
 // 池に向いた数寄屋。張り出し部分と奥の棟を分離
 for(let [x,z,w,d,h,r] of [[103.3,-705.7,17.6,10.9,3.22,2.84],[107.6,-724.3,19.6,5.4,2.96,1.97],[111.2,-695.7,8,8.4,3,2.4]]){
  const {facade,roof,B}=local(x,z,Math.PI/2,Math.max(5.09,H(x,z)-.15));facade(w,d,h);
  roof(0,-d/2,w+3.5,d+3.5,h,r,.42,lin(92,87,77),false);
  for(let i=-w/2;i<=w/2;i+=1.92)B(i,1,.11,.15,-1,h,wood)
 }
 const rocks=[],hues=[];
 for(const [x,z] of S.water[2].p){
  if(x>100)continue;
  for(let i=0;i<3;i++){
   const size=.32+rand()*.79;
   rocks.push(new T.Matrix4().makeRotationY(rand()*6).scale(new T.Vector3(size,size*.72,size*.74)).setPosition(x+rand()*2-1,7.31,z+rand()-.5));hues.push(new T.Color().setScalar(.11+rand()*.14))
  }
 }
 inst(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({roughness:.96}),rocks,hues,true,245);
 const gardenTrees=[],shrub=[],green=[];
 for(const [x,z] of [[50,-714],[54,-720],[60,-723],[68,-727],[74,-731],[82,-731],[90,-732],[97,-735],[55,-695],[67,-679],[78,-678],[87,-677],[98,-678],[111,-677],[125,-683],[125,-693],[127,-709],[129,-721]]){

  const sc=(7+rand()*7)/S.TK[0].h;
  gardenTrees.push(new T.Matrix4().makeRotationY(rand()*6).scale(new T.Vector3(sc*1.25,sc,sc*1.25)).setPosition(x,H(x,z),z))
 }
 const t=S.TK[0];inst(t.trunk,bark,gardenTrees,null,true,410);inst(t.leaf,t.m,gardenTrees,null,true,440);
 for(const [x,z] of S.water[2].p)if(x<102){
  const a=Math.atan2(z+705,x-84);
  for(let i=0;i<3;i++){
   const X=x+Math.cos(a)*(1.1+i)+rand(),Z=z+Math.sin(a)*(1.1+i)+rand(),r=.68+rand();
   shrub.push(new T.Matrix4().makeScale(r,.48+rand()*.88,r).setPosition(X,H(X,Z),Z));
   green.push(new T.Color().setHSL(.21+rand()*.09,.36,.24+rand()*.21))
  }
 }
 inst(new T.IcosahedronGeometry(1,1),EM.hedge,shrub,green,true,270);
 // グリフィス記念館の下見板、透かし格子、張り出しベランダ
 {
 const {B,roof,Q,pt:ptG}=local(-854.6,-84.5,.451);
 B(0,-1,9,8,-.8,7.6,jade);for(let v of [-5,3])blk(ptG(-4.5,v),ptG(4.5,v));for(let u of [-4.5,4.5])blk(ptG(u,-5),ptG(u,3));roof(0,-1,10,9,7.72,1.72,.43);
 for(let i=0;i<39;i++)B(0,-1,9.08,8.1,i*.19,i*.19+.029,lin(127,163,137));
 for(let h of [.54,4.05]){
  B(-1.27,3.9,6.6,2,h-.24,h,white);
  for(let u of [-4.43,-2.31,-.15,1.96]){
   B(u,4.76,.17,.17,h,h+3.47,jade);B(u,4.76,.28,.28,h+3.08,h+3.38,white)
  }
  for(let u of [-3.3,-1.25,.87,3.14]){
   B(u,3.1,1.44,.15,h+.2,h+2.77,white);B(u,3.21,1.21,.12,h+.27,h+2.64,glass);
   for(let s of [-1,1])B(u+s*.81,3.18,.35,.16,h+.27,h+2.64,jade);
   B(u,3.33,.06,.08,h+.27,h+2.64,white);B(u,3.33,1.2,.08,h+1.5,h+1.56,white)
  }
  for(let s of [-1,1])for(let v of [-3.4,-1,.9]){
   B(4.57*s,v,.11,1.48,h+.54,h+2.85,white);B(4.65*s,v,.12,1.33,h+.65,h+2.74,jade);
   for(let k=0;k<15;k++)B(4.74*s,v,.05,1.33,h+.65+k*.135,h+.68+k*.135,lin(123,151,122))
  }
  for(let u of [-4.4,-.13])for(let i=0;i<5;i++)for(let j=0;j<7;j++)for(let s of [-1,1]){
   const l=u+i*.4,t=h+.08+j*.45;
   Q([[l,4.79,t],[l+.04,4.79,t],[l+.44,4.79,t+.45*s],[l+.4,4.79,t+.45*s]],white)
  }
 }
 B(-1.27,4.78,6.6,.13,5,5.13,jade);roof(-1.27,4.12,7.15,2.32,7.55,.96,.38);
 for(let i=0;i<4;i++)B(-1.25,5.14+.32*i,2.1,.34,-.5,.42-i*.115,stone)
 }
 // 足羽神社の拝殿、社務所、参道
 {
 const {B,roof,facade}=local(-1267.4,416.5,-1.57);
 facade(15.8,9.3,4.78);roof(0,-4.6,19,13,4.91,4.25,.23);
 roof(0,1.6,7.1,5.6,4.04,1.63,.06);
 for(let s of [-1,1])for(let i=0;i<4;i++)B(s*(2.72+1.52*i),.8,.32,.32,-1,4.63,wood);
 B(0,2.7,5.7,.27,3.01,3.29,cedar);
 for(let i=-3;i<=3;i++)B(i*.67,2.76,.13,.08,2.63,3.05,white);
 for(let j=0;j<4;j++)B(0,1.3+j*.4,6,.45,-.9,.39-j*.11,stone);
 const q=local(-1248,407);q.facade(38,11,4.85);q.roof(0,-5.5,40,13,5.05,3.4,.38);
 }
 function lantern(x,z){
  const {B,roof}=local(x,z);B(0,0,.72,.72,-.48,.28,stone);B(0,0,.22,.22,.28,1.32,stone);B(0,0,.74,.74,1.32,1.49,stone);B(0,0,.44,.44,1.49,1.96,dark);
  for(let i of [-1,1])for(let j of [-1,1])B(i*.24,j*.24,.1,.1,1.47,2,stone);
  roof(0,0,1,1,2,.28,.5,stone,false)
 }
 for(let [x,z] of [[-1259,412],[-1259,421],[-1244,431],[-1244,441],[66,-690],[90,-725],[-347,199],[-349,214]])lantern(x,z);

 // しだれ桜。季節材質に連動する細い垂れ枝
 {
  const t=S.TK[1],x=-1252,z=427,y=H(x,z),mat=new T.Matrix4().makeScale(14/t.h,11/t.h,14/t.h).setPosition(x,y,z);
  if(t.trunk)inst(t.trunk,bark,[mat],null,true,400);
  inst(t.leaf,t.m,[mat],[new T.Color(.92,.83,.84)],true,400);
  const drops=[],tints=[];
  for(let i=0;i<140;i++){
   const a=i*2.39996,r=3.1+rand()*3.3,h=2+rand()*4;
   drops.push(new T.Matrix4().makeRotationY(a).scale(new T.Vector3(.38,h,.43)).setPosition(x+r*Math.cos(a),y+7.1-h*.5,z+r*Math.sin(a)));
   tints.push(new T.Color(.92,.74+rand()*.2,.83))
  }
  const curtain=new T.PlaneGeometry(2,1);curtain.setAttribute('color',new T.Float32BufferAttribute(Array(12).fill(1),3));inst(curtain,t.m,drops,tints,true,260);
  for(let i=0;i<10;i++){const a=i*.6283,b=local(x+4*Math.cos(a),z+4*Math.sin(a));b.B(0,0,.1,.1,-.2,5.4,cedar)}
 }
 // 館名、園名。表面だけに文字を描き、裏面には台板を残す。
 const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=2048;
 const ctx=atlas.getContext('2d'),tex=ato(new T.CanvasTexture(atlas));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 EM.place=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.68,emissiveMap:tex,emissive:0x222222});
 let slot=0;
 function label(q,name,w,h,u,v,y,C='#33443c'){
  const i=slot++,a=i%4*512,b=Math.floor(i/4)*96;
  ctx.fillStyle=C;ctx.fillRect(a,b,512,96);ctx.fillStyle='#faf5e4';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 58px serif';ctx.fillText(name,a+256,b+49,476);
  const l=q.pt(u-w/2,v),r=q.pt(u+w/2,v),Y=q.y+y;
  const x0=(a+3)/2048,x1=(a+509)/2048,y0=1-(b+93)/2048,y1=1-(b+3)/2048;
  quad(gbf('place',...l),[[l[0],Y,l[1]],[r[0],Y,r[1]],[r[0],Y+h,r[1]],[l[0],Y+h,l[1]]],white,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])
 }
 for(const [x,z,a,w,name,tone] of [[-751,-1799.6,-.036,55,'福井県立美術館',lin(170,141,119)],[-96,-2288.6,-.104,36,'福井県立歴史博物館',lin(177,177,158)]]){
  const q=local(x,z,a),{B}=q;
  B(0,.52,w,1.3,-1,5.8,glass);
  for(let i=-1;i<=1;i+=.0625)B(i*w*.494,1.29,.095,.16,.02,5.7,dark);
  for(let i=-4;i<=4;i++)B(i*w/9,1.69,.62,1.6,-.6,8.1,tone);
  B(0,1.36,w+1,3,5.49,6.29,tone);B(0,1,w,2.2,6.22,9.33,tone);B(0,1,w+.2,2.5,9.31,9.56,clay);
  B(0,2.7,12.2,5.55,3.45,3.97,dark);B(0,2.33,11.82,.55,6.39,8.48,clay);label(q,name,11.6,1.96,0,2.626,6.45,'#554e46')
 }
 for(let [name,p] of walks.greens){
  const corners=[];
  for(let j=2;j<p.length;j+=2){
   const x=p[j-2]/10,z=p[j-1]/10,u=p[j]/10-x,v=p[j+1]/10-z,w=Math.hypot(u,v);
   if(w<3)continue;
   for(let k=1;k<=3;k++){
    const X=x+u*k/4,Z=z+v*k/4,r=roadD(X,Z);if(r<.8)continue;
    corners.push([r,X,Z,Math.atan2(v,u)])
   }
  }
  corners.sort((a,b)=>a[0]-b[0]);if(!corners.length)continue;
  let last=[],count=0;
  for(let [,x,z,a] of corners){
   if(last.some(([X,Z])=>Math.hypot(x-X,z-Z)<18))continue;
   const c=Math.cos(a),s=Math.sin(a);
   if(roadD(x-s*2,z+c*2)>roadD(x+s*2,z-c*2))a+=Math.PI;
   const q=local(x,z,a),{B}=q;
   if(!count){
    B(0,0,2.46,.17,.58,1.21,wood);label(q,name,2.37,.54,0,.093,.62);
    for(let u of [-.94,.94])B(u,0,.12,.12,-.48,1.33,wood)
   }else{
    for(let u of [-.74,.74])B(u,0,.1,.54,-.3,.44,clay);
    for(let v of [-.24,-.08,.08,.24])B(0,v,1.98,.136,.44,.515,cedar);
    for(let h of [.62,.79])B(0,.28,1.98,.07,h,h+.129,cedar)
   }
   last.push([x,z]);if(++count>=5)break
  }
 }
 for(const [x,z,a,w,name] of [[-344,207,1.8,5.3,'柴田神社'],[-359,-422,0,7.4,'福井神社'],[-1043,580,-.1,5,'毛谷黒龍神社'],[-363,-700,0,6,'神明神社'],[-858,980,-1.35,4,'木田神社'],[-588,995,0,4.5,'春日神社'],[380,625,0,4,'白髭神社'],[924,-955,0,4,'川上神社'],[1289,-2036,0,4,'櫻谷神社']]){
  if(own(name))continue; // 社殿と一緒に jinja.js で建てる
  const q=local(x,z,a),{B,pt}=q;
  if([-1,1].some(s=>roadD(...pt(s*w/2,0))<.35))continue;
  const modern=name==='福井神社',t=modern?.46:.31,h=w*.8+.8;
  for(let u of [-w/2,w/2]){
   B(u,0,t,t,-1.35,h,stone);B(u,0,t+.21,t+.21,-.6,.63,clay);blk(pt(u-.19,0),pt(u+.19,0))
  }
  B(0,0,w+1.5,t*.78,h-1.2,h-.93,stone);B(0,0,w+2.2,t+.21,h,h+.41,stone);
  if(!modern)B(0,0,w+2.45,t+.28,h+.41,h+.54,clay);
  B(0,0,1.65,.22,h-.94,h,wood);label(q,name,1.54,.49,0,.12,h-.72,'#423226')
 }
 const house=local(-854.6,-84.5,.451);
 house.B(3.46,5,2.46,.19,.4,1.19,stone);label(house,'グリフィス記念館',2.32,.57,3.46,5.103,.52,'#456059');
 // 地図上の細長い上屋をホームと待合所に分ける
 for(let [name,x,z,a,w,d] of [['越前新保',2478.6,-2032.4,-.694,43,3.2],['八ツ島',-1581.6,-2684.7,1.49,38,2.85],['まつもと町屋',513,-1651.9,-.018,36,3.4],['西別院',-78.3,-1466.2,3.089,21,2.2],['田原町',-567,-1426.2,-.049,19,2.25],['新福井',304.6,-318.2,-.68,17,2.4],['福井口',853,-938,-1.31,22,2.4]]){
  const high=z>-1000,q=local(x,z,a,H(x,z)+(high?8.65:0)),{B}=q,h=high?0:.82;
  if(!high)B(0,0,w,d,-.4,h,stone);
  B(0,-d/2+.32,w,.24,h+.018,h+.045,lin(241,182,61));
  const L=Math.min(w,24);
  for(let i=0;i<=4;i++){
   B((i/4-.5)*L,d*.34,.11,.14,h,h+3,clay);
   B((i/4-.5)*L,0,.15,d,h+2.87,h+3.08,stone)
  }
  B(0,0,L+.5,d+.2,h+3.05,h+3.24,lin(75,95,116));
  B(0,d*.33,4,.19,h+1.55,h+2.48,white);
  for(let s of [-1,1])label(local(...q.pt(0,d*.33),s>0?a:a+Math.PI,q.y),name,3.95,.87,0,.105,h+1.58,'#234f77');
  for(let i=-3;i<=3;i++)B(i*.5,.18,.46,.43,h+.3,h+.46,lin(44,119,163))
 }
 for(let [x,z,a,w,d,name] of [[2485.1,-2024.7,-.694,14,7,'越前新保駅'],[-77.6,-1455.3,-.05,18,6,'西別院駅']]){
  const q=local(x,z,a),{B,roof,pt}=q;B(0,0,w,d,-1,3.53,paper);roof(0,0,w+1.4,d+1.2,3.55,1.45,.02,lin(65,86,102));
  for(let u=-w/2+1;u<w/2;u+=1.55)B(u,d/2,1.39,.19,Math.abs(u)<2?.14:1.06,2.47,glass);
  B(0,d/2+.08,3.82,.13,2.54,3.45,clay);label(q,name,3.7,.83,0,d/2+.17,2.59,'#215177');
  for(let s of [-1,1])blk(pt(-w/2,s*d/2),pt(w/2,s*d/2))
 }
 tex.needsUpdate=true;
}