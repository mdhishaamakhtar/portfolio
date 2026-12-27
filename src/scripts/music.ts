/*
 * Plays the story's tunes, a phrase to a tap. A tap into silence is heard at
 * once. A tap while something is playing never starts it over or piles up on
 * it: it adds a note that fits, and asks for the next phrase, which follows
 * in time. When the taps stop, so does the music.
 */
import {
  phrase,
  rung,
  sixteenth,
  type Sound,
  STEPS,
  type Tune,
  TUNES,
  voiceOf,
} from "../lib/score";
import {
  balance,
  clap,
  clock,
  coming,
  type Note,
  pace,
  pluck,
  thump,
} from "./sound";

let tune: Tune = TUNES.start;
let page = "start";
/** Where each page's tune has got to. It carries on when it's come back to. */
const reached: Record<string, number> = {};

/** When the phrase that is playing began, and when the last one asked for ends. */
let began = 0;
let ends = 0;
/** How many have followed on from each other without a break. */
let run = 0;
/** When the last note that was added falls, and which it was. */
let taken = 0;
let added = 0;
/** The chords being played, and from when. */
let chords: { from: number; index: number }[] = [];
let ringing: Note[] = [];

/** A person isn't exact, and doesn't press each note as hard. */
const loosely = (by: number) => (Math.random() - 0.5) * by;

const sound = (
  { midi, hands, on, gain, pan, short, sings }: Sound,
  when: number,
) => {
  const after = Math.max(0, when - (clock() ?? when));
  if (hands === "clap") return clap({ after, gain });
  if (hands === "thump") return thump({ after, gain });
  const note = pluck(midi!, {
    guitar: on === "acoustic" ? "martin" : "electric",
    tone: on === "acoustic" ? "wood" : on,
    after: Math.max(0, after + (after ? loosely(0.012) : 0)),
    gain: gain * (1 + loosely(0.16)),
    pan,
    sings,
  });
  if (!note) return;
  if (short) note.damp(note.start + short * sixteenth(tune), 0.03);
  else ringing.push(note);
};

/** Lets everything that has started by then die away. */
const settle = (when: number, gently: number) => {
  for (const note of ringing) if (note.start < when) note.damp(when, gently);
};

const lay = (when: number, joined: number) => {
  const index = reached[page] ?? 0;
  const length = sixteenth(tune) * STEPS;
  // The hand comes off for the next chord, so none ring into each other.
  settle(when, 0.07);
  ringing = ringing.filter((note) => note.start > when - 3);
  for (const each of phrase(tune, index, joined)) {
    sound(each, when + each.step * sixteenth(tune));
  }
  chords = [...chords.slice(-1), { from: when, index }];
  reached[page] = index + 1;
  ends = when + length;
  // Unless another follows, the last of it is let ring, but not for long.
  settle(ends + 0.25, 0.2);
};

/** A note in the chord that is sounding, on the next sixteenth. */
const add = (now: number) => {
  const step = sixteenth(tune);
  // One that is barely late is on time.
  let slot = Math.ceil((now - began) / step - 0.25);
  if (began + slot * step < taken + step * 0.9) slot += 1;
  const when = began + slot * step;
  if (when - now > step * 1.3) return;
  taken = when;
  const { index } =
    chords.findLast(({ from }) => from <= when + 0.001) ?? chords[0];
  const { chord } = tune.phrases[index % tune.phrases.length];
  const midi = rung(chord, [1, 2][added++ % 2]);
  sound(
    { step: 0, midi, on: voiceOf(tune), gain: 0.07, pan: 0.42 },
    Math.max(now, when),
  );
};

let owed = false;

/**
 * A tap. `at` is the phrase it should be, where the drawing has an order of
 * its own, and `joined` how many more are playing, if that isn't simply how
 * long the taps have been going on.
 */
export const play = ({ at, joined }: { at?: number; joined?: number } = {}) => {
  const now = clock();
  if (now === undefined) {
    // The very first tap can beat the guitars here. It is still played, if
    // they aren't long about it.
    if (!coming() || owed) return;
    owed = true;
    const asked = performance.now();
    const on = page;
    const look = window.setInterval(() => {
      const late = performance.now() - asked > 1500;
      if (clock() === undefined && !late) return;
      clearInterval(look);
      owed = false;
      if (!late && on === page) play({ at, joined });
    }, 20);
    return;
  }
  const length = sixteenth(tune) * STEPS;
  if (now > ends - 0.05) {
    if (at !== undefined) reached[page] = at;
    run = 0;
    began = now + 0.005;
    taken = began;
    chords = [];
    lay(began, joined ?? 0);
    return;
  }
  add(now);
  // The next is asked for once this one is well on its way. A flurry of taps
  // isn't owed one each, and it is soon over once they stop.
  if (ends - now > length * 0.6) return;
  if (at !== undefined) reached[page] = at;
  run += 1;
  lay(ends, joined ?? Math.min(run, tune.band.length - 1));
};

/** Another page. What was playing on the last one is let go. */
export const enter = (id: string) => {
  const now = clock();
  for (const note of ringing) note.damp(now, 0.09);
  ringing = [];
  ends = 0;
  page = id;
  tune = TUNES[id] ?? TUNES.start;
  // The echo keeps time with the tune.
  pace(sixteenth(tune) * 3);
  balance(tune.level);
};

/** One quiet note, for a hand that is drawing. */
export const trace = (i: number) => {
  const now = clock();
  if (now === undefined || now < taken + 0.09) return;
  taken = now;
  const midi = rung(tune.phrases[0].chord, i);
  sound({ step: 0, midi, on: "clean", gain: 0.06, pan: 0.1 }, now);
};

/** Seconds to a beat, to move in time with. */
export const beat = () => sixteenth(tune) * 4;
