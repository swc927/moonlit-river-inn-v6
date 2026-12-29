import {browser,localPage} from './browser.mjs'
import {price} from './src/neighbours.js'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const url=process.argv[2]?pathToFileURL(resolve(process.argv[2])).href:localPage
const b=await browser(),errors=[],network=[],out='dist/supper/'
mkdirSync(out,{recursive:true})
try{
  const p=await b.newPage({viewport:{width:1280,height:800}})
  p.setDefaultTimeout(16000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,720))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
  await p.goto(url+'#check')
  await p.waitForSelector('#load.done',{state:'attached',timeout:100000})
  await p.waitForTimeout(550)
  const step=(n=1,draw=true)=>p.evaluate(([n,draw])=>{
    for(let i=0;i<n;i++)inn.simulate(.025)
    if(draw)inn.render()
    return inn.read().dining
  },[n,draw])
  const click=id=>p.click('[data-do="'+id+'"]')
  const arrive=async()=>{
    const state=await p.evaluate(()=>{
      let i=0
      for(;i<2600&&inn.read().journey;i++)inn.simulate(.025)
      for(let j=0;j<54;j++)inn.simulate(.025)
      inn.render()
      return inn.read()
    })
    assert(!state.journey)
    return state.dining
  }
  const snap=async name=>{
    await step()
    await p.screenshot({path:out+name+'.jpg',quality:95})
  }
  const visit=async i=>{
    await p.click('#places')
    await p.locator(i<6?'[data-stall]':'[data-shop]').nth(i%6).click()
    const d=await arrive()
    assert.equal(d.speaking,i,'Failed to meet resident '+i)
    const before=await p.innerText('#trade p')
    await click('story')
    assert.notEqual(await p.innerText('#trade p'),before)
    await snap('seller'+i)
    return d
  }
  let balance=88
  for(const i of [6,7,8,9,10]){
    const d=await visit(i)
    if(i===7){await click('tea1');assert.equal((await step()).blend,1)}
    if(i>7)assert.equal(d.blend,1)
  }
  for(const i of [5,4,2,3,1,0]){
    await visit(i)
    await click('buy')
    balance-=price[i]
    const state=await step()
    assert.equal(state.coins,balance)
    assert.equal(state.item,i)
    assert.equal(state.bites,3)
    assert.equal(await p.locator('[data-do=buy]').count(),0)
    console.log('Purchased dish',i,'balance',balance)
  }
  assert.equal((await step()).bag.length,6)
  await snap('wrapped')
  await click('seat1')
  assert.equal((await arrive()).seat,1)
  assert(await p.evaluate(()=>!inn.sound.voices.paused&&inn.sound.voices.volume>.15))
  await snap('seated')
  await p.keyboard.press('v')
  await snap('first')
  await p.keyboard.press('v')
  for(let i=0;i<6;i++){
    await click('bag')
    const order=(await step()).bag.findIndex(d=>d.item===i)
    await click('pick'+order)
    assert.equal((await step()).item,i)
    await p.keyboard.press('v')
    await snap('food'+i)
    await p.keyboard.press('v')
    await click('eat')
    assert.equal((await step(47)).action,'eat')
    assert(await p.isDisabled('[data-do=eat]'))
    await snap('lift'+i)
    assert.equal((await step(93)).bites,2)
  }
  const d=await step()
  assert(d.bag.every(a=>a.bites===2))
  await click('eat');await step(141);await click('eat')
  assert.equal((await step(141)).bag.length,5)
  for(const n of [2,1,0]){
    await click('drink');assert.equal((await step(73)).action,'drink')
    if(n===2)await snap('cup')
    assert.equal((await step(70)).tea,n)
  }
  await click('refill');await step(42);await snap('refill')
  assert.equal((await step(50)).tea,3)
  await click('chat')
  assert.equal((await step(44)).talking,3)
  await snap('lin')
  await step(230)
  await click('eat')
  await step(19)
  await p.keyboard.down('s');const standing=await step(8);await p.keyboard.up('s')
  assert.equal(standing.seat,-1);assert.equal(standing.bites,2)
  assert(await p.evaluate(()=>inn.path.levelAt(inn.pos.x,inn.pos.z,0)===0))
  await p.keyboard.press('f')
  assert.equal((await arrive()).seat,1)
  await click('stand')
  await p.keyboard.press('i');await click('seat0')
  assert.equal((await arrive()).seat,0)
  await click('chat');assert.equal((await step(51)).talking,0)
  await snap('yun')
  await step(110);await click('stand')
  await p.click('#boat')
  await p.evaluate(()=>{for(let j=0;j<1800&&!inn.read().ride;j++)inn.simulate(.025)})
  assert(await p.evaluate(()=>!!inn.read().ride))
  assert.equal((await step(242)).bag.length,5)
  await p.click('#boat')
  await p.click('#help');await p.click('#desk');await step()
  await p.keyboard.press('f')
  assert.equal((await step()).speaking,11);await snap('zhou')
  await click('report');balance+=18
  assert.equal((await step()).coins,balance)
  assert.equal(await p.locator('[data-do=report]').count(),0)
  await visit(3)
  while(balance>=price[3]){
    await click('buy');balance-=price[3]
    await click('again')
  }
  assert.equal((await step()).coins,balance)
  assert.equal(await p.locator('[data-do=buy]').count(),0)
  await click('desk');assert.equal((await arrive()).speaking,11)
  await click('report');assert.equal((await step()).coins,balance+18)
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(160)
  await click('seat0');assert.equal((await arrive()).seat,0)
  await snap('portrait')
  await click('drink');await step(141)
  await click('bag');await snap('portrait-meals')
  await click('pick1');await click('stand')
  await p.click('#music')
  assert(await p.evaluate(()=>inn.sound.voices.paused))
  console.log('All dishes, both tables, refill, conversation, movement interruption, market news, low balances, skiff, mobile and mute passed.')
  assert.deepEqual(network,[]);assert.deepEqual(errors,[])
}finally{console.log('errors',errors.slice(0,3));await b.close()}
