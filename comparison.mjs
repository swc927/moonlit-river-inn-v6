// Use --portraits for the V5/V6 pair. Keep the previous comparison reproducible without it.
import {writeFileSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {browser} from './browser.mjs'
import assert from 'node:assert/strict'
const portraits=process.argv.includes('--portraits')
const old=portraits?'V5':'V4',current=portraits?'V6':'V5'
const rows=portraits?[
  ['A-Xiu',16,'Watch the cheekbones, eyelids, hairline and earrings in the light of the soup stall.'],
  ['Traveller',1.5,'The shadow of the bamboo hat falls across the brow. A folded collar meets the embroidered robe.'],
  ['Tea merchant',19,'Tea merchant Gu wears a creased cap. Compare the expression and the folds in the sleeves.'],
  ['Silk shop',22,'Madam Shen turns to speak among the bolts of silk.'],
  ['Bridge',11,'A passing umbrella, damp paving joints and soft overcast light on the approach.'],
  ['Willow lane',26.5,'The hems sway as the walkers pass under the trees. Rain collects in the hollows of the stone.'],
  ['Canal',28.5,'Look for broken rooflines, shaded galleries and the reflection of the water gate.'],
  ['East gate',32.5,'The arch carries a new timber gate with layered brackets and dark tiled eaves.'],
  ['Lanterns',40,'Individual windows cast different amounts of light across the water.'],
  ['Night crossing',44.5,'Look at how the wake breaks the reflection behind the skiff.']
]:[
  ['Silk shop',22,'Patterned fabric rolls, layered folds and visible selvedges.'],
  ['Soup buns',14.5,'Bamboo bands, rivets, hand-shaped folds and leaves under the buns.'],
  ['Tea house',19.5,'Wrapped tea cakes, loose leaves, individual labels and a draining tray.'],
  ['Noodle cart',17,'Cut pork belly, scallions, broth and strands of noodles.'],
  ['Willow walk',27,'Branching willows, weathered plaster and shadows following each step.'],
  ['Market',11,'A photographic night sky, tiled roofs and reflected lanterns on the stone.'],
  ['Great hall',1,'Look at the reflected windows and lanterns. The film also shows the moving light and tassels.']
]
const img=(d,t)=>'data:image/jpeg;base64,'+readFileSync('dist/'+d+'/'+String(t*24).padStart(4,'0')+'.jpg').toString('base64')
const path=resolve(portraits?'dist/Compare6.html':'dist/Compare.html')
writeFileSync(path,`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Moonlit River Inn · Then &amp; now</title>
<style>
*{box-sizing:border-box}body{background:#171714;color:#fdf0d8;margin:0;padding:3vh 4vw;font:16px system-ui}
main{max-width:1120px;margin:auto}header{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}h1{font:normal clamp(24px,4vw,42px) Georgia;margin:0}
header small{font-size:12px;text-transform:uppercase;letter-spacing:.15em;color:#d6b17f}nav{display:flex;gap:7px;flex-wrap:wrap;margin:2.2vh 0}button{font:inherit;font-size:14px;border:1px solid #635342;border-radius:7px;background:none;color:inherit;padding:.48em .91em;cursor:pointer}button:hover{border-color:#f7ce94}button[aria-pressed=true]{color:#211714;background:#f5d39e}
figure{margin:0}section{width:min(100%,110vh);margin:auto;overflow:hidden;position:relative;aspect-ratio:1.6;border:1px solid #64533e;border-radius:7px}img{width:100%;height:100%;position:absolute;inset:0;pointer-events:none;object-fit:cover}#new{clip-path:inset(0 0 0 var(--pos))}section:after{content:"";height:100%;position:absolute;left:var(--pos);width:2px;background:#ffebc6;pointer-events:none}input{position:absolute;width:100%;height:100%;margin:0;inset:0;opacity:0;cursor:ew-resize;z-index:2}section:focus-within{outline:2px solid #ffc57d;outline-offset:-3px}
b,span{position:absolute;background:#251917e6;padding:5px 11px;border:1px solid #a4835d;border-radius:6px;top:3%;font-size:14px}b{left:2%}b+b{right:2%;left:auto}span{top:50%;left:var(--pos);transform:translate(-50%,-50%);width:37px;height:37px;display:grid;place-items:center;border-radius:50%;z-index:1;font-size:20px;padding:0}figcaption,p{text-align:center;margin:1.3vh 0;line-height:1.5}p{color:#bea885;font-size:14px}
</style>
<main><header><h1>Moonlit River Inn</h1><small>In-game views · ${old} &amp; ${current}</small></header>
<nav aria-label="Views">${rows.map(([label])=>'<button>'+label+'</button>').join('')}</nav>
<figure><section style="--pos:50%"><img id="old" alt=""><img id="new" alt=""><b>${old}</b><b>${current}</b><span>↔</span><input type="range" value="50" aria-label="Reveal earlier version"></section>
<figcaption aria-live="polite"></figcaption></figure><p>Drag across the scene or use the arrow keys to compare the same camera view.</p></main>
<script>
const data=${JSON.stringify(rows.map(([name,t,caption])=>[name,caption,img(portraits?'portrait-before':'earlier',t),img(portraits?'portrait-proof':'circuit-proof',t)]))}
const el=q=>document.querySelector(q),bar=el('input')
bar.oninput=()=>el('section').style.setProperty('--pos',bar.value+'%')
const buttons=[...document.querySelectorAll('button')]
buttons.forEach((btn,i)=>btn.onclick=()=>{
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
 const [title,caption,a,b]=data[i]
 el('#old').src=a;el('#new').src=b
 el('#old').alt=title+' in ${old}';el('#new').alt=title+' in ${current}'
 el('figcaption').textContent=caption;bar.value=50;bar.oninput()
})
buttons[0].click()
</script></html>`)
const b=await browser()
try{
  const p=await b.newPage({viewport:{width:1220,height:860}})
  await p.goto(pathToFileURL(path).href)
  for(const [label] of rows){
    await p.getByRole('button',{name:label,exact:true}).click()
    await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
    await p.getByRole('slider').press('ArrowRight')
    assert.equal(await p.getByRole('slider').inputValue(),'51')
  }
  await p.locator('button').first().click()
  if(portraits){
    await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
    await p.getByRole('slider').press('Home')
    assert.equal(await p.getByRole('slider').inputValue(),'0')
    await p.getByRole('slider').press('End')
    assert.equal(await p.getByRole('slider').inputValue(),'100')
    await p.locator('button').first().click()
  }
  await p.screenshot({path:portraits?'dist/compare6.jpg':'dist/compare.jpg'})
  if(portraits){
    // Four identical-size in-game captures with no extra grading or retouching.
    const panel=await b.newPage({viewport:{width:1448,height:888}})
    await panel.setContent(`<!DOCTYPE html><style>
      body{margin:0;background:#171512;color:#f2e4cc;display:grid;grid-template-columns:1fr 1fr;gap:4px 8px}
      h2{margin:0;padding:0 24px;line-height:56px;font:500 19px/56px system-ui;letter-spacing:.05em}
      h2+ h2{background:#30261e;color:#ffda96}
      img{display:block;width:720px;height:412px;object-fit:cover}
      </style><h2>V5 &nbsp; · &nbsp; The village circuit</h2><h2>V6 &nbsp; · &nbsp; River portraits</h2>
      ${[16,32.5].flatMap(t=>['portrait-before','portrait-proof'].map(d=>'<img alt="" src="'+img(d,t)+'">')).join('')}`)
    await panel.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
    await panel.screenshot({path:'dist/Portraits.jpg',quality:97})
  }
}finally{await b.close()}
