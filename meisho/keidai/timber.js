// 共通の組物と欄干。寸法は呼び出し側の柱間と棟高に合わせる。
export function veranda(g,x,z,a,w,d,h,c){
 g.place(x,z,a,({box})=>{
  box(0,h,0,w,.22,d,c)
  for(const s of [-1,1]){
   for(const t of [.24,.61,.98]){
    box(0,h+t,s*d/2,w+.26,.095,.1,c)
    box(s*w/2,h+t,0,.1,.095,d+.26,c)
   }
   for(let i=0;i<=16;i++)box(w*(i/16-.5),h+.51,s*d/2,.085,1.11,.085,c)
   for(let i=1;i<10;i++)box(s*w/2,h+.51,d*(i/10-.5),.085,1.11,.085,c)
  }
 })
}
export function towerGate(g,x,z,a,w,d,h,c,tile,upper=true){
 const y=upper?h*.42:h*.61
 g.place(x,z,a,({box,cyl,roof,beam})=>{
  for(const s of [-1,1]){
   for(const u of [-.5,-.181,.181,.5]){
    cyl(w*u,y*.5-.21,s*d*.5,.218,y+.5,c,.207,12)
    cyl(w*u,.125,s*d*.5,.33,.42,0x919089)
    for(let i=0;i<3;i++)box(w*u,y-.62+i*.21,s*d*.5,.57+i*.38,.175,.62+i*.37,c)
   }
   for(let i=0;i<9;i++)box(w*s*(.2+i*.034),y*.43,d*.49,.072,y*.85,.083,0x34251b)
   box(w*s*.34,y*.39,0,w*.286,y*.8,d*.86,0x34271e)
   for(const f of [.76,.92])box(0,y*f,s*d*.5,w+.92,.21,.3,c)
   beam([s*w*.17,y*.6,d*.49],[s*w*.073,y*.78,d*.49],.16,.18,c)
  }
  const Y=upper?h*.715:y
  if(upper){
   box(0,(Y+y)/2,0,w*.92,Y-y,d*.86,0xe4dbc4)
   for(const s of [-1,1]){
    for(let i=-1;i<=1;i++){
     box(i*w*.29,(Y+y)/2,d*.44*s,w*.24,(Y-y)*.81,.11,0x443324)
     for(let j=-4;j<=4;j++)box(i*w*.29+j*w*.024,(Y+y)/2,d*.46*s,.057,(Y-y)*.83,.071,c)
    }
    for(let j=-4;j<=4;j++)box(w*.46*s,(Y+y)/2,j*d*.104,.092,Y-y,.1,c)
    box(0,Y-.14,s*d*.46,w+.52,.23,.34,c)
   }
  }
  roof(Y,w*1.48,d*1.91,h-Y-.17,w*.68,tile,.54)
  box(0,y*.86,d*.55,1.46,.68,.19,0x28231c)
 })
 if(upper)veranda(g,x,z,a,w*1.22,d*1.37,y,c)
}
export function cluster(g,x,z,r,h,color){
 g.place(x,z,0,({cyl})=>{
  cyl(0,.22,0,r,.52,0x596336,r*.87)
  for(let i=0;i<8;i++)cyl(Math.sin(i*2.4)*r*.58,h*.54,Math.cos(i*2.4)*r*.58,r*.47,h*(.71+.24*Math.sin(i*4)),color,.19,7)
 })
}