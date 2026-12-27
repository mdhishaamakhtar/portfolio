/*
 * The story's guitars, all of them real (see src/assets/guitar), and
 * the leaves they are played under. They are fetched the first time someone
 * presses something with the sound on, and not before. The switch at the
 * top turns it all off.
 */
import archtop from "../assets/guitar/archtop.mp3?url";
import electric from "../assets/guitar/electric.mp3?url";
import martin from "../assets/guitar/martin.mp3?url";
import table from "../assets/guitar/notes.json";
import spanish from "../assets/guitar/spanish.mp3?url";

const KEY = "story-sound";
/** Everything goes through this. It is meant to be under a conversation. */
const LEVEL = 0.52;

let context: AudioContext | undefined;
let out: GainNode | undefined;
let hiss: AudioBuffer | undefined;
let on = true;
try {
  on = localStorage.getItem(KEY) !== "off";
} catch {
  // Nowhere to remember it, so it is on for this visit.
}

/** The context, once the page is allowed one and the sound is on. */
const ready = () => {
  if (!on || navigator.userActivation?.hasBeenActive === false) return;
  if (!context) {
    context = new AudioContext();
    out = context.createGain();
    out.gain.value = LEVEL;
    out.connect(context.destination);
    void fetchAll(context);
  }
  if (context.state !== "running") void context.resume();
  return { context, out: out! };
};
// Phones only let sound start from inside a press, so be ready by then.
for (const type of ["pointerup", "keydown"]) {
  window.addEventListener(type, () => void ready(), { capture: true });
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) void context?.suspend();
  else if (on) void context?.resume();
});

export const isOn = () => on;
export const setOn = (to: boolean) => {
  on = to;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // As above.
  }
  if (on) ready();
  else void context?.suspend();
};

