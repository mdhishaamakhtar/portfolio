/*
 * Plays the score for as long as the page is open and the sound is on.
 * Notes are handed to the audio clock a moment before they are due, so
 * nothing the page is doing can make them late. Whatever is touched is
 * played by another guitar, in time and in the chord.
 */
import {
  at,
  barAt,
  DISCO,
  type Part,
  PARTS,
  PIECE,
  type Piece,
  rung,
} from "../lib/score";
import {
  clap,
  clock,
  leaves,
  type Note,
  pluck,
  pluckTwelve,
  thump,
} from "./sound";

/** What is being played, and how long an eighth note of it is. */
let piece: Piece = PIECE;
const eighthOf = ({ tempo }: Piece) => 60 / tempo / 2;
let eighth = eighthOf(piece);
let part: Part = PARTS.start;
let step = 0;
let next = 0;
let began = 0;
let stir = 0;
let ringing: Note[] = [];
/** When the last note that was touched falls. */
let taken = 0;
/** How far the twelve-string has come in, from 0 to 1. */
let joined = 0;

/** A person isn't exact, and doesn't press each note as hard. */
const loosely = (by: number) => (Math.random() - 0.5) * by;

const play = (midi: number, options: Parameters<typeof pluck>[1]) => {
  const note = pluck(midi, options);
  if (note) ringing.push(note);
};

/** The hand comes off for the next chord, so none ring into each other. */
const change = (when: number) => {
  for (const note of ringing) {
    if (note.start < when - 0.01) note.damp(when, 0.09);
  }
  ringing = ringing.filter((note) => note.start >= when - 0.01);
};

window.setInterval(() => {
  const now = clock();
  if (now === undefined) return;
  if (!began) began = now;
  // The first note, or the first after a silence.
  if (next < now - 0.1) next = now + 0.1;
  // It fades up from nothing, over the first few bars.
  const swell = Math.min(1, 0.1 + (now - began) / 13);
  while (next < now + 0.28) {
    if (step % piece.bar === 0) change(next);
    const { six, twelve, chop, tune, hands } = at(piece, step, part);
    const after = Math.max(0, next - now);
    if (six) {
      play(six, {
        after: Math.max(0, after + loosely(0.012)),
        // The thumb leans on the bass a little.
        gain: (step % piece.bar === 0 ? 0.14 : 0.105 + loosely(0.025)) * swell,
        pan: 0.22,
      });
    }
    // The twelve-string takes four bars to come up, and two to go.
    joined = part.twelve
      ? Math.min(1, joined + 1 / (piece.bar * 4))
      : Math.max(0, joined - 1 / (piece.bar * 2));
    twelve?.forEach((midi, i) => {
      const gain = (0.082 + loosely(0.014)) * swell * joined;
      // Rolled slowly, not struck.
      for (const note of pluckTwelve(midi, {
        after: after + i * 0.034,
        gain,
        pan: -0.35,
      })) {
        if (note) ringing.push(note);
      }
    });
    // Short, dry strokes, out of the way on the left.
    chop?.forEach((midi, i) => {
      const from = after + i * 0.011;
      const note = pluck(midi, {
        guitar: "archtop",
        after: from,
        gain: (0.045 + loosely(0.012)) * swell,
        pan: -0.55,
      });
      note?.damp(note.start + 0.16, 0.05);
    });
    if (hands === "t") thump({ after, gain: 0.13 * swell });
    if (hands === "c") clap({ after, gain: 0.075 * swell });
    if (tune) {
      play(tune, {
        after,
        gain: (0.15 + loosely(0.02)) * swell,
        pan: 0.05,
        sharp: true,
      });
    }
    step += 1;
    next += eighth;
  }
  if (part.leaves && now > stir) {
    if (stir) leaves(0.15 + Math.random() * 0.3);
    stir = now + 5 + Math.random() * 7;
  }
}, 60);

/** Who is playing now. They come in on the next note. */
export const enter = (id: string) => {
  part = PARTS[id] ?? {};
  const now = clock();
  const wanted = part.dance ? DISCO : PIECE;
  if (wanted !== piece) {
    // Another piece altogether, from the top.
    piece = wanted;
    eighth = eighthOf(piece);
    step = 0;
    joined = part.dance ? 0.7 : 0;
    if (now !== undefined) {
      for (const note of ringing) note.damp(now, 0.06);
      ringing = [];
      next = now + 0.18;
      taken = 0;
    }
  }
  // Nobody else plays while the visitor does.
  if (!part.six && !part.twelve && now !== undefined) change(now + 0.05);
};
export const grow = (to: Part) => {
  part = to;
};

/** The next sixteenth, and the chord it falls in. */
const slot = () => {
  const now = clock();
  if (now === undefined || !next) return;
  // It sounds on the next sixteenth, but no two are closer than an eighth,
  // and a flurry of taps doesn't queue up: the piece stays in front.
  const sixteenth = eighth / 2;
  let when = next + Math.ceil((now + 0.01 - next) / sixteenth) * sixteenth;
  if (when < taken + eighth - 0.001) when = taken + eighth;
  if (when - now > eighth * 4) return;
  taken = when;
  const bar = barAt(piece, step + Math.floor((when - next) / eighth + 0.001));
  return { after: when - now, bar };
};

/** A note `i` steps up the chord, on the beat. */
export const touch = (i: number, gain = 0.095) => {
  const free = slot();
  if (free) play(rung(free.bar, i), { gain, after: free.after, pan: 0.1 });
};

/**
 * Brings the music home: the round starts again from its first chord, on
 * the next beat, with that chord rolled out in full.
 */
export const home = () => {
  const now = clock();
  if (now === undefined || !next) return;
  while (next - eighth > now + 0.06) next -= eighth;
  change(next);
  // Anything already lined up for later was for the old place.
  for (const note of ringing) note.damp(now, 0.01);
  ringing = [];
  step = 0;
  taken = next + eighth;
  piece.round[0].notes.forEach((midi, i) =>
    play(midi, { gain: 0.13, after: Math.max(0, next - now) + i * 0.06 }),
  );
};

/** Seconds to a beat of whatever is playing, to move in time with. */
export const beat = () => (piece === DISCO ? eighth * 4 : eighth * 2);
