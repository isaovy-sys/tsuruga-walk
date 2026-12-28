export function doorControls(P,C,blocked,outside){
 const button=document.getElementById('rpDoors'),menu=document.getElementById('rpPanel')
 const names={left:'左スライド',right:'右スライド',side:'後ろ 横開き',up:'後ろ 上開き'}
 const travel={left:1.72,right:1.72,side:1.12,up:1.58}
 const pos=C.openings={left:0,right:0,side:0,up:0},target={...pos}
 const keys=Object.keys(pos),other={up:'side',side:'up'}
 const can=()=>!P.fly&&(P.car||Math.hypot(P.x-C.x,P.z-C.z)<6)&&!blocked()&&!C.leave&&Math.hypot(C.v,C.vs||0)<.08
 function close(){for(const k of keys)target[k]=0}
 function paint(){
  for(const b of menu.querySelectorAll('[data-door]')){
   const k=b.dataset.door
   b.textContent=names[k]+'　'+(target[k]?'閉じる':'開く')
   b.setAttribute('aria-pressed',String(!!target[k]))
  }
 }
 button.onclick=()=>{if(can()){menu.hidden=!menu.hidden;paint()}}
 menu.onclick=e=>{
  if(!can())return
  const k=e.target.dataset.door
  if(k){
   if(other[k])target[other[k]]=0
   target[k]=1-target[k]
   if(P.car)outside()
  }else if(e.target.id==='rpClose')close()
  else menu.hidden=true
  paint()
 }
 return function update(dt){
  button.hidden=!can()
  if(button.hidden)menu.hidden=true
  if(P.fly||Math.hypot(C.v,C.vs||0)>=.08||P.car&&(C.leave||blocked()))close()
  let active=false
  for(const k of keys){
   if(target[k]&&pos[other[k]]>0)continue
   const step=dt/travel[k]
   pos[k]=target[k]?Math.min(1,pos[k]+step):Math.max(0,pos[k]-step)
   active ||= !!(pos[k]||target[k])
  }
  button.classList.toggle('ajar',active)
  if(P.car&&active){C.v=C.vs=C.yr=C.dr=0}
  return active
 }
}