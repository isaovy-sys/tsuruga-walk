// 1.5Lターボを思わせる合成音。速度はm/s、回転数はrpm。走行物理は変更しない。
const sat=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,dt,t)=>a+(b-a)*(-Math.expm1(-dt/t))
export function drivetrain(A,{gain,flt,loop,osc,to,tone,burst,out,N}){
 const bus=gain(1),engine=gain(0,bus),road=gain(0,bus)
 const cabin=flt('lowpass',5600,.63,engine)
 // 爆発の速さ（4気筒は毎分回転数÷30）を基本にした波。気筒の音量はそろえ、うなりを作らない。
 // やわらかい波（低回転）と、荒い波（踏みこんだ時）を混ぜる
 function wave(target,n,amp,spread){
  const re=new Float32Array(n+1),im=new Float32Array(n+1)
  for(let k=1;k<=n;k++){const p=spread*k*k*.61;re[k]=amp(k)*Math.cos(p);im[k]=amp(k)*Math.sin(p)}
  const o=A.createOscillator();o.setPeriodicWave(A.createPeriodicWave(re,im));o.frequency.value=26;o.connect(target);o.start();return o
 }
 const soft=gain(0,flt('highpass',62,.7,cabin)),hum=wave(soft,24,k=>[0,.5,1,.52,.66,.3,.4,.2,.24][k]??.5*k**-1.25,1)
 const hard=gain(0,flt('highpass',70,.7,cabin)),p1=A.createBiquadFilter(),p2=A.createBiquadFilter()
 for(const[q,f,v,Q]of[[p1,430,7,1.5],[p2,1250,5,1.3]]){q.type='peaking';q.frequency.value=f;q.gain.value=v;q.Q.value=Q}
 p1.connect(p2);p2.connect(hard);const rasp=wave(p1,52,k=>k**-.82*(k%2?.8:1),.35)
 const low=gain(0,cabin),sub=wave(flt('lowpass',190,.7,low),4,k=>[0,1,.45,.16,.08][k],0)
 // 吸気の音、タービンの高い笛の音と風切り音
 const air=gain(0,cabin),inlet=flt('bandpass',870,.8,air);loop(N.w,inlet,.61)
 const spool=gain(0,engine),fan=osc('sine',2300,spool),fan2=osc('sine',2300,gain(.33,spool))
 const hiss=gain(0,engine),blade=flt('bandpass',3600,1.5,hiss);loop(N.w,blade,1)
 // アクセルを戻した時に圧力が抜ける音「プシュルル」
 function blow(s){const t=A.currentTime,puff=(at,f,f2,q,pk,d)=>{const n=A.createBufferSource(),g=A.createGain(),b=flt('bandpass',f,q,g);n.buffer=N.w;n.connect(b);g.connect(engine);b.frequency.setValueAtTime(f,t+at);b.frequency.exponentialRampToValueAtTime(f2,t+at+d);g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(.0001,t+at);g.gain.linearRampToValueAtTime(pk,t+at+.008);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);n.start(t+at,Math.random()*2);n.stop(t+at+d+.05)}
  puff(0,4300,2300,.8,.34*s,.34);for(let i=0;i<6;i++)puff(.075+i*.047,1750-i*130,1150-i*90,2.6,.3*s*.8**i,.042)}
 const rumble=gain(0,road),rubber=gain(0,road),spray=gain(0,road),glass=gain(0,road)
 const tread=flt('bandpass',640,.72,rubber),pavement=flt('bandpass',109,.8,rumble)
 loop(N.b,pavement,.82);loop(N.w,tread,.78)
 loop(N.w,flt('highpass',2200,.6,flt('lowpass',6700,.7,spray)),.97)
 loop(N.b,flt('bandpass',610,.5,glass),1.16)
 const scrub=gain(0,road);loop(N.w,flt('bandpass',1350,2.2,scrub),.66)
 const gear=gain(0,road),reverse=osc('sine',300,gear)
 let rpm=765,load=0,turbo=0,gearN=0,shift=-2,clock=0,lastCar=false,lastV=0,lastBrake=false,deck=false
 let latch=false;
 let crank=-2,release=0,beep=0,bump=0,step=0
 function thump(strength){
  tone(111,'sine',strength,.005,.23,bus,47)
  burst(345,1.3,strength*.73,.19,bus,.66)
  burst(2100,.74,strength*.33,.067,bus)
 }
 function impact(speed){
  if(clock<bump||speed<1.25)return
  bump=clock+.48
  const s=.08+sat((speed-1)/16)*.28
  thump(s);burst(780,.9,s,.28,bus,.76)
  tone(256,'sine',s*.23,.012,.31,bus,174,.028)
 }
 function tick(dt,o){
  const {car,C,first,wet,snow}=o
  const v=Math.abs(C.v),inside=car&&first,back=C.v<-.23
  clock+=dt
  to(bus.gain,o.motorVolume??1,.08)
  if(C.doorTime&&!latch){
   burst(1450,1.36,.084,.082,bus);latch=true
  }else if(latch&&!C.doorTime){
   thump(.205);burst(760,1.35,.082,.094,bus);latch=false
  }
  if(car!==lastCar){
   if(car&&v>3){crank=clock-9;rpm=1600;load=turbo=0;gearN=0;const top=[8.6,14.6,22,30.5,42,68];while(gearN<5&&v>top[gearN]*.7)gearN++;deck=o.deck}else if(car){crank=clock;rpm=510;load=turbo=0;gearN=0;deck=o.deck
    if(!latch){burst(1160,1.4,.088,.18,bus);thump(.17)}
    tone(86,'triangle',.055,.043,.36,bus,178,.115)
   }else if(!latch){thump(.11);burst(1630,1,.06,.12,bus)}
   lastCar=car;step=0
  }
  to(engine.gain,car?(inside?.78:1):0,car?.085:.22)
  to(road.gain,car?(inside?.68:1):0,.12)
  if(!car)return
  const brake=!!C.br,gas=back?(C.reverseInput||0):brake?0:sat(o.gas||0)
  const speed=sat(v/34),moving=sat(v/2.5),drag=sat((v-lastV)/Math.max(dt,.002)/5)
  lastV=v
  load=smooth(load,gas*(.63+.37*drag),dt,gas>load?.105:.16)
  // 踏みこむと段ごとに回転を引っぱって変速し、流す時は低い回転に落ち着く
  const idle=790+5*Math.sin(clock*1.3),top=[8.6,14.6,22,30.5,42,68],hold=.42+.58*load
  if(back||v<1)gearN=0
  else if(clock-shift>.45){
   if(gearN<5&&v>top[gearN]*hold*.985){gearN++;shift=clock;if(turbo>.5&&load>.45){blow(turbo*(inside?.42:.62));turbo*=.72}}
   else if(gearN>0&&v<top[gearN-1]*hold*.8){gearN--;shift=clock}
  }
  const start=clock-crank,ride=back?1100+v*330:5900*v/top[gearN],launch=1250+1750*load
  const target=Math.min(6100,Math.max(idle,moving>.02||gas?Math.max(ride,gearN?0:(gas>.03?launch:0)):0)+560*Math.exp(-((start-.31)**2)/.037))
  rpm=smooth(rpm,target,dt,target>rpm?.11:clock-shift<.4?.075:.24)
  const rev=sat((rpm-790)/5000)
  const want=load*sat(.12+rev*1.55);turbo=smooth(turbo,want,dt,want>turbo?.42:.3)
  if(gas<.12&&turbo>.36&&clock>release){blow(sat(turbo*1.1)*(inside?.62:1));release=clock+.8;turbo*=.4}
  const f=rpm/30,vol=inside?.92:1
  to(hum.frequency,f,.03);to(rasp.frequency,f,.03);to(sub.frequency,f,.03)
  to(soft.gain,vol*(.13+.1*rev+.06*load),.06)
  to(hard.gain,vol*(.012+.2*load*(.35+.65*rev)+.05*rev),.06)
  to(low.gain,vol*sat((f-44)/50)*(.12+.26*load),.08)
  to(p1.frequency,360+rev*330,.1);to(p2.frequency,980+rev*1150,.1)
  to(cabin.frequency,(inside?1250:3000)+rev*(inside?1150:3600)+load*600,.12)
  to(air.gain,vol*(.006+load*(.05+.075*rev)),.08);to(inlet.frequency,520+rev*1250,.1)
  const tf=2100+turbo*5600;to(fan.frequency,tf,.05);to(fan2.frequency,tf*1.52,.05)
  to(spool.gain,vol*.034*turbo**1.6,.06);to(blade.frequency,2800+turbo*3400,.08);to(hiss.gain,vol*.085*turbo**1.5*(.3+.7*load),.07)

  const roll=Math.sqrt(speed)*moving,ice=sat(snow||0),rough=o.rough||0
  to(pavement.frequency,190+speed*150,.18)
  to(rumble.gain,roll*(.05+.03*rough+.03*ice),.14)
  to(tread.frequency,(470+speed*520)*(1-.33*ice),.17)
  to(rubber.gain,roll*(.078+.045*rough+.045*ice),.15)
  to(spray.gain,wet?roll*(inside?.055:.093)*(1-.8*ice):0,.13)
  to(glass.gain,speed**1.75*.31,.26)
  const lateral=v*v*Math.abs(Math.tan(C.st||0))/2.89
  to(scrub.gain,roll*(.12*sat((lateral-5)/8)+(brake?.054:0)),.075)
  if(brake&&!lastBrake&&v>1.6)burst(820,.6,.048,.22,bus)
  lastBrake=brake
  to(reverse.frequency,224+v*86,.064);to(gear.gain,back?.017*moving:0,.045)
  if(back&&inside&&clock>=beep){tone(970,'sine',.047,.009,.32,bus);beep=clock+.91}
  if(!back)beep=0
  if(deck!==o.deck){
   deck=o.deck
   if(v>2&&clock>step){step=clock+.65
    thump(.033+roll*.052);tone(92,'sine',.046*roll,.005,.147,bus,51,2.89/v)
   }
  }
 }
 return {tick,impact,get rpm(){return rpm}}
}
