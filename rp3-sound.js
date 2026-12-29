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

const duration={foot:.53,punch:.40,kick:.56,guard:.29,launch:1.11,land:.69,collision:.58}

const TAU=2*Math.PI
const envelope=(t,attack,decay)=>t<0?0:Math.min(1,t/attack)*Math.exp(-t/decay)

// 薄板、フレーム、路面で減衰の速さを変える。振動は衝突した瞬間にだけ励起する。
function makeSound(context,kind,variant){
 const rate=context.sampleRate,length=duration[kind]
 const clip=context.createBuffer(1,Math.ceil(rate*length),rate)
 const wave=clip.getChannelData(0)
 let seed=18732+variant*609+kind.charCodeAt(0)*523
 const events=[]
 function layer(delay,amplitude,modes,grit=0,tail=.045){
  events.push({delay,amplitude,grit,tail,modes})
 }
 const steel=[[127,.065,.50],[263,.027,.29],[481,.018,.17],[917,.008,.12]]
 const frame=[[56,.139,.57],[95,.093,.35],[167,.052,.23],[328,.029,.09]]
 const sole=[[43+3*variant,.157,.58],[70+2*variant,.104,.41],[112,.087,.28],[218,.037,.12]]
 const latch=(delay,amp)=>layer(delay,amp,steel,.18,.02)
 const mass=(delay,amp)=>layer(delay,amp,frame,.09,.055)
 switch(kind){
  case 'foot':
   layer(.004,1,sole,.22,.083)
   mass(.024+variant*.009,.39);latch(.061+variant*.012,.2);break
  case 'punch':
   mass(.108,.56);latch(.12,.52);break
  case 'kick':
   layer(.212,.92,sole,.19,.06);latch(.24,.41);mass(.271,.32);break
  case 'guard':
   latch(.078,.82);mass(.09,.46);break
  case 'launch':
   latch(.04,.38);mass(.091,.7);break
  case 'land':
   layer(.002,1.15,sole,.25,.09);mass(.058,.65);latch(.106,.48);break
  case 'collision':
   mass(.006,1.09);latch(.022,.74);mass(.069,.48);latch(.131,.59);break
 }
 let low=0,wind=0,grain=0
 const sweep=kind==='punch'?.108:kind==='kick'?.212:kind==='guard'?.078:0
 for(let i=0;i<wave.length;i++){
  const t=i/rate,u=t/length
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const noise=seed/2147483648-1
  low+=(noise-low)*.021
  wind+=(noise-wind)*.068
  grain+=(noise-grain)*.30
  const mid=grain-wind
  let sum=0
  for(const {delay,amplitude,modes,grit,tail} of events){
   const age=t-delay
   if(age<0||age>.50)continue
   let vibration=0
   for(const [hz,decay,strength] of modes){
    vibration+=Math.sin(TAU*hz*age+.09*Math.sin(TAU*23*age))*strength*envelope(age,.005,decay)
   }
   sum+=amplitude*(vibration+grit*(1.8*mid+wind)*envelope(age,.002,tail))
  }
  if(sweep&&t<sweep){
   sum+=Math.sin(Math.PI*t/sweep)**2*(1.9*wind+mid*.76)
  }
  if(kind==='launch'){
   const pressure=Math.min(1,t/.25)*(1-u)**1.5
   sum+=pressure*(3.6*low+1.35*wind+.94*mid)*(1+.13*Math.sin(TAU*35*t))
  }
  wave[i]=Math.tanh(sum*.90)*Math.min(1,i/72,(wave.length-1-i)/484)
 }
 return clip
}

export function robotEffects(context,output){
 const cache=new Map()
 const enclosure=context.createBiquadFilter()
 enclosure.type='lowpass'
 enclosure.frequency.value=1100
 enclosure.Q.value=.66
 enclosure.connect(output)
 let step=0
 return (kind,power=1,pan=0)=>{
  if(!Object.hasOwn(duration,kind)||!Number.isFinite(power)||!Number.isFinite(pan))return
  const variant=kind==='foot'?step++%3:0
  const key=kind+variant
  if(!cache.has(key))cache.set(key,makeSound(context,kind,variant))
  const source=context.createBufferSource(),level=context.createGain()
  source.buffer=cache.get(key)
  level.gain.value=Math.max(0,Math.min(1.1,power))*(kind==='foot'?.64:.68)
  source.connect(level)
  if(context.createStereoPanner){
   const stereo=context.createStereoPanner()
   stereo.pan.value=Math.max(-.41,Math.min(.41,pan*.82))
   level.connect(stereo)
   stereo.connect(enclosure)
  }else level.connect(enclosure)
  source.start()
 }
}
