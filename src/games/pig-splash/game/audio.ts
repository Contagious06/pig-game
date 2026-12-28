import type { ThemeId } from "./level";

export interface Volumes {
  music: number;
  sound: number;
  voice: number;
  speak: boolean;
  speaker: string;
}

/** The English voices this device has, best match first. */
export function englishVoices(all: SpeechSynthesisVoice[]) {
  // Some Android phones write en_AU instead of en-AU.
  const rank = (v: SpeechSynthesisVoice) => {
    const lang = v.lang.replace("_", "-");
    return lang === "en-AU" ? 0 : lang === "en-GB" ? 1 : 2;
  };
  return all.filter((v) => /^en([-_]|$)/i.test(v.lang)).sort((a, b) => rank(a) - rank(b));
}

type Voice = "pluck" | "bell" | "marimba" | "steel" | "musicbox" | "whistle" | "synth" | "pad";
interface Tune {
  bpm: number;
  /** MIDI note of the key. */
  key: number;
  swing: number;
  lead: Voice;
  chord: Voice;
  /** One chord a bar, as scale steps (0 = home). */
  chords: number[];
  /** Eighth notes as scale steps from "0"; "." holds, "-" rests. Eight a bar. */
  melody: string;
  kick: string;
  snare: string;
  hat: string;
}

