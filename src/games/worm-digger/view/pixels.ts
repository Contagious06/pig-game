export type Ctx = CanvasRenderingContext2D;

export function sheet(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d")!;
}
/** The same "random" number for the same spot every time, from 0 to 1. */
export function speck(x: number, y: number, salt = 0) {
  let n = Math.imul(x + 101, 374761393) + Math.imul(y + 57, 668265263) + Math.imul(salt, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
/** Draws a sprite from rows of text; each letter is a colour in `ink`. */
export function stamp(c: Ctx, rows: string[], ink: Record<string, string>, x: number, y: number, flip = false) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const colour = ink[row[i]];
      if (!colour) continue;
      c.fillStyle = colour;
      c.fillRect(Math.round(x) + (flip ? row.length - 1 - i : i), Math.round(y) + j, 1, 1);
    }
  });
}
/** A filled circle made of whole pixels. */
export function disc(c: Ctx, x: number, y: number, r: number, colour: string) {
  c.fillStyle = colour;
  const cx = Math.round(x);
  const cy = Math.round(y);
  const n = Math.ceil(r);
  for (let j = -n; j <= n; j++) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - j * j)));
    if (Math.abs(j) <= r) c.fillRect(cx - half, cy + j, half * 2 + 1, 1);
  }
}
