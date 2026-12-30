// node tools/scenic-river-ground.mjs　新增草木與設施：接地、路緣淨空、花穗高度、數值與可見距離。
import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {riverPlants} from '../src/scenic/river-bank.js';
import {isletGround,isletSedge} from '../src/scenic/river-islets.js';
import {vine} from '../src/scenic/river-vines.js';
import {buoys} from '../src/scenic/river-furniture.js';
import {floorY} from '../src/scenic/ground.js';
import {Route} from '../src/scenic/route.js';

const route=new Route('river'),scene=new Group(),shadows=new Group();
const land=new Landscape(scene,{landShadows:shadows,casters:[]},route);
const m=new Matrix4(),p=new Vector3();
const report={};
for(const [name,g] of Object.entries({...riverPlants,sedge:isletSedge})){
  assert(g.userData.reach>0,name+' 缺少可見距離');
  const pos=g.attributes.position,stat=report[name]={數量:0,路緣淨空:Infinity,離地:-Infinity,頂端:-Infinity};
  for(const mesh of scene.children){
    if(mesh.geometry!==g)continue;
    assert(Number.isFinite(mesh.userData.center));
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);
      assert(m.elements.every(Number.isFinite));
      const s=-m.elements[12];
      stat.數量++;
      let low=Infinity;
      for(let j=0;j<pos.count;j++){
        p.fromBufferAttribute(pos,j).applyMatrix4(m);
        const u=-p.z-route.bend(-p.x),edge=Math.abs(u)-route.width-(u>0?.47:.18);
        // 斜坡上只有高過路緣的部分會靠近騎士。
        if(name!=='leaf'&&p.y>route.level(-p.x)-.02)stat.路緣淨空=Math.min(stat.路緣淨空,edge);
        if(pos.getY(j)<=.001)low=Math.min(low,p.y-Math.max(floorY(route,p.x,p.z),isletGround(route,p.x,p.z)));
        if(u>0&&name!=='leaf')stat.頂端=Math.max(stat.頂端,p.y-route.level(s));
      }
      if(name!=='leaf')stat.離地=Math.max(stat.離地,low);
      if(name==='leaf'){
        // 落葉貼在柏油或草地，留有厚度但不浮起。
        const y=m.elements[13],z=m.elements[14],u=-z-route.bend(s);
        // 收邊寬 .18 公尺，頂面仍在路面高程。
        // 座椅平台上的落葉以檯面為準。
        const deck=land.decks.find(d=>Math.abs(s-d.s)<2.45&&u<-route.width-.3&&u>-route.width-2.1);
        const base=deck?deck.y:Math.abs(u)<route.width+.18?route.level(s):floorY(route,-s,z);
        assert(y-base>=0&&y-base<.09,'落葉浮起 '+(y-base));
      }
    }
  }
  assert(stat.數量>50,name+' 數量不足');
}
console.table(report);
for(const name of ['turf','bidens','carpet','plumes','sedge','tussock']){
  assert(report[name].離地<0,name+' 根部露出地面');
  assert(report[name].路緣淨空>.05,name+' 伸入路緣');
}
assert(report.plumes.頂端<1.03,'花穗高過扶手');

// 花藤貼著欄杆，葉子不高過扶手，也不伸進車道或遮住救生圈。
let vines=0,high=-Infinity,inner=Infinity;
for(const mesh of scene.children){
  if(mesh.geometry!==vine)continue;
  for(let i=0;i<mesh.count;i++,vines++){
    mesh.getMatrixAt(i,m);
    const s=-m.elements[12];
    for(const b of buoys)assert(Math.abs(s-b-1.25)>1.1,'花藤遮住救生圈 '+b);
    for(let j=0;j<vine.attributes.position.count;j++){
      p.fromBufferAttribute(vine.attributes.position,j).applyMatrix4(m);
      high=Math.max(high,p.y-route.level(-p.x));
      inner=Math.min(inner,-p.z-route.bend(-p.x)-route.width);
    }
  }
}
console.log('花藤',vines,'節，最高',high.toFixed(3),'離車道',inner.toFixed(3));
assert(vines>50&&high<1.03&&inner>.13);

let roots=0;
for(const mesh of scene.children){
  if(!mesh.geometry?.userData.roots)continue;
  const pos=mesh.geometry.attributes.position;
  for(let j=0;j<pos.count;j++){
    p.fromBufferAttribute(pos,j);
    const u=-p.z-route.bend(-p.x);
    if(p.y>route.level(-p.x)-.02)assert(Math.abs(u)>route.width+.18,'樹根跨過收邊');
    // 每圈兩側入土，中央才露出地面。
    if(j%5===0||j%5===4)assert(p.y<floorY(route,p.x,p.z)-.05);
    roots++;
  }
}
assert(roots>5000);
console.log('樹根頂點',roots,'全部收在路緣外並入土');

// 隨騎行更新可見範圍，任何時候都只畫附近的草。
const camera={position:new Vector3()};
land.props.update=()=>{};
let peak=0;
for(let s=0;s<=route.length;s+=60){
  land.update(s,camera);
  let tris=0;
  for(const {objects} of land.chunks)for(const o of objects){
    if(!o.visible||!o.geometry.userData.reach)continue;
    tris+=(o.geometry.index??o.geometry.attributes.position).count/3*(o.count??1);
  }
  peak=Math.max(peak,tris);
}
console.log('新增近景的最高同時三角形',peak);
assert(peak<330000);
