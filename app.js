import {hyouji,jotai,sirase} from './ban-e.js'
// ホーム画面に置いてアプリのように使うための係。スマホ配信版に付く（www には入れない）。
const $=s=>document.querySelector(s),ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
 android=/Android/.test(navigator.userAgent),alone=matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const line=document.createElement('p');line.style.cssText='margin:0;font-size:13px;font-weight:500;line-height:1.6;opacity:.95';
if(!alone&&(ios||android)){
 line.textContent=ios?'共有ボタンから「ホーム画面に追加」を選ぶと、アプリのように全画面で開けます':'ブラウザのメニューから「ホーム画面に追加」を選ぶと、アプリのように全画面で開けます';$('#load').append(line)}
addEventListener('beforeinstallprompt',e=>{if(alone||!$('#load'))return;e.preventDefault();const b=document.createElement('button');b.textContent='ホーム画面に入れる';
 b.style.cssText='justify-self:center;min-height:48px;padding:0 22px;border-radius:10px;background:#0f7a4d;border:2px solid #fff;font-weight:700';line.replaceChildren(b);if(!line.isConnected)$('#load').append(line);
 b.onclick=async()=>{b.disabled=true;await e.prompt();await e.userChoice.catch(()=>{});line.remove()}});
// 重くて途中で落とされた時：どこまで進んだかを残しておき、次に開いた時に知らせて、軽くして開く（1つの町だけの版）
if(window.fukuiMachi){const P0=window.fukuiMachi.k,K=P0+'-boot-1a6a82',L=P0+'-karu-1a6a82',get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
 const was=get(K);let lv=+get(L)||0;if(was){lv=Math.min(2,lv+1);set(L,lv);const p=document.createElement('p');p.id='karuMsg';p.style.cssText='margin:0;font-size:14px;font-weight:700;color:#ffd84a;line-height:1.6';p.textContent='前は「'+was+'」で止まったので、軽くして開きます（軽さ'+lv+'）';$('#load').append(p)}
 window.fukuiKaru=lv;let now='開きはじめ';const put=()=>set(K,document.hidden?null:now),t0=Date.now(),step=$('#load');put();
 new MutationObserver(()=>{const t=$('#stp')?.textContent;if($('#load')&&t&&t!==now&&!/準備ができました/.test(t)){now=t;put()}else if(!$('#load')&&!/遊/.test(now)){now='遊んでいる時';put()}}).observe(document.body,{childList:true,subtree:true,characterData:true});
 addEventListener('visibilitychange',put);addEventListener('pagehide',()=>set(K,null));$('#go')?.addEventListener('click',()=>setInterval(()=>{const m=Math.floor((Date.now()-t0)/60000);now='遊んでいる時（'+m+'分）';put()},20000))}
const note=document.createElement('p'),check=document.createElement('button'),row=document.createElement('div');
check.id="updateCheck";row.className='opt';row.style.alignItems='center';check.textContent='更新を確認';row.append(check,note);$('#menu header').after(row);
const say=t=>{note.textContent=t;jotai(t)};note.setAttribute('role','status');check.disabled=true;
const sw=navigator.serviceWorker;
// 前に開いた時に受け取っておいた新しい版があれば、街を読みこむ前に切り替えて開き直す
async function swap(){
 const old=await sw?.getRegistration();if(!old?.waiting||!old.active)return false;
 return new Promise(done=>{const t=setTimeout(()=>done(false),4000);sw.addEventListener('controllerchange',()=>{clearTimeout(t);done(true);location.reload()},{once:true});old.waiting.postMessage('switch')})}
