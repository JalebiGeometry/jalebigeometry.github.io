import { useCallback, useEffect, useRef, useState } from 'react';

const REST = 0.6; // where everything settles after arriving
const ARRIVAL = 3200; // milliseconds
const ROUND_TRIP = 12000;

export interface Motion {
  /** From 0 to 1. */
  value: number;
  playing: boolean;
  /** Moves by hand, which pauses. */
  set(value: number): void;
  toggle(): void;
}

/** One position that several figures share, so that they move together. */
export function useMotion(): Motion {
  // Someone who opens a link to a section came for that one, so nothing moves by itself.
  const [arrives] = useState(() => !location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [value, setValue] = useState(arrives ? 0 : REST);
  const [mode, setMode] = useState<'arriving' | 'playing' | 'still'>(arrives ? 'arriving' : 'still');
  const latest = useRef(value);

  const move = useCallback((next: number) => {
    latest.current = Math.min(1, Math.max(0, next));
    setValue(latest.current);
  }, []);

  useEffect(() => {
    if (mode === 'still') return;
    const start = performance.now();
    // Swings like a pendulum from wherever it is, so it slows down before turning back.
    const phase = Math.acos(1 - 2 * latest.current);
    let request = 0;
    const frame = (now: number) => {
      const passed = Math.max(0, now - start);
      if (mode === 'playing') {
        move((1 - Math.cos(phase + (passed / ROUND_TRIP) * 2 * Math.PI)) / 2);
      } else {
        const t = Math.min(1, passed / ARRIVAL);
        move(REST * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2));
        if (t === 1) return setMode('still');
      }
      request = requestAnimationFrame(frame);
    };
    request = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(request);
  }, [mode, move]);

  return {
    value,
    playing: mode === 'playing',
    set: (next) => {
      setMode('still');
      move(next);
    },
    toggle: () => setMode(mode === 'playing' ? 'still' : 'playing'),
  };
}
