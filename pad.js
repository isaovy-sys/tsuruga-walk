// ゲームコントローラー（パソコン・iPhone・Android 共通）。歩く・運転・地図・メニュー・設定・最初の画面まで動かす
// ボタンの番号：0下 1右 2左 3上 4左肩 5右肩 6左引き金 7右引き金 8左の小ボタン 9右の小ボタン 10左押し 11右押し 12〜15十字（上下左右）
const $=s=>document.getElementById(s),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),body=document.body;
const NM={xbox:['A','B','X','Y','LB','RB','LT','RT','表示','メニュー','左スティック押し','右スティック押し'],ps:['✕','○','□','△','L1','R1','L2','R2','クリエイト','OPTIONS','L3','R3'],nin:['B','A','Y','X','L','R','ZL','ZR','－','＋','左スティック押し','右スティック押し']};
const dead=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85;
export function controller({prefs,state,act}){
 // state()：いまの画面（load / play / move） act：実際の動き
 const out={mx:0,my:0,gas:0,brk:0,hb:0,run:false,on:false};let cur=[0,0],old=[],kind='xbox',arm=[],scene='',last=0,navT=0,navN=0,spot=null,hintT=0,shown='',buzz=0,box=null;
 const hint=document.createElement('div');hint.id='hint';hint.hidden=true;body.append(hint);const cross=document.createElement('i');cross.id='mapCross';$('mapBox').append(cross);
 const find=()=>{try{const l=[...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected&&g.buttons.length>7);return l.find(g=>g.buttons.some(b=>b.pressed))||l.find(g=>g.index===out.id)||l[0]}catch{return null}};
 const mode=v=>{if(out.on===v)return;out.on=v;body.classList.toggle('pad',v);shown='';if(!v){hint.hidden=true;Object.assign(out,{mx:0,my:0,gas:0,brk:0,hb:0,run:false});if(box?.contains(document.activeElement))document.activeElement.blur()}};
 addEventListener('pointerdown',()=>mode(false),true);addEventListener('gamepaddisconnected',()=>{if(out.on&&!find()){mode(false);act.lost()}});
 // 画面が入力の焦点を失っていると :focus の印が出ない。同じ見た目を .sel でも出し、窓の焦点も戻す
 let mk=null,ruled=false;const rules=()=>{ruled=true;for(const s of document.styleSheets){let l;try{l=[...s.cssRules]}catch{continue}const go=(p,l)=>l.forEach((r,i)=>{if(r.cssRules?.length&&!r.selectorText)return go(r,[...r.cssRules]);const t=r.selectorText;if(t&&/:focus(-visible)?(?![-\w])/.test(t))r.selectorText=t+','+t.split(',').filter(q=>q.includes(':focus')).map(q=>q.replace(/:focus(-visible)?(?![-\w])/g,'.sel')).join(',')});go(s,l)}};
 const mark=()=>{const a=box&&document.activeElement,e=a&&a!==body&&box.contains(a)?a:null;if(e===mk)return;mk?.classList.remove('sel');mk=e;if(e){if(!ruled)rules();e.classList.add('sel')}};let foT=0;const back=now=>{if(!document.hasFocus()&&now-foT>700){foT=now;window.fukuiPC?.focus?.()}};
 // マウスの矢印：コントローラーの間は消す。マウスを動かした時だけ、少しの間出す
 const st=document.createElement('style');st.textContent='body.nocur,body.nocur *{cursor:none!important}';document.head.append(st);let mv=0;addEventListener('mousemove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>2){mv=performance.now()+2500;body.classList.remove('nocur')}},true);if(window.fukuiPC)setInterval(()=>{const play=state()==='play'&&!$('settings').open&&!act.pause?.on&&!$('menu').classList.contains('on');body.classList.toggle('nocur',(out.on||play)&&performance.now()>mv)},300);
 const read=g=>{const b=g.buttons.map(q=>q.value>0?q.value:q.pressed?1:0),a=g.axes;let ry=a[3]||0,rx=a[2]||0;
  // 決まった並びで届かない機種：十字が10番目の軸、右スティックの上下が6番目の軸のことが多い
  if(g.mapping!=='standard'&&a.length>9){ry=a[5]||0;const h=a[9];if(h>=-1.01&&h<=1.01){const k=Math.round((h+1)*3.5);b[12]=k===7||k===0||k===1?1:0;b[15]=k>0&&k<4?1:0;b[13]=k>2&&k<6?1:0;b[14]=k>4&&k<8?1:0}}
  return{b,m:Math.hypot(a[0]||0,a[1]||0),lx:dead(a[0]||0),ly:dead(a[1]||0),rx:dead(rx),ry:dead(ry)}};
 // ---- 画面の中のボタンを選ぶ
 const seen=e=>!e.disabled&&e.getClientRects().length>0&&(e.checkVisibility?e.checkVisibility({visibilityProperty:true}):true);
 const items=()=>[...box.querySelectorAll('button,summary,select')].filter(seen);
 const mid=r=>[r.left+r.width/2,r.top+r.height/2];
 function focus(e){if(!e)return;e.focus({preventScroll:true});e.scrollIntoView({block:'center',behavior:'instant'});spot=mid(e.getBoundingClientRect())}
 function current(){const e=document.activeElement;if(e&&box.contains(e)&&e.matches('button,summary,select')&&seen(e))return e;const l=items();if(!l.length)return null;let b=null;if(spot){let m=1e9;for(const q of l){const c=mid(q.getBoundingClientRect()),d=Math.hypot(c[0]-spot[0],(c[1]-spot[1])*2);if(d<m){m=d;b=q}}}b||=(box.id==='menu'&&$('mapFull'))||(box.id==='settings'&&l.find(q=>q.matches('select')))||l[0];focus(b);return b}
 function nav(x,y){const e=current();if(!e)return;if(x&&e.matches('select')){const i=cl(e.selectedIndex+x,0,e.options.length-1);if(i!==e.selectedIndex){e.selectedIndex=i;e.dispatchEvent(new Event('change'))}return}
  const a=e.getBoundingClientRect(),A=mid(a);let m=1e9,b=null;for(const q of items()){if(q===e)continue;const r=q.getBoundingClientRect(),c=mid(r);let along,side;if(y){along=y>0?r.top-a.bottom:a.top-r.bottom;if(along<-6)continue;side=Math.max(0,Math.max(r.left-a.right,a.left-r.right))+Math.abs(c[0]-A[0])*.12}else{along=x>0?r.left-a.right:a.left-r.right;if(along<-6||r.bottom<a.top+4||r.top>a.bottom-4)continue;side=Math.abs(c[1]-A[1])}const d=Math.max(0,along)+side*1.6;if(d<m){m=d;b=q}}focus(b)}
 function jump(v){const l=['mapFull','saves','categories','ql'].map(i=>{const e=$(i);return e.matches('button')?e:e.querySelector('button')}).filter(Boolean),y=current()?.getBoundingClientRect().top??0,t=l.map(e=>e.getBoundingClientRect().top),c=v>0?t.findIndex(q=>q>y+12):t.findLastIndex(q=>q<y-12);if(c>=0)focus(l[c])}
 // ---- 下に出す操作の案内
 const say=(id,l)=>{const k=id+kind;if(k===shown)return;shown=k;(box?.id==='settings'?box:body).append(hint);hint.replaceChildren(...l.map(([a,b])=>{const s=document.createElement('span'),i=document.createElement('b');i.textContent=typeof a==='number'?NM[kind][a]:a;s.append(i,b);return s}));hint.hidden=false;hintT=/^walk|^car|^fly/.test(id)?14:1e9};
 const help=()=>{const e=$('padHelp');if(!e||e.dataset.k===kind)return;e.dataset.k=kind;const n=NM[kind],ok=kind==='nin'?1:0,no=1-ok;const T=(c,l)=>'<tr><th>'+c+'</th>'+l.map(q=>'<td>'+q+'</td>').join('')+'</tr>';e.innerHTML='<b>コントローラー</b>（同じボタンは、どの形態でも同じ役目です）<table>'+T('',['歩き','車・水上','ロボット','飛行'])+T('左スティック',['動く','ハンドル','動く','動く'])+T(n[7],['走る','アクセル','走る','進む'])+T(n[6],['―','ブレーキ・バック','ガード','下がる'])+T(n[0],['ジャンプ','サイドブレーキ（車）','ジャンプ','上がる'])+T(n[1],['案内板を読む','ロボットに変形（車）','車に変形','車で着地'])+T(n[4],['―','飛ぶ','飛ぶ','ロボットで着地'])+T(n[3],['車に乗る','降りる（車）','キック','―'])+T(n[2],['―','ブレーキ（車）','パンチ','―'])+T(n[5],['視点','視点','視点','視点'])+'</table>変形は走りながらでもできる。車のまま水へ入ると水上、浜から上がると車。飛んでいて道の近くまで下がると、車になって走り出す<br>'+n[7]+'と'+n[6]+'は押し込みの深さで効きが変わる。左スティックをいっぱいに倒しても走る<br>右スティック：見まわす　'+n[11]+'：前を向く　'+n[10]+'：ミニマップの大きさ（小・中・大）<br>十字：上は昼夜、左は天気、右は季節、下は操作の案内<br>'+n[9]+'：メニュー（マップ・行き先・キャンプ・セーブ・設定）　'+n[8]+'：設定<br>地図：右スティックでカーソル、左スティックで地図を動かす、'+n[7]+'と'+n[6]+'で拡大と縮小、'+n[ok]+'で選ぶと案内、もう一度押すと解除<br>画面の中：十字で選ぶ、'+n[ok]+'で決定、'+n[no]+'でもどる<br>つながらない時は、つないでからどれかのボタンを押してください。'};help();
 function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000||.016);last=now;const g=document.hidden||act.asleep?.()?null:find();if(!g){if(out.on&&!document.hidden)mode(false);old=[];return}
  out.id=g.index;const v=read(g),dn=v.b.map(q=>q>.35),hit=i=>dn[i]&&!old[i],any=dn.some((q,i)=>q&&!old[i]),st=Math.hypot(v.lx,v.ly)>.25||Math.hypot(v.rx,v.ry)>.25;const k=/054c|sony|playstation|dualsense|dualshock|ps[345]/i.test(g.id)?'ps':/057e|nintendo|switch|joy-?con/i.test(g.id)?'nin':'xbox';if(k!==kind){kind=k;shown='';help()}
  if(any)back(now);if(!out.on){if(!any&&!st){old=dn;return}mode(true)}
  if(out.wake){out.wake=false;old=dn;scene='play';arm=dn.map(()=>true)}
  const s=state(),set=$('settings'),menu=$('menu'),full=$('mapBox').classList.contains('full');box=set.open?set:act.pause?.on?$('pause'):s==='load'?$('load'):menu.classList.contains('on')?menu:null;
  const sc=box?box.id+(box===menu&&full?'-map':''):s;if(sc!==scene){scene=sc;spot=null;arm=dn.map(q=>!q);navT=.25;Object.assign(out,{mx:0,my:0,gas:0,brk:0,hb:0,run:false,fly:null});if(box===set)focus(set.querySelector('select'));if(scene==='menu-map')cur=[$('mapBox').clientWidth/2,$('mapBox').clientHeight/2]}dn.forEach((q,i)=>{if(!q)arm[i]=true});const val=i=>arm[i]&&v.b[i]>.06?v.b[i]:0;
  const ok=kind==='nin'?1:0,no=1-ok;hintT-=dt;if(hintT<0)hint.hidden=true;
  if(scene==='menu-map'&&act.map.W?.on&&act.map.W.mode!=='map'){// 地図の左の一覧と、名所を押した時の選択
   const M=act.map,L=M.W.mode==='list',x=(dn[15]?1:0)-(dn[14]?1:0)||(Math.abs(v.lx)>.55?Math.sign(v.lx):0),y=(dn[13]?1:0)-(dn[12]?1:0)||(Math.abs(v.ly)>.55?Math.sign(v.ly):0);navT-=dt;if(!x&&!y){navT=Math.min(navT,0);navN=0}else if(navT<=0){if(y)M.step(0,y,cur);else if(!navN)M.step(x,0,cur);navT=navN++?.1:.32}
   if(hit(ok)&&arm[ok])M.W.ok();else if(hit(no)){if(!M.esc())act.pause.back()}else if(hit(9))act.menu(false);
   if(M.W.at){cur=M.W.at;M.W.at=null;cross.style.left=cur[0]+'px';cross.style.top=cur[1]+'px'}
   say(L?'chiiki':'erabu',L?[['十字','地域を選ぶ'],[ok,'その地域の地図へ'],[no,'もどる']]:[['十字','選ぶ'],[ok,'決定'],[no,'やめる']]);
  }else if(scene==='menu-map'){// 大きい地図
   const WM=act.map.W?.on;if(WM&&act.map.W.at){cur=act.map.W.at;act.map.W.at=null}if(WM){const x=(dn[15]?1:0)-(dn[14]?1:0),y=(dn[13]?1:0)-(dn[12]?1:0);navT-=dt;if(!x&&!y){navT=Math.min(navT,0);navN=0}else if(navT<=0){const q=act.map.step(y?0:x,y,cur);if(q)cur=q;navT=navN++?.16:.34}}
   // 右スティックでカーソル、左スティックで地図。カーソルが端に着くと地図が送られる
   const w=$('mapBox').clientWidth,h=$('mapBox').clientHeight,vx=v.rx*(.45+.55*Math.abs(v.rx))*w*.62*dt,vy=v.ry*(.45+.55*Math.abs(v.ry))*w*.62*dt,x1=cur[0]+vx,y1=cur[1]+vy;cur=[cl(x1,30,w-30),cl(y1,30,h-100)];cross.style.left=cur[0]+'px';cross.style.top=cur[1]+'px';const ex=(x1-cur[0])*2,ey=(y1-cur[1])*2;
   if(WM)act.map.hover(...cur);const r=cl(v.lx+(WM?0:(dn[15]?1:0)-(dn[14]?1:0)),-1,1),u=cl(v.ly+(WM?0:(dn[13]?1:0)-(dn[12]?1:0)),-1,1);if(r||u||ex||ey)act.map.pan(r*1500*dt+ex,u*1500*dt+ey);const z=val(7)-val(6)+(dn[5]?1:0)-(dn[4]?1:0);if(z)act.map.zoomAt(Math.exp(z*1.9*dt),...cur);
   if(hit(ok))act.map.point(...cur);if(hit(no)&&!act.map.esc?.())act.pause.back();if(hit(3)){act.map.here();cur=[w/2,h/2]}if(hit(9))act.menu(false);
   say(WM?'map2':'map',WM?[['十字','つぎの名所へ'],['右スティック','照準'],['左スティック','地図を動かす'],[7,'拡大'],[6,'縮小'],[ok,'選ぶ'],[3,'現在地'],[no,'地域の一覧']]:[['右スティック','カーソル'],['左スティック','地図を動かす'],[7,'拡大'],[6,'縮小'],[ok,'選ぶ・解除'],[3,'現在地'],[no,'もどる']]);
  }else if(box){// メニュー・設定・最初の画面
   let x=(dn[15]?1:0)-(dn[14]?1:0)||(Math.abs(v.lx)>.55?Math.sign(v.lx):0),y=(dn[13]?1:0)-(dn[12]?1:0)||(Math.abs(v.ly)>.55?Math.sign(v.ly):0);if(y)x=0;navT-=dt;if(!x&&!y){navT=Math.min(navT,0);navN=0}else if(navT<=0){nav(x,y);navT=navN++?.12:.36}
   if(v.ry)box.scrollBy(0,v.ry*1100*dt);
   const e=v.ry||document.activeElement&&box.contains(document.activeElement)?document.activeElement:current();
   if(hit(ok)){const c=current();if(c?.matches('select')){c.selectedIndex=(c.selectedIndex+1)%c.options.length;c.dispatchEvent(new Event('change'))}else if(c){spot=mid(c.getBoundingClientRect());c.click()}}
   else if(box===set){if(hit(no)||hit(8)||hit(9))set.close();else if(!e)current()}
   else if(box.id==='pause'){if(hit(no)||hit(9))act.pause.close();else if(!e)current()}
   else if(box===menu){if(hit(no)||hit(9))act.menu(false);else if(hit(2))$('mapFull').click();else if(hit(4))jump(-1);else if(hit(5))jump(1);else if(!e)current()}
   say(box.id,box===menu?[['十字','選ぶ'],[ok,'決定'],[no,'もどる'],[2,'地図を大きく'],[NM[kind][4]+'・'+NM[kind][5],'次の項目へ']]:box===set?[['十字','選ぶ・左右で変える'],[no,'もどる']]:[['十字','選ぶ'],[ok,'決定']]);
  }else if(s==='play'&&act.annai?.()?.on){// 案内のページ
   Object.assign(out,{mx:0,my:0,gas:0,brk:0,hb:0,run:false,fly:null});if(hit(0)||hit(1)){act.annai().close();arm=dn.map(q=>!q);shown=''}
  }else if(s==='play'){
   const fly=act.fly?.(),sui=act.sui?.(),car=!fly&&act.car(),q=.65+.35*Math.hypot(v.rx,v.ry),f=[.62,1,1.5][prefs.look]*q;if(v.rx||v.ry)act.look(v.rx*2.9*f*dt,v.ry*1.9*f*dt*(prefs.inv?-1:1));
   out.mx=v.lx;out.my=car&&!act.robo?.()||fly?0:v.ly;out.fly=fly?[v.lx,v.ly,val(0)?1:0,val(6),val(7)]:null;if(!car&&!fly&&hit(0)&&arm[0])out.jump=true;out.full=v.m>(out.full?.84:.93);out.run=!car&&!fly&&(out.full||val(7)>.3);if(!car&&!fly&&hit(1)&&arm[1])act.annai?.()?.open();out.gas=car||sui?val(7):0;out.hb=car?val(0):0;out.brk=car||sui?Math.max(val(6),act.robo?.()?0:val(2)):0;
   const robo=car&&act.robo?.();if(robo){if(hit(0))act.fight('boost');if(hit(2))act.fight('punch');if(hit(3))act.fight('kick');if(hit(6))act.fight('guard')}else if(hit(3))act.noriori();if((car||fly)&&hit(4)&&arm[4])fly?act.ride():act.soar();if((car||fly)&&hit(1)&&arm[1])act.henkei();if(hit(5))act.view();if(hit(11))act.front();if(hit(10))act.mm();if(hit(9))act.pause.open();if(hit(8))act.settings();if(hit(12))act.time();if(hit(14))act.weather();if(hit(15))act.season();if(hit(13)){if(hint.hidden)shown='';else hintT=0}
   // 案内の並びも、どの形態でも同じ順（動く・R2・L2・✕・□・△・○・L1・R1）
   const id=robo?'car-robo':sui?'fly-sui':fly?'fly':car?act.first()?'car-in':'car':act.eye()?'walk-in':'walk',men=[9,'メニュー・マップ'],hoka=[[10,'ミニマップ'],[8,'設定'],['十字','季節・天気・時間']];if(shown!==id+kind)say(id,robo?[['左','動く'],[7,'走る'],[6,'ガード'],[0,'ジャンプ'],[2,'パンチ'],[3,'キック'],[1,'車に変形'],[4,'飛ぶ'],[5,'視点'],men]:sui?[['左','ハンドル'],[7,'アクセル'],[6,'ブレーキ'],[4,'飛ぶ'],[5,'視点'],men]:fly?[['左','動く'],[7,'進む'],[6,'下がる'],[0,'上がる'],[1,'車で着地'],[4,'ロボットで着地'],[5,'視点'],men]:car?[['左','ハンドル'],[7,'アクセル'],[6,'ブレーキ'],[0,'サイドブレーキ'],[3,'降りる'],[1,'ロボットに変形'],[4,'飛ぶ'],[5,act.first()?'外から':'運転席'],men,...hoka]:[['左','動く'],[7,'走る'],[0,'ジャンプ'],[3,'車に乗る'],[5,act.eye()?'三人称':'一人称'],men,...hoka]);
   buzz-=dt}
  mark();old=dn}
 requestAnimationFrame(tick);
 out.name=i=>NM[kind][i];out.hit=v=>{if(!out.on||buzz>0||v<1.5)return;buzz=.35;const k=cl(v/16,.15,1);try{find()?.vibrationActuator?.playEffect?.('dual-rumble',{duration:90+k*160,strongMagnitude:k,weakMagnitude:k*.6})?.catch?.(()=>{})}catch{}};
 return out}
