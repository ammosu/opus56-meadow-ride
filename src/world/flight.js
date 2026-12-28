import {clamp,damp,smooth} from '../core/noise.js';
import {Float32BufferAttribute,InstancedBufferGeometry} from 'three';

function floor(data,x,z){
  return Math.max(data.height(x,z),data.water?.(x,z)??-Infinity);
}

// 兩章共用草地鳥群。第二章的巨像出現時改繞牠盤旋。
export function updateFlight(fx,t,dt,p){
  const F=fx.fl,R=fx.R,D=fx.data,Q=fx.roost;
  const dx=F.c.x-p.x,dz=F.c.z-p.z,d=Math.hypot(dx,dz);
  F.t+=dt;
  if(Q&&F.st==='ground'){
    F.st='fly';
    F.t=0;
    F.join=true;
  }
  if(F.st==='ground'){
    if(d>420){
      F.t=0;
      F.c.set(p.x+p.vx*14+(R()-.5)*60+Math.sin(p.yaw)*160,0,
        p.z+p.vz*14+(R()-.5)*60-Math.cos(p.yaw)*160);
    }
    if(F.gx!==F.c.x||F.gz!==F.c.z){
      F.gx=F.c.x;
      F.gz=F.c.z;
      F.c.y=floor(D,F.c.x,F.c.z);
      for(const b of fx.birds){
        const x=F.c.x+b.o.x,z=F.c.z+b.o.z;
        b.p.set(x,floor(D,x,z)+.12,z);
        b.v.set(0,0,0);
        b.fl=0;
        b.spread=0;
        b.clearFor=0;
      }
    }
    if(d<26&&p.speed>1){
      F.st='fly';
      F.t=0;
      // 剛好騎過中心時沿車頭方向飛，避免零長度向量。
      if(d>.001)F.d.set(dx/d,0,dz/d);
      else F.d.set(Math.sin(p.yaw),0,-Math.cos(p.yaw));
      let first=Infinity;
      for(const b of fx.birds){
        b.wait=Math.hypot(b.p.x-p.x,b.p.z-p.z)*.018+R()*.08;
        first=Math.min(first,b.wait);
        b.v.set((R()-.5)*4,3+R()*4,(R()-.5)*4);
      }
      for(const b of fx.birds)b.wait-=first;
      fx.onFlush?.();
    }
  }else if(Q){
    const a=F.t*.30,r=21+5*Math.sin(F.t*.13)+16*Q.k;
    if(F.join||Math.hypot(F.c.x-Q.x,F.c.z-Q.z)>140){
      F.join=false;
      F.c.set(Q.x+Math.cos(a)*r,Q.y+6,Q.z+Math.sin(a)*r);
      for(const b of fx.birds){
        b.p.copy(F.c).add(b.o);
        b.v.set(-Math.sin(a)*7,0,Math.cos(a)*7);
        b.clearFor=0;
      }
    }
    F.c.x=damp(F.c.x,Q.x+Math.cos(a)*r,1.6,dt);
    F.c.z=damp(F.c.z,Q.z+Math.sin(a)*r,1.6,dt);
    F.c.y=damp(F.c.y,Q.y+5+3.5*Math.sin(F.t*.37)+9*Q.k,.9,dt);
    F.d.set(-Math.sin(a)*.5,0,Math.cos(a)*.5);
  }else{
    const a=F.t*.10+1;
    F.d.x+=(Math.sin(a*2.1)*.8-F.d.x)*dt*.25;
    F.d.z+=(-Math.cos(a)-F.d.z)*dt*.25;
    F.c.addScaledVector(F.d,11*dt);
    F.c.y=damp(F.c.y,floor(D,F.c.x,F.c.z)+26+10*Math.sin(F.t*.2),.5,dt);
    if(F.t>45||d>520){
      F.st='ground';
      F.c.set(p.x+Math.sin(p.yaw)*170+(R()-.5)*80,0,p.z-Math.cos(p.yaw)*170+(R()-.5)*80);
      F.gx=null;
      fx.bird.visible=false;
      return;
    }
  }
  fx.bird.visible=true;
  fx.birds.forEach((b,i)=>{
    const fly=F.st!=='ground'&&(Q||F.t>=(b.wait||0));
    const {v,p:at}=b;
    if(fly){
      const tx=F.c.x+b.o.x+Math.sin(t*.9+i)*2.5,tz=F.c.z+b.o.z;
      // 高空時每次最多跨四公尺再取樣。錯開每隻鳥的更新時間。
      if(!(b.clearFor>0)){
        b.floor=floor(D,at.x,at.z);
        const gap=at.y-b.floor;
        b.clearFor=gap>10?.14+.016*(i%7):gap>3?.055+.006*(i%6):0;
        b.lead=gap<10?floor(D,at.x+v.x*.56,at.z+v.z*.56):b.floor;
      }
      b.clearFor-=dt;
      const surface=b.floor;
      // 每隻鳥分開取樣，先看到前方的坡面再拉高。高空時略過第二次查詢。
      const ty=Math.max(F.c.y+b.o.y,b.lead+5,surface+4);
      v.x+=((tx-at.x)*1.4-v.x*1.1+F.d.x*11)*dt;
      v.y+=((ty-at.y)*1.1-v.y*1.4)*dt;
      v.z+=((tz-at.z)*1.4-v.z*1.1+F.d.z*11)*dt;
      v.clampLength(0,17);
      at.addScaledVector(v,dt);
      if(at.y-surface<3)at.y=Math.max(at.y,floor(D,at.x,at.z)+.15);
      b.ph+=dt*(24+i%5);
    }
    b.fl=fly?1:0;
    const turn=fly?Math.atan2(-v.x,-v.z):i+.26*Math.sin(.8*t+i*3);
    const peck=.33*Math.max(0,Math.sin(2.6*t+i))**9;
    const beat=fly?1-.78*smooth(2,4,F.t)*smooth(.1,.85,Math.sin(t*.87+i*3)):0;
    fx.fA.setXYZW(i,at.x,at.y,at.z,turn);
    b.spread=fly?Math.min(1,(b.spread||0)+dt*7):0;
    fx.fB.setXYZW(i,b.ph,beat,fly?clamp(v.y*.05,-.5,.5):-peck,b.spread);
  });
  fx.fA.needsUpdate=fx.fB.needsUpdate=true;
}

