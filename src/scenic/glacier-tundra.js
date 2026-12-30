import {BufferGeometry,Color,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import {rng,smooth} from '../core/noise.js';
import {floorY} from './ground.js';
import {tundra,streamAt} from './glacier-layout.js';
import {boulder,grounded} from './glacier-rocks.js';

// 每種植物自帶頂點顏色與擺動量。葉根較暗，代替不投影的小物在地面留下的接觸陰影。
class Sprout {
  constructor(){this.pos=[];this.tint=[];this.sway=[]}
  face(points,colors,sway){
    points.forEach((p,i)=>{
      this.pos.push(...p);
      this.tint.push(...(Array.isArray(colors[0])?colors[i]:colors));
      this.sway.push(Array.isArray(sway)?sway[i]:sway);
    });
  }
  build(){
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(this.pos,3));
    g.setAttribute('tint',new Float32BufferAttribute(this.tint,3));
    g.setAttribute('sway',new Float32BufferAttribute(this.sway,1));
    g.computeVertexNormals();
    return g;
  }
}

// 高寒莎草，內側直立、外圈平垂，末端先枯黃。
function sedge(){
  const out=new Sprout(),R=rng(6121);
  const n=27;
  for(let i=0;i<n;i++){
    const a=i*2.4+R()*.5,x=Math.cos(a),z=Math.sin(a),lean=.08+.44*(i/n)+R()*.14;
    const h=1-.46*(i/n)+R()*.16,root=.02+.15*(i/n)*R(),w=.008+.007*R();
    const at=(t,side)=>{
      const r=root+lean*t*t;
      return [x*r-z*side*w*(1-t*.55),h*(t-.24*t*t*lean*2),z*r+x*side*w*(1-t*.55)];
    };
    const base=[.028,.035,.012],mid=[.13,.145,.036],dry=i%3?[.33,.25,.085]:[.24,.215,.062];
    out.face([at(0,-1),at(0,1),at(.55,-1)],[base,base,mid],[0,0,.3]);
    out.face([at(.55,-1),at(0,1),at(.55,1)],[mid,base,mid],[.3,0,.3]);
    out.face([at(.55,-1),at(.55,1),at(1,0)],[mid,mid,dry],[.3,.3,1]);
  }
  return out.build();
}

// 貼地伸展的矮柳，小葉一半抬起，秋色由外緣開始。
function willow(){
  const out=new Sprout(),R=rng(911);
  const bark=[.075,.045,.028],dark=[.04,.026,.018],stems=10,leaves=10;
  for(let t=0;t<stems;t++){
    const a=t*2.4+R()*.5,reach=.3+R()*.2,bow=(R()-.5)*.9;
    // 枝條由中央貼地伸出，略向一側彎，中段拱起。
    const at=q=>{
      const r=.03+reach*q,b=a+bow*q*q;
      return [r*Math.cos(b),.025+.17*Math.sin(Math.PI*Math.min(1,.28+q*.72))*(1-.35*q),r*Math.sin(b)];
    };
    const side=(p,w)=>[[p[0]-Math.sin(a)*w,p[1],p[2]+Math.cos(a)*w],[p[0]+Math.sin(a)*w,p[1],p[2]-Math.cos(a)*w]];
    const [p,q]=side(at(0),.007),[u,v]=side(at(.5),.005),end=at(1);
    out.face([p,q,u],dark,.02);out.face([u,q,v],[bark,dark,bark],.04);out.face([u,v,end],bark,.08);
    const autumn=R();
    for(let i=0;i<leaves;i++){
      const f=i===leaves-1?1:.16+.8*i/(leaves-1),[x,y,z]=at(f),flip=i%2?1:-1;
      const turn=a+bow*f+(i===leaves-1?0:flip*(.75+R()*.5)),len=.062+R()*.032,w=.02+R()*.009;
      const dx=Math.cos(turn),dz=Math.sin(turn),up=.018+R()*.045,old=smooth(.35,1,f)*smooth(.3,.9,autumn)*(.5+R()*.5);
      const c=[.078+.27*old,.118-.05*old,.024+.004*old],shade=c.map(n=>n*.42),light=c.map(n=>n*1.18);
      const base=[x,y,z],tip=[x+dx*len,y+up*.7,z+dz*len];
      // 葉片沿中肋微摺，兩半受光不同。
      out.face([base,tip,[x+dx*len*.48-dz*w,y+up,z+dz*len*.48+dx*w]],[shade,c,light],.1);
      out.face([base,[x+dx*len*.48+dz*w,y+up*.85,z+dz*len*.48-dx*w],tip],[shade,c,c],.1);
    }
  }
  return out.build();
}

