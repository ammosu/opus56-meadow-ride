import {Color,Vector3} from 'three';
import {fbm,ridged,smooth} from '../core/noise.js';

// 谷口朝向冰原，兩側近山保留平緩的肩部。外圈山脊不同心，轉彎時
// 能由近而遠看到崖壁、山鞍和雪線，谷底兩端都沉到水面下。
export function valley(land,strip){
  for(const outer of [false,true]){
    const seam=[],steps=outer?396:608;
    const ring=strip(0,steps,1,25,(i,j)=>{
      if(i===steps)return seam[j];
      const k=j/24,angle=2*Math.PI*i/steps;
      const x=Math.cos(angle),z=Math.sin(angle);
      const contour=fbm(x*3.14,z*3.14,4,outer?84:163);
      const shoulder=smooth(.31,.82,z)*(1-smooth(.38,.78,Math.abs(x)));
      const spur=outer?0:fbm(x*14.4,z*14.4,3,125);
      const r=(outer?1330:635)+(outer?1280:742)*k+
        (outer?244:142)*contour+(outer?106:232)*shoulder+spur*68;
      const s=(outer?358:510)+r*x,u=(outer?290:82)+r*z;
      const fold=ridged(.0019*s,.0026*u,3,178);
      const erosion=fbm(.006*s,.005*u,3,839);
      const q=k+.085*contour;
      const rise=outer?Math.max(0,Math.sin(k*Math.PI))**.74:
        smooth(.055,.46,q)*(1-smooth(.59,.95,q));
      const height=outer?269+182*contour+86*fold+25*erosion:
        154+53*contour+33*fold+18*erosion;
      let y=-32+rise*height*(1-shoulder*(outer?.67:.81));
      if(!outer){
        const foot=smooth(0,.16,k)*(1-smooth(.31,.53,k));
        const talus=ridged(s*.013+.3*k,u*.014,4,35);
        y+=foot*(24*spur+31*talus+17*erosion-8);
        y+=14*spur*rise;
      }
      const tint=new Color(outer?0x4a4c5a:0x38343a)
        .lerp(new Color(0x756457),smooth(-.48,.68,erosion+.49*contour));
      const vertex=[new Vector3(-s,y,-u),tint];
      if(i===0)seam.push(vertex);
      return vertex;
    });
    // 遠圈每段約三十公尺。沿稜線低通，避免高頻起伏在天際線上形成鋸齒。
    const pos=ring.attributes.position,raw=pos.array.slice();
    const h=(i,j)=>raw[((i+steps)%steps*25+j)*3+1];
    for(let i=0;i<=steps;i++)for(let j=1;j<24;j++){
      pos.setY(i*25+j,(h(i-2,j)+4*h(i-1,j)+6*h(i,j)+4*h(i+1,j)+h(i+2,j))/16);
    }
    ring.computeVertexNormals();
    const normals=ring.attributes.normal;
    for(let j=0;j<25;j++){
      const last=steps*25+j;
      const n=new Vector3().fromBufferAttribute(normals,j)
        .add(new Vector3().fromBufferAttribute(normals,last)).normalize();
      normals.setXYZ(j,n.x,n.y,n.z);
      normals.setXYZ(last,n.x,n.y,n.z);
    }
    land.add(ring,'VALLEY');
  }
}
