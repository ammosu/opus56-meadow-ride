import * as T from 'three';
import {Props} from '../world/props.js';
import {rng, smooth} from '../core/noise.js';
import {material,shadow,waterMaterial} from './materials.js';
const V=(x,y,z)=>new T.Vector3(x,y,z), up=V(0,1,0);
const palette=new Map();
function color(hex){
  if(!palette.has(hex)) palette.set(hex,new T.Color(hex));
  return palette.get(hex);
}

// One indexed strip per surface. The tiny offsets on the paint prevent z fighting at low angles.
function strip(start,end,step,cols,point) {
  const pos=[],idx=[],tint=[];
  const count=Math.ceil((end-start)/step);
  for(let i=0;i<=count;i++){
    const s=start+(end-start)*i/count;
    for(let j=0;j<cols;j++){
      const [p,c]=point(s,j);
      pos.push(p.x,p.y,p.z); tint.push(c.r,c.g,c.b);
      const a=i*cols+j;
      if(i&&j)idx.push(a-cols-1,a-1,a,a-cols-1,a,a-cols);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const shapes={
  box:new T.BoxGeometry(), rock:new T.DodecahedronGeometry(.55,0),
  cloud:new T.IcosahedronGeometry(.58,1), cone:new T.ConeGeometry(.5,1,9),
  trunk:new T.CylinderGeometry(.36,.5,1,9), pole:new T.CylinderGeometry(.5,.5,1,8),
  tuft:new T.ConeGeometry(.5,1,4)
};
function leafFan(){
  const p=[],ix=[];
  for(let i=0;i<9;i++){
    const angle=i*2.399, x=Math.cos(angle),z=Math.sin(angle), n=p.length/3;
    const h=.34+i*.072,r=.32-.017*i;
    p.push(0,0,0,r*x-.063*z,h*.69,r*z+.063*x,r*x+.063*z,h*.69,r*z-.063*x,r*1.65*x,h,r*1.65*z);
    ix.push(n,n+1,n+2,n+1,n+3,n+2);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
shapes.fan=leafFan();
function fern(){
  const p=[],ix=[];
  for(let j=0;j<6;j++){
    const a=j*2.4, dx=Math.cos(a),dz=Math.sin(a);
    const point=(t,w=0)=>[dx*t*.58-w*dz,.62*t-.36*t*t+.09*Math.sin(t*3)+.05*j*t,dz*t*.58+w*dx];
    for(let i=0;i<8;i++){
      const t=.06+i*.105,n=p.length/3,w=.105*Math.sin(t*3.4);
      p.push(...point(t,-.012),...point(t,.012),...point(t+.15,0),...point(t+.115,w),...point(t+.115,-w));
      ix.push(n,n+1,n+2,n+3,n,n+2,n+4,n+2,n+1);
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
shapes.fern=fern();

export class Landscape {
  constructor(scene,pipeline,route){
    this.route=route;
    this.scene=scene;
    this.shadows=pipeline.landShadows;
    this.depth=shadow();
    this.leafDepth=shadow(true);
    this.mats={WATER:waterMaterial(route.river)};
    this.chunks=[];
    this.trees=[]; this.bushes=[];
    this.rand=rng(1229);
    this.batches=new Map();
    this.distant();
    this.flush();
    for(let start=-80;start<route.length+80;start+=80){
      this.chunk={start,objects:[]};
      this.chunks.push(this.chunk);
      this.surface(start,start+80);
      this.verge(start,start+80);
      this.flush();
    }
    const vegetation={world:{trees:this.trees},logs:[],shrubs:this.bushes,height:(x,z)=>route.height(x,z)};
    this.props=new Props(vegetation,pipeline,true);
    scene.add(this.props.group);
  }
  at(s,u,h=0){ const r=this.route;return V(-s,r.ground(s,u)+h,-r.bend(s)-u); }
  place(shape,kind,p,x,y,z,hex,rotation=0){
    const key=shape+':'+kind;
    if(!this.batches.has(key))this.batches.set(key,[]);
    const q=typeof rotation==='number'?new T.Quaternion().setFromAxisAngle(up,rotation):rotation;
    this.batches.get(key).push([new T.Matrix4().compose(p,q,V(x,y,z)),color(hex)]);
  }
  beam(a,b,d,c,shape='pole',kind='WOOD'){
    const delta=b.clone().sub(a), length=delta.length();
    this.place(shape,kind,a.clone().lerp(b,.5),d,length+.008,d,c,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  add(g,kind,items){
    const mat=this.mats[kind]??=material(kind);
    const m=items?new T.InstancedMesh(g,mat,items.length):new T.Mesh(g,mat);
    if(items)items.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)});
    this.scene.add(m);
    this.chunk?.objects.push(m);
    if(!['WATER','PAVEMENT','TOWER','FAR'].includes(kind)){
      const sh=m.clone(); sh.material=kind==='CROWN'?this.leafDepth:this.depth;
      this.shadows.add(sh);
      this.chunk?.objects.push(sh);
    }
  }
  flush(){
    for(const [key,list] of this.batches){
      const [shape,kind]=key.split(':');
      this.add(shapes[shape],kind,list);
    }
    this.batches.clear();
  }
  update(s,camera){
    this.props.update(camera);
    for(const {start,objects} of this.chunks){
      const d=Math.abs(start+40-s);
      for(const m of objects){
        const radius=m.geometry===shapes.fern?86:m.geometry===shapes.fan?130:520;
        m.visible=d<radius;
      }
    }
  }
  surface(a,b){
    const r=this.route, w=r.width, forest=r.forest;
    const section=(lo,hi,c,offset=.012,cols=2)=>this.add(strip(a,b,.8,cols,(s,i)=>{
      const edge=lo+(hi-lo)*i/(cols-1);
      const u=forest?edge*(1+.09*Math.sin(s*.89)+.054*Math.sin(s*2.3)):edge;
      return [this.at(s,u,offset),color(c)];
    }),'PAVEMENT');
    const cuts=[-130,-72,-43,-28,-20,-14,-10,-8,-6,-5,-4,-3,-2.5,-2,-1.5,-1,-.5,0,.5,1,1.5,2,2.5,3,4,5,6,7,8,10,12,15,18,23,32,50,80,130];
    this.add(strip(a,b,1,cuts.length,(s,i)=>{
      const u=cuts[i];
      const c=!forest&&u>5&&!r.river?0x78796f:forest?0x47512a:r.river?0x829239:0x69853b;
      return [this.at(s,u,-.08),color(c).clone().multiplyScalar(.84+.15*Math.sin(s*.46+i*1.22))];
    }),'ROCK');
    section(-w,w,forest?0x997451:r.river?0x626264:0x565856,.012,forest?10:3);
    if(forest){
      for(const side of [-1,1]) section(side*.54-.17,side*.54+.17,0xa58160,.038);
      return;
    }
    for(const side of [-1,1]) section(side*(w-.17),side*(w-.075),0xece6ce,.022);
    if(r.river)for(let s=a;s<b;s+=5)this.beam(this.at(s,0,.022),this.at(s+2,0,.022),.077,0xe8dcb8,'box','PAVEMENT');
    const edge=w+.3, rail=r.river?0x343c40:0x947651;
    const post=(s,y)=>V(-s,r.level(s)+y,-r.bend(s)-edge);
    for(let s=a;s<b;s+=2.5){
      this.beam(post(s,-.2),post(s,1.05),r.river?.068:.135,rail,r.river?'pole':'box');
      if(r.river)this.place('box','ROCK',post(s,.06),.23,.26,.24,0x9a968d);
      for(const y of (r.river?[.25,.49,.73,1.03]:[.46,.93]))
        this.beam(post(s,y),post(s+2.5,y),r.river?(y===1.03?.085:.032):.108,rail,r.river?'pole':'box');
      if(!r.river){
        this.beam(this.at(s,-w-.19,.47),this.at(s+2.5,-w-.19,.47),1.15,0x92918a,'box','MASONRY');
        this.place('box','WOOD',post(s,.89),.15,.095,.14,0xeec667);
      }
    }
  }
  verge(a,b){
    const r=this.route, R=this.rand, w=r.width;
    for(let s=a;s<b;s+=.27){
      for(const sign of [-1,1]){
        const u=sign*(w+.13+R()*(r.forest?4:2.9)), size=.13+R()*.68;
        this.place('fan','LEAF',this.at(s,u,-.1),size,size*(.6+R()*.8),size,R()>.4?0x708932:0x93a947,R()*6);
        if(r.forest || sign<0){
          const o=sign*(w+R()*1.3);
          this.place('fan','LEAF',this.at(s,o,-.1),.45,.23+R()*.3,.45,0x97ac43,R()*6);
        }
      }
      if(r.forest) {
        for(const side of [-1,1]){
          const edge=side*(w+.4+R()*4), m=.75+R()*.72;
          this.place('fern','LEAF',this.at(s,edge,-.09),m,m,m,R()>.45?0x699632:0x508228,R()*6);
        }
        const u=(R()-.5)*w*2;
        this.place('rock','ROCK',this.at(s,u,.045),.055+R()*.14,.028,.066,R()>.42?0x73583f:0xc39957,R()*6);
      }
    }
    for(let s=a;s<b;s+=2+R()*3){
      const u=(r.forest&&R()<.5?1:-1)*(w+1.8+R()*4.4);
      this.bushes.push([-s,-r.bend(s)-u,.45+R()*.74,R()*6,R()]);
    }
    if(r.forest){
      for(const sign of [-1,1]){
        for(let s=a;s<b;s+=1.7+R()*2.9){
          const u=sign*(w+1.1+R()*3.7);
          this.cedar(s,u,15+R()*11);
          this.cedar(s+1,sign*(7+R()*13),16+R()*16);
          this.cedar(s+1.5,sign*(21+R()*23),18+R()*12,true);
          this.place('rock','ROCK',this.at(s,u+.45),2.4,1.3,1.8,0x505936,R()*6);
          if(R()<.19) this.beam(this.at(s,u,.3),this.at(s+5,u+sign*2,.4),.47,0x674c34,'trunk','BARK');
        }
      }
    } else {
      for(let s=a;s<b;s+=5+R()*6) this.oak(s,-w-1.25-R()*2.6,6+R()*5);
      for(let s=a;s<b;s+=2.4+R()*2){
        if(r.river){
          this.oak(s,-12-R()*19,8+R()*6,true);
          this.place('fan','LEAF',this.at(s,w+3.4),1,1.6,1,0xb99852);
        } else {
          const u=w+8+R()*19;
          this.place('rock','ROCK',V(-s,.18,-r.bend(s)-u),2+R()*4,1+R()*3,2+R()*3,0x52595b,R()*6);
          this.oak(s,-10-R()*14,6+R()*8,true);
          this.place('cloud','CROWN',this.at(s,-w-2.2,1.8),3.1,2.1,2.8,0x64862a,R()*6);
        }
      }
    }
  }
  cedar(s,u,h,far=false){
    const R=this.rand,base=this.at(s,u,-.42), tip=base.clone().add(V(R()-.5,h,R()-.5));
    this.beam(base,tip,h*.033,0x624633,'trunk','BARK');
    for(let j=0;j<(far?1:3);j++){
      const y=h*(.51+j*.126);
      this.place('cone','CROWN',base.clone().add(V(0,y,0)),(6-j)*.89,far?15:6.7-j*.54,5-j,j===0?0x24432c:0x386434,R()*6);
    }
    if(far)return;
    for(let k=0;k<5;k++){
      const a=R()*6.28;
      this.beam(base.clone().add(V(0,1.85,0)),base.clone().add(V(Math.cos(a)*1.2,.4,Math.sin(a)*1.2)),.34,0x485328,'trunk','BARK');
      const b=base.clone().add(V(0,5+k*1.38,0)), end=b.clone().add(V(Math.cos(a)*2.8,1,Math.sin(a)*2.8));
      this.beam(b,end,.105,0x514131,'trunk','BARK');
      this.place('rock','CROWN',end,3,.94,2.8,0x3b6129,a);
    }
  }
  oak(s,u,h,far=false){
    if(!far){
      this.trees.push([-s,-this.route.bend(s)-u,h*.125,0,this.rand()]);
      return;
    }
    const R=this.rand,base=this.at(s,u,-.4),top=base.clone().add(V(.42,h*.52,-.62));
    this.beam(base,top,h*.078,0x594636,'trunk','BARK');
    for(let j=0;j<3;j++){
      const a=j*2.4, p=top.clone().add(V(Math.cos(a)*h*.32,h*(.14+R()*.29),Math.sin(a)*h*.37));
      this.place('cloud','CROWN',p,h*.52,h*.38,h*.56,[0x456e29,0x749036,0x315e23,0x698932][j%4],a);

    }
  }
  distant(){
    const r=this.route,R=this.rand;
    // 山脊由不同尺度的起伏疊成，越靠海的坡度越陡。
    for(const [base,side,scale] of [[100,-1,1],[420,-1,2],[r.river?420:70,1,r.river?1.5:2],[r.length+100,0,2]]){
      if(!r.forest&&!r.river&&side===1)continue;
      this.add(strip(-1000,3200,12,34,(s,i)=>{
        const u=base+i*16;
        const y=(r.forest?45:-15)+Math.pow(i/33,.74)*scale*(134+52*Math.cos(s/88)+23*Math.cos(s/33+i*.3)+R()*14);
        // 岬角在海面收尾，保留外海的水平線。
        const cape=r.id==='coast'?smooth(-235,120,s):1;
        const p=side?V(-s,y,-u*side):V(-u,(y+15)*cape-15,s);
        return [p,color(i>27?0x516756:0x475d35).clone().multiplyScalar(.69+R()*.55)];
      }),'FAR');
    }
    if(r.forest)return;
    const offshore=[1,4,7,10,12,13,14,15,16,18,22,26,32,48,80,160,360,720,1540,5000];
    this.add(strip(-220,2400,2,offshore.length,(s,i)=>{
      const u=offshore[i];
      const foam=1-smooth(12,26,u);
      return [V(-s,0,-u-r.bend(s)),new T.Color(foam,0,0)];
    }),'WATER');
    if(!r.river){
      for(let j=0;j<3;j++){
        const center=350+j*580;
        this.add(strip(-160,160,4,49,(x,i)=>{
          const u=i*6, ridge=1-smooth(0,157,Math.abs(x));
          const y=-8+ridge*(56+13*Math.sin(x/14)+R()*9+4*Math.cos(u*.41))*Math.sin(Math.PI*i/48);
          return [V(-center-x,y,-u-340-155*Math.sin(j*2.7)),color(y<3?0x797663:R()>.3?0x467332:0x638338)];
        }),'FAR');
      }
      return;
    }
    // 對岸與河堤城市，視距保留到第二座橋。
    this.add(strip(-500,2800,5,2,(s,i)=>[V(-s,i*8-1,-198-17*i+6*Math.sin(s*.034)),color(0x425a3e)]),'ROCK');
    for(let i=0;i<220;i++){
      const s=R()*2100, z=-224-R()*114, h=9+R()**2*58;
      this.place('box','TOWER',V(-s,h/2,z),12+R()*18,h,12+R()*16,[0x9c9990,0x918473,0x889192][i%3]);
    }
    for(const s of [405,1390]){
      for(let i=0;i<9;i++)this.place('box','TOWER',V(-s,10+i*16,-246),32-i*1.65,15,32-i*1.65,0x41605f);
      this.place('pole','TOWER',V(-s,158,-246),1,32,1,0x455053);
    }
    for(const start of [285,665,1200]){
      const x=-start;
      this.place('box','WOOD',V(x,11,-103),10,2,245,0xb9b0a0);
      for(let z=0;z<=220;z+=44)this.place('box','ROCK',V(x,4,-z),6,13,3,0xada999);
      for(const side of [-4,4]){
        const arch=t=>V(x+side,12+32*t*(1-t)*4,-16-t*176);
        for(let i=0;i<32;i++){
          this.beam(arch(i/32),arch((i+1)/32),1.62,0xd4bc94);
          if(i>0)this.beam(arch(i/32),V(x+side,11,-16-i*5.5),.19,0x69625d);
        }
      }
    }
  }
}
