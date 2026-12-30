import { Vector3 } from 'three';

const point = new Vector3();

// 眼前只畫第一人稱手腳。鏡頭拉開後，拍到的應該是完整車手。
export function showPhotoRider(camera, rig) {
  const p = camera.cam.position;
  const close = p.distanceTo(camera.pos) < .16 ||
    p.distanceTo(point.setFromMatrixPosition(rig.head.matrixWorld)) < .26 ||
    p.distanceTo(point.setFromMatrixPosition(rig.pack.matrixWorld)) < .27;
  rig.setFirst(close, camera.fw);
}
