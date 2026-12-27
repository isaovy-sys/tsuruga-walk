import {akeru,chijime} from '../tex.js'
// USA敦賀店（敦賀市木崎）。建物の形と大きさは航空写真、外観は店の紹介写真を参考にした。
// 写真に写っていない北・東の面、南の面の柄、店内は推定
export const info={名前:'USA敦賀店',枚:'-3_9',原点:[-1882.2,-491.6],消す:[[58,30],[15,15]],木:[]}
export function keidai(T,H){
 const G=new T.Group(),A=2.85*Math.PI/180,c=Math.cos(A),s=Math.sin(A),P=(u,v)=>[u*c+v*s,-u*s+v*c];let y=-1e9;for(const[u,v]of[[2,2],[80,2],[80,76],[35,76],[2,28],[36,40]])y=Math.max(y,H(...P(u,v)));y+=.12
 // ---- 絵：外壁の柄とロゴ
 const W=2048,cv=document.createElement('canvas');cv.width=W;cv.height=1024;const g=cv.getContext('2d'),R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};R(0,0,W,1024,'#f3f2ee')
 const logo=(x,y,h,sub='TSURUGA',sc='#222')=>{g.save();g.translate(x,y);g.textAlign='center';g.textBaseline='middle';g.transform(1,0,-.16,1,0,0);g.font='900 '+h+'px "Arial Black","Yu Gothic",sans-serif';g.lineJoin='round';for(let i=7;i>0;i--){g.fillStyle='#3a0a0c';g.fillText('U.S.A',i*h*.012,i*h*.012)}g.lineWidth=h*.07;g.strokeStyle='#c4141d';g.strokeText('U.S.A',0,0);g.fillStyle='#d6161f';g.fillText('U.S.A',0,0);g.restore();if(sub){g.fillStyle=sc;g.font='900 '+h*.27+'px "Arial Black",sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(x,y+h*.68);if('letterSpacing'in g)g.letterSpacing=h*.08+'px';g.fillText(sub,0,0);g.restore()}}
 const RED='#c9151e',DK='#8f1620',BR='#3c2a28'
 const ging=(x,y,w,h)=>{R(x,y,w,h,'#f3f2ee');const n=9,q=w/n;for(let j=0;j<3;j++)R(x,y+h*(.0+j*.4),w,h*.2,'#a32a30');for(let i=0;i<n;i+=2)R(x+i*q,y,q,h,RED)}
 const strp=(x,y,w,h,n)=>{for(let i=0;i<n;i++)R(x+i*w/n,y,w/n+1,h,i%2?BR:RED)}
 const word=(t,x,y,h,f,ls=0)=>{g.fillStyle=f;g.font='800 '+h+'px "Arial","Yu Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';if('letterSpacing'in g)g.letterSpacing=ls+'px';g.fillText(t,x,y);if('letterSpacing'in g)g.letterSpacing='0px'}
 // 西の面（北→南）
 {const h=210;R(0,0,W,h,'#f3f2ee');for(const[x,k]of[[215,0],[430,1]]){g.fillStyle='#c9a52a';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?26:58;g.lineTo(x+Math.cos(a)*r*(k?1.15:1),92+Math.sin(a)*r)}g.fill();g.fillStyle='#e8cf5a';g.beginPath();g.arc(x,92,24,0,7);g.fill();word(k?'BOWL':'GAME',x,166,28,'#7a5d10',3)}
  ging(W*.34,0,W*.31,h);logo(W*.735,86,104);strp(W*.82,0,W*.165,h,7);word('PACHINKO SLOT',W*.902,104,41,'#fff',1)}
 // 南の面（西→東）
 {const y=220,h=210,w=1400;R(0,y,w,h,'#f3f2ee');strp(w*.05,y,w*.27,h,8);word('PACHINKO SLOT',w*.185,y+104,41,'#fff',1);logo(w*.47,y+86,104);ging(w*.62,y,w*.3,h)}
 // USA ARENA
 {const x=0,y=440,w=960,h=250;R(x,y,w,h,BR);g.save();logo(w*.54,y+80,88,null);g.restore();word('ARENA',w*.54,y+178,92,'#f6f3ee',2)}
 // 低い壁のはり紙と、黄色い看板
 {const y=440;R(980,y,600,190,'#f1f0ec');const C=['#1d5f9d','#d8262e','#2aa3c4','#e9b51c','#223c78','#d9e6ef'];for(let i=0;i<4;i++)for(let j=0;j<2;j++){R(990+i*62,y+12+j*88,56,80,C[(i*3+j)%6]);g.fillStyle='#ffffffbb';g.beginPath();g.arc(1018+i*62,y+48+j*88,17,0,7);g.fill()}word('ゲーム・ボウリング・ダーツ',1410,y+70,24,'#c4141d');word('毎日あそべる USAアリーナ',1410,y+118,22,'#333')}
 {const x=1600,y=440,w=420,h=300;R(x,y,w,h,'#f4d21a');logo(x+130,y+70,72,null);word('敦賀店',x+310,y+72,48,'#222');word('遊技場・ボウリング',x+210,y+160,36,'#5a4600');word('大駐車場 600台',x+210,y+212,36,'#5a4600');R(x,y+250,w,50,'#fff');word('お客様駐車場',x+210,y+276,30,'#c4141d')}
 // 入口のガラス
 {const x=0,y=760,w=512,h=256;R(x,y,w,h,'#27323a');for(let i=0;i<4;i++){R(x+i*128+6,y+8,116,h-8,['#4d626c','#5b727d','#465a64','#566c76'][i]);R(x+i*128+18,y+60,60,130,'#ffffff18')}R(x,y+58,w,8,'#c8ccce');for(let i=0;i<=4;i++)R(x+i*128-4,y,8,h,'#c8ccce')}
 R(520,760,60,60,'#f3f2ee');R(590,760,60,60,BR);R(660,760,60,60,RED);R(730,760,60,60,'#efc41b');R(800,760,60,60,'#6d7174');R(870,760,60,60,'#d9d8d2');R(940,760,60,60,'#8c9094')
 const tx=akeru(new T.CanvasTexture(chijime(cv)));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
 const pos=[],nor=[],uv=[],ps=[],ns=[],us=[];// 光る物は分ける
 const K={wh:[550,790],br:[620,790],rd:[690,790],ye:[760,790],gy:[830,790],pa:[900,790],st:[970,790]}
 // 面：4点（左下・右下・右上・左上）、向き、絵の範囲
 const quad=(q,n,r,lit)=>{const a=lit?ps:pos,b=lit?ns:nor,d=lit?us:uv,t=Array.isArray(r[0])?r:r.length===2?[r,r,r,r]:[[r[0],r[3]],[r[2],r[3]],[r[2],r[1]],[r[0],r[1]]];for(const i of[0,1,2,0,2,3]){const[X,Z]=P(q[i][0],q[i][2]);a.push(X,y+q[i][1],Z);const m=[n[0]*c+n[2]*s,-n[0]*s+n[2]*c];b.push(m[0],n[1],m[1]);d.push(t[i][0]/W,1-t[i][1]/1024)}}
 // 壁：外から見て左(u0,v0)→右(u1,v1)
 const wall=(u0,v0,u1,v1,a,b,r,lit)=>{const l=Math.hypot(u1-u0,v1-v0),n=[-(v1-v0)/l,0,(u1-u0)/l];quad([[u0,a,v0],[u1,a,v1],[u1,b,v1],[u0,b,v0]],n,r,lit)}
 const box=(u0,v0,u1,v1,a,b,k)=>{wall(u0,v1,u1,v1,a,b,k);wall(u1,v1,u1,v0,a,b,k);wall(u1,v0,u0,v0,a,b,k);wall(u0,v0,u0,v1,a,b,k);quad([[u0,b,v1],[u1,b,v1],[u1,b,v0],[u0,b,v0]],[0,1,0],k);if(a>.6)quad([[u0,a,v0],[u1,a,v0],[u1,a,v1],[u0,a,v1]],[0,-1,0],k)}
 const TOP=10.5,B=-1.2,UW=33.5,E=82,S=78,N=29.5
 // 屋根と、立ち上がり
 quad([[0,TOP-.5,N],[UW,TOP-.5,N],[UW,TOP-.5,0],[0,TOP-.5,0]],[0,1,0],K.pa);quad([[UW,TOP-.5,S],[E,TOP-.5,S],[E,TOP-.5,0],[UW,TOP-.5,0]],[0,1,0],K.pa)
 for(let u=UW+4;u<E;u+=4)quad([[u,TOP-.42,S],[u+.14,TOP-.42,S],[u+.14,TOP-.42,.4],[u,TOP-.42,.4]],[0,1,0],K.st);for(const[u,v]of[[40,72],[68,72],[24,14],[54,12],[76,24]])box(u,v,u+4.6,v+2.2,TOP-.5,TOP+1.1,K.pa)
 const path=[[0,0],[0,N],[UW,N],[UW,S],[E,S],[E,0],[0,0]];for(let i=1;i<path.length;i++){const[a,b]=path[i-1],[d,e]=path[i],l=Math.hypot(d-a,e-b),q=[(d-a)/l,(e-b)/l],m=[-q[1]*.35*-1,q[0]*.35*-1];quad([[a,TOP+.02,b],[d,TOP+.02,e],[d-(-q[1])*.35,TOP+.02,e-q[0]*.35],[a-(-q[1])*.35,TOP+.02,b-q[0]*.35]],[0,1,0],K.wh);wall(d-(-q[1])*.35,e-q[0]*.35,a-(-q[1])*.35,b-q[0]*.35,TOP-.5,TOP+.02,K.wh)}
 // 何も無い白い面（西の端・東・北）
 wall(0,0,0,N,B,TOP,K.wh);wall(E,S,E,0,B,TOP,K.wh);wall(E,0,0,0,B,TOP,K.wh);for(let i=1;i<20;i++){wall(E+.03,S*i/20+.05,E+.03,S*i/20-.05,0,TOP-.3,K.pa);wall(E*i/20+.05,-.03,E*i/20-.05,-.03,0,TOP-.3,K.pa)}for(const[u,w]of[[12,3.2],[44,4.4],[66,3.2]])wall(u+w,-.05,u,-.05,0,3,K.st)
 // USA ARENA の棟：上は茶色の大看板、下は白い低い棟
 wall(0,N,UW,N,B,TOP,K.wh);quad([[.5,4.4,N+.12],[UW-.2,4.4,N+.12],[UW-.2,TOP-.35,N+.12],[.5,TOP-.35,N+.12]],[0,0,1],[0,442,958,688],true)
 box(0,N,28.2,N+7,B,4.25,K.wh);quad([[.4,.4,N+7.05],[17,.4,N+7.05],[17,3.9,N+7.05],[.4,3.9,N+7.05]],[0,0,1],[982,442,1578,628]);wall(18,N+7.06,26.8,N+7.06,.05,3.1,[2,762,510,1014],true)
 // 西の面・南の面の上の柄
 wall(UW,N,UW,S,B,TOP,K.wh);wall(UW,S,E,S,B,TOP,K.wh)
 quad([[UW-.12,5.5,N+.1],[UW-.12,5.5,S],[UW-.12,TOP-.3,S],[UW-.12,TOP-.3,N+.1]],[-1,0,0],[2,2,2046,208],true);quad([[UW,5.5,S+.12],[E-.1,5.5,S+.12],[E-.1,TOP-.3,S+.12],[UW,TOP-.3,S+.12]],[0,0,1],[2,222,1398,428],true)
 // ひさし（灰色の折板、先は斜め）と黄色い柱
 const C0=UW-5,C1=S+7.4;const cano=(u0,v0,u1,v1)=>{quad([[u0,4.35,v1],[u1,4.35,v1],[u1,4.35,v0],[u0,4.35,v0]].reverse(),[0,-1,0],K.pa);};cano(C0,N,UW,C1);cano(UW,S,E,C1)
 quad([[C0,4.3,N],[C0,4.3,C1],[UW-1.6,5.5,S+2],[UW-1.6,5.5,N]],[-.6,.8,0],K.gy);quad([[UW-1.6,5.5,N],[UW-1.6,5.5,S+2],[UW,5.5,S],[UW,5.5,N]],[0,1,0],K.gy);quad([[C0,4.3,C1],[E,4.3,C1],[E,5.5,S+2],[UW-1.6,5.5,S+2]],[0,.8,.6],K.gy);quad([[UW-1.6,5.5,S+2],[E,5.5,S+2],[E,5.5,S],[UW,5.5,S]],[0,1,0],K.gy)
 for(let v=N+1;v<C1;v+=1.1)quad([[C0-.02,4.33,v],[C0-.02,4.33,v+.12],[UW-1.62,5.53,Math.min(S+2,v+.12)],[UW-1.62,5.53,Math.min(S+2,v)]],[-.6,.8,0],K.st);box(C0-.06,N,C0+.12,C1+.06,4.0,4.36,K.gy);box(C0,C1-.12,E,C1+.06,4.0,4.36,K.gy);wall(E,C1,E,S,4,5.5,K.gy)
 for(let v=N+5;v<C1-1;v+=5.3)box(C0+.35,v-.13,C0+.61,v+.13,B,4.1,K.ye);for(let u=C0+.48;u<E;u+=5.36)box(u-.13,C1-.61,u+.13,C1-.35,B,4.1,K.ye)
 // ひさしの下：ガラス、赤い壁、黄色い縁
 for(let i=0,v=N+7.4;v<S-1;v+=4.05,i++){const e=Math.min(S,v+4.05);if(i%3===2){wall(UW-.06,v,UW-.06,e,0,4.3,K.wh);for(let q=0;q<2;q++)wall(UW-.09,v+.4+q*2,UW-.09,v+1.4+q*2,0,4.3,K.rd)}else wall(UW-.07,v,UW-.07,e,.05,3.7,[2,762,510,1014],true);wall(UW-.1,v-.08,UW-.1,v+.08,0,4.3,K.ye)}
 for(let i=0,u=UW;u<E-1;u+=4.04,i++){const e=Math.min(E,u+4.04);if(i%3===1){wall(u,S+.06,e,S+.06,0,4.3,K.wh);for(let q=0;q<2;q++)wall(u+.4+q*2,S+.09,u+1.4+q*2,S+.09,0,4.3,K.rd)}else wall(u,S+.07,e,S+.07,.05,3.7,[2,762,510,1014],true);wall(u-.08,S+.1,u+.08,S+.1,0,4.3,K.ye)}
 // 駐車場の黄色い看板と、背の高い照明
 {const u=17,v=58;box(u-2.1,v-.06,u-1.95,v+.06,B,1.2,K.wh);box(u+1.95,v-.06,u+2.1,v+.06,B,1.2,K.wh);box(u-2.2,v-.08,u+2.2,v+.08,1.1,4.1,K.ye);quad([[u-2.2,1.1,v+.1],[u+2.2,1.1,v+.1],[u+2.2,4.1,v+.1],[u-2.2,4.1,v+.1]],[0,0,1],[1602,442,2018,738],true);quad([[u+2.2,1.1,v-.1],[u-2.2,1.1,v-.1],[u-2.2,4.1,v-.1],[u+2.2,4.1,v-.1]],[0,0,-1],[1602,442,2018,738],true)}
 for(const[u,v]of[[20,72],[4,96],[44,104],[72,104]]){box(u-.09,v-.09,u+.09,v+.09,B,9.6,K.st);box(u-1,v-.1,u+1,v+.1,9.4,9.55,K.st);for(const e of[-.9,.5])box(u+e,v-.25,u+e+.4,v+.25,9.1,9.42,K.wh)}
 // 駐車場の舗装。地面の形に沿わせる
 {const q=[],n=[],d=[],U0=-37,U1=E+1,V0=-30,V1=S+66,st=3.5,NU=Math.ceil((U1-U0)/st),NV=Math.ceil((V1-V0)/st),p=(i,j)=>{const u=U0+(U1-U0)*i/NU,v=V0+(V1-V0)*j/NV,[X,Z]=P(u,v);return[X,H(X,Z)+.03,Z]};for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=p(i,j),b=p(i+1,j),e=p(i+1,j+1),f=p(i,j+1);for(const k of[a,f,e,a,e,b]){q.push(...k);n.push(0,1,0);d.push((845+Math.sin(k[0])*6)/W,1-(790+Math.cos(k[2])*6)/1024)}}
  const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(q,3));g2.setAttribute('normal',new T.Float32BufferAttribute(n,3));const m=new T.MeshStandardMaterial({color:0x55585a,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});m.name='hoso';G.add(new T.Mesh(g2,m))}
 const mk=(a,b,d,m,n)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(a,3));q.setAttribute('normal',new T.Float32BufferAttribute(b,3));q.setAttribute('uv',new T.Float32BufferAttribute(d,2));m.name=n;const e=new T.Mesh(q,m);G.add(e)}
 mk(pos,nor,uv,new T.MeshStandardMaterial({map:tx,roughness:.72,side:T.DoubleSide}),'kabe');mk(ps,ns,us,new T.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:0,roughness:.5,side:T.DoubleSide}),'akari')
 return G}
