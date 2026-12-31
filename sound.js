import {drivetrain} from './motor.js'
import {robotEffects,transformation} from './rp3-sound.js'
import {oto} from './oto.js'
// 音は本物の録音（出典は oto-shutten.js）。踏切・歩行者用の信号・車のバックの音は、本物も電子音なので、その場で作る
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=Math.random,pick=a=>a[rnd()*a.length|0]
export function sound(){let A=null,out,on=true,K=null;const Z={};const now=()=>A.currentTime
 const gain=(v,to=out)=>{const g=A.createGain();g.gain.value=v;g.connect(to);return g},flt=(type,f,q,to)=>{const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b},osc=(t,f,to)=>{const o=A.createOscillator();o.type=t;o.frequency.value=f;o.connect(to);o.start();return o}
 const to=(p,v,t=.1)=>p.setTargetAtTime(v,now(),t),pan=to=>{if(!A.createStereoPanner)return{node:to,set(){}};const p=A.createStereoPanner();let v0=9;p.connect(to);return{node:p,set(v){if(Math.abs(v-v0)>.004){v0=v;p.pan.setTargetAtTime(v,now(),.08)}}}}
 function init(){A=new(window.AudioContext||window.webkitAudioContext)();const c=A.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.connect(A.destination);out=A.createGain();out.gain.value=on?.8:0;out.connect(c);K=oto(A)
  // 外の音は、車に乗ると窓ごしになる
  Z.soto=flt('lowpass',18000,.5,out);Z.g=gain(1,Z.soto)
  Z.robot=robotEffects(A,out,K);Z.transform=transformation(A,out);Z.motor=drivetrain(A,{K,gain,flt,osc,to,tone,out})
  for(const n of['machi','ha','hyu','ame','abura','niini','koorogi','suzu','kaeru'])Z[n]=K.loop(n,Z.g)
  Z.yaneF=flt('lowpass',6500,.5,out);Z.yane=K.loop('yane',Z.yaneF)
  for(const n of['iso','hama','kawa']){const p=pan(Z.g);Z[n]={p,l:K.loop(n,p.node)}}
  Z.cars=[0,1,2].map(()=>{const p=pan(Z.g),f=flt('lowpass',9000,.5,p.node);return{p,f,a:K.loop('tuuka',f),b:K.loop('basu',f),e:K.loop('off1',f),c:null,d:0}})
  {const p=pan(Z.g),f=flt('lowpass',9000,.5,p.node);Z.tr={p,f,l:['romen','densha','shin'].map(n=>K.loop(n,f))}}
  Z.fly=[K.loop('hane',flt('lowpass',5200,.6,out)),K.loop('jetto',Z.jf=flt('lowpass',2600,.6,out)),K.loop('fune',out),K.loop('kawa',out)]}
 // トンネルの響き。中にいる間だけつなぐ
 const hibiki=v=>{if(!Z.hib){if(!v)return;const n=A.sampleRate*1.7|0,b=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0;for(let i=0;i<n;i++){const t=i/A.sampleRate,q=.55*Math.exp(-t*2.2);l+=(rnd()*2-1-l)*q;d[i]=l*Math.exp(-t*3.4)*Math.min(1,t/.012)}}Z.hib=A.createConvolver();Z.hib.buffer=b;Z.hg=gain(0,out);Z.hi=gain(1,out);Z.hi.disconnect()}
  if(v&&!Z.hon){Z.hib.connect(Z.hg);for(const q of[Z.motor.bus,Z.g])q.connect(Z.hib);Z.hon=1}if(Z.hon){to(Z.hg.gain,v,.25);if(!v){Z.hk=(Z.hk||now());if(now()-Z.hk>2.5){for(const q of[Z.motor.bus,Z.g])q.disconnect(Z.hib);Z.hib.disconnect();Z.hon=0;Z.hk=0}}else Z.hk=0}}
 // 1回だけ鳴らす音
 const spot=(v,pn,dst=Z.g)=>{const g=gain(v,dst);if(!A.createStereoPanner)return g;const p=A.createStereoPanner();p.pan.value=cl(pn,-1,1);p.connect(g);return p}
 const tone=(f,ty,pk,a,d,to,f2,at=0)=>{const g=A.createGain(),o=A.createOscillator(),t=now()+at;g.connect(to);o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);o.connect(g);o.start(t);o.stop(t+a+d+.05)}
 const roar=(o,v,pn)=>{const big=/ティタン|ティラノ|トリケラ/.test(o);K.one(big?'hoe0':rnd()<.6?'hoe1':'hoe2',spot(v,pn),1,(big?.92:.95)+rnd()*.14)}
 const ASHI=['kutsu','hashi','nure','yuki','jari','kusa','ita'];let mae=0
 const aruki=(n,v,to,r=1)=>{let j=rnd()*4|0;if(j===mae)j=(j+1)%4;mae=j;K.one(n+j,to,v*(.82+rnd()*.3),r*(.94+rnd()*.12))}
 const kikoeru=()=>A&&on&&A.state==='running';let fly=null,flyT=-9
 const X={next:{bell:0,dino:4,tori:2,sig:0,kami:14,semi:6,pace:0,shop:0},step:0,beat:-1,air:0,start(){try{if(!A)init();A.resume()}catch(e){console.warn(e)}},set(v){on=v;if(!v)Z.transform?.stop();if(A){to(out.gain,v?.8:0,.05);if(v)A.resume()}},transform(previous,next){if(on)Z.transform?.follow(previous,next)},hush(v){if(v)Z.transform?.stop();if(A&&on)to(out.gain,v?0:.8,.15)},get on(){return on},get ctx(){return A},get out(){return out},get rpm(){return Z.motor?.rpm},get oto(){return K},robot(kind,power,pan){if(kikoeru())Z.robot(kind,power,pan)},impact(v){if(kikoeru())Z.motor.impact(v)},fumu(k){if(kikoeru())Z.motor.fumu(k)},
  // 羽根・ジェット・水の上（sora.js が毎コマ呼ぶ）。hane jet fune＝0〜1、l＝速さ0〜1、m＝聞こえ方
  tobu(o){if(A){fly=o;flyT=now()}},
  // 水をたたく音 k＝0〜1
  mizu(k){if(!kikoeru())return;k=cl(k,0,1);K.one(rnd()<.5?'zabu0':'zabu1',out,.12+.8*k,1.35-.45*k+rnd()*.1,0,{z:.3})},
  tick(dt,t,o){if(!kikoeru())return;const{F,yaw,car,C,first,speed,se,we,tm,town,tree,cars,tns,bell,dinos,sig,wet}=o,rt=[Math.cos(yaw),-Math.sin(yaw)],pn=(x,z)=>{const dx=x-F.x,dz=z-F.z,d=Math.hypot(dx,dz)||1;return cl((dx*rt[0]+dz*rt[1])/d*Math.min(1,d/6),-1,1)*.85},att=(d,r)=>1/(1+(d/r)*(d/r)),day=tm<2,ame=we===2,yuki=we===3
   const inside=car&&first,V=car?Math.abs(C.v):0,tun=o.tun||0,alt=cl((o.alt||0)/90,0,1),mu=(car?(first?.5:.8):1)*(1-tun*.9)
   to(Z.soto.frequency,inside?900:18000,.2);hibiki(tun?(inside?.35:.95):0)
   // 街のざわめき・木の葉・風。風は強くなったり弱くなったりする
   const gu=.5+.5*Math.sin(t*.23)*Math.sin(t*.61+1),fuku=(se===3?.55:.3)+(yuki?.4:0)+(ame?.15:0)+alt*.5+(o.umi?.25:0)
   Z.machi.set(town*(1-alt*.7)*(day?.42:.2)*mu,1,.8);Z.ha.set((.05+tree*.30)*(se===3?.45:1)*fuku*(.5+gu)*(1-alt)*mu*1.6,.9+gu*.2,.6);Z.hyu.set(fuku*fuku*(.12+gu*.5)*.55*mu,.86+gu*.26,.7)
   // 雨・屋根をたたく雨・雷
   Z.ame.set(ame?.5*mu:0,1,.5);Z.yane.set(ame&&car?(inside?.6:.15)*(1-tun):0,1,.4);to(Z.yaneF.frequency,inside?6500:2600,.3)
   if((ame||yuki)&&t>X.next.kami){X.next.kami=t+(yuki?45:22)+rnd()*60;if(X.kita){const d=rnd();K.one(pick(['kami0','kami1']),flt('lowpass',5200-d*4300,.5,spot((.95-.62*d)*(car?.75:1)*(1-tun),rnd()*1.2-.6,out)),1,.86+rnd()*.2)}X.kita=1}
   Z.motor.tick(dt,{...o,dC:car?0:Math.hypot(C.x-F.x,C.z-F.z)})
   // 飛行・水上。知らせが来なくなったら消す
   {const f=now()-flyT<.35?fly:null,m=f?.m??1,l=f?.l||0;Z.fly[0].set((f?.hane||0)*.62*m,.55+.62*(f?.hane||0)+l*.05,.12);Z.fly[1].set((f?.jet||0)*(.50+.42*l+(f?.up||0)*.12)*m,.62+.5*l+(f?.up||0)*.08,.16);to(Z.jf.frequency,1500+l*4200+(f?.up||0)*900,.2);Z.fly[2].set((f?.fune||0)*(.10+.62*l)*m,.68+l*.6,.16);Z.fly[3].set((f?.fune||0)*(.14+.5*l)*m,.8+l*.35,.2)}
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
     if(!(d<11)||t<X.next.pace)continue
     heard++;X.next.pace=t+.095
     aruki(o.snow>.4?'yuki':wet?'nure':'kutsu',.34*mu*att(d,3)*(1-d/11),spot(1,pn(p.x,p.z)),1/(p.scale||1))
    }
    const q=o.door
    if(q&&t>X.next.shop){
     const d=Math.hypot(q.x-F.x,q.z-F.z)
     if(d<20){
      X.next.shop=t+3.5+rnd()*7
      const h=spot(.6*mu*att(d,8)*(1-d/20)*(day||q.k<=2?1:.45),pn(q.x,q.z))
      // 自動ドアの店・引き戸の店
      if(q.k===9||[1,3,6,8].includes(q.k)){K.one('jido',h,.8,1.05+rnd()*.12,0,{z:.4});if(q.k!==9)K.one('chime',h,.42,1,.45)}
      else{K.one('gara',h,.7,.95+rnd()*.14,0,{z:.3});if(rnd()<.5)K.one('chime',h,.35,.94,.2)}
     }
    }
   }
   // 近くを走る車。タイヤと風の音・エンジン・大型車。近づく時は高く、遠ざかる時は低く聞こえる
   const nr=cars.filter(c=>c.on&&Number.isFinite(c.x)).map(c=>[Math.hypot(c.x-F.x,c.z-F.z),c]).filter(n=>n[0]<110).sort((a,b)=>a[0]-b[0]).slice(0,3)
   const used=new Set(Z.cars.map(q=>q.c))
   Z.cars.forEach(q=>{
    const n=nr.find(n=>n[1]===q.c)||nr.find(n=>!used.has(n[1]))
    if(!n){q.c=null;for(const l of[q.a,q.b,q.e])l.set(0,1,.2);return}
    const [d,c]=n,closing=q.c===c?cl((q.d-d)/Math.max(.001,dt),-65,65):0
    q.d=d;q.c=c;used.add(c)
    const w=cl(Math.abs(c.v)/16,0,1.3),bus=c.t==='bus'||c.t==='truck',a=att(d,bus?13:10)*mu,shift=343/(343-closing)
    q.sh=(q.sh||1)+(shift-(q.sh||1))*Math.min(1,dt*8)
    q.a.set(a*w*(wet?.95:.7),(.72+w*.34)*q.sh,.1);q.b.set(bus?a*(.28+.5*w):0,(.7+.42*w)*q.sh,.12);q.e.set(bus?0:a*(.13+w*.12),(.58+w*.72)*q.sh,.1)
    to(q.f.frequency,1200+9000*att(d,34),.15);q.p.set(pn(c.x,c.z))
   })
   // 電車：福井鉄道（路面）・えちぜん鉄道とハピライン・新幹線で録音を分ける
   {let b=null,m0=300;for(const T of tns)for(const m of T.g)if(m.visible){const d=Math.hypot(m.position.x-F.x,m.position.z-F.z);if(d<m0){m0=d;b=[T,m]}}
    const k=b?(b[0].k===2?2:b[0].k===0?0:1):-1,s=b?cl(b[0].v/(k===2?30:14),0,1.2):0,run=b&&b[0].wait>0?0:1,a=b?att(m0,k===2?38:22)*Math.min(1,s*1.3)*run*mu:0
    Z.tr.l.forEach((l,i)=>l.set(i===k?a*(i===2?1.25:i===1?1:.75):0,.62+.4*s,.22));if(b){Z.tr.p.set(pn(b[1].position.x,b[1].position.z));to(Z.tr.f.frequency,900+11000*att(m0,60),.2)}}
   // 踏切（電子式：近い高さの2つの音を重ねて、鐘のように消えていく）
   if(bell&&t>X.next.bell){X.next.bell=t+.46;const d=Math.hypot(bell.x-F.x,bell.z-F.z),a=att(d,26)*.42*mu;if(a>.006){const z=spot(a,pn(bell.x,bell.z));for(const[f,v,l]of[[700,.5,.42],[750,.46,.42],[1400,.13,.2],[2260,.09,.1]])tone(f,'sine',v,.002,l,z)}}
   if(t>X.next.dino){X.next.dino=t+7+rnd()*9;const n=dinos.map(d=>[Math.hypot(d.x-F.x,d.z-F.z),d]).filter(d=>d[0]<85);if(n.length){const[d,e]=n[rnd()*n.length|0];roar(e.n,att(d,26)*1.3*mu,pn(e.x,e.z))}}
   // 海・川
   {const u=o.umi,k=o.kawa,a=u?att(u.d,46)*(ame?1.25:yuki?1.4:1)*mu*(1-alt*.6):0;Z.iso.l.set(u?.iwa?a*.95:0,1,.7);Z.hama.l.set(u&&!u.iwa?a*.8:0,1,.7);if(u)(u.iwa?Z.iso:Z.hama).p.set(pn(u.x,u.z)*.7);Z.kawa.l.set(k?att(k.d,15)*.34*mu*(1-alt):0,.92,.7);if(k)Z.kawa.p.set(pn(k.x,k.z)*.8)}
   // 虫とカエル。夏の昼＝アブラゼミとニイニイゼミ、ツクツクボウシ、夕方＝ヒグラシ、秋の夜＝コオロギ、春と夏の夜の田んぼ＝カエル
   const hare=!ame&&!yuki,natu=se===1,mori=cl(tree,0,1)*(1-alt),ta=(o.ta||0)*(1-alt)
   Z.abura.set(natu&&day&&hare?(.015+mori*.21)*(tm===1?.55:1)*mu:0,1,1);Z.niini.set(natu&&day&&hare?(.008+mori*.09)*mu:0,1,1)
   Z.koorogi.set(hare&&(se===2&&tm>0||natu&&tm===2)?(natu?.08:.21)*(1-town*.5)*(tm===1?.5:1)*mu*(1-alt):0,1,1);Z.suzu.set(hare&&se===2&&tm===2?.11*(1-town*.6)*mu*(1-alt):0,1,1);Z.kaeru.set(se<2&&(tm===2||tm===1&&natu||ame&&tm>0)&&!yuki?ta*(se===0?.30:.25)*mu:0,1,1)
   if(t>X.next.semi){X.next.semi=t+15+rnd()*22;if(natu&&hare&&!inside&&mori>.12){const v=(.12+mori*.42)*mu,z=spot(v,rnd()*1.6-.8);if(tm===0&&rnd()<.75)K.one('tsuku',z,1,.98+rnd()*.05);else if(tm===1)K.one('higu',z,1,.98+rnd()*.05)}}
   // 鳥：場所と季節で変える
   if(t>X.next.tori){X.next.tori=t+1.6+rnd()*(se===3?10:5);if(day&&hare&&!inside&&V<14&&!tun){const L=[];if(town>.25)L.push('s','s','s','c');else L.push('s','c');if(tm===1)L.push('c','c');if(se===0){if(mori>.3)L.push('u','u','u');if(ta>.2)L.push('h','h','h')}if(o.umi)L.push('k','k','t','t');else if(mori>.6||o.kawa)L.push('t')
     const k=pick(L),z=spot((.16+rnd()*.24)*mu*(1-alt*.8),rnd()*1.7-.85);if(se===3&&rnd()<.4);else if(k==='s'){K.one('suzume'+(rnd()*4|0),z,.8,.96+rnd()*.1);if(rnd()<.6)K.one('suzume'+(rnd()*4|0),z,.6,.98+rnd()*.1,.5+rnd()*.7)}else if(k==='c')K.one('karasu'+(rnd()*3|0),z,.95,.94+rnd()*.1);else{X.next.tori+=4;K.one({u:'uguisu'+(rnd()*2|0),h:'hibari',k:'kamome',t:'tobi'}[k],z,k==='h'?.7:1,.97+rnd()*.06)}}}
   // 歩行者用の信号。ピヨは本物の録音で測った高さ（2370→1550Hz）と長さ
   if(sig&&t>X.next.sig){const a=att(sig.d,13)*.2*mu,z=spot(a,pn(sig.x,sig.z));if(sig.k===0){X.next.sig=t+1.5;tone(1190,'sine',.6,.008,.17,z,1130);tone(925,'sine',.6,.01,.34,z,895,.27)}else{X.next.sig=t+1.03;for(const at of[0,.31]){tone(2370,'sine',.7,.012,.2,z,1550,at);tone(4740,'sine',.08,.012,.12,z,3100,at)}}}
   // 主人公の足音。足の動きに合わせ、地面の種類で変える
   if(!car){const air=!!o.air;if(X.air&&!air&&speed<14)for(const at of[0,.05])K.one((o.snow>.4?'yuki':wet?'nure':ASHI[o.ashi]||'kutsu')+(rnd()*4|0),out,.8,.86,at);X.air=air
    let hit=false;if(o.beat!=null&&!air){const b=o.beat*2|0;hit=b!==X.beat&&speed>.35;X.beat=b}else if(!air&&speed>.4){X.step+=dt*speed/(speed>3.5?1.75:1.03);if(X.step>=1){X.step%=1;hit=true}}
    if(hit){const run=speed>3.3,k=o.ashi||0,n=o.snow>.4&&k!==6?'yuki':wet&&(!k||k===1)?'nure':k>1?ASHI[k]:run?'hashi':'kutsu';aruki(n,(run?.47:.35)*(1-.3*tun)*(first===2?.9:1),out,run?1.04:1)}}
   else X.air=0
  }};return X}
