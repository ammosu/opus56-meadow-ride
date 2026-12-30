import {BufferGeometry,Color,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import {rng,smooth} from '../core/noise.js';
import {floorY} from './ground.js';
import {rockShapes,chip} from './glacier-rocks.js';
import {lookoutClear,streamAt} from './glacier-layout.js';

// 沿節理剝落的板狀岩塊，從埋入土中的底圈到風化折邊。
export function ledge(){
  const pos=[],idx=[],R=rng(194),n=8;
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n+.21*R();
    const x=Math.cos(a)*(.49+.14*R()),z=Math.sin(a)*(.46+.1*R());
    const y=.28+.35*x-.16*z+.176*R();
    pos.push(.84*x,-.47,.76*z,x,.09*R()-.07,z,.96*x,y-.14,.92*z,.76*x,y,.73*z);
    const j=i*4,k=(i+1)%n*4;
    for(let m=0;m<3;m++)idx.push(j+m,j+m+1,k+m,k+m,j+m+1,k+m+1);
    idx.push(4*n,j,k,4*n+1,k+3,j+3);
  }
  pos.push(0,-.51,0,-.11,.45,.17);
  const mesh=new BufferGeometry();
  mesh.setAttribute('position',new Float32BufferAttribute(pos,3));
  mesh.setIndex(idx);
  const g=mesh.toNonIndexed();
  g.computeVertexNormals();
  return g;
}

// 深灰頁岩、鐵染的褐岩、淺色花崗岩混在同一道冰磧中。
const stone=[0x5c5e66,0x55585e,0x7c6f62,0x8d8272,0xa39e94,0x6b6a6c,0x77604f].map(c=>new Color(c));

