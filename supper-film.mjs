import {browser,localPage} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const proof=process.argv.includes('--proof'),fps=24,seconds=36
const b=await browser(),errors=[],out=proof?'dist/tea-proof':'dist/tea-film'
mkdirSync(out,{recursive:true})
try{
  const p=await b.newPage({viewport:{width:proof?960:1440,height:proof?600:900}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
  await p.goto(localPage+'#check')
  await p.waitForFunction(()=>window.inn,null,{timeout:95000})
  await p.evaluate(fps=>{
    const {simulate,render,teleport,keys,setHour,renderer,read}=inn
    const ease=x=>x*x*(3-2*x)
    const click=id=>document.getElementById(id).click()
    const act=a=>document.querySelector('#trade [data-do="'+a+'"]').click()
    const wait=n=>{for(let k=0;k<n;k++)simulate(.025)}
    const stop=(x,z,yaw,food=false)=>{
      teleport(x,0,z,yaw,.075,true,4.14,true)
      wait(2);render();click('near')
      if(food)act('buy')
    }
    let prior=-1
    window.frameAt=(t,save)=>{
      const shots=[0,3,6,9,12,14,16,18,22,25.5,29,31.5,33.5,36]
      const i=shots.findIndex(end=>end>t)-1
      const u=(t-shots[i])/(shots[i+1]-shots[i]),e=ease(u)
      const init=i!==prior;prior=i
      let camera,ui=false
      function shot(x,y,z,a,b,c,fov){
        camera=cam=>{cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=fov}
      }
      keys.clear();setHour(19.24)
      if(i===0){
        if(init){teleport(0,0,9.81,0,.068,false,4.13,true);click('snow')}
        shot(-.9+1.5*e,2.54-.43*e,13.97-1.35*e,0,1.32,-7,65)
      }else if(i===1){
        if(init){stop(-8.7,-13.48,0);act('tea1')}
        shot(-9.32+.963*e,1.49,-13.92-.41*e,-8.69,1.315,-16.16,54)
      }else if(i===2){
        if(init){
          stop(-13.45,6.7,Math.PI,true);stop(13.45,6.7,Math.PI,true)
          stop(1.81,11.56,Math.PI/2)
        }
        if(u>.563&&!read().dining.bag.some(f=>f.item===0))act('buy')
        ui=true
      }else if(i===3){
        if(init)teleport(0,0,8.89,0,.04)
        keys.add('KeyW')
        shot(-1.46+.91*e,1.11+.91*e,10.05-3.42*e,.11,1.08,7.7-6.35*u,60)
      }else if(i===4){
        if(init)teleport(.4,0,3.6,0,.1,true)
        shot(2.14+.51*e,1.44,5.5-.62*e,4.5,1.116,4.28,54)
      }else if(i===5){
        if(init){
          teleport(6.25,0,1.94,0,.18)
          click('purse');act('seat1')
          for(let k=0;k<250&&read().dining.seat!==1;k++)simulate(.025)
          if(read().dining.seat!==1)throw Error('Missing bench')
        }
        shot(7.88-.28*e,1.59-.145*e,.24+.08*e,6.25,1.08,1.15,47)
      }else if(i===6){
        shot(6.45-.34*e,1.268,1.059,6.281,.925,.777,48)
      }else if(i===7){
        if(init)act('eat')
        shot(7.39-.33*e,1.325-.062*e,.335-.11*e,6.292,1.06,1.067,40.5)
      }else if(i===8){
        if(init)act('chat')
        ui=true
      }else if(i===9){
        if(init)act('drink')
        shot(7.207-.15*e,1.32+.049*e,.023+.32*e,6.335,1.117,1.102,40)
      }else if(i===10){
        if(init){
          for(let n=0;n<2;n++){act('drink');wait(142)}
          act('refill')
        }
        shot(6.991-.086*e,1.268+.048*e,.602+.32*e,6.371,1.006,.86,44)
      }else if(i===11){
        if(init){act('bag');act('pick0');click('view')}
        shot(6.54-.31*e,1.245+.15*e,1.183,6.302,.942,.794,42)
      }else if(i===12){
        shot(1.47-.89*e,2.49+.44*e,6.67+.83*e,0,1.85,-3.8,65)
      }
      simulate(.5/fps);simulate(.5/fps)
      if(!save)return ''
      render(camera)
      if(ui)return 'ui'
      return renderer.domElement.toDataURL('image/jpeg',.951).split(',')[1]
    }
  },fps)
  for(let i=0;i<seconds*fps;i++){
    const sample=!proof||i%(fps/2)===0
    const data=await p.evaluate(([t,s])=>frameAt(t,s),[i/fps,sample])
    if(sample){
      const path=out+'/'+String(i).padStart(4,'0')+'.jpg'
      if(data==='ui')await p.screenshot({path,quality:95})
      else writeFileSync(path,Buffer.from(data,'base64'))
    }
    if(i%(fps*6)===0)console.log(i/fps,'seconds captured')
  }
  assert.deepEqual(errors,[])
}finally{console.log(errors.slice(0,2));await b.close()}
