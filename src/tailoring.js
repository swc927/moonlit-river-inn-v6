// Small indexed surfaces shared by the rigid player rig and the crowd skin.
function surface(T){
  const pos=[],uv=[],index=[]
  return {
    point(x,y,z,a,b,width){
      const n=pos.length/3
      pos.push(x,y,z);uv.push(a,b)
      if(a>0&&b>0)index.push(n-width-1,n-width,n,n-width-1,n,n-1)
    },
    geometry(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(index);g.computeVertexNormals()
      return g
    }
  }
}

// Local Y follows the forearm toward the wrist. The fingers shorten from
// the middle knuckle to the little finger, with staggered flexion at each joint.
export function handMesh(T,side,fine=false){
  const hand=surface(T)
  function profile(sections,n){
    for(let j=0;j<sections.length;j++){
      const [y,x,z,rx,rz,angle=0]=sections[j]
      for(let i=0;i<=n;i++){
        const u=i/n,a=Math.PI*2*u
        const radius=Math.sin(a)*rx
        hand.point(-side*x+radius*Math.cos(angle),y-side*radius*Math.sin(angle),
          z+Math.cos(a)*rz,u,j/(sections.length-1),n+1)
      }
    }
  }
  profile([[-.021,.002,.001,0,0],[-.016,.002,.001,.015,.028],[-.009,0,0,.018,.034],[.005,.001,-.001,.021,.036],
    [.028,.002,-.002,.021,.034],[.053,0,0,.018,.026],[.067,0,0,.019,.026],[.094,0,0,.022,.033]],fine?16:10)
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.016,k=[.93,1,.96,.78][i],h=i===3?.004:0
    const curl=.032+i*.0023
    profile([[-.013-.056*k+h,curl+.007,z*.82,0,0,1.42],
      [-.013-.056*k+h,curl+.004,z*.82,.006,.0059,1.37],
      [-.013-.054*k+h,curl-.001,z*.84,.0085,.0072,1.23],
      [-.013-.05*k+h,curl*.68,z*.87,.009,.0072,.99],
      [-.013-.042*k+h,curl*.34,z*.91,.009,.0074,.63],[-.013-.029*k+h,.004,z,.009,.0076,.3],
      [-.013-.021*k+h,.001,z,.01,.0082,.18],[-.003,.001,z,.011,.0088]],fine?9:6)
  }
  profile([[-.036,.033,-.025,0,0,.46],[-.032,.032,-.028,.008,.008,.4],[-.026,.03,-.03,.01,.01,.34],
    [-.012,.024,-.037,.011,.011],[.002,.018,-.037,.013,.011],
    [.022,.012,-.027,.015,.013],[.041,.005,-.019,.013,.013]],fine?10:7)
  return hand.geometry()
}

// A narrow piping strip follows the same centreline as its folded lapel.
export function facing(T,points,width,shift=0,raise=0,n=16){
  const cloth=surface(T),curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const sections=width>.018?5:1
  for(let j=0;j<=n;j++){
    const v=j/n,p=curve.getPoint(v),d=curve.getTangent(v)
    const scale=1/Math.max(.25,Math.hypot(d.x,d.y))
    for(let k=0;k<=sections;k++){
      const u=k/sections,side=shift+(.5-u)*width
      const fold=width*(.085*Math.sin(u*Math.PI)+.052*Math.sin(u*Math.PI*3))
      cloth.point(p.x+d.y*scale*side,p.y-d.x*scale*side,p.z-raise-fold,u,v,sections+1)
    }
  }
  return cloth.geometry()
}

// A brocade band of paired lotus buds, pearl stitches, scrolling stems and
// alternating pale threads. The neutral atlas is tinted with each person's dye.
export function embroidery(c,x,y,width,height,indigo=false){
  c.save();c.translate(x,y);c.scale(width/1024,height/512)
  const pale=indigo?'#e4c384':'#fff7d3',light=indigo?'#9ae3cd':'#fffdef'
  const dark=indigo?'#08212a':'#50392c',bright=indigo?'#64c8b6':'#f7efdf'
  c.lineCap='round';c.lineJoin='round'
  for(let j=0;j<16;j++){
    c.save();c.translate(j*64+32,394+7*(j%2));c.scale(j%2?-1:1,1)
    c.strokeStyle=dark;c.lineWidth=4;c.globalAlpha=.43
    for(let layer=0;layer<2;layer++){
      if(layer){c.strokeStyle=pale;c.lineWidth=1.58;c.globalAlpha=indigo?.86:.98}
      c.beginPath();c.moveTo(-32,25);c.bezierCurveTo(-56,-3,-19,-20,-15,6)
      c.bezierCurveTo(-15,21,-31,13,-26,6);c.moveTo(-21,27)
      c.bezierCurveTo(-2,27,25,9,28,-18);c.bezierCurveTo(39,-45,5,-42,12,-28);c.stroke()
      c.beginPath();c.moveTo(-6,15);c.quadraticCurveTo(-1,9,-17,-19)
      c.quadraticCurveTo(-3,-18,2,-4);c.quadraticCurveTo(1,-23,6,-30)
      c.quadraticCurveTo(17,-16,6,-4);c.quadraticCurveTo(17,-19,24,-12)
      c.quadraticCurveTo(12,11,-6,15);c.stroke()
    }
    c.globalAlpha=.69;c.fillStyle=bright
    for(const [px,py,r] of [[-29,-16,2.42],[-23,-23,1.61],[14,21,3.34],[21,17,1.72],[17,-26,2]]){
      c.beginPath();c.arc(px,py,r,0,2*Math.PI);c.fill()
    }
    c.restore()
  }
  if(!indigo){
    c.fillStyle=dark;c.globalAlpha=.74;c.fillRect(0,441,1024,49)
    for(let i=0;i<32;i++){
      c.save();c.translate(32*i,449)
      c.globalAlpha=.97;c.strokeStyle=pale;c.lineWidth=2.6
      c.beginPath();c.moveTo(0,0);c.lineTo(26,0);c.lineTo(26,19);c.lineTo(12,19);c.lineTo(12,13);c.lineTo(18,13)
      c.moveTo(32,27);c.lineTo(5,27);c.lineTo(5,7);c.lineTo(19,7);c.stroke();c.restore()
    }
  }
  c.globalAlpha=.84;c.fillStyle=pale
  for(const k of [437,442,493])c.fillRect(0,k,1024,1.63)
  for(let i=0;i<256;i++)c.fillRect(4*i,430,2,1.8)
  for(let i=0;i<1024;i++){
    c.globalAlpha=.028+.012*Math.cos(i*3.91)
    c.fillStyle=i%2?light:dark;c.fillRect(i,0,.76,512)
  }
  c.restore()
}
