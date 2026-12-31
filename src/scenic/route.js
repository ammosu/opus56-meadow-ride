import { tr } from '../locale.js';
import {smooth,clamp,ridged,fbm} from '../core/noise.js';

export const routes = {
  coast: {name:tr("潮風海岸"),bike:'road',hour:12.85,width:2.55,length:1440,finish:tr("白浪岬")},
  river: {name:tr("夕照河濱"),bike:'city',hour:18.68,width:2.35,length:1200,finish:tr("落日橋")},
  forest:{name:tr("杉林古道"),bike:'trail',hour:13.7,width:1.36,length:960,finish:tr("山頂林場")},
  glacier:{name:tr("冰川湖岸"),bike:'trail',hour:14.1,width:2.45,length:960,finish:tr("冰舌觀景台")}
};
export const bikes={road:tr("公路車"),city:tr("城市車"),trail:tr("登山車")};

// 里程向西，橫向往北。繪圖、輪胎接地和護欄均取樣同一條曲線。
export class Route {
  constructor(id){
    Object.assign(this,routes[id]);
    this.id=id;
    this.forest=id==='forest';
    this.river=id==='river';
    this.glacier=id==='glacier';
    this.zone='ground';
  }
  bend(s) {
    if(this.glacier)return 24*Math.sin(s/69)+4*Math.sin(s/22)+.24*s*Math.exp(-((s/42)**2));
    if(this.forest) return 3.3*Math.sin(s/16)+6*Math.cos(s/38)+.7*Math.cos(s/7);
    if(this.river) return 8*Math.cos(s/44)+3*Math.cos(s/24)+2.6*Math.sin(s/22);
    return 9*Math.cos(s/32)+18*Math.cos(s/85)-2.8*Math.sin(s/22)
      +.34*s*Math.exp(-((s/43)**2));
  }
  level(s){
    if(this.glacier)return 23+2.7*Math.cos(s/78)+.5*Math.sin(s/24);
    if(this.forest) return 78-.043*s+1.8*Math.sin(s/46)+.17*Math.sin(s/9);
    if(this.river) return 3+.36*Math.sin(s/46);
    return 9+2.6*Math.sin(s/86)+1.3*Math.cos(s/58);
  }
  yaw(s){return -Math.PI/2+Math.atan((this.bend(s+.5)-this.bend(s-.5)));}
  ground(s,u){
    const d=Math.max(0,Math.abs(u)-this.width), h=this.level(s), k=smooth(0,3,d);
    const bumps=.57*Math.cos(s*.29+u*.64)+.23*Math.sin(s*.96-u*.36)+1.5*Math.sin(s*.074+u*.25);
    if(this.glacier){
      if(u>0)return h-smooth(1,17,d)*(h+3)+k*bumps*.68;
      if(d<=1)return h;
      const ribs=ridged(s*.014+d*.009,d*.019,3,839);
      const scree=fbm(s*.13,d*.21,3,54);
      // 遠端坡頂背向道路落入谷底。避免道路外緣的粗網格拉成整片斜面。
      const rise=Math.min(d,76)*(.29+.48*ribs)+scree*4+bumps;
      return h+smooth(1,12,d)*rise-smooth(75,128,d)*(rise+h+10);
    }
    if(this.forest){
      const y=h+(.035*Math.sin(2*s+u)+.023*Math.sin(3*u-s))*smooth(0,1,Math.abs(u))
        +k*(bumps*.53+(u<0?1.25:-.46))+d*(u<0?.42:-.17);
      // 林場的平臺留在路邊，騎行範圍仍取樣原來的起伏。
      if(s<945||u> -1.5)return y;
      const flat=smooth(945,955,s)*smooth(988,980,s)*smooth(1.5,3,-u)*smooth(15,12,-u);
      return y+(38.6-y)*flat;
    }
    if(u>0){
      const y=h-smooth(0,this.river?6:15,d)*(h+2)+k*bumps*.35;
      if(this.river||s<1444)return y;
      const cape=1-smooth(.36,1,((s-1486)/41)**2+((u-17)/15)**2);
      return y+(8.3-y)*cape*smooth(3,7,u);
    }
    return h+Math.min(d,100)*(this.river?.18:1.05)*smooth(0,2,d)+k*bumps*(this.river?.25:1.3);
  }
  height(x,z){return this.ground(-x,-z-this.bend(-x))}
  normal(x,z,n={}) {
    const e=.15;
    const a=this.height(x-e,z)-this.height(x+e,z), b=this.height(x,z-e)-this.height(x,z+e);
    const d=Math.hypot(a,e*2,b);
    n.x=a/d; n.y=e*2/d; n.z=b/d;
    return n;
  }
  coverAt(x,z,o={}){
    const d=Math.abs(-z-this.bend(-x));
    o.pathDist=clamp(d-this.width+.7,0,10);
    o.grass=smooth(this.width-.2,this.width+1,d);
    o.moist=o.wet=o.worn=0;
    o.loose=this.forest?.12:0;
    return o;
  }
  water(){return this.forest?-Infinity:0}
  obstacles(){} // 騎行範圍由路肩寬度限制，路旁樹石在範圍之外。
}
