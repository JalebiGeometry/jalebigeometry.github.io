import { Fragment, useState } from 'react';
import { t } from '../../i18n';
import { Glyph } from './icons';
import { nearest } from './link';
import { LockButton } from './LockButton';
import { format, moveColumn, type Matrix } from './math';
import { ARRIVED, LIMIT, NUMBER_STEP, useValue, type Store } from './store';

const columns = [
  { id: 'x', name: 'xVector', arrow: 'right', rows: ['a', 'b'] },
  { id: 'y', name: 'yVector', arrow: 'up', rows: ['c', 'd'] },
] as const;

function stepped(value: number, by: 1 | -1) {
  const steps = value / NUMBER_STEP;
  return nearest((by > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * NUMBER_STEP, 'numbers');
}

/** One number, to type or to step through, unless it follows the others. What is typed counts as soon as it makes sense. */
function Entry({ id, label, value, follows, onChange }: { id: string; label: string; value: number; follows: boolean; onChange(value: number, by?: 1 | -1): void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const type = (text: string) => {
    setDraft(text);
    if (text.trim() && Number.isFinite(Number(text))) onChange(nearest(Number(text), 'numbers'));
  };
  const step = (by: 1 | -1) => {
    setDraft(null);
    onChange(stepped(value, by), by);
  };
  return (
    <div className={`mx-entry mx-column-${id}${follows ? ' follows' : ''}`} role="group" aria-label={label}>
      <button type="button" aria-label={`${t.more}: ${label}`} disabled={follows || value >= LIMIT} onClick={() => step(1)}><Glyph name="plus" /></button>
      <input
        type="number" // the only kind for which iPhones show digits together with a minus sign
        min={-LIMIT}
        max={LIMIT}
        step="any"
        disabled={follows}
        aria-label={label}
        value={draft ?? value}
        onChange={(e) => type(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') setDraft(null);
          const by = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : null;
          if (!by) return;
          e.preventDefault();
          step(by);
        }}
      />
      <button type="button" aria-label={`${t.less}: ${label}`} disabled={follows || value <= -LIMIT} onClick={() => step(-1)}><Glyph name="minus" /></button>
    </div>
  );
}

/** The matrix in numbers. Each column is where one unit vector lands. */
export function NumberMatrix({ store }: { store: Store }) {
  const matrix = useValue(store, (s) => s.targets.numbers);
  const locked = useValue(store, (s) => s.locked);
  const set = (column: 'x' | 'y', key: keyof Matrix, value: number, by?: 1 | -1) => {
    const { targets, locked } = store.get();
    const change = (to: number) => {
      const { a, b, c, d }: Matrix = Object.assign({}, targets.numbers, { [key]: to });
      return column === 'x' ? { x: a, y: b } : { x: c, y: d };
    };
    let p = change(value);
    if (locked && !p.x && !p.y) {
      // This would shrink all of space to a point, which has no right angle. Steps skip it, and typing waits for more.
      if (!by) return;
      p = change(stepped(value, by));
    }
    store.set({ targets: { ...targets, numbers: moveColumn(targets.numbers, column, p, locked) }, time: ARRIVED, playing: false });
  };

  return (
    <div className="mx-numbers">
      {columns.map(({ id, name, arrow }) => (
        <Fragment key={id}>
          {id === 'y' && <LockButton store={store} />}
          <p className={`mx-column-${id}`}><Glyph name={arrow} />{t[name]}</p>
        </Fragment>
      ))}
      <div className="mx-matrix">
        {[0, 1].flatMap((row) => columns.map(({ id, name, rows }) => {
          const key = rows[row];
          return <Entry key={key} id={id} label={`${t[name]}, ${row ? 'Y' : 'X'}`} value={matrix[key]} follows={locked && id === 'y'} onChange={(value, by) => set(id, key, value, by)} />;
        }))}
      </div>
      <p className="mx-range">{format(-LIMIT)} … {format(LIMIT)}</p>
    </div>
  );
}
