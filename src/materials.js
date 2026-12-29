import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
export const PI=Math.PI, tau=PI*2
let seed=30309
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export function paint(w,h,draw,srgb=true){
  const el=document.createElement('canvas');el.width=w;el.height=h
  draw(el.getContext('2d'),w,h)
  const t=new T.CanvasTexture(el)
  if(srgb)t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
}
export function halo(){
  return paint(128,128,c=>{
    let g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [i,a] of [[0,1],[.13,.75],[.33,.32],[.56,.11],[.83,.021],[1,0]])g.addColorStop(i,'rgba(255,255,255,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
}
export function sign(text,vert=false,red=false){
  const tex=paint(vert?256:1536,vert?1536:448,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h)
    g.addColorStop(0,red?'#ae321a':'#342520');g.addColorStop(.55,red?'#831909':'#19171b');g.addColorStop(1,red?'#661609':'#34221b')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<2800;i++){
      c.fillStyle=rand()<.5?'#ffffff06':'#0000000a'
      c.fillRect(rand()*w,rand()*h,vert?1:rand()*400,vert?rand()*400:1)
    }
    c.strokeStyle='#dc9e49'
    for(const [d,s] of [[11,5],[20,2]]){c.lineWidth=s;c.strokeRect(d,d,w-2*d,h-2*d)}
    for(let i=0;i<4;i++){
      c.save();c.translate(i%2?w:0,i>1?h:0);c.scale(i%2?-1:1,i>1?-1:1)
      c.lineWidth=5;c.stroke(new Path2D('M20 92H42V64H76V42H64V76H42V20H92V42H112'));c.restore()
    }
    let gold=c.createLinearGradient(0,0,0,h)
    gold.addColorStop(0,'#ffcc72');gold.addColorStop(.44,'#ffe7a4');gold.addColorStop(1,'#dda84f')
    c.fillStyle=gold;c.font=(vert?Math.min(174,1260/text.length):Math.min(348,1320/text.length))+'px Brush,STKaiti,serif'
    c.textAlign='center';c.textBaseline='middle';c.shadowColor='#000';c.shadowOffsetX=5;c.shadowOffsetY=7;c.shadowBlur=3
    for(let i=0;i<text.length;i++){
      let f=(i+.5)/text.length
      c.fillText(text[i],vert?w*.5:85+f*(w-170),vert?88+f*(h-166):h*.51)
    }
    if(!vert){c.shadowBlur=0;c.fillStyle='#bc2715';c.fillRect(w-125,h-135,52,55);c.font='42px Brush,serif';c.fillStyle='#ffdc96';c.fillText('月',w-99,h-108)}
  })
  return new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffdb96,emissiveIntensity:.53,roughness:.52})
}
export function brocade(){
  const t=paint(512,512,(c,w,h)=>{
    c.fillStyle='#a52a21';c.fillRect(0,0,w,h)
    for(let x=-1;x<=4;x++)for(let y=-1;y<=4;y++){
      c.save();c.translate(x*128+(y%2)*64,y*128)
      c.strokeStyle='#e598523f';c.lineWidth=2
      for(let i=0;i<8;i++){
        c.rotate(PI/4);c.beginPath();c.moveTo(0,-5);c.bezierCurveTo(20,-28,14,-37,0,-49);c.bezierCurveTo(-14,-37,-20,-28,0,-5);c.stroke()
      }
      c.beginPath();c.arc(0,0,10,0,tau);c.stroke();c.restore()
    }
    for(let j=0;j<512;j+=3){c.fillStyle='#26050618';c.fillRect(0,j,w,1)}
    for(const y of [12,18,490,497]){c.fillStyle='#e79e50';c.fillRect(0,y,w,3)}
  })
  t.wrapS=t.wrapT=T.RepeatWrapping
  return new T.MeshStandardMaterial({map:t,side:T.DoubleSide,roughness:.8})
}
export async function materials(assets){
  const load=new T.TextureLoader(),textures={}
  await Promise.all(Object.entries(assets).filter(([n])=>n.endsWith('.jpg')).map(async([name,data])=>{
    const tex=await load.loadAsync(data)
    tex.wrapT=tex.wrapS=T.RepeatWrapping;tex.anisotropy=6
    if(name.includes('Diffuse'))tex.colorSpace=T.SRGBColorSpace
    textures[name.split('.')[0]]=tex
  }))
  const base=(color,p={})=>new T.MeshStandardMaterial({color,...p})
  const wood=(tint,roughness=.65)=>{
    const mat=base(tint,{map:textures.wood_table_001_Diffuse,normalMap:textures.wood_table_001_nor_gl,roughnessMap:textures.wood_table_001_Rough,roughness})
    mat.normalScale.set(.52,.52)
    return mat
  }
  const plank=base(0xc8a580,{map:textures.wood_floor_deck_Diffuse,normalMap:textures.wood_floor_deck_nor_gl,roughnessMap:textures.wood_floor_deck_Rough,roughness:.76})
  plank.normalScale.set(.36,.36)
  const m={wood:wood(0xffdeab),dark:wood(0x947775,.83),red:wood(0xff6551),black:wood(0x605456),plank,
    plaster:base(0xffdfbf,{map:textures.clay_plaster_Diffuse}),brass:base(0xe5ab58,{metalness:.58,roughness:.36}),bronze:base(0x8b552b,{metalness:.53,roughness:.41}),
    jade:base(0x21605a,{roughness:.42}),ink:base(0x291c1a),rope:base(0x6a3f26),stone:base(0x73716d,{map:textures.clay_plaster_Diffuse}),
    silk:brocade(), paper:new T.MeshStandardMaterial({color:0xffcd84,emissive:0xff9e3d,emissiveIntensity:1.2}),halo:halo()}
  m.paper.emissiveMap=paint(256,512,(c,w,h)=>{
    let g=c.createRadialGradient(w*.44,h*.6,18,w*.5,h*.5,h*.63)
    g.addColorStop(0,'#fffbed');g.addColorStop(.69,'#ebcfa8');g.addColorStop(1,'#b07b5b')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<18000;i++){
      c.fillStyle=rand()<.5?'#2c190a12':'#ffecd030'
      c.fillRect(rand()*w,rand()*h,.63+rand(),rand()*4)
    }
    c.fillStyle='#54260a2e'
    for(let i=0;i<7;i++)c.fillRect(0,h*i/7,w,1.2)
  })
  m.wood.color.multiplyScalar(1.48);m.red.color.multiplyScalar(1.58)
  m.slate=base(0xa4b3bb,{map:textures.slate_Diffuse,normalMap:textures.slate_nor_gl,roughnessMap:textures.slate_Rough,roughness:.5})
  m.slate.normalScale.set(.51,.51)
  m.portraits=textures.Portraits_Diffuse
  m.sky=[textures.SkyDay_Diffuse,textures.SkyDusk_Diffuse,textures.SkyNight_Diffuse]
  for(const t of m.sky){t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=2}
  for(const id of ['Lime','Pantile','Masonry']){
    const mat=m[id]=base(0xffffff,{map:textures[id+'_Diffuse'],normalMap:textures[id+'_nor_gl'],roughnessMap:textures[id+'_Rough'],roughness:.86})
    mat.normalScale.setScalar(id==='Masonry'?.82:.58)
  }
  m.Lime.color.set(0xe2f0ff).multiplyScalar(2.2)
  m.Masonry.color.set(0xb8d1df).multiplyScalar(1.83)
  m.Pantile.color.set(0x99acbf);m.Pantile.side=T.DoubleSide
  return m
}
// The render target contains the scene as seen from below the main floor.
// Only the reflected component is blurred, preserving board grain and seams.
export function lacquer(scene,m,renderer,path){
  const geo=new T.PlaneGeometry(21,18.35)
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6.7,uv.getY(i)*5.85)
  const mirror=new Reflector(geo,{textureWidth:960,textureHeight:600,clipBias:.002,multisample:0})
  mirror.rotation.x=-PI/2;mirror.position.z=1.175;mirror.updateMatrixWorld()
  const floorMat=m.plank.clone()
  floorMat.color.set(0xc8ae9a)
  const floor=new T.Mesh(geo,floorMat);floor.receiveShadow=true
  floor.position.copy(mirror.position);floor.rotation.copy(mirror.rotation)
  const occlusion=paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#fff';c.fillRect(0,0,w,h)
    function shade(x,z,dx,dz,strength){
      c.save();c.translate((x+10.5)*w/21,(z+8)*h/18.35);c.scale(dx*w/21,dz*h/18.35)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(.46,'rgba(0,0,0,'+strength*.8+')');g.addColorStop(1,'#0000')
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    for(const b of path.blocks)if(!b.low)shade(b.x,b.z,b.hx*1.35+.42,b.hz*1.35+.42,.83)
    for(const s of [-1,1])for(let j=0;j<7;j++)shade(3.42*s,.11-j*.86,1.6,1.46,.82)
    for(let i=0;i<4;i++){const g=c.createLinearGradient(0,0,80,0);g.addColorStop(0,'#000c');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,80,w);c.translate(w,0);c.rotate(PI/2)}
  },false)
  const amount={value:1}
  floorMat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{mirrorMap:mirror.material.uniforms.tDiffuse,projectionTex:mirror.material.uniforms.textureMatrix,baked:{value:occlusion},amount})
    shader.vertexShader='varying vec4 vRef; varying vec2 plan; uniform mat4 projectionTex;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRef=projectionTex*vec4(position,1.);plan=uv/vec2(6.7,5.85);')
    shader.fragmentShader='varying vec4 vRef; varying vec2 plan; uniform sampler2D mirrorMap,baked;uniform float amount;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      // A narrow clear topcoat catches the moving shade, while the
      // rougher timber below it stretches bright sources along the grain.
      vec2 grain=texture2D(normalMap,vNormalMapUv).rg-.5;
      float facing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      vec2 c=vRef.xy/vRef.w+grain*vec2(.037,.054);
      float blur=.00088+roughnessFactor*.0073;
      vec3 core=texture2D(mirrorMap,c).rgb;
      vec3 sheen=vec3(0.);
      for(int i=0;i<6;i++){
        float r=float(i)*2.39996;
        vec2 d=vec2(sin(r)*.68,cos(r)*1.52)*blur*sqrt(float(i)+1.)*.59;
        sheen+=texture2D(mirrorMap,c+d).rgb/6.;
      }
      vec3 streak=texture2D(mirrorMap,c+vec2(0.,blur*3.95)).rgb
                 +texture2D(mirrorMap,c-vec2(0.,blur*3.95)).rgb;
      vec3 shine=mix(core,sheen,clamp(.37+roughnessFactor*.69,.36,.94));
      float glint=smoothstep(.68,2.3,max(streak.r,streak.g));
      shine+=streak*.062*glint;
      float varnish=(.125+.365*facing*facing)*(1.31-roughnessFactor)*amount;
      outgoingLight=(outgoingLight*(1.-.25*varnish)+min(shine,vec3(4.))*varnish)*texture2D(baked,plan).r;
      #include <opaque_fragment>`)
  }
  scene.add(floor)
  return (camera,enabled)=>{
    amount.value=enabled?1:0
    if(!enabled)return
    floor.visible=false
    mirror.onBeforeRender(renderer,scene,camera)
    floor.visible=true
  }
}
