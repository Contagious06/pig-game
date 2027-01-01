/** The customers. Each is a body, some eyes and something on top. */
interface Look {
  name: string;
  body: "blob" | "tall" | "round" | "square" | "fuzzy" | "drip";
  skin: string;
  tummy: string;
  eyes: 1 | 2 | 3;
  top: "horns" | "ears" | "stalks" | "spikes" | "tuft" | "none";
  /** How high its voice is. */
  pitch: number;
}
export const MONSTERS: Look[] = [
  { name: "Gloop", body: "blob", skin: "#7ed957", tummy: "#c4f5a4", eyes: 1, top: "horns", pitch: 0.8 },
  { name: "Fizz", body: "fuzzy", skin: "#ff8fc0", tummy: "#ffd1e6", eyes: 2, top: "stalks", pitch: 1.5 },
  { name: "Boff", body: "square", skin: "#5aa9f5", tummy: "#bfe0ff", eyes: 2, top: "horns", pitch: 0.75 },
  { name: "Zib", body: "tall", skin: "#ffb03b", tummy: "#ffe0a3", eyes: 3, top: "tuft", pitch: 1.3 },
  { name: "Moosh", body: "round", skin: "#b07cf0", tummy: "#e2ccff", eyes: 2, top: "ears", pitch: 1 },
  { name: "Plip", body: "drip", skin: "#4fd0c0", tummy: "#bdf5ec", eyes: 1, top: "stalks", pitch: 1.45 },
  { name: "Grump", body: "fuzzy", skin: "#f2705b", tummy: "#ffc6ba", eyes: 3, top: "horns", pitch: 0.7 },
  { name: "Dot", body: "round", skin: "#ffd84a", tummy: "#fff2b8", eyes: 1, top: "spikes", pitch: 1.4 },
  { name: "Wump", body: "blob", skin: "#8fa4e8", tummy: "#d5defc", eyes: 3, top: "ears", pitch: 0.85 },
  { name: "Snix", body: "tall", skin: "#a4d63f", tummy: "#e2f7a8", eyes: 2, top: "spikes", pitch: 1.2 },
  { name: "Bubba", body: "square", skin: "#ff9468", tummy: "#ffd8c4", eyes: 1, top: "tuft", pitch: 0.9 },
  { name: "Lolo", body: "drip", skin: "#e87fe0", tummy: "#fbd0f7", eyes: 2, top: "ears", pitch: 1.35 },
];
export type Mood = "happy" | "open" | "chew" | "yuck" | "sleep";

