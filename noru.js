// 車の乗り降り。運転席のドア（右）まで歩き、取っ手を引いて、左足から乗りこむ。降りる時は逆にたどる。
// 体の形は tools/people/bake.js がこの時間割で作り、ここでは同じ時間割でドアを動かす。座標は車の中心から、右 +x、前 -z、m
export const LONG=2.5,SPOT=[1.32,.17,1.48] // 立つ場所と体の向き
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},OPEN=.98
export const door=t=>OPEN*ease((t-.34)/.5)*(1-ease((t-1.86)/.44))
// ドアの付け根から r、厚み d の所
export const onDoor=(t,r,d,y)=>{const a=door(t),c=Math.cos(a),s=Math.sin(a);return[.797+d*c+r*s,y,-1.016-d*s+r*c]}
export function boarding({P,C,S,wet,sit,first,car}){
 let N=null;const w=(x,z)=>{const c=Math.cos(C.yaw),s=Math.sin(C.yaw);return[C.x+x*c+z*s,C.z-x*s+z*c]}
 const loc=()=>{const x=P.x-C.x,z=P.z-C.z,c=Math.cos(C.yaw),s=Math.sin(C.yaw);return[x*c-z*s,x*s+z*c]}
 const clear=(x,z)=>{const q=w(x,z);return!S.inB(...q)&&!wet(...q)}
 const body=()=>sit()&&clear(SPOT[0],SPOT[1])&&clear(1.5,-.4)
 function route(){const[x,z]=loc(),G=[SPOT[0],SPOT[1]];if(x>=1.15)return[G];const way=c=>x<-.9&&Math.abs(z)<2.6?[[Math.min(x,-1.35),c],[1.4,c],G]:[[1.4,c],G],len=R=>{let a=[x,z],l=0;for(const b of R){l+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b}return l},ok=R=>{let a=[x,z];for(const b of R){for(let k=.25;k<=1;k+=.25)if(!clear(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k))return false;a=b}return true}
  if(Math.abs(z)>2.6)return[way(Math.sign(z)*2.85)].find(ok);return[way(2.85),way(-2.85)].sort((a,b)=>len(a)-len(b)).find(ok)}
 const api={get on(){return!!N},get t(){return N?.k??0},get walking(){return!!N?.path},
  // 動きの途中で場所を移した時など
  stop(){if(N){N=null;C.doorTime=C.doorAngle=0}},
  enter(){const path=body()&&route();if(!path)return false;N={dir:1,k:0,path,u:0,wait:0};return true},
  leave(){if(!body())return false;N={dir:-1,k:LONG};car(false);return true},
  // 乗りこんでいる最中の音と操作の切りかえ。座り終える少し前にエンジンがかかる
  get seated(){return!N||!N.path&&N.dir>0&&N.k>LONG-.12},
  tick(dt){if(!N)return;const me=sit();
   if(N.path){N.u+=dt;const l=loc(),g=N.path[0],dx=g[0]-l[0],dz=g[1]-l[1],d=Math.hypot(dx,dz);let left=d;for(let i=1;i<N.path.length;i++)left+=Math.hypot(N.path[i][0]-N.path[i-1][0],N.path[i][1]-N.path[i-1][1])
    const m=Math.min(d,(left>2.6?4.6:2.5)*dt),q=d>1e-4?w(l[0]+dx/d*m,l[1]+dz/d*m):w(...g);P.x=q[0];P.z=q[1]
    if(d-m<.02&&N.path.length>1)N.path.shift();else if(d-m<.02){N.wait+=dt;me.aim(C.yaw+SPOT[2]);if(N.wait>.2)N.path=null}
    if(N.u>6)N.path=null;if(!N.path)car(true);return}
   N.k+=N.dir*dt*(N.dir>0?1.08:1.2);const a=door(N.k);C.doorAngle=a;C.doorTime=a>.001?Math.max(.0001,(C.doorTime||0)+dt):0
   if(N.k>=LONG||N.k<=0){const out=N.dir<0;C.doorTime=C.doorAngle=0;N=null;if(out){const q=w(SPOT[0],SPOT[1]);P.x=q[0];P.z=q[1];P.y=S.floor(P.x,P.z);me.put(P.x,P.z,C.yaw+SPOT[2])}}}}
 return api
}
