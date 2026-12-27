// 読みこみ中に見せる絵。どれもゲームの中で撮った物（www/e/、作り方は output/see/e.sh）。[ファイル, 場所, 町, 枚の番号…]
export const E=[
 ['eki','福井駅西口　恐竜広場','福井市','0_0'],
 ['tojinbo','東尋坊','坂井市三国町','-2_-3'],
 ['daishoji','大聖寺の町なみ','加賀市','1_-5'],
 ['ono','越前大野城','大野市','5_2'],
 ['tanbo','実りの福井平野','福井市','0_-2'],
 ['kehi','氣比神宮の大鳥居','敦賀市','-3_9'],
 ['kaigan','越前海岸','越前町','-5_2'],
 ['kannon','加賀大観音','加賀市','2_-5'],
 ['kyoryu','福井県立恐竜博物館','勝山市','5_0'],
 ['ukimido','柴山潟の浮御堂','加賀市片山津','3_-6'],
]
// 枚に合う絵。無ければ、いちばん近い枚の絵
export function chikai(id){const[i,j]=(id||'0_0').split('_').map(Number);let b=0,m=1e9;E.forEach((e,k)=>{for(const q of e.slice(3)){const[a,c]=q.split('_').map(Number),d=Math.hypot(a-i,(c-j)*1.08);if(d<m){m=d;b=k}}});return b}
// 絵を順に見せる。2枚を重ねて、次の絵が開けてから入れかえる。戻り値で止める
export function miseru(box,cap,k,sec=5){const A=[0,1].map(()=>{const d=document.createElement('div');d.className='ez';box.prepend(d);return d});let n=0,on=true,t=0
 const show=async()=>{const e=E[k%E.length],i=new Image();i.src='e/'+e[0]+'.jpg';try{await i.decode()}catch{return next()}if(!on)return;const a=A[n++%2],b=A[n%2];a.style.backgroundImage=`url(${i.src})`;a.classList.add('on');b.classList.remove('on');if(cap){const m=document.createElement('b');m.textContent=e[1];cap.replaceChildren(m,e[2])}next()},next=()=>{if(on)t=setTimeout(()=>{k++;show()},sec*1000)};show()
 return()=>{on=false;clearTimeout(t)}}
