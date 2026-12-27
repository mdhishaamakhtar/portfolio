/**
 * Packs the guitars for the story page, one small file to each.
 *
 *   node scripts/build-guitar.mjs <folder>
 *
 * The folder holds a folder of recordings to each guitar below; where each
 * comes from is in src/assets/guitar/README.md. A guitar that isn't there is
 * left as it was. Needs `ffmpeg` and `lame`.
 *
 * For each it takes the notes the story plays, starts them where the string
 * is let go, evens out how loud they are, measures how far from true they
 * are, and lays them end to end with a table of where each one starts.
 */
import { execFileSync } from "node:child_process";
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const RATE = 44100;
const GAP = 0.12;
const out = new URL("../src/assets/guitar/", import.meta.url).pathname;
const from = process.argv[2];

const STEPS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
/** "Eb3", "F#4": 60 is C4. */
const named = (name) => {
  const [, letter, bend, octave] = name.match(/^([a-g])([#b]?)(\d)/i);
  return (
    STEPS[letter.toLowerCase()] +
    (bend === "#" ? 1 : bend ? -1 : 0) +
    (Number(octave) + 1) * 12
  );
};
const guitars = {
  // Steel, a dreadnought. Every note there is, left to ring.
  martin: {
    midi: (file) => Number(file.match(/_(\d+)_/)?.[1]),
    keep: () => true,
    seconds: (midi) => Math.max(2.4, 4.4 - (midi - 40) * 0.05),
  },
  // Steel, an archtop. Short strokes in the middle.
  archtop: {
    midi: named,
    keep: (midi) => midi >= 48 && midi <= 75,
    seconds: () => 1.7,
  },
  // Electric, clean, through an amplifier. The first take of each note, hard.
  electric: {
    midi: (file) => (/^[A-G]#?\d_s\d_01\./.test(file) ? named(file) : 0),
    keep: (midi) => midi >= 40 && midi <= 71,
    seconds: (midi) => Math.max(2.4, 3.8 - (midi - 40) * 0.05),
  },
  // Nylon, a Spanish classical guitar. Every other note or so.
  spanish: {
    midi: named,
    keep: (midi) =>
      [40, 43, 45, 47, 50, 52, 54, 57, 59, 62, 64, 67].includes(midi),
    seconds: (midi) => Math.max(2.2, 3.6 - (midi - 40) * 0.05),
  },
};

const decode = (path) => {
  const raw = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      path,
      "-f",
      "f32le",
      "-ac",
      "1",
      "-ar",
      `${RATE}`,
      "-",
    ],
    { maxBuffer: 1 << 28 },
  );
  return new Float32Array(
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length),
  );
};

/** The Martin's notes stop early to save space, and say what to repeat. */
const loopOf = (path) => {
  if (!path.endsWith(".wav")) return;
  const b = readFileSync(path);
  for (let i = 12; i + 8 <= b.length;) {
    const size = b.readUInt32LE(i + 4);
    if (b.toString("latin1", i, i + 4) === "smpl" && b.readUInt32LE(i + 36)) {
      return [b.readUInt32LE(i + 52), b.readUInt32LE(i + 56)];
    }
    i += 8 + size + (size % 2);
  }
};

/** How far from true a note is, in cents, by how well it matches itself. */
const tuning = (x, midi) => {
  const period = RATE / (440 * 2 ** ((midi - 69) / 12));
  const start = Math.round(0.22 * RATE);
  const span = 8192;
  // Over several periods at once, so a part of a sample can be told.
  const times = Math.max(1, Math.floor(900 / period));
  const alike = (lag) => {
    let [ab, aa, bb] = [0, 0, 0];
    for (let i = start; i < start + span; i++) {
      ab += x[i] * x[i + lag];
      aa += x[i] ** 2;
      bb += x[i + lag] ** 2;
    }
    return ab / Math.sqrt(aa * bb);
  };
  // Within a third of a semitone, so it can't settle on a neighbour.
  const low = Math.floor(period * times * 0.981);
  const list = Array.from(
    { length: Math.ceil(period * times * 1.019) - low + 1 },
    (_, i) => alike(low + i),
  );
  const k = list.indexOf(Math.max(...list));
  const [a, b, c] = [list[k - 1] ?? list[k], list[k], list[k + 1] ?? list[k]];
  const lag = low + k + (0.5 * (a - c)) / (a - 2 * b + c || 1);
  return 1200 * Math.log2((period * times) / lag);
};

const table = JSON.parse(readFileSync(join(out, "notes.json"), "utf8"));
for (const [name, guitar] of Object.entries(guitars)) {
  const folder = join(from, name);
  if (!existsSync(folder)) continue;
  const files = readdirSync(folder)
    .filter((f) => /\.(wav|flac)$/.test(f))
    .map((file) => ({ file, midi: guitar.midi(file) }))
    .filter(({ midi }) => guitar.keep(midi))
    .sort((a, b) => a.midi - b.midi);
  let start = Math.round(GAP * RATE);
  const parts = [];
  table[name] = files.map(({ file, midi }) => {
    const samples = decode(join(folder, file));
    const loop = loopOf(join(folder, file));
    // Where the finger lets go: just before it first gets loud.
    const most = samples.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    const onset = Math.max(
      0,
      samples.findIndex((v) => Math.abs(v) > most * 0.05) - 60,
    );
    const seconds = Math.min(
      guitar.seconds(midi),
      loop ? Infinity : (samples.length - onset) / RATE,
    );
    const fall = 4 + (midi - 40) * 0.16; // decibels a second, once looping
    const whole = Float32Array.from(
      { length: Math.floor(seconds * RATE) },
      (_, i) => {
        const at = onset + i;
        const past = loop ? Math.max(0, at - loop[1]) : 0;
        const value = past
          ? samples[loop[0] + (past % (loop[1] - loop[0] + 1))]
          : (samples[at] ?? 0);
        const left = Math.min(1, (seconds - i / RATE) / 0.5);
        return value * 10 ** ((-(past / RATE) * fall) / 20) * left;
      },
    );
    // As loud as each other over the first half second.
    let power = 0;
    for (let i = 0; i < RATE / 2; i++) power += whole[i] ** 2 / (RATE / 2);
    const level = 0.1 / Math.sqrt(power);
    parts.push({ start, whole, level });
    const note = {
      midi,
      start: Number((start / RATE).toFixed(5)),
      length: Number(seconds.toFixed(3)),
      cents: Math.round(tuning(whole, midi)),
    };
    start += whole.length + Math.round(GAP * RATE);
    return note;
  });

  const all = new Int16Array(start);
  let most = 0;
  for (const { start: s, whole, level } of parts) {
    whole.forEach((v, i) => {
      most = Math.max(most, Math.abs(v * level));
      all[s + i] = Math.round(Math.max(-1, Math.min(1, v * level)) * 32767);
    });
  }
  const raw = join(out, "guitar.raw");
  writeFileSync(raw, Buffer.from(all.buffer));
  execFileSync("lame", [
    ...["--quiet", "-r", "-s", "44.1", "--bitwidth", "16", "--signed"],
    ...["--little-endian", "-m", "m", "-b", "96", "-q", "0"],
    ...[raw, join(out, `${name}.mp3`)],
  ]);
  rmSync(raw);
  const off = table[name].map((n) => `${n.midi}:${n.cents}`).join(" ");
  console.log(
    `${name}: ${parts.length} notes, ${(start / RATE).toFixed(1)}s, loudest ${most.toFixed(2)}, cents ${off}`,
  );
}
writeFileSync(join(out, "notes.json"), `${JSON.stringify(table, null, 2)}\n`);
