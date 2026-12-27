"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sound } from "../game/audio";
import { LEVEL_H, PIECES, THEMES, TILE, blankLevel, cell, checkLevel, newId, parseLevel, resizeLevel, setCell, type Level, type Piece, type PieceGroup, type ThemeId } from "../game/level";
import { LEVELS, surpriseLevel } from "../game/levels";
import { getSave, updateSave, useSave } from "../game/save";
import { drawBackground } from "../game/scenery";
import { INK, PIGS, STILL, drawPig, ellipse, type Ctx } from "../game/sprites";
import { drawScene } from "../game/view";
import { World } from "../game/world";
import type { Seat } from "./Game";
import { LevelPicture } from "./LevelMap";
import Play from "./Play";
import { Backdrop, Btn, Stage, useMenuNav } from "./ui";

const GROUPS: PieceGroup[] = ["Ground", "Puddles", "Bouncy", "Treasure", "Friends", "Vehicles", "Pretty things", "Start and finish"];
const WORLD_NAMES: Record<ThemeId, string> = { farm: "Puddle Farm", hills: "Buggy Hills", clouds: "Rainbow Clouds", beach: "Sparkle Beach", forest: "Sweetheart Forest", ice: "Penguin Slide", woods: "Doggy Woods", desert: "Dizzy Desert", sea: "Mermaid Sea", party: "Moonlight Party" };
const ERASER: Piece = { ch: ".", name: "Rubber", group: "Ground", kid: true };

/** A tiny scene with just one piece in it, for the sticker sheet. */
function PieceIcon({ piece, theme }: { piece: Piece; theme: ThemeId }) {
  const world = useMemo(() => {
    let rows = Array.from({ length: LEVEL_H }, () => ".".repeat(24));
    [...piece.ch].forEach((ch, i) => (rows = setCell(rows, 10 + i, 7, ch)));
    return new World({ version: 1, id: "icon", name: "", theme, rows });
  }, [piece, theme]);
  return (
    <Stage
      still
      draw={(c, w, h) => {
        if (piece === ERASER) {
          c.translate(w / 2, h / 2);
          c.rotate(-0.5);
          c.lineWidth = 3;
          c.strokeStyle = INK;
          c.beginPath();
          c.roundRect(-w * 0.32, -h * 0.17, w * 0.64, h * 0.34, 6);
          c.fillStyle = "#ff8fbd";
          c.fill();
          c.stroke();
          c.fillStyle = "#fff";
          c.fillRect(-w * 0.3, -h * 0.15, w * 0.2, h * 0.3);
          return;
        }
        const big = piece.ch === "R" ? 330 : piece.ch === "V" ? 200 : "je".includes(piece.ch) ? 150 : "lz".includes(piece.ch) ? 116 : "CHUtSVYZ".includes(piece.ch) ? 172 : piece.ch === "M" ? 520 : "TEGXKg".includes(piece.ch) ? 124 : piece.ch.length > 1 ? 140 : 92;
        const k = w / big;
        c.translate(w / 2, h * (piece.ch === "M" ? 0.72 : "mrun=~".includes(piece.ch) ? 0.7 : "CHUtTEGXKoBFfmrunDSVYZRpegqzk".includes(piece.ch) ? (piece.ch === "R" ? 1.2 : 0.9) : 0.5));
        c.scale(k, k);
        if (piece.ch === "P") {
          drawPig(c, 0, 38, PIGS[0], { hat: "none", outfit: "scarf", trail: "none" }, STILL);
          return;
        }
        const tall = "CHUtTEGXKoBFfMmrunDSVYZRpegqzk".includes(piece.ch);
        c.translate(-(10 + piece.ch.length / 2) * TILE + (piece.ch === "V" ? 22 : 0), -(tall ? 8 : 7.5) * TILE);
        drawScene(c, world, 1.2, 9 * TILE, 12 * TILE, undefined, true);
      }}
    />
  );
}

