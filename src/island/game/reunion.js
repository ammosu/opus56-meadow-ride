import { tr } from '../../locale.js';
import * as THREE from 'three';
import { Citizen } from '../../world/city-folk.js';
import { worldMat } from '../render/glsl.js';
import { smooth } from '../core/noise.js';

// 第一章隔著櫃檯的收貨人。這次她走到車前，手裡拿的是回信。
export class Reunion {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    game.scene.add(this.group);
    const solid = worldMat({
      vs: `in vec3 aCol; out vec3 vC,vN,vW;
        void main(){
          vC=aCol;
          vN=transpose(inverse(mat3(modelMatrix)))*normal;
          vec4 w=modelMatrix*vec4(position,1.);
          vW=w.xyz;
          gl_Position=projectionMatrix*viewMatrix*w;
        }`,
      fs: `in vec3 vC,vN,vW;
        void main(){
          Surf s=Surf(vC,normalize(vN),.8,0.,.94,vec3(0),vC*.09,farShade(vW));
          oC=vec4(aerial(light(s,vW),vW),1.);
        }`
    });
    // 室內用的接觸陰影不適用於草坡。
    const glass = new THREE.MeshBasicMaterial({ visible: false });
    this.visitor = new Citizen({solid, glass, group:this.group, chunks:[]},0,0);
    const envelope = new THREE.BoxGeometry(.29,.17,.012);
    const colors = new Float32Array(envelope.attributes.position.count * 3);
    for (let i=0; i<colors.length; i+=3) colors.set([.92,.79,.55],i);
    envelope.setAttribute('aCol',new THREE.BufferAttribute(colors,3));
    const letter = new THREE.Mesh(envelope,solid);
    letter.position.set(-.09,.04,-.04);
    letter.rotation.z = -.16;
    this.visitor.sides[1].hand.add(letter);
    this.hide();
  }

  hide() {
    this.group.visible = false;
    this.game.ui.dialogue.textContent = '';
  }

  update(t, yaw) {
    const g=this.game, p=g.phys, c=g.camera;
    const line = t<4 ? '' : t<9 ? tr("長渠停了。城裡的輪機也靜了下來。")
      : t<14 ? tr("原來，守望者也會累。")
      : t<17 ? tr("那一天，浮游城落在了草原上。")
      : t<18 ? '' : t<20 ? tr("〔村口傳來兩聲車鈴〕") : t<23.5 ? tr("「請問……這裡是不是回聲驛？」")
      : t<26.1 ? tr("妳真的下來了？")
      : t<29.9 ? tr("「這次，換我來找你了。」") : '';
    if (g.ui.dialogue.textContent !== line) {
      g.ui.dialogue.textContent = line;
      g.sound.dialogue?.say(line);
    }
    if (t<16) return;
    this.group.visible = t < 31;
    const sx=Math.sin(yaw), sz=-Math.cos(yaw);
    const point=(ahead,side,h)=>{
      const x=p.x+sx*ahead-sz*side, z=p.z+sz*ahead+sx*side;
      return new THREE.Vector3(x,g.data.height(x,z)+h,z);
    };
    const walk=smooth(16,21,t), reach=smooth(24,26,t);
    const feet=point(5.6-3.7*walk,.72,0);
    this.visitor.place(feet,Math.atan2(p.x-feet.x,feet.z-p.z));
    this.visitor.pose(t,{walk:walk*3.7,motion:Math.sin(Math.PI*walk),
      nod:.32*Math.sin(Math.PI*smooth(20,22,t)),reach,carry:.35*reach});
    const close=smooth(16,21,t), push=smooth(21,29,t);
    c.position.lerp(point(-2.4+push*.65,2.9,1.65),close);
    const target=c.getWorldDirection(new THREE.Vector3()).multiplyScalar(6).add(c.position);
    // 窄直幅也要同時看得到車手和遞出的信，保留原來的推鏡節奏。
    const portrait=1-smooth(.8,1.33,c.aspect);
    target.lerp(point(.95+(.35-.20*portrait)*push,.38,1.48),close);
    c.lookAt(target);
    // 推近時以 4:3 的水平視角為下限，保留左側頭盔與背包的完整輪廓。
    const fov=2*Math.atan(Math.tan(21*Math.PI/180)*Math.max(1,4/3/c.aspect))*180/Math.PI;
    c.fov += (fov-c.fov)*close;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    g.fade = 1-smooth(29,31,t);
  }
}
