// 米単位、正面+Z。各部材を頂点色で材質ごとにまとめる。
export function kit(T,name){
 const group=new T.Group(),batches=new Map(),sides=[-1,1],v=(...a)=>new T.Vector3(...a)
 group.name=name
 let seed=214
 function rand(){return (seed=seed*16807%2147483647)/2147483647}
 function add(g,c,m='matte'){
  if(!batches.has(m))batches.set(m,{p:[],n:[],c:[]})
  const b=batches.get(m),col=new T.Color(c),a=g.attributes
  for(let j=0;j<(g.index?.count??a.position.count);j++){
   const i=g.index?g.index.getX(j):j
   for(const [k,t]of [['position',b.p],['normal',b.n]])t.push(a[k].getX(i),a[k].getY(i),a[k].getZ(i))
   b.c.push(col.r,col.g,col.b)
  }
  g.dispose()
 }
 function done(){
  for(const [m,b]of batches){
   const g=new T.BufferGeometry()
   for(const [k,p]of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(k,new T.Float32BufferAttribute(p,3))
   const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:m==='metal'?.53:.03,roughness:m==='metal'?.29:m==='glass'?.17:.84,emissive:m==='akari'?0xffce8b:0,emissiveIntensity:0})
   mat.name=m
   const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;group.add(o)
  }
  return group
 }
 const box=(x,y,z,w,h,d,c,m)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c,m)
 function beam(a,b,w,d,c,m){
  const p=v(...a),q=v(...b),dir=q.clone().sub(p),l=dir.length()
  if(l<.0001)return
  const g=new T.BoxGeometry(w,l,d),mid=p.lerp(q,.5)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize())).translate(mid.x,mid.y,mid.z)
  add(g,c,m)
 }
 const cyl=(x,y,z,r,h,c,rt=r,N=20,m)=>add(new T.CylinderGeometry(rt,r,h,N).translate(x,y,z),c,m)
 function quad(a,b,c,d,k,m){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();add(g,k,m)
 }
 // 四面を局所座標で扱う。uは横、eは壁から外への距離。
 function faces(x,z,w,d,fn){
  for(const s of sides)for(const t of [false,true]){
   const P=(u,y,e=0)=>t?[x+s*(w/2+e),y,z-s*u]:[x+s*u,y,z+s*(d/2+e)]
   fn(t?d:w,(u,y,e,a,h,b,c,m)=>box(...P(u,y,e),t?b:a,h,t?a:b,c,m),P,s,t)
  }
 }
 function stone(x,z,w,d,h,flare=1.6){
  const n=Math.ceil(h/.69)
  box(x,-1,z,w+2*flare,2,d+2*flare,0x59554c)
  faces(x,z,w,d,(l,B,P)=>{
   for(let j=0;j<n;j++){
    const y=h*j/n,H=h/n,r=flare*(1-j/n),r1=r-flare/n
    const pt=(u,t,e)=>{
     const a=(j+t)*2.3+u*l*.72
     const offset=(.14*Math.sin(a)+.067*Math.cos(3*a))*Math.sin((j+t)*Math.PI/n)
     return P(u*(l/2+r-t*flare/n),y+t*H+offset,r-t*flare/n+e)
    }
    quad(pt(-1,0,0),pt(1,0,0),pt(1,1,0),pt(-1,1,0),0x373532)
    for(let a=-1;a<.995;){
     const b=Math.min(1,a+(1.03+rand()*2.37)/(l+r*2)),k=[0x716f63,0x797568,0x625e57,0x737069,0x817d70][rand()*5|0],e=.06+.12*rand()
     const A=pt(a,0,.01),C=pt(b,1,.01),p=pt(a+.006,.08,e),q=pt(b-.004,.03,e),r2=pt(b-.008,.95,e),s=pt(a+.008,.92,e)
     quad(p,q,r2,s,k);quad(A,pt(b,0,.01),q,p,k);quad(s,r2,C,pt(a,1,.01),k);quad(A,p,s,pt(a,1,.01),k);quad(q,pt(b,0,.01),C,r2,k);a=b
    }
   }
  })
  box(x,h-.05,z,w,.1,d,0x807c72)
 }
 function roof(x,y,z,w,d,h,ridge,c=0x484947,lift=.36,rows=14){
  const edge=0x302820
  for(const s of sides)for(const end of [false,true]){
   const P=(u,t)=>{
    const a=w/2*(1-t)+ridge/2*t,b=d/2*(1-t)
    return [x+s*(end?a:u*a),y+h*t*(.7+.3*t)+lift*u**4*(1-t),z+s*(end?-u*b:b)]
   }
   for(let i=0;i<12;i++){
    const u=i/6-1,U=u+1/6
    beam(P(u,0),P(U,0),.18,.18,edge)
    for(let j=0;j<rows;j++){
     const t=j/rows,next=(j+1)/rows
     const a=P(u,t),b=P(U,t)
     quad(a,b,P(U,next),P(u,next),new T.Color(c).multiplyScalar(.92+.12*rand()))
     if(j%2===0)beam(a,b,.045,.045,c)
    }
   }
   for(let j=0;j<8;j++)beam(P(1,j/8),P(1,(j+1)/8),.19,.19,c)
  }
  box(x,y+h+.1,z,ridge+.46,.26,.3,c)
 }
 function hall(x,y,z,w,d,h,wood=0x422e23,wall=0xebe4d3,bays=5,slats=false){
  box(x,y+h/2,z,w,h,d,wall)
  faces(x,z,w,d,(l,B)=>{
   const n=Math.max(2,Math.round(bays*l/w)),a=l/n
   for(let i=0;i<=n;i++){
    const u=-l/2+i*a
    B(u,y+h/2,.05,.15,h,.15,wood)
    if(i===n)break
    if(slats)for(let j=0;j<8;j++)B(u+(j+.5)*a/8,y+h*.24,.04,a/8-.012,h*.48,.1,new T.Color(wood).multiplyScalar(.65+.45*rand()))
    const W=a*(slats?.58:.86),H=h*(slats?.31:.68),Y=y+h*(slats?.68:.47)
    B(u+a/2,Y,.06,W,H,.07,slats?0x171818:0x887961,'akari')
    for(let j=0;j<=6;j++)B(u+a/2+W*(j/6-.5),Y,.122,.041,H,.07,wood)
    for(const j of [-.5,0,.5])B(u+a/2,Y+H*j,.13,W,.055,.065,wood)
   }
   for(const f of [.05,.91,.99])B(0,y+h*f,.1,l+.3,.14,.21,wood)
  })
 }
 function rail(x,y,z,w,d,c,gap=0){
  faces(x,z,w,d,(l,B,P,s,end)=>{
   if(gap&&s===1&&!end){
    const span=(l-gap)/2
    for(const side of sides){
     for(let j=0;j<=8;j++)B(side*(gap/2+j*span/8),y+.46,0,.1,.92,.1,c)
     for(const h of [.18,.47,.82])B(side*(gap+span)/2,y+h,0,span+.09,.078,.09,c)
    }
    return
   }
   const n=Math.ceil(l/1.5)
   for(let j=0;j<n;j++)B(l*(j/n-.5),y+.46,0,.1,.92,.1,c)
   for(const h of [.18,.47,.82])B(0,y+h,0,l+.2,.078,.09,c)
  })
 }
 function gable(x,y,z,w,h,c){
  const A=[x,y+h+.12,z+.18],B=[x,y+h+.12,z-h*1.42]
  for(const s of sides){
   const C=[x+s*w*.55,y,z+.18],D=[x+s*w*.55,y,z-h*1.42]
   quad(A,B,D,C,0x535554)
   beam(A,C,.19,.24,0x514944)
   for(let j=1;j<14;j++){
    const a=j/14
    beam([x+s*w*.55*a,y+(h+.12)*(1-a),z+.18],[x+s*w*.55*a,y+(h+.12)*(1-a),z-h*1.42],.056,.056,0x787877)
   }
  }
  beam(A,B,.19,.24,0x595958)
  for(const s of sides){
   quad([x,y,z],[x+s*w/2,y,z],[x,y+h,z],[x,y+h,z],0xeee7d7)
   beam([x,y+h,z+.06],[x+s*w*.55,y-.08,z+.06],.17,.22,c)
  }
  box(x,y+h/2,z+.03,.13,h,.15,c)
 }
 return {box,beam,cyl,quad,add,done,stone,roof,hall,rail,gable,faces,sides}
}
export function maruoka(T){
 const {stone,box,hall,roof,rail,gable,beam,done,sides}=kit(T,'丸岡城')
 const wood=0x47352b,tile=0x646862
 stone(0,0,13.7,11.8,6,2.25)
 hall(0,6,0,12.8,11,4,wood,0xe4dece,6,true)
 hall(0,10,0,7.6,6.4,3,wood,0xe4dece,4,true)
 roof(0,9.88,0,15.9,13.9,3.55,4.8,tile)
 gable(0,10,6.77,7,2.47,wood)
 box(0,13,0,8.2,.35,7.25,wood)
 hall(0,13,0,5.8,5,3,wood,0xe4dece,3)
 rail(0,13.15,0,7.86,6.96,wood)
 roof(0,15.83,0,9.8,8.7,2.18,5.2,tile,.55)
 for(const s of sides){
  beam([s*2.54,18.13,0],[s*2.83,18.89,0],.27,.3,0x49635c)
  box(s*2.61,18.48,0,.36,.14,.52,0x49635c)
 }
 box(-4,7.24,5.77,2.14,2.48,.24,0x221c17)
 for(let i=0;i<12;i++)box(-5+i*.18,7.24,5.915,.135,2.44,.06,wood)
 box(-4,6,6.5,2.65,.22,1.84,wood)
 for(let j=0;j<26;j++)box(-4,3*(j+1)/26,15.2-j*.315,2.35,6*(j+1)/26,.34,0x82796c)
 for(const s of sides){
  for(let j=0;j<26;j+=5)box(-4+s*1.1,6*(j+1)/26+.44,15.2-j*.315,.085,.92,.085,wood)
  beam([-4+s*1.1,1.1,15.2],[-4+s*1.1,6.87,7.325],.11,.11,wood)
 }
 return done()
}