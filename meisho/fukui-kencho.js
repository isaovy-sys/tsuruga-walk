// 県庁・県議会・県警。福井駅初期地図の実輪郭。bb-building.net/city/info/0313.html、0316.html、0315.html 参照。
// 県庁11階、翼の奥行きと階高は地図に準拠。塔の設備・背面等は外観推定。橋と石垣はheritage側。
import {shop} from './tsuruga-shopkit.js'
export const info={名前:'福井県庁・議事堂・警察本部',枚:'0_0',原点:[-169,-347],消す:[[0,0],[61,0],[-54,31],[37,-14],[5,33]],木:[],遠く:3000}
export function keidai(T,H){
 const q=shop(T,H),{R,g,frame,win,sign}=q,G=new T.Group()
 const C=win(0,0,880,192,{nx:12,ny:2,b:4,t:4,fr:'#202831',cur:.19,on:.38})
 const P=win(0,202,900,346,{nx:10,ny:4,b:6,t:5,fr:'#293238',on:.45})
 const A=win(0,555,605,258,{nx:6,ny:3,b:6,t:4,fr:'#525150',on:.77})
 const plaque=['福 井 県 庁','福井県議会議事堂','福井県警察本部'].map((a,i)=>sign(950,370+i*112,1000,104,a,['#857262','#937960','#9d877a'][i],'#fff1c5',81,.23,'Yu Mincho,serif'))
 R(960,0,1020,350,'#9e9488')
 for(let i=0;i<20;i++)for(let j=0;j<16;j++)R(961+i*51,j*22+1,50,21,['#c9bca9','#cbbdaa','#c7baa7'][Math.floor(q.rnd()*3)])
 const tile=[961,1,1978,348]
 const y=H(3,36)+.09,tx=.9899,tz=-.142
 const f=frame(-21.9,35.7,tx,tz,y),{box,block}=f
 // 前後に深いくぼみのある庁舎。両端の階段塔の間にガラス面を下げて配置。
 for(let s of [0,1]){
  const u=s?37:0
  box(u,u+16.1,0,64.7,-2,40.4,tile,'gr')
  const b=block(u,0,16.1,64.7)
  for(let side of [0,2]){
   const v=(s===1)===(side===0)?1.92:14.18
   for(let j=0;j<11;j++){
    const Y=3.66*j
    b.face(side,v-.81,v+.81,.76+Y,3.1+Y,.08,'bk')
    b.slab(side,0,16.1,Y+.17,Y+.24,.075,'iv')
   }
   for(let t of [-1,1])b.slab(side,v+t- .13,v+t+.13,.14,40.4,.36,'iv')
  }
  const side=s?1:3
  for(let j=0;j<11;j++){
   const Y=3.66*j
   b.face(side,.35,64.35,Y+.69,Y+3.01,.034,C,1)
   b.slab(side,0,64.7,Y-.37,Y+.72,.76,tile)
   b.slab(side,0,64.7,Y+.65,Y+.81,.81,'iv')
   for(let l=1;l<12;l++)b.slab(side,l*5.39-.055,l*5.39+.055,Y+.7,Y+3.23,.16,'gr')
  }
  b.ring(40.12,40.65,.18,'st')
 }
 box(16,37.1,6.47,59.88,-2,40.3,'bk','gr')
 const front=block(16,6.47,21.1,53.41)
 for(let s of [0,2]){
  for(let j=0;j<11;j++){
   let Y=j*3.66
   front.face(s,.05,21.02,Y+.11,Y+3.38,.044,j<3?P:C,1)
   front.slab(s,0,21.1,Y+3.29,Y+3.7,.56,'gr')
   if(j>=3)front.slab(s,0,21.1,Y+3.37,Y+3.62,.64,'iv')
  }
  for(let i=1;i<8;i++)front.slab(s,i*2.64-.056,i*2.64+.056,0,38,.125,'co')
  front.slab(s,0,21.1,37,40.38,.53,tile)
 }
 box(18.8,34.3,-14.15,6.6,4.21,4.88,'st','rf')
 box(22.55,30.55,-14.18,6.45,4.79,5.14,'iv')
 for(let j=0;j<5;j++)for(let u of [19,33.55])box(u,u+.59,-13.84+j*4.48,-13.26+j*4.48,-1,4.26,'gr')
 for(let j=0;j<10;j++)box(19.5,33.6,-14.18+j*.38,-13.78+j*.38,-1,.094*j,'st')
 front.face(0,6.71,14.39,4.29,5.03,20.68,plaque[0])
 // 中庭のトップライト、機械室と排気口
 box(18,35,14,50,40.2,41.2,'gr')
 for(let j=0;j<7;j++)box(22,31,15+j*5,19.54+j*5,41.18,41.69,'al',P)
 for(let s of [18,32])for(let j=0;j<10;j++)box(s,s+2.54,15+j*3.42,18+j*3.42,41.18,42.41,'al','iv')
 for(let j=0;j<6;j++)box(2,12,5+j*9.4,11.2+j*9.4,40.46,40.8,'co',C)
 // 議事堂と県警
 function office(X,Z,w,d,h,N,police){
  const F=frame(X,Z,tx,tz,H(X,Z)),{box,block}=F,b=block(0,0,w,d)
  box(0,w,0,d,-2,h,tile,'gr')
  b.ring(h-.39,h+.29,.29,'iv')
  for(let s=0;s<4;s++)for(let j=0;j<N;j++){
   const l=b.len(s),Y=j*h/N
   if(!s&&police)continue
   b.face(s,.36,l-.36,Y+1.06,Y+h/N-.52,.04,C,1)
   b.slab(s,0,l,Y+.17,Y+.91,.33,police?'iv':tile)
   if(!police)for(let i=1;i<l/5;i++)b.slab(s,i*5-.2,i*5+.21,Y,Y+h/N,.36,'st')
  }
  if(police){
   b.face(0,10.2,w-.61,.41,16.21,.16,P,1)
   for(let i=0;i<14;i++)b.face(0,1.53+1.68*i,1.99+1.68*i,18.36,20.64,.08,'bk')
   for(let j=0;j<3;j++)for(let i=0;i<4;i++)b.face(0,2.7+1.6*i,3.24+1.6*i,6.8+j*3.58,9.1+j*3.58,.09,'bk')
   box(5.5,22,3,20,h,h+2.5,'gr')
  }else{
   box(6,22,15,30,h,h+3.35,'be','iv')
   box(5,23,14,31,h+3.13,h+3.57,'iv')
   box(1,w-1,-5.8,.15,4.13,4.6,'st')
   for(let u of [2,9,18,w-2])box(u,u+.41,-5.35,-4.96,-1,4.3,'gr')
   for(let j=0;j<7;j++)box(6,21,-5.8+j*.41,-5.34+j*.41,-.23,.14*j,'st')
   b.face(0,8,20,7,8.39,.47,plaque[1])
  }
  b.face(0,10,w-2,.5,3.83,.225,A,1)
  if(police){
   box(13,20,-2.1,-1.37,-1.1,1.39,'st')
   b.face(0,13,20,.29,1.18,2.11,plaque[2])
  }
 }
 office(52.5,31.4,28.1,32.62,12.4,3,false)
 box(79.25,100.16,31.8,60,-2,11.6,tile,'gr')
 for(let j=0;j<3;j++)block(79.25,31.8,20.91,28.2).face(1,.41,27.81,1.3+j*3.8,3.3+j*3.8,.05,C,1)
 box(52.9,77.5,42.92,46.4,7,10.65,'iv','gr')
 block(52.9,42.92,24.6,3.48).face(0,.1,24.5,7.5,10.26,.07,P,1)
 office(-63.4,65.6,26.02,62.1,21.7,6,true)
 // 赤白鉄塔。四方に先細りの脚と筋交い。
 for(const [x,z,yb,h,w] of [[-48,51,H(-63.4,65.6)+21.65,22,2],[1,1,y+41.6,12,1.1]]){
  for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const D=frame(x,z,a,b,yb)
   for(let i=0;i<10;i++){
    const r=w*(1-i*.09),s=r-w*.09,u=h*i/10,v=h*(i+1)/10,c=Math.floor(i/2)%2?'wh':'rd'
    const beam=(j,k,d)=>D.quad([[j-d,u,-r],[j+d,u,-r],[k+d,v,-s],[k-d,v,-s]],[0,0,-1],c)
    for(let n of [-1,1]){beam(n*r,n*s,.075);beam(n*r,-n*s,.048)}
    D.box(-r,r,-r,-r+.09,u,u+.1,c)
   }
  }
  frame(x,z,1,0,yb).box(-.07,.07,-.07,.07,h-.5,h+3,'al')
 }
 const result=q.finish()
 return result
}