import * as T from 'three';
import {fbm,ridged,rng,smooth} from '../core/noise.js';
import {crag} from './coast-shapes.js';

// 網格與水面共用山腳的高度，讓白浪貼著凹凸的岩岸。
const size=155,step=2,start=184,shore=42;
const inlet=776,bank=64,count=104,span=3;
// 海面每公尺一格，右側外島與近岸碎礁共用一次取樣。四邊留空避免浪帶延伸到外海。
const width=1696,height=560,pad=32;
export const capeUV=`((vec2(.5,${pad}.5)-vW.xz)/vec2(${width}.,${height}.))`;

export function reefFoam(texture,x,z,radius,yaw){
  const data=texture.image.data;
  // 浪花沿用同一份礁石座標，不另外猜測水線。
  (texture.userData.reefs??=[]).push({x,z,radius,yaw});
  const cos=Math.cos(yaw),sin=Math.sin(yaw),span=radius*2;
  const a=Math.max(1,Math.floor(-x-span)),b=Math.min(width-2,Math.ceil(-x+span));
  const c=Math.max(1,Math.floor(pad-z-span)),d=Math.min(height-2,Math.ceil(pad-z+span));
  for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){
    const dx=i+x,dz=j+z-pad;
    const u=cos*dx-sin*dz,v=(sin*dx+cos*dz)/.72;
    const foam=smooth(1.84,.94,Math.sqrt(u*u+v*v)/radius);
    const k=j*width+i;
    data[k]=Math.max(data[k],Math.round(foam*255));
  }
}

