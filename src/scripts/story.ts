/*
 * The story: moving along the line, and what each drawing does when it is
 * touched. The page is a native sideways scroller, so swiping and the
 * scrollbar work without any of this. Drawings only run while they are
 * moving; a chapter at rest costs nothing.
 */
import { bricks, guitars } from "../data/story";
import { BEATS, notes, STEPS, strokeAt, whereIs } from "../lib/chords";
import { runner } from "../lib/frames";
import { FENDER, type Neck, PRS, string, YAMAHA } from "../lib/guitar";
import {
  along,
  BASE,
  BIRCHES,
  birch,
  HEIGHT,
  LANDINGS,
  LANES,
  LEAVES,
  leaf,
  ribbon,
  scene,
  STOPS,
  voice,
  WIDTH,
} from "../lib/line";
import { GROWN } from "../lib/score";
import { beat as beatOf, enter, grow, home, touch } from "./music";
import {
  clap,
  type Guitar,
  inHand,
  isOn,
  leaves,
  type Note,
  pickUp,
  pluck,
  rustle,
  setOn,
} from "./sound";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const $ = <T extends Element>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)!;
const $$ = <T extends Element>(
  selector: string,
  root: ParentNode = document,
) => [...root.querySelectorAll<T>(selector)];

/* Moving along the line. */
const track = $<HTMLElement>(".track");
const chapters = $$<HTMLElement>(".chapter");
const back = $<HTMLButtonElement>(".back");
const next = $<HTMLButtonElement>(".next");
const first = $<HTMLButtonElement>(".first");
const place = $<HTMLElement>(".place");
let current = -1;

const leaving: (() => void)[] = [];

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
  track.scrollTo({
    left: chapters[to].offsetLeft,
    behavior: instant || reduced.matches ? "instant" : "smooth",
  });
};

const arrive = (index: number) => {
  if (index === current) return;
  if (current >= 0) {
    for (const leave of leaving) leave();
  }
  current = index;
  enter(chapters[index].id);
  touch(index % 6, 0.08);
  // So the first tap on it can be heard at once.
  if (chapters[index].id === "guitar") pickUp(guitars[0].id);
  const last = index === chapters.length - 1;
  back.disabled = index === 0;
  // On the last page, Next already goes there.
  first.hidden = index === 0 || last;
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

// A press does what it does, and that is all. If it took the focus too, the
// next arrow key would draw a box round whatever was pressed, or drive the
// car instead of turning the page. The Tab key still reaches everything.
document.addEventListener("mousedown", (event) => {
  if ((event.target as Element).closest("button, [role=slider], .play")) {
    event.preventDefault();
  }
});

back.addEventListener("click", () => go(current - 1));
first.addEventListener("click", () => go(0));
next.addEventListener("click", () =>
  go(current === chapters.length - 1 ? 0 : current + 1),
);
window.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  if (
    event.key === "Home" &&
    !(event.target as Element).matches("[role=slider]")
  ) {
    event.preventDefault();
    go(0);
    return;
  }
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  // On a dial, the arrows turn the dial.
  if (!step || (event.target as Element).matches("[role=slider]")) return;
  event.preventDefault();
  go(current + step);
});
window.addEventListener("resize", () => go(current, true));

const seen = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, intersectionRatio, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("seen");
      if (intersectionRatio > 0.55) {
        arrive(chapters.indexOf(target as HTMLElement));
      }
    }
  },
  { root: track, threshold: [0.2, 0.6] },
);
for (const chapter of chapters) seen.observe(chapter);

const asked = chapters.findIndex((c) => `#${c.id}` === location.hash);
if (asked > 0) go(asked, true);
chapters[Math.max(0, asked)].classList.add("seen");
arrive(Math.max(0, asked));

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

/* The drawings. */
const stage = (id: string) => $<HTMLElement>(`#${id} .stage`);
const say = (id: string, words: string, href?: string) => {
  const said = $(`#${id} .said`);
  if (said.textContent !== words) said.textContent = words;
  const more = document.querySelector<HTMLAnchorElement>(`#${id} .more`);
  if (!more) return;
  more.hidden = !href;
  if (href) more.href = href;
};
/** What was picked, and a line about it. */
const tell = (id: string, button: HTMLElement) => {
  $(`#${id} .which`).textContent = button.textContent!.trim();
  say(id, button.dataset.line!, button.dataset.href);
};
/**
 * A tap, or a key, on a drawing: a press that went nowhere. One is always
 * enough to make something happen; dragging is there for those who want it.
 */
