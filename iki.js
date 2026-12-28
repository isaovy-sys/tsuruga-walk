// 裏で町を組み立てる時の息つぎ。ms より長く続けて計算したら、表の画面が1コマ描くまで待つ。ms が0の時（表で開く時）は何もしない
export const iki={ms:0,t:0}
export const rest=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(()=>{iki.t=performance.now();r()},0)))
export const yasu=()=>iki.ms&&performance.now()-iki.t>iki.ms?rest():null
// function* で書いた計算を、息つぎしながら（表の時は一気に）最後まで進める
export async function mawasu(g){for(;;){const r=g.next();if(r.done)return r.value;if(iki.ms&&performance.now()-iki.t>iki.ms)await rest()}}
export const ikki=g=>{for(;;){const r=g.next();if(r.done)return r.value}}
