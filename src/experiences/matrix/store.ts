import { useSyncExternalStore } from 'react';
import { packs, type Pack } from './characters';
import { between, type Matrix, type Point } from './math';

export type State = {
  /** Where the two unit vectors end up. */
  target: Matrix;
  /**
   * Where the visitor has dragged space in the first view, on the way to the target.
   * Null while space follows the loop.
   */
  free: Matrix | null;
  /** Position in the loop, from 0 to 1. */
  time: number;
  playing: boolean;
  slow: boolean;
  /** The moment in the loop at which playing ends, or null to keep going round. */
  stopAt: number | null;
  /** When both unit vectors were last brought home, on the performance clock. */
  metAt: number;
  /** Targets the visitor has reached by hand. */
  met: Matrix[];
  pack: Pack;
  /** The visitor's own drawing, in the coordinates of untouched space. */
  strokes: Point[][];
  drawing: boolean;
  /** The point that the numbers view follows. */
  probe: Point;
  showDirections: boolean;
};

export const LOOP_SECONDS = 9;
const OUT = [0.1, 0.45] as const; // space moves out during this part of the loop
const BACK = [0.72, 0.96] as const; // and returns during this part

const ease = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

/** How far space has moved at a point in the loop, from 0 to 1. */
export const progress = (time: number) =>
  time < BACK[0]
    ? ease((time - OUT[0]) / (OUT[1] - OUT[0]))
    : 1 - ease((time - BACK[0]) / (BACK[1] - BACK[0]));

/** The moment on the way out at which space has moved this far. */
export const timeAt = (amount: number) => {
  const t = Math.acos(1 - 2 * Math.min(1, Math.max(0, amount))) / Math.PI;
  return OUT[0] + t * (OUT[1] - OUT[0]);
};

export const current = (s: State) => s.free ?? between(s.target, progress(s.time));

export const same = (m: Matrix, n: Matrix) => Math.hypot(m.a - n.a, m.b - n.b, m.c - n.c, m.d - n.d) < 0.01;

/** A moment in the loop at which space has fully arrived. */
export const ARRIVED = 0.6;

const CHEER_SECONDS = 1.1;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
/** How far the celebration has run, from 0 to 1, for an arrival by hand and for one in the loop. */
export const cheerSince = (metAt: number, now: number) => clamp((now - metAt) / 1000 / CHEER_SECONDS);
export const cheerInLoop = (time: number) =>
  time < OUT[1] || time > BACK[0] ? 1 : clamp(((time - OUT[1]) * LOOP_SECONDS) / CHEER_SECONDS);

/** Half the width of the window onto space, in grid units, that shows where everything goes. */
export const viewFor = ({ a, b, c, d }: Matrix) =>
  Math.max(2.7, ...[a, b, c, d].map((v) => Math.abs(v) + 0.7));

export type Store = {
  get(): State;
  set(patch: Partial<State>): void;
  subscribe(listener: () => void): () => void;
};

export function createStore(playing: boolean): Store {
  let state: State = {
    // An eighth turn and a doubling. Moving either character there first keeps space open.
    target: { a: Math.SQRT2, b: Math.SQRT2, c: -Math.SQRT2, d: Math.SQRT2 },
    free: null,
    time: 0,
    playing,
    slow: false,
    stopAt: 1, // once round, as an introduction
    metAt: -Infinity,
    met: [],
    pack: packs[0],
    strokes: [],
    drawing: false,
    probe: { x: 1, y: 1 },
    showDirections: false,
  };
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(patch) {
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Subscribes to one value. The selector must return the same reference until that value changes. */
export const useValue = <T,>(store: Store, select: (s: State) => T) =>
  useSyncExternalStore(store.subscribe, () => select(store.get()));
