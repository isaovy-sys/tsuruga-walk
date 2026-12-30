// 既存の輪郭に合わせて一面だけを正面にする。窓は通常の不透明材質。
const colors={
 hospital:[224,229,226,47,117,124],school:[220,213,191,120,91,69],university:[207,201,184,120,86,64],
 kindergarten:[240,226,187,83,141,132],hotel:[178,168,157,75,64,60],office:[197,202,205,65,80,91],
 industrial:[181,190,195,71,90,106],warehouse:[199,202,199,73,92,111],dealer:[224,227,229,47,53,58],
 retail:[220,216,206,87,89,88],commercial:[209,208,205,68,82,97],food:[207,195,177,111,59,45]
}
export function frontage(m,p,base,ht,shop,{roadD,lin,gbf,obox,wall,busy,name,sg,extra}){
 const [kind,,edge,pos]=m,point=kind==='point',school=/school|university|kindergarten/.test(kind),shed=/industrial|warehouse/.test(kind),store=/dealer|retail|food/.test(kind)
 const pal=colors[kind]||colors.retail,body=lin(...pal.slice(0,3)),trim=lin(...pal.slice(3)),dark=lin(53,61,67)
 let best=Infinity,face,signed=-1,covered=shop>=0
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
  if(sg.some(s=>Math.hypot(s[1]-(a[0]+b[0])/2,s[2]-(a[1]+b[1])/2)<1.2)){covered=true;signed=i}
  if(l<5)continue
  const u=dx/l,v=dz/l,r=edge===i?pos/1000:.5,x=a[0]+dx*r,z=a[1]+dz*r,d=roadD(x,z)
  if(d<.65||busy(x+v*.65,z-u*.65))continue
  const ahead=roadD(x+v*3,z-u*3)
  if(i!==edge&&i!==shop&&i!==signed&&(ahead>=d||d>48))continue
  const score=i===edge?-500:i===shop?-200:i===signed?-100:ahead-(d-ahead)*2-Math.min(28,l)*.23
  if(score<best){best=score;face={i,u,v,x,z,l,d,r}}
 }
 const key=school||kind==='hospital'?'rib':shed?'whs':kind==='hotel'?'pun':kind==='dealer'?'pan':store?(ht<6?'wall':'mix'):'rib'
 const hall=name.includes('福井市役所'),fujita=name==='ホテルフジタ 福井'
 if(hall||fujita){
  const stone=hall?lin(217,212,201):lin(228,217,201)
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],l=Math.hypot(X-x,Z-z)
   if(l<2)continue
   const u=(X-x)/l,v=(Z-z)/l,g=gbf('plain',x,z)
   function strip(s,w,y,H,d,col){obox(g,x+u*s+v*.085,z+v*s-u*.085,u,v,w,d,base+y,base+y+H,col,1)}
   strip(l/2,l,ht-.16,.48,.45,stone)
   strip(l/2,l,ht-.35,.17,.31,dark)
   if(fujita){
    strip(l/2,l,12.43,.52,.56,stone)
    strip(l/2,l,12.95,.18,.37,trim)
    strip(l/2,l,3.48,.43,.66,stone)
   }
   if(l>10){
    const n=Math.round(l/(hall?5.7:6.4))
    for(let j=0;j<=n;j++)strip(j*l/n,.39,.04,hall?ht-.3:3.46,.46,stone)
   }
  }
 }
 // 道から離れた校舎やホテルでも中庭・側面に建物の用途を残す。
 if((school||kind==='hospital'||kind==='hotel')&&ht>6){
  const hotel=kind==='hotel',floors=m[4]||Math.max(2,Math.round(ht/(hotel?3.15:3.6)))
  const ledge=hotel?lin(203,194,179):lin(224,222,209)
  for(let j=0;j<p.length;j++){
   const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],L=Math.hypot(X-x,Z-z)
   if(L<5)continue
   const u=(X-x)/L,v=(Z-z)/L,g=gbf('plain',x,z)
   const rail=(s,w,h,H,d,col)=>obox(g,x+u*s+v*.06,z+v*s-u*.06,u,v,w,d,base+h,base+H,col,1)
   rail(L/2,L,ht-.08,ht+.24,.32,ledge)
   if(hotel){
    rail(L/2,L,ht-.42,ht-.16,.25,trim)
    rail(L/2,L,3.48,3.72,.43,ledge)
    for(const s of [.34,L-.34])rail(s,.55,.06,ht-.16,.29,trim)
   }else{
    for(let k=1;k<floors;k++)rail(L/2,L-.1,k*ht/floors-.14,k*ht/floors+.04,.47,ledge)
    if(L>11){
     const n=Math.round(L/7)
     for(let k=0;k<=n;k++)rail(.22+(L-.44)*k/n,.31,3.46,ht,.33,ledge)
    }
    rail(L/2,L,.02,.5,.26,trim)
   }
  }
 }
 if(point&&(!face||ht<3.3))return null
 if(!face||ht<3.3)return {key,body,i:-1}
 const {i,u,v,x,z,l,d,r}=face,g=gbf('plain',x,z)
 const box=(s,t,w,depth,h,H,c)=>obox(g,x+u*s+v*t,z+v*s-u*t,u,v,w,depth,base+h,base+H,c,1)
 const w=Math.min(l*Math.min(r,1-r)*1.84,shed?5:store?5.6:4.4),h=Math.min(ht-.48,shed?4.25:3.02),depth=Math.min(d-.25,kind==='hospital'?2.65:store?1.32:1.75)
 const lab=m[5]
 if(covered&&lab&&signed===i&&shop<0&&l>5.7){
  // 既存の店名を残し、壁端に業種別の意匠を寄せる
  const side=-l*.5+.61,aw=Math.min(.83,d-.3),med=/医院|歯科|くすり|薬局|病院|クリニック/.test(lab)
  const food=/食|料理|寿司|居酒屋|ラーメン|焼肉|バー/.test(lab),cafe=/パン|菓子|喫茶/.test(lab)
  const color=med?lin(21,121,131):food?lin(133,43,33):cafe?lin(122,84,55):lab==='郵便局'?lin(210,57,35):lab==='食品スーパー'?lin(37,111,72):lin(57,74,90)
  const pale=lin(240,238,229)
  if(lab==='ヘアサロン'){
   for(let j=0;j<13;j++)box(side,.3,.19,.26,.56+j*.117,.56+(j+1)*.117,[pale,lin(189,48,41),pale,lin(28,71,129)][j%4])
   for(let h of [.45,2.08])box(side,.29,.26,.31,h,h+.11,dark)
  }else if(food||cafe){
   box(side,.17,.82,.28,.08,2.56,dark)
   for(let j=-2;j<=2;j++)box(side+j*.16,.33,.079,.08,.12,2.49,lin(148,98,65))
   if(food){box(side,.46,.38,.31,1.24,1.91,color);for(let h of [1.15,1.91])box(side,.46,.29,.33,h,h+.09,dark)}
   else for(let j=0;j<6;j++)box(side+.8+j*.39,aw/2,.39,aw,2.35,2.55,j%2?color:pale)
  }else{
   box(side,.13,.94,.22,.07,2.55,pale)
   box(side,.26,.82,.08,.28,2.46,color)
   if(med){box(side,.315,.51,.05,1.88,2.02,pale);box(side,.315,.14,.05,1.69,2.21,pale)}
   else for(let j=0;j<3;j++)box(side,.32,.54,.05,1.8+j*.15,1.86+j*.15,pale)
   if(/銀行|郵便局|スーパー|薬局|病院/.test(lab))box(0,aw/2,Math.min(l*.66,7),aw,2.38,2.54,color)
  }
 }
 if(!covered&&lab){
  const medical=/医院|歯科|くすり|薬局|病院|クリニック/.test(lab)
  const food=/食|料理|寿司|居酒屋|ラーメン|焼肉|バー/.test(lab)
  const cafe=/パン|菓子|喫茶/.test(lab)
  const palette=medical?['#fafaf6','#007d83']:food?['#862c20','#fff3d3']:cafe?['#553523','#fff1d5']:lab==='郵便局'?['#cf3926','#ffffff']:lab==='食品スーパー'?['#156645','#fffbdc']:['#f7f5f0','#253951']
  const W=Math.min(l-.45,Math.max(3.1,lab.length*.84)),H=W/5.5,Y=Math.min(ht-H*.5-.13,point?3.3:4.3)
  const sign=[lab,x,z,v,-u,l,ht,2,0]
  sign.pos={x:x+v*.41,z:z-u*.41,y:base+Y,w:W,h:H,full:W,pal:palette}
  extra.push(sign)
  box(0,.17,W+.12,.41,Y-H*.5-.05,Y+H*.5+.05,dark)
  if(point&&Y-H*.5>2.48){
   const top=Y-H*.5-.12,reach=Math.min(d-.16,1.05)
   const tone=food?lin(141,44,30):medical?lin(28,127,137):cafe?lin(112,77,48):trim
   const jamb=cafe||food?lin(84,53,37):dark,glass=lin(49,67,72),warm=lin(210,181,135)
   box(0,.08,W,.15,-.08,top,jamb)
   const doorX=-W*.27
   box(doorX,.17,1.08,.06,.11,top-.21,glass)
   box(doorX+.38,.24,.043,.072,.83,1.43,warm)
   box(doorX,.22,1.08,.05,2.12,2.21,jamb)
   const display=W*.69-1.02
   box(W*.16,.17,display,.06,.55,top-.22,glass)
   for(let j=0;j<3;j++)box(W*.16+display*(j-1)/4,.21,.048,.04,.55,top-.17,jamb)
   box(W*.16,.22,display+.12,.12,.48,.57,tone)
   if(cafe||food){
    for(let j=0;j<5;j++)box(W*.16,.17+j*.012,display,.08,.06+j*.083,.12+j*.083,tone)
    box(W*.24,.26,.52,.08,.79,1.43,jamb)
    for(let j=0;j<5;j++)box(W*.24,.306,.36-j%2*.1,.015,.91+j*.09,.93+j*.09,warm)
   }
   box(0,reach/2,W,reach,top-.12,top,tone)
   if(cafe)for(let j=0;j<8;j++)box((j-3.5)*W/8,reach,W/16,.06,top-.23,top,body)
   if(food&&top>2.59)for(let j=-2;j<=2;j++)box(j*.42,.32,.39,.05,top-.52,top-.11,tone)
   if(medical){box(-W*.44,.27,.36,.16,.36,top-.14,body);box(-W*.44,.37,.23,.06,.61,top-.33,tone)}
  }
 }
 if(point)return null
 if((hall||fujita)&&w>=4){
  const wide=Math.min(l*.72,12),reach=Math.min(d-.35,4.6)
  box(0,reach/2,wide,reach,h+.2,h+.56,body)
  box(0,reach-.07,wide,.16,h+.25,h+.36,dark)
  for(const side of [-1,1])box(side*(wide*.5-.45),reach-.38,.4,.44,0,h+.22,body)
 }
 if(kind==='dealer'&&l>10){
  const center=l*(.5-r)
  box(center,.19,l-.1,.48,3.43,3.97,body)
  for(const side of [-1,1])box(center+side*(l/2-.3),.14,.51,.34,0,3.5,trim)
 }
 box(0,depth*.48,w,depth,h,h+.18,trim)
 box(0,depth-.055,w,.11,h-.055,h+.02,body)
 if(shop<0){
  const width=Math.min(w-.42,shed?4:2.55)
  for(const side of [-1,1])box(side*(width/2+.08),.105,.16,.23,0,h,dark)
  if(shed){
   box(0,.07,width,.12,0,h,body)
   for(let j=.22;j<h;j+=.24)box(0,.14,width,.04,j,j+.025,trim)
  }else{
   box(0,.09,width,.13,0,h,lin(49,69,79))
   box(0,.17,.055,.065,0,h,body)
   box(0,.17,width,.075,h-.57,h-.49,body)
   for(const s of [-1,1])box(s*.115,.22,.032,.07,.82,1.35,body)
  }
 }
 if(kind==='hotel'&&ht>8&&l>10){
  if(w>3.5&&depth>1)for(const s of [-1,1])box(s*(w/2-.26),depth-.24,.22,.26,0,h,trim)
 }
 if(kind==='hospital'&&l>11&&depth>1.25&&ht>5.5){
  const span=Math.min(8.5,l*Math.min(r,1-r)*1.7)
  box(0,depth*.5,span,depth,h+.22,h+.45,body)
  box(0,depth-.04,span,.13,h+.21,h+.35,trim)
  for(const s of [-1,1])box(s*(span*.5-.2),depth-.18,.22,.25,0,h+.22,trim)
 }
 if(school&&ht>7&&l>10){
  const high=ht-1.72
  box(0,.22,2.46,.47,h+.21,ht+.39,body)
  box(0,.49,1.62,.21,high-.81,high+.81,dark)
  box(0,.61,1.43,.08,high-.71,high+.71,lin(244,243,225))
  for(const s of [-1,1]){
   box(s*.59,.67,.11,.05,high-.026,high+.026,trim)
   box(0,.67,.05,.05,high+s*.59-.06,high+s*.59+.06,trim)
  }
  box(.175,.72,.41,.06,high-.036,high+.036,dark)
  box(0,.72,.064,.06,high,high+.49,dark)
 }

 return {key,body,i}
}
