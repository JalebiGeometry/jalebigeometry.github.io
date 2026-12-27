import { useState } from 'react';
import { t } from '../../i18n';
import { Glyph } from './icons';
import { nearest } from './link';
import { format, type Matrix } from './math';
import { ARRIVED, LIMIT, NUMBER_STEP, useValue, type Store } from './store';

const columns = [
  { id: 'x', name: 'xVector', arrow: 'right', rows: ['a', 'b'] },
  { id: 'y', name: 'yVector', arrow: 'up', rows: ['c', 'd'] },
] as const;

/** One number, to type or to step through. What is typed counts as soon as it makes sense. */
function Entry({ id, label, value, onChange }: { id: string; label: string; value: number; onChange(value: number): void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const type = (text: string) => {
    setDraft(text);
    if (text.trim() && Number.isFinite(Number(text))) onChange(nearest(Number(text), 'numbers'));
  };
  const step = (by: 1 | -1) => {
    setDraft(null);
    const steps = value / NUMBER_STEP;
    onChange(nearest((by > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * NUMBER_STEP, 'numbers'));
  };
  return (
    <div className={`mx-entry mx-column-${id}`} role="group" aria-label={label}>
      <button type="button" aria-label={`${t.more}: ${label}`} disabled={value >= LIMIT} onClick={() => step(1)}><Glyph name="plus" /></button>
      <input
        type="number" // the only kind for which iPhones show digits together with a minus sign
        min={-LIMIT}
        max={LIMIT}
        step="any"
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
      <button type="button" aria-label={`${t.less}: ${label}`} disabled={value <= -LIMIT} onClick={() => step(-1)}><Glyph name="minus" /></button>
    </div>
  );
}

/** The matrix in numbers. Each column is where one unit vector lands. */
export function NumberMatrix({ store }: { store: Store }) {
  const matrix = useValue(store, (s) => s.targets.numbers);
  const set = (key: keyof Matrix, value: number) => {
    const { targets } = store.get();
    store.set({ targets: { ...targets, numbers: { ...targets.numbers, [key]: value } }, time: ARRIVED, playing: false });
  };

  return (
    <div className="mx-numbers">
      {columns.map(({ id, name, arrow }) => (
        <p key={id} className={`mx-column-${id}`}><Glyph name={arrow} />{t[name]}</p>
      ))}
      <div className="mx-matrix">
        {[0, 1].flatMap((row) => columns.map(({ id, name, rows }) => {
          const key = rows[row];
          return <Entry key={key} id={id} label={`${t[name]}, ${row ? 'Y' : 'X'}`} value={matrix[key]} onChange={(value) => set(key, value)} />;
        }))}
      </div>
      <p className="mx-range">{format(-LIMIT)} … {format(LIMIT)}</p>
    </div>
  );
}
