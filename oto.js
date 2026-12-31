// 録音の部品を鳴らす道具。oto-a.bin（車・足音・雨・ロボ）と oto-b.bin（自然・電車・店・恐竜）は、部品を1本につないだMP3。
// どこからどこまでが何かは oto-hyou.js。作り方は tools/oto/tsukuru.py。出典は oto-shutten.js
import {HYOU} from './oto-hyou.js'
import {mobile} from './tex.js'
export function oto(A){
 const B={},now=()=>A.currentTime
 const yomu=async k=>{for(let i=0;i<4;i++)try{
   const r=await fetch(new URL('./oto-'+k+'.bin',import.meta.url));if(!r.ok)throw Error(String(r.status))
   const d=await r.arrayBuffer();let b=null
   // スマホは細かさを抑えてほどく（メモリが約半分）
   if(mobile)try{b=await new OfflineAudioContext(1,1,24000).decodeAudioData(d.slice(0))}catch{}
   b||=await A.decodeAudioData(d)
   // 頭の「カチッ」（0.2秒）の位置で、機種ごとのずれを測る
   const c=b.getChannelData(0),n=Math.min(c.length,b.sampleRate*.5|0);let m=0,p=.2*b.sampleRate;for(let j=0;j<n;j++){const v=Math.abs(c[j]);if(v>m){m=v;p=j}}
   B[k]={b,o:m>.2?p/b.sampleRate-.2:0};return true
  }catch(e){console.warn('音の読み込み',k,e);await new Promise(r=>setTimeout(r,1500*(i+1)))}return false}
 const mae=Promise.all([yomu('a'),yomu('b')])
 const set=(p,v,t,at=now())=>p.setTargetAtTime(v,at,t)
 return{mae,B,has:n=>!!B[HYOU[n][0]],
  // 1回だけ。v 大きさ、r 速さ、at 何秒後、len 使う長さ、a 立ち上がり、z 終わりを消す長さ
  one(n,to,v=1,r=1,at=0,{len,from=0,a=0,z=0}={}){const h=HYOU[n],f=h&&B[h[0]];if(!f||!(v>1e-4))return null
   const s=A.createBufferSource(),g=A.createGain(),t=now()+at,l=Math.min(len??h[2],h[2]-from),d=l/r;s.buffer=f.b;s.playbackRate.value=r
   if(a){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a)}else g.gain.setValueAtTime(v,t)
   if(z){g.gain.setValueAtTime(v,t+Math.max(a,d-z));g.gain.linearRampToValueAtTime(0,t+d)}
   s.connect(g);g.connect(to);s.start(t,h[1]+f.o+from,l);return{s,g,t,d}},
  // くり返し。大きさが0の間は鳴らす仕事もしない
  loop(n,to){const h=HYOU[n],g=A.createGain();g.gain.value=0;g.connect(to);let s=null,v0=0,r0=0,off=0
   const on=(at,x)=>{const f=B[h[0]];if(s||!f)return false;s=A.createBufferSource();s.buffer=f.b;s.loop=true;s.loopStart=h[1]+f.o;s.loopEnd=h[1]+f.o+h[2];s.playbackRate.value=r0||1;s.connect(g);s.start(at||0,h[1]+f.o+(x??Math.random()*h[2]));return true},end=()=>{if(!s)return;s.stop();s.disconnect();s=null}
   return{g,f:h[4],on,end,rate(r){if(s)set(s.playbackRate,r,.035);r0=r},get iki(){return!!s},set(v,r=1,t=.12){
    if(v>4e-4){off=0;if(!s){r0=r;if(!on())return}}else{v=0;if(s){if(!off)off=now();else if(now()-off>t*7+.4){end();off=0}}else return}
    if(Math.abs(v-v0)>.004*Math.max(v,v0)){set(g.gain,v,t);v0=v}
    if(s&&Math.abs(r-r0)>.0004){set(s.playbackRate,r,t);r0=r}}}}}}
