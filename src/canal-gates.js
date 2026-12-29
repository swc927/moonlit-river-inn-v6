// Canal-facing gatehouses sit on the existing abutments. All timbers across
// the channel are above the highest lamp on the stone bridge.
export function waterGate(T,m,k,side){
  const {local,box,row,roof,lantern,wall,trim,ink,stone,cylinder,put,plane,paint,standard}=k
  const pi=Math.PI,signs=[-1,1],east=side>0,x=34.55*side
  const dark=m.dark,frame=east?m.red:m.wood
  const tablet=paint(896,256,(c,w,h)=>{
    c.fillStyle='#251c19';c.fillRect(0,0,w,h)
    c.strokeStyle='#d3995e';c.lineWidth=6;c.strokeRect(12,12,w-24,h-24)
    c.lineWidth=2;c.strokeRect(23,22,w-46,h-44)
    c.fillStyle='#e4c078';c.font='174px Brush,"Kaiti SC",serif'
    c.textBaseline='middle';c.textAlign='center'
    const title=east?'东水关':'西津渡'
    for(let j=0;j<3;j++)c.fillText(title[j],241+j*207,122)
    for(const sx of signs)for(const sy of signs){
      c.save();c.translate(448+sx*361,128+sy*59);c.rotate(pi/4)
      for(const w of [22,38,56])c.strokeRect(-w/2,-w/2,w,w)
      c.restore()
    }
  })
  const name=standard(0xffffff,{map:tablet,emissiveMap:tablet,emissive:0xffbe72,emissiveIntensity:.38,roughness:.54})
  function brackets(x,h,z){
    for(let i=0;i<3;i++){
      const y=h+i*.139
      box(dark,x,y,z+.122*i,.332,.148,.361+.209*i)
      box(frame,x,y+.065,z+.145+.224*i,.524+.21*i,.073,.136)
      for(const s of signs)box(dark,x+s*(.197+.11*i),y+.111,z+.188+.229*i,.079,.156,.184)
    }
  }
  for(const s of signs){
    const h=east?5.594:s>0?4.243:5.783,w=5.954,z=s*7.712
    box(wall,x,h/2,z,5.371,h,w)
    if(s!==side)local(x+side*2.696,0,z,side*pi/2,()=>k.creeper(2.356*s,h-.192,.424,1.34,1.87,side+2))
    box(stone,x,.413,z,5.415,.826,w+.107)
    // The street side and the water side have different shutters and lanterns.
    for(const a of signs)local(x+a*2.696,0,z,a*pi/2,()=>{
      const high=h>5
      for(const b of signs){
        box(dark,b*2.771,h*.5,.115,.216,h,.246)
        box(stone,b*2.772,.513,.122,.344,1.027,.361)
        brackets(b*2.575,h-.439,.091)
      }
      row(4.02,1.871,1.612,6,a<0?1:3)
      if(high){
        row(4.652,4.35,1.306,8,s<0?1:0)
        box(ink,0,3.367,.138,5.981,.185,.284)
        roof(w+.123,1.132,2.988,.43,1.08,14,.167)
        for(const p of signs)box(dark,p*1.68,2.81,.491,.096,.102,1.121,-.41)
      }
      if(!east){
        box(dark,0,high?3.068:3.254,.441,2.286,.64,.255)
        plane(name,0,high?3.068:3.254,.576,2.184,.561)
      }
      for(const p of signs)lantern(p*2.133,high?2.465:3.029,.649,1.14)
      box(dark,0,h-.167,.176,w,.169,.319)
      roof(w+.397,3.68,h,1.64,.984,16,.379)
    })
    box(trim,x,h+1.72,z,.292,.185,w+.62)
    for(const a of signs)local(x,0,z+a*w/2,a>0?0:pi,()=>{
      // Stepped firewalls project through the ridge and close the roof ends.
      for(let i=0;i<3;i++){
        const dy=.667*(i+1),width=5.51-1.484*i
        box(wall,0,h+dy/2,.012*i,width,dy,.137)
        box(trim,0,h+dy,.012*i,width+.161,.132,.239)
        box(trim,0,h+dy+.083,.012*i,width+.247,.054,.306)
      }
      put(trim,new T.TorusGeometry(.307,.052,5,24),0,h+.746,.106)
      put(ink,new T.CircleGeometry(.282,22),0,h+.746,.097)
      for(const d of signs)box(m.wood,0,h+.746,.143,.044,.524,.041,0,d*pi/4)
      if(a===s)row(3.23,1.834,1.425,5,3)
      else{
        for(const p of signs)box(dark,p*2.394,h/2,.088,.221,h,.182)
        if(h>5)row(3.11,4.178,1.259,4,2)
        box(ink,0,2.97,.095,5.373,.226,.192)
      }
    })
  }
  if(!east)return
  for(const a of signs)local(x+a*.943,0,0,a*pi/2,()=>{
    for(const s of signs){
      const dx=4.332*s
      box(stone,dx,2.458,0,.637,1.064,.65)
      for(const y of [2.226,2.937,3.173])box(stone,dx,y,0,.723,.155,.734)
      cylinder(frame,dx,4.794,0,.217,3.46,12,.174)
      for(const y of [3.29,6.141,6.331])cylinder(m.brass,dx,y,0,.222,.056,12)
      box(dark,dx-.582*s,5.852,0,1.837,.208,.236,0,-.757*s)
      box(m.wood,dx-.452*s,6.421,.03,1.21,.328,.262)
      for(const j of [1.769,3.912])brackets(j*s,6.95,.064)
      for(let i=0;i<3;i++){
        const xx=s*(2.282+i*.629)
        lantern(xx,6.007-.143*Math.sin(i*1.57),.695,.91)
        box(ink,xx,6.401,.341,.071,.074,.877)
      }
    }
    box(dark,0,6.482,0,9.397,.264,.478)
    box(frame,0,6.997,0,9.473,.861,.237)
    box(m.brass,0,6.583,.145,9.304,.036,.229)
    box(ink,0,6.976,.175,3.357,.931,.142)
    plane(name,0,6.969,.259,3.214,.834)
    for(let i=-8;i<=8;i++)box(dark,i*.524,7.347,.572,.097,.117,1.367,.192)
    roof(10.524,2.374,7.393,1.148,1.431,18,.708)
  })
  for(let i=-8;i<=8;i++)box(dark,x,7.212,i*.522,2.09,.167,.223)
  box(dark,x,7.306,0,2.047,.091,9.286)
  box(trim,x,8.644,0,.283,.215,10.741)
  for(const a of signs){
    box(trim,x,8.821,a*5.234,.266,.178,.887,-a*.437)
    cylinder(trim,x,9.01,a*5.519,.155,.42,8,.048)
  }
}
