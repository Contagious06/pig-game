"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { sound } from "../game/audio";
import { DEVICES, Input, deviceName, rumble, type DeviceId } from "../game/input";
import { useSave } from "../game/save";
import { PIGS } from "../game/sprites";
import { NO_INPUT, type PlayerInput } from "../game/world";
import type { Seat } from "./Game";
import { Backdrop, Btn, PigPortrait } from "./ui";

interface Slot extends Seat {
  ready: boolean;
}

export default function Lobby({ seats, onReady, onBack }: { seats: Seat[]; onReady: (s: Seat[]) => void; onBack: () => void }) {
  const [slots, setSlots] = useState<Slot[]>(() => seats.map((s) => ({ ...s, ready: false })));
  const { looks } = useSave();
  const now = useRef(slots);
  const root = useRef<HTMLElement>(null);
  const finish = useRef({ onReady, onBack });
  useEffect(() => {
    finish.current = { onReady, onBack };
  });

  const change = useCallback((f: (s: Slot[]) => Slot[]) => {
    now.current = f(now.current);
    setSlots(now.current);
  }, []);
  const freePig = (list: Slot[], from: string | null, dir: 1 | -1) => {
    const taken = new Set(list.map((s) => s.pig));
    let i = from ? PIGS.findIndex((p) => p.id === from) : -1;
    for (let k = 0; k < PIGS.length; k++) {
      i = (i + dir + PIGS.length) % PIGS.length;
      if (!taken.has(PIGS[i].id)) return PIGS[i].id;
    }
    return from ?? PIGS[0].id;
  };
  const join = useCallback((device: DeviceId) => {
    if (now.current.some((s) => s.device === device) || now.current.length >= 4) return;
    const pig = freePig(now.current, null, 1);
    change((l) => [...l, { device, pig, ready: false }]);
    sound.oink(PIGS.find((p) => p.id === pig)!.pitch);
    sound.say(PIGS.find((p) => p.id === pig)!.name, true);
    rumble(device, 0.6, 160);
  }, [change]);
  const swap = useCallback((device: DeviceId, dir: 1 | -1) => {
    change((l) => l.map((s) => (s.device === device && !s.ready ? { ...s, pig: freePig(l, s.pig, dir) } : s)));
    sound.click();
  }, [change]);

  useEffect(() => {
    const input = new Input(root.current);
    const prev = new Map<DeviceId, PlayerInput>();
    let frame = 0;
    let readyFor = 0;
    let last = performance.now();
    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      for (const d of DEVICES) {
        if (d === "touch") continue;
        const i = { ...input.read(d) };
        const p = prev.get(d);
        prev.set(d, i);
        if (!p) continue;
        const slot = now.current.find((s) => s.device === d);
        if (i.jump && !p.jump) {
          sound.unlock();
          if (!slot) join(d);
          else if (!slot.ready) {
            change((l) => l.map((s) => (s === slot ? { ...s, ready: true } : s)));
            sound.jingle([0, 2, 4], 0.07);
          }
        }
        if (i.action && !p.action) {
          if (slot) {
            change((l) => (slot.ready ? l.map((s) => (s === slot ? { ...s, ready: false } : s)) : l.filter((s) => s !== slot)));
            sound.pop();
          }
        }
        if (slot && Math.abs(i.x) > 0.5 && Math.abs((p ?? NO_INPUT).x) <= 0.5) swap(d, i.x > 0 ? 1 : -1);
      }
      input.endFrame();
      const all = now.current.length > 0 && now.current.every((s) => s.ready);
      readyFor = all ? readyFor + dt : 0;
      if (readyFor > 0.7) finish.current.onReady(now.current.map(({ device, pig }) => ({ device, pig })));
    };
    frame = requestAnimationFrame(loop);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && finish.current.onBack();
    window.addEventListener("keydown", esc);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", esc);
      input.dispose();
    };
  }, [change, join, swap]);

  const clickJoin = (touch: boolean) => {
    const used = new Set(slots.map((s) => s.device));
    const order: DeviceId[] = touch ? ["touch", "keys1", "keys2"] : ["keys1", "keys2"];
    const d = order.find((x) => !used.has(x));
    if (d) join(d);
  };
  const go = () => {
    const list = slots.length ? slots : [{ device: (matchMedia("(pointer: coarse)").matches ? "touch" : "keys1") as DeviceId, pig: "pip", ready: true }];
    onReady(list.map(({ device, pig }) => ({ device, pig })));
  };
  return (
    <main className="screen lobby" ref={root}>
      <Backdrop theme="hills" still />
      <h2 className="heading">Who is playing?</h2>
      <div className="slots">
        {[0, 1, 2, 3].map((i) => {
          const s = slots[i];
          if (!s)
            return (
              <button key={i} type="button" tabIndex={-1} className="card slot empty" onPointerUp={(e) => { sound.unlock(); clickJoin(e.pointerType === "touch"); }}>
                <span className="plus">+</span>
                <span className="join">Press to join</span>
                <span className="keys"><kbd className="pad a">A</kbd> <kbd>W</kbd> <kbd>↑</kbd></span>
              </button>
            );
          const pig = PIGS.find((p) => p.id === s.pig)!;
          return (
            <div key={i} className={`card slot p${i} ${s.ready ? "ready" : ""}`}>
              <strong>{pig.name}</strong>
              <div className="picker">
                <button type="button" tabIndex={-1} aria-label="Previous pig" onClick={() => swap(s.device, -1)}>‹</button>
                <PigPortrait pig={pig} look={looks[pig.id]} pose={s.ready ? { mood: "dance" } : undefined} />
                <button type="button" tabIndex={-1} aria-label="Next pig" onClick={() => swap(s.device, 1)}>›</button>
              </div>
              <span className="device">{deviceName(s.device)}</span>
              <span className="state">{s.ready ? "Ready!" : s.device === "touch" ? "Press Let’s go!" : "Jump when ready"}</span>
              <button type="button" tabIndex={-1} className="leave" aria-label={`Remove ${pig.name}`} onClick={() => change((l) => l.filter((x) => x.device !== s.device))}>×</button>
            </div>
          );
        })}
      </div>
      <div className="row foot">
        <Btn tone="white" tabIndex={-1} onClick={onBack}>Back</Btn>
        <Btn tone="green" big tabIndex={-1} onClick={go} say="Here we go!">Let’s go!</Btn>
      </div>
      <p className="note">Press left or right to change your pig. Controllers wake up when you press a button.</p>
    </main>
  );
}
