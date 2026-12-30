import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {Route} from '../src/scenic/route.js';
import {columns,lip,calvingFront} from '../src/scenic/ice-sheet.js';

const scene=new Group(),route=new Route('glacier');
const land=new Landscape(scene,{landShadows:new Group(),casters:[],q:{grass:1}},route);
const byKind=k=>scene.children.filter(m=>m.material?.defines[k]);
const ice=byKind('ICE_SHEET')[0].geometry;
const pos=ice.attributes.position;
assert.equal(pos.count%columns,0);
for(let i=0;i<pos.count;i++){
  const j=i%columns;
  if(i>=columns)assert(pos.getX(i)<pos.getX(i-columns));
  if(j>0&&j<=lip)assert(pos.getY(i)>pos.getY(i-1),'冰壁反折 '+i);
  if(j>lip)assert(pos.getZ(i)<pos.getZ(i-1),'冰原反折 '+i);
  if(j<lip)assert(pos.getZ(i)>pos.getZ(i+lip-j),'立面穿過唇緣 '+i);
  if(!j||j===columns-1||i<columns||i>=pos.count-columns)assert(pos.getY(i)<0,'冰原截面出水 '+i);
}
const wall=calvingFront(ice);
const {width,height,data}=land.mats.WATER.uniforms.tIce.value.image;
assert.equal(width,wall.length);
for(const [x,{edge,height:h}] of wall.entries()){
  for(const y of [0,49,170,height-1]){
    const i=(y*width+x)*4;
    assert(Math.abs(data[i]/.65-60-edge)<.77,'水線編碼 '+x);
    assert(Math.abs(data[i+1]/3-h)<.167,'冰崖高度編碼 '+x);
  }
}
for(const {geometry} of byKind('VALLEY')){
  for(const attr of Object.values(geometry.attributes)){
    for(let j=0;j<25;j++)for(let k=0;k<3;k++){
      assert.equal(attr.getComponent(j,k),attr.getComponent(attr.count-25+j,k),'山谷接縫');
    }
  }
}
console.log({sheet:pos.count,sections:wall.length,valley:byKind('VALLEY').length});

// 直接用各段已產生的頂點與三角形對角線。地形以外不外推看不見的湖床。
const beds=byKind('MORAINE').filter(m=>!m.isInstancedMesh).map(m=>m.geometry.attributes.position);
const shore=land.mats.WATER.uniforms.tShore.value.image;
let levels=0,error=0;
for(const p of beds){
  const cols=p.count/81;
  for(let j=0;j<81;j++){
    const row=j*cols,s=-p.getX(row);
    for(let y=0;y<shore.height;y++){
      let hit=null;
      for(let i=row+cols-1;i>row;i--){
        const a=p.getY(i),b=p.getY(i-1);
        if(a<=y&&b>y){
          const z=p.getZ(i)+(p.getZ(i-1)-p.getZ(i))*(y-a)/(b-a);
          if(-z-route.bend(s)>3)hit=-z;
          break;
        }
      }
      const q=shore.data[y*shore.width+s+128];
      if(y===0)assert(q&&hit!==null);
      if(hit!==null){
        error=Math.max(error,Math.abs(hit-(q/2.5-36)));
        levels++;
      }else assert(!q);
    }
  }
}
console.log({levels,error});
assert(levels>22000&&error<.201);
function bed(x,z){
  const p=beds.find(p=>p.getX(0)>=x&&p.getX(p.count-1)<=x);
  if(!p)return;
  const cols=p.count/81,s=p.getX(0)-x,j=Math.min(79,Math.floor(s)),a=j*cols,t=s-j;
  const cut=k=>p.getZ(k)*(1-t)+p.getZ(k+cols)*t;
  if(z>cut(a)||z<cut(a+cols-1))return;
  let k=a;
  while(k<a+cols-2&&z<cut(k+1))k++;
  const f=(cut(k)-z)/(cut(k)-cut(k+1));
  return (1-Math.max(f,t))*p.getY(k)+Math.abs(f-t)*p.getY(k+(f>t?1:cols))+
    Math.min(f,t)*p.getY(k+cols+1);
}
const matrix=new Matrix4(),p=new Vector3(),axis=new Vector3(),floes=[];
let clearance=Infinity,margin=Infinity,channel=Infinity,covered=0,wet=0;
for(const m of byKind('ICE')){
  assert(m.isInstancedMesh);
  const pos=m.geometry.attributes.position;
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    const s=-matrix.elements[12],u=-matrix.elements[14];
    const swell=Math.min(.082,axis.setFromMatrixColumn(matrix,1).length()*.087);
    let min=Infinity,max=-Infinity,r=0;
    for(let j=0;j<pos.count;j++){
      p.fromBufferAttribute(pos,j).applyMatrix4(matrix);
      min=Math.min(min,p.y+swell);
      max=Math.max(max,p.y-swell);
      r=Math.max(r,Math.hypot(p.x+s,p.z+u));
      const floor=bed(p.x,p.z);
      if(floor!==undefined){
        covered++;
        clearance=Math.min(clearance,p.y-swell-floor);
      }
      channel=Math.min(channel,wall[128-Math.round(p.x)].edge+p.z);
    }
    assert(min<0&&max>0,'浮冰升沉離開水面 '+s);
    for(const f of floes)margin=Math.min(margin,Math.hypot(f.s-s,f.u-u)-r-f.r);
    floes.push({r,s,u});
    if(r>3){
      assert(data[4*((Math.round(u)+60)*width+Math.round(s)+128)+2]>150,'浮冰下方無接觸陰影 '+s);
      wet++;
    }
  }
}
console.log({floes:floes.length,covered,clearance,margin,channel,wet});
assert(floes.length>1000&&covered>50000&&wet>100);
assert(clearance>0&&margin>0&&channel>0);

