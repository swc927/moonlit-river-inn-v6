import {browser,localPage} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const url=process.argv[2]?pathToFileURL(resolve(process.argv[2])).href:localPage
const b=await browser(),issues=[],out='dist/close/'
mkdirSync(out,{recursive:true})
try{
  const p=await b.newPage({viewport:{width:1104,height:732}})
  p.on('pageerror',e=>issues.push(e.message))
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,540))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  await p.goto(url+'#check')
  await p.waitForFunction(()=>window.inn,null,{timeout:120000})
  const draw=n=>p.evaluate(n=>{
    for(let i=0;i<n;i++)inn.simulate(.025)
    inn.render()
    return inn.read().dining
  },n)
  for(const i of [11,0,1,2,3,4,5,6,7,8,9,10]){
    if(i===11){
      await p.evaluate(()=>{inn.teleport(.67,0,-4.61,0,.17,true,4.14,false);inn.render()})
      await p.keyboard.press('f')
    }else{
      await p.click('#places')
      await p.locator(i<6?'[data-stall]':'[data-shop]').nth(i%6).click()
      await p.evaluate(()=>{for(let j=0;j<2600&&inn.read().journey;j++)inn.simulate(.025)})
    }
    const wide=await draw(40)
    assert.equal(wide.speaking,i);assert.equal(wide.focus,0)
    await p.click('[data-do="'+(i%2?'story':'portrait')+'"]')
    const mid=await draw(13)
    assert(mid.focus>.35&&mid.focus<.65)
    assert.equal((await draw(20)).focus,1)
    await p.screenshot({path:out+i+'.jpg',quality:95})
    if(i===7){
      const count=await p.evaluate(()=>{
        const faces=new Set()
        inn.scene.traverse(n=>{
          if(!n.name.startsWith('River portrait '))return
          if(!n.morphTargetInfluences.every(Number.isFinite))throw Error('Invalid morph')
          faces.add(n.name)
        })
        return faces.size
      })
      assert.equal(count,9)
      await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>inn.renderer.domElement.width===390);await draw(5)
      await p.screenshot({path:out+'mobile.jpg',quality:95})
      await p.setViewportSize({width:1104,height:732});await p.waitForFunction(()=>inn.renderer.domElement.width===1104)
    }
    await p.keyboard.press('c')
    assert.equal((await draw(30)).focus,0)
    await p.keyboard.press('f')
    assert.equal((await draw(1)).speaking,-1)
    console.log('Checked both conversation views',i)
  }
  assert.deepEqual(issues,[])
}finally{await b.close()}
