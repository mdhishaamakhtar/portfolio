/**
 * The Easter eggs: the logic behind each, and the promise that nobody sees
 * one without asking for it.
 */
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, test } from "vitest";
import Home from "../src/pages/index.astro";
import NotFound from "../src/pages/404.astro";
import * as robots from "../src/pages/robots.txt";
import * as copy from "../src/data/eggs";
import { anchors } from "../src/lib/anchors";
import {
  altitudeAt,
  pickRule,
  planFlight,
  TINT,
  tripleTaps,
  typedWords,
} from "../src/lib/eggs";
import { dueAt, isLate, SENT } from "../src/lib/hatch";
import { editDistance, wayHome } from "../src/lib/way-home";
import { renderEndpoint, renderPage, text } from "./support/render";

describe("typing a word", () => {
  /** Types the keys 100ms apart and returns every word they set off. */
  const type = (keys: Iterable<string>, gap = 100) => {
    const press = typedWords(["harf", "flap"]);
    let at = 0;
    return [...keys].flatMap((key) => press(key, (at += gap)) ?? []);
  };

  test("answers to each word, once per typing", () => {
    expect(type("harf")).toEqual(["harf"]);
    expect(type("flap")).toEqual(["flap"]);
    expect(type("harfharf")).toEqual(["harf", "harf"]);
  });

  test("finds a word at the end of anything else typed", () => {
    expect(type("what is harf")).toEqual(["harf"]);
    expect(type("hahharf")).toEqual(["harf"]);
  });

  test("takes capitals, and doesn't mind the Shift that makes them", () => {
    expect(type(["Shift", "H", "a", "r", "f"])).toEqual(["harf"]);
  });

  test("stays quiet for anything else", () => {
    expect(type("har")).toEqual([]);
    expect(type("haarf")).toEqual([]);
    expect(type("fralf")).toEqual([]);
  });

  test("forgets letters left hanging for a while", () => {
    expect(type("harf", 5000)).toEqual([]);
  });
});

describe("tapping three times", () => {
  /** Taps at these times; a tap may move, or be held, before it lifts. */
  const tap = (
    taps: { at: number; x?: number; y?: number; dx?: number; held?: number }[],
  ) => {
    const taps3 = tripleTaps();
    return taps.map(({ at, x = 100, y = 100, dx = 0, held = 60 }) => {
      taps3.down({ x, y, at });
      return taps3.up({ x: x + dx, y, at: at + held });
    });
  };

  test("counts three quick ones, then starts again", () => {
    expect(tap([{ at: 0 }, { at: 200 }, { at: 400 }])).toEqual([
      false,
      false,
      true,
    ]);
    expect(
      tap([0, 200, 400, 600, 800, 1000].map((at) => ({ at }))).filter(Boolean),
    ).toHaveLength(2);
  });

  test("allows for a finger that doesn't land on the same spot", () => {
    const taps = [{ at: 0 }, { at: 200, x: 110 }, { at: 400, y: 92 }];
    expect(tap(taps)[2]).toBe(true);
  });

  test("doesn't count slow taps", () => {
    expect(tap([{ at: 0 }, { at: 800 }, { at: 1600 }])).not.toContain(true);
  });

  test("doesn't count a tap that moved, or was held to select", () => {
    expect(tap([{ at: 0 }, { at: 200, dx: 30 }, { at: 400 }])).not.toContain(
      true,
    );
    expect(tap([{ at: 0 }, { at: 200 }, { at: 400, held: 600 }])).not.toContain(
      true,
    );
  });

  test("doesn't count taps in different places", () => {
    expect(tap([{ at: 0 }, { at: 200, x: 200 }, { at: 400 }])).not.toContain(
      true,
    );
  });

  test("forgets the lot when the browser takes the touch to scroll", () => {
    const taps = tripleTaps();
    for (const at of [0, 200]) {
      taps.down({ x: 0, y: 0, at });
      taps.up({ x: 0, y: 0, at: at + 50 });
    }
    taps.down({ x: 0, y: 0, at: 400 });
    taps.cancel();
    expect(taps.up({ x: 0, y: 0, at: 450 })).toBe(false);
    taps.down({ x: 0, y: 0, at: 500 });
    expect(taps.up({ x: 0, y: 0, at: 550 })).toBe(false);
  });
});

