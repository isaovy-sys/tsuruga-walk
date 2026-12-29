// スパーダ変形時の骨格。車両の前方は -Z。各可動節で塗装・金属・発光部をまとめる。
import {engines} from './rp3-jet.js'
import {stance,optics} from './rp3-action.js'
import * as T from 'three'
import {mergeGeometries} from './bgu.js'
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const red=0x80132e,ruby=0x9c2540,deep=0x4c0c21,gun=0x35404b,iron=0x626b78,black=0x151920,rubber=0x090c11,chrome=0xc2c7cf,ice=0xa0eeff
export function forge(root,rig){
 const mats=[new T.MeshPhysicalMaterial({vertexColors:true,metalness:.54,roughness:.236,clearcoat:.82,clearcoatRoughness:.14}),
 new T.MeshStandardMaterial({vertexColors:true,metalness:.69,roughness:.345}),
 new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
 new T.MeshStandardMaterial({color:0x162734,metalness:.31,roughness:.15,transparent:true,opacity:.66,side:T.DoubleSide})]
 const batches=new Map()
 function node(p,x=0,y=0,z=0){const a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
 function part(p,g,c,at,rot=[0,0,0],type=[red,ruby,deep].includes(c)?0:1){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv');g.computeVertexNormals()
  if(rot.isQuaternion)g.applyQuaternion(rot);else g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)))
  g.translate(...at)
  const rgb=new T.Color(c),v=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<v.length;i+=3)rgb.toArray(v,i)
  g.setAttribute('color',new T.BufferAttribute(v,3))
  if(!batches.has(p))batches.set(p,[[],[],[],[]])
  batches.get(p)[type].push(g)
 }
 function box(p,c,x,y,z,w,h,d,r,t){part(p,new T.BoxGeometry(w,h,d),c,[x,y,z],r,t)}
 function rod(p,c,a,b,r,R=r,n=12){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u)
  part(p,new T.CylinderGeometry(R,r,dir.length(),n),c,u.lerp(v,.5).toArray(),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
 }
 // 多角形断面をつないで折り目と面取りを残す
 function shell(p,c,rows,s=1){
  const a=[],ix=[]
  rows.forEach(([y,w,d,x=0,z=0,b=.23],j)=>{
   const k=a.length/3
   for(const [u,v] of [[-1+b,-1],[1-b,-1],[1,-1+b],[1,1-b],[1-b,1],[-1+b,1],[-1,1-b],[-1,-1+b]])
    a.push(x*s+w*u*.5,y,z+d*v*.5)
   for(let i=0;i<8;i++){
    const l=k+i,r=k+(i+1)%8
    if(j)ix.push(l-8,l,r,r,r-8,l-8)
    if(i>0&&i<7){if(!j)ix.push(k,l,r);if(j===rows.length-1)ix.push(k,r,l)}
   }
  })
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);part(p,g,c,[0,0,0])
 }
 function hub(p,x,y,z,r,s){
  for(const [j,c] of [black,iron,gun,chrome].entries()){
   const u=x+s*j*.018;rod(p,c,[u,y,z],[u+s*.026,y,z],r*[1,.85,.71,.34][j])
  }
 }
 const torso=node(root),head=node(torso,0,.726,-.081),sides=[]
 shell(torso,gun,[[-.59,1.32,.82],[-.32,1.81,1.13],[.31,2.09,1.21],[.55,1.34,.92]])
 shell(torso,red,[[.32,2.03,.81,0,-.30],[.47,1.81,.94,0,-.34],[.59,1.14,.81,0,-.23]])
 // 正面のプレート台を排熱グリルに
 for(let j=-3;j<=3;j++)box(torso,iron,.058*j,-.218,-.92,.022,.18,.044)
 shell(torso,black,[[-1.435,.87,.62],[-1.03,.85,.75],[-.59,1.21,.88],[-.46,1.47,.94]])
 for(let j=0;j<4;j++){
  const y=-1.33+j*.196,w=.48+.107*j
  shell(torso,j===3?deep:gun,[[y,w*.79,.15,0,-.412],[y+.127,w,.184,0,-.486],[y+.17,w,.182,0,-.454]])
 }
 shell(torso,iron,[[-1.88,.64,.694],[-1.59,1.42,.93],[-1.34,1.14,.8]])
 shell(torso,red,[[-1.974,.234,.19,0,-.362],[-1.491,.48,.307,0,-.435],[-1.391,.399,.255,0,-.415]])
 box(torso,chrome,0,-1.533,-.594,.19,.035,.028)
 rod(head,black,[0,-.22,0],[0,.17,0],.224)
 shell(head,gun,[[0,.253,.366,0,-.086],[.174,.595,.572,0,-.04],[.474,.711,.63],[.639,.577,.54],[.702,.31,.376]])
 shell(head,red,[[.34,.742,.74],[.515,.684,.724,0,.026],[.681,.478,.563,0,.037],[.737,.202,.341,0,.064]])
 shell(head,rubber,[[.208,.46,.154,0,-.266],[.385,.685,.206,0,-.305]])
 // 中央稜のあるフェイスガードと奥まった二重バイザー
 shell(head,iron,[[.006,.112,.147,0,-.323],[.096,.234,.185,0,-.349],[.221,.35,.164,0,-.36],[.286,.11,.125,0,-.399]])
 shell(head,deep,[[-.028,.098,.11,0,-.348],[.064,.154,.136,0,-.368],[.11,.084,.103,0,-.391]])
 shell(head,chrome,[[.092,.014,.026,0,-.451],[.235,.073,.062,0,-.459],[.349,.031,.037,0,-.448]])
 shell(head,black,[[.221,.38,.098,0,-.365],[.358,.681,.106,0,-.376],[.421,.572,.074,0,-.347]])
 shell(head,deep,[[.338,.062,.085,0,-.414],[.58,.16,.138,0,-.341],[.767,.088,.318,0,-.034]])
 box(head,ice,0,.53,-.425,.033,.113,.019,[-.36,0,0],2)
 for(const s of [-1,1]){
  const cut=(c,p,q,w,d,z,t=1)=>box(head,c,s*p,q,z,w,d,.029,[0,s*.085,s*.281],t)
  cut(0x19708a,.167,.321,.248,.069,-.436)
  cut(ice,.161,.323,.222,.034,-.452,2)
  cut(chrome,.185,.393,.326,.036,-.436)
  shell(head,red,[[.366,.066,.094,.079,-.414],[.462,.226,.15,.193,-.344],[.622,.183,.19,.193,-.221],[.724,.104,.157,.109,-.094]],s)
  shell(head,chrome,[[.056,.032,.057,.118,-.33],[.192,.105,.097,.214,-.348],[.291,.057,.105,.294,-.316]],s)
  shell(head,red,[[.028,.066,.194,.199,-.19],[.201,.151,.319,.287,-.172],[.367,.084,.259,.344,-.143]],s)
  for(let j=0;j<3;j++)box(head,black,s*(.065+j*.013),.123+j*.03,-.447,.057,.012,.018,[0,0,s*.25])
  rod(head,gun,[s*.314,.313,0],[s*.398,.313,0],.164,.136,10)
  rod(head,iron,[s*.392,.313,0],[s*.413,.313,0],.098,.091,10)
  shell(head,red,[[.309,.14,.176,.362,.012],[.557,.09,.159,.397,.096],[.815,.018,.035,.455,.238]],s)
  shell(head,chrome,[[.401,.068,.058,.259,-.36],[.49,.095,.091,.348,-.288],[.679,.012,.018,.529,-.109]],s)
  // ルーフの左右に立ち上がる窓枠とガスシリンダー
  const wing=node(torso,s*.771,.306,.602);wing.rotation.z=-s*.236;wing.rotation.x=.175
  box(wing,black,0,.012,0,.676,.662,.145)
  box(wing,red,0,1.363,0,.721,.11,.186)
  box(wing,iron,0,1.355,-.101,.528,.023,.021)
  for(const u of [-1,1])box(wing,deep,u*.326,.661,0,.066,1.388,.163)
  box(wing,0xffffff,0,.815,-.081,.57,.887,.016,[],3)
  for(let j=0;j<4;j++)box(wing,iron,0,-.127+j*.111,.086,.539,.058,.062,[-.18,0,0])
  rod(wing,chrome,[s*.095,.1,-.193],[s*.3,1.185,-.127],.027)
  for(let j=0;j<2;j++){
   const x=s*(.324+j*.169)
   rod(torso,chrome,[x,-1.39,-.314],[x*1.53,-.407,-.463],.062)
   rod(torso,iron,[x*1.17,-1.096,-.371],[x*1.54,-.397,-.463],.105)
   rod(torso,black,[x*1.19,-1.022,-.381],[x*1.25,-.911,-.404],.109)
  }
  shell(torso,ruby,[[-1.794,.255,.573,.711,-.062],[-1.47,.433,.772,.566,-.063],[-1.352,.265,.653,.551,-.04]],s)
  box(torso,black,s*.63,.513,-.534,.375,.124,.354,[.32,0,s*-.109])
  for(let i=0;i<4;i++)box(torso,iron,s*(.49+i*.087),.574,-.535,.026,.022,.283,[.32,0,0])
  // 骨盤の両側から大腿部に入る軸受け。脚を振ったときも股関節を覆う。
  rod(torso,black,[s*.22,-1.637,0],[s*.59,-1.833,0],.303,.277)
  rod(torso,gun,[s*.347,-1.81,0],[s*.793,-1.81,0],.299)
  hub(torso,s*.783,-1.81,0,.237,s)
  shell(torso,gun,[[-1.92,.25,.174,.468,-.18],[-1.726,.421,.218,.458,-.221],[-1.63,.415,.189,.423,-.276]],s)
  rod(torso,black,[s*.76,0,0],[s*1.266,0,0],.313)
  const arm=node(torso,s*1.411,.031,0),elbow=node(arm,0,-1.103,.017)
  shell(arm,gun,[[-.989,.39,.431],[-.799,.582,.514],[-.49,.524,.603]],s)
  for(let i=0;i<3;i++)box(arm,iron,0,-.594-i*.09,-.299,.306,.027,.055)
  shell(arm,iron,[[-1.095,.39,.41],[-.495,.527,.535],[-.182,.595,.698],[.222,.523,.659]])
  for(const u of [-1,1]){
   rod(arm,chrome,[u*.172,-1.002,-.238],[u*.153,-.492,-.288],.036)
   rod(arm,black,[u*.166,-.858,-.257],[u*.153,-.494,-.292],.062)
  }
  shell(arm,red,[[-.526,.65,.72],[-.175,.905,.87],[.254,.883,.816],[.434,.571,.658]])
  for(let j=0;j<15;j++){
   const a=(j-7)*.216
   box(arm,red,.536*Math.sin(a),.53*Math.cos(a),-.292,.127,.093,.555,[0,0,-a])
   box(arm,chrome,.51*Math.sin(a),.506*Math.cos(a),-.568,.116,.017,.035,[0,0,-a])
  }
  rod(elbow,gun,[-.319,0,0],[.319,0,0],.217)
  hub(elbow,.311*s,0,0,.18,s)
  shell(elbow,black,[[-1.027,.414,.44],[-.658,.632,.651],[-.13,.624,.661],[.044,.484,.448]])
  shell(elbow,iron,[[-.958,.496,.547],[-.804,.633,.608],[-.55,.537,.622]])
  for(let j=0;j<3;j++)box(elbow,black,0,-.705-j*.08,-.3,.43,.044,.06)
  const hand=node(elbow,0,-1.021,0);hand.rotation.y=-s*.25
  for(const j of [-1,1]){
   rod(hand,chrome,[.078*j,.123,-.116],[.078*j,-.097,-.116],.038)
   box(hand,black,.081*j,-.135,-.223,.043,.148,.015)
  }
  box(hand,iron,0,-.119,0,.434,.276,.431)
  box(hand,red,.214*s,-.141,0,.107,.264,.453,[0,0,s*.18])
  for(let j=0;j<4;j++){
   const z=(j-1.5)*.121
   box(hand,gun,.068*s,-.315,z,.196,.169,.107,[0,0,-s*.163])
   box(hand,black,-.062*s,-.365,z,.142,.114,.105,[0,0,s*.49])
  }
  box(hand,iron,-.165*s,-.205,-.18,.18,.267,.187,[.21,0,-.31*s])
  const hip=node(root,s*.597,0,0),knee=node(hip,0,-1.326,0),foot=node(knee,0,-1.404,0)
  rod(hip,iron,[0,.127,0],[0,-.387,0],.226,.249)
  shell(hip,gun,[[-1.335,.442,.489],[-.481,.667,.771],[-.19,.598,.646]])
  shell(hip,red,[[-1.157,.329,.253,.07,-.286],[-.756,.593,.329,.016,-.307],[-.394,.649,.362,0,-.294],[-.24,.421,.247,0,-.278]],s)
  for(let j=0;j<2;j++){
   rod(hip,gun,[s*.196,-.47,.291-j*.49],[s*.212,-1.17,.174-j*.35],.067)
   box(hip,chrome,s*(.254-j*.457),-.63,-.435,.034,.37,.038,[.155,0,-s*.079])
  }
  shell(hip,iron,[[-1.17,.147,.378,.295],[-.603,.267,.573,.318],[-.316,.117,.507,.321]],s)
  box(hip,black,s*.063,-.844,-.477,.14,.377,.035,[.157,0,-s*.157])
  rod(hip,chrome,[-s*.232,-1.172,-.221],[-s*.217,-.534,-.322],.042)
  hub(hip,.302*s,-.484,.114,.205,s)
  rod(knee,black,[-.315,0,0],[.315,0,0],.246)
  hub(knee,.31*s,0,0,.206,s)
  // 膝裏のダンパーと足首のリンク
  for(const j of [-1,1]){
   rod(knee,chrome,[.19*j,-1.326,.162],[.19*j,-.228,.265],.042)
   rod(knee,iron,[.19*j,-.944,.201],[.19*j,-.307,.257],.069)
   rod(foot,black,[.214*j,.076,-.228],[.24*j,-.084,-.748],.037)
   box(foot,iron,.245*j,-.055,-.457,.055,.038,.558,[.326,0,0])
  }
  shell(knee,gun,[[-1.438,.445,.463],[-.887,.671,.65],[-.4,.765,.849],[-.188,.57,.643]])
  shell(knee,ruby,[[-.305,.163,.217,0,-.364],[-.04,.463,.252,0,-.354],[.206,.328,.18,0,-.244]])
  shell(knee,red,[[-1.332,.297,.24,0,-.26],[-.997,.545,.251,0,-.403],[-.475,.585,.241,0,-.427],[-.297,.483,.223,0,-.322]],s)
  shell(knee,deep,[[-1.238,.142,.099,-.069,-.386],[-.882,.192,.128,-.117,-.482],[-.526,.252,.115,-.141,-.493]],s)
  for(const a of [0,1]){
   const col=a?0xff2132:0x230a12
   box(knee,col,s*.13,-.754,a?-.599:-.579,a?.063:.142,a?.557:.659,.027,[0,0,-s*.07],a?2:1)
   box(knee,col,s*.06,-1.021,a?-.609:-.57,a?.184:.222,a?.046:.095,.029,[0,0,-s*.16],a?2:1)
  }
  shell(knee,red,[[-.606,.194,.711,.298],[-.38,.326,.932,.319],[-.256,.191,.701,.281]],s)
  for(let j=0;j<3;j++)box(knee,iron,0,-1.198-j*.084,.259,.439,.051,.093)
  for(let j=0;j<4;j++){
   box(hip,iron,s*.056,-.709-j*.079,-.515,.109,.021,.024,[.16,0,-s*.136])
   box(knee,iron,-s*.114,-.684-j*.088,-.561,.123,.025,.027)
  }
  hub(foot,s*.29,0,0,.15,s)
  shell(foot,rubber,[[-.321,.833,1.25,0,-.198],[-.213,.902,1.327,0,-.212],[-.141,.898,1.254,0,-.223]])
  shell(foot,red,[[-.164,.848,1.224,0,-.22],[-.047,.829,1.143,0,-.229],[.19,.544,.56,0,-.073]])
  shell(foot,iron,[[-.166,.361,.491,0,-.626],[-.024,.367,.41,0,-.589],[.067,.237,.245,0,-.483]])
  for(const a of [-1,1])box(foot,chrome,a*.244,-.127,-.793,.096,.049,.045)
  // 変形中もタイヤのハブから車体まで伸縮リンクをつなぐ
  for(const front of [true,false,null]){
   const link=node(root),axis=new T.Vector3(0,1,0),delta=new T.Vector3()
   rod(link,gun,[0,0,0],[0,.56,0],.09,.074,8)
   rod(link,chrome,[0,.55,0],[0,1,0],.052,.052,8)
   for(const y of [.06,.49,.94])rod(link,deep,[0,y-.035,0],[0,y+.035,0],.103,.103,8)
   rig.struts[(front===null?4:front?0:2)+(s>0?1:0)]=(hub,v)=>{
    link.visible=v>0&&v<(front===null?.84:front?.65:.73)
    if(!link.visible)return
    const u=smooth((v-.12)/.46)
    link.position.set(s*(.55+.25*u),front?.47*(1-u)+torso.position.y*u:.4+.48*u,(front?-1.35:1.4)*(1-u)+hip.position.z*u*(front?0:1))
    if(front===null){
     const grip=smooth((v-.34)/.43)
     link.position.set(.69*s,torso.position.y,.52).lerp(delta.set(s*.81,1,.52).applyMatrix4(rig.shields[s<0?'left':'right']),grip)
    }
    delta.subVectors(hub,link.position)
    link.scale.y=Math.max(.001,delta.length())
    if(delta.lengthSq()>1e-8)link.quaternion.setFromUnitVectors(axis,delta.normalize())
   }
  }
  sides.push({s,wing,arm,elbow,hip,knee,foot,hand})
 }
 for(const [piece,sets] of batches)sets.forEach((list,t)=>{
  if(!list.length)return
  const g=mergeGeometries(list),m=new T.Mesh(g,mats[t])
  m.castShadow=t<2;m.receiveShadow=t<2;piece.add(m)
 })
 batches.clear()
 const tmp=new T.Matrix4()
 // 歩き・走り。足の裏が地面をすべらないように、足先の位置を先に決めてから、ももとすねの角度を出す。
 // st.phase＝1歩ぶん（左右2歩）を1とした進み具合、st.move＝動きの強さ、st.run＝0歩き〜1走り、st.turn＝曲がる強さ、st.t＝時間
 const TH=1.326,SH=1.404,mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2
 const leg=(p,run,L)=>{// 腰から見た足首の位置（前がプラス）と高さ、つま先の向き
  const D=mix(.62,.33,run),A=L*D*.5,off=mix(.02,.16,run)*A
  if(p<D){const u=p/D,h=smooth((u-mix(.66,.5,run))/mix(.34,.5,run))*mix(.42,.82,run),t=(1-smooth(u/.16))*mix(.2,.06,run);return[A-2*A*u-off,.62*Math.sin(h)+.3*Math.sin(t),t-h,1]}
  const u=(p-D)/(1-D),e=u*u*(3-2*u),up=Math.sin(Math.PI*Math.min(1,u**mix(.86,.72,run)))
  const kick=mix(.42,.82,run)
  return[mix(-A,A*(1+.1*run*Math.sin(Math.PI*u)),e)-off,mix(.62*Math.sin(kick),0,smooth(u/.5))+up*mix(.34,1.28,run)+.3*Math.sin(mix(.2,.06,run))*smooth((u-.8)/.2),mix(-kick,mix(.2,.06,run),smooth((u-.12)/.7)),0]}
 const cyc=st=>{const run=st.run||0;return[run,mix(3.7,9.2,run)]}
 const headlights=optics(head),jets=engines(torso,sides)
 return (v,st)=>{
  jets(st)
  const dive=st.dive||0,air=st.jet?1:0
  const a=stance(st),jump=st.jump||0
  headlights(smooth(((st.night||0)-.22)/.4)*smooth((v-.84)/.16))
  const stage=(lo,hi)=>smooth((v-lo)/(hi-lo)),spread=stage(.02,.31),rise=stage(.16,.76),lock=stage(.69,.96),fold=rise*(1-lock),lift=.62*rise+.38*lock,power=stage(.13,.81),mv=(st.move||0)*lift,[run,L]=cyc(st),ph=(((st.phase||0)%1)+1)%1,rk=run*mv
  const T=st.t||0,idle=lift*(1-mv),breath=Math.sin(T*1.5)*idle
  const D=mix(.62,.33,run),bob=Math.cos(2*TAU*(ph-D/2))
  // 腰の高さ：歩きは足の真上で高く、走りは着地で沈んで宙で高い
  let H=3.049-mv*mix(.19,.47,run)+mv*mix(.06*bob,-.19*bob,run)-idle*(.075-.012*breath)
  const feet=sides.map(({s})=>{const q=leg((ph+(s<0?0:.5))%1,run,L);return[q[0]*mv,.321+q[1]*mv+0,q[2]*mv,q[3]]})
  H-=.155*a.guard+.086*a.load+.123*a.chamber+.22*jump
  for(const q of feet)if(q[3])H=Math.min(H,q[1]+Math.sqrt(Math.max(.1,2.722**2-q[0]**2)))
  const lean=-(rk*.34+mv*(1-run)*.05)*(st.back?-.35:1)-(st.push||0)*.12,tw=Math.cos(TAU*ph)*mv*mix(.1,.24,run),bank=-(st.turn||0)*rk*.2,sway=Math.sin(TAU*(ph-D/2))*mv
  const up=(H-3.049)*lift-.105*Math.sin(Math.PI*stage(.83,1))
  torso.position.set(mix(.085,.05,run)*-sway,1.057+3.765*lift+up+1.81*(Math.cos(lean)-1),1.81*Math.sin(lean))
  torso.rotation.set(lean+.012*breath+.176*a.chamber-.111*a.hit,-tw+a.side*(.38*a.hit-.23*a.load),bank+.028*sway+.13*a.chamber,'YXZ')
  torso.scale.setScalar(.001+.999*stage(.1,.52))
  head.scale.setScalar(.776)
  head.position.y=.726-.96*(1-stage(.63,.91))
  head.rotation.set(-.38*(1-stage(.78,.99))-lean*.82+1.15*dive,tw*.9-a.side*(.31*a.hit-.18*a.load)+(st.turn||0)*.22*mv+idle*.16*Math.sin(T*.43)*smooth(Math.sin(T*.21)*2),-bank*.7,'YXZ')
  torso.updateMatrix()
  rig.chest.copy(torso.matrix)
  sides.forEach(({s,arm,elbow,hip,knee,foot},n)=>{
   const p=(ph+(s<0?0:.5))%1,[f,g,toe]=feet[n]
   // 腕：同じ側の足と逆に振る。走りはひじを深く曲げて、体の横で大きく振りぬく
   const wing=sides[n].wing
   wing.rotation.x=.175+1.38*(1-stage(.39,.81))
   wing.rotation.z=-s*(.236+.22*fold)
   const sw=-Math.cos(TAU*(p-.02))*mv
   arm.position.x=s*(.61+.786*spread+.139*fold)
   arm.rotation.set(sw*mix(.36,.86,run)+rk*-.12+.02*breath,s*rk*.16,s*(.121+.706*Math.sin(power*Math.PI)+rk*.1+.018*breath),'YXZ')
   elbow.rotation.x=.148+1.63*(1-stage(.41,.87))+mv*mix(.16+.12*Math.max(0,sw),1.22+.36*sw,run)
   const active=s===a.side
   const punch=active?a.hit:0,draw=active?a.load:0
   arm.rotation.x+=.47*a.brace+.37*a.guard+.98*punch-.94*draw-.61*jump
   arm.rotation.y+=s*(.79*a.guard+.19*punch)
   arm.rotation.z+=s*(.095*a.brace-.145*punch-.32*a.guard)
   elbow.rotation.x+=1.54*a.brace-1.568*punch+.38*draw+.302*a.guard+.6*jump
   const size=.001+.999*stage(.115,.68)
   hip.scale.setScalar(size)
   hip.position.y=H*size-.63*fold+up-(H-3.049)*lift
   hip.position.z=1.31*(1-stage(.22,.78))
   // 足首の位置から、もも・ひざ・足首の角度を出す
   const dy=Math.max(.3,H-g-.63*fold+up-(H-3.049)*lift),r=Math.min(2.7295,Math.max(.9,Math.hypot(f,dy))),A=Math.atan2(f,dy)+Math.acos(Math.min(1,(TH*TH+r*r-SH*SH)/(2*TH*r))),B=Math.PI-Math.acos(Math.max(-1,Math.min(1,(TH*TH+SH*SH-r*r)/(2*TH*SH))))
   hip.rotation.x=A;knee.rotation.x=-B;foot.rotation.x=toe-A+B
   if(active){
    hip.rotation.x+=1.49*a.chamber+.42*jump
    knee.rotation.x+=-1.35*a.chamber+1.31*a.extend-.65*jump
    foot.rotation.x+=-.12*a.chamber+.24*a.extend
   }
   if(air){
    arm.rotation.set(-.24-.19*dive,0,s*(.48-.30*dive+.025*breath),'YXZ')
    elbow.rotation.x=.16-.1*dive
    hip.rotation.x=.15*s*(1-dive)+.076
    hip.rotation.z=s*(.097-.052*dive)
    knee.rotation.x=-.23*(1-dive)-.026
    foot.rotation.x=-hip.rotation.x-knee.rotation.x
   }else hip.rotation.z=0
   arm.updateMatrix();elbow.updateMatrix();hip.updateMatrix();knee.updateMatrix()
   const shield=rig.shields[s<0?'left':'right']
   shield.copy(torso.matrix).multiply(arm.matrix).multiply(elbow.matrix)
    .multiply(tmp.makeTranslation(.096*s,-.429,-.395))
    .multiply(tmp.makeRotationY(s*1.22))
    .multiply(tmp.makeScale(.91,.884,.621))
    .multiply(tmp.makeTranslation(-s*.81,-1,-.52))
   rig.wheels[s<0?0:1].copy(torso.matrix).multiply(arm.matrix).multiply(tmp.makeTranslation(0,0,-.448))
    .multiply(tmp.makeRotationY(-Math.PI/2-s*.15)).multiply(tmp.makeScale(1.29,1.42,1.42))
   rig.wheels[s<0?2:3].copy(hip.matrix).multiply(knee.matrix).multiply(tmp.makeTranslation(s*.353,-.838,-.027))
    .multiply(tmp.makeRotationY(s<0?0:Math.PI)).multiply(tmp.makeScale(1.24,1.403,1.403))
  })
 }
}
