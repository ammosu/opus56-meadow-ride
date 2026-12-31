import { tr } from '../locale.js';
import * as THREE from 'three';
import { lakeUniforms, lakeWeather, lightShaft } from './lake-weather.js';
import { Hill } from '../island/colossus/hill.js';
import { boneGeo } from '../island/colossus/skin.js';
import { worldMat } from '../render/glsl.js';

// 湖心的深水讓單車無法抵達。只共用輪廓和步態，不建立戰鬥、攀爬或碰撞。
export class LakeWatcher {
  constructor(lake, scene) {
    this.lake = lake;
    this.uniforms=lakeUniforms();
    this.nextWave=0;
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);
  }

  prepare() {
    if (this.model) return this.model;
    const { x, z, level } = this.lake;
    const hill = new Hill({ height: () => level - 3 });
    hill.reset(x, z, 1.9);
    this.shaft=lightShaft(this.uniforms);
    this.group.add(this.shaft);
    const material = worldMat({
      uniforms:this.uniforms,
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
      fs: `uniform vec4 uShaft;
        in vec4 vMt;
        in vec3 vW,vN;
        void main(){
          vec3 a=mix(vec3(.14,.13,.095),vec3(.54,.49,.38),vMt.x);
          a=mix(a,vec3(.12,.21,.05),vMt.w);
          Surf s=Surf(a,normalize(vN),.85,vMt.y,.85,vec3(0),vec3(.4,1.,1.)*vMt.z,farShade(vW));
          float altitude=vW.y-uShaft.z;
          float edge=dot(vW.xz-uShaft.xy,vec2(.735,-.678))+.45*(altitude-21.);
          float lit=uShaft.w*(1.-smoothstep(6.,32.,abs(edge)))*smoothstep(3.,26.,altitude);
          vec3 sun=a*vec3(1.,.77,.42)*lit*(.19+.65*max(normalize(vN).y,0.));
          oC=vec4(aerial(light(s,vW)+sun,vW),1.);
        }`
    });
    for (const bone of hill.bones) {
      const { G } = boneGeo(hill, bone, bone === hill.by.halo ? .65 : 1.2);
      const mesh = new THREE.Mesh(G, material);
      mesh.matrixAutoUpdate = false;
      mesh.matrix = bone.m;
      this.group.add(mesh);
    }
    // 先備好模型，等原本的可見距離判定通過，才讓劇情讀到 hill。
    this.model = hill;
    return hill;
  }

  update(dt, rider, game) {
    const distance = Math.hypot(rider.x - this.lake.x, rider.z - this.lake.z);
    this.near = distance < 600;
    if (game?.state === 'ride' && game.W3.zone !== 'city') {
      if (this.echo > 0 && (this.echo -= dt) <= 0) {
        game.sound.event({ type: 'watcherCall' });
        game.input.rumble(.24, 300);
        game.ui.say(tr("湖心傳來回音"), 3.5, tr("低低的，像有人跟著車鈴哼了一聲。"));
      }
      if (game.story.on && game.story.dl.st === 'ride' && game.jn.st === 'down') {
        this.stepsIn = (this.stepsIn ?? 23) - dt;
        if (this.stepsIn <= 0) {
          this.stepsIn = 67;
          game.sound.event({ type: 'watcherSteps', near: this.near });
        }
      }
    } else this.echo = 0;
    // 第三趟雨後的長直線離湖心約兩公里，回山的收據鏡頭也要看得見。
    const east=game?.story?.on && game.story.dl.n===2 && !game.extras.rides.active;
    this.group.visible = distance < (east ? 2700 : 1800);
    if (!this.group.visible) {
      this.uniforms.uShaft.value.w=0;
      for(const wave of this.uniforms.uSteps.value)wave.z=10;
      return;
    }
    if (!this.hill) this.hill = this.prepare();
    this.hill.update(dt);
    lakeWeather(this,dt,game);
    this.hill.ev.length = 0;
  }
}
