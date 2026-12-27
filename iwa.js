// 岩の材質と、なめらかな岩の形
import * as T from 'three'
import {SKY} from './wallm.js'
let M=null
export function rock(wx){if(M)return M;const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide,envMapIntensity:.5});m.onBeforeCompile=s=>{s.uniforms.tA=SKY.tA;s.vertexShader='varying vec3 iP,iN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\niP=position;iN=normal;\n#ifdef USE_INSTANCING\niP=(instanceMatrix*vec4(position,1.)).xyz;iN=normalize(mat3(instanceMatrix)*normal);\n#endif')
 s.fragmentShader='varying vec3 iP,iN;uniform highp sampler2DArray tA;\nfloat iT(vec2 p,float l){return texture(tA,vec3(p,l)).r;}\nfloat iR(vec3 p,vec3 n,float k,float l){vec3 w=pow(abs(n),vec3(3.));w/=w.x+w.y+w.z;return iT(p.zy/k,l)*w.x+iT(p.xz/k,l)*w.y+iT(p.xy/k,l)*w.z;}\nfloat iB(vec3 p,vec3 n){return iR(p*vec3(1.,1.7,1.),n,17.,1.)*2.4+iR(p*vec3(1.,2.1,1.),n,4.6,4.)*.55;}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 nq=normalize(iN);float a1=iR(iP*vec3(1.,1.7,1.),nq,17.,1.),a2=iR(iP*vec3(1.,2.1,1.)+a1*2.,nq,4.6,4.),a3=iR(iP,nq,1.15,8.);float bd=.5+.5*sin(iP.y*2.7+a1*9.+iP.x*.12);
  float cr=smoothstep(.36,.24,a2)*.55;diffuseColor.rgb*=(.42+.62*a1+.52*a2+.22*a3)*(1.-cr)*mix(.88,1.08,bd);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.095,.035)*(.5+a3),smoothstep(.72,.95,nq.y)*smoothstep(3.5,6.,iP.y)*smoothstep(.42,.6,a1)*.8);diffuseColor.rgb*=mix(.42,1.,smoothstep(.2,1.7,iP.y+a1));`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 n0=normalize(iN);n0*=dot(mat3(viewMatrix)*n0,normal)<0.?-1.:1.;float ds=distance(cameraPosition,iP),e=max(.12,ds*.006);vec3 g=vec3(iB(iP+vec3(e,0,0),n0)-iB(iP-vec3(e,0,0),n0),iB(iP+vec3(0,e,0),n0)-iB(iP-vec3(0,e,0),n0),iB(iP+vec3(0,0,e),n0)-iB(iP-vec3(0,0,e),n0))/(2.*e);g-=n0*dot(g,n0);normal=normalize(mat3(viewMatrix)*normalize(n0-g*.85*smoothstep(420.,40.,ds)));}`)}
 return M=wx(m,.6,.6)}
// 点の格子（行×列）から、面のつながった形を作る
export function grid(R,wrap,col){const n=R.length,m=R[0].length,p=[],c=[],ix=[];for(const r of R)for(const q of r){p.push(...q);c.push(...col(q))}for(let i=0;i<n-1;i++)for(let j=0;j<(wrap?m:m-1);j++){const a=i*m+j,b=i*m+(j+1)%m,d=a+m,e=b+m;ix.push(a,b,d,b,e,d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