// 冰河灘地最早開花的柳蘭。低矮成叢，灰綠披針葉，上端開四瓣紫紅花。
function fireweed(){
  const out=new Sprout(),R=rng(2718);
  for(let i=0;i<6;i++){
    const a=i*2.4,bx=.17*Math.cos(a)*(i?1:.1),bz=.17*Math.sin(a)*(i?1:.1),h=.62+R()*.38;
    const lx=bx*.9+R()*.08-.04,lz=bz*.9+R()*.08-.04;
    const at=t=>[bx+lx*t,h*t,bz+lz*t];
    const stem=[.13,.055,.035];
    const p=at(0),q=at(1);
    out.face([[p[0]-.015,0,p[2]],[p[0]+.015,0,p[2]],q],stem,[0,0,1]);
    for(let k=0;k<7;k++){
      const t=.14+k*.075,b=a+k*2.4,dx=Math.cos(b),dz=Math.sin(b),c=at(t),len=.17-.012*k;
      const leaf=[.105,.165,.068],dark=[.04,.07,.03];
      const tip=[c[0]+dx*len,c[1]+.075,c[2]+dz*len],half=[c[0]+dx*len*.45,c[1]+.06,c[2]+dz*len*.45];
      out.face([c,[half[0]-dz*.034,half[1],half[2]+dx*.034],tip],[dark,leaf,leaf],t);
      out.face([c,tip,[half[0]+dz*.034,half[1]-.008,half[2]-dx*.034]],[dark,leaf,leaf],t);
    }
    // 花朵緊貼花莖排成穗，越往頂端越小，遠看是一束，不是散開的小點。
    for(let k=0;k<6;k++){
      const c=at(.66+k*.066),b=a+k*2.1,near=.03-.003*k,ox=near*Math.cos(b),oz=near*Math.sin(b),full=.05-.004*k;
      const f=[c[0]+ox,c[1],c[2]+oz],fade=.75+R()*.5,petal=[.36*fade,.062*fade,.205*fade],inner=[.17,.018,.085];
      for(let j=0;j<4;j++){
        const e=j*1.571+k,sx=full*Math.cos(e),sz=full*Math.sin(e);
        out.face([f,[f[0]+sx-sz*.55,f[1]+.02,f[2]+sz+sx*.55],[f[0]+sx+sz*.55,f[1]+.026,f[2]+sz-sx*.55]],
          [inner,petal,petal],.95);
      }
    }
  }
  return out.build();
}

