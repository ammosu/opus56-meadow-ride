import { tr } from '../locale.js';
// 記住使用者最後看的位置。旋轉時即使碰到圖邊，也不改寫原來的中心。
const centers=new WeakMap();
function move(frame,left,top){
  frame.scrollTo(left,top);
  const center=centers.get(frame);
  center.x=frame.scrollLeft+frame.clientWidth/2;
  center.y=frame.scrollTop+frame.clientHeight/2;
}

// 看板和觀景台共用同一張解碼後的照片。放大時只移動檢視區，不再取圖。
export function postcard(image){
  const viewer=document.createElement('dialog');
  viewer.id='viewer';
  viewer.setAttribute('aria-label',tr("冰舌觀景台紀念照"));
  viewer.innerHTML=`${tr("<div class=\"photo-window\"></div>\n    <form method=\"dialog\">\n      <span>冰舌觀景台</span>\n      <button type=\"button\" aria-pressed=\"false\">原尺寸</button>\n      <button autofocus>關閉照片</button>\n    </form>")}`;
  const frame=viewer.firstElementChild;
  const caption=viewer.querySelector('span'),zoom=viewer.querySelector('button');
  image.alt=tr("深色山脊之間，藍白冰舌伸向漂滿碎冰的湖面");
  image.draggable=false;
  frame.append(image);
  document.body.append(viewer);
  let drag;
  function recenter(){
    drag=null;
    const center=centers.get(frame);
    if(center)frame.scrollTo(center.x-frame.clientWidth/2,center.y-frame.clientHeight/2);
  }
  const resize=new ResizeObserver(recenter);
  function detail(on){
    drag=null;
    viewer.classList.toggle('detail',on);
    zoom.ariaPressed=String(on);
    zoom.textContent=on?tr("看全圖"):tr("原尺寸");
    caption.textContent=on?tr("拖曳看細節"):tr("冰舌觀景台");
    // 從冰舌與湖面交界開始，保留整幅照片的可達範圍。
    if(on){
      if(!centers.has(frame))centers.set(frame,{x:image.naturalWidth/2,y:image.naturalHeight*.62});
      recenter();
      resize.observe(frame);
    }else{
      resize.disconnect();
      frame.scrollTo(0,0);
    }
  }
  zoom.onclick=()=>detail(!viewer.classList.contains('detail'));
  viewer.onclose=()=>{
    detail(false);
    centers.delete(frame);
  };
  frame.onpointerdown=e=>{
    if(!viewer.classList.contains('detail')||!e.isPrimary||e.button!==0)return;
    e.preventDefault();
    frame.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX+frame.scrollLeft,y:e.clientY+frame.scrollTop};
  };
  frame.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    move(frame,drag.x-e.clientX,drag.y-e.clientY);
  };
  // 由指標事件平移照片，避免瀏覽器把下一次點按當成停止慣性捲動。
  frame.addEventListener('touchmove',e=>{
    if(e.cancelable&&viewer.classList.contains('detail'))e.preventDefault();
  },{passive:false});
  frame.onlostpointercapture=frame.onpointercancel=frame.onpointerup=e=>{
    if(e.pointerId===drag?.id)drag=null;
  };
  return viewer;
}

export function panPhoto(viewer,x,y,device){
  if(!viewer?.open||!viewer.classList.contains('detail'))return;
  const caption=viewer.querySelector('span');
  const hint=device==='pad'?tr("右搖桿移動"):device==='key'?tr("方向鍵移動"):tr("拖曳看細節");
  if(caption.textContent!==hint)caption.textContent=hint;
  if(x||y){
    const frame=viewer.firstElementChild;
    move(frame,frame.scrollLeft+x,frame.scrollTop+y);
  }
}
