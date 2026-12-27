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
    top: Math.min(...ys),
    bottom: Math.max(...ys),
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
  const ring = PRS.pickups[0].x;
  expect(PRS.neck.end).toBeGreaterThan(last + 2);
  expect(PRS.neck.end).toBeLessThan(ring - 1);
});

test("the PRS's treble horn is scooped, from its tip to the neck", () => {
  const [horn, scoop] = [size(PRS.body), size(PRS.scoop)];
  // On the thin strings' side, and all of it off the fretboard.
  expect(scoop.bottom).toBeLessThan(MIDDLE - halfAt(PRS.neck, scoop.right));
  expect(scoop.top).toBeGreaterThan(horn.top);
  // Its edge is the body's own, where the body turns in to the neck.
  for (const point of PRS.cutaway) {
    expect(PRS.body).toContain(point.join(" "));
    expect(PRS.scoop).toContain(point.join(" "));
  }
});

test("every key on the PRS is joined to its head, and stands off it the same", () => {
  const outline = [...PRS.head.matchAll(/(-?[\d.]+) (-?[\d.]+)(?=[CLZ])/g)].map(
    (m) => [Number(m[1]), Number(m[2])],
  );
  const gaps = PRS.keys.map(([x, y]) => {
    // Where the edge of the head is, on this key's side of it.
    const edges = outline.flatMap(([x0, y0], i) => {
      const [x1, y1] = outline[(i + 1) % outline.length];
      return (x0 - x) * (x1 - x) < 0
        ? [y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)]
        : [];
    });
    return Math.min(...edges.map((edge) => Math.abs(edge - y)));
  });
  // The collar shows, and the shaft, which is 14 long, goes well under.
  for (const gap of gaps) {
    expect(gap).toBeGreaterThan(5.6);
    expect(gap).toBeLessThan(9);
  }
});
