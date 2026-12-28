import * as T from 'three'
const sat=x=>Math.max(0,Math.min(1,x))
const ease=x=>sat(x)**2*(3-2*sat(x))
const progress=st=>st?.rig??st?.float??0
const sora=st=>st?.gear||0 // 空を飛んでいる間の格納
export const retractWheels=st=>Math.max(ease(progress(st)/.32),ease(sora(st)/.7))
export const marineDrop=st=>.30*sat(st?.foil||0)*ease(progress(st))
export function floats(parent){
 const hull=new T.Group();parent.add(hull)
 const paint=new T.MeshPhysicalMaterial({color:0x80132e,metalness:.6,roughness:.22,clearcoat:.94})
 const dark=new T.MeshStandardMaterial({color:0x20232d,metalness:.46,roughness:.39})
 const alloy=new T.MeshStandardMaterial({color:0x99a7b3,metalness:.83,roughness:.23})
 const lamp=new T.MeshBasicMaterial({color:0x87edff}),hole=new T.MeshBasicMaterial({color:0x080a11})
 const add=(p,g,m,x,y,z)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a}
 const box=(p,m,w,h,d,...xyz)=>add(p,new T.BoxGeometry(w,h,d),m,...xyz)
 const pair=[],covers=[]
 for(const side of [-1,1])for(const z of [-1.415,1.475]){
  const cap=new T.Group();hull.add(cap);covers.push({side,cap})
  cap.position.set(side*.82,.327,z)
  for(const [r,x,mat]of [[.331,0,dark],[.275,.013,paint],[.134,.023,dark],[.084,.032,alloy]]){
   add(cap,new T.CylinderGeometry(r,r,.018,28),mat,x*side,0,0).rotation.z=Math.PI/2
  }
 }
 // 細い船首、エッジの立ったチャイン、船尾の噴射口
 for(const s of [-1,1]){
  const pod=new T.Group(),jet=new T.Group(),arms=new T.Group()
  hull.add(pod,arms);pod.add(jet);pair.push({pod,s,jet,arms})
  const sections=[[-2.81,.012,.36],[-2.48,.14,.21],[-1.95,.255,.106],[-1.2,.299,.04],[.66,.308,.02],[1.86,.292,.052],[2.36,.24,.083]]
  const skin=(path,m)=>{
   const a=[],ix=[],n=path.length
   sections.forEach(([z,w,b],j)=>path.forEach(([u,v],i)=>{
    const k=j*n+i;a.push(u*w,b+v*w,z)
    if(i&&j)ix.push(k-n-1,k-n,k,k-n-1,k,k-1)
   }))
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();m.side=T.DoubleSide;add(pod,g,m,0,0,0)
  }
  skin([[-1,.09],[-.87,.56],[-.56,.82],[.58,.82],[.9,.52],[1,.09]],paint)
  skin([[-1,.09],[-1.04,-.06],[-.76,-.67],[0,-1.04],[.76,-.67],[1.04,-.06],[1,.09]],dark)
  skin([[s*1.017,.108],[s*1.046,-.01]],alloy)
  skin([[s*.927,.51],[s*.963,.39]],lamp)
  box(pod,dark,.42,.31,.047,0,.08,2.355)
  // 根元から斜め上に持ち上げ、山の頂点で外側へ折り返す。
  const links=[]
  arms.userData.links=links
  function segment(){
   const p=new T.Group();arms.add(p)
   box(p,dark,1,.113,.213,.5,0,0)
   box(p,paint,.88,.046,.216,.5,.055,0)
   box(p,alloy,.69,.019,.224,.5,-.025,0)
   return p
  }
  for(const z of [-1.39,1.33]){
   const joint=new T.Group();arms.add(joint)
   for(const [r,d,m] of [[.103,.25,dark],[.077,.258,alloy],[.054,.265,paint],[.026,.273,lamp]]){
    add(joint,new T.CylinderGeometry(r,r,d,16),m,0,0,0).rotation.x=Math.PI/2
   }
   box(pod,dark,.221,.1,.284,.038*s,.252,z)
   links.push({z,inner:segment(),outer:segment(),joint})
  }
  box(pod,alloy,.88,.047,.235,0,-.196,.94).rotation.z=-s*.125
  jet.position.set(0,.04,2.19)
  for(const [m,r,z,len] of [[dark,.217,.16,.34],[alloy,.197,.352,.082],[hole,.163,.397,.022],[dark,.079,.421,.041]]){
   add(jet,new T.CylinderGeometry(r,r*.96,len,24),m,0,0,z).rotation.x=Math.PI/2
  }
  add(jet,new T.TorusGeometry(.143,.012,6,30),lamp,0,0,.416)
  for(let j=0;j<5;j++)box(pod,dark,.236,.024,.066,0,.285,1.55+j*.107).rotation.x=.11
 }
 return st=>{
  const t=progress(st),u=ease((t-.32)/.68),cover=Math.max(ease((t-.15)/.27),ease((sora(st)-.5)/.5)),lift=st?.foil||0
  hull.visible=cover>0;if(!cover)return
  for(const {side,cap} of covers){
   cap.position.x=side*(.63+.224*cover);cap.scale.setScalar(.3+.7*cover)
  }
  for(const {pod,s,jet,arms} of pair){
   pod.visible=arms.visible=u>0;if(!u)continue
   const settle=Math.sin(Math.PI*ease((t-.76)/.24))
   pod.position.set(s*(.602+.632*u+.028*settle),.206-.158*u-lift*.63+marineDrop(st)-.024*settle,0)
   pod.scale.set(.24+.76*u,.2+.8*u,.32+.68*ease((u-.16)/.84))
   arms.scale.set(s,1,1)
   const foot=Math.abs(pod.position.x)+.038*pod.scale.x,fy=pod.position.y+.252*pod.scale.y
   const base=.58+.235*u,by=.315,peak=base+(foot-base)*.49,py=by+.221*u+.057*lift+.103*Math.sin(u*Math.PI)
   for(const {z,inner,outer,joint} of arms.userData.links){
    const depth=z*pod.scale.z
    joint.position.set(peak,py,depth);joint.scale.setScalar(u)
    inner.position.set(base,by,depth)
    inner.rotation.z=Math.atan2(py-by,peak-base)
    inner.scale.set(Math.hypot(py-by,peak-base),u,u)
    outer.position.set(peak,py,depth)
    outer.rotation.z=Math.atan2(fy-py,foot-peak)
    outer.scale.set(Math.hypot(fy-py,foot-peak),u,u)
   }
   jet.rotation.y=-(st.yr||0)*.27
  }
 }
}