// 大型漂礫先就位，碎石填在空隙。石頭可部分嵌進岩盤，但各自的中心要錯開。
export function moraine(land,a,b){
  const R=rng(5718+a),r=land.route;
  const upAxis=new Vector3(0,1,0);
  const taken=land.rocks=land.rocks?.filter(o=>-o.x>a-26)??[];
  const sites=[],fans=[],scree=[],batches=[[],[],[]];
  const put=(list,p,x,y,z,color,q)=>list.push([new Matrix4().compose(p,q,new Vector3(x,y,z)),color]);
  for(let i=0;i<302;i++){
    const s=a+R()*(b-a),sign=R()<.56?-1:1;
    const d=R()**2*18,full=(.09+d*(.18+R()*.45))*(sign>0?.48:1);
    // 最大的幾塊收在六公尺上下，陡坡下緣才不會懸出一大片石底。
    const w=full>5?5+.3*(full-5):full;
    const u=sign*(r.width+.4+d);
    sites.push({s,u,w});
  }
  sites.sort((a,b)=>b.w-a.w);
  const forms=rockShapes(Math.round(a/80));
  // 各款石塊側緣與底面的頂點，連同法線，供量測懸空高度。
  const undersides=forms.map(({mid})=>{
    const {position:q,normal:m}=mid.attributes,list=new Map();
    for(let i=0;i<q.count;i++){
      if(m.getY(i)>.45)continue;
      const row=[q.getX(i),q.getY(i),q.getZ(i),m.getX(i),m.getY(i),m.getZ(i)];
      list.set(row.map(v=>v.toFixed(2)).join(),row);
    }
    return [...list.values()];
  });
  const hanging=(list,p,turn,width,height,w)=>{
    const n=new Vector3(),q=new Vector3();
    let most=0;
    for(const [x,y,z,nx,ny,nz] of list){
      if(n.set(nx/width,ny/height,nz/w).normalize().applyQuaternion(turn).y>-.08)continue;
      // 量測點比中級網格外推半成，近級網格的邊角才不會恰好探出崖緣。
      q.set(x*width*1.05,y*height,z*w*1.05).applyQuaternion(turn).add(p);
      most=Math.max(most,q.y-floorY(r,q.x,q.z));
    }
    return most;
  };
  for(const {s,u,w} of sites){
    const p=land.at(s,u),radius=w*.94;
    if(u>0){
      const m=4*Math.round(s/4);
      if(Math.hypot(s-m,-p.z-r.bend(m)-r.width-.37)<radius+.17)continue;
      if(u<r.width+.37+radius+.15)continue;
    }
    if(taken.some(o=>(p.x-o.x)**2+(p.z-o.z)**2<((radius+o.radius)*.56+.035)**2))continue;
    if(!lookoutClear(r,s,u,radius))continue;
    // 溪溝留出水道，大石退到兩岸。
    if(Math.abs(streamAt(land.melt,s,u).offset)<radius+.45)continue;
    const h=w*(.49+R()*.65),width=w*(.92+R()*.39);
    const color=stone[Math.floor((R()<.46?0:3)+R()*3.99)],yaw=R()*6.28;
    const span=.38*w;
    const dx=floorY(r,p.x-span,p.z)-floorY(r,p.x+span,p.z);
    const dz=floorY(r,p.x,p.z-span)-floorY(r,p.x,p.z+span);
    const steep=smooth(.25,1.4,Math.hypot(dx,dz)/(2*span));
    const slab=w>1.2&&yaw<2.43+steep;
    const height=h*(slab?.84:1),batch=slab?2:yaw*5%1<.5?0:1;
    // 讓大石的底面順著局部坡度，陡坡的下緣也能留在岩層內。
    const normal=new Vector3(dx,2.38*span,dz).normalize();
    const orient=new Quaternion().setFromUnitVectors(upAxis,normal);
    const angle=new Quaternion().setFromAxisAngle(upAxis,slab?.53*(yaw-1.5):yaw);
    const burial=(.145+(.27+.05*smooth(1.2,2.6,w))*steep)/Math.max(.57,normal.y);
    p.y=floorY(r,p.x,p.z)-height*burial;
    orient.multiply(angle);
    // 凹坡或坡折處，石底外緣可能離地。沿底圈找最大的縫隙，再把石塊往下坐實。
    if(w>.5){
      const above=(x,y,z)=>{
        const q=new Vector3(x*width,y*height,z*w).applyQuaternion(orient).add(p);
        return q.y-floorY(r,q.x,q.z);
      };
      const ring=Array.from({length:8},(_,k)=>[Math.cos(k*.785),Math.sin(k*.785)]);
      // 騎士從下方仰望陡坡，看得到石底，量測圈再往外、往上移一些。
      const rim=.43+.05*steep,level=-.2+.2*steep;
      const gap=Math.max(0,...ring.map(([x,z])=>above(rim*x,level,rim*z)));
      // 石頂沿下坡側至少露出兩成高度，不沒入凹坡。
      const crown=Math.max(above(0,.42,0),...ring.map(([x,z])=>above(.24*x,.4,.24*z)));
      let sink=Math.max(0,Math.min(gap,crown-(.26-.1*steep)*height));
      // 湖岸折坡太陡時，石頭只有一角能著地，這種位置留空。
      if(gap-sink>(w>2.2?.06:.22)*height)continue;
      // 大塊再用實際頂點量朝下的石面。離地太高時，從路上看就像掛在坡上。
      if(w>1.1){
        const excess=hanging(undersides[batch],p,orient,width,height,w)-sink-Math.min(.2+.2*w,.55);
        // 先往坡裡再坐深一點，石頂至少留三成高度，坐不下去才留空。
        if(excess>0){
          if(excess>crown-sink-.3*height)continue;
          sink+=excess;
        }
      }
      if(crown-sink<.12*height)continue;
      p.y-=sink;
    }
    // 接地線在石塊中的高度記在紅色的整數位，四十分之一為一階。材質據此畫石腳的積土與暗部。
    const seat=Math.min(.45,Math.max(0,(floorY(r,p.x,p.z)-p.y)*normal.y/height)),tint=color.clone();
    tint.r+=Math.round(seat*40);
    put(batches[batch],p,width,height,w,tint,orient);
    taken.push({x:p.x,z:p.z,radius,color});
    if(u<0&&w>1.2&&w<5.6&&s>a+3&&s<b-3)fans.push({s,u,w,color});
  }
  // 崩落的碎片在坡腳聚成扇形，離母岩越遠越細。預留平直路肩。
  const chips=[];
  for(const {s,u,w,color} of fans){
    const foot=Math.max(-u-w*.73-r.width-.65,0);
    const count=6+Math.floor(R()*12);
    for(let i=0;i<count;i++){
      const t=R(),across=-r.width-.65-foot*(1-t);
      const m=s+(2*R()-1)*(.64+t*1.91);
      const p=land.at(m,across),size=(.1+R()*.34)*(1-.62*t);
      const radius=size*.65;
      if(taken.some(o=>(p.x-o.x)**2+(p.z-o.z)**2<(.57*o.radius+radius)**2))continue;
      if(chips.some(o=>(p.x-o.x)**2+(p.z-o.z)**2<(o.radius+radius)**2))continue;
      p.y=floorY(r,p.x,p.z)-size*.061;
      const height=size*(.35+R()*.44),tone=R()<.7?color:stone[1];
      put(scree,p,size*1.18,height,size,tone,new Quaternion().setFromAxisAngle(upAxis,R()*6.28));
      chips.push({x:p.x,z:p.z,radius});
    }
  }
  // 最後從湖岸的實際交線往外找淺灘。避開分段邊界，保留原有路旁石群。
  const water=land.mats.WATER.uniforms.tShore.value.image.data;
  const shelf=rng(7317+a),shelves=[];
  for(let i=0;i<32;i++){
    const s=a+9+Math.round(shelf()*(b-a-18));
    if(Math.sin(s*.069)+.62*Math.sin(s*.172)<-.31)continue;
    const w=3.1+shelf()*6.1;
    const z=36-water[128+s]/2.5-shelf()*3.1;
    if(-z-r.bend(s)+w>29)continue;
    const radius=w*.89;
    const close=o=>(s+o.x)**2+(z-o.z)**2<((radius+o.radius)*.61)**2;
    if(taken.some(close)||shelves.some(close))continue;
    const y=floorY(r,-s,z);
    if(y<-.27*w||y>.22*w)continue;
    const p=new Vector3(-s,y+.12*w,z);
    const h=w*(.83+shelf()*.86),tone=stone[shelf()<.45?1:2],yaw=shelf()-.5;
    // 陡岸上的平放大石會有一側凌空，先往下坐，仍不夠就換地方。
    const drop=Math.max(...Array.from({length:8},(_,k)=>
      p.y-.2*h-floorY(r,p.x+.4*w*Math.cos(k*.785),p.z+.4*w*Math.sin(k*.785))));
    if(drop>.42*h)continue;
    p.y-=Math.min(Math.max(0,drop),.24*h);
    const turn=new Quaternion().setFromAxisAngle(upAxis,yaw);
    if(hanging(undersides[2],p,turn,w*1.31,h,w)>.3+.24*w)continue;
    put(batches[2],p,w*1.31,h,w,tone,turn);
    shelves.push({x:p.x,z:p.z,radius});
  }
  // 一公尺以上的漂礫才需要近級的細切面，其餘用中級網格。
  const large=([m])=>Math.hypot(m.elements[8],m.elements[9],m.elements[10])>1;
  forms.forEach(({near,mid,far},i)=>{
    land.glacier.pair([[land.glacier.light?mid:near,batches[i].filter(large)],[mid,batches[i].filter(item=>!large(item))]],far);
  });
  land.glacier.stones(chip,'MORAINE',scree);
}
