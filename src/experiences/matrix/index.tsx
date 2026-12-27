import { useState } from 'react';
import { useSearchParams } from 'react-router';
import type { ExperienceProps } from '../index';
import { packs, residentAt } from './characters';
import { ExportDialog } from './ExportDialog';
import { Glyph, ResidentIcon } from './icons';
import { readLink } from './link';
import { NumberMatrix } from './NumberMatrix';
import { PictureMatrix } from './PictureMatrix';
import { Stage } from './Stage';
import { createStore, progress, timeAt, useValue, type State, type Store } from './store';
import './matrix.css';

function Transport({ store }: { store: Store }) {
  const playing = useValue(store, (s) => s.playing);
  const amount = useValue(store, (s) => progress(s.time));
  return (
    <div className="mx-transport">
      <button type="button" className="mx-play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => store.set({ playing: !playing })}>
        <Glyph name={playing ? 'pause' : 'play'} />
      </button>
      <input
        className="hex-slider"
        type="range"
        min="0"
        max="1000"
        value={Math.round(amount * 1000)}
        onChange={(e) => store.set({ time: timeAt(+e.target.value / 1000), playing: false })}
        aria-label="How far space has moved"
        aria-valuetext={`${Math.round(amount * 100)}%`}
      />
    </div>
  );
}

function PackChoice({ store }: { store: Store }) {
  const pack = useValue(store, (s) => s.pack);
  return (
    <div className="mx-packs" role="group" aria-label="Who lives in space">
      {packs.map((p) => (
        <button key={p.id} type="button" aria-pressed={p === pack} onClick={() => store.set({ pack: p })}>
          <ResidentIcon resident={residentAt(p, { x: 1, y: 0 })} />{p.label}
        </button>
      ))}
    </div>
  );
}

export default function MatrixExperience({ view }: ExperienceProps) {
  const [params] = useSearchParams();
  const [store] = useState(() => {
    const { matrix, pack } = readLink(params, view);
    return createStore({
      playing: !matchMedia('(prefers-reduced-motion: reduce)').matches,
      targets: matrix ? { [view]: matrix } : undefined,
      pack,
    });
  });
  const [exporting, setExporting] = useState<State | null>(null);

  return (
    <div className="mx">
      <div className="mx-main">
        <Stage
          store={store}
          view={view}
          label={view === 'numbers' ? 'A grid with X and Y axes, moved by the matrix' : 'A grid of characters, moved by the matrix'}
        />
        <Transport store={store} />
      </div>
      <div className="mx-panel">
        {view === 'numbers' ? <NumberMatrix store={store} /> : <PictureMatrix store={store} />}
        {view === 'feel' && <PackChoice store={store} />}
        <button type="button" className="button mx-export" onClick={() => { store.set({ playing: false }); setExporting(store.get()); }}>
          Export Video
        </button>
      </div>
      {exporting && <ExportDialog state={exporting} view={view} onClose={() => setExporting(null)} />}
    </div>
  );
}
