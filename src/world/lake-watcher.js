import * as THREE from 'three';
import { Hill } from '../island/colossus/hill.js';
import { boneGeo } from '../island/colossus/skin.js';
import { worldMat } from '../render/glsl.js';

// 湖心的深水讓單車無法抵達。只共用輪廓和步態，不建立戰鬥、攀爬或碰撞。
export class LakeWatcher {
  constructor(lake, scene) {
    this.lake = lake;
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);
  }

  build() {
    const { x, z, level } = this.lake;
    const hill = this.hill = new Hill({ height: () => level - 3 });
    hill.reset(x, z, 1.9);
    const material = worldMat({
      vs: `in vec4 aMt;
        out vec4 vMt;
        out vec3 vW,vN;
        void main(){
          vMt=aMt;
          vN=mat3(modelMatrix)*normal;
          vec4 w=modelMatrix*vec4(position,1.);
          vW=w.xyz;
          gl_Position=projectionMatrix*viewMatrix*w;
        }`,
      fs: `in vec4 vMt;
        in vec3 vW,vN;
        void main(){
          vec3 a=mix(vec3(.14,.13,.095),vec3(.54,.49,.38),vMt.x);
          a=mix(a,vec3(.12,.21,.05),vMt.w);
          Surf s=Surf(a,normalize(vN),.85,vMt.y,.85,vec3(0),vec3(.4,1.,1.)*vMt.z,farShade(vW));
          oC=vec4(aerial(light(s,vW),vW),1.);
        }`
    });
    for (const bone of hill.bones) {
      const { G } = boneGeo(hill, bone, bone === hill.by.halo ? .65 : 1.2);
      const mesh = new THREE.Mesh(G, material);
      mesh.matrixAutoUpdate = false;
      mesh.matrix = bone.m;
      this.group.add(mesh);
    }
  }

  update(dt, rider) {
    const distance = Math.hypot(rider.x - this.lake.x, rider.z - this.lake.z);
    this.group.visible = distance < 1800;
    if (!this.group.visible) return;
    if (!this.hill) this.build();
    this.hill.update(dt);
    this.hill.ev.length = 0;
  }
}
