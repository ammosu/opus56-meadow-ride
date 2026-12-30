import {Color,Matrix4,Quaternion,Vector3,Float32BufferAttribute} from 'three';
import {fbm,rng,smooth} from '../core/noise.js';
import {floorY,groundCuts} from './ground.js';
import {creeper,trumpet,pandanus,silvergrass,plume,scaevola,swordfern,lily,sprays,foxtail,screwfruit,nestfern,crag,copse,Kit} from './coast-shapes.js';
import {coastSurf} from './coast-surf.js';
import {seaStacks,fishingBoats} from './coast-stacks.js';
import {weepStep,weepStart,weepHeight} from './coast-materials.js';

const up=new Vector3(0,1,0);
export const plants={creeper:creeper(),trumpet:trumpet(),pandanus:pandanus(),
  silvergrass:silvergrass(),plume:plume(),scaevola:scaevola(),sword:swordfern(),
  lily:lily(),lilybell:lily(true),screwfruit:screwfruit(),nest:nestfern()};
const verge=foxtail(),vergeShade=foxtail(true),rock=crag(),woods=copse();
// 草海桐貼坡低矮，影子落在自己的葉叢下，不另外投影。
const outlines={pandanus:pandanus(true),silvergrass:silvergrass(true)};
// 以路段中點計的顯示距離。貼地的小葉和螺栓在遠處不到一個像素，提早收起。
const reach={creeper:92,sword:92,trumpet:72,plume:125,scaevola:118,lily:78,lilybell:88,screwfruit:62,nest:93};

// 地被不投影；較高的植栽換成粗略輪廓，葉隙的光斑仍保留。
function detail(land,g,kind,list,{range,outline}={}){
  const objects=land.chunk.objects,first=objects.length;
  land.add(g,kind,list);
  const [mesh,shade]=objects.slice(first);
  if(range)for(const m of [mesh,shade])m.userData.reach=range;
  if(outline){shade.geometry=outline;return}
  land.shadows.remove(shade);
  objects.splice(first+1,1);
  land.detailShadows.splice(land.detailShadows.indexOf(shade),1);
}
export function trimCoast(chunks,s){
  for(const {start,objects} of chunks)for(const m of objects){
    if(m.userData.reach&&Math.abs(start+40-s)>m.userData.reach)m.visible=m.userData.inRange=false;
  }
}