// 溪邊的羊鬍子草，細莖頂著白絮。
function cotton(){
  const out=new Sprout(),R=rng(515);
  for(let i=0;i<7;i++){
    const a=i*2.4,r=.05+.05*i,x=r*Math.cos(a),z=r*Math.sin(a),h=.66+R()*.34,b=.12*(R()-.3);
    const top=[x+b,h,z+b*.6],green=[.06,.075,.022],white=[.55,.56,.5],grey=[.29,.295,.25];
    out.face([[x-.013,0,z],[x+.013,0,z],top],[green,green,[.19,.18,.08]],[0,0,1]);
    // 莖腳各帶兩三片細葉，白絮才像長在草叢上。
    for(let j=0;j<3;j++){
      const e=a+j*2.1+R(),dx=Math.cos(e),dz=Math.sin(e),len=.16+R()*.1,rise=.34+R()*.26;
      out.face([[x-dz*.014,0,z+dx*.014],[x+dz*.014,0,z-dx*.014],[x+dx*len,rise,z+dz*len]],
        [[.03,.04,.013],[.03,.04,.013],[.15,.17,.05]],[0,0,.6]);
    }
    // 絨球上圓下垂，半徑參差，頂亮腰暗。高度方向另受植株縮放，先放大才不會被壓扁。
    const s=.03+R()*.01,tall=s*2.6,arms=6;
    const loop=(r,y,turn)=>Array.from({length:arms},(_,k)=>{
      const e=k*Math.PI*2/arms+i+turn,w=r*(.78+.44*R());
      return [top[0]+w*Math.cos(e),top[1]+y,top[2]+w*Math.sin(e)];
    });
    const upper=loop(s*.72,tall*.62,.5),lower=loop(s*1.1,-tall*.1,0);
    for(let k=0;k<arms;k++){
      const j=(k+1)%arms;
      out.face([upper[k],[top[0],top[1]+tall,top[2]],upper[j]],white,1);
      out.face([lower[k],upper[k],lower[j]],[grey,white,grey],1);
      out.face([lower[j],upper[k],upper[j]],[grey,white,white],1);
      out.face([lower[k],lower[j],[top[0]+.01,top[1]-tall*.8,top[2]]],[grey,grey,grey],1);
    }
  }
  return out.build();
}

// 墊狀植物。半球貼地，花點由材質畫上。
function cushion(){
  // 借用石塊網格的連接方式，頂點改排成幾個相連的圓鼓包，邊緣貼著地面收薄。
  const g=boulder(3301,3),p=g.attributes.position,tint=[],sway=[],d=new Vector3();
  for(let i=0;i<p.count;i++){
    d.fromBufferAttribute(p,i).normalize();
    const lobe=1+.13*Math.sin(d.x*5.1+1.3)*Math.cos(d.z*4.7)+.07*Math.sin(d.x*9.3-d.z*8.1)+.05*Math.cos(d.y*11+d.z*6);
    const y=d.y*.55*lobe;
    p.setXYZ(i,d.x*.55*lobe,Math.max(-.12,y*(.55+.12*Math.sin(d.x*7+d.z*9))),d.z*.52*lobe);
    const k=smooth(-.1,.25,y);
    tint.push(.021+.052*k,.027+.055*k,.012+.014*k);
    sway.push(-1);
  }
  g.computeVertexNormals();
  g.setAttribute('tint',new Float32BufferAttribute(tint,3));
  g.setAttribute('sway',new Float32BufferAttribute(sway,1));
  return g;
}

let kit;
const plants=()=>kit??={sedge:sedge(),willow:willow(),fireweed:fireweed(),cotton:cotton(),
  cushion:cushion(),pebbles:[grounded(boulder(77,1)),grounded(boulder(5021,1,true))]};
const segment=40;

