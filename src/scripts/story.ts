/*
 * The story: moving along the line, and hearing every tap. The page is a
 * native sideways scroller, so swiping and the scrollbar work without any of
 * this. A tap anywhere on a chapter does the next thing in it; what that is
 * lives in `drawings.ts`.
 */
import { type Drawing, drawings, reduced, $, $$ } from "./drawings";
import { enter } from "./music";
import { isOn, setOn } from "./sound";

const track = $<HTMLElement>(".track");
const chapters = $$<HTMLElement>(".chapter");
const back = $<HTMLButtonElement>(".back");
const next = $<HTMLButtonElement>(".next");
const first = $<HTMLButtonElement>(".first");
const place = $<HTMLElement>(".place");
let current = -1;

const show = (chapter: Element) => {
  if (chapter.classList.contains("seen")) return;
  chapter.classList.add("seen");
  // However the drawing of it goes, it is there in the end.
  setTimeout(() => chapter.classList.add("arrived"), 1500);
};

const go = (index: number, instant = false) => {
  const to = Math.max(0, Math.min(chapters.length - 1, index));
  // Whatever was clicked here still has the focus, and an arrow key would
  // draw a box round it on the way out.
  if (to !== current && document.activeElement?.closest(".chapter")) {
    track.focus({ preventScroll: true });
  }
  // A long way is a cut to the page beside it, then one step: scrolling
  // through all of them would be a blur.
  if (current >= 0 && Math.abs(to - current) > 1) {
    const beside = to + Math.sign(current - to);
    track.scrollTo({ left: chapters[beside].offsetLeft, behavior: "instant" });
  }
  // It starts drawing as it sets off, so it's there by the time it arrives.
  show(chapters[to]);
  track.scrollTo({
    left: chapters[to].offsetLeft,
    behavior: instant || reduced.matches ? "instant" : "smooth",
  });
};

const arrive = (index: number) => {
  if (index === current) return;
  if (current >= 0) drawings[chapters[current].id].leave?.();
  current = index;
  enter(chapters[index].id);
  drawings[chapters[index].id].arrive?.();
  const last = index === chapters.length - 1;
  back.disabled = index === 0;
  // On the last page, Next already goes there.
  first.hidden = index === 0;
  // It keeps its place, so Back is always where it was a click ago.
  first.style.visibility = last ? "hidden" : "";
  const on = last
    ? "Back to the start"
    : `Next: ${chapters[index + 1].dataset.title}`;
  next.setAttribute("aria-label", on);
  $(".long", next).textContent = on;
  // A phone has no room for the name of the chapter.
  $(".short", next).textContent = last ? "Start" : "Next";
  place.textContent = index ? `${index} of ${chapters.length - 1}` : "";
  history.replaceState(null, "", index ? `#${chapters[index].id}` : "/story");
};

back.addEventListener("click", () => go(current - 1));
first.addEventListener("click", () => go(0));
next.addEventListener("click", () =>
  go(current === chapters.length - 1 ? 0 : current + 1),
);
window.addEventListener("resize", () => go(current, true));

const seen = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, intersectionRatio, target } of entries) {
      if (!isIntersecting) continue;
      show(target);
      if (intersectionRatio > 0.55) {
        arrive(chapters.indexOf(target as HTMLElement));
      }
    }
  },
  { root: track, threshold: [0.02, 0.6] },
);

const asked = chapters.findIndex((c) => `#${c.id}` === location.hash);
if (asked > 0) go(asked, true);
arrive(Math.max(0, asked));
for (const chapter of chapters) seen.observe(chapter);

/* The switch for the sound. */
{
  const button = $<HTMLButtonElement>(".sound");
  const show = () => {
    button.textContent = isOn() ? "Sound on" : "Sound off";
    button.setAttribute("aria-pressed", String(isOn()));
  };
  button.addEventListener("click", () => {
    setOn(!isOn());
    show();
  });
  show();
}

/* Tapping. */

