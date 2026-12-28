// いま開いている「地図の一枚」。福井駅の一枚(0_0)のほかに、県全域と加賀市を同じ大きさ・同じ形の枚に分けて持つ（作るのは tools/ken）。
// どの枚も、枚の中の座標は同じ範囲（東西 -2200〜4200、南北 -5200〜1600）。全体の座標＝枚の中の座標＋(ox,oz)
import {sen} from './senro.js'
export const SX=4800,SZ=5200
// 町ごとのスマホ版（tools/tsuruga.mjs が index.html に window.fukuiMachi={k:名前,m:始まりの枚,l:[入っている枚]} を書く）。無ければ福井駅から
export const MACHI=globalThis.fukuiMachi||null,HAJIME=MACHI?.m||'0_0',KEY=MACHI?MACHI.k+'-':'fukui-'
const MA={'-3_9':{v:1,m:'-3_9',x:1079,z:-548,y:5,yaw:-2.3,cx:1066,cz:-566,cyaw:.8,car:0,first:0,se:1,we:0,tm:0,place:'敦賀駅 西口',sub:'駅前の広場からスタート',goal:null},
 '1_-5':{v:1,m:'1_-5',x:3350,z:-630,y:5,yaw:Math.PI,cx:0,cz:0,cyaw:0,car:0,first:0,se:1,we:0,tm:0,place:'大聖寺駅',sub:'駅前からスタート',goal:null}}
export const hajime=(se,we,y)=>MA[MACHI?.m]?{...MA[MACHI.m],se,we,y}:{v:1,x:-77,z:-58,y,yaw:Math.atan2(-.954,-.3),cx:0,cz:0,cyaw:0,car:0,first:0,se,we,tm:0,place:'福井駅 西口',goal:null},hajimeAt=()=>MA[MACHI?.m]?MA[MACHI.m]:{x:-77,z:-58,place:'福井駅 西口',sub:'恐竜たちのいる広場からスタート'}
export const mai={id:'0_0',home:true,ox:0,oz:0,base:'',list:new Set(MACHI?.l||[HAJIME])}
export function use(id){const[i,j]=id.split('_').map(Number);Object.assign(mai,{id,home:id==='0_0',ox:i*SX,oz:j*SZ,base:id==='0_0'?'':'ken/'+id+'/'})}
// 枚の一覧。無い版（ブラウザ・スマホ）では福井の一枚だけになる
export async function open(){if(MACHI)return;try{const r=await fetch('ken/mai.json');if(r.ok){mai.list=new Set(await r.json());mai.list.add('0_0')}}catch{}}
// 端に近づいた時に移る先。いちばん真ん中に近い枚を選ぶ。[番号, 新しい枚でのx, z]
export function next(x,z,edge=780,ready){const d=(a,b)=>Math.min(a+2200,4200-a,b+5200,1600-b),now=d(x,z);if(now>edge)return null;const[i,j]=mai.id.split('_').map(Number);let b=null,m=now+300;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const id=(i+p)+'_'+(j+q);if(!p&&!q||!mai.list.has(id))continue;const a=x-p*SX,c=z-q*SZ,e=d(a,c);const u=ready?.(id)?600:0;if(e>now+300&&e+u>m){m=e+u;b=[id,a,c]}}
 // 角（ななめの枚が無い所や、もう片方の端にも近い所）：どの枚も「真ん中に近い」にならず移れなかった。いちばん近い端の側にとなりがあれば、そこへ移る
 if(!b&&now<330)for(const[p,q,v]of[[-1,0,x+2200],[1,0,4200-x],[0,-1,z+5200],[0,1,1600-z]].sort((a,b)=>a[2]-b[2])){if(v>330)break;const id=(i+p)+'_'+(j+q);if(!mai.list.has(id))continue;const a=x-p*SX,c=z-q*SZ;if(d(a,c)>=Math.min(now,45))return[id,a,c]}
 return b}
