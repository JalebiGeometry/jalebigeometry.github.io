import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { IDENTITY, apply, invert, type Matrix, type Point } from './math';
import { drawScene } from './scene';
import type { View } from '../../site';
import { ARRIVED, LOOP_SECONDS, cheerInLoop, cheerSince, current, same, useValue, viewFor, type Store } from './store';

type HandleId = 'yHome' | 'xHome' | 'y' | 'x' | 'probe';
const LIMIT = 5;
/** How close to home, in grid units, a unit vector is pulled in. */
const PULL = 0.2;

const clamp = (v: number, limit: number) => Math.min(limit, Math.max(-limit, v));
/** Settles onto a nearby whole number. */
const snap = (v: number) => (Math.abs(v - Math.round(v)) < 0.12 ? Math.round(v) : v);
const withX = (m: Matrix, p: Point): Matrix => ({ ...m, a: p.x, b: p.y });
const withY = (m: Matrix, p: Point): Matrix => ({ ...m, c: p.x, d: p.y });

/** The window onto space, with everything in it that can be dragged. */
export function Stage({ store, view }: { store: Store; view: View }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const handles = useRef<Partial<Record<HandleId, HTMLButtonElement | null>>>({});
  const range = useRef(viewFor(store.get().target));
  const grab = useRef<{ id: HandleId; dx: number; dy: number } | null>(null);
  const drawing = useValue(store, (s) => s.drawing);
  const names = useValue(store, (s) => s.pack.names);
  const waiting = useValue(store, (s) => !s.playing && !s.free && s.time === 0 && !same(s.target, IDENTITY));

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    let size = 0;
    let raf = 0;
    let last = 0;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const frame = (now: number) => {
      raf = 0;
      const passed = last ? Math.min(50, now - last) : 0;
      let s = store.get();
      if (s.playing) {
        const time = s.time + passed / 1000 / LOOP_SECONDS / (s.slow ? 4 : 1);
        store.set(s.stopAt !== null && time >= s.stopAt ? { time: s.stopAt % 1, playing: false, stopAt: null } : { time: time % 1 });
        s = store.get();
      }
      // The window widens when something lands outside it, but not under a moving finger.
      const wanted = viewFor(s.target);
      const zooming = !grab.current && Math.abs(wanted - range.current) > 0.002;
      if (zooming) range.current += (wanted - range.current) * Math.min(1, Math.max(passed, 8) / 120);
      else if (!grab.current) range.current = wanted;

      const matrix = current(s);
      const cheer = view === 'numbers' || calm ? 1 : s.playing ? cheerInLoop(s.time) : cheerSince(s.metAt, now);
      if (size) {
        ctx.setTransform(el.width / size, 0, 0, el.width / size, 0, 0);
        drawScene(ctx, size, { ...s, matrix, view, range: range.current, cheer });
        const spots: Record<HandleId, Point> = {
          x: { x: matrix.a, y: matrix.b },
          y: { x: matrix.c, y: matrix.d },
          xHome: { x: s.target.a, y: s.target.b },
          yHome: { x: s.target.c, y: s.target.d },
          probe: apply(matrix, s.probe),
        };
        const unit = size / 2 / range.current;
        for (const [id, p] of Object.entries(spots)) {
          const handle = handles.current[id as HandleId];
          if (handle) handle.style.transform = `translate(${size / 2 + p.x * unit}px, ${size / 2 - p.y * unit}px) translate(-50%, -50%)`;
        }
      }
      const moving = s.playing || zooming || cheer < 1;
      last = moving ? now : 0;
      if (moving) request();
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const observer = new ResizeObserver(() => {
      size = el.clientWidth;
      const ratio = Math.min(3, window.devicePixelRatio || 1);
      el.width = el.height = Math.round(size * ratio);
      request();
    });
    observer.observe(el);
    const unsubscribe = store.subscribe(request);
    document.fonts?.load('16px "JetBrains Mono"').then(request, () => {});
    return () => {
      observer.disconnect();
      unsubscribe();
      cancelAnimationFrame(raf);
    };
  }, [store, view]);

  const locate = (e: PointerEvent): Point => {
    const box = canvas.current!.getBoundingClientRect();
    const unit = box.width / 2 / range.current;
    return { x: (e.clientX - box.left - box.width / 2) / unit, y: -(e.clientY - box.top - box.height / 2) / unit };
  };

  const position = (id: HandleId): Point => {
    const s = store.get();
    const m = id === 'x' || id === 'y' ? current(s) : s.target;
    if (id === 'probe') return apply(current(s), s.probe);
    return id === 'x' || id === 'xHome' ? { x: m.a, y: m.b } : { x: m.c, y: m.d };
  };

  const move = (id: HandleId, to: Point, limit: number) => {
    const s = store.get();
    if (id === 'probe') {
      const back = invert(current(s));
      if (!back) return; // space is flat, so there is no single point to go back to
      const p = apply(back, to);
      store.set({ probe: { x: clamp(p.x, LIMIT), y: clamp(p.y, LIMIT) } });
      return;
    }
    const p = { x: clamp(to.x, limit), y: clamp(to.y, limit) };
    const change = id === 'x' || id === 'xHome' ? withX : withY;
    if ((id === 'x' || id === 'y') && view === 'feel') {
      // Space follows the visitor's hand, while the places to reach stay where they are.
      const home = id === 'x' ? { x: s.target.a, y: s.target.b } : { x: s.target.c, y: s.target.d };
      const near = Math.hypot(home.x - p.x, home.y - p.y) < PULL;
      const free = change(current(s), near ? home : p);
      if (!same(free, s.target)) return store.set({ free, playing: false });
      if (!s.free) return; // already there
      grab.current = null; // let go, so that a trembling hand does not pull them apart again
      store.set({ free: null, time: ARRIVED, playing: false, metAt: performance.now(), met: [...s.met.filter((m) => !same(m, s.target)), s.target] });
    } else if (id === 'x' || id === 'y') {
      // Moving a unit vector takes all of space with it, and becomes the new matrix.
      store.set({ target: change(current(s), p), time: ARRIVED, playing: false });
    } else {
      store.set({ target: change(s.target, p) });
    }
  };

  const onPointerDown = (id: HandleId) => (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const from = locate(e);
    const p = position(id);
    grab.current = { id, dx: p.x - from.x, dy: p.y - from.y };
    store.set({ playing: false });
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!grab.current) return;
    const { id, dx, dy } = grab.current;
    const p = locate(e);
    move(id, { x: p.x + dx, y: p.y + dy }, Math.min(LIMIT, range.current - 0.4));
  };
  const onRelease = () => {
    if (!grab.current) return;
    const { id } = grab.current;
    if (id === 'probe') {
      const { probe } = store.get();
      store.set({ probe: { x: snap(probe.x), y: snap(probe.y) } });
    } else {
      const p = position(id);
      if (view === 'numbers' || id === 'xHome' || id === 'yHome') move(id, { x: snap(p.x), y: snap(p.y) }, LIMIT);
    }
    grab.current = null;
    store.set({}); // lets the window settle
  };
  const onKeyDown = (id: HandleId) => (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!step) return;
    e.preventDefault();
    store.set({ playing: false });
    const p = position(id);
    move(id, { x: p.x + step[0] / 4, y: p.y + step[1] / 4 }, LIMIT);
  };

  // Freehand drawing. A line drawn in moved space is stored where it belongs in space at rest.
  const pen = useRef(false);
  const addPoint = (e: PointerEvent, start: boolean) => {
    const s = store.get();
    const back = invert(current(s));
    if (!back) return;
    const p = apply(back, locate(e));
    const line = start ? [] : (s.strokes.at(-1) ?? []);
    const previous = line.at(-1);
    if (previous && Math.hypot(p.x - previous.x, p.y - previous.y) < 0.03) return;
    // A dot is a very short line.
    const points = previous ? [...line, p] : [p, { x: p.x + 0.001, y: p.y }];
    store.set({ strokes: [...(start ? s.strokes : s.strokes.slice(0, -1)), points] });
  };

  const labels: Record<HandleId, string> = {
    yHome: names.yHome, xHome: names.xHome, y: names.y, x: names.x, probe: 'Point',
  };
  // Later handles sit on top, so a unit vector wins over the place it has reached.
  const ids: HandleId[] = view === 'numbers' ? ['yHome', 'xHome', 'y', 'x', 'probe'] : ['yHome', 'xHome', 'y', 'x'];

  return (
    <div className={`mx-stage ${view === 'feel' && waiting ? 'mx-invite' : ''}`}>
      <canvas
        ref={canvas}
        className={drawing ? 'mx-drawing' : undefined}
        role="img"
        aria-label={`A grid that moves with the ${names.x.toLowerCase()} and the ${names.y.toLowerCase()}`}
        onPointerDown={(e) => {
          if (!drawing) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pen.current = true;
          store.set({ playing: false });
          addPoint(e, true);
        }}
        onPointerMove={(e) => pen.current && addPoint(e, false)}
        onPointerUp={() => (pen.current = false)}
        onPointerCancel={() => (pen.current = false)}
      />
      {!drawing && ids.map((id) => (
        <button
          key={id}
          ref={(el) => { handles.current[id] = el; }}
          type="button"
          className={`mx-handle mx-handle-${id}`}
          aria-label={`${labels[id]}. Drag it, or move it with the arrow keys.`}
          onPointerDown={onPointerDown(id)}
          onPointerMove={onPointerMove}
          onPointerUp={onRelease}
          onPointerCancel={onRelease}
          onKeyDown={onKeyDown(id)}
        />
      ))}
    </div>
  );
}
