// 配樂：依場景換曲，淡入淡出；循環曲用兩個播放器交疊接頭。檔案邊播邊下載，載不到就回到合成的長音。
// 曲子由 OpenAI Sound 產生，見 ASSETS.md。
export const CUES = { home: 1, ride_a: 1, ride_b: 1, rain: 0, skyway: 1, city: 1, garden: 1, meet: 0, ending: 0 }; // 1＝循環
const LAP = 4, GAIN = .8, url = k => `${import.meta.env?.BASE_URL ?? './'}music/${k}.m4a`;
// 現在該放哪一首；null＝留給風聲
export function cueOf(g) {
  const on = g.story?.on, d = on ? g.story.dl : null, j = g.jn, sc = g.story?.sc?.kind;
  if (g.look) return 'ending';
  if (sc === 'rain') return 'rain';
  if (g.state === 'title' || sc === 'opening' || d?.st === 'order') return 'home';
  if (g.mode !== 'journey') return g.hour > 19.5 || g.hour < 4.6 ? null : g.hour > 14 ? 'ride_b' : 'ride_a';
  if (g.W3.zone === 'city') {
    const c = j.city, s = c.path.s; if (c.meet) return 'meet';
    return s > c.path.garden && s < c.path.south + 30 ? 'garden' : 'city';
  }
  if (j.st === 'launch' || j.st === 'cross') return 'skyway';
  if (j.st === 'isle') return j.city?.visit || j.city?.received ? null : 'skyway';
  if (j.st === 'dock') return null; // 充能時聽石環
  return d && (d.n === 2 || d.n === 3) ? 'ride_b' : 'ride_a';
}
export class Music {
  constructor(snd) { this.s = snd; this.pool = []; this.k = null; this.bad = {}; this.v = 0; }
  // 一定要在按鍵當下呼叫：手機只准這時候解鎖播放器
  open() {
    if (this.pool.length || typeof Audio === 'undefined') return; const c = this.s.ctx;
    if (!c.createMediaElementSource) return;
    this.bus = c.createGain(); this.bus.gain.value = 0; this.bus.connect(this.s.master);
    for (let i = 0; i < 3; i++) {
      const a = new Audio(), g = c.createGain(); a.preload = 'auto'; g.gain.value = 0; c.createMediaElementSource(a).connect(g).connect(this.bus);
      const q = { a, g: g.gain, k: null, t: 0, to: 0 }; a.onerror = () => { if (q.k) { this.bad[q.k] = 1; q.k = null; if (this.cur === q) this.cur = null; } };
      a.muted = true; a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='; a.play()?.catch(() => { }); this.pool.push(q);
    }
  }
  fade(q, v, t) { q.to = v; const c = this.s.ctx, x = q.g; x.cancelScheduledValues(c.currentTime); x.setTargetAtTime(v, c.currentTime, t / 3); q.t = v ? 0 : t + .5; }
  play(k, t) {
    const old = this.cur; if (old) this.fade(old, 0, t);
    // 挑沒在用的；都在淡出就用最快結束的那個
    const q = this.pool.filter(q => q !== old).sort((a, b) => (a.k ? a.t : -1) - (b.k ? b.t : -1))[0];
    q.k = k; q.a.muted = false; q.a.src = url(k); q.g.cancelScheduledValues(0); q.g.value = 0; q.a.play()?.catch(() => { }); this.fade(q, 1, t); this.cur = q;
  }
  stop(t = 3) { if (this.cur) this.fade(this.cur, 0, t); this.cur = null; }
  // 回傳合成長音該剩多少（有曲子時退掉）
  update(dt, want, on, duck = 1) {
    if (!this.pool.length) return 1;
    for (const q of this.pool) if (q.k && !q.to && (q.t -= dt) <= 0) { q.a.pause(); q.k = null; }
    this.s.set(this.bus.gain, on ? GAIN * duck : 0, .6);
    if (!on) { this.off = (this.off || 0) + dt; if (this.off > 2 && this.cur) { this.stop(.1); this.k = null; } return 1; }
    this.off = 0; const c = this.cur, left = c ? c.a.duration - c.a.currentTime : 0;
    if (c && !CUES[c.k] && !(c.a.ended || left < .1)) { // 不循環的讓它收完，除非已經出發或到了下一段大場面
      if (want === c.k || !/^(ride|ending|skyway)/.test(want || '')) return 0;
    }
    if (want !== this.k) { this.k = want; if (want && !this.bad[want]) this.play(want, c ? 3.5 : 1.8); else this.stop(5); }
    else if (c && CUES[c.k] && left < LAP) this.play(c.k, LAP);
    else if (c && !CUES[c.k] && c.a.ended) { this.stop(.1); }
    return this.cur ? 0 : 1;
  }
  sleep(h) { for (const q of this.pool) if (q.k) h ? q.a.pause() : q.a.play()?.catch(() => { }); }
}
