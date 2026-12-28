import type { Craft } from "../rules/craft";
import { bounds, clip, type P } from "../rules/origami";
import { flatPlane, PLANES } from "../rules/planes";
import { circ, cut, INK, line, poly, rect, sheet, skin, type Ctx } from "./paper";

type V3 = [number, number, number];
/** The flat picture covers this much around the paper, in millimetres. */
const [SIDE, HEAD, TALL] = [115, 5, 307];

const sizes = PLANES.map((_, i) => bounds(flatPlane(i)));

interface Flat { front: HTMLCanvasElement; back: HTMLCanvasElement; k: number }
const flats = new Map<string, Flat>();
/** Pictures of the folded paper lying flat, from both sides. */
function flat(craft: Craft, k: number): Flat {
  const key = [craft.plane, craft.paper, craft.colour, craft.pattern, craft.extra, k].join("/");
  const made = flats.get(key);
  if (made) return made;
  const layers = flatPlane(craft.plane);
  const paper = skin(craft);
  const draw = (list: typeof layers, behind: boolean) => {
    const c = sheet(SIDE * 2 * k, TALL * k);
    c.setTransform(k, 0, 0, k, SIDE * k, HEAD * k);
    c.imageSmoothingQuality = "high";
    for (const l of list) {
      const shape = poly(...l.points);
      c.save();
      c.beginPath();
      shape(c);
      c.clip();
      c.transform(l.m[0], l.m[3], l.m[1], l.m[4], l.m[2], l.m[5]);
      c.drawImage(paper, -105, 0, 210, 297);
      c.restore();
      if (l.turned !== behind) {
        // The other side of the paper is paler, so every fold shows.
        c.fillStyle = "rgba(255,253,246,.5)";
        c.beginPath();
        shape(c);
        c.fill();
      }
      line(c, INK, 3.4, ...l.points, l.points[0]);
    }
    return c;
  };
  const front = draw(layers, false);
  const { top, bottom } = sizes[craft.plane];
  const [[ax]] = PLANES[craft.plane].keel;
  if (craft.extra === "clip") for (const [w, colour] of [[4, INK], [2, "#c9d3df"]] as const) line(front, colour, w, [ax + 6, top + 40], [ax + 6, top + 16], [ax + 14, top + 16], [ax + 14, top + 46], [ax + 3, top + 46], [ax + 3, top + 24]);
  if (craft.extra === "tape") {
    front.globalCompositeOperation = "source-atop";
    cut(front, "rgba(255,240,170,.8)", rect(-105, top + 34, 210, 17), 0);
    front.globalCompositeOperation = "source-over";
  }
  if (craft.extra === "flaps") {
    front.globalCompositeOperation = "source-atop";
    for (const x of [-1, 1]) { cut(front, "#fffaf0", rect(x * 46 - 13, bottom - 26, 26, 26), 0); line(front, INK, 3, [x * 46 - 13, bottom], [x * 46 - 13, bottom - 26], [x * 46 + 13, bottom - 26], [x * 46 + 13, bottom]); }
    front.globalCompositeOperation = "source-over";
  }
  if (craft.extra === "feather") {
    cut(front, "#7fd0e8", (p) => p.ellipse(44, bottom - 26, 9, 30, 0.35, 0, Math.PI * 2), 0);
    line(front, INK, 2, [34, bottom], [54, bottom - 52]);
  }
  const out = { front: front.canvas, back: draw([...layers].reverse(), true).canvas, k };
  if (flats.size > 60) flats.delete(flats.keys().next().value!);
  flats.set(key, out);
  return out;
}

