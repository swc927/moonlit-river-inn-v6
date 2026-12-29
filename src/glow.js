import * as T from 'three'

// Downsample linear light before applying the display curve. Two radii
// keep the fine lines of the paper screens clear inside the diffuse glow.
export function lanternLight(renderer){
  const rt=()=>new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false})
  const hdr=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,samples:2})
  const small=rt(),medium=rt(),large=rt(),wide=rt()
  const plane=new T.Mesh(new T.PlaneGeometry(2,2)),eye=new T.OrthographicCamera(-1,1,1,-1,0,2)
  plane.frustumCulled=false
  const size=new T.Vector2(),u={image:{value:null},pixel:{value:new T.Vector2()},power:{value:1},nearGlow:{value:medium.texture},farGlow:{value:wide.texture}}
  function fx(fragmentShader){
    return new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform sampler2D image,nearGlow,farGlow;uniform vec2 pixel;uniform float power;varying vec2 coord;\n'+fragmentShader})
  }
  const filter=fx(`
    vec3 readColor(vec2 d){return texture2D(image,coord+d*pixel).rgb;}
    void main(){
      vec3 v=.2*(readColor(vec2(0.))+readColor(vec2(1.,1.))+readColor(vec2(-1.,1.))+readColor(vec2(1.,-1.))+readColor(vec2(-1.,-1.)));
      float lum=max(v.r,max(v.g,v.b));
      gl_FragColor=vec4(min(v,vec3(5.))*mix(1.,smoothstep(.73,2.25,lum),power),1.);
    }`)
  const compose=fx(`
    void main(){
      vec3 a=texture2D(image,coord).rgb;
      vec3 light=texture2D(nearGlow,coord).rgb*.143+texture2D(farGlow,coord).rgb*.182;
      gl_FragColor=vec4(a+light*power,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`)
  function pass(source,target,p,r,mat){
    u.image.value=source.texture;u.power.value=p;u.pixel.value.set(r/source.width,r/source.height)
    plane.material=mat;renderer.setRenderTarget(target);renderer.render(plane,eye)
  }
  return (scene,cam,day)=>{
    renderer.getDrawingBufferSize(size)
    const w=size.x,h=size.y
    hdr.setSize(w,h)
    for(const [layer,k] of [[small,3],[medium,5],[large,10],[wide,17]])layer.setSize(Math.max(1,w/k|0),Math.max(1,h/k|0))
    renderer.setRenderTarget(hdr);renderer.render(scene,cam)
    pass(hdr,small,1,1.1,filter);pass(small,medium,0,1.28,filter)
    pass(medium,large,0,1.45,filter);pass(large,wide,0,1.34,filter)
    pass(hdr,null,1.13-day*.82,0,compose)
  }
}
