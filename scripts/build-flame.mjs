/**
 * Paints the flamed maple on the PRS, its top and the face of its head.
 *
 *   node scripts/build-flame.mjs
 *
 * Flame is a trick of the light: the fibres wave as they grow, so they shine
 * where they lean towards you and go dark where they lean away, with a bright
 * line wherever they turn over. So this makes a rippled sheet and lights it,
 * then stains it: charcoal, burnt orange, and cherry at the edge. The top is
 * one board split and opened like a book, so the stripes meet at a seam down
 * the middle, nearly mirrored. Which way the stripes go, how far apart they
 * are and where each colour starts are off a photograph of his own. It is lit
 * lower than the photograph, and deeper, because he likes it dark. The head
 * of his own is plain red, but he prefers it with the burst.
 */
import sharp from "sharp";
import { PRS } from "../src/lib/guitar.ts";

/** Pixels to a unit of the drawing: enough for a big, sharp screen. */
const FINE = 4;
const out = (name) =>
  new URL(`../src/assets/guitar/${name}`, import.meta.url).pathname;

const hash = (x, y, seed) => {
  let h = (x * 374761393 + y * 668265263 + seed * 144269) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const noise = (x, y, seed) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [smooth(x - i), smooth(y - j)];
  const mix = (a, b, t) => a + (b - a) * t;
  return (
    mix(
      mix(hash(i, j, seed), hash(i + 1, j, seed), u),
      mix(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), u),
      v,
    ) *
      2 -
    1
  );
};

/** How much the stripes lean towards the seam. */
const LEAN = 0.055;

/**
 * How high the fibres stand: stripes, with rounder swells pushing up between
 * them, which is what gives it the depth of a quilt.
 */
const height = (x, y, wide, seam) => {
  const out = Math.abs(y - seam);
  const side = y < seam ? 0 : 40;
  // No stripe is quite straight, or quite the same on both halves.
  const along =
    x +
    LEAN * out +
    3 * noise(x / 40, out / 34, 21 + side) +
    2.6 * noise(x / 17, out / 17, 22 + side);
  return (
    0.85 * noise(along / wide, out / 26, 31) +
    0.5 * noise(along / (wide * 0.7), out / 17, 32 + side) +
    0.5 * noise(along / (wide * 1.7), out / 13, 33 + side) +
    0.07 * noise(along / (wide * 0.3), out / 9, 34 + side)
  );
};

const channels = (hex) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const between = (stops, at) => {
  const k = stops.findIndex(([to]) => at < to);
  if (k === 0) return stops[0][1];
  if (k < 0) return stops.at(-1)[1];
  const [[a, from], [b, to]] = [stops[k - 1], stops[k]];
  const t = smooth((at - a) / (b - a));
  return from.map((c, i) => c + (to[i] - c) * t);
};

/** `wide` is about how wide a stripe is, and `seam` where two boards meet. */
const paint = async ({ name, shape, box, wide, seam, stain }) => {
  const [left, top, right, bottom] = box;
  const [w, h] = [(right - left) * FINE, (bottom - top) * FINE];
  // How far in from the edge each point is, in units.
  const inside = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${left} ${top} ${right - left} ${bottom - top}"><path d="${shape}" fill="#fff"/></svg>`,
    ),
  )
    .extractChannel("red")
    .raw()
    .toBuffer();
  const far = new Float32Array(w * h);
  const [near, across] = [1, Math.SQRT2];
  for (let i = 0; i < far.length; i++) far[i] = inside[i] > 127 ? 1e6 : 0;
  const least = (i, j, by) => {
    if (far[j] + by < far[i]) far[i] = far[j] + by;
  };
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      least(i, i - 1, near);
      least(i, i - w, near);
      least(i, i - w - 1, across);
      least(i, i - w + 1, across);
    }
  }
  for (let y = h - 2; y > 0; y--) {
    for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      least(i, i + 1, near);
      least(i, i + w, near);
      least(i, i + w + 1, across);
      least(i, i + w - 1, across);
    }
  }

  const colours = stain.map(([at, hex]) => [at, channels(hex)]);
  const pixels = Buffer.alloc(w * h * 3);
  const step = wide * 0.1;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const [x, y] = [left + px / FINE, top + py / FINE];
      const i = py * w + px;
      const [here, before, after] = [0, -step, step].map((by) =>
        height(x + by, y, wide, seam),
      );
      const lean = ((after - before) / (2 * step)) * wide;
      const turn = ((before + after - 2 * here) / step ** 2) * wide ** 2;
      // Dark where it leans away, and only so bright where it leans in.
      let light = 0.9 + 0.46 * Math.tanh(lean * 0.66 + 0.12);
      // The bright line is thin, and only where it turns over.
      light += 0.42 * Math.max(0, Math.tanh(-turn * 0.034 - 0.42));
      // Some of the board is figured more than the rest.
      light = 0.88 + (light - 0.88) * (1 + 0.35 * noise(x / 46, y / 40, 36));
      // The grain runs with the strings, and the pores are finer still.
      light *=
        1 +
        0.045 * noise(x / 9, y / 0.4, 43) +
        0.045 * noise(x / 3, y / 0.27, 44) -
        0.2 * Math.max(0, 1 - Math.abs(y - seam) / 0.4);
      // The stain didn't go in evenly: further along some stripes than others.
      const depth =
        far[i] / FINE +
        wide * 0.625 * noise(x / (wide * 5), y / (wide * 5), 41) +
        wide * 0.54 * noise(x / (wide * 0.54), y / (wide * 6), 42) -
        lean * wide * 0.16;
      between(colours, depth).forEach((c, k) => {
        pixels[i * 3 + k] = Math.max(0, Math.min(255, c * light));
      });
    }
  }
  const info = await sharp(pixels, {
    raw: { width: w, height: h, channels: 3 },
  })
    .sharpen({ sigma: 1.4, m1: 0.4, m2: 1.6 })
    .webp({ quality: 84, effort: 6 })
    .toFile(out(name));
  console.log(name, `${w}x${h}`, `${Math.round(info.size / 1024)} KB`);
};

await Promise.all([
  paint({
    name: "flame-top.webp",
    shape: PRS.body,
    box: [428, 22, 790, 292],
    wide: 5.6,
    seam: 159,
    stain: [
      [0, "#4d0810"],
      [6, "#650c13"],
      [13, "#77180d"],
      [21, "#7f330e"],
      [31, "#69381c"],
      [42, "#51423a"],
      [55, "#4b4548"],
      [90, "#544e55"],
    ],
  }),
  paint({
    name: "flame-head.webp",
    shape: PRS.head,
    box: [12, 122, 134, 198],
    wide: 2.8,
    // One piece, so the middle of the board is somewhere off it.
    seam: 60,
    stain: [
      [0, "#560a0f"],
      [5, "#6c1511"],
      [11, "#6e2c1b"],
      [18, "#5a4348"],
    ],
  }),
]);
