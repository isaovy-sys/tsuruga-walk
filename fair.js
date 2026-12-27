// フェアモール福井。道路の接続点は地図と共用。敷地の長軸は真北より約2.5°東。
const L=Math.hypot,cos=Math.cos,sin=Math.sin
const east=(x,z)=>z< -3609&&z> -3996&&x>(z< -3697?2450-(z+3900)*.044:2406)&&x<Math.min(2575,2473-(z+3593)*.348-5)
const west=(x,z)=>x>2230&&x<2320&&z> -3815&&z< -3740
export function mallRoads(roads,nodes){
 const node=(x,z)=>nodes.push([x,z])-1
 const find=(x,z)=>nodes.findIndex(p=>p[0]===x&&p[1]===z)
 const enter=find(2505.4,-3686.2),exit=find(2550.3,-3813.3)
 for(const r of roads){
  if(r.c!==7)continue
  if(!r.i.some(n=>east(...nodes[n])))continue
  r.lot=true;r.w=r.o?5.6:6.2
  if(r.i.includes(find(2458.5,-3805.5))&&!r.o)r.w=7.2
  if(r.i[0]===enter){
   // 入口は左へ開いてから場内の直線へ
   r.i.splice(1,0,...[[2505,-3691],[2502,-3696],[2493,-3705],[2489,-3711],[2487,-3719]].map(p=>node(...p)))
   r.gate=1
  }else if(r.i.at(-1)===exit){
   r.i.splice(-2,1,...[[2536,-3802.2],[2542,-3804.3],[2546.5,-3807.2],[2549,-3810.3]].map(p=>node(...p)))
   r.gate=2
  }
 }
 const a=find(2248.5,-3820.9),b=find(2326.6,-3759.1)
 if(a<0||b<0)return
 const add=i=>roads.push({c:7,w:6,l:2,o:0,b:0,n:'',lot:true,i})
 const rows=[-3807,-3790,-3770,-3753].map(z=>[node(2248-(z+3807)*.044,z),node(2313-(z+3807)*.044,z+2.9)])
 for(const row of rows)add(row)
 add([a,...rows.map(r=>r[0])]);const m=node(2311,-3759.8)
 add([...rows.slice(0,3).map(r=>r[1]),m,rows[3][1]]);add([m,b])
}
// 通路の間に背中合わせの駐車列を配置。
export function mallLot(C,S){
 const keep=([x,z])=>!east(x,z)&&!west(x,z)
 C.park=C.park.filter(keep);C.slots=C.slots.filter(keep)
 C.tr=C.tr.filter(([x,z])=>!(x>2473&&x<2507&&z< -3617&&z> -3710||x>2520&&x<2559&&z< -3795&&z> -3821))
 C.lamp=C.lamp.filter(([x,z])=>Math.hypot(x-2499,z+3681)>4&&Math.hypot(x-2544,z+3807)>7)
 const rows=[],stops=C.stopsFair=[]
 function pair(x,z,length,a){
  const u=cos(a),v=sin(a)
  for(let j=0;j<Math.floor(length/2.58);j++){
   for(const side of [-1,1]){
    const t=1.29+j*2.58,X=x+u*t-side*v*2.52,Z=z+v*t+side*u*2.52
    if([[2306,-3763],[2470,-3907],[2502,-3876],[2492,-3750],[2428,-3658],[2274,-3762]].some(([x,z])=>Math.hypot(X-x,Z-z)<4.3))continue
    if(S.roadD(X,Z)<2.42||S.roadD(X-side*v*2,Z+side*u*2)<.12)continue
    const r=[X,Z,a+Math.PI/2,side<0?1:0]
    rows.push(r);stops.push([X+v*side*1.7,Z-u*side*1.7,u,v])
    const seed=Math.abs(sin(X*39.17+Z*7.23)*41719)%1
    if(seed<(X<2400?.43:X<2493?.64:.42))C.park.push(r.slice(0,3))
   }
  }
 }
 for(const [z,len,n]of [[-3984,48,3],[-3925,56,5],[-3860,39,4]]){
  for(let i=0;i<n;i++)pair(2472-(z+3930)*.044+i*16.15,z+i*.69,len,Math.PI/2+.044)
 }
 for(let j=0;j<5;j++){
  let z=-3785.4+17.1*j,x=2462.8-.044*(z+3785)
  pair(x,z,22,.044);if(j<3)pair(x+31.7,z+1.4,22-5.7*j,.044)
 }
 for(let j=0;j<4;j++){
  pair(2420-j*.74,-3684.4+j*17.3,28,.044)
  if(j<3)pair(2457-j*.74,-3682.6+j*17.3,19-j*5,.044)
 }
 for(let j=0;j<3;j++)pair(2252-j*.74,-3798.3+j*18,56,.044)
 C.slots.push(...rows)
}

