import * as T from 'three';
import {smooth,damp} from '../core/noise.js';
import {material,shadow} from './materials.js';
import {floorY} from './ground.js';

// 林道旁的緩坡，單位為公尺。幼鹿在母鹿後方幾步。
export const glades=[
  {s:16,side:1,young:true},{s:244,side:1,browseAngle:.46},
  {s:512,side:1,young:true},{s:840,side:-1,browseAngle:.31}
];
export function clearing(s,side){
  let open=0;
  for(const h of glades){
    if(h.side!==side)continue;
    open=Math.max(open,1-smooth(9,15,Math.abs(s-h.s-3)));
  }
  return open;
}

const up=new T.Vector3(0,1,0);
const cinnamon=0xbd6c31,umber=0x75442c,cream=0xffdea7,black=0x211613;
const coat=new Map();
// 每個部位用同一份幾何，輪廓和投影共用姿勢。
export class ForestDeer {
  constructor(scene,shadows,route){
    this.route=route;
    this.animals=[];
    for(const h of glades){
      for(const juvenile of h.young?[false,true]:[false]){
        this.animals.push({s:h.s-(juvenile?2.3:0),side:h.side,juvenile,
          // 陡坡上的鹿沿等高線吃草，不必朝下坡過度伸頸。
          browseAngle:h.browseAngle??(juvenile?1.61:1.27),
          scale:juvenile?.71:1,phase:h.s*.21+(juvenile?1:0)});
      }
    }
    this.reset();
    const geo=new T.SphereGeometry(1,10,7);
    const mesh=this.mesh=new T.InstancedMesh(geo,material('FUR'),120);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const depth=this.depth=mesh.clone();
    depth.material=shadow(false);
    depth.instanceMatrix=mesh.instanceMatrix;
    mesh.frustumCulled=depth.frustumCulled=false;
    scene.add(mesh);shadows.add(depth);
    this.part=new T.Object3D();
    this.axis=new T.Vector3();
    this.pool=Array.from({length:112},()=>new T.Vector3());
  }
  reset(){
    this.last=undefined;
    for(const a of this.animals)Object.assign(a,{stride:0,distance:0,speed:0,alert:0,start:null});
  }
  point(x,y,z){
    const k=this.scale;
    return this.pool[this.next++].set(this.x+k*(this.fx*x-this.fz*z),
      this.y+k*(y+this.grade*x),this.z+k*(this.fz*x+this.fx*z));
  }
  oval(p,w,h,d,color,axis){
    const m=this.part,mesh=this.mesh;
    m.position.copy(p);
    if(axis)m.quaternion.setFromUnitVectors(up,axis);
    else m.quaternion.identity();
    m.scale.set(w,h,d).multiplyScalar(this.scale);
    m.updateMatrix();
    mesh.setMatrixAt(mesh.count,m.matrix);
    if(!coat.has(color))coat.set(color,new T.Color(color));
    mesh.setColorAt(mesh.count++,coat.get(color));
  }
  bone(a,b,r,d,color,overlap=r*.48){
    const dir=this.axis.subVectors(b,a);
    const h=.5*dir.length()/this.scale+overlap;
    this.oval(this.pool[this.next++].lerpVectors(a,b,.5),r,h,d,color,dir.normalize());
  }
  pose(a,t){
    this.next=0;
    const r=this.route,u=a.side*(2.65+a.distance*.44+(a.juvenile?.52:0));
    const s=a.s+a.distance;
    this.x=-s;this.z=-r.bend(s)-u;this.scale=a.scale;
    const slope=r.bend(s+.5)-r.bend(s-.5)+a.side*.44;
    const flight=a.start===null?-1:t-a.start;
    const turn=smooth(.32,.98,flight);
    const atRest=a.side*a.browseAngle;
    const heading=atRest+(a.side*Math.PI+Math.atan(slope)-atRest)*turn;
    this.fx=Math.cos(heading);this.fz=Math.sin(heading);
    const step=a.stride+turn*5,run=Math.min(1,a.speed/3+.4*Math.sin(turn*Math.PI));
    const sway=Math.sin(t*1.65+a.phase);
    const ahead=distance=>floorY(r,this.x+distance*this.fx,this.z+distance*this.fz);
    const span=.32*this.scale;
    this.grade=T.MathUtils.clamp((ahead(span)-ahead(-span))/(2*span),-.36,.36);
    this.y=ahead(0)+this.scale*(.06*run*Math.abs(Math.cos(step))+.008*sway);
    const fur=a.juvenile?0xd78640:cinnamon;
    const rump=this.point(-.32,.86,0),chest=this.point(.31,.86,0);
    this.bone(rump,chest,.209,.175,fur,.145);
    this.bone(this.point(-.22,.739,0),this.point(.26,.729,0),.105,.138,cream);
    this.oval(rump,.192,.205,.173,fur);
    this.oval(chest,.153,.193,.144,fur);
    this.bone(this.point(-.44,.98,0),this.point(-.54,.84+.09*a.alert,0),.06,.075,cream);
    for(const side of [-1,1]){
      for(let i=0;i<5;i++){
        this.oval(this.point(-.315+.128*i,.90+.045*(i%2),side*(i===2?.17:.153)),.028,.023,.023,cream);
      }
      for(const end of [-1,1]){
        const phase=step+(side*end>0?0:Math.PI);
        const swing=Math.sin(phase)*run;
        const hip=this.point(end*.29,.86,side*.096);
        const knee=this.point(end*(.25-.045*run)+swing*.11,.46,side*.112);
        const ankle=this.point(end*.345+swing*.19,.28+.05*run,side*.118);
        const foot=this.point(end*.32+swing*.31,0,side*.118);
        const ground=foot.y;
        foot.y=floorY(r,foot.x,foot.z)+a.scale*(.031+.16*run*Math.max(0,Math.cos(phase)));
        ankle.y+=(foot.y-ground)*.58;knee.y+=(foot.y-ground)*.25;
        this.bone(hip,knee,end<0?.109:.085,.07,fur,.06);
        this.bone(knee,ankle,.043,.032,umber);
        this.bone(ankle,foot,.025,.025,umber,.029);
        this.oval(foot,.055,.042,.032,black);
      }
    }
    const lift=a.alert+(1-a.alert)*(.09+.06*sway);
    const glance=-a.side*lift*(1-turn)*Math.min(1,a.browseAngle*.78);
    const head=this.point(.76-.24*lift,.41+.87*lift,glance*.098);
    // 臉部和雙耳繞同一個頸部關節轉動，視線不會落到口鼻裡。
    const c=Math.cos(1.02*glance),v=Math.sin(1.02*glance);
    const face=(x,y,z)=>{
      const dx=x*c-z*v,dz=x*v+z*c;
      return this.pool[this.next++].set(this.fx*dx-this.fz*dz,y,this.fz*dx+this.fx*dz)
        .multiplyScalar(this.scale).add(head);
    };
    const nose=face(.13+.094*lift,-.242+.176*lift,0);
    // 吃草時用鼻頭下方的坡面調整頭頸，警覺抬頭時逐漸放開限制。
    const browse=floorY(r,nose.x,nose.z)+this.scale*(.115+.035*sway);
    const nod=(browse-nose.y)*(1-smooth(.16,.67,lift));
    head.y+=nod;nose.y+=nod;
    const neck=this.pool[this.next++].lerpVectors(chest,head,.49);
    neck.y+=.043*this.scale;
    this.bone(chest,neck,.145,.12,fur,.09);
    this.bone(neck,head,.102,.092,fur,.094);
    this.oval(head,.124,.128,.11,fur);
    this.bone(head,nose,.076,.072,umber,.027);
    this.bone(face(.06,-.092,0),face(.11+.074*lift,-.252+.145*lift,0),.044,.049,cream,.016);
    this.oval(nose,.045,.037,.046,black);
    for(const side of [-1,1]){
      const y=.13+.075*lift+.026*Math.sin(t*6+a.phase+side);
      const base=face(-.012,.071,side*.052);
      this.bone(base,face(-.084,y,side*.19),.044,.048,fur,.029);
      this.bone(face(.012,.088,side*.064),face(-.049,y,side*.18),.025,.025,cream,.012);
      this.oval(face(.068,.041,side*.083),.034,.035,.031,umber);
      this.oval(face(.078,.04,side*.098),.026,.025,.023,black);
      this.oval(face(.095,.049,side*.109),.006,.006,.006,cream);
    }
  }
  update(metres,t,speed,ring){
    const dt=Math.min(.1,Math.max(0,t-(this.last??t)));
    this.last=t;
    const m=this.mesh;m.count=0;
    for(const a of this.animals){
      const d=a.s-metres;
      if(Math.abs(d)>85)continue;
      if(a.start===null && (ring&&Math.abs(d)<29 || Math.abs(d)<7+speed*.52&&speed>1)){
        a.start=t+(a.juvenile?.28:0);
      }
      const since=a.start===null?-1:t-a.start;
      const alarm=since>=0&&since<3.6;
      const notice=Math.abs(d)<22&&speed>1;
      a.alert=damp(a.alert,alarm||notice?1:0,alarm?11:3,dt);
      a.speed=damp(a.speed,since>.83&&a.distance<5.35?3.85:0,8,dt);
      a.distance=Math.min(6,a.distance+a.speed*dt);
      a.stride+=a.speed*dt*4.3/a.scale;
      this.pose(a,t);
    }
    this.depth.count=m.count;
    m.visible=this.depth.visible=m.count>0;
    if(m.count)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
  }
}
