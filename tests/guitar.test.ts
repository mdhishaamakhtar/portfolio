/** The guitars have to be built like guitars. */
import { describe, expect, test } from "vitest";
import {
  FENDER,
  fretAt,
  halfAt,
  LENS,
  MIDDLE,
  type Neck,
  PRS,
  string,
  stringAt,
  YAMAHA,
} from "../src/lib/guitar";

/** How wide and how tall an outline is, by the points it passes through. */
const size = (d: string) => {
  const ends = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)(?=[CLZ])/g)];
  const [xs, ys] = [1, 2].map((k) => ends.map((m) => Number(m[k])));
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    wide: Math.max(...xs) - Math.min(...xs),
    tall: Math.max(...ys) - Math.min(...ys),
  };
};
const all = Object.entries({ PRS, FENDER, YAMAHA });

describe.each(all)("%s", (_, { neck, body, head }) => {
  test("is in proportion: a small head, and a body much the biggest part", () => {
    const [b, h] = [size(body), size(head)];
    expect(h.tall / b.tall).toBeGreaterThan(0.2);
    expect(h.tall / b.tall).toBeLessThan(0.32);
    expect(h.wide / b.wide).toBeLessThan(0.4);
    expect((neck.half[0] * 2) / b.tall).toBeLessThan(0.16);
  });

  test("fits the drawing, head to the left", () => {
    expect(size(head).left).toBeGreaterThan(5);
    expect(size(body).right).toBeLessThan(795);
    expect(neck.nut).toBeLessThan(size(body).left);
  });

  test("has the octave halfway along the string, and room for every fret", () => {
    expect(fretAt(neck, 12)).toBeCloseTo((neck.nut + neck.bridge) / 2, 0);
    expect(fretAt(neck, neck.frets)).toBeLessThanOrEqual(neck.end);
  });

  test("is right-handed, with every string on the fretboard", () => {
    const heights = [0, 1, 2, 3, 4, 5].map((i) => stringAt(neck, i, neck.end));
    expect(heights).toEqual([...heights].sort((a, b) => b - a));
    expect(heights[0] - MIDDLE).toBeLessThan(halfAt(neck, neck.end));
  });

  test("only swings its strings over the body", () => {
    const [rest, plucked] = [
      string(neck as Neck, 2),
      string(neck as Neck, 2, 9),
    ];
    expect(plucked).not.toBe(rest);
    expect(plucked.split("Q")[0]).toBe(rest.split("Q")[0]);
    expect(rest).toContain(`L${neck.end} `);
  });
});

test("the enlarged frets are spaced like the ones on the neck", () => {
  const gaps = [LENS.nut, ...LENS.frets].map((x, i, xs) => xs[i + 1] - x);
  const real = [0, 1, 2, 3].map(
    (f) => fretAt(PRS.neck, f + 1) - fretAt(PRS.neck, f),
  );
  real.forEach((gap, i) =>
    expect(gaps[i] / gaps[0]).toBeCloseTo(gap / real[0], 1),
  );
});

test("the PRS's fretboard has room for every fret, and stops before the pickup", () => {
  const last = fretAt(PRS.neck, PRS.neck.frets);
  const [ring] = PRS.at([265, 376]);
  expect(PRS.neck.end).toBeGreaterThan(last + 2);
  expect(PRS.neck.end).toBeLessThan(ring - 1);
});
