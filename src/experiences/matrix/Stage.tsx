import { useEffect, useRef } from 'react';
import { useTheme } from '../../lib/settings';
import type { View } from '../../site';
import { between, type Matrix } from './math';
import { RANGE, drawScene } from './scene';
import { LOOP_SECONDS, cheerAt, progress, type Store } from './store';
import { themes } from './theme';

const KEYS = ['a', 'b', 'c', 'd'] as const;

/** The window onto space. It only shows: every control is outside it. */
export function Stage({ store, view, label }: { store: Store; view: View; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const theme = themes[useTheme()];

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let size = 0;
    let raf = 0;
    let last = 0;
    let shown: Matrix | null = null;

    const frame = (now: number) => {
      raf = 0;
      const passed = last ? Math.min(50, now - last) : 16;
      const { playing } = store.get();
      if (playing) store.set({ time: (store.get().time + passed / 1000 / LOOP_SECONDS) % 1 });
      const { time, targets, pack } = store.get();
      const target = targets[view];
      const wanted = between(target, progress(time));

      // While the loop plays, space follows it. Otherwise it glides to its new place.
      let gliding = false;
      if (shown && !playing && !calm) {
        const from: Matrix = shown;
        const step = 1 - Math.exp(-passed / 110);
        const next = { ...wanted };
        for (const key of KEYS) {
          const gap = wanted[key] - from[key];
          if (Math.abs(gap) < 0.002) continue;
          next[key] = from[key] + gap * step;
          gliding = true;
        }
        shown = next;
      } else {
        shown = wanted;
      }

      if (size) {
        ctx.setTransform(el.width / size, 0, 0, el.width / size, 0, 0);
        const space = { width: size, height: size, x: size / 2, y: size / 2, unit: size / 2 / RANGE };
        drawScene(ctx, space, theme, { matrix: shown, target, pack, view, cheer: playing && !calm ? cheerAt(time) : 1 });
      }
      last = playing || gliding ? now : 0;
      if (playing || gliding) request();
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const observer = new ResizeObserver(() => {
      size = el.clientWidth;
      el.width = el.height = Math.round(size * Math.min(3, window.devicePixelRatio || 1));
      request();
    });
    observer.observe(el);
    const unsubscribe = store.subscribe(request);
    Promise.all(['400 16px "JetBrains Mono"', '700 16px Montserrat'].map((font) => document.fonts.load(font))).then(request, () => {});
    return () => {
      observer.disconnect();
      unsubscribe();
      cancelAnimationFrame(raf);
    };
  }, [store, view, theme]);

  return <canvas ref={canvas} className="mx-stage" role="img" aria-label={label} />;
}
