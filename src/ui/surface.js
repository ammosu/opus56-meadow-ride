import { tr } from '../locale.js';
// 讀取車輪使用的路面圖，包含已壓實的車轍。以目前行進方向估計，不假設一定沿草徑走。
export class SurfaceNotice {
  sample={};
  constructor(){this.clear()}
  clear(){
    this.wait=this.hold=this.cooldown=this.ahead=0;
    this.pending='';
    this.text='';
  }
  confirm(p,before,text,ahead=0){
    this.pending=text;
    if(before!==text)return '';
    this.text=text;
    this.pending='';
    const speed=Math.hypot(p.vx,p.vz);
    this.vx=p.vx/speed;
    this.vz=p.vz/speed;
    this.hold=ahead?1.45:1.8;
    this.ahead=ahead;
    this.cooldown=22;
    return text;
  }
  read(terrain,p,dt,journey,delivery){
    this.cooldown=Math.max(0,this.cooldown-dt);
    this.wait-=dt;
    this.hold-=dt;
    if(p.crash||p.vf<6||p.back||this.ahead&&this.hold>0&&(!onRoute(journey,p)||journey.i>=this.ahead)){
      this.hold=0;
      this.pending='';
      return '';
    }
    if(this.hold>0){
      if(p.vx*this.vx+p.vz*this.vz>.88*Math.hypot(p.vx,p.vz))return this.text;
      this.hold=0;
    }
    if(this.wait>0||this.cooldown>0)return '';
    this.wait=.12;
    const before=this.pending;
    this.pending='';
    this.ahead=0;
    if(p.vf<10.4||!(p.onF||p.onR)||p.wetK>.32||p.loose>.32)return '';
    const close=terrain.coverAt(p.x+p.vx*.8,p.z+p.vz*.8,this.sample);
    if(close.wet>.35||close.loose>.35)return '';
    for(const t of [1.2,1.8,2.4]){
      const x=p.x+p.vx*t,z=p.z+p.vz*t;
      const c=terrain.coverAt(x,z,this.sample);
      if(c.wet>.59||c.loose>.59){
        const key=c.wet>c.loose?'wet':'loose';
        // 擦過邊緣不用提醒。只在行進方向兩側也有同一種路況時才提示。
        if(terrain.coverAt(x+p.vz*.21,z-p.vx*.21,this.sample)[key]<.42||
           terrain.coverAt(x-p.vz*.21,z+p.vx*.21,this.sample)[key]<.42)continue;
        return this.confirm(p,before,key==='wet'?tr("前方有濕草，先減速"):tr("前方有碎石，先減速"));
      }
    }
    // 碎石與濕草優先。離開主徑、抄捷徑或逆向時不拿原路線猜彎道。
    if(!delivery||delivery.n===0||delivery.n>=4||!onRoute(journey,p))return '';
    const {T,i}=journey;
    let distance=0;
    for(let k=i+1;k+2<T.length;k++){
      const a=T[k-2],b=T[k],c=T[k+2];
      distance+=Math.hypot(b[0]-T[k-1][0],b[1]-T[k-1][1]);
      const lead=distance/p.vf;
      if(lead>2.9)break;
      const x=b[0]-a[0],z=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1];
      const left=Math.hypot(x,z),right=Math.hypot(u,v);
      if(left<1||right<1)continue;
      const curve=(x*v-z*u)/(left*right);
      const change=(c[2]-b[2])/right-(b[2]-a[2])/left;
      const bump=delivery.trip.good==='glass'&&Math.abs(change)>.16;
      const bend=Math.abs(curve)>.18&&p.vf*p.vf*2*Math.abs(curve)/(left+right)>3.25;
      if(!bump&&!bend)continue;
      if(lead<1.75)break;
      return this.confirm(p,before,bump?tr("前方有起伏，先減速"):curve>0?tr("前方右彎，先減速"):tr("前方左彎，先減速"),k);
    }
    return '';
  }
}

function onRoute(j,p){
  if(!j||j.st!=='down'||j.off>3.25||j.i<2||j.i+2>=j.T.length)return false;
  const a=j.T[j.i-1],b=j.T[j.i+1];
  const x=b[0]-a[0],z=b[1]-a[1];
  return x*p.vx+z*p.vz>.94*Math.hypot(x,z)*Math.hypot(p.vx,p.vz);
}
