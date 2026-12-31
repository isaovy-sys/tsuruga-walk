import {mai} from './mai.js'
import {miseru,chikai} from './load-e.js'
// PC版のタイトル画面。読みこみが終わると、うしろに本物の街をゆっくり映す
const $=s=>document.getElementById(s)
const css=`
#load.pc{display:block;background:#0c1622;text-align:left;padding:0;overflow:hidden}
#load.pc #ezs{left:0;inset:0;z-index:0;background:#0c1622;overflow:hidden;transition:opacity 1.1s}.ez{position:absolute;inset:0;background:center/cover;opacity:0;transition:opacity .9s}.ez.on{opacity:1}
#load.hop h1{top:auto;bottom:calc(9vh + 58px);font-size:clamp(34px,7vh,72px)}#load.hop h1 small{margin:.5em 0 0;font-size:15px}#load.hop #basho{display:none}
#load.pc.live{background:none}#load.pc.live #ezs{opacity:0}
#load.pc #basho{left:auto;right:34px;bottom:9vh;text-align:right;font-size:15px;font-weight:500;text-shadow:0 1px 6px #000,0 0 3px #000}#basho b,#move b{display:block;font:600 clamp(20px,3vh,30px)/1.4 "Yu Mincho","YuMincho","Hiragino Mincho ProN",serif;letter-spacing:.06em}#load.pc.live #basho{display:none}
#move{overflow:hidden;background:#0c1622;place-items:end start;padding:0 clamp(34px,6.2vw,124px) 9vh;text-align:left;font-size:15px;font-weight:500;text-shadow:0 1px 6px #000,0 0 3px #000}#move .ez{z-index:-1}
#load.pc::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#07101bd9 0,#07101ba6 24%,#07101b00 56%),linear-gradient(0deg,#07101bb8 0,#07101b00 17%);pointer-events:none}
#load.pc>*{position:absolute;z-index:1;left:clamp(34px,6.2vw,124px)}
#load.pc h1{all:unset;position:absolute;z-index:1;left:clamp(34px,6.2vw,124px);top:11vh;font:600 clamp(74px,17vh,190px)/1 "Yu Mincho","YuMincho","Hiragino Mincho ProN",serif;letter-spacing:.04em;color:#fff;text-shadow:0 3px 22px #0009}
#load.pc h1 i{display:block;font:italic 400 .3em/1 Georgia,"Times New Roman",serif;letter-spacing:.02em;margin:0 0 .12em .12em}
#load.pc h1 small{display:block;font:500 clamp(14px,2vh,20px)/1.5 "Yu Gothic UI","Noto Sans JP",sans-serif;letter-spacing:.08em;margin:1.1em 0 0 .3em}
#wake{bottom:9vh;width:min(420px,60vw)}#wake p{margin:10px 0 0;font-size:15px;font-weight:500;text-shadow:0 1px 6px #000}#load.pc #bar{margin:0;height:4px;border-radius:0;background:#ffffff3d}#load.pc #bar i{background:#fff}
#ttl{top:calc(11vh + clamp(74px,17vh,190px)*1.42 + 9vh);display:none;flex-direction:column;align-items:flex-start;gap:2px}#load.live #ttl{display:flex}
#ttl button{all:unset;display:block;box-sizing:border-box;min-width:300px;padding:9px 26px 9px 20px;border-left:4px solid #ffffff00;font:600 clamp(21px,3.3vh,34px)/1.3 "Yu Gothic UI","Noto Sans JP",sans-serif;letter-spacing:.06em;color:#fffffFe0;text-shadow:0 2px 9px #000b;cursor:pointer}
#ttl button:hover,#ttl button:focus{color:#fff;border-left-color:#e8402c;background:linear-gradient(90deg,#ffffff2b,#ffffff00)}
#ttl small{display:block;font-size:14px;font-weight:500;letter-spacing:.02em;opacity:.88}
#ttl button:disabled{opacity:.42;cursor:default}
#load.pc #pick{display:none;top:0;right:0;bottom:0;left:auto;width:min(560px,56vw);background:#0b1624f0;padding:9vh 34px 30px;overflow-y:auto;touch-action:pan-y}#load.pc #pick.on{display:block}
#pick h2{margin:0 0 14px;font-size:24px}#pick button{all:unset;box-sizing:border-box;display:block;width:100%;padding:15px 16px;border-top:1px solid #ffffff30;border-left:4px solid #ffffff00;cursor:pointer;font-size:18px;font-weight:600}
#pick button:hover,#pick button:focus{background:#ffffff1c;border-left-color:#e8402c}#pick button:disabled{opacity:.45;cursor:default}#pick small{display:block;font-size:14px;font-weight:500;opacity:.85}
#load.pc #how{left:auto;right:28px;bottom:20px;text-align:right;font-size:13px;font-weight:500;line-height:1.7;color:#ffffffe0;text-shadow:0 1px 5px #000;display:none}#load.pc.live #how{display:block}#load.pc:has(#pick.on) #how{display:none}
#load.pc #ver{left:clamp(34px,6.2vw,124px);bottom:20px;font-size:12px;font-weight:500;opacity:.8;text-shadow:0 1px 4px #000;display:none}#load.pc.live #ver{display:block}#load.live #wake{display:none}
#load.pc #ban{bottom:42px;font-size:14px!important}#load.pc #kawatta{left:auto;right:34px;top:11vh;width:min(380px,32vw);padding:14px 18px;background:#0b1624b8;border-left:4px solid #e8402c}#load.pc:has(#pick.on) #kawatta{display:none}
body.pad #load :focus{outline:0}#fade{position:fixed;inset:0;z-index:20;background:#000;opacity:0;pointer-events:none;transition:opacity .45s}#fade.on{opacity:1}
body.pc #stick,body.pc #gas,body.pc #brk,body.pc #ride,body.pc #run,body.pc #off,body.pc #view{display:none!important}body.pc #spd{bottom:34px}
#keys{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;font-size:13px;font-weight:600;white-space:nowrap;text-shadow:0 1px 4px #000,0 0 2px #000;pointer-events:none;opacity:.92}body:not(.mizu) #keys .mk,body.mizu #keys .sk,body:not(.car) #keys .rk,body:not(.rpRobot) #keys .rk,body.rpRobot #keys .cr{display:none}#keys b{display:inline-block;min-width:20px;text-align:center;background:#fff;color:#1b2430;border-radius:4px;padding:0 6px;margin:0 5px 0 13px;text-shadow:none}body.pad #keys,body.wait #keys{display:none}
@media(max-height:640px){#load.pc h1{top:6vh}#ttl{top:calc(6vh + 74px*1.42 + 7vh)}#ttl button{padding:5px 20px 5px 16px;font-size:18px}}
`
// 町を移る時の画面。行き先に近い絵を1枚出す
export function utsuru(name,id,t){const v=$('move'),b=document.createElement('b'),p=document.createElement('div');b.textContent=name;p.append(b,t);v.replaceChildren(p);v.hidden=false;miseru(v,null,chikai(id),1e6)}
let tomeru=()=>{}
// 読みこみ中の見た目。ゲームの準備より先に出す
export function cover(){
 const e=document.createElement('style');e.textContent=css;document.head.append(e)
 const L=$('load'),h=L.querySelector('h1'),i=document.createElement('i'),s=document.createElement('small');h.className='';i.textContent='the';s.textContent='福井県全域と石川県加賀市';h.replaceChildren(i,'福井',s)
 $('bar').parentElement.id='wake';const v=document.createElement('div');v.id='ver';v.textContent='地図データ © OpenStreetMap の協力者／国土地理院';L.append(v);L.classList.add('pc')
 const z=document.createElement('div'),b=document.createElement('p');z.id='ezs';b.id='basho';b.style.margin=0;L.prepend(z);L.append(b);if(!/[?&]ura=/.test(location.search)){let id='0_0';try{const t=JSON.parse(sessionStorage.getItem('fukui-tobu')),d=t||JSON.parse(localStorage.getItem('fukui-save-auto'))||{};id=d.m||'0_0';if(t){L.classList.add('hop');s.textContent='向かっています';h.replaceChildren(t.place||'となりの町',s)}}catch{}tomeru=miseru(z,b,chikai(id),L.classList.contains('hop')?1e6:5)}
 const f=document.createElement('div');f.id='fade';const k=document.createElement('div');k.id='keys';for(const[c,l]of[['wk',[['WASD','歩く'],['Shift','走る'],['Space','ジャンプ'],['C','視点'],['E','車に乗る'],['G','案内板'],['M','地図・セーブ'],['N','ミニマップ']]],['sk',[['W S','前・後ろ'],['A D','曲がる'],['Space','上がる'],['Shift','下がる'],['K','車で着地'],['F','ロボットで着地'],['C','視点'],['M','地図・セーブ'],['N','ミニマップ']]],['mk',[['W S','アクセル・ブレーキ'],['A D','ハンドル'],['F','飛行モード'],['C','視点'],['M','地図・セーブ'],['N','ミニマップ']]],['rk',[['WASD','移動'],['Shift','走る'],['Space','ジャンプ'],['Z','パンチ'],['X','キック'],['B','ガード'],['K','車に変形'],['F','飛行モード'],['C','視点'],['M','地図・セーブ']]],['cr',[['W S','アクセル・ブレーキ'],['A D','ハンドル'],['Space','サイドブレーキ'],['K','ロボットに変形'],['F','飛行モード'],['C','視点'],['E','降りる'],['J','キャンプ'],['M','地図・セーブ'],['N','ミニマップ']]]]){const s=document.createElement('span');s.className=c;for(const[a,t]of l){const b=document.createElement('b');b.textContent=a;s.append(b,t)}k.append(s)}
 document.body.append(f,k);document.body.classList.add('pc')
}
// 駅のそばから始まる時に映す場所：カメラの始まり、終わり、見る先（高さは地面から）
const SHOTS=[[[-80,1.9,-44],[-73,2.3,-41],[-54,4.6,-68]],[[-20,60,120],[-46,54,96],[-300,4,-250]],[[-124,1.7,-46],[-119,2.2,-41],[-104,6.5,-92]]]
export function title({who,dare,hero,back,fresh,SV,S,P,cam,step,draw,settings,quit,start,load,running}){
 const L=$('load'),box=document.createElement('nav'),pick=document.createElement('section');box.id='ttl';pick.id='pick';let over=false,hand=false
 const btn=(t,f,sub)=>{const b=document.createElement('button');b.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;b.append(s)}b.onclick=f;return b}
 // 暗くしてから切り替える。押した後の二度押しは受けない
 const leave=f=>{if(over)return;over=true;$('fade').classList.add('on');setTimeout(()=>{f();setTimeout(()=>$('fade').classList.remove('on'),60)},460)}
 const go=$('go');go.replaceChildren(...btn(back?'つづきから':'はじめる',null,back?back.place:'').childNodes);const real=go.onclick
 go.onclick=e=>hand||e?.isTrusted||document.body.classList.contains('pad')?leave(real):(over=true,real())
 const list=[go];$('fresh').remove();$('stp').textContent='準備ができました'
 if(back){let sure=0;const b=btn('はじめから',()=>{if(!sure){b.replaceChildren(...btn('はじめから',null,'もう一度押すと福井駅から。自動の「つづき」は書きかわります').childNodes);sure=setTimeout(()=>{sure=0;b.replaceChildren('はじめから')},5000);return}clearTimeout(sure);leave(()=>{real();load(fresh())})});list.push(b)}
 const saved=()=>[1,2,3].map(k=>[k,SV.get(k)]),sel=btn('セーブをえらぶ',()=>{const day=t=>{const d=new Date(t);return`${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`},h=document.createElement('h2');h.textContent='セーブをえらぶ'
  pick.replaceChildren(h,...saved().map(([k,d])=>{const b=btn(d?`${k}　${d.place}`:`${k}　空き`,()=>leave(()=>{real();load(d)}),d?`${day(d.t)}　${d.car?'車':'歩き'}`:'');b.disabled=!d;return b}),btn('もどる',shut));pick.classList.add('on');box.inert=true;pick.querySelector('button:not(:disabled)').focus()})
 const shut=()=>{pick.classList.remove('on');box.inert=false;sel.focus()}
 const hw=btn('主人公　'+(who()?'女性':'男性'),()=>{const v=who()?0:1;hw.firstChild.data='主人公　'+(v?'女性':'男性');mise=performance.now()+9000;dare(v)});hw.id='dare';
 sel.disabled=!saved().some(q=>q[1]);list.push(sel,hw,btn('設定',settings),btn('ゲームを終了',quit));box.append(...list);L.append(box,pick)
 addEventListener('keydown',function key(e){if(running()){removeEventListener('keydown',key);return}if($('settings').open)return;const on=pick.classList.contains('on');if(e.code==='Escape'&&on){shut();return}
  if(/^(Enter|NumpadEnter|Space)$/.test(e.code)){const b=document.activeElement;e.preventDefault();if(!e.repeat&&L.contains(b)&&b.matches('button')){hand=true;b.click();hand=false}return}
  const d={ArrowDown:1,KeyS:1,ArrowUp:-1,KeyW:-1}[e.code];if(!d)return;e.preventDefault();const l=[...(on?pick:box).querySelectorAll('button:not(:disabled)')],i=l.indexOf(document.activeElement);l[(i<0?(d>0?0:l.length-1):i+d+l.length)%l.length].focus()})
 // ---- 主人公を選んでいる間は、その人を映す
 let mise=0,sp=null;const erabi=()=>document.activeElement?.id==='dare'||box.querySelector('#dare:hover')||performance.now()<mise&&document.activeElement===box.querySelector('#dare')
 const basho=()=>{let b=null;for(let i=0;i<12;i++){const a=i*Math.PI/6+.6,s=Math.sin(a),c=Math.cos(a);let k=0;for(let d=.6;d<6;d+=.6)if(S.inB(P.x+s*d,P.z+c*d)||Math.abs(S.floor(P.x+s*d,P.z+c*d)-S.floor(P.x,P.z))>.5)break;else k++;for(let d=1;d<9;d+=2)if(!S.inB(P.x-s*d,P.z-c*d))k+=.5;if(!b||k>b[0])b=[k,a]}return b[1]}
 const sugata=(t,dt)=>{sp??=basho();const h=hero?.();if(!h)return false;const y=S.floor(P.x,P.z),a=sp+Math.sin(t*.35)*.5,f=innerWidth/innerHeight>1.2?.62:0,R=3.05;h(P.x,y,P.z,sp+Math.PI,dt,true);const X=P.x+Math.sin(a)*R,Z=P.z+Math.cos(a)*R,rx=Math.cos(a),rz=-Math.sin(a);cam.position.set(X,Math.max(S.floor(X,Z)+.4,y+1.18),Z);cam.lookAt(P.x-rx*f,y+.98,P.z-rz*f);cam.updateMatrixWorld();return true}
 // ---- うしろの街
 const near=mai.home&&Math.hypot(P.x+77,P.z+58)<330,LEN=near?15:1e9;let t0=0,last=0,n=0;const mix=(a,b,k)=>a+(b-a)*k
 const view=t=>{if(near){const[a,b,c]=SHOTS[Math.floor(t/LEN)%SHOTS.length],k=t%LEN/LEN,x=mix(a[0],b[0],k),z=mix(a[2],b[2],k);cam.position.set(x,S.floor(x,z)+mix(a[1],b[1],k),z);cam.lookAt(c[0],S.floor(c[0],c[2])+c[1],c[2])}
  else{const a=t*.022+.8,x=P.x+Math.cos(a)*85,z=P.z+Math.sin(a)*85;cam.position.set(x,P.y+58,z);cam.lookAt(P.x,P.y+12,P.z)}cam.updateMatrixWorld()}
 let frame=0;const one=now=>{if(running())return;requestAnimationFrame(one);if(document.hidden||over)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;t0+=dt;step(dt);S.tick(P.x,P.z,4);const da=erabi()&&sugata(t0,dt);if(!da){view(t0);hero?.()?.(P.x,P.y,P.z,P.yaw,dt,false)}if(n++%20===0)S.lodAll(cam.position.x,cam.position.z);draw();
  if(++frame===3){L.classList.add('live');tomeru();list[0].focus()}
  // 場面の変わり目だけ、すっと暗くする
  if(near&&frame>3&&!da)$('fade').classList.toggle('on',t0%LEN>LEN-.5)}
 requestAnimationFrame(one);return{view}
}