// 含傾斜的岩片和坡腳碎石。以整顆石頭的垂直投影量測柱腳間距。
const rocks=[];
let verge=Infinity,footing=Infinity;
for(const m of byKind('MORAINE')){
  if(!m.isInstancedMesh)continue;
  const attr=m.geometry.attributes.position;
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    const s=-matrix.elements[12],u=-matrix.elements[14];
    if(s<0||s>route.length+30)continue;
    let min=Infinity,max=-Infinity,radius=0;
    for(let j=0;j<attr.count;j++){
      p.fromBufferAttribute(attr,j).applyMatrix4(matrix);
      radius=Math.max(radius,Math.hypot(p.x+s,p.z+u));
      const d=p.y-bed(p.x,p.z);
      min=Math.min(min,d);
      max=Math.max(max,d);
      if(d>0)verge=Math.min(verge,Math.abs(-p.z-route.bend(-p.x))-route.width);
    }
    assert(min<0&&max>0,'石頭必須部分埋入土中 '+s);
    if(u>route.bend(s)){
      const post=4*Math.round(s/4);
      footing=Math.min(footing,Math.hypot(post-s,u-route.bend(post)-route.width-.37)-radius-.11);
    }
    for(let j=rocks.length-1;j>=0;j--){
      const rock=rocks[j];
      if(s-rock.s>180)break;
      if(Math.abs(s-rock.s)>radius+rock.radius)continue;
      assert(Math.hypot(rock.s-s,rock.u-u)>.46*(radius+rock.radius),'石心過近 '+s);
    }
    rocks.push({s,u,radius});
  }
}
console.log({rocks:rocks.length,verge,footing});
assert(rocks.length>4800&&verge>.22&&footing>.02);

// 每 20 cm 檢查兩側柏油肩。外緣須收進碎石，白線附近的路面不能被坡面蓋住。
let buried=Infinity,paved=Infinity,roadSamples=0;
for(const {geometry:g} of byKind('GLACIER_ROAD')){
  const {position:pos,lane}=g.attributes;
  for(let i=0;i<pos.count-7;i+=7){
    for(let j=0;j<=4;j++)for(const col of [0,2,4,6]){
      const k=i+col;
      p.fromBufferAttribute(pos,k).lerp(new Vector3().fromBufferAttribute(pos,k+7),j/4);
      if(-p.x<0||-p.x>route.length)continue;
      const h=p.y-bed(p.x,p.z);
      if(col===0||col===6)buried=Math.min(buried,-h);
      else{
        assert(Math.abs(Math.abs(lane.getY(k))-route.width)<.00001);
        paved=Math.min(paved,h);
      }
      roadSamples++;
    }
  }
}
console.log({roadSamples,buried,paved});
assert(roadSamples>=19200&&buried>.04&&paved>.04);

// 從實例矩陣還原柱心、鋼索端點與垂度。兩側柱子與彎道的地形分別檢查。
const posts=new Map();
let base=Infinity,exposed=Infinity,joints=0,minSag=Infinity,maxSag=0;
for(const m of byKind('LAKE_POST')){
  const attr=m.geometry.attributes.position;
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    const center=new Vector3().setFromMatrixPosition(matrix),s=-center.x;
    assert(!posts.has(s)&&s%4===0);
    posts.set(s,center);
    if(s<0||s>route.length)continue;
    for(let j=0;j<attr.count;j++){
      p.fromBufferAttribute(attr,j).applyMatrix4(matrix);
      const above=p.y-bed(p.x,p.z);
      if(attr.getY(j)<0)base=Math.min(base,-above);
      else exposed=Math.min(exposed,above);
    }
  }
}
for(const m of byKind('IRON')){
  if(m.geometry.type!=='CylinderGeometry')continue;
  const attr=m.geometry.attributes.position;
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    const middle=new Vector3().setFromMatrixPosition(matrix),s=Math.round(-middle.x)-2;
    if(s<0||s>=route.length)continue;
    for(const [x,post] of [[.5,posts.get(s)],[-.5,posts.get(s+4)]]){
      p.set(x,0,0).applyMatrix4(matrix).sub(post);
      assert(Math.hypot(p.x,p.z)<.0001,'鋼索偏離柱心 '+s);
      assert(Math.min(Math.abs(p.y+.295-.36),Math.abs(p.y+.295-.73))<.0001,'鋼索偏離束環 '+s);
      joints++;
    }
    let top=-Infinity,bottom=Infinity;
    for(let j=0;j<attr.count;j++)if(Math.abs(attr.getX(j))<.001){
      p.fromBufferAttribute(attr,j).applyMatrix4(matrix);
      top=Math.max(top,p.y);
      bottom=Math.min(bottom,p.y);
    }
    const sag=middle.y-(top+bottom)/2;
    minSag=Math.min(minSag,sag);
    maxSag=Math.max(maxSag,sag);
  }
}
console.log({posts:posts.size,base,exposed,joints,minSag,maxSag});
assert(base>.21&&exposed>.91&&joints===route.length);
assert(minSag>.034&&maxSag<.036);