const onTap = (
  el: HTMLElement,
  then: (event: MouseEvent) => void,
  // A thumb slides a little as it taps. Where there is also something to
  // drag, less of that can be let go.
  slip = 24,
) => {
  let from: [number, number] = [0, 0];
  el.addEventListener("pointerdown", (e) => (from = [e.clientX, e.clientY]));
  el.addEventListener("click", (e) => {
    const gone = Math.hypot(e.clientX - from[0], e.clientY - from[1]);
    if (e.detail === 0 || gone < slip) then(e);
  });
};
/** Which of a row (or a column) of places a tap fell nearest to. */
const nearest = (places: number[], to: number) =>
  places.reduce(
    (best, place, i) =>
      Math.abs(place - to) < Math.abs(places[best] - to) ? i : best,
    0,
  );
/** One of a set of buttons is down at a time. */
const choose = (
  buttons: HTMLButtonElement[],
  then: (index: number, button: HTMLButtonElement) => void,
) => {
  const pick = (index: number) => {
    buttons.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === index)),
    );
    then(index, buttons[index]);
  };
  buttons.forEach((b, i) => b.addEventListener("click", () => pick(i)));
  return pick;
};
/** Something dragged from one side to the other, by hand or by arrow key. */
const slide = (id: string, then: (value: number) => string) => {
  const el = $<HTMLElement>(`#${id} [role=slider]`);
  let value = 0;
  const set = (to: number) => {
    value = Math.max(0, Math.min(1, to));
    el.setAttribute("aria-valuenow", String(Math.round(value * 100)));
    el.setAttribute("aria-valuetext", then(value));
  };
  let pressed = 0;
  el.addEventListener("pointerdown", (e) => {
    el.setPointerCapture(e.pointerId);
    pressed = e.clientX;
  });
  el.addEventListener("pointermove", (e) => {
    // Until it has really moved, it may still turn out to be a tap.
    if (!e.buttons || Math.abs(e.clientX - pressed) < 9) return;
    pressed = -Infinity;
    set((at(e, el).x - 0.05) / 0.9);
  });
  // A tap goes the whole way, and the next one comes back.
  const there = () => set(value > 0.5 ? 0 : 1);
  onTap(el, there, 9);
  el.addEventListener("keydown", (e) => {
    const by = {
      ArrowRight: 0.05,
      ArrowUp: 0.05,
      ArrowLeft: -0.05,
      ArrowDown: -0.05,
    }[e.key];
    if (by) set(value + by);
    else if (e.key === "Home") set(0);
    else if (e.key === "End") set(1);
    else if (e.key === "Enter" || e.key === " ") there();
    else return;
    e.preventDefault();
  });
};
/**
 * Where a pointer is, in the drawing's own 800 by 320 space. What is
 * pressed reaches the edges of the window; the drawing may not.
 */
const at = (event: MouseEvent, el: Element) => {
  const box = el.closest(".stage")!.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) / box.width,
    y: ((event.clientY - box.top) / box.height) * HEIGHT,
  };
};

/* The start: the bridge lights up. */
{
  const el = stage("start");
  const button = $<HTMLButtonElement>(".play", el);
  button.addEventListener("click", () => {
    const lit = el.classList.toggle("lit");
    button.setAttribute("aria-pressed", String(lit));
    // The notes climb the bridge and come down, as the lights do.
    for (const n of lit ? [0, 2, 3, 4] : [2]) touch(n);
  });
}

/* Calcutta: the drive home from school. */
{
  const el = stage("calcutta");
  const play = $<HTMLElement>(".play", el);
  const car = $<SVGGElement>(".car", el);
  const [START, LENGTH] = [220, 360];
  let turned = 0;
  let x = START;
  let want = START;
  let home = false;
  const place = (bounce = 0) => {
    car.setAttribute("transform", `translate(${x} ${BASE - bounce})`);
    car.style.setProperty("--turn", `${(x / 12) * 57.3}deg`);
  };
  place();
  const run = runner((dt, time) => {
    const gone = (want - x) * (reduced.matches ? 1 : Math.min(1, dt * 5));
    x += gone;
    const still = Math.abs(want - x) < 0.5;
    if (still) x = want;
    place(still || reduced.matches ? 0 : Math.abs(Math.sin(time * 26)) * 1.6);
    el.classList.toggle("driving", !still);
    // A note to every turn of the wheels.
    turned += Math.abs(gone);
    if (turned > 118) {
      turned = 0;
      touch(Math.round((x - START) / 90), 0.08);
    }
    const there = x > START + LENGTH * 0.97;
    if (there !== home) {
      home = there;
      el.classList.toggle("home", home);
      if (home) {
        for (const n of [2, 3, 5]) touch(n);
      }
    }
    return !still;
  }, 1);
  slide("calcutta", (value) => {
    want = START + value * LENGTH;
    run();
    const words =
      value > 0.97
        ? "Home. My mother’s songs are on."
        : value > 0.03
          ? "The radio’s on."
          : "School’s out.";
    say("calcutta", words);
    return words;
  });
  play.addEventListener("pointerdown", (e) => {
    if (Math.abs(at(e, play).x * WIDTH - x) > 75) return;
    // Beep beep.
    touch(4);
    touch(4);
  });
}

