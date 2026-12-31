// 音の出典。名前の表示が条件の録音（CC BY）は全部ここに書く。録音を足したり替えたりしたら、ここも直す（設定画面の「音の出典」に出る）
const F3='CC BY 3.0（creativecommons.org/licenses/by/3.0）'
export const SHUTTEN=[
 ['','効果音は、本物の録音を切り出し、長さ・高さ・音量などを加工し、重ねて使っています。踏切・歩行者用信号・後退の合図は電子音で作りました。'],
 ['FSD50K（CC BY 4.0　creativecommons.org/licenses/by/4.0）','E. Fonseca, X. Favory, J. Pons, F. Font, X. Serra。Freesound の投稿83本を使用。うち73本は CC0、次の10本は '+F3],
 ['タイヤの鳴き','audible-edge「Nissan Maxima burnout (04-25-2009)」'],
 ['カエル','daveincamas「200703101950PacificChorusFrogs1」'],
 ['すずめ','Sparrer「sparrows.wav」'],
 ['トビ','dobroide「20070325.kite.mono.wav」'],
 ['空気の抜ける音・ロボット','estlacksensory「Estlack_pneumatic_1」／LG「Servo04.wav」'],
 ['恐竜','Corsica_S「bear.wav」／roubignolle「Elephant-Grognement」'],
 ['店のベル・引き戸','Taira Komori「door_chime1」「Slide_door_O」'],
 ['セミと鳥（Wikimedia Commons）','アブラゼミ：ISAKA Yoji（CC BY 2.1 JP）／ニイニイゼミ「Platypleura kaempferi v01」：Σ64（CC BY 3.0）／ヒグラシ「Tanna japonensis v01」：Σ64（CC BY 4.0）／ウグイス2本：Jnn（CC BY 2.1 JP　creativecommons.org/licenses/by/2.1/jp）'],
]
export function shutten(footer){
 const b=document.createElement('button'),d=document.createElement('div'),e=document.createElement('button')
 b.type=e.type='button';b.textContent='音の出典';e.textContent='出典をとじる';d.hidden=true;d.style.cssText='user-select:text;-webkit-user-select:text;overflow-wrap:anywhere'
 for(const[k,t]of SHUTTEN){const p=document.createElement('p');p.style.margin='5px 0';if(k){const s=document.createElement('b');s.textContent=k+'　';p.append(s)}p.append(t);d.append(p)}
 e.style.cssText='width:100%';d.append(e)
 b.onclick=()=>{d.hidden=!d.hidden;if(!d.hidden)d.scrollIntoView({block:'nearest'})};e.onclick=()=>{d.hidden=true;b.focus()}
 footer.append(b,d)
}
