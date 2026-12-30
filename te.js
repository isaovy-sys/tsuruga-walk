// スマホの指で使うボタン。形態が変わっても、同じ役目のボタンは同じ場所に出す（右下＝進む・上へ、その上の段＝視点・飛行、さらに上＝変形）。PCやコントローラーの時は出さない
import {mobile} from './tex.js'
const cl=(v,a,b)=>Math.max(a,Math.min(b,v))
// 車のペダル（指）。押した所から下へすべらせると弱くなる。アクセルとサイドブレーキは、指をすべらせると両方いっしょに踏める（ドリフト）
export function pedaru(inp,$){
 const T=new Map(),B={gas:$('gas'),brk:$('brk')}
 if(mobile&&!window.fukuiPC){const b=document.createElement('button');b.id='teHb';b.className='r hud cr';b.innerHTML='サイド<br>ブレーキ';B.gas.after(b);B.hb=b}
 const kaku=()=>{const o={gas:0,brk:0,hb:0};for(const q of T.values()){o[q.k]=Math.max(o[q.k],q.v);if(q.to)o[q.to]=1}for(const k in B){inp[k]=o[k];B[k].classList.toggle('on',o[k]>0);B[k].style.setProperty('--f',Math.round(o[k]*100)+'%')}}
 const over=(b,e)=>{const r=b.getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width/2+8}
 for(const k in B){const b=B[k],pair=k==='gas'?'hb':k==='hb'?'gas':null
  b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}T.set(e.pointerId,{k,v:1,y:e.clientY,to:null});kaku()})
  b.addEventListener('pointermove',e=>{const q=T.get(e.pointerId);if(!q)return;q.to=pair&&B[pair]&&over(B[pair],e)?pair:null;q.v=k==='hb'?1:cl(1-(e.clientY-q.y-12)/70,.2,1);kaku()})
  for(const v of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(v,e=>{if(T.delete(e.pointerId))kaku()})
  b.addEventListener('contextmenu',e=>e.preventDefault())}
 return()=>{T.clear();kaku()}
}
export function te({P,C,key,ride,soar,robot,AN,body,eye,hero,front,mm,say,store,cvs}){
 if(!mobile||window.fukuiPC)return
 const st=document.createElement('style');st.textContent=`
#teHb{right:calc(120px + var(--sr));bottom:calc(104px + var(--sb));width:78px;height:78px;background:#8a4a12;font-size:13px}#view{right:calc(208px + var(--sr))!important;bottom:calc(24px + var(--sb))!important}#teHb.on{background:#fff}#gas.on,#brk.on{background:linear-gradient(to top,#fff var(--f,100%),#ffffff70 0)}
#teMizu{right:calc(90px + var(--sr));bottom:calc(274px + var(--sb));width:60px;height:60px;padding:0;font-size:12px;white-space:nowrap;background:#0b6a86}body:not(.car):not(.fly) #teMizu,body.mizu #teMizu,body.rpCamping #teMizu,body.rpRobot #off{display:none!important}#teMizu .b,body.rpRobot #teMizu .a,body.fly #teMizu .a{display:none}body.rpRobot #teMizu .b,body.fly #teMizu .b{display:inline}
#map{touch-action:none;-webkit-touch-callout:none}
#teTobu{right:calc(18px + var(--sr));bottom:calc(26px + var(--sb));width:92px;height:92px;background:var(--g)}#ride{right:calc(18px + var(--sr))!important;bottom:calc(134px + var(--sb))!important;width:60px!important;height:60px!important;font-size:14px!important}#run{right:calc(122px + var(--sr))!important;width:72px!important;height:72px!important}#teHeri{right:calc(90px + var(--sr));bottom:calc(206px + var(--sb));width:60px;height:60px;font-size:13px;background:#8a4a12}
#teUe{right:calc(18px + var(--sr));bottom:calc(26px + var(--sb));width:84px;height:84px;background:var(--g);font-size:15px}#teSita{right:calc(18px + var(--sr));bottom:calc(122px + var(--sb));width:84px;height:84px;background:#a3261f;font-size:15px}
#teOri{right:calc(90px + var(--sr));bottom:calc(206px + var(--sb));width:60px;height:60px;padding:0;font-size:12px;white-space:nowrap;background:#8a4a12}#teMe{right:calc(18px + var(--sr));bottom:calc(206px + var(--sb));width:60px;height:60px;font-size:13px}
#teMi{right:calc(18px + var(--sr));bottom:calc(206px + var(--sb));width:60px;height:60px;font-size:12px}#menu.on~.te,#menu.on~#sora,#settings[open]~.te{display:none!important}#teTobu{font-size:15px;white-space:nowrap}#teUe.on,#teSita.on{background:#fff}#sora{bottom:calc(166px + var(--sb))!important;left:calc(18px + var(--sl))!important;pointer-events:none}
body:not(.fly) .fk{display:none!important}body.pad .te,body.yomu .te{display:none!important}
#annaiP{pointer-events:auto!important;cursor:pointer;width:max-content;max-width:88vw;font-size:16px!important;bottom:calc(236px + var(--sb))!important}#annaiP i{display:none!important}
@media(max-height:430px){#teOri{right:calc(213px + var(--sr));bottom:calc(120px + var(--sb));width:58px;height:58px}#teMe{right:calc(208px + var(--sr));bottom:calc(24px + var(--sb))}#teMizu{right:calc(213px + var(--sr));bottom:calc(186px + var(--sb));width:58px;height:58px}#teHeri{right:calc(213px + var(--sr));bottom:calc(120px + var(--sb));width:58px;height:58px}#teMi{right:calc(208px + var(--sr));bottom:calc(24px + var(--sb))}#ride{bottom:calc(128px + var(--sb))!important}#teUe,#teSita{width:74px;height:74px}#teSita{bottom:calc(108px + var(--sb))}}
@media(max-height:430px){#annaiP{bottom:calc(20px + var(--sb))!important;max-width:46vw}#sora{bottom:calc(150px + var(--sb))!important}}@media(orientation:portrait){#view{right:calc(18px + var(--sr))!important;bottom:calc(206px + var(--sb))!important}:root{--mm:calc(100px + var(--mi,1)*44px)!important}#top{max-width:calc(100vw - var(--mm) - 44px)!important}#annai.on{grid-template-columns:1fr!important;grid-template-rows:34% 1fr}#annai article{justify-content:flex-start!important}}`;document.head.append(st)
 const mk=(id,t,c)=>{const b=document.createElement('button');b.id=id;b.className='r hud te '+c;b.innerHTML=t;b.addEventListener('contextmenu',e=>e.preventDefault());body.append(b);return b}
 const hold=(b,k)=>{let t0=0,ti=0;b.addEventListener('pointerdown',e=>{e.preventDefault();t0=performance.now();clearTimeout(ti);try{b.setPointerCapture(e.pointerId)}catch{}key[k]=true;b.classList.add('on')});for(const v of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(v,()=>{b.classList.remove('on');const n=110-(performance.now()-t0);clearTimeout(ti);if(n>0)ti=setTimeout(()=>key[k]=false,n);else key[k]=false})}
 hold(mk('teTobu','ジャンプ','wk'),'Space');mk('teHeri','飛行<br>モード','cr').onclick=soar;hold(mk('teUe','上がる','fk'),'Space');hold(mk('teSita','下がる','fk'),'ShiftLeft')
 mk('teMizu','<span class=a>ロボット<br>に変形</span><span class=b>車に<br>変形</span>','').onclick=robot
 mk('teOri','ロボで<br>着地','fk').onclick=ride;mk('teMe','視点','fk').onclick=()=>document.getElementById('view').click()
 if(hero()){const b=mk('teMi','','wk'),n=()=>b.innerHTML=eye()?'三人称':'一人称';b.onclick=()=>{document.getElementById('view').click();n()};n()}
 document.addEventListener('click',e=>{if(e.target.closest('#annaiP'))AN()?.open()})
 // 2本目からの指でも、どのボタンも押せるようにする（ブラウザは1本目の指でしか「押した」を知らせない）
 const yubi=new Map(),oshita=new WeakMap(),bt=e=>e.target.closest?.('button,#annaiP,summary');addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.isPrimary){const b=bt(e);if(b)yubi.set(e.pointerId,[b,e.clientX,e.clientY])}},true)
 addEventListener('pointerup',e=>{const q=yubi.get(e.pointerId);yubi.delete(e.pointerId);if(!q||!q[0].isConnected||q[0].disabled||Math.hypot(e.clientX-q[1],e.clientY-q[2])>30)return;oshita.set(q[0],performance.now());q[0].click()},true);addEventListener('pointercancel',e=>yubi.delete(e.pointerId),true)
 addEventListener('click',e=>{const b=bt(e);if(e.isTrusted&&b&&performance.now()-(oshita.get(b)??-1e9)<450){e.stopImmediatePropagation();e.preventDefault()}},true)
 // 画面の右側を2回たたくと前を向く
 let d0=null,ta=0;cvs.addEventListener('pointerdown',e=>{d0=e.clientX>innerWidth*.46?[e.clientX,e.clientY,e.timeStamp]:null});cvs.addEventListener('pointerup',e=>{if(!d0||e.timeStamp-d0[2]>260||Math.hypot(e.clientX-d0[0],e.clientY-d0[1])>14){ta=0;return}if(e.timeStamp-ta<380){ta=0;front()}else ta=e.timeStamp})
 // ミニマップを長く押すと大きさが変わる
 {const m=document.getElementById('map');let h=0,done=false;m.addEventListener('pointerdown',()=>{done=false;clearTimeout(h);h=setTimeout(()=>{done=true;mm()},520)});for(const v of['pointerup','pointercancel','pointerleave'])m.addEventListener(v,()=>clearTimeout(h));m.addEventListener('contextmenu',e=>e.preventDefault());m.addEventListener('click',e=>{if(done){done=false;e.stopImmediatePropagation();e.preventDefault()}},true)}
 {const p=document.createElement('p');p.id='teHelp';p.innerHTML='<b>タッチ操作</b><br>同じ役目のボタンは、どの形態でも同じ場所に出ます<br>左の丸：動く・曲がる。歩きとロボットは、丸の外まで倒すと走る。飛んでいる時は少しだけ倒すとゆっくり進む<br>右下の大きいボタン：車と水上はアクセル、歩きとロボットはジャンプ、飛行は上がる<br>ブレーキ・下がる：車と水上はブレーキ、飛行は「下がる」。道の近くまで下がると、車になって走り出す<br>「変形」：車とロボットを切り替える。走りながらでも押せる。飛んでいる時は車になって着地する<br>「飛行モード」：車・ロボット・水上のどこからでも飛び立つ。飛んでいる時は「ロボで着地」に変わる<br>「視点」：見え方を変える。右側をなぞると見まわし、2回たたくと前を向く<br>車：アクセルとブレーキは、押したまま指を下へずらすと弱くなる。アクセルから「サイドブレーキ」へ指をすべらせるとドリフト<br>ロボット：「パンチ」「キック」「ガード」で戦う<br>水上：車のまま水へ入ると自動で切り替わり、浜から上がると車にもどる<br>ミニマップ：押すと地図、長く押すと大きさが変わる';document.getElementById('padHelp').before(p)}
 // はじめて車に乗った時に1回だけ、ドリフトのしかたを出す
 if(!store.get('te-dori',0)){const i=setInterval(()=>{if(!P.car||P.fly||C.mode?.robot||C.mode?.launch||C.v<4||body.classList.contains('pad'))return;clearInterval(i);store.set('te-dori',1);setTimeout(()=>say('ドリフトのしかた','スピードを出して、アクセルから「サイドブレーキ」へ指をすべらせながら曲がる'),2500)},700)}
}
