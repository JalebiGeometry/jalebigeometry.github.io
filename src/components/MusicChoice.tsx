import { useEffect, useId, useRef, useState } from 'react';
import { t } from '../i18n';
import { getSettings, instruments, updateSettings, useSettings, type Instrument } from '../lib/settings';
import { Icon } from './Icon';

/** Which instruments play in exported videos, with a button to hear them together. */
export function MusicChoice({ onChange }: { onChange?(): void }) {
  const { music } = useSettings();
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const sound = useRef<{ context: AudioContext; source?: AudioBufferSourceNode } | null>(null);
  const id = useId();

  const stop = () => {
    sound.current?.context.close();
    sound.current = null;
    setPlaying(false);
  };

  /** Plays the instruments that are switched on now, in place of what was playing. */
  const play = async () => {
    const current = sound.current;
    if (!current) return;
    const wanted = getSettings().music;
    try {
      const { composeBuffer } = await import('../experiences/matrix/music');
      const buffer = await composeBuffer(wanted);
      if (sound.current !== current || getSettings().music !== wanted) return; // stopped or changed meanwhile
      const { context } = current;
      const source = new AudioBufferSourceNode(context, { buffer, loop: true });
      source.connect(context.destination);
      current.source?.stop();
      current.source = source;
      source.start(0, context.currentTime % buffer.duration); // instruments join without starting over
    } catch (error) {
      console.error(error);
      if (sound.current === current) stop();
    }
  };
  const listen = () => {
    // Safari only lets sound start from the press itself, so this comes before anything that waits.
    sound.current = { context: new AudioContext() };
    root.current!.closest('dialog')?.querySelector('video')?.pause(); // one sound at a time
    setPlaying(true);
    play();
  };
  const choose = (next: readonly Instrument[]) => {
    updateSettings({ music: next });
    onChange?.();
    if (!playing) return;
    if (next.length) play();
    else stop();
  };

  useEffect(() => {
    // Closing the panel that this is in ends the music.
    const panel = root.current!.closest('[popover]');
    panel?.addEventListener('toggle', stop);
    return () => {
      panel?.removeEventListener('toggle', stop);
      sound.current?.context.close();
      sound.current = null;
    };
  }, []);

  return (
    <div ref={root} className="field" role="group" aria-labelledby={id}>
      <div className="field-head">
        <span id={id}>{t.music}</span>
        <button type="button" className="listen" disabled={!music.length} onClick={playing ? stop : listen}>
          <Icon name={playing ? 'pause' : 'play'} />{music.length ? (playing ? t.pause : t.listen) : t.noMusic}
        </button>
      </div>
      <div className="choices music">
        {instruments.map((name) => {
          const on = music.includes(name);
          return (
            <button key={name} type="button" aria-pressed={on} onClick={() => choose(on ? music.filter((other) => other !== name) : [...music, name])}>
              <span className="tick" />{t[name]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
