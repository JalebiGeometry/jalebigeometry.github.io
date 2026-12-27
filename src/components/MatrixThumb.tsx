import { animals } from '../lib/animals.js';

const UNIT = 80;
const cells = [
  ['mouse', 'kitten', 'bear'],
  ['owl', 'hen', 'dog'],
  ['penguin', 'tortoise', 'cat'],
] as const;

export function MatrixThumb() {
  return (
    <svg viewBox="-132 -212 264 264" aria-hidden="true">
      <g transform="rotate(-18) scale(1.12)">
        <path d="M-80-400V400M0-400V400M80-400V400M-400-160H400M-400-80H400M-400 0H400M-400 80H400" stroke="#5c6673" strokeWidth="1.5" />
        {cells.flatMap((row, r) => row.map((name, c) => (
          <g key={name} transform={`translate(${(c - 1) * UNIT} ${(r - 2) * UNIT}) rotate(18)`}
            dangerouslySetInnerHTML={{ __html: animals[name] }} />
        )))}
      </g>
    </svg>
  );
}
