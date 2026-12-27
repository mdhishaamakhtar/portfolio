/*
 * What each drawing in the story does. A tap, wherever it lands, does the
 * next thing in that chapter, always in the same order, and comes round
 * again at the end. The drawing answers at once, however fast the taps come:
 * each one moves the goal, and what is moving hurries after it. A chapter at
 * rest costs nothing.
 */
import {
  asked,
  bricks,
  built,
  type Caption,
  channels,
  drive,
  guitars,
  joins,
  letters,
  made,
  said,
  stops,
} from "../data/story";
import { BEATS, notes, STEPS, strokeAt, whereIs } from "../lib/chords";
import { runner } from "../lib/frames";
import { FENDER, type Neck, PRS, string, YAMAHA } from "../lib/guitar";
import {
  along,
  BASE,
  BIRCHES,
  birch,
  coaster,
  HEIGHT,
  HIGH,
  LANDINGS,
  LANES,
  LEAVES,
  leaf,
  LOOPS,
  points,
  ribbon,
  route,
  scene,
  STOPS,
  strand,
  voice,
  WIDTH,
} from "../lib/line";
import { ASKED, QUESTION } from "../lib/shapes";
import { beat as beatOf, play, trace } from "./music";
import {
  type Guitar,
  inHand,
  isOn,
  knock,
  leaves,
  type Note,
  pickUp,
  plip,
  pluck,
  rustle,
  type Setting,
  thump,
  turn,
} from "./sound";

export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
export const $ = <T extends Element>(
  selector: string,
  root: ParentNode = document,
) => root.querySelector<T>(selector)!;
export const $$ = <T extends Element>(
  selector: string,
  root: ParentNode = document,
) => [...root.querySelectorAll<T>(selector)];

type Point = [number, number];

export interface Drawing {
  tap?: () => void;
  /** For the ones that can be moved by hand as well, or drawn on. */
  draw?: {
    begin: (e: PointerEvent) => void;
    move: (e: PointerEvent) => void;
    end: () => void;
  };
  /** Where the hand has to be for that, if not anywhere. */
  within?: string;
  arrive?: () => void;
  leave?: () => void;
}
export const drawings: Record<string, Drawing> = {};

const stage = (id: string) => $<HTMLElement>(`#${id} .stage`);
const say = (id: string, line: string, name = "") => {
  $(`#${id} .said`).textContent = line;
  $(`#${id} .which`).textContent = name;
  $(`#${id}`).classList.add("told");
};
const tell = (id: string, { name, line }: Caption) => say(id, line, name);

/** How much of the way to go in `dt`, to get there quickly and softly. */
const ease = (dt: number, quick: number) =>
  reduced.matches ? 1 : 1 - Math.exp(-dt * quick);

/** From one place to another, slowly at both ends. */
const softly = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

const measure = (d: string) => {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  return path;
};
/** A path as so many points, evenly along it, a few at a time. */
function* sampling(d: string, count: number): Generator<void, Point[]> {
  const path = measure(d);
  const length = path.getTotalLength();
  const list: Point[] = [];
  for (let i = 0; i <= count; i++) {
    const { x, y } = path.getPointAtLength((length * i) / count);
    list.push([x, y]);
    if (i % 20 === 19) yield;
  }
  return list;
}
const sampled = (d: string, count: number) => {
  const work = sampling(d, count);
  for (;;) {
    const { done, value } = work.next();
    if (done) return value;
  }
};
const PAST = 340;
/**
 * Something that runs along a line, stop by stop: to any of them, or on to
 * the next, and from the last off the end and back in at the start. `move`
 * is told where it is, and how many of the stops it has got to.
 */
