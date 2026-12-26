/** The chords have to be the chords. */
import { describe, expect, test } from "vitest";
import {
  BEATS,
  hertz,
  notes,
  PROGRESSION,
  SHAPES,
  whereIs,
  type Chord,
} from "../src/lib/chords";

const NAMES = "C C# D D# E F F# G G# A A# B".split(" ");
const sounding = (chord: Chord) => notes(chord).filter((m) => m !== null);

describe("each shape", () => {
  const spelled: Record<Chord, string[]> = {
    D: ["D", "F#", "A"],
    Bm: ["B", "D", "F#"],
    G: ["G", "B", "D"],
    A: ["A", "C#", "E"],
    F: ["F", "A", "C"],
    C: ["C", "E", "G"],
  };

  test.each(Object.keys(SHAPES) as Chord[])("%s has its own notes", (chord) => {
    const heard = new Set(sounding(chord).map((midi) => NAMES[midi % 12]));
    expect([...heard].sort()).toEqual([...spelled[chord]].sort());
  });

  test.each(Object.keys(SHAPES) as Chord[])(
    "%s has its root lowest",
    (chord) => {
      expect(NAMES[sounding(chord)[0] % 12]).toBe(spelled[chord][0]);
    },
  );
});

describe("the progression", () => {
  test("is D Bm G A, then D Bm F C, and round again", () => {
    expect(PROGRESSION.join(" ")).toBe("D Bm G A D Bm F C");
  });

  test("gives each chord its beats, then starts over", () => {
    const walked = PROGRESSION.map((_, i) => whereIs(i * BEATS));
    expect(walked.map((w) => w.name)).toEqual(PROGRESSION);
    expect(walked.map((w) => w.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(whereIs(BEATS - 1).name).toBe("D");
    expect(whereIs(PROGRESSION.length * BEATS)).toEqual(whereIs(0));
  });
});

test("concert A is 440", () => {
  expect(hertz(69)).toBe(440);
  expect(hertz(57)).toBe(220);
});
