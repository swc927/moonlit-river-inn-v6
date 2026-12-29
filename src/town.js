import {masonry,shutterAtlas,ivyAtlas} from './patina.js'
import {waterfront} from './waterfront.js'
// Four waterfront rows. Shop fronts, projecting galleries, horse-head walls,
// ridge ornaments and tile crests are laid out in metres around the canal.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function town(T,scene,m) {
  const pi=Math.PI, signs=[-1,1], {sin,cos}=Math
  let seed=12591
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  const group=new T.Group()
  group.name='烟雨水巷 · canal houses and trades'
  scene.add(group)
  const standard=(color,props={})=>new T.MeshStandardMaterial({color,...props})
  function paint(w,h,draw) {
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    draw(canvas.getContext('2d'),w,h)
    const tex=new T.CanvasTexture(canvas)
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    return tex
  }
  function flecks(c,w,h,n=12000) {
    for(let i=0;i<n;i++){
      c.fillStyle=rnd()>.54?'#f6ddb21c':'#21140820'
      c.fillRect(w*rnd(),h*rnd(),1+3*rnd(),1+rnd()*1.8)
    }
  }
  const roofMap=paint(512,512,(c,w,h)=>{
    // Overlapping rows of charcoal clay tiles, with a raised cap at each seam.
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      const x=64*i,y=64*j
      let g=c.createLinearGradient(x,0,x+64,0)
      ;['#1d2228','#46515a','#51585e','#3c454f','#181b22','#2e333a','#747779','#49535a','#272e31'].forEach((s,k)=>{
        g.addColorStop([0,.18,.35,.54,.68,.74,.81,.88,1][k],s)
      })
      c.fillStyle=g;c.fillRect(x,y,64,64)
      c.fillStyle='rgba(9,7,4,'+rnd()*.3+')';c.fillRect(x,y,64,64)
      c.fillStyle='#080b10b8';c.fillRect(x,y,64,5)
      c.fillStyle='#c6d2dd65';c.fillRect(x,y+60,64,3)
    }
    flecks(c,w,h,24000)
  })
  // Retain the curved barrel cap spacing over a scanned clay surface.
  const clay=m.Pantile.clone()
  clay.onBeforeCompile=s=>{
    s.uniforms.caps={value:roofMap}
    s.fragmentShader='uniform sampler2D caps;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 rib=texture2D(caps,vMapUv).rgb;
      diffuseColor.rgb*=vec3(.42)+rib*8.6;
    `)
  }
  const trim=standard(0x343b3e,{roughness:.78})
  const ink=m.black.clone()
  const wall=masonry(T,m,paint)
  const teal=standard(0x256560),ochre=standard(0xbc813a),cream=standard(0xe6c787)
  const rim=standard(0xa8a9a5,{map:paint(512,64,(c,w,h)=>{
    c.fillStyle='#1b2227';c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++){
      const x=i*64+32
      for(const [r,col] of [[31,'#4f595a'],[27,'#273136'],[24,'#38464b'],[19,'#2e3031']]){
        c.fillStyle=col;c.beginPath();c.arc(x,32,r,0,pi*2);c.fill()
      }
      for(let k=0;k<8;k++){
        c.fillStyle='#576264';c.beginPath();c.arc(x+13*cos(k*pi/4),32+13*sin(k*pi/4),4.4,0,pi*2);c.fill()
      }
    }
    flecks(c,w,h,3100)
  }),side:T.DoubleSide})
  const stone=m.Masonry
  const growth=standard(0xa4b683,{map:ivyAtlas(paint),alphaTest:.5,side:T.DoubleSide,roughness:.85})
  const windows=shutterAtlas(paint)
  const paper=standard(0xb8aba0,{map:windows,emissiveMap:windows,emissive:0xffd2a8,roughness:.53})
  function shutter(x,y,z,w,h,id){
    const col=id%4,band=Math.floor(id/4)
    plane(paper,x,y,z,w,h,col*.25+.001,1-((band+1)*680-2)/2048,.248,676/2048)
  }
  const trades=['春和茶庄','云锦坊','清溪酒肆','兰亭书院','桂香斋','百草堂','听雨茶楼','万福绸庄','竹影茶坊','双桥客栈','沈记绸庄','如意灯坊','西山印坊','望江楼','青莲画坊','兰亭书斋','锦绣坊','万卷书局','杏林药房','醉月轩']
  const shopMap=paint(2048,1280,(c,w,h)=>{
    for(const [i,title] of trades.entries()){
      c.save();c.translate(i%4*512,Math.floor(i/4)*256)
      c.fillStyle=['#351f15','#6f1910','#142b2b','#1e1d22'][i%4];c.fillRect(0,0,512,160)
      c.strokeStyle='#d49a4c';c.lineWidth=4;c.strokeRect(8,7,496,146)
      c.lineWidth=1.5;c.strokeRect(15,14,482,132)
      for(const x of [8,478])for(const y of [7,127])c.strokeRect(x,y,26,26)
      c.font='110px Brush,"Kaiti SC",STKaiti,KaiTi,"Songti SC",serif'
      c.fillStyle='#ffdc8e';c.textAlign='center';c.textBaseline='middle'
      c.fillText(title,256,80,438)
      c.fillStyle=['#9f2717','#c6aa75','#284442','#172438'][i%4];c.fillRect(0,160,512,96)
      c.strokeRect(10,166,492,84)
      c.font='72px Brush,"Kaiti SC",STKaiti,KaiTi,"Songti SC",serif'
      c.fillStyle=i%4===1?'#230e0a':'#ffe2ad'
      // Rotate the glyphs in the atlas only. Upright lettering on both faces.
      for(let j=0;j<title.length;j++){
        c.save();c.translate(45+422*(j+.5)/title.length,208);c.rotate(-pi/2)
        c.fillText(title[j],0,0);c.restore()
      }
      c.restore()
    }
    flecks(c,w,h,30000)
  })
  const placards=standard(0xffffff,{map:shopMap,emissive:0xffdeab,emissiveMap:shopMap})
  const lampMap=paint(512,256,(c,w,h)=>{
    const shade=c.createLinearGradient(0,0,0,h)
    ;['#661005','#db3020','#ff7040','#df3115','#671509'].forEach((s,i)=>shade.addColorStop(i/4,s))
    c.fillStyle=shade;c.fillRect(0,0,w,h)
    c.fillStyle='#6a1c0a61'
    for(let i=0;i<16;i++)c.fillRect(0,i*16,w,2)
    for(let i=0;i<10;i++)c.fillRect(i*w/10,0,3,h)
    c.fillStyle='#ffe194'
    for(const y of [14,21,232,239])c.fillRect(0,y,w,3)
    flecks(c,w,h,4500)
  })
  const lamps=standard(0xd53a19,{map:lampMap,emissiveMap:lampMap,emissive:0xffd392})
  const glow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff681e,map:paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#fff');g.addColorStop(.25,'#fff7');g.addColorStop(.6,'#fff1');g.addColorStop(1,'#fff0')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })})
  const batches=new Map()
  let matrix=new T.Matrix4()
  function local(x,y,z,ry,fn) {
    const old=matrix
    matrix=old.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
    fn();matrix=old
  }
  function put(mat,geo,x,y,z,rx=0,ry=0,rz=0) {
    const a=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
    geo.applyMatrix4(a.premultiply(matrix))
    if(!batches.has(mat))batches.set(mat,[])
    batches.get(mat).push(geo)
  }
  function box(mat,x,y,z,w,h,d,rx=0,rz=0){
    const geo=new T.BoxGeometry(w,h,d)
    if(mat.map){
      const uv=geo.attributes.uv, scale=mat===stone?[.36,.45]:mat===wall?[.29,.27]:[.37,.37]
      for(let j=0;j<uv.count;j++){
        uv.setXY(j,(j<8?d:w)*scale[0]*uv.getX(j)+x*.28,(j>=8&&j<16?d:h)*scale[1]*uv.getY(j)+z*.28)
      }
    }
    put(mat,geo,x,y,z,rx,0,rz)
  }
  const cylinder=(mat,x,y,z,r,h,n=10,top=r)=>put(mat,new T.CylinderGeometry(top,r,h,n),x,y,z)
  function plane(mat,x,y,z,w,h,x0=0,y0=0,dx=1,dy=1,rotated=false){
    const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv
    for(let i=0;i<4;i++){
      const u=uv.getX(i),v=uv.getY(i)
      uv.setXY(i,x0+dx*(rotated?1-v:u),y0+dy*(rotated?u:v))
    }
    put(mat,geo,x,y,z)
  }
  function flush(){
    for(const [mat,list] of batches){
      const mesh=new T.Mesh(mergeGeometries(list),mat)
      mesh.receiveShadow=mat!==glow && mat!==lamps
      mesh.castShadow=mat===wall || mat===clay || mat===trim
      group.add(mesh)
      for(const geo of list)geo.dispose()
    }
    batches.clear()
  }
  // The eaves have a curved cross-section, raised ends and real thickness.
  function roof(width,run,base,rise,projection,sections,curve=.34){
    const tiled=sections>=13
    const ribs=Math.ceil(width/.211)
    const cols=tiled?ribs*3:sections,rows=sections<13?2:3
    const slope=new T.PlaneGeometry(1,1,cols,rows)
    const edge=new T.PlaneGeometry(1,1,cols,1)
    const age=.015*Math.sin(base*8.1+width*4.2)
    function arc(t){return curve*Math.pow(2*Math.abs(t-.5),5)+age*sin(t*9.4)}
    for(const [geo,fascia] of [[slope,false],[edge,true]]){
      const uv=geo.attributes.uv,p=geo.attributes.position
      for(let i=0;i<uv.count;i++){
        const u=uv.getX(i),v=uv.getY(i)
        const k=fascia?0:v
        const col=i%(cols+1)
        const gap=tiled&&col%3===2
        const cap=tiled?(col%3===1?.042:gap?.013:0):0
        const lip=gap?.036:0
        const y=base+rise*(.34*k+.66*k*k)+arc(u)*(1-.48*k)+cap
        p.setXYZ(i,(u-.5)*width,y-(fascia?.145*(1-v):0),projection-run*k+lip*(1-k))
        uv.setXY(i,(u*ribs+(fascia?.16:.47))/8,fascia?v:v*run/1.56)
      }
      geo.computeVertexNormals()
      put(fascia?rim:clay,geo,0,0,0)
    }
    if(sections>=11){
      // Exposed boards under the lip catch the deep shadow of the tile bed.
      const under=new T.PlaneGeometry(1,1,sections,1)
      const p=under.attributes.position,uv=under.attributes.uv
      for(let i=0;i<p.count;i++){
        const u=uv.getX(i),t=1-uv.getY(i)
        p.setXYZ(i,(u-.5)*width,base-.113+arc(u)+.127*t,projection-.03-t*Math.min(run,1.21))
      }
      under.computeVertexNormals()
      put(ink,under,0,0,0)
    }
  }
  function lantern(x,y,z,size) {
    const h=.248*size
    local(x,y,z,0,()=>{
      const p=[[.096,-.26],[.167,-.201],[.202,-.087],[.202,.086],[.167,.204],[.096,.26]]
      put(lamps,new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r*size,y*size)),12),0,0,0)
      for(const s of signs)cylinder(m.brass,0,s*h,0,.111*size,.044,8)
      cylinder(m.red,0,-h-.115,0,.034,.203,6,.016)
      box(ink,0,h+.121,0,.019,.22,.019)
      plane(glow,0,0,.11,1.72*size,1.65*size)
    })
  }
  function sign(id,w) {
    const sw=Math.min(2.35,w*.54), ox=(id%4)*.25, oy=.8-Math.floor(id/4)*.2
    box(m.wood,0,2.65,.173,sw+.11,.69,.17)
    plane(placards,0,2.65,.264,sw,.628,ox+.001,oy+.076,.248,.123)
    const x=(w/2-.33)*(id%2?-1:1)
    box(ink,x,3.03,.34,.074,.075,.68)
    box(m.brass,x,3.03,.673,.084,.089,.063)
    for(const s of signs)local(x+s*.019,2.264,.341,s*pi/2,()=>{
      plane(placards,0,0,0,.532,1.478,ox+.001,oy+.001,.248,.073,true)
    })
    box(m.dark,x,1.51,.341,.059,.054,.606)
  }
  let facade=9
  function row(w,y,h,count,style,z=.092){
    const span=w/count
    const seed=Math.floor(Math.abs(matrix.elements[12]*7+matrix.elements[14]*21+y*17))
    const occupied=(seed+facade)%5!==0
    box(ink,0,y,z-.051,w+.091,h+.1,.098)
    for(let j=0;j<count;j++){
      const x=(j+.5-count*.5)*span
      const pick=rnd()
      const blocked=pick<.12||(j===0&&seed%4===1)
      const start=(style+seed)%3
      const pane=blocked?(pick<.06?10:7):!occupied?3:
        (start+(j%4===1?1:0))%3+4*(seed%3===1&&j===0?2:(seed+Math.floor(j/2))%2)
      shutter(x,y,z+.005,span-.025,h,pane)
      if(j%2===0)box(m.dark,x-span*.5,y,z+.02,.068,h+.09,.074)
    }
    for(const s of signs)box(m.dark,0,y+s*(h/2+.026),z+.022,w+.14,.092,.123)
    if(count>1&&y<6){
      box(ink,0,y-h*.5-.081,z+.081,w+.196,.054,.198)
      if(seed%3===1)box(m.dark,0,y+.146*h,z+.048,w,.033,.041)
    }
  }
  function balcony(w,y,wood){
    box(m.dark,0,y,.35,w,.172,.81)
    box(wood,0,y-.074,.752,w,.079,.096)
    for(const s of signs){
      box(wood,s*(w*.5-.155),y-.387,.39,.135,.143,.96,-.76)
      box(m.dark,s*(w*.5-.155),y+.409,.687,.103,.92,.101)
      box(wood,s*(w*.5-.155),y+.72,.363,.091,.073,.652)
    }
    for(const by of [.151,.634,.755])box(wood,0,y+by,.689,w-.176,.067,.079)
    const n=7
    for(let i=0;i<n;i++){
      const x=(w-.393)*((i+.5)/n-.5)
      box(wood,x,y+.421,.693,.052,.505,.058)
      box(m.dark,x,y+.421,.694,.221,.221,.044,0,pi/4)
      box(m.brass,x,y+.421,.719,.085,.085,.013,0,pi/4)
    }
  }
  // The side elevations are visible from the ends of both quays.
  function gable(depth,top,levels,detailed,stepped){
    if(!stepped){
      // A rendered triangular wall with a pitched tile coping, instead of
      // a staircase showing through the thin edge of the main roof.
      const g=new T.PlaneGeometry(depth,1,8,1)
      const p=g.attributes.position
      for(let j=0;j<9;j++){
        const a=1-Math.abs(j-4)/4
        p.setY(j,top+.325+1.511*(.47*a+.53*a*a));p.setY(j+9,top-.027)
      }
      g.computeVertexNormals()
      put(wall,g,0,0,.055)
      for(const k of signs){
        box(trim,k*depth*.25,top+1.079,.062,Math.hypot(depth*.5,1.51),.143,.176,0,-k*Math.atan(3.02/depth))
      }
    }
    const stages=stepped?[1,.713,.427]:[]
    for(let j=0;j<stages.length;j++){
      const w=depth*stages[j]
      const y=top+(j+1)*1.82/stages.length+(stepped?.344:-.31)
      box(wall,0,(y+top)/2,.013*j+.061,w,y-top,.081)
      if(stepped) {
        box(trim,0,y,.014*j+.052,w+.076,.126,.205)
        box(trim,0,y+.08,.014*j+.052,w+.13,.057,.24)
      }
    }
    if(!detailed)return
    for(let i=0;i<levels;i++){
      const y=1.65+i*2.96
      row(depth*.624,y,1.37,5,i%3,.104)
      roof(depth*.74,.487,y+.838,.247,.491,10,.112)
      for(const side of signs)box(m.dark,side*depth*.448,y,0,.093,2.93,.122)
    }
    for(let i=1;i<levels;i++)box(ink,0,3.16+(i-1)*2.96,.035,depth,.114,.127)
    box(stone,0,.276,.026,depth,.552,.084)
    put(trim,new T.TorusGeometry(.296,.041,5,20),0,top+.645,.182)
    put(m.dark,new T.CircleGeometry(.276,20),0,top+.645,.176)
    for(const s of signs)box(m.wood,0,top+.641,.195,.056,.514,.062,0,s*pi/4)
  }

  function creeper(x,y,z,w,h,variant){
    const i=Math.abs(variant)%4
    plane(growth,x,y-h*.5,z,w,h,i*.25+.002,0,.246,1)
    if(w>.87)local(x+w*.221,y-.017,z+.043,.56,()=>plane(growth,0,-h*.291,0,w*.386,h*.614,((i+1)%4)*.25+.002,.001,.246,.998))
  }
  function balconyLife(w,floor,key){
    const side=key%2?1:-1
    const x=side*(w*.5-.63)
    const h=floor+.08
    for(let j=0;j<2;j++){
      const dx=x-side*j*.367,r=j?.139:.172
      cylinder(j?ink:m.wood,dx,h+.153,.429,r*.682,.314,10,r)
      cylinder(m.dark,dx,h+.296,.429,r*1.04,.052,12)
      for(const s of signs)local(dx,h,.439,s*.78,()=>creeper(0,.304,.015,.51,.46,j+key))
    }
    creeper(x-side*.142,floor+.782,.767,.751+Math.abs(sin(key))*.49,.91+cos(key)*.47,key)
    if(key%3===1){
      const rail=-side*.65
      box(ink,rail,floor+.798,.721,1.231,.041,.073)
      box(teal,rail,floor+.382,.811,.811,.887,.035,-.052)
      for(const j of [0,1])box(cream,rail,floor+.02+j*.037,.852,.809,.012,.018)
    }
  }
  function market(id,w){
    const textiles=[teal,cream,m.red,ochre,m.jade]
    const width=w-.78,cloth=textiles[(id+2)%5]
    // Covered counter, bolts of cloth and sealed jars of wine or tea.
    box(m.dark,0,.55,.298,width,.74,.363)
    box(m.wood,0,.921,.307,width+.091,.074,.453)
    box(m.brass,0,.883,.495,width,.017,.009)
    for(let j=0;j<5;j++){
      const x=(j-2)*width/5
      box(m.wood,x,.541,.49,width/5-.059,.543,.034)
      box(m.dark,x,.541,.509,width/5-.166,.431,.031)
      box(m.brass,x,.541,.533,.082,.082,.018,0,pi/4)
      const count=2+(id+j)%3
      if([1,4,10,16,17].includes(id)){
        for(let k=0;k<count;k++){
          box(textiles[(j*3+k)%5],x,.998+k*.081,.326,width/5-.093,.078,.265)
          box(cream,x,.998+k*.081,.463,.081,.075,.012)
        }
      }else for(let k=0;k<2;k++){
        const dx=x+(k-.5)*width/10,h=.237+.147*rnd()
        cylinder(k?m.jade:m.wood,dx,.957+h*.5,.322,.115,h,10,.13)
        cylinder(k?m.jade:m.wood,dx,.997+h,.322,.131,.093,10,.075)
        cylinder(m.red,dx,1.066+h,.322,.088,.064)
        cylinder(m.brass,dx,1.064+h,.322,.091,.008)
        box(cream,dx,.951+h*.53,.457,.102,.102,.009,0,pi/4)
      }
    }
    box(cloth,0,2.195,.393,width,.044,.554,.315)
    for(let j=0;j<13;j++){
      const x=(j-6)*width/13
      box(cloth,x,2.037,.643,width/13-.012,.184,.024)
      box(cream,x,1.968,.658,width/13-.012,.011,.012)
      box(ochre,x,2.025,.661,.053,.053,.01,0,pi/4)
    }
  }

  function shop(id,w,d,levels,near,side,detail){
    facade=id
    const timber=[m.dark,m.red,ink,m.wood,m.dark][id%5]
    const top=3.46+(levels-1)*2.96+(id%5===0?0:.18*sin(id*2.93))
    const wing=id%3!==0
    const open=id%5===0
    if(open){
      // Only the upper storey is solid. Separate ground-floor rooms and
      // collision surfaces are assembled in shops.js.
      box(wall,0,(top+3.054)/2,-d*.5-.11,w,top-3.043,d)
    }else{
      box(wall,0,top/2,-d*.5-.11,w,top+.01,d)
      box(stone,0,.252,-.026,w,.504,.23)
      box(stone,0,.072,.183,w+.032,.141,.511)
      box(trim,0,.147,.184,w+.047,.052,.531)
    }
    for(const s of signs) {
      const x=s*(w/2-.158)
      box(timber,x,top/2,.031,.177,top,.181)
      box(stone,x,.23,.032,.244,.447,.258)
      for(let j=0;j<levels;j++){
        const y=3.119+j*2.96
        box(m.dark,x,y-.383,.345,.127,.116,.89,-.68)
        box(timber,x,y-.121,.31,.292,.146,.694)
        box(m.wood,x,y-.199,.221,.258,.081,.497)
      }
      local(s*(w/2-.01),0,-d*.5-.11,s*pi/2,()=>gable(d,top,levels,detail&&s===side,wing))
    }
    // Recessed lower doors and glazed paper shutters.
    if(open){
      for(const s of signs) {
        const x=s*1.80
        box(m.dark,x,1.20,-.026,.727,2.42,.162)
        box(m.wood,x,.392,.061,.618,.64,.068)
        box(timber,x,.391,.102,.501,.515,.036)
        box(m.brass,x,.391,.126,.128,.128,.019,0,pi/4)
        local(x,0,0,0,()=>row(.548,1.544,1.517,1,id%3))
        box(m.dark,s*1.48,1.24,.081,.102,2.48,.156)
        for(const y of [.118,.183,2.276])box(m.brass,s*1.48,y,.081,.112,.026,.174)
      }
      // A rolled bamboo screen hangs above the opening. Tie loops, slats
      // and ring pulls stay clear of the original accessible shop width.
      put(m.wood,new T.CylinderGeometry(.061,.061,2.844,12),0,2.297,.168,0,0,pi/2)
      for(let i=0;i<6;i++){
        const a=i*pi/5
        box(i%2?m.wood:m.dark,0,2.297+.058*cos(a),.17+.058*sin(a),2.872,.016,.015)
      }
      for(const s of signs){
        for(const d of [.766,1.212])put(m.rope,new T.TorusGeometry(.069,.009,4,11),s*d,2.297,.169,0,pi/2)
        for(const h of [.363,1.962]){
          box(m.bronze,s*1.60,h,.168,.283,.061,.023)
          for(const x of [1.512,1.682])put(m.brass,new T.SphereGeometry(.016,6,4),s*x,h,.187)
        }
        box(m.bronze,s*1.502,1.076,.161,.121,.169,.04)
        put(m.brass,new T.TorusGeometry(.071,.01,5,16),s*1.503,1.027,.205)
        put(m.brass,new T.SphereGeometry(.023,8,5),s*1.502,1.094,.212)
      }
      box(timber,0,2.392,.062,w,.076,.21)
      box(timber,0,3.055,.062,w,.104,.21)
    }else{
    const full=w-.57, dw=Math.min(1.36,full*.41)
    for (const s of signs) {
      const x=s*(dw*.5+(full-dw)*.25)
      const bay=(full-dw)*.5
      box(timber,x,.473,.056,bay,.548,.104)
      box(m.dark,x,.475,.121,bay-.121,.406,.039)
      box(m.wood,x,.475,.147,bay-.203,.314,.021)
      local(x,0,0,0,()=>row(bay-.085,1.526,1.5,bay>1.58?3:2,id%3))
      box(m.dark,s*(dw*.5+.008),1.236,.102,.112,2.2,.115)
      box(timber,s*dw*.246,1.245,.046,dw*.48,2.16,.123)
      box(m.wood,s*dw*.246,.565,.127,dw*.407,.68,.05)
      box(m.dark,s*dw*.246,.571,.155,dw*.344,.565,.016)
      shutter(s*dw*.245,1.602,.121,dw*.401,1.279,(id+1)%8)
      put(m.brass,new T.TorusGeometry(.057,.009,4,10),s*.088,1.011,.168)
    }
    if([1,2,4,8,13,16,17,19].includes(id))market(id,w)
    for(const y of [.189,2.32,3.055])box(timber,0,y,.062,w,.104,.21)
    }
    box(m.dark,0,2.689,.01,w-.16,.644,.194)
    sign(id,w)
    for(const s of signs) {
      const num=id%2?-1:1
      const x=open?s*1.709:(w*.5-(s===num?.713:.402))*s
      if(open||id%3||s===num)lantern(x,2.488,.513,near?1:1.07)
      if(!open&&id%4===3&&s===num)lantern(x-s*.469,2.314,.549,.78)
    }
    for(let j=1;j<levels;j++){
      const floor=3.25+(j-1)*2.96
      const glazed=(j===1 && id%3!==0)||j===2
      box(timber,0,floor,.021,w,.223,.234)
      row(w*(glazed?.841:.601),floor+1.363,glazed?1.904:1.44,glazed?7:4,(id+j)%3)
      for(const s of signs)box(ink,s*(w*.5-.215),floor+1.452,.039,.102,2.87,.144)
      if(glazed){
        balcony(w-.24,floor,timber)
        if((id+j)%4!==1)balconyLife(w-.24,floor,id+j)
      }
      else box(m.wood,0,floor+.572,.069,w*.79,.147,.209)
      roof(w+.119,1.117,floor-.24,.515,1.081,14,.218)
      if(j===1&&id%4===1)for(const s of signs)lantern(s*(w*.5-.465),floor+2.12,.445,.911)
    }
    // Exposed rafters and the deep fascia beneath the main tiled roof.
    box(m.dark,0,top-.13,.013,w,.216,.232)
    for(let i=0;i<14;i++){
      const x=(i/13-.5)*(w-.176), lift=.319*Math.pow(2*x/w,6)
      box(timber,x,top-.081+lift,.321,.086,.093,.849,.243)
      box(m.wood,x,top-.179+lift,.723,.083,.083,.061)
    }
    if(!near&&id%2===0)creeper(w*.414,top-.05,.187,1.14,1.65,id)
    const span=d/2+1
    roof(w+.159,span,top-.059,1.733,.89,18,.286+.116*sin(id*1.82))
    local(0,0,-d-.22,pi,()=>roof(w+.159,span,top-.059,1.733,.89,10,.368))
    const ridgeZ=-d*.5-.11
    box(trim,0,top+1.72,ridgeZ,w+.067,.217,.228)
    for(const s of signs) {
      box(trim,s*(w*.5-.174),top+1.847,ridgeZ,.443,.163,.227,0,.405*s)
      box(trim,s*(w*.5-.042),top+1.955,ridgeZ,.138,.235,.189)
      cylinder(m.brass,s*(w*.5-.042),top+2.097,ridgeZ,.068,.109,6,.019)
    }
  }
  // Upper rooflines behind the lower shop fronts keep long views populated.
  function beyond(x,z,angle,w,h){
    local(x,0,z,angle,()=>{
      box(wall,0,h*.5,-2,w,h,4)
      box(ink,0,h-.224,0,w,.232,.213)
      row(w*.881,h-1.336,1.322,7,Math.floor(rnd()*3))
      for(const s of signs)box(m.dark,s*(w*.5-.253),h-.956,0,.206,2.151,.248)
      roof(w+.29,2.76,h,1.429,.76,9,.374)
      local(0,0,-4,pi,()=>roof(w+.29,2.76,h,1.429,.76,7,.374))
      box(trim,0,h+1.498,-2,w+.272,.219,.226)
    })
  }
  function tower(){
    local(-24.2,0,-13.34,0,()=>{
      cylinder(stone,0,2.63,0,3.4,5.26,8,2.78)
      for(let j=0;j<6;j++){
        const y=5.26+j*1.921, r=3.16-j*.282
        cylinder(m.dark,0,y+.033,0,r*.89,.246,8)
        cylinder(m.brass,0,y+.14,0,r*.878,.048,8)
        cylinder(m.red,0,y+.74,0,r*.615,1.321,8)
        for(let i=0;i<8;i++){
          const a=pi*i/4
          local(r*.593*sin(a),y+.775,r*.593*cos(a),a,()=>{
            box(m.red,0,0,0,.156,1.313,.228)
            box(m.brass,0,.454,0,.201,.106,.265)
          })
          const q=a+pi/8
          local(r*.579*sin(q),y+.734,r*.579*cos(q),q,()=>{
            shutter(0,0,0,r*.378,1.044,0)
          })
          if(j%2===0)lantern(.933*r*sin(a),y+1.031,.933*r*cos(a),.73)
        }
        for(const [a,b,h,lo,mat] of [[1,.99,.086,0,m.brass],[1,.674,.192,.085,clay],[.675,.364,.478,.277,clay]]){
          const roof=new T.CylinderGeometry(b*r,a*r,h,40,1,true)
          const p=roof.attributes.position
          for(let i=0;i<p.count;i++){
            const x=p.getX(i),z=p.getZ(i),q=Math.atan2(x,z)
            const v=Math.pow(.5+.5*cos(8*q),2)
            const lift=v*Math.max(0,(Math.hypot(x,z)/r-.658)*.938)
            p.setXYZ(i,x*(.928+.072*v),p.getY(i)+lift,z*(.928+.072*v))
            roof.attributes.uv.setX(i,roof.attributes.uv.getX(i)*8)
          }
          roof.computeVertexNormals()
          put(mat,roof,0,y+1.262+lo+h/2,0)
        }
      }
      cylinder(trim,0,17.38,0,.801,1.208,8,.167)
      cylinder(m.brass,0,18.85,0,.137,2.09,10,.013)
      for(let i=0;i<5;i++)cylinder(m.brass,0,17.96+i*.218,0,.326-i*.042,.115)
    })
  }
  let id=0
  for(const east of signs){
    for(const bank of signs){
      const yaw=bank<0?0:pi
      const side=east*bank
      const breaks=east===bank?[6.3755,11.0245,16.04,21.25,26.08,32.15]:[6.3755,11.0245,16.04,22.03,26.92,32.15]
      for(let k=0;k<5;k++){
        const width=breaks[k+1]-breaks[k]-.249
        const x=east*(breaks[k+1]+breaks[k])/2
        const z=(k===0?11.43:k===1?11.432+rnd()*.122:5.606+rnd()*.534)*bank
        const levels=[2,2,2,1,3,2,1,2,2,3,2,3,2,1,2,1,2,2,3,2][id]
        local(x,0,z,yaw,()=>shop(id,width,k===0?6.26:5.413+rnd()*.633,levels,k<2,side,k===0||k===2))
        beyond(x,bank*(k<2?18.39:13.458),yaw,width,7.117+rnd()*4.12)
        ++id
      }

    }
    if(east<0)tower()
    flush()
  }
  waterfront(T,m,{creeper,balconyLife,put,plane,paint,standard,local,box,row,roof,balcony,sign,lantern,beyond,flush,wall,trim,ink,stone,rnd,cylinder})
  return (time,daylight)=>{
    const night=1-daylight
    paper.emissiveIntensity=.046+night*.92
    lamps.emissiveIntensity=(1.09+1.62*night)*(1+.022*sin(time*3.8))
    placards.emissiveIntensity=.137+.396*night
    glow.opacity=.105+.54*night
  }
}
