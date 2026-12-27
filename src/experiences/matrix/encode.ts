// Kept apart from the rest and loaded only when someone makes a video, because the encoder library is large.

import { BufferTarget, CanvasSource, Mp4OutputFormat, Output, Quality, WebMOutputFormat, canEncodeVideo } from 'mediabunny';
import { HEIGHT, WIDTH, drawFrame, loadLogo } from './film';
import type { View } from '../../site';
import { LOOP_SECONDS, type State } from './store';
import type { ThemeName } from './theme';

const FPS = 30;

export type Film = { file: File; url: string; works: boolean };

/** Encodes one loop in the browser. Nothing is uploaded. */
export async function makeFilm(state: State, view: View, theme: ThemeName, signal: AbortSignal, onProgress: (amount: number) => void): Promise<Film> {
  if (typeof VideoEncoder === 'undefined') throw new Error('unsupported');
  const logo = await loadLogo(theme);
  const width = WIDTH;
  const height = HEIGHT;
  // Instagram takes H.264 in an MP4. Anything else still plays, but may be refused there.
  const mp4 = await canEncodeVideo('avc', { width, height });
  if (!mp4 && !(await canEncodeVideo('vp9', { width, height }))) throw new Error('unsupported');

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const target = new BufferTarget();
  const output = new Output({ format: mp4 ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(), target });
  const source = new CanvasSource(canvas, { codec: mp4 ? 'avc' : 'vp9', quality: new Quality('very-high'), keyFrameInterval: 1 });
  output.addVideoTrack(source, { frameRate: FPS });
  await output.start();

  const frames = FPS * LOOP_SECONDS; // exactly one loop, so the video repeats without a jump
  for (let i = 0; i < frames; i++) {
    if (signal.aborted) {
      await output.cancel();
      signal.throwIfAborted();
    }
    drawFrame(ctx, state, view, theme, i / frames, logo);
    await source.add(i / FPS, 1 / FPS);
    onProgress((i + 1) / frames);
    // Give the page a turn, so that progress shows and Cancel works.
    if (i % 5 === 0) await new Promise((resolve) => setTimeout(resolve));
  }
  await output.finalize();

  const type = mp4 ? 'video/mp4' : 'video/webm';
  const name = `jalebi-geometry-matrix-${view === 'numbers' ? 'numbers' : state.pack.id}-${theme}-reel.${mp4 ? 'mp4' : 'webm'}`;
  const file = new File([target.buffer!], name, { type });
  return { file, url: URL.createObjectURL(file), works: mp4 };
}
