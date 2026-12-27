// 県全体の道案内（PC版）。となりの町より先の目的地は、県全体の道のつながり（ken/kansen.json）で道順を出し、
// 今の町の中だけを directions.js が細かく案内する。座標は全体の座標（m）
let G=null,job=null
export const ready=()=>!!G
export function load(){return job||=fetch('ken/kansen.json').then(r=>{if(!r.ok)throw Error('道のデータがありません');return r.json()}).then(({n,e})=>{
 const N=n.length/2,cnt=new Uint32Array(N+1);for(const q of e){cnt[q[0]+1]++;cnt[q[1]+1]++}for(let i=0;i<N;i++)cnt[i+1]+=cnt[i]
 const at=cnt.slice(),to=new Uint32Array(e.length*2);e.forEach((q,i)=>{to[at[q[0]]++]=i;to[at[q[1]]++]=i})
 // いちばん大きくつながった部分だけを使う（離れた林道などへ吸いつかないように）
 const c=new Int32Array(N).fill(-1);let best=0,big=0,k=0;for(let s=0;s<N;s++){if(c[s]>=0)continue;const q=[s];c[s]=k;let m=0;while(q.length){const i=q.pop();m++;for(let t=cnt[i];t<cnt[i+1];t++){const E=e[to[t]],j=E[0]===i?E[1]:E[0];if(c[j]<0){c[j]=k;q.push(j)}}}if(m>best){best=m;big=k}k++}
 G={n,e,cnt,to,ok:i=>c[i]===big,N}}).catch(x=>{job=null;throw x})}
const SPD=[1.25,1.2,1.1,1,.82,.62] // 広い道を優先
function near(x,z){let b=-1,m=1e18;for(let i=0;i<G.N;i++){const d=(G.n[i*2]-x)**2+(G.n[i*2+1]-z)**2;if(d<m&&G.ok(i)){m=d;b=i}}return b}
// [[x,z],…] 出発地から目的地まで
export function path(x,z,X,Z){
 if(!G)return null;const{n,e,cnt,to}=G,a=near(x,z),b=near(X,Z);if(a<0||b<0)return null
 const D=new Float64Array(G.N).fill(Infinity),F=new Int32Array(G.N).fill(-1),h=[];const H=i=>Math.hypot(n[i*2]-n[b*2],n[i*2+1]-n[b*2+1])/1.25
 const put=(f,i)=>{let k=h.length;while(k){const j=(k-1)>>1;if(h[j][0]<=f)break;h[k]=h[j];k=j}h[k]=[f,i]}
 const pop=()=>{const r=h[0],l=h.pop();if(h.length){let k=0;for(;;){let j=k*2+1;if(j>=h.length)break;if(j+1<h.length&&h[j+1][0]<h[j][0])j++;if(h[j][0]>=l[0])break;h[k]=h[j];k=j}h[k]=l}return r}
 D[a]=0;put(H(a),a);const done=new Uint8Array(G.N)
 while(h.length){const[,i]=pop();if(done[i])continue;done[i]=1;if(i===b)break;for(let t=cnt[i];t<cnt[i+1];t++){const k=to[t],q=e[k],j=q[0]===i?q[1]:q[0],d=D[i]+q[2]/(SPD[q[3]]||.6);if(d<D[j]){D[j]=d;F[j]=k;put(d+H(j),j)}}}
 if(D[b]===Infinity)return null
 const out=[[X,Z],[n[b*2],n[b*2+1]]];let i=b;while(i!==a){const q=e[F[i]],m=[];for(let k=4;k<q.length;k+=2)m.push([q[k],q[k+1]]);const back=q[1]===i;if(back)m.reverse();out.push(...m);i=back?q[0]:q[1];out.push([n[i*2],n[i*2+1]])}
 out.push([x,z]);return out.reverse()
}
