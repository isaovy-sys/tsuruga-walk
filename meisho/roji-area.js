// 初期マップと広域マップの既存店用。掲載名・入口・間口は元データを維持、未確認の店名や宣伝文句は生成しない。
export function insideDetail(g,K,W,E){
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,2.6-y-h,w,h)}
 const disk=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,2.6-y,a,b,0,0,7);g.fill()}
 g.save()
 if(W==='L')for(let j=1;j<=9;j++){
  const x=.32+j*.236
  r(x,.78,.061,1.4,'#24170fd9');r(x,.78,.018,1.4,'#ad8058')
 }
 if(W==='T')for(let j=0;j<22;j++)r(.13,.111+j*.1,2.74,.014,'#edf1ef')
 if(E==='L'){
  for(let j=1;j<10;j++)r(3.75+.15*j,.13,.026,.47,'#241b18')
  r(3.77,.6,1.46,.024,'#af9068')
 }
 if(E==='G'){
  for(const x of [3.43,4.53]){
   r(x,1.07,1.04,.037,'#d4e3e4bd')
   r(x+.39,1.24,.26,.092,'#29546a')
   for(let j=0;j<3;j++)r(x+.45+.052*j,1.263,.024,.047,'#e2f0ed')
  }
  r(5.02,1.53,.31,.38,'#eee8d6')
  for(let j=0;j<4;j++)r(5.06,1.58+j*.08,.23,.026,j===3?'#ad4937':'#60534a')
 }
 if(W==='G'||W==='F'){
  g.beginPath();g.rect(.12,.24,2.76,1.98);g.clip()
  const warm=K<9||K===10
  let bg=g.createLinearGradient(0,.24,0,2.23)
  bg.addColorStop(0,warm?'#2c201c':'#595d5e');bg.addColorStop(.34,warm?'#a27146':'#d2cbc0');bg.addColorStop(1,'#322f30')
  r(0,.32,3,2.1,bg)
  for(let j=0;j<6;j++){
   let x=j*.49+.05
   r(x,1.62,.46,.28,warm?'#473229':'#9a9894')
   for(let i=0;i<4;i++)r(x+.04,1.66+.056*i,.18+.048*((i+j)%4),.017,'#fff4cf')
   r(x,1.96,.39,.032,warm?'#ffe8ac':'#ffffff')
  }
  if(K<9){
   const seat=['#903b29','#702b22','#794127','#73442a','#6f3931','#6b482e','#492524','#50372b','#71352c'][K]
   for(let x of [.49,1.49,2.49]){
    r(x,1.55,.014,.84,'#272323')
    disk(x,1.56,.142,.091,K===7?'#34231c':'#c87a3d')
    disk(x,1.52,.132,.026,'#fff9b8')
    for(let s of [-1,1]){r(x+s*.36-.103,.44,.21,.62,seat);r(x+s*.36-.11,1.04,.22,.035,'#bf9360')}
    r(x-.03,.41,.06,.49,'#201b18');r(x-.36,.88,.72,.07,'#bb8a55')
    r(x+.12,.95,.08,.12,'#fdf6e3');r(x-.08,.96,.06,.18,'#512921')
   }
  }else if(K===11){
   r(.14,1.99,2.7,.036,'#403d3b')
   for(let i=0;i<10;i++){
    let x=.3+i*.265
    r(x,1.8,.014,.19,'#cbbeb2')
    let c=['#ae7460','#bfac84','#2e404e','#dfd7c1','#423936'][i%5]
    r(x-.105,.7,.207,1.08,c);r(x-.14,1.4,.28,.33,c);r(x-.074,.77,.023,.92,'#ffffff32')
   }
  }else if(K===12||K===14){
   for(let x of [.6,1.5,2.4]){
    r(x-.34,.89,.68,1.07,'#f2efe2');r(x-.3,.95,.6,.96,K===12?'#54646a':'#adc4c6')
    r(x-.36,.82,.72,.09,'#755e45');r(x-.24,.45,.48,.33,K===12?'#443734':'#355557')
    r(x-.25,.73,.5,.36,K===12?'#685246':'#53958e')
   }
  }else{
   for(let j=0;j<4;j++){
    const y=.48+j*.298
    r(.14,y,2.73,.26,'#292527')
    for(let i=0;i<15;i++){
     let x=.22+i*.184,c=['#dbb274','#ede4c8','#975543','#bf8434','#688465'][(i*7+j)%5]
     if(K===10){disk(x,y+.125,.081,.088,'#b36a2b');disk(x,y+.153,.061,.048,'#f4bf67')}
     else{r(x-.07,y+.02,.136,.15+(i%3)*.034,c);r(x-.064,y+.074,.125,.042,'#fcf6e2')}
    }
    r(.14,y,2.73,.036,'#cab999')
   }
  }
  r(0,0,3,2.6,'#25486544')
  for(let x of [.28,.41,1.64,2.62]){g.save();g.transform(1,0,-.3,1,x,0);r(0,0,.074,2.6,'#ffffff20');g.restore()}
  for(let j=1;j<(W==='F'?3:2);j++)r(.1+j*2.76/(W==='F'?3:2),.38,.04,2,'#383535')
 }
 g.restore()
}
export function streetDetail({K,D0,w,top,da,mw,n3,dr,box,hx,fr,bw,ty,bh,free}){
 if(w<2.1)return
 const W=D0[5],E=D0[6],wood=W==='L',shade=hx('#393735'),brass=hx('#b88e55'),metal=hx('#a5acaf')
 const B=(a,z,l,d,b,h,col)=>box('trim',a,z,l,d,b,h,col,1)
 for(let i=0;i<n3;i++){
  const x=(i+.5)*mw-w/2
  if(i===dr){
   const r=mw*(E==='L'?.25:E==='G'?.366:.17)
   for(let s of [-1,1])B(x+s*r,.17,.046,.091,.04,2.31,fr)
   B(x,.19,2*r+.1,.14,2.28,2.395,fr)
   if(E==='G'){B(x,.266,.27,.061,2.28,2.345,shade);B(x,.165,.038,.06,.04,2.28,metal)}
   else B(x+r*.68,.225,.033,.072,.85,1.33,brass)
   if(free(x,.45))B(x,.36,Math.min(1.52,2*r),.4,.006,.022,shade)
   continue
  }
  if(W==='T'){
   B(x,.173,.46,.077,.34,.418,shade)
   B(x,.27,mw,.24,2.26,2.49,fr)
   continue
  }
  const r=mw*(wood?.39:W==='S'?.165:.46),cx=W==='S'?x-mw*.234:x,lo=wood?.76:W==='S'?1.2:.36,hi=wood?2.18:W==='S'?2.06:2.36
  if(wood||W==='S')for(let s of [-1,1])B(cx+s*r,.175,.06,.105,lo,hi,fr)
  B(cx,.205,r*2+.07,.19,lo-.063,lo+.015,wood?fr:metal)
  if(wood)B(cx,.192,2*r,.118,2.14,2.21,fr)
  if(K===14)B(cx,.155,2*r,.027,1.14,1.24,hx('#549492'))
  if(K===7||K===10)B(cx,.247,2*r,.2,.33,.41,brass)
 }
 B(0,.398,bw+.034,.103,ty+bh+.06,ty+bh+.13,shade)
 for(let x of bw>3.3?[-bw*.32,bw*.32]:[0]){
  B(x,.52,.034,.43,ty+bh+.1,ty+bh+.136,shade)
  B(x,.734,.196,.128,ty+bh+.028,ty+bh+.16,shade)
  B(x,.727,.17,.13,ty+bh+.02,ty+bh+.04,hx('#fff0c6'))
 }
}