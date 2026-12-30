// 道のふち。国土地理院の道路のふちの線（tools/ken/haba.mjs → haba.bin）から、車道の幅・歩道・路肩・側溝・交差点の角の丸みを作る。
// r.e＝点ごとの［左,右］（道の真ん中から本物のふちまで。左は進む向きに対して (-v,u) の側）、r.f＝区間ごとの［左,右］の種類（1歩道 2路肩 0なし）
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),len=Math.hypot
const nuku=r=>r.t||r.b||r.ry||r.m||r.rn||r.c>7
export function yomu(D,id,buf){
 const b=new Uint8Array(buf),e=b.indexOf(10);if(e<0)return 0
 const q=JSON.parse(new TextDecoder().decode(b.subarray(0,e)))[id];if(!q||q[2]!==D.roads.length)return 0
 let i=e+1+q[0];const end=i+q[1];let n=0
 for(const r of D.roads){
  if(nuku(r))continue
  if(b[i])r.w=b[i]/10;i++;n++
  if(r.c>5)continue
  if(r.c===5){r.hb=[b[i]/10,b[i+1]/10];i+=2;continue}
  r.hn=new Map();for(const k of r.i){r.hn.set(k,[b[i]/10,b[i+1]/10]);i+=2}
 }
 if(i!==end)console.warn('道の幅の数が合いません',id,i-end)
 return n
}
export function fuchi(S,Grid){
 const H=S.H,sg=new Grid(16),kg=new Grid(12),at=new Map(),info=S.habaInfo={hodo:0,roka:0,kado:0}
 for(const r of S.roads){
  if(nuku(r)||r.c>5||r.ramp||r.eight||r.join||r.h||r.fly||r.p.length<2)continue
  const n=r.p.length,e=new Float32Array(n*2),f=new Uint8Array(n*2),w=r.w/2,def=r.c<=2?w+(r.c<2?3:2.2):0
  let last=null
  for(let k=0;k<n;k++){
   let q=r.hb||r.hn?.get(r.i[k])
   if(q)last=q;else q=last||[0,0]
   // 分からない所は、大きい道だけ今までの決まった幅。中央の側（反対車線のある側）は歩道を作らない
   e[k*2]=q[0]||(r.o?0:def);e[k*2+1]=q[1]||(r.o?0:def)
  }
  if(r.o&&def&&!r.hn)for(let k=0;k<n*2;k++)e[k]=def
  for(let s=0;s<2;s++){
   const T=k=>{const m=(e[k*2-2+s]+e[k*2+s])/2-w;return m>=1?1:m>.3?2:0}
   for(let k=1;k<n;k++)f[k*2+s]=T(k)
   // 短い切れはしは、前の区間にそろえる
   for(let k=1;k<n;){let j=k;while(j+1<n&&f[(j+1)*2+s]===f[k*2+s])j++;if(k>1&&r.L[j]-r.L[k-1]<14)for(let a=k;a<=j;a++)f[a*2+s]=f[k*2-2+s];k=j+1}
   for(let k=1;k<n;k++){const t=f[k*2+s],l=r.L[k]-r.L[k-1];if(t===1){info.hodo+=l;for(const a of[k-1,k])e[a*2+s]=Math.max(e[a*2+s],w+.9)}else if(t===2){info.roka+=l;for(const a of[k-1,k])e[a*2+s]=Math.max(e[a*2+s],w+.25)}}
  }
  r.e=e;r.f=f
  r.nn=r.p.map((b,k)=>{const a=r.p[k-1]||b,c=r.p[k+1]||b,l=len(b[0]-a[0],b[1]-a[1]),m=len(c[0]-b[0],c[1]-b[1]);let u=0,v=0;if(l>1e-3){u+=(b[0]-a[0])/l;v+=(b[1]-a[1])/l}if(m>1e-3){u+=(c[0]-b[0])/m;v+=(c[1]-b[1])/m}const g=len(u,v)||1,z=l>1e-3&&m>1e-3?1/(g*Math.max(.5,g/2)):1/g;return[-v*z,u*z]})
  for(let k=1;k<n;k++){const a=r.p[k-1],b=r.p[k],l=r.L[k]-r.L[k-1];if(l<.05)continue;const m=Math.max(e[k*2-2],e[k*2-1],e[k*2],e[k*2+1],w)+3;sg.add({a,b,l,u:(b[0]-a[0])/l,v:(b[1]-a[1])/l,r,k},Math.min(a[0],b[0])-m,Math.min(a[1],b[1])-m,Math.max(a[0],b[0])+m,Math.max(a[1],b[1])+m)}
 }
 // 本物のふちまでの距離（内側はマイナス）。歩道と路肩も道のうちに数える
 S.fuchiD=(x,z,no)=>{let m=99;for(const s of sg.at(x,z)){if(s.r===no)continue;const X=x-s.a[0],Z=z-s.a[1],t=clamp(X*s.u+Z*s.v,0,s.l),d=len(X-s.u*t,Z-s.v*t),q=Z*s.u-X*s.v>=0?0:1,g=t/s.l,E=s.r.f[s.k*2+q]?s.r.e[s.k*2-2+q]*(1-g)+s.r.e[s.k*2+q]*g:s.r.w/2;if(d-E<m)m=d-E}return m}
 // 歩道・路肩に入っている点を、本物のふちの外へ出す（塀など）
 S.fuchiOshi=(x,z,g=.12)=>{let mv=false;for(let t=0;t<3;t++){let m=-.02,b=null;for(const s of sg.at(x,z)){const X=x-s.a[0],Z=z-s.a[1],t=clamp(X*s.u+Z*s.v,0,s.l),d=len(X-s.u*t,Z-s.v*t),q=Z*s.u-X*s.v>=0?0:1;if(d<s.r.w/2-.3||!s.r.f[s.k*2+q])continue;const h=t/s.l,E=s.r.e[s.k*2-2+q]*(1-h)+s.r.e[s.k*2+q]*h;if(d-E<m){m=d-E;b=[(X-s.u*t)/d,(Z-s.v*t)/d]}}if(!b)break;x+=b[0]*(g-m);z+=b[1]*(g-m);mv=true}return mv?[x,z]:null}
 S.heiyoke=L=>L.flatMap(q=>{const a=S.fuchiOshi(q[0],q[1]),b=S.fuchiOshi(q[2],q[3]);if(!a&&!b)return[q];const[x,z]=a||q,[X,Z]=b||[q[2],q[3]],l0=len(q[2]-q[0],q[3]-q[1]),l=len(X-x,Z-z);if(l<.4||l>l0*1.6+.8||S.fuchiD((x+X)/2,(z+Z)/2)<-.25||S.inB?.((x+X)/2,(z+Z)/2))return[];return[[x,z,X,Z,...q.slice(4)]]})
 // 交差点の角
 S.deg.forEach((D,node)=>{
  if(D.length<2)return
  const A=[],p0=S.nodes[node];let ng=false
  for(const[ri,k]of D){
   const r=S.roads[ri];if(r.t||r.ry||r.m||r.eight||r.ramp||r.join||r.fly){ng=true;break}
   if(r.b||r.rn||r.c>7)continue
   for(const d of[1,-1]){const q=r.p[k+d];if(!q)continue;const l=len(q[0]-p0[0],q[1]-p0[1]);if(l<2.5)continue;const g=d>0?k+1:k,h=s=>{const t=r.f?r.f[g*2+s]:0;return{t,h:t===2?r.e[k*2+s]:r.w/2,m:t===1?r.e[k*2+s]-r.w/2:0}}
    A.push({u:(q[0]-p0[0])/l,v:(q[1]-p0[1])/l,l,r,L:h(d>0?0:1),R:h(d>0?1:0)})}
  }
  if(ng||A.length<3)return
  A.sort((a,b)=>Math.atan2(a.v,a.u)-Math.atan2(b.v,b.u))
  A.forEach((a,i)=>{
   const b=A[(i+1)%A.length],s=a.u*b.v-a.v*b.u,c=a.u*b.u+a.v*b.v
   if(s<.6||c<-.78||a.r.c===7&&b.r.c===7)return
   const P=a.L,Q=b.R,x=p0[0]+(Q.h*a.u+P.h*b.u)/s,z=p0[1]+(Q.h*a.v+P.h*b.v)/s,both=P.t===1&&Q.t===1,one=P.t===1||Q.t===1
   let R=both?clamp(1.5*Math.min(P.m,Q.m)+1.2,2.2,7):one?clamp(Math.max(P.m,Q.m)*.9+.7,1.5,4):Math.max(a.r.c,b.r.c)>5?.9:1.6
   const half=Math.sqrt((1-c)/(1+c)),far=(e,o)=>e.l-(o.h+e.r.w/2*Math.abs(c))/s
   let T=R/half;T=Math.min(T,far(a,Q)*.45,far(b,P)*.45);if(T<.5)return;R=T*half
   const T1=[x+a.u*T,z+a.v*T],T2=[x+b.u*T,z+b.v*T],O=[T1[0]-a.v*R,T1[1]+a.u*R]
   const k={C:[x,z],T1,T2,O,R,T,node,curb:one,c:Math.min(a.r.c,b.r.c)};info.kado++
   kg.add(k,x-T-1,z-T-1,x+T+1,z+T+1);(at.get(node)||at.set(node,[]).get(node)).push(k)
  })
 })
 const inside=(k,x,z)=>{const s=(a,b)=>(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]),i=s(k.C,k.T1),j=s(k.T1,k.T2),q=s(k.T2,k.C);return i>=0&&j>=0&&q>=0||i<=0&&j<=0&&q<=0}
 // 角の丸みの内側（舗装）なら、丸みのふちまでの深さ。外は0
 S.kadoD=(x,z)=>{let m=0;for(const k of kg.at(x,z)){if(!inside(k,x,z))continue;const d=len(x-k.O[0],z-k.O[1])-k.R;if(d>m)m=d}return m}
 S.kadoC=(x,z)=>kg.at(x,z).some(k=>len(x-k.C[0],z-k.C[1])<k.T+.05)
 // 角の舗装の上に立つ物を、丸みの外へ
 S.kadoOshi=(x,z,g=.4)=>{for(const k of kg.at(x,z)){const X=x-k.O[0],Z=z-k.O[1],d=len(X,Z);if(!inside(k,x,z)&&!(d<=k.R&&d>k.R-g&&len(x-k.C[0],z-k.C[1])<k.T))continue;if(d>k.R-g&&d>.01){const t=Math.max(.05,k.R-g)/d;return[k.O[0]+X*t,k.O[1]+Z*t]}}return null}
 const GRAY=[.47,.46,.43],EDGE=[.60,.595,.57]
 // 1区画ぶん：歩道・路肩の面と、外側のふち
 S.hodou=(r,i0,i1,{gw,ga,gl,cross,col,L0})=>{
  if(!r.e)return
  const w=r.w/2,big=r.c<=2,town=big
  for(let s=0;s<2;s++){const g=s?-1:1
   for(let i=i0;i<=i1;i++){const t=r.f[i*2+s];if(!t&&(r.c<3||r.w<2.5||!r.hn&&!r.hb))continue;const a=r.p[i-1],b=r.p[i],na=r.nn[i-1],nb=r.nn[i],l=r.L[i]-r.L[i-1];if(l<.05)continue
    const ea=t?r.e[i*2-2+s]*g:(w+.14)*g,eb=t?r.e[i*2+s]*g:ea,G=t===1&&town?gw:ga,y=t===1?(town?.02:.028):.045,C=t===2?col:town?[1,1,1]:[1.46,1.43,1.37],ws=(w-.05)*g
    if(t){const V=(p,n,o,L)=>{const x=p[0]+n[0]*o,z=p[1]+n[1]*o;return G.v(x,H(x,z)+y,z,0,1,0,x/6,z/6,C)}
    const q=[V(a,na,ws),V(a,na,ea),V(b,nb,eb),V(b,nb,ws)];G.q(...q)}
    // 外側：歩道は境の縁石、路肩は側溝。わき道の口では切る
    const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,wd=t===1?.13:t?.38:.3,N=Math.max(1,Math.round(l/4))
    for(let k=0;k<N;k++){const m0=k/N,m1=(k+1)/N,m=(m0+m1)/2,o=ea+(eb-ea)*m,x=a[0]+u*l*m-v*o,z=a[1]+v*l*m+u*o;if(cross(x,z,u,v,r)<.35||S.fuchiD(x,z,r)<-.15)continue
     const F=(t,d)=>{const nx=na[0]+(nb[0]-na[0])*t,nz=na[1]+(nb[1]-na[1])*t,o=ea+(eb-ea)*t+d*g,X=a[0]+u*l*t+nx*o,Z=a[1]+v*l*t+nz*o;return gl.v(X,H(X,Z)+.056,Z,0,1,0,0,0,wd<.2?EDGE:GRAY)}
     const q=[F(m0,-wd/2),F(m0,wd/2),F(m1,wd/2),F(m1,-wd/2)];gl.q(...q)}
   }}
 }
 // 交差点の角の舗装と、丸い縁石（人が渡るので低い）
 S.kado=(node,{ga,gc,gl,col})=>{for(const k of at.get(node)||[]){
  const a0=Math.atan2(k.T1[1]-k.O[1],k.T1[0]-k.O[0]);let a1=Math.atan2(k.T2[1]-k.O[1],k.T2[0]-k.O[0]);while(a1-a0>Math.PI)a1-=2*Math.PI;while(a1-a0<-Math.PI)a1+=2*Math.PI
  const n=k.R>3?8:5,A=j=>a0+(a1-a0)*j/n,P=(j,d)=>[k.O[0]+Math.cos(A(j))*(k.R+d),k.O[1]+Math.sin(A(j))*(k.R+d)],v=([x,z])=>ga.v(x,H(x,z)+.05,z,0,1,0,x/6,z/6,col)
  const c=v(k.C),e=[];for(let j=0;j<=n;j++)e.push(v(P(j,0)));for(let j=0;j<n;j++)ga.t(c,e[j],e[j+1])
  if(k.curb)for(let j=0;j<n;j++){const q=(j,d,y,nx=0,ny=1,nz=0)=>{const[x,z]=P(j,d);return gc.v(x,H(x,z)+y,z,nx,ny,nz,j*k.R*.3,y,[1,1,1])},h=.105
   gc.q(q(j,.09,h),q(j,-.09,h),q(j+1,-.09,h),q(j+1,.09,h));for(const d of[.09,-.09]){const s=Math.sign(d),x=Math.cos(A(j+.5))*s,z=Math.sin(A(j+.5))*s;gc.q(q(j,d,.02,x,0,z),q(j+1,d,.02,x,0,z),q(j+1,d,h,x,0,z),q(j,d,h,x,0,z))}}
  else if(k.c<=5)for(let j=0;j<n;j++){const q=(j,d)=>{const[x,z]=P(j,d);return gl.v(x,H(x,z)+.056,z,0,1,0,0,0,GRAY)};gl.q(q(j,0),q(j,-.38),q(j+1,-.38),q(j+1,0))}
 }}
}
