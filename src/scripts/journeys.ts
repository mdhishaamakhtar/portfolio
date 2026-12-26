/**
 * Tapping Groww three times: the Journeys window going from an hour to five
 * minutes, as a row of sixty minutes that all but empties. It tells the
 * story journeys.flush() tells in the console, for people without one.
 */
import { journeys } from "../data/eggs";
import { closeSheet, isStill, openSheet, stage, wait } from "./stage";

const { before, after } = journeys;
const TURN = 1900;
const HOLD = 3600;

const line = (text: string) => {
  const p = document.createElement("p");
  p.className = "serif";
  p.textContent = text;
  p.style.cssText =
    "font-size: clamp(1.375rem, 1.15rem + 1vw, 1.75rem); line-height: 1.35; text-wrap: balance;";
  return p;
};

/** Says it aloud too, once, without interrupting anything. */
const announce = async () => {
  const status = document.createElement("div");
  status.setAttribute("role", "status");
  status.style.cssText =
    "position: fixed; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; pointer-events: none;";
  document.body.append(status);
  // A screen reader has to have met the region before words arrive in it.
  await wait(150);
  status.textContent = `${before.line} ${after.line}`;
  return status;
};

export async function play() {
  const content = stage(
    "position: relative; display: grid; gap: 1.5rem; width: min(100vw - 3rem, 34rem);",
  );
  const minutes = stage(
    "display: flex; justify-content: space-between; height: 2.5rem;",
  );
  const ticks = Array.from({ length: before.minutes }, (_, minute) => {
    const kept = minute < after.minutes;
    const tick = stage(
      `width: 2px; background: var(${kept ? "--green" : "--brown"}); opacity: ${kept ? 1 : 0.2};`,
    );
    minutes.append(tick);
    return tick;
  });
  const then = line(before.line);
  const now = line(after.line);
  content.append(then, minutes, now);

  const root = openSheet(content);
  const announced = announce();

  if (!isStill()) {
    const show = { fill: "backwards", easing: "ease-out" } as const;
    then.animate({ opacity: [0, 1] }, { duration: 350, delay: 150, ...show });
    ticks.forEach((tick, minute) => {
      // They fill up like a clock, wait, and empty from the far end until
      // five minutes are left.
      const start = 300 + minute * 10;
      const leave = TURN + (before.minutes - minute) * 12;
      const duration = leave + 300 - start;
      tick.animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: 200 / duration },
          { opacity: 1, offset: (leave - start) / duration },
          { opacity: minute < after.minutes ? 1 : 0.2 },
        ],
        { duration, delay: start, fill: "backwards" },
      );
    });
    now.animate(
      { opacity: [0, 1] },
      { duration: 400, delay: TURN + 750, ...show },
    );
  }

  await closeSheet(root, TURN + 750 + HOLD);
  (await announced).remove();
}
