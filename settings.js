// 操作中の設定は端末ごとに保持する。
import {shutten} from './oto-shutten.js'
export function options(store){
 const prefs={}
 const rows=[
 ['who','主人公',[[0,'男性'],[1,'女性']],0],
 ['limit','最高速度',[80,120,160,200,240].map(v=>[v,v+' km/h']),160],
 ['collision','車の当たり判定',[[0,'すべて有効'],[1,'ほかの車を通過'],[2,'車と建物を通過']],0],
 ['accel','加速',[[.75,'ゆったり'],[1,'標準'],[1.65,'スポーツ']],1],
 ['steer','ハンドル感度',[[.7,'おだやか'],[1,'標準'],[1.25,'機敏']],1],
 ['look','右スティックの速さ',[[0,'ゆっくり'],[1,'標準'],[2,'速い']],1],
 ['inv','右スティックの上下',[[0,'標準'],[1,'反対']],0],
 ['mm','ミニマップの大きさ',[[0,'小'],[1,'中'],[2,'大']],1],
 ['mk','名所のしるし',[[0,'出さない'],[1,'飛行中だけ'],[2,'いつも']],1],
 ['q','画質',[[0,'軽い'],[1,'ふつう'],[2,'きれい'],...(window.fukuiPC?[[3,'最高（PC）']]:[])],window.fukuiPC?3:2],
 ['motorVolume','自分の車の音',[[0,'なし'],[.45,'控えめ'],[1,'標準'],[1.4,'大きめ']],1],
 ['snd','効果音',[[1,'あり'],[0,'なし']],1]
 ]
 const reload=()=>{for(const [k,,choices,d] of rows){
  const v=store.get(k,d)
  prefs[k]=choices.some(([a])=>a===v)?v:d
 }}
 reload()
 const box=document.getElementById('settings')
 return {prefs,reload,bind({pause,change,read}){
  for(const [k,label,choices] of rows){
   const el=document.createElement('label'),select=document.createElement('select')
   select.name=k
   for(const [value,title] of choices)select.add(new Option(title,value))
   select.onchange=()=>{prefs[k]=+select.value;store.set(k,prefs[k]);change(k,prefs[k])}
   el.append(label,select);box.querySelector('section').append(el)
  }
  const update=box.querySelector('footer')
  if(window.fukuiPC){
   const full=document.createElement('button'),end=document.createElement('button'),info=document.createElement('span')
   const show=v=>full.textContent=v?'窓にする':'全画面にする'
   window.fukuiPC.full().then(show);window.fukuiPC.onFull(show)
   full.onclick=()=>window.fukuiPC.full(full.textContent==='全画面にする').then(show)
   end.textContent='ゲームを終了';end.onclick=()=>window.fukuiPC.quit()
   const gl=document.getElementById('c').getContext('webgl2'),x=gl?.getExtension('WEBGL_debug_renderer_info'),name=x?String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)):''
   info.textContent='使用中：'+(name.match(/(?:GeForce|Radeon|Intel|Arc)[^(,/]*/)?.[0].trim()||'標準')+'。人の数や描く距離は、画質を変えて開きなおすと変わります。'
   update.append(full,end,info)
  }else if(location.hostname==='appassets.androidplatform.net'){
   const link=document.createElement('a')
   link.href='#'
   link.textContent='最新版を開く'
   update.append(link,'Google ドライブからダウンロードして上書き更新')
  }else{
   const button=document.createElement('button')
   button.onclick=()=>{
    const source=document.getElementById('updateCheck')
    if(source)source.click()
    else if(window.fukuiNaka)window.fukuiNaka.yomi()
    else (location.search?location.replace(location.pathname):location.reload())
   }
   const sync=()=>{
    const source=document.getElementById('updateCheck')
    button.textContent=source?.textContent||'再読み込み'
    button.disabled=!!source?.disabled
    status.textContent=source?.nextElementSibling?.textContent||''
   }
   const status=document.createElement('span')
   update.append(button,status)
   new MutationObserver(sync).observe(document.querySelector('#menu header').parentElement,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['disabled']})
   sync()
  }
  shutten(update)
  document.getElementById('gear').onclick=()=>{
   Object.assign(prefs,read())
   for(const el of box.querySelectorAll('select'))el.value=prefs[el.name]
   pause(true);box.showModal()
  }
  box.querySelector('button').onclick=()=>box.close()
  box.onclose=()=>pause(false)
 }}
}