// 連續截面做出喙、頭、胸腹和尾基，從正後方也有輪廓。
export function birdGeometry(){
  const g=new InstancedBufferGeometry(),v=[],ix=[],color=[];
  const add=(x,y,z,tint)=>{
    color.push(...tint);
    v.push(x,y,z);
    return v.length/3-1;
  };
  const back=[.042,.048,.063],breast=[.32,.26,.17],wing=[.076,.069,.057];
  for(const [z,y,r] of [[-.45,.055,.008],[-.35,.066,.073],[-.26,.063,.099],
    [-.10,.01,.131],[.075,0,.102],[.25,.01,.036]]){
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const k=add(r*Math.cos(a),y+r*Math.sin(a),z,i>=4&&z>-.35?breast:back);
      const j=i===5?k-5:k+1;
      if(k>=6)ix.push(k-6,j-6,k,j-6,j,k);
    }
  }
  for(const s of [-1,1]){
    const base=v.length/3;
    for(const [x,y,front,rear] of [[.085,.036,-.18,.17],[.37,.044,-.22,.21],
      [.65,.023,-.19,.18],[.92,0,-.084,.135],[1,-.012,.068,.092]]){
      const k=add(s*x,y,front,back);
      add(s*x,y-.035,rear,x>.7?back:wing);
      if(k!==base)ix.push(k-2,k-1,k,k-1,k,k+1);
    }
    const a=add(0,0,.145,wing),b=add(s*.065,0,.17,back);
    const c=add(s*.142,.012,.57,back),d=add(0,.01,.35,wing);
    ix.push(a,b,c,a,c,d);
  }
  g.setAttribute('position',new Float32BufferAttribute(v,3));
  g.setAttribute('plumage',new Float32BufferAttribute(color,3));
  g.setIndex(ix);
  return g;
}

// 停在草間時翼尖收向尾部，起飛的前幾拍再向外展開。
export const spreadWings=`
  vec3 p=position*.285;
  float w=max(0.,abs(position.x)-.145);
  float folded=1.-iB.w;
  float angle=(sin(iB.x-w*1.2)*.98*iB.y+.13)*iB.w;
  p.x-=sign(p.x)*w*.285*(1.-cos(angle)*(1.-folded*.96));
  p.z+=folded*w*.137;
  p.y+=sin(angle)*w*.285;
`;