const rail = (
  list: Point[],
  /** Which of the points are stops. */
  halts: number[],
  move: (x: number, y: number, reached: number) => void,
) => {
  const far = [0];
  for (let i = 1; i < list.length; i++) {
    const [[ax, ay], [bx, by]] = [list[i - 1], list[i]];
    far.push(far[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  const whole = far[far.length - 1];
  const on = (to: number): Point => {
    if (to <= 0) return [list[0][0] + to, list[0][1]];
    if (to >= whole) return [list[list.length - 1][0] + to - whole, BASE];
    let [low, high] = [0, far.length - 1];
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (far[middle] <= to) low = middle;
      else high = middle;
    }
    const t = (to - far[low]) / (far[high] - far[low] || 1);
    const [[ax, ay], [bx, by]] = [list[low], list[high]];
    return [ax + (bx - ax) * t, ay + (by - ay) * t];
  };
  // Round once is the line, and as much again off each end of it.
  const lap = whole + PAST * 2;
  const reach = (stop: number) =>
    Math.floor(stop / halts.length) * lap + far[halts[stop % halts.length]];
  let at = 40;
  let goal = at;
  let stop = -1;
  const run = runner((dt) => {
    const left = goal - at;
    const far = Math.abs(left);
    const step = reduced.matches
      ? far
      : Math.min(far, Math.max(420 * dt, far * ease(dt, 1.5)));
    at += Math.sign(left) * step;
    const round = Math.floor((at + PAST) / lap);
    const reached = halts.filter(
      (_, i) => at >= reach(round * halts.length + i) - 1,
    ).length;
    move(...on(at - round * lap), reached);
    return at !== goal;
  }, 0.05);
  return {
    next: () => (stop + 1) % halts.length,
    to(i: number) {
      const round = Math.max(0, Math.floor(stop / halts.length));
      const last = stop >= 0 && stop % halts.length === halts.length - 1;
      // From the last to the first is on round, not all the way back.
      stop = (round + (last && !i ? 1 : 0)) * halts.length + i;
      goal = reach(stop);
      run();
    },
  };
};

/**
 * The names on a drawing. One that is tapped is gone to; a tap anywhere else
 * goes on to the next of them.
 */
const named = (
  id: string,
  then: (index: number) => void,
  following?: () => number,
) => {
  const names = $$<HTMLButtonElement>(`#${id} [data-pick]`);
  let at = -1;
  const pick = (index: number) => {
    at = index;
    names.forEach((name, i) =>
      name.setAttribute("aria-pressed", String(i === index)),
    );
    then(index);
  };
  names.forEach((name, i) => name.addEventListener("click", () => pick(i)));
  return () => pick(following?.() ?? (at + 1) % names.length);
};

/* The start: the bridge lights up, and goes dark. */
{
  const el = stage("start");
  drawings.start = {
    tap() {
      el.classList.toggle("lit");
      play();
    },
  };
}

/* Calcutta: out to the quarters for the weekend, and back. */
{
  const el = stage("calcutta");
  const world = $<SVGGElement>(".world", el);
  const car = $<SVGGElement>(".car", el);
  const ball = $<SVGElement>(".ball", el);
  /** As in `story.astro`. */
  const AWAY = 1500;
  let x = 0;
  let speed = 0;
  let want = 0;
  let facing = 1;
  const draw = (time: number) => {
    world.setAttribute("transform", `translate(${(-x).toFixed(1)} 0)`);
    const bounce = Math.min(1, Math.abs(speed) / 700);
    const up = Math.abs(Math.sin(time * 24)) * 2.4 * bounce;
    // It leans back as it pulls away, and forward as it stops.
    car.setAttribute(
      "transform",
      `translate(400 ${(BASE - up).toFixed(1)}) scale(${facing * 1.35} 1.35)`,
    );
    car.style.setProperty("--turn", `${((x * facing) / 16) * 57.3}deg`);
  };
  draw(0);
  const run = runner((dt, time) => {
    if (reduced.matches) {
      x = want;
      speed = 0;
    } else {
      speed += ((want - x) * 9 - speed * 6) * dt;
      x += speed * dt;
    }
    const there = Math.abs(want - x) < 0.6 && Math.abs(speed) < 4;
    if (there) [x, speed] = [want, 0];
    draw(time);
    return !there;
  }, 0.016);
  const hop = () => {
    if (reduced.matches) return;
    ball.animate(
      [0, -92, 0, -46, 0, -18, 0].map((y, i) => ({
        transform: `translateY(${y}px)`,
        easing: i % 2 ? "ease-in" : "ease-out",
      })),
      { duration: 1700, delay: 1300 },
    );
  };
  let last = 0;
  const to = (place: number) => {
    const next = Math.max(0, Math.min(AWAY, place));
    if (next !== want) facing = next > want ? 1 : -1;
    want = next;
    say("calcutta", want > AWAY / 2 ? drive.there : drive.back);
    run();
  };
  drawings.calcutta = {
    tap() {
      const out = want < AWAY / 2;
      to(out ? AWAY : 0);
      if (out) hop();
      play();
    },
    // Or it's driven by hand.
    within: ".field",
    draw: {
      begin: (e) => (last = e.clientX),
      move(e) {
        const by = (e.clientX - last) / Math.min(innerWidth, 900);
        to(want + by * AWAY * 1.5);
        last = e.clientX;
      },
      end() {},
    },
  };
}

/** A line that melts from one shape into another, all in one stroke. */
const melting = (path: SVGPathElement, count: number, first: string) => {
  const known = new Map<string, Point[]>();
  const shape = (d: string) => {
    if (!known.has(d)) known.set(d, sampled(d, count));
    return known.get(d)!;
  };
  let shown: Point[] = [];
  let from: Point[] = [];
  let goal = first;
  let t = 1;
  const run = runner((dt) => {
    t = Math.min(1, t + dt / 0.75);
    if (t === 1) {
      path.setAttribute("d", goal);
      return false;
    }
    const eased = softly(t);
    const to = shape(goal);
    shown = from.map(([x, y], i) => [
      x + (to[i][0] - x) * eased,
      y + (to[i][1] - y) * eased,
    ]);
    path.setAttribute("d", points(shown));
    return true;
  }, 1);
  return {
    into(d: string, start?: string) {
      from = start ? shape(start) : t < 1 ? shown : shape(goal);
      goal = d;
      t = reduced.matches ? 1 : 0;
      run();
    },
    /**
     * They take a moment to work out, so it's done before they're asked for,
     * and in slices, so that nothing on the page has to wait for it.
     */
    ready(all: string[]) {
      const waiting = all.filter((d) => !known.has(d));
      let work: ReturnType<typeof sampling> | undefined;
      const slice = () => {
        const d = waiting[0];
        if (!d) return;
        work ??= sampling(d, count);
        const { done, value } = work.next();
        if (done) {
          known.set(d, value);
          waiting.shift();
          work = undefined;
        }
        setTimeout(slice, 12);
      };
      setTimeout(slice, 900);
    },
  };
};

/* Why: a question mark, and everything it turned into. */
{
  const line = melting($("#why .thing"), 520, QUESTION);
  line.ready(ASKED);
  let at = -1;
  drawings.why = {
    tap() {
      at = (at + 1) % ASKED.length;
      line.into(ASKED[at]);
      tell("why", asked[at]);
      // A bat, a boot and a racket.
      if (at < 3) knock({ pitch: [1700, 420, 1100][at], gain: 0.13 });
      play({ at });
    },
  };
}

/* Loud: a quiet line, and then it isn't. */
{
  const el = stage("loud");
  const paths = $$<SVGPathElement>(".wave", el);
  const energy = new Float32Array(241).fill(0.03);
  const draw = (time: number) =>
    paths.forEach((path, k) => {
      const i = paths.length - 1 - k;
      const echo = energy.map((e) => e * (1 - i * 0.2));
      path.setAttribute("d", voice(echo, time - i * 0.09));
    });
  let age = 9;
  let much = 0;
  const run = runner((dt, time) => {
    age += dt;
    for (let i = 0; i < energy.length; i++) {
      // It breaks in the middle and runs out to both sides.
      const reached = age * 2.4 - Math.abs(i / 240 - 0.5);
      const want = reached > 0 ? much * Math.exp(-age * 0.75) : energy[i];
      energy[i] += (Math.max(0.03, want) - energy[i]) * Math.min(1, dt * 16);
    }
    draw(time);
    return age < 6;
  }, 1);
  drawings.loud = {
    tap() {
      say("loud", said.loud);
      // Louder for as long as it's kept up.
      much = Math.min(1.75, age < 0.8 ? much + 0.12 : 1.3);
      play();
      if (reduced.matches) {
        energy.fill(0.9);
        draw(1);
        return;
      }
      age = 0;
      run();
    },
  };
}

/* The words: a gust goes through the birches, and takes some leaves. */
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
      const limit = t.tree.h * 0.7;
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
  const air = $<SVGGElement>(".leaves", el);
  const shed = (count: number) => {
    for (let i = 0; i < count && air.childElementCount < 60; i++) {
      const { x, h } = BIRCHES[Math.floor(Math.random() * BIRCHES.length)];
      const one = measure("M-6 0Q0 -5 6 0Q0 5 -6 0Z");
      air.append(one);
      const from = x + (Math.random() - 0.5) * 90;
      const top = BASE - h * (0.55 + Math.random() * 0.4);
      const blown = gust * (150 + Math.random() * 260);
      const spin = gust * (200 + Math.random() * 500);
      const at = (t: number, y: number, turn: number) => ({
        transform: `translate(${from + blown * t}px, ${y}px) rotate(${turn}deg)`,
      });
      const fall = one.animate(
        [
          { ...at(0, top, 0), opacity: 0 },
          { ...at(0.3, top - 14, spin * 0.3), opacity: 1, offset: 0.15 },
          { ...at(0.75, top + (BASE - top) * 0.55, spin * 0.7), opacity: 1 },
          { ...at(1, BASE - 2, spin), opacity: 0 },
        ],
        {
          duration: 2200 + Math.random() * 1600,
          delay: Math.random() * 500,
          easing: "ease-out",
          fill: "both",
        },
      );
      fall.onfinish = () => one.remove();
    }
  };
  let gust = 1;
  // They bend to a hand going through them, and swing back.
  let last: number | undefined;
  const brush = (e: PointerEvent) => {
    if (reduced.matches) return;
    const box = el.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * WIDTH;
    const by = last === undefined ? 0 : (x - last) * 14;
    if (last === undefined || Math.abs(x - last) > 2) last = x;
    if (!by) return;
    for (const t of trees) {
      const near = Math.exp(-(((x - t.tree.x) / 55) ** 2));
      t.speed += Math.max(-260, Math.min(260, by)) * near;
    }
    run();
  };
  const wood = $<HTMLElement>("#words .field");
  wood.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" && !e.buttons) brush(e);
  });
  wood.addEventListener("pointerleave", () => (last = undefined));
  drawings.words = {
    within: ".field",
    draw: {
      begin() {
        last = undefined;
        leaves(0.5);
      },
      move: brush,
      end: () => (last = undefined),
    },
    tap() {
      say("words", said.words);
      leaves(0.9);
      play();
      if (reduced.matches) return;
      // It comes in from one side, and the next from the other.
      const edge = gust > 0 ? 0 : WIDTH;
      const push = gust;
      for (const t of trees) {
        setTimeout(
          () => {
            t.speed += push * (350 + Math.random() * 110);
            run();
          },
          Math.abs(t.tree.x - edge) * 0.9,
        );
      }
      shed(16);
      gust *= -1;
    },
  };
}

