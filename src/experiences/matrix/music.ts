// Music for videos: a thampura, a veena, a flute and a mridangam, which people can
// combine as they like. All of them play the Carnatic raga Mohanam on the same
// keynote and beat, so every combination fits. The sounds are worked out in the
// browser, so there is nothing to download or license.
//
// The music is calm, to help people focus, and follows the movement of space: the
// melody climbs as space moves out, rests while it stays, and comes home with it.

import type { Instrument, Volumes } from '../../lib/settings';
import { BACK, LOOP_SECONDS, OUT } from './store';

export const SAMPLE_RATE = 48000;
const LENGTH = LOOP_SECONDS * SAMPLE_RATE;

type Sound = [left: Float32Array<ArrayBuffer>, right: Float32Array<ArrayBuffer>];
const silence = (): Sound => [new Float32Array(LENGTH), new Float32Array(LENGTH)];

/** One beat, in seconds. Space arrives on beat 8 and turns back on beat 16. */
const BEAT = LOOP_SECONDS / 24;
const ARRIVAL = Math.round((OUT[1] * LOOP_SECONDS) / BEAT);
const RETURN = Math.round((BACK[0] * LOOP_SECONDS) / BEAT);

const SA = 146.83; // the keynote, in hertz
/** The notes of Mohanam, as pure ratios to the keynote. */
const S = 1, R = 9 / 8, G = 5 / 4, P = 3 / 2, D = 5 / 3;

/** Moves smoothly from 0 to 1 as t does. */
const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Adds a sound at a moment. What rings on past the end of the loop carries on at its beginning. */
function mix([left, right]: Sound, wave: Float32Array, at: number, volume: number, pan: number) {
  const start = Math.round(at * SAMPLE_RATE);
  const toLeft = Math.cos(((pan + 1) * Math.PI) / 4) * volume;
  const toRight = Math.sin(((pan + 1) * Math.PI) / 4) * volume;
  for (let i = 0; i < wave.length; i++) {
    const j = (start + i) % LENGTH;
    left[j] += wave[i] * toLeft;
    right[j] += wave[i] * toRight;
  }
}

/** The brightness of each partial of a string changes slowly, so it is worked out once in this many samples. */
const BLOCK = 128;

/**
 * One pluck of a thampura string. A thread under the string makes it graze the bridge
 * (jivari), so its high partials bloom after the pluck and sink slowly through the
 * sound. That is the hum that moves inside a thampura's drone.
 */
function pluckThampura(frequency: number): Float32Array {
  const seconds = 7.5;
  const wave = new Float32Array(seconds * SAMPLE_RATE);
  const partials = Math.min(44, Math.floor(6500 / frequency));
  for (let n = 1; n <= partials; n++) {
    const turn = (2 * Math.PI * frequency * n * (1 + 0.000012 * n * n)) / SAMPLE_RATE;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    let x = Math.cos(n * n * 1.3); // scattered phases, so that the pluck is soft
    let y = Math.sin(n * n * 1.3);
    let level = 0;
    for (let i = 0; i < wave.length; i += BLOCK) {
      const t = (i + BLOCK) / SAMPLE_RATE;
      const centre = 3.2 + 19 * Math.exp(-t / 1.5); // the partial that shines at this moment
      const shine = Math.exp(-((Math.log(n / centre) / 0.42) ** 2));
      const body = 0.9 / n ** 1.25;
      const next = (body + 0.34 * shine * (1 - Math.exp(-t / 0.12))) * (1 - Math.exp(-t / 0.018)) * Math.exp(-t / (2.5 / (1 + n * 0.018)))
        * smooth((seconds - t) / 1.2);
      const slope = (next - level) / BLOCK;
      for (let k = i; k < i + BLOCK && k < wave.length; k++) {
        level += slope;
        wave[k] += y * level;
        [x, y] = [x * cos - y * sin, x * sin + y * cos];
      }
    }
  }
  return wave;
}

