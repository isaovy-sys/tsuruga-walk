// 外観用の自走式駐車場。元の輪郭と当たり判定を維持。階数には屋上を含めない。
import {kit} from '../tate/kit.js'
export function deck(label,poly,entry,levels,color,publicSign=true){
 const pts=[]
 for(let i=0;i<poly.length;i+=2)pts.push([poly[i]/10,poly[i+1]/10])
 const x=Math.round(pts.reduce((a,p)=>a+p[0],0)/pts.length),z=Math.round(pts.reduce((a,p)=>a+p[1],0)/pts.length)
 const local=pts.map(([a,b])=>[a-x,b-z]),[a,b]=local[entry], [c,d]=local[(entry+1)%local.length]
 const info={名前:label,枚:'0_0',原点:[x,z],消す:[[0,0]],木:[],札:[[(a+c)/2,(b+d)/2,2.4]],遠く:1350}
 function keidai(T,H){
  const q=kit(T,H,{W:1024,h:512,color:{sl:'#aaa9a4',edge:'#e1e2df',col:'#bebfbd',shade:'#424548',tint:color,roof:'#818485',line:'#f6f5ed',yellow:'#edb933',blue:'#414955',red:'#ac5140'}})
  const {frame,R,word,e,g}=q,y=H(0,0),pitch=3.22,top=pitch*levels
  R(0,0,1024,140,color);word(publicSign?'P　'+label:'駐 車 場',512,72,99,'#fff',{w:960})
  e.globalAlpha=.41;e.drawImage(g.canvas,0,0,1024,140,0,0,1024,140)
  // 既存の床より内側の暗部。ランプや車体は近くの階だけ立体。
  R(0,150,1024,284,'#303338')
  for(let i=0;i<4;i++){
   let u=i*256
   R(u+36,174,172,6,'#b5b7b1')
   R(u+10,330,224,96,'#474b51')
   if(i===2)continue
   R(u+61,263,138,99,'#212932')
   R(u+41,321,176,79,['#c3c4bf','#73767b','','#aaaca7'][i])
   R(u+50,334,36,13,'#933a37');R(u+173,334,36,13,'#933a37');R(u+110,360,40,16,'#e5e3ce')
  }
  const base=frame(0,0,1,0,y),faces=T.ShapeUtils.triangulateShape(local.map(p=>new T.Vector2(...p)),[])
  for(let j=0;j<=levels;j++){
   const h=j*pitch
   for(const f of faces){
    const [p,r,s]=f.map(i=>[local[i][0],h,-local[i][1]])
    base.tri(p,r,s,[0,1,0],j===levels?'roof':'shade')
   }
  }
  for(let i=0;i<local.length;i++){
   const [X,Z]=local[i],[A,C]=local[(i+1)%local.length],L=Math.hypot(X-A,Z-C)
   const {box:B,block,quad}=frame(A,C,(X-A)/L,(Z-C)/L,y)
   const face=block(0,0,L,.1).face
   const bays=Math.max(1,Math.round(L/7.65)),span=L/bays
   const front=i===entry,mid=Math.floor(bays/2)
   for(let j=0;j<=bays;j++){
    let u=j*span
    B(u-.123,u+.123,-.09,.29,-.59,top+1.12,'col')
    if(front&&(j===mid||j===mid+1))for(let r=0;r<5;r++)B(u-.14,u+.14,-.125,.27,r*.25,r*.25+.25,r%2?'shade':'yellow')
   }
   for(let j=0;j<=levels;j++){
    const h=j*pitch
    B(0,L,-.12,.21,h-(j?.41:.76),h+.04,'edge')
    if(j)face(0,0,L,h-.39,h-.29,.136,'tint')
    for(let k=0;k<bays;k++){
     let u=k*span
     const gate=!j&&front&&k===mid
     if(!gate&&(k===0||j===0&&front&&k===mid+1)){
      const end=!j&&front&&k<mid?mid*span:L
      face(0,u,end,h+.16,h+.42,.054,'sl')
      for(const t of [.66,1.06])face(0,u,end,h+t,h+t+.065,.046,'col')
     }
     if(!gate&&span>4)face(0,u+span*.5-.04,u+span*.5+.04,h,h+1.09,.021,'col')
     if(j===levels)continue
     if(span<2.2){B(u,u+span,0,.11,h,h+pitch,'col');continue}
     const depth=Math.min(1,span*.17)
     block(0,depth,L,.05).face(0,u,u+span,h,h+pitch-.31,0,gate?'shade':[2,152,1022,432])
     if(gate)B(u,u+span,-.35,.04,h+2.56,h+2.82,'yellow')
    }
   }
   if(!front)continue
   const sw=Math.min(L-.15,14.3),cx=Math.min(L-sw/2,(mid+.5)*span)
   B(cx-sw/2,cx+sw/2,-.38,.05,3,4.86,'tint')
   block(0,0,L,1).face(0,cx-sw/2,cx+sw/2,3.02,4.84,.41,[2,2,1022,138],1)
   // 屋上の標線・車止めと駐車車両は建物の内側に収まるものだけ
   const inside=(u,v)=>{const px=A+((X-A)*u+(Z-C)*v)/L,pz=C+((Z-C)*u-(X-A)*v)/L
    let hit=false
    local.forEach(([a,b],k)=>{const [c,d]=local[(k+1)%local.length];if((b>pz)!==(d>pz)&&px<(c-a)*(pz-b)/(d-b)+a)hit=!hit});return hit}
   for(let v=1;v<67;v+=11.5)for(let k=0;k*2.61+4<L;k++){
    let u=1+k*2.61
    if(![u,u+2.61].every(t=>[v,v+2.5,v+5].every(d=>inside(t,d))))continue
    quad([[u,top+.03,v],[u+.08,top+.03,v],[u+.08,top+.03,v+5],[u,top+.03,v+5]],[0,1,0],'line')
    B(u+.53,u+2,v+.54,v+.73,top,top+.14,'sl')
    if((13*k+Math.floor(v))%7>2)continue
    const col=['edge','blue','sl','red'][k%4]
    B(u+.44,u+2.14,v+.36,v+4.6,top+.2,top+.82,col)
    B(u+.53,u+2.05,v+1,v+4.1,top+.82,top+1.37,'shade')
    B(u+.51,u+2.07,v+1,v+4.09,top+1.37,top+1.46,col)
   }
  }
  return q.done(new T.Group())
 }
 return {info,keidai}
}