describe("the line that arrives after five minutes", () => {
  const arrival = Date.UTC(2026, 11, 27, 9);
  const minutes = (n: number) => n * 60 * 1000;

  test("is scheduled for five minutes after someone arrives", () => {
    expect(dueAt(null, arrival)).toBe(arrival + minutes(5));
  });

  test("keeps its time through a reload or a move to another page", () => {
    const stored = String(dueAt(null, arrival));
    expect(dueAt(stored, arrival + minutes(3))).toBe(arrival + minutes(5));
  });

  test("is still owed if it fell due while nobody was looking", () => {
    const stored = String(dueAt(null, arrival));
    const due = dueAt(stored, arrival + minutes(40))!;
    expect(due).toBe(arrival + minutes(5));
    expect(isLate(due, arrival + minutes(40))).toBe(true);
    expect(isLate(due, due + 300)).toBe(false);
  });

  test("links to where Hatch is on the first page", () => {
    const hatch = anchors.find(
      ({ label }) => label === copy.delivery.after.name,
    );
    expect(copy.delivery.after.href).toBe(`/#${hatch?.id}`);
  });

  test("comes once in a visit", () => {
    expect(dueAt(SENT, arrival + minutes(60))).toBeUndefined();
  });

  test("starts over if what was kept makes no sense", () => {
    for (const stored of ["", "soon", "NaN", "-4", "Infinity"]) {
      expect(dueAt(stored, arrival), stored).toBe(arrival + minutes(5));
    }
    // The clock has been put back, so the kept time is hours away.
    expect(dueAt(String(arrival + minutes(300)), arrival)).toBe(
      arrival + minutes(5),
    );
  });
});

describe("where the bird flies", () => {
  const rule = (y: number, preferred = false) => ({
    y,
    room: 60,
    preferred,
  });

  test("prefers the rule above Projects whenever it's in view", () => {
    const projects = rule(150, true);
    expect(pickRule([rule(400), projects], 60, 800)).toBe(projects);
  });

  test("otherwise takes the rule in view nearest the middle", () => {
    const near = rule(500);
    expect(pickRule([rule(130), near, rule(2000, true)], 60, 800)).toBe(near);
  });

  test("passes over a rule whose space is hidden by the row at the top", () => {
    const clear = rule(700);
    expect(pickRule([rule(100, true), clear], 60, 800)).toBe(clear);
  });

  test("stays by the name that was tapped, even with Projects in view", () => {
    const near = rule(600);
    expect(pickRule([rule(150, true), near], 60, 800, 640)).toBe(near);
  });

  test("does nothing when there is no rule in view", () => {
    expect(pickRule([rule(-20), rule(900, true)], 60, 800)).toBeUndefined();
  });
});

describe("the flight", () => {
  // The stage on a laptop, a tablet, a phone, and between two projects.
  const stages = [
    [1216, 96],
    [700, 64],
    [335, 56],
    [280, 56],
    [896, 36],
  ] as const;

  test("never touches a candle, and stays on the stage", () => {
    for (const [width, height] of stages) {
      const flight = planFlight(width, height);
      expect(flight.candles.length).toBeGreaterThanOrEqual(3);
      for (const candle of flight.candles) {
        const reach = (candle.width + flight.bird.width) / 2;
        for (let dx = -reach; dx <= reach; dx += 0.5) {
          const clearance = altitudeAt(flight, candle.x + dx) - candle.height;
          expect(clearance, `${width}x${height}`).toBeGreaterThan(0);
        }
      }
      for (let x = 0; x <= width; x++) {
        const y = altitudeAt(flight, x);
        expect(y).toBeGreaterThan(0);
        expect(y + flight.bird.height).toBeLessThanOrEqual(height);
      }
    }
  });

  test("dips below the candles' tops, so it is dodging them", () => {
    for (const [width, height] of stages) {
      const flight = planFlight(width, height);
      const [a, b] = flight.candles;
      expect(altitudeAt(flight, (a.x + b.x) / 2)).toBeLessThan(
        Math.max(a.height, b.height),
      );
    }
  });
});

describe("edit distance", () => {
  test("counts letters added, dropped, changed and swapped", () => {
    expect(editDistance("hatch", "hatch")).toBe(0);
    expect(editDistance("hach", "hatch")).toBe(1);
    expect(editDistance("hattch", "hatch")).toBe(1);
    expect(editDistance("hutch", "hatch")).toBe(1);
    expect(editDistance("hacth", "hatch")).toBe(1);
    expect(editDistance("", "iris")).toBe(4);
    expect(editDistance("kitten", "sitting")).toBe(3);
  });
});

