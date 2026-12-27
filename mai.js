// いま開いている「地図の一枚」。福井駅の一枚(0_0)のほかに、県全域と加賀市を同じ大きさ・同じ形の枚に分けて持つ（作るのは tools/ken）。
// どの枚も、枚の中の座標は同じ範囲（東西 -2200〜4200、南北 -5200〜1600）。全体の座標＝枚の中の座標＋(ox,oz)
export const SX=4800,SZ=5200
// 1つの町だけの版（tools/tsuruga.mjs が index.html に window.fukuiMachi を書く）。無ければ福井駅から
export const MACHI=globalThis.fukuiMachi||null,HAJIME=MACHI||'0_0'
const MA={'-3_9':{v:1,m:'-3_9',x:1079,z:-548,y:5,yaw:-2.3,cx:1066,cz:-566,cyaw:.8,car:0,first:0,se:1,we:0,tm:0,place:'敦賀駅 西口',sub:'駅前の広場からスタート',goal:null}}
export const hajime=(se,we,y)=>MACHI?{...MA[MACHI],se,we,y}:{v:1,x:-77,z:-58,y,yaw:Math.atan2(-.954,-.3),cx:0,cz:0,cyaw:0,car:0,first:0,se,we,tm:0,place:'福井駅 西口',goal:null},hajimeAt=()=>MACHI?MA[MACHI]:{x:-77,z:-58,place:'福井駅 西口',sub:'恐竜たちのいる広場からスタート'}
export const mai={id:'0_0',home:true,ox:0,oz:0,base:'',list:new Set([HAJIME])}
export function use(id){const[i,j]=id.split('_').map(Number);Object.assign(mai,{id,home:id==='0_0',ox:i*SX,oz:j*SZ,base:id==='0_0'?'':'ken/'+id+'/'})}
// 枚の一覧。無い版（ブラウザ・スマホ）では福井の一枚だけになる
export async function open(){if(MACHI)return;try{const r=await fetch('ken/mai.json');if(r.ok){mai.list=new Set(await r.json());mai.list.add('0_0')}}catch{}}
// 端に近づいた時に移る先。いちばん真ん中に近い枚を選ぶ。[番号, 新しい枚でのx, z]
export function next(x,z,edge=780,ready){const d=(a,b)=>Math.min(a+2200,4200-a,b+5200,1600-b),now=d(x,z);if(now>edge)return null;const[i,j]=mai.id.split('_').map(Number);let b=null,m=now+300;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const id=(i+p)+'_'+(j+q);if(!p&&!q||!mai.list.has(id))continue;const a=x-p*SX,c=z-q*SZ,e=d(a,c);const u=ready?.(id)?600:0;if(e>now+300&&e+u>m){m=e+u;b=[id,a,c]}}return b}
// 福井の外の区画：確かめていない個人の店の名前は出さず、チェーン店と公共の建物だけ名前を出す
const CHAIN=/セブン.?イレブン|ファミリーマート|ローソン|ミニストップ|マクドナルド|モスバーガー|ケンタッキー|ガスト|サイゼリヤ|ココス|すき家|吉野家|松屋|なか卯|ジョイフル|くら寿司|スシロー|はま寿司|かっぱ寿司|アトム|CoCo壱|餃子の王将|来来亭|8番らーめん|スターバックス|コメダ|秋吉|ゲンキー|クスリのアオキ|ウエルシア|ツルハ|スギ薬局|V・?drug|ハニー|バロー|平和堂|アピタ|イオン|ヤマダ|ケーズ|コメリ|カーマ|DCM|ムサシ|ニトリ|しまむら|西松屋|ユニクロ|ダイソー|セリア|ENEOS|出光|apollostation|道の駅|銀行|信用金庫|郵便局|JA/
export function chunk(c,shape){for(const s of c.sg){if(s[8]===2||CHAIN.test(s[0]))continue;s.shape=shape?.(s[0],s[1],s[2],s[6]);s[0]=''}c.ps=c.ps.filter(p=>CHAIN.test(p[4]));return c}
