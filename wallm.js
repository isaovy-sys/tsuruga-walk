// 建物の壁：窓の奥行き・サッシ・カーテン・部屋の中・映りこみ・雨だれを、壁の寸法(m)から計算して描く
import * as T from 'three';import {CITY,CITY_GL} from './optics.js';import {mobile,ultra} from './tex.js';
export const SKY={sd:{value:new T.Vector3(0,1,0)},top:{value:new T.Color()},hor:{value:new T.Color()},day:{value:1},tA:{value:null},tB:{value:null},tS:{value:null},sp:{value:new T.Vector4(.6,0,.8,.87)},ph:{value:0},tn:{value:new T.Color(1,1,1)}};
export const SKYGL=`uniform sampler2D tS;uniform vec4 sp;uniform float ph;uniform vec3 tn;vec3 photo(vec3 r){float al=asin(clamp(r.y,0.,.9999));al=al<sp.z?al*sp.w/sp.z:sp.w+(al-sp.z)*(1.5708-sp.w)/(1.5708-sp.z);vec3 c=texture2D(tS,vec2(sp.x+(atan(r.x,-r.z)-sp.y)/6.28318,.004+al/1.5708*.992)).rgb;float l=dot(c,vec3(.3,.5,.2));c=mix(c,l*vec3(.80,1.02,1.28),.34)*(1.+.35*exp(-l*6.));return c*tn*(1.+1.6*l*l*l*l);}
`;
// 素材写真：0横張り外壁 1吹きつけ 2小口タイル 3二丁掛タイル 4打ち放し 5角波鉄板 6細い横張り 7ブロック 8アスファルト 9平板舗装 10かわら 11インターロッキング
// PC版の実写材質（2048四方）：0舗装 1古い舗装 2吹きつけ 3打ち放し 4波形ブロック 5桜の幹 6芝 7砂利。明るさ・凹凸xy・ざらつき
export const HD=ultra?`uniform highp sampler2DArray tB;
vec4 hd(vec2 u,float l){return texture(tB,vec3(u,l));}
// 同じ模様のくり返しが見えないように、ずらした2枚を大きなむらで混ぜる
vec4 hd2(vec2 u,float l){float k=smoothstep(.40,.60,texture(tB,vec3(u*.13+.31,2.)).r+.55*(texture(tB,vec3(u*.071,0.)).r-.5));return mix(texture(tB,vec3(u,l)),texture(tB,vec3(u+vec2(.37,.61),l)),k);}
vec2 hn(vec4 t){return (t.gb*255.-128.)/127.;}
`:'';
const hq=(a,b='')=>ultra?a:b;
async function hdTex(){const S=2048,N=8,d=new Uint8Array(S*S*4*N);await Promise.all(Array.from({length:N},async(_,k)=>{const b=await createImageBitmap(await(await fetch(`hd/m${k}.jpg`)).blob(),{colorSpaceConversion:'none'}),c=new OffscreenCanvas(S,S*2),g=c.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,-1,0,S);g.drawImage(b,0,0,S,S,0,0,S,S);g.setTransform(1,0,0,-1,0,S*3);g.drawImage(b,0,S,S,S,0,S,S,S);const a=g.getImageData(0,0,S,S).data,r=g.getImageData(0,S,S,S).data,o=k*S*S*4;for(let i=0;i<a.length;i+=4){d[o+i]=a[i];d[o+i+1]=a[i+1];d[o+i+2]=a[i+2];d[o+i+3]=r[i]}}));const t=new T.DataArrayTexture(d,S,S,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=16;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};SKY.tB.value=t}
export async function matTex(url){const more=ultra?hdTex():null;const i=new Image();i.src=url;await i.decode();const S=512,n=i.height/S,c=document.createElement('canvas');c.width=S;c.height=S;const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(S*S*4*n);for(let k=0;k<n;k++){g.setTransform(1,0,0,-1,0,S);g.drawImage(i,0,k*S,S,S,0,0,S,S);d.set(g.getImageData(0,0,S,S).data,k*S*S*4)}const t=new T.DataArrayTexture(d,S,S,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=mobile?4:8;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};SKY.tA.value=t;await more;return t}
const COMMON=`varying vec3 vWp,vWn;uniform float nit,day;uniform vec3 sd,top,hor;uniform highp sampler2DArray tA;
${HD}${SKYGL}${CITY_GL}float hs(vec3 p){p=fract(p*vec3(.1031,.1130,.0973)+.017);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float bx(float v,float a,float b,float w){return clamp((v-a)/w+.5,0.,1.)*clamp((b-v)/w+.5,0.,1.);}
float bx2(vec2 p,vec4 o,float w){return bx(p.x,o.x,o.z,w)*bx(p.y,o.y,o.w,w);}
float ln(float v,float c,float h,float w){return clamp((h-abs(v-c))/w+.5,0.,1.)*min(1.,2.*h/w+.0);}
vec3 fE,fN;float fR,fM;
vec3 skyc(vec3 r,float s,float hh){float y=max(r.y,0.);vec3 c=ph>.5?photo(r):mix(hor,top,pow(1.-exp(-y*3.6),.85));float az=atan(r.x,r.z)*7.+s;float a=floor(az),k=hs(vec3(a,3.,1.)),h=.05+.3*k-hh*.012;float e=1.-smoothstep(h-.012,h+.012,r.y);
 vec4 urb=street(r,vWp,.42);
 vec3 low=mix(c,hor*mix(vec3(.30,.29,.28),vec3(.52,.50,.46),hs(vec3(a,1.,7.))),e*.92);if(r.y<-.02)low*=.65;
 float factor=.86*(1.-smoothstep(50.,135.,length(vWp-cameraPosition)));
 return mix(low,urb.rgb/max(.08,urb.a),factor*urb.a)+vec3(1.,.93,.8)*pow(max(dot(r,sd),0.),560.)*2.1*day;}
// 部屋の中：箱の内側に当たるまで視線をのばす
vec3 room(vec3 o,vec3 v,vec3 R,vec3 id,float kd){vec3 t3=vec3((v.x>0.?R.x-o.x:o.x)/max(abs(v.x),1e-3),(v.y>0.?R.y-o.y:o.y)/max(abs(v.y),1e-3),R.z/max(v.z,1e-3));float t=min(t3.x,min(t3.y,t3.z));vec3 h=o+v*t;float a=hs(id+5.);vec3 c;
 if(t==t3.y){if(v.y>0.){c=vec3(.78,.77,.74);float l=kd>.5?step(abs(fract(h.x/1.6)-.5),.09)*step(.2,fract(h.z/1.7)):smoothstep(.42,.3,length(h.xz-R.xz*vec2(.5,.45)));c+=l*2.2*max(nit*1.4,kd*.6);}else c=kd>.5?vec3(.42,.41,.39):mix(vec3(.34,.22,.13),vec3(.45,.36,.26),a);}
 else c=mix(vec3(.70,.66,.58),vec3(.62,.64,.64),a)*(t==t3.x?.72:.9);
 // 家具や棚
 float fz=R.z*(.34+.3*a);if(v.z*t>fz){vec3 q=o+v*(fz/v.z);float n=floor(q.x*(kd>1.5?1.1:1.7)+a*9.),hh=kd>1.5?1.45:.45+1.2*hs(id+vec3(n,2.,9.));if(q.y<hh&&hs(id+vec3(n,7.,1.))>.25){if(kd>1.5){vec2 g=vec2(floor(q.x*7.),floor(q.y*2.9));vec3 k=vec3(hs(vec3(g,1.)+id),hs(vec3(g,2.)+id),hs(vec3(g,3.)+id));c=mix(vec3(.6),k,.65)*(fract(q.y*2.9)<.12?.3:.85);}else c=mix(vec3(.16,.12,.09),vec3(.5,.47,.42),hs(id+vec3(n,4.,4.)));h.z=fz;}}
 return c*(.42*day/(1.+h.z*.75));}
`;
// PC専用の部屋：窓から入る光、天井の照明、手前の机と奥の棚の2列、壁ぎわの陰
const ROOMPC=`vec3 room(vec3 o,vec3 v,vec3 R,vec3 id,float kd){vec3 t3=vec3((v.x>0.?R.x-o.x:o.x)/max(abs(v.x),1e-3),(v.y>0.?R.y-o.y:o.y)/max(abs(v.y),1e-3),R.z/max(v.z,1e-3));float t=min(t3.x,min(t3.y,t3.z));vec3 h=o+v*t;float a=hs(id+5.),b=hs(id+6.),on=kd>.5?step(.3,hs(id+15.)):0.;vec3 c;float lamp=0.;
 if(t==t3.y){if(v.y>0.){c=vec3(.80,.79,.76);lamp=kd>.5?step(abs(fract(h.x/1.6)-.5),.09)*step(.2,fract(h.z/1.7)):smoothstep(.36,.31,length(h.xz-R.xz*vec2(.5,.45)));}else c=kd>.5?mix(vec3(.36,.37,.38),vec3(.46,.43,.38),a):mix(vec3(.36,.23,.13),vec3(.50,.39,.27),a)*(.86+.2*step(.5,fract(h.x*3.3+floor(h.z*1.1)*.5)));}
 else{c=mix(vec3(.74,.70,.62),vec3(.64,.67,.67),a)*(t==t3.x?.74:.92);if(t==t3.z&&kd<1.5){vec2 q=vec2(h.x-R.x*(.22+.4*b),h.y);if(abs(q.x)<.42&&q.y<2.02)c=mix(vec3(.34,.23,.15),vec3(.60,.52,.42),b);else if(abs(q.x-1.05)<.28&&abs(q.y-1.5)<.2)c=mix(vec3(.25,.35,.42),vec3(.62,.42,.28),hs(id+4.));}}
 float ao=.55+.45*smoothstep(0.,.5,min(min(h.x,R.x-h.x)+step(.001,abs(t-t3.x))*0.+(t==t3.x?.5:0.),min(h.y,R.y-h.y)+(t==t3.y?.5:0.)));c*=ao;
 for(int k=0;k<2;k++){float kf=float(k),fz=R.z*(k==0?.16+.12*a:.52+.3*b);if(v.z*t>fz){vec3 q=o+v*(fz/v.z),e=id+kf*13.;float w=kd>1.5?1.1:k==0?.85:1.7,n=floor(q.x*w+a*9.),f=fract(q.x*w+a*9.),r=hs(e+vec3(n,2.,9.)),hh=kd>1.5?(k==0?1.2:1.75):k==0?(kd>.5?.74:.5+.35*r):.6+1.35*r;
  if(kd>.5&&kd<1.5&&k==0&&abs(f-.5)<.2&&q.y<1.18&&q.y>.8&&r>.3){c=mix(vec3(.03,.035,.04),vec3(.35,.5,.62),step(abs(f-.5),.17)*step(q.y,1.15)*step(.6,r));h.z=fz;break;}
  if(q.y<hh&&hs(e+vec3(n,7.,1.))>.22&&f>.03&&f<.97){if(kd>1.5||k==1&&r>.45){vec2 g=vec2(floor(q.x*8.),floor(q.y*2.9));vec3 s=vec3(hs(vec3(g,1.)+e),hs(vec3(g,2.)+e),hs(vec3(g,3.)+e));c=mix(vec3(.6),s,.62)*(fract(q.y*2.9)<.12?.35:.85)*(fract(q.x*8.)<.08?.4:1.);}else{c=mix(vec3(.20,.15,.11),vec3(.62,.59,.54),hs(e+vec3(n,4.,4.)));c*=q.y>hh-.045?1.25:.62+.3*step(.5,fract(q.y*3.2));}h.z=fz;break;}}}
 float sunin=1./(1.+h.z*h.z*.38);return c*(day*(.08+.40*sunin)+on*(.30+.1*a)*(.35+.65*day))+vec3(1.,.97,.9)*lamp*(kd>.5?on*.75*day+nit*.22:nit*.3);}
`;
// 窓ガラス面：q=ガラスの位置(m)、o=窓の範囲、np=枚数、kd 0住まい 1事務所 2店
const GLASS=`
vec3 roomLit(vec3 id,float pr){float h=hs(id+11.);return h<pr?mix(vec3(1.,.60,.26),vec3(.91,.95,1.),smoothstep(.38,.95,hs(id+3.)))*(.41+.99*hs(id+8.)):vec3(0.);}
void glass(vec2 q,vec4 o,float np,float bar,float kd,vec3 v,vec3 d,vec3 N,vec3 Tn,float pw,vec3 id,vec3 fc,float RW,float RH,float shd,float f0,float pr,inout vec3 col,float cov){
 float W=(o.z-o.x)/np,x=(q.x-o.x)/W,i=floor(x),e=min(fract(x),1.-fract(x))*W,sw=kd>.5?.03:.038;float m=1.-clamp((e-sw)/pw+.5,0.,1.);float ey=min(q.y-o.y,o.w-q.y);m=max(m,1.-clamp((ey-sw*1.25)/pw+.5,0.,1.));if(bar>0.)m=max(m,ln(q.y,o.y+bar,.022,pw));
 vec3 g=vec3(0.),cu=vec3(0.);float a=0.,lod=smoothstep(.16,.06,pw);vec3 lt=roomLit(id,pr);float h=hs(id);
 vec2 c=q+v.xy/v.z*.09;
 if(kd<.5){float fo=.80+.2*sin(c.x*31.+h*9.)*lod;float u=(c.x-o.x)/(o.z-o.x);if(h<.42){a=.80;cu=vec3(.80,.79,.75)*fo;}else if(h<.66){a=max(step(u,.17),step(.83,u));cu=mix(vec3(.62,.54,.42),vec3(.42,.47,.52),hs(id+2.))*fo;float l=.55;cu=mix(vec3(.78),cu,a);a=max(a,l);}else if(h<.8){a=.97;cu=mix(vec3(.72,.66,.55),vec3(.55,.42,.36),hs(id+2.))*fo;}}
 else if(kd<1.5){float b=o.y+(o.w-o.y)*(1.-hs(id+6.)*1.15*step(.4,h));if(c.y>b){a=.9;cu=vec3(.70,.70,.67)*(.72+.28*mix(.6,step(.25,fract(c.y*24.)),lod));}}
 if(lod>0.&&a<.95)g=room(vec3(clamp(q.x,.02,RW-.02),clamp(q.y,.02,RH-.02),0.),v,vec3(RW,RH,kd>1.5?6.5:kd>.5?7.:3.8),id,kd);
 g=mix(vec3(.075,.08,.085)*day,g,lod);if(kd>1.5)g*=1.+.97*day;float li=nit*(kd>1.5?2.6:1.9);g+=lt*li*(kd>1.5?.42:.30)*(.35+3.*g/max(day*.3,.05));
 g=mix(g,cu*lt*li*.85,a);
 float ct=clamp(v.z,0.,1.);float coat=kd>1.5?.12:kd>.5?.045:.028;
 float F=f0+coat+(1.-f0-coat)*pow(1.-ct,4.7);vec3 n=normalize(N+Tn*(hs(id+vec3(i,0.,1.))-.5)*.022+vec3(0.,(hs(id+vec3(i,1.,0.))-.5)*.018,0.));vec3 rf=skyc(reflect(d,n),id.z,vWp.y);
 float eta=kd>1.5?.7:kd>.5?.8:1.;
 vec3 E=(g*(1.-F)*eta+rf*F*vec3(.92,.99,1.06))*(1.-m)*cov;fE+=E;
 vec3 df=mix(cu*a*.55*(1.-F),fc,m)*shd;col=mix(col,df,cov);fR=mix(fR,mix(.12,.42,m),cov);fM=mix(fM,mix(0.,.25,m),cov);}
`;
const HOUSE=`float r=h0;vec4 O=vec4(0.);float np=2.,kd=0.;D=.11;
 bool dr=flag>.5&&lb==32.&&fl<.5;
 if(dr){O=vec4(.62,.18,2.08,2.38);K=3.;D=.22;}
 else if(fl<.5){if(r<.27){O=vec4(.48,.32,2.2,2.34);K=1.;}else if(r<.5){O=vec4(.5,1.12,2.18,2.24);K=1.;}else if(r<.68){O=vec4(.95,1.4,1.72,2.14);K=2.;np=1.;}else if(r<.76){O=vec4(1.15,.75,1.52,2.2);K=1.;np=1.;}}
 else{if(r<.46){O=vec4(.5,.92,2.18,2.08);K=1.;}else if(r<.62){O=vec4(.95,1.2,1.75,2.0);K=1.;}else if(r<.72){O=vec4(1.15,.7,1.52,2.05);K=1.;np=1.;}}`;