describe("the way home from a wrong address", () => {
  const labels = (path: string) => wayHome(path, anchors).map((s) => s.label);
  const hrefs = (path: string) => wayHome(path, anchors).map((s) => s.href);

  test("goes through the project that was probably meant", () => {
    expect(labels("/hach")).toEqual(["/hach", "Hatch", "Projects", "Home"]);
    expect(hrefs("/hach")).toEqual([undefined, "/#hatch", "/#projects", "/"]);
  });

  test("goes through a section without repeating it", () => {
    expect(labels("/project/")).toEqual(["/project/", "Projects", "Home"]);
    expect(labels("/wrok")).toEqual(["/wrok", "Work", "Home"]);
  });

  test("reads the last part of a longer path, in any spelling", () => {
    expect(labels("/projects/hatch")[1]).toBe("Hatch");
    expect(labels("/Jury_Duty.html")[1]).toBe("Jury Duty");
    expect(labels("/juryduty")[1]).toBe("Jury Duty");
    expect(labels("/test-scores")[1]).toBe("Test Scores");
  });

  test("every anchor finds itself", () => {
    for (const { id, label } of anchors) {
      expect(labels(`/${id}`)[1]).toBe(label);
    }
  });

  test("goes straight home when nothing is close", () => {
    for (const path of ["/wp-login.php", "/", "/404", "/x", "/%F0%9F%A6%89"]) {
      expect(labels(path), path).toHaveLength(2);
      expect(hrefs(path)).toEqual([undefined, "/"]);
    }
  });

  test("says how far off the address was", () => {
    expect(wayHome("/hatch", anchors)[1].note).not.toMatch(/letter/);
    expect(wayHome("/hach", anchors)[1].note).toMatch(/^One letter/);
    expect(wayHome("/hrems", anchors)[1].note).toMatch(/^Two letters/);
  });

  test("survives a hostile or enormous path", () => {
    expect(labels("/%E0%A4%A")[0]).toBe("/%E0%A4%A");
    expect(labels("/a%0Ab%E2%80%AEc")[0]).toBe("/abc");
    const long = labels(`/${"🦉".repeat(50_000)}`)[0];
    expect([...long].length).toBeLessThanOrEqual(40);
    expect(long.endsWith("🦉…")).toBe(true);
  });
});

describe("before anyone sets one off", () => {
  let doc: Document;
  let html: string;

  beforeAll(async () => {
    ({ doc, html } = await renderPage(Home));
  });

  test("the home page neither shows nor hints at an egg", () => {
    const body = text(doc.body);
    for (const line of [
      copy.delivery.onTime,
      copy.delivery.late,
      copy.hello.greeting,
      ...copy.journeys.story,
      copy.journeys.before.line,
      copy.journeys.after.line,
    ]) {
      expect(html).not.toContain(line);
    }
    expect(body).not.toMatch(/easter|egg|\bflap\b/i);
    expect(doc.querySelectorAll(".colophon p")).toHaveLength(2);

    // The names that answer to taps look and behave like any other name.
    for (const name of doc.querySelectorAll("#work h3, #projects h3")) {
      expect(name.querySelector("a, button")).toBeNull();
      expect(name.getAttribute("role")).toBeNull();
      expect(name.getAttribute("title")).toBeNull();
      expect(name.getAttribute("tabindex") ?? "-1").toBe("-1");
    }
  });

  test("the 404 page works as it is, with JavaScript off", async () => {
    const page = await renderPage(NotFound, "/hach");
    const nav = page.doc.querySelector("#way-home");
    expect(nav?.querySelectorAll("a")).toHaveLength(1);
    expect(nav?.querySelector("a")?.getAttribute("href")).toBe("/");
    expect(text(page.doc.body)).not.toContain("/hach");
  });

  test("the anchors 404 knows are the ones on the page, in order", () => {
    const real = [...doc.querySelectorAll("main > section, #projects h3")].map(
      (el) => ({
        id: el.id,
        label: text(el.tagName === "H3" ? el : el.querySelector("h2")),
      }),
    );
    expect(anchors.map(({ id, label }) => ({ id, label }))).toEqual(real);
  });
});

describe("robots.txt", () => {
  test("says hello in comments and leaves the directives alone", async () => {
    const body = await (await renderEndpoint(robots, "/robots.txt")).text();
    const lines = body.split("\n");
    expect(lines.some((line) => line.startsWith("# "))).toBe(true);
    expect(lines.filter((line) => line && !line.startsWith("#"))).toEqual([
      "User-agent: *",
      "Allow: /",
      "Sitemap: https://hishaam.dev/sitemap-index.xml",
    ]);
    expect(body).toMatch(/^[\x20-\x7e\n]*$/);
  });
});

describe("the selection colours", () => {
  const css = readFileSync(
    new URL("../src/styles/global.css", import.meta.url),
    "utf8",
  );
  const token = (name: string) => {
    const hex = css.match(new RegExp(`--${name}: #([0-9a-f]{6});`))![1];
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  };
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map((c) =>
      c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  test("leave the text at 4.5:1 or better", () => {
    const strength = TINT / 100;
    for (const name of ["bi-1", "bi-2", "bi-3"]) {
      const tint = token(name).map(
        (c, i) => c * strength + token("bg")[i] * (1 - strength),
      );
      const contrast =
        (luminance(tint) + 0.05) / (luminance(token("ink")) + 0.05);
      expect(contrast, name).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("the copy", () => {
  test("doesn't lean on em dashes", () => {
    expect(JSON.stringify(copy)).not.toContain("—");
  });

  test("claims nothing about Journeys but an hour and five minutes", () => {
    expect(copy.journeys.before.minutes).toBe(60);
    expect(copy.journeys.after.minutes).toBe(5);
    expect(copy.journeys.story.join(" ")).not.toMatch(/\d/);
  });
});
