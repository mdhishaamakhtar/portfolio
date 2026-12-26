/**
 * The music under the story, for two steel-string guitars: a dreadnought
 * that picks, sings and (doubled) stands in for a twelve-string, and an
 * archtop that keeps a light rhythm. Each chapter has its own way of
 * playing the one piece.
 */

export interface Bar {
  name: string;
  /** As the hand holds it: the bass, then four above it, low to high. */
  notes: [number, number, number, number, number];
}

type Picking = "open" | "flowing" | "skipping" | "walking" | "rocking";
type Twelve = "light" | "easy" | "driving";
type Rhythm = "sparse" | "steady" | "busy";

export interface Piece {
  name: string;
  /** Quarter notes a minute. */
  tempo: number;
  /** Eighths to a bar. Every bar has one chord. */
  bar: number;
  round: Bar[];
  /** A bar to each chord, in eighths. 0 is a rest. */
  tune: number[][];
  /** Which note of the chord falls on each eighth. -1 is a rest. */
  picking: Partial<Record<Picking, number[]>>;
  /** d is down, u is up, and a dot lets it ring. */
  twelve: Partial<Record<Twelve, string>>;
  /** c is a short stroke. */
  rhythm: Partial<Record<Rhythm, string>>;
  /** Hands: t is a palm on the guitar's body, c is a clap. */
  hands?: string;
}

const D: Bar = { name: "D", notes: [50, 57, 62, 66, 69] };
const D_A: Bar = { name: "D/A", notes: [45, 57, 62, 66, 69] };
const G_B: Bar = { name: "G/B", notes: [47, 55, 62, 67, 71] };
const G_D: Bar = { name: "G/D", notes: [50, 59, 62, 67, 71] };
const F: Bar = { name: "F", notes: [41, 57, 60, 65, 69] };
const C: Bar = { name: "C", notes: [48, 55, 60, 64, 67] };
const C_D: Bar = { name: "C/D", notes: [50, 60, 64, 67, 72] };

/** A riff over a low string that never stops ringing, then open country. */
export const PIECE: Piece = {
  name: "An open road",
  tempo: 86,
  bar: 8,
  round: [D, D, C_D, G_D, D, D, C_D, G_D, F, C, G_B, D_A, F, C, G_B, D],
  tune: [
    [74, 0, 0, 72, 69, 0, 0, 0],
    [66, 0, 67, 0, 69, 0, 0, 0],
    [72, 0, 0, 74, 76, 0, 72, 0],
    [71, 0, 0, 0, 67, 0, 0, 0],
    [74, 0, 0, 72, 69, 0, 0, 0],
    [66, 0, 67, 0, 69, 0, 72, 0],
    [76, 0, 0, 74, 72, 0, 0, 0],
    [74, 0, 0, 0, 0, 0, 0, 0],

    [77, 0, 0, 76, 72, 0, 0, 0],
    [76, 0, 0, 0, 67, 0, 0, 0],
    [74, 0, 0, 72, 71, 0, 0, 0],
    [69, 0, 0, 72, 74, 0, 0, 0],
    [77, 0, 0, 76, 77, 0, 81, 0],
    [79, 0, 0, 0, 76, 0, 0, 0],
    [74, 0, 0, 76, 79, 0, 0, 0],
    [78, 0, 0, 0, 74, 0, 0, 0],
  ],
  picking: {
    open: [0, -1, 3, -1, 0, -1, 2, -1],
    flowing: [0, 3, 2, 4, 0, 3, 2, 4],
    skipping: [0, -1, 0, 3, -1, 2, 4, -1],
    walking: [0, 0, 2, 3, 0, 1, 2, 4],
    rocking: [0, 2, 3, 0, 2, 4, 0, 3],
  },
  twelve: { light: "d.......", easy: "d..u..d.", driving: "d.dud.du" },
  rhythm: { sparse: "......c.", steady: "..c...c.", busy: "..cc..cc" },
};

/**
 * The bi chapter's own: a disco, on the same guitars. The bass jumps the
 * octave, the archtop chatters, and there are claps. It counts sixteenths,
 * so its tempo is written double.
 */
