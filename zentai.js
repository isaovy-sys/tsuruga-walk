// スマホの地図：縮小していくと、この版に入っている町の全部（アプリなら福井県全域と加賀市）まで見える。
// 絵は tools/ken/zentai.py（output/ken/zentai）。全体1枚と、近づいた時の2×2町ずつの絵。PC版は chizu.js の大きい地図を使う
import {mai,SX,SZ} from './mai.js'
export function zentai({ask,found}){
 const Q={on:false,far:()=>null};if(window.fukuiPC||mai.list.size<2)return Q
 let A=null,all=null,B=[],R=[];const img=new Map(),[I,J]=mai.id.split('_').map(Number),px=(i,j)=>[(i-I)*SX-1400,(j-J)*SZ-4400]
 const LI=[...mai.list].map(v=>v.split('_').map(Number)),i0=Math.min(...LI.map(v=>v[0])),i1=Math.max(...LI.map(v=>v[0])),j0=Math.min(...LI.map(v=>v[1])),j1=Math.max(...LI.map(v=>v[1]))
 const soto=(x,z)=>x<-2140||x>4140||z<-5140||z>1540 // いま開いている町の外
 Promise.all(['ken/zentai/all.json','ken/basho.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()}))).then(([a,b])=>{A=a;A.s=new Set(a.l)
  B=b.map(p=>{const[i,j]=p[2].split('_').map(Number);return{n:p[0],r:p[1],id:p[2],tx:p[3],tz:p[4],k:p[5],x:p[3]+(i-I)*SX,z:p[4]+(j-J)*SZ}})
  R=[...new Set(B.map(p=>p.r))].map(r=>{const l=B.filter(p=>p.r===r),q=l.filter(p=>p.k===1),m=q.length?q:l,mid=k=>m.map(p=>p[k]).sort((a,b)=>a-b)[m.length>>1];return{r,l,x:mid('x'),z:mid('z')}})
  Q.on=true;ask()}).catch(()=>{})
 // 見える範囲のはし [左, 上, 右, 下]
 Q.gx=()=>[...px(i0,j0),...px(i1+1,j1+1)]
 Q.base=(g,x0,x1,z0,z1,s,X,Z)=>{if(!all){all=new Image();all.onload=ask;all.src='ken/zentai/all.webp'}
  g.fillStyle='#dfe5da';g.fillRect(0,0,g.canvas.width,g.canvas.height);const[a,b]=px(A.i0,A.j0),W=(A.i1-A.i0+1)*SX,H=(A.j1-A.j0+1)*SZ;if(all.complete&&all.naturalWidth)g.drawImage(all,X(a),Z(b),W*s,H*s)
  if(s<.032)return;const u=A.n*SX,v=A.n*SZ;for(let i=Math.floor((x0-a)/u);i<=Math.floor((x1-a)/u);i++)for(let j=Math.floor((z0-b)/v);j<=Math.floor((z1-b)/v);j++){const id=i+'_'+j;if(!A.s.has(id))continue;let m=img.get(id);if(m)img.delete(id);else{m=new Image();m.onload=ask;m.src='ken/zentai/'+id+'.webp'}img.set(id,m);if(img.size>12)img.delete(img.keys().next().value);if(m.complete&&m.naturalWidth)g.drawImage(m,X(a+i*u),Z(b+j*v),u*s+.6,v*s+.6)}}
 // 入っていない町は、うすくする（県の外と、町ごとの版で入れていない所）
 Q.usuku=(g,s,X,Z)=>{const q=(a,b,c,d)=>{a=Math.round(X(a));c=Math.round(X(c));b=Math.round(Z(b));d=Math.round(Z(d));if(c>a&&d>b)g.fillRect(a,b,c-a,d-b)},[a,b,c,d]=Q.gx(),V=1e7;g.fillStyle='#eef0eab8';q(-V,-V,V,b);q(-V,d,V,V);q(-V,b,a,d);q(c,b,V,d);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)if(!mai.list.has(i+'_'+j)){const[e,f]=px(i,j);q(e,f,e+SX,f+SZ)}}
 // 地域の名前（遠い時）と、ほかの町の名所
 Q.marks=(g,X,Z,s,w,h,room,text)=>{const F=s<.02?22:26;Q.r=[];if(s>=.03)for(const p of B)if(p.k&&soto(p.x,p.z))room(X(p.x),Z(p.z),18,18)
  if(s<.075)for(const e of R){const x=X(e.x),y=Z(e.z)-(s<.03?0:34);if(x<0||y<0||x>w||y>h||!room(x,y,e.r.length*F+8,F+8))continue;text(e.r,x,y,F,'#20344f');Q.r.push([x,y,e])}
  Q.p=[];if(s<.03)return;for(const k of[1,0])for(const p of B){if(!!p.k!==!!k||!k&&s<.09||!soto(p.x,p.z))continue;const x=X(p.x),y=Z(p.z);if(x<-20||y<-20||x>w+20||y>h+20)continue;const r=k?s<.075?8:13:6;g.fillStyle=found[p.n]?'#e0a400':'#d2322a';g.strokeStyle='#fff';g.lineWidth=k?4:3;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.fill();Q.p.push([x,y,p]);if(s>=.075&&room(x,y+r+16,p.n.length*(k?22:19)+6,28))text(p.n,x,y+r+16,k?22:19,k?'#a31212':'#8a3a30')}}
 const near=(l,x,y,m)=>{let b=null;for(const e of l||[]){const d=Math.hypot(e[0]-x,e[1]-y);if(d<m){m=d;b=e[2]}}return b}
 // 押した所：ほかの町の名所なら {p}、地域の名前なら {r}（そこへ近づく）、何も無ければ null
 Q.hit=(x,y)=>{const r=near(Q.r,x,y,46),p=near(Q.p,x,y,r?16:44);return p?{p}:r?{r}:null}
 Q.soto=soto
 return Q}
