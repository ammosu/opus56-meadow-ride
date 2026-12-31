import * as T from 'three';
import { U } from '../render/glsl.js';
import { clamp, smooth } from '../core/noise.js';

// A broad, swept fin with a pale trailing edge. The tip follows the shoulder.
function fin(side) {
  const pos=[], color=[], index=[];
  for(let i=0;i<=16;i++){
    const t=i/16, x=side*(.36+t*4.15), z=-1.45+3.85*t*t;
    for(const [j,v] of [0,.1,.42,.9,1].entries()){
      pos.push(x,.46*Math.sin(Math.PI*t)-.4*t+.16*Math.sin(v*Math.PI),z+v*(3.24-3.2*t));
      const c=new T.Color([0xe3be72,0x12637b,0x237d86,0x64c6bc,0xc6f6df][j]);
      color.push(c.r,c.g,c.b);
      if(i&&j){const k=i*5+j;index.push(k-6,k-1,k,k-6,k,k-5);}
    }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(index);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.rest=pos;
  return mesh;
}

function glider(){
  const body=new T.Group(), fins=[fin(-1),fin(1)];
  body.add(...fins);
  const egg=new T.SphereGeometry(1,16,10);
  function oval(color,x,y,z,w,h,l){
    const m=new T.Mesh(egg,new T.MeshBasicMaterial({color}));
    m.position.set(x,y,z);m.scale.set(w,h,l);body.add(m);
    return m;
  }
  oval(0x104863,0,0,0,.76,.48,2.25);
  oval(0xa2ecda,0,-.16,-.12,.71,.39,2.04);
  for(const s of [-1,1]){
    oval(0xfcd880,s*.47,-.11,-1.43,.11,.115,.29);
    oval(0x327287,s*.33,.19,1.43,.24,.12,1.18).rotation.x=-.32;
    oval(0x72e6d5,s*.26,.03,3.2,.062,.068,2.58).rotation.y=s*.052;
  }
  body.flap=t=>{
    for(const f of fins){
      const buf=f.geometry.attributes.position;
      for(let i=0;i<buf.count;i++){
        const span=Math.abs(f.rest[i*3])/4.51;
        buf.setY(i,f.rest[i*3+1]+span*span*1.18*Math.sin(t-span*1.6));
      }
      buf.needsUpdate=true;
    }
  };
  return body;
}

// A single translucent strip traces the sheltered line, or the approaching footfall.
function ribbon(scene){
  const geo=new T.BufferGeometry(), index=[];
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(33*6),3));
  const rgba=[];
  for(let i=0;i<=32;i++){
    const k=2*i, alpha=Math.sin(Math.PI*i/32);
    rgba.push(1,1,1,0,1,1,1,alpha);
    if(i)index.push(k-2,k-1,k,k,k-1,k+1);
  }
  geo.setIndex(index);
  geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({
    transparent:true,side:T.DoubleSide,vertexColors:true,depthWrite:false
  }));
  mesh.frustumCulled=false;
  scene.add(mesh);
  return mesh;
}

function drawAir(g,a,time){
  const band=g.airBand??=ribbon(g.scene);
  const {dx,dz,wind,wave}=a, {x,z}=g.phys;
  const {T:road,i}=g.jn;
  const pos=band.geometry.attributes.position;
  band.visible=true;
  band.material.color.set(wave?0xffd58a:0xa3ffef);
  band.material.opacity=wave ? .78 : .55*Math.abs(wind);
  for(let n=0;n<=32;n++){
    const j=clamp(i+Math.floor(n/4),0,road.length-2);
    const [X,Z]=road[j], [u,v]=road[j+1], f=n%4/4;
    const len=Math.hypot(u-X,v-Z)||1;
    for(let side=0;side<2;side++){
      const lateral=Math.sign(wind)*.82+(side-.5)*.58;
      const advance=wave*11+side*1.65;
      const px=wave?x+dx*advance-dz*(n-16):X+(u-X)*f-(v-Z)*lateral/len;
      const pz=wave?z+dz*advance+dx*(n-16):Z+(v-Z)*f+(u-X)*lateral/len;
      const h=(wave ? .56 : .29)+.07*Math.sin(n*.64-time*4);
      pos.setXYZ(n*2+side,px,g.data.height(px,pz)+h,pz);
    }
  }
  pos.needsUpdate=true;
}

export function airSigns(g,d,active){
  const w=U.uRideWind.value, wave=U.uFootstep.value, p=g.phys, a=d.skill;
  w.set(0,0,0,0);wave.set(0,0,0,0);
  if(g.finFlight)g.finFlight.visible=false;
  if(g.airBand)g.airBand.visible=false;
  g.W3.tideClock=active && !g.cam.reduced ? d.t : 0;
  if(!active || !a || g.jn.st!=='down')return;
  if(a.wave>0){
    wave.set(p.x,p.z,a.wave*11,g.cam.reduced ? .25 : 1);
    w.set(a.dx,a.dz,0,0);
  }
  const t=g.cam.reduced?0:d.t;
  if(a.wave||a.wind)drawAir(g,a,t);
  if(!a.wind)return;
  w.set(a.dx,a.dz,a.wind,t);
  if(!g.finFlight){
    const group=g.finFlight=new T.Group();
    group.add(glider(),glider(),glider());
    g.scene.add(group);
  }
  const group=g.finFlight, j=g.jn, road=j.T, sign=Math.sign(a.wind);
  group.visible=true;
  const lead=clamp(j.i+10,1,road.length-2);
  const [x,z]=road[lead], [X,Z]=road[lead+1];
  const k=1-Math.abs(a.wind);
  // Glide in from the windward ridge, bank above the usable slipstream, then climb away.
  const across=sign*(.82-32*k), y=Math.max(p.y+1,g.data.height(x,z)+5.8)+13*k;
  const target=new T.Vector3(x-a.dz*across,y,z+a.dx*across);
  const yaw=Math.atan2(x-X,z-Z);
  const dt=Math.max(0,d.t-(group.lastTime??d.t));
  if(group.owner!==a || group.band!==a.band || target.distanceTo(group.position)>52){
    group.position.copy(target);group.rotation.y=yaw;
  }else{
    group.position.lerp(target,1-Math.exp(-4*dt));
    const delta=yaw-group.rotation.y;
    group.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-3*dt));
  }
  group.owner=a;group.band=a.band;group.lastTime=d.t;
  group.children.forEach((m,i)=>{
    m.visible=i===0||d.n>=3;
    if(!m.visible)return;
    const side=i===1?-1:1;
    m.position.set(i?side*7:0,Math.sin(t*1.3-i)*.54+i*1.45,i?-5-i:0);
    m.rotation.z=.09*Math.sin(t*.84-i)-.19*k*sign;
    m.scale.setScalar((i ? .64 : 1)*smooth(0,.68,Math.abs(a.wind)));
    m.flap(t*2.3+i);
  });
}
