import { english } from '../locale.js';
import { recordings } from './recordings.js';

export class Dialogue {
  constructor(sound) {
    this.sound = sound;
    this.clips = new Map();
  }

  load(id) {
    if (!this.clips.has(id)) {
      const url = `${import.meta.env?.BASE_URL ?? './'}dialogue/${id}-${english ? 'en' : 'zh'}.mp3`;
      const request = fetch(url).then(async response => {
        if (!response.ok) throw new Error('Missing dialogue');
        return this.sound.ctx.decodeAudioData(await response.arrayBuffer());
      }).catch(() => {
        // The next scene can retry. Never interrupt the subtitles or switch languages.
        this.clips.delete(id);
      });
      this.clips.set(id, request);
      // Limit decoded PCM on mobile. Keep the most recently used scenes.
      if (this.clips.size > 32) this.clips.delete(this.clips.keys().next().value);
    } else {
      const request = this.clips.get(id);
      this.clips.delete(id);
      this.clips.set(id, request);
    }
    return this.clips.get(id);
  }

  preload(...texts) {
    const ids = texts.map(text => recordings.get(text)).filter(Boolean);
    return Promise.all(ids.map(id => this.load(id)));
  }

  preloadGroup(...prefixes) {
    const ids = [...recordings.values()].filter(id => prefixes.some(prefix => id.startsWith(prefix)));
    return Promise.all(ids.map(id => this.load(id)));
  }

  narrate(text) {
    // Ordinary HUD notices should not interrupt a spoken line.
    if (recordings.has(text)) this.say(text);
  }

  async say(text) {
    const id = recordings.get(text);
    if (id === this.current) return;
    this.current = id;
    const ticket = this.ticket = {};
    this.source?.stop();
    this.source = null;
    if (!id) return;
    const ctx = this.sound.ctx, start = ctx.currentTime;
    const clip = await this.load(id);
    // A skip or a slow request must not bring back an earlier speaker.
    if (!clip || this.ticket !== ticket || ctx.currentTime - start > .55 || ctx.state === 'closed') return;
    const source = ctx.createBufferSource();
    source.buffer = clip;
    source.connect(this.sound.master);
    source.start();
    this.source = source;
  }
}
