// 駅前の恐竜広場。岩の形、低木、足跡、見学用の案内板をまとめて描く。
import * as T from 'three';
import {box,cyl,merge,paint} from './models.js';
import {cv,tex,mobile,ato} from './tex.js';
const tau=2*Math.PI;
let seed=271;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
function outcrop(x,y,z,a,b,h,ang,color){
 const g=paint(new T.DodecahedronGeometry(1,1),color),p=g.attributes.position,c=g.attributes.color;
 const f=random()*9,tilt=random()*.34-.17;
 for(let i=0;i<p.count;i++){
  const xx=p.getX(i),yy=p.getY(i),zz=p.getZ(i);
  const w=.96+.09*Math.sin(8*xx+4*zz+f)*Math.cos(7*yy+f)+.064*Math.cos(13*zz-yy*6+xx);
  const v=(.82+yy*.22)*(.65+w*.38);
  p.setXYZ(i,a*w*xx,h*(yy*w+xx*tilt+.065*Math.sin(xx*8+zz*6+f)),b*w*zz);
  c.setXYZ(i,v*c.getX(i),v*c.getY(i),v*c.getZ(i));
 }
 g.computeVertexNormals();
 g.rotateY(ang);g.translate(x,y,z);
 return g;
}
function stoneUV(g){
 const {position:p,uv,normal:n}=g.attributes;
 // 面の傾きに合わせて投影方向を決め、垂直な面でも石目が伸びないようにする。
 for(let i=0;i<p.count;i+=3){
  let a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
  for(let j=i;j<i+3;j++)uv.setXY(j,(a>c?p.getZ(j):p.getX(j))*.64,(b>Math.max(a,c)?(a>c?p.getX(j):p.getZ(j)):p.getY(j))*.71);
 }
 return g;
}
export function stoneGarden(k,add,rock,ring,seg){
 const {S,H,images,G,wx,inst,tree}=k,stones=[],curbs=[],soil=[],plant=[],colors=[],leaves=[],labels=[];
 const set=(g,x,z,ry=0,y=0)=>{g.rotateY(ry);g.translate(x,y+H(x,z),z);return g};
 const put=(g,m,sh=true,d=210)=>{add(g,m,0,0,0,0,sh);const l=S.lod.at(-1);l[1]=-58;l[2]=-51;l[3]=d};
 const image=new T.Texture(images.mineral);image.wrapS=image.wrapT=T.RepeatWrapping;image.anisotropy=4;image.needsUpdate=true;
 const mineral=new T.MeshStandardMaterial({map:image,bumpMap:image,bumpScale:1.3,vertexColors:true,roughness:.95});
 mineral.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
 'vec3 strata=texture2D(map,vMapUv).rgb;diffuseColor.rgb*=max(.12,strata.r*1.92)*vec3(.91+.19*strata.b,.93+.16*strata.g,.99+.13*strata.b);')};
 const greyGreen=['#798050','#858355','#778440','#85804f'];
 function shrub(x,z,w,y=0){
  const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),random()*tau);
  plant.push(new T.Matrix4().compose(new T.Vector3(x,H(x,z)+y-.7*w,z),rot,new T.Vector3(w,.81*w,w)));
  colors.push(new T.Color().setHSL(.205+random()*.10,.52+random()*.19,.108+.13*random()));
 }
 function edge(x,z,X,Z,h=.45,w=.41){
  const r=-Math.atan2(Z-z,X-x),l=Math.hypot(X-x,Z-z),a=(x+X)*.5,b=(z+Z)*.5;
  curbs.push(set(box(l+.013,h-.04,w,0,h*.5-.028,0,'#cccac2'),a,b,r),
   set(box(l-.008,.066,w+.026,0,h-.02,0,'#e7e5d9'),a,b,r),
   set(box(l+.007,.025,w+.003,0,.045,0,'#88877e'),a,b,r));
  seg([x,z],[X,Z]);
 }
 function island(x,z,rx,rz,h,an,sd,col){
  const coord=(a,u,v=0)=>{const dx=Math.cos(a)*rx*u,dz=Math.sin(a)*rz*u;return [x+dx*Math.cos(an)+dz*Math.sin(an),z-dx*Math.sin(an)+dz*Math.cos(an)]};
  const base=set(rock(rx*.952,rz*.945,h,sd,col),x,z,an);
  const y=H(x,z);
  stones.push(base);
  const N=Math.ceil(3.25*(rx+rz));
  for(let i=0;i<N;i++){
   const a=(i+random()*.52)*tau/N,[X,Z]=coord(a,.816+.051*random()),t=.49+.4*random(),r=an-Math.atan2(rz*Math.cos(a),-rx*Math.sin(a));
   const C=new T.Color().setHSL(.058+.032*random(),col?.18:.19+.12*random(),.285+random()*.102);
   const m=h*(.31+.14*random());
   stones.push(outcrop(X,y+m,Z,t,t*.87,m*1.33+.055,r,C));
   if(i%3!==2){
    const [u,v]=coord(a+.15,.73);
    stones.push(outcrop(u,y+h*.724,v,t*.78,.44,h*(.265+random()*.12),r-.35,C));
   }
   if(!col&&i%2===0){
    const [u,v]=coord(a,1.01);
    stones.push(outcrop(u,y+.08,v,.43,.32,.21,r,C));
   }
  }
  ring(x,z,rx*.96,rz*.96,an);
 }
 island(-61.5,-51,5.1,3.8,1.75,.67,3);
 island(-48,-64.5,9.6,3.7,1.05,-Math.atan2(.83,.55),11);
 island(-147,30,4.1,2.8,.55,.25,23,[.18,.245,.104]);
 island(-88,-31,3.2,2.3,.4,1.31,31,[.3,.27,.2]);
 // 柵に沿う植栽帯。内側の地面にわずかな勾配を付ける。
 const border=[[-62.4,-73.7],[-59.1,-67.8],[-56.5,-62.5],[-55.7,-57.9],[-56.7,-56.2],[-59.6,-55.8],[-65.2,-55.63],[-67.7,-54.4],[-68.1,-52],[-66.6,-49],[-63.4,-46.65],[-58.2,-45.94],[-54.75,-47.2],[-50.35,-50.62],[-46.76,-53.6],[-42.8,-57.6]];
 const curve=new T.CatmullRomCurve3(border.map(([x,z])=>new T.Vector3(x,0,z)));
 const P=curve.getSpacedPoints(49).map(p=>[p.x,p.z]);
 function foliage(x,z,y,w,light){
  const a=random()*tau,c=new T.Color(greyGreen[(random()*4)|0]).multiplyScalar(light);
  for(let i=0;i<7;i++){
   const r=a+i*2.4,f=w*(.65+random()*.35),u=Math.sin(r)*f,v=Math.cos(r)*f;
   const h=f*(.73+random()*.68),d=f*.165;
   const u2=d*Math.cos(r),v2=-d*Math.sin(r);
   leaves.push([x,y,z,x+u*.59+u2,y+h*.84,z+v*.59+v2,x+u,y+h*.73,z+v,x+u*.59-u2,y+h*.84,z+v*.59-v2],
    [c.r,c.g,c.b]);
  }
 }
 for(let i=1;i<P.length;i++){
  const [x,z]=P[i-1],[X,Z]=P[i],l=Math.hypot(X-x,Z-z),u=(Z-z)/l,v=(x-X)/l;
  edge(x,z,X,Z,.47,.36);
  const a=(x+X)*.5+u*.8,b=(z+Z)*.5+v*.8;
  soil.push(set(box(l+.64,.242,1.52,0,.134,0,'#504733'),a,b,-Math.atan2(Z-z,X-x)));
  for(let j=0;j<5;j++){
   const t=random(),d=random()*.93+.38,xx=x+(X-x)*t+u*d,zz=z+(Z-z)*t+v*d;
   if(j<2) shrub(xx,zz,.19+random()*.23,.27);
   foliage(xx,zz,H(xx,zz)+.25,.2+random()*.25,.75+random()*.76);
  }
 }
 // 足跡のある円形の芝。中心の石に三本指のくぼみを刻む。
 for(const [x,z] of [[-71.78,-56.9],[-65.3,-61.47]]){
  curbs.push(set(cyl(1.19,1.2,.05,44,0,.032,0,'#a19e96'),x,z));
  soil.push(set(cyl(1.138,1.138,.04,44,0,.054,0,'#4f722c'),x,z));
  const slab=paint(new T.CylinderGeometry(.705,.726,.06,57,14,false), '#837976');
  const p=slab.attributes.position;
  for(let i=0;i<p.count;i++){const xx=p.getX(i),zz=p.getZ(i);const w=1+.085*Math.cos(xx*12+zz*3)+.06*Math.sin(13*zz);p.setXYZ(i,xx*w*.78,p.getY(i)+.109,zz*w)}
  stones.push(set(slab,x,z,.34));
  for(const [u,v,a,r,d]of[[0,.126,0,.205,.252],[-.168,-.162,.6,.084,.251],[0,-.225,-.05,.094,.3],[.178,-.12,-.76,.083,.24]]){
   const g=cyl(1,.96,.011,16,0,0,0,'#403a36');g.scale(r,1,d);g.rotateY(a);g.translate(u,.141,v);stones.push(set(g,x,z,.34))
  }
  for(const i of [-1,1])curbs.push(set(box(.145,.043,.21,i*.796,.097,0,'#e6dac2'),x,z,.34));
 }
 const A=cv(1024,672),g=A.getContext('2d');
 const info=[[-68.37,-52.6,-1.48,'フクイティタン','草食','福井で発見された大型の竜脚類','#387663'],
  [-59.99,-68.2,-1.07,'フクイラプトル','肉食','大きなかぎ爪と鋭い歯','#884339'],
  [-56.67,-61.05,-1.2,'フクイサウルス','草食','くちばしを持つ鳥脚類','#3f686e'],
  [33.4,79,1.2,'トリケラトプス','草食','頭に三本の角とえり飾り','#775439']];
 info.forEach(([x,z,a,name,diet,detail,col],i)=>{
  const xx=i%2*512,yy=(i>>1)*336;
  g.save();g.translate(xx,yy);g.fillStyle='#efeddf';g.fillRect(0,0,512,336);g.fillStyle=col;g.fillRect(14,12,484,79);
  g.fillStyle='#fff';g.font='900 41px sans-serif';g.fillText(name,33,69);
  g.fillStyle=col;g.font='800 26px sans-serif';g.fillText('恐竜のまち　ふくい',21,138);g.fillText('0'+(i+1),451,138);
  g.fillStyle='#282828';g.font='600 23px sans-serif';g.fillText(detail,21,200);g.fillText(diet,403,200);
  g.fillStyle='#a39a83';g.fillRect(24,235,461,3);
  for(let j=0;j<9;j++){g.fillStyle=j===i+3?col:'#cfc9b7';g.fillRect(21+j*53,261,45,32)}
  g.restore();
  curbs.push(set(cyl(.047,.056,.83,8,0,.415,0,'#4a4440'),x,z),set(cyl(.148,.154,.06,10,0,.05,0,'#45423e'),x,z));
  const tilt=Math.PI/2-.56,base=box(1.03,.687,.048,0,0,0,'#595852');
  base.rotateX(-tilt);base.translate(0,.88,0);curbs.push(set(base,x,z,a));
  const sign=new T.PlaneGeometry(.999,.659),uv=sign.attributes.uv;
  for(let j=0;j<4;j++)uv.setXY(j,(i%2+uv.getX(j))*.5,(1-(i>>1)+uv.getY(j))*.5);
  sign.translate(0,0,.0255);sign.rotateX(-tilt);labels.push(set(sign,x,z,a,.88));
 });
 const map=ato(tex(A,true,false)),mat=new T.MeshStandardMaterial({map,roughness:.42,emissiveMap:map,emissive:0xffeed6});
 S.signM.push(mat);put(merge(labels),mat,false,85);
 const rockMat=wx(mineral,.8,.55);put(stoneUV(merge(stones)),rockMat,true,mobile?275:420);
 put(merge(curbs),wx(new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),.76,.48));
 put(stoneUV(merge(soil)),rockMat,false);
 const T0=[],C=[],I=[];
 for(let i=0;i<leaves.length;i+=2){
  const L=leaves[i],c=leaves[i+1],a=T0.length/3;
  T0.push(...L);for(const b of [.29,.87,1,.88])C.push(c[0]*b,c[1]*b,c[2]*b);
  I.push(a,a+1,a+2,a,a+2,a+3);
 }
 const P0=new T.BufferGeometry();P0.setAttribute('position',new T.Float32BufferAttribute(T0,3));P0.setAttribute('color',new T.Float32BufferAttribute(C,3));P0.setIndex(I);P0.computeVertexNormals();
 put(P0,wx(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.93}),.86,.52),false,80);
 inst(tree.leaf,wx(new T.MeshStandardMaterial({map:G.leaf,vertexColors:true,alphaTest:.48,side:T.DoubleSide,roughness:.9,envMapIntensity:.66})),plant,colors,!mobile,90);
}
