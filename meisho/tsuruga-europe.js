// 敦賀ヨーロッパ軒本店 https://fukublo.jp/gourmet/2022/11/19/37497/ と地図の複合棟。
// 西端の玄関と東側の塔屋を再現。各階の細部・裏面・屋根上の看板は推定。
import {shop} from './tsuruga-shopkit.js'
export const info={名前:'敦賀ヨーロッパ軒 本店',枚:'-3_9',原点:[594,-1721],消す:[[0,0],[-21,6]],木:[],遠く:1600}
export function keidai(T,H){
 const Q=shop(T,H),{word,sign,g,R,win}=Q
 const F=Q.frame(-26.7,15.6,.969,-.247,H(-20,5)),{box,block}=F
 const name=sign(0,0,1296,180,'敦賀ヨーロッパ軒','#f0e5cc','#342527',137,.75)
 const noren=sign(0,195,809,155,'ヨーロッパ軒','#faf8ef','#251c19',114,.36)
 const entry=win(0,370,780,334,{nx:5,ny:2,fr:'#43312c',on:.62})
 function arch(x,y,w,h){
  R(x,y,w,h,'#eadacb')
  g.save();g.translate(x,y)
  for(let j=0;j<=16;j++){
   const t=Math.PI*j/16
   g.beginPath();g.moveTo(w*.5,h*.41);g.arc(w*.5,h*.41,w*.49,t+Math.PI,t+Math.PI+.184);g.fillStyle=j%2?'#8a493b':'#75372d';g.fill()
  }
  g.beginPath();g.arc(w*.5,h*.41,w*.378,Math.PI,Math.PI*2);g.lineTo(w*.878,h);g.lineTo(.122*w,h);g.closePath();g.clip()
  let gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#20252c');gr.addColorStop(.55,'#4d5960');gr.addColorStop(1,'#252b32')
  R(0,0,w,h,gr);R(w*.48,0,9,h,'#382523');R(0,h*.43,w,9,'#43302b')
  g.restore()
  Q.e.globalAlpha=.32;Q.e.drawImage(g.canvas,x,y,w,h,x,y,w,h);Q.e.globalAlpha=1
  return [x+1,y+1,x+w-1,y+h-1]
 }
 const ar=arch(1400,0,341,459)
 box(0,16.9,0,15.37,-2,7.25,'iv','gr')
 const t=block(22.6,2.21,13,12.3)
 box(22.6,35.6,2.21,14.51,-2,24.6,'iv')
 for(let i=0;i<4;i++){
  const L=t.len(i)
  t.slab(i,0,.35,0,24.65,.153,'br')
  t.slab(i,L-.35,L,0,24.65,.153,'br')
  t.slab(i,L/2-.33,L/2+.33,6.85,24.35,.11,'be')
  for(let j=0;j<4;j++){
   const y=7.8+4.1*j
   for(let a of [L*.251,L*.749]){
    for(let s of [-1,1])t.face(i,a+s*1.055-1,a+s*1.055+1,y,y+2.78,.038,ar,1)
    t.slab(i,a-2.14,a+2.14,y-.24,y,.46,'br')
    for(let h of [.17,.76])t.slab(i,a-2.13,a+2.13,y+h,y+h+.058,.31,'bk')
    for(let f=-10;f<=10;f++){
     const u=a+f*.207;t.slab(i,u-.017,u+.017,y,y+.78,.34,'co')
    }
   }
   t.slab(i,0,L,y-.48,y-.37,.114,'be')
  }
  t.slab(i,0,L,23.58,24.63,.22,'br')
  for(let j=0;j<19;j++)t.slab(i,j*L/19,j*L/19+.27,23.33,24.77,.31,'br')
 }
 box(24.4,33.8,3.8,13.03,24.6,26.26,'iv')
 const roof=block(24.4,3.8,9.4,9.23)
 for(let i=0;i<4;i++)roof.face(i,.13,9.11,24.78,26.11,.04,name)
 for(let x of [25,29,33.5])box(x,x+.076,6,6.1,26,28.1,'gr')
 box(16.9,23,3,10,-2,5.7,'iv','gr')
 const w=block(0,0,16.9,15.37)
 for(let i of [0,2,3]){
  const l=w.len(i)
  w.slab(i,0,l,6.88,7.6,.22,'br')
  w.slab(i,0,l,3.08,3.32,.19,'br')
  const n=i===3?3:6
  for(let j=0;j<n;j++)w.face(i,l*(j+.5)/n-1.21,l*(j+.5)/n+1.21,3.51,6.16,.033,ar,1)
  w.face(i,.32,l-.32,.12,3.03,.055,entry,1)
 }
 box(-1.22,0,4.15,11.37,3,3.29,'br')
 for(let v of [4.37,11.15])box(-1.18,-1.01,v,v+.17,-.48,3.16,'dk')
 w.face(3,4.82,10.54,1.72,2.84,.236,noren)
 for(let j=1;j<6;j++)w.slab(3,4.82+j*.952,4.87+j*.952,1.71,2.34,.241,'bk')
 for(let i of [0,1,3])for(let j=0;j<2;j++)t.face(i,.5+j*5.91,5.55+j*5.91,.29,3.33,.08,entry,1)
 return Q.finish()
}