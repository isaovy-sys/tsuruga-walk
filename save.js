// セーブ：自動の「つづき」と、自分で残す3つ。この端末の中だけに保存する
const $=s=>document.getElementById(s),SE=['春','夏','秋','冬'],WE=['晴れ','くもり','雨','雪'],TI=['昼','夕','夜'];
const num=v=>typeof v==='number'&&Number.isFinite(v);
export const valid=(d,b)=>d&&d.v===1&&[d.x,d.z,d.yaw,d.cx,d.cz,d.cyaw,d.se,d.we,d.tm].every(num)&&d.x>b[0]+45&&d.x<b[2]-45&&d.z>b[1]+45&&d.z<b[3]-45&&SE[d.se]&&WE[d.we]&&TI[d.tm]?d:null;
const when=t=>{const d=new Date(t);return`${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
export function saves({store,bounds,take,load,refreshPlace}){
 const get=k=>refreshPlace(valid(store.get('save-'+k,null),bounds));let sure='',tm=0,live=false;
 function row(){const L=$('saves');L.innerHTML='';for(const k of[1,2,3]){const d=get(k),e=document.createElement('div'),t=document.createElement('div'),b=document.createElement('b'),s=document.createElement('small'),a=document.createElement('span');
   b.textContent=d?`${k}　${d.place}`:`${k}　空き`;s.textContent=d?`${when(d.t)}　${SE[d.se]}・${WE[d.we]}・${TI[d.tm]}　${d.car?'車':'歩き'}　名所 ${d.n||0}`:'今の場所や季節を残せます';t.append(b,s);
   const btn=(n,f,c)=>{const q=document.createElement('button');q.textContent=n;if(c)q.className=c;q.onclick=f;a.append(q)};
   if(d)btn('ここから始める',()=>{sure='';load(d)},'go');
   btn(sure==='s'+k?'上書きする？':d?'上書き':'セーブ',()=>{if(d&&sure!=='s'+k){ask('s'+k);return}sure='';const ok=put(k);row();$('saveMsg').textContent=ok?k+'番にセーブしました':'保存できませんでした。端末の空き容量や、ブラウザの保存の設定を確認してください'},sure==='s'+k?'sure':'');
   if(d)btn(sure==='d'+k?'本当に消す？':'消す',()=>{if(sure!=='d'+k){ask('d'+k);return}sure='';store.set('save-'+k,null);row();$('saveMsg').textContent=k+'番を消しました'},sure==='d'+k?'sure':'');
   e.append(t,a);L.append(e)}}
 function ask(k){sure=k;$('saveMsg').textContent='';clearTimeout(tm);tm=setTimeout(()=>{sure='';row()},4000);row()}
 function put(k){const d={v:1,t:Date.now(),...take()};store.set('save-'+k,d);return get(k)?.t===d.t}
 const auto=()=>{if(live)put('auto')};
 setInterval(()=>{if(!document.hidden)auto()},8000);addEventListener('pagehide',auto);document.addEventListener('visibilitychange',()=>{if(document.hidden)auto()});
 return{stop(){live=false},row(){sure='';$('saveMsg').textContent='';row()},auto,start(){live=true;auto()},put,get}}
