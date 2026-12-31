// 試聴用のステレオ原音。前半は首の固定、後半は低めの収納音を含む。
export function transformation(context,output){
 let buffer=null,active=null
 fetch(new URL('./rp3-transform.bin',import.meta.url))
  .then(response=>{
   if(!response.ok)throw Error(String(response.status))
   return response.arrayBuffer()
  })
  .then(bytes=>context.decodeAudioData(bytes))
  .then(decoded=>{buffer=decoded})
  .catch(error=>console.warn('スパーダ変形音の読み込み',error))

 function stop(){
  if(!active)return
  const now=context.currentTime
  active.level.gain.cancelScheduledValues(now)
  active.level.gain.setTargetAtTime(0,now,.006)
  active.source.stop(now+.032)
  active=null
 }
 function follow(previous,next){
  if(!buffer||context.state!=='running')return
  if(previous===next){
   if(next>0&&next<1)stop()
   return
  }
  const opening=next>previous
  // 動画と同じ開始時刻。途中で向きが変われば、その姿勢に対応する位置へ移る。
  const offset=opening?.66+previous/.42:4.8+(1-previous)/.52
  const now=context.currentTime
  if(active&&opening===active.opening&&Math.abs(now-active.start-offset)<.105)return
  stop()
  const source=context.createBufferSource()
  const level=context.createGain()
  source.buffer=buffer
  source.connect(level)
  level.connect(output)
  level.gain.setValueAtTime(0,now)
  level.gain.linearRampToValueAtTime(.93,now+.008)
  active={source,level,opening,start:now-offset}
  source.onended=()=>{
   if(active?.source===source)active=null
   source.disconnect()
   level.disconnect()
  }
  // ロック後の金属の余韻を残し、次の動作の音に入る前に切る。
  source.start(now,offset,(opening?3.96:buffer.duration)-offset)
 }
 return {follow,stop}
}

// ロボットの足音・戦闘・離着陸。鉄や油圧の録音を遅くして重ねた物（tools/oto/tsukuru.py の「ロボット」）。当たる時刻は動きと同じ
const NAME={foot:'rAshi',punch:'rPan',kick:'rKeri',guard:'rMamo',launch:'rTobi',land:'rOri',collision:'rButsu'}
export function robotEffects(context,output,K){
 const enclosure=context.createBiquadFilter()
 enclosure.type='lowpass'
 enclosure.frequency.value=5200
 enclosure.Q.value=.5
 enclosure.connect(output)
 let step=0
 return (kind,power=1,pan=0)=>{
  if(!Object.hasOwn(NAME,kind)||!Number.isFinite(power)||!Number.isFinite(pan))return
  let to=enclosure
  if(context.createStereoPanner){to=context.createStereoPanner();to.pan.value=Math.max(-.41,Math.min(.41,pan*.82));to.connect(enclosure)}
  K.one(NAME[kind]+(kind==='foot'?step++%3:''),to,Math.max(0,Math.min(1.1,power))*(kind==='foot'?.62:.8),kind==='foot'||kind==='land'||kind==='launch'?.97+Math.random()*.06:1)
 }
}
