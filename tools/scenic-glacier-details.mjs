// 新增景物的幾何檢查：車道淨空、貼地、溪水高於地面、遠近兩級一致、面數上限。不開瀏覽器。
import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {Route} from '../src/scenic/route.js';
import {floorY} from '../src/scenic/ground.js';
import {flag} from '../src/scenic/glacier-lookout.js';
import {sway} from '../src/scenic/glacier-gulls.js';
import {calvingFront} from '../src/scenic/ice-sheet.js';
import {bendCheck,lookoutSpots,meltSites,streams} from '../src/scenic/glacier-layout.js';

const scene=new Group(),route=new Route('glacier');
const land=new Landscape(scene,{landShadows:new Group(),casters:[],q:{grass:1}},route);
for(let s=-80;s<=1040;s+=.7)assert(Math.abs(bendCheck(s)-route.bend(s))<1e-9,'著色器的彎道公式與路線不符 '+s);
assert.equal(land.melt.length,streams);
assert.deepEqual(meltSites(route),land.melt);

const matrix=new Matrix4(),p=new Vector3();
const lane=q=>Math.abs(-q.z-route.bend(-q.x))-route.width;
const {close,pairs}=land.glacier,loose=[];
let stranded=0,scattered=0,edge=Infinity,float=-Infinity,sink=Infinity,faces=0,tall=0;
// 路面濕痕的頂點須和柏油面逐點對齊，只高出幾公釐，且不超出路寬。
const asphalt=new Map();
for(const {geometry:g,material} of scene.children){
  if(!material?.defines?.GLACIER_ROAD)continue;
  const q=g.attributes.position;
  for(let i=0;i<q.count;i++)asphalt.set([q.getX(i).toFixed(2),q.getZ(i).toFixed(2)].join(),q.getY(i));
}
let seeps=0,film=[Infinity,-Infinity];
const seals=[],wall=calvingFront(scene.children.find(m=>m.material?.defines?.ICE_SHEET).geometry);
let birds=0,hill=0;
for(const {mesh,range} of close){
  if(mesh.userData.boat){
    // 橡皮艇整艘在湖面上，離車道遠，離冰崖也有距離。
    mesh.getMatrixAt(0,matrix);
    const hull=mesh.geometry.attributes.position;
    let near=Infinity,front=Infinity,keel=Infinity;
    for(let j=0;j<hull.count;j++){
      p.fromBufferAttribute(hull,j).applyMatrix4(matrix);
      near=Math.min(near,lane(p));
      keel=Math.min(keel,p.y);
      front=Math.min(front,wall[Math.round(-p.x)+128].edge+p.z);
      assert(p.y>floorY(route,p.x,p.z)||p.y<0,'橡皮艇碰到岸坡');
    }
    assert(near>40&&front>25&&keel>-.6,'橡皮艇位置不合理');
    console.log({boat:Math.round(-matrix.elements[12]),near,front,keel});
    continue;
  }
  if(mesh.material.defines.SEAL){
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      p.setFromMatrixPosition(matrix);
      assert(p.y>.2&&p.y<4&&lane(p)>20,'海豹須在離岸的浮冰上');
      seals.push(Math.round(-p.x));
    }
    continue;
  }
  if(mesh.material.defines.GULL){
    // 盤旋範圍的外緣須離開車道與冰崖，最低點高於水面。
    assert.equal(mesh.frustumCulled,false);
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      const e=matrix.elements,reach=e[10]+1;
      for(const d of [-1,0,1]){
        p.set(e[12]+d*e[0]*sway,e[13]-e[5],e[14]+reach);
        assert(p.y>12&&lane(p)>8,'海鷗飛近車道 '+lane(p));
        assert(p.y>floorY(route,p.x,p.z)+2,'海鷗貼近岸坡');
        p.z=e[14]-reach;
        assert(-p.z<wall[Math.round(-p.x)+128].edge-4,'海鷗撞上冰崖');
      }
      birds++;
    }
    continue;
  }
  if(mesh.material.defines.SEEP){
    const q=mesh.geometry.attributes.position;
    for(let i=0;i<q.count;i++){
      const y=asphalt.get([q.getX(i).toFixed(2),q.getZ(i).toFixed(2)].join());
      assert(y!==undefined,'濕痕頂點未對齊路面 '+q.getX(i));
      film=[Math.min(film[0],q.getY(i)-y),Math.max(film[1],q.getY(i)-y)];
      assert(lane(p.fromBufferAttribute(q,i))<.001);
    }
    seeps++;
    continue;
  }
  const pos=mesh.geometry.attributes.position,n=pos.count;
  // 每個模型取最低的六點與最外圍的二十四點，足以判斷貼地與淨空。
  const order=Array.from({length:n},(_,i)=>i);
  const picks=new Set([...order.sort((a,b)=>pos.getY(a)-pos.getY(b)).slice(0,6),
    ...order.sort((a,b)=>Math.hypot(pos.getX(b),pos.getZ(b))-Math.hypot(pos.getX(a),pos.getZ(a))).slice(0,24),
    ...order.sort((a,b)=>pos.getY(b)-pos.getY(a)).slice(0,4)]);
  const ashore=!!mesh.material.defines.STRANDED;
  assert(range<=(mesh.userData.hill?360:ashore?320:120));
  if(mesh.userData.hill)hill+=mesh.count;
  faces+=(mesh.geometry.index?.count??n)/3*mesh.count;
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);
    const base=new Vector3().setFromMatrixPosition(matrix);
    let low=Infinity;
    for(const j of picks){
      p.fromBufferAttribute(pos,j).applyMatrix4(matrix);
      low=Math.min(low,p.y-floorY(route,p.x,p.z));
      if(-p.x>=0&&-p.x<=route.length)edge=Math.min(edge,lane(p));
      if(-p.z-route.bend(-p.x)>0)tall=Math.max(tall,p.y-route.level(-p.x));
    }
    if(ashore){
      // 擱淺的冰底須接觸礫灘或水面，高度不離水線太遠。
      assert(Math.min(low,base.y-.6)<.12&&base.y<2,'擱淺碎冰離地');
      stranded++;
      continue;
    }
    if(low>.06)loose.push([n,range,low.toFixed(2),(-base.x).toFixed(1),(-base.z-route.bend(-base.x)).toFixed(1)].join(' '));
    float=Math.max(float,low);
    sink=Math.min(sink,base.y-floorY(route,base.x,base.z));
    scattered++;
  }
}
console.log({seeps,film,seals:seals.join()});
assert(seals.length>8&&birds>=18);
assert(seeps>=8&&film[0]>.0015&&film[1]<.0045,'濕痕須貼著路面');
console.log({birds,hill,stranded,scattered,edge,float,sink,tall,faces:Math.round(faces)});
if(loose.length)console.log('離地：頂點數 範圍 高度 里程 橫向',loose.length,loose.slice(0,8));
assert(scattered>9000&&edge>.05,'散布的小物不得伸進車道');
assert(float<.06&&sink>-.12,'小物須貼地');
assert(tall<.75,'湖側植物不得高過上層鋼索');

