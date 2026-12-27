import type { Resident } from './characters';
import { useTheme } from '../../lib/settings';
import { themes } from './theme';

export function ResidentIcon({ resident: { art, size = 1 } }: { resident: Resident }) {
  const { tones } = themes[useTheme()];
  return (
    <svg viewBox="-27 -29 54 54" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g transform={`scale(${size})`}>
        {art.map((part, i) => <path key={i} d={part.d} fill={part.fill && tones[part.fill]} stroke={part.stroke && tones[part.stroke]} strokeWidth={part.width} />)}
      </g>
    </svg>
  );
}

const glyphs = {
  play: <path d="M7 4L20 12L7 20Z" fill="currentColor" />,
  pause: <path d="M8 5V19M16 5V19" strokeWidth="4" />,
  close: <path d="M5 5L19 19M19 5L5 19" />,
  minus: <path d="M5 12H19" />,
  plus: <path d="M5 12H19M12 5V19" />,
  right: <path d="M3 12H20M14 6L20 12L14 18" />,
  up: <path d="M12 21V4M6 10L12 4L18 10" />,
  down: <path d="M12 3V20M6 14L12 20L18 14" />,
  open: <path d="M6 9L12 15L18 9" />,
};

export const Glyph = ({ name }: { name: keyof typeof glyphs }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {glyphs[name]}
  </svg>
);
