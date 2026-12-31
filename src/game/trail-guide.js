import { tr } from '../locale.js';
// 草徑教學只讀車況和當趟路線。固定在地上的箭頭不跟著車頭轉，也不介入操控。
import * as THREE from 'three';
import { PAD } from './delivery.js';

const distance = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
const mint = new THREE.Color(0x66ffdb), gold = new THREE.Color(0xffae35);
const outline = new THREE.Color(0x16342e);

export function trailSigns(T, stop) {
  const path = [];
  let end = T.length-1;
  if (stop) {
    const target = [PAD.stop.x, PAD.stop.z];
    end = T.reduce((best,q,i)=>distance(q,target)<distance(T[best],target)?i:best,0);
    while (end>0 && distance(T[end],target)<9) end--;
    path.push(...T.slice(0,end+1),target);
  } else path.push(...T);
  const signs = [];
  let next = 4, total = 0;
  for (let i=1;i<path.length;i++) {
    const a=path[i-1], b=path[i], len=distance(a,b);
    if (!len) continue;
    const dx=(b[0]-a[0])/len, dz=(b[1]-a[1])/len;
    while (next<=total+len) {
      const t=next-total;
      signs.push({x:a[0]+dx*t,z:a[1]+dz*t,dx,dz,slow:false});
      next+=5;
    }
    total+=len;
  }
  // 看接下來約 20 公尺的方向變化，髮夾彎前就把單箭頭換成金色雙箭頭。
  signs.forEach((a,i)=>{
    a.slow = !!stop && i>=signs.length-4;
    for(let k=i+1;k<=i+4 && k<signs.length;k++){
      const b=signs[k];
      if(a.dx*b.dx+a.dz*b.dz<.88) a.slow=true;
    }
  });
  return signs;
}

export class TrailGuide {
  constructor(){ this.on=false; }
  available(g) {
    return g.mode==='journey' && g.state==='ride' && g.W3.zone==='ground' &&
      ['down','pad'].includes(g.jn.st) && !g.jn.catchT && !g.phys.crash &&
      (!g.story.on || g.story.dl.st==='ride');
  }
  toggle(g) {
    if (!this.available(g) || g.ui.menuOn) return;
    this.on=!this.on;
    if (g.ui.seen) g.ui.seen.routeGuide=1;
    if(this.on) g.ui.say(tr("建議路線"),3.4,tr("沿箭頭騎，看到金色雙箭頭就減速"),true);
    else g.ui.say(tr("已關閉建議路線"),1.6,'',true);
  }
  build(g) {
    const T=this.route=g.jn.T, pad=this.pad=g.jn.pad;
    this.signs=trailSigns(T,pad);
    const pos=[],colors=[];
    for(const a of this.signs){
      const {x,z,dx,dz,slow}=a;
      a.start=pos.length/3;
      const point=(u,v,h,c)=>{
        const X=x-dz*u+dx*v, Z=z+dx*u+dz*v;
        pos.push(X,g.data.height(X,Z)+h,Z);
        colors.push(c.r,c.g,c.b);
      };
      for(const offset of slow?[-.42,.42]:[0]){
        for(const side of [-1,1]){
          for(const bg of [true,false]){
            const w=side*(bg ? .86 : .77), h=bg ? .29 : .31, c=bg?outline:slow?gold:mint;
            const top=offset+(bg ? .47 : .39), bottom=offset-(bg ? .11 : .03);
            point(0,top,h,c);point(w,top-.56,h,c);point(w,bottom-.56,h,c);
            point(0,top,h,c);point(w,bottom-.56,h,c);point(0,bottom,h,c);
          }
        }
      }
    }
    const geometry=new THREE.BufferGeometry();
    for(const [key,data] of [['position',pos],['color',colors]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(data,3));
    if(this.mesh){ this.mesh.geometry.dispose(); this.mesh.geometry=geometry; }
    else {
      this.mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
      this.mesh.castShadow=false;
      g.scene.add(this.mesh);
    }
  }
  update(g) {
    if(this.mesh) this.mesh.visible=false;
    if(!this.on || g.hideUI || g.ui.menuOn || !this.available(g) || g.lakeBoundary.message) return;
    if(this.route!==g.jn.T || this.pad!==g.jn.pad) this.build(g);
    const {x,z}=g.phys, signs=this.signs;
    let i=0, best=Infinity;
    for(let n=0;n<signs.length;n++){
      const d=(x-signs[n].x)**2+(z-signs[n].z)**2;
      if(d<best){ i=n;best=d; }
    }
    if(best>45**2 || !signs.length) return;
    const geo=this.mesh.geometry, start=signs[Math.max(0,i-1)].start;
    geo.setDrawRange(start,(signs[i+14]?.start ?? geo.attributes.position.count)-start);
    this.mesh.visible=true;
  }
}
