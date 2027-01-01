import type { Clip } from "./recordings";
import type { Effect, Unit } from "./rules/words";

/** All sound for Monster Café: a small café band, kitchen noises, voices and recorded letter sounds. */
const TUNE = "C5 . E5 . G5 . E5 . | A5 . G5 . E5 . . . | F5 . A5 . G5 . E5 . | D5 . E5 . D5 . . . | C5 . E5 . G5 . C6 . | A5 . F5 . A5 . . . | G5 . E5 . D5 . B4 . | C5 . G4 . C5 . . .".replace(/\|/g, " ").split(/\s+/);
const ROOTS = "C3 A2 F2 G2 C3 F2 G2 C3".split(" ");
const pitch = (n: string) => 440 * 2 ** (({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[n[0]]! + (Number(n[1]) - 4) * 12) / 12);

export type Noise = "plop" | "back" | "tap" | "boil" | "ding" | "fly" | "munch" | "yay" | "oops" | "splat" | "party" | "hello" | Effect;

export class Sound {
  ctx: AudioContext | null = null;
  clips = new Map<Unit, Clip>();
  private master!: GainNode;
  private band!: GainNode;
  private hissing!: AudioBuffer;
  private timer = 0;
  private beat = 0;
  private next = 0;
  constructor(private on: boolean, private music: boolean) {}

  /** Browsers stay silent until a press, so call this from any press. */
  wake() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.master = c.createGain();
      this.master.connect(c.destination);
      this.band = c.createGain();
      this.band.connect(this.master);
      this.hissing = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = this.hissing.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.timer = window.setInterval(() => this.play(), 60);
      this.set(this.on, this.music);
    }
    if (this.ctx.state === "suspended" && !document.hidden) void this.ctx.resume();
  }
  rest() {
    void this.ctx?.suspend();
  }
  close() {
    clearInterval(this.timer);
    void this.ctx?.close();
    this.ctx = null;
  }
  set(on: boolean, music: boolean) {
    this.on = on;
    this.music = music;
    if (this.ctx) this.band.gain.setTargetAtTime(music ? 0.28 : 0, this.ctx.currentTime, 0.05);
  }
  /** The band goes quiet while somebody is talking. */
  hush(quiet: boolean) {
    if (this.ctx && this.music) this.band.gain.setTargetAtTime(quiet ? 0.07 : 0.28, this.ctx.currentTime, 0.12);
  }

  private note(type: OscillatorType, from: number, to: number, at: number, len: number, vol: number, out: AudioNode = this.master) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + len);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + len);
  }
  private hiss(at: number, len: number, vol: number, freq: number, out: AudioNode = this.master) {
    const c = this.ctx!;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.hissing;
    f.type = "bandpass";
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, 0, len);
  }
  private play() {
    const c = this.ctx!;
    if (c.state !== "running") return;
    const step = 0.27;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.25) {
      const i = this.beat++ % TUNE.length;
      const at = this.next;
      if (TUNE[i] !== ".") this.note("triangle", pitch(TUNE[i]), pitch(TUNE[i]), at, step * 1.8, 0.35, this.band);
      const root = pitch(ROOTS[Math.floor(i / 8)]);
      if (i % 4 === 0) this.note("triangle", root, root, at, step * 1.6, 0.6, this.band);
      if (i % 4 === 2) [2, 2.52, 3].forEach((m) => this.note("sine", root * m, root * m, at, step, 0.16, this.band));
      if (i % 2) this.hiss(at, 0.04, 0.12, 6500, this.band);
      this.next += step;
    }
  }

  hear(what: Noise) {
    const c = this.ctx;
    if (!c || c.state !== "running" || !this.on) return;
    const t = c.currentTime;
    const run = (notes: number[], gap: number, len: number, vol: number, wave: OscillatorType = "triangle") => notes.forEach((n, i) => this.note(wave, n, n, t + i * gap, len, vol));
    switch (what) {
      case "plop": this.note("sine", 700, 220, t, 0.14, 0.4); this.note("sine", 320, 520, t + 0.1, 0.1, 0.25); break;
      case "back": this.note("sine", 300, 620, t, 0.12, 0.3); break;
      case "tap": this.note("sine", 620, 520, t, 0.07, 0.25); break;
      case "boil": for (let i = 0; i < 9; i++) this.note("sine", 180 + Math.random() * 260, 420 + Math.random() * 400, t + i * 0.09 + Math.random() * 0.05, 0.09, 0.2); this.hiss(t, 0.8, 0.12, 700); break;
      case "ding": run([1319, 1760], 0.09, 0.5, 0.25, "sine"); break;
      case "fly": this.note("sine", 260, 900, t, 0.45, 0.25); break;
      case "munch": for (let i = 0; i < 4; i++) { this.hiss(t + i * 0.2, 0.09, 0.7, 900); this.note("triangle", 150, 90, t + i * 0.2, 0.09, 0.4); } break;
      case "yay": run([523, 659, 784, 1047], 0.09, 0.32, 0.3); break;
      case "oops": this.note("triangle", 330, 230, t, 0.2, 0.3); this.note("triangle", 240, 150, t + 0.2, 0.3, 0.3); break;
      case "splat": this.hiss(t, 0.25, 1, 500); this.note("sine", 240, 60, t, 0.25, 0.5); break;
      case "party": run([523, 523, 659, 784, 659, 784, 1047, 1319], 0.13, 0.4, 0.3); break;
      case "hello": run([392, 523], 0.12, 0.25, 0.25); break;
      case "burp": this.note("sawtooth", 130, 62, t, 0.75, 0.4); this.note("square", 96, 55, t + 0.04, 0.7, 0.18); break;
      case "wear": run([659, 988], 0.1, 0.25, 0.25); break;
      case "friend": run([784, 988, 784, 988], 0.11, 0.12, 0.22); break;
      case "grow": this.note("sine", 110, 520, t, 0.9, 0.4); break;
      case "spin": for (let i = 0; i < 4; i++) this.note("sine", 300, 800, t + i * 0.22, 0.2, 0.22); break;
      case "glow": run([784, 988, 1175, 1568, 1976], 0.1, 0.6, 0.15, "sine"); break;
      case "bubble": for (let i = 0; i < 10; i++) this.note("sine", 500 + Math.random() * 500, 1300, t + i * 0.13, 0.08, 0.2); break;
      case "float": this.note("sine", 330, 880, t, 1.2, 0.2); this.note("sine", 880, 440, t + 1.2, 0.8, 0.15); break;
      case "sleep": for (let i = 0; i < 2; i++) { this.hiss(t + i * 1.1, 0.5, 0.5, 260); this.note("sine", 700, 1100, t + 0.55 + i * 1.1, 0.4, 0.1); } break;
      case "squirt": this.hiss(t, 1.1, 0.6, 2400); break;
      case "zoom": this.note("sawtooth", 90, 340, t, 0.8, 0.2); run([440, 440], 0.18, 0.12, 0.2, "square"); break;
      case "bounce": for (let i = 0; i < 4; i++) this.note("sine", 180, 640, t + i * 0.32, 0.24, 0.35); break;
      case "colour": this.hiss(t, 0.2, 0.7, 600); run([523, 587, 659, 784], 0.09, 0.2, 0.2); break;
      case "shake": for (let i = 0; i < 8; i++) this.note("square", i % 2 ? 150 : 110, 90, t + i * 0.11, 0.08, 0.2); break;
    }
  }

  /** Play a recorded letter sound. False if there is none. */
  async letter(unit: Unit): Promise<boolean> {
    const clip = this.clips.get(unit);
    const c = this.ctx;
    if (!clip || !c || c.state !== "running") return false;
    const b = c.createBuffer(1, clip.data.length, clip.rate);
    b.copyToChannel(clip.data, 0);
    const s = c.createBufferSource();
    s.buffer = b;
    s.connect(this.master);
    s.start();
    await new Promise((r) => setTimeout(r, b.duration * 1000));
    return true;
  }
}

/** The English voices this device has, nicest match for Australia first. */
export function voices(): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === "undefined") return [];
  const rank = (v: SpeechSynthesisVoice) => (/en[-_]AU/i.test(v.lang) ? 0 : /en[-_]GB/i.test(v.lang) ? 1 : 2);
  return speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang)).sort((a, b) => rank(a) - rank(b));
}
export const quiet = () => typeof speechSynthesis !== "undefined" && speechSynthesis.cancel();

/** Say something, and wait for it to finish. Never waits long if the device has no voice. */
export function speak(text: string, voice: string, pitchTo = 1.1, rate = 0.9): Promise<void> {
  if (typeof speechSynthesis === "undefined") return Promise.resolve();
  speechSynthesis.cancel();
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text);
    const all = voices();
    const pick = all.find((v) => v.voiceURI === voice) ?? all[0];
    if (pick) {
      u.voice = pick;
      u.lang = pick.lang;
    }
    u.pitch = pitchTo;
    u.rate = rate;
    u.onend = u.onerror = () => done();
    setTimeout(done, (900 + text.length * 95) / rate);
    speechSynthesis.speak(u);
  });
}
