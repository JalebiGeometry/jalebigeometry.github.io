import { coil } from '../lib/coil';

const COUNT = 6;
const CELL = 212;

/** The coil as a sequence of stills, from grid to jalebi. */
export function CoilStrip() {
  return (
    <div className="strip" aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => {
        const { hexes, arms } = coil((i / (COUNT - 1)) * 10, { shrink: 0.88, count: 22 });
        return (
          <svg key={i} viewBox={`${-CELL / 2} -100 ${CELL} 200`}>
            <path className="hexes" d={hexes} />
            <path className="arms" d={arms} />
          </svg>
        );
      })}
    </div>
  );
}