/* Vellore: round the next loop. */
{
  const el = stage("vellore");
  const dot = $<SVGElement>(".dot", el);
  const loops = $$(".ridden", el);
  // Each loop is sixty points, after twenty-one that lead up to it.
  const halts = LOOPS.map((_, i) => i * 81 + 81);
  const cart = rail(coaster(), halts, (x, y, reached) => {
    dot.setAttribute("transform", `translate(${x - 70} ${y - BASE})`);
    loops.forEach((loop, i) => loop.classList.toggle("on", i < reached));
  });
  drawings.vellore = {
    tap: named(
      "vellore",
      (i) => {
        cart.to(i);
        tell("vellore", built[i]);
        play({ at: i });
      },
      cart.next,
    ),
  };
}

/* Odd jobs: a tap, a hop. At the end it sinks, and there's another stone. */
{
  const el = stage("jobs");
  const stone = $<SVGElement>(".stone", el);
  const ripples = $$<SVGElement>(".ripple", el);
  const hops = $$(".hop", el);
  let at = 0;
  let t = 1;
  let waiting = 0;
  const put = (x: number, y: number, turn = 0) =>
    stone.setAttribute(
      "transform",
      `translate(${x - LANDINGS[0]} ${y - BASE}) rotate(${turn} ${LANDINGS[0]} ${BASE - 5})`,
    );
  const land = () => {
    plip(at);
    ripples[at].animate(
      [
        { opacity: 1, transform: reduced.matches ? "none" : "scale(0.2)" },
        { opacity: 0, transform: reduced.matches ? "none" : "scale(1.7)" },
      ],
      { duration: 1100, easing: "cubic-bezier(0.1, 0.6, 0.4, 1)" },
    );
    if (at) hops[at - 1].classList.add("on");
    // As far as it goes.
    if (at === LANDINGS.length - 1) stone.style.opacity = "0";
  };
  const run = runner((dt) => {
    if (t >= 1) {
      if (!waiting) return false;
      waiting -= 1;
      at = (at + 1) % LANDINGS.length;
      if (!at) hops.forEach((hop) => hop.classList.remove("on"));
      stone.style.opacity = "1";
      t = 0;
    }
    // A new one is thrown in from off the page.
    const [from, high] = at ? [LANDINGS[at - 1], HIGH[at - 1]] : [-160, 170];
    // Quicker, if there are more taps to get to.
    const long = (0.34 + high * 0.0019) / (1 + waiting * 0.4);
    t = reduced.matches ? 1 : Math.min(1, t + dt / long);
    const x = from + (LANDINGS[at] - from) * t;
    put(x, BASE - high * 4 * t * (1 - t), t * 180);
    if (t >= 1) {
      put(LANDINGS[at], BASE);
      land();
    }
    return true;
  }, 0.05);
  let asks = 0;
  drawings.jobs = {
    tap() {
      say("jobs", said.jobs);
      waiting = Math.min(3, waiting + 1);
      run();
      play({ at: asks++ });
    },
  };
}