// 每段路自行播種，不消耗 land.rand，原有的樹木與礁石維持原位。
export function dressCoast(land,start){
  const r=land.route,w=r.width,end=start+80,items=new Map(),R=rng(70211+start*13);
  lanes(land,start);
  function put(kind,p,x,y,z,hex,yaw,normal){
    const q=new Quaternion().setFromAxisAngle(up,yaw);
    if(normal)q.premultiply(new Quaternion().setFromUnitVectors(up,normal));
    if(!items.has(kind))items.set(kind,[]);
    items.get(kind).push([new Matrix4().compose(p,q,new Vector3(x,y,z)),new Color(hex)]);
  }
  const at=(s,u)=>{
    const p=new Vector3(-s,0,-r.bend(s)-u);
    p.y=floorY(r,p.x,p.z);
    return p;
  };
  const slope=(p,span)=>{
    const h=(dx,dz)=>floorY(r,p.x+dx,p.z+dz);
    return new Vector3(h(-span,0)-h(span,0),2*span,h(0,-span)-h(0,span)).normalize();
  };
  const cover=(s,k)=>fbm(s*.043,k,3,619);

  // 由路側往外走，第一處降到浪頂高度的位置就是漂流物堆積的地方。
  const tideline=s=>{
    for(let u=w+4;u<w+20;u+=.5)if(at(s,u).y<.62)return u;
    return 0;
  };
  // 貼地的馬鞍藤成片蔓延，片與片之間露出砂礫。
  for(let s=start;s<end;s+=.55+R()*.75){
    if(cover(s,3)+R()*.34<.06)continue;
    // 走莖最長約 1.2 倍尺寸。靠近漆線的叢較小，莖尖仍留在白線之外。
    const u=w+.5+R()**1.4*2.8,p=at(s,u),n=slope(p,.35),size=Math.min(.62+R()*.5,(u-w-.06)/1.2);
    p.y+=.012;
    put('creeper',p,size,size,size,R()<.36?0x6d8b2f:0x4c7428,R()*6.28,n);
    if(R()<.42)for(let j=0;j<2;j++){
      const f=at(s+(R()-.5)*.7,u+(R()-.5)*.6),d=.062+R()*.03;
      f.y+=.045;
      put('trumpet',f,d,d,d,0xc277b4,R()*6.28,n);
    }
  }
  // 欄杆外的矮草。葉尖低於下橫木，坐姿視線仍直接看到海。
  for(let s=start;s<end;s+=.15+R()*.17){
    const near=R()<.42,u=w+(near?.12+R()*.5:.5+R()*2.6);
    const tuft=.26+R()*.34,h=(near?.09:.13)+R()*.16;
    if(cover(s,near?9:14)+R()*.5<.02)continue;
    const p=at(s,u);
    land.place('grass','LEAF',p,tuft,h/.8,tuft,R()<.5?0xa59a4e:R()<.6?0x7f8b36:0xc0ab66,R()*6.28);
  }
  for(let s=start;s<end;s+=.7+R()*1.5){
    const u=w+.2+R()**1.7*2.4,p=at(s,u),d=.04+R()**3*.17;
    p.y+=d*.08;
    land.place('scree','REEF',p,d*1.2,d*.85,d,R()<.6?0x5f5d56:0x726c5f,R()*6.28);
  }
  // 颱風後沖上岸的漂流木卡在高潮線，擱在卵石間，靠路側留給草坡。
  for(let s=start+R()*12;s<end&&s<1440;s+=9+R()*21){
    const line=tideline(s);
    if(line<w+5)continue;
    const a=at(s,line-.2-R()*.8),length=2.8+R()*3.9,turn=(R()-.5)*1.1;
    const b=at(s+Math.cos(turn)*length,line-.1+Math.sin(turn)*length*.7);
    const d=.24+R()*.26;
    a.y+=d*.42;b.y=Math.max(b.y,.12)+d*.36;
    // 併入枝條批次，與樹枝共用一次繪製和 185 公尺的顯示範圍。
    // 樹幹略彎、往梢端收細，根端留幾段磨短的斷根。變化量由里程推出，其他植栽不移位。
    const tone=R()<.5?0xa89d8b:0x8c8170,vary=k=>{const h=Math.sin(s*12.9+k*78.2)*43758.5;return h-Math.floor(h)};
    const trunk=b.clone().sub(a),side=new Vector3(-trunk.z,0,trunk.x).normalize();
    const bow=a.clone().lerp(b,.46).addScaledVector(side,(vary(1)-.5)*length*.16);
    bow.y=Math.max(bow.y,floorY(r,bow.x,bow.z)+d*.36);
    land.beam(a,bow,d,tone,'branch','BARK');
    land.beam(bow,b,d*.74,tone,'branch','BARK');
    trunk.normalize();
    for(let k=0;k<4;k++){
      const turnBy=k*1.57+vary(k+2)*1.1,out=side.clone().multiplyScalar(Math.cos(turnBy)).add(new Vector3(0,Math.sin(turnBy),0));
      const stub=a.clone().addScaledVector(out,d*(1+.9*vary(k+7))).addScaledVector(trunk,-d*(.5+.8*vary(k+12)));
      land.beam(a.clone().addScaledVector(trunk,d*.3),stub,d*(.3+.16*vary(k+17)),tone,'branch','BARK');
    }
    if(R()<.6){
      const root=a.clone().lerp(b,.72+R()*.15),tip=root.clone().add(new Vector3((R()-.5)*.9,.35+R()*.4,(R()-.5)*.9));
      land.beam(root,tip,d*.5,0x9a8f7e,'branch','BARK');
    }
  }
  for(let s=start;s<end&&s<1440;s+=.55+R()*.9){
    const line=tideline(s);
    if(line<w+5)continue;
    const p=at(s,line-1.6+R()*2.4),d=.16+R()**2.4*.62;
    p.y+=d*.14;
    land.place('scree','REEF',p,d*1.25,d*.72,d,[0x5d5c59,0x736d64,0x4a4c4e][R()*3|0],R()*6.28);
  }
  // 較高的植栽只種在低於路面的坡上，頂端不越過路面三十公分。
  const crest=(s,p)=>r.level(s)+.3-p.y;
  for(let s=start;s<end;s+=1.4+R()*2.2){
    if(s>1440)break;
    const p=at(s,w+2.3+R()*4.6),room=crest(s,p)-.22;
    if(room<.3||p.y<1.1)continue;
    const width=.8+R()*.75,h=Math.min(room,.42+R()*.45);
    p.y-=.05;
    put('scaevola',p,width*1.35,h/.52,width*1.35,R()<.5?0x466b2c:0x5c7a33,R()*6.28,slope(p,.4).lerp(up,.45).normalize());
  }
  for(let s=start+R()*7;s<end;s+=5+R()*9){
    if(s>1440)break;
    screwpine(at(s,w+3.9+R()*3.4),s,true);
  }
  for(let s=start;s<end;s+=1.6+R()*3.1){
    if(s>1440||cover(s,21)<-.12)continue;
    const p=at(s,w+3+R()*5),room=crest(s,p);
    if(room<.7||p.y<1.6)continue;
    reed(p,Math.min(1.55,room/1.32));
  }
  // 坡面上的蔓生地被，遮住擋牆與樹根之間的裸土，樹蔭最深處留空。
  for(let s=start;s<end;s+=.3+R()*.5){
    // 牆後一公尺多就升起四公尺，之後轉緩。路上只看得到這段陡面，地被集中在這裡。
    const u=-w-1.2-R()**1.6*1.9;
    if(cover(s,u*.3+40)+R()*.36<-.08)continue;
    if(R()<.2){
      // 陰濕處夾著腎蕨，靠牆的一排葉尖探過壓頂。
      const size=.5+R()*.42,p=at(s,Math.min(-w-.62-size,Math.max(u,-w-3.1)));
      p.y-=.05;
      put('sword',p,size,size*(.8+R()*.35),size,R()<.5?0x5b7d2f:0x476a2b,R()*6.28,slope(p,.4).lerp(up,.5).normalize());
    }
    const size=.5+R()*.38,p=at(s,Math.min(u,-w-1.02-size*.3));
    p.y+=.02;
    put('creeper',p,size,size*1.5,size,R()<.5?0x3f6429:0x557336,R()*6.28,slope(p,.4));
  }
  // 集水井與槽邊常年潮濕，蕨叢貼著水泥邊生長。
  for(let s=30;s<r.length;s+=120)if(s>=start&&s<end)for(let j=0;j<11;j++){
    const side=j%2?1:-1,u=-w-1.25-R()*4.6,p=at(s+side*(.62+R()*.4),u),size=.42+R()*.34;
    p.y-=.04;
    put('sword',p,size,size*(.9+R()*.4),size,R()<.5?0x5b7d2f:0x47702b,R()*6.28);
  }
  // 牆後的芒草成叢，花穗讓樹蔭與亮坡之間有淺色層次。
  for(let s=start;s<end;s+=1.1+R()*2.6){
    if(cover(s,33)+R()*.2<-.02)continue;
    reed(at(s,-w-1.35-R()*2.2),.75+R()*.62);
  }
  for(let s=start+R()*20;s<end;s+=19+R()*24)screwpine(at(s,-w-1.9-R()*1.1),s,false);
  // 外側坡肩的矮草。這裡只有地形網格時，稜線看起來像摺紙。越靠近浪濺帶越稀疏。
  const E=rng(3301+start*11);
  for(let s=start;s<end&&s<1436;s+=.24+E()*.4){
    const p=at(s,w+2.7+E()*8.4),room=r.level(s)+.12-p.y;
    if(p.y<.82+E()*.5||room<.16||cover(s,27)+E()*.7<.02)continue;
    const tuft=.34+E()*.4,h=Math.min(room,.16+E()*.22);
    p.y-=.02;
    land.place('grass','LEAF',p,tuft,h/.8,tuft,E()<.45?0x9c9449:E()<.6?0x6f7f35:0xb8a65f,E()*6.28);
  }
  // 地形網格凸起的脊線襯著海面，剪影最明顯，沿脊補一排較密的草。
  for(let s=start+.3;s<end&&s<1436;s+=.42)for(let u=w+3;u<w+9;u+=.55){
    const v=u+(E()-.5)*.5,t=s+(E()-.5)*.4,p=at(t,v),lift=2*p.y-at(t,v-1.3).y-at(t,v+1.3).y;
    const along=2*p.y-at(t-1.5,v).y-at(t+1.5,v).y,room=r.level(t)+.12-p.y;
    if(Math.max(lift,along)<.42||p.y<.9||room<.2||t<start||t>end)continue;
    const tuft=.36+E()*.38,h=Math.min(room,.2+E()*.24);
    p.y-=.03;
    land.place('grass','LEAF',p,tuft,h/.8,tuft,E()<.4?0x8d8c43:E()<.6?0x66782f:0xb0a05a,E()*6.28);
  }
  // 牆後陡面的裸露處長陰性矮草，讓樹蔭裡的坡面有起伏。
  const B=rng(6421+start*17);
  for(let s=start+B()*1.5;s<end;s+=.7+B()*1.5){
    const v=-w-1.25-B()**1.4*.95,many=2+Math.floor(B()*4);
    const lay=(p,lean)=>new Quaternion().setFromUnitVectors(up,slope(p,.3).lerp(up,lean).normalize())
      .multiply(new Quaternion().setFromAxisAngle(up,B()*6.28));
    for(let j=0;j<many;j++){
      const p=at(s+(B()-.5)*1.7,Math.min(-w-1.35,v+(B()-.5)*.9)),tuft=.3+B()*.3,h=.14+B()*.17;
      p.y-=.02;
      land.place('grass','LEAF',p,tuft,h/.8,tuft,B()<.5?0x5d7a30:B()<.6?0x7c8b3c:0x48652a,lay(p,.4));
    }
  }
  // 台灣百合三五成群，山側探出壓頂後方，海側只種在坡面較低處。另用亂數，前面的植栽不移位。
  const L=rng(9127+start*7);
  for(let s=start+L()*9;s<end;s+=8+L()*17){
    const sea=L()<.5&&s<1430,many=2+Math.floor(L()*4);
    for(let j=0;j<many;j++){
      const t=s+(L()-.5)*2.6,p=at(t,sea?w+1.5+L()*2.4:-w-1.5-L()*1.5);
      const h=sea?Math.min(1,(crest(t,p)+.35)/1.05):.85+L()*.35;
      if(t<start||t>end||h<.5||p.y<1.2)continue;
      p.y-=.02;
      const yaw=L()*6.28;
      put('lily',p,h,h,h,0x5f8237,yaw);
      put('lilybell',p,h,h,h,0xf3efe2,yaw);
    }
  }

  function reed(p,h){
    const width=h*(.8+R()*.35),yaw=R()*6.28;
    p.y-=.03;
    put('silvergrass',p,width,h,width,R()<.55?0x8b9a45:0x6f8a38,yaw);
    if(R()<.5)put('plume',p,width,h,width,R()<.5?0xcfc3a4:0xbfae96,yaw);
  }
  function screwpine(p,s,sea){
    const room=sea?crest(s,p):3.1;
    if(p.y<1||room<1.15)return;
    const heads=2+Math.floor(R()*2.6),tall=Math.min(room-.75,1.1+R()*1.1),trunk=p.clone();
    trunk.y+=Math.max(.32,tall*.45);
    // 支持根從莖的下半部斜插入土，根尖各自取樣地面。
    for(let i=0;i<5;i++){
      const a=i*1.257+R()*.5,d=.2+R()*.24;
      const foot=new Vector3(p.x+Math.cos(a)*d,0,p.z+Math.sin(a)*d);
      foot.y=floorY(r,foot.x,foot.z)-.08;
      const top=p.clone().lerp(trunk,.45+R()*.45);
      if(top.y>foot.y+.1)land.beam(foot,top,.055,0x7c6b52,'branch','BARK');
    }
    const root=p.clone();root.y-=.12;
    land.beam(root,trunk,.17,0x77664e,'branch','BARK');
    for(let i=0;i<heads;i++){
      const a=i*2.4+R(),d=i?.35+R()*.4:.08;
      const head=new Vector3(p.x+Math.cos(a)*d,p.y+tall*(i?.72+R()*.2:1),p.z+Math.sin(a)*d);
      land.beam(trunk,head,.115,0x7b6c55,'branch','BARK');
      const size=.72+R()*.3;
      put('pandanus',head,size,size,size,R()<.5?0x5d8340:0x72924a,R()*6.28);
      // 果實垂在葉叢下，熟度不同，由青綠轉橙。
      if(R()<.3)put('screwfruit',head.clone().add(new Vector3(Math.cos(a)*.17,-.15,Math.sin(a)*.17)),
        .2,.2,.2,[0xb0662c,0x9c7a34,0x7d8238][Math.floor(a*5)%3],a);
    }
  }
  // 藤葉由壓頂下緣攀下，貼著石面，最突出處仍收在牆前八公分內。
  for(let s=start+R()*5;s<end;s+=3+R()*11){
    const n=normal(r,s).negate(),strands=3+Math.floor(R()*7);
    for(let j=0;j<strands;j++){
      const t=s+(R()-.5)*2.2,h=.88+wallCut(t)-R()**1.4*.62;
      if(h<.2||t<start||t>end)continue;
      const p=new Vector3(-t,r.level(t)+h,-r.bend(t)+w+.352),size=.34+R()*.26;
      put('creeper',p,size,size*.62,size,R()<.45?0x3f6029:0x587633,R()*6.28,n);
    }
  }
  // 落葉多積在牆腳的淺溝，被風帶上路肩的只有少數。
  for(let s=start;s<end;s+=.16+R()*.7){
    const drift=R()<.84,u=drift?-w-.09-R()*.25:-w+R()**2*.9;
    const p=new Vector3(-s,r.level(s)+(drift?.006:.022),-r.bend(s)-u),d=.05+R()*.075;
    land.place('leaf','BARK',p,d,.02,d*(.4+R()*.3),[0x8a6236,0x6b4a2b,0xa8843f,0x7b7a3c][R()*4|0],R()*6.28);
  }
  // 山側較大的寬葉叢只有兩段折面，近看像折紙，換成山蘇。小株維持原樣。
  const fans=land.batches.get('fan:LEAF');
  if(fans){
    const small=[];
    for(const entry of fans){
      const e=entry[0].elements,size=Math.hypot(e[0],e[1],e[2]),u=-e[14]-r.bend(-e[12]);
      if(u>0||size<.42){small.push(entry);continue}
      const tall=Math.hypot(e[4],e[5],e[6]),pick=Math.abs(e[12]*7.31+e[14]*3.7)%1;
      // 葉長約為尺寸的 0.95 倍，靠牆的往坡上退，葉尖最多探到壓頂。
      const at=Math.min(u,-w-.7-size*.8);
      e[14]=-r.bend(-e[12])-at;
      e[13]=floorY(r,e[12],e[14])-.02;
      const m=entry[0].clone().scale(new Vector3(1.1,size*1.1/tall,1.1));
      if(!items.has('nest'))items.set('nest',[]);
      items.get('nest').push([m,new Color(pick<.5?0x60802f:pick<.8?0x778f39:0x4b6c2b)]);
    }
    land.batches.set('fan:LEAF',small);
  }
  for(const [kind,list] of items)detail(land,plants[kind],'FERN',list,{range:reach[kind],outline:outlines[kind]});
  // 共用草叢的穗是單片菱形，近看像浮在空中。位置與尺寸沿用，只換成海岸自己的草形。
  const tufts=land.batches.get('reeds:LEAF');
  if(tufts){
    land.batches.delete('reeds:LEAF');
    // 葉尖離草心約 0.88 倍尺寸。太靠近漆線的往外移，根部重新貼地。
    for(const [m] of tufts){
      const e=m.elements,size=Math.hypot(e[0],e[1],e[2]),u=-e[14]-r.bend(-e[12]);
      const clear=w+.1+size*.88;
      if(u>=clear)continue;
      e[14]-=clear-u;
      e[13]=floorY(r,e[12],e[14])-.11*Math.min(1,size/.5);
    }
    detail(land,verge,'LEAF',tufts,{range:93,outline:vergeShade});
  }
  // 近岸礁石沿用位置、大小與浪花座標，只換成節理切出的外形。
  const rocks=land.batches.get('skerry:REEF');
  if(rocks){
    land.batches.delete('skerry:REEF');
    land.add(rock,'REEF',rocks);
  }
  hardware(land,start);
  hillside(land,start);
  for(let s=30;s<r.length;s+=120)if(s>=start&&s<end)chute(land,s);
  seaStacks(land,start);
  fishingBoats(land,start,detail);
  if(start===r.length)coastSurf(land);
}

