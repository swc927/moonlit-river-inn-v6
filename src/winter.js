import * as T from 'three'
import {rand} from './materials.js'

// Distance-softened snow falls at three different speeds. Surface cover uses
// world coordinates so the dusting stays on the roofs and bridge as the eye turns.
export function winter(scene){
  const clock={value:0},amount={value:0},light={value:0}
  const geo=new T.BufferGeometry(),p=[]
  for(let j=0;j<15800;j++)p.push((rand()-.5)*66,rand()*16,(rand()-.5)*26)
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  const flakes=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{clock,light},transparent:true,depthWrite:false,
    vertexShader:`uniform float clock,light;varying float a,heat;
    void main(){
      vec3 p=position;float seed=fract(p.x*12.352+p.z*83.938);
      p.xz=mod(p.xz-cameraPosition.xz+vec2(33.,13.),vec2(66.,26.))+cameraPosition.xz-vec2(33.,13.);
      p.y=mod(p.y-clock*(.64+.89*seed),16.)-.6;
      p.x+=sin(p.z+.825*clock+seed)*.39+sin(.29*clock+p.y*.3)*.84;
      p.z+=.32*cos(.71*clock+seed*8.);
      float d=distance(cameraPosition,p);
      heat=(1.-smoothstep(0.,1.68,abs(abs(p.z)-5.)))*(1.-smoothstep(0.,2.,abs(p.y-2.)));
      a=(.38+seed*.54)*smoothstep(.23,1.31,d)*(1.-smoothstep(12.,31.,d));
      if((abs(p.z)>9.55&&abs(p.z)<22.96&&abs(p.x)<37.95&&p.y<4.)||(abs(p.x)>15.5&&abs(p.x)<37.95&&abs(p.z)>4.9&&abs(p.z)<22.96&&p.y<7.))a=0.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=clamp((22.+seed*16.)/d,1.26,14.);
    }`,
    fragmentShader:`varying float a,heat;void main(){
      float f=length(gl_PointCoord-.5);
      gl_FragColor=vec4(mix(vec3(1.05,1.36,1.68),vec3(2.,1.26,.58),heat),a*(1.-smoothstep(.10,.5,f)));
    }`
  }))
  flakes.frustumCulled=false;scene.add(flakes)
  const deckMaterials=new Set()
  scene.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh||!o.material?.isMeshStandardMaterial||o.material.transparent)return
    if(o.material.emissiveMap||o.material.metalness>.3||o.material.emissive.getHex()!==0)return
    deckMaterials.add(o.material)
  })
  for(const material of deckMaterials){
    const old=material.onBeforeCompile, key=material.customProgramCacheKey()
    material.customProgramCacheKey=()=>key+'-snow'
    material.onBeforeCompile=(s,r)=>{
      old.call(material,s,r);s.uniforms.cover=amount
      s.vertexShader='varying vec3 snowPos;varying float skyFace;\n'+s.vertexShader.replace('#include <project_vertex>',`
        vec4 coverPoint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        coverPoint=instanceMatrix*coverPoint;
        #endif
        snowPos=(modelMatrix*coverPoint).xyz;skyFace=inverseTransformDirection(transformedNormal,viewMatrix).y;
        #include <project_vertex>`)
      s.fragmentShader=`varying vec3 snowPos; varying float skyFace; uniform float cover;
        float grains(vec2 k){vec3 u=fract(k.xyx*.1031);u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);}
        float driftNoise(vec2 q){
          vec2 id=floor(q),f=fract(q);f*=f*(3.-2.*f);
          return mix(mix(grains(id),grains(id+vec2(1.,0.)),f.x),
            mix(grains(id+vec2(0.,1.)),grains(id+1.),f.x),f.y);}
        `+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(cover>.0 && skyFace>.39){
          vec3 k=abs(snowPos);
          vec2 qSnow=snowPos.xz;
          float dust=.5*driftNoise(qSnow*1.36)+.27*driftNoise(qSnow*4.79)+.15*driftNoise(qSnow*14.77)+.08*grains(floor(qSnow*105.));
          bool rail=k.x>2.09&&k.z>4.33&&k.z<4.96&&k.y<.86;
          bool bridge=k.x<2.09&&k.z<6.18&&k.y<2.67;
          bool roof=k.y>3.33&&(k.z>4.85||k.x>15.);
          bool street=k.y<.05&&k.z>4.48&&k.z<9.45;
          float zone=rail||roof?1.:bridge?smoothstep(.38,1.55,k.x+.76*(dust-.44))+.18*dust:
            street?smoothstep(.36,.67,dust+.23*(1.-smoothstep(4.57,6.19,k.z))-.125*(1.-smoothstep(.4,1.97,k.x)))*(1.-smoothstep(8.5,9.45,k.z))*.8:0.;
          float settled=cover*min(1.,zone)*smoothstep(.39,.81,skyFace);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.9,1.)*(.84+.16*dust),settled);
        }`)
    }
  }
  return {flakes,update(t,d,snow){clock.value=t;light.value=d;amount.value=snow?1:0;flakes.visible=snow}}
}
