import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { packs } from './characters';
import { ExportDialog } from './ExportDialog';
import { CharacterIcon, Glyph, GridIcon } from './icons';
import { IDENTITY, type Matrix } from './math';
import { Numbers } from './Numbers';
import type { View } from './scene';
import { Stage } from './Stage';
import { createStore, isIdentity, progress, timeAt, useValue, type State, type Store } from './store';
import './matrix.css';

const DIAGONAL = Math.SQRT2;
const moves: { name: string; matrix: Matrix }[] = [
  { name: 'Quarter turn and double', matrix: { a: 0, b: 2, c: -2, d: 0 } },
  { name: 'Eighth turn and double', matrix: { a: DIAGONAL, b: DIAGONAL, c: -DIAGONAL, d: DIAGONAL } },
  { name: 'Stretch', matrix: { a: 2, b: 0, c: 0, d: 1 } },
  { name: 'Lean', matrix: { a: 1, b: 0, c: 1, d: 1 } },
  { name: 'Mirror', matrix: { a: -1, b: 0, c: 0, d: 1 } },
  { name: 'Shrink', matrix: { a: 0.5, b: 0, c: 0, d: 0.5 } },
  { name: 'Flatten', matrix: { a: 1, b: 1, c: -1, d: -1 } },
];
const same = (m: Matrix, n: Matrix) => Math.hypot(m.a - n.a, m.b - n.b, m.c - n.c, m.d - n.d) < 0.01;

function Tool({ label, pressed, onClick, disabled, children, className = '' }: {
  label: string; pressed?: boolean; onClick(): void; disabled?: boolean; children: ReactNode; className?: string;
}) {
  return (
    <button type="button" className={`mx-tool ${className}`} aria-label={label} title={label} aria-pressed={pressed} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

function Transport({ store }: { store: Store }) {
  const playing = useValue(store, (s) => s.playing);
  const slow = useValue(store, (s) => s.slow);
  const time = useValue(store, (s) => s.time);
  const target = useValue(store, (s) => s.target);
  return (
    <div className="mx-transport">
      <Tool className="mx-play" label={playing ? 'Pause' : 'Play'} onClick={() => store.set({ playing: !playing, drawing: false })}>
        <Glyph name={playing ? 'pause' : 'play'} />
      </Tool>
      <span className="mx-end"><GridIcon matrix={IDENTITY} fit /></span>
      <input
        className="hex-slider"
        type="range"
        min="0"
        max="1000"
        value={Math.round(progress(time) * 1000)}
        onChange={(e) => store.set({ time: timeAt(+e.target.value / 1000), playing: false })}
        aria-label="How far space has moved"
        aria-valuetext={`${Math.round(progress(time) * 100)}%`}
      />
      <span className="mx-end"><GridIcon matrix={target} fit /></span>
      <Tool label="Slow motion" pressed={slow} onClick={() => store.set({ slow: !slow })}><Glyph name="slow" /></Tool>
    </div>
  );
}

/** The matrix as a picture: each column says who goes where. */
function PictureMatrix({ store }: { store: Store }) {
  const pack = useValue(store, (s) => s.pack);
  const { names } = pack;
  return (
    <div className="mx-picture" role="img" aria-label={`The ${names.x} goes to the ${names.xHome}. The ${names.y} goes to the ${names.yHome}.`}>
      {[[pack.x, pack.xHome, 'mx-x'], [pack.y, pack.yHome, '']].map(([from, to, colour], i) => (
        <div key={i} className={colour as string}>
          <CharacterIcon character={from as State['pack']['x']} />
          <svg className="mx-down" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 3V29M4 21L12 29L20 21" /></svg>
          <CharacterIcon character={to as State['pack']['x']} className="mx-small" />
        </div>
      ))}
    </div>
  );
}

export default function MatrixExperience() {
  const [store] = useState(() => createStore(!matchMedia('(prefers-reduced-motion: reduce)').matches));
  const [params, setParams] = useSearchParams();
  const view: View = params.get('view') === 'numbers' ? 'numbers' : 'feel';
  const [exporting, setExporting] = useState<State | null>(null);
  const pack = useValue(store, (s) => s.pack);
  const target = useValue(store, (s) => s.target);
  const drawing = useValue(store, (s) => s.drawing);
  const hasDrawing = useValue(store, (s) => s.strokes.length > 0);

  const show = (next: View) =>
    setParams((p) => {
      if (next === 'numbers') p.set('view', next);
      else p.delete('view');
      return p;
    }, { replace: true, preventScrollReset: true });

  return (
    <section className="mx">
      <h1 className="mx-hidden">How a Matrix Transforms Space</h1>

      <div className="mx-main">
        <Stage store={store} view={view} />
        <Transport store={store} />
      </div>

      <div className="mx-panel">
        <div className="mx-views" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'feel'} aria-label="Pictures" title="Pictures" onClick={() => show('feel')}>
            <CharacterIcon character={pack.x} />
          </button>
          <button type="button" aria-pressed={view === 'numbers'} aria-label="Numbers" title="Numbers" onClick={() => show('numbers')}>
            <span className="mx-digits" aria-hidden="true"><i>1</i><i>2</i><i>3</i><i>4</i></span>
          </button>
        </div>

        {view === 'numbers' ? <Numbers store={store} /> : <PictureMatrix store={store} />}

        <div className="mx-moves" role="group" aria-label="Ready-made moves">
          {moves.map(({ name, matrix }) => (
            <Tool key={name} label={name} pressed={same(target, matrix)} onClick={() => store.set({ target: matrix, time: 0, playing: true, drawing: false })}>
              <GridIcon matrix={matrix} />
            </Tool>
          ))}
          <Tool label="Put space back" disabled={isIdentity(target)} onClick={() => store.set({ target: IDENTITY, time: 0, playing: false })}>
            <Glyph name="reset" />
          </Tool>
        </div>

        <div className="mx-tools" role="group" aria-label="What lives in space">
          {packs.map((p) => (
            <Tool key={p.id} label={p.label} pressed={pack === p && !drawing && !hasDrawing} onClick={() => store.set({ pack: p, strokes: [], drawing: false })}>
              <CharacterIcon character={p.x} />
            </Tool>
          ))}
          <Tool label="Draw your own" pressed={drawing} onClick={() => store.set(drawing ? { drawing: false, time: 0, playing: hasDrawing } : { drawing: true, time: 0, playing: false })}>
            <Glyph name="pencil" />
          </Tool>
          <Tool label="Erase the drawing" disabled={!hasDrawing} onClick={() => store.set({ strokes: [] })}><Glyph name="erase" /></Tool>
        </div>

        <button type="button" className="button mx-export" onClick={() => { store.set({ playing: false, drawing: false }); setExporting(store.get()); }}>
          Export Video
        </button>
      </div>

      {exporting && <ExportDialog state={exporting} view={view} onClose={() => setExporting(null)} />}
    </section>
  );
}
