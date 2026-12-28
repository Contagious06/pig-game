/** Folding a real sheet of A4, in millimetres. x is 0 down the middle, and y goes from the nose to the tail. */
export type P = [number, number];
export const WIDE = 105;
export const LONG = 297;

export interface Layer {
  points: P[];
  /** Takes a spot on the flat sheet to where it is now: x' = m0 x + m1 y + m2, y' = m3 x + m4 y + m5. */
  m: number[];
  /** Showing the side that faced the table. */
  turned: boolean;
  /** Which fold moved it last. -1 has never moved. */
  by: number;
}
export interface Fold {
  /** The crease, and a spot on the part that moves. */
  a: P;
  b: P;
  from: P;
  /** The same on the left as well. */
  both?: boolean;
  /** Only moves paper that this fold moved last. */
  only?: number;
}

export const newSheet = (): Layer[] => [{ points: [[-WIDE, 0], [WIDE, 0], [WIDE, LONG], [-WIDE, LONG]], m: [1, 0, 0, 0, 1, 0], turned: false, by: -1 }];
const side = (p: P, a: P, b: P) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);

/** The part of a shape on one side of a line. */
export function clip(points: P[], a: P, b: P, sign: number): P[] {
  const out: P[] = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const [dp, dq] = [side(p, a, b) * sign, side(q, a, b) * sign];
    if (dp >= 0) out.push(p);
    if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) {
      const k = dp / (dp - dq);
      out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
    }
  });
  return out;
}
export const area = (points: P[]) => Math.abs(points.reduce((n, p, i) => { const q = points[(i + 1) % points.length]; return n + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

function mirror(a: P, b: P) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const d = dx * dx + dy * dy;
  const [c, s] = [(dx * dx - dy * dy) / d, (2 * dx * dy) / d];
  return [c, s, a[0] - c * a[0] - s * a[1], s, -c, a[1] - s * a[0] + c * a[1]];
}
const over = (l: Layer, m: number[], by: number): Layer => ({
  points: l.points.map(([x, y]): P => [m[0] * x + m[1] * y + m[2], m[3] * x + m[4] * y + m[5]]),
  m: [m[0] * l.m[0] + m[1] * l.m[3], m[0] * l.m[1] + m[1] * l.m[4], m[0] * l.m[2] + m[1] * l.m[5] + m[2], m[3] * l.m[0] + m[4] * l.m[3], m[3] * l.m[1] + m[4] * l.m[4], m[3] * l.m[2] + m[4] * l.m[5] + m[5]],
  turned: !l.turned,
  by,
});

/** Makes one fold. What swings over ends up on top, face down and in the opposite order. */
export function fold(layers: Layer[], { a, b, from, both, only }: Fold, by: number): Layer[] {
  const flip = ([x, y]: P): P => [-x, y];
  const moved: Layer[] = [];
  let still = layers;
  for (const [p, q, spot] of both ? [[a, b, from], [flip(a), flip(b), flip(from)]] : [[a, b, from]]) {
    const sign = Math.sign(side(spot, p, q));
    const next: Layer[] = [];
    const flap: Layer[] = [];
    for (const l of still) {
      if (only !== undefined && l.by !== only) { next.push(l); continue; }
      for (const [s, list] of [[-sign, next], [sign, flap]] as const) {
        const points = clip(l.points, p, q, s);
        if (points.length > 2 && area(points) > 0.5) list.push({ ...l, points });
      }
    }
    still = next;
    const m = mirror(p, q);
    moved.push(...flap.map((l) => over(l, m, by)).reverse());
  }
  return [...still, ...moved];
}
export function bounds(layers: Layer[]) {
  const all = layers.flatMap((l) => l.points);
  const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])];
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}
