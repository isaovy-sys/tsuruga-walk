import {lines,stops,facades} from './atlas23.js'
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),len=Math.hypot
// 分岐・橋・高架・合流点を固定。測線からの偏差は最大で道路幅の約1/5。
export function curves(roads,nodes){
 const degree=new Uint16Array(nodes.length)
 for(const r of roads)for(const i of r.i)degree[i]++
 let rounded=0
 for(const r of roads){
  if(r.t||r.b||r.ry||r.y||r.ramp||r.eight||r.join||r.m||r.i.length<3)continue
  const out=[]
  r.i.forEach((i,j)=>{
   const p=nodes[i],a=nodes[r.i[j-1]],b=nodes[r.i[j+1]]
   if(!a||!b||degree[i]>1)return out.push(i)
   const l=len(p[0]-a[0],p[1]-a[1]),m=len(p[0]-b[0],p[1]-b[1])
   if(Math.min(l,m)<3.8)return out.push(i)
   const u=(p[0]-a[0])/l,v=(p[1]-a[1])/l,U=(b[0]-p[0])/m,V=(b[1]-p[1])/m,d=u*U+v*V
   if(d>.994||d<-.44)return out.push(i)
   const h=Math.min(.39*l,.39*m,9,.78*r.w/len(u-U,v-V))
   if(h<1.45)return out.push(i)
   const n=d<.67?6:4
   for(let s=0;s<=n;s++){
    const t=s/n,X=p[0]+h*(U*t*t-u*(1-t)**2),Z=p[1]+h*(V*t*t-v*(1-t)**2)
    if(s===n/2){nodes[i]=[X,Z];out.push(i)}else out.push(nodes.push([X,Z])-1)
   }
   rounded++
  })
  r.i=out
 }
 return rounded
}
export function streetMap(S,D,mai,ck){
 const G=S.rg.constructor,access=new G(12),parts=new Map(),sig=new G(24)
 const info=S.audit23={curves:S.curves,poles:0,stops:0,cuts:0,rails:0,mirrors:0,walls:0,nets:0,banks:0,signs:0}
 const inside=(x,z)=>x>D.x0&&z>D.z0&&x<D.x0+10*(D.nx-1)&&z<D.z0+10*(D.nz-1)
 const local=(x,z,q)=>{const k=ck(x,z);if(!parts.has(k))parts.set(k,[]);parts.get(k).push(q)}
 for(const [k,...p]of lines)for(let j=2;j<p.length;j+=2){
  const x=p[j-2]/10-mai.ox,z=p[j-1]/10-mai.oz,X=p[j]/10-mai.ox,Z=p[j+1]/10-mai.oz
  if(!inside(x,z)&&!inside(X,Z))continue
  const l=len(X-x,Z-z);if(l<.1)continue
  const u=(X-x)/l,v=(Z-z)/l
  if(k===5){access.add({a:[x,z],b:[X,Z],u,v,l},Math.min(x,X)-6,Math.min(z,Z)-6,Math.max(x,X)+6,Math.max(z,Z)+6);continue}
  const n=Math.ceil(l/4)
  for(let i=0;i<n;i++){const X=x+u*(i+.5)*l/n,Z=z+v*(i+.5)*l/n;local(X,Z,[k,X,Z,u,v,l/n])}
 }
 S.busStops=new G(40)
 for(const [,X,Z]of stops){const x=X-mai.ox,z=Z-mai.oz;if(inside(x,z))S.busStops.add([x,z],x-28,z-28,x+28,z+28)}
 // 既存の停止線中心を横断歩道より手前に置く。同一の基準を交通と白線が使う。
 const paths=new Map();for(const p of D.paths||[]){if(!paths.has(p[5]))paths.set(p[5],[]);paths.get(p[5]).push(p)}
 for(const q of D.stp||[]){
  const [x,z,u,v,w,,id]=q
  for(const [a,b,c,d,,j]of paths.get(id)||[]){
   if(id!==j)continue
   const L=len(c-a,d-b)
   if(!L||Math.abs((c-a)*u+(d-b)*v)>.36*L)continue
   let s=(a-x)*u+(b-z)*v,e=(a-x)*v-(b-z)*u,F=(c-x)*v-(d-z)*u
   if(s>=-.45&&s<2.25&&Math.min(e,F)<w&&Math.max(e,F)>-w){
    q[0]=x-u*(2.35-s);q[1]=z-v*(2.35-s);info.stops++;break
   }
  }
  sig.add(q,x-39,z-39,x+39,z+39)
 }
 for(const q of D.sig||[]){
  const [x,z,u,v,d]=q
  if(S.roadD(x,z)>.14)continue
  // 柱を路肩へ逃がし、横腕の長さで灯器の位置を保つ
  for(let j=.25;j<=3;j+=.25){
   let delta=Math.sign(d)*j,X=x+v*delta,Z=z-u*delta
   if(Math.abs(d+delta)>8||S.roadD(X,Z)<.25||S.roadD(X,Z)>2.2||access.at(X,Z).some(s=>S.near(s,X,Z)[0]<2.5))continue
   q[0]=X;q[1]=Z;q[4]+=delta;info.poles++;break
  }
 }
 const before=(x,z,u,v,max)=>sig.at(x,z).find(([a,b,U,V,w])=>u*U+v*V>.95&&(a-x)*u+(b-z)*v>-.3&&(a-x)*u+(b-z)*v<max&&Math.abs((x-a)*v-(z-b)*u)<=w+.35)
 function paint(dec){
  const out=[]
  for(let m of dec){
   let [x,z,u,v,t,w]=m
   if(t===0){
    const q=sig.at(x,z).find(q=>len(x-q[0],z-q[1])<3&&q[2]*u+q[3]*v>.94)
    if(q){const h=(q[0]-x)*u+(q[1]-z)*v;m=[x+h*u,z+h*v,u,v,0,w]}
   }
   out.push(m)
   if(t!==4||!before(x,z,u,v,16))continue
   // 既設の右折矢印を一つ手前にも予告。分岐や横断歩道には重ねない
   const X=x-14*u,Z=z-14*v
   if(S.roadD(X,Z)<-1.1&&S.rg.at(X,Z).some(s=>s.r.l>=2&&Math.abs(s.u*u+s.v*v)>.98&&S.near(s,X,Z)[0]<s.r.w/2)&&!dec.some(q=>len(q[0]-X,q[1]-Z)<6)&&!S.rg.at(X,Z).some(s=>Math.abs(s.u*u+s.v*v)<.8&&S.near(s,X,Z)[0]<s.r.w/2+4))out.push([X,Z,u,v,t,w])
  }
  return out
 }
 function cut(x,z,u,v,r){
  let best=10
  for(const s of access.at(x,z))if(Math.abs(s.u*u+s.v*v)<.92)best=Math.min(best,S.near(s,x,z)[0]-2.8)
  for(const s of S.rg.at(x,z))if(s.r!==r&&s.r.c===7&&Math.abs(s.u*u+s.v*v)<.92)best=Math.min(best,S.near(s,x,z)[0]-Math.max(2.55,s.r.w*.5))
  return clamp(best/1.25,0,1)
 }
 function site(p0,p,m,sg,shop){
  const tag=facades[mai.id]?.[p0.join(',')]
  if(!tag||tag[0]<0||!m||(!tag[3]&&(m[2]>=0||shop>=0)))return m
  const [i,s]=tag,[x,z]=p[i],[X,Z]=p[(i+1)%p.length],l=len(X-x,Z-z),nx=(Z-z)/l,nz=(x-X)/l
  if(l<5||S.roadD((x+X)/2,(z+Z)/2)<.75)return m
  // 保持済みの看板だけを、入口の判明した壁へ移す。
  if(tag[3]&&shop<0)for(const q of sg){
   if(!q[0]||q[5]>l*1.2||!p.some(([a,b],j)=>len((a+p[(j+1)%p.length][0])/2-q[1],(b+p[(j+1)%p.length][1])/2-q[2])<.55))continue
   q[1]=(x+X)/2;q[2]=(z+Z)/2;q[3]=nx;q[4]=nz;q[5]=l;info.signs++;break
  }
  const out=m.slice();out[2]=i;out[3]=clamp(s,180,820);return out
 }
 return {parts,paint,cut,site,roof:p=>facades[mai.id]?.[p.join(',')]?.[2],solid:(x,z,u,v)=>before(x,z,u,v,28)||before(x,z,-u,-v,28)}
}