/* Groww: along the line, to the next team. */
{
  const dot = $<SVGElement>("#groww .dot");
  const list = sampled(route(), 400);
  const halts = STOPS.map(({ x }) => list.findIndex(([px]) => px >= x));
  const way = rail(list, halts, (x, y) =>
    dot.setAttribute("transform", `translate(${x} ${y})`),
  );
  drawings.groww = {
    tap: named(
      "groww",
      (i) => {
        way.to(i);
        tell("groww", stops[i]);
        play({ at: i });
      },
      way.next,
    ),
  };
}

/* One platform: something goes out on the next channel. */
{
  const el = stage("platform");
  const lanes = $$<SVGPathElement>(".lane", el);
  const parcels = $$<SVGElement>(".parcel", el);
  const ways = LANES.map((y) => sampled(strand(y), 200));
  const sent = lanes.map(() => 1);
  const run = runner((dt) => {
    let moving = false;
    sent.forEach((from, i) => {
      if (from >= 1) return;
      const to = reduced.matches ? 1 : Math.min(1, from + dt / 1.1);
      sent[i] = to;
      const [x, y] = ways[i][Math.round(200 * to)];
      parcels[i].setAttribute("cx", String(x));
      parcels[i].setAttribute("cy", String(y));
      parcels[i].style.opacity = to === 1 ? "0" : "1";
      if (to < 1) moving = true;
    });
    return moving;
  }, 1);
  drawings.platform = {
    tap: named("platform", (at) => {
      lanes.forEach((lane, i) => lane.classList.toggle("on", i === at));
      tell("platform", channels[at]);
      sent[at] = 0;
      run();
      play({ at });
    }),
  };
}

