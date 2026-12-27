import {mobile,akeru,chijime} from '../tex.js'
// 専用の建物（www/tate）で使う共通の部品。絵は1枚にまとめ、壁・窓・屋根を面で足していく
// 位置は「正面の左はし」を(0,0)、u＝正面の右へ、v＝奥へ、y＝上（m）
export function kit(T,H,{W=2048,h=1024,color={}}={}){
 const cv=document.createElement('canvas'),cn=document.createElement('canvas');cv.width=cn.width=W;cv.height=cn.height=h;const g=cv.getContext('2d'),e=cn.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,W,h)
 const R=(x,y,w,hh,f,c=g)=>{c.fillStyle=f;c.fillRect(x,y,w,hh)};let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647
 // 色の見本。うすいむらを付けて、のっぺりさせない
 const K={};Object.entries(color).forEach(([k,c],i)=>{const s=64,x=(i%(W/s|0))*s,y=h-s*(1+(i/(W/s|0)|0));R(x,y,s,s,c);for(let j=0;j<90;j++){g.fillStyle=rnd()<.5?'#0000000c':'#ffffff10';g.fillRect(x+rnd()*s,y+rnd()*s,4+rnd()*16,2+rnd()*8)}K[k]=[x+3,y+3,x+s-3,y+s-3]})
 const word=(t,x,y,s,f,{font='"Yu Gothic",sans-serif',w,c=g,wt=800,ls=0}={})=>{c.fillStyle=f;c.font=wt+' '+s+'px '+font;c.textAlign='center';c.textBaseline='middle';if('letterSpacing'in c)c.letterSpacing=ls+'px';c.fillText(t,x,y,w);if('letterSpacing'in c)c.letterSpacing='0px'}
 // 格子窓。gr＝縦横の桟の数、on＝夜に灯る明るさ
 const win=(x,y,w,hh,{fr='#444',gl='#3b4a55',nx=2,ny=3,on=0,cur=0,b=7,t=3}={})=>{R(x,y,w,hh,fr);const q=g.createLinearGradient(x,y,x+w,y+hh);q.addColorStop(0,'#90a6b4');q.addColorStop(.45,gl);q.addColorStop(1,'#26313a');g.fillStyle=q;g.fillRect(x+b,y+b,w-b*2,hh-b*2);if(cur){R(x+b,y+b,(w-b*2),(hh-b*2)*cur,'#d8cdb0')}if(on){e.globalAlpha=on;R(x+b,y+b,w-b*2,hh-b*2,'#ffd9a0',e);e.globalAlpha=1}for(let i=1;i<nx;i++){R(x+b+(w-b*2)*i/nx-t/2,y+b,t,hh-b*2,fr);R(x+b+(w-b*2)*i/nx-t/2,y+b,t,hh-b*2,'#000',e)}for(let i=1;i<ny;i++){R(x+b,y+b+(hh-b*2)*i/ny-t/2,w-b*2,t,fr);R(x+b,y+b+(hh-b*2)*i/ny-t/2,w-b*2,t,'#000',e)}return[x,y,x+w,y+hh]}
 // 屋根の絵（横の筋）
 const tile=(x,y,w,hh,c,d='#00000040',n=12)=>{R(x,y,w,hh,c);for(let i=0;i<n;i++){R(x,y+i*hh/n,w,Math.max(2,hh/n*.2),d);for(let j=0;j<w/18;j++)R(x+j*18+(i%2?9:0),y+i*hh/n,1.5,hh/n,'#0000001c')}return[x+2,y+2,x+w-2,y+hh-2]}
 const A={n:[],p:[],u:[],i:[]},B={n:[],p:[],u:[],i:[]}
 function frame(ox,oz,tx,tz,y){const P=(u,v)=>[ox+u*tx+v*tz,oz+u*tz-v*tx]
  const quad=(q,n,r,gl)=>{const o=gl?B:A,i=o.p.length/3,N=[n[0]*tx+n[2]*tz,n[1],n[0]*tz-n[2]*tx],t=typeof r==='string'?K[r]:r,c=[[t[0],t[3]],[t[2],t[3]],[t[2],t[1]],[t[0],t[1]]];q.forEach((p,j)=>{const[X,Z]=P(p[0],p[2]);o.p.push(X,y+p[1],Z);o.n.push(...N);o.u.push(c[j][0]/W,1-c[j][1]/h)});o.i.push(i,i+1,i+2,i,i+2,i+3)}
  const box=(u0,u1,v0,v1,a,b,k,top=k)=>{quad([[u0,a,v0],[u1,a,v0],[u1,b,v0],[u0,b,v0]],[0,0,-1],k);quad([[u1,a,v0],[u1,a,v1],[u1,b,v1],[u1,b,v0]],[1,0,0],k);quad([[u1,a,v1],[u0,a,v1],[u0,b,v1],[u1,b,v1]],[0,0,1],k);quad([[u0,a,v1],[u0,a,v0],[u0,b,v0],[u0,b,v1]],[-1,0,0],k);quad([[u0,b,v0],[u1,b,v0],[u1,b,v1],[u0,b,v1]],[0,1,0],top);if(a>.8)quad([[u0,a,v1],[u1,a,v1],[u1,a,v0],[u0,a,v0]],[0,-1,0],k)}
  // 四角い建物の面に貼る物。s＝0正面 1右 2裏 3左、a〜b＝外から見た左右、o＝壁からの出
  const block=(u0,v0,w,l)=>{const at=(s,a,o)=>s===0?[u0+a,v0-o]:s===1?[u0+w+o,v0+a]:s===2?[u0+w-a,v0+l+o]:[u0-o,v0+l-a],NV=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]]
   const face=(s,a,b,y0,y1,o,r,gl)=>{const m=at(s,a,o),n=at(s,b,o);quad([[m[0],y0,m[1]],[n[0],y0,n[1]],[n[0],y1,n[1]],[m[0],y1,m[1]]],NV[s],r,gl)}
   const slab=(s,a,b,y0,y1,o,k)=>{const m=at(s,a,0),n=at(s,b,o);box(Math.min(m[0],n[0]),Math.max(m[0],n[0]),Math.min(m[1],n[1]),Math.max(m[1],n[1]),y0,y1,k)}
   const ring=(y0,y1,o,k)=>{box(u0-o,u0+w+o,v0-o,v0+.02,y0,y1,k);box(u0-o,u0+w+o,v0+l-.02,v0+l+o,y0,y1,k);box(u0-o,u0+.02,v0,v0+l,y0,y1,k);box(u0+w-.02,u0+w+o,v0,v0+l,y0,y1,k)}
   return{w,l,len:s=>s%2?l:w,face,slab,ring,walls:(a,b,k)=>{for(let s=0;s<4;s++)face(s,0,s%2?l:w,a,b,0,k)}}}
  const tri=(a,b,c,n,k)=>quad([a,b,c,c],n,k)
  // 寄棟。r＝むねの長さ（0で四角すい）。長い向きにむねが通る
  const hip=(u0,u1,v0,v1,b,hh,o,k,r)=>{u0-=o;u1+=o;v0-=o;v1+=o;const w=u1-u0,l=v1-v0,al=w>=l;r??=Math.abs(w-l);const cu=(u0+u1)/2,cv=(v0+v1)/2,a=al?[cu-r/2,b+hh,cv]:[cu,b+hh,cv-r/2],c=al?[cu+r/2,b+hh,cv]:[cu,b+hh,cv+r/2],n=(x,z,run)=>{const m=Math.hypot(run,hh);return[x*hh/m,run/m,z*hh/m]}
   const p=[[u0,b,v0],[u1,b,v0],[u1,b,v1],[u0,b,v1]];if(al){quad([p[0],p[1],c,a],n(0,-1,l/2),k);quad([p[1],p[2],c,c],n(1,0,(w-r)/2),k);quad([p[2],p[3],a,c],n(0,1,l/2),k);quad([p[3],p[0],a,a],n(-1,0,(w-r)/2),k)}else{quad([p[0],p[1],a,a],n(0,-1,(l-r)/2),k);quad([p[1],p[2],c,a],n(1,0,w/2),k);quad([p[2],p[3],c,c],n(0,1,(l-r)/2),k);quad([p[3],p[0],a,c],n(-1,0,w/2),k)}}
  // 切妻。al＝むねが u の向き
  const gable=(u0,u1,v0,v1,b,hh,o,k,kw,al=true)=>{const m=al?(v0+v1)/2:(u0+u1)/2,run=(al?v1-v0:u1-u0)/2,s=hh/run,q=Math.hypot(1,s),dn=o*s;if(al){quad([[u0-o,b-dn,v0-o],[u1+o,b-dn,v0-o],[u1+o,b+hh,m],[u0-o,b+hh,m]],[0,1/q,-s/q],k);quad([[u1+o,b-dn,v1+o],[u0-o,b-dn,v1+o],[u0-o,b+hh,m],[u1+o,b+hh,m]],[0,1/q,s/q],k);tri([u1,b,v0],[u1,b,v1],[u1,b+hh,m],[1,0,0],kw);tri([u0,b,v1],[u0,b,v0],[u0,b+hh,m],[-1,0,0],kw)}else{quad([[u1+o,b-dn,v0-o],[u1+o,b-dn,v1+o],[m,b+hh,v1+o],[m,b+hh,v0-o]],[s/q,1/q,0],k);quad([[u0-o,b-dn,v1+o],[u0-o,b-dn,v0-o],[m,b+hh,v0-o],[m,b+hh,v1+o]],[-s/q,1/q,0],k);tri([u0,b,v0],[u1,b,v0],[m,b+hh,v0],[0,0,-1],kw);tri([u1,b,v1],[u0,b,v1],[m,b+hh,v1],[0,0,1],kw)}}
  // 丸い柱・丸屋根（向きは外側へ）
  const round=(cu,cv,prof,n,k)=>{for(let j=1;j<prof.length;j++)for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,[r0,y0]=prof[j-1],[r1,y1]=prof[j],m=(a+b)/2,l=Math.hypot(y1-y0,r0-r1)||1,N=[Math.cos(m)*(y1-y0)/l,(r0-r1)/l,Math.sin(m)*(y1-y0)/l];quad([[cu+Math.cos(b)*r0,y0,cv+Math.sin(b)*r0],[cu+Math.cos(a)*r0,y0,cv+Math.sin(a)*r0],[cu+Math.cos(a)*r1,y1,cv+Math.sin(a)*r1],[cu+Math.cos(b)*r1,y1,cv+Math.sin(b)*r1]],N,k)}}
  return{P,quad,box,block,tri,hip,gable,round,y}}
 function done(G,{glass=.16,wall=.8}={}){const mk=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=mobile?4:8;return akeru(t)},map=mk(chijime(cv)),em=mk(chijime(cn));for(const[o,r]of[[A,wall],[B,glass]]){if(!o.p.length)continue;const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(o.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));q.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));q.setIndex(o.i);const m=new T.MeshStandardMaterial({map,emissiveMap:em,emissive:0xffffff,emissiveIntensity:0,roughness:r,side:T.DoubleSide,envMapIntensity:r<.3?1.1:.7});m.name='akari';G.add(new T.Mesh(q,m))}return G}
 // 輪かくの角でいちばん高い地面
 const base=p=>Math.max(...p.map(q=>H(q[0],q[1])))
 return{g,e,R,K,word,win,tile,frame,done,base,rnd}}
