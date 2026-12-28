// 山中温泉 あやとりはし。1991年、勅使河原宏の設計。上に2本・下に1本の鉄骨を三角に組み、ねじれながらS字に谷を渡る（長さ94.7m・通路の幅1.5m）
// 通り道は地図の線、長さと幅は観光案内、骨組みの組み方・色・手すりは写真を見て作成。骨の太さと高さは推定
import {akeru} from '../tex.js'
export const info={名前:'あやとりはし',枚:'3_-4',原点:[-705,364],消す:[],よける:[],遠く:1500}
export function keidai(T,H){const G=new T.Group(),X0=705,Z0=-364
 // 地図の線をなめらかにつなぎ、1mごとの点にする。両はしは広場へ少しのばす
 const P0=[[-749.2,367.7],[-745.9,368.5],[-736.9,370.1],[-726.3,370],[-715.1,367.4],[-705,363.2],[-695.1,359.4],[-685.2,357.1],[-674.5,356.9],[-663.9,357.3],[-659.6,357.6]].map(p=>new T.Vector3(p[0]+X0,0,p[1]+Z0)),C=new T.CatmullRomCurve3(P0,false,'centripetal'),LN=C.getLength(),N=Math.round(LN),Q=C.getSpacedPoints(N)
 const ya=H(Q[0].x,Q[0].z)+.06,yb=H(Q[N].x,Q[N].z)+.06,smooth=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
 const fr=s=>{s=Math.max(0,Math.min(N,s));const i=Math.min(N-1,Math.floor(s)),f=s-i,a=Q[i],b=Q[i+1],A=Q[Math.max(0,i-1)],B=Q[Math.min(N,i+2)],l=Math.hypot(B.x-A.x,B.z-A.z),t=s/N;return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,u:(B.x-A.x)/l,v:(B.z-A.z)/l,y:ya+(yb-ya)*smooth(0,1,t)+1.5*Math.sin(Math.PI*t)**2}}
 // s＝進んだ長さ、o＝右へ、h＝床からの高さ
 const at=(s,o,h)=>{const f=fr(s);return new T.Vector3(f.x-f.v*o,f.y+h,f.z+f.u*o)}
 const col=c=>{const k=new T.Color(c);return[k.r,k.g,k.b]},PU=col('#72414e'),PD=col('#5f3641'),WD=[col('#8d7b6a'),col('#7f6e5f'),col('#998876')],SV=col('#c9ced1'),CO=col('#a5a29a'),DK=col('#59534e')
 const mk=()=>({p:[],n:[],c:[],i:[]}),A=mk(),S=mk(),geo=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));if(o.u)g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setIndex(o.i);return g}
 const e1=new T.Vector3(),e2=new T.Vector3(),nn=new T.Vector3(),quad=(o,a,b,c,d,k)=>{e1.subVectors(b,a);e2.subVectors(d,a);nn.crossVectors(e1,e2).normalize();const i=o.p.length/3;for(const q of[a,b,c,d]){o.p.push(q.x,q.y,q.z);o.n.push(nn.x,nn.y,nn.z);o.c.push(...k)}o.i.push(i,i+1,i+2,i,i+2,i+3)}
 // 2点の間の角材。up＝高さの向きの目安、cap＝はしをふさぐ
 const bar=(o,a,b,w,h,k,up=new T.Vector3(0,1,0),cap=true,ox=0,oy=0)=>{const d=new T.Vector3().subVectors(b,a).normalize(),r=new T.Vector3().crossVectors(d,up);if(r.lengthSq()<1e-6)r.set(1,0,0);r.normalize();const n=new T.Vector3().crossVectors(r,d).normalize(),c=(p,i,j)=>p.clone().addScaledVector(r,ox+i*w/2).addScaledVector(n,oy+j*h/2),L=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let q=0;q<4;q++){const m=L[q],e=L[(q+1)%4];quad(o,c(a,...m),c(a,...e),c(b,...e),c(b,...m),k)}if(cap){quad(o,c(a,-1,-1),c(a,-1,1),c(a,1,1),c(a,1,-1),k);quad(o,c(b,-1,-1),c(b,1,-1),c(b,1,1),c(b,-1,1),k)}return{r,n,d}}
 // H形の鉄骨
 const hb=(a,b,w,h,k,up)=>{const t=.03;bar(A,a,b,w,t,k,up,true,0,h/2);bar(A,a,b,w,t,k,up,true,0,-h/2);bar(A,a,b,.03,h-t,PD,up,false)}
 // 骨組み。下の1本が左右にゆれ、上の2本は反対へかたむくので、ねじれて見える
 const s0=6.4,s1=N-6.2,M=17,ds=(s1-s0)/M,tw=s=>Math.sin((s-s0)/(s1-s0)*Math.PI*2),dep=s=>1.6+1.4*Math.sin(Math.PI*Math.max(0,Math.min(1,(s-s0)/(s1-s0)))),TL=s=>at(s,-2.75-.85*tw(s),3.05+.42*tw(s)),TR=s=>at(s,2.75-.85*tw(s),3.05-.42*tw(s)),BT=s=>at(s,.9*tw(s),-dep(s)),Y=new T.Vector3(0,1,0)
 const chord=(f,a,b,w,h)=>{const n=Math.ceil((b-a)/ds*3);let p=f(a);for(let i=1;i<=n;i++){const q=f(a+(b-a)*i/n);bar(A,p,q,w,h,PU,Y,i===1||i===n);p=q}}
 chord(TL,s0-.35,s1+.35,.4,.42);chord(TR,s0-.35,s1+.35,.4,.42);chord(BT,s0+ds*.5,s1-ds*.5,.46,.44)
 const plate=(p,q,w)=>{const d=new T.Vector3().subVectors(q,p).normalize();bar(A,p.clone().addScaledVector(d,.12),p.clone().addScaledVector(d,.85),w,.36,PU)}
 for(let i=0;i<=M;i++){const s=s0+ds*i,l=TL(s),r=TR(s);hb(l,r,.26,.3,PU,Y)
  // 上の面の筋かい（真ん中で交わる）
  if(i<M){const l2=TL(s+ds),r2=TR(s+ds),m=l.clone().add(r2).multiplyScalar(.5),m2=r.clone().add(l2).multiplyScalar(.5).add(m).multiplyScalar(.5);for(const q of[l,r,l2,r2])hb(q,m2,.2,.2,PU,Y);bar(A,m2.clone().add(new T.Vector3(-.3,-.12,0)),m2.clone().add(new T.Vector3(.3,-.12,0)),.55,.03,PU)
   // 斜めの材。上の2本から、下の1本の節へ
   const b=BT(s+ds*.5);for(const q of[l,r,l2,r2]){hb(q,b,.24,.24,PU,Y);plate(q,b,.3);plate(b,q,.34)}}}
 // 床を受ける横の材と、下の材へのささえ
 for(let i=0;i<M;i++){const s=s0+ds*(i+.5),b=BT(s);for(const o of[-.82,.82]){hb(at(s,o,-.28),b,.14,.14,PU,Y)}hb(at(s,-1.02,-.26),at(s,1.02,-.26),.16,.18,PU,Y)
  // 横の材から細い丸棒でつる
  for(const[f,o]of[[TL,-.98],[TR,.98]])bar(A,f(s0+ds*i),at(s0+ds*i,o,-.2),.05,.05,PD,new T.Vector3(1,0,0),false)}
 // 床板・床のふち・手すり
 for(let i=0;i<N*4;i++){const a=i/4,b=a+.236,k=WD[(i*7+(i>>2))%3],f=o=>[at(a,o,0),at(b,o,0)],[p,q]=f(-.76),[r,t]=f(.76);quad(A,p,r,t,q,k);if(i%4===0){const c=a+1;for(const o of[-.88,.88]){bar(A,at(a,o,-.13),at(c,o,-.13),.2,.3,PU,Y,false)}quad(A,at(a,-.8,-.07),at(c,-.8,-.07),at(c,.8,-.07),at(a,.8,-.07),DK)}}
 for(const o of[-.86,.86]){for(let i=0;i<N;i++){for(const[h,t]of[[.14,.05],[.98,.07]])bar(A,at(i,o,h),at(i+1,o,h),.06,t,PU,Y,false);bar(S,at(i,o,1.11),at(i+1,o,1.11),.065,.065,SV,Y,false);for(let k=0;k<7;k++)if(k)bar(A,at(i+k/7,o,.14),at(i+k/7,o,.97),.025,.045,PU,new T.Vector3(1,0,0),false);if(i%2===0){bar(A,at(i,o,-.05),at(i,o,1.0),.09,.09,PU,new T.Vector3(1,0,0));bar(S,at(i,o,1),at(i,o,1.1),.03,.03,SV,new T.Vector3(1,0,0),false)}}for(const s of[0,N])bar(A,at(s,o,-.1),at(s,o,1.16),.2,.2,PU,new T.Vector3(1,0,0))}
 // 両岸のコンクリートの台。床の下から地面まで
 for(const[a,b]of[[-.2,s0+1.1],[N-s0-1.1,N+.2]]){const f=(s,o,h)=>{const e=fr(s),k=s<0?s:s>N?s-N:0;return new T.Vector3(e.x-e.v*o+e.u*k,h,e.z+e.u*o+e.v*k)},n=5;for(let i=0;i<n;i++){const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n,y0=fr(p).y-.3,y1=fr(q).y-.3,g=(s,o)=>{const e=f(s,o,0);return H(e.x,e.z)-1.2},w=1.15;for(const o of[-w,w]){const c=[f(p,o,g(p,o)),f(q,o,g(q,o)),f(q,o,y1),f(p,o,y0)];o<0?quad(A,c[0],c[1],c[2],c[3],CO):quad(A,c[1],c[0],c[3],c[2],CO)}quad(A,f(p,-w,y0),f(q,-w,y1),f(q,w,y1),f(p,w,y0),CO)}for(const s of[a,b]){const g=(o)=>{const e=f(s,o,0);return H(e.x,e.z)-1.2},y=fr(s).y-.3;quad(A,f(s,-1.15,Math.min(y,g(-1.15))),f(s,1.15,Math.min(y,g(1.15))),f(s,1.15,y),f(s,-1.15,y),CO)}}
 const steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.12,side:T.DoubleSide,envMapIntensity:.8}),pipe=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.85,side:T.DoubleSide});for(const[o,m]of[[A,steel],[S,pipe]]){const q=new T.Mesh(geo(o),m);q.castShadow=o===A;q.receiveShadow=true;G.add(q)}
 // 入口の石の名板
 {const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#a9a9a4';g.fillRect(0,0,512,256);let k=5;const rn=()=>(k=k*16807%2147483647)/2147483647;for(let i=0;i<2600;i++){g.fillStyle=['#8d8e8b','#bdbdb8','#77797866','#d0d0cb88'][i%4];g.fillRect(rn()*512,rn()*256,2+rn()*5,1+rn()*4)}g.fillStyle='#1d1d1d';g.font='600 82px "Yu Mincho","Hiragino Mincho ProN",serif';g.textAlign='center';g.textBaseline='middle';g.fillText('あやとりはし',256,120,440);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;akeru(t)
  const s=new T.IcosahedronGeometry(1,3),p=s.attributes.position,uv=[];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const w=1+.10*Math.sin(x*3.1+z*2.3)+.07*Math.sin(y*5+x*4);x*=1.15*w;y*=.62*w;z=Math.max(-.42,z*.6*w);p.setXYZ(i,x,y,z);uv.push(.5-x/2.5,.5+y/1.45)}s.setAttribute('uv',new T.Float32BufferAttribute(uv,2));s.computeVertexNormals();const m=new T.Mesh(s,new T.MeshStandardMaterial({map:t,roughness:.9})),e=fr(0),q=at(1.6,-2.7,0);m.position.set(q.x,0,q.z);m.position.y=H(m.position.x,m.position.z)+.42;m.rotation.y=Math.atan2(e.u,e.v);m.castShadow=m.receiveShadow=true;G.add(m)}
 // 歩ける床と、手すりの壁
 G.userData.ita=[];G.userData.kabe=[];for(let i=0;i<N;i+=2){const a=fr(i),b=fr(Math.min(N,i+2));G.userData.ita.push([a.x,a.z,b.x,b.z,1.9,a.y,b.y]);for(const o of[-.86,.86]){const p=at(i,o,0),q=at(Math.min(N,i+2),o,0);G.userData.kabe.push([p.x,p.z,q.x,q.z,(a.y+b.y)/2])}}
 return G}