export const DISCO: Piece = {
  name: "Bi, and proud of it",
  tempo: 232,
  bar: 16,
  round: [
    { name: "Bm", notes: [47, 59, 62, 66, 71] },
    { name: "G", notes: [43, 55, 62, 67, 71] },
    { name: "D", notes: [50, 62, 66, 69, 74] },
    { name: "A", notes: [45, 57, 61, 64, 69] },
    { name: "Bm", notes: [47, 59, 62, 66, 71] },
    { name: "G", notes: [43, 55, 62, 67, 71] },
    { name: "Em", notes: [40, 52, 59, 64, 67] },
    { name: "A", notes: [45, 57, 61, 64, 69] },
  ],
  tune: [
    [78, 0, 0, 78, 0, 0, 76, 0, 74, 0, 0, 0, 71, 0, 0, 0],
    [74, 0, 0, 74, 0, 0, 76, 0, 79, 0, 0, 0, 0, 0, 0, 0],
    [78, 0, 0, 78, 0, 0, 81, 0, 78, 0, 0, 0, 74, 0, 0, 0],
    [76, 0, 0, 76, 0, 0, 73, 0, 69, 0, 0, 0, 0, 0, 73, 0],
    [78, 0, 0, 78, 0, 0, 76, 0, 74, 0, 0, 0, 78, 0, 0, 0],
    [79, 0, 0, 79, 0, 0, 81, 0, 83, 0, 0, 0, 0, 0, 0, 0],
    [79, 0, 0, 79, 0, 0, 78, 0, 76, 0, 0, 0, 71, 0, 0, 0],
    [73, 0, 0, 76, 0, 0, 81, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
  picking: {
    walking: [0, -1, 1, -1, 0, -1, 1, -1, 0, -1, 1, 0, -1, 0, 1, -1],
  },
  twelve: { easy: "d.....u...d...u." },
  rhythm: { busy: "..cc..c...cc.cc." },
  hands: "t...c...t...c...",
};

/** Who is playing. */
export interface Part {
  six?: Picking;
  twelve?: Twelve;
  rhythm?: Rhythm;
  tune?: boolean;
  /** A stir of leaves now and then. */
  leaves?: boolean;
  /** It's the disco. */
  dance?: boolean;
}

/**
 * Each chapter's version of it. The steel-string starts alone. The rhythm
 * comes in with the drive home, the twelve-string with Groww. The guitar
 * chapter is left to whoever is there.
 */
export const PARTS: Record<string, Part> = {
  start: { six: "open", leaves: true },
  calcutta: { six: "skipping", rhythm: "sparse", tune: true },
  loud: { six: "open" },
  words: { six: "flowing", tune: true, leaves: true },
  vellore: { six: "rocking", rhythm: "sparse", leaves: true },
  jobs: { six: "skipping", rhythm: "steady", tune: true },
  groww: { six: "walking", rhythm: "steady", twelve: "light" },
  platform: { six: "rocking", rhythm: "busy", twelve: "light", tune: true },
  again: { six: "open" },
  making: { six: "skipping", rhythm: "busy", tune: true },
  harf: { six: "open", leaves: true },
  dars: { six: "flowing", rhythm: "sparse", tune: true },
  bi: {
    six: "walking",
    twelve: "easy",
    rhythm: "busy",
    tune: true,
    dance: true,
  },
  guitar: {},
  next: { six: "open", tune: true, leaves: true },
};

/** What some of them grow into when they are played with. */
export const GROWN = {
  loud: { six: "flowing", rhythm: "busy", twelve: "driving", tune: true },
  again: [
    { six: "open" },
    { six: "rocking", rhythm: "sparse" },
    { six: "flowing", rhythm: "steady", twelve: "light" },
    { six: "flowing", rhythm: "steady", twelve: "easy", tune: true },
  ],
  harf: { six: "flowing", rhythm: "sparse", twelve: "light", tune: true },
} satisfies Record<string, Part | Part[]>;

export const barAt = ({ round, bar }: Piece, step: number) =>
  round[Math.floor(Math.max(0, step) / bar) % round.length];

/** Everything that starts on one eighth, for whoever is playing. */
export function at(piece: Piece, step: number, part: Part) {
  const beat = step % piece.bar;
  const bar = Math.floor(step / piece.bar) % piece.round.length;
  const { notes } = barAt(piece, step);
  const finger = (part.six && piece.picking[part.six]?.[beat]) ?? -1;
  const hand = (part.twelve && piece.twelve[part.twelve]?.[beat]) ?? ".";
  return {
    six: finger < 0 ? undefined : notes[finger],
    twelve:
      hand === "."
        ? undefined
        : hand === "d"
          ? // The first of the bar is the whole chord, the rest its top.
            notes.slice(beat ? 2 : 1)
          : notes.slice(2).reverse(),
    chop:
      part.rhythm && piece.rhythm[part.rhythm]?.[beat] === "c"
        ? notes.slice(2)
        : undefined,
    tune: (part.tune && piece.tune[bar][beat]) || undefined,
    hands: (part.dance && piece.hands?.[beat].replace(".", "")) || undefined,
  };
}

/**
 * The notes of a chord as a ladder. Whatever is tapped plays a rung of the
 * chord that is sounding, so it always fits.
 */
export function rung({ notes }: Bar, i: number) {
  const classes = new Set(notes.map((midi) => midi % 12));
  const ladder: number[] = [];
  for (let midi = 62; midi <= 90; midi++) {
    if (classes.has(midi % 12)) ladder.push(midi);
  }
  return ladder[Math.max(0, Math.min(ladder.length - 1, i))];
}
