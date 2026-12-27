// トンネルと洞門。高さは地図データ作りで決めてある（r.y＝道の点ごとの高さ）
const R0=.9,WH=3.5,TOP=6.1
export const yfT=r=>d=>{const L=r.L;if(d<=0)return r.y[0];for(let i=1;i<L.length;i++)if(d<=L[i])return r.y[i-1]+(r.y[i]-r.y[i-1])*(d-L[i-1])/(L[i]-L[i-1]||1);return r.y.at(-1)}
const walk=(P,L,d)=>{let i=1;while(i<P.length-1&&L[i]<d)i++;const l=L[i]-L[i-1]||1,u=(P[i][0]-P[i-1][0])/l,v=(P[i][1]-P[i-1][1])/l,t=d-L[i-1];return[P[i-1][0]+u*t,P[i-1][1]+v*t,u,v]}
// 入口から、山が天井より高くなる所までの地面を抜く。戻り値＝地面に開ける形と、入口の一覧
export function openings(roads,nodes,H){const deg=new Map(),out=[],gate=[];for(const r of roads)for(const n of r.i){let a=deg.get(n);if(!a)deg.set(n,a=[0,0]);a[r.t?1:0]++}
 for(const r of roads){if(!r.t)continue;const P=r.i.map(i=>nodes[i]),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const E=L.at(-1),yf=yfT({...r,L}),w=r.w/2+R0+.1
  for(const e of[0,1]){const n=r.i.at(e?-1:0);if(!deg.get(n)[0])continue;const at=d=>walk(P,L,e?E-d:d),g=at(0);gate.push({x:g[0],z:g[1],u:e?-g[2]:g[2],v:e?-g[3]:g[3],y:yf(e?E:0),w:r.w,bx:r.bx,n:r.n||r.tn||'',r});let a=at(0);a=[a[0]-(e?-a[2]:a[2])*.6,a[1]-(e?-a[3]:a[3])*.6,a[2],a[3]];for(let d=4;d<Math.min(E,130);d+=4){const b=at(d),y=yf(e?E-d:d)+(r.bx||TOP)+.5;out.push([[a[0]-a[3]*w,a[1]+a[2]*w],[a[0]+a[3]*w,a[1]-a[2]*w],[b[0]+b[3]*w,b[1]-b[2]*w],[b[0]-b[3]*w,b[1]+b[2]*w]]);if([-1,0,1].every(k=>H(b[0]-b[3]*w*k,b[1]+b[2]*w*k)>y))break;a=b}}}
 return{holes:out,gate}}
export const arch=(w,TOP_=TOP)=>{const TOP=TOP_,WH=Math.min(3.5,TOP-.7),a=w/2+R0,o=[[-a,-.2],[-a,WH]];for(let k=1;k<8;k++){const t=Math.PI*(1-k/8);o.push([Math.cos(t)*a,WH+Math.sin(t)*(TOP-WH)])}o.push([a,WH],[a,-.2]);return o}
const GR=[.40,.39,.37],DK=[.27,.265,.25],WH2=[.62,.61,.57]
// 筒の内側・外側と照明
export function tube(r,i0,i1,g,gl,walls){const A=arch(r.w,r.bx),yf=r.yf,LY=Math.min(4.55,(r.bx||9)-.55);for(let i=i0;i<=i1;i++){const a=r.p[i-1],b=r.p[i],l=r.L[i]-r.L[i-1];if(l<.05)continue;const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,n=Math.ceil(l/6);for(let k=0;k<n;k++){const s=l*k/n,e=l*(k+1)/n,V=(t,q,c)=>{const y=yf(r.L[i-1]+t),x=a[0]+u*t-v*q[0],z=a[1]+v*t+u*q[0],m=Math.hypot(q[0],q[1]-2)||1;return g.v(x,y+q[1],z,v*q[0]/m,-(q[1]-2)/m,-u*q[0]/m,t/3,q[1]/3,c)};for(let j=1;j<A.length;j++){const c=j===1||j===A.length-1?WH2:GR;g.q(V(s,A[j-1],c),V(s,A[j],c),V(e,A[j],c),V(e,A[j-1],c))}
   if(Math.floor((r.L[i-1]+s)/12)!==Math.floor((r.L[i-1]+e)/12)||!k&&i===1)for(const d of[-1,1]){const o=d*(r.w/2+.1),y=yf(r.L[i-1]+s)+LY,P=(t,q,h)=>gl.v(a[0]+u*t-v*(o+q*d),y+h,a[1]+v*t+u*(o+q*d),0,-1,0,0,0,[1,1,1]);const t=Math.min(s+1.5,l);gl.q(P(s,0,.0),P(t,0,.0),P(t,.32,-.18),P(s,.32,-.18))}}
  for(const d of[-1,1]){const o=d*(r.w/2+.55);walls.add([a[0]-v*o,a[1]+u*o,b[0]-v*o,b[1]+u*o,(yf(r.L[i-1])+yf(r.L[i]))/2],Math.min(a[0],b[0])-8,Math.min(a[1],b[1])-8,Math.max(a[0],b[0])+8,Math.max(a[1],b[1])+8)}}}
