// 手指或滾輪能把仍有焦點的選項捲出畫面。鍵盤和手把先讓它回到可讀的位置。
export function pressMenuButton(button) {
  const r = button.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const visible = y => button.contains(document.elementFromPoint(x, y));
  if (!visible(r.top + r.height / 4) || !visible(r.bottom - r.height / 4)) {
    button.scrollIntoView({block:'center', inline:'nearest'});
    return;
  }
  button.click();
}

// 一指已在畫布上踩踏時，瀏覽器不一定替另一指送出 click。
// 只處理多指觸控，單指、鍵盤、滑鼠與手把仍走原生按鈕。
export function bindRideTap(button, enabled) {
  let start;
  const changed = e => Array.from(e.changedTouches).find(t => t.identifier === start?.identifier);
  const inside = t => button.contains(document.elementFromPoint(t.clientX,t.clientY));
  button.addEventListener('touchstart', e => {
    if (e.touches.length < 2 || !enabled()) return;
    if (e.cancelable) e.preventDefault();
    start = !start && e.changedTouches.length === 1 ? e.changedTouches[0] : null;
  }, {passive:false});
  button.addEventListener('touchmove', e => {
    const t = changed(e);
    if (t && (!inside(t) || Math.hypot(t.clientX-start.clientX,t.clientY-start.clientY)>12)) start=null;
  }, {passive:true});
  button.addEventListener('touchcancel', () => { start=null; });
  button.addEventListener('touchend', e => {
    const t = changed(e);
    if (!t) return;
    start=null;
    if (e.cancelable) e.preventDefault();
    if (enabled() && inside(t)) button.click();
  }, {passive:false});
}