export default function Designer({ seats, onBack }: { seats: Seat[]; onBack: () => void }) {
  const [level, setLevel] = useState<Level | null>(null);
  if (!level) return <Shelf onOpen={setLevel} onBack={onBack} />;
  return <Editor initial={level} seats={seats} onClose={() => setLevel(null)} />;
}

function Shelf({ onOpen, onBack }: { onOpen: (l: Level) => void; onBack: () => void }) {
  useMenuNav(true);
  const save = useSave();
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const open = async (f?: File) => {
    if (!f) return;
    try {
      if (f.size > 500_000) throw new Error("too big");
      const level = parseLevel(JSON.parse(await f.text()));
      if (!level) throw new Error("not a level");
      const mine = { ...level, id: newId() };
      updateSave((s) => ({ custom: [...s.custom, mine] }));
      onOpen(mine);
    } catch {
      setMessage("That file is not a Pig Splash level. Try a file made with Save to file.");
    }
  };
  return (
    <main className="screen map" data-menu>
      <Backdrop theme="beach" still />
      <header className="bar">
        <Btn tone="white" back onClick={onBack}>Back</Btn>
        <h2 className="heading">Make a level</h2>
        <Btn tone="white" onClick={() => file.current?.click()}>Open a file</Btn>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => { void open(e.target.files?.[0]); e.target.value = ""; }} />
      </header>
      {message && <p className="notice" role="alert">{message}</p>}
      <div className="scroll">
        <div className="levels">
          <button type="button" autoFocus data-first className="level new" onClick={() => { sound.unlock(); sound.pop(); onOpen(blankLevel()); }}>
            <span className="plus">+</span><span className="level-name">New level</span>
          </button>
          <button type="button" className="level new surprise" onClick={() => { sound.unlock(); sound.jingle([0, 2, 4, 7]); onOpen(surpriseLevel(THEMES[Math.floor(Math.random() * THEMES.length)])); }}>
            <span className="plus">?</span><span className="level-name">Surprise me!</span>
          </button>
          {save.custom.map((l) => (
            <div key={l.id} className="mine">
              <button type="button" className="level" onClick={() => { sound.click(); onOpen(l); }}>
                <LevelPicture level={l} col={1} />
                <span className="level-name">{l.name}</span>
              </button>
              {removing === l.id ? (
                <span className="row confirm">
                  <Btn tone="pink" onClick={() => { updateSave((s) => ({ custom: s.custom.filter((x) => x.id !== l.id) })); setRemoving(null); }}>Delete it</Btn>
                  <Btn tone="white" first onClick={() => setRemoving(null)}>Keep it</Btn>
                </span>
              ) : (
                <button type="button" className="leave" aria-label={`Delete ${l.name}`} onClick={() => setRemoving(l.id)}>×</button>
              )}
            </div>
          ))}
        </div>
        <h3 className="heading small">Or start from one of ours</h3>
        <div className="levels tiny">
          {LEVELS.map((l) => (
            <button key={l.id} type="button" className="level" onClick={() => { sound.click(); onOpen({ ...l, id: newId(), name: `My ${l.name}` }); }}>
              <LevelPicture level={l} col={5} />
              <span className="level-name">{l.name}</span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}

function Editor({ initial, seats, onClose }: { initial: Level; seats: Seat[]; onClose: () => void }) {
  const [level, setLevelState] = useState(initial);
  const history = useRef<{ past: Level[]; future: Level[] }>({ past: [], future: [] });
  const [steps, setSteps] = useState({ undo: 0, redo: 0 });
  const [kid, setKid] = useState(true);
  const [piece, setPiece] = useState<Piece>(PIECES[0]);
  const [testing, setTesting] = useState<Level | null>(null);
  const [run, setRun] = useState(0);
  const [checks, setChecks] = useState(false);
  const [saved, setSaved] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const cam = useRef({ x: 0, y: LEVEL_H * TILE, zoom: 0 });
  const hover = useRef<{ col: number; row: number } | null>(null);
  const now = useRef(level);
  const stroke = useRef<{ from: Level; erase: boolean; last: { col: number; row: number }; pan?: { x: number; y: number; cx: number; cy: number } } | null>(null);
  const keys = useRef(new Set<string>());
  const world = useMemo(() => new World(level), [level]);
  const problems = useMemo(() => checkLevel(level), [level]);
  useMenuNav(checks);

  const setLevel = useCallback((l: Level) => {
    now.current = l;
    setLevelState(l);
  }, []);
  const remember = useCallback((from: Level) => {
    history.current = { past: [...history.current.past.slice(-99), from], future: [] };
    setSteps({ undo: history.current.past.length, redo: 0 });
  }, []);
  const commit = useCallback((next: Level, from: Level) => {
    if (next === from) return;
    remember(from);
    setLevel(next);
  }, [remember, setLevel]);
  const travel = useCallback((back: boolean) => {
    const { past, future } = history.current;
    const to = (back ? past : future).at(-1);
    if (!to) return;
    const here = now.current;
    history.current = back ? { past: past.slice(0, -1), future: [...future, here] } : { past: [...past, here], future: future.slice(0, -1) };
    setSteps({ undo: history.current.past.length, redo: history.current.future.length });
    // The name is typed, not painted, so undo leaves it alone.
    setLevel({ ...to, name: here.name });
    sound.pop();
  }, [setLevel]);
  const undo = useCallback(() => travel(true), [travel]);
  const redo = useCallback(() => travel(false), [travel]);

  // Save a moment after the last change.
  useEffect(() => {
    if (level === initial && getSave().custom.some((l) => l.id === level.id)) return;
    const t = setTimeout(() => {
      setSaved(updateSave((s) => ({ custom: s.custom.some((l) => l.id === level.id) ? s.custom.map((l) => (l.id === level.id ? level : l)) : [...s.custom, level] })));
    }, 400);
    return () => clearTimeout(t);
  }, [level, initial]);

  useEffect(() => {
    if (testing) return;
    const held = keys.current;
    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === "z" || k === "y")) {
        e.preventDefault();
        if (k === "y" || e.shiftKey) redo();
        else undo();
      } else if (k.startsWith("arrow")) {
        e.preventDefault();
        held.add(k);
      }
    };
    const up = (e: KeyboardEvent) => held.delete(e.key.toLowerCase());
    const clear = () => held.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      held.clear();
    };
  }, [undo, redo, testing]);

  const paintAt = useCallback((l: Level, col: number, row: number, p: Piece): Level => {
    let rows = l.rows;
    const w = rows[0].length;
    if (row < 0 || row >= LEVEL_H || col < 0 || col >= w) return l;
    if (p.single && !rows[row].includes(p.ch)) rows = rows.map((r) => r.replaceAll(p.ch, "."));
    if (p.single) rows = rows.map((r) => r.replaceAll(p.ch, "."));
    [...p.ch].forEach((ch, i) => {
      if (col + i < w) rows = setCell(rows, col + i, row, ch);
    });
    return rows === l.rows ? l : { ...l, rows };
  }, []);

  const spot = (e: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect();
    const { x, y, zoom } = cam.current;
    return { col: Math.floor(((e.clientX - r.left) / zoom + x) / TILE), row: Math.floor(((e.clientY - r.top) / zoom + y) / TILE) };
  };
  const drawLine = (to: { col: number; row: number }) => {
    const s = stroke.current!;
    const p = s.erase ? ERASER : piece;
    const n = p.ch.length;
    let l = now.current;
    const steps = Math.max(Math.abs(to.col - s.last.col), Math.abs(to.row - s.last.row), 1);
    for (let i = 0; i <= steps; i++) {
      const col = Math.round(s.last.col + ((to.col - s.last.col) * i) / steps);
      const row = Math.round(s.last.row + ((to.row - s.last.row) * i) / steps);
      // Two-square hills only go down where the last one is not in the way.
      if (n > 1 && cell(l.rows, col, row) !== "." && p.ch.includes(cell(l.rows, col, row))) continue;
      l = paintAt(l, col, row, p);
    }
    s.last = to;
    if (l !== now.current) {
      setLevel(l);
      sound.unlock();
      if (s.erase) sound.land();
      else sound.click();
    }
  };
  const limit = (w: number, h: number) => {
    const c = cam.current;
    const W = now.current.rows[0].length * TILE;
    const H = LEVEL_H * TILE + 40;
    if (!c.zoom) c.zoom = Math.max(0.35, Math.min(1.2, h / H));
    c.x = Math.max(-60, Math.min(Math.max(-60, W - w / c.zoom + 60), c.x));
    c.y = h / c.zoom >= H ? H - h / c.zoom : Math.max(0, Math.min(H - h / c.zoom, c.y));
  };
  const zoomBy = (k: number, px?: number, py?: number) => {
    const c = cam.current;
    const r = box.current!.getBoundingClientRect();
    const mx = px ?? r.width / 2;
    const my = py ?? r.height / 2;
    const z = Math.max(0.3, Math.min(1.6, c.zoom * k));
    c.x += mx / c.zoom - mx / z;
    c.y += my / c.zoom - my / z;
    c.zoom = z;
  };
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey) zoomBy(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
      else cam.current.x += ((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.9) / cam.current.zoom;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [testing]);

  const test = (fromHere: boolean) => {
    let l = now.current;
    if (fromHere) {
      const c = cam.current;
      const mid = Math.floor((c.x + box.current!.clientWidth / 2 / c.zoom) / TILE);
      outer: for (let d = 0; d < l.rows[0].length; d++)
        for (const col of [mid + d, mid - d])
          for (let row = 1; row < LEVEL_H; row++)
            if (col >= 0 && cell(l.rows, col, row) === "#" && cell(l.rows, col, row - 1) === ".") {
              l = paintAt(l, col, row - 1, PIECES.find((p) => p.ch === "P")!);
              break outer;
            }
    }
    setTesting(l);
    setRun((n) => n + 1);
  };
  const toFile = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(level, null, 1)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${level.name.replace(/[^\w -]/g, "").trim() || "level"}.pigsplash.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (testing)
    return (
      <Play key={run} level={testing} seats={seats.length ? seats : [{ device: matchMedia("(pointer: coarse)").matches ? "touch" : "keys1", pig: "pip" }]} leaveLabel="Back to making"
        onFinish={() => {}} onAgain={() => setRun((n) => n + 1)} onLeave={() => { setTesting(null); sound.music("beach"); }} />
    );

  const sheet = kid ? [PIECES.filter((p) => p.kid)] : GROUPS.map((g) => PIECES.filter((p) => p.group === g));
  const width = level.rows[0].length;
  const theme = level.theme;
  const chip = (p: Piece) => (
    <button key={p.name} type="button" className={`sticker ${piece === p ? "on" : ""}`} aria-pressed={piece === p} onClick={() => { setPiece(p); sound.unlock(); sound.click(); sound.say(p.name, true); }}>
      <PieceIcon piece={p} theme={theme} />
      <span>{p.name}</span>
    </button>
  );
  return (
    <main className="screen designer">
      <header className="tools">
        <Btn tone="white" onClick={onClose}>Back</Btn>
        <input className="name" value={level.name} maxLength={40} aria-label="Level name" onChange={(e) => setLevel({ ...level, name: e.target.value })} />
        <select value={theme} aria-label="World" onChange={(e) => commit({ ...level, theme: e.target.value as ThemeId }, level)}>
          {THEMES.map((t) => <option key={t} value={t}>{WORLD_NAMES[t]}</option>)}
        </select>
        <Btn tone="white" disabled={!steps.undo} onClick={undo}>Undo</Btn>
        <Btn tone="white" disabled={!steps.redo} onClick={redo}>Redo</Btn>
        <span className="gap" />
        <Btn tone={problems.length ? "yellow" : "white"} onClick={() => setChecks(true)}>{problems.length ? `${problems.length} to fix` : "All good"}</Btn>
        <Btn tone="blue" onClick={() => test(true)}>Play from here</Btn>
        <Btn tone="green" onClick={() => test(false)}>Play</Btn>
      </header>
      <div
        ref={box}
        className="board"
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          (document.activeElement as HTMLElement | null)?.blur();
          const at = spot(e);
          stroke.current = { from: now.current, erase: e.button === 2 || piece === ERASER, last: at, pan: e.button === 1 ? { x: e.clientX, y: e.clientY, cx: cam.current.x, cy: cam.current.y } : undefined };
          if (e.button !== 1) drawLine(at);
        }}
        onPointerMove={(e) => {
          hover.current = spot(e);
          const s = stroke.current;
          if (!s) return;
          if (s.pan) {
            cam.current.x = s.pan.cx - (e.clientX - s.pan.x) / cam.current.zoom;
            cam.current.y = s.pan.cy - (e.clientY - s.pan.y) / cam.current.zoom;
          } else if (hover.current.col !== s.last.col || hover.current.row !== s.last.row) drawLine(hover.current);
        }}
        onPointerUp={() => {
          const s = stroke.current;
          stroke.current = null;
          if (s && now.current !== s.from) remember(s.from);
        }}
        onPointerCancel={() => {
          const s = stroke.current;
          stroke.current = null;
          if (s) setLevel(s.from);
        }}
        onPointerLeave={() => (hover.current = null)}
      >
        <Stage
          label="Level being made"
          draw={(c, w, h, t) => {
            const k = keys.current;
            const m = cam.current;
            const v = 13 / (m.zoom || 1);
            if (k.has("arrowleft")) m.x -= v;
            if (k.has("arrowright")) m.x += v;
            if (k.has("arrowup")) m.y -= v;
            if (k.has("arrowdown")) m.y += v;
            limit(w, h);
            drawBoard(c, world, m, w, h, t, hover.current, piece, stroke.current?.erase ?? false, problems.map((p) => p.col));
          }}
        />
        {!saved && <p className="notice" role="alert">This device is not letting the game save. Use “Save to file” to keep your level.</p>}
        <div className="slide">
          <button type="button" aria-label="Scroll left" onPointerDown={(e) => { e.stopPropagation(); cam.current.x -= 500 / cam.current.zoom; }}>◀</button>
          <button type="button" aria-label="Zoom out" onPointerDown={(e) => { e.stopPropagation(); zoomBy(0.8); }}>−</button>
          <button type="button" aria-label="Zoom in" onPointerDown={(e) => { e.stopPropagation(); zoomBy(1.25); }}>+</button>
          <button type="button" aria-label="Scroll right" onPointerDown={(e) => { e.stopPropagation(); cam.current.x += 500 / cam.current.zoom; }}>▶</button>
        </div>
      </div>
      <footer className="sheet">
        <div className="sheet-side">
          <button type="button" className={`chip ${kid ? "on" : ""}`} aria-pressed={kid} onClick={() => { setKid(true); if (!piece.kid) setPiece(PIECES[0]); }}>Kid mode</button>
          <button type="button" className={`chip ${kid ? "" : "on"}`} aria-pressed={!kid} onClick={() => setKid(false)}>Grown-up mode</button>
        </div>
        <div className="stickers">
          <div className="group">{chip(ERASER)}</div>
          {sheet.map((g, i) => <div key={i} className="group">{g.map(chip)}</div>)}
        </div>
        <div className="sheet-side">
          <span className="row">
            <button type="button" className="chip" aria-label="Make the level shorter" onClick={() => commit(resizeLevel(level, width - 10), level)}>−</button>
            <b className="len">{width} long</b>
            <button type="button" className="chip" aria-label="Make the level longer" onClick={() => commit(resizeLevel(level, width + 10), level)}>+</button>
          </span>
          {kid ? (
            <button type="button" className="chip" onClick={() => { sound.jingle([0, 2, 4, 7]); commit({ ...surpriseLevel(theme), id: level.id, name: level.name }, level); }}>Surprise me</button>
          ) : (
            <button type="button" className="chip" onClick={toFile}>Save to file</button>
          )}
        </div>
      </footer>
      {checks && (
        <div className="overlay" data-menu role="dialog" aria-label="Level check">
          <div className="card dialog">
            <h2>{problems.length ? "Nearly there!" : "Ready to play!"}</h2>
            {problems.length ? (
              <ul className="problems">
                {problems.map((p, i) => (
                  <li key={i}>
                    <span>{p.text}</span>
                    <span className="row">
                      <Btn tone="white" onClick={() => { cam.current.x = p.col * TILE - (box.current!.clientWidth / cam.current.zoom) / 2; setChecks(false); }}>Show me</Btn>
                      {p.fix && <Btn tone="green" onClick={() => commit({ ...level, rows: p.fix!(level.rows) }, level)}>Fix it</Btn>}
                    </span>
                  </li>
                ))}
              </ul>
            ) : <p>The pig can get all the way from the start to the Muddle Puddle.</p>}
            <Btn first back big onClick={() => setChecks(false)}>Done</Btn>
          </div>
        </div>
      )}
    </main>
  );
}

