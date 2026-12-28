// 越前がにミュージアム（越前町厨）。位置・輪かく・切り欠きと丸い塔の位置は航空写真、正面の形は観光公式サイトの写真を参考に作成。高さと裏側は推定
import {kit} from './kit.js'
export const info={名前:'越前がにミュージアム',枚:'-4_3',原点:[-1092.5,194.5],消す:[[0,3],[-2.5,-18],[-14.2,-.9]],木:[]}
export function keidai(T,H){const G=new T.Group(),Q=kit(T,H,{color:{wh:'#e6e4dc',wl:'#d3d1c8',gy:'#8d918f',dk:'#3a4146',cap:'#aeb1ae',in:'#c4c2ba',fl:'#9b9a94'}}),{win,word,R,g,frame}=Q
 const A=18.2,B=24,O=(A*A+B*B)/(2*A)-A,RO=O+A,edge=t=>{const c=Math.abs(Math.cos(t)),s=Math.sin(t);return -O*c+Math.sqrt(O*O*c*c-O*O+RO*RO)},E=t=>{const r=edge(t);return[Math.cos(t)*r,Math.sin(t)*r]}
 // 高さは道の側の地面に合わせる（裏は山に食いこむ）
 const y=Math.max(H(-21,0),H(-19,-8),H(-19,7))+.05
 const BASE=4.3,TOP=10.2,hh=r=>BASE+TOP*Math.pow(Math.max(0,1-Math.pow(r,2.1)),.62),NZ=5.4,NX=-7.8,cut=(x,z)=>x<NX&&Math.abs(z)<NZ
 // ---- 銀色の屋根。なめらかな面に、金属の板の継ぎ目
 {const N=112,M=26,p=[],u=[],id=[],at=(i,j)=>{const t=i/N*Math.PI*2,r=Math.sin(j/M*Math.PI/2),e=E(t);return[e[0]*r,y+hh(r),e[1]*r]}
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const q=at(i,j);p.push(...q);u.push(q[2]/6,q[0]/6)}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1,m=[0,1,2].map(k=>(p[a*3+k]+p[d*3+k])/2);if(cut(m[0],m[2]))continue;id.push(a,b,d,a,d,c)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(id);q.computeVertexNormals();
  const n=q.attributes.normal;if(n.getY(3)<0){for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));for(let i=0;i<id.length;i+=3){const t=id[i];id[i]=id[i+1];id[i+1]=t}q.setIndex(id)}
  const c=document.createElement('canvas');c.width=c.height=256;const k=c.getContext('2d');k.fillStyle='#aeaca4';k.fillRect(0,0,256,256);for(let i=0;i<8;i++){k.fillStyle=i%2?'#00000009':'#ffffff14';k.fillRect(0,i*32,256,32);k.fillStyle='#77756f';k.fillRect(0,i*32,256,2);k.fillStyle='#c9c7bf';k.fillRect(0,i*32+2,256,1.5)}k.fillStyle='#8b8982';k.fillRect(0,0,1.5,256);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4
  const me=new T.Mesh(q,new T.MeshStandardMaterial({map:m,roughness:.38,metalness:.55,envMapIntensity:1.05,side:T.DoubleSide}));G.add(me)}
 // ---- 絵
 const gw=win(0,0,512,300,{fr:'#c9ccc9',gl:'#4c6672',nx:8,ny:3,on:.55,b:8}),ob=win(530,0,256,300,{fr:'#e6e4dc',gl:'#3f5560',nx:3,ny:2,on:.7,b:9}),lv=[800,0,1056,300];R(800,0,256,300,'#b9c4c4');for(let i=0;i<20;i++){R(800,i*15,256,9,i%2?'#cfd8d6':'#c3cecd');R(800,i*15+9,256,6,'#7d8c8f')}for(let i=0;i<=8;i++)R(800+i*32-1,0,3,300,'#eef0ed')
 const pn=[0,320,1024,680];R(...pn.slice(0,2),1024,360,'#e4e2d9');for(let i=0;i<=8;i++)R(i*128-1,320,3,360,'#c3c1b8');g.lineCap='butt';g.lineWidth=16;g.strokeStyle='#bdbbb2';for(const[a,b]of[[512,100],[512,300],[512,724],[512,924]]){g.beginPath();g.moveTo(a,672);g.lineTo(b,404);g.stroke()}R(0,392,1024,14,'#bdbbb2');word('越前がにミュージアム',512,358,60,'#c0392b',{w:900});word('越前がにミュージアム',512,358,60,'#ffd9a040',{w:900,c:Q.e})
 // 外から見て左→右の2点と、下と上の高さで壁を立てる
 const F=frame(0,0,1,0,y),wall=(a,b,y0,y1,k,gl)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);F.quad([[a[0],y0,-a[1]],[b[0],y0,-b[1]],[b[0],y1,-b[1]],[a[0],y1,-a[1]]],[-dz/l,0,-dx/l],k,gl)}
 // ---- 屋根の下の白い壁と、帯になったガラス
 {const N=56;for(let i=0;i<N;i++){const t0=(i+1)/N*Math.PI*2,t1=i/N*Math.PI*2,a=E(t0),b=E(t1),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(cut(m[0],m[1]))continue;const s=.965,a1=a.map(v=>v*s),b1=b.map(v=>v*s),gl=m[0]<4&&i%4!==0;wall(a1,b1,-1.5,BASE+.3,'wh');if(gl){const k=.968;wall(a.map(v=>v*k),b.map(v=>v*k),.9,3.3,i%2?gw:ob,1)}wall(a.map(v=>v*1.012),b.map(v=>v*1.012),BASE-.35,BASE+.12,'wh')}}
 // ---- 正面の切り欠き。奥の白い壁、床、バルコニー、三つの丸窓の柱
 {const sf=(x,z)=>{const t=Math.atan2(z,x),r=Math.min(1,Math.hypot(x,z)/edge(t));return hh(r)};const n=10;for(let i=0;i<n;i++){const z0=-NZ-.5+i*(2*NZ+1)/n,z1=z0+(2*NZ+1)/n;F.quad([[NX+.1,6,-z0],[NX+.1,6,-z1],[NX+.1,sf(NX,z1)+.15,-z1],[NX+.1,sf(NX,z0)+.15,-z0]],[-1,0,0],i>1&&i<8?gw:'in',i>1&&i<8)}
  for(const s of[-1,1])for(let i=0;i<9;i++){const x0=-17.6+i*(NX+17.8)/9,x1=-17.6+(i+1)*(NX+17.8)/9;F.quad([[x0,4,-s*NZ],[x1,4,-s*NZ],[x1,sf(x1,NZ)+.15,-s*NZ],[x0,sf(x0,NZ)+.15,-s*NZ]],[0,0,s],'wl')}
  F.box(-18.6,NX+.2,-NZ,NZ,5.7,6,'fl');wall([-18.7,-NZ-.9],[-18.7,NZ+.9],-1.2,6.6,pn);F.box(-18.69,-18.3,-NZ-.9,NZ+.9,-1.2,6.6,'wh')
  // 張り出したバルコニーと柱
  F.box(-14.6,-8,-3.6,3.6,10.3,10.6,'wh');F.box(-14.6,-14.4,-3.6,3.6,10.6,11.6,'wl');F.box(-14.6,-8,-3.6,-3.4,10.6,11.6,'wl');F.box(-14.6,-8,3.4,3.6,10.6,11.6,'wl');F.box(-13.2,-11.4,-1.1,1.1,6,10.3,'wh');for(const h of[7.1,8.2,9.3])for(let i=0;i<10;i++){const a=i/10*6.2832,b=(i+1)/10*6.2832;F.quad([[-13.24,h,0],[-13.24,h+Math.sin(a)*.38,Math.cos(a)*.38],[-13.24,h+Math.sin(b)*.38,Math.cos(b)*.38],[-13.24,h+Math.sin(b)*.38,Math.cos(b)*.38]],[-1,0,0],'dk')}
  for(const z of[-5.4,5.4])F.box(NX-.1,NX+.4,z-.35,z+.35,6,hh(.42)+.5,'gy')}
 // ---- 正面の両わきの丸い塔。下は柱だけ、上はガラスの帯
 for(const z of[-8.3,6.4]){const N=20,r=2.7,cx=-19.6;for(let i=0;i<N;i++){const p=k=>[cx+Math.cos(k/N*6.2832)*r,z+Math.sin(k/N*6.2832)*r],a=p(i+1),b=p(i);wall(a,b,4.3,8.2,lv);wall(a,b,8.2,8.6,'cap');F.quad([[cx,8.75,-z],[a[0],8.6,-a[1]],[b[0],8.6,-b[1]],[b[0],8.6,-b[1]]],[0,1,0],'cap');F.quad([[cx,4.3,-z],[b[0],4.3,-b[1]],[a[0],4.3,-a[1]],[a[0],4.3,-a[1]]],[0,-1,0],'wl')}for(let i=0;i<6;i++){const a=i/6*6.2832+.3,x=cx+Math.cos(a)*2.3,v=-(z+Math.sin(a)*2.3);F.box(x-.17,x+.17,v-.17,v+.17,-1.2,4.3,'wh')}}
 G.userData.kabe=[[-18.7,-NZ-.9,-18.7,NZ+.9,y+6]]
 return Q.done(G)}
