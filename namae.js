// 地図に書く町名と施設名。データは namae.json（tools/ken/namae.mjs）。大きい地図（map.js）とミニマップ（game.js）で使う
import {mai} from './mai.js'
const COL=['#0b4da2','#7a2f8f','#1c6b3c','#b3261e','#8a5a00','#a33d00','#1f4e79','#8a5a00','#5a3d8a','#2e7d32','#8c4a2f','#5d6470','#5d6470','#a33d00','#4b5a3a','#1f6fb0','#1f6fb0']
// この大きさ（1mが画面の何ドットか）から出す
const MIN=[.1,.3,.25,.5,.42,.42,.9,.55,.6,.55,.85,1,1.15,.95,.02,.14,.02],KIND=['駅','役所','道路の施設','病院','学校','お店','警察・消防','学校','文化施設','公園・運動場','神社・お寺','郵便局・銀行','公民館・保育園','お店','山','川','水辺']
// 代表する名所か（星の大きい印）。福井駅の枚の一覧には印が無いので、ここで決める
const DAI=new Set('福井駅西口 恐竜広場|福井城址 御本城橋|養浩館庭園|ハピリン|北の庄城址 柴田神社|足羽川の桜並木|足羽山|そよら福井開発|ふくい鮮いちば|福井県立美術館|福井県立歴史博物館|福井市自然史博物館'.split('|'));export const dai=p=>mai.home?DAI.has(p[0]):/代表する名所$/.test(p[3])
let D=null,T0=[],T1=[],S=[];export const names={get ok(){return !!D},kind:k=>KIND[k]}
export async function namaeLoad(){if(D)return;try{const r=await fetch('namae.json');if(!r.ok)return;const d=await r.json();T1=d.t;S=d.s
  // 引いた時は「◯◯一丁目・二丁目…」を「◯◯」の1つにまとめる
  const G=[];for(const[x,z,n]of T1){const b=n.replace(/[一二三四五六七八九十0-9０-９]+丁目$/,''),g=b!==n&&G.find(g=>g.b===b&&g.m&&Math.hypot(g.x/g.k-x,g.z/g.k-z)<2500);if(g){g.x+=x;g.z+=z;g.k++}else G.push({b,x,z,k:1,m:b!==n})}T0=G.map(g=>[g.x/g.k,g.z/g.k,g.b]);D=d}catch{}}
// 名前を順に渡す。f(名前, x, z, 種類)　x・z は今の枚の中の座標、種類 -1 は町名
export function each(x0,x1,z0,z1,s,f,part){if(!D)return;const ox=mai.ox,oz=mai.oz,a=x0+ox,b=x1+ox,c=z0+oz,d=z1+oz,go=l=>{for(const q of l)if(q[0]>a&&q[0]<b&&q[1]>c&&q[1]<d){if(q.length===3)f(q[2],q[0]-ox,q[1]-oz,-1);else if(s>=MIN[q[2]])f(q[3],q[0]-ox,q[1]-oz,q[2])}}
 const K=(p,q)=>S.filter(e=>e[2]>=p&&e[2]<=q);NK??=[K(0,0),K(1,5).concat(K(14,16)),K(6,13)];if(part===2||part===9)go(NK[0]);if(part===0||part===9){if(s>.09)go(s<.5?T0:T1);go(NK[1])}if(part===1)go(NK[2])}
let NK=null
// 大きい地図。room(x,y,w,h) は字が重ならないかを見る。描いた施設は hit で押せる
// 大きな駅は、ほかの印と重なっても必ず出す
const EKI=/^(福井|敦賀|武生|鯖江|芦原温泉|越前たけふ|大聖寺|加賀温泉|小浜|越前大野|勝山)駅$/
let put=[];export function paint(g,X,Z,s,w,h,box,room,text,skip,part){if(part===2)put=[];each(...box,s,(n,x,z,k)=>{const px=X(x),py=Z(z);if(px<10||py<16||px>w-10||py>h-16)return
  if(k<0){const F=s<.5?24:28;if(room(px,py,n.length*F+(s<.3?34:18),F+(s<.3?22:12)))text(n,px,py,F,'#26323f');return}if(skip?.(n,x,z,k))return;const E=k===0&&EKI.test(n),F=E?30:k===0?24:20,C=COL[k]
  if(k>=14){if(room(px,py,n.length*F+10,F+8))text((k===14?'▲':'')+n,px,py,F,C);return}
  if(!room(px,py+11,Math.max(26,n.length*F+8),F+30)&&!E)return;g.fillStyle=C;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();if(k===0)g.rect(px-9,py-9,18,18);else g.arc(px,py,7,0,7);g.stroke();g.fill();text(n,px,py+F,F,C);put.push([px,py+10,n.length*F/2+6,n,x,z,k])},part)}
export function hit(px,py){let b=null,m=1e9;for(const q of put){const dx=Math.abs(q[0]-px),dy=Math.abs(q[1]-py);if(dx<q[2]&&dy<30&&dx+dy*3<m){m=dx+dy*3;b=q}}return b&&[b[3],b[4],b[5],KIND[b[6]]]}
// ミニマップ。丸い枠からはみ出さない所だけ
let near=[],nx=1e9,nz=1e9,ns=0,nm='';export function mini(g,F,n,s){if(!D)return;const R=n/2/s;if(nm!==mai.id||ns!==s||Math.hypot(F.x-nx,F.z-nz)>60){near=[];nm=mai.id;ns=s;nx=F.x;nz=F.z;each(F.x-R-70,F.x+R+70,F.z-R-70,F.z+R+70,s,(a,x,z,k)=>{if(k!==14)near.push([a,x,z,k])},9)}
 const U=[[n/2,n/2,34,40],[n/2,20,44,34]],z=n<300?19:21;g.save();g.font=`700 ${z}px "Hiragino Sans","Noto Sans JP","Yu Gothic UI",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#ffffffe0'
 for(const[a,x,y,k]of near){const px=n/2+(x-F.x)*s,py=n/2+(y-F.z)*s,W=a.length*z+6,H=z+6;if(Math.hypot(Math.abs(px-n/2)+W/2,Math.abs(py-n/2)+H/2)>n/2-4||U.some(q=>Math.abs(q[0]-px)<(q[2]+W)/2&&Math.abs(q[1]-py)<(q[3]+H)/2))continue;U.push([px,py,W,H]);g.strokeText(a,px,py);g.fillStyle=k<0?'#26323f':COL[k];g.fillText(a,px,py)}g.restore()}
