import * as T from 'three';
import {shadow} from './materials.js';

// 第一人稱隱藏的頭和軀幹也要投影。用關節間的橢球投出整體輪廓，
// 不必在每層陰影圖重畫衣料、頭盔與手套的細網格。
export class RiderShadow {
  constructor(group){
    const mesh=this.mesh=new T.InstancedMesh(new T.SphereGeometry(1,10,7),shadow(false),12);
    mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    this.axis=new T.Vector3();
    this.up=new T.Vector3(0,1,0);
    this.part=new T.Object3D();
    this.head=new T.Vector3();
    this.back=new T.Vector3();
  }
  segment(a,b,r,depth=r){
    const {part,axis,up,mesh}=this;
    axis.subVectors(b,a);
    part.scale.set(r,axis.length()*.5+r*.6,depth);
    part.position.lerpVectors(a,b,.5);
    part.quaternion.setFromUnitVectors(up,axis.normalize());
    part.updateMatrix();
    part.matrix.premultiply(this.root);
    mesh.setMatrixAt(mesh.count++,part.matrix);
  }
  update(rig){
    this.mesh.visible=rig.fp;
    if(!rig.fp)return;
    this.mesh.count=0;
    this.root=rig.root.matrixWorld;
    const j=rig.J;
    this.head.set(0,.13,-.012).applyQuaternion(j.hq).add(j.hb);
    this.back.copy(j.mid);this.back.z+=.09;
    this.segment(j.hip,j.mid,.154,.12);
    this.segment(j.mid,j.neck,.185,.13);
    this.segment(j.neck,this.head,.112,.134);
    this.segment(this.back,j.neck,.134,.15);
    for(let i=0;i<2;i++){
      this.segment(j.sh[i],j.el[i],.054);
      this.segment(j.el[i],j.wr[i],.042);
      this.segment(j.hp[i],j.kn[i],.085);
      this.segment(j.kn[i],j.ak[i],.054);
    }
    this.mesh.instanceMatrix.needsUpdate=true;
  }
}