const LAY={
 h:HOUSE,
 apt:`vec4 O=vec4(0.);float np=2.,kd=0.;D=.08;if(flag>.5){O=vec4(.3,.02,2.9,2.08);np=4.;K=1.;}else if(sN.z>.32){K=6.;}else if(sN.z<-.32){K=7.;}else if(mod(bay,3.)==1.){O=vec4(1.2,1.1,1.95,2.1);np=1.;K=1.;D=.1;}`,
 hap:`vec4 O=vec4(0.);float np=2.,kd=0.;D=.08;K=6.;`,
 rib:`vec4 O=vec4(0.,.95,BW,2.72);float np=2.,kd=1.;D=.07;K=1.;`,
 pun:`vec4 O=vec4(.52,.92,2.48,2.66);float np=2.,kd=1.;D=.2;K=1.;`,
 cty:`float q0=mod(bay+fl,2.);vec4 O=vec4(.25+q0*.5,.8,2.35+q0*.5,2.75);float np=2.,kd=h0<.5?0.:1.;D=.16;K=1.;`,
 mix:`vec4 O=vec4(.22,.92,2.38,2.5);float np=2.,kd=h0<.45?0.:1.;D=.12;K=1.;if(hs(vec3(bay,sd0,2.))<.16){O=vec4(.8,1.1,1.8,2.3);np=1.;}`,
 gls:`vec4 O=vec4(0.,.0,BW,FH);float np=2.,kd=fl<.5?2.:1.;D=0.;K=9.;`,
 whs:`vec4 O=vec4(0.);float np=3.,kd=1.;D=.08;if(fl<.5&&mod(bay,4.)==1.){O=vec4(.35,.1,4.15,4.0);K=4.;D=.15;}else if(hs(vec3(bay,sd0,4.))<.6){O=vec4(.9,3.7,3.6,4.6);K=1.;}`,
 prk:`vec4 O=vec4(0.,1.12,BW,2.5);float np=1.,kd=0.;D=0.;K=8.;`,
 shop:`vec4 O=vec4(.09,.12,BW-.09,2.62);float np=3.,kd=2.;D=.14;K=1.;{float s=hs(vec3(sd0,bay,1.));if(s<.2)K=4.;else if(s<.34){np=4.;kd=0.;}else if(s<.6)np=2.;}`,
 wall:`vec4 O=vec4(0.);float np=1.,kd=0.;`};