/* Loud: a quiet line, and then it isn't. */
{
  const el = stage("loud");
  const paths = $$<SVGPathElement>(".wave", el);
  const energy = new Float32Array(241).fill(0.03);
  const draw = (time: number) =>
    paths.forEach((path, i) => {
      const echo = energy.map((e) => e * (1 - i * 0.22));
      path.setAttribute("d", voice(echo, time - i * 0.11));
    });
  let age = 9;
  const run = runner((dt, time) => {
    age += dt;
    for (let i = 0; i < energy.length; i++) {
      // It breaks in the middle and runs out to both sides.
      const reached = age * 2.4 - Math.abs(i / 240 - 0.5);
      const want = reached > 0 ? 1.45 * Math.exp(-age * 0.75) : 0;
      energy[i] += (Math.max(0.03, want) - energy[i]) * Math.min(1, dt * 16);
    }
    draw(time);
    return age < 6;
  }, 1);
  $(".play", el).addEventListener("click", () => {
    say("loud", "Oh my god.");
    grow(GROWN.loud);
    home();
    if (reduced.matches) {
      energy.fill(0.9);
      draw(1);
      return;
    }
    age = 0;
    navigator.vibrate?.(40);
    run();
  });
}

/* The words: birches that bend when brushed, and swing back. */
{
  const el = stage("words");
  const trees = $$(".birch", el).map((g, i) => ({
    tree: BIRCHES[i],
    trunk: $$(".trunk", g),
    twigs: $(".twigs", g),
    bark: $(".bark", g),
    push: 0,
    speed: 0,
  }));
  const run = runner((dt) => {
    let moving = false;
    for (const t of trees) {
      if (!t.push && !t.speed) continue;
      t.speed += (-t.push * 38 - t.speed * 2.6) * dt;
      t.push += t.speed * dt;
      const limit = t.tree.h * 0.8;
      if (Math.abs(t.push) > limit) {
        t.push = Math.sign(t.push) * limit;
        t.speed *= -0.2;
      }
      if (Math.abs(t.push) < 0.2 && Math.abs(t.speed) < 1) {
        t.push = t.speed = 0;
      } else moving = true;
      const { trunk, twigs, bark } = birch(t.tree, t.push);
      for (const path of t.trunk) path.setAttribute("d", trunk);
      t.twigs.setAttribute("d", twigs);
      t.bark.setAttribute("d", bark);
    }
    return moving;
  });
  const play = $<HTMLElement>(".play", el);
  let stirred = 0;
  // Each tree has its own note, and only sounds as it is passed.
  let brushed = -1;
  const shiver = (x: number) => {
    const near = trees.findIndex((t) => Math.abs(t.tree.x - x) < 32);
    if (near >= 0 && near !== brushed) touch(near, 0.1);
    brushed = near;
  };
  const push = (x: number, by: number) => {
    const force = Math.min(1, Math.abs(by) / 260);
    // The leaves stir, though not on every twitch of the hand.
    if (performance.now() - stirred > 260) {
      stirred = performance.now();
      leaves(0.3 + force * 0.6);
    }
    if (Math.abs(by) > 60) shiver(x);
    if (reduced.matches) return;
    for (const t of trees) {
      const near = Math.exp(-(((x - t.tree.x) / 55) ** 2));
      t.speed += by * near;
    }
    run();
  };
  let last: number | undefined;
  play.addEventListener("pointermove", (e) => {
    const x = at(e, play).x * WIDTH;
    if (last !== undefined && Math.abs(x - last) > 2) {
      push(x, Math.max(-260, Math.min(260, (x - last) * 14)));
    }
    last = x;
  });
  // A tap is a gust: it starts there, and goes through all of them.
  let gust = 1;
  onTap(
    play,
    (e) => {
      const x = at(e, play).x * WIDTH;
      leaves(0.9);
      touch(2);
      if (reduced.matches) return;
      for (const t of trees) {
        const far = Math.abs(t.tree.x - x);
        setTimeout(() => {
          t.speed += gust * (430 - far * 0.35);
          run();
        }, far * 0.9);
      }
      gust *= -1;
    },
    9,
  );
  play.addEventListener("pointerdown", (e) => {
    last = at(e, play).x * WIDTH;
  });
  play.addEventListener("pointerleave", () => (last = undefined));
}