// 地図上の構造物と地形から補う路肩を分けて生成する。区画が離れれば一緒に破棄。
export function landscape(A,ci,C,S,R,gb,gl,obox){
 const H=S.H,info=S.audit23,iron=[.45,.5,.51],gray=[.29,.28,.25],black=[.055,.06,.064]
 const box=(x,z,u,v,l,w,a,b,c)=>obox(gb,x,z,u,v,l,w,a,b,c,1)
 const mapped=A.parts.get(ci)||[],guards=mapped.filter(q=>q[0]===1)
 function wall(x,z,u,v,l,h,k,net=false){
  const y=H(x,z)
  if(k===1){
   box(x,z,u,v,l+.055,.085,y+.49,y+.76,iron);box(x,z,u,v,l+.06,.1,y+.6,y+.64,gray)
   box(x,z,u,v,.1,.1,y-.36,y+.82,gray);box(x,z,u,v,.13,.13,y+.81,y+.88,[.95,.61,.13]);info.rails++
  }else if(k===2){
   box(x,z,u,v,l+.035,.28,y-.75,y+h,gray)
   box(x,z,u,v,l+.05,.36,y+h,y+h+.1,iron)
   box(x,z,u,v,.06,.32,y-.3,y+h,black);info.walls++
   if(net){
    box(x,z,u,v,.08,.08,y+h,y+h+2.35,black)
    for(let t=.12;t<2.4;t+=.38)box(x,z,u,v,l+.03,.024,y+h+t,y+h+t+.032,black)
    for(let t=-l/2;t<l/2;t+=.48)box(x+u*t,z+v*t,u,v,.022,.025,y+h,y+h+2.35,black)
    info.nets++
   }
  }else{
   // 堤防の天端。既設歩道・車道のない箇所だけを砂利敷きにする。
   if(S.roadD(x,z)<2||S.inB(x,z)||S.onDeck(x,z))return
   const pt=(a,b,r,col)=>{let X=x+u*a-v*b,Z=z+v*a+u*b;return gl.v(X,H(X,Z)+r,Z,0,1,0,0,0,col)}
   for(const [d,e,h,col] of [[-1,1,.047,[.34,.30,.23]],[-1.85,-1,.04,[.18,.25,.085]],[1,1.85,.04,[.18,.25,.085]]])gl.q(pt(-l/2,d,h,col),pt(l/2,d,h,col),pt(l/2,e,h,col),pt(-l/2,e,h,col))
   for(let j=0;j<4;j++){const a=l*(j-1.7)/5,b=.72*Math.sin(j*5+x),c=j%2?gray:iron;gl.t(pt(a,b,.06,c),pt(a+.12,b,.06,c),pt(a,b+.08,.06,c))}
   info.banks++
  }
 }
 for(const [k,x,z,u,v,l] of mapped){
  if(S.roadD(x,z)<.14||S.onDeck(x,z)||S.inB(x,z))continue
  wall(x,z,u,v,l,clamp(Math.abs(H(x-v*3,z+u*3)-H(x+v*3,z-u*3)),.72,3),k)
 }
 let lastMirror
 for(const [r,i0,i1]of R){
  if(r.b||r.t||r.ry||r.m||r.d||r.ramp||r.c>5||r.w<2.8)continue
  for(let i=i0;i<=i1;i++){
   const a=r.p[i-1],b=r.p[i],L=r.L[i]-r.L[i-1]
   if(L<.9)continue
   const u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,N=Math.ceil(L/4)
   for(let j=0;j<N;j++){
    const t=(j+.5)*L/N,x=a[0]+u*t,z=a[1]+v*t,y=H(x,z)
    if(y<33)continue
    for(const d of [-1,1]){
     const o=(r.w/2+.67)*d,X=x-v*o,Z=z+u*o,delta=H(X-v*5*d,Z+u*5*d)-y
     if(delta> -1.65&&delta<2.45||S.roadD(X,Z)<.24||S.inB(X,Z)||S.onDeck(X,Z)||A.cut(X,Z,u,v,r)<1||guards.some(q=>len(q[1]-X,q[2]-Z)<4))continue
     if(delta<0)wall(X,Z,u,v,L/N,0,1)
     else wall(X,Z,u,v,L/N,clamp(delta*.51,1,3.9),2,delta>4.3&&L/N>2)
    }
   }
   if(!r.p[i+1]||H(...b)<33)continue
   const c=r.p[i+1],turn=Math.atan2(u*(c[1]-b[1])-v*(c[0]-b[0]),u*(c[0]-b[0])+v*(c[1]-b[1]))
   if(Math.abs(turn)<.29)continue
   const o=-Math.sign(turn)*(r.w/2+1.06),x=b[0]-v*o,z=b[1]+u*o,y=H(x,z)
   if(S.roadD(x,z)<.42||S.inB(x,z)||S.onDeck(x,z)||lastMirror&&len(x-lastMirror[0],z-lastMirror[1])<14)continue
   lastMirror=[x,z];const orange=[.94,.19,.018]
   box(x,z,u,v,.083,.083,y-.1,y+2.74,orange)
   for(let j=0;j<12;j++){
    const p=(k,r,off,col)=>{let a=k*Math.PI/6,t=r*Math.cos(a);return gb.v(x-v*t-u*off,y+2.72+Math.sin(a)*r,z+u*t-v*off,-u,0,-v,0,0,col)}
    for(const [r,h,C]of [[.41,.01,orange],[.35,.055,j<6?[.4,.57,.72]:[.17,.23,.21]]])gb.t(p(j,r,h,C),p(j+1,r,h,C),p(0,0,h,C))
   }
   info.mirrors++
  }
 }
}
