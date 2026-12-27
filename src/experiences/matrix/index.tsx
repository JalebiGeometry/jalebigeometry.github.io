import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useOutletContext, useSearchParams } from 'react-router';
import { Icon } from '../../components/Icon';
import type { BarSlot } from '../../components/Layout';
import { t } from '../../i18n';
import { useCopyLink } from '../../lib/useCopyLink';
import type { ExperienceProps } from '../index';
import { packs, residentAt } from './characters';
import { ExportDialog } from './ExportDialog';
import { Glyph, ResidentIcon } from './icons';
import { readLink, searchFor } from './link';
import { NumberMatrix } from './NumberMatrix';
import { PictureMatrix } from './PictureMatrix';
import { Stage } from './Stage';
import { createStore, progress, timeAt, useValue, type State, type Store } from './store';
import './matrix.css';

function Transport({ store, children }: { store: Store; children: ReactNode }) {
  const playing = useValue(store, (s) => s.playing);
  const amount = useValue(store, (s) => progress(s.time));
  return (
    <div className="mx-transport">
      <button type="button" className="mx-play" aria-label={playing ? t.pause : t.run} onClick={() => store.set({ playing: !playing })}>
        <Glyph name={playing ? 'pause' : 'play'} />
      </button>
      <input
        className="hex-slider"
        type="range"
        min="0"
        max="1000"
        value={Math.round(amount * 1000)}
        onChange={(e) => store.set({ time: timeAt(+e.target.value / 1000), playing: false })}
        aria-label={t.spaceTitle}
        aria-valuetext={`${Math.round(amount * 100)}%`}
      />
      {children}
    </div>
  );
}

function PackChoice({ store }: { store: Store }) {
  const pack = useValue(store, (s) => s.pack);
  return (
    <div className="mx-packs" role="group" aria-label={`${t.animals} / ${t.shapes}`}>
      {packs.map((p) => (
        <button key={p.id} type="button" aria-pressed={p === pack} onClick={() => store.set({ pack: p })}>
          <ResidentIcon resident={residentAt(p, { x: 1, y: 0 })} />{t[p.id]}
        </button>
      ))}
    </div>
  );
}

export default function MatrixExperience({ view }: ExperienceProps) {
  const [params] = useSearchParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const slot = useOutletContext<BarSlot>();
  const [store] = useState(() => {
    const { matrix, pack } = readLink(params, view);
    return createStore({
      playing: !matchMedia('(prefers-reduced-motion: reduce)').matches,
      targets: matrix ? { [view]: matrix } : undefined,
      pack,
    });
  });
  const [exporting, setExporting] = useState<State | null>(null);
  const { copied, copy } = useCopyLink();

  // The address always holds what is chosen. Replacing it leaves the Back button alone.
  const chosen = useValue(store, (s) => searchFor(s, view));
  useEffect(() => {
    if (search !== chosen) navigate({ search: chosen }, { replace: true, preventScrollReset: true });
  }, [search, chosen, navigate]);

  return (
    <div className="mx">
      <div className="mx-main">
        <div className="mx-window">
          <Stage store={store} view={view} label={view === 'numbers' ? t.matrixNumbers : t.matrixPlay} />
        </div>
        <Transport store={store}>
          <button type="button" className="mx-copy" onClick={copy}>
            <Icon name={copied ? 'done' : 'link'} /><span role="status">{copied ? t.linkCopied : t.copyLink}</span>
          </button>
        </Transport>
      </div>
      <div className="mx-panel">
        {view === 'numbers' ? <NumberMatrix store={store} /> : <PictureMatrix store={store} />}
        {view === 'feel' && <PackChoice store={store} />}
      </div>
      {slot && createPortal(
        <button type="button" className="button mx-export" title={t.exportVideo} onClick={() => { store.set({ playing: false }); setExporting(store.get()); }}>
          <Icon name="video" /><span>{t.exportVideo}</span>
        </button>, slot)}
      {exporting && <ExportDialog state={exporting} view={view} onClose={() => setExporting(null)} />}
    </div>
  );
}