/* Vellore: five things built there. A tap picks the nearest. */
{
  const el = stage("vellore");
  const play = $<HTMLElement>(".play", el);
  const pick = choose($$<HTMLButtonElement>(".loop", el), (i, button) => {
    tell("vellore", button);
    touch(i + 1);
  });
  const places = [0, 1, 2, 3, 4].map((i) => (100 + i * 150) / WIDTH);
  onTap(play, (e) => pick(nearest(places, at(e, play).x)));
}

/*
 * Odd jobs: a tap, a hop. The stone goes on from wherever it is, and at the
 * end of the line it turns round and comes back.
 */
{
  const el = stage("jobs");
  const stone = $<SVGCircleElement>(".stone", el);
  const ripples = $$<SVGElement>(".ripple", el);
  const HIGH = [135, 90, 56, 31, 14];
  let on = 0;
  let heading = 1;
  let waiting = 0;
  let t = 1;
  const land = () => {
    touch(5 - on);
    if (reduced.matches) return;
    ripples[on].animate(
      [
        { opacity: 0.8, transform: "scale(0.2)" },
        { opacity: 0, transform: "scale(1.5)" },
      ],
      { duration: 1100, easing: "ease-out" },
    );
  };
  const run = runner((dt) => {
    if (t >= 1) {
      if (!waiting) return false;
      waiting -= 1;
      if (on + heading < 0 || on + heading >= LANDINGS.length) heading *= -1;
      t = 0;
    }
    const hop = Math.min(on, on + heading);
    const long = 0.34 + HIGH[hop] * 0.0024;
    t = reduced.matches ? 1 : Math.min(1, t + dt / long);
    const [from, to] = [LANDINGS[on], LANDINGS[on + heading]];
    stone.setAttribute("cx", String(from + (to - from) * t));
    stone.setAttribute("cy", String(BASE - HIGH[hop] * 4 * t * (1 - t)));
    if (t >= 1) {
      on += heading;
      land();
    }
    return true;
  }, 1);
  $(".play", el).addEventListener("click", () => {
    // Quick taps are kept, up to a point, and hopped in turn.
    waiting = Math.min(3, waiting + 1);
    run();
  });
}

/* Groww: along the route, to whichever stop the tap was nearest. */
{
  const el = stage("groww");
  const track = $<SVGPathElement>(".main", el);
  const train = $<SVGCircleElement>(".train", el);
  const whole = track.getTotalLength();
  /** How far along the track a stop is. It never doubles back. */
  const reach = (x: number) => {
    let [low, high] = [0, whole];
    while (high - low > 0.2) {
      const middle = (low + high) / 2;
      if (track.getPointAtLength(middle).x < x) low = middle;
      else high = middle;
    }
    return high;
  };
  const stops = STOPS.map(({ x }) => reach(x));
  let far = 0;
  let goal = 0;
  const run = runner((dt) => {
    const pace = reduced.matches ? Infinity : 420 * dt;
    far += Math.max(-pace, Math.min(pace, goal - far));
    const p = track.getPointAtLength(far);
    train.setAttribute("cx", String(p.x));
    train.setAttribute("cy", String(p.y));
    if (far !== goal) return true;
    touch(2 + stops.indexOf(goal));
    return false;
  }, 1);
  const pick = choose($$<HTMLButtonElement>(".halt", el), (i, button) => {
    goal = stops[i];
    tell("groww", button);
    run();
  });
  const play = $<HTMLElement>(".play", el);
  const places = STOPS.map(({ x }) => x / WIDTH);
  onTap(play, (e) => pick(nearest(places, at(e, play).x)));
}

/* One platform: something goes out on the channel that was tapped. */
{
  const el = stage("platform");
  const lanes = $$<SVGPathElement>(".lane", el);
  const parcels = $$<SVGCircleElement>(".parcel", el);
  const sent = lanes.map(() => 1);
  const run = runner((dt) => {
    let moving = false;
    sent.forEach((from, i) => {
      if (from >= 1) return;
      const to = reduced.matches ? 1 : Math.min(1, from + dt / 1.1);
      sent[i] = to;
      const p = lanes[i].getPointAtLength(lanes[i].getTotalLength() * to);
      parcels[i].setAttribute("cx", String(p.x));
      parcels[i].setAttribute("cy", String(p.y));
      // It goes behind the channel's name on its way through.
      parcels[i].style.opacity =
        to === 1 || Math.abs(p.x - WIDTH / 2) < 62 ? "0" : "1";
      // It arrives.
      if (to === 1) touch(6 - i);
      else moving = true;
    });
    return moving;
  }, 1);
  const pick = choose($$<HTMLButtonElement>(".channel", el), (i, button) => {
    lanes.forEach((lane, k) => lane.classList.toggle("on", k === i));
    tell("platform", button);
    sent[i] = 0;
    run();
  });
  const play = $<HTMLElement>(".play", el);
  onTap(play, (e) => pick(nearest(LANES, at(e, play).y)));
}

