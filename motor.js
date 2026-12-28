// RP3・低音排気と無段変速の合成音。速度はm/s、回転数はrpm。走行物理は変更しない。
const sat=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,dt,t)=>a+(b-a)*(-Math.expm1(-dt/t))
export function drivetrain(A,{gain,flt,loop,osc,to,tone,burst,out,N}){
 const bus=gain(1),engine=gain(0,bus),road=gain(0,bus)
 const cabin=flt('lowpass',5600,.63,engine)
 const exhaust=gain(0,flt('highpass',36,.64,cabin))
 const intake=gain(0,flt('bandpass',495,.85,cabin))
 // 2回転を一周期にし、4気筒の燃焼圧の差と排気管の共鳴を倍音に変換。
 function firing(target,sizes,tail){
  const re=new Float32Array(97),im=new Float32Array(97)
  for(let h=1;h<re.length;h++){
   const k=h/4,a=Math.pow(1+k*k*tail,-.74),p=-Math.atan(k*.72)
   for(let j=0;j<4;j++){
    const phase=p-2*Math.PI*h*(j*.25+[0,.0008,-.0005,.0004][j])
    re[h]+=sizes[j]*a*Math.cos(phase);im[h]+=sizes[j]*a*Math.sin(phase)
   }
  }
  const o=A.createOscillator();o.setPeriodicWave(A.createPeriodicWave(re,im))
  o.frequency.value=6.4;o.connect(target);o.start();return o
 }
 const pipe=firing(exhaust,[1,.92,1.06,.97],.32),valves=firing(intake,[.85,1,.9,1.12],.042)
 // クランク軸の一次成分と燃焼の二次成分。低回転では排気の倍音を残す。
 const body=gain(0,flt('highpass',29,.69,cabin));
 const chamber=flt('lowpass',155,.74,body);
 const bass=A.createOscillator(),cos=new Float32Array(13),sin=new Float32Array(13);
 for(const [h,v] of [[2,.43],[4,1],[6,.25],[8,.62],[12,.31]]){
  const phase=-Math.atan(.18*h);
  cos[h]=v*Math.cos(phase);sin[h]=v*Math.sin(phase)
 }
 bass.setPeriodicWave(A.createPeriodicWave(cos,sin));bass.frequency.value=6.4;
 bass.connect(chamber);bass.start();
 // 排気のまとまりごとに短い圧力波を送り、消音器の低い共鳴を減衰させる。
 const muffler=gain(0,flt('highpass',32,.69,cabin)),gate=gain(0,muffler)
 const beat=A.createOscillator(),re=new Float32Array(41),im=new Float32Array(41)
 for(let j=0;j<512;j++){
  const t=j/512,a=(1-Math.exp(-145*t))*Math.exp(-5.9*t)
  for(let k=1;k<41;k++){
   const p=2*Math.PI*k*t
   re[k]+=2*a*Math.cos(p)/512;im[k]+=2*a*Math.sin(p)/512
  }
 }
 beat.setPeriodicWave(A.createPeriodicWave(re,im,{disableNormalization:true}))
 gate.gain.value=.163;beat.frequency.value=6.3;beat.connect(gate.gain);beat.start()
 const drum=A.createOscillator()
 drum.setPeriodicWave(A.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.61,.39,.17,.09])))
 drum.frequency.value=48;drum.connect(gate);drum.start()
 const kick=gain(19,drum.frequency);beat.connect(kick)
 loop(N.b,flt('bandpass',127,1.1,gain(.37,gate)),.86)
 // 負荷に合わせて吸気の低いざらつきが立ち上がる
 const pulse=gain(0,cabin),throat=flt('bandpass',96,1.24,pulse);
 loop(N.b,throat,.72)
 const block=gain(0,cabin),mech=flt('bandpass',650,1.6,block);loop(N.w,mech,.87)
 const air=gain(0,cabin),inlet=flt('bandpass',870,.86,air);loop(N.w,inlet,.61)
 const spool=gain(0,cabin),fan=osc('sine',650,spool)
 const rumble=gain(0,road),rubber=gain(0,road),spray=gain(0,road),glass=gain(0,road)
 const tread=flt('bandpass',640,.72,rubber),pavement=flt('bandpass',109,.8,rumble)
 loop(N.b,pavement,.82);loop(N.w,tread,.78)
 loop(N.w,flt('highpass',2200,.6,flt('lowpass',6700,.7,spray)),.97)
 loop(N.b,flt('bandpass',610,.5,glass),1.16)
 const scrub=gain(0,road);loop(N.w,flt('bandpass',1350,2.2,scrub),.66)
 const gear=gain(0,road),reverse=osc('sine',300,gear)
 let rpm=765,load=0,turbo=0,clock=0,lastCar=false,lastV=0,lastBrake=false,deck=false
 let latch=false;
 let crank=-2,release=0,beep=0,bump=0,step=0
 function thump(strength){
  tone(111,'sine',strength,.005,.23,bus,47)
  burst(345,1.3,strength*.73,.19,bus,.66)
  burst(2100,.74,strength*.33,.067,bus)
 }
 // ロボットの足音：低い地響きと、金属の短い音
 let fb=null;function fumu(k){const C=A,t=C.currentTime;if(!fb){fb=C.createBuffer(1,C.sampleRate*.5,C.sampleRate);const d=fb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/C.sampleRate*11)}const o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.setValueAtTime(92,t);o.frequency.exponentialRampToValueAtTime(34,t+.2);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5*k,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.34);o.connect(g);g.connect(out);o.start(t);o.stop(t+.36);for(const[f,q,v]of[[260,.8,.36],[1750,5,.09]]){const s=C.createBufferSource(),b=C.createBiquadFilter(),h=C.createGain();s.buffer=fb;s.playbackRate.value=.9+Math.random()*.2;b.type='bandpass';b.frequency.value=f;b.Q.value=q;h.gain.value=v*k;s.connect(b);b.connect(h);h.connect(out);s.start(t)}}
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
   if(car&&v>3){
    // 走行セーブから戻った場合はセル音を重ねない
    crank=clock-9;rpm=Math.min(4400,1050+v*27+v*v*.34);load=turbo=0;lastV=v;deck=o.deck
   }else if(car){crank=clock;rpm=510;load=turbo=0;lastV=v;deck=o.deck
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
  const idle=755+11*Math.sin(clock*4.7)+6*Math.sin(clock*10.1)
  // CVT：踏み込むと先に回転が上がり、巡航とアクセルオフでは低い回転へ戻る。
  const rolling=idle+moving*(295+v*27+v*v*.34)
  const pull=back?1100+v*222:1850+3020*(1-Math.exp(-v/10))
  const start=clock-crank
  const target=Math.min(5850,rolling+(pull-rolling)*load+moving*load*520+520*Math.exp(-((start-.31)**2)/.037))
  rpm=smooth(rpm,target,dt,target>rpm?.185:.39)
  const rev=sat((rpm-750)/4700)
  turbo=smooth(turbo,load*sat(rev*2.2),dt,.26)
  if(gas<.1&&turbo>.41&&clock>release){
   burst(1620,.7,turbo*(inside?.036:.071),.57,bus,.79);release=clock+.92
  }
  // 低回転では4回の燃焼を一まとまりとして、回転に合わせて消音器の圧力を変える。
  const base=rpm/120*(1+.0025*Math.sin(clock*12)+.0018*Math.sin(clock*22.9))
  to(beat.frequency,base*(1-.31*rev),.048)
  to(drum.frequency,44+rev*31+load*6+.45*Math.sin(clock*5),.04)
  to(muffler.gain,(inside?1.12:1)*(.46+.37*load-.092*rev),.046)
  to(pipe.frequency,base,.035);to(valves.frequency,base,.035)
  to(cabin.frequency,(inside?790:2130)+rev*(inside?525:2000),.18)
  to(bass.frequency,base,.035);
  to(chamber.frequency,134+rev*69+load*16,.09);
  to(body.gain,(inside?1.15:1)*(.106+.153*load+.035*rev),.073);
  to(throat.frequency,67+rev*58+load*24,.09);
  to(pulse.gain,.009+.064*load+.016*rev,.068);
  to(exhaust.gain,.065+load*.07+rev*.021,.055)
  to(intake.gain,.021+load*.064+rev*.03,.072)
  to(block.gain,.018+.05*rev,.1);to(mech.frequency,395+rev*930,.11)
  to(air.gain,.012+load*.084,.09);to(inlet.frequency,470+rev*1080,.1)
  to(fan.frequency,650+turbo*1640,.12);to(spool.gain,.0037*turbo**2,.08)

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
 return {tick,impact,fumu,get rpm(){return rpm}}
}