/** A ring where it landed, so that every tap is seen to have counted. */
const rings = Array.from({ length: 5 }, () => {
  const ring = document.createElement("i");
  ring.className = "ring";
  document.body.append(ring);
  return ring;
});
let ringed = 0;
const ring = (x: number, y: number) => {
  const one = rings[ringed++ % rings.length];
  one.style.left = `${x}px`;
  one.style.top = `${y}px`;
  one.getAnimations().forEach((animation) => animation.cancel());
  one.animate(
    reduced.matches
      ? { opacity: [0.7, 0] }
      : {
          opacity: [0.9, 0],
          transform: ["scale(0.25)", "scale(1)"],
        },
    { duration: 550, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" },
  );
};

const tap = (at?: { x: number; y: number }) => {
  if (at) ring(at.x, at.y);
  drawings[chapters[current].id].tap?.();
};

/** Links and buttons keep their own presses. */
const spoken = (target: EventTarget | null) =>
  Boolean((target as Element).closest("a, button:not(.play)"));

for (const chapter of chapters) {
  const drawing = drawings[chapter.id];
  // Every finger is followed by itself, so that two thumbs can drum.
  const down = new Map<
    number,
    { x: number; y: number; far: boolean; held: Drawing["draw"] }
  >();
  const held = (target: EventTarget | null) =>
    !drawing.within || (target as Element).closest(drawing.within)
      ? drawing.draw
      : undefined;
  let last = -Infinity;
  const land = (e: PointerEvent | MouseEvent) => {
    last = performance.now();
    tap({ x: e.clientX, y: e.clientY });
  };

  chapter.addEventListener("pointerdown", (e) => {
    if (e.button || spoken(e.target)) return;
    const reading = (e.target as Element).closest(".words p, .title");
    // A drawing that can be moved by hand, if that is where the hand is.
    const draw = held(e.target);
    if (e.pointerType === "mouse" && !draw && !reading) {
      // A mouse has already decided. There's nothing to wait for.
      land(e);
      return;
    }
    down.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      far: false,
      held: draw,
    });
    if (draw) chapter.setPointerCapture(e.pointerId);
  });
  chapter.addEventListener("pointermove", (e) => {
    const from = down.get(e.pointerId);
    if (!from) return;
    // A thumb slides a little as it taps.
    const draw = from.held;
    const slip = draw ? 9 : 14;
    if (
      !from.far &&
      Math.hypot(e.clientX - from.x, e.clientY - from.y) > slip
    ) {
      from.far = true;
      draw?.begin(e);
    }
    if (from.far) draw?.move(e);
  });
  chapter.addEventListener("pointerup", (e) => {
    const from = down.get(e.pointerId);
    down.delete(e.pointerId);
    if (!from) return;
    if (from.far) {
      last = performance.now();
      from.held?.end();
      // Some words were selected, and that is all that was meant.
    } else if (getSelection()?.isCollapsed !== false) land(e);
  });
  chapter.addEventListener("pointercancel", (e) => {
    // It turned into a swipe, on to another chapter.
    const from = down.get(e.pointerId);
    if (from?.far) from.held?.end();
    down.delete(e.pointerId);
  });
  // From a keyboard, or whatever is reading the page aloud.
  chapter.addEventListener("click", (e) => {
    if (spoken(e.target)) return;
    if (e.detail && performance.now() - last < 800) return;
    if (e.detail && getSelection()?.isCollapsed === false) return;
    tap();
  });
  // Pressing takes no focus, or the next arrow key would draw a box round
  // whatever was pressed. A second quick press doesn't pick out a word.
  chapter.addEventListener("mousedown", (e) => {
    const words = (e.target as Element).closest(".words");
    if (!words || e.detail > 1) e.preventDefault();
  });
}
for (const button of $$(
  ".top button, .moves button, .which-guitar button, [data-pick], [data-turn]",
)) {
  button.addEventListener("mousedown", (e) => e.preventDefault());
}

window.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  if (event.key === "Home") {
    event.preventDefault();
    go(0);
    return;
  }
  // Wherever the focus is, unless it's on something with a use for it.
  const idle = !(event.target as Element).closest("a, button");
  if (idle && (event.key === " " || event.key === "Enter")) {
    event.preventDefault();
    if (!event.repeat) tap();
    return;
  }
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  go(current + step);
});