function fuzz() {
  const points: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const r = i % 2 ? 1.08 : 0.95;
    points.push(`${(100 + Math.sin(a) * 74 * r).toFixed(1)} ${(126 - Math.cos(a) * 82 * r).toFixed(1)}`);
  }
  return `M${points.join("L")}z`;
}
const BODY: Record<Look["body"], string> = {
  blob: "M18 212c-10-60 10-164 82-164s92 104 82 164q-10 10-24 0-14 10-29 0-14 10-29 0-14 10-29 0-15 10-29 0-14 10-24 0",
  tall: "M46 212c-12 0-14-10-12-30 4-50 0-146 66-146s62 96 66 146c2 20 0 30-12 30z",
  round: "M100 46c50 0 82 36 82 84s-32 82-82 82-82-34-82-82 32-84 82-84",
  square: "M44 50h112q24 0 24 24v114q0 24-24 24H44q-24 0-24-24V74q0-24 24-24",
  fuzzy: fuzz(),
  drip: "M100 26c10 30 78 70 78 122 0 42-34 64-78 64s-78-22-78-64c0-52 68-92 78-122",
};
/** Where the top of each head is. */
const HEAD: Record<Look["body"], number> = { blob: 50, tall: 38, round: 48, square: 50, fuzzy: 50, drip: 48 };
const TOP: Record<Look["top"], React.ReactNode> = {
  horns: <path fill="#fff3d6" d="M44 72Q22 50 26 18q12 26 42 34zM156 72q22-22 18-54-12 26-42 34z" />,
  ears: <path className="skin" d="M50 80C6 60 14 12 30 14s36 26 40 42zM150 80c44-20 36-68 20-66s-36 26-40 42z" />,
  stalks: <><path fill="none" d="M76 60Q72 34 56 22M124 60q4-26 20-38" /><circle cx="54" cy="18" r="10" fill="#ffd84a" /><circle cx="146" cy="18" r="10" fill="#ffd84a" /></>,
  spikes: <path fill="#ff8a5c" d="M50 78 40 42l28 14 6-32 24 24 14-30 12 34 26-20 2 32 24-4-20 26z" />,
  tuft: <path fill="#ff6f91" d="M80 58Q50 34 66 14q10 4 18 18 2-24 18-28 10 14 6 30 14-18 28-14 2 24-20 38z" />,
  none: null,
};
const EYES: Record<Look["eyes"], [number, number, number][]> = {
  1: [[100, 98, 29]],
  2: [[74, 98, 21], [126, 98, 21]],
  3: [[58, 106, 15], [100, 90, 19], [142, 106, 15]],
};
const MOUTH: Record<Mood, React.ReactNode> = {
  happy: <><path fill="#5a1d3c" d="M62 142h76q-4 34-38 34t-38-34" /><path fill="#ff7d96" stroke="none" d="M78 168q22-14 44 0-20 14-44 0" /><path fill="#fff" d="M72 142h16l-8 13zM112 142h16l-8 13z" /></>,
  open: <><ellipse cx="100" cy="160" rx="42" ry="30" fill="#5a1d3c" /><path fill="#ff7d96" stroke="none" d="M72 178q28-20 56 0-26 18-56 0" /><path fill="#fff" d="M76 136h16l-8 14zM108 136h16l-8 14z" /></>,
  chew: <><path className="munch" fill="#5a1d3c" d="M64 154q18-10 36 0t36 0q-6 18-36 16t-36-16" /><circle cx="52" cy="154" r="13" className="skin munch" /><circle cx="148" cy="154" r="13" className="skin munch" /></>,
  yuck: <><path fill="none" d="M62 158q10-14 19 0t19 0 19 0 19 0" /><path fill="#ff7d96" d="M98 158h24v18q-12 14-24 0z" /></>,
  sleep: <ellipse cx="100" cy="158" rx="13" ry="10" fill="#5a1d3c" />,
};

export function Monster({ look, mood = "happy", down = false, crown = false }: { look: number; mood?: Mood; down?: boolean; crown?: boolean }) {
  const m = MONSTERS[look];
  return (
    <svg className="monster-art" viewBox="-14 -4 228 226" aria-hidden="true" style={{ "--skin": m.skin } as React.CSSProperties}>
      <g stroke="#33204d" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        <g className="arm left"><path fill="none" strokeWidth="22" d="M30 150Q0 150-1 116" /><path fill="none" className="limb" strokeWidth="11" d="M30 150Q0 150-1 116" /></g>
        <g className="arm right"><path fill="none" strokeWidth="22" d="M170 150q30 0 31-34" /><path fill="none" className="limb" strokeWidth="11" d="M170 150q30 0 31-34" /></g>
        {TOP[m.top]}
        <path className="skin" d={BODY[m.body]} />
        <ellipse cx="100" cy="190" rx="40" ry="16" fill={m.tummy} stroke="none" />
        {EYES[m.eyes].map(([x, y, r]) => (
          <g key={x}>
            <circle cx={x} cy={y} r={r} fill="#fff" />
            {mood === "sleep"
              ? <path className="skin" d={`M${x - r} ${y}a${r} ${r} 0 0 1 ${r * 2} 0q-${r} ${r * 0.8}-${r * 2} 0`} />
              : <><circle cx={x} cy={y + (down ? r * 0.35 : 0)} r={r * 0.5} fill="#33204d" stroke="none" /><circle cx={x + r * 0.18} cy={y - r * 0.2 + (down ? r * 0.35 : 0)} r={r * 0.17} fill="#fff" stroke="none" /></>}
            {mood !== "sleep" && <circle className="lid skin" cx={x} cy={y} r={r} style={{ transformOrigin: `${x}px ${y - r}px` }} />}
          </g>
        ))}
        {MOUTH[mood]}
        {crown && <path fill="#ffcb3d" transform={`translate(66 ${HEAD[m.body] - 30})`} d="M6 40 1 8l17 12L34 1l16 19L67 8l-5 32q-28 8-56 0z" />}
      </g>
    </svg>
  );
}
