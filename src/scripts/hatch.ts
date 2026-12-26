/**
 * A line that turns up after five minutes on the site, sent the way Hatch
 * sends email: it is given a time when someone arrives, the time is kept
 * where a reload or another page can't lose it, and it is delivered when
 * that time has passed, however the wait went. If the tab was in the
 * background then, it waits for them to come back.
 */
import { delivery } from "../data/eggs";
import { dueAt, isLate, SENT } from "../lib/hatch";
import { isStill, wait } from "./stage";

const KEY = "hatch";
const STAYS = 10_000;
const LINGERS = 3000;

/** Private windows and strict settings may refuse; then it's per page. */
const recall = () => {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const keep = (value: string) => {
  try {
    sessionStorage.setItem(KEY, value);
  } catch {
    // Nowhere to keep it, so this page remembers it alone.
  }
};

const deliver = async (late: boolean) => {
  // The page fades out under the line, as it does under the row of
  // sections at the top: solid mint, then a fading mask.
  const strip = document.createElement("div");
  strip.style.cssText =
    "position: fixed; inset: auto 0 var(--foot, 0px); z-index: 70; pointer-events: none; background: var(--bg);";
  const fade = document.createElement("div");
  fade.style.cssText =
    "position: absolute; inset: auto 0 100%; height: 1.5rem; background: var(--bg); mask-image: linear-gradient(transparent, #000);";

  const line = document.createElement("p");
  line.className = "serif";
  line.setAttribute("role", "status");
  line.style.cssText =
    "max-width: calc(76rem + 2 * var(--gutter)); margin-inline: auto; padding: 0.5rem var(--gutter) calc(1rem + env(safe-area-inset-bottom)); font-size: 1.0625rem; font-style: italic; line-height: 1.45; color: var(--quiet);";
  strip.append(fade, line);
  strip.style.opacity = "0";
  document.body.append(strip);

  // A screen reader has to have met the region before words arrive in it.
  await wait(150);
  const words = document.createElement("span");
  words.style.pointerEvents = "auto";
  const link = document.createElement("a");
  link.href = delivery.after.href;
  link.textContent = delivery.after.name;
  words.append(
    `${late ? delivery.late : delivery.onTime} `,
    link,
    delivery.after.rest,
  );
  line.append(words);
  strip.style.opacity = "1";
  if (!isStill()) {
    strip.animate({ opacity: [0, 1] }, { duration: 500, easing: "ease-out" });
  }

  let timer = 0;
  const leave = async () => {
    clearTimeout(timer);
    listening.abort();
    if (!isStill()) {
      await strip.animate(
        { opacity: [1, 0] },
        { duration: 500, fill: "forwards", easing: "ease-in" },
      ).finished;
    }
    strip.remove();
  };
  const leaveIn = (ms: number) => {
    clearTimeout(timer);
    timer = window.setTimeout(leave, ms);
  };

  // It stays for as long as someone is on it, or is looking elsewhere.
  const listening = new AbortController();
  const { signal } = listening;
  const hold = () => clearTimeout(timer);
  const release = () => {
    if (!words.matches(":hover, :focus-within")) leaveIn(LINGERS);
  };
  words.addEventListener("pointerenter", hold, { signal });
  words.addEventListener("focusin", hold, { signal });
  words.addEventListener("pointerleave", release, { signal });
  // Focus has not left yet when this is heard.
  words.addEventListener("focusout", () => setTimeout(release), { signal });
  link.addEventListener("click", () => leaveIn(0), { signal });
  document.addEventListener(
    "visibilitychange",
    () => (document.hidden ? hold() : leaveIn(STAYS)),
    { signal },
  );
  leaveIn(STAYS);
};

const due = dueAt(recall(), Date.now());

if (due !== undefined) {
  keep(String(due));
  let timer = 0;
  const watching = new AbortController();

  // The clock decides, and the timer only says when to look at it, so a
  // timer that a sleeping laptop or a background tab held up loses nothing.
  const check = () => {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = Date.now();
    if (now < due) {
      timer = window.setTimeout(check, due - now);
      return;
    }
    watching.abort();
    // Another page of the visit may have had it first.
    if (recall() === SENT) return;
    keep(SENT);
    deliver(isLate(due, now));
  };

  const { signal } = watching;
  document.addEventListener("visibilitychange", check, { signal });
  window.addEventListener("pageshow", check, { signal });
  check();
}
