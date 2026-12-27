import { useSyncExternalStore } from 'react';
import { packs, type Pack } from './characters';
import { IDENTITY, between, type Matrix, type Point } from './math';

export type State = {
  /** Where the two unit vectors end up. */
  target: Matrix;
  /** Position in the loop, from 0 to 1. */
  time: number;
  playing: boolean;
  slow: boolean;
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

export const current = (s: State) => between(s.target, progress(s.time));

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
    target: { a: 0, b: 2, c: -2, d: 0 },
    time: 0,
    playing,
    slow: false,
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

export const isIdentity = (m: Matrix) =>
  (Object.keys(IDENTITY) as (keyof Matrix)[]).every((k) => Math.abs(m[k] - IDENTITY[k]) < 1e-6);