/*
 * Learning again: laying bricks. One to a tap, by hand; then with help that
 * is all over the place; then in step, and a tap is worth a whole row.
 */
{
  const el = stage("again");
  const wall = $$<SVGElement>(".brick", el);
  let taps = 0;
  let joined = 0;
  let laid = 0;
  $(".play", el).addEventListener("click", () => {
    const go = bricks[taps];
    if (!go) {
      touch(3);
      return;
    }
    taps += 1;
    // One note to a tap, a step higher each time. It is the guitars behind
    // it that grow, one more at each stage.
    touch(Math.min(6, taps - 1));
    if (go.guitars !== undefined) joined = go.guitars;
    grow(GROWN.again[joined]);
    if (go.straighten) el.classList.add("straight");
    for (let i = 0; i < go.lay; i++) {
      const brick = wall[laid + i];
      const after = reduced.matches ? 0 : i * 60;
      // The first of each is his. The rest are the help's.
      brick.classList.toggle("help", i > 0);
      brick.style.transitionDelay = `${after}ms`;
      brick.classList.add("laid");
    }
    laid += go.lay;
    if (go.line) say("again", go.line);
    // Once down, a brick straightens without waiting its turn.
    setTimeout(
      () => wall.slice(0, laid).forEach((b) => (b.style.transitionDelay = "")),
      go.lay * 60 + 500,
    );
  });
}

/* I make things: the line redraws itself as each of them. */
{
  const path = $<SVGPathElement>("#making .thing");
  const buttons = $$<HTMLButtonElement>("#making .tab");
  const COUNT = 360;
  const BARE = `M0 ${BASE}H${WIDTH}`;
  const outlines = new Map<string, [number, number][]>();
  const outline = (d: string) => {
    let list = outlines.get(d);
    if (!list) {
      const probe = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      probe.setAttribute("d", d);
      const length = probe.getTotalLength();
      list = Array.from({ length: COUNT + 1 }, (_, i) => {
        const p = probe.getPointAtLength((length * i) / COUNT);
        return [p.x, p.y];
      });
      outlines.set(d, list);
    }
    return list;
  };
  let shown = outline(path.getAttribute("d")!);
  let from = shown;
  let goal = path.getAttribute("d")!;
  let t = 1;
  const run = runner((dt) => {
    t = Math.min(1, t + dt / 0.75);
    if (t === 1) {
      shown = outline(goal);
      path.setAttribute("d", goal);
      return false;
    }
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    const to = outline(goal);
    shown = from.map(([x, y], i) => [
      x + (to[i][0] - x) * eased,
      y + (to[i][1] - y) * eased,
    ]);
    path.setAttribute(
      "d",
      `M${shown.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`,
    );
    return true;
  }, 1);
  const pick = choose(buttons, (i, button) => {
    touch(1 + i);
    // The one that's already open draws itself again, from the bare line.
    const { d } = button.dataset;
    from = t === 1 && d === goal ? outline(BARE) : shown;
    goal = d!;
    t = reduced.matches ? 1 : 0;
    tell("making", button);
    run();
  });
  // Some take a moment to work out, so do it before they're asked for.
  const early =
    window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 900));
  for (const d of [BARE, ...buttons.map((b) => b.dataset.d!)]) {
    early(() => void outline(d));
  }
  const play = $<HTMLElement>("#making .play");
  onTap(play, (e) => {
    // They may be in two rows. On the drawing itself, it's the first.
    const boxes = buttons.map((b) => b.getBoundingClientRect());
    const row = boxes.reduce(
      (best, b) =>
        Math.abs(b.top + b.height / 2 - e.clientY) <
        Math.abs(best.top + best.height / 2 - e.clientY)
          ? b
          : best,
      boxes[0],
    ).top;
    const middles = boxes.map((b) =>
      b.top === row ? b.left + b.width / 2 : Infinity,
    );
    pick(nearest(middles, e.clientX));
  });
}

/* Harf: three letters join. */
{
  const el = stage("harf");
  const button = $<HTMLButtonElement>(".play", el);
  button.addEventListener("click", () => {
    const joined = el.classList.toggle("joined");
    button.setAttribute("aria-pressed", String(joined));
    // Joined, they bring the music home and the tune comes in. Apart, they
    // are a note each, and it goes quiet again.
    if (joined) {
      grow(GROWN.harf);
      home();
    } else {
      enter("harf");
      for (const n of [4, 3, 2]) touch(n);
    }
    say(
      "harf",
      joined ? "Harf. It means letter." : "Three letters. Tap to join them.",
    );
  });
}

