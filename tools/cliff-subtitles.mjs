// 南崖回望：用實際字型排版所有送貨與車轍分支。運鏡只走一次，各比例逐格投影輪緣。
import assert from 'node:assert/strict';
import { cliff } from '../src/game/words.js';
import { open } from './lib.mjs';

const scripts = [[], Array(3).fill({q:1})].flatMap(log =>
  [0,1,2].map(n => cliff(log, Array(n).fill([[1,2,3,4]]))));
const lines = Array.from({length:4}, (_,i) => [...new Set(scripts.map(s=>s[i][1]))]);
assert.deepEqual(lines.map(a=>a.length), [2,3,1,1]);
const sizes = [
  [320,480], [320,568,34], [375,667], [390,844,34], [412,412],
  [480,320], [480,320,21,36], [560,320,21,28], [568,320], [600,320,21,47],
  [640,360], [667,375], [844,390,21,47], [768,1024,20], [1024,768,20],
  [1280,720], [1600,900], [2560,1080], [1920,1080], [1280,540], [932,430,21,59],
  [1920,540], [1536,864], [1366,768], [3840,2160], [360,640,34], [320,568,21,16]
];
const {b,p,errs} = await open('?manual=1&mode=story&q=low', 800,450,
  {page:{isMobile:true,hasTouch:true}});
try {
  const samples = await p.evaluate(sizes=>{
    const g=__game.game, j=g.jn, c=g.camera, r=g.rig, v=c.position.clone();
    g.begin();
    __game.view('cLift',{ui:1});
    const [x,z]=g.W3.isle.at(-3);
    if (!j.resume({...j.save(),st:'isle',q:[x,z,1.42],visited:true})) throw Error('南口接續失敗');
    g.simInput=null;
    g.state='ride';
    g.cam.snap();
    for(let i=0;i<900&&!g.look;i++) g.update(1/60);
    if(!g.look) throw Error('未到南崖');
    const result=sizes.map(()=>({bottom:[0,0,0,0],edge:0,frames:0}));
    const size=g.forceSize;
    while(g.look && g.look.t<20.45) {
      g.update(1/60);
      const t=g.look.t;
      const line=[1,6,11,15.5].findLastIndex(start=>t>=start);
      sizes.forEach(([w,h],i)=>{
        g.forceSize=sizes[i];
        c.aspect=w/h;
        g.updLook(0);
        const s=result[i];
        s.frames++;
        const measure = () => {
          v.project(c);
          s.edge=Math.max(s.edge,Math.abs(v.x),Math.abs(v.y));
          if(line>=0) s.bottom[line]=Math.max(s.bottom[line],(1-v.y)*.5*h);
        };
        for (const part of [r.head,r.pack]) {
          v.setFromMatrixPosition(part.matrixWorld);
          measure();
        }
        for (const wheel of [r.wF,r.wR]) for(let k=0;k<16;k++) {
          const a=k*Math.PI/8;
          v.set(0,.37*Math.cos(a),.37*Math.sin(a)).applyMatrix4(wheel.matrixWorld);
          measure();
        }
      });
    }
    g.forceSize=size;
    g.resize();
    return result;
  },sizes);
  const failures=[];
  for (const [i,[width,height,bottom=0,side=0]] of sizes.entries()) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(a=>Math.abs(__game.game.camera.aspect-a)<.001,width/height);
    const sample=samples[i];
    const gap=await p.evaluate(async ({lines,bottom,side,edges})=>{
      const ui=__game.game.ui, el=ui.ln;
      for (const [key,n] of [['l',side],['r',side],['b',bottom]]) el.style.setProperty('--safe-'+key,n+'px');
      await document.fonts.ready;
      return Math.min(...lines.flatMap((group,i)=>group.map(text=>{
        ui.line(text,5);
        const range=document.createRange();
        range.selectNodeContents(el);
        const rect=range.getBoundingClientRect();
        if(!rect.height || rect.left<side || rect.right>innerWidth-side || rect.bottom>innerHeight-bottom)
          throw Error('字幕出框 '+text);
        return rect.top-edges[i];
      })));
    },{lines,bottom,side,edges:sample.bottom});
    const row={width,height,bottom,side,frames:sample.frames,edge:+sample.edge.toFixed(4),gap:+gap.toFixed(2)};
    console.log(row.width,row.height,bottom,side,row.frames,row.edge,row.gap);
    if(sample.frames<1200 || sample.edge>=1 || sample.bottom.some(y=>!(y>0)) || !(gap>=8)) failures.push(row);
  }
  assert.deepEqual(errs,[]);
  assert.deepEqual(failures,[]);
} finally {
  await b.close();
}
