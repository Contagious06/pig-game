"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { cook, hint, inPot, keepRight, place, takeOut, type Cooked, type Customer, type Tile } from "./rules/shift";
import { SOUND_HELP, type Dish, type Effect, type Unit } from "./rules/words";
import type { Noise } from "./sound";
import { Decor } from "./view/decor";
import { MONSTERS, Monster, type Mood } from "./view/Monster";
import { Picture } from "./view/pictures";

/** What the kitchen needs from the game around it. */
export interface Host {
  hear: (n: Noise) => void;
  /** Resolves when it has been said, or at once with the voice off. */
  say: (text: string, pitch?: number, rate?: number) => Promise<void>;
  /** The recorded sound of a letter; false when there is none. */
  letter: (u: Unit) => Promise<boolean>;
  /** Whether the voice is on. */
  speaking: boolean;
  hush: () => void;
  found: (word: string) => void;
  tried: (dish: Dish, units: Unit[]) => void;
  decor: string[];
  chefs: 1 | 2;
}
type Phase = "arrive" | "think" | "cook" | "serve" | "react" | "leave";
const QUIPS: Record<Effect, string[]> = {
  wear: ["How do I look?", "Ooh, fancy!"],
  friend: ["My new best friend!", "Hee hee, that tickles!"],
  burp: ["Buuurp! Pardon me!", "BURP! That was yummy!"],
  grow: ["I am sooo big!", "Uh oh! I'm growing!"],
  spin: ["Wheeee!", "I'm so dizzy!"],
  glow: ["I'm all shiny!", "Look at me glow!"],
  bubble: ["Blub blub blub!", "Bubbles!"],
  float: ["I'm flying!", "Up, up and away!"],
  sleep: ["Zzzzz... so sleepy...", "Night night! Zzzzz..."],
  squirt: ["Splish splash!", "Pfffft! I'm leaking!"],
  zoom: ["Beep beep!", "Vroom vroom!"],
  bounce: ["Boing! Boing!", "Boing! Ooh, my bottom!"],
  colour: ["I've changed colour!", "Oh no, I'm all messy!"],
  shake: ["Wobble wobble!", "Crunchy! My teeth are shaking!"],
};
const ASKS = ["I want #!", "Please may I have #?", "My tummy wants #!", "Yum! I would like #!"];
const some = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const MAX_FREE = 5;

export function Room({ decor, children }: { decor: string[]; children?: React.ReactNode }) {
  return (
    <div className="room">
      <div className="window" aria-hidden="true"><i /><i /><i /></div>
      {decor.map((d) => <Decor key={d} id={d} />)}
      {children}
    </div>
  );
}

function Tiles({ tile, glow, dim, onUse }: { tile: Tile; glow: boolean; dim: boolean; onUse: (t: Tile, slot?: number) => void }) {
  const from = useRef<{ x: number; y: number } | null>(null);
  const [move, setMove] = useState<{ x: number; y: number } | null>(null);
  return (
    <button
      type="button"
      className={`tile${glow ? " glow" : ""}${tile.fixed ? " fixed" : ""}${move ? " held" : ""}`}
      data-kind={/^[aeiou]$/.test(tile.unit) ? "vowel" : tile.unit.length > 1 ? "pair" : "plain"}
      disabled={dim}
      style={move ? { transform: `translate(${move.x}px, ${move.y}px) rotate(-6deg) scale(1.12)` } : undefined}
      onPointerDown={(e) => {
        if (e.button) return;
        from.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!from.current) return;
        const x = e.clientX - from.current.x;
        const y = e.clientY - from.current.y;
        if (move || Math.hypot(x, y) > 12) setMove({ x, y });
      }}
      onPointerCancel={() => { from.current = null; setMove(null); }}
      onPointerUp={(e) => {
        const dragged = move;
        const began = from.current;
        from.current = null;
        setMove(null);
        if (!began) return;
        if (!dragged) return onUse(tile);
        const slot = document.elementsFromPoint(e.clientX, e.clientY).map((el) => (el as HTMLElement).closest<HTMLElement>("[data-slot]")).find(Boolean);
        if (slot) return onUse(tile, Number(slot.dataset.slot));
        // Anywhere up near the pot counts. Small hands miss.
        if (tile.slot < 0 ? dragged.y < -40 : dragged.y > 40) onUse(tile);
      }}
      onClick={(e) => { if (e.detail === 0) onUse(tile); }}
    >
      {tile.unit}
    </button>
  );
}

