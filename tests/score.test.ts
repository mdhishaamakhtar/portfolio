/** The music under the story. Nothing in it may clash. */
import { describe, expect, test } from "vitest";
import recordings from "../src/assets/guitar/notes.json";
import { bricks, chapters } from "../src/data/story";
import {
  at,
  type Bar,
  barAt,
  DISCO,
  GROWN,
  type Part,
  PARTS,
  PIECE,
  rung,
} from "../src/lib/score";

const NAMES = "C C# D D# E F F# G G# A A# B".split(" ");
const classes = (list: number[]) => new Set(list.map((midi) => midi % 12));
const spelled = ({ notes }: Bar) =>
  [...classes(notes)].map((c) => NAMES[c]).sort();
const everyPart: Part[] = [
  ...Object.values(PARTS),
  ...Object.values(GROWN).flat(),
];

describe.each([PIECE, DISCO].map((piece) => [piece.name, piece] as const))(
  "%s",
  (_, piece) => {
    const loop = piece.bar * piece.round.length;

    test("every bar is the chord it says it is, over the bass it says", () => {
      const chords: Record<string, string[]> = {
        D: ["A", "D", "F#"],
        G: ["B", "D", "G"],
        A: ["A", "C#", "E"],
        Bm: ["B", "D", "F#"],
        Em: ["B", "E", "G"],
        F: ["A", "C", "F"],
        C: ["C", "E", "G"],
      };
      for (const bar of piece.round) {
        const [chord, bass = chord.replace("m", "")] = bar.name.split("/");
        const heard = spelled(bar);
        // A low string may be held under a chord it isn't in.
        const extra = chords[chord].includes(bass) ? [] : [bass];
        expect(heard, bar.name).toEqual([...chords[chord], ...extra].sort());
        expect(NAMES[bar.notes[0] % 12], bar.name).toBe(bass);
        expect(bar.notes).toEqual([...bar.notes].sort((a, b) => a - b));
      }
    });

    test("everything fits the length of a bar", () => {
      expect(piece.tune).toHaveLength(piece.round.length);
      for (const row of [
        ...piece.tune,
        ...Object.values(piece.picking),
        ...Object.values(piece.twelve),
        ...Object.values(piece.rhythm),
        ...(piece.hands ? [piece.hands] : []),
      ]) {
        expect(row).toHaveLength(piece.bar);
      }
    });

    test("the tune starts every bar on a note of its chord", () => {
      piece.tune.forEach((bar, i) => {
        if (!bar[0]) return;
        const fits = classes(piece.round[i].notes);
        expect(fits.has(bar[0] % 12), `bar ${i + 1}`).toBe(true);
      });
    });

    test("the tune moves by steps and small leaps, as a voice would", () => {
      const line = piece.tune.flat().filter(Boolean);
      line.slice(1).forEach((midi, i) => {
        expect(Math.abs(midi - line[i]), `note ${i + 2}`).toBeLessThanOrEqual(
          9,
        );
      });
    });

    test("everything picked or strummed belongs to the chord of its bar", () => {
      for (const part of everyPart) {
        for (let step = 0; step < loop; step++) {
          const fits = classes(barAt(piece, step).notes);
          const { six, twelve = [], chop = [] } = at(piece, step, part);
          for (const midi of [...twelve, ...chop, ...(six ? [six] : [])]) {
            expect(fits.has(midi % 12)).toBe(true);
          }
        }
      }
    });

    test("whatever is tapped is a note of the chord, and climbs", () => {
      for (const bar of piece.round) {
        const fits = classes(bar.notes);
        const climb = Array.from({ length: 7 }, (_, i) => rung(bar, i));
        for (const midi of climb) expect(fits.has(midi % 12)).toBe(true);
        expect(climb).toEqual([...new Set(climb)].sort((a, b) => a - b));
      }
    });

    test("there is a steel string recorded near every note of it", () => {
      const near = (guitar: keyof typeof recordings, midi: number) =>
        recordings[guitar].some((n) => Math.abs(n.midi - midi) <= 3);
      for (const midi of piece.tune.flat().filter(Boolean)) {
        expect(near("martin", midi), `tune ${midi}`).toBe(true);
      }
      for (const { name, notes } of piece.round) {
        for (const midi of notes) expect(near("martin", midi), name).toBe(true);
        for (const midi of notes.slice(2)) {
          expect(near("archtop", midi), name).toBe(true);
        }
      }
    });

    test("goes round without a seam, and leaves the guitar chapter alone", () => {
      expect(at(piece, loop, GROWN.harf)).toEqual(at(piece, 0, GROWN.harf));
      for (let step = 0; step < loop; step++) {
        const heard = Object.values(at(piece, step, PARTS.guitar));
        expect(heard.filter(Boolean)).toEqual([]);
      }
    });
  },
);

test("every chapter has a part, and neighbours never sound the same", () => {
  expect(Object.keys(PARTS).sort()).toEqual(chapters.map((c) => c.id).sort());
  chapters.slice(1).forEach(({ id }, i) => {
    expect(PARTS[id], id).not.toEqual(PARTS[chapters[i].id]);
  });
});

test("starts alone; rhythm joins on the drive, the twelve-string at Groww", () => {
  const order = chapters.map((c) => c.id);
  const first = (who: "rhythm" | "twelve") =>
    order.find((id) => PARTS[id][who]);
  expect(PARTS.start).toEqual({ six: "open", leaves: true });
  expect(first("rhythm")).toBe("calcutta");
  expect(first("twelve")).toBe("groww");
});

test("the bricks bring in each set of guitars in turn", () => {
  const sets = bricks.flatMap((b) =>
    b.guitars === undefined ? [] : b.guitars,
  );
  expect(sets).toEqual([1, 2, 3]);
  expect(GROWN.again).toHaveLength(sets.length + 1);
});

test("only the bi chapter dances, with a beat to clap to", () => {
  const dancing = Object.keys(PARTS).filter((id) => PARTS[id].dance);
  expect(dancing).toEqual(["bi"]);
  expect(DISCO.hands).toBe("t...c...t...c...");
  expect(PIECE.hands).toBeUndefined();
});
