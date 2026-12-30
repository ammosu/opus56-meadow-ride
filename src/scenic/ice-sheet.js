import {Color,Float32BufferAttribute,Vector3} from 'three';
import {fbm,smooth} from '../core/noise.js';

const {sin,cos,abs,exp}=Math;
// 冰舌與對岸的凹灣交錯，觀景台右側可望見谷口。
const lobe=(s,center,width)=>exp(-(((s-center)/width)**2));
const front=s=>276-114*lobe(s,141,103)-172*lobe(s,506,119)
  -95*lobe(s,815,82)-218*lobe(s,1117,139)
  +9*sin(s/38)+5*cos(s/17)+2.2*sin(s*.26);
const wallHeight=s=>24+8*lobe(s,500,138)+7*lobe(s,1083,96)
  +5*sin(s/82)+2.5*cos(s/26)+2*sin(s*.26);

// 裂隙在立面切入冰壁，沿冰面向上游彎折。相鄰裂隙的間距由冰流展寬決定。
function fracture(s,d){
  const phase=s*.061+.33*sin(s*.064)+.41*sin(s*.019)+.24*sin(s*.093+d*.039)+.0028*d;
  const gap=abs(phase-Math.round(phase));
  return (1-smooth(.01,.166+.061*cos(s*.085+d*.025),gap))*(.65+.35*sin(s*.042+.032*d));
}

const deep=new Color(0x397da6),rim=new Color(0xc1e3f4),snow=new Color(0xe0ecf5);
const fissure=new Color(0x195584),shade=new Color(0x5993b7);
export const lip=8,columns=48;
// 依鄰近冰脊相對於切平面的仰角估計遮蔽，烘在頂點顏色中。
// 剖面由水下往上繞，strip 正面朝冰體內側，取反向才是外法線。
function shadeCrevasses(ice){
  const {position,normal,tint}=ice.attributes;
  const center=new Vector3(),slope=new Vector3(),delta=new Vector3();
  for(let i=0;i<position.count;i++){
    const j=i%columns;
    if(j>34)continue;
    center.fromBufferAttribute(position,i);
    slope.fromBufferAttribute(normal,i).negate();
    let cover=0;
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      if(!dx&&!dy)continue;
      let angle=0;
      for(let k=1;k<=4;k++){
        const p=i+k*(dx*columns+dy);
        if(p<0||p>=position.count||j+k*dy<0||j+k*dy>=columns)break;
        delta.fromBufferAttribute(position,p).sub(center);
        const length=delta.length();
        if(length>22)break;
        angle=Math.max(angle,slope.dot(delta)/length*(1-length/28));
      }
      cover+=angle;
    }
    const value=1-Math.min(.73,cover*.33);
    tint.setXYZ(i,tint.getX(i)*value*value,tint.getY(i)*value,tint.getZ(i)*(.27+.73*value));
  }
}
export function iceSheet(strip){
  let edge,flank,cut,crown,shear,shelf;
  const flow=[];
  const ice=strip(-280,1720,2,columns,(s,j)=>{
    if(!j){
      flank=smooth(-268,43,s)*smooth(1555,1190,s);
      cut=fracture(s,0);
      edge=front(s);
      shelf=cut*9+6.6+4.4*fbm(.144*s,.171,3,12);
      shear=7.4*fbm(.025*s,.731,3,29)+2.2*sin(.092*s);
      crown=wallHeight(s)+7.5*fbm(.121*s,.72,3,635)-cut*11;
    }
    const t=Math.min(1,j/lip),k=Math.max(0,j-lip);
    const depth=k*2.18+.058*k*k+.019*k*k*k;
    const drift=(1-t)*(shear+sin(.08*s+t*5));
    const slit=k?fracture(s,depth):fracture(s+drift,0);
    const close=exp(-depth/190);
    const rise=20*(1-exp(-depth/115))+.054*depth;
    const shards=fbm(.143*(s+drift),.083*depth+t*2.4,3,533);
    const hollow=fbm(s*.024,.026*depth,3,874);
    // 同一剖面沿冰壁高度遞增，過唇緣後深度遞增。頂面不會回折到立面下。
    const ramp=1-exp(-depth/16);
    const y0=crown*(1-ramp)+ramp*(30+13*hollow+shards*15-19*slit)+rise;
    const mass=flank*smooth(1280,1070,depth);
    const y=-9+t*(2+(y0+7)*mass);
    let offset=shelf;
    if(j<lip){
      const notch=4.4*fbm(.144*(s+drift),.171,3,12);
      const face=notch+slit*(4+5*t)+6.6*t*t+sin(t*Math.PI)*(shards*4.8+shear);
      offset=Math.min(face,shelf-(1-t)*.8);
    }
    const u=edge+depth+offset;
    flow.push(s+drift,(t-1)*34+depth,slit);
    const tint=deep.clone().lerp(rim,smooth(.01,.96,t)).lerp(snow,ramp);
    tint.lerp(shade,close*(.055+.34*smooth(-.2,.57,hollow)));
    tint.lerp(fissure,slit*close*.84);
    return [new Vector3(-s,y,-u),tint];
  });
  ice.setAttribute('flow',new Float32BufferAttribute(flow,3));
  shadeCrevasses(ice);
  return ice;
}

// 每公尺沿剖面找水線。奇數公尺在兩排頂點中間，還要切過網格的對角線。
export function calvingFront(sheet){
  const pos=sheet.attributes.position;
  return Array.from({length:1600},(_,i)=>{
    const row=(i-128+pos.getX(0))/2;
    const a=Math.floor(row)*columns,b=Math.ceil(row)*columns;
    const height=(pos.getY(a+lip)+pos.getY(b+lip))*.5;
    let y=(pos.getY(a)+pos.getY(b))*.5,u=-(pos.getZ(a)+pos.getZ(b))*.5;
    for(let j=1;j<=2*lip;j++){
      const p=a+Math.floor(j/2),q=b+Math.ceil(j/2);
      const next=(pos.getY(p)+pos.getY(q))*.5,depth=-(pos.getZ(p)+pos.getZ(q))*.5;
      if(next>=0)return {edge:u+(depth-u)*(-y)/(next-y),height};
      y=next;
      u=depth;
    }
    return {edge:u,height:0};
  });
}
