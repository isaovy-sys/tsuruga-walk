// となりの町の用意（PC版だけ）。表の画面は、四方のどの町がどのくらいの近さかを本体（pc/app/tonari.cjs）へ伝え、
// 本体が裏の画面で町を組み立てておく。端に着いたら、その画面に入れかわる
const N=[['北',0,-1],['東',1,0],['南',0,1],['西',-1,0]],EDGE=780,cl=(v,a,b)=>Math.max(a,Math.min(b,v))
export function tonari({mai,ura,on,q,state,pct}){
 const naka=!window.fukuiPC?.tonari&&window.fukuiNaka,pc=naka||window.fukuiPC;if(!pc?.tonari)return null // naka＝アプリの入れ物（tools/app/waku.js）。裏に持つ町は1つ
 let st={};const[i,j]=mai.id.split('_').map(Number)
 const side=N.map(([n,p,k])=>({n,p,k,id:(i+p)+'_'+(j+k)})).filter(s=>mai.list.has(s.id))
 const mark=document.createElement('div');mark.id='tonari';mark.className='hud';mark.setAttribute('aria-hidden','true')
 const done=document.createElement('b');done.textContent='読み込み済み';done.hidden=true;mark.append(done)
 document.getElementById('map').after(mark)
 // 四方の町が全部そろった時だけ、ミニマップの右上に小さく出す（1つずつの進みぐあいは本人の希望で出さない）
 const paint=()=>{done.hidden=!side.length||!side[naka?'some':'every'](s=>st[s.id]>=100)}
 // 表の間、1秒ごとに四方の近さと、着きそうな場所を伝える
 const tell=()=>{const f=state();if(!f)return
  const l=side.map(s=>{const d=s.p>0?4200-EDGE-f.x:s.p<0?f.x+2200-EDGE:s.k>0?1600-EDGE-f.z:f.z+5200-EDGE,v=f.vx*s.p+f.vz*s.k,t=cl(d/Math.max(12,v),0,60)
   const x=s.p?s.p>0?-1380:3380:cl(f.x+f.vx*t,-1380,3380),z=s.k?s.k>0?-4380:780:cl(f.z+f.vz*t,-4380,780);return{id:s.id,x:Math.round(x),z:Math.round(z),d:Math.round(d-cl(v,-30,60)*20)}}).sort((a,b)=>a.d-b.d)
  pc.tonari('near',{l,q:q(),se:f.se,we:f.we,tm:f.tm,n:f.n||0})}
 const api={get tsukuri(){return !!naka&&Object.values(st).some(v=>v<100)},has:id=>st[id]!==undefined,ready:id=>st[id]>=100,
  // 斜めに境界を越す場合も、裏画面を読み直さず同じ引き渡し処理を使う。
  async prepare(id,d){
   if(naka||!mai.list.has(id)||st[id]!==undefined)return
   const info={l:[{id,x:Math.round(d.x),z:Math.round(d.z),d:0}],q:q(),se:d.se,we:d.we,tm:d.tm,n:0}
   for(let i=0;i<30&&st[id]===undefined;i++){
    if(i%5===0)await pc.tonari('near',info)
    await new Promise(r=>setTimeout(r,80))
   }
  },
  go:(id,hop)=>pc.tonari('go',{id,hop}),
  done(){clearInterval(up);pc.tonari('ready')},bad(e){clearInterval(up);pc.tonari('bad',String(e))},get side(){return side.map(s=>[s.n,s.id,st[s.id]])}}
 let up=0
 if(ura)up=setInterval(()=>pc.tonari('pct',pct()),300);else pc.tonari('here',{id:mai.id,q:q()})
 pc.onTonari(async(k,v)=>{try{
  if(k==='state'){st=v;paint()}
  else if(k==='sleep')on.sleep()
  else if(k==='isogu')on.isogu()
  else if(k==='enter'){st={};paint();await on.enter(v);const d=await pc.tonari('last');on.sync(d||v);pc.tonari('in');tell()}
  else if(k==='last')pc.tonari('hop',on.last())
  else if(k==='pos'||k==='warm'){await on[k](v);pc.tonari('did',k)}
 }catch(e){console.error('となりの町 '+k+' '+(e.stack||e));pc.tonari('bad',String(e.message||e))}})
 setInterval(tell,1000);paint();return api
}
