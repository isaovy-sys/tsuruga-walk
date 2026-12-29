const $=s=>document.querySelector(s)
// 重くて途中で落とされた時：どこまで進んだかを残しておき、次に開いた時に知らせて、軽くして開く（1つの町だけの版）
const URA=/[?&]ura=/.test(location.search),NAKA=window.fukuiNaka,hajimaru=()=>{const P0=window.fukuiMachi.k,K=P0+'-boot-ec6121',L=P0+'-karu-ec6121',get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
 const was=URA?null:get(K),SA='fukui-saki',saki=NAKA&&(navigator.deviceMemory||4)>=8&&get(SA)!=='0';let lv=+get(L)||0;if(was){// 町を2つ持てるスマホで落ちた時は、まず「先に用意」をやめる
 if(saki)set(SA,'0');else{lv=Math.min(2,lv+1);set(L,lv)}const p=document.createElement('p');p.id='karuMsg';p.style.cssText='margin:0;font-size:14px;font-weight:700;color:#ffd84a;line-height:1.6';p.textContent='前は「'+was+'」で止まったので、'+(saki?'となりの町の用意をやめて開きます':'軽くして開きます（軽さ'+lv+'）');$('#load').append(p)}
 window.fukuiKaru=lv;if(lv)parent.fukuiWaku?.yameru();let now='開きはじめ';const put=()=>set(K,document.hidden?null:now),t0=Date.now(),step=$('#load');put();
 new MutationObserver(()=>{const t=$('#stp')?.textContent;if($('#load')&&t&&t!==now&&!/準備ができました/.test(t)){now=t;put()}else if(!$('#load')&&!/遊/.test(now)){now='遊んでいる時';put()}}).observe(document.body,{childList:true,subtree:true,characterData:true});
 addEventListener('visibilitychange',put);addEventListener('pagehide',()=>{if(!NAKA||NAKA.omote())set(K,null)});$('#go')?.addEventListener('click',()=>setInterval(()=>{const m=Math.floor((Date.now()-t0)/60000);now='遊んでいる時（'+m+'分）';put()},20000))}
if(window.fukuiMachi){if(!URA)hajimaru();else{window.fukuiKaru=+(()=>{try{return localStorage.getItem(window.fukuiMachi.k+'-karu-ec6121')}catch{}})()||0;const i=setInterval(()=>{if(NAKA?.omote()){clearInterval(i);hajimaru()}},1000)}}