// 入口の壁
export function face(q,g,H){const TP=q.bx||TOP,WH=Math.min(3.5,TP-.7),A=arch(q.w,q.bx),a=q.w/2+R0,W=a+3.2,T=TP+(q.bx?.5:2.2),O=A.map(([x,y],i)=>i<2?[-W,i?WH+1:-3]:i>A.length-3?[W,i===A.length-1?-3:WH+1]:[Math.max(-W,Math.min(W,x*(W/a)*1.35)),T]);A[0][1]=A.at(-1)[1]=-3
 const V=(p,d,c,nf=1)=>g.v(q.x-q.v*p[0]-q.u*d,q.y+p[1],q.z+q.u*p[0]-q.v*d,-q.u*nf,0,-q.v*nf,p[0]/3,p[1]/3,c)
 for(let j=1;j<A.length;j++)g.q(V(A[j-1],.55,WH2),V(A[j],.55,WH2),V(O[j],.55,GR),V(O[j-1],.55,GR))
 for(let j=1;j<A.length;j++)g.q(V(A[j-1],.55,DK),V(A[j],.55,DK),V(A[j],-1,DK),V(A[j-1],-1,DK))
 for(const s of[-1,1])g.q(V([s*W,-3],.55,GR),V([s*W,T],.55,GR),V([s*W,T],-9,GR),V([s*W,-3],-9,GR));g.q(V([-W,T],.55,WH2),V([W,T],.55,WH2),V([W,T],-9,GR),V([-W,T],-9,GR))}
// 洞門：山側は壁、谷・海側は柱、上に平らな屋根
export function shed(r,i0,i1,g,H,obox){const w=r.w/2+1;for(let i=i0;i<=i1;i++){const a=r.p[i-1],b=r.p[i],l=r.L[i]-r.L[i-1];if(l<.5)continue;const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,m=[(a[0]+b[0])/2,(a[1]+b[1])/2],Y=r.yf||((d,x,z)=>H(x,z)),y=Y(r.L[i-1]+l/2,...m),hl=H(m[0]-v*14,m[1]+u*14)>H(m[0]+v*14,m[1]-u*14)?1:-1;obox(g,m[0],m[1],u,v,l+.3,w*2+.8,y+5.3,y+5.95,GR,1);obox(g,m[0]-v*w*hl,m[1]+u*w*hl,u,v,l+.3,.5,y-1,y+5.4,GR);for(let t=1;t<l;t+=4)obox(g,a[0]+u*t+v*w*hl,a[1]+v*t-u*w*hl,u,v,.65,.65,y-1.5,y+5.4,WH2);obox(g,m[0]+v*w*hl,m[1]-u*w*hl,u,v,l+.3,.4,y-1,y+.75,GR)}}

// トンネルの口につづく道が山にうまっている所は、道にそって地面を切り開く（少しの段差の所は触らない）
export function kiri(h,NX,NZ,roads,nodes,X0,Z0,H){const at=new Map(),done=[];for(const r of roads)if(r.i.length>1)for(const e of[0,r.i.length-1])(at.get(r.i[e])||at.set(r.i[e],[]).get(r.i[e])).push([r,e]);const ty=n=>{for(const[r,e]of at.get(n)||[])if(r.t)return r.y[e];return null};
 for(const r of roads)if(r.t&&r.c<=6)for(const e of[0,r.i.length-1])for(const[q,f]of at.get(r.i[e])||[]){if(q.t||q.ry||q.c>6)continue;const P=(f?[...q.i].reverse():q.i).map(i=>nodes[i]),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const E=L.at(-1),y0=r.y[e],y1=ty(q.i[f?0:q.i.length-1])??H(...P.at(-1)),Y=q.b?s=>y0+(y1-y0)*Math.min(1,s/(E||1)):s=>y0+s*.09,G=s=>{const[x,z]=walk(P,L,Math.min(s,E));return H(x,z)};
  let bad=0;for(let s=0;s<=Math.min(E,24);s+=3)bad=Math.max(bad,G(s)-Y(s));if(bad<1.2)continue;let S=0;for(let s=0;s<=Math.min(E,240);s+=5)if(G(s)>Y(s)-.2)S=s;S=Math.min(E,S+6);const W=q.w/2+9,R=W+42;
  for(let i=1;i<P.length&&L[i-1]<S;i++){const a=P[i-1],l=L[i]-L[i-1]||1,u=(P[i][0]-a[0])/l,v=(P[i][1]-a[1])/l,l1=Math.min(l,S-L[i-1]),b=[a[0]+u*l1,a[1]+v*l1],lo=i===1?-9:0;
   for(let z=Math.max(0,Math.ceil((Math.min(a[1],b[1])-R-Z0)/10));z<=Math.min(NZ-1,(Math.max(a[1],b[1])+R-Z0)/10);z++)for(let x=Math.max(0,Math.ceil((Math.min(a[0],b[0])-R-X0)/10));x<=Math.min(NX-1,(Math.max(a[0],b[0])+R-X0)/10);x++){const X=x*10+X0-a[0],Z=z*10+Z0-a[1],t=X*u+Z*v;if(t<lo&&i===1)continue;const c=Math.max(0,Math.min(l1,t)),d=Math.hypot(X-u*c,Z-v*c);if(d>R||(i===1&&t<0&&d>W+4))continue;const y=Math.round((Y(L[i-1]+c)-.35+Math.max(0,(t<0?Math.abs(-X*v+Z*u):d)-W)*1.1)*100),k=z*NX+x;if(h[k]>y)h[k]=y}}
  done.push([Math.round(P[0][0]),Math.round(P[0][1]),+bad.toFixed(1)])}
 if(done.length)console.log('切り開いた',JSON.stringify(done));return done}
