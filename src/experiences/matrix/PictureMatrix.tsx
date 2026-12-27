import { useEffect, useRef, useState } from 'react';
import { residentAt } from './characters';
import { Glyph, ResidentIcon } from './icons';
import type { Point } from './math';
import { useValue, type Store } from './store';

const columns = [
  { id: 'x', stands: { x: 1, y: 0 } },
  { id: 'y', stands: { x: 0, y: 1 } },
] as const;
type Column = (typeof columns)[number]['id'];

const steps = [-2, -1, 0, 1, 2];

/** The matrix as a picture: under each unit vector, the one whose place it goes to. */
export function PictureMatrix({ store }: { store: Store }) {
  const pack = useValue(store, (s) => s.pack);
  const target = useValue(store, (s) => s.targets.feel);
  const [open, setOpen] = useState<Column | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const buttons = useRef<Partial<Record<Column, HTMLButtonElement | null>>>({});
  const goes: Record<Column, Point> = { x: { x: target.a, y: target.b }, y: { x: target.c, y: target.d } };

  const close = (column: Column) => {
    setOpen(null);
    buttons.current[column]?.focus();
  };

  useEffect(() => {
    if (!open) return;
    picker.current!.scrollIntoView({ block: 'nearest' });
    picker.current!.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      if (!root.current!.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const choose = (column: Column, p: Point) => {
    const { targets } = store.get();
    const feel = column === 'x' ? { ...targets.feel, a: p.x, b: p.y } : { ...targets.feel, c: p.x, d: p.y };
    store.set({ targets: { ...targets, feel }, time: 0, playing: true });
    close(column);
  };

  const mover = open && residentAt(pack, columns.find(({ id }) => id === open)!.stands);

  return (
    <div className="mx-picture-wrap" ref={root} onKeyDown={(e) => { if (e.key === 'Escape' && open) close(open); }}>
      <div className="mx-picture" role="group" aria-label="Matrix">
        {columns.map(({ id, stands }) => {
          const from = residentAt(pack, stands);
          const to = residentAt(pack, goes[id]);
          return (
            <div key={id} className={`mx-column-${id}`}>
              <ResidentIcon resident={from} />
              <span className="mx-down"><Glyph name="down" /></span>
              <button
                ref={(el) => { buttons.current[id] = el; }}
                type="button"
                className="mx-choice"
                aria-expanded={open === id}
                aria-label={`${from.name} goes to: ${to.name}. Change`}
                onClick={() => {
                  // Space goes back to rest, so that the choices match what is on show.
                  if (open !== id) store.set({ time: 0, playing: false });
                  setOpen(open === id ? null : id);
                }}
              >
                <ResidentIcon resident={to} />
                <Glyph name="open" />
              </button>
            </div>
          );
        })}
      </div>

      {open && mover && (
        <div ref={picker} className={`mx-picker mx-column-${open}`} role="group" aria-label={`Where the ${mover.name.toLowerCase()} goes`}>
          {steps.toReversed().flatMap((y) => steps.map((x) => {
            const resident = residentAt(pack, { x, y });
            return (
              <button
                key={resident.name}
                type="button"
                disabled={!x && !y} // the centre never moves, and nobody can join it
                aria-label={resident.name}
                aria-pressed={goes[open].x === x && goes[open].y === y}
                onClick={() => choose(open, { x, y })}
              >
                <ResidentIcon resident={resident} />
              </button>
            );
          }))}
        </div>
      )}
    </div>
  );
}
