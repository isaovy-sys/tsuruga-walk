// 高速道路。高さは地図作りで決めた r.ry（点ごと）を使い、下の地面・一般道とは切り離す。
// 低い所は盛り土の斜面、となりに道がある所は擁壁、道・川・線路をまたぐ所と高い所は柱の立つ橋にする
const CO=[.60,.60,.575],CD=[.47,.47,.45],RL=[.80,.81,.81],GR=[[.075,.115,.035],[.09,.13,.042],[.085,.115,.04]]
export function kousoku(r,i0,i1,{gb,gk,H,near,rg,wet,walls,rail}){
 const W=r.w/2+.55,yf=r.yf,at=(i,t)=>{const a=r.p[i-1],b=r.p[i],l=r.L[i]-r.L[i-1];return[a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]}
 // 点の両がわの向き（角で壁が切れないように平均する）
 const dir=i=>{const p=r.p,a=p[Math.max(0,i-1)],b=p[i],c=p[Math.min(p.length-1,i+1)],n=(q,e)=>{const l=Math.hypot(e[0]-q[0],e[1]-q[1])||1;return[(e[0]-q[0])/l,(e[1]-q[1])/l]},x=i?n(a,b):n(b,c),y=i<p.length-1?n(b,c):x,u=x[0]+y[0],v=x[1]+y[1],l=Math.hypot(u,v)||1;return[u/l,v/l]}
 const quad=(g,P,n,c)=>g.q(...P.map(p=>g.v(p[0],p[1],p[2],n[0],n[1],n[2],p[0]/4,p[2]/4,c)))
 for(let i=i0;i<=i1;i++){const l=r.L[i]-r.L[i-1];if(l<.05)continue;const d0=dir(i-1),d1=dir(i),n=Math.max(1,Math.ceil(l/5)),S=[]
  for(let k=0;k<=n;k++){const t=l*k/n,f=k/n;let u=d0[0]+(d1[0]-d0[0])*f,v=d0[1]+(d1[1]-d0[1])*f;if(k&&k<n){u=(r.p[i][0]-r.p[i-1][0])/l;v=(r.p[i][1]-r.p[i-1][1])/l}const[x,z]=at(i,t),d=r.L[i-1]+t,m=Math.hypot(u,v)||1;S.push({x,z,u:u/m,v:v/m,d,y:yf(d)})}
  for(let k=1;k<=n;k++){const a=S[k-1],b=S[k],mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,my=(a.y+b.y)/2,g0=H(mx,mz)
   // 下を何かが通るか
   let under=r.b0||wet(mx,mz)||my-g0>8.5;if(!under)for(const s of rg.at(mx,mz)){if(s.r===r)continue;const[e]=near(s,mx,mz);if(e<s.r.w/2+r.w/2+1.2&&(s.r.yf?s.r.yf(s.r.L[s.k-1]+near(s,mx,mz)[1]):H(mx,mz))<my-3){under=true;break}}if(!under&&rail(mx,mz,r.w/2+3))under=my-g0>4
   const E=(q,s,o,h)=>[q.x-q.v*(W+o)*s,h,q.z+q.u*(W+o)*s]
   if(under&&my-g0>1.6)quad(gb,[E(a,-1,0,a.y-.95),E(b,-1,0,b.y-.95),E(b,1,0,b.y-.95),E(a,1,0,a.y-.95)],[0,-1,0],CD)
   for(const s of[-1,1]){const px=mx-(a.v+b.v)/2*W*s,pz=mz+(a.u+b.u)/2*W*s
    // 合流・分岐で、となりの車線の中に入る所には壁を立てない
    let open=false,side=false;for(const e of rg.at(px,pz)){if(e.r===r)continue;const[q,t]=near(e,px,pz),h=e.r.yf?e.r.yf(e.r.L[e.k-1]+t):H(px,pz);if(q<e.r.w/2+.9&&Math.abs(h-my)<1.6){open=true;break}if(q<e.r.w/2+Math.max(2,(my-H(px,pz))*1.6))side=true}
    const N=[-a.v*s,0,a.u*s]
    if(!open){const T=.42;// 路肩の壁と手すり
     quad(gb,[E(a,s,-T/2-.18,a.y),E(b,s,-T/2-.18,b.y),E(b,s,-.1,b.y+.82),E(a,s,-.1,a.y+.82)],[-N[0],.2,-N[2]],CO);quad(gb,[E(a,s,-.1,a.y+.82),E(b,s,-.1,b.y+.82),E(b,s,.12,b.y+.82),E(a,s,.12,a.y+.82)],[0,1,0],CO)
     quad(gb,[E(a,s,.12,a.y+.82),E(b,s,.12,b.y+.82),E(b,s,.12,b.y-1.05),E(a,s,.12,a.y-1.05)],N,CO);for(const h of[.98,1.12])quad(gb,[E(a,s,0,a.y+h-.03),E(b,s,0,b.y+h-.03),E(b,s,0,b.y+h+.05),E(a,s,0,a.y+h+.05)],N,RL)
     const A=E(a,s,-.1,0),B=E(b,s,-.1,0);walls.add([A[0],A[2],B[0],B[2],my,2.4],Math.min(A[0],B[0])-1.2,Math.min(A[2],B[2])-1.2,Math.max(A[0],B[0])+1.2,Math.max(A[2],B[2])+1.2)}
    if(under)continue;const ha=H(...[E(a,s,0,0)].map(q=>[q[0],q[2]])[0]),hb=H(...[E(b,s,0,0)].map(q=>[q[0],q[2]])[0]);if(a.y-ha<.25&&b.y-hb<.25)continue
    if(side||open){quad(gb,[E(a,s,.1,a.y-.05),E(b,s,.1,b.y-.05),E(b,s,.1,Math.min(b.y-.05,hb-.6)),E(a,s,.1,Math.min(a.y-.05,ha-.6))],N,CD);continue}
    // 盛り土：外がわほど下がり、地面に届いた所で終わる
    const foot=(q,h0)=>{let o=(q.y-h0)*1.55+.5;for(let j=0;j<3;j++){const e=E(q,s,o,0);o=Math.max(.4,Math.min(16,(q.y-H(e[0],e[2]))*1.55+.4))}const e=E(q,s,o,0);return[e[0],Math.min(q.y-.1,H(e[0],e[2])-.25),e[2]]},c=GR[(Math.abs(Math.round(a.x*.13)+Math.round(a.z*.17)))%3];quad(gk,[E(a,s,.05,a.y-.02),E(b,s,.05,b.y-.02),foot(b,hb),foot(a,ha)],[N[0]*.54,.84,N[2]*.54],c)}
   // 柱。下の道の中には立てない
   if(under&&my-g0>4&&Math.floor(a.d/28)!==Math.floor(b.d/28)&&!wet(mx,mz)){let ok=true;for(const e of rg.at(mx,mz))if(e.r!==r&&near(e,mx,mz)[0]<e.r.w/2+1.8&&H(mx,mz)<my-3&&!e.r.ry){ok=false;break}if(ok&&!rail(mx,mz,4)){const hw=Math.min(3.2,r.w*.32),hd=.9,P=(p,q,h)=>[mx+a.u*p-a.v*q,h,mz+a.v*p+a.u*q],y1=my-2.1,cap=Math.max(hw,r.w/2-.3);for(const[p,q,n]of[[[-hd,-hw],[hd,-hw],[a.v,0,-a.u]],[[hd,-hw],[hd,hw],[a.u,0,a.v]],[[hd,hw],[-hd,hw],[-a.v,0,a.u]],[[-hd,hw],[-hd,-hw],[-a.u,0,-a.v]]]){quad(gb,[P(...p,g0-1.5),P(...q,g0-1.5),P(...q,y1),P(...p,y1)],n,CO);const w=e=>[e[0]*1.1,Math.sign(e[1])*cap];quad(gb,[P(...p,y1),P(...q,y1),P(...w(q),my-.95),P(...w(p),my-.95)],n,CO)}}}
  }}
}
