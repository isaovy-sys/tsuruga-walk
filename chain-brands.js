// 表示許可は tenants.js が決める。この表は建具と意匠だけを選択する。
const rows=[
 [/^モスバーガー/,'MOS BURGER','モスバーガー','006b45','ffffff','eee9de','timber'],
 [/^(ケンタッキー|KFC)/i,'KFC','FRIED CHICKEN','b60927','ffffff','f3efe8','stripe'],
 [/^スターバックス/,'STARBUCKS','C O F F E E','24362e','ffffff','50443a','timber'],
 [/^コメダ珈琲/,'コメダ珈琲店','珈琲所　　KOMEDA’S COFFEE','482c20','fff8dc','a25a39','brick'],
 [/^吉野家/,'吉野家','Y O S H I N O Y A','ee7621','171613','ded5c4','rail'],
 [/^すき家/,'すき家','牛丼　カレー','bc1724','ffffff','ad6241','brick'],
 [/^丸亀製麺/,'丸亀製麺','讃岐 釜揚げうどん','fff9df','261f19','f1e9d5','tile'],
 [/^ガスト/,'ガスト','Café Restaurant','b01525','fff9da','f2e4cc','arch'],
 [/^(ユニクロ|UNIQLO)/i,'UNIQLO','ユニクロ','ee0015','ffffff','e6e5e2','square'],
 [/^(GU\b|ジーユー)/i,'GU','','102b88','ffdf00','f6f5ef','square'],
 [/^(ファッションセンター)?しまむら/,'しまむら','ファッションセンター','fffdfa','d5183a','ede9e5','retail'],
 [/^ニトリ/,'ニトリ','NITORI','00a99e','ffffff','e5e7e6','retail'],
 [/^ヤマダ(電機|デンキ)/,'YAMADA','ヤマダデンキ','16458f','ffffff','dfdfdd','retail'],
 [/^ドン.?キホーテ/,'ドン・キホーテ','驚安の殿堂','171717','ffe107','2b2b2a','retail'],
 [/^ウ[エェ]ルシア/,'ウエルシア','welcia　　調剤薬局','134b97','ffffff','e6e4d9','retail'],
 // ここから下は、全部の町へ広げた時に足した店（Claude）。色と字は店の看板を見て覚えている範囲の再現で、細部は推定
 [/^スギ薬局/,'スギ薬局','調剤・くすり・化粧品','fdfdfb','d7141a','ece9e2','retail'],
 [/^ドラッグコスモス/,'コスモス','ディスカウント ドラッグ','e4508f','ffffff','f1ece6','retail'],
 [/^V・drug/,'V・drug','くすり　化粧品　日用品','d8232a','ffffff','ece8df','retail'],
 [/^バロー/,'バロー','SUPERMARKET　VALOR','fdfdfa','d71920','e9e4d8','retail'],
 [/^コメリ/,'コメリ','HARD ＆ GREEN','d3171e','ffffff','e8e6df','retail'],
 [/^ダイソー/,'DAISO','ダイソー','d6176f','ffffff','efedea','retail'],
 [/^セリア/,'Seria','Color the days','fbf8f1','5b4a3f','ebe6dc','retail'],
 [/^西松屋/,'西松屋','ベビー・子供用品','fdfcf8','e5447c','f0ebe2','retail'],
 [/^ケーズデンキ/,"K's",'ケーズデンキ','ffe100','d7141a','e6e5e0','retail'],
 [/^エディオン/,'EDION','エディオン','fdfdfd','0b57a4','e4e5e6','retail'],
 [/^ワークマン/,'ワークマン','WORKMAN','d7181e','ffe34a','e7e3d8','retail'],
 [/^ブックオフ/,'BOOK OFF','本・ゲーム・ホビー','1a4fa0','ffe100','e8e6e0','retail'],
 [/^オートバックス/,'AUTOBACS','オートバックス','f07d14','ffffff','e4e4e2','retail'],
 [/^イエローハット/,'イエローハット','タイヤ　オイル　車検','ffdf12','1b1b1b','e6e4dc','retail'],
 [/^ココス/,"COCO'S",'FAMILY RESTAURANT','c81e28','ffffff','ead9bd','arch'],
 [/^サイゼリヤ/,'サイゼリヤ','イタリアンワイン＆カフェレストラン','0c7a43','ffffff','efe6d2','arch'],
 [/^松屋/,'松屋','牛めし　カレー　定食','f7b515','1d2a6b','e7ded0','rail'],
 [/^なか卯/,'なか卯','丼ぶりと京風うどん','fbf6ea','b3161d','ddd2bf','rail'],
 [/^CoCo壱/,'CoCo壱番屋','カレーハウス','f8cf1c','5a2413','e9d9b6','rail'],
 [/^餃子の王将/,'餃子の王将','中華料理','c5161d','ffffff','e9e1d3','rail'],
 [/^スシロー/,'スシロー','回転寿司','c9141e','ffffff','efe7d8','tile'],
 [/^はま寿司/,'はま寿司','お寿司','1c4a8c','ffffff','efe9dc','tile'],
 [/^くら寿司/,'くら寿司','無添','f3ecdc','26201c','d9cdb8','tile'],
 [/^ミスタードーナツ/,'mister Donut','ミスタードーナツ','f6d24a','8a2a1c','f0e3c8','timber'],
 [/^シャトレーゼ/,'シャトレーゼ','お菓子の工場','fbfaf6','a3182c','efe8da','timber']
]
export const catalog=rows.map(([test,title,sub,bg,fg,wall,style])=>{
 const big=['retail','square'].includes(style),brick=style==='brick',tile=style==='tile'
 return {test,id:title,sub,style,K:big?13:9,W:brick||tile?'H':'G',wall:'#'+wall,base:big?'#888a8a':'#55463a',
 fr:big?'#50585c':'#352f2a',in:big?'#f9fbef':'#fff0cc',band:'#'+bg,ink:'#'+fg,cap:tile?'#453d36':'#353330',
 brick,eave:tile?'#464344':null,bh:big?2:1.48,sg:[[0,0,1000,224,0,big?1.9:1.36,-1,.056]]}
})
export const brandIndex=name=>catalog.findIndex(d=>d.test.test(name))
export function paintBrand(d,{rect,tx,disc,JF,MF}){
 const {id,band,ink,style,sub}=d
 rect(0,0,1000,224,band)
 const label=(s,x,y,h,col,max,font=JF)=>tx(s,x,y,h,font,col,{max,bold:h*.023})
 if(style==='square'){
  rect(0,0,1000,224,d.wall)
  const pair=id==='UNIQLO'
  for(let j=0;j<(pair?2:1);j++){
   const x=(pair?382:500)+j*236
   rect(x-110,2,220,220,band)
   if(pair)for(let r=0;r<2;r++)label([['ユ ニ','ク ロ'],['UNI','QLO']][j][r],x,65+r*96,94,ink,193)
   else label('GU',x,117,166,ink,192)
  }
  return
 }
 if(style==='stripe')for(let j=0;j<3;j++)for(const x of [20+j*85,938-j*85])rect(x,0,42,224,ink)
 if(style==='arch'){disc(500,112,107,'#f8ca59');disc(500,112,101,band)}
 if(id==='吉野家')for(const y of [5,208])rect(0,y,1000,10,'#201f1f')
 if(id==='丸亀製麺'){rect(65,20,158,184,'#b82019');label('釜',144,116,123,'#fff',144,MF)}
 if(id==='すき家'){disc(195,110,90,'#f9d52a');disc(195,110,81,band);label('牛丼',195,114,65,ink,148)}
 const x=id==='丸亀製麺'||id==='すき家'?595:500
 label(sub,x,44,46,id==='コメダ珈琲店'?'#ffae58':ink,670)
 label(id,x,143,141,ink,style==='stripe'?450:x===595?660:916,/珈琲|丸亀|吉野|すき家|松屋|なか卯|寿司|スシロー/.test(id)?MF:JF)
}
export function trimBrand(d,box,w,top,da,mw,n,bh){
 const {style,band,fr,wall}=d,big=d.K===13
 const canopy=(width,depth,color)=>{
  box('trim',da,depth/2,width,depth,top-.19,top-.07,fr,1)
  box('plain',da,depth,width,.074,top-.2,top-.045,color)
  for(const s of [-1,1])box('trim',da+s*width*.36,depth*.73,.23,.22,top-.22,top-.19,'#fff5cc')
 }
 if(style!=='tile')canopy(Math.min(w-2*Math.abs(da),big?8:style==='arch'?5:3.9),big?1.58:1.08,style==='square'?fr:band)
 if(big){
  for(let j=1;j<n;j++)box('trim',j*mw-w/2,.21,.095,.15,0,top,fr)
  for(const s of [-1,1])box('plain',s*(w/2-.27),.23,.5,.43,0,top,wall)
  if(style==='square')for(const s of [-1,1])box('plain',s*(w/4+.56),.204,w/2-1.1,.35,top,top+bh,wall)
 }else for(const s of [-1,1]){
  const edge=s*(w/2-.15)
  box('plain',edge,.215,.28,.36,0,top,fr)
  if(style==='stripe')for(let j=0;j<5;j++)box('plain',edge-s*j*.135,.412,.136,.09,0,top,j%2?wall:band)
  if(style==='timber'||style==='tile')for(let j=0;j<Math.min(10,w*1.45);j++)box('trim',edge-s*j*.105,.42,.052,.15,.08,top,'#98633e')
  if(style==='brick')for(let j=0;j<6;j++)box('plain',edge,.426,.34,.095,.4*j,.4*j+.34,'#784432')
  if(style==='rail'||style==='arch')box('trim',edge,.42,.12,.16,.82,2.23,style==='rail'?'#fac685':'#ffefc6')
 }
}