import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const page=await browser.newPage({viewport:{width:640,height:360}});
  const errors=[];
  const strict=process.argv.includes('--strict');
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('texture units')||(strict&&m.type()==='warning'))errors.push(m.text())});
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype;
    const link=proto.linkProgram;
    const programs=[];
    proto.linkProgram=function(program){
      link.call(this,program);
      programs.push([this,program]);
    };
    window.countSamplers=()=>programs.flatMap(([gl,p])=>{
      if(!gl.isProgram(p))return [];
      let names=[];
      for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
        const u=gl.getActiveUniform(p,i);
        if([gl.SAMPLER_2D,gl.SAMPLER_3D,gl.SAMPLER_2D_SHADOW,gl.SAMPLER_2D_ARRAY,gl.SAMPLER_CUBE].includes(u.type))names.push(...Array(u.size).fill(u.name));
      }
      return names.length>=15?[names.join(',')]:[];
    });
    window.shaderDiagnostics=()=>{
      const lines=new Set();
      for(const [gl,p] of programs){
        if(!gl.isProgram(p))continue;
        for(const shader of gl.getAttachedShaders(p)){
          const log=gl.getProgramInfoLog(p)||gl.getShaderInfoLog(shader)||'';
          if(!log.includes('warning'))continue;
          const stage=gl.getShaderParameter(shader,gl.SHADER_TYPE)===gl.FRAGMENT_SHADER?'FS':'VS';
          const src=gl.getShaderSource(shader);
          const calls=[...new Set(Array.from(src.matchAll(/\btexture\((\w+)/g),m=>m[1]))];
          const debug=gl.getExtension('WEBGL_debug_shaders');
          const translated=debug?.getTranslatedShaderSource(shader)?.split('\n');
          for(const [,line,id,message] of log.matchAll(/\((\d+),[^)]+\): warning (X\d+): ([^\n]+)/g)){
            lines.add([id,line,message.trim(),stage,calls.join(','),src.slice(-58),translated?.[+line-1]?.trim()?.slice(0,150)].join(' '));
          }
        }
      }
      return [...lines];
    };
  });
  const glacier=process.argv.includes('--glacier');
  const scenic=glacier||process.argv.includes('--scenic');
  const island=process.argv.includes('--island');
  if(island)await page.addInitScript(()=>localStorage.setItem('ride.book',JSON.stringify({v:1,completed:true})));
  const path=glacier?'rides.html?route=glacier&m=959':
    scenic?'rides.html?route=coast':island?'chapter2.html?manual=1&q=low':'?manual=1&mode=journey';
  await page.goto(new URL(path,process.env.BASE_URL||'http://127.0.0.1:5199/').href);
  if(scenic)await page.waitForSelector('#go:enabled',{timeout:90000});
  else await page.waitForFunction(()=>window.__game?.ready,null,{timeout:120000});
  if(glacier){
    await page.waitForSelector('#viewer img',{state:'attached'});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  }
  const names=await page.evaluate(()=>window.countSamplers());
  for(const list of new Set(names))console.log(list.split(',').length,list);
  if(island)assert(new URL(page.url()).pathname.endsWith('chapter2.html'));
  if(strict||process.argv.includes('--warnings')){
    const details=await page.evaluate(()=>window.shaderDiagnostics());
    console.log(details);
    if(strict)assert.deepEqual(details,[]);
  }
  assert.deepEqual([...new Set(errors)],[]);
}finally{await browser.close()}
