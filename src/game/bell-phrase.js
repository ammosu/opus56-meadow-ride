import { tr } from '../locale.js';

// Keep a short phrase per handoff. Use simulation time so pausing also pauses the reply.
export class BellPhrase {
  constructor() {
    this.beats = [];
    this.next = 0;
    this.flash = 0;
  }
  tap(t) {
    if (this.next || t > 5.6 || this.beats.length >= 3) return false;
    if (this.beats.length && t - this.beats.at(-1) < .24) return false;
    // Shorten the pause for late taps, keeping the rhythm intact before the receipt.
    const span = t - (this.beats[0] ?? t);
    const start = Math.min(Math.max(2.95,t+.9),7.9-span);
    if (start-t < .65) return false;
    this.beats.push(t);
    this.start = start;
    return true;
  }
  update(t,dt) {
    this.flash = Math.max(0,this.flash-dt);
    // A lone lamp still comes on for a player who never rings.
    if (!this.beats.length && t>=4.65) {
      this.start=t;
      this.beats.push(t);
      this.automatic=true;
    }
    if (this.next>=this.beats.length || t<this.start+this.beats[this.next]-this.beats[0]) return false;
    this.next++;
    this.flash=.21;
    return true;
  }
}

export function echoHint(device) {
  if (device==='pad') return tr("連按幾下 X，等窗邊回應");
  if (device==='touch') return tr("點幾下車鈴，等窗邊回應");
  return tr("連按幾下 E，等窗邊回應");
}