// 中景山坡的樹冠。山脊原本是一刀切的直線，樹冠成群跨過稜線，林間留出芒草坡。
function hillside(land,start){
  const r=land.route,R=rng(5113+start*3),list=[];
  for(let i=0;i<54;i++){
    const s=start+R()*80,u=-34-R()**.8*84;
    if(fbm(s*.021,u*.027,2,907)+.3*(R()-.5)<-.04)continue;
    const w=3.1+R()**1.6*4.2,h=w*(.62+R()*.34),p=new Vector3(-s,0,-r.bend(s)-u);
    p.y=floorY(r,p.x,p.z)+.05*h;
    list.push([new Matrix4().compose(p,new Quaternion().setFromAxisAngle(up,R()*6.28),new Vector3(w,h,w)),
      new Color([0x46622a,0x39552a,0x5a7434,0x4c5f2c][R()*4|0]).multiplyScalar(.86+R()*.28)]);
  }
  if(list.length)detail(land,woods,'CROWN',list);
}

// 燈塔岬角的低灌木。沿用原本的位置與大小，外層覆上小葉簇。
const foliage=sprays();
export function capeThicket(land){
  const key='scrub:CROWN',list=land.batches.get(key);
  if(!list)throw new Error('找不到燈塔灌叢');
  // 核心只剩葉縫間的暗處，壓深即可，沿用樹冠的著色器。
  land.batches.set(key,list.map(([m,c])=>[m,c.clone().multiplyScalar(.42)]));
  // 葉尖在材質裡會提亮，底色先壓深，才與岬角同一個綠。
  detail(land,foliage,'FERN',list.map(([m,c])=>[m,new Color(c.r*.82,c.g*.7,c.b*.66)]),{range:130});
  // 灌叢之間的草坡：迎風矮草成片，坡緣較稀，根部各自貼地。
  const r=land.route,R=rng(9341),turf=[];
  for(let i=0;i<460;i++){
    const s=1447+R()**1.5*62,u=r.width+3.4+R()*20;
    const p=land.at(s,u);
    if(p.y<2.2||Math.hypot(s-1499,u-17)<5)continue;
    p.y=floorY(r,p.x,p.z)-.02;
    const w=1.1+R()*.9,q=new Quaternion().setFromAxisAngle(up,R()*6.28);
    turf.push([new Matrix4().compose(p,q,new Vector3(w,.42+R()*.4,w)),
      new Color(R()<.4?0xa79c52:R()<.6?0x76843a:0x8f9145)]);
  }
  detail(land,verge,'LEAF',turf,{range:93});
}

