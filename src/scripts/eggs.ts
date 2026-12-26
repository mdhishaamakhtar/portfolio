/**
 * Listens for the Easter eggs on the home page. Nothing here draws or moves
 * anything until a visitor sets one off, and the ones that draw are only
 * fetched then. Each has a way in for a keyboard or a mouse and one for a
 * finger. DESIGN.md lists them.
 */
import { GROWW, PERSON } from "../consts";
import { hello, journeys } from "../data/eggs";
import { TINT, tripleTaps, typedWords } from "../lib/eggs";

const eggs = {
  harf: () => import("./harf"),
  flap: () => import("./flap"),
  journeys: () => import("./journeys"),
};
let playing = false;

/** Plays one at a time. `near` is how far down the window it was asked for. */
const play = async (name: keyof typeof eggs, near?: number) => {
  if (playing) return;
  playing = true;
  try {
    await (await eggs[name]()).play(near);
  } catch {
    // The connection dropped before the egg arrived. Nobody was promised one.
  } finally {
    playing = false;
  }
};

/* Typing a word: "harf" or "flap". */

const press = typedWords(["harf", "flap"]);

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches("input, textarea, select"));

window.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.repeat || event.isComposing || isTyping(event.target)) return;
  const word = press(event.key, event.timeStamp);
  if (word) play(word);
});

/*
 * Tapping a name three times. The listeners are on the window and only
 * watch, so the names stay plain text: nothing to focus, no pointer cursor,
 * no flash on tap, and scrolling and selecting work as they always did.
 */

const names = (
  [
    ["harf", document.querySelector(".job .urdu")],
    ["flap", document.querySelector("#stochastick")],
    [
      "journeys",
      [...document.querySelectorAll(".job h3")].find(
        (name) => name.textContent?.trim() === GROWW.name,
      ),
    ],
  ] as const
).flatMap(([egg, el]) =>
  el instanceof HTMLElement ? [{ egg, el, taps: tripleTaps() }] : [],
);

/** A fingertip is wider than a short word, so near enough will do. */
const NEAR = 10;

const isOn = (el: HTMLElement, { clientX: x, clientY: y }: PointerEvent) => {
  // The words themselves, and not the empty rest of a heading's line.
  const words = document.createRange();
  words.selectNodeContents(el);
  const box = words.getBoundingClientRect();
  return (
    x >= box.left - NEAR &&
    x <= box.right + NEAR &&
    y >= box.top - NEAR &&
    y <= box.bottom + NEAR
  );
};

for (const { el } of names) {
  // Quick taps here shouldn't zoom the page. Panning and pinching still do.
  (el.closest("h3") ?? el).style.touchAction = "manipulation";
}

window.addEventListener("pointerdown", (event) => {
  const onLink =
    event.target instanceof Element && event.target.closest("a, button");
  for (const { el, taps } of names) {
    if (event.isPrimary && !event.button && !onLink && isOn(el, event)) {
      taps.down({ x: event.clientX, y: event.clientY, at: event.timeStamp });
    } else {
      taps.cancel();
    }
  }
});

window.addEventListener("pointerup", (event) => {
  const tap = { x: event.clientX, y: event.clientY, at: event.timeStamp };
  for (const { egg, taps } of names) {
    if (taps.up(tap)) play(egg, event.clientY);
  }
});

// The browser has taken the touch to scroll, or to select.
window.addEventListener("pointercancel", () => {
  for (const { taps } of names) taps.cancel();
});

/*
 * Selecting text: each selection takes the next stripe of the bi flag. The
 * colour moves on as a selection starts, before it is drawn, and only if
 * the last one was seen, so clicking about doesn't skip any. Not every
 * phone says when a long press starts one, so there it moves on as soon as
 * the selection exists.
 */

const stripes = ["--bi-1", "--bi-2", "--bi-3"];
let stripe = -1;
let ready = false;
let selected = false;

const nextStripe = () => {
  stripe = (stripe + 1) % stripes.length;
  document.documentElement.style.setProperty(
    "--selection",
    `color-mix(in oklab, var(${stripes[stripe]}) ${TINT}%, transparent)`,
  );
};

document.addEventListener("selectstart", () => {
  if (ready) return;
  nextStripe();
  ready = true;
});

document.addEventListener("selectionchange", () => {
  const some = !(document.getSelection()?.isCollapsed ?? true);
  if (some) {
    if (!selected && !ready) nextStripe();
    ready = false;
  }
  selected = some;
});

/* The console: a hello, and the story of the Journeys window. */

const heading = "font: italic 600 1.5rem Georgia, serif; color: #7f5539";

console.log(
  `%c${hello.greeting}%c\n\n${hello.body}\n${PERSON.email}\n\n${hello.more}`,
  heading,
  "",
);

const bar = ({ label, minutes }: { label: string; minutes: number }) =>
  `${label}  ${"█".repeat(minutes)}`;

Object.assign(window, {
  journeys: {
    flush() {
      console.log(
        [
          ...journeys.story,
          `${bar(journeys.before)}\n${bar(journeys.after)}`,
          journeys.key,
        ].join("\n\n"),
      );
      return journeys.result;
    },
  },
});
