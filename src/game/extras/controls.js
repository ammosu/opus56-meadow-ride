import { tr } from '../../locale.js';
// 右手下拉原本 46px 開始、106px 煞到底。只有底邊空間不夠才縮短，仍留一小段防手震。
export function pullDistance(dy, room) {
  if (dy <= 0 || room >= 115) return dy;
  const full = Math.max(12, room - 9, room * .84);
  return dy * (106 / full);
}

// 按下那一刻才量，旋轉後會重新讀取。移動手指和每格更新都不讀樣式。
export function touchFloor(el) {
  const bottom = parseFloat(getComputedStyle(el).getPropertyValue('--ex-home'));
  return innerHeight - (bottom || 0);
}

// 以秒計算上滑的蓄力長度。保留 60 Hz 時原本 8 格的手感。
export function touchHop(touch,dt){
  if(!(touch.hopTime>0))return false;
  const left=touch.hopTime-dt;
  touch.hopTime=left>dt*.5?left:0;
  return true;
}

export function cancelHop(bike){
  if(!bike)return;
  bike._hop=false;
  bike.hopBuf=bike.hopHold=0;
}

export function firstPad() {
  let pads;
  try { pads = navigator.getGamepads?.(); } catch { return; }
  if (pads) for (let i = 0; i < pads.length; i++)
    if (pads[i] && pads[i].connected !== false) return pads[i];
}
export function padInUse(pad){
  return pad.buttons.some(b => b.pressed || b.value > .20) ||
    pad.axes.some((a,n) => n < 4 && Math.abs(a) > .4);
}

export class RideControls {
  constructor(game, pauseOnDrop = () => true) {
    this.g = game;
    this.pauseOnDrop = pauseOnDrop;
    this.fallback = game.input.device;
    // 從另一頁按 A 進來時，同一次確認不可接著開始章節。
    this.release = !!firstPad()?.buttons[0]?.pressed;
    if (this.release) game.input.device = 'pad';
    const note = this.note = document.createElement('span');
    note.className = 'ex-pause';
    note.setAttribute('role','status');
    note.hidden = true;
    game.ui.menu.prepend(note);
    addEventListener('gamepaddisconnected', e => this.drop(e.gamepad?.index));
    addEventListener('blur', () => { this.blurred = true; this.pause(); });
    addEventListener('focus', () => { this.blurred = false; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); });
  }
  clear() {
    const i = this.g.input;
    // A 直接確認時只忽略這次跳躍。下坡先捏好的 LT 和轉向要立刻有效。
    if (i.gamepad?.buttons[0]?.pressed) i.waitForJumpRelease = true;
    i.letGo();
  }
  photo(on) {
    // 取景和騎乘共用畫布。換模式時，留在螢幕上的手指必須重新按下才接手。
    const i = this.g.input, t = i.touch;
    i.free = on;
    i.tap = null;
    i.drag = false;
    i.mx = i.my = i.panX = i.panY = i.wheel = 0;
    t.ids.clear();
    t.steer = t.pedal = t.brake = t.hopTime = 0;
    t.hop = false;
    if ('fwd' in t) t.fwd = 0;
  }
  menu(on) {
    const g = this.g;
    if (on === g.ui.menuOn) return;
    this.clear();
    // H 只藏騎乘介面。選單開著時照常操作，繼續騎再回到原本的狀態。
    if (on) {
      this.hidden = g.hideUI;
      g.hideUI = false;
      // 蓄力時中斷，鬆開按鈕不該留下一次待發的跳躍。
      cancelHop(g.phys);
    } else {
      g.hideUI = this.hidden;
      this.note.hidden = true;
    }
  }
  pause(lost = false) {
    const g = this.g;
    // 標題和暫停選單都能翻開送貨簿。
    g.extras?.book?.cancelReset();
    if (g.auto || g.simInput || g.state !== 'ride') return;
    if (g.input.gamepad || lost) this.release = true;
    if (g.ui.menuOn) {
      this.clear();
      // 切回視窗或接回手把後，第一次確認不可直接重設章節。
      if (g.ui.sure) {
        g.ui.at = null;
        g.ui.move(0, 0);
      }
      if (!lost && !this.note.hidden) return;
    } else g.toggleMenu(true);
    this.note.hidden = false;
    this.note.textContent = lost ? tr("手把已斷線") : tr("已暫停");
  }
  drop(index) {
    if (this.index == null || index != null && index !== this.index) return;
    const i = this.g.input;
    this.index = i.gamepad = null;
    i.padPrev = [];
    i.axPrev = null;
    if (i.device === 'pad') i.device = this.fallback;
    if (this.pauseOnDrop()) this.pause(true);
    else this.release = true;
  }
  // 放在 keys 之前。就算瀏覽器漏了斷線通知，也要在物理更新前停好。
  poll() {
    const i = this.g.input;
    if (i.device !== 'pad') this.fallback = i.device;
    // 標題上的空白鍵、A 或往上滑只負責開始。保留同時踩著的踏板和煞車。
    if (this.g.state==='title') i.waitForJumpRelease = true;
    const pad = firstPad();
    if (this.index != null && this.index !== pad?.index) this.drop(this.index);
    this.index = pad?.index;
    // 遊戲留在背景時仍可能讀到別的程式正在用的手把。
    if (this.blurred || document.hidden) {
      if (pad) this.release = true;
      i.gamepad = null;
      return;
    }
    if (pad && this.release) {
      // 接回來那一刻，還壓著的 A、B、扳機或搖桿都不是一次新的輸入。
      // 只等遊戲有讀取的兩支搖桿。有的手把其他軸靜止時也不會歸零。
      if (padInUse(pad)) {
        const text = tr("先放開手把按鈕和搖桿");
        if (!this.note.hidden && this.note.textContent !== text) this.note.textContent = text;
        i.gamepad = null;
        return;
      }
      this.release = false;
      if (!this.note.hidden) this.note.textContent = tr("已暫停");
    }
    i.gamepad = pad;
  }
}
