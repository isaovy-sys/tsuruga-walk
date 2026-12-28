// 壁・道・水などの模様をその場で描く
import * as T from 'three';
import {ikki} from './iki.js'
export const mobile=/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&innerWidth<1100);
// PC専用アプリの最高画質。数と描く距離は開いた時に決まる
export const ultra=(()=>{if(!window.fukuiPC||mobile)return false;try{return (JSON.parse(localStorage.getItem('fukui-q'))??3)===3}catch{return true}})();
const S=mobile?.5:1;let sd=11;export const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const R=(a,b)=>a+rnd()*(b-a);
export const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export function tex(c,srgb=true,rep=true){const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=mobile?4:ultra?16:12;return t}
// ---- スマホのメモリを節約する道具（iPhoneは使いすぎるとページごと落とされる）。karu＝前に落ちた回数で、大きいほど軽くする
export const karu=mobile?Math.min(2,+globalThis.fukuiKaru||0):0
// 描き終わった大きな絵を小さくして、元の紙はすぐ空ける
export function chijime(c,k=karu?.35:.5){if(!mobile)return c;const o=cv(Math.round(c.width*k),Math.round(c.height*k)),g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,o.width,o.height);c.width=c.height=1;return o}
// 画面へ渡したら手元の紙を空ける。後から描きかえる絵には使わない
export function akeru(t){if(mobile)t.onUpdate=()=>{t.onUpdate=null;const i=t.image;if(i?.getContext)i.width=i.height=1;else if(i?.close)i.close();else if(i?.data)i.data=null};return t}
// 街を作りながら描き足す大きな紙：後で と印を付け、街ができたら game.js の shimau でまとめて縮めて空ける（スマホだけ）
const ATO=[];export const ato=t=>{if(mobile)ATO.push(t);return t};export function shimau(){for(const t of ATO.splice(0)){t.image=chijime(t.image,karu?.4:.5);t.needsUpdate=true;akeru(t)}}
export function noise(g,w,h,n,a,sz=2){ikki(noiseG(g,w,h,n,a,sz))}
function*noiseG(g,w,h,n,a,sz=2){for(let i=0;i<n;i++){if(i%1500===1499)yield;const v=rnd()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${rnd()*a})`;const s=R(.5,sz);g.fillRect(rnd()*w,rnd()*h,s,s)}}
function facade(B,F,pw,ph,base,draw,o={}){
 const w=B*pw*S,h=F*ph*S,C=cv(w,h),E=cv(w,h),M=cv(w,h),c=C.getContext('2d'),e=E.getContext('2d'),m=M.getContext('2d');
 for(const g of[c,e,m])g.scale(S,S);const W=B*pw,H=F*ph;c.fillStyle=base;c.fillRect(0,0,W,H);e.fillStyle='#000';e.fillRect(0,0,W,H);m.fillStyle=`rgb(0,${(o.rough??.85)*255|0},${(o.metal??0)*255|0})`;m.fillRect(0,0,W,H);
 noise(c,W,H,W*H/90,.05,4);
 const k={c,e,m,
  fr(x,y,w,h,col,rough=.5,metal=.2){c.fillStyle=col;c.fillRect(x,y,w,h);m.fillStyle=`rgb(0,${rough*255|0},${metal*255|0})`;m.fillRect(x,y,w,h)},
  win(x,y,w,h,p={}){const f=p.f??5,fc=p.fc||'#8d9296';k.fr(x-f,y-f,w+f*2,h+f*2,fc);
   const g=c.createLinearGradient(0,y,0,y+h),t=p.tint||[72,92,108];const v=R(.75,1.15);g.addColorStop(0,`rgb(${t.map(q=>q*v*1.25|0)})`);g.addColorStop(1,`rgb(${t.map(q=>q*v*.7|0)})`);c.fillStyle=g;c.fillRect(x,y,w,h);
   m.fillStyle='rgb(0,22,150)';m.fillRect(x,y,w,h);
   if((p.cur??.5)>rnd()){const cw=w*R(.18,.95),cl=['#d9d4c8','#e6e3da','#c5cbd0','#d6c9b4'][rnd()*4|0];c.globalAlpha=.55;c.fillStyle=cl;c.fillRect(rnd()<.5?x:x+w-cw,y,cw,h);c.globalAlpha=1}
   if(rnd()<(p.lit??.4)){const L=['#ffd79a','#ffe3b4','#fff0d2','#ffcf86','#eaf2ff'][rnd()*5|0];e.globalAlpha=R(.45,1);e.fillStyle=L;e.fillRect(x,y,w,h);e.globalAlpha=1}
   const n=p.split??2;for(let i=1;i<n;i++)k.fr(x+w*i/n-2,y,4,h,fc);if(p.bar)k.fr(x,y+h*p.bar-2,w,4,fc)},
  sh(x,y,w,h,a=.3){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x,y,w,h)}};
 if(o.pre)o.pre(k,W,H);
 for(let f=0;f<F;f++)for(let b=0;b<B;b++)draw(k,b*pw,H-(f+1)*ph,f,b,pw,ph);
 return new T.MeshStandardMaterial({map:tex(C),emissiveMap:tex(E),emissive:0xffffff,emissiveIntensity:0,roughnessMap:tex(M,false),metalnessMap:null,roughness:1,metalness:0,vertexColors:true,envMapIntensity:1,...(()=>{const mm=tex(M,false);return{metalnessMap:mm,roughnessMap:mm,metalness:1}})()})}
const siding=(st,a)=>(k,W,H)=>{for(let y=0;y<H;y+=st){k.c.fillStyle=`rgba(0,0,0,${a})`;k.c.fillRect(0,y,W,1.6);k.c.fillStyle='rgba(255,255,255,.12)';k.c.fillRect(0,y+1.6,W,1.4)}};
const brick=(bw,bh,a)=>(k,W,H)=>{for(let y=0,r=0;y<H;y+=bh,r++)for(let x=(r%2)*bw/2;x<W;x+=bw){k.c.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:200},150,${rnd()*a})`;k.c.fillRect(x+1,y+1,bw-2,bh-2);k.c.strokeStyle='rgba(0,0,0,.13)';k.c.strokeRect(x,y,bw,bh)}};
const house=(base,pre,wood)=>facade(8,2,256,256,base,(k,x,y,f,b,w,h)=>{const r=rnd();
 if(f===0&&(b===2||b===6)){k.fr(x+58,y+52,112,204,wood?'#4a3626':'#5c4a3c',.5);k.fr(x+66,y+60,96,190,['#6d4a30','#3d4247','#7a5a3e'][rnd()*3|0],.45,.1);k.win(x+140,y+70,14,150,{f:2,lit:.7,split:1,cur:0});k.fr(x+76,y+150,6,32,'#c9ccd0',.3,.8);k.fr(x+30,y+34,170,12,'#6b6f73');k.sh(x+30,y+46,170,40,.35);return}
 if(f===0&&b%4===0){k.win(x+34,y+70,188,182,{split:2,fc:wood?'#3b2d22':'#b9bcbd',cur:.8,lit:.5});k.sh(x+24,y+60,208,22);return}
 if(r<.22){k.win(x+92,y+76,56,74,{split:1,f:4,cur:.2,lit:.25,fc:wood?'#3b2d22':'#c3c6c7'});return}
 if(r<.32){if(f===0){k.fr(x+90,y+190,86,60,'#dcdcd6',.6);k.fr(x+97,y+198,48,46,'#b6b8b5',.6);k.fr(x+118,y+20,6,170,'#cfcfc9')}return}
 k.win(x+54,y+66,148,f?112:104,{split:2,fc:wood?'#3b2d22':'#bfc3c5',lit:.42});k.sh(x+48,y+58,160,18);
 if(f===1&&rnd()<.35){for(let i=0;i<13;i++)k.fr(x+44+i*14,y+150,4,66,'#a9adaf',.4,.5);k.fr(x+40,y+144,184,7,'#a9adaf',.4,.5);k.fr(x+40,y+214,184,10,'#8f9294')}
},{pre,rough:.88});
export function*materialsG(){const m={};
 yield;m.wood=facade(4,1,256,256,'#cbb999',(k,x,y,f,b,w,h)=>{k.fr(x,y,18,h,'#5a3a26',.8);k.fr(x,y+60,w,12,'#5a3a26',.8);k.fr(x,y+226,w,30,'#6b6a66',.9);if(b%2){k.fr(x+40,y+80,176,146,'#ece6d6',.9);for(let i=0;i<=6;i++)k.fr(x+40+i*29,y+80,3,146,'#5a3a26');for(let i=0;i<5;i++)k.fr(x+40,y+80+i*36,176,3,'#5a3a26');k.e.fillStyle='#d9a55a';k.e.fillRect(x+40,y+80,176,146)}});
 // 駅前だけの壁：銀色の外壁・緑のガラス・黒い板・住宅塔・ホテル・屋根の裏
 yield;m.pan=facade(2,2,256,256,'#d9dde0',()=>{},{pre:(k,W,H)=>{for(let y=0;y<H;y+=64){k.c.fillStyle='rgba(255,255,255,.55)';k.c.fillRect(0,y+4,W,5);k.c.fillStyle='rgba(60,68,76,.34)';k.c.fillRect(0,y,W,4);const g=k.c.createLinearGradient(0,y+9,0,y+64);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(70,80,90,.12)');k.c.fillStyle=g;k.c.fillRect(0,y+9,W,55)}k.c.fillStyle='rgba(60,68,76,.2)';for(let x=0;x<W;x+=256)k.c.fillRect(x,0,3,H)},rough:.42,metal:.35});
 yield;m.dpk=facade(4,4,256,256,'#5f5e62',(k,x,y)=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){const v=R(74,142)|0;k.fr(x+i*32+1,y+j*128+1,30,126,`rgb(${v},${v-2},${v+4})`,.6,.2)}},{rough:.6});
 yield;m.sbu=facade(4,4,256,256,'#e4dfd8',(k,x,y,f,b)=>{k.c.fillStyle='rgba(90,84,78,.28)';for(let i=0;i<4;i++)k.c.fillRect(x+i*64,y,3,256);k.c.fillRect(x,y+126,256,3);k.c.fillRect(x,y+253,256,3);k.c.fillStyle='rgba(255,255,255,.3)';for(let i=0;i<4;i++)k.c.fillRect(x+i*64+3,y,2,256)},{rough:.75});
 yield;for(const[n,a,b]of[['sof','#c9aa82','rgba(80,56,34,.28)'],['sof2','#e2e6e7','rgba(90,102,110,.42)']]){const c=cv(256,256),g=c.getContext('2d');g.fillStyle=a;g.fillRect(0,0,256,256);noise(g,256,256,5000,.06,4);g.fillStyle=b;if(n==='sof')for(let i=0;i<8;i++)g.fillRect(0,i*32,256,3);else for(let i=0;i<2;i++){g.fillRect(i*128,0,16,256);g.fillRect(0,i*128,256,8)}m[n]=new T.MeshStandardMaterial({map:tex(c),emissiveMap:tex(c),emissive:0xffe2b8,emissiveIntensity:0,vertexColors:true,roughness:.8,side:T.DoubleSide})}
 yield;return m}
// 路面の文字・夜の看板・塀・生け垣・花・石段
const JF='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif';
function*extra(o){let c=cv(1024,512),g=c.getContext('2d');g.fillStyle=g.strokeStyle='#fff';g.textAlign='center';g.textBaseline='middle';const cell=(i,f)=>{g.save();g.translate(i*128,0);f();g.restore()};
 yield;cell(1,()=>{g.font=`900 92px ${JF}`;['止','ま','れ'].forEach((s,i)=>{g.save();g.translate(64,86+i*170);g.scale(1.22,1.75);g.fillText(s,0,0);g.restore()})});
 const ar=(st,l,r)=>{g.lineWidth=15;if(st){g.beginPath();g.moveTo(64,505);g.lineTo(64,150);g.stroke();g.beginPath();g.moveTo(64,8);g.lineTo(34,170);g.lineTo(94,170);g.fill()}else{g.beginPath();g.moveTo(64,505);g.lineTo(64,230);g.stroke()}for(const s of[l?-1:0,r?1:0]){if(!s)continue;g.beginPath();g.moveTo(64,330);g.quadraticCurveTo(64,235,64+s*26,222);g.stroke();g.beginPath();g.moveTo(64+s*60,205);g.lineTo(64+s*18,130);g.lineTo(64+s*18,290);g.fill()}};cell(2,()=>ar(1,1,0));cell(3,()=>ar(1,0,0));cell(4,()=>ar(0,0,1));
 yield;cell(5,()=>{g.font='900 104px Arial,sans-serif';['4','0'].forEach((s,i)=>{g.save();g.translate(64,136+i*240);g.scale(1.3,2.5);g.fillText(s,0,4);g.restore()})});g.globalCompositeOperation='destination-out';for(let i=0;i<5000;i++){g.globalAlpha=rnd()*.5;g.fillRect(rnd()*1024,rnd()*512,R(1,3),R(1,5))}o.mark=tex(c,true,false);
 yield;c=cv(1024,1024);g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';const NW=['居酒屋','焼鳥','スナック','カラオケ','寿司','バー','ラーメン','和食','ホルモン','おでん','ワイン','小料理','炭火焼','喫茶','串かつ','地酒','天ぷら','そば処','Bar','クラブ','焼肉','餃子','海鮮','二階','歯科','学習塾','美容室','整体','ダイニング','パブ','定食','お好み焼'],NP=[['#fff','#b3161b'],['#b3161b','#fff'],['#14233f','#ffe9a8'],['#f6c51b','#1a1a1a'],['#1c1c1e','#ff9ec4'],['#3c1a5a','#fff'],['#0e5a46','#fff'],['#fff','#17408b'],['#e85a1c','#fff'],['#201a16','#f3dcae'],['#8a1246','#fff']];
 yield;for(let i=0;i<64;i++){const x=i%8*128,y=(i>>3)*128,p=NP[(i*5+(i>>3))%NP.length],s=NW[(i*11)%NW.length];const q=g.createLinearGradient(x,y,x+128,y);q.addColorStop(0,p[0]);q.addColorStop(1,p[0]);g.fillStyle=q;g.fillRect(x,y,128,128);g.fillStyle=p[1];const n=s.length;if(n<=2){g.font=`800 58px ${JF}`;g.fillText(s,x+64,y+66,118)}else if(n<=4&&n!==3&&!/[A-Z]/.test(s)){g.font=`800 50px ${JF}`;g.fillText(s.slice(0,2),x+64,y+36,116);g.fillText(s.slice(2),x+64,y+92,116)}else{g.font=`800 40px ${JF}`;g.fillText(s,x+64,y+56,116);g.fillRect(x+16,y+88,96,5);g.globalAlpha=.7;g.font=`600 20px ${JF}`;g.fillText(['2F','3F','B1','1F'][i%4],x+64,y+108);g.globalAlpha=1}g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=4;g.strokeRect(x+2,y+2,124,124)}o.neon=tex(c,true,false);
 yield;c=cv(256,256);g=c.getContext('2d');g.fillStyle='#8f8c86';g.fillRect(0,0,256,256);for(let y=0,r=0;y<256;y+=32,r++)for(let x=-32+(r%2)*32;x<256;x+=64){const v=R(178,214)|0;g.fillStyle=`rgb(${v},${v-2},${v-7})`;g.fillRect(x+1.5,y+1.5,61,29)}yield*noiseG(g,256,256,9000,.13,2);for(let i=0;i<22;i++){const x=rnd()*256,q=g.createLinearGradient(0,0,0,150);q.addColorStop(0,'rgba(60,56,48,.3)');q.addColorStop(1,'rgba(60,56,48,0)');g.fillStyle=q;g.fillRect(x,0,R(4,16),150)}o.block=tex(c);
 yield;c=cv(256,256);g=c.getContext('2d');g.fillStyle='#1f2f18';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const v=R(.45,1.25);g.save();g.translate(rnd()*256,rnd()*256);g.rotate(rnd()*7);g.fillStyle=`rgb(${[74,104,52].map(q=>q*v|0)})`;g.beginPath();g.ellipse(0,0,R(4,8),R(2,4),0,0,7);g.fill();g.restore()}o.hedge=tex(c);
 yield;c=cv(256,256);g=c.getContext('2d');for(let i=0;i<520;i++){const a=rnd()*7,r=Math.sqrt(rnd())*108,v=R(.86,1.04);g.save();g.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);g.rotate(rnd()*7);const w=rnd();g.fillStyle=`rgb(${(w<.72?[255,226,234]:w<.985?[250,198,214]:[206,140,146]).map(q=>Math.min(255,q*v)|0)})`;for(let k=0;k<5;k++){g.rotate(1.2566);g.beginPath();g.ellipse(5,0,5,3.4,0,0,7);g.fill()}g.restore()}o.petal=tex(c,true,false);
 yield;c=cv(256,256);g=c.getContext('2d');for(let i=0;i<4;i++){const q=g.createLinearGradient(0,i*64,0,i*64+64);q.addColorStop(0,'#5a5750');q.addColorStop(.16,'#6d6a62');q.addColorStop(.2,'#c2beb2');q.addColorStop(1,'#a5a196');g.fillStyle=q;g.fillRect(0,i*64,256,64)}yield*noiseG(g,256,256,12000,.16,3);const t=cv(256,256),e=t.getContext('2d');e.translate(128,128);e.rotate(Math.PI/2);e.drawImage(c,-128,-128);o.stair=tex(t)}
