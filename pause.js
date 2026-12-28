// スタートボタン（キーボードは Esc）で出るメニュー。ここからマップを開く
const $=s=>document.getElementById(s)
export function pause({menu,settings,soar,mizu,umi,mode,focus,save,driving}){
 const st=document.createElement('style');st.textContent=`#pause{position:fixed;inset:0;z-index:9;display:none;align-items:center;background:linear-gradient(90deg,#07101bf2 0,#07101bd0 34%,#07101b8c 70%)}#pause.on{display:flex}#pause nav{margin-left:clamp(34px,6.2vw,124px);display:flex;flex-direction:column;gap:4px}#pause h2{margin:0 0 16px 24px;font:600 30px/1.2 "Yu Mincho","Hiragino Mincho ProN",serif;color:#fff}#pause button{all:unset;box-sizing:border-box;min-width:340px;padding:13px 28px 13px 20px;border-left:4px solid #0000;font:600 clamp(22px,3.4vh,34px)/1.3 "Yu Gothic UI","Noto Sans JP",sans-serif;color:#ffffffe0;cursor:pointer}#pause button:hover,#pause button:focus{color:#fff;border-left-color:#e8402c;background:linear-gradient(90deg,#ffffff2b,#ffffff00)}body.paused #menu{visibility:hidden}`;document.head.append(st)
 const p=document.createElement('div'),n=document.createElement('nav'),h=document.createElement('h2');p.id='pause';h.textContent='メニュー';n.append(h);p.append(n);document.body.append(p);let from=false
 const show=v=>{if(v)n.querySelector("[data-flight]").style.display=driving()?"":"none";if(v)for(const b of n.querySelectorAll("[data-sobi]")){const w=mode?.()?.want,k=b.dataset.sobi;b.style.display=driving()&&(!w||w===k)?"":"none";b.textContent=w===k?(k==="robot"?"車に戻す":"キャンプ撤収"):k==="robot"?"ロボットに変形":"キャンプ"}if(v)n.querySelector("[data-mizu]").style.display=umi?.()?"":"none";p.classList.toggle('on',v);document.body.classList.toggle('paused',v)}
 const api={get on(){return p.classList.contains('on')},
  open(){menu(true);from=false;show(true);n.querySelector('button').focus()},
  close(){show(false);from=false;menu(false)},
  map(direct){show(false);from=!direct;if(!$('mapBox').classList.contains('full'))$('mapFull').click();focus?.()},
  // 地図から「もどる」：ここから開いた時は、このメニューへ
  back(){$('mapFull').click();if(from){from=false;show(true);n.querySelector('button').focus()}else if(document.body.classList.contains('zu'))api.close()},
  hide(){show(false);from=false}}
 const part=id=>()=>{show(false);const e=id&&$(id);if(!e)return;e.scrollIntoView({block:'center',behavior:'instant'});(e.matches('button')?e:e.querySelector('button'))?.focus({preventScroll:true})}
 for(const[t,f]of[['マップ',()=>api.map()],...window.fukuiPC?[]:[['行き先・名所',part('categories')]],['飛行モード',()=>{api.close();soar?.()}],['水上モード',()=>{api.close();mizu?.()}],...['robot','camp'].map(k=>[k==='robot'?'ロボット':'キャンプ',()=>{api.close();mode?.()?.select(k)}]),...window.fukuiPC?[]:[['遠くの町へ',part('towns')]],['セーブ',part('saves')],['設定',settings],['ゲームにもどる',api.close]]){const b=document.createElement('button');b.textContent=t;if(t==="飛行モード")b.dataset.flight="1";if(t==="水上モード")b.dataset.mizu="1";if(t==="ロボット"||t==="キャンプ")b.dataset.sobi=t==="ロボット"?"robot":"camp";b.onclick=f;n.append(b)}
 // PC版だけ：ゲームを終了。押し間違いを防ぐため、もう一度押すと終わる
 if(window.fukuiPC?.quit){const b=document.createElement('button');let sure=0,tm=0;const back=()=>{sure=0;b.textContent='ゲームを終了'};back();b.onclick=()=>{if(!sure){sure=1;b.textContent='もう一度押すと終了します';clearTimeout(tm);tm=setTimeout(back,4000);return}save?.();window.fukuiPC.quit()};b.onblur=back;b.onmouseleave=back;n.append(b)}
 return api}