/* Dars: a tap turns some pages, and a drag turns as many as you like. */
{
  const el = stage("dars");
  const pages = $$<SVGPathElement>(".leaf", el);
  let turned = LEAVES / 2;
  let want = turned;
  let heard = 0;
  const run = runner((dt) => {
    const page = Math.round(turned);
    turned += (want - turned) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 5));
    // Paper, as it goes over. Not every page: they would run together.
    if (Math.round(turned) !== page && performance.now() - heard > 90) {
      heard = performance.now();
      rustle();
    }
    pages.forEach((path, i) => path.setAttribute("d", leaf(i, turned)));
    return Math.abs(want - turned) > 0.02;
  }, 1);
  const turn = (to: number) => {
    want = Math.max(-3, Math.min(LEAVES + 3, to));
    run();
  };
  const button = $<HTMLButtonElement>(".play", el);
  let heading = 1;
  onTap(
    button,
    () => {
      if (want + heading * 5 > LEAVES + 3 || want + heading * 5 < -3) {
        heading *= -1;
      }
      turn(want + heading * 5);
      touch(3);
    },
    9,
  );
  let last = 0;
  button.addEventListener("pointerdown", (e) => {
    button.setPointerCapture(e.pointerId);
    last = e.clientX;
  });
  button.addEventListener("pointermove", (e) => {
    if (!e.buttons) return;
    turn(want + ((last - e.clientX) / el.clientWidth) * LEAVES * 1.6);
    last = e.clientX;
  });
}

/**
 * Strings that go the way the hand goes: each leans with it as it passes,
 * slips off, and shivers. `draw` puts one of them where it has got to.
 */
const swinging = (draw: (i: number, pull: number) => void) => {
  const swing = [0, 1, 2, 3, 4, 5].map(() => ({ by: 0, since: 0 }));
  const run = runner((dt) => {
    let moving = false;
    swing.forEach((one, i) => {
      if (!one.by) return;
      const t = (one.since += dt);
      if (t > 1.4) {
        one.by = 0;
        draw(i, 0);
        return;
      }
      moving = true;
      const lean = (t / 0.05) * Math.exp(1 - t / 0.05);
      const shiver = 0.45 * Math.sin(t * (46 + i * 5)) * Math.exp(-t * 3.2);
      draw(i, one.by * (lean + shiver));
    });
    return moving;
  });
  /** Down the page or, if `by` is less than nothing, up it. */
  const pluck = (i: number, by: number) => {
    if (reduced.matches) return;
    swing[i] = { by, since: 0 };
    run();
  };
  const still = () =>
    swing.forEach((one, i) => {
      one.by = 0;
      draw(i, 0);
    });
  return Object.assign(pluck, { still });
};

/* Bi: three ribbons, that dance when they're tapped, in time. */
{
  const el = stage("bi");
  const ribbons = $$<SVGPathElement>(".stripe", el);
  const heights = [140, 160, 180];
  let left = 0;
  let much = 0;
  let step = 0;
  const run = runner((dt, time) => {
    left -= dt;
    // Up quickly, and down slowly once the taps stop.
    const want = left > 0 ? 1 : 0;
    much += (want - much) * Math.min(1, dt * (want ? 9 : 1.6));
    const turn = (time / beatOf()) * Math.PI;
    // They hop together on the beat, and the wave runs along each in turn.
    const hop = Math.abs(Math.sin(turn)) * 26 * much;
    ribbons.forEach((path, i) =>
      path.setAttribute(
        "d",
        ribbon(heights[i] - hop, turn * 2 + i * 0.55, much),
      ),
    );
    return left > 0 || much > 0.004;
  }, 0.1);
  onTap($(".play", el), () => {
    // Up the chord a step at a time, and a clap with it.
    touch([1, 2, 3, 5, 4, 3][step % 6], 0.12);
    clap({ gain: 0.07 });
    step += 1;
    if (reduced.matches) return;
    left = beatOf() * 8;
    run();
  });
}