function drawBoard(c: Ctx, world: World, cam: { x: number; y: number; zoom: number }, w: number, h: number, t: number, hover: { col: number; row: number } | null, piece: Piece, erasing: boolean, bad: number[]) {
  drawBackground(c, world.level.theme, cam.x, 0, w, h, t, 1, true);
  c.save();
  c.scale(cam.zoom, cam.zoom);
  c.translate(-cam.x, -cam.y);
  const x0 = cam.x;
  const x1 = cam.x + w / cam.zoom;
  const W = world.width;
  const H = LEVEL_H * TILE;
  c.lineWidth = 1 / cam.zoom;
  c.strokeStyle = "rgba(90,42,68,0.13)";
  c.beginPath();
  for (let x = Math.max(0, Math.floor(x0 / TILE) * TILE); x <= Math.min(W, x1); x += TILE) {
    c.moveTo(x, 0);
    c.lineTo(x, H);
  }
  for (let y = 0; y <= H; y += TILE) {
    c.moveTo(Math.max(0, x0), y);
    c.lineTo(Math.min(W, x1), y);
  }
  c.stroke();
  drawScene(c, world, t, x0, x1, undefined, true);
  if (world.rows.some((r) => r.includes("P"))) drawPig(c, world.start.x, world.start.y, PIGS[0], { hat: "none", outfit: "scarf", trail: "none" }, { ...STILL, t });
  c.fillStyle = "rgba(90,42,68,0.32)";
  if (x0 < 0) c.fillRect(x0, 0, -x0, H + 60);
  if (x1 > W) c.fillRect(W, 0, x1 - W, H + 60);
  for (const col of bad) {
    ellipse(c, col * TILE + 32, 60 + Math.sin(t * 5) * 6, 27, 27);
    c.fillStyle = "#ffd93b";
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = INK;
    c.stroke();
    c.font = "800 38px 'Baloo 2', sans-serif";
    c.textAlign = "center";
    c.fillStyle = INK;
    c.fillText("!", col * TILE + 32, 73 + Math.sin(t * 5) * 6);
  }
  if (hover && hover.row >= 0 && hover.row < LEVEL_H) {
    const n = erasing || piece.ch === "." ? 1 : piece.ch.length;
    c.lineWidth = 5;
    c.strokeStyle = erasing || piece.ch === "." ? "#ff4f6d" : "#fff";
    c.fillStyle = "rgba(255,255,255,0.28)";
    c.beginPath();
    c.roundRect(hover.col * TILE + 2, hover.row * TILE + 2, TILE * n - 4, TILE - 4, 12);
    c.fill();
    c.stroke();
  }
  c.restore();
}
