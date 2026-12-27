// 共通の部材。配置と方位は各境内のファイルで指定。方位は正面南を0、東を90度。
import {kit} from '../maruoka.js'
export function garden(T,H,info){
 const root=new T.Group(),k=kit(T,info.名前),S=[-1,1],grey=0x88857c,dark=0x372b21,stone=0x98968c
 const rad=a=>a*Math.PI/180
 function local(x,z,a=0){
  const y=H(x,z),c=Math.cos(rad(a)),s=Math.sin(rad(a))
  return (u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v]
 }
 function prefab(make,x,z,a=0,w=1,h=1,d=w){
  const g=make(T);g.position.set(x,H(x,z),z);g.rotation.y=rad(a);g.scale.set(w,h,d);root.add(g)
 }
 function place(x,z,a,fn){
  const p=local(x,z,a)
  const box=(u,y,v,w,h,d,color,m)=>k.add(new T.BoxGeometry(w,h,d).rotateY(rad(a)).translate(...p(u,y,v)),color,m)
  const beam=(A,B,w,d,color,m)=>k.beam(p(...A),p(...B),w,d,color,m)
  const cyl=(u,y,v,r,h,color,rt=r,n=10,m)=>k.cyl(...p(u,y,v),r,h,color,rt,n,m)
  function roof(y,w,d,h,r,c,lift=.28,u=0,v=0){
   for(const i of S)for(const end of [false,true]){
    const P=(f,t)=>{const b=w*.5*(1-t)+r*.5*t,e=d*.5*(1-t)
     return [u+i*(end?b:b*f),y+h*t*(.64+.36*t)+lift*f**4*(1-t),v+i*(end?-e*f:e)]}
    for(let j=-4;j<4;j++){
     const f=j/4,F=f+.25
     for(let l=0;l<4;l++){
      const t=l/4,T=t+.25
      k.quad(...[P(f,t),P(F,t),P(F,T),P(f,T)].map(q=>p(...q)),new TColor(c).multiplyScalar(.88+.04*l))
     }
     beam(P(f,0),P(F,0),.13,.155,dark)
     const A=P(f,0),B=P(F,0)
     A[1]-=.128;B[1]-=.128
     beam(A,B,.086,.11,0x775a3b)
     if(w>6){
      for(let m=0;m<3;m++){
       const a=P(f+m/12,0),b=P(f+m/12,.21)
       a[1]-=.064;b[1]-=.11;beam(a,b,.084,.084,dark)
      }
     }
    }
    for(let l=0;l<4;l++)beam(P(1,l/4),P(1,(l+1)/4),.14,.15,c)
   }
   box(u,y+h+.07,v,r+.31,.19,.24,c)
  }
  const TColor=T.Color
  fn({box,beam,cyl,roof,p})
 }
 function hall(x,z,a,w,d,h,c=0x484948,wood=0x604533,opt={}){
  place(x,z,a,({box,beam,cyl,roof})=>{
   const base=opt.base??.58,W=w*.84,D=d*.81,e=base+h,l=opt.light??0xe3dcc7
   box(0,(base-2)/2,0,W+.37,base+2,D+.37,grey)
   box(0,base+h/2,0,W,h,D,l)
   const n=Math.min(9,Math.max(2,Math.round(W/2.8))),b=W/n
   for(const s of S){
    for(let j=0;j<=n;j++){
     const t=j*b-W/2
     box(t,base+h/2,s*D/2,.145,h,.18,wood)
     if(j===n)break
     const Y=base+h*.41
     box(t+b/2,Y,s*(D/2+.025),b-.12,h*.77,.09,opt.glass?0x43535c:0x625849,opt.glass?'glass':'akari')
     for(let q=1;q<(s>0?6:3);q++)box(t+q*b/(s>0?6:3),Y,s*(D/2+.093),.044,h*.77,.07,wood)
    }
    for(const f of [.04,.76,.96])box(0,base+h*f,s*(D/2+.085),W+.35,.134,.18,wood)
    for(let j=0;j<6;j++)box(s*W/2,base+h/2,D*(j/5-.5),.14,h,.15,wood)
    for(const f of [.12,.78,.96])box(s*W/2,base+h*f,0,.17,.13,D+.18,wood)
    if(opt.glass)box(s*W/2,base+h*.45,0,.07,h*.6,D-.15,0x394446,'glass')
   }
   box(0,base,0,w*.94,.17,d*.94,wood)
   roof(e,w,d,opt.rise||Math.min(w,d)*.31,w*(opt.ridge??.48),c,Math.min(.56,w*.031))
   if(w>=6){
    for(let i=0;i<=n;i++){
     const u=(i/n-.5)*W
     box(u,e-.1,D/2+.12,.47,.16,.49,wood)
     box(u,e-.26,D/2+.09,.31,.15,.35,dark)
    }
    const entry=Math.min(2.55,W*.5)
    box(0,base+h*.4,D/2+.141,entry,h*.79,.078,dark)
    for(const s of S){
     box(s*entry*.24,base+h*.4,D/2+.19,entry*.45,h*.74,.053,wood)
     box(s*entry*.24,base+h*.56,D/2+.225,entry*.394,h*.36,.032,0x272822)
     for(let i=1;i<6;i++)box(s*(.043+entry*.066*i),base+h*.56,D/2+.249,.036,h*.366,.052,wood)
     box(s*.091,base+1.04,D/2+.26,.075,.18,.046,0x9e8454)
    }
   }
   if(opt.porch){
    const span=Math.min(6,W*.64)
    for(const s of S)box(s*span*.4,e*.44,D/2+1.23,.21,e*.94,.21,wood)
    roof(e*.89,span,3.4,1.04,span*.45,c,.2,0,D/2+.52)
    for(let j=0;j<4;j++)box(0,base*(j+1)/8,D/2+2.4-.34*j,span*.72,base*(j+1)/4,.36,stone)
    for(const t of S){
     box(t*span*.4,e*.81,D/2+1.23,.76,.16,.51,wood)
     box(t*span*.4,e*.76,D/2+1.23,.48,.24,.42,dark)
     const u=t*span*.295
     cyl(u,e*.65,D/2+1.32,.19,.59,0xe9d3aa,.19,10,'akari')
     for(const o of [-.32,.32])cyl(u,e*.65+o,D/2+1.32,.2,.075,dark)
     cyl(u,e*.78,D/2+1.32,.021,e*.24,dark)
    }
    box(0,e*.82,D/2+1.23,span*.94,.23,.24,wood)
    box(0,base+h*.86,D/2+.25,span*.32,.52,.16,0x27241c)
   }
  })
 }
 function path(points,width,steps=false,color=0xb5b1a7){
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[X,Z]=points[j],dx=X-x,dz=Z-z,L=Math.hypot(dx,dz)
   if(L<.05)continue
   const u=dx/L,v=dz/L,n=Math.ceil(L/(steps?.46:1.23)),m=Math.ceil(width/(width>8?2:1.15))
   const P=(i,t)=>{const a=x+dx*i/n+v*t,b=z+dz*i/n-u*t;return [a,H(a,b)+.044,b]}
   for(let i=0;i<n;i++){
    if(steps){
     const [a,y,b]=P(i+.5,0),h=Math.abs(P(i+1,0)[1]-P(i,0)[1])+.16
     k.add(new T.BoxGeometry(width,h,L/n+.012).rotateY(Math.atan2(u,v)).translate(a,y-h/2+.06,b),stone)
    }else for(let q=0;q<m;q++){
     const a=(q/m-.5)*width,b=a+width/m
     k.quad(P(i,a),P(i,b),P(i+1,b),P(i+1,a),new T.Color(color).multiplyScalar(.89+.12*Math.abs(Math.sin(i*71+q*31))))
    }
   }
  }
 }
 function fence(x,z,X,Z,h=1.32,c=grey,cover=false){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/(cover?2.65:1.54))
  for(let i=0;i<=n;i++){
   const a=x+(X-x)*i/n,b=z+(Z-z)*i/n,y=H(a,b)
   k.box(a,y+h/2-.1,b,.18,h+.25,.18,c)
   if(i===n)break
   const u=a+(X-x)/n,v=b+(Z-z)/n,Y=H(u,v)
   for(const f of [.22,.87])k.beam([a,y+h*f,b],[u,Y+h*f,v],.14,.15,c)
   if(cover)for(const s of S)k.beam([a,y+h,b],[u,Y+h,v],.16,1.16,0x464748)
  }
 }
 function lantern(x,z,h=2){
  const y=H(x,z)
  for(const [a,b,r,t]of [[0,.13,.25,.2],[.13,.55,.081,.069],[.55,.62,.2,.2],[.62,.8,.14,.14],[.8,.91,.26,.064],[.91,1,.064,.01]])
   k.cyl(x,y+h*(a+b)/2,z,h*r,(b-a)*h,a===.62?0xe3c891:grey,h*t,6,a===.62?'akari':undefined)
  for(const s of S)k.box(x+s*h*.119,y+h*.71,z,.058,.2*h,.08,dark)
 }
 function torii(x,z,a,h,c=0xa62e1c){
  place(x,z,a,({box,cyl,beam})=>{
   for(const s of S){
    cyl(s*h*.33,h*.423,0,h*.047,h*.9,c,h*.039)
    cyl(s*h*.33,.09,0,h*.068,.4,grey)
    beam([0,h*.922,0],[s*h*.67,h*.965,0],h*.057,h*.094,dark)
    beam([0,h*.874,0],[s*h*.63,h*.914,0],h*.053,h*.073,c)
   }
   box(0,h*.69,0,h*1.04,h*.061,h*.052,c)
   box(0,h*.79,.03,h*.098,h*.21,.16,dark)
  })
 }
 function gate(x,z,a,w,c=dark,bell=false){
  place(x,z,a,({box,cyl,roof})=>{
   const y=bell?3.35:Math.min(5,w*.59)
   for(const s of S)for(const t of S){
    box(w*.31*s,y/2-.15,w*.18*t,.31,y+.3,.31,c)
    box(w*.31*s,y-.32,w*.18*t,.67,.23,.63,c)
   }
   for(const t of S)box(0,y-.15,w*.18*t,w*.88,.28,.31,c)
   roof(y,w,.63*w,w*.26,w*.53,0x47484a)
   if(bell){cyl(0,y-1,0,.61,1.51,0x374639,.41);cyl(0,y-1.75,0,.68,.14,0x25372e)}
  })
 }
 function basin(x,z,a){
  place(x,z,a,({box,roof})=>{
   for(const s of S)for(const t of S)box(s*1.59,1.29,t*1.12,.14,2.95,.14,dark)
   roof(2.78,4.49,3.55,1,1.3,0x445351)
   box(0,.42,0,2.2,.94,1.28,grey);box(0,.903,0,1.99,.035,1.08,0x537576,'glass')
   box(0,1.04,0,.069,.065,1.42,0xb49a62)
  })
 }
 function pair(x,z,a,d){
  for(const s of S){
   const [X,,Z]=local(x,z,a)(d*s,0,0)
   place(X,Z,a-s*39,({box,p})=>{
    box(0,.31,0,.74,.96,.93,grey);box(0,.81,0,.89,.12,1,stone)
    for(const [u,y,v,w,h,b]of [[0,1.17,-.1,.3,.43,.35],[0,1.58,.1,.29,.31,.28],[0,1.51,.36,.16,.1,.15],[-.18,1.1,.23,.08,.28,.09],[.18,1.1,.23,.08,.28,.09],[0,1.31,-.42,.13,.23,.1],[-.18,1.79,.08,.08,.14,.09],[.18,1.79,.08,.08,.14,.09]])k.add(new T.SphereGeometry(1,7,5).scale(w,h,b).translate(...p(u,y,v)),0x73736c)
   })
  }
 }
 function marker(x,z,a){
  place(x,z,a,({box})=>{box(0,.1,0,1,.46,.9,grey);box(0,1.56,0,.62,2.58,.43,stone)})
  if(typeof document==='undefined')return
  const c=document.createElement('canvas');c.width=128;c.height=640
  const g=c.getContext('2d'),str=info.名前.split(' ')[0]
  g.fillStyle='#242221';g.font='bold 106px "Yu Mincho",serif';g.textAlign='center';g.textBaseline='middle'
  Array.from(str).forEach((ch,i)=>g.fillText(ch,64,320+(i-(str.length-1)/2)*Math.min(122,614/str.length),113))
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(.48,2.36),new T.MeshStandardMaterial({map,alphaTest:.45}))
  mesh.position.set(...local(x,z,a)(0,1.56,.223));mesh.rotation.y=rad(a);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 }
 function finish(){
  root.add(k.done());root.updateMatrixWorld(true)
  const packs=new Map(),out=new T.Group();out.name=info.名前
  root.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material,key=m.map?m:m.name
   if(!packs.has(key))packs.set(key,{m,arr:[],size:0})
   const b=packs.get(key),g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
   g.applyMatrix4(o.matrixWorld);b.arr.push(g);b.size+=g.attributes.position.count
  })
  for(const {m,arr,size}of packs.values()){
   const geo=new T.BufferGeometry()
   for(const key of Object.keys(arr[0].attributes)){
    const dim=arr[0].attributes[key].itemSize,d=new Float32Array(size*dim)
    let off=0
    for(const g of arr){d.set(g.attributes[key].array,off);off+=g.attributes[key].array.length}
    geo.setAttribute(key,new T.BufferAttribute(d,dim))
   }
   const mesh=new T.Mesh(geo,m);mesh.castShadow=mesh.receiveShadow=true;out.add(mesh)
  }
  return out
 }
 return {k,place,prefab,hall,path,fence,lantern,torii,gate,basin,pair,marker,finish}
}