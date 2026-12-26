// 自由騎在島上有兩條路。從同一個舊檔出發，實際跑遊戲的選單、視圖、存檔與地面切換。
import assert from 'node:assert/strict';
import { open } from './lib.mjs';
const tag=process.argv[2], {b,p,errs}=await open('?mode=journey&manual=1&keep=1&q=mid',1152,648);
try {
  const routes=[];
  for(const visit of [false,true]){
    await p.evaluate(visit=>{
      const g=__game.game,j=g.jn,S=g.story,P=g.phys,W=g.W3,c=W.city,r=j.city;
      g.begin();
      const check=(x,n)=>{if(!x)throw Error(n+' '+[g.mode,g.state,j.st,j.ii,Math.round(c.s)]);};
      const [x,z]=W.isle[77], [a,d]=W.isle[78];
      const old={ st:'isle',i:j.T.length-3,q:[x,z,Math.atan2(a-x,z-d)],t:653,s:W.len,h:15,down:321 };
      check(g.mode==='journey'&&!S.on&&j.resume(old),'自由騎舊檔');
      g.hour=15;g.cam.snap();g.state='ride';g.look=null;g.blend=null;
      const marks=new Set(), rooms=new Set(), gates=[95,260,422,648,897,944];
      let frames=0, inside=0, bright=0, echo=0, lookout=0, swaps=0, drift=0, load=0, pedalling=0;
      // 模擬存檔的那一刻暫時取消 manual，讓正常選單與自動保存都走遊戲本來的路徑。
      function cross(){
        const s=c.s, point=[P.x,P.y,P.z], lift=r.lift;
        g.toggleMenu(true);g.toggleMenu(false);
        const saved=g.loadTrip();
        check(saved?.st==='city'&&Math.abs(saved.city.s-s)<.002,'選單保存');
        if(!(load%3)){
          g.setMode('roam');g.update(1/60);
          check(W.zone==='ground'&&!S.on&&!S.cargo.root.visible,'漫遊還原');
          g.setMode('journey');swaps++;
        } else if(load%3===1){
          localStorage.setItem('ride.story',JSON.stringify({v:1,n:2,lush:.66,st:'order',opened:true,said:4}));
          g.setMode('story');g.update(1/60);
          check(S.on&&W.story&&W.zone==='ground'&&S.dl.n===2,'切去故事');
          g.setMode('journey');swaps++;
        } else {
          g.trip=g.loadTrip();j.start();g.resumeTrip();
        }
        check(g.mode==='journey'&&!S.on&&!W.story&&j.st==='city'&&W.zone==='city','切回城內');
        check(Math.abs(c.s-s)<.03&&Math.abs(lift-r.lift)<.02,'跨模式讀檔');
        drift=Math.max(drift,Math.hypot(P.x-point[0],P.y-point[1],P.z-point[2]));
        load++;
      }
      window.stepFree=()=>{
        g.manual=false;
        try {
          while(frames++<60*455){
            const o=j.auto('normal');
            if (visit && j.st==='isle' && !r.exited && j.ii>=86){
              const a=c.at(11), e=Math.atan2(a.x-P.x,P.z-a.z)-P.yaw;
              o.steer=Math.max(-1,Math.min(1,Math.atan2(Math.sin(e),Math.cos(e))*3));
            }
            g.simInput=o;g.update(1/60);
            if(o.pedal>0)pedalling++;
            check(!S.on&&!W.story&&!P.upgrades&&!P.load&&!g.ui.caption.classList.contains('show')&&!g.ui.paper.classList.contains('show'),'不應有對白或貨物');
            if(g.look)lookout++;
            if(j.st==='isle'&&!r.exited&&c.door>.99)bright++;
            if(j.st==='city'){
              inside++; rooms.add(c.stage(c.s));
              check(!r.meet&&!r.received,'自由騎不交貨');
              if(gates.length&&c.s>=gates[0]||!gates.length&&r.lift>4&&load===6){
                if(gates.length)gates.shift();
                cross(); S.ring(); check(r.bell>4,'鈴聲');echo++;
              }
            }
            const name= j.st==='city' ? (r.lift>5?'lift':rooms.size&&r.room) :
              j.st==='isle'&&j.ii>86?(r.exited?'south':'fork'):j.st==='end'&&g.look?.t>9?'end':'';
            if(name&&!marks.has(name)||!(frames%75))g.draw(1/60);
            if(name&&!marks.has(name)) {marks.add(name); return {mark:name};}
            if(lookout>700 && !g.look && g.state==='ride'){
              return {done:true,visit,frames,inside,bright,echo,lookout,swaps,drift,load,pedalling,
                rooms:[...rooms], marks:[...marks], falls:j.falls, catches:j.catches, exited:r.exited};
            }
          }
          check(false,'沒有完成回望');
        }finally {g.manual=true;g.simInput=null;}
      };
    },visit);
    let state;
    for(let i=0;i<25;i++){
      state=await p.evaluate(()=>stepFree());
      if(state.done)break;
      if(tag)await p.screenshot({type:'jpeg',quality:87,path:'shots/'+tag+'_'+(visit?'city':'direct')+'-'+state.mark+'.jpg'});
    }
    console.log(visit?'進城':'原草徑',JSON.stringify(state));routes.push(state);
    assert(state.done&&state.lookout>700&&state.bright&&state.pedalling&&!state.falls&&!state.catches);
    assert.equal(state.exited,visit);
    if(visit)assert(state.inside>8000&&state.rooms.length>=6&&state.load===7&&state.echo===7&&state.swaps>=4&&state.drift<.30);
    else assert(!state.inside);
  }
  assert(!errs.length);
  console.log('自由騎',routes.length,'條路全程無對白，均回望後可繼續騎，console',errs.length);
} finally { await b.close(); }
