import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import {checkRideTap} from './ride-tap.mjs';

const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const page=await browser.newPage({viewport:{width:640,height:360},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))});
  const url=new URL('rides.html?route=river',process.env.BASE_URL||'http://127.0.0.1:5199/');
  await page.goto(url.href);
  await page.waitForSelector('#go:enabled',{timeout:90000});
  const speed=async(min,max=100)=>page.waitForFunction(([a,b])=>{
    const v=Number(document.getElementById('speed').textContent);
    return v>=a&&v<=b;
  },[min,max],{timeout:45000});
  await page.keyboard.down('ArrowUp');
  await speed(6);
  await page.keyboard.down('Shift');
  await page.waitForFunction(()=>document.querySelector('#effort').textContent==='衝刺');
  await page.keyboard.up('Shift');
  await page.keyboard.up('ArrowUp');
  await page.keyboard.down('ArrowDown');
  await speed(0,1);
  await page.keyboard.up('ArrowDown');
  await page.keyboard.down('w');
  await speed(4);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await page.keyboard.up('w');
  await page.waitForSelector('main:visible');
  console.log('arrow keys, braking, W, blur pause OK');
  for(const [width,height] of [[640,360],[320,568],[390,844]]){
    await page.setViewportSize({width,height});
    const bad=await page.evaluate(()=>{
      const main=document.querySelector('main');
      const issues=[];
      if(main.scrollWidth>main.clientWidth)issues.push('overflow');
      if(document.querySelector('header').getBoundingClientRect().bottom>main.getBoundingClientRect().top)issues.push('overlap');
      for(const b of document.querySelectorAll('header a,header button,main button')){
        const r=b.getBoundingClientRect();
        if(r.height&&(r.height<44||r.left<0||r.right>innerWidth))issues.push(b.innerText);
      }
      return issues;
    });
    await page.screenshot({path:`out/controls-${width}.jpg`});
    assert.deepEqual(bad,[],String(width)+' '+bad);
  }
  await page.locator('#go').tap();
  await page.evaluate(()=>{
    const canvas=document.getElementById('view');
    canvas.addEventListener('touchstart',()=>canvas.dataset.touched='yes',{once:true});
  });
  await page.locator('#bell').tap();
  assert.equal(await page.locator('#view').getAttribute('data-touched'),null);
  await page.keyboard.press('h');
  await page.waitForSelector('body.clear',{state:'attached'});
  const cdp=await page.context().newCDPSession(page);
  const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const left={x:65,y:520,id:1},right={x:310,y:800,id:2};
  await touch('touchStart',left,right);
  await touch('touchMove',{...left,x:124},right);
  await page.waitForSelector('body:not(.clear)',{state:'attached'});
  await speed(7);
  await page.screenshot({path:'out/controls-turn.jpg'});
  const effort=label=>page.waitForFunction(want=>document.querySelector('#effort').textContent===want,label);
  const sprint={...right,x:185};
  await touch('touchMove',left,sprint);
  await effort('衝刺');
  await speed(14);
  await page.screenshot({path:'out/controls-sprint.jpg'});
  await touch('touchMove',left,{...right,x:270});
  await effort('衝刺');
  await touch('touchMove',left,right);
  await effort('');
  await touch('touchMove',left,{...sprint,y:838});
  await effort('煞車');
  await speed(0,1);
  await touch('touchCancel');
  await effort('');
  const box=await page.locator('#look').boundingBox();
  assert(box.width>=44&&box.height>=44);
  const gaze={x:box.x+box.width/2,y:box.y+box.height/2,id:4};
  const side={...gaze,x:gaze.x+96,y:gaze.y-12};
  await touch('touchStart',gaze,right);
  await touch('touchMove',side,right);
  await speed(7);
  await page.screenshot({path:'out/controls-look.jpg'});
  await touch('touchMove',side,{...right,y:838});
  await speed(0,1);
  await touch('touchEnd');
  await page.locator('#look').tap();
  await page.evaluate(async()=>{
    for(let n=0;n<10;n++)await new Promise(requestAnimationFrame);
  });
  await page.screenshot({path:'out/controls-forward.jpg'});
  await speed(0,1);
  await checkRideTap(page,'#bell');
  const camera=page.locator('#camera');
  const original=await camera.getAttribute('title');
  await checkRideTap(page,'#camera');
  assert.notEqual(await camera.getAttribute('title'),original);
  await camera.tap();
  assert.equal(await camera.getAttribute('title'),original);
  await checkRideTap(page,'#sound');
  await page.locator('#sound').tap();
  await checkRideTap(page,'#menu');
  await page.waitForSelector('main:visible');
  await page.tap('#go');
  await page.locator('#menu').tap();
  await page.waitForSelector('main:visible');
  assert.deepEqual(errors,[]);
  console.log('touch layout, dual touch, restore HUD, bottom-edge brake, cancel and pause OK');
}finally{await browser.close()}