/*
 * Guitar: a tap, and it strums his progression, always in the same pattern,
 * with the shape of each chord on the neck blown up. Another tap and it
 * stops. Any of his three can be picked up, before or while it plays.
 */
{
  const el = stage("guitar");
  const stand = $<HTMLElement>(".guitars", el);
  const own = {
    electric: PRS.neck,
    martin: FENDER.neck,
    spanish: YAMAHA.neck,
  } satisfies Partial<Record<Guitar, Neck>>;
  type Owned = keyof typeof own;
  const stringsOf = (name: Owned) =>
    $$<SVGPathElement>(`[data-guitar=${name}] .string`, el);
  const wires = $$<SVGPathElement>(".wire", el);
  const choices = $$<HTMLButtonElement>("#guitar .which-guitar button");
  const button = $<HTMLButtonElement>(".play", el);
  const label = $<HTMLElement>(".chord", el);
  const shapes = $$<SVGGElement>(".held", el);
  const hint = $("#guitar .said").textContent!.trim();
  const BAR = BEATS * STEPS;
  const TEMPO = 72;
  /** A sixteenth, in milliseconds. */
  const STEP = 60_000 / TEMPO / STEPS;

  let beat = 0; // How far into the progression it has got.
  let chord = whereIs(0).name;
  const ringing: (Note | undefined)[] = [];
  let held: Owned = guitars[0].id; // The one in his hands,
  let heard: Guitar = "martin"; // and the one that can be heard so far.
  let strings = stringsOf(held);
  const draw = (i: number, pull: number) =>
    strings[i].setAttribute("d", string(own[held], i, pull));
  const swing = swinging(draw);

  const show = (now: number) => {
    beat = now;
    const { name } = whereIs(now);
    if (name === chord) return;
    chord = name;
    label.textContent = name;
    shapes.forEach((g) => g.classList.toggle("now", g.dataset.chord === name));
    // The hand comes off the strings the next chord doesn't use.
    notes(chord).forEach((midi, i) => {
      wires[i].classList.toggle("unused", midi === null);
      if (midi === null) ringing[i]?.damp();
    });
  };
  /** The hand crossing the strings, one way or the other. */
  const strum = (step: number, after: number) => {
    const up = strokeAt(step) === "up";
    const sounding = notes(whereIs(step / STEPS).name);
    if (inHand(held)) heard = held;
    // On the way up it only catches the thin ones, and lightly.
    const order = up ? [5, 4, 3, 2] : [0, 1, 2, 3, 4, 5];
    // It leans on the first of the bar.
    const gain = up ? 0.13 : step % BAR ? 0.17 : 0.2;
    order
      .filter((i) => sounding[i] !== null)
      .forEach((i, k) => {
        const when = after + k * (up ? 0.009 : 0.013);
        // The thin strings a touch softer, so the chord stays round.
        const note = pluck(sounding[i]!, {
          guitar: heard,
          after: when,
          gain: gain * (1 - i * 0.07),
        });
        ringing[i]?.damp(note?.start);
        ringing[i] = note;
        // To the eye the hand is slower, so which way it went can be seen.
        const seen = (after + k * 0.026) * 1000;
        // A downstroke is towards the thin strings, which are at the top.
        setTimeout(() => swing(i, up ? 7 : -9), seen);
      });
  };

  let timer = 0; // Set while it plays.
  const waiting = new Set<number>();
  const later = (at: number, then: () => void) => {
    const id = window.setTimeout(() => {
      waiting.delete(id);
      then();
    }, at - performance.now());
    waiting.add(id);
  };
  const stop = () => {
    clearInterval(timer);
    timer = 0;
    waiting.forEach((id) => clearTimeout(id));
    waiting.clear();
    button.setAttribute("aria-pressed", "false");
    say("guitar", hint);
  };
  /** From the top of the bar it had got to. */
  const start = () => {
    let step = Math.floor(beat / BEATS) * BAR;
    let due = performance.now();
    show(step / STEPS);
    say("guitar", "Tap again to stop.");
    button.setAttribute("aria-pressed", "true");
    // The first tap may have to fetch the guitar. It waits, but not for long.
    pickUp(held);
    const patience = due + 2500;
    let tuned = false;
    // Strokes are set out just before they fall, so they land exactly.
    const ahead = () => {
      if (!tuned) {
        const now = performance.now();
        if (isOn() && !inHand(held) && now < patience) return;
        tuned = true;
        due = now + 30;
      }
      while (due < performance.now() + 120) {
        const now = step;
        // The chord changes just ahead of the beat, as a hand does.
        if (now % STEPS === 0) later(due - 90, () => show(now / STEPS));
        // After a stall, the strokes it missed stay missed.
        const wait = due - performance.now();
        if (strokeAt(now) && wait > -50) strum(now, Math.max(0, wait) / 1000);
        step += 1;
        due += STEP;
      }
    };
    timer = window.setInterval(ahead, 25);
    ahead();
  };

  // However far the mouse went: a swipe across the strings is a strum too.
  onTap(button, () => (timer ? stop() : start()), Infinity);
  // The new one carries on from the same bar, so they can be compared.
  choices.forEach((choice) =>
    choice.addEventListener("click", () => {
      swing.still();
      held = choice.dataset.guitar as Owned;
      stand.dataset.now = held;
      strings = stringsOf(held);
      choices.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === choice)),
      );
      if (timer) pickUp(held);
      else start();
    }),
  );
  leaving.push(() => {
    stop();
    show(0);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && timer) stop();
  });
}

