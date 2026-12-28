// 実際に進入できる道路の向きを使う。道の途中から出発し、目的地に近い道路上で終了する。
const hypot=Math.hypot,cl=(x,l,h)=>Math.max(l,Math.min(h,x));
import {slip} from './bypass.js'
import {mai} from './mai.js'
export function router(S,walks){
 const points=S.nodes.slice(),ids=new Map(points.map(([x,z],i)=>[Math.round(x*10)+','+Math.round(z*10),i]));
 const edges=[],adj=points.map(()=>[]);
 function link(a,b,r,k){
  const A=points[a],B=points[b],l=hypot(A[0]-B[0],A[1]-B[1]);
  if(l<.01||[A,B].some(([x,z])=>x< -2154||x>4154||z< -5154||z>1554))return;
  const e={a,b,r,k,x:A[0],z:A[1],u:(B[0]-A[0])/l,v:(B[1]-A[1])/l,l};
  edges.push(e);adj[a].push(e);adj[b].push(e)
 }
 for(const r of S.roads)for(let k=1;k<r.i.length;k++)link(r.i[k-1],r.i[k],r,k);
 for(const [kind,p] of walks.paths){
  const r={c:9,w:1.8,kind};let a;
  for(let i=0;i<p.length;i+=2){
   const id=p[i]+','+p[i+1];let b=ids.get(id);
   if(b===undefined){b=points.length;points.push([p[i]/10,p[i+1]/10]);ids.set(id,b);adj.push([])}
   if(i)link(a,b,r,1);a=b
  }
 }
 const allow=(r,car)=>car?r.c<=7:!r.m&&!r.fly&&!r.ramp&&!(r.eight&&r.b);
 // 単独で閉じている庭園内の小径を目的地にすると街路から到達できない。
 const joined=new Set(),todo=[mai.home?points.findIndex((p,i)=>adj[i].length>2&&hypot(...p)<200):widest()];
 function widest(){const seen=new Uint8Array(points.length);let b=-1,m=0;for(let s=0;s<points.length;s++){if(seen[s]||adj[s].length<2)continue;const q=[s];seen[s]=1;let n=0;while(q.length){const i=q.pop();n++;for(const e of adj[i])if(allow(e.r,false)){const j=e.a===i?e.b:e.a;if(!seen[j]){seen[j]=1;q.push(j)}}}if(n>m){m=n;b=s}}return b}
 while(todo.length){const i=todo.pop();if(i<0||joined.has(i))continue;joined.add(i);
  for(const e of adj[i])if(allow(e.r,false))todo.push(e.a===i?e.b:e.a)
 }
 const cost=(r,car)=>r.rn?car?2.4:1.15:car?r.m?.6:[.8,.86,.91,.96,1.04,1.18,1.32,1.75][r.c]:r.c===9?.83:r.eight?1.8:1;
 // 優先度付きキュー
 function solve(F,p,car){
  const dist=new Float64Array(points.length).fill(Infinity),from=[],queue=[],end=new Map();
  let best=Infinity,path=null;
  function put(id,d,step){
   if(d>=dist[id])return;
   dist[id]=d;from[id]=step;let n=queue.length;
   while(n){const j=(n-1)>>1;if(queue[j][0]<=d)break;queue[n]=queue[j];n=j}
   queue[n]=[d,id]
  }
  function pop(){
   const q=queue[0],a=queue.pop();if(queue.length){
    let k=0;while(k*2+1<queue.length){let j=k*2+1;if(j+1<queue.length&&queue[j+1][0]<queue[j][0])j++;
     if(queue[j][0]>=a[0])break;queue[k]=queue[j];k=j}
    queue[k]=a
   }return q
  }
  function closest(x,z,source){
   let list=[],m=Infinity;
   for(const e of edges){
    if(!allow(e.r,car)||!car&&!joined.has(e.a))continue;
    const dx=x-e.x,dz=z-e.z,t=cl(dx*e.u+dz*e.v,0,e.l),d=hypot(dx-e.u*t,dz-e.v*t);
    if(d>m+48)continue;
    const extra=source&&e.r.fly&&Math.abs(F.y-e.r.yf(e.r.L[e.k-1]+t))>2?90:0;
    const v=d+extra;
    m=Math.min(m,v);list.push({e,t,d:v})
   }
   return list.filter(q=>q.d<=m+(source?(car?2.6:14):40)).sort((a,b)=>a.d-b.d).slice(0,source?18:40)
  }
  const sources=closest(F.x,F.z,true),targets=closest(p[1],p[2],false);
  const step=(e,x,y,prev)=>({e,x,y,prev});
  for(const {e,t,d} of targets){
   for(const dir of car&&e.r.o?[1]:[1,-1]){
    const id=dir>0?e.a:e.b,s=dir>0?0:e.l;
    if(!end.has(id))end.set(id,[]);
    end.get(id).push([e,s,t,d*5.5+Math.abs(t-s)*cost(e.r,car)])
   }
  }
  for(const {e,t,d}of sources){
   if(car&&d>sources[0].d+.85&&e.r.o&&sources[0].e.r.o)continue;
   for(const dir of car&&e.r.o?[1]:[1,-1]){
    const id=dir>0?e.b:e.a,s=dir>0?e.l:0;
    const start=d*5+(car?Math.max(0,(-Math.sin(F.yaw)*e.u-Math.cos(F.yaw)*e.v)*-dir)*54:0);
    put(id,start+Math.abs(s-t)*cost(e.r,car),step(e,t,s,null));
    for(const tar of targets)if(tar.e===e&&(tar.t-t)*dir>=0){
     const c=start+Math.abs(tar.t-t)*cost(e.r,car)+tar.d*5.5;
     if(c<best){best=c;path=step(e,t,tar.t,null)}
    }
   }
  }
  while(queue.length){
   const [d,id]=pop();if(d!==dist[id])continue;if(d>best)break;
   const prev=from[id];
   for(const [e,s,t,c] of end.get(id)||[])if(d+c<best){best=d+c;path=step(e,s,t,prev)}
   for(const e of adj[id]){
    if(!allow(e.r,car))continue;
    const dir=e.a===id?1:-1;if(car&&e.r.o&&dir===-1)continue;
    const dest=dir>0?e.b:e.a;
    const dot=(e.u*prev.e.u+e.v*prev.e.v)*Math.sign(prev.y-prev.x)*dir;
    const c=d+cost(e.r,car)*e.l+(car&&dot<.74?(dot<-.68?68:6):0);
    if(c<dist[dest])put(dest,c,step(e,dir>0?0:e.l,dir>0?e.l:0,prev))
   }
  }
  if(!path)return null;
  const segs=[];for(let a=path;a;a=a.prev)if(Math.abs(a.y-a.x)>.01||!a.prev&&!segs.length)segs.push(a);
  segs.reverse();let total=0;
  for(let j=0;j<segs.length;j++){
   const q=segs[j],e=q.e,r=e.r,dir=q.y>=q.x?1:-1;
   const o=car?(r.o?(r.l>1?r.w*.25:0):Math.min(3.35,r.w*.25)):r.c>=8?0:r.w/2+.83;
   q.u=e.u*dir;q.v=e.v*dir;q.l=Math.abs(q.y-q.x);q.s=total;total+=q.l;q.o=o;
   q.pos=d=>{const t=q.x+dir*d,lane=car&&r.join?slip(r,r.L[e.k-1]+t):o;return[e.x+e.u*t+q.v*lane,e.z+e.v*t-q.u*lane,r.yf?r.yf(r.L[e.k-1]+t):null]};
  }
  return {segs,total}
 }
 return solve
}
export function track(route,x,z,lo=0){
 let hit=null,min=1e6;
 for(const q of route.segs){
  if(q.s+q.l<lo-8)continue;if(q.s>lo+118&&hit)break;
  const [a,b]=q.pos(0),d=cl((x-a)*q.u+(z-b)*q.v,0,q.l),dist=hypot(x-a-q.u*d,z-b-q.v*d);
  if(dist<min){min=dist;hit={d:q.s+d,dist,q}}
 }
 return hit
}