/** Two rounds of the four strings: Pa, Sa, Sa and the low Sa, which lands as space arrives. */
function thampura(sound: Sound) {
  const round = LOOP_SECONDS / 2;
  [[P / 2, -0.35], [S * 1.0006, 0.3], [S * 0.9995, -0.15], [S / 2, 0.1]].forEach(([ratio, pan], i) => {
    const wave = pluckThampura(SA * ratio);
    const at = (ARRIVAL - (3 - i) * 3) * BEAT;
    for (const again of [0, 1]) mix(sound, wave, (at + LOOP_SECONDS + again * round) % LOOP_SECONDS, 0.3, pan);
  });
}

type Pluck = {
  /** The beat it falls on, and the beats until the finger lifts. */
  at: number;
  lasts: number;
  note: number;
  volume?: number;
  /** The note that the finger slides from. */
  from?: number;
  /** How far the string is pulled to and fro, as a part of its pitch: the gamaka. */
  sway?: number;
};

/** One pluck of a veena string, whose pitch slides and sways under the finger. */
function pluckVeena({ note, lasts: beats, from = note, sway = 0 }: Pluck): Float32Array {
  const lasts = beats * BEAT;
  const wave = new Float32Array(Math.round((lasts + 0.35) * SAMPLE_RATE));
  const turns = new Float32Array(wave.length); // how far the string has vibrated, in radians
  let turn = 0;
  for (let i = 0; i < wave.length; i++) {
    const t = i / SAMPLE_RATE;
    const slide = from + (note - from) * smooth((t - 0.05) / 0.13);
    const swing = 1 + sway * Math.sin(2 * Math.PI * 4.6 * (t - 0.28)) * smooth((t - 0.28) / 0.25) * smooth((lasts - t) / 0.2);
    turn += (2 * Math.PI * SA * slide * swing) / SAMPLE_RATE;
    turns[i] = turn;
  }
  const partials = Math.min(22, Math.floor(7000 / (SA * note)));
  for (let n = 1; n <= partials; n++) {
    const plucked = Math.abs(Math.sin((Math.PI * n) / 7.3)) / n ** 1.05; // plucked at a seventh of its length
    const keep = Math.exp(-(1 + 0.16 * n) / 1.5 / SAMPLE_RATE);
    let level = plucked;
    for (let i = 0; i < wave.length; i++) {
      wave[i] += Math.sin(turns[i] * n) * level;
      level *= keep;
    }
  }
  const attack = 0.003 * SAMPLE_RATE;
  for (let i = 0; i < attack; i++) wave[i] *= i / attack;
  for (let i = 0; i < wave.length; i++) wave[i] *= smooth((lasts + 0.35 - i / SAMPLE_RATE) / 0.35);
  return wave;
}

function veena(sound: Sound) {
  const plucks: Pluck[] = [
    { at: 0, note: S, lasts: 2 },
    { at: 2, note: R, from: S, lasts: 1 },
    { at: 3, note: G, lasts: 2 },
    { at: 5, note: P, from: G, lasts: 1 },
    { at: 6, note: D, from: P, sway: 0.018, lasts: 2 },
    { at: ARRIVAL, note: 2 * S, from: D, lasts: 5, volume: 1.15 },
    { at: ARRIVAL + 5, note: D, from: 2 * S, sway: 0.02, lasts: 3, volume: 0.8 },
    { at: RETURN, note: P, from: D, lasts: 2 },
    { at: RETURN + 2, note: G, from: P, lasts: 2 },
    { at: RETURN + 4, note: R, from: G, sway: 0.02, lasts: 2, volume: 0.9 },
    { at: RETURN + 6, note: S, from: R, lasts: 2, volume: 0.9 },
  ];
  for (const pluck of plucks) mix(sound, pluckVeena(pluck), pluck.at * BEAT, 0.62 * (pluck.volume ?? 1), 0.12);
}

/** Random numbers from -1 to 1 that are the same every time, so that every export sounds the same. */
function noise(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
}