export function buildCape(land,strip){
  const heights=new Uint8Array(width*height);
  // 依三角面插值出海床深度，再換成碎浪強度。陡壁的浪線較窄。
  function coast(g,cols,dx,dz){
    const p=g.attributes.position;
    for(let k=0;k<p.count-cols;k++){
      if((k+1)%cols===0)continue;
      const a=p.getY(k),b=p.getY(k+cols),c=p.getY(k+1),d=p.getY(k+cols+1);
      if(Math.max(a,b,c,d)<=-5.6)continue;
      const origin=-p.getX(k)+(pad-p.getZ(k))*width;
      for(let m=0;m<dx;m++)for(let n=0;n<dz;n++){
        const t=m/dx,u=n/dz;
        const y=a*(1-Math.max(t,u))+(t>u?b:c)*Math.abs(u-t)+d*Math.min(t,u);
        heights[origin+m+n*width]=Math.round(255*smooth(-5.6,.5,y));
      }
    }
    land.add(g,'CLIFF');
  }
  const rand=rng(5683);
  // 植被順著完成後的坡面生長，不在峭壁上水平伸出整排圓盤。
  const brush=[];
  function plant(g){
    const up=new T.Vector3(0,1,0);
    for(const [i,w,h,c,angle] of brush){
      const p=new T.Vector3().fromBufferAttribute(g.attributes.position,i);
      // strip 依 -X、-Z 順序建面，朝天空的是反面。
      const normal=new T.Vector3().fromBufferAttribute(g.attributes.normal,i).negate();
      if(normal.y<.31)continue;
      normal.lerp(up,.32).normalize();
      const q=new T.Quaternion().setFromUnitVectors(up,normal);
      q.multiply(new T.Quaternion().setFromAxisAngle(up,angle));
      land.place('scrub','SCRUB',p,w*1.28,h,w,c,q);
    }
    brush.length=0;
  }
  const terrain=strip(start,start+step*(size-1),step,size,(s,i)=>{
    const u=i*step;
    const fold=fbm(s*.016,u*.009,4,527);
    const spur=ridged(s*.017,u*.013+s*.003,4,151);
    const shoulder=fbm(s*.042,u*.033,3,378);
    const side=s+fold*14+8*Math.sin(u*.06);
    const ridge=smooth(203,313,side)*smooth(474,373,side);
    const lip=u+13*fold+3*shoulder;
    // 山脊從陸側的雙峰向海蝕平台降低，起點可以越過岬端看到下一層海岸。
    const shelf=smooth(62,172,lip+.16*(s-330)+14*shoulder);
    const notch=smooth(0,38,Math.abs(side-332+.28*lip));
    const tall=(44+24*fold+spur*20+8*Math.sin(s*.04+u*.015)+6*shoulder)
      *(.72+.28*notch)*(1-.74*shelf);
    // 迎浪側順著斷層收窄成岩壁，岬端留出一段外海，不把整條水平線填滿。
    const tip=Math.min(246,.555*s+16+fold*18+shoulder*6)-u;
    const foot=smooth(9,48,lip)*smooth(-8,43,tip);
    const cliff=smooth(239,271,side)*smooth(431,376,side);
    const escarpment=cliff*smooth(8,18,lip)*smooth(94,41,lip);
    const base=smooth(0,10,u)*smooth(308,288,u)*smooth(184,218,s)*smooth(492,466,s);
    const y=-6+base*(ridge*foot*tall*.78+escarpment*(8+spur*8)+smooth(-12,9,tip)*6*shoulder);
    const p=new T.Vector3(-s,y,-u-shore);
    const stony=lip<16+6*spur||tip<24+spur*13||y<4||fold+shoulder*.57<-.28;
    // 灌叢聚在背風的凹處，小叢多、大叢少，留出成片的草坡。
    const thicket=smooth(-.2,.26,fbm(s*.031+4,u*.036,2,871));
    if(!stony&&rand()<.07+.35*thicket){
      const w=.9+(1.9+2.4*thicket)*rand()**1.7;
      // 高處受風，灌叢壓低並轉成灰綠；背風的山腰較厚較深。
      const squat=1-.38*smooth(16,46,y);
      brush.push([(s-start)/step*size+i,w,w*(.5+rand()*.46)*squat,
        rand()<.5?(y>27?0x5f6736:0x4b5826):0x36451d,rand()*6.28]);
    }
    if(y>-.8&&y<2.8&&rand()<.21){
      const w=2.8+rand()*6;
      // 水線旁的碎礁和近岸礁石用同一種表面，潮痕連貫。
      land.place('skerry','REEF',p,w,w*(.47+rand()*.54),w*.84,0x4e4d4b,rand()*6);
    }
    const c=new T.Color(stony?0x504d46:y<18?0x53692c:0x46622a);
    return [p,c.multiplyScalar(.83+.29*rand())];
  });
  coast(terrain,size,step,step);
  plant(terrain);
  // 兩段相隔近六百公尺，分批後鏡頭看不見的那一側可連同礁石一起剔除。
  land.flush();
  const second=strip(inlet,inlet+span*(count-1),span,count,(s,i)=>{
    const x=s-930,u=i*span;
    const fold=fbm(x*.017,u*.011,4,63);
    const rock=ridged(x*.022+u*.004,u*.015,4,122);
    const ledge=fbm(x*.042+u*.011,u*.039,3,342);
    const ridge=1-smooth(0,154,Math.abs(x));
    const spine=smooth(0,14,u)*smooth(0,105,u+fold*14+ledge*9)*smooth(287,137,u-17*fold);
    // 第二段海岬的主峰偏向來車側，尾端分成前後兩道較低的岩肋。
    const crest=(1-.58*smooth(93,231,u+.46*x+16*fold))
      *(.71+.29*smooth(0,48,Math.abs(x+.35*u-54)));
    const y=-6+ridge*spine*crest*(85+fold*36+20*rock+14*Math.cos(.041*u+.011*x)+11*ledge);
    const p=new T.Vector3(-s,y,-u-bank);
    const crag=u<46+13*rock||fold+rock*.36<-.16||y<5;
    const thicket=smooth(-.2,.26,fbm(x*.029,u*.031+7,2,382));
    if(!crag&&rand()<.06+.3*thicket){
      const w=1.7+(2.2+2.8*thicket)*rand()**1.6;
      brush.push([(s-inlet)/span*count+i,w,w*(.4+rand()*.5)*(1-.32*smooth(24,64,y)),
        rand()<.42?0x5b6434:0x3f4c21,rand()*6.28]);
    }
    if(y>-2&&y<2&&rand()<.192){
      const w=3.6+rand()*6;
      land.place('skerry','REEF',p,w,w*.66,w*.8,0x4d4d4c,rand()*6);
    }
    return [p,new T.Color(crag?0x535852:0x4b6737).multiplyScalar(.8+.32*rock)];
  });
  coast(second,count,span,span);
  plant(second);
  const R=land.rand;
  coast(strip(-160,160,4,49,(x,i)=>{
    const u=i*6, ridge=1-smooth(0,157,Math.abs(x));
    // 保留原本岩棚的植被分布，讓山脊改以連續的折線往外海下降。
    const shelf=-8+ridge*(56+13*Math.sin(x/14)+R()*9+4*Math.cos(u*.41))*Math.sin(Math.PI*i/48);
    const c=shelf<3?0x5b5a50:R()>.3?0x40592b:0x4b6938;
    const fold=fbm(x*.013,u*.009,4,437),rock=ridged(x*.025-u*.012,u*.014,3,198);
    const spine=smooth(0,92,u+fold*27)*smooth(283,109,u+.51*x-18*fold);
    const relief=57+26*fold+14*rock+10*Math.sin(.046*x+.012*u);
    // 最外一列沒有下一格可供水面插值，收回海床，避免在網格邊緣截斷碎浪。
    const y=i===48?-8:.26*shelf+.74*(ridge*spine*relief-8);
    const bare=u<56+16*Math.sin(x*.07)+21*fold||y<3;
    return [new T.Vector3(-1510-x,y,-u-220),new T.Color(bare?0x585449:c)];
  }),49,4,6);
  const texture=new T.DataTexture(heights,width,height,T.RedFormat);
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

// 遠岸只做可見的稜線和向海的坡面。固定世界座標，轉彎、側望時各層自然錯開。
export function offshoreRidges(land,strip){
  // 離岸礁脊與近岸碎礁用同一種節理外形，位置與浪花座標不變。
  // 碎礁多半在百公尺外，面數減半；大礁保留完整稜角。
  for(const [key,detail] of [['reef:REEF',3],['skerry:REEF',1]]){
    const list=land.batches.get(key);
    if(!list)throw new Error('找不到離岸礁石');
    land.batches.delete(key);
    land.add(crag(detail),'REEF',list);
  }
  for(const [s0,s1,base,height,seed] of [[710,1190,635,62,224],[1510,2520,990,97,670]]){
    const ridge=strip(s0,s1,10,29,(s,i)=>{
      const t=(s-s0)/(s1-s0),v=i/28;
      const fold=fbm(s*.009,v*1.8,4,seed);
      const crag=ridged(s*.014+v*.4,v*2.7,3,seed+7);
      const point=smooth(0,.23,t)*smooth(1,.59,t);
      const spine=smooth(0,.42,v)*smooth(1,.42,v);
      // 支稜由主脊往海面分岔，山腳較寬、稜頂收窄，溝谷落在陰影裡。
      const spur=ridged(s*.021+fold*.8,v*1.5+s*.004,3,seed+21)-.5;
      const flank=smooth(0,.2,v)*smooth(1,.8,v);
      const y=-8+height*point*spine*(.65+.58*fold+.43*crag+.12*Math.cos(s*.028+v*3)+.3*spur*flank);
      const u=base+(v-.5)*260+Math.sin(t*5)*96+fold*38;
      const c=new T.Color(y<6?0x465458:spur>.12?0x3d5650:0x304a4c).multiplyScalar(.74+.36*crag+.3*spur);
      return [new T.Vector3(-s,y,-u),c];
    });
    land.add(ridge,'FAR');
  }
}
