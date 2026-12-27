import { useEffect, useState } from 'react';
import { apply, between, det, eigen, format, type Matrix } from './math';
import { ARRIVED, progress, timeAt, useValue, type Store } from './store';

const LIMIT = 5;

/** A number that can be typed freely and is applied as soon as it makes sense. */
function NumberField({ value, onChange, label, className }: { value: number; onChange(v: number): void; label: string; className?: string }) {
  const shown = String(Number(value.toFixed(2)) || 0);
  const [text, setText] = useState(shown);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!editing) setText(shown);
  }, [shown, editing]);
  const commit = (raw: string) => {
    const v = Number(raw.replace('−', '-').replace(',', '.'));
    if (raw.trim() && Number.isFinite(v)) onChange(Math.min(LIMIT, Math.max(-LIMIT, v)));
  };
  return (
    <input
      className={className}
      type="text"
      autoComplete="off"
      aria-label={label}
      value={text}
      onFocus={(e) => { setEditing(true); e.currentTarget.select(); }}
      onBlur={() => setEditing(false)}
      onChange={(e) => { setText(e.target.value); commit(e.target.value); }}
      onKeyDown={(e) => {
        const step = { ArrowUp: 1, ArrowDown: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = Math.min(LIMIT, Math.max(-LIMIT, Math.round((value + step * (e.shiftKey ? 1 : 0.1)) * 100) / 100));
        setText(String(next));
        onChange(next);
      }}
    />
  );
}

function describeArea(D: number) {
  const size = Math.abs(D);
  if (size < 0.005) return 'Space is flattened. It cannot be undone.';
  const flipped = D < 0 ? ' and flipped over' : '';
  if (Math.abs(size - 1) < 0.005) return `Areas keep their size${flipped}.`;
  return `Areas become ${format(size)} times as large${flipped}.`;
}

export function Numbers({ store }: { store: Store }) {
  const target = useValue(store, (s) => s.target);
  const probe = useValue(store, (s) => s.probe);
  const names = useValue(store, (s) => s.pack.names);
  const showDirections = useValue(store, (s) => s.showDirections);
  const now = between(target, useValue(store, (s) => progress(s.time)));
  const landed = apply(now, probe);
  const e = eigen(target);
  const set = (key: keyof Matrix) => (v: number) => {
    // Space goes to the new matrix and waits there, or changes at once if it has already arrived.
    const { time } = store.get();
    const waiting = progress(time) === 1;
    store.set({ target: { ...target, [key]: v }, time: waiting ? ARRIVED : timeAt(progress(time)), playing: !waiting, stopAt: waiting ? null : timeAt(1) });
  };

  return (
    <div className="mx-numbers">
      <div>
        <h2>Matrix</h2>
        <div className="mx-matrix">
          <NumberField className="mx-x" label={`${names.x}, across`} value={target.a} onChange={set('a')} />
          <NumberField label={`${names.y}, across`} value={target.c} onChange={set('c')} />
          <NumberField className="mx-x" label={`${names.x}, up`} value={target.b} onChange={set('b')} />
          <NumberField label={`${names.y}, up`} value={target.d} onChange={set('d')} />
        </div>
        <p>The first column is where the {names.x.toLowerCase()} goes. The second is where the {names.y.toLowerCase()} goes.</p>
      </div>

      <div>
        <h2>Right Now</h2>
        <dl>
          <dt>{names.x}</dt><dd className="mx-x">({format(now.a)}, {format(now.b)})</dd>
          <dt>{names.y}</dt><dd>({format(now.c)}, {format(now.d)})</dd>
          <dt>Determinant</dt><dd>{format(det(now))}</dd>
        </dl>
        <p>{describeArea(det(now))}</p>
      </div>

      <div>
        <h2>Follow a Point</h2>
        <div className="mx-equation">
          <span className="mx-vector">
            <NumberField label="Point, across" value={probe.x} onChange={(x) => store.set({ probe: { ...probe, x } })} />
            <NumberField label="Point, up" value={probe.y} onChange={(y) => store.set({ probe: { ...probe, y } })} />
          </span>
          <span aria-label="goes to">→</span>
          <span className="mx-vector"><b>{format(landed.x)}</b><b>{format(landed.y)}</b></span>
        </div>
      </div>

      <div>
        <h2>Eigenvalues</h2>
        <p className="mx-values">
          {e.kind === 'complex' ? `${format(e.re)} ± ${format(e.im)}i` : e.values.map((v) => format(v)).join('  and  ')}
        </p>
        {e.kind === 'complex' ? (
          <p>Every direction turns.</p>
        ) : e.directions === 'all' ? (
          <p>No direction leaves its own line.</p>
        ) : (
          <label className="mx-check">
            <input type="checkbox" checked={showDirections} onChange={(ev) => store.set({ showDirections: ev.target.checked })} />
            Show the {e.directions.length > 1 ? 'directions that stay' : 'direction that stays'} on {e.directions.length > 1 ? 'their' : 'its'} own line
          </label>
        )}
      </div>
    </div>
  );
}
