/*
 * The story's guitars, all of them real (see src/assets/guitar), and the
 * few other things that make a noise. They are fetched once the page has
 * nothing better to do, so that the first tap can be heard as it lands. The
 * switch at the top turns it all off, and then nothing is fetched.
 */
import electric from "../assets/guitar/electric.mp3?url";
import martin from "../assets/guitar/martin.mp3?url";
import type { Instrument } from "../lib/score";
import table from "../assets/guitar/notes.json";
import spanish from "../assets/guitar/spanish.mp3?url";

const KEY = "story-sound";
/** Everything goes through this. */
const LEVEL = 1.1;

let context: AudioContext | undefined;
let out: GainNode | undefined;
/** The guitars, apart from the leaves and the rest. */
let band: GainNode | undefined;
let level = 1;
/** Brings what is about to be played level with every other page. */
export const balance = (to: number) => {
  level = to;
  if (context && band) band.gain.setTargetAtTime(to, context.currentTime, 0.03);
};
let hiss: AudioBuffer | undefined;
let on = true;
try {
  on = localStorage.getItem(KEY) !== "off";
} catch {
  // Nowhere to remember it, so it is on for this visit.
}

/** Sets it all up, without a sound. That can be done before a press. */
const make = () => {
  if (context) return;
  context = new AudioContext({ latencyHint: "interactive" });
  out = context.createGain();
  out.gain.value = LEVEL;
  // However many are playing, it never gets rough.
  const ceiling = context.createDynamicsCompressor();
  ceiling.threshold.value = -9;
  ceiling.ratio.value = 6;
  ceiling.attack.value = 0.002;
  ceiling.release.value = 0.16;
  out.connect(ceiling).connect(context.destination);
  band = context.createGain();
  band.gain.value = level;
  band.connect(out);
  indoors(context, band);
};
/** The context, once the page is allowed one and the sound is on. */
const ready = () => {
  if (!on || navigator.userActivation?.hasBeenActive === false) return;
  make();
  if (context!.state !== "running") void context!.resume();
  return { context: context!, out: out! };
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
  if (on) {
    ready();
    void fetchAll();
  } else void context?.suspend();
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
const files: Record<Guitar, string> = { martin, electric, spanish };
const recordings: Partial<
  Record<Guitar, { buffer: AudioBuffer; late: number }>
> = {};

const fetching: Partial<Record<Guitar, Promise<void>>> = {};
const fetchOne = (name: Guitar) =>
  (fetching[name] ??= fetchNow(name).finally(() => delete fetching[name]));
// Reading a recording needs no permission. Only playing one does.
let reader: OfflineAudioContext | undefined;
const fetchNow = async (name: Guitar) => {
  if (recordings[name]) return;
  reader ??= new OfflineAudioContext(1, 1, 44100);
  try {
    const response = await fetch(files[name]);
    if (!response.ok) return;
    const buffer = await reader.decodeAudioData(await response.arrayBuffer());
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
const fetchAll = async () => {
  // The one that plays first, first.
  await fetchOne("electric");
  await fetchOne("martin");
};
{
  const saving = (navigator as { connection?: { saveData?: boolean } })
    .connection?.saveData;
  const idle =
    window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 300));
  if (on && !saving) {
    idle(() => {
      make();
      void fetchAll();
    });
  }
}

/** Another guitar, fetched when it is picked up. */
export const pickUp = (name: Guitar) => {
  if (on && !recordings[name]) void fetchOne(name);
};
/** Whether it is here, and the sound has started. */
export const inHand = (name: Guitar) =>
  context?.state === "running" && Boolean(recordings[name]);

/* How the guitars are set. Each is one pedal board, made when it is first
   stepped on, that every note played through it shares. */
export type Tone = Exclude<Instrument, "acoustic"> | "wood" | "held";
/** How long the echo takes to come back, in seconds. */
let gap = 0.4;
let delays: DelayNode[] = [];
export const pace = (seconds: number) => {
  gap = seconds;
  for (const delay of delays) delay.delayTime.value = seconds;
};

const filter = (
  context: AudioContext,
  type: BiquadFilterType,
  frequency: number,
  gain = 0,
  q = 0.7,
) => {
  const node = context.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.gain.value = gain;
  node.Q.value = q;
  return node;
};
const amount = (context: AudioContext, value: number) => {
  const node = context.createGain();
  node.gain.value = value;
  return node;
};
/** One into the next. The last is given back. */
const chain = (...nodes: AudioNode[]) =>
  nodes.reduce((from, to) => from.connect(to));

/** An amplifier: how hard it is pushed, how dark its speaker, how loud. */
const amplifier = (
  context: AudioContext,
  push: number,
  dark: number,
  level: number,
) => {
  const input = amount(context, push);
  const fold = context.createWaveShaper();
  fold.oversample = "4x";
  fold.curve = Float32Array.from({ length: 2049 }, (_, i) =>
    Math.tanh((i / 1024 - 1) * 3.2),
  );
  const output = amount(context, level);
  chain(
    input,
    filter(context, "highpass", 130),
    fold,
    // A speaker in a box: nothing much above it, and not all of what's below.
    filter(context, "lowpass", dark, 0, 0.6),
    filter(context, "lowpass", dark * 1.3, 0, 0.6),
    filter(context, "highpass", 105),
    filter(context, "peaking", 900, 4),
    output,
  );
  return { input, output };
};
/** What comes back from the far side, darker every time. */
const echoing = (context: AudioContext, from: AudioNode, to: AudioNode) => {
  const delay = context.createDelay(2);
  delay.delayTime.value = gap;
  delays.push(delay);
  const again = amount(context, 0.3);
  const dull = filter(context, "lowpass", 1900);
  from.connect(amount(context, 0.42)).connect(delay);
  chain(delay, dull, again, delay);
  dull.connect(to);
};
/** Two more of it, a moment late, and never quite the same moment. */
const doubling = (context: AudioContext, from: AudioNode, to: AudioNode) => {
  for (const [late, speed, side] of [
    [0.013, 0.55, -0.8],
    [0.019, 0.73, 0.8],
  ]) {
    const delay = context.createDelay(0.1);
    delay.delayTime.value = late;
    const sway = context.createOscillator();
    sway.frequency.value = speed;
    sway.connect(amount(context, 0.0024)).connect(delay.delayTime);
    sway.start();
    const place = context.createStereoPanner();
    place.pan.value = side;
    chain(from, delay, amount(context, 0.55), place, to);
  }
};

/** How the PRS in his hands is set. Knobs go from 0 to 10. */
export interface Setting {
  pickup: "neck" | "both" | "bridge";
  volume: number;
  tone: number;
}
let setting: Setting = { pickup: "neck", volume: 7, tone: 4 };
let wired:
  | {
      body: BiquadFilterNode;
      edge: BiquadFilterNode;
      hollow: BiquadFilterNode;
      volume: GainNode;
      tone: BiquadFilterNode;
      even: GainNode;
    }
  | undefined;
/** Turns them, under whatever is ringing. */
export const turn = (to: Setting) => {
  setting = to;
  if (!wired || !context) return;
  const now = context.currentTime;
  const set = (param: AudioParam, value: number) =>
    param.setTargetAtTime(value, now, 0.03);
  // By the neck it's round. By the bridge it's thin, with a bite. Between
  // them the two take something out of the middle of each other.
  const [body, edge, hollow] = {
    neck: [4, -6, 0],
    both: [0, -5, -6],
    bridge: [-5, 0, 0],
  }[to.pickup];
  set(wired.body.gain, body);
  set(wired.edge.gain, edge);
  set(wired.hollow.gain, hollow);
  // Turned up, it pushes the amplifier, and the amplifier gives a little.
  set(wired.volume.gain, (to.volume / 7) ** 1.7);
  set(wired.tone.frequency, 850 * 2 ** (to.tone * 0.3));
  set(wired.even.gain, { neck: 1, both: 1.35, bridge: 1 }[to.pickup]);
};

const boards: Partial<Record<Tone, AudioNode>> = {};
const board = (context: AudioContext, tone: Tone, out: AudioNode) => {
  const made = boards[tone];
  if (made) return made;
  const input = amount(context, 1);
  // What the pedals take away is given back, so it stands level with the
  // others, and with the leaves and the claps.
  const end = amount(context, tone === "wood" ? 1.3 : 3.3);
  end.connect(out);
  // By the neck: round, with the edge of the pick taken off.
  const warm = () => [
    filter(context, "highpass", 75),
    filter(context, "peaking", 230, 4),
    filter(context, "highshelf", 1300, -10),
    filter(context, "lowpass", 2400),
  ];
  if (tone === "wood") {
    // The flat of the thumb, over the hole: all body, and no jangle.
    chain(
      input,
      filter(context, "highpass", 65),
      filter(context, "peaking", 210, 4),
      filter(context, "peaking", 3200, -6, 0.8),
      filter(context, "highshelf", 1700, -10),
      filter(context, "lowpass", 3000),
      end,
    );
  } else if (tone === "held") {
    const amp = amplifier(context, 1.5, 6500, 0.155);
    wired = {
      body: filter(context, "lowshelf", 320),
      edge: filter(context, "highshelf", 1400),
      hollow: filter(context, "peaking", 800, 0, 0.9),
      volume: amount(context, 1),
      tone: filter(context, "lowpass", 2000),
      even: amount(context, 1),
    };
    const { body, edge, hollow, volume, tone: dark, even } = wired;
    chain(input, filter(context, "highpass", 75), body, edge, hollow, volume);
    volume.connect(amp.input);
    chain(amp.output, dark, even, end);
    turn(setting);
  } else if (tone === "clean" || tone === "chorus" || tone === "echo") {
    const played = chain(input, ...warm());
    played.connect(end);
    if (tone === "chorus") doubling(context, played, end);
    if (tone === "echo") echoing(context, played, end);
  } else if (tone === "muted") {
    chain(
      input,
      filter(context, "highpass", 70),
      filter(context, "peaking", 190, 5),
      filter(context, "lowpass", 1100),
      end,
    );
  } else if (tone === "wah") {
    chain(input, filter(context, "highpass", 260), end);
  } else {
    const [push, dark, level] =
      tone === "driven" ? [26, 3300, 0.062] : [6, 1700, 0.095];
    const amp = amplifier(context, push, dark, level);
    input.connect(amp.input);
    amp.output.connect(end);
  }
  boards[tone] = input;
  return input;
};

/** The room they're played in: small, and with something soft on the walls. */
let room: AudioNode | undefined;
const indoors = (context: AudioContext, out: AudioNode) => {
  if (room) return room;
  const input = context.createGain();
  input.connect(out);
  const { sampleRate } = context;
  const length = Math.round(sampleRate * 1.3);
  const air = context.createBuffer(2, length, sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = air.getChannelData(side);
    let dull = 0;
    for (let i = Math.round(sampleRate * 0.012); i < length; i++) {
      const left = 1 - i / length;
      dull += (Math.random() * 2 - 1 - dull) * (0.03 + 0.24 * left ** 2);
      data[i] = dull * left ** 3.4;
    }
  }
  const echo = context.createConvolver();
  echo.buffer = air;
  chain(input, echo, amount(context, 0.2), out);
  room = input;
  return room;
};

export interface Note {
  /** When it sounds, on the audio clock. */
  start: number;
  /** Lays a finger on the string, now or at a time. */
  damp: (when?: number, gently?: number) => void;
}

/** A note on one of them: how hard, how soon, where, and through what. */
export const pluck = (
  midi: number,
  {
    guitar = "electric" as Guitar,
    tone = undefined as Tone | undefined,
    gain = 0.2,
    after = 0,
    pan = 0,
    /** A finger left on the string, that leans into it if it's held. */
    sings = false,
  } = {},
): Note | undefined => {
  const audio = ready();
  const recording = recordings[guitar];
  if (!audio || !recording) return;
  const { context } = audio;
  const start = context.currentTime + after;
  // The same recording twice running is what gives a machine away.
  const near = [...table[guitar]].sort(
    (a, b) => Math.abs(a.midi - midi) - Math.abs(b.midi - midi),
  );
  const other = Math.random() < 0.3 && Math.abs(near[1].midi - midi) <= 3;
  const note = near[other ? 1 : 0];
  const source = context.createBufferSource();
  source.buffer = recording.buffer;
  const rate = 2 ** ((midi - note.midi) / 12 - note.cents / 1200);
  source.playbackRate.value = rate;
  if (sings && tone !== "muted") {
    // Vibrato, once it has had time to be a note.
    const sway = Float32Array.from({ length: 60 }, (_, i) => {
      const deep = Math.min(1, i / 24) * 0.0042;
      return rate * (1 + deep * Math.sin((i / 59) * Math.PI * 2 * 5));
    });
    source.playbackRate.setValueCurveAtTime(sway, start + 0.26, 0.95);
  }
  // A string played softly is a duller one, not only a quieter one.
  const soft = context.createBiquadFilter();
  if (tone === "wah") {
    // The foot goes down with the pick, and comes back.
    soft.type = "bandpass";
    soft.Q.value = 2.4;
    soft.frequency.setValueAtTime(480, start);
    soft.frequency.exponentialRampToValueAtTime(1900, start + 0.07);
    soft.frequency.exponentialRampToValueAtTime(600, start + 0.24);
  } else {
    soft.type = "lowpass";
    soft.Q.value = 0.3;
    soft.frequency.value = Math.min(6000, 1300 + gain * 9000);
  }
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, start);
  // Flesh, not a pick, except where it's meant to bite.
  const bite = tone === "driven" || tone === "muted" || tone === "wah";
  volume.gain.linearRampToValueAtTime(gain, start + (bite ? 0.003 : 0.011));
  if (tone === "muted") {
    volume.gain.setTargetAtTime(0, start + 0.03, 0.055);
  }
  const place = context.createStereoPanner();
  place.pan.value = pan;
  const to = indoors(context, band!);
  chain(source, soft, volume, place, tone ? board(context, tone, to) : to);
  source.start(start, note.start + recording.late, note.length);
  if (tone === "muted") source.stop(start + 0.6);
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

/** The audio clock, once there is one, and a guitar to play. */
export const clock = () => {
  const audio = ready();
  return audio?.context.state === "running" && recordings.electric
    ? audio.context.currentTime
    : undefined;
};

/** Whether it can't be heard yet, but is on its way. */
export const coming = () =>
  on &&
  !(context?.state === "running" && recordings.electric) &&
  Boolean(context ?? fetching.electric);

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

/** Something hard put down, or hit: a brick, a ball. Lower is heavier. */
export const knock = ({ pitch = 900, gain = 0.12 } = {}) => {
  brush({ pitch, width: 2.2, gain, long: 0.035 });
  brush({ pitch: pitch * 0.45, width: 1.6, gain: gain * 0.8, long: 0.06 });
};

/** A stone going through the top of the water. */
export const plip = (small = 0) => {
  const audio = ready();
  if (!audio) return;
  const { context, out } = audio;
  const start = context.currentTime;
  const drop = context.createOscillator();
  const pitch = 420 + small * 90;
  drop.frequency.setValueAtTime(pitch, start);
  drop.frequency.exponentialRampToValueAtTime(pitch * 2.3, start + 0.07);
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(0.07, start + 0.004);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.1);
  drop.connect(volume).connect(out);
  drop.start(start);
  drop.stop(start + 0.11);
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
  // All of these stay under the guitars.
  volume.gain.linearRampToValueAtTime(gain * 0.55, start + long * 0.25);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + long);
  source.connect(band).connect(volume).connect(out);
  source.start(start, Math.random() * 1.5, long);
};
