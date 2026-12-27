/**
 * His three guitars, in the 800 by 320 box every drawing in the story uses.
 * They lie as a right-handed player sees their own: head to the left, thick
 * strings at the bottom. Each was measured off photographs of that model, so
 * the numbers below are pixels in a photograph and `place` puts them on the
 * page, all of one guitar at one scale. That is what keeps a head the size a
 * head is.
 */
type Point = [number, number];

export const MIDDLE = 160;
const n = (value: number) => Number(value.toFixed(1));

/** For what is small enough that a tenth would show. */
const fine = (value: number) => Number(value.toFixed(2));

/** From a photograph to the page: what lands where, and how much smaller. */
const place =
  (from: Point, to: number, scale: number) =>
  ([x, y]: Point): Point => [
    n(to + (x - from[0]) * scale),
    n(MIDDLE + (y - from[1]) * scale),
  ];

/** A smooth line through points (Catmull-Rom), without the move to the first. */
const through = (points: Point[], round = n) =>
  points
    .slice(1)
    .map((to, i) => {
      const from = points[i];
      const before = points[i - 1] ?? from;
      const after = points[i + 2] ?? to;
      const a = [0, 1].map((k) => round(from[k] + (to[k] - before[k]) / 6));
      const b = [0, 1].map((k) => round(to[k] - (after[k] - from[k]) / 6));
      return `C${a.join(" ")} ${b.join(" ")} ${to.join(" ")}`;
    })
    .join("");

/** A closed shape of smooth runs, with a corner wherever two of them meet. */
const shape = (runs: Point[][], at: (point: Point) => Point, round = n) => {
  const placed = runs.map((run) => run.map(at));
  return (
    placed
      .map((run, i) => {
        const last = placed[i - 1]?.at(-1);
        return `${last ? "L" : "M"}${run[0].join(" ")}${through(run, round)}`;
      })
      .join("") + "Z"
  );
};
/** One side of something even, and the other, with no corner between them. */
const both = (runs: Point[][]) => {
  const other = runs
    .map((run) => run.map(([x, y]): Point => [x, -y]).reverse())
    .reverse();
  const round = [...runs.at(-1)!, ...other[0].slice(1)];
  return [...runs.slice(0, -1), round, ...other.slice(1)];
};

