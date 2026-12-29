import {price,neighbours,tables} from './neighbours.js'
import {stalls} from './hawkers.js'
import {shopAt} from './passage.js'

const shops=['Porcelain atelier','Tea house','Silk shop','Apothecary','Bookshop']
const seats=tables.map(({x,z})=>[x,z+.66,0,.18])
const desk=[.67,-4.61,0,.17]
const teaNames=['House green','Jasmine','Roasted oolong']
const food=i=>stalls[i][4]
const button=(id,label,featured=false,locked=false)=>'<button data-do="'+id+'"'+(featured?' class="main"':'')+(locked?' disabled':'')+'>'+label+'</button>'
const title=(cn,en)=>'<h2><span lang="zh">'+cn+'</span> '+en+'</h2>'
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t))
const close='<button aria-label="Close" class="cross" data-do="close">×</button>'
const seatButtons=()=>button('seat0','Lantern table',true)+button('seat1','Scholar’s table')
export const indoorGoal=p=>seats.includes(p)||p===desk

export function supper({$,pos,sound,getState,walkTo,guide,closeMenus,switchView,turn}){
  const panel=$('trade'),hint=$('near'),purse=$('purse'),bag=[]
  let coins=88,selected=0,tea=3,blend=0,seat=-1,settling=0,action='idle',phase=0
  let screen='',speaking=-1,reply='',hostLine='',linger=0,chatZoom=0,lastNear='',taken=false
  const stories=Array(12).fill(0),greetings=Array(12).fill(0),conversation=[0,0]
  let news='',portrait=false,focus=0
  function nearby(){
    const {out,touring,ride}=getState()
    if(touring||ride||seat>=0||pos.y>.2)return -1
    if(out){
      const shop=shops.indexOf(shopAt(pos.x,pos.z))
      if(shop>=0)return shop+6
      if(Math.abs(pos.x)<2.3&&pos.z<-7.6)return 6
      return stalls.findIndex(([x,z,a])=>{
        const dx=pos.x-x,dz=pos.z-z
        return Math.hypot(dx,dz)<3.32&&dx*Math.sin(a)+dz*Math.cos(a)>.54
      })
    }
    if(pos.z<-3.6&&Math.abs(pos.x)<2.8)return 11
    const i=tables.findIndex(t=>Math.abs(pos.x-t.x)<1.94&&Math.abs(pos.z-t.z)<1.34)
    return i<0?-1:12+i
  }
  function hintFrame(){
    const {ride}=getState()
    purse.hidden=!!ride
    const i=nearby()
    const show=i>=0&&!screen&&$('directory').hidden&&$('guide').hidden&&$('sound').hidden
    hint.hidden=!show
    if(show&&lastNear!==i){
      lastNear=i
      hint.innerHTML='<kbd>F</kbd> '+(i<6?'Order '+food(i).toLowerCase()+' · '+price[i]+' 文':i<12?'Talk to '+neighbours[i][1]:'Sit with '+tables[i-12].host)
    }
  }
  function draw(){
    const lock=settling<1||action!=='idle'
    const meal=bag[selected]
    $('wallet').textContent=coins+' 文'
    $('basket').textContent=bag.length?'Meals · '+bag.length:'Meals'
    $('purse').setAttribute('aria-expanded',String(screen==='bag'))
    let html=''
    if(screen==='bag'){
      html=close+title('食盒','Your meals')
      html+='<p>'+coins+' copper coins · '+teaNames[blend]+' tea at the inn</p>'
      if(!bag.length)html+='<p>Visit a street kitchen for food, or sit down for a pot of tea on the house.</p>'
      else html+='<div class="dishes">'+bag.map(({item,bites},i)=>button('pick'+i,food(item)+' · '+bites+'/3',i===selected,action!=='idle')).join('')+'</div>'
      html+='<div class="orders">'+(seat===-1?seatButtons():button('close','Back to table',true))+button('market','Market')+'</div>'
      if(coins<9)html+='<p>Bring news of a market stall to Innkeeper Zhou for 18 文.</p>'+button('desk','Walk to Zhou')
    }else if(screen==='speak'){
      const i=speaking,n=neighbours[i],stall=i<6
      html=close+title(n[0],n[1])+'<p>“'+reply+'”</p><div class="orders">'
      if(stall){
        if(taken)html+=button('seat1','Sit & eat at inn',true)+button('bag','Meals · '+bag.length)
        else if(coins>=price[i])html+=button('buy','Buy '+food(i).toLowerCase()+' · '+price[i]+' 文',true)
        else html+=button('desk','Visit Zhou for coins',true)
      }
      if(i===7)html+=button('tea1','Jasmine',blend!==1)+button('tea2','Roasted oolong',blend!==2)
      if(i===11)html+=(news?button('report','Share market news · +18 文',true):'')+seatButtons()
      if(!taken)html+=button('story',stories[i]%2?'And then?':n[3])
      if(taken)html+=button('again','Order more')
      html+=button('portrait',portrait?'Step back':'Look closer')
      if(i!==11&&!stall)html+=button('close','Thank you')
      html+='</div>'
    }else if(seat>=0){
      const t=tables[seat]
      if(hostLine)html+=title(t.cn,t.host)+'<p>“'+hostLine+'”</p>'
      const label=action==='eat'?'Eating…':action==='drink'?'Drinking…':action==='refill'?'Pouring tea…':settling<1?'Taking a seat…':meal?food(meal.item)+' · '+meal.bites+(meal.bites===1?' bite left':' bites left'):'Tea for the road'
      html+='<div class="course">'+label+' <span> · '+teaNames[blend]+' tea · '+tea+'/3</span></div><div class="orders">'
      html+=meal?button('eat','Eat',true,lock):button('market','Buy food')
      html+=button(tea?'drink':'refill',tea?'Drink tea':'Refill tea',!meal,lock)
      html+=button('chat','Chat with '+t.host,false,lock)
      if(bag.length>1)html+=button('bag','Change dish',false,lock)
      html+=button('stand','Stand up')+'</div>'
    }
    panel.hidden=!html
    panel.classList.toggle('table',seat>=0&&screen!=='bag')
    if(panel.innerHTML!==html)panel.innerHTML=html
    hintFrame()
  }
  function closePanel(){
    screen='';speaking=-1;taken=false
    draw()
  }
  function leave(){
    if(seat>=0){
      const [x,z]=seats[seat]
      Object.assign(pos,{x,y:0,z})
      seat=-1;settling=phase=linger=chatZoom=0;action='idle';hostLine=''
      document.body.classList.remove('seated')
      turn(0,.13);switchView(false)
    }
    closePanel()
  }
  function arrive(point){
    closeMenus()
    const idx=seats.indexOf(point)
    if(idx!==-1){
      seat=idx;action='idle';phase=settling=0;hostLine=''
      turn(0,0);switchView(false)
      document.body.classList.add('seated')
      draw()
    }else interact()
  }
  function interact(){
    if(screen){closePanel();return}
    closeMenus()
    if(seat>=0){perform(bag.length?'eat':tea?'drink':'refill');return}
    const i=nearby()
    if(i===-1)return
    if(i>=12){walkTo(seats[i-12]);return}
    guide();closeMenus();sound.start()
    screen='speak';speaking=i;portrait=false;focus=0
    const [x,z]=i<6?stalls[i]:[[0,-11.94],[-8.7,-16.47],[8.7,-16.47],[-8.7,16.47],[8.7,16.47],[.74,-7.18]][i-6]
    turn(Math.atan2(x-pos.x,pos.z-z),i<6?.075:.14,true)
    const {snow,hour,out}=getState()
    const greeting=snow&&out?'Brush that snow off and warm your hands. ':hour<10?'You’re up early. ':hour>=21?'Still awake? ':''
    reply=(greetings[i]++?'Welcome back. ':greeting)+neighbours[i][2]
    if(i<6){
      news=food(i).toLowerCase()
      if(coins<price[i])reply='Short on coins? Tell Zhou at the inn how business is here. He pays for news from the quay.'
    }
    draw()
  }
  function perform(cmd){
    if(!cmd)return
    if(cmd==='close'){closePanel();return}
    if(cmd==='stand'){leave();return}
    if(cmd==='market'){closePanel();$('places').click();return}
    if(cmd==='bag'){
      if(getState().touring)guide()
      if(getState().ride)return
      if(screen==='bag'){closePanel();return}
      closeMenus();screen='bag';speaking=-1;draw();return
    }
    if(cmd==='desk'||cmd.startsWith('seat')){walkTo(cmd==='desk'?desk:seats[+cmd.slice(-1)]);return}
    if(cmd.startsWith('pick')&&bag[+cmd.slice(4)]&&action==='idle'){
      selected=+cmd.slice(4)
      if(seat>=0)closePanel();else draw()
      return
    }
    if(screen==='speak'&&nearby()===speaking){
      const i=speaking
      if(cmd==='portrait')portrait=!portrait
      else if(cmd==='buy'&&i<6&&!taken&&coins>=price[i]){
        sound.effects.play('coin')
        coins-=price[i];selected=bag.push({item:i,bites:3})-1
        reply='One order of '+food(i).toLowerCase()+', wrapped for the walk. Zhou has a seat for you at the inn.'
        taken=true
      }else if(cmd==='again'){taken=false;reply=coins>=price[i]?neighbours[i][2]:'Tell Zhou at the inn about my stall. He’ll pay for the news.'}
      else if(cmd==='story'){portrait=true;reply=neighbours[i][4+(stories[i]++%2)]}
      else if(cmd==='report'&&i===11&&news){
        reply='So they’re still selling '+news+'! I’ll send someone for a bowl. Here’s eighteen copper coins for your trouble.'
        coins+=18;news='';sound.effects.play('coin')
      }else if(cmd.startsWith('tea')&&i===7){
        blend=+cmd.slice(-1);tea=3
        reply=teaNames[blend]+' it is. Your next pot at the inn is on me.'
      }
      draw();return
    }
    if(seat<0||settling<1||action!=='idle'||screen)return
    if(cmd==='refill'&&!tea){action='refill';phase=0;hostLine='';linger=0;draw();return}
    if((cmd==='eat'&&bag.length)||(cmd==='drink'&&tea)||cmd==='chat'){
      action=cmd==='chat'?'talk':cmd;phase=0
      if(cmd==='chat'){
        hostLine=tables[seat].lines[conversation[seat]++%4];linger=6.2
      }else{hostLine='';linger=0}
      draw()
    }
  }
  // Commit consumption at the end of a gesture. Walking away cancels it.
  function tick(dt){
    if(seat<0)return
    const t=tables[seat],was=settling
    settling=Math.min(1,settling+dt/.91)
    pos.z=t.z+.66*(1-smooth(settling*1.47));pos.y=0;pos.x=t.x
    if(was<1&&settling===1)draw()
    if(linger>0){
      linger-=dt
      if(linger<=0){hostLine='';draw()}
    }
    chatZoom+=((hostLine?1:0)-chatZoom)*(1-Math.exp(-dt*5.4))
    if(action==='idle')return
    const prev=phase
    phase=Math.min(1,phase+dt/(action==='talk'?2.25:action==='refill'?2.2:3.42))
    const crossed=f=>prev<f&&phase>=f
    if(action==='eat'&&(crossed(.13)||crossed(.88)))sound.effects.play('bamboo')
    if(action==='drink'&&crossed(.84))sound.effects.play('cup')
    if(action==='refill'&&crossed(.28))sound.effects.play('pour')
    if(action==='refill'&&crossed(.90))sound.effects.play('cup')
    if(phase>=1){
      if(action==='eat')bag[selected].bites--
      if(action==='eat'&&bag[selected].bites===0){
        bag.splice(selected,1);selected=Math.min(selected,Math.max(0,bag.length-1))
      }
      if(action==='drink')tea--
      if(action==='refill')tea=3
      action='idle';phase=0;draw()
    }
  }
  panel.onclick=e=>perform(e.target.closest('button')?.dataset.do)
  purse.onclick=()=>perform('bag')
  hint.onclick=interact
  draw()
  return {leave,arrive,interact,perform,tick,closePanel,hintFrame,
    approach(dt){focus=speaking<0?0:Math.max(0,Math.min(1,focus+(portrait?dt:-dt)/.66))},
    get carrying(){return bag.length>0&&seat<0},get seated(){return seat>=0},get active(){return !!screen},get speaking(){return speaking},
    read:()=>({portrait:portrait&&speaking>=0,focus:speaking<0?0:smooth(focus),coins,bag,selected,seat,blend,tea,action,phase,screen,speaking,news,
      sit:smooth((settling-.27)/.73),ease:smooth(settling),chatZoom,
      talking:hostLine?tables[seat].id:-1,item:bag[selected]?.item??-1,bites:bag[selected]?.bites??0})}
}