/*
 * Learning again: laying bricks. One to a tap, by hand; then with help that
 * is all over the place; then in step, and a tap is worth a whole row.
 */
{
  const el = stage("again");
  const wall = $$<SVGElement>(".brick", el);
  let taps = 0;
  let laid = 0;
  drawings.again = {
    tap() {
      if (taps === bricks.length) {
        // And again, from the ground.
        taps = laid = 0;
        el.classList.remove("open", "straight");
        for (const brick of wall) {
          brick.classList.remove("laid", "help");
          brick.style.transitionDelay = "";
        }
      }
      const { lay, line, straighten, joined } = bricks[taps];
      const from = laid;
      laid += lay;
      if (straighten) {
        el.classList.add("straight");
        // Once down, a brick straightens without waiting its turn.
        for (const brick of wall.slice(0, from)) {
          brick.style.transitionDelay = "";
        }
      }
      for (let i = 0; i < lay; i++) {
        const brick = wall[from + i];
        const after = reduced.matches ? 0 : i * 60;
        // The first of each is his. The rest are the help's.
        brick.classList.toggle("help", i > 0);
        brick.style.transitionDelay = `${after}ms`;
        brick.classList.add("laid");
        if (i < 5) {
          setTimeout(
            () => knock({ pitch: 760 + (i % 3) * 130, gain: i ? 0.05 : 0.1 }),
            after + (reduced.matches ? 0 : 250),
          );
        }
      }
      say("again", line);
      play({ at: taps, joined });
      taps += 1;
      if (taps === bricks.length) el.classList.add("open");
    },
  };
}

/*
 * Still asking: the question from before. Somebody joins him in it with
 * every tap, until they are all asking it together.
 */
{
  const el = stage("asking");
  const others = $$<SVGPathElement>(".joining", el);
  const own = $<SVGPathElement>(".own", el);
  const COUNT = 260;
  const line = sampled(QUESTION, COUNT);
  // Which way is out, at each point of it.
  const out = line.map((_, i): Point => {
    const [ax, ay] = line[Math.max(0, i - 2)];
    const [bx, by] = line[Math.min(COUNT, i + 2)];
    const long = Math.hypot(bx - ax, by - ay) || 1;
    return [(by - ay) / long, -(bx - ax) / long];
  });
  const lift = line.findIndex(([x]) => x > 216);
  // Where it has turned up off the line, and there is room beside it.
  const risen = line.findIndex(([x, y]) => x > 270 && y < 200);
  const stem = line.findIndex(([x, y]) => x > 500 && y > 60);
  const dot = line.findIndex(([, y], i) => i > stem && y > 200);
  // They come in from off the page, each from its own height.
  const doors: Point[] = [
    [-900, 40],
    [-900, 150],
    [-900, -40],
    [-900, 200],
    [-900, -110],
  ];
  const beside = [9, -9, 18, -18, 27];
  const here = others.map(() => 0);
  let count = 0;
  let sway = 0;
  let time = 0;
  /** How far apart they are, at each point: closest at both ends of it. */
  const apart = line.map((_, i) => {
    if (i < risen)
      return 0.35 + 0.65 * Math.max(0, (i - lift) / (risen - lift));
    if (i < stem) return 1;
    // Down the stem they draw together, and at the dot they are one.
    return Math.max(0, 1 - (i - stem) / (dot - stem)) ** 0.8;
  });
  /** The path of one of them, or his own, as far as it has got. */
  const drawn = (off: number, door: Point | undefined, shown: number) => {
    const list: Point[] = [];
    if (door) {
      const tx = line[lift][0];
      const ty = line[lift][1] + out[lift][1] * off * apart[lift];
      // It comes down to the line, and arrives going the way he is.
      for (let i = 0; i < 40; i++) {
        const t = i / 40;
        const k = 1 - t;
        list.push([
          door[0] * k * k + 2 * k * t * (tx - 170) + tx * t * t,
          door[1] * k * k + 2 * k * t * ty + ty * t * t,
        ]);
      }
    }
    for (let i = door ? lift : 0; i <= COUNT; i++) {
      const [x, y] = line[i];
      const loose = i < lift ? 0 : (apart[i] - 0.35) / 0.65;
      const wave =
        sway *
        9 *
        Math.max(0, loose) *
        Math.sin(i * 0.085 - time * 6 + off * 0.12);
      const by = off * apart[i] + wave;
      list.push([x + out[i][0] * by, y + out[i][1] * by]);
    }
    return points(list.slice(0, Math.max(2, Math.ceil(list.length * shown))));
  };
  const show = () => {
    others.forEach((path, i) => {
      if (here[i] > 0.004) {
        path.setAttribute("d", drawn(beside[i], doors[i], here[i]));
      } else path.removeAttribute("d");
    });
    own.setAttribute("d", sway > 0.01 ? drawn(0, undefined, 1) : QUESTION);
  };
  let dancing = 0;
  const run = runner((dt) => {
    time += dt;
    dancing = Math.max(0, dancing - dt);
    sway += ((dancing > 0 ? 1 : 0) - sway) * ease(dt, dancing ? 8 : 2.5);
    let moving = dancing > 0 || sway > 0.01;
    here.forEach((shown, i) => {
      const want = i < count ? 1 : 0;
      if (shown === want) return;
      // In at a run, and off all at once.
      const step = reduced.matches ? 1 : dt / (want ? 1.2 : 0.5);
      here[i] = want ? Math.min(1, shown + step) : Math.max(0, shown - step);
      moving = true;
    });
    show();
    return moving;
  }, 0.05);
  drawings.asking = {
    tap() {
      const all = others.length;
      if (count > all) count = 0;
      count += 1;
      const together = count > all;
      say("asking", joins[count - 1]);
      if (together && !reduced.matches) dancing = 1.8;
      run();
      play({ at: count - 1, joined: Math.min(count - 1, all) });
    },
  };
}

