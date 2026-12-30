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
function*mainGrade(h,NX,NZ,roads,nodes,X0,Z0,H,guard){
 const n=NX*NZ,W=new Float32Array(n),Y=new Float32Array(n),K=new Float32Array(n)
 for(const r of roads){yield;if(r.b||r.t||r.c>7)continue;const main=r.c<=3&&!r.fly,p=r.i.map(i=>nodes[i]),q=[]
  for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(l/4));for(let k=i>1?1:0;k<=m;k++){const x=a[0]+(b[0]-a[0])*k/m,z=a[1]+(b[1]-a[1])*k/m;q.push([x,z,H(x,z)])}}
  const w=(r.w||5)/2
  q.forEach(([x,z,y],i)=>{if(main){const s=Math.min(3,i,q.length-1-i);let t=0;for(let k=-s;k<=s;k++)t+=q[i+k][2];y=t/(2*s+1)}
   const R=w+12;for(let a=Math.max(0,Math.ceil((z-R-Z0)/10));a<=Math.min(NZ-1,(z+R-Z0)/10);a++)for(let b=Math.max(0,Math.ceil((x-R-X0)/10));b<=Math.min(NX-1,(x+R-X0)/10);b++){
    const d=Math.hypot(b*10+X0-x,a*10+Z0-z),g=Math.min(1,Math.max(0,(R-d)/8));if(!g)continue;const f=g*g/(d*d+9),o=a*NX+b;W[o]+=f;Y[o]+=f*y;if(main&&g>K[o])K[o]=g}})}
 let c=0;for(let o=0;o<n;o++){if(!K[o])continue;if(o%2048===0)yield;const x=o%NX*10+X0,z=(o/NX|0)*10+Z0;if(guard(x,z))continue;const v=h[o]/100,t=Y[o]/W[o];h[o]=Math.round((v+Math.max(-3,Math.min(3,t-v))*K[o])*100);c++}
 return {K,c}}

// 幹線の元の横断勾配を保ち、細街路との分岐は連続的につなぐ。
export function*levelG(h,NX,NZ,roads,nodes,X0,Z0,H,guard){
 const original=h.slice(),mainRoad=yield*mainGrade(h,NX,NZ,roads,nodes,X0,Z0,H,guard),graded=h.slice()
 for(let j=0;j<h.length;j++)h[j]=original[j]
 const n=NX*NZ,W=new Float32Array(n),Y=new Float32Array(n),K=new Float32Array(n)
 for(const r of roads){yield;if(r.b||r.t||r.ry||r.fly||r.c>7)continue;const main=r.c<=3,p=r.i.map(i=>nodes[i]),q=[]
  for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(l/4));for(let k=i>1?1:0;k<=m;k++){const x=a[0]+(b[0]-a[0])*k/m,z=a[1]+(b[1]-a[1])*k/m;q.push([x,z,H(x,z)])}}
  const w=(r.w||5)/2
  // 進行方向に局所直線を当て、道路の横方向には山の傾斜を持ち込まない。
  // 距離で重みを付けるため、山道の細かい曲線でも標高点の密度に左右されにくい。
  let dist=0
  for(let i=0;i<q.length;i++){
   if(i)dist+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1])
   q[i][3]=dist
  }
  q.forEach(([x,z,y,s],i)=>{
   const span=main?25:18
   let sw=0,sx=0,sy=0,sxx=0,sxy=0
   let start=i;while(start>0&&s-q[start-1][3]<span)start--
   for(let j=start;j<q.length&&q[j][3]-s<span;j++){
    const d=q[j][3]-s,u=(1-Math.abs(d)/span)**2*Math.max(.1,(q[j+1]?.[3]??dist)-(q[j-1]?.[3]??0))
    sw+=u;sx+=u*d;sy+=u*q[j][2];sxx+=u*d*d;sxy+=u*d*q[j][2]
   }
   const a=q[Math.max(0,i-2)],b=q[Math.min(q.length-1,i+2)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1
   const slope=Math.max(-.21,Math.min(.21,(sw*sxy-sx*sy)/Math.max(.0001,sw*sxx-sx*sx)))
   y=(sy-slope*sx)/sw
   const px=slope*dx/len,pz=slope*dz/len
   const R=w+18;for(let a=Math.max(0,Math.ceil((z-R-Z0)/10));a<=Math.min(NZ-1,(z+R-Z0)/10);a++)for(let b=Math.max(0,Math.ceil((x-R-X0)/10));b<=Math.min(NX-1,(x+R-X0)/10);b++){
    const d=Math.hypot(b*10+X0-x,a*10+Z0-z),g=Math.min(1,Math.max(0,(R-d)/8));if(!g)continue;const f=g*g/(d*d+9),o=a*NX+b;W[o]+=f;Y[o]+=f*(y+px*(b*10+X0-x)+pz*(a*10+Z0-z));if(g>K[o])K[o]=g}})}
 let c=0;for(let o=0;o<n;o++){if(!K[o])continue;if(o%2048===0)yield;const x=o%NX*10+X0,z=(o/NX|0)*10+Z0;if(guard(x,z)){K[o]=0;continue}const v=h[o]/100,t=Y[o]/W[o];h[o]=Math.round((v+Math.max(-10,Math.min(10,t-v))*K[o])*100);c++}
 // 継ぎ目を一括で緩和。直線の坂はそのまま、急な折れだけを抑える。
 const prev=new Int32Array(n)
 for(let pass=0;pass<3;pass++){
  prev.set(h)
  for(let j=1;j<NZ-1;j++){
   if(j%64===0)yield
   for(let i=1;i<NX-1;i++){
    const o=j*NX+i
    if(K[o]<.5)continue
    let sum=0,weight=0
    for(const d of [1,NX,NX+1,NX-1]){
     const u=K[o-d]*K[o+d]*(d===1||d===NX?1:.5)
     sum+=u*((prev[o-d]+prev[o+d])*.5-prev[o]);weight+=u
    }
    if(weight>.05)h[o]=Math.round(prev[o]+Math.max(-36,Math.min(36,.48*K[o]*sum/Math.max(1,weight))))
   }
  }
 }
 for(let o=0;o<n;o++){const t=Math.min(1,mainRoad.K[o]*1.6);if(t)h[o]=Math.round(h[o]*(1-t)+graded[o]*t)}
 return c}
