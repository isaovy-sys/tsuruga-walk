// 日本海さかな街 https://sakanamachi.co.jp/ https://fupo.jp/article/turuga_sakanamachi/
// 地図のT字外形。棟高・袖看板・のぼり・売場の並びは推定。店名を推測で入れず品種で表現。
import {shop} from './tsuruga-shopkit.js'
export const info={名前:'日本海さかな街',枚:'-3_9',原点:[-1210,685],消す:[[-3,0],[-20,30],[20,30],[-21,-40]],木:[],遠く:2500}
export function keidai(T,H){
 const q=shop(T,H),{R,g,word,win,sign}=q
 const F=q.frame(-58.8,51.6,.9982,-.0601,H(-15,50)+.07),{box,block,quad}=F
 const window=win(0,0,473,199,{fr:'#747e7e',nx:7,ny:2,on:.57})
 const door=win(0,210,488,283,{fr:'#b3bbb6',nx:5,ny:2,on:.69})
 const band=sign(0,500,1040,157,'日本海さかな街','#1662a0','#ffe74d',134,.8,'Yu Mincho,serif')
 const shops=['越前がに','海鮮丼','干物','焼き鯖','若狭の海','昆布','おみやげ','いか焼き'].map((n,i)=>{
  let x=i*245
  return sign(x,675,239,109,n,['#ad2921','#194972','#f8ebcd','#3b3032'][i%4],i%4===2?'#7f2d19':'#fff',63,.68,'Yu Mincho,serif')
 })
 const flags=['かに','鮮魚','海鮮丼','お土産'].map((s,i)=>{
  const x=516+i*134
  R(x,0,128,472,i%2?'#134a82':'#b91f26')
  Array.from(s).forEach((c,j)=>word(c,x+64,84+j*126,103,'#fff'))
  return [x+2,2,x+126,468]
 })
 // 独立看板。赤と青の二段、黄色の筆文字とカジキ
 g.save();g.translate(1080,0)
 R(0,0,915,621,'#f1e8d2');R(13,12,889,270,'#cb3325');R(13,282,889,327,'#183d83')
 word('日本海',456,192,164,'#ffe64e',{font:'Yu Mincho,serif'})
 word('さかな街',456,410,212,'#ffe64e',{font:'Yu Mincho,serif',w:842})
 word('SAKANAMACHI',456,564,47,'#fff',{ls:6})
 g.fillStyle='#8bc9e7';g.strokeStyle='white';g.lineWidth=6;g.beginPath();g.moveTo(157,49);g.lineTo(341,63);g.bezierCurveTo(475,-14,548,56,597,64);g.lineTo(678,14);g.lineTo(655,66);g.lineTo(682,111);g.lineTo(591,79);g.quadraticCurveTo(433,164,338,81);g.closePath();g.fill();g.stroke();g.fillStyle='#163554';g.beginPath();g.arc(390,68,10,0,7);g.fill();g.restore()
 const board=[1080,0,1995,621]
 q.e.globalAlpha=.7;q.e.drawImage(g.canvas,1080,0,915,621,1080,0,915,621);q.e.globalAlpha=1
 const fish=[]
 for(let j=0;j<3;j++){
  let x=12+j*354
  R(x,800,334,128,'#f2f1e4')
  R(x+8,808,318,112,['#96a7aa','#b7c1c0','#bf9160'][j])
  for(let i=0;i<8;i++){
   g.save();g.translate(x+32+i*38,861+q.rnd()*9);g.rotate(.17)
   g.fillStyle=['#304859','#c23f22','#794426'][j];g.beginPath();g.ellipse(0,0,13,39,0,0,7);g.fill()
   g.fillStyle=['#c6d5d9','#ed8857','#e6b172'][j];g.beginPath();g.ellipse(-4,0,7,34,0,0,7);g.fill()
   R(-2,-32,5,6,'#242334');g.restore()
  }
  fish.push([x+1,801,x+332,926])
 }
 const main=block(0,0,116.35,41.7)
 box(0,116.35,0,41.7,-2,7.55,'iv','rf')
 box(27.7,41.9,41.6,76,-2,7.6,'iv','rf')
 box(25.5,61.45,41.6,114.82,-2,7.58,'iv','rf')
 function ridge(a,b,v,V,h,r){
  const y=(v+V)/2
  for(const s of [-1,1]){
   const z=s<0?v:V
   quad([[a,h,z],[b,h,z],[b,r,y],[a,r,y]],[0,1,s*.21],'wh')
   for(let x of [a,b])quad([[x,h,z],[x,h,y],[x,r,y],[x,r,y]],[x===a?-1:1,0,0],'iv')
   box(a,b,z-.12,z+.12,h-.24,h+.07,'al')
  }
  box(a,b,y-.24,y+.24,r-.06,r+.13,'rf')
 }
 for(let v of [0,21]){
  ridge(-.21,116.49,v,v+20.8,7.58,9.5)
  box(.52,115.9,v+8.15,v+12.64,8.66,10.41,'gr')
  for(let i=0;i<27;i++)main.face(0,.85+i*4.23,4.78+i*4.23,9.08,10.21,-v-8.11,window,1)
  ridge(.21,116.13,v+7.84,v+12.91,10.4,10.94)
 }
 ridge(25.24,61.67,41.6,98,7.55,11.4);ridge(25.24,61.67,98,115,7.55,9.26)
 for(let i=0;i<28;i++){
  let a=i*4.15
  main.face(0,a+.15,a+4,.29,3.56,.034,window,1)
  main.face(0,a+.18,a+3.91,5.19,6.58,.042,i%3?window:shops[(i/3)%8],i%3?1:0)
  box(a,a+.13,-3.19,.05,3.68,3.83,'gr')
  box(a+.04,a+.17,-3.09,-2.96,-.91,3.87,'al')
  if(i%3!==2)main.face(0,a+.1,a+3.94,2.89,3.55,.07,shops[i%8])
  if(i%4===1){
   const u=a+1
   box(u,u+.065,-3.57,-3.49,-.6,3.61,'st')
   main.face(0,u+.058,u+.81,.69,3.52,3.55,flags[(i-1)/4%4])
  }
 }
 box(0,116.4,-3.32,.2,3.79,4.01,'gr','te')
 box(0,116.4,-3.45,-3.19,3.36,4.14,'te')
 for(let side of [1,3]){
  main.slab(side,0,41,3.62,3.99,2.57,'te')
  for(let i=0;i<8;i++)main.face(side,i*5+.34,i*5+4.8,.24,3.2,.09,window,1)
 }
 for(let j of [1,2,4,7,12,13,16,18,21,23,26]){
  const x=4.15*j+.56
  box(x,x+3.07,-1.45,-.48,0,.82,j%2?'dk':'bl')
  for(let k=0;k<3;k++){
   const u=x+k*1.02
   box(u,u+.99,-1.51,-.42,.81,1.02,'iv',fish[(j+k)%3])
   box(u+.31,u+.67,-1.53,-1.49,.81,.98,'rd')
  }
  main.face(0,x+.16,x+2.92,.15,.72,1.47,shops[j%8])
  for(let k=0;k<5;k++){
   let u=x+.26+k*.6
   box(u-.022,u+.022,-2.39,-2.36,3.25,3.8,'bk')
   box(u-.123,u+.123,-2.51,-2.23,2.83,3.37,'dk')
   box(u-.155,u+.155,-2.54,-2.2,2.87,3.32,k%2?'wh':'rd')
   for(let y of [2.94,3.21])box(u-.161,u+.161,-2.55,-2.19,y,y+.019,'br')
  }
 }
 // 入口から背面へ抜ける直交の高い切妻
 for(let s of [-1,1]){
  const x=39+s*7.42
  quad([[x,9.91,-4],[x,9.91,44],[39,12.35,44],[39,12.35,-4]],[s*.31,1,0],'wh')
  box(x-.09,x+.09,-3.98,44,7.6,9.91,'rf')
  quad([[x,9.91,-4],[39,12.35,-4],[39,9.91,-4],[39,9.91,-4]],[0,0,-1],'gr')
  box(x-.2,x+.2,-3.71,-3.18,-.61,9.97,'al')
 }
 box(31.58,46.42,-3.97,.06,4.18,9.94,'iv')
 main.face(0,31.8,46.21,5.25,9.25,4,band)
 main.face(0,34,44,.05,3.6,.14,door,1)
 for(let j=0;j<5;j++)box(32.2+j*3.2,32.4+j*3.2,-3.88,-3.78,4.3,5.06,'al')
 const A=q.frame(-17,87,1,0,H(-13,87))
 for(let x of [.6,7.35])A.box(x,x+.32,0,.36,-1,10,'gr')
 A.box(0,8,-.19,.49,5.5,10.97,'al')
 for(let s of [0,2])A.block(0,-.19,8,.68).face(s,.044,7.95,5.57,10.91,.027,board)
 return q.finish()
}