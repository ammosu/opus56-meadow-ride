import {open} from './lib.mjs'
import assert from 'node:assert/strict'
const {p,b,errs}=await open('?lang=en&manual=1&mode=story&q=low',1000,620)
const shot=async(name,width,height)=>{
  await p.setViewportSize({width,height})
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
  const visible=await p.evaluate(()=>{
    const g=__game.game;g.resize();g.stepBy(.05);g.draw(0);g.draw(0)
    return document.body.innerText
  })
  console.log(name,visible.slice(0,300))
  assert.doesNotMatch(visible.replaceAll('繁體中文',''),/[一-龥]/)
  if(name==='title'||name==='phone'){
    assert.match(visible,/Meadow Ride/)
    const collisions=await p.evaluate(()=>{
      const links=[...document.querySelectorAll('.language,.scenic-link,.island-link,.ex-cover button')]
      const hidden=links.map(link=>link.hidden)
      links.forEach(link=>link.hidden=false)
      const rects=links.map(link=>link.getBoundingClientRect())
      links.forEach((link,i)=>link.hidden=hidden[i])
      return links.filter((_,i)=>rects.slice(i+1).some(r=>{
        const a=rects[i]
        return a.left<r.right && a.right>r.left && a.top<r.bottom && a.bottom>r.top
      })).map(link=>link.className)
    })
    assert.deepEqual(collisions,[])
  }
  await p.waitForTimeout(400)
  await p.screenshot({path:'out/english-'+name+'.jpg'})
}
try{
  await p.addStyleTag({content:'#ui * {transition:none!important}'})
  await shot('title',1000,620)
  await shot('phone',360,740)
  await p.evaluate(()=>{const g=__game.game;g.begin();g.stepBy(7.2)})
  await shot('intro',360,740)
  await p.evaluate(()=>{const g=__game.game;g.story.sc.skip=true;g.stepBy(.12)})
  await shot('order',360,740)
  await shot('order-wide',960,540)
  await p.evaluate(()=>__game.game.toggleMenu(true))
  await shot('menu',360,740)
  assert.deepEqual(errs,[])
}finally{await b.close()}
