/** A guitar in standard tuning, and the chords the story plays on it. */

/** The open strings as MIDI notes, from the thickest to the thinnest. */
export const TUNING = [40, 45, 50, 55, 59, 64];

/** Which fret each string is held at, thickest first. null isn't played. */
export const SHAPES = {
  D: [null, null, 0, 2, 3, 2],
  Bm: [null, 2, 4, 4, 3, 2],
  G: [3, 2, 0, 0, 0, 3],
  A: [null, 0, 2, 2, 2, 0],
  F: [1, 3, 3, 2, 1, 1],
  C: [null, 3, 2, 0, 1, 0],
} satisfies Record<string, (number | null)[]>;

export type Chord = keyof typeof SHAPES;

/** The ones where the first finger lies flat, and from which string down. */
const BARRES: Partial<Record<Chord, { fret: number; from: number }>> = {
  Bm: { fret: 2, from: 1 },
  F: { fret: 1, from: 0 },
};

/** Where the left hand goes: a fingertip to a string, and the flat finger. */
export function hand(chord: Chord) {
  const barre = BARRES[chord];
  const tips = SHAPES[chord].flatMap((fret, string) =>
    fret && fret !== barre?.fret ? [{ string, fret }] : [],
  );
  return { barre, tips };
}

/** Beats to a bar, and sixteenths to a beat. */
export const BEATS = 4;
export const STEPS = 4;

/** A chord for a whole bar, and two that share one. */
const bar = (name: Chord) => [{ name, beats: BEATS }];
const half = (...names: [Chord, Chord]) =>
  names.map((name) => ({ name, beats: BEATS / 2 }));

/**
 * "Abhi Abhi": four lines of verse, each home to D and the last one a repeat,
 * then the chorus twice.
 */
const VERSE = (
  [
    ["F", "C"],
    ["C", "G"],
    ["G", "A"],
    ["G", "A"],
  ] as [Chord, Chord][]
).flatMap((pair) => [...bar("D"), ...bar("Bm"), ...half(...pair), ...bar("D")]);
const CHORUS = [...bar("Bm"), ...bar("G"), ...bar("A"), ...bar("D")];
export const PROGRESSION: { name: Chord; beats: number }[] = [
  ...VERSE,
  ...CHORUS,
  ...CHORUS,
];
const ROUND = PROGRESSION.reduce((sum, { beats }) => sum + beats, 0);

/** How he strums it: a bar in sixteenths, D for down and U for up. */
const STRUMMING = "D... D..U .UD. .UDU".replaceAll(" ", "");

/** Which way the hand crosses the strings on a sixteenth, if it does. */
export const strokeAt = (step: number) =>
  (({ D: "down", U: "up" }) as const)[STRUMMING[step % STRUMMING.length]];

export const notes = (chord: Chord) =>
  SHAPES[chord].map((fret, i) => (fret === null ? null : TUNING[i] + fret));

export const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Where a count of beats has got to in the progression. */
export function whereIs(beat: number) {
  let left = beat % ROUND;
  const index = PROGRESSION.findIndex(({ beats }) => (left -= beats) < 0);
  return { index, name: PROGRESSION[index].name };
}
