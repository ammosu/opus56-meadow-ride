import assert from 'node:assert/strict';

// 先用右手在畫布踩踏，再以另一指操作。不要用合成 click 取代瀏覽器觸控事件。
export async function checkRideTap(page,selector) {
  const cdp=await page.context().newCDPSession(page);
  const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const {width,height}=page.viewportSize();
  const pedal={x:width*.74,y:height*.54,id:1};
  const button=page.locator(selector);
  const r=await button.boundingBox();
  const tap={x:r.x+r.width/2,y:r.y+r.height/2,id:2};
  const start=async()=>{
    await touch('touchStart',pedal);
    await touch('touchStart',pedal,tap);
  };
  await button.evaluate(b=>{
    b.dataset.taps='0';
    b.addEventListener('click',()=>b.dataset.taps=String(Number(b.dataset.taps)+1));
  });
  try{
    await start();
    await touch('touchCancel');
    await start();
    await touch('touchMove',pedal,{...tap,y:tap.y+(tap.y>height/2?-65:65)});
    await touch('touchMove',pedal,tap);
    await touch('touchEnd');
    assert.equal(await button.getAttribute('data-taps'),'0',selector+' 取消和滑出後不可觸發');
    await start();
    await touch('touchEnd');
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.equal(await button.getAttribute('data-taps'),'1',selector+' 踩踏中點按一次');
  }finally{await cdp.detach()}
}
