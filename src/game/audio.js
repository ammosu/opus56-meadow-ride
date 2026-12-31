import { tr } from '../locale.js';
// 環境與單車用 Samples。保留合成器供載入中、缺檔與特殊事件使用。
import { Samples } from './samples.js';
import { Music } from './music.js';
import { Dialogue } from './dialogue.js';
import { meeting } from './words.js';
import { acoustics, CityAudio, freewheel } from './city-audio.js';
import { clamp, sat, lerp, rng } from '../core/noise.js';
const VOL = .46, /* 環境聲留在限幅器門檻之下，落地與摔車才有力道 */ SR = 44100, TAU = Math.PI * 2;
// 一顆粒子：短雜訊過帶通，急起緩落；尾巴繞回開頭，整段可以無縫循環
function grain(d, R, at, f, q, len, amp) {
  const w = TAU * f / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0, n = len * SR | 0, N = d.length, o = at * SR | 0, rise = Math.max(2, Math.min(n * .12, 60)), fall = 1 / (n * .24); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < n; i++) { const x = (R() * 2 - 1) * (i < rise ? i / rise : Math.exp((rise - i) * fall)), y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[(o + i) % N] += y * amp; }
}
// 泡泡：頻率往上滑的短阻尼振盪，許多顆疊起來就是水聲
function bubble(d, R, at, f, len, amp) { const n = len * SR | 0, N = d.length, o = at * SR | 0; let ph = R() * 6; for (let i = 0; i < n; i++) { const k = i / n; ph += TAU * f * (1 + k * .7) / SR; d[(o + i) % N] += Math.sin(ph) * Math.min(1, k * 14) * Math.exp(-k * 4.5) * amp; } }
const wave = (R, n) => { const t = Array.from({ length: n }, R); return k => { const x = ((k % 1) + 1) % 1 * n, i = x | 0, f = x - i, s = f * f * (3 - 2 * f); return t[i % n] * (1 - s) + t[(i + 1) % n] * s; }; }; // 會循環的慢雜訊
const level = (d, rms) => { let e = 0; for (const v of d) e += v * v; const k = rms / Math.sqrt(e / d.length + 1e-12); for (let i = 0; i < d.length; i++) { const v = d[i] * k; d[i] = v / (1 + Math.abs(v) * .5); } };
const big = R => Math.pow(R(), 3) * 1.6 + .12; // 大小懸殊才像真的草和土
const MAKE = {
  white: [4, 1, (R, d) => { for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }],
  brown: [6, 1, (R, d) => { let v = 0; for (let i = 0; i < d.length; i++) { v = (v + (R() * 2 - 1) * .035) * .996; d[i] = v * 2.4; } const n = SR * .2 | 0; for (let i = 0; i < n; i++) { const k = i / n; d[d.length - n + i] = d[d.length - n + i] * (1 - k) + d[i] * k; } }],
  // 風：同樣的底噪，但帶著一陣一陣的亂流
  wind: [9, 1, (R, d) => { MAKE.brown[2](R, d); const a = wave(R, 11), b = wave(R, 47); for (let i = 0; i < d.length; i++) { const k = i / d.length; d[i] *= .35 + .85 * a(k) + .45 * b(k) * a(k); } }],
  // 輪子掃過整片草：一叢一叢，密度忽高忽低
  rustle: [6, 1, (R, d) => { const den = wave(R, 19); for (let i = 0; i < 1500; i++) { const t = R(); if (R() > .25 + den(t)) continue; grain(d, R, t * 6, 1300 * Math.pow(6, R()), .8 + R() * 1.4, .006 + .045 * R() * R(), big(R)); } level(d, .2); }],
  // 單根草莖彈過輻條與小腿
  stems: [6, 1, (R, d) => { for (let i = 0; i < 110; i++) { const t = R() * 6, f = 1100 * Math.pow(3.4, R()); grain(d, R, t, f, 1.6, .004 + .01 * R(), big(R) * 1.6); if (R() < .4) grain(d, R, t + .012 + R() * .02, f * 1.3, 1.4, .02 + R() * .03, big(R) * .6); } level(d, .13); }],
  // 小徑的乾土與細石
  crunch: [5, 1, (R, d) => { for (let i = 0; i < 1500; i++) grain(d, R, R() * 5, 900 * Math.pow(6, R()), 1 + R() * 1.5, .0015 + .006 * R(), big(R)); for (let i = 0; i < 60; i++) grain(d, R, R() * 5, 420 + 900 * R(), 1.8, .008 + .012 * R(), big(R) * 1.8); level(d, .18); }],
  water: [7, 1, (R, d) => { const den = wave(R, 23); for (let i = 0; i < 620; i++) { const t = R(); if (R() > .3 + den(t)) continue; bubble(d, R, t * 7, 280 * Math.pow(6.5, R()), .012 + .06 * R(), big(R) * .7); } for (let i = 0; i < 700; i++) grain(d, R, R() * 7, 600 * Math.pow(6, R()), .7, .02 + .07 * R(), big(R) * .8); level(d, .2); }],
  // 一圈曲柄的鏈節聲、一圈後輪的棘輪聲
  link: [1, 1, (R, d) => { for (let k = 0; k < 32; k++) { const t = (k + (R() - .5) * .3) / 32 + .001; grain(d, R, t, 2400 + 2600 * R(), 2, .004 + .003 * R(), .5 + .7 * R()); grain(d, R, t + .008, 1500 + 700 * R(), 1.5, .006, .3 * R()); } level(d, .12); }],
  ratch: [.5, 1, (R, d) => { const N = 27; for (let k = 0; k < N; k++) { const o = (k / N * d.length + (R() - .5) * 20) | 0, a = .6 + .4 * R(); for (let i = 0; i < 260 && o + i < d.length; i++) d[Math.max(0, o + i)] += (R() * 2 - 1) * Math.exp(-i / 34) * a; } }],
  // 夜裡的蟋蟀：五隻各唱各的，三四個音節一組；遠處還有一片細碎的長鳴
  night: [8, 2, (R, l, r) => { for (let c = 0; c < 5; c++) { const f = 3900 + 340 * c + R() * 160, n = 11 + c * 2 + (R() * 3 | 0), syl = 3 + (R() * 2 | 0), gap = .026 + R() * .006, pan = c / 4, a = .5 + .7 * R(), off = R() * 8, miss = 2 + (R() * n | 0); for (let k = 0; k < n; k++) { if (k === miss) continue; for (let s = 0; s < syl; s++) { const t = (off + k * 8 / n + (R() - .5) * .02 + s * gap) % 8, g = a * (.6 + .4 * s / syl); grain(l, R, t, f, 24, .022, g * Math.cos(pan * 1.57) * 5); grain(r, R, t + .0003, f, 24, .022, g * Math.sin(pan * 1.57) * 5); } } } for (let k = 0; k < 8 * 38; k++) { const t = k / 38, a = .5 * (.6 + .4 * Math.sin(t * TAU / 4)); grain(l, R, t, 3150, 14, .02, a); grain(r, R, t + .009, 3260, 14, .02, a); } level(l, .1); level(r, .1); }],
  // 白天的蚱蜢：一段一段的沙沙振翅
  day: [9, 2, (R, l, r) => { for (let c = 0; c < 4; c++) { const f = 5600 + R() * 2400, pan = c / 3, rate = 48 + R() * 26; for (let ph = 0; ph < 3; ph++) { const t0 = (ph * 3 + R() * 1.6 + c * .7) % 9, L = .5 + R() * 1.1, n = L * rate | 0, a = .4 + R() * .6; for (let k = 0; k < n; k++) { const e = Math.sin(Math.PI * Math.min(1, k / n * 1.15 + .05)) * a * (.7 + .5 * R()); grain(l, R, (t0 + k / rate) % 9, f, 2.2, .009, e * Math.cos(pan * 1.57)); grain(r, R, (t0 + k / rate) % 9, f, 2.2, .009, e * Math.sin(pan * 1.57)); } } } level(l, .09); level(r, .09); }],
  // 曠野的殘響：沒有牆，只有遠處山坡回來的一點霧
  space: [2.4, 2, (R, l, r) => { for (const d of [l, r]) { let v = 0; for (let i = 900; i < d.length; i++) { const t = i / SR; v += ((R() * 2 - 1) - v) * lerp(.42, .10, Math.min(1, t)); d[i] = v * Math.exp(-t * 2.9) * Math.min(1, (i - 900) / 2600); } level(d, .0042); /* 能量約等於 1，殘響才不會比原音大 */ } }],
};
const RAW = {}; const make = k => { if (RAW[k]) return RAW[k]; const [sec, ch, f] = MAKE[k], d = Array.from({ length: ch }, () => new Float32Array(sec * SR | 0)); f(rng(7 + k.length * 31 + k.charCodeAt(0)), ...d); return RAW[k] = d; };
export class Sound {
  constructor() { this.on = true; this.music = true; this.ctx = null; this.acc = 0; }
  // 先取得裝置取樣率並暫停。載地形時依序合成，直到第一次按鍵才接聲源與喇叭。
  async prep() {
    const AC = window.AudioContext || window.webkitAudioContext;
    this.buffers = {};
    try {
      if (AC) {
        this.primed = new AC();
        if (this.primed.state === 'running') await this.primed.suspend();
      }
    } catch { this.primed = null; }
    for (const k in MAKE) {
      await new Promise(done => setTimeout(done, 0));
      if (this.primed) this.buffers[k] ??= this.buffer(this.primed, k);
      else make(k);
    }
  }
  buffer(c, k) {
    const d = make(k);
    // 殘響的取樣率一定要跟裝置相同。
    const b = c.createBuffer(d.length, d[0].length, k === 'space' ? c.sampleRate : SR);
    d.forEach((x, i) => b.getChannelData(i).set(x));
    return b;
  }
  loadSamples() {
    this.samples ??= new Samples(this);
    return this.samples.ready;
  }
  pause(on) { this.paused = on; this.sleep(document.hidden); }
  sleep(hidden) {
    this.hidden = hidden;
    hidden ||= this.paused;
    this.score?.sleep(hidden);
    const c = this.ctx;
    if (c?.suspend && c.state !== 'closed' && !c.startRendering) {
      if (!hidden && !this.on) {
        this.targets.delete(this.master.gain);
        this.master.gain.cancelScheduledValues(c.currentTime);
        this.master.gain.setValueAtTime(0, c.currentTime);
      }
      (hidden ? c.suspend() : c.resume()).catch(() => {});
    }
  }
  // 聲音出任何問題都不該讓遊戲停下來
  start(ctx) { if (this.dead) return; try { this.open(ctx); } catch (e) { this.dead = true; this.ctx = null; console.warn(tr("聲音無法啟動"), e.message); } }
  open(ctx) {
    if (this.ctx) { if (!this.paused && !this.hidden && this.ctx.state !== 'running') this.ctx.resume?.()?.catch?.(() => { }); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!ctx && !AC) return; const c = this.ctx = ctx || this.primed || new AC(), R = this.R = rng(7);
    if (c === this.primed && c.state !== 'running') c.resume()?.catch(() => {});
    this.B = c === this.primed ? this.buffers : {};
    for (const k in MAKE) this.B[k] ??= this.buffer(c, k);
    const G = v => { const g = c.createGain(); g.gain.value = v; return g; }, F = (type, f, q = .7) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; }; this.G = G; this.F = F;
    this.targets = new WeakMap();
    this.master = G(this.on ? VOL : 0); const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 10; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .18; this.master.connect(F('highpass', 42)).connect(lim).connect(G(.85)).connect(c.destination);
    const cv = c.createConvolver(); cv.normalize = false; cv.buffer = this.B.space; this.rev = G(1); this.rev.connect(cv).connect(G(.55)).connect(this.master);
    const loop = this.loop = (k, chain, pan) => { const s = c.createBufferSource(); s.buffer = this.B[k]; s.loop = true; const g = G(0), f = []; let n = s; for (const a of chain) { const x = F(...a); n.connect(x); n = x; f.push(x); } n.connect(g); let P; if (pan != null) { P = c.createStereoPanner(); P.pan.value = pan; g.connect(P).connect(this.master); } else g.connect(this.master); s.start(0, R() * s.buffer.duration * .9); return { s, out:g, g: g.gain, f, r: s.playbackRate, pan: P?.pan }; };
    this.windL = loop('wind', [['bandpass', 320, .5], ['highpass', 130]], -.6); this.windR = loop('wind', [['bandpass', 380, .5], ['highpass', 140]], .6); this.hiss = loop('white', [['bandpass', 2600, .5]]); this.blow = loop('rustle', [['highpass', 1500], ['lowpass', 5200]], -.2);
    this.leaf = loop('rustle', [['highpass', 900], ['lowpass', 7200]], .12); this.stem = loop('stems', [['highpass', 500]], .2); this.tyre = loop('brown', [['lowpass', 210, .7], ['highpass', 70]]); this.grit = loop('crunch', [['highpass', 380], ['lowpass', 6500]]); this.skid = loop('crunch', [['bandpass', 1100, .5]]);
    this.rat = loop('ratch', [['bandpass', 3300, .9]]); this.chain = loop('link', [['highpass', 1300]], .08); this.bugs = loop('night', []); this.bugs2 = loop('day', []); this.water = loop('water', [['lowpass', 5200]], 0);
    // 島：雜訊激發的三個低頻共振，慢慢漲落
    this.hum = loop('brown', [['lowpass', 70, .8], ['highpass', 34]]); this.hum2 = loop('brown', [['bandpass', 78, 9]]); this.hum3 = loop('brown', [['bandpass', 118, 12]], -.3);
    this.nextBird = 2; this.nextBleat = 3; this.pad(); if (!ctx) { this.dialogue = new Dialogue(this); this.score = new Music(this); this.score.open(); this.loadSamples(); if (this.paused || this.hidden) this.sleep(this.hidden); }
  }
  pad() { const c = this.ctx; this.padG = this.G(0); const lp = this.F('lowpass', 620); this.padG.connect(lp); lp.connect(this.master); const s = this.G(.5); lp.connect(s).connect(this.rev); this.mus = this.G(0); this.mus.connect(this.F('lowpass', 1900)).connect(this.rev); const m2 = this.G(.35); this.mus.connect(m2).connect(this.master); this.osc = [0, 1, 2, 3].map(i => { const a = c.createOscillator(), b = c.createOscillator(), g = this.G(.05); a.type = 'triangle'; b.type = 'sine'; b.detune.value = 7; a.connect(g); b.connect(g); g.connect(this.padG); a.start(); b.start(); return { a, b, g }; }); this.ch = 0; this.chT = 0; this.noteT = 5; }
  // 配樂偶爾落下的一兩個音：像很遠的鋼琴，從當下的和弦裡挑
  note(f, g, at = 0) { const c = this.ctx, t = c.currentTime + at; for (const [m, a, d] of [[1, 1, 3.4], [2.003, .28, 1.6], [3.01, .10, .7]]) { const o = c.createOscillator(), e = c.createGain(); o.frequency.value = f * m; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * a, t + .012); e.gain.exponentialRampToValueAtTime(1e-4, t + d); o.connect(e).connect(this.mus); o.start(t); o.stop(t + d + .05); } }
  set(p, v, t = .08) {
    // 已經朝同一個值漸近時，不必再排一次相同的事件。
    if (this.targets.get(p) === v) return;
    this.targets.set(p, v);
    p.setTargetAtTime(v, this.ctx.currentTime, t);
  }
  burst({ f = 800, q = .8, d = .1, g = .3, type = 'bandpass', f2, buf = 'white', at = 0, pan, rev = 0, rate = 1, send }) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), b = this.B[buf]; s.buffer = b; s.playbackRate.value = rate; const F = this.F(type, f, q); if (f2) { F.frequency.setValueAtTime(f, t); F.frequency.exponentialRampToValueAtTime(f2, t + d); } const G = c.createGain(); G.gain.setValueAtTime(0, t); G.gain.linearRampToValueAtTime(g, t + .004); G.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(F).connect(G); let o = G; if (pan) { o = c.createStereoPanner(); o.pan.value = pan; G.connect(o); } o.connect(this.master); if (send) o.connect(send); if (rev) { const r = this.G(rev); o.connect(r).connect(this.rev); } s.start(t, this.R() * Math.max(0, b.duration - (d + .1) * rate), (d + .05) * Math.max(1, rate)); }
  // 雜訊吹出來的共鳴：有音高但帶氣聲，像風吹過很大的玻璃杯
  glass(f, at, d, g) { const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), Q = 55; s.buffer = this.B.white; s.loop = true; const a = this.F('bandpass', f, Q), b = this.F('bandpass', f * 1.002, Q * .5), e = c.createGain(), k = g * Math.sqrt(22050 * Q / f); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(k, t + d * .16); e.gain.exponentialRampToValueAtTime(k * .002, t + d); s.connect(a).connect(b).connect(e); e.connect(this.rev); const m = this.G(.6); e.connect(m).connect(this.master); s.start(t, this.R() * 3); s.stop(t + d + .1); }
  event(e, p) {
    if (!this.ctx) return;
    if(e.city && (e.type==='bell'||e.type==='doorbell')){
      (this.rooms??=new CityAudio(this)).ring(e.city,e.type==='doorbell');return;
    }
    if (this.samples?.event(e, p)) return;
    const R = this.R, soft = p?.surf === 'grass' || !p?.surf, ground = p?.surf === 'water' ? 'water' : soft ? 'rustle' : 'crunch', B = o => this.burst(o); switch (e.type) {
      case 'watcherSteps':
        for (const at of [0, 1.65, 3.4]) {
          B({ f: 155, f2: 52, q: .9, d: 1.1, g: e.near ? 1 : .48, type: 'lowpass', buf: 'brown', at });
          B({ f: 370, f2: 105, q: .6, d: .48, g: .22, buf: 'crunch', at });
        }
        break;
      case 'watcherCall':
        B({ f: 134, f2: 62, q: 2, d: 3.6, g: .77, type: 'lowpass', buf: 'brown' });
        for (const f of [124, 186, 249]) this.glass(f, .12, 3.8, .12);
        break;
      case 'land': { const k = sat(e.imp / 8); B({ f: 130, f2: 55, q: .7, d: .22, g: .5 + k, type: 'lowpass', buf: 'brown' }); /* 避震油壓的一口氣 */ B({ f: 620, f2: 260, q: .7, d: .16, g: .10 + .22 * k, at: .02 }); B({ f: soft ? 2600 : 1700, q: .4, d: .20 + .14 * k, g: .35 + .8 * k, buf: ground }); /* 鏈條拍在後叉上 */ for (let i = 0; i < 2 + 2 * k; i++) B({ f: 2300 + 900 * R(), q: 1.6, d: .03, g: (.10 + .16 * k) / (1 + i), at: .05 + i * .055 + R() * .015 }); break; }
      case 'hop': B({ f: 420, f2: 900, q: .6, d: .12, g: .16 }); B({ f: 2200, q: .5, d: .14, g: .30, buf: ground }); break;
      case 'shift': B({ f: 3100, q: 2, d: .035, g: .55 }); B({ f: 1500, q: 1.6, d: .05, g: .50, at: .035 + R() * .02 }); B({ f: 2600, q: 1.2, d: .05, g: .22, at: .08 }); break;
      case 'splash': B({ f: 1100 + 900 * R(), q: .5, d: .22, g: .55, buf: 'water', rate: 1 + R() * .5 }); B({ f: 3000, q: .5, d: .10, g: .05 }); break;
      case 'crash': B({ f: 200, f2: 70, q: .6, d: .4, g: 1.2, type: 'lowpass', buf: 'brown' }); B({ f: 1800, q: .4, d: .5, g: 1.1, buf: ground }); for (let i = 0; i < 5; i++) B({ f: 900 + 2400 * R(), q: 1.4, d: .05, g: .22 / (1 + i * .5), at: .04 + i * .07 + R() * .04 }); break;
      case 'thud': { const k = sat(e.v / 7); /* 身體撞地：悶的一聲，加上衣服擦過草 */ B({ f: 150, f2: 62, q: .7, d: .20, g: .35 + .8 * k, type: 'lowpass', buf: 'brown' }); B({ f: 1500, f2: 700, q: .4, d: .28, g: .25 + .55 * k, buf: ground, at: .02 }); break; }
      case 'slide': B({ f: 900 + 700 * R(), q: .5, d: .10, g: .10 + .30 * e.k, buf: 'white', rate: .8 + .4 * R() }); break;
      /* 彎過得漂亮：輪胎咬住再彈出來的一口風，不是得分音效 */ case 'carve': { const k = sat(e.k / 2); B({ f: 380, f2: 1500, q: .6, d: .50, g: 1.4 + 2.0 * k, rev: .15 }); break; }
      case 'bump': B({ f: 260, f2: 100, q: .8, d: .15, g: .6, type: 'lowpass', buf: 'brown' }); B({ f: 2100, q: 1.4, d: .035, g: .10, at: .02 }); break;
      case 'beacon': [196, 293.7, 392, 587.3].forEach((f, i) => this.glass(f, i * .22, 5 + i * .4, .05)); this.glass(98, 0, 4.5, .06); B({ f: 60, q: 2, d: 3.5, g: .8, type: 'lowpass', buf: 'brown' }); B({ f: 500, f2: 2600, q: .5, d: 1.4, g: .07, buf: 'rustle', rev: .6 }); break;
      /* 倒數是木頭輕敲，出發多一口風 */ case 'count': B({ f: 820, q: 4, d: .10, g: 2.6, rev: .25 }); B({ f: 2300, q: 2.5, d: .03, g: .5 }); break; case 'go': B({ f: 1240, q: 4, d: .13, g: 3.2, rev: .3 }); B({ f: 820, q: 4, d: .14, g: 2, at: .006, rev: .3 }); B({ f: 500, f2: 2400, q: .6, d: .6, g: .5 }); break;
      case 'flush': for (let i = 0; i < 9; i++) B({ f: 900 + 500 * R(), q: .7, d: .06, g: .05, at: i * .048 + R() * .04 }); break;
      case 'wings': for (let i = 0; i < 8; i++) B({ f: 420 + 160 * R(), f2: 260, q: .7, d: .11, g: .20 * e.k / (1 + i * .12), at: i * .19 + R() * .02, pan: e.pan, rev: .2 }); break;
      case 'bleat': this.bleat(e.k, e.pan); break;
      /* 錨座：電容柱升起來的悶響，加一聲越來越高的共鳴；跳板與門從地裡推出來；穿過導流環的一口風 */
      case 'charge': { const f = 146.8 * Math.pow(2, [0, 0, 2, 4, 7, 9, 12, 14, 16][e.k] / 12); this.glass(f, .05, 2.6, .07); this.glass(f * 1.5, .16, 2.0, .035); B({ f: 90, f2: 150, q: 1.2, d: .55, g: .9, type: 'lowpass', buf: 'brown' }); B({ f: 1700, q: 2.2, d: .05, g: .9, at: .42 }); break; }
      case 'gate': B({ f: 70, f2: 48, q: 1, d: 2.6, g: 1.3, type: 'lowpass', buf: 'brown' }); B({ f: 420, f2: 700, q: .8, d: 2.2, g: .35, buf: 'crunch', rate: .6 }); B({ f: 180, f2: 80, q: .9, d: .35, g: 1.4, type: 'lowpass', buf: 'brown', at: 2.2 }); break;
      case 'freewheel': freewheel(this); break;
      /* 車鈴：兩下黃銅。遠的那一聲慢、低、帶長長的殘響 */ case 'bell': for (const [at, k] of [[0, 1], [.13, .8]]) { [2093, 3140, 4710, 6280].forEach((f, i) => this.glass(f * (1 + .002 * i), at, 1.7 - i * .3, .10 * k / (1 + i * .9))); B({ f: 5200, q: 2, d: .02, g: .35 * k, at }); } break;
      case 'buckle':
        B({f:4200,q:2,d:.24,g:.11,at:0});
        this.glass(1670,.2,.16,.105);this.glass(2490,.22,.11,.055);break;
      case 'bucket':
        for(const at of (e.knock ? [0,.23] : [0,.48,.83])){
          this.glass(394,at,.26,.09);this.glass(808,at,.14,.058);
          B({f:1800,q:2,d:.028,g:.08,at});
        }break;
      case 'cargoBell':
        this.glass(1568,0,.42,.046); this.glass(2352,.052,.32,.025);
        this.glass(1581,.155,.31,.029); break;
      case 'bellFar':
        if(e.cracked)B({f:2600,q:1,d:.23,g:.13,at:0});
        [523.3, 784.9, 1046.5, 1568].forEach((f, i) => this.glass(f, i * .05, 6 - i * .8, .055 / (1 + i * .6))); this.glass(261.6, .1, 6, .05); break;
      case 'clink': for (let i = 0; i < 5; i++) this.glass(2600 + 2400 * R(), i * .045 + R() * .03, .35, .05 + .10 * sat(e.k * 3)); break; case 'rattle': if (e.glass) { this.glass(2900 + 1700 * R(), 0, .22, .018 + .045 * sat(e.k)); if (R() < .5) this.glass(3600 + 1900 * R(), .03 + .03 * R(), .18, .012 + .03 * sat(e.k)); } else B({ f: 320 + 160 * R(), f2: 180, q: .9, d: .07, g: .10 + .25 * sat(e.k), type: 'lowpass', buf: 'brown' }); break; /* 綁帶繃緊：短短一聲往上扯的吱嘎 */ case 'strain': B({ f: 300 + 80 * R(), f2: 620 + 160 * e.k, q: 5, d: .20, g: .5 + .6 * sat(e.k), buf: 'crunch', rate: .7 }); B({ f: 1500, f2: 2300, q: 7, d: .13, g: .14 + .2 * sat(e.k), at: .05 }); if (e.glass) this.glass(3100 + 900 * R(), .06, .2, .03); break; case 'jolt': B({ f: 210, f2: 90, q: .8, d: .18, g: .5 + sat(e.k * 3), type: 'lowpass', buf: 'brown' }); B({ f: 900, q: .5, d: .12, g: .25, buf: 'crunch' }); break;
      case 'hoop': B({ f: 260, f2: 1900, q: .7, d: .42, g: 1.3, rev: .3 }); B({ f: 1500, f2: 320, q: .7, d: .60, g: .9, at: .22, rev: .3 }); this.glass(293.7 * Math.pow(2, [0, 2, 4, 7, 9][e.k % 5] / 12), .08, 2.4, .05); break;
    }
  }
  // 羊叫：帶鋸齒的喉音過三個共振峰，每秒抖八次
  bleat(k, pan) { const c = this.ctx, R = this.R, t = c.currentTime, lamb = R() < .3, f0 = lamb ? 330 + R() * 60 : 190 + R() * 60, d = (lamb ? .45 : .7) + R() * .35, o = c.createOscillator(), v = c.createOscillator(), vg = this.G(f0 * .07), am = this.G(.7), ag = this.G(.3), env = this.G(0), n = c.createBufferSource(), ng = this.G(.22), P = c.createStereoPanner(), lp = this.F('lowpass', 900 + 3200 * k), s = this.G(.5); o.type = 'sawtooth'; n.buffer = this.B.white; v.frequency.value = 7.4 + R() * 1.8; o.frequency.setValueAtTime(f0 * .92, t); o.frequency.linearRampToValueAtTime(f0 * 1.06, t + d * .25); o.frequency.linearRampToValueAtTime(f0 * .88, t + d); v.connect(vg).connect(o.frequency); v.connect(ag).connect(am.gain); o.connect(am); n.connect(ng).connect(am); for (const [f, q, g] of [[lamb ? 900 : 680, 4, 1], [lamb ? 1500 : 1180, 5, .6], [2750, 6, .28]]) { const F = this.F('bandpass', f, q), g1 = this.G(g); am.connect(F).connect(g1).connect(env); } const g = 1.1 * k; env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(g, t + .06); env.gain.setValueAtTime(g, t + d * .7); env.gain.linearRampToValueAtTime(0, t + d); P.pan.value = clamp(pan || 0, -1, 1); env.connect(lp).connect(P); P.connect(this.master); P.connect(s).connect(this.rev); for (const x of [o, v, n]) { x.start(t); x.stop(t + d + .02); } }
  // 鳥：一個振盪器走完整句，三種句型。雲雀的長顫音、兩聲一組的哨音、短促的下滑音
  bird(k = 1) { if (this.samples?.bird(k)) return; const c = this.ctx, R = this.R, t0 = c.currentTime + .02, o = c.createOscillator(), g = this.G(0), far = R(), kind = R(), P = c.createStereoPanner(), lp = this.F('lowpass', lerp(7500, 3600, far)), s = this.G(.35 + far * .7), G = this.G(lerp(.115, .038, far) * k); P.pan.value = R() * 1.8 - .9; let t = t0; const syl = (a, b, d, v = 1) => { o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.012, d * .3)); g.gain.setValueAtTime(v, t + d * .55); g.gain.linearRampToValueAtTime(0, t + d); t += d; };
    if (kind < .45) { for (let m = 0; m < 4 + R() * 4; m++) { const f = 2900 + R() * 2200, up = .8 + R() * .5, d = .035 + R() * .05, n = 3 + (R() * 5 | 0); for (let i = 0; i < n; i++) { syl(f, f * up, d, .6 + .4 * R()); if (R() < .5) syl(f * 1.12, f * .9, d * .6, .5); t += .012 + R() * .02; } } } else if (kind < .72) { const f = 2100 + R() * 900; for (let i = 0; i < 2 + R() * 2; i++) { syl(f * 1.18, f * 1.12, .16); t += .05; syl(f, f * .94, .24, .9); t += .22 + R() * .15; } } else { const f = 3400 + R() * 1500; for (let i = 0; i < 2 + R() * 4; i++) { syl(f * 1.2, f * .7, .05 + R() * .03); t += .07 + R() * .06; } }
    o.connect(g).connect(lp).connect(G).connect(P); P.connect(this.master); P.connect(s).connect(this.rev); o.start(t0); o.stop(t + .1); }
  // 每秒更新三十次就夠，手機省一點
  update(dt, p, env) {
    const c = this.ctx; if (!c) return; this.acc += dt; if (this.acc < 1 / 31) return; dt = this.acc; this.acc = 0; const S = (a, v, t) => this.set(a, v, t); S(this.master.gain, this.on && !env.mute ? VOL : 0, .15); const v = p.speed, g = p.ground, w = env.gust, nt = env.night, rs = env.rest || 0, /* 喘口氣的路段：風退下去，鳥與遠方的島浮上來 */ sw = (1 - .50 * rs) * Math.pow(v / 17, 2) * (1 + .45 * (p.flow || 0)) /* 氣勢越足，風越灌耳 */, gr = (p.surf === 'grass' ? p.grass : 0) + 1.1 * (p.bush || 0), wet = p.surf === 'water', stone = p.surf === 'gravel', path = p.surf === 'path';
    const city=env.city, x=city?acoustics(city):null, out=env.card?.154:(x?.out??1);
    if(city) (this.rooms??=new CityAudio(this)).update(city,p,x);
    else this.rooms?.quiet();
    if (city && this.dialogue && !this.cityVoices) {
      this.cityVoices = this.dialogue.preload(...meeting.map(row => row[2]));
    }
    const breeze=out+(x?.deck||0)*.529;
    const slip = Math.max(p.skid * 1.1, (p.wash || 0) * 3.4) * sat(v / 5) * g;
    const bank = this.samples;
    const duck = bank?.focus(v,slip) ?? 1;
    const rush = sw * duck * (1 - .26 * (bank?.fade('grasswind') ?? 0) * sat((v-8)/7));
    /* 停著聽到的是微風拂過草叢，不是耳邊的轟轟聲：慢的時候低頻收小、往上移，草聲放大；騎快了才變成灌耳的風 */ const calm = 1 - sat(v / 5), wl = 1 - .50 * calm; S(this.windL.g, (.11 + .26 * w) * wl * (1 - .3 * rs)*breeze + rush * (.147 + .803*breeze)); S(this.windR.g, (.11 + .24 * w) * wl * (1 - .3 * rs)*breeze + rush * (.147 + .753*breeze)); S(this.windL.f[0].frequency, 240 + v * 34 + w * 160 + calm * 260); S(this.windR.f[0].frequency, 270 + v * 38 + w * 130 + calm * 330); S(this.windL.r, .85 + v * .03); S(this.windR.r, .8 + v * .032); S(this.hiss.g, Math.pow(v / 20, 2) * (.018+.072*breeze));
    // 單車聲隨草量、路面、踩踏與抓地力變化。只有對應素材就緒後才收掉合成層。
    const leg = p.cad > 8 ? 1 + .3 * Math.cos(p.crank * 2) : 1;
    bank?.update(p, env, out, x, leg, gr, slip, duck);
    if (!bank?.replaced) {
      S(this.blow.g, (bank?.wind ?? 1)*out*(.02 + w * .10 + calm * (.03 + w * .16)), .5);
      const tyre = bank?.tyre ?? 1, stream = bank?.water ?? 1;
      S(this.leaf.g, tyre * out * g * sat(v / 9) * gr * (.12 + .80 * gr) * leg, .05);
      S(this.stem.g, tyre * out * g * sat(v / 2.2) * gr * lerp(.75, .4, sat(v / 10)) * leg);
      S(this.tyre.g, tyre * g * sat(v / 10) * (gr ? .28 : .34) * (1 - .45 * rs));
      S(this.grit.g, tyre * g * sat(v / 8) * Math.max(path ? .44 : stone ? .75 : wet ? 0 : .04, .80 * (p.loose || 0))*out);
      if (tyre) {
        S(this.leaf.r, .72 + v * .04);
        S(this.leaf.f[0].frequency, (700 + v * 55) * (1 - .30 * (p.wetK || 0)));
        S(this.stem.r, clamp(.45 + v * .11, .4, 1.9));
        S(this.tyre.f[0].frequency, 120 + v * 14);
        S(this.grit.r, (stone || p.loose > .4 ? .55 : .8) + v * .045);
      }
      S(this.skid.g, slip * (bank?.skid ?? 1), .04);
      S(this.rat.g, p.cad < 8 && v > .6 ? .55 * (bank?.rat ?? 1) : 0, .03);
      if (!bank || bank.rat) S(this.rat.r, clamp(v / (2 * Math.PI * .37) * .5, .05, 5), .05);
      S(this.chain.g, p.cad > 8 ? (.16 + .10 * Math.cos(p.crank * 2)) * (bank?.chain ?? 1) : 0, .04);
      if (!bank || bank.chain) S(this.chain.r, clamp(p.cad / 60, .2, 2), .06);
      S(this.water.g, Math.max(wet ? stream * sat(v / 6) * .9 : 0,
        tyre * (p.wetK || 0) * sat(v / 9) * .34 * g, stream * (env.nearWater || 0) * .42*out,
        (bank?.rain ?? 1) * (this.rain || 0) * .8*out), .25);
      S(this.water.pan, clamp(env.waterPan || 0, -.8, .8), .3);
      S(this.bugs.g, (bank?.night ?? 1) * out*.42 * nt * (1 - .5 * sat(v / 14)), .8);
      S(this.bugs2.g, (bank?.day ?? 1) * out*.30 * (1 - nt) * (1 - env.cold) * (1 - .5 * sat(v / 14)), .8);
    }
    const T = c.currentTime, sl = .6 + .4 * Math.sin(T * .17) * Math.sin(T * .071 + 1);
    if(x) {
      const rumble=(.016+.029*x.well+.012*x.lift)*(.92+.235*sl);
      S(this.hum.g,rumble,.4); S(this.hum2.g,rumble*.784,.447); S(this.hum3.g,rumble*.373,.436);
    }else{
      S(this.hum.g, (.034 + (env.finale + .35 * rs) * .116)*out, .8);
      S(this.hum2.g, (.10 + env.finale * .22)*sl*out, .8);
      S(this.hum3.g, (.05 + env.finale * .16)*(1.4-sl)*out, .8);
    }
    if(!city && !env.card) {
      this.nextBird -= dt; if (this.nextBird < 0) { this.nextBird = nt > .5 ? 9 : (1.6 + this.R() * 6) * (1 - .4 * env.cold) * (1 - .55 * rs); if (nt < .5) this.bird(1 + .7 * sat(v / 8) + .5 * rs); } if (env.sheep) { this.nextBleat -= dt; if (this.nextBleat < 0) { this.nextBleat = 2.5 + this.R() * 8 + nt * 14; this.bleat(env.sheep.k, env.sheep.pan); } }
    }
    const CH = [[98, 146.8, 220, 246.9], [87.3, 130.8, 196, 220], [73.4, 146.8, 185, 220], [82.4, 123.5, 196, 246.9]]; this.chT -= dt; if (this.chT < 0) { this.chT = 14; const k = this.cur = CH[this.ch++ % 4]; this.osc.forEach((o, i) => { S(o.a.frequency, k[i], 1.8); S(o.b.frequency, k[i] * 2, 2.4); }); } const pad = this.score ? this.score.update(dt, env.cue ?? null, this.music && this.on && !env.mute, (env.duck ?? 1) * (1 + .9 * sat(v / 14)) /* 騎快了風聲大，配樂跟著提一點 */) : 1, music=this.music&&!env.card&&pad>0;
    S(this.padG.gain, music ? (.14 + env.finale * .28)*out : 0, (city||env.card) ? .51 : 3); S(this.mus.gain, music?out:0, .5);
    this.noteT -= dt; if (this.noteT < 0) { const f = env.finale > .3; this.noteT = f ? .7 + this.R() * 1.3 : 4 + this.R() * 7; if (music&&!city) { const k = this.cur, pick = () => k[1 + (this.R() * 3 | 0)] * (this.R() < .5 ? 2 : 1) * (f && this.R() < .4 ? 2 : 1); this.note(pick(), f ? .05 : .032); if (this.R() < .45) this.note(pick(), .022, .32 + this.R() * .3); } }
  }
}
