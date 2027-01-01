/** One sound on one tile: usually a letter, sometimes two letters that make one sound. */
export type Unit = string;

/** What a dish does to the monster that gets it. */
export type Effect =
  | "wear" | "friend" | "burp" | "grow" | "spin" | "glow" | "bubble"
  | "float" | "sleep" | "squirt" | "zoom" | "bounce" | "colour" | "shake";

export interface Dish {
  word: string;
  units: Unit[];
  effect: Effect;
  /** How it is asked for: "a ham" sounds wrong, "some ham" does not. */
  ask: string;
  menu: number;
}
export interface Menu {
  name: string;
  /** Sounds first met here. */
  sounds: Unit[];
  dishes: Dish[];
}

const PAIRS = ["sh", "ch", "th", "ck", "ng"];
export function split(word: string): Unit[] {
  const out: Unit[] = [];
  for (let i = 0; i < word.length; i++) {
    const two = word.slice(i, i + 2);
    if (PAIRS.includes(two)) {
      out.push(two);
      i++;
    } else out.push(word[i]);
  }
  return out;
}

/** Things you ask for "some" of. */
const SOME = new Set(["ham", "jam", "mud", "gum", "milk", "snot", "dip", "cod"]);

/** Each menu: its name, its new sounds, then its dishes and what they do. */
const PLAN: [string, string, string][] = [
  ["Tin Snacks", "s a t p i n", "tap:squirt pin:bounce pan:wear tin:shake pip:grow nit:friend nap:sleep"],
  ["Pet Plates", "m d g o c k", "mop:spin cat:friend dog:friend pig:friend cap:wear can:burp pot:wear map:spin cod:bubble cog:spin cot:sleep mat:float dip:colour pod:grow kid:friend"],
  ["Bug Buns", "e u r h b", "hat:wear ham:burp hen:friend bug:friend bun:grow bat:friend bag:wear bed:sleep bin:wear net:wear pen:colour rat:friend sun:glow nut:shake cup:burp mug:burp rug:float hut:grow bus:zoom tub:bubble mud:colour pup:friend gum:bubble"],
  ["Jam Jets", "f l j w v", "jam:colour jug:squirt jet:zoom fan:float fig:burp leg:bounce log:shake van:zoom wig:wear web:wear lid:wear"],
  ["Fox Box", "x y z", "fox:friend box:wear yam:grow yak:friend zip:spin six:grow"],
  ["Fish and Chips", "sh ch th ck ng", "ship:zoom fish:friend chip:burp shed:grow duck:friend sock:wear rock:shake moth:friend king:friend ring:glow"],
  ["Snot Soup", "", "frog:friend crab:friend drum:shake flag:float nest:wear milk:burp tent:sleep slug:friend plum:colour lamp:glow snot:colour"],
];

export const MENUS: Menu[] = PLAN.map(([name, sounds, dishes], menu) => ({
  name,
  sounds: sounds.split(" ").filter(Boolean),
  dishes: dishes.split(" ").map((d) => {
    const [word, effect] = d.split(":") as [string, Effect];
    return { word, units: split(word), effect, ask: `${SOME.has(word) ? "some" : "a"} ${word}`, menu };
  }),
}));
export const DISHES: Dish[] = MENUS.flatMap((m) => m.dishes);
const BY_WORD = new Map(DISHES.map((d) => [d.word, d]));
export const dish = (word: string) => BY_WORD.get(word);

export const soundsUpTo = (menu: number) => MENUS.slice(0, menu + 1).flatMap((m) => m.sounds);
export const ALL_SOUNDS = soundsUpTo(MENUS.length - 1);

/** A word with each sound in it, and how a grown-up should record it. */
export const SOUND_HELP: Record<Unit, { as: string; tip: string }> = {
  s: { as: "sun", tip: "a long sss" },
  a: { as: "ant", tip: "short, as in ant" },
  t: { as: "tap", tip: "short, not “tuh”" },
  p: { as: "pig", tip: "a puff, not “puh”" },
  i: { as: "igloo", tip: "short, as in igloo" },
  n: { as: "net", tip: "a long nnn" },
  m: { as: "mop", tip: "a long mmm" },
  d: { as: "dog", tip: "short, not “duh”" },
  g: { as: "gum", tip: "short, not “guh”" },
  o: { as: "orange", tip: "short, as in orange" },
  c: { as: "cat", tip: "short, not “cuh”" },
  k: { as: "king", tip: "the same as c" },
  e: { as: "egg", tip: "short, as in egg" },
  u: { as: "umbrella", tip: "short, as in umbrella" },
  r: { as: "rat", tip: "a long rrr, not “ruh”" },
  h: { as: "hat", tip: "just a breath out" },
  b: { as: "bug", tip: "short, not “buh”" },
  f: { as: "fan", tip: "a long fff" },
  l: { as: "log", tip: "a long lll" },
  j: { as: "jam", tip: "short, not “juh”" },
  w: { as: "web", tip: "short, not “wuh”" },
  v: { as: "van", tip: "a long vvv" },
  x: { as: "box", tip: "“ks”, the end of box" },
  y: { as: "yak", tip: "short, not “yuh”" },
  z: { as: "zip", tip: "a long zzz" },
  sh: { as: "ship", tip: "a long shh" },
  ch: { as: "chip", tip: "short, not “chuh”" },
  th: { as: "moth", tip: "the end of moth" },
  ck: { as: "duck", tip: "the same as c" },
  ng: { as: "ring", tip: "the end of ring" },
};

/** Real words that a child may well make, but that are not on any menu. */
const REAL = new Set(
  ("an as at in is it on up us am if of and sat sit pat pit tan tip sip sap nip nib spin span snap past "
  + "dad did dig dim din dam got god gap gas gig cop cob mad man mid mom nod not pad sad sod tag tog top tot dot kit kin kip and ink "
  + "bad bar bee beg bet bib big bit bob bud but cab cub cut den dub ear end gut had hid him hip hit hog hop hot hub hug hum hut led men met mob nag peg pet pub rag ram ran red rib rid rim rip rob rod rot rub rum run set ten tug bum "
  + "fat fed fig fin fit fog fun fur jab jig job jog lab lad lag lap led let lip lit lot low vet wag was web wed wet win won "
  + "axe fix fax mix wax tax yes yet yum yap zap zoo zig "
  + "shop chop chin chick thin this that them then with pack pick sick sing song wing long back kick lock luck rush wish such much rich dish cash shut "
  + "stop spot flat flip drop grab help jump hand sand best lost left soft clap plan step swim trip twig").split(" "),
);
/** Never read out or praised: these just make goo. */
const RUDE = new Set(
  ("tit tits cum fag fags nig sex ass dik dic pis jap jiz coc cok cock dick fuk fuc fuck fuks shit bich cunt slut twat wog wank rape arse crap "
  + "coon spic spick chink gook kuk nob knob kum poon piss anus hoe hor suk suck porn boob fck prick kkk god damn hell tard nazi").split(" "),
);
export const isReal = (word: string) => !RUDE.has(word) && (BY_WORD.has(word) || REAL.has(word));
export const isRude = (word: string) => RUDE.has(word);
