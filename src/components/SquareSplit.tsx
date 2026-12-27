import { useRef, type PointerEvent } from 'react';
import { t } from '../i18n';
import type { Motion } from '../lib/useMotion';
import { MotionBar } from './MotionBar';

export const WHOLE = 10; // a + b
const SIDE = 440;
const UNIT = SIDE / WHOLE;

/** The length of a that the numbers speak of. The drawing moves in between. */
export const lengthOf = ({ value }: Motion) => Number((value * WHOLE).toFixed(1));

/** At most two decimals, without the noise of binary fractions. */
export const tidy = (value: number) => Number(value.toFixed(2));

/** (a + b)² as a square cut twice. Dragging the crossing point changes a and b. */
export function SquareSplit({ motion }: { motion: Motion }) {
  const a = lengthOf(motion);
  const b = tidy(WHOLE - a);
  const cut = motion.value * WHOLE;
  const rest = WHOLE - cut;
  const svg = useRef<SVGSVGElement>(null);

  const drag = (e: PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    motion.set((p.x + p.y) / 2 / SIDE);
  };

  const parts = [
    { name: 'a²', x: 0, y: 0, w: cut, h: cut, area: a * a, kind: 'aa' },
    { name: 'ab', x: cut, y: 0, w: rest, h: cut, area: a * b, kind: 'ab' },
    { name: 'ab', x: 0, y: cut, w: cut, h: rest, area: a * b, kind: 'ab' },
    { name: 'b²', x: cut, y: cut, w: rest, h: rest, area: b * b, kind: 'bb' },
  ];
  const sides = [{ name: 'a', from: 0, size: cut, value: a }, { name: 'b', from: cut, size: rest, value: b }];

  return (
    <div className="square-split">
      <svg ref={svg} viewBox="-52 -48 500 500" role="img" aria-label={`(${a} + ${b})² = ${tidy(a * a)} + 2 × ${tidy(a * b)} + ${tidy(b * b)}`}>
        {parts.map(({ name, x, y, w, h, area, kind }, i) => {
          const least = Math.min(w, h) * UNIT;
          const size = 18 + least * 0.13;
          return (
            <g key={i} className={kind}>
              <rect x={x * UNIT} y={y * UNIT} width={w * UNIT} height={h * UNIT} />
              {least > 50 && (
                <g transform={`translate(${(x + w / 2) * UNIT} ${(y + h / 2) * UNIT})`}>
                  <text y={-size * 0.42} fontSize={size}>{name}</text>
                  <text className="value" y={size * 0.6} fontSize={Math.max(14, size * 0.55)}>{tidy(area)}</text>
                </g>
              )}
            </g>
          );
        })}
        <g className="sides">
          {sides.filter(({ size }) => size > 0.9).map(({ name, from, size, value }) => {
            const middle = (from + size / 2) * UNIT;
            return (
              <g key={name}>
                <text x={Math.min(middle, SIDE - 40)} y="-28">{name}<tspan className="value"> = {value}</tspan></text>
                <text x="-26" y={middle}>{name}</text>
              </g>
            );
          })}
        </g>
        <g className="grip" transform={`translate(${cut * UNIT} ${cut * UNIT})`} onPointerMove={drag}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}>
          <circle r="40" fill="transparent" />
          <path d="M0-22L19-11V11L0 22L-19 11V-11Z" />
        </g>
      </svg>
      <MotionBar motion={motion} label={t.squareText} max={WHOLE}>
        <ol className="number-line" aria-hidden="true">
          {Array.from({ length: WHOLE + 1 }, (_, i) => <li key={i}>{i}</li>)}
        </ol>
      </MotionBar>
    </div>
  );
}
