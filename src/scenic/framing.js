import {Quaternion,Vector3} from 'three';
import {smooth} from '../core/noise.js';

const headOffset=new Vector3(),reach=new Vector3(0,.064,-.17);
const stopReach=new Vector3(0,.047,-.172);

// 高樓和杉幹在廣角畫面邊緣容易向外倒。光軸略抬，取景窗向下移，
// 以天際線與握把兩道視線固定構圖。保留車身的側傾，天空與場景共用同一投影。
function shiftLens(camera,angle,upper,lower){
  const tan=Math.tan(camera.fov*Math.PI/360),s=Math.sin(angle),c=Math.cos(angle);
  const scale=(c+lower*tan*s)*(c+upper*tan*s);
  camera.rotateX(angle);
  const offset=(lower*c-s/tan)*(c+upper*tan*s)-lower;
  const h=1/scale,w=h*camera.aspect;
  // 首次啟用反向深度時渲染器會重算投影。取景偏移要由相機保留。
  camera.setViewOffset(camera.aspect,1,(camera.aspect-w)/2,(1-h*(1+offset))/2,w,h);
}

// 用相機空間算手套到左右和下方視錐面的距離。車把轉向與車身側傾可能同時發生，
// 只量握把中心會漏掉貼近畫面邊緣的指節。手動環顧時將取景交還給騎士。
const eyeRotation=new Quaternion(),hand=new Vector3();
function fitCockpit(cam,rig,bike){
  const camera=cam.cam;
  // cam.fw 也受轉把影響。只依主動環顧退讓，急彎時才不會突然失去補償。
  const weight=(1-smooth(.025,.16,Math.abs(cam.ox)))*(1-smooth(.025,.18,Math.abs(cam.oy-.1)));
  if(!weight)return;
  const projection=camera.projectionMatrix.elements;
  const slope=.98/projection[0],bottom=(.98-projection[9])/projection[5];
  const radius=bike==='trail'?.105:.097;
  const sideNorm=Math.hypot(1,slope),baseNorm=Math.hypot(1,bottom);
  eyeRotation.copy(camera.quaternion).invert();
  let left=0,right=0,low=-Infinity;
  for(const {s,c} of rig.gripL){
    hand.copy(c).applyMatrix4(rig.fork.matrixWorld).sub(camera.position).applyQuaternion(eyeRotation);
    let d=s*hand.x+slope*hand.z+radius*sideNorm;
    let lower=bottom*hand.z-hand.y+radius*baseNorm;
    if(bike==='road'){
      // 下彎把端塞在握點後下方，轉向時會比手更靠近鏡頭。以其包圍球補足視野。
      hand.set(s*.011,-.145,.159).add(c).applyMatrix4(rig.fork.matrixWorld)
        .sub(camera.position).applyQuaternion(eyeRotation);
      d=Math.max(d,s*hand.x+slope*hand.z+.019*sideNorm);
      lower=Math.max(lower,bottom*hand.z-hand.y+.019*baseNorm);
    }
    // 轉向時最低點從一手換到另一手。用平滑上界保留兩側餘量，避免眼高瞬間反轉。
    const band=.13,overlap=Math.max(0,band-Math.abs(low-lower));
    low=Math.max(low,lower)+overlap*overlap/(4*band);
    // 在邊界前後約兩公分內平滑接手，避免踩踏時鏡頭突然頓一下。
    const excess=.5*(d+Math.sqrt(d*d+.0004));
    if(s<0)left=excess;
    else right=excess;
  }
  // 單側超界由平移與後退分攤，兩側同時超界才需要較大的後退量。
  camera.translateX((right-left)*.5*weight);
  const back=(left+right)*.53/slope;
  camera.translateZ(back*weight);
  // 取景窗可能已為遠景向下偏移，扣掉後退所留的空間才調整眼高。
  const drop=low-bottom*back;
  camera.translateY(-.5*(drop+Math.sqrt(drop*drop+.0004))*weight);
}