// Original tunes. Each is sixteen bars: a tune, a repeat with a turn, a lift and a way home.
export const TUNES: Record<ThemeId | "menu", Tune> = {
  menu: {
    bpm: 112, key: 65, swing: 0.12, lead: "marimba", chord: "pluck",
    chords: [0, 3, 4, 0, 5, 3, 4, 4, 0, 3, 4, 0, 3, 4, 0, 0],
    melody: "4.24 7.4.|5.35 7...|6.46 8.6.|7.4. 2...|5.7. 9.7.|5.35 7...|6.4. 6.8.|6...  --4.|4.24 7.4.|5.35 7...|6.46 8.6.|9.7. 4...|5.57 5.3.|4.46 4.1.|2.4. 7.4.|7... ----",
    kick: "x...x...", snare: "..x...x.", hat: "x.xxx.xx",
  },
  farm: {
    bpm: 124, key: 67, swing: 0.18, lead: "whistle", chord: "pluck",
    chords: [0, 0, 3, 4, 0, 0, 4, 0, 3, 3, 0, 0, 3, 4, 0, 0],
    melody: "0.24 4.2.|4.54 2...|3.35 7.5.|4.2. 1...|0.24 4.2.|4.57 9...|8.7. 6.4.|7... ----|7.75 3.5.|7.9. 7...|4.42 0.2.|4.5. 4...|3.35 7.5.|6.46 8.6.|7.4. 2.4.|0... ----",
    kick: "x...x...", snare: "..x...x.", hat: "xxxxxxxx",
  },
  hills: {
    bpm: 138, key: 62, swing: 0.06, lead: "pluck", chord: "pluck",
    chords: [0, 0, 4, 4, 3, 3, 4, 0, 5, 5, 3, 3, 4, 4, 0, 0],
    melody: "0242 4727|4247 9.7.|1464 6816|6.4. 1...|3575 7.57|9.7. 5...|4648 6.4.|7.4. 0...|5797 5.79|7.9. 5...|3575 9.75|7.5. 3...|4686 8.64|6.8. 1...|2474 7.42|0... 0-0-",
    kick: "x..xx...", snare: "..x...xx", hat: "xxxxxxxx",
  },
  clouds: {
    bpm: 96, key: 69, swing: 0, lead: "bell", chord: "pad",
    chords: [0, 4, 5, 3, 0, 4, 3, 4, 5, 3, 0, 4, 5, 3, 4, 0],
    melody: "4... 2.4.|8... 6.4.|7... 9.7.|5... 4.3.|4... 7.9.|8..9 8.6.|7..5 3...|4... 6...|9..8 7.5.|7... 5...|4..5 4.2.|1... 4...|5.7. 9.b.|a..9 7.5.|6.8. 6.4.|7... ....",
    kick: "x.....x.", snare: "....x...", hat: "..x...x.",
  },
  beach: {
    bpm: 116, key: 64, swing: 0.1, lead: "steel", chord: "pluck",
    chords: [0, 3, 0, 4, 0, 3, 4, 0, 3, 0, 4, 0, 3, 0, 4, 0],
    melody: "4..4 -4.2|5..5 -7.5|4..2 -0.2|1... 4...|4..4 -4.7|5..7 -9.7|8..6 -4.6|7... ----|7.5. 3..5|4.2. 0...|1.4. 6..4|2... 4...|7.5. 3..7|9.7. 4...|8..6 -4.1|0... ----",
    kick: "x..x..x.", snare: "..x...x.", hat: "x.xxx.xx",
  },
  forest: {
    bpm: 104, key: 60, swing: 0.14, lead: "musicbox", chord: "marimba",
    chords: [0, 5, 3, 4, 0, 5, 3, 4, 3, 4, 2, 5, 3, 4, 0, 0],
    melody: "7.4. 2.4.|5.7. 9...|7.5. 3.5.|6.8. 4...|7.4. 2.4.|9.7. 5.7.|a.9. 7.5.|8... ----|5.7. a.9.|8.6. 4...|6.4. 9.6.|7... 5...|5.7. 5.3.|4.6. 8.6.|7... 4.2.|7... ----",
    kick: "x...x...", snare: "...x..x.", hat: "x.x.x.x.",
  },
  ice: {
    bpm: 132, key: 65, swing: 0.16, lead: "musicbox", chord: "pluck",
    chords: [0, 4, 5, 4, 3, 0, 4, 4, 0, 4, 5, 3, 3, 4, 0, 0],
    melody: "7.97 4.7.|8.64 6...|9.75 9.b.|8.6. 4...|7.53 5.7.|7.42 4...|6.46 8.9.|8... ----|7.97 4.b.|b.86 8...|9.7. 9.c.|a.9. 7...|a.a9 7.5.|8.86 4.6.|7.4. 9.8.|7... 7---",
    kick: "x...x...", snare: "..x...x.", hat: "xxxxxxxx",
  },
  woods: {
    bpm: 120, key: 67, swing: 0.2, lead: "pluck", chord: "marimba",
    chords: [0, 3, 0, 4, 0, 3, 4, 0, 5, 3, 0, 4, 5, 3, 4, 0],
    melody: "4.42 0.2.|5.53 5.7.|4.24 7.4.|6... 1...|4.42 0.2.|5.57 9.7.|8.64 6.8.|7... --7-|9.97 5.7.|a.75 5...|4.47 9.7.|8.6. 4...|9.97 5.9.|a.97 5.3.|4.6. 8.6.|7... 0---",
    kick: "x..xx.x.", snare: "..x...x.", hat: "x.xxx.xx",
  },
  desert: {
    bpm: 108, key: 64, swing: 0.1, lead: "steel", chord: "marimba",
    chords: [5, 5, 4, 5, 3, 0, 4, 5, 0, 4, 5, 3, 0, 4, 3, 0],
    melody: "5.67 9...|7.65 7.6.|4.56 8...|7.65 5...|a.97 5.7.|9.74 7...|8.76 4.6.|5... ----|7.89 b...|b.98 6.8.|9.75 9.7.|5.7. a...|9.87 4.7.|8.76 8.9.|a.97 5.7.|7... ----",
    kick: "x..x.x..", snare: "..x...xx", hat: "x.x.x.x.",
  },
  sea: {
    bpm: 92, key: 68, swing: 0.08, lead: "bell", chord: "pad",
    chords: [0, 5, 3, 4, 0, 5, 3, 4, 3, 0, 3, 4, 5, 3, 4, 0],
    melody: "4..7 9...|7..5 9...|a..9 7.5.|8... 6...|b..9 7...|9..7 5...|5.7. a.9.|8... ....|c..a 9.7.|9..7 4...|5.7. 9.a.|b... 8...|c..b 9.7.|a..9 7.5.|6.8. b.8.|7... ....",
    kick: "x....x..", snare: "....x...", hat: "x..x..x.",
  },
  party: {
    bpm: 128, key: 66, swing: 0, lead: "synth", chord: "synth",
    chords: [5, 3, 0, 4, 5, 3, 0, 4, 3, 4, 5, 0, 3, 4, 0, 0],
    melody: "7.79 7.5.|5.57 9...|7.74 7.9.|8... 6...|7.79 7.5.|5.57 a...|9.97 4.7.|8... ----|a.a9 7.5.|8.86 4.6.|9.97 5.7.|7... 4...|5.79 a.9.|8.68 b.8.|9.7. 4.7.|7... --7-",
    kick: "x.x.x.x.", snare: "..x...x.", hat: ".x.x.x.x",
  },
};

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const step = (key: number, s: number) => key + MAJOR[((s % 7) + 7) % 7] + 12 * Math.floor(s / 7);
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

