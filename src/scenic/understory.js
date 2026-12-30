import {rng} from '../core/noise.js';
import {floorY} from './ground.js';
import {clearing} from './deer.js';

// 先種立木，再從空隙中找倒木和苔石的落點。沿用上一段末端的占地，
// 這一段的石塊與倒木則不伸入還沒建好的下一段。
export class Understory {
  constructor(land,start){
    this.land=land;
    this.end=start+80;
    this.random=rng(1837+start);
    this.sites=[];
    this.trees=[];
    this.occupied=land.understory?.occupied.filter(o=>-o.x>start-5)??[];
  }
  open(p,radius){
    return this.occupied.every(o=>(o.x-p.x)**2+(o.z-p.z)**2>(o.radius+radius)**2);
  }
  reserve(p,radius){
    this.occupied.push({x:p.x,z:p.z,radius});
  }
  stand(s,u,h,far){
    const radius=h*.033*(far?.56:.72)+.14;
    let p=this.land.at(s,u);
    while(!this.open(p,radius))p=this.land.at(s,u+=Math.sign(u)*.65);
    this.reserve(p,radius);
    if(!far)this.trees.push({base:p,width:h*.033});
    return p;
  }
  free(p,radius){
    const s=-p.x,r=this.land.route,u=-p.z-r.bend(s);
    return s+radius<this.end-1.2 && Math.abs(u)>r.width+.38+radius*1.2 &&
      !(u<0&&s>945&&s<988) && clearing(s,Math.sign(u))<.45 && this.open(p,radius);
  }
  log(s,u){
    const R=this.random,r=this.land.route;
    for(let k=0;k<4;k++){
      const start=s-1+R()*2,side=Math.sign(u);
      const a=this.land.at(start,u+side*(R()*4-1.7));
      const b=this.land.at(start-2.8-R()*2.7,u+side*(R()*6-2));
      const width=.32+R()*.27;
      // 兩端壓進土裡約四分之一半徑。中段若陷進土坡或跨越深溝就換一條軸線。
      a.y=floorY(r,a.x,a.z)+width*.36;
      b.y=floorY(r,b.x,b.z)+width*.25;
      const samples=[];
      for(let j=0;j<=16;j++){
        const p=a.clone().lerp(b,j/16),dy=p.y-floorY(r,p.x,p.z);
        if(!this.free(p,width*.5+.06)||dy<-.02||dy>width*.68)break;
        samples.push(p);
      }
      if(samples.length!==17)continue;
      for(const p of samples)this.reserve(p,width*.5);
      this.land.beam(a,b,width,0x69513a,'trunk','CEDAR');
      return;
    }
  }
  scatter(){
    const R=this.random;
    for(const {s,u,log} of this.sites)if(log)this.log(s,u);
    for(const {s,u,yaw} of this.sites){
      if(R()<.27)continue;
      const sign=Math.sign(u),along=s+R()*4-2,across=u+sign*(R()*4-1.7);
      const scale=.68+R()*1.74,count=1+Math.floor(R()*2.4);
      for(let j=0;j<count;j++){
        const p=this.land.at(along+j*.83,across+sign*(R()-.5)*1.6);
        const w=scale*(j?.27+R()*.3:1);
        if(!this.free(p,w*.57))continue;
        const h=w*(.46+R()*.48);
        p.y=floorY(this.land.route,p.x,p.z)-h*.12;
        this.land.place('skerry','MOSS',p,w,h,w*(.52+R()*.46),0x505936,yaw+j*2.45);
        this.reserve(p,w*.53);
      }
    }
  }
  // 林下的草葉只在幾片林隙成簇。較遠的樹腳仍能透出後方的谷地。
  tufts(){
    const R=this.random;
    for(let s=this.end-80;s<this.end;s+=.9+R()*2.7){
      const sign=R()<.66?1:-1,u=sign*(5.2+R()**2*12);
      if(sign<0&&s>943&&s<990)continue;
      const n=3+Math.floor(R()*9),tint=R()<.42?0x647436:0x44512a;
      for(let j=0;j<n;j++){
        const p=this.land.at(s+R()*2,u+R()*1.7);
        const w=.48+R()*.83;
        this.land.place('fan','LEAF',p,w,w*(.28+R()*.44),w,tint,R()*6.28);
      }
    }
  }
}
