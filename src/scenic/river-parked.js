import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// 停在車架旁的淑女車。車頭朝 -z，輪胎接地點在 y=0。
// 車架漆色由實例指定，輪胎、坐墊和握把另成一份深色網格。
const V=(x,y,z)=>new T.Vector3(x,y,z);
function rod(a,b,d,sides=6){
  const delta=b.clone().sub(a);
  return new T.CylinderGeometry(d/2,d/2,delta.length(),sides,1).applyQuaternion(
    new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.clone().normalize())).translate(...a.clone().add(b).multiplyScalar(.5));
}
const radius=.325,front=V(0,radius,-.54),rear=V(0,radius,.53);
const crank=V(0,.29,.1),seat=V(0,.74,.25),head=V(0,.8,-.32),neck=V(0,.6,-.385);
function chain(points,d,sides){
  return points.slice(1).map((p,i)=>rod(V(...points[i]),V(...p),d,sides));
}

const frame=mergeGeometries([
  rod(crank,seat,.034),rod(neck,crank,.038),rod(V(0,.7,-.35),V(0,.46,.17),.03),rod(neck,head,.04),
  ...[-1,1].flatMap(s=>[
    rod(V(s*.02,.29,.1),V(s*.055,radius,.53),.02,5),rod(V(s*.018,.68,.235),V(s*.055,radius,.53),.018,5),
    rod(V(s*.03,.6,-.385),V(s*.05,radius,-.54),.023,5)]),
  // 擋泥板，沿輪胎上緣彎曲。
  ...[[front,.35,2.5],[rear,.2,2.75]].map(([c,from,to])=>
    new T.TorusGeometry(radius+.027,.02,4,12,to-from).rotateZ(from).scale(1,1,1.3).rotateY(Math.PI/2).translate(c.x,c.y,c.z)),
  // 前籃：五面網籃以細桿組成。
  ...[-1,1].flatMap(s=>[rod(V(s*.16,.98,-.43),V(s*.125,.74,-.47),.012,4),rod(V(s*.16,.98,-.72),V(s*.125,.74,-.68),.012,4),
    rod(V(s*.16,.98,-.43),V(s*.16,.98,-.72),.015,4),rod(V(s*.145,.86,-.45),V(s*.145,.86,-.7),.009,4),
    rod(V(s*.125,.74,-.47),V(s*.125,.74,-.68),.012,4)]),
  ...[[.16,.98,-.43],[.16,.98,-.72],[.145,.86,-.7],[.125,.74,-.68],[.125,.74,-.47],[.125,.74,-.575]]
    .map(([x,y,z])=>rod(V(-x,y,z),V(x,y,z),.012,4)),
  ...[-.06,0,.06].map(x=>rod(V(x,.98,-.72),V(x,.74,-.68),.008,4)),
  // 後貨架與側柱。
  ...[-1,1].map(s=>rod(V(s*.05,.7,.33),V(s*.05,.7,.78),.013,4)),
  rod(V(-.05,.7,.78),V(.05,.7,.78),.013,4),rod(V(0,.7,.74),V(.05,radius,.53),.012,4),
  rod(V(-.05,radius-.02,.5),V(-.17,.01,.42),.016,4)
].map(g=>g.toNonIndexed()));
frame.userData.reach=120;

const dark=mergeGeometries([
  ...[front,rear].flatMap(c=>[
    new T.TorusGeometry(radius-.019,.019,6,26).rotateY(Math.PI/2).translate(c.x,c.y,c.z),
    rod(V(-.045,c.y,c.z),V(.045,c.y,c.z),.045,8),
    ...Array.from({length:9},(_,i)=>{
      const a=i*Math.PI/4.5,y=Math.cos(a),z=Math.sin(a);
      return rod(V(i%2?.018:-.018,c.y+y*.02,c.z+z*.02),V(0,c.y+y*(radius-.03),c.z+z*(radius-.03)),.0045,3);
    })]),
  // 坐墊前窄後寬。
  new T.SphereGeometry(1,10,6).scale(.078,.036,.105).translate(0,.86,.32),
  new T.SphereGeometry(1,8,5).scale(.034,.028,.1).translate(0,.86,.2),
  rod(seat,V(0,.85,.29),.026),
  ...chain([[-.27,.98,-.1],[-.2,1,-.24],[-.05,.95,-.33],[.05,.95,-.33],[.2,1,-.24],[.27,.98,-.1]],.02,6),
  rod(head,V(0,.95,-.33),.028),
  ...[-1,1].map(s=>rod(V(s*.275,.978,-.07),V(s*.25,.985,-.17),.032,7)),
  new T.CylinderGeometry(.085,.085,.012,14).rotateZ(Math.PI/2).translate(.045,crank.y,crank.z),
  rod(V(.06,.29,.1),V(.075,.15,.18),.018,5),rod(V(-.05,.29,.1),V(-.075,.43,.02),.018,5),
  new T.BoxGeometry(.09,.02,.06).translate(.12,.145,.185),new T.BoxGeometry(.09,.02,.06).translate(-.12,.435,.015)
].map(g=>g.toNonIndexed()));
dark.userData.reach=120;

export const parkedParts={frame,dark};
export const paints=[0x2f6f73,0xb9b29b,0x8c3f35,0x3d5a80,0xc08a2e];
