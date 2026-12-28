// 診斷用俯視鏡頭。只在測試伺服器移動相機，保留第一人稱關節及陰影。
import {createServer} from 'vite';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const server=await createServer({
  server:{host:'127.0.0.1',port:5208,hmr:false,open:false},
  plugins:[{
    name:'inspect-shadow',
    transform(code,id){
      if(!id.endsWith('/src/scenic/main.js'))return;
      return code.replace('pipe.render(scene,camera,',`
        camera.position.copy(rig.root.position).add(new T.Vector3(.4,3.6,0));
        camera.up.set(-1,0,0);
        camera.lookAt(camera.position.x,camera.position.y-1,camera.position.z);
        camera.fov=43;camera.updateProjectionMatrix();
        riderShadow.mesh.visible=rig.fp&&!window.hideShadow;
        window.toggleShadow=()=>{window.hideShadow=true;redraw=true};
        pipe.render(scene,camera,`);
    }
  }]
});
let browser;
try{
  await server.listen();
  browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
  const page=await browser.newPage({viewport:{width:720,height:620}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const url=new URL('rides.html?route=coast',server.resolvedUrls.local[0]);
  url.searchParams.set('m',process.argv[2]||'0');
  await page.goto(url.href);
  await page.waitForSelector('#go:enabled',{timeout:90000});
  await page.addStyleTag({content:'header,main,footer,body::before{display:none!important}'});
  const a=await page.screenshot({path:'out/rider-shadow.jpg',quality:94});
  await page.evaluate(()=>{window.toggleShadow();return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))});
  const b=await page.screenshot({path:'out/rider-shadow-off.jpg',quality:94});
  assert.deepEqual(errors,[]);
  assert(!a.equals(b),'車手投影沒有出現在畫面內');
}finally{
  await browser?.close();
  await server.close();
}
