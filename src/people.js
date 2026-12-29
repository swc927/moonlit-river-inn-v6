import {likeness,complexion,portrait} from './portraits.js'
// One shared, painted atlas and one skin for the street crowd. Each figure has its
// own skeleton branch. The boots and the canopy follow the same body motion.
import {arch} from './passage.js'
import {shadowPeople} from './walking-shadows.js'
import {stepTarget,underHip,softLimit,flexLeg} from './gait.js'
import {handMesh,facing,embroidery} from './tailoring.js'
const {sin,cos,PI,abs,max,min}=Math,tau=2*PI
const clamp=x=>max(0,min(1,x))
const smooth=x=>{const q=clamp(x);return q*q*(3-2*q)}
const mix=(a,b,t)=>a+(b-a)*t
let atlas
function fabrics(T) {
  if(atlas)return atlas
  const el=document.createElement('canvas');el.width=1536;el.height=1024
  const c=el.getContext('2d')
  let seed=2067
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.fillStyle='#fff';c.fillRect(0,0,1536,1024)
  const line=(x,y,u,v,r,color)=>{
    c.strokeStyle=color;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  const disc=(x,y,r,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  }
  for(let k=0;k<4;k++){
    c.save();c.translate(k%2*512+256,Math.floor(k/2)*512+256)
    const g=c.createRadialGradient(0,0,4,0,0,255)
    g.addColorStop(0,['#82151a','#c9975c','#144c60','#762847'][k])
    g.addColorStop(.46,['#f64a34','#fff6d7','#4c99a0','#f49c92'][k])
    g.addColorStop(.87,['#d22a24','#f0d69c','#2b7981','#d47778'][k])
    g.addColorStop(.89,['#841411','#814928','#1b3e4e','#7f354b'][k])
    g.addColorStop(1,['#62120a','#582919','#102831','#762134'][k])
    disc(0,0,256,g)
    c.save()
    c.beginPath();c.arc(0,0,224,0,tau);c.clip()
    if(k===2) {
      for(let j=0;j<5;j++){
        c.rotate(tau/5);c.strokeStyle='#ffdf99';c.lineWidth=2
        for(let i=0;i<8;i++){
          c.beginPath();c.moveTo(-62+i*3,139);c.bezierCurveTo(-53,93-i*7,65,120-i*6,57,162)
          c.bezierCurveTo(50,202,-39,192,-24,147);c.bezierCurveTo(-15,123,18,135-i*3,17,154)
          c.stroke()
        }
      }
    }else{
      c.rotate(k*1.45)
      for(const side of [-1,1]){
        let x=side*218,y=117
        for(let j=0;j<8;j++){
          const a=x,b=y;x+=-side*(3+26*rnd());y-=27+18*rnd()
          line(a,b,x,y,8-j*.88,'#49211a')
          for(let n=0;n<3;n++){
            const xx=x+70*(rnd()-.5),yy=y+48*(rnd()-.5)
            line(x,y,xx,yy,1.2,'#311917')
            const r=3+rnd()*5
            for(let p=0;p<5;p++)disc(xx+cos(tau*p/5)*r*.88,yy+sin(tau*p/5)*r*.88,r*.76,k===1?'#d42d3d':k===3?'#fff2d9':'#ffe5b5')
            disc(xx,yy,r*.54,'#b06f26')
          }
        }
      }
    }
    c.restore()
    for(let i=0;i<28;i++){
      c.rotate(tau/28);line(0,8,0,251,3,'#4c1e2373');line(2,22,2,251,1,'#ffdf9888')
      line(-27,239,0,228,2,'#e2b361');line(0,228,27,239,2,'#e2b361')
      line(-27,239,0,248,2,'#e2b361');line(0,248,27,239,2,'#e2b361')
      disc(0,238,3,'#f3c272')
    }
    for(let i=0;i<3800;i++)disc(rnd()*512-256,rnd()*512-256,rnd()*1.3,'#7c531524')
    c.restore()
  }
  // Neutral embroidery receives its individual dye from the garment vertices.
  c.fillStyle='#dfdbd1';c.fillRect(1024,0,512,1024)
  for(let j=0;j<12;j++)for(let i=0;i<6;i++){
    c.save();c.translate(1065+i*85,43+j*85)
    c.strokeStyle='#fffee7d9';c.lineWidth=2
    for(let k=0;k<6;k++){
      c.rotate(PI/3);c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(-17,-12,-5,-26,0,-29)
      c.bezierCurveTo(5,-26,17,-12,0,0);c.stroke()
    }
    c.restore()
  }
  for(let x=1024;x<1536;x++){
    c.fillStyle='rgba(25,16,7,'+rnd()*.145+')';c.fillRect(x,0,1,1024)
  }
  embroidery(c,1024,0,512,1024)
  c.fillStyle='white';c.fillRect(0,0,24,24)
  atlas=new T.CanvasTexture(el);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
  return atlas
}

// Folded collars, oversleeves, contrasting sashes, silk and plain padded coats.
const dyes=[
  [0x379294,0x214966,0xf7e4c3,0xcd4439],[0xb54a3f,0x512f3e,0xf2d3a2,0xc48732],
  [0x627aac,0x192c4a,0xe9cd91,0x893338],[0xc28147,0x3d3436,0xf4e3bb,0x38615e],
  [0xdec1af,0x7b384b,0xad3a45,0x973034],[0x54756a,0x29433e,0xcfaf74,0xb87239],
  [0x9b5066,0x532b42,0xf0cda1,0x8e362a],[0x577b9a,0x2c414e,0xf4dfa5,0x7c362a]
]
const fineSilk=[
  [0x7ec4b9,0x195457,0xffe8b3,0xbf3928],[0x336282,0x203338,0xc5b78a,0x97371f],
  [0xd67569,0x7a2426,0xf9dfa2,0x953518],[0x883829,0x43322c,0xdabb70,0x4a6647],
  [0xb59bd1,0x4f4064,0xffe9b7,0x983c63],[0x56674b,0x292e30,0xe6c399,0x825337],
  [0xf7ce9e,0x6e2635,0xb93b3a,0xb56e22],[0x78634f,0x282a32,0xefd79d,0x21414d],
  [0x638bb9,0x314466,0xf7d591,0xbd7756],[0x35657b,0x25263c,0xdaa372,0x5d2e1d]
]
function build(T,scene,m,list,merchant=false){
  const V=T.Vector3,group=new T.Group(),bones=[],pos=[],normal=[],uv=[],color=[],indices=[],skin=[],weights=[]
  const up=new V(0,1,0),mat4=new T.Matrix4(),col=new T.Color(),v=new V(),n=new V(),nm=new T.Matrix3()
  const oval=new T.SphereGeometry(1,10,7),dot=new T.SphereGeometry(1,6,4)
  const barrel=new T.CylinderGeometry(1,1,1,10),stick=new T.CylinderGeometry(1,1,1,4,1,true)
  function bone(parent,x=0,y=0,z=0){
    const b=new T.Bone();b.position.set(x,y,z);parent.add(b);b.slot=bones.length;bones.push(b);return b
  }
  function add(b,g,dye,x=0,y=0,z=0,sx=1,sy=1,sz=1,rot=null,print=null,follow=null){
    col.setHex(dye)
    mat4.makeScale(sx,sy,sz)
    if(rot)mat4.premultiply(new T.Matrix4().makeRotationFromQuaternion(rot))
    mat4.setPosition(x,y,z)
    nm.getNormalMatrix(mat4)
    const base=pos.length/3,attr=g.attributes
    for(let j=0;j<attr.position.count;j++){
      v.fromBufferAttribute(attr.position,j).applyMatrix4(mat4)
      pos.push(v.x,v.y,v.z)
      n.fromBufferAttribute(attr.normal,j).applyNormalMatrix(nm)
      normal.push(n.x,n.y,n.z)
      let shade=1
      if(print==='silk'){
        uv.push((1028+attr.uv.getX(j)*504)/1536,(4+attr.uv.getY(j)*1016)/1024)
        shade=.92+.08*cos(attr.uv.getX(j)*tau*8)
      }else if(typeof print==='number'){
        uv.push((256+(print%2)*512+attr.uv.getX(j)*252)/1536,
          1-(256+Math.floor(print/2)*512+attr.uv.getY(j)*252)/1024)
      }else uv.push(.008,.988)
      // Soft contact darkening along seams, under the chin and where
      // the upper sleeve overlaps the body. Evaluated in the rest pose.
      if(v.y>1.011&&v.y<1.473){
        const dx=Math.abs(v.x)
        const shadeChin=Math.exp(-((v.x/.112)**2+((v.y-1.447)/.093)**2))
        const shadeArm=Math.exp(-(((dx-.143)/.037)**2+((v.y-1.265)/.147)**2))
        shade*=1-.46*shadeChin-.21*shadeArm
      }
      color.push(col.r*shade,col.g*shade,col.b*shade)
      if(follow){
        const f=follow(v)
        const drag=f[5]||0
        skin.push(b.slot,f[0].slot,f[2].slot,f[4]?.slot||0)
        weights.push(1-f[1]-drag,f[1]*(1-f[3]),f[1]*f[3],drag)
      }else{skin.push(b.slot,0,0,0);weights.push(1,0,0,0)}
    }
    for(const i of g.index.array)indices.push(base+i)
  }
  const bead=(b,c,x,y,z,a,h=a,d=a,r=0)=>add(b,a>.039?oval:dot,c,x,y,z,a,h,d,
    r?new T.Quaternion().setFromAxisAngle(new V(0,0,1),r):null)
  const band=(b,c,x,y,z,a,h,d=a)=>add(b,barrel,c,x,y,z,a,h,d)
  const rod=(b,c,r,p,q)=>{
    const a=new V(...p),d=new V(...q).sub(a),l=d.length()
    const center=a.addScaledVector(d,.5)
    add(b,stick,c,...center,r,l,r,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
  }
  function shape(b,dye,rings,x=0,z=0,silk=false,follow=null,segs=16){
    const p=[],st=[],idx=[]
    for(const [j,[y,w,d,oz=0,ox=0]] of rings.entries())for(let i=0;i<=segs;i++){
      const a=tau*i/segs+PI
      const h=(y-rings[0][0])/(rings.at(-1)[0]-rings[0][0]||1)
      const fold=follow?1.4*y:h
      const r=silk&&silk!=='lining'?1+.033*cos(a*7+fold*2.17)+.017*sin(a*11-1.83*fold)+.009*sin(a*4+fold*26):1
      const vx=x+ox+w*sin(a)*r
      const dip=silk==='lining'?.019*cos(a)-.004:silk==='tunic'?-.047*clamp((y-1.315)/.095)*Math.exp(-vx*vx/.018):0
      p.push(vx,y+dip,z+oz+d*cos(a)*r)
      st.push(i/segs,silk?h:j/(rings.length-1))
      if(i<segs&&j>0){
        const h=j*(segs+1)+i,k=h-segs-1
        idx.push(k,k+1,h,h,k+1,h+1)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
    g.setIndex(idx);g.computeVertexNormals()
    add(b,g,dye,0,0,0,1,1,1,null,silk===true||silk==='tunic'?'silk':null,follow)
  }
  const gold=0xe9b464,hair=0x211b1c,sandal=0x342325,ivory=0xffe5bb
  function umbrella(p,which){
    const b=p.canopy,pts=[],st=[],idx=[]
    const r=.609,h=1.16
    for(const [j,w] of [.021,.492,1].entries())for(let i=0;i<56;i++){
      const a=tau*i/56,x=w*sin(a),z=w*cos(a),y=h-.173*w-.103*w*w-i%2*w*.013
      pts.push(x*r,y,z*r);st.push(x,z)
      if(j){
        const k=j*56+i,l=j*56+(i+1)%56
        idx.push(k-56,k,l,l,l-56,k-56)
      }
    }
    const cap=new T.BufferGeometry()
    cap.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    cap.setAttribute('uv',new T.Float32BufferAttribute(st,2));cap.setIndex(idx);cap.computeVertexNormals()
    add(b,cap,0xffffff,0,0,0,1,1,1,null,which)
    for(let j=0;j<28;j++){
      const a=tau*j/28,x=sin(a)*r,z=cos(a)*r
      const joint=[x*.49,h-.119,z*.49]
      rod(b,0xd89250,.004,[0,h-.01,0],joint)
      rod(b,0xeabe78,.004,joint,[x*1.012,h-.283,z*1.012])
      rod(b,0x905633,.0035,[0,.781,0],joint)
    }
    band(b,0xc38746,0,.531,0,.012,1.244)
    band(b,sandal,0,.006,0,.022,.172)
    band(b,gold,0,.079,0,.023,.014)
    band(b,0x7b3a25,0,1.17,0,.027,.071)
    band(b,gold,0,1.21,0,.022,.012)
    band(b,0x522919,0,.772,0,.027,.052)
    band(b,0x8d181e,0,-.155,0,.012,.135)
    bead(b,gold,0,-.106,0,.017)
  }
  const hands=[handMesh(T,-1),handMesh(T,1)]
  for(const [index,p] of list.entries()){
    const id=p.id,who=likeness(p,merchant),slim=[3,4,5,7].includes(who),skinTone=complexion(who)
    const [silk,robe,trim,sash]=p.seated?fineSilk[id%fineSilk.length]:dyes[id%dyes.length]
    p.size=p.oarsman?1:(slim?.95:1)+sin(id*3.63)*.037
    const base=p.body=bone(group),chest=p.chest=bone(base,0,.94),head=p.head=bone(chest,0,.522)
    p.arms=[];p.legs=[]
    for(const s of [-1,1]){
      const x=s*.092,thigh=bone(base,x,.869),shin=bone(thigh,0,-.402),foot=bone(shin,0,-.402)
      p.legs.push({thigh,shin,foot,s})
      shape(shin,robe,[[.101,.047,.057],[.22,.057,.065],[slim?.29:.36,.055,.061],[slim?.32:.402,.042,.042]],x,0,false,null,12)
      shape(foot,sandal,[[.001,.052,.121,-.058],[.027,.056,.127,-.058],[.059,.056,.118,-.057],
        [.086,.055,.067,-.004],[.139,.048,.06],[.17,.038,.052]],x,0,false,null,14)
      band(foot,0x7e5635,x,.014,-.058,.061,.019,.138)
      band(shin,sandal,x,.202,0,.056,.039,.066)
      band(shin,gold,x,.201,0,.061,.007,.072)
      const ax=(slim?.178:.19)*s,shoulder=bone(chest,ax,.41,0),elbow=bone(shoulder,0,-.281)
      const sleeve=bone(shoulder)
      p.arms.push({shoulder,elbow,s,sleeve})
      shape(sleeve,silk,[[1.026,.093,.11,.014],[1.045,.096,.114,.014],[1.114,.091,.106,.011],
        [1.157,.086,.102,.01],[1.177,.091,.105,.006],[1.21,.081,.095],
        [1.323,.079,.089],[1.354,.081,.091,0,-s*.007],[1.38,.075,.081,0,-s*.017],
        [1.395,.064,.071,0,-s*.032],[1.407,.045,.055,0,-s*.048],
        [1.409,.024,.041,0,-s*.065],[1.406,.001,.002,0,-s*.076]],ax,0,true,null,24)
      shape(sleeve,trim,[[1.025,.095,.113,.014],[1.029,.104,.121,.014],
        [1.037,.104,.121,.014],[1.04,.093,.109,.014]],ax,0,false,null,24)
      shape(sleeve,robe,[[1.025,.095,.115,.013],[1.033,.044,.047,0]],ax,0,false,null,24)
      shape(elbow,robe,[[.801,.04,.041],[.884,.051,.063],[.931,.062,.066],[1.017,.078,.085],[1.111,.063,.071]],ax,0,true,null,16)
      band(elbow,trim,ax,.818,0,.047,.024,.049)
      band(elbow,sash,ax,.849,0,.054,.03,.059)
      band(elbow,gold,ax,.871,0,.057,.005,.063)
      add(elbow,hands[s>0?1:0],skinTone,ax-s*.005,.761,-.003)
    }
    const hem=slim?.229:.334
    const cloth=v=>{
      const right=.5+.5*Math.tanh(v.x*8)
      const flow=clamp((.925-v.y)/.675)
      return [p.legs[0].shin,.69*flow,p.legs[1].shin,right,p.hem,.26*flow*flow]
    }
    if(p.seated){
      // The lap is a horizontal panel and the hem hangs from the knees.
      // A standing robe weighted to folded legs would cut through the seat.
      shape(base,robe,[[.476,.246,.134,-.38],[.511,.239,.142,-.38],
        [.644,.242,.145,-.378],[.76,.241,.144,-.368],
        [.794,.247,.309,-.199],[.854,.244,.335,-.177],
        [.914,.232,.285,-.134],[.966,.177,.128,0]],0,0,true,null,24)
      for(const [y,shade] of [[.481,trim],[.509,sash]]){
        shape(base,shade,[[y,.255,.148,-.379],[y+.014,.255,.148,-.379]],0,0,false,null,24)
      }
      const utensil=p.utensil=bone(base)
      if(p.drinks){
        shape(utensil,0xece6d7,[[.001,.025,.025],[.011,.026,.026],[.023,.039,.039],
          [.054,.046,.046],[.061,.045,.045],[.061,.041,.041],[.047,.039,.039]],0,0,false,null,16)
        band(utensil,0x945125,0,.048,0,.039,.003)
        for(const y of [.013,.034,.055])band(utensil,0x274576,0,y,0,y<.02?.03:.046,.0035)
        for(let n=0;n<12;n++){
          const a=tau*n/12
          bead(utensil,0x39578a,.041*sin(a),.031,.041*cos(a),.006,.009,.006)
        }
      }else{
        // Tableware is part of the same skin. Only the morsel contracts as
        // the diner puts it in their mouth.
        for(const s of [-1,1]){
          rod(utensil,0xa16730,.0045,[s*.013,0,.11],[s*.004,0,-.175])
          rod(utensil,gold,.0051,[s*.012,0,.066],[s*.012,0,.082])
        }
        p.bite=bone(utensil)
        bead(p.bite,[0xf8d39e,0xe17239,0xeedbb5,0xc17534][id%4],0,0,0,.02,.014,.018)
        bead(p.bite,0x7c902b,.004,.012,.005,.012,.004,.006)
      }
    }else{
      p.hem=bone(base,0,.94)
      shape(base,robe,[[hem,.288,.205],[hem+.056,.279,.203],[hem+.108,.271,.196],
        [.535,.255,.183],[.666,.23,.161],[.764,.215,.142],[.875,.195,.13],[.95,.173,.117]],0,0,true,cloth,32)
      for(const [offset,dye] of [[.007,trim],[.038,sash]])shape(base,dye,
        [[hem+offset,.293,.209],[hem+offset+.008,.292,.21]],0,0,'binding',cloth,32)
    }
    shape(chest,silk,[[.915,.156,.11],[.969,.173,.115],[1.032,.186,.133],[1.055,.178,.124],
      [1.081,.187,.13],[1.13,.184,.127],[1.19,.199,.134],[1.28,.217,.137],
      [1.356,.222,.119],[1.388,.187,.099],[1.421,.093,.077],[1.439,.058,.052]],0,0,'tunic',null,32)
    band(chest,sash,0,.965,0,.196,.114,.146)
    band(chest,robe,0,.962,0,.201,.059,.15)
    band(chest,gold,0,.982,0,.203,.009,.152)
    bead(chest,gold,0,.965,-.155,.038,.032,.009)
    bead(chest,0x54ab96,0,.965,-.164,.024,.022,.007)
    // A padded, turned-over collar closes the neckline down to the lapels.
    shape(chest,robe,[[1.385,.108,.09],[1.402,.107,.099],[1.42,.097,.092],
      [1.437,.085,.084],[1.447,.068,.066],[1.445,.046,.045]],0,0,'lining',null,40)
    shape(chest,trim,[[1.435,.088,.086],[1.441,.083,.081],
      [1.446,.076,.075],[1.449,.071,.07],[1.449,.064,.062],[1.446,.045,.043]],0,0,'lining',null,40)
    shape(chest,gold,[[1.425,.096,.092],[1.428,.094,.091]],0,0,'lining',null,40)
    for(const side of [-1,1]){
      const rail=[[.056*side,1.405,-.049],[.073*side,1.375,-.109],
        [.039*side,1.332,-.135],[.003*side,1.276,side<0?-.158:-.142],
        [-.067*side,1.19,-.14],[-.119*side,1.113,-.112],[-.142*side,1.013,-.089]]
      if(side===1)rail.length=4
      add(chest,facing(T,rail,.061,0,0,12),robe)
      add(chest,facing(T,rail,.015,-side*.018,.009,12),trim)
      add(chest,facing(T,rail,.006,side*.023,.009,12),gold)
    }
    for(let j=0;j<3;j++)bead(chest,gold,.032+.032*j,1.234-.043*j,-.153+.011*j,.0075)
    if(merchant&&!p.oarsman&&!p.seated){
      shape(chest,0xd6b381,[[.584,.196,.046,-.185],[.613,.194,.044,-.184],
        [.73,.177,.042,-.168],[.889,.154,.032,-.144],[.937,.149,.021,-.137]],0,0,true,null,24)
      for(const s of [-1,1]){
        rod(chest,sandal,.007,[s*.12,.974,-.121],[s*.082,1.242,-.137])
        rod(chest,sandal,.007,[s*.082,1.242,-.137],[s*.049,1.36,-.092])
      }
    }
    p.face=portrait(T,head,m.portraits,who,id,false,merchant&&!p.oarsman&&(id===3||id===11&&who===2))
    if(p.seated||merchant)p.lip=bone(head,0,.052,-.089)
    const strands=who===2||who===5?0x514940:hair
    if(slim&&!p.oarsman){
      for(const s of [-1,1]){
        const ear=(.071*(who===4?1.04:who===3||who===7?.946:.99)+.003)*(.983+.044*sin(3*id))
        rod(head,gold,.0018,[s*(ear-.002),1.548,-.005],[s*ear,1.518,-.007])
        bead(head,gold,s*ear,1.531,-.007,.0038,.007,.0038)
        bead(head,sash,s*ear,1.518,-.007,.004,.007,.005)
        rod(chest,sash,.006,[.032*s,1.54,.103],[.054*s,1.159,.172])
      }
      const ht=id%4===0?1.686:1.638
      bead(head,strands,0,ht,.091,.052,.046,.05)
      bead(head,strands,0,1.555,.082,.059,.062,.038)
      rod(head,gold,.0033,[-.104,ht-.021,.086],[.105,ht+.015,.087])
      for(let j=0;j<6;j++)bead(head,sash,.086+.013*cos(tau*j/6),ht+.019*sin(tau*j/6),.086,.009)
      bead(head,gold,.086,ht,.082,.008)
    }else if(!p.oarsman&&id%4===3&&!p.seated){
      shape(head,robe,[[1.633,.086,.101],[1.661,.091,.107],[1.711,.075,.081],[1.728,.035,.04],[1.731,.003,.003]],0,.012,true,null,28)
      band(head,sash,0,1.644,.012,.09,.018,.105)
      bead(head,gold,0,1.646,-.094,.007)
    }else if(!p.oarsman){
      bead(head,strands,0,1.697,.031,.037,.037,.044)
      band(head,robe,0,1.687,.031,.04,.01,.047)
      rod(head,gold,.003,[-.074,1.702,.026],[.073,1.714,.029])
    }
    if(p.seated){
      // A few pearl combs, jade drops, and a double-bun coiffure.
      if(slim&&id%6===0){
        for(const s of [-1,1]){
          bead(head,hair,s*.078,1.67,.053,.054,.059,.057)
          for(let k=0;k<7;k++){
            const a=k*.47
            bead(head,0xffedc1,s*(.071+.052*cos(a)),1.671+.053*sin(a),.009,.007)
          }
        }
      }else if(!slim&&id%3===0){
        shape(head,robe,[[1.638,.105,.129],[1.716,.092,.104],[1.758,.073,.083],[1.777,.02,.035]],0,.018,true)
        band(head,sash,0,1.659,.019,.108,.018,.132)
        bead(head,gold,0,1.662,-.114,.014)
      }
      for(const s of [-1,1]){
        band(p.arms[s<0?0:1].shoulder,sash,.198*s,1.095,0,.098,.014,.112)
        band(p.arms[s<0?0:1].elbow,gold,.198*s,.886,0,.066,.007,.073)
      }
      rod(chest,gold,.004,[-.101,.993,-.142],[-.148,.952,-.138])
      bead(chest,0x84bf9d,-.148,.948,-.141,.016,.027,.009)
    }
    if(p.oarsman){
      // Broad bamboo rain hat with a ribbed underside and bound brim.
      shape(head,0xd5a568,[[1.627,.353,.353],[1.667,.295,.295],[1.776,.109,.109],[1.81,.022,.022]],0,0,false,null,40)
      band(head,0x854825,0,1.809,0,.023,.023,.023)
      shape(head,0x64321e,[[1.622,.357,.357],[1.634,.357,.357]],0,0,false,null,40)
      for(let i=0;i<36;i++){
        const a=i*tau/36,ridge=(w,h)=>[w*sin(a),h,w*cos(a)]
        const cane=i%2?0xe8b673:0xa96a2b
        rod(head,cane,.0019,ridge(.022,1.812),ridge(.109,1.779))
        rod(head,cane,.0023,ridge(.109,1.779),ridge(.296,1.67))
        rod(head,cane,.0024,ridge(.296,1.67),ridge(.356,1.63))
      }
      for(const [width,h] of [[.114,1.776],[.284,1.679],[.32,1.656],[.335,1.645]]){
        shape(head,0x92531d,[[h-.002,width+.003,width+.003],[h+.002,width-.003,width-.003]],0,0,false,null,44)
      }
      for(const s of [-1,1]){
        rod(head,0x604021,.003,[s*.14,1.72,0],[s*.068,1.5,-.055])
        rod(head,0x604021,.003,[s*.068,1.5,-.055],[0,1.453,-.082])
      }
      band(chest,0x8b3025,0,1.418,0,.098,.032,.093)
    }
    if(!merchant&&!p.seated){p.canopy=bone(base);umbrella(p,(id+Math.floor(id/4))%4)}
  }
  const g=new T.BufferGeometry()
  for(const [name,arr,size] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',color,3],['skinWeight',weights,4]]){
    g.setAttribute(name,new T.Float32BufferAttribute(arr,size))
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));g.setIndex(indices)
  const mat=new T.MeshStandardMaterial({map:fabrics(T),vertexColors:true,side:T.DoubleSide,roughness:.73})
  // Tiny warp/weft and tension lines remain fixed to the pre-skinned
  // garment. Suppress fine fibres as soon as they become subpixel.
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 thread;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nthread=position;')
    shader.fragmentShader='varying vec3 thread;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(thread.y>.215&&thread.y<1.46&&abs(thread.x)<.32&&abs(thread.z)<.29){
        vec2 uv=vec2(thread.x+.43*thread.z,thread.y);
        vec2 yarn=uv*vec2(2897.,2687.);
        vec2 fine=1.-smoothstep(vec2(.8),vec2(3.2),fwidth(yarn));
        float weave=dot(fine,sin(yarn+sin(uv.yx*41.)))*.062;
        float fold=sin(uv.x*71.+uv.y*22.+1.7*sin(uv.y*25.));
        float tuck=sin(uv.y*87.+uv.x*31.+3.*sin(uv.x*24.));
        float cross=sin(uv.y*639.-uv.x*344.)*sin(uv.x*495.+uv.y*217.);
        float warm=1.-smoothstep(.001,.005,length(fwidth(uv)));
        diffuseColor.rgb*=.915+.057*fold+.061*tuck+warm*(weave+.042*cross);
      }`)
  }
  const body=new T.SkinnedMesh(g,mat)
  body.name=list[0].seated?'宴席 · dining companions':list[0].oarsman?'Skiff oarsman':merchant?'Shopkeeper':'Porcelain Quay · passers-by'
  body.add(group);body.bind(new T.Skeleton(bones))
  body.frustumCulled=false;body.receiveShadow=true;body.castShadow=false;scene.add(body)
  shadowPeople(scene,list)
  const wrist=new V()
  // Solve the two arm segments in the chest frame, independent of the boat's roll.
  const down=new V(0,-1,0),grip=new V(-.015,-.328,-.008),inverse=new T.Quaternion()
  const target=new V(),axis=new V(),out=new V(),joint=new V(),forearm=new V()
  function workOar(p,t,offset){
    const {body,chest,head,arms}=p
    const swing=p.rowing?sin(t*2.48):0,lean=p.rowing?cos(t*2.48):0
    chest.rotation.set(-.401+.112*swing,.077*lean,-.036-.025*swing)
    head.rotation.x=.255-.058*swing+.029*sin(1.31*t)
    head.rotation.y=-.332+.069*sin(t*.7)
    const {shoulder,elbow}=arms[1]
    target.set(.30,.843-offset,-.345+.17*swing)
    target.applyQuaternion(inverse.copy(body.quaternion).invert())
    target.sub(chest.position).applyQuaternion(inverse.copy(chest.quaternion).invert())
    target.sub(shoulder.position)
    const length=target.length(),a=.281,b=grip.length(),d=min(a+b-.00001,max(.05,length))
    const along=(d*d+a*a-b*b)/(2*d),radius=Math.sqrt(max(0,a*a-along*along))
    axis.copy(target).normalize()
    out.set(.55,-.8,.62)
    out.addScaledVector(axis,-out.dot(axis)).normalize()
    joint.copy(axis).multiplyScalar(along).addScaledVector(out,radius)
    forearm.copy(target).sub(joint).normalize()
    shoulder.quaternion.setFromUnitVectors(down,joint.normalize())
    elbow.quaternion.setFromUnitVectors(wrist.copy(grip).normalize(),forearm)
      .premultiply(inverse.copy(shoulder.quaternion).invert())
    arms[0].shoulder.rotation.set(.188+.103*swing,0,-.296-.036*lean)
    arms[0].elbow.rotation.x=.615+.107*lean
  }
  const palm=new V(),mouth=new V(),direction=new V(),reach=new V()
  const toward=new V(0,0,-1)
  // Two-link arm solve. Project the elbow out from the body while keeping
  // each wrist aligned with the cup or the pinch point on the chopsticks.
  function handAt(p,arm,goal){
    const {s,shoulder,elbow}=arm
    target.copy(goal).sub(p.chest.position).applyQuaternion(inverse.copy(p.chest.quaternion).invert()).sub(shoulder.position)
    palm.set(-s*.014,-.327,-.008)
    const upper=.281,lower=palm.length()
    const dist=max(.071,min(upper+lower-.0001,target.length()))
    const a=(dist*dist+upper*upper-lower*lower)/(2*dist)
    const b=Math.sqrt(max(0,upper*upper-a*a))
    axis.copy(target).normalize()
    out.set(s*.41,-.74,.53)
    out.addScaledVector(axis,-out.dot(axis)).normalize()
    joint.copy(axis).multiplyScalar(a).addScaledVector(out,b)
    forearm.copy(axis).multiplyScalar(dist).sub(joint).normalize()
    shoulder.quaternion.setFromUnitVectors(down,joint.normalize())
    elbow.quaternion.setFromUnitVectors(palm.normalize(),forearm)
      .premultiply(inverse.copy(shoulder.quaternion).invert())
  }
  function dining(p,t,talkingTable){
    const {body,chest,head,legs,arms,id,x,z,yaw,size,utensil,drinks}=p
    const h=p.seat-.792*size
    body.position.set(x,h,z)
    body.scale.setScalar(size);body.rotation.y=yaw
    const table=(p.surface-h)/size
    for(const {s,thigh,shin,foot} of legs){
      const bend=Math.acos(clamp((h/size+.402)/.402))
      thigh.rotation.set(bend,0,s*.035)
      shin.rotation.set(-bend,0,0)
      foot.rotation.set(0,-s*.106,-s*.035)
    }
    const k=t*(.92+.071*(id%4))+id*4.179
    const u=k%10.79
    const window=(a,b,c,d)=>smooth((u-a)/(b-a))*(1-smooth((u-c)/(d-c)))
    const reply=p.host&&talkingTable===p.table?1:0
    const dt=max(0,min(.22,t-(p.last??t)))
    p.last=t
    p.interest=mix(p.interest??0,reply,1-Math.exp(-dt*5.2))
    const engaged=p.interest
    const lift=window(.68,2.46,drinks?3.51:3.03,4.69)*(1-engaged)
    const sip=window(2.41,2.89,3.24,3.61)*(1-engaged)
    const chat=mix(window(5.17,5.98,8.74,9.77),.96,engaged)
    const gather=window(.03,.69,.838,1.49)*(1-engaged)
    const nod=sin(k*4.6)*chat
    const glance=(1-engaged)*(p.gaze*chat+.123*sin(.874*k)*(1-lift))
    chest.rotation.set(-.106-.099*gather-.052*lift-.033*chat+.011*sin(k*2.2),glance*.35,.013*cos(k*2.04))
    head.rotation.set(.011-.266*gather+.184*lift+.077*nod+.087*chat,glance*.72,-.064*sin(k*2.4)*chat)
    p.lip.scale.y=1+.75*window(2.07,2.43,2.81,3.39)+1.71*chat*(.51+.48*sin(k*12.22))
    mouth.set(0,.041,-.109).applyQuaternion(head.quaternion).add(head.position)
      .applyQuaternion(chest.quaternion).add(chest.position)
    if(drinks){
      const tilt=lift*.206+sip*.69
      utensil.rotation.set(tilt,0,0)
      // The rim touches the lower lip, then tilts while the wrist lifts.
      direction.set(0,.062,.047).applyQuaternion(utensil.quaternion)
      reach.set(.142,table+.004,-p.cupZ/size)
        .lerp(mouth.sub(direction),lift)
      reach.y+=.083*sin(lift*PI)
      utensil.position.copy(reach)
      reach.x+=.036;reach.y+=.029
    }else{
      // Reach down to the rice, pinch, lift, then withdraw the empty pair.
      const touch=window(.02,.54,.887,1.62)*(1-engaged)
      reach.set(p.dishX/size,table+(.161-.079*touch)/size,-p.dishZ/size)
        .lerp(mouth,lift)
      reach.y+=.058*sin(lift*PI)
      direction.set(-.071,-.147,-.066).lerp(axis.set(-.139,.046,.101),lift).normalize()
      utensil.quaternion.setFromUnitVectors(toward,direction)
      reach.addScaledVector(direction,-.175)
      utensil.position.copy(reach)
      p.bite.position.set(0,0,-.175)
      p.bite.scale.setScalar(max(.0001,window(.557,.707,2.405,2.71)*(1-engaged)))
    }
    handAt(p,arms[1],reach)
    reach.set(-.22-.084*chat*cos(k*3.012),table+.071+chat*(.209+.084*sin(k*3.45)),-.374-.052*chat*sin(k*2.71))
    handAt(p,arms[0],reach)
  }
  return function pose(t,day,weather){
    for(const p of list)p.face(t,p.lip?(p.lip.scale.y-1)*.38:(p.talk||0)*(.34+.32*sin(t*14+p.id)))
    const wet=!merchant&&(weather==='rain'||weather==='snow')
    for(const p of list){
      const {body,chest,head,arms,legs,x,y,z,yaw,size,id,walk=0,phase=0,talk=0}=p
      const breath=sin(t*(1.67+.21*sin(id*2))+id)
      const stride=cos(phase-.136)*walk,sway=sin(phase-.14)*walk
      p.wet=wet
      if(p.seated){
        dining(p,t,weather)
        continue
      }
      const turn=-.079*stride
      const shift=-.024*sway+.006*sin(t*.82+id)*(1-walk)
      let offset=-.007+.002*breath-.014*walk-.04*stride*stride
      for(const leg of legs){
        stepTarget(leg,phase/tau,p.strideLength||1,walk,0,false)
        const cap=underHip(leg,shift,turn,yaw,size,p.bridge,z,y,false)
        offset=softLimit(offset,cap)
      }
      body.position.set(x+shift*size*cos(yaw),y+offset*size,z-shift*size*sin(yaw))
      body.scale.setScalar(size);body.rotation.y=yaw+turn
      chest.rotation.set(-.042*walk-.022*talk+.008*breath,.163*stride+.031*breath,-.022*sway)
      head.rotation.y=-.075*stride+.089*sin(.93*t+id*2)+.105*talk*cos(2.3*t)
      head.rotation.x=.017*breath+.033*walk+.065*talk*sin(t*3.23+id)
      const swing=cos(phase-.22)*walk*(.228+.037*sin(id*7.31))
      if(p.hem)p.hem.rotation.set(-.101*walk+.016*breath,-.11*stride,.094*sway)
      for(const {s,shoulder,elbow,sleeve} of arms){
        const holding=s===1&&wet
        sleeve.rotation.set(s*.047*sway,.053*s*stride,.015*s*walk*sin(phase*2-.06))
        shoulder.rotation.set(holding?.19-.034*stride:-.121+swing*s+.123*talk,0,s*(.155+.014*breath+.026*walk+.017*sway))
        elbow.rotation.x=holding?1.47+.024*stride:.28+.074*walk+.084*s*stride+talk*(.83+.36*sin(t*3.4+id+s))
      }
      if(p.oarsman)workOar(p,t,offset)
      if(merchant&&!p.oarsman){
        const hello=p.greeting||0
        const wristY=1.12+.061*sin(t*1.48+id)
        chest.rotation.x-=hello*.067
        head.rotation.y+=hello*.086*cos(t*2.2)
        head.rotation.x+=hello*(.038+.108*sin(t*3.75))
        const rhythm=sin(t*(1.53+.118*sin(id))+.81*id)
        const phrase=smooth((rhythm+.81)*3.3)
        const stress=.48+.31*sin(t*14.2+1.53*rhythm+id)+.21*cos(23.8*t+id*.61)
        p.lip.scale.y=1+hello*2.38*stress*phrase
        for(const arm of arms){
          const s=arm.s
          const beat=sin(t*3.6+id+s)*phrase
          reach.set(s*(.19+.039*cos(1.34*t+s)+hello*(.026+.053*beat)),
            wristY+hello*(s===1?.168*phrase+.095*beat:.03+.036*beat),
            -.32-.063*hello-.048*sin(1.93*t+s))
          handAt(p,arm,reach)
        }
      }
      if(p.canopy){
        p.canopy.scale.setScalar(wet?1:.000001)
        if(wet){
          wrist.set(-.015,-.328,-.008)
          body.worldToLocal(arms[1].elbow.localToWorld(wrist))
          p.canopy.position.copy(wrist)
          p.canopy.rotation.set(.249+.021*sin(t*2+id),0,.182+.037*sin(t*1.8+id))
        }
      }
      for(const leg of legs)flexLeg(leg,.804+offset-leg.lift,turn,false)
    }
  }
}

export function vendor(T,scene,m,x,y,z,yaw,index=0){
  const id=Math.abs(Math.floor(index))%64,p={id,x,y,z,yaw}
  const pose=build(T,scene,m,[p],true)
  let then=0
  const update=(t,day,speaking=false,buyer=null)=>{
    const follow=1-Math.exp(-min(.22,max(.001,t-then))*7)
    then=t
    if(speaking)m.speaker={x,y,z,yaw,size:p.size}
    p.greeting=mix(p.greeting||0,speaking?1:0,follow)
    let turn=.161*sin(.85*t+id)
    if(speaking){
      const at=buyer||((typeof speaking==='object')?speaking:null)
      const target=at?Math.atan2(x-at.x,z-at.z):yaw
      turn=Math.atan2(sin(target-yaw),cos(target-yaw))*(1-(m.closeup||0))
    }
    p.yaw+=Math.atan2(sin(yaw+turn-p.yaw),cos(yaw+turn-p.yaw))*follow
    p.talk=.045+.91*p.greeting
    pose(t,day,'clear')
  }
  update(0,1)
  return update
}

export function people(T,scene,m,path){
  const list=[]
  function route(a,b,speed,offset,dwell,role='stroll'){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
    const heading=Math.atan2(-dx,-dz),trip=len/speed
    const id=list.length
    list.push({id,bridge:role==='bridge',baseX:a[0],baseZ:a[1],x:a[0],z:a[1],y:0,
      yaw:heading,phase:0,sx:0,sz:0,role,
      sample(t){
        const cycle=2*(trip+dwell),ticks=(t+offset)%cycle
        const back=ticks>=trip+dwell,part=back?ticks-trip-dwell:ticks
        // Coast into a halt before turning, rather than spinning mid-stride.
        const ease=min(.4,.2*trip),u=clamp(part/trip)*trip
        const d=(u<ease?u*u/(2*ease):u>trip-ease?trip-ease-(trip-u)**2/(2*ease):u-.5*ease)/(trip-ease)
        const k=back?1-d:d
        const turn=smooth((part-trip-dwell+.86)/.82)
        const converse=(role==='friends'||role==='customer')&&!back?clamp((part-trip)*3)*(1-turn):0
        this.baseX=a[0]+dx*k;this.baseZ=a[1]+dz*k
        this.yaw=heading+PI*(Number(back)+turn)
        this.talk=converse*(.57+.42*sin(2.09*t+id*3))
        this.walk=clamp(min(u/ease,(trip-u)/ease))
        this.strideLength=(.927+.294*speed+.061*sin(2.817*id))*(this.bridge?.924:1)
        this.phase=(d*len+(back?len:0))*tau/(this.strideLength*this.size)
        if(role==='stroll')this.baseZ+=.093*sin(2.9*k+id)
        if(role==='friends')this.yaw+=.104*sin(t*1.5+id)*converse
        if(role==='customer'&&!back){
          const faceCook=-Math.sign(b[0])*PI*.5
          this.yaw+=(faceCook-heading)*smooth((u/trip-.52)/.48)*(1-turn)
          this.yaw+=.06*sin(t*1.79+id)*converse
        }
      }})
  }
  route([1.046,7.63],[1.046,-7.57],.93,4.22,2.21,'bridge')
  route([-1.057,-7.4],[-1.057,7.59],1.06,2.84,2.96,'bridge')
  for(const bank of [-1,1])for(const s of [-1,1]){
    const start=bank===1?3.18:3.07
    route([s*start,bank*6.12],[s*14.39,bank*6.24],.84+.092*s+.027*bank,11.4+6.2*s+4.25*bank,1.8)
    const pause=7.2+1.08*s+.32*bank
    const offset=23+bank*5.47+s*2.57
    // The two members meet from opposite ends of a shopfront and trade gestures.
    route([s*7.04,bank*8.14],[s*8.34,bank*8.02],.68,offset,pause,'friends')
    route([s*11.32,bank*7.93],[s*10.02,bank*8.05],.68,offset,pause,'friends')
  }
  for(const s of [-1,1]){
    route([s*2.07,10.18],[s*2.70,12.21],.72,5.73+s*1.62,6.64,'customer')
    const id=list.length
    list.push({id,baseX:1.76*s,baseZ:-9.073,x:s*1.76,y:0,z:-9.073,sx:0,sz:0,role:'browse',
      sample(t){this.yaw=.19*s+.16*sin(t*.6+id);this.talk=.34+.29*sin(1.72*t+id)}})
    route([s*17.66,s*7.05],[s*25.04,s*7.12],1.02,10.3+s*5.24,2.45,'far')
  }
  for(const s of [-1,1]){
    route([-10.4,38.67*s],[-3.3,38.67*s],.78,12.2+s*2.9,1.93,'far')
    route([14,38.65*s],[30.7,38.65*s],.94,13.2+s*8.2,2.81,'far')
    route([53.58*s,18.21],[53.58*s,8.42],.77,5.3+s*2.7,2.91,'far')
    route([53.72*s,-9.62],[53.72*s,-21.62],1.01,9.53+s*5.54,3.27,'far')
  }
  const pose=build(T,scene,m,list)
  let previous
  const update=(t,day,weather,position)=>{
    const dt=previous===undefined?.16:max(0,min(.2,t-previous))
    previous=t
    for(const p of list){
      p.sample(t)
      let ax=0,az=0
      if(position&&p.role!=='far'){
        const x=p.baseX-position.x,z=p.baseZ-position.z
        const turn=1-smooth((Math.hypot(x,z)-.34)/1.19)
        if(p.bridge)ax=turn*(p.baseX>0?1:-1)*.31
        else{
          const side=p.role==='browse'?Math.sign(x)||1:0
          ax=.42*turn*side
          az=(p.role==='browse'?.56:p.role==='customer'?.22:p.baseZ>0?.52:-.52)*turn
        }
      }
      p.sx=mix(p.sx,ax,1-Math.exp(-dt*7));p.sz=mix(p.sz,az,1-Math.exp(-dt*7))
      let x=p.baseX+p.sx,z=p.baseZ+p.sz
      if(p.role!=='far'){
        const h=p.bridge?arch(z):0
        if(path.levelAt(x,z,h)===undefined){
          x=p.baseX;z=p.baseZ
          if(path.levelAt(x,z,h)===undefined){
            // Recover within the same pedestrian lane if the stall footprint changes.
            const bank=Math.sign(z)
            for(const amount of [.19,-.19,.36,-.36,.55,-.55,.75,-.75]){
              const candidate=z+amount*bank
              if(path.levelAt(x,candidate,h)!==undefined){z=candidate;break}
            }
            if(path.levelAt(x,z,h)===undefined){x=p.x;z=p.z}
          }
        }
      }
      p.x=x;p.z=z;p.y=p.bridge?arch(z):0
    }
    pose(t,day,weather)
  }
  update(0,1,'clear')
  return update
}

export function boatman(T,boat,m){
  const man={id:5,x:-1.13,y:.287,z:0,yaw:-.358,oarsman:true,rowing:false}
  const pose=build(T,boat,m,[man],true)
  const update=(t,day,rowing)=>{
    man.rowing=rowing
    pose(t,day,'clear')
  }
  update(0,1,false)
  return update
}

// Banquet seats are aligned to the finished benches, stools and individual
// place settings in banquet.js. Tables 0 and 3 reserve south and east for the
// player and camera. A person faces local -Z before yaw is applied.
export function guests(T,hall,quay,m){
  const inside=[],outside=[]
  function diner(table,id,x,z,yaw,drinks,dishX=.133,dishZ=.502,gaze=.42,bench=false,host=false){
    const tea=table===6
    const person={
      id,x,y:0,z,yaw,table,drinks,dishX,dishZ,gaze,host,seated:true,
      seat:tea?.472:bench?.446:.439,surface:tea?.672:.823,
      cupZ:tea?.439:.395
    }
    ;(tea?outside:inside).push(person)
  }
  diner(0,0,-4.49,3.188,PI,false,.169,.492,.54,true,true)
  diner(0,7,-5.610,4.310,-PI/2,true,.025,.513,-.47)
  diner(1,2,4.524,5.377,-.29,true,.1,.59,.55)
  diner(1,5,5.510,4.48,1.96,false,.087,.638,-.51)
  diner(1,8,4.987,3.22,PI,true,.043,.533,.42)
  diner(1,3,3.632,3.406,-2.36,false,.121,.518,-.47)
  diner(2,4,-6.375,-.88,PI,false,.134,.510,.38,true)
  diner(2,9,-7.406,.135,-PI/2,true,.14,.528,-.36)
  diner(2,6,-6.126,1.261,0,false,.135,.491,-.49,true)
  diner(3,1,6.145,-.878,PI,true,.154,.508,.45,true,true)
  diner(3,12,5.055,.312,-1.30,false,.107,.487,-.54)
  diner(4,14,-7.772,-2.495,.019,true,.076,.622,-.49)
  diner(4,13,-6.786,-3.419,1.471,true,.158,.577,.53)
  diner(4,10,-7.323,-4.661,PI,false,.088,.62,-.53)
  diner(4,19,-8.697,-4.526,-2.4,false,.101,.566,.48)
  diner(5,16,7.758,-4.715,PI,false,.117,.495,.45,true)
  diner(5,15,6.72,-3.61,-1.41,false,.12,.47,-.38)
  diner(5,18,8.039,-2.586,0,true,.12,.509,-.42,true)
  diner(5,17,9.058,-3.51,1.36,false,.124,.498,-.33)
  diner(6,22,-7.32,-13.779,PI,true,.14,.419,-.32)
  const hallPose=build(T,hall,m,inside),shopPose=build(T,quay,m,outside)
  const innkeeper=vendor(T,hall,m,.74,0,-7.18,PI,3)
  // Soft occlusion at the exact seat and table heights complements foot shadows.
  function ambient(scene,list){
    const plane=new T.InstancedMesh(new T.PlaneGeometry(1,1),
      new T.MeshBasicMaterial({map:m.halo,color:0x1c0d06,transparent:true,depthWrite:false,opacity:.69}),list.length*2)
    plane.name='Seat and forearm contact'
    const dummy=new T.Object3D()
    for(const [i,p] of list.entries()){
      dummy.rotation.set(-PI/2,p.yaw,0,'YXZ')
      dummy.position.set(p.x,p.seat+.004,p.z)
      dummy.scale.set(.684,.424,1);dummy.updateMatrix();plane.setMatrixAt(i*2,dummy.matrix)
      dummy.position.set(p.x-.422*sin(p.yaw),p.surface+.005,p.z-.422*cos(p.yaw))
      dummy.scale.set(.758,.293,1);dummy.updateMatrix();plane.setMatrixAt(i*2+1,dummy.matrix)
    }
    scene.add(plane)
  }
  ambient(hall,inside);ambient(quay,outside)
  function update(time,day,exterior,talkingTable=-1,speaking=-1){
    if(exterior)shopPose(time,day,-1)
    else{
      hallPose(time,day,talkingTable)
      innkeeper(time,day,speaking===11)
    }
  }
  update(0,1,false);update(0,1,true)
  return update
}