// 切線在 XZ 平面是 (1, bend')，法線因此取 (-bend', 1)，指向擋牆一側。
const normal=(r,s)=>new Vector3(r.bend(s-.2)-r.bend(s+.2),0,.4).normalize();
// 與 landscape 的牆高相同，攀牆植物要跟著切坡段升降。測試會拿實際牆頂比對。
export const wallCut=s=>.313*(smooth(82,92,s)*smooth(178,168,s)-smooth(250,263,s)*smooth(348,335,s)
  +smooth(536,550,s)*smooth(654,640,s)-smooth(765,780,s)*smooth(882,867,s)
  +smooth(1030,1042,s)*smooth(1156,1144,s)-smooth(1342,1354,s));

// 集水井正面離路緣的距離。牆退低一排時坡土更早高過壓頂，井面跟著往前。
export const basinFront=s=>.8+.5*Math.min(0,wallCut(s));

// 地表共用原本的網格，只補上里程與橫向距離，讓路肩砂礫跟著彎道走。
function lanes(land,start){
  const mesh=land.chunk.objects.find(m=>m.parent===land.scene&&!m.isInstancedMesh&&m.material.defines.BLUFF);
  const cuts=groundCuts(land.route),lane=[];
  for(let i=0;i<=80;i++)for(const u of cuts)lane.push(start+i,u,land.route.width);
  if(lane.length!==mesh.geometry.attributes.position.array.length)throw new Error('海岸地表里程數量不符');
  mesh.geometry.setAttribute('lane',new Float32BufferAttribute(lane,3));
}

