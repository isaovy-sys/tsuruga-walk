// スマホの指で使うボタン：ジャンプ・ヘリコプター（上がる・下がる・降りる）・案内板を読む。PCやコントローラーの時は出さない
import {mobile} from './tex.js'
export function te({P,key,ride,soar,AN,body,eye,hero}){
 if(!mobile||window.fukuiPC)return
 const st=document.createElement('style');st.textContent=`
#teTobu{right:calc(108px + var(--sr));bottom:calc(96px + var(--sb));width:62px;height:62px}#teHeri{right:calc(22px + var(--sr));bottom:calc(118px + var(--sb));width:66px;height:66px;font-size:13px;background:#8a4a12}
#teUe{right:calc(18px + var(--sr));bottom:calc(122px + var(--sb));width:84px;height:84px;background:var(--g);font-size:15px}#teSita{right:calc(18px + var(--sr));bottom:calc(26px + var(--sb));width:84px;height:84px;background:#a3261f;font-size:15px}
#teOri{right:calc(118px + var(--sr));bottom:calc(26px + var(--sb));width:66px;height:66px;font-size:13px}#teMe{right:calc(118px + var(--sr));bottom:calc(108px + var(--sb));width:60px;height:60px;font-size:13px}
#teMi{right:calc(178px + var(--sr));bottom:calc(96px + var(--sb));width:62px;height:62px;font-size:12px}#menu.on~.te,#menu.on~#sora,#settings[open]~.te{display:none!important}#teTobu{font-size:11px;white-space:nowrap}#teUe.on,#teSita.on{background:#fff}#sora{bottom:calc(166px + var(--sb))!important;left:calc(18px + var(--sl))!important;pointer-events:none}
body:not(.fly) .fk{display:none!important}body.pad .te,body.yomu .te{display:none!important}
#annaiP{pointer-events:auto!important;cursor:pointer;width:max-content;max-width:88vw;font-size:16px!important;bottom:calc(236px + var(--sb))!important}#annaiP i{display:none!important}
@media(max-height:430px){#teHeri{bottom:calc(112px + var(--sb));width:58px;height:58px}#teTobu{bottom:calc(90px + var(--sb));width:56px;height:56px}#teMi{bottom:calc(90px + var(--sb));right:calc(172px + var(--sr));width:56px;height:56px}#teUe,#teSita{width:74px;height:74px}#teUe{bottom:calc(108px + var(--sb))}}
@media(max-height:430px){#annaiP{bottom:calc(20px + var(--sb))!important;max-width:46vw}#sora{bottom:calc(150px + var(--sb))!important}}@media(orientation:portrait){#teMi{right:calc(108px + var(--sr))!important;bottom:calc(164px + var(--sb))!important}:root{--mm:128px!important}#top{max-width:calc(100vw - 172px)!important}#annai.on{grid-template-columns:1fr!important;grid-template-rows:34% 1fr}#annai article{justify-content:flex-start!important}}`;document.head.append(st)
 const mk=(id,t,c)=>{const b=document.createElement('button');b.id=id;b.className='r hud te '+c;b.innerHTML=t;b.addEventListener('contextmenu',e=>e.preventDefault());body.append(b);return b}
 const hold=(b,k)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}key[k]=true;b.classList.add('on')});for(const v of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(v,()=>{key[k]=false;b.classList.remove('on')})}
 hold(mk('teTobu','ジャンプ','wk'),'Space');mk('teHeri','ヘリに<br>乗る','wk').onclick=soar;hold(mk('teUe','上がる','fk'),'Space');hold(mk('teSita','下がる','fk'),'ShiftLeft')
 mk('teOri','着陸<br>降りる','fk').onclick=ride;mk('teMe','見る<br>向き','fk').onclick=()=>document.getElementById('view').click()
 if(hero()){const b=mk('teMi','','wk'),n=()=>b.innerHTML=eye()?'三人称':'一人称';b.onclick=()=>{document.getElementById('view').click();n()};n()}
 document.addEventListener('click',e=>{if(e.target.closest('#annaiP'))AN()?.open()})
}
