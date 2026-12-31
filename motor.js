// 自分の車の音。直列4気筒の試験台の録音を、回転数と踏みこみに合わせて重ねる（回転数の決め方はCodexの無段変速のまま）
// 速度はm/s、回転数はrpm。走行物理は変更しない
const sat=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,dt,t)=>a+(b-a)*(-Math.expm1(-dt/t))
export function drivetrain(A,{K,gain,flt,osc,to,tone,out}){
 const bus=gain(1,out),engine=gain(0,bus),road=gain(0,bus)
 // 車体ごし：外は金属の細かい音を少し丸め、車内は低い音だけが残る
 const cabin=flt('lowpass',3600,.6,engine),low=flt('lowshelf',130,0,cabin),face=flt('peaking',1900,.8,low);low.gain.value=3;face.gain.value=-3
 const SET={on:[0,1,2,3,4,5],ex:[0,1,2,3,4],off:[0,1,2,3,4]},E={}
 for(const k in SET)E[k]=SET[k].map(j=>K.loop(k+j,face))
 const all=Object.values(E).flat();let run=false,rest=0
 // 頭の位相をそろえて作ってあるので、いっせいに頭から鳴らし、同じ割合で速さを変える（打ち消し合わない）
 const start=()=>{if(run||!K.has('on0'))return;const t=A.currentTime+.03;for(const q of all){q.rate(rpm/30/q.f);q.on(t,0)}run=true},stop=()=>{if(!run)return;for(const q of all)q.end();run=false}
 const kasane=(L,f,v)=>{let i=0;while(i<L.length-2&&f>L[i+1].f)i++;const x=sat(Math.log(f/L[i].f)/Math.log(L[i+1].f/L[i].f));L.forEach((q,j)=>q.oto(j===i?v*Math.pow(1-x,.62):j===i+1?v*Math.pow(x,.62):0,f/q.f))}
 for(const q of all){let v0=0,r0=0;q.oto=(v,r)=>{if(Math.abs(v-v0)>.003*Math.max(v,v0)){q.g.gain.setTargetAtTime(v,A.currentTime,.05);v0=v}q.haya(r)};q.haya=r=>{if(Math.abs(r-r0)>.0003){q.rate?.(r);r0=r}}}
 const rIn=K.loop('uchi',road),rf=flt('lowpass',5200,.6,road),rOut=K.loop('soto',rf),wind=K.loop('kaze',road),hz=flt('highpass',1700,.6,road),spray=K.loop('ame',hz)
 const skid=gain(1,road),kS=[K.loop('skA',skid),K.loop('skB',skid),K.loop('skC',skid)]
 const spool=gain(0,cabin),fan=osc('sine',650,spool),gear=gain(0,road),reverse=osc('sine',300,gear)
 let rpm=765,load=0,turbo=0,clock=0,lastCar=false,lastV=0,deck=false,latch=false,crank=-9,release=0,beep=0,bump=0,step=0,slip=0,hop=0
 const DO={left:0,right:0,side:0,up:0},UG={left:0,right:0,side:0,up:0}
 // 窓ごしに聞く時は、こもらせる
 const uchi=flt('lowpass',2600,.6,bus)
 function impact(speed){
  if(clock<bump||speed<1.25)return
  bump=clock+.48;const s=sat((speed-1)/16),r=.94+Math.random()*.12
  K.one('gon',bus,.35+.5*s,r);if(speed>4)K.one('gan2',bus,.18+.62*s,r*(1.06-.16*s));if(speed>9)K.one('gan1',bus,.3+.7*s,r)
 }
 function fumu(k){K.one('rAshi'+(step++%3),bus,.6*k)}
 function tick(dt,o){
  const {car,C,first,wet,snow}=o,v=Math.abs(C.v),inside=car&&first,back=C.v<-.23
  clock+=dt;to(bus.gain,o.motorVolume??1,.08)
  const near=car?1:1/(1+((o.dC||0)/5)**2)
  // 運転席のドア。0秒で開き、1.07秒で閉まる
  if(C.doorTime&&!latch){K.one('dAke',inside?uchi:bus,.5*near);latch=true}
  else if(latch&&!C.doorTime){K.one(inside?'dUchi':'dShi',bus,.75*near);latch=false}
  // スライドドアとわくわくゲート
  const W=C.openings;if(W)for(const k in DO){const p=W[k],g=p>DO[k]+1e-4?1:p<DO[k]-1e-4?-1:0
   if(g&&g!==UG[k]){if(k==='left'||k==='right')K.one('suberi',bus,.62*near,g>0?1:.97);else if(g>0)K.one('dAke',bus,.5*near,.86)}
   if(!g&&UG[k]<0&&!p&&(k==='side'||k==='up'))K.one('dShi',bus,.85*near,.84)
   UG[k]=g;DO[k]=p}
  if(car!==lastCar){
   if(car&&v>3){crank=clock-9;rpm=Math.min(4400,1050+v*27+v*v*.34);load=turbo=0;lastV=v;deck=o.deck}
   else if(car){crank=clock;rpm=510;load=turbo=0;lastV=v;deck=o.deck;K.one('seru',cabin,inside?.55:.7)}
   lastCar=car
  }
  const start_=clock-crank
  if(car){rest=0;start()}else if(run&&(rest+=dt)>2.2)stop()
  // かかるまではセルの録音、かかったら回転ごとの録音へ渡す
  const kakaru=start_>5?1:sat((start_-(o.gas>.1?.55:.8))/.45)
  to(engine.gain,car?(inside?.8:1):0,car?.085:.3);to(road.gain,car?1:0,.12)
  if(!car)return
  const brake=!!C.br,gas=back?(C.reverseInput||0):brake?0:sat(o.gas||0)
  const speed=sat(v/34),moving=sat(v/2.5),drag=sat((v-lastV)/Math.max(dt,.002)/5)
  lastV=v;load=smooth(load,gas*(.63+.37*drag),dt,gas>load?.105:.16)
  const idle=755+11*Math.sin(clock*4.7)+6*Math.sin(clock*10.1)
  // CVT：踏み込むと先に回転が上がり、巡航とアクセルオフでは低い回転へ戻る。
  const rolling=idle+moving*(295+v*27+v*v*.34),pull=back?1100+v*222:1850+3020*(1-Math.exp(-v/10))
  const target=Math.min(5850,rolling+(pull-rolling)*load+moving*load*520+520*Math.exp(-((start_-1.05)**2)/.09))
  rpm=smooth(rpm,target,dt,target>rpm?.185:.39)
  const rev=sat((rpm-750)/4700),f=rpm/30,vol=(.30+.34*load+.30*rev)*kakaru*(inside?1.15:1)
  turbo=smooth(turbo,load*sat(rev*2.2),dt,.26)
  if(gas<.1&&turbo>.41&&clock>release){K.one('push',cabin,turbo*(inside?.10:.2),.95+Math.random()*.1);release=clock+.92}
  if(run){const a=sat(load*1.25);kasane(E.on,f,vol*Math.sqrt(a)*.9);kasane(E.ex,f,vol*Math.sqrt(a)*(inside?.5:.72));kasane(E.off,f,vol*Math.sqrt(1-a)*(.82-.18*rev))}
  to(cabin.frequency,(inside?720:2300)+rev*(inside?620:2300)+load*(inside?250:900),.12)
  to(fan.frequency,900+turbo*3900,.12);to(spool.gain,.0032*turbo**2,.08)
  // 路面：車内と外で別の録音。荒れた路面は大きく、雪はこもる
  const roll=Math.sqrt(speed)*moving,ice=sat(snow||0),rough=o.rough||0,k=1+rough*.7
  rIn.set(inside?roll*.62*k:0,.72+speed*.5,.14);rOut.set(inside?0:roll*.40*k*(1-.35*ice),.66+speed*.62,.14)
  to(rf.frequency,(1500+speed*5200)*(1-.6*ice),.2)
  spray.set(wet?roll*(inside?.10:.30)*(1-.8*ice):0,.9+speed*.3,.14);wind.set(speed**1.75*(inside?.42:.55),.8+speed*.35,.26)
  // 荒れた所では、ときどき車体がコトッと鳴る
  if(rough>.4&&v>3&&clock>hop){hop=clock+(.12+Math.random()*.5)/(.4+speed);K.one('tsugi',inside?uchi:bus,(.05+.16*speed)*rough*(.5+Math.random()),.8+Math.random()*.4)}
  // タイヤの鳴き。ぬれた道と雪ではほとんど鳴かず、こすれる音だけ
  const lateral=v*v*Math.abs(Math.tan(C.st||0))/2.89;slip=Math.max(C.slide||0,.34*sat((lateral-6.5)/5)*moving,brake&&v>13?.16:0)
  const s=slip>.08?slip*(wet?.22:1)*(ice>.4?.12:1)*(inside?.62:1):0,p=.94+Math.min(.16,Math.hypot(C.v,C.vs||0)*.006)
  kS[0].set(s*.62,p*(1+.02*Math.sin(clock*7)),.05);kS[1].set(s>.4?(s-.4)*.85:0,p*(1.02+.03*Math.sin(clock*4.3)),.06);kS[2].set((C.slide||0)>.1?s*.72:0,p*.95,.05)
  to(reverse.frequency,224+v*86,.064);to(gear.gain,back?.012*moving:0,.045)
  if(back&&inside&&clock>=beep){tone(970,'sine',.047,.009,.32,bus);beep=clock+.91}
  if(!back)beep=0
  // 橋の継ぎ目：前輪と後輪で2回
  if(deck!==o.deck){deck=o.deck;if(v>2&&clock>step){step=clock+.65;const g=(.12+roll*.3)*(inside?1:.7);K.one('tsugi',bus,g,1.05);K.one('tsugi',bus,g*.85,.95,2.89/v)}}
 }
 return {tick,impact,fumu,bus,get rpm(){return rpm}}
}