export function plantTundra(land,a,b){
  const r=land.route,R=rng(40127+a),up=new Vector3(0,1,0),shapes=plants();
  const rocks=land.rocks.map(o=>({x:o.x,z:o.z,r:o.radius}));
  const clear=(x,z,size)=>!rocks.some(o=>(x-o.x)**2+(z-o.z)**2<(o.r*.53+size)**2);
  const pose=(x,z,sx,sy,sz,sink,lift=1)=>{
    const e=Math.max(.2,sx*.42),h=[floorY(r,x-e,z),floorY(r,x+e,z),floorY(r,x,z-e),floorY(r,x,z+e)];
    const dx=h[0]-h[1],dz=h[2]-h[3];
    // 凸起的坡脊兩側較低，以四周平均高度收低植株，外緣才不會離地。
    const y=Math.min(floorY(r,x,z),(h[0]+h[1])/2,(h[2]+h[3])/2);
    const n=new Vector3(dx,2*e/lift,dz).normalize();
    const q=new Quaternion().setFromUnitVectors(up,n)
      .multiply(new Quaternion().setFromAxisAngle(up,R()*6.28));
    return [new Matrix4().compose(new Vector3(x,y-sink,z),q,new Vector3(sx,sy,sz)),n.y];
  };
  const tone=(l,h)=>new Color(l+R()*(h-l),l+R()*(h-l),l+R()*(h-l));
  for(let start=a;start<b;start+=segment){
    const list={sedge:[],willow:[],fireweed:[],cotton:[],cushion:[]},stones=[[],[]];
    for(let i=0;i<1500;i++){
      const s=start+R()*segment,left=R()<.7;
      const d=.62+(left?14*R()**1.55:4.4*R()**1.2),u=(left?-1:1)*(r.width+d);
      const {offset}=streamAt(land.melt,s,u),damp=1-smooth(1,4.2,Math.abs(offset));
      const cover=tundra(s,u)+.55*damp-(d<1?.22:0);
      if(Math.abs(offset)<.62||cover<R()*.62+.04)continue;
      const x=-s,z=-r.bend(s)-u,pick=R();
      const kind=damp>.35&&pick<.3?'cotton':pick<.68?'sedge':pick<.86?'willow':pick<.945?'cushion':'fireweed';
      // 鋼索外側只留低矮的墊狀植物，湖面和浮冰的視線不會被葉尖擋住。
      if(!left&&d<1.4&&kind!=='cushion'&&kind!=='willow')continue;
      const size=kind==='cushion'?.2+R()*.36:kind==='willow'?.5+R()*.65:.5+R()*.5;
      if(d<.2+size*.72||!clear(x,z,size*.22))continue;
      const height=kind==='sedge'?.2+R()*.2:kind==='cotton'?.26+R()*.16:kind==='fireweed'?.22+R()*.14:size*(kind==='cushion'?.55:.8);
      // 湖側隆起的小丘上不長高草，葉尖留在上層鋼索以下。
      if(!left&&floorY(r,x,z)+height*1.2>r.level(s)+.6)continue;
      const [matrix,flat]=pose(x,z,size,height,size,kind==='cushion'?.01:kind==='willow'?.036:.018,kind==='cushion'?1:.45);
      if(flat<.72||matrix.elements[13]<floorY(r,x,z)-.1)continue;
      const hue=tone(.78,1.28);
      // 白絮只變明暗，三原色各自變動會染成粉紅或淡綠。
      if(kind==='cotton')hue.setScalar(.82+.36*(hue.g-.78));
      list[kind].push([matrix,hue]);
    }
    for(let i=0;i<760;i++){
      const s=start+R()*segment,left=R()<.62,size=.035+.13*R()**2.6;
      const d=.24+size+(left?6.2:3.2)*R()**1.7,u=(left?-1:1)*(r.width+d);
      if(Math.sin(s*.7+u)+Math.sin(s*.23-u*2.1)<R()*2.4-1.7)continue;
      const x=-s,z=-r.bend(s)-u;
      if(!clear(x,z,size*.4))continue;
      const [matrix]=pose(x,z,size*(1+R()*.5),size*(.6+R()*.3),size,size*.1);
      if(matrix.elements[13]<floorY(r,x,z)-.1)continue;
      const c=.075+R()**1.8*.24;
      stones[R()<.5?0:1].push([matrix,new Color(c*(1+R()*.14),c,c*(.86+R()*.16))]);
    }
    const center=start+segment/2,{plant,stone}=land.glacier.materials;
    for(const [kind,items] of Object.entries(list))land.glacier.scatter(shapes[kind],plant,items,66,center);
    stones.forEach((items,i)=>land.glacier.scatter(shapes.pebbles[i],stone,items,58,center));
  }
}
