// 本堂の柱間、軒、組物と縁。方位は南=0、東=90。屋根の曲率と細部は各堂の写真から推定。
export function honden(T,g,x,z,a,w,d,h,r,opt={}){
 const {wood=0x584235,roof=0x46484a,base=1.33,bays=5,hip=.43,white=false,porch=false,rail=true,rope=false}=opt
 const W=w*.373,D=d*.36,e=base+h,S=[-1,1],trim=0x31251e
 g.place(x,z,a,({box,cyl,p,beam})=>{
  const B=(...args)=>box(...args)
  B(0,(base-2.5)/2,0,2*W+.36,base+2.5,2*D+.36,0x817d74)
  B(0,base+h/2,0,W*2,h,D*2,white?0xe2d9c6:0x422e21)
  B(0,base-.12,0,W*2+2.5,.24,D*2+2.5,wood)
  for(const s of S){
   for(let i=0;i<=bays;i++){
    const span=W*2/bays,u=i*span-W
    cyl(u,base+h*.5,s*(D+.28),.17,h,wood,.17,12)
    B(u,base*.42,s*(D+1),.22,base*1.07,.22,trim)
    for(let j=0;j<3;j++){
     B(u,e-.87+.25*j,s*(D+.45+j*.32),.56+.44*j,.21,.71+j*.29,wood)
     for(const t of S)B(u+t*(.18+.18*j),e-.76+.25*j,s*(D+.56+j*.28),.175,.19,.36,trim)
    }
    if(!i)continue
    const U=u-span*.5
    B(U,base+h*.41,s*(D+.043),span-.21,h*.79,.11,i===(bays+1)/2?0x3a291f:0x372e29,'akari')
    for(let j=0;j<16;j++)B(U+span*((j+.5)/16-.5),base+h*.47,s*(D+.138),.052,h*.64,.056,wood)
    for(const y of [.12,.38,.69,.78])B(U,base+y*h,s*(D+.17),span,.09,.12,wood)
    B(U,base+.34,s*(D+.175),span-.17,.69,.138,wood)
    B(U,e-.53,s*(D+1.03),span+.01,.214,.24,wood)
   }
   for(let j=0;j<=6;j++){
    const v=D*(j/3-1)
    B(s*(W+.13),base+h*.5,v,.21,h,.23,wood)
    B(s*(W+1),base*.42,v,.18,base*1.06,.18,trim)
    if(j===6)break
    B(s*(W+.036),base+h*.45,v+D/6,.091,h*.58,D/3-.2,trim)
    for(let m=1;m<7;m++)B(s*(W+.12),base+h*.45,v+D*m/21,.104,h*.58,.074,wood)
   }
   for(let v of [base+.08,e-.98,e-.27]){
    B(0,v,s*(D+.27),W*2+.79,.196,.26,wood)
    B(s*(W+.27),v,0,.26,.196,D*2+.79,wood)
   }
   if(rail){
    for(let i=-10;i<=10;i++){
     B(s*(W+1.16),base+.46,i*(D+1.13)/10,.094,.97,.094,wood)
     if(Math.abs(i)>2)B(i*(W+1.16)/10,base+.46,s*(D+1.16),.096,.97,.096,wood)
    }
    for(let v of [.14,.62,.91]){
     B(s*(W+1.16),base+v,0,.095,.095,2*D+2.41,wood)
     for(let t of S)B(t*.6*(W+1.16),base+v,s*(D+1.16),.8*(W+1.16),.094,.105,wood)
    }
   }
  }
  const steps=Math.ceil(base/.16),sw=(W+1.16)*.41
  for(let i=0;i<steps;i++){
   const H=base*(1-i/steps)
   B(0,H/2-.42,D+1.4+i*.297,sw,H+.84,.304,0x938e83)
  }
  // 曲面を各方向の軒先まで延ばし、四隅を反らせる
  for(let s of S)for(let end of [false,true]){
   const P=(u,t,off=0)=>{
    let b=w/2*(1-t+hip*t),k=d/2*(1-t)
    return [s*(end?b:b*u),e+r*t*(.59+.41*t)+Math.min(.92,w*.035)*u**4*(1-t)+off,s*(end?-k*u:k)]
   }
   for(let i=-10;i<10;i++){
    let u=i/10,U=u+.1
    for(let j=0;j<10;j++){
     let t=j/10,v=t+.1
     g.k.quad(...[P(u,t),P(U,t),P(U,v),P(u,v)].map(q=>p(...q)),new T.Color(roof).multiplyScalar(.9+.018*j+.032*Math.cos(17*i)))
     if(j%2===0)beam(P(u,t),P(U,t),.064,.066,roof)
     if(i===9)beam(P(U,t,.06),P(U,v,.06),.2,.19,roof)
    }
    beam(P(u,0),P(U,0),.268,.275,trim)
    beam(P(u,0,.164),P(U,0,.164),.135,.175,roof)
    for(let m=0;m<3;m++){
     const f=u+m/30;beam(P(f,0,-.144),P(f,.27,-.72),.121,.093,wood)
    }
   }
  }
  B(0,e-.38,0,w*.91,.38,d*.91,trim)
  B(0,e+r+.17,0,w*hip+.44,.41,.53,roof)
  for(const s of S)B(s*w*hip*.5,e+r+.36,0,.38,.64,.71,roof)
  if(porch){
   const v=D+2.28,y=e-.83
   for(const s of S){
    cyl(s*sw*.619,y*.46,v,.176,y*1.16,wood,.176,12)
    for(let i=0;i<3;i++)B(s*sw*.619,y-.67+i*.22,v,.6+i*.37,.218,.59+i*.31,wood)
    cyl(s*sw*.4,y-.96,v+.02,.182,.65,0xf6d7a3,.182,12,'akari')
    for(let j of [-1,1])cyl(s*sw*.4,y-.96+j*.33,v+.02,.201,.065,trim)
   }
   for(let i=-16;i<16;i++){
    const P=(j,b)=>[j*sw*.059,y+.96*Math.cos(j*Math.PI/32)**3+b*.91,v+1.15-b*3.4]
    g.k.quad(...[P(i,0),P(i+1,0),P(i+1,1),P(i,1)].map(t=>p(...t)),roof)
    beam(P(i,0),P(i+1,0),.19,.18,wood)
   }
  }
  if(rope)for(let j=-16;j<16;j++){
   const path=t=>[t*W/20,e-1.44+.8*(t/16)**2,D+.93]
   beam(path(j),path(j+1),.137,.145,0xc9ab6d)
   if(j%4===0){
    const [u,y,v]=path(j)
    for(let l=0;l<4;l++)B(u+.074*(l%2),y-.16-l*.124,v,.154,.17,.039,0xf9f5e5)
   }
  }
 })
}
export function walk(g,x,z,a,l,w=3.2){
 g.place(x,z,a,({box,roof})=>{
  box(0,1,0,l,.24,w,0x5e4532)
  const n=Math.ceil(l/2.7)
  for(let s of [-1,1]){
   for(let j=0;j<=n;j++)box(l*(j/n-.5),1.51,s*(w/2-.21),.175,5.04,.175,0x4e3926)
   for(let h of [1.38,1.96,3.74])box(0,h,s*(w/2-.21),l,.094,.145,0x584435)
  }
  roof(3.91,l+.46,w+.84,1.34,l-.42,0x454441,.16)
 })
}