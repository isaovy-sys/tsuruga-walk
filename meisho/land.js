// PCの2m土地マスクと実際に生成した道を同じ座標で照合。配布元の地図は変更しない。
const W=3200,N=3400,ground=r=>!r.t&&!r.b&&!(r.ly>0)&&r.c<=7
export function landBoundaries(S,H,id){
 const ta=S.ta
 if(!ta||ta.d?.length!==W*N*4)return
 const d=ta.d
 // 蓮ケ浦付近。航空写真で確認した造成面のみ土にする。西側の細長い農道と水田は残す。
 if(id==='0_-4'){
  const outline=[[1396,-1026],[1443,-1026],[1456,-995],[1450,-977],[1430,-959],[1423,-933],[1409,-902],[1387,-950],[1390,-983]]
  for(let z=-1025;z<=-901;z+=2)for(let x=1387;x<=1457;x+=2){
   let inside=false
   for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const [u,v]=outline[i],[a,b]=outline[j]
    if((v>z)!==(b>z)&&x<u+(z-v)*(a-u)/(b-v))inside=!inside
   }
   const i=ta.k(x,z)
   if(inside&&(d[i]||d[i+2])){d[i]=d[i+2]=0;d[i+1]=120}
  }
 }
 const grade=(x,z)=>Math.hypot(H(x+2,z)-H(x-2,z),H(x,z+2)-H(x,z-2))*.25
 // 田の縁の段差だけでは除外しない。広めの勾配も急な面を畦草に戻す。
 for(let i=0;i<d.length;i+=4){
  if(!d[i])continue
  const x=(i/4%W)*2-2199,z=Math.floor(i/(4*W))*2-5199
  if(grade(x,z)<=.2)continue
  const slope=Math.hypot(H(x+5,z)-H(x-5,z),H(x,z+5)-H(x,z-5))*.1
  if(slope>.18){d[i]=0;d[i+1]=0;d[i+2]=1}
 }
 // 道を短く区切り、斜めの長い道路でも全地図を探索しない。
 for(const r of S.roads){
  if(!ground(r))continue
  const half=r.w*.5,pad=half+Math.SQRT2
  for(let j=1;j<r.p.length;j++){
   const [a,b]=r.p[j-1],[c,e]=r.p[j],len=Math.hypot(c-a,e-b)
   if(!len)continue
   const u=(c-a)/len,v=(e-b)/len
   for(let l=0;l<len;l+=32){
    const t=Math.min(l+32,len),x=a+l*u,z=b+l*v,X=a+t*u,Z=b+t*v
    const left=Math.max(0,Math.floor((Math.min(x,X)-pad+2200)/2)),right=Math.min(W-1,Math.floor((Math.max(x,X)+pad+2200)/2))
    const top=Math.max(0,Math.floor((Math.min(z,Z)-pad+5200)/2)),bottom=Math.min(N-1,Math.floor((Math.max(z,Z)+pad+5200)/2))
    for(let h=top;h<=bottom;h++)for(let k=left;k<=right;k++){
     const i=(k+h*W)*4
     if(!d[i]&&!d[i+2]&&d[i+1]!==180)continue
     const dx=k*2-2199-a,dz=h*2-5199-b,q=Math.min(len,Math.max(0,dx*u+dz*v)),D=(dx-u*q)**2+(dz-v*q)**2
     if(D>pad*pad)continue
     if(D<=half*half){d[i]=d[i+2]=0;d[i+1]=r.rn===2?140:20}
     else if(d[i]){d[i]=d[i+1]=0;d[i+2]=1}
    }
   }
  }
 }
 ta.tex.needsUpdate=true
 // 駐車枠と車体の向きで判定。敷地内通路も含め、橋とトンネルは除外。
 function allowed([x,z,a]){
  const i=ta.k(x,z)
  if(i<0||d[i]||d[i+2]||[40,60,160,180].includes(d[i+1])||grade(x,z)>.09)return false
  const u=Math.cos(a),v=Math.sin(a)
  let bad=0
  for(const l of [-2.35,0,2.35])for(const w of [-1.25,0,1.25]){
   const X=x+u*l-v*w,Z=z+v*l+u*w,k=ta.k(X,Z)
   if(k>=0){
    if(d[k])return false
    if(d[k+2]||d[k+1]===180)bad++
   }
   for(const s of S.rg.at(X,Z))if(ground(s.r)&&S.near(s,X,Z)[0]<s.r.w*.5+.04)return false
  }
  return bad<4
 }
 ta.cleanLand=c=>{
  for(const key of ['slots','park'])if(c[key])c[key]=c[key].filter(allowed)
  if(c.tr)c.tr=c.tr.filter(([x,z])=>!S.rg.at(x,z).some(s=>ground(s.r)&&S.near(s,x,z)[0]<s.r.w*.5+.18))
  return c
 }
}