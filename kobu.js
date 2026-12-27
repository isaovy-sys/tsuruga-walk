// 橋の面より上に地面が出ている所を削る。元の標高は10mおきなので、海ぎわや谷の橋の途中に山が食いこみ、道がふさがっていた
export function kobu(h,NX,NZ,roads,nodes,X0,Z0,H){let n=0;const G=new Map(),ky=(x,z)=>Math.floor(x/40)*7919+Math.floor(z/40);
 // 橋でない道。その下の地面は動かさない
 const grid=()=>{for(const r of roads){if(r.t||r.b||r.ry||r.c>6)continue;for(let i=1;i<r.i.length;i++){const a=nodes[r.i[i-1]],b=nodes[r.i[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(l/20)||1,s=[a,b,r.w/2+3];let o;for(let k=0;k<=m;k++){const q=ky(a[0]+(b[0]-a[0])*k/m,a[1]+(b[1]-a[1])*k/m);if(q!==o){(G.get(q)||G.set(q,[]).get(q)).push(s);o=q}}}}};let gd=0;
 const onR=(x,z)=>{if(!gd){gd=1;grid()}for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const[p,q,m]of G.get(ky(x+a*40,z+b*40))||[]){const u=q[0]-p[0],v=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[1])*v)/(u*u+v*v||1)));if(Math.hypot(x-p[0]-u*t,z-p[1]-v*t)<m)return true}return false};
 for(const r of roads){if(!r.b||r.t||r.ry||r.c>6||r.nuki||r.fly)continue;const p=r.i.map(i=>nodes[i]),S=[0];for(let i=1;i<p.length;i++)S.push(S[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=S.at(-1);if(L<8)continue;const y0=H(...p[0]),y1=H(...p.at(-1)),W=r.w/2+5,R=W+9;
  // 先に、出っぱりがある橋かを見る
  let up=0;for(let i=1;i<p.length;i++)for(let k=0,m=Math.ceil((S[i]-S[i-1])/4)||1;k<=m;k++){const s=S[i-1]+(S[i]-S[i-1])*k/m;if(s<3||s>L-3)continue;up=Math.max(up,H(p[i-1][0]+(p[i][0]-p[i-1][0])*k/m,p[i-1][1]+(p[i][1]-p[i-1][1])*k/m)-(y0+(y1-y0)*s/L))}if(up<.12||up>12)continue;n++;
  const best=new Map();for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=S[i]-S[i-1]||1e-6,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;for(let z=Math.max(0,Math.ceil((Math.min(a[1],b[1])-R-Z0)/10));z<=Math.min(NZ-1,(Math.max(a[1],b[1])+R-Z0)/10);z++)for(let x=Math.max(0,Math.ceil((Math.min(a[0],b[0])-R-X0)/10));x<=Math.min(NX-1,(Math.max(a[0],b[0])+R-X0)/10);x++){const X=x*10+X0-a[0],Z=z*10+Z0-a[1],t=X*u+Z*v,c=Math.max(0,Math.min(l,t)),q=Math.hypot(X-u*c,Z-v*c);if(q>R)continue;const s=S[i-1]+c,e=Math.min(s,L-s),y=y0+(y1-y0)*s/L-Math.min(.9,e*.06)+Math.max(0,q-W)*.9,k=z*NX+x,o=best.get(k);if(!o||q<o[0])best.set(k,[q,y])}}
  for(const[k,[,y]]of best){const v=Math.round(y*100);if(h[k]>v&&!onR(k%NX*10+X0,Math.floor(k/NX)*10+Z0))h[k]=v}}
 return n}
