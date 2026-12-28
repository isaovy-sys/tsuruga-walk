// 駅前のほかの、目印になる場所：電車通りのアーケード、西武、片町の門、越前開発駅、そよら福井開発、足羽神社の鳥居。形と色は写真を見て自分で作ったもの
import * as T from 'three';import {tex,cv,rnd,mobile,ato} from './tex.js';import {merge,box,cyl,paint} from './models.js';
export function machi(X,k){const{S,H,scene,inst,G,EM,M,wx,near}=X,{obox,gbf,wall,cap,quad,lin,blk,W3}=k;const wh=lin(236,238,236),F='"Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif';
 const add=(g,m,far=0,x=0,z=0)=>{const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;scene.add(o);if(far)S.lod.push([o,x,z,far]);return o};
 // ---- 文字の板（1枚の絵にまとめる）
 const c=cv(1024,1024),g=c.getContext('2d');g.textBaseline='middle';g.textAlign='center';const R={},put=(n,x,y,w,h,f)=>{R[n]=[x/1024,1-(y+h)/1024,(x+w)/1024,1-y/1024];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(w,h);g.restore()};const bg=(q,w,h)=>{g.fillStyle=q;g.fillRect(0,0,w,h)};
 put('gate',0,0,1024,256,(w,h)=>{const q=g.createLinearGradient(0,0,w,0);for(const[t,e]of[[0,'#a8231c'],[.16,'#d9531e'],[.3,'#f0a21d'],[.5,'#ffd640'],[.7,'#f0a21d'],[.84,'#d9531e'],[1,'#a8231c']])q.addColorStop(t,e);g.fillStyle=q;g.fillRect(0,150,w,92);g.fillStyle='rgba(90,20,10,.35)';for(let x=0;x<w;x+=32)g.fillRect(x,150,5,92);g.fillStyle='#ffd640';g.beginPath();g.moveTo(262,242);g.lineTo(262,130);g.quadraticCurveTo(512,-62,762,130);g.lineTo(762,242);g.fill();g.strokeStyle='#e8871a';g.lineWidth=10;g.stroke();g.fillStyle='#c8231a';g.font=`italic 900 128px ${F}`;g.fillText('片 町',512,158)});
 put('sbu',0,264,500,128,(w,h)=>{bg('#1b56b0',w,h);g.fillStyle='#fff';g.font='700 92px Arial,sans-serif';g.fillText('SEIBU',w/2,h/2+5)});
 put('ban1',510,264,100,500,(w,h)=>{bg('#6d2450',w,h);g.fillStyle='#fff';g.font=`700 52px ${F}`;[...'福井の街の百貨店'].forEach((s,i)=>g.fillText(s,w/2,40+i*60))});
 put('ban2',620,264,100,500,(w,h)=>{bg('#1f4c9c',w,h);g.fillStyle='#fff';g.font=`700 52px ${F}`;[...'本日も営業中'].forEach((s,i)=>g.fillText(s,w/2,56+i*76))});
 put('kai',0,400,500,150,(w,h)=>{bg('#f4f5f2',w,h);g.fillStyle='#1d2a3a';g.font=`700 82px ${F}`;g.fillText('越前開発駅',w/2,62,460);g.fillStyle='#2a57a8';g.fillRect(0,112,w,38);g.fillStyle='#fff';g.font='600 26px Arial,sans-serif';g.fillText('ECHIZEN-KAIHOTSU STATION',w/2,132,470)});
 put('soy',0,560,300,150,(w,h)=>{bg('#ffffff',w,h);g.fillStyle='#18a29a';g.font=`900 88px ${F}`;g.fillText('そよら',w/2,70,280);g.fillStyle='#444';g.font=`600 28px ${F}`;g.fillText('福井開発',w/2,128)});
 put('aeo',0,720,500,90,(w,h)=>{bg('#2a2522',w,h);g.fillStyle='#fff';g.font='600 62px Arial,sans-serif';g.fillText('AEON STYLE',w/2,48,470)});
 put('mag',310,560,190,150,(w,h)=>{bg('#c51a7c',w,h);g.fillStyle='#fff';g.font='800 40px Arial,sans-serif';g.fillText('AEON',w/2,h/2)});
 put('sta',0,820,500,60,(w,h)=>{bg('#ffffff',w,h);g.fillStyle='#20304a';g.font=`700 34px ${F}`;g.fillText('えちぜん鉄道　のりば',w/2,31)});
 put('sat',510,780,500,90,(w,h)=>{bg('#5b2a16',w,h);g.fillStyle='#f6e7c0';g.font=`800 56px ${F}`;g.fillText('足 羽 神 社',w/2,46)});
 const t=ato(tex(c,true,false)),sm=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0,roughness:.5,alphaTest:.4,side:T.DoubleSide});S.signM.push(sm);const P=[];
 const pl=(n,w,h,x,y,z,nx,nz)=>{const g=new T.PlaneGeometry(w,h),u=R[n],a=g.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,u[0]+(u[2]-u[0])*a.getX(i),u[1]+(u[3]-u[1])*a.getY(i));g.rotateY(Math.atan2(nx,nz));g.translate(x,y,z);P.push(paint(g,'#fff'))};
 // ---- 電車通りのアーケード：歩道の上の、白い鉄骨と明かりを通す屋根
 {const rf=lin(206,222,220),pp=[];for(const r of S.roads){if(r.n!=='駅前電車通り')continue;let ac=3;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],l=r.L[i]-r.L[i-1];if(l<1)continue;const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,lx=v,lz=-u,n=Math.ceil(l/3);for(let q=0;q<n;q++){const s=(q+.5)*l/n,st=l/n,o0=r.w/2+.45,o1=o0+3.4,Q=o=>[a[0]+u*s+lx*o,a[1]+v*s+lz*o],m=Q((o0+o1)/2);if(m[0]>-238||m[0]<-506||u>0&&m[0]>-352)continue;if(S.rg.at(...m).some(e=>e.r!==r&&e.r.c<=6&&near(e,...m)[0]<e.r.w/2+1.6))continue;const y=H(...m)+4.05,e=gbf('plain',...m),f=Q(o0);
    const A=[a[0]+u*(s-st/2),a[1]+v*(s-st/2)],B=[a[0]+u*(s+st/2),a[1]+v*(s+st/2)],W=(p,o,h)=>[p[0]+lx*o,y+h,p[1]+lz*o];quad(e,[W(A,o0,.62),W(B,o0,.62),W(B,o0+1.8,.95),W(A,o0+1.8,.95)],rf,[[0,0],[1,0],[1,1],[0,1]]);quad(e,[W(A,o0+1.8,.95),W(B,o0+1.8,.95),W(B,o1,.5),W(A,o1,.5)],rf,[[0,0],[1,0],[1,1],[0,1]]);
    for(const h of[-.12,.62])obox(e,f[0],f[1],u,v,st+.02,.1,y+h,y+h+.12,wh,1);obox(e,...Q((o0+o1)/2),lx,lz,3.4,.1,y-.1,y+.05,wh,1);for(const[p,q2]of[[0,1],[1,0]]){const a0=[f[0]+u*st*(p-.5),y-.02+0,f[1]+v*st*(p-.5)],a1=[f[0],y+.66,f[1]];quad(e,[a0,[a0[0]+u*.08,a0[1],a0[2]+v*.08],[a1[0]+u*.08,a1[1],a1[2]+v*.08],a1],wh,[[0,0],[1,0],[1,1],[0,1]])}
    ac+=st;if(ac>7.4){ac=0;const p0=Q(o0+.18);obox(e,p0[0],p0[1],u,v,.2,.2,y-4.2,y,wh);blk([p0[0]-.08,p0[1]],[p0[0]+.08,p0[1]]);pp.push(Q((o0+o1)/2))}}}}
  S.arc=pp}
 // ---- 西武：角の赤茶の3階分と、屋上の大きな枠
 {const u=[-.976,-.219],n=[.219,-.976],o=[-372.5,12.4],q=(a,b)=>[o[0]+u[0]*a-n[0]*b,o[1]+u[1]*a-n[1]*b],y=H(-380,16)-.2,br=lin(168,84,56),fr=lin(150,138,126);const m=q(8,7.2);obox(gbf('plain',...m),m[0],m[1],u[0],u[1],17,15.4,y+4.4,y+6.4,br,1);obox(gbf('plain',...m),m[0],m[1],u[0],u[1],17,15.4,y+11.2,y+12.6,br);
  {const w=q(8,7.2),d=8.4,h=7.55,C=[[-d,-h],[d,-h],[d,h],[-d,h]].map(([a,b])=>[w[0]+u[0]*a-n[0]*b,w[1]+u[1]*a-n[1]*b]);for(let i=0;i<4;i++){wall('gls',C[(i+1)%4],C[i],y+6.4,y+11.2,lin(214,176,156),{fl:1});wall('gls',C[i],C[(i+1)%4],y+6.4,y+11.2,lin(214,176,156),{fl:1})}}
  for(const a of[0,4.2,8.4,12.6,16.4]){const p=q(a-.2,-.35);obox(gbf('plain',...p),p[0],p[1],u[0],u[1],.9,.9,y,y+4.4,br);blk([p[0]-.4,p[1]],[p[0]+.4,p[1]])}
  const s=10.5,e=gbf('plain',...m);for(const[a,b]of[[.6,.6],[s,.6],[.6,s],[s,s]]){const p=q(a,b);obox(e,p[0],p[1],u[0],u[1],1.05,1.05,y+30,y+41,fr)}for(const[a,b,w]of[[s/2+.3,.6,0],[s/2+.3,s,0],[.6,s/2+.3,1],[s,s/2+.3,1]]){const p=q(a,b),d=w?[-n[0],-n[1]]:u;obox(e,p[0],p[1],d[0],d[1],s+1.05,1.05,y+40,y+41.2,fr,1)}
  const sg=(n2,w,h,a,yy)=>{const p=q(a,-.3);pl(n2,w,h,p[0],y+yy,p[1],n[0],n[1])};sg('sbu',11,2.8,31,28.2);sg('ban1',2.3,13,19.6,21);sg('ban2',2.3,13,23,21);{const p=q(-.35,9);pl('sbu',9,2.3,p[0],y+28.4,p[1],-u[0],-u[1])}}
 // ---- 片町の門
 for(const[x,z,u,v,w]of[[-818.6,-141.5,.2,-.98,12.4],[-827.2,-107,.26,-.966,12.4]]){const y=H(x,z),e=gbf('plain',x,z),px=-v,pz=u;for(const s of[1,-1]){const a=[x+px*w/2*s,z+pz*w/2*s];obox(e,a[0],a[1],px,pz,.42,.42,y-.2,y+6.7,lin(158,40,30));obox(e,a[0],a[1],px,pz,.8,.8,y-.2,y+.8,lin(120,116,110));blk([a[0]-.3,a[1]],[a[0]+.3,a[1]]);pl('gate',w+.6,3.5,x+u*.2*s,y+6.9,z+v*.2*s,u*s,v*s)}obox(e,x,z,px,pz,w,.3,y+5.35,y+6.45,lin(150,52,28),1)}
 // ---- 越前開発駅：白い板壁、青いふちの屋根、とまり木のような小さなホーム
 {const A=[.84,.545],cx=1563.6,cz=-1478,y=H(cx,cz)-.1,f=[-.545,-.84],s=[.84,-.545],w=4.3,d=6.3,q=(a,b)=>[cx+s[0]*a+f[0]*b,cz+s[1]*a+f[1]*b],W=(a,b,h)=>[...[q(a,b)].flatMap(p=>[p[0],y+h,p[1]])],bd=lin(238,240,236),bl=lin(38,104,140),e=gbf('plain',cx,cz);
  const pts=[[-w,-d],[-w,d],[w,d],[w,-d]].map(p=>q(...p));for(let i=0;i<4;i++){const a=pts[i],b=pts[(i+1)%4];wall('whs',a,b,y,y+3.1,bd,{fl:1,off:0,ao:.9});wall('whs',b,a,y,y+3.1,bd,{fl:1,off:0,ao:.9});blk(a,b)}
  for(const g1 of[d,-d]){quad(e,[W(-w,g1,3.05),W(w,g1,3.05),W(w*.42,g1,5),W(-w*.42,g1,5)],bd,[[0,0],[1,0],[1,1],[0,1]])}
  const tl=gbf('tile',cx,cz);for(const k1 of[1,-1]){quad(tl,[W(k1*(w+.7),-d-.6,2.9),W(k1*(w+.7),d+.7,2.9),W(k1*w*.4,d+.7,5.05),W(k1*w*.4,-d-.6,5.05)],lin(120,132,140),[[0,0],[6,0],[6,1.8],[0,1.8]]);const a=q(k1*(w+.7),0);obox(e,a[0],a[1],f[0],f[1],d*2+1.4,.12,y+2.78,y+2.98,bl)}quad(tl,[W(-w*.41,-d-.6,5.04),W(w*.41,-d-.6,5.04),W(w*.41,d+.7,5.04),W(-w*.41,d+.7,5.04)],lin(60,118,150),[[0,0],[2,0],[2,6],[0,6]]);
  {const a=q(.6,d+.9);obox(e,a[0],a[1],s[0],s[1],4.6,1.7,y+2.45,y+2.6,bl,1);const p=q(.9,d+.08);pl('kai',3.3,1,p[0]+f[0]*.1,y+3.75,p[1]+f[1]*.1,f[0],f[1]);const b=q(.9,d+.06);obox(gbf('gls',b[0],b[1]),b[0],b[1],s[0],s[1],2.2,.08,y+.1,y+2.3,W3);const c1=q(-2.6,d+.06);obox(gbf('gls',c1[0],c1[1]),c1[0],c1[1],s[0],s[1],1.4,.08,y+1,y+2.1,W3)}
  const trim=(a,b,w,t,h,k,c)=>obox(e,...q(a,b),s[0],s[1],w,t,y+h,y+k,c,1)
  for(const a of [-.22,.9,2.02])trim(a,d+.15,.069,.095,.04,2.36,bl)
  for(const h of [.14,.96,2.29])trim(.9,d+.15,2.31,.08,h,h+.062,bl)
  trim(.6,d+1.73,4.65,.09,2.42,2.63,bd)
  for(const a of [-4.19,4.19])trim(a,d+.08,.11,.15,.03,2.94,bl)
  for(const k of [-1,1])quad(e,[W(k*4.99,d+.73,2.85),W(k*1.72,d+.73,4.99),W(k*1.72,d+.73,5.14),W(k*4.99,d+.73,3)],bl,[[0,0],[1,0],[1,1],[0,1]])
  // ホームと待合い、自転車
  const hx=1598,hz=-1482.6,hu=[.825,-.565],yh=H(hx,hz);obox(gbf('blok',hx,hz),hx,hz,hu[0],hu[1],54,2.3,yh-.3,yh+.86,lin(222,218,208),0,1.6);for(const o of[-1.02,1.02])obox(e,hx-hu[1]*o,hz+hu[0]*o,hu[0],hu[1],54,.2,yh+.86,yh+.88,lin(240,238,230));S.plat2={x:hx,z:hz,u:hu,l:27,w:1.15,y:yh+.88};
  for(let i=-1;i<=1;i++){const a=[hx+hu[0]*(i*3.4-12),hz+hu[1]*(i*3.4-12)];obox(e,a[0],a[1],hu[0],hu[1],.12,.12,yh+.8,yh+3.3,wh)}obox(e,hx-hu[0]*12,hz-hu[1]*12,hu[0],hu[1],8.4,2.2,yh+3.3,yh+3.46,lin(70,120,150),1);
  const bk=(cl)=>merge([...[-.5,.5].map(z=>{const g=new T.TorusGeometry(.32,.022,5,16);g.rotateY(Math.PI/2);g.translate(0,.34,z);return paint(g,'#1b1c1e')}),box(.035,.035,.62,0,.72,-.05,cl),box(.035,.4,.035,0,.55,.18,cl),box(.035,.5,.035,0,.62,-.42,cl),box(.13,.05,.24,0,.88,.2,'#222'),box(.5,.03,.03,0,.95,-.38,'#b8bcc0'),box(.3,.2,.24,0,.84,-.58,'#9a9ea2')]);
  ['#2f5fa8','#b9bcc0','#a22d2d'].forEach((cl,j)=>{const ms=[];for(let i=0;i<9;i++){const a=q(-6.3+(i*3+j)*.55+(i>2?5.2:0),d+3.1+rnd()*.3);ms.push(new T.Matrix4().compose(new T.Vector3(a[0],H(...a),a[1]),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(f[0],f[1])+rnd()*.3-.15),new T.Vector3(1,1,1)))}inst(bk(cl),EM.plain,ms,null,true,70)})}
 // ---- そよら福井開発：木目のくさび形の壁、黒いひさしと横長の窓
 {const V=[[1082,-2314],[1125,-2319],[1129,-2287],[1134,-2287],[1135,-2276],[1131,-2276],[1135,-2243],[1141,-2244],[1142,-2230],[1083,-2222],[1074,-2296],[1084,-2297]],y=H(1110,-2270)-.2,wd=lin(255,240,226),bk=lin(44,42,42),hh=p=>9.6+8.6*Math.pow(Math.max(0,Math.min(1,(p[1]+2300)/74)),1.7);
  const g0=[];let ar=0;V.forEach((a,i)=>{const b=V[(i+1)%V.length];ar+=a[0]*b[1]-b[0]*a[1]});if(ar<0)V.reverse();V.forEach((a,i)=>{const b=V[(i+1)%V.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l],m=Math.max(1,Math.round(l/9)),e=gbf('sofw',a[0],a[1]);for(let j=0;j<m;j++){const p=[0,1].map(t=>[a[0]+(b[0]-a[0])*(j+t)/m,a[1]+(b[1]-a[1])*(j+t)/m]),u0=l*j/m/3,u1=l*(j+1)/m/3;e.q(e.v(p[0][0],y,p[0][1],n[0],0,n[1],u0,0,wd,.8),e.v(p[1][0],y,p[1][1],n[0],0,n[1],u1,0,wd,.8),e.v(p[1][0],y+hh(p[1]),p[1][1],n[0],0,n[1],u1,hh(p[1])/3,wd),e.v(p[0][0],y+hh(p[0]),p[0][1],n[0],0,n[1],u0,hh(p[0])/3,wd))}blk(a,b);
    if(l>20){const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,u=[(b[0]-a[0])/l,(b[1]-a[1])/l],o=(d)=>[mx+n[0]*d,mz+n[1]*d];if(n[1]>.6||n[0]>.6){const q=o(.12);const A=[q[0]-u[0]*l*.46,q[1]-u[1]*l*.46],B=[q[0]+u[0]*l*.46,q[1]+u[1]*l*.46];wall('gls',A,B,y+.1,y+4,lin(220,220,216),{fl:1});if(n[1]>.6)wall('gls',A,B,y+7.4,y+10.4,lin(190,206,214),{fl:1});const c=o(1.5);obox(gbf('plain',c[0],c[1]),c[0],c[1],u[0],u[1],l*.94,3,y+4.1,y+4.9,bk,1);const frame=(t,d,w,h,k,col)=>obox(gbf('plain',mx,mz),mx+u[0]*t+n[0]*d,mz+u[1]*t+n[1]*d,u[0],u[1],w,.16,y+h,y+k,col,1)
    for(const sign of [-1,1]){
     for(let j=0;j<4;j++)frame(sign*(3.3+j*.28),.36,.13,.1,4.1,lin(129,88,59))
     frame(sign*3.04,.32,.18,.05,4.1,bk)
     frame(sign*1.43,.32,.089,.06,3.05,bk)
    }
    frame(0,.32,6.13,3.03,3.46,bk);frame(0,.33,6.1,1.03,1.11,lin(39,143,135))
    frame(0,2.85,l*.93,4.02,4.12,lin(246,222,178))
    const s=o(3.06);pl('aeo',9,1.5,s[0],y+5.7,s[1],n[0],n[1]);const s2=[q[0]-u[0]*l*.36+n[0]*.1,q[1]-u[1]*l*.36+n[1]*.1];pl('soy',5.4,2.7,s2[0],y+(n[1]>.6?13.6:7.6),s2[1],n[0],n[1]);const s3=[q[0]+u[0]*l*.4+n[0]*.1,q[1]+u[1]*l*.4+n[1]*.1];pl('mag',3,2.4,s3[0],y+7.4,s3[1],n[0],n[1])}else{const q=o(.1),w=o(.1);wall('gls',[w[0]-u[0]*l*.3,w[1]-u[1]*l*.3],[w[0]+u[0]*l*.3,w[1]+u[1]*l*.3],y+5.4,y+6.8,lin(120,130,138),{fl:1})}}});cap(V,y+9.2,'plain',lin(186,186,182));
  S.bg.add({p:V,top:y+12,y,name:'そよら福井開発',ty:5},1074,-2319,1142,-2222);for(let i=0;i<9;i++)obox(gbf('plain',1100,-2280),1086+(i%3)*13,-2306+(i/3|0)*17,1,0,4,2.4,y+9.2,y+10.9,lin(206,208,206))}
 // ---- 足羽神社の鳥居
 {const x=-1238,z=436,y=H(x,z),st='#a09a8e',q=[cyl(.2,.25,4.4,12,0,2.2,-1.9,st),cyl(.2,.25,4.4,12,0,2.2,1.9,st),box(.3,.32,5.9,0,4.55,0,st),box(.38,.16,6.3,0,4.78,0,'#8d877b'),box(.18,.28,4.7,0,3.55,0,st)],o=add(merge(q),EM.plain,420,x,z);o.position.set(x,y,z);o.rotation.y=.1;for(const s of[1.9,-1.9])blk([x-.2,z+s],[x+.2,z+s]);pl('sat',1.5,.42,x+.14,y+4.07,z,1,0)}
 add(merge(P),sm).castShadow=false}
