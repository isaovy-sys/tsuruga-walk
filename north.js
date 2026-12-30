// 福井駅から大和田へ。向きは建物の外周を基準にし、文字は正面から左→右。
import * as T from 'three'
import {cv,tex,ato} from './tex.js'
const baseBrands=[
 ['TRETAS','#283439','#fff',''],['グリーンホール','#155742','#fff','GREEN HALL'],
 ['Lpa','#004677','#fff','LOVELY PARTNER'],['APITA','#f6f1e8','#bd1f32','アピタ大和田店'],
 ['MARUHAN','#b3162c','#fff','マルハン福井大和田店　1F'],
 ['Lpa＋','#173b5c','#fff','エルパプラス'],['福井新聞社','#f8f8f2','#11436f','FUKUI SHIMBUN'],
 ['FBC','#e4e6e2','#00844b',''],['ニトリ','#009b9e','#fff','NITORI'],
 ['ドン・キホーテ','#ffdc14','#1d1611','福井大和田店'],['YAMADA','#fff','#d7242c','ヤマダデンキ'],
 ['STARBUCKS','#113a2d','#fff','COFFEE'],['HOTEL ROUTE INN','#086d59','#fff','福井大和田'],
 ['入口','#006c76','#fff','ENTRANCE'],['P　駐車場','#124885','#fff','PARKING'],
 ['CINEMA','#212446','#ffdd92','福井コロナシネマワールド'],['フェアモール福井','#2e485c','#fff','FAIR MALL FUKUI'],
 ['新福井駅','#145586','#fff','SHIN-FUKUI'],['福井口駅','#145586','#fff','FUKUIGUCHI'],
 ['マクドナルド','#a5121e','#fff','McDonald’s'],['MARUHAN','#b01121','#fff','マルハン福井店'],
 ['ガスト','#ae1b21','#fff6c6','CAFE RESTAURANT'],['から好し','#fbda42','#372016','から揚げ専門　福井長本町店'],
 ['しまむら','#ce1c35','#fff','ファッションセンター'],['Hearts','#f7faf5','#db3c24','ハーツ'],
 ['DAISO','#e52072','#fff','ダイソー'],['メガネバンク','#245794','#fff','めがね'],
 ['福井信用金庫','#214d94','#fff','しんきん'],['開発整形外科眼科','#fff','#137977','整形外科 ・ 眼科'],
 ['こくみん共済','#fff','#306546','coop'],['バロー','#fff','#125393','Valor'],
 ['啓蒙公民館','#394f5d','#fff','福井市'],['福井県立病院','#f9f9f6','#006664','FUKUI PREFECTURAL HOSPITAL'],
 ['中央卸売市場','#123f79','#fff','福井市'],['福井警察署','#193558','#fff','POLICE'],
 ['8　丸岡方面','#154781','#fff','国道８号　合流'],['8　鯖江方面','#154781','#fff','国道８号　合流'],
 ['合流注意','#f8c224','#181912',''],['大和田　↑','#164d86','#fff','OWADA'],
 ['福井駅　↑','#164d86','#fff','FUKUI STATION'],['高柳　←','#164d86','#fff','TAKAYANAGI'],
 ['福井口　↑','#164d86','#fff','FUKUIGUCHI'],['開発　↑','#164d86','#fff','KAIHOTSU'],
 ['8　丸岡　↑','#164d86','#fff','MARUOKA'],['福井駅　→','#164d86','#fff','FUKUI STATION'],
 ['直売所','#235f40','#fff','FARMERS MARKET'],['まこと屋','#1b1716','#fff4d5','牛骨ラーメン　８号線福井開発店'],
 ['↑　P','#124d7b','#fff','屋上駐車場'],['ゲンキー','#fff','#075eab','GENKY'],['クスリのアオキ','#11844f','#fff','AOKI'],
 ['FamilyMart','#f7fff9','#0872c0',''],['LAWSON','#0772bb','#fff',''],['７-ELEVEN','#fff','#147045',''],
 ['そよら','#fff','#008a83','福井開発'],['越前開発駅','#145586','#fff','ECHIZEN-KAIHOTSU'],
 ['北陸電力','#fafafa','#205f9b','HOKURIKU'],['スギ薬局','#008260','#fff',''],['吉野家','#ec751a','#151515',''],
 ['福井県税理士会館','#eae6dc','#2d3537',''],['福井銀行','#196449','#fff','FUKUI BANK'],
 ['GEO','#1e3f95','#ffe327',''],['やよい軒','#fff','#59351e',''],['大和田南','#135891','#fff','OWADA MINAMI']
,['← P　入口','#085aa4','#fff','フェアモール福井'],['出口　↰','#125382','#fff','国道８号　丸岡方面'],['進入禁止','#af1b28','#fff','出口専用'],
 ['エルパ南口','#004a80','#fff','Lpa'],['エルパ中央口','#004a80','#fff','Lpa'],['アピタ中央口','#fff6da','#a0182d','APITA'],['アピタ北第一口','#fff6da','#a0182d','APITA'],['アピタ北第二口','#fff6da','#a0182d','APITA'],
 ['Super KaBoS','#004283','#ffdd0c','本 ・ 文具 ・ CD'],['丸源ラーメン','#ad3019','#fff','熟成醤油 肉そば'],['ステーキ宮','#481c19','#ffdf9e','STEAK & HAMBURG'],['理容プラージュ','#1467b1','#fff','PLAGE'],['焼肉きんぐ','#232121','#fff','焼肉食べ放題'],['洋服の青山','#154480','#fff','AOYAMA'],['タイヤセールス','#e2c129','#16181a','福井北店'],['眼鏡市場','#f9faf8','#074636','MEGANE ICHIBA'],['ジェームス','#00529c','#fff','カー用品'],['イエローハット','#ffd529','#171717','Yellow Hat'],['アカチャンホンポ','#ce2738','#fff','赤ちゃん本舗'],['大和田アイクリニック','#f8f8f3','#007978','眼科'],['タクシーのりば','#1b6252','#fff','TAXI'],['出口専用','#bc211d','#fff','逆走禁止'],['入口専用','#115e96','#fff','IN'],['一方通行　→','#1452a0','#fff','ONE WAY'],['←　本館','#284c6b','#fff','エルパ ・ アピタ'],['駐車場　西','#174583','#fff','P  WEST'],['P　南口','#174583','#fff','P  SOUTH']
]
export function northern({S,H,EM,roadD,near,D},{gbf,lin,quad,obox,wall,cap,blk}){
 const c=cv(2048,3200),g=c.getContext('2d'),white=lin(236,236,230),grey=lin(160,168,175),dark=lin(44,49,55),wood=lin(120,79,48),light=lin(255,236,188)
 const brands=baseBrands.slice()
 const driveId=brands.length
 brands.push(['ドライブスルー','#252423','#fff','DRIVE THRU　→'],
  ['お受け取り','#302d2a','#fff','PICK UP'],['ご注文','#262422','#fff','ORDER HERE'],
  ['McDonald’s','#b81922','#fff','ドライブスルー'],['STARBUCKS','#006541','#fff','DRIVE THRU'])
 const tenantId=brands.length
 brands.push(['モスバーガー','#006346','#fff','エルパ 館内店舗'],['UNIQLO','#e91521','#fff','ユニクロ　フェアモール福井店'],['丸亀製麺','#fff9df','#302319','フェアモール ２階'])
 const uv=brands.map(([label,bg,fg,sub],i)=>{
  const x=i%4*512,y=(i>>2)*128
  g.save();g.translate(x,y);g.fillStyle=bg;g.fillRect(0,0,512,128)
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='900 '+(sub?76:82)+'px "Yu Gothic",sans-serif'
  if(i===7)g.font='italic 1000 132px Arial'
  g.fillText(label,i===0?300:256,sub?51:66,i===0?374:478)
  if(sub){g.font='bold 23px sans-serif';g.fillText(sub,256,104,466)}
  if(i===0)for(let [a,b,k]of [[52,36,'#f59d17'],[36,68,'#80bd1f'],[76,72,'#f3d414'],[51,98,'#159dd0']]){
   g.beginPath();g.arc(a,b,b===98?10:18,0,Math.PI*2);g.fillStyle=k;g.fill()
  }
  if(i===50||i===52)for(let j=0;j<2;j++){g.fillStyle=i===50?['#18af56','#1675bf'][j]:['#e66b27','#0d834b'][j];g.fillRect(0,j?109:0,512,19)}
  g.restore()
  return [[3,125],[509,125],[509,3],[3,3]].map(([a,b])=>[(a+x)/2048,1-(b+y)/3200])
 })
 const t=ato(tex(c,true,false))
 EM.northern=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,roughness:.49,vertexColors:true,emissiveIntensity:0})
 S.signM.push(EM.northern)
 function frame(x,z,n,m,y=H(x,z)){
  const l=Math.hypot(n,m);n/=l;m/=l
  const p=(a,d)=>[x+m*a+n*d,z-n*a+m*d]
  function B(a,d,w,h,b,e,col=grey,key='plain'){
   obox(gbf(key,x,z),...p(a,d),m,-n,w,h,y+b,y+e,col,1)
  }
  function F(a,d,w,b,e,U,key){
   const [X,Z]=p(a-w/2,d),[A,C]=p(a+w/2,d)
   quad(gbf(key,x,z),[[X,y+b,Z],[A,y+b,C],[A,y+e,C],[X,y+e,Z]],white,U)
  }
  function sign(i,a,d,w,b,h){
   B(a,d-.105,w+.1,.18,b-.04,b+h+.04,dark)
   F(a,d,w,b,b+h,uv[i],'northern')
  }
  function glass(a,w,b,e,d=.26,type=1){
   const N=Math.ceil(w/4.3)
   for(let i=0;i<N;i++){
    const s=a-w/2+w*(i+.5)/N
    F(s,d,w/N,b,e,S.hubGlass[type===3?3+i%8:type],'hub')
    B(s,d+.04,.046,.1,b,e,grey)
   }
   for(let i=0;i<=N;i++)B(a-w/2+w*i/N,d+.07,.12,.15,b,e,dark)
   for(let k of [b+.12,e-.8,e-.1])B(a,d+.1,w,.14,k,k+.07,grey)
  }
  function door(a,w,id,top=4.9,depth=2.7,offset=0){
   B(a,.32+offset,w,.6,-.46,top,dark)
   glass(a,w-.4,-.15,top-1.22,.7+offset,3)
   B(a,depth/2,w+.55,depth,top-.24,top,white)
   B(a,depth-.1,w+.45,.24,top-.55,top,dark)
   B(a,depth-.29,w,.1,top-.59,top-.54,light,'strip')
   sign(id,a,.92+offset,w*.7,top-1.26,.92)
   for(let s of [-1,1]){
    B(a+s*w*.48,.61+offset,.26,1.19,-.4,top,white)
    B(a+s*.55,.89+offset,.055,.06,.7,1.67,white)
   }
   B(a,.84+offset,w-.36,.08,1.07,1.13,white)
  }
  return {B,sign,glass,door,p,F}
 }
 const edge=(a,b,y)=>frame((a[0]+b[0])/2,(a[1]+b[1])/2,b[1]-a[1],a[0]-b[0],y)
 const names={'TRETAS':0,'ラブリーパートナー・エルパ':2,'エルパプラス':5,'ドン・キホーテ 福井大和田店':9,'ニトリ':8,'ヤマダ電機':10,'福井新聞社':6,'FBC福井放送':7,'ホテル ルートイン大和田':12,'スターバックス・コーヒー':11,'KaBoS':71,'丸源':72,'ステーキ 宮':73,'理容プラージュ':74,'焼肉きんぐ':75,'洋服の青山':76,'タイヤセールス 福井北店':77,'眼鏡市場(Megane Ichiba)':78,'ジェームス':79,'イエローハット':80,'アカチャンホンポ':81,'大和田アイクリニック':82}
 const tint=(i)=>new T.Color(brands[i][1]).toArray()
 function post(x,z,n,m,i,w=4,h=6){
  const f=frame(x,z,n,m)
  f.B(0,0,.32,.32,-.45,h,grey)
  f.B(0,0,.55,.55,-.25,.45,dark)
  for(let k of [-1,1])frame(x,z,n*k,m*k).sign(i,0,.22,w,h-w*.2,w*.42)
  blk(f.p(-.14,0),f.p(.14,0))
 }
 // 建物の壁を基準に沿道の受取窓・注文機と保護ポールを配置する。
 function pickup(f,cafe){
  const accent=cafe?lin(9,90,69):lin(173,26,26)
  f.B(0,.23,3.55,.5,-.18,3.45,dark)
  f.glass(0,2.76,1.04,2.28,.54,1)
  f.B(0,.71,3,.55,.97,1.06,grey)
  f.B(0,.76,3.9,1.58,2.89,3.13,accent)
  f.B(0,1.36,3,.12,2.85,2.9,light,'strip')
  f.sign(driveId+1,0,.59,2.14,2.32,.53)
  for(const a of [-1.69,1.69])f.B(a,.9,.11,.11,-.19,.94,lin(241,177,36))
 }
 function orderBoard(f,cafe){
  f.B(0,0,2.45,.69,-.21,.13,grey)
  f.B(0,0,2.16,.24,.12,2.09,dark)
  f.sign(driveId+2,0,.18,2.08,1.55,.49)
  for(let i=-1;i<=1;i++){
   f.B(i*.65,.144,.59,.04,.51,1.47,light,'strip')
   for(let j=0;j<3;j++){
    f.B(i*.65-.15,.176,.19,.035,.62+j*.3,.81+j*.3,cafe?wood:lin(188,99,37))
    for(let k=0;k<3;k++)f.B(i*.65+.1,.178,.21,.03,.64+j*.3+k*.057,.66+j*.3+k*.057,dark)
   }
  }
  f.B(0,.11,2.32,.56,2.1,2.2,dark)
  blk(f.p(-1.12,0),f.p(1.12,0))
 }
 function shelter(f,width,d0,d1,high){
  const {B}=f
  B(0,(d0+d1)/2,width,d1-d0,high,high+.19,dark)
  for(let i=d0+.5;i<d1;i+=5.45){
   for(let s of [-1,1])B(s*(width/2-.19),i,.14,.14,-.6,high,grey)
   B(0,i,width,.22,high-.16,high,grey)
   B(0,i,1.6,.14,high-.19,high-.16,light,'strip')
  }
 }
 function shop(id,p,y,ya,top){
  const book=id===71,ramen=id===72,cafe=id===11,grill=id===73||id===75
  const h=book?8.8:cafe?5.5:ramen?5.8:grill?5.2:Math.min(10,Math.max(5.3,top-ya))
  const coat=cafe?lin(63,56,51):grill?lin(93,56,42):ramen?lin(220,172,114):book?lin(226,218,201):white
  const band=cafe?wood:ramen?dark:grill?lin(109,29,20):tint(id)
  cap(p,ya+h,'plain',grey)
  let main=null,score=0
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],f=edge(a,b,ya),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
   wall('pan',a,b,y-.65,ya+h,coat)
   f.B(0,.02,l,.25,h-.22,h+.23,band)
   if(l<4)continue
   const w=l-.56
   f.B(0,.08,l,.24,.02,.48,dark)
   if(cafe||grill||ramen||book||l>9){
    f.glass(0,w,.54,3,.24,cafe||grill?1:3)
    f.B(0,.52,l,1.24,3.03,3.29,band)
    if(ramen||grill||cafe)for(let j=-w/2;j<=w/2;j+=.53)f.B(j,.48,.082,.13,.46,3.05,wood)
   }
   if(l>=7&&(!book||l>20&&dx<0))f.sign(id,0,.47,Math.min(w,book?21:14),h*.43+1.15,Math.max(1,h*.57-1.61))
   const s=l+.46*(id>=75?-dz:book||ramen?dx:-dx)
   if(s>score){score=s;main=[f,w]}
  }
  if(!main)return
  if(cafe){
   const lane=edge(p[2],p[3],ya)
   pickup(lane,true)
   orderBoard(frame(2541.44,-3837.4,.93,.37),true)
   post(2525.5,-3834.6,.37,-.93,driveId+4,3.12,4.85)
  }
  const [f,w]=main
  f.door(0,Math.min(w,book?10:5.5),id,3.9,book?2.55:1.46)
  if(book){
   for(let j of [-1,1])f.B(j*5.6,.64,.96,1.48,-.3,9.7,band)
   f.B(0,.48,12,1.1,4,9.6,band);f.sign(id,0,1.12,11.2,5.1,3.6)
  }
  if(ramen||grill){
   for(let s of [-1,1]){
    f.B(s*w*.46,.52,.36,1.28,-.4,h+.38,dark)
    for(let j=0;j<4;j++)f.B(s*(1.7+j*.39),.99,.29,.31,2.05,2.62,lin(223,57,18))
   }
   f.B(0,-3,w,.48,h,h+1.95,dark)
   f.sign(id,0,-2.71,Math.min(10,w),h+.08,1.82)
  }
 }
 function market(p,y){
  const f=edge(p[2],p[3],y),{B,glass,door,sign}=f
  B(0,-17.32,102.7,34.7,-1.4,8.6,dark)
  B(0,-17.22,104.5,36.9,8.6,9,grey)
  for(let i=-50;i<=50;i+=2)B(i,-17.25,.06,36,9,9.08,white)
  for(let s of [-1,1]){
   const side=edge(p[s<0?3:1],p[s<0?0:2],y)
   for(let a=-17;a<=17;a+=4.25)side.B(a,.22,.4,.55,-.8,8.65,white)
   side.sign(0,0,.63,13,4.25,3.32)
  }
  for(let a=-51;a<=51;a+=1.5)B(a,.08,.059,.22,.2,8.42,wood)
  glass(-23,48,.12,5.15,.29,3);glass(35,28,.15,6.12,.29,1)
  for(let a=-50;a<=50;a+=5)B(a,.44,.26,.68,-.55,8.59,white)
  B(-24,2.18,54,4.44,5.18,5.48,wood)
  for(let i=-50;i<=0;i+=4)B(i,3.97,.18,.19,-.45,5.2,dark)
  B(10,1.5,21,3.1,7.8,9.3,white)
  for(let i of [1,19])B(i,1.4,1.6,3.4,-.45,8,white)
  door(10,15,0,7.5,3.1);sign(0,-26,1,16,5.68,2.56);sign(1,35,.91,16,5.24,2.69)
  const [x,z]=f.p(10,0)
  shelter(frame(x,z,.045,.999,y),3.6,3,34,3.28)
  edge(p[0],p[1],y).sign(0,0,.39,18,3.4,4)
  for(let a=-48;a<=-4;a+=4){
   B(a,1.38,3,.83,.05,.88,wood)
   for(let j=0;j<4;j++)B(a-1.1+j*.72,1.38,.64,.62,.88,1.09,[lin(180,64,28),lin(73,128,40),lin(218,146,33)][j%3])
  }
 }
 // 大和田・新聞社。建物の各棟と車寄せは地図上の独立した外周を使用。
 const anchor=(p,x,z)=>Math.hypot(p[0][0]-x,p[0][1]-z)<.18
 const concrete=lin(208,211,206),sash=lin(89,107,116),spandrel=lin(62,83,96)
 function wing(p,y,ya,h,mode){
  const floors=Math.max(1,Math.round(h/4.1))
  cap(p,ya+h,'plain',grey)
  p.forEach((a,i)=>{
   const b=p[(i+1)%p.length],w=Math.hypot(a[0]-b[0],a[1]-b[1]),f=edge(a,b,ya)
   if(w<.15)return
   const glass=mode==='tower'||mode==='lobby'||mode==='studio'&&i===12
   const core=mode==='core'||w<3
   wall(core?'pan':glass?'gls':mode==='plant'?'wall':'rib',a,b,y-.5,ya+h,glass?lin(180,205,218):concrete,{fl:floors})
   f.B(0,.03,w,.32,h-.18,h+.38,concrete)
   if(w<3)return
   if(glass&&!core){
    for(let k=1;k<floors;k++)f.B(0,.085,w,.19,h*k/floors-.42,h*k/floors+.14,spandrel)
    const n=Math.ceil(w/3.15)
    for(let j=0;j<=n;j++)f.B(w*(j/n-.5),.14,.091,.17,.02,h-.18,sash)
    f.B(0,.12,w,.31,.01,.39,grey)
   }else if(mode==='plant'||core){
    for(let j=-w/2+3.6;j<w/2;j+=3.6)f.B(j,.04,.065,.13,.2,h-.22,grey)
    f.B(0,.09,w,.22,.03,1.12,grey)
   }
  })
 }
 S.pressCanopy=(p,y)=>{
  if(!anchor(p,2382.3,-4039.5))return false
  cap(p,y+4.6,'plain',concrete)
  cap([...p].reverse(),y+4.27,'plain',dark)
  p.forEach((a,i)=>{
   const b=p[(i+1)%p.length],l=Math.hypot(a[0]-b[0],a[1]-b[1]),f=edge(a,b,y)
   f.B(0,0,l+.08,.23,4.26,4.63,white)
   f.B(0,-.34,l,.12,4.2,4.27,light,'strip')
   if(i>=7&&i<=10){
    const count=Math.max(1,Math.round(l/7))
    for(let j=0;j<count;j++){
     const t=l*((j+.5)/count-.5)
     f.B(t,-.72,.22,.22,-.55,4.31,grey)
     f.B(t,-2.04,.16,3.42,4.09,4.29,concrete)
     blk(f.p(t-.11,-.72),f.p(t+.11,-.72))
    }
   }
  })
  return true
 }
 function press(p,y,ya,h){
  if(anchor(p,2419.3,-4065.6)&&p.length===10){
   // 正面の高層棟と北側の広い制作棟。境の折点を補間。
   const join=[2402.1,-4065.6]
   const tower=[p[0],p[1],p[2],p[3],join]
   wing(tower,y,ya,h,'tower')
   wing([join,...p.slice(5),p[0]],y,ya,Math.min(h,16.6),'plant')
   const face=edge(p[1],p[2],ya)
   face.B(0,.26,41.1,.72,h-4.25,h+.37,concrete)
   face.sign(6,0,.67,15.2,h-3.66,3.13)
   face.door(5,10,6,4.23,2.05)
   face.B(0,-11,23,9,h,h+2.5,grey)
   for(let j=-9;j<=9;j+=3)face.B(j,-6.38,2.55,.34,h+.3,h+2.2,sash)
   return true
  }
  const mode=anchor(p,2419.3,-4065.6)?'core':anchor(p,2419,-4057.5)?'lobby':anchor(p,2445.4,-4030)?'lobby':anchor(p,2378.1,-4066.3)?'wing':anchor(p,2403.5,-4111.9)?'plant':null
  if(!mode)return false
  wing(p,y,ya,h,mode)
  if(anchor(p,2445.4,-4030))edge(p.at(-1),p[0],ya).door(0,9,6,4.15,2.2)
  return true
 }
 function studio(p,y,ya,h){
  const tower=anchor(p,2258.9,-3932.7),lobby=anchor(p,2212.2,-3958.6)
  if(!tower&&!lobby&&!anchor(p,2291.2,-3941.7)&&!anchor(p,2221.4,-3958.7))return false
  const tile=lin(221,224,222),high=ya+h
  cap(p,high,'plain',grey)
  p.forEach((a,i)=>{
   const b=p[(i+1)%p.length],w=Math.hypot(a[0]-b[0],a[1]-b[1]),f=edge(a,b,ya)
   const floors=Math.max(1,Math.round(h/3.9))
   wall(w<4?'pan':'rib',a,b,y-.38,high,tile,{fl:floors})
   f.B(0,.03,w,.32,h-.05,h+.45,tile)
   if(w<4)return
   for(let j=1;j<floors;j++)f.B(0,.05,w,.14,j*h/floors-.09,j*h/floors+.04,grey)
   f.B(0,.07,w,.22,.02,.42,grey)
  })
  if(lobby){
   const f=edge(p[6],p[7],ya)
   f.B(0,.13,16.4,.45,-.35,5.45,dark)
   f.glass(0,15.9,.04,5.22,.4,1)
   f.B(0,3.3,14.8,6.8,4.18,4.65,tile)
   f.B(0,6.7,14.86,.13,4.16,4.32,sash)
   for(let s of [-1,1]){
    for(let d of [1.03,6.03])f.B(6.65*s,d,.47,.47,-.48,4.2,concrete)
    f.B(1.05*s,.55,.085,.1,0,3.4,grey)
    f.B(.19*s,.64,.04,.13,.78,1.6,white)
    f.B(10.2*s,1.33,5.3,1.6,-.3,.34,concrete)
    f.B(10.2*s,1.33,5.15,1.45,.33,.97,lin(55,95,51),'hedge')
   }
   f.B(0,.51,5.65,.16,3.36,3.52,grey)
  }
  if(tower){
   const f=edge(p[14],p[15],ya)
   f.B(0,.16,26,.49,h-3.71,h+.42,tile)
   f.F(6,.43,12.4,h-3.55,h+.29,uv[7],'northern')
   const mast=frame(2265.1,-3936,0,1,ya),red=lin(195,57,34)
   mast.B(0,0,7.2,7.2,h,h+1.85,grey)
   for(let j=0;j<8;j++){
    const bot=h+1.85+j*2.7,r=2.08-j*.16,col=(j>>1)%2?red:white
    for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const side=frame(2265.1,-3936,u,v,ya)
     side.B(-r,r,.18,.18,bot-.16,bot+2.78,col)
     side.B(0,r,2*r+.24,.19,bot-.05,bot+.12,col)
     for(const dir of [-1,1]){
      const diag=(s,t,k)=>{const [x,z]=side.p(s*dir+k,r);return [x,ya+bot+t,z]}
      const q=[diag(-r,0,-.084),diag(-r,0,.084),diag(r,2.7,.084),diag(r,2.7,-.084)]
      quad(gbf('plain',2265,-3936),q,col,[[0,0],[1,0],[1,1],[0,1]])
     }
    }
   }
   mast.B(0,0,1.93,1.93,h+23.36,h+23.62,red)
   for(let i=0;i<4;i++)mast.B(0,0,.37-i*.06,.37-i*.06,h+23.6+i*1.8,h+25.4+i*1.8,i%2?red:white)
  }
  return true
 }
 S.northBuilding=(name,p,y,ya,top)=>{
  if(studio(p,y,ya,top-ya))return true
  if(press(p,y,ya,top-ya))return true
  const id=names[name]
  if(!Number.isInteger(id)||p[0][1]>-2900)return false
  if(id>=71||id===11){shop(id,p,y,ya,top);return true}
  if(id===0){market(p,ya);return true}
  const mall=id===2,office=[6,7,12].includes(id),h=mall?15.8:office?top-ya:id===11?6:Math.max(top-ya,10)
  const cream=lin(228,216,193),brick=lin(163,76,50),blue=lin(31,66,100)
  cap(p,ya+h,'plain',grey)
  let best=0,main
  p.forEach((a,i)=>{
   const b=p[(i+1)%p.length],l=Math.hypot(a[0]-b[0],a[1]-b[1]),f=edge(a,b,ya),{B,glass,sign,door}=f
   wall(office?(id===12?'pun':'rib'):'pan',a,b,y-1,ya+h,mall?cream:id===9?dark:white)
   B(0,0,l,.4,h-.42,h+.6,mall?brick:grey)
   if(l<12)return
   const score=l*.35+(b[1]-a[1])*([8,9,10].includes(id)?-1:1)
   if(!main||score>best){best=score;main=[f,l]}
   if(mall){
    const cine=i===5||i===4||i===12&&a[1]>-3650
    B(0,.21,l,.5,5.6,6.22,brick)
    B(0,.18,l,.4,12.5,14.8,dark)
    for(let j=-l/2+1;j<l/2;j+=6)B(j,.4,.52,.92,-.7,h+.43,cream)
    if(l<32)return
    const n=i===2?5:Math.max(1,Math.round(l/80))
    for(let j=0;j<n;j++){
     const q=i===2?[104,55,9,-41,-100][j]:l*((j+.5)/n-.5),k=i===2?(j<3?3:2):cine&&j===0?4:f.p(q,0)[1]<-3860?3:2
     glass(q,i===2?45:l/n-3,.3,5.45,1,3)
     B(q,1.75,i===2?49:l/n,3.64,5.46,5.82,grey)
     B(q,.89,24,1.84,5.7,16.8,k===4?blue:brick)
     for(let s of [-1,1])B(q+11*s,1.28,1.55,2.74,-.5,17,cream)
     glass(q,19,6,10,1.91,1)
     if(k===4){
      sign(15,q,2.1,16,11.1,4.6)
      B(q,1.6,21,1.52,5.61,9.39,lin(174,12,41))
      sign(4,q,2.48,19,5.86,3.32)
      for(const side of [-1,1])B(q+side*9.56,1.32,1.04,2.41,-.22,6,lin(160,13,34))
     }else sign(k,q,2.1,16,11.1,4.6)
     if(i===2&&(j===1||j===3)){
      sign(tenantId+(j===1?1:0),q-4.3,2.2,7.6,7.06,1.9)
      if(j===1)sign(tenantId+2,q+4.3,2.2,7.6,7.06,1.9)
     }
     door(q,16,i===2?70-j:k===4?4:13,5.35,5.3,.91)
     for(let d=-10;d<=10;d+=2)B(q+d,3,.12,5.5,5.83,6.1,white)
    }
   }else if(l>23){
    if(!office){
     B(0,.24,l,.52,5.27,6.12,tint(id))
     glass(0,l-2,.36,4.91,.55,3)
     for(let j=-l/2+1;j<l/2;j+=5)B(j,.64,.27,.52,-.5,5.25,grey)
    }
    sign(id,0,1.08,Math.min(19,l*.63),h-3.93,3.53)
   }
  })
  if(mall){
   for(const [x,z,k]of [[2424,-3958,3],[2414,-3740,2],[2361,-3654,15]]){
    const f=frame(x,z,1,.044,ya)
    f.B(0,0,16,16,h,h+8,white)
    for(const [u,v]of [[1,.044],[-1,-.044],[.044,-1],[-.044,1]])frame(x,z,u,v,ya).sign(k,0,8.1,15.6,h+1,6.65)
   }
   for(let z=-3950;z<-3730;z+=16)for(let x=2366;x<=2402;x+=3)frame(x,z,1,.044,ya).B(0,0,.12,5,h+.02,h+.04,white)
  }else if(main){
   const [f,l]=main
   f.door(0,Math.min(l*.67,13),id===11?11:13,id===11?4:5.1)
   if(id===7||id===6){
    for(let a=-5;a<=5;a+=5)f.B(a,-9,3,5,h,h+2,grey)
    for(let s of [-1,1])f.B(s,-10,.26,.26,h+2,h+19,white)
    for(let i=0;i<12;i++)f.B(0,-10,2.4,.2,h+2+i*1.45,h+2.28+i*1.45,i%2?brick:white)
    f.B(0,-10,.2,.2,h+18,h+27,grey)
   }
  }
  return true
 }
 S.northNamed=(n,z)=>z<-2900&&(Number.isInteger(names[n])||/^(眼鏡市場|スターバックス|Super KaBoS|丸源ラーメン|ステーキ宮|ニトリ |ヤマダデンキ|ジェームス |ホテルルートイン福井大和田)/.test(n))
 S.northOwn=([name,x,z,u,v,w])=>{
  if(S.northNamed(name,z))return true
  if(Math.hypot(x-1463.93,z+1240.86)<.6||Math.hypot(x-1231.59,z+1033.21)<.6||Math.hypot(x-1698.52,z+1109.15)<.6)return true
  // 8号線福井店は chain.js の専用ファサードを使う
  if(/^マクドナルド/.test(name)&&Math.hypot(x-1786,z+1037)<3){
   const flank=frame(1797.3,-1040.75,.185,-.983)
   flank.glass(-6,5.9,.44,2.75,.19,1)
   flank.B(-5.3,.42,7.45,.91,2.76,3.02,dark)
   pickup(flank,false)
   orderBoard(frame(1805.8,-1041.4,.185,-.983),false)
   post(1783.4,-1031.8,.19,-.98,driveId+3,4.2,6.7)
   const rear=frame(1806.05,-1033.1,.983,.185)
   rear.glass(0,10.9,.24,2.66,.21,3)
   rear.door(0,4.6,driveId+3,3.67,1.44)
   rear.B(0,.32,11.9,.7,3.68,4.05,dark)
   return false
  }
  if(x<90||x>2100||z>-100||z<-2800||w<4)return false
  if(brandIndex(name)>=0)return false
  const i=brands.findIndex(([s],k)=>((k>=19&&k<=34)||k===46||k>=55&&k<=61)&&name.includes(({20:'マルハン福井店',24:'ハーツ',25:'ダイソー',60:'ゲオ'})[k]||s))
  if(i<0)return false
  const f=frame(x,z,u,v),l=Math.min(w,21)
  f.glass(0,l,.23,3.4,.51,3)
  f.B(0,.85,l,1.87,3.42,3.71,tint(i))
  f.door(0,Math.min(l*.74,7),13,3.39,1.73)
  f.sign(i,0,.66,Math.min(l,12),3.81,Math.min(2.47,l*.28))
  return true
 }

 S.northPark=C=>{
  C.tr=C.tr.filter(([x,z])=>Math.abs(x-2077)>10||Math.abs(z+4057)>4)
  const keep=([x,z])=>x<2030||x>2140||z< -4098||z> -4055
  C.park=C.park.filter(keep);C.slots=(C.slots||[]).filter(keep)
  for(let j=0;j<4;j++)for(let i=0;i<37;i++){
   const x=2034+i*2.74,z=-4082+[0,11,16.4,27.4][j]+(x-2086)*.045
   if(x>2058&&x<2081||x>2114&&x<2126||z> -4060)continue
   C.slots.push([x,z,1.616,j%2])
   if((i*7+j*3+i*j)%13<7)C.park.push([x,z,1.616+j%2*Math.PI])
  }
 }
 // 8号北行の左折入口と、北側の出口は別。片面ずつ運転者の方へ向ける。
 function board(x,z,n,m,id,w,h){
  const f=frame(x,z,n,m)
  f.B(0,0,.23,.24,-.31,h+.16,grey)
  f.sign(id,0,.19,w,h,w*.32)
  blk(f.p(-.11,0),f.p(.11,0))
 }
 board(2486,-3662,-.33,.944,63,7.8,3.4)
 board(2495,-3694,-.34,.94,85,3.7,2.1)
 board(2495,-3694,.45,-.89,65,3.6,2)
 board(2536,-3796,-.33,.944,84,4,2.3)
 board(2536,-3796,-.9,-.435,64,4.2,3.9)
 board(2495,-3809,0,1,86,4.5,2.6)
 board(2482,-3734,.36,.93,87,4,2.9)
 board(2306,-3763,1,.05,88,4,2.5)
 board(2419,-3606,0,1,89,4,2.4)
 for(const [x,z,id]of [[2544,-3839,11],[2561,-3878,73],[2569,-3908,72],[2584,-3951,71],[2581,-3933,74],[2594,-3849,77],[2601,-3895,75],[2620,-3948,76],[2524,-3631,78],[2430,-3333,80]])post(x,z,-.33,.944,id,id===71?8:4.6,id===71?9:6.3)
 for(const [x,z]of [[2450,-3774],[2405,-3661]]){
  const f=frame(x,z,1,.044)
  shelter(f,10,.15,2.95,3.18)
  f.sign(83,0,3.1,4.2,2.72,.86)
  f.B(0,.48,4,.52,.35,.5,wood)
 }
 // 8号の歩道との境界。出入口には縁石も植栽も置かない。
 for(let j=0;j<358;j+=2){
  const z=-3616-j,x=2473.25+j*.348
  if(z<-3673&&z>-3706||z<-3791&&z>-3828||z<-3958)continue
  const a=frame(x,z,.944,.329)
  a.B(0,0,2.14,.28,-.14,.17,grey)
  if(j%12===0)a.B(0,0,.13,.15,.12,.95,white)
  if(j%12===0)a.B(0,0,.14,.16,.75,.92,lin(247,145,32))
  if(j%34<24&&z>-3788){
   a.B(0,-.85,2.13,1.35,.03,.22,grey)
   a.B(0,-.84,2.13,1.15,.22,.56+(j%6)*.018,lin(65,99,41))
  }
 }
 for(const [x,z,n,m]of [[2470,-3907,-1,-.044],[2502,-3876,-1,-.044],[2492,-3750,0,1],[2428,-3658,0,1],[2274,-3762,0,1]]){
  if(roadD(x,z)<1.45)continue
  const f=frame(x,z,n,m)
  f.B(0,0,2.7,3.7,2.21,2.36,grey)
  for(let side of [-1,1]){
   for(let d of [-1.65,1.65])f.B(side*1.26,d,.09,.09,-.24,2.25,dark)
   for(let h of [.26,.86,2.14])f.B(side*1.26,0,.08,3.43,h,h+.08,grey)
   for(let i=0;i<6;i++){
    let a=side*.49,d=-1.24+i*.39
    f.B(a,d,.67,.43,.38,.74,grey)
    f.B(a,d+.24,.66,.04,.92,.98,lin(33,74,114))
    for(let k of [-1,1])f.B(a+k*.29,d+.23,.035,.044,.06,.92,dark)
   }
  }
 }
 for(const [x,z]of [[2475,-3822],[2497,-3857],[2512,-3898],[2478,-3895],[2471,-3768],[2466,-3733],[2436,-3666],[2267,-3780],[2293,-3735]]){
  if(roadD(x,z)<1.2)continue
  const f=frame(x,z,1,.044)
  f.B(0,0,.19,.19,-.25,7.8,grey)
  f.B(0,0,2.7,.5,7.73,7.96,dark)
  for(let s of [-1,1])f.B(s*.87,0,.84,.46,7.67,7.75,light,'strip')
 }
 post(2091,-4059,1,.045,0,6,7)
 post(2130,-4061,1,.045,14)
 // 長本交差点の二面。正面の向きと隣の壁の長さは建物外周に合わせる。
 {
  const y=H(1469,-1232),red=lin(173,26,39),cream=lin(245,223,184)
  for(const [X,Z,n,m,w,entry] of [[1463.95,-1240.9,-.496,-.868,18.5,true],[1461.15,-1227.05,-.87,.494,21.25,false]]){
   const a=frame(X,Z,n,m,y)
   a.B(0,.1,w,.32,-.34,6.47,cream)
   a.B(0,.32,w,.39,.02,.66,wood)
   a.glass(0,w-.8,.67,2.97,.35,3)
   for(let j=0;j<=6;j++)a.B((j/6-.5)*(w-.68),.43,.32,.34,.12,3.31,wood)
   a.B(0,.62,w+.44,1.33,3.03,3.32,red)
   a.B(0,1.27,w+.44,.1,3.01,3.09,white)
   a.B(0,.26,w+.24,.69,6.16,6.56,red)
   a.sign(21,entry?2:0,.64,8.5,3.69,2.15)
   if(entry)a.door(-5,4.55,13,3.66,2.03)
  }
  const corner=frame(1455.9,-1236.3,-.964,-.264,y)
  corner.B(0,.01,1.07,1.09,-.22,7.86,wood)
  for(const [n,m] of [[-.964,-.264],[.264,-.964],[.964,.264],[-.264,.964]])frame(1455.9,-1236.3,n,m,y).sign(21,0,1.88,3.6,6.78,1.56)
  corner.B(0,0,3.6,3.6,8.32,8.45,red)
  corner.B(0,0,3.6,3.6,6.68,6.81,red)
 }
 // 志比口と米松。共通の板絵で奥行きを表現。
 for(const [x,z,n,m,w,id] of [[1231.59,-1033.21,.86,-.51,47.69,24],[1698.52,-1109.15,.17,-.99,51.68,30]]){
  const a=frame(x,z,n,m),hearts=id===24,tone=hearts?lin(178,66,44):lin(23,66,126)
  a.B(0,.14,w,.35,-.31,7.96,hearts?lin(231,213,179):white)
  a.glass(0,w-1,.24,3.44,.37,3)
  a.B(0,.94,w,2.44,3.47,3.85,tone)
  a.B(0,2.15,w,.14,3.45,3.57,light)
  for(let j=-4;j<=4;j++)a.B(j*(w-1)/8,.59,.39,.55,-.2,3.54,hearts?wood:grey)
  const dx=hearts?-w*.22:0
  a.B(dx,.5,15,.65,3.85,8.42,tone)
  a.sign(id,dx,1,13,4.37,3.42)
  a.door(dx,8,13,3.81,2.94)
  if(hearts)for(let j=0;j<12;j++)a.B(6+j*1.28,.49,.29,.39,4.07,7.86,wood)
  else for(let s of [-1,1])a.B(s*16,.42,16,.23,6.26,6.73,tone)
 }
 // 県立病院。既存の低層部に病棟と塔屋を重ねる。平面と階高は概算。
 {
  const y=H(1396,-753),a=frame(1396,-753,.011,1,y),sea=lin(32,112,115)
  a.B(0,0,71,29,13,51.8,white)
  a.B(0,0,72,30,51.7,52.47,grey)
  a.B(-6,0,34,15,52.41,56.4,white)
  for(let s of [-1,1]){
   const b=frame(1396,-753,.011*s,s,y)
   for(let i=0;i<9;i++){
    const h=16.8+i*3.94
    b.B(0,14.57,69,.25,h,h+2.08,lin(65,89,103))
    b.B(0,14.8,70,.62,h-.18,h,grey)
   }
   for(let j=-10;j<=10;j++)b.B(j*3.33,14.76,.25,.36,15.6,51.62,white)
   b.B(-17,14.91,7,.8,15.4,52.18,sea)
   b.sign(32,14,15.42,19,46.4,4.55)
   const c=frame(1396,-753,s,-.011*s,y)
   c.B(0,35.55,7,.4,15.3,52,sea)
   for(let i=0;i<9;i++)c.B(0,35.83,5,.24,16.8+i*3.94,18.8+i*3.94,dark)
  }
 }
 for(const [x,z,u,v,id,l] of [[301,-321,.779,-.628,17,43],[853,-938,.25,-.968,18,68]]){
  const f=frame(x,z,-v,u)
  const edge=id===18?8.55:5.4,blue=lin(30,89,151)
  f.B(0,0,l,edge*2+1.4,12.5,12.88,grey)
  f.B(0,0,l,edge*2+.2,7.05,7.52,grey)
  for(let s of [-1,1]){
   const a=frame(x,z,-v*s,u*s)
   a.B(0,edge,l,.25,7.48,9.6,white)
   a.B(0,edge+.2,l,.21,8.2,8.61,blue)
   a.glass(0,l,9.59,12.55,edge)
   a.B(0,edge+.29,l,.48,12.19,12.51,white)
   a.B(0,edge+.46,l,.18,12.17,12.25,blue)
   for(let j=0;j<=10;j++)a.B((l-.21)*(j/10-.5),edge+.16,.21,.39,7.46,12.48,grey)
   a.sign(id,0,edge+.58,10,8.68,2.2)
  }
 }
 for(const r of S.roads)if(r.join&&r.join.end){
  for(let d=24;d<Math.min(126,r.L.at(-1));d+=6){
   const t=r.L.at(-1)-d,j=r.L.findIndex(a=>a>=t),a=r.p[j-1],b=r.p[j],l=r.L[j]-r.L[j-1]
   if(l<.1)continue
   const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,x=a[0]+u*(t-r.L[j-1])+v*(r.w/2+.73),z=a[1]+v*(t-r.L[j-1])-u*(r.w/2+.73)
   const f=frame(x,z,-u,-v)
   f.B(0,0,.14,.14,-.3,.86,white);f.B(0,0,.15,.15,.58,.78,lin(243,106,21))
   if(d===72||d===114){
    f.B(0,0,.19,.19,.25,4,grey)
    f.sign(d===72?37:r.join.north?35:36,0,.16,3.7,3.23,1.35)
   }
  }
 }
}
import {brandIndex} from './chain-brands.js'
