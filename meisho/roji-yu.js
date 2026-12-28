// https://kaihotsunoyu.jp/notice/post-134/ 屋上と段状の建物は航空写真、仕上げや表示位置は推定。位置は初期地図の建物輪郭。外観と設備、一部の奥行きは推定。
import {shop} from './tsuruga-shopkit.js'
export const info={名前:'かいほつの湯',枚:'0_0',原点:[1902,-2700],消す:[[0,0]],木:[],札:[[35.31,-20.99,2],[-34.55,-7.64,2]],遠く:1750}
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
 const F=frame(-33,17,.9998,.02,H(0,17)),{box,block}=F
 const title=sign(971,0,1060,201,'かいほつの湯','#e8dfcf','#2b4244',159,.69,'Yu Mincho,serif')
 const sub=sign(975,211,1048,85,'ONSEN & SAUNA RESORT','#304447','#fff4dc',66)
 const symbol=sign(975,325,300,300,'ゆ','#264848','#fff4da',236)
 box(0,6,2,50,-1,11.5,'st','al')
 box(5,24,11,38,-1,13.7,'iv','rf')
 box(14,43,0,47,-1,15.8,'iv','rf')
 box(43,67,-5,50,-1,17.4,'be','rf')
 box(66,76,16,26,-1,8,'st','gr')
 const A=block(14,0,29,47),B=block(43,-5,24,55)
 for(let [b,w,h] of [[A,29,15.8],[B,24,17.4]]){
  b.ring(h,h+.34,.27,'co')
  for(let side of [0,2]){
   for(let j=0;j<3;j++)b.face(side,.51,w-.5,4.73+j*3.29,6.95+j*3.29,.09,panes,1)
   for(let j=0;j<9;j++)b.slab(side,.36+j*(w-.9)/8,.61+j*(w-.9)/8,1,h,.22,'st')
   b.face(side,.7,w-.7,.15,4.27,.07,glass,1)
  }
 }
 B.face(1,.7,54.3,5,12,.09,panes,1)
 B.face(1,12,43,12.25,17.19,.28,title,1)
 B.face(0,2,22,12,16.28,.3,title,1)
 B.face(0,2,22,10.5,12,.31,sub,1)
 box(21,38,-2.38,1,0,10.8,'dk')
 for(let j=0;j<48;j++)box(21+j*.35,21.17+j*.35,-2.63,-2.36,.07,10.94,'gd')
 block(21,-2.64,17,2).face(0,5.2,11.8,3.93,10.31,.03,symbol,1)
 door(F,29,-2.98,10)
 for(let j=0;j<7;j++)box(44+j*2.89,46+j*2.89,7,36,17.4,17.63,'co','bl')
 for(let j=0;j<5;j++)box(17+j*4,20+j*4,18,26,15.8,17,'gr','al')
 F.round(54,17,[[5.4,17.54],[5.3,18.43],[4.92,18.84],[0,18.94]],32,'iv')
 return q.finish()
}