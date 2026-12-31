// 用瀏覽器文字實際排版後的方框，檢查對白有沒有蓋到選項、紙張、控制鍵。三種比例和窄手機。
import assert from 'node:assert/strict';
import { open } from './lib.mjs';
import { fullOpening as opening,leaving,home,meeting } from '../src/game/words.js';
const tag=process.argv[2], sizes=[[390,844],[320,480],[344,550],[360,720],[375,667],[320,568],[412,915],[384,854],[430,762],[600,800],[700,700],[360,640],[393,852],[428,926],[512,740],[768,1024],[1024,768],[844,390],[640,360],[652,480],[740,360],[731,411],[667,375],[780,420],[896,414],[922,390],[680,530],[670,511],[742,736],[720,450],[1000,750],[991,480],[1080,1920],[568,320],[744,538],[812,598],[902,664],[900,506],[1280,720],[2560,1440]];
for(const width of [568,630,669,670,700,701,844]){
  for(const height of [499,500,501,519,520,521]){
    if(!sizes.some(([w,h])=>w===width&&h===height))sizes.push([width,height]);
  }
}
const {b,p,errs}=await open('?mode=story&manual=1&q=low'+(process.env.RIDE_LANG==='en'?'&lang=en':''),390,844,{page:{hasTouch:true}});
try {
  // 計算穩定顯示時的位置，不能拿過場尚未滑入的框來測。
  await p.addStyleTag({content:'#ui * {transition:none !important}'});
  await p.evaluate(()=>__game.view('cWorkbench'));
  let checks=0,total=0,bad=0,parcels=0,hits=0,intercepts=0;
  for(const [width,height] of sizes) {
    await p.setViewportSize({width,height});
    const report=await p.evaluate(({opening,leaving,meeting,home})=>{
      const g=__game.game,S=g.story,u=g.ui,d=S.dl;
      let count=0,pairs=0,gifts=0,targets=0,stolen=0;const errors={};
      g.camera.aspect=innerWidth/innerHeight;
      function parcel(tip) {
        if(!tip)return;
        const c=g.camera,F=S.village,t=F.root.getObjectByName('桌上的'+tip),obj=t.children[1],P=obj.geometry.attributes.position;
        obj.updateWorldMatrix(true,false);
        const v=c.position.clone(),a=u.paper.getBoundingClientRect(),b=u.who.getBoundingClientRect();
        for(const sec of [1.39,2.5,3.26]){
          F.parcel(tip,sec);
          let x=1e4,z=-1,y=1e4,w=-1;
          for(let i=0;i<P.count;i++) {
            v.fromBufferAttribute(P,i).applyMatrix4(obj.matrixWorld).project(c);
            const X=(v.x+1)*.5*innerWidth,Y=(1-v.y)*.5*innerHeight;
            x=Math.min(x,X);z=Math.max(z,X);y=Math.min(y,Y);w=Math.max(w,Y);
          }
          gifts++;
          const box=[x,y,z,w,a.right,a.bottom,b.top].map(Math.round);
          if(x<a.right&&y<a.bottom)errors['單碰'+tip]=box;
          if(x<0||y<0||w>b.top||z>innerWidth)errors['字碰或出界'+tip]=box;
        }
      }
      // opacity:0 仍可能吃掉往左轉、右邊踩踏或跳過開場的第一下。
      function pointer(el,visible,k){
        const r=el.getBoundingClientRect();
        const target=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);
        if(!r.width&&!visible)return;
        targets++;
        if(visible ? !el.contains(target) : target!==document.querySelector('#view')){
          errors[k]??=[target?.className,Math.round(r.x),Math.round(r.y)];
          stolen++;
        }
      }
      const test=(where,q,skip=false)=>{
        u.speak(q); u.update(0,g);
        if(!u.caption.classList.contains('show'))throw Error('字幕消失');
        const testRect=(name,r)=>{
          if(r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight)fail(name+'出界',r);
        };
        const targets={};
        const fail=(k,r)=>{errors[k]??=[where,...[r.x,r.y,r.right,r.bottom].map(Math.round)];};
        if(u.paper.classList.contains('show'))targets['紙']=u.paper.getBoundingClientRect();
        if(u.bellB.classList.contains('on'))targets['鈴']=u.bellB.getBoundingClientRect();
        if(skip)targets['略過']=u.skip.getBoundingClientRect();
        const check=(name,r,t,a)=>{
          pairs++;
          if(r.left<a.right&&a.left<r.right&&r.top<a.bottom&&a.top<r.bottom)fail(name+'碰'+t,r);
        };
        for(const [k,r] of Object.entries(targets))testRect(k,r);
        if(targets['紙']&&targets['鈴'])check('紙',targets['紙'],'鈴',targets['鈴']);
        for (const el of [u.who,u.from,u.words]) {
          if(!el.innerText)continue;
          const text=document.createRange();text.selectNodeContents(el);
          for (const a of text.getClientRects()){
            testRect('字',a);
            for(const [k,r] of Object.entries(targets))check('字',a,k,r);
            count++;
          }
        }
        if(g.state==='ride'&&!targets['鈴'])throw Error('找不到按鈴鍵');
      };
      g.input.device='touch';u.slip(null);g.state='scene';u.intro(7,'touch');
      for(const q of opening.slice(0,-1))test('開場',q,true);
      pointer(u.menuBtn,false,'開場被擋');
      u.intro(-1,'touch');g.state='ride';
      d.fresh();d.opened=true;
      for(let n=0;n<5;n++){
        for(const i of d.picks){
          d.setPick(i);S.show();
          for(const q of leaving[n].slice(0,-1))test('訂單'+n+'_'+i,q);
        }
        pointer(u.menuBtn,true,'選單按不到');pointer(u.bellB,true,'按鈴鍵按不到');
        const options=u.paper.querySelectorAll('button');
        for(const el of options)pointer(el,true,'選項按不到');
        u.slip(null);u.update(0,g);
        for(const el of options)pointer(el,false,'收單後被擋');
        if(n===4)break;
        d.t=d.trip.par-33;d.settle();
        g.state='scene';u.receipt({storyTrip:n,head:'第二趟',main:d.good.name,unit:d.good.unit,state:'完好',t:d.t,q:1,drops:5,early:true,tip:d.res.tip});
        if(n===2)u.paper.classList.add('reveal');
        for(const q of home)test('收據'+n,q);
        if(n===3){
          u.receipt({storyTrip:n,head:'第四趟',main:'車鈴一個',state:'全毀',t:280,q:0,drops:1});
          test('裂鈴',[5.95,'阿桂嬸','聽見了。跟你小時候一樣，到了就按一下。']);
        }
        u.speak(home[0]);parcel(d.res.tip);
        d.next();g.state='ride';
      }
      u.slip(null);
      for(const q of meeting.slice(0,-1))test('見面',q);
      return {count,pairs,errors,gifts,targets,stolen};
    },{opening,leaving,meeting,home:[...home({early:true,n:0,q:1}).slice(0,-1),...home({q:.5,late:true}).slice(0,-1)]});
    checks+=report.count;total+=report.pairs;parcels+=report.gifts;hits+=report.targets;intercepts+=report.stolen;
    if(Object.keys(report.errors).length){console.log(width+'×'+height,JSON.stringify(report.errors));bad++;}
    if(tag&&[390,320,844,568,900].includes(width)) {
      for(const key of ['cOrder','cAsked','cMeet']) {
        await p.evaluate(key=>__game.view(key),key);
        await p.screenshot({path:'shots/'+tag+'_'+width+'x'+height+'-'+key+'.jpg',type:'jpeg',quality:88});
      }
      // 見面鏡位鎖住交貨時的按鈴鍵，下一個尺寸仍須從工作桌測量。
      await p.evaluate(()=>__game.view('cWorkbench'));
    }
  }
  console.log(sizes.length,'個尺寸，文字',checks,'對照',total,'工作桌零件',parcels,'觸點',hits,'異常觸點',intercepts,'有干涉的尺寸',bad,'console',errs.length);
  assert(checks&&total&&parcels&&hits>sizes.length*14&&!intercepts&&!bad&&!errs.length);
}finally{await b.close();}

