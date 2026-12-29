import {wares} from './wares.js'
// Enterable shops. The street is local z=0, the rear is at z=-6.37.
// Each room is culled separately. Small props share vertex-coloured batches
// and a painted atlas of lettering, textiles and underglaze ornament.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function shops(T,scene,m,block){
  const pi=Math.PI,tau=2*pi,{sin,cos}=Math,V=T.Vector3,sides=[-1,1]
  let seed=31921
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const texts=[
    '人参','当归','黄芪','陈皮','茯苓','白芷','甘草','山楂','荆芥','川芎','薄荷','紫苏','桔梗','桂枝','杏仁','百合',
    '麦冬','黄连','连翘','木香','苍术','天麻','山药','杜仲','红花','丹参','菊花','枸杞','石斛','白术','丁香','肉桂',
    '龙井','碧螺春','白牡丹','铁观音','大红袍','毛峰','祁红','普洱','岩茶','寿眉','白毫','银针','红茶','茉莉','乌龙','春芽',
    '诗经','山海经','唐诗选','论语','千字文','初学记','水经注','兰亭序','古文观止','文心雕龙','史记','楚辞','庄子','墨子','孟子','唐诗三百首'
  ]
  const ink='#211912',silks=['#154e51','#af3229','#84603a','#304666','#dfa05d','#692339','#789689','#c0a27a']
  const paper=['#f2d7a4','#eed2a1','#e9be82','#f8edd1']
  const colors=[0x1f655e,0x872024,0x345974,0x562c26]
  const shade=[0x143c38,0x59160e,0x572443,0x183554]
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=2048
  const c=canvas.getContext('2d')
  const font='Brush,"Kaiti SC",STKaiti,KaiTi,"Songti SC",serif'
  function tile(i,fn){
    c.save();c.translate((i%8)*256,Math.floor(i/8)*128)
    c.beginPath();c.rect(0,0,256,128);c.clip()
    c.textAlign='center';c.textBaseline='middle';fn();c.restore()
  }
  function base(bg,line){
    c.fillStyle=bg;c.fillRect(0,0,256,128);c.strokeStyle=line;c.lineWidth=4;c.strokeRect(9,8,238,112)
    c.lineWidth=2;c.strokeRect(15,14,226,100)
  }
  function flower(x,y,r,color){
    c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=color
    for(let i=0;i<8;i++){
      c.rotate(pi/4);c.beginPath();c.ellipse(0,.52,.241,.51,0,0,tau);c.fill()
    }
    c.fillStyle='#ecb356';c.beginPath();c.arc(0,0,.18,0,tau);c.fill();c.restore()
  }
  for(let i=0;i<64;i++)tile(i,()=>{
    base(paper[i%4],i<32?'#85522c':'#a52717')
    c.fillStyle=ink;c.font='83px '+font;c.fillText(texts[i],127,64,204)
  })
  for(let i=0;i<4;i++){
    tile(64+i,()=>{
      base(silks[[0,1,5,3][i]],'#e5c477')
      c.fillStyle='#ffe1a4';c.font='68px '+font
      c.fillText(['春和茶庄','百草堂','沈记绸庄','兰亭书斋'][i],128,65,217)
    })
    tile(68+i,()=>{
      base('#eee2bc','#a07c40')
      c.fillStyle='#1c1510';c.font='53px '+font
      c.fillText(['清心','仁心','织锦','墨香'][i],112,62)
      c.fillStyle='#b43d26';c.fillRect(178,63,28,31)
      c.fillStyle='#ffebbd';c.font='22px '+font;c.fillText('印',192,78)
    })
    tile(84+i,()=>{
      const line=['#21548e','#225e3b','#a12b18','#79522d'][i]
      c.fillStyle=['#f3f1e2','#c3dcc2','#eee2cb','#e5b679'][i];c.fillRect(0,0,256,128)
      c.fillStyle=line
      for(const k of [10,17,111,118])c.fillRect(0,k,256,4)
      for(let k=0;k<4;k++)flower(k*64+32,64,29,line)
    })
  }
  for(let i=0;i<8;i++)tile(72+i,()=>{
    c.fillStyle=silks[i];c.fillRect(0,0,256,128)
    for(let j=-1;j<5;j++)for(let k=-1;k<3;k++){
      const x=j*64+(k%2)*32,y=k*64
      c.strokeStyle='#ffe79967';c.lineWidth=2;c.beginPath();c.arc(x,y,31,0,tau);c.stroke()
      flower(x,y,18,'#ffd58a8f')
    }
    for(let y=0;y<128;y+=3){c.fillStyle='#ffe8b21b';c.fillRect(0,y,256,1)}
  })
  for(let i=0;i<4;i++)tile(88+i,()=>{
    base(i===2?'#153e4b':'#e9d4ae','#b98b51')
    if(i===3){
      c.fillStyle='#ab3722';c.beginPath();c.arc(181,34,14,0,tau);c.fill()
      for(let k=0;k<3;k++){
        c.fillStyle=['#b2ad90','#7f886f','#444d47'][k]
        c.beginPath();c.moveTo(0,128)
        for(let j=0;j<260;j+=2)c.lineTo(j,65+19*k+13*sin(j*.054+k)+9*sin(j*.096+k)+rnd()*6)
        c.lineTo(256,128);c.fill()
      }
      c.fillStyle='#34211a';c.font='21px '+font
      ;[...'山水'].forEach((a,j)=>c.fillText(a,35,27+j*24));return
    }
    if(i===1){
      for(let j=0;j<7;j++){
        const a=(j-3)*.4
        c.strokeStyle='#444832';c.lineWidth=2;c.beginPath();c.moveTo(126,116);c.quadraticCurveTo(132,66,126+91*sin(a),59-41*cos(a));c.stroke()
        for(let n=0;n<4;n++){
          c.fillStyle=n%2?'#355842':'#738347'
          c.beginPath();c.ellipse(126+(76-12*n)*sin(a),59-37*cos(a)+n*11,17,4.5,a+(n%2?-.74:.42),0,tau);c.fill()
        }
      }
      c.fillStyle='#9e3228';c.font='20px '+font;c.fillText('草',221,28);c.fillText('本',221,52);return
    }
    c.strokeStyle=i===2?'#c4a075':'#302214';c.lineWidth=3;c.beginPath();c.moveTo(19,104)
    c.quadraticCurveTo(116,73,162,20);c.moveTo(65,83);c.quadraticCurveTo(92,50,49,26)
    c.moveTo(95,66);c.quadraticCurveTo(156,86,201,48);c.stroke()
    for(const [x,y] of [[62,31],[81,56],[105,72],[121,52],[148,31],[156,72],[188,58]]){
      flower(x,y,8+rnd()*10,i===2?'#e98576':'#ac332e')
    }
    c.fillStyle=i===2?'#e9bb85':'#201b14';c.font='22px '+font
    c.fillText('梅',222,32);c.fillText('香',222,55);c.fillStyle='#b41c12';c.fillRect(215,72,12,14)
  })
  for(let i=0;i<2;i++)tile(92+i,()=>{
    c.fillStyle='#f7dda8';c.fillRect(0,0,256,128)
    c.fillStyle='#27251b';c.font='17px '+font
    const lines=['永和九年','岁在癸丑','暮春之初','会于会稽','山阴之兰','亭修禊事','也群贤毕','至少长咸','集此地有','崇山峻岭']
    lines.forEach((t,k)=>[...t].forEach((v,j)=>c.fillText(v,229-k*21,18+24*j)))
    c.fillStyle='#ad2819';c.fillRect(12,95,15,18)
  })
  // Vertical folded-book slips. Orient the characters before mapping the
  // landscape-format atlas cells to the narrow thread-bound spines.
  for(let i=0;i<16;i++)tile(96+i,()=>{
    c.fillStyle='#dec48f';c.fillRect(0,0,256,128)
    const title=texts[48+i]
    c.fillStyle='#36220c';c.font='55px '+font
    for(let j=0;j<title.length;j++){
      c.save();c.translate(10+(j+.5)*236/title.length,64);c.rotate(-pi/2)
      c.fillText(title[j],0,0,100); c.restore()
    }
  })
  // Two ink studies above the tea and herb tables.
  for(let i=0;i<2;i++)tile(112+i,()=>{
    base('#eee1bb','#844d28')
    c.translate(128,64);c.scale(2,1);c.rotate(-pi/2)
    for(let k=0;k<4;k++){
      c.save();c.translate(-36+k*19,65);c.rotate((k-1)*.19)
      for(let j=0;j<5;j++){
        c.fillStyle=i?'#94612d':'#364e38'
        c.fillRect(-1,-26,2,25);c.translate(0,-26)
        for(const side of sides){
          c.save();c.scale(side,1);c.rotate(rnd()*.6-.3)
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(8,-9,14,-11);c.quadraticCurveTo(10,-3,0,0);c.fill()
          if(i&&j>1)flower(14,-10,3,'#9f3120')
          c.restore()
        }
      }
      c.restore()
    }
    c.fillStyle='#33200a';c.font='12px '+font;c.fillText(i?'本草':'清风',-32,-42)
    c.fillStyle='#ac2922';c.fillRect(-36,-36,6,7)
  })
  // Four larger, tightly woven runners use the final two atlas rows.
  for(let i=0;i<4;i++){
    c.save()
    c.translate(i*512,1792)
    c.beginPath();c.rect(0,0,512,256);c.clip()
    c.fillStyle=silks[[0,1,5,3][i]];c.fillRect(0,0,512,256)
    c.strokeStyle='#bb965f'
    for(const inset of [8,12,31,34]){
      c.lineWidth=inset%2?1:3
      c.strokeRect(inset,inset,512-2*inset,256-2*inset)
    }
    for(let k=0;k<25;k++){
      const x=k*19.5+22
      for(const y of [22,234])flower(x,y,7,'#dab57a')
      if(k<10)for(const v of [22,490])flower(v,40+k*19.5,7,'#dab57a')
    }
    for(let k=-2;k<=2;k++){
      c.save();c.translate(256+84*k,128);c.scale(.89,1.05)
      c.strokeStyle='#dfa758';c.lineWidth=2
      for(let j=0;j<8;j++){
        c.rotate(pi/4);c.beginPath();c.moveTo(0,-9)
        c.bezierCurveTo(23,-21,14,-47,0,-66)
        c.bezierCurveTo(-14,-47,-23,-21,0,-9);c.stroke()
      }
      flower(0,0,26,'#b2804a');flower(0,0,16,'#e1c080')
      c.restore()
    }
    for(let k=0;k<128;k++){
      c.fillStyle='#20150d22';c.fillRect(0,k*2,512,1)
      c.fillStyle='#edd8bc0f';c.fillRect(k*4,0,1,256)
    }
    c.restore()
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  const print=new T.MeshStandardMaterial({map:texture,roughness:.52,emissive:0xffe2bd,emissiveMap:texture,emissiveIntensity:.17})
  const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.71})
  const gloss=new T.MeshStandardMaterial({vertexColors:true,roughness:.217})
  const light=new T.MeshStandardMaterial({color:0xffc67c,emissive:0xff9942,emissiveIntensity:1.3})
  const wall=m.plaster.clone();wall.color.set(0xfff6db).multiplyScalar(1.9)
  const dark=m.dark,wood=m.wood,metal=m.brass
  const black=0x1e1814,tan=0xd2a268,ivory=0xedd5aa,red=0x992d1c,jade=0x477c66
  const ceramic=n=>[gloss,n]
  let pose,room,which,deep
  const batches=new Map(),tints=new Map(),plume=[]
  function at(x,y,z,a,fn){
    const prev=pose
    pose=prev.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x,y,z))
    fn();pose=prev
  }
  function put(mat,geo,x,y,z,rx=0,ry=0,rz=0){
    if(typeof mat==='number')mat=[matte,mat]
    if(Array.isArray(mat)){
      const color=mat[1];mat=mat[0]
      if(!tints.has(color))tints.set(color,new T.Color(color))
      const rgb=new Float32Array(geo.attributes.position.count*3),tint=tints.get(color)
      for(let j=0;j<rgb.length;j+=3)tint.toArray(rgb,j)
      geo.setAttribute('color',new T.BufferAttribute(rgb,3))
    }
    if(!batches.has(mat))batches.set(mat,[])
    geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z).premultiply(pose))
    batches.get(mat).push(geo)
  }
  function mark(geo,id,vertical=false){
    const uv=geo.attributes.uv
    for(let j=0;j<uv.count;j++){
      const u=uv.getX(j),v=uv.getY(j)
      uv.setXY(j,(256*(id%8)+4+248*(vertical?1-v:u))/2048,1-(128*Math.floor(id/8)+3+122*(vertical?1-u:1-v))/2048)
    }
    return geo
  }
  function box(mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const geo=new T.BoxGeometry(w,h,d)
    if(mat.map){
      const uv=geo.attributes.uv
      for(let j=0;j<uv.count;j++)uv.setXY(j,(j<8?d:w)*uv.getX(j)*.65+x,(j<16&&j>=8?d:h)*uv.getY(j)*.65+z)
    }
    put(mat,geo,x,y,z,rx,ry,rz)
  }
  const panel=(id,x,y,z,w,h,rx=0,ry=0,rz=0)=>put(print,mark(new T.PlaneGeometry(w,h),id),x,y,z,rx,ry,rz)
  const cylinder=(mat,x,y,z,r,h,n=10,rt=r)=>put(mat,new T.CylinderGeometry(rt,r,h,n),x,y,z)
  const disc=(mat,x,y,z,r)=>put(mat,new T.CircleGeometry(r,18),x,y,z,-pi/2)
  function rod(mat,a,b,r,n=7,tip=r){
    const p=new V(...a),q=new V(...b),d=q.clone().sub(p)
    const geo=new T.CylinderGeometry(tip,r,d.length(),n)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()))
    put(mat,geo,...p.lerp(q,.5))
  }
  function curve(mat,pts,r,n=10){
    const path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)))
    put(mat,new T.TubeGeometry(path,n,r,5),0,0,0)
  }
  function vessel(x,y,z,r,h,id){
    const shape=[[.62,0],[.62,.09],[.91,.18],[1,.52],[.96,.71],[.62,.85],[.56,.89],[.567,.97],[.634,1]]
    const lathe=new T.LatheGeometry(shape.map(([u,v])=>new T.Vector2(r*u,h*v)),14)
    put(print,mark(lathe,84+(id%4)),x,y,z)
    disc(black,x,y+h,z,r*.542)
  }
  function contact(x,z,hx,hz,height){
    const p=new V(x,0,z).applyMatrix4(pose)
    const e=pose.elements
    block(p.x,p.z,Math.abs(e[0])*hx+Math.abs(e[8])*hz,Math.abs(e[2])*hx+Math.abs(e[10])*hz,height)
  }
  function flush(){
    for(const [mat,geos] of batches){
      const mesh=new T.Mesh(mergeGeometries(geos),mat)
      mesh.receiveShadow=mat!==light
      room.add(mesh)
    }
    batches.clear()
  }

  function shell(){
    // Floors and entry are flush with the street. Lattice shutters stay fixed
    // to each side so neither the walking body nor its camera hits a sill.
    for(let i=0;i<22;i++)box(wood,(i-10.5)*.2,-.032,-3.195,.199,.075,6.36)
    box(deep,0,.009,-.087,4.245,.012,.141)
    const rug=new T.PlaneGeometry(3.018,1.743),uv=rug.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(which*512+4+504*uv.getX(i))/2048,(4+248*uv.getY(i))/2048)
    put(print,rug,0,.013,-2.093,-pi/2,pi/2)
    box(wall,0,1.535,-6.298,4.4,3.07,.144)
    box(dark,0,3.031,-3.18,4.4,.112,6.364)
    for(const s of sides){
      box(wall,2.131*s,1.53,-3.183,.138,3.067,6.367)
      contact(2.13*s,-3.18,.071,3.18,3.1)
      contact(1.81*s,0,.382,.176,3.1)
      box(dark,1.806*s,1.27,-.119,.692,2.507,.074)
      panel(72+which,1.801*s,1.284,-.159,.538,1.887,0,pi)
      for(const z of [-.291,-2.344,-4.33,-6.094]){
        box(dark,s*2,1.492,z,.14,2.978,.155)
        box(wood,s*1.932,2.728,z,.219,.294,.207)
        box(metal,s*1.917,2.601,z,.241,.024,.227)
      }
      box(dark,s*2.029,.389,-3.137,.078,.785,6.15)
      box(wood,s*2.009,.821,-3.137,.147,.094,6.15)
      box(deep,s*2.019,2.387,-3.137,.089,.188,6.15)
      box(metal,s*1.968,2.457,-3.137,.015,.016,6.15)
    }
    contact(0,-6.30,2.2,.082,3.15)
    for(let j=0;j<10;j++)box(wood,(j-4.5)*.409,2.93,-3.19,.084,.096,6.35)
    for(const z of [-.271,-2.344,-4.33,-6.094]){
      box(wood,0,2.785,z,4.21,.208,.174)
      box(metal,0,2.719,z+.09,4.105,.019,.008)
      for(const s of sides){
        box(dark,s*1.714,2.597,z,.663,.12,.181,0,0,-s*.583)
        box(deep,s*1.744,2.652,z+.1,.387,.12,.051)
      }
    }
    for(const s of sides){
      lamp(s*1.317,-.972)
      lamp(s*1.222,-4.337)
    }
    box(dark,0,2.537,-5.965,2.049,.552,.127)
    panel(64+which,0,2.538,-5.889,1.917,.479)
    // A hanging seal over the street can also be seen when walking back out.
    box(dark,0,2.598,-.097,4.061,.461,.127)
    panel(68+which,0,2.571,-.172,1.155,.399,0,pi)
    if(which<2){
      const z=which===0?-1.317:-2.82
      panel(72+which,1.969,1.586,z,.776,1.467,0,-pi/2)
      put(print,mark(new T.PlaneGeometry(.638,1.189),112+which,true),1.957,1.586,z,0,-pi/2)
      for(const y of [.854,2.317])rod(dark,[1.946,y,z-.439],[1.946,y,z+.439],.028)
    }
  }
  function lamp(x,z){
    const y=2.392
    cylinder(dark,x,2.707,z,.022,.52)
    cylinder(light,x,y,z,.153,.352,8,.182)
    for(const s of sides){
      cylinder(dark,x,y+s*.186,z,.192,.048,8)
      cylinder(metal,x,y+s*.169,z,.199,.014,8)
    }
    for(let i=0;i<8;i++){
      const a=tau*i/8
      rod(dark,[x+.155*sin(a),y-.17,z+.155*cos(a)],[x+.184*sin(a),y+.18,z+.184*cos(a)],.009)
    }
    cylinder(metal,x,y-.221,z,.049,.094,8)
    cylinder(red,x,y-.319,z,.029,.15,8,.012)
  }
  function counter(){
    const x=-.237,z=-4.115,w=2.954
    contact(x,z,w/2,.365,1.28)
    box(dark,x,.462,z,w-.075,.917,.641)
    box(wood,x,.952,z,w,.079,.73)
    box(metal,x,.911,z,w,.012,.725)
    box(deep,x,.175,z,w,.126,.687)
    for(let j=-2;j<=2;j++){
      const a=x+j*.565
      box(wood,a,.523,z+.333,.512,.61,.054)
      box(deep,a,.515,z+.362,.437,.54,.021)
      panel(72+(which*2+j+8)%8,a,.51,z+.374,.371,.462)
      box(dark,a,.519,z+.389,.215,.215,.032,0,0,pi/4)
      box(metal,a,.519,z+.41,.118,.118,.024,0,0,pi/4)
      for(const s of sides)box(metal,a+s*.233,.535,z+.363,.016,.553,.008)
    }
    panel(72+which,x,.994,z,2.136,.511,-pi/2)
  }
  const stock=wares(T,m,{box,put,at,cylinder,rod,curve,panel,mark,print,texts,ceramic})
  const {caddy,bolt,bookpile,medicineDrawer:drawers}=stock
  function rack(w,depth,back=false){
    const h=back?2.18:2.337
    const dz=depth/2
    contact(0,0,w/2+.043,dz+.048,h+.1)
    box(dark,0,h/2,-dz+.024,w,h,.049)
    for(const s of sides)box(wood,s*(w/2-.029),h/2,0,.061,h,depth)
    for(const y of [.093,h]){
      box(wood,0,y,0,w+.062,.123,depth+.061)
      box(metal,0,y+.014,dz+.033,w+.049,.012,.012)
    }
    const cols=Math.floor(w/.46)
    for(let j=0;j<cols;j++){
      const x=(j+.5-cols/2)*(w-.117)/cols
      box(wood,x,.368,0,(w-.117)/cols-.014,.421,depth)
      box(deep,x,.367,dz+.01,(w-.117)/cols-.059,.356,.021)
      box(metal,x,.395,dz+.037,.067,.039,.034)
    }
    const bottom=.594,rows=4,step=(h-.059-bottom)/rows
    const openings=back?4:3
    for(let i=1;i<openings;i++)box(wood,w*(i/openings-.5),.5*(h+bottom),0,.049,h-bottom,depth)
    if(which===1&&back){
      // Hundred-eye medicine chest with brass ring pulls and printed names.
      const count=12,pitch=(w-.102)/count
      for(let j=0;j<count;j++)for(let k=0;k<7;k++){
        drawers((j+.5-count/2)*pitch,bottom+.111+k*.212,dz-.039,pitch,j+k*count)
      }
      box(wood,0,bottom,0,w,.05,depth+.041)
      return
    }
    for(let k=0;k<rows;k++){
      const y=bottom+step*k
      box(wood,0,y,0,w,.049,depth+.041)
      box(metal,0,y,dz+.022,w,.009,.004)
      for(let j=0;j<openings;j++){
        const gap=w/openings,cx=gap*(j+.5-openings/2),idx=j+openings*k
        at(cx,y+.026,0,0,()=>{
          if(which===0){
            if((idx+k)%4===2){stock.teaCakes(k+1)}else if((idx+k)%4===1){
              for(let a=-1;a<=1;a++)vessel(a*.238,0,0,.097,.218+.08*rnd(),idx+a+4)
            }else for(let a=-1;a<=1;a++)caddy(a*.253,0,0,idx*3+a+4)
          }else if(which===1){
            for(let a=-1;a<=1;a++)caddy(a*.249,0,0,idx*3+a+3,true)
          }else if(which===2){
            for(let l=0;l<2;l++)for(let a=0;a<4;a++)bolt((a-1.5)*.182,.072+l*.135,0,idx+l*2+a)
          }else{
            if(idx%3===1){
              for(let a=-3;a<=3;a++){
                const height=.19+rnd()*.113
                box([0x18344c,0x183e40,0x7e4028,0x7a2627][(a+3)%4],a*.102,height/2,0,.095,height,.198)
                put(print,mark(new T.PlaneGeometry(.053,height*.651),96+(a+idx+4)%16,true),a*.102,height*.611,.101)
              }
            }else{
              for(const s of sides)bookpile(s*.193,0,.023,idx+(s+1),3+Math.floor(rnd()*3))
            }
          }
        })
      }
    }
  }
  function table(x,z,w,d,h=.818){
    contact(x,z,w/2,d/2,h+.477)
    box(wood,x,h-.035,z,w,.07,d)
    box(metal,x,h-.068,z,w+.005,.008,d+.005)
    box(dark,x,h-.136,z,w-.065,.127,d-.073)
    for(const i of sides)for(const j of sides){
      const a=x+i*(w/2-.083),b=z+j*(d/2-.083)
      box(dark,a,h*.5,b,.076,h,.076)
      box(wood,a,.073,b,.098,.125,.098)
      box(metal,a,.13,b,.102,.012,.102)
      box(wood,a-i*.065,h-.211,b,.055,.181,.041,0,0,-i*.754)
    }
  }
  function teaSet(x,y,z,a,steam=false){
    at(x,y,z,a,()=>{
      box(0x432319,0,.024,0,.572,.047,.337)
      for(let i=-6;i<=6;i++)box(wood,i*.04,.048,0,.032,.009,.319)
      const pot=ceramic(0x803723)
      put(pot,new T.SphereGeometry(.097,18,10).scale(1,.795,1),-.056,.126,-.028)
      curve(pot,[[.011,.112,-.026],[.056,.139,-.026],[.095,.192,-.026],[.113,.198,-.026]],.014)
      curve(pot,[[-.123,.168,-.021],[-.186,.18,-.021],[-.202,.131,-.021],[-.162,.097,-.021],[-.115,.094,-.021]],.012)
      cylinder(pot,-.056,.198,-.028,.075,.024,16,.041)
      cylinder(pot,-.056,.222,-.028,.014,.024)
      if(steam)plume.push(new V(.114,.199,-.026).applyMatrix4(pose))
      for(const [px,pz] of [[.199,.057],[.206,-.063],[-.172,.088],[.059,.103]]){
        const cup=new T.LatheGeometry([[.021,0],[.021,.008],[.033,.014],[.041,.029],[.047,.055],[.043,.055],[.039,.036],[.019,.016],[0,.016]].map(p=>new T.Vector2(...p)),14)
        put(print,mark(cup,84),px,.052,pz)
        disc(ceramic(0x9a4512),px,.096,pz,.041)
      }
    })
  }
  function teaHouse(){
    stock.teaExtra()
    // A low tasting table by the door and a second tea service at the till.
    table(1.393,-1.462,.791,1.245,.672)
    teaSet(1.393,.672,-1.397,pi/2,true)
    teaSet(-.582,.999,-4.032,.005,true)
    // Lattice moon panel opposite the tasting stools.
    at(1.936,1.628,-3.26,-pi/2,()=>{
      put(dark,new T.TorusGeometry(.611,.045,7,44),0,0,0)
      put(metal,new T.TorusGeometry(.576,.012,5,44),0,0,.021)
      put(print,mark(new T.CircleGeometry(.578,44),88),0,0,.003)
      for(const s of sides){
        box(dark,s*.436,0,.037,.041,.814,.046)
        box(dark,s*.315,s*.353,.036,.221,.039,.043)
        box(dark,s*.326,s*.436,.036,.035,.157,.043)
        box(dark,s*.315,-s*.353,.036,.221,.039,.043)
        box(dark,s*.326,-s*.436,.036,.035,.157,.043)
      }
    })
    for(let j=0;j<3;j++)caddy(.376+j*.275,.997,-4.146,32+j)
    for(const z of [-.592,-2.349]){
      cylinder(wood,1.38,.211,z,.133,.375,12,.16)
      cylinder(dark,1.38,.402,z,.215,.068,16)
      cylinder(deep,1.38,.445,z,.184,.055,16)
      contact(1.38,z,.218,.218,.486)
    }
    for(const s of sides){
      at(-1.366,0,-1.124+s*.351,0,()=>{
        vessel(0,.016,0,.249,.591,0)
        cylinder(wood,0,.611,0,.149,.066,14)
        cylinder(metal,0,.661,0,.029,.053)
        panel(s>0?35:33,0,.376,.246,.226,.119)
        contact(0,0,.249,.249,.683)
      })
    }
  }
  function apothecary(){
    table(1.421,-1.858,.804,1.781)
    for(let j=0;j<4;j++){
      const z=-2.453+j*.409
      stock.herbTray(j,z)
    }
    stock.herbsExtra()
    // Suspended balance pans, bronze mortar, pestle and herb jars.
    const x=-.62,z=-4.173
    cylinder(dark,x,1.044,z,.156,.09)
    cylinder(metal,x,1.411,z,.024,.721)
    rod(metal,[x-.413,1.738,z],[x+.413,1.738,z],.022)
    for(const s of sides){
      const a=x+.351*s
      cylinder(metal,a,1.313,z,.055,.052,16,.163)
      for(let j=0;j<3;j++){
        const q=tau*j/3
        rod(0xc39a63,[a+.156*sin(q),1.339,z+.156*cos(q)],[a,1.741,z],.004)
      }
    }
    cylinder(metal,.471,1.11,-4.051,.099,.223,16,.157)
    disc(0x3b271b,.471,1.224,-4.051,.127)
    rod(wood,[.481,1.211,-4.051],[.706,1.494,-4.051],.039,9,.022)
    caddy(.937,.996,-4.18,3,true)
    for(let j=0;j<5;j++){
      const z=-.84-.468*j
      for(let i=0;i<8;i++){
        const a=tau*i/8,r=.107*rnd()
        rod(i%2?0x84814b:0xa78a48,[1.87,2.355,z],[1.776+r*sin(a),1.809+rnd()*.267,z+r*cos(a)],.006,5,.023)
      }
      cylinder(red,1.862,2.291,z,.044,.053)
      stock.spray(z,j)
    }
    box(wood,1.862,2.371,-1.764,.091,.076,2.36)
  }
  function silkShop(){
    table(1.426,-1.857,.789,1.944)
    for(let i=0;i<7;i++){
      const z=-.736-i*.412
      const h=1.02+rnd()*.487
      stock.silkPanel(i,h,z)
      rod(metal,[1.855,2.405-h,z-.217],[1.855,2.405-h,z+.217],.021)
    }
    rod(wood,[1.864,2.405,-.425],[1.864,2.405,-3.399],.041)
    // Freestanding embroidery hoop, silk work and thread spindles.
    const center=new V(1.289,1.277,-1.715)
    const rot=-pi*.392
    for(const dx of [-.356,.356])box(wood,center.x+dx*cos(rot),1.053,center.z-dx*sin(rot),.05,.479,.061)
    put(wood,new T.TorusGeometry(.362,.028,7,40),...center,0,rot)
    put(metal,new T.TorusGeometry(.344,.008,5,40),...center,0,rot)
    stock.embroidery(center,rot)
    for(let k=0;k<4;k++){
      const x=1.211+k%2*.174,z=-2.295-Math.floor(k/2)*.171
      cylinder(colors[k],x,.923,z,.059,.172)
      for(const s of sides)cylinder(tan,x,.923+s*.084,z,.072,.019)
    }
    for(let i=-2;i<=2;i++)stock.folded(i)
    stock.silkExtra()
  }
  function writing(x,y,z,a){
    at(x,y,z,a,()=>{
      box(black,0,.009,0,1.05,.017,.47)
      panel(92,0,.019,.011,.68,.397,-pi/2)
      for(const s of sides)rod(tan,[s*.334,.038,-.231],[s*.334,.038,.244],.019)
      cylinder(ceramic(black),.44,.042,-.02,.072,.046)
      disc(ceramic(0x0c0f12),.44,.067,-.02,.061)
      rod(tan,[-.439,.041,.17],[-.177,.043,-.06],.009)
      rod(black,[-.177,.043,-.06],[-.125,.023,-.11],.011,8,.002)
      box(red,.38,.054,.137,.049,.077,.049)
    })
  }
  function bookShop(){
    stock.bookExtra()
    table(1.403,-1.721,.761,1.774)
    writing(1.409,.818,-1.661,pi/2)
    writing(.259,.998,-4.062,0)
    bookpile(-1.392,.998,-3.984,5,4)
    bookpile(-.981,.998,-4.184,1,6)
    // Hanging brushes with wood, brass ferrules and pointed bristles.
    for(const s of sides){
      box(wood,s*.338-.58,1.313,-4.299,.049,.623,.057)
      box(wood,s*.338-.58,1.029,-4.299,.083,.063,.325)
    }
    box(wood,-.58,1.618,-4.299,.879,.043,.071)
    for(let j=0;j<7;j++){
      const x=-.846+j*.089,z=-4.282,h=.236+rnd()*.119
      cylinder(black,x,1.587,z,.005,.078)
      cylinder(tan,x,1.563-.5*h,z,.013,h)
      cylinder(metal,x,1.563-h,z,.017,.043)
      cylinder(black,x,1.491-h,z,.003,.116,8,.021)
    }
    for(let i=0;i<3;i++){
      const z=-1.17-i*.796
      const h=1.337-i*.13
      panel(73+i,1.899,1.565,z,.694,h,0,-pi/2)
      panel(i===1?92:91,1.883,1.565,z,.588,h-.167,0,-pi/2)
      for(const s of sides)rod(wood,[1.894,1.565+s*h*.5,z-.393],[1.894,1.565+s*h*.5,z+.393],.021)
    }
  }
  for(which=0;which<4;which++){
    const x=which<2?-8.7:8.7
    const bank=which%2?1:-1
    pose=new T.Matrix4().makeRotationY(bank>0?pi:0).setPosition(x,0,11.43*bank)
    room=new T.Group();room.name=['春和茶庄','百草堂','沈记绸庄','兰亭书斋'][which]
    scene.add(room)
    deep=shade[which]
    shell();counter()
    at(0,0,-5.978,0,()=>rack(3.697,.418,true))
    at(-1.746,0,-2.088,pi/2,()=>rack(3.187,.451))
    at(1.746,0,-5.012,-pi/2,()=>{
      // A framed plum branch just beyond the cashier.
      box(dark,0,1.667,-.181,1.455,1.534,.067)
      panel(88+which,0,1.67,-.141,1.343,1.413)
      contact(0,-.181,.738,.046,2.5)
    })
    if(which===0)teaHouse()
    if(which===1)apothecary()
    if(which===2)silkShop()
    if(which===3)bookShop()
    flush()
  }
  // One animated, camera-facing steam pass shared by the two clay teapots.
  const positions=[],uv=[],index=[],age=[]
  for(const p of plume)for(let k=0;k<18;k++){
    const i=positions.length/3
    for(const a of sides)for(const b of sides){
      positions.push(...p);uv.push(a,b);age.push(k/18)
    }
    index.push(i,i+2,i+3,i,i+3,i+1)
  }
  const steam=new T.BufferGeometry()
  steam.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  steam.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  steam.setAttribute('age',new T.Float32BufferAttribute(age,1))
  steam.setIndex(index)
  const smoke=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock:{value:0}},
    vertexShader:`
      attribute float age;
      uniform float clock;
      varying vec2 q;
      varying float a;
      void main(){
        float t=fract(age+clock*.476);
        vec4 v=modelViewMatrix*vec4(position,1.);
        v.xy+=vec2(t*.047*sin(age*36.+t*8.+clock),.342*t)+uv*vec2(.052,.078)*(.42+t);
        q=uv;a=.084*sin(3.1415926*t);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec2 q;
      varying float a;
      void main(){
        float f=max(0.,1.-dot(q,q));
        gl_FragColor=vec4(.81,.751,.636,a*f*f);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const wisps=new T.Mesh(steam,smoke);wisps.frustumCulled=false;scene.add(wisps)
  return (time,day)=>{
    smoke.uniforms.clock.value=time
    light.emissiveIntensity=(1.94-.79*day)*(1+.01*sin(3.63*time))
    print.emissiveIntensity=.138+.109*(1-day)
  }
}
