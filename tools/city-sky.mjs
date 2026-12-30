import { Group, MeshDepthMaterial, Scene, Vector3 } from 'three';

// 純幾何檢查不建立整座浮游島。提供 CityWorld 與 SkyProps 共用的材質參數。
export function citySky() {
  return { u: { uHeart: { value: new Vector3() }, uStill: { value: 0 } } };
}

// 會逐格更新的測試還需要戶外陰影副本，以及進入深處時切換顯示的圖層。
export function cityLayers() {
  const layer = () => ({ group: new Group() });
  return {
    sky3: { ...citySky(), rooms() {} },
    P: { W: 1280, H: 720, shScene: new Scene(), landShadows: new Group() },
    grass: layer(), props: layer(), life: layer(), terrain: layer(), islands: layer(), fx: layer(),
    story: { on: true, world: { ...layer(), mat: { shadowMat: new MeshDepthMaterial() } }, dl: { log: [{}, { q: 1 }] } }
  };
}