export function*groundG(){const o={};yield*extra(o);{const q=cv(512,512),g=q.getContext('2d');g.fillStyle='#8c8d8c';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=64){const v=R(150,176)|0;g.fillStyle=`rgb(${v},${v+1},${v})`;g.fillRect(x+1,y+1,62,62)}yield*noiseG(g,512,512,24000,.1,2);o.slab=tex(q);const p=cv(512,512),e=p.getContext('2d');e.fillStyle='#6d5a50';e.fillRect(0,0,512,512);for(let y=0,r=0;y<512;y+=16,r++)for(let x=-32+(r%2)*16;x<512;x+=32){const v=R(.8,1.16);e.fillStyle=`rgb(${[150,112,94].map(a=>a*v|0)})`;e.fillRect(x+.7,y+.7,30.6,14.6)}yield*noiseG(e,512,512,20000,.12,2);o.brick=tex(p)}let c=cv(512,512),g=c.getContext('2d');g.fillStyle='#5d5f61';g.fillRect(0,0,512,512);yield*noiseG(g,512,512,60000,.16,2.2);for(let i=0;i<7;i++){g.fillStyle=`rgba(${rnd()<.5?'30,30,32':'120,120,120'},.10)`;g.fillRect(rnd()*512,rnd()*512,R(60,190),R(30,120))}g.strokeStyle='rgba(25,25,27,.35)';for(let i=0;i<6;i++){g.lineWidth=R(.8,2);g.beginPath();let x=rnd()*512,y=rnd()*512;g.moveTo(x,y);for(let k=0;k<9;k++)g.lineTo(x+=R(-34,34),y+=R(-10,40));g.stroke()}o.asph=tex(c);
 yield;c=cv(512,512);g=c.getContext('2d');g.fillStyle='#8d8a84';g.fillRect(0,0,512,512);for(let y=0,r=0;y<512;y+=32,r++)for(let x=-32+(r%2)*32;x<512;x+=64){const v=R(148,186)|0;g.fillStyle=`rgb(${v},${v-5},${v-13})`;g.fillRect(x+1.5,y+1.5,61,29)}yield*noiseG(g,512,512,20000,.12,2);o.pave=tex(c);
 yield;c=cv(256,256);g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,256,256);yield*noiseG(g,256,256,26000,.3,2.4);o.grain=tex(c,false);
 yield;c=cv(512,512);g=c.getContext('2d');g.fillStyle='#3a4240';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=51.2){let x=-R(0,40);while(x<512){const w=R(46,92),v=R(.82,1.18);for(const dx of[0,-512]){const q=g.createLinearGradient(0,y,0,y+50);q.addColorStop(0,`rgb(${[142,154,147].map(a=>a*v|0)})`);q.addColorStop(1,`rgb(${[94,106,101].map(a=>a*v|0)})`);g.fillStyle=q;g.beginPath();g.roundRect(x+1.5+dx,y+R(1,3),w-3,48-R(0,4),7);g.fill()}x+=w}}yield*noiseG(g,512,512,24000,.16,3);for(let i=0;i<26;i++){g.fillStyle=`rgba(70,92,48,${R(.08,.25)})`;g.beginPath();g.ellipse(rnd()*512,rnd()*512,R(10,46),R(6,22),0,0,7);g.fill()}o.stone=tex(c);
 yield;c=cv(256,256);g=c.getContext('2d');g.fillStyle='#9a9a9a';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){const q=g.createLinearGradient(x,0,x+32,0);q.addColorStop(0,'#777');q.addColorStop(.35,'#e6e6e6');q.addColorStop(.75,'#a8a8a8');q.addColorStop(1,'#5c5c5c');g.fillStyle=q;g.fillRect(x,y,32,32);g.fillStyle='rgba(0,0,0,.42)';g.fillRect(x,y+27,32,5)}o.tile=tex(c);
 // 水の波
 yield;const n=256,H=new Float32Array(n*n);for(let k=0;k<26;k++){yield;const a=(rnd()*9|0)-4,b=(rnd()*9|0)-4,p=rnd()*7,s=1/(1+Math.hypot(a,b));for(let y=0;y<n;y++)for(let x=0;x<n;x++)H[y*n+x]+=Math.sin((a*x+b*y)/n*Math.PI*2*2+p)*s}
 yield;c=cv(n,n);g=c.getContext('2d');const im=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=H[y*n+(x+1)%n]-H[y*n+x],dy=H[((y+1)%n)*n+x]-H[y*n+x],i=(y*n+x)*4;im.data[i]=128-dx*260;im.data[i+1]=128-dy*260;im.data[i+2]=255;im.data[i+3]=255}g.putImageData(im,0,0);o.wave=tex(c,false);
 // 葉のかたまり
 yield;c=cv(512,512);g=c.getContext('2d');g.lineCap='round';{const LF=(x,y,a,w,l,v,y0)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=`rgb(${[118+y0*26,142+y0*14,70-y0*10].map(q=>Math.min(255,q*v)|0)})`;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w,l*.42,0,l);g.quadraticCurveTo(-w,l*.42,0,0);g.fill();g.strokeStyle=`rgba(${v>.8?'230,240,170':'20,34,12'},.35)`;g.lineWidth=1;g.beginPath();g.moveTo(0,2);g.lineTo(0,l*.85);g.stroke();g.restore()};
  for(let p=0;p<3;p++)for(let i=0;i<34;i++){yield;const a=i*2.4+p,R1=Math.sqrt((i+.5)/34)*(188+22*Math.sin(a*3+p)),x=256+Math.cos(a)*R1,y=256+Math.sin(a)*R1,d=a+R(-.9,.9),v0=[.46,.74,1.04][p];g.strokeStyle='#5b4c39';g.lineWidth=2.4;g.beginPath();g.moveTo(x-Math.cos(d)*24,y-Math.sin(d)*24);g.lineTo(x+Math.cos(d)*30,y+Math.sin(d)*30);g.stroke();for(let k=0;k<11;k++){const t=k/10*56-24,s=k%2?1:-1;LF(x+Math.cos(d)*t,y+Math.sin(d)*t,d-1.57+s*R(.55,1.25),R(8,12),R(25,38),v0*R(.8,1.2),rnd())}}}o.leaf=tex(c,true,false);
 yield;c=cv(128,128);g=c.getContext('2d');let q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);o.glow=tex(c,true,false);
 // うろこ
 yield;c=cv(256,256);g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const x=rnd()*256,y=rnd()*256,r=R(2,5);const z=g.createRadialGradient(x-1,y-1,0,x,y,r);z.addColorStop(0,'rgba(235,235,235,.8)');z.addColorStop(1,'rgba(50,50,50,.45)');g.fillStyle=z;g.beginPath();g.arc(x,y,r,0,7);g.fill()}o.scale=tex(c,false);
 return o}
