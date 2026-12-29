// 大聖寺駅。地理院の航空写真と駅の外周から、ホーム上屋と駅舎を分離。
export function plazaRoads(D){
 if(D.id!=='1_-5')return
 for(const r of D.roads){
  if(r.c!==4||!r.o||r.i.length<2)continue
  const at=(j,x,z)=>{const k=r.i.at(j)*2;return Math.hypot(D.nodes[k]/10-x,D.nodes[k+1]/10-z)<1}
  if(at(0,3324,-668)&&at(-1,3347,-625))r.w=9
  if(at(0,3347,-625)&&at(-1,3324,-668))r.w=10.4
 }
}
export function station(kit,C){
 const {lin,H,obox,gbf,solid,blk}=kit
 const u=.756,v=-.6546,X=3334.9,Z=-584.4,y=H(X,Z),g=gbf('plain',X,Z)
 const point=(a,b)=>[X+a*u-b*v,Z+a*v+b*u]
 const white=lin(226,225,216),grey=lin(151,154,149),steel=lin(60,68,74),glass=lin(54,82,96),wood=lin(141,96,67),blue=lin(39,90,138)
 function box(a,b,w,d,h,t,c){obox(g,...point(a,b),u,v,w,d,y+h,y+t,c,1)}
 function hall(a,b,w,d,h){
  box(a,b,w,d,-.85,h,white);box(a,b,w+.55,d+.55,h,h+.26,steel)
  box(a,b,w+.64,d+.64,h+.25,h+.38,grey)
  const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>point(a+i*w/2,b+j*d/2))
  solid(p,y+h,y-.5);p.forEach((q,i)=>blk(q,p[(i+1)%4]))
 }
 hall(12.5,6.1,25,12.2,4.65);hall(31.6,7.2,13.2,11,4.1)
 box(20,6,10,11.9,4.65,7.35,white);box(20,6,10.6,12.45,7.35,7.66,steel)
 for(let i=0;i<5;i++){box(16.1+i*1.94,0,1.65,.15,5.14,6.73,glass);box(16.1+i*1.94,-.09,.065,.1,5.14,6.73,grey)}
 for(let i=0;i<12;i++){
  const a=1.06+i*2.07
  box(a,-.07,1.96,.16,i<3?.09:.4,3.22,glass)
  for(const j of [-.97,0,.97])box(a+j,-.18,.068,.12,.08,3.26,steel)
  box(a,-.17,2,.09,2.38,2.46,grey)
 }
 for(let j=0;j<46;j++)box(7+j*.38,-.24,.105,.21,3.28,4.53,wood)
 box(3,-1.65,8.4,3.8,3.29,3.57,steel);box(3,-1.65,8.5,3.85,3.57,3.76,white)
 for(const x of [-.8,6.8])box(x,-3.2,.22,.22,-.3,3.33,grey)
 box(3,-.22,7.35,.41,3.75,5.25,white)
 box(3,-.44,7.4,.12,3.75,3.9,blue)
 for(let i=0;i<6;i++)box(26.2+i*2.1,1.6,1.55,.24,.95,3.05,glass)
 const sign=(n,a,b,w,h)=>C.sg.push([n,...point(a,b),v,-u,w,6,1,0,{h,w}])
 sign('大 聖 寺 駅',3,-.51,6.1,4.55)
 sign('大聖寺ゲートウェイ',15.5,-.41,7.3,4.18)
 // 旅客ホームの上屋。支柱と連絡通路を駅前の車道から離す。
 for(const b of [15.3,25.5]){
  box(14,b,78,5.8,4.6,4.84,grey)
  for(let a=-22;a<53;a+=6)box(a,b,.24,.26,0,4.6,grey)
 }
 box(-6,20.5,4.5,14,6.4,9,white);box(-6,20.5,4.9,14.4,9,9.25,steel)
 for(const b of [15.3,25.5])box(-6,b,4.4,3.4,0,6.4,grey)
 for(let i=0;i<7;i++)box(-8.29,15+i*1.8,.12,1.46,7.1,8.5,glass)
 // 乗車位置と待合のひさし
 box(9,-7.2,17,2.35,2.72,2.89,grey)
 for(let i=1;i<=17;i+=4)box(i,-6.55,.14,.14,-.35,2.75,steel)
 for(const a of [4,13]){box(a,-6.5,3,.55,.35,.5,wood);for(const j of [-1,1])box(a+j,-6.5,.12,.44,-.2,.38,steel)}
}
