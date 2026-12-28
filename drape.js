// 道の面を、地面の三角形（10m刻みの縦・横・ななめの折れ目）と同じ所で切って地面にぴったり沿わせる。
// 切り方がそろうので、坂の折れ目でも「地面＜歩道＜車道＜白線」の重なりが入れかわらない。橋など地面から離れた面はそのまま残す
export function*drapeG(g,H,X0,Z0,S=10){
 const {p,n,u,c,i:src}=g,keep=g.keep||[],out=[],E=1e-5;let kp=0
 const F=[a=>(a[0]-X0)/S,a=>(a[2]-Z0)/S,a=>(a[0]-X0+a[2]-Z0)/S]
 const D=new Float32Array(p.length/3);for(let i=0;i<D.length;i++)D[i]=p[i*3+1]-H(p[i*3],p[i*3+2])
 const V=i=>[p[i*3],p[i*3+1],p[i*3+2],n[i*3],n[i*3+1],n[i*3+2],u[i*2],u[i*2+1],c[i*3],c[i*3+1],c[i*3+2],D[i],i]
 const put=a=>{if(a[12]>=0)return a[12];const x=a[0],z=a[2];p.push(x,H(x,z)+a[11],z);n.push(a[3],a[4],a[5]);u.push(a[6],a[7]);c.push(a[8],a[9],a[10]);return a[12]=p.length/3-1}
 const cut=(P,f)=>{const v=P.map(f);let lo=Infinity,hi=-Infinity;for(const q of v){if(q<lo)lo=q;if(q>hi)hi=q}const r=[];
  for(let k=Math.floor(lo+E)+1;k<hi-E;k++){const A=[],B=[];for(let i=0;i<P.length;i++){const j=(i+1)%P.length,a=v[i]-k,b=v[j]-k;if(a<=E)A.push(P[i]);if(a>=-E)B.push(P[i]);if(a<-E&&b>E||a>E&&b<-E){const t=a/(a-b),m=P[i].map((q,w)=>q+(P[j][w]-q)*t);m[12]=-1;A.push(m);B.push(m)}}if(A.length>2)r.push(A);P=B;v.length=0;for(const q of P)v.push(f(q))}
  if(P.length>2)r.push(P);return r}
 for(let i=0;i<src.length;i+=3){if(i%600===597)yield;while(kp<keep.length&&i>=keep[kp+1])kp+=2
  const a=src[i],b=src[i+1],d=src[i+2]
  if(kp<keep.length&&i>=keep[kp]||Math.max(Math.abs(D[a]),Math.abs(D[b]),Math.abs(D[d]))>.3){out.push(a,b,d);continue}
  let L=[[V(a),V(b),V(d)]];for(const f of F)L=L.flatMap(P=>cut(P,f))
  for(const P of L)for(let k=2;k<P.length;k++)out.push(put(P[0]),put(P[k-1]),put(P[k]))}
 g.i=out;return g}
// 元の高さは10m刻みで粗く、土手の上の道が横に傾いてしまう。幹線の下の地面を、道に沿ってなだらかに・横は水平にならす。
// そばの細い道・線路・川の高さは引っぱられないように守る
export function*levelG(h,NX,NZ,roads,nodes,X0,Z0,H,guard){
 const n=NX*NZ,W=new Float32Array(n),Y=new Float32Array(n),K=new Float32Array(n)
 for(const r of roads){yield;if(r.b||r.t||r.c>7)continue;const main=r.c<=3&&!r.fly,p=r.i.map(i=>nodes[i]),q=[]
  for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(l/4));for(let k=i>1?1:0;k<=m;k++){const x=a[0]+(b[0]-a[0])*k/m,z=a[1]+(b[1]-a[1])*k/m;q.push([x,z,H(x,z)])}}
  const w=(r.w||5)/2
  q.forEach(([x,z,y],i)=>{if(main){const s=Math.min(3,i,q.length-1-i);let t=0;for(let k=-s;k<=s;k++)t+=q[i+k][2];y=t/(2*s+1)}
   const R=w+12;for(let a=Math.max(0,Math.ceil((z-R-Z0)/10));a<=Math.min(NZ-1,(z+R-Z0)/10);a++)for(let b=Math.max(0,Math.ceil((x-R-X0)/10));b<=Math.min(NX-1,(x+R-X0)/10);b++){
    const d=Math.hypot(b*10+X0-x,a*10+Z0-z),g=Math.min(1,Math.max(0,(R-d)/8));if(!g)continue;const f=g*g/(d*d+9),o=a*NX+b;W[o]+=f;Y[o]+=f*y;if(main&&g>K[o])K[o]=g}})}
 let c=0;for(let o=0;o<n;o++){if(!K[o])continue;if(o%2048===0)yield;const x=o%NX*10+X0,z=(o/NX|0)*10+Z0;if(guard(x,z))continue;const v=h[o]/100,t=Y[o]/W[o];h[o]=Math.round((v+Math.max(-3,Math.min(3,t-v))*K[o])*100);c++}
 return c}