// 福井の外の区画：確かめていない個人の店の名前は出さず、チェーン店と公共の建物だけ名前を出す
const CHAIN=/セブン.?イレブン|ファミリーマート|ローソン|ミニストップ|マクドナルド|モスバーガー|ケンタッキー|ガスト|サイゼリヤ|ココス|すき家|吉野家|松屋|なか卯|ジョイフル|くら寿司|スシロー|はま寿司|かっぱ寿司|アトム|CoCo壱|餃子の王将|来来亭|8番らーめん|スターバックス|コメダ|秋吉|ゲンキー|クスリのアオキ|ウエルシア|ツルハ|スギ薬局|V・?drug|ハニー|バロー|平和堂|アピタ|イオン|ヤマダ|ケーズ|コメリ|カーマ|DCM|ムサシ|ニトリ|しまむら|西松屋|ユニクロ|ダイソー|セリア|ENEOS|出光|apollostation|道の駅|銀行|信用金庫|郵便局|JA/
const KOKYO=/学校|大学|高専|幼稚園|保育|こども園|市役所|町役場|支所|図書館|公民館|警察|交番|駐在所|消防|市立|町立|県立|国立|体育館|美術館|博物館|資料館|税務署|裁判所|駅$/,SHU=/ENEOS|エネオス|ESSO|出光|IDEMITSU|apollostation|昭和シェル|コスモ石油|COSMO|JOMO|キグナス|カナショク/i
// いまいる市町と町名（tools/ken/machi.mjs）。町名は地図にある町の中心のうち、同じ市町でいちばん近い物
export const machi={d:null,at(x,z){const d=machi.d;if(!d)return null;const i=Math.floor((x+2200)/100),j=Math.floor((z+5200)/100),c=i<0||j<0||i>63||j>67?0:parseInt(d.k[j*64+i],36)||0;let n='',m=1400;for(const p of d.p){if(c&&p[2]&&p[2]!==c)continue;const e=Math.hypot(p[0]-x,p[1]-z);if(e<m){m=e;n=p[3]}}return{c:d.c[c]||'',n}}};
// その枚のチェーン店・店構え・ガソリンスタンドの一覧（tools/ken/mise.mjs）。福井駅の一枚は stores.json と tenants.js を使う
export const mise={d:null,has:()=>true};export async function miseLoad(){mise.d=null;machi.d=null;await sen.load();try{const r=await fetch(mai.base+'machi.json');if(r.ok)machi.d=await r.json()}catch{}if(mai.home)return;try{const r=await fetch(mai.base+'mise.json');if(r.ok)mise.d=await r.json()}catch{}}
const inP=(p,x,z)=>{let k=false;const n=p.length/2;for(let i=0,j=n-1;i<n;j=i++){const a=p[i*2]/10,b=p[i*2+1]/10,c=p[j*2]/10,d=p[j*2+1]/10;if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
export function chunk(c,shape,i){const M=mise.d;
 if(M){c.sg=c.sg.filter(s=>!SHU.test(s[0])&&!(shape(s[0],s[1],s[2],s[6])>=0&&mise.has(shape(s[0],s[1],s[2],s[6]))));c.ps=c.ps.filter(p=>!SHU.test(p[4]))}
 for(const s of c.sg){if(CHAIN.test(s[0])||KOKYO.test(s[0]))continue;if(!M)s.shape=shape?.(s[0],s[1],s[2],s[6]);s[0]=''}c.ps=c.ps.filter(p=>CHAIN.test(p[4]));
 if(M){for(const s of M.sg[i]||[])c.sg.push([...s]);const x0=-2200+(i/17|0)*400,z0=-5200+i%17*400,nw=(M.b[i]||[]).map(b=>b[0]);for(const b of M.b[i]||[])c.b.push([...b]);
  // 足した建物とスタンドの屋根の下にある木・車・駐車線・自販機はどける
  for(const f of M.fu)if(f[5]&&f[1]>x0-20&&f[1]<x0+420&&f[2]>z0-20&&f[2]<z0+420)nw.push(f[5]);if(nw.length)for(const k of['tr','park','slots','vend'])if(c[k])c[k]=c[k].filter(t=>!nw.some(p=>[[0,0],[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]].some(([a,b])=>inP(p,t[0]+a,t[1]+b))))}
 return c}
