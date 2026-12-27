/** The music of the story. Nothing in it may clash, or go on by itself. */
import { describe, expect, test } from "vitest";
import recordings from "../src/assets/guitar/notes.json";
import {
  asked,
  bricks,
  built,
  chapters,
  joins,
  stops,
} from "../src/data/story";
import {
  type Bar,
  phrase,
  rung,
  sixteenth,
  STEPS,
  type Tune,
  TUNES,
  voiceOf,
} from "../src/lib/score";

const NAMES = "C C# D D# E F F# G G# A A# B".split(" ");
const classes = (list: number[]) => new Set(list.map((midi) => midi % 12));
const CHORDS: Record<string, string[]> = {
  D: ["A", "D", "F#"],
  G: ["B", "D", "G"],
  A: ["A", "C#", "E"],
  C: ["C", "E", "G"],
  E: ["B", "E", "G#"],
  F: ["A", "C", "F"],
  Bm: ["B", "D", "F#"],
  Em: ["B", "E", "G"],
  Am: ["A", "C", "E"],
  Dadd9: ["A", "D", "E", "F#"],
  A7: ["A", "C#", "E", "G"],
  Bm7: ["A", "B", "D", "F#"],
  Em7: ["B", "D", "E", "G"],
  Am7: ["A", "C", "E", "G"],
  "F#m": ["A", "C#", "F#"],
};
const spelled = ({ notes }: Bar) =>
  [...classes(notes)].map((c) => NAMES[c]).sort();
const everyone = (tune: Tune) => tune.band.length - 1;

test("every chapter but the guitar has a tune, and only those", () => {
  const ids = chapters.map(({ id }) => id).filter((id) => id !== "guitar");
  expect(Object.keys(TUNES).sort()).toEqual(ids.sort());
});