/** A bamboo flute (venu). Within a breath, its notes slide into each other. */
function flute(sound: Sound) {
  const breaths: { until: number; notes: [at: number, note: number][] }[] = [
    { until: RETURN - 1, notes: [[0.3, S], [2, R], [3, G], [5, P], [6, D], [ARRIVAL, 2 * S], [ARRIVAL + 5, D]] },
    { until: 23.4, notes: [[RETURN, P], [RETURN + 2, G], [RETURN + 4, R], [RETURN + 6, S]] },
  ];
  const random = noise(108);
  for (const breathing of breaths) {
    const until = breathing.until * BEAT;
    const notes = breathing.notes.map(([at, note]) => [at * BEAT, note]);
    const [[begins]] = notes;
    const wave = new Float32Array(Math.round((until - begins) * SAMPLE_RATE));
    let turn = 0;
    let low = 0;
    let band = 0;
    for (let i = 0; i < wave.length; i++) {
      const time = begins + i / SAMPLE_RATE;
      let pitch = notes[0][1];
      let since = time - begins;
      for (const [at, note] of notes.slice(1)) {
        if (time < at - 0.07) break;
        pitch += (note - pitch) * smooth((time - at + 0.07) / 0.14);
        since = time - at;
      }
      const vibrato = Math.sin(2 * Math.PI * 5 * time) * smooth((since - 0.35) / 0.4);
      const frequency = 2 * SA * pitch * (1 + 0.006 * vibrato); // an octave above the veena
      turn += (2 * Math.PI * frequency) / SAMPLE_RATE;
      const breath = smooth((time - begins) / 0.16) * smooth((until - time) / 0.35) * (1 + 0.12 * vibrato) * (0.75 + 0.25 * smooth((pitch - 1) / 0.8));
      // Air, heard around the note itself.
      const tuned = 2 * Math.sin((Math.PI * frequency * 1.02) / SAMPLE_RATE);
      low += tuned * band;
      band += tuned * (random() - low - 0.25 * band);
      wave[i] = breath * (Math.sin(turn) + 0.3 * Math.sin(2 * turn) + 0.13 * Math.sin(3 * turn) + 0.04 * Math.sin(4 * turn) + 0.16 * band);
    }
    mix(sound, wave, begins, 0.3, -0.1);
  }
}

type Stroke = 'thom' | 'dhin' | 'ta';

/**
 * One stroke of a mridangam. The black paste on its right head makes the head ring
 * almost like a string, in tune with the keynote. The left head is a soft, low thud.
 */
function strike(stroke: Stroke): Float32Array {
  const wave = new Float32Array(0.9 * SAMPLE_RATE);
  const random = noise(27);
  const ringing: [ratio: number, volume: number, fade: number][] = {
    thom: [[1, 1, 0.2], [1.6, 0.2, 0.07]],
    dhin: [[1, 0.55, 0.3], [2, 0.6, 0.24], [3, 0.3, 0.14], [4, 0.14, 0.08], [5.05, 0.08, 0.05]],
    ta: [[2, 0.3, 0.07], [3, 0.4, 0.06], [4, 0.25, 0.04], [5.05, 0.18, 0.03]],
  }[stroke] as [number, number, number][];
  let turn = 0;
  let air = 0;
  for (let i = 0; i < wave.length; i++) {
    const t = i / SAMPLE_RATE;
    // A struck skin starts a little sharp and settles, the left one much more so.
    const frequency = stroke === 'thom' ? 74 * (1 + 0.35 * Math.exp(-t / 0.05)) : 2 * SA * (1 + 0.02 * Math.exp(-t / 0.02));
    turn += (2 * Math.PI * frequency) / SAMPLE_RATE;
    let value = 0;
    for (const [ratio, volume, fade] of ringing) value += Math.sin(turn * ratio) * volume * Math.exp(-t / fade);
    air += 0.3 * (random() - air);
    value += air * (stroke === 'ta' ? 0.7 : 0.3) * Math.exp(-t / 0.008);
    wave[i] = value * Math.min(1, t / 0.0015) * smooth((0.9 - t) / 0.2);
  }
  return wave;
}

