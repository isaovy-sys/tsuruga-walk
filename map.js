// 地図画面：2本指・ホイール・ボタンで拡大、指で移動。近づくと建物の形と道の名前、お店の名前が出る
import {mai,mise,chunk} from './mai.js';import {which} from './chain.js';import {currentChunk} from './tenants.js';import {KIND} from './store.js';import {chizu} from './chizu.js';import {paint as kaku,hit,namaeLoad,dai as DAI} from './namae.js';import {machi} from './mai.js';import {zentai} from './zentai.js';
const $=s=>document.getElementById(s),cl=(v,a,b)=>v<a?a:v>b?b:v;
const CC=['#c2410c','#c2410c','#86308f','#c81e1e','#8a5a1c','#1d4f8f','#b0301a','#6b4423','#b45309','#0f7a4d','#a8557a','#5b5f97','#5b5f97','#4a6272','#1a6fa8','#4a6272'];
export function mapView({S,D,P,C,X0,Z0,X1,Z1,MS,img,guide,found,fast}){
 const c=$('big'),box=$('mapBox'),info=$('mapInfo'),g=c.getContext('2d'),me=()=>P.car?C:P;
 let cx=0,cz=0,s=0,fit=0,w=0,h=0,pick=null,queued=false,kinds=null,shown=false;
 (mai.home?fetch('stores.json').then(r=>r.ok?r.json():[]):Promise.resolve(mise.d?.st||[])).then(l=>{kinds=new Map(l.map(q=>[q[0]+','+q[1]+','+q[4],q[2]]));if(shown)ask()}).catch(()=>{});
 // 近づいた時だけ、その区画の建物とお店を読む
 const cells=new Map();function cell(i){let e=cells.get(i);if(e){cells.delete(i);cells.set(i,e);return e.d}e={d:null};cells.set(i,e);if(cells.size>24)cells.delete(cells.keys().next().value);
  fetch(`${mai.base}c/${i}.json`).then(r=>r.json()).then(d=>mai.home?currentChunk(d):chunk(d,which,i)).then(d=>{const b=new Path2D();for(const[p,,ty]of d.b){if(ty===7)continue;b.moveTo(p[0]/10,p[1]/10);for(let k=2;k<p.length;k+=2)b.lineTo(p[k]/10,p[k+1]/10);b.closePath()}const seen=new Set();e.d={b,sg:d.sg.filter(q=>{if(!q[0])return false;const k=q[0]+Math.round(q[1]/12)+','+Math.round(q[2]/12);return !seen.has(k)&&seen.add(k)})};if(shown)ask()}).catch(()=>cells.delete(i));return null}
 const roads=S.roads.map(r=>{let a=1e9,b=1e9,x=-1e9,z=-1e9,l=0;r.p.forEach((q,i)=>{a=Math.min(a,q[0]);b=Math.min(b,q[1]);x=Math.max(x,q[0]);z=Math.max(z,q[1]);if(i)l+=Math.hypot(q[0]-r.p[i-1][0],q[1]-r.p[i-1][1])});return{r,a,b,x,z,l}}).sort((p,q)=>q.r.c-p.r.c);
 namaeLoad().then(()=>{if(shown)ask()});
 const X=x=>w/2+(x-cx)*s,Z=z=>h/2+(z-cz)*s,ask=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}};
 const full=()=>W.on&&box.classList.contains('full');
 function keep(){if(full()){const[a,b,c,d]=W.gx();s=cl(s,Math.min(w/(c-a),h/(d-b))*.95,9);cx=cl(cx,a,c);cz=cl(cz,b,d);return}s=cl(s,mini(),9);if(Q.on){const[a,b,c,d]=Q.gx(),m=YO/2/s;cx=(w-YO)/s>=c-a?(a+c)/2+m:cl(cx,a,c);cz=h/s>=d-b?(b+d)/2:cl(cz,b,d)}else{cx=cl(cx,X0,X1);cz=cl(cz,Z0,Z1)}}
 // いちばん縮めた時の大きさ：この版に入っている町が全部入る
 const YO=150;function mini(){if(!Q.on)return fit*.8;const[a,b,c,d]=Q.gx();return Math.min(fit*.8,(w-YO)/(c-a)*.98,h/(d-b)*.96)}
 function size(){const W=c.clientWidth*2,HH=c.clientHeight*2;if(!W)return false;if(W!==w||HH!==h){w=c.width=W;h=c.height=HH}fit=Math.min(w/(X1-X0),h/(Z1-Z0));return true}
 const text=(t,x,y,z,col,al='center')=>{g.font=`700 ${z}px "Hiragino Sans","Noto Sans JP","Yu Gothic UI",sans-serif`;g.textAlign=al;g.textBaseline='middle';g.lineWidth=6;g.lineJoin='round';g.strokeStyle='#ffffffe8';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y);return g.measureText(t).width};
 function draw(){if(!size())return;keep();const x0=cx-w/2/s,x1=cx+w/2/s,z0=cz-h/2/s,z1=cz+h/2/s,near=s>1.15;g.setTransform(1,0,0,1,0,0);g.fillStyle='#e9ebe4';g.fillRect(0,0,w,h);const wide=full();if(wide){g.imageSmoothingEnabled=true;if(near)g.globalAlpha=.55;W.base(g,x0,x1,z0,z1,s,X,Z);g.globalAlpha=1}else if(Q.on){g.imageSmoothingEnabled=true;if(near)g.globalAlpha=.55;Q.base(g,x0,x1,z0,z1,s,X,Z);g.globalAlpha=1;Q.usuku(g,s,X,Z)}
  g.save();g.translate(w/2-cx*s,h/2-cz*s);g.scale(s,s);g.imageSmoothingEnabled=true;
  if(!near){if(wide?s>.2:!Q.on||s>.12)g.drawImage(img(),X0,Z0,X1-X0,Z1-Z0)}
  else{
   g.save();g.globalAlpha=.4;g.drawImage(img(),X0,Z0,X1-X0,Z1-Z0);g.restore();
   g.fillStyle='#8fc0e6';for(const q of S.water){if(q.bx[2]<x0||q.bx[0]>x1||q.bx[3]<z0||q.bx[1]>z1)continue;g.beginPath();q.p.forEach(e=>g.lineTo(e[0],e[1]));g.fill()}
   g.lineCap=g.lineJoin='round';const vis=roads.filter(q=>q.x>x0&&q.a<x1&&q.z>z0&&q.b<z1);
   for(const pass of[0,1])for(const{r}of vis){g.strokeStyle=pass?(r.m?'#5fae7d':r.c<=1?'#ffcf5c':r.c<=3?'#fff0a8':r.rn===2?'#efe6d2':'#fff'):r.rn?'#c0b89f':'#a9aca4';g.lineWidth=r.w+(pass?0:1.6);g.beginPath();r.p.forEach(q=>g.lineTo(q[0],q[1]));if(r.t&&r.c<=5){g.save();g.lineCap='butt';if(pass){g.strokeStyle='rgba(255,255,255,.82)';g.lineWidth=Math.max(3,r.w-1)}else{g.setLineDash([16,11]);g.strokeStyle='#6f7680';g.lineWidth=r.w+8}g.stroke();g.restore()}else g.stroke()}
   g.fillStyle='#d3cfc4';g.strokeStyle='#a7a294';g.lineWidth=1.6/s;for(const[,d]of see(x0,x1,z0,z1))if(d){g.fill(d.b);g.stroke(d.b)}
   for(const r of S.rails){g.setLineDash(r.f===2?[14,14]:[]);g.beginPath();r.p.forEach(q=>g.lineTo(q[0],q[1]));g.lineWidth=r.k===2?6:2.4;g.strokeStyle=r.k===2?'#2c62b5':r.k?'#555':'#d06a3a';g.stroke()}g.setLineDash([]);
  }
  g.restore();const used=[];const room=(x,y,W,HH)=>{if(used.some(q=>Math.abs(q[0]-x)<(q[2]+W)/2&&Math.abs(q[1]-y)<(q[3]+HH)/2))return false;used.push([x,y,W,HH]);return true};
  const F=me();used.push([X(F.x),Z(F.z),50,50]);
  const HERE=machi.at(F.x,F.z)?.n,chip=HERE?'いまここ　'+HERE:'いまここ',fx=X(F.x),fy=Z(F.z)-50;g.font='700 24px "Hiragino Sans","Noto Sans JP","Yu Gothic UI",sans-serif';const CW=g.measureText(chip).width+28;used.push([fx,fy,CW+8,46]);
  const onaji=(n,x,z,k)=>k===0?false:s>2.1&&near&&(k===5||k===13)||!wide&&D.pl.some(p=>p[0]===n||Math.abs(p[1]-x)<45&&Math.abs(p[2]-z)<45),NB=wide?[x0,x1,z0,z1]:[Math.max(x0,X0),Math.min(x1,X1),Math.max(z0,Z0),Math.min(z1,Z1)];// 代表する名所は大きく星の印、そのほかは小さい丸
  const PR=p=>DAI(p)?s<.075?8:s<.3?13:20:s<.075?0:s<.3?5:11;if(!wide)D.pl.forEach((p,i)=>{if(guide().visible(p))used.push([X(p[1]),Z(p[2]),PR(p,i)*2,PR(p,i)*2])});
  kaku(g,X,Z,s,w,h,NB,room,text,onaji,2);
  if(!wide&&Q.on)Q.marks(g,X,Z,s,w,h,room,text);if(wide){W.marks(g,X,Z,s,w,h,room,text)}else for(const big of[1,0])D.pl.forEach((p,i)=>{if(!guide().visible(p)||DAI(p,i)!==!!big||s<.03)return;const x=X(p[1]),y=Z(p[2]),R=PR(p,i);if(!R||x<-40||y<-40||x>w+40||y>h+40)return;g.fillStyle=found[p[0]]?'#e0a400':'#d2322a';g.strokeStyle='#fff';g.lineWidth=big?5:3;g.beginPath();g.arc(x,y,R,0,7);g.stroke();g.fill();if(big&&R>9){g.fillStyle='#fff';g.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,q=R*(k%2?.3:.72);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}const F=big?s<.3?22:28:20;if((big?s>.13:s>.55)&&room(x,y+R+F*.75,p[0].length*F+6,F+6))text(p[0],x,y+R+F*.75,F,big?'#a31212':'#8a3a30')});
  // 町名・駅・大きな施設 → 道の名前 → そのほかの施設。番号の印がある名所とは重ねない
  kaku(g,X,Z,s,w,h,NB,room,text,onaji,0);
  if(s>.42){const done=new Map();for(const{r,a,b,x,z,l}of roads){if(!r.n||x<x0||a>x1||z<z0||b>z1||l*s<150||r.c>(s>1.6?7:s>.8?4:2))continue;const q=r.p[r.p.length>>1],px=X(q[0]),py=Z(q[1]);if(px<60||py<20||px>w-60||py>h-20)continue;const o=done.get(r.n);if(o&&o.some(e=>Math.hypot(e[0]-px,e[1]-py)<520))continue;if(!room(px,py,r.n.length*21,30))continue;(o||done.set(r.n,[]).get(r.n)).push([px,py]);text(r.n,px,py,20,'#5b4a12')}}
  kaku(g,X,Z,s,w,h,NB,room,text,onaji,1);
  if(s>2.1)for(const[,d]of see(x0,x1,z0,z1))if(d)for(const q of d.sg){const x=X(q[1]),y=Z(q[2]);if(x<0||y<0||x>w||y>h)continue;const k=kinds?.get(q[1]+','+q[2]+','+q[8]);g.fillStyle=k===undefined?'#6b7280':CC[k];g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,8,0,7);g.stroke();g.fill();if(room(x,y-22,q[0].length*20,26))text(q[0],x,y-22,20,k===undefined?'#4b5563':CC[k])}
  guide().paint(g,X,Z);
  if(pick&&!wide){const x=X(pick[1]),y=Z(pick[2]);g.fillStyle='#0f7a4d';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-34,y-36,x-20,y-64,x,y-64);g.bezierCurveTo(x+20,y-64,x+34,y-36,x,y);g.stroke();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y-42,8,0,7);g.fill()}
  g.save();g.translate(X(F.x),Z(F.z));g.rotate(-(P.car?C.yaw:P.yaw));g.fillStyle='#124a9c';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(0,-24);g.lineTo(16,18);g.lineTo(0,9);g.lineTo(-16,18);g.closePath();g.stroke();g.fill();g.restore();
  g.fillStyle='#124a9c';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.roundRect(fx-CW/2,fy-19,CW,38,10);g.stroke();g.fill();g.fillStyle='#fff';g.font='700 24px "Hiragino Sans","Noto Sans JP","Yu Gothic UI",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(chip,fx,fy+1);
  const m=[20000,10000,5000,2000,1000,500,200,100,50,20].find(v=>v*s<w*.26)||10,L=m*s;g.fillStyle='#ffffffd8';g.fillRect(10,h-50,L+28,42);g.strokeStyle='#22344e';g.lineWidth=4;g.beginPath();g.moveTo(24,h-26);g.lineTo(24,h-18);g.lineTo(24+L,h-18);g.lineTo(24+L,h-26);g.stroke();g.font='700 18px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#22344e';g.fillText(m>=1000?m/1000+'km':m+'m',24+L/2,h-36)}
 function see(x0,x1,z0,z1){const o=[];for(let i=Math.max(0,Math.floor((x0-X0)/400));i<=Math.min(15,Math.floor((x1-X0)/400));i++)for(let j=Math.max(0,Math.floor((z0-Z0)/400));j<=Math.min(16,Math.floor((z1-Z0)/400));j++)o.push([i*17+j,cell(i*17+j)]);return o}
 function zoom(k,px=w/2,py=h/2){const x=cx+(px-w/2)/s,z=cz+(py-h/2)/s;s=cl(s*k,full()?.012:mini(),9);cx=x-(px-w/2)/s;cz=z-(py-h/2)/s;ask()}
 function all(){size();if(full()){const[a,b,c,d]=W.gx();cx=(a+c)/2;cz=(b+d)/2;s=.001;ask();return}if(Q.on){const[a,b,c,d]=Q.gx();s=mini();cx=(a+c)/2+YO/2/s;cz=(b+d)/2;ask();return}s=fit;cx=(X0+X1)/2;cz=(Z0+Z1)/2;ask()}
 function here(){const F=me();cx=F.x;cz=F.z;s=Math.max(s,2.4);ask()}
 const far=p=>{const F=me(),d=Math.hypot(p[1]-F.x,p[2]-F.z);return d>999?(d/1000).toFixed(1)+'km先':Math.round(d/10)*10+'m先'};
 function choose(p,sub,iku){pick=p;info.hidden=!p;info.iku=iku||null;info.querySelector('button').textContent=iku?'ここへ移動':'解除';if(p){info.querySelector('b').textContent=p[0];info.querySelector('small').textContent=sub||''}ask()}
 // 選ぶとすぐ案内の目的地になる（地図は閉じない）。同じ所をもう一度押すと解除
 function off(){guide().reset();choose(null)}
 function pin(p,sub){if(guide().go(D.pl.includes(p)?D.pl.indexOf(p):p,false,true))choose(p,sub+'　案内中（もう一度押すと解除）');else choose(null)}
 const Q=zentai({ask,found});
 const W=chizu({box,found,guide,ask,far:p=>far(p),me,fast:p=>fast(p),go:p=>{if(!p){choose(null);return}const i=D.pl.findIndex(q=>q[0]===p[0]&&Math.hypot(q[1]-p[1],q[2]-p[2])<80);if(guide().go(i>=0?i:p,false,true)){choose(p,far(p)+'　ナビ中（もう一度選ぶと終わり）');W.say(p[0]+' へナビを始めました')}else W.say('そこまでの道が見つかりません')}});
 // その範囲がちょうど入る大きさにする（左の一覧の幅をよける）
 W.view=(a,b,c,d)=>{size();const P=500,W2=w-P;s=cl(Math.min((W2-260)/Math.max(900,c-a),(h-330)/Math.max(900,d-b)),.03,1.1);cx=(a+c)/2-P/2/s;cz=(b+d)/2+20/s;keep();ask()};W.css=(x,z)=>[X(x)/2,Z(z)/2];
 function tap(px,py){const x=cx+(px-w/2)/s,z=cz+(py-h/2)/s;if(full()){let q0=null,m=44/s;if(s>2.1)for(const[,d]of see(x,x,z,z))if(d)for(const q of d.sg){const e=Math.hypot(q[1]-x,q[2]-z);if(e<m){m=e;const k=kinds?.get(q[1]+','+q[2]+','+q[8]);q0=[q[0],q[1]+q[3]*2.5,q[2]+q[4]*2.5,k===undefined?'建物':KIND[k][0]]}}if(!q0){const e=hit(px,py);if(e&&e[1]>X0+60&&e[1]<X1-60&&e[2]>Z0+60&&e[2]<Z1-60)q0=e}W.tap(px,py,q0,X,Z);return}
  // ほかの町の名所は、一気に移動。地域の名前は、そこへ近づく
  if(Q.on){const e=Q.hit(px,py);if(e?.p){const p=e.p,t=[p.n,p.x,p.z];if(pick&&pick[1]===p.x&&pick[2]===p.z)return choose(null);return choose(t,p.r+'　'+far(t),()=>fast({n:p.n,x:p.tx,z:p.tz,m:p.id}))}if(e?.r){cx=e.r.x;cz=e.r.z;s=.1;ask();return}if(s<.03)return;if(info.iku&&Q.soto(x,z))return choose(null)}if(pick&&Math.hypot(X(pick[1])-px,Z(pick[2])-py)<34)return off();let b=null,m=44/s,sub='';
  for(const p of D.pl){if(!guide().visible(p))continue;const d=Math.hypot(p[1]-x,p[2]-z);if(d<m){m=d;b=p;sub=p[3]+'　'+far(p)}}
  if(!b&&s>2.1)for(const[,d]of see(x,x,z,z))if(d)for(const q of d.sg){const e=Math.hypot(q[1]-x,q[2]-z);if(e<m){m=e;b=[q[0],q[1]+q[3]*2.5,q[2]+q[4]*2.5];const k=kinds?.get(q[1]+','+q[2]+','+q[8]);sub=(k===undefined?'建物':KIND[k][0])+'　'+far(b)}}
  if(!b){const e=hit(px,py);if(e&&e[1]>X0+60&&e[1]<X1-60&&e[2]>Z0+60&&e[2]<Z1-60){b=e.slice(0,3);sub=e[3]+'　'+far(b)}}
  if(pick&&(b?b[1]===pick[1]&&b[2]===pick[2]:Math.hypot(X(pick[1])-px,Z(pick[2])-32-py)<48))return off();
  if(!b){if(x<X0+60||x>X1-60||z<Z0+60||z>Z1-60)return;let n='',q=60;for(const e of D.named){const d=Math.hypot(e[1]-x,e[2]-z);if(d<q){q=d;n=e[0]}}b=[n?n+' 付近':'選んだ場所',x,z];sub=far(b)}pin(b,sub)}
 // 指の操作
 const pt=new Map();let moved=0,lastTap=0,lx=0,ly=0;const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*2,(e.clientY-r.top)*2]};
 c.addEventListener('mousemove',e=>{if(full()&&!document.body.classList.contains('pad')){const q=at(e);W.hover=[q[0]/2,q[1]/2];ask()}});
 c.addEventListener('pointerdown',e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch{}if(!pt.size)moved=0;pt.set(e.pointerId,at(e));if(pt.size>1)moved=99});
 c.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const n=at(e);if(pt.size===1){moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved>14){cx-=(n[0]-o[0])/s;cz-=(n[1]-o[1])/s;ask()}}else if(pt.size===2){const q=[...pt].find(([i])=>i!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1])||1,b=Math.hypot(n[0]-q[0],n[1]-q[1])||1;cx-=(n[0]-o[0])/2/s;cz-=(n[1]-o[1])/2/s;zoom(b/a,(n[0]+q[0])/2,(n[1]+q[1])/2)}pt.set(e.pointerId,n)});
 c.addEventListener('pointerup',e=>{const n=at(e);if(pt.delete(e.pointerId)&&!pt.size&&moved<=14){const t=performance.now();if(t-lastTap<320&&Math.hypot(n[0]-lx,n[1]-ly)<60){lastTap=0;zoom(2,...n)}else{lastTap=t;lx=n[0];ly=n[1];tap(...n)}}});
 c.addEventListener('pointercancel',e=>pt.delete(e.pointerId));c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),...at(e))},{passive:false});
 $('mapIn').onclick=()=>zoom(1.8);$('mapOut').onclick=()=>zoom(1/1.8);$('mapHere').onclick=here;$('mapAll').onclick=all;
 const wide=v=>{box.classList.toggle('full',v);$('mapFull').textContent=v?(W.on?'とじる':'小さく'):'大きく';if(W.on){if(v)W.open();else W.close()}ask()};$('mapFull').onclick=()=>wide(!box.classList.contains('full'));
 info.querySelector('button').onclick=()=>info.iku?info.iku():off();
 new ResizeObserver(()=>{if(shown)ask()}).observe(c);
 return{open(){shown=true;pt.clear();{const p=guide().target;choose(p||null,p?far(p)+'　案内中（もう一度押すと解除）':'')}if(!size())return;if(!s)s=Math.max(fit,.62);const F=me();cx=F.x;cz=F.z;draw()},focus(){const F=me();cx=F.x;cz=F.z;s=Math.max(s,.62);ask()},close(){shown=false;wide(false);pt.clear();cells.clear()},redraw(){if(pick&&!guide().target&&!info.iku)choose(null);if(shown)ask()},pan(a,b){cx+=a/s;cz+=b/s;ask()},center(){tap(w/2,h/2)},point(x,y){tap(x*2,y*2)},zoomAt(k,x,y){zoom(k,x*2,y*2)},get view(){return{cx,cz,s,fit,pick,zen:Q.on}},W,esc:()=>full()&&W.esc(),step(x,y,cur){const p=W.step(x,y,cur,X,Z);if(!p)return null;let q=W.css(p.x,p.z);const a=q[0]-cl(q[0],290,w/2-60),b=q[1]-cl(q[1],60,h/2-120);if(a||b){cx+=a*2/s;cz+=b*2/s;keep();q=W.css(p.x,p.z)}W.hover=q;ask();return q},hover(x,y){W.hover=[x,y];ask()},zoom,tap,here,all}}