describe.each(Object.entries(TUNES))("%s", (_, tune) => {
  test("a phrase is short, so a tap is soon over, and never hurried", () => {
    const long = sixteenth(tune) * STEPS;
    expect(long).toBeGreaterThan(0.9);
    expect(long).toBeLessThan(1.9);
  });

  test("every chord is what it says it is, over the bass it says", () => {
    for (const { chord } of tune.phrases) {
      const [name, bass = name.match(/^[A-G]#?/)![0]] = chord.name.split("/");
      expect(spelled(chord), chord.name).toEqual(CHORDS[name]);
      expect(NAMES[chord.notes[0] % 12], chord.name).toBe(bass);
      expect(chord.notes).toEqual([...chord.notes].sort((a, b) => a - b));
    }
  });

  test("what is sung fits the phrase, and starts it on the chord", () => {
    for (const { chord, tune: line } of tune.phrases) {
      expect(line).toHaveLength(STEPS);
      expect(line.every((midi) => midi >= 0)).toBe(true);
      expect(classes(chord.notes).has(line[0] % 12), chord.name).toBe(true);
    }
  });

  test("it moves by steps and small leaps, as a voice would", () => {
    const line = tune.phrases.flatMap((one) => one.tune).filter(Boolean);
    line.slice(1).forEach((midi, i) => {
      expect(Math.abs(midi - line[i]), `note ${i + 2}`).toBeLessThanOrEqual(9);
    });
  });

  test("says two notes at most, and leaves room round them", () => {
    for (const { tune: line } of tune.phrases) {
      expect(line.filter(Boolean).length).toBeLessThanOrEqual(2);
    }
  });

  test("everything under the tune belongs to the chord", () => {
    tune.phrases.forEach(({ chord }, i) => {
      const fits = classes(chord.notes);
      for (const { midi, sings } of phrase(tune, i, everyone(tune))) {
        if (midi && !sings) expect(fits.has(midi % 12), chord.name).toBe(true);
      }
    });
  });

  test("can be heard at once, on the first tap and by itself", () => {
    const first = phrase(tune, 0, 0);
    expect(first[0].step).toBe(0);
    expect(first.some(({ sings, on }) => sings || on === "driven")).toBe(true);
  });

  test("more join, and nobody who was playing stops", () => {
    for (let joined = 1; joined <= everyone(tune); joined++) {
      const [fewer, more] = [joined - 1, joined].map(
        (n) => phrase(tune, 1, n).length,
      );
      expect(more).toBeGreaterThan(fewer);
    }
  });

  test("nothing falls outside its phrase, and it goes round", () => {
    const all = phrase(tune, 0, everyone(tune));
    for (const { step } of all) {
      expect(step).toBeGreaterThanOrEqual(0);
      expect(step).toBeLessThan(STEPS);
    }
    expect(phrase(tune, tune.phrases.length, everyone(tune))).toEqual(all);
  });

  test("there is a string recorded near every note of it", () => {
    tune.phrases.forEach((__, i) => {
      for (const { midi, on } of phrase(tune, i, everyone(tune))) {
        if (!midi) continue;
        const notes = recordings[on === "acoustic" ? "martin" : "electric"];
        const near = Math.min(...notes.map((n) => Math.abs(n.midi - midi)));
        expect(near, `${on} ${midi}`).toBeLessThanOrEqual(5);
      }
    });
  });

  test("a tap while it plays is a note of the chord, and climbs", () => {
    for (const { chord } of tune.phrases) {
      const fits = classes(chord.notes);
      const climb = [0, 1, 2, 3, 4].map((i) => rung(chord, i));
      for (const midi of climb) expect(fits.has(midi % 12)).toBe(true);
      expect(climb).toEqual([...new Set(climb)].sort((a, b) => a - b));
    }
  });
});

test("a page that goes in order has a phrase for each step of it", () => {
  expect(TUNES.why.phrases).toHaveLength(asked.length);
  expect(TUNES.vellore.phrases).toHaveLength(built.length);
  expect(TUNES.groww.phrases).toHaveLength(stops.length);
  expect(TUNES.again.phrases).toHaveLength(bricks.length);
  expect(TUNES.asking.phrases.length).toBeGreaterThanOrEqual(joins.length);
});

test("the bricks bring in one more guitar at a time, up to all of them", () => {
  const joined = bricks.map((b) => b.joined);
  expect(joined).toEqual([...joined].sort((a, b) => a - b));
  expect(new Set(joined)).toEqual(new Set([0, 1, 2, 3]));
  expect(everyone(TUNES.again)).toBe(3);
});

test("the question he asks as a man is the one he asked as a boy", () => {
  const same = TUNES.asking.phrases.slice(0, 5);
  expect(same).toEqual(TUNES.why.phrases.slice(0, 5));
  // The boy's is never answered. The man's comes home, with everybody.
  expect(TUNES.why.phrases.at(-1)!.chord.name).not.toBe("A");
  expect(TUNES.asking.phrases.at(-1)!.chord.name).toBe("A");
});

test("some pages are the acoustic's and some the electric's", () => {
  const sung = Object.values(TUNES).map(voiceOf);
  const acoustic = sung.filter((on) => on === "acoustic").length;
  expect(acoustic).toBeGreaterThanOrEqual(6);
  expect(sung.length - acoustic).toBeGreaterThanOrEqual(6);
});

test("no two pages next to each other have the same sound", () => {
  const sound = (id: string) => {
    const { band, tempo } = TUNES[id];
    const on = band[0].map((v) => ("on" in v ? `${v.plays} ${v.on}` : v.plays));
    return `${on.join(", ")} at ${tempo}`;
  };
  const ids = chapters.map(({ id }) => id).filter((id) => id !== "guitar");
  ids.slice(1).forEach((id, i) => {
    expect(sound(id), id).not.toBe(sound(ids[i]));
  });
  expect(new Set(ids.map(sound)).size).toBe(ids.length);
});

test("nothing is sung too high to be warm", () => {
  for (const [id, { phrases }] of Object.entries(TUNES)) {
    const top = Math.max(...phrases.flatMap(({ tune }) => tune));
    expect(top, id).toBeLessThanOrEqual(71);
  }
});

test("the electric is only turned right up where it got loud", () => {
  const loud = Object.keys(TUNES).filter((id) =>
    TUNES[id].band.flat().some((v) => "on" in v && v.on === "driven"),
  );
  expect(loud).toEqual(["loud"]);
});
