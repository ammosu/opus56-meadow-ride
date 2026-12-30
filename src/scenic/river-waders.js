import {egretBatch} from '../world/life.js';
import {dressEgrets} from './river-egret.js';
import {rng,smooth} from '../core/noise.js';
import {islets,isletPoint} from './river-islets.js';

// 灘地上覓食的白鷺，以及傍晚順著河道歸巢的一小群。
// 與欄杆上的鳥分開一批，不影響按鈴起飛和落地的流程。
const flock=9;
export class RiverWaders {
  constructor(scene,shadows,route){
    this.route=route;
    const R=rng(2719);
    // 每座灘地站一到三隻，都在水草較少的一端。離岸夠遠，不會被路緣遮住。
    this.birds=islets.flatMap((_,i)=>Array.from({length:1+(R()*2.7|0)},(_,k)=>{
      const p=isletPoint(route,i,(R()-.5)*1.7+k*.35,.45+R()*.42);
      return {s:-p.x,x:p.x,z:p.z,y:p.y-.03,yaw:R()*6.28,phase:R()*40,scale:.9+R()*.22};
    }));
    [this.mesh,this.shadow]=dressEgrets(egretBatch(this.birds.length+flock),this.birds.length+flock,true);
    scene.add(this.mesh);shadows.add(this.shadow);
  }
  update(metres,t){
    const geo=this.mesh.geometry,{iA,iB}=geo.attributes;
    let n=0;
    for(const b of this.birds){
      const d=b.s-metres;
      if(d>170||d<-40)continue;
      // 站定許久才轉身或挪一小步。兩次動作之間只輕輕抬頭低頭。
      const cycle=(t+b.phase)/9.5,turn=Math.floor(cycle),move=smooth(.82,1,cycle-turn);
      const pose=k=>Math.sin(k*12.9898+b.s)*.9;
      const at=pose(turn)+(pose(turn+1)-pose(turn))*move;
      const step=.22*at;
      iA.setXYZW(n,b.x+step*Math.sin(b.yaw),b.y+.018*Math.sin(move*Math.PI),b.z-step*Math.cos(b.yaw),b.yaw+at);
      iB.setXYZW(n,b.phase,0,smooth(-.2,.9,Math.sin(t*.37+b.phase)),b.scale);
      n++;
    }
    // 隊形沿河往夕陽飛。週期結束時已在九百公尺外，重新入列不會被看見。
    const along=(t*8.4+270)%1150;
    for(let i=0;i<flock;i++){
      const rank=(i+1)>>1,side=i%2?1:-1;
      const x=-metres+190-along+rank*3.4+.7*Math.sin(t*.31+i*2);
      const z=-52-.05*along+side*rank*2.9+.6*Math.sin(t*.43+i);
      iA.setXYZW(n,x,21+.014*along+.5*Math.sin(t*.52+i*1.7),z,-Math.PI/2);
      iB.setXYZW(n,i*.83+t*6.4,1,.2,1.3);
      n++;
    }
    geo.instanceCount=n;
    iA.needsUpdate=iB.needsUpdate=true;
  }
}