export function frameRide(cam,rig,bike,tour){
  const camera=cam.cam,route=tour.route;
  if(route.glacier&&camera.view?.enabled)camera.clearViewOffset();
  if(cam.mode!=='first'||tour.p.crash){
    if((route.river||route.forest)&&camera.view?.enabled)camera.clearViewOffset();
    return;
  }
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
  // 單腳撐地時骨盆離開座墊，直幅視點跟著上身往車頭移。重新踩踏時平順退回。
  const parked=rig.st.foot*forward*(1-smooth(.54,.94,camera.aspect));
  if(parked){
    camera.position.addScaledVector(headOffset.copy(stopReach).applyQuaternion(rig.root.quaternion),
      parked*(bike==='road'?.56:1));
  }
  // 站起來踩時，視點跟著上身往前，保留前輪與膝蓋之間的空間。
  const standing=rig.st.stand*forward;
  const upright=wide*standing;
  camera.translateZ(-.084*(standing-upright));
  if(bike==='road')camera.translateZ(-.070*portrait*forward);
  // 海岸直式的俯視角較大。沿最後一段路緩慢抬頭，保留燈塔頂端和握把。
  const coast=route.id==='coast';
  const cape=coast?smooth(1290,1440,tour.metres):0;
  // 河濱出發時把拱橋與竹節塔留在操作列下方，隨第一個長彎平順回到巡航視角。
  const skyline=route.river?1-smooth(105,248,tour.metres):0;
  const bend=skyline*wide*smooth(0,62,tour.metres);
  camera.position.y-=.058*skyline*upright;
  // 彎把上方多留一點空間看過護欄。寬螢幕減少抬升，避免把端貼住下緣。
  const seaview=coast&&bike==='road'?(1-cape)*forward:0;
  camera.position.y+=(.072-.03*wide)*seaview;
  const arrival=route.glacier?.126:route.river?0:route.forest?smooth(920,960,tour.metres)*.105:
    cape*(bike==='road'?.18:.158);
  // 白浪岬靠右站踩時，平把車的身體前傾會讓塔尖超出寬螢幕。
  const tilt=(route.river?.165:.09)+arrival*(coast?1:1-.42*standing);
  const shore=coast?(.074+cape*(bike==='road'?.206:.15))*(1-wide):0;
  const riverView=skyline*(.151-(.042-.037*standing)*wide)+.105*bend;
  const pitch=(-.215+tilt*wide+.083*portrait+shore+riverView)*forward+(.03-.015*wide)*seaview;
  camera.rotateX(pitch-.035*standing-.22*overBar-(bike==='road'?.005:.051)*upright);
  // 平把比彎把寬，依螢幕比例保留兩手外緣。轉頭不切換焦距。
  const gripView=bike==='trail'?.79:bike==='city'?.745:.565+.17*skyline;
  const minFov=2*Math.atan(gripView/camera.aspect)*180/Math.PI;
  const extra=(bike==='road'?13:bike==='city'?21:23)*portrait;
  const margin=bike==='road'?0:3*portrait;
  // 保留上緣操作列下方的空間。窄手機本來就有較大的垂直視野，
  // 只有窄彎把在約 3:5 直式時需額外留白。
  const narrow=bike==='road'?smooth(.44,.56,camera.aspect)*smooth(.78,.62,camera.aspect):0;
  const coastFov=(coast&&bike==='road'?5-3*cape:6*cape)+11*cape*(wide+narrow);
  const riverFov=skyline*(10+4*wide)+5*bend;
  // 山屋位於末彎左側。直式稍偏頭看入口，眼位同步向右移，讓雙手仍留在車架兩側。
  const yard=route.forest?smooth(913,956,tour.metres)*forward:0;
  const canopy=route.forest?wide*(forward-yard):0;
  if(canopy)camera.rotateX(.064*canopy);
  const glance=yard*(1-smooth(.5,.94,camera.aspect));
  if(yard){
    camera.rotateX(yard*(.083*wide+(bike==='road'?.203:.163)*(1-wide)));
    camera.translateZ(.065*glance);
    camera.translateX(.143*glance);
    camera.rotateY(.172*glance);
    camera.rotateZ(.061*glance);
  }
  const yardFov=yard*(11*wide+(bike==='road'?19:9)*(1-wide));
  const deck=route.glacier?smooth(916,957,tour.metres)*forward:0;
  const deckFov=deck*(4+wide+(bike==='road'?14*(1-smooth(.62,.94,camera.aspect)):0));
  if(route.glacier&&camera.aspect<1.22){
    // 窄畫面在湖岸右彎隨遠端路線偏頭，讓眼前的車把仍在路中央。
    const s=tour.metres;
    const curve=Math.atan((route.bend(s+54)-route.bend(s))/54)-route.yaw(s)-Math.PI/2;
    const lake=smooth(-.06,.245,curve)*(1-smooth(.54,1.22,camera.aspect))*(1-smooth(865,920,s))*forward;
    camera.translateZ(.044*lake);
    camera.translateX(-.11*lake);
    camera.rotateY(-.155*lake);
    camera.rotateZ(-.052*lake);
  }
  camera.fov=Math.min(121,cam.fov-14*wide+Math.max(extra,minFov-82+margin)+3*standing+3*upright+coastFov+riverFov+yardFov+5*canopy+deckFov);
  // 直幅過彎時讓眼位跟著車把，減少急彎中前輪的左右晃動。
  camera.translateX(-.37*tour.p.lean*forward*(1-smooth(.88,1.65,camera.aspect)));
  if(route.river)shiftLens(camera,.14*forward*wide,.61,-.74);
  else if(route.forest)shiftLens(camera,(.16+.046*wide)*forward,.53*wide-.055,-.29-.38*wide);
  else if(deck&&!tour.done){
    // 靠近棧台逐步扶正相框，保留兩手寬度及橫向選線的餘裕。
    shiftLens(camera,deck*(.226-.092*wide),-.053+.26*wide,-.33-.34*wide);
  }
  else camera.updateProjectionMatrix();
  fitCockpit(cam,rig,bike);
}
