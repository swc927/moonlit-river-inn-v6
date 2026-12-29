// Local +Z points out over the water. Share the main town's materials, window
// atlas and geometry batches so each bend can be culled independently.
import {waterGate} from './canal-gates.js'
export function waterfront(T,m,kit){
  const {creeper,balconyLife,put,local,box,row,roof,balcony,sign,lantern,beyond,flush,wall,trim,ink,stone,rnd,cylinder}=kit
  const pi=Math.PI,sides=[-1,1]
  const damp=stone.clone();damp.color.multiplyScalar(.37)
  const chalk=wall.clone();chalk.color.multiplyScalar(.72)
  const indigo=m.silk.clone()
  indigo.map=m.silk.map.clone()
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512
  const g=canvas.getContext('2d')
  g.fillStyle='#203658';g.fillRect(0,0,512,512)
  g.fillStyle='#b8cbd5'
  for(let j=0;j<=8;j++)for(let k=0;k<=8;k++){
    g.save();g.translate(64*k,64*j)
    for(let l=0;l<8;l++){
      g.rotate(pi/4);g.beginPath();g.ellipse(0,14,2.5,8,0,0,2*pi);g.fill()
      g.fillRect(-1,26,2,2)
    }
    g.restore()
  }
  indigo.map.image=canvas;indigo.map.needsUpdate=true
  const dyers=[indigo,m.silk,indigo]
  function edge(w,outer=false){
    box(stone,0,-.4,-.17,w,.79,.44)
    box(damp,0,-.56,.05,w,.24,.037)
    const count=Math.round(w/1.02)
    for(let j=0;j<count;j++){
      const x=w*((j+.5)/count-.5)
      box(chalk,x,.004,.004,w/count-.014,.126,.39)
      if(j%4===1&&outer){
        box(stone,x,.255,0,.19,.53,.19)
        box(chalk,x,.539,0,.257,.089,.249)
      }
    }
  }
  function house(w,i,dyer,mill){
    const wood=[m.dark,m.wood,m.red,m.dark][i%4], h=[5.98,6.68,3.62,5.84,6.29,3.94,7.18][i%7]
    const eave=3.095
    const panel=w-.51
    box(wall,0,h*.5,-2.18,w,h,4.36)
    box(stone,0,.35,.019,w,.7,.096)
    box(ink,0,.723,.053,w,.107,.119)
    // Trade fronts alternate with quieter workshops and walled homes.
    const gallery=!dyer&&(i%4===1||i%5===2)
    const home=!mill&&!dyer&&(i%6===4||i%7===3)
    if(home){
      const shift=i%2?1.229:-1.229
      local(shift,0,0,0,()=>{
        row(1.847,1.672,1.297,3,i%4)
        roof(2.151,.497,2.45,.159,.479,10,.083)
      })
      put(trim,new T.TorusGeometry(.549,.052,6,28),-shift,1.633,.065)
      put(ink,new T.CircleGeometry(.536,28),-shift,1.633,.047)
      for(let j=-2;j<=2;j++)box(m.wood,-shift+j*.161,1.633,.082,.043,2*Math.sqrt(.505**2-(j*.161)**2),.047)
      for(const delta of [-.22,.22])box(m.wood,-shift,1.633+delta,.091,.958,.039,.039)
    }else row(panel,1.475,1.493,Math.round(panel/.69),i%3)
    for(const s of sides){
      const x=s*(w/2-.175)
      box(wood,x,h/2,.124,.184,h,.242)
      box(stone,x,.251,.117,.278,.5,.319)
      box(wood,x,2.91,.417,.165,.164,1.037)
      for(let k=0;k<3;k++)box(wood,x,2.71+k*.092,.253+.046*k,.25,.12,.34+.19*k)
      if((!mill||s>0)&&!home&&(!gallery||s<0))lantern(x-s*.528,2.444,.85,.86+rnd()*.26)
      if(gallery){
        box(m.dark,x,1.456,1.079,.148,2.972,.154)
        box(stone,x,.157,1.079,.219,.321,.216)
        box(m.dark,x-s*.31,2.662,1.079,.976,.097,.102,0,-s*.706)
        box(m.wood,x,2.614,.858,.111,.112,.684,-.706)
      }
    }
    if(gallery){
      roof(w+.118,1.504,2.973,.397,1.468,14,.128)
      box(ink,0,2.894,1.139,w,.149,.177)
      for(let j=0;j<12;j++)box(m.dark,(j-5.5)*w/12,3.027,.713,.079,.094,1.38,.191)
      creeper(w*.381,2.96,1.417,.96,1.204,i)
    }
    if(!home){
      box(ink,0,2.708,.079,w,.84,.134)
      if(i%3!==2&&!gallery)sign(i%20,w)
    }else{
      box(ink,0,2.841,.071,w,.111,.157)
      creeper(w*.39,2.922,.307,1.19,2.144,i)
    }
    if(i%3!==1&&!home){
      box(m.dark,0,1.213,.139,1.483,2.26,.134)
      for(const s of sides){
        box(wood,s*.361,1.222,.214,.692,2.16,.08)
        for(let k=0;k<4;k++)box(m.dark,s*(.088+k*.176),1.252,.25,.022,2.062,.02)
        for(const y of [.38,1.7,2.19])box(ink,s*.361,y,.274,.694,.059,.062)
        cylinder(m.brass,s*.148,1.04,.307,.042,.086)
        put(m.brass,new T.TorusGeometry(.072,.011,4,12),s*.148,.976,.352)
      }
      for(let j=0;j<3;j++)box(stone,0,.121-j*.113,.37+.317*j,1.69,.15,.33)
    }
    for(const side of sides)local(side*w*.5,0,-2.19,side*pi*.5,()=>{
      box(stone,0,.472,0,4.35,.95,.097)
      box(m.dark,0,2.79,.01,4.33,.117,.074)
      row(1.75,1.84,1.36,3,2)
      roof(2.135,.467,2.654,.161,.422,8,.086)
    })
    if(h>5){
      const bw=home?panel*.51:panel-.29
      local(home?.584:0,0,0,0,()=>row(bw,h-1.327,home?1.417:1.719,home?4:7,(i+1)%3))
      if(i%3!==0&&!home){
        balcony(w-.21,3.364,wood)
        if(!dyer&&i%2!==0)balconyLife(w-.21,3.364,i)
      }
      else if(!gallery)roof(w+.16,1.204,eave,.389,1.11,11,.157)
      if(home)creeper(-w*.32,h-.112,.362,1.389,2.284,i+4)
      if(dyer){
        box(m.wood,0,5.05,.885,w,.055,.073)
        for(const s of sides)box(m.wood,s*(w*.5-.135),5.05,.47,.06,.055,.89)
        for(let j=0;j<3;j++){
          const x=(j-1)*1.073,length=2.12+rnd()*.71
          box(dyers[j],x,5.06-length/2,.918,.88,length,.032,-.033*j)
          for(let k=0;k<3;k++)box(chalk,x,5.06-length+.076+.053*k,.94+j*length*.016,.88,.021,.036)
        }
      }
    }
    box(ink,0,h-.181,0,w,.24,.365)
    roof(w+.265,3.23,h,1.31,1.05,14,.23+rnd()*.23)
    local(0,0,-4.36,pi,()=>roof(w+.265,3.23,h,1.31,1.05,9))
    box(trim,0,h+1.378,-2.18,w+.37,.176,.247)
    for(const s of sides){
      box(trim,s*(w/2+.1),h+1.553,-2.18,.124,.173,.208,0,s*.47)
      // Rendered end wall beneath the two pitches, with a continuous cap.
      local(s*(w/2-.031),0,-2.18,s*pi/2,()=>{
        const end=new T.PlaneGeometry(4.46,1,6,1)
        const p=end.attributes.position
        for(let j=0;j<7;j++){
          const a=1-Math.abs(j-3)/3
          p.setY(j,h+.207+1.147*(.52*a+.48*a*a))
          p.setY(j+7,h-.024)
        }
        end.computeVertexNormals();put(wall,end,0,0,.093)
        for(const q of sides)box(trim,q*1.094,h+.778,.094,2.529,.104,.132,0,-q*.482)
      })
    }
  }
  function wharf(x,z,a,w){
    local(x,0,z,a,()=>{
      for(let i=0;i<11;i++)box(m.wood,0,-.019,.1+i*.182,w,.103,.174)
      for(const s of sides){
        for(const q of [.4,1.823]){
          const x=(w/2-.125)*s
          cylinder(m.dark,x,-.168,q,.106,1.34)
          for(let j=0;j<4;j++)cylinder(m.rope,x,.284+j*.033,q,.119,.027)
        }
        box(m.dark,s*(w/2-.119),-.127,1,.183,.147,2.02)
      }
      for(let j=0;j<4;j++){
        const x=w*.31-.522*(j%2),z=.59+.46*Math.floor(j/2)
        cylinder(m.wood,x,.213,z,.193,.33,14,.236)
        for(const y of [.116,.349])cylinder(m.rope,x,y,z,y<.2?.211:.238,.03)
        cylinder(ink,x,.371,z,.212,.024)
      }
    })
  }
  for(const s of sides){
    const front=s>0?0:pi
    local(0,0,s*23.957,front,()=>edge(76))
    for(let i=-6;i<=6;i++){
      const x=i*5.79
      const offset=(i===3||i===-3||Math.abs(i)===6)?1.43:.78+rnd()*.49
      const id=i+6+(s<0?5:0)
      local(x,0,s*(23.92-offset),front,()=>house(5.714,id,s<0&&i>=3,s>0&&i===-4))
      if((i%4===1&&i!==5)||i===-2)wharf(x,s*23.875,front,3.46)
    }
    flush()
    for(const sign of sides){
      local(38*s,0,14.26*sign,s*pi/2,()=>edge(19.32))
      for(let i=1;i<3;i++){
        const z=sign*(7.69+i*6.25)
        local(s*36.85,0,z,s*pi/2,()=>house(6.143,Math.floor(9+sign*3+s+i),false,false))
        if(i===1)wharf(38*s,z,s*pi/2,4.07)
      }
    }
    waterGate(T,m,kit,s)
    flush()
    // Distant garden courts across the channel. Gaps between the roofs give
    // the pagoda and the hazy mountain ridges a legible silhouette.
    function court(x,z,w,h){
      beyond(x,z,0,w,h)
      local(x,0,z,0,()=>{
        box(stone,0,.497,.038,w,.956,.085)
        if(h>5.1){
          row(w-.634,1.812,1.548,6,2)
          roof(w+.158,.965,2.871,.372,.899,9,.16)
        }
        for(const side of sides)box(m.dark,side*(w/2-.136),1.43,.078,.167,2.89,.221)
        if(h>5.7)balcony(w-.193,3.139,m.dark)
      })
    }
    local(0,0,s*37.5,front+pi,()=>{
      box(damp,0,-.427,-14,104,.84,28);edge(104,true)
      for(let j=-9;j<=9;j++){
        const x=j*5.45
        box(chalk,x,.69,-2.14,5.44,1.38,.26)
        roof(5.52,.524,1.41,.22,-1.71,6,.09)
        if(j%3===1||j%3===-1)lantern(x,1.042,-1.72,.7)
        if(j%4)creeper(x+1.68,1.42,-1.676,1.491,.9+.28*Math.cos(j*2.8),j)
        if(Math.abs(j)>1&&j%5!==0)court(x,-3-rnd()*2.9,5.37,3.7+3.6*rnd())
      }
    })
    local(s*52,0,0,-s*pi/2,()=>{
      box(damp,0,-.431,-12,130,.84,24);edge(75,true)
      for(let j=-6;j<=6;j++){
        const x=j*5.54
        if(j%3)court(x,-2-rnd()*2,5.37,3.51+3.9*rnd())
        else local(x,0,-2.526,0,()=>house(5.37,7+j,false,false))
      }
    })
    flush()
  }
}