// 山坡的跌水槽接到牆腳的出水口，再落進路面原有的溝蓋。溝蓋每 24 公尺一處。
function chute(land,s){
  const r=land.route,w=r.width,kit=new Kit(),light=0x9c9889,dark=0x7a766a,wet=0x6b685c;
  const rim=[-.34,-.24,-.2,.2,.24,.34],rows=[];
  for(let k=0;k<=13;k++){
    const u=-w-1.06-k*.5;
    // 三條溝線取樣同一個最高點，兩側不會被坡土淹沒。
    let y=-Infinity;
    for(const t of rim)y=Math.max(y,floorY(r,-s-t,-r.bend(s)-u));
    rows.push({u,y:y+.03});
  }
  const at=(row,x,h)=>new Vector3(-s-x,row.y+h,-r.bend(s)-row.u);
  for(let k=0;k<rows.length-1;k++){
    const a=rows[k],b=rows[k+1],shade=.9+.2*((k*7)%5)/4;
    for(const [x0,h0,x1,h1,c] of [[-.34,-.3,-.34,.13,dark],[-.34,.13,-.24,.13,light],[-.24,.13,-.2,0,dark],
      [-.2,0,.2,0,wet],[.2,0,.24,.13,dark],[.24,.13,.34,.13,light],[.34,.13,.34,-.3,dark]]){
      kit.quad(at(a,x0,h0),at(a,x1,h1),at(b,x1,h1),at(b,x0,h0),c,shade);
    }
    // 每兩公尺一道消能坎，水流在這裡翻成小階。
    if(k%3===1)kit.quad(at(a,-.2,.07),at(a,.2,.07),at(b,.2,.01),at(b,-.2,.01),light,.72);
  }
  // 坡腳的集水井坐在壓頂後緣，把槽口的高差收進井壁，水由井底穿牆而出。
  {
    const lip=rows[0].y,top=Math.max(lip+.16,r.level(s)+1.2+wallCut(s)),base=r.level(s)+.82+wallCut(s);
    const q=(x,y,u)=>new Vector3(-s-x,y,-r.bend(s)+w+u);
    // 井面坐在壓頂後半。再往後土坡已高過壓頂，會把井腳斜切掉一角。
    const front=basinFront(s),back=1.62;
    kit.quad(q(-.46,base,front),q(.46,base,front),q(.46,top,front),q(-.46,top,front),light,.94);
    kit.quad(q(-.46,top,front),q(.46,top,front),q(.46,top,front+.12),q(-.46,top,front+.12),light,1.12);
    kit.quad(q(-.34,top-.3,front+.12),q(.34,top-.3,front+.12),q(.34,top,front+.12),q(-.34,top,front+.12),dark,.8);
    kit.quad(q(-.34,top-.3,front+.12),q(.34,top-.3,front+.12),q(.34,top-.3,back),q(-.34,top-.3,back),wet,.7);
    // 井口壓邊外突四公分，底面留一道暗線，正面才看得出厚度。
    kit.quad(q(-.5,top-.11,front-.04),q(.5,top-.11,front-.04),q(.5,top+.015,front-.04),q(-.5,top+.015,front-.04),light,1.06);
    kit.quad(q(-.5,top+.015,front-.04),q(.5,top+.015,front-.04),q(.5,top+.015,front+.12),q(-.5,top+.015,front+.12),light,1.16);
    kit.quad(q(-.5,top-.11,front),q(.5,top-.11,front),q(.5,top-.11,front-.04),q(-.5,top-.11,front-.04),dark,.5);
    kit.quad(q(-.46,top-.17,front-.002),q(.46,top-.17,front-.002),q(.46,top-.11,front-.002),q(-.46,top-.11,front-.002),dark,.62);
    for(const side of [-1,1]){
      const a=.46*side,b=.34*side;
      kit.quad(q(.5*side,top-.11,front-.04),q(.5*side,top-.11,front+.12),q(.5*side,top+.015,front+.12),q(.5*side,top+.015,front-.04),light,.86);
      kit.quad(q(a,base,front),q(a,base,back),q(a,top,back),q(a,top,front),light,.82);
      kit.quad(q(a,top,front),q(a,top,back),q(b,top,back),q(b,top,front),light,1.12);
      kit.quad(q(b,top-.3,front),q(b,top-.3,back),q(b,top,back),q(b,top,front),dark,.8);
    }
  }
  // 牆腳的方形出水口：框面突出兩公分，孔內以深色退縮面表現。
  const n=normal(r,s).negate(),along=new Vector3(-n.z,0,n.x);
  const face=new Vector3(-s,r.level(s),-r.bend(s)+w+.36);
  const f=(x,y,d)=>face.clone().addScaledVector(along,x).addScaledVector(n,d).add(new Vector3(0,y,0));
  const slab=(x0,x1,y0,y1,c)=>{
    kit.quad(f(x0,y0,.025),f(x1,y0,.025),f(x1,y1,.025),f(x0,y1,.025),c);
    kit.quad(f(x0,y1,-.05),f(x1,y1,-.05),f(x1,y1,.025),f(x0,y1,.025),c,1.12);
    kit.quad(f(x0,y0,-.05),f(x0,y0,.025),f(x0,y1,.025),f(x0,y1,-.05),c,.8);
    kit.quad(f(x1,y0,-.05),f(x1,y0,.025),f(x1,y1,.025),f(x1,y1,-.05),c,.8);
  };
  slab(-.33,-.23,.02,.46,light);slab(.23,.33,.02,.46,light);slab(-.33,.33,.37,.48,light);
  kit.quad(f(-.23,.02,.008),f(.23,.02,.008),f(.23,.37,.008),f(-.23,.37,.008),0x100f0c);
  for(const x of [-.115,0,.115])kit.quad(f(x-.011,.02,.017),f(x+.011,.02,.017),f(x+.011,.37,.017),f(x-.011,.37,.017),0x4b433a);
  detail(land,kit.build('chute'),'CEMENT',undefined,{range:112});
}

