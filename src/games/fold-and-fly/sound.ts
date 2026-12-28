import type { Noise } from "./rules/flight";

export type Heard = Noise | "move" | "pick" | "crisp" | "leave" | "throw" | "gold" | "tick" | "star" | "best" | "clap" | "honk" | "win" | "join";
const pitch = (n: number) => 440 * 2 ** ((n - 69) / 12);
/** Two bars each of C, A minor, F and G, with a tune on top. A zero rests. */
const CHORDS = [[48, 64, 67, 72], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67]];
const TUNE = [76, 0, 79, 76, 0, 74, 72, 0, 74, 76, 0, 72, 69, 0, 0, 0, 77, 0, 76, 74, 0, 72, 74, 0, 79, 0, 77, 74, 71, 0, 74, 0];

/** Every sound is made here in the browser. */
export class Sound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private windGain!: GainNode;
  private windTone!: BiquadFilterNode;
  private noise!: AudioBuffer;
  private timer = 0;
  private beat = 0;
  private next = 0;
  private last = new Map<string, number>();
  /** How many instruments are playing, from 0 to 4. More join in with distance. */
  layers = 1;
  constructor(private on: boolean) {}

  /** Browsers stay silent until a press, so call this from any press. */
  wake() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.master = c.createGain();
      this.master.gain.value = this.on ? 0.8 : 0;
      this.master.connect(c.destination);
      this.music = c.createGain();
      this.music.gain.value = 0.4;
      this.music.connect(this.master);
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const wind = c.createBufferSource();
      wind.buffer = this.noise;
      wind.loop = true;
      this.windTone = c.createBiquadFilter();
      this.windTone.type = "bandpass";
      this.windTone.Q.value = 0.8;
      this.windGain = c.createGain();
      this.windGain.gain.value = 0;
      wind.connect(this.windTone).connect(this.windGain).connect(this.master);
      wind.start();
      this.next = c.currentTime + 0.1;
      this.timer = window.setInterval(() => this.play(), 50);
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
  setOn(on: boolean) {
    this.on = on;
    if (this.ctx) this.master.gain.setTargetAtTime(on ? 0.8 : 0, this.ctx.currentTime, 0.02);
  }
  /** The rush of air rises with the fastest plane. */
  setWind(speed: number) {
    if (!this.ctx) return;
    const k = Math.min(1, Math.max(0, (speed - 4) / 16));
    this.windGain.gain.setTargetAtTime(speed ? 0.03 + k * k * 0.4 : 0, this.ctx.currentTime, 0.08);
    this.windTone.frequency.setTargetAtTime(350 + k * 1500, this.ctx.currentTime, 0.08);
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
  private hiss(at: number, len: number, vol: number, from: number, to = from, out: AudioNode = this.master) {
    const c = this.ctx!;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.noise;
    f.type = "bandpass";
    f.frequency.setValueAtTime(from, at);
    f.frequency.exponentialRampToValueAtTime(to, at + len);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random(), len);
  }
  private play() {
    const c = this.ctx!;
    if (c.state !== "running") return;
    const eighth = 60 / 104 / 2;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.2) {
      const i = this.beat++ % 32;
      const chord = CHORDS[Math.floor(i / 8)];
      const at = this.next + (i % 2 ? eighth * 0.12 : 0);
      this.next += eighth;
      // A plucked guitar comes first, then bass, tapping, and the tune on a whistle.
      const pluck = pitch(chord[1 + ((i * 2) % 3)]);
      this.note("triangle", pluck, pluck, at, 0.3, 0.16, this.music);
      if (this.layers > 0 && i % 4 === 0) this.note("sine", pitch(chord[0]), pitch(chord[0]), at, 0.45, 0.42, this.music);
      if (this.layers > 1) this.hiss(at, i % 4 === 2 ? 0.1 : 0.04, i % 4 === 2 ? 0.3 : 0.1, i % 4 === 2 ? 1700 : 6500, undefined, this.music);
      if (this.layers > 2 && TUNE[i]) this.note("sine", pitch(TUNE[i]), pitch(TUNE[i]) * 1.003, at, eighth * 1.7, 0.2, this.music);
      if (this.layers > 3 && i % 2 === 0) this.note("square", pitch(chord[3] + 12), pitch(chord[3] + 12), at, 0.1, 0.035, this.music);
    }
  }

  hear(type: Heard) {
    const c = this.ctx;
    if (!c || c.state !== "running" || !this.on) return;
    const at = c.currentTime;
    if (at - (this.last.get(type) ?? -1) < 0.05) return;
    this.last.set(type, at);
    const run = (notes: number[], gap: number, len: number, vol: number, wave: OscillatorType = "triangle") => notes.forEach((n, i) => this.note(wave, pitch(n), pitch(n), at + i * gap, len, vol));
    switch (type) {
      case "move": this.hiss(at, 0.05, 0.3, 2500); break;
      case "pick": this.hiss(at, 0.16, 0.5, 1200, 3500); break;
      case "crisp": this.hiss(at, 0.05, 1.2, 4500); this.hiss(at + 0.03, 0.09, 0.6, 2200); run([84, 91], 0.06, 0.25, 0.2); break;
      case "leave": this.note("triangle", 300, 190, at, 0.25, 0.2); break;
      case "throw": this.hiss(at, 0.4, 1, 500, 2600); break;
      case "gold": run([72, 76, 79, 84], 0.05, 0.25, 0.22); break;
      case "puff": this.hiss(at, 0.35, 1.1, 900, 400); break;
      case "empty": this.hiss(at, 0.08, 0.25, 500); break;
      case "rocket": case "zoom": this.hiss(at, 0.7, 1.2, 600, 4200); this.note("sawtooth", 120, 420, at, 0.5, 0.12); break;
      case "balloon": this.note("sine", 260, 720, at, 0.6, 0.22); break;
      case "bubble": run([84, 88, 95], 0.05, 0.2, 0.18, "sine"); break;
      case "puffs": run([76, 79], 0.08, 0.2, 0.22); break;
      case "pop": this.hiss(at, 0.06, 1.1, 2600); this.note("sine", 700, 180, at, 0.09, 0.3); break;
      case "roll": run([67, 72, 76, 79, 84, 91], 0.05, 0.3, 0.24); this.hiss(at, 0.8, 0.9, 800, 4000); break;
      case "swoop": this.hiss(at, 0.45, 0.9, 700, 3200); this.note("sine", 330, 760, at, 0.3, 0.14); break;
      case "stall": for (let i = 0; i < 5; i++) this.hiss(at + i * 0.06, 0.04, 0.5, 1500); break;
      case "loop": run([72, 76, 79, 84, 88], 0.06, 0.2, 0.22); break;
      case "hoop": this.note("triangle", 880, 1180, at, 0.16, 0.25); break;
      case "set": run([79, 84, 88, 91], 0.07, 0.25, 0.25); break;
      case "skip":
      case "bump": this.note("triangle", 170, 60, at, 0.18, 0.6); this.hiss(at, 0.18, 0.8, 1400, 500); break;
      case "bird": for (let i = 0; i < 3; i++) this.note("sine", 2100, 2900, at + i * 0.1, 0.07, 0.16); break;
      case "lantern": run([76, 83], 0.07, 0.4, 0.22, "sine"); break;
      case "horn": this.note("sawtooth", 116, 112, at, 0.7, 0.28); this.note("sawtooth", 146, 142, at, 0.7, 0.2); break;
      case "bang": this.hiss(at, 0.5, 1.4, 500, 160); this.hiss(at + 0.12, 0.6, 0.4, 5000); break;
      case "fan": this.hiss(at, 0.5, 0.5, 300, 900); break;
      case "scrape": this.hiss(at, 0.07, 0.4, 1000); break;
      case "land": this.hiss(at, 0.4, 0.8, 1500, 300); break;
      case "tick": this.note("square", 1400, 1200, at, 0.02, 0.06); break;
      case "star": run([84, 91], 0.09, 0.4, 0.25); break;
      case "best": run([72, 76, 79, 84, 79, 84, 88], 0.09, 0.3, 0.25); this.crowd(at, 1.4); break;
      case "clap": for (let i = 0; i < 4; i++) this.hiss(at + i * 0.09, 0.05, 0.6, 1300 + i * 120); break;
      case "honk": this.note("sawtooth", 330, 300, at, 0.22, 0.18); break;
      case "win": run([72, 72, 72, 76, 79, 76, 79, 84], 0.13, 0.4, 0.28); this.crowd(at + 0.3, 2.4); break;
      case "join": run([67, 74], 0.08, 0.2, 0.25); break;
    }
  }
  private crowd(at: number, len: number) {
    for (let i = 0; i < 26; i++) this.hiss(at + (i / 26) * len * (0.8 + Math.random() * 0.4), 0.06, 0.22, 900 + Math.random() * 1400);
  }
}

/** The English voices this device has, nicest match for Australia first. */
export function voices(): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === "undefined") return [];
  const rank = (v: SpeechSynthesisVoice) => (/en[-_]AU/i.test(v.lang) ? 0 : /en[-_]GB/i.test(v.lang) ? 1 : 2);
  return speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang)).sort((a, b) => rank(a) - rank(b));
}
export function readAloud(text: string, voice: string) {
  if (typeof speechSynthesis === "undefined") return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const all = voices();
  const pick = all.find((v) => v.voiceURI === voice) ?? all[0];
  if (pick) {
    u.voice = pick;
    u.lang = pick.lang;
  }
  speechSynthesis.speak(u);
}
