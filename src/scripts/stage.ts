/** What the eggs that draw on the page have in common. */

export const isStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/** An element that screen readers skip and clicks fall through. */
export const stage = (css: string) => {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `pointer-events: none; ${css}`;
  return el;
};

/** A sheet of the page's own mint over the window, with `content` on it. */
export const openSheet = (content: HTMLElement) => {
  const root = stage(
    "position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; overflow: hidden; contain: strict;",
  );
  const mint = stage(
    "position: absolute; inset: 0; background: var(--bg); opacity: 0.97;",
  );
  root.append(mint, content);
  document.body.append(root);
  if (!isStill()) {
    mint.animate({ opacity: [0, 0.97] }, { duration: 350, easing: "ease-out" });
  }
  return root;
};

/** A press this soon is the last of the taps that opened the sheet. */
const GRACE = 900;

/**
 * Leaves the sheet up for a while, then takes it away. The page is the
 * reader's, so scrolling, pressing or Escape takes it away at once.
 */
export const closeSheet = async (root: HTMLElement, after: number) => {
  const listening = new AbortController();
  const opened = performance.now();
  const interrupted = new Promise<void>((resolve) => {
    for (const type of ["wheel", "touchmove", "pointerdown", "keydown"]) {
      window.addEventListener(
        type,
        (event) => {
          if (performance.now() - opened < GRACE) return;
          if (event instanceof KeyboardEvent && event.key !== "Escape") return;
          resolve();
        },
        { passive: true, signal: listening.signal },
      );
    }
  });
  await Promise.race([wait(after), interrupted]);
  listening.abort();
  if (!isStill()) {
    await root.animate(
      { opacity: [1, 0] },
      { duration: 500, fill: "forwards", easing: "ease-in-out" },
    ).finished;
  }
  root.remove();
};
