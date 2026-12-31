// chain.js の D.forEach 内の最後の g.restore() の直前に paintShop(g,d)。
// build の dp,n,dr,da,bh 決定後に if(name) detailShop(d,{box,face,P,free,w,top,da,mw,n,dr,bh})。
// 既存の絵の窓領域と空き領域だけ。匿名の面にも載る窓には店名・固有色を描かない。
const cvs=d=>/^(セブン|ファミマ|ローソン|オレボ)$/.test(d.id)
const use=d=>d.K!==13&&d.W!=='L'
export function paintShop(g,d){
 if(!use(d))return
 g.save()
 let seed=731+d.id.charCodeAt(0)
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const grad=(x,y,w,h,a,b)=>{const s=g.createLinearGradient(x,y,x,y+h);s.addColorStop(0,a);s.addColorStop(1,b);R(x,y,w,h,s)}
 const line=(x,y,X,Y,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 const text=(t,x,y,h,c,w)=>{g.font='900 '+h+'px "Yu Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y,w)}
 const cv=cvs(d),cafe=/珈琲|STAR/.test(d.id),low=d.W==='H'
 const shelf=(x,y,w,rows)=>{
  R(x,y,w,rows*21,'#554f44')
  for(let j=0;j<rows;j++){
   const Y=y+j*21
   for(let i=x+2;i<x+w-11;){
    const width=6+rand()*6,h=9+rand()*8
    R(i,Y+18-h,width-1,h,['#eee2b8','#aa4433','#db9436','#f7f6ec','#628f81','#527787'][Math.floor(rand()*6)])
    R(i,Y+12,width-1,3,'#fffc');R(i,Y+17,2,1-h,'#fffa')
    i+=width
   }
   R(x,Y+18,w,3,'#d6d2bd')
   for(let i=x+2;i<x+w-16;i+=28)R(i,Y+18,12,2,'#f2bd44')
  }
 }
 for(let door=0;door<2;door++){
  g.save();g.translate(door?512:0,256)
  const lo=door?10:low?19:25,hi=door?248:low?169:224,m=door?(low?87:12):low?36:9
  g.beginPath();g.rect(m,lo,512-2*m,hi-lo);g.clip()
  grad(0,0,512,256,cv?'#68645c':'#211b17',cv?'#dfd9c6':'#824722')
  const back=door?82:64
  R(0,back,512,107,cv?'#dbd7bf':'#795638')
  for(let i=0;i<8;i++){
   const x=28+i*65
   line(x,back,256+(x-256)*2.4,0,'#19171288',3)
   line(x,165,256+(x-256)*3,256,'#16140f50',2)
   if(cv)line(x,back-5,256+(x-256)*1.67,back-42,'#ffffea',5)
  }
  if(cv){
   for(let i=0;i<6;i++)shelf(i*87,back+5,85,4)
   if(!door)for(let i=0;i<3;i++)shelf(6+i*169,125,161,5)
   if(!door){
    // 冷蔵ケース。反射用の追加描画はせず、奥の棚と一緒に焼き込む。
    for(let j=0;j<2;j++){
     const x=12+81*j
     R(x,76,80,149,'#263038');shelf(x+4,94,72,6)
     grad(x+3,90,74,126,'#dcfbff4d','#477ba026')
     R(x+4,79,72,10,'#fffedf');R(x+68,133,4,38,'#d0d2c8')
    }
    R(349,66,146,37,'#faf5e4')
    text('お弁当　おにぎり',422,85,18,'#432e25',138)
   }else{
    for(let x of [0,355])shelf(x,103,157,7)
    grad(178,170,156,90,'#a29a83','#59544e')
    R(332,104,153,57,'#c2beb0');R(328,99,162,9,'#f6f5eb')
    R(357,76,46,24,'#273138');R(362,80,36,14,'#a5d3ce')
    R(353,51,56,19,'#fbf5df');text('レジ',381,61,15,'#352f28',48)
   }
  }else{
   for(let j=0;j<7;j++){
    const x=5+73*j
    R(x,back,68,34,'#2a211d');R(x+3,back+4,23,25,['#bd693a','#a88053','#c69758'][j%3])
    for(let i=0;i<4;i++)R(x+30,back+5+6*i,28+rand()*7,2,'#ede0c2')
    R(x+65,back,5,108,'#38261e')
   }
   for(let i=0;i<4;i++){
    const x=i*133+58
    line(x,lo,x,87,'#302722',2)
    grad(x-33,60,66,75,'#ffb45d73','#ffb45d00')
    g.fillStyle=cafe?'#362b25':'#c38142';g.beginPath();g.arc(x,87,15,Math.PI,Math.PI*2);g.fill()
    R(x-13,86,26,4,'#fff9c6')
    if(door&&(i===1||i===2))continue
    for(let s of [-1,1]){R(x+s*47-16,124,32,83,cafe?'#412e25':'#6a3124');R(x+s*47-16,124,32,4,'#b78155')}
    R(x-3,144,6,63,'#1a1513');R(x-41,139,82,7,'#c7a173');R(x+14,125,10,14,'#fff1cc')
   }
  }
  grad(0,lo,512,hi-lo,'#7cb4dd61','#0c1b2878')
  for(let x of [20,222,246,463])line(x,hi,x+130,lo,'#eaf7ff13',x===222?8:27)
  const cnt=door?4:low?2:3
  for(let j=0;j<=cnt;j++){
   let x=m+(512-2*m)*j/cnt
   R(x-4,lo,8,hi-lo,d.fr);R(x-3,lo,1,hi-lo,'#fffa')
  }
  R(m,lo,512-2*m,5,d.fr);R(m,hi-6,512-2*m,6,d.fr)
  if(door){R(136,137,240,4,'#e8e8dc');for(let x of [195,317]){R(x-25,124,50,18,'#f7f5e3');text('自動',x,133,13,'#343d44',48)}}
  g.restore()
 }
 // 余白の幅204pxにメニューと注意表示を収める。店別の文字は記名店だけに使用。
 const burger=/マクドナルド|MOS/.test(d.id),chicken=d.id==='KFC',pizza=/テキサス/.test(d.id)
 const line1=burger?'バーガー':chicken?'チキン':pizza?'ピザ':cv?'コーヒー':cafe?'珈琲':/8番/.test(d.id)?'野菜らーめん':/すき家|松屋|吉野家/.test(d.id)?'牛丼':/製麺/.test(d.id)?'釜揚げうどん':/アトム|寿司|スシロー|くら寿/.test(d.id)?'にぎり寿司':/ヨーロッパ軒/.test(d.id)?'ソースカツ丼':/ガスト/.test(d.id)?'ハンバーグ':'メニュー'
 R(822,516,198,246,'#f6efdd')
 R(828,522,186,50,d.band);text(line1,921,547,32,d.ink||(/セブン|ファミマ|アトム/.test(d.id)?'#24282c':'#ffffff'),174)
 const oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 grad(830,577,182,133,'#47281a','#b07445')
 if(cv||cafe){
  oval(927,678,74,18,'#e4dbcc');oval(963,638,26,27,'#fff7dc');oval(965,638,17,17,'#754730')
  R(873,616,83,49,'#fffaef');oval(914,664,41,13,'#fffaef');oval(914,613,42,16,'#fffaef');oval(914,614,36,11,'#331e10')
 }else if(line1==='にぎり寿司'||line1==='ハンバーグ'){
  oval(921,653,84,47,'#241f1a');oval(921,647,80,44,'#ede7d8')
  if(line1==='にぎり寿司'){
   for(let j=0;j<6;j++){
    let x=875+j%3*46,y=626+Math.floor(j/3)*37
    oval(x,y+7,21,14,'#d3c8b7');oval(x,y+4,20,13,'#fffcee')
    oval(x,y,22,11,['#a62922','#fa9364','#e7c39d','#e7ad38','#ef8052','#bb4039'][j])
    for(let k=-1;k<=1;k++)line(x-4+k*9,y+6,x+3+k*9,y-6,'#ffecdd88',2)
   }
  }else{
   oval(905,649,53,31,'#583021');oval(904,641,48,25,'#8c4429')
   for(let j=0;j<7;j++)oval(972+rand()*16,630+rand()*28,7,6,j%2?'#78a832':'#f9c547')
  }
 }else if(burger){
  oval(922,691,72,8,'#311d14')
  oval(922,672,66,16,'#d78a36')
  for(let j=0;j<3;j++)oval(922,665-j*7,67,10,['#683018','#ffc14b','#722e17'][j])
  oval(922,641,68,11,'#c54321')
  for(let j=0;j<12;j++)oval(861+11*j,636+rand()*7,12,7,'#86a547')
  oval(922,623,66,27,'#e9a549')
  for(let j=0;j<25;j++)oval(881+rand()*82,604+rand()*15,3,1.4,'#fff4bc')
 }else if(chicken){
  R(876,622,90,75,'#fffaef')
  for(let i=0;i<3;i++)R(888+29*i,622,9,75,'#c52124')
  for(let i=0;i<38;i++)oval(880+rand()*78,594+rand()*36,10,9,i%3?'#da8536':'#ad5a22')
 }else{
  oval(920,650,77,44,'#f1e7cd');oval(920,639,77,41,'#fff9ed');oval(920,639,67,34,'#be743a')
  for(let j=0;j<95;j++){let a=rand()*6.28,r=rand()*54;oval(920+Math.sin(a)*r,636+Math.cos(a)*r*.51,5+rand()*7,3+rand()*3,['#eab659','#8a3925','#ebdea3','#88a04d'][j%4])}
 }
 text(cv?'店内でどうぞ':burger||chicken||pizza?'お持ち帰り':cafe?'珈琲とともに':'お食事',921,734,26,'#31261f',177)
 g.restore()
}

export function detailShop(d,{box,face,P,free,w,top,da,mw,n,dr,bh}){
 if(!use(d)||w<3.5)return
 const cv=cvs(d),low=d.W==='H',id=d.id,wood=/珈琲|STAR|MOS|8番|丸亀/.test(id)
 const frame=cv?'#86939b':'#342c27',a=low?.65:.94
 const bar=(x,z,width,depth,b,t,c)=>box('trim',x,z,width,depth,b,t,c,1)
 // ガラス押縁、下端の水切り、入口の無目とセンサー
 for(let j=0;j<n;j++){
  const x=-w/2+(j+.5)*mw,door=j===dr,r=mw*(door?a:low?.86:.966)*.5,h=door?.04:low?.85:.28,k=door?2.51:low?2.37:2.36
  for(let s of [-1,1])bar(x+s*r,.185,.048,.08,h,k,frame)
  bar(x,.2,2*r+.06,.125,k-.03,k+.03,frame)
  if(door){
   bar(x,.224,2*r+.06,.148,2.32,2.49,frame)
   bar(x,.31,.36,.092,2.32,2.38,'#151a1b')
   bar(x,.174,.04,.056,.03,2.32,frame)
   bar(x,.38,Math.min(2*r,1.86),.45,.008,.027,'#494441')
  }else{
   bar(x,.212,2*r+.08,.15,h-.074,h,'#716f67')
   if(cv){
    const ink=id==='ローソン'?'#1263a3':id==='セブン'?'#176e49':id==='ファミマ'?'#128658':'#63463a'
    bar(x,.158,2*r,.021,.94,.988,ink)
    bar(x,.158,2*r,.021,1,1.022,'#edece0')
   }else if(wood)for(let s of [-1,1])bar(x+s*(r-.055),.25,.063,.14,h,k,'#865532')
   if((j===dr-1||dr===0&&j===1)&&mw>1.65&&!d.noren){
    const cx=x+Math.sign(j-dr)*.16*mw
    face(cx-.276,cx+.276,1.23,1.93,.21,822,516,198,246)
   }
  }
 }
 if(cv){
  if(w>6&&free(P(da,.95))){
   const width=Math.min(3.15,mw+.34),rim=id==='ローソン'?'#145794':id==='セブン'?'#874329':'#767f83'
   bar(da,.54,width,.82,2.51,2.59,'#dadbd5')
   bar(da,.96,width,.045,2.48,2.6,rim)
   for(const side of [-1,1]){
    bar(da+side*.32*width,.76,.47,.14,2.485,2.51,'#fff9d5')
    bar(da+side*.24*mw,.23,.31,.022,1,1.06,rim)
   }
   // 入口前の誘導ブロック。車道側への張り出しを避ける。
   bar(da,.68,.6,.58,.026,.036,'#c8a343')
   for(let j=-2;j<=2;j++)bar(da+j*.107,.68,.045,.49,.036,.042,'#efd16a')
  }
  // 既存の帯を表面だけ補正。元のロゴ面より奥に納める。
  if(id==='ファミマ'||id==='ローソン'){
   const fm=id==='ファミマ'
   bar(0,.392,w+.14,.012,top,top+bh,fm?'#ffffff':'#1467aa')
   const stripe=(a,b,c)=>bar(0,.403,w+.15,.008,top+a*bh,top+b*bh,c)
   if(fm){stripe(0,.239,'#097fc9');stripe(.753,1,'#00884c')}
   else{stripe(.849,.912,'#fffafa');stripe(.058,.121,'#ec7098')}
  }
  // 薄い金属屋根。セブンは煉瓦の端柱、ローソンは白い枠、ファミマは銀の目地。
  bar(0,.29,w+.16,.62,top+bh,top+bh+.085,'#a9abad')
  bar(0,.465,w+.12,.94,top-.072,top-.005,'#d6d9da')
  bar(0,.915,w+.14,.077,top-.096,top+.023,frame)
  for(let i=0;i<n;i++)bar(-w/2+(i+.5)*mw,.63,mw*.57,.126,top-.09,top-.071,'#fffae5')
  for(let s of [-1,1]){
   const x=s*(w/2-.202)
   bar(x,.244,.42,.456,-.13,top,d.wall)
   if(id==='セブン'||id==='オレボ'){
    for(let j=0;j<21;j++)bar(x,.48,.416,.039,j*.12,j*.12+.112,j%3?'#994e32':'#ad6043')
   }else{
    bar(x,.485,.32,.04,.18,top-.08,id==='ローソン'?'#e8ebed':'#c4c9cc')
    for(let j=1;j<5;j++)bar(x,.51,.324,.014,.48*j,.48*j+.016,frame)
   }
  }
  if(w>7){
   const x=-w/2+1.12
   if(free(P(x,.74))&&Math.abs(x-da)>2){
    for(let i=0;i<3;i++){
     const u=x+i*.396
     bar(u,.61,.385,.49,.015,.9,'#d3d4ce')
     bar(u,.61,.389,.51,.88,.953,'#696964')
     bar(u,.862,.24,.018,.69,.806,'#292c2b')
     bar(u,.862,.19,.019,.48,.57,['#3d75a5','#509065','#b9593a'][i])
    }
   }
  }
 }else{
  if(w>6&&!d.noren&&id!=='マクドナルド'&&free(P(da,.66))){
   // 入口わきの壁付け献立ケース。枠と照明は既存の不透明材を共用。
   const u=da+(dr>=n/2?-1:1)*(mw*.5+.33)
   if(Math.abs(u)<w/2-.46){
    bar(u,.326,.69,.18,.89,1.86,frame)
    bar(u,.45,.77,.31,1.84,1.92,frame)
    bar(u,.55,.57,.046,1.811,1.839,'#ffedbe')
    face(u-.304,u+.304,.95,1.78,.425,822,516,198,246)
   }
  }
  if(id==='コメダ珈琲店'){
   for(let i=0;i<n;i++)if(i!==dr){
    const x=-w/2+(i+.5)*mw
    bar(x,.54,mw-.18,.78,2.21,2.48,'#344739')
    for(let j=0;j<9;j++)bar(x+(j-4)*(mw-.18)/9,.95,(mw-.18)/9,.065,2.1,2.32,j%2?'#346043':'#35684b')
   }
  }
  if(id==='8番'||id==='丸亀製麺'){
   const color=id==='8番'?'#205651':'#33383a'
   bar(0,1.31,w+.29,.104,top-.234,top-.096,color)
   for(let i=0;i<n*4;i++)bar(-w/2+(i+.5)*mw/4,1.36,.086,.05,top-.228,top-.102,'#545b54')
  }
  if(id==='すき家'){
   bar(0,.47,w,.14,top-.083,top+.027,'#e9aa3d')
   for(let s of [-1,1])bar(da+s*mw*.396,.35,.13,.224,0,top,'#98362a')
  }
  if(d.brick||id==='8番'){
   for(let i=0;i<n;i++)if(i!==dr){
    const x=-w/2+(i+.5)*mw
    for(let j=0;j<6;j++)bar(x,.166,mw-.02,.046,j*.122,j*.122+.112,['#90533e','#a15d46','#864832'][(j+i)%3])
   }
  }
  if(wood||id==='KFC'||id==='ガスト'){
   const span=Math.min(.93,mw*.36),x=(dr===0?1:-1)*(w/2-span/2-.07)
   for(let j=0;j<9;j++)bar(x+(j-4)*span/9,.52,span/16,.103,.05,top-.22,id==='KFC'?'#af1725':id==='ガスト'?'#633524':'#a06f43')
  }
  if(!d.flag&&w>7&&id!=='マクドナルド'){
   const x=da+(dr>=n/2?-1:1)*(mw*.57+.21)
   if(Math.abs(x)<w/2-.65&&free(P(x,.82))){
    bar(x,.65,.654,.4,.02,.095,frame)
    bar(x,.65,.088,.09,.08,.94,frame)
    bar(x,.65,.69,.075,.45,1.35,frame)
    face(x-.31,x+.31,.493,1.308,.696,822,516,198,246)
   }
  }
 }
}
