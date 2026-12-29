import {drivetrain} from './motor.js'
import {robotEffects,transformation} from './rp3-sound.js'
// 音はぜんぶ、その場で合成する（録音は使っていない）
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=Math.random;
export function sound(){let A=null,out,on=true;const N={},Z={};const now=()=>A.currentTime;
 const nz=(sec,brown)=>{const n=A.sampleRate*sec|0,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=rnd()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.4}else d[i]=w}const f=Math.min(4000,n/4|0);for(let i=0;i<f;i++)d[i]=d[i]*(i/f)+d[n-f+i]*(1-i/f);return b};
 const gain=(v,to=out)=>{const g=A.createGain();g.gain.value=v;g.connect(to);return g},flt=(type,f,q,to)=>{const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b},loop=(buf,to,r=1)=>{const s=A.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=r;s.connect(to);s.start(0,rnd());return s},osc=(t,f,to)=>{const o=A.createOscillator();o.type=t;o.frequency.value=f;o.connect(to);o.start();return o};const pan=to=>{if(!A.createStereoPanner)return{node:to,set(){}};const p=A.createStereoPanner();p.connect(to);return{node:p,set(v){p.pan.setTargetAtTime(v,now(),.08)}}};const to=(p,v,t=.1)=>p.setTargetAtTime(v,now(),t);
 function init(){A=new(window.AudioContext||window.webkitAudioContext)();const c=A.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.connect(A.destination);out=A.createGain();out.gain.value=on?.8:0;out.connect(c);const w=nz(2.6),b=nz(3.4,true);N.w=w;N.b=b;
  Z.hum=gain(0);loop(b,flt('lowpass',320,.3,Z.hum));Z.wind=gain(0);Z.wf=flt('bandpass',420,.6,Z.wind);loop(w,Z.wf,.7);Z.rain=gain(0);loop(w,flt('highpass',1500,.3,flt('lowpass',7500,.3,Z.rain)));Z.roof=gain(0);loop(w,flt('bandpass',520,.7,Z.roof),.83);
  Z.robot=robotEffects(A,out);
  Z.transform=transformation(A,out);
  Z.motor=drivetrain(A,{gain,flt,loop,osc,to,tone,burst,out,N});
  // タイヤの鳴き
  Z.skid=gain(0);Z.sk=[flt('bandpass',880,9,Z.skid),flt('bandpass',1370,11,Z.skid),flt('bandpass',2050,7,gain(.5,Z.skid))];Z.sk.forEach((f,i)=>loop(w,f,.8+i*.1));
  // 近くを走る車・電車
  Z.cars=[0,1,2].map(()=>{const p=pan(out),g=gain(0,p.node),f=flt('bandpass',520,.55,g);loop(w,f,.8+rnd()*.3);const h=gain(0,p.node);const r=osc('triangle',64,flt('lowpass',290,.8,h));return{p,g,h,f,r,c:null,d:0}});{const p=pan(out),g=gain(0,p.node);loop(b,flt('lowpass',260,.6,g));const h=gain(0,p.node);loop(w,flt('bandpass',1900,1.1,h),.6);Z.tr={p,g,h,next:0}}
  // 虫と鳥
  {const g=Z.cic=gain(0),m=gain(0,g);m.gain.value=.55;const l=osc('sine',38,gain(.45,m.gain));loop(w,flt('bandpass',5200,3.2,m));const g2=gain(.35,g);loop(w,flt('bandpass',3700,9,g2))}
  {const g=Z.cri=gain(0),m=gain(.5,g);osc('sine',19,gain(.5,m.gain));osc('sine',4350,gain(.3,m));const m2=gain(.4,g);osc('sine',2.3,gain(.4,m2.gain));osc('sine',3900,gain(.16,m2))}}
 // 1回だけ鳴らす音
 const env=(g,a,pk,d)=>{const t=now();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};const spot=(v,pn)=>{const p=pan(out);if(p.node.pan)p.node.pan.value=cl(pn,-1,1);return gain(v,p.node)};
 const tone=(f,ty,pk,a,d,to,f2,at=0)=>{const g=A.createGain(),o=A.createOscillator(),t=now()+at;g.connect(to);o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);o.connect(g);o.start(t);o.stop(t+a+d+.05)};
 const burst=(f,q,pk,d,to,r=1)=>{const s=A.createBufferSource(),g=A.createGain();s.buffer=N.w;s.playbackRate.value=r;g.connect(to);s.connect(flt('bandpass',f,q,g));env(g,.004,pk,d);s.start(0,rnd()*2);s.stop(now()+d+.1)};
 const roar=(o,v,pn)=>{const big=/ティタン|ティラノ|トリケラ/.test(o),t=now(),D=big?2.6:1.5,g=spot(v,pn),bz=big?58:125,m=A.createGain();m.gain.setValueAtTime(0,t);m.gain.linearRampToValueAtTime(1,t+.25);m.gain.setValueAtTime(1,t+D*.55);m.gain.exponentialRampToValueAtTime(.001,t+D);const f1=flt('bandpass',big?330:760,1.6,g),f2=flt('lowpass',big?700:1900,.7,g);f1.frequency.setValueAtTime(big?210:520,t);f1.frequency.linearRampToValueAtTime(big?460:1150,t+D*.4);f1.frequency.linearRampToValueAtTime(big?190:430,t+D);const am=A.createGain();am.gain.value=.6;m.connect(am);am.connect(f1);am.connect(f2);const lf=A.createOscillator(),lg=A.createGain();lf.frequency.value=big?23:31;lg.gain.value=.4;lf.connect(lg);lg.connect(am.gain);lf.start(t);lf.stop(t+D);for(const[k,a]of[[1,.5],[1.51,.3],[2.02,.22]]){const s=A.createOscillator(),q=A.createGain();s.type='sawtooth';q.gain.value=a;s.frequency.setValueAtTime(bz*k*.8,t);s.frequency.linearRampToValueAtTime(bz*k*1.35,t+D*.35);s.frequency.linearRampToValueAtTime(bz*k*.62,t+D);s.connect(q);q.connect(m);s.start(t);s.stop(t+D)}const n=A.createBufferSource(),q=A.createGain();n.buffer=N.w;n.loop=true;n.playbackRate.value=.45;q.gain.value=.5;n.connect(q);q.connect(m);n.start(t);n.stop(t+D)};
 const X={next:{bell:0,dino:4,bird:2,sig:0,clk:0,drip:0},step:0,start(){try{if(!A)init();A.resume()}catch(e){console.warn(e)}},set(v){on=v;if(!v)Z.transform?.stop();if(A){to(out.gain,v?.8:0,.05);if(v)A.resume()}},transform(previous,next){if(on)Z.transform?.follow(previous,next)},hush(v){if(v)Z.transform?.stop();if(A&&on)to(out.gain,v?0:.8,.15)},get on(){return on},get ctx(){return A},get out(){return out},get rpm(){return Z.motor?.rpm},robot(kind,power,pan){if(A&&on&&A.state==='running')Z.robot?.(kind,power,pan)},impact(v){if(A&&on&&A.state==='running')Z.motor?.impact(v)},fumu(k){if(A&&on&&A.state==='running')Z.motor?.fumu(k)},
  tick(dt,t,o){if(!A||!on||A.state!=='running')return;const{F,yaw,car,C,gas,first,speed,se,we,tm,town,tree,cars,tns,bell,dinos,sig,wet}=o,rt=[Math.cos(yaw),-Math.sin(yaw)],pn=(x,z)=>{const dx=x-F.x,dz=z-F.z,d=Math.hypot(dx,dz)||1;return cl((dx*rt[0]+dz*rt[1])/d*Math.min(1,d/6),-1,1)*.85},att=(d,r)=>1/(1+(d/r)*(d/r));const mu=car?(first?.42:.7):1,day=tm<2;
   to(Z.hum.gain,(.05+town*.15)*(day?1:.6)*mu,.6);const gu=.5+.5*Math.sin(t*.23)*Math.sin(t*.61+1);to(Z.wind.gain,((se===3?.05:.02)+(we===3?.05:0))*(.4+gu)*mu,.5);to(Z.wf.frequency,300+gu*330,.5);to(Z.rain.gain,we===2?.11*mu:0,.5);to(Z.roof.gain,we===2&&car?.24:0,.4);
   Z.motor.tick(dt,o)
   // 歩行は実際の足の位相に同期。距離と左右、車内の遮音を反映。
   if(!car||Math.abs(C.v)<6){
    let heard=0
    for(const p of o.walkers||[]){
     if(!p.on||!(p.walk>.25))continue
     const beat=Number.isFinite(p.cy)?p.cy*2|0:p.phase/Math.PI|0
     const change=p.heardBeat!==undefined&&p.heardBeat!==beat
     p.heardBeat=beat
     if(!change||heard>=2)continue
     const d=Math.hypot(p.x-F.x,p.z-F.z)
     if(!(d<9)||t<(X.next.pace||0))continue
     heard++;X.next.pace=t+.095
     const h=spot(.092*mu*att(d,3)*(1-d/9),pn(p.x,p.z))
     burst(230,1,.87,.068,h,.85);burst(wet?2200:900+(p.scale||1)*320,1.7,.43,.053,h)
    }
    const q=o.door
    if(q&&t>(X.next.shop||0)){
     const d=Math.hypot(q.x-F.x,q.z-F.z)
     if(d<20){
      X.next.shop=t+2.5+rnd()*5
      const h=spot(.085*mu*att(d,8)*(1-d/20)*(day||q.k<=2?1:.45),pn(q.x,q.z))
      if(q.k===9){
       burst(840,.8,.35,.56,h,.74);tone(186,'sine',.14,.16,.38,h,276);tone(340,'triangle',.14,.008,.1,h,190,.53)
      }else{
       const pitch=950+rnd()*630
       burst(3700,1.8,.19,.16,h)
       for(const delay of [0,.08+rnd()*.18]){
        tone(pitch,'sine',.38,.002,.18,h,pitch*.985,delay)
        tone(pitch*2.38,'sine',.17,.002,.092,h,0,delay)
       }
       if([1,3,6,8].includes(q.k))burst(2800,.7,.22,.83,h,.87)
      }
     }
    }
   }
   {const s=car?C.slide||0:0,w=(wet?.35:1)*(se===3?.4:1);to(Z.skid.gain,s>.1?s*.95*w*(first?.6:1):0,.05);const k=1+Math.sin(t*19)*.03+Math.min(.25,Math.hypot(C.v,C.vs||0)*.008);Z.sk.forEach((f,i)=>to(f.frequency,[880,1370,2050][i]*k,.05))}
   const nr=cars.filter(c=>c.on&&Number.isFinite(c.x)).map(c=>[Math.hypot(c.x-F.x,c.z-F.z),c]).filter(n=>n[0]<90).sort((a,b)=>a[0]-b[0]).slice(0,3)
   const used=new Set(Z.cars.map(q=>q.c))
   Z.cars.forEach(q=>{
    const n=nr.find(n=>n[1]===q.c)||nr.find(n=>!used.has(n[1]))
    if(!n){q.c=null;to(q.g.gain,0,.2);to(q.h.gain,0,.2);return}
    const [d,c]=n,closing=q.c===c?cl((q.d-d)/Math.max(.001,dt),-65,65):0
    q.d=d;q.c=c;used.add(c)
    const w=cl(Math.abs(c.v)/16,0,1),bus=c.t==='bus',a=att(d,bus?12:9)*mu,shift=343/(343-closing)
    to(q.r.frequency,(bus?36:66)*(1+w*.87)*shift,.115)
    to(q.f.frequency,(430+w*625)*shift,.1)
    to(q.g.gain,a*w*(wet?.29:.18),.12);to(q.h.gain,a*(.062+w*.079),.12)
    q.p.set(pn(c.x,c.z))
   })
   let tb=null,td=260;for(const T of tns)for(const m of T.g)if(m.visible){const d=Math.hypot(m.position.x-F.x,m.position.z-F.z);if(d<td){td=d;tb=[T,m]}}if(tb){const a=att(td,tb[0].k===2?34:20),s=tb[0].v/16;to(Z.tr.g.gain,a*1.1*s*mu,.2);to(Z.tr.h.gain,a*.05*s*mu,.2);Z.tr.p.set(pn(tb[1].position.x,tb[1].position.z));if(tb[0].k!==2&&t>Z.tr.next&&td<90){Z.tr.next=t+8.5/tb[0].v;const z=spot(a*.8*mu,pn(tb[1].position.x,tb[1].position.z));burst(420,1.4,.5,.07,z,.6);setTimeout(()=>A&&burst(380,1.4,.42,.07,z,.55),120)}}else{to(Z.tr.g.gain,0,.4);to(Z.tr.h.gain,0,.4)}
   if(bell&&t>X.next.bell){X.next.bell=t+.47;const d=Math.hypot(bell.x-F.x,bell.z-F.z),a=att(d,26)*.5*mu;if(a>.006){const z=spot(a,pn(bell.x,bell.z));tone(705,'triangle',.5,.003,.4,z);tone(1062,'sine',.3,.003,.3,z);tone(2130,'sine',.12,.002,.12,z)}}
   if(t>X.next.dino){X.next.dino=t+7+rnd()*9;const n=dinos.map(d=>[Math.hypot(d.x-F.x,d.z-F.z),d]).filter(d=>d[0]<85);if(n.length){const[d,e]=n[rnd()*n.length|0];roar(e.n,att(d,24)*.62*mu,pn(e.x,e.z))}}
   to(Z.cic.gain,se===1&&day&&we<2?(.012+tree*.055)*mu*(tm===1?.7:1):0,1);to(Z.cri.gain,se===2&&tm>0&&we<2?.022*(1-town*.6)*mu:se===1&&tm===2&&we<2?.009:0,1);
   if(t>X.next.bird){X.next.bird=t+.9+rnd()*(se===3?9:3.6);if(day&&we<2&&(se!==3||rnd()<.4)&&!(car&&first)){const z=spot((.035+tree*.04)*mu,rnd()*1.6-.8),k=2+rnd()*4|0,b=3300+rnd()*1500;if(rnd()<.85)for(let i=0;i<k;i++)tone(b*(1+rnd()*.12),'sine',.8,.012,.07,z,b*(.72+rnd()*.6),i*(.11+rnd()*.05));else for(let i=0;i<3;i++)tone(560,'sawtooth',.35,.03,.24,z,430,i*.42)}}
   if(sig&&t>X.next.sig){const a=att(sig.d,13)*.12*mu;if(sig.k===0){X.next.sig=t+1.5;const z=spot(a,pn(sig.x,sig.z));tone(1180,'sine',.7,.01,.2,z,1120);tone(935,'sine',.7,.01,.32,z,900,.28)}else{X.next.sig=t+.95;const z=spot(a,pn(sig.x,sig.z));tone(2700,'sine',.6,.01,.13,z,1900);tone(2700,'sine',.6,.01,.13,z,1900,.2)}}
   if(!car&&speed>.4){X.step+=dt*(speed>3.5?2.9:1.95);if(X.step>=1){X.step%=1;const sn=o.snow>.4;if(sn){burst(1500,.8,.085,.13,out,.8);burst(3200,1,.05,.09,out)}else{burst(wet?1300:620,.9,wet?.085:.07,.06,out,.8);burst(170,1.2,.12,.05,out,.5)}}}}};return X}