/**
 * The café at work. With `shift` it serves those customers in turn; without,
 * it is the silly kitchen, where any word can be cooked for fun.
 */
export function Kitchen({ shift, sounds, host, onDone, onLeave }: { shift?: Customer[]; sounds: Unit[]; host: Host; onDone?: () => void; onLeave: () => void }) {
  const free = !shift;
  const [at, setAt] = useState({ guest: 0, order: 0 });
  const [freeGuest, setFreeGuest] = useState(() => Math.floor(Math.random() * MONSTERS.length));
  const customer = shift?.[at.guest];
  const order = customer?.orders[at.order];
  const look = customer?.monster ?? freeGuest;
  const { pitch } = MONSTERS[look];

  const [phase, setPhase] = useState<Phase>("arrive");
  const [tiles, setTiles] = useState<Tile[]>(order?.tiles ?? []);
  const [misses, setMisses] = useState(0);
  const [lit, setLit] = useState(-1);
  const [out, setOut] = useState<Cooked | null>(null);
  const [mood, setMood] = useState<Mood>("happy");
  const [effect, setEffect] = useState<Effect | "goo" | "">("");
  const [words, setWords] = useState("");
  const [showing, setShowing] = useState<Unit>("");
  const [stuck, setStuck] = useState(false);

  // Each run of steps checks it is still the latest, so leaving or moving on stops the old one.
  const run = useRef(0);
  const hostRef = useRef(host);
  hostRef.current = host;
  const timing = useCallback(() => {
    const mine = ++run.current;
    const check = () => (mine === run.current ? undefined : new Promise<never>(() => {}));
    return {
      wait: async (ms: number) => { await new Promise((r) => setTimeout(r, ms)); await check(); },
      then: async <T,>(p: Promise<T>) => { const v = await p; await check(); return v; },
    };
  }, []);

  const asking = useRef("");
  const ask = useCallback(() => hostRef.current.say(asking.current, pitch), [pitch]);

  // A new customer, or the next part of a feast.
  useEffect(() => {
    const t = timing();
    const h = hostRef.current;
    setTiles(order?.tiles ?? []);
    setMisses(0);
    setStuck(false);
    setLit(-1);
    setOut(null);
    setEffect("");
    setMood("happy");
    void (async () => {
      if (at.order === 0) {
        setPhase("arrive");
        setWords("");
        h.hear("hello");
        await t.wait(900);
      }
      if (!order) asking.current = "Cook me something silly!";
      else if (order.kind === "read") asking.current = "Read my sign! Can you find it?";
      else if (order.kind === "swap") asking.current = `Oops! The pot says ${inPot(order.tiles).map((x) => x.unit).join("")}. I want ${order.dish.ask}!`;
      else if (customer!.kind === "feast") asking.current = ["I am very, very hungry! ", "More! ", "One more! "][at.order] + `I want ${order.dish.ask}!`;
      else asking.current = some(ASKS).replace("#", order.dish.ask);
      setWords(asking.current);
      setPhase("think");
      await ask();
    })();
    return () => { run.current++; h.hush(); };
    // Only a change of customer or order starts this again.
  }, [order, freeGuest]); // eslint-disable-line

  // If nothing happens for a while, show the next step.
  useEffect(() => {
    if (free || phase !== "think") return;
    setStuck(false);
    const id = setTimeout(() => setStuck(true), 14000);
    return () => clearTimeout(id);
  }, [tiles, phase, free]);

  const size = order ? order.dish.units.length : Math.min(MAX_FREE, inPot(tiles).length + 1);
  const pot = inPot(tiles);
  const empty = Array.from({ length: size }, (_, i) => i).find((i) => !pot.some((p) => p.slot === i));
  const ready = phase === "think" && (free ? pot.length >= 2 : pot.length === size);
  const help = !free && (misses >= 2 || stuck) && order ? hint(tiles, order.dish) : -1;

  const sound = async (u: Unit) => {
    setShowing(u);
    if (!(await hostRef.current.letter(u))) await hostRef.current.say(SOUND_HELP[u].as, 1.1);
  };
  const showTimer = useRef(0);
  const hearTile = (u: Unit) => {
    void sound(u);
    clearTimeout(showTimer.current);
    showTimer.current = window.setTimeout(() => setShowing(""), 1700);
  };
  useEffect(() => () => clearTimeout(showTimer.current), []);

  const use = (tile: Tile, slot?: number) => {
    if (phase !== "think") return;
    if (tile.slot >= 0 && slot === undefined) {
      if (tile.fixed) return hearTile(tile.unit);
      host.hear("back");
      return setTiles(free ? tiles.filter((t) => t.id !== tile.id).map((t) => (t.slot > tile.slot ? { ...t, slot: t.slot - 1 } : t)) : takeOut(tiles, tile.id));
    }
    const next = place(tiles, tile.id, size, slot);
    hearTile(tile.unit);
    if (next !== tiles) host.hear("plop");
    setTiles(next);
  };
  /** The silly kitchen never runs out of a letter. */
  const add = (unit: Unit) => {
    if (phase !== "think") return;
    hearTile(unit);
    if (pot.length >= MAX_FREE) return;
    host.hear("plop");
    setTiles([...tiles, { id: Date.now() + Math.random(), unit, slot: pot.length, fixed: false }]);
  };

  /** The monster gets it, right or wrong. */
  const serve = async (t: ReturnType<typeof timing>, c: Cooked, right: boolean) => {
    const h = hostRef.current;
    setOut(c);
    setPhase("serve");
    setMood("open");
    h.hear("fly");
    await t.wait(750);
    setPhase("react");
    if (c.is === "dish") {
      const e = c.dish.effect;
      h.found(c.word);
      if (e !== "wear" && e !== "friend") {
        setMood("chew");
        h.hear("munch");
        await t.wait(900);
      }
      setEffect(e);
      h.hear(e);
      setMood(e === "sleep" ? "sleep" : e === "burp" || e === "squirt" ? "open" : "happy");
      const line = some(QUIPS[e]);
      setWords(right || free ? `${cap(c.word)}! ${line}` : `That's ${c.dish.ask}! ${line}`);
      await t.wait(e === "burp" ? 800 : 250);
      await Promise.all([t.wait(2100), t.then(h.say(right || free ? `${c.word}! ${line}` : `That is ${c.dish.ask}! ${line}`, pitch))]);
      if (right) h.hear("yay");
    } else {
      setEffect("goo");
      setMood("yuck");
      h.hear("splat");
      const line = c.is === "word" ? `${cap(c.word)}! That's a real word, but I can't eat it!` : c.say ? `${cap(c.word)}? What is a ${c.word}? Yuck, goo!` : "Splat! Yuck, goo!";
      setWords(line);
      await t.wait(300);
      await Promise.all([t.wait(1500), t.then(h.say(line, pitch))]);
    }
  };
  const onward = async (t: ReturnType<typeof timing>) => {
    if (!shift || !customer) return;
    if (at.order + 1 < customer.orders.length) return setAt({ guest: at.guest, order: at.order + 1 });
    if (customer.kind === "feast") {
      setEffect("burp");
      setMood("open");
      setWords("BUUUUURP! Best café ever!");
      hostRef.current.hear("burp");
      await t.wait(800);
      await Promise.all([t.wait(1500), t.then(hostRef.current.say("Best café ever!", pitch))]);
    }
    setPhase("leave");
    setWords("");
    await t.wait(700);
    if (at.guest + 1 < shift.length) setAt({ guest: at.guest + 1, order: 0 });
    else onDone?.();
  };
  const again = () => {
    setOut(null);
    setEffect("");
    setMood("happy");
    setWords(asking.current);
    setPhase("think");
    void ask();
  };

  const start = async () => {
    if (!ready) return;
    const t = timing();
    const h = hostRef.current;
    const units = pot.map((p) => p.unit);
    const c = cook(units);
    const right = !!order && c.word === order.dish.word;
    if (order) h.tried(order.dish, units);
    h.hush();
    setShowing("");
    setWords("");
    setPhase("cook");
    h.hear("boil");
    await t.wait(350);
    // Say each sound in turn, then the whole word.
    for (const [i, u] of units.entries()) {
      setLit(i);
      if (!(await t.then(h.letter(u)))) {
        h.hear("tap");
        await t.wait(320);
      }
      await t.wait(120);
    }
    setLit(99);
    if (c.is !== "goo" || c.say) await t.then(h.say(c.word, 1.1, 0.7));
    setLit(-1);
    h.hear("ding");
    await serve(t, c, right);
    if (free) {
      setTiles([]);
      return again();
    }
    if (right) return onward(t);
    setMisses(misses + 1);
    setTiles(keepRight(tiles, order!.dish));
    again();
  };
  /** Reading: give the monster something from the shelf. */
  const give = async (d: Dish) => {
    if (phase !== "think") return;
    const t = timing();
    const right = d === order!.dish;
    host.tried(order!.dish, right ? d.units : order!.dish.units.map((u) => (d.units.includes(u) ? u : "")));
    host.hush();
    await serve(t, { is: "dish", word: d.word, dish: d }, right);
    if (right) return onward(t);
    setMisses(misses + 1);
    again();
  };
  const sign = async () => {
    const t = timing();
    for (const [i, u] of order!.dish.units.entries()) {
      setLit(i);
      if (!(await t.then(host.letter(u)))) await t.then(host.say(SOUND_HELP[u].as));
      await t.wait(host.speaking ? 80 : 450);
    }
    setLit(-1);
  };

  // Typing works too. Enter cooks, unless somebody is using Tab to move between buttons.
  const tabbing = useRef(false);
  const key = useRef<(e: KeyboardEvent) => void>(() => {});
  key.current = (e) => {
    if (e.key === "Tab") tabbing.current = true;
    if (e.ctrlKey || e.metaKey || e.altKey || phase !== "think" || order?.kind === "read") return;
    if (e.key === "Enter" && ready && !tabbing.current) {
      e.preventDefault();
      return void start();
    }
    if (e.key === "Backspace") {
      const last = pot.filter((p) => !p.fixed).at(-1);
      return last && use(last);
    }
    const k = e.key.toLowerCase();
    if (free) return sounds.includes(k) ? add(k) : undefined;
    const tile = tiles.find((x) => x.slot < 0 && x.unit === k) ?? tiles.find((x) => x.slot < 0 && x.unit[0] === k);
    if (tile) use(tile);
  };
  useEffect(() => {
    const press = (e: KeyboardEvent) => key.current(e);
    const point = () => { tabbing.current = false; };
    window.addEventListener("keydown", press);
    window.addEventListener("pointerdown", point);
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("pointerdown", point);
    };
  }, []);

  const eaten = phase === "react" && out?.is === "dish" && out.dish.effect !== "wear" && out.dish.effect !== "friend";
  const feast = customer?.kind === "feast";
  return (
    <main className="cafe">
      <Room decor={host.decor}>
        <div key={`${at.guest}-${freeGuest}`} className={`guest ${phase}${effect ? ` fx-${effect}` : ""}${feast ? ` feast b${at.order}` : ""}`}>
          <div className="wiggle">
            <Monster look={look} mood={mood} down={phase === "cook"} crown={feast} />
            {out && phase === "react" && !eaten && <Picture name={out.is === "dish" ? out.word : "goo"} className={`onhead ${out.is === "dish" ? out.dish.effect : "goo"}`} />}
          </div>
          {effect && <div className="bits" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ "--n": i } as React.CSSProperties} />)}</div>}
        </div>
        {words && (
          <div className={`bubble${phase === "react" ? " talk" : ""}`}>
            {order && phase !== "react" && (order.kind === "read" ? (
              <button type="button" className="sign word" aria-label="Sound out the sign" onClick={sign}>
                {order.dish.units.map((u, i) => <span key={i} className={lit === i ? "lit" : ""}>{u}</span>)}
              </button>
            ) : <Picture name={order.dish.word} />)}
            <p>{words}</p>
            {phase === "think" && <button type="button" className="again" aria-label="Say it again" onClick={() => void ask()}><Speaker /></button>}
          </div>
        )}
        {phase === "serve" && out && <Picture name={out.is === "dish" ? out.word : "goo"} className="flying" />}
        <div className="top">
          <button type="button" className="round" aria-label="Leave the kitchen" onClick={onLeave}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12 12 4l9 8M6 10v10h12V10" /></svg></button>
          {shift && <ol className="served" aria-label={`${at.guest} of ${shift.length} monsters fed`}>{shift.map((c, i) => <li key={i} className={i < at.guest ? "done" : i === at.guest ? "now" : ""}><Monster look={c.monster} /></li>)}</ol>}
          {shift && host.chefs === 2 && <p className={`chef c${at.guest % 2}`}>Chef {(at.guest % 2) + 1}&rsquo;s turn</p>}
          {free && <button type="button" className="small" disabled={phase !== "think"} onClick={() => setFreeGuest((freeGuest + 1) % MONSTERS.length)}>Next monster</button>}
        </div>
      </Room>
      <div className="counter">
        {order?.kind === "read" ? (
          <div className="shelf">
            {order.shelf.map((d) => (
              <button key={d.word} type="button" aria-label={`Give the picture: ${d.word}`} disabled={phase !== "think"} className={(misses >= 2 || stuck) && d === order.dish ? "glow" : ""} onClick={() => void give(d)}><Picture name={d.word} /></button>
            ))}
          </div>
        ) : (
          <>
            <div className={`pot ${phase}`}>
              <div className="stew" aria-hidden="true"><i /><i /><i /><i /></div>
              <div className="slots word" role="group" aria-label="The pot">
                {Array.from({ length: size }, (_, i) => {
                  const t = tiles.find((x) => x.slot === i);
                  return <div key={i} data-slot={i} className={`slot${lit === i || lit === 99 ? " lit" : ""}${!t && i === empty ? " next" : ""}`}>{t && <Tiles tile={t} glow={help === t.id} dim={phase !== "think"} onUse={use} />}</div>;
                })}
              </div>
              <button type="button" className={`cook${ready ? " ready" : ""}`} disabled={!ready} onClick={() => void start()}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffd84a" d="M12 1c1 5 7 7 7 14a7 7 0 0 1-14 0c0-4 2-5 3-8 1 2 2 2 2 3 2-2 3-5 2-9" /></svg>
                Cook
              </button>
            </div>
            <div className={`tray word${free ? " many" : ""}`} role="group" aria-label="Letters">
              {free
                ? sounds.map((u, i) => <Tiles key={u} tile={{ id: -i - 1, unit: u, slot: -1, fixed: false }} glow={false} dim={phase !== "think"} onUse={() => add(u)} />)
                : tiles.filter((t) => t.slot < 0).map((t) => <Tiles key={t.id} tile={t} glow={help === t.id} dim={phase !== "think"} onUse={use} />)}
            </div>
          </>
        )}
        {showing && <div className="showing" aria-hidden="true"><b className="word">{showing}</b><Picture name={SOUND_HELP[showing].as} /></div>}
      </div>
    </main>
  );
}
export const Speaker = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l6 5V4L7 9z" /><path d="M16 8q3 4 0 8M19 5q5 7 0 14" /></svg>;
