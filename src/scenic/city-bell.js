import {Mesh,TorusGeometry} from 'three';
import {Builder,V} from '../bike/mesh.js';
import {smooth} from '../core/noise.js';

// 在前叉局部座標調整伸指、按下兩個姿勢，讓指腹從騎士這側碰到撥片。
// 只轉靠鈴的拇指，掌根與握把上的其他手指保持原位。
function fitThumb(rig){
  const grip=rig.gripL.find(g=>g.s<0);
  const pivot=grip.c.clone().addScaledVector(grip.d,-.03);
  pivot.z+=.009;
  const p=V(0,0,0),up=V(0,1,0);
  for(const [pose,angle] of [[1,.56],[2,.27]]){
    const geo=rig.thumb.g[pose],a=geo.attributes.position,n=geo.attributes.normal;
    for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i);
      const weight=smooth(.062,.026,rig.bellAt.x-p.x);
      if(!weight)continue;
      p.sub(pivot).applyAxisAngle(up,-angle*weight).add(pivot);
      a.setXYZ(i,p.x,p.y,p.z);
      p.fromBufferAttribute(n,i).applyAxisAngle(up,-angle*weight);
      n.setXYZ(i,p.x,p.y,p.z);
    }
  }
}

// 沿用城市車原有的鈴碗、撥桿與拇指動作。金屬捲邊、固定螺帽和撥片共用一個網格。
export function trimCityBell(rig){
  fitThumb(rig);
  const b=new Builder();
  const silver={color:0xe5e4da,metal:1,rough:.19};
  const brass={color:0xe0b162,metal:1,rough:.25};
  const rubber={color:0x212326,rough:.67};
  const ring=(y,r,t,finish)=>{
    const lip=new TorusGeometry(r,t,6,32).rotateX(Math.PI/2).translate(0,y,0);
    b.add(lip,finish);
  };
  b.tube(V(0,.012,0),V(0,.017,0),.021,.024,rubber,32);
  b.tube(V(0,.017,0),V(0,.024,0),.024,.022,silver,32);
  ring(.017,.024,.0016,brass);
  ring(.022,.0226,.0011,silver);
  b.tube(V(0,.038,0),V(0,.041,0),.006,.005,brass,12);
  b.tube(V(0,.041,0),V(0,.044,0),.0043,.0043,silver,6);
  b.box(V(0,.0441,0),V(.0062,.0004,.0012),rubber);
  b.box(V(-.018,.013,.027),V(.015,.006,.01),rubber);
  for(let i=-1;i<=1;i++)b.box(V(-.018+i*.0035,.016,.027),V(.001,.001,.008),brass);
  const trim=new Mesh(b.build(),rig.mPart);
  trim.position.copy(rig.bellAt);
  rig.fork.add(trim);
  rig.meshes.push(trim);
}