// 洩水管、欄杆螺栓。每段合成一份網格。
function hardware(land,start){
  const r=land.route,w=r.width,kit=new Kit();
  for(let k=Math.ceil((start-weepStart)/weepStep);;k++){
    const s=weepStart+k*weepStep;
    if(s>=start+80)break;
    // 牆面在路肩外 0.36 公尺，管口只突出三公分。
    kit.tube(new Vector3(-s,r.level(s)+weepHeight,-r.bend(s)+w+.375),normal(r,s).negate(),.036,.045,0x67645a,0x0d0c0a);
  }
  for(let s=start;s<start+80;s+=2.5){
    const n=normal(r,s),z=-r.bend(s)-w-.3;
    for(const y of [.46,.93]){
      // 朝車道的一面看得到鍍鋅墊片與螺帽。
      const face=new Vector3(-s,r.level(s)+y,z).addScaledVector(n,.077);
      kit.tube(face,n,.021,.006,0x8f918c,0x8f918c,8);
      kit.tube(face.clone().addScaledVector(n,.006),n,.011,.009,0x737270,0x737270,6);
    }
  }
  // 落葉、碎石和螺栓都沿用畫面上已有的材質，不替小零件多編譯著色器。
  detail(land,kit.build(),'CEMENT',undefined,{range:92});
  // 每百公尺一顆里程石，立在欄杆外的砂礫上，高度低於下橫木。
  for(let s=Math.ceil(Math.max(1,start)/100)*100;s<start+80&&s<r.length;s+=100){
    const stone=new Kit();
    milestone(stone,r,s+1.25);
    detail(land,stone.build('milestone'),'CEMENT',undefined,{range:92});
  }
}
function milestone(kit,r,s){
  const n=normal(r,s),along=new Vector3(-n.z,0,n.x),u=r.width+.62;
  const base=new Vector3(-s,0,-r.bend(s)-u);
  base.y=floorY(r,base.x,base.z)-.12;
  const f=(x,y,d)=>base.clone().addScaledVector(along,x).addScaledVector(n,d).add(new Vector3(0,y,0));
  // 正面看是圓拱頂的石板，前後面沿拱線分成窄條，側面順著拱線收頂。
  const stone=0xaaa697,a=.105,b=.055,h=.4,rise=.1,n1=8;
  const arc=k=>{const t=Math.PI*(1-k/n1);return [Math.cos(t)*a,h+Math.sin(t)*rise]};
  for(let k=0;k<n1;k++){
    const [x0,y0]=arc(k),[x1,y1]=arc(k+1);
    kit.quad(f(x0,0,b),f(x1,0,b),f(x1,y1,b),f(x0,y0,b),stone);
    kit.quad(f(x1,0,-b),f(x0,0,-b),f(x0,y0,-b),f(x1,y1,-b),stone,.9);
    kit.quad(f(x0,y0,b),f(x1,y1,b),f(x1,y1,-b),f(x0,y0,-b),stone,1.12);
  }
  for(const x of [-a,a])kit.quad(f(x,0,b),f(x,0,-b),f(x,h,-b),f(x,h,b),stone,.86);
  // 刻線填舊藍漆，深三公釐的陰影以深色表現。
  for(const [y,d,hex] of [[.345,.022,0x35606c],[.3,.007,0x4a4840]])
    kit.quad(f(-a*.8,y,b+.002),f(a*.8,y,b+.002),f(a*.8,y+d,b+.002),f(-a*.8,y+d,b+.002),hex);
}
