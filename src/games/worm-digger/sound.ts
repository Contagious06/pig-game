import type { Theme } from "./rules/room";
import type { Noise } from "./rules/world";

/** All sound for Worm Digger is made here, note by note. */
interface Tune {
  bpm: number;
  /** Eighth notes, eight to a bar. A dot rests. */
  notes: string;
  /** One bass note a bar. */
  roots: string;
  wave: OscillatorType;
}
const SUNNY = "C5 . E5 G5 . E5 A5 G5 | E5 . D5 E5 . C5 D5 . | C5 . E5 G5 . A5 C6 A5 | G5 . E5 D5 . . . . | F5 . A5 C6 . A5 F5 . | E5 . G5 C6 . G5 E5 . | D5 E5 F5 D5 . G5 A5 B5 | C6 . G5 . C5 . . .";
const BOUNCY = "G5 . D5 . G5 A5 B5 . | A5 . E5 . A5 . . . | G5 . D5 . G5 A5 B5 D6 | C6 B5 A5 . D5 . . . | E5 . G5 C6 . B5 A5 . | B5 . G5 E5 . . D5 . | E5 F5 G5 A5 . B5 C6 A5 | G5 . D5 . G5 . . .";
const WOODS = "A4 . C5 E5 . D5 C5 . | D5 . F5 A5 . G5 F5 . | E5 . G5 E5 . D5 C5 . | B4 . D5 E5 . . . . | A4 . C5 E5 . A5 G5 . | F5 . E5 D5 . C5 D5 . | E5 D5 C5 B4 . C5 D5 B4 | A4 . E5 . A4 . . .";
const DRIP = "E5 . . B5 . . A5 . | . . G5 . . . . . | D5 . . A5 . . G5 . | . . E5 . . . . . | C5 . . G5 . . F5 . | . . E5 . D5 . . . | E5 . G5 . B5 . D6 . | B5 . . . . . . .";
const MARCH = "D5 . F5 D5 A5 . F5 . | D5 . F5 D5 A5 . . . | G5 . B5 G5 . E5 G5 . | A5 . G5 E5 . . . . | D5 . F5 D5 A5 . F5 . | C6 . A5 F5 . A5 C6 . | B5 A5 G5 E5 . F5 E5 . | D5 . A4 . D5 . . .";
const TICK = "C5 E5 G5 E5 C5 E5 G5 . | F5 A5 C6 A5 F5 . . . | D5 F5 B5 F5 D5 F5 G5 . | E5 G5 C6 G5 E5 . . . | A5 . E5 . C6 . A5 . | F5 A5 F5 D5 . . F5 . | G5 F5 D5 B4 . D5 G5 B5 | C6 . C6 . C5 . . .";
const BREEZE = "G5 . . B5 D6 . B5 . | C6 . A5 . E5 . . . | F5 . A5 . D6 C6 A5 . | B5 . . G5 . . . . | E5 . G5 B5 . A5 G5 . | C6 . . B5 A5 . G5 . | A5 G5 F5 D5 . F5 A5 C6 | B5 . G5 . G5 . . .";
const RUMBLE = "E4 . G4 A4 . B4 A4 G4 | E4 . G4 E4 . D4 . . | D4 . F4 A4 . C5 B4 A4 | G4 . B4 . E5 . . . | C5 . B4 A4 . G4 A4 . | E4 . G4 C5 . B4 G4 . | A4 G4 F4 D4 . F4 A4 B4 | E5 . B4 . E4 . . .";
const SANDY = "D4 . E4 F4 . A4 G4 F4 | E4 . F4 D4 . . . . | G4 . A4 B4 . D5 C5 B4 | A4 . . G4 A4 . . . | D5 . C5 A4 . F4 A4 . | G4 . F4 E4 . C4 E4 . | A4 G4 F4 E4 . F4 G4 E4 | D4 . A4 . D4 . . .";
const TUNES: Record<Theme, Tune> = {
  burrow: { bpm: 96, wave: "triangle", notes: SUNNY, roots: "C3 A2 C3 G2 F2 C3 G2 C3" },
  garden: { bpm: 126, wave: "square", notes: SUNNY, roots: "C3 A2 C3 G2 F2 C3 G2 C3" },
  meadow: { bpm: 138, wave: "square", notes: BOUNCY, roots: "G2 A2 G2 D3 C3 E3 C3 G2" },
  timber: { bpm: 118, wave: "square", notes: WOODS, roots: "A2 D3 C3 E3 A2 D3 E3 A2" },
  caves: { bpm: 92, wave: "sine", notes: DRIP, roots: "E3 E3 D3 E3 C3 D3 E3 E3" },
  ridge: { bpm: 146, wave: "square", notes: WOODS, roots: "A2 F2 C3 G2 A2 F2 G2 A2" },
  frost: { bpm: 112, wave: "sine", notes: SUNNY, roots: "C3 A2 F2 G2 F2 C3 G2 C3" },
  bay: { bpm: 104, wave: "triangle", notes: BOUNCY, roots: "G2 E3 C3 D3 C3 G2 D3 G2" },
  hive: { bpm: 152, wave: "square", notes: MARCH, roots: "D3 D3 G2 A2 D3 F2 G2 D3" },
  moon: { bpm: 84, wave: "sine", notes: DRIP, roots: "C3 G2 F2 C3 F2 G2 E3 C3" },
  den: { bpm: 100, wave: "triangle", notes: WOODS, roots: "A2 D3 C3 E3 A2 D3 E3 A2" },
  toys: { bpm: 140, wave: "square", notes: TICK, roots: "C3 F2 G2 C3 A2 F2 G2 C3" },
  cookie: { bpm: 130, wave: "triangle", notes: TICK, roots: "C3 F2 G2 C3 A2 F2 G2 C3" },
  honey: { bpm: 98, wave: "triangle", notes: SUNNY, roots: "C3 A2 F2 G2 F2 C3 G2 C3" },
  kite: { bpm: 120, wave: "sine", notes: BREEZE, roots: "G2 C3 D3 G2 E3 C3 D3 G2" },
  neon: { bpm: 148, wave: "square", notes: MARCH, roots: "D3 D3 G2 A2 D3 F2 G2 D3" },
  geyser: { bpm: 126, wave: "square", notes: WOODS, roots: "A2 F2 C3 G2 A2 F2 G2 A2" },
  harvest: { bpm: 116, wave: "square", notes: BREEZE, roots: "G2 C3 D3 G2 E3 C3 D3 G2" },
  circus: { bpm: 156, wave: "square", notes: TICK, roots: "C3 F2 G2 C3 A2 F2 G2 C3" },
  mirror: { bpm: 88, wave: "sine", notes: DRIP, roots: "C3 G2 F2 C3 F2 G2 E3 C3" },
  castle: { bpm: 150, wave: "square", notes: BREEZE, roots: "G2 C3 D3 G2 E3 C3 D3 G2" },
  deep: { bpm: 94, wave: "triangle", notes: RUMBLE, roots: "E3 C3 D3 E3 A2 C3 D3 E3" },
  mine: { bpm: 122, wave: "square", notes: RUMBLE, roots: "E3 C3 D3 E3 A2 C3 D3 E3" },
  dune: { bpm: 108, wave: "square", notes: SANDY, roots: "D3 D3 G2 A2 D3 C3 A2 D3" },
  spring: { bpm: 116, wave: "triangle", notes: BREEZE, roots: "G2 C3 D3 G2 E3 C3 D3 G2" },
  boom: { bpm: 144, wave: "square", notes: RUMBLE, roots: "E3 C3 D3 E3 A2 C3 D3 E3" },
  moss: { bpm: 110, wave: "triangle", notes: WOODS, roots: "A2 D3 C3 E3 A2 D3 E3 A2" },
  mole: { bpm: 134, wave: "square", notes: TICK, roots: "C3 F2 G2 C3 A2 F2 G2 C3" },
  sunbeam: { bpm: 96, wave: "sine", notes: BREEZE, roots: "G2 C3 D3 G2 E3 C3 D3 G2" },
  feather: { bpm: 100, wave: "sine", notes: TICK, roots: "C3 F2 G2 C3 A2 F2 G2 C3" },
  treasure: { bpm: 126, wave: "square", notes: SANDY, roots: "D3 D3 G2 A2 D3 C3 A2 D3" },
  bigdig: { bpm: 152, wave: "square", notes: RUMBLE, roots: "E3 C3 D3 E3 A2 C3 D3 E3" },
  party: { bpm: 144, wave: "square", notes: BOUNCY, roots: "G2 D3 G2 D3 C3 E3 C3 G2" },
};
const pitch = (n: string) => 440 * 2 ** (({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[n[0]]! + (Number(n[1]) - 4) * 12) / 12);

export class Sound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private muffle!: BiquadFilterNode;
  private noise!: AudioBuffer;
  private timer = 0;
  private tune: { bpm: number; wave: OscillatorType; notes: string[]; roots: string[] } | null = null;
  private beat = 0;
  private next = 0;
  private last = new Map<string, number>();
  private streak = 0;
  private streakAt = 0;
  constructor(private on: boolean) {}

  /** Browsers stay silent until a press, so call this from any press. */
  wake() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.master = c.createGain();
      this.master.gain.value = this.on ? 0.8 : 0;
      this.master.connect(c.destination);
      this.muffle = c.createBiquadFilter();
      this.muffle.type = "lowpass";
      this.muffle.frequency.value = 9000;
      this.music = c.createGain();
      this.music.gain.value = 0.45;
      this.music.connect(this.muffle).connect(this.master);
      this.noise = c.createBuffer(1, c.sampleRate / 2, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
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
  setTune(theme: Theme) {
    const { bpm, wave, notes, roots } = TUNES[theme];
    this.tune = { bpm, wave, notes: notes.replace(/\|/g, " ").trim().split(/\s+/), roots: roots.split(" ") };
    this.beat = 0;
  }
  /** Music goes soft and muffled under the ground. */
  setUnderground(under: boolean) {
    if (this.ctx) this.muffle.frequency.setTargetAtTime(under ? 700 : 9000, this.ctx.currentTime, under ? 0.15 : 0.05);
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
    s.buffer = this.noise;
    f.type = "bandpass";
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, 0, len);
  }

  private play() {
    const c = this.ctx!;
    const { tune } = this;
    if (c.state !== "running" || !tune) return;
    const eighth = 30 / tune.bpm;
    // After a pause in the page, carry on from now rather than rushing to catch up.
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.2) {
      const i = this.beat % tune.notes.length;
      const at = this.next + (i % 2 ? eighth * 0.16 : 0);
      const n = tune.notes[i];
      if (n !== ".") {
        const loud = tune.wave === "square" ? 0.07 : 0.2;
        this.note(tune.wave, pitch(n), pitch(n), at, eighth * (tune.wave === "sine" ? 4 : 1.6), loud, this.music);
      }
      const root = pitch(tune.roots[Math.floor(i / 8)]);
      if (i % 4 === 0) this.note("triangle", root, root, at, eighth * 2, 0.26, this.music);
      if (i % 4 === 2) this.note("triangle", root * 1.5, root * 1.5, at, eighth * 1.4, 0.18, this.music);
      if (i % 2 && tune.wave === "square") this.hiss(at, 0.04, 0.06, 7000, this.music);
      this.beat++;
      this.next += eighth;
    }
  }

  hear(type: Noise | "clear") {
    const c = this.ctx;
    if (!c || c.state !== "running" || !this.on) return;
    const at = c.currentTime;
    // The same sound many times at once is just loud.
    if (at - (this.last.get(type) ?? -1) < 0.055) return;
    this.last.set(type, at);
    const run = (notes: number[], gap: number, len: number, vol: number, wave: OscillatorType = "square") =>
      notes.forEach((n, i) => this.note(wave, n, n, at + i * gap, len, vol));
    switch (type) {
      case "clear":
        this.hiss(at, 0.07, 0.5, 420 + Math.random() * 500);
        this.note("triangle", 130 + Math.random() * 60, 70, at, 0.06, 0.25);
        break;
      case "jump": this.note("square", 240, 560, at, 0.13, 0.1); break;
      case "land": this.note("triangle", 150, 60, at, 0.09, 0.35); break;
      case "pop": this.note("sine", 260, 1050, at, 0.13, 0.35); break;
      case "crumb": {
        // Crumbs picked up quickly climb the scale.
        this.streak = at - this.streakAt < 0.9 ? Math.min(9, this.streak + 1) : 0;
        this.streakAt = at;
        const n = 660 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][this.streak] / 12);
        this.note("square", n, n, at, 0.07, 0.08);
        this.note("square", n * 1.5, n * 1.5, at + 0.06, 0.12, 0.07);
        break;
      }
      case "gem": run([784, 988, 1175, 1568, 1976], 0.07, 0.25, 0.09); break;
      case "crack": this.hiss(at, 0.05, 0.3, 2400); break;
      case "crumble": this.hiss(at, 0.16, 0.4, 900); this.note("triangle", 190, 80, at, 0.12, 0.25); break;
      case "boom": this.hiss(at, 0.55, 1, 240); this.hiss(at, 0.2, 0.6, 1100); this.note("triangle", 140, 32, at, 0.5, 0.7); break;
      case "bean": run([392, 523, 659, 784, 988], 0.09, 0.22, 0.12, "sine"); break;
      case "turn": this.note("sine", 880, 1320, at, 0.14, 0.2); this.hiss(at, 0.06, 0.2, 4000); break;
      case "sniff": for (const d of [0, 0.14]) this.hiss(at + d, 0.1, 0.3, 2600); run([784, 1047], 0.14, 0.14, 0.1, "sine"); break;
      case "chew": this.hiss(at, 0.06, 0.35, 700); this.note("triangle", 170, 90, at, 0.06, 0.2); break;
      case "regrow": this.note("sine", 420, 620, at, 0.07, 0.04); break;
      case "flip": run([587, 880], 0.07, 0.25, 0.14, "sine"); this.note("square", 300, 600, at, 0.1, 0.05); break;
      case "lift": this.note("sine", 260, 520, at, 0.1, 0.3); break;
      case "toss": this.hiss(at, 0.14, 0.3, 1500); this.note("sine", 420, 260, at, 0.16, 0.2); break;
      case "geyser": this.hiss(at, 0.5, 0.35, 700); break;
      case "nope": run([196, 165], 0.09, 0.12, 0.08); break;
      case "tool": case "key": case "hat": run([523, 784, 1047], 0.08, 0.2, 0.1); break;
      case "swing": this.hiss(at, 0.12, 0.25, 1800); break;
      case "thump": this.note("triangle", 120, 45, at, 0.16, 0.6); this.hiss(at, 0.08, 0.35, 300); break;
      case "timber": this.note("sawtooth", 160, 50, at, 0.6, 0.15); this.hiss(at + 0.55, 0.3, 0.8, 260); break;
      case "hook": this.note("square", 900, 1300, at, 0.06, 0.08); break;
      case "dash": this.hiss(at, 0.25, 0.6, 1300); this.note("sawtooth", 200, 700, at, 0.2, 0.08); break;
      case "bounce": this.note("sine", 180, 720, at, 0.24, 0.4); break;
      case "splash": this.hiss(at, 0.35, 0.6, 900); break;
      case "saved": run([659, 784], 0.08, 0.14, 0.08, "sine"); break;
      case "door": run([330, 415, 494], 0.07, 0.16, 0.1); this.hiss(at, 0.25, 0.3, 200); break;
      case "click": this.note("square", 700, 500, at, 0.06, 0.1); break;
      case "lever": run([392, 523, 659], 0.06, 0.14, 0.1); break;
      case "load": this.note("sine", 200, 420, at, 0.5, 0.25); break;
      case "fire": this.hiss(at, 0.3, 0.9, 400); this.note("triangle", 260, 50, at, 0.3, 0.6); break;
      case "zoom": this.note("sawtooth", 300, 1400, at, 0.35, 0.09); break;
      case "cart": run([440, 440, 660], 0.09, 0.1, 0.09); break;
      case "wake": run([988, 1319], 0.08, 0.3, 0.12, "sine"); break;
      case "slide": this.hiss(at, 0.3, 0.25, 3200); break;
      case "warp": this.note("sine", 300, 1300, at, 0.22, 0.25); this.note("sine", 1300, 420, at + 0.16, 0.2, 0.18); break;
      case "bump": this.note("square", 300, 110, at, 0.14, 0.12); break;
      case "tick": this.note("square", 1200, 1100, at, 0.03, 0.08); break;
      case "skip": this.hiss(at, 0.12, 0.35, 1500); this.note("sine", 300, 620, at, 0.1, 0.2); break;
      case "note7": this.note("sine", 523, 523, at, 0.6, 0.3); break;
      case "note8": this.note("sine", 659, 659, at, 0.6, 0.3); break;
      case "note9": this.note("sine", 784, 784, at, 0.6, 0.3); break;
      case "tune": run([523, 659, 784, 1047], 0.09, 0.3, 0.12, "sine"); break;
      case "enter": this.note("sine", 700, 180, at, 0.4, 0.3); break;
      case "baby": run([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.11, 0.35, 0.1); break;
    }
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
  u.pitch = 1.2;
  speechSynthesis.speak(u);
}
