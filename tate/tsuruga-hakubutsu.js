// 敦賀市立博物館（旧大和田銀行本店、昭和2年）と、みなとつるが山車会館。輪かくは地図、外観は写真を見て作成。裏側は推定
import {kit} from './kit.js'
export const info={名前:'敦賀市立博物館・山車会館',枚:'-3_9',原点:[475,-1780],消す:[[-7,8],[8,-18],[-3,10]],木:[]}
export function keidai(T,H){const G=new T.Group(),Q=kit(T,H,{color:{lo:'#cbbd99',lo2:'#b9aa86',up:'#dcdbd3',up2:'#c8c6bc',gr:'#4fa88f',dk:'#3a3027',rf:'#a59c8c',ti:'#cfd0cb',wh:'#eef0ef',bk:'#2c3033',cu:'#7b4436'}}),{word,win,frame,base,R,g}=Q
 const a=win(0,0,90,220,{fr:'#5c4b38',nx:1,ny:2,cur:.92,b:8}),b0=win(100,0,150,260,{fr:'#5c4b38',nx:2,ny:2,on:.8,b:10}),gl=win(260,0,400,200,{fr:'#6d7376',nx:6,ny:2,on:.8}),sq=win(680,0,120,120,{fr:'#3c4246',nx:1,ny:1})
 // アーチの飾り
 R(820,0,260,150,'#cbbd99');g.fillStyle='#4c4438';g.beginPath();g.arc(950,150,86,Math.PI,0);g.fill();g.lineWidth=16;g.strokeStyle='#e0d4b2';g.beginPath();g.arc(950,150,100,Math.PI,0);g.stroke();for(let i=0;i<9;i++){const t=Math.PI+i*Math.PI/8;g.beginPath();g.lineWidth=3;g.moveTo(950,150);g.lineTo(950+Math.cos(t)*84,150+Math.sin(t)*84);g.stroke()}const ar=[820,0,1080,150]
 // 山車会館のタイル
 R(0,300,512,512,'#cfd0cb');for(let i=0;i<16;i++)for(let j=0;j<16;j++){g.fillStyle=Q.rnd()<.5?'#ffffff16':'#0000000c';g.fillRect(i*32+1,300+j*32+1,30,30)}for(let i=0;i<=16;i++){R(i*32,300,2,512,'#9ea09b');R(0,300+i*32,512,2,'#9ea09b')}
 word('みなとつるが山車会館',800,340,62,'#7a2f22');const tl=[0,300,512,812];R(530,300,560,84,'#cfd0cb');word('みなとつるが山車会館',810,343,50,'#7a2f22');const nm=[530,300,1090,384]
 // ---- 博物館。正面＝通りの側（南）
 {const o=[[-18.1,22.2],[7.3,14.9],[-22.1,8.2],[1.9,-4.1]],F=frame(o[0][0],o[0][1],.961,-.276,base(o)+.1),w=26.4,l=14.6,b=F.block(0,0,w,l);b.walls(-1.2,5.9,'lo');b.walls(5.9,14.2,'up');b.ring(-1.2,1.1,.16,'lo2');b.ring(5.5,5.75,.2,'lo2');b.ring(5.75,6.15,.42,'lo');b.ring(10,10.12,.05,'up2');b.ring(13.4,13.75,.12,'up2');b.ring(14,14.5,.62,'gr');b.ring(14.5,15.1,.15,'up2')
  F.quad([[0,14.7,0],[w,14.7,0],[w,14.7,l],[0,14.7,l]],[0,1,0],'rf')
  for(let s=0;s<4;s++){const L=b.len(s),n=s%2?4:7;for(let i=0;i<n;i++){const c=(i+.5)*L/n,door=s===0&&i===5||s===1&&i===1||s===0&&i===0;for(const[y,hh]of[[7,2.5],[10.9,2.1]])for(const q of n===7&&i%2||s%2&&i%2?[-.62,.62]:[0]){b.face(s,c+q-.46,c+q+.46,y,y+hh,.05,a);b.slab(s,c+q-.62,c+q+.62,y-.24,y-.04,.16,'up2')}
     if(s===0&&i===5||s===1&&i===1){b.slab(s,c-1.75,c-1.2,1.1,4.4,.55,'lo');b.slab(s,c+1.2,c+1.75,1.1,4.4,.55,'lo');b.face(s,c-1.1,c+1.1,.05,3.5,.1,b0);b.slab(s,c-1.9,c+1.9,4.05,4.3,.8,'lo2');b.face(s,c-1.5,c+1.5,3.75,5.5,.62,ar);b.slab(s,c-1.5,c+1.5,5.4,5.62,.7,'lo2')}
     else for(const q of[-.62,.62])b.face(s,c+q-.42,c+q+.42,1.5,4.6,.05,a);
     // 1階の飾り柱と、上の緑の飾り
     b.slab(s,i*L/n-.02,i*L/n+.42,1.1,5.5,.24,'lo');if(i)for(const q of[-.16,.16])b.slab(s,i*L/n+.2+q-.09,i*L/n+.2+q+.09,11.4,13.7,.12,'gr')}b.slab(s,L-.44,L,1.1,5.5,.24,'lo')}
  for(const u of[.35,w-.35])F.box(u-.07,u+.07,-.32,-.18,0,14,'cu')
  // 北東の塔屋
  {const c=F.block(w-13,l,13,5.2);c.walls(-1.2,5.9,'lo');c.walls(5.9,14,'up');c.ring(5.75,6.1,.2,'lo');c.ring(13.8,14.3,.3,'gr');F.quad([[w-13,14.1,l],[w,14.1,l],[w,14.1,l+5.2],[w-13,14.1,l+5.2]],[0,1,0],'rf');for(let i=0;i<3;i++)for(const y of[1.5,7,10.8])c.face(1,.5+i*1.6,1.4+i*1.6,y,y+2.1,.05,a);const t=F.block(w-6.4,l-4.6,5.8,6.6);t.walls(14,18.4,'up2');t.ring(18.2,18.6,.4,'gr');F.hip(w-6.4,w-.6,l-4.6,l+2,18.6,1.1,.3,'gr');for(let s=0;s<4;s++)for(let i=0;i<3;i++)t.face(s,.8+i*1.5,1.7+i*1.5,15.3,17.6,.05,a)}
  for(let i=0;i<9;i++)F.box(1+i*3,1.35+i*3,-2.6,-2.25,-.6,.85,'lo2')}
 // ---- 山車会館。地図の輪かくをそのまま立ち上げる（丸く出た所が正面）
 {const p=[[495.5,-1816.2],[499.9,-1795.2],[497.7,-1794.8],[498.5,-1791.7],[490.3,-1790],[491.9,-1781.4],[490.4,-1779.5],[488.6,-1778.4],[486.1,-1777.9],[483.8,-1778.2],[481.3,-1779],[479.6,-1787.4],[477,-1787.6],[475.8,-1788.7],[468.1,-1787],[464.7,-1804.4],[472.4,-1806.1],[471.2,-1811.6]].map(q=>[q[0]-475,q[1]+1780]),y=base(p)+.05;let ar2=0;p.forEach((q,i)=>{const n=p[(i+1)%p.length];ar2+=q[0]*n[1]-n[0]*q[1]})
  const nose=q=>q[1]>-10.2&&q[0]>4&&q[0]<17.5,seg=(q0,q1)=>{const l=Math.hypot(q1[0]-q0[0],q1[1]-q0[1]),F=frame(q0[0],q0[1],(q1[0]-q0[0])/l,(q1[1]-q0[1])/l,y),front=nose(q0)&&nose(q1),top=front?14.6:12,n=Math.max(1,Math.round(l/8)),B=front?3.4:-1;for(let i=0;i<n;i++){const a=l*i/n,b=l*(i+1)/n,k=Math.min(1,(b-a)/8);for(let yy=B;yy<top;yy+=8){const t=Math.min(top,yy+8);F.quad([[a,yy,0],[b,yy,0],[b,t,0],[a,t,0]],[0,0,-1],[tl[0]+2,tl[3]-Math.round((t-yy)/.5)*32,tl[0]+2+Math.max(1,Math.round(k*16))*32,tl[3]])}}F.box(-.05,l+.05,-.22,.2,top-.1,top+.45,'wh');if(front){F.box(-.05,l+.05,-.3,.4,3.1,3.7,'wh');F.quad([[0,0,.9],[l,0,.9],[l,3.2,.9],[0,3.2,.9]],[0,0,-1],[gl[0],gl[1],gl[0]+Math.min(400,l*60),gl[3]],1)}return[F,l]}
  const s=ar2>0?p:[...p].reverse();const L=s.map((q,i)=>[s[(i+1)%s.length],q]).map(([a,b])=>[a,b]);
  // 外から見て左→右になる向きにそろえる
  for(const[a,b]of L)seg(a,b)
  const tri=T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(q[0],q[1])),[]),F=frame(0,0,1,0,y);for(const t of tri){const P=t.map(i=>[p[i][0],nose(p[i])&&t.every(j=>nose(p[j]))?14.55:12,-p[i][1]]);F.quad([P[0],P[1],P[2],P[2]],[0,1,0],'rf')}
  // 名前・丸窓のような小窓・銀の飾り（正面の丸みの前に）
  const f=frame(6.6,1.15,.984,-.02,y);f.quad([[0,4.3,-1.3],[8.4,4.3,-1.3],[8.4,5.5,-1.3],[0,5.5,-1.3]],[0,0,-1],nm);f.box(4,4.4,-1.35,-.9,7.4,12.6,'wh');for(const u of[1.2,6])f.quad([[u,11.4,-.9],[u+1.2,11.4,-.9],[u+1.2,12.6,-.9],[u,12.6,-.9]],[0,0,-1],sq,1)}
 return Q.done(G)}
