/**
 * The music of the story, for two guitars: an acoustic and an electric. Some
 * pages are one's, some the other's, and a few are both. It is there to go
 * under the drawing, not over it, so it is quiet, low and slow. A tap plays
 * one phrase, which is two notes over a bass, and then it stops. Tapping on
 * carries the tune forward, and lets a little more in.
 */

export interface Bar {
  name: string;
  /** As the hand holds it: the bass, then four above it, low to high. */
  notes: [number, number, number, number, number];
}

const BARS = {
  D: [50, 57, 62, 66, 69],
  Dadd9: [50, 57, 62, 64, 66],
  "D/A": [45, 57, 62, 66, 69],
  G: [43, 55, 59, 62, 67],
  "G/B": [47, 55, 62, 67, 71],
  A: [45, 57, 61, 64, 69],
  A7: [45, 55, 61, 64, 69],
  Bm: [47, 59, 62, 66, 71],
  Bm7: [47, 57, 62, 66, 69],
  E: [40, 52, 56, 59, 64],
  Em: [40, 52, 59, 64, 67],
  Em7: [40, 55, 59, 62, 67],
  C: [48, 55, 60, 64, 67],
  F: [41, 53, 57, 60, 65],
  Am: [45, 57, 60, 64, 69],
  Am7: [45, 55, 60, 64, 67],
  "F#m": [42, 57, 61, 66, 69],
} satisfies Record<string, Bar["notes"]>;

export type ChordName = keyof typeof BARS;

/** Sixteenths to a phrase: two beats, over one chord. */
export const STEPS = 8;

export interface Phrase {
  chord: Bar;
  /** What sings, in sixteenths. 0 is a rest, or a note still ringing. */
  tune: number[];
}

/** The acoustic, played with the thumb, and the ways the electric is set. */
export type Instrument =
  | "acoustic"
  /** Warm, from the pickup by the neck. */
  | "clean"
  /** Wide, and shimmering slowly. */
  | "chorus"
  /** Every note comes back, fainter each time. */
  | "echo"
  /** The side of the palm on the strings: short, and all wood. */
  | "muted"
  /** The amplifier just starting to give. */
  | "crunch"
  /** Turned right up. */
  | "driven"
  /** A foot on the wah. */
  | "wah";

interface Playing {
  on: Instrument;
  gain: number;
  /** From -1, on the left, to 1. */
  pan?: number;
}
/** Somebody in the band, and what they do in every phrase. */
export type Voice =
  | ({ plays: "tune"; down?: number; short?: number } & Playing)
  /** Which note of the chord falls on each sixteenth. A dot is a rest. */
  | ({ plays: "pick"; how: string } & Playing)
  /** d is down, u is up, c is cut short. */
  | ({ plays: "strum"; how: string } & Playing)
  /** The root and the fifth over it: d rings, c is choked with the palm. */
  | ({ plays: "power"; how: string } & Playing)
  /** t is a palm on the guitar's body, c is a clap. */
  | { plays: "hands"; how: string; gain: number };

export interface Tune {
  /** Beats a minute. */
  tempo: number;
  /**
   * What brings it level with the others. Each was recorded and measured, so
   * if the notes or the sound of a page change, this has to be found again.
   */
  level: number;
  phrases: Phrase[];
  /** The first plays from the first tap. Each of the rest joins a tap later. */
  band: Voice[][];
}

const NAMES = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
const midi = (name: string) =>
  name === "."
    ? 0
    : NAMES.indexOf(name.slice(0, -1)) + 12 * (Number(name.at(-1)) + 1);

/** A chord to a line, and the eight sixteenths sung over it. */
const phrases = (...lines: [ChordName, string][]): Phrase[] =>
  lines.map(([name, tune]) => ({
    chord: { name, notes: BARS[name] },
    tune: tune.split(" ").map(midi),
  }));

const sings = (on: Instrument, gain = 0.15): Voice => ({
  plays: "tune",
  on,
  gain,
  pan: 0.06,
});
/** The thumb, underneath. */
const thumbs = (on: Instrument, how = "0.......", gain = 0.12): Voice => ({
  plays: "pick",
  on,
  how,
  gain,
  pan: -0.12,
});
/** One more note, off to the side, once the taps go on. */
const adds = (on: Instrument, how: string, gain = 0.07): Voice => ({
  plays: "pick",
  on,
  how,
  gain,
  pan: 0.38,
});
/** Barely touched, and slowly enough to hear each string. */
const brushes = (on: Instrument, how: string, gain = 0.05): Voice => ({
  plays: "strum",
  on,
  how,
  gain,
  pan: -0.28,
});

