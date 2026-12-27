import {kit} from './maruoka.js'
export function kehi(T){
 const k=kit(T,'氣比神宮 大鳥居'),{box,beam,cyl,sides}=k
 const red=0xaf271a,black=0x231e1b,gold=0xc79b48
 for(const s of sides){
  const x=3.725*s
  cyl(x,-.85,0,.92,2.3,0x8b8982)
  for(const z of [-1.92,0,1.92]){
   const r=z?.24:.57,h=z?4.75:9.58
   cyl(x,-.78,z,r+.16,2.44,0x8d8881)
   cyl(x,h/2+.13,z,r,h,red,r*.91,40)
   cyl(x,.68,z,r+.024,.89,black,r+.024,40)
   cyl(x,h,z,r+.095,.21,black)
   cyl(x,h-.17,z,r+.06,.085,gold)
  }
  for(const y of [1.7,4.04])box(x,y,0,.33,.3,5.18,red)
  for(const y of [1.95,4.27,7.19,8.25,9.24])cyl(x,y,0,y>5?.56:.59,.105,black)
  box(x,9.57,0,1.67,.26,1.41,black)
  for(const t of sides)box(x+t*.66,8.18,0,.31,.17,.52,red)
  cyl(x,7.12,.582,.14,.13,gold)
 }
 box(0,7.73,0,12.1,.61,.46,red)
 box(0,8.92,0,.86,1.79,.52,red)
 for(let i=-24;i<24;i++){
  const p=(j,y)=>[j*.295,y+.62*(j/24)**4,0]
  for(const [y,h,d,c]of [[9.94,.52,.86,red],[10.26,.21,1.13,black]])beam(p(i,y),p(i+1,y),h,d,c)
 }
 box(0,8.64,.62,1.39,2.57,.21,gold)
 box(0,8.64,.75,1.18,2.36,.08,black)
 for(const s of sides)for(const t of sides)box(s*.63,8.64+1.23*t,.77,.22,.22,.13,gold)
 const group=k.done()
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=256;c.height=640
  const g=c.getContext('2d');g.fillStyle='#211e19';g.fillRect(0,0,256,640)
  g.fillStyle='#d5b063';g.font='bold 147px "Yu Mincho",serif';g.textAlign='center';g.textBaseline='middle'
  Array.from('氣比神宮').forEach((ch,i)=>g.fillText(ch,128,80+i*159))
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const plate=new T.Mesh(new T.PlaneGeometry(1.13,2.29),new T.MeshStandardMaterial({map}))
  plate.position.set(0,8.64,.795);plate.castShadow=plate.receiveShadow=true;group.add(plate)
 }
 return group
}