// 溪水貼著地形。水面高出地面幾公分，且湖側不低於湖面。
let ribbons=0,under=Infinity,over=-Infinity,lake=Infinity;
for(const {geometry:g,material} of scene.children){
  if(!material?.defines?.MELT)continue;
  ribbons++;
  const pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i);
    const h=p.y-floorY(route,p.x,p.z);
    under=Math.min(under,h);
    over=Math.max(over,h);
    lake=Math.min(lake,p.y);
    assert(lane(p)>.3,'溪水流上路面');
  }
}
console.log({ribbons,under,over,lake});
assert(ribbons>=2*10&&under>.02&&over<.04&&lake>0);

let rocks=0;
for(const {near,far} of pairs){
  const count=list=>list.filter(m=>m.isInstancedMesh&&m.parent===scene).reduce((n,m)=>n+m.count,0);
  assert.equal(count(near),count(far),'遠近兩級的石塊數量不同');
  rocks+=count(far);
}
// 換級以整段切換，任何里程都只畫其中一級。
for(const {objects} of land.chunks)for(const m of objects)m.userData.inRange=m.visible=true;
for(let s=0;s<=route.length;s+=37){
  for(const {objects} of land.chunks)for(const m of objects)m.userData.inRange=true;
  land.glacier.update(s);
  for(const {near,far} of pairs)if(near.length&&far.length)assert(near.every(m=>m.visible)!==far.some(m=>m.visible));
}
console.log({rocks,pairs:pairs.length});

