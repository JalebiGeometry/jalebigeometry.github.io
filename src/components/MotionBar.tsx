import type { ReactNode } from 'react';
import type { Motion } from '../lib/useMotion';
import { HexSlider } from './HexSlider';
import { PlayButton } from './PlayButton';

interface Props {
  motion: Motion;
  label: string;
  /** The value at the right end, for people who hear it instead of seeing it. */
  max?: number;
  /** Drawn under the slider, as wide as it is. */
  children?: ReactNode;
}

/** A play button and a slider. All the bars that share a motion move together. */
export function MotionBar({ motion, label, max = 100, children }: Props) {
  return (
    <div className="motion-bar">
      <PlayButton playing={motion.playing} onClick={motion.toggle} />
      <div>
        <HexSlider label={label} max={max} value={motion.value * max} onChange={(value) => motion.set(value / max)} />
        {children}
      </div>
    </div>
  );
}
