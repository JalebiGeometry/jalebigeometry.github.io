import { useState } from 'react';
import { HexSlider } from './HexSlider';

// Measuring a tree with a shadow. Whatever the sun does, the tree's triangle is
// always built from the same number of copies of the child's triangle.

const GROUND = 372;
const CHILD = { x: 96, height: 76 };
const TIMES = 4; // the tree is this many children tall
const TREE = { x: 372, height: CHILD.height * TIMES };

export function TreeShadow() {
  const [sun, setSun] = useState(40); // degrees above the horizon
  const angle = (sun * Math.PI) / 180;
  const reach = CHILD.height / Math.tan(angle); // the child's shadow

  const triangle = ({ x, height }: typeof CHILD) =>
    `M${x} ${GROUND}V${GROUND - height}L${x + height / Math.tan(angle)} ${GROUND}Z`;

  let tiles = '';
  for (let i = 1; i < TIMES; i++) {
    const y = GROUND - i * CHILD.height;
    const x = TREE.x + i * reach;
    const rest = TIMES - i;
    tiles += `M${TREE.x} ${y}H${TREE.x + rest * reach}`; // rows
    tiles += `M${x} ${GROUND}V${GROUND - rest * CHILD.height}`; // columns
    tiles += `M${TREE.x} ${y}L${x} ${GROUND}`; // sun rays
  }

  return (
    <div className="tree-shadow">
      <svg viewBox="0 0 960 420" role="img" aria-label="A child and a tree cast shadows. Four copies of the child's height reach the top of the tree, wherever the sun is.">
        <circle cx={330 - 290 * Math.cos(angle)} cy={262 - 215 * Math.sin(angle)} r="26" fill="var(--orange)" />
        <path d="M0 372H960" stroke="var(--blueprint)" strokeWidth="3" />

        <g fill="var(--blueprint)">
          <path d={`M${TREE.x - 9} ${GROUND}L${TREE.x - 5} 220H${TREE.x + 5}L${TREE.x + 9} ${GROUND}Z`} />
          <path d="M372 68L428 100V164L372 196V228L316 196V100Z" />
          <path d="M372 164L424 194V254L372 284L320 254V194Z" />
        </g>
        <g fill="var(--white)">
          <circle cx={CHILD.x} cy={GROUND - 64} r="12" />
          <path d={`M${CHILD.x - 13} ${GROUND - 48}H${CHILD.x + 13}L${CHILD.x + 9} ${GROUND - 20}V${GROUND}H${CHILD.x + 2}V${GROUND - 18}H${CHILD.x - 2}V${GROUND}H${CHILD.x - 9}V${GROUND - 20}Z`} />
        </g>

        <g fill="none" stroke="var(--orange)" strokeLinejoin="round" strokeLinecap="round">
          <path d={tiles} strokeWidth="2" />
          <path d={triangle(TREE)} strokeWidth="5" />
          <path d={triangle(CHILD)} strokeWidth="5" fill="rgb(255 107 0 / .35)" />
          <path d={triangle({ x: TREE.x, height: CHILD.height })} stroke="none" fill="rgb(255 107 0 / .35)" />
        </g>
      </svg>
      <HexSlider label="Move the sun" min={28} max={66} value={sun} onChange={setSun} />
    </div>
  );
}