// 冰磧大石不得壓到長椅、石堆、望遠鏡與年代標。以實際擺放的近級石塊計算，不看程式內的清單。
let crowd=Infinity;
{
  const spots=lookoutSpots(route),points=[spots.bench,spots.cairn,spots.telescope,...spots.markers];
  for(const m of scene.children){
    if(!m.isInstancedMesh||!m.material.defines.BOULDER||m.geometry===flag)continue;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,matrix);
      const s=-matrix.elements[12];
      // 碎石與年代標自己的石腳本來就靠著小物，只量半公尺以上的漂礫。
      if(s<route.length-100||s>route.length+8||new Vector3().setFromMatrixScale(matrix).z<.5)continue;
      for(const [q,v] of points)for(let j=0;j<pos.count;j++){
        p.fromBufferAttribute(pos,j).applyMatrix4(matrix);
        crowd=Math.min(crowd,Math.hypot(-p.x-q,-p.z-route.bend(-p.x)-v));
      }
    }
  }
  assert(crowd>.3,'漂礫壓到觀景台小物 '+crowd);
  console.log({crowd});
}
// 觀景台小物與看板、車道保持距離。
let props=0,cairn=0,gap=Infinity;
for(const m of scene.children){
  const kind=Object.keys(m.material?.defines||{})[0];
  // 石堆和冰磧石共用 BOULDER 材質，以網格辨認。年代標的石腳已在散布小物中檢查。
  if(!m.isInstancedMesh||!['STEEL','TIMBER','ROCK'].includes(kind)&&m.geometry!==flag)continue;
  if(m.geometry===flag)cairn+=m.count;
  const pos=m.geometry.attributes.position;
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    const s=-matrix.elements[12];
    if(s<0||s>route.length)continue;
    props++;
    for(let j=0;j<pos.count;j++)gap=Math.min(gap,lane(p.fromBufferAttribute(pos,j).applyMatrix4(matrix)));
  }
}
// 觸控裝置的輕量模式。散布的小物確實減量，石塊一顆不少，位置也相同。
const slim=new Group(),lite=new Landscape(slim,{landShadows:new Group(),casters:[],q:{grass:.28}},route);
const total=(detail,kind)=>detail.close.filter(o=>o.mesh.material.defines[kind]).reduce((n,o)=>n+o.mesh.count,0);
assert(lite.glacier.light&&!land.glacier.light);
const plants=[total(land.glacier,'TUNDRA'),total(lite.glacier,'TUNDRA')];
assert(plants[1]<plants[0]*.66&&plants[1]>plants[0]*.5);
assert.equal(total(lite.glacier,'SEAL'),total(land.glacier,'SEAL'));
const stones=detail=>detail.pairs.flatMap(o=>o.far).filter(m=>m.isInstancedMesh).map(m=>Array.from(m.instanceMatrix.array.slice(0,16)));
assert.deepEqual(stones(lite.glacier),stones(land.glacier));
console.log({plants});
console.log({props,cairn,gap});
// 望遠鏡、長椅、年代標共二十一件，另有兩座七層石堆（其中一座在終點之後，不計入 props）。
assert(props>=28&&cairn===14&&gap>.25);
