import {Rig} from '../src/bike/model.js';
import {Line3,Vector3} from 'three';
import assert from 'node:assert/strict';

// 送貨車的手套和車鈴都在前叉座標。撥桿末端半徑 5 mm，黃銅鈴殼為橢球。
{
  const {thumb,bellAt}=new Rig();
  const tip=bellAt.clone().add(new Vector3(-.017,.013,.026));
  const centre=bellAt.clone().add(new Vector3(0,.021,0));
  const point=new Vector3();
  const gaps=thumb.g.map(({attributes:{position}})=>{
    let gap=Infinity;
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i);
      gap=Math.min(gap,point.distanceTo(tip)*1000-5);
      point.sub(centre);
      assert(Math.hypot(point.x/.0225,point.y/.0185,point.z/.0225)>=1,'手套穿入鈴殼');
    }
    return gap;
  });
  console.log('送貨車拇指與撥桿間距 mm',gaps.map(v=>v.toFixed(2)));
  assert(gaps[0]>gaps[1]&&gaps[1]>0&&Math.abs(gaps[2])<=1,'拇指應逐步靠近，最後才碰到撥桿');
}

for(const style of ['road','city','trail']){
  const rig=new Rig(style);
  assert.equal(rig.levers.length,2);
  function tip({mesh,side,road}){
    const pos=mesh.geometry.attributes.position;
    let point,reach=-Infinity;
    for(let i=0;i<pos.count;i++){
      const p=new Vector3().fromBufferAttribute(pos,i);
      const r=road?-p.y:side*p.x;
      if(r>reach){point=p;reach=r}
    }
    return point.applyQuaternion(mesh.quaternion).add(mesh.position);
  }
  const relaxed=rig.levers.map(tip);
  rig.squeeze(0,1,1);
  const rear=rig.levers.map(tip);
  assert(!rig.levers[0].curl.equals(rig.levers[1].curl));
  assert.equal(rig.levers[1].curl.elements[5],1);
  assert(rear[0].z>relaxed[0].z);
  assert(rear[1].distanceTo(relaxed[1])<1e-6);
  rig.squeeze(1,0,1);
  const pulled=rig.levers.map(tip);
  rig.squeeze(0,0,1);
  for(const [i,lever] of rig.levers.entries()){
    const travel=pulled[i].z-relaxed[i].z;
    assert(travel>.01&&travel<.03);
    assert(tip(lever).distanceTo(relaxed[i])<1e-6);
    assert(rig.wristL[i].distanceTo(rig.gripL[i].c)<.095);
    console.log(style,lever.side,'煞把向後移動',Math.round(travel*1000),'mm');
  }
  for(const geo of rig.thumb.g){
    geo.computeBoundingBox();
    assert(Number.isFinite(geo.boundingBox.getSize(new Vector3()).length()));
  }
  // 由煞把每一圈的十個頂點還原中心線。量食指表皮離管面最近的有號距離。
  for(const strength of [0,.5,1]){
    rig.squeeze(strength,0,2);
    for(const [i,{mesh,road,curl}] of rig.levers.entries()){
      const path=[];
      for(let row=0;row<=18;row++){
        const v=new Vector3();
        for(let j=0;j<10;j++)v.add(new Vector3().fromBufferAttribute(mesh.geometry.attributes.position,row*11+j));
        path.push(v.multiplyScalar(.1).applyQuaternion(mesh.quaternion).add(mesh.position));
      }
      const lines=path.slice(1).map((v,j)=>new Line3(path[j],v));
      const hand=rig.gloves[i];
      assert.equal(hand.material.uniforms.uCurl.value,curl);
      assert.equal(hand.material.shadowMat.uniforms.uCurl.value,curl);
      for(const geo of i===0?rig.thumb.g:[hand.geometry]){
        let min=Infinity;
        const p=new Vector3(),near=new Vector3();
        const {position,aCurl}=geo.attributes;
        for(let j=0;j<position.count;j++){
          if(aCurl.getX(j)<.99)continue;
          p.fromBufferAttribute(position,j).applyMatrix4(curl);
          for(const line of lines)min=Math.min(min,line.closestPointToPoint(p,true,near).distanceTo(p));
        }
        const gap=min*1000-(road?6:4.2);
        if(i===1)console.log(style,strength,'指尖間距 mm',gap.toFixed(2));
        assert(gap>=-2&&gap<=1,`${style} ${i} ${strength} 指尖間距 ${gap} mm`);
      }
    }
  }
}
