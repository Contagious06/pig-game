/** Things to put up in the café. One is chosen at the end of each visit. */
export const DECOR: Record<string, { name: string; art: React.ReactNode }> = {
  bunting: { name: "Party flags", art: <><path fill="none" d="M2 14q48 26 96 0" /><path fill="#ff6f91" d="m8 18 14 5-9 16z" /><path fill="#ffd84a" d="m28 24 15 3-9 17z" /><path fill="#5aa9f5" d="m57 27 15-3-6 20z" /><path fill="#7ed957" d="m78 23 14-5-5 21z" /></> },
  disco: { name: "Disco ball", art: <><path fill="none" d="M50 0v26" /><circle cx="50" cy="54" r="28" fill="#cfd9f2" /><path fill="none" strokeWidth="2" d="M22 54h56M27 40h46M27 68h46M50 26v56M38 29q-10 25 0 50M62 29q10 25 0 50" /><path className="twinkle" fill="#fff" strokeWidth="2" d="m36 34 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" /></> },
  tank: { name: "Fish tank", art: <><rect x="6" y="22" width="88" height="62" rx="6" fill="#8fdcf5" /><path fill="#ffe0a3" d="M8 74q42-10 84 0v8H8z" /><path fill="#5fbf4a" d="M20 76q-8-14 0-26 8 14 2 26z" /><g className="swim"><path fill="#ff9d3c" d="m66 50 14-9v18z" /><ellipse cx="54" cy="50" rx="16" ry="11" fill="#ffb95e" /><circle cx="46" cy="48" r="2" /></g></> },
  plant: { name: "Snappy plant", art: <><path fill="none" stroke="#3f9a3a" strokeWidth="7" d="M50 70q-8-20 2-34" /><path fill="#ff6f91" d="M22 30Q50-8 80 26q-14 24-32 18T22 30" /><path fill="#fff" d="m28 30 8 9 6-8 7 11 7-11 7 8 9-11z" /><path fill="#7ed957" d="M48 62q-26 2-30-14 22-6 30 14M52 60q22 4 28-12-20-8-28 12" /><path fill="#d9743c" d="M30 68h40l-6 28H36z" /></> },
  picture: { name: "Posh painting", art: <><rect x="8" y="10" width="84" height="80" rx="4" fill="#ffcb3d" /><rect x="19" y="21" width="62" height="58" fill="#bfe8ff" /><path fill="#b07cf0" d="M28 79q-2-44 22-44t22 44z" /><circle cx="42" cy="53" r="6" fill="#fff" /><circle cx="58" cy="53" r="6" fill="#fff" /><path fill="none" strokeWidth="3" d="M40 68q10 7 20 0" /></> },
  rainbow: { name: "Rainbow", art: <><path fill="none" strokeLinecap="butt" strokeWidth="42" stroke="#33204d" d="M27 84a28 32 0 0 1 46 0" /><path fill="none" strokeLinecap="butt" strokeWidth="10" stroke="#ff6f6f" d="M12 80a40 48 0 0 1 76 0" /><path fill="none" strokeLinecap="butt" strokeWidth="10" stroke="#ffd84a" d="M21 80a30 36 0 0 1 58 0" /><path fill="none" strokeLinecap="butt" strokeWidth="10" stroke="#5ac8f5" d="M31 80a20 24 0 0 1 38 0" /><path fill="#fff" d="M6 88q-8-14 8-16 14-8 20 6 8 8-4 12zM66 88q-6-12 8-14 16-6 20 6 4 10-6 10z" /></> },
  clock: { name: "Snack clock", art: <><path fill="#ff9468" d="m22 20-14-14 26 4zM78 20 92 6 66 10z" /><circle cx="50" cy="50" r="38" fill="#ff9468" /><circle cx="50" cy="50" r="28" fill="#fff" /><path fill="none" d="M50 50V32M50 50l12 8" /><circle cx="50" cy="50" r="3" /></> },
  lava: { name: "Goo lamp", art: <><path fill="#ff8fc0" d="M34 20h32l8 52H26z" /><circle className="rise" cx="46" cy="58" r="8" fill="#ffd84a" strokeWidth="2" /><circle className="rise late" cx="56" cy="50" r="6" fill="#ffd84a" strokeWidth="2" /><path fill="#8a5ad0" d="M38 6h24l4 15H34zM26 72h48l6 22H20z" /></> },
  lights: { name: "Fairy lights", art: <><path fill="none" d="M2 20q24 24 48 4 24 20 48-4" />{[[12, 32, "#ff6f6f"], [30, 38, "#ffd84a"], [50, 28, "#7ed957"], [70, 36, "#5ac8f5"], [88, 32, "#e87fe0"]].map(([x, y, c]) => <circle key={x} className="twinkle" cx={x} cy={y} r="8" fill={String(c)} strokeWidth="3" />)}</> },
};
export function Decor({ id }: { id: string }) {
  return (
    <svg className={`decor ${id}`} viewBox="-2 -2 104 104" aria-hidden="true">
      <g stroke="#33204d" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{DECOR[id].art}</g>
    </svg>
  );
}
