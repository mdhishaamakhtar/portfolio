/**
 * The thinking behind the Easter eggs, kept apart from the drawing so it
 * can be tested. DESIGN.md says what each one is and how it is set off.
 */

/**
 * How much of a stripe's colour goes into a selection, in percent. Enough
 * to tell purple from grey; a test keeps the text on it at 4.5:1 or better.
 */
export const TINT = 36;

/** Letters typed further apart than this don't make a word. */
const PAUSE = 2000;

/**
 * Watches keys go by and answers with a word when one has just been typed.
 * `at` is when the key was pressed, in milliseconds.
 */
export const typedWords = <Word extends string>(words: readonly Word[]) => {
  const longest = Math.max(...words.map((word) => word.length));
  let typed = "";
  let last = -Infinity;

  return (key: string, at: number): Word | undefined => {
    // Shift, arrows and the like have names longer than a letter.
    if (key.length !== 1) return undefined;
    if (at - last > PAUSE) typed = "";
    last = at;
    typed = (typed + key.toLowerCase()).slice(-longest);
    const word = words.find((candidate) => typed.endsWith(candidate));
    if (word) typed = "";
    return word;
  };
};

export interface Tap {
  x: number;
  y: number;
  /** When, in milliseconds. */
  at: number;
}

/** A finger drifts this far, in pixels, without meaning to move. */
const DRIFT = 10;
/** Quick taps land about this close together. */
const REACH = 28;
/** Held longer than this, a touch is selecting text and not tapping. */
const HELD = 350;
/** The longest wait between one tap and the next. */
const BETWEEN = 450;

const apart = (a: Tap, b: Tap) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Counts quick taps in one place, by finger or mouse. `up` answers true on
 * the third. Anything else a finger does (moving, holding, scrolling)
 * starts the count again.
 */
export const tripleTaps = () => {
  let pressed: Tap | undefined;
  let last: Tap | undefined;
  let count = 0;

  const cancel = () => {
    pressed = last = undefined;
    count = 0;
  };

  return {
    cancel,
    down(tap: Tap) {
      if (last && (tap.at - last.at > BETWEEN || apart(tap, last) > REACH)) {
        cancel();
      }
      pressed = tap;
    },
    up(tap: Tap) {
      if (!pressed) return false;
      if (tap.at - pressed.at > HELD || apart(tap, pressed) > DRIFT) {
        cancel();
        return false;
      }
      pressed = undefined;
      last = tap;
      count += 1;
      if (count < 3) return false;
      cancel();
      return true;
    },
  };
};

export interface Rule {
  /** Distance from the top of the window, in pixels. */
  y: number;
  /** The empty space above it, in pixels. */
  room: number;
  /** The rule above Projects, where the bird would rather be. */
  preferred: boolean;
}

/**
 * The rule to fly along, out of those in view with the space above them.
 * Next to `near` if it is given. Otherwise the one above Projects, or
 * failing that the one nearest the middle of the window.
 */
export const pickRule = <T extends Rule>(
  rules: readonly T[],
  top: number,
  bottom: number,
  near?: number,
): T | undefined => {
  const from = near ?? (top + bottom) / 2;
  const inView = rules
    .filter(({ y, room }) => y - room >= top && y <= bottom)
    .sort((a, b) => Math.abs(a.y - from) - Math.abs(b.y - from));
  const favourite = inView.find((rule) => rule.preferred);
  return near === undefined && favourite ? favourite : inView[0];
};

export interface Flight {
  bird: { width: number; height: number };
  /** `x` is a candle's middle; `height` is measured up from the rule. */
  candles: { x: number; width: number; height: number; rising: boolean }[];
  /** The path of the bird's underside: a low point, a high one, and so on. */
  points: { x: number; y: number }[];
}

/** How tall each candle is, as a share of the tallest there is room for. */
const HEIGHTS = [0.55, 0.9, 0.5, 1, 0.65, 0.85];

const clamp = (min: number, value: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Lays out a few candles along a rule and a path that hops over each one,
 * all within the empty space above the rule.
 */
export const planFlight = (width: number, height: number): Flight => {
  const count = clamp(3, Math.round(width / 170), HEIGHTS.length);
  const birdHeight = clamp(13, height * 0.27, 26);
  const candleWidth = clamp(5, height * 0.1, 9);
  const clearance = height * 0.09;
  const tallest = height - birdHeight - clearance;

  const candles = HEIGHTS.slice(0, count).map((share, i) => ({
    x: (width * (i + 0.75)) / (count + 0.5),
    width: candleWidth,
    height: tallest * share,
    // Up, down, up, up, down, up: a chart having a decent day.
    rising: i % 3 !== 1,
  }));

  const points: Flight["points"] = [{ x: 0, y: tallest * 0.45 }];
  candles.forEach((candle, i) => {
    points.push({ x: candle.x, y: candle.height + clearance });
    const next = candles[i + 1];
    points.push(
      next
        ? {
            x: (candle.x + next.x) / 2,
            y: Math.min(candle.height, next.height) * 0.7,
          }
        : { x: width, y: tallest * 0.45 },
    );
  });

  return {
    bird: { width: (birdHeight * 4) / 3, height: birdHeight },
    candles,
    points,
  };
};

/** How far the bird's underside is above the rule at `x`. */
export const altitudeAt = ({ points }: Flight, x: number) => {
  const next = points.findIndex((point) => point.x >= x);
  if (next === 0) return points[0].y;
  if (next < 0) return points[points.length - 1].y;
  const [from, to] = [points[next - 1], points[next]];
  // Either way it is falling away from the higher of the two, as anything
  // thrown does: slowly at first, then faster.
  const [high, low] = from.y > to.y ? [from, to] : [to, from];
  const t = (x - high.x) / (low.x - high.x);
  return high.y - (high.y - low.y) * t * t;
};