/** Eight beats, three times: once for each part of the movement. */
function mridangam(sound: Sound) {
  const strokes: Record<Stroke, Float32Array> = { thom: strike('thom'), dhin: strike('dhin'), ta: strike('ta') };
  const pattern: [at: number, stroke: Stroke, volume: number][] = [
    [0, 'thom', 1], [0, 'dhin', 0.8], [2, 'ta', 0.45], [3, 'dhin', 0.6], [4, 'thom', 0.7], [5, 'ta', 0.4], [6, 'dhin', 0.65], [7, 'ta', 0.35], [7.5, 'ta', 0.3],
  ];
  for (const part of [0, 8, 16]) {
    for (const [at, stroke, volume] of pattern) mix(sound, strokes[stroke], (part + at) * BEAT, volume * 0.42, stroke === 'thom' ? -0.25 : 0.25);
  }
}

/** The sound of a hall: echoes that thicken and fade. Runs over the loop twice, so that its end leads into its start. */
function hall([left, right]: Sound, amount: number) {
  for (const [side, offset] of [[left, 0], [right, 37]] as const) {
    const wet = new Float32Array(LENGTH);
    for (const delay of [1687, 1901, 2053, 2251, 2399, 2647]) {
      const line = new Float32Array(delay + offset);
      let dull = 0;
      let j = 0;
      for (let i = 0; i < LENGTH * 2; i++) {
        const out = line[j];
        dull = out * 0.6 + dull * 0.4;
        line[j] = side[i % LENGTH] + dull * 0.8;
        if (++j === line.length) j = 0;
        if (i >= LENGTH) wet[i - LENGTH] += out / 6;
      }
    }
    for (const delay of [331, 557]) {
      const line = new Float32Array(delay + offset);
      const dry = wet.slice();
      let j = 0;
      for (let i = 0; i < LENGTH * 2; i++) {
        const held = line[j];
        const value = dry[i % LENGTH] + held * 0.6;
        line[j] = value;
        if (++j === line.length) j = 0;
        if (i >= LENGTH) wet[i - LENGTH] = held - value * 0.6;
      }
    }
    for (let i = 0; i < LENGTH; i++) side[i] += wet[i] * amount;
  }
}

const players: Record<Instrument, (sound: Sound) => void> = { thampura, veena, flute, mridangam };
/** What each instrument plays in the hall, kept so that changing the mix is quick. */
const parts = new Map<Instrument, Sound>();

/** One loop of an instrument, exactly as long as the video and without a seam where it repeats. */
export async function partOf(instrument: Instrument): Promise<Sound> {
  let part = parts.get(instrument);
  if (!part) {
    await new Promise((resolve) => setTimeout(resolve)); // give the page a turn, because this takes a moment
    part = silence();
    players[instrument](part);
    hall(part, 0.28);
    parts.set(instrument, part);
  }
  return part;
}

/** What to multiply a part by, given the volume of all the music and its own. Hearing is not linear, so it is squared. */
const levelOf = (volume: number, own: number) => 0.92 * ((volume / 100) * (own / 100)) ** 2;

/** Mixes parts at the volumes that were chosen. If the sum is too loud, all of it is turned down, so that it never distorts. */
export function mixParts(chosen: readonly Instrument[], volume: number, volumes: Volumes): { sound: Sound; levels: Map<Instrument, number> } {
  const sound = silence();
  const levels = new Map(chosen.map((name) => [name, levelOf(volume, volumes[name])]));
  let peak = 0;
  sound.forEach((side, channel) => {
    for (const [name, level] of levels) {
      const part = parts.get(name)![channel];
      for (let i = 0; i < LENGTH; i++) side[i] += part[i] * level;
    }
    for (let i = 0; i < LENGTH; i++) peak = Math.max(peak, Math.abs(side[i]));
  });
  const turn = Math.min(1, 0.85 / peak);
  if (turn < 1) {
    for (const side of sound) for (let i = 0; i < LENGTH; i++) side[i] *= turn;
    for (const [name, level] of levels) levels.set(name, level * turn);
  }
  return { sound, levels };
}

export function bufferOf(sound: Sound): AudioBuffer {
  const buffer = new AudioBuffer({ length: LENGTH, numberOfChannels: 2, sampleRate: SAMPLE_RATE });
  sound.forEach((side, channel) => buffer.copyToChannel(side, channel));
  return buffer;
}
