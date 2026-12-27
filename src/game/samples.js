// OpenAI Sound 的剪輯在 public/sfx。秒數是等功率交疊的長度。
// 在解碼後做接頭，避免把不同裝置補在 MP3 兩端的空白也一起循環。
import { clamp, rng, sat, smooth } from '../core/noise.js';

export const LAP = {
  grass: .71, dirt: .57, mud: .64, hard: .47, chainLo: .34, chainHi: .29,
  ratLo: .39, ratHi: .42, dry: .35, wet: .37, skid: .46, brook: 1.42,
  day: 1.36, dusk: 1.55, night: 1.68, grasswind: 1.75, rain: 1.22, eaves: 1.24
};
const birds = ['near1','far1','near2','far2','near3','far3','near4','far4'];
const files = [...new Set(['day','grasswind','grass','dirt','bell','near1','far1','chainLo','ratLo',
  'land','fork','rack','fallgrass','fallrock','splash','spray', ...birds.slice(2),
  ...Object.keys(LAP)])];
const url = k => `${import.meta.env?.BASE_URL ?? './'}sfx/${k}.mp3`;

export function joinLoop(buffer, seconds) {
  const sr = buffer.sampleRate, start = Math.round(.065 * sr);
  const n = Math.round(seconds * sr), end = buffer.length - start - n;
  if (end <= start + n) throw Error('Short loop');
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const x = buffer.getChannelData(ch);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * .5 * i / (n - 1);
      x[start + i] = x[end + i] * Math.cos(a) + x[start + i] * Math.sin(a);
    }
  }
  return { start: start / sr, end: end / sr };
}