class Sound {
  private ctx: AudioContext | null = null;
  private musicBus!: GainNode;
  private fxBus!: GainNode;
  private noise!: AudioBuffer;
  private echo!: GainNode;
  private tune: Tune | null = null;
  private notes: (number | null | "hold")[] = [];
  private tick = 0;
  private nextTime = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private engine: { osc: OscillatorNode; lfo: OscillatorNode; gain: GainNode } | null = null;
  private chain = 0;
  private chainAt = 0;
  private lastSaid = 0;
  /** 0 to 1: how many instruments have joined in. */
  layers = 0.3;
  volumes: Volumes = { music: 0.7, sound: 0.9, voice: 0.8, speak: false, speaker: "" };

  /** Browsers only allow sound after a press; call this from any press. */
  unlock() {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
      } catch {
        return;
      }
      const c = this.ctx;
      const limit = c.createDynamicsCompressor();
      limit.threshold.value = -14;
      limit.ratio.value = 6;
      limit.connect(c.destination);
      this.musicBus = c.createGain();
      this.fxBus = c.createGain();
      this.musicBus.connect(limit);
      this.fxBus.connect(limit);
      this.echo = c.createGain();
      this.echo.gain.value = 0.22;
      const delay = c.createDelay(1);
      delay.delayTime.value = 0.27;
      const feedback = c.createGain();
      feedback.gain.value = 0.3;
      this.echo.connect(delay);
      delay.connect(feedback).connect(delay);
      delay.connect(this.musicBus);
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.setVolumes(this.volumes);
      this.timer = setInterval(() => this.schedule(), 60);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) void c.suspend();
        else void c.resume();
      });
    }
    if (this.ctx.state === "suspended" && !document.hidden) void this.ctx.resume();
  }

  setVolumes(v: Volumes) {
    if (this.volumes.speak && !v.speak && typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    this.volumes = v;
    if (!this.ctx) return;
    this.musicBus.gain.setTargetAtTime(v.music * 0.5, this.ctx.currentTime, 0.05);
    this.fxBus.gain.setTargetAtTime(v.sound * 0.8, this.ctx.currentTime, 0.05);
  }

  music(theme: ThemeId | "menu" | null) {
    const tune = theme ? TUNES[theme] : null;
    if (tune === this.tune) return;
    this.tune = tune;
    this.tick = 0;
    this.nextTime = 0;
    this.notes = tune
      ? [...tune.melody.replace(/[ |]/g, "")].map((c) => (c === "." ? "hold" : c === "-" ? null : parseInt(c, 16)))
      : [];
  }

  // ---- music -------------------------------------------------------------

  private schedule() {
    const c = this.ctx;
    const t = this.tune;
    if (!c || !t || c.state !== "running") return;
    if (this.nextTime < c.currentTime) this.nextTime = c.currentTime + 0.06;
    const eighth = 30 / t.bpm;
    while (this.nextTime < c.currentTime + 0.22) {
      const i = this.tick % 128;
      const at = this.nextTime + (i % 2 ? eighth * t.swing : 0);
      this.playTick(t, i, at, eighth);
      this.tick++;
      this.nextTime += eighth;
    }
  }

  private playTick(t: Tune, i: number, at: number, eighth: number) {
    const beat = i % 8;
    const root = t.chords[Math.floor(i / 8)];
    const n = this.notes[i];
    const L = this.layers;
    if (typeof n === "number") {
      let len = 1;
      while (this.notes[i + len] === "hold" && len < 8) len++;
      this.play(t.lead, step(t.key, n), at, len * eighth, 0.2);
      if (L > 0.66) this.play("bell", step(t.key + 12, n - 2), at, eighth, 0.035);
    }
    if (t.chord === "pad") {
      if (beat === 0) for (const k of [0, 2, 4]) this.play("pad", step(t.key - 12, root + k), at, eighth * 8, 0.05);
    } else if (beat === 2 || beat === 6 || (beat === 7 && t.swing > 0)) {
      for (const k of [0, 2, 4]) this.play(t.chord, step(t.key - 12, root + k), at + k * 0.008, eighth * 1.2, beat === 7 ? 0.03 : 0.055);
    }
    if (beat === 0 || beat === 4 || (beat === 6 && L > 0.5)) this.bass(step(t.key - 24, beat === 4 ? root + 4 : root), at, eighth * 1.7);
    if (L > 0.12 && t.kick[beat] === "x") this.kick(at);
    if (L > 0.25 && t.snare[beat] === "x") this.hiss(at, 0.09, 1900, 0.09, this.musicBus, "bandpass");
    if (L > 0.4 && t.hat[beat] === "x") this.hiss(at, 0.03, 7500, beat % 2 ? 0.022 : 0.04, this.musicBus, "highpass");
    if (L > 0.85) this.play("musicbox", step(t.key + 12, root + [0, 2, 4, 7, 4, 2, 4, 2][beat]), at, eighth, 0.028);
  }

  private env(at: number, peak: number, attack: number, length: number, out: AudioNode) {
    const g = this.ctx!.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + length);
    g.connect(out);
    return g;
  }
  private osc(type: OscillatorType, f: number, at: number, end: number, out: AudioNode) {
    const o = this.ctx!.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    o.connect(out);
    o.start(at);
    o.stop(end);
    return o;
  }

  private play(v: Voice, midi: number, at: number, len: number, vol: number, out: AudioNode = this.musicBus) {
    const f = hz(midi);
    const wet = out === this.musicBus;
    const partials = (list: [OscillatorType, number, number, number][], attack = 0.004) => {
      for (const [type, ratio, level, decay] of list) {
        const g = this.env(at, vol * level, attack, decay, out);
        if (wet && ratio === 1) g.connect(this.echo);
        this.osc(type, f * ratio, at, at + attack + decay + 0.02, g);
      }
    };
    if (v === "pluck") partials([["triangle", 1, 1, 0.45], ["sawtooth", 1, 0.16, 0.12], ["sine", 2, 0.3, 0.2]]);
    else if (v === "bell") partials([["sine", 1, 0.9, 1.3], ["sine", 2.76, 0.22, 0.6], ["sine", 5.4, 0.08, 0.25]]);
    else if (v === "marimba") partials([["sine", 1, 1.1, 0.42], ["sine", 4, 0.24, 0.09], ["triangle", 1, 0.2, 0.2]]);
    else if (v === "steel") partials([["sine", 1, 0.9, 0.6], ["sine", 2, 0.4, 0.4], ["triangle", 3.01, 0.13, 0.25]], 0.008);
    else if (v === "musicbox") partials([["sine", 1, 0.8, 0.9], ["sine", 3, 0.22, 0.4], ["sine", 6.2, 0.07, 0.15]]);
    else {
      const c = this.ctx!;
      const hold = Math.max(0.09, len * 0.86);
      const g = c.createGain();
      const attack = v === "pad" ? 0.35 : v === "whistle" ? 0.035 : 0.01;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol * (v === "synth" ? 0.42 : 0.72), at + Math.min(attack, hold * 0.6));
      g.gain.setTargetAtTime(0, at + hold, v === "pad" ? 0.25 : 0.04);
      const end = at + hold + (v === "pad" ? 1.2 : 0.25);
      if (v === "synth") {
        const lp = c.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(3600, at);
        lp.frequency.exponentialRampToValueAtTime(900, at + hold);
        lp.connect(g);
        this.osc("sawtooth", f * 1.003, at, end, lp);
        this.osc("square", f * 0.998, at, end, lp);
      } else {
        const o = this.osc(v === "pad" ? "triangle" : "sine", f, at, end, g);
        const lfo = c.createOscillator();
        const depth = c.createGain();
        lfo.frequency.value = 5.5;
        depth.gain.value = f * (v === "whistle" ? 0.008 : 0.003);
        lfo.connect(depth).connect(o.frequency);
        lfo.start(at);
        lfo.stop(end);
      }
      g.connect(out);
      if (wet) g.connect(this.echo);
    }
  }
  private bass(midi: number, at: number, len: number) {
    const g = this.env(at, 0.2, 0.008, len, this.musicBus);
    this.osc("triangle", hz(midi), at, at + len + 0.05, g);
  }
  private kick(at: number) {
    const g = this.env(at, 0.3, 0.003, 0.13, this.musicBus);
    this.osc("sine", 130, at, at + 0.16, g).frequency.exponentialRampToValueAtTime(48, at + 0.1);
  }
  private hiss(at: number, len: number, freq: number, vol: number, out: AudioNode, type: BiquadFilterType, to = freq) {
    const c = this.ctx!;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, at);
    f.frequency.exponentialRampToValueAtTime(to, at + len);
    src.connect(f).connect(this.env(at, vol, 0.004, len, out));
    src.start(at, Math.random() * 0.5, len + 0.1);
  }
  private slide(type: OscillatorType, from: number, to: number, len: number, vol: number, delay = 0) {
    const at = this.ctx!.currentTime + delay;
    const g = this.env(at, vol, 0.008, len, this.fxBus);
    this.osc(type, from, at, at + len + 0.05, g).frequency.exponentialRampToValueAtTime(to, at + len);
  }

  // ---- sounds ------------------------------------------------------------

  private get ready() {
    return !!this.ctx && this.ctx.state === "running" && this.volumes.sound > 0;
  }

  splash(size: number, kind: "m" | "r" | "u" | "n" = "m", note = 0) {
    if (!this.ready) return;
    const at = this.ctx!.currentTime;
    const r = 0.8 + Math.random() * 0.45;
    this.hiss(at, 0.16 + size * 0.24, 1500 * r, 0.24 * size, this.fxBus, "lowpass", 260);
    this.slide("sine", (300 * r) / (0.7 + size * 0.4), 85, 0.13 + size * 0.09, 0.32 * size);
    this.slide("sine", 420 * r, 980 * r, 0.07, 0.09, 0.07 + Math.random() * 0.05);
    if (size > 0.7) this.slide("sine", 300 * r, 760 * r, 0.09, 0.1, 0.16 + Math.random() * 0.06);
    if (kind === "n") {
      this.play("steel", step(72, [0, 2, 4, 5, 7, 4, 2, 0][note % 8]), at, 0.5, 0.4, this.fxBus);
      this.play("steel", step(60, [0, 2, 4, 5, 7, 4, 2, 0][note % 8]), at, 0.5, 0.2, this.fxBus);
    }
    if (kind === "r") [0, 2, 4, 7, 9].forEach((s, i) => this.play("bell", step(76, s), at + i * 0.055, 0.3, 0.11, this.fxBus));
    if (kind === "u") for (let i = 0; i < 5; i++) this.slide("sine", 500 + i * 110, 1000 + i * 190, 0.07, 0.09, i * 0.06);
  }
  giant() {
    if (!this.ready) return;
    const at = this.ctx!.currentTime;
    this.hiss(at, 1.3, 2400, 0.55, this.fxBus, "lowpass", 140);
    this.slide("sine", 210, 38, 0.7, 0.55);
    for (let i = 0; i < 9; i++) this.slide("sine", 240 + Math.random() * 300, 700 + Math.random() * 500, 0.1, 0.1, 0.25 + i * 0.08);
  }
  heart() {
    if (!this.ready) return;
    const now = this.ctx!.currentTime;
    this.chain = now - this.chainAt < 1.1 ? Math.min(this.chain + 1, 14) : 0;
    this.chainAt = now;
    this.play("bell", step(74, this.chain), now, 0.3, 0.2, this.fxBus);
  }
  jingle(steps: number[], gap = 0.09, voice: Voice = "bell", vol = 0.18) {
    if (!this.ready) return;
    const at = this.ctx!.currentTime;
    steps.forEach((s, i) => this.play(voice, step(72, s), at + i * gap, 0.35, vol, this.fxBus));
  }
  jump() {
    if (this.ready) this.slide("sine", 290 + Math.random() * 40, 640, 0.15, 0.13);
  }
  land() {
    if (this.ready) this.slide("sine", 150, 75, 0.07, 0.13);
  }
  boing() {
    if (!this.ready) return;
    this.slide("triangle", 170, 560, 0.2, 0.26);
    this.slide("sine", 560, 340, 0.2, 0.12, 0.15);
  }
  pop() {
    if (this.ready) this.slide("sine", 380, 1300, 0.06, 0.22);
  }
  click() {
    if (this.ready) this.slide("sine", 620, 900, 0.05, 0.12);
  }
  /** A little hello that suits the animal. */
  hello(kind: string) {
    if (!this.ready) return;
    if (kind === "g" || kind === "Y") {
      for (const d of [0, 0.19]) {
        this.slide("sawtooth", 300, 160, 0.09, 0.13, d);
        this.hiss(this.ctx!.currentTime + d, 0.06, 700, 0.08, this.fxBus, "bandpass");
      }
    } else if (kind === "e") [0, 0.2, 0.4].forEach((d) => this.slide("sawtooth", 250, 330, 0.12, 0.08, d));
    else if (kind === "S") [0, 0.1, 0.2, 0.32].forEach((d, i) => this.slide("sine", 1500 + i * 220, 2600 - i * 180, 0.08, 0.09, d));
    else if (kind === "j") this.jingle([7, 9, 11, 14, 11], 0.12, "bell", 0.16);
    else if ("ikl".includes(kind)) [0, 0.08, 0.17].forEach((d, i) => this.slide("sine", 420 + i * 160, 880 + i * 200, 0.07, 0.12, d));
    else [0, 0.09, 0.2].forEach((d, i) => this.slide("sine", 1150 + i * 130, 1500 + i * 130, 0.05, 0.1, d));
  }
  swim() {
    if (this.ready) [0, 0.05].forEach((d) => this.slide("sine", 260 + Math.random() * 120, 620, 0.08, 0.09, d));
  }
  quack() {
    if (!this.ready) return;
    this.slide("sawtooth", 620, 430, 0.09, 0.07);
    this.slide("sawtooth", 660, 450, 0.11, 0.07, 0.15);
  }
  oink(pitch = 1) {
    if (!this.ready) return;
    const c = this.ctx!;
    for (const [d, p] of [[0, 1], [0.17, 1.28]]) {
      const at = c.currentTime + d;
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.setValueAtTime(650 * pitch, at);
      f.frequency.linearRampToValueAtTime(1250 * pitch * p, at + 0.1);
      f.Q.value = 2.5;
      f.connect(this.env(at, 0.5, 0.012, 0.13, this.fxBus));
      this.osc("sawtooth", 125 * pitch * p, at, at + 0.17, f).frequency.linearRampToValueAtTime(190 * pitch * p, at + 0.12);
      this.hiss(at, 0.08, 900 * pitch, 0.06, this.fxBus, "bandpass");
    }
  }
  honk() {
    if (!this.ready) return;
    for (const d of [0, 0.16]) {
      this.slide("square", 392, 388, 0.1, 0.07, d);
      this.slide("square", 494, 489, 0.1, 0.06, d);
    }
  }
  bump() {
    if (!this.ready) return;
    this.slide("triangle", 230, 130, 0.12, 0.24);
    [0, 0.09, 0.18].forEach((d, i) => this.slide("sine", 760 + i * 90, 980 + i * 90, 0.06, 0.08, d + 0.1));
  }
  /** Motor or rotor hum that follows a vehicle; 0 turns it off. */
  motor(level: number, kind = "C") {
    if (!this.ctx) return;
    const c = this.ctx;
    if (!this.engine) {
      if (level <= 0) return;
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const depth = c.createGain();
      const trem = c.createGain();
      const lp = c.createBiquadFilter();
      const gain = c.createGain();
      osc.type = "sawtooth";
      lp.type = "lowpass";
      lp.frequency.value = 420;
      gain.gain.value = 0;
      depth.gain.value = 0.5;
      trem.gain.value = 0.5;
      lfo.connect(depth).connect(trem.gain);
      osc.connect(lp).connect(trem).connect(gain).connect(this.fxBus);
      osc.start();
      lfo.start();
      this.engine = { osc, lfo, gain };
    }
    const { osc, lfo, gain } = this.engine;
    const now = c.currentTime;
    gain.gain.setTargetAtTime((kind !== "C" && kind !== "H") || !this.ready ? 0 : level > 0 ? 0.045 + level * 0.03 : 0, now, 0.08);
    osc.frequency.setTargetAtTime(kind === "H" ? 88 : 58 + level * 62, now, 0.1);
    lfo.frequency.setTargetAtTime(kind === "H" ? 15 + level * 4 : 24 + level * 16, now, 0.1);
  }

  say(text: string, force = false) {
    if (!this.volumes.speak || this.volumes.voice <= 0 || typeof speechSynthesis === "undefined") return;
    const now = performance.now();
    if (!force && now - this.lastSaid < 3500) return;
    this.lastSaid = now;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-AU";
    u.pitch = 1.35;
    u.rate = 0.98;
    u.volume = this.volumes.voice;
    const voices = englishVoices(speechSynthesis.getVoices());
    const best = voices.find((v) => v.voiceURI === this.volumes.speaker) ?? voices[0];
    if (best) {
      u.voice = best;
      u.lang = best.lang;
    }
    speechSynthesis.speak(u);
  }
}

export const sound = new Sound();