/* I make things: the line redraws itself as the next of them. */
{
  const line = melting($("#making .thing"), 380, made[0].d);
  const bare = `M0 ${BASE}H${WIDTH}`;
  line.ready([bare, ...made.map(({ d }) => d)]);
  const more = $<HTMLAnchorElement>("#making .more");
  let shown = -1;
  drawings.making = {
    tap: named("making", (at) => {
      // The first is already there, so it draws itself from nothing. So does
      // one that is asked for again.
      line.into(
        made[at].d,
        (shown < 0 && !at) || at === shown ? bare : undefined,
      );
      shown = at;
      tell("making", made[at]);
      more.hidden = false;
      more.href = made[at].href;
      play({ at });
    }),
  };
}

/* Harf: three letters join, and come apart. */
{
  const el = stage("harf");
  drawings.harf = {
    tap() {
      const joined = el.classList.toggle("joined");
      say("harf", joined ? letters.joined : letters.apart);
      play({ at: joined ? 0 : 1 });
    },
  };
}

/* Dars: a tap turns some pages, and a hand turns as many as it likes. */
{
  const el = stage("dars");
  const pages = $$<SVGPathElement>(".leaf", el);
  const [LEAST, MOST] = [-3, LEAVES + 3];
  let turned = LEAVES / 2;
  let want = turned;
  let heading = 1;
  let heard = 0;
  const run = runner((dt) => {
    const page = Math.round(turned);
    turned += (want - turned) * ease(dt, 5);
    // Paper, as it goes over. Not every page: they would run together.
    if (Math.round(turned) !== page && performance.now() - heard > 90) {
      heard = performance.now();
      rustle();
    }
    pages.forEach((path, i) => path.setAttribute("d", leaf(i, turned)));
    return Math.abs(want - turned) > 0.02;
  }, 1);
  let last = 0;
  const turn = (to: number) => {
    want = Math.max(LEAST, Math.min(MOST, to));
    run();
  };
  drawings.dars = {
    within: ".field",
    draw: {
      begin: (e) => (last = e.clientX),
      // Across the book is all the way through it.
      move(e) {
        const by = (last - e.clientX) / Math.min(el.clientWidth, innerWidth);
        turn(want + by * LEAVES * 1.6);
        last = e.clientX;
      },
      end: () => (heading = want > LEAVES / 2 ? -1 : 1),
    },
    tap() {
      if (want + heading * 5 > MOST || want + heading * 5 < LEAST) {
        heading *= -1;
      }
      turn(want + heading * 5);
      say("dars", said.dars);
      play();
    },
  };
}

