import { t } from '../i18n';
import type { Motion } from '../lib/useMotion';
import { MotionBar } from './MotionBar';

// Measuring a tree with a shadow. Whatever the sun does, the tree's triangle is
// always built from the same number of copies of the child's triangle.

const GROUND = 372;
const CHILD = { x: 96, height: 76 };
const TIMES = 4; // the tree is this many children tall
const TREE = { x: 300, height: CHILD.height * TIMES };
const LOW = 32; // degrees above the horizon
const HIGH = 66;
const SUN = 256; // how far the sun is drawn from the child's head

export function TreeShadow({ motion }: { motion: Motion }) {
  const sun = LOW + (HIGH - LOW) * motion.value;
  const angle = (sun * Math.PI) / 180;
  // On the line from the tip of the child's shadow through the child's head, and so
  // always to the left of the child.
  const light = { x: CHILD.x - SUN * Math.cos(angle), y: GROUND - CHILD.height - SUN * Math.sin(angle) };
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
      <svg viewBox="-160 32 970 356" role="img" aria-label={t.treeText}>
        <path d={`M${light.x} ${light.y}L${CHILD.x} ${GROUND - CHILD.height}`} stroke="var(--orange)" strokeWidth="2" strokeDasharray="6 8" />
        <circle cx={light.x} cy={light.y} r="26" fill="var(--orange)" />
        <path d="M-1000 372H2000" stroke="var(--figure)" strokeWidth="3" />

        <g fill="var(--figure)">
          <path d={`M${TREE.x - 9} ${GROUND}L${TREE.x - 5} 220H${TREE.x + 5}L${TREE.x + 9} ${GROUND}Z`} />
          <path d="M300 68L360 102V248L300 282L240 248V102Z" />
        </g>
        <g fill="none" stroke="var(--orange)" strokeLinejoin="round" strokeLinecap="round">
          <path d={tiles} strokeWidth="2" />
          <path d={triangle(TREE)} strokeWidth="5" />
          <path d={triangle(CHILD)} strokeWidth="5" fill="rgb(255 107 0 / .35)" />
          <path d={triangle({ x: TREE.x, height: CHILD.height })} stroke="none" fill="rgb(255 107 0 / .35)" />
        </g>
        <g fill="var(--text)">
          <circle cx={CHILD.x} cy={GROUND - 64} r="12" />
          <path d={`M${CHILD.x - 13} ${GROUND - 48}H${CHILD.x + 13}L${CHILD.x + 9} ${GROUND - 20}V${GROUND}H${CHILD.x + 2}V${GROUND - 18}H${CHILD.x - 2}V${GROUND}H${CHILD.x - 9}V${GROUND - 20}Z`} />
        </g>
      </svg>
      <MotionBar motion={motion} label={t.treeText} />
    </div>
  );
}
