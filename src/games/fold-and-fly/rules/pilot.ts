import type { Course } from "./course";
import type { Flight, Stick } from "./flight";

/** Flies by swooping, about as well as somebody who has got the hang of it. */
export class Pilot {
  private diving = true;
  private tapped = false;
  /** From 0 to 1: how well it sees fans, walls and hoops coming. */
  constructor(private skill = 1) {}

  fly(f: Flight, course: Course): Stick {
    const floor = f.floor();
    const nose = f.angle - Math.round(f.angle / (Math.PI * 2)) * Math.PI * 2;
    if (this.diving && f.y - floor < 1.5 + f.v * 0.13) this.diving = false;
    else if (!this.diving && (f.v < 7.4 || f.y > 11.5)) this.diving = true;
    let want = this.diving ? -0.62 : 0.55;
    if (this.skill > 0) {
      for (const i of course.between(f.x, f.x + 4 + 5 * this.skill)) {
        if (i.kind === "air" && i.up > 3 && f.x > i.x - 1 && f.y < 9) want = Math.max(want, 0.05);
        if (i.kind !== "box" || i.x + i.w < f.x) continue;
        const top = i.y + i.h;
        if (i.hang || (i.y > 1.5 && f.y < i.y + i.h / 2)) {
          if (f.y > i.y - 1.6) want = -0.5;
        } else if (f.y < top + 1.4) want = 0.6;
      }
    }
    const button = f.puffs > 0 && !this.tapped && f.v < 7 && f.y - floor < 4;
    this.tapped = button;
    const off = want - nose;
    return { y: Math.abs(off) < 0.05 ? 0 : Math.sign(off), button };
  }
}
