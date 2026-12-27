import { type Character } from './characters';
import type { Matrix } from './math';

export function CharacterIcon({ character, className }: { character: Character; className?: string }) {
  return (
    <svg className={className} viewBox="-27 -29 54 54" aria-hidden="true">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {character.map((part, i) => (
          <path key={i} d={part.d} fill={part.fill} stroke={part.stroke} strokeWidth={part.width} />
        ))}
      </g>
    </svg>
  );
}

const GRID = 'M-1-1V1M-.5-1V1M0-1V1M.5-1V1M1-1V1M-1-1H1M-1-.5H1M-1 0H1M-1 .5H1M-1 1H1';

/**
 * What a matrix does to a patch of grid, as a small picture. All pictures share one
 * scale, so that growing and shrinking show, unless `fit` makes the grid fill its picture.
 */
export function GridIcon({ matrix: { a, b, c, d }, fit = false }: { matrix: Matrix; fit?: boolean }) {
  const extent = Math.max(Math.abs(a) + Math.abs(c), Math.abs(b) + Math.abs(d), 0.5);
  const reach = fit ? extent * 1.12 : 3;
  return (
    <svg viewBox={`${-reach} ${-reach} ${2 * reach} ${2 * reach}`} aria-hidden="true" fill="none" strokeLinecap="round">
      <path className="mx-icon-grid" d={GRID} transform={`matrix(${a} ${-b} ${-c} ${d} 0 0)`} />
      <path className="mx-icon-y" d={`M0 0L${c} ${-d}`} />
      <path className="mx-icon-x" d={`M0 0L${a} ${-b}`} />
    </svg>
  );
}

const glyphs = {
  play: <path d="M7 4L20 12L7 20Z" fill="currentColor" />,
  pause: <path d="M8 5V19M16 5V19" strokeWidth="4" />,
  slow: <path d="M2 17H16M4 17Q3 7 11 7Q18 7 18 14M16 17Q22 18 22 12Q22 9 19.5 9M11 13A2 2 0 1 0 9 11M6 17V20M14 17V20" />,
  pencil: <path d="M4 20L5 15L16 4L20 8L9 19ZM13 7L17 11" />,
  erase: <path d="M4 14L13 5L20 12L13 19H9ZM8.5 9.5L15.5 16.5M13 19H21" />,
  reset: <path d="M5 5V10H10M5.5 10A8 8 0 1 1 4 14" />,
  close: <path d="M5 5L19 19M19 5L5 19" />,
};

export const Glyph = ({ name }: { name: keyof typeof glyphs }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {glyphs[name]}
  </svg>
);
