import {BikePhysics,DT} from '../bike/physics.js';
import {clamp,damp} from '../core/noise.js';

// 風景騎行沿車道前進。輪速、煞車、坡度和起跳交給原遊戲，
// 自動跟彎只旋轉水平速度，不替玩家加速。玩家仍可在路面左右選線。
export class Tour {
  constructor(route){
    this.route=route;
    this.p=new BikePhysics(route);
    this.reset();
  }
  reset(s=0){
    this.p.reset(-s,-this.route.bend(s),this.route.yaw(s));
    this.p.ev.length=0;
    this.offset=0;
    this.lateral=0;
    this.acc=0;
    this.done=false;
  }
  get metres(){return Math.max(0,-this.p.x)}
  step(dt,controls){
    this.acc+=Math.min(.1,dt);
    const p=this.p,r=this.route;
    const o={...controls,steer:0};
    while(this.acc>=DT&&!this.done){
      this.acc-=DT;
      const last=this.metres;
      const prev=p.yaw;
      p.step(o);
      if(p.crash){
        // 倒下時仍套用車道邊界。滑行結束後由原物理的扶車動作帶回路中央。
        const s=clamp(-p.x,last,r.length),center=-r.bend(s);
        const edge=r.width-.48;
        p.x=-s;
        p.z=clamp(p.z,center-edge,center+edge);
        this.offset=this.lateral=0;
        p.resume??={};
        p.resume.x=-s;
        p.resume.z=center;
        p.resume.yaw=r.yaw(s);
        continue;
      }
      const s=clamp(-p.x,0,r.length);
      const v=Math.max(0,-p.vx);
      const edge=r.width-.48;
      this.lateral=damp(this.lateral,controls.steer*Math.min(v*.27,2.1),6,DT);
      this.offset=clamp(this.offset+this.lateral*DT,-edge,edge);
      if(Math.abs(this.offset)>=edge)this.lateral=0;
      const target=r.yaw(s)+Math.atan2(this.lateral,Math.max(2,v))*.65;
      p.yaw=damp(prev,target,12,DT);
      const velocity=Math.max(0,p.vx*Math.sin(prev)-p.vz*Math.cos(prev));
      p.vx=velocity*Math.sin(p.yaw);
      p.vz=-velocity*Math.cos(p.yaw);
      p.x=-Math.max(last,s); p.z=-r.bend(-p.x)-this.offset;
      p.yawV=(p.yaw-prev)/DT;
      const turn=r.yaw(s+3)-r.yaw(s-3);
      p.lean=damp(p.lean,clamp(turn*velocity*velocity/60+this.lateral*.085,-.46,.46),14,DT);
      p.steer=damp(p.steer,turn*.23+this.lateral*.09,18,DT);
      if(s>=r.length)this.done=true;
    }
  }
}
