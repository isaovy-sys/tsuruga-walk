import {BAN} from './ban.js'
// 版の番号と更新した日時を、題の画面と設定に出す。変わった後の最初の1回だけ、変わったことも出す
export const NA='Ver.'+BAN.v+'　'+BAN.at+' 更新'
const pc=!!window.fukuiPC,ura=/[?&]ura=/.test(location.search),K=(window.fukuiMachi?'tsuruga':'fukui')+'-ban';let L=null,S=null,J=''
export function jotai(t){J=t;if(S)S.textContent=t?'　'+t:''}
export function hyouji(){if(L||ura)return;const load=document.getElementById('load');if(!load)return
 L=document.createElement('p');L.id='ban';S=document.createElement('b');L.append(NA,S);L.style.cssText='margin:0;font-size:13px;font-weight:600;line-height:1.6;text-shadow:0 1px 4px #000';load.append(L);jotai(J)
 let hop=null,was=null;try{hop=sessionStorage.getItem('fukui-tobu');was=localStorage.getItem(K);localStorage.setItem(K,BAN.v)}catch{}
 if(hop||was===BAN.v)return
 const d=document.createElement('div');d.id='kawatta';const h=document.createElement('b');h.textContent='新しくなりました';d.append(h);for(const t of pc?BAN.what:BAN.what.slice(0,2)){const p=document.createElement('div');p.textContent='・'+t;d.append(p)}
 d.style.cssText='font-size:'+(pc?15:13)+'px;font-weight:500;line-height:1.7;text-shadow:0 1px 5px #000';load.append(d)}
// 遊んでいる時の短い知らせ
export function sirase(t){const e=document.createElement('div');e.setAttribute('role','status');e.textContent=t;e.style.cssText='position:fixed;z-index:30;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);padding:9px 16px;border-radius:8px;background:#0b1624e8;color:#fff;font-size:14px;font-weight:600;max-width:88vw;pointer-events:none';document.body.append(e);setTimeout(()=>e.remove(),9000)}
// 設定のいちばん上と下に出す
export function settei(menu){const s=menu.querySelector('header small');if(s)s.textContent=NA;const f=document.createElement('p');f.id='banW';f.style.cssText='margin:14px 0 0;font-size:14px;line-height:1.8';f.textContent='今回の更新：'+BAN.what.join('／');(menu.querySelector('footer')||menu).before(f)}
// PC版：遊んでいる間に新しい版ができたら知らせる（入れかわるのは次に起動した時）
if(pc&&!ura&&window.fukuiPC.tsugi){let on=false;setInterval(async()=>{if(on||document.hidden)return;if(await window.fukuiPC.tsugi()){on=true;jotai('新しい版があります。次に起動した時に変わります');sirase('新しい版ができました。ゲームを終わって、もう一度起動すると変わります')}},60000)}