export class Samples {
  constructor(sound) {
    this.sound = sound;
    this.c = sound.ctx;
    this.random = this.c.startRendering ? rng(191) : Math.random;
    this.clips = {};
    this.layers = {};
    this.failed = [];
    this.bike = sound.G(1);
    this.bike.connect(sound.master);
    this.recent = [];
    this.emphasis = this.lastWater = -Infinity;
    this.nextAir = 0;
    this.ready = this.load();
  }
  async load() {
    // 逐檔就位，只同時留兩份待解碼資料。線上不擋第一幀，影片則先等 ready。
    const queue = files.slice(), c = this.c;
    const worker = async () => {
      while (queue.length) {
        const k = queue.shift();
        try {
          const res = await fetch(url(k));
          if (!res.ok) throw Error();
          const buffer = await c.decodeAudioData(await res.arrayBuffer());
          const loop = LAP[k] && joinLoop(buffer, LAP[k]);
          this.clips[k] = { buffer, loop, at: c.startRendering ? -1 : c.currentTime };
        } catch { this.failed.push(k); }
      }
    };
    await Promise.all([worker(), worker()]);
    if (Object.keys(LAP).every(k => this.clips[k])) {
      this.replaceAt = c.startRendering ? 0 : c.currentTime + .72;
    }
  }
  // 全套循環都已接手才能停掉合成器。缺任何一條就保留原圖，按路面與天氣個別退回。
  retire() {
    if (this.replaced || !(this.c.currentTime >= this.replaceAt)) return;
    const a = this.sound;
    for (const l of [a.blow,a.leaf,a.stem,a.tyre,a.grit,a.skid,a.rat,a.chain,a.water,a.bugs,a.bugs2]) {
      a.set(l.g, 0, .16);
      l.s.stop(this.c.currentTime + 1.5);
    }
    this.replaced = true;
  }
  fade(k) {
    if (this.replaced && LAP[k]) return 1;
    const clip = this.clips[k];
    return clip ? smooth(0, .72, this.c.currentTime - clip.at) : 0;
  }
  // 只有聽得見的層才開聲源。回到同一層時換起點，避免每次起步都聽見同一顆石子。
  play(k, gain, rate = 1, tau = .09, id = k, bike = false) {
    const clip = this.clips[k];
    if (!clip) return;
    const c = this.c, a = this.sound;
    let l = this.layers[id];
    if (!l) {
      if (!gain) return;
      const s = c.createBufferSource(), g = a.G(0);
      s.buffer = clip.buffer;
      s.loop = true;
      s.loopStart = clip.loop.start;
      s.loopEnd = clip.loop.end;
      let node = s;
      if (k === 'hard') node = node.connect(a.F('highpass', 244));
      if (k === 'grass') node = node.connect(a.F('highpass', 480));
      if (id !== k) node = node.connect(a.F('lowpass', 2350));
      node.connect(g);
      let out = g, pan;
      if (k === 'brook' || k.startsWith('chain')) {
        out = c.createStereoPanner();
        pan = out.pan;
        pan.value = k === 'brook' ? 0 : .08;
        g.connect(out);
      }
      out.connect(bike ? this.bike : a.master);
      s.playbackRate.value = rate;
      s.start(c.currentTime, s.loopStart + this.random() * (s.loopEnd - s.loopStart));
      l = this.layers[id] = { s, pan, gain: g.gain, rate };
    }
    if (gain === 0 && l.target === 0) {
      if (c.currentTime > l.until) {
        l.s.stop();
        delete this.layers[id];
      }
      return;
    }
    if (!gain) l.until = c.currentTime + 9 * tau;
    if (!l.target || !gain || Math.abs(gain - l.target) > .005 * l.target) {
      l.target = gain;
      a.set(l.gain, gain, tau);
    }
    if (gain && Math.abs(rate - l.rate) > .002) a.set(l.s.playbackRate, l.rate = rate, .08);
  }
  pair(k, speed, gain) {
    const lo = k + 'Lo', hi = k + 'Hi';
    // 快層還在下載時由慢層代打，反之亦然，第二層進來時總音量不會凹下去。
    if (this.replaced && !gain && !this.layers[lo] && !this.layers[hi]) return 0;
    const mix = smooth(.24,.83,speed), slow = this.fade(lo), fast = this.fade(hi);
    const x = slow * Math.sqrt(1 - mix*fast*fast);
    const y = fast * Math.sqrt(1 - (1-mix)*slow*slow);
    this.play(lo, x * gain, .86 + .27 * speed, .05, lo, true);
    this.play(hi, y * gain, .89 + .255 * speed, .05, hi, true);
    return Math.sqrt((1 - slow*slow) * (1 - fast*fast));
  }
  focus(v, slip) {
    const accent = Math.max(1 - smooth(.11, .49, this.c.currentTime - this.emphasis),
      sat(slip) * .66 * this.fade('skid'));
    return 1 - .55 * smooth(7,15,v) * accent;
  }
  update(p, env, out, city, leg, gr, slip, duck) {
    const v = p.speed, rest = env.rest || 0, wet = p.surf === 'water';
    this.speed = v;
    const damp = sat(p.wetK || 0), hard = city?.inside || 0, fast = smooth(2, 15, v);
    const mud = wet ? 1 : smooth(.09, .92, damp);
    const grass = p.surf === 'grass' ? 1 : 0, speed = sat(v/17);
    // 讓貼身的短動作從高速風聲中浮出來，預留攻擊段，約半秒回復。
    this.retire();
    // 低速也聽得見胎紋，高速則讓出空間給迎面風和短動作。
    const rolling = duck * p.ground * Math.min(v / 4.45, 1 + .18*(1-fast)) * (1 - .45 * rest);
    const ground = (k, weight, volume) => {
      const w = weight * this.fade(k), g = Math.sqrt(w) * rolling * volume;
      if (!g && !this.layers[k] && !this.layers[k+'Slow']) return w;
      this.play(k, g*Math.sqrt(fast), .94+.20*speed, .09, k, true);
      this.play(k, g*Math.sqrt(1-fast), .86+.17*speed, .09, k+'Slow', true);
      return w;
    };
    const field = (1 - hard) * (1 - mud);
    // 稀草坡高速時，輪胎壓到底下土面的聲音不能跟著草葉密度一起消失。
    const tread = .45 + .405*gr + .32*fast*sat(1-gr/.75);
    const mix = ground('hard', hard, .74) + ground('mud', (1-hard)*mud, wet ? .48 : .77)
      + ground('grass', field*grass, tread * (1 + .33*(leg-1)))
      + ground('dirt', field*(1-grass), (p.surf === 'gravel' ? .85 : .63) + .16*(p.loose || 0));
    this.tyre = Math.sqrt(Math.max(0, 1 - mix));
    this.chain = this.pair('chain', sat(p.cad/110), p.cad > 8 ? .195*leg : 0);
    this.rat = this.pair('rat', speed, p.cad < 8 && v > .6 ? .153*(1-.2*hard)*sat(v/2.4) : 0);
    const brake = p.back ? 0 : Math.max(p.inp?.brake || 0, p.inp?.rear || 0, p.use || 0);
    const friction = brake * sat(v/3) * p.ground * .342;
    if (friction || this.layers.dry || this.layers.wet) {
      const water = wet ? 1 : damp, rate = .91 + .17*speed;
      this.play('dry', this.fade('dry')*friction*Math.sqrt(1-water), rate, .05, 'dry', true);
      this.play('wet', this.fade('wet')*friction*Math.sqrt(water), rate, .05, 'wet', true);
    }
    this.skid = 1-this.fade('skid');
    this.play('skid', (1-this.skid)*Math.min(1.48, slip)*1.52, .92+.19*speed, .034, 'skid', true);

    // 遠景音量的時間常數至少 250 ms，交接結束後每 100 ms 追一次就夠。
    const t = this.c.currentTime;
    if (this.replaced && t < this.nextAir && this.out === out) return;
    this.out = out;
    this.nextAir = t + .097;
    const nt = env.night, dusk = env.dusk ?? 4*nt*(1-nt);
    const air = out * (1 - .5 * sat(v/14)), twilight = dusk * this.fade('dusk');
    const day = this.fade('day'), night = this.fade('night');
    this.play('day', .197 * air * (1-env.cold) * Math.sqrt((1-nt)*(1-twilight)) * day, 1, .8);
    this.play('night', .29 * air * Math.sqrt(nt*(1-twilight)) * night, 1, .8);
    this.play('dusk', .216 * air * Math.sqrt(twilight), 1, .8);
    this.day = (1-day) * (1-twilight);
    this.night = (1-night) * (1-twilight);
    this.wind = 1-this.fade('grasswind');
    this.play('grasswind', (1-this.wind)*out*(.071+.216*env.gust)*(1-.43*speed), 1, .52);
    const rain = this.sound.rain || 0, roof = env.eaves ?? (env.cue === 'rain');
    const roofMix = roof ? this.fade('eaves') : 0;
    this.rain = (1-roofMix)*(1-this.fade('rain'));
    this.play('eaves', roofMix*rain*out*.72, 1, .32);
    this.play('rain', (1-roofMix)*this.fade('rain')*rain*out*.7, 1, .32);
    this.water = 1-this.fade('brook');
    this.play('brook', (1-this.water)*Math.max(wet ? sat(v/6)*.77 : 0, (env.nearWater || 0)*.53*out), 1, .25);
    const pan = this.layers.brook?.pan;
    if (pan) this.sound.set(pan, clamp(env.waterPan || 0, -.8, .8), .3);
  }
  shot(k, gain, pan = 0, rev = .13, rate = 1, send) {
    const clip = this.clips[k];
    if (!clip || this.fade(k) < 1) return false;
    const a = this.sound, c = this.c, s = c.createBufferSource(), side = c.createStereoPanner();
    s.buffer = clip.buffer;
    s.playbackRate.value = clamp(rate,.85,1.15);
    side.pan.value = pan;
    s.connect(a.G(gain)).connect(side).connect(a.master);
    side.connect(a.G(rev)).connect(a.rev);
    if (send) side.connect(send);
    if (k === 'bell' || k === 'land' || k.startsWith('fall')) this.emphasis = c.currentTime;
    s.start();
    return true;
  }
  event(e, p) {
    const t = this.c.currentTime, rate = .96 + this.random()*.08;
    switch (e.type) {
      case 'land': {
        const k = sat(e.imp/8);
        if (!this.shot('land', .64 + 1.32*k, 0, .2, rate)) return false;
        this.shot('fork', .072 + .16*k, .09, .12, rate);
        return true;
      }
      case 'bump': return this.shot('fork', .24, .08, .08, rate);
      case 'rattle':
        if (e.glass) return false;
        if (t < this.rackAt) return true;
        if (!this.shot('rack', .046 + .078*sat(e.k), .14, .08, rate)) return false;
        this.rackAt = t + .33;
        return true;
      case 'crash': return this.shot(!p?.surf || p.surf === 'grass' ? 'fallgrass' : 'fallrock', 1.58, 0, .24, rate);
      case 'bell': return this.shot('bell', .61 + .46*smooth(7,15,p?.speed ?? this.speed ?? 0), -.07, .39);
      case 'slide': return p?.wash > .2 && this.fade('skid') === 1;
      case 'splash': {
        // 物理每 50 ms 報一次，入水先排開水面，其餘只補小水花。
        const entry = t - this.lastWater >= .36;
        this.lastWater = t;
        if (!entry && t < this.sprayAt) return true;
        if (!this.shot(entry ? 'splash' : 'spray', entry ? .89 : .285, this.random()*.48-.24, .12, rate)) return false;
        this.sprayAt = t + .34 + this.random()*.24;
        return true;
      }
      default: return false;
    }
  }
  bird(k) {
    const list = birds.filter(id => this.fade(id) === 1);
    if (list.length < 2) return false;
    const omit = this.recent.slice(-Math.min(5,list.length-1));
    const pool = list.filter(id => !omit.includes(id));
    const id = pool[Math.floor(this.random()*pool.length)], far = id.startsWith('far');
    this.recent.push(id);
    if (this.recent.length > 5) this.recent.shift();
    return this.shot(id, k*(far ? .228 : .315), this.random()*1.8-.9, far ? .85 : .34, .97+.06*this.random());
  }
}
