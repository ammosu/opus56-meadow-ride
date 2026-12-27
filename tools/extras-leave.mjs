// node tools/extras-leave.mjs pairfinal key,pad,touch
// 每版各取同一種裝置在石桌留下的實際存檔，從標題接續，再煞車倒退。每格比到白石線為止。
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
import { open } from './lib.mjs';
import { controller,reloadPlayer } from './extras-input.mjs';
const [pair='pairfinal',devices='key,pad,touch',after='out/build',before='out/extras/baseline']=process.argv.slice(2);
assert(/^[\w-]+$/.test(pair));

async function leave(device,label,dir) {
  const touch=device==='touch';
  const source='out/extras/'+pair+'-'+label+'/'+device;
  const out='out/extras/'+pair+'/leave-'+device;
  mkdirSync(out,{recursive:true});
  const stored=JSON.parse(readFileSync(source+'/放好後等六秒.json','utf8'));
  assert.equal(JSON.parse(stored['ride.story']).st,'leave');
  const server=await preview({configFile:false,build:{outDir:dir},preview:{host:'127.0.0.1',port:0,strictPort:true}});
  try{
    process.env.PORT=String(server.httpServer.address().port);
    const {b,p,errs}=await open('?mode=story&manual&keep&flow=1&q='+(touch?'low':'mid'),touch?390:1280,touch?844:720,{page:{hasTouch:touch}});
    try{
      const c=await controller(p,device,out);
      await reloadPlayer(p,c,stored);await c.start();await c.tick(360,true);
      const state=await p.evaluate(()=>{
        const g=__game.game,u=g.ui;
        return {st:g.story.dl.st,text:u.hint.classList.contains('show')?u.hint.innerText:''};
      });
      assert.equal(state.st,'leave');
      await c.shot(label+'-wait');
      if(label==='new')assert(state.text.includes('退到白石線外'));
      await c.ride({brake:1});
      const frames=await p.evaluate(()=>{
        const g=__game.game,d=g.story.dl,p=g.phys,points=[];
        for(let n=0;n<600&&d.st==='leave';n++){
          g.update(1/60);
          points.push([p.x,p.z,p.speed,p.back,d.st,d.t,g.input.out.brake]);
        }
        return points;
      });
      await c.ride();await c.shot(label+'-paid');
      assert.equal(frames.at(-1)[4],'paid');
      assert(frames.some(a=>a[3]&&a[6]>.95));
      assert.deepEqual(errs,[]);
      writeFileSync(out+'/'+label+'.json',JSON.stringify({state,frames}));
      console.log(device,label,frames.length,'格',state.text,'console',errs.length);
      return frames;
    }finally{await b.close();}
  }finally{await server.close();}
}
for(const device of devices.split(',')){
  const a=await leave(device,'baseline',before);
  const b=await leave(device,'new',after);
  assert.deepEqual(b,a);
  console.log('PASS',device,a.length,'格一樣，煞車到退線',(a.length/60).toFixed(3),'秒');
}