/* Bi: three ribbons, that dance when they're tapped, in time. */
{
  const ribbons = $$<SVGPathElement>(".stripe", stage("bi"));
  const heights = [140, 160, 180];
  let left = 0;
  let much = 0;
  let want = 0;
  const run = runner((dt, time) => {
    left -= dt;
    // Up quickly, and down slowly once the taps stop.
    const to = left > 0 ? want : 0;
    much += (to - much) * Math.min(1, dt * (left > 0 ? 9 : 1.6));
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
  drawings.bi = {
    tap() {
      // Wilder, the longer it's kept up.
      want = Math.min(2.1, left > 0 ? want + 0.18 : 1);
      play();
      if (reduced.matches) return;
      left = beatOf() * 3;
      run();
    },
  };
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

/*
 * Guitar: a tap, and he strums the next bar of his progression, always in
 * the same pattern, with the shape of each chord on the neck blown up. Then
 * it rings, and stops. Tapped while it is going, it goes on to one more.
 * Any of his three can be picked up, before or while it plays.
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
  const label = $<HTMLElement>(".chord", el);
  const shapes = $$<SVGGElement>(".held", el);
  const BAR = BEATS * STEPS;
  const TEMPO = 72;
  /**
   * How hard each is strummed, so that they're as loud as each other. This is
   * the page to be loud on: it's him, playing.
   */
  const HARD: Record<Owned, number> = {
    electric: 0.89,
    martin: 2.3,
    spanish: 2,
  };
  /** A sixteenth, in milliseconds. */
  const STEP = 60_000 / TEMPO / STEPS;

  let step = 0; // How far into the progression it has got.
  let until = 0; // And how far it has been asked to go.
  let chord = whereIs(0).name;
  const ringing: (Note | undefined)[] = [];
  let held: Owned = guitars[0].id; // The one in his hands,
  let heard: Guitar = "electric"; // and the one that can be heard so far.
  let strings = stringsOf(held);
  const draw = (i: number, pull: number) =>
    strings[i].setAttribute("d", string(own[held], i, pull));
  const swing = swinging(draw);

  const show = (beat: number) => {
    const { name } = whereIs(beat);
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
  const strum = (now: number, after: number, last = false) => {
    const up = !last && strokeAt(now) === "up";
    const sounding = notes(whereIs(now / STEPS).name);
    if (inHand(held)) heard = held;
    // On the way up it only catches the thin ones, and lightly.
    const order = up ? [5, 4, 3, 2] : [0, 1, 2, 3, 4, 5];
    // It leans on the first of the bar.
    const gain = (up ? 0.12 : now % BAR ? 0.17 : 0.2) * HARD[held];
    order
      .filter((i) => sounding[i] !== null)
      .forEach((i, k) => {
        const when = after + k * (up ? 0.014 : 0.021);
        // The thin strings a touch softer, so the chord stays round.
        const note = pluck(sounding[i]!, {
          guitar: heard,
          tone: heard === "electric" ? "held" : "wood",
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
  let due = 0;
  const waiting = new Set<number>();
  const later = (at: number, then: () => void) => {
    const id = window.setTimeout(() => {
      waiting.delete(id);
      then();
    }, at - performance.now());
    waiting.add(id);
  };
  const halt = () => {
    clearInterval(timer);
    timer = 0;
  };
  const start = () => {
    due = performance.now();
    show(step / STEPS);
    // The first tap may have to fetch the guitar. It waits, but not for long.
    pickUp(held);
    const patience = due + 1500;
    let tuned = false;
    // Strokes are set out just before they fall, so they land exactly.
    const ahead = () => {
      if (!tuned) {
        const now = performance.now();
        if (isOn() && !inHand(held) && now < patience) return;
        tuned = true;
        due = now + 6;
      }
      while (step < until && due < performance.now() + 120) {
        const now = step;
        // The chord changes just ahead of the beat, as a hand does.
        if (now % STEPS === 0) later(due - 90, () => show(now / STEPS));
        // After a stall, the strokes it missed stay missed.
        const wait = due - performance.now();
        if (strokeAt(now) && wait > -50) strum(now, Math.max(0, wait) / 1000);
        step += 1;
        due += STEP;
      }
      if (step < until) return;
      // Nothing more was asked for: the chord it ends on is let ring.
      if (performance.now() < due - 40) return;
      halt();
      ringing.forEach((note) => note?.damp(undefined, 0.35));
    };
    timer = window.setInterval(ahead, 20);
    ahead();
  };

  drawings.guitar = {
    tap() {
      say("guitar", said.guitar);
      if (!timer) {
        until = step + BAR;
        start();
        return;
      }
      // A palm on the wood, in time, for every tap that comes while it plays.
      const wait = (due - performance.now()) % STEP;
      thump({ gain: 0.16, after: ((wait + STEP) % STEP) / 1000 });
      // One bar ahead is enough.
      if (until - step < BAR) until += BAR;
    },
    // So the first tap on it can be heard at once.
    arrive: () => pickUp(held),
    leave() {
      halt();
      waiting.forEach((id) => clearTimeout(id));
      waiting.clear();
      ringing.forEach((note) => note?.damp());
      step = until = 0;
      show(0);
    },
  };
  /** The bar he has just played, once more, to hear what has changed. */
  const again = () => {
    if (timer) return;
    step = Math.max(0, step - BAR);
    until = step + BAR;
    start();
  };

  // The PRS's controls are how it is set, so what is heard is what is seen:
  // by the neck, not all the way up, and the tone rolled off. They turn.
  const setting: Setting = { pickup: "neck", volume: 7, tone: 4 };
  const pickups = $$(".pickup", el);
  const PICKUPS = ["neck", "both", "bridge"] as const;
  const after = <T>(list: readonly T[], now: T) =>
    list[(list.indexOf(now) + 1) % list.length];
  const set = () => {
    turn({ ...setting });
    const rotate = (id: string, by: number) =>
      $<SVGElement>(`[data-control=${id}]`, el).style.setProperty(
        "--set",
        `${by}deg`,
      );
    rotate("volume", setting.volume * 30 - 150);
    rotate("tone", setting.tone * 30 - 150);
    rotate("pickup", { neck: -52, both: 0, bridge: 52 }[setting.pickup]);
    pickups.forEach((pickup, i) =>
      pickup.classList.toggle(
        "on",
        setting.pickup === "both" || setting.pickup === PICKUPS[i * 2],
      ),
    );
    for (const id of ["volume", "tone", "pickup"] as const) {
      $(`[data-turn=${id}]`, el).setAttribute(
        "aria-label",
        `${id[0].toUpperCase()}${id.slice(1)}: ${setting[id]}`,
      );
    }
  };
  set();
  $$<HTMLButtonElement>("[data-turn]", el).forEach((control) =>
    control.addEventListener("click", () => {
      const { turn: id } = control.dataset;
      if (id === "volume") {
        setting.volume = after([7, 10, 4], setting.volume);
        say("guitar", `Volume at ${setting.volume}.`);
      } else if (id === "tone") {
        setting.tone = after([4, 7, 10, 1], setting.tone);
        say("guitar", `Tone at ${setting.tone}.`);
      } else {
        setting.pickup = after(PICKUPS, setting.pickup);
        say(
          "guitar",
          {
            neck: "The neck pickup. Round and warm.",
            both: "Both pickups at once.",
            bridge: "The bridge pickup. It bites.",
          }[setting.pickup],
        );
      }
      set();
      again();
    }),
  );

  // The new one plays the same bar again, so they can be compared.
  choices.forEach((choice) =>
    choice.addEventListener("click", () => {
      swing.still();
      held = choice.dataset.guitar as Owned;
      stand.dataset.now = held;
      strings = stringsOf(held);
      choices.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === choice)),
      );
      pickUp(held);
      again();
    }),
  );
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) halt();
  });
}

/*
 * Who knows: scribble anywhere, any way, or tap. There is only ever one
 * drawing: each scribble melts into what is there, and all of it becomes
 * something fuller, standing on the line the story has come along.
 */
{
  const el = stage("next");
  const path = $<SVGPathElement>(".drawn", el);
  const pen = $<SVGCircleElement>(".pen", el);
  const ground = $<SVGPathElement>(".ground", el);
  const COUNT = 640;
  const START: Point = [240, BASE];

  let drawn: Point[] = [START]; // The one drawing, as it stands.
  let list: Point[] = []; // What is being scribbled now.
  let count = 0;
  let height = -1;

  const show = (all: Point[]) => {
    path.setAttribute("d", points(all));
    // The line that led here stops where the drawing starts, on either side
    // of the edge of the stage.
    const [first] = all[0];
    ground.setAttribute("d", `M0 ${BASE}H${Math.max(0, first).toFixed(1)}`);
    el.style.setProperty(
      "--cut",
      `${(Math.max(0, -first) / WIDTH) * el.clientWidth}px`,
    );
    const [x, y] = all[all.length - 1];
    pen.setAttribute("cx", String(x));
    pen.setAttribute("cy", String(y));
  };
  const add = (point: Point) => {
    const [px, py] = list.at(-1) ?? [Infinity, 0];
    if (Math.hypot(point[0] - px, point[1] - py) < 3) return;
    list.push(point);
    show([...drawn, ...list]);
    // It climbs as the hand does.
    const now = Math.round((1 - point[1] / HEIGHT) * 5);
    if (now !== height) trace(now + 1);
    height = now;
  };

  /** The next scene, on the line, as big as there is room for. */
  const next = () => {
    count += 1;
    const { say: words, wide, stroke } = scene(count);
    const unit = el.clientWidth / WIDTH;
    const room = (window.innerWidth - 32) / unit;
    const tall = $("#next .field").clientHeight / unit;
    // It grows as there is more of it.
    const w = Math.min(room, 1060, tall * wide, 400 + count * 170);
    const h = w / wide;
    const left = WIDTH / 2 - w / 2;
    const all = stroke.map(([x, y]): Point => [
      left + x * w,
      BASE - (1 - y) * h,
    ]);
    return { words, all };
  };

  let start: Point[] = [];
  let goal: Point[] = [];
  let exact: Point[] = [];
  let t = 1;
  const turn = runner((dt) => {
    if (!goal.length) return false;
    t = Math.min(1, t + dt / 1.5);
    const eased = softly(t);
    drawn = goal.map(([x, y], i): Point => [
      start[i][0] + (x - start[i][0]) * eased,
      start[i][1] + (y - start[i][1]) * eased,
    ]);
    if (t >= 1) {
      // Its corners are sharp again once it's there.
      drawn = exact;
      goal = [];
    }
    show(drawn);
    return t < 1;
  }, 1);
  const begin = () => {
    // Whatever was still turning stays as it is, and is drawn on from there.
    goal = [];
    list = [];
  };
  const finish = () => {
    const { words, all } = next();
    const so = [...drawn, ...list];
    // The first tap has only the end of the line to unfold from.
    start = along(so.length > 1 ? so : [START, START], COUNT);
    goal = along(all, COUNT);
    exact = all;
    list = [];
    height = -1;
    t = reduced.matches ? 1 : 0;
    turn();
    play();
    say("next", words);
  };
  drawings.next = {
    tap() {
      begin();
      finish();
    },
    draw: {
      begin,
      move(e) {
        const box = el.getBoundingClientRect();
        // Every point the hand went through, not only the last one.
        const every = e.getCoalescedEvents?.() ?? [];
        for (const { clientX, clientY } of every.length ? every : [e]) {
          add([
            ((clientX - box.left) / box.width) * WIDTH,
            ((clientY - box.top) / box.height) * HEIGHT,
          ]);
        }
      },
      end: finish,
    },
    leave() {
      drawn = [START];
      begin();
      count = 0;
      height = -1;
      show(drawn);
    },
  };
}