/** The kid's questions: two notes, and the second is always higher. */
const QUESTION = phrases(
  ["A", "e4 . . . a4 . . ."],
  ["Bm7", "f#4 . . . b4 . . ."],
  ["D", "f#4 . . . a4 . . ."],
  ["E", "e4 . . . g#4 . . ."],
  ["F#m", "c#4 . . . f#4 . . ."],
  ["D", "d4 . . . a4 . . ."],
  ["E", "e4 . . . b4 . . ."],
);

export const TUNES: Record<string, Tune> = {
  // Acoustic. Lights coming on over water.
  start: {
    tempo: 68,
    level: 1.36,
    phrases: phrases(
      ["Dadd9", "f#4 . . . a4 . . ."],
      ["G", "g4 . . . d4 . . ."],
      ["Bm7", "f#4 . . . d4 . . ."],
      ["A", "e4 . . . c#4 . . ."],
    ),
    band: [
      [thumbs("acoustic"), sings("acoustic")],
      [adds("chorus", "......3.")],
    ],
  },
  // Acoustic, with a bit of a swing to it: nowhere it has to be.
  calcutta: {
    tempo: 84,
    level: 1.32,
    phrases: phrases(
      ["G", "g4 . . d4 . . . ."],
      ["C", "e4 . . g4 . . . ."],
      ["G", "b4 . . g4 . . . ."],
      ["D", "a4 . . f#4 . . . ."],
      ["Em", "g4 . . e4 . . . ."],
      ["C", "e4 . . c4 . . . ."],
      ["D", "d4 . . f#4 . . . ."],
      ["G", "g4 . . . . . . ."],
    ),
    band: [
      [thumbs("acoustic", "0.....1."), sings("acoustic")],
      [brushes("acoustic", "....d...")],
    ],
  },
  // Electric, and what he asks comes back to him.
  why: {
    tempo: 76,
    level: 0.44,
    phrases: QUESTION,
    band: [[thumbs("clean"), sings("echo")], [adds("clean", "......3.")]],
  },
  // Electric, and the one page where it is turned right up.
  loud: {
    tempo: 88,
    level: 0.34,
    phrases: phrases(
      ["Em", "e4 . . g4 . . . ."],
      ["G", "b4 . . g4 . . . ."],
      ["D", "a4 . . f#4 . . . ."],
      ["Am", "e4 . . a4 . . . ."],
      ["Em", "b4 . . e4 . . . ."],
      ["C", "g4 . . e4 . . . ."],
      ["D", "f#4 . . a4 . . . ."],
      ["Em", "e4 . . . . . . ."],
    ),
    band: [
      [
        {
          plays: "power",
          how: "d.......",
          on: "driven",
          gain: 0.16,
          pan: -0.2,
        },
        sings("driven", 0.12),
      ],
      [{ plays: "power", how: "....c.c.", on: "driven", gain: 0.12, pan: 0.3 }],
    ],
  },
  // Acoustic, slow and in a minor key, with the electric a long way behind.
  words: {
    tempo: 66,
    level: 1.16,
    phrases: phrases(
      ["Am7", "e4 . . . c4 . . ."],
      ["F", "a4 . . . f4 . . ."],
      ["C", "g4 . . . e4 . . ."],
      ["G", "d4 . . . g4 . . ."],
      ["Am", "a4 . . . e4 . . ."],
      ["F", "f4 . . . a4 . . ."],
      ["C", "g4 . . . e4 . . ."],
      ["E", "b4 . . . g#4 . . ."],
    ),
    band: [
      [thumbs("acoustic", "0.2....."), sings("acoustic")],
      [adds("chorus", "......3.")],
    ],
  },
  // Acoustic, hardly strummed: a guitar being passed round a hostel room.
  vellore: {
    tempo: 80,
    level: 2.16,
    phrases: phrases(
      ["G", "g4 . . . b4 . . ."],
      ["D", "a4 . . . f#4 . . ."],
      ["Em", "g4 . . . e4 . . ."],
      ["C", "e4 . . . g4 . . ."],
      ["D", "f#4 . . . a4 . . ."],
    ),
    band: [
      [brushes("acoustic", "d......."), sings("acoustic", 0.13)],
      [brushes("acoustic", "......u.", 0.04)],
    ],
  },
  // Electric. Two notes, and the echo skips off across the water.
  jobs: {
    tempo: 80,
    level: 0.6,
    phrases: phrases(
      ["C", "g4 . . e4 . . . ."],
      ["Am7", "e4 . . c4 . . . ."],
      ["F", "a4 . . f4 . . . ."],
      ["G", "b4 . . g4 . . . ."],
      ["C", "g4 . . c4 . . . ."],
    ),
    band: [
      [thumbs("clean", "0.......", 0.09), sings("echo")],
      [adds("chorus", "......2.")],
    ],
  },
  // Electric, a step up to every stop.
  groww: {
    tempo: 76,
    level: 0.49,
    phrases: phrases(
      ["C", "c4 . . . g4 . . ."],
      ["D", "d4 . . . a4 . . ."],
      ["Em", "e4 . . . b4 . . ."],
      ["G", "g4 . . . b4 . . ."],
    ),
    band: [
      [thumbs("clean"), sings("clean")],
      [adds("muted", "....0.0.", 0.12)],
    ],
  },
  // Electric, under the palm: small, even, and running well.
  platform: {
    tempo: 92,
    level: 0.95,
    phrases: phrases(
      ["Bm", "f#4 . . d4 . . . ."],
      ["G", "g4 . . d4 . . . ."],
      ["D", "a4 . . f#4 . . . ."],
      ["A", "e4 . . a4 . . . ."],
      ["G", "g4 . . b4 . . . ."],
      ["F#m", "a4 . . f#4 . . . ."],
    ),
    band: [
      [thumbs("muted", "0...0...", 0.16), sings("clean", 0.13)],
      [adds("muted", "......2.", 0.12)],
    ],
  },
  // Acoustic for the bricks laid by hand. The electric joins, and stays.
  again: {
    tempo: 72,
    level: 1.43,
    phrases: phrases(
      ["D", "d4 . . . a4 . . ."],
      ["G/B", "g4 . . . d4 . . ."],
      ["A", "e4 . . . a4 . . ."],
      ["Bm", "f#4 . . . d4 . . ."],
      ["G", "g4 . . . b4 . . ."],
      ["D/A", "a4 . . . f#4 . . ."],
      ["A", "e4 . . . a4 . . ."],
      ["D", "f#4 . . . d4 . . ."],
    ),
    band: [
      [sings("acoustic", 0.2)],
      [thumbs("clean", "0.......", 0.04)],
      [adds("clean", "......3.", 0.025)],
      [brushes("acoustic", "d.......", 0.035)],
    ],
  },
  // Both. The kid's tune, slower, and one more with him every time.
  asking: {
    tempo: 68,
    level: 0.83,
    phrases: [
      ...QUESTION.slice(0, 5),
      ...phrases(["E", "g#4 . . . b4 . . ."], ["A", "a4 . . . . . . ."]),
    ],
    band: [
      [sings("clean")],
      [thumbs("acoustic")],
      [adds("chorus", "......3.")],
      [adds("acoustic", "..2.....", 0.06)],
      [adds("echo", "......4.", 0.05)],
      [brushes("acoustic", "d.......", 0.04)],
    ],
  },
  // Electric, a bit dirty and pleased with itself.
  making: {
    tempo: 84,
    level: 0.38,
    phrases: phrases(
      ["A7", "e4 . . g4 . . . ."],
      ["D", "f#4 . . a4 . . . ."],
      ["A7", "g4 . . e4 . . . ."],
      ["E", "g#4 . . b4 . . . ."],
      ["G", "b4 . . g4 . . . ."],
      ["D", "a4 . . f#4 . . . ."],
      ["A7", "a4 . . c#4 . . . ."],
      ["G", "d4 . . g4 . . . ."],
      ["D", "f#4 . . d4 . . . ."],
      ["A7", "e4 . . a4 . . . ."],
    ),
    band: [
      [thumbs("clean", "0.....0."), sings("crunch", 0.09)],
      [brushes("wah", "....c...", 0.06)],
    ],
  },
  // Acoustic, and as little as there can be.
  harf: {
    tempo: 64,
    level: 1.72,
    phrases: phrases(["G", "g4 . . . b4 . . ."], ["Em7", "g4 . . . e4 . . ."]),
    band: [[thumbs("acoustic"), sings("acoustic")], [adds("echo", "......3.")]],
  },
  // Acoustic, turned over slowly.
  dars: {
    tempo: 70,
    level: 1.17,
    phrases: phrases(
      ["C", "e4 . . . g4 . . ."],
      ["G/B", "g4 . . . d4 . . ."],
      ["Am7", "e4 . . . a4 . . ."],
      ["F", "a4 . . . f4 . . ."],
      ["C", "g4 . . . e4 . . ."],
      ["G", "d4 . . . b4 . . ."],
    ),
    band: [
      [thumbs("acoustic", "0.....2."), sings("acoustic")],
      [brushes("acoustic", "d.......", 0.035)],
    ],
  },
  // Electric. A disco heard from the next room.
  bi: {
    tempo: 104,
    level: 0.94,
    phrases: phrases(
      ["Bm7", "f#4 . . d4 . . . ."],
      ["G", "g4 . . d4 . . . ."],
      ["D", "f#4 . . a4 . . . ."],
      ["A", "a4 . . e4 . . . ."],
      ["Bm7", "f#4 . . b4 . . . ."],
      ["G", "b4 . . g4 . . . ."],
      ["Em7", "g4 . . e4 . . . ."],
      ["A", "e4 . . a4 . . . ."],
    ),
    band: [
      [
        thumbs("muted", "0.1.0.1.", 0.17),
        sings("clean", 0.12),
        { plays: "hands", how: "....c...", gain: 0.08 },
      ],
      [brushes("wah", "..c...c.", 0.05)],
    ],
  },
  // Both: the acoustic he began with, and the electric going on ahead.
  next: {
    tempo: 68,
    level: 0.72,
    phrases: phrases(
      ["D", "f#4 . . . a4 . . ."],
      ["G", "b4 . . . g4 . . ."],
      ["Bm", "f#4 . . . b4 . . ."],
      ["A", "a4 . . . e4 . . ."],
      ["D", "f#4 . . . d4 . . ."],
    ),
    band: [
      [thumbs("acoustic"), sings("echo")],
      [adds("chorus", "......3.")],
      [brushes("acoustic", "d.......")],
    ],
  },
};

