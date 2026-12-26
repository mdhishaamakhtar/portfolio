/** The frame loop behind every drawing in the story. */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { runner } from "../src/lib/frames";

let queue: FrameRequestCallback[] = [];
const tick = (now: number) => {
  const due = queue;
  queue = [];
  for (const callback of due) callback(now);
};

beforeEach(() => {
  queue = [];
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) =>
    queue.push(cb),
  );
  vi.spyOn(performance, "now").mockReturnValue(1000);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("runner", () => {
  // A browser stamps a frame with when it began, which can be before the
  // click that asked for it. The skipping stone went to a negative place,
  // threw, and never moved again.
  test("never goes back in time, even if a frame began before it was asked for", () => {
    const steps: number[] = [];
    runner((dt) => steps.push(dt) < 3, 1)();
    tick(992);
    tick(1008);
    tick(1024);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(0);
  });

  test("can be started again after a drawing fails", () => {
    let fail = true;
    let drawn = 0;
    const run = runner(() => {
      if (fail) throw new Error("bad drawing");
      drawn += 1;
      return false;
    });
    run();
    expect(() => tick(1016)).toThrow("bad drawing");
    fail = false;
    run();
    tick(1032);
    expect(drawn).toBe(1);
  });

  test("runs one loop however often it is started", () => {
    const run = runner(() => false);
    run();
    run();
    expect(queue).toHaveLength(1);
  });
});
