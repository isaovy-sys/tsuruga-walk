// 中華そば 一力。店舗の南面・隣接駐車場は https://seki-log.com/ichiriki/ と地図の輪郭を参照。
// 袖壁と看板は写真に合わせ、裏側、室外機、窓割りなどは推定。
import {shop} from './tsuruga-shopkit.js'
export const info={名前:'中華そば 一力',枚:'-3_9',原点:[-610,-574],消す:[[0,0]],木:[],遠く:900}
export function keidai(T,H){
 const q=shop(T,H),{sign,frame,win,R,word,g}=q
 const top=win(0,0,960,240,{fr:'#433b36',nx:9,ny:2,cur:.21,on:.39}),door=win(0,248,720,310,{fr:'#514439',nx:4,ny:2,on:.65})
 const name=sign(0,570,1460,365,'','#dc9892','#fff',1)
 g.save();g.shadowColor='#63302d';g.shadowBlur=11;g.shadowOffsetY=6
 word('中 華 そ ば',483,717,152,'#954054',{w:685,font:'Yu Mincho,serif'})
 word('一 力',1103,808,188,'#17161b',{w:410,font:'Yu Mincho,serif'});g.restore()
 const noren=sign(990,0,660,173,'中華そば　一力','#f2e2ce','#7c2520',94,.38,'Yu Mincho,serif')
 const F=frame(-3.6,9.5,.998,-.064,H(0,9.5)),{box,block}=F
 box(0,8.24,.72,18.77,-2,7.47,'be','gr')
 const b=block(0,0,8.24,18.77)
 for(let s of [1,3])for(let j=0;j<4;j++)b.face(s,3+j*4,4.4+j*4,4.22,5.61,.035,top,1)
 box(0,8.24,0,1,3.05,5.04,'pk')
 box(0,8.24,0,1,6.89,7.58,'pk')
 box(-.04,8.28,-.03,18.8,7.57,7.69,'al')
 b.face(0,.05,8.19,3.09,5.02,.021,name)
 b.face(0,.2,8.04,5.04,6.89,-.695,top,1)
 b.face(0,.12,8.12,.12,2.96,-.686,door,1)
 b.face(0,.32,2.84,1.97,2.54,-.49,noren)
 for(let x of [0,8.06])box(x,x+.18,0,.85,-1,7.56,'be')
 for(let x of [.65,6.6]){
  box(x,x+.89,.04,.63,5.05,5.63,'iv')
  for(let j=0;j<8;j++)box(x+.05,x+.83,.02,.045,5.12+j*.054,5.143+j*.054,'gr')
 }
 for(let j=0;j<6;j++)box(.28+j*.45,.32+j*.45,-.49,-.46,1.97,2.25,'bk')
 box(.05,2.95,-2.03,.31,2.76,2.9,'al')
 for(let x of [.14,2.86])box(x,x+.079,-2,-1.92,-.78,2.83,'gr')
 box(3.29,7.98,-.68,.25,-.6,.45,'st')
 for(let j=0;j<6;j++){
  const leaf='leaf'+j;R(1510+j*72,405,64,64,j%2?'#516032':'#3d532f');q.K[leaf]=[1511+j*72,406,1572+j*72,468]
  box(3.34+j*.76,4.1+j*.76,-.57,.2,.44,1.33+.23*Math.sin(j*3.8),leaf)
 }
 return q.finish()
}