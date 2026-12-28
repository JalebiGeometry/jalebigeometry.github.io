import { useSyncExternalStore } from 'react';
import type { View } from '../../site';
import { packs, type Pack } from './characters';
import { isSquare, type Matrix } from './math';

export type State = {
  /** The matrix of each view. Its columns say where the two unit vectors go. */
  targets: Record<View, Matrix>;
  /** Only the first unit vector can be moved. The other follows at a right angle, equally long. */
  locked: boolean;
  /** Position in the loop, from 0 to 1. */
  time: number;
  playing: boolean;
  pack: Pack;
};

export const LOOP_SECONDS = 9;
export const OUT = [0, 1 / 3] as const; // space moves out during this part of the loop, from its first frame
export const BACK = [2 / 3, 23 / 24] as const; // and returns during this part. The music has 24 beats, so all of these fall on one
/** A moment in the loop at which space has fully arrived. */
export const ARRIVED = 0.55;
/** No entry of a matrix goes beyond this, so everything stays in the window. */
export const LIMIT = 2;
/** How much one press changes a number. */
export const NUMBER_STEP = 0.5;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => (1 - Math.cos(Math.PI * clamp(t))) / 2;

/** How far space has moved at a point in the loop, from 0 to 1. */
export const progress = (time: number) =>
  time < BACK[0]
    ? ease((time - OUT[0]) / (OUT[1] - OUT[0]))
    : 1 - ease((time - BACK[0]) / (BACK[1] - BACK[0]));

/** The moment on the way out at which space has moved this far. */
export const timeAt = (amount: number) =>
  OUT[0] + (Math.acos(1 - 2 * clamp(amount)) / Math.PI) * (OUT[1] - OUT[0]);

const CHEER_SECONDS = 1.1;
/** How far the celebration of an arrival has run, from 0 to 1. */
export const cheerAt = (time: number) =>
  time < OUT[1] || time > BACK[0] ? 1 : clamp(((time - OUT[1]) * LOOP_SECONDS) / CHEER_SECONDS);

export type Store = {
  get(): State;
  set(patch: Partial<State>): void;
  subscribe(listener: () => void): () => void;
};

/** A quarter turn and a doubling, which with animals goes to the kitten and to the chick. */
const START: Matrix = { a: 0, b: 2, c: -2, d: 0 };

export function createStore(initial: { playing: boolean; targets?: Partial<State['targets']>; pack?: Pack | null }): Store {
  const { playing, targets, pack } = initial;
  const all = { feel: START, numbers: START, ...targets };
  // A shared matrix opens as it was shared, so without a right angle there is no lock.
  const locked = isSquare(all.feel) && isSquare(all.numbers);
  let state: State = { targets: all, locked, time: 0, playing, pack: pack ?? packs[0] };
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
