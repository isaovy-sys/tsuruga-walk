// 大きい地図（PC版）。左に地域の一覧、右に県全体がつながった地図。
// 地域を選ぶとその地域の名所だけを出し、名所を選ぶと「ナビ」か「ファストトラベル」を選べる
import {mai} from './mai.js'
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),FONT='"Yu Gothic UI","Noto Sans JP",sans-serif'
const CSS=`#chiiki,#erabu,#shirase{display:none}#mapBox.full.zu #chiiki{display:flex}#chiiki{position:absolute;left:0;top:0;bottom:0;width:250px;flex-direction:column;background:linear-gradient(90deg,#0a1420f5 80%,#0a1420d8);padding:18px 0 10px;overflow-y:auto;scrollbar-width:thin}#chiiki h2{margin:0 0 8px 24px;font:600 22px/1.2 "Yu Mincho","Hiragino Mincho ProN",serif;color:#fff}#chiiki button{all:unset;box-sizing:border-box;display:flex;align-items:baseline;justify-content:space-between;padding:min(.62vh,8px) 18px min(.62vh,8px) 20px;border-left:4px solid #0000;font:600 17px/1.35 ${FONT};color:#ffffffd0;cursor:pointer}#chiiki button small{font:500 12px/1 ${FONT};color:#ffffff80}#chiiki button.now{color:#fff;border-left-color:#e8402c}#chiiki button:hover,#chiiki button:focus{color:#fff;background:linear-gradient(90deg,#ffffff38,#ffffff08)}
#mapBox.zu.full #erabu.on{display:block}#erabu{position:absolute;width:300px;background:#0a1420f7;border-radius:4px;box-shadow:0 10px 34px #0009;padding:14px 0 8px;z-index:3}#erabu b{display:block;font:700 19px/1.3 ${FONT};color:#fff;margin:0 18px}#erabu small{display:block;font:500 13px/1.5 ${FONT};color:#ffffffb8;margin:3px 18px 9px}#erabu button{all:unset;box-sizing:border-box;display:block;width:100%;padding:9px 18px 9px 16px;border-left:4px solid #0000;font:600 18px/1.3 ${FONT};color:#ffffffd8;cursor:pointer}#erabu button:hover,#erabu button:focus{color:#fff;border-left-color:#e8402c;background:linear-gradient(90deg,#ffffff38,#ffffff08)}
#mapBox.zu.full #shirase.on{display:block}#shirase{position:absolute;left:calc(50% + 125px);top:18px;transform:translateX(-50%);background:#0a1420f2;color:#fff;font:600 16px/1.4 ${FONT};padding:9px 20px;border-radius:4px}#mapBox.full.zu #mapInfo{left:266px;right:auto;max-width:min(620px,60vw)}body.pad #mapBox.full.zu.list #mapCross{display:none}body.zu :is(#tooku,#tookuMsg,#towns,#bs,#cnt,#meishoH,#categories,#findPlace,#pl){display:none!important}`
export function chizu({box,found,guide,ask,go,fast,far,me}){
 const W={on:false,mode:'map',region:null,hover:null,at:null};if(!window.fukuiPC)return W
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st)
 const el=(t,i)=>{const e=document.createElement(t);e.id=i;box.append(e);return e},side=el('nav','chiiki'),pop=el('div','erabu'),msg=el('div','shirase')
 let B=null,A=null,all=null,regs=[],spot=null,mt=0;const img=new Map(),[I,J]=mai.id.split('_').map(Number)
 const load=async()=>{const[a,b]=await Promise.all(['ken/zu/all.json','ken/basho.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()})));A=a
  B=b.map(p=>{const[i,j]=p[2].split('_').map(Number);return{n:p[0],r:p[1],id:p[2],tx:p[3],tz:p[4],k:p[5],x:p[3]+(i-I)*4800,z:p[4]+(j-J)*5200,1:0}});regs=[...new Set(B.map(p=>p.r))]
  all=new Image();all.src='ken/zu/all.jpg';all.onload=()=>ask();W.on=true;box.classList.add('zu');document.body.classList.add('zu');const h=document.createElement('h2');h.textContent='地域';side.append(h)
  for(const r of regs){const e=document.createElement('button');e.dataset.r=r;e.append(r,document.createElement('small'));e.onclick=()=>pick(r);side.append(e)}ask()}
 load().catch(()=>{})
 const count=()=>{for(const e of side.querySelectorAll('button')){const l=B.filter(p=>p.r===e.dataset.r);e.lastChild.textContent=l.filter(p=>found[p.n]).length+' / '+l.length;e.classList.toggle('now',e.dataset.r===W.region)}}
 const btns=()=>[...(W.mode==='list'?side:pop).querySelectorAll('button')]
 const set=m=>{W.mode=m;box.classList.toggle('list',m==='list');pop.classList.toggle('on',m==='pop')}
 const say=t=>{msg.textContent=t;msg.classList.add('on');clearTimeout(mt);mt=setTimeout(()=>msg.classList.remove('on'),2600)};W.say=say
 W.gx=()=>[(A.i0-I)*4800-1400,(A.j0-J)*5200-4400,(A.i1-I)*4800+3400,(A.j1-J)*5200+800]
 // 開いた時：今いる地域に合わせ、一覧から選べるようにする
 W.open=()=>{const F=me();let b=null,m=1e18;for(const p of B){const d=Math.hypot(p.x-F.x,p.z-F.z);if(d<m){m=d;b=p}}W.region=b?.r;W.hover=null;count();list()}
 const list=()=>{set('list');const e=btns().find(e=>e.dataset.r===W.region)||btns()[0];e?.focus({preventScroll:true});e?.scrollIntoView({block:'nearest'});ask()};W.list=list
 W.close=()=>{set('map');W.hover=null;msg.classList.remove('on')}
 // 地域を選んだ：その地域の名所がちょうど入る広さへ
 function pick(r){W.region=r;count();const l=B.filter(p=>p.r===r),xs=l.map(p=>p.x).sort((a,b)=>a-b),zs=l.map(p=>p.z).sort((a,b)=>a-b);document.activeElement?.blur?.();set('map');W.view(xs[0],zs[0],xs.at(-1),zs.at(-1));const p=l[0];W.at=W.css(p.x,p.z);W.hover=W.at;ask()}
 // 県全体の絵。遠い時は1枚の絵、近い時は町ごとの絵
 W.base=(g,x0,x1,z0,z1,s,X,Z)=>{g.fillStyle='#dfe5da';g.fillRect(0,0,g.canvas.width,g.canvas.height);const[a,b,c,d]=W.gx();if(all.complete&&all.naturalWidth)g.drawImage(all,X(a),Z(b),(c-a)*s,(d-b)*s)
  if(s<.075)return;for(let i=Math.floor((x0+1400)/4800);i<=Math.floor((x1+1400)/4800);i++)for(let j=Math.floor((z0+4400)/5200);j<=Math.floor((z1+4400)/5200);j++){const id=(I+i)+'_'+(J+j);if(!mai.list.has(id))continue;let m=img.get(id);if(!m){m=new Image();m.src='ken/zu/'+id+'.jpg';m.onload=()=>ask();img.set(id,m);if(img.size>90)img.delete(img.keys().next().value)}if(m.complete&&m.naturalWidth)g.drawImage(m,X(i*4800-1400),Z(j*5200-4400),4800*s+.6,5200*s+.6)}}
 W.marks=(g,X,Z,s,w,h,room,text)=>{
  if(s<.26)for(const r of regs){if(r===W.region)continue;const l=B.filter(p=>p.r===r&&p.k===1),q=l.length?l:B.filter(p=>p.r===r),x=X(q.reduce((a,p)=>a+p.x,0)/q.length),y=Z(q.reduce((a,p)=>a+p.z,0)/q.length);if(x>0&&y>0&&x<w&&y<h&&room(x,y,r.length*30,38))text(r,x,y,28,'#4d5a66')}
  const l=B.filter(p=>p.r===W.region),t=guide().target;let near=null,m=46;if(W.hover)for(const p of l){const d=Math.hypot(X(p.x)-W.hover[0]*2,Z(p.z)-W.hover[1]*2);if(d<m){m=d;near=p}}spot=near
  for(const p of l){const x=X(p.x),y=Z(p.z);if(x<-40||y<-40||x>w+40||y>h+40)continue;p.on=true;room(x,y,26,26);const ok=found[p.n];g.fillStyle=ok?'#e0a400':'#d2322a';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(x,y,p===near?18:p.k?17:9,0,7);g.stroke();g.fill();if(p.k){const R=p===near?18:17;g.fillStyle='#fff';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=R*(i%2?.3:.72);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}if(p===near){g.strokeStyle='#0a1420';g.lineWidth=4;g.beginPath();g.arc(x,y,25,0,7);g.stroke()}}
  if(near)room(X(near.x),Z(near.z)+46,near.n.length*32,46);for(const p of[...l].sort((a,b)=>b.k-a.k)){const x=X(p.x),y=Z(p.z);if(p===near||x<0||y<0||x>w||y>h)continue;const F=p.k?28:21;if(room(x,y+(p.k?36:26),p.n.length*F,F+6))text(p.n,x,y+(p.k?36:26),F,found[p.n]?'#7a5600':p.k?'#a31212':'#8a3a30')}
  if(near){const x=X(near.x),y=Z(near.z)+48;g.font=`700 32px ${FONT}`;const L=g.measureText(near.n).width+36;g.fillStyle='#0a1420f0';g.fillRect(x-L/2,y-25,L,50);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(near.n,x,y+1)}
  if(t){const x=X(t[1]),y=Z(t[2]);g.strokeStyle='#0a6fd6';g.lineWidth=6;g.beginPath();g.arc(x,y,24,0,7);g.stroke()}}
 W.same=(a,b)=>a&&b&&a[0]===b[0]&&Math.hypot(a[1]-b[1],a[2]-b[2])<60
 // 押した所：ナビ中ならまず終える。同じ目的地ならそれで終わり、別の名所なら選び直す
 W.tap=(px,py,shop,X,Z)=>{if(W.mode==='pop'){set('map');return}let b=null,m=46;for(const p of B){if(p.r!==W.region)continue;const d=Math.hypot(X(p.x)-px,Z(p.z)-py);if(d<m){m=d;b=p}}if(!b&&shop)b={n:shop[0],x:shop[1],z:shop[2],id:mai.id,tx:shop[1],tz:shop[2],sub:shop[3]}
  set('map');const t=guide().target,to=b&&[b.n,b.x,b.z];if(t){guide().reset();go(null);say(t[0]+' へのナビを終わりました');if(W.same(t,to)){ask();return}}if(!b){ask();return}choice(b,X(b.x)/2,Z(b.z)/2)}
 function choice(p,x,y){const to=[p.n,p.x,p.z],bt=(t,f)=>{const e=document.createElement('button');e.textContent=t;e.onclick=f;return e},h=document.createElement('b'),s=document.createElement('small');h.textContent=p.n;s.textContent=(p.sub||p.r||'')+'　'+far(to)+(found[p.n]?'　訪問ずみ':'')
  pop.replaceChildren(h,s,bt('ナビ',()=>{set('map');go(to)}),bt('ファストトラベル',()=>{set('map');fast({n:p.n,x:p.tx,z:p.tz,m:p.id})}),bt('やめる',()=>{set('map');ask()}));set('pop')
  const w=box.clientWidth,hh=box.clientHeight,H=pop.offsetHeight;pop.style.left=(x+330>w?Math.max(258,x-324):x+24)+'px';pop.style.top=cl(y-60,10,hh-H-80)+'px';pop.querySelector('button').focus({preventScroll:true})}
 W.esc=()=>{if(W.mode==='pop'){set('map');ask();return true}if(W.mode==='map'){list();return true}return false}
 // 十字キー：一覧では上下に選ぶ。地図では、その向きでいちばん近い名所へ照準を飛ばす
 W.step=(x,y,cur,X,Z)=>{if(W.mode!=='map'){const l=btns(),i=l.indexOf(document.activeElement);if(!y){if(x>0&&W.mode==='list')document.activeElement?.click?.();return null}const e=l[(i+y+l.length)%l.length];e.focus({preventScroll:true});e.scrollIntoView({block:'nearest'});return null}
  let b=null,m=1e9;for(const p of B){if(p.r!==W.region)continue;const dx=X(p.x)/2-cur[0],dy=Z(p.z)/2-cur[1],a=x?dx*x:dy*y,o=Math.abs(x?dy:dx);if(a<6)continue;const d=a+o*2.2;if(d<m){m=d;b=p}}return b}
 W.ok=()=>{const e=document.activeElement;if(btns().includes(e))e.click();else btns()[0]?.focus()}
 return W}