// 種類ごとの [間口m, 階の高さm, 素材の候補(建物ごとに選ぶ), 反射の強さ, 夜に明かりがつく割合, 日よけの線]
export const WK={h0:['h',2.7,2.75,[0,0,6,1],.07,.42],h1:['h',2.7,2.75,[1,1,6,0],.07,.42],h2:['h',2.7,2.75,[1,0,1,1],.07,.42],apt:['apt',3.3,2.95,[2,3,1,2],.07,.5],rib:['rib',3.2,3.6,[1,4,3,1],.13,.45],pun:['pun',3,3.6,[3,2,3,4],.12,.4],gls:['gls',3,3.8,[1,1,1,1],.2,.5],grn:['gls',3,3.6,[1,1,1,1],.12,.25],mix:['mix',2.6,3.6,[2,4,1,3],.09,.42],whs:['whs',4.5,5.5,[5,5,5,5],.08,.15],prk:['prk',3.6,3,[4,4,1,4],.05,0],shop:['shop',3.4,3.5,[2,1,3,1],.07,.85],hap:['hap',3.35,3.6,[3,3,3,3],.09,.5],cty:['cty',3.4,3.5,[3,3,3,3],.1,.45],wall:['wall',4,4,[0,1,6,1],.05,0]};
const SZ=[1.96,1.8,2.2,2.4,2.71,2.,2.,2.];
export function wallMat(key){const[lay,BW,FH,LY,F0,PR]=WK[key],hs2=lay==='h',sig=key==='wall'?'':'',m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,envMapIntensity:.75});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,SKY,CITY);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;varying vec2 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vWn=mat3(modelMatrix)*normal;vB=uv;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vB;
#define BW ${BW.toFixed(3)}
#define FH ${FH.toFixed(3)}
${ultra?COMMON.replace('vec3 room(','vec3 roomLite(')+ROOMPC:COMMON}${GLASS}
float lay(float s){float k=hs(vec3(s,1.,4.));return k<.25?${LY[0]}.:k<.5?${LY[1]}.:k<.75?${LY[2]}.:${LY[3]}.;}
float lsz(float l){return ${SZ.map((v,i)=>i<SZ.length-1?`l<${i}.5?${v.toFixed(2)}:`:v.toFixed(2)).join('')};}
void facade(inout vec3 col){vec3 sN=normalize(vWn),N=sN,Tn=normalize(vec3(sN.z,0.,-sN.x)+1e-5);vec2 w2=fwidth(vB)*vec2(BW,FH);float pw=max(.004,max(w2.x,w2.y)*.75);
 float bay=floor(vB.x),sd0=floor(vB.x/64.),lb=bay-sd0*64.,flag=step(32.,vB.y),vy=vB.y-32.*flag,fl=floor(vy);vec2 p=vec2(vB.x-bay,vy-fl)*vec2(BW,FH);vec3 d=normalize(vWp-cameraPosition),v=vec3(dot(d,Tn),d.y,max(-dot(d,N),.03));
 vec3 id=vec3(lb,fl,sd0);float h0=hs(id*1.7+.5),K=0.,D=.1;vec3 sunT=vec3(dot(sd,Tn),sd.y,dot(sd,N));
 ${LAY[lay]}
 // 壁そのもの
 float L=lay(sd0);vec2 mp=vec2(dot(vWp,Tn),vWp.y);vec3 bc=mix(vec3(dot(col,vec3(.3,.55,.15))),col,.72)*.84;
 ${hs2?`float two=step(hs(vec3(sd0,8.,8.)),.38);if(two>.5){float hf=step(1.5,2.)*step(vy,1.);vec3 c2=hs(vec3(sd0,2.,8.))<.5?vec3(.17,.125,.092):hs(vec3(sd0,2.,9.))<.5?vec3(.105,.118,.14):vec3(.36,.29,.22);if(vy<1.){bc=mix(c2,bc,step(.62,dot(col,vec3(.33)))*0.);L=L==1.?0.:1.;}bc*=1.-.5*ln(vy*FH,FH,.05,pw);}`:''}
 vec3 tx=texture(tA,vec3(mp/lsz(L),L)).rgb;float rk=0.;${hq(`{vec4 h=L==4.?hd2(mp/2.7,3.):hd2(mp/2.3,2.),m=hd(mp/.62,2.);float full=L==1.?1.:L==4.?.62:0.;float nf=smoothstep(26.,4.,length(vWp-cameraPosition));tx.r=mix(tx.r,.5+(h.r-.5)*(L==4.?1.1:1.7),full);tx.gb=mix(tx.gb,vec2(.502)+hn(h)*.62,full);tx.r+=(m.r-.5)*.8*nf*(L==5.?.3:1.);tx.gb+=hn(m)*.34*nf*(L==5.?.3:1.);rk=(h.a-.9)*.5;}`)}float big=texture(tA,vec3(mp/19.+sd0*.37,1.)).r,mid=texture(tA,vec3(mp*vec2(1.,.22)/6.3+sd0*.11,1.)).r;vec3 wc=bc*max(.2,1.+1.02*(tx.r*2.-1.))*(.82+.36*big);
 vec2 tn=(tx.gb*255.-128.)/127.;fN=normalize(N+Tn*tn.x*.48+vec3(0.,tn.y*.48,0.));fR=L==5.?.45:(L==2.||L==3.)?.42:.86+rk;fM=L==5.?.2:0.;
 ${key==='gls'||key==='grn'?'':`{float g=smoothstep(.42,.62,mid);wc*=1.-.09*g;if(fl<.5)wc*=1.-.3*exp(-p.y*2.6)*(.5+g);}`}
 ${/rib|pun|mix|cty|apt|prk/.test(lay)?'wc*=1.-.45*ln(p.y,.03,.012,pw);':''}
 if(K>0.&&K<5.){float below=O.y-p.y;if(below>0.){float s1=exp(-below*1.3)*(smoothstep(.13,.0,abs(p.x-O.x))+smoothstep(.13,.0,abs(p.x-O.z))+.35*bx(p.x,O.x,O.z,.05)*smoothstep(.45,.6,texture(tA,vec3(mp.x*.9,.3,1.)).r));wc*=1.-.2*clamp(s1,0.,1.);}
  float ab=p.y-O.w;if(ab>0.&&ab<.03&&p.x>O.x-.04&&p.x<O.z+.04)wc*=.8;}
 ${hs2?`if(mod(lb,5.)==0.){float pp=(p.x-.12)/.04;if(abs(pp)<1.&&pw<.09){wc=mix(vec3(.62,.61,.58),vec3(.16,.12,.1),two);fN=normalize(N+Tn*pp*1.2);}}`:''}
 ${lay==='shop'?`if(p.y>2.72&&p.y<3.42){float s=hs(vec3(sd0,floor(bay/2.),6.));vec3 k=s<.2?vec3(.42,.03,.03):s<.38?vec3(.03,.09,.25):s<.55?vec3(.75,.74,.7):s<.7?vec3(.05,.17,.09):s<.85?vec3(.09,.08,.08):vec3(.65,.33,.05);float e=bx(p.y,2.74,3.40,pw);wc=mix(wc,k*(.9+.1*tx.r),e);fE+=k*nit*.35*e;fR=mix(fR,.4,e);}`:''}
 col=wc;fE+=vec3(0.);
 vec3 fc=${hs2||lay==='apt'?'hs(vec3(sd0,4.,2.))<.45?vec3(.62,.62,.60):hs(vec3(sd0,4.,3.))<.5?vec3(.045,.04,.038):vec3(.30,.30,.30)':lay==='shop'?'vec3(.20,.20,.21)':'hs(vec3(sd0,4.,2.))<.5?vec3(.33,.34,.35):vec3(.07,.07,.075)'};
 float f0=${F0.toFixed(3)},pr=${Math.min(.94,PR*(hs2||key==='apt'?1.22:key==='mix'||key==='shop'?1.13:1)).toFixed(2)};
 if(K<.5)return;
 if(K<5.){float cov=bx2(p,O,pw);
  // 枠の出っぱり・上の戸袋
  if(K<3.){float o2=bx2(p,O+vec4(-.045,-.05,.045,.045),pw)*(1.-cov);col=mix(col,fc,o2);fN=normalize(mix(fN,N,o2));fR=mix(fR,.4,o2);${hs2?`if(h0<.27&&fl<.5||fract(h0*77.)<.3&&O.z-O.x>1.5){float bxh=bx2(p,vec4(O.x-.06,O.w+.02,O.z+.06,O.w+.26),pw);col=mix(col,fc*1.05,bxh);fN=normalize(mix(fN,N,bxh));}`:''}}
  if(cov>.003){vec2 q=p+v.xy/v.z*D;vec2 su=q+sunT.xy/max(sunT.z,.05)*D;float shd=(sunT.z>0.&&su.x>O.x&&su.x<O.z&&su.y<O.w)?1.:.5;fN=normalize(mix(fN,N,cov));
   if(q.y>O.w||q.y<O.y||q.x<O.x||q.x>O.z){vec3 rc=q.y>O.w?bc*.33:q.y<O.y?fc*.95+bc*.1:bc*.62;col=mix(col,rc,cov);if(q.y>O.w)fN=normalize(mix(fN,vec3(N.x*.3,-1.,N.z*.3),cov));}
   else if(K<1.5)glass(q,O,np,${hs2?'0.':lay==='shop'?'kd<1.?0.:2.1':'0.'},kd,v,d,N,Tn,pw,id,fc,BW,FH-.25,shd,f0,pr,col,cov);
   else if(K<2.5){glass(q,O,1.,0.,0.,v,d,N,Tn,pw,id+vec3(0.,0.,.3),fc,BW,FH-.25,shd*.8,f0,pr*.7,col,cov);float gr=1.-clamp((abs(fract(p.x/.1)-.5)*.1-.012)/pw+.5,0.,1.);col=mix(col,vec3(.55),gr*cov*step(hs(id+9.),.5));}
   else if(K<3.5){float s=hs(vec3(sd0,6.,1.));vec3 k=s<.35?vec3(.13,.065,.035):s<.6?vec3(.05,.045,.045):s<.8?vec3(.28,.20,.12):vec3(.33,.33,.33);float dx=bx(q.x,.72,1.62,pw);float gl=bx2(q,vec4(1.68,.3,1.98,2.3),pw)+bx2(q,vec4(1.36,.55,1.46,2.05),pw);vec3 c=mix(fc*.8,k*(.85+.15*step(.08,fract(q.x*5.5))),dx);c=mix(c,vec3(.65),bx2(q,vec4(.80,.95,.84,1.55),pw));fE+=gl*cov*(vec3(.05)*day+vec3(1.,.75,.45)*nit*.8);c=mix(c,vec3(.05),min(gl,1.));col=mix(col,c*shd,cov);fR=mix(fR,.35,cov);fE+=vec3(1.,.72,.4)*nit*.5*smoothstep(1.4,0.,length(p-vec2(1.35,2.4)))*col;}
   else{float y=q.y*${lay==='shop'?'11.':'8.'};float r1=fract(y);vec3 k=hs(vec3(sd0,9.,bay))<.6?vec3(.50,.52,.53):vec3(.40,.44,.46);col=mix(col,k*mix(.86,.62+.4*smoothstep(0.,.5,r1)*step(r1,.86),smoothstep(.09,.03,pw))*(.8+.4*big)*shd,cov);fN=normalize(mix(fN,N+vec3(0.,(r1-.5)*.7*smoothstep(.09,.03,pw),0.),cov));fR=mix(fR,.45,cov);fM=mix(fM,.3,cov);}
  }
 }else if(K<7.5){// 6ベランダ 7外廊下
  float hd=FH-.27,pa=K<6.5?1.12:1.18;float ty=K>6.5?0.:${lay==='hap'?'2.':'floor(hs(vec3(sd0,5.,5.))*3.2)'};bool ope=p.y<hd&&p.y>pa;float bars=0.;
  if(p.y>.12&&p.y<pa-.05&&ty>.5&&ty<1.5){bars=mix(.45,1.-clamp((abs(fract(p.x/.12)-.5)*.12-.016)/pw+.5,0.,1.),smoothstep(.1,.03,pw));ope=true;}
  if(p.y<hd&&p.y>=pa-.05&&p.y<pa){col=vec3(.46,.47,.48);fR=.4;}
  if(ty>1.5&&p.y>.12&&p.y<pa-.05){col=mix(vec3(.20,.23,.24),vec3(.33,.37,.37),big)*mix(1.,.6,ln(p.x,0.,.03,pw)+ln(p.x,BW*.5,.02,pw));fR=.12;fN=N;fE+=skyc(reflect(d,N),sd0,vWp.y)*(.05+.95*pow(1.-v.z,5.));}
  if(ope){float DD=K<6.5?1.25:1.45;vec2 q=p+v.xy/v.z*DD;vec3 kc;vec3 eS=fE;vec2 su=q+sunT.xy/max(sunT.z,.05)*DD;float shd=(sunT.z>0.&&su.y<hd&&su.y>(ty>.5?.1:pa))?.95:.42;fN=N;fR=.85;fM=0.;
   if(q.y>hd){float zt=(hd-p.y)/max(v.y,.001);kc=vec3(.50,.49,.46)*.34;if(K>6.5||hs(id+4.)<.3){vec2 hp=vec2(p.x+v.x*zt-BW*.5,v.z*zt-.7);fE+=vec3(1.,.9,.72)*nit*(K>6.5?1.7:0.)*smoothstep(.22,.1,length(hp));kc+=vec3(1.,.85,.6)*0.;}}
   else if(q.y<0.)kc=vec3(.30,.30,.29)*shd;
   else{float qx=q.x-floor(q.x/BW)*BW;float bi=floor(q.x/BW);vec3 id2=id+vec3(bi,0.,0.);kc=(K>6.5?mix(bc,vec3(.52,.50,.46),.62):bc)*.8*max(shd,.55)*mix(.6,1.,smoothstep(hd,hd-1.,q.y));vec2 q2=vec2(qx,q.y);
    if(K<6.5){vec4 o2=vec4(.32,.06,2.62,2.02);if(q2.x>o2.x&&q2.x<o2.z&&q2.y>o2.y&&q2.y<o2.w)glass(q2,o2,2.,0.,0.,v,d,N,Tn,pw,id2,fc,BW,hd,shd,f0*.6,pr,kc,1.);else if(q2.x>2.68&&q2.y<.62&&hs(id2+1.)<.7){kc=vec3(.66,.66,.62)*shd;float r=length(q2-vec2(2.98,.33));kc*=r<.21?.35+.3*step(.5,fract(r*22.)):1.;}
     if(abs(v.x)>0.&&mod(lb+bi,2.)==0.&&q2.x<.05)kc=vec3(.55,.55,.52)*shd;}
    else{vec3 dk=hs(vec3(sd0,7.,7.))<.5?vec3(.17,.12,.09):vec3(.20,.24,.26);float dd=bx2(q2,vec4(.45,.03,1.32,2.03),pw);kc=mix(kc,dk*shd,dd);kc=mix(kc,vec3(.6),bx2(q2,vec4(1.2,.9,1.24,1.15),pw));vec4 o2=vec4(1.75,1.05,2.75,1.95);if(q2.x>o2.x&&q2.x<o2.z&&q2.y>o2.y&&q2.y<o2.w){glass(q2,o2,2.,0.,0.,v,d,N,Tn,pw,id2,fc,BW,hd,shd,f0*.6,pr*.6,kc,1.);kc+=vec3(.12)*step(.72,fract(q2.x*9.));}fE+=kc*vec3(1.,.86,.62)*nit*1.3;}}
   if(q.y>hd||q.y<0.)kc*=1.;col=mix(kc,vec3(.42,.43,.44),bars);fE=mix(fE,eS,bars);fR=mix(fR,.4,bars);}
  if(p.y>=hd)col*=.98;
 }else if(K<8.5){float cov=bx2(p,O,pw);if(cov>.003){vec3 o=vec3(p.x,p.y-.0,0.),c=vec3(.05);float R=16.,hy=FH-.45,t=min(R/v.z,(v.y>0.?hy-o.y:o.y)/max(abs(v.y),1e-3));vec3 h=o+v*max(t,0.);c=v.y>0.&&t<R/v.z?vec3(.26):vec3(.15);c*=(.65/(1.+h.z*.35))*day+.02;float px=abs(fract(h.x/7.2)-.5)*7.2;if(h.y<1.5&&h.y>.2&&hs(vec3(floor(h.x/2.4),fl,sd0))<.5&&h.z>1.)c=mix(c,vec3(.32)*hs(vec3(floor(h.x/2.4),fl,5.))/(1.+h.z*.3)*day,.7);if(v.y>0.&&t<R/v.z)c+=vec3(.9,.95,1.)*(nit*1.6+.12)*step(abs(fract(h.x/3.6)-.5),.2)*step(abs(fract(h.z/5.)-.5),.03);fE+=(c+vec3(.10,.11,.11)*nit)*cov;col=mix(col,vec3(0.),cov);}float rl=ln(p.y,1.5,.025,pw);col=mix(col,vec3(.4),rl*.8);fE*=1.-rl*.8;}
 else{// カーテンウォール
  float gy=fl<.5&&flag<.5?0.:0.;float sp=fl<.5?0.:1.-bx(p.y,.78,FH-.42,pw);vec4 o=vec4(0.,.0,BW,FH);vec3 cc=col;glass(p,o,2.,fl<.5?2.5:.78,kd,v,d,N,Tn,pw,id,bc*.55+.05,BW,FH-.35,1.,f0,pr,cc,1.);
  if(sp>0.){vec3 rf=skyc(reflect(d,normalize(N+Tn*(hs(id+1.)-.5)*.02)),sd0,vWp.y);vec3 s=vec3(.03,.042,.05)*day+rf*(f0*.8+(1.-f0)*pow(1.-v.z,5.));fE=mix(fE,s,sp);}
  float mu=max(ln(p.x,0.,.03,pw),ln(p.x,BW,.03,pw));mu=max(mu,ln(p.x,BW*.5,.03,pw));mu=max(mu,max(ln(p.y,0.,.035,pw),ln(p.y,FH-.42,.02,pw)));col=mix(cc,bc*.62,mu);fE*=1.-mu;fN=N;fR=mix(.12,.38,mu);fM=mu*.3;${key==='grn'?'fE=fE*vec3(.53,.83,.73)+vec3(.009,.03,.025)*day;':''}}
}`)
 .replace('#include <color_fragment>','#include <color_fragment>\nfE=vec3(0.);fR=.85;fM=0.;fN=normalize(vWn);facade(diffuseColor.rgb);')
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=fR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=fM;').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(fN,0.)).xyz);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=fE;')};
 m.customProgramCacheKey=()=>'w'+key;m.userData.w=1;return m}

// 道・歩道・白線・塀・屋根・コンクリート：実物写真の素材を世界の寸法で貼る
const WET=`
 uniform sampler2D puddle;
 uniform mat4 mirrorVP;uniform float mirrorY,reflectMix,rainTime;
 void wetReflection(inout vec3 color, vec3 p, float level){
   if(reflectMix<.01||wtt<.03)return;
   float dist=length(p-cameraPosition);
   float farFade=1.-smoothstep(37.,95.,dist);
   if(farFade<=0.)return;
   vec4 clip=mirrorVP*vec4(p.x,mirrorY,p.z,1.);
   vec2 st=clip.xy/max(.001,clip.w)*.5+.5;
   vec2 side=smoothstep(vec2(0.),vec2(.045),min(st,1.-st));
   float film=texture(tA,vec3(p.xz*.172,1.)).r*.68+texture(tA,vec3(p.zx*.054,4.)).r*.32;
   float smoothness=smoothstep(.44,.567,film);
   vec2 rip=texture(tA,vec3(p.xz*vec2(.53,.37)+rainTime*.032,8.)).gb-.502;
   vec2 grid=fract(p.xz*2.7)-.5;float seed=hs2(floor(p.xz*2.7));
   float age=fract(seed+rainTime*(.8+seed*.6));
   float ring=sin(82.*(length(grid)-age*.55))*exp(-24.*abs(length(grid)-age*.48))*(1.-age);
   vec2 ripple=grid*ring*(1.-smoothstep(4.,16.,dist));
   vec2 offset=rip*vec2(.027,.094)*mix(1.8,.48,smoothness)+ripple*.036;
   vec3 wet=texture2D(puddle,st+offset,1.28-smoothness).rgb;
   float ct=abs(normalize(cameraPosition-p).y);
   float k=clamp(.15+.53*pow(1.-ct,3.2),0.,.74)*mix(.19,.88,smoothness);
   color=mix(color,wet*vec3(.85,.90,.94),k*wtt*level*farFade*reflectMix*side.x*side.y);
 }