export function mallSurface(C,H,ga,gl,gb){
 const paint=[.92,.91,.82],amber=[1,.58,.045],blue=[.05,.31,.6]
 function rect(g,x,z,u,v,l,w,y,c){
  const pt=(a,b)=>{
   const X=x+u*l*a-v*w*b,Z=z+v*l*a+u*w*b
   return g.v(X,H(X,Z)+y,Z,0,1,0,X/5,Z/5,c)
  }
  g.q(pt(-.5,-.5),pt(-.5,.5),pt(.5,.5),pt(.5,-.5))
 }
 // 同じ地形に沿わせた舗装。車道より下、区画線より下。
 for(let x=2232;x<2578;x+=4)for(let z=-3994;z< -3610;z+=4){
  if(!west(x,z)&&!east(x,z))continue
  const k=.88+.09*Math.sin(x*.17+z*.11)**2
  rect(ga,x,z,1,0,4,4,.024,[k,k,k])
 }
 for(const [x,z,u,v]of C.stopsFair){
  rect(gb,x,z,u,v,1.55,.28,.105,[.49,.49,.46])
  for(const a of [-.55,.55])rect(gl,x+u*a,z+v*a,u,v,.17,.24,.114,amber)
 }
 const line=(x,z,a,l,w,c=paint,y=.084)=>rect(gl,x,z,cos(a),sin(a),l,w,y,c)
 function arrow(x,z,a){
  line(x,z,a,3,.23)
  for(const s of [-1,1])line(x+cos(a)*.97-sin(a)*s*.35,z+sin(a)*.97+cos(a)*s*.35,a-.57*s,1.34,.22)
 }
 for(const q of [[2497,-3701,-2.36],[2487,-3720,-1.61],[2488.5,-3767,-1.526],[2490,-3799,-1.526],[2500,-3803.3,.05],[2524,-3801.9,.05],[2543,-3805,-.56]])arrow(...q)
 // 進入路と出口の外側線。交差する場内通路は開けておく。
 function edges(points){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z,l=L(dx,dz),a=Math.atan2(dz,dx)
   for(let j=.5;j<l;j++)for(const s of [-1,1]){
    let X=x+(dx*j-dz*s*2.61)/l,Z=z+(dz*j+dx*s*2.61)/l
    const cross=points.length===4?Math.abs(X-2509)<3||Math.abs(X-2528)<3:Z<-3720&&Math.abs((Z+3725+1700+8.5)%17-8.5)<3.4
    if(!cross||j%2<1)line(X,Z,a,.99,.155,cross?amber:paint)
   }
  }
 }
 edges([[2502,-3696],[2493,-3705],[2489,-3711],[2487,-3719],[2486.7,-3728.1],[2489.7,-3792.6]])
 edges([[2495,-3803.6],[2528,-3801.6],[2536,-3802.2],[2542,-3804.3]])
 for(let j=-4;j<=4;j++)line(2497+j*.68,-3701-j*.68,.79,2.8,.39)
 for(let d=-1;d<=1;d++)line(2500+d*1.3,-3690+d*3,-1.23,2,.18)
 for(let d=0;d<10;d++)line(2510+d*2,-3809+d*.045,1.59,3.7,.14)
 line(2538,-3802.8,1.28,4.8,.42)
 for(const [x,z] of [[2455.6,-3742],[2458.5,-3801],[2461,-3851],[2462.6,-3896],[2465,-3945],[2415,-3676]]){
  for(let j=-6;j<=6;j++)line(x+j*.86,z+j*.039,1.615,3.26,.44)
  for(const d of [-4,4])line(x-.044*d,z+d,.044,5.5,.29)
 }
 for(const [x,z]of [[2467,-3809],[2468,-3857],[2472,-3944]]){
  line(x,z,.044,5.3,3.6,blue,.077)
  for(const d of [-1.72,1.72])line(x-.044*d,z+d,.044,5.3,.11)
  for(let j=0;j<12;j++){let a=j*Math.PI/6;line(x+.65*cos(a),z+.65*sin(a),a+Math.PI/2,.36,.11)}
  line(x+.7,z-.42,1.57,1.37,.18);line(x+.29,z+.14,0,1,.16)
  line(x+.67,z-1.28,0,.31,.31)
 }
}
