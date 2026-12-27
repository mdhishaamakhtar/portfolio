/**
 * Paints the quilted maple on the PRS, its top and the face of its head.
 *
 *   node scripts/build-quilt.mjs
 *
 * Quilt is a trick of the light: the fibres rise and fall, so they shine
 * where they lean towards you and go dark where they lean away, with a bright
 * line wherever they turn over. So this makes a rippled sheet and lights it,
 * then stains it: charcoal, burnt orange, and cherry at the edge. The sizes
 * and the colours are off a photograph of the finish. The wood is made up.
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

/** How high the fibres stand. Pillows, longer across the strings than along. */
const height = (x, y, size, seed) => {
  // Nothing in wood is on a grid, so everything is pushed about first.
  const wx =
    x + noise(x / (size * 1.9), y / (size * 1.5), seed + 1) * size * 0.5;
  const wy =
    y + noise(x / (size * 1.2), y / (size * 1.9), seed + 2) * size * 0.75;
  return (
    noise(wx / (size * 0.95), wy / (size * 1.45), seed + 3) +
    0.36 * noise(wx / (size * 0.5), wy / (size * 0.85), seed + 4) +
    0.07 * noise(wx / (size * 0.26), wy / (size * 0.5), seed + 5)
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

const paint = async ({ name, shape, box, size, seed, stain }) => {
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
  const step = size * 0.06;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const [x, y] = [left + px / FINE, top + py / FINE];
      const at = (dx, dy) => height(x + dx, y + dy, size, seed);
      const [here, before, after] = [at(0, 0), at(-step, 0), at(step, 0)];
      const lean =
        ((after - before) / (2 * step)) * size +
        0.3 * ((at(0, step) - at(0, -step)) / (2 * step)) * size;
      const turn = ((before + after - 2 * here) / step ** 2) * size ** 2;
      // Dark where it leans away, and only so bright where it leans in.
      let light = 0.88 + 0.43 * Math.tanh(lean * 0.72 + 0.14);
      // The bright line is thin, and only on the side that's lit.
      light += 0.42 * Math.max(0, Math.tanh(-turn * 0.032 - 0.5));
      // Some of the board is figured more than the rest.
      light = 0.9 + (light - 0.9) * (1 + 0.4 * noise(x / 60, y / 60, seed + 6));
      // The grain runs with the strings, and the pores are finer still.
      light *=
        1 +
        0.04 * noise(x / 9, y / 0.4, seed + 7) +
        0.04 * noise(x / 3, y / 0.27, seed + 8);
      const i = py * w + px;
      // The stain didn't go in evenly, so its edge wanders with the wood.
      const depth =
        far[i] / FINE +
        noise(x / 26, y / 26, seed + 9) * size * 0.22 +
        lean * size * 0.05;
      const colour = between(colours, depth);
      colour.forEach((c, k) => {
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
    name: "quilt-top.webp",
    shape: PRS.body,
    box: [432, 14, 796, 302],
    size: 11.5,
    seed: 11,
    stain: [
      [0, "#4b090d"],
      [6, "#5c0f0f"],
      [13, "#6b1f0e"],
      [20, "#6a2f12"],
      [29, "#4d3a35"],
      [38, "#4f484f"],
      [90, "#5b545d"],
    ],
  }),
  paint({
    name: "quilt-head.webp",
    shape: PRS.head,
    box: [12, 122, 134, 198],
    size: 6,
    seed: 5,
    stain: [
      [0, "#560a0f"],
      [5, "#6c1511"],
      [11, "#6e2c1b"],
      [18, "#5a4348"],
    ],
  }),
]);
