import {walkingShadows} from './walking-shadows.js'
import {basket} from './basket.js'
import {guests} from './people.js'
import {serving} from './serving.js'
import {supper,indoorGoal} from './supper.js'
import {tables,price} from './neighbours.js'
import {lanternLight} from './glow.js'
import {trip,chase,jetty,length as rideTime,riverChart,district} from './voyage.js'
import {stalls} from './hawkers.js'
import {shopAt} from './passage.js'
import {createQuay} from './quay.js'
import {setupSound} from './music.js'
import {passage,outsidePath,outerDoor,span,doorwayRoute,arch} from './passage.js'
import {parasols,carry} from './parasols.js'
import * as T from 'three'
import {makeTraveller} from './traveller.js'
import {makeBanquet} from './banquet.js'
import {makeCounter} from './counter.js'
import {scenery} from './scenery.js'
import {createPath,stairX,footZ,topZ,halfWidth,floorY,doorZ} from './path.js'
import {materials,lacquer} from './materials.js'
import {construct} from './structure.js'
import {light} from './light.js'

const $=id=>document.getElementById(id), clamp=T.MathUtils.clamp, {sin,cos,PI}=Math
const icons={
 boat:'M2 15h20l-4 5H6zM6 15v-3a6 6 0 0 1 12 0v3M2 22h20M15 6V2m-2 2h4',
 market:'M4 11v10h16V11M2 9l3-6h14l3 6a3 3 0 0 1-5 2 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-2M9 21v-6h6v6',
 parasol:'M2 12C2 2 22 2 22 12C20 10 18 10 16 12C14 10 10 10 8 12C6 10 4 10 2 12ZM8 12Q8 6 12 4Q16 6 16 12M12 3v1m0 7v8a2 2 0 0 1-4 0',
 door:'M11 21H4V3h8M9 12h13m-5-5 5 5-5 5',
 music:'M9 17V5L20 3V15M9 17a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0M9 9l11-2',
 sun:'M17 12a5 5 0 1 1-10 0a5 5 0 0 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 moon:'M21 14A9.3 9.3 0 1 1 10 3a8 8 0 0 0 11 11Z',
 play:'M6 4L20 12 6 20Z',pause:'M8 5V19M16 5V19',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 1 1-14 0ZM12 6v4',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0',
 sliders:'M4 7h3m5 0h8M4 17h9m5 0h2M12 7a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0',
 help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.3 2.7Q12 12 12 14M12 17v.1',
 full:'M3 9V3h6M15 3h6v6m0 6v6h-6m-6 0H3v-6',
 hide:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M8 12h8',
 route:'M7 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M7 18h10a3 3 0 0 0 0-6H7A3 3 0 0 1 7 6h10M17 6a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const pressed=(id,state)=>$(id).setAttribute('aria-pressed',String(state))
async function start(){
  const canvas=$('world')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
  const luminous=lanternLight(renderer)
  const hall=new T.Scene(),quay=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.045,146)
  const inside=createPath(),outside=outsidePath()
  let path=inside,scene=hall,out=false,snow=false,drizzle=true,hasUmbrella=true,journey=null,drift=0,still=0
  const face=new FontFace('Brush','url('+assets['brush.woff2']+')')
  await face.load();document.fonts.add(face)
  const m=await materials(assets)
  const sky=scenery(T,scene,false,m),fixtures=construct(scene,m,path),bar=makeCounter(T,scene,m)
  const meals=makeBanquet(T,scene,m,path.block)
  const display=parasols(T,scene,m,path.block,false)
  const traveller=makeTraveller(T,m.portraits),umbrella=carry(T,traveller)
  const pack=basket(T,traveller,m)
  scene.add(traveller.root)
  const sun=light(scene,m,renderer),reflection=lacquer(scene,m,renderer,path)
  const street=createQuay(quay,m,outside,renderer)
  const diners=guests(T,hall,quay,m),tray=serving(T,hall,m)
  const reveal=passage(renderer,hall,quay,m)
  const sound=setupSound($,assets)
  const humanShadow=walkingShadows(T,hall,quay,traveller)
  const chart=riverChart($('chart'))
  const pos={x:0,y:0,z:5.74}, keys=new Set()
  let yaw=0,pitch=.033,distance=4.14,first=false,cycling=false,hour=19.2,look=null,clean=false
  let time=0,shadowSeat,oldShadow=null,bearing=0,smoothY=0,travel=0,stickX=0,stickY=0
  let destination=null,ride=null,lookClose=false,roomFollow=false
  let tour=-1,wait=0,autoZoom=4.14
  const route=[[0,2.04,0,.12],[3.42,2.04,0,.14],[3.42,-6.48,0,-.062],[.01,-6.48,PI,.32,4.6],[-3.42,-6.48,PI,.18],[-3.42,2.04,PI,.54],[0,2.04,PI,.12],[0,5.74,0,.033,1.8]]
  const mixAngle=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t
  const stairs=()=>!out&&Math.abs(Math.abs(pos.x)-stairX)<halfWidth && pos.z>=topZ-.1&&pos.z<=footZ+.1
  const guide=(on=false)=>{
    destination=null;journey=null;still=0;drift=0;refreshExit()
    tour=on?0:-1;wait=0;pressed('tour',on)
    $('tour').querySelector('b').textContent=on?'Stop walk':'Guided walk'
  }
  function switchView(state=!first){
    first=state;$('view').querySelector('b').textContent=first?'Third person':'First person'
    pressed('view',first)
  }
  const dining=supper({$,pos,sound,walkTo,guide,closeMenus,switchView,
    getState:()=>({out,hour,snow,ride,touring:!!journey||tour>=0}),
    turn(a,b,close=false){keys.clear();stickX=stickY=0;yaw=a;pitch=b;lookClose=close;roomFollow=false;distance=4.14}
  })
  function resetSeat(){
    if(dining.seated){
      traveller.dine(0);oldShadow=null;autoZoom=2.14
    }
    dining.leave()
  }
  function refreshExit(){
    $('leave').querySelector('b').textContent=journey?'Stop walk':out?'Enter inn':'Walk outside'
    $('tour').hidden=out
    $('leave').hidden=!!ride
    $('boat').querySelector('b').textContent=ride?'Leave boat':destination===jetty?'Stop walk':'Boat ride'
    $('moor').hidden=!ride
    chart(ride)
    if(ride)$('moor').textContent=ride.pause?'Resume':'Pause'
    $('places').hidden=!!ride
    $('joystick').hidden=!!ride
    $('hints').hidden=!!ride
    $('parasol').hidden=$('weather').hidden=$('snow').hidden=!out
    if(ride)$('parasol').hidden=true
    pressed('snow',snow)
    pressed('leave',!!journey);pressed('weather',drizzle);pressed('parasol',hasUmbrella)
  }
  function swap(next){
    out=next;scene=out?quay:hall;path=out?outside:inside
    scene.add(traveller.root)
    sound.scene(out)
    document.querySelector('#brand h1').textContent=out?'Porcelain Quay':'Moonlit River Inn'
    document.querySelector('#brand .seal').textContent=out?'瓷':'月'
    document.body.classList.toggle('quay',out)
    oldShadow=null;refreshExit()
  }
  function teleport(x,y,z,a,b,fp=false,d=4.14,exterior=false){
    resetSeat();ride=null;lookClose=false;roomFollow=false;traveller.root.rotation.set(0,0,0)
    if(exterior!==out)swap(exterior)
    guide();keys.clear();Object.assign(pos,{x,y,z})
    yaw=a;pitch=b;smoothY=y;distance=autoZoom=d;bearing=a;travel=0
    switchView(fp);closeMenus()
  }
  const home=()=>teleport(0,0,5.74,0,.033)
  function closeMenus(){$('guide').hidden=$('sound').hidden=$('directory').hidden=true}
  for(const [id,panel] of [['mix','sound'],['help','guide'],['places','directory']]){
    $(id).onclick=()=>{let show=$(panel).hidden;dining.closePanel();closeMenus();$(panel).hidden=!show}
  }
  function walkTo(point){
    resetSeat();guide();closeMenus();sound.start();keys.clear();roomFollow=lookClose=false
    destination=point
    const here=out!==indoorGoal(point)
    const points=doorwayRoute(path,pos,out,here?point:undefined)
    if(!points.length){guide();return}
    journey=points
    if(here)journey.push([point[0],point[1],point[2]||0,point[3]||.08,1.11])
    refreshExit()
  }
  const shopPoints=[[3.29,-12.09,-1.52,.14],[-8.7,-13.48,0,.11],[8.7,-13.48,0,.12],[-8.7,13.48,PI,.13],[8.7,13.48,PI,.12]]
  document.querySelectorAll('[data-shop]').forEach((b,i)=>b.onclick=()=>walkTo(shopPoints[i]))
  document.querySelectorAll('[data-stall]').forEach((b,i)=>{
    b.dataset.price=price[i]+' 文'
    const [x,z,a]=stalls[i]
    b.onclick=()=>walkTo([x+sin(a)*2.75,z+cos(a)*2.75,-a,-.055])
  })
  function dock(){
    teleport(jetty[0],0,jetty[1],PI,.11,true,3.35,true)
  }
  $('boat').onclick=()=>{
    if(ride)dock()
    else if(destination===jetty)guide()
    else walkTo(jetty)
  }
  $('pace').onclick=()=>{if(ride){ride.rate=ride.rate===4?1:ride.rate*2;chart(ride)}}
  $('centre').onclick=()=>{if(ride){yaw=ride.heading+(first?0:ride.pan);pitch=first?.057:.148;distance=5.13}}
  $('moor').onclick=()=>{if(ride){ride.pause=!ride.pause;refreshExit()}}
  function takeWalk(){
    if(ride){dock();return}
    if(journey){guide();return}
    resetSeat();guide();closeMenus();sound.start();keys.clear();roomFollow=lookClose=false
    const points=doorwayRoute(path,pos,out)
    if(!points.length)return
    journey=points;still=0;refreshExit()
  }
  $('leave').onclick=takeWalk
  $('weather').onclick=()=>{snow=false;drizzle=!drizzle;hasUmbrella=drizzle;refreshExit()}
  $('snow').onclick=()=>{drizzle=false;snow=!snow;hasUmbrella=snow;refreshExit()}
  $('parasol').onclick=()=>{hasUmbrella=!hasUmbrella;refreshExit()}
  $('workshop').onclick=()=>teleport(.1,0,-8.58,0,.24,true,4.14,true)
  $('river').onclick=()=>teleport(0,arch(.2),.2,1.54,.124,true,4.14,true)
  $('street').onclick=()=>teleport(0,0,9.65,0,.068,false,4.38,true)
  $('home').onclick=home
  $('supper').onclick=()=>teleport(-2.6,0,4.9,-1.22,.37,true)
  $('loft').onclick=()=>teleport(.04,floorY,-5.79,PI,.44,true)
  $('desk').onclick=()=>teleport(.09,0,-5.04,0,.52,true)
  $('moonview').onclick=()=>teleport(.01,floorY,-6.11,.01,-.12,true)
  $('tour').onclick=()=>{if(tour>=0)guide();else{home();guide(true);sound.start()}}
  $('view').onclick=()=>{
    guide()
    const close=$('view').getAttribute('aria-pressed')==='true'
    roomFollow=close&&out&&!!shopAt(pos.x,pos.z,.78);lookClose=false
    switchView(!close)
    if(ride){yaw=ride.heading+(first?0:ride.pan);pitch=first?.057:.148}
  }
  $('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}
  $('hide').onclick=$('restore').onclick=()=>{
    clean=!clean;document.body.classList.toggle('clean',clean);$('restore').hidden=!clean
  }
  function cycle(on){
    cycling=on;pressed('cycle',on);$('cycle').innerHTML=icon(on?'pause':'play')
  }
  function setHour(h){hour=h;cycle(false);$('hour').value=h}
  $('hour').oninput=e=>setHour(+e.target.value)
  $('morning').onclick=()=>setHour(8)
  $('night').onclick=()=>setHour(21)
  $('cycle').onclick=()=>cycle(!cycling)
  const moves=['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(e.target.matches('input')&&e.code.startsWith('Arrow'))return
    if(moves.includes(e.code)){
      e.preventDefault();sound.start()
      if(tour>=0||journey)guide()
      if(dining.seated||dining.active)resetSeat()
    }
    keys.add(e.code)
    if(!e.repeat){
      if(e.code==='KeyF')dining.interact()
      if(e.code==='KeyC'&&dining.speaking>=0)dining.perform('portrait')
      if(e.code==='KeyI')dining.perform('bag')
      if(e.code==='KeyB')$('boat').click()
      if(e.code==='KeyP'&&ride)$('moor').click()
      if(e.code==='KeyG'&&!ride)$('places').click()
      if(e.code==='KeyE')takeWalk()
      if(e.code==='KeyN'&&out)$('snow').click()
      if(e.code==='KeyU'&&out)$('parasol').click()
      if(e.code==='KeyH')$('hide').click()
      if(e.code==='KeyR')home()
      if(e.code==='KeyM')$('music').click()
      if(e.code==='KeyV')$('view').click()
      if(e.code==='Escape'){guide();closeMenus();if(dining.active)dining.closePanel();else if(dining.seated)resetSeat();if(clean)$('restore').click()}
    }
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',()=>{keys.clear();stickX=stickY=0;look=null})
  canvas.onpointerdown=e=>{sound.start();closeMenus();canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY}}
  canvas.onpointermove=e=>{
    if(!look||e.pointerId!==look.id)return
    if(tour>=0||journey)guide()
    yaw+=(e.clientX-look.x)*.005;pitch=clamp(pitch+(e.clientY-look.y)*.0045,-1.08,1.19)
    look.x=e.clientX;look.y=e.clientY
  }
  canvas.onlostpointercapture=()=>look=null
  canvas.onwheel=e=>{if(tour>=0||journey)guide();distance=clamp(distance+e.deltaY*.004,1.58,5.29);e.preventDefault()}
  const stick=$('joystick')
  function moveStick(e){
    const r=stick.getBoundingClientRect()
    let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
    const f=Math.max(36,Math.hypot(x,y));stickX=x/f;stickY=-y/f
    stick.firstElementChild.style.transform='translate('+36*stickX+'px,'+(-36*stickY)+'px)'
  }
  stick.onpointerdown=e=>{resetSeat();guide();sound.start();stick.setPointerCapture(e.pointerId);moveStick(e)}
  stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))moveStick(e)}
  stick.onlostpointercapture=()=>{stickX=stickY=0;stick.firstElementChild.style.transform=''}
  function resize(){
    const width=innerWidth,height=innerHeight
    cam.aspect=width/height
    renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(2200000/(width*height)),1.65))
    renderer.setSize(width,height)
  }
  addEventListener('resize',resize);resize()
  const held=(...codes)=>Number(codes.some(k=>keys.has(k)))
  function simulate(dt){
    time+=dt
    dining.approach(dt)
    const inTeaShop=out&&shopAt(pos.x,pos.z)==='Tea house'
    const voices=ride ? .025 : inTeaShop ? .26 : out ? .08 : dining.seated ? .37 : pos.y>2 ? .13 : .265
    sound.ambience(voices,dt)
    sound.tick(dt,drizzle,!!ride&&!ride.pause)
    if(cycling){hour+=dt*.17;if(hour>23.99)hour=5;$('hour').value=hour}
    if(dining.seated){
      dining.tick(dt)
      const q=dining.read()
      travel=0;smoothY=bearing=0
      traveller.root.position.set(pos.x,0,pos.z);traveller.root.rotation.set(0,0,0)
      traveller.update(dt,0,time,false);umbrella(false,time,0)
      pack(false,time)
      traveller.dine(q.sit,q.action,q.phase,time,q.item,q.bites,q.blend,q.tea)
      return
    }
    if(ride){
      if(!ride.pause)ride.time+=dt*(ride.time<1.5||ride.time>rideTime+1.5?1:ride.rate)
      if(ride.time>=rideTime+3){dock();return}
      const q=trip(ride.time-1.5,time),boarding=T.MathUtils.smoothstep(Math.min(ride.time,rideTime+3-ride.time),0,1.5)
      const heading=PI/2-q.theta
      yaw+=Math.atan2(sin(heading-ride.heading),cos(heading-ride.heading))
      if(!first)yaw+=q.pan-ride.pan
      ride.pan=q.pan;ride.heading=heading
      yaw+=(held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'))*dt*1.81
      const side=.26,level=q.p.y+.267+q.dip*side
      pos.x=T.MathUtils.lerp(jetty[0],q.p.x+side*cos(q.theta),boarding)
      pos.z=T.MathUtils.lerp(jetty[1],q.p.z-side*sin(q.theta),boarding)
      smoothY=pos.y=level*boarding+.057*sin(PI*boarding)
      bearing=mixAngle(0,heading,boarding)
      travel=boarding>.002&&boarding<.998?1.32:0
      traveller.root.position.set(pos.x,pos.y,pos.z)
      traveller.root.rotation.set(q.roll*boarding,-bearing,q.dip*boarding,'YXZ')
      traveller.update(dt,travel,time,false);umbrella(false,time,travel);traveller.dine(0);pack(dining.carrying,time,travel)
      return
    }
    const speed=stairs()?1.085:tour>=0?1.66:held('ShiftLeft','ShiftRight')?3.5:1.97
    const x0=pos.x,z0=pos.z
    if(journey){
      const [x,z,angle,tilt,pause]=journey[0],dx=x-pos.x,dz=z-pos.z,len=Math.hypot(dx,dz)
      const target=angle??Math.atan2(dx,-dz)
      const turning=Math.abs(mixAngle(yaw,target,1)-yaw)
      yaw=mixAngle(yaw,target,1-Math.exp(-dt*4.95))
      pitch+=((tilt??(stairs()?.21:.061))-pitch)*(1-Math.exp(-dt*4.1))
      if(len>.015){
        const f=Math.min(1,dt*(stairs()?1.05:1.74)/len)
        if(turning<1.32||angle!==undefined)path.move(pos,dx*f,dz*f)
        still=Math.hypot(pos.x-x0,pos.z-z0)<.00001?still+dt:0
        if(still>1.4)guide()
      }else if(!pause||(drift+=dt)>=pause){
        drift=0;journey.shift()
        if(!journey.length){
          const arrived=destination
          if(destination===jetty){
            ride={time:0,heading:PI/2-trip(0,time).theta,pause:false,pan:trip(0,time).pan,rate:1}
            yaw=ride.heading+(first?0:ride.pan);pitch=first?.057:.148;distance=5.13
          }
          guide()
          if(arrived&&arrived!==jetty)dining.arrive(arrived)
        }
      }
    }else if(tour>=0){
      const [x,z,a,b,pause=0]=route[tour],dx=x-pos.x,dz=z-pos.z
      const len=Math.hypot(dx,dz)
      const heading=tour===1?1.18:tour===3?(len>.14?-1.19:wait<1.68?-.022:PI):tour===4?-2.04:tour===6?1.53:a
      yaw=mixAngle(yaw,heading,1-Math.exp(-dt*3.72));const incline=tour===3&&wait<1.68?-.1:tour===5&&pos.z>-.45?.12:b
      pitch+=(incline-pitch)*(1-Math.exp(-dt*3.4))
      if(len>.02){
        const f=Math.min(1,dt*speed/len);path.move(pos,dx*f,dz*f)
      }else if((wait+=dt)>=pause){
        wait=0;tour++
        if(tour===route.length)home()
      }
    }else{
      yaw+=(held('ArrowRight')-held('ArrowLeft'))*dt*1.81
      const f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+stickY,r=held('KeyD')-held('KeyA')+stickX
      const scale=dt*speed/Math.max(1,Math.hypot(f,r))
      path.move(pos,(sin(yaw)*f+cos(yaw)*r)*scale,(sin(yaw)*r-cos(yaw)*f)*scale)
    }
    const dx=pos.x-x0,dz=pos.z-z0
    if(dx*dx+dz*dz>.00000001)lookClose=false
    travel=Math.hypot(dx,dz)/Math.max(dt,.001)
    if(travel>.05)bearing=mixAngle(bearing,Math.atan2(dx,-dz),1-Math.exp(-dt*16))
    if(pos.y<.2 && Math.abs(pos.x)<1.49 && pos.z>=(out?outerDoor:doorZ)){
      const auto=!!journey
      pos.z=span-pos.z-.06;pos.x=-pos.x
      bearing+=PI;yaw+=PI
      swap(!out)
      drift=0
      if(auto&&destination&&out!==indoorGoal(destination))walkTo(destination)
      else if(auto){
        journey=out?[[0,9.98,0,.072,1.4],[0,.15,0,.11,.85],[0,.15,1.58,.207,2.75],[0,-8.26,0,.13,.68]]:[[0,5.74,0,.033]]
        refreshExit()
      }
    }
    smoothY+=(pos.y-smoothY)*(1-Math.exp(-dt*18))
    traveller.root.position.set(pos.x,pos.y,pos.z);traveller.root.rotation.y=-bearing
    traveller.update(dt,travel,time,stairs(),out)
    umbrella(out&&hasUmbrella&&!shopAt(pos.x,pos.z,.91),time,travel)
    traveller.dine(0);pack(dining.carrying,time,travel)
  }
  function render(frameCamera){
    const day=sun(hour,time),q=dining.read(),seat=tables[q.seat]
    dining.hintFrame()
    tray({...q,visible:!!seat,x:seat?.x,z:seat?.z,time,day})
    const updateScene=outside=>{
      diners(time,day,outside,q.talking,q.speaking)
      if(outside)street.update(time,day,hour,snow?'snow':drizzle?'rain':'clear',pos,ride?ride.time-1.5:0,q.speaking)
      else {sky(time,day,hour);fixtures(time,day);bar(time,day);meals(time,day);display(time,day)}
    }
    m.closeup=q.focus
    updateScene(out)
    const nearby=out&&stalls.find(([x,z])=>Math.hypot(x-pos.x,z-pos.z)<3.12)
    if(ride)chart(ride)
    const label=seat?seat.name:ride?(ride.pause?'Boat paused':ride.time<1.5?'Boarding':ride.time>rideTime+1.5?'Landing':district(pos.x,pos.z)):nearby?nearby[4]:out&&shopAt(pos.x,pos.z)|| (out?(Math.abs(pos.z)<5.96?'Moon bridge':pos.z<-6&&Math.abs(pos.x)<5.9?'Porcelain workshop':pos.z>6&&Math.abs(pos.x)<6?'Umbrella market':'Canal walk'):stairs()?'Stairway':pos.y>3.8?'Upper gallery':pos.z<-3&&Math.abs(pos.x)<2.2?'Wine counter':'Great hall')
    if($('zone').textContent!==label)$('zone').textContent=label
    const mins=Math.floor(hour*60)
    $('time').value=[Math.floor(mins/60),mins%60].map(n=>String(n).padStart(2,'0')).join(':')
    const stairRatio=clamp((footZ+.8-pos.z)/1.58,0,1)*clamp((pos.z-topZ+1.1)/1.45,0,1)
    const slope=tour<0&&!first&&stairs()&&Math.abs(pitch)<.38?stairRatio*Math.max(0,-cos(yaw))*.33:0
    const angle=pitch+slope
    const dir=new T.Vector3(sin(yaw)*cos(angle),-sin(angle),-cos(yaw)*cos(angle))
    const canalView=out&&journey&&journey[0]?.[2]===1.58
    const shopping=out&&shopAt(pos.x,pos.z,.78)
    if(!shopping)roomFollow=false
    const eye=new T.Vector3(pos.x,smoothY+1.62,pos.z+(tour===3&&wait>1.68?.57*clamp(wait-1.68,0,1)*clamp((4.6-wait)*2,0,1):0))
    const clearance=out?T.MathUtils.smoothstep(outerDoor-pos.z,.9,4.2):0
    const offset=out&&cam.aspect>1?(shopping?.46:.79)*clearance:0
    const pivot=new T.Vector3(pos.x+offset*cos(yaw),smoothY+(out?2.16:1.99),pos.z+offset*sin(yaw))
    let available=first||lookClose||(shopping&&!roomFollow)||canalView||tour===3||tour===4?0:roomFollow?2.66:distance+(out?.34:0)
    for(let d=.1;d<=available;d+=.073){
      if(path.obstructs(pivot.x-dir.x*d,pivot.y-dir.y*d,pivot.z-dir.z*d)){available=Math.max(0,d-.12);break}
    }
    autoZoom=Math.min(available,autoZoom+.22)
    const follow=!first&&autoZoom>(out&&!shopping?1.81:1.26)
    const eyeMode=ride||seat?first:!follow
    if($('view').getAttribute('aria-pressed')!==String(eyeMode)){
      pressed('view',eyeMode)
      $('view').querySelector('b').textContent=eyeMode?'Third person':'First person'
    }
    traveller.root.visible=follow
    cam.position.copy(follow?pivot:eye)
    if(follow)cam.position.addScaledVector(dir,-autoZoom)
    cam.fov=follow?(cam.aspect<.9?71:58):65
    cam.rotation.order='YXZ';cam.rotation.set(-angle,-yaw,0,'YXZ')
    if(ride){
      traveller.root.visible=!first
      const heading=ride.heading
      if(first){
        cam.position.set(pos.x,pos.y+1.62,pos.z)
        cam.rotation.set(-pitch,-yaw,0,'YXZ');cam.fov=69
      }else{
        const {p,focus,fov}=chase(pos,heading,yaw,pitch,distance,ride.time)
        cam.position.copy(p);cam.lookAt(focus);cam.fov=fov
      }
    }
    if(!ride&&destination===jetty&&out&&Math.hypot(pos.x-jetty[0],pos.z-jetty[1])<.07&&journey?.length===1&&!first){
      cam.position.set(5.65,2.69,.92);cam.lookAt(8.58,1.05,4.22)
    }
    traveller.head.visible=!(seat&&first)
    if(seat){
      traveller.root.visible=true
      const {x,z}=seat,k=q.ease,c=q.chatZoom
      yaw=clamp(yaw,-.85,.93);pitch=clamp(pitch,-.29,.73)
      if(first){
        cam.position.set(x+.018,1.36,z-.064)
        cam.rotation.set(-.852+.79*c-pitch,-yaw,0,'YXZ')
        cam.fov=cam.aspect<.8?84:69
      }else{
        const a=.56+yaw,r=clamp(distance*.342,.83,1.79)+(1-k)*1.35
        cam.position.set(x+Math.cos(a)*r+.2*c,1.435+pitch+.56*(1-k)+.22*c,z-.242-Math.sin(a)*r+1.54*c)
        cam.lookAt(x-.028,1.013+.12*c+.18*(1-k),z-.24-.746*c)
        cam.fov=cam.aspect<.9?68:47
      }
    }
    if(q.speaking===6&&pos.z<-12.85){
      cam.position.set(pos.x>0?2.47:-2.47,1.62,-12.29)
      cam.lookAt(0,1.32,-11.94)
      cam.fov=55
    }
    // Preserve the wide view and blend from it, so users can return to
    // the counter or step away without losing their original position.
    if(q.focus>0&&m.speaker){
      const {x,y,z,yaw:a,size}=m.speaker
      const height=y+1.552*size,near=cam.aspect<.8,offset=near?.092:q.speaking===0?-.147:.157
      const eye=new T.Vector3(x-.778*sin(a)+offset*cos(a),height+.032,z-.778*cos(a)-offset*sin(a))
      const aim=new T.Vector3(x,height-(near?.082:.112),z)
      const before=cam.quaternion.clone(),from=cam.position.clone()
      cam.position.copy(eye);cam.lookAt(aim)
      cam.quaternion.slerp(before,1-q.focus)
      cam.position.lerp(from,1-q.focus)
      cam.fov=T.MathUtils.lerp(cam.fov,near?58:43,q.focus)
      traveller.root.visible=false
    }
    if(frameCamera)frameCamera(cam)
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
    if(seat!==shadowSeat){oldShadow=null;shadowSeat=seat}
    if((seat&&(q.action!=='idle'||q.ease<1))||oldShadow===null||Math.abs(oldShadow-hour)>.08||travel>.02){
      renderer.shadowMap.needsUpdate=true;oldShadow=hour
    }
    humanShadow(out,day,hour,!!ride,q.sit||0,out&&hasUmbrella&&!shopAt(pos.x,pos.z,.91))
    reveal(out,cam,pos,updateScene)
    if(out)street.reflect(cam)
    else reflection(cam,true)
    luminous(scene,cam,day)
  }
  const testMode=location.hash==='#check'
  if(testMode)window.inn={pos,cam,renderer,get scene(){return scene},traveller,get path(){return path},keys,sound,teleport,setHour,render,simulate,
    read:()=>({dining:dining.read(),pos:{...pos},out,journey,ride,drizzle,snow,hasUmbrella,hour,first,tour,bearing,travel,yaw,stair:stairs(),visible:traveller.root.visible,stats:renderer.info.render})}
  refreshExit();simulate(.016);render()
  $('load').classList.add('done')
  let last=performance.now()
  function tick(now){
    const dt=clamp((now-last)/1000,0,.14);last=now
    for(let i=0,n=Math.ceil(dt/.033);i<n;i++)simulate(dt/n)
    render();requestAnimationFrame(tick)
  }
  if(!testMode)requestAnimationFrame(tick)
}
start().catch(e=>{console.error(e);$('load').textContent='Unable to start the inn. Open in Chrome with WebGL 2 enabled. '+e.message})
