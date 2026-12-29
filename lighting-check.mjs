import {browser,localPage} from './browser.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const url=process.argv[2]?pathToFileURL(resolve(process.argv[2])).href:localPage
const b=await browser(),errors=[]
try{
  const p=await b.newPage({viewport:{width:1200,height:750}})
  p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,400))})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await p.goto(url+'#check')
  await p.waitForFunction(()=>window.inn,null,{timeout:120000})
  const result=await p.evaluate(()=>{
    const {simulate,render,teleport,setHour,read}=inn
    const wait=n=>{for(let k=0;k<n;k++)simulate(.025)}
    const click=id=>document.getElementById(id).click()
    const hall=inn.scene,lamps=hall.userData.hallLanterns
    const pool=hall.getObjectByName('Lantern light on the floor')
    const moving=o=>o.name==='Moving silhouettes and sole contact'
    const parasol=hall.getObjectByName('Oil paper · f')
    // The first actor has a stable first strip. Later strips are packed again
    // whenever a shadow crosses a different set of bridge segments.
    const values=(mesh,attr)=>[...mesh.geometry.attributes[attr].array.slice(0,4)]
    const delta=(a,b)=>{
      if(![...a,...b].every(Number.isFinite))throw Error('Nonfinite shadow or fixture attribute')
      if(a.length!==b.length)throw Error("Unmatched receiver")
      return Math.max(...a.map((x,i)=>Math.abs(x-b[i])))
    }
    const states=()=>{
      const lights=hall.children.filter(o=>o.isPointLight)
      return {lanterns:lamps.flatMap(l=>l.position.toArray()),brightness:lamps.map(l=>l.power),
        spill:[...pool.instanceMatrix.array],canopy:[...parasol.instanceMatrix.array],
        point:lights.flatMap(l=>l.position.toArray()),intensity:lights.map(l=>l.intensity)}
    }
    const shadows=()=>inn.scene.children.find(moving)
    setHour(20);render()
    const a=states()
    wait(37);render()
    const z=states()
    const changes=Object.fromEntries(Object.keys(z).map(k=>[k,delta(a[k],z[k])]))
    const counts={lamps:lamps.length,parasols:parasol.count,pools:pool.count,hall:shadows().geometry.instanceCount}
    teleport(0,0,8.22,0,.16,false,4,true)
    setHour(9);wait(6);render()
    counts.quay=shadows().geometry.instanceCount
    const boot=values(shadows(),'bootL'),head=values(shadows(),'skull')
    wait(9);render()
    counts.after=shadows().geometry.instanceCount
    changes.boot=delta(boot,values(shadows(),'bootL'))
    changes.head=delta(head,values(shadows(),'skull'))
    const frames=[]
    for(const hour of [7,12,17.85,21]){
      setHour(hour);render()
      frames.push(inn.renderer.domElement.toDataURL('image/jpeg',.77).length)
    }
    teleport(8.45,0,5.32,0,.14,false,5.13,true);click('boat')
    for(let i=0;i<200&&!read().ride;i++)simulate(.025)
    if(!read().ride)throw Error('No ride')
    click('pace');click('pace');wait(751);render()
    const boat=[]
    inn.scene.traverse(o=>{if(moving(o)&&o.parent!==inn.scene)boat.push(o.geometry.instanceCount)})
    const aboard=read().ride.time
    click('view');wait(3);render()
    inn.scene.traverse(o=>{if(moving(o)&&o.parent!==inn.scene)boat.push(o.geometry.instanceCount)})
    for(let i=0;i<1350&&read().ride;i++)simulate(.025)
    render()
    return {counts,changes,frames,boat,aboard,returned:!read().ride&&Math.abs(read().pos.x-8.45)<.01}
  })
  console.log(result)
  assert.equal(result.counts.lamps,42)
  assert.equal(result.counts.parasols,8)
  assert(result.counts.pools>0&&result.counts.hall>10&&result.counts.quay>20)
  for(const [key,value] of Object.entries(result.changes))assert(Number.isFinite(value)&&value>.0001,'Static '+key)
  assert.equal(new Set(result.frames).size,4)
  assert(result.boat[0]>result.boat[1]&&result.boat[1]>0&&result.aboard>68&&result.returned)
  assert.deepEqual(errors,[])
}finally{console.log('errors',errors.slice(0,2));await b.close()}
