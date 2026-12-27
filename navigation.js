import {router,track} from './directions.js';
import {groups,tours} from './sights.js';import {mai} from './mai.js';import * as michi from './michi.js';
const $=s=>document.getElementById(s),len=Math.hypot;
const meters=m=>m>=1000?(m/1000).toFixed(1)+' km':Math.round(m)+' m';
// 案内は左上の表示と地図の線だけ。路面には何も描かない（本人の希望）
export function navigation({S,D,scene,P,C,walks,menu,list,big,say,found,store}){
 const plan=router(S,walks),courses=tours(D);
 // となりの町より先が目的地の時：far＝県全体の道順（この枚の座標）、rest＝この枚を出てからの長さ
 let far=null,rest=0;const off=t=>t[1]< -2140||t[1]>4140||t[2]< -5140||t[2]>1540;
 let target=null,route=null,progress=0,car=false,queue=[],size=0,title='',last=0,hold=0,filter=0,leg=0;
 const actor=()=>P.car?C:P;
 function reset(){
  route=null;target=null;far=null;rest=0;progress=0;queue=[];title='';size=0;leg=0;
  $('routeOff').hidden=true;$('routeNow').textContent='';$('guide').hidden=true;document.body.classList.remove('guided')
 }
 function make(){
  car=P.car;progress=0;hold=0;far=null;rest=0;
  if(off(target)){
   if(!michi.ready()){const t=target;route=null;michi.load().then(()=>{if(target===t&&make()){tick(0,true);big()}}).catch(()=>{if(target===t){reset();say('遠くへのナビは、この版では使えません')}});document.body.classList.add('guided');$('guide').hidden=false;$('turn').textContent='…';$('action').textContent='道順を調べています';$('goal').textContent=target[0];return true}
   const F=actor(),l=michi.path(F.x+mai.ox,F.z+mai.oz,target[1]+mai.ox,target[2]+mai.oz)?.map(([x,z])=>[x-mai.ox,z-mai.oz]);
   if(l){far=l;let k=0;while(k+1<l.length&&l[k+1][0]>-1750&&l[k+1][0]<3750&&l[k+1][1]>-4750&&l[k+1][1]<1150)k++;for(let i=k+1;i<l.length;i++)rest+=len(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);route=null;for(let i=k;i>0&&!route;i-=Math.max(1,k>>3))route=plan(F,['',l[i][0],l[i][1]],car)}else route=null
  }else route=plan(actor(),target,car);
  if(!route){reset();say('経路が見つかりません','近くの道からもう一度選択してください');return false}
  document.body.classList.add('guided');$('guide').hidden=false;$('routeOff').hidden=false;
  $('routeNow').textContent=(title?title+'　'+leg+'/'+size+'　':'')+'目的地　'+target[0];
  return true
 }
 function go(i,tour=false,stay=false){
  if(!tour)reset();
  target=Array.isArray(i)?i:D.pl[i];if(!target)return false;
  $('msg').classList.remove('on');if(!stay)menu(false);if(!make())return false;tick(0,true);return true
 }
 function arrive(){
  const name=target[0];if(D.pl.includes(target)){found[name]=1;store.set('found',found)}
  if(queue.length){
   const id=queue.shift();leg++;target=D.pl[id];say(name+' に到着','次は '+target[0]);if(make())tick(0,true);
  }else{const t=title;reset();say(t?t+' 走破！':name+' 付近に到着',t?'最後の目的地　'+name:'案内を終了しました')}
 }
 function tick(dt,force=false){
  if(!route)return;
  last+=dt;if(!force&&car===P.car&&last<.095)return;
  const delta=last;last=0;const F=actor();
  if(car!==P.car&&!make())return;
  let hit=track(route,F.x,F.z,Math.max(0,progress-4));
  const threshold=car?10:6;
  if(hit.dist>threshold)hold+=delta;else hold=0;
  if(hold>.7){if(!make())return;hit=track(route,F.x,F.z)}
  progress=hit.d;
  let remain=route.total-progress,dist=len(F.x-target[1],F.z-target[2]);
  if(!far&&(dist<(car?18:8)||(remain<(car?9:4)&&hit.dist<threshold))){arrive();return}
  const q=hit.q;let angle=Math.atan2(q.u*-1,-q.v)-F.yaw;
  let text='直進',icon='↑';
  if(hit.dist>threshold){
    const [tx,tz]=q.pos(hit.d-q.s);angle=Math.atan2(F.x-tx,F.z-tz)-F.yaw;text='道まで '+meters(hit.dist)
  }else if(remain<28){icon=far?'↑':'◎';text=far?'となりの町へ':'目的地付近'}
  else{
    for(const b of route.segs){
     if(b.s<=progress+.5||b.s>progress+240)continue;
     let cross=q.u*b.v-q.v*b.u,dot=q.u*b.u+q.v*b.v;
     if(dot<.68){icon=dot<-.79?'↶':cross>0?'↱':'↰';text=meters(b.s-progress)+' 先 '+(dot<-.79?'折り返し':cross>0?'右折':'左折');break}
    }
  }
  if(Math.cos(angle)<.48||hit.dist>threshold)icon=['↑','↖','←','↙','↓','↘','→','↗'][(Math.round(angle*4/Math.PI)%8+8)%8];
  $('turn').textContent=icon;$('action').textContent=text;$('goal').textContent=(title?leg+'/'+size+'　':'')+target[0]+'　'+meters(remain+hit.dist+rest);
 }
 function paint(g,X,Z,mini=0){
  if(!route)return;
  if(far){g.save();g.beginPath();for(const[x,z]of far)g.lineTo(X(x),Z(z));g.lineJoin='round';g.lineCap='round';g.strokeStyle='#073478';g.lineWidth=mini?mini*5:9;g.stroke();g.strokeStyle='#07c5ff';g.lineWidth=mini?mini*2.8:5;g.stroke();g.restore()}
  g.save();g.beginPath();
  for(const q of route.segs){
   if(q.s+q.l<progress)continue;
   for(const t of [Math.max(0,progress-q.s),q.l]){const [x,z]=q.pos(t);g.lineTo(X(x),Z(z))}
  }
  g.lineJoin='round';g.lineCap='round';g.strokeStyle='#073478';g.lineWidth=mini?mini*5:10;g.stroke();g.strokeStyle='#07c5ff';g.lineWidth=mini?mini*2.8:6;g.stroke();
  g.beginPath();g.arc(X(target[1]),Z(target[2]),mini?mini*6:16,0,7);g.fillStyle='#ffb321';g.fill();g.restore()
 }
 $('routeOff').onclick=()=>{reset();list();big()};
 $('categories').innerHTML=groups.concat('未訪問').map((n,i)=>'<button data-filter="'+i+'">'+n+'</button>').join('');
 $('categories').onclick=e=>{if(!e.target.dataset.filter)return;filter=+e.target.dataset.filter;list();big()};
 $('courses').innerHTML=courses.map(([n,l],i)=>'<button data-tour="'+i+'">'+n+'　'+l.length+'か所</button>').join('');
 $('courses').onclick=e=>{if(!e.target.dataset.tour)return;reset();const [name,ids]=courses[+e.target.dataset.tour];title=name;size=ids.length;queue=ids.slice();leg=1;go(queue.shift(),true)};
 function visible(p){return (!filter||(filter===groups.length?!found[p[0]]:p[4]===filter))&&p[0].toLowerCase().includes($('findPlace').value.trim().toLowerCase())}
 $('findPlace').oninput=()=>{list();big()};
 function mark(){for(let b of $('categories').children)b.classList.toggle('on',+b.dataset.filter===filter)}
 return {go,tick,paint,reset,visible,mark,get target(){return target},get route(){return route},get progress(){return progress}}
}