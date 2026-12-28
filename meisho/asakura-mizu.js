import {timber} from './road-timber.js'
export const info={名前:'道の駅一乗谷あさくら水の駅',枚:'1_1',原点:[1589.5,-551.5],消す:[[0,0],[43.2,20.5]],木:[],札:[[1,-9.55,2],[14.47,1.53,2],[40.66,19.87,2]],遠く:1200}
export function keidai(T,H){
 const q=timber(T,H,15.5,-8,-.99436,-.1063),{box,block,win,hip,sign,paint}=q
 const pine=paint(0,'#956344'),rf=paint(1,'#403d41'),oak=paint(2,'#5b3623')
 const title=sign(0,0,1480,190,'道の駅　一乗谷あさくら水の駅','#392821','#fff3d6',105)
 const glass=win(0,210,1250,430,{nx:9,ny:2,fr:'#342921',cur:.13,on:.43,t:6,b:7})
 const b=block(0,0,29.15,19.2)
 box(0,29.15,0,19.2,-.65,4.64,pine)
 hip(0,29.15,0,19.2,4.65,3.73,1.88,rf)
 b.ring(3.97,4.22,1.94,oak)
 for(const s of [0,1,2,3]){
  let l=b.len(s)
  for(let i=1;i<l;i+=.48)b.slab(s,i,i+.061,.1,4.1,.08,oak)
  if(s%2===0){
   b.face(s,4.8,24.3,.11,3.38,.12,glass,1)
   for(let x=2;x<=28;x+=3.6)b.slab(s,x,x+.22,0,4.1,1.66,oak)
  }
 }
 box(7.36,21.76,-2.29,-1.92,3.03,4.34,oak)
 b.face(0,7.45,21.67,3.09,4.27,2.31,title,1)
 const F=q.frame(46.5,18.81,-.96,-.28,H(43,20))
 F.box(0,5.35,0,5.35,-.7,3.4,pine);F.gable(0,5.35,0,5.35,3.4,1.94,.49,'br',oak,false)
 for(let i=0;i<11;i++)F.box(.1+i*.5,.19+i*.5,-.07,0,0,3.4,oak)
 const water=paint(4,'#508388')
 F.box(0,15,-3.6,-.64,-.58,.16,water)
 for(const v of [-3.75,-.68])F.box(0,15,v,v+.19,-.52,.34,'gr')
 // 輪・羽根・スポークは同じ材質に結合
 for(let x of [2.75,7.36,11.97]){
  F.box(x-.2,x+.2,-3.9,-3.52,1.98,2.4,oak)
  for(let s of [-1,1])F.box(x+s*.6-.09,x+s*.6+.09,-3.66,-3.4,.16,1.42,pine)
  F.box(x-.85,x+.85,-3.72,-3.38,1.38,1.53,oak)
 }
 timberWheel(F)
 function timberWheel(f){
  const beam=(a,b,c,d,v,t,k,depth)=>{
   const l=Math.hypot(c-a,d-b),x=(b-d)*t/l/2,y=(c-a)*t/l/2
   for(let i of [-1,1]){let z=v+i*depth*.5,p=[[a-x,b-y,z],[c-x,d-y,z],[c+x,d+y,z],[a+x,b+y,z]];f.quad(i<0?p:p.reverse(),[0,0,i],k)}
  }
  for(const x of [2.75,7.36,11.97]){
   const y=2.19
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12,b=a+Math.PI/12,X=x+2*Math.cos(a),Y=y+2*Math.sin(a),U=x+2*Math.cos(b),V=y+2*Math.sin(b)
    for(const z of [-2.95,-1.32]){
     beam(X,Y,U,V,z,.17,oak,.09)
     if(j%2===0)beam(x,y,X,Y,z,.095,pine,.08)
    }
    const s=Math.sin(a),c=Math.cos(a)
    f.quad([[X+.14*c,Y+.14*s,-3],[X+.14*c,Y+.14*s,-1.27],[X-.22*c,Y-.22*s,-1.27],[X-.22*c,Y-.22*s,-3]],[-s,c,0],pine)
   }
   f.box(x-.15,x+.15,-3.68,-.61,y-.15,y+.15,oak)
   for(const z of [-3.56,-.91])f.box(x-.14,x+.14,z,z+.23,.05,y,oak)
  }
 }
 return q.finish()
}