interface Face { region: P[]; crease?: [P, P]; at: (x: number, y: number) => V3; dark: number }
const norm = ([x, y, z]: V3): V3 => { const d = Math.hypot(x, y, z) || 1; return [x / d, y / d, z / d]; };
const shapes = new Map<string, Face[]>();
/** Opens the folded paper out: a body, two wings and their tips. x is forward, y is up and z is towards you. */
function faces(craft: Craft, bent: number): Face[] {
  const bend = Math.round(bent * 6) / 6;
  const key = [craft.plane, craft.wings, craft.tips, bend].join("/");
  const made = shapes.get(key);
  if (made) return made;
  const { keel: [a, b], tilt } = PLANES[craft.plane];
  const { right, top, bottom } = sizes[craft.plane];
  const mid = (top + bottom) / 2 - 6;
  const span = { long: 1.2, short: 0.8 }[craft.wings] ?? 1;
  const edge = craft.tips === "flat" ? SIDE : right * 0.8;
  // Where the bend for the wing tips starts and ends on the paper.
  const cut = flatPlane(craft.plane).flatMap((l) => clip(clip(l.points, [edge, 0], [edge, 1], -1), [edge + 0.1, 0], [edge + 0.1, 1], 1)).map((p) => p[1]);
  const [first, last] = [Math.min(...cut), Math.max(...cut)];
  const out: Face[] = [];
  // Tilt the whole thing so the wings sit level.
  const pitch = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
  const lift = (a[0] + b[0]) / 2;
  for (const s of [-1, 1]) {
    const level = ([x, y, z]: V3): V3 => [x * cp - (y - lift) * sp, x * sp + (y - lift) * cp, z];
    const body = (x: number, y: number): V3 => level([mid - y, x * 0.99, s * x * 0.14]);
    /** Turns a sheet about a crease so it points a new way. */
    const hinge = (from: (x: number, y: number) => V3, p: P, q: P, way: V3, stretch: number) => {
      const d = norm([q[0] - p[0], q[1] - p[1], 0]);
      const [p3, q3] = [from(...p), from(...q)];
      const d3 = norm([q3[0] - p3[0], q3[1] - p3[1], q3[2] - p3[2]]);
      const along = way[0] * d3[0] + way[1] * d3[1] + way[2] * d3[2];
      const n3 = norm([way[0] - along * d3[0], way[1] - along * d3[1], way[2] - along * d3[2]]);
      return (x: number, y: number): V3 => {
        const [ox, oy] = [x - p[0], y - p[1]];
        const u = ox * d[0] + oy * d[1];
        const v = (ox * d[1] - oy * d[0]) * stretch;
        return [p3[0] + d3[0] * u + n3[0] * v, p3[1] + d3[1] * u + n3[1] * v, p3[2] + d3[2] * u + n3[2] * v];
      };
    };
    const up = tilt + (craft.wings === "high" ? 0.3 : 0) + (s > 0 ? bend * 0.16 : -bend * 0.08);
    const wing = hinge(body, a, b, [0, Math.sin(up), s * Math.cos(up)], span);
    const half: P[] = [[0, -HEAD], [SIDE, -HEAD], [SIDE, TALL - HEAD], [0, TALL - HEAD]];
    const [e, f]: P[] = [[edge, 0], [edge, 100]];
    const outer = clip(half, a, b, -1);
    const add = (region: P[], at: (x: number, y: number) => V3, dark: number, crease?: [P, P]) => { if (region.length > 2) out.push({ crease, region: region.map(([x, y]): P => [x * s, y]), at: (x, y) => at(x * s, y), dark }); };
    add(clip(half, a, b, 1), body, 0.2);
    add(craft.tips === "flat" ? outer : clip(outer, e, f, 1), wing, s > 0 ? 0 : 0.07);
    if (craft.tips !== "flat") add(clip(outer, e, f, -1), hinge(wing, e, f, craft.tips === "up" ? [0, 1, s * 0.06] : [0, -1, s * 0.45], 1), 0.14, [[s * edge, first], [s * edge, last]]);
  }
  if (shapes.size > 200) shapes.clear();
  shapes.set(key, out);
  return out;
}

export interface Look {
  /** Nose up, in turns of the whole picture. */
  angle: number;
  roll?: number;
  /** Turns it round to show it off. */
  spin?: number;
  bent?: number;
  alpha?: number;
}
/** Draws a plane centred on a spot in ordinary canvas pixels. Size is about half its length. */
export function drawPlane(c: Ctx, craft: Craft, x: number, y: number, size: number, look: Look) {
  const { angle, roll = 0, spin = 0, bent = 0, alpha = 1 } = look;
  // Seen from a little above, so the wings show.
  const tilt = 0.72 + roll;
  const [cr, sr, cp, sp] = [Math.cos(tilt), Math.sin(tilt), Math.cos(spin), Math.sin(spin)];
  const k = size / 118;
  const place = ([px, py, pz]: V3): V3 => {
    const ax = px * cp + pz * sp;
    const az = -px * sp + pz * cp;
    return [ax * k, -(py * cr - az * sr) * k, py * sr + az * cr];
  };
  const { front, back, k: fine } = flat(craft, size > 75 ? 1.5 : 0.7);
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.rotate(-angle);
  c.imageSmoothingQuality = "medium";
  const all = faces(craft, bent).map((f) => {
    const [o, i, j] = [place(f.at(0, 0)), place(f.at(1, 0)), place(f.at(0, 1))];
    const far = f.region.reduce((n, p) => n + place(f.at(...p))[2], 0) / f.region.length;
    return { f, far, m: [i[0] - o[0], i[1] - o[1], j[0] - o[0], j[1] - o[1], o[0], o[1]] as const };
  }).sort((p, q) => p.far - q.far);
  for (const { f, m } of all) {
    c.save();
    c.transform(...m);
    c.beginPath();
    poly(...f.region)(c);
    c.clip();
    const seen = m[0] * m[3] - m[1] * m[2] > 0 ? front : back;
    c.drawImage(seen, -SIDE, -HEAD, seen.width / fine, seen.height / fine);
    c.restore();
    if (f.crease) line(c, INK, Math.max(1, size * 0.026), ...f.crease.map((p): [number, number] => { const v = place(f.at(...p)); return [v[0], v[1]]; }));
  }
  // Creases where the wings meet the body.
  const [a, b] = PLANES[craft.plane].keel;
  const { top, bottom } = sizes[craft.plane];
  const near = all.find(({ f }) => f.dark === 0);
  if (near && size > 30) {
    const spot = ([px, py]: P) => { const v = place(near.f.at(px, py)); return [v[0], v[1]] as [number, number]; };
    const tail: P = [a[0] + ((b[0] - a[0]) * (bottom - a[1])) / (b[1] - a[1]), bottom];
    line(c, INK, Math.max(1, size * 0.022), spot([a[0], Math.max(a[1], top + 12)]), spot(tail));
  }
  c.restore();
}
/** A soft shadow on whatever is below. */
export function drawShadow(c: Ctx, x: number, y: number, size: number, height: number) {
  const k = Math.max(0, 1 - height / 9);
  if (k > 0) cut(c, `rgba(45,25,65,${0.28 * k})`, circ(x, y, size * (0.7 + k * 0.4), size * 0.13), 0);
}
