import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {rand} from './materials.js'

// A reflected camera renders the canal banks, bridge, workshop, lamps and
// traveller. The water surface refracts the lookup at two different scales.
export function rain(scene,m,renderer){
  const time={value:0},day={value:0},strength={value:1}
  const mirror=new Reflector(new T.PlaneGeometry(145,128),{textureWidth:1280,textureHeight:768,multisample:0,clipBias:.001})
  mirror.position.y=-.56;mirror.rotation.x=-Math.PI/2;mirror.updateMatrixWorld()
  const skiff={value:new T.Vector4()},speed={value:0}
  const uniforms={time,day,strength,skiff,speed,ref:mirror.material.uniforms.tDiffuse,matrix:mirror.material.uniforms.textureMatrix}
  const ripples=`
    float hash(vec2 p) {return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    float noise(vec2 p){
      vec2 f=fract(p),i=floor(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    vec2 drops(vec2 p){
      vec2 f=fract(p)-.5,k=floor(p);
      float d=length(f),phase=fract(time*1.36+hash(k));
      float ring=1.-smoothstep(.005,.049,abs(d-.49*phase));
      return f*ring*ring*(1.-phase)*strength;
    }`
  const surface=new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec4 reflected; varying vec3 world; uniform mat4 matrix;
      void main(){reflected=matrix*vec4(position,1.);world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D ref;uniform vec4 skiff;uniform float time,day,strength,speed; varying vec4 reflected; varying vec3 world;
    ${ripples}
    void main(){
      vec2 p=world.xz;
      vec2 v=(cameraPosition.xz-p);
      float x1=noise(p*vec2(2.,8.)+time*vec2(.28,.37));
      float x2=noise(p*vec2(4.3,23.)+time*vec2(-.39,.82));
      float x3=noise(p*vec2(13.,47.)+time*vec2(-.67,1.14));
      vec2 d=drops(p*1.7)+drops((p+.172)*3.1);
      float disturbance=(x1*.5+x2*.28+x3*.22-.5);
      float swell=sin(dot(p,vec2(2.85,1.46))+x2+time*1.08)*.36+sin(dot(p,vec2(-4.3,6.9))+x1-time*1.7)*.21;
      // Resolve the actual hull position and speed in the water plane.
      // Intersecting oblique waves disturb the reflected sky behind the stern.
      vec2 local=p-skiff.xy;
      float aft=1.93-dot(local,skiff.zw);
      float abeam=abs(dot(local,vec2(-skiff.w,skiff.z)));
      float front=abeam-.29-.32*sqrt(max(aft,0.))-.166*aft;
      float train=speed*smoothstep(0.,.68,aft)*(1.-smoothstep(3.,10.,aft));
      float crest=train*exp(-2.7*abs(front))*(sin(front*16.+x2)+.46*sin(front*29.-time*2.8+x3));
      float eddy=train*exp(-1.37*abeam)*sin(aft*8.-time*4.+x2*2.);
      vec2 slope=vec2(.47*(x2-x3)+.27*swell,disturbance+.16*swell)*(.35+.27*strength)+d*.56;
      slope+=vec2(.093,.38)*crest+vec2(.08,.16)*eddy;
      vec3 eye=normalize(cameraPosition-world),normal=normalize(vec3(.16*slope.x,1.,.24*slope.y));
      vec2 uv=reflected.xy/reflected.w+(vec2(.018,.077)*slope+d*.037)*min(1.,9./max(.01,length(v)));
      uv=clamp(uv,.018,.982);
      vec3 reflectedLight=texture2D(ref,uv).rgb*.5+texture2D(ref,uv+vec2(.001,.003)).rgb*.25+texture2D(ref,uv-vec2(.001,.003)).rgb*.25;
      float weight=.284+.63*pow(1.-clamp(dot(eye,normal),0.,1.),2.35);
      float shore=1.-smoothstep(2.2,4.79,abs(p.y));
      float stain=noise(p*.34);
      vec3 water=mix(vec3(.004,.016,.021),vec3(.057,.094,.071),day)*(.56+.38*shore+.17*stain);
      reflectedLight*=mix(vec3(.86,.946,.99),vec3(.61,.715,.632),day);
      // Stretch warm reflected windows along short wavelets, retaining boat silhouettes.
      vec3 bright=vec3(0.);
      for(int i=-3;i<=3;i++){
        vec3 v=texture2D(ref,uv+vec2(disturbance,1.)*float(i)*.004).rgb;
        bright+=max(v-vec3(.49,.36,.18),vec3(0.))*.069;
      }
      vec3 color=mix(water,reflectedLight+bright,weight)+.052*length(d)+vec3(.11,.15,.14)*pow(min(1.,abs(crest)),4.);
      vec3 bounce=reflect(-eye,normal);
      float trail=max(0.,dot(bounce,normalize(vec3(.34,.363,-1.))));
      color+=vec3(.71,.86,1.)*pow(trail,420.)*(1.-day)*(.24+.84*x3);
      color+=vec3(.28,.45,.58)*smoothstep(.29,.53,disturbance)*(.08+.11*day);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  })
  const water=new T.Mesh(mirror.geometry,surface)
  water.position.copy(mirror.position);water.rotation.copy(mirror.rotation);scene.add(water)
  const wet=m.slate.clone()
  const puddle=new Reflector(new T.PlaneGeometry(75,38),{textureWidth:960,textureHeight:568,multisample:0,clipBias:.001})
  puddle.rotation.x=-Math.PI/2;puddle.updateMatrixWorld()
  wet.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{time,strength,ref:puddle.material.uniforms.tDiffuse,matrix:puddle.material.uniforms.textureMatrix})
    s.vertexShader='varying vec4 projectionWet;varying vec2 pavement;uniform mat4 matrix;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npavement=(modelMatrix*vec4(position,1.)).xz;projectionWet=matrix*vec4(pavement.x,-pavement.y,0.,1.);')
    s.fragmentShader='uniform sampler2D ref;uniform float time,strength;varying vec4 projectionWet;varying vec2 pavement;\n'+ripples+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uvWet=projectionWet.xy/projectionWet.w;
      vec2 ripple=drops(pavement*2.56);
      // Stagger long paving stones with irregular eroded bevels.
      vec2 stone=pavement+vec2(.018,.009)*(noise(pavement*53.)-.5);
      float row=floor(stone.y*2.19),grain=hash(vec2(row,14.));
      vec2 slab=vec2(stone.x/(1.29+.79*grain)+grain*6.,stone.y*2.19);
      vec2 edge=.5-abs(fract(slab)-.5);
      float seam=min(edge.x*1.61,edge.y*.46);
      float aa=min(.092,fwidth(seam));
      float joint=1.-smoothstep(.002,.01+aa,seam);
      float lip=1.-smoothstep(.008,.027+aa,seam);
      float shade=hash(floor(slab));
      float pool=smoothstep(.47,.84,noise(pavement*1.13)+.19*noise(pavement*5.12)+.09*shade);
      pool*=.16+strength*.84;
      outgoingLight*=(.83+.32*shade)*(1.-.61*joint-.12*lip);
      vec2 displacement=(texture2D(normalMap,vNormalMapUv).rg-.5)*(.091-.073*pool)+ripple*.04+vec2(.003,.009)*(shade-.5);
      vec3 highlights=texture2D(ref,uvWet+displacement).rgb;
      float fres=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      outgoingLight=outgoingLight*(1.-.21*pool)+min(highlights,vec3(3.4))*
        (.018+.23*pool*fres+.047*pool+.025*strength)*(.38+.62*strength)*(1.-.82*lip)+.015*length(ripple)*pool;
      #include <opaque_fragment>`)
  }
  // The same planar reflection serves flush floorboards in the five shops.
  // Restrict this varnish to the upper face of the boards, leaving walls matte.
  const shine=new T.MeshBasicMaterial({transparent:true,depthWrite:false})
  shine.onBeforeCompile=s=>{
    s.uniforms.ref=puddle.material.uniforms.tDiffuse
    s.uniforms.floorProjection=puddle.material.uniforms.textureMatrix
    s.vertexShader='varying vec4 floorUV;varying vec2 woodP;uniform mat4 floorProjection;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      woodP=(modelMatrix*vec4(position,1.)).xz;floorUV=floorProjection*vec4(woodP.x,-woodP.y,0.,1.);`)
    s.fragmentShader='varying vec4 floorUV;varying vec2 woodP;uniform sampler2D ref;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uvWood=floorUV.xy/floorUV.w;
      vec2 delta=vec2(.002*sin(141.*woodP.x+sin(woodP.y*5.)),.005);
      vec3 glint=texture2D(ref,uvWood+delta).rgb*.45+texture2D(ref,uvWood-delta).rgb*.55;
      outgoingLight=min(glint,vec3(3.5)); diffuseColor.a=.125;
      #include <opaque_fragment>`)
  }
  const banks=[]
  for(const [x,z,w,h] of [[0,-14.2,9.24,7.16],[-8.7,14.56,4.02,6.14],[8.7,14.56,4.02,6.14],[8.7,-14.56,4.02,6.14],[-8.7,-14.56,4.02,6.14]]){
    const varnish=new T.Mesh(new T.PlaneGeometry(w,h),shine)
    varnish.position.set(x,.0106,z);varnish.rotation.x=-Math.PI/2;banks.push(varnish);scene.add(varnish)
  }
  for(const s of [-1,1]){
    const geo=new T.PlaneGeometry(72,14.1)
    const uv=geo.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*22,uv.getY(i)*4.32)
    const bank=new T.Mesh(geo,wet)
    bank.rotation.x=-Math.PI/2;bank.position.z=s*11.65
    bank.receiveShadow=true;scene.add(bank);banks.push(bank)
  }
  const rainGeo=new T.BufferGeometry(),line=[],speeds=[]
  for(let j=0;j<2700;j++){
    const x=(rand()-.5)*44,y=rand()*14,z=(rand()-.5)*27,v=rand()
    line.push(x,y,z,x,y,z);speeds.push(v,0,v,1)
  }
  rainGeo.setAttribute('position',new T.Float32BufferAttribute(line,3));rainGeo.setAttribute('rain',new T.Float32BufferAttribute(speeds,2))
  const rainfall=new T.LineSegments(rainGeo,new T.ShaderMaterial({uniforms:{time,strength,day},transparent:true,depthWrite:false,
    vertexShader:`attribute vec2 rain;uniform float time;varying float opacity;
      void main(){
        vec3 p=position; p.xz=mod(p.xz-cameraPosition.xz+vec2(22.,13.5),vec2(44.,27.))+cameraPosition.xz-vec2(22.,13.5);
        float h=mod(p.y-time*(5.+rain.x*3.),14.)-.65;
        p.y=h+rain.y*(.065+.096*rain.x);p.x+=-.12*p.y+.08*sin(time*2.);
        float dist=length(cameraPosition-p);
        opacity=(.54+.44*rain.x)*smoothstep(.4,2.,dist)*(1.-smoothstep(9.,23.,dist));
        if((abs(p.z)>9.55&&abs(p.z)<22.96&&abs(p.x)<37.95&&p.y<4.)||(abs(p.x)>15.5&&abs(p.x)<37.95&&abs(p.z)>4.9&&abs(p.z)<22.96&&p.y<7.))opacity=0.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`uniform float day;varying float opacity;void main(){gl_FragColor=vec4(.80,.91,.99,opacity*(.25-.052*day));}`
  }))
  rainfall.frustumCulled=false;scene.add(rainfall)
  const frustum=new T.Frustum(),matrix=new T.Matrix4()
  return {
    update(t,d,drizzle,q){
      time.value=t;day.value=d;strength.value=Number(drizzle);rainfall.visible=drizzle
      skiff.value.set(q.p.x,q.p.z,Math.cos(q.theta),-Math.sin(q.theta));speed.value=q.speed
    },
    reflect(cam){
      const visible=rainfall.visible
      rainfall.visible=false
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
      // Keep the two surfaces out of each other's passes.
      water.visible=false;for(const b of banks)b.visible=false
      if(frustum.intersectsObject(water))mirror.onBeforeRender(renderer,scene,cam)
      if(banks.some(b=>frustum.intersectsObject(b)))puddle.onBeforeRender(renderer,scene,cam)
      water.visible=true;for(const b of banks)b.visible=true
      rainfall.visible=visible
    }
  }
}
