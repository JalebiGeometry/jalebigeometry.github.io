import { useEffect, useId, useRef, useState } from 'react';
import { t } from '../i18n';
import { getSettings, instruments, updateSettings, useSettings, type Instrument, type Settings } from '../lib/settings';
import { Icon } from './Icon';

interface VolumeProps {
  label: string;
  value: number;
  disabled: boolean;
  onChange(value: number): void;
}

function Volume({ label, value, disabled, onChange }: VolumeProps) {
  return (
    <label className="volume">
      <Icon name="volume" />
      <input type="range" min="0" max="100" step="5" aria-label={label} aria-valuetext={`${value}%`}
        disabled={disabled} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/**
 * Which instruments play in exported videos and how loud, with a button to hear them together.
 * One volume is for all of them. Setting each one's own changes the balance, which that volume keeps.
 */
export function MusicChoice({ onChange }: { onChange?(): void }) {
  const { music, volume, volumes, eachVolume } = useSettings();
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const sound = useRef<{ context: AudioContext; playing: Map<Instrument, GainNode> } | null>(null);
  const id = useId();

  const stop = () => {
    sound.current?.context.close();
    sound.current = null;
    setPlaying(false);
  };

  /** Brings what is heard in line with the settings. Instruments join and change without starting over. */
  const follow = async () => {
    const current = sound.current;
    if (!current) return;
    try {
      const { bufferOf, mixParts, partOf } = await import('../experiences/matrix/music');
      const parts = await Promise.all(instruments.map(async (name) => (getSettings().music.includes(name) ? partOf(name) : null)));
      if (sound.current !== current) return; // stopped meanwhile
      const now = getSettings();
      if (now.music.some((name) => !parts[instruments.indexOf(name)])) return; // another one was added, and follows by itself
      const { context, playing: heard } = current;
      const { levels } = mixParts(now.music, now.volume, now.volumes);
      instruments.forEach((name, i) => {
        const level = levels.get(name) ?? 0;
        let gain = heard.get(name);
        if (!gain && level) {
          gain = new GainNode(context, { gain: 0 });
          const buffer = bufferOf(parts[i]!);
          const source = new AudioBufferSourceNode(context, { buffer, loop: true });
          source.connect(gain).connect(context.destination);
          const start = context.currentTime + 0.05;
          source.start(start, start % buffer.duration);
          heard.set(name, gain);
        }
        gain?.gain.setTargetAtTime(level, context.currentTime, 0.03);
      });
    } catch (error) {
      console.error(error);
      if (sound.current === current) stop();
    }
  };
  const listen = () => {
    // Safari only lets sound start from the press itself, so this comes before anything that waits.
    sound.current = { context: new AudioContext(), playing: new Map() };
    root.current!.closest('dialog')?.querySelector('video')?.pause(); // one sound at a time
    setPlaying(true);
    follow();
  };
  const change = (patch: Partial<Settings>) => {
    updateSettings(patch);
    onChange?.();
    if (getSettings().music.length) follow();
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
      <div className="music">
        {instruments.map((name) => {
          const on = music.includes(name);
          return (
            <div key={name} className={on ? 'on' : undefined}>
              <button type="button" aria-pressed={on} onClick={() => change({ music: on ? music.filter((other) => other !== name) : [...music, name] })}>
                <span className="tick" />{t[name]}
              </button>
              {eachVolume && (
                <Volume label={`${t.volume}: ${t[name]}`} disabled={!on} value={volumes[name]}
                  onChange={(value) => change({ volumes: { ...volumes, [name]: value } })} />
              )}
            </div>
          );
        })}
      </div>
      <div className="volumes">
        <Volume label={t.volume} disabled={!music.length} value={volume} onChange={(value) => change({ volume: value })} />
        <button type="button" className="tool" aria-pressed={eachVolume} aria-label={t.eachVolume} title={t.eachVolume}
          onClick={() => updateSettings({ eachVolume: !eachVolume })}>
          <Icon name="mixer" />
        </button>
      </div>
    </div>
  );
}