`;
const SF={
 road:`vec2 p=vWp.xz;vec3 t=texture(tA,vec3(p/2.1,8.)).rgb;${hq(`vec4 Q=hd2(p/2.7,0.),O=hd2(p*mat2(.94,.34,-.34,.94)/3.3,1.),G=hd(p/.47,7.);float gf=smoothstep(11.,1.5,length(vWp-cameraPosition)),old=smoothstep(.46,.60,texture(tA,vec3(p.yx/37.+.2,1.)).r)*.85;t.r=.5+(mix(Q.r,O.r,old)-.5)*mix(.72,.62,old)+(G.r-.5)*.30*gf;`)}float a=texture(tA,vec3(p/13.,1.)).r,b=texture(tA,vec3(p.yx/41.,1.)).r,e=texture(tA,vec3(p/5.3,1.)).r,f=texture(tA,vec3(p.yx/7.7+.3,1.)).r;float c=.098*max(.15,1.+2.1*(t.r*2.-1.))*(.55+.9*a)*(.72+.56*b);
 {vec2 q=p*mat2(.97,.24,-.24,.97)/vec2(9.,6.)+.3;vec2 i=floor(q),g=fract(q)-.5;float h=hs2(i),w=.012;vec2 z=vec2(.12+.3*hs2(i+3.),.06+.2*hs2(i+7.));vec2 d=abs(g-(vec2(hs2(i+1.),hs2(i+2.))-.5)*.3)-z;float m=max(d.x,d.y);if(h<.22){c*=m<0.?mix(.66,1.22,hs2(i+9.)):1.;c*=1.-.45*smoothstep(w,.0,abs(m));}}
 float cr=abs(e-f);c*=1.-.55*smoothstep(.012,.003,cr)*smoothstep(.5,.62,b)*fd;
 {vec2 q=p/23.;vec2 i=floor(q);vec2 g=(fract(q)-.2-.6*vec2(hs2(i+4.),hs2(i+5.)))*23.;float l=length(g);if(hs2(i+6.)<.5&&l<.36){float pt=step(.5,fract(g.x*9.))*step(.5,fract(g.y*9.));vec3 k=vec3(.13,.11,.095)*(.6+.8*pt)*step(l,.31);diffuseColor.rgb=k*vColor.rgb;sfR=.5;sfN=vec3(0.);}else{diffuseColor.rgb=vec3(c,c*1.005,c*1.02)*vColor.rgb;}}
 if(sfR>.8){${hq(`vec2 N2=mix(hn(Q),hn(O),old)*.75+hn(G)*.42*gf;sfN=vec3(N2.x,0.,N2.y)*fd;sfR=clamp(mix(Q.a,O.a,old)*.98-.08*a,.45,.97);`,`sfN=vec3(t.g*255.-128.,0.,-(t.b*255.-128.))/127.*.42*fd;sfR=.90-.12*a;`)}}`,
 foot:`vec2 p=mat2(.97,.24,-.24,.97)*vWp.xz;bool il=hs2(floor(p/120.)+3.)>.55;vec3 t=il?texture(tA,vec3(p/1.92,11.)).rgb:texture(tA,vec3(p/1.8,9.)).rgb;float a=texture(tA,vec3(p/11.,1.)).r,b=texture(tA,vec3(p.yx/3.1,1.)).r;${hq(`vec4 W=hd2(p/2.05,4.),M=hd(p/.83,2.),D=hd2(p/2.4,0.);if(il)t.r=.5+(W.r-.5)*1.15;else t.r+=(D.r-.5)*.5+(M.r-.5)*.9*fd;`)}vec3 k=il?mix(vec3(.30,.22,.18),vec3(.30,.28,.25),step(.55,hs2(floor(vWp.xz/60.)))):vec3(.33,.32,.295);diffuseColor.rgb=k*vColor.rgb*(.25+1.5*t.r)*(.6+.8*a)*(1.-.22*smoothstep(.55,.75,b));sfN=vec3(t.g*255.-128.,0.,-(t.b*255.-128.))/127.*fd;sfR=.88;${hq(`if(il){sfN=vec3(hn(W).x,0.,hn(W).y)*1.1*fd;sfR=W.a;}else sfN+=vec3(hn(M).x+hn(D).x*.6,0.,hn(M).y+hn(D).y*.6)*.5*fd;`)}`,
 line:`vec2 p=vWp.xz;float a=texture(tA,vec3(p/1.3,8.)).r,b=texture(tA,vec3(p/6.,1.)).r,c=texture(tA,vec3(p/2.3,7.)).r;float w=smoothstep(.52,.8,b*.55+a*.35+c*.18);${hq(`vec4 Q=hd2(p/2.7,0.),O=hd2(p*mat2(.94,.34,-.34,.94)/3.3,1.);w=clamp(w*.8+smoothstep(.43,.30,O.r)*.8+smoothstep(.5,.40,Q.r)*.35*smoothstep(.4,.6,b),0.,1.);a=.5+(Q.r-.5)*1.1;sfN=vec3(hn(Q).x,0.,hn(Q).y)*.45*fd;`)}diffuseColor.rgb=mix(vec3(.62,.62,.59)*(.7+.6*a),vec3(.13),w*.75)*vColor.rgb;sfR=.8;`,
 wall:`vec3 n=normalize(vWn);bool h=abs(n.y)>.6;vec3 Tn=normalize(vec3(n.z,0.,-n.x)+1e-5);vec2 p=h?vWp.xz:vec2(dot(vWp,Tn),vWp.y);vec3 t=texture(tA,vec3(p/LS,LY)).rgb;float a=texture(tA,vec3(p*vec2(1.,.35)/7.,1.)).r;${hq(`vec4 H=LY==4.?hd2(p/2.4,3.):hd2(p/2.,2.),M=hd(p/.6,2.);if(LY==4.||LY==1.){t.r=mix(t.r,H.r,.7);t.gb=mix(t.gb,H.gb,.6);}t.r+=(M.r-.5)*.9*fd;`)}diffuseColor.rgb*=max(.12,1.+2.*(t.r*2.-1.))*.8*(.72+.5*a);sfN=(h?vec3(t.g*255.-128.,0.,-(t.b*255.-128.)):Tn*(t.g*255.-128.)+vec3(0.,t.b*255.-128.,0.))/127.;sfR=.9;`,
 bark:`vec3 n=normalize(vWn);vec2 p=vec2(atan(n.x,n.z)*.17,vWp.y*.62);${hq(`vec4 H=hd(p*vec2(1.9,1.)+floor(vWp.xz/3.).yx*.37,5.);diffuseColor.rgb*=max(.1,.15+1.5*H.r);vec3 Tn=normalize(vec3(n.z,0.,-n.x)+1e-5);sfN=(Tn*hn(H).x+vec3(0.,hn(H).y,0.))*1.2*fd;`)}sfR=.92;`,
 roof:`vec3 n=normalize(vWn);vec2 p=vU*vec2(2.2,2.2);vec3 t=texture(tA,vec3(p/2.6,10.)).rgb;float a=texture(tA,vec3(vWp.xz/5.,1.)).r;diffuseColor.rgb*=(.25+1.5*t.r)*(.7+.6*a);vec3 q0=dFdx(vWp),q1=dFdy(vWp);vec2 u0=dFdx(vU),u1=dFdy(vU);vec3 X=q0*u1.y-q1*u0.y;float dt=u0.x*u1.y-u1.x*u0.y;X=normalize(X*sign(dt)+1e-6);vec3 Yv=cross(n,X);${hq(`{vec4 M=hd(p/.9,3.);t.r+=(M.r-.5)*.5*fd;t.gb+=hn(M)*.16*fd;}`)}sfN=(X*(t.g*255.-128.)+Yv*(t.b*255.-128.))/127.*1.1;sfR=.55-.2*t.r;`};
export function surf(m,kind,LS=2,LY=4){m.map=null;const old=m.onBeforeCompile,isFloor=['road','foot','line'].includes(kind);m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);s.uniforms.tA=SKY.tA;s.uniforms.tB=SKY.tB;
 if(isFloor)Object.assign(s.uniforms,CITY);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;varying vec2 vU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wp0=vec4(position,1.);vec3 wn0=normal;\n#ifdef USE_INSTANCING\nwp0=instanceMatrix*wp0;wn0=mat3(instanceMatrix)*wn0;\n#endif\nvWp=(modelMatrix*wp0).xyz;vWn=mat3(modelMatrix)*wn0;vU=uv;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vWp,vWn;varying vec2 vU;uniform highp sampler2DArray tA;${HD}vec3 sfN;float sfR;\n#define LS ${LS.toFixed(2)}\n#define LY ${LY.toFixed(1)}\nfloat hs2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031+.013);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}${isFloor?WET:''}`).replace('#include <color_fragment>',`#include <color_fragment>\nsfN=vec3(0.);sfR=.9;{float fd=smoothstep(60.,8.,length(vWp-cameraPosition));${SF[kind]}}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=sfR;').replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(sfN,0.)).xyz);');
 if(isFloor)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`wetReflection(outgoingLight,vWp,${kind==='road'?'1.':kind==='foot'?'.34':'.42'});\n#include <opaque_fragment>`);
 };const k='s'+kind+LS+LY;m.customProgramCacheKey=()=>k;return m}
