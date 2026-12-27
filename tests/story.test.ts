/** The story: one unbroken line, and words that stick to what is known. */
import { beforeAll, describe, expect, test } from "vitest";
import Home from "../src/pages/index.astro";
import Story from "../src/pages/story.astro";
import {
  asked,
  bricks,
  built,
  channels,
  chapters,
  drive,
  guitars,
  joins,
  letters,
  made,
  said,
  stops,
} from "../src/data/story";
import {
  along,
  BASE,
  coaster,
  hop,
  HIGH,
  LANDINGS,
  LANES,
  LEAVES,
  leaf,
  LOOPS,
  points,
  ribbon,
  route,
  scene,
  STOPS,
  strand,
  TALL,
  voice,
  wall,
  WIDTH,
} from "../src/lib/line";
import { ASKED, QUESTION } from "../src/lib/shapes";
import { projects } from "../src/data/profile";
import recordings from "../src/assets/guitar/notes.json";
import { PROGRESSION } from "../src/lib/chords";
import { renderPage, text } from "./support/render";

describe("the line", () => {
  const shapes: Record<string, string> = {
    "the loops at Vellore": points(coaster()),
    "a quiet voice": voice(new Array(241).fill(0.2), 0),
    "a loud voice": voice(new Array(241).fill(1.2), 3.7),
    "a ribbon at rest": ribbon(140),
    "a ribbon dancing": ribbon(140, 2.1, 1),
    "the Groww route": route(),
    "a lane of the platform": strand(LANES[0]),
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
  test.each([
    ...made.map((m) => [m.name, m.d]),
    ...asked.map(({ name }, i) => [name, ASKED[i]]),
  ])("%s is one stroke that starts and ends on the line", (_, d) => {
    expect(d.match(/M/g)).toHaveLength(1);
    expect(d).not.toContain("NaN");
    expect(d).toMatch(new RegExp(`^M0 ${BASE}[HL]`));
    expect(d).toMatch(new RegExp(`H${WIDTH}$`));
  });

  test("the question comes back to itself, and has a caption each time", () => {
    expect(ASKED).toHaveLength(asked.length);
    expect(ASKED.at(-1)).toBe(QUESTION);
    expect(new Set(ASKED).size).toBe(ASKED.length);
  });

  test("a phone, which shows the middle of it, shows all that matters", () => {
    const seen = [
      ...LOOPS.flatMap(({ x, y, r }) => [
        [x - r, y],
        [x + r, y - r * 2],
      ]),
      ...LANDINGS.map((x) => [x, BASE]),
      ...HIGH.map((h) => [400, BASE - h]),
      ...STOPS.map(({ x, y }) => [x, y]),
    ];
    for (const [x, y] of seen) {
      expect(x).toBeGreaterThanOrEqual(100);
      expect(x).toBeLessThanOrEqual(700);
      expect(y).toBeGreaterThanOrEqual(TALL);
      expect(y).toBeLessThanOrEqual(BASE);
    }
  });

  test("the stone lands where the next hop starts, each lower than the last", () => {
    HIGH.forEach((_, i) => {
      expect(hop(i)).toMatch(new RegExp(`^M${LANDINGS[i]} ${BASE}Q`));
      expect(hop(i)).toMatch(new RegExp(` ${LANDINGS[i + 1]} ${BASE}$`));
    });
    expect(HIGH).toHaveLength(LANDINGS.length - 1);
    expect(HIGH).toEqual([...HIGH].sort((a, b) => b - a));
  });

  test("there is a lane to every channel, and a loop to every project", () => {
    expect(LANES).toHaveLength(channels.length);
    expect(LOOPS).toHaveLength(built.length);
    // One size, and all on the line: none matters more than the others.
    expect(new Set(LOOPS.map(({ y, r }) => `${y} ${r}`)).size).toBe(1);
  });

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

  test("every chapter can be tapped from a keyboard, and says what for", () => {
    for (const { id, hint } of chapters) {
      const plate = doc.querySelector(`#${id} > button.play`);
      expect(plate?.getAttribute("aria-label"), id).toBe(hint);
      expect(text(doc.querySelector(`#${id} .said`)), id).toBe(hint);
    }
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

  test("names everything there is to pick, as a button to go straight to it", () => {
    const picks = (id: string) =>
      [...doc.querySelectorAll(`#${id} button[data-pick]`)].map(text);
    expect(picks("making")).toEqual(made.map(({ name }) => name));
    expect(picks("vellore")).toEqual(built.map(({ name }) => name));
    expect(picks("groww")).toEqual(stops.map(({ name }) => name));
    expect(picks("platform")).toEqual(channels.map(({ name }) => name));
  });

  test("the PRS's knobs and switch can be turned, each under its own button", () => {
    const turned = (attribute: string) =>
      [...doc.querySelectorAll(`#guitar [${attribute}]`)]
        .map((el) => el.getAttribute(attribute))
        .sort();
    expect(turned("data-turn")).toEqual(["pickup", "tone", "volume"]);
    expect(turned("data-control")).toEqual(turned("data-turn"));
    expect(doc.querySelectorAll("#guitar .pickup")).toHaveLength(2);
  });

  test("has a way back to the start", () => {
    expect(text(doc.querySelector(".moves .first"))).toBe("Start");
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
    asked,
    bricks,
    built,
    channels,
    chapters,
    drive,
    joins,
    letters,
    made,
    said,
    stops,
  });

  test("leave a phone room for the drawing", () => {
    for (const { id, text, hint } of chapters) {
      const words = text.join(" ").split(/\s+/).length;
      expect(words, id).toBeLessThanOrEqual(80);
      expect(hint.split(" ").length, id).toBeLessThanOrEqual(8);
    }
  });

  test("have no em dashes", () => {
    expect(all).not.toContain("\u2014");
  });

  test("keep to things he has agreed to share", () => {
    expect(all).not.toMatch(
      /switzerland|salary|marriage|therapy|kharagpur|narad|defen[cs]e/i,
    );
  });
});

test("nothing the script marks a chapter with is also the name of a drawing", async () => {
  const { doc } = await renderPage(Story, "/story");
  for (const mark of ["seen", "arrived", "told"]) {
    expect(doc.querySelectorAll(`.${mark}`), mark).toHaveLength(0);
  }
});