// 開いた時に新しい版を確かめ、あれば受け取って、街を読みこむ前に切り替える（変わった物だけ届く）。電波が弱い時は待ちすぎず、今の版で始める
const T0=(window.fukuiMachi?.k||'fukui')+'-swap',mati=ms=>new Promise(r=>setTimeout(r,ms));
async function saisin(){
 const reg=await sw?.getRegistration();if(!reg?.active||!sw.controller)return false;
 try{if(sessionStorage.getItem('fukui-tobu'))return false}catch{} // 町から町へ移る時は待たせない
 try{if(Date.now()-(+sessionStorage.getItem(T0)||0)<90000){jotai('最新版です');return false}}catch{}
 jotai('新しい版がないか確認中');if(await Promise.race([reg.update().then(()=>1,()=>0),mati(5000).then(()=>0)])===0){jotai('つながらないので、保存した版で開きます');return false}
 const w=reg.installing||reg.waiting;if(!w){jotai('最新版です');return false}
 jotai('新しい版を受け取っています');let t=Date.now();const got=e=>{const n=e.data?.left;if(n!==undefined){t=Date.now();jotai('新しい版を受け取っています　残り'+n+'個')}};sw.addEventListener('message',got);const s=Date.now();
 while(w.state==='installing'&&Date.now()-t<20000&&Date.now()-s<90000)await mati(150);sw.removeEventListener('message',got);
 if(w.state!=='installed'){jotai('今の版で始めます。新しい版は次に開いた時に変わります');return false}
 try{sessionStorage.setItem(T0,Date.now())}catch{}jotai('新しい版に切り替えます');return swap()}
async function store(){
 // 最初は街の読みこみを優先し、終わってから残りをスマホに保存する
 while(getComputedStyle($('#go')||document.body).display==='none'&&!$('#err')?.textContent)await new Promise(r=>setTimeout(r,500));
 const first=!sw.controller;
 const ready=()=>{check.disabled=false;check.textContent='最新版に切り替える';say('保存完了。切り替えても、つづきから遊べます')};
 say(first?'街をスマホに保存しています':'保存した街を使用中');
 sw.addEventListener('message',e=>{const n=e.data?.left;if(n!==undefined)say(n?'保存中　残り'+n+'件':'保存の仕上げ中')});
 const reg=await sw.getRegistration()||await sw.register('sw.js',{updateViaCache:'none'});
 function look(w){
   if(!w)return;
   const state=()=>{
    if(w.state==='installed'&&reg.active)ready();
    if(w.state==='activated'){say('保存済み・オフライン対応');check.disabled=false}
    if(w.state==='redundant'){say('保存できませんでした。接続と空き容量を確認してください');check.disabled=false}
   };
   w.addEventListener('statechange',state);state()
 }
 async function probe(){
  check.disabled=true;
  try{
   if(reg.waiting){if(check.textContent==='最新版に切り替える'){if(!await swap())location.reload()}else ready();return}
   say('更新を確認中');await reg.update();
   if(reg.waiting)ready();else if(reg.installing)look(reg.installing);else say('最新版です')
  }catch{say('接続できません。保存済みの街を使用中です')}
  finally{check.disabled=false}
 }
 check.onclick=probe;
 reg.addEventListener('updatefound',()=>look(reg.installing));
 if(reg.waiting)ready();else if(reg.installing||reg.activating)look(reg.installing||reg.activating);else if(reg.active){check.disabled=false;probe()}
 else{check.disabled=false;say('保存を再試行してください')}
 // 閉じずに置いておいたアプリに戻った時も確かめる。題の画面なら切り替え、遊んでいる時は知らせるだけ
 let mae=Date.now();addEventListener('visibilitychange',async()=>{if(document.hidden||Date.now()-mae<300000)return;mae=Date.now();try{await reg.update();const w=reg.installing||reg.waiting;if(!w)return;while(w.state==='installing')await mati(500);if(w.state!=='installed')return;if($('#load'))await swap();else sirase('新しい版があります。設定の「最新版に切り替える」で変わります')}catch{}});
 navigator.storage?.persist?.().catch(()=>{});
}
hyouji();if(!await swap().catch(()=>false)&&!await saisin().catch(()=>false)){import('./game.js').catch(e=>{$('#err').textContent='うまく開けませんでした。ページを開きなおしてください。（'+e.message+'）'});if(sw)store().catch(()=>{check.disabled=false;check.onclick=()=>location.reload();say('接続を確認して再読み込みしてください')});else row.hidden=true}
