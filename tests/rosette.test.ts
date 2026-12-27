/** The ring round the C40's soundhole, as it was counted on his own. */
import { describe, expect, test } from "vitest";
import { rosette } from "../src/lib/rosette";

describe("the ring", () => {
  const R = 33.7;
  const ring = rosette(R);
  const count = (d: string, letter: string) => d.split(letter).length - 1;

  test("has 48 stars, each on a link, with a clover in every bend", () => {
    expect(count(ring.stars, "Z")).toBe(48);
    expect(count(ring.links, "M")).toBe(48);
    expect(count(ring.hearts, "M")).toBe(48);
    expect(count(ring.clovers, "M")).toBe(48 * 4);
  });

  test("closes: the last link ends where the first begins", () => {
    const ends = ring.links
      .slice(1)
      .split("M")
      .map((link) => link.split("L"));
    ends.forEach(([, to], i) => {
      const [from] = ends[(i + 1) % ends.length];
      const [a, b] = [to, from].map((p) => p.split(" ").map(Number));
      expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(0.05);
    });
  });

  test("lies outside the hole, and no line of it crosses another", () => {
    expect(Math.min(...ring.black)).toBeGreaterThan(R);
    const lines = [...ring.black, ...ring.olive].sort((a, b) => a - b);
    lines.slice(1).forEach((r, i) => expect(r - lines[i]).toBeGreaterThan(0.3));
  });
});
