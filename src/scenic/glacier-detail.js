import {InstancedMesh} from 'three';
import {reducedMotion} from '../render/motion.js';
import {meltMaterial,moraineMaterial,plantMaterial,seepMaterial} from './glacier-materials.js';
import {floeMaterial} from './glacier-ice.js';
import {sealMaterial} from './glacier-seals.js';
import {gullMaterial} from './glacier-gulls.js';

// 路旁景物的兩級網格與近景散布。只在冰川路線啟用，共用的里程可見範圍維持原樣。
export class GlacierDetail {
  constructor(land,light=false){
    this.land=land;
    this.light=light;
    this.pairs=[];
    this.close=[];
    this.materials={stone:land.mats.BOULDER,plant:plantMaterial(),melt:meltMaterial(),
      ice:floeMaterial('STRANDED'),seep:seepMaterial(land.route.width),seal:sealMaterial(),gull:gullMaterial(),distant:moraineMaterial(land.melt,{stone:true,light})};
  }
  // 近段用完整切面，遠段換成八十面。兩者投影各自使用同一級，不會互相遮出斑點。
  // 近段依大小分用不同網格，遠段合成一批，減少繪製呼叫。
  pair(groups,far){
    this.pairs.push({center:this.land.chunk.start+40,
      near:groups.flatMap(([g,items])=>this.stones(g,'BOULDER',items)),
      far:this.stones(far,'MORAINE',groups.flatMap(([,items])=>items))});
  }
  // 地表和遠級石塊同屬 MORAINE，但片段著色器不同，加入場景後換上岩石的那一份。
  stones(g,kind,items){
    const {land,materials}=this,{objects}=land.chunk,n=objects.length;
    if(items.length)land.add(g,kind,items);
    const added=objects.slice(n);
    for(const m of added)if(m.parent===land.scene&&kind==='MORAINE')m.material=materials.distant;
    return added;
  }
  // 礫石、草葉等小物不進陰影圖，只在 range 公尺內繪製。
  scatter(geometry,material,items,range,center=this.land.chunk.start+40){
    if(!items.length)return;
    // 輕量模式每五株留三株，可見距離也縮短。數量少的海豹與碎冰照常。
    if(this.light&&range<100){
      items=items.filter((_,i)=>i%5<3);
      range*=.8;
    }
    const {land}=this,mesh=new InstancedMesh(geometry,material,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
    land.scene.add(mesh);
    this.close.push({mesh,center,range});
    return mesh;
  }
  update(s){
    const {plant,seal,gull}=this.materials;
    for(const m of [plant,seal,gull])m.uniforms.uBreeze.value=reducedMotion()?0:1;
    for(const {center,near,far} of this.pairs){
      const close=Math.abs(center-s)<(this.light?66:88);
      for(const m of near)m.visible=m.userData.inRange=m.userData.inRange&&close;
      for(const m of far)m.visible=m.userData.inRange=m.userData.inRange&&!close;
    }
    for(const {mesh,center,range} of this.close)mesh.visible=Math.abs(center-s)<range;
  }
}
