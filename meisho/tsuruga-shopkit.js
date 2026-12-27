// 敦賀の専用外観。既存tateの描画形式に合わせ、看板と発光用の絵を同一座標に配置。
import {kit} from '../tate/kit.js'
export function shop(T,H){
 const Q=kit(T,H,{color:{iv:'#ece8dc',rf:'#bcc8ca',gr:'#777974',st:'#a39685',bk:'#302c2a',wh:'#faf8ed',br:'#78483b',dk:'#4c3933',te:'#43a8ba',bl:'#27598a',rd:'#bc3425',pk:'#db948b',be:'#d3bca1',gd:'#be985b',co:'#383e46',al:'#9a9fa1'}})
 const {g,R,word,e}=Q
 const sign=(x,y,w,h,label,bg,ink,size,light=.65,font='"Yu Gothic",sans-serif')=>{
  R(x,y,w,h,bg);word(label,x+w/2,y+h*.522,size,ink,{w:w*.94,font})
  e.globalAlpha=light;e.drawImage(g.canvas,x,y,w,h,x,y,w,h);e.globalAlpha=1
  return [x+1,y+1,x+w-1,y+h-1]
 }
 function done(){const o=Q.done(new T.Group());for(let m of o.children)m.castShadow=m.receiveShadow=true;return o}
 return {...Q,sign,finish:done}
}