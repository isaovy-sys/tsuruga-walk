// 裏で町を組み立てる時の息つぎ。ms より長く続けて計算したら、表の画面が1コマ描くまで待つ。ms が0の時（表で開く時）は何もしない
export const iki={ms:0,t:0,b:0},tyou=()=>iki.ms&&performance.now()-iki.t>(iki.b||iki.ms)
// アプリで端まで遠い時（yutori）は、表が1コマ描いた残りの時間だけ使う。残りが無いコマは1回だけ見送る
export const rest=()=>new Promise(r=>{let n=0;const go=ts=>setTimeout(()=>{const t=performance.now();iki.b=0;if(iki.ms&&window.fukuiNaka?.yutori?.()){const a=15-(t-ts);if(a<2&&n++<1)return requestAnimationFrame(go);iki.b=Math.max(3,Math.min(iki.ms,a))}iki.t=t;r()},0);requestAnimationFrame(go)})
export const yasu=()=>tyou()?rest():null
// function* で書いた計算を、息つぎしながら（表の時は一気に）最後まで進める
export async function mawasu(g){for(;;){const r=g.next();if(r.done)return r.value;if(tyou())await rest()}}
export const ikki=g=>{for(;;){const r=g.next();if(r.done)return r.value}}
