import {CatmullRomCurve3,Float32BufferAttribute,TubeGeometry} from 'three';
import {V} from './mesh.js';

// 管面沿弧長取樣；接縫繞著管子斜走，外側略高，沿彎把保持同樣的帶寬。
export function wrapTape(b,points,radius){
  const curve=new CatmullRomCurve3(points);
  const turns=Math.round(curve.getLength()/.016);
  const tube=new TubeGeometry(curve,turns*4, radius,14,false);
  const {position,normal,uv}=tube.attributes,color=[];
  for(let i=0;i<position.count;i++){
    const t=uv.getX(i)*turns-uv.getY(i);
    const edge=(.5+.5*Math.cos(t*2*Math.PI))**3;
    const shade=.026-edge*.013;
    color.push(shade*.85,shade*.97,shade*1.16);
    const lift=.00072*Math.sin(t*2*Math.PI);
    position.setXYZ(i,position.getX(i)+lift*normal.getX(i),
      position.getY(i)+lift*normal.getY(i),position.getZ(i)+lift*normal.getZ(i));
  }
  tube.setAttribute('color',new Float32BufferAttribute(color,3));
  b.add(tube,{rough:.76});
  return curve;
}

const alloy={color:0xb5b7b6,rough:.3,metal:.87};
const dark={color:0x292c30,rough:.46,metal:.36};
const hose={color:0x17191c,rough:.52};

// 線路與煞車座都在前叉空間。兩側從固定的出線口走到頭管的導線孔。
export function brakeLines(b,bar,clamp,head,road,city){
  for(const side of [-1,1]){
    const B=bar(side);
    const port=road?B[2].clone().add(V(0,-.002,-.012)):
      B[3].clone().lerp(B[4],-.18).add(V(-side*.010,-.009,-.028));
    const guide=head.clone().add(V(side*.017,.01,-.003));
    const plug=port.clone().add(V(-side*.018,0,-.003));
    b.tube(port,plug,.0057,.0041,city?alloy:dark,10);
    b.tube(port,port.clone().lerp(plug,.24),.0068,.0068,alloy,8);
    const loop=clamp.clone().add(V(side*.095,city?.049:.023,road?-.09:-.083));
    const bend=clamp.clone().add(V(side*.038,-.055,-.084));
    const socket=guide.clone().add(V(side*.006,-.009,-.012));
    b.curve([plug,loop,bend,socket,guide],.00245,hose,36,7);
    b.tube(guide,guide.clone().lerp(socket,.7),.0058,.0048,dark,10);
    if(side>0&&!city){
      const shifter=road?port.clone().add(V(.005,-.003,.008)):
        B[3].clone().lerp(B[4],-.18).add(V(-.018,-.024,.003));
      const inlet=head.clone().add(V(-.012,.015,-.009));
      b.curve([shifter,clamp.clone().add(V(.085,-.013,-.06)),
        clamp.clone().add(V(-.006,-.071,-.053)),inlet],.0021,hose,36,6);
      b.ball(inlet,V(.005,.004,.006),dark,null,9,6);
    }
    for(const z of [-1,1]){
      const p=clamp.clone().add(V(side*.018,.014,z*.013));
      b.tube(p,p.clone().add(V(0,.004,0)),.004,.0037,city?alloy:dark,10);
      b.tube(p.clone().add(V(0,.004,0)),p.clone().add(V(0,.0043,0)),.002,.002,hose,6);
    }
  }
}
