import type { Unit } from "./rules/words";

/** Letter sounds recorded by a grown-up. They stay in this browser. */
export interface Clip {
  rate: number;
  data: Float32Array<ArrayBuffer>;
}

/** Cut the quiet off both ends and even out the loudness. Nothing back means nothing was heard. */
export function trim(data: Float32Array, rate: number): Float32Array<ArrayBuffer> | null {
  const step = Math.max(1, Math.round(rate / 100));
  const loud: number[] = [];
  for (let i = 0; i < data.length; i += step) {
    let sum = 0;
    const end = Math.min(data.length, i + step);
    for (let j = i; j < end; j++) sum += data[j] ** 2;
    loud.push(Math.sqrt(sum / (end - i)));
  }
  const most = Math.max(0, ...loud);
  if (most < 0.004) return null;
  const over = (v: number) => v > most * 0.12;
  const from = Math.max(0, (loud.findIndex(over) - 3) * step);
  const to = Math.min(data.length, (loud.findLastIndex(over) + 5) * step);
  const out = new Float32Array(data.slice(from, to));
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const fade = Math.min(Math.round(rate * 0.01), out.length >> 1);
  for (let i = 0; i < out.length; i++) out[i] *= (0.9 / peak) * Math.min(1, i / fade, (out.length - 1 - i) / fade);
  return out;
}

const open = () =>
  new Promise<IDBDatabase>((done, fail) => {
    const ask = indexedDB.open("monster-cafe", 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore("sounds");
    ask.onsuccess = () => done(ask.result);
    ask.onerror = () => fail(ask.error);
  });
async function use<T>(mode: IDBTransactionMode, act: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((done, fail) => {
      const job = db.transaction("sounds", mode);
      const ask = act(job.objectStore("sounds"));
      job.oncomplete = () => done(ask.result);
      job.onabort = job.onerror = () => fail(job.error);
    });
  } finally {
    db.close();
  }
}
export async function loadClips(): Promise<Map<Unit, Clip>> {
  try {
    const [keys, clips] = [await use("readonly", (s) => s.getAllKeys()), await use<Clip[]>("readonly", (s) => s.getAll())];
    return new Map(keys.map((k, i) => [String(k), clips[i]]));
  } catch {
    return new Map();
  }
}
export const storeClip = (unit: Unit, clip: Clip) => use("readwrite", (s) => s.put(clip, unit));
export const dropClip = (unit: Unit) => use("readwrite", (s) => s.delete(unit));

/** Record from the microphone for a moment. */
export async function record(ms: number, ctx: AudioContext, started: () => void): Promise<Clip | null> {
  const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
  try {
    const rec = new MediaRecorder(mic);
    const parts: Blob[] = [];
    rec.ondataavailable = (e) => parts.push(e.data);
    const ended = new Promise((r) => (rec.onstop = r));
    rec.start();
    started();
    await new Promise((r) => setTimeout(r, ms));
    rec.stop();
    await ended;
    const heard = await ctx.decodeAudioData(await new Blob(parts, { type: rec.mimeType }).arrayBuffer());
    const data = trim(heard.getChannelData(0), heard.sampleRate);
    return data && { rate: heard.sampleRate, data };
  } finally {
    mic.getTracks().forEach((t) => t.stop());
  }
}