export interface Neck {
  nut: number;
  bridge: number;
  /** Where the fretboard stops, and how many frets it has. */
  end: number;
  frets: number;
  /** Half its width at the nut and at the end, and the same of the strings. */
  half: [number, number];
  strings: [number, number];
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where a fret is, spaced as real ones are. 0 is the nut. */
export const fretAt = ({ nut, bridge }: Neck, fret: number) =>
  n(bridge - (bridge - nut) * 2 ** (-fret / 12));
/** Half the width of the fretboard at a place along it. */
export const halfAt = (neck: Neck, x: number) =>
  n(lerp(...neck.half, (x - neck.nut) / (neck.end - neck.nut)));
/** How high a string is at a place along it. 0 is the thickest. */
export const stringAt = (neck: Neck, i: number, x: number) => {
  const half = lerp(...neck.strings, (x - neck.nut) / (neck.bridge - neck.nut));
  return n(MIDDLE + half * (1 - i * 0.4));
};
/** A string. Only the part over the body swings. */
export const string = (neck: Neck, i: number, pull = 0) => {
  const y = (x: number) => stringAt(neck, i, x);
  const { nut, end, bridge } = neck;
  const middle = n((end + bridge) / 2);
  return `M${nut} ${y(nut)}L${end} ${y(end)}Q${middle} ${n(y(middle) + pull * 2)} ${bridge} ${y(bridge)}`;
};
export const board = (neck: Neck) => {
  const [a, b] = [neck.half[0], neck.half[1]];
  return `M${neck.nut} ${MIDDLE - a}L${neck.end} ${MIDDLE - b}V${MIDDLE + b}L${neck.nut} ${MIDDLE + a}Z`;
};
export const fretLines = (neck: Neck) =>
  Array.from({ length: neck.frets }, (_, i) => {
    const x = fretAt(neck, i + 1);
    const half = halfAt(neck, x);
    return `M${x} ${n(MIDDLE - half)}v${n(half * 2)}`;
  }).join("");
/** The middle of the space a finger or a dot goes in. */
export const spaceAt = (neck: Neck, fret: number) =>
  n((fretAt(neck, fret - 1) + fretAt(neck, fret)) / 2);

/*
 * A PRS SE Custom 24, his own: a charcoal cherry burst over flamed maple. The
 * body and all that is on it were traced from a photograph of it, flattened
 * first by the spacing of its frets, so those points are already where they go
 * on the page. The head leans back, away from a camera, so its outline is off
 * one taken square to it.
 */
/** The treble cutaway, from the neck out to the tip of the horn. */
const cutaway: Point[] = [
  [503.6, 137],
  [502.6, 126],
  [501.3, 114],
  [499.4, 105],
  [496.2, 98.4],
  [492, 93.2],
  [487.6, 89.2],
  [483, 86],
  [479, 82.6],
  [476.7, 78.6],
];
const prsHead = place([925, 377], 129.5, 0.1378);
const asIs = (point: Point) => point;
export const PRS = {
  neck: {
    nut: 129.5,
    bridge: 642.5,
    // Just short of the ring round the first pickup, which starts at 519.
    end: 517.4,
    frets: 24,
    half: [16.7, 22.6],
    strings: [14.4, 20.2],
  } as Neck,
  cutaway,
  // Round the horn and the end, to the thick strings' side of the neck.
  body: shape(
    [
      [
        ...cutaway,
        [476.5, 74.6],
        [478.2, 70],
        [481.8, 65.8],
        [486.4, 62.4],
        [491.6, 60.5],
        [497.6, 60],
        [505, 60.9],
        [515, 64],
        [525, 68.4],
        [535, 72.8],
        [545, 76.6],
        [552, 78.4],
        [559, 79],
        [567, 78],
        [575, 75.7],
        [585, 71.5],
        [595, 66.3],
        [605, 60.4],
        [615, 53.6],
        [625, 46.8],
        [635, 40.6],
        [645, 35.3],
        [655, 31.2],
        [665, 28.3],
        [675, 26.5],
        [685, 25.8],
        [695, 25.8],
        [705, 26.9],
        [715, 29.3],
        [725, 33.1],
        [735, 38.5],
        [745, 45.8],
        [755, 54.8],
        [763, 63.8],
        [770, 74],
        [775.4, 85],
        [779.6, 97],
        [782.4, 110],
        [784.1, 125],
        [784.8, 142],
        [784.5, 160],
        [783.4, 178],
        [781.2, 193],
        [778.2, 205],
        [774.2, 217],
        [769, 228.6],
        [763, 239],
        [756, 248.6],
        [748, 257.5],
        [740, 265],
        [730, 272.9],
        [720, 279.2],
        [710, 283.5],
        [700, 286.1],
        [690, 287.4],
        [680, 287.5],
        [670, 286.7],
        [660, 284.6],
        [650, 281.4],
        [640, 277.4],
        [630, 272.6],
        [620, 267],
        [610, 261],
        [600, 254.8],
        [590, 248.9],
        [580, 243.8],
        [570, 239.8],
        [560, 237.1],
        [550, 235.7],
        [542, 235.5],
        [532, 236.7],
        [522, 239.4],
        [512, 243],
        [502, 247],
        [492, 250.8],
        [482, 254],
        [472, 256.1],
        [464, 256.8],
        [455, 256],
        [446, 253.6],
        [439, 250],
        [434, 245.4],
        [431.4, 240],
        [431.1, 234.6],
        [433, 229.6],
        [437.2, 226.8],
        [443, 225.5],
        [451, 224.4],
        [459, 222.2],
        [467, 218.6],
        [475, 213.4],
        [482, 207],
        [488, 199],
        [492, 191.4],
        [494.8, 184],
      ],
    ],
    asIs,
  ),
  /** The face cut into the horn, so a hand can reach the last frets. */
  scoop: shape(
    [
      [
        [503.4, 132.8],
        [509, 128],
        [514, 123],
        [518.6, 117],
        [521, 110],
        [521.1, 102.4],
        [518.7, 94.6],
        [514, 87.4],
        [507.5, 81.4],
        [500, 77.4],
        [492.5, 75.4],
        [485, 74.9],
        [476.9, 75.4],
      ],
      [...cutaway].reverse(),
    ],
    asIs,
  ),
  /** The rings round the pickups: left, and how wide. */
  pickups: [
    { x: 518.6, w: 36 },
    { x: 588.8, w: 36.4 },
  ],
  volume: [625.5, 94.7] as Point,
  tone: [697, 76.3] as Point,
  lever: [709, 118] as Point,
  /** Two small switches, which split the pickups. */
  splits: [
    [658, 80],
    [669.4, 80],
  ] as Point[],
  // Widest at two points beside the nut, then in to a scoop with one long tip.
  head: shape(
    [
      [
        [925, 257],
        [880, 240],
        [840, 213],
        [815, 172],
        [797, 132],
        [786, 117],
        [772, 113],
        [755, 120],
        [700, 150],
        [620, 180],
        [520, 202],
        [400, 214],
        [250, 220],
        [184, 220],
        [170, 224],
        [168, 238],
        [175, 268],
        [178, 312],
        [170, 372],
        [150, 430],
        [120, 480],
        [91, 513],
        [85, 523],
        [93, 530],
        [112, 531],
        [200, 530],
        [300, 532],
        [420, 543],
        [520, 560],
        [620, 588],
        [700, 615],
        [758, 634],
        [773, 634],
        [783, 624],
        [800, 590],
        [825, 550],
        [870, 515],
        [925, 497],
      ],
    ],
    prsHead,
  ),
  cover: shape(
    [
      [
        [922, 290],
        [820, 298],
        [720, 328],
        [655, 378],
        [720, 432],
        [820, 460],
        [922, 466],
      ],
    ],
    prsHead,
  ),
  posts: (
    [
      [680, 505],
      [482, 466],
      [288, 439],
      [287, 314],
      [482, 282],
      [677, 243],
    ] as Point[]
  ).map(prsHead),
  keys: (
    [
      [697, 664],
      [500, 613],
      [322, 590],
      [312, 161],
      [498, 149],
      [690, 103],
    ] as Point[]
  ).map(prsHead),
};

/**
 * The birds on its fretboard, a different one at every fret. Each was traced
 * over a grid of a hundred, from a photograph; `middle` is where the middle
 * of its fret falls on that grid, and `scale` what one square of it is worth.
 */
const flock: {
  fret: number;
  middle: Point;
  scale: number;
  runs: Point[][];
}[] = [
  {
    // A falcon.
    fret: 3,
    middle: [50, 47.5],
    scale: 0.2512,
    runs: [
      [
        [42, 7],
        [52, 14],
        [61, 23],
        [67, 31],
        [68, 37],
      ],
      [
        [68, 39],
        [72, 41],
        [75, 45],
        [72, 48],
        [67, 51],
        [64, 56],
        [67, 60],
        [68, 64],
        [66, 69],
        [60, 78],
        [53, 86],
        [46, 95],
      ],
      [
        [46, 95],
        [48, 84],
        [50, 73],
        [51, 64],
        [49, 57],
        [46, 50],
      ],
      [
        [46, 50],
        [36, 49],
        [26, 49],
      ],
      [
        [25, 44],
        [34, 44],
        [43, 43],
        [50, 38],
        [50, 30],
        [46, 20],
        [42, 11],
        [41, 8],
      ],
    ],
  },
  {
    // A hawk, banking.
    fret: 5,
    middle: [50, 38],
    scale: 0.2512,
    runs: [
      [
        [18, 9],
        [28, 9],
        [38, 12],
        [48, 16],
        [54, 21],
        [59, 27],
        [70, 28],
        [79, 31],
      ],
      [
        [79, 31],
        [76, 36],
        [70, 38],
        [67, 42],
        [69, 54],
        [69, 62],
        [67, 72],
        [62, 82],
        [57, 90],
        [50, 91],
      ],
      [
        [50, 91],
        [51, 80],
        [52, 70],
        [54, 61],
        [53, 50],
        [54, 42],
        [51, 37],
      ],
      [
        [51, 37],
        [40, 36],
        [25, 36],
        [21, 33],
        [25, 30],
        [34, 30],
        [45, 29],
      ],
      [
        [45, 29],
        [43, 23],
        [37, 17],
        [28, 12],
        [18, 9],
      ],
    ],
  },
  {
    // A tern, stooping.
    fret: 7,
    middle: [50, 39],
    scale: 0.1864,
    runs: [
      [
        [10, 28],
        [22, 27],
        [34, 25],
        [44, 24],
        [52, 26],
        [60, 31],
        [68, 35],
        [76, 36],
      ],
      [
        [76, 36],
        [84, 30],
        [92, 24],
      ],
      [
        [92, 24],
        [86, 33],
        [81, 38],
        [77, 45],
        [73, 48],
        [67, 47],
        [61, 46],
        [56, 48],
        [53, 53],
        [51, 60],
        [47, 65],
        [42, 65],
        [36, 72],
        [30, 80],
        [26, 79],
      ],
      [
        [26, 79],
        [29, 70],
        [35, 59],
        [40, 50],
        [42, 42],
        [38, 37],
        [30, 32],
        [20, 29],
        [10, 28],
      ],
    ],
  },
  {
    // A swallow, with its tail in two.
    fret: 9,
    middle: [47, 42],
    scale: 0.2269,
    runs: [
      [
        [54, 8],
        [62, 16],
        [69, 23],
        [73, 27],
      ],
      [
        [78, 27],
        [78, 31],
        [76, 37],
        [73, 40],
        [66, 42],
        [64, 47],
        [66, 53],
        [69, 61],
        [67, 67],
        [59, 75],
        [50, 80],
        [40, 86],
        [29, 91],
      ],
      [
        [29, 91],
        [37, 83],
        [45, 74],
        [50, 66],
        [51, 56],
        [49, 46],
        [46, 40],
        [41, 36],
        [32, 35],
        [17, 35],
      ],
      [
        [17, 35],
        [26, 33],
        [30, 31],
      ],
      [
        [30, 31],
        [19, 28],
      ],
      [
        [19, 28],
        [30, 28],
        [42, 29],
        [53, 30],
        [58, 27],
        [58, 21],
        [56, 15],
        [53, 9],
      ],
    ],
  },
  {
    // An eagle, soaring.
    fret: 12,
    middle: [48, 51.5],
    scale: 0.2755,
    runs: [
      [
        [59, 6],
        [64, 9],
        [66, 17],
        [66, 28],
        [64, 38],
        [63, 45],
      ],
      [
        [63, 45],
        [66, 50],
        [69, 53],
      ],
      [
        [69, 53],
        [65, 56],
        [62, 59],
      ],
      [
        [62, 59],
        [64, 68],
        [66, 80],
        [66, 89],
        [62, 95],
        [57, 95],
        [53, 88],
        [50, 78],
        [48, 68],
        [48, 60],
        [49, 54],
      ],
      [
        [49, 54],
        [40, 53],
        [31, 52],
        [28, 48],
        [31, 44],
        [40, 44],
        [49, 46],
      ],
      [
        [49, 46],
        [48, 38],
        [49, 27],
        [52, 16],
        [55, 9],
        [59, 6],
      ],
    ],
  },
  {
    // A kite, turning, with a forked tail.
    fret: 15,
    middle: [43, 48.6],
    scale: 0.2078,
    runs: [
      [
        [44, 5],
        [49, 10],
        [53, 19],
        [57, 27],
        [57, 33],
        [56, 40],
        [58, 46],
        [62, 52],
        [67, 56],
        [66, 60],
        [60, 61],
        [54, 58],
      ],
      [
        [54, 58],
        [53, 64],
        [55, 72],
        [55, 80],
        [51, 89],
        [43, 96],
      ],
      [
        [43, 96],
        [44, 84],
        [43, 74],
        [42, 66],
        [42, 58],
        [39, 53],
        [33, 48],
        [26, 46],
        [17, 42],
      ],
      [
        [17, 42],
        [23, 41],
        [29, 41],
      ],
      [
        [29, 41],
        [26, 36],
        [22, 32],
      ],
      [
        [22, 32],
        [29, 35],
        [35, 40],
        [40, 43],
        [44, 38],
        [45, 28],
        [45, 18],
        [43, 8],
      ],
    ],
  },
  {
    // One coming down to land.
    fret: 17,
    middle: [49, 50],
    scale: 0.1507,
    runs: [
      [
        [48, 12],
        [54, 16],
        [62, 13],
      ],
      [
        [62, 13],
        [61, 21],
        [58, 28],
        [56, 35],
        [61, 45],
        [64, 57],
        [68, 65],
        [78, 70],
      ],
      [
        [78, 70],
        [70, 76],
        [65, 81],
        [57, 82],
        [53, 88],
      ],
      [
        [53, 88],
        [49, 83],
        [46, 77],
      ],
      [
        [46, 77],
        [40, 78],
        [33, 82],
        [23, 84],
      ],
      [
        [23, 84],
        [27, 76],
        [30, 64],
        [36, 53],
        [43, 42],
        [45, 33],
        [44, 24],
        [48, 12],
      ],
    ],
  },
  {
    // A small one, crossing.
    fret: 19,
    middle: [51, 43],
    scale: 0.1247,
    runs: [
      [
        [50, 10],
        [58, 11],
        [65, 18],
        [66, 27],
        [69, 33],
        [79, 36],
      ],
      [
        [79, 36],
        [75, 42],
        [69, 44],
        [62, 46],
        [61, 52],
        [64, 60],
        [64, 68],
        [58, 78],
        [50, 87],
        [44, 91],
        [41, 87],
      ],
      [
        [41, 87],
        [44, 76],
        [48, 67],
        [48, 57],
        [45, 47],
        [40, 43],
      ],
      [
        [40, 43],
        [31, 42],
        [24, 40],
        [23, 36],
        [28, 33],
        [40, 32],
        [49, 30],
      ],
      [
        [49, 30],
        [49, 20],
        [50, 10],
      ],
    ],
  },
  {
    // An owl, on a branch that isn't there.
    fret: 21,
    middle: [50, 49.5],
    scale: 0.1455,
    runs: [
      [
        [37, 10],
        [43, 14],
        [49, 12],
      ],
      [
        [49, 12],
        [55, 18],
        [59, 26],
        [64, 29],
        [65, 35],
        [62, 42],
        [60, 50],
        [59, 62],
        [59, 75],
        [60, 86],
        [56, 90],
      ],
      [
        [56, 90],
        [53, 84],
        [51, 78],
      ],
      [
        [51, 78],
        [47, 83],
        [43, 88],
        [40, 86],
      ],
      [
        [40, 86],
        [40, 76],
        [38, 64],
        [35, 52],
        [36, 40],
        [40, 30],
        [39, 21],
        [37, 10],
      ],
    ],
  },
  {
    // Another, looking the other way.
    fret: 24,
    middle: [54, 50.5],
    scale: 0.1247,
    runs: [
      [
        [49, 20],
        [60, 21],
        [71, 21],
      ],
      [
        [71, 21],
        [70, 29],
        [67, 33],
        [67, 45],
        [64, 58],
        [61, 70],
        [61, 79],
      ],
      [
        [61, 79],
        [41, 79],
      ],
      [
        [41, 79],
        [39, 66],
        [36, 52],
        [36, 42],
        [34, 38],
        [30, 37],
      ],
      [
        [30, 37],
        [33, 31],
        [41, 30],
        [47, 26],
        [49, 20],
      ],
    ],
  },
];
/** Each about its own middle, for whoever draws it to put in place. */
export const BIRDS = flock.map(({ fret, middle, scale, runs }) => ({
  fret,
  d: shape(
    runs,
    ([x, y]) => [fine((x - middle[0]) * scale), fine((y - middle[1]) * scale)],
    fine,
  ),
}));

/* A Fender FA-125CE, in black. */
const fenderBody = place([597, 384], 631, 0.4118);
const fenderHead = place([930, 1305], 144.7, 0.1505);
/** Measured down the photograph, before it was turned. */
const down = (runs: Point[][]) =>
  runs.map((run) =>
    run.map(([y, x]): Point => [(y - 960) / 1.04, (800 - x) / 1.04]),
  );
export const FENDER = {
  neck: {
    nut: 144.7,
    bridge: 631,
    end: 486,
    frets: 20,
    half: [16.6, 20.8],
    strings: [14.2, 20.6],
  } as Neck,
  at: fenderBody,
  body: shape(
    down([
      // The cutaway, which comes to a soft point before the waist.
      [
        [1130, 455],
        [1150, 473],
        [1170, 502],
        [1181, 545],
        [1177, 595],
        [1171, 630],
        [1181, 655],
        [1208, 667],
        [1240, 667],
        [1272, 660],
        [1304, 653],
        [1336, 650],
        [1368, 652],
        [1400, 658],
        [1440, 671],
        [1480, 690],
        [1520, 712],
        [1560, 733],
        [1600, 751],
        [1640, 762],
        [1680, 769],
        [1716, 772],
        [1752, 769],
        [1792, 760],
        [1832, 745],
        [1872, 719],
        [1908, 682],
        [1940, 632],
        [1962, 560],
        [1972, 480],
        [1973, 399],
        [1972, 320],
        [1962, 240],
        [1940, 164],
        [1908, 111],
        [1872, 76],
        [1832, 51],
        [1792, 36],
        [1752, 28],
        [1716, 26],
        [1680, 30],
        [1640, 39],
        [1600, 47],
        [1560, 60],
        [1520, 79],
        [1480, 100],
        [1440, 121],
        [1400, 139],
        [1368, 148],
        [1336, 152],
        [1304, 148],
        [1272, 142],
        [1240, 135],
        [1200, 132],
        [1160, 135],
        [1120, 145],
        [1085, 164],
        [1055, 196],
        [1038, 236],
        [1031, 290],
        [1030, 352],
      ],
    ]),
    fenderBody,
  ),
  head: shape(
    [
      [
        [930, 1200],
        [860, 1190],
        [790, 1162],
        [740, 1137],
        [700, 1120],
        [600, 1116],
        [480, 1111],
        [330, 1099],
        [240, 1086],
        [175, 1070],
      ],
      [
        [175, 1070],
        [148, 1112],
        [110, 1165],
        [80, 1220],
        [61, 1270],
        [58, 1308],
        [65, 1358],
        [90, 1420],
        [130, 1482],
        [175, 1545],
      ],
      [
        [175, 1545],
        [240, 1526],
        [330, 1508],
        [480, 1496],
        [600, 1494],
        [700, 1490],
        [740, 1473],
        [790, 1448],
        [860, 1420],
        [930, 1410],
      ],
    ],
    fenderHead,
  ),
  posts: (
    [
      [662, 1432],
      [492, 1432],
      [322, 1438],
      [322, 1178],
      [492, 1184],
      [662, 1184],
    ] as Point[]
  ).map(fenderHead),
  keys: (
    [
      [660, 1556],
      [490, 1558],
      [325, 1572],
      [325, 1046],
      [490, 1066],
      [660, 1066],
    ] as Point[]
  ).map(fenderHead),
  hole: { at: fenderBody([343, 384]), r: 36.5 },
  guard: shape(
    [
      [
        [230, 332],
        [228, 302],
        [250, 264],
        [290, 230],
        [340, 205],
        [400, 192],
        [460, 188],
        [498, 195],
        [520, 211],
        [546, 221],
        [561, 244],
        [562, 275],
        [553, 306],
        [538, 329],
        [522, 335],
      ],
    ],
    fenderBody,
  ),
  // Off a photograph of his: flat behind the saddle, scooped on both sides
  // of that, and a wing at each end that points at the neck.
  bridge:
    "M621.7 130.1V189.900C625 196 627.900 203 627.400 209.500C627 217 624.200 222 622.200 226.500C625 230.500 629.500 231 632.700 230C638 228.500 641 225.500 642.600 221.600C645.800 211 647 200 647.200 193Q648.800 160 647.200 127C647 120 645.800 109 642.600 98.400C641 94.500 638 91.500 632.700 90C629.500 89 625 89.500 622.200 93.500C624.200 98 627 103 627.400 110.500C627.900 117 625 124 621.700 130.100Z",
  dots: [3, 5, 7, 9, 12, 12, 15, 17, 19],
};

/* A Yamaha C40. */
const yamahaBody = place([1991, 0], 669.5, 0.3363);
const yamahaHead = place([980, 0], 152, 0.1465);
export const YAMAHA = {
  neck: {
    nut: 152,
    bridge: 669.5,
    end: 497,
    frets: 19,
    half: [19.5, 22.4],
    strings: [16.6, 22.2],
  } as Neck,
  at: yamahaBody,
  body: shape(
    both([
      [
        [1212, -60],
        [1214, -112],
        [1232, -174],
        [1260, -223],
        [1288, -254],
        [1316, -275],
        [1344, -289],
        [1372, -298],
        [1400, -303],
        [1428, -305],
        [1456, -304],
        [1484, -301],
        [1512, -295],
        [1540, -287],
        [1568, -279],
        [1596, -271],
        [1624, -266],
        [1652, -265],
        [1680, -271],
        [1708, -283],
        [1736, -299],
        [1764, -315],
        [1792, -331],
        [1820, -346],
        [1848, -359],
        [1876, -371],
        [1904, -381],
        [1932, -389],
        [1960, -394],
        [1988, -397],
        [2016, -398],
        [2044, -395],
        [2072, -391],
        [2100, -383],
        [2128, -373],
        [2156, -359],
        [2184, -341],
        [2212, -318],
        [2240, -288],
        [2268, -247],
        [2296, -189],
        [2322, -96],
        [2335, 0],
      ],
    ]),
    yamahaBody,
  ),
  // Slotted, with a crown cut into the end.
  head: shape(
    both([
      [
        [980, -133],
        [950, -139],
        [925, -160],
        [895, -192],
        [865, -210],
      ],
      // His has parallel sides.
      [
        [865, -210],
        [200, -210],
      ],
      [
        [200, -210],
        [184, -207],
        [165, -196],
        [150, -158],
        [124, -114],
        [84, -80],
      ],
      [
        [84, -80],
        [70, -66],
      ],
      [
        [78, -54],
        [57, -34],
        [42, -14],
        [38, 0],
      ],
    ]),
    yamahaHead,
  ),
  slots: [-1, 1].map((side) =>
    shape(
      (
        [
          [
            [345, 132],
            [785, 132],
          ],
          [
            [785, 132],
            [815, 126],
            [832, 99],
            [815, 72],
            [785, 66],
          ],
          [
            [785, 66],
            [345, 66],
          ],
          [
            [345, 66],
            [315, 72],
            [298, 99],
            [315, 126],
            [345, 132],
          ],
        ] as Point[][]
      ).map((run) => run.map(([x, y]): Point => [x, y * side])),
      yamahaHead,
    ),
  ),
  posts: (
    [
      [752, 99],
      [575, 99],
      [390, 99],
      [390, -99],
      [575, -99],
      [752, -99],
    ] as Point[]
  ).map(yamahaHead),
  keys: (
    [
      [765, 266],
      [585, 266],
      [405, 266],
      [405, -266],
      [585, -266],
      [765, -266],
    ] as Point[]
  ).map(yamahaHead),
  hole: { at: yamahaBody([1560, 0]), r: 33.7 },
};

/**
 * The first four frets, blown up over the neck, where the chord is shown.
 * `box` is x, y, width and height.
 */
const box = [182, -6, 214, 100] as const;
const from = 196;
export const LENS = {
  box,
  nut: from,
  frets: [1, 2, 3, 4].map((f) => n(from + (1 - 2 ** (-f / 12)) * 900)),
  /** A fingertip goes just behind its fret. */
  tip: (fret: number) => {
    const at = (f: number) => from + (1 - 2 ** (-f / 12)) * 900;
    return n(lerp(at(fret - 1), at(fret), 0.56));
  },
  string: (i: number) => n(box[1] + box[3] / 2 + 39 * (1 - i * 0.4)),
};
