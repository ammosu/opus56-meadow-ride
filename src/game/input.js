// 輸入：鍵盤滑鼠、手把、觸控合成同一份指令。模擬按鍵與自動騎也走這裡。
import { clamp } from '../core/noise.js';
import { pullDistance, touchFloor, touchHop, cancelHop } from './extras/controls.js';
// 每個實體按鈕只發出一個邊緣事件。作用由目前的畫面決定。
const padKey = { 0:'PadA', 1:'PadB', 2:'PadX', 3:'KeyC', 8:'KeyP', 9:'Escape',
  12:'PadU', 13:'PadD', 14:'PadL', 15:'PadR' };
export class Input {
  constructor(el,bike) {
    this.k = new Set(); this.pressed = new Set(); this.any = false; this.mx = 0; this.my = 0; this.wheel = 0; this.drag = false; this.out = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }; this.device = globalThis.matchMedia?.('(pointer:coarse)').matches ? 'touch' : 'key'; this.touch = { steer: 0, pedal: 0, brake: 0, hop: false, on: false, ids: new Map() }; this.padPrev = []; this.lookX = 0; this.lookY = 0;
    /* 瀏覽器只准在真正的手勢裡開聲音（iOS 要等手指放開） */ for (const n of ['keydown', 'pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(n, () => this.gesture?.(), { capture: true, passive: true }); addEventListener('gamepadconnected', () => { this.device = 'pad'; });
    addEventListener('keydown', e => { if (e.target.closest?.('input')) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (!e.repeat) { this.pressed.add(e.code); this.any = true; this.k.add(e.code); } this.device = 'key'; });
    addEventListener('keyup', e => this.k.delete(e.code)); this.letGo = () => {
      this.k.clear(); this.pressed.clear();
      this.drag = this.any = false;
      this.tap = dn = null;
      this.mx = this.my = this.panX = this.panY = this.wheel = 0;
      T.ids.clear();
      T.steer = T.pedal = T.brake = T.hopTime = 0;
      cancelHop(bike);
      T.hop = false;
    }; addEventListener('blur', this.letGo);
    el.addEventListener('mousedown', e => { this.drag = true; this.any = true; }); /* 點一下（沒有拖曳）＝對焦 */ let dn = null; el.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', e => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 6) this.tap = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; dn = null; }); addEventListener('mouseup', () => this.drag = false); addEventListener('mousemove', e => { if (this.drag || document.pointerLockElement) { this.mx += e.movementX; this.my += e.movementY; } }); addEventListener('wheel', e => this.wheel += Math.sign(e.deltaY), { passive: true }); el.addEventListener('contextmenu', e => e.preventDefault());
    // 觸控：左半邊橫向滑＝轉向；右半邊按住＝踩、往下拉＝煞車、往上撥＝跳；雙指拖曳＝看
    const T = this.touch; const upd = () => { T.steer = 0; T.pedal = 0; T.brake = 0; T.hop = false;
      if (this.free) return; // 雙指縮放時抬起一指，不把另一指當成轉向或起跳。
      for (const t of T.ids.values()) { if (t.left) T.steer = clamp((t.x - t.x0) / 62, -1, 1); else { const dy = pullDistance(t.y - t.y0, T.floor - t.y0); if (dy > 46) T.brake = clamp((dy - 46) / 60, .25, 1); else T.pedal = 1; if (dy < -46) { if (!t.up) { t.up = true; T.hopTime = 8/60; } } else if (dy > -20) t.up = false; } } };
    el.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); this.any = true; T.on = true; T.floor = touchFloor(el); this.device = 'touch'; for (const t of e.changedTouches) T.ids.set(t.identifier, { x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, left: t.clientX < innerWidth / 2 }); upd(); }, { passive: false }); el.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); /* 相片模式：單指看、雙指縮放與平移 */ if (this.free) { const a = [...T.ids.values()].slice(0, 2), sp = () => a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0, d0 = sp(); let dx = 0, dy = 0; for (const t of e.changedTouches) { const q = T.ids.get(t.identifier); if (q) { dx += t.clientX - q.x; dy += t.clientY - q.y; q.x = t.clientX; q.y = t.clientY; } } if (a.length > 1) { this.wheel -= (sp() - d0) / 22; this.panX = (this.panX || 0) + dx / 2; this.panY = (this.panY || 0) + dy / 2; } else { this.mx -= dx; this.my -= dy; } return; } for (const t of e.changedTouches) { const q = T.ids.get(t.identifier); if (q) { q.x = t.clientX; q.y = t.clientY; } } upd(); }, { passive: false }); const end = e => { for (const t of e.changedTouches) T.ids.delete(t.identifier); upd(); }; el.addEventListener('touchend', end); el.addEventListener('touchcancel', e => {
      // 系統中斷上撥時，不能把尚未消耗的跳躍帶回遊戲。其他手指仍可轉向。
      for (const t of e.changedTouches) if (T.ids.get(t.identifier)?.up) {
        T.hopTime=0;
        cancelHop(bike);
      }
      dn = this.tap = null;
      end(e);
    });
  }
  // 震動：手把用雙馬達，手機用短震（iPhone 的瀏覽器不支援，會略過）
  rumble(k, ms) { k = clamp(k, 0, 1); if (this.device === 'pad') { const g = this.gamepad; g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: k, weakMagnitude: k * .6 })?.catch?.(() => { }); } else if (this.device === 'touch' && k > .3) navigator.vibrate?.(Math.round(8 + 22 * k)); }
  take(code) { const h = this.pressed.has(code); this.pressed.delete(code); return h; }
  read(dt=1/60) {
    const k = this.k, o = this.out, d = (...c) => c.some(x => k.has(x)) ? 1 : 0; o.pedal = d('KeyW', 'ArrowUp'); o.brake = d('KeyS', 'ArrowDown'); o.rear = d('KeyX', 'ControlLeft'); o.steer = d('KeyD', 'ArrowRight') - d('KeyA', 'ArrowLeft'); o.sprint = !!d('ShiftLeft', 'ShiftRight'); o.hop = !!d('Space') || this.pressed.has('Space'); this.pressed.delete('Space'); /* 兩格之間按放的跳也算 */ o.pitch = o.brake ? .6 : 0; this.lookX = this.lookY = 0;
    const T = this.touch; if(touchHop(T,dt)) o.hop=true; if (T.on) { o.pedal = Math.max(o.pedal, T.pedal); o.brake = Math.max(o.brake, T.brake); if (T.steer) o.steer = T.steer; }
    const gp = this.gamepad; if (gp) { const b = i => gp.buttons[i]?.value || 0, a = i => { const v = gp.axes[i] || 0; return Math.abs(v) < .12 ? 0 : (v - Math.sign(v) * .12) / .88; }; if (a(0) || b(7) || b(0) || b(6)) this.device = 'pad'; if (a(0)) o.steer = Math.sign(a(0)) * Math.pow(Math.abs(a(0)), 1.35); o.pedal = Math.max(o.pedal, b(7)); o.brake = Math.max(o.brake, b(6)); o.rear = Math.max(o.rear, b(4)); o.sprint ||= b(5) > .5 || b(10) > .5; o.hop ||= b(0) > .5; if (a(1)) o.pitch = a(1); this.lookX = a(2); this.lookY = a(3);
      gp.buttons.forEach((q, i) => {
        if (q.pressed && !this.padPrev[i]) {
          this.any = true;
          if (i < 17) this.device = 'pad';
          if (padKey[i]) this.pressed.add(padKey[i]);
        }
        this.padPrev[i] = q.pressed;
      });
      /* 選單裡左搖桿推過一半算一格 */ const ax = [Math.round(gp.axes[0] || 0), Math.round(gp.axes[1] || 0)], A0 = this.axPrev || [0, 0]; if (ax[0] && ax[0] !== A0[0]) this.pressed.add(ax[0] > 0 ? 'PadR' : 'PadL'); if (ax[1] && ax[1] !== A0[1]) this.pressed.add(ax[1] > 0 ? 'PadD' : 'PadU'); this.axPrev = ax; }
    if (this.waitForJumpRelease) { this.waitForJumpRelease = o.hop; o.hop = false; }
    o.back = o.brake > .5; return o;
  }
}
