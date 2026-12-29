import * as T from 'three'
import {willowGrove} from './willow-grove.js'
import {rand,tau} from './materials.js'
export function garden(scene,m,path,kit){
  const {place,cyl,sphere,box,stone,lightStone}=kit
  const {tree,finish}=willowGrove(scene)
  function willow(x,z,scale){
    path.block(x,z,.42,.42,4.3)
    tree(x,z,scale,z<0?0:Math.PI)
    for(let j=0;j<6;j++){
      const a=j*tau/6
      place(sphere,stone,x+.324*Math.cos(a),.124,z+.324*Math.sin(a),.218,.185,.176)
    }
  }
  for(const s of [-1,1]){
    willow(s*6.23,s*5.25,1.07)
    willow(s*11.16,-s*5.27,.91)
    willow(s*18,-s*5.06,1.12)
    for(const k of [-1,1]){
      const x=s*15.29,z=k*7.86
      for(let j=0;j<4;j++){
        const a=j*1.78
        place(sphere,stone,x+.368*Math.cos(a),.22,z+Math.sin(a),.51,.27,.49)
      }
      box(m.dark,x,1.064,z,.22,2.128,4.65)
      for(let j=0;j<5;j++)box(lightStone,x,1.155,z+(j-2)*1.25,.37,2.32,.268)
      box(m.black,x,2.32,z,.6,.25,5.6)
    }
  }
  // Root collars are set back from the water. Crowns lean toward the boat.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const shore=sz<0?'north':'south',inner=sz<0?Math.PI:0
    const outer=inner+Math.PI
    const shift=sx===sz?.105:-.105
    tree(17*sx,23.75*sz,1.13+shift,inner,shore)
    tree(35*sx,23.62*sz,1.29-shift,inner,shore)
    tree(52.48*sx,13*sz,1.44+shift,-sx*Math.PI/2,sx<0?'west':'east')
    tree(45*sx,37.98*sz,1.54-shift,outer,shore)
    tree(33*sx,38*sz,1.24+shift,outer,shore)
    tree(12*sx,38*sz,1.48-shift,outer,shore)
    tree(2*sx,37.81*sz,1.04+shift,outer,shore)
  }
  // Lotus leaves and buds along the masonry.
  const pads=[0x406853,0x506337,0x375843].map(color=>new T.MeshStandardMaterial({color,roughness:.42}))
  const petal=new T.MeshStandardMaterial({color:0xffb5b5,roughness:.54,emissive:0x5d1e2d,emissiveIntensity:.34})
  const bud=new T.SphereGeometry(1,7,5)
  for(const s of [-1,1])for(const k of [-1,1]){
    for(let j=0;j<70;j++){
      const x=(2.32+rand()*11)*s,z=(3.44+rand()*.91)*k,r=rand()*.173+.072
      if(s===1&&k===1)continue
      place(bud,pads[j%3],x,-.542+rand()*.025,z,r,.011,r,.06,rand()*tau,.1)
      if(j%9===0){
        cyl(pads[0],x,-.382,z,.009,.36)
        for(let l=0;l<10;l++){
          const a=tau*l/10
          place(bud,petal,x+Math.sin(a)*.046,-.168,z+Math.cos(a)*.046,.034,.092,.023,.35,a,.25)
        }
        place(bud,m.brass,x,-.111,z,.062,.036,.06)
      }
    }
  }
  return finish()
}
