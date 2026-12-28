// https://www.atom-corp.co.jp/brand/shop.php?shop_no=1881 西面の入口は地図、外装は同系列から想定。位置は初期地図の建物輪郭。外観と設備、一部の奥行きは推定。
import {shop} from './tsuruga-shopkit.js'
export const info={名前:'海鮮アトム新保店',枚:'0_0',原点:[2182,-2669],消す:[[0,0]],木:[],札:[[0,0,14]],遠く:1750}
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
 const F=frame(-9,-3.5,-.04,.9992,H(-9,0)),{box,block,hip}=F
 const logo=sign(980,0,1040,202,'海鮮アトム','#f2e4c2','#252328',156,.81,'Yu Mincho,serif')
 const sushi=sign(980,210,880,141,'廻 転 寿 司','#9c2720','#fff4da',99)
 const nor=sign(980,380,933,211,'海 鮮　ア ト ム','#22374b','#fff2cc',125)
 box(0,7.48,0,16.7,-.62,3.88,'iv')
 box(-4,0,10.45,16,-.48,3.7,'iv')
 box(7.48,9,5.7,16,-.42,3.68,'iv')
 hip(0,7.48,0,16.7,3.84,1.63,.39,'co')
 hip(-4,.7,10.45,16,3.69,.92,.18,'gr')
 const b=block(0,0,7.48,16.7)
 b.ring(3.37,3.58,.34,'dk')
 for(let j=0;j<2;j++){
  const t=j?2:0
  b.face(t,.24,7.22,3.53,4.81,.44,logo,1)
  b.slab(t,.21,7.26,3.49,4.86,.395,'dk')
 }
 for(let t of [1,3]){
  b.face(t,.4,16.31,1,2.74,.04,glass,1)
  b.face(t,4,12,3.53,4.94,.45,logo,1)
  for(let i=0;i<60;i++)b.slab(t,.11+i*.276,.165+i*.276,.13,3.29,.13,'dk')
 }
 door(F,3.8,-.32,3.65)
 b.face(0,2,5.6,1.79,2.59,.77,nor,1)
 for(let i=0;i<6;i++)box(2+i*.6,2.03+i*.6,-.8,-.76,1.79,2.42,'bk')
 for(let x of [.81,6.71]){
  F.round(x,-.48,[[.14,1.36],[.29,1.57],[.29,2.11],[.14,2.32]],16,'rd')
  box(x-.035,x+.035,-.54,-.42,2.31,3.37,'bk')
 }
 block(-4,10.45,4,5.55).face(3,.33,5.26,2,3.04,.09,sushi,1)
 return q.finish()
}