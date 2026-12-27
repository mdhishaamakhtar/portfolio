/** The chords have to be the chords. */
import { describe, expect, test } from "vitest";
import {
  BEATS,
  hand,
  hertz,
  notes,
  SHAPES,
  STEPS,
  strokeAt,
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

describe("the hand", () => {
  test.each(Object.keys(SHAPES) as Chord[])("can hold %s", (chord) => {
    const { barre, tips } = hand(chord);
    expect(tips.length + (barre ? 1 : 0)).toBeLessThanOrEqual(4);
    // Between them, the fingers make the shape and nothing else.
    const held = SHAPES[chord].map((fret, i) => {
      const tip = tips.find(({ string }) => string === i);
      if (tip) return tip.fret;
      if (barre && i >= barre.from) return barre.fret;
      return fret === null ? null : 0;
    });
    expect(held).toEqual(SHAPES[chord]);
  });

  test("lies flat for Bm and F, and only those", () => {
    const flat = (Object.keys(SHAPES) as Chord[]).filter((c) => hand(c).barre);
    expect(flat).toEqual(["Bm", "F"]);
    expect(hand("Bm").barre).toEqual({ fret: 2, from: 1 });
  });
});

describe("the progression", () => {
  const bars = Array.from({ length: 24 }, (_, i) =>
    [...new Set([0, 1, 2, 3].map((b) => whereIs(i * BEATS + b).name))].join(
      " ",
    ),
  );

  test("is four lines of verse, each home to D, the last one twice", () => {
    expect(bars.slice(0, 16)).toEqual([
      ...["D", "Bm", "F C", "D"],
      ...["D", "Bm", "C G", "D"],
      ...["D", "Bm", "G A", "D"],
      ...["D", "Bm", "G A", "D"],
    ]);
  });

  test("then the chorus twice, a bar to every chord", () => {
    expect(bars.slice(16)).toEqual([
      ...["Bm", "G", "A", "D"],
      ...["Bm", "G", "A", "D"],
    ]);
  });

  test("changes halfway through the bars that two chords share", () => {
    expect([8, 9, 10, 11].map((b) => whereIs(b).name).join(" ")).toBe(
      "F F C C",
    );
  });

  test("goes round after twenty-four bars", () => {
    expect(whereIs(24 * BEATS)).toEqual(whereIs(0));
    expect(whereIs(25 * BEATS)).toEqual(whereIs(BEATS));
  });
});

describe("the strumming", () => {
  const bar = Array.from({ length: BEATS * STEPS }, (_, step) => step);

  test("is down on 1 and 2, then up, up down, up down up", () => {
    const strokes = bar.flatMap((step) => {
      const way = strokeAt(step);
      return way ? [[way, 1 + step / STEPS]] : [];
    });
    expect(strokes).toEqual([
      ["down", 1],
      ["down", 2],
      ["up", 2.75],
      ["up", 3.25],
      ["down", 3.5],
      ["up", 4.25],
      ["down", 4.5],
      ["up", 4.75],
    ]);
  });

  test("keeps the hand swinging: down on the eighths, up between", () => {
    for (const step of bar) {
      const way = strokeAt(step);
      if (way) expect(way, `step ${step}`).toBe(step % 2 ? "up" : "down");
    }
  });

  test("is the same in every bar", () => {
    for (const step of bar) {
      expect(strokeAt(step + bar.length)).toBe(strokeAt(step));
    }
  });
});

test("concert A is 440", () => {
  expect(hertz(69)).toBe(440);
  expect(hertz(57)).toBe(220);
});
