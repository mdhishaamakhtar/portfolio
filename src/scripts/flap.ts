/**
 * Typing "flap", or tapping Stochastick three times: a few candlesticks rise from a rule on the page and a bird
 * hops over them, after Stochastick. It all happens in the empty space
 * above the rule, so nothing is covered, and it scrolls with the page.
 */
import { pickRule, planFlight, type Flight } from "../lib/eggs";
import { isStill, stage, wait } from "./stage";

const SVG = "http://www.w3.org/2000/svg";
const STILL = 2600;
/** A line of text keeps about this much air under it, which is room too. */
const AIR = 4;

const BIRD = `
  <path d="M8 15 L0.5 10.5 L1 14.5 L4 17.5 Z" fill="#7f5539"/>
  <path d="M4 16.5 C7 11.5 12 10.5 16 8.5 C17.5 5 21 3.2 24.2 4.4 C27 5.5 28 8 27.4 11 C26.4 17.5 20.5 22 14 21.3 C9.5 20.8 6.2 19.2 4 16.5 Z" fill="#7f5539"/>
  <path d="M27.2 7.4 L32 9.6 L27.3 11.4 Z" fill="#386641"/>
  <circle cx="23.6" cy="8.2" r="1.25" fill="#e3fcec"/>
  <path class="wing" d="M19 13.5 C17 6.5 12.5 1.5 6.5 0 C6.8 5.5 9 12.5 14 16.5 C16.5 18 19 16.5 19 13.5 Z" fill="#a97b5a"/>`;

/** The rules on the page, and the empty space above each. */
const rules = () =>
  [
    ...document.querySelectorAll<HTMLElement>(
      "main > section, .entries > * + *, .colophon",
    ),
  ].map((el) => {
    const box = el.getBoundingClientRect();
    return {
      y: box.top,
      left: box.left,
      width: box.width,
      room: parseFloat(getComputedStyle(el).marginTop) + AIR,
      preferred: el.id === "projects",
    };
  });

/** A candle: its body, and a wick from the rule to its full height. */
const drawCandle = ({
  x,
  width,
  height,
  rising,
}: Flight["candles"][number]) => {
  const colour = rising ? "var(--green)" : "var(--brown)";
  const candle = stage(
    `position: absolute; bottom: 0; left: ${x - width / 2}px; width: ${width}px; height: ${height}px; transform-origin: bottom;`,
  );
  candle.append(
    stage(
      `position: absolute; inset: 0 auto 0 calc(50% - 0.5px); width: 1px; background: ${colour};`,
    ),
    stage(
      `position: absolute; inset: 18% 0 22%; border-radius: 1px; background: ${colour};`,
    ),
  );
  return candle;
};

const drawBird = ({ bird }: Flight) => {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 32 24");
  svg.style.cssText = `display: block; width: ${bird.width}px; height: ${bird.height}px; overflow: visible;`;
  svg.innerHTML = BIRD;
  return svg;
};

/** `near` is how far down the window to fly, if someone tapped there. */
export async function play(near?: number) {
  const bar = document.querySelector(".contents")?.getBoundingClientRect();
  const rule = pickRule(rules(), bar?.bottom ?? 0, window.innerHeight, near);
  if (!rule) return;

  const flight = planFlight(rule.width, rule.room);
  const { bird, points } = flight;
  const root = stage(
    `position: absolute; top: ${rule.y + window.scrollY - rule.room}px; left: ${rule.left + window.scrollX}px; width: ${rule.width}px; height: ${rule.room}px; overflow: hidden; contain: strict;`,
  );
  const candles = flight.candles.map(drawCandle);

  // Three boxes, each with one job: along, up and down, and tilting.
  const along = stage(
    `position: absolute; bottom: 0; left: ${-bird.width / 2}px;`,
  );
  const upDown = stage("");
  const tilt = drawBird(flight);
  upDown.append(tilt);
  along.append(upDown);
  root.append(...candles, along);
  document.body.append(root);

  // The page may be laid out again under it, so it bows out early.
  const resized = new Promise<void>((resolve) =>
    window.addEventListener("resize", () => resolve(), { once: true }),
  );

  try {
    if (isStill()) {
      const { x, y } = points[3];
      along.style.transform = `translateX(${x}px)`;
      upDown.style.transform = `translateY(${-y}px)`;
      tilt.style.transform = "rotate(-8deg)";
      await Promise.race([wait(STILL), resized]);
      return;
    }

    const duration = Math.min(5200, 1800 + rule.width * 2.9);
    const delay = 650;
    const flying = { duration, delay, fill: "both" } as const;

    candles.forEach((candle, i) => {
      candle.animate(
        { transform: ["scaleY(0)", "scaleY(1)"] },
        {
          duration: 450,
          delay: i * 90,
          fill: "both",
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        },
      );
    });

    along.animate(
      {
        transform: [`translateX(0)`, `translateX(${rule.width}px)`],
      },
      flying,
    );
    along.animate(
      { opacity: [0, 1, 1, 0], offset: [0, 0.06, 0.94, 1] },
      flying,
    );
    // These two curves are exactly a parabola: slowing on the way up,
    // gathering speed on the way down.
    upDown.animate(
      points.map(({ x, y }, i) => ({
        offset: x / rule.width,
        transform: `translateY(${-y}px)`,
        easing:
          (points[i + 1]?.y ?? 0) > y
            ? "cubic-bezier(0.333, 0.667, 0.667, 1)"
            : "cubic-bezier(0.333, 0, 0.667, 0.333)",
      })),
      flying,
    );
    tilt.animate(
      points.map(({ x }, i) => ({
        offset: x / rule.width,
        transform: `rotate(${i % 2 ? -4 : 14}deg)`,
        easing: i % 2 ? "ease-in" : "cubic-bezier(0.1, 0.9, 0.3, 1)",
      })),
      flying,
    );
    // One beat of the wings for each hop: raised at the low point, thrown
    // down to climb, then held out until it is time to go again.
    const wing = tilt.querySelector<SVGElement>(".wing")!;
    wing.style.transformOrigin = "17px 14.5px";
    wing.animate(
      points.flatMap(({ x }, i) => {
        const from = x / rule.width;
        const next = points[i + 1];
        if (i % 2 || !next) {
          return [{ offset: from, transform: "rotate(-45deg)" }];
        }
        const climb = next.x / rule.width - from;
        return [
          { offset: from, transform: "rotate(5deg)", easing: "ease-in" },
          { offset: from + climb * 0.4, transform: "rotate(-110deg)" },
        ];
      }),
      flying,
    );

    await Promise.race([wait(delay + duration), resized]);
    await Promise.all(
      candles.map(
        (candle, i) =>
          candle.animate(
            { transform: ["scaleY(1)", "scaleY(0)"] },
            {
              duration: 300,
              delay: i * 60,
              fill: "both",
              easing: "ease-in",
            },
          ).finished,
      ),
    );
  } finally {
    root.remove();
  }
}