// 看板の文字
// Paint the panel and lettering together; no extra meshes or material passes.
function shopLetter(g,k,label,x,y,W,H,ink){
 const traditional=[0,1,3,4,5,6].includes(k),fine=[2,7,10,11,12].includes(k)
 g.save();g.translate(x,y);g.beginPath();g.rect(2,2,W-4,H-4);g.clip()
 g.fillStyle=g.strokeStyle=ink
 if(traditional){
  g.lineWidth=1.4;g.strokeRect(6,4,W-12,H-8)
  for(const cx of [21,W-21]){
   g.beginPath();g.arc(cx,H/2,9,0,Math.PI*2);g.stroke()
   for(let i=-1;i<=1;i++)g.fillRect(cx+i*4-1,H/2-5,2,10)
  }
 }else if(fine){
  for(const cx of [26,W-26]){
   g.fillRect(cx-17,27,34,1.5);g.save();g.translate(cx,28);g.rotate(.7854);g.fillRect(-4,-4,8,8);g.restore()
  }
 }else if(k===14){
  g.fillRect(16,24,28,8);g.fillRect(26,14,8,28);g.fillRect(W-40,27,27,2)
 }else{
  for(const cx of [18,W-31])for(let j=0;j<3;j++)g.fillRect(cx+j*6,9,3,38)
 }
 g.font=(traditional?'bold 39px "Yu Mincho","Hiragino Mincho ProN",serif':fine?'600 34px "Yu Gothic",sans-serif':'bold 37px "Meiryo",sans-serif')
 const width=g.measureText(label).width,scale=Math.min(1,(W-100)/Math.max(width,1))
 g.translate(W/2,H/2+2);g.scale(scale,Math.max(.73,scale));g.fillText(label,0,0);g.restore()
}
export function signs(list){const W=340,H=56,CO=3,RO=36,out=[];const P=[['#ffffff','#1c2a44'],['#c8281e','#ffffff'],['#17375e','#ffffff'],['#f3c614','#22201c'],['#ffffff','#b3231b'],['#1f5b3a','#ffffff'],['#22201c','#f4efe2'],['#f6f1e4','#4a2f1d'],['#e06a1b','#ffffff'],['#ffffff','#1f5b3a']];
 for(let a=0;a*CO*RO<list.length;a++){const HH=Math.min(RO,Math.ceil((list.length-a*CO*RO)/CO))*H,c=cv(1024,HH),g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';list.slice(a*CO*RO,(a+1)*CO*RO).forEach((s,i)=>{let h=0;for(const q of s[0])h=(h*31+q.charCodeAt(0))>>>0;const p=s.pos?s.pos.pal:s[7]===9?['#ffffff',['#c4281f','#174896','#1f2a3a','#17683f'][h%4]]:s[7]===2?P[[0,2,0,7,6][h%5]]:P[h%P.length],x=(i%CO)*W,y=(i/CO|0)*H;g.fillStyle=p[0];g.fillRect(x,y,W,H);g.fillStyle=p[1];let z=38;g.font=`700 ${z}px "Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif`;const w=g.measureText(s[0]).width;const f=Math.min(1,(W-20)/w);if(Number.isInteger(s.pos?.kind))shopLetter(g,s.pos.kind,s[0],x,y,W,H,p[1]);else{g.save();g.translate(x+W/2,y+H/2+2);g.scale(f,Math.max(f,.72));g.fillText(s[0],0,0);g.restore()}s.uv=[x/1024,1-(y+H)/HH,(x+W)/1024,1-y/HH];s.w=Math.min(1,w/(W-20));s.at=a});out.push(tex(c,true,false))}return out}
