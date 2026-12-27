// 地面の塗り分け（駐車場・砂浜・松葉の地面・れんが・石だたみ・校庭・砂利）。ta.png の赤が0の画素の、緑÷20が種類（tools/ken/nuri.py）。1舗装 2砂浜 3松葉 4れんが 5石だたみ 6土 7砂利 8湿原 9草 10コンクリート 11家のまわり
// 2mの升目を、まわり4点の多い方で決めて、角をなめらかにする
export const NU_COL=`{float wob=texture(tA,vec3(wq.xz/9.,1.)).r-.5;vec2 np=(wq.xz+vec2(2200.,5200.))*.5-.5+wob*.35,nf=fract(np);ivec2 ni=ivec2(floor(np));float nt[4],nw[4];
 nw[0]=(1.-nf.x)*(1.-nf.y);nw[1]=nf.x*(1.-nf.y);nw[2]=(1.-nf.x)*nf.y;nw[3]=nf.x*nf.y;float ty=0.,bw=0.;
 for(int i=0;i<4;i++){vec4 e=texelFetch(taT,clamp(ni+ivec2(i&1,i>>1),ivec2(0),ivec2(3199,3399)),0);nt[i]=e.r<.002?floor(e.g*12.75+.5):0.;}
 for(int i=0;i<4;i++){float s=0.;for(int j=0;j<4;j++)s+=nt[i]==nt[j]?nw[j]:0.;if(s>bw){bw=s;ty=nt[i];}}
 if(ty>.5){float a1=texture(tA,vec3(wq.xz/2.1,8.)).r,a2=texture(tA,vec3(wq.xz/9.,1.)).r,a3=texture(tA,vec3(wq.xz/31.,1.)).r,a4=texture(tA,vec3(wq.xz/.8,8.)).r;vec3 nc;
  if(ty<1.5){float q1=smoothstep(.44,.56,texture(tA,vec3(wq.zx/47.+.37,1.)).r);nc=mix(vec3(.172,.166,.152),vec3(.262,.254,.234),q1*.75+a3*.25)*(.66+.55*a1)*(.80+.40*a2);}
  else if(ty<2.5){nc=mix(vec3(.36,.315,.235),vec3(.47,.42,.325),a3)*(.72+.5*a4)*(.86+.28*a2);nc*=mix(.42,1.,smoothstep(.12,1.0,wq.y+(a2-.5)*.5));}
  else if(ty<3.5){nc=mix(vec3(.150,.098,.052),vec3(.235,.185,.115),smoothstep(.38,.66,a2*.6+a3*.4))*(.45+1.1*a4);nc=mix(nc,gc*(.35+.7*a1),smoothstep(.60,.74,a3*.55+a1*.45)*.5);}
  else if(ty<4.5){vec2 b=wq.xz*vec2(4.,8.);b.x+=.5*step(1.,mod(b.y,2.));vec2 f=fract(b);float px4=length(fwidth(wq.xz)),jo=(1.-smoothstep(.02,.07,min(f.x,1.-f.x))*smoothstep(.04,.12,min(f.y,1.-f.y)))*smoothstep(.06,.015,px4);nc=mix(vec3(.235,.098,.064),vec3(.31,.15,.10),fract(sin(dot(floor(b),vec2(12.9,78.2)))*437.5)*smoothstep(.1,.02,px4)+.5*a2)*(.7+.5*a1)*(1.-.45*jo);}
  else if(ty<5.5){vec2 b=wq.xz/.6;vec2 f=fract(b);float px4=length(fwidth(wq.xz)),jo=(1.-smoothstep(.01,.04,min(min(f.x,1.-f.x),min(f.y,1.-f.y))))*smoothstep(.2,.05,px4);nc=mix(vec3(.36,.325,.27),vec3(.44,.41,.355),fract(sin(dot(floor(b),vec2(12.9,78.2)))*437.5)*.6+.4*a2)*(.8+.35*a1)*(1.-.4*jo);}
  else if(ty<6.5)nc=mix(vec3(.30,.245,.165),vec3(.37,.31,.22),a3)*(.78+.4*a4);
  else if(ty>10.5){float c1a=smoothstep(.40,.60,a3*.65+a2*.35);nc=mix(vec3(.135,.134,.130),vec3(.255,.248,.232),c1a)*(.55+.55*a1)*(.78+.42*a2);nc=mix(nc,vec3(.215,.195,.165)*(.45+1.1*a4),smoothstep(.56,.68,a2*.6+a1*.4)*.55);}
  else if(ty>9.5){vec2 f=abs(fract(wq.xz/vec2(6.,6.))-.5)*6.;float px4=length(fwidth(wq.xz)),jo=smoothstep(2.93,2.99,max(f.x,f.y))*smoothstep(.12,.03,px4);nc=mix(vec3(.265,.262,.25),vec3(.35,.345,.33),a3)*(.72+.42*a1)*(.85+.3*a2)*(1.-.4*jo);}
  else if(ty>8.5){nc=gc*mix(vec3(.74,.86,.72),vec3(1.28,1.08,.98),smoothstep(.35,.65,texture(tA,vec3(wq.xz/14.,1.)).r))*(.42+.85*a4)*(.62+.5*a2)*(.75+.5*a3);nc=mix(nc,vec3(.20,.165,.105)*(.5+.8*a1),smoothstep(.62,.78,a2*.6+a1*.4)*.5);}
  else if(ty>7.5){nc=mix(vec3(.205,.165,.085),vec3(.13,.155,.055),smoothstep(.36,.64,a3*.6+a2*.4))*(.5+.95*a4)*(.8+.4*a1);nc=mix(nc,vec3(.045,.045,.032),smoothstep(.62,.76,a2*.7+a1*.3)*.7);}
  else nc=mix(vec3(.17,.165,.155),vec3(.30,.29,.27),a4)*(.6+.7*a1);
  cc=mix(cc,nc,.96);}}`