// 水面に残る泡は車体と独立した座標で減衰させる。
export function wash(scene){
 const n=480,p=new Float32Array(3*n),sizes=new Float32Array(n),pool=[]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('scale',new T.BufferAttribute(sizes,1))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{px:{value:1}},
 vertexShader:'attribute float scale; varying float alpha; uniform float px; void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*scale/max(.1,-v.z),1.,98.);alpha=scale>0.?min(.56,.13/scale):0.;}',
 fragmentShader:'varying float alpha;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);gl_FragColor=vec4(.78,.95,1.,alpha*(1.-smoothstep(.06,1.,r)));}'})
 const spray=new T.Points(g,m);spray.visible=false;spray.frustumCulled=false;scene.add(spray)
 const size=new T.Vector2();spray.onBeforeRender=r=>m.uniforms.px.value=r.getDrawingBufferSize(size).y
 // 時間ごとの噴射口座標をつなぎ、旋回後も航跡を海面に残す。
 const history=[],count=90,ribbon=new T.BufferGeometry()
 const positions=new Float32Array(count*4*3),uv=new Float32Array(count*4*2),indices=[]
 for(let j=0;j<count;j++)for(let i=0;i<4;i++){
  const k=j*4+i
  if(j&&i%2===1)indices.push(k-5,k-4,k,k-5,k,k-1)
 }
 ribbon.setIndex(indices)
 ribbon.setAttribute('position',new T.BufferAttribute(positions,3))
 ribbon.setAttribute('uv',new T.BufferAttribute(uv,2))
 const foam=new T.Mesh(ribbon,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float time;
  float rand(vec2 p){return fract(sin(dot(p,vec2(12.71,79.57)))*4375.53);}
  float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
   return mix(mix(rand(a),rand(a+vec2(1,0)),b.x),mix(rand(a+vec2(0,1)),rand(a+vec2(1,1)),b.x),b.y);}
  void main(){
   vec2 q=vec2(v.x*5.,(v.y-time*.38)*42.);
   float n=noise(q)*.55+noise(q*3.5)*.45;
   float a=(1.-smoothstep(.26,1.,abs(v.x)+n*.5))*(1.-smoothstep(.05,1.,v.y));
   gl_FragColor=vec4(.69,.94,1.,a*smoothstep(.04,.71,n));}`}))
 foam.visible=false;foam.frustumCulled=false;scene.add(foam)
 function trail(st,dt,speed){
  for(const h of history)h.age+=dt
  while(history.length&&history.at(-1).age>1.9)history.pop()
  if(st.water&&speed>1&&st.boatSpeed>0){
   if(history.length&&history[0].age>.18)history.length=0
   const c=Math.cos(st.yaw),s=Math.sin(st.yaw)
   const h={x:st.x+2.57*s,z:st.z+2.57*c,c,s,age:0,v:sat(speed/24)}
   if(history.length>1&&history[1].age<.036)history[0]=h
   else history.unshift(h)
  }
  foam.visible=history.length>1
  if(!foam.visible)return
  foam.material.uniforms.time.value=st.t
  history.forEach(({x,z,c,s,age,v},j)=>{
   for(let i=0;i<4;i++){
    const k=j*4+i,w=i%2?1:-1
    const d=(i<2?-1:1)*(1.23+age*2.02)+w*(.26+age*3.65)*(.55+.45*v)
    positions.set([x+c*d,.061,z-s*d],3*k);uv.set([w,age/1.9],2*k)
   }
  })
  ribbon.attributes.position.needsUpdate=ribbon.attributes.uv.needsUpdate=true
  ribbon.setDrawRange(0,(history.length-1)*12)
 }
 let next=0,budget=0
 return (st,dt)=>{
  if(!st){foam.visible=false;history.length=0;spray.visible=false;pool.length=0;sizes.fill(0);return}
  const speed=Math.hypot(st.vx,st.vz),power=sat(speed/24)
  trail(st,dt,speed)
  if(st.water){
   budget+=dt*(speed>1?56+power*148:0)+(st.splash||0);st.splash=0
   const c=Math.cos(st.yaw),s=Math.sin(st.yaw)
   while(budget>=1){
    budget--
    const side=Math.random()<.5?-1:1,u=side*(1.29+Math.random()*.32),v=Math.random()<.48?2.63:Math.random()*4-2
    const lateral=side*(.6+Math.random()*2),aft=1+Math.random()*power*7
    pool[next]={x:st.x+c*u+s*v,z:st.z-s*u+c*v,dx:c*lateral+s*aft,dz:c*aft-s*lateral,t:0,vy:Math.random()*(1.3+power*2.3)}
    next=(next+1)%n
   }
  }
  if(!pool.length)return
  let alive=false
  pool.forEach((a,i)=>{
   const t=a.t+=dt
   if(t>2.2){sizes[i]=0;return}
   alive=true;p[i*3]=a.x+a.dx*t;p[i*3+1]=.044+Math.max(0,a.vy*t-5*t*t);p[i*3+2]=a.z+a.dz*t
   sizes[i]=(.079+.45*t)*(1-ease((t-1.25)/.95))
  })
  spray.visible=alive
  if(alive)g.attributes.position.needsUpdate=g.attributes.scale.needsUpdate=true
  else pool.length=0
 }
}