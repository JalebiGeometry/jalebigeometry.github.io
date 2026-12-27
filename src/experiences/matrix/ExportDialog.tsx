import { useEffect, useRef, useState } from 'react';
import type { Film } from './encode';
import { HEIGHT, WIDTH, drawFrame, loadBrand } from './film';
import { Glyph } from './icons';
import type { View } from '../../site';
import type { State } from './store';

type Status =
  | { step: 'choose' }
  | { step: 'making'; amount: number }
  | { step: 'done'; film: Film }
  | { step: 'failed'; unsupported: boolean };

export function ExportDialog({ state, view, onClose }: { state: State; view: View; onClose(): void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const work = useRef<AbortController | null>(null);
  const [status, setStatus] = useState<Status>({ step: 'choose' });

  useEffect(() => {
    dialog.current!.showModal();
    return () => work.current?.abort();
  }, []);

  // A still from the middle of the video, where space has arrived.
  useEffect(() => {
    let stale = false;
    loadBrand().then((brand) => {
      const canvas = still.current;
      if (stale || !canvas) return;
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
      drawFrame(canvas.getContext('2d')!, state, view, 0.32, brand);
    }).catch(() => {}); // without the preview, making the video reports the problem
    return () => { stale = true; };
  }, [state, view, status.step]);

  const film = status.step === 'done' ? status.film : null;
  useEffect(() => () => { if (film) URL.revokeObjectURL(film.url); }, [film]);

  const make = async () => {
    const controller = new AbortController();
    work.current = controller;
    setStatus({ step: 'making', amount: 0 });
    try {
      const { makeFilm } = await import('./encode');
      const made = await makeFilm(state, view, controller.signal, (amount) => setStatus({ step: 'making', amount }));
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
        <h2 id="mx-export-title">Export Video</h2>
        <button type="button" className="mx-close" aria-label="Close" onClick={() => dialog.current!.close()}><Glyph name="close" /></button>
      </div>

      <div className="mx-preview">
        {film
          ? <video src={film.url} autoPlay loop muted playsInline controls />
          : <canvas ref={still} role="img" aria-label="Preview of the video" />}
      </div>

      <div className="mx-dialog-body">
        {status.step === 'choose' && (
          <button type="button" className="button" onClick={make}>Make Video</button>
        )}
        {status.step === 'making' && (
          <>
            <progress value={status.amount} aria-label="Making the video" />
            <button type="button" className="button quiet" onClick={cancel}>Cancel</button>
          </>
        )}
        {film && (
          <>
            {!film.works && <p>This browser can only make a WebM video, which Instagram may not accept. Chrome, Edge or Safari can make an MP4.</p>}
            <a className="button" href={film.url} download={film.file.name}>Save Video</a>
            {share && <button type="button" className="button quiet" onClick={share}>Share</button>}
          </>
        )}
        {status.step === 'failed' && (
          <>
            <p role="alert">{status.unsupported
              ? 'This browser can’t make videos. Try the latest Chrome, Edge or Safari.'
              : 'The video could not be made. Close other apps or tabs, then try again.'}</p>
            <button type="button" className="button" onClick={make}>Try Again</button>
          </>
        )}
      </div>
    </dialog>
  );
}
