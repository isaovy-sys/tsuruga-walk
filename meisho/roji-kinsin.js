// https://www.kinsin.co.jp/shop/fukui/ 正面左の既存ロゴと入口はkaihatsu.js側を使用。位置は初期地図の建物輪郭。外観と設備、一部の奥行きは推定。
import {shop} from './tsuruga-shopkit.js'
export const info={名前:'近新 福井店',枚:'0_0',原点:[1807,-2717],消す:[[0,0]],木:[],札:[[0,0,14]],遠く:1750}
export function keidai(T,H){
 const q=shop(T,H),{frame,sign,win,g,R,word}=q
 const glass=win(0,0,960,280,{nx:8,ny:2,b:5,t:4,fr:'#343739',cur:.08,on:.74})
 const panes=win(0,300,960,280,{nx:12,ny:3,b:5,t:3,fr:'#666258',cur:.32,on:.47})
 function door(F,x,z,w){
  const {box,block}=F
  box(x-w/2,x+w/2,z,z+.52,-.4,3.16,'bk')
  block(x-w/2,z,w,.52).face(0,.08,w-.08,.04,3.07,.03,glass,1)
  for(let j=-2;j<=2;j++)box(x+j*w/4-.05,x+j*w/4+.05,z-.12,z,0,3.12,'al')
  box(x-w/2,x+w/2,z-.14,z,1.16,1.23,'iv')
  box(x-w/2-.42,x+w/2+.42,z-1.36,z+.55,3.14,3.36,'co','al')
 }
 const F=frame(-28.2,16.6,.9984,.057,H(0,17)),{box,block}=F
 const brand=sign(980,0,1054,230,'KINSIN','#09448e','#ffffff',200,.86,'Arial, sans-serif')
 const furniture=sign(980,246,1054,130,'家具　インテリア　近新','#f4eee4','#1f4271',86)
 const B=block(0,0,55.4,39)
 box(0,55.4,0,39,-2,15.2,'iv','rf')
 box(13,55.4,39,42,-1,15,'iv','rf')
 for(let h of [4.86,9.68,14.8])B.ring(h,h+.22,.16,'st')
 for(let s of [1,2,3]){
  const l=s===2?55:39
  for(let i=1;i<l;i+=3)B.slab(s,i,i+.054,0,14.86,.19,'st')
  B.face(s,4,21,10.63,14.41,s===2?3.15:.24,brand,1)
 }
 for(let j=0;j<3;j++){
  const y=j*4.72
  for(let x of [1,18,38]){
   if(x===1&&j!==1)continue
   B.face(0,x,x+15,y+.38,y+4.24,.24,glass,1)
   for(let k=0;k<=5;k++)box(x+k*3,x+k*3+.11,-.41,0,y+.28,y+4.38,'al')
   box(x,x+15,-.45,0,y+.22,y+.42,'st')
  }
 }
 // 半円形の張り出しと眺望窓
 const p=i=>[27.7+9.5*Math.sin(i*Math.PI/16),-4.46*Math.cos(i*Math.PI/16)]
 for(let i=-8;i<8;i++){
  let [x,z]=p(i),[X,Z]=p(i+1),l=Math.hypot(X-x,Z-z)
  const A=frame(...F.P(x,z),(.9984*(X-x)+.057*(Z-z))/l,(.057*(X-x)-.9984*(Z-z))/l,F.y)
  const a=A.block(0,0,l,.25)
  A.box(0,l,0,.25,-.5,15.3,'co')
  for(let j=0;j<3;j++)a.face(0,.06,l-.06,.34+j*4.71,4.42+j*4.71,.04,[i%2?3:243,2,i%2?238:478,278],1)
  A.box(0,l,-.11,.31,14.11,15.42,'iv')
  F.tri([x,15.38,z],[X,15.38,Z],[27.7,15.38,1],[0,1,0],'rf')
 }
 B.face(0,38,54,10.51,14.4,.52,brand,1)
 B.face(0,37,54,5.5,7.28,.5,furniture,1)
 door(F,45,-.55,6.6)
 for(let j=0;j<6;j++)box(10+j*5,14+j*5,10,17,15.2,16.2,'al','gr')
 return q.finish()
}