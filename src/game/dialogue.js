import { english } from '../locale.js';
import { meeting, atTime } from './words.js';

// Use the same cue objects as the subtitles, including the silent rider reply.
const lines = new Map([[meeting[0], 'letter'], [meeting[2], 'cliff']]);

export class Dialogue {
  constructor(sound) {
    this.sound = sound;
    this.buffers = new Map();
    this.ready = Promise.all([...lines].map(async ([cue, name]) => {
      try {
        const url = `${import.meta.env?.BASE_URL ?? './'}dialogue/${name}-${english ? 'en' : 'zh'}.mp3`;
        const response = await fetch(url);
        if (!response.ok) return;
        this.buffers.set(cue, await sound.ctx.decodeAudioData(await response.arrayBuffer()));
      } catch { /* Keep the subtitles if the recording is unavailable. */ }
    }));
  }

  update(time) {
    const cue = time ? atTime(meeting, time) : undefined;
    if (cue === this.cue && time >= this.time) return;
    this.time = time;
    this.cue = cue;
    this.source?.stop();
    this.source = null;
    const buffer = this.buffers.get(cue);
    if (!buffer || time - cue[0] > .25) return;
    const source = this.sound.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.sound.master);
    source.start();
    this.source = source;
  }
}
