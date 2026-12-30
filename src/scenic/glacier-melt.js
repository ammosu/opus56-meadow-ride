import {BufferGeometry,Color,Float32BufferAttribute,Matrix4,Mesh,Quaternion,Vector3} from 'three';
import {rng,smooth} from '../core/noise.js';
import {floorY} from './ground.js';
import {wander} from './glacier-layout.js';
import {boulder,dressed,grounded} from './glacier-rocks.js';

const bank=grounded(boulder(661,2),-.34),curb=[dressed(73),dressed(158)];
// 從坡面高處蜿蜒流下，在路肩旁積成淺窪，再穿過涵洞落往湖岸。
// 水面逐列貼合實際地形，lane 記下沿程距離、橫向位置與坡度。
function ribbon(route,k,site,from,to){
  const pos=[],lane=[],index=[],cols=5,step=.3,rows=Math.ceil(Math.abs(to-from)/step);
  const left=to<0;
  let along=0,previous;
  for(let i=0;i<=rows;i++){
    const u=from+(to-from)*i/rows,d=Math.abs(u)-route.width;
    const pool=left?1-smooth(1.7,3.1,d):0;
    const taper=smooth(0,.12,i/rows)*smooth(1,.88,i/rows);
    const half=(.24+.11*Math.sin(u*.9+k)+.07*Math.sin(u*2.3)+.95*pool)*(.3+.7*(pool>0?1:taper));
    const center=site+wander(k,u),y=floorY(route,-center,-route.bend(center)-u);
    const fall=previous===undefined?0:Math.min(1.5,Math.abs(y-previous)/step);
    along+=step*Math.hypot(1,fall);previous=y;
    for(let j=0;j<cols;j++){
      const v=j/(cols-1)*2-1,s=center+v*half,z=-route.bend(s)-u;
      pos.push(-s,floorY(route,-s,z)+.026,z);
      lane.push(along,v,fall);
      if(i&&j){
        const a=i*cols+j;
        index.push(a-cols-1,a-1,a,a-cols-1,a,a-cols);
      }
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('lane',new Float32BufferAttribute(lane,3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// 滲上路面的濕痕。取用柏油面相同的里程間隔、三個橫斷點與對角線，只高出三公釐。
function seepage(route,k,site,start){
  const pos=[],lane=[],normal=[],index=[],w=route.width,step=.8;
  const first=Math.floor((site-6-start)/step);
  for(let i=0;i<=16;i++){
    const s=start+(first+i)*step;
    for(let j=0;j<3;j++){
      const u=(j-1)*w,n=i*3+j;
      pos.push(-s,route.level(s)+.015,-route.bend(s)-u);
      lane.push(s-site,u,k);
      normal.push(0,1,0);
      if(i&&j)index.push(n-4,n-1,n,n-4,n,n-3);
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new Float32BufferAttribute(normal,3));
  g.setAttribute('lane',new Float32BufferAttribute(lane,3));
  g.setIndex(index);
  return g;
}

export function meltwater(land,a,b){
  const r=land.route,up=new Vector3(0,1,0);
  land.melt.forEach((site,k)=>{
    if(site<a||site>=b)return;
    const R=rng(8123+k*97),{melt,stone}=land.glacier.materials;
    // 湖側只畫到水面。沿岸坡一步步往外找，不讓溪水越過湖面。
    let end=r.width+1.4;
    const dry=u=>[-.5,0,.5].every(e=>{
      const s=site+wander(k,u)+e;
      return floorY(r,-s,-r.bend(s)-u)>.12;
    });
    while(end<26&&dry(end+.3))end+=.3;
    for(const g of [ribbon(r,k,site,-38,-r.width-.62),ribbon(r,k,site,end,r.width+.95)]){
      const mesh=new Mesh(g,melt);
      mesh.renderOrder=1;
      land.scene.add(mesh);
      land.chunk.objects.push(mesh);
    }
    if(site>4&&site<r.length-24){
      const mesh=new Mesh(seepage(r,k,site,a),land.glacier.materials.seep);
      land.scene.add(mesh);
      land.glacier.close.push({mesh,center:site,range:74});
    }
    // 兩岸的石塊大小交錯，最靠近路面的只到腳踝高。
    const items=[];
    for(let i=0;i<150;i++){
      const u=-(r.width+.8+26*R()**1.4),side=R()<.5?-1:1;
      const pool=1-smooth(1.7,3.1,-u-r.width),size=.09+.46*R()**2.6;
      // 高處水道較窄，石塊零散。平緩段才有成堆的沖積石。
      const steep=smooth(5,13,-u);
      if(R()<steep*.55)continue;
      const s=site+wander(k,u)+side*(.26+.98*pool+size*.42+R()**1.7*(.7+1.5*steep));
      const x=-s,z=-r.bend(s)-u;
      if(-u-r.width-size*.7<.3)continue;
      // 陡坡上的石塊跟著坡面傾斜，不懸出平台。
      const e=.3,tilt=new Vector3(floorY(r,x-e,z)-floorY(r,x+e,z),2*e,
        floorY(r,x,z-e)-floorY(r,x,z+e)).normalize();
      const c=.06+R()*.17,q=new Quaternion().setFromUnitVectors(up,tilt)
        .multiply(new Quaternion().setFromAxisAngle(up,R()*6.28));
      items.push([new Matrix4().compose(new Vector3(x,floorY(r,x,z)+size*.03,z),q,
        new Vector3(size*(1+R()*.5),size*(.6+R()*.4),size)),new Color(c*1.06,c,c*.93)]);
    }
    land.glacier.scatter(bank,stone,items,120,site);
    culvert(land,k,site);
  });
}

// 低矮的石砌涵洞口。頂面只比路肩高一掌，側面有暗洞讓淺窪的水有去處。
function culvert(land,k,site){
  const r=land.route,yaw=-Math.atan((r.bend(site+1)-r.bend(site-1))/2);
  for(const side of [-1,1]){
    const u=side*(r.width+(side<0?.47:.86)),s=site+wander(k,u);
    const base=(q,o=0)=>{
      const p=land.at(s+q,u+o);
      p.y=floorY(r,p.x,p.z);
      return p;
    };
    const items=[[-.53,.46,0x5f5c57],[.02,.64,0x6b675f],[.56,.44,0x58554f]].map(([q,w,c],i)=>{
      const p=base(q);p.y+=.06+.012*((i+k)%3);
      const turn=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),yaw+q*.09+(i===1?0:.04));
      return [new Matrix4().compose(p,turn,new Vector3(w*.93,.2,.25)),new Color(c)];
    });
    land.glacier.scatter(curb[(k+(side>0))%2],land.glacier.materials.stone,items,100,site);
    const hole=base(.02,side*.125);
    hole.y+=.045;
    land.place('box','IRON',hole,.44,.11,.03,0x0b0c0d,yaw);
  }
}
