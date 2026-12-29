import {Vector3} from 'three';
import {smooth} from '../core/noise.js';

const headOffset=new Vector3(),reach=new Vector3(0,.064,-.17);

export function frameRide(cam,rig,bike,tour){
  if(cam.mode!=='first'||tour.p.crash)return;
  const camera=cam.cam,route=tour.route;
  // 寬螢幕稍微俯視車頭，窄螢幕則保留兩手的寬度。
  const wide=Math.min(1,Math.max(0,(camera.aspect-.8)/.65));
  // 4:5 到方形的畫面原本和窄手機一樣俯視，卻沒有額外的垂直視野。
  const portrait=smooth(.5,.78,camera.aspect)*(1-smooth(.84,1.38,camera.aspect));
  // 俯身靠近車把。轉頭時回到頭部位置，避免看穿肩膀。
  const forward=1-cam.fw;
  camera.position.y-=rig.tourDrop*forward;
  // 窄畫面沿車架往前探，讓前輪越過龍頭。回頭時交回頭部視點。
  const overBar=(1-wide)*forward;
  camera.position.addScaledVector(headOffset.copy(reach).applyQuaternion(rig.root.quaternion),overBar);
  camera.position.y-=(bike==='road'?.179:.136)*portrait*forward;
  // 站起來踩時，視點跟著上身往前，保留前輪與膝蓋之間的空間。
  const standing=rig.st.stand*forward;
  const upright=wide*standing;
  camera.translateZ(-.084*(standing-upright));
  if(bike==='road')camera.translateZ(-.070*portrait*forward);
  // 燈塔進入視線後，寬螢幕逐漸抬頭；手動轉頭沿用原本的視角。
  const arrival=route.glacier?.126:route.river?0:route.forest?smooth(920,960,tour.metres)*.105:
    smooth(1290,1440,tour.metres)*(bike==='road'?.18:.112);
  const tilt=(route.river?.165:.09)+arrival*(1-.42*standing);
  camera.rotateX((-.215+tilt*wide+.083*portrait)*forward-.035*standing-.22*overBar-(bike==='road'?.005:.051)*upright);
  // 平把比彎把寬，依螢幕比例保留兩手外緣。轉頭不切換焦距。
  const gripView=bike==='trail'?.79:bike==='city'?.745:.565;
  const minFov=2*Math.atan(gripView/camera.aspect)*180/Math.PI;
  const extra=(bike==='road'?13:bike==='city'?21:23)*portrait;
  const margin=bike==='road'?0:3*portrait;
  camera.fov=Math.min(121,cam.fov-14*wide+Math.max(extra,minFov-82+margin)+3*standing+3*upright);
  camera.updateProjectionMatrix();
}
