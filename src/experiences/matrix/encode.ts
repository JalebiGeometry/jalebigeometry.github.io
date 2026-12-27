// Kept apart from the rest and loaded only when someone makes a video, because the encoder library is large.

import {
  AudioBufferSource, BufferTarget, CanvasSource, Mp4OutputFormat, Output, Quality, WebMOutputFormat, canEncodeAudio, canEncodeVideo,
} from 'mediabunny';
import { HEIGHT, WIDTH, drawFrame, loadLogo } from './film';
import { SAMPLE_RATE, bufferOf, mixParts, partOf } from './music';
import type { Instrument, Volumes } from '../../lib/settings';
import type { View } from '../../site';
import { LOOP_SECONDS, type State } from './store';
import type { ThemeName } from './theme';

const FPS = 30;
const MUSIC_QUALITY = new Quality('high');

export type Film = {
  file: File;
  url: string;
  /** Whether Instagram takes this kind of file. */
  works: boolean;
  /** Whether the music that was asked for is missing. */
  silent: boolean;
};

export type Look = { theme: ThemeName; music: readonly Instrument[]; volume: number; volumes: Volumes };

/** Whether music can go into the video. Browsers that can't make AAC themselves, such as Firefox, download an encoder for it. */
async function canAddMusic(codec: 'aac' | 'opus') {
  const options = { numberOfChannels: 2, sampleRate: SAMPLE_RATE, quality: MUSIC_QUALITY };
  if (await canEncodeAudio(codec, options)) return true;
  if (codec !== 'aac') return false;
  try {
    const { registerAacEncoder } = await import('@mediabunny/aac-encoder');
    registerAacEncoder();
    return await canEncodeAudio(codec, options);
  } catch (error) {
    console.error(error); // most likely offline, and a video without music is better than none
    return false;
  }
}

/** Encodes one loop in the browser. Nothing is uploaded. */
export async function makeFilm(state: State, view: View, { theme, music, volume, volumes }: Look, signal: AbortSignal, onProgress: (amount: number) => void): Promise<Film> {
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
  const codec = mp4 ? 'aac' : 'opus';
  const track = music.length && await canAddMusic(codec) ? new AudioBufferSource({ codec, quality: MUSIC_QUALITY }) : null;
  if (track) output.addAudioTrack(track);
  await output.start();
  if (track) {
    await Promise.all(music.map(partOf));
    await track.add(bufferOf(mixParts(music, volume, volumes).sound));
    track.close();
  }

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
  return { file, url: URL.createObjectURL(file), works: mp4, silent: music.length > 0 && !track };
}
