// 川と湖：水上モードで走れる水面。高さは描いている水面と同じ三角形から出す（絵と車がずれない）
// 走れるのは、はばのある川・湖・ダム湖・池だけ。細い用水路は今までどおり車を止める
import * as T from 'three'
const inP=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
// 水面の高さの直し：地図の端で0mになった点は近くの点から、湖のように平らな水面の乱れは真ん中の高さにそろえる
export function naosu(w){const L=w.levels,s=L.filter(v=>v>.2).sort((a,b)=>a-b);if(s.length<L.length&&s.length){const m=s[s.length>>1];if(m>4)for(let i=0;i<L.length;i++)if(L[i]<=.2&&m-L[i]>4){let b=m,d=1e18;w.p.forEach((q,k)=>{if(w.levels[k]<=.2)return;const e=(q[0]-w.p[i][0])**2+(q[1]-w.p[i][1])**2;if(e<d){d=e;b=w.levels[k]}});L[i]=b}}
 const q=[...L].sort((a,b)=>a-b),m=q[q.length>>1];if(q.at(-1)-q[0]>.3&&L.filter(v=>Math.abs(v-m)<.15).length>=L.length*.45&&Math.max(w.bx[2]-w.bx[0],w.bx[3]-w.bx[1])>60)for(let i=0;i<L.length;i++)L[i]=m
 w.y=m}
export function kawa(S){
 const hiro=w=>{if(w.hi!==undefined)return w.hi;if(w.low||w.r&&!w.g&&!w.main)return w.hi=false;let a=0,l=0;const p=w.p;p.forEach((q,i)=>{const e=p[(i+1)%p.length];a+=q[0]*e[1]-e[0]*q[1];l+=Math.hypot(e[0]-q[0],e[1]-q[1])});a=Math.abs(a)/2;return w.hi=a>60&&2*a/l>5}
 const tri=w=>w.tri||=T.ShapeUtils.triangulateShape(w.p.map(q=>new T.Vector2(q[0],q[1])),[])
 const men=(w,x,z)=>{const L=w.levels;if(!L)return w.y;if(w.flat===undefined)w.flat=L.every(v=>Math.abs(v-L[0])<.01);if(w.flat)return L[0]
  for(const[a,b,c]of tri(w)){const A=w.p[a],B=w.p[b],C=w.p[c],d=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(!d)continue;const u=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(z-C[1]))/d,v=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(z-C[1]))/d;if(u>=-1e-4&&v>=-1e-4&&u+v<=1.0001)return L[a]*u+L[b]*v+L[c]*(1-u-v)}
  let m=1e9,y=w.y;w.p.forEach((q,i)=>{const d=(q[0]-x)**2+(q[1]-z)**2;if(d<m){m=d;y=L[i]}});return y}
 // その場所の水面の高さ。水が無ければ null
 const at=(x,z)=>{let y=null;for(const w of S.wg.at(x,z)){if(x<w.bx[0]||x>w.bx[2]||z<w.bx[1]||z>w.bx[3]||!hiro(w)||!inP(w.p,x,z))continue;const v=men(w,x,z);if(y===null||v>y)y=v}return y}
 // 橋の下を通れるか（水面から3m以上あいている）
 const hasi=(x,z,y)=>!S.onDeck(x,z)||S.floor(x,z,9999)-y>3
 const clear=(x,z,m=1.3)=>{const y=at(x,z);if(y===null||S.inB(x,z)||!hasi(x,z,y))return false;for(const[a,b]of[[m,0],[-m,0],[0,m],[0,-m]])if(at(x+a,z+b)===null)return false;return true}
 // 岸へ少しはみ出した所は、すぐ前の水面の高さを使う
 let la=null;const y=(x,z)=>{const v=at(x,z);if(v!==null){la=[x,z,v];return v}if(la&&Math.hypot(x-la[0],z-la[1])<9&&!(S.seaT&&S.H(x,z)<-.7))return la[2];return null}
 // 進む先の岸が低くてなだらかなら、車で上がれる
 const agari=(x,z,dx,dz,v)=>{const L=at(x,z);if(L===null)return false;const k=2.4+v*.09;if(at(x+dx*k,z+dz*k)!==null)return false;let p=null;for(let d=1;d<=k+6;d+=1.2){const X=x+dx*d,Z=z+dz*d;if(at(X,Z)!==null){if(d>k)return false;continue}const h=S.floor(X,Z,L+1.2);if(S.inB(X,Z)||h-L>2.6||h-L<-1.5||p!==null&&h-p>1)return false;p=h}return p!==null}
 // 川のさざ波（車がかすかにゆれるだけ）
 const yure=(x,z,t)=>.022*Math.sin(x*.31+t*1.3)+.018*Math.sin(z*.43-t*1.7+x*.11)
 return S.kawa={at,y,clear,hiro,agari,yure}}
