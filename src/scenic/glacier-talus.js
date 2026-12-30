import {Color,Matrix4,Quaternion,Vector3} from 'three';
import {rng,smooth} from '../core/noise.js';
import {floorY} from './ground.js';
import {streamAt} from './glacier-layout.js';
import {boulder,grounded,rockShapes} from './glacier-rocks.js';

const shapes=[grounded(boulder(2203,1),-.3),grounded(boulder(3319,1,true),-.3)];
const segment=40;

const tones=[0x74757a,0x7b7977,0x7c6f62,0x8d8272,0x9a958c,0x77604f].map(c=>new Color(c));
// 中景山坡上零散的漂礫。離路十九公尺以外，順著坡面半埋，成群落在坡肩，不投影。
export function hillside(land,a,b){
  const r=land.route,R=rng(77003+a),up=new Vector3(0,1,0),items=[],seats=[];
  const shapes=rockShapes(Math.round(a/80)+1);
  for(let i=0;i<340;i++){
    const s=a+R()*(b-a),u=-(19+62*R()**1.35),x=-s,z=-r.bend(s)-u;
    // 疏密跟著長波起伏，群與群之間留白。
    if(.5+.32*Math.sin(s*.049+u*.093)+.28*Math.sin(s*.021-u*.17+2)<R()*1.05)continue;
    const size=.55+2.9*R()**3.2,e=size*.6;
    // 下一段的大漂礫還沒就位，段尾靠路的這一側先留空，免得兩塊疊在一起。
    if(s>b-7&&u>-28)continue;
    if(land.rocks.some(o=>(x-o.x)**2+(z-o.z)**2<(o.radius*.6+size*.6)**2))continue;
    if(seats.some(o=>(x-o.x)**2+(z-o.z)**2<(o.size*.6+size*.6)**2))continue;
    if(Math.abs(streamAt(land.melt,s,u).offset)<1+size*.6)continue;
    const n=new Vector3(floorY(r,x-e,z)-floorY(r,x+e,z),2*e,floorY(r,x,z-e)-floorY(r,x,z+e)).normalize();
    if(n.y<.66)continue;
    const q=new Quaternion().setFromUnitVectors(up,n).multiply(new Quaternion().setFromAxisAngle(up,R()*6.28));
    const h=size*(.55+R()*.4),tint=tones[Math.floor(R()*6)].clone().multiplyScalar(.92+.3*R());
    // 紅色整數位為接地線高度，規則同 moraine.js。
    const bury=Math.min(.11,h*.15);
    tint.r+=Math.round(bury*n.y/h*40);
    items.push([new Matrix4().compose(new Vector3(x,floorY(r,x,z)-bury,z),q,new Vector3(size*(1+R()*.5),h,size)),tint]);
    seats.push({x,z,size});
  }
  [0,1].forEach(k=>{
    const list=items.filter((_,i)=>i%2===k&&(!land.glacier.light||i%4<2));
    const mesh=land.glacier.scatter(shapes[k*2].mid,land.glacier.materials.distant,list,360);
    if(mesh)mesh.userData.hill=true;
  });
}

// 漂礫腳邊的崩落碎塊。從石腳往下坡散開，越遠越小越稀，顏色多半隨母岩。
export function talus(land,a,b){
  const r=land.route,R=rng(60913+a),up=new Vector3(0,1,0);
  const rocks=land.rocks.filter(o=>o.color&&-o.x>=a&&-o.x<b);
  for(let start=a;start<b;start+=segment){
    const lists=[[],[]];
    for(const o of rocks){
      const s0=-o.x,w=o.radius;
      if(s0<start||s0>=start+segment||w<.42||w>7)continue;
      const u0=-o.z-r.bend(s0);
      // 只鋪在騎乘時看得清楚的近坡與湖側路肩。
      if(u0<-r.width-17||u0>r.width+7)continue;
      const e=w*.6,fx=floorY(r,o.x-e,o.z)-floorY(r,o.x+e,o.z),fz=floorY(r,o.x,o.z-e)-floorY(r,o.x,o.z+e);
      const down=Math.atan2(fz,fx),lean=smooth(.1,.9,Math.hypot(fx,fz)/(2*e));
      const count=Math.round((13+24*Math.min(1,w/2.4))*(.55+.9*R()));
      for(let i=0;i<count;i++){
        const spread=(R()+R()+R()-1.5)/1.5,turn=down+Math.PI*spread*(1-.5*lean),t=R()**1.7;
        const reach=w*.5+.05+t*(.45+w*.85*(.5+.5*lean));
        const x=o.x+Math.cos(turn)*reach,z=o.z+Math.sin(turn)*reach,s=-x,u=-z-r.bend(s);
        const size=(.07+Math.min(.38,.12+w*.12)*R()**1.7)*(1-.5*t);
        if(Math.abs(u)-r.width<.4+size)continue;
        if(Math.abs(streamAt(land.melt,s,u).offset)<.62+size)continue;
        if(land.rocks.some(q=>q!==o&&(x-q.x)**2+(z-q.z)**2<(q.radius*.5+size*.3)**2))continue;
        const y=floorY(r,x,z);
        if(y<.35)continue;
        const g=.2,n=new Vector3(floorY(r,x-g,z)-floorY(r,x+g,z),2*g,floorY(r,x,z-g)-floorY(r,x,z+g)).normalize();
        if(n.y<.6)continue;
        const q=new Quaternion().setFromUnitVectors(up,n).multiply(new Quaternion().setFromAxisAngle(up,R()*6.28));
        const color=R()<.74?o.color.clone().multiplyScalar(.72+.5*R()):new Color(.1,.097,.092).multiplyScalar(.7+R());
        lists[R()<.6?0:1].push([new Matrix4().compose(new Vector3(x,y-size*.05,z),q,
          new Vector3(size*(1+.6*R()),size*(.55+.4*R()),size)),color]);
      }
    }
    // 湖側護欄外的路肩。碎石成小群落，群間留白，往湖岸漸大。
    for(let i=0;i<300;i++){
      const s=start+R()*segment,out=.62+5*R()**1.2,u=r.width+out;
      if(.5+.34*Math.sin(s*.31+u*.9)+.26*Math.sin(s*.113-u*.37+1.3)<.2+.75*R())continue;
      const size=.1+(.2+.07*out)*R()**1.5;
      // 護欄柱腳與溪口水道淨空。
      if(out<.62+size)continue;
      if(Math.hypot(s-4*Math.round(s/4),out-.37)<.22+size)continue;
      if(Math.abs(streamAt(land.melt,s,u).offset)<.6+size)continue;
      const x=-s,z=-r.bend(s)-u,y=floorY(r,x,z);
      if(y<.35||land.rocks.some(q=>(x-q.x)**2+(z-q.z)**2<(q.radius*.5+size*.5)**2))continue;
      const g=.2,n=new Vector3(floorY(r,x-g,z)-floorY(r,x+g,z),2*g,floorY(r,x,z-g)-floorY(r,x,z+g)).normalize();
      if(n.y<.7)continue;
      const q=new Quaternion().setFromUnitVectors(up,n).multiply(new Quaternion().setFromAxisAngle(up,R()*6.28));
      lists[R()<.6?0:1].push([new Matrix4().compose(new Vector3(x,y-size*.06,z),q,
        new Vector3(size*(1+.7*R()),size*(.5+.4*R()),size)),tones[Math.floor(R()*6)].clone().multiplyScalar(.7+.5*R())]);
    }
    lists.forEach((items,i)=>land.glacier.scatter(shapes[i],land.glacier.materials.stone,items,74,start+segment/2));
  }
}
