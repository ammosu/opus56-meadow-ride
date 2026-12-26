// PORT=5278 MAXB=1 node tools/cityguide.mjs [截圖名]
// 停在每一區，用真正的按鍵按鈴。固定同一個瞬間和鏡位，量有 / 無引路燈的畫面差異。
import { open } from './lib.mjs';
import assert from 'node:assert/strict';
const tag=process.argv[2];
const {b,p,errs}=await open('?manual=1&mode=story&q=mid',880,495);
try {
  const sites=[4,25,79,169,273,347,401,470,535,621,727,805,856,891,925,945,963];
  await p.evaluate(()=>{
    __game.view('cHeart',{ui:1});
    const g=__game.game,c=g.W3.city,r=g.jn.city,P=g.phys;
    g.hideUI=false;g.simInput=null;g.auto=false;
    window.station=(s,turn,mode)=>{
      r.bell=r.lift=r.meet=0;r.received=s>c.desk;
      r.enter(s,turn?1:0,c.at(s).yaw+turn);
      g.cam.mode=mode;g.cam.snap();g.ui.action();
      __game.step(.18);
      if (r.locked || P.crash || r.bell || P.speed>.2) throw Error('沒有停好 '+[s,turn,mode,P.speed]);
    };
    window.measure=()=>{
      __game.step(1.38);
      const t=r.bell;
      if(!(t>3.52&&t<3.72)) throw Error('鈴聲時間 '+t);
      const {W,H}=g.P,gl=g.P.r.getContext();
      const capture=level=>{
        r.bell=level;
        for(let k=0;k<5;k++)g.draw(0);
        const a=new Uint8Array(W*H*4);
        gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);
        return a;
      };
      const old=capture(0),light=capture(t);
      let glow=0,strong=0;
      for(let i=0;i<old.length;i+=4) {
        const delta=(light[i]-old[i])*.55+(light[i+1]-old[i+1])*.45;
        if(delta>18)glow++;if(delta>46)strong++;
      }
      return {s:c.s,glow,strong,w:W,h:H,tip:g.ui.hint.textContent,shown:g.ui.hint.classList.contains('show'),
        across:r.across,where:g.city.u.uGuide.value.x};
    };
    window.aligned=()=>{
      __game.step(1.03);
      const a=c.at(c.s),cam=g.camera,V=cam.getWorldDirection(cam.position.clone());
      return {tip:g.ui.hint.textContent,shown:g.ui.hint.classList.contains('show'),
        s:c.s,aligned:Math.cos(P.yaw-a.yaw),across:r.across,front:a.dx*V.x+a.dz*V.z};
    };
  });
  let count=0,turned=0,shots=0,slow=0,worst=Infinity,small=Infinity,drift=0,obscure=[];
  await p.keyboard.down('x');
  for(const mode of ['chase','first','orbit'])for(const turn of [0,1.71,Math.PI]) {
    let low=Infinity,m=1,place=0;
    for(const s of sites) {
      await p.evaluate(q=>station(...q),[s,turn,mode]);
      await p.keyboard.press('e');
      const r=await p.evaluate(()=>measure());
      assert.equal(r.across,!!turn,JSON.stringify(r));assert(Math.abs(r.where-s)<.15);
      assert.equal(r.shown && r.tip.includes('R'),!!turn);
      if(r.glow<low){low=r.glow;place=s;}
      worst=Math.min(worst,r.glow);small=Math.min(small,r.strong);
      if (r.glow<90)obscure.push([mode,turn,s,r.glow]);
      const save=tag && [4,169,401,535,805,891,945,963].includes(s) && (turn===0||s===401 || mode==='orbit'&&turn>3);
      const snap=async name=>{shots++;await p.screenshot({path:'shots/'+tag+'_'+name+'.jpg',type:'jpeg',quality:90});};
      if (save)await snap([mode,Math.round(turn),s].join('-'));
      if(turn) {
        await p.keyboard.press('r');
        const a=await p.evaluate(()=>aligned());
        assert(a.aligned>.99&&!a.across&&!(a.shown&&a.tip.includes('R')),'未轉正 '+JSON.stringify(a));
        drift=Math.max(drift,Math.abs(a.s-r.s));m=Math.min(m,a.front);
        if(a.front<.45)slow++;
        if (save&&s===401)await snap([mode,Math.round(turn),s,'r'].join('-'));
        turned++;
      }
      count++;
    }
    console.log(mode,turn.toFixed(2),'最少亮點',low,'位置',place,'轉正後鏡頭朝前分量',m.toFixed(2));
  }
  await p.keyboard.up('x');
  console.log('按鈴',count,'轉正',turned,'前後偏移',drift.toFixed(3),'m，轉正後沒看向前方',slow,'最少增亮',worst,'強光',small,'截圖',shots,'console',errs.length);
  assert(count&&turned&&drift<.1&&!slow&&!errs.length);
  assert(!obscure.length,JSON.stringify(obscure));
} finally {await b.close();}

