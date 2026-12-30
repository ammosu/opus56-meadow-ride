// 實景而非背景圖。用船殼、承環、井外的主樑、懸台的實際三角形檢查視野。
// 夾層玻璃不擋視線。藤蔓以裁透明邊之前的整張網格保守計算。
import * as T from 'three';
import assert from 'node:assert/strict';
import { Islands } from '../src/world/islands.js';
import { nodeTerrain } from './node-terrain.mjs';
import { citySky } from './city-sky.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { DOCK, SUMMIT } from '../src/world/layout.js';
import { CityWorld } from '../src/world/city-world.js';
import { buildHeart } from '../src/world/heart.js';
const terrain=nodeTerrain(), W=new SkyWorld(terrain), c=W.city;
const I=new Islands(), {G}=I.items.find(p=>p.I.moored);
I.aim={a:W.ringAt,now:true};I.update(0,0,null,0);G.updateMatrixWorld(true);
const city=new CityWorld({W3:W,scene:new T.Scene(),sky3:citySky()});city.prepare(true);
const groups=[],v=new T.Vector3(),ray=new T.Ray();
function include(m,name,test=false) {
  const A=m.geometry?.attributes;
  if(!A||m.material.transparent)return;
  const mesh=m.geometry,I=mesh.index,P=A.position,K=A.aK;
  m.updateWorldMatrix(true,false);
  const cache=[];
  const sample=i=>{
    const j=I?I.getX(i):i;
    return cache[j]??=new T.Vector3().fromBufferAttribute(P,j).applyMatrix4(m.matrixWorld);
  };
  const tris=[];
  for(let i=0;i<(I?.count??P.count);i+=3){
    const a=sample(i),b=sample(i+1),d=sample(i+2);
    if(Math.max(a.z,b.z,d.z)<-170 || Math.max(a.x,b.x,d.x)<-740||Math.min(a.y,b.y,d.y)>624)continue;
    tris.push([a,b,d,K?.getX(I.getX(i))]);
  }
  if(tris.length)groups.push({tris,name,test});
}
include(G.children[0],'船殼',true);
G.children[1].traverse(m=>include(m,'承環'));
include(new T.Mesh(buildHeart(W).geo),'主樑');
for(const {m,l,r} of city.chunks) if(r>815&&l<965) include(m,m.name||'廊道');
function hit(p,t,limit=Infinity,seam=false){
  ray.origin.copy(p);ray.direction.subVectors(t,p).normalize();
  let result='',distance=limit;
  for(const {tris,name,test} of groups) {
    if(seam&&!test) continue;
    for(const [a,b,d,k] of tris) if(ray.intersectTriangle(a,b,d,false,v)) {
      const l=v.distanceTo(p);
      if(l<distance){
        result=name+' '+(k??'')+' '+v.toArray().map(n=>+n.toFixed(1)).join(',');
        distance=l;
      }
    }
  }
  return result;
}
// 從兩側朝開口內襯打垂直射線，兩個門洞除外。屋頂與側牆之間不可看到島的另一側。
const holes=[];
let checks=0;
for(let z=-146;z<=-128;z+=2) for(let y=597;y<=610;y+=1.5) for(const k of [1,-1]){
  const x=k===1?-726+.022*(z+161):-660+1.43*(z+161);
  const p=new T.Vector3(x+.62*k,y,z),q=new T.Vector3(x-.62*k,y,z);
  if(!hit(p,q,1.26,true))holes.push([x,y,z]);
  checks++;
}
console.log('船殼側牆',checks,'處，未封閉',holes.length,holes.slice(0,2));
let total=0,summit=0,dock=0,cable=0,good=0;
const routes=Object.values(terrain.routes).flatMap(line=>line.filter((_,i)=>i%27===0));
const target=(x,z)=>new T.Vector3(x,terrain.height(x,z)+1.5,z);
for(let s=891;s<=907;s+=4){
  const a=c.at(s,-2.73),p=new T.Vector3(a.x,a.y+2.94,a.z);
  const peak=hit(p,target(SUMMIT.x,SUMMIT.z)),base=hit(p,target(DOCK.x,DOCK.z));
  let cord=0,route=0;
  for(let i=0;i<10;i++) {
    const t=.012+.035*i;
    const end=new T.Vector3(DOCK.x,W.y0+22,DOCK.z).lerp(new T.Vector3(-560,410,-330),t);
    end.y-=180*t*(1-t);
    if(!hit(p,end))cord++;
  }
  for(const [x,z] of routes)if(!hit(p,target(x,z)))route++;
  if(!peak)summit++;if(!base)dock++;
  total+=routes.length;good+=route;cable+=cord;
  console.log(s+'m','山頂',peak||'通','錨座',base||'通','錨索',cord+'/10','山路',route+'/'+routes.length);
}
console.log('視野合計',summit,dock,cable,good+'/'+total);
assert(checks>0&&!holes.length&&total>0&&summit>=4&&dock>=2&&cable>20&&good>total*.5);