const noise = (context: AudioContext) => {
  if (!hiss) {
    const { sampleRate } = context;
    hiss = context.createBuffer(1, sampleRate * 2, sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return hiss;
};

/* The guitars. Each is one recording, with a table of where its notes are. */
export type Guitar = keyof typeof table;
const files: Record<Guitar, string> = { martin, archtop, electric, spanish };
const recordings: Partial<
  Record<Guitar, { buffer: AudioBuffer; late: number }>
> = {};

const fetching: Partial<Record<Guitar, Promise<void>>> = {};
const fetchOne = (context: AudioContext, name: Guitar) =>
  (fetching[name] ??= fetchNow(context, name).finally(
    () => delete fetching[name],
  ));
const fetchNow = async (context: AudioContext, name: Guitar) => {
  if (recordings[name]) return;
  try {
    const response = await fetch(files[name]);
    if (!response.ok) return;
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    // Some browsers leave a little silence at the head of an MP3, which
    // would make every note late. Find where the first one really is.
    const data = buffer.getChannelData(0);
    const first = data.findIndex((v) => Math.abs(v) > 0.02);
    const late = first / buffer.sampleRate - table[name][0].start;
    recordings[name] = { buffer, late: late > 0.006 ? late - 0.002 : 0 };
  } catch {
    // It stays quiet. The story doesn't need it.
  }
};
const fetchAll = async (context: AudioContext) => {
  // The one that plays first, first.
  await fetchOne(context, "martin");
  await fetchOne(context, "archtop");
};

/** Another guitar, fetched when it is picked up. */
export const pickUp = (name: Guitar) => {
  const audio = ready();
  if (audio && !recordings[name]) void fetchOne(audio.context, name);
};
/** Whether it is here, and the sound has started. */
export const inHand = (name: Guitar) =>
  context?.state === "running" && Boolean(recordings[name]);

/** Where they're played: outdoors, with no walls near. */
let clearing: AudioNode | undefined;
const outdoors = (context: AudioContext, out: AudioNode) => {
  if (clearing) return clearing;
  const input = context.createGain();
  const low = context.createBiquadFilter();
  low.type = "highpass";
  low.frequency.value = 65;
  input.connect(low).connect(out);
  // A soft wash that dulls as it goes.
  const { sampleRate } = context;
  const length = Math.round(sampleRate * 2);
  const air = context.createBuffer(2, length, sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = air.getChannelData(side);
    let dull = 0;
    for (let i = Math.round(sampleRate * 0.02); i < length; i++) {
      const left = 1 - i / length;
      dull += (Math.random() * 2 - 1 - dull) * (0.04 + 0.4 * left ** 2);
      data[i] = dull * left ** 3.2;
    }
  }
  const echo = context.createConvolver();
  echo.buffer = air;
  const amount = context.createGain();
  amount.gain.value = 0.22;
  low.connect(echo).connect(amount).connect(out);
  clearing = input;
  return clearing;
};

export interface Note {
  /** When it sounds, on the audio clock. */
  start: number;
  /** Lays a finger on the string, now or at a time. */
  damp: (when?: number, gently?: number) => void;
}

/** A note on one of them: how hard, how soon, where, and how far off true. */
export const pluck = (
  midi: number,
  {
    guitar = "martin" as Guitar,
    gain = 0.2,
    after = 0,
    pan = 0,
    cents = 0,
    // Which recording to use: the nearest in pitch, or the next nearest.
    other = Math.random() < 0.3,
    /** With the edge of the string left on it, for a tune. */
    sharp = false,
  } = {},
): Note | undefined => {
  const audio = ready();
  const recording = recordings[guitar];
  if (!audio || !recording) return;
  const { context, out } = audio;
  const start = context.currentTime + after;
  // The same recording twice running is what gives a machine away.
  const near = [...table[guitar]].sort(
    (a, b) => Math.abs(a.midi - midi) - Math.abs(b.midi - midi),
  );
  const note = near[other && Math.abs(near[1].midi - midi) <= 3 ? 1 : 0];
  const source = context.createBufferSource();
  source.buffer = recording.buffer;
  const rate = 2 ** ((midi - note.midi) / 12 + (cents - note.cents) / 1200);
  source.playbackRate.value = rate;
  // A string played softly is a duller one, not only a quieter one.
  const soft = context.createBiquadFilter();
  soft.type = "lowpass";
  soft.Q.value = 0.3;
  soft.frequency.value = sharp ? 15000 : Math.min(12000, 4200 + gain * 40000);
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(gain, start + 0.002);
  const place = context.createStereoPanner();
  place.pan.value = pan;
  // A tune has to cut through the picking under it.
  const edge = context.createBiquadFilter();
  edge.type = "highshelf";
  edge.frequency.value = 2200;
  edge.gain.value = sharp ? 4.5 : 0;
  source
    .connect(soft)
    .connect(edge)
    .connect(volume)
    .connect(place)
    .connect(outdoors(context, out));
  source.start(start, note.start + recording.late, note.length);
  return {
    start,
    damp: (when = context.currentTime, gently = 0.05) => {
      const at = Math.max(when, context.currentTime);
      volume.gain.cancelScheduledValues(at);
      volume.gain.setTargetAtTime(0, at, gently);
      source.stop(at + gently * 8);
    },
  };
};

/**
 * The same note on a twelve-string: two strings to a course, the low ones
 * an octave apart, never quite together and never quite in tune.
 */
export const pluckTwelve = (
  midi: number,
  { gain = 0.1, after = 0, pan = 0 } = {},
): (Note | undefined)[] => [
  pluck(midi, {
    gain: gain * 0.8,
    after,
    pan: pan - 0.12,
    cents: -4,
    other: false,
  }),
  pluck(midi < 59 ? midi + 12 : midi, {
    gain: gain * 0.62,
    after: after + 0.006 + Math.random() * 0.007,
    pan: pan + 0.12,
    cents: 5,
    other: true,
  }),
];

/** The audio clock, once there is one, and a guitar to play. */
export const clock = () => {
  const audio = ready();
  return audio?.context.state === "running" && recordings.martin
    ? audio.context.currentTime
    : undefined;
};

/** A crackle of dry leaves: many tiny ones, thick in the middle. */
export const leaves = (amount = 0.5) => {
  const grains = Math.round(8 + amount * 22);
  const long = 0.5 + amount * 0.9;
  for (let i = 0; i < grains; i++) {
    const when = (Math.random() + Math.random()) / 2;
    brush({
      pitch: 2600 + Math.random() * 3600,
      width: 1.2,
      gain: (0.012 + Math.random() * 0.03) * (0.4 + amount),
      long: 0.02 + Math.random() * 0.05,
      after: when * long,
    });
  }
};

/** A page going over: it lifts, and it lands. */
export const rustle = () => {
  const pitch = 1900 + Math.random() * 1100;
  brush({ pitch, width: 0.7, gain: 0.09, long: 0.13 });
  brush({
    pitch: pitch * 0.6,
    width: 0.8,
    gain: 0.07,
    long: 0.07,
    after: 0.11,
  });
};

/** Hands together: a few palms, not quite at once. */
export const clap = ({ gain = 0.1, after = 0 } = {}) => {
  for (const [late, part] of [
    [0, 0.6],
    [0.011, 0.7],
    [0.023, 1],
  ]) {
    brush({
      pitch: 1350 + Math.random() * 250,
      width: 1.1,
      gain: gain * part,
      long: part === 1 ? 0.13 : 0.03,
      after: after + late,
    });
  }
};

/** A palm on the guitar's body, to dance to. */
export const thump = ({ gain = 0.2, after = 0 } = {}) => {
  const audio = ready();
  if (!audio) return;
  const { context, out } = audio;
  const start = context.currentTime + after;
  const skin = context.createOscillator();
  skin.frequency.setValueAtTime(125, start);
  skin.frequency.exponentialRampToValueAtTime(52, start + 0.09);
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(gain, start + 0.004);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
  skin.connect(volume).connect(out);
  skin.start(start);
  skin.stop(start + 0.21);
};

/** One short breath of noise, for the leaves and the claps. */
const brush = ({
  pitch = 2400,
  width = 0.8,
  gain = 0.12,
  after = 0,
  long = 0.09,
} = {}) => {
  const audio = ready();
  if (!audio) return;
  const { context, out } = audio;
  const start = context.currentTime + after;
  const source = context.createBufferSource();
  source.buffer = noise(context);
  const band = context.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = pitch;
  band.Q.value = width;
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(gain, start + long * 0.25);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + long);
  source.connect(band).connect(volume).connect(out);
  source.start(start, Math.random() * 1.5, long);
};
