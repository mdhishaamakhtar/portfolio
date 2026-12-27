/**
 * The one line that runs through the story, and the shapes it takes. Every
 * shape is drawn in an 800 by 320 box, and enters and leaves on BASE, so the
 * line meets itself from one chapter to the next. A phone shows the middle
 * 600 of it, so what matters is kept between 100 and 700. It may stand as
 * tall as TALL, which is above the box.
 */
export const WIDTH = 800;
export const HEIGHT = 320;
export const BASE = 240;
export const TALL = -60;

const n = (value: number) => Math.round(value * 10) / 10;
export const points = (list: [number, number][]) =>
  list.map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`).join("");

/** Howrah Bridge's top chord: two peaks, low at the ends and in the middle. */
export function chord(x: number): number {
  const d = Math.abs(x - 400);
  if (d <= 150) return 172 - 112 * (d / 150) ** 1.7;
  return BASE - 180 * Math.max(0, 1 - (d - 150) / 210) ** 1.7;
}

export function bridge() {
  const xs = [
    ...Array.from({ length: 11 }, (_, i) => 40 + i * 21),
    ...Array.from({ length: 15 }, (_, i) => 268.75 + i * 18.75),
    ...Array.from({ length: 11 }, (_, i) => 550 + i * 21),
  ];
  const top: [number, number][] = [];
  for (let x = 40; x <= 760; x += 5) top.push([x, chord(x)]);
  const web = xs
    .slice(1, -1)
    .map((x, i) => {
      const beside = x < 250 || (x >= 400 && x < 550) ? xs[i + 2] : xs[i];
      return `M${n(x)} ${BASE}L${n(x)} ${n(chord(x))}L${n(beside)} ${BASE}`;
    })
    .join("");
  return {
    top: points(top),
    web,
    lights: xs.map((x) => ({ x: n(x), y: n(chord(x)) })),
  };
}

/** The five loops in the Vellore chapter: all one size, all on the line. */
export const LOOPS = [160, 280, 400, 520, 640].map((x) => ({
  x,
  y: BASE,
  r: 50,
}));

/** Flat, with a full loop at each of them, in one stroke. */
export function coaster(): [number, number][] {
  const list: [number, number][] = [[0, BASE]];
  let from = { x: 40, y: BASE };
  for (const { x, y, r } of LOOPS) {
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const eased = t * t * (3 - 2 * t);
      list.push([from.x + (x - from.x) * t, from.y + (y - from.y) * eased]);
    }
    for (let i = 1; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      list.push([x + Math.sin(a) * r, y - r * (1 - Math.cos(a))]);
    }
    from = { x, y };
  }
  list.push([WIDTH, BASE]);
  return list;
}

/** A voice: energy along the line, at a moment in time. */
export function voice(energy: ArrayLike<number>, time: number) {
  const last = energy.length - 1;
  return points(
    Array.from(energy, (e, i) => {
      const u = i / last;
      const edge = Math.sin(Math.PI * u) ** 1.2;
      const wave =
        Math.sin(u * 46 - time * 7) * 0.6 +
        Math.sin(u * 83 + time * 11) * 0.28 +
        Math.sin(u * 19 - time * 3) * 0.3;
      return [WIDTH * u, BASE + edge * e * (92 * wave - 85)];
    }),
  );
}

/**
 * A ribbon that leaves the line, runs level at `y`, and comes back to it.
 * `much` is how hard it is dancing, and `turn` how far through the step.
 */
export function ribbon(y: number, turn = 0, much = 0) {
  return points(
    Array.from({ length: 101 }, (_, i) => {
      const u = i / 100;
      const near = Math.min(1, u * 3.6, (1 - u) * 3.6);
      const edge = near * near * (3 - 2 * near);
      const wave = Math.sin(u * Math.PI * 3.2 - turn) * 30 * much;
      return [WIDTH * u, BASE - (BASE - y - wave) * edge];
    }),
  );
}

export const LEAVES = 24;

/** One of the book's leaves, with `turned` of them turned so far. */
export function leaf(i: number, turned: number) {
  const lean = 1 / (1 + Math.exp(-(turned - i - 0.5) / 2.6));
  const angle = Math.PI * (0.035 + 0.93 * lean);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const bend = Math.sin(angle) * 40 * (lean < 0.5 ? 1 : -1);
  return `M400 ${BASE}Q${n(400 + cos * 138 + bend * 0.4)} ${n(BASE - sin * 130 - 30)} ${n(400 + cos * 272)} ${n(BASE - sin * 248)}`;
}

/** A steady, repeatable scatter between -1 and 1. */
const scatter = (i: number) => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};

/** How many of the birches stand inside the box. */
export const NEAR = 7;

/** The birches: where each stands, how tall it is, and how it leans. */
export const BIRCHES = [
  { x: 125, h: 196, lean: 14 },
  { x: 215, h: 252, lean: -10 },
  { x: 318, h: 214, lean: 22 },
  { x: 420, h: 272, lean: -8 },
  { x: 516, h: 206, lean: 16 },
  { x: 612, h: 250, lean: -20 },
  { x: 698, h: 184, lean: 10 },
  // Where the wood goes on, if the window is wide enough to see it.
  ...[-60, -168, -262, -384, -480].map((x, i) => ({
    x,
    h: [210, 164, 228, 180, 204][i],
    lean: [-12, 16, 8, -14, 10][i],
  })),
  ...[812, 905, 1010, 1108, 1220].map((x, i) => ({
    x,
    h: [226, 172, 214, 236, 178][i],
    lean: [12, -14, 18, -8, 12][i],
  })),
];

/**
 * One birch, pushed `push` to the side at its tip. Its trunk keeps its
 * length roughly, so the further it goes over the lower it comes.
 */
export function birch({ x, h, lean }: (typeof BIRCHES)[number], push = 0) {
  const tip = lean + push;
  const height = Math.sqrt(Math.max(h * h - tip * tip * 0.9, h * h * 0.2));
  const on = (t: number): [number, number] => [
    x + tip * t * t,
    BASE - height * (2 * t * 0.62 * (1 - t) + t * t),
  ];
  const trunk: [number, number][] = [];
  for (let i = 0; i <= 14; i++) trunk.push(on(i / 14));
  let twigs = "";
  for (let i = 0; i < 15; i++) {
    const t = 0.34 + i * 0.045;
    const [bx, by] = on(t);
    const side = i % 2 ? 1 : -1;
    const reach = (1.1 - t) * h * (0.4 + 0.12 * scatter(i + x));
    const drag = push * 0.12;
    twigs += `M${n(bx)} ${n(by)}q${n(side * reach * 0.5)} ${n(-reach * 0.3)} ${n(side * reach * 0.85 + drag)} ${n(-reach)}`;
    // A finer one off the middle of it.
    twigs += `M${n(bx + side * reach * 0.46 + drag * 0.25)} ${n(by - reach * 0.4)}q${n(side * reach * 0.3)} ${n(-reach * 0.05)} ${n(side * reach * 0.5 + drag * 0.5)} ${n(-reach * 0.28)}`;
  }
  let bark = "";
  for (let i = 0; i < 9; i++) {
    const [bx, by] = on(0.05 + i * 0.085);
    const left = i % 2 === 0;
    bark += `M${n(bx + (left ? -3 : 3))} ${n(by)}h${left ? 3.4 : -3.4}`;
  }
  return { trunk: points(trunk), twigs, bark };
}

/** Where the skipping stone comes down, and how high it goes in between. */
export const LANDINGS = [120, 320, 465, 570, 640, 682];
export const HIGH = [215, 138, 82, 42, 18];

/** One of its hops. */
export const hop = (i: number) => {
  const [from, to] = [LANDINGS[i], LANDINGS[i + 1]];
  return `M${from} ${BASE}Q${(from + to) / 2} ${BASE - HIGH[i] * 2} ${to} ${BASE}`;
};

/** The Groww route: four stops in the order he made them, up to the top. */
export const STOPS = [
  { x: 172, y: 182 },
  { x: 284, y: 124 },
  { x: 396, y: 66 },
  { x: 508, y: 8 },
];

/** Up a mountain, with a level place at every stop, and down the far side. */
export function route() {
  const all = [{ x: 60, y: BASE }, ...STOPS, { x: 700, y: BASE }];
  const climb = all.slice(1).map(({ x, y }, i) => {
    const from = all[i];
    const half = (x - from.x) / 2;
    return `C${from.x + half} ${from.y} ${x - half} ${y} ${x} ${y}`;
  });
  return `M0 ${BASE}L60 ${BASE}${climb.join("")}L${WIDTH} ${BASE}`;
}

/** The heights of the platform's lanes, one to a channel. */
export const LANES = [-40, 16, 72, 128, 184, 240];

/** The line parting into lanes that run level, then meeting again. */
export const strand = (y: number) =>
  `M0 ${BASE}H100C185 ${BASE} 175 ${y} 262 ${y}H538C625 ${y} 615 ${BASE} 700 ${BASE}L${WIDTH} ${BASE}`;

/** Stepped rows of bricks standing on the line, in the order they're laid. */
export function wall() {
  const [w, h] = [54, 34];
  return [11, 10, 9, 8, 7, 5].flatMap((count, row) =>
    Array.from({ length: count }, (_, i) => ({
      x: n(WIDTH / 2 + (i - count / 2) * w + 1.5),
      y: BASE - (row + 1) * h,
      w: w - 3,
      h: h - 3,
      // How crooked it lands while they're still learning.
      lean: n(scatter(row * 31 + i) * 17),
      off: n(scatter(row * 17 + i + 5) * 12),
    })),
  );
}

type Point = [number, number];

/** Evenly along a run of points, `count` of them, ends included. */
export function along(list: Point[], count: number): Point[] {
  const far = [0];
  for (let i = 1; i < list.length; i++) {
    const [[ax, ay], [bx, by]] = [list[i - 1], list[i]];
    far.push(far[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  const whole = far[far.length - 1];
  let k = 1;
  return Array.from({ length: count }, (_, i) => {
    const to = (whole * i) / (count - 1);
    while (k < list.length - 1 && far[k] < to) k++;
    const [[ax, ay], [bx, by]] = [list[k - 1], list[k]];
    const t =
      far[k] > far[k - 1] ? (to - far[k - 1]) / (far[k] - far[k - 1]) : 0;
    const part = Math.max(0, Math.min(1, t));
    return [ax + (bx - ax) * part, ay + (by - ay) * part];
  });
}

/** What a scene is made of: each is one stroke, on the ground at both ends. */
interface Piece {
  /** How wide and how tall it stands, beside the others. */
  size: [number, number];
  /** In a box one by one, from its left foot to its right. */
  stroke: Point[];
}

/** Part of the way from one point to another. */
const toward = ([ax, ay]: Point, [bx, by]: Point, t: number): Point => [
  ax + (bx - ax) * t,
  ay + (by - ay) * t,
];
/** Drawn at its real size, then fitted into a box one by one. */
const fitted = (wide: number, points: Point[]): Piece => ({
  size: [wide, 1],
  stroke: points.map(([x, y]) => [x / wide, y]),
});

/**
 * Over a peak that has snow on it, from the low point before it to the one
 * after. The edge of the snow runs from slope to slope, the same on each.
 */
const snowy = (before: Point, peak: Point, after: Point): Point[] => {
  // As far down each slope as makes it level, however steep they are.
  const down = 0.27;
  const left = toward(peak, before, down / (before[1] - peak[1]));
  const right = toward(peak, after, down / (after[1] - peak[1]));
  const edge = (t: number, drop: number): Point => {
    const [x, y] = toward(right, left, t);
    return [x, y + drop];
  };
  return [
    peak,
    right,
    edge(0.2, -0.035),
    edge(0.36, 0.045),
    edge(0.5, -0.03),
    edge(0.66, 0.05),
    edge(0.82, -0.03),
    left,
    peak,
  ];
};

const mountains: Piece = fitted(2.3, [
  [0, 1],
  [0.52, 0.46],
  [0.7, 0.62],
  ...snowy([0.7, 0.62], [1.18, 0], [1.68, 0.6]),
  [1.68, 0.6],
  [1.86, 0.42],
  [2.3, 1],
]);

/** Two of them, and the sun coming up behind where they meet. */
const daybreak: Piece = (() => {
  const [first, dip, second]: Point[] = [
    [0.95, 0],
    [1.62, 0.74],
    [2.3, 0.14],
  ];
  const middle: Point = [1.62, 0.52];
  const round = 0.29;
  // Where the sun clears each slope: only what is above them shows.
  const clears = (peak: Point) => {
    let [low, high] = [0, 1];
    for (let i = 0; i < 40; i++) {
      const t = (low + high) / 2;
      const [x, y] = toward(dip, peak, t);
      if (Math.hypot(x - middle[0], y - middle[1]) < round) low = t;
      else high = t;
    }
    return toward(dip, peak, low);
  };
  const [west, east] = [clears(first), clears(second)];
  const angle = ([x, y]: Point) => Math.atan2(middle[1] - y, x - middle[0]);
  const on = (a: number, reach: number): Point => [
    middle[0] + Math.cos(a) * reach,
    middle[1] - Math.sin(a) * reach,
  ];
  const [from, to] = [angle(west), angle(east)];
  const STEPS = 48;
  const sun: Point[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const a = from + ((to - from) * i) / STEPS;
    sun.push(on(a, round));
    // Five rays, straight out and back.
    if (i % 8 === 0 && i > 0 && i < STEPS) {
      sun.push(on(a, round + 0.13), on(a, round));
    }
  }
  return fitted(3.05, [
    [0, 1],
    ...snowy([0, 1], first, dip),
    dip,
    west,
    ...sun,
    dip,
    ...snowy(dip, second, [3.05, 1]),
    [3.05, 1],
  ]);
})();

const sea: Piece = {
  size: [1.5, 0.78],
  stroke: [
    [0, 1],
    [0.05, 0.95],
    [0.1, 1],
    [0.15, 0.95],
    [0.2, 1],
    [0.26, 0.93],
    [0.18, 0.74],
    [0.86, 0.74],
    [0.52, 0.74],
    [0.52, 0],
    [0.84, 0.64],
    [0.52, 0.64],
    [0.52, 0.12],
    [0.26, 0.64],
    [0.52, 0.64],
    [0.52, 0.74],
    [0.86, 0.74],
    [0.77, 0.93],
    [0.26, 0.93],
    [0.77, 0.93],
    [0.82, 1],
    [0.87, 0.95],
    [0.91, 1],
    [0.96, 0.95],
    [1, 1],
  ],
};

const tree = (tall: number): Piece => ({
  size: [tall * 0.62, tall],
  stroke: [
    [0, 1],
    [0.43, 1],
    [0.43, 0.78],
    [0.06, 0.78],
    [0.3, 0.5],
    [0.15, 0.5],
    [0.37, 0.24],
    [0.26, 0.24],
    [0.5, 0],
    [0.74, 0.24],
    [0.63, 0.24],
    [0.85, 0.5],
    [0.7, 0.5],
    [0.94, 0.78],
    [0.57, 0.78],
    [0.57, 1],
    [1, 1],
  ],
});

const house: Piece = {
  size: [0.66, 0.56],
  stroke: [
    [0, 1],
    [0.13, 1],
    [0.13, 0.46],
    [0.02, 0.46],
    [0.5, 0],
    [0.71, 0.2],
    [0.71, 0.05],
    [0.81, 0.05],
    [0.81, 0.3],
    [0.98, 0.46],
    [0.87, 0.46],
    [0.87, 1],
    [0.59, 1],
    [0.59, 0.64],
    [0.41, 0.64],
    [0.41, 1],
    [1, 1],
  ],
};

/** What there is after each scribble, left to right, and what to say of it. */
const SCENES: { say: string; pieces: Piece[] }[] = [
  { say: "See? You got somewhere.", pieces: [mountains] },
  { say: "Then the sun came up.", pieces: [daybreak] },
  { say: "Then there was a sea.", pieces: [daybreak, sea] },
  {
    say: "Then a few trees.",
    pieces: [tree(0.62), tree(0.44), daybreak, sea],
  },
  {
    say: "And home.",
    pieces: [tree(0.62), house, tree(0.44), daybreak, sea],
  },
];
/** After that, the same country from somewhere else. */
const VIEWS: Piece[][] = [
  [sea, tree(0.5), house, daybreak, tree(0.7)],
  [daybreak, tree(0.44), tree(0.66), house, sea],
  [house, tree(0.7), sea, daybreak, tree(0.48)],
  SCENES[4].pieces,
];

/**
 * Everything drawn so far, made into one thing: the `count`th scene, in one
 * stroke along the ground, in a box `wide` times as wide as it is tall.
 */
export function scene(count: number) {
  const known = SCENES[count - 1];
  const pieces =
    known?.pieces ?? VIEWS[(count - SCENES.length - 1) % VIEWS.length];
  const GAP = 0.1;
  const wide =
    pieces.reduce((sum, { size }) => sum + size[0], 0) +
    GAP * (pieces.length + 1);
  const tall = Math.max(...pieces.map(({ size }) => size[1]));
  const stroke: Point[] = [[0, 1]];
  let x = GAP;
  for (const { size, stroke: own } of pieces) {
    for (const [px, py] of own) {
      stroke.push([(x + px * size[0]) / wide, 1 - ((1 - py) * size[1]) / tall]);
    }
    x += size[0] + GAP;
  }
  stroke.push([1, 1]);
  return {
    say: known?.say ?? "Keep going. It only gets better.",
    wide: wide / tall,
    stroke,
  };
}
