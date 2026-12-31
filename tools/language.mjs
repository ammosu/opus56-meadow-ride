import {open} from './lib.mjs';
import assert from 'node:assert/strict';
const {p,b,errs}=await open('?manual=1&mode=story&q=low',360,740);
try {
  const ready=()=>p.waitForFunction(()=>window.__game?.ready,null,{timeout:120000});
  const lang=()=>p.evaluate(()=>document.documentElement.lang);
  await p.evaluate(()=>__game.game.stepBy(.1));
  const toggle=p.locator('.language');
  assert.equal(await toggle.innerText(),'English');
  await toggle.click();await p.waitForURL(/lang=en/);await ready();
  assert.equal(await lang(),'en');
  await p.evaluate(()=>__game.game.stepBy(.1));
  assert.equal(await toggle.innerText(),'繁體中文');
  await p.locator('.scenic-link').click();await p.waitForURL(/rides.html/);
  await p.waitForSelector('#routes button');
  assert.equal(await lang(),'en');
  const names=await p.locator('#routes button').allTextContents();
  console.log(names);
  assert.deepEqual(names,['Saltwind Coast','Riverside Sunset','Cedar Trail','Glacier Lake']);
  await p.waitForFunction(()=>!document.querySelector('#go').disabled,null,{timeout:120000});
  for(const [width,height] of [[360,740],[640,360],[1200,720]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(450);
    await p.screenshot({path:'out/english-scenic-'+width+'.jpg'});
    const info=await p.evaluate(()=>[document.body.innerText,Array.from(document.querySelectorAll('header button,.options button,a,#go')).filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+2).map(e=>e.innerText)]);
    console.log(width,info[1],info[0].match(/[一-龥]+/g));
    assert.deepEqual(info[1],[]);
    assert(!/[一-龥]/.test(info[0]));
  }
  await p.locator('header a').click();await p.waitForURL('**/');await ready();
  assert.equal(await lang(),'en');
  await toggle.click();await p.waitForURL(/lang=zh/);await ready();
  assert.match(await lang(),/^zh/);
  assert.deepEqual(errs,[]);
}finally{await b.close()}
