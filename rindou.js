// 林道・農道の見た目。砂利と土のわだち、真ん中の草、ふちは草にとけこむ。地図の道のうち r.rn が付いた物（1舗装 2砂利）。作るのは tools/ken/rindou.mjs
import * as T from 'three';import {mobile} from './tex.js'
let tx;export function jari(){if(tx)return tx;const W=mobile?128:256,H=W*2,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),im=g.createImageData(W,H),d=im.data
 let s=9;const rnd=()=>(s=s*16807%2147483647)/2147483647,N=n=>{const a=Array.from({length:n*n*2},rnd);return(x,y)=>{x*=n;y*=n*2;const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,q=(p,r)=>a[((r%(2*n)+2*n)%(2*n))*n+(p%n+n)%n],e=u*u*(3-2*u),f=v*v*(3-2*v);return(q(i,j)*(1-e)+q(i+1,j)*e)*(1-f)+(q(i,j+1)*(1-e)+q(i+1,j+1)*e)*f}},A=N(5),B=N(14),C=N(46),ex=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
 // 横＝道の幅、縦＝進む向き
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5)/W,v=(y+.5)/H/1,a=A(u,v),b=B(u,v),e=C(u,v),r=rnd(),o=Math.abs(u-.5)*2,wa=Math.exp(-(((o-.46)/.17)**2)),gr=Math.max(ex(.30,.04,o+(b-.5)*.34)*ex(.3,.6,a*.5+b*.6),ex(.74,.96,o+(b-.5)*.3)),st=r>.93?.16:r<.08?-.13:0
  let R=.43+wa*.065+(e-.5)*.17+(b-.5)*.10+st,G=R*.955,Bl=R*.86;const k=.62+e*.5+(r-.5)*.25;R+=(.29*k-R)*gr;G+=(.36*k-G)*gr;Bl+=(.17*k-Bl)*gr
  const i=(y*W+x)*4;d[i]=R*255;d[i+1]=G*255;d[i+2]=Bl*255;d[i+3]=255*ex(1,.80,o+(b-.5)*.22)}
 g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapT=T.ClampToEdgeWrapping;t.wrapS=T.RepeatWrapping;t.anisotropy=mobile?4:16;
 // 帯の座標は 横＝進む向き、縦＝幅 なので90度回す
 t.matrixAutoUpdate=false;t.matrix.set(0,1,0,1/2,0,0,0,0,1);t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.RepeatWrapping;return tx=t}
// 林道の上の木・駐車・柱をどける
export function yoke(S,c){for(const k of['tr','park','slots','pole','lamp','vend'])if(c[k]?.length)c[k]=c[k].filter(q=>!S.rg.at(q[0],q[1]).some(s=>s.r.rn&&S.near(s,q[0],q[1])[0]<s.r.w/2+(k==='tr'?1.1:.5)));return c}