/** What the tune itself is played on, for whatever answers a tap. */
export const voiceOf = (tune: Tune): Instrument => {
  for (const voice of tune.band.flat()) {
    if (voice.plays === "tune") return voice.on;
  }
  return "clean";
};

/** One note, or one pair of hands, somewhere in a phrase. */
export interface Sound {
  /** In sixteenths from the start of the phrase. It may fall between two. */
  step: number;
  midi?: number;
  hands?: "clap" | "thump";
  on: Instrument;
  gain: number;
  pan: number;
  /** Cut short after this many sixteenths. */
  short?: number;
  sings?: boolean;
}

/** A hand crosses the strings one after another, not all at once. */
const ROLL = 0.22;

const played = (voice: Voice, { chord, tune }: Phrase): Sound[] => {
  const { gain } = voice;
  if (voice.plays === "hands") {
    return [...voice.how].flatMap((c, step) =>
      c === "."
        ? []
        : [
            {
              step,
              hands: c === "c" ? ("clap" as const) : ("thump" as const),
              on: "clean" as const,
              gain: c === "c" ? gain * 0.6 : gain,
              pan: 0,
            },
          ],
    );
  }
  const { on, pan = 0 } = voice;
  if (voice.plays === "tune") {
    return tune.flatMap((midi, step) =>
      midi
        ? [
            {
              step,
              midi: midi - (voice.down ?? 0),
              on,
              pan,
              // It leans on the beat.
              gain: gain * (step % 4 ? 0.86 : 1),
              short: voice.short,
              sings: true,
            },
          ]
        : [],
    );
  }
  return [...voice.how].flatMap((c, step): Sound[] => {
    if (c === ".") return [];
    if (voice.plays === "pick") {
      const midi = chord.notes[Number(c)];
      return [{ step, midi, on, pan, gain: step ? gain : gain * 1.25 }];
    }
    if (voice.plays === "power") {
      // As low as the guitar goes, wherever the chord has its bass.
      const name = chord.name.match(/^[A-G]#?/)![0].toLowerCase();
      const root = 40 + ((NAMES.indexOf(name) - 40 + 48) % 12);
      return [root, root + 7].map((midi) => ({
        step,
        midi,
        on,
        pan,
        gain: c === "c" ? gain * 0.7 : gain,
        short: c === "c" ? 0.7 : undefined,
      }));
    }
    const strings = step ? chord.notes.slice(2) : chord.notes.slice(1);
    if (c === "u") strings.reverse();
    return strings.map((midi, i) => ({
      step: step + i * ROLL,
      midi,
      on,
      pan,
      gain: c === "u" ? gain * 0.8 : gain,
      short: c === "c" ? 1.1 : undefined,
    }));
  });
};

const round = (i: number, length: number) => ((i % length) + length) % length;

/** Everything in a tune's `index`th phrase, with `joined` more playing. */
export const phrase = (tune: Tune, index: number, joined: number): Sound[] => {
  const one = tune.phrases[round(index, tune.phrases.length)];
  return tune.band
    .slice(0, joined + 1)
    .flat()
    .flatMap((voice) => played(voice, one))
    .sort((a, b) => a.step - b.step);
};

/** How long a sixteenth is, in seconds. */
export const sixteenth = ({ tempo }: Tune) => 60 / tempo / 4;

/**
 * The notes of a chord as a ladder. A tap that comes while a phrase is still
 * going plays a rung of the chord that is sounding, so it always fits.
 */
export function rung({ notes }: Bar, i: number) {
  const classes = new Set(notes.map((midi) => midi % 12));
  const ladder: number[] = [];
  for (let midi = 55; midi <= 74; midi++) {
    if (classes.has(midi % 12)) ladder.push(midi);
  }
  return ladder[Math.max(0, Math.min(ladder.length - 1, i))];
}
