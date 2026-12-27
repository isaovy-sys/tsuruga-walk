// 山中温泉 https://www.yamanaka-spa.or.jp/news/1552  橋長20.8m、木橋資料館参照 有効幅4m、支間17.4m。
// 反り、部材断面、金具と基礎の深さは推定。中央路面y=0、橋軸X。
import {kit} from './maruoka.js'
export function korogibashi(T){
 const k=kit(T,'こおろぎ橋'),{box,beam,cyl,sides}=k
 const c=0xcb945e,l=0xe5b982,d=0x986539,m=0x35423b
 const h=x=>-.64*(x/10.4)**2
 // 板の表裏を反りに沿わせる
 for(let i=0;i<112;i++){
  let x=(i-55.5)*20.8/112
  k.add(new T.BoxGeometry(.184,.14,4.37).rotateZ(Math.atan(-1.28*x/108.16)).translate(x,h(x)-.07,0),new T.Color(l).multiplyScalar(.78+.18*Math.sin(i*21)**2))
 }
 for(let i=0;i<24;i++){
  const x=20.8*(i/24-.5),X=x+20.8/24
  for(let z of [-1.89,-.94,0,.94,1.89])beam([x,h(x)-.32,z],[X,h(X)-.32,z],.37,.36,d)
  box(x,h(x)-.61,0,.23,.26,4.94,c)
  for(let s of sides){
   for(let [v,r]of [[.09,.17],[.43,.098],[.89,.14]])beam([x,h(x)+v,2.11*s],[X,h(X)+v,2.11*s],r,r,l)
   if(i%2===0)box(x,h(x)+.5,2.11*s,.156,1.02,.155,c)
   box(x+.433,h(x+.433)+.25,2.11*s,.091,.36,.105,d)
  }
 }
 for(let s of sides){
  box(9.55*s,-3.32,0,1.7,3.9,4.85,0x686458)
  box(9.55*s,-1.38,0,1.7,.26,5.2,0x928777)
  for(let z of [-1.85,0,1.85]){
   const p=(x,y)=>[x*s,y,z],b=(a,y,x,Y,r=.32)=>beam(p(a,y),p(x,Y),r,r,c)
   b(0,-1.02,4.35,-1.14,.48);b(4.35,-1.14,9.7,-1.52,.48)
   b(8.68,-4.63,2.14,-1.24,.49);b(8.61,-4.04,3.57,-1.24,.27)
   b(8.55,-1.32,6.4,-3.4);b(4.27,-1.06,6.42,-3.39)
   b(6.42,-3.39,6.42,-1.08);b(4.3,-1.13,4.3,-2.38)
   for(let [x,y]of [[6.42,-3.33],[4.3,-2.32],[8.6,-4.54],[2.5,-1.32]]){
    box(...p(x,y),.55,.45,.51,d)
    if(z)for(let a of [-.14,.14])k.add(new T.CylinderGeometry(.061,.061,.56,8).rotateX(Math.PI/2).translate(s*x+a,y,z),m,'metal')
   }
  }
  for(let z of [-2.11,2.11])for(let u of [10.19,5.2]){
   const x=s*u,y=h(x)
   cyl(x,y+.57,z,.161,1.2,l,.16,16)
   for(let [v,r,H,R]of [[1.1,.171,.25,.17],[1.25,.19,.06,.185],[1.33,.12,.12,.08],[1.47,.168,.17,.034]])
    cyl(x,y+v,z,r,H,m,R,16,'metal')
  }
 }
 return k.done()
}