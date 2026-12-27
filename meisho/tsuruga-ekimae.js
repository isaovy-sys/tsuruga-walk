// 敦賀駅前。既存tate/tsuruga-arcadeの航空写真基準線を継承。駅前の軒は現地散策写真を参照。
// 支柱割り・軒の内部、案内板と照明の配置は推定。駅前以外の区間も含む置換用。
import {shop} from './tsuruga-shopkit.js'
export const info={名前:'敦賀の商店街アーケード',枚:'-3_9',原点:[850,-950],消す:[[9e4,9e4]],木:[],遠く:900}
const L=[['本町',[841,-1420],[829.5,-1328]],['本町',[826,-1316],[816,-1245],[806,-1183]],['神楽',[804.5,-1160],[796,-1090],[779,-968]],['本町',[859.5,-1332],[870,-1405]],['本町',[842.5,-1185],[852.5,-1272]],['神楽',[814,-1007],[821,-1067],[835.5,-1155]],['神楽',[809,-972],[814,-1007]],['神楽',[795,-867],[804,-950]],['白銀',[782.5,-790],[791,-856]],['駅前',[927.5,-642.5],[796,-716]],['駅前',[1034,-580],[935,-635]],['駅前',[829,-732.5],[945,-666]],['駅前',[959,-655],[1057.5,-594]]]
export function keidai(T,H){
 const q=shop(T,H),{R,word,frame,sign}=q
 const label={}
 for(let [i,n]of ['本町','神楽','白銀','駅前'].entries()){
  label[n]=sign(i*493,0,485,122,n+'商店街','#eae4cf','#294655',76,.64)
  for(let j of [2,113])R(i*493,j,485,7,'#346079')
 }
 const to=sign(0,150,889,185,'敦賀駅　→','#263b47','#fffcf2',117)
 const toR=sign(900,150,889,185,'←　敦賀駅','#263b47','#fffcf2',117)
 R(0,360,640,280,'#c8bba6')
 for(let j=0;j<16;j++)R(j*40,360,2,280,'#958f81')
 for(let j=0;j<4;j++)R(0,360+70*j,640,2,'#8a8176')
 const ceiling=[0,360,640,640]
 R(670,360,250,70,'#fff8dc');R(670,360,250,70,'#fff3c7',q.e)
 const light=[672,362,918,428]
 R(940,360,828,180,'#454a51')
 for(let j=0;j<13;j++)R(940,360+14*j,828,3,'#2d343c')
 const trim=[942,362,1766,538]
 R(0,667,960,272,'#706e69')
 for(let j=0;j<8;j++)for(let i=0;i<24;i++)R(i*40+1,668+j*34,38,32,['#afa69c','#b4aaa0','#bfb8af','#b7afa8'][(i*7+j*3+Math.floor(q.rnd()*4))%4])
 R(0,773,960,25,'#cca43d')
 for(let j=0;j<4;j++)for(let i=0;i<24;i++)R(i*40+2,775+j*6,36,3,'#f5d767')
 const paving=[1,668,959,937]
 R(1024,686,480,199,'#7d8483')
 for(let i=0;i<36;i++)R(1025+i*13,690,6,190,'#353a3b')
 const drain=[1025,688,1503,883]
 for(let [n,...line]of L)for(let i=1;i<line.length;i++){
  const [X,Z]=line[i-1],[A,B]=line[i],len=Math.hypot(X-A,Z-B),dx=(A-X)/len,dz=(B-Z)/len,N=Math.round(len/6),w=len/N
  const sta=n==='駅前',height=sta?4.13:3.75
  function base(u){return H(X-850+dx*u,Z+950+dz*u)}
  for(let j=0;j<N;j++){
   let x=X-850+dx*j*w,z=Z+950+dz*j*w,h=Math.max(base(j*w),base((j+1)*w)),F=frame(x,z,dx,dz,h),{box,quad}=F
   const y=height
   box(0,w,-1.76,1.76,y,y+.21,sta?ceiling:'iv','rf')
   box(0,w,-1.83,-1.71,y-.2,y+.46,sta?trim:'bl')
   box(0,w,1.64,1.76,y-.16,y+.37,'co')
   function support(u){
    for(let v of [-1.59,1.61]){
     box(u-.087,u+.087,v-.09,v+.09,-1.3,y,'co')
     if(sta){
      box(u-.135,u+.135,v-.14,v+.14,-.44,.57,'gr')
      box(u-.121,u+.121,v-.125,v+.125,.57,.65,'al')
      box(u-.168,u+.168,v-.139,v+.139,y-.38,y-.16,'al')
      box(u-.108,u+.108,v-.113,v+.113,1.09,1.14,'gd')
     }
    }
    box(u-.088,u+.088,-1.72,1.72,y-.18,y,'co')
   }
   support(0);if(j===N-1)support(w)
   if(sta){
    const P=(u,v)=>[u,H(x+dx*u+dz*v,z+dz*u-dx*v)-h+.099,v]
    for(let t=0;t<3;t++){
     const a=w*t/3,b=w*(t+1)/3
     for(let [v,V,mat]of [[-1.52,1.72,paving],[-1.81,-1.52,drain]]){
      quad([P(a,v),P(b,v),P(b,V),P(a,V)],[0,1,0],mat)
     }
    }
    for(let a of [-.18,.39])box(0,w,-1.875,-1.802,y+a,y+a+.055,'al')
    for(let v of [-.76,.76])box(0,w,v-.047,v+.047,y-.072,y,'dk')
    for(let u of [w*.25,w*.75]){
     box(u-.79,u+.79,-.22,.22,y-.131,y,'co')
     quad([[u-.69,y-.139,.138],[u+.69,y-.139,.138],[u+.69,y-.139,-.138],[u-.69,y-.139,-.138]],[0,-1,0],light)
    }
    if(j===2||j===N-3){
     box(w/2-1.4,w/2+1.4,-1.93,-1.82,y-.194,y+.46,'co')
     F.block(w/2-1.36,-1.944,2.72,.1).face(0,0,2.72,y-.16,y+.421,.005,dx>0?to:toR)
    }
   }else box(w/2-.9,w/2+.9,-.15,.15,y-.048,y,light)
   if(j%5===2){
    const u=w*.5
    for(let v of [-.83,.83])box(u-.027,u+.027,v-.025,v+.025,y-.35,y,'co')
    box(u-.073,u+.073,-1.12,1.12,y-.91,y-.298,'co')
    for(let s of [-1,1]){
     let a=u+s*.078
     quad([[a,y-.868,-s*1.064],[a,y-.868,s*1.064],[a,y-.343,s*1.064],[a,y-.343,-s*1.064]],[s,0,0],label[n])
    }
   }
  }
 }
 return q.finish()
}