/*
 * Who knows: scribble anywhere, any way. There is only ever one drawing:
 * each scribble melts into what is there, and all of it becomes something
 * fuller, standing on the line the story has come along.
 */
{
  type Point = [number, number];
  const page = $<HTMLElement>("#next");
  const el = stage("next");
  const plate = $<HTMLElement>(".play", el);
  const path = $<SVGPathElement>(".drawn", el);
  const pen = $<SVGCircleElement>(".pen", el);
  const ground = $<SVGPathElement>(".ground", el);
  const COUNT = 640;
  const START: Point = [240, BASE];

  let made: Point[] = [START]; // The one drawing, as it stands.
  let list: Point[] = []; // What is being scribbled now.
  let count = 0;
  let height = -1;

  const show = (points: Point[]) => {
    path.setAttribute(
      "d",
      `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`,
    );
    // The line that led here stops where the drawing starts, on either side
    // of the edge of the stage.
    const [first] = points[0];
    ground.setAttribute("d", `M0 ${BASE}H${Math.max(0, first).toFixed(1)}`);
    el.style.setProperty(
      "--cut",
      `${(Math.max(0, -first) / WIDTH) * el.clientWidth}px`,
    );
    const [x, y] = points[points.length - 1];
    pen.setAttribute("cx", String(x));
    pen.setAttribute("cy", String(y));
  };
  const add = (point: Point) => {
    const [px, py] = list.at(-1) ?? [Infinity, 0];
    if (Math.hypot(point[0] - px, point[1] - py) < 3) return;
    list.push(point);
    show([...made, ...list]);
    const now = Math.round((1 - point[1] / HEIGHT) * 5);
    if (now !== height) touch(now + 1);
    height = now;
  };
  const where = (e: MouseEvent): Point => {
    const { x, y } = at(e, plate);
    return [x * WIDTH, y];
  };

  /** The next scene, on the line, as big as there is room for. */
  const next = () => {
    count += 1;
    const { say: words, wide, stroke } = scene(count);
    const box = el.getBoundingClientRect();
    const room = (window.innerWidth - 32) * (WIDTH / box.width);
    // It grows as there is more of it.
    const w = Math.min(room, 1060, 212 * wide, 400 + count * 170);
    const h = w / wide;
    const left = WIDTH / 2 - w / 2;
    const points = stroke.map(([x, y]): Point => [
      left + x * w,
      BASE - (1 - y) * h,
    ]);
    return { words, points };
  };

  let start: Point[] = [];
  let goal: Point[] = [];
  let exact: Point[] = [];
  let t = 1;
  const turn = runner((dt) => {
    if (!goal.length) return false;
    t = Math.min(1, t + dt / 1.5);
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    made = goal.map(([x, y], i): Point => [
      start[i][0] + (x - start[i][0]) * eased,
      start[i][1] + (y - start[i][1]) * eased,
    ]);
    if (t >= 1) {
      // Its corners are sharp again once it's there.
      made = exact;
      goal = [];
    }
    show(made);
    return t < 1;
  }, 1);
  const finish = () => {
    const { words, points } = next();
    const all = [...made, ...list];
    // The first tap has only the end of the line to unfold from.
    start = along(all.length > 1 ? all : [START, START], COUNT);
    goal = along(points, COUNT);
    exact = points;
    list = [];
    height = -1;
    t = reduced.matches ? 1 : 0;
    turn();
    // It opens out as the picture does.
    for (const n of [1, 2, 3, 5]) touch(n);
    say("next", words);
  };

  let pressed: Point | undefined;
  let drawing = false;
  const begin = () => {
    // Whatever was still turning stays as it is, and is drawn on from there.
    goal = [];
    list = [];
  };
  page.addEventListener("pointerdown", (e) => {
    if ((e.target as Element).closest("a, button")) return;
    page.setPointerCapture(e.pointerId);
    pressed = [e.clientX, e.clientY];
    drawing = false;
  });
  page.addEventListener("pointermove", (e) => {
    if (!pressed || !e.buttons) return;
    if (!drawing) {
      const gone = Math.hypot(e.clientX - pressed[0], e.clientY - pressed[1]);
      if (gone < 6) return;
      drawing = true;
      begin();
    }
    // Every point the hand went through, not only the last one.
    const all = e.getCoalescedEvents?.() ?? [];
    for (const each of all.length ? all : [e]) add(where(each));
  });
  const lift = () => {
    if (!pressed) return;
    pressed = undefined;
    if (drawing) {
      finish();
      return;
    }
    // A tap needs no scribble: the line flows straight into what's next.
    begin();
    finish();
  };
  page.addEventListener("pointerup", lift);
  page.addEventListener("pointercancel", lift);

  leaving.push(() => {
    made = [START];
    list = [];
    goal = [];
    count = 0;
    height = -1;
    show(made);
  });
}
