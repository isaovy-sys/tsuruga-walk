export function doorControls(P,C,blocked,outside,say,room,onTransform){
 const button=document.getElementById('rpDoors'),menu=document.getElementById('rpPanel')
 const mode=C.mode={camp:0,robot:0,phase:0,move:0,want:''}
 const camp=document.getElementById('rpCamp')
 const names={left:'左スライド',right:'右スライド',side:'後ろ 横開き',up:'後ろ 上開き'}
 const travel={left:1.72,right:1.72,side:1.12,up:1.58}
 const pos=C.openings={left:0,right:0,side:0,up:0},target={...pos}
 const keys=Object.keys(pos),other={up:'side',side:'up'}
 const can=()=>!P.fly&&(P.car||Math.hypot(P.x-C.x,P.z-C.z)<6)&&!blocked()&&!C.leave&&Math.hypot(C.v,C.vs||0)<.08
 function close(){mode.launch=null;mode.want="";for(const k of keys)target[k]=0}
 function choose(kind,launch=false){
  if(!launch&&mode.launch)return say("飛行モードをもう一度押すと取り消せます")
  if(mode.boost)return say('着地してから変形してください')
  if(!can()&&!(launch&&P.car&&!P.fly&&!blocked()&&!C.leave)){if(P.car&&Math.hypot(C.v,C.vs||0)>=.08)say('車を止めてから変形してください');else if(P.car&&blocked())say('少し待ってください','前の変形が終わるところです');return}
  if(mode.want===kind){close();menu.hidden=true;return}
  if(mode.want||mode.camp||mode.robot)return say('先に装備を収納してください')
  if(kind==='robot'&&!P.car)return say('乗車してから変形してください')
  if(keys.some(k=>pos[k]||target[k]))return say('まずドアを全部閉じてください')
  if(!room(kind))return say('周りにスペースが必要です','平らで広い場所に移動してください')
  if(P.car)outside(launch?'takeoff':kind)
  mode.want=kind;menu.hidden=true
  if(kind==='camp'){target.up=target.left=1;say('キャンプ設営','降りてタープ側へ回れます')}
  else if(launch)say('ロボットに変形')
  else say('ロボットに変形')
 }
 mode.select=choose
 mode.reset=()=>{if(mode.robot>0&&mode.robot<1)onTransform?.(mode.robot,mode.robot);mode.attack=null;mode.boost=null;mode.liftY=mode.jump=mode.squat=mode.thrust=mode.clearance=0;close();for(const k of keys)pos[k]=0;mode.camp=mode.robot=mode.phase=mode.move=mode.v=mode.run=mode.turn=0;menu.hidden=true}
 function paint(){
  camp.textContent=mode.want==='camp'?'キャンプ撤収':'キャンプ'
  camp.setAttribute('aria-pressed',String(mode.want==='camp'))
  document.getElementById('rpClose').textContent=mode.want?'全部収納':'全部閉じる'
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
  if(e.target===camp)return choose("camp")
  if(k){
   if(mode.camp||mode.robot||mode.want)return say("先に装備を収納してください")
   if(other[k])target[other[k]]=0
   target[k]=1-target[k]
   if(P.car)outside()
  }else if(e.target.id==='rpClose')close()
  else menu.hidden=true
  paint()
 }
 let display='normal'
 const labels=new Map()
 function controls(){
  const type=mode.robot&&!mode.launch?'robot':mode.camp?'camp':'normal'
  if(type===display)return
  display=type
  document.body.classList.toggle('rpRobot',type==='robot')
  document.body.classList.toggle('rpCamping',type==='camp')
  for(const [id,text] of Object.entries({view:'視点'})){
   const b=document.getElementById(id)
   if(!labels.has(b))labels.set(b,b.innerHTML)
   b.innerHTML=(type==='robot'||type==='camp'&&id==='view')?text:labels.get(b)
   if(type==='normal'&&id==='view')b.textContent='運転席'
  }
 }
 return function update(dt){
  controls();button.hidden=!!mode.launch||!can()||!!mode.robot||mode.want==='robot'
  if(button.hidden)menu.hidden=true
  if(P.fly)mode.reset()
  if(!mode.launch&&!mode.want&&(Math.hypot(C.v,C.vs||0)>=.08||P.car&&(C.leave||blocked())))close()
  const previous=mode.robot
  mode.robot=Math.max(0,Math.min(1,mode.robot+dt*(mode.want==='robot'?.42:mode.v?0:-.52)))
  if(previous!==mode.robot||mode.robot>0&&mode.robot<1)onTransform?.(previous,mode.robot)
  mode.camp=Math.max(0,Math.min(1,mode.camp+dt*(mode.want==='camp'?.33:-.44)))
  let active=false
  for(const k of keys){
   if(mode.camp&&!mode.want)continue
   if(target[k]&&pos[other[k]]>0)continue
   const step=dt/travel[k]
   pos[k]=target[k]?Math.min(1,pos[k]+step):Math.max(0,pos[k]-step)
   active ||= !!(pos[k]||target[k])
  }
  active ||= !!(mode.camp||mode.robot||mode.want)
  button.classList.toggle('ajar',active)
  if(P.car&&active&&!mode.launch){C.v=C.vs=C.yr=C.dr=0}
  return active
 }
}