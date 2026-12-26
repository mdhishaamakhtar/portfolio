/**
 * Typing "harf", or tapping حرف three times: ح, ر and ف arrive from the
 * right, slide together and join into the word. The word is set as one word
 * and not as three letters pushed together, so its letters take the shapes
 * they have when joined.
 */
import { closeSheet, isStill, openSheet, stage } from "./stage";

const WORD = "حرف";
const JOINED = 1640;
const HOLD = 1600;

const middle = (box: DOMRect) => box.left + box.width / 2;

export async function play() {
  // Everything is set in one place, on one baseline, and moved from there.
  const type = stage(
    "position: relative; font-size: min(29vw, 15rem); line-height: 2; white-space: nowrap; color: var(--brown);",
  );
  type.lang = "ur";
  type.dir = "rtl";

  const word = document.createElement("span");
  word.textContent = WORD;
  word.style.display = "inline-block";
  type.append(word);

  const root = openSheet(type);
  if (isStill()) return closeSheet(root, HOLD + 700);

  // Where each letter ends up in the finished word.
  const text = word.firstChild as Text;
  const letters = [...WORD].map((letter, i) => {
    const range = document.createRange();
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const el = document.createElement("span");
    el.textContent = letter;
    el.style.cssText = "position: absolute; top: 0; right: 0;";
    type.append(el);
    const home =
      middle(range.getBoundingClientRect()) -
      middle(el.getBoundingClientRect());
    return { el, home };
  });

  const size = parseFloat(getComputedStyle(type).fontSize);
  const spread = Math.min(size * 0.5, window.innerWidth * 0.1);
  const show = { fill: "both", easing: "ease-out" } as const;

  letters.forEach(({ el, home }, i) => {
    // ح waits on the right, ر in the middle, ف on the left.
    const apart = home + (1 - i) * spread;
    el.animate(
      { opacity: [0, 1] },
      { duration: 300, delay: 150 + i * 160, ...show },
    );
    el.animate(
      { transform: [`translateX(${apart}px)`, `translateX(${home}px)`] },
      {
        duration: 650,
        delay: 950,
        fill: "both",
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
      },
    );
    // They leave just after the word has come in under them.
    el.animate(
      { opacity: [1, 0] },
      { duration: 180, delay: 1540, fill: "forwards", easing: "ease-in" },
    );
  });
  word.animate({ opacity: [0, 1] }, { duration: 180, delay: 1460, ...show });

  await closeSheet(root, JOINED + HOLD);
}
