import { Glyph } from './icons';
import { format, type Matrix } from './math';
import { ARRIVED, LIMIT, NUMBER_STEP, useValue, type Store } from './store';

const columns = [
  { id: 'x', name: 'X unit vector', arrow: 'right', rows: ['a', 'b'] },
  { id: 'y', name: 'Y unit vector', arrow: 'up', rows: ['c', 'd'] },
] as const;

/** The matrix in numbers. Each column is where one unit vector lands. */
export function NumberMatrix({ store }: { store: Store }) {
  const matrix = useValue(store, (s) => s.targets.numbers);
  const set = (key: keyof Matrix, value: number) => {
    const { targets } = store.get();
    store.set({ targets: { ...targets, numbers: { ...matrix, [key]: value } }, time: ARRIVED, playing: false });
  };

  return (
    <div className="mx-numbers">
      {columns.map(({ id, name, arrow }) => (
        <p key={id} className={`mx-column-${id}`} id={`mx-${id}`}><Glyph name={arrow} />{name}</p>
      ))}
      <div className="mx-matrix">
        {[0, 1].flatMap((row) => columns.map(({ id, name, rows }) => {
          const key = rows[row];
          const value = matrix[key];
          const label = `${name}, ${row ? 'Y' : 'X'}`;
          return (
            <div key={key} className={`mx-entry mx-column-${id}`} role="group" aria-label={label}>
              <button type="button" aria-label={`More: ${label}`} disabled={value >= LIMIT} onClick={() => set(key, value + NUMBER_STEP)}><Glyph name="plus" /></button>
              <output>{format(value)}</output>
              <button type="button" aria-label={`Less: ${label}`} disabled={value <= -LIMIT} onClick={() => set(key, value - NUMBER_STEP)}><Glyph name="minus" /></button>
            </div>
          );
        }))}
      </div>
    </div>
  );
}
