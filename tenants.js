import reviewed from './verified.js'
// 壁の形状とテナント名を分離。町の基礎データや新しい地図に未知の名前があっても採用しない。
export function currentName(n,x,z){return reviewed.signs[[n,x,z]]||''}
export function currentChunk(c,architecture){
 // 入口の正面を塞いでいた街路樹を同じ歩道上で脇に寄せる。
 for(const t of c.tr||[]){
  if(t[0]===246.6&&t[1]===-2485)t[1]-=3.8
  if(t[0]===-435.1&&t[1]===-2360.4){t[0]+=3.4;t[1]-=.38}
 }
 // 北四ツ居店。公式の座標と地理院写真の屋根・駐車場から推定した平面。
 if(c.sg.some(s=>s[1]===2097.39&&s[2]===-160.48)&&!c.b.some(([p])=>p[0]===20340&&p[1]===-1740)){
  c.b.push([[20340,-1740,20710,-1800,20780,-1370,20410,-1310],68,5,14935011,0,0])
  c.sg.push(['ウエルシア',2037.5,-152.5,-.987,.161,43.57,6.8,1,0])
  c.park=c.park.filter(([x,z])=>!(x>2034&&x<2078&&z>-180&&z<-131))
 }
 // 駅前のホテルは www/tate/hotel.js が看板まで持つ。交番の札は、地図の本当の位置（となりの小さな建物）の正面へ
 c.sg=c.sg.filter(s=>s[0]!=='東横イン')
 for(const s of c.sg){
  const label=currentName(s[0],s[1],s[2])
  // 地図・ナビに旧名を渡さない。描画用には店舗の構造番号だけを残す。
  if(!label&&architecture)s.shape=architecture(s[0],s[1],s[2],s[6])
  // 416号側。元の看板点は交差点の小屋。分かれていた店舗の庇と本体を同じ高さに。
  if(label==='すき家 416号福井開発店'&&Math.hypot(s[1]-1183,s[2]+2502)<2){
   const front=c.b.find(([p])=>p[0]===11970&&p[1]===-25113)
   const main=c.b.find(([p])=>p[0]===11974&&p[1]===-25074)
   if(front&&main){
    for(const part of [front,main]){part[1]=42;part[2]=5;part[4]=0}
    s.splice(1,7,1192.6,-2510.8,-.113,-.994,8.85,4.2,1)
   }
  }
  if(s[0]==='福井警察署駅前交番'&&s[6]>30)s.splice(1,6,-14,-72.8,-.68,.73,3.8,5.9)
  s[0]=label
 }
 // 北四ツ居の独立店。東側駐車場は道路と建物の傾きに合わせる。
 if(c.sg.some(([label,x,z])=>label==='マクドナルド ８号線福井店'&&Math.hypot(x-1786,z+1037)<3)){
  c.slots??=[]
  for(let row=0;row<3;row++)for(let j=0;j<8;j++){
   const along=(j-3.5)*2.52,across=[-8,3,8][row]
   const x=1823+.984*along-.18*across,z=-1034+.18*along+.984*across
   const turn=row===1?Math.PI:0
   c.slots.push([x,z,Math.PI/2+.181,row===1?1:0])
   if((j*5+row*3)%7<4)c.park.push([x,z,Math.PI/2+.181+turn])
  }
 }
 c.ps=c.ps.filter(p=>!!(p[4]=currentName(p[4],p[0],p[1])))
 return c
}
export function currentPlaces(d){d.named=reviewed.named.map(p=>/^東横/.test(p[0])?['ホテル（福井駅前）',...p.slice(1)]:p)}
