const $=s=>document.querySelector(s)
// 重くて途中で落とされた時：どこまで進んだかを残しておき、次に開いた時に知らせて、軽くして開く（1つの町だけの版）
if(window.fukuiMachi){const P0=window.fukuiMachi.k,K=P0+'-boot-c7b3c8',L=P0+'-karu-c7b3c8',get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
 const was=get(K);let lv=+get(L)||0;if(was){lv=Math.min(2,lv+1);set(L,lv);const p=document.createElement('p');p.id='karuMsg';p.style.cssText='margin:0;font-size:14px;font-weight:700;color:#ffd84a;line-height:1.6';p.textContent='前は「'+was+'」で止まったので、軽くして開きます（軽さ'+lv+'）';$('#load').append(p)}
 window.fukuiKaru=lv;let now='開きはじめ';const put=()=>set(K,document.hidden?null:now),t0=Date.now(),step=$('#load');put();
 new MutationObserver(()=>{const t=$('#stp')?.textContent;if($('#load')&&t&&t!==now&&!/準備ができました/.test(t)){now=t;put()}else if(!$('#load')&&!/遊/.test(now)){now='遊んでいる時';put()}}).observe(document.body,{childList:true,subtree:true,characterData:true});
 addEventListener('visibilitychange',put);addEventListener('pagehide',()=>set(K,null));$('#go')?.addEventListener('click',()=>setInterval(()=>{const m=Math.floor((Date.now()-t0)/60000);now='遊んでいる時（'+m+'分）';put()},20000))}
