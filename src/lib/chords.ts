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

/**
 * His progression. It plays under the whole story, and it goes round: the
 * last chord leads back to the first.
 */
export const PROGRESSION: Chord[] = ["D", "Bm", "G", "A", "D", "Bm", "F", "C"];

/** Strums, or beats, to a chord. */
export const BEATS = 4;

export const notes = (chord: Chord) =>
  SHAPES[chord].map((fret, i) => (fret === null ? null : TUNING[i] + fret));

export const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Where a count of beats has got to in the progression. */
export function whereIs(beat: number) {
  const index = Math.floor(beat / BEATS) % PROGRESSION.length;
  return { index, name: PROGRESSION[index] };
}
