/**
 * What the line turns into on the page about asking why: each is one stroke
 * that comes in along BASE and goes out along it, in the box that
 * `src/lib/line.ts` describes. The least that says what it is.
 */
import { BASE, WIDTH } from "./line";

type Point = [number, number];

const n = (value: number) => Math.round(value * 10) / 10;
const line = (list: Point[]) =>
  list.map(([x, y]) => `L${n(x)} ${n(y)}`).join("");
const stroke = (middle: string) => `M0 ${BASE}${middle}H${WIDTH}`;
const around = (
  [cx, cy]: Point,
  [rx, ry]: Point,
  from: number,
  to: number,
  count = 48,
): Point[] =>
  Array.from({ length: count + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / count) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
/** A small ball at rest on the line. */
const ball = (x: number, r: number) => `L${x} ${BASE}a${r} ${r} 0 1 0 -0.1 0`;

/** Up from the line into the hook, down the stem, and round the dot. */
export const QUESTION = stroke(
  "H214C286 240 292 150 294 84C297 4 346 -44 404 -44C466 -44 510 -2 508 54C505 122 404 122 402 190V204A18 18 0 0 0 402 240A18 18 0 0 0 402 204A18 18 0 0 1 402 240",
);

const cricket = () => {
  const stumps = [250, 288, 326]
    .map((x) =>
      line([
        [x, BASE],
        [x, 70],
        [x + 9, 70],
        [x + 9, BASE],
      ]),
    )
    .join("");
  // The bat stands on its toe, leaning a little.
  const lean = (9 * Math.PI) / 180;
  const tilt = ([x, y]: Point): Point => [
    470 + x * Math.cos(lean) - y * Math.sin(lean),
    BASE + x * Math.sin(lean) + y * Math.cos(lean),
  ];
  const bat = (
    [
      [-20, 0],
      [-25, -20],
      [-25, -158],
      [-7, -182],
      [-7, -262],
      [7, -262],
      [7, -182],
      [25, -158],
      [25, -20],
      [20, 0],
    ] as Point[]
  ).map(tilt);
  bat[0][1] = bat[9][1] = BASE;
  return stroke(`${stumps}${line(bat)}${ball(566, 17)}`);
};

const football = () => {
  const middle: Point = [400, 98];
  const r = BASE - middle[1];
  const corners = around(middle, [50, 50], 90, 450, 5);
  const edges = around(middle, [r, r], 90, 450, 5);
  const seams = corners.flatMap((corner, i): Point[] =>
    i ? [corner, edges[i], corner] : [corner],
  );
  return stroke(
    line([
      [400, BASE],
      ...around(middle, [r, r], 90, 450, 72),
      ...seams,
      [400, BASE],
    ]),
  );
};

const tennis = () => {
  const [cx, cy, rx, ry] = [380, 36, 76, 94];
  const inside = (x: number) => ry * Math.sqrt(1 - ((x - cx) / rx) ** 2);
  const across = (y: number) => rx * Math.sqrt(1 - ((y - cy) / ry) ** 2);
  // Down and up the long strings, then to and fro along the short ones.
  const long = [-48, -24, 0, 24, 48].flatMap((dx, i): Point[] => {
    const x = cx + dx;
    const ends: Point[] = [
      [x, cy + inside(x)],
      [x, cy - inside(x)],
    ];
    return i % 2 ? ends.reverse() : ends;
  });
  const short = [-60, -36, -12, 12, 36, 60].flatMap((dy, i): Point[] => {
    const y = cy + dy;
    const ends: Point[] = [
      [cx + across(y), y],
      [cx - across(y), y],
    ];
    return i % 2 ? ends.reverse() : ends;
  });
  const head = around([cx, cy], [rx, ry], 118, 118 + 304, 60);
  return stroke(
    `${line([
      [372, BASE],
      [372, 168],
      ...head,
      ...around([cx, cy], [rx, ry], 62, 118, 12),
      ...long,
      ...short,
      ...around([cx, cy], [rx, ry], 140, 62, 14),
      [388, 168],
      [388, BASE],
    ])}${ball(520, 20)}`,
  );
};

const cartoons = () => {
  const star = Array.from({ length: 9 }, (_, i): Point => {
    const a = ((90 + i * 45) * Math.PI) / 180;
    const r = i % 2 ? 17 : 56;
    return [400 + Math.cos(a) * r, 122 + Math.sin(a) * r];
  });
  return stroke(
    line([
      [296, BASE],
      [304, 208],
      [262, 208],
      [262, 36],
      [400, 36],
      [346, -34],
      [400, 36],
      [454, -34],
      [400, 36],
      [538, 36],
      [538, 208],
      [400, 208],
      ...star,
      [400, 208],
      [496, 208],
      [504, BASE],
    ]),
  );
};

const medicine = () =>
  stroke(
    "H150L164 222L178 240H204L222 160L244 268L258 240H400C300 168 262 110 268 52C274 -10 366 -26 400 40C434 -26 526 -10 532 52C538 110 500 168 400 240H542L556 160L578 268L592 240H618L632 222L646 240",
  );

const engineering = () => {
  const [cx, cy] = [400, 98];
  const TEETH = 10;
  const teeth: Point[] = [];
  for (let i = 0; i <= TEETH; i++) {
    const at = 90 + (i * 360) / TEETH;
    const on = (a: number, r: number): Point => [
      cx + Math.cos((a * Math.PI) / 180) * r,
      cy + Math.sin((a * Math.PI) / 180) * r,
    ];
    if (i) teeth.push(on(at - 11, 114), on(at - 7, 142));
    if (i < TEETH) teeth.push(on(at + 7, 142), on(at + 11, 114));
  }
  return stroke(
    line([
      [400, BASE],
      ...teeth,
      [400, BASE],
      ...around([cx, cy], [44, 44], 90, 450, 48),
      [400, BASE],
    ]),
  );
};

/** In the order they come, ending where they began. */
export const ASKED = [
  cricket(),
  football(),
  tennis(),
  cartoons(),
  medicine(),
  engineering(),
  QUESTION,
];
