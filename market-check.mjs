import {length as rideTime,trip} from './src/voyage.js'
import {browser,localPage} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const url=process.argv[2]?pathToFileURL(resolve(process.argv[2])).href:localPage
const b=await browser(),errors=[],network=[],bad=[]
const out='dist/market/'
mkdirSync(out,{recursive:true})
try{
  const p=await b.newPage({viewport:{width:1280,height:800}})
  p.setDefaultTimeout(100000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,720))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
  await p.goto(url+'#check')
  await p.waitForFunction(()=>window.inn)
  await p.waitForTimeout(650)
  const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)inn.simulate(.025);return inn.read()},n)
  const snap=async name=>{
    await p.evaluate(()=>inn.render())
    await p.screenshot({path:out+name+'.jpg',quality:94})
  }
  await snap('inside')
  await p.click('#places')
  for(let i=0;i<11;i++){
    const result=await p.evaluate(i=>{
      const a=document.querySelectorAll('[data-shop],[data-stall]')[i]
      a.click()
      let j=0
      for(;j<2200&&inn.read().journey;j++)inn.simulate(.025)
      inn.render()
      const {pos,journey,out}=inn.read()
      return {i,name:a.textContent,label:document.getElementById('zone').textContent,pos,done:out&&!journey&&j>0}
    },i)
    console.log(result.name,result.label,result.pos,result.done)
    if(!result.done||result.name!==result.label)bad.push(result.name)
    await snap('visit'+i)
  }
  await p.evaluate(()=>inn.teleport(0,0,9.65,0,.068,false,4.14,true))
  await p.click('#snow')
  const winter=await step(86)
  assert(winter.snow&&!winter.drizzle&&winter.hasUmbrella)
  await snap('snow')
  await p.click('#places')
  await snap('directory')
  await p.click('#places')
  await p.setViewportSize({width:390,height:844})
  await p.click('#places');await p.click('[data-shop]:nth-of-type(2)')
  const mobile=await step(1200)
  assert(!mobile.journey&&mobile.pos.x<-8.5&&mobile.pos.z<-13)
  await snap('portrait-tea')
  await p.setViewportSize({width:1280,height:800})
  await p.evaluate(()=>inn.teleport(0,0,9.65,0,.068,false,4.14,true))
  await p.keyboard.press('n')
  const clear=await step(52)
  assert(!clear.drizzle&&!clear.snow&&!clear.hasUmbrella)
  await snap('clear')
  await p.click('#weather')
  await p.keyboard.press('r')
  await p.click('#boat')
  const boarding=await p.evaluate(()=>{
    let i=0
    for(;i<1800&&!inn.read().ride;i++)inn.simulate(.025)
    return inn.read()
  })
  console.log('boarding',boarding.pos,boarding.ride)
  assert(boarding.ride)
  await snap('board')
  let prior=0
  for(const t of [1,3,6,9,12,14,16,18,21,24,27,30,33,36,39,42,47,53,61,67,75,81,86,92,98,103,110,115,120,127,134,141,147,151,155,158,162,168,171,174,176,rideTime+4]){
    if(t===6||t===12)await p.keyboard.press('v')
    if(t===16||t===53||t===92||t===141)await p.evaluate(t=>inn.setHour(t===53?10:t===141?17.6:21),t)
    const q=await step(40*(t-prior));prior=t
    console.log(t,q.pos.x.toFixed(2),q.pos.z.toFixed(2),q.ride?.time)
    await snap('ride'+t)
    if(t===9){
      assert(await p.evaluate(()=>inn.sound.river.volume>.1&&!inn.sound.river.paused))
      await p.click('#moor');assert.equal((await step(45)).ride.time,q.ride.time);await p.keyboard.press('p')
    }
    if(t>=3&&t<rideTime+1.5){
      const {p:target}=trip(q.ride.time-1.5,0)
      assert(Math.hypot(q.pos.x-target.x,q.pos.z-target.z)<.27)
      assert(await p.isVisible('#chart'))
    }
    if(t===rideTime+4)assert(!q.ride&&Math.abs(q.pos.x-8.45)<.01)
  }
  await p.keyboard.press('b');assert((await step(180)).ride)
  for(const speed of [2,4,1]){
    await p.click('#pace')
    const q=await step(40)
    assert.equal(q.ride.rate,speed)
    await p.click('#centre')
    assert(Math.abs((await step(40)).ride.time-q.ride.time-speed)<1e-5)
  }
  await p.keyboard.press('b');assert(!(await step(8)).ride)
  assert(!await p.isVisible('#chart'))
  const manual=await p.evaluate(()=>{
    const evidence=[]
    for(const [x,z] of [[3.28,-9.3],[-3.28,-9.3],[-8.7,9.83],[8.7,9.83],[-8.7,-9.83],[8.7,-9.83]]){
      inn.teleport(x,0,z,z<0?0:Math.PI,.05,false,3.8,true)
      for(const key of ['KeyW','KeyS']){
        inn.keys.add(key)
        for(let n=0;n<93;n++)inn.simulate(.025)
        inn.keys.clear()
        evidence.push(Math.abs(inn.read().pos.z))
      }
    }
    return evidence
  })
  assert(manual.every((z,n)=>n%2?z<10.02:z>13.6))
  console.log('All six doorways passed keyboard movement into and out of shops. Portrait market navigation passed.')
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[])
  console.log('All five shops and six food carts, boarding, river ride, pause, return and snow passed.')
}finally{console.log('errors',errors.slice(0,3));await b.close()}
