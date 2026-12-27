/** The story: one unbroken line, and words that stick to what is known. */
import { beforeAll, describe, expect, test } from "vitest";
import Home from "../src/pages/index.astro";
import Story from "../src/pages/story.astro";
import {
  built,
  chapters,
  guitars,
  bricks,
  made,
  channels,
  stops,
} from "../src/data/story";
import {
  along,
  BASE,
  LEAVES,
  STOPS,
  WIDTH,
  hops,
  leaf,
  loops,
  scene,
  ribbon,
  route,
  strand,
  voice,
  wall,
} from "../src/lib/line";
import { projects } from "../src/data/profile";
import recordings from "../src/assets/guitar/notes.json";
import { PROGRESSION } from "../src/lib/chords";
import { renderPage, text } from "./support/render";

describe("the line", () => {
  const shapes: Record<string, string> = {
    loops: loops([100, 400, 700], 36),
    "a quiet voice": voice(new Array(241).fill(0.2), 0),
    "a loud voice": voice(new Array(241).fill(1.2), 3.7),
    "a strand": strand(140),
    "a plucked strand": strand(140, 9),
    "a ribbon at rest": ribbon(140),
    "a ribbon dancing": ribbon(140, 2.1, 1),
    "a skipping stone": hops(),
    "the Groww route": route(),
  };

  test.each(Object.entries(shapes))(
    "%s enters and leaves at the same height",
    (_, d) => {
      const numbers = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
      expect(d).not.toContain("NaN");
      expect(numbers.slice(0, 2)).toEqual([0, BASE]);
      expect(numbers.slice(-2)).toEqual([WIDTH, BASE]);
    },
  );

  // Written by hand with H and V, so only their ends are easy to read.
  test.each(made.map((m) => [m.name, m.d]))(
    "%s is one stroke that starts and ends on the line",
    (_, d) => {
      expect(d.match(/M/g)).toHaveLength(1);
      expect(d).toMatch(new RegExp(`^M0 ${BASE}H`));
      expect(d).toMatch(new RegExp(`(V| )${BASE}(H\\d+)?H${WIDTH}$`));
    },
  );

  test("every team at Groww is a step up from the last", () => {
    const heights = STOPS.map(({ y }) => y);
    expect(heights).toEqual([...heights].sort((p, q) => q - p));
    expect(new Set(heights).size).toBe(heights.length);
  });

  test("the Groww route passes through every stop, in order", () => {
    const d = route();
    const found = STOPS.map(({ x, y }) => d.indexOf(` ${x} ${y}`));
    expect(found).not.toContain(-1);
    expect(found).toEqual([...found].sort((p, q) => p - q));
    expect(STOPS).toHaveLength(stops.length);
  });

  test("the taps lay exactly as many bricks as there are, on the line up", () => {
    const all = wall();
    expect(bricks.reduce((sum, { lay }) => sum + lay, 0)).toBe(all.length);
    for (const { x, y, w, h } of all) {
      expect(x).toBeGreaterThan(0);
      expect(x + w).toBeLessThan(WIDTH);
      expect(y).toBeGreaterThan(0);
      expect(y + h).toBeLessThanOrEqual(BASE);
    }
  });

  test("every scribble makes one fuller thing, standing on the line", () => {
    const scenes = Array.from({ length: 14 }, (_, i) => scene(i + 1));
    for (const { say, wide, stroke } of scenes) {
      expect(say).toBeTruthy();
      expect(wide).toBeGreaterThan(1);
      expect(stroke[0]).toEqual([0, 1]);
      expect(stroke[stroke.length - 1]).toEqual([1, 1]);
      for (const [x, y] of stroke) {
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(-0.001);
        expect(Math.max(x, y)).toBeLessThanOrEqual(1.001);
      }
      // It reaches the top of its box, so it is as big as it can be.
      expect(Math.min(...stroke.map(([, y]) => y))).toBeLessThan(0.05);
    }
    // More of it each time, to begin with, and never the same twice running.
    const sizes = scenes.slice(0, 5).map(({ stroke }) => stroke.length);
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
    expect(new Set(sizes).size).toBe(5);
    scenes.slice(1).forEach(({ stroke }, i) => {
      expect(stroke).not.toEqual(scenes[i].stroke);
    });
  });

  test("points are spread evenly along a run, whatever it was", () => {
    expect(
      along(
        [
          [0, 0],
          [10, 0],
          [10, 10],
        ],
        5,
      ),
    ).toEqual([
      [0, 0],
      [5, 0],
      [10, 0],
      [10, 5],
      [10, 10],
    ]);
    // A hand that stopped in one place.
    for (const [x, y] of along(
      [
        [3, 3],
        [3, 3],
      ],
      4,
    ))
      expect([x, y]).toEqual([3, 3]);
  });

  test("every leaf of the book is bound at the spine", () => {
    for (const turned of [-3, 12, LEAVES + 3]) {
      for (let i = 0; i < LEAVES; i++) {
        expect(leaf(i, turned)).toMatch(new RegExp(`^M400 ${BASE}Q`));
      }
    }
  });
});

