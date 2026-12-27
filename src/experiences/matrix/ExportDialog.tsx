import { useEffect, useRef, useState } from 'react';
import { MusicChoice } from '../../components/MusicChoice';
import { Remember, ThemeChoice } from '../../components/ThemeChoice';
import { t } from '../../i18n';
import { getSettings, updateSettings, useSettings } from '../../lib/settings';
import { useCopyLink } from '../../lib/useCopyLink';
import type { Film } from './encode';
import { HEIGHT, WIDTH, drawFrame, loadLogo } from './film';
import { Glyph } from './icons';
import type { View } from '../../site';
import { ARRIVED, timeAt, type State } from './store';

type Status =
  | { step: 'choose' }
  | { step: 'making'; amount: number }
  | { step: 'done'; film: Film }
  | { step: 'failed'; unsupported: boolean };

/** Plays with sound if the browser allows it so long after the press, and without otherwise. */
function playFilm(video: HTMLVideoElement | null) {
  video?.play().catch(() => {
    video.muted = true;
    video.play().catch(() => {});
  });
}

/** Asks for the colours and the music, and makes the video. With remembered choices it starts at once. */
export function ExportDialog({ state, view, onClose }: { state: State; view: View; onClose(): void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const work = useRef<AbortController | null>(null);
  const [status, setStatus] = useState<Status>({ step: 'choose' });
  const { exportTheme: theme, music, volume, volumes } = useSettings();
  const { copied, copy } = useCopyLink();

  useEffect(() => {
    dialog.current!.showModal();
    if (getSettings().remember) make();
    return () => work.current?.abort();
  }, []);

  // A still in which characters are on their way, and numbers have arrived where the matrix says.
  useEffect(() => {
    let stale = false;
    loadLogo(theme).then((logo) => {
      const canvas = still.current;
      if (stale || !canvas) return;
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
      drawFrame(canvas.getContext('2d')!, state, view, theme, view === 'numbers' ? ARRIVED : timeAt(0.62), logo);
    }).catch(() => {}); // without the preview, making the video reports the problem
    return () => { stale = true; };
  }, [state, view, theme, status.step]);

  const film = status.step === 'done' ? status.film : null;
  useEffect(() => () => { if (film) URL.revokeObjectURL(film.url); }, [film]);

  const make = async () => {
    const controller = new AbortController();
    work.current = controller;
    setStatus({ step: 'making', amount: 0 });
    try {
      const { makeFilm } = await import('./encode');
      const made = await makeFilm(state, view, { theme, music, volume, volumes }, controller.signal, (amount) => setStatus({ step: 'making', amount }));
      if (controller.signal.aborted) URL.revokeObjectURL(made.url);
      else setStatus({ step: 'done', film: made });
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error(error);
      setStatus({ step: 'failed', unsupported: error instanceof Error && error.message === 'unsupported' });
    }
  };
  const cancel = () => {
    work.current?.abort();
    setStatus({ step: 'choose' });
  };
  const share = film && navigator.canShare?.({ files: [film.file] })
    ? () => navigator.share({ files: [film.file] }).catch(() => {}) // closing the share sheet is not an error
    : null;

  return (
    <dialog ref={dialog} className="mx-dialog" aria-labelledby="mx-export-title" onClose={onClose}>
      <div className="mx-dialog-head">
        <h2 id="mx-export-title">{t.exportVideo}</h2>
        <button type="button" className="mx-close" aria-label={t.close} onClick={() => dialog.current!.close()}><Glyph name="close" /></button>
      </div>

      <div className="mx-look">
        <div className="mx-preview">
          {film
            ? <video ref={playFilm} src={film.url} loop playsInline controls />
            : <canvas ref={still} role="img" aria-label={t.exportVideo} />}
        </div>
        {status.step !== 'making' && (
          <ThemeChoice label={t.exportTheme} options={['dark', 'light']} value={theme} onChange={(next) => {
            if (next === theme) return;
            updateSettings({ exportTheme: next });
            setStatus({ step: 'choose' });
          }} />
        )}
      </div>

      <div className="mx-dialog-body">
        {status.step !== 'making' && (
          <>
            <MusicChoice onChange={() => setStatus({ step: 'choose' })} />
            <Remember />
          </>
        )}
        {status.step === 'choose' && (
          <button type="button" className="button" onClick={make}>{t.make}</button>
        )}
        {status.step === 'making' && (
          <>
            <progress value={status.amount} aria-label={t.make} />
            <button type="button" className="button quiet" onClick={cancel}>{t.cancel}</button>
          </>
        )}
        {film && (
          <>
            {!film.works && <p>{t.webm}</p>}
            {film.silent && <p>{t.silent}</p>}
            <a className="button" href={film.url} download={film.file.name}>{t.save}</a>
            {share && <button type="button" className="button quiet" onClick={share}>{t.share}</button>}
            <button type="button" className="button quiet" onClick={copy}>{copied ? t.linkCopied : t.copyLink}</button>
          </>
        )}
        {status.step === 'failed' && (
          <>
            <p role="alert">{status.unsupported
              ? t.unsupported
              : t.failed}</p>
            <button type="button" className="button" onClick={make}>{t.tryAgain}</button>
          </>
        )}
      </div>
    </dialog>
  );
}
