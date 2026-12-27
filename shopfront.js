// 片町の通りに面した建物に、格子戸、のれん、庇と小さな袖看板を付ける
import * as T from 'three';
import {cv,tex,akeru,chijime} from './tex.js';
export function shops(S,EM,gbf,obox,H,roadD){
 const c=cv(2048,1024),g=c.getContext('2d');
 const rect=(x,y,w,h,b)=>{g.fillStyle=b;g.fillRect(x,y,w,h)};
 const types=['炭火焼鳥','おでん','小料理','越前そば','珈琲','鮨','地酒','酒処'];
 types.forEach((s,i)=>{
  const color=['#802416','#183942','#462c1b','#19304b','#394b37','#e1d1aa','#842c20','#373947'][i],ink=i===5?'#252621':'#fff1d8';
  g.save();g.translate(i%4*512,(i>>2)*512);
  rect(0,0,512,512,'#241e18');
  const grad=g.createLinearGradient(0,84,0,490);grad.addColorStop(0,'#473725');grad.addColorStop(.34,i%3?'#e8ad64':'#f3d8a2');grad.addColorStop(.82,'#744229');grad.addColorStop(1,'#171515');
  rect(10,89,490,395,grad);
  for(let k=0;k<3;k++){rect(24,254+k*52,222,9,'#503525');for(let j=0;j<11;j++){
   let x=28+j*19,y=254+k*52,b=['#573923','#334531','#343126','#9a6d32'][(j+2*k+i)%4];
   rect(x,y-24,13,24,b);rect(x+4,y-33,5,11,b);rect(x,y-19,13,11,'#d9bc88');
  }}
  rect(18,370,480,124,'#432d20');
  for(let x=14;x<506;x+=15)rect(x,x<250?128:368,5,x<250?361:121,'#2b1e17');
  for(const x of [4,246,370,497])rect(x,85,11,414,'#191612');
  rect(251,324,246,6,'#29231c');rect(260,328,4,29,'#bfbdae');
  rect(271,259,71,37,'#732113');g.fillStyle='#fff9da';g.font='bold 20px serif';g.fillText('営業中',276,284);
  for(let x=254;x<488;x+=61)rect(x,103,58,114,color);
  rect(0,0,512,89,color);g.fillStyle=ink;g.textAlign='center';g.font='bold 58px serif';g.fillText([...s].join(' '),251,64);
  g.font='bold 32px serif';g.fillText(s,373,182);
  for(const x of [58,198]){rect(x-2,92,4,37,'#171310');g.fillStyle='#ffe2a0';g.beginPath();g.arc(x,138,15,0,7);g.fill()}
  g.restore()
 });
 const map=akeru(tex(chijime(c),true,false)),m=EM.shopfront=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffe5c2,emissiveIntensity:0,roughness:.52,side:T.DoubleSide});
 S.night.push(m);
 return (p,ty,seed,skip)=>{
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],l=Math.hypot(X-x,Z-z);if(l<4||l>40)continue;
   const u=(X-x)/l,v=(Z-z)/l,a=(x+X)/2,b=(z+Z)/2;if(skip?.(a,b))continue;
   if(roadD(a,b)<.65||roadD(a+v*4,b-u*4)>1.05)continue;
   const n=Math.max(1,Math.round(l/6.3)),w=l/n-.29;
   for(let j=0;j<n;j++){
    const k=(seed+i+j*3)%8,t=(j+.5)*l/n,A=x+t*u,B=z+t*v,y=H(A,B);
    if(roadD(A,B)<.72)continue;
    const g=gbf('shopfront',A,B),h=gbf('plain',A,B),d=[.046,.035,.03];
    const pt=(r,s,dx,dy,o)=>g.v(A-u*r+v*o,y+s,B-v*r-u*o,v,0,-u,(k%4+.004+.992*dx)/4,(1-(k>>2)+.004+.992*dy)/2,[1,1,1]);
    const face=(lo,hi,f,F,o)=>g.q(pt(-w/2,lo,0,f,o),pt(w/2,lo,1,f,o),pt(w/2,hi,1,F,o),pt(-w/2,hi,0,F,o));
    face(.04,2.42,0,.824,.07);face(2.47,3.08,.828,1,.575);
    obox(h,A+v*.31,B-u*.31,u,v,w+.08,.51,y+2.4,y+3.12,d,1);
    for(let s of [-1,1])obox(h,A+v*.1+s*u*w/2,B-u*.1+s*v*w/2,u,v,.12,.23,y,y+2.41,d,1)
   }
  }
 }
}