describe("the page", () => {
  let doc: Document;
  beforeAll(async () => {
    ({ doc } = await renderPage(Story, "/story"));
  });

  test("has a chapter for each entry, in order, each with its heading", () => {
    const sections = [...doc.querySelectorAll("section")];
    expect(sections.map((s) => s.id)).toEqual(chapters.map((c) => c.id));
    for (const section of sections) {
      const heading = doc.getElementById(
        section.getAttribute("aria-labelledby")!,
      );
      expect(text(heading)).toBeTruthy();
    }
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
  });

  test("links each thing made to its place on the home page", async () => {
    const home = (await renderPage(Home)).doc;
    for (const thing of made) {
      const id = thing.href.replace("/#", "");
      expect(text(home.getElementById(id)), thing.name).toBe(thing.name);
    }
  });

  test("can be reached from the top of the home page, and back", async () => {
    const home = (await renderPage(Home)).doc;
    expect(home.querySelector('.intro a[href="/story"]')).not.toBeNull();
    expect(doc.querySelector('.top a[href="/"]')).not.toBeNull();
  });

  test("gives the car a name, a range and a place in the tab order", () => {
    const dials = [...doc.querySelectorAll('[role="slider"]')];
    expect(dials).toHaveLength(1);
    expect(dials[0].getAttribute("aria-label")).toBeTruthy();
    expect(dials[0].getAttribute("tabindex")).toBe("0");
    expect(dials[0].getAttribute("aria-valuemax")).toBe("100");
  });

  test("names one chord at a time, starting with the first", () => {
    expect(text(doc.querySelector(".chord"))).toBe(PROGRESSION[0].name);
  });

  test("the way on names the next chapter, however short it looks", () => {
    const next = doc.querySelector(".moves .next")!;
    expect(next.getAttribute("aria-label")).toBe(`Next: ${chapters[1].title}`);
    expect(text(next.querySelector(".long"))).toBe(
      `Next: ${chapters[1].title}`,
    );
    expect(text(next.querySelector(".short"))).toBe("Next");
  });

  test("draws every chord, and only the first is held", () => {
    const drawn = [...doc.querySelectorAll<SVGGElement>(".held")];
    const played = new Set(PROGRESSION.map(({ name }) => name));
    expect(new Set(drawn.map((g) => g.dataset.chord))).toEqual(played);
    const now = drawn.filter((g) => g.classList.contains("now"));
    expect(now.map((g) => g.dataset.chord)).toEqual([PROGRESSION[0].name]);
    expect(doc.querySelector('[data-chord="Bm"] .barre')).not.toBeNull();
  });

  test("has his three guitars to pick from, each drawn and recorded", () => {
    const ids = guitars.map(({ id }) => id);
    const at = (selector: string) =>
      [...doc.querySelectorAll<HTMLElement>(selector)].map(
        (el) => el.dataset.guitar,
      );
    expect(at(".which-guitar button")).toEqual(ids);
    expect(at(".art")).toEqual(ids);
    for (const id of ids) expect(recordings[id].length).toBeGreaterThan(8);
    const stand = doc.querySelector<HTMLElement>(".guitars")!;
    expect(stand.dataset.now).toBe(ids[0]);
  });

  test("has a way back to the start, and names what was picked", () => {
    expect(text(doc.querySelector(".moves .first"))).toBe("Start");
    for (const id of ["vellore", "groww", "platform", "making"]) {
      expect(doc.querySelector(`#${id} .which`), id).not.toBeNull();
    }
    expect(text(doc.querySelector("#making .which"))).toBe(made[0].name);
  });

  test("shows every project on the home page, each as its own drawing", () => {
    expect(made.map((m) => m.name).sort()).toEqual(
      projects.map((p) => p.name).sort(),
    );
    expect(new Set(made.map((m) => m.d)).size).toBe(made.length);
  });

  test("names every button", () => {
    for (const button of doc.querySelectorAll("button")) {
      expect(
        text(button) || button.getAttribute("aria-label"),
        button.outerHTML,
      ).toBeTruthy();
    }
  });
});

describe("the words", () => {
  const all = JSON.stringify({
    chapters,
    built,
    bricks,
    made,
    channels,
    stops,
  });

  test("have no em dashes", () => {
    expect(all).not.toContain("\u2014");
  });

  test("keep to things he has agreed to share", () => {
    expect(all).not.toMatch(
      /switzerland|salary|marriage|therapy|kharagpur|narad|defen[cs]e|politic/i,
    